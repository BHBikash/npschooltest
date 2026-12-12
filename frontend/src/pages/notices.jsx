import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../context/languagecontext";
import { API_ORIGIN } from "../services/api";
import { useApiList } from "../hooks/useapilist";

const categoryColor = {
  general: "bg-border-light/30 text-text-light dark:text-text-dark",
  exam: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  holiday: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  event: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300"
};

const words = {
  en: {
    view: "View",
    download: "Download",
    readMore: "Read more",
    showLess: "Show less",
    categories: { general: "General", exam: "Exam", holiday: "Holiday", event: "Event" }
  },
  bn: {
    view: "দেখুন",
    download: "ডাউনলোড",
    readMore: "আরও পড়ুন",
    showLess: "কম দেখুন",
    categories: { general: "সাধারণ", exam: "পরীক্ষা", holiday: "ছুটি", event: "ইভেন্ট" }
  }
};

// Descriptions longer than this are cut to three lines, with a "Read more" button
const LONG_DESCRIPTION = 180;

// One notice: date and type, a long bold title, a short preview of the description, and the file buttons
export const NoticeCard = ({ notice }) => {
  const { lang, pick } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const w = words[lang] || words.en;
  const fontClass = lang === "bn" ? "font-bengali" : "";

  const description = pick(notice.description);
  const isLong = description.length > LONG_DESCRIPTION;
  const hasFile = Boolean(notice.file?.url);
  const viewUrl = hasFile ? `${API_ORIGIN}${notice.file.url}` : null;
  const downloadUrl = hasFile ? `${API_ORIGIN}/api/notices/${notice._id}/download` : null;

  const date = new Date(notice.datePosted).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  return (
    <article
      className={`bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-5 ${fontClass}`}
    >
      <div className="flex flex-wrap items-center gap-3 mb-2">
        <time dateTime={notice.datePosted} className="text-small text-text-muted-light dark:text-text-muted-dark">
          {date}
        </time>
        {notice.category && (
          <span className={`text-small px-2 py-0.5 rounded ${categoryColor[notice.category] || ""}`}>
            {w.categories[notice.category] || notice.category}
          </span>
        )}
      </div>

      <h2 className={`text-xl sm:text-h3 font-bold leading-snug text-primary dark:text-primary-light ${fontClass}`}>
        {pick(notice.title)}
      </h2>

      {description && (
        <>
          <p
            className={`text-body text-text-light dark:text-text-dark leading-relaxed mt-2 whitespace-pre-line ${
              expanded ? "" : "line-clamp-3"
            }`}
          >
            {description}
          </p>
          {isLong && (
            <button
              type="button"
              onClick={() => setExpanded((open) => !open)}
              aria-expanded={expanded}
              className="text-small text-accent-text dark:text-accent hover:underline mt-1"
            >
              {expanded ? w.showLess : w.readMore}
            </button>
          )}
        </>
      )}

      {hasFile && (
        <div className="flex flex-wrap gap-2 mt-4">
          <a
            href={viewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-small border border-border-light dark:border-border-dark rounded px-4 py-1.5 text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light transition-colors"
          >
            {w.view}
          </a>
          <a
            href={downloadUrl}
            className="text-small bg-primary dark:bg-primary-light text-white dark:text-background-dark rounded px-4 py-1.5 hover:bg-primary-dark dark:hover:bg-accent transition-colors"
          >
            {w.download}
          </a>
        </div>
      )}
    </article>
  );
};

const Notices = () => {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const { items: notices, loading } = useApiList("/notices");
  const fontClass = lang === "bn" ? "font-bengali" : "";

  return (
    <div className={`max-w-4xl mx-auto p-6 ${fontClass}`}>
      <h1 className={`text-h1 text-primary dark:text-primary-light mb-6 ${fontClass}`}>{t("nav.notices")}</h1>

      {loading && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">{t("common.loading")}</p>
      )}

      {!loading && notices.length === 0 && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">{t("common.noData")}</p>
      )}

      <div className="flex flex-col gap-4">
        {notices.map((notice) => (
          <NoticeCard key={notice._id} notice={notice} />
        ))}
      </div>
    </div>
  );
};

export default Notices;
