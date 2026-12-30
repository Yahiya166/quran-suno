import { useEffect, useState } from 'react';
import BackLink from '../components/BackLink.jsx';
import JourneyLevels from '../components/JourneyLevels.jsx';
import JourneyQuestion from '../components/JourneyQuestion.jsx';
import JourneyResult from '../components/JourneyResult.jsx';
import Status from '../components/Status.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { fetchSurah } from '../lib/api.js';
import { usePageMeta } from '../lib/pageMeta.js';
import { buildQuiz, pickSurahs, summarise } from '../lib/quiz.js';
import { load, save } from '../lib/storage.js';

// Enough to learn from without making a hard round feel long.
const MOST_REPEATED = 3;

export default function JourneyPage() {
  const { t, library } = useSettings();
  const { pause } = usePlayer();
  usePageMeta(t.meta.journey);
  const [stage, setStage] = useState('intro'); // intro, loading, failed, questions, result
  const [level, setLevel] = useState('basic');
  const [questions, setQuestions] = useState([]); // missed ones come back at the end, with `again`
  const [answers, setAnswers] = useState([]); // first answers only, in the order of the questions
  const [position, setPosition] = useState(0);
  const [best, setBest] = useState(() => load('journey', {})); // { basic: 8, … }, out of ten
  const [improved, setImproved] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [stage]);

  const start = async (chosen) => {
    pause();
    setLevel(chosen);
    setStage('loading');
    try {
      const surahs = await Promise.all(pickSurahs(chosen).map((numbers) => Promise.all(numbers.map(fetchSurah))));
      setQuestions(buildQuiz(chosen, library.practice, surahs));
      setAnswers([]);
      setPosition(0);
      setStage('questions');
    } catch (err) {
      console.error(err);
      setStage('failed');
    }
  };

  const question = questions[position];
  const missed = question?.again ? [] : questions.filter((_, i) => answers[i]?.right === false).slice(0, MOST_REPEATED);
  const isLast = position + 1 === questions.length && missed.length === 0;

  const next = () => {
    if (isLast) {
      const { score } = summarise(level, answers);
      const before = best[level];
      setImproved(before !== undefined && score > before);
      if (before === undefined || score > before) {
        const updated = { ...best, [level]: score };
        setBest(updated);
        save('journey', updated);
      }
      return setStage('result');
    }
    if (position + 1 === questions.length) {
      setQuestions([...questions, ...missed.map((q) => ({ ...q, again: true }))]);
    }
    setPosition(position + 1);
  };

  return (
    <main className="mx-auto max-w-3xl px-4">
      <BackLink />
      <div className="mt-2">
        {stage === 'intro' && <JourneyLevels best={best} onStart={start} />}
        {stage === 'loading' && <Status message={t.loading} />}
        {stage === 'failed' && <Status message={t.loadError} action={t.retry} onAction={() => start(level)} />}
        {stage === 'questions' && (
          <JourneyQuestion
            key={position}
            question={question}
            position={position}
            total={questions.length}
            isLast={isLast}
            onAnswer={(answer) => !question.again && setAnswers([...answers, answer])}
            onNext={next}
          />
        )}
        {stage === 'result' && (
          <JourneyResult level={level} result={summarise(level, answers)} improved={improved} onStart={start} onLevels={() => setStage('intro')} />
        )}
      </div>
    </main>
  );
}
