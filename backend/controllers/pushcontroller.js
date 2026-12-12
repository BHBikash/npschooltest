const asyncHandler = require("express-async-handler");
const PushSubscription = require("../models/pushsubscription");

// The keys a browser sends are web-safe base64 text
const KEY_PATTERN = /^[A-Za-z0-9_-]+={0,2}$/;

// GET /api/push/public-key — public. The website needs this to ask the browser for a subscription.
// Empty means notice alerts are not set up on this server.
const getPublicKey = (req, res) => {
  res.json({ publicKey: process.env.VAPID_PUBLIC_KEY || "" });
};

// POST /api/push/subscribe — public. Saves (or updates) one device's subscription.
const subscribe = asyncHandler(async (req, res) => {
  const { subscription, language } = req.body || {};
  const endpoint = subscription && subscription.endpoint;
  const p256dh = subscription && subscription.keys && subscription.keys.p256dh;
  const auth = subscription && subscription.keys && subscription.keys.auth;

  const valid =
    typeof endpoint === "string" &&
    endpoint.length <= 2000 &&
    endpoint.startsWith("https://") &&
    typeof p256dh === "string" &&
    p256dh.length <= 200 &&
    KEY_PATTERN.test(p256dh) &&
    typeof auth === "string" &&
    auth.length <= 100 &&
    KEY_PATTERN.test(auth);

  if (!valid) {
    res.status(400);
    throw new Error("That is not a valid notification subscription");
  }

  await PushSubscription.findOneAndUpdate(
    { endpoint },
    { endpoint, keys: { p256dh, auth }, language: language === "bn" ? "bn" : "en" },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  res.status(201).json({ message: "Subscribed" });
});

// POST /api/push/unsubscribe — public. Forgets one device.
const unsubscribe = asyncHandler(async (req, res) => {
  const endpoint = req.body && req.body.endpoint;
  if (typeof endpoint === "string" && endpoint) {
    await PushSubscription.deleteOne({ endpoint });
  }
  res.json({ message: "Unsubscribed" });
});

// GET /api/push/count — admin only. How many devices have alerts turned on.
const countSubscribers = asyncHandler(async (req, res) => {
  res.json({ count: await PushSubscription.countDocuments() });
});

module.exports = { getPublicKey, subscribe, unsubscribe, countSubscribers };
