import { Play } from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import { usePlayer } from '../context/PlayerContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { fetchSurah, fetchTranslation } from '../lib/api.js';
import { scriptOf } from '../lib/scripts.js';
import Star from './Star.jsx';
import Status from './Status.jsx';

const Ayah = memo(function Ayah({ ayah, meaning, index, surahNumber, active, mode, translation, label, onPlay }) {
  const script = scriptOf(translation);
  return (
    <li id={`ayah-${surahNumber}-${index}`} className="scroll-mt-6">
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

// The text of a surah, or of its entries `from` to `to`, following along with playback.
// Give it a `key` that changes with the surah. `onPlay` must keep its identity between renders.
export default function Verses({ surahNumber, from = 0, to = Infinity, scrollToFirst = false, onPlay }) {
  const { t, mode, translation } = useSettings();
  const { track } = usePlayer();
  const [surah, setSurah] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [meanings, setMeanings] = useState(null); // { translation, texts }, or { translation, failed }
  const [meaningAttempt, setMeaningAttempt] = useState(0);
  const lastScroll = useRef(0);

  const activeIndex = track?.surah.number === surahNumber ? track.index : -1;

  useEffect(() => {
    let stale = false;
    setFailed(false);
    fetchSurah(surahNumber).then(
      (data) => !stale && setSurah(data),
      () => !stale && setFailed(true),
    );
    return () => {
      stale = true;
    };
  }, [surahNumber, attempt]);

  // Loaded apart from the Arabic, so changing language keeps the page and scroll position.
  const needsMeaning = mode !== 'ar';
  const meaning = meanings?.translation === translation ? meanings : null;
  useEffect(() => {
    if (!needsMeaning) return;
    let stale = false;
    setMeanings(null);
    fetchTranslation(surahNumber, translation).then(
      (texts) => !stale && setMeanings({ translation, texts }),
      () => !stale && setMeanings({ translation, failed: true }),
    );
    return () => {
      stale = true;
    };
  }, [surahNumber, translation, needsMeaning, meaningAttempt]);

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
    if (!surah || activeIndex < 0 || Date.now() - lastScroll.current < 6000) return;
    if (activeIndex === from && !scrollToFirst) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document
      .getElementById(`ayah-${surahNumber}-${activeIndex}`)
      ?.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
  }, [surah, surahNumber, activeIndex, from, scrollToFirst]);

  if (failed) return <Status message={t.loadError} action={t.retry} onAction={() => setAttempt((a) => a + 1)} />;
  if (!surah) return <Status message={t.loading} />;

  return (
    <>
      {needsMeaning && meaning?.failed && (
        <Status message={t.translationError} action={t.retry} onAction={() => setMeaningAttempt((a) => a + 1)} />
      )}
      <ol className="grid gap-3">
        {surah.ayahs.map(
          (ayah, i) =>
            i >= from &&
            i <= to && (
              <Ayah
                key={ayah.number}
                ayah={ayah}
                meaning={meaning?.texts?.[i]}
                index={i}
                surahNumber={surahNumber}
                active={i === activeIndex}
                mode={mode}
                translation={translation}
                label={ayah.n ? t.playVerse(ayah.n) : t.playSurah('Bismillah')}
                onPlay={onPlay}
              />
            ),
        )}
      </ol>
    </>
  );
}
