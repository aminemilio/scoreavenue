'use client';

import { useState } from 'react';
import { MatchRow } from './matchrow';
import { RaceRow } from './racerow';

interface Props {
  leagueName: string;
  matches: Array<{
    id: number;
    leagueId: number;
    homeTeam: { id: number; name: string; shortName: string; logo: string; primaryColor: string };
    awayTeam: { id: number; name: string; shortName: string; logo: string; primaryColor: string };
    homeScore: number;
    awayScore: number;
    status: string;
    minute?: number;
    clock?: string;
    highlightUrl?: string;
    league?: string;
    kind?: 'versus' | 'race';
    race?: { name: string; venue?: string; session: string; podium: Array<{ pos: number; name: string; shortName: string }> };
    startTime: string;
  }>;
}

export function LeagueSection({ leagueName, matches }: Props) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div>
      <button
        onClick={() => setCollapsed((prev) => !prev)}
        className="flex items-center gap-2 w-full px-3 py-2 border-b transition-colors"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          className={`transition-transform duration-200 ${collapsed ? '-rotate-90' : ''}`}
          style={{ color: 'var(--text-3)' }}
        >
          <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="text-xs font-semibold uppercase tracking-wider truncate" style={{ color: 'var(--text-2)' }}>
          {leagueName}
        </span>
        <span className="text-[10px] ml-auto" style={{ color: 'var(--text-3)' }}>
          {matches.length} {matches.length > 1 ? 'matches' : 'match'}
        </span>
      </button>
      {!collapsed && matches.map((match) => (
        match.kind === 'race' ? <RaceRow key={match.id} match={match} /> : <MatchRow key={match.id} match={match} />
      ))}
    </div>
  );
}