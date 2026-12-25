import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, useMap } from 'react-leaflet';
import { useSearchParams, Link } from 'react-router';
import 'leaflet/dist/leaflet.css';
import { TEAMS } from '../data/teams.js';
import { LEAGUES, LEAGUE_BY_ID } from '../data/leagues.js';
import { STORY_PLACES, EVENTS } from '../data/timeline.js';
import { useStandings, standingsByAbbrev } from '../lib/api.js';
import { Icon } from '../components/Icon.jsx';
import '../styles/map.css';

// OpenStreetMap's own tiles: free, no key. (CARTO started requiring a key for raster tiles in Sept 2026.)
const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

// Flies the map to whatever is selected, leaving room for the bottom sheet on phones.
function FlyTo({ target }) {
  const map = useMap();
  useEffect(() => {
    if (!target) return;
    const small = window.innerWidth < 900;
    const zoom = Math.max(map.getZoom(), 6);
    const pt = map.project([target.lat, target.lng], zoom);
    if (small) pt.y += map.getSize().y * 0.2;
    map.flyTo(map.unproject(pt, zoom), zoom, { duration: 0.8 });
  }, [target, map]);
  return null;
}

function Sheet({ item, onClose, live, cityMates, onPick }) {
  if (!item) return null;
  const league = item.kind === 'team' ? LEAGUE_BY_ID[item.league] : null;
  const stats = item.abbrev ? live[item.abbrev] : null;
  const events = item.kind === 'story' ? EVENTS.filter((e) => e.place === item.id) : [];

  return (
    <aside className="sheet" aria-live="polite">
      <button className="sheet__close" onClick={onClose} aria-label="Close">
        <Icon name="close" size={20} />
      </button>
      {item.kind === 'team' ? (
        <>
          <div className="sheet__league" style={{ '--c': league.color }}>
            <span className="chip__dot" style={{ background: league.color }} />
            {league.name}
          </div>
          <div className="sheet__title-row">
            {stats?.logo && <img className="sheet__logo" src={stats.logo} alt="" width="56" height="56" />}
            <h2 className="sheet__title">{item.name}</h2>
          </div>
          <p className="sheet__where">
            {item.city}, {item.country}
          </p>
          {stats && (
            <div className="sheet__stats" aria-label="Live NHL standing">
              <div>
                <span className="num">{stats.points}</span>
                <small>Points</small>
              </div>
              <div>
                <span className="num">
                  {stats.wins}-{stats.losses}-{stats.otLosses}
                </span>
                <small>W-L-OT</small>
              </div>
              <div>
                <span className="num">#{stats.divisionRank ?? '\u2013'}</span>
                <small>{stats.division || 'Division'}</small>
              </div>
              {stats.streak && (
                <div>
                  <span className="num">{stats.streak}</span>
                  <small>Streak</small>
                </div>
              )}
            </div>
          )}
          {item.league === 'nhl' && !stats && (
            <p className="sheet__hint">Live standings show here when the PuckTales server can reach the NHL API.</p>
          )}
          <p className="sheet__blurb">{league.blurb}</p>
          {cityMates.length > 0 && (
            <div className="sheet__mates">
              <span className="eyebrow">Also in {item.city}</span>
              <div className="chips">
                {cityMates.map((m) => (
                  <button key={m.id} className="chip" onClick={() => onPick(m)}>
                    <span className="chip__dot" style={{ background: LEAGUE_BY_ID[m.league].color }} />
                    {m.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="sheet__league">
            <span className="chip__dot" style={{ background: 'var(--red)' }} />
            Hockey history
          </div>
          <h2 className="sheet__title">{item.name}</h2>
          <p className="sheet__blurb">{item.text}</p>
          {events.map((e) => (
            <Link key={e.title} className="sheet__event" to={`/timeline#y${e.year}`}>
              <span className="num">{e.year}</span> {e.title}
              <Icon name="arrow" size={16} />
            </Link>
          ))}
        </>
      )}
    </aside>
  );
}

export default function MapPage() {
  const [params, setParams] = useSearchParams();
  const [layer, setLayer] = useState(params.get('story') ? 'stories' : 'clubs');
  const [active, setActive] = useState(() => new Set(LEAGUES.map((l) => l.id)));
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const searchRef = useRef(null);
  const { data: standings } = useStandings();
  const live = useMemo(() => standingsByAbbrev(standings), [standings]);

  // Deep link from the timeline: /map?story=detroit
  useEffect(() => {
    const id = params.get('story');
    if (!id) return;
    const place = STORY_PLACES.find((p) => p.id === id);
    if (place) setSelected({ ...place, kind: 'story' });
  }, [params]);

  const allOn = active.size === LEAGUES.length;
  const toggleLeague = (id) => {
    setActive((prev) => {
      // First tap while everything is on: show only that league. Feels right on a phone.
      if (prev.size === LEAGUES.length) return new Set([id]);
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next.size === 0 ? new Set(LEAGUES.map((l) => l.id)) : next;
    });
  };

  const visibleTeams = useMemo(() => TEAMS.filter((t) => active.has(t.league)), [active]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return TEAMS.filter(
      (t) => t.name.toLowerCase().includes(q) || t.city.toLowerCase().includes(q) || t.country.toLowerCase().includes(q),
    ).slice(0, 8);
  }, [query]);

  const pick = (team) => {
    setLayer('clubs');
    if (!active.has(team.league)) setActive((prev) => new Set([...prev, team.league]));
    setSelected({ ...team, kind: 'team' });
    setQuery('');
    searchRef.current?.blur();
  };

  const close = () => {
    setSelected(null);
    if (params.get('story')) setParams({}, { replace: true });
  };

  const cityMates = selected?.kind === 'team' ? TEAMS.filter((t) => t.city === selected.city && t.id !== selected.id) : [];

  const counts = useMemo(() => {
    const c = {};
    for (const t of TEAMS) c[t.league] = (c[t.league] || 0) + 1;
    return c;
  }, []);

  return (
    <div className="mapview">
      <div className="mapview__controls">
        <div className="seg" role="tablist" aria-label="Map layer">
          <button role="tab" aria-selected={layer === 'clubs'} onClick={() => setLayer('clubs')}>
            Clubs <span className="seg__count">{visibleTeams.length}</span>
          </button>
          <button role="tab" aria-selected={layer === 'stories'} onClick={() => setLayer('stories')}>
            Stories <span className="seg__count">{STORY_PLACES.length}</span>
          </button>
        </div>

        {layer === 'clubs' && (
          <>
            <div className="search">
              <Icon name="search" size={18} />
              <input
                ref={searchRef}
                type="search"
                inputMode="search"
                placeholder="Find a club or city"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Find a club or city"
              />
              {matches.length > 0 && (
                <ul className="search__results" role="listbox">
                  {matches.map((m) => (
                    <li key={m.id}>
                      <button onClick={() => pick(m)}>
                        <span className="chip__dot" style={{ background: LEAGUE_BY_ID[m.league].color }} />
                        <strong>{m.name}</strong>
                        <span>
                          {m.city} · {LEAGUE_BY_ID[m.league].short}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="chips" role="group" aria-label="Leagues">
              <button className="chip" aria-pressed={allOn} onClick={() => setActive(new Set(LEAGUES.map((l) => l.id)))}>
                All
              </button>
              {LEAGUES.map((l) => (
                <button key={l.id} className="chip" aria-pressed={!allOn && active.has(l.id)} onClick={() => toggleLeague(l.id)}>
                  <span className="chip__dot" style={{ background: l.color }} />
                  {l.short}
                  <span className="chip__n">{counts[l.id]}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      <MapContainer
        className="mapview__map"
        center={[48, -20]}
        zoom={3}
        minZoom={2}
        maxZoom={12}
        worldCopyJump
        preferCanvas
        zoomControl={false}
      >
        <TileLayer url={TILE_URL} attribution={TILE_ATTR} maxZoom={19} />
        {layer === 'clubs' &&
          visibleTeams.map((t) => {
            const isSel = selected?.kind === 'team' && selected.id === t.id;
            return (
              <CircleMarker
                key={t.id}
                center={[t.lat, t.lng]}
                radius={isSel ? 11 : t.league === 'nhl' ? 7 : 6}
                pathOptions={{
                  color: isSel ? '#121417' : '#fffdf8',
                  weight: isSel ? 3 : 1.5,
                  fillColor: LEAGUE_BY_ID[t.league].color,
                  fillOpacity: 0.95,
                }}
                eventHandlers={{ click: () => setSelected({ ...t, kind: 'team' }) }}
              />
            );
          })}
        {layer === 'stories' &&
          STORY_PLACES.map((p) => {
            const isSel = selected?.kind === 'story' && selected.id === p.id;
            return (
              <CircleMarker
                key={p.id}
                center={[p.lat, p.lng]}
                radius={isSel ? 14 : 10}
                pathOptions={{ color: '#d2232a', weight: 3, fillColor: '#fffdf8', fillOpacity: 1 }}
                eventHandlers={{ click: () => setSelected({ ...p, kind: 'story' }) }}
              />
            );
          })}
        <FlyTo target={selected} />
      </MapContainer>

      <Sheet item={selected} onClose={close} live={live} cityMates={cityMates} onPick={pick} />
    </div>
  );
}
