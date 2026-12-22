import type { MatchStatus } from './match';

export interface DetailTeam {
  id: number;
  name: string;
  shortName: string;
  logo: string;
  color: string;
  score: number;
}

export interface TimelineEvent {
  id: string;
  minute: string; // display value, e.g. "45'+2'"
  kind: 'goal' | 'yellow' | 'red' | 'sub' | 'var' | 'other';
  side: 'home' | 'away' | 'none';
  player?: string;
  text: string;
}

export interface StatRow {
  key: string;
  label: string;
  home: string;
  away: string;
  homeNum: number | null;
  awayNum: number | null;
}

export interface LineupPlayer {
  name: string;
  number?: string;
  position?: string;
  subbedOut?: boolean;
  subbedIn?: boolean;
}

export interface TeamLineup {
  formation?: string;
  starters: LineupPlayer[];
  subs: LineupPlayer[];
}

export interface MatchDetail {
  id: number;
  league: string; // ESPN path, e.g. "soccer/eng.1"
  status: MatchStatus;
  clock?: string;
  startTime: string;
  venue?: string;
  home: DetailTeam;
  away: DetailTeam;
  timeline: TimelineEvent[];
  stats: StatRow[];
  lineups: { home: TeamLineup; away: TeamLineup } | null;
}

export interface StandingRow {
  rank: number;
  team: { id: number; name: string; shortName: string; logo: string };
  played: number;
  won: number;
  draw?: number;
  lost: number;
  gd?: number;
  points?: number;
  pct?: string; // win % for sports without points
}

export interface StandingsGroup {
  name?: string;
  rows: StandingRow[];
}

export interface StandingsResult {
  league: string;
  source: 'espn' | 'football-data';
  groups: StandingsGroup[];
}
