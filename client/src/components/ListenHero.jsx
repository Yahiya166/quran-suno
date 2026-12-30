import { Pause, Play } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';

// Title and play button of a surah or siparah. `resumeAt` names the saved place, if there is one.
export default function ListenHero({ title, subtitle, detail, current, resumeAt, onPlay, onStartOver }) {
  const { t, headingFont } = useSettings();
  const { playing, toggle } = usePlayer();
  const active = current && playing;
  const Icon = active ? Pause : Play;

  return (
    <section className="glaze-panel mt-2 flex flex-wrap items-center justify-between gap-6 rounded-[2rem] px-6 py-8 text-white sm:px-10">
      <div>
        <h1 className={`text-4xl font-semibold ${headingFont}`}>{title}</h1>
        {subtitle && <p className="mt-1 text-lg text-white/90">{subtitle}</p>}
        <p className="mt-3 text-sm text-white/80">{detail}</p>
      </div>
      <div className="flex flex-col items-center gap-1">
        <button
          onClick={current ? toggle : onPlay}
          className="glaze-white inline-flex min-h-16 items-center gap-3 rounded-full px-8 text-lg font-semibold text-cobalt-deep transition active:scale-[0.98]"
        >
          <Icon className="size-6 shrink-0 fill-current" />
          {active ? t.pause : resumeAt ? t.continueFrom(resumeAt) : t.play}
        </button>
        {resumeAt && (
          <button onClick={onStartOver} className="min-h-11 px-4 text-sm font-medium underline underline-offset-4">
            {t.startOver}
          </button>
        )}
      </div>
    </section>
  );
}
