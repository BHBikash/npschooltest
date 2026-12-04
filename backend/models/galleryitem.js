const mongoose = require("mongoose");

const galleryItemSchema = new mongoose.Schema(
  {
    imageUrl: { type: String, required: true },
    caption: {
      en: { type: String, default: "" },
      bn: { type: String, default: "" },
      translationStatus: { type: String, enum: ["manual", "auto-draft", "admin-reviewed"], default: "manual" }
    },
    album: { type: String, default: "general" }
  },
  { timestamps: true }
);

// Speeds up the lists that are sorted or filtered this way
galleryItemSchema.index({ album: 1, createdAt: -1 });

module.exports = mongoose.model("GalleryItem", galleryItemSchema);
