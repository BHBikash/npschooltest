import React from "react";
import { Link } from "react-router-dom";
import Icon from "./icons";

// Building blocks shared by the admin screens, so every page looks and behaves the same

// The title block at the top of every admin page: a heading, a short explanation, and optional buttons on the right
export const PageHeader = ({ title, children, actions }) => (
  <header className="mb-6 flex flex-wrap items-start justify-between gap-3 border-b border-border-light dark:border-border-dark pb-4">
    <div className="min-w-0">
      <h1 className="font-heading text-2xl sm:text-3xl font-bold leading-tight text-primary dark:text-primary-light">
        {title}
      </h1>
      {children && (
        <div className="mt-1 max-w-3xl text-small sm:text-body text-text-muted-light dark:text-text-muted-dark">
          {children}
        </div>
      )}
    </div>
    {actions && <div className="flex items-center gap-2">{actions}</div>}
  </header>
);

// A number with a label, used on the dashboard. Pass `to` to make the whole card a link.
export const StatCard = ({ label, value, hint, to, icon, highlight = false }) => {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-small text-text-muted-light dark:text-text-muted-dark">{label}</p>
          <p className="mt-1 text-3xl font-semibold leading-none text-text-light dark:text-text-dark">
            {value === null || value === undefined ? "–" : value}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-lg p-2 ${
            highlight
              ? "bg-accent/25 text-accent-text dark:text-accent"
              : "bg-primary/10 text-primary dark:bg-primary-light/15 dark:text-primary-light"
          }`}
        >
          <Icon name={icon} />
        </span>
      </div>
      {hint && <p className="mt-3 text-small text-text-muted-light dark:text-text-muted-dark">{hint}</p>}
    </>
  );

  const cardClass =
    "block rounded-xl border bg-surface-light dark:bg-surface-dark p-5 shadow-sm transition-colors " +
    (highlight ? "border-accent/60" : "border-border-light dark:border-border-dark");

  return to ? (
    <Link to={to} className={`${cardClass} hover:border-primary dark:hover:border-primary-light`}>
      {body}
    </Link>
  ) : (
    <div className={cardClass}>{body}</div>
  );
};

// A white panel with an optional heading, used to group related content
export const Panel = ({ title, action, children }) => (
  <section className="rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark shadow-sm">
    {(title || action) && (
      <div className="flex items-center justify-between gap-3 border-b border-border-light dark:border-border-dark px-5 py-3">
        <h2 className="font-heading text-lg font-bold text-primary dark:text-primary-light">{title}</h2>
        {action}
      </div>
    )}
    {children}
  </section>
);

// Friendly message when a list has nothing in it yet
export const EmptyState = ({ icon = "inbox", title, children, bordered = true }) => (
  <div
    className={`flex flex-col items-center justify-center px-6 py-10 text-center ${
      bordered ? "rounded-xl border border-dashed border-border-light dark:border-border-dark" : ""
    }`}
  >
    <span className="mb-3 rounded-full bg-primary/10 p-3 text-primary dark:bg-primary-light/15 dark:text-primary-light">
      <Icon name={icon} className="w-6 h-6" />
    </span>
    <p className="font-medium text-text-light dark:text-text-dark">{title}</p>
    {children && <p className="mt-1 max-w-sm text-small text-text-muted-light dark:text-text-muted-dark">{children}</p>}
  </div>
);
