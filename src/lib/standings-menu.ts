// Leagues shown on the Standings page. Keep in sync with the server allow-list.
export const STANDINGS_MENU: Array<{ path: string; name: string; group: 'football' | 'us' }> = [
  { path: 'soccer/eng.1', name: 'Premier League', group: 'football' },
  { path: 'soccer/esp.1', name: 'La Liga', group: 'football' },
  { path: 'soccer/ger.1', name: 'Bundesliga', group: 'football' },
  { path: 'soccer/ita.1', name: 'Serie A', group: 'football' },
  { path: 'soccer/fra.1', name: 'Ligue 1', group: 'football' },
  { path: 'soccer/uefa.champions', name: 'Champions League', group: 'football' },
  { path: 'soccer/ksa.1', name: 'Saudi Pro League', group: 'football' },
  { path: 'soccer/mex.1', name: 'Liga MX', group: 'football' },
  { path: 'soccer/usa.1', name: 'MLS', group: 'football' },
  { path: 'soccer/tur.1', name: 'Süper Lig', group: 'football' },
  { path: 'basketball/nba', name: 'NBA', group: 'us' },
  { path: 'football/nfl', name: 'NFL', group: 'us' },
  { path: 'baseball/mlb', name: 'MLB', group: 'us' },
  { path: 'hockey/nhl', name: 'NHL', group: 'us' },
];
