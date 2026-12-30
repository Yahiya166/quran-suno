import { Check, Pause, Volume2 } from 'lucide-react';
import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { usePlayer } from '../context/PlayerContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { audioUrl } from '../lib/audio.js';
import { useClip } from '../lib/useClip.js';

const ARABIC = { lang: 'ar', dir: 'rtl' };

// Give it a new `key` for each question.
export default function JourneyQuestion({ question, position, total, isLast, onAnswer, onNext }) {
  const { t, reciter, library, placeName, headingFont } = useSettings();
  const { playing: playerPlaying } = usePlayer();
  const { play, stop, playing, failed } = useClip();
  const [chosen, setChosen] = useState(null); // an option, or 'unsure'
  const heading = useRef(null);
  const nextButton = useRef(null);

  const { skill, ask, rule, prompt, options, again } = question;
  const words = t.journey;
  const answered = chosen !== null;

  const recited = prompt.ayah?.number;
  // Once answered, a word can be heard in the verse it comes from.
  const verse = recited ?? (answered ? question.verse : undefined);
  const listen = useCallback(() => {
    const voice = library.reciters.find((r) => r.id === reciter);
    play(audioUrl(library, voice, verse));
  }, [play, library, reciter, verse]);

  useEffect(() => {
    if (recited) listen();
  }, [recited, listen]);
  useEffect(() => {
    heading.current.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);
  useEffect(() => {
    if (playerPlaying) stop();
  }, [playerPlaying, stop]);
  // Answering disables the button that had the focus, so move it on.
  useEffect(() => {
    if (answered) nextButton.current.focus();
  }, [answered]);

  const choose = (option) => {
    setChosen(option);
    onAnswer({ skill, right: option.right === true });
  };

  const optionText = ({ arabic, parts, letters, letter, mark, label }) => {
    if (arabic || parts) {
      return <span {...ARABIC} className="min-w-0 flex-1 font-quran text-3xl leading-[2]">{arabic ?? parts.join(' + ')}</span>;
    }
    let name = words.letters[letter];
    if (label) name = words.labels[label];
    else if (letters) name = words.spelled(letters.map((l) => words.letters[l]));
    else if (mark) name = words.marked(name, words.marks[mark]);
    return <span className="min-w-0 flex-1 text-lg font-semibold">{name}</span>;
  };
  // The right answer is highlighted; a different choice is never marked as wrong.
  const optionTone = (option) => {
    if (!answered) return 'glaze-white hover:ring-2 hover:ring-turquoise/40';
    if (option.right) return 'bg-turquoise-pale ring-2 ring-turquoise';
    return option === chosen ? 'glaze-white ring-2 ring-slate/30' : 'glaze-white opacity-60';
  };

  return (
    <section>
      <div className="flex items-center gap-4">
        <div className="flex flex-1 gap-1.5" aria-hidden="true">
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={`h-2 flex-1 rounded-full ${i <= position ? 'bg-turquoise' : 'bg-cobalt/15'}`} />
          ))}
        </div>
        <span className="text-sm text-slate">{again ? words.onceMore : words.step(position + 1, total)}</span>
      </div>

      <h1 ref={heading} tabIndex={-1} className={`mt-8 text-2xl font-semibold outline-none sm:text-3xl ${headingFont}`}>
        {words.questions[ask]}
      </h1>
      {prompt.arabic && (
        <p {...ARABIC} className="glaze-white mt-5 rounded-2xl p-5 text-center font-quran text-5xl leading-[2.2] sm:text-6xl sm:leading-[2.2]">
          {prompt.arabic}
        </p>
      )}
      {prompt.parts && (
        <p {...ARABIC} className="glaze-white mt-5 flex items-center justify-center gap-4 rounded-2xl p-5 font-quran text-5xl leading-[2.2] sm:gap-6">
          {prompt.parts.map((part, i) => (
            <Fragment key={i}>
              {i > 0 && <span className="font-sans text-2xl text-slate" aria-hidden="true">+</span>}
              <span>{part}</span>
            </Fragment>
          ))}
        </p>
      )}
      {recited && (
        <button
          onClick={playing ? stop : listen}
          className="glaze mt-5 inline-flex min-h-14 items-center gap-3 rounded-full px-7 text-lg font-semibold text-white transition active:scale-[0.98]"
        >
          {playing ? <Pause className="size-5 fill-current" /> : <Volume2 className="size-5" />}
          {playing ? t.pause : words.listen}
        </button>
      )}
      {failed && <p role="alert" className="mt-3 text-sm text-slate">{t.audioError}</p>}

      <ul className={`mt-6 grid gap-3 ${ask === 'listen' ? '' : 'sm:grid-cols-2'}`}>
        {options.map((option) => (
          <li key={option.id}>
            <button
              disabled={answered}
              onClick={() => choose(option)}
              className={`flex h-full min-h-16 w-full items-center gap-3 rounded-2xl px-5 py-3 text-start transition disabled:cursor-default ${optionTone(option)}`}
            >
              {optionText(option)}
              {answered && option.right && <Check className="size-6 shrink-0 text-cobalt" aria-label={words.answer} />}
            </button>
          </li>
        ))}
      </ul>

      <div role="status">
        {answered && (
          <p className="mt-6 text-lg">
            <strong className="font-semibold">{chosen.right ? words.right : chosen === 'unsure' ? words.unsureReply : words.close}</strong>{' '}
            {recited && words.from([placeName({ surah: prompt.surah, index: 0 })[0], t.verse(prompt.ayah.n)])}
          </p>
        )}
        {answered && words.rules[rule] && <p className="mt-3 rounded-2xl bg-turquoise-pale p-5 leading-relaxed">{words.rules[rule]}</p>}
      </div>
      {!recited && verse && (
        <button
          onClick={playing ? stop : listen}
          className="mt-3 inline-flex min-h-12 items-center gap-2 px-2 font-medium text-cobalt underline underline-offset-4"
        >
          {playing ? <Pause className="size-5" /> : <Volume2 className="size-5" />}
          {playing ? t.pause : words.hearInVerse}
        </button>
      )}
      {answered ? (
        <button
          ref={nextButton}
          onClick={onNext}
          className="glaze mt-4 block min-h-14 rounded-full px-8 text-lg font-semibold text-white transition active:scale-[0.98]"
        >
          {isLast ? words.finish : words.next}
        </button>
      ) : (
        <button onClick={() => choose('unsure')} className="mt-4 min-h-12 px-2 font-medium text-cobalt underline underline-offset-4">
          {words.unsure}
        </button>
      )}
    </section>
  );
}
