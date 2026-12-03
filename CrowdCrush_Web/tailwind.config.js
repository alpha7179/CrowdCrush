export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    screens: {
      sm: '640px',
      md: '900px',
      lg: '1180px',
      xl: '1280px',
    },
    extend: {
      colors: {
        bg: 'var(--bg)',
        'bg-soft': 'var(--bg-soft)',
        card: 'var(--card)',
        line: 'var(--border)',
        border: 'var(--border)',
        fg: 'var(--text)',
        text: 'var(--text)',
        strong: 'var(--text-strong)',
        muted: 'var(--text-muted)',
        'text-muted': 'var(--text-muted)',
        accent: 'var(--accent)',
        'accent-hover': 'var(--accent-hover)',
        'on-accent': 'var(--on-accent)',
      },
      fontFamily: {
        sans: ['"Pretendard Variable"', 'Pretendard', 'system-ui', 'sans-serif'],
        display: ['"Pretendard Variable"', 'Pretendard', 'system-ui', 'sans-serif'],
        mono: [
          '"JetBrains Mono Variable"',
          '"Pretendard Variable"',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'monospace',
        ],
      },
    },
  },
  plugins: [],
};
