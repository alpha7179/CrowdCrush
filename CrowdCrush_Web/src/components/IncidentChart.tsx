import type { CSSProperties } from 'react';
import { INCIDENT_BY_YEAR, INCIDENT_END_YEAR, INCIDENT_START_YEAR } from '../data/incidents';
import { useInView } from '../hooks/useInView';
import { useLang } from '../hooks/useLang';

const W = 920;
const H = 360;
const PAD = { top: 24, right: 16, bottom: 40, left: 44 };
const Y_MAX = 16;
const innerW = W - PAD.left - PAD.right;
const innerH = H - PAD.top - PAD.bottom;
const years = INCIDENT_END_YEAR - INCIDENT_START_YEAR + 1;
const slot = innerW / years;
const barW = slot * 0.62;
const STEP_MS = 35;

const xOf = (year: number) => PAD.left + (year - INCIDENT_START_YEAR) * slot + (slot - barW) / 2;
const yOf = (count: number) => PAD.top + innerH - (count / Y_MAX) * innerH;

const DECADES = [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020];

export function IncidentChart() {
  const { ui } = useLang();
  const [ref, shown] = useInView<HTMLDivElement>(0.4);

  return (
    <div ref={ref} className="w-full">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={ui.home.chart.aria}
        className="h-auto w-full"
      >
        {[0, 4, 8, 12, 16].map((v) => (
          <g key={v}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={yOf(v)}
              y2={yOf(v)}
              className="stroke-line"
              strokeWidth={1}
            />
            <text
              x={PAD.left - 10}
              y={yOf(v) + 4}
              textAnchor="end"
              className="fill-muted font-mono"
              fontSize={12}
            >
              {v}
            </text>
          </g>
        ))}

        {INCIDENT_BY_YEAR.map((d, i) => {
          const style: CSSProperties = {
            transform: shown ? 'scaleY(1)' : 'scaleY(0)',
            transformBox: 'fill-box',
            transformOrigin: 'center bottom',
            transition: `transform 600ms var(--ease) ${i * STEP_MS}ms`,
          };
          return (
            <rect
              key={d.year}
              x={xOf(d.year)}
              y={yOf(d.count)}
              width={barW}
              height={yOf(0) - yOf(d.count)}
              className="fill-accent"
              style={style}
            />
          );
        })}

        {DECADES.map((y) => (
          <text
            key={y}
            x={xOf(y) + barW / 2}
            y={H - PAD.bottom + 22}
            textAnchor="middle"
            className="fill-muted font-mono"
            fontSize={12}
          >
            {y}
          </text>
        ))}
        <line
          x1={PAD.left}
          x2={W - PAD.right}
          y1={yOf(0)}
          y2={yOf(0)}
          className="stroke-muted"
          strokeWidth={1}
        />
      </svg>

      <p className="mt-4 text-xs leading-[1.7] text-muted">{ui.home.chart.source}</p>
    </div>
  );
}
