import React, { useEffect, useState } from "react";
import api, { API_ORIGIN } from "../../services/api";

const HERO_ALBUM = "hero";
const NEW_ALBUM = "__new__";

const emptyForm = {
  imageUrl: "",
  captionEn: "",
  captionBn: "",
  albumChoice: "general",
  customAlbum: ""
};

const resolveImage = (url) => (url && url.startsWith("/uploads") ? `${API_ORIGIN}${url}` : url);

const inputClass =
  "border border-border-light dark:border-border-dark rounded px-3 py-2 bg-surface-light dark:bg-surface-dark text-text-light dark:text-text-dark placeholder-text-muted-light dark:placeholder-text-muted-dark focus:outline-none focus:border-primary dark:focus:border-primary-light";

const GalleryAdmin = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const loadItems = () => {
    setLoading(true);
    api
      .get("/gallery")
      .then((res) => setItems(res.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadItems();
  }, []);

  // Albums already in use (the two built-in choices are listed separately)
  const existingAlbums = [...new Set(items.map((i) => i.album).filter(Boolean))].filter(
    (a) => a.toLowerCase() !== HERO_ALBUM && a !== "general"
  );

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleImageChange = async (e) => {
    const selected = e.target.files[0];
    if (!selected) return;

    setError("");
    const formData = new FormData();
    formData.append("image", selected);

    try {
      setUploading(true);
      const res = await api.post("/gallery/upload-image", formData);
      setForm((prev) => ({ ...prev, imageUrl: res.data.url }));
    } catch (err) {
      setError(err.response?.data?.message || "Image upload failed — only JPG/PNG under 2MB allowed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const album = form.albumChoice === NEW_ALBUM ? form.customAlbum.trim() || "general" : form.albumChoice;

    const payload = {
      imageUrl: form.imageUrl,
      caption: { en: form.captionEn, bn: form.captionBn },
      album
    };

    try {
      await api.post("/gallery", payload);
      setForm(emptyForm);
      loadItems();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add gallery item");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this image? This can't be undone.")) return;
    try {
      await api.delete(`/gallery/${id}`);
      loadItems();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to remove image");
    }
  };

  const albumLabel = (album) => (album && album.toLowerCase() === HERO_ALBUM ? "Homepage slideshow" : album);

  return (
    <div>
      <h1 className="text-h1 text-primary dark:text-primary-light mb-2">Manage Gallery</h1>
      <p className="text-text-muted-light dark:text-text-muted-dark mb-6">
        Caption can be typed in one language and left blank in the other for an auto-translated draft.
        Choose "Homepage slideshow" as the album for photos that should appear in the big banner on the
        homepage.
      </p>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-4 mb-8 flex flex-col gap-3 max-w-xl"
      >
        <h2 className="text-h3 text-primary dark:text-primary-light">Add Photo</h2>

        {/* Album */}
        <div>
          <label className="text-small text-text-muted-light dark:text-text-muted-dark block mb-1">Album</label>
          <select name="albumChoice" value={form.albumChoice} onChange={handleChange} className={`${inputClass} w-full`}>
            <option value={HERO_ALBUM}>Homepage slideshow (hero)</option>
            <option value="general">General</option>
            {existingAlbums.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
            <option value={NEW_ALBUM}>+ New album</option>
          </select>

          {form.albumChoice === NEW_ALBUM && (
            <input
              name="customAlbum"
              value={form.customAlbum}
              onChange={handleChange}
              placeholder="New album name (e.g. Sports Day 2026)"
              className={`${inputClass} w-full mt-2`}
            />
          )}

          {form.albumChoice === HERO_ALBUM && (
            <p className="text-small text-text-muted-light dark:text-text-muted-dark mt-1">
              Use a wide landscape photo, about 1600×900 pixels. The 4 newest photos in this album appear in
              the homepage slideshow. They don't show in the public Gallery page.
            </p>
          )}
        </div>

        {/* Image upload */}
        <div>
          <label className="text-small text-text-muted-light dark:text-text-muted-dark block mb-1">Image</label>
          <p className="text-small text-text-muted-light dark:text-text-muted-dark mb-1">JPG or PNG, max 2MB.</p>

          {!form.imageUrl && (
            <input
              type="file"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              onChange={handleImageChange}
              disabled={uploading}
              className={inputClass}
            />
          )}

          {uploading && (
            <p className="text-small text-text-muted-light dark:text-text-muted-dark mt-1">Uploading...</p>
          )}

          {form.imageUrl && (
            <div className="flex items-center gap-3 mt-1">
              <img
                src={resolveImage(form.imageUrl)}
                alt="Preview"
                className="w-20 h-20 object-cover rounded border border-border-light dark:border-border-dark"
              />
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, imageUrl: "" }))}
                className="text-small text-red-700 dark:text-red-400"
              >
                Remove
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            name="captionEn"
            value={form.captionEn}
            onChange={handleChange}
            placeholder="Caption (English) — optional"
            className={inputClass}
          />
          <input
            name="captionBn"
            value={form.captionBn}
            onChange={handleChange}
            placeholder="Caption (Bengali) — optional"
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={uploading || !form.imageUrl}
          className="bg-primary dark:bg-primary-light text-white dark:text-background-dark rounded px-4 py-2 hover:bg-primary-dark transition-colors self-start disabled:opacity-50"
        >
          Add Photo
        </button>
        {error && <p className="text-small text-red-700 dark:text-red-400">{error}</p>}
      </form>

      <h2 className="text-h3 text-primary dark:text-primary-light mb-3">All Photos</h2>
      {loading && <p className="text-small text-text-muted-light dark:text-text-muted-dark">Loading...</p>}

      {!loading && items.length === 0 && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">No photos added yet.</p>
      )}

      {!loading && items.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {items.map((item) => (
            <div
              key={item._id}
              className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg overflow-hidden"
            >
              <img src={resolveImage(item.imageUrl)} alt={item.caption?.en || ""} className="w-full h-28 object-cover" />
              <div className="p-2">
                <p className="text-small text-text-light dark:text-text-dark truncate">{item.caption?.en}</p>
                <p className="text-small text-text-muted-light dark:text-text-muted-dark truncate">
                  {albumLabel(item.album)}
                </p>
                <button
                  onClick={() => handleDelete(item._id)}
                  className="text-small text-red-700 dark:text-red-400 mt-1"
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

export default GalleryAdmin;
