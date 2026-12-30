import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { plainArabic } from '../lib/search.js';
import { load, save } from '../lib/storage.js';
import { strings } from '../lib/strings.js';

const SettingsContext = createContext(null);
export const useSettings = () => useContext(SettingsContext);

const MODES = ['both', 'ar', 'tr'];
const deviceLang = () => (navigator.language?.startsWith('ur') ? 'ur' : 'en');

function initialSettings(library) {
  const saved = load('settings', {});
  return {
    lang: strings[saved.lang] ? saved.lang : deviceLang(),
    mode: MODES.includes(saved.mode) ? saved.mode : 'both',
    // Follows the app language until the listener picks one.
    translation: Object.hasOwn(library.translations, saved.translation) ? saved.translation : null,
    reciter: library.reciters.some((r) => r.id === saved.reciter) ? saved.reciter : library.reciters[0].id,
  };
}

export function SettingsProvider({ library, children }) {
  const [settings, setSettings] = useState(() => initialSettings(library));

  useEffect(() => {
    save('settings', settings);
    document.documentElement.lang = settings.lang;
    document.documentElement.dir = settings.lang === 'ur' ? 'rtl' : 'ltr';
  }, [settings]);

  const value = useMemo(
    () => ({
      ...settings,
      translation: settings.translation ?? settings.lang,
      library,
      t: strings[settings.lang],
      // Nastaliq is much taller than Latin type, so it always brings its own line height.
      headingFont: settings.lang === 'ur' ? 'font-urdu leading-[2.1]' : 'leading-tight tracking-tight',
      surahName: (s) => (settings.lang === 'ur' ? plainArabic(s.arabicName) : s.name),
      update: (patch) => setSettings((s) => ({ ...s, ...patch })),
    }),
    [settings, library],
  );
  return <SettingsContext value={value}>{children}</SettingsContext>;
}
