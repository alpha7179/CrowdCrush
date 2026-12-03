import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, type CSSProperties } from 'react';

export interface StripItem {
  code: string;
  label?: string;
  title: string;
  meta: string;
  score: number;
}

export function SessionStrip({
  label,
  items,
  activeCode,
  onSelect,
  emptyLabel,
}: {
  label: string;
  items: StripItem[];
  activeCode: string;
  onSelect: (code: string) => void;
  emptyLabel?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const pill = box.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!pill) return;
    const boxRect = box.getBoundingClientRect();
    const pillRect = pill.getBoundingClientRect();
    if (pillRect.left >= boxRect.left && pillRect.right <= boxRect.right) return;
    const pillCenter = (pillRect.left + pillRect.right) / 2;
    const boxCenter = (boxRect.left + boxRect.right) / 2;
    const delta =
      pillCenter > boxCenter ? pillRect.right - boxRect.right : pillRect.left - boxRect.left;
    box.scrollTo({ left: box.scrollLeft + delta, behavior: 'smooth' });
  }, [activeCode, items]);

  const slide = (dir: 1 | -1) => {
    ref.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  if (items.length === 0) {
    return (
      <p className="flex h-10 items-center font-mono text-xs text-muted">{emptyLabel ?? label}</p>
    );
  }
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => slide(-1)}
        aria-label={`${label} ←`}
        className="shrink-0 text-muted hover:text-strong"
      >
        <ChevronLeft size={22} strokeWidth={1.5} aria-hidden="true" />
      </button>
      <div
        ref={ref}
        role="list"
        aria-label={label}
        className="-my-2 flex min-w-0 flex-1 gap-4 overflow-x-auto py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((it, i) => {
          const on = it.code === activeCode;
          return (
            <button
              key={it.code}
              type="button"
              role="listitem"
              aria-pressed={on}
              onClick={() => onSelect(it.code)}
              data-pill
              style={
                {
                  '--i': i,
                  background: 'color-mix(in srgb, var(--card) 55%, transparent)',
                } as CSSProperties
              }
              className={`shrink-0 rounded-full border px-4 py-2 backdrop-blur-md transition-colors duration-300 ${
                on ? 'border-accent text-accent' : 'border-line text-muted hover:text-strong'
              }`}
            >
              <span className="font-mono text-sm">{it.label ?? it.code}</span>
              <span className="ml-2 font-mono text-xs opacity-70">{it.meta}</span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={() => slide(1)}
        aria-label={`${label} →`}
        className="shrink-0 text-muted hover:text-strong"
      >
        <ChevronRight size={22} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </div>
  );
}
