'use client';

import { useTranslations } from '@/hooks/usetranslation';
import type { MatchDetail, LineupPlayer } from '@/types';

function PlayerList({ players, align }: { players: LineupPlayer[]; align: 'left' | 'right' }) {
  return (
    <ul className="space-y-1">
      {players.map((p, i) => (
        <li key={i} className={`flex items-center gap-2 text-sm ${align === 'right' ? 'flex-row-reverse text-right' : ''}`}>
          <span className="w-6 text-xs font-bold tabular-nums text-center flex-shrink-0" style={{ color: 'var(--text-3)' }}>{p.number ?? ''}</span>
          <span className="truncate" style={{ color: 'var(--text)' }}>{p.name}</span>
          {p.position && <span className="text-[10px] flex-shrink-0" style={{ color: 'var(--text-3)' }}>{p.position}</span>}
          {p.subbedOut && <span className="text-[10px] flex-shrink-0" style={{ color: 'var(--live)' }} aria-label="substituted off">↓</span>}
          {p.subbedIn && <span className="text-[10px] flex-shrink-0" style={{ color: '#22C55E' }} aria-label="substituted on">↑</span>}
        </li>
      ))}
    </ul>
  );
}

export function LineupsTab({ lineups, home, away }: { lineups: NonNullable<MatchDetail['lineups']>; home: string; away: string }) {
  const t = useTranslations('detail');
  const cols = [
    { name: home, l: lineups.home, align: 'left' as const },
    { name: away, l: lineups.away, align: 'right' as const },
  ];
  return (
    <div className="px-4 py-3">
      <div className="grid grid-cols-2 gap-4">
        {cols.map((c, i) => (
          <div key={i} className={c.align === 'right' ? 'text-right' : ''}>
            <div className="text-sm font-bold truncate" style={{ color: 'var(--text)' }}>{c.name}</div>
            {c.l.formation && <div className="text-[11px] mb-2" style={{ color: 'var(--text-3)' }}>{c.l.formation}</div>}
            <div className="text-[10px] font-semibold uppercase tracking-wider mt-2 mb-1.5" style={{ color: 'var(--text-3)' }}>{t('starting_xi')}</div>
            <PlayerList players={c.l.starters} align={c.align} />
            {c.l.subs.length > 0 && (
              <>
                <div className="text-[10px] font-semibold uppercase tracking-wider mt-4 mb-1.5" style={{ color: 'var(--text-3)' }}>{t('substitutes')}</div>
                <PlayerList players={c.l.subs} align={c.align} />
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
