import { Leaf, Sprout, TreeDeciduous, Trees } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { useSettings } from '../context/SettingsContext.jsx';

const ICONS = { seed: Sprout, sapling: Leaf, tree: TreeDeciduous, fruit: Trees };

export default function JourneyResult({ result, previousScore, onAgain }) {
  const { t, headingFont } = useSettings();
  const words = t.journey;
  const { score, stage, skills, strength, focus } = result;
  const [title, need] = words.stages[stage];
  const Icon = ICONS[stage];
  const heading = useRef(null);

  useEffect(() => {
    heading.current.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);

  return (
    <section>
      <div className="glaze-panel rounded-[2rem] px-6 py-10 text-white sm:px-10">
        <Icon className="size-16" strokeWidth={1.5} aria-hidden="true" />
        <h1 ref={heading} tabIndex={-1} className={`mt-4 text-4xl font-semibold outline-none ${headingFont}`}>{title}</h1>
        <p className="mt-3 max-w-xl text-lg leading-relaxed text-white/90">{need}</p>
        {score > previousScore && <p className="mt-3 font-semibold">{words.improved}</p>}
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
          <Link to="/surah/1" className="glaze mt-4 inline-flex min-h-12 items-center rounded-full px-6 font-medium text-white">
            {words.stepLink}
          </Link>
        </div>
      )}

      <p className="mt-6 text-slate">{words.glimpse}</p>
      <button onClick={onAgain} className="glaze-white mt-5 min-h-14 rounded-full px-7 text-lg font-semibold text-cobalt-deep transition active:scale-[0.98]">
        {words.again}
      </button>
    </section>
  );
}
