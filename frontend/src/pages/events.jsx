import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../context/languagecontext";
import api from "../services/api";

const Events = () => {
  const { t } = useTranslation();
  const { pick } = useLanguage();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/events")
      .then((res) => setEvents(res.data))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-h1 text-primary dark:text-primary-light mb-6 text-center">{t("nav.events")}</h1>

      {loading && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">{t("common.loading")}</p>
      )}

      {!loading && events.length === 0 && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">{t("common.noData")}</p>
      )}

      <div className="flex flex-col gap-4">
        {events.map((event) => (
          <div
            key={event._id}
            className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-4"
          >
            <div className="flex items-center justify-between gap-3 mb-2 flex-wrap">
              <h2 className="text-h3 text-text-light dark:text-text-dark">{pick(event.title)}</h2>
              <span className="text-small px-2 py-0.5 rounded bg-accent/20 text-text-light dark:text-text-dark whitespace-nowrap">
                {pick(event.category)}
              </span>
            </div>

            {pick(event.description) && (
              <p className="text-body text-text-muted-light dark:text-text-muted-dark mb-2">
                {pick(event.description)}
              </p>
            )}

            <p className="text-small text-text-muted-light dark:text-text-muted-dark">
              {new Date(event.date).toLocaleDateString(undefined, {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric"
              })}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Events;
