import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cached } from './lib/cache.js';
import { fetchStandings, fetchScores } from './lib/nhl.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.disable('x-powered-by');

const MIN = 60 * 1000;

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.get('/api/nhl/standings', async (_req, res) => {
  try {
    const { data, stale } = await cached('standings', 15 * MIN, fetchStandings);
    res.set('Cache-Control', 'public, max-age=300').json({ ...data, stale });
  } catch (err) {
    console.error(err.message);
    res.status(502).json({ error: 'Standings are unavailable right now.' });
  }
});

app.get('/api/nhl/scores', async (_req, res) => {
  try {
    const { data, stale } = await cached('scores', 1 * MIN, fetchScores);
    res.set('Cache-Control', 'public, max-age=30').json({ ...data, stale });
  } catch (err) {
    console.error(err.message);
    res.status(502).json({ error: 'Scores are unavailable right now.' });
  }
});

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

// In production, serve the built React app from the same server.
const dist = path.resolve(__dirname, '../client/dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist, { maxAge: '7d', index: false }));
  app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`PuckTales API on http://localhost:${PORT}`));
