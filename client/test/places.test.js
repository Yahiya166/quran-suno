import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { pickAnother, savedInSiparah, siparahAt, siparahSections, siparahStart, verseAt } from '../src/lib/places.js';

const read = (file) => JSON.parse(readFileSync(new URL(`../../server/data/${file}`, import.meta.url)));
const surahs = read('surahs.json');
const divisions = read('siparahs.json');
const siparahs = divisions.pakistan;

for (const [country, siparahs] of Object.entries(divisions)) {
  test(`the siparahs together cover every entry of every surah once (${country})`, () => {
    const seen = siparahs.flatMap(({ number }) =>
      siparahSections(siparahs, surahs, number).flatMap(({ surah, from, to }) =>
        Array.from({ length: to - from + 1 }, (_, i) => `${surah}:${from + i}`),
      ),
    );
    // 6236 ayahs, and an opening Bismillah in all surahs but two.
    assert.equal(seen.length, 6236 + 112);
    assert.equal(new Set(seen).size, seen.length);
  });

  test(`a place belongs to the siparah whose sections hold it (${country})`, () => {
    for (const { number } of siparahs) {
      const sections = siparahSections(siparahs, surahs, number);
      const last = sections.at(-1);
      assert.equal(siparahAt(siparahs, siparahStart(siparahs, number)), number);
      assert.equal(siparahAt(siparahs, { surah: last.surah, index: last.to }), number);
    }
  });
}

test('siparah 2 starts at verse 142 of Al-Baqara, siparah 30 at the Bismillah of An-Naba', () => {
  assert.equal(verseAt(siparahStart(siparahs, 2)), 142);
  assert.deepEqual(siparahStart(siparahs, 30), { surah: 78, index: 0 });
});

test('verse numbers allow for surahs without a separate Bismillah', () => {
  assert.equal(verseAt({ surah: 1, index: 0 }), 1);
  assert.equal(verseAt({ surah: 9, index: 4 }), 5);
  assert.equal(verseAt({ surah: 2, index: 5 }), 5);
});

test('another pick is never the current one', () => {
  const list = [{}, {}, {}];
  for (let i = 0; i < 50; i++) assert.notEqual(pickAnother(list, list[1]), list[1]);
});

test('a saved place is ignored when the chosen country puts it in another siparah', () => {
  const progress = { 'siparah:4': { surah: 3, index: 92 } };
  assert.deepEqual(savedInSiparah(divisions.pakistan, progress, 4), { surah: 3, index: 92 });
  assert.equal(savedInSiparah(divisions.saudi, progress, 4), undefined);
});
