const mongoose = require("mongoose");

const calendarEntrySchema = new mongoose.Schema(
  {
    title: {
      en: { type: String, required: true },
      bn: { type: String, default: "" },
      translationStatus: { type: String, enum: ["manual", "auto-draft", "admin-reviewed"], default: "manual" }
    },
    dateFrom: { type: Date, required: true },
    dateTo: { type: Date, default: null }, // empty = a single day
    type: { type: String, enum: ["holiday", "exam", "event", "other"], default: "other" },
    // "all" = shown on every stage's calendar
    stage: { type: String, enum: ["all", "kindergarten", "primary", "high-school"], default: "all" }
  },
  { timestamps: true }
);

// Speeds up the lists that are sorted or filtered this way
calendarEntrySchema.index({ dateFrom: 1 });

module.exports = mongoose.model("CalendarEntry", calendarEntrySchema);
