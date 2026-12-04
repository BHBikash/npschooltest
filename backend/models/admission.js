const mongoose = require("mongoose");
const { LANGUAGES } = require("../config/constants");

const admissionSchema = new mongoose.Schema(
  {
    // Filled in by the applicant on the public form
    applicantName: { type: String, required: true },
    gradeAppliedFor: { type: String, required: true }, // e.g. "Class Three"
    guardianName: { type: String, required: true },
    contact: { type: String, required: true },
    submittedBy: { type: String, default: "" }, // optional: someone filling the form on the student's behalf
    address: { type: String, default: "" }, // no longer asked on the form; kept for older applications
    language: { type: String, enum: LANGUAGES, default: "en" }, // language the form was filled in
    submittedAt: { type: Date, default: Date.now },

    // Follow-up, filled in by admins
    contacted: { type: Boolean, default: false },
    contactedAt: { type: Date, default: null },
    contactedBy: { type: String, default: "" },
    visitDate: { type: Date, default: null }, // date the guardian said they'd visit
    remarks: { type: String, default: "" }
  },
  { timestamps: true }
);

// Speeds up the lists that are sorted or filtered this way
admissionSchema.index({ submittedAt: -1 });

module.exports = mongoose.model("Admission", admissionSchema);
