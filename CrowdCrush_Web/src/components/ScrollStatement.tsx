import { useEffect, useRef } from 'react';

export function ScrollStatement({ text, label }: { text: string; label: string }) {
  const refs = useRef<(HTMLSpanElement | null)[]>([]);
  const lines = text.split(/(?<=[.!?])\s+/).filter(Boolean);

  useEffect(() => {
    const els = refs.current.filter((el): el is HTMLSpanElement => el !== null);
    let reduce: boolean;
    try {
      reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      reduce = true;
    }
    if (reduce) {
      els.forEach((el) => (el.style.opacity = '1'));
      return;
    }

    let ticking = false;
    const update = () => {
      ticking = false;
      const mid = window.innerHeight * 0.5;
      for (const el of els) {
        const r = el.getBoundingClientRect();
        const dist = Math.abs(r.top + r.height / 2 - mid) / window.innerHeight;
        el.style.opacity = String(Math.max(0.22, 1 - dist * 1.6));
      }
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
  }, [text]);

  return (
    <section aria-label={label} className="snap-page relative flex min-h-svh items-center">
      <span
        aria-hidden="true"
        className="container-w pointer-events-none absolute inset-x-0 top-0 h-px bg-line"
      />
      <p className="container-w py-24 text-center text-[clamp(1.75rem,4vw,3.25rem)] font-semibold leading-[1.25] tracking-[-0.03em] text-strong text-balance md:py-24">
        {lines.map((line, i) => (
          <span
            key={line}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className="block py-[0.35em] transition-opacity duration-300"
            style={{ opacity: 0.22 }}
          >
            {line}
          </span>
        ))}
      </p>
    </section>
  );
}
