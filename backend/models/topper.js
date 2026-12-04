const mongoose = require("mongoose");
const { TOPPER_CATEGORIES } = require("../config/constants");

const topperSchema = new mongoose.Schema(
  {
    studentName: {
      en: { type: String, required: true },
      bn: { type: String, default: "" }
    }, // MANUAL — never auto-translated
    achievement: {
      en: { type: String, required: true },
      bn: { type: String, default: "" },
      translationStatus: { type: String, enum: ["manual", "auto-draft", "admin-reviewed"], default: "manual" }
    },
    category: { type: String, enum: TOPPER_CATEGORIES, required: true },
    photo: { type: String, default: "" },
    year: { type: String, required: true } // e.g. "2026" or "2026 - Term 2"
  },
  { timestamps: true }
);

// Speeds up the lists that are sorted or filtered this way
topperSchema.index({ category: 1, createdAt: -1 });

module.exports = mongoose.model("Topper", topperSchema);
