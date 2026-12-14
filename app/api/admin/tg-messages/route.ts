import { NextRequest, NextResponse } from 'next/server';
import { getReportAdminContext } from '@/lib/telegram-reports';
import {
  ensureDefaultMessageTypes,
  TG_MESSAGE_TYPES,
  TG_MESSAGE_QUEUE,
  TG_SCHEDULER_SETTINGS,
  TG_SETTINGS_KEY,
} from '@/lib/tg-messages';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/tg-messages
 * Returns global scheduler settings plus every configured message type.
 * Seeds default message types on first load.
 */
export async function GET(request: NextRequest) {
  try {
    const ctx = await getReportAdminContext(request);
    if (ctx.status !== 200) {
      return NextResponse.json({ success: false, error: ctx.error }, { status: ctx.status });
    }
    const { db } = ctx;

    await ensureDefaultMessageTypes(db);

    const [settings, types, pendingQueue] = await Promise.all([
      db.collection(TG_SCHEDULER_SETTINGS).findOne({ key: TG_SETTINGS_KEY }),
      db.collection(TG_MESSAGE_TYPES).find({}).sort({ category: 1, title: 1 }).toArray(),
      db.collection(TG_MESSAGE_QUEUE).countDocuments({ status: { $in: ['pending', 'sending'] } }),
    ]);

    return NextResponse.json({
      success: true,
      settings: settings ?? null,
      types,
      pendingQueue,
    });
  } catch (error) {
    console.error('TG messages list error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load message configuration' }, { status: 500 });
  }
}
