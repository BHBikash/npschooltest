import React, { useState } from "react";
import api from "../../services/api";
import { useAuth } from "../../context/authcontext";
import { fieldClass } from "../../components/formparts";
import { PageHeader } from "../../components/admin/adminui";

const emptyForm = { currentPassword: "", newPassword: "", confirmPassword: "" };

// Lets any signed-in admin or Super Admin change their own password
const AdminAccount = () => {
  const { user } = useAuth();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.newPassword.length < 8) {
      setError("The new password must be at least 8 characters.");
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError("The new password and its confirmation don't match.");
      return;
    }

    setSaving(true);
    try {
      await api.put("/auth/password", {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword
      });
      setForm(emptyForm);
      setSuccess("Password changed. Use the new password next time you sign in.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not change the password.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title="My Account">
        Signed in as {user?.name} <span className="capitalize">({user?.role})</span>.
      </PageHeader>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl p-5 flex flex-col gap-3 max-w-md shadow-sm"
      >
        <h2 className="text-h3 text-primary dark:text-primary-light">Change password</h2>

        <input
          type="password"
          name="currentPassword"
          value={form.currentPassword}
          onChange={handleChange}
          placeholder="Current password"
          autoComplete="current-password"
          required
          className={fieldClass}
        />
        <input
          type="password"
          name="newPassword"
          value={form.newPassword}
          onChange={handleChange}
          placeholder="New password (at least 8 characters)"
          autoComplete="new-password"
          required
          className={fieldClass}
        />
        <input
          type="password"
          name="confirmPassword"
          value={form.confirmPassword}
          onChange={handleChange}
          placeholder="Confirm new password"
          autoComplete="new-password"
          required
          className={fieldClass}
        />

        <button
          type="submit"
          disabled={saving}
          className="bg-primary dark:bg-primary-light text-white dark:text-background-dark rounded-lg px-4 py-2 hover:bg-primary-dark transition-colors disabled:opacity-60 self-start font-medium shadow-sm dark:hover:bg-accent"
        >
          {saving ? "Saving..." : "Change password"}
        </button>

        {error && <p className="text-small text-red-700 dark:text-red-400">{error}</p>}
        {success && <p className="text-small text-green-700 dark:text-green-400">{success}</p>}
      </form>
    </div>
  );
};

export default AdminAccount;
