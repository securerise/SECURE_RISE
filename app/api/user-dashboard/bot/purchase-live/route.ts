import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import clientPromise from '@/lib/mongodb';

const PLANS = {
  standard: { price: 500, months: 5 },
  pro: { price: 1000, months: 12 },
} as const;

type PlanKey = keyof typeof PLANS;

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);

    if (!authUser?.email) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const planKey = (body.plan ?? 'standard') as PlanKey;
    const plan = PLANS[planKey];

    if (!plan) {
      return NextResponse.json({ success: false, error: 'Invalid plan' }, { status: 400 });
    }

    const { price, months } = plan;
    const now = new Date();
    const expiresAt = new Date(now);
    expiresAt.setMonth(expiresAt.getMonth() + months);

    const client = await clientPromise;
    const db = client.db();

    // One atomic update: only succeeds if the balance is enough AND no live bot is currently active.
    // This stops double-clicks and parallel requests from charging twice.
    const user = await db.collection('users').findOneAndUpdate(
      {
        email: authUser.email,
        accountBalance: { $gte: price },
        $or: [
          { 'liveBot.expiresAt': { $exists: false } },
          { 'liveBot.expiresAt': { $lte: now } },
        ],
      },
      {
        $inc: { accountBalance: -price },
        $set: {
          liveBot: { plan: planKey, activatedAt: now, expiresAt },
          updatedAt: new Date(),
        },
      },
      { returnDocument: 'after' }
    );

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Insufficient balance or a live bot is already active' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      plan: planKey,
      balance: user.accountBalance,
      liveBot: { activatedAt: now.toISOString(), expiresAt: expiresAt.toISOString() },
    });
  } catch (error) {
    console.error('Bot purchase error:', error);
    return NextResponse.json(
      { success: false, error: 'Purchase failed' },
      { status: 500 }
    );
  }
}
