# Changelog

## [Unreleased]

- Added a translation language choice, separate from the app language: Urdu, English, French, Turkish, Persian, Russian, Chinese and Uzbek.
- Translations are now loaded from `/api/surahs/:number/translations/:code`; `/api/surahs/:number` no longer includes `en` and `ur`.
- Rewrote the project rules and documentation for Suno Quran; they previously described another project.
- Added Vercel deployment with `client` and `server` services. `server/src/app.js` now connects to MongoDB and has the app as its default export.
