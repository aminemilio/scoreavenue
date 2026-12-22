import { getStandings, isKnownStandingsLeague } from '@/lib/providers/standings';

export async function GET(request: Request) {
  const league = new URL(request.url).searchParams.get('l') || '';
  if (!isKnownStandingsLeague(league)) return Response.json({ error: 'unknown league' }, { status: 400 });
  try {
    return Response.json(await getStandings(league), { headers: { 'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600' } });
  } catch {
    return Response.json({ error: 'unavailable' }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}
