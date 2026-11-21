import React from "react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../context/languagecontext";
import { faqContent } from "../content/faqcontent";

const hasItems = (content) => content?.groups?.some((group) => group.items?.length > 0);

const FAQ = () => {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const fontClass = lang === "bn" ? "font-bengali" : "";

  // Use the visitor's language; if it has no questions yet, fall back to whichever language does
  const content = [faqContent[lang], faqContent.en, faqContent.bn].find(hasItems);
  const groups = content ? content.groups.filter((group) => group.items?.length > 0) : [];

  return (
    <div className={`max-w-3xl mx-auto p-6 ${fontClass}`}>
      <h1 className={`text-h1 text-primary dark:text-primary-light mb-8 text-center ${fontClass}`}>
        {t("nav.faq")}
      </h1>

      {groups.length === 0 && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark text-center">
          {t("common.noData")}
        </p>
      )}

      <div className="flex flex-col gap-10">
        {groups.map((group, groupIndex) => (
          <section key={groupIndex}>
            {group.title && (
              <h2
                className={`text-h2 text-primary dark:text-primary-light mb-4 pb-2 border-b border-border-light dark:border-border-dark ${fontClass}`}
              >
                {group.title}
              </h2>
            )}

            <div className="flex flex-col gap-4">
              {group.items.map((item, itemIndex) => (
                <div
                  key={itemIndex}
                  className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-5"
                >
                  <h3 className={`text-h3 text-primary dark:text-primary-light mb-2 ${fontClass}`}>
                    {item.question}
                  </h3>
                  <p className="text-body text-text-light dark:text-text-dark leading-relaxed whitespace-pre-line">
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};

export default FAQ;
