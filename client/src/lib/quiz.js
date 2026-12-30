import { plainArabic } from './search.js';

// Reading skills of each level, in the order a Qaida teaches them. A level asks about every
// skill twice, the second time a little harder.
export const LEVELS = {
  basic: ['letters', 'marks', 'spell', 'join', 'listen'],
  advanced: ['long', 'tanween', 'doubled', 'laam', 'verses'],
  hard: ['noon', 'bounce', 'stretch', 'stopping', 'fluent'],
};
const ROUNDS = 2;
const OPTION_COUNT = 4;
export const QUESTION_COUNT = LEVELS.basic.length * ROUNDS;

const LOOK_ALIKES = ['بتثني', 'جحخ', 'دذرز', 'سشصض', 'طظعغ', 'فقو', 'كلا', 'مه'];
const LETTERS = [...LOOK_ALIKES.join('')];
const CONSONANTS = LETTERS.filter((l) => !'اوي'.includes(l));
const NEVER_JOIN_NEXT = 'ادذرزو';
const ZABAR = '\u064E';
const ZER = '\u0650';
const PESH = '\u064F';
const JAZM = '\u0652';
const SHORT = [ZABAR, ZER, PESH];
const MARKS = [
  { zabar: ZABAR, zer: ZER, pesh: PESH, jazm: JAZM },
  { doZabar: '\u064B', doZer: '\u064D', doPesh: '\u064C', tashdeed: '\u0651' },
];
const LONG = [ZABAR + 'ا', ZER + 'ي', PESH + 'و'];
const STANDING = ['\u0670', '\u0656', '\u0657']; // khari zabar, khari zer, ulta pesh
const TANWEEN = ['\u064B', '\u064D', '\u064C']; // in the order of SHORT
const SIGNS = { must: 'م', never: 'لا', either: 'ج', better: 'صلى' };

// Verses for the listening questions: { surahs, count, words }. With one surah, all four
// options come from it, so the listener has to read rather than guess.
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const LISTENING = {
  basic: [
    { surahs: [1, ...range(105, 114)], count: 4, words: [2, 6] },
    { surahs: range(78, 104), count: 4, words: [2, 6] },
  ],
  advanced: [
    { surahs: [79, 80, 88, 89, 92, 96], count: 1, words: [3, 8] },
    { surahs: [78, 83, 84, 85, 90], count: 1, words: [4, 12] },
  ],
  hard: [
    { surahs: [56, 75, 76], count: 1, words: [5, 14] },
    { surahs: [36, 67], count: 1, words: [9, 22] },
  ],
};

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

export const pickSurahs = (level, random) =>
  LISTENING[level].map(({ surahs, count }) => shuffle(surahs, random).slice(0, count));

const wordsIn = (text) => plainArabic(text).split(/\s+/).filter(Boolean);
const bare = (text) => wordsIn(text).join(' ');

