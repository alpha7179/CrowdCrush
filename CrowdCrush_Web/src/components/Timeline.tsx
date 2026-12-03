import { useEffect, useRef, useState, type ReactNode } from 'react';

export function Timeline({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLOListElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let ticking = false;
    const update = () => {
      ticking = false;
      const r = el.getBoundingClientRect();
      const mark = window.innerHeight * 0.55;
      setProgress(Math.min(1, Math.max(0, (mark - r.top) / r.height)));
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const fade = 'linear-gradient(to bottom, transparent, #000 6%, #000 94%, transparent)';
  return (
    <ol ref={ref} className="relative">
      <span
        aria-hidden="true"
        className="absolute bottom-0 left-[10rem] top-0 hidden w-px bg-line md:block"
        style={{ maskImage: fade, WebkitMaskImage: fade }}
      />
      <span
        aria-hidden="true"
        className="absolute left-[10rem] top-0 hidden w-px bg-accent md:block"
        style={{ height: `${progress * 100}%`, maskImage: fade, WebkitMaskImage: fade }}
      />
      {children}
    </ol>
  );
}

export function TimelineItem({
  start,
  end,
  duration,
  present,
  title,
  subtitle,
  children,
}: {
  start: string;
  end?: string;
  duration: string;
  present?: boolean;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const [active, setActive] = useState(false);
  const [reached, setReached] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setActive(true);
      setReached(true);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setActive(entry.isIntersecting);
        if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) setReached(true);
      },
      { rootMargin: '-35% 0px -45% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <li
      ref={ref}
      className="group/item relative grid grid-cols-1 gap-x-8 gap-y-2 py-10 md:grid-cols-[9rem_minmax(0,1fr)]"
    >
      <span
        aria-hidden="true"
        className="absolute left-[calc(10rem-5.5px)] top-[3.35rem] hidden size-[11px] md:block"
      >
        <span
          className={`block size-full rounded-full border border-accent transition-[transform,background-color] duration-500 ease-[var(--ease)] ${
            reached ? 'bg-accent' : 'bg-bg'
          } ${active ? 'scale-[1.6]' : 'scale-100'}`}
        />
        {active && (
          <span className="bridge-ring motion-reduce:hidden absolute -inset-2 rounded-full border border-accent" />
        )}
      </span>

      <div className="md:pr-1 md:text-right">
        <p
          className={`font-display text-[1.5rem] font-light leading-none tracking-[-0.03em] transition-colors duration-500 md:text-[1.625rem] ${
            active ? 'text-strong' : 'text-muted'
          }`}
        >
          {start}
        </p>
        {end && (
          <p className="mt-2 font-mono text-xs tracking-[0.04em] text-muted">{end}</p>
        )}
        <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-[0.6875rem] tracking-[0.08em] text-accent">
          {present && (
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-accent motion-safe:animate-pulse"
            />
          )}
          {duration}
        </p>
      </div>

      <div
        className={`transition-[opacity,transform] duration-500 ease-[var(--ease)] md:pl-8 ${
          active ? 'opacity-100 md:translate-x-1' : reached ? 'opacity-70' : 'opacity-45'
        }`}
      >
        <h3 className="font-display text-[clamp(1.5rem,2.4vw,2rem)] font-bold leading-tight tracking-[-0.03em] text-balance text-strong">
          {title}
        </h3>
        {subtitle && (
          <p className="mt-2 text-[1.0625rem] font-medium tracking-[-0.01em] text-accent">
            {subtitle}
          </p>
        )}
        {children}
      </div>
    </li>
  );
}
