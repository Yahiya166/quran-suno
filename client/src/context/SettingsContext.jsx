import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { verseAt } from '../lib/places.js';
import { plainArabic } from '../lib/search.js';
import { load, save } from '../lib/storage.js';
import { strings } from '../lib/strings.js';

const SettingsContext = createContext(null);
export const useSettings = () => useContext(SettingsContext);

const MODES = ['both', 'ar', 'tr'];
const LISTS = ['surah', 'siparah'];
const DEFAULT_COUNTRY = 'pakistan';
const DEFAULT_TRANSLATION = 'ur';
const deviceLang = () => (navigator.language?.startsWith('ur') ? 'ur' : 'en');

function initialSettings(library) {
  const saved = load('settings', {});
  return {
    lang: strings[saved.lang] ? saved.lang : deviceLang(),
    mode: MODES.includes(saved.mode) ? saved.mode : 'both',
    list: LISTS.includes(saved.list) ? saved.list : 'surah',
    // Printed copies start some siparahs at different verses, depending on the country.
    country: Object.hasOwn(library.siparahs, saved.country) ? saved.country : DEFAULT_COUNTRY,
    // Urdu until the listener picks another, whatever the app language is.
    translation: Object.hasOwn(library.translations, saved.translation) ? saved.translation : DEFAULT_TRANSLATION,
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

  const value = useMemo(() => {
    const t = strings[settings.lang];
    const surahName = (s) => (settings.lang === 'ur' ? plainArabic(s.arabicName) : s.name);
    return {
      ...settings,
      library,
      siparahs: library.siparahs[settings.country],
      t,
      // Nastaliq is much taller than Latin type, so it always brings its own line height.
      headingFont: settings.lang === 'ur' ? 'font-urdu leading-[2.1]' : 'leading-tight tracking-tight',
      surahName,
      placeName: (place) => [surahName(library.surahs[place.surah - 1]), t.verse(verseAt(place))],
      update: (patch) => setSettings((s) => ({ ...s, ...patch })),
    };
  }, [settings, library]);
  return <SettingsContext value={value}>{children}</SettingsContext>;
}
