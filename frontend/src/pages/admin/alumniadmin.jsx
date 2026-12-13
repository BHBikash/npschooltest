import React, { useState } from "react";
import api from "../../services/api";
import { BilingualField, ImageUploadField, inputClass } from "../../components/formparts";
import { useApiList } from "../../hooks/useapilist";
import { useFeedback } from "../../components/admin/feedback";
import { PageHeader, EmptyState } from "../../components/admin/adminui";

const emptyForm = {
  nameEn: "",
  nameBn: "",
  batchYear: "",
  photo: "", // uploaded URL
  storyEn: "",
  storyBn: "",
  currentPositionEn: "",
  currentPositionBn: ""
};

const AlumniAdmin = () => {
  const { confirm, notify } = useFeedback();
  const { items: alumniList, loading, reload: loadAlumni } = useApiList("/alumni");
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
      name: { en: form.nameEn, bn: form.nameBn },
      batchYear: form.batchYear,
      photo: form.photo,
      story: { en: form.storyEn, bn: form.storyBn },
      currentPosition: { en: form.currentPositionEn, bn: form.currentPositionBn }
    };

    try {
      if (editingId) {
        await api.put(`/alumni/${editingId}`, payload);
      } else {
        await api.post("/alumni", payload);
      }
      resetForm();
      loadAlumni();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save alumni entry");
    }
  };

  const handleEdit = (alumnus) => {
    setEditingId(alumnus._id);
    setForm({
      nameEn: alumnus.name?.en || "",
      nameBn: alumnus.name?.bn || "",
      batchYear: alumnus.batchYear || "",
      photo: alumnus.photo || "",
      storyEn: alumnus.story?.en || "",
      storyBn: alumnus.story?.bn || "",
      currentPositionEn: alumnus.currentPosition?.en || "",
      currentPositionBn: alumnus.currentPosition?.bn || ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!(await confirm("Remove this alumni entry? This can't be undone."))) return;
    try {
      await api.delete(`/alumni/${id}`);
      loadAlumni();
    } catch (err) {
      notify(err.response?.data?.message || "Failed to remove alumni entry");
    }
  };

  return (
    <div>
      <PageHeader title="Manage Alumni">
        Name is entered manually in both languages. Story and Current Position can be typed in one
        language and left blank in the other for an auto-translated draft.
      </PageHeader>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl p-5 mb-8 flex flex-col gap-3 max-w-xl shadow-sm"
      >
        <h2 className="text-h3 text-primary dark:text-primary-light">
          {editingId ? "Edit Alumni" : "Add Alumni"}
        </h2>

        <BilingualField form={form} onChange={handleChange} name="name"
          enLabel="Name (English)" bnLabel="Name (Bengali)" enRequired bnRequired />

        <input
          name="batchYear"
          value={form.batchYear}
          onChange={handleChange}
          placeholder="Batch Year (e.g. 2018)"
          required
          className={inputClass}
        />

        <ImageUploadField
          label="Photo"
          hint="Square photo recommended, JPG or PNG, max 2MB."
          endpoint="/alumni/upload-photo"
          fieldName="photo"
          shape="round"
          value={form.photo}
          onChange={(url) => setForm((prev) => ({ ...prev, photo: url }))}
          onBusyChange={setUploading}
          onError={setError}
        />

        <BilingualField form={form} onChange={handleChange} name="currentPosition"
          enLabel="Current Position (English) — optional" bnLabel="Current Position (Bengali) — optional" />

        <BilingualField form={form} onChange={handleChange} name="story"
          enLabel="Story / Achievement (English) — optional" bnLabel="Story / Achievement (Bengali) — optional" rows={3} />

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={uploading}
            className="bg-primary dark:bg-primary-light text-white dark:text-background-dark rounded-lg px-4 py-2 hover:bg-primary-dark transition-colors disabled:opacity-50 font-medium shadow-sm dark:hover:bg-accent"
          >
            {editingId ? "Update Alumni" : "Add Alumni"}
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

      <h2 className="text-h3 text-primary dark:text-primary-light mb-3">All Alumni</h2>
      {loading && <p className="text-small text-text-muted-light dark:text-text-muted-dark">Loading...</p>}

      {!loading && alumniList.length === 0 && (
        <EmptyState title="No alumni added yet." />
      )}

      {!loading && alumniList.length > 0 && (
        <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl divide-y divide-border-light dark:divide-border-dark shadow-sm overflow-hidden">
          {alumniList.map((alumnus) => (
            <div key={alumnus._id} className="px-4 py-3 flex items-center justify-between gap-4 transition-colors hover:bg-background-light/60 dark:hover:bg-background-dark/60">
              <div>
                <p className="text-small text-text-light dark:text-text-dark font-medium">
                  {alumnus.name?.en}{" "}
                  <span className="text-text-muted-light dark:text-text-muted-dark font-normal">
                    — Batch {alumnus.batchYear}
                  </span>
                </p>
                {alumnus.currentPosition?.en && (
                  <p className="text-small text-text-muted-light dark:text-text-muted-dark">
                    {alumnus.currentPosition.en}
                  </p>
                )}
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => handleEdit(alumnus)}
                  className="text-small border border-border-light dark:border-border-dark rounded-lg px-3 py-1 text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(alumnus._id)}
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

export default AlumniAdmin;
