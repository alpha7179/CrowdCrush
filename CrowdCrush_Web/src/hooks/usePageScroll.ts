import { useEffect } from 'react';
import { cancelSmoothScroll, smoothScrollTo } from '../lib/smoothScroll';

interface Span {
  top: number;
  bottom: number;
}

export function usePageScroll(pathname: string) {
  useEffect(() => {
    document.documentElement.dataset.snap = 'page';

    let reduce = false;
    try {
      reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
    void 0;
  }

    let locked = false;
    let cooling = false;
    let last = 0;
    let timer = 0;

    const spans = (): Span[] => {
      const list: Span[] = [];
      const push = (el: Element) => {
        const r = el.getBoundingClientRect();
        list.push({ top: r.top + window.scrollY, bottom: r.bottom + window.scrollY });
      };
      document.querySelectorAll('.snap-page').forEach(push);
      const footer = document.querySelector('footer');
      if (footer) push(footer);
      return list.sort((a, b) => a.top - b.top);
    };

    const jump = (target: number) => {
      locked = true;
      smoothScrollTo(target, reduce);
      window.clearTimeout(timer);
      timer = window.setTimeout(
        () => {
          locked = false;
          cooling = true;
        },
        reduce ? 120 : 950,
      );
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const list = spans();
      if (list.length < 2) return;
      const vh = window.innerHeight;
      const max = document.documentElement.scrollHeight - vh;
      const y = window.scrollY;
      const down = e.deltaY > 0;
      const now = performance.now();
      const gap = now - last;
      last = now;

      if (locked) {
        e.preventDefault();
        return;
      }

      const head = list[0];
      if (!head) return;
      const boundary = Math.min(head.bottom, max);
      if (down && y < boundary - 2) {
        e.preventDefault();
        if (cooling && gap < 140) return;
        cooling = false;
        if (Math.abs(e.deltaY) < 4) return;
        jump(boundary);
      } else if (!down && y > 2 && y <= boundary + 6) {
        e.preventDefault();
        if (cooling && gap < 140) return;
        cooling = false;
        if (Math.abs(e.deltaY) < 4) return;
        jump(0);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.removeEventListener('wheel', onWheel);
      cancelSmoothScroll();
      window.clearTimeout(timer);
      delete document.documentElement.dataset.snap;
    };
  }, [pathname]);
}
