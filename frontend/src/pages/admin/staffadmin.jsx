import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { DESIGNATIONS, OTHER_DESIGNATION, STAFF_CATEGORIES } from "../../utils/designations";

const emptyForm = {
  serial: "",
  nameEn: "",
  nameBn: "",
  designationChoice: DESIGNATIONS[0].en,
  customDesignationEn: "",
  customDesignationBn: "",
  category: STAFF_CATEGORIES[0].value,
  subjectEn: "",
  subjectBn: "",
  photo: "", // uploaded URL
  contact: "",
  bioEn: "",
  bioBn: ""
};

const inputClass =
  "border border-border-light dark:border-border-dark rounded px-3 py-2 bg-surface-light dark:bg-surface-dark text-text-light dark:text-text-dark placeholder-text-muted-light dark:placeholder-text-muted-dark focus:outline-none focus:border-primary dark:focus:border-primary-light";

const StaffAdmin = () => {
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const loadStaff = () => {
    setLoading(true);
    api
      .get("/staff")
      .then((res) => setStaffList(res.data))
      .catch(() => setStaffList([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadStaff();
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
      const res = await api.post("/staff/upload-photo", formData);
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

    const designation =
      form.designationChoice === OTHER_DESIGNATION
        ? { en: form.customDesignationEn, bn: form.customDesignationBn }
        : DESIGNATIONS.find((d) => d.en === form.designationChoice);

    const payload = {
      serial: form.serial ? Number(form.serial) : 0,
      name: { en: form.nameEn, bn: form.nameBn },
      designation,
      category: form.category,
      subject: { en: form.subjectEn, bn: form.subjectBn },
      photo: form.photo,
      contact: form.contact,
      bio: { en: form.bioEn, bn: form.bioBn }
    };

    try {
      if (editingId) {
        await api.put(`/staff/${editingId}`, payload);
      } else {
        await api.post("/staff", payload);
      }
      resetForm();
      loadStaff();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save staff member");
    }
  };

  const handleEdit = (staff) => {
    setEditingId(staff._id);
    const matchedDesignation = DESIGNATIONS.find((d) => d.en === staff.designation?.en);
    setForm({
      serial: staff.serial ?? "",
      nameEn: staff.name?.en || "",
      nameBn: staff.name?.bn || "",
      designationChoice: matchedDesignation ? matchedDesignation.en : OTHER_DESIGNATION,
      customDesignationEn: matchedDesignation ? "" : staff.designation?.en || "",
      customDesignationBn: matchedDesignation ? "" : staff.designation?.bn || "",
      category: staff.category || STAFF_CATEGORIES[0].value,
      subjectEn: staff.subject?.en || "",
      subjectBn: staff.subject?.bn || "",
      photo: staff.photo || "",
      contact: staff.contact || "",
      bioEn: staff.bio?.en || "",
      bioBn: staff.bio?.bn || ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this staff member? This can't be undone.")) return;
    try {
      await api.delete(`/staff/${id}`);
      loadStaff();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to remove staff member");
    }
  };

  return (
    <div>
      <h1 className="text-h1 text-primary dark:text-primary-light mb-2">Manage Staff</h1>
      <p className="text-text-muted-light dark:text-text-muted-dark mb-6">
        Name is entered manually in both languages. Subject is optional. Bio can be typed in one
        language and left blank in the other for an auto-translated draft.
      </p>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-4 mb-8 flex flex-col gap-3 max-w-xl"
      >
        <h2 className="text-h3 text-primary dark:text-primary-light">
          {editingId ? "Edit Staff Member" : "Add Staff Member"}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-[120px_1fr] gap-3">
          <input
            name="serial"
            type="number"
            value={form.serial}
            onChange={handleChange}
            placeholder="Serial No."
            className={inputClass}
          />
          <select name="category" value={form.category} onChange={handleChange} className={inputClass}>
            {STAFF_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.en}
              </option>
            ))}
          </select>
        </div>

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

        <select
          name="designationChoice"
          value={form.designationChoice}
          onChange={handleChange}
          className={inputClass}
        >
          {DESIGNATIONS.map((d) => (
            <option key={d.en} value={d.en}>
              {d.en}
            </option>
          ))}
          <option value={OTHER_DESIGNATION}>Other (type your own)</option>
        </select>

        {form.designationChoice === OTHER_DESIGNATION && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              name="customDesignationEn"
              value={form.customDesignationEn}
              onChange={handleChange}
              placeholder="Custom Designation (English)"
              required
              className={inputClass}
            />
            <input
              name="customDesignationBn"
              value={form.customDesignationBn}
              onChange={handleChange}
              placeholder="Custom Designation (Bengali)"
              required
              className={inputClass}
            />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            name="subjectEn"
            value={form.subjectEn}
            onChange={handleChange}
            placeholder="Subject (English) — optional"
            className={inputClass}
          />
          <input
            name="subjectBn"
            value={form.subjectBn}
            onChange={handleChange}
            placeholder="Subject (Bengali) — optional"
            className={inputClass}
          />
        </div>

        {/* Photo upload */}
        <div>
          <label className="text-small text-text-muted-light dark:text-text-muted-dark block mb-1">
            Photo
          </label>
          <p className="text-small text-text-muted-light dark:text-text-muted-dark mb-1">
            Square photo recommended (1:1 ratio), minimum 300×300px, JPG or PNG, max 2MB.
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
                src={form.photo}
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

        <input
          name="contact"
          value={form.contact}
          onChange={handleChange}
          placeholder="Contact — optional"
          className={inputClass}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <textarea
            name="bioEn"
            value={form.bioEn}
            onChange={handleChange}
            placeholder="Bio (English) — optional"
            rows={3}
            className={inputClass}
          />
          <textarea
            name="bioBn"
            value={form.bioBn}
            onChange={handleChange}
            placeholder="Bio (Bengali) — optional"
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
            {editingId ? "Update Staff Member" : "Add Staff Member"}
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

      <h2 className="text-h3 text-primary dark:text-primary-light mb-3">All Staff</h2>
      {loading && <p className="text-small text-text-muted-light dark:text-text-muted-dark">Loading...</p>}

      {!loading && staffList.length === 0 && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">No staff added yet.</p>
      )}

      {!loading && staffList.length > 0 && (
        <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg divide-y divide-border-light dark:divide-border-dark">
          {staffList.map((staff) => (
            <div key={staff._id} className="px-4 py-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-small text-text-light dark:text-text-dark font-medium">
                  #{staff.serial ?? 0} — {staff.name?.en}{" "}
                  <span className="text-text-muted-light dark:text-text-muted-dark font-normal">
                    — {staff.designation?.en}
                  </span>
                </p>
                <p className="text-small text-text-muted-light dark:text-text-muted-dark capitalize">
                  {staff.category?.replace("-", " ")}
                  {staff.subject?.en ? ` • ${staff.subject.en}` : ""}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => handleEdit(staff)}
                  className="text-small border border-border-light dark:border-border-dark rounded px-3 py-1 text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(staff._id)}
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

export default StaffAdmin;