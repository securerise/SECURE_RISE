import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import clientPromise from '@/lib/mongodb';

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);

    if (!authUser?.email) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db();

    const user = await db.collection('users').findOne(
      { email: authUser.email },
      { projection: { accountBalance: 1, demoBotActivated: 1, liveBot: 1 } }
    );

    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      balance: user.accountBalance ?? 0,
      demoActivated: !!user.demoBotActivated,
      liveBot: user.liveBot ?? null,
    });
  } catch (error) {
    console.error('Bot state error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to load bot data' },
      { status: 500 }
    );
  }
}
