import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { STAGES } from "../../utils/academicstructure";

const TYPES = ["holiday", "exam", "event", "other"];

const APPLIES_TO = [{ value: "all", label: "All stages" }, ...STAGES.map((s) => ({ value: s.value, label: s.en }))];

const typeColor = {
  holiday: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  exam: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  event: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  other: "bg-border-light/30 text-text-light dark:text-text-dark"
};

const emptyForm = { titleEn: "", titleBn: "", dateFrom: "", dateTo: "", type: "holiday", stage: "all" };

const inputClass =
  "border border-border-light dark:border-border-dark rounded px-3 py-2 bg-surface-light dark:bg-surface-dark text-text-light dark:text-text-dark placeholder-text-muted-light dark:placeholder-text-muted-dark focus:outline-none focus:border-primary dark:focus:border-primary-light";

const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

const dateText = (entry) =>
  entry.dateTo && entry.dateTo.substring(0, 10) !== entry.dateFrom.substring(0, 10)
    ? `${formatDate(entry.dateFrom)} – ${formatDate(entry.dateTo)}`
    : formatDate(entry.dateFrom);

const appliesLabel = (stage) => APPLIES_TO.find((a) => a.value === stage)?.label || stage;

const CalendarAdmin = () => {
  const thisYear = new Date().getFullYear();
  const [year, setYear] = useState(thisYear);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const yearOptions = Array.from({ length: 6 }, (_, i) => thisYear - 1 + i);

  const loadEntries = () => {
    setLoading(true);
    api
      .get("/calendar", { params: { year } })
      .then((res) => setEntries(res.data))
      .catch(() => setEntries([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEntries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.dateTo && form.dateTo < form.dateFrom) {
      setError("The end date can't be before the start date.");
      return;
    }

    const payload = {
      title: { en: form.titleEn, bn: form.titleBn },
      dateFrom: form.dateFrom,
      dateTo: form.dateTo || null,
      type: form.type,
      stage: form.stage
    };

    try {
      if (editingId) {
        await api.put(`/calendar/${editingId}`, payload);
      } else {
        await api.post("/calendar", payload);
      }

      const savedYear = Number(form.dateFrom.substring(0, 4));
      resetForm();
      // Jump to the year the entry belongs to; otherwise just refresh the current list
      if (savedYear && savedYear !== year) setYear(savedYear);
      else loadEntries();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save the entry.");
    }
  };

  const handleEdit = (entry) => {
    setEditingId(entry._id);
    setForm({
      titleEn: entry.title?.en || "",
      titleBn: entry.title?.bn || "",
      dateFrom: entry.dateFrom ? entry.dateFrom.substring(0, 10) : "",
      dateTo: entry.dateTo ? entry.dateTo.substring(0, 10) : "",
      type: entry.type || "other",
      stage: entry.stage || "all"
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this calendar entry?")) return;
    try {
      await api.delete(`/calendar/${id}`);
      loadEntries();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete the entry.");
    }
  };

  return (
    <div>
      <h1 className="text-h1 text-primary dark:text-primary-light mb-2">Academic Calendar</h1>
      <p className="text-text-muted-light dark:text-text-muted-dark mb-6">
        Add each holiday, exam or event once. Leave "To" empty for a single day, or fill it in to cover several
        days. Choose "All stages" for anything the whole school follows. Type the title in one language and the
        other is filled in as a draft.
      </p>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-4 mb-8 flex flex-col gap-3 max-w-xl"
      >
        <h2 className="text-h3 text-primary dark:text-primary-light">{editingId ? "Edit Entry" : "Add Entry"}</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            name="titleEn"
            value={form.titleEn}
            onChange={handleChange}
            placeholder="Title (English)"
            required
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
          <label className="text-small text-text-muted-light dark:text-text-muted-dark">
            From
            <input
              type="date"
              name="dateFrom"
              value={form.dateFrom}
              onChange={handleChange}
              required
              className={`${inputClass} w-full mt-1`}
            />
          </label>
          <label className="text-small text-text-muted-light dark:text-text-muted-dark">
            To (optional)
            <input
              type="date"
              name="dateTo"
              value={form.dateTo}
              onChange={handleChange}
              className={`${inputClass} w-full mt-1`}
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <select name="type" value={form.type} onChange={handleChange} className={inputClass}>
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </option>
            ))}
          </select>
          <select name="stage" value={form.stage} onChange={handleChange} className={inputClass}>
            {APPLIES_TO.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            className="bg-primary dark:bg-primary-light text-white dark:text-background-dark rounded px-4 py-2 hover:bg-primary-dark transition-colors"
          >
            {editingId ? "Update Entry" : "Add Entry"}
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

      <div className="flex items-center gap-3 mb-3">
        <h2 className="text-h3 text-primary dark:text-primary-light">Entries for</h2>
        <select value={year} onChange={(e) => setYear(Number(e.target.value))} className={inputClass}>
          {yearOptions.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>

      {loading && <p className="text-small text-text-muted-light dark:text-text-muted-dark">Loading...</p>}

      {!loading && entries.length === 0 && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">No entries for {year} yet.</p>
      )}

      {!loading && entries.length > 0 && (
        <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg divide-y divide-border-light dark:divide-border-dark max-w-3xl">
          {entries.map((entry) => (
            <div key={entry._id} className="px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
              <div>
                <p className="text-small text-text-light dark:text-text-dark font-medium">
                  {entry.title?.en}
                  {entry.title?.bn && (
                    <span className="text-text-muted-light dark:text-text-muted-dark font-normal"> — {entry.title.bn}</span>
                  )}
                </p>
                <p className="text-small text-text-muted-light dark:text-text-muted-dark">
                  {dateText(entry)} • {appliesLabel(entry.stage)}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={`text-small px-2 py-0.5 rounded capitalize ${typeColor[entry.type] || ""}`}>
                  {entry.type}
                </span>
                <button
                  onClick={() => handleEdit(entry)}
                  className="text-small border border-border-light dark:border-border-dark rounded px-3 py-1 text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(entry._id)}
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

export default CalendarAdmin;
