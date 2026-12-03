import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { detectLang, saveLang } from './detect';
import { en } from './en';
import { ko } from './ko';
import { LangContext, type LangContextValue } from './LangContext';
import type { L, Lang } from './types';

const dictionaries = { ko, en } as const;

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(detectLang);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    saveLang(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo<LangContextValue>(
    () => ({
      lang,
      setLang,
      ui: dictionaries[lang],
      pick: (v: L | string) => (typeof v === 'string' ? v : v[lang]),
    }),
    [lang, setLang]
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}
