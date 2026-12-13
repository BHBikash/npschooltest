import React, { useState } from "react";
import api from "../../services/api";
import { BilingualField, ImageUploadField, inputClass } from "../../components/formparts";
import { useApiList } from "../../hooks/useapilist";
import { useFeedback } from "../../components/admin/feedback";
import { PageHeader, EmptyState } from "../../components/admin/adminui";

const CATEGORIES = ["academic", "sports", "extracurricular"];

const emptyForm = {
  studentNameEn: "",
  studentNameBn: "",
  achievementEn: "",
  achievementBn: "",
  category: CATEGORIES[0],
  photo: "", // uploaded URL
  year: ""
};

const ToppersAdmin = () => {
  const { confirm, notify } = useFeedback();
  const { items: toppers, loading, reload: loadToppers } = useApiList("/toppers");
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const payload = {
      studentName: { en: form.studentNameEn, bn: form.studentNameBn },
      achievement: { en: form.achievementEn, bn: form.achievementBn },
      category: form.category,
      photo: form.photo,
      year: form.year
    };

    try {
      if (editingId) {
        await api.put(`/toppers/${editingId}`, payload);
      } else {
        await api.post("/toppers", payload);
      }
      resetForm();
      loadToppers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save topper entry");
    }
  };

  const handleEdit = (topper) => {
    setEditingId(topper._id);
    setForm({
      studentNameEn: topper.studentName?.en || "",
      studentNameBn: topper.studentName?.bn || "",
      achievementEn: topper.achievement?.en || "",
      achievementBn: topper.achievement?.bn || "",
      category: topper.category || CATEGORIES[0],
      photo: topper.photo || "",
      year: topper.year || ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!(await confirm("Remove this topper entry? This can't be undone."))) return;
    try {
      await api.delete(`/toppers/${id}`);
      loadToppers();
    } catch (err) {
      notify(err.response?.data?.message || "Failed to remove topper entry");
    }
  };

  return (
    <div>
      <PageHeader title="Manage Toppers">
        Shown on the homepage ticker only — Student Name is manual in both languages; Achievement can
        be typed in one language and left blank in the other for an auto-translated draft.
      </PageHeader>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl p-5 mb-8 flex flex-col gap-3 max-w-xl shadow-sm"
      >
        <h2 className="text-h3 text-primary dark:text-primary-light">
          {editingId ? "Edit Topper" : "Add Topper"}
        </h2>

        <BilingualField form={form} onChange={handleChange} name="studentName"
          enLabel="Student Name (English)" bnLabel="Student Name (Bengali)" enRequired bnRequired />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <select name="category" value={form.category} onChange={handleChange} className={inputClass}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c.charAt(0).toUpperCase() + c.slice(1)}
              </option>
            ))}
          </select>
          <input
            name="year"
            value={form.year}
            onChange={handleChange}
            placeholder="Year (e.g. 2026)"
            required
            className={inputClass}
          />
        </div>

        <ImageUploadField
          label="Photo"
          hint="Square photo recommended, JPG or PNG, max 2MB."
          endpoint="/toppers/upload-photo"
          fieldName="photo"
          shape="round"
          value={form.photo}
          onChange={(url) => setForm((prev) => ({ ...prev, photo: url }))}
          onBusyChange={setUploading}
          onError={setError}
        />

        <BilingualField form={form} onChange={handleChange} name="achievement"
          enLabel="Achievement (English)" bnLabel="Achievement (Bengali) — optional" rows={2} />

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={uploading}
            className="bg-primary dark:bg-primary-light text-white dark:text-background-dark rounded-lg px-4 py-2 hover:bg-primary-dark transition-colors disabled:opacity-50 font-medium shadow-sm dark:hover:bg-accent"
          >
            {editingId ? "Update Topper" : "Add Topper"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="border border-border-light dark:border-border-dark rounded-lg px-4 py-2 text-text-light dark:text-text-dark"
            >
              Cancel
            </button>
          )}
        </div>
        {error && <p className="text-small text-red-700 dark:text-red-400">{error}</p>}
      </form>

      <h2 className="text-h3 text-primary dark:text-primary-light mb-3">All Toppers</h2>
      {loading && <p className="text-small text-text-muted-light dark:text-text-muted-dark">Loading...</p>}

      {!loading && toppers.length === 0 && (
        <EmptyState title="No toppers added yet." />
      )}

      {!loading && toppers.length > 0 && (
        <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl divide-y divide-border-light dark:divide-border-dark shadow-sm overflow-hidden">
          {toppers.map((topper) => (
            <div key={topper._id} className="px-4 py-3 flex items-center justify-between gap-4 transition-colors hover:bg-background-light/60 dark:hover:bg-background-dark/60">
              <div>
                <p className="text-small text-text-light dark:text-text-dark font-medium">
                  {topper.studentName?.en}{" "}
                  <span className="text-text-muted-light dark:text-text-muted-dark font-normal capitalize">
                    — {topper.category} ({topper.year})
                  </span>
                </p>
                <p className="text-small text-text-muted-light dark:text-text-muted-dark">
                  {topper.achievement?.en}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => handleEdit(topper)}
                  className="text-small border border-border-light dark:border-border-dark rounded-lg px-3 py-1 text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(topper._id)}
                  className="text-small text-red-700 dark:text-red-400 border border-red-700 dark:border-red-400 rounded-lg px-3 py-1 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ToppersAdmin;
