import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { STAGES } from "../../utils/academicstructure";
import { periodLabel, periodNumbers } from "../../utils/periodlabels";

const inputClass =
  "border border-border-light dark:border-border-dark rounded px-3 py-2 bg-surface-light dark:bg-surface-dark text-text-light dark:text-text-dark focus:outline-none focus:border-primary dark:focus:border-primary-light";

const cellInputClass =
  "w-full border border-border-light dark:border-border-dark rounded px-2 py-1 text-small bg-surface-light dark:bg-surface-dark text-text-light dark:text-text-dark placeholder-text-muted-light dark:placeholder-text-muted-dark focus:outline-none focus:border-primary dark:focus:border-primary-light";

const smallButton =
  "text-xs border border-border-light dark:border-border-dark rounded px-2 py-0.5 text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light disabled:opacity-30";

const LANGUAGES = [
  { key: "bn", name: "Bengali", button: "বাংলা" },
  { key: "en", name: "English", button: "English" }
];

const PLACEHOLDERS = {
  bn: { label: "যেমন: ষষ্ঠ ক্যাডেট ০১", subject: "বিষয়", teacher: "শিক্ষক" },
  en: { label: "e.g. Six Cadet 01", subject: "Subject", teacher: "Teacher" }
};

const blank = () => ({ en: "", bn: "" });
const emptyCell = () => ({ subject: blank(), teacher: blank() });
const bi = (value) => ({ en: value?.en || "", bn: value?.bn || "" });

// Makes sure every row has exactly one cell per slot, and every text has both languages
const normalize = (data) => {
  const slots = (data.slots || []).map((s) => ({
    startTime: s.startTime || "",
    endTime: s.endTime || "",
    isBreak: Boolean(s.isBreak)
  }));
  const rows = (data.rows || []).map((r) => ({
    label: bi(r.label),
    cells: slots.map((_, i) => ({
      subject: bi(r.cells?.[i]?.subject),
      teacher: bi(r.cells?.[i]?.teacher)
    }))
  }));
  return { slots, rows };
};

