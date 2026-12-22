'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useAppStore } from '@/stores/useappstore';
import { useTranslations, useLocale } from '@/hooks/usetranslation';
import { MatchHeader } from '@/components/detail/matchheader';
import { TimelineTab } from '@/components/detail/timelinetab';
import { StatsTab } from '@/components/detail/statstab';
import { LineupsTab } from '@/components/detail/lineupstab';
import type { MatchDetail } from '@/types';

type Tab = 'timeline' | 'lineups' | 'stats';
const POLL_MS = 30_000;

export default function MatchDetailPage() {
  const params = useParams();
  const search = useSearchParams();
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations('detail');
  const id = Number(params.id);
  const storeLeague = useAppStore((s) => s.allMatches.find((m) => m.id === id)?.league);
  const matchesStatus = useAppStore((s) => s.matchesStatus);
  const league = search.get('l') || storeLeague || '';

  const [detail, setDetail] = useState<MatchDetail | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [tab, setTab] = useState<Tab | null>(null);

  useEffect(() => {
    if (!league || !id) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const load = async () => {
      try {
        const res = await fetch(`/api/match?l=${encodeURIComponent(league)}&id=${id}`);
        if (!res.ok) throw new Error(String(res.status));
        const d: MatchDetail = await res.json();
        if (cancelled) return;
        setDetail(d);
        setState('ready');
        const finished = d.status === 'ft' || d.status === 'aet' || d.status === 'canc' || d.status === 'postp';
        if (!finished) timer = setTimeout(load, POLL_MS);
      } catch {
        if (!cancelled) { setState((s) => (s === 'ready' ? s : 'error')); timer = setTimeout(load, POLL_MS * 2); }
      }
    };
    load();
    return () => { cancelled = true; if (timer) clearTimeout(timer); };
  }, [league, id]);

  const noLeague = !league && (!id || matchesStatus !== 'loading');
  const view: 'loading' | 'ready' | 'error' = noLeague ? 'error' : state;

  const tabs: Array<{ key: Tab; label: string; show: boolean }> = detail
    ? [
        { key: 'timeline', label: t('timeline'), show: detail.timeline.length > 0 },
        { key: 'lineups', label: t('lineups'), show: !!detail.lineups },
        { key: 'stats', label: t('statistics'), show: detail.stats.length > 0 },
      ]
    : [];
  const visible = tabs.filter((x) => x.show);
  const active = tab && visible.some((x) => x.key === tab) ? tab : visible[0]?.key;

  return (
    <div>
      <button onClick={() => router.push(`/${locale}`)} className="px-4 pt-3 text-xs font-semibold hover:opacity-70" style={{ color: 'var(--text-2)' }}>
        ← {t('back')}
      </button>

      {view === 'loading' && (
        <div className="p-4 space-y-4">
          <div className="h-32 rounded-lg animate-pulse" style={{ backgroundColor: 'var(--surface-2)' }} />
          <div className="h-48 rounded-lg animate-pulse" style={{ backgroundColor: 'var(--surface-2)' }} />
        </div>
      )}

      {view === 'error' && !detail && (
        <p className="py-20 text-center text-sm" style={{ color: 'var(--text-3)' }}>{t('not_available')}</p>
      )}

      {detail && (
        <>
          <MatchHeader d={detail} />
          {visible.length > 0 ? (
            <>
              <div className="flex border-b" style={{ borderColor: 'var(--border)' }}>
                {visible.map((x) => (
                  <button
                    key={x.key}
                    onClick={() => setTab(x.key)}
                    className="flex-1 px-3 py-2.5 text-sm font-semibold transition-colors"
                    style={{ color: active === x.key ? 'var(--brand-accent)' : 'var(--text-2)', borderBottom: `2px solid ${active === x.key ? 'var(--brand-accent)' : 'transparent'}` }}
                  >
                    {x.label}
                  </button>
                ))}
              </div>
              {active === 'timeline' && <TimelineTab events={detail.timeline} />}
              {active === 'lineups' && detail.lineups && <LineupsTab lineups={detail.lineups} home={detail.home.name} away={detail.away.name} />}
              {active === 'stats' && <StatsTab rows={detail.stats} />}
            </>
          ) : (
            <p className="py-16 text-center text-sm" style={{ color: 'var(--text-3)' }}>{t('not_available')}</p>
          )}
        </>
      )}
    </div>
  );
}
