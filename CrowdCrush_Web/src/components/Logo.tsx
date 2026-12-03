export function Logo({ name = 'CROWD CRUSH' }: { name?: string }) {
  const [first = name, ...rest] = name.trim().split(/\s+/);
  const second = rest.join(' ');

  return (
    <span className="group/logo inline-flex items-center gap-3">
      <svg
        aria-hidden="true"
        viewBox="0 0 28 28"
        width="28"
        height="28"
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
        className="shrink-0 overflow-visible"
      >
        <g className="origin-center transition-transform duration-500 ease-[var(--ease)] group-hover/logo:scale-[0.92]">
          <path
            d="M 9.2 3.8 A 11.2 11.2 0 0 0 9.2 24.2"
            stroke="var(--accent)"
            strokeOpacity="0.42"
            strokeWidth="1.35"
          />
          <path
            d="M 18.8 3.8 A 11.2 11.2 0 0 1 18.8 24.2"
            stroke="var(--accent)"
            strokeOpacity="0.42"
            strokeWidth="1.35"
          />
          <path
            d="M 4.8 8.4 L 7.8 8.4 L 7.8 5.4 M 23.2 8.4 L 20.2 8.4 L 20.2 5.4 M 4.8 19.6 L 7.8 19.6 L 7.8 22.6 M 23.2 19.6 L 20.2 19.6 L 20.2 22.6"
            stroke="var(--accent-hover)"
            strokeOpacity="0.75"
            strokeWidth="1.3"
          />
        </g>

        <g className="origin-center transition-transform duration-500 ease-[var(--ease)] group-hover/logo:scale-[1.09]">
          <path
            d="M 14 6.2 L 20.4 10.8 L 20.4 17.2 L 14 21.8 L 7.6 17.2 L 7.6 10.8 Z"
            fill="var(--accent)"
            fillOpacity="0.2"
            stroke="var(--accent)"
            strokeWidth="1.5"
          />
          <path
            d="M 9.8 13.2 L 14 16.2 L 18.2 13.2"
            stroke="var(--text-strong)"
            strokeWidth="1.75"
          />
          <path
            d="M 10.8 17.2 L 14 14.8 L 17.2 17.2"
            stroke="currentColor"
            strokeOpacity="0.65"
            strokeWidth="1.35"
          />
          <circle
            cx="14"
            cy="10.3"
            r="1.65"
            fill="var(--text-strong)"
            stroke="var(--accent)"
            strokeWidth="1.1"
          />
        </g>
      </svg>

      <span className="font-display text-[1.0625rem] tracking-[-0.03em]">
        <span className="font-extrabold text-strong">{first}</span>
        {second && (
          <span className="ml-1.5 font-light text-fg transition-colors duration-300 group-hover/logo:text-strong">
            {second}
          </span>
        )}
        <span aria-hidden="true" className="ml-0.5 font-black text-accent">
          .
        </span>
      </span>
    </span>
  );
}
