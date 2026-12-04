import React, { useEffect, useState } from "react";
import api, { API_ORIGIN } from "../../services/api";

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

const inputClass =
  "border border-border-light dark:border-border-dark rounded px-3 py-2 bg-surface-light dark:bg-surface-dark text-text-light dark:text-text-dark placeholder-text-muted-light dark:placeholder-text-muted-dark focus:outline-none focus:border-primary dark:focus:border-primary-light";

const ToppersAdmin = () => {
  const [toppers, setToppers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const loadToppers = () => {
    setLoading(true);
    api
      .get("/toppers")
      .then((res) => setToppers(res.data))
      .catch(() => setToppers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadToppers();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handlePhotoChange = async (e) => {
    const selected = e.target.files[0];
    if (!selected) return;

    setError("");
    const formData = new FormData();
    formData.append("photo", selected);

    try {
      setUploading(true);
      const res = await api.post("/toppers/upload-photo", formData);
      setForm((prev) => ({ ...prev, photo: res.data.url }));
    } catch (err) {
      setError(err.response?.data?.message || "Photo upload failed — only JPG/PNG under 2MB allowed");
    } finally {
      setUploading(false);
    }
  };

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
    if (!window.confirm("Remove this topper entry? This can't be undone.")) return;
    try {
      await api.delete(`/toppers/${id}`);
      loadToppers();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to remove topper entry");
    }
  };

  return (
    <div>
      <h1 className="text-h1 text-primary dark:text-primary-light mb-2">Manage Toppers</h1>
      <p className="text-text-muted-light dark:text-text-muted-dark mb-6">
        Shown on the homepage ticker only — Student Name is manual in both languages; Achievement can
        be typed in one language and left blank in the other for an auto-translated draft.
      </p>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-4 mb-8 flex flex-col gap-3 max-w-xl"
      >
        <h2 className="text-h3 text-primary dark:text-primary-light">
          {editingId ? "Edit Topper" : "Add Topper"}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            name="studentNameEn"
            value={form.studentNameEn}
            onChange={handleChange}
            placeholder="Student Name (English)"
            required
            className={inputClass}
          />
          <input
            name="studentNameBn"
            value={form.studentNameBn}
            onChange={handleChange}
            placeholder="Student Name (Bengali)"
            required
            className={inputClass}
          />
        </div>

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

        {/* Photo upload */}
        <div>
          <label className="text-small text-text-muted-light dark:text-text-muted-dark block mb-1">
            Photo
          </label>
          <p className="text-small text-text-muted-light dark:text-text-muted-dark mb-1">
            Square photo recommended, JPG or PNG, max 2MB.
          </p>

          {!form.photo && (
            <input
              type="file"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              onChange={handlePhotoChange}
              disabled={uploading}
              className={inputClass}
            />
          )}

          {uploading && (
            <p className="text-small text-text-muted-light dark:text-text-muted-dark mt-1">Uploading...</p>
          )}

          {form.photo && (
            <div className="flex items-center gap-3 mt-1">
              <img
                src={form.photo.startsWith("/uploads") ? `${API_ORIGIN}${form.photo}` : form.photo}
                alt="Preview"
                className="w-16 h-16 rounded-full object-cover border border-border-light dark:border-border-dark"
              />
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, photo: "" }))}
                className="text-small text-red-700 dark:text-red-400"
              >
                Remove
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <textarea
            name="achievementEn"
            value={form.achievementEn}
            onChange={handleChange}
            placeholder="Achievement (English)"
            rows={2}
            className={inputClass}
          />
          <textarea
            name="achievementBn"
            value={form.achievementBn}
            onChange={handleChange}
            placeholder="Achievement (Bengali) — optional"
            rows={2}
            className={inputClass}
          />
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={uploading}
            className="bg-primary dark:bg-primary-light text-white dark:text-background-dark rounded px-4 py-2 hover:bg-primary-dark transition-colors disabled:opacity-50"
          >
            {editingId ? "Update Topper" : "Add Topper"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="border border-border-light dark:border-border-dark rounded px-4 py-2 text-text-light dark:text-text-dark"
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
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">No toppers added yet.</p>
      )}

      {!loading && toppers.length > 0 && (
        <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg divide-y divide-border-light dark:divide-border-dark">
          {toppers.map((topper) => (
            <div key={topper._id} className="px-4 py-3 flex items-center justify-between gap-4">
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
                  className="text-small border border-border-light dark:border-border-dark rounded px-3 py-1 text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(topper._id)}
                  className="text-small text-red-700 dark:text-red-400 border border-red-700 dark:border-red-400 rounded px-3 py-1 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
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
