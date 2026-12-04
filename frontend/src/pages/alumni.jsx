import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../context/languagecontext";
import api, { API_ORIGIN } from "../services/api";

const resolvePhoto = (photo) => {
  if (!photo) return "/placeholder-avatar.png";
  return photo.startsWith("/uploads") ? `${API_ORIGIN}${photo}` : photo;
};

const Alumni = () => {
  const { t } = useTranslation();
  const { pick } = useLanguage();
  const [alumniList, setAlumniList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/alumni")
      .then((res) => setAlumniList(res.data))
      .catch(() => setAlumniList([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-h1 text-primary dark:text-primary-light mb-6 text-center">{t("nav.alumni")}</h1>

      {loading && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">{t("common.loading")}</p>
      )}

      {!loading && alumniList.length === 0 && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">{t("common.noData")}</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {alumniList.map((alumnus) => (
          <div
            key={alumnus._id}
            className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-4 text-center"
          >
            <img loading="lazy" decoding="async"
              src={resolvePhoto(alumnus.photo)}
              alt={pick(alumnus.name)}
              className="w-20 h-20 rounded-full object-cover mx-auto mb-3 border border-border-light dark:border-border-dark"
            />
            <p className="text-h3 text-text-light dark:text-text-dark">{pick(alumnus.name)}</p>
            <p className="text-small text-accent-text dark:text-accent mb-1">Batch {alumnus.batchYear}</p>
            {pick(alumnus.currentPosition) && (
              <p className="text-small text-text-muted-light dark:text-text-muted-dark mb-2">
                {pick(alumnus.currentPosition)}
              </p>
            )}
            {pick(alumnus.story) && (
              <p className="text-small text-text-muted-light dark:text-text-muted-dark">
                {pick(alumnus.story)}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Alumni;
