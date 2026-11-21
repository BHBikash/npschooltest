import React, { createContext, useContext, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

const LanguageContext = createContext();

// Wraps i18next so any component can read/toggle the current language
// and so DB-driven bilingual content can pick { en, bn } by the same key.
export const LanguageProvider = ({ children }) => {
  const { i18n } = useTranslation();
  const [lang, setLang] = useState(i18n.language || "en");

  // Keep <html> in sync with the language: the lang attribute (browsers, screen readers)
  // and a class the stylesheet uses to switch to a Bengali-capable font site-wide
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.classList.toggle("lang-bn", lang === "bn");
  }, [lang]);

  const toggleLanguage = () => {
    const next = lang === "en" ? "bn" : "en";
    i18n.changeLanguage(next);
    setLang(next);
  };

  // Helper for DB content: given a bilingual field object, return the right
  // language string — falls back to the other language if the chosen one is empty.
  const pick = (field) => {
    if (!field) return "";
    return field[lang] || field.en || field.bn || "";
  };

  return (
    <LanguageContext.Provider value={{ lang, toggleLanguage, pick }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
