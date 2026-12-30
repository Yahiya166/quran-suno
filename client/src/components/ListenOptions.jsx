import { useId } from 'react';
import { useSettings } from '../context/SettingsContext.jsx';

export default function ListenOptions() {
  const { t, lang, mode, reciter, translation, library, update } = useSettings();
  const id = useId();

  return (
    <div>
      <fieldset>
        <legend className="mb-3 font-medium">{t.howToListen}</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {Object.entries(t.modes).map(([key, [title, detail]]) => (
            <label
              key={key}
              className="glaze-white block rounded-2xl p-4 transition has-checked:bg-turquoise-pale has-checked:bg-none has-checked:ring-2 has-checked:ring-turquoise has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-cobalt"
            >
              <input
                type="radio"
                name={id}
                className="sr-only"
                checked={mode === key}
                onChange={() => update({ mode: key })}
              />
              <span className="block font-semibold">{title}</span>
              <span className="mt-1 block text-sm text-slate">{detail}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-4 flex flex-wrap gap-x-8 gap-y-4">
        {mode !== 'ar' && (
          <label className="flex flex-wrap items-center gap-3">
            <span className="font-medium">{t.translationLanguage}</span>
            <select
              value={translation}
              onChange={(e) => update({ translation: e.target.value })}
              className="glaze-white min-h-12 rounded-xl px-4"
            >
              {Object.entries(library.translations).map(([code, { label }]) => (
                <option key={code} value={code} lang={code}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        )}
        {mode !== 'tr' && (
          <label className="flex flex-wrap items-center gap-3">
            <span className="font-medium">{t.reciter}</span>
            <select
              value={reciter}
              onChange={(e) => update({ reciter: e.target.value })}
              className="glaze-white min-h-12 rounded-xl px-4"
            >
              {library.reciters.map((r) => (
                <option key={r.id} value={r.id}>
                  {lang === 'ur' ? r.nameUr : r.name}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
    </div>
  );
}
