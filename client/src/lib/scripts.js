// Scripts that need their own font, line height or direction.
const SCRIPTS = {
  ur: { dir: 'rtl', className: 'font-urdu leading-[2.4]' },
  fa: { dir: 'rtl', className: "font-['Noto_Sans_Arabic_Variable'] leading-loose" },
};
const DEFAULT_SCRIPT = { dir: 'ltr', className: 'leading-relaxed' };

export const scriptOf = (translation) => SCRIPTS[translation] ?? DEFAULT_SCRIPT;
