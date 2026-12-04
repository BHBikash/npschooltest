import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../../context/languagecontext";
import api, { API_ORIGIN } from "../../services/api";

const resolvePhoto = (photo) => {
  if (!photo) return "/placeholder-avatar.png";
  return photo.startsWith("/uploads") ? `${API_ORIGIN}${photo}` : photo;
};

const TopperTicker = () => {
  const { t } = useTranslation();
  const { pick } = useLanguage();
  const [toppers, setToppers] = useState([]);

  useEffect(() => {
    api
      .get("/toppers")
      .then((res) => setToppers(res.data))
      .catch(() => setToppers([]));
  }, []);

  if (toppers.length === 0) return null;

  return (
    <section className="w-full py-6 px-6">
      <h2 className="text-h2 text-primary dark:text-primary-light mb-4">{t("ticker.toppers")}</h2>
      <div className="flex gap-4 overflow-x-auto">
        {toppers.map((topper) => (
          <div
            key={topper._id}
            className="min-w-[160px] bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-3 text-center shrink-0"
          >
            <img loading="lazy" decoding="async"
              src={resolvePhoto(topper.photo)}
              alt={pick(topper.studentName)}
              className="w-16 h-16 rounded-full mx-auto object-cover mb-2 border border-border-light dark:border-border-dark"
            />
            <p className="font-medium text-text-light dark:text-text-dark">{pick(topper.studentName)}</p>
            <p className="text-small text-text-muted-light dark:text-text-muted-dark capitalize">
              {topper.category}
            </p>
            <p className="text-small text-accent-text dark:text-accent">{pick(topper.achievement)}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default TopperTicker;
