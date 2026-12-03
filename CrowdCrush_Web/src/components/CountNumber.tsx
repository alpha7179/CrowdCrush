import { useCountUp } from '../hooks/useCountUp';

export function CountNumber({
  value,
  decimals = 0,
  duration = 1100,
  prefix = '',
  suffix = '',
  signed = false,
  strike = false,
}: {
  value: number;
  decimals?: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  signed?: boolean;
  strike?: boolean;
}) {
  const [ref, n] = useCountUp<HTMLSpanElement>(value, duration, decimals);
  const plus = signed && value > 0 ? '+' : '';
  const final = `${plus}${prefix}${value.toFixed(decimals)}${suffix}`;
  return (
    <span className="relative inline-block whitespace-nowrap [font-variant-numeric:tabular-nums]">
      <span aria-hidden="true" className={`invisible ${strike ? 'line-through' : ''}`}>
        {final}
      </span>
      <span
        ref={ref}
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 ${strike ? 'line-through' : ''}`}
      >
        {`${plus}${prefix}${n.toFixed(decimals)}${suffix}`}
      </span>
      <span className="sr-only">{final}</span>
    </span>
  );
}
