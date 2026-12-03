import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';

interface UserPickerProps {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  label: string;
  onOpenChange?: (open: boolean) => void;
  collapseOnTop?: boolean;
  className?: string;
}

const CLOSE_MS = 360;

export function UserPicker({
  value,
  options,
  onChange,
  label,
  onOpenChange,
  collapseOnTop = false,
  className = '',
}: UserPickerProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    onOpenChange?.(open);
  }, [open, onOpenChange]);

  const measure = () => {
    const r = btnRef.current?.getBoundingClientRect();
    if (r) setPos({ top: r.bottom + 8, left: r.left, width: r.width });
  };

  useEffect(() => {
    if (open) {
      measure();
      setMounted(true);
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
      return () => cancelAnimationFrame(id);
    }
    setShown(false);
    const t = window.setTimeout(() => setMounted(false), CLOSE_MS);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!ref.current?.contains(t) && !listRef.current?.contains(t)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onScroll = () => {
      if (collapseOnTop && window.scrollY < window.innerHeight * 0.45) {
        setOpen(false);
        return;
      }
      measure();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    window.addEventListener('resize', onScroll);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll, { capture: true });
      window.removeEventListener('resize', onScroll);
    };
  }, [open, collapseOnTop]);

  const listStyle: CSSProperties = {
    position: 'fixed',
    top: pos?.top ?? 0,
    left: pos?.left ?? 0,
    minWidth: pos?.width ?? 0,
    clipPath: shown ? 'inset(0 0 0 0 round 16px)' : 'inset(0 0 100% 0 round 16px)',
    opacity: shown ? 1 : 0,
    transitionDuration: `${CLOSE_MS}ms`,
  };

  return (
    <div ref={ref} className={`relative min-w-0 ${className}`}>
      <button
        ref={btnRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((v) => !v)}
        className="flex h-10 w-full min-w-0 items-center gap-3 rounded-full border border-line bg-card/85 pl-4 pr-3 font-mono text-xs text-strong backdrop-blur-md transition-colors hover:border-accent focus:border-accent focus:outline-none"
      >
        <span className="min-w-0 flex-1 truncate text-left">{value}</span>
        <ChevronDown
          size={14}
          strokeWidth={1.5}
          aria-hidden="true"
          className={`shrink-0 text-muted transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {mounted &&
        createPortal(
          <ul
            ref={listRef}
            role="listbox"
            aria-label={label}
            style={listStyle}
            className="z-[60] max-h-[12rem] max-w-[24rem] overflow-y-auto rounded-2xl border border-line/80 bg-card/95 p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.7)] backdrop-blur-xl transition-[clip-path,opacity] ease-[var(--ease)] [scrollbar-width:thin] [scrollbar-color:rgba(255,77,94,0.5)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:my-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-accent/50 [&::-webkit-scrollbar-thumb:hover]:bg-accent/80"
          >
            {options.map((opt, i) => {
              const selected = opt === value;
              const delay = shown ? 140 + i * 60 : 0;
              return (
                <li
                  key={opt}
                  role="option"
                  aria-selected={selected}
                  style={{
                    opacity: shown ? 1 : 0,
                    transform: shown ? 'translateY(0)' : 'translateY(-6px)',
                    transition: `opacity 260ms var(--ease) ${delay}ms, transform 260ms var(--ease) ${delay}ms`,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt);
                      setOpen(false);
                    }}
                    className={`flex h-9 w-full items-center justify-between gap-6 rounded-xl px-3.5 text-left font-mono text-xs transition-colors ${
                      selected
                        ? 'bg-accent/15 text-strong'
                        : 'text-muted hover:bg-white/[0.05] hover:text-strong'
                    }`}
                  >
                    <span className="min-w-0 truncate">{opt}</span>
                    {selected && (
                      <Check
                        size={14}
                        strokeWidth={2}
                        aria-hidden="true"
                        className="shrink-0 text-accent"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>,
          document.body
        )}
    </div>
  );
}
