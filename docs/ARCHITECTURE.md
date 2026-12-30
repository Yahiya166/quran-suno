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

Text is looked up in memory, then MongoDB, then the public API. Text fetched from the API is saved for next time. Without MongoDB it is kept in memory only.

The source joins the opening Bismillah to ayah 1. `splitBismillah` separates it into an entry with `n: 0`, except in Al-Fatiha (where it is ayah 1) and At-Tawba (which has none).

## Client

| File | Role |
| :--- | :--- |
| `src/App.jsx` | Loads the library, then sets up providers and routes |
| `src/context/SettingsContext.jsx` | App language, listening mode, translation, reciter |
| `src/context/PlayerContext.jsx` | Playback, preloading and lock screen controls |
| `src/pages/` | Home and surah pages |
| `src/components/` | Header, player bar, listening options, cards |
| `src/lib/` | API calls, surah search, local storage, wording |

- **Playback**: each ayah plays its Arabic, its translation, or both, depending on the mode. The next file is preloaded, and playback runs on into the next surah.
- **Audio address**: `{audioBase}/{bitrate}/{recording id}/{global ayah number}.mp3`
- **Translations** load separately from the Arabic, so changing language keeps the page in place.
- **Saved in the browser** (`localStorage`): `settings` and `lastHeard`.

## Development and production

In development, Vite serves the client on port 5173 and passes `/api` to port 5000. With `npm start`, the Express server also serves `client/dist`.

On Vercel, `vercel.json` defines two services. Requests under `/api` go to `server`, which runs `src/app.js` as a function. Everything else goes to `client`, where page addresses fall back to `index.html`. The browser calls the API, not the client service, so no service binding is needed.

[context/codebase-graph.json](context/codebase-graph.json) lists the source files and what each one imports.
