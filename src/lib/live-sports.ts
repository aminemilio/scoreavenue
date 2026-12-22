import type { SportSlug } from '@/types';

/** Sports that have a real data provider wired in (see src/lib/providers). */
export const LIVE_SPORTS: SportSlug[] = ['football', 'basketball', 'formula1', 'american_football', 'baseball', 'ice_hockey'];

export const isLiveSport = (s: string) => (LIVE_SPORTS as string[]).includes(s);
