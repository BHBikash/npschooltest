import React, { useEffect, useState } from "react";
import api, { API_ORIGIN } from "../../services/api";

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

const inputClass =
  "border border-border-light dark:border-border-dark rounded px-3 py-2 bg-surface-light dark:bg-surface-dark text-text-light dark:text-text-dark placeholder-text-muted-light dark:placeholder-text-muted-dark focus:outline-none focus:border-primary dark:focus:border-primary-light";

const AlumniAdmin = () => {
  const [alumniList, setAlumniList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const loadAlumni = () => {
    setLoading(true);
    api
      .get("/alumni")
      .then((res) => setAlumniList(res.data))
      .catch(() => setAlumniList([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAlumni();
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
      const res = await api.post("/alumni/upload-photo", formData);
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
    if (!window.confirm("Remove this alumni entry? This can't be undone.")) return;
    try {
      await api.delete(`/alumni/${id}`);
      loadAlumni();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to remove alumni entry");
    }
  };

  return (
    <div>
      <h1 className="text-h1 text-primary dark:text-primary-light mb-2">Manage Alumni</h1>
      <p className="text-text-muted-light dark:text-text-muted-dark mb-6">
        Name is entered manually in both languages. Story and Current Position can be typed in one
        language and left blank in the other for an auto-translated draft.
      </p>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-4 mb-8 flex flex-col gap-3 max-w-xl"
      >
        <h2 className="text-h3 text-primary dark:text-primary-light">
          {editingId ? "Edit Alumni" : "Add Alumni"}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            name="nameEn"
            value={form.nameEn}
            onChange={handleChange}
            placeholder="Name (English)"
            required
            className={inputClass}
          />
          <input
            name="nameBn"
            value={form.nameBn}
            onChange={handleChange}
            placeholder="Name (Bengali)"
            required
            className={inputClass}
          />
        </div>

        <input
          name="batchYear"
          value={form.batchYear}
          onChange={handleChange}
          placeholder="Batch Year (e.g. 2018)"
          required
          className={inputClass}
        />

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
          <input
            name="currentPositionEn"
            value={form.currentPositionEn}
            onChange={handleChange}
            placeholder="Current Position (English) — optional"
            className={inputClass}
          />
          <input
            name="currentPositionBn"
            value={form.currentPositionBn}
            onChange={handleChange}
            placeholder="Current Position (Bengali) — optional"
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <textarea
            name="storyEn"
            value={form.storyEn}
            onChange={handleChange}
            placeholder="Story / Achievement (English) — optional"
            rows={3}
            className={inputClass}
          />
          <textarea
            name="storyBn"
            value={form.storyBn}
            onChange={handleChange}
            placeholder="Story / Achievement (Bengali) — optional"
            rows={3}
            className={inputClass}
          />
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={uploading}
            className="bg-primary dark:bg-primary-light text-white dark:text-background-dark rounded px-4 py-2 hover:bg-primary-dark transition-colors disabled:opacity-50"
          >
            {editingId ? "Update Alumni" : "Add Alumni"}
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

      <h2 className="text-h3 text-primary dark:text-primary-light mb-3">All Alumni</h2>
      {loading && <p className="text-small text-text-muted-light dark:text-text-muted-dark">Loading...</p>}

      {!loading && alumniList.length === 0 && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">No alumni added yet.</p>
      )}

      {!loading && alumniList.length > 0 && (
        <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg divide-y divide-border-light dark:divide-border-dark">
          {alumniList.map((alumnus) => (
            <div key={alumnus._id} className="px-4 py-3 flex items-center justify-between gap-4">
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
                  className="text-small border border-border-light dark:border-border-dark rounded px-3 py-1 text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(alumnus._id)}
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

export default AlumniAdmin;
