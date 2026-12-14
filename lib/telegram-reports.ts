import { Db, Document, ObjectId } from 'mongodb';
import { NextRequest } from 'next/server';
import { getAuthUser } from './auth';
import { connectToDatabase } from './mongodb';
import { getUserByAuth } from './bot-helpers';

export const TELEGRAM_REPORTS = 'telegram_reports';
export const TELEGRAM_REPORT_SETTINGS = 'telegram_report_settings';
export const REPORT_GRIDFS_BUCKET = 'telegram_report_images';
export const REPORT_AUTHORIZED_EMAIL =
  (process.env.TELEGRAM_REPORTS_ADMIN_EMAIL || '').trim().toLowerCase() || 'secureize@gmail.com';
export const DEFAULT_REPORT_WEBSITE = 'https://securerise.vervel.app';

export type ReportAccountMode = 'demo' | 'live';

/**
 * Server-side gate for the Telegram reporting system.
 * Requires BOTH the database email and the database role — never trust
 * values supplied by the frontend or a stale JWT.
 */
export function isAuthorizedReportAdmin(user: Document | null | undefined): boolean {
  if (!user) return false;
  const email = String(user.email || '').trim().toLowerCase();
  const roles = Array.isArray(user.role) ? user.role : user.role ? [user.role] : [];
  return email === REPORT_AUTHORIZED_EMAIL && roles.includes('admin');
}

export async function getReportAdminContext(request: NextRequest) {
  const authUser = await getAuthUser(request);
  if (!authUser?.userId) return { status: 401 as const, error: 'Unauthorized' };
  const db = await connectToDatabase();
  const user = await getUserByAuth(db, authUser);
  if (!isAuthorizedReportAdmin(user)) {
    return { status: 403 as const, error: 'Forbidden' };
  }
  return { status: 200 as const, db, user: user as Document };
}

/** Convert MongoDB docs into JSON-safe objects (ObjectId -> hex string). */
export function serializeReport<T = Record<string, unknown>>(doc: Document | null): T | null {
  if (!doc) return null;
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(doc)) {
    if (value instanceof ObjectId) out[key] = value.toHexString();
    else if (value instanceof Date) out[key] = value.toISOString();
    else out[key] = value;
  }
  return out as T;
}

function balanceField(accountMode: string): 'demoTradingBalance' | 'liveTradingBalance' {
  return accountMode === 'live' ? 'liveTradingBalance' : 'demoTradingBalance';
}

function asStringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string' && !!v) : [];
}

function configSnapshot(cfg: Document): Record<string, unknown> {
  const risk = (cfg.riskLimits && typeof cfg.riskLimits === 'object' ? cfg.riskLimits : {}) as Record<string, unknown>;
  const martingale = (cfg.martingale && typeof cfg.martingale === 'object' ? cfg.martingale : {}) as Record<string, unknown>;
  return {
    stakeAmount: cfg.stakeAmount ?? null,
    takeProfit: risk.takeProfit ?? null,
    stopLoss: risk.stopLoss ?? null,
    maxOpenContracts: risk.maxOpenContracts ?? null,
    maxStake: risk.maxStake ?? null,
    durationSec: risk.durationSec ?? null,
    strategyLookbackTicks: risk.strategyLookbackTicks ?? null,
    martingale: {
      enabled: martingale.enabled === true,
      multiplier: martingale.multiplier ?? null,
      maxSteps: martingale.maxSteps ?? null,
    },
    selectedInstruments: asStringList(cfg.selectedInstruments),
    resolvedInstruments: asStringList(cfg.resolvedInstruments),
    strategyVersion: cfg.strategyVersion ?? null,
    currency: 'USD',
  };
}

