import React, { useState } from "react";
import api from "../../services/api";
import { DESIGNATIONS, OTHER_DESIGNATION, STAFF_CATEGORIES } from "../../utils/designations";
import { BilingualField, ImageUploadField, inputClass } from "../../components/formparts";
import { useApiList } from "../../hooks/useapilist";
import { useFeedback } from "../../components/admin/feedback";
import { PageHeader, EmptyState } from "../../components/admin/adminui";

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

const StaffAdmin = () => {
  const { confirm, notify } = useFeedback();
  const { items: staffList, loading, reload: loadStaff } = useApiList("/staff");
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
    if (!(await confirm("Remove this staff member? This can't be undone."))) return;
    try {
      await api.delete(`/staff/${id}`);
      loadStaff();
    } catch (err) {
      notify(err.response?.data?.message || "Failed to remove staff member");
    }
  };

  return (
    <div>
      <PageHeader title="Manage Staff">
        Name is entered manually in both languages. Subject is optional. Bio can be typed in one
        language and left blank in the other for an auto-translated draft.
      </PageHeader>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl p-5 mb-8 flex flex-col gap-3 max-w-xl shadow-sm"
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

        <BilingualField form={form} onChange={handleChange} name="name"
          enLabel="Name (English)" bnLabel="Name (Bengali)" enRequired bnRequired />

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

        <BilingualField form={form} onChange={handleChange} name="subject"
          enLabel="Subject (English) — optional" bnLabel="Subject (Bengali) — optional" />

        <ImageUploadField
          label="Photo"
          hint="Square photo recommended (1:1 ratio), minimum 300×300px, JPG or PNG, max 2MB."
          endpoint="/staff/upload-photo"
          fieldName="photo"
          shape="round"
          value={form.photo}
          onChange={(url) => setForm((prev) => ({ ...prev, photo: url }))}
          onBusyChange={setUploading}
          onError={setError}
        />

        <input
          name="contact"
          value={form.contact}
          onChange={handleChange}
          placeholder="Contact — optional"
          className={inputClass}
        />

        <BilingualField form={form} onChange={handleChange} name="bio"
          enLabel="Bio (English) — optional" bnLabel="Bio (Bengali) — optional" rows={3} />

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={uploading}
            className="bg-primary dark:bg-primary-light text-white dark:text-background-dark rounded-lg px-4 py-2 hover:bg-primary-dark transition-colors disabled:opacity-50 font-medium shadow-sm dark:hover:bg-accent"
          >
            {editingId ? "Update Staff Member" : "Add Staff Member"}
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

      <h2 className="text-h3 text-primary dark:text-primary-light mb-3">All Staff</h2>
      {loading && <p className="text-small text-text-muted-light dark:text-text-muted-dark">Loading...</p>}

      {!loading && staffList.length === 0 && (
        <EmptyState title="No staff added yet." />
      )}

      {!loading && staffList.length > 0 && (
        <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl divide-y divide-border-light dark:divide-border-dark shadow-sm overflow-hidden">
          {staffList.map((staff) => (
            <div key={staff._id} className="px-4 py-3 flex items-center justify-between gap-4 transition-colors hover:bg-background-light/60 dark:hover:bg-background-dark/60">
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
                  className="text-small border border-border-light dark:border-border-dark rounded-lg px-3 py-1 text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(staff._id)}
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

export default StaffAdmin;