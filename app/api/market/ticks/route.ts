import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

const MAX_LIMIT = 500;

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const sp = request.nextUrl.searchParams;
    const symbol = sp.get('symbol');
    const since = parseInt(sp.get('since') || '0', 10);
    const limit = Math.min(parseInt(sp.get('limit') || '200', 10) || 200, MAX_LIMIT);

    if (!symbol) {
      return NextResponse.json({ success: false, error: 'symbol is required' }, { status: 400 });
    }

    const db = await connectToDatabase();
    const query: Record<string, unknown> = {
      symbol,
      publishedAt: { $exists: true },
    };
    if (since > 0) {
      query.sourceEpochMs = { $gt: since };
    }

    const ticks = await db
      .collection('delayed_market_ticks')
      .find(query, {
        projection: {
          _id: 0,
          symbol: 1,
          price: 1,
          sourceEpoch: 1,
          sourceEpochMs: 1,
          publishedAt: 1,
        },
      })
      .sort({ sourceEpochMs: since > 0 ? 1 : -1 })
      .limit(limit)
      .toArray();

    // For "since" incremental fetches return ascending; for history return descending.
    if (since <= 0) ticks.reverse();

    return NextResponse.json({ success: true, ticks });
  } catch (error) {
    console.error('Market ticks error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load ticks' }, { status: 500 });
  }
}
