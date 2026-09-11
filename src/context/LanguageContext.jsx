import React, { createContext, useState, useContext, useEffect, useCallback, useMemo } from 'react';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => {
    return localStorage.getItem('site_lang') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('site_lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleLang = useCallback(() => {
    setLang((prev) => (prev === 'en' ? 'ne' : 'en'));
  }, []);

  // Translation helper: returns English or Nepali string based on current language
  const t = useCallback((en, ne) => {
    if (lang === 'ne') {
      return ne !== null && ne !== undefined && ne !== '' ? ne : en;
    }
    return en !== null && en !== undefined && en !== '' ? en : ne;
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang, toggleLang, t }), [lang, toggleLang, t]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
