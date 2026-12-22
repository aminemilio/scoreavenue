'use client';

import { MatchTime } from './matchtime';
import { TeamLogo } from './teamlogo';
import { FavoriteButton } from './favoritebutton';
import { useFavorites } from '@/hooks/usefavorites';
import { useRouter } from 'next/navigation';
import { useLocale } from '@/hooks/usetranslation';

function isLive(status: string) {
  return status === 'live' || status === 'ht' || status === 'et' || status === 'pen';
}

interface TeamData { name: string; shortName: string; logo?: string; primaryColor: string }

interface MatchRowData {
  id: number;
  homeTeam: TeamData;
  awayTeam: TeamData;
  homeScore: number;
  awayScore: number;
  status: string;
  minute?: number;
  clock?: string;
  highlightUrl?: string;
  startTime: string;
  league?: string;
}

interface Props {
  match: MatchRowData;
  onClick?: () => void;
}

const FINISHED: Record<string, string> = { ft: 'FT', aet: 'AET' };
const NOT_PLAYED: Record<string, string> = { postp: 'PP', canc: 'CANC', abnd: 'ABD' };

export function MatchRow({ match, onClick }: Props) {
  const live = isLive(match.status);
  const finished = match.status in FINISHED;
  const notPlayed = match.status in NOT_PLAYED;
  const showScore = live || finished;
  const { isFavorite, toggleFavorite } = useFavorites();
  const router = useRouter();
  const locale = useLocale();
  const open = onClick ?? (match.league ? () => router.push(`/${locale}/match/${match.id}?l=${encodeURIComponent(match.league!)}`) : undefined);

  const scoreColor = live ? 'var(--live)' : 'var(--text)';
  const homeWins = finished && match.homeScore > match.awayScore;
  const awayWins = finished && match.awayScore > match.homeScore;

  return (
    <div
      onClick={open}
      onKeyDown={(e) => { if (open && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(); } }}
      role={open ? 'link' : undefined}
      tabIndex={open ? 0 : undefined}
      className={`group relative flex items-stretch gap-3 pl-3 pr-2 py-2 border-b transition-colors hover:bg-[var(--surface-2)] ${open ? 'cursor-pointer' : ''}`}
      style={{ borderColor: 'var(--border)' }}
    >
      {/* status / time */}
      <div className="w-14 flex-shrink-0 flex flex-col items-center justify-center text-center leading-tight whitespace-nowrap">
        {live ? (
          <>
            <span className="text-[11px] font-bold tabular-nums" style={{ color: 'var(--live)' }}>
              {match.status === 'ht' ? 'HT' : match.clock || `${match.minute ?? 0}'`}
            </span>
            <span className="mt-0.5 w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: 'var(--live)' }} />
          </>
        ) : finished ? (
          <span className="text-[11px] font-semibold" style={{ color: 'var(--text-3)' }}>{FINISHED[match.status]}</span>
        ) : notPlayed ? (
          <span className="text-[11px] font-semibold" style={{ color: 'var(--text-3)' }}>{NOT_PLAYED[match.status]}</span>
        ) : (
          <MatchTime startTime={match.startTime} status={match.status} className="text-[11px] font-medium" />
        )}
      </div>

      {/* teams (stacked) */}
      <div className="flex-1 min-w-0 flex flex-col justify-center gap-1.5 py-0.5">
        {[{ t: match.homeTeam, win: homeWins, lose: awayWins }, { t: match.awayTeam, win: awayWins, lose: homeWins }].map(({ t, win, lose }, i) => (
          <div key={i} className="flex items-center gap-2 min-w-0">
            <TeamLogo src={t.logo} name={t.name} shortName={t.shortName} color={t.primaryColor} size="sm" />
            <span
              className="text-sm truncate"
              style={{ color: lose ? 'var(--text-2)' : 'var(--text)', fontWeight: win ? 700 : 500 }}
            >
              {t.name}
            </span>
          </div>
        ))}
      </div>

      {/* scores (stacked, aligned with the teams) */}
      <div className="w-8 flex-shrink-0 flex flex-col justify-center gap-1.5 py-0.5 text-right tabular-nums text-sm font-bold">
        {showScore ? (
          <>
            <span style={{ color: scoreColor, opacity: awayWins ? 0.6 : 1 }}>{match.homeScore}</span>
            <span style={{ color: scoreColor, opacity: homeWins ? 0.6 : 1 }}>{match.awayScore}</span>
          </>
        ) : null}
      </div>

      {/* actions */}
      <div className="w-9 flex-shrink-0 flex flex-col items-center justify-center gap-1">
        <FavoriteButton isFavorite={isFavorite(match.id)} onToggle={() => toggleFavorite(match.id)} />
        {match.highlightUrl && (
          <a
            href={match.highlightUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-[9px] font-bold leading-none px-1 py-0.5 rounded border hover:opacity-80"
            style={{ color: 'var(--brand-accent)', borderColor: 'var(--brand-accent)' }}
            aria-label="Highlights"
            title="Highlights"
          >
            ▶
          </a>
        )}
      </div>
    </div>
  );
}
