import { Db, ObjectId } from 'mongodb';

export const BOT_CONFIGS = 'bot_configs';
export const BOT_TRANSACTIONS = 'bot_transactions';
export const BOT_LEDGER = 'bot_ledger';
export const BOT_ACTIVITY = 'bot_activity_logs';

export type BotStatus = 'stopped' | 'starting' | 'active' | 'paused' | 'error';
export type AccountMode = 'demo' | 'live';

export interface BotConfigDoc {
  userId: string; // users._id hex string
  accountMode: AccountMode;
  status: BotStatus;
  selectedInstruments: string[];
  stakeAmount: number;
  strategyVersion: string;
  riskLimits: {
    maxOpenContracts?: number;
    maxStake?: number;
    durationSec?: number;
    strategyLookbackTicks?: number;
    takeProfit?: number;
    stopLoss?: number;
  };
  martingale?: {
    enabled?: boolean;
    multiplier?: number;
    maxSteps?: number;
  };
  martingaleLossStreak?: number;
  botRunId?: string;
  startedAt?: Date;
  pausedAt?: Date;
  stoppedAt?: Date;
  lastHeartbeat?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export async function getUserByAuth(db: Db, authUser: { userId: string; email: string }) {
  const byId = await db.collection('users').findOne({ _id: new ObjectId(authUser.userId) });
  if (byId) return byId;
  return db.collection('users').findOne({ email: authUser.email });
}

export async function getBotConfig(db: Db, userId: string, accountMode: AccountMode = 'demo') {
  return db.collection(BOT_CONFIGS).findOne({ userId, accountMode });
}

export async function logBotActivity(
  db: Db,
  entry: { userId: string; botRunId?: string; kind: string; message: string; meta?: Record<string, unknown> }
) {
  await db.collection(BOT_ACTIVITY).insertOne({
    userId: entry.userId,
    botRunId: entry.botRunId ?? null,
    kind: entry.kind,
    message: entry.message,
    meta: entry.meta ?? {},
    createdAt: new Date(),
  });
}

export function publicConfig(cfg: unknown) {
  if (!cfg || typeof cfg !== 'object') return null;
  const rest = { ...(cfg as Record<string, unknown>) };
  delete rest.userId;
  delete rest._id;
  return rest;
}
