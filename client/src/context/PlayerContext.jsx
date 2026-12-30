import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { fetchSurah } from '../lib/api.js';
import { load, save } from '../lib/storage.js';
import { useSettings } from './SettingsContext.jsx';

const PlayerContext = createContext(null);
export const usePlayer = () => useContext(PlayerContext);

// What is heard for each ayah, in order.
const PARTS = { both: ['ar', 'tr'], ar: ['ar'], tr: ['tr'] };

export function PlayerProvider({ children }) {
  const settings = useSettings();
  const { mode, translation, reciter, surahName } = settings;
  const [track, setTrack] = useState(null); // { surah, index, part }
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [error, setError] = useState(false);
  const [lastHeard, setLastHeard] = useState(() => load('lastHeard', null)); // { surah, index }

  const [audio] = useState(() => new Audio());
  const [preloader] = useState(() => new Audio());
  const trackRef = useRef(null);
  const requestRef = useRef(0);
  // Audio events outlive renders, so they read the current settings from here.
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const urlFor = useCallback(({ surah, index, part }) => {
    const { library, translation, reciter } = settingsRef.current;
    const voice = part === 'ar' ? library.reciters.find((r) => r.id === reciter) : library.translations[translation];
    return `${library.audioBase}/${voice.bitrate}/${voice.id}/${surah.ayahs[index].number}.mp3`;
  }, []);

  const following = useCallback(({ surah, index, part }) => {
    const parts = PARTS[settingsRef.current.mode];
    const nextPart = parts[parts.indexOf(part) + 1];
    if (parts.includes(part) && nextPart) return { surah, index, part: nextPart };
    return index + 1 < surah.ayahs.length ? { surah, index: index + 1, part: parts[0] } : null;
  }, []);

  const start = useCallback(() => {
    setPlaying(true);
    setError(false);
    audio.play().catch((err) => {
      if (err.name === 'NotAllowedError') setPlaying(false);
    });
  }, [audio]);

  const goTo = useCallback(
    (next, autoplay = true) => {
      trackRef.current = next;
      setTrack(next);
      const heard = { surah: next.surah.number, index: next.index };
      setLastHeard(heard);
      save('lastHeard', heard);
      audio.src = urlFor(next);
      if (autoplay) start();
      const upcoming = following(next);
      if (upcoming) preloader.src = urlFor(upcoming);
    },
    [audio, preloader, urlFor, following, start],
  );

  const playSurah = useCallback(
    async (number, index = 0) => {
      const request = ++requestRef.current;
      audio.pause();
      setError(false);
      setBuffering(true);
      try {
        const surah = await fetchSurah(number);
        if (request !== requestRef.current) return;
        goTo({ surah, index: Math.min(index, surah.ayahs.length - 1), part: PARTS[settingsRef.current.mode][0] });
      } catch {
        if (request !== requestRef.current) return;
        setBuffering(false);
        setError(true);
      }
    },
    [audio, goTo],
  );

  const seekTo = useCallback(
    (index) => {
      const { surah } = trackRef.current;
      const clamped = Math.max(0, Math.min(index, surah.ayahs.length - 1));
      goTo({ surah, index: clamped, part: PARTS[settingsRef.current.mode][0] }, !audio.paused || audio.ended);
    },
    [audio, goTo],
  );

  const step = useCallback((by) => seekTo(trackRef.current.index + by), [seekTo]);

  const toggle = useCallback(() => {
    if (audio.paused) start();
    else audio.pause();
  }, [audio, start]);

  const retry = useCallback(() => {
    if (trackRef.current) goTo(trackRef.current);
    else setError(false);
  }, [goTo]);

  useEffect(() => {
    preloader.preload = 'auto';
    const on = {
      // Reaching the end of a file also fires "pause"; only a real pause should show as one.
      pause: () => !audio.ended && setPlaying(false),
      play: () => setPlaying(true),
      waiting: () => setBuffering(true),
      loadstart: () => setBuffering(true),
      canplay: () => setBuffering(false),
      playing: () => setBuffering(false),
      error: () => {
        setBuffering(false);
        setPlaying(false);
        setError(true);
      },
      ended: () => {
        const next = following(trackRef.current);
        if (next) return goTo(next);
        const { number } = trackRef.current.surah;
        if (number < 114) playSurah(number + 1);
        else setPlaying(false);
      },
    };
    for (const [name, fn] of Object.entries(on)) audio.addEventListener(name, fn);
    return () => {
      for (const [name, fn] of Object.entries(on)) audio.removeEventListener(name, fn);
      audio.pause();
    };
  }, [audio, preloader, following, goTo, playSurah]);

  // When the choice of voice changes mid-verse, restart that verse with the new choice.
  useEffect(() => {
    const current = trackRef.current;
    if (!current) return;
    const parts = PARTS[mode];
    const next = parts.includes(current.part) ? current : { ...current, part: parts[0] };
    if (urlFor(next) !== audio.src) goTo(next, !audio.paused);
  }, [mode, translation, reciter, audio, urlFor, goTo]);

  // Lock screen and headphone controls.
  useEffect(() => {
    if (!track || !('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: surahName(track.surah),
      artist: settings.t.verseOf(track.surah.ayahs[track.index].n, track.surah.ayahCount),
      album: settings.t.appName,
    });
    const actions = { play: start, pause: () => audio.pause(), previoustrack: () => step(-1), nexttrack: () => step(1) };
    for (const [name, fn] of Object.entries(actions)) navigator.mediaSession.setActionHandler(name, fn);
  }, [track, settings.t, surahName, audio, start, step]);

  const value = useMemo(
    () => ({ track, playing, buffering, error, lastHeard, playSurah, seekTo, step, toggle, retry }),
    [track, playing, buffering, error, lastHeard, playSurah, seekTo, step, toggle, retry],
  );
  return <PlayerContext value={value}>{children}</PlayerContext>;
}
