import type { MatchDetail, MatchStatus, StatRow, TeamLineup, LineupPlayer, TimelineEvent, DetailTeam } from '@/types';
import { BASE, getJson, mapStatusPublic } from './espn';

const num = (v: unknown): number => {
  const n = typeof v === 'number' ? v : parseFloat(String(v ?? '').replace('%', ''));
  return Number.isFinite(n) ? n : 0;
};
const color = (c: unknown) => (typeof c === 'string' && /^[0-9a-fA-F]{6}$/.test(c) ? `#${c}` : '#64748B');
const arr = <T = any>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

function mapSide(c: any): DetailTeam {
  const t = c?.team || {};
  return {
    id: num(t.id),
    name: String(t.displayName || t.name || 'TBD'),
    shortName: String(t.abbreviation || t.shortDisplayName || t.displayName || '???').slice(0, 4).toUpperCase(),
    logo: typeof t.logo === 'string' ? t.logo : typeof t.logos?.[0]?.href === 'string' ? t.logos[0].href : '',
    color: color(t.color),
    score: num(c?.score),
  };
}

/* --------------------------------- stats ----------------------------- */

// Shown first (in this order) when present; everything else follows, capped.
const PRIORITY = [
  'possessionPct', 'totalShots', 'shotsOnTarget', 'wonCorners', 'foulsCommitted', 'yellowCards', 'redCards', 'offsides', 'saves', 'passPct',
];

export function mapStats(boxscore: any): StatRow[] {
  const teams = arr(boxscore?.teams);
  if (teams.length < 2) return [];
  const home = teams.find((t) => t?.homeAway === 'home') ?? teams[0];
  const away = teams.find((t) => t?.homeAway === 'away' && t !== home) ?? teams[1];
  const index = (t: any) => {
    const m = new Map<string, { label: string; display: string }>();
    for (const s of arr(t?.statistics)) {
      const key = String(s?.name || '');
      if (!key) continue;
      m.set(key, { label: String(s?.label || s?.abbreviation || key), display: String(s?.displayValue ?? s?.value ?? '') });
    }
    return m;
  };
  const h = index(home);
  const a = index(away);
  const keys = [...PRIORITY.filter((k) => h.has(k) || a.has(k)), ...[...h.keys()].filter((k) => !PRIORITY.includes(k))];
  const rows: StatRow[] = [];
  for (const key of keys.slice(0, 14)) {
    const hv = h.get(key);
    const av = a.get(key);
    const hd = hv?.display ?? '-';
    const ad = av?.display ?? '-';
    if (hd === '' && ad === '') continue;
    const hn = Number.isFinite(parseFloat(hd)) ? parseFloat(hd) : null;
    const an = Number.isFinite(parseFloat(ad)) ? parseFloat(ad) : null;
    rows.push({ key, label: hv?.label || av?.label || key, home: hd, away: ad, homeNum: hn, awayNum: an });
  }
  return rows;
}

/* -------------------------------- timeline --------------------------- */

function eventKind(typeText: string, typeId: string, scoringPlay: boolean): TimelineEvent['kind'] | null {
  const t = `${typeText} ${typeId}`.toLowerCase();
  if (scoringPlay || /\bgoal\b|penalty - scored|own goal/.test(t)) return 'goal';
  if (t.includes('red card') || t.includes('red-card')) return 'red';
  if (t.includes('yellow card') || t.includes('yellow-card')) return 'yellow';
  if (t.includes('substitution')) return 'sub';
  if (t.includes('var')) return 'var';
  return null; // kickoff, half-time, fouls, shots... not shown
}

