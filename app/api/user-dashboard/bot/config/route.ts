import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/mongodb';
import { BOT_CONFIGS, getUserByAuth, logBotActivity, publicConfig } from '@/lib/bot-helpers';

export const dynamic = 'force-dynamic';

const ALLOWED_STRATEGIES = ['SR_DEMO_STRATEGY_V2'];

function sanitizeConfig(body: unknown) {
  const b = (body ?? {}) as Record<string, unknown>;
  const selectedInstruments = Array.isArray(b.selectedInstruments)
    ? b.selectedInstruments.filter((s): s is string => typeof s === 'string').slice(0, 50)
    : [];
  const stakeAmount = Number(b.stakeAmount);
  const riskLimits =
    b.riskLimits && typeof b.riskLimits === 'object'
      ? (b.riskLimits as Record<string, unknown>)
      : {};
  const strategyVersion = ALLOWED_STRATEGIES.includes(b.strategyVersion as string)
    ? (b.strategyVersion as string)
    : 'SR_DEMO_STRATEGY_V2';

  const cleanRisk: Record<string, number | null> = {};
  for (const key of ['maxOpenContracts', 'maxStake', 'durationSec', 'strategyLookbackTicks', 'takeProfit', 'stopLoss']) {
    const raw = riskLimits[key];
    if (raw === null) {
      cleanRisk[key] = null; // explicit clear
      continue;
    }
    const v = Number(raw);
    if (Number.isFinite(v) && v > 0) cleanRisk[key] = v;
  }

  // Martingale stake progression (optional). Absent -> leave untouched.
  let martingale: Record<string, number | boolean> | undefined;
  if (b.martingale !== undefined) {
    const mg =
      b.martingale && typeof b.martingale === 'object'
        ? (b.martingale as Record<string, unknown>)
        : {};
    martingale = { enabled: mg.enabled === true };
    const mult = Number(mg.multiplier);
    if (Number.isFinite(mult) && mult > 0) martingale.multiplier = mult;
    const steps = Number(mg.maxSteps);
    if (Number.isFinite(steps) && steps >= 1) {
      martingale.maxSteps = Math.min(20, Math.floor(steps));
    }
  }

  return {
    selectedInstruments,
    stakeAmount: Number.isFinite(stakeAmount) && stakeAmount > 0 ? stakeAmount : undefined,
    strategyVersion,
    riskLimits: cleanRisk,
    martingale,
  };
}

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
    const mode = request.nextUrl.searchParams.get('accountMode') === 'live' ? 'live' : 'demo';
    const cfg = await db.collection(BOT_CONFIGS).findOne({
      userId: user._id.toString(),
      accountMode: mode,
    });
    return NextResponse.json({ success: true, config: publicConfig(cfg), accountMode: mode });
  } catch (error) {
    console.error('Bot config GET error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load config' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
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
    const body = await request.json().catch(() => ({}));
    const clean = sanitizeConfig(body);
    const mode = request.nextUrl.searchParams.get('accountMode') === 'live' ? 'live' : 'demo';
    const userId = user._id.toString();
    const now = new Date();

    // Merge risk limits over the existing config so unrelated keys survive
    // and null values explicitly clear a rule.
    const existing = await db.collection(BOT_CONFIGS).findOne({ userId, accountMode: mode });
    const mergedRisk: Record<string, unknown> = {
      ...((existing?.riskLimits as Record<string, unknown>) ?? {}),
    };
    for (const [k, v] of Object.entries(clean.riskLimits)) {
      if (v === null) delete mergedRisk[k];
      else mergedRisk[k] = v;
    }
    clean.riskLimits = mergedRisk as Record<string, number>;

    const update: Record<string, unknown> = {
      $set: { ...clean, updatedAt: now },
      $setOnInsert: {
        userId,
        accountMode: mode,
        status: 'stopped',
        createdAt: now,
      },
    };
    // Remove undefined keys
    for (const k of Object.keys(clean)) {
      if (clean[k as keyof typeof clean] === undefined) {
        delete (update.$set as Record<string, unknown>)[k];
      }
    }

    const cfg = await db.collection(BOT_CONFIGS).findOneAndUpdate(
      { userId, accountMode: mode },
      update,
      { upsert: true, returnDocument: 'after' }
    );

    await logBotActivity(db, {
      userId,
      botRunId: cfg?.botRunId,
      kind: 'config_updated',
      message: 'Bot configuration updated',
      meta: clean as Record<string, unknown>,
    });

    return NextResponse.json({ success: true, config: publicConfig(cfg) });
  } catch (error) {
    console.error('Bot config PUT error:', error);
    return NextResponse.json({ success: false, error: 'Failed to save config' }, { status: 500 });
  }
}
