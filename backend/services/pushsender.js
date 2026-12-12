const webpush = require("web-push");
const PushSubscription = require("../models/pushsubscription");

const BATCH_SIZE = 50; // how many devices are messaged at the same time
const ONE_DAY = 60 * 60 * 24; // a device that is switched off gets the alert for up to a day after

let ready = null; // null = not checked yet

// Sets up the sending keys from backend/.env the first time they are needed
const configure = () => {
  if (ready !== null) return ready;

  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
    console.warn("Notice alerts are off: VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY are not set in backend/.env");
    ready = false;
    return ready;
  }

  webpush.setVapidDetails(VAPID_SUBJECT || "mailto:admin@example.com", VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
  ready = true;
  return ready;
};

const FALLBACK_BODY = {
  en: "A new notice has been published.",
  bn: "নতুন নোটিশ প্রকাশিত হয়েছে।"
};

// The text in the visitor's language, or whichever language was filled in
const pick = (field, language) => (field && (field[language] || field.en || field.bn)) || "";

const preview = (text, max = 120) => {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
};

// What the notification says, in one subscriber's language
const buildPayload = (notice, language) => ({
  title: pick(notice.title, language),
  body: preview(pick(notice.description, language)) || FALLBACK_BODY[language] || FALLBACK_BODY.en,
  url: "/notices",
  tag: `notice-${notice._id}`,
  lang: language
});

// Sends a notification about a new notice to every subscribed device.
// Devices that no longer exist (uninstalled, permission removed) are forgotten.
const notifyNoticeSubscribers = async (notice) => {
  if (!configure()) return { sent: 0, removed: 0, failed: 0, skipped: true };

  const subscriptions = await PushSubscription.find({}).lean();
  let sent = 0;
  let failed = 0;
  const gone = [];

  for (let i = 0; i < subscriptions.length; i += BATCH_SIZE) {
    const batch = subscriptions.slice(i, i + BATCH_SIZE);
    const results = await Promise.allSettled(
      batch.map((sub) =>
        webpush.sendNotification(
          { endpoint: sub.endpoint, keys: sub.keys },
          JSON.stringify(buildPayload(notice, sub.language)),
          { TTL: ONE_DAY }
        )
      )
    );

    results.forEach((result, index) => {
      if (result.status === "fulfilled") sent += 1;
      else if ([404, 410].includes(result.reason && result.reason.statusCode)) gone.push(batch[index].endpoint);
      else failed += 1;
    });
  }

  if (gone.length) await PushSubscription.deleteMany({ endpoint: { $in: gone } });

  console.log(`Notice alert: sent to ${sent} device(s), ${gone.length} expired removed, ${failed} failed.`);
  return { sent, removed: gone.length, failed };
};

module.exports = { notifyNoticeSubscribers, buildPayload };
