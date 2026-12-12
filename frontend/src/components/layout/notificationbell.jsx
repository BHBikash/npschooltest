import React from "react";
import { useLanguage } from "../../context/languagecontext";
import { usePush } from "../../hooks/usepush";

const labels = {
  en: { on: "Notice alerts are on. Tap to turn off.", off: "Get an alert when a new notice is published" },
  bn: { on: "নোটিশের অ্যালার্ট চালু আছে। বন্ধ করতে ট্যাপ করুন।", off: "নতুন নোটিশ প্রকাশিত হলে অ্যালার্ট পান" }
};

// Bell button in the header. It only appears on devices that can receive alerts, and once the server is set up for them.
const NotificationBell = () => {
  const { lang } = useLanguage();
  const { available, subscribed, busy, message, toggle } = usePush();

  if (!available) return null;

  const label = (labels[lang] || labels.en)[subscribed ? "on" : "off"];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        aria-pressed={subscribed}
        aria-label={label}
        title={label}
        className={`text-small border rounded px-2 py-1 transition-colors disabled:opacity-60 ${
          subscribed
            ? "bg-primary text-white dark:bg-primary-light dark:text-background-dark border-primary dark:border-primary-light"
            : "border-border-light dark:border-border-dark text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light"
        }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill={subscribed ? "currentColor" : "none"}
          viewBox="0 0 24 24"
          strokeWidth="1.75"
          stroke="currentColor"
          className="w-5 h-5"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0"
          />
        </svg>
      </button>

      {message && (
        <p
          role="status"
          className="absolute right-0 top-full mt-2 w-60 text-center text-small bg-surface-light dark:bg-surface-dark text-text-light dark:text-text-dark border border-border-light dark:border-border-dark rounded px-3 py-2 shadow-md z-50"
        >
          {message}
        </p>
      )}
    </div>
  );
};

export default NotificationBell;
