import React, { useEffect, useState } from "react";
import api from "../../services/api";

const inputClass =
  "border border-border-light dark:border-border-dark rounded px-3 py-2 bg-surface-light dark:bg-surface-dark text-text-light dark:text-text-dark placeholder-text-muted-light dark:placeholder-text-muted-dark focus:outline-none focus:border-primary dark:focus:border-primary-light";

const ManageAdmins = () => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadAdmins = () => {
    setLoading(true);
    api
      .get("/admin-users")
      .then((res) => setAdmins(res.data))
      .catch(() => setAdmins([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAdmins();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.post("/admin-users", form);
      setForm({ name: "", email: "", password: "" });
      setSuccess("School Admin created successfully.");
      loadAdmins();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create admin");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this admin's access? They will no longer be able to log in.")) return;
    try {
      await api.delete(`/admin-users/${id}`);
      loadAdmins();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to remove admin");
    }
  };

  return (
    <div>
      <h1 className="text-h1 text-primary dark:text-primary-light mb-2">Manage Admins</h1>
      <p className="text-text-muted-light dark:text-text-muted-dark mb-6">
        Create School Admin accounts and manage their access.
      </p>

      {/* Create form */}
      <form
        onSubmit={handleSubmit}
        className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-4 mb-8 flex flex-col gap-3 max-w-md"
      >
        <h2 className="text-h3 text-primary dark:text-primary-light">Add School Admin</h2>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Full Name"
          required
          className={inputClass}
        />
        <input
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Email"
          required
          className={inputClass}
        />
        <input
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Password"
          required
          minLength={6}
          className={inputClass}
        />
        <button
          type="submit"
          className="bg-primary dark:bg-primary-light text-white dark:text-background-dark rounded py-2 hover:bg-primary-dark transition-colors"
        >
          Create Admin
        </button>
        {error && <p className="text-small text-red-700 dark:text-red-400">{error}</p>}
        {success && <p className="text-small text-green-700 dark:text-green-400">{success}</p>}
      </form>

      {/* Admin list */}
      <h2 className="text-h3 text-primary dark:text-primary-light mb-3">Existing Admins</h2>
      {loading && <p className="text-small text-text-muted-light dark:text-text-muted-dark">Loading...</p>}

      {!loading && (
        <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg divide-y divide-border-light dark:divide-border-dark">
          {admins.map((admin) => (
            <div key={admin._id} className="px-4 py-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-small text-text-light dark:text-text-dark font-medium">
                  {admin.name}{" "}
                  <span className="text-text-muted-light dark:text-text-muted-dark capitalize font-normal">
                    ({admin.role})
                  </span>
                </p>
                <p className="text-small text-text-muted-light dark:text-text-muted-dark">{admin.email}</p>
              </div>
              {admin.role !== "superadmin" && (
                <button
                  onClick={() => handleDelete(admin._id)}
                  className="text-small text-red-700 dark:text-red-400 border border-red-700 dark:border-red-400 rounded px-3 py-1 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
                >
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageAdmins;
