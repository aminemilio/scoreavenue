import type { MatchListItem } from '@/types';

// ScoreBat free plan = highlight videos only (no scores, no live status).
// We use it to attach a "Highlights" link to football matches already loaded from ESPN.
// Needs SCOREBAT_TOKEN (free signup). Without it this module is a silent no-op.

export interface ScorebatItem { title: string; url: string; date?: string }

const FEED = () => process.env.SCOREBAT_FEED || 'https://www.scorebat.com/video-api/v3/free-feed/';

export function scorebatEnabled(): boolean {
  return Boolean(process.env.SCOREBAT_TOKEN);
}

export async function fetchScorebat(): Promise<ScorebatItem[]> {
  const token = process.env.SCOREBAT_TOKEN;
  if (!token) return [];
  const res = await fetch(`${FEED()}?token=${encodeURIComponent(token)}`, {
    headers: { accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`ScoreBat ${res.status}`);
  const json: any = await res.json();
  const list: any[] = Array.isArray(json?.response) ? json.response : Array.isArray(json) ? json : [];
  return list
    .map((m) => ({
      title: String(m?.title || ''),
      url: String(m?.matchviewUrl || m?.url || ''),
      date: typeof m?.date === 'string' ? m.date : undefined,
    }))
    .filter((m) => m.title && m.url.startsWith('http'));
}

const STOP = new Set(['fc', 'cf', 'afc', 'sc', 'ac', 'as', 'the', 'club', 'de', 'united', 'city']);

function tokens(s: string): string[] {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !STOP.has(t));
}

function teamInTitle(teamName: string, titleTokens: Set<string>): boolean {
  const t = tokens(teamName);
  return t.length > 0 && t.some((x) => titleTokens.has(x));
}

/** Attach highlightUrl to finished football matches whose two teams both appear in a feed title. */
export function attachHighlights(matches: MatchListItem[], feed: ScorebatItem[]): MatchListItem[] {
  if (!feed.length) return matches;
  const prepared = feed.map((f) => ({ f, tok: new Set(tokens(f.title)) }));
  return matches.map((m) => {
    if (m.sport !== 'football' || (m.status !== 'ft' && m.status !== 'aet')) return m;
    const hit = prepared.find(({ tok }) => teamInTitle(m.homeTeam.name, tok) && teamInTitle(m.awayTeam.name, tok));
    return hit ? { ...m, highlightUrl: hit.f.url } : m;
  });
}
