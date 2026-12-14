import { NextRequest, NextResponse } from 'next/server';
import { getReportAdminContext } from '@/lib/telegram-reports';
import { TG_SCHEDULER_SETTINGS, TG_SETTINGS_KEY, BANNER_FILES } from '@/lib/tg-messages';

export const dynamic = 'force-dynamic';

const TIMEZONES = [
  'UTC',
  'Africa/Lagos',
  'Africa/Accra',
  'Africa/Nairobi',
  'Africa/Johannesburg',
  'Africa/Cairo',
  'Europe/London',
  'Europe/Paris',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'Asia/Dubai',
];

/** GET /api/admin/tg-messages/settings */
export async function GET(request: NextRequest) {
  try {
    const ctx = await getReportAdminContext(request);
    if (ctx.status !== 200) {
      return NextResponse.json({ success: false, error: ctx.error }, { status: ctx.status });
    }
    const settings = await ctx.db
      .collection(TG_SCHEDULER_SETTINGS)
      .findOne({ key: TG_SETTINGS_KEY });
    return NextResponse.json({
      success: true,
      settings: settings ?? null,
      timezones: TIMEZONES,
      bannerFiles: BANNER_FILES,
    });
  } catch (error) {
    console.error('TG settings get error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load settings' }, { status: 500 });
  }
}

/** PATCH /api/admin/tg-messages/settings */
export async function PATCH(request: NextRequest) {
  try {
    const ctx = await getReportAdminContext(request);
    if (ctx.status !== 200) {
      return NextResponse.json({ success: false, error: ctx.error }, { status: ctx.status });
    }
    const { db, user } = ctx;
    const body = await request.json().catch(() => ({}));
    const input = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;

    const $set: Record<string, unknown> = { updatedAt: new Date(), updatedBy: user.email ?? null };

    if (typeof input.enabled === 'boolean') $set.enabled = input.enabled;

    if (typeof input.timezone === 'string' && input.timezone.trim()) {
      const tz = input.timezone.trim();
      try {
        new Intl.DateTimeFormat('en-US', { timeZone: tz });
        $set.timezone = tz;
      } catch {
        return NextResponse.json({ success: false, error: 'Invalid timezone' }, { status: 400 });
      }
    }

    if (typeof input.footerEnabled === 'boolean') $set.footerEnabled = input.footerEnabled;

    if (typeof input.footerUrl === 'string') {
      const url = input.footerUrl.trim().replace(/\/+$/, '');
      if (url && !/^https?:\/\//i.test(url)) {
        return NextResponse.json({ success: false, error: 'Footer URL must start with http(s)://' }, { status: 400 });
      }
      $set.footerUrl = url || null;
    }

    if (typeof input.bannersBaseUrl === 'string') {
      const url = input.bannersBaseUrl.trim().replace(/\/+$/, '');
      if (url && !/^https?:\/\//i.test(url)) {
        return NextResponse.json({ success: false, error: 'Base URL must start with http(s)://' }, { status: 400 });
      }
      $set.bannersBaseUrl = url || null;
    }

    const result = await db.collection(TG_SCHEDULER_SETTINGS).updateOne(
      { key: TG_SETTINGS_KEY },
      { $set, $setOnInsert: { key: TG_SETTINGS_KEY, createdAt: new Date() } },
      { upsert: true }
    );
    if (!result.matchedCount && !result.upsertedCount) {
      return NextResponse.json({ success: false, error: 'Failed to save settings' }, { status: 500 });
    }

    const settings = await db.collection(TG_SCHEDULER_SETTINGS).findOne({ key: TG_SETTINGS_KEY });
    return NextResponse.json({ success: true, settings });
  } catch (error) {
    console.error('TG settings patch error:', error);
    return NextResponse.json({ success: false, error: 'Failed to save settings' }, { status: 500 });
  }
}
