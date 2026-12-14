import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getReportAdminContext, TELEGRAM_REPORTS } from '@/lib/telegram-reports';

export const dynamic = 'force-dynamic';

/**
 * Queue an approved report for Telegram publication.
 * The Python report worker performs the actual sendPhoto call and respects
 * the global TELEGRAM_REPORTS_PUBLISH_ENABLED flag.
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
        status: { $in: ['approved', 'failed'] },
        telegramDeliveryStatus: { $ne: 'published' },
      },
      {
        $set: {
          status: 'publish_pending',
          publicationRequestedBy: ctx.user.email,
          publicationRequestedAt: now,
          publicationError: null,
          nextAttemptAt: null,
          updatedAt: now,
        },
      },
      { returnDocument: 'after' }
    );

    if (!result) {
      return NextResponse.json(
        { success: false, error: 'Report cannot be published (must be approved and not already published)' },
        { status: 409 }
      );
    }
    return NextResponse.json({ success: true, report: result });
  } catch (error) {
    console.error('Telegram report publish error:', error);
    return NextResponse.json({ success: false, error: 'Failed to queue publication' }, { status: 500 });
  }
}
