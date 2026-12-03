import { ChevronsDown } from 'lucide-react';
import { useRef, type ReactNode } from 'react';
import { useLang } from '../hooks/useLang';
import type { PageKey } from '../i18n/types';
import { PAGES } from '../pages/routes';
import { GridField } from './GridField';
import { ScrambleText } from './ScrambleText';

const PAGE_WORDS: Record<PageKey, [string, string]> = {
  overview: ['CROWD CRUSH', 'IMMERSIVE EDU'],
  dashboard: ['DASHBOARD', 'ANALYTICS'],
  login: ['ACCESS', 'CODE'],
};

export function PageHeader({
  page,
  actions,
  children,
  aside,
}: {
  page: PageKey;
  actions?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  const { ui } = useLang();
  const { label, kicker, light, strong, intro } = ui.pages[page];
  const [ghostLine1, ghostLine2] = PAGES.find((p) => p.key === page)?.ghost ?? ['CROWD', 'CRUSH'];
  const [wordA, wordB] = PAGE_WORDS[page];
  const ref = useRef<HTMLElement>(null);

  const next = () => {
    const el = ref.current;
    if (!el) return;
    window.scrollTo({
      top: el.getBoundingClientRect().bottom + window.scrollY,
      behavior: 'smooth',
    });
  };

  return (
    <header
      ref={ref}
      className="snap-page relative flex min-h-svh items-center overflow-hidden [clip-path:inset(0)]"
      style={{ paddingTop: 'var(--header-h)' }}
    >
      <div aria-hidden="true" className="hero-glow absolute inset-0" />
      <div aria-hidden="true" className="hero-grid absolute inset-0" />

      {!aside && (
        <div className="hero-scene hero-field pointer-events-auto absolute inset-y-0 right-0 hidden w-[62%] md:block">
          <GridField
            label={ui.hero.field}
            page={page}
            wordA={wordA}
            wordB={wordB}
            className="size-full"
          />
        </div>
      )}

      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 bottom-0 z-[1]">
        <div
          className="container-w relative overflow-hidden border-b border-line"
          style={{
            ['--g' as string]: 'clamp(5.5rem,15.5vw,13.5rem)',
            height: 'calc(var(--g) * 1.54)',
          }}
        >
          <div
            className="ghost-text absolute right-0 top-0 flex flex-col items-end text-right translate-y-[0.02em]"
            style={{ fontSize: 'var(--g)' }}
          >
            <ScrambleText
              text={ghostLine1}
              settleStart={100}
              settleStep={190}
              scrambleDuration={190}
            />
            <ScrambleText
              text={ghostLine2}
              settleStart={100 + ghostLine1.length * 190}
              settleStep={190}
              scrambleDuration={190}
            />
          </div>
        </div>
      </div>

      <div className="pointer-events-none container-w relative z-10 py-16">
        <div
          className={
            aside ? 'grid items-center gap-12 md:grid-cols-[1.1fr_1fr] md:gap-20' : undefined
          }
        >
          <div>
            {
              <div className="mb-8 flex items-start justify-between gap-6">
                <div>
                  <p className="text-[clamp(1.125rem,2vw,1.5rem)] font-semibold tracking-[-0.01em] text-strong">
                    {kicker ?? label}
                  </p>
                  <span aria-hidden="true" className="mt-4 block h-[3px] w-7 bg-accent" />
                </div>
              </div>
            }

            <div>
              <div>
                <h1
                  className={
                    page === 'overview'
                      ? 'font-display text-balance leading-[1.02] tracking-[-0.045em]'
                      : 'font-display text-balance text-[clamp(2.5rem,6.4vw,5.5rem)] leading-[1.05] tracking-[-0.045em]'
                  }
                >
                  <span
                    className={
                      page === 'overview'
                        ? 'block text-[clamp(4.5rem,12.5vw,11rem)] font-light leading-[0.94] tracking-[-0.05em] text-strong'
                        : 'block font-light text-strong'
                    }
                  >
                    {light}
                  </span>
                  <span
                    className={
                      page === 'overview'
                        ? 'mt-1.5 block text-[clamp(4.5rem,12.5vw,11rem)] font-extrabold leading-[0.94] tracking-[-0.05em] text-accent'
                        : 'block font-extrabold text-accent'
                    }
                  >
                    {strong}
                  </span>
                </h1>
                <p
                  className={`mt-8 font-light leading-[1.55] tracking-[-0.015em] text-pretty text-fg ${
                    page === 'overview'
                      ? 'max-w-[46em] text-[clamp(1.0625rem,1.7vw,1.375rem)] whitespace-nowrap max-md:whitespace-normal'
                      : 'max-w-[28em] text-[clamp(1.125rem,2vw,1.625rem)]'
                  }`}
                >
                  {intro.split('\n').map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </p>
                {actions && (
                  <div className="pointer-events-auto mt-9 flex flex-wrap gap-3">{actions}</div>
                )}
                {children}
              </div>
            </div>
          </div>
          {aside && <div className="pointer-events-auto">{aside}</div>}
        </div>
      </div>

      <button
        type="button"
        onClick={next}
        aria-label={ui.hero.scroll}
        className={`animate-bob absolute bottom-10 left-1/2 z-10 -translate-x-1/2 text-muted transition-colors hover:text-strong ${
          aside ? 'hidden' : ''
        }`}
      >
        <ChevronsDown size={28} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </header>
  );
}
