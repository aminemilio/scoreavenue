import type { MatchListItem } from '@/types';
import { fetchFootball, fetchTeamSport, fetchFormula1, TEAM_SPORTS } from './espn';
import { cached } from './cache';
import { fetchScorebat, attachHighlights, scorebatEnabled, type ScorebatItem } from './scorebat';

export type SourceState = 'ok' | 'error' | 'off';
export interface MatchesResult {
  matches: MatchListItem[];
  sources: Record<string, SourceState>;
  generatedAt: string;
}

export function resolveDay(key: string, now = new Date()): string | null {
  const shift = (n: number) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + n));
    return d.toISOString().slice(0, 10);
  };
  if (key === 'today') return shift(0);
  if (key === 'yesterday') return shift(-1);
  if (key === 'tomorrow') return shift(1);
  return /^\d{4}-\d{2}-\d{2}$/.test(key) && !Number.isNaN(Date.parse(key)) ? key : null;
}

export async function getMatches(day: string): Promise<MatchesResult> {
  const today = resolveDay('today')!;
  const ttl = day === today ? 30_000 : 5 * 60_000;

  const [fb, f1, sb, ...teamSports] = await Promise.allSettled([
    cached(`fb:${day}`, ttl, () => fetchFootball(day)),
    cached(`f1:${day}`, 5 * 60_000, () => fetchFormula1(day)),
    scorebatEnabled() ? cached<ScorebatItem[]>('sb', 30 * 60_000, fetchScorebat) : Promise.resolve(null),
    ...TEAM_SPORTS.map((cfg) => cached(`${cfg.path}:${day}`, ttl, () => fetchTeamSport(cfg, day))),
  ]);

  const state = (r: PromiseSettledResult<unknown>): SourceState => (r.status === 'fulfilled' ? 'ok' : 'error');
  let football = fb.status === 'fulfilled' ? fb.value : [];
  const feed = sb.status === 'fulfilled' && sb.value ? sb.value : [];
  football = attachHighlights(football, feed);

  const matches = [
    ...football,
    ...teamSports.flatMap((r) => (r.status === 'fulfilled' ? r.value : [])),
    ...(f1.status === 'fulfilled' ? f1.value : []),
  ].sort((a, b) => a.startTime.localeCompare(b.startTime));

  const sources: Record<string, SourceState> = { football: state(fb) };
  TEAM_SPORTS.forEach((cfg, i) => { sources[cfg.sport] = state(teamSports[i]); });
  sources.formula1 = state(f1);
  sources.highlights = !scorebatEnabled() ? 'off' : state(sb);

  return { matches, sources, generatedAt: new Date().toISOString() };
}
