import { NextRequest, NextResponse } from 'next/server';
import { getReportAdminContext, serializeReport } from '@/lib/telegram-reports';
import {
  ensureDefaultMessageTypes,
  TG_MESSAGE_TYPES,
  BANNER_FILES,
  MESSAGE_CATEGORIES,
} from '@/lib/tg-messages';

export const dynamic = 'force-dynamic';

const SCHEDULE_KINDS = new Set(['daily', 'weekly', 'interval', 'manual']);
const DYNAMIC_KINDS = new Set(['none', 'daily_trades', 'weekly_trades']);
const MEDIA_MODES = new Set(['none', 'banner']);
const ROTATIONS = new Set(['sequential', 'random']);
const DAYS = new Set(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']);
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const EVENT_KEYS = new Set(['started', 'resumed', 'paused', 'stopped', 'monitoring', 'maintenance', 'manual']);

function cleanString(value: unknown, max = 4000): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : null;
}

function sanitizeSchedule(input: unknown): Record<string, unknown> | null {
  if (!input || typeof input !== 'object') return null;
  const s = input as Record<string, unknown>;
  const kind = typeof s.kind === 'string' && SCHEDULE_KINDS.has(s.kind) ? s.kind : null;
  if (!kind) return null;
  const out: Record<string, unknown> = { kind };
  if (kind === 'daily' || kind === 'weekly') {
    const time = cleanString(s.time, 5);
    if (time && TIME_RE.test(time)) out.time = time;
    else out.time = '09:00';
    if (kind === 'weekly') {
      const day = cleanString(s.day, 10)?.toLowerCase();
      out.day = day && DAYS.has(day) ? day : 'sunday';
    }
    const grace = Number(s.graceMinutes);
    out.graceMinutes = Number.isFinite(grace) && grace >= 5 ? Math.min(720, Math.round(grace)) : 90;
  }
  if (kind === 'interval') {
    const hours = Number(s.everyHours);
    out.everyHours = Number.isFinite(hours) && hours > 0 ? Math.min(720, hours) : 12;
    const jitter = Number(s.jitterMinutes);
    out.jitterMinutes = Number.isFinite(jitter) && jitter >= 0 ? Math.min(720, Math.round(jitter)) : 0;
  }
  return out;
}

function sanitizeMedia(input: unknown): Record<string, unknown> {
  const m = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const mode = typeof m.mode === 'string' && MEDIA_MODES.has(m.mode) ? m.mode : 'none';
  const out: Record<string, unknown> = { mode, rotateBanners: m.rotateBanners === true };
  const banner = cleanString(m.bannerFile, 60);
  out.bannerFile = banner && BANNER_FILES.includes(banner) ? banner : null;
  return out;
}

interface CleanVariant {
  id: string;
  body: string;
  enabled: boolean;
  event: string | null;
}

const FOOTER_MODES = new Set(['global', 'custom', 'none']);

function sanitizeFooter(input: unknown): Record<string, unknown> | null {
  if (!input || typeof input !== 'object') return null;
  const f = input as Record<string, unknown>;
  const mode = typeof f.mode === 'string' && FOOTER_MODES.has(f.mode) ? f.mode : 'global';
  const out: Record<string, unknown> = { mode };
  const url = cleanString(f.url, 300);
  if (url && /^https?:\/\//i.test(url)) out.url = url;
  else if (mode === 'custom') return null; // custom requires a valid URL
  return out;
}

function sanitizeVariants(input: unknown): CleanVariant[] | null {
  if (!Array.isArray(input)) return null;
  const variants = input
    .slice(0, 200)
    .map((item, idx): CleanVariant | null => {
      const v = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      const body = cleanString(v.body, 4000);
      if (!body) return null;
      const id = cleanString(v.id, 60) || `var-${Date.now()}-${idx}`;
      const event = cleanString(v.event, 30)?.toLowerCase() ?? null;
      return {
        id,
        body,
        enabled: v.enabled !== false,
        event: event && EVENT_KEYS.has(event) ? event : null,
      };
    })
    .filter((v): v is CleanVariant => v !== null);
  return variants.length ? variants : null;
}

/**
 * GET /api/admin/tg-messages/[key]
 * PATCH /api/admin/tg-messages/[key]
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  try {
    const ctx = await getReportAdminContext(request);
    if (ctx.status !== 200) {
      return NextResponse.json({ success: false, error: ctx.error }, { status: ctx.status });
    }
    const { key } = await params;
    await ensureDefaultMessageTypes(ctx.db);
    const doc = await ctx.db.collection(TG_MESSAGE_TYPES).findOne({ key });
    if (!doc) {
      return NextResponse.json({ success: false, error: 'Message type not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, type: serializeReport(doc) });
  } catch (error) {
    console.error('TG message get error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load message type' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  try {
    const ctx = await getReportAdminContext(request);
    if (ctx.status !== 200) {
      return NextResponse.json({ success: false, error: ctx.error }, { status: ctx.status });
    }
    const { key } = await params;
    const body = await request.json().catch(() => ({}));
    const input = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;

    const $set: Record<string, unknown> = { updatedAt: new Date() };

    if (typeof input.enabled === 'boolean') $set.enabled = input.enabled;
    if (typeof input.title === 'string' && input.title.trim()) $set.title = input.title.trim().slice(0, 120);
    if (typeof input.description === 'string') $set.description = input.description.trim().slice(0, 500);
    if (typeof input.category === 'string' && MESSAGE_CATEGORIES.includes(input.category as never)) {
      $set.category = input.category;
    }
    if (typeof input.timezone === 'string') {
      $set.timezone = input.timezone.trim() || null;
    }
    if (typeof input.rotation === 'string' && ROTATIONS.has(input.rotation)) {
      $set.rotation = input.rotation;
    }
    if (typeof input.dynamic === 'string' && DYNAMIC_KINDS.has(input.dynamic)) {
      $set.dynamic = input.dynamic;
    }
    if (typeof input.autoEvents === 'boolean') $set.autoEvents = input.autoEvents;

    const schedule = sanitizeSchedule(input.schedule);
    if (schedule) $set.schedule = schedule;

    if (input.media !== undefined) $set.media = sanitizeMedia(input.media);

    if (input.footer !== undefined) {
      const footer = sanitizeFooter(input.footer);
      if (footer) $set.footer = footer;
    }

    const variants = sanitizeVariants(input.variants);
    if (variants) $set.variants = variants;

    // Reset scheduling bookkeeping when the schedule itself changes so the
    // worker re-evaluates from a clean state.
    if (schedule) {
      $set.nextSendAt = null;
      $set.lastError = null;
    }

    const result = await ctx.db.collection(TG_MESSAGE_TYPES).updateOne(
      { key },
      { $set },
      { upsert: false }
    );
    if (!result.matchedCount) {
      return NextResponse.json({ success: false, error: 'Message type not found' }, { status: 404 });
    }

    // Clear stale ObjectId concerns — return the fresh doc.
    const doc = await ctx.db.collection(TG_MESSAGE_TYPES).findOne({ key });
    return NextResponse.json({ success: true, type: serializeReport(doc) });
  } catch (error) {
    console.error('TG message update error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update message type' }, { status: 500 });
  }
}
