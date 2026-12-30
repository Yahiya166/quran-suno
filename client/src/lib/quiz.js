import { plainArabic } from './search.js';

// Reading skills in the order a Qaida teaches them. Each round asks about every skill once,
// and the second round is a little harder.
export const SKILLS = ['letters', 'marks', 'spell', 'join', 'listen'];
const ROUNDS = 2;
const OPTION_COUNT = 4;
export const QUESTION_COUNT = SKILLS.length * ROUNDS;

// Letters that look alike, which is where beginners mix them up.
const LOOK_ALIKES = ['بتثني', 'جحخ', 'دذرز', 'سشصض', 'طظعغ', 'فقو', 'كلا', 'مه'];
const LETTERS = [...LOOK_ALIKES.join('')];
const NEVER_JOIN_NEXT = 'ادذرزو';
const MARKS = [
  { zabar: '\u064E', zer: '\u0650', pesh: '\u064F', jazm: '\u0652' },
  { doZabar: '\u064B', doZer: '\u064D', doPesh: '\u064C', tashdeed: '\u0651' },
];
// Real words from siparah 30, three letters and then four. Wrong options are other words
// from the same list, so no word of the Quran is ever shown altered.
export const WORDS = [
  'خَلَقَ عَلَقٍ حَسَدَ كَسَبَ عَبَسَ جَمَعَ رَفَعَ فَعَلَ مَلِكِ قُتِلَ حِجْرٍ خَيْرُ غَيْرُ عَيْنٍ بَيْنِ كَبَدٍ وَلَدَ نَصْرُ بَعْدُ'.split(' '),
  'يَشْرَبُ يَعْلَمُ تَعْرِفُ يَخْرُجُ نَعْبُدُ نَشْرَحْ تَقْهَرْ تَنْهَرْ يَجْعَلْ يَحْسَبُ قُرَيْشٍ ثَقُلَتْ نُصِبَتْ سُطِحَتْ رُفِعَتْ كُشِطَتْ يَصْدُرُ تَمْلِكُ يَعْمَلْ تَسْمَعُ'.split(' '),
];
// Surahs for the listening question: the ones most often heard, then the rest of siparah 30.
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const SURAHS = [[1, ...range(105, 114)], range(78, 104)];
const VERSE_WORDS = [6, 10];

export function shuffle(list, random = Math.random) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// A word cut into its letters, each with its marks: [{ letter, text }].
export const splitWord = (word) =>
  word.match(/[\u0621-\u064A][\u064B-\u0652]*/g).map((text) => ({ letter: text[0], text }));
const lettersOf = (word) => splitWord(word).map((part) => part.letter);

export const pickSurahs = (random) => SURAHS.map((numbers) => shuffle(numbers, random).slice(0, OPTION_COUNT));

const wordsIn = (text) => plainArabic(text).split(/\s+/).filter(Boolean);
const bare = (text) => wordsIn(text).join(' ');

// surahs: for each round, four of { number, ayahs }.
// A question is { skill, ask, prompt, options }, where `ask` picks its wording. Options have an
// `id`, `right`, and what to show: `letter`, `letters`, `mark` or `arabic`.
export function buildQuiz(surahs, random = Math.random) {
  const mix = (list) => shuffle(list, random);
  const withOthers = (right, others) =>
    mix([right, ...others.slice(0, OPTION_COUNT - 1)].map((option) => ({ ...option, right: option === right })));

  const letterQuestion = (round) => {
    const joined = round > 0;
    const usable = joined ? LETTERS.filter((l) => !NEVER_JOIN_NEXT.includes(l)) : LETTERS;
    const letter = mix(usable)[0];
    const family = [...LOOK_ALIKES.find((group) => group.includes(letter))];
    const others = [...new Set([...mix(family), ...mix(LETTERS)])].filter((l) => l !== letter);
    const option = (l) => ({ id: l, letter: l });
    return {
      ask: joined ? 'joined' : 'letters',
      prompt: { arabic: joined ? `ـ${letter}ـ` : letter },
      options: withOthers(option(letter), others.map(option)),
    };
  };

  const markQuestion = (round) => {
    const letter = mix(LETTERS.filter((l) => l !== 'ا'))[0];
    const [right, ...others] = mix(Object.keys(MARKS[round])).map((mark) => ({ id: mark, letter, mark }));
    return { ask: 'marks', prompt: { arabic: letter + MARKS[round][right.mark] }, options: withOthers(right, others) };
  };

  const wordQuestion = (round, skill, avoid) => {
    const word = mix(WORDS[round]).find((w) => w !== avoid);
    const own = lettersOf(word);
    const alike = (w) => lettersOf(w).filter((l, i) => l === own[i]).length;
    const others = mix(WORDS[round].filter((w) => w !== word)).sort((a, b) => alike(b) - alike(a));
    const option = (w) => (skill === 'spell' ? { id: w, letters: lettersOf(w) } : { id: w, arabic: w });
    return {
      ask: skill,
      word,
      prompt: skill === 'spell' ? { arabic: word } : { parts: splitWord(word).map((part) => part.text) },
      options: withOthers(option(word), others.map(option)),
    };
  };

  const counts = new Map();
  for (const { ayahs } of surahs.flat()) {
    for (const { arabic } of ayahs) counts.set(bare(arabic), (counts.get(bare(arabic)) ?? 0) + 1);
  }
  const listenQuestion = (round) => {
    // Leaves out the Bismillah, and verses that are single words, long or repeated.
    const verses = surahs[round].map(({ number, ayahs }) => {
      const usable = ayahs.filter(({ n, arabic }) => {
        const length = wordsIn(arabic).length;
        const isBismillah = n === 0 || (number === 1 && n === 1);
        return !isBismillah && length >= 2 && length <= VERSE_WORDS[round] && counts.get(bare(arabic)) === 1;
      });
      const ayah = mix(usable)[0];
      return { id: number, arabic: ayah.arabic, ayah };
    });
    const [right, ...others] = mix(verses);
    return {
      ask: 'listen',
      prompt: { surah: right.id, ayah: right.ayah },
      options: withOthers(right, others),
    };
  };

  return range(0, ROUNDS - 1).flatMap((round) => {
    const spell = wordQuestion(round, 'spell');
    const questions = {
      letters: letterQuestion(round),
      marks: markQuestion(round),
      spell,
      join: wordQuestion(round, 'join', spell.word),
      listen: listenQuestion(round),
    };
    return SKILLS.map((skill) => ({ skill, ...questions[skill] }));
  });
}

// answers: one { skill, right } per question.
export function summarise(answers) {
  const skills = SKILLS.map((skill) => {
    const own = answers.filter((a) => a.skill === skill);
    return { skill, right: own.filter((a) => a.right).length, total: own.length };
  });
  const score = answers.filter((a) => a.right).length;
  const share = score / answers.length;
  const stage = share === 1 ? 'fruit' : share >= 0.75 ? 'tree' : share >= 0.375 ? 'sapling' : 'seed';
  const byRight = skills.toSorted((a, b) => a.right - b.right);
  const strongest = byRight.at(-1);
  return {
    score,
    stage,
    skills,
    // Only worth naming when the skills differ from each other.
    strength: strongest.right > byRight[0].right ? strongest.skill : null,
    // The earliest of the weakest skills, since each builds on the ones before it.
    focus: share === 1 ? null : byRight[0].skill,
  };
}
