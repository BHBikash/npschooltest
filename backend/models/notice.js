const mongoose = require("mongoose");

const noticeSchema = new mongoose.Schema(
  {
    title: {
      en: { type: String, required: true },
      bn: { type: String, default: "" },
      translationStatus: { type: String, enum: ["manual", "auto-draft", "admin-reviewed"], default: "manual" }
    },
    description: {
      en: { type: String, default: "" },
      bn: { type: String, default: "" },
      translationStatus: { type: String, enum: ["manual", "auto-draft", "admin-reviewed"], default: "manual" }
    },
    file: {
      url: { type: String, default: "" },          // e.g. "/uploads/notices/169...-name.pdf"
      originalName: { type: String, default: "" },  // original filename, used for downloads
      mimeType: { type: String, default: "" }        // "application/pdf" or "image/jpeg"
    },
    category: { type: String, enum: ["general", "exam", "holiday", "event"], default: "general" },
    datePosted: { type: Date, default: Date.now },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
);

// Speeds up the lists that are sorted or filtered this way
noticeSchema.index({ datePosted: -1 });

module.exports = mongoose.model("Notice", noticeSchema);
