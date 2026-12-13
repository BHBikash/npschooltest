import React, { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/authcontext";
import { useTheme } from "../../context/themecontext";
import { ADMIN_BASE, showPublicSite } from "../../utils/hosts";
import { FeedbackProvider } from "./feedback";
import Icon from "./icons";
import logo from "../../assets/logo-outline.jpg";

const adminPath = (suffix = "") => `${ADMIN_BASE}${suffix}`;

// The sidebar, in groups. To add a screen, add a line here and a route in app.jsx.
const navGroups = [
  { label: "Overview", items: [{ label: "Dashboard", path: adminPath(), end: true, icon: "dashboard" }] },
  {
    label: "Content",
    items: [
      { label: "Notices", path: adminPath("/notices"), icon: "notices" },
      { label: "Events", path: adminPath("/events"), icon: "events" },
      { label: "Gallery", path: adminPath("/gallery"), icon: "gallery" },
      { label: "Alumni", path: adminPath("/alumni"), icon: "alumni" },
      { label: "Toppers", path: adminPath("/toppers"), icon: "toppers" }
    ]
  },
  {
    label: "School",
    items: [
      { label: "Staff", path: adminPath("/staff"), icon: "staff" },
      { label: "Class Routine", path: adminPath("/routine"), icon: "routine" },
      { label: "Academic Calendar", path: adminPath("/calendar"), icon: "calendar" },
      { label: "Transportation", path: adminPath("/transportation"), icon: "transportation" }
    ]
  },
  { label: "Admissions", items: [{ label: "Applications", path: adminPath("/admissions"), icon: "admissions" }] }
];

const superAdminGroup = {
  label: "Administration",
  items: [
    { label: "Admin Activity", path: adminPath("/activity"), icon: "activity" },
    { label: "Manage Admins", path: adminPath("/manage-admins"), icon: "shield" }
  ]
};

const navLinkClass = ({ isActive }) =>
  `relative flex items-center gap-3 rounded-lg px-3 py-2 text-small transition-colors ${
    isActive
      ? "bg-primary/10 font-medium text-primary dark:bg-primary-light/15 dark:text-primary-light before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-1 before:rounded-full before:bg-primary dark:before:bg-primary-light"
      : "text-text-light hover:bg-background-light dark:text-text-dark dark:hover:bg-background-dark"
  }`;

const footerActionClass =
  "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-small text-text-muted-light transition-colors hover:bg-background-light hover:text-text-light dark:text-text-muted-dark dark:hover:bg-background-dark dark:hover:text-text-dark";

const roleLabel = { superadmin: "Super Admin", admin: "School Admin" };

const initialsOf = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase() || "A";

const AdminLayout = () => {
  const { user, logout, isSuperAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false); // the sidebar drawer on phones and tablets

  useEffect(() => {
    document.title = "Admin Panel";
  }, []);

  // Close the drawer after choosing a page, or when Escape is pressed
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const groups = isSuperAdmin ? [...navGroups, superAdminGroup] : navGroups;

  return (
    <div className="min-h-screen bg-background-light text-text-light dark:bg-background-dark dark:text-text-dark">
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>

      {/* Top bar: phones and tablets only */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border-light bg-surface-light px-4 dark:border-border-dark dark:bg-surface-dark lg:hidden">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          className="rounded-lg p-2 text-text-light hover:bg-background-light dark:text-text-dark dark:hover:bg-background-dark"
        >
          <Icon name="menu" />
        </button>
        <img src={logo} alt="" className="h-8 w-8 object-contain" />
        <span className="font-heading font-bold text-primary dark:text-primary-light">Admin Panel</span>
      </header>

      {/* Dark backdrop behind the drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setMenuOpen(false)} aria-hidden="true" />
      )}

      {/* Sidebar: always visible on large screens, a slide-in drawer on small ones */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border-light bg-surface-light transition-transform duration-200 dark:border-border-dark dark:bg-surface-dark lg:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-border-light px-4 dark:border-border-dark">
          <img src={logo} alt="" className="h-10 w-10 object-contain" />
          <div className="min-w-0 flex-1">
            <p className="font-heading font-bold leading-tight text-primary dark:text-primary-light">Admin Panel</p>
            <p className="truncate text-xs text-text-muted-light dark:text-text-muted-dark">New Protissruti School</p>
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
            className="rounded-lg p-1.5 text-text-muted-light hover:bg-background-light dark:text-text-muted-dark dark:hover:bg-background-dark lg:hidden"
          >
            <Icon name="close" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Admin menu">
          {groups.map((group) => (
            <div key={group.label} className="mb-5 last:mb-0">
              <p className="mb-1 px-3 text-xs font-semibold uppercase tracking-wider text-text-muted-light dark:text-text-muted-dark">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <NavLink key={item.path} to={item.path} end={item.end} className={navLinkClass}>
                    <Icon name={item.icon} />
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-border-light p-3 dark:border-border-dark">
          <div className="mb-2 flex items-center gap-3 px-3 py-1">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-small font-semibold text-white dark:bg-primary-light dark:text-background-dark">
              {initialsOf(user?.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-small font-medium">{user?.name}</p>
              <p className="text-xs text-text-muted-light dark:text-text-muted-dark">{roleLabel[user?.role] || user?.role}</p>
            </div>
          </div>

          <NavLink to={adminPath("/account")} className={footerActionClass}>
            <Icon name="account" />
            My Account
          </NavLink>
          {showPublicSite && (
            <a href="/" target="_blank" rel="noopener noreferrer" className={footerActionClass}>
              <Icon name="external" />
              View website
            </a>
          )}
          <button type="button" onClick={toggleTheme} className={footerActionClass}>
            <Icon name={theme === "light" ? "moon" : "sun"} />
            {theme === "light" ? "Dark mode" : "Light mode"}
          </button>
          <button type="button" onClick={logout} className={footerActionClass}>
            <Icon name="logout" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Page content */}
      <main id="admin-main" className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <FeedbackProvider>
            <Outlet />
          </FeedbackProvider>
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
