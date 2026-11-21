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

module.exports = mongoose.model("GalleryItem", galleryItemSchema);
