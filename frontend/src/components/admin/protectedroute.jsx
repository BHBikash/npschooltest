import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/authcontext";
import { ADMIN_BASE, ADMIN_LOGIN_PATH } from "../../utils/hosts";

// Wraps any admin route — sends visitors to the admin sign-in page unless they're a confirmed admin/superadmin
const ProtectedRoute = ({ children, requireSuperAdmin = false }) => {
  const { isAdmin, isSuperAdmin, checking } = useAuth();

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark text-small text-text-muted-light dark:text-text-muted-dark">
        Checking your session...
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to={ADMIN_LOGIN_PATH} replace />;
  }

  if (requireSuperAdmin && !isSuperAdmin) {
    return <Navigate to={ADMIN_BASE} replace />;
  }

  return children;
};

export default ProtectedRoute;
