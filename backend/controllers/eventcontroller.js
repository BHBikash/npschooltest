const asyncHandler = require("express-async-handler");
const Event = require("../models/event");
const { fillBilingualDraft } = require("../services/translateservice");
const logActivity = require("../services/activitylogger");

const getEvents = asyncHandler(async (req, res) => {
  const events = await Event.find().sort({ date: 1 });
  res.json(events);
});

const createEvent = asyncHandler(async (req, res) => {
  const { title, description, date, category } = req.body;

  const event = new Event({
    title: await fillBilingualDraft({ ...title }),
    description: await fillBilingualDraft({ ...description }),
    date,
    category: await fillBilingualDraft({ ...category })
  });

  const saved = await event.save();
  await logActivity(req, "Event", "create", `Created event: ${saved.title.en}`);
  res.status(201).json(saved);
});

const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    res.status(404);
    throw new Error("Event not found");
  }

  const { title, description, date, category } = req.body;

  if (title) event.title = await fillBilingualDraft({ ...title });
  if (description) event.description = await fillBilingualDraft({ ...description });
  if (date) event.date = date;
  if (category) event.category = await fillBilingualDraft({ ...category });

  const updated = await event.save();
  await logActivity(req, "Event", "update", `Updated event: ${updated.title.en}`);
  res.json(updated);
});

const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    res.status(404);
    throw new Error("Event not found");
  }
  await event.deleteOne();
  await logActivity(req, "Event", "delete", `Deleted event: ${event.title.en}`);
  res.json({ message: "Event deleted" });
});

module.exports = { getEvents, createEvent, updateEvent, deleteEvent };
