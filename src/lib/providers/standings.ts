import type { StandingRow, StandingsGroup, StandingsResult } from '@/types';
import { cached } from './cache';
import { getJson } from './espn';
import { fetchFootballData, footballDataEnabled } from './footballdata';

// Note: standings live under /apis/v2/ (not /apis/site/v2/) on ESPN.
const STANDINGS_BASE = () => process.env.ESPN_STANDINGS_BASE || 'https://site.api.espn.com/apis/v2/sports';

import { STANDINGS_MENU } from '@/lib/standings-menu';

export const STANDINGS_LEAGUES = STANDINGS_MENU;

export const isKnownStandingsLeague = (p: string) => STANDINGS_LEAGUES.some((l) => l.path === p);

const n = (v: unknown) => {
  const x = typeof v === 'number' ? v : parseFloat(String(v ?? ''));
  return Number.isFinite(x) ? x : 0;
};

export function mapEspnStandings(payload: any, league: string): StandingsResult | null {
  const blocks: Array<{ name?: string; entries: any[] }> = [];
  if (Array.isArray(payload?.standings?.entries)) blocks.push({ entries: payload.standings.entries });
  for (const c of Array.isArray(payload?.children) ? payload.children : []) {
    if (Array.isArray(c?.standings?.entries)) blocks.push({ name: typeof c?.name === 'string' ? c.name : undefined, entries: c.standings.entries });
  }
  const groups: StandingsGroup[] = blocks
    .map((b) => ({
      name: blocks.length > 1 ? b.name : undefined,
      rows: b.entries
        .map((e, i): StandingRow => {
          const stat = (name: string) => {
            const s = (Array.isArray(e?.stats) ? e.stats : []).find((x: any) => x?.name === name);
            return s ? { v: n(s.value), d: String(s.displayValue ?? s.value ?? '') } : null;
          };
          const t = e?.team || {};
          const rank = stat('rank')?.v || i + 1;
          const tie = stat('ties') ?? stat('otLosses');
          const pts = stat('points');
          const gd = stat('pointDifferential');
          const pct = stat('winPercent');
          return {
            rank,
            team: {
              id: n(t.id),
              name: String(t.displayName || t.name || ''),
              shortName: String(t.abbreviation || '').toUpperCase(),
              logo: typeof t.logos?.[0]?.href === 'string' ? t.logos[0].href : typeof t.logo === 'string' ? t.logo : '',
            },
            played: stat('gamesPlayed')?.v ?? (stat('wins')?.v ?? 0) + (stat('losses')?.v ?? 0) + (stat('ties')?.v ?? 0),
            won: stat('wins')?.v ?? 0,
            draw: tie ? tie.v : undefined,
            lost: stat('losses')?.v ?? 0,
            gd: gd ? gd.v : undefined,
            points: pts ? pts.v : undefined,
            pct: pct ? pct.d : undefined,
          };
        })
        .filter((r) => r.team.name)
        .sort((a, b) => a.rank - b.rank),
    }))
    .filter((g) => g.rows.length);
  return groups.length ? { league, source: 'espn', groups } : null;
}

async function fetchEspnStandings(league: string): Promise<StandingsResult> {
  const out = mapEspnStandings(await getJson(`${STANDINGS_BASE()}/${league}/standings`), league);
  if (!out) throw new Error('espn: no standings');
  return out;
}

export async function getStandings(league: string): Promise<StandingsResult> {
  if (footballDataEnabled(league)) {
    try {
      return await cached(`fd:${league}`, 6 * 3600_000, () => fetchFootballData(league));
    } catch {
      /* fall through to ESPN */
    }
  }
  return cached(`st:${league}`, 3600_000, () => fetchEspnStandings(league));
}
