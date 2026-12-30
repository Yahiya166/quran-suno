# Suno Quran

Listen to the Quran in Arabic, with or without a spoken translation in Urdu, English, French, Turkish, Persian, Russian, Chinese or Uzbek.

## Run it

Needs Node 22+ and Docker (or any MongoDB).

```bash
npm install
docker compose up -d   # starts MongoDB
npm run seed           # once: saves the full text and all translations in MongoDB
npm run dev            # open http://localhost:5173
```

Without MongoDB the app still runs: text is fetched from the API and kept in memory.

To use another database or port, copy `server/.env.example` to `server/.env`.

Production: `npm run build && npm start`, then open http://localhost:5000.
Tests: `npm test`.

## Deploy on Vercel

`vercel.json` deploys two services on one domain: `client` for pages and `server` for `/api`.
The site address for search engines (sitemap, canonical links, link previews) is Vercel's production domain. To use another, set `SITE_URL`, such as `https://example.com`, before building.
Set `MONGODB_URI` in the Vercel project settings to a hosted MongoDB. Without it, text is fetched from the API and kept in memory only.
To try both services locally: `npx vercel dev --local`.

## Where things are

- `server/src/config.js`: reciters, translations and data sources
- `client/src/context/PlayerContext.jsx`: playback
- `client/src/lib/strings.js`: all English and Urdu wording

Text comes from [Al Quran Cloud](https://alquran.cloud/api). Audio streams from its CDN, so listening needs internet.
