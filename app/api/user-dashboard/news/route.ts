import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';

export const revalidate = 300;

async function fetchNews(apiKey: string, query: string) {
  const url = new URL('https://newsdata.io/api/2/news');
  url.searchParams.set('q', query);
  url.searchParams.set('language', 'en');
  url.searchParams.set('image', '1'); // only articles that have a featured image
  url.searchParams.set('apikey', apiKey);

  const res = await fetch(url.toString(), { next: { revalidate: 300 } });
  if (!res.ok) return [];
  const json = await res.json();
  return Array.isArray(json.results) ? json.results : [];
}

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser?.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const apiKey = process.env.NEWSDATA_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'News API key not configured' }, { status: 500 });
    }

    const [crypto, forex] = await Promise.all([
      fetchNews(apiKey, 'cryptocurrency OR bitcoin OR ethereum'),
      fetchNews(apiKey, 'forex OR foreign exchange OR currency trading'),
    ]);

    const mapItem = (item: any, category: 'crypto' | 'forex') => ({
      id: item.id ?? item.url ?? `${category}-${item.published_at}-${item.title}`,
      title: item.title,
      link: item.url,
      image: item.media?.image_url ?? item.image_url ?? null,
      source: item.source_id ?? 'NewsData.io',
      publishedAt: item.published_at ?? item.pubDate,
      category,
    });

    // The API returns the same story from multiple sources — dedupe by
    // normalized title so identical headlines don't appear twice.
    const dedupe = (list: any[]) => {
      const seen = new Set<string>();
      return list.filter((i) => {
        const key = (i.title ?? '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, ' ')
          .trim();
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    };

    // 3 latest crypto + 2 latest forex, merged by publish time
    const seenTitles = new Set<string>();
    const items = [
      ...dedupe(crypto).slice(0, 3).map((i: any) => mapItem(i, 'crypto')),
      ...dedupe(forex).slice(0, 2).map((i: any) => mapItem(i, 'forex')),
    ]
      .filter((i) => i.title && i.link)
      .sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      )
      .filter((i) => {
        const key = i.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
        if (seenTitles.has(key)) return false;
        seenTitles.add(key);
        return true;
      })
      .slice(0, 5);

    return NextResponse.json({ success: true, items });
  } catch (error) {
    console.error('Error fetching market news:', error);
    return NextResponse.json({ error: 'Failed to fetch market news' }, { status: 500 });
  }
}
