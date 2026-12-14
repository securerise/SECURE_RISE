import { Db, Document, ObjectId } from 'mongodb';
import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from './auth';
import { connectToDatabase } from './mongodb';
import { getUserByAuth, logBotActivity, BOT_CONFIGS } from './bot-helpers';

export type Transition = 'start' | 'pause' | 'resume' | 'stop';
export type AccountMode = 'demo' | 'live';

const TRANSITIONS: Record<Transition, { from: string[]; to: string; field?: string }> = {
  start: { from: ['stopped', 'paused', 'error'], to: 'active', field: 'startedAt' },
  pause: { from: ['active'], to: 'paused', field: 'pausedAt' },
  resume: { from: ['paused'], to: 'active' },
  stop: { from: ['active', 'paused', 'starting', 'error'], to: 'stopped', field: 'stoppedAt' },
};

export async function transitionBot(
  db: Db,
  user: Document,
  transition: Transition,
  accountMode: AccountMode = 'demo'
): Promise<{ ok: boolean; status?: number; error?: string; config?: Document | null }> {
  const userId = user._id.toString();

  // Entitlement check per account type.
  if (accountMode === 'live') {
    const liveBot = user.liveBot;
    const active = !!liveBot?.expiresAt && new Date(liveBot.expiresAt) > new Date();
    if (!active) {
      return { ok: false, status: 403, error: 'Live bot subscription is not active. Purchase a plan first.' };
    }
  } else if (!user.demoBotActivated) {
    return { ok: false, status: 403, error: 'Demo bot is not activated for this account' };
  }

  // An active auto bot session owns this account mode — manual start is
  // blocked until the session ends or auto bot is disabled.
  if (transition === 'start') {
    const autoCfg = await db.collection('auto_bot_configs').findOne({ userId });
    const autoState = autoCfg?.state as { activeSession?: string | null; accountMode?: string | null } | undefined;
    if (autoState?.activeSession && (autoState.accountMode ?? 'live') === accountMode) {
      return {
        ok: false,
        status: 409,
        error:
          'An auto bot session is currently running on this account. ' +
          'Disable the session in Auto Bot settings (or wait for it to finish) before starting manually.',
      };
    }
  }

  const rule = TRANSITIONS[transition];
  const now = new Date();
  const setFields: Record<string, unknown> = {
    status: rule.to,
    updatedAt: now,
    lastHeartbeat: now,
  };
  if (rule.field) setFields[rule.field] = now;
  if (transition === 'start' || transition === 'resume') {
    // New run id on start; keep same run on resume
    if (transition === 'start') {
      setFields.botRunId = new ObjectId().toString();
      setFields.martingaleLossStreak = 0;
    }
    setFields.pausedAt = null;
  }
  if (transition === 'stop') setFields.stoppedAt = now;

  // Capture the previous run before the transition so a superseded run can
  // still get its completion report.
  const prevCfg = await db.collection(BOT_CONFIGS).findOne({ userId, accountMode });

  const cfg = await db.collection(BOT_CONFIGS).findOneAndUpdate(
    {
      userId,
      accountMode,
      status: { $in: rule.from },
    },
    {
      $set: setFields,
      $setOnInsert: {
        userId,
        accountMode,
        selectedInstruments: [],
        stakeAmount: 1,
        strategyVersion: 'SR_DEMO_STRATEGY_V2',
        riskLimits: {},
        createdAt: now,
      },
    },
    { upsert: transition === 'start', returnDocument: 'after' }
  );

  if (!cfg) {
    // Either no config exists (for pause/resume/stop) or wrong state.
    const existing = await db.collection(BOT_CONFIGS).findOne({ userId, accountMode });
    if (!existing && transition !== 'start') {
      return { ok: false, status: 404, error: 'No bot configuration found' };
    }
    return {
      ok: false,
      status: 409,
      error: `Cannot ${transition}: bot is not in a valid state (${existing?.status ?? 'none'})`,
    };
  }

  const kindMap: Record<Transition, string> = {
    start: 'bot_started',
    pause: 'bot_paused',
    resume: 'bot_resumed',
    stop: 'bot_stopped',
  };
  const label = accountMode === 'live' ? 'Live' : 'Demo';
  const msgMap: Record<Transition, string> = {
    start: `${label} bot started`,
    pause: `${label} bot paused`,
    resume: `${label} bot resumed`,
    stop: `${label} bot stopped`,
  };
  await logBotActivity(db, {
    userId,
    botRunId: cfg.botRunId,
    kind: kindMap[transition],
    message: msgMap[transition],
  });

  // Telegram reporting: launch announcements are admin-only, but every user
  // gets a private completion report for their library. Failures here must
  // never break the trading transition.
  try {
    const reports = await import('./telegram-reports');
    const isReportAdmin = reports.isAuthorizedReportAdmin(user);
    if (transition === 'start' && cfg.botRunId) {
      if (isReportAdmin) {
        await reports.ensureLaunchReportJob(db, user, cfg);
      }
      const prevRunId = prevCfg?.botRunId ? String(prevCfg.botRunId) : null;
      if (prevCfg && prevRunId && prevRunId !== String(cfg.botRunId)) {
        await reports.ensureCompletionReportJob(
          db,
          user,
          { ...prevCfg, stoppedAt: now },
          'superseded_by_new_run'
        );
      }
    } else if (transition === 'stop' && cfg.botRunId) {
      await reports.ensureCompletionReportJob(db, user, cfg, 'manual');
    }
  } catch (reportError) {
    console.error('Telegram report enqueue failed:', reportError);
  }

  const publicCfg = { ...(cfg as Document) };
  delete publicCfg.userId;
  delete publicCfg._id;
  return { ok: true, config: publicCfg };
}

export function botTransitionHandler(transition: Transition) {
  return async function POST(request: NextRequest) {
    try {
      const authUser = await getAuthUser(request);
      if (!authUser?.userId) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
      }
      // Account mode comes from ?accountMode=live|demo or a JSON body.
      let accountMode: AccountMode = 'demo';
      const q = request.nextUrl.searchParams.get('accountMode');
      if (q === 'live' || q === 'demo') accountMode = q;
      else {
        const body = await request.json().catch(() => null);
        if (body?.accountMode === 'live' || body?.accountMode === 'demo') accountMode = body.accountMode;
      }
      const db = await connectToDatabase();
      const user = await getUserByAuth(db, authUser);
      if (!user) {
        return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
      }
      const result = await transitionBot(db, user, transition, accountMode);
      if (!result.ok) {
        return NextResponse.json({ success: false, error: result.error }, { status: result.status ?? 400 });
      }
      return NextResponse.json({ success: true, config: result.config });
    } catch (error) {
      console.error(`Bot ${transition} error:`, error);
      return NextResponse.json({ success: false, error: `Failed to ${transition} bot` }, { status: 500 });
    }
  };
}
