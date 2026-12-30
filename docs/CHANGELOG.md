# Changelog

## [Unreleased]

- Added My Quran Journey (`/journey`): friendly Qaida-style questions in three levels (basic, advanced, hard), from letters and joining to tashdeed, noon saakin rules and stopping. Every answer is explained, missed questions come back once, and each level ends with a stage and a next step. The result is kept in the browser only.
- `/api/library` now includes `practice`, the words used by My Quran Journey.
- The server now tries a text request once more when the connection fails.
- Every surah, siparah and Hidayat page now has its own title, description and link preview, readable by search engines and chat apps. Added a sitemap, `robots.txt`, structured data and a preview image.
- Each surah and siparah now remembers where the listener stopped, and playing it again carries on from that verse. "Start from the beginning" starts over.
- Added a choice between browsing by surah or by siparah, saved in the browser, and a page for each siparah.
- Added a choice of siparah division: Pakistan and India (default) or Saudi Arabia.
- Added Hidayat (`/hidayat`): plays one verse of guidance, chosen at random, with its translation.
- `/api/library` now includes `siparahs` (by country) and `hidayat`.
- The server spaces out its requests to the text API, which refuses more than 12 a second.
- The translation is now Urdu by default, instead of following the app language.
- Added a translation language choice, separate from the app language: Urdu, English, French, Turkish, Persian, Russian, Chinese and Uzbek.
- Translations are now loaded from `/api/surahs/:number/translations/:code`; `/api/surahs/:number` no longer includes `en` and `ur`.
- Rewrote the project rules and documentation for Suno Quran; they previously described another project.
- Added Vercel deployment with `client` and `server` services. `server/src/app.js` now connects to MongoDB and has the app as its default export.
