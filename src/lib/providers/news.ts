import type { NewsItem } from '@/lib/news';

const BASE = () => process.env.ESPN_BASE || 'https://site.api.espn.com/apis/site/v2/sports';

const FEEDS: Array<{ path: string; sport: string }> = [
  { path: 'soccer/uefa.champions', sport: 'football' },
  { path: 'soccer/eng.1', sport: 'football' },
  { path: 'soccer/esp.1', sport: 'football' },
  { path: 'basketball/nba', sport: 'basketball' },
  { path: 'racing/f1', sport: 'formula1' },
];

export function mapNews(payload: any, sport: string): NewsItem[] {
  const out: NewsItem[] = [];
  for (const a of payload?.articles ?? []) {
    const title = typeof a?.headline === 'string' ? a.headline.trim() : '';
    const url = a?.links?.web?.href;
    const published = a?.published || a?.lastModified;
    if (!title || typeof url !== 'string' || !url.startsWith('http') || !published) continue;
    const ts = new Date(published);
    if (Number.isNaN(ts.getTime())) continue;
    const img = Array.isArray(a.images) ? a.images.find((i: any) => typeof i?.url === 'string')?.url : undefined;
    out.push({
      id: 0,
      title,
      summary: typeof a.description === 'string' ? a.description : '',
      source: 'ESPN',
      category: Date.now() - ts.getTime() < 3 * 3600_000 ? 'breaking' : 'general',
      sport,
      timestamp: ts.toISOString(),
      imageUrl: img,
      url,
    });
  }
  return out;
}

export async function fetchNews(): Promise<NewsItem[]> {
  const results = await Promise.allSettled(
    FEEDS.map(async (f) => {
      const res = await fetch(`${BASE()}/${f.path}/news`, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(8000), cache: 'no-store' });
      if (!res.ok) throw new Error(`ESPN news ${res.status}`);
      return mapNews(await res.json(), f.sport);
    }),
  );
  const ok = results.filter((r): r is PromiseFulfilledResult<NewsItem[]> => r.status === 'fulfilled');
  if (ok.length === 0) throw new Error('All ESPN news requests failed');
  const seen = new Set<string>();
  return ok
    .flatMap((r) => r.value)
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .filter((n) => (seen.has(n.title) ? false : (seen.add(n.title), true)))
    .slice(0, 24)
    .map((n, i) => ({ ...n, id: i + 1 }));
}
