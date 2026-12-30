# Project Rules

Rules for everyone, including AI agents, working on Suno Quran. `.agent-rules` and `docs/RULES.md` hold the same text: change both together.

## 1. Git

- Never commit or push directly to `master` or `main`. Work on `feature/<name>` or `bugfix/<name>` and merge through a pull request, after `npm test` and `npm run build` pass.
- Write commit messages as `<type>(<optional-scope>): <clear, imperative description>`. Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`.

## 2. Where code goes

```
client/src/
├── components/   # Reusable UI pieces
├── context/      # Settings and playback state
├── lib/          # API calls, search, storage, wording
└── pages/        # One file per page
client/test/      # Client tests
server/src/       # Express app, config, text loading, seed script
server/data/      # surahs.json, the surah list
server/test/      # Server tests
docs/             # Documentation only
```

- Reciters, translations and data sources are defined only in `server/src/config.js`. The client gets them from `/api/library`; do not repeat the list there.
- All interface wording lives in `client/src/lib/strings.js`, in both English and Urdu. Never add one without the other.
- `client/dist/` is build output. Never edit it by hand.

## 3. Quran text and audio

- Never edit, shorten, generate or machine-translate Quran text or its translations. Show them as the source provides them. The only change made is separating the opening Bismillah from ayah 1.
- Offer a translation only if it has both a verse-by-verse recording and its written text.
- Credit the translator, and the reader where known.
- Surah text must be checked for completeness before it is saved (`saveText` does this).

## 4. Server

- Validate every route parameter before using it, and answer unknown values with 404.
- Send errors as `{ "error": "message" }`. Do not expose internal error details.
- Express 5 passes rejected async handlers to the error middleware in `app.js`, so handlers need no wrapper.
- The app must keep working without MongoDB.

## 5. Client

- Interface must work in both English (left to right) and Urdu (right to left).
- Set `lang` and `dir` on text whose language differs from the interface.
- Controls need an accessible name and must work by keyboard.
- Show a message and a retry button when loading fails.

## 6. Secrets

- Never commit `.env` or any credentials.
- Add new environment variables to `server/.env.example` with safe sample values, and mention them in `README.md`.

## 7. When something changes

1. Add or update tests, then run `npm test` and `npm run build`.
2. Add a line to `docs/CHANGELOG.md` under `[Unreleased]`.
3. Update `docs/API_DOCUMENTATION.md` if an endpoint changed, and any other document that is no longer true.
