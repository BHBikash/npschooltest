const mongoose = require("mongoose");
const { LANGUAGES } = require("../config/constants");

// One record per phone or computer that turned on notice alerts. Nothing personal is stored:
// just the address the browser gave us for sending it a message, and the language to write in.
const pushSubscriptionSchema = new mongoose.Schema(
  {
    endpoint: { type: String, required: true, unique: true },
    keys: {
      p256dh: { type: String, required: true },
      auth: { type: String, required: true }
    },
    language: { type: String, enum: LANGUAGES, default: "en" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("PushSubscription", pushSubscriptionSchema);
