import { usePlayer } from '../context/PlayerContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { savedInSiparah, siparahStart } from '../lib/places.js';
import ListenCard from './ListenCard.jsx';

export default function SiparahCard({ number }) {
  const { t, siparahs, placeName } = useSettings();
  const { track, progress, playSiparah } = usePlayer();
  const saved = savedInSiparah(siparahs, progress, number);

  return (
    <ListenCard
      number={number}
      name={t.siparah(number)}
      note={saved ? t.continueFrom(placeName(saved)) : t.startsAt(placeName(siparahStart(siparahs, number)))}
      to={`/siparah/${number}`}
      current={track?.siparah === number}
      onPlay={() => playSiparah(number)}
    />
  );
}
