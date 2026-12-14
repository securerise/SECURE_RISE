import { NextRequest, NextResponse } from 'next/server';
import { getReportAdminContext } from '@/lib/telegram-reports';
import { TG_MESSAGE_TYPES, TG_MESSAGE_QUEUE, TG_SCHEDULER_SETTINGS, TG_SETTINGS_KEY } from '@/lib/tg-messages';

export const dynamic = 'force-dynamic';

/**
 * POST /api/admin/tg-messages/[key]/send
 * Enqueues an immediate send to the Telegram channel. The Python scheduler
 * worker picks it up within seconds and delivers it — this is the "Live Demo"
 * path used to preview how a message looks in the group.
 *
 * Body (all optional):
 *   variantId   — specific variant to send (default: worker picks per rotation)
 *   text        — full override text (skips variant selection)
 *   useImage    — force banner image on/off (default: follow type media config)
 *   bannerFile  — force a specific banner file
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  try {
    const ctx = await getReportAdminContext(request);
    if (ctx.status !== 200) {
      return NextResponse.json({ success: false, error: ctx.error }, { status: ctx.status });
    }
    const { key } = await params;
    const { db, user } = ctx;

    const type = await db.collection(TG_MESSAGE_TYPES).findOne({ key });
    if (!type) {
      return NextResponse.json({ success: false, error: 'Message type not found' }, { status: 404 });
    }
    if (type.enabled === false) {
      return NextResponse.json({ success: false, error: 'This message type is disabled — enable it before sending' }, { status: 400 });
    }
    const settings = await db.collection(TG_SCHEDULER_SETTINGS).findOne({ key: TG_SETTINGS_KEY });
    if (settings && settings.enabled === false) {
      return NextResponse.json({ success: false, error: 'Scheduler master switch is OFF — enable it in settings first' }, { status: 400 });
    }

    const body = await request.json().catch(() => ({}));
    const input = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;

    interface RawVariant {
      id?: string;
      body?: string;
      enabled?: boolean;
    }
    const variants = Array.isArray(type.variants) ? (type.variants as RawVariant[]) : [];
    const enabledVariants = variants.filter((v) => v && v.enabled !== false && v.body);
    if (!enabledVariants.length && typeof input.text !== 'string') {
      return NextResponse.json({ success: false, error: 'No enabled message variants' }, { status: 400 });
    }

    let variantId: string | null = null;
    if (typeof input.variantId === 'string' && input.variantId) {
      const found = enabledVariants.find((v) => v.id === input.variantId);
      if (!found) {
        return NextResponse.json({ success: false, error: 'Variant not found or disabled' }, { status: 400 });
      }
      variantId = input.variantId;
    }

    const textOverride = typeof input.text === 'string' && input.text.trim()
      ? input.text.trim().slice(0, 4000)
      : null;

    const useImage = typeof input.useImage === 'boolean' ? input.useImage : null;
    const bannerFile = typeof input.bannerFile === 'string' && input.bannerFile.trim()
      ? input.bannerFile.trim().slice(0, 60)
      : null;

    const now = new Date();
    const queueDoc = {
      typeKey: key,
      title: type.title ?? key,
      category: type.category ?? 'announcement',
      trigger: 'manual',
      variantId,
      textOverride,
      useImage,
      bannerFile,
      dynamic: type.dynamic ?? 'none',
      media: type.media ?? { mode: 'none' },
      status: 'pending',
      attempts: 0,
      createdBy: user.email ?? String(user._id),
      createdAt: now,
      availableAt: now,
      sentAt: null,
      telegramMessageId: null,
      error: null,
    };

    const result = await db.collection(TG_MESSAGE_QUEUE).insertOne(queueDoc);

    return NextResponse.json({
      success: true,
      queued: true,
      queueId: result.insertedId.toHexString(),
      message: 'Queued — the bot worker will send it to Telegram within ~30 seconds',
    });
  } catch (error) {
    console.error('TG message send enqueue error:', error);
    return NextResponse.json({ success: false, error: 'Failed to queue message' }, { status: 500 });
  }
}
