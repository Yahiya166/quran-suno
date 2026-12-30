import { Pause, Play, Search, Sprout } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import ListenOptions from '../components/ListenOptions.jsx';
import SiparahCard from '../components/SiparahCard.jsx';
import SurahCard from '../components/SurahCard.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { usePageMeta } from '../lib/pageMeta.js';
import { siparahAt } from '../lib/places.js';
import { QUESTION_COUNT } from '../lib/quiz.js';
import { searchSurahs } from '../lib/search.js';

const PICKS = [1, 112, 93, 12, 19, 55];

export default function Home() {
  const { t, library, list, country, siparahs, headingFont, placeName, update } = useSettings();
  const { track, playing, lastHeard, toggle, playFrom, playSurah } = usePlayer();
  usePageMeta(t.meta.home);
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchSurahs(library.surahs, query), [library, query]);

  // A hidayat is a single verse, so this button goes back to what was playing before it.
  const current = track && !track.hidayat;
  const onMainButton = () => {
    if (current) toggle();
    else if (lastHeard) playFrom(lastHeard);
    else playSurah(1);
  };
  const resumeAt = lastHeard && [...(lastHeard.siparah ? [t.siparah(siparahAt(siparahs, lastHeard))] : []), ...placeName(lastHeard)];
  const mainLabel = current && playing ? t.pause : resumeAt ? t.continueFrom(resumeAt) : t.startListening;
  const MainIcon = current && playing ? Pause : Play;

  return (
    <main className="mx-auto max-w-5xl px-4">
      <section className="glaze-panel rounded-[2rem] px-6 py-10 text-white sm:px-12 sm:py-14">
        <h1 className={`max-w-2xl text-4xl font-semibold text-balance sm:text-5xl ${headingFont}`}>{t.headline}</h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/90">{t.intro}</p>
        <button
          onClick={onMainButton}
          className="glaze-white mt-8 inline-flex min-h-16 items-center gap-3 rounded-full px-8 text-lg font-semibold text-cobalt-deep transition active:scale-[0.98]"
        >
          <MainIcon className="size-6 shrink-0 fill-current" />
          {mainLabel}
        </button>
      </section>

      <section className="mt-8">
        <ListenOptions />
      </section>

      <section className="mt-14 flex flex-wrap items-center gap-6 rounded-[2rem] bg-turquoise-pale p-6 sm:p-8">
        <Sprout className="size-14 shrink-0 text-cobalt" strokeWidth={1.5} aria-hidden="true" />
        <div className="min-w-60 flex-1">
          <h2 className={`text-2xl font-semibold ${headingFont}`}>{t.journey.invite}</h2>
          <p className="mt-1 leading-relaxed text-slate">{t.journey.inviteDetail(QUESTION_COUNT)}</p>
        </div>
        <Link to="/journey" className="glaze inline-flex min-h-14 items-center rounded-full px-7 text-lg font-semibold text-white">
          {t.journey.start}
        </Link>
      </section>

      <section className="mt-14">
        <h2 className={`text-2xl font-semibold ${headingFont}`}>{t.startHere}</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PICKS.map((n) => (
            <SurahCard key={n} surah={library.surahs[n - 1]} note={t.picks[n]} />
          ))}
        </ul>
      </section>

      <section className="mt-14">
        <div role="group" aria-label={t.browseBy} className="glaze-white inline-flex rounded-full p-1">
          {Object.entries(t.lists).map(([key, label]) => (
            <button
              key={key}
              aria-pressed={list === key}
              onClick={() => update({ list: key })}
              className={`min-h-11 rounded-full px-6 font-medium transition ${list === key ? 'glaze text-white' : 'text-slate hover:text-ink'}`}
            >
              {label}
            </button>
          ))}
        </div>
        <h2 className={`mt-6 text-2xl font-semibold ${headingFont}`}>{list === 'siparah' ? t.allSiparahs : t.allSurahs}</h2>
        <p className="mt-1 text-slate">{list === 'siparah' ? t.siparahHint : t.surahHint}</p>
        {list === 'siparah' ? (
          <>
            <label className="mt-4 flex flex-wrap items-center gap-3">
              <span className="font-medium">{t.siparahsAsIn}</span>
              <select
                value={country}
                onChange={(e) => update({ country: e.target.value })}
                className="glaze-white min-h-12 rounded-xl px-4"
              >
                {Object.keys(library.siparahs).map((key) => (
                  <option key={key} value={key}>
                    {t.countries[key]}
                  </option>
                ))}
              </select>
            </label>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {siparahs.map(({ number }) => (
                <SiparahCard key={number} number={number} />
              ))}
            </ul>
          </>
        ) : (
          <>
            <label className="glaze-white mt-4 flex min-h-14 items-center gap-3 rounded-2xl px-4 focus-within:ring-2 focus-within:ring-turquoise">
              <Search className="size-5 text-slate" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.search}
                aria-label={t.search}
                className="min-w-0 flex-1 bg-transparent py-3 outline-none placeholder:text-slate"
              />
            </label>
            {results.length ? (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((s) => (
                  <SurahCard key={s.number} surah={s} />
                ))}
              </ul>
            ) : (
              <p role="status" className="py-12 text-center text-slate">{t.noResults}</p>
            )}
          </>
        )}
      </section>
    </main>
  );
}
