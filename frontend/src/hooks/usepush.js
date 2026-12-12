import { useCallback, useEffect, useState } from "react";
import api from "../services/api";
import { useLanguage } from "../context/languagecontext";

// Notice alerts: lets a visitor turn push notifications on or off for this phone or computer.
// Browsers only allow this after the visitor taps a button and says Allow, so alerts can never be forced on anyone.

const messages = {
  en: {
    on: "Notice alerts are on.",
    off: "Notice alerts are off.",
    blocked: "Notifications are blocked. Allow them in your browser's settings, then try again.",
    failed: "Could not change notice alerts. Please try again."
  },
  bn: {
    on: "নোটিশের অ্যালার্ট চালু হয়েছে।",
    off: "নোটিশের অ্যালার্ট বন্ধ হয়েছে।",
    blocked: "নোটিফিকেশন বন্ধ করা আছে। ব্রাউজারের সেটিংস থেকে অনুমতি দিয়ে আবার চেষ্টা করুন।",
    failed: "পরিবর্তন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
  }
};

const isSupported = () =>
  typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

// The browser wants the server's public key in a particular binary form
const urlBase64ToUint8Array = (base64) => {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
};

export const usePush = () => {
  const { lang } = useLanguage();
  const [publicKey, setPublicKey] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  // Is this device able to receive alerts, and has the server been set up for them?
  useEffect(() => {
    if (!isSupported()) return undefined;
    let cancelled = false;

    (async () => {
      try {
        const { data } = await api.get("/push/public-key");
        if (!data.publicKey) return; // the server has no keys, so there is nothing to offer

        const registration = await navigator.serviceWorker.register("/sw.js");
        await navigator.serviceWorker.ready;
        const existing = await registration.pushManager.getSubscription();
        if (cancelled) return;

        setPublicKey(data.publicKey);
        setSubscribed(Boolean(existing) && Notification.permission === "granted");
      } catch (err) {
        // leave the bell hidden
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Keep the server's copy up to date: the language to write alerts in, and the record itself
  // (this also restores it if the server ever lost it)
  useEffect(() => {
    if (!subscribed) return;
    navigator.serviceWorker.ready
      .then((registration) => registration.pushManager.getSubscription())
      .then((subscription) => subscription && api.post("/push/subscribe", { subscription: subscription.toJSON(), language: lang }))
      .catch(() => {});
  }, [subscribed, lang]);

  // Messages fade away by themselves
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(""), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  const toggle = useCallback(async () => {
    if (busy) return;
    const text = messages[lang] || messages.en;
    setBusy(true);
    setMessage("");

    try {
      const registration = await navigator.serviceWorker.ready;
      const existing = await registration.pushManager.getSubscription();

      if (subscribed && existing) {
        await api.post("/push/unsubscribe", { endpoint: existing.endpoint }).catch(() => {});
        await existing.unsubscribe();
        setSubscribed(false);
        setMessage(text.off);
      } else {
        const permission = await Notification.requestPermission();
        if (permission !== "granted") {
          setMessage(text.blocked);
          return;
        }
        const subscription =
          existing ||
          (await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(publicKey)
          }));
        await api.post("/push/subscribe", { subscription: subscription.toJSON(), language: lang });
        setSubscribed(true);
        setMessage(text.on);
      }
    } catch (err) {
      setMessage(text.failed);
    } finally {
      setBusy(false);
    }
  }, [busy, lang, publicKey, subscribed]);

  return { available: Boolean(publicKey), subscribed, busy, message, toggle };
};
