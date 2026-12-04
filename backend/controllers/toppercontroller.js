const asyncHandler = require("express-async-handler");
const { queryString } = require("../utils/query");
const Topper = require("../models/topper");
const { fillBilingualDraft } = require("../services/translateservice");
const logActivity = require("../services/activitylogger");
const { removeUpload } = require("../services/filestorage");

const getToppers = asyncHandler(async (req, res) => {
  const category = queryString(req.query.category);
  const filter = category ? { category } : {};
  const toppers = await Topper.find(filter).sort({ createdAt: -1 });
  res.json(toppers);
});

// POST /api/toppers/upload-photo — admin only
const uploadTopperPhoto = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("No photo uploaded");
  }
  res.json({ url: `/uploads/toppers/${req.file.filename}` });
});

const createTopper = asyncHandler(async (req, res) => {
  const { studentName, achievement, category, photo, year } = req.body;

  const topper = new Topper({
    studentName,
    achievement: await fillBilingualDraft({ ...achievement }),
    category,
    photo,
    year
  });

  const saved = await topper.save();
  await logActivity(req, "Topper", "create", `Added topper: ${saved.studentName.en}`);
  res.status(201).json(saved);
});

const updateTopper = asyncHandler(async (req, res) => {
  const topper = await Topper.findById(req.params.id);
  if (!topper) {
    res.status(404);
    throw new Error("Topper entry not found");
  }

  const { studentName, achievement, category, photo, year } = req.body;

  if (studentName) topper.studentName = studentName;
  if (achievement) topper.achievement = await fillBilingualDraft({ ...achievement });
  if (category) topper.category = category;
  const oldPhoto = topper.photo;
  if (photo !== undefined) topper.photo = photo;
  if (year) topper.year = year;

  const updated = await topper.save();
  if (oldPhoto && oldPhoto !== updated.photo) await removeUpload(oldPhoto);
  await logActivity(req, "Topper", "update", `Updated topper: ${updated.studentName.en}`);
  res.json(updated);
});

const deleteTopper = asyncHandler(async (req, res) => {
  const topper = await Topper.findById(req.params.id);
  if (!topper) {
    res.status(404);
    throw new Error("Topper entry not found");
  }
  await topper.deleteOne();
  await removeUpload(topper.photo);
  await logActivity(req, "Topper", "delete", `Deleted topper: ${topper.studentName.en}`);
  res.json({ message: "Topper entry deleted" });
});

module.exports = { getToppers, uploadTopperPhoto, createTopper, updateTopper, deleteTopper };
