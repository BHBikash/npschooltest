import React, { useState } from "react";
import { useLanguage } from "../../context/languagecontext";
import { useInstall } from "../../hooks/useinstall";

const text = {
  en: {
    label: "Install app",
    title: "Add this website to your device as an app",
    steps: "To install: tap the Share button (the square with an arrow) in Safari, then choose “Add to Home Screen”.",
    alerts: "To get notice alerts on iPhone, open the app from your Home Screen and tap the bell.",
    close: "Close"
  },
  bn: {
    label: "অ্যাপ ইনস্টল করুন",
    title: "এই ওয়েবসাইটটি অ্যাপ হিসেবে আপনার ডিভাইসে যোগ করুন",
    steps: "ইনস্টল করতে: Safari-তে Share বাটনে (তীর চিহ্নসহ বর্গ) ট্যাপ করে “Add to Home Screen” বেছে নিন।",
    alerts: "আইফোনে নোটিশের অ্যালার্ট পেতে হোম স্ক্রিন থেকে অ্যাপটি খুলে ঘণ্টা (বেল) বাটনে ট্যাপ করুন।",
    close: "বন্ধ করুন"
  }
};

// "Install app" button. It appears only where installing is possible, and disappears once the app is installed.
// Android and computers: one tap shows the browser's install question. iPhone and iPad: shows the steps instead.
const InstallButton = () => {
  const { lang } = useLanguage();
  const { visible, canPrompt, install } = useInstall();
  const [showSteps, setShowSteps] = useState(false);

  if (!visible) return null;

  const c = text[lang] || text.en;
  const handleClick = () => (canPrompt ? install() : setShowSteps((open) => !open));

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleClick}
        title={c.title}
        className="flex items-center gap-1.5 text-small border border-border-light dark:border-border-dark rounded-lg px-2 py-1 text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light transition-colors"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-5 h-5"
          aria-hidden="true"
        >
          <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
        </svg>
        <span>{c.label}</span>
      </button>

      {showSteps && (
        <div
          role="dialog"
          className="absolute right-0 top-full mt-2 w-72 text-small bg-surface-light dark:bg-surface-dark text-text-light dark:text-text-dark border border-border-light dark:border-border-dark rounded-lg px-4 py-3 shadow-md z-50"
        >
          <p>{c.steps}</p>
          <p className="mt-2 text-text-muted-light dark:text-text-muted-dark">{c.alerts}</p>
          <button
            type="button"
            onClick={() => setShowSteps(false)}
            className="mt-3 text-accent-text dark:text-accent hover:underline"
          >
            {c.close}
          </button>
        </div>
      )}
    </div>
  );
};

export default InstallButton;
