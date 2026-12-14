import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getReportAdminContext, TELEGRAM_REPORTS } from '@/lib/telegram-reports';

export const dynamic = 'force-dynamic';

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
    const body = await request.json().catch(() => ({}));
    const reason = typeof body?.reason === 'string' ? body.reason.slice(0, 500) : null;

    const now = new Date();
    const result = await ctx.db.collection(TELEGRAM_REPORTS).findOneAndUpdate(
      {
        _id: new ObjectId(id),
        approvalStatus: 'pending',
        status: 'ready_for_review',
      },
      {
        $set: {
          approvalStatus: 'rejected',
          rejectedBy: ctx.user.email,
          rejectedAt: now,
          rejectionReason: reason,
          status: 'rejected',
          updatedAt: now,
        },
        $push: {
          approvalHistory: { action: 'rejected', by: ctx.user.email, at: now, reason } as never,
        },
      },
      { returnDocument: 'after' }
    );

    if (!result) {
      return NextResponse.json(
        { success: false, error: 'Report cannot be rejected (not found or not awaiting review)' },
        { status: 409 }
      );
    }
    return NextResponse.json({ success: true, report: result });
  } catch (error) {
    console.error('Telegram report reject error:', error);
    return NextResponse.json({ success: false, error: 'Failed to reject report' }, { status: 500 });
  }
}
