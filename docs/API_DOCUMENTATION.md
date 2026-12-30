# API

All endpoints are `GET` and return JSON. In development the server runs at `http://localhost:5000`.

## `/api/health`

`{ "ok": true, "database": true }`. `database` is `false` when MongoDB is not connected; the app still works.

## `/api/library`

Everything needed to start the app:

- `surahs`: `number`, `arabicName`, `name`, `meaning`, `ayahCount`, `revelation`
- `siparahs`: keyed by country (`pakistan`, `saudi`), each a list of `number`, and the `surah` and `ayah` where it starts
- `hidayat`: verses of guidance, each a `surah` and `ayah`
- `practice`: words for My Quran Journey, grouped by reading rule, each a `text` and the `verse` (position in the whole Quran) it is from
- `audioBase`: start of every audio address
- `reciters`: `id`, `bitrate`, `name`, `nameUr`
- `translations`: keyed by language code, each with `label`, `id`, `bitrate`, `text`, `by` and sometimes `voice`

Audio address: `{audioBase}/{bitrate}/{id}/{ayah number}.mp3`

## `/api/surahs/:number`

One surah, 1 to 114: the surah fields above plus `ayahs`. Each ayah has:

- `number`: its position in the whole Quran, used for audio
- `n`: its position in the surah, or `0` for the opening Bismillah
- `arabic`: the text

## `/api/surahs/:number/translations/:code`

An array of translated texts, in the same order as the surah's `ayahs`, including the opening Bismillah.
Codes: `ur`, `en`, `fr`, `tr`, `fa`, `ru`, `zh`, `uz`.

## Caching and errors

Surahs and translations may be cached for one day. Errors look like `{ "error": "message" }`:

- `404`: unknown surah, translation or endpoint
- `502`: the text could not be loaded
