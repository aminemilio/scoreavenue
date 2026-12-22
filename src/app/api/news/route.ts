import { fetchNews } from '@/lib/providers/news';

let cache: { exp: number; items: Awaited<ReturnType<typeof fetchNews>> } | null = null;

export async function GET() {
  try {
    if (!cache || cache.exp < Date.now()) cache = { exp: Date.now() + 5 * 60_000, items: await fetchNews() };
    return Response.json({ items: cache.items }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } });
  } catch {
    if (cache) return Response.json({ items: cache.items });
    return Response.json({ items: [] }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}
