# Adding Features

1. Create a branch: `git checkout -b feature/<name>`
2. Make the change, following [RULES.md](RULES.md).
3. Add or update tests, then run `npm test` and `npm run build`.
4. Check it in the browser, in English and in Urdu.
5. Update `CHANGELOG.md` and any document the change affects.
6. Open a pull request.

## Add a translation language

1. Find a verse-by-verse recording and its matching text in the [edition list](https://api.alquran.cloud/v1/edition).
2. Check that the audio exists at your chosen bitrate, for ayahs across the whole Quran (1 to 6236).
3. Add it to `translations` in `server/src/config.js`: `label`, `id` (recording), `bitrate`, `text` (edition), `by` (translator) and, if known, `voice` (reader).
4. If the script reads right to left or needs its own font, add it to `SCRIPTS` in `client/src/lib/scripts.js`.
5. Listen to some verses to confirm the recording matches the text.
6. Update the table in `PROJECT_KNOWLEDGE.md`.

The language then appears in the menu. Its text is saved on first use, or all at once with `npm run seed`.

## Add a reciter

Add `id`, `bitrate`, `name` and `nameUr` to `reciters` in `server/src/config.js`, after checking the audio as above.

## Add a hidayat

Add its `surah` and `ayah` to `server/data/hidayat.json`. Choose verses whose translation makes sense without the verses around them, and have the choice confirmed by the project owner.

## Add or change wording

Edit both `en` and `ur` in `client/src/lib/strings.js`, using the same key.

## Add an endpoint

Add the route in `server/src/app.js` above the `/api` 404 handler, validate its parameters, and describe it in `API_DOCUMENTATION.md`.
