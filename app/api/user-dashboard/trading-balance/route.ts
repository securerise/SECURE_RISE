import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import clientPromise from '@/lib/mongodb';

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);

    if (!authUser?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db();

    const user = await db.collection('users').findOne(
      { email: authUser.email },
      { projection: { accountBalance: 1, demoTradingBalance: 1, liveTradingBalance: 1 } }
    );

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      accountBalance: user.accountBalance ?? 0,
      demoTradingBalance: user.demoTradingBalance ?? 0,
      liveTradingBalance: user.liveTradingBalance ?? 0,
    });
  } catch (error) {
    console.error('Error fetching trading balances:', error);
    return NextResponse.json(
      { error: 'Failed to fetch trading balances' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);

    if (!authUser?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Direct demo-balance editing is admin-only. Regular users' demo balance
    // is managed exclusively through the audited bot ledger.
    const isAdmin = Array.isArray(authUser.role) && authUser.role.includes('admin');
    if (!isAdmin) {
      return NextResponse.json(
        { error: 'Demo balance can only be modified by an administrator' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { demoTradingBalance } = body;

    if (
      demoTradingBalance === undefined ||
      typeof demoTradingBalance !== 'number' ||
      !Number.isFinite(demoTradingBalance) ||
      demoTradingBalance < 0
    ) {
      return NextResponse.json(
        { error: 'demoTradingBalance must be a non-negative number' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

    const result = await db.collection('users').updateOne(
      { email: authUser.email },
      {
        $set: {
          demoTradingBalance,
          updatedAt: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      demoTradingBalance,
    });
  } catch (error) {
    console.error('Error updating demo trading balance:', error);
    return NextResponse.json(
      { error: 'Failed to update demo trading balance' },
      { status: 500 }
    );
  }
}
