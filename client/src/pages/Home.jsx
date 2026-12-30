import { Pause, Play, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import ListenOptions from '../components/ListenOptions.jsx';
import SurahCard from '../components/SurahCard.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { searchSurahs } from '../lib/search.js';

const PICKS = [1, 112, 93, 12, 19, 55];

export default function Home() {
  const { t, library, headingFont, surahName } = useSettings();
  const { track, playing, lastHeard, toggle, playSurah } = usePlayer();
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchSurahs(library.surahs, query), [library, query]);

  const resume = lastHeard && library.surahs[lastHeard.surah - 1];
  const onMainButton = () => {
    if (track) toggle();
    else if (resume) playSurah(resume.number, lastHeard.index);
    else playSurah(1);
  };
  const mainLabel = playing ? t.pause : resume ? `${t.continueWith}: ${surahName(resume)}` : t.startListening;
  const MainIcon = playing ? Pause : Play;

  return (
    <main className="mx-auto max-w-5xl px-4">
      <section className="glaze-panel rounded-[2rem] px-6 py-10 text-white sm:px-12 sm:py-14">
        <h1 className={`max-w-2xl text-4xl font-semibold text-balance sm:text-5xl ${headingFont}`}>{t.headline}</h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/90">{t.intro}</p>
        <button
          onClick={onMainButton}
          className="glaze-white mt-8 inline-flex min-h-16 items-center gap-3 rounded-full px-8 text-lg font-semibold text-cobalt-deep transition active:scale-[0.98]"
        >
          <MainIcon className="size-6 fill-current" />
          {mainLabel}
        </button>
      </section>

      <section className="mt-8">
        <ListenOptions />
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
        <h2 className={`text-2xl font-semibold ${headingFont}`}>{t.allSurahs}</h2>
        <p className="mt-1 text-slate">{t.surahHint}</p>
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
      </section>
    </main>
  );
}
