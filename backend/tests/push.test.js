const test = require("node:test");
const assert = require("node:assert/strict");
const { replaceModule, replacePackage, call } = require("./helpers");

// ---- stand-ins: an in-memory list of subscriptions, and a pretend push service ----
let stored = [];
replaceModule("../models/pushsubscription", {
  findOneAndUpdate: async ({ endpoint }, data) => {
    const existing = stored.find((s) => s.endpoint === endpoint);
    if (existing) Object.assign(existing, data);
    else stored.push({ ...data });
  },
  deleteOne: async ({ endpoint }) => {
    stored = stored.filter((s) => s.endpoint !== endpoint);
  },
  deleteMany: async ({ endpoint }) => {
    stored = stored.filter((s) => !endpoint.$in.includes(s.endpoint));
  },
  countDocuments: async () => stored.length,
  find: () => ({ lean: async () => stored.map((s) => ({ ...s })) })
});

const sent = []; // what was "delivered"
replacePackage("web-push", {
  setVapidDetails() {},
  sendNotification: async (subscription, payload) => {
    if (subscription.endpoint.includes("gone")) throw Object.assign(new Error("gone"), { statusCode: 410 });
    if (subscription.endpoint.includes("broken")) throw Object.assign(new Error("server error"), { statusCode: 500 });
    sent.push({ endpoint: subscription.endpoint, payload: JSON.parse(payload) });
  }
});

const { subscribe, unsubscribe, countSubscribers, getPublicKey } = require("../controllers/pushcontroller");

const goodSubscription = (name = "a") => ({
  endpoint: `https://push.example.com/send/${name}`,
  keys: { p256dh: "BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA_0QTpQtUbVlUls0VJXg7A8u-Ts1XbjhazAkj7I99e8QcYP7DkM", auth: "tBHItJI5svbpez7KI4CCXg" }
});

test.beforeEach(() => {
  stored = [];
  sent.length = 0;
});

// ---------------------------------------------------------------- subscribing
test("saves a valid subscription and remembers the language", async () => {
  const { res, error } = await call(subscribe, { subscription: goodSubscription(), language: "bn" });
  assert.equal(error, null);
  assert.equal(res.statusCode, 201);
  assert.equal(stored.length, 1);
  assert.equal(stored[0].language, "bn");
});

test("subscribing again from the same device updates it instead of adding a second one", async () => {
  await call(subscribe, { subscription: goodSubscription("x"), language: "en" });
  await call(subscribe, { subscription: goodSubscription("x"), language: "bn" });
  assert.equal(stored.length, 1);
  assert.equal(stored[0].language, "bn");
});

test("rejects subscriptions that are not valid", async () => {
  const bad = [
    {},
    { subscription: { endpoint: "http://push.example.com/x", keys: goodSubscription().keys } }, // not https
    { subscription: { endpoint: "https://push.example.com/x" } }, // no keys
    { subscription: { endpoint: "https://push.example.com/x", keys: { p256dh: "bad key!", auth: "abc" } } },
    { subscription: { endpoint: { $ne: "" }, keys: goodSubscription().keys } } // not text
  ];
  for (const body of bad) {
    const { res } = await call(subscribe, body);
    assert.equal(res.statusCode, 400);
  }
  assert.equal(stored.length, 0);
});

test("an unknown language is saved as English", async () => {
  await call(subscribe, { subscription: goodSubscription(), language: "fr" });
  assert.equal(stored[0].language, "en");
});

// ------------------------------------------------------------- unsubscribing
test("unsubscribing removes only that device", async () => {
  await call(subscribe, { subscription: goodSubscription("one") });
  await call(subscribe, { subscription: goodSubscription("two") });
  await call(unsubscribe, { endpoint: goodSubscription("one").endpoint });
  assert.equal(stored.length, 1);
  assert.equal(stored[0].endpoint, goodSubscription("two").endpoint);
});

