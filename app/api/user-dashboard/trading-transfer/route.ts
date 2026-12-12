import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import clientPromise from '@/lib/mongodb';

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);

    if (!authUser?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { direction, amount } = body;

    if (!['to-live', 'to-account'].includes(direction)) {
      return NextResponse.json({ error: 'Invalid direction' }, { status: 400 });
    }

    const value = parseFloat(amount);
    if (!Number.isFinite(value) || value <= 0) {
      return NextResponse.json({ error: 'Amount must be a positive number' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    const session = client.startSession();

    try {
      let newAccountBalance = 0;
      let newLiveBalance = 0;

      await session.withTransaction(async () => {
        const user = await db.collection('users').findOne(
          { email: authUser.email },
          { session }
        );

        if (!user) {
          throw new Error('User not found');
        }

        const accountBalance = user.accountBalance ?? 0;
        const liveBalance = user.liveTradingBalance ?? 0;

        if (direction === 'to-live') {
          if (accountBalance < value) throw new Error('Insufficient account balance');
          newAccountBalance = accountBalance - value;
          newLiveBalance = liveBalance + value;
        } else {
          if (liveBalance < value) throw new Error('Insufficient live trading balance');
          newAccountBalance = accountBalance + value;
          newLiveBalance = liveBalance - value;
        }

        await db.collection('users').updateOne(
          { email: authUser.email },
          {
            $set: {
              accountBalance: newAccountBalance,
              liveTradingBalance: newLiveBalance,
              updatedAt: new Date(),
            },
          },
          { session }
        );
      });

      return NextResponse.json({
        success: true,
        direction,
        amount: value,
        accountBalance: newAccountBalance,
        liveTradingBalance: newLiveBalance,
      });
    } finally {
      await session.endSession();
    }
  } catch (error: any) {
    const message = error?.message || 'Transfer failed';
    const status = message === 'User not found' ? 404 : message.includes('Insufficient') ? 400 : 500;
    if (status === 500) console.error('Transfer error:', error);
    return NextResponse.json({ error: message }, { status });
  }
}