// practice: the words in server/data/practice.json. surahs: for each round, the { number, ayahs }
// chosen by pickSurahs.
// A question is { skill, ask, rule, prompt, options, verse }: `ask` picks its wording and `rule`
// the explanation shown afterwards. `verse` is where its word can be heard. An option has an `id`,
// `right`, and what to show: `letter`, `letters`, `mark`, `arabic`, `parts` or `label`.
export function buildQuiz(level, practice, surahs, random = Math.random) {
  const mix = (list) => shuffle(list, random);
  const pick = (list) => mix(list)[0];
  const withOthers = (right, others) =>
    mix([right, ...others.slice(0, OPTION_COUNT - 1)].map((option) => ({ ...option, right: option === right })));
  const arabic = (text) => ({ id: text, arabic: text });
  const label = (name) => ({ id: name, label: name });
  const wordOption = ({ text }) => arabic(text);
  const oneOfThese = (ask, right, others) => ({
    ask,
    prompt: {},
    verse: right.verse,
    options: withOthers(wordOption(right), mix(others).map(wordOption)),
  });

  let spelled;
  const spellOrJoin = (ask) => (round) => {
    const words = round ? practice.longer : practice.short;
    const word = pick(words.filter((w) => w !== spelled));
    spelled = word;
    const own = lettersOf(word.text);
    const alike = (w) => lettersOf(w.text).filter((l, i) => l === own[i]).length;
    const others = mix(words.filter((w) => w !== word)).sort((a, b) => alike(b) - alike(a));
    const option = ({ text }) => (ask === 'spell' ? { id: text, letters: lettersOf(text) } : arabic(text));
    return {
      ask,
      verse: word.verse,
      prompt: ask === 'spell' ? { arabic: word.text } : { parts: splitWord(word.text).map((part) => part.text) },
      options: withOthers(option(word), others.map(option)),
    };
  };

  const counts = new Map();
  for (const { ayahs } of surahs.flat()) {
    for (const ayah of ayahs) counts.set(bare(ayah.arabic), (counts.get(bare(ayah.arabic)) ?? 0) + 1);
  }
  const listen = (round) => {
    const [least, most] = LISTENING[level][round].words;
    const length = (ayah) => wordsIn(ayah.arabic).length;
    // Leaves out the Bismillah, and verses that are too short, too long or repeated.
    const groups = surahs[round].map(({ number, ayahs }) =>
      ayahs
        .filter((a) => a.n > 0 && !(number === 1 && a.n === 1))
        .filter((a) => length(a) >= least && length(a) <= most && counts.get(bare(a.arabic)) === 1)
        .map((ayah) => ({ id: ayah.number, arabic: ayah.arabic, ayah, surah: number })),
    );
    const verses = groups.length > 1 ? mix(groups.map(pick)) : mix(groups[0]);
    const [right, ...others] = verses;
    const difference = (option) => Math.abs(length(option.ayah) - length(right.ayah));
    others.sort((a, b) => difference(a) - difference(b));
    return { ask: 'listen', prompt: { surah: right.surah, ayah: right.ayah }, options: withOthers(right, others) };
  };

  const make = {
    letters(round) {
      const letter = pick(round ? LETTERS.filter((l) => !NEVER_JOIN_NEXT.includes(l)) : LETTERS);
      const family = [...LOOK_ALIKES.find((group) => group.includes(letter))];
      const others = [...new Set([...mix(family), ...mix(LETTERS)])].filter((l) => l !== letter);
      const option = (l) => ({ id: l, letter: l });
      return {
        ask: round ? 'joined' : 'letters',
        prompt: { arabic: round ? `ـ${letter}ـ` : letter },
        options: withOthers(option(letter), others.map(option)),
      };
    },
    marks(round) {
      const letter = pick(CONSONANTS);
      const [right, ...others] = mix(Object.keys(MARKS[round])).map((mark) => ({ id: mark, letter, mark }));
      return { ask: 'marks', prompt: { arabic: letter + MARKS[round][right.mark] }, options: withOthers(right, others) };
    },
    spell: spellOrJoin('spell'),
    join: spellOrJoin('join'),
    listen,

    long(round) {
      const letter = pick(CONSONANTS);
      const sound = Math.floor(random() * 3);
      if (!round) {
        const short = SHORT.map((mark) => arabic(letter + mark));
        return { ask: 'long', prompt: {}, options: withOthers(arabic(letter + LONG[sound]), short) };
      }
      const others = [letter + SHORT[sound], ...LONG.filter((_, i) => i !== sound).map((l) => letter + l)];
      return {
        ask: 'standing',
        prompt: { arabic: letter + STANDING[sound] },
        options: withOthers(arabic(letter + LONG[sound]), others.map(arabic)),
      };
    },
    tanween(round) {
      const word = round ? pick(practice.tanween) : null;
      const sound = round ? TANWEEN.findIndex((mark) => word.text.includes(mark)) : Math.floor(random() * 3);
      const letter = round ? word.text[word.text.indexOf(TANWEEN[sound]) - 1] : pick(CONSONANTS);
      const read = (mark) => letter + mark + 'ن' + JAZM;
      const others = [letter + SHORT[sound], ...SHORT.filter((_, i) => i !== sound).map(read)];
      return {
        ask: round ? 'tanweenWord' : 'tanween',
        verse: word?.verse,
        prompt: { arabic: word?.text ?? letter + TANWEEN[sound] },
        options: withOthers(arabic(read(SHORT[sound])), others.map(arabic)),
      };
    },
    doubled(round) {
      const word = pick(practice.doubled[round]);
      const parts = splitWord(word.text);
      const at = parts.findIndex((part) => part.text.includes('\u0651'));
      const { letter, text } = parts[at];
      const before = parts[at - 1].text;
      const vowel = SHORT.find((mark) => text.includes(mark));
      const option = (...pair) => ({ id: pair.join('+'), parts: pair });
      const twice = (mark) => option(before + letter + JAZM, letter + mark);
      const others = [option(before, letter + vowel), ...SHORT.filter((mark) => mark !== vowel).map(twice)];
      return { ask: 'doubled', verse: word.verse, prompt: { arabic: word.text }, options: withOthers(twice(vowel), others) };
    },
    laam: (round) =>
      round
        ? oneOfThese('readLaam', pick(practice.readLaam), practice.silentLaam)
        : oneOfThese('silentLaam', pick(practice.silentLaam), practice.readLaam),
    verses: listen,

    noon(round) {
      const pairs = round ? practice.nunation : practice.noon;
      const [rule, ...others] = mix(Object.keys(pairs));
      const { text, verse } = pick(pairs[rule]);
      return {
        ask: round ? 'nunation' : 'noon',
        rule,
        verse,
        prompt: { arabic: text },
        options: withOthers(label(rule), others.map(label)),
      };
    },
    bounce(round) {
      const word = pick(practice.bouncing);
      if (!round) return oneOfThese('bounce', word, practice.notBouncing);
      const letters = [...new Set(lettersOf(word.text))];
      const letter = word.text.match(/[قطبجد](?=\u0652)/)[0];
      const option = (l) => ({ id: l, letter: l });
      return {
        ask: 'bounceLetter',
        verse: word.verse,
        prompt: { arabic: word.text },
        options: withOthers(option(letter), mix(letters.filter((l) => l !== letter)).map(option)),
      };
    },
    stretch: () => oneOfThese('stretch', pick(practice.stretched), practice.notStretched),
    stopping(round) {
      if (!round) {
        const [sign, ...others] = mix(Object.keys(SIGNS));
        return { ask: 'signs', prompt: { arabic: SIGNS[sign] }, options: withOthers(label(sign), others.map(label)) };
      }
      const ending = pick(Object.keys(practice.endings));
      const { text, verse } = pick(practice.endings[ending]);
      const letter = lettersOf(text).at(ending === 'alif' ? -2 : -1);
      const sounds = {
        still: [letter + JAZM, ...SHORT.map((mark) => letter + mark)],
        haa: ['ه' + JAZM, ...SHORT.map((mark) => 'ت' + mark)],
        alif: [letter + LONG[0], letter + ZABAR + 'ن' + JAZM, letter + JAZM, letter + LONG[1]],
      };
      const [right, ...others] = sounds[ending].map(arabic);
      return { ask: 'ending', rule: ending, verse, prompt: { arabic: text }, options: withOthers(right, others) };
    },
    fluent: listen,
  };

  return range(0, ROUNDS - 1).flatMap((round) =>
    LEVELS[level].map((skill) => {
      const question = make[skill](round);
      return { rule: question.ask, ...question, skill };
    }),
  );
}

export function stageOf(score) {
  const share = score / QUESTION_COUNT;
  return share === 1 ? 'fruit' : share >= 0.8 ? 'tree' : share >= 0.4 ? 'sapling' : 'seed';
}

// Ready to move on: most of the level is known.
export const isReady = (score) => score / QUESTION_COUNT >= 0.8;

// The level to offer first. best: the highest score of each level tried.
export const nextLevel = (best) => Object.keys(LEVELS).find((level) => !isReady(best[level] ?? 0)) ?? 'hard';

// answers: one { skill, right } per question.
export function summarise(level, answers) {
  const skills = LEVELS[level].map((skill) => {
    const own = answers.filter((a) => a.skill === skill);
    return { skill, right: own.filter((a) => a.right).length, total: own.length };
  });
  const score = answers.filter((a) => a.right).length;
  const byRight = skills.toSorted((a, b) => a.right - b.right);
  const strongest = byRight.at(-1);
  return {
    score,
    stage: stageOf(score),
    skills,
    // Only worth naming when the skills differ from each other.
    strength: strongest.right > byRight[0].right ? strongest.skill : null,
    // The earliest of the weakest skills, since each builds on the ones before it.
    focus: score === answers.length ? null : byRight[0].skill,
  };
}
