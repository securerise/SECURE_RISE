import { NextRequest, NextResponse } from 'next/server';
import { Db, Document } from 'mongodb';
import { getAuthUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/mongodb';
import { getBotConfig, getUserByAuth, publicConfig } from '@/lib/bot-helpers';

export const dynamic = 'force-dynamic';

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
    const config = await getBotConfig(db, user._id.toString(), mode);
    const liveBot = user.liveBot ?? null;
    const liveActive =
      !!liveBot?.expiresAt && new Date(liveBot.expiresAt) > new Date();

    return NextResponse.json({
      success: true,
      data: {
        userId: user._id.toString(),
        balances: {
          account: user.accountBalance ?? 0,
          demo: user.demoTradingBalance ?? 0,
          live: user.liveTradingBalance ?? 0,
        },
        demoActivated: !!user.demoBotActivated,
        liveBot: liveBot
          ? { ...liveBot, active: liveActive }
          : null,
        accountMode: mode,
        liveExecutionEnabled: true,
        config: publicConfig(config),
        worker: await getWorkerStatus(db),
      },
    });
  } catch (error) {
    console.error('Bot status error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load bot status' }, { status: 500 });
  }
}

async function getWorkerStatus(db: Db) {
  try {
    const docs = await db.collection('market_status').find({}).toArray();
    const byKey: Record<string, Document> = {};
    for (const d of docs) byKey[d.key as string] = d;
    const worker = byKey.worker;
    const alive = !!worker?.alive && worker.updatedAt &&
      Date.now() - new Date(worker.updatedAt).getTime() < 60000;
    return {
      alive,
      derivConnected: worker?.derivConnected ?? null,
      lastCycleAt: byKey.bot_engine?.lastCycleAt ?? null,
      botEngineStandby: !!byKey.bot_engine?.standby,
    };
  } catch {
    return { alive: false, derivConnected: null, lastCycleAt: null, botEngineStandby: false };
  }
}
