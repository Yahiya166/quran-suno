import { Leaf, Sprout, TreeDeciduous, Trees } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { useSettings } from '../context/SettingsContext.jsx';
import { isReady, LEVELS } from '../lib/quiz.js';

const ICONS = { seed: Sprout, sapling: Leaf, tree: TreeDeciduous, fruit: Trees };
// A surah to listen to and follow along with, suited to each level.
const FOLLOW_ALONG = { basic: 1, advanced: 78, hard: 36 };

export default function JourneyResult({ level, result, improved, onStart, onLevels }) {
  const { t, library, surahName, headingFont } = useSettings();
  const words = t.journey;
  const { score, stage, skills, strength, focus } = result;
  const Icon = ICONS[stage];
  const levels = Object.keys(LEVELS);
  const following = isReady(score) ? levels[levels.indexOf(level) + 1] : null;
  const heading = useRef(null);

  useEffect(() => {
    heading.current.focus({ preventScroll: true });
  }, []);

  return (
    <section>
      <div className="glaze-panel rounded-[2rem] px-6 py-10 text-white sm:px-10">
        <Icon className="size-16" strokeWidth={1.5} aria-hidden="true" />
        <p className="mt-4 text-white/80">{words.levels[level][0]}</p>
        <h1 ref={heading} tabIndex={-1} className={`mt-1 text-4xl font-semibold outline-none ${headingFont}`}>{words.stages[stage]}</h1>
        <p className="mt-3 max-w-xl text-lg leading-relaxed text-white/90">{words.needs[level][isReady(score) ? 'ready' : stage]}</p>
        {improved && <p className="mt-3 font-semibold">{words.improved}</p>}
        {following && (
          <button onClick={() => onStart(following)} className="glaze-white mt-6 min-h-14 rounded-full px-7 text-lg font-semibold text-cobalt-deep transition active:scale-[0.98]">
            {words.startLevel(words.levels[following][0])}
          </button>
        )}
      </div>

      <h2 className={`mt-10 text-2xl font-semibold ${headingFont}`}>{words.skillsTitle}</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {skills.map(({ skill, right, total }) => (
          <li key={skill} className="glaze-white rounded-2xl p-5">
            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold">{words.skills[skill]}</span>
              <span className="flex gap-1.5" role="img" aria-label={words.known(right, total)}>
                {Array.from({ length: total }, (_, i) => (
                  <span key={i} className={`size-4 rounded-full ${i < right ? 'bg-turquoise' : 'bg-cobalt/15'}`} />
                ))}
              </span>
            </div>
            {skill === strength && <p className="mt-1 text-sm text-slate">{words.strength}</p>}
          </li>
        ))}
      </ul>

      {focus && (
        <div className="mt-6 rounded-2xl bg-turquoise-pale p-6">
          <h2 className={`text-xl font-semibold ${headingFont}`}>{words.nextStep}</h2>
          <p className="mt-2 leading-relaxed">{words.steps[focus]}</p>
          <Link to={`/surah/${FOLLOW_ALONG[level]}`} className="glaze mt-4 inline-flex min-h-12 items-center rounded-full px-6 font-medium text-white">
            {words.stepLink(surahName(library.surahs[FOLLOW_ALONG[level] - 1]))}
          </Link>
        </div>
      )}

      <p className="mt-6 text-slate">{words.glimpse}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button onClick={() => onStart(level)} className="glaze-white min-h-14 rounded-full px-7 text-lg font-semibold text-cobalt-deep transition active:scale-[0.98]">
          {words.again}
        </button>
        <button onClick={onLevels} className="min-h-14 px-3 font-medium text-cobalt underline underline-offset-4">
          {words.allLevels}
        </button>
      </div>
    </section>
  );
}
