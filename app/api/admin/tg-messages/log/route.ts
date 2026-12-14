import { NextRequest, NextResponse } from 'next/server';
import { getReportAdminContext } from '@/lib/telegram-reports';
import { TG_MESSAGE_LOG, TG_MESSAGE_QUEUE, TG_MESSAGE_TYPES } from '@/lib/tg-messages';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/tg-messages/log?limit=30&typeKey=...
 * Recent send history plus pending/failed queue items — powers the Live Demo
 * feedback in the admin UI.
 */
export async function GET(request: NextRequest) {
  try {
    const ctx = await getReportAdminContext(request);
    if (ctx.status !== 200) {
      return NextResponse.json({ success: false, error: ctx.error }, { status: ctx.status });
    }
    const { db } = ctx;
    const sp = request.nextUrl.searchParams;
    const limit = Math.min(100, Math.max(1, parseInt(sp.get('limit') || '30', 10) || 30));
    const typeKey = sp.get('typeKey')?.trim();

    const logFilter: Record<string, unknown> = {};
    if (typeKey) logFilter.typeKey = typeKey;

    const [log, queue, types] = await Promise.all([
      db.collection(TG_MESSAGE_LOG)
        .find(logFilter)
        .sort({ sentAt: -1 })
        .limit(limit)
        .toArray(),
      db.collection(TG_MESSAGE_QUEUE)
        .find({ status: { $in: ['pending', 'sending', 'failed'] } })
        .sort({ createdAt: -1 })
        .limit(20)
        .toArray(),
      db.collection(TG_MESSAGE_TYPES)
        .find({}, { projection: { key: 1, title: 1, lastSentAt: 1, lastError: 1, sendCount: 1, nextSendAt: 1 } })
        .toArray(),
    ]);

    const serialize = (doc: Record<string, unknown> | null) => {
      if (!doc) return doc;
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(doc)) {
        if (v instanceof Date) out[k] = v.toISOString();
        else if (v && typeof v === 'object' && typeof (v as { toHexString?: unknown }).toHexString === 'function') {
          out[k] = (v as { toHexString: () => string }).toHexString();
        } else out[k] = v;
      }
      return out;
    };

    return NextResponse.json({
      success: true,
      log: log.map(serialize),
      queue: queue.map(serialize),
      types: types.map(serialize),
    });
  } catch (error) {
    console.error('TG message log error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load send log' }, { status: 500 });
  }
}
