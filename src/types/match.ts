import type { SportSlug } from './sport';

export type MatchStatus =
  | 'live' | 'ht' | 'et' | 'pen' | 'ft' | 'aet' | 'p'
  | 'postp' | 'canc' | 'abnd' | 'awd' | 'wo'
  | 'upcoming' | 'ns';

export interface Team {
  id: number;
  name: string;
  shortName: string;
  logo: string;
  primaryColor: string;
}

export interface MatchEvent {
  type: string;
  minute: number;
  team: 'home' | 'away';
  player: { id: number; name: string };
  assist?: { id: number; name: string };
}

export interface MatchListItem {
  id: number;
  sport: SportSlug;
  leagueId: number;
  leagueName: string;
  leagueNameAr?: string;
  homeTeam: {
    id: number;
    name: string;
    shortName: string;
    logo: string;
    primaryColor: string;
  };
  awayTeam: {
    id: number;
    name: string;
    shortName: string;
    logo: string;
    primaryColor: string;
  };
  homeScore: number;
  awayScore: number;
  status: MatchStatus;
  minute?: number;
  /** Display clock from the provider, e.g. "67'" (football) or "Q3 5:32" (basketball). */
  clock?: string;
  startTime: string;
  events?: MatchEvent[];
  /** Link to a highlights video page (ScoreBat), when one was matched. */
  highlightUrl?: string;
  /** ESPN path this match came from (e.g. "soccer/eng.1"); used to open the detail page. */
  league?: string;
  /** 'race' rows (Formula 1) render differently from head-to-head matches. */
  kind?: 'versus' | 'race';
  race?: RaceInfo;
}

export interface RaceInfo {
  name: string;
  venue?: string;
  session: string;
  podium: Array<{ pos: number; name: string; shortName: string; flag?: string }>;
}