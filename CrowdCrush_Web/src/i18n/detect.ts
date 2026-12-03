import type { Lang } from './types';

const STORAGE_KEY = 'lang';

const isLang = (v: unknown): v is Lang => v === 'ko' || v === 'en';

export function detectLang(): Lang {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isLang(saved)) return saved;
  } catch {
    void 0;
  }
  const nav = typeof navigator === 'undefined' ? 'ko' : navigator.language;
  return nav.toLowerCase().startsWith('ko') ? 'ko' : 'en';
}

export function saveLang(lang: Lang): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    void 0;
  }
}
