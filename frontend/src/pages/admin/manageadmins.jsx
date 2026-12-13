import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { inputClass } from "../../components/formparts";
import { useFeedback } from "../../components/admin/feedback";
import { PageHeader } from "../../components/admin/adminui";

const ManageAdmins = () => {
  const { confirm, notify } = useFeedback();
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
    if (!(await confirm("Remove this admin's access? They will no longer be able to log in."))) return;
    try {
      await api.delete(`/admin-users/${id}`);
      loadAdmins();
    } catch (err) {
      notify(err.response?.data?.message || "Failed to remove admin");
    }
  };

  return (
    <div>
      <PageHeader title="Manage Admins">
        Create School Admin accounts and manage their access.
      </PageHeader>

      {/* Create form */}
      <form
        onSubmit={handleSubmit}
        className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl p-5 mb-8 flex flex-col gap-3 max-w-md shadow-sm"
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
        <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl divide-y divide-border-light dark:divide-border-dark shadow-sm overflow-hidden">
          {admins.map((admin) => (
            <div key={admin._id} className="px-4 py-3 flex items-center justify-between gap-4 transition-colors hover:bg-background-light/60 dark:hover:bg-background-dark/60">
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
                  className="text-small text-red-700 dark:text-red-400 border border-red-700 dark:border-red-400 rounded-lg px-3 py-1 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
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
