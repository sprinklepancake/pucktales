import { useEffect, useMemo, useState } from 'react';
import { MapContainer, GeoJSON, CircleMarker, Polyline, useMap, useMapEvents } from 'react-leaflet';
import { feature } from 'topojson-client';
import worldTopo from 'world-atlas/countries-50m.json';
import 'leaflet/dist/leaflet.css';
import { TEAMS } from '../data/teams.js';
import { LEAGUE_BY_ID } from '../data/leagues.js';
import { distanceKm, fmtKm } from '../lib/geo.js';
import { readJson, writeJson } from '../lib/storage.js';
import '../styles/play.css';

// The game map is drawn from bundled country outlines (Natural Earth via world-atlas):
// no place names to read, no tile server, no API key.
// A few countries (Russia, Fiji, the USA's Aleutians) cross the 180° line. Their rings
// jump from +180 to -180, which Leaflet draws as a stripe across the whole map.
// Unwrapping each ring keeps it continuous, so it just runs a little past the edge.
function unwrapRing(ring) {
  let shift = 0;
  return ring.map(([lng, lat], i) => {
    if (i > 0) {
      const prev = ring[i - 1][0];
      if (lng - prev > 180) shift -= 360;
      else if (prev - lng > 180) shift += 360;
    }
    return [lng + shift, lat];
  });
}

function unwrapGeometry(g) {
  if (!g) return g;
  if (g.type === 'Polygon') return { ...g, coordinates: g.coordinates.map(unwrapRing) };
  if (g.type === 'MultiPolygon') return { ...g, coordinates: g.coordinates.map((poly) => poly.map(unwrapRing)) };
  return g;
}

const raw = feature(worldTopo, worldTopo.objects.countries);
const COUNTRIES = {
  ...raw,
  // Antarctica wraps around the pole and has no rinks, so it's left off.
  features: raw.features
    .filter((f) => f.properties?.name !== 'Antarctica')
    .map((f) => ({ ...f, geometry: unwrapGeometry(f.geometry) })),
};
const LAND_STYLE = { color: '#b9b2a3', weight: 0.8, fillColor: '#fffdf8', fillOpacity: 1 };
const ATTR = 'Country outlines: <a href="https://www.naturalearthdata.com/">Natural Earth</a>';

const ROUNDS = 5;
const EUROPE = new Set(['shl', 'liiga', 'nl', 'del', 'elh', 'icehl', 'eihl', 'magnus', 'denmark', 'norway', 'slovakia', 'poland']);

const MODES = {
  nhl: { label: 'NHL', note: '32 clubs, North America', pool: (t) => t.league === 'nhl', center: [43, -96], zoom: 3, scale: 700 },
  europe: { label: 'Europe', note: '12 leagues, from Belfast to Ko\u0161ice', pool: (t) => EUROPE.has(t.league), center: [54, 12], zoom: 3, scale: 300 },
  world: { label: 'World', note: 'Anything goes, Kushiro to Perth', pool: () => true, center: [35, 20], zoom: 2, scale: 1100 },
};

// Score drops off with distance. A perfect pin is 1000; the scale is the distance that costs you about 63%.
const scoreFor = (km, scale) => Math.round(1000 * Math.exp(-km / scale));

function pickRounds(mode) {
  const pool = TEAMS.filter(MODES[mode].pool);
  const out = [];
  const usedCities = new Set();
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  for (const t of shuffled) {
    if (usedCities.has(t.city)) continue;
    usedCities.add(t.city);
    out.push(t);
    if (out.length === ROUNDS) break;
  }
  return out;
}

