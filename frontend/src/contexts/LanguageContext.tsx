import React, { createContext, useContext, useState, useEffect } from 'react';
import { LanguageCode } from '../types';
import { translations, Translations } from '../i18n';

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: Translations;
  languageNames: Record<LanguageCode, { label: string; native: string }>;
}

export const LANGUAGE_NAMES: Record<LanguageCode, { label: string; native: string }> = {
  te: { label: 'Telugu', native: 'తెలుగు' },
  hi: { label: 'Hindi', native: 'हिन्दी' },
  ta: { label: 'Tamil', native: 'தமிழ்' },
  kn: { label: 'Kannada', native: 'ಕನ್ನಡ' },
  ml: { label: 'Malayalam', native: 'മലയാളം' },
  en: { label: 'English', native: 'English' }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('voicecare_language') as LanguageCode;
    return saved && translations[saved] ? saved : 'te';
  });

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    localStorage.setItem('voicecare_language', lang);
  };

  const t = translations[language] || translations.en;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, languageNames: LANGUAGE_NAMES }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
