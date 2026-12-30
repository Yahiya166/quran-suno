import { useEffect, useRef } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import BackLink from '../components/BackLink.jsx';
import ListenHero from '../components/ListenHero.jsx';
import ListenOptions from '../components/ListenOptions.jsx';
import Status from '../components/Status.jsx';
import Verses from '../components/Verses.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { usePageMeta } from '../lib/pageMeta.js';
import { verseAt } from '../lib/places.js';
import { plainArabic } from '../lib/search.js';

export default function SurahPage() {
  const number = Number(useParams().number);
  const { t, lang, list, library, surahName } = useSettings();
  const { track, progress, playSurah } = usePlayer();
  const navigate = useNavigate();
  const info = library.surahs[number - 1];
  const saved = progress[`surah:${number}`];

  usePageMeta(info && t.meta.surah(info, plainArabic(info.arabicName)));

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [number]);

  // Follow along when playback runs on into the next surah.
  const playingNumber = track?.surah.number;
  const previousPlaying = useRef(playingNumber);
  useEffect(() => {
    if (previousPlaying.current === number && playingNumber === number + 1 && !track.hidayat) {
      navigate(`/surah/${playingNumber}`, { replace: true });
    }
    previousPlaying.current = playingNumber;
  }, [playingNumber, number, navigate, track]);

  if (!info) return <Status message={t.notFound} action={t.back[list]} onAction={() => navigate('/')} />;

  return (
    <main className="mx-auto max-w-3xl px-4">
      <BackLink />
      <ListenHero
        title={surahName(info)}
        subtitle={lang === 'en' && info.meaning}
        detail={`${t.verses(info.ayahCount)}, ${t.revelation[info.revelation]}`}
        current={playingNumber === number && !track.hidayat}
        resumeAt={saved?.index > 0 ? [t.verse(verseAt(saved))] : null}
        onPlay={() => playSurah(number)}
        onStartOver={() => playSurah(number, 0)}
      />
      <section className="mt-6 mb-8">
        <ListenOptions />
      </section>
      <Verses key={number} surahNumber={number} onPlay={playSurah} />
      <nav className="mt-8 flex justify-between gap-4 font-medium text-cobalt">
        {number > 1 ? <Link className="py-3" to={`/surah/${number - 1}`}>{t.previousSurah}</Link> : <span />}
        {number < 114 && <Link className="py-3" to={`/surah/${number + 1}`}>{t.nextSurah}</Link>}
      </nav>
    </main>
  );
}
