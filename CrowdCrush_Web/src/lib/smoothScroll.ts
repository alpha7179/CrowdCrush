const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

let raf = 0;

export function cancelSmoothScroll() {
  window.cancelAnimationFrame(raf);
  document.documentElement.style.scrollSnapType = '';
}

export function smoothScrollTo(target: number, reduce = false) {
  cancelSmoothScroll();
  const from = window.scrollY;
  const dist = target - from;
  if (reduce || Math.abs(dist) < 2) {
    window.scrollTo({ top: target, behavior: 'auto' });
    return;
  }
  const root = document.documentElement;
  root.style.scrollSnapType = 'none';
  const dur = Math.min(1000, 620 + Math.abs(dist) * 0.12);
  const t0 = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - t0) / dur);
    window.scrollTo({ top: from + dist * ease(t), behavior: 'instant' });
    if (t < 1) {
      raf = window.requestAnimationFrame(step);
    } else {
      root.style.scrollSnapType = '';
    }
  };
  raf = window.requestAnimationFrame(step);
}
