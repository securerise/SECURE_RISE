import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getReportAdminContext, TELEGRAM_REPORTS } from '@/lib/telegram-reports';

export const dynamic = 'force-dynamic';

/**
 * Retry a definitively failed publication. Refuses 'uncertain' deliveries —
 * Telegram may already have accepted those, so blind retries could duplicate
 * the channel post. The stored image/caption are reused; nothing regenerates.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await getReportAdminContext(request);
    if (ctx.status !== 200) {
      return NextResponse.json({ success: false, error: ctx.error }, { status: ctx.status });
    }
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: 'Invalid report id' }, { status: 400 });
    }

    const now = new Date();
    const result = await ctx.db.collection(TELEGRAM_REPORTS).findOneAndUpdate(
      {
        _id: new ObjectId(id),
        approvalStatus: 'approved',
        status: 'failed',
        telegramDeliveryStatus: 'failed',
      },
      {
        $set: {
          status: 'publish_pending',
          publicationRequestedBy: ctx.user.email,
          publicationRequestedAt: now,
          nextAttemptAt: null,
          updatedAt: now,
        },
        $push: {
          approvalHistory: { action: 'publication_retry', by: ctx.user.email, at: now } as never,
        },
      },
      { returnDocument: 'after' }
    );

    if (!result) {
      return NextResponse.json(
        { success: false, error: 'Report cannot be retried (only approved reports with a definite delivery failure qualify)' },
        { status: 409 }
      );
    }
    return NextResponse.json({ success: true, report: result });
  } catch (error) {
    console.error('Telegram report retry error:', error);
    return NextResponse.json({ success: false, error: 'Failed to retry publication' }, { status: 500 });
  }
}
