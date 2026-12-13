import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';

export const revalidate = 300;

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser?.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const apiKey = process.env.XOOMAR_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'Calendar API key not configured' }, { status: 500 });
    }

    const res = await fetch('https://xoomar.com/api/markets/calendar?importance=high', {
      headers: { 'X-API-Key': apiKey },
      next: { revalidate: 300 },
    });

    if (!res.ok) {
      return NextResponse.json({ error: 'Failed to fetch calendar' }, { status: 502 });
    }

    const json = await res.json();
    const events = Array.isArray(json.data) ? json.data : [];
    const now = Date.now();

    const upcoming = events
      .filter((e: any) => new Date(e.scheduledAt).getTime() > now)
      .slice(0, 5);

    // Fall back to the most recent past events if nothing is scheduled
    const items = upcoming.length
      ? upcoming
      : events.slice(-5).reverse();

    return NextResponse.json({
      success: true,
      items: items.map((e: any) => ({
        id: `${e.source}-${e.scheduledAt}-${e.eventName}`,
        name: e.eventName,
        scheduledAt: e.scheduledAt,
        importance: e.importance,
        periodLabel: e.periodLabel ?? null,
        previous: e.previous ?? null,
        actual: e.actual ?? null,
        unit: e.unit ?? null,
      })),
      attribution: json.attribution ?? json.meta?.sourceAttribution ?? null,
    });
  } catch (error) {
    console.error('Error fetching trading calendar:', error);
    return NextResponse.json({ error: 'Failed to fetch trading calendar' }, { status: 500 });
  }
}
