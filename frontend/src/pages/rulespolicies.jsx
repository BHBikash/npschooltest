import React from "react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../context/languagecontext";
import { schoolContent } from "../content/schoolcontent";

const RulesPolicies = () => {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const c = schoolContent[lang] || schoolContent.en;
  const fontClass = lang === "bn" ? "font-bengali" : "";

  return (
    <div className={`max-w-3xl mx-auto p-6 ${fontClass}`}>
      <h1 className={`text-h1 text-primary dark:text-primary-light mb-8 text-center ${fontClass}`}>{t("nav.rules")}</h1>

      <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-6">
        <ol className="list-decimal pl-6 flex flex-col gap-4">
          {c.rules.items.map((rule, i) => (
            <li key={i} className="text-body text-text-light dark:text-text-dark leading-relaxed pl-1">
              {rule}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
};

export default RulesPolicies;
