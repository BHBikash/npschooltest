const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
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
    date: { type: Date, required: true },
    category: {
      en: { type: String, default: "" }, // free bilingual text, not a dropdown
      bn: { type: String, default: "" },
      translationStatus: { type: String, enum: ["manual", "auto-draft", "admin-reviewed"], default: "manual" }
    }
  },
  { timestamps: true }
);

// Speeds up the lists that are sorted or filtered this way
eventSchema.index({ date: 1 });

module.exports = mongoose.model("Event", eventSchema);
