import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const symbol = request.nextUrl.searchParams.get('symbol');
    if (!symbol) {
      return NextResponse.json({ success: false, error: 'symbol is required' }, { status: 400 });
    }

    const db = await connectToDatabase();
    const tick = await db.collection('delayed_market_ticks').findOne(
      { symbol, publishedAt: { $exists: true } },
      { sort: { sourceEpochMs: -1 }, projection: { _id: 0 } }
    );

    if (!tick) {
      return NextResponse.json({ success: true, tick: null });
    }
    return NextResponse.json({ success: true, tick });
  } catch (error) {
    console.error('Market price error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load price' }, { status: 500 });
  }
}
