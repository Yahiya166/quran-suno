import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LISTEN_OPTIONS } from '../src/config.js';
import { splitBismillah, surahs } from '../src/quran.js';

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
