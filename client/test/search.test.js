import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { searchSurahs } from '../src/lib/search.js';

const surahs = JSON.parse(readFileSync(new URL('../../server/data/surahs.json', import.meta.url)));
const cases = {
  yasin: 36, 'surah yaseen': 36, rehman: 55, 'Ar-Rahman': 55, baqarah: 2, baqra: 2, fatiha: 1, fateha: 1,
  ikhlas: 112, kousar: 108, kahf: 18, mulk: 67, waqiah: 56, yousuf: 12, maryam: 19, mary: 19, duha: 93, joseph: 12,
  nisa: 4, 'al imran': 3, muzammil: 73, 114: 114, 'الرحمن': 55, 'یٰس': 36, 'سورۃ البقرہ': 2, 'الاخلاص': 112,
};
for (const [query, number] of Object.entries(cases)) {
  test(`"${query}" finds surah ${number}`, () => {
    assert.ok(searchSurahs(surahs, query).some((s) => s.number === number));
  });
}

test('nonsense finds nothing', () => assert.deepEqual(searchSurahs(surahs, 'xqzzt'), []));
