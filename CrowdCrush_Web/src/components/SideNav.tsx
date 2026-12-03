import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

interface Item {
  id: string;
  label: string;
}

export function SideNav({ numbered = false }: { numbered?: boolean }) {
  const { pathname } = useLocation();
  const [items, setItems] = useState<Item[]>([]);
  const [active, setActive] = useState('');

  useEffect(() => {
    const main = document.getElementById('main');
    if (!main) return;
    let raf = 0;
    const scan = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const secs = Array.from(main.querySelectorAll<HTMLElement>('section[data-side]'));
        const next = secs.map((s, i) => {
          if (!s.id) s.id = `side-${i}`;
          return { id: s.id, label: s.dataset.side ?? '' };
        });
        setItems((prev) =>
          prev.length === next.length &&
          prev.every((p, i) => p.id === next[i]?.id && p.label === next[i]?.label)
            ? prev
            : next
        );
      });
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(main, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [pathname]);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      let cur = '';
      for (const it of items) {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) cur = it.id;
      }
      setActive(cur);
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
  }, [items]);

  if (items.length < 2) return null;
  const visible = Boolean(active);
  return (
    <nav
      aria-label="Sections"
      aria-hidden={!visible}
      className={`fixed left-8 top-1/2 z-20 hidden -translate-y-1/2 transition-opacity duration-300 min-[1380px]:block ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <ul className="flex flex-col gap-3">
        {items.map((it, i) => (
          <li key={it.id}>
            <a
              href={`#${it.id}`}
              tabIndex={visible ? undefined : -1}
              aria-current={active === it.id ? 'true' : undefined}
              className={`flex items-center gap-2 whitespace-nowrap text-xs transition-colors duration-300 ${
                active === it.id ? 'font-semibold text-strong' : 'text-muted/70 hover:text-strong'
              }`}
            >
              {numbered ? (
                <span
                  aria-hidden="true"
                  className={`font-mono text-[11px] tabular-nums transition-colors duration-300 ${
                    active === it.id ? 'text-accent' : 'text-muted/70'
                  }`}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className={`size-1.5 shrink-0 rounded-full transition-colors duration-300 ${
                    active === it.id ? 'bg-strong' : 'bg-transparent'
                  }`}
                />
              )}
              <span className="whitespace-nowrap">{it.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
