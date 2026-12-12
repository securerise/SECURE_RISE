import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/mongodb';
import { BOT_CONFIGS, BOT_TRANSACTIONS, getUserByAuth } from '@/lib/bot-helpers';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser?.userId) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const db = await connectToDatabase();
    const user = await getUserByAuth(db, authUser);
    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }
    const userId = user._id.toString();
    const accountMode = request.nextUrl.searchParams.get('accountMode') === 'live' ? 'live' : 'demo';
    const cfg = await db.collection(BOT_CONFIGS).findOne({ userId, accountMode });
    const botRunId = cfg?.botRunId as string | undefined;

    const match: Record<string, unknown> = { userId, accountType: accountMode };
    if (botRunId) match.botRunId = botRunId;
    else match.botRunId = { $exists: false };

    const [agg] = await db
      .collection(BOT_TRANSACTIONS)
      .aggregate([
        { $match: match },
        {
          $group: {
            _id: null,
            totalStake: { $sum: { $ifNull: ['$stake', 0] } },
            totalPayout: { $sum: { $ifNull: ['$actualPayout', 0] } },
            totalRuns: { $sum: 1 },
            won: { $sum: { $cond: [{ $eq: ['$outcome', 'won'] }, 1, 0] } },
            lost: { $sum: { $cond: [{ $eq: ['$outcome', 'lost'] }, 1, 0] } },
            pending: { $sum: { $cond: [{ $eq: ['$status', 'open'] }, 1, 0] } },
            profitLoss: { $sum: { $ifNull: ['$profitLoss', 0] } },
          },
        },
      ])
      .toArray();

    const settled = (agg?.won ?? 0) + (agg?.lost ?? 0);
    return NextResponse.json({
      success: true,
      summary: {
        totalStake: agg?.totalStake ?? 0,
        totalPayout: agg?.totalPayout ?? 0,
        totalRuns: agg?.totalRuns ?? 0,
        contractsWon: agg?.won ?? 0,
        contractsLost: agg?.lost ?? 0,
        pending: agg?.pending ?? 0,
        totalProfitLoss: agg?.profitLoss ?? 0,
        winRate: settled > 0 ? (agg.won / settled) * 100 : 0,
      },
    });
  } catch (error) {
    console.error('Bot summary error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load summary' }, { status: 500 });
  }
}
