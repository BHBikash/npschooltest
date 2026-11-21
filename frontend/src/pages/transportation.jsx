import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../context/languagecontext";
import api from "../services/api";

const Transportation = () => {
  const { t } = useTranslation();
  const { pick } = useLanguage();
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/routes")
      .then((res) => setRoutes(res.data))
      .catch(() => setRoutes([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-h1 text-primary dark:text-primary-light mb-6">{t("nav.transportation")}</h1>

      {loading && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">{t("common.loading")}</p>
      )}

      {!loading && routes.length === 0 && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">{t("common.noData")}</p>
      )}

      <div className="flex flex-col gap-4">
        {routes.map((route) => (
          <div
            key={route._id}
            className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-4"
          >
            <div className="flex items-center justify-between gap-3 mb-2 flex-wrap">
              <h2 className="text-h3 text-text-light dark:text-text-dark">{pick(route.routeName)}</h2>
              <span className="text-small px-2 py-0.5 rounded bg-accent/20 text-text-light dark:text-text-dark whitespace-nowrap">
                {route.vehicleNumber}
              </span>
            </div>

            <p className="text-small text-text-muted-light dark:text-text-muted-dark mb-3">
              🕒 {route.timing}
            </p>

            {route.stops?.length > 0 && (
              <div className="mb-3">
                <p className="text-small font-medium text-text-light dark:text-text-dark mb-1">Stops:</p>
                <div className="flex flex-wrap gap-2">
                  {route.stops.map((stop, i) => (
                    <span
                      key={i}
                      className="text-small px-2 py-0.5 rounded bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark text-text-light dark:text-text-dark"
                    >
                      {pick(stop)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {route.assignedStaff?.name && (
              <p className="text-small text-text-muted-light dark:text-text-muted-dark">
                Driver/Attendant: {route.assignedStaff.name}
                {route.assignedStaff.contact && ` — ${route.assignedStaff.contact}`}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Transportation;
