import { useScores } from '../lib/api.js';

const LIVE = new Set(['LIVE', 'CRIT']);
const DONE = new Set(['FINAL', 'OFF']);

function status(g) {
  if (LIVE.has(g.state)) {
    if (g.inIntermission) return `Int. ${g.period ?? ''}`;
    const p = g.periodType === 'OT' ? 'OT' : g.periodType === 'SO' ? 'SO' : `P${g.period ?? ''}`;
    return `${p} ${g.clock ?? ''}`.trim();
  }
  if (DONE.has(g.state)) return g.periodType === 'OT' ? 'Final/OT' : g.periodType === 'SO' ? 'Final/SO' : 'Final';
  if (!g.start) return 'Scheduled';
  return new Date(g.start).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

// API dates are plain YYYY-MM-DD; read them at noon so no time zone shifts the day.
const fmtDay = (d) => new Date(`${d}T12:00:00`).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });

function Side({ t, showScore }) {
  return (
    <div className="sb__side">
      {t.logo ? <img src={t.logo} alt="" width="28" height="28" loading="lazy" /> : <span className="sb__nologo" />}
      <span className="sb__abbr">{t.abbrev}</span>
      {showScore && <span className="sb__score num">{t.score ?? 0}</span>}
    </div>
  );
}

export default function Scoreboard() {
  const { data, error, loading } = useScores();
  const games = data?.games || [];

  return (
    <section className="sb" aria-labelledby="sb-title">
      <div className="sb__head">
        <h2 id="sb-title" className="sb__title">Tonight in the NHL</h2>
        {data?.date && games.length > 0 && (
          <span className="sb__date">
            {fmtDay(data.date)}
          </span>
        )}
      </div>
      {loading && <p className="sb__note">Checking the scoreboard…</p>}
      {!loading && error && !data && (
        <p className="sb__note">The live scoreboard is resting. Start the PuckTales server to see tonight&rsquo;s games.</p>
      )}
      {!loading && data && games.length === 0 && (
        <p className="sb__note">
          No NHL games today. The ice gets a night off.
          {data.nextDate && <> Next puck drop: {fmtDay(data.nextDate)}.</>}
        </p>
      )}
      {games.length > 0 && (
        <ul className="sb__strip">
          {games.map((g) => {
            const started = LIVE.has(g.state) || DONE.has(g.state);
            return (
              <li key={g.id} className={`sb__game ${LIVE.has(g.state) ? 'is-live' : ''}`}>
                <Side t={g.away} showScore={started} />
                <Side t={g.home} showScore={started} />
                <div className="sb__status">{status(g)}</div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
