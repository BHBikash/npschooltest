import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../context/languagecontext";
import api, { API_ORIGIN } from "../services/api";

const categoryColor = {
  general: "bg-border-light/30 text-text-light dark:text-text-dark",
  exam: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  holiday: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  event: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300"
};

const Notices = () => {
  const { t } = useTranslation();
  const { pick } = useLanguage();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/notices")
      .then((res) => setNotices(res.data))
      .catch(() => setNotices([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-h1 text-primary dark:text-primary-light mb-6">{t("nav.notices")}</h1>

      {loading && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">{t("common.loading")}</p>
      )}

      {!loading && notices.length === 0 && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">{t("common.noData")}</p>
      )}

      {!loading && notices.length > 0 && (
        <div className="overflow-x-auto bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-light dark:border-border-dark">
                <th className="py-3 px-4 text-small text-text-muted-light dark:text-text-muted-dark whitespace-nowrap">
                  Date
                </th>
                <th className="py-3 px-4 text-small text-text-muted-light dark:text-text-muted-dark">
                  Title
                </th>
                <th className="py-3 px-4 text-small text-text-muted-light dark:text-text-muted-dark">
                  Description
                </th>
                <th className="py-3 px-4 text-small text-text-muted-light dark:text-text-muted-dark whitespace-nowrap">
                  Notice Type
                </th>
                <th className="py-3 px-4 text-small text-text-muted-light dark:text-text-muted-dark whitespace-nowrap">
                  File
                </th>
              </tr>
            </thead>
            <tbody>
              {notices.map((notice) => {
                const hasFile = Boolean(notice.file?.url);
                const viewUrl = hasFile ? `${API_ORIGIN}${notice.file.url}` : null;
                const downloadUrl = hasFile ? `${API_ORIGIN}/api/notices/${notice._id}/download` : null;

                return (
                  <tr key={notice._id} className="border-b border-border-light dark:border-border-dark last:border-b-0">
                    <td className="py-3 px-4 text-small text-text-muted-light dark:text-text-muted-dark whitespace-nowrap align-top">
                      {new Date(notice.datePosted).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-small text-text-light dark:text-text-dark font-medium align-top">
                      {pick(notice.title)}
                    </td>
                    <td className="py-3 px-4 text-small text-text-muted-light dark:text-text-muted-dark align-top">
                      {pick(notice.description)}
                    </td>
                    <td className="py-3 px-4 align-top">
                      <span
                        className={`text-small px-2 py-0.5 rounded capitalize whitespace-nowrap ${
                          categoryColor[notice.category] || ""
                        }`}
                      >
                        {notice.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 align-top">
                      {hasFile ? (
                        <div className="flex gap-2">
                          <a
                            href={viewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-small border border-border-light dark:border-border-dark rounded px-2 py-1 text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light transition-colors whitespace-nowrap"
                          >
                            View
                          </a>
                          <a
                            href={downloadUrl}
                            className="text-small bg-primary dark:bg-primary-light text-white dark:text-background-dark rounded px-2 py-1 hover:bg-primary-dark transition-colors whitespace-nowrap"
                          >
                            Download
                          </a>
                        </div>
                      ) : (
                        <span className="text-small text-text-muted-light dark:text-text-muted-dark">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Notices;
