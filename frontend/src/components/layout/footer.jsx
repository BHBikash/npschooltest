import React from "react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../../context/languagecontext";
import { footerContent, developer } from "../../content/footercontent";
import logo from "../../assets/logo-outline.jpg";

const Footer = () => {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const c = footerContent[lang] || footerContent.en;
  const fontClass = lang === "bn" ? "font-bengali" : "";

  const year = new Date().getFullYear();
  const yearText = lang === "bn" ? new Intl.NumberFormat("bn-BD", { useGrouping: false }).format(year) : year;

  const mutedText = "text-small text-text-muted-light dark:text-text-muted-dark";

  return (
    <footer
      className={`mt-10 border-t border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark ${fontClass}`}
    >
      <div className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* 1. Branding */}
        <div className="flex items-center gap-3">
          <img src={logo} alt={t("school.name")} className="h-12 w-12 object-contain opacity-90" />
          <div>
            <p className="text-h3 text-primary dark:text-primary-light">{t("school.name")}</p>
            {t("school.tagline") && <p className={mutedText}>{t("school.tagline")}</p>}
          </div>
        </div>

        {/* 2. Address and contact */}
        <div className={`${mutedText} space-y-1`}>
          <p>{t("footer.address")}</p>
          <p>
            {t("footer.eiin")} &nbsp;|&nbsp; {t("footer.schoolCode")}
          </p>
          <p>{t("footer.phone")}</p>
          <p className="break-all">{t("footer.email")}</p>
        </div>

        {/* 3. Copyright and credit */}
        <div className={`${mutedText} space-y-2 md:text-right`}>
          <p>
            © {yearText} {t("school.name")} {c.trustee}. {c.rights}
          </p>
          <p>
            {c.creditPrefix}{" "}
            {developer.url ? (
              <a
                href={developer.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent-text dark:text-accent hover:underline"
              >
                {developer.name}
              </a>
            ) : (
              <span className="text-text-light dark:text-text-dark">{developer.name}</span>
            )}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
