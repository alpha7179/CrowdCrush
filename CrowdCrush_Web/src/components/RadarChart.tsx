import { useState, type CSSProperties } from 'react';
import { useInView } from '../hooks/useInView';
import { useLang } from '../hooks/useLang';
import type { MetricComparison } from '../data/types';

export function RadarChart({ metrics }: { metrics: MetricComparison[] }) {
  const { pick, lang } = useLang();
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [wrapRef, seen] = useInView<HTMLDivElement>(0.3);

  const n = metrics.length;
  if (n < 3) return null;

  const size = 360;
  const cx = size / 2;
  const cy = size / 2;
  const R = 112;
  const rings = [0.25, 0.5, 0.75, 1];

  const userRatio = (m: MetricComparison): number | null =>
    m.skipped ? null : Math.max(0.18, Math.min(0.98, m.percentile / 100));
  const meanRatio = 0.58;

  const growStyle = (delayMs: number): CSSProperties => ({
    transform: seen ? 'scale(1)' : 'scale(0)',
    transformOrigin: `${cx}px ${cy}px`,
    transformBox: 'view-box',
    transition: `transform 1000ms var(--ease) ${delayMs}ms`,
  });

  const pointAt = (i: number, ratio: number): [number, number] => {
    const angle = -Math.PI / 2 + (i * Math.PI * 2) / n;
    return [cx + Math.cos(angle) * R * ratio, cy + Math.sin(angle) * R * ratio];
  };

  const toPoint = (i: number, ratio: number) => {
    const [x, y] = pointAt(i, ratio);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  };

  const meanPoly = metrics.map((_, i) => toPoint(i, meanRatio)).join(' ');

  const validIdx = metrics.map((m, i) => (m.skipped ? -1 : i)).filter((i) => i >= 0);
  const userPoly = metrics
    .map((m, i) => (m.skipped ? `${cx},${cy}` : toPoint(i, userRatio(m) ?? 0)))
    .join(' ');
  const userSegments =
    validIdx.length < 2
      ? []
      : validIdx.flatMap((a, k) => {
          const b = validIdx[(k + 1) % validIdx.length]!;
          const gap = (b - a + n) % n;
          const [x1, y1] = pointAt(a, userRatio(metrics[a]!) ?? 0);
          const [x2, y2] = pointAt(b, userRatio(metrics[b]!) ?? 0);
          if (gap > 1) {
            return [
              { key: `${a}-in`, x1, y1, x2: cx, y2: cy, dashed: true },
              { key: `${a}-out`, x1: cx, y1: cy, x2, y2, dashed: true },
            ];
          }
          return [{ key: `${a}`, x1, y1, x2, y2, dashed: false }];
        });

  return (
    <div className="flex flex-col items-center">
      <div ref={wrapRef} className="relative w-full max-w-[380px]">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="size-full overflow-visible"
          role="img"
          aria-label={
            lang === 'ko'
              ? '나의 행동 지표와 전체 평균을 비교하는 레이더 차트'
              : 'Radar chart comparing your behavior metrics against cohort average'
          }
        >
          {rings.map((r) => (
            <polygon
              key={r}
              points={metrics.map((_, i) => toPoint(i, r)).join(' ')}
              fill="none"
              stroke="var(--border)"
              strokeWidth="1"
            />
          ))}

          {metrics.map((_, i) => {
            const [x, y] = pointAt(i, 1);
            return (
              <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--border)" strokeWidth="1" />
            );
          })}

          <g style={growStyle(0)}>
            <polygon
              points={meanPoly}
              fill="rgb(173 133 144 / 0.12)"
              stroke="var(--text-muted)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
          </g>

          <g style={growStyle(150)}>
            {userPoly && <polygon points={userPoly} fill="rgb(255 77 94 / 0.22)" stroke="none" />}
            {userSegments.map((s) => (
              <line
                key={`seg-${s.key}`}
                x1={s.x1}
                y1={s.y1}
                x2={s.x2}
                y2={s.y2}
                stroke="var(--accent)"
                strokeWidth="2"
                strokeDasharray={s.dashed ? '4 4' : undefined}
              />
            ))}
          </g>

          {metrics.map((m, i) => {
            const [mx, my] = pointAt(i, meanRatio);
            const ur = userRatio(m);
            const [ux, uy] = pointAt(i, ur ?? 0);
            const [lx, ly] = pointAt(i, 1.24);
            const active = activeIdx === i;
            const anchor = Math.abs(lx - cx) < 12 ? 'middle' : lx > cx ? 'start' : 'end';

            return (
              <g
                key={m.key}
                style={{
                  opacity: seen ? 1 : 0,
                  transition: 'opacity 500ms var(--ease) 1100ms',
                }}
                onMouseEnter={() => setActiveIdx(i)}
                onMouseLeave={() => setActiveIdx(null)}
                className="cursor-pointer"
              >
                {!m.skipped && <circle cx={mx} cy={my} r="3" fill="var(--text-muted)" />}
                {ur !== null && (
                  <circle
                    cx={ux}
                    cy={uy}
                    r={active ? '5.5' : '4'}
                    fill="var(--accent)"
                    stroke="var(--text-strong)"
                    strokeWidth="1.5"
                  />
                )}
                <text
                  x={lx}
                  y={ly}
                  textAnchor={anchor}
                  dominantBaseline="middle"
                  style={m.skipped ? { textDecoration: 'line-through' } : undefined}
                  className={`font-mono text-[10px] transition-colors ${
                    m.skipped
                      ? 'fill-muted/60'
                      : active
                        ? 'fill-accent font-semibold'
                        : 'fill-muted'
                  }`}
                >
                  {pick(m.label)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-6 font-mono text-xs text-muted">
        <span className="inline-flex items-center gap-2">
          <span className="h-0.5 w-4 bg-accent" aria-hidden="true" />
          <span className="text-strong">
            {lang === 'ko' ? '나의 수행 지표' : 'Your Performance'}
          </span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-0.5 w-4 border-t border-dashed border-muted" aria-hidden="true" />
          <span>{lang === 'ko' ? '전체 참가자 평균' : 'Cohort Average'}</span>
        </span>
      </div>
    </div>
  );
}
