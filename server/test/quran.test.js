import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LISTEN_OPTIONS } from '../src/config.js';
import { hidayat, practice, siparahs, splitBismillah, surahs } from '../src/quran.js';

test('library has 114 surahs and 6236 ayahs', () => {
  assert.equal(surahs.length, 114);
  assert.equal(surahs.reduce((sum, s) => sum + s.ayahCount, 0), 6236);
});

test('Bismillah is separated from ayah 1', () => {
  const r = splitBismillah(112, 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ قُلْ هُوَ ٱللَّهُ أَحَدٌ');
  assert.equal(r.text, 'قُلْ هُوَ ٱللَّهُ أَحَدٌ');
  assert.ok(r.bismillah);
});

test('Al-Fatiha and At-Tawba are left untouched', () => {
  const text = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
  assert.deepEqual(splitBismillah(1, text), { bismillah: null, text });
  assert.deepEqual(splitBismillah(9, 'بَرَآءَةٌ مِّنَ ٱللَّهِ'), { bismillah: null, text: 'بَرَآءَةٌ مِّنَ ٱللَّهِ' });
});

test('every translation has a recording and a text in its own language', () => {
  for (const [code, t] of Object.entries(LISTEN_OPTIONS.translations)) {
    assert.ok(t.id.startsWith(`${code}.`) && t.text.startsWith(`${code}.`), code);
    assert.ok(t.label && t.by && t.bitrate, code);
  }
});

const exists = ({ surah, ayah }) => ayah >= 1 && ayah <= surahs[surah - 1]?.ayahCount;

for (const [country, list] of Object.entries(siparahs)) {
  test(`30 siparahs start at real ayahs, in order (${country})`, () => {
    assert.deepEqual(list.map((s) => s.number), Array.from({ length: 30 }, (_, i) => i + 1));
    assert.ok(list.every(exists));
    const order = list.map((s) => s.surah * 1000 + s.ayah);
    assert.deepEqual(order, order.toSorted((a, b) => a - b));
  });
}

test('Pakistani and Saudi copies start seven siparahs at different ayahs', () => {
  const differing = siparahs.pakistan.filter((s, i) => s.surah !== siparahs.saudi[i].surah || s.ayah !== siparahs.saudi[i].ayah);
  assert.deepEqual(differing.map((s) => `${s.number}=${s.surah}:${s.ayah}`), [
    '4=3:92', '7=5:83', '11=9:94', '14=15:2', '20=27:60', '21=29:45', '23=36:22',
  ]);
});

test('every hidayat is a real ayah, listed once', () => {
  for (const h of hidayat) assert.ok(exists(h), `${h.surah}:${h.ayah}`);
  assert.equal(new Set(hidayat.map((h) => `${h.surah}:${h.ayah}`)).size, hidayat.length);
});

test('every practice word has the number of the ayah it is from', () => {
  const words = (value) => (value.text ? [value] : Object.values(value).flatMap(words));
  const all = words(practice);
  assert.ok(all.length > 100);
  for (const { text, verse } of all) assert.ok(text.trim() && verse >= 1 && verse <= 6236, text);
});
