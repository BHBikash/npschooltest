import React, { useEffect } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../context/authcontext";
import { FeedbackProvider } from "./feedback";
import { ADMIN_BASE } from "../../utils/hosts";
import logo from "../../assets/logo-outline.jpg";

const adminPath = (suffix = "") => `${ADMIN_BASE}${suffix}`;

// Sidebar items — add a line here each time a new module's admin page is built
const sidebarItems = [
  { label: "Dashboard", path: adminPath(), end: true },
  { label: "Admissions", path: adminPath("/admissions") },
  { label: "Notices", path: adminPath("/notices") },
  { label: "Transportation", path: adminPath("/transportation") },
  { label: "Staff", path: adminPath("/staff") },
  { label: "Class Routine", path: adminPath("/routine") },
  { label: "Academic Calendar", path: adminPath("/calendar") },
  { label: "Alumni", path: adminPath("/alumni") },
  { label: "Toppers", path: adminPath("/toppers") },
  { label: "Events", path: adminPath("/events") },
  { label: "Gallery", path: adminPath("/gallery") }
];

const sidebarLinkClass = ({ isActive }) =>
  `block px-4 py-2 rounded text-small transition-colors ${
    isActive
      ? "bg-primary text-white dark:bg-primary-light dark:text-background-dark font-medium"
      : "text-text-light dark:text-text-dark hover:bg-background-light dark:hover:bg-background-dark"
  }`;

const AdminLayout = () => {
  const { user, logout, isSuperAdmin } = useAuth();

  useEffect(() => {
    document.title = "Admin Panel";
  }, []);

  return (
    <div className="min-h-screen flex bg-background-light dark:bg-background-dark">
      {/* Sidebar */}
      <aside className="w-56 bg-surface-light dark:bg-surface-dark border-r border-border-light dark:border-border-dark flex flex-col">
        <div className="flex items-center gap-2 px-4 py-4 border-b border-border-light dark:border-border-dark">
          <img src={logo} alt="logo" className="h-8 w-8 object-contain" />
          <span className="text-small font-semibold text-primary dark:text-primary-light">
            Admin Panel
          </span>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {sidebarItems.map((item) => (
            <NavLink key={item.path} to={item.path} end={item.end} className={sidebarLinkClass}>
              {item.label}
            </NavLink>
          ))}

          {isSuperAdmin && (
            <>
              <NavLink to={adminPath("/activity")} className={sidebarLinkClass}>
                Admin Activity
              </NavLink>
              <NavLink to={adminPath("/manage-admins")} className={sidebarLinkClass}>
                Manage Admins
              </NavLink>
            </>
          )}
        </nav>

        <div className="p-3 border-t border-border-light dark:border-border-dark">
          <p className="text-small text-text-muted-light dark:text-text-muted-dark mb-2">
            {user?.name} <span className="capitalize">({user?.role})</span>
          </p>
          <NavLink to={adminPath("/account")} className={sidebarLinkClass}>
            My Account
          </NavLink>
          <button
            onClick={logout}
            className="w-full text-small bg-primary dark:bg-primary-light text-white dark:text-background-dark rounded px-3 py-1.5 hover:bg-primary-dark dark:hover:bg-accent transition-colors"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main content area — child admin routes render here */}
      <main className="flex-1 p-6 overflow-y-auto min-w-0">
        <FeedbackProvider>
          <Outlet />
        </FeedbackProvider>
      </main>
    </div>
  );
};

export default AdminLayout;