function ClickToGuess({ enabled, onGuess }) {
  useMapEvents({
    click(e) {
      if (enabled) onGuess({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

function Framer({ guess, answer, revealed, mode }) {
  const map = useMap();
  useEffect(() => {
    if (revealed && guess && answer) {
      map.flyToBounds(
        [
          [guess.lat, guess.lng],
          [answer.lat, answer.lng],
        ],
        { padding: [60, 60], maxZoom: 7, duration: 0.8 },
      );
    }
  }, [revealed, guess, answer, map]);
  useEffect(() => {
    if (!revealed) map.flyTo(MODES[mode].center, MODES[mode].zoom, { duration: 0.6 });
  }, [revealed, mode, map]);
  return null;
}

export default function PlayPage() {
  const [mode, setMode] = useState(null);
  const [rounds, setRounds] = useState([]);
  const [i, setI] = useState(0);
  const [guess, setGuess] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [results, setResults] = useState([]);
  const [best, setBest] = useState(() => readJson('pucktales.best', {}));
  const [shared, setShared] = useState(false);

  const team = rounds[i];
  const done = mode && results.length === ROUNDS;
  const total = results.reduce((s, r) => s + r.points, 0);

  const start = (m) => {
    setMode(m);
    setRounds(pickRounds(m));
    setI(0);
    setGuess(null);
    setRevealed(false);
    setResults([]);
    setShared(false);
  };

  const lockIn = () => {
    if (!guess || !team) return;
    const km = distanceKm(guess, team);
    setResults((r) => [...r, { team, km, points: scoreFor(km, MODES[mode].scale) }]);
    setRevealed(true);
  };

  const next = () => {
    setI((n) => n + 1);
    setGuess(null);
    setRevealed(false);
  };

  useEffect(() => {
    if (!done) return;
    if (!best[mode] || total > best[mode]) {
      const nb = { ...best, [mode]: total };
      setBest(nb);
      writeJson('pucktales.best', nb);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const shareText = useMemo(() => {
    if (!done) return '';
    const marks = results.map((r) => (r.points >= 800 ? '🟥' : r.points >= 400 ? '🟨' : '⬜')).join('');
    return `PuckTales Home Ice (${MODES[mode].label}): ${total} / ${ROUNDS * 1000}\n${marks}`;
  }, [done, results, mode, total]);

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ text: `${shareText}\n${window.location.origin}/play` });
      else {
        await navigator.clipboard.writeText(`${shareText}\n${window.location.origin}/play`);
        setShared(true);
      }
    } catch {
      /* user closed the share sheet */
    }
  };

  const last = results[results.length - 1];
  const center = mode ? MODES[mode].center : [40, 0];

  return (
    <div className="play">
      <MapContainer className="play__map" center={center} zoom={mode ? MODES[mode].zoom : 2} minZoom={2} maxZoom={8} maxBounds={[[-75, -200], [85, 200]]} zoomControl={false} preferCanvas>
        <GeoJSON data={COUNTRIES} style={LAND_STYLE} interactive={false} attribution={ATTR} />
        {mode && !done && <ClickToGuess enabled={!revealed} onGuess={setGuess} />}
        {mode && <Framer guess={guess} answer={team} revealed={revealed} mode={mode} />}
        {guess && !done && (
          <CircleMarker center={[guess.lat, guess.lng]} radius={9} pathOptions={{ color: '#fffdf8', weight: 3, fillColor: '#1f4e9e', fillOpacity: 1 }} />
        )}
        {revealed && team && (
          <>
            <Polyline positions={[[guess.lat, guess.lng], [team.lat, team.lng]]} pathOptions={{ color: '#121417', weight: 2, dashArray: '6 6' }} />
            <CircleMarker center={[team.lat, team.lng]} radius={11} pathOptions={{ color: '#fffdf8', weight: 3, fillColor: '#d2232a', fillOpacity: 1 }} />
          </>
        )}
      </MapContainer>

      {!mode && (
        <div className="play__card play__card--intro">
          <span className="tape tape--red">Home Ice</span>
          <h1 className="play__title">Where do they play?</h1>
          <p>We name a club. You tap the map where you think its home rink is. No city names on the map, no help. Five rounds, up to 1000 points each.</p>
          <div className="play__modes">
            {Object.entries(MODES).map(([id, m]) => (
              <button key={id} className="play__mode" onClick={() => start(id)}>
                <span className="play__mode-name">{m.label}</span>
                <span className="play__mode-note">{m.note}</span>
                {best[id] != null && <span className="play__mode-best">Best {best[id]}</span>}
              </button>
            ))}
          </div>
        </div>
      )}

      {mode && !done && team && (
        <div className="play__card">
          <div className="play__progress" aria-label={`Round ${i + 1} of ${ROUNDS}`}>
            {Array.from({ length: ROUNDS }, (_, n) => (
              <span key={n} className={n < results.length ? 'is-done' : n === i ? 'is-now' : ''} />
            ))}
            <span className="play__score num">{total}</span>
          </div>
          {!revealed ? (
            <>
              <p className="play__ask">Where does this club play?</p>
              <h2 className="play__team">{team.name}</h2>
              <p className="play__league">
                <span className="chip__dot" style={{ background: LEAGUE_BY_ID[team.league].color }} />
                {LEAGUE_BY_ID[team.league].name}
              </p>
              <button className="btn btn--red play__go" disabled={!guess} onClick={lockIn}>
                {guess ? 'Lock it in' : 'Tap the map to guess'}
              </button>
            </>
          ) : (
            <>
              <p className="play__ask">
                {team.name} play in <strong>{team.city}</strong>, {team.country}.
              </p>
              <div className="play__result">
                <div>
                  <span className="num">{fmtKm(last.km)}</span>
                  <small>off</small>
                </div>
                <div>
                  <span className="num">+{last.points}</span>
                  <small>points</small>
                </div>
              </div>
              <p className="play__quip">{quip(last.km)}</p>
              <button className="btn play__go" onClick={next}>
                {i + 1 < ROUNDS ? 'Next club' : 'See the final score'}
              </button>
            </>
          )}
        </div>
      )}

      {done && (
        <div className="play__card play__card--end">
          <span className="tape tape--ink">Final horn</span>
          <h2 className="play__title">
            <span className="num">{total}</span> <small>/ {ROUNDS * 1000}</small>
          </h2>
          <p>{verdict(total)}{best[mode] === total ? ' That\u2019s your best yet.' : ''}</p>
          <ol className="play__recap">
            {results.map((r) => (
              <li key={r.team.id}>
                <span>{r.team.name}</span>
                <span className="num">{r.points}</span>
              </li>
            ))}
          </ol>
          <div className="play__end-actions">
            <button className="btn btn--red" onClick={() => start(mode)}>
              Again
            </button>
            <button className="btn btn--ghost" onClick={share}>
              {shared ? 'Copied' : 'Share score'}
            </button>
            <button className="btn btn--ghost" onClick={() => setMode(null)}>
              Change mode
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function quip(km) {
  if (km < 25) return 'Bang on. You\u2019ve been to a game there, haven\u2019t you?';
  if (km < 150) return 'Close enough to hear the goal horn.';
  if (km < 500) return 'Right region, wrong rink.';
  if (km < 1500) return 'That\u2019s an away trip.';
  return 'That pin needs a passport.';
}

function verdict(total) {
  if (total >= 4500) return 'Hall of Fame map reading.';
  if (total >= 3500) return 'First-line stuff.';
  if (total >= 2000) return 'Solid. A depth player with upside.';
  if (total >= 1000) return 'Send it down to the farm team for some practice.';
  return 'Rough night. Even the Zamboni driver would have done better, and they only drive in circles.';
}
