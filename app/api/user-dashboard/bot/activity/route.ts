import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/mongodb';
import { BOT_ACTIVITY, BOT_CONFIGS, getUserByAuth } from '@/lib/bot-helpers';

export const dynamic = 'force-dynamic';

const MAX_LIMIT = 200;

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser?.userId) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const sp = request.nextUrl.searchParams;
    const limit = Math.min(parseInt(sp.get('limit') || '100', 10) || 100, MAX_LIMIT);
    const before = sp.get('before');

    const db = await connectToDatabase();
    const user = await getUserByAuth(db, authUser);
    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    const accountMode = sp.get('accountMode') === 'live' ? 'live' : 'demo';
    const cfg = await db.collection(BOT_CONFIGS).findOne({
      userId: user._id.toString(),
      accountMode,
    });
    const botRunId = cfg?.botRunId as string | undefined;
    if (!botRunId) {
      return NextResponse.json({ success: true, entries: [] });
    }

    const query: Record<string, unknown> = { userId: user._id.toString(), botRunId };
    if (before) {
      const d = new Date(before);
      if (!isNaN(d.getTime())) query.createdAt = { $lt: d };
    }

    const docs = await db
      .collection(BOT_ACTIVITY)
      .find(query, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();

    return NextResponse.json({ success: true, entries: docs });
  } catch (error) {
    console.error('Bot activity error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load activity' }, { status: 500 });
  }
}
