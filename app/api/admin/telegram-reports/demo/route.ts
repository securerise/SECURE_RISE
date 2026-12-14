import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import {
  getReportAdminContext,
  TELEGRAM_REPORTS,
  DEFAULT_REPORT_WEBSITE,
} from '@/lib/telegram-reports';

export const dynamic = 'force-dynamic';

/**
 * POST /api/admin/telegram-reports/demo
 * Creates demo launch + completion report jobs with sample data. The Python
 * report worker renders real branded PNGs into GridFS exactly like production
 * reports, so the admin can preview the designs. Demo docs are marked
 * `demo: true` and never touch bot_transactions.
 */
export async function POST(request: NextRequest) {
  try {
    const ctx = await getReportAdminContext(request);
    if (ctx.status !== 200) {
      return NextResponse.json({ success: false, error: ctx.error }, { status: ctx.status });
    }
    const { db, user } = ctx;

    const runId = `demo-${new Date().toISOString().replace(/[:.]/g, '-')}-${new ObjectId().toString().slice(-6)}`;
    const userId = String(user._id);
    const accountMode = 'demo';
    const now = new Date();
    const startedAt = new Date(now.getTime() - 2 * 60 * 60 * 1000);
    const completedAt = now;

    const config = {
      stakeAmount: 1,
      takeProfit: 100,
      stopLoss: 25,
      maxOpenContracts: 3,
      maxStake: null,
      durationSec: 60,
      strategyLookbackTicks: null,
      martingale: { enabled: true, multiplier: 2, maxSteps: 3 },
      selectedInstruments: ['R_100', 'R_75'],
      resolvedInstruments: ['R_100', 'R_75'],
      strategyVersion: 'SR_DEMO_STRATEGY_V2',
      currency: 'USD',
    };

    const sessionBase = {
      startedAt: startedAt.toISOString(),
      startingBalance: 50,
    };

    const results = {
      totalTrades: 32,
      winningTrades: 21,
      losingTrades: 11,
      pendingTrades: 0,
      winRate: 65.625,
      grossProfit: 48.2,
      grossLoss: 24.75,
      netProfitLoss: 23.45,
      totalStaked: 64,
    };

    const baseDoc = {
      demo: true,
      userId,
      userEmail: user.email ?? null,
      accountMode,
      botRunId: runId,
      status: 'pending_generation',
      approvalStatus: 'pending',
      stakeAmount: config.stakeAmount,
      takeProfit: config.takeProfit,
      stopLoss: config.stopLoss,
      martingaleEnabled: true,
      strategyVersion: config.strategyVersion,
      markets: config.resolvedInstruments,
      sessionStartedAt: startedAt,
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

    const launchDoc = {
      ...baseDoc,
      reportKey: `demo:launch:${userId}:${runId}`,
      reportType: 'launch',
      completionReason: null,
      sessionCompletedAt: null,
      startingBalance: 50,
      endingBalance: null,
      payload: {
        reportType: 'launch',
        accountMode,
        botRunId: runId,
        website: DEFAULT_REPORT_WEBSITE,
        generatedAt: now.toISOString(),
        config,
        session: sessionBase,
        results: {},
      },
    };

    const completionDoc = {
      ...baseDoc,
      reportKey: `demo:completion:${userId}:${runId}`,
      reportType: 'completion',
      completionReason: 'take_profit',
      sessionCompletedAt: completedAt,
      startingBalance: 50,
      endingBalance: 73.45,
      totalTrades: results.totalTrades,
      winningTrades: results.winningTrades,
      losingTrades: results.losingTrades,
      pendingTrades: results.pendingTrades,
      winRate: results.winRate,
      grossProfit: results.grossProfit,
      grossLoss: results.grossLoss,
      netProfitLoss: results.netProfitLoss,
      totalStaked: results.totalStaked,
      payload: {
        reportType: 'completion',
        accountMode,
        botRunId: runId,
        website: DEFAULT_REPORT_WEBSITE,
        generatedAt: now.toISOString(),
        config,
        session: {
          ...sessionBase,
          completedAt: completedAt.toISOString(),
          completionReason: 'take_profit',
          durationSeconds: 7200,
          endingBalance: 73.45,
        },
        results,
      },
    };

    const collection = db.collection(TELEGRAM_REPORTS);
    await collection.insertOne(launchDoc);
    await collection.insertOne(completionDoc);

    return NextResponse.json({
      success: true,
      message: 'Demo reports queued — images generate within a few seconds',
      botRunId: runId,
    });
  } catch (error) {
    console.error('Demo report creation error:', error);
    return NextResponse.json({ success: false, error: 'Failed to create demo reports' }, { status: 500 });
  }
}
