import type { MatchListItem, MatchStatus, RaceInfo } from '@/types';

// ESPN's public (undocumented) JSON API. No key needed.
// Override with ESPN_BASE to point at a test server.
export const BASE = () => process.env.ESPN_BASE || 'https://site.api.espn.com/apis/site/v2/sports';

export interface FootballLeague { slug: string; id: number; name: string }

// Add/remove leagues here. Unknown slugs just return no events and are ignored.
export const FOOTBALL_LEAGUES: FootballLeague[] = [
  { slug: 'uefa.champions', id: 2, name: 'Champions League' },
  { slug: 'uefa.europa', id: 3, name: 'Europa League' },
  { slug: 'eng.1', id: 39, name: 'Premier League' },
  { slug: 'esp.1', id: 140, name: 'La Liga' },
  { slug: 'ger.1', id: 78, name: 'Bundesliga' },
  { slug: 'ita.1', id: 135, name: 'Serie A' },
  { slug: 'fra.1', id: 61, name: 'Ligue 1' },
  { slug: 'ned.1', id: 88, name: 'Eredivisie' },
  { slug: 'por.1', id: 94, name: 'Liga Portugal' },
  { slug: 'tur.1', id: 203, name: 'Süper Lig' },
  { slug: 'alg.1', id: 186, name: 'Ligue 1 Algérie' },
  { slug: 'caf.champions', id: 12, name: 'CAF Champions League' },
  { slug: 'usa.1', id: 253, name: 'MLS' },
  { slug: 'ksa.1', id: 307, name: 'Saudi Pro League' },
  { slug: 'mex.1', id: 262, name: 'Liga MX' },
  { slug: 'fifa.world', id: 1, name: 'World Cup' },
];

const NBA_LEAGUE_ID = 12;
const F1_LEAGUE_ID = 173;

/* ------------------------------ helpers ------------------------------ */

const asNum = (v: unknown): number => {
  const n = typeof v === 'number' ? v : parseInt(String(v ?? ''), 10);
  return Number.isFinite(n) ? n : 0;
};

const color = (c: unknown): string =>
  typeof c === 'string' && /^[0-9a-fA-F]{6}$/.test(c) ? `#${c}` : '#64748B';

const abbr = (t: any): string => {
  const a = t?.abbreviation || t?.shortDisplayName || t?.displayName || '???';
  return String(a).slice(0, 4).toUpperCase();
};

function mapTeam(c: any) {
  const t = c?.team || {};
  return {
    id: asNum(t.id),
    name: String(t.displayName || t.name || t.shortDisplayName || 'TBD'),
    shortName: abbr(t),
    logo: typeof t.logo === 'string' ? t.logo : '',
    primaryColor: color(t.color),
  };
}

function pickSides(competitors: any[]): [any, any] | null {
  if (!Array.isArray(competitors) || competitors.length < 2) return null;
  const home = competitors.find((c) => c?.homeAway === 'home') ?? competitors[0];
  const away = competitors.find((c) => c?.homeAway === 'away' && c !== home) ?? competitors.find((c) => c !== home);
  return home && away ? [home, away] : null;
}

export const mapStatusPublic = (status: any): MatchStatus => mapStatus(status);

function mapStatus(status: any): MatchStatus {
  const state = status?.type?.state;
  const name = String(status?.type?.name || '').toUpperCase();
  if (name.includes('POSTPONED')) return 'postp';
  if (name.includes('CANCEL')) return 'canc';
  if (name.includes('ABANDON')) return 'abnd';
  if (state === 'in') {
    if (name.includes('HALFTIME')) return 'ht';
    if (name.includes('EXTRA')) return 'et';
    if (name.includes('PENALT') || name.includes('SHOOTOUT')) return 'pen';
    return 'live';
  }
  if (state === 'post') {
    if (name.includes('AET') || name.includes('EXTRA')) return 'aet';
    return 'ft';
  }
  return 'ns';
}

/* ------------------------------ football ----------------------------- */

