import { useEffect, useState } from 'react';
import { useInView } from '../hooks/useInView';

const POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const rand = () => POOL[Math.floor(Math.random() * POOL.length)] ?? 'X';
const isLetter = (c: string) => /[A-Za-z]/.test(c);

export function ScrambleText({
  text,
  settleStart = 100,
  settleStep = 190,
  scrambleDuration = 190,
}: {
  text: string;
  settleStart?: number;
  settleStep?: number;
  scrambleDuration?: number;
}) {
  const [ref, seen] = useInView<HTMLSpanElement>(0.1);
  const final = text.split('');
  const [chars, setChars] = useState<Array<string | null>>(() => final.map(() => null));

  const [reduce] = useState(() => {
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (reduce || !seen) return;
    const src = text.split('');
    setChars(src.map(() => null));
    const t0 = performance.now();
    const end = settleStart + (src.length - 1) * settleStep + scrambleDuration + 60;
    const id = window.setInterval(() => {
      const t = performance.now() - t0;
      if (t >= end) {
        window.clearInterval(id);
        setChars(src);
        return;
      }
      setChars(
        src.map((c, i) => {
          const appearAt = settleStart + i * settleStep;
          if (t < appearAt) return null;
          if (!isLetter(c) || t >= appearAt + scrambleDuration) return c;
          return rand();
        }),
      );
    }, 38);
    return () => window.clearInterval(id);
  }, [reduce, seen, text, settleStart, settleStep, scrambleDuration]);

  return (
    <span ref={ref} className="block">
      {final.map((c, i) => {
        const current = reduce ? c : chars[i];
        const visible = current !== null && current !== undefined;
        return (
          <span key={i} className="relative inline-block">
            <span className="invisible">{c}</span>
            <span className={`absolute left-0 top-0 ${visible ? 'opacity-100' : 'opacity-0'}`}>
              {current ?? ''}
            </span>
          </span>
        );
      })}
    </span>
  );
}
