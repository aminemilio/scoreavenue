import { cachedDyn } from '@/lib/providers/cache';
import { fetchSummary } from '@/lib/providers/espn-detail';

// league = ESPN path like "soccer/eng.1"; id = ESPN event id (digits only).
const LEAGUE_RE = /^(soccer|basketball|football|baseball|hockey)\/[a-z0-9._-]{1,40}$/;

export async function GET(request: Request) {
  const sp = new URL(request.url).searchParams;
  const league = sp.get('l') || '';
  const id = Number(sp.get('id'));
  if (!LEAGUE_RE.test(league) || !Number.isInteger(id) || id <= 0) return Response.json({ error: 'bad request' }, { status: 400 });
  try {
    const detail = await cachedDyn(`sum:${league}:${id}`, async () => {
      const r = await fetchSummary(league, id);
      return { value: r.detail, ttlMs: r.ttlMs };
    });
    const finished = detail.status === 'ft' || detail.status === 'aet';
    return Response.json(detail, {
      headers: { 'Cache-Control': finished ? 'public, s-maxage=3600, stale-while-revalidate=86400' : 'public, s-maxage=20, stale-while-revalidate=40' },
    });
  } catch {
    return Response.json({ error: 'unavailable' }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}
