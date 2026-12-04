import React, { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../context/authcontext";
import { ADMIN_BASE } from "../../utils/hosts";
import api from "../../services/api";
import logo from "../../assets/logo-outline.jpg";

const inputClass =
  "w-full border border-border-light dark:border-border-dark rounded px-3 py-2 bg-surface-light dark:bg-surface-dark text-text-light dark:text-text-dark placeholder-text-muted-light dark:placeholder-text-muted-dark focus:outline-none focus:border-primary dark:focus:border-primary-light";

// Sign-in page for School Admins and the Super Admin. Students, teachers and staff
// log in through the management portal instead (the public site's Login button).
const AdminLogin = () => {
  const { t } = useTranslation();
  const { login, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = "Admin sign in";
  }, []);

  if (isAdmin) {
    return <Navigate to={ADMIN_BASE} replace />;
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await api.post("/auth/login", form);
      const { role } = res.data;

      if (role === "admin" || role === "superadmin") {
        login(res.data);
        navigate(ADMIN_BASE);
      } else {
        setError("This account doesn't have access to the admin panel.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark p-6">
      <div className="w-full max-w-sm bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-6">
        <div className="flex flex-col items-center mb-6 text-center">
          <img src={logo} alt="" className="h-16 w-16 object-contain mb-3" />
          <h1 className="text-h3 text-primary dark:text-primary-light">{t("school.name")}</h1>
          <p className="text-small text-text-muted-light dark:text-text-muted-dark">Admin sign in</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Email"
            autoComplete="username"
            required
            className={inputClass}
          />
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Password"
            autoComplete="current-password"
            required
            className={inputClass}
          />
          <button
            type="submit"
            disabled={submitting}
            className="bg-primary dark:bg-primary-light text-white dark:text-background-dark rounded py-2 hover:bg-primary-dark transition-colors disabled:opacity-60"
          >
            {submitting ? "Signing in..." : "Sign in"}
          </button>
          {error && <p className="text-small text-red-700 dark:text-red-400">{error}</p>}
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
