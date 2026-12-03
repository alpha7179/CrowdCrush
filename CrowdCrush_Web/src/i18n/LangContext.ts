import { createContext } from 'react';
import type { L, Lang, UiDict } from './types';

export interface LangContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  ui: UiDict;
  pick: (value: L | string) => string;
}

export const LangContext = createContext<LangContextValue | null>(null);
