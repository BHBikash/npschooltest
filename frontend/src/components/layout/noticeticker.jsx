import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../../context/languagecontext";
import api from "../../services/api";

const NoticeTicker = () => {
  const { t } = useTranslation();
  const { pick } = useLanguage();
  const [notices, setNotices] = useState([]);

  useEffect(() => {
    api
      .get("/notices")
      .then((res) => setNotices(res.data.slice(0, 5)))
      .catch(() => setNotices([]));
  }, []);

  if (notices.length === 0) return null;

  // Rendered twice back-to-back so the marquee can loop seamlessly at -50%
  const renderItems = (ariaHidden = false) => (
    <div className="flex shrink-0" aria-hidden={ariaHidden || undefined}>
      {notices.map((notice) => (
        <Link
          key={`${notice._id}${ariaHidden ? "-dup" : ""}`}
          to="/notices"
          className="text-ticker mx-6 hover:underline shrink-0"
        >
          {pick(notice.title)}
        </Link>
      ))}
    </div>
  );

  return (
    <div className="w-full bg-primary dark:bg-primary-dark text-white overflow-hidden py-2">
      <div className="flex items-center whitespace-nowrap">
        <span className="font-semibold text-ticker mr-4 pl-4 shrink-0">
          {t("ticker.latestNotices")}:
        </span>
        <div className="flex overflow-hidden">
          <div className="flex animate-[marquee_5s_linear_infinite] hover:[animation-play-state:paused]">
            {renderItems()}
            {renderItems(true)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NoticeTicker;