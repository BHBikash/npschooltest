import React, { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext();

const readStoredUser = () => {
  try {
    const stored = localStorage.getItem("adminUser");
    return stored ? JSON.parse(stored) : null;
  } catch (err) {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readStoredUser);
  // True while a saved login is being checked with the backend
  const [checking, setChecking] = useState(() => Boolean(localStorage.getItem("adminToken")));

  const login = (userData) => {
    // userData: { _id, name, role, token }
    localStorage.setItem("adminToken", userData.token);
    localStorage.setItem("adminUser", JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    setUser(null);
  };

  // A saved login is only trusted once the backend confirms the token is real and the
  // account still exists — editing the browser's saved data can't open the admin panel.
  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      setChecking(false);
      return undefined;
    }

    let cancelled = false;
    api
      .get("/auth/me")
      .then((res) => {
        if (cancelled) return;
        const confirmed = { ...res.data, token };
        localStorage.setItem("adminUser", JSON.stringify(confirmed));
        setUser(confirmed);
      })
      .catch(() => {
        if (!cancelled) logout();
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const isAdmin = Boolean(user) && (user.role === "admin" || user.role === "superadmin");
  const isSuperAdmin = Boolean(user) && user.role === "superadmin";

  return (
    <AuthContext.Provider value={{ user, login, logout, checking, isAdmin, isSuperAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
