// People spell surah names many ways (Yasin / Yaseen, Rehman / Rahmaan), so
// names are compared by their consonants after a direct match has been tried.
const latin = (s) => s.toLowerCase().replace(/[^a-z]/g, '');

const stripPrefix = (s) =>
  s
    .toLowerCase()
    .trim()
    .replace(/^(surah|surat|sura|soorah)\s+/, '')
    .replace(/^(al|an|ar|as|ash|at|ad|adh|az)[-\s]+/, '');

// Long and doubled letters written short: Dhuhaa -> duha, Imraan -> imran.
const loose = (s) =>
  latin(s).replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/dh/g, 'd').replace(/(.)\1+/g, '$1');

const skeleton = (s) =>
  latin(s)
    .replace(/th/g, 's')
    .replace(/dh|d/g, 'z')
    .replace(/(?!^)[aeiouw]/g, '')
    .replace(/(.)\1+/g, '$1')
    .replace(/(.)h$/, '$1');

export const plainArabic = (s) =>
  s
    .normalize('NFC')
    .replace(/[\u0610-\u061A\u0640\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/ٱ/g, 'ا')
    .replace(/^سورة\s+/, '');

const foldArabic = (s) =>
  plainArabic(s.trim().replace(/^(سورۃ|سورت|سورہ)\s+/, ''))
    .replace(/[أإآ]/g, 'ا')
    .replace(/[یىئ]/g, 'ي')
    .replace(/ک/g, 'ك')
    .replace(/[ہۃة]/g, 'ه')
    .replace(/\s/g, '');

export function searchSurahs(surahs, query) {
  const q = query.trim();
  if (!q) return surahs;
  if (/^\d+$/.test(q)) return surahs.filter((s) => String(s.number).startsWith(q));
  if (/[\u0600-\u06FF]/.test(q)) {
    const folded = foldArabic(q);
    return surahs.filter((s) => foldArabic(s.arabicName).includes(folded));
  }

  const name = latin(stripPrefix(q));
  if (!name) return [];
  const direct = surahs.filter(
    (s) => latin(stripPrefix(s.name)).includes(name) || latin(s.meaning).includes(latin(q)),
  );
  if (direct.length) return direct;
  const close = surahs.filter((s) => loose(stripPrefix(s.name)).includes(loose(name)));
  if (close.length) return close;
  const bones = skeleton(name);
  if (bones.length < 2) return [];
  return surahs.filter((s) => skeleton(stripPrefix(s.name)).startsWith(bones));
}
