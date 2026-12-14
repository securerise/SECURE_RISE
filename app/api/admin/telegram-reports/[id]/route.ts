import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getReportAdminContext, serializeReport, TELEGRAM_REPORTS } from '@/lib/telegram-reports';

export const dynamic = 'force-dynamic';

export async function GET(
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
    const report = await ctx.db.collection(TELEGRAM_REPORTS).findOne({ _id: new ObjectId(id) });
    if (!report) {
      return NextResponse.json({ success: false, error: 'Report not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, report: serializeReport(report) });
  } catch (error) {
    console.error('Telegram report detail error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load report' }, { status: 500 });
  }
}
