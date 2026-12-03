import type { CSSProperties } from 'react';
import { useInView } from '../hooks/useInView';

export interface MapPoint {
  label: string;
  x: number;
  y: number;
  highlight?: boolean;
}

export interface MapAxis {
  name: string;
  low: string;
  high: string;
}

export type Side = 'legacy' | 'ours';

interface PositioningMapProps {
  title: string;
  xAxis: MapAxis;
  yAxis: MapAxis;
  points: MapPoint[];
  activeSide: Side | null;
  onHoverSide: (side: Side | null) => void;
}

export function PositioningMap({
  title,
  xAxis,
  yAxis,
  points,
  activeSide,
  onHoverSide,
}: PositioningMapProps) {
  const [plotRef, seen] = useInView<HTMLDivElement>(0.25);

  const fade = (delay: number): CSSProperties => ({
    opacity: seen ? 1 : 0,
    transform: seen ? 'translateY(0)' : 'translateY(8px)',
    transition: `opacity 700ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, transform 700ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
  });

  return (
    <figure className="flex flex-col">
      <figcaption
        className="text-center font-display text-[clamp(1.5rem,2.4vw,2.125rem)] leading-tight font-semibold tracking-[-0.03em] text-strong"
        style={fade(0)}
      >
        {title}
      </figcaption>

      <div className="mt-8 grid grid-cols-[1.5rem_5rem_1fr_5rem] grid-rows-[auto_auto_auto_auto] items-center gap-x-4 gap-y-3">
        <span
          className="col-start-3 row-start-1 text-center font-mono text-sm text-muted"
          style={fade(650)}
        >
          {yAxis.high}
        </span>

        <span className="col-start-1 row-start-2 flex w-6 justify-center" style={fade(650)}>
          <span className="-rotate-90 whitespace-nowrap font-display text-base font-semibold tracking-[-0.01em] text-strong">
            {yAxis.name}
          </span>
        </span>

        <span
          className="col-start-2 row-start-2 text-right font-mono text-sm text-muted whitespace-nowrap"
          style={fade(650)}
        >
          {xAxis.low}
        </span>

        <div
          ref={plotRef}
          className="relative col-start-3 row-start-2 aspect-[5/4] w-full rounded-xl border border-line/60 bg-gradient-to-br from-card/60 via-card/25 to-transparent p-2 backdrop-blur-[2px] transition-colors duration-500 hover:border-line"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage:
                'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />

          <span
            aria-hidden="true"
            className="absolute bottom-0 left-0 top-0 w-px origin-bottom bg-gradient-to-t from-accent/70 via-line to-transparent"
            style={{
              transform: seen ? 'scaleY(1)' : 'scaleY(0)',
              transition: 'transform 850ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
          <span
            aria-hidden="true"
            className="absolute bottom-0 left-0 right-0 h-px origin-left bg-gradient-to-r from-accent/70 via-line to-transparent"
            style={{
              transform: seen ? 'scaleX(1)' : 'scaleX(0)',
              transition: 'transform 850ms cubic-bezier(0.16, 1, 0.3, 1) 120ms',
            }}
          />

          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-1/2 w-0 border-l border-dashed border-line/80"
            style={fade(300)}
          />
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-1/2 h-0 border-t border-dashed border-line/80"
            style={fade(300)}
          />

          {points.map((p, i) => {
            const side: Side = p.highlight ? 'ours' : 'legacy';
            const isActive = activeSide === side;
            const isDimmed = activeSide !== null && !isActive;
            const delay = 450 + i * 140;
            return (
              <div
                key={p.label}
                onMouseEnter={() => onHoverSide(side)}
                onMouseLeave={() => onHoverSide(null)}
                className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer transition-all duration-300 ${
                  isDimmed ? 'opacity-25 scale-90' : 'opacity-100 scale-100'
                }`}
                style={{ left: `${p.x * 100}%`, top: `${(1 - p.y) * 100}%` }}
              >
                <div
                  className="relative flex items-center justify-center size-5"
                  style={{
                    opacity: seen ? 1 : 0,
                    transform: seen ? 'scale(1)' : 'scale(0.3) translateY(12px)',
                    transition: `opacity 700ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, transform 700ms cubic-bezier(0.34, 1.56, 0.64, 1) ${delay}ms`,
                  }}
                >
                  {p.highlight && (
                    <span
                      aria-hidden="true"
                      className="absolute -inset-2.5 rounded-full bg-accent/25 animate-ping opacity-60 pointer-events-none"
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className={`absolute -inset-2 rounded-full transition-all duration-300 pointer-events-none ${
                      isActive || p.highlight
                        ? 'bg-accent/20 scale-100 opacity-100'
                        : 'scale-75 opacity-0 group-hover:scale-100 group-hover:opacity-100 group-hover:bg-white/10'
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`relative block size-3.5 rounded-full transition-all duration-300 ${
                      isActive ? 'scale-125' : 'group-hover:scale-110'
                    } ${
                      p.highlight
                        ? 'bg-accent shadow-[0_0_14px_rgba(255,77,94,0.75)]'
                        : 'border border-muted/80 bg-card group-hover:border-strong'
                    }`}
                  />
                </div>

                <div className="pt-2 flex justify-center">
                  <span
                    className={`whitespace-nowrap rounded-md px-2.5 py-1 text-center font-mono text-xs tracking-tight transition-all duration-300 ${
                      p.highlight
                        ? 'font-semibold text-accent group-hover:-translate-y-0.5'
                        : isActive
                          ? 'font-medium text-strong -translate-y-0.5'
                          : 'text-muted/90 group-hover:-translate-y-0.5 group-hover:text-strong'
                    }`}
                    style={fade(delay + 200)}
                  >
                    {p.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <span className="col-start-4 row-start-2 font-mono text-sm text-muted" style={fade(650)}>
          {xAxis.high}
        </span>

        <span
          className="col-start-3 row-start-3 text-center font-mono text-sm text-muted"
          style={fade(650)}
        >
          {yAxis.low}
        </span>

        <span
          className="col-start-3 row-start-4 justify-self-center pt-2 font-display text-base font-semibold tracking-[-0.01em] whitespace-nowrap text-strong"
          style={fade(650)}
        >
          {xAxis.name}
        </span>
      </div>
    </figure>
  );
}
