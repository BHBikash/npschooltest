import React, { useEffect, useState } from "react";
import api from "../../services/api";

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
      <h1 className="text-h1 text-primary dark:text-primary-light mb-2">School Admin Activity</h1>
      <p className="text-text-muted-light dark:text-text-muted-dark mb-6">
        Recent create, update, and delete actions performed by School Admins.
      </p>

      {loading && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">Loading...</p>
      )}

      {!loading && logs.length === 0 && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">
          No activity recorded yet.
        </p>
      )}

      {!loading && logs.length > 0 && (
        <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg divide-y divide-border-light dark:divide-border-dark">
          {logs.map((log) => (
            <div key={log._id} className="px-4 py-3 flex items-start justify-between gap-4">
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