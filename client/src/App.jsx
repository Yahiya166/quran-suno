import { useCallback, useEffect, useState } from 'react';
import { Route, Routes } from 'react-router';
import Header from './components/Header.jsx';
import PlayerBar from './components/PlayerBar.jsx';
import Status from './components/Status.jsx';
import { PlayerProvider } from './context/PlayerContext.jsx';
import { SettingsProvider, useSettings } from './context/SettingsContext.jsx';
import { fetchLibrary } from './lib/api.js';
import { strings } from './lib/strings.js';
import HidayatPage from './pages/HidayatPage.jsx';
import Home from './pages/Home.jsx';
import JourneyPage from './pages/JourneyPage.jsx';
import SiparahPage from './pages/SiparahPage.jsx';
import SurahPage from './pages/SurahPage.jsx';

function Footer() {
  const { t, library, translation } = useSettings();
  return <footer className="mx-auto max-w-5xl px-4 pt-16 pb-48 text-sm text-slate">{t.credits(library.translations[translation])}</footer>;
}

export default function App() {
  const [library, setLibrary] = useState(null);
  const [failed, setFailed] = useState(false);

  const loadLibrary = useCallback(() => {
    setFailed(false);
    fetchLibrary().then(setLibrary, () => setFailed(true));
  }, []);
  useEffect(loadLibrary, [loadLibrary]);

  if (failed) return <Status message={strings.en.loadError} action={strings.en.retry} onAction={loadLibrary} />;
  if (!library) return <Status message={strings.en.loading} />;

  return (
    <SettingsProvider library={library}>
      <PlayerProvider>
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/surah/:number" element={<SurahPage />} />
          <Route path="/siparah/:number" element={<SiparahPage />} />
          <Route path="/hidayat" element={<HidayatPage />} />
          <Route path="/journey" element={<JourneyPage />} />
          <Route path="*" element={<SurahPage />} />
        </Routes>
        <Footer />
        <PlayerBar />
      </PlayerProvider>
    </SettingsProvider>
  );
}
