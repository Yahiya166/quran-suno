import { usePlayer } from '../context/PlayerContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { verseAt } from '../lib/places.js';
import ListenCard from './ListenCard.jsx';

export default function SurahCard({ surah, note }) {
  const { t, lang, surahName } = useSettings();
  const { track, progress, playSurah } = usePlayer();
  const { number, meaning, ayahCount } = surah;
  const saved = progress[`surah:${number}`];
  const about = note ?? (lang === 'en' ? `${meaning}, ${t.verses(ayahCount)}` : t.verses(ayahCount));

  return (
    <ListenCard
      number={number}
      name={surahName(surah)}
      note={saved?.index > 0 ? t.continueFrom([t.verse(verseAt(saved))]) : about}
      to={`/surah/${number}`}
      current={track?.surah.number === number && !track.hidayat}
      onPlay={() => playSurah(number)}
    />
  );
}
