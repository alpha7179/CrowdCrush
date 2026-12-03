import { useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { useLang } from '../hooks/useLang';
import { usePageScroll } from '../hooks/usePageScroll';
import { pageKeyFromPath } from '../pages/routes';
import { Footer } from './Footer';
import { Header } from './Header';
import { SideNav } from './SideNav';

interface LayoutProps {
  isLoggedIn?: boolean;
  userEmail?: string;
  isAdmin?: boolean;
  onLogout?: () => void;
}

export function Layout({ isLoggedIn, userEmail, isAdmin, onLogout }: LayoutProps) {
  const { ui } = useLang();
  const { pathname, hash, key } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const first = useRef(true);
  usePageScroll(pathname);
  const navType = useNavigationType();

  const positions = useRef(new Map<string, number>());

  useEffect(() => {
    const map = positions.current;
    let raf = 0;
    const save = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => map.set(key, window.scrollY));
    };
    window.addEventListener('scroll', save, { passive: true });
    return () => {
      window.removeEventListener('scroll', save);
      cancelAnimationFrame(raf);
    };
  }, [key]);

  useEffect(() => {
    const saved = navType === 'POP' ? positions.current.get(key) : undefined;
    if (!hash || saved !== undefined) {
      window.scrollTo({ top: saved ?? 0, behavior: 'instant' });
    }
    if (first.current) first.current = false;
    else mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  useEffect(() => {
    const pageKey = pageKeyFromPath(pathname);
    if (!pageKey || pageKey === 'overview') {
      document.title = 'CrowdCrush';
    } else {
      document.title = `CrowdCrush > ${ui.pages[pageKey].label}`;
    }
  }, [pathname, ui]);

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-[3px] bg-accent px-4 py-3 font-mono text-xs font-medium uppercase tracking-[0.14em] text-on-accent focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {ui.skip}
      </a>
      <Header isLoggedIn={isLoggedIn} userEmail={userEmail} isAdmin={isAdmin} onLogout={onLogout} />
      <SideNav numbered={pathname === '/'} />
      <main
        id="main"
        ref={mainRef}
        tabIndex={-1}
        className={`min-h-svh outline-none ${navType === 'POP' ? '' : 'page-in'}`}
        key={pathname}
      >
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
