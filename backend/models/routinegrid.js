const mongoose = require("mongoose");

// Text that exists in both languages. At least one language is required (checked in the controller);
// the public page falls back to whichever one is filled in.
const bilingual = () => ({
  en: { type: String, default: "" },
  bn: { type: String, default: "" }
});

// One document per stage. `rows` are the classes/sections, `slots` are the period columns,
// and every row's `cells` array lines up with `slots` by position.
const slotSchema = new mongoose.Schema(
  {
    startTime: { type: String, required: true }, // "09:45"
    endTime: { type: String, required: true }, // "10:30"
    isBreak: { type: Boolean, default: false }
  },
  { _id: false }
);

const cellSchema = new mongoose.Schema(
  {
    subject: bilingual(),
    teacher: bilingual()
  },
  { _id: false }
);

const rowSchema = new mongoose.Schema(
  {
    label: bilingual(), // e.g. { bn: "ষষ্ঠ ক্যাডেট ০১", en: "Six Cadet 01" }
    cells: [cellSchema]
  },
  { _id: false }
);

const routineGridSchema = new mongoose.Schema(
  {
    stage: {
      type: String,
      enum: ["kindergarten", "primary", "high-school"],
      required: true,
      unique: true
    },
    slots: [slotSchema],
    rows: [rowSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model("RoutineGrid", routineGridSchema);
