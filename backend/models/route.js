const mongoose = require("mongoose");

const routeSchema = new mongoose.Schema(
  {
    routeName: {
      en: { type: String, required: true },
      bn: { type: String, default: "" }
    }, // MANUAL — short, low volume
    vehicleNumber: { type: String, required: true },
    timing: { type: String, required: true }, // e.g. "7:00 AM - 7:30 AM"
    stops: [
      {
        en: { type: String, required: true },
        bn: { type: String, default: "" }
      }
    ],
    assignedStaff: {
      name: { type: String, required: true },
      contact: { type: String, default: "" }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Route", routeSchema);
