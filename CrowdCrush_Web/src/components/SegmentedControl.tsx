import { useEffect, useRef, useState, type ReactNode } from 'react';

export interface SegmentOption {
  value: string;
  label: string;
  count?: number;
}

export function SegmentedControl({
  label,
  options,
  value,
  onChange,
  children,
  trailing,
}: {
  label: string;
  options: SegmentOption[];
  value: string;
  onChange: (value: string) => void;
  children?: ReactNode;
  trailing?: ReactNode;
}) {
  const [shown, setShown] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    const apply = () =>
      document.documentElement.style.setProperty(
        '--filter-h',
        shown ? `${el.offsetHeight}px` : '0px'
      );
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => {
      ro.disconnect();
      document.documentElement.style.removeProperty('--filter-h');
    };
  }, [shown]);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      setShown(window.scrollY > window.innerHeight * 0.45);
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      ref={barRef}
      role="group"
      aria-label={label}
      aria-hidden={!shown}
      {...(shown ? {} : { inert: '' })}
      className="fixed inset-x-0 top-[var(--header-h)] z-40"
      style={{
        transform: shown ? 'translateY(0)' : 'translateY(-100%)',
        transition:
          'clip-path 650ms cubic-bezier(0.22, 1, 0.36, 1), transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
        pointerEvents: shown ? 'auto' : 'none',
      }}
    >
      <div className="backdrop-blur-md" style={{ background: 'var(--nav-bg)' }}>
        <div className="container-w flex items-center justify-between gap-6">
          <div className="flex min-w-0 gap-8 overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {options.map((o, i) => {
              const on = value === o.value;
              return (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onChange(o.value)}
                  className={`relative flex h-14 shrink-0 items-center gap-2 text-lg font-semibold transition-colors duration-300 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:bg-accent after:transition-transform after:duration-300 ${
                    on
                      ? 'text-strong after:scale-x-100'
                      : 'text-muted after:scale-x-0 hover:text-strong'
                  }`}
                >
                  <span
                    className="flex items-center gap-2"
                    style={{
                      opacity: shown ? 1 : 0,
                      transform: shown ? 'translateY(0)' : 'translateY(-6px)',
                      transition: 'opacity 450ms var(--ease), transform 450ms var(--ease)',
                      transitionDelay: shown ? `${260 + i * 70}ms` : '0ms',
                    }}
                  >
                    {o.label}
                    {o.count !== undefined && (
                      <span className={`font-mono text-xs ${on ? 'text-accent' : 'text-muted'}`}>
                        {o.count}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
          {trailing && <div className="shrink-0">{trailing}</div>}
        </div>
      </div>
      {children && (
        <div className="pill-row" data-shown={shown}>
          <div className="container-w border-t border-line pt-3">{children}</div>
        </div>
      )}
    </div>
  );
}
