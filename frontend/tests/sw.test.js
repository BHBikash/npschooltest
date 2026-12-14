import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

// Runs public/sw.js (the notification helper) against a pretend browser and checks what it does.
const code = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "../public/sw.js"), "utf8");

const load = ({ windows = [], fetchImpl = async () => new Response("page") } = {}) => {
  const handlers = {};
  const shown = [];
  const opened = [];
  const self = {
    location: { origin: "https://npschool.edu.bd" },
    addEventListener: (name, handler) => {
      handlers[name] = handler;
    },
    skipWaiting: () => {},
    registration: {
      showNotification: async (title, options) => {
        shown.push({ title, options });
      }
    },
    clients: {
      claim: async () => {},
      matchAll: async () => windows,
      openWindow: async (url) => {
        opened.push(url);
      }
    }
  };
  vm.runInNewContext(code, { self, URL, fetch: fetchImpl, Response });
  return { handlers, shown, opened };
};

const runPush = async (handlers, data) => {
  const waits = [];
  handlers.push({ data, waitUntil: (promise) => waits.push(promise) });
  await Promise.all(waits);
};

const runClick = async (handlers, url) => {
  const waits = [];
  const notification = { closed: false, close() { this.closed = true; }, data: url === undefined ? undefined : { url } };
  handlers.notificationclick({ notification, waitUntil: (promise) => waits.push(promise) });
  await Promise.all(waits);
  return notification;
};

test("shows a notification with the title, text, icons and a tag", async () => {
  const { handlers, shown } = load();
  await runPush(handlers, {
    json: () => ({ title: "Winter Vacation", body: "Closed from 20 December.", url: "/notices", tag: "notice-1", lang: "en" })
  });
  assert.equal(shown.length, 1);
  assert.equal(shown[0].title, "Winter Vacation");
  assert.equal(shown[0].options.body, "Closed from 20 December.");
  assert.equal(shown[0].options.icon, "/icon-192.png");
  assert.equal(shown[0].options.badge, "/badge-96.png");
  assert.equal(shown[0].options.tag, "notice-1");
  assert.equal(shown[0].options.data.url, "/notices");
});

test("still shows something if the message is plain text or empty", async () => {
  const plain = load();
  await runPush(plain.handlers, { json: () => { throw new Error("not json"); }, text: () => "Hello" });
  assert.equal(plain.shown[0].title, "Hello");

  const empty = load();
  await runPush(empty.handlers, undefined);
  assert.equal(empty.shown[0].title, "New Protissruti School");
  assert.equal(empty.shown[0].options.data.url, "/notices");
});

test("tapping the notification opens the notices page when the site is not open", async () => {
  const { handlers, opened } = load({ windows: [] });
  const notification = await runClick(handlers, "/notices");
  assert.equal(notification.closed, true);
  assert.deepEqual(opened, ["https://npschool.edu.bd/notices"]);
});

test("tapping it reuses a window that is already open", async () => {
  const log = [];
  const client = {
    url: "https://npschool.edu.bd/about",
    navigate: async (url) => {
      log.push(`navigate ${url}`);
      return client;
    },
    focus: async () => {
      log.push("focus");
    }
  };
  const { handlers, opened } = load({ windows: [client] });
  await runClick(handlers, "/notices");
  assert.deepEqual(log, ["navigate https://npschool.edu.bd/notices", "focus"]);
  assert.deepEqual(opened, []);
});

test("a window on some other website is never reused", async () => {
  const stranger = { url: "https://example.com/", focus: async () => assert.fail("should not touch it") };
  const { handlers, opened } = load({ windows: [stranger] });
  await runClick(handlers, undefined);
  assert.deepEqual(opened, ["https://npschool.edu.bd/notices".replace("/notices", "/")]);
});

// ---------------------------------------------------------------- page loads
const runFetch = (handlers, mode) => {
  const outcome = { responded: null };
  handlers.fetch({ request: { mode }, respondWith: (promise) => (outcome.responded = promise) });
  return outcome;
};

test("page loads go to the internet as usual", async () => {
  const live = new Response("live page");
  const { handlers } = load({ fetchImpl: async () => live });
  const { responded } = runFetch(handlers, "navigate");
  assert.equal(await responded, live);
});

test("with no internet, a short message is shown in both languages", async () => {
  const { handlers } = load({ fetchImpl: async () => { throw new TypeError("Failed to fetch"); } });
  const response = await runFetch(handlers, "navigate").responded;
  const body = await response.text();
  assert.equal(response.status, 503);
  assert.match(body, /No internet connection/);
  assert.match(body, /ইন্টারনেট সংযোগ নেই/);
});

test("images, scripts and data requests are never touched", () => {
  const { handlers } = load();
  assert.equal(runFetch(handlers, "no-cors").responded, null);
  assert.equal(runFetch(handlers, "cors").responded, null);
});
