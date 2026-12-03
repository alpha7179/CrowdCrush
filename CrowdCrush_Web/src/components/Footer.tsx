import { Link } from 'react-router-dom';
import { useLang } from '../hooks/useLang';
import { PAGES } from '../pages/routes';
import { Logo } from './Logo';

export function Footer() {
  const { ui, lang } = useLang();
  const ko = lang === 'ko';

  const toTop = () => {
    let reduce = false;
    try {
      reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
    void 0;
  }
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <footer className="border-t border-line bg-bg">
      <div className="container-w py-10 md:py-12">
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
          <div>
            <Link to="/" className="inline-block text-strong">
              <Logo name="CROWD CRUSH" />
            </Link>
            <p className="mt-2.5 text-xs text-muted">
              {ko
                ? '다중밀집인파 사고 대처 체화형 VR 안전교육 시뮬레이터'
                : 'Immersive VR Safety Training Simulator for Crowd-Crush Response'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs">
            <nav aria-label={ui.nav.label} className="flex flex-wrap items-center gap-6">
              {PAGES.map((p) => (
                <Link
                  key={p.key}
                  to={p.path}
                  className="font-mono text-muted transition-colors hover:text-strong"
                >
                  {ui.pages[p.key].label}
                </Link>
              ))}
            </nav>

            <span aria-hidden="true" className="hidden h-3 w-px bg-line sm:block" />

            <button
              type="button"
              onClick={toTop}
              className="group inline-flex items-center gap-1.5 font-mono text-muted transition-colors hover:text-accent"
            >
              {ui.footer.top}
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:-translate-y-0.5"
              >
                ↑
              </span>
            </button>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-2 border-t border-line pt-6 font-mono text-[11px] text-muted sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} CrowdCrush. All rights reserved.</p>
          <p>VR Safety Training &amp; Behavioral Analytics Platform</p>
        </div>
      </div>
    </footer>
  );
}
