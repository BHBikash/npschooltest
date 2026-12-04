const mongoose = require("mongoose");

const alumniSchema = new mongoose.Schema(
  {
    name: {
      en: { type: String, required: true },
      bn: { type: String, default: "" }
    }, // MANUAL — never auto-translated
    story: {
      en: { type: String, default: "" },
      bn: { type: String, default: "" },
      translationStatus: { type: String, enum: ["manual", "auto-draft", "admin-reviewed"], default: "manual" }
    },
    currentPosition: {
      en: { type: String, default: "" },
      bn: { type: String, default: "" },
      translationStatus: { type: String, enum: ["manual", "auto-draft", "admin-reviewed"], default: "manual" }
    },
    batchYear: { type: String, required: true },
    photo: { type: String, default: "" }
  },
  { timestamps: true }
);

// Speeds up the lists that are sorted or filtered this way
alumniSchema.index({ batchYear: -1 });

module.exports = mongoose.model("Alumni", alumniSchema);
