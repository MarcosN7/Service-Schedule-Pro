
'use client';

import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import en from '../locales/en.json';
import es from '../locales/es.json';
import ptBR from '../locales/pt-BR.json';

const translations: { [key: string]: any } = {
  en,
  es,
  'pt-BR': ptBR,
};

type I18nContextType = {
  language: string;
  setLanguage: (language: string) => void;
  t: (key: string) => string;
  getTranslation: (lang: string, key: string) => string;
};

const I18nContext = createContext<I18nContextType | null>(null);

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState('pt-BR');

  useEffect(() => {
    const storedLang = localStorage.getItem('language');
    if (storedLang && translations[storedLang]) {
      setLanguageState(storedLang);
      document.documentElement.lang = storedLang;
    } else {
        document.documentElement.lang = 'pt-BR';
    }
  }, []);

  const setLanguage = (lang: string) => {
    if (translations[lang]) {
      setLanguageState(lang);
      localStorage.setItem('language', lang);
      document.documentElement.lang = lang;
    }
  };

  const getTranslation = useCallback((lang: string, key: string): string => {
    const keys = key.split('.');
    let result = translations[lang];
    for (const k of keys) {
      result = result?.[k];
      if (result === undefined) {
        return key;
      }
    }
    return result || key;
  }, []);
  
  const t = useCallback((key: string): string => {
    return getTranslation(language, key);
  }, [language, getTranslation]);

  return (
    <I18nContext.Provider value={{ language, setLanguage, t, getTranslation }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useTranslation = () => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useTranslation must be used within an I18nProvider');
  }
  return context;
};
