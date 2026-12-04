import React, { useEffect, useState } from "react";
import api from "../../services/api";

const emptyForm = {
  titleEn: "",
  titleBn: "",
  descriptionEn: "",
  descriptionBn: "",
  category: "general",
  file: null // { url, originalName, mimeType } once uploaded
};

const inputClass =
  "border border-border-light dark:border-border-dark rounded px-3 py-2 bg-surface-light dark:bg-surface-dark text-text-light dark:text-text-dark placeholder-text-muted-light dark:placeholder-text-muted-dark focus:outline-none focus:border-primary dark:focus:border-primary-light";

const NoticesAdmin = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const loadNotices = () => {
    setLoading(true);
    api
      .get("/notices")
      .then((res) => setNotices(res.data))
      .catch(() => setNotices([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadNotices();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleFileChange = async (e) => {
    const selected = e.target.files[0];
    if (!selected) return;

    setError("");
    const formData = new FormData();
    formData.append("file", selected);

    try {
      setUploading(true);
      const res = await api.post("/notices/upload", formData);
      setForm((prev) => ({ ...prev, file: res.data }));
    } catch (err) {
      setError(err.response?.data?.message || "File upload failed — only PDF and JPG allowed");
    } finally {
      setUploading(false);
    }
  };

  const removeFile = () => setForm((prev) => ({ ...prev, file: null }));

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const payload = {
      title: { en: form.titleEn, bn: form.titleBn },
      description: { en: form.descriptionEn, bn: form.descriptionBn },
      category: form.category
    };
    if (form.file) payload.file = form.file;

    try {
      if (editingId) {
        await api.put(`/notices/${editingId}`, payload);
      } else {
        await api.post("/notices", payload);
      }
      resetForm();
      loadNotices();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save notice");
    }
  };

  const handleEdit = (notice) => {
    setEditingId(notice._id);
    setForm({
      titleEn: notice.title?.en || "",
      titleBn: notice.title?.bn || "",
      descriptionEn: notice.description?.en || "",
      descriptionBn: notice.description?.bn || "",
      category: notice.category || "general",
      file: notice.file?.url ? notice.file : null
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this notice? This can't be undone.")) return;
    try {
      await api.delete(`/notices/${id}`);
      loadNotices();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete notice");
    }
  };

  return (
    <div>
      <h1 className="text-h1 text-primary dark:text-primary-light mb-2">Manage Notices</h1>
      <p className="text-text-muted-light dark:text-text-muted-dark mb-6">
        Type in one language and leave the other blank — it will be auto-translated as a draft.
      </p>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-4 mb-8 flex flex-col gap-3 max-w-xl"
      >
        <h2 className="text-h3 text-primary dark:text-primary-light">
          {editingId ? "Edit Notice" : "Add Notice"}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            name="titleEn"
            value={form.titleEn}
            onChange={handleChange}
            placeholder="Title (English)"
            className={inputClass}
          />
          <input
            name="titleBn"
            value={form.titleBn}
            onChange={handleChange}
            placeholder="Title (Bengali) — optional"
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <textarea
            name="descriptionEn"
            value={form.descriptionEn}
            onChange={handleChange}
            placeholder="Description (English)"
            rows={3}
            className={inputClass}
          />
          <textarea
            name="descriptionBn"
            value={form.descriptionBn}
            onChange={handleChange}
            placeholder="Description (Bengali) — optional"
            rows={3}
            className={inputClass}
          />
        </div>

        <select name="category" value={form.category} onChange={handleChange} className={inputClass}>
          <option value="general">General</option>
          <option value="exam">Exam</option>
          <option value="holiday">Holiday</option>
          <option value="event">Event</option>
        </select>

        {/* File upload — PDF or JPG only */}
        <div>
          <label className="text-small text-text-muted-light dark:text-text-muted-dark block mb-1">
            Attachment (PDF or JPG, max 10MB)
          </label>

          {!form.file && (
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,application/pdf,image/jpeg"
              onChange={handleFileChange}
              disabled={uploading}
              className={inputClass}
            />
          )}

          {uploading && (
            <p className="text-small text-text-muted-light dark:text-text-muted-dark mt-1">Uploading...</p>
          )}

          {form.file && (
            <div className="flex items-center justify-between border border-border-light dark:border-border-dark rounded px-3 py-2 mt-1">
              <span className="text-small text-text-light dark:text-text-dark truncate">
                {form.file.originalName}
              </span>
              <button
                type="button"
                onClick={removeFile}
                className="text-small text-red-700 dark:text-red-400 shrink-0 ml-2"
              >
                Remove
              </button>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={uploading}
            className="bg-primary dark:bg-primary-light text-white dark:text-background-dark rounded px-4 py-2 hover:bg-primary-dark transition-colors disabled:opacity-50"
          >
            {editingId ? "Update Notice" : "Publish Notice"}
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

      <h2 className="text-h3 text-primary dark:text-primary-light mb-3">All Notices</h2>
      {loading && <p className="text-small text-text-muted-light dark:text-text-muted-dark">Loading...</p>}

      {!loading && notices.length === 0 && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">No notices yet.</p>
      )}

      {!loading && notices.length > 0 && (
        <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg divide-y divide-border-light dark:divide-border-dark">
          {notices.map((notice) => (
            <div key={notice._id} className="px-4 py-3 flex items-start justify-between gap-4">
              <div>
                <p className="text-small text-text-light dark:text-text-dark font-medium">
                  {notice.title?.en}{" "}
                  <span className="text-text-muted-light dark:text-text-muted-dark font-normal capitalize">
                    ({notice.category})
                  </span>
                </p>
                {notice.file?.originalName && (
                  <p className="text-small text-text-muted-light dark:text-text-muted-dark">
                    📎 {notice.file.originalName}
                  </p>
                )}
                <p className="text-small text-text-muted-light dark:text-text-muted-dark">
                  {new Date(notice.datePosted).toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => handleEdit(notice)}
                  className="text-small border border-border-light dark:border-border-dark rounded px-3 py-1 text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(notice._id)}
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

export default NoticesAdmin;
