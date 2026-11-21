const asyncHandler = require("express-async-handler");
const RoutineGrid = require("../models/routinegrid");
const { translateText } = require("../services/translateservice");
const logActivity = require("../services/activitylogger");

const STAGES = ["kindergarten", "primary", "high-school"];

// Routines saved before the bilingual change stored plain strings. Show those text in both
// languages until an admin edits them, instead of failing.
const toBilingual = (value) => {
  if (value && typeof value === "object") {
    return { en: String(value.en || ""), bn: String(value.bn || "") };
  }
  const text = value ? String(value) : "";
  return { en: text, bn: text };
};

const cleanBilingual = (value) => ({
  en: String(value?.en || "").trim(),
  bn: String(value?.bn || "").trim()
});

// GET /api/routine?stage=primary — public
const getRoutine = asyncHandler(async (req, res) => {
  const { stage } = req.query;
  if (!STAGES.includes(stage)) {
    res.status(400);
    throw new Error("A valid stage is required");
  }

  // lean() skips schema casting so older plain-string records can still be read
  const grid = await RoutineGrid.findOne({ stage }).lean();
  if (!grid) {
    // Nothing saved yet for this stage — return an empty shape instead of a 404
    return res.json({ stage, slots: [], rows: [] });
  }

  const slots = grid.slots || [];
  const rows = (grid.rows || []).map((r) => ({
    label: toBilingual(r.label),
    cells: slots.map((_, i) => ({
      subject: toBilingual(r.cells?.[i]?.subject),
      teacher: toBilingual(r.cells?.[i]?.teacher)
    }))
  }));

  res.json({ stage, slots, rows });
});

// PUT /api/routine — admin only. Saves the whole table for a stage at once.
const saveRoutine = asyncHandler(async (req, res) => {
  const { stage, slots, rows } = req.body;

  if (!STAGES.includes(stage)) {
    res.status(400);
    throw new Error("A valid stage is required");
  }
  if (!Array.isArray(slots) || !Array.isArray(rows)) {
    res.status(400);
    throw new Error("slots and rows must be lists");
  }

  const cleanSlots = slots.map((s) => ({
    startTime: String(s.startTime || "").trim(),
    endTime: String(s.endTime || "").trim(),
    isBreak: Boolean(s.isBreak)
  }));
  if (cleanSlots.some((s) => !s.startTime || !s.endTime)) {
    res.status(400);
    throw new Error("Every period needs a start and end time");
  }

  // Make every row's cells line up with the slots, whatever the client sent
  const cleanRows = rows.map((r) => ({
    label: cleanBilingual(r.label),
    cells: cleanSlots.map((_, i) => ({
      subject: cleanBilingual(r.cells?.[i]?.subject),
      teacher: cleanBilingual(r.cells?.[i]?.teacher)
    }))
  }));
  if (cleanRows.some((r) => !r.label.en && !r.label.bn)) {
    res.status(400);
    throw new Error("Every row needs a name");
  }

  // Subjects only: if one language is empty, draft it with the translation service.
  // Class/section names and teacher names are never auto-translated — admins type those.
  // The same text is translated once, however many boxes use it.
  const drafts = new Map();
  const draft = (text, target) => {
    const key = `${target}:${text}`;
    if (!drafts.has(key)) drafts.set(key, translateText(text, target));
    return drafts.get(key);
  };

  await Promise.all(
    cleanRows.flatMap((row) =>
      row.cells.map(async (cell) => {
        const { en, bn } = cell.subject;
        if (en && !bn) cell.subject.bn = await draft(en, "bn");
        else if (bn && !en) cell.subject.en = await draft(bn, "en");
      })
    )
  );

  await RoutineGrid.findOneAndUpdate(
    { stage },
    { stage, slots: cleanSlots, rows: cleanRows },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  await logActivity(req, "Routine", "update", `Updated the ${stage} class routine`);
  res.json({ stage, slots: cleanSlots, rows: cleanRows });
});

module.exports = { getRoutine, saveRoutine };
