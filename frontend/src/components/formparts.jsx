import React, { useState } from "react";
import api, { resolveUpload } from "../services/api";

// Styles and small form pieces shared by the admin screens

export const inputClass =
  "border border-border-light dark:border-border-dark rounded-lg px-3 py-2 bg-surface-light dark:bg-surface-dark text-text-light dark:text-text-dark placeholder-text-muted-light dark:placeholder-text-muted-dark focus:outline-none focus:border-primary dark:focus:border-primary-light";

// Same, stretched to the full width of its box
export const fieldClass = `w-full ${inputClass}`;

// A pair of boxes side by side: <name>En and <name>Bn, wired to a form object like { titleEn, titleBn }.
//   <BilingualField form={form} onChange={handleChange} name="title" enLabel="Title (English)" bnLabel="Title (Bengali) — optional" enRequired />
// Pass `rows` to make them multi-line boxes.
export const BilingualField = ({ form, onChange, name, enLabel, bnLabel, enRequired = false, bnRequired = false, rows }) => {
  const Box = rows ? "textarea" : "input";
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      <Box
        name={`${name}En`}
        value={form[`${name}En`]}
        onChange={onChange}
        placeholder={enLabel}
        required={enRequired}
        rows={rows}
        className={inputClass}
      />
      <Box
        name={`${name}Bn`}
        value={form[`${name}Bn`]}
        onChange={onChange}
        placeholder={bnLabel}
        required={bnRequired}
        rows={rows}
        className={inputClass}
      />
    </div>
  );
};

// Choose a photo, upload it, and show a preview with a Remove button.
//   <ImageUploadField label="Photo" hint="..." endpoint="/staff/upload-photo" fieldName="photo"
//     value={form.photo} onChange={(url) => setForm((f) => ({ ...f, photo: url }))}
//     onBusyChange={setUploading} onError={setError} />
export const ImageUploadField = ({
  label = "Photo",
  hint,
  endpoint,
  fieldName,
  value,
  onChange,
  onBusyChange,
  onError,
  shape = "round"
}) => {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files[0];
    e.target.value = ""; // lets the same file be chosen again after a failed attempt
    if (!file) return;

    onError?.("");
    const formData = new FormData();
    formData.append(fieldName, file);

    try {
      setUploading(true);
      onBusyChange?.(true);
      const res = await api.post(endpoint, formData);
      onChange(res.data.url);
    } catch (err) {
      onError?.(err.response?.data?.message || "Image upload failed — only JPG/PNG under 2MB allowed");
    } finally {
      setUploading(false);
      onBusyChange?.(false);
    }
  };

  const previewClass =
    shape === "round"
      ? "w-16 h-16 rounded-full object-cover border border-border-light dark:border-border-dark"
      : "w-20 h-20 rounded object-cover border border-border-light dark:border-border-dark";

  return (
    <div>
      <label className="text-small text-text-muted-light dark:text-text-muted-dark block mb-1">{label}</label>
      {hint && <p className="text-small text-text-muted-light dark:text-text-muted-dark mb-1">{hint}</p>}

      {!value && (
        <input
          type="file"
          accept=".jpg,.jpeg,.png,image/jpeg,image/png"
          onChange={handleFile}
          disabled={uploading}
          className={inputClass}
        />
      )}

      {uploading && <p className="text-small text-text-muted-light dark:text-text-muted-dark mt-1">Uploading...</p>}

      {value && (
        <div className="flex items-center gap-3 mt-1">
          <img src={resolveUpload(value)} alt="Preview" className={previewClass} />
          <button type="button" onClick={() => onChange("")} className="text-small text-red-700 dark:text-red-400">
            Remove
          </button>
        </div>
      )}
    </div>
  );
};
