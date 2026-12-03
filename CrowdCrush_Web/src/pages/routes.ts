import type { PageKey } from '../i18n/types';

export interface RouteEntry {
  key: PageKey;
  path: string;
  ghost: readonly [string, string];
}

export const PAGES: RouteEntry[] = [
  { key: 'overview', path: '/', ghost: ['CROWD', 'CRUSH'] },
  { key: 'dashboard', path: '/dashboard', ghost: ['RESULT', 'REPORT'] },
  { key: 'login', path: '/login', ghost: ['ACCESS', 'PORTAL'] },
];

export function pageNumber(key: PageKey): string {
  const idx = PAGES.findIndex((p) => p.key === key);
  return String(idx + 1).padStart(2, '0');
}

export function pageKeyFromPath(pathname: string): PageKey | undefined {
  if (pathname === '/code') return 'dashboard';
  return PAGES.find((p) => p.path === pathname)?.key;
}
