import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/mongodb';
import { getUserByAuth } from '@/lib/bot-helpers';

export const dynamic = 'force-dynamic';

const COLLECTION = 'auto_bot_configs';
const SESSION_KEYS = ['morning', 'afternoon', 'night'] as const;
type SessionKey = (typeof SESSION_KEYS)[number];

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const DEFAULT_TIMEZONE = 'UTC';

function isValidTimezone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

function num(v: unknown): number | undefined {
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

function sanitizeLogic(raw: unknown) {
  const l = (raw ?? {}) as Record<string, unknown>;
  const stakeAmount = num(l.stakeAmount);
  if (stakeAmount === undefined || stakeAmount <= 0) return null;

  const logic: Record<string, unknown> = { stakeAmount };
  for (const key of ['takeProfit', 'stopLoss'] as const) {
    const v = num(l[key]);
    if (v !== undefined && v > 0) logic[key] = v;
  }
  const moc = num(l.maxOpenContracts);
  if (moc !== undefined) logic.maxOpenContracts = Math.min(10, Math.max(1, Math.floor(moc)));
  const dur = num(l.durationSec);
  if (dur !== undefined && dur >= 5) logic.durationSec = Math.floor(dur);

  const mgRaw = l.martingale;
  if (mgRaw && typeof mgRaw === 'object') {
    const mg = mgRaw as Record<string, unknown>;
    const multiplier = num(mg.multiplier);
    const maxSteps = num(mg.maxSteps);
    logic.martingale = {
      enabled: mg.enabled === true,
      multiplier: multiplier !== undefined && multiplier > 0 ? multiplier : 2,
      maxSteps: maxSteps !== undefined ? Math.min(20, Math.max(1, Math.floor(maxSteps))) : 3,
    };
  }
  return logic;
}

type SessionDoc = Record<string, unknown>;

function sanitizeSession(raw: unknown, label: string): { session: SessionDoc } | { error: string } {
  const s = (raw ?? {}) as Record<string, unknown>;
  const enabled = s.enabled === true;
  const start = typeof s.start === 'string' && TIME_RE.test(s.start) ? s.start : enabled ? null : '00:00';
  const end = typeof s.end === 'string' && TIME_RE.test(s.end) ? s.end : enabled ? null : '23:59';
  if (!start || !end) return { error: `${label}: start and end must be valid times (HH:MM)` };
  if (enabled && start === end) return { error: `${label}: start and end time cannot be the same` };

  const maxRuns = Math.floor(num(s.maxRuns) ?? 1);
  const rawLogics = Array.isArray(s.stakeLogics) ? s.stakeLogics.slice(0, 10) : [];
  const stakeLogics = rawLogics.map(sanitizeLogic).filter((l): l is NonNullable<typeof l> => l !== null);

  if (enabled) {
    if (maxRuns < 1 || maxRuns > 50) return { error: `${label}: times to run must be between 1 and 50` };
    if (stakeLogics.length === 0) {
      return { error: `${label}: add at least one stake logic with a stake amount greater than 0` };
    }
    if (stakeLogics.length < rawLogics.length) {
      return { error: `${label}: every stake logic needs a stake amount greater than 0` };
    }
  }

  return {
    session: {
      enabled,
      accountMode: s.accountMode === 'demo' ? 'demo' : 'live',
      start,
      end,
      maxRuns: enabled ? maxRuns : 0,
      stakeLogics: enabled ? stakeLogics : [],
    },
  };
}

type CleanBody =
  | { error: string }
  | {
      enabled: boolean;
      timezone: string;
      sessions: Record<SessionKey, SessionDoc | null>;
    };

function sanitizeBody(body: unknown): CleanBody {
  const b = (body ?? {}) as Record<string, unknown>;
  const enabled = b.enabled === true;
  const tzRaw = typeof b.timezone === 'string' ? b.timezone.trim() : '';
  const timezone = tzRaw && isValidTimezone(tzRaw) ? tzRaw : DEFAULT_TIMEZONE;

  const sessionsRaw = (b.sessions ?? {}) as Record<string, unknown>;
  const sessions: Record<SessionKey, SessionDoc | null> = {
    morning: null,
    afternoon: null,
    night: null,
  };
  for (const key of SESSION_KEYS) {
    if (sessionsRaw[key] === undefined) continue;
    const result = sanitizeSession(sessionsRaw[key], key);
    if ('error' in result) return { error: result.error };
    sessions[key] = result.session;
  }

  return { enabled, timezone, sessions } as const;
}

function publicDoc(doc: Record<string, unknown> | null) {
  if (!doc) return null;
  const { _id, userId, ...rest } = doc;
  void _id;
  void userId;
  return rest;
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

    const liveBot = (user.liveBot ?? null) as { plan?: string; activatedAt?: string; expiresAt?: string } | null;
    const liveActive = !!liveBot?.expiresAt && new Date(liveBot.expiresAt) > new Date();

    const doc = await db.collection(COLLECTION).findOne({ userId: user._id.toString() });
    return NextResponse.json({
      success: true,
      eligible: liveActive,
      liveBot,
      config: publicDoc(doc as Record<string, unknown> | null),
    });
  } catch (error) {
    console.error('Auto bot GET error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load auto bot config' }, { status: 500 });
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

    const liveBot = user.liveBot ?? null;
    const liveActive = !!liveBot?.expiresAt && new Date(liveBot.expiresAt) > new Date();
    if (!liveActive) {
      return NextResponse.json(
        { success: false, error: 'Auto bot sessions require an active Live Trading Bot subscription' },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const clean = sanitizeBody(body);
    if ('error' in clean) {
      return NextResponse.json({ success: false, error: clean.error }, { status: 400 });
    }
    const resetProgress = (body as Record<string, unknown>).resetProgress === true;

    const userId = user._id.toString();
    const now = new Date();
    const sessions: Record<string, unknown> = {};
    for (const key of SESSION_KEYS) {
      const s = clean.sessions[key];
      sessions[key] = s ?? { enabled: false, accountMode: 'live', start: '06:00', end: '11:00', maxRuns: 0, stakeLogics: [] };
    }

    const setFields: Record<string, unknown> = {
      enabled: clean.enabled,
      timezone: clean.timezone,
      sessions,
      accountMode: 'live',
      updatedAt: now,
    };

    if (resetProgress) {
      const existing = await db.collection(COLLECTION).findOne({ userId });
      const activeSession = (existing?.state as { activeSession?: string | null } | undefined)?.activeSession;
      if (activeSession) {
        return NextResponse.json(
          { success: false, error: 'A session is currently running — wait for it to finish before resetting progress' },
          { status: 409 }
        );
      }
      setFields['state.activeSession'] = null;
      setFields['state.sessionKey'] = null;
      setFields['state.accountMode'] = null;
      setFields['state.botRunId'] = null;
      setFields['state.tradesCompleted'] = 0;
      setFields['state.logicIndex'] = 0;
      setFields['state.preAutoConfig'] = null;
      setFields['state.cooldownUntil'] = null;
      setFields['state.lastEndReason'] = null;
    }

    const doc = await db.collection(COLLECTION).findOneAndUpdate(
      { userId },
      {
        $set: setFields,
        $setOnInsert: {
          userId,
          state: {
            activeSession: null,
            sessionKey: null,
            botRunId: null,
            tradesCompleted: 0,
            logicIndex: 0,
            startedAt: null,
            lastEndedAt: null,
            lastEndReason: null,
          },
          createdAt: now,
        },
      },
      { upsert: true, returnDocument: 'after' }
    );

    return NextResponse.json({ success: true, config: publicDoc(doc as Record<string, unknown>) });
  } catch (error) {
    console.error('Auto bot PUT error:', error);
    return NextResponse.json({ success: false, error: 'Failed to save auto bot config' }, { status: 500 });
  }
}
