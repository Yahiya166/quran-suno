import { Link } from 'react-router';
import { useSettings } from '../context/SettingsContext.jsx';

const LANGUAGES = { en: 'English', ur: 'اردو' };

export default function Header() {
  const { t, lang, update } = useSettings();
  return (
    <header className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
      <Link to="/" className="flex items-center gap-3 text-lg font-semibold">
        <img src="/icon.svg" alt="" className="size-10" />
        {t.appName}
      </Link>
      <div className="glaze-white flex rounded-full p-1">
        {Object.entries(LANGUAGES).map(([code, label]) => (
          <button
            key={code}
            lang={code}
            aria-pressed={lang === code}
            onClick={() => update({ lang: code })}
            className={`min-h-11 rounded-full px-4 text-sm font-medium transition ${lang === code ? 'glaze text-white' : 'text-slate hover:text-ink'}`}
          >
            {label}
          </button>
        ))}
      </div>
    </header>
  );
}
