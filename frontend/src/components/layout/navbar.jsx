import React, { useEffect, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../../context/languagecontext";
import { useTheme } from "../../context/themecontext";
import { portalUrl } from "../../utils/hosts";
import NotificationBell from "./notificationbell";
import InstallButton from "./installbutton";
import logo from "../../assets/logo-outline.jpg";

const navItems = [
  { key: "home", path: "/" },
  { key: "about", path: "/about" },
  { key: "academics", path: "/academics" },
  { key: "administration", path: "/administration" },
  { key: "notices", path: "/notices" },
  { key: "events", path: "/events" },
  { key: "gallery", path: "/gallery" },
  { key: "transportation", path: "/transportation" },
  { key: "alumni", path: "/alumni" },
  { key: "facilities", path: "/facilities" },
  { key: "rules", path: "/rules" },
  { key: "faq", path: "/faq" },
  { key: "contact", path: "/contact" },
  { key: "admission", path: "/admission" }
];

// Below the "lg" breakpoint, only these stay inline — the rest move into the hamburger menu
const primaryKeys = ["home", "about", "academics", "administration", "notices"];
const primaryNavItems = navItems.filter((item) => primaryKeys.includes(item.key));
const secondaryNavItems = navItems.filter((item) => !primaryKeys.includes(item.key));

const linkClass = ({ isActive }) =>
  `text-small pb-1 border-b-2 transition-colors ${
    isActive
      ? "text-primary dark:text-primary-light font-semibold border-primary dark:border-primary-light"
      : "text-text-light dark:text-text-dark border-transparent hover:text-primary dark:hover:text-primary-light hover:border-primary dark:hover:border-primary-light"
  }`;

const loginButtonClass =
  "text-small font-medium bg-primary dark:bg-primary-light text-white dark:text-background-dark px-3 py-1 rounded hover:bg-primary-dark dark:hover:bg-accent transition-colors";

const portalSoonText = {
  en: "The management portal is coming soon.",
  bn: "ম্যানেজমেন্ট পোর্টাল শীঘ্রই আসছে।"
};

// Menu text in the one-line row: 13px on a small laptop, growing to 15px on a big screen
const desktopLinkClass = (state) => linkClass(state).replace("text-small", "text-[clamp(0.8125rem,0.95vw,0.9375rem)]");

const Navbar = () => {
  const { t } = useTranslation();
  const { lang, toggleLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showPortalNotice, setShowPortalNotice] = useState(false);

  // The "coming soon" note disappears by itself
  useEffect(() => {
    if (!showPortalNotice) return undefined;
    const timer = setTimeout(() => setShowPortalNotice(false), 3000);
    return () => clearTimeout(timer);
  }, [showPortalNotice]);

  return (
    <nav className="border-b-2 border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark shadow-md relative z-50">
      {/* Brand + toggles + login — centered as one group on all sizes */}
      <div className="flex items-center justify-center flex-wrap gap-6 px-6 py-3">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt={t("school.name")} className="h-12 w-12 object-contain" />
          <div>
            {t("school.tagline") && (
              <p className="text-small text-text-muted-light dark:text-text-muted-dark leading-tight">
                {t("school.tagline")}
              </p>
            )}
            <p className="text-h3 text-primary dark:text-primary-light leading-tight">
              {t("school.name")}
            </p>
          </div>
        </Link>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <InstallButton />
          <NotificationBell />
          <button
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="text-small border border-border-light dark:border-border-dark rounded px-2 py-1 text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light transition-colors"
          >
            {theme === "light" ? "🌙" : "☀️"}
          </button>

          <button
            onClick={toggleLanguage}
            className="text-small border border-border-light dark:border-border-dark rounded px-2 py-1 text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light transition-colors"
          >
            {lang === "en" ? "বাং" : "EN"}
          </button>

          {/* Login for the management portal. Always shown; it links through once VITE_PORTAL_URL is set */}
          {portalUrl ? (
            <a href={portalUrl} className={loginButtonClass}>
              {t("nav.login")}
            </a>
          ) : (
            <div className="relative">
              <button type="button" onClick={() => setShowPortalNotice(true)} className={loginButtonClass}>
                {t("nav.login")}
              </button>
              {showPortalNotice && (
                <p
                  role="status"
                  className="absolute right-0 top-full mt-2 w-56 text-center text-small bg-surface-light dark:bg-surface-dark text-text-light dark:text-text-dark border border-border-light dark:border-border-dark rounded px-3 py-2 shadow-md"
                >
                  {portalSoonText[lang] || portalSoonText.en}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Full nav row — desktop (lg and up) only, centered */}
      <div className="hidden min-[1200px]:flex items-center justify-center flex-nowrap whitespace-nowrap gap-x-[clamp(0.5rem,1.1vw,1.5rem)] px-6 pb-3">
        {navItems.map((item) => (
          <NavLink key={item.key} to={item.path} className={desktopLinkClass} end={item.path === "/"}>
            {t(`nav.${item.key}`)}
          </NavLink>
        ))}
      </div>

      {/* Condensed nav row — below lg: primary links + hamburger, same line, centered */}
      <div className="flex min-[1200px]:hidden items-center justify-center flex-wrap gap-6 px-6 pb-3">
        {primaryNavItems.map((item) => (
          <NavLink key={item.key} to={item.path} className={linkClass} end={item.path === "/"}>
            {t(`nav.${item.key}`)}
          </NavLink>
        ))}
        <button
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle menu"
          className="text-text-light dark:text-text-dark border border-border-light dark:border-border-dark rounded px-2 py-1 hover:border-primary dark:hover:border-primary-light transition-colors"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Hamburger dropdown — remaining links, below lg only */}
      {menuOpen && (
        <div className="min-[1200px]:hidden flex flex-col items-center gap-3 px-6 pb-4 border-t border-border-light dark:border-border-dark pt-3">
          {secondaryNavItems.map((item) => (
            <NavLink
              key={item.key}
              to={item.path}
              className={linkClass}
              onClick={() => setMenuOpen(false)}
            >
              {t(`nav.${item.key}`)}
            </NavLink>
          ))}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
