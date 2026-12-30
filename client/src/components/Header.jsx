import { Link, NavLink } from 'react-router';
import { useSettings } from '../context/SettingsContext.jsx';

const LANGUAGES = { en: 'English', ur: 'اردو' };

export default function Header() {
  const { t, lang, update } = useSettings();
  return (
    <header className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-4">
      <Link to="/" className="me-auto flex items-center gap-3 text-lg font-semibold">
        <img src="/icon.svg" alt="" className="size-10" />
        {t.appName}
      </Link>
      <nav className="flex gap-4">
        {Object.entries(t.pages).map(([path, label]) => (
          <NavLink
            key={path}
            to={`/${path}`}
            className={({ isActive }) => `inline-flex min-h-11 items-center font-medium text-cobalt ${isActive ? 'underline underline-offset-8' : ''}`}
          >
            {label}
          </NavLink>
        ))}
      </nav>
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
