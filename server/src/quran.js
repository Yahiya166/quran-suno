import { readFileSync } from 'node:fs';
import mongoose from 'mongoose';
import { ARABIC_TEXT, LISTEN_OPTIONS, TEXT_API } from './config.js';
import { SurahText } from './SurahText.js';

const readData = (file) => JSON.parse(readFileSync(new URL(`../data/${file}`, import.meta.url)));
export const surahs = readData('surahs.json');
export const siparahs = readData('siparahs.json');
export const hidayat = readData('hidayat.json');
export const practice = readData('practice.json');

const cache = new Map();
const dbReady = () => mongoose.connection.readyState === 1;

// The API refuses more than 12 requests a second, and one siparah can need over 70.
const REQUEST_GAP_MS = 125;
let nextRequestAt = 0;
function waitForTurn() {
  const now = Date.now();
  const startAt = Math.max(now, nextRequestAt);
  nextRequestAt = startAt + REQUEST_GAP_MS;
  return new Promise((resolve) => setTimeout(resolve, startAt - now));
}

export async function fetchUpstream(path, canRetry = true) {
  await waitForTurn();
  const res = await fetch(`${TEXT_API}${path}`, { signal: AbortSignal.timeout(60_000) }).catch((err) => {
    if (!canRetry) throw err;
  });
  if (canRetry && (!res || res.status === 429)) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return fetchUpstream(path, false);
  }
  if (!res.ok) throw new Error(`Quran text API answered ${res.status} for ${path}`);
  return (await res.json()).data;
}

const toAyahs = (ayahs) => ayahs.map(({ number, text }) => ({ number, text: text.replace(/^\uFEFF/, '').trim() }));

export async function saveText(surah, edition, rawAyahs) {
  const ayahs = toAyahs(rawAyahs);
  if (ayahs.length !== surahs[surah - 1].ayahCount) {
    throw new Error(`Surah ${surah} (${edition}) arrived incomplete`);
  }
  if (dbReady()) await SurahText.updateOne({ surah, edition }, { ayahs }, { upsert: true });
  return ayahs;
}

// Memory first, then MongoDB, then the public API (saving the result for next time).
async function loadText(surah, edition) {
  const stored = dbReady() ? await SurahText.findOne({ surah, edition }).lean() : null;
  return stored?.ayahs ?? saveText(surah, edition, (await fetchUpstream(`/surah/${surah}/${edition}`)).ayahs);
}

// Requests for the same text share one lookup; a failed one can be tried again.
function getText(surah, edition) {
  const key = `${surah}:${edition}`;
  if (!cache.has(key)) {
    const text = loadText(surah, edition);
    text.catch(() => cache.delete(key));
    cache.set(key, text);
  }
  return cache.get(key);
}

const bareLetters = (s) => s.normalize('NFD').replace(/[^\u0621-\u064A\u0671]/g, '').replace(/ٱ/g, 'ا');
const BISMILLAH = 'بسماللهالرحمنالرحيم';

// The source joins the opening Bismillah onto ayah 1. It is not part of that ayah
// (except in Al-Fatiha), so it is split off and shown and played separately.
export function splitBismillah(surah, text) {
  if (surah === 1 || surah === 9) return { bismillah: null, text };
  const words = text.split(/\s+/);
  if (bareLetters(words.slice(0, 4).join('')) !== BISMILLAH) return { bismillah: null, text };
  return { bismillah: words.slice(0, 4).join(' '), text: words.slice(4).join(' ') };
}

export async function getSurah(number) {
  const [arabic, fatiha] = await Promise.all([getText(number, ARABIC_TEXT), getText(1, ARABIC_TEXT)]);
  const first = splitBismillah(number, arabic[0].text);
  const ayahs = arabic.map((a, i) => ({ number: a.number, n: i + 1, arabic: i === 0 ? first.text : a.text }));
  if (first.bismillah) ayahs.unshift({ number: fatiha[0].number, n: 0, arabic: fatiha[0].text });
  return { ...surahs[number - 1], ayahs };
}

// One text per entry of getSurah(number).ayahs, including the opening Bismillah.
export async function getTranslation(number, code) {
  const edition = LISTEN_OPTIONS.translations[code].text;
  const [{ ayahs }, own, fatiha] = await Promise.all([getSurah(number), getText(number, edition), getText(1, edition)]);
  return ayahs.map(({ n }) => (n === 0 ? fatiha[0].text : own[n - 1].text));
}