export function mapFootballEvents(payload: any, league: FootballLeague): MatchListItem[] {
  const out: MatchListItem[] = [];
  for (const ev of payload?.events ?? []) {
    const comp = ev?.competitions?.[0];
    const sides = pickSides(comp?.competitors);
    if (!comp || !sides) continue;
    const status = mapStatus(ev?.status ?? comp?.status);
    const st = ev?.status ?? comp?.status;
    const clock = status === 'ht' ? 'HT' : status === 'live' || status === 'et' ? String(st?.displayClock || '') : undefined;
    const item: MatchListItem = {
      id: asNum(ev.id),
      sport: 'football',
      leagueId: league.id,
      leagueName: league.name,
      homeTeam: mapTeam(sides[0]),
      awayTeam: mapTeam(sides[1]),
      homeScore: asNum(sides[0].score),
      awayScore: asNum(sides[1].score),
      status,
      startTime: new Date(ev.date).toISOString(),
      kind: 'versus',
      league: `soccer/${league.slug}`,
    };
    if (clock) { item.clock = clock; item.minute = asNum(clock); }
    out.push(item);
  }
  return out;
}

/* ------------------- team sports (NBA, NFL, MLB, NHL) ----------------- */

export interface TeamSportCfg {
  sport: 'basketball' | 'american_football' | 'baseball' | 'ice_hockey';
  path: string; // ESPN path, e.g. "basketball/nba"
  leagueId: number;
  name: string;
  period?: 'Q' | 'P'; // quarter / period label; baseball uses ESPN's own short detail
}

export const TEAM_SPORTS: TeamSportCfg[] = [
  { sport: 'basketball', path: 'basketball/nba', leagueId: 12, name: 'NBA', period: 'Q' },
  { sport: 'american_football', path: 'football/nfl', leagueId: 185, name: 'NFL', period: 'Q' },
  { sport: 'baseball', path: 'baseball/mlb', leagueId: 186, name: 'MLB' },
  { sport: 'ice_hockey', path: 'hockey/nhl', leagueId: 187, name: 'NHL', period: 'P' },
];

export function mapTeamSportEvents(payload: any, cfg: TeamSportCfg): MatchListItem[] {
  const regular = cfg.period === 'P' ? 3 : 4;
  const out: MatchListItem[] = [];
  for (const ev of payload?.events ?? []) {
    const comp = ev?.competitions?.[0];
    const sides = pickSides(comp?.competitors);
    if (!comp || !sides) continue;
    const st = ev?.status ?? comp?.status;
    const status = mapStatus(st);
    let clock: string | undefined;
    if (status === 'live') {
      if (cfg.period) {
        const p = asNum(st?.period);
        const label = p > regular ? (p === regular + 1 ? 'OT' : `OT${p - regular}`) : `${cfg.period}${p || 1}`;
        clock = `${label} ${st?.displayClock || ''}`.trim();
      } else {
        clock = String(st?.type?.shortDetail || '').slice(0, 14) || undefined;
      }
    } else if (status === 'ht') clock = 'HT';
    out.push({
      id: asNum(ev.id),
      sport: cfg.sport,
      leagueId: cfg.leagueId,
      leagueName: cfg.name,
      homeTeam: mapTeam(sides[0]),
      awayTeam: mapTeam(sides[1]),
      homeScore: asNum(sides[0].score),
      awayScore: asNum(sides[1].score),
      status,
      clock,
      startTime: new Date(ev.date).toISOString(),
      kind: 'versus',
      league: cfg.path,
    });
  }
  return out;
}

/** Kept for backwards compatibility with existing tests/imports. */
export function mapBasketballEvents(payload: any): MatchListItem[] {
  return mapTeamSportEvents(payload, TEAM_SPORTS[0]);
}

/* ------------------------------ formula 1 ---------------------------- */

const dayKey = (iso: string) => iso.slice(0, 10);

