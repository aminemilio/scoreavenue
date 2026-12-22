'use client';

import { MatchTime } from './matchtime';
import { FavoriteButton } from './favoritebutton';
import { useFavorites } from '@/hooks/usefavorites';

interface RaceRowData {
  id: number;
  status: string;
  startTime: string;
  race?: {
    name: string;
    venue?: string;
    session: string;
    podium: Array<{ pos: number; name: string; shortName: string }>;
  };
}

function isLive(status: string) {
  return status === 'live' || status === 'ht' || status === 'et' || status === 'pen';
}

export function RaceRow({ match }: { match: RaceRowData }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const live = isLive(match.status);
  const race = match.race;
  if (!race) return null;

  return (
    <div className="flex items-center gap-3 px-3 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
      <div className="w-14 flex-shrink-0 flex items-center justify-center">
        {live ? (
          <div className="flex flex-col items-center gap-0.5">
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: 'var(--live)' }} />
            <span className="text-[10px] font-bold text-center" style={{ color: 'var(--live)' }}>{race.session}</span>
          </div>
        ) : (
          <MatchTime startTime={match.startTime} status={match.status} />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold truncate" style={{ color: 'var(--text)' }}>{race.name}</div>
        {race.venue && <div className="text-[11px] truncate" style={{ color: 'var(--text-3)' }}>{race.venue}</div>}
      </div>

      {race.podium.length > 0 && (
        <ol className="hidden sm:flex items-center gap-3 text-xs" style={{ color: 'var(--text-2)' }}>
          {race.podium.map((d) => (
            <li key={d.pos} className="flex items-center gap-1 whitespace-nowrap">
              <span className="font-bold tabular-nums" style={{ color: d.pos === 1 ? 'var(--brand-accent)' : 'var(--text-3)' }}>{d.pos}</span>
              <span>{d.shortName}</span>
            </li>
          ))}
        </ol>
      )}

      <div className="w-7 flex-shrink-0 flex justify-end">
        <FavoriteButton isFavorite={isFavorite(match.id)} onToggle={() => toggleFavorite(match.id)} />
      </div>
    </div>
  );
}
