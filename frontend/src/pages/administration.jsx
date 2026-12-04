import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../context/languagecontext";
import api, { API_ORIGIN } from "../services/api";
import { STAFF_CATEGORIES } from "../utils/designations";

const resolvePhoto = (photo) => {
  if (!photo) return "/placeholder-avatar.png";
  return photo.startsWith("/uploads") ? `${API_ORIGIN}${photo}` : photo;
};

const Administration = () => {
  const { t } = useTranslation();
  const { pick, lang } = useLanguage();
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/staff")
      .then((res) => setStaffList(res.data))
      .catch(() => setStaffList([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto p-6">
      {loading && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">{t("common.loading")}</p>
      )}

      {!loading && staffList.length === 0 && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">{t("common.noData")}</p>
      )}

      {!loading &&
        STAFF_CATEGORIES.map((section) => {
          const sectionStaff = staffList
            .filter((s) => s.category === section.value)
            .sort((a, b) => (a.serial ?? 0) - (b.serial ?? 0));

          if (sectionStaff.length === 0) return null; // hide empty sections

          return (
            <div key={section.value} className="mb-10">
              <h2 className="text-h2 text-primary dark:text-primary-light mb-4 border-b border-border-light dark:border-border-dark pb-2 text-center">
                {lang === "bn" ? section.bn : section.en}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                {sectionStaff.map((staff) => (
                  <div
                    key={staff._id}
                    className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-4 text-center"
                  >
                    <img loading="lazy" decoding="async"
                      src={resolvePhoto(staff.photo)}
                      alt={pick(staff.name)}
                      className="w-20 h-20 rounded-full object-cover mx-auto mb-3 border border-border-light dark:border-border-dark"
                    />
                    <p className="text-h3 text-text-light dark:text-text-dark">{pick(staff.name)}</p>
                    <p className="text-small text-accent-text dark:text-accent mb-1">{pick(staff.designation)}</p>
                    {pick(staff.subject) && (
                      <p className="text-small text-text-muted-light dark:text-text-muted-dark mb-2">
                        {pick(staff.subject)}
                      </p>
                    )}
                    {pick(staff.bio) && (
                      <p className="text-small text-text-muted-light dark:text-text-muted-dark mb-2">
                        {pick(staff.bio)}
                      </p>
                    )}
                    {staff.contact && (
                      <p className="text-small text-text-light dark:text-text-dark">{staff.contact}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
    </div>
  );
};

export default Administration;