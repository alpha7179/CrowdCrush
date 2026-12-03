import { CountNumber } from './CountNumber';
import { Reveal } from './Reveal';

export interface StatItem {
  value: number;
  decimals?: number;
  suffix?: string;
  label: string;
}

export function Stats({ items }: { items: StatItem[] }) {
  return (
    <Reveal>
      <dl className="stats-row mt-12 grid gap-y-8 max-sm:grid-cols-2 md:mt-16">
        {items.map((s) => (
          <div
            key={s.label}
            className="flex flex-col-reverse items-center gap-2.5 text-center sm:border-l sm:border-line sm:first:border-l-0"
          >
            <dt className="text-[0.8125rem] font-medium tracking-[0.02em] text-muted">{s.label}</dt>
            <dd className="font-display text-[clamp(2.5rem,4.4vw,3.75rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-strong">
              <CountNumber value={s.value} decimals={s.decimals} />
              {s.suffix && (
                <span className="ml-0.5 text-[0.55em] font-medium text-accent">{s.suffix}</span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </Reveal>
  );
}
