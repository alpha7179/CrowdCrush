import { useEffect, useRef, useState } from 'react';

export function useCountUp<T extends HTMLElement>(target: number, duration = 1100, decimals = 0) {
  const k = Math.pow(10, decimals);
  const ref = useRef<T>(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let reduce = true;
    try {
      reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
    void 0;
  }
    if (reduce || typeof IntersectionObserver === 'undefined') {
      setValue(target);
      return;
    }
    let raf = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - t0) / duration);
          setValue(Math.round(target * k * (1 - Math.pow(1 - p, 3))) / k);
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [target, duration, k]);

  return [ref, value] as const;
}
