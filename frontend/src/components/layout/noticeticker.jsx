import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../../context/languagecontext";
import api from "../../services/api";

// ──────────────────────────────────────────────────────────────────────────────
// HOW FAST THE NOTICE LINE SCROLLS — change this one number.
// It is in pixels per second, so it scrolls at the same speed however many notices there are.
//   20 = very slow   40 = relaxed (default)   60 = brisk   100 = fast
// ──────────────────────────────────────────────────────────────────────────────
const SPEED = 40;

// Rough sizes used to work out how many times the notices must repeat to fill the screen
const CHAR_WIDTH = 8; // pixels per character at this text size
const ITEM_SPACE = 48; // space around each notice
const MIN_GROUP_WIDTH = 2400; // wide enough to cover a big monitor

// How many times to repeat the notices, and how long one full scroll takes
export const tickerLayout = (titles) => {
  const width = titles.reduce((sum, title) => sum + title.length * CHAR_WIDTH + ITEM_SPACE, 0) || 1;
  const repeats = Math.max(1, Math.ceil(MIN_GROUP_WIDTH / width));
  return { repeats, seconds: Math.round((width * repeats) / SPEED) };
};

// Bell icon, shown instead of the words "Latest Notices" on phones to save space
const BellIcon = ({ label }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth="1.75"
    stroke="currentColor"
    className="w-5 h-5"
    role="img"
    aria-label={label}
  >
    <title>{label}</title>
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0"
    />
  </svg>
);

export const NoticeTickerView = ({ notices }) => {
  const { t } = useTranslation();
  const { pick } = useLanguage();

  if (notices.length === 0) return null;

  const label = t("ticker.latestNotices");
  const { repeats, seconds } = tickerLayout(notices.map((notice) => pick(notice.title)));

  // One group = the notices, repeated enough to fill the screen. Two identical groups sit side by side
  // so the scroll can loop seamlessly at -50%.
  const renderGroup = (isCopy = false) => (
    <div className="flex shrink-0" aria-hidden={isCopy || undefined}>
      {Array.from({ length: repeats }).flatMap((_, round) =>
        notices.map((notice) => (
          <Link
            key={`${notice._id}-${round}${isCopy ? "-copy" : ""}`}
            to="/notices"
            tabIndex={isCopy || round > 0 ? -1 : undefined}
            className="text-ticker mx-6 hover:underline shrink-0"
          >
            {pick(notice.title)}
          </Link>
        ))
      )}
    </div>
  );

  return (
    <div className="w-full bg-primary dark:bg-primary-dark text-white overflow-hidden py-2">
      <div className="flex items-center whitespace-nowrap">
        {/* Words on tablets and computers, a bell icon on phones */}
        <span className="font-semibold text-ticker mr-3 pl-4 shrink-0 flex items-center">
          <span className="hidden sm:inline">{label}:</span>
          <span className="sm:hidden">
            <BellIcon label={label} />
          </span>
        </span>
        <div className="flex overflow-hidden">
          <div
            className="flex animate-[marquee_60s_linear_infinite] hover:[animation-play-state:paused]"
            style={{ animationDuration: `${seconds}s` }}
          >
            {renderGroup()}
            {renderGroup(true)}
          </div>
        </div>
      </div>
    </div>
  );
};

// Loads the five newest notices and shows them
const NoticeTicker = () => {
  const [notices, setNotices] = useState([]);

  useEffect(() => {
    api
      .get("/notices")
      .then((res) => setNotices(res.data.slice(0, 5)))
      .catch(() => setNotices([]));
  }, []);

  return <NoticeTickerView notices={notices} />;
};

export default NoticeTicker;
