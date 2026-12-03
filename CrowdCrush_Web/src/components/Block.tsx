import { useId, type ReactNode } from 'react';
import { Reveal } from './Reveal';

interface BlockProps {
  label: string;
  count?: number;
  id?: string;
  wide?: boolean;
  hideTitle?: boolean;
  underFilter?: boolean;
  alignTop?: boolean;
  children: ReactNode;
}

export function Block({
  label,
  count,
  id: anchor,
  wide = false,
  hideTitle = false,
  underFilter = false,
  alignTop = false,
  children,
}: BlockProps) {
  const id = useId();
  return (
    <section
      id={anchor}
      data-side={label}
      aria-labelledby={id}
      className={`snap-page relative flex min-h-svh ${alignTop ? 'items-start' : 'items-center'}`}
    >
      <span
        aria-hidden="true"
        className="container-w pointer-events-none absolute inset-x-0 top-0 h-px bg-line"
      />
      <div
        className={`block-inner ${underFilter ? 'under-filter' : ''} container-w grid grid-cols-1 items-start ${hideTitle ? '' : 'gap-6'} py-20 ${wide ? '' : 'md:grid-cols-12 md:gap-8'} md:py-16`}
      >
        <h2
          id={id}
          className={`font-display text-[clamp(1.5rem,2.4vw,2.125rem)] font-semibold leading-tight tracking-[-0.03em] text-strong ${hideTitle ? 'sr-only' : ''} ${wide ? '' : 'md:col-span-3'}`}
        >
          <span className="md:sticky md:top-[calc(var(--header-h)+var(--filter-h,0px)+2rem)] md:block leading-tight">
            {label}
            {count !== undefined && (
              <span className="ml-3 font-mono text-xs font-medium text-accent">{count}</span>
            )}
          </span>
        </h2>
        <Reveal className={`${wide ? '' : 'md:col-span-9'} min-w-0`}>{children}</Reveal>
      </div>
    </section>
  );
}
