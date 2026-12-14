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
    const note = typeof body?.note === 'string' ? body.note.slice(0, 500) : null;

    const now = new Date();
    const result = await ctx.db.collection(TELEGRAM_REPORTS).findOneAndUpdate(
      {
        _id: new ObjectId(id),
        approvalStatus: 'pending',
        status: 'ready_for_review',
      },
      {
        $set: {
          approvalStatus: 'approved',
          approvedBy: ctx.user.email,
          approvedAt: now,
          status: 'approved',
          updatedAt: now,
        },
        $push: {
          approvalHistory: { action: 'approved', by: ctx.user.email, at: now, note } as never,
        },
      },
      { returnDocument: 'after' }
    );

    if (!result) {
      return NextResponse.json(
        { success: false, error: 'Report cannot be approved (not found or not awaiting review)' },
        { status: 409 }
      );
    }
    return NextResponse.json({ success: true, report: result });
  } catch (error) {
    console.error('Telegram report approve error:', error);
    return NextResponse.json({ success: false, error: 'Failed to approve report' }, { status: 500 });
  }
}
