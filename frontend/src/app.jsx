import React, { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { LanguageProvider } from "./context/languagecontext";
import { ThemeProvider } from "./context/themecontext";
import { AuthProvider } from "./context/authcontext";
import { ADMIN_BASE, showPublicSite, showAdminArea, isAdminHost, portalUrl } from "./utils/hosts";

import PublicLayout from "./components/layout/publiclayout";
import AdminLayout from "./components/admin/adminlayout";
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

import AdminLogin from "./pages/admin/adminlogin";
import AdminDashboard from "./pages/admin/dashboard";
import AdmissionsAdmin from "./pages/admin/admissionsadmin";
import NoticesAdmin from "./pages/admin/noticesadmin";
import TransportationAdmin from "./pages/admin/transportationadmin";
import StaffAdmin from "./pages/admin/staffadmin";
import RoutineAdmin from "./pages/admin/routineadmin";
import CalendarAdmin from "./pages/admin/calendaradmin";
import AlumniAdmin from "./pages/admin/alumniadmin";
import ToppersAdmin from "./pages/admin/toppersadmin";
import EventsAdmin from "./pages/admin/eventsadmin";
import GalleryAdmin from "./pages/admin/galleryadmin";
import AdminAccount from "./pages/admin/account";
import ManageAdmins from "./pages/admin/manageadmins";
import ActivityLog from "./pages/admin/activitylog";

// Sends the browser to another website (the management portal)
const ExternalRedirect = ({ to }) => {
  useEffect(() => {
    window.location.replace(to);
  }, [to]);
  return null;
};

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
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
