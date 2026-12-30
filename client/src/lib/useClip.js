import { useCallback, useEffect, useState } from 'react';

// Plays single recordings outside the main player, whose bar would name the verse.
export function useClip() {
  const [audio] = useState(() => new Audio());
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  const stop = useCallback(() => audio.pause(), [audio]);
  const play = useCallback(
    (url) => {
      setFailed(false);
      audio.src = url;
      audio.play().catch(() => {}); // A real failure arrives as an "error" event.
    },
    [audio],
  );

  useEffect(() => {
    const on = {
      play: () => setPlaying(true),
      pause: () => setPlaying(false),
      ended: () => setPlaying(false),
      error: () => {
        setPlaying(false);
        setFailed(true);
      },
    };
    for (const [name, fn] of Object.entries(on)) audio.addEventListener(name, fn);
    return () => {
      for (const [name, fn] of Object.entries(on)) audio.removeEventListener(name, fn);
      audio.pause();
    };
  }, [audio]);

  return { play, stop, playing, failed };
}
