import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/authcontext";
import { ADMIN_BASE } from "../../utils/hosts";
import { PageHeader, StatCard, Panel, EmptyState } from "../../components/admin/adminui";
import Icon from "../../components/admin/icons";

const adminPath = (suffix = "") => `${ADMIN_BASE}${suffix}`;

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

const shortDate = (value) =>
  new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

const quickActions = [
  { label: "Publish a notice", path: "/notices", icon: "notices" },
  { label: "Add an event", path: "/events", icon: "events" },
  { label: "Upload photos", path: "/gallery", icon: "gallery" },
  { label: "Edit class routine", path: "/routine", icon: "routine" }
];

// The page itself: shows whatever has been loaded so far (null means still loading)
export const DashboardView = ({ data, user, isSuperAdmin }) => {

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const waiting = data?.admissions ? data.admissions.filter((a) => !a.contacted) : null;
  const upcoming = data?.events ? data.events.filter((e) => new Date(e.date) >= today) : null;
  const firstName = (user?.name || "").split(" ")[0];

  return (
    <div>
      <PageHeader title={`${greeting()}${firstName ? `, ${firstName}` : ""}`}>
        {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
      </PageHeader>

      {/* The numbers that matter */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Applications waiting for a call"
          value={waiting ? waiting.length : null}
          hint={data?.admissions ? `${data.admissions.length} received in total` : undefined}
          to={adminPath("/admissions")}
          icon="admissions"
          highlight={Boolean(waiting && waiting.length > 0)}
        />
        <StatCard
          label="Upcoming events"
          value={upcoming ? upcoming.length : null}
          hint={data?.events ? `${data.events.length} events in total` : undefined}
          to={adminPath("/events")}
          icon="events"
        />
        <StatCard
          label="Notices published"
          value={data?.notices ? data.notices.length : null}
          hint={data?.alerts ? `${data.alerts.count} ${data.alerts.count === 1 ? "device gets" : "devices get"} alerts` : undefined}
          to={adminPath("/notices")}
          icon="notices"
        />
        <StatCard
          label="Photos in the gallery"
          value={data?.gallery ? data.gallery.length : null}
          to={adminPath("/gallery")}
          icon="gallery"
        />
        <StatCard
          label="Staff members listed"
          value={data?.staff ? data.staff.length : null}
          to={adminPath("/staff")}
          icon="staff"
        />
      </div>

      {/* Shortcuts */}
      <div className="mt-6 flex flex-wrap gap-2">
        {quickActions.map((action) => (
          <Link
            key={action.path}
            to={adminPath(action.path)}
            className="inline-flex items-center gap-2 rounded-lg border border-border-light bg-surface-light px-4 py-2 text-small font-medium text-text-light shadow-sm transition-colors hover:border-primary dark:border-border-dark dark:bg-surface-dark dark:text-text-dark dark:hover:border-primary-light"
          >
            <Icon name={action.icon} className="w-4 h-4" />
            {action.label}
          </Link>
        ))}
      </div>

      {/* Recent items */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel
          title="Applications to follow up"
          action={
            <Link to={adminPath("/admissions")} className="text-small text-accent-text hover:underline dark:text-accent">
              View all
            </Link>
          }
        >
          {waiting && waiting.length === 0 ? (
            <EmptyState bordered={false} icon="admissions" title="You are all caught up">
              Every application has been contacted.
            </EmptyState>
          ) : (
            <ul className="divide-y divide-border-light dark:divide-border-dark">
              {(waiting || []).slice(0, 5).map((application) => (
                <li key={application._id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-small font-medium">{application.applicantName}</p>
                    <p className="truncate text-small text-text-muted-light dark:text-text-muted-dark">
                      {application.gradeAppliedFor} · {application.guardianName}
                    </p>
                  </div>
                  <span className="shrink-0 text-small text-text-muted-light dark:text-text-muted-dark">
                    {shortDate(application.submittedAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Latest notices"
          action={
            <Link to={adminPath("/notices")} className="text-small text-accent-text hover:underline dark:text-accent">
              Manage
            </Link>
          }
        >
          {data?.notices && data.notices.length === 0 ? (
            <EmptyState bordered={false} icon="notices" title="No notices yet">
              Published notices will appear here.
            </EmptyState>
          ) : (
            <ul className="divide-y divide-border-light dark:divide-border-dark">
              {(data?.notices || []).slice(0, 5).map((notice) => (
                <li key={notice._id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <p className="min-w-0 truncate text-small font-medium">{notice.title?.en || notice.title?.bn}</p>
                  <span className="shrink-0 text-small text-text-muted-light dark:text-text-muted-dark">
                    {shortDate(notice.datePosted)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      {isSuperAdmin && (
        <div className="mt-6">
          <Panel
            title="Recent admin activity"
            action={
              <Link to={adminPath("/activity")} className="text-small text-accent-text hover:underline dark:text-accent">
                Full log
              </Link>
            }
          >
            {data?.activity && data.activity.length === 0 ? (
              <EmptyState bordered={false} icon="activity" title="No activity yet">
                Actions taken by School Admins will be listed here.
              </EmptyState>
            ) : (
              <ul className="divide-y divide-border-light dark:divide-border-dark">
                {(data?.activity || []).map((log) => (
                  <li key={log._id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <p className="min-w-0 truncate text-small">
                      <span className="font-medium">{log.userName}</span>{" "}
                      <span className="text-text-muted-light dark:text-text-muted-dark">
                        {log.action} {log.module ? `· ${log.module}` : ""}
                        {log.description ? ` — ${log.description}` : ""}
                      </span>
                    </p>
                    <span className="shrink-0 text-small text-text-muted-light dark:text-text-muted-dark">
                      {shortDate(log.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      )}
    </div>
  );
};

// Loads the numbers and lists, then hands them to the view
const AdminDashboard = () => {
  const { user, isSuperAdmin } = useAuth();
  const [data, setData] = useState(null); // null while loading

  useEffect(() => {
    let cancelled = false;
    // Each list is loaded on its own, so one that fails only leaves its own card empty
    const load = (url) => api.get(url).then((res) => res.data).catch(() => null);

    Promise.all([
      load("/admissions"),
      load("/notices"),
      load("/events"),
      load("/staff"),
      load("/gallery"),
      load("/push/count"),
      isSuperAdmin ? load("/activity?limit=6") : Promise.resolve(null)
    ]).then(([admissions, notices, events, staff, gallery, alerts, activity]) => {
      if (!cancelled) setData({ admissions, notices, events, staff, gallery, alerts, activity });
    });

    return () => {
      cancelled = true;
    };
  }, [isSuperAdmin]);

  return <DashboardView data={data} user={user} isSuperAdmin={isSuperAdmin} />;
};

export default AdminDashboard;
