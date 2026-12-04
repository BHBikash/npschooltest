import React from "react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../context/languagecontext";
import { schoolContent } from "../content/schoolcontent";

const MessageCard = ({ data, fontClass }) => (
  <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-6 flex flex-col">
    <h2 className={`text-h3 text-primary dark:text-primary-light mb-4 text-center ${fontClass}`}>{data.heading}</h2>

    {data.photo && (
      <img
        src={data.photo}
        alt={data.signature}
        className="w-24 h-24 rounded-full object-cover mx-auto mb-4 border border-border-light dark:border-border-dark"
      />
    )}

    <blockquote className="text-body text-text-light dark:text-text-dark leading-relaxed flex-1 italic">
      “{data.message}”
    </blockquote>

    <p className="text-small text-accent-text dark:text-accent mt-4 text-right">— {data.signature}</p>
  </div>
);

const About = () => {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const c = schoolContent[lang] || schoolContent.en;
  const fontClass = lang === "bn" ? "font-bengali" : "";

  return (
    <div className={`max-w-5xl mx-auto p-6 ${fontClass}`}>
      <h1 className={`text-h1 text-primary dark:text-primary-light mb-2 text-center ${fontClass}`}>{t("nav.about")}</h1>
      <p className="text-small text-text-muted-light dark:text-text-muted-dark text-center mb-8">{c.tagline}</p>

      <section className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-6 mb-8">
        <h2 className={`text-h2 text-primary dark:text-primary-light mb-4 ${fontClass}`}>{c.about.heading}</h2>
        <div className="flex flex-col gap-4">
          {c.about.paragraphs.map((p, i) => (
            <p key={i} className="text-body text-text-light dark:text-text-dark leading-relaxed">
              {p}
            </p>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <MessageCard data={c.director} fontClass={fontClass} />
        <MessageCard data={c.headTeacher} fontClass={fontClass} />
      </div>
    </div>
  );
};

export default About;
