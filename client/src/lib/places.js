// A place is { surah, index }, where index counts the entries of a surah's `ayahs`.
// Those start with the opening Bismillah, except in Al-Fatiha and At-Tawba.
const offset = (surah) => (surah === 1 || surah === 9 ? 1 : 0);

export const verseAt = ({ surah, index }) => index + offset(surah);
export const indexOf = (surah, verse) => verse - offset(surah);

// A siparah that opens a surah starts from its Bismillah.
export function siparahStart(siparahs, number) {
  const { surah, ayah } = siparahs[number - 1];
  return { surah, index: ayah === 1 ? 0 : indexOf(surah, ayah) };
}

const isBefore = (a, b) => a.surah < b.surah || (a.surah === b.surah && a.index < b.index);

export const siparahAt = (siparahs, place) =>
  siparahs.findLast(({ number }) => !isBefore(place, siparahStart(siparahs, number))).number;

// The division can change after a place was saved, leaving it in another siparah.
export function savedInSiparah(siparahs, progress, number) {
  const saved = progress[`siparah:${number}`];
  return saved && siparahAt(siparahs, saved) === number ? saved : undefined;
}

// The part of each surah that a siparah covers: { surah, from, to }, both ends included.
export function siparahSections(siparahs, surahs, number) {
  const start = siparahStart(siparahs, number);
  const end = number < siparahs.length ? siparahStart(siparahs, number + 1) : { surah: surahs.length + 1, index: 0 };
  return surahs
    .filter((s) => s.number >= start.surah && (s.number < end.surah || (s.number === end.surah && end.index > 0)))
    .map((s) => ({
      surah: s.number,
      from: s.number === start.surah ? start.index : 0,
      to: s.number === end.surah ? end.index - 1 : indexOf(s.number, s.ayahCount),
    }));
}

export function pickAnother(list, current) {
  const others = list.filter((item) => item !== current);
  return others[Math.floor(Math.random() * others.length)];
}
