import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getReportAdminContext, serializeReport, TELEGRAM_REPORTS, TELEGRAM_REPORT_SETTINGS } from '@/lib/telegram-reports';

export const dynamic = 'force-dynamic';

const REPORT_TYPES = new Set(['launch', 'completion']);
const ACCOUNT_MODES = new Set(['demo', 'live']);

export async function GET(request: NextRequest) {
  try {
    const ctx = await getReportAdminContext(request);
    if (ctx.status !== 200) {
      return NextResponse.json({ success: false, error: ctx.error }, { status: ctx.status });
    }
    const { db } = ctx;

    const sp = request.nextUrl.searchParams;
    // This dashboard manages channel-bound reports only; per-user library
    // reports (audience: 'user') live in the user dashboard instead.
    const filter: Record<string, unknown> = { audience: { $ne: 'user' } };

    const q = sp.get('q')?.trim();
    if (q) {
      const or: Record<string, unknown>[] = [
        { reportKey: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } },
        { botRunId: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } },
        { userEmail: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } },
      ];
      if (ObjectId.isValid(q)) or.push({ _id: new ObjectId(q) });
      filter.$or = or;
    }
    const type = sp.get('type');
    if (type && REPORT_TYPES.has(type)) filter.reportType = type;
    const mode = sp.get('accountMode');
    if (mode && ACCOUNT_MODES.has(mode)) filter.accountMode = mode;
    const approval = sp.get('approval');
    if (approval) filter.approvalStatus = approval;
    const delivery = sp.get('delivery');
    if (delivery) filter.telegramDeliveryStatus = delivery;
    const status = sp.get('status');
    if (status) filter.status = status;
    const from = sp.get('from');
    const to = sp.get('to');
    if (from || to) {
      const range: Record<string, Date> = {};
      const fromDate = from ? new Date(from) : null;
      const toDate = to ? new Date(to) : null;
      if (fromDate && !isNaN(fromDate.getTime())) range.$gte = fromDate;
      if (toDate && !isNaN(toDate.getTime())) range.$lte = new Date(toDate.getTime() + 86400000);
      if (Object.keys(range).length) filter.createdAt = range;
    }

    const page = Math.max(1, parseInt(sp.get('page') || '1', 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(sp.get('pageSize') || '20', 10) || 20));

    const reportsCollection = db.collection(TELEGRAM_REPORTS);
    const [total, reports, statsAgg, settings] = await Promise.all([
      reportsCollection.countDocuments(filter),
      reportsCollection
        .find(filter, {
          projection: {
            payload: 0,
            caption: 0,
            telegramDeliveryError: 0,
            generationError: 0,
            publicationError: 0,
            approvalHistory: 0,
          },
        })
        .sort({ createdAt: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .toArray(),
      reportsCollection
        .aggregate([
          { $match: filter },
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              launch: { $sum: { $cond: [{ $eq: ['$reportType', 'launch'] }, 1, 0] } },
              completion: { $sum: { $cond: [{ $eq: ['$reportType', 'completion'] }, 1, 0] } },
              pendingReview: { $sum: { $cond: [{ $eq: ['$status', 'ready_for_review'] }, 1, 0] } },
              approved: { $sum: { $cond: [{ $eq: ['$approvalStatus', 'approved'] }, 1, 0] } },
              rejected: { $sum: { $cond: [{ $eq: ['$approvalStatus', 'rejected'] }, 1, 0] } },
              published: { $sum: { $cond: [{ $eq: ['$telegramDeliveryStatus', 'published'] }, 1, 0] } },
              failed: { $sum: { $cond: [{ $in: ['$telegramDeliveryStatus', ['failed', 'uncertain']] }, 1, 0] } },
            },
          },
        ])
        .toArray(),
      db.collection(TELEGRAM_REPORT_SETTINGS).findOne({ key: 'telegram_reports' }),
    ]);

    const stats = statsAgg[0] ?? {
      total: 0, launch: 0, completion: 0, pendingReview: 0,
      approved: 0, rejected: 0, published: 0, failed: 0,
    };

    return NextResponse.json({
      success: true,
      reports: reports.map((r) => serializeReport(r)),
      total,
      page,
      pageSize,
      stats,
      settings: settings
        ? { reportsEnabled: settings.reportsEnabled, publishEnabled: settings.publishEnabled, workerId: settings.workerId, updatedAt: settings.updatedAt }
        : null,
    });
  } catch (error) {
    console.error('Telegram reports list error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load reports' }, { status: 500 });
  }
}
