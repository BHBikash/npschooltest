import React, { useState } from "react";
import api, { resolveUpload } from "../../services/api";
import { BilingualField, ImageUploadField, inputClass } from "../../components/formparts";
import { useApiList } from "../../hooks/useapilist";
import { useFeedback } from "../../components/admin/feedback";

const HERO_ALBUM = "hero";
const NEW_ALBUM = "__new__";

const emptyForm = {
  imageUrl: "",
  captionEn: "",
  captionBn: "",
  albumChoice: "general",
  customAlbum: ""
};

const GalleryAdmin = () => {
  const { confirm, notify } = useFeedback();
  const { items: items, loading, reload: loadItems } = useApiList("/gallery");
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  // Albums already in use (the two built-in choices are listed separately)
  const existingAlbums = [...new Set(items.map((i) => i.album).filter(Boolean))].filter(
    (a) => a.toLowerCase() !== HERO_ALBUM && a !== "general"
  );

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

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
    if (!(await confirm("Remove this image? This can't be undone."))) return;
    try {
      await api.delete(`/gallery/${id}`);
      loadItems();
    } catch (err) {
      notify(err.response?.data?.message || "Failed to remove image");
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

        <ImageUploadField
          label="Image"
          hint="JPG or PNG, max 2MB."
          endpoint="/gallery/upload-image"
          fieldName="image"
          shape="square"
          value={form.imageUrl}
          onChange={(url) => setForm((prev) => ({ ...prev, imageUrl: url }))}
          onBusyChange={setUploading}
          onError={setError}
        />

        <BilingualField form={form} onChange={handleChange} name="caption"
          enLabel="Caption (English) — optional" bnLabel="Caption (Bengali) — optional" />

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
              <img src={resolveUpload(item.imageUrl)} alt={item.caption?.en || ""} className="w-full h-28 object-cover" />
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
