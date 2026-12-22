'use client';

import { useEffect } from 'react';
import { useAppStore } from '@/stores/useappstore';
import { generateMatches } from '@/hooks/usematches';
import type { MatchListItem } from '@/types';

const POLL_MS = 30_000;
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === '1'; // local dev only

export function MatchesLoader() {
  const activeDate = useAppStore((s) => s.activeDate);
  const setAllMatches = useAppStore((s) => s.setAllMatches);
  const setMatchesStatus = useAppStore((s) => s.setMatchesStatus);
  const setLiveCount = useAppStore((s) => s.setLiveCount);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let controller: AbortController | undefined;
    let hasData = false;

    const publish = (matches: MatchListItem[]) => {
      hasData = true;
      setAllMatches(matches);
      setLiveCount(matches.filter((m) => m.status === 'live' || m.status === 'ht' || m.status === 'et' || m.status === 'pen').length);
      setMatchesStatus('ready');
    };

    const load = async () => {
      if (USE_MOCK) { publish(generateMatches()); return; }
      controller?.abort();
      controller = new AbortController();
      try {
        const res = await fetch(`/api/matches?date=${encodeURIComponent(activeDate)}`, { signal: controller.signal });
        if (!res.ok) throw new Error(String(res.status));
        const json = await res.json();
        if (!cancelled) publish(Array.isArray(json.matches) ? json.matches : []);
      } catch (e: any) {
        if (cancelled || e?.name === 'AbortError') return;
        if (!hasData) setMatchesStatus('error'); // keep showing old data if we already have some
      }
    };

    const tick = async () => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') await load();
      if (!cancelled && !USE_MOCK && (activeDate === 'today' || !hasData)) timer = setTimeout(tick, POLL_MS);
    };

    setAllMatches([]);
    setMatchesStatus('loading');
    tick();
    return () => { cancelled = true; controller?.abort(); if (timer) clearTimeout(timer); };
  }, [activeDate, setAllMatches, setMatchesStatus, setLiveCount]);

  return null;
}
