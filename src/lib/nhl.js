// Thin wrapper around the public NHL web API (no key needed).
// The browser can't call it directly (no CORS headers), so the server proxies it
// and trims the response down to what the site uses.
const BASE = 'https://api-web.nhle.com/v1';

const txt = (v) => (v && typeof v === 'object' ? v.default ?? '' : v ?? '');

async function getJson(path) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'User-Agent': 'PuckTales/2.0 (+https://github.com/sprinklepancake/pucktales)' },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`NHL API ${path} answered ${res.status}`);
  return res.json();
}

export async function fetchStandings() {
  const raw = await getJson('/standings/now');
  const rows = (raw.standings || []).map((t) => ({
    abbrev: txt(t.teamAbbrev),
    name: txt(t.teamName),
    commonName: txt(t.teamCommonName),
    place: txt(t.placeName),
    logo: t.teamLogo || null,
    conference: t.conferenceName || '',
    division: t.divisionName || '',
    gamesPlayed: t.gamesPlayed ?? 0,
    wins: t.wins ?? 0,
    losses: t.losses ?? 0,
    otLosses: t.otLosses ?? 0,
    points: t.points ?? 0,
    pointPct: t.pointPctg ?? null,
    goalDiff: t.goalDifferential ?? null,
    streak: t.streakCode ? `${t.streakCode}${t.streakCount ?? ''}` : null,
    leagueRank: t.leagueSequence ?? null,
    divisionRank: t.divisionSequence ?? null,
  }));
  return { updated: new Date().toISOString(), teams: rows };
}

export async function fetchScores() {
  const raw = await getJson('/score/now');
  const side = (s = {}) => ({
    abbrev: txt(s.abbrev),
    name: txt(s.name) || txt(s.commonName),
    score: s.score ?? null,
    logo: s.logo || null,
  });
  const games = (raw.games || []).map((g) => ({
    id: g.id,
    state: g.gameState, // FUT, PRE, LIVE, CRIT, FINAL, OFF
    start: g.startTimeUTC,
    venue: txt(g.venue),
    period: g.periodDescriptor?.number ?? g.period ?? null,
    periodType: g.periodDescriptor?.periodType ?? null,
    clock: g.clock?.timeRemaining ?? null,
    inIntermission: g.clock?.inIntermission ?? false,
    away: side(g.awayTeam),
    home: side(g.homeTeam),
  }));
  return { date: raw.currentDate || null, nextDate: raw.nextDate || null, games };
}
