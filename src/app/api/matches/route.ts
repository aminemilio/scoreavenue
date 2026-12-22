import { getMatches, resolveDay } from '@/lib/providers';

export async function GET(request: Request) {
  const key = new URL(request.url).searchParams.get('date') || 'today';
  const day = resolveDay(key);
  if (!day) return Response.json({ error: 'invalid date' }, { status: 400 });

  const result = await getMatches(day);
  const allFailed = Object.entries(result.sources).filter(([k]) => k !== 'highlights').every(([, v]) => v === 'error');
  return Response.json(result, {
    status: allFailed ? 502 : 200,
    headers: { 'Cache-Control': allFailed ? 'no-store' : 'public, s-maxage=30, stale-while-revalidate=60' },
  });
}
