import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { BilingualField, inputClass } from "../../components/formparts";
import { useApiList } from "../../hooks/useapilist";
import { useFeedback } from "../../components/admin/feedback";
import { PageHeader, EmptyState } from "../../components/admin/adminui";

const emptyForm = {
  titleEn: "",
  titleBn: "",
  descriptionEn: "",
  descriptionBn: "",
  category: "general",
  file: null, // { url, originalName, mimeType } once uploaded
  notify: true // send an alert to devices that turned on notice alerts (new notices only)
};

const NoticesAdmin = () => {
  const { confirm, notify } = useFeedback();
  const { items: notices, loading, reload: loadNotices } = useApiList("/notices");
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [subscribers, setSubscribers] = useState(null); // how many devices have alerts on

  useEffect(() => {
    api
      .get("/push/count")
      .then((res) => setSubscribers(res.data.count))
      .catch(() => setSubscribers(null));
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
    if (!editingId) payload.notify = form.notify;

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
    if (!(await confirm("Delete this notice? This can't be undone."))) return;
    try {
      await api.delete(`/notices/${id}`);
      loadNotices();
    } catch (err) {
      notify(err.response?.data?.message || "Failed to delete notice");
    }
  };

  return (
    <div>
      <PageHeader title="Manage Notices">
        Type in one language and leave the other blank — it will be auto-translated as a draft.
      </PageHeader>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl p-5 mb-8 flex flex-col gap-3 max-w-xl shadow-sm"
      >
        <h2 className="text-h3 text-primary dark:text-primary-light">
          {editingId ? "Edit Notice" : "Add Notice"}
        </h2>

        <BilingualField form={form} onChange={handleChange} name="title"
          enLabel="Title (English)" bnLabel="Title (Bengali) — optional" />

        <BilingualField form={form} onChange={handleChange} name="description"
          enLabel="Description (English)" bnLabel="Description (Bengali) — optional" rows={3} />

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
            <div className="flex items-center justify-between border border-border-light dark:border-border-dark rounded-lg px-3 py-2 mt-1">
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

        {!editingId && (
          <label className="flex items-start gap-2 text-small text-text-light dark:text-text-dark">
            <input
              type="checkbox"
              checked={form.notify}
              onChange={(e) => setForm({ ...form, notify: e.target.checked })}
              className="mt-1"
            />
            <span>
              Send an alert to devices that turned on notice alerts
              {subscribers !== null && (
                <span className="text-text-muted-light dark:text-text-muted-dark">
                  {" "}
                  ({subscribers} {subscribers === 1 ? "device" : "devices"} subscribed)
                </span>
              )}
            </span>
          </label>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={uploading}
            className="bg-primary dark:bg-primary-light text-white dark:text-background-dark rounded-lg px-4 py-2 hover:bg-primary-dark transition-colors disabled:opacity-50 font-medium shadow-sm dark:hover:bg-accent"
          >
            {editingId ? "Update Notice" : "Publish Notice"}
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

      <h2 className="text-h3 text-primary dark:text-primary-light mb-3">All Notices</h2>
      {loading && <p className="text-small text-text-muted-light dark:text-text-muted-dark">Loading...</p>}

      {!loading && notices.length === 0 && (
        <EmptyState title="No notices yet." />
      )}

      {!loading && notices.length > 0 && (
        <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl divide-y divide-border-light dark:divide-border-dark shadow-sm overflow-hidden">
          {notices.map((notice) => (
            <div key={notice._id} className="px-4 py-3 flex items-start justify-between gap-4 transition-colors hover:bg-background-light/60 dark:hover:bg-background-dark/60">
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
                  className="text-small border border-border-light dark:border-border-dark rounded-lg px-3 py-1 text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(notice._id)}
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

export default NoticesAdmin;
