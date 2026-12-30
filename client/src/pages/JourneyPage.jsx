import { Sprout } from 'lucide-react';
import { useEffect, useState } from 'react';
import BackLink from '../components/BackLink.jsx';
import JourneyQuestion from '../components/JourneyQuestion.jsx';
import JourneyResult from '../components/JourneyResult.jsx';
import Status from '../components/Status.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { fetchSurah } from '../lib/api.js';
import { usePageMeta } from '../lib/pageMeta.js';
import { buildQuiz, pickSurahs, QUESTION_COUNT, summarise } from '../lib/quiz.js';
import { load, save } from '../lib/storage.js';

export default function JourneyPage() {
  const { t, headingFont } = useSettings();
  const { pause } = usePlayer();
  usePageMeta(t.meta.journey);
  const [stage, setStage] = useState('intro'); // intro, loading, failed, questions, result
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [position, setPosition] = useState(0);
  const [previous, setPrevious] = useState(() => load('journey', null)); // { score, stage }
  const words = t.journey;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const start = async () => {
    pause();
    setStage('loading');
    try {
      const surahs = await Promise.all(pickSurahs().map((numbers) => Promise.all(numbers.map(fetchSurah))));
      setQuestions(buildQuiz(surahs));
      setAnswers([]);
      setPosition(0);
      setPrevious(load('journey', null));
      setStage('questions');
    } catch {
      setStage('failed');
    }
  };

  const next = () => {
    if (position + 1 < questions.length) return setPosition(position + 1);
    const { score, stage: reached } = summarise(answers);
    save('journey', { score, stage: reached });
    setStage('result');
  };

  return (
    <main className="mx-auto max-w-3xl px-4">
      <BackLink />
      <div className="mt-2">
        {stage === 'loading' && <Status message={t.loading} />}
        {stage === 'failed' && <Status message={t.loadError} action={t.retry} onAction={start} />}
        {stage === 'questions' && (
          <JourneyQuestion
            key={position}
            question={questions[position]}
            position={position}
            total={questions.length}
            onAnswer={(answer) => setAnswers([...answers, answer])}
            onNext={next}
          />
        )}
        {stage === 'result' && <JourneyResult result={summarise(answers)} previousScore={previous?.score} onAgain={start} />}
        {stage === 'intro' && (
          <section className="glaze-panel rounded-[2rem] px-6 py-10 text-white sm:px-12">
            <Sprout className="size-14" strokeWidth={1.5} aria-hidden="true" />
            <h1 className={`mt-4 text-4xl font-semibold ${headingFont}`}>{words.title}</h1>
            <p className="mt-3 max-w-xl text-lg leading-relaxed text-white/90">{words.intro}</p>
            <ul className="mt-5 list-disc space-y-2 ps-5 text-white/90">
              {words.promises(QUESTION_COUNT).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            {words.stages[previous?.stage] && <p className="mt-5 font-medium">{words.lastTime(words.stages[previous.stage][0])}</p>}
            <button
              onClick={start}
              className="glaze-white mt-8 min-h-16 rounded-full px-8 text-lg font-semibold text-cobalt-deep transition active:scale-[0.98]"
            >
              {words.start}
            </button>
          </section>
        )}
      </div>
    </main>
  );
}
