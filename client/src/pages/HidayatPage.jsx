import { Pause, Play, Shuffle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import BackLink from '../components/BackLink.jsx';
import Status from '../components/Status.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { fetchSurah, fetchTranslation } from '../lib/api.js';
import { usePageMeta } from '../lib/pageMeta.js';
import { indexOf, pickAnother } from '../lib/places.js';
import { scriptOf } from '../lib/scripts.js';

export default function HidayatPage() {
  const { t, translation, library, placeName, headingFont } = useSettings();
  const { track, playing, playFrom, toggle } = usePlayer();
  usePageMeta(t.meta.hidayat);
  // Every visit starts with a new pick, other than the one still in the player.
  const [pick, setPick] = useState(() => pickAnother(library.hidayat, track?.hidayat));
  const [text, setText] = useState(null); // { arabic, meaning }, or { failed }
  const [attempt, setAttempt] = useState(0);

  const { surah, ayah } = pick;
  const index = indexOf(surah, ayah);

  useEffect(() => {
    playFrom({ surah, index, hidayat: pick });
  }, [playFrom, surah, index, pick, attempt]);

  useEffect(() => {
    let stale = false;
    setText(null);
    Promise.all([fetchSurah(surah), fetchTranslation(surah, translation)]).then(
      ([{ ayahs }, meanings]) => !stale && setText({ arabic: ayahs[index].arabic, meaning: meanings[index] }),
      () => !stale && setText({ failed: true }),
    );
    return () => {
      stale = true;
    };
  }, [surah, index, translation, attempt]);

  const current = track?.hidayat === pick;
  const Icon = current && playing ? Pause : Play;
  const script = scriptOf(translation);

  return (
    <main className="mx-auto max-w-3xl px-4">
      <BackLink />
      <h1 className={`mt-2 text-4xl font-semibold ${headingFont}`}>{t.hidayat}</h1>
      <p className="mt-2 text-lg text-slate">{t.hidayatIntro}</p>

      {text?.failed ? (
        <Status message={t.loadError} action={t.retry} onAction={() => setAttempt((a) => a + 1)} />
      ) : !text ? (
        <Status message={t.loading} />
      ) : (
        <article className="glaze-white mt-6 rounded-[2rem] p-6 sm:p-10">
          <p lang="ar" dir="rtl" className="font-quran text-3xl leading-[2.3] sm:text-4xl sm:leading-[2.3]">
            {text.arabic}
          </p>
          <p lang={translation} dir={script.dir} className={`mt-4 text-xl ${script.className}`}>
            {text.meaning}
          </p>
          <Link to={`/surah/${surah}`} className="mt-4 inline-flex min-h-11 items-center font-medium text-cobalt underline underline-offset-4">
            {placeName({ surah, index }).join(' · ')}
          </Link>
        </article>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          onClick={() => (current ? toggle() : playFrom({ surah, index, hidayat: pick }))}
          className="glaze inline-flex min-h-14 items-center gap-3 rounded-full px-7 text-lg font-semibold text-white transition active:scale-[0.98]"
        >
          <Icon className="size-5 fill-current" />
          {current && playing ? t.pause : t.play}
        </button>
        <button
          onClick={() => setPick(pickAnother(library.hidayat, pick))}
          className="glaze-white inline-flex min-h-14 items-center gap-3 rounded-full px-7 text-lg font-semibold text-cobalt-deep transition active:scale-[0.98]"
        >
          <Shuffle className="size-5" />
          {t.anotherHidayat}
        </button>
      </div>
    </main>
  );
}
