const mongoose = require("mongoose");
const { USER_ROLES } = require("../config/constants");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true }, // hashed via bcrypt
    role: { type: String, enum: USER_ROLES, default: "student" }
    // Phase 2: extend with student/teacher/staff-specific profile fields
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
