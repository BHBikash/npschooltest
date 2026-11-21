const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    userName: { type: String, required: true },
    role: { type: String, required: true }, // "admin" or "superadmin" at time of action
    action: { type: String, enum: ["create", "update", "delete", "status-update"], required: true },
    module: { type: String, required: true }, // e.g. "Notice", "Topper", "Staff"
    description: { type: String, default: "" } // short human-readable summary
  },
  { timestamps: true }
);

module.exports = mongoose.model("ActivityLog", activityLogSchema);
