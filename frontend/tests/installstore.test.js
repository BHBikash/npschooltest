import test from "node:test";
import assert from "node:assert/strict";
import { createInstallStore, isInstalledApp, isAppleMobile } from "../src/utils/installstore.js";

// A pretend browser window that lets the test fire events by hand
const fakeWindow = () => {
  const handlers = {};
  return {
    addEventListener: (name, handler) => {
      handlers[name] = handler;
    },
    fire: (name, event) => handlers[name](event)
  };
};

const fakeOffer = (outcome = "accepted") => {
  const offer = {
    prevented: false,
    prompted: 0,
    preventDefault() {
      this.prevented = true;
    },
    prompt() {
      this.prompted += 1;
    },
    userChoice: Promise.resolve({ outcome })
  };
  return offer;
};

test("holds on to the browser's offer and stops the browser's own pop-up", () => {
  const win = fakeWindow();
  const store = createInstallStore(win);
  assert.equal(store.hasOffer(), false);

  const offer = fakeOffer();
  win.fire("beforeinstallprompt", offer);
  assert.equal(offer.prevented, true);
  assert.equal(store.hasOffer(), true);
});

test("tapping install shows the browser's question once and reports the answer", async () => {
  const win = fakeWindow();
  const store = createInstallStore(win);
  const offer = fakeOffer("accepted");
  win.fire("beforeinstallprompt", offer);

  assert.equal(await store.install(), "accepted");
  assert.equal(offer.prompted, 1);
  assert.equal(store.hasOffer(), false); // used up
  assert.equal(await store.install(), null); // nothing left to show
  assert.equal(offer.prompted, 1);
});

test("a declined offer is reported as dismissed", async () => {
  const win = fakeWindow();
  const store = createInstallStore(win);
  win.fire("beforeinstallprompt", fakeOffer("dismissed"));
  assert.equal(await store.install(), "dismissed");
});

test("installing from the browser menu removes the offer", () => {
  const win = fakeWindow();
  const store = createInstallStore(win);
  win.fire("beforeinstallprompt", fakeOffer());
  win.fire("appinstalled");
  assert.equal(store.hasOffer(), false);
});

test("listeners hear about every change, and can stop listening", () => {
  const win = fakeWindow();
  const store = createInstallStore(win);
  let calls = 0;
  const stop = store.subscribe(() => {
    calls += 1;
  });
  win.fire("beforeinstallprompt", fakeOffer());
  win.fire("appinstalled");
  assert.equal(calls, 2);
  stop();
  win.fire("beforeinstallprompt", fakeOffer());
  assert.equal(calls, 2);
});

test("recognises an app that is already installed", () => {
  assert.equal(isInstalledApp({ matchMedia: () => ({ matches: true }), navigator: {} }), true);
  assert.equal(isInstalledApp({ matchMedia: () => ({ matches: false }), navigator: { standalone: true } }), true); // iPhone
  assert.equal(isInstalledApp({ matchMedia: () => ({ matches: false }), navigator: {} }), false);
});

test("recognises iPhones and iPads, including iPads that pretend to be Macs", () => {
  assert.equal(isAppleMobile({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)" }), true);
  assert.equal(isAppleMobile({ userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X)", platform: "MacIntel", maxTouchPoints: 5 }), true);
  assert.equal(isAppleMobile({ userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X)", platform: "MacIntel", maxTouchPoints: 0 }), false);
  assert.equal(isAppleMobile({ userAgent: "Mozilla/5.0 (Linux; Android 14)" }), false);
});
