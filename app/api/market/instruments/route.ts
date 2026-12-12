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

    const db = await connectToDatabase();
    const instruments = await db
      .collection('market_instruments')
      .find({}, { projection: { _id: 0 } })
      .sort({ pending: 1, displayName: 1 })
      .limit(200)
      .toArray();

    return NextResponse.json({ success: true, instruments });
  } catch (error) {
    console.error('Market instruments error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load instruments' }, { status: 500 });
  }
}
