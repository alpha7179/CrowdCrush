import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { Button } from '../components/Button';
import { ScrambleText } from '../components/ScrambleText';
import { useLang } from '../hooks/useLang';

export default function NotFound() {
  const { ui } = useLang();

  return (
    <section
      className="relative flex min-h-svh items-center overflow-hidden [clip-path:inset(0)]"
      style={{ paddingTop: 'var(--header-h)' }}
    >
      <div aria-hidden="true" className="hero-glow absolute inset-0" />
      <div aria-hidden="true" className="hero-grid absolute inset-0" />

      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-[1]">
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
            <ScrambleText text="NOT" settleStart={100} settleStep={190} scrambleDuration={190} />
            <ScrambleText
              text="FOUND"
              settleStart={100 + 3 * 190}
              settleStep={190}
              scrambleDuration={190}
            />
          </div>
        </div>
      </div>

      <div className="container-w relative z-10 py-20">
        <div className="mb-8 flex items-start justify-between gap-6">
          <div>
            <p className="flex items-center gap-2 text-[clamp(1.125rem,2vw,1.5rem)] font-semibold tracking-[-0.01em] text-strong">
              <ShieldAlert size={20} className="text-accent" />
              <span>{ui.notFound.kicker}</span>
            </p>
            <span aria-hidden="true" className="mt-4 block h-[3px] w-7 bg-accent" />
          </div>
        </div>

        <div className="max-w-[42rem]">
          <h1 className="font-display text-balance leading-[0.98] tracking-[-0.045em]">
            <span className="block text-[clamp(4.5rem,12vw,10rem)] font-extrabold text-accent">
              404
            </span>
            <span className="mt-2 block text-[clamp(2rem,4.5vw,3.5rem)] font-light text-strong">
              {ui.notFound.title}
            </span>
          </h1>

          <p className="mt-8 max-w-[34em] font-light leading-[1.65] tracking-[-0.015em] text-pretty text-fg">
            {ui.notFound.desc.split('\n').map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Button to="/" className="group gap-2">
              <ArrowLeft
                size={16}
                className="transition-transform duration-200 group-hover:-translate-x-1"
              />
              <span>{ui.notFound.back}</span>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
