const asyncHandler = require("express-async-handler");
const { queryString } = require("../utils/query");
const GalleryItem = require("../models/galleryitem");
const { fillBilingualDraft } = require("../services/translateservice");
const logActivity = require("../services/activitylogger");
const { removeUpload } = require("../services/filestorage");

const getGalleryItems = asyncHandler(async (req, res) => {
  const album = queryString(req.query.album);
  const filter = album ? { album } : {};
  const items = await GalleryItem.find(filter).sort({ createdAt: -1 });
  res.json(items);
});

// POST /api/gallery/upload-image — admin only
const uploadGalleryImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("No image uploaded");
  }
  res.json({ url: `/uploads/gallery/${req.file.filename}` });
});

const createGalleryItem = asyncHandler(async (req, res) => {
  const { imageUrl, caption, album } = req.body;

  const item = new GalleryItem({
    imageUrl,
    caption: await fillBilingualDraft({ ...caption }),
    album
  });

  const saved = await item.save();
  await logActivity(req, "Gallery", "create", `Added gallery item to album: ${saved.album}`);
  res.status(201).json(saved);
});

const deleteGalleryItem = asyncHandler(async (req, res) => {
  const item = await GalleryItem.findById(req.params.id);
  if (!item) {
    res.status(404);
    throw new Error("Gallery item not found");
  }
  await item.deleteOne();
  await removeUpload(item.imageUrl);
  await logActivity(req, "Gallery", "delete", `Deleted gallery item from album: ${item.album}`);
  res.json({ message: "Gallery item deleted" });
});

module.exports = { getGalleryItems, uploadGalleryImage, createGalleryItem, deleteGalleryItem };
