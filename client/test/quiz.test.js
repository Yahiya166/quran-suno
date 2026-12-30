import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildQuiz, pickSurahs, QUESTION_COUNT, SKILLS, splitWord, summarise, WORDS } from '../src/lib/quiz.js';
import { strings } from '../src/lib/strings.js';

// Made-up verses, so no Quran text is written by hand here.
const alphabet = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
const word = (n) => alphabet[n % 28] + alphabet[Math.floor(n / 28) % 28] + alphabet[(n * 5) % 28];
const REPEATED = 'مكرر مكرر مكرر';
const fakeSurah = (number) => ({
  number,
  ayahs: [
    { n: 0, arabic: 'بداية بداية بداية' },
    ...Array.from({ length: 5 }, (_, i) => ({
      n: i + 1,
      arabic: i === 2 ? REPEATED : [0, 1, 2].map((w) => word(number * 15 + i * 3 + w)).join(' '),
    })),
  ],
});
const build = () => buildQuiz(pickSurahs().map((numbers) => numbers.map(fakeSurah)));
const quizzes = Array.from({ length: 300 }, build);
const all = (skill) => quizzes.flat().filter((q) => q.skill === skill);

test('each round asks about every skill, with one right option out of four', () => {
  for (const quiz of quizzes) {
    assert.equal(quiz.length, QUESTION_COUNT);
    assert.deepEqual(quiz.map((q) => q.skill), [...SKILLS, ...SKILLS]);
    for (const q of quiz) {
      assert.equal(new Set(q.options.map((o) => o.id)).size, 4);
      assert.equal(q.options.filter((o) => o.right).length, 1);
    }
  }
});

test('the right option matches what is asked', () => {
  const right = (q) => q.options.find((o) => o.right);
  for (const q of all('letters')) assert.equal(right(q).letter, q.prompt.arabic.replaceAll('ـ', ''));
  for (const q of all('spell')) assert.deepEqual(right(q).letters, splitWord(q.prompt.arabic).map((p) => p.letter));
  for (const q of all('join')) assert.equal(right(q).arabic, q.prompt.parts.join(''));
  for (const q of all('listen')) assert.equal(right(q).arabic, q.prompt.ayah.arabic);
});

test('no two words in a round are spelled with the same letters', () => {
  for (const words of WORDS) {
    assert.equal(new Set(words.map((w) => splitWord(w).map((p) => p.letter).join(''))).size, words.length);
  }
});

test('the Bismillah and repeated verses are never asked about', () => {
  for (const q of all('listen')) assert.ok(q.options.every((o) => o.ayah.n > 0 && o.arabic !== REPEATED));
});

test('every letter and mark has its own name in both languages', () => {
  for (const { journey } of Object.values(strings)) {
    assert.equal(new Set([...alphabet].map((l) => journey.letters[l])).size, 28);
    for (const q of all('marks')) for (const { mark } of q.options) assert.ok(journey.marks[mark], mark);
  }
});

const answer = (rights) => [...SKILLS, ...SKILLS].map((skill, i) => ({ skill, right: rights[i] === 1 }));

test('the summary names a stage, a strength and what to work on', () => {
  const some = summarise(answer([1, 1, 0, 0, 0, 1, 0, 1, 0, 0]));
  assert.equal(some.stage, 'sapling');
  assert.equal(some.strength, 'letters');
  assert.equal(some.focus, 'join');
  assert.equal(summarise(answer([])).stage, 'seed');
  assert.equal(summarise(answer([])).strength, null);
  assert.equal(summarise(answer(Array(10).fill(1))).focus, null);
  assert.equal(summarise(answer([1, 1, 1, 1, 1, 1, 1, 1])).stage, 'tree');
});