const RoutineAdmin = () => {
  const [stage, setStage] = useState(STAGES[0].value);
  const [editLang, setEditLang] = useState("bn");
  const [grid, setGrid] = useState({ slots: [], rows: [] });
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    setSuccess("");
    api
      .get("/routine", { params: { stage } })
      .then((res) => {
        setGrid(normalize(res.data));
        setDirty(false);
      })
      .catch(() => {
        setGrid({ slots: [], rows: [] });
        setError("Could not load the routine.");
      })
      .finally(() => setLoading(false));
  }, [stage]);

  const edit = (updater) => {
    setGrid((prev) => updater(prev));
    setDirty(true);
    setSuccess("");
  };

  const handleStageChange = (value) => {
    if (dirty && !window.confirm("You have unsaved changes. Switch stage and lose them?")) return;
    setStage(value);
  };

  // --- Period columns ---
  const addSlot = () =>
    edit((g) => ({
      slots: [...g.slots, { startTime: "", endTime: "", isBreak: false }],
      rows: g.rows.map((r) => ({ ...r, cells: [...r.cells, emptyCell()] }))
    }));

  const removeSlot = (index) => {
    if (!window.confirm("Remove this column and everything typed in it?")) return;
    edit((g) => ({
      slots: g.slots.filter((_, i) => i !== index),
      rows: g.rows.map((r) => ({ ...r, cells: r.cells.filter((_, i) => i !== index) }))
    }));
  };

  const updateSlot = (index, field, value) =>
    edit((g) => ({
      ...g,
      slots: g.slots.map((s, i) => (i === index ? { ...s, [field]: value } : s))
    }));

  // --- Rows ---
  const addRow = () =>
    edit((g) => ({ ...g, rows: [...g.rows, { label: blank(), cells: g.slots.map(() => emptyCell()) }] }));

  const removeRow = (index) => {
    if (!window.confirm("Remove this row?")) return;
    edit((g) => ({ ...g, rows: g.rows.filter((_, i) => i !== index) }));
  };

  const copyRow = (index) =>
    edit((g) => {
      const source = g.rows[index];
      const copy = {
        label: {
          en: source.label.en ? `${source.label.en} (copy)` : "",
          bn: source.label.bn ? `${source.label.bn} (copy)` : ""
        },
        cells: source.cells.map((c) => ({ subject: { ...c.subject }, teacher: { ...c.teacher } }))
      };
      const rows = [...g.rows];
      rows.splice(index + 1, 0, copy);
      return { ...g, rows };
    });

  const moveRow = (index, direction) =>
    edit((g) => {
      const target = index + direction;
      if (target < 0 || target >= g.rows.length) return g;
      const rows = [...g.rows];
      [rows[index], rows[target]] = [rows[target], rows[index]];
      return { ...g, rows };
    });

  // The inputs only ever change the language currently selected in "Typing in"
  const updateLabel = (index, value) =>
    edit((g) => ({
      ...g,
      rows: g.rows.map((r, i) => (i === index ? { ...r, label: { ...r.label, [editLang]: value } } : r))
    }));

  const updateCell = (rowIndex, slotIndex, field, value) =>
    edit((g) => ({
      ...g,
      rows: g.rows.map((r, ri) =>
        ri !== rowIndex
          ? r
          : {
              ...r,
              cells: r.cells.map((c, ci) =>
                ci === slotIndex ? { ...c, [field]: { ...c[field], [editLang]: value } } : c
              )
            }
      )
    }));

  // --- Save ---
  const handleSave = async () => {
    setError("");
    setSuccess("");

    if (grid.slots.some((s) => !s.startTime || !s.endTime)) {
      setError("Every period needs a start and end time.");
      return;
    }
    if (grid.rows.some((r) => !r.label.en.trim() && !r.label.bn.trim())) {
      setError("Every row needs a name (in at least one language).");
      return;
    }

    setSaving(true);
    try {
      const res = await api.put("/routine", { stage, slots: grid.slots, rows: grid.rows });
      setGrid(normalize(res.data));
      setDirty(false);
      setSuccess("Routine saved. Subjects missing a language were drafted automatically — check them by switching the language above.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save the routine.");
    } finally {
      setSaving(false);
    }
  };

  const numbers = periodNumbers(grid.slots);
  const placeholders = PLACEHOLDERS[editLang];
  const editName = LANGUAGES.find((l) => l.key === editLang).name;
  const otherLang = LANGUAGES.find((l) => l.key !== editLang);

  // How many boxes have text in the language being typed but nothing in the other one yet
  let missingCount = 0;
  const countMissing = (field) => {
    if (field[editLang] && !field[otherLang.key]) missingCount += 1;
  };
  grid.rows.forEach((row) => {
    countMissing(row.label);
    row.cells.forEach((cell, i) => {
      if (grid.slots[i]?.isBreak) return;
      countMissing(cell.subject);
      countMissing(cell.teacher);
    });
  });

  return (
    <div>
      <h1 className="text-h1 text-primary dark:text-primary-light mb-2">Class Routine</h1>
      <p className="text-text-muted-light dark:text-text-muted-dark mb-6">
        One table per stage, like the printed routine. Add the period columns first (just the times), then add a
        row for each class or section and type the subject and teacher in each box. Every box is kept in both
        languages — use "Typing in" to switch which language you are filling.
      </p>

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <select value={stage} onChange={(e) => handleStageChange(e.target.value)} className={inputClass}>
          {STAGES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.en}
            </option>
          ))}
        </select>

        <button type="button" onClick={addSlot} className={`${inputClass} hover:border-primary`}>
          + Add Period
        </button>
        <button type="button" onClick={addRow} className={`${inputClass} hover:border-primary`}>
          + Add Row
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving || !dirty}
          className="bg-primary dark:bg-primary-light text-white dark:text-background-dark rounded px-4 py-2 hover:bg-primary-dark transition-colors disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Routine"}
        </button>
        {dirty && <span className="text-small text-amber-700 dark:text-amber-400">Unsaved changes</span>}
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-2">
        <span className="text-small text-text-muted-light dark:text-text-muted-dark">Typing in:</span>
        {LANGUAGES.map((l) => (
          <button
            key={l.key}
            type="button"
            onClick={() => setEditLang(l.key)}
            className={`text-small px-3 py-1 rounded transition-colors ${
              editLang === l.key
                ? "bg-primary dark:bg-primary-light text-white dark:text-background-dark"
                : "border border-border-light dark:border-border-dark text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light"
            }`}
          >
            {l.button}
          </button>
        ))}
      </div>

      <p className="text-small text-text-muted-light dark:text-text-muted-dark mb-1">
        {missingCount > 0
          ? `${missingCount} box${missingCount === 1 ? " has" : "es have"} no ${otherLang.name} version yet — the ${otherLang.name} page will show the ${editName} text for ${missingCount === 1 ? "it" : "them"}.`
          : `Every ${editName} box already has an ${otherLang.name} version.`}
      </p>
      <p className="text-small text-text-muted-light dark:text-text-muted-dark mb-4">
        Subjects get an automatic draft translation when you save. Class/section names and teacher names are never
        translated automatically — type those yourself.
      </p>

      {error && <p className="text-small text-red-700 dark:text-red-400 mb-3">{error}</p>}
      {success && <p className="text-small text-green-700 dark:text-green-400 mb-3">{success}</p>}

      {loading && <p className="text-small text-text-muted-light dark:text-text-muted-dark">Loading...</p>}

      {!loading && grid.slots.length === 0 && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">
          No periods yet. Click "+ Add Period" to create the first column.
        </p>
      )}

      {!loading && grid.slots.length > 0 && (
        <div className="overflow-x-auto bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg">
          <table className="border-collapse text-small min-w-max">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark p-2 text-left min-w-[210px] text-text-light dark:text-text-dark">
                  Class / Section
                </th>
                {grid.slots.map((slot, i) => (
                  <th
                    key={i}
                    className="bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark p-2 align-top min-w-[200px] font-normal"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-medium text-text-light dark:text-text-dark">
                        {slot.isBreak ? "Break" : periodLabel(numbers[i], "en")}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeSlot(i)}
                        aria-label="Remove column"
                        className="text-red-700 dark:text-red-400"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="flex gap-1 mb-1">
                      <input
                        type="time"
                        value={slot.startTime}
                        onChange={(e) => updateSlot(i, "startTime", e.target.value)}
                        className={cellInputClass}
                      />
                      <input
                        type="time"
                        value={slot.endTime}
                        onChange={(e) => updateSlot(i, "endTime", e.target.value)}
                        className={cellInputClass}
                      />
                    </div>
                    <label className="flex items-center gap-1 text-xs text-text-muted-light dark:text-text-muted-dark">
                      <input
                        type="checkbox"
                        checked={slot.isBreak}
                        onChange={(e) => updateSlot(i, "isBreak", e.target.checked)}
                      />
                      This is the break
                    </label>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {grid.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  <td className="sticky left-0 z-10 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark p-2 align-top">
                    <input
                      value={row.label[editLang]}
                      onChange={(e) => updateLabel(rowIndex, e.target.value)}
                      placeholder={placeholders.label}
                      className={cellInputClass}
                    />
                    <div className="flex flex-wrap gap-1 mt-1">
                      <button
                        type="button"
                        onClick={() => moveRow(rowIndex, -1)}
                        disabled={rowIndex === 0}
                        aria-label="Move row up"
                        className={smallButton}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => moveRow(rowIndex, 1)}
                        disabled={rowIndex === grid.rows.length - 1}
                        aria-label="Move row down"
                        className={smallButton}
                      >
                        ↓
                      </button>
                      <button type="button" onClick={() => copyRow(rowIndex)} className={smallButton}>
                        Copy
                      </button>
                      <button
                        type="button"
                        onClick={() => removeRow(rowIndex)}
                        className="text-xs border border-red-700 dark:border-red-400 rounded px-2 py-0.5 text-red-700 dark:text-red-400"
                      >
                        Delete
                      </button>
                    </div>
                  </td>

                  {grid.slots.map((slot, i) =>
                    slot.isBreak ? (
                      <td
                        key={i}
                        className="border border-border-light dark:border-border-dark p-2 text-center text-text-muted-light dark:text-text-muted-dark bg-background-light dark:bg-background-dark"
                      >
                        —
                      </td>
                    ) : (
                      <td key={i} className="border border-border-light dark:border-border-dark p-2 align-top">
                        <input
                          value={row.cells[i]?.subject[editLang] || ""}
                          onChange={(e) => updateCell(rowIndex, i, "subject", e.target.value)}
                          placeholder={placeholders.subject}
                          className={`${cellInputClass} mb-1`}
                        />
                        <input
                          value={row.cells[i]?.teacher[editLang] || ""}
                          onChange={(e) => updateCell(rowIndex, i, "teacher", e.target.value)}
                          placeholder={placeholders.teacher}
                          className={cellInputClass}
                        />
                      </td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>

          {grid.rows.length === 0 && (
            <p className="text-small text-text-muted-light dark:text-text-muted-dark p-3">
              No rows yet. Click "+ Add Row" for the first class or section.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default RoutineAdmin;
