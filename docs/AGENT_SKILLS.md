# Guide for AI Agents

How to work on Suno Quran. Read [RULES.md](RULES.md) first, then [ARCHITECTURE.md](ARCHITECTURE.md). Step-by-step recipes are in [FEATURE_DEVELOPMENT.md](FEATURE_DEVELOPMENT.md).

## What to know

- **Server**: Node 22+, Express 5, Mongoose. ES modules, no TypeScript.
- **Client**: React 19, React Router, Tailwind CSS 4, Vite.
- **Tests**: Node's built-in runner (`node --test`).
- **Playback** is in `PlayerContext.jsx`. Audio events outlive renders, so they read settings from `settingsRef`, not from render-time values.
- **App language and translation language are separate settings.** The translation is Urdu until the listener picks another, whatever the app language is.

## Commands

| Task | Command |
| :--- | :--- |
| Start MongoDB | `docker compose up -d` |
| Run server and client | `npm run dev` |
| Run all tests | `npm test` |
| Build the client | `npm run build` |
| Save all text in MongoDB | `npm run seed` |
| Check the server | `curl localhost:5000/api/health` |

## Checking your work

- Run the tests and the build.
- For interface changes, open the page in English and in Urdu.
- For playback changes, try all three listening modes, and change the reciter and translation while a verse is playing.
- For a new reciter or translation, check that its audio files exist for ayahs across the whole Quran.

## Working with the user

- Reply in the user's language: English, Urdu or Roman Urdu.
- Ask before choosing between translations or making any other religious judgement.
- Ask before deleting stored data, including the MongoDB volume.
