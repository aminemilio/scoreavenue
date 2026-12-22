'use client';

import { TeamLogo } from '@/components/match/teamlogo';
import type { MatchDetail } from '@/types';

const live = (s: string) => s === 'live' || s === 'ht' || s === 'et' || s === 'pen';

export function MatchHeader({ d }: { d: MatchDetail }) {
  const isLive = live(d.status);
  const started = d.status !== 'ns';
  const when = new Date(d.startTime);
  const statusText = isLive
    ? d.status === 'ht' ? 'HT' : d.clock || 'LIVE'
    : d.status === 'ft' ? 'FT' : d.status === 'aet' ? 'AET' : d.status === 'postp' ? 'Postponed' : d.status === 'canc' ? 'Cancelled' : '';

  return (
    <div className="px-4 py-5 border-b" style={{ borderColor: 'var(--border)' }}>
      <div className="flex items-center justify-between gap-2">
        {[d.home, d.away].map((t, i) => (
          <div key={i} className={`flex-1 flex flex-col items-center gap-2 text-center min-w-0 ${i === 1 ? 'order-3' : 'order-1'}`}>
            <TeamLogo src={t.logo} name={t.name} shortName={t.shortName} color={t.color} size="xl" />
            <span className="text-sm font-semibold leading-tight" style={{ color: 'var(--text)' }}>{t.name}</span>
          </div>
        ))}
        <div className="order-2 flex flex-col items-center gap-1 px-2 min-w-[96px]">
          {started ? (
            <span className="text-3xl font-bold tabular-nums font-display" style={{ color: isLive ? 'var(--live)' : 'var(--text)' }}>
              {d.home.score} - {d.away.score}
            </span>
          ) : (
            <span className="text-2xl font-bold tabular-nums font-display" style={{ color: 'var(--text)' }}>
              {when.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
          {statusText && (
            <span className="text-xs font-bold flex items-center gap-1" style={{ color: isLive ? 'var(--live)' : 'var(--text-3)' }}>
              {isLive && <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: 'var(--live)' }} />}
              {statusText}
            </span>
          )}
          {!started && (
            <span className="text-[11px]" style={{ color: 'var(--text-3)' }}>{when.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })}</span>
          )}
        </div>
      </div>
      {d.venue && <p className="mt-3 text-center text-[11px]" style={{ color: 'var(--text-3)' }}>{d.venue}</p>}
    </div>
  );
}
