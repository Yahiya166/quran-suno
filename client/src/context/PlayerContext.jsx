import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { fetchSurah } from '../lib/api.js';
import { audioUrl } from '../lib/audio.js';
import { savedInSiparah, siparahAt, siparahStart } from '../lib/places.js';
import { load, save } from '../lib/storage.js';
import { useSettings } from './SettingsContext.jsx';

const PlayerContext = createContext(null);
export const usePlayer = () => useContext(PlayerContext);

// What is heard for each ayah, in order.
const PARTS = { both: ['ar', 'tr'], ar: ['ar'], tr: ['tr'] };
// A hidayat is always heard with its translation.
const partsOf = ({ hidayat }, mode) => (hidayat ? PARTS.both : PARTS[mode]);

// Each surah and each siparah remembers its own place.
const progressKey = ({ siparah, surah }) => (siparah ? `siparah:${siparah}` : `surah:${surah}`);

function initialProgress() {
  const last = load('lastHeard', null);
  return load('progress', last ? { [progressKey(last)]: last } : {});
}

export function PlayerProvider({ children }) {
  const settings = useSettings();
  const { mode, translation, reciter, siparahs, surahName } = settings;
  const [track, setTrack] = useState(null); // { surah, index, part, siparah?, hidayat? }
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [error, setError] = useState(false);
  const [lastHeard, setLastHeard] = useState(() => load('lastHeard', null)); // { surah, index, siparah? }
  const [progress, setProgress] = useState(initialProgress); // { 'surah:2': { surah, index }, 'siparah:5': … }

  const [audio] = useState(() => new Audio());
  const [preloader] = useState(() => new Audio());
  const trackRef = useRef(null);
  const requestRef = useRef(0);
  const progressRef = useRef(progress);
  // Audio events outlive renders, so they read the current settings from here.
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const urlFor = useCallback(({ surah, index, part }) => {
    const { library, translation, reciter } = settingsRef.current;
    const voice = part === 'ar' ? library.reciters.find((r) => r.id === reciter) : library.translations[translation];
    return audioUrl(library, voice, surah.ayahs[index].number);
  }, []);

  // The same track moved to the start of another ayah, which can be in another siparah.
  const moveTo = useCallback((track, index) => {
    const { siparahs, mode } = settingsRef.current;
    const siparah = track.siparah && siparahAt(siparahs, { surah: track.surah.number, index });
    return { ...track, index, siparah, part: partsOf(track, mode)[0] };
  }, []);

  const following = useCallback(
    (current) => {
      const parts = partsOf(current, settingsRef.current.mode);
      const nextPart = parts[parts.indexOf(current.part) + 1];
      if (parts.includes(current.part) && nextPart) return { ...current, part: nextPart };
      if (current.hidayat || current.index + 1 >= current.surah.ayahs.length) return null;
      return moveTo(current, current.index + 1);
    },
    [moveTo],
  );

  const saveProgress = useCallback((key, place) => {
    const next = { ...progressRef.current, [key]: place };
    if (!place) delete next[key];
    progressRef.current = next;
    setProgress(next);
    save('progress', next);
  }, []);

  const saveLastHeard = useCallback((heard) => {
    setLastHeard(heard);
    save('lastHeard', heard);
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
      if (!next.hidayat) {
        const heard = { surah: next.surah.number, index: next.index, siparah: next.siparah };
        saveLastHeard(heard);
        saveProgress(progressKey(heard), { surah: heard.surah, index: heard.index });
      }
      audio.src = urlFor(next);
      if (autoplay) start();
      const upcoming = following(next);
      if (upcoming) preloader.src = urlFor(upcoming);
    },
    [audio, preloader, urlFor, following, start, saveLastHeard, saveProgress],
  );

  // place: { surah, index, siparah?, hidayat? }
  const playFrom = useCallback(
    async (place) => {
      const request = ++requestRef.current;
      audio.pause();
      setError(false);
      setBuffering(true);
      try {
        const surah = await fetchSurah(place.surah);
        if (request !== requestRef.current) return;
        goTo(moveTo({ ...place, surah }, Math.min(place.index, surah.ayahs.length - 1)));
      } catch {
        if (request !== requestRef.current) return;
        setBuffering(false);
        setError(true);
      }
    },
    [audio, goTo, moveTo],
  );

  // Both carry on from the saved place unless told where to start.
  const playSurah = useCallback(
    (number, index = progressRef.current[`surah:${number}`]?.index ?? 0) => playFrom({ surah: number, index }),
    [playFrom],
  );
  const playSiparah = useCallback(
    (number, place) => {
      const { siparahs } = settingsRef.current;
      const from = place ?? savedInSiparah(siparahs, progressRef.current, number) ?? siparahStart(siparahs, number);
      return playFrom({ ...from, siparah: number });
    },
    [playFrom],
  );

  const seekTo = useCallback(
    (index) => {
      const current = trackRef.current;
      if (current.hidayat) return;
      const clamped = Math.max(0, Math.min(index, current.surah.ayahs.length - 1));
      goTo(moveTo(current, clamped), !audio.paused || audio.ended);
    },
    [audio, goTo, moveTo],
  );

  const step = useCallback((by) => seekTo(trackRef.current.index + by), [seekTo]);

  const pause = useCallback(() => audio.pause(), [audio]);

  const toggle = useCallback(() => {
    if (audio.ended) goTo(moveTo(trackRef.current, trackRef.current.index));
    else if (audio.paused) start();
    else audio.pause();
  }, [audio, start, goTo, moveTo]);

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
        const current = trackRef.current;
        const next = following(current);
        if (!next && current.hidayat) return setPlaying(false);

        const { siparah } = current;
        const { siparahs } = settingsRef.current;
        const nextSurah = { surah: current.surah.number + 1, index: 0 };
        const nextSiparah = siparah && (next ? next.siparah : siparahAt(siparahs, nextSurah));
        const isLast = !next && nextSurah.surah > 114;
        // A finished surah or siparah starts from the beginning next time.
        const finished = isLast || (siparah ? nextSiparah !== siparah : !next);
        if (finished) saveProgress(progressKey({ siparah, surah: current.surah.number }), undefined);

        if (next) goTo(next);
        else if (!isLast) playFrom({ ...nextSurah, siparah: nextSiparah });
        else {
          saveLastHeard(null);
          setPlaying(false);
        }
      },
    };
    for (const [name, fn] of Object.entries(on)) audio.addEventListener(name, fn);
    return () => {
      for (const [name, fn] of Object.entries(on)) audio.removeEventListener(name, fn);
      audio.pause();
    };
  }, [audio, preloader, following, goTo, playFrom, saveLastHeard, saveProgress]);

  // When the choice of voice changes mid-verse, restart that verse with the new choice.
  useEffect(() => {
    const current = trackRef.current;
    if (!current) return;
    const parts = partsOf(current, mode);
    const next = parts.includes(current.part) ? current : { ...current, part: parts[0] };
    if (urlFor(next) !== audio.src) goTo(next, !audio.paused);
  }, [mode, translation, reciter, audio, urlFor, goTo]);

  // Another country's division can put the current verse in another siparah.
  useEffect(() => {
    const current = trackRef.current;
    if (!current?.siparah) return;
    const siparah = siparahAt(siparahs, { surah: current.surah.number, index: current.index });
    if (siparah === current.siparah) return;
    trackRef.current = { ...current, siparah };
    setTrack(trackRef.current);
  }, [siparahs]);

  // Lock screen and headphone controls.
  useEffect(() => {
    if (!track || !('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: surahName(track.surah),
      artist: settings.t.verseOf(track.surah.ayahs[track.index].n, track.surah.ayahCount),
      album: settings.t.appName,
    });
    const actions = { play: start, pause, previoustrack: () => step(-1), nexttrack: () => step(1) };
    for (const [name, fn] of Object.entries(actions)) navigator.mediaSession.setActionHandler(name, fn);
  }, [track, settings.t, surahName, pause, start, step]);

  const value = useMemo(
    () => ({
      track, playing, buffering, error, lastHeard, progress,
      playFrom, playSurah, playSiparah, seekTo, step, toggle, pause, retry,
    }),
    [track, playing, buffering, error, lastHeard, progress, playFrom, playSurah, playSiparah, seekTo, step, toggle, pause, retry],
  );
  return <PlayerContext value={value}>{children}</PlayerContext>;
}
