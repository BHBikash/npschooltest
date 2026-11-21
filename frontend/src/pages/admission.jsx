import React from "react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../context/languagecontext";
import { admissionContent } from "../content/admissioncontent";
import AdmissionForm from "../components/forms/admissionform";

const Admission = () => {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const c = admissionContent[lang] || admissionContent.en;
  const fontClass = lang === "bn" ? "font-bengali" : "";

  return (
    <div className={`max-w-xl mx-auto p-6 ${fontClass}`}>
      <h1 className={`text-h1 text-primary dark:text-primary-light mb-3 text-center ${fontClass}`}>
        {t("nav.admission")}
      </h1>
      <p className="text-body text-text-muted-light dark:text-text-muted-dark text-center mb-6">{c.intro}</p>
      <AdmissionForm />
    </div>
  );
};

export default Admission;
