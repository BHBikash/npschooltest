import React, { useState } from "react";
import { useLanguage } from "../../context/languagecontext";
import api from "../../services/api";
import { admissionContent } from "../../content/admissioncontent";

// English or Bengali digits, plus + - ( ) and spaces
const CONTACT_PATTERN = /^[0-9\u09E6-\u09EF+\-\s()]{6,20}$/;

const emptyForm = {
  applicantName: "",
  gradeAppliedFor: "",
  guardianName: "",
  contact: "",
  submittedBy: "",
  website: "" // hidden trap field — real visitors never fill it
};

const inputClass =
  "w-full border border-border-light dark:border-border-dark rounded px-3 py-2 bg-surface-light dark:bg-surface-dark text-text-light dark:text-text-dark placeholder-text-muted-light dark:placeholder-text-muted-dark focus:outline-none focus:border-primary dark:focus:border-primary-light";

const AdmissionForm = () => {
  const { lang } = useLanguage();
  const c = admissionContent[lang] || admissionContent.en;
  const fontClass = lang === "bn" ? "font-bengali" : "";

  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error
  const [message, setMessage] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!CONTACT_PATTERN.test(form.contact.trim())) {
      setStatus("error");
      setMessage(c.invalidContact);
      return;
    }

    setStatus("submitting");
    setMessage("");
    try {
      await api.post("/admissions", { ...form, language: lang });
      setForm(emptyForm);
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setMessage(c.error);
    }
  };

  if (status === "success") {
    return (
      <div
        className={`bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-6 text-center ${fontClass}`}
      >
        <h2 className={`text-h3 text-primary dark:text-primary-light mb-2 ${fontClass}`}>{c.successTitle}</h2>
        <p className="text-body text-text-light dark:text-text-dark mb-4">{c.successText}</p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="text-small border border-border-light dark:border-border-dark rounded px-4 py-2 text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light transition-colors"
        >
          {c.another}
        </button>
      </div>
    );
  }

  const labelClass = "block text-small font-medium text-text-light dark:text-text-dark mb-1";

  return (
    <form
      onSubmit={handleSubmit}
      className={`bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-6 flex flex-col gap-4 ${fontClass}`}
    >
      <div>
        <label htmlFor="applicantName" className={labelClass}>
          {c.fields.applicantName.label} *
        </label>
        <input
          id="applicantName"
          name="applicantName"
          value={form.applicantName}
          onChange={handleChange}
          placeholder={c.fields.applicantName.placeholder}
          maxLength={100}
          required
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="gradeAppliedFor" className={labelClass}>
          {c.fields.gradeAppliedFor.label} *
        </label>
        <select
          id="gradeAppliedFor"
          name="gradeAppliedFor"
          value={form.gradeAppliedFor}
          onChange={handleChange}
          required
          className={inputClass}
        >
          <option value="">{c.fields.gradeAppliedFor.placeholder}</option>
          {admissionContent.classes.map((cls) => (
            <option key={cls.value} value={cls.value}>
              {lang === "bn" ? cls.bn : cls.en}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="guardianName" className={labelClass}>
          {c.fields.guardianName.label} *
        </label>
        <input
          id="guardianName"
          name="guardianName"
          value={form.guardianName}
          onChange={handleChange}
          placeholder={c.fields.guardianName.placeholder}
          maxLength={100}
          required
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="contact" className={labelClass}>
          {c.fields.contact.label} *
        </label>
        <input
          id="contact"
          name="contact"
          type="tel"
          inputMode="tel"
          value={form.contact}
          onChange={handleChange}
          placeholder={c.fields.contact.placeholder}
          maxLength={20}
          required
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="submittedBy" className={labelClass}>
          {c.fields.submittedBy.label}
        </label>
        <input
          id="submittedBy"
          name="submittedBy"
          value={form.submittedBy}
          onChange={handleChange}
          placeholder={c.fields.submittedBy.placeholder}
          maxLength={200}
          className={inputClass}
        />
      </div>

      {/* Hidden trap field for bots */}
      <div className="hidden" aria-hidden="true">
        <input name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={handleChange} />
      </div>

      <p className="text-small text-text-muted-light dark:text-text-muted-dark">{c.requiredNote}</p>

      <button
        type="submit"
        disabled={status === "submitting"}
        className="bg-primary dark:bg-primary-light text-white dark:text-background-dark rounded py-2 hover:bg-primary-dark transition-colors disabled:opacity-60"
      >
        {status === "submitting" ? c.submitting : c.submit}
      </button>

      {status === "error" && message && <p className="text-small text-red-700 dark:text-red-400">{message}</p>}
    </form>
  );
};

export default AdmissionForm;
