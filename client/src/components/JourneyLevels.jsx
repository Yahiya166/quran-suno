import { Sprout } from 'lucide-react';
import { useSettings } from '../context/SettingsContext.jsx';
import { LEVELS, nextLevel, QUESTION_COUNT, stageOf } from '../lib/quiz.js';

export default function JourneyLevels({ best, onStart }) {
  const { t, headingFont } = useSettings();
  const words = t.journey;
  const suggested = nextLevel(best);

  return (
    <>
      <section className="glaze-panel rounded-[2rem] px-6 py-10 text-white sm:px-12">
        <Sprout className="size-14" strokeWidth={1.5} aria-hidden="true" />
        <h1 className={`mt-4 text-4xl font-semibold ${headingFont}`}>{words.title}</h1>
        <p className="mt-3 max-w-xl text-lg leading-relaxed text-white/90">{words.intro}</p>
        <ul className="mt-5 list-disc space-y-2 ps-5 text-white/90">
          {words.promises(QUESTION_COUNT).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <h2 className={`mt-10 text-2xl font-semibold ${headingFont}`}>{words.chooseLevel}</h2>
      <ol className="mt-4 grid gap-3">
        {Object.keys(LEVELS).map((level) => {
          const [name, about] = words.levels[level];
          const isSuggested = level === suggested;
          return (
            <li key={level} className={`flex flex-wrap items-center gap-4 rounded-2xl p-5 ${isSuggested ? 'bg-turquoise-pale ring-2 ring-turquoise' : 'glaze-white'}`}>
              <div className="min-w-52 flex-1">
                <h3 className="text-xl font-semibold">{name}</h3>
                <p className="mt-1 leading-relaxed text-slate">{about}</p>
                {best[level] !== undefined && <p className="mt-1 font-medium">{words.reached(words.stages[stageOf(best[level])])}</p>}
              </div>
              <button
                onClick={() => onStart(level)}
                aria-label={words.startLevel(name)}
                className={`min-h-12 rounded-full px-7 font-semibold transition active:scale-[0.98] ${isSuggested ? 'glaze text-white' : 'glaze-white text-cobalt-deep'}`}
              >
                {words.begin}
              </button>
            </li>
          );
        })}
      </ol>
    </>
  );
}
