// Service worker: the small helper the browser keeps running in the background.
// Its only jobs are to show a notification when the school sends one, and to open the website when it is tapped.
// It does not store any pages, so the website is always loaded fresh from the internet.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

// A notice alert arrived from the server
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (err) {
    data = { title: event.data ? event.data.text() : "" };
  }

  const title = data.title || "New Protissruti School";
  const options = {
    body: data.body || "",
    icon: "/icon-192.png",
    badge: "/badge-96.png",
    tag: data.tag, // a notification with the same tag replaces the older one instead of piling up
    lang: data.lang,
    data: { url: data.url || "/notices" }
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// Someone tapped the notification: open the website (reusing a window that is already open)
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || "/", self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      const open = windows.find((client) => client.url.startsWith(self.location.origin) && "focus" in client);
      if (open) {
        return (open.navigate ? open.navigate(target) : Promise.resolve(open)).then((client) => (client || open).focus());
      }
      return self.clients.openWindow(target);
    })
  );
});