function baseReportDoc(args: {
  reportKey: string;
  reportType: 'launch' | 'completion';
  user: Document;
  accountMode: string;
  botRunId: string;
  status: string;
  config: Record<string, unknown>;
  session: Record<string, unknown>;
  completionReason?: string | null;
  startingBalance?: unknown;
  endingBalance?: unknown;
  markets: string[];
  audience?: 'channel' | 'user';
}): Document {
  const now = new Date();
  const cfg = args.config as Record<string, unknown>;
  const mg = (cfg.martingale ?? {}) as Record<string, unknown>;
  return {
    reportKey: args.reportKey,
    reportType: args.reportType,
    userId: String(args.user._id),
    userEmail: args.user.email ?? null,
    userName: (args.user.name as string) || (args.user.username as string) || null,
    audience: args.audience ?? (isAuthorizedReportAdmin(args.user) ? 'channel' : 'user'),
    accountMode: args.accountMode,
    botRunId: args.botRunId,
    status: args.status,
    approvalStatus: 'pending',
    completionReason: args.completionReason ?? null,
    sessionStartedAt: (args.session.startedAt as Date) ?? null,
    sessionCompletedAt: (args.session.completedAt as Date) ?? null,
    startingBalance: args.startingBalance ?? null,
    endingBalance: args.endingBalance ?? null,
    stakeAmount: cfg.stakeAmount ?? null,
    takeProfit: cfg.takeProfit ?? null,
    stopLoss: cfg.stopLoss ?? null,
    martingaleEnabled: mg.enabled === true,
    strategyVersion: cfg.strategyVersion ?? null,
    markets: args.markets,
    payload: {
      reportType: args.reportType,
      accountMode: args.accountMode,
      botRunId: args.botRunId,
      website: DEFAULT_REPORT_WEBSITE,
      generatedAt: now.toISOString(),
      config: args.config,
      session: args.session,
      results: {},
    },
    caption: null,
    image: { mimeType: 'image/png', fileId: null, size: null, hash: null, generatedAt: null, status: 'pending' },
    generationError: null,
    imageGenerationStatus: 'pending',
    generationAttempts: 0,
    telegramChatId: null,
    telegramMessageId: null,
    telegramSentAt: null,
    telegramDeliveryStatus: 'not_sent',
    telegramDeliveryError: null,
    telegramAttempts: 0,
    lastTelegramAttemptAt: null,
    nextAttemptAt: null,
    publicationError: null,
    approvalHistory: [],
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Record a launch announcement job after a successful bot start.
 * Idempotent via unique reportKey; never throws into the trading path.
 */
export async function ensureLaunchReportJob(db: Db, user: Document, cfg: Document): Promise<string | null> {
  if (!isAuthorizedReportAdmin(user)) return null;
  const userId = String(user._id);
  const accountMode = (cfg.accountMode as ReportAccountMode) || 'demo';
  const botRunId = cfg.botRunId ? String(cfg.botRunId) : null;
  if (!botRunId) return null;

  const config = configSnapshot(cfg);
  const startedAt = (cfg.startedAt as Date) ?? new Date();
  const startingBalance = user[balanceField(accountMode)] ?? null;
  const markets = (config.resolvedInstruments as string[])?.length
    ? (config.resolvedInstruments as string[])
    : (config.selectedInstruments as string[]);

  const doc = baseReportDoc({
    reportKey: `launch:${userId}:${accountMode}:${botRunId}`,
    reportType: 'launch',
    user,
    accountMode,
    botRunId,
    status: 'pending_generation',
    config,
    session: { startedAt, startingBalance },
    startingBalance,
    markets: markets ?? [],
    audience: 'channel',
  });

  await db.collection(TELEGRAM_REPORTS).updateOne(
    { reportKey: doc.reportKey },
    { $setOnInsert: doc },
    { upsert: true }
  );
  return doc.reportKey as string;
}

/**
 * Record a completion report job for a finished/superseded run.
 * Status is waiting_for_settlement while open contracts remain; the Python
 * report worker generates the image once everything settles.
 */
export async function ensureCompletionReportJob(
  db: Db,
  user: Document,
  cfg: Document,
  reason: string
): Promise<string | null> {
  // Every user gets a private completion report for their library; only the
  // authorized admin's reports are eligible for Telegram channel publication.
  const userId = String(user._id);
  const accountMode = (cfg.accountMode as ReportAccountMode) || 'demo';
  const botRunId = cfg.botRunId ? String(cfg.botRunId) : null;
  if (!botRunId) return null;

  const openCount = await db.collection('bot_transactions').countDocuments({
    userId,
    accountType: accountMode,
    botRunId,
    status: 'open',
  });

  // Prefer the immutable launch-time snapshot for starting balance/markets.
  let launchPayload: Document | null = null;
  try {
    const launch = await db.collection(TELEGRAM_REPORTS).findOne(
      { reportKey: `launch:${userId}:${accountMode}:${botRunId}` },
      { projection: { payload: 1 } }
    );
    launchPayload = (launch?.payload as Document) ?? null;
  } catch {
    launchPayload = null;
  }
  const launchSession = (launchPayload?.session as Document) ?? {};
  const launchConfig = (launchPayload?.config as Document) ?? {};

  const config = configSnapshot(cfg);
  for (const key of ['selectedInstruments', 'resolvedInstruments', 'strategyVersion', 'stakeAmount', 'takeProfit', 'stopLoss', 'durationSec']) {
    const cv = config[key];
    const lv = launchConfig[key];
    if ((cv === null || cv === undefined || (Array.isArray(cv) && cv.length === 0)) && lv !== null && lv !== undefined) {
      config[key] = lv;
    }
  }
  if (launchConfig.martingale && !(config.martingale as Record<string, unknown>)?.enabled) {
    config.martingale = launchConfig.martingale;
  }

  const startedAt = (cfg.startedAt as Date) ?? (launchSession.startedAt as Date) ?? null;
  const completedAt = (cfg.stoppedAt as Date) ?? (cfg.pausedAt as Date) ?? new Date();
  const startingBalance = launchSession.startingBalance ?? null;
  const markets =
    ((config.resolvedInstruments as string[])?.length ? config.resolvedInstruments : config.selectedInstruments) as string[];

  const doc = baseReportDoc({
    reportKey: `completion:${userId}:${accountMode}:${botRunId}`,
    reportType: 'completion',
    user,
    accountMode,
    botRunId,
    status: openCount > 0 ? 'waiting_for_settlement' : 'pending_generation',
    config,
    session: {
      startedAt,
      completedAt,
      completionReason: reason,
      startingBalance,
      endingBalance: null,
    },
    completionReason: reason,
    startingBalance,
    markets: markets ?? [],
  });

  await db.collection(TELEGRAM_REPORTS).updateOne(
    { reportKey: doc.reportKey },
    { $setOnInsert: doc },
    { upsert: true }
  );
  return doc.reportKey as string;
}
