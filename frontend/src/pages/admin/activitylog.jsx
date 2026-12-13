import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { PageHeader, EmptyState } from "../../components/admin/adminui";

const actionColor = {
  create: "text-green-700 dark:text-green-400",
  update: "text-amber-700 dark:text-amber-400",
  delete: "text-red-700 dark:text-red-400",
  "status-update": "text-blue-700 dark:text-blue-400"
};

const formatTime = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short"
  });
};

const ActivityLog = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/activity?limit=100")
      .then((res) => setLogs(res.data))
      .catch(() => setLogs([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader title="School Admin Activity">
        Recent create, update, and delete actions performed by School Admins.
      </PageHeader>

      {loading && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">Loading...</p>
      )}

      {!loading && logs.length === 0 && (
        <EmptyState title="No activity recorded yet." />
      )}

      {!loading && logs.length > 0 && (
        <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl divide-y divide-border-light dark:divide-border-dark shadow-sm overflow-hidden">
          {logs.map((log) => (
            <div key={log._id} className="px-4 py-3 flex items-start justify-between gap-4 transition-colors hover:bg-background-light/60 dark:hover:bg-background-dark/60">
              <div>
                <p className="text-small text-text-light dark:text-text-dark">
                  <span className="font-medium">{log.userName}</span>{" "}
                  <span className="text-text-muted-light dark:text-text-muted-dark capitalize">
                    ({log.role})
                  </span>{" "}
                  <span className={actionColor[log.action] || ""}>{log.action}</span> a{" "}
                  <span className="font-medium">{log.module}</span>
                </p>
                {log.description && (
                  <p className="text-small text-text-muted-light dark:text-text-muted-dark">
                    {log.description}
                  </p>
                )}
              </div>
              <span className="text-small text-text-muted-light dark:text-text-muted-dark whitespace-nowrap">
                {formatTime(log.createdAt)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ActivityLog;