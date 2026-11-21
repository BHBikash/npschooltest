import React from "react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../context/languagecontext";
import { schoolContent } from "../content/schoolcontent";

const Facilities = () => {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const c = schoolContent[lang] || schoolContent.en;
  const fontClass = lang === "bn" ? "font-bengali" : "";

  return (
    <div className={`max-w-4xl mx-auto p-6 ${fontClass}`}>
      <h1 className={`text-h1 text-primary dark:text-primary-light mb-8 text-center ${fontClass}`}>{t("nav.facilities")}</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {c.facilities.items.map((item) => (
          <div
            key={item.title}
            className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-5"
          >
            <h2 className={`text-h3 text-primary dark:text-primary-light mb-2 ${fontClass}`}>{item.title}</h2>
            <p className="text-body text-text-light dark:text-text-dark leading-relaxed">{item.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Facilities;
