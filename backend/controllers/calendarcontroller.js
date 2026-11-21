const asyncHandler = require("express-async-handler");
const { queryString } = require("../utils/query");
const CalendarEntry = require("../models/calendarentry");
const { fillBilingualDraft } = require("../services/translateservice");
const logActivity = require("../services/activitylogger");

const parseDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const readDates = (body, res) => {
  const dateFrom = parseDate(body.dateFrom);
  const dateTo = parseDate(body.dateTo);
  if (!dateFrom) {
    res.status(400);
    throw new Error("A valid start date is required");
  }
  if (dateTo && dateTo < dateFrom) {
    res.status(400);
    throw new Error("The end date can't be before the start date");
  }
  return { dateFrom, dateTo };
};

const buildTitle = async (title, res) => {
  const draft = await fillBilingualDraft({ ...(title || {}) });
  if (!draft.en || !draft.en.trim()) {
    res.status(400);
    throw new Error("An English title is required");
  }
  return draft;
};

// GET /api/calendar?year=2026 — public. Entries are listed by the year their start date falls in.
const getEntries = asyncHandler(async (req, res) => {
  const filter = {};

  const year = parseInt(req.query.year, 10);
  if (year) {
    filter.dateFrom = {
      $gte: new Date(Date.UTC(year, 0, 1)),
      $lt: new Date(Date.UTC(year + 1, 0, 1))
    };
  }
  const stage = queryString(req.query.stage);
  if (stage) {
    filter.stage = { $in: ["all", stage] };
  }

  const entries = await CalendarEntry.find(filter).sort({ dateFrom: 1, createdAt: 1 });
  res.json(entries);
});

// POST /api/calendar — admin only
const createEntry = asyncHandler(async (req, res) => {
  const { title, type, stage } = req.body;
  const { dateFrom, dateTo } = readDates(req.body, res);

  const entry = await CalendarEntry.create({
    title: await buildTitle(title, res),
    dateFrom,
    dateTo,
    type,
    stage
  });

  await logActivity(req, "AcademicCalendar", "create", `Added calendar entry: ${entry.title.en}`);
  res.status(201).json(entry);
});

// PUT /api/calendar/:id — admin only
const updateEntry = asyncHandler(async (req, res) => {
  const entry = await CalendarEntry.findById(req.params.id);
  if (!entry) {
    res.status(404);
    throw new Error("Calendar entry not found");
  }

  const { title, type, stage } = req.body;
  const { dateFrom, dateTo } = readDates(req.body, res);

  entry.title = await buildTitle(title, res);
  entry.dateFrom = dateFrom;
  entry.dateTo = dateTo;
  if (type) entry.type = type;
  if (stage) entry.stage = stage;

  const updated = await entry.save();
  await logActivity(req, "AcademicCalendar", "update", `Updated calendar entry: ${updated.title.en}`);
  res.json(updated);
});

// DELETE /api/calendar/:id — admin only
const deleteEntry = asyncHandler(async (req, res) => {
  const entry = await CalendarEntry.findById(req.params.id);
  if (!entry) {
    res.status(404);
    throw new Error("Calendar entry not found");
  }
  await entry.deleteOne();
  await logActivity(req, "AcademicCalendar", "delete", `Deleted calendar entry: ${entry.title.en}`);
  res.json({ message: "Calendar entry deleted" });
});

module.exports = { getEntries, createEntry, updateEntry, deleteEntry };
