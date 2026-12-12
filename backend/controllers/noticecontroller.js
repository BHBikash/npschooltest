const path = require("path");
const asyncHandler = require("express-async-handler");
const Notice = require("../models/notice");
const { fillBilingualDraft } = require("../services/translateservice");
const logActivity = require("../services/activitylogger");
const { removeUpload } = require("../services/filestorage");
const { notifyNoticeSubscribers } = require("../services/pushsender");

const getNotices = asyncHandler(async (req, res) => {
  const notices = await Notice.find().sort({ datePosted: -1 });
  res.json(notices);
});

const getNoticeById = asyncHandler(async (req, res) => {
  const notice = await Notice.findById(req.params.id);
  if (!notice) {
    res.status(404);
    throw new Error("Notice not found");
  }
  res.json(notice);
});

// POST /api/notices/upload — admin only. Uploads the file, returns metadata to attach to a notice.
const uploadNoticeFile = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("No file uploaded");
  }
  res.json({
    url: `/uploads/notices/${req.file.filename}`,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype
  });
});

// GET /api/notices/:id/download — public, forces a download with the original filename
const downloadNoticeFile = asyncHandler(async (req, res) => {
  const notice = await Notice.findById(req.params.id);
  if (!notice || !notice.file?.url) {
    res.status(404);
    throw new Error("File not found");
  }
  const absolutePath = path.join(__dirname, "..", notice.file.url);
  res.download(absolutePath, notice.file.originalName || "notice-file");
});

const createNotice = asyncHandler(async (req, res) => {
  const { title, description, file, category } = req.body;

  const notice = new Notice({
    title: await fillBilingualDraft({ ...title }),
    description: await fillBilingualDraft({ ...description }),
    file,
    category,
    postedBy: req.user._id
  });

  const saved = await notice.save();
  await logActivity(req, "Notice", "create", `Created notice: ${saved.title.en}`);

  // Alert the phones and computers that turned on notice notifications (done in the background,
  // so publishing is never slowed down or blocked). The admin form can switch this off per notice.
  if (req.body.notify !== false) {
    notifyNoticeSubscribers(saved).catch((err) => console.error("Notice alert failed:", err.message));
  }
  res.status(201).json(saved);
});

const updateNotice = asyncHandler(async (req, res) => {
  const notice = await Notice.findById(req.params.id);
  if (!notice) {
    res.status(404);
    throw new Error("Notice not found");
  }

  const { title, description, file, category } = req.body;

  if (title) notice.title = await fillBilingualDraft({ ...title });
  if (description) notice.description = await fillBilingualDraft({ ...description });
  const oldFileUrl = notice.file?.url;
  if (file) notice.file = file;
  if (category) notice.category = category;

  const updated = await notice.save();
  if (file && oldFileUrl && oldFileUrl !== updated.file?.url) await removeUpload(oldFileUrl);
  await logActivity(req, "Notice", "update", `Updated notice: ${updated.title.en}`);
  res.json(updated);
});

const deleteNotice = asyncHandler(async (req, res) => {
  const notice = await Notice.findById(req.params.id);
  if (!notice) {
    res.status(404);
    throw new Error("Notice not found");
  }
  await notice.deleteOne();
  await removeUpload(notice.file?.url);
  await logActivity(req, "Notice", "delete", `Deleted notice: ${notice.title.en}`);
  res.json({ message: "Notice deleted" });
});

module.exports = {
  getNotices,
  getNoticeById,
  uploadNoticeFile,
  downloadNoticeFile,
  createNotice,
  updateNotice,
  deleteNotice
};
