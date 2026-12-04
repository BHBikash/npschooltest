const mongoose = require("mongoose");

const bilingualField = { en: { type: String, required: true }, bn: { type: String, default: "" } };

const staffSchema = new mongoose.Schema(
  {
    serial: { type: Number, default: 0 }, // admin-controlled manual ordering within a category
    name: bilingualField, // MANUAL — never auto-translated
    designation: {
      en: { type: String, required: true }, // from fixed dropdown, or free-typed via "Other"
      bn: { type: String, required: true }
    },
    category: {
      type: String,
      enum: ["administration", "class-head", "teacher", "staff", "driver"],
      required: true
    },
    subject: {
      en: { type: String, default: "" },
      bn: { type: String, default: "" }
    }, // MANUAL — renamed from "department", fully optional (not every role has one)
    photo: { type: String, default: "" },
    contact: { type: String, default: "" },
    bio: {
      en: { type: String, default: "" },
      bn: { type: String, default: "" },
      translationStatus: { type: String, enum: ["manual", "auto-draft", "admin-reviewed"], default: "manual" }
    }
  },
  { timestamps: true }
);

// Speeds up the lists that are sorted or filtered this way
staffSchema.index({ category: 1, serial: 1 });

module.exports = mongoose.model("Staff", staffSchema);