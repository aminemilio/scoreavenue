'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from '@/hooks/usetranslation';
import { StandingsTable } from '@/components/standings/standingstable';
import { STANDINGS_MENU } from '@/lib/standings-menu';
import type { StandingsResult } from '@/types';

export default function StandingsPage() {
  const t = useTranslations('standings');
  const [league, setLeague] = useState(STANDINGS_MENU[0].path);
  const [data, setData] = useState<StandingsResult | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    let cancelled = false;
    setState('loading');
    setData(null);
    fetch(`/api/standings?l=${encodeURIComponent(league)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j: StandingsResult) => { if (!cancelled) { setData(j); setState('ready'); } })
      .catch(() => { if (!cancelled) setState('error'); });
    return () => { cancelled = true; };
  }, [league]);

  return (
    <div>
      <h1 className="px-4 pt-4 text-base font-bold" style={{ color: 'var(--text)' }}>{t('title')}</h1>
      <div className="flex gap-2 px-3 py-3 overflow-x-auto scrollbar-none border-b" style={{ borderColor: 'var(--border)' }}>
        {STANDINGS_MENU.map((l) => (
          <button
            key={l.path}
            onClick={() => setLeague(l.path)}
            className="px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors"
            style={league === l.path
              ? { backgroundColor: 'var(--brand-accent)', borderColor: 'var(--brand-accent)', color: '#fff' }
              : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text-2)' }}
          >
            {l.name}
          </button>
        ))}
      </div>
      {state === 'loading' && (
        <div className="p-4 space-y-2">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-9 rounded animate-pulse" style={{ backgroundColor: 'var(--surface-2)' }} />)}</div>
      )}
      {state === 'error' && <p className="py-16 text-center text-sm" style={{ color: 'var(--text-3)' }}>{t('unavailable')}</p>}
      {state === 'ready' && data?.groups.map((g, i) => <StandingsTable key={i} group={g} />)}
    </div>
  );
}
