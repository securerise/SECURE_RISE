import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/mongodb';
import { BOT_CONFIGS, BOT_TRANSACTIONS, getUserByAuth } from '@/lib/bot-helpers';

export const dynamic = 'force-dynamic';

const MAX_LIMIT = 100;

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser?.userId) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const sp = request.nextUrl.searchParams;
    const limit = Math.min(parseInt(sp.get('limit') || '50', 10) || 50, MAX_LIMIT);
    const before = sp.get('before'); // ISO date cursor

    const db = await connectToDatabase();
    const user = await getUserByAuth(db, authUser);
    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    const accountMode = sp.get('accountMode') === 'live' ? 'live' : 'demo';
    const scopeAll = sp.get('scope') === 'all';
    const cfg = scopeAll
      ? null
      : await db.collection(BOT_CONFIGS).findOne({
          userId: user._id.toString(),
          accountMode,
        });
    const botRunId = cfg?.botRunId as string | undefined;
    if (!scopeAll && !botRunId) {
      return NextResponse.json({ success: true, transactions: [], nextCursor: null });
    }

    const query: Record<string, unknown> = {
      userId: user._id.toString(),
      accountType: accountMode,
    };
    if (botRunId) query.botRunId = botRunId;
    if (before) {
      const d = new Date(before);
      if (!isNaN(d.getTime())) query.createdAt = { $lt: d };
    }

    const docs = await db
      .collection(BOT_TRANSACTIONS)
      .find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();

    const transactions = docs.map((d) => ({
      id: d._id.toString(),
      instrument: d.instrument,
      contractType: d.contractType,
      direction: d.direction,
      stake: d.stake,
      currency: d.currency,
      entryPrice: d.entryPrice,
      entryEpochMs: d.entryEpochMs,
      exitPrice: d.exitPrice,
      realExitPrice: d.realExitPrice,
      marketOutcome: d.marketOutcome,
      biasedApplied: d.biasedApplied,
      exitEpochMs: d.exitEpochMs,
      expiresAtEpochMs: d.expiresAtEpochMs,
      duration: d.duration,
      potentialPayout: d.potentialPayout,
      actualPayout: d.actualPayout,
      profitLoss: d.profitLoss,
      outcome: d.outcome,
      status: d.status,
      strategyVersion: d.strategyVersion,
      createdAt: d.createdAt,
      settledAt: d.settledAt,
    }));

    return NextResponse.json({
      success: true,
      transactions,
      nextCursor: transactions.length === limit ? transactions[transactions.length - 1].createdAt : null,
    });
  } catch (error) {
    console.error('Bot transactions error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load transactions' }, { status: 500 });
  }
}
