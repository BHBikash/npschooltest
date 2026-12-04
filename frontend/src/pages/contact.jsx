import React from "react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../context/languagecontext";
import { schoolContent } from "../content/schoolcontent";

const Contact = () => {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const c = schoolContent[lang] || schoolContent.en;
  const fontClass = lang === "bn" ? "font-bengali" : "";

  const labelClass = "text-small font-medium text-text-muted-light dark:text-text-muted-dark mb-1";
  const valueClass = "text-body text-text-light dark:text-text-dark";
  const linkClass = "text-body text-accent-text dark:text-accent hover:underline";

  return (
    <div className={`max-w-2xl mx-auto p-6 ${fontClass}`}>
      <h1 className={`text-h1 text-primary dark:text-primary-light mb-8 text-center ${fontClass}`}>{t("nav.contact")}</h1>

      <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg divide-y divide-border-light dark:divide-border-dark">
        <div className="p-5">
          <p className={labelClass}>{c.contact.addressLabel}</p>
          <p className={valueClass}>{c.contact.address}</p>
        </div>

        <div className="p-5">
          <p className={labelClass}>{c.contact.phonesLabel}</p>
          <div className="flex flex-col gap-2">
            {c.contact.phones.map((phone) => (
              <p key={phone.tel} className={valueClass}>
                <a href={`tel:${phone.tel}`} className={linkClass}>
                  {phone.display}
                </a>{" "}
                <span className="text-text-muted-light dark:text-text-muted-dark">({phone.role})</span>
              </p>
            ))}
          </div>
        </div>

        <div className="p-5">
          <p className={labelClass}>{c.contact.emailLabel}</p>
          <a href={`mailto:${c.contact.email}`} className={linkClass}>
            {c.contact.email}
          </a>
        </div>
      </div>
    </div>
  );
};

export default Contact;
