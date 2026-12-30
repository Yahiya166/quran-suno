import { ArrowLeft, Pause, Play } from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import ListenOptions from '../components/ListenOptions.jsx';
import Star from '../components/Star.jsx';
import Status from '../components/Status.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { fetchSurah, fetchTranslation } from '../lib/api.js';

// Scripts that need their own font, line height or direction.
const SCRIPTS = {
  ur: { dir: 'rtl', className: 'font-urdu leading-[2.4]' },
  fa: { dir: 'rtl', className: "font-['Noto_Sans_Arabic_Variable'] leading-loose" },
};
const DEFAULT_SCRIPT = { dir: 'ltr', className: 'leading-relaxed' };

const Ayah = memo(function Ayah({ ayah, meaning, index, surahNumber, active, mode, translation, label, onPlay }) {
  const script = SCRIPTS[translation] ?? DEFAULT_SCRIPT;
  return (
    <li id={`ayah-${index}`} className="scroll-mt-6">
      <button
        aria-label={label}
        aria-current={active || undefined}
        onClick={() => onPlay(surahNumber, index)}
        className={`flex w-full gap-3 rounded-2xl p-4 text-start transition sm:gap-5 sm:p-6 ${active ? 'bg-turquoise-pale ring-2 ring-turquoise' : 'glaze-white hover:ring-2 hover:ring-turquoise/40'}`}
      >
        <Star className="size-11" tone={active ? 'text-cobalt-deep' : 'text-cobalt'}>
          {ayah.n || <Play className="size-4 fill-current" />}
        </Star>
        <span className="min-w-0 flex-1">
          {mode !== 'tr' && (
            <span lang="ar" dir="rtl" className="block font-quran text-3xl leading-[2.3] sm:text-4xl sm:leading-[2.3]">
              {ayah.arabic}
            </span>
          )}
          {mode !== 'ar' && (
            <span lang={translation} dir={script.dir} className={`block text-lg ${script.className}`}>
              {meaning ?? '…'}
            </span>
          )}
        </span>
      </button>
    </li>
  );
});

export default function SurahPage() {
  const number = Number(useParams().number);
  const { t, lang, mode, translation, library, surahName, headingFont } = useSettings();
  const { track, playing, toggle, playSurah } = usePlayer();
  const navigate = useNavigate();
  const [surah, setSurah] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [meanings, setMeanings] = useState(null); // { key, texts }, or { key, failed }
  const [meaningAttempt, setMeaningAttempt] = useState(0);
  const lastScroll = useRef(0);

  const info = library.surahs[number - 1];
  const current = track?.surah.number === number;
  const activeIndex = current ? track.index : -1;

  useEffect(() => {
    if (!info) return;
    let stale = false;
    setSurah(null);
    setFailed(false);
    window.scrollTo(0, 0);
    fetchSurah(number).then(
      (data) => !stale && setSurah(data),
      () => !stale && setFailed(true),
    );
    return () => {
      stale = true;
    };
  }, [number, info, attempt]);

  // Loaded apart from the Arabic, so changing language keeps the page and scroll position.
  const needsMeaning = Boolean(info) && mode !== 'ar';
  const meaningKey = `${number}:${translation}`;
  const meaning = meanings?.key === meaningKey ? meanings : null;
  useEffect(() => {
    if (!needsMeaning) return;
    let stale = false;
    const key = `${number}:${translation}`;
    setMeanings(null);
    fetchTranslation(number, translation).then(
      (texts) => !stale && setMeanings({ key, texts }),
      () => !stale && setMeanings({ key, failed: true }),
    );
    return () => {
      stale = true;
    };
  }, [number, translation, needsMeaning, meaningAttempt]);

  // Follow along when playback runs on into the next surah.
  const playingNumber = track?.surah.number;
  const previousPlaying = useRef(playingNumber);
  useEffect(() => {
    if (previousPlaying.current === number && playingNumber === number + 1) {
      navigate(`/surah/${playingNumber}`, { replace: true });
    }
    previousPlaying.current = playingNumber;
  }, [playingNumber, number, navigate]);

  // Keep the current ayah in view, unless the listener has just scrolled away.
  useEffect(() => {
    const mark = () => (lastScroll.current = Date.now());
    window.addEventListener('wheel', mark, { passive: true });
    window.addEventListener('touchmove', mark, { passive: true });
    return () => {
      window.removeEventListener('wheel', mark);
      window.removeEventListener('touchmove', mark);
    };
  }, []);
  useEffect(() => {
    if (!surah || activeIndex < 1 || Date.now() - lastScroll.current < 6000) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(`ayah-${activeIndex}`)?.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
  }, [surah, activeIndex]);

  if (!info) return <Status message={t.notFound} action={t.back} onAction={() => navigate('/')} />;

  const name = surahName(info);
  const Icon = current && playing ? Pause : Play;

  return (
    <main className="mx-auto max-w-3xl px-4">
      <Link to="/" className="inline-flex min-h-12 items-center gap-2 font-medium text-cobalt">
        <ArrowLeft className="size-5 rtl:rotate-180" aria-hidden="true" />
        {t.back}
      </Link>
      <section className="glaze-panel mt-2 flex flex-wrap items-center justify-between gap-6 rounded-[2rem] px-6 py-8 text-white sm:px-10">
        <div>
          <h1 className={`text-4xl font-semibold ${headingFont}`}>{name}</h1>
          {lang === 'en' && <p className="mt-1 text-lg text-white/90">{info.meaning}</p>}
          <p className="mt-3 text-sm text-white/80">
            {t.verses(info.ayahCount)}, {t.revelation[info.revelation]}
          </p>
        </div>
        <button
          onClick={() => (current ? toggle() : playSurah(number))}
          className="glaze-white inline-flex min-h-16 items-center gap-3 rounded-full px-8 text-lg font-semibold text-cobalt-deep transition active:scale-[0.98]"
        >
          <Icon className="size-6 fill-current" />
          {current && playing ? t.pause : t.play}
        </button>
      </section>

      <section className="mt-6">
        <ListenOptions />
      </section>

      {surah && needsMeaning && meaning?.failed && (
        <Status message={t.translationError} action={t.retry} onAction={() => setMeaningAttempt((a) => a + 1)} />
      )}
      {failed ? (
        <Status message={t.loadError} action={t.retry} onAction={() => setAttempt((a) => a + 1)} />
      ) : !surah ? (
        <Status message={t.loading} />
      ) : (
        <ol className="mt-8 grid gap-3">
          {surah.ayahs.map((ayah, i) => (
            <Ayah
              key={ayah.number}
              ayah={ayah}
              meaning={meaning?.texts?.[i]}
              index={i}
              surahNumber={number}
              active={i === activeIndex}
              mode={mode}
              translation={translation}
              label={ayah.n ? t.playVerse(ayah.n) : t.playSurah('Bismillah')}
              onPlay={playSurah}
            />
          ))}
        </ol>
      )}

      <nav className="mt-8 flex justify-between gap-4 font-medium text-cobalt">
        {number > 1 ? <Link className="py-3" to={`/surah/${number - 1}`}>{t.previousSurah}</Link> : <span />}
        {number < 114 && <Link className="py-3" to={`/surah/${number + 1}`}>{t.nextSurah}</Link>}
      </nav>
    </main>
  );
}