test("unsubscribing with something that is not text does nothing", async () => {
  await call(subscribe, { subscription: goodSubscription() });
  const { res } = await call(unsubscribe, { endpoint: { $ne: "" } });
  assert.equal(res.statusCode, 200);
  assert.equal(stored.length, 1);
});

test("the admin count and the public key", async () => {
  await call(subscribe, { subscription: goodSubscription("a") });
  await call(subscribe, { subscription: goodSubscription("b") });
  assert.equal((await call(countSubscribers)).res.body.count, 2);
  process.env.VAPID_PUBLIC_KEY = "public-key-123";
  assert.equal((await call(getPublicKey)).res.body.publicKey, "public-key-123");
});

// ------------------------------------------------------------------ sending
const loadSender = (keysSet) => {
  const id = require.resolve("../services/pushsender");
  delete require.cache[id];
  if (keysSet) {
    process.env.VAPID_PUBLIC_KEY = "pub";
    process.env.VAPID_PRIVATE_KEY = "priv";
  } else {
    delete process.env.VAPID_PUBLIC_KEY;
    delete process.env.VAPID_PRIVATE_KEY;
  }
  return require("../services/pushsender");
};

const notice = {
  _id: "n1",
  title: { en: "Winter Vacation", bn: "শীতকালীন ছুটি" },
  description: { en: "The school will be closed from 20 December.", bn: "" }
};

test("each device gets the alert in its own language", async () => {
  const { notifyNoticeSubscribers } = loadSender(true);
  await call(subscribe, { subscription: goodSubscription("english"), language: "en" });
  await call(subscribe, { subscription: goodSubscription("bengali"), language: "bn" });

  const result = await notifyNoticeSubscribers(notice);
  assert.equal(result.sent, 2);

  const en = sent.find((s) => s.endpoint.endsWith("english")).payload;
  const bn = sent.find((s) => s.endpoint.endsWith("bengali")).payload;
  assert.equal(en.title, "Winter Vacation");
  assert.equal(en.body, "The school will be closed from 20 December.");
  assert.equal(bn.title, "শীতকালীন ছুটি");
  assert.equal(bn.body, "The school will be closed from 20 December."); // no Bengali text, so the website's usual fallback
  assert.equal(bn.url, "/notices");
  assert.equal(bn.tag, "notice-n1");
});

test("a notice with no description gets a standard line in the device's language", async () => {
  const { buildPayload } = loadSender(true);
  const bare = { _id: "n3", title: { en: "Holiday", bn: "ছুটি" }, description: { en: "", bn: "" } };
  assert.equal(buildPayload(bare, "bn").body, "নতুন নোটিশ প্রকাশিত হয়েছে।");
  assert.equal(buildPayload(bare, "en").body, "A new notice has been published.");
});

test("long descriptions are shortened for the notification", async () => {
  const { buildPayload } = loadSender(true);
  const payload = buildPayload({ _id: "n2", title: { en: "T" }, description: { en: "word ".repeat(100) } }, "en");
  assert.ok(payload.body.length <= 120);
  assert.ok(payload.body.endsWith("…"));
});

test("devices that no longer exist are forgotten, other failures are only counted", async () => {
  const { notifyNoticeSubscribers } = loadSender(true);
  await call(subscribe, { subscription: goodSubscription("fine") });
  await call(subscribe, { subscription: goodSubscription("gone") });
  await call(subscribe, { subscription: goodSubscription("broken") });

  const result = await notifyNoticeSubscribers(notice);
  assert.deepEqual(result, { sent: 1, removed: 1, failed: 1 });
  assert.deepEqual(stored.map((s) => s.endpoint.split("/").pop()).sort(), ["broken", "fine"]);
});

test("nothing is sent, and nothing breaks, when the keys are not set up", async () => {
  const { notifyNoticeSubscribers } = loadSender(false);
  await call(subscribe, { subscription: goodSubscription() });
  const original = console.warn;
  console.warn = () => {};
  const result = await notifyNoticeSubscribers(notice);
  console.warn = original;
  assert.equal(result.skipped, true);
  assert.equal(sent.length, 0);
});