/** One row per Grand Prix weekend, shown on every day from first session to race day. */
export function mapF1Events(payload: any, requestedDay: string): MatchListItem[] {
  const out: MatchListItem[] = [];
  for (const ev of payload?.events ?? []) {
    const comps: any[] = Array.isArray(ev?.competitions) ? ev.competitions : [];
    if (!comps.length) continue;
    const race = comps.find((c) => String(c?.type?.abbreviation || '').toLowerCase() === 'race') ?? comps[comps.length - 1];
    const raceDate = race?.date || ev.date;
    if (!raceDate) continue;
    const dates = comps.map((c) => c?.date).filter(Boolean).concat(ev.date ? [ev.date] : []).map((d: string) => new Date(d).toISOString());
    const firstDay = dayKey(dates.sort()[0]);
    const raceDay = dayKey(new Date(raceDate).toISOString());
    if (requestedDay < firstDay || requestedDay > raceDay) continue;

    const status = mapStatus(race?.status ?? ev?.status);
    const ranked = [...(race?.competitors ?? [])]
      .filter((c) => c?.athlete)
      .sort((a, b) => asNum(a.order) - asNum(b.order))
      .slice(0, 3)
      .map((c, i) => ({
        pos: asNum(c.order) || i + 1,
        name: String(c.athlete.displayName || c.athlete.fullName || ''),
        shortName: String(c.athlete.shortName || c.athlete.displayName || '').slice(0, 14),
        flag: typeof c.athlete.flag?.href === 'string' ? c.athlete.flag.href : undefined,
      }));
    const info: RaceInfo = {
      name: String(ev.name || ev.shortName || 'Grand Prix'),
      venue: race?.venue?.fullName || ev?.circuit?.fullName || undefined,
      session: status === 'ns' ? 'Race' : String(race?.status?.type?.shortDetail || race?.status?.type?.detail || 'Race'),
      podium: ranked,
    };
    const ph = { id: 0, name: info.name, shortName: 'F1', logo: '', primaryColor: '#E10600' };
    out.push({
      id: asNum(race?.id || ev.id),
      sport: 'formula1',
      leagueId: F1_LEAGUE_ID,
      leagueName: 'Formula 1',
      homeTeam: ph,
      awayTeam: { ...ph, name: info.venue || '' },
      homeScore: 0,
      awayScore: 0,
      status,
      startTime: new Date(raceDate).toISOString(),
      kind: 'race',
      race: info,
      league: 'racing/f1',
    });
  }
  return out;
}

/* ------------------------------- fetching ---------------------------- */

export async function getJson(url: string): Promise<any> {
  const res = await fetch(url, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(8000), cache: 'no-store' });
  if (!res.ok) throw new Error(`ESPN ${res.status} for ${url}`);
  return res.json();
}

const compact = (d: string) => d.replace(/-/g, '');
const shiftDay = (d: string, days: number) => {
  const t = new Date(`${d}T00:00:00Z`);
  t.setUTCDate(t.getUTCDate() + days);
  return t.toISOString().slice(0, 10);
};

/** day = YYYY-MM-DD (UTC) */
export async function fetchFootball(day: string): Promise<MatchListItem[]> {
  const results = await Promise.allSettled(
    FOOTBALL_LEAGUES.map(async (lg) => mapFootballEvents(await getJson(`${BASE()}/soccer/${lg.slug}/scoreboard?dates=${compact(day)}`), lg)),
  );
  const ok = results.filter((r): r is PromiseFulfilledResult<MatchListItem[]> => r.status === 'fulfilled');
  if (ok.length === 0) throw new Error('All ESPN football requests failed');
  return ok.flatMap((r) => r.value);
}

export async function fetchTeamSport(cfg: TeamSportCfg, day: string): Promise<MatchListItem[]> {
  return mapTeamSportEvents(await getJson(`${BASE()}/${cfg.path}/scoreboard?dates=${compact(day)}`), cfg);
}

export async function fetchBasketball(day: string): Promise<MatchListItem[]> {
  return fetchTeamSport(TEAM_SPORTS[0], day);
}

export async function fetchFormula1(day: string): Promise<MatchListItem[]> {
  const range = `${compact(shiftDay(day, -3))}-${compact(shiftDay(day, 3))}`;
  return mapF1Events(await getJson(`${BASE()}/racing/f1/scoreboard?dates=${range}`), day);
}
