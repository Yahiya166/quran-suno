import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import compression from 'compression';
import express from 'express';
import mongoose from 'mongoose';
import { LISTEN_OPTIONS, MONGODB_URI } from './config.js';
import { getSurah, getTranslation, hidayat, practice, siparahs, surahs } from './quran.js';

mongoose
  .connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.warn(`MongoDB unavailable, using memory only: ${err.message}`));

// Vercel runs this default export directly; index.js starts it everywhere else.
const app = express();
export default app;

app.disable('x-powered-by');
app.use(compression());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, database: mongoose.connection.readyState === 1 });
});

app.get('/api/library', (_req, res) => {
  res.json({ surahs, siparahs, hidayat, practice, ...LISTEN_OPTIONS });
});

app.param('number', (req, res, next, value) => {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1 || number > 114) {
    return res.status(404).json({ error: 'Surah number must be between 1 and 114' });
  }
  req.surahNumber = number;
  next();
});

app.get('/api/surahs/:number', async (req, res) => {
  res.set('Cache-Control', 'public, max-age=86400');
  res.json(await getSurah(req.surahNumber));
});

app.get('/api/surahs/:number/translations/:code', async (req, res) => {
  const { code } = req.params;
  if (!Object.hasOwn(LISTEN_OPTIONS.translations, code)) {
    return res.status(404).json({ error: 'Translation not available' });
  }
  res.set('Cache-Control', 'public, max-age=86400');
  res.json(await getTranslation(req.surahNumber, code));
});

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

// In production the same server also serves the built React app.
const dist = fileURLToPath(new URL('../../client/dist', import.meta.url));
if (existsSync(dist)) {
  app.use(express.static(dist, { redirect: false }));
  // Pages made by client/seo.js have their own HTML; any other address gets the home page's.
  app.get('/{*path}', (req, res) => {
    res.sendFile(`${req.path}/index.html`, { root: dist }, (err) => {
      if (err && !res.headersSent) res.sendFile('index.html', { root: dist });
    });
  });
}

app.use((err, _req, res, _next) => {
  console.error(err);
  res.set('Cache-Control', 'no-store');
  res.status(502).json({ error: 'Could not load this right now' });
});
