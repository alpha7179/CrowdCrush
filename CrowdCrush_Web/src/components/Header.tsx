import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink } from 'react-router-dom';
import { initialsOf } from '../data/account';
import { SURVEY_URL } from '../data/constants';
import { useLang } from '../hooks/useLang';
import { useScrolled } from '../hooks/useScrolled';
import { PAGES } from '../pages/routes';
import { LangToggle } from './LangToggle';
import { Logo } from './Logo';

const WIDE = '(min-width: 73.75rem)';

interface HeaderProps {
  isLoggedIn?: boolean;
  userEmail?: string;
  isAdmin?: boolean;
  onLogout?: () => void;
}

export function Header({ isLoggedIn, userEmail, isAdmin: isAdminProp = false, onLogout }: HeaderProps) {
  const { ui, pick } = useLang();
  const navPages = PAGES.filter((p) => (isLoggedIn ? p.key !== 'login' : p.key !== 'dashboard'));
  const scrolled = useScrolled(40);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const isAdmin = Boolean(isLoggedIn && isAdminProp);
  const dotClass = isAdmin ? 'bg-accent' : 'bg-emerald-400';
  const adminLabel = pick({ ko: '관리자', en: 'Admin' });
  const roleLabel = isAdmin ? pick({ ko: '관리자', en: 'Admin' }) : pick({ ko: '일반', en: 'General' });
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountPanelStyle, setAccountPanelStyle] = useState<CSSProperties>({});
  const [accountMounted, setAccountMounted] = useState(false);
  const [accountShown, setAccountShown] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (accountOpen) {
      setAccountMounted(true);
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setAccountShown(true)));
      return () => cancelAnimationFrame(id);
    }
    setAccountShown(false);
    const t = window.setTimeout(() => setAccountMounted(false), 300);
    return () => window.clearTimeout(t);
  }, [accountOpen]);

  useEffect(() => {
    if (!accountOpen) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!accountRef.current?.contains(t) && !panelRef.current?.contains(t)) setAccountOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAccountOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [accountOpen]);

  useEffect(() => {
    const mql = window.matchMedia(WIDE);
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setOpen(false);
    };
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!open) return;
    const sheet = sheetRef.current;
    const toggle = toggleRef.current;
    const focusables = () =>
      sheet
        ? Array.from(sheet.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'))
        : [];
    focusables()[0]?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        return;
      }
      if (e.key !== 'Tab') return;
      const items = [toggle, ...focusables()].filter((el): el is HTMLElement => el !== null);
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      toggle?.focus();
    };
  }, [open]);

  const surveyNavDesktop = (
    <li>
      <a
        href={SURVEY_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-10 items-center border-b-2 border-transparent font-mono text-xs font-medium uppercase tracking-[0.1em] text-muted transition-colors hover:text-strong"
      >
        {pick({ ko: '설문조사', en: 'Survey' })}
      </a>
    </li>
  );
  const surveyNavMobile = (
    <li className="border-b border-line">
      <a
        href={SURVEY_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => setOpen(false)}
        className="group flex items-baseline gap-6 py-4 text-strong transition-colors hover:text-accent md:gap-10 md:py-5"
      >
        <span className="w-8 font-mono text-xs tracking-[0.1em] text-muted">02</span>
        <span className="font-display text-[clamp(1.75rem,5vw,3.25rem)] font-extrabold leading-none tracking-[-0.04em] transition-transform duration-300 group-hover:translate-x-2">
          {pick({ ko: '설문조사', en: 'Survey' })}
        </span>
      </a>
    </li>
  );

  const header = (
    <header
      className="fixed inset-x-0 top-0 z-50 backdrop-blur-md"
      style={{ height: 'var(--header-h)', background: 'var(--nav-bg)' }}
    >
      <div
        className={`container-w flex h-full items-center justify-between gap-8 border-b transition-colors duration-[280ms] ${
          scrolled || open ? 'border-line' : 'border-transparent'
        }`}
      >
        <Link to="/" className="shrink-0 text-strong" aria-label={`CROWD CRUSH (${ui.nav.home})`}>
          <Logo name="CROWD CRUSH" />
        </Link>

        <div className="flex items-center gap-6 xl:gap-9">
          <nav aria-label={ui.nav.label} className="hidden lg:block">
            <ul className="flex items-center gap-6 xl:gap-8">
              {navPages.map((p, i) => (
                <Fragment key={p.key}>
                  <li>
                    <NavLink
                      to={p.path}
                      end={p.path === '/'}
                      className={({ isActive }) =>
                        `inline-flex h-10 items-center border-b-2 font-mono text-xs font-medium uppercase tracking-[0.1em] transition-colors ${
                          isActive
                            ? 'border-accent text-strong'
                            : 'border-transparent text-muted hover:text-strong'
                        }`
                      }
                    >
                      {ui.pages[p.key].label}
                    </NavLink>
                  </li>
                  {i === 0 && surveyNavDesktop}
                </Fragment>
              ))}
              {isAdmin && (
                <li>
                  <NavLink
                    to="/admin"
                    className={({ isActive }) =>
                      `inline-flex h-10 items-center border-b-2 font-mono text-xs font-medium uppercase tracking-[0.1em] transition-colors ${
                        isActive
                          ? 'border-accent text-strong'
                          : 'border-transparent text-muted hover:text-strong'
                      }`
                    }
                  >
                    {adminLabel}
                  </NavLink>
                </li>
              )}
            </ul>
          </nav>

          {isLoggedIn && userEmail && (
            <div ref={accountRef} className="relative hidden lg:block border-l border-line pl-6">
              <button
                type="button"
                onClick={() => {
                  const r = accountRef.current?.getBoundingClientRect();
                  if (r)
                    setAccountPanelStyle({
                      top: r.bottom + 12,
                      left: r.left + r.width / 2,
                    });
                  setAccountOpen((v) => !v);
                }}
                aria-expanded={accountOpen}
                aria-label={userEmail}
                className="group flex h-9 items-center gap-2.5 rounded-full border border-line bg-card/80 py-1 pl-1.5 pr-3.5 transition-all duration-300 hover:border-accent hover:bg-card hover:shadow-[0_0_16px_rgba(255,77,94,0.2)]"
              >
                <span className="flex size-6 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-on-accent shadow-[0_0_8px_rgba(255,77,94,0.5)]">
                  {initialsOf(userEmail)}
                </span>
                <span className={`size-1.5 rounded-full animate-pulse ${dotClass}`} />
              </button>
              {accountMounted &&
                createPortal(
                  <div
                    ref={panelRef}
                    style={{
                      ...accountPanelStyle,
                      opacity: accountShown ? 1 : 0,
                      transform: accountShown
                        ? 'translate(-50%, 0) scale(1)'
                        : 'translate(-50%, -8px) scale(0.96)',
                      transformOrigin: 'top center',
                      transition: 'opacity 300ms var(--ease), transform 300ms var(--ease)',
                    }}
                    className="fixed z-[70] w-72 rounded-2xl border border-white/15 bg-white/[0.07] p-5 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl saturate-150 "
                  >
                    <div className="flex items-center gap-3 border-b border-line pb-4">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-on-accent shadow-[0_0_12px_rgba(255,77,94,0.4)]">
                        {initialsOf(userEmail)}
                      </span>
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted">
                          <span className={`size-1.5 rounded-full ${dotClass}`} />
                          {roleLabel}
                        </p>
                        <p
                          className="mt-0.5 truncate font-mono text-xs font-semibold text-strong"
                          title={userEmail}
                        >
                          {userEmail}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col gap-2">
                      <Link
                        to="/dashboard"
                        onClick={() => setAccountOpen(false)}
                        className="flex h-9 w-full items-center justify-center rounded-lg bg-white/[0.05] font-mono text-xs font-medium text-strong transition-colors hover:bg-accent hover:text-on-accent"
                      >
                        {ui.hero.ctaDashboard}
                      </Link>
                      {onLogout && (
                        <button
                          type="button"
                          onClick={() => {
                            setAccountOpen(false);
                            onLogout();
                          }}
                          className="flex h-8 w-full items-center justify-center font-mono text-xs text-muted transition-colors hover:text-accent"
                        >
                          {ui.nav.logout}
                        </button>
                      )}
                    </div>
                  </div>,
                  document.body
                )}
            </div>
          )}

          <LangToggle />

          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 items-center gap-3 font-mono text-xs font-medium uppercase tracking-[0.16em] text-strong lg:hidden"
          >
            {open ? ui.nav.close : ui.nav.menu}
            <span aria-hidden="true" className="relative block h-2.5 w-6">
              <span
                className={`absolute left-0 h-px w-6 bg-current transition-transform duration-300 ${
                  open ? 'top-1 rotate-[20deg]' : 'top-0'
                }`}
              />
              <span
                className={`absolute left-0 h-px w-6 bg-current transition-transform duration-300 ${
                  open ? 'top-1 -rotate-[20deg]' : 'top-2.5'
                }`}
              />
            </span>
          </button>
        </div>
      </div>
    </header>
  );

  const sheet = open && (
    <div
      ref={sheetRef}
      id="site-menu"
      role="dialog"
      aria-modal="true"
      aria-label={ui.nav.label}
      className="fixed inset-x-0 bottom-0 z-40 overflow-y-auto bg-bg lg:hidden"
      style={{ top: 'var(--header-h)' }}
    >
      <nav aria-label={ui.nav.label} className="container-w py-8 md:py-12">
        <ol>
          {navPages.map((p, i) => (
            <Fragment key={p.key}>
              <li className="border-b border-line">
                <NavLink
                  to={p.path}
                  end={p.path === '/'}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `group flex items-baseline gap-6 py-4 transition-colors md:gap-10 md:py-5 ${
                      isActive ? 'text-accent' : 'text-strong hover:text-accent'
                    }`
                  }
                >
                  <span className="w-8 font-mono text-xs tracking-[0.1em] text-muted">
                    {String(i === 0 ? 1 : i + 2).padStart(2, '0')}
                  </span>
                  <span className="font-display text-[clamp(1.75rem,5vw,3.25rem)] font-extrabold leading-none tracking-[-0.04em] transition-transform duration-300 group-hover:translate-x-2">
                    {ui.pages[p.key].label}
                  </span>
                </NavLink>
              </li>
              {i === 0 && surveyNavMobile}
            </Fragment>
          ))}
          {isAdmin && (
            <li className="border-b border-line">
              <NavLink
                to="/admin"
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `group flex items-baseline gap-6 py-4 transition-colors md:gap-10 md:py-5 ${
                    isActive ? 'text-accent' : 'text-strong hover:text-accent'
                  }`
                }
              >
                <span className="w-8 font-mono text-xs tracking-[0.1em] text-muted">ADM</span>
                <span className="font-display text-[clamp(1.75rem,5vw,3.25rem)] font-extrabold leading-none tracking-[-0.04em]">
                  {adminLabel}
                </span>
              </NavLink>
            </li>
          )}
        </ol>
        {isLoggedIn && userEmail && (
          <div className="mt-8 flex items-center justify-between border-b border-line pb-4 font-mono text-xs">
            <span className="text-muted">
              {ui.nav.loggedInAs}: <span className="text-strong">{userEmail}</span>
            </span>
            {onLogout && (
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  setOpen(false);
                }}
                className="text-accent hover:text-accent-hover"
              >
                {ui.nav.logout}
              </button>
            )}
          </div>
        )}
      </nav>
    </div>
  );

  return (
    <>
      {header}
      {sheet}
    </>
  );
}
