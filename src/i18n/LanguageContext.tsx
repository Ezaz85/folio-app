import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { STORAGE_KEYS } from '../constants';
import type { Lang, NumeralMode } from '../types';
import { TRANSLATIONS, type Translations } from './translations';

interface LanguageContextValue {
  lang: Lang;
  numeralMode: NumeralMode;
  t: Translations;
  setLang: (next: Lang) => void;
  setNumeralMode: (next: NumeralMode) => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readStoredLang(): Lang {
  try {
    const v = localStorage.getItem(STORAGE_KEYS.lang);
    if (v === 'en' || v === 'bn') return v;
  } catch {
    // ignore
  }
  return 'bn';
}

function readStoredNumeral(): NumeralMode {
  try {
    const v = localStorage.getItem(STORAGE_KEYS.numeral);
    if (v === 'bn' || v === 'en') return v;
  } catch {
    // ignore
  }
  return 'en';
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(readStoredLang);
  const [numeralMode, setNumeralState] = useState<NumeralMode>(readStoredNumeral);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEYS.lang, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.numeral, numeralMode);
    } catch {
      // ignore
    }
  }, [numeralMode]);

  const setLang = useCallback((next: Lang) => setLangState(next), []);
  const setNumeralMode = useCallback((next: NumeralMode) => setNumeralState(next), []);

  return (
    <LanguageContext.Provider
      value={{
        lang,
        numeralMode,
        t: TRANSLATIONS[lang],
        setLang,
        setNumeralMode,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
