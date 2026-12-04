import React, { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "./navbar";
import Footer from "./footer";
import NoticeTicker from "./noticeticker";

// Which menu label names each page in the browser tab
const TITLE_KEYS = {
  "/about": "about",
  "/academics": "academics",
  "/administration": "administration",
  "/notices": "notices",
  "/events": "events",
  "/gallery": "gallery",
  "/transportation": "transportation",
  "/alumni": "alumni",
  "/facilities": "facilities",
  "/rules": "rules",
  "/faq": "faq",
  "/contact": "contact",
  "/admission": "admission"
};

const NOT_FOUND_TITLE = { en: "Page not found", bn: "পৃষ্ঠাটি পাওয়া যায়নি" };

// Wraps every public-facing page — admin routes use adminlayout.jsx instead
const PublicLayout = () => {
  const { t, i18n } = useTranslation();
  const { pathname } = useLocation();

  // Each page gets its own tab title, e.g. "Notices | New Protissruti School"
  useEffect(() => {
    const school = t("school.name");
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
    const key = TITLE_KEYS[path];

    if (path === "/") document.title = school;
    else if (key) document.title = `${t(`nav.${key}`)} | ${school}`;
    else document.title = `${NOT_FOUND_TITLE[i18n.language] || NOT_FOUND_TITLE.en} | ${school}`;
  }, [pathname, i18n.language, t]);

  return (
    <>
      <Navbar />
      <NoticeTicker />
      <main className="min-h-screen bg-background-light dark:bg-background-dark">
        <Outlet />
      </main>
      <Footer />
    </>
  );
};

export default PublicLayout;
