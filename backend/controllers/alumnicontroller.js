const asyncHandler = require("express-async-handler");
const Alumni = require("../models/alumni");
const { fillBilingualDraft } = require("../services/translateservice");
const logActivity = require("../services/activitylogger");
const { removeUpload } = require("../services/filestorage");

const getAlumni = asyncHandler(async (req, res) => {
  const alumni = await Alumni.find().sort({ batchYear: -1 });
  res.json(alumni);
});

// POST /api/alumni/upload-photo — admin only
const uploadAlumniPhoto = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("No photo uploaded");
  }
  res.json({ url: `/uploads/alumni/${req.file.filename}` });
});

const createAlumni = asyncHandler(async (req, res) => {
  const { name, story, currentPosition, batchYear, photo } = req.body;

  const alumnus = new Alumni({
    name,
    story: await fillBilingualDraft({ ...story }),
    currentPosition: await fillBilingualDraft({ ...currentPosition }),
    batchYear,
    photo
  });

  const saved = await alumnus.save();
  await logActivity(req, "Alumni", "create", `Added alumni: ${saved.name.en}`);
  res.status(201).json(saved);
});

const updateAlumni = asyncHandler(async (req, res) => {
  const alumnus = await Alumni.findById(req.params.id);
  if (!alumnus) {
    res.status(404);
    throw new Error("Alumni entry not found");
  }

  const { name, story, currentPosition, batchYear, photo } = req.body;

  if (name) alumnus.name = name;
  if (story) alumnus.story = await fillBilingualDraft({ ...story });
  if (currentPosition) alumnus.currentPosition = await fillBilingualDraft({ ...currentPosition });
  if (batchYear) alumnus.batchYear = batchYear;
  const oldPhoto = alumnus.photo;
  if (photo !== undefined) alumnus.photo = photo;

  const updated = await alumnus.save();
  if (oldPhoto && oldPhoto !== updated.photo) await removeUpload(oldPhoto);
  await logActivity(req, "Alumni", "update", `Updated alumni: ${updated.name.en}`);
  res.json(updated);
});

const deleteAlumni = asyncHandler(async (req, res) => {
  const alumnus = await Alumni.findById(req.params.id);
  if (!alumnus) {
    res.status(404);
    throw new Error("Alumni entry not found");
  }
  await alumnus.deleteOne();
  await removeUpload(alumnus.photo);
  await logActivity(req, "Alumni", "delete", `Deleted alumni: ${alumnus.name.en}`);
  res.json({ message: "Alumni entry deleted" });
});

module.exports = { getAlumni, uploadAlumniPhoto, createAlumni, updateAlumni, deleteAlumni };
