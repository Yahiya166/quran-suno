# Architecture

An npm workspace with two packages: `server` (Express API) and `client` (React app).

```mermaid
flowchart LR
  Browser[React app] -->|/api| Server[Express server]
  Server --> Memory[Memory cache]
  Server --> Mongo[(MongoDB)]
  Server -->|text not stored yet| Text[Al Quran Cloud API]
  Browser -->|MP3 per ayah| CDN[Islamic Network CDN]
```

## Server

| File | Role |
| :--- | :--- |
| `src/index.js` | Starts listening, except on Vercel |
| `src/app.js` | MongoDB connection, routes, error handling, and the built client in production |
| `src/config.js` | Environment, reciters, translations, data sources |
| `src/quran.js` | Loads surah text and translations |
| `src/SurahText.js` | MongoDB model: one document per surah per edition |
| `src/seed.js` | Downloads every edition into MongoDB |
| `data/surahs.json` | Names, meanings and ayah counts of the 114 surahs |
| `data/siparahs.json` | Where each of the 30 siparahs starts, by country |
| `data/hidayat.json` | The verses Hidayat picks from |
| `data/practice.json` | Words My Quran Journey asks about, by reading rule |

Text is looked up in memory, then MongoDB, then the public API. Text fetched from the API is saved for next time. Without MongoDB it is kept in memory only. The API refuses more than 12 requests a second, so requests to it are spaced out and a refused or failed one is tried once more.

The source joins the opening Bismillah to ayah 1. `splitBismillah` separates it into an entry with `n: 0`, except in Al-Fatiha (where it is ayah 1) and At-Tawba (which has none).

## Client

| File | Role |
| :--- | :--- |
| `seo.js` | Build step: page titles, descriptions, link previews, sitemap, `robots.txt` |
| `src/App.jsx` | Loads the library, then sets up providers and routes |
| `src/context/SettingsContext.jsx` | App language, listening mode, translation, reciter, surah or siparah list, siparah division |
| `src/context/PlayerContext.jsx` | Playback, saved places, preloading and lock screen controls |
| `src/pages/` | Home, surah, siparah, Hidayat and journey pages |
| `src/components/` | Header, player bar, listening options, cards, verses |
| `src/lib/` | API calls, surah search, siparah and verse positions, local storage, wording |

- **Playback**: each ayah plays its Arabic, its translation, or both, depending on the mode. The next file is preloaded, and playback runs on into the next surah.
- **Audio address**: `{audioBase}/{bitrate}/{recording id}/{global ayah number}.mp3`
- **Translations** load separately from the Arabic, so changing language keeps the page in place.
- **What is playing**: a track belongs to a surah, a siparah (`siparah` is set) or Hidayat (`hidayat` is set). Playback in a siparah runs on into the next siparah. A hidayat always plays Arabic then translation, then stops, and does not change any saved place.
- **Saved places**: surahs and siparahs each keep their own, so listening to one does not move the other. A place is removed when its surah or siparah finishes.
- **My Quran Journey**: `src/lib/quiz.js` makes the questions: three levels, each with five skills asked twice. Words come from `practice` in the library; only the listening questions load surah text. Audio plays with `useClip`, not the main player, whose bar would give the answer away.
- **Saved in the browser** (`localStorage`): `settings`, `journey` (best score of each level), `lastHeard` (for the main button) and `progress` (the place in each surah and siparah).

## Search engines and link previews

The build writes one HTML file per page (home, Hidayat, My Quran Journey, 114 surahs, 30 siparahs), each with its own head tags, because chat apps and some crawlers do not run JavaScript. The wording is `meta` in `src/lib/strings.js`; `usePageMeta` applies it again as the listener moves between pages. Full addresses come from `SITE_URL`, or Vercel's production domain. Without either, the build warns and leaves out the sitemap, canonical links and preview image.

## Development and production

In development, Vite serves the client on port 5173 and passes `/api` to port 5000. With `npm start`, the Express server also serves `client/dist`.

On Vercel, `vercel.json` defines two services. Requests under `/api` go to `server`, which runs `src/app.js` as a function. Everything else goes to `client`, where page addresses fall back to `index.html`. The browser calls the API, not the client service, so no service binding is needed.

[context/codebase-graph.json](context/codebase-graph.json) lists the source files and what each one imports.
