import type { StandingRow, StandingsResult } from '@/types';

// Optional second source for the big European tables. Needs FOOTBALL_DATA_API_KEY
// (free tier = 10 requests/min, so results are cached for 6 hours by the caller).
const CODES: Record<string, string> = {
  'soccer/eng.1': 'PL',
  'soccer/esp.1': 'PD',
  'soccer/ger.1': 'BL1',
  'soccer/ita.1': 'SA',
  'soccer/fra.1': 'FL1',
  'soccer/uefa.champions': 'CL',
};

export const footballDataEnabled = (league: string) => Boolean(process.env.FOOTBALL_DATA_API_KEY) && league in CODES;

export function mapFootballData(payload: any, league: string): StandingsResult | null {
  const groups = (Array.isArray(payload?.standings) ? payload.standings : [])
    .filter((g: any) => g?.type === 'TOTAL' || g?.type == null)
    .map((g: any) => ({
      name: typeof g?.group === 'string' ? g.group.replace(/_/g, ' ') : undefined,
      rows: (Array.isArray(g?.table) ? g.table : []).map((r: any): StandingRow => ({
        rank: Number(r?.position) || 0,
        team: {
          id: Number(r?.team?.id) || 0,
          name: String(r?.team?.shortName || r?.team?.name || ''),
          shortName: String(r?.team?.tla || '').toUpperCase(),
          logo: typeof r?.team?.crest === 'string' ? r.team.crest : '',
        },
        played: Number(r?.playedGames) || 0,
        won: Number(r?.won) || 0,
        draw: Number(r?.draw) || 0,
        lost: Number(r?.lost) || 0,
        gd: Number(r?.goalDifference) || 0,
        points: Number(r?.points) || 0,
      })),
    }))
    .filter((g: any) => g.rows.length);
  return groups.length ? { league, source: 'football-data', groups } : null;
}

export async function fetchFootballData(league: string): Promise<StandingsResult> {
  const res = await fetch(`https://api.football-data.org/v4/competitions/${CODES[league]}/standings`, {
    headers: { 'X-Auth-Token': process.env.FOOTBALL_DATA_API_KEY || '' },
    signal: AbortSignal.timeout(8000),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`football-data ${res.status}`);
  const out = mapFootballData(await res.json(), league);
  if (!out) throw new Error('football-data: empty standings');
  return out;
}
