import { Pause, Play } from 'lucide-react';
import { Link } from 'react-router';
import { usePlayer } from '../context/PlayerContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import Star from './Star.jsx';

export default function SurahCard({ surah, note }) {
  const { t, lang, surahName } = useSettings();
  const { track, playing, toggle, playSurah } = usePlayer();
  const current = track?.surah.number === surah.number;
  const name = surahName(surah);
  const Icon = current && playing ? Pause : Play;

  return (
    <li className={`glaze-white relative flex items-center gap-3 rounded-2xl p-3 transition hover:-translate-y-0.5 ${current ? 'ring-2 ring-turquoise' : ''}`}>
      <Star>{surah.number}</Star>
      <div className="min-w-0 flex-1">
        {/* The link covers the whole card; the play button sits above it. */}
        <Link to={`/surah/${surah.number}`} className="font-semibold after:absolute after:inset-0 after:rounded-2xl">
          {name}
        </Link>
        <p className="text-sm text-slate">
          {note ?? (lang === 'en' ? `${surah.meaning}, ${t.verses(surah.ayahCount)}` : t.verses(surah.ayahCount))}
        </p>
      </div>
      <button
        aria-label={current && playing ? t.pause : t.playSurah(name)}
        onClick={() => (current ? toggle() : playSurah(surah.number))}
        className="glaze relative grid size-12 shrink-0 place-items-center rounded-full text-white transition active:scale-95"
      >
        <Icon className="size-5 fill-current" />
      </button>
    </li>
  );
}
