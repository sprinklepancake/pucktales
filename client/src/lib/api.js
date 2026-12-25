import { useEffect, useState } from 'react';

// Fetch JSON from our own server. Returns { data, error, loading }.
// Pages still work if the server isn't running: callers treat data as optional.
export function useApi(path, { refreshMs } = {}) {
  const [state, setState] = useState({ data: null, error: null, loading: true });

  useEffect(() => {
    let alive = true;
    let timer;
    const load = async () => {
      try {
        const res = await fetch(path, { headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (alive) setState({ data, error: null, loading: false });
      } catch (error) {
        if (alive) setState((s) => ({ data: s.data, error, loading: false }));
      }
      if (alive && refreshMs) timer = setTimeout(load, refreshMs);
    };
    load();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [path, refreshMs]);

  return state;
}

export const useStandings = () => useApi('/api/nhl/standings');
export const useScores = () => useApi('/api/nhl/scores', { refreshMs: 60_000 });

export function standingsByAbbrev(data) {
  const out = {};
  for (const t of data?.teams || []) out[t.abbrev] = t;
  return out;
}