export function mapTimeline(payload: any, homeId: number, awayId: number): TimelineEvent[] {
  const out: TimelineEvent[] = [];
  arr(payload?.keyEvents).forEach((e, i) => {
    const kind = eventKind(String(e?.type?.text || e?.type?.type || ''), String(e?.type?.id ?? ''), Boolean(e?.scoringPlay));
    if (!kind) return;
    const teamId = num(e?.team?.id);
    const side: TimelineEvent['side'] = teamId && teamId === homeId ? 'home' : teamId && teamId === awayId ? 'away' : 'none';
    const player = e?.participants?.[0]?.athlete?.displayName;
    out.push({
      id: String(e?.id ?? i),
      minute: String(e?.clock?.displayValue || e?.period?.number || ''),
      kind,
      side,
      player: typeof player === 'string' ? player : undefined,
      text: String(e?.shortText || e?.text || e?.type?.text || ''),
    });
  });
  return out;
}

/* -------------------------------- lineups ---------------------------- */

function mapPlayer(p: any): LineupPlayer {
  return {
    name: String(p?.athlete?.displayName || p?.athlete?.fullName || '—'),
    number: p?.jersey != null ? String(p.jersey) : p?.athlete?.jersey != null ? String(p.athlete.jersey) : undefined,
    position: p?.position?.abbreviation || p?.athlete?.position?.abbreviation || undefined,
    subbedOut: Boolean(p?.subbedOut),
    subbedIn: Boolean(p?.subbedIn),
  };
}

function mapRoster(r: any): TeamLineup {
  const players = arr(r?.roster);
  const starters = players.filter((p) => p?.starter).sort((a, b) => num(a?.formationPlace) - num(b?.formationPlace));
  const subs = players.filter((p) => !p?.starter);
  return {
    formation: typeof r?.formation === 'string' ? r.formation : typeof r?.formation?.name === 'string' ? r.formation.name : undefined,
    starters: starters.map(mapPlayer),
    subs: subs.map(mapPlayer),
  };
}

export function mapLineups(rosters: unknown, homeId: number): MatchDetail['lineups'] {
  const list = arr(rosters);
  if (list.length < 2) return null;
  const home = list.find((r) => r?.homeAway === 'home') ?? list.find((r) => num(r?.team?.id) === homeId) ?? list[0];
  const away = list.find((r) => r !== home && r?.homeAway === 'away') ?? list.find((r) => r !== home);
  if (!home || !away) return null;
  const l = { home: mapRoster(home), away: mapRoster(away) };
  // Many smaller leagues publish no lineups: hide the tab instead of showing empty boxes.
  return l.home.starters.length || l.away.starters.length ? l : null;
}

/* --------------------------------- detail ---------------------------- */

export function mapSummary(payload: any, league: string, id: number): MatchDetail | null {
  const comp = payload?.header?.competitions?.[0];
  const sides = arr(comp?.competitors);
  if (!comp || sides.length < 2) return null;
  const hs = sides.find((c) => c?.homeAway === 'home') ?? sides[0];
  const as = sides.find((c) => c?.homeAway === 'away' && c !== hs) ?? sides.find((c) => c !== hs);
  const home = mapSide(hs);
  const away = mapSide(as);
  const st = comp?.status ?? payload?.header?.status;
  const status: MatchStatus = mapStatusPublic(st);
  const live = status === 'live' || status === 'et' || status === 'pen';
  const clock = status === 'ht' ? 'HT' : live ? String(st?.displayClock || '') || undefined : undefined;
  return {
    id,
    league,
    status,
    clock,
    startTime: new Date(comp?.date || payload?.header?.competitions?.[0]?.date || Date.now()).toISOString(),
    venue: payload?.gameInfo?.venue?.fullName,
    home,
    away,
    timeline: mapTimeline(payload, home.id, away.id),
    stats: mapStats(payload?.boxscore),
    lineups: mapLineups(payload?.rosters, home.id),
  };
}

export async function fetchSummary(league: string, id: number): Promise<{ detail: MatchDetail; ttlMs: number }> {
  const payload = await getJson(`${BASE()}/${league}/summary?event=${id}`);
  const detail = mapSummary(payload, league, id);
  if (!detail) throw new Error('summary has no competitors');
  const finished = detail.status === 'ft' || detail.status === 'aet';
  return { detail, ttlMs: finished ? 24 * 3600_000 : 30_000 };
}
