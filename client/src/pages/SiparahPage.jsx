import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import BackLink from '../components/BackLink.jsx';
import ListenHero from '../components/ListenHero.jsx';
import ListenOptions from '../components/ListenOptions.jsx';
import Status from '../components/Status.jsx';
import Verses from '../components/Verses.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { usePageMeta } from '../lib/pageMeta.js';
import { savedInSiparah, siparahSections, siparahStart, verseAt } from '../lib/places.js';

export default function SiparahPage() {
  const number = Number(useParams().number);
  const { t, list, library, siparahs, surahName, placeName, headingFont } = useSettings();
  const { surahs } = library;
  const { track, progress, playSiparah } = usePlayer();
  const navigate = useNavigate();
  const exists = Boolean(siparahs[number - 1]);
  const saved = savedInSiparah(siparahs, progress, number);
  const sections = useMemo(() => (exists ? siparahSections(siparahs, surahs, number) : []), [exists, siparahs, surahs, number]);
  const playVerse = useCallback((surah, index) => playSiparah(number, { surah, index }), [playSiparah, number]);

  usePageMeta(exists && t.meta.siparah(number));

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [number]);

  // Follow along when playback runs on into the next siparah.
  const playingNumber = track?.siparah;
  const previousPlaying = useRef(playingNumber);
  useEffect(() => {
    if (previousPlaying.current === number && playingNumber === number + 1) {
      navigate(`/siparah/${playingNumber}`, { replace: true });
    }
    previousPlaying.current = playingNumber;
  }, [playingNumber, number, navigate]);

  if (!exists) return <Status message={t.notFound} action={t.back[list]} onAction={() => navigate('/')} />;

  const start = siparahStart(siparahs, number);
  const atStart = saved?.surah === start.surah && saved.index === start.index;

  return (
    <main className="mx-auto max-w-3xl px-4">
      <BackLink />
      <ListenHero
        title={t.siparah(number)}
        detail={t.startsAt(placeName(start))}
        current={playingNumber === number}
        resumeAt={saved && !atStart ? placeName(saved) : null}
        onPlay={() => playSiparah(number)}
        onStartOver={() => playSiparah(number, start)}
      />
      <section className="mt-6">
        <ListenOptions />
      </section>
      {sections.map(({ surah, from, to }, i) => (
        <section key={`${number}:${surah}`} className="mt-10">
          <h2 className={`text-2xl font-semibold ${headingFont}`}>{surahName(surahs[surah - 1])}</h2>
          <p className="mt-1 mb-4 text-slate">
            {t.verseRange(Math.max(1, verseAt({ surah, index: from })), verseAt({ surah, index: to }))}
          </p>
          <Verses surahNumber={surah} from={from} to={to} scrollToFirst={i > 0} onPlay={playVerse} />
        </section>
      ))}
      <nav className="mt-8 flex justify-between gap-4 font-medium text-cobalt">
        {number > 1 ? <Link className="py-3" to={`/siparah/${number - 1}`}>{t.previousSiparah}</Link> : <span />}
        {number < 30 && <Link className="py-3" to={`/siparah/${number + 1}`}>{t.nextSiparah}</Link>}
      </nav>
    </main>
  );
}
