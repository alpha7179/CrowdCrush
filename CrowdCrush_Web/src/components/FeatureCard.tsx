import type { CSSProperties, ReactNode } from 'react';
import { useReveal } from '../hooks/useReveal';

export function FeatureCard({
  id,
  index,
  eyebrow,
  meta,
  title,
  desc,
  media,
  bodyMedia,
  footer,
  alignTops = true,
}: {
  id?: string;
  index: number;
  eyebrow: string;
  meta: string;
  title: string;
  desc: string;
  media?: ReactNode;
  bodyMedia?: ReactNode;
  footer?: ReactNode;
  alignTops?: boolean;
}) {
  const ref = useReveal<HTMLElement>();
  return (
    <article
      id={id}
      ref={ref}
      style={{ '--reveal-delay': `${(index - 1) * 80}ms` } as CSSProperties}
      className="reveal group relative flex scroll-mt-28 flex-col border-t border-line pt-5 pb-5 transition-transform duration-500 ease-[var(--ease)] hover:-translate-y-1.5"
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 -top-px h-px origin-left scale-x-0 bg-accent transition-transform duration-500 ease-[var(--ease)] group-hover:scale-x-100"
      />
      <div className={`flex justify-between gap-4 ${alignTops ? 'items-start' : 'items-baseline'}`}>
        <p
          className={`font-mono text-xs tracking-[0.04em] text-muted ${alignTops ? 'pt-[0.45rem]' : ''}`}
        >
          <span className="text-accent">{eyebrow}</span>
          {meta && <> · {meta}</>}
        </p>
        <span
          aria-hidden="true"
          className="ghost-text text-[3.25rem] leading-none transition-[-webkit-text-stroke-color] duration-500 group-hover:[-webkit-text-stroke-color:rgb(255_77_94/0.8)]"
        >
          {String(index).padStart(2, '0')}
        </span>
      </div>
      {media && <div className="mt-6 overflow-hidden">{media}</div>}
      <h3
        className={`${alignTops ? 'mt-0' : 'mt-5'} font-display text-[clamp(1.5rem,2.2vw,2rem)] font-bold leading-[1.15] tracking-[-0.035em] text-strong text-balance transition-colors duration-300 group-hover:text-accent`}
      >
        {title}
      </h3>
      <p className="mt-4 max-w-[34em] leading-[1.8] text-pretty text-muted">{desc}</p>
      {bodyMedia && <div className="mt-6 overflow-hidden">{bodyMedia}</div>}
      {footer && <div className="pt-6">{footer}</div>}
    </article>
  );
}
