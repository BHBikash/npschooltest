import React, { createContext, useContext, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

const LanguageContext = createContext();

const STORAGE_KEY = "lang";

// A returning visitor gets the language they chose last time; a first-time visitor gets Bengali
// if their browser is set to Bengali, otherwise English.
const initialLanguage = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "bn") return saved;
  } catch (err) {
    // saved settings unavailable (e.g. private browsing) — fall through
  }
  return (navigator.language || "").toLowerCase().startsWith("bn") ? "bn" : "en";
};

// Wraps i18next so any component can read/toggle the current language
// and so DB-driven bilingual content can pick { en, bn } by the same key.
export const LanguageProvider = ({ children }) => {
  const { i18n } = useTranslation();
  const [lang, setLang] = useState(() => {
    const chosen = initialLanguage();
    i18n.changeLanguage(chosen); // set before the first paint so the page doesn't flash English
    return chosen;
  });

  // Keep i18next, <html lang>, the Bengali-font class and the saved choice in step with the language
  useEffect(() => {
    i18n.changeLanguage(lang);
    document.documentElement.lang = lang;
    document.documentElement.classList.toggle("lang-bn", lang === "bn");
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (err) {
      // ignore — the choice just won't be remembered
    }
  }, [lang, i18n]);

  const toggleLanguage = () => setLang((prev) => (prev === "en" ? "bn" : "en"));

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
