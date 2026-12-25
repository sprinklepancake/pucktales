// Tiny in-memory cache so we don't hit the NHL API on every page view.
const store = new Map();

export async function cached(key, ttlMs, loader) {
  const hit = store.get(key);
  const now = Date.now();
  if (hit && now - hit.at < ttlMs) return { data: hit.data, stale: false };
  try {
    const data = await loader();
    store.set(key, { data, at: now });
    return { data, stale: false };
  } catch (err) {
    // If the upstream API is down, serve the last good copy rather than nothing.
    if (hit) return { data: hit.data, stale: true };
    throw err;
  }
}
