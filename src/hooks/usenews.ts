'use client';

import { useEffect, useState } from 'react';
import type { NewsItem } from '@/lib/news';

let shared: { items: NewsItem[]; at: number } | null = null;
let inflight: Promise<NewsItem[]> | null = null;

async function load(): Promise<NewsItem[]> {
  if (shared && Date.now() - shared.at < 5 * 60_000) return shared.items;
  if (!inflight) {
    inflight = fetch('/api/news')
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((j) => { shared = { items: Array.isArray(j.items) ? j.items : [], at: Date.now() }; return shared.items; })
      .catch(() => [] as NewsItem[])
      .finally(() => { inflight = null; });
  }
  return inflight;
}

/** Real headlines from /api/news. Empty array until loaded (or if unavailable) — never fake content. */
export function useNews() {
  const [items, setItems] = useState<NewsItem[]>(shared?.items ?? []);
  const [loading, setLoading] = useState(!shared);
  useEffect(() => {
    let alive = true;
    const run = () => load().then((i) => { if (alive) { setItems(i); setLoading(false); } });
    run();
    const t = setInterval(run, 5 * 60_000);
    return () => { alive = false; clearInterval(t); };
  }, []);
  return { items, loading };
}
