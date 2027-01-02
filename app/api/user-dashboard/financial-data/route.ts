import { NextRequest, NextResponse } from 'next/server';
import { Collection, Document, ObjectId } from 'mongodb';
import { getAuthUser } from '@/lib/auth';
import clientPromise from '@/lib/mongodb';
import { User } from '@/lib/models/User';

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
  amountField = 'amount'
): Promise<number> {
  const res = await col.aggregate([
    { $match: match },
    { $group: { _id: null, s: { $sum: `$${amountField}` } } },
  ]).toArray();
  return (res[0] as { s?: number } | undefined)?.s ?? 0;
}

export async function GET(request: NextRequest) {
  try {
    // Use getAuthUser which supports both custom token and NextAuth session
    const authUser = await getAuthUser(request);

    if (!authUser?.userId) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Connect to database and fetch user
    const client = await clientPromise;
    const db = client.db('SECURE_RISE');
    const usersCollection = db.collection('users');

    const user = await usersCollection.findOne({ _id: new ObjectId(authUser.userId) }) as User;

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }

    // ---- Week-over-week change computation ----
    const now = Date.now();
    const d7 = new Date(now - 7 * DAY_MS);
    const d14 = new Date(now - 14 * DAY_MS);
    const userOid = new ObjectId(authUser.userId);
    const uid = authUser.userId;
    const or = [{ userId: userOid }, { userId: uid }];

    const depositsCol = db.collection('deposits');
    const withdrawalsCol = db.collection('withdrawals');
    const otherWdCol = db.collection('otherWithdrawals');
    const investmentsCol = db.collection('investments');
    const giftsCol = db.collection('gifts');
    const ledgerCol = db.collection('bot_ledger');

    const approvedDep = { $or: or, status: 'approved' };
    const activeWd = { $or: or, status: { $ne: 'rejected' } };

    const [
      depLast7, depPrev7,
      wdLast7, wdPrev7, owdLast7, owdPrev7,
      investments,
      giftSentLast7, giftSentPrev7, giftRecvLast7, giftRecvPrev7,
      liveNowEntry, liveThenEntry,
    ] = await Promise.all([
      sumInWindow(depositsCol, { ...approvedDep, createdAt: { $gte: d7 } }),
      sumInWindow(depositsCol, { ...approvedDep, createdAt: { $gte: d14, $lt: d7 } }),
      sumInWindow(withdrawalsCol, { ...activeWd, createdAt: { $gte: d7 } }),
      sumInWindow(withdrawalsCol, { ...activeWd, createdAt: { $gte: d14, $lt: d7 } }),
      sumInWindow(otherWdCol, { ...activeWd, createdAt: { $gte: d7 } }),
      sumInWindow(otherWdCol, { ...activeWd, createdAt: { $gte: d14, $lt: d7 } }),
      investmentsCol.find({ $or: or }).toArray(),
      sumInWindow(giftsCol, { senderId: uid, status: 'completed', createdAt: { $gte: d7 } }),
      sumInWindow(giftsCol, { senderId: uid, status: 'completed', createdAt: { $gte: d14, $lt: d7 } }),
      sumInWindow(giftsCol, { receiverId: uid, status: 'completed', createdAt: { $gte: d7 } }),
      sumInWindow(giftsCol, { receiverId: uid, status: 'completed', createdAt: { $gte: d14, $lt: d7 } }),
      ledgerCol.find({ userId: userOid, accountType: 'live' }).sort({ createdAt: -1 }).limit(1).toArray(),
      ledgerCol.findOne(
        { userId: userOid, accountType: 'live', createdAt: { $lt: d7 } },
        { sort: { createdAt: -1 } }
      ),
    ]);

    // Investment profit earned per window from profitHistory timestamps
    let invProfitLast7 = 0;
    let invProfitPrev7 = 0;
    for (const inv of investments) {
      for (const h of (inv.profitHistory || []) as { timestamp?: string; amount?: number }[]) {
        const t = h.timestamp ? new Date(h.timestamp).getTime() : 0;
        if (t >= d7.getTime()) invProfitLast7 += h.amount || 0;
        else if (t >= d14.getTime()) invProfitPrev7 += h.amount || 0;
      }
    }

    const wdLast7Total = wdLast7 + owdLast7;
    const wdPrev7Total = wdPrev7 + owdPrev7;
    const giftNetLast7 = giftRecvLast7 - giftSentLast7;
    const giftNetPrev7 = giftRecvPrev7 - giftSentPrev7;

    // Account balance: approximate balance 7d ago by subtracting net inflow
    // (approved deposits - withdrawals + investment profit + net gifts) of last 7d
    const accountBalance = user.accountBalance ?? 0;
    const netFlowLast7 = depLast7 - wdLast7Total + invProfitLast7 + giftNetLast7;
    const accountBalanceThen = accountBalance - netFlowLast7;

    // Live trading balance: reconstruct from bot_ledger balanceAfter entries
    const liveNow = liveNowEntry[0]?.balanceAfter ?? user.liveTradingBalance ?? 0;
    const liveThen = liveThenEntry?.balanceAfter ?? liveNow;

    const changePercent = {
      accountBalance: balancePct(accountBalance, accountBalanceThen),
      demoTrading: 0,
      liveTrading: balancePct(liveNow, liveThen),
      totalProfits: flowPct(invProfitLast7, invProfitPrev7),
      totalDeposit: flowPct(depLast7, depPrev7),
      totalWithdrawal: flowPct(wdLast7Total, wdPrev7Total),
    };

    return NextResponse.json({
      success: true,
      financialData: {
        accountBalance: user.accountBalance,
        welcomeBonus: user.welcomeBonus,
        totalProfits: user.totalProfits,
        totalWithdrawal: user.totalWithdrawal,
        totalDeposit: user.totalDeposit,
        fullName: user.fullName || user.username,
        country: user.country,
        profileImage: user.profileImage
      },
      changePercent
    });

  } catch (error) {
    console.error('Error fetching financial data:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
