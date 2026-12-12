import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

const ALLOWED_TIMEFRAMES = [60, 300, 900];

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const sp = request.nextUrl.searchParams;
    const symbol = sp.get('symbol');
    const timeframe = parseInt(sp.get('timeframe') || '60', 10);
    const limit = Math.min(parseInt(sp.get('limit') || '120', 10) || 120, 500);

    if (!symbol) {
      return NextResponse.json({ success: false, error: 'symbol is required' }, { status: 400 });
    }
    if (!ALLOWED_TIMEFRAMES.includes(timeframe)) {
      return NextResponse.json({ success: false, error: 'Unsupported timeframe' }, { status: 400 });
    }

    const db = await connectToDatabase();
    const candles = await db
      .collection('market_candles')
      .find({ symbol, timeframeSec: timeframe }, { projection: { _id: 0 } })
      .sort({ openTime: -1 })
      .limit(limit)
      .toArray();

    candles.reverse();
    return NextResponse.json({ success: true, candles });
  } catch (error) {
    console.error('Market candles error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load candles' }, { status: 500 });
  }
}
