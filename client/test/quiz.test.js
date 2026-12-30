import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { buildQuiz, LEVELS, nextLevel, pickSurahs, QUESTION_COUNT, splitWord, stageOf, summarise } from '../src/lib/quiz.js';
import { strings } from '../src/lib/strings.js';

const practice = JSON.parse(readFileSync(new URL('../../server/data/practice.json', import.meta.url)));

// Made-up verses, so no Quran text is written by hand here.
const alphabet = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
const word = (n) => alphabet[n % 28] + alphabet[Math.floor(n / 28) % 28] + alphabet[(n * 5) % 28];
const REPEATED = 'مكرر مكرر مكرر';
const fakeSurah = (number) => ({
  number,
  ayahs: [
    { number: number * 100, n: 0, arabic: 'بداية بداية بداية' },
    // Four words suit the first two levels, twelve the last.
    ...Array.from({ length: 12 }, (_, i) => ({
      number: number * 100 + i + 1,
      n: i + 1,
      arabic: i === 2 ? REPEATED : Array.from({ length: i % 2 ? 12 : 4 }, (_, w) => word(number * 31 + i * 13 + w)).join(' '),
    })),
  ],
});
const build = (level) => buildQuiz(level, practice, pickSurahs(level).map((numbers) => numbers.map(fakeSurah)));
const quizzes = Object.keys(LEVELS).flatMap((level) => Array.from({ length: 200 }, () => ({ level, quiz: build(level) })));
const questions = quizzes.flatMap(({ quiz }) => quiz);
const asking = (ask) => questions.filter((q) => q.ask === ask);
const right = (q) => q.options.find((o) => o.right);

test('each level asks about every skill twice, with one right option out of four', () => {
  for (const { level, quiz } of quizzes) {
    assert.equal(quiz.length, QUESTION_COUNT);
    assert.deepEqual(quiz.map((q) => q.skill), [...LEVELS[level], ...LEVELS[level]]);
    for (const q of quiz) {
      assert.equal(new Set(q.options.map((o) => o.id)).size, 4, q.ask);
      assert.equal(q.options.filter((o) => o.right).length, 1, q.ask);
    }
  }
});

test('the right option matches what is asked', () => {
  for (const q of [...asking('letters'), ...asking('joined')]) assert.equal(right(q).letter, q.prompt.arabic.replaceAll('ـ', ''));
  for (const q of asking('spell')) assert.deepEqual(right(q).letters, splitWord(q.prompt.arabic).map((p) => p.letter));
  for (const q of asking('join')) assert.equal(right(q).arabic, q.prompt.parts.join(''));
  for (const q of asking('listen')) assert.equal(right(q).arabic, q.prompt.ayah.arabic);
  for (const q of asking('doubled')) assert.equal(right(q).parts[0].at(-2), right(q).parts[1][0]);
  for (const q of asking('silentLaam')) assert.match(right(q).arabic, /^ٱل.\u0651/);
  for (const q of asking('readLaam')) assert.match(right(q).arabic, /^ٱلْ/);
});

// The letter that starts the second word decides how the noon is read.
test('noon rules follow the next letter', () => {
  const expected = (letter) =>
    'ءأإهعحغخ'.includes(letter) ? 'izhar' : letter === 'ب' ? 'iqlab' : 'يرملون'.includes(letter) ? 'idgham' : 'ikhfa';
  for (const pairs of [practice.noon, practice.nunation]) {
    for (const [rule, words] of Object.entries(pairs)) {
      for (const { text } of words) assert.equal(expected(text.split(' ')[1][0]), rule, text);
    }
  }
});

test('practice words show the rule they are used for, and the others do not', () => {
  const bounces = ({ text }) => /[قطبجد]\u0652/.test(text) || /[قطبجد][^\u0621-\u064A]*$/.test(text);
  assert.ok(practice.bouncing.every(bounces) && !practice.notBouncing.some(bounces));
  const stretched = ({ text }) => text.includes('\u0653');
  assert.ok(practice.stretched.every(stretched) && !practice.notStretched.some(stretched));
});

test('the Bismillah and repeated verses are never asked about', () => {
  for (const q of asking('listen')) assert.ok(q.options.every((o) => o.ayah.n > 0 && o.arabic !== REPEATED));
});

test('everything shown has wording in both languages', () => {
  for (const { journey } of Object.values(strings)) {
    assert.equal(new Set([...alphabet].map((l) => journey.letters[l])).size, 28);
    for (const q of questions) {
      assert.ok(journey.questions[q.ask], q.ask);
      if (q.verse) assert.ok(journey.rules[q.rule] || ['spell', 'join'].includes(q.ask), q.rule);
      for (const { mark, label } of q.options) assert.ok((!mark || journey.marks[mark]) && (!label || journey.labels[label]));
    }
    for (const [level, skills] of Object.entries(LEVELS)) {
      assert.ok(journey.levels[level] && journey.needs[level].ready);
      for (const skill of skills) assert.ok(journey.skills[skill] && journey.steps[skill], skill);
    }
  }
});

const answer = (level, rights) =>
  [...LEVELS[level], ...LEVELS[level]].map((skill, i) => ({ skill, right: rights[i] === 1 }));

test('the summary names a stage, a strength and what to work on', () => {
  const some = summarise('basic', answer('basic', [1, 1, 0, 0, 0, 1, 0, 1, 0, 0]));
  assert.equal(some.stage, 'sapling');
  assert.equal(some.strength, 'letters');
  assert.equal(some.focus, 'join');
  assert.equal(summarise('hard', answer('hard', [])).strength, null);
  assert.equal(summarise('hard', answer('hard', Array(10).fill(1))).focus, null);
  assert.deepEqual([0, 3, 4, 7, 8, 9, 10].map(stageOf), ['seed', 'seed', 'sapling', 'sapling', 'tree', 'tree', 'fruit']);
});

test('the next level is offered once most of the one before is known', () => {
  assert.equal(nextLevel({}), 'basic');
  assert.equal(nextLevel({ basic: 7 }), 'basic');
  assert.equal(nextLevel({ basic: 8 }), 'advanced');
  assert.equal(nextLevel({ basic: 8, advanced: 10 }), 'hard');
  assert.equal(nextLevel({ basic: 8, advanced: 10, hard: 10 }), 'hard');
});
