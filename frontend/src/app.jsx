import React, { lazy, Suspense, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { LanguageProvider } from "./context/languagecontext";
import { ThemeProvider } from "./context/themecontext";
import { AuthProvider } from "./context/authcontext";
import { ADMIN_BASE, showPublicSite, showAdminArea, isAdminHost, portalUrl } from "./utils/hosts";

import PublicLayout from "./components/layout/publiclayout";
import ProtectedRoute from "./components/admin/protectedroute";

import Home from "./pages/home";
import About from "./pages/about";
import Academics from "./pages/academics";
import Administration from "./pages/administration";
import Notices from "./pages/notices";
import Events from "./pages/events";
import Gallery from "./pages/gallery";
import Transportation from "./pages/transportation";
import Alumni from "./pages/alumni";
import Facilities from "./pages/facilities";
import RulesPolicies from "./pages/rulespolicies";
import FAQ from "./pages/faq";
import Contact from "./pages/contact";
import Admission from "./pages/admission";
import PageNotFound from "./pages/notfound";
import ErrorBoundary from "./components/errorboundary";

// Admin screens are separate downloads, fetched only when an admin opens them,
// so public visitors never download the admin code.
const AdminLayout = lazy(() => import("./components/admin/adminlayout"));
const AdminLogin = lazy(() => import("./pages/admin/adminlogin"));
const AdminDashboard = lazy(() => import("./pages/admin/dashboard"));
const AdmissionsAdmin = lazy(() => import("./pages/admin/admissionsadmin"));
const NoticesAdmin = lazy(() => import("./pages/admin/noticesadmin"));
const TransportationAdmin = lazy(() => import("./pages/admin/transportationadmin"));
const StaffAdmin = lazy(() => import("./pages/admin/staffadmin"));
const RoutineAdmin = lazy(() => import("./pages/admin/routineadmin"));
const CalendarAdmin = lazy(() => import("./pages/admin/calendaradmin"));
const AlumniAdmin = lazy(() => import("./pages/admin/alumniadmin"));
const ToppersAdmin = lazy(() => import("./pages/admin/toppersadmin"));
const EventsAdmin = lazy(() => import("./pages/admin/eventsadmin"));
const GalleryAdmin = lazy(() => import("./pages/admin/galleryadmin"));
const AdminAccount = lazy(() => import("./pages/admin/account"));
const ManageAdmins = lazy(() => import("./pages/admin/manageadmins"));
const ActivityLog = lazy(() => import("./pages/admin/activitylog"));


// Sends the browser to another website (the management portal)
const ExternalRedirect = ({ to }) => {
  useEffect(() => {
    window.location.replace(to);
  }, [to]);
  return null;
};

// Shown for a moment while an admin screen is being downloaded
const RouteLoading = () => (
  <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark text-small text-text-muted-light dark:text-text-muted-dark">
    Loading...
  </div>
);

// Shown on the admin subdomain for any address that isn't part of the admin panel,
// so the page gives nothing away about where the panel is.
const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark text-text-muted-light dark:text-text-muted-dark">
    Page not found
  </div>
);

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <ErrorBoundary>
          <Suspense fallback={<RouteLoading />}>
          <Routes>
            {/* Public site — not served on the admin subdomain */}
            {showPublicSite && (
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/academics" element={<Academics />} />
                <Route path="/administration" element={<Administration />} />
                <Route path="/notices" element={<Notices />} />
                <Route path="/events" element={<Events />} />
                <Route path="/gallery" element={<Gallery />} />
                <Route path="/transportation" element={<Transportation />} />
                <Route path="/alumni" element={<Alumni />} />
                <Route path="/facilities" element={<Facilities />} />
                <Route path="/rules" element={<RulesPolicies />} />
                <Route path="/faq" element={<FAQ />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/admission" element={<Admission />} />
                {/* Old /login links go to the management portal (or home if it isn't set up yet) */}
                <Route
                  path="/login"
                  element={portalUrl ? <ExternalRedirect to={portalUrl} /> : <Navigate to="/" replace />}
                />
                {/* Any other address on the public site shows a proper 404 page */}
                <Route path="*" element={<PageNotFound />} />
              </Route>
            )}

            {/* Admin area */}
            {showAdminArea && (
              <>
                {/* Sign-in door: <site>/admin and <site>/admin/login always show the sign-in form,
                    even when the panel's pages sit on a secret path (VITE_ADMIN_PATH) */}
                <Route path="/admin/login" element={<AdminLogin />} />
                {ADMIN_BASE !== "/admin" && <Route path="/admin" element={<AdminLogin />} />}

                {/* The panel itself — signed-in admins only */}
                <Route
                  path={ADMIN_BASE}
                  element={
                    <ProtectedRoute>
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AdminDashboard />} />
                  <Route path="admissions" element={<AdmissionsAdmin />} />
                  <Route path="notices" element={<NoticesAdmin />} />
                  <Route path="transportation" element={<TransportationAdmin />} />
                  <Route path="staff" element={<StaffAdmin />} />
                  <Route path="routine" element={<RoutineAdmin />} />
                  <Route path="calendar" element={<CalendarAdmin />} />
                  <Route path="alumni" element={<AlumniAdmin />} />
                  <Route path="toppers" element={<ToppersAdmin />} />
                  <Route path="events" element={<EventsAdmin />} />
                  <Route path="gallery" element={<GalleryAdmin />} />
                  <Route path="account" element={<AdminAccount />} />
                  <Route
                    path="activity"
                    element={
                      <ProtectedRoute requireSuperAdmin>
                        <ActivityLog />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="manage-admins"
                    element={
                      <ProtectedRoute requireSuperAdmin>
                        <ManageAdmins />
                      </ProtectedRoute>
                    }
                  />
                </Route>
              </>
            )}

            {/* Anything else: the admin subdomain shows a blank "not found", everywhere else goes home */}
            <Route path="*" element={isAdminHost ? <NotFound /> : <Navigate to="/" replace />} />
          </Routes>
          </Suspense>
          </ErrorBoundary>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
