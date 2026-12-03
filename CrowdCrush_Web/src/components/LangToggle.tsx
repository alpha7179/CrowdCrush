import { useLang } from '../hooks/useLang';
import { LANGS } from '../i18n/types';

export function LangToggle() {
  const { lang, setLang, ui } = useLang();
  return (
    <div
      role="group"
      aria-label={ui.lang.label}
      className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-[0.12em]"
    >
      {LANGS.map((l, i) => (
        <span key={l} className="inline-flex items-center gap-2">
          {i > 0 && (
            <span aria-hidden="true" className="text-line">
              /
            </span>
          )}
          <button
            type="button"
            lang={l}
            aria-pressed={lang === l}
            onClick={() => setLang(l)}
            className={`min-h-8 px-0.5 transition-colors ${
              lang === l
                ? 'text-strong underline decoration-accent decoration-2 underline-offset-[6px]'
                : 'text-muted hover:text-strong'
            }`}
          >
            {l.toUpperCase()}
          </button>
        </span>
      ))}
    </div>
  );
}
