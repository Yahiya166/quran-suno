import { LoaderCircle, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { Link } from 'react-router';
import { usePlayer } from '../context/PlayerContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';

export default function PlayerBar() {
  const { t, surahName } = useSettings();
  const { track, playing, buffering, error, toggle, step, seekTo, retry } = usePlayer();
  if (!track && !error) return null;

  const total = track?.surah.ayahs.length ?? 0;
  const label = track && t.verseOf(track.surah.ayahs[track.index].n, track.surah.ayahCount);
  const PlayIcon = playing ? (buffering ? LoaderCircle : Pause) : Play;
  const single = Boolean(track?.hidayat); // One verse: nothing to skip or seek to.
  const round = 'grid place-items-center rounded-full transition active:scale-95';

  return (
    <div className="fixed inset-x-0 bottom-0 z-10 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="glaze-panel mx-auto max-w-3xl rounded-3xl px-4 pt-3 pb-4 text-white sm:px-6">
        {error && (
          <p role="alert" className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
            {track ? t.audioError : t.loadError}
            <button onClick={retry} className="min-h-11 rounded-full bg-white px-4 font-medium text-cobalt-deep">
              {t.retry}
            </button>
          </p>
        )}
        {track && (
          <>
            <div className="flex items-center justify-between gap-3">
              <Link to={track.siparah ? `/siparah/${track.siparah}` : `/surah/${track.surah.number}`} className="min-w-0 py-1">
                <span className="block truncate font-semibold">{surahName(track.surah)}</span>
                <span className="block text-sm text-white/80">{label}</span>
              </Link>
              {/* Media controls keep the same left-to-right order in every language. */}
              <div dir="ltr" className="flex items-center gap-1 sm:gap-2">
                <button aria-label={t.previous} onClick={() => step(-1)} disabled={single || track.index === 0} className={`${round} size-12 hover:bg-white/15 disabled:opacity-40`}>
                  <SkipBack className="size-6" />
                </button>
                <button aria-label={playing ? t.pause : t.play} onClick={error ? retry : toggle} className={`${round} glaze-white size-16 text-cobalt-deep`}>
                  <PlayIcon className={`size-7 ${playing && buffering ? 'animate-spin' : 'fill-current'}`} />
                </button>
                <button aria-label={t.next} onClick={() => step(1)} disabled={single || track.index === total - 1} className={`${round} size-12 hover:bg-white/15 disabled:opacity-40`}>
                  <SkipForward className="size-6" />
                </button>
              </div>
            </div>
            {!single && <input
              dir="ltr"
              type="range"
              min={0}
              max={total - 1}
              value={track.index}
              onChange={(e) => seekTo(Number(e.target.value))}
              aria-label={t.position}
              aria-valuetext={label}
              className="mt-2 block h-6 w-full cursor-pointer accent-turquoise"
            />}
          </>
        )}
      </div>
    </div>
  );
}
