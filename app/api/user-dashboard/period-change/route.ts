import { NextRequest, NextResponse } from 'next/server';
import { Collection, Document, ObjectId } from 'mongodb';
import { getAuthUser } from '@/lib/auth';
import clientPromise from '@/lib/mongodb';

const DAY_MS = 24 * 60 * 60 * 1000;

// % change of a week-over-week flow (last 7d vs prior 7d)
const flowPct = (last7: number, prev7: number): number => {
  if (prev7 === 0) return last7 > 0 ? 100 : 0;
  return ((last7 - prev7) / Math.abs(prev7)) * 100;
};

// % change of a balance vs its value 7 days ago
const balancePct = (nowVal: number, thenVal: number): number => {
  if (thenVal <= 0) return nowVal > thenVal ? 100 : 0;
  return ((nowVal - thenVal) / thenVal) * 100;
};

async function sumInWindow(
  col: Collection<Document>,
  match: Record<string, unknown>,
  field = 'amount'
): Promise<number> {
  const res = await col.aggregate([
    { $match: match },
    { $group: { _id: null, s: { $sum: `$${field}` } } },
  ]).toArray();
  return (res[0] as { s?: number } | undefined)?.s ?? 0;
}

async function countInWindow(
  col: Collection<Document>,
  match: Record<string, unknown>
): Promise<number> {
  return col.countDocuments(match);
}

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser?.userId) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db('SECURE_RISE');

    const user = await db.collection('users').findOne({ _id: new ObjectId(authUser.userId) });
    if (!user) {
      return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 });
    }

    const accountType = request.nextUrl.searchParams.get('accountType') || 'live';
    const uid = authUser.userId;
    const userOid = new ObjectId(uid);
    const or = [{ userId: userOid }, { userId: uid }];

    const now = Date.now();
    const d7 = new Date(now - 7 * DAY_MS);
    const d14 = new Date(now - 14 * DAY_MS);
    const win = (gte: Date, lt?: Date) => ({
      createdAt: lt ? { $gte: gte, $lt: lt } : { $gte: gte },
    });

    const depositsCol = db.collection('deposits');
    const withdrawalsCol = db.collection('withdrawals');
    const otherWdCol = db.collection('otherWithdrawals');
    const investmentsCol = db.collection('investments');
    const giftsCol = db.collection('gifts');
    const ledgerCol = db.collection('bot_ledger');
    const tradesCol = db.collection('bot_transactions');
    const userxpCol = db.collection('userxp');
    const xpRedCol = db.collection('xpredemptions');

    const approvedDep = { $or: or, status: 'approved' };
    const activeWd = { $or: or, status: { $ne: 'rejected' } };
    const completedGift = { status: 'completed' };

    // ---------- money flows ----------
    const [
      depL7, depP7,
      wdL7, wdP7, owdL7, owdP7,
      invL7, invP7,
      gSentAmtL7, gSentAmtP7, gSentCntL7, gSentCntP7,
      gRecvAmtL7, gRecvAmtP7,
      txCntL7, txCntP7,
      xpDoc, xpRedL7, xpRedP7,
    ] = await Promise.all([
      sumInWindow(depositsCol, { ...approvedDep, ...win(d7) }),
      sumInWindow(depositsCol, { ...approvedDep, ...win(d14, d7) }),
      sumInWindow(withdrawalsCol, { ...activeWd, ...win(d7) }),
      sumInWindow(withdrawalsCol, { ...activeWd, ...win(d14, d7) }),
      sumInWindow(otherWdCol, { ...activeWd, ...win(d7) }),
      sumInWindow(otherWdCol, { ...activeWd, ...win(d14, d7) }),
      sumInWindow(investmentsCol, { $or: or, ...win(d7) }, 'investmentAmount'),
      sumInWindow(investmentsCol, { $or: or, ...win(d14, d7) }, 'investmentAmount'),
      sumInWindow(giftsCol, { senderId: uid, ...completedGift, ...win(d7) }),
      sumInWindow(giftsCol, { senderId: uid, ...completedGift, ...win(d14, d7) }),
      countInWindow(giftsCol, { senderId: uid, ...completedGift, ...win(d7) }),
      countInWindow(giftsCol, { senderId: uid, ...completedGift, ...win(d14, d7) }),
      sumInWindow(giftsCol, { receiverId: uid, ...completedGift, ...win(d7) }),
      sumInWindow(giftsCol, { receiverId: uid, ...completedGift, ...win(d14, d7) }),
      countInWindow(depositsCol, { ...approvedDep, ...win(d7) })
        .then((a) => countInWindow(withdrawalsCol, { ...activeWd, ...win(d7) }).then((b) =>
          countInWindow(otherWdCol, { ...activeWd, ...win(d7) }).then((c2) => a + b + c2))),
      countInWindow(depositsCol, { ...approvedDep, ...win(d14, d7) })
        .then((a) => countInWindow(withdrawalsCol, { ...activeWd, ...win(d14, d7) }).then((b) =>
          countInWindow(otherWdCol, { ...activeWd, ...win(d14, d7) }).then((c2) => a + b + c2))),
      userxpCol.findOne({ userId: userOid }),
      sumInWindow(xpRedCol, { $or: or, ...win(d7) }, 'xpAmount'),
      sumInWindow(xpRedCol, { $or: or, ...win(d14, d7) }, 'xpAmount'),
    ]);

    // ---------- investment profit from profitHistory ----------
    const investments = await investmentsCol.find({ $or: or }).toArray();
    let invProfitL7 = 0;
    let invProfitP7 = 0;
    for (const inv of investments) {
      for (const h of (inv.profitHistory || []) as { timestamp?: string; amount?: number }[]) {
        const t = h.timestamp ? new Date(h.timestamp).getTime() : 0;
        if (t >= d7.getTime()) invProfitL7 += h.amount || 0;
        else if (t >= d14.getTime()) invProfitP7 += h.amount || 0;
      }
    }

    // ---------- trading balances from bot_ledger ----------
    const balanceChange = async (type: string): Promise<number> => {
      const [latest, before] = await Promise.all([
        ledgerCol.find({ $or: or, accountType: type }).sort({ createdAt: -1 }).limit(1).toArray(),
        ledgerCol.findOne(
          { $or: or, accountType: type, createdAt: { $lt: d7 } },
          { sort: { createdAt: -1 } }
        ),
      ]);
      const nowVal = (latest[0] as { balanceAfter?: number } | undefined)?.balanceAfter
        ?? (type === 'live' ? (user.liveTradingBalance as number) : (user.demoTradingBalance as number)) ?? 0;
      const thenVal = (before as { balanceAfter?: number } | null)?.balanceAfter ?? nowVal;
      return balancePct(nowVal, thenVal);
    };
    const [liveTradingBalance, demoTradingBalance] = await Promise.all([
      balanceChange('live'),
      balanceChange('demo'),
    ]);

    // ---------- trading stats (bot_transactions) ----------
    const tradesBase = { $or: or, accountType };
    const tradeAgg = async (gte: Date, lt?: Date) => {
      const res = await tradesCol.aggregate([
        { $match: { ...tradesBase, createdAt: lt ? { $gte: gte, $lt: lt } : { $gte: gte } } },
        {
          $group: {
            _id: null,
            count: { $sum: 1 },
            closed: { $sum: { $cond: [{ $ne: ['$status', 'open'] }, 1, 0] } },
            wins: { $sum: { $cond: [{ $eq: ['$outcome', 'won'] }, 1, 0] } },
            netPL: { $sum: { $ifNull: ['$profitLoss', 0] } },
            staked: { $sum: { $ifNull: ['$stake', 0] } },
          },
        },
      ]).toArray();
      return (res[0] as {
        count?: number; closed?: number; wins?: number; netPL?: number; staked?: number;
      } | undefined) ?? {};
    };
    const [trL7, trP7] = await Promise.all([tradeAgg(d7), tradeAgg(d14, d7)]);
    const winRateL7 = trL7.closed ? ((trL7.wins ?? 0) / trL7.closed) * 100 : 0;
    const winRateP7 = trP7.closed ? ((trP7.wins ?? 0) / trP7.closed) * 100 : 0;

    // ---------- account balance approximation ----------
    const wdL7Total = wdL7 + owdL7;
    const wdP7Total = wdP7 + owdP7;
    const giftNetL7 = gRecvAmtL7 - gSentAmtL7;
    const accountBalance = (user.accountBalance as number) ?? 0;
    const netFlowL7 = depL7 - wdL7Total + invProfitL7 + giftNetL7;
    const accountBalanceThen = accountBalance - netFlowL7;

    // ---------- XP from dailyClaims ----------
    let streakXpL7 = 0;
    let streakXpP7 = 0;
    let streakClaimsL7 = 0;
    let streakClaimsP7 = 0;
    for (const claim of ((xpDoc?.dailyClaims || []) as { claimedAt?: string; xp?: number }[])) {
      const t = claim.claimedAt ? new Date(claim.claimedAt).getTime() : 0;
      if (t >= d7.getTime()) { streakXpL7 += claim.xp || 0; streakClaimsL7++; }
      else if (t >= d14.getTime()) { streakXpP7 += claim.xp || 0; streakClaimsP7++; }
    }

    const changes = {
      accountBalance: balancePct(accountBalance, accountBalanceThen),
      liveTradingBalance,
      demoTradingBalance,
      totalDeposit: flowPct(depL7, depP7),
      totalWithdrawal: flowPct(wdL7Total, wdP7Total),
      totalProfits: flowPct(invProfitL7, invProfitP7),
      investedTotal: flowPct(invL7, invP7),
      tradesCount: flowPct(trL7.count ?? 0, trP7.count ?? 0),
      tradesWinRate: winRateL7 - winRateP7,
      tradesNetPL: flowPct(trL7.netPL ?? 0, trP7.netPL ?? 0),
      tradesClosed: flowPct(trL7.closed ?? 0, trP7.closed ?? 0),
      tradesStaked: flowPct(trL7.staked ?? 0, trP7.staked ?? 0),
      giftsSentAmount: flowPct(gSentAmtL7, gSentAmtP7),
      giftsSentCount: flowPct(gSentCntL7, gSentCntP7),
      giftsReceivedAmount: flowPct(gRecvAmtL7, gRecvAmtP7),
      transactionsCount: flowPct(txCntL7, txCntP7),
      xpEarned: flowPct(streakXpL7, streakXpP7),
      streakClaims: flowPct(streakClaimsL7, streakClaimsP7),
      xpRedeemed: flowPct(xpRedL7, xpRedP7),
    };

    return NextResponse.json({ success: true, changes });
  } catch (error) {
    console.error('Error computing period changes:', error);
    return NextResponse.json({ success: false, message: 'Internal server error' }, { status: 500 });
  }
}
