// Service worker: the small helper the browser keeps running in the background.
// Its jobs are to show a notification when the school sends one, to open the website when it is tapped, and to show a
// short "no connection" page if the internet is down. It does not store any pages, so the website is always loaded
// fresh from the internet.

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

// Page loads go straight to the internet as usual. Only if that fails (no connection) is a short message shown.
// (Chrome also only offers its "install app" question to sites whose helper handles page loads like this.)
const OFFLINE_PAGE = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>New Protissruti School</title>
<style>body{font-family:system-ui,sans-serif;background:#FAF6F1;color:#3A2A1E;display:flex;min-height:100vh;align-items:center;justify-content:center;margin:0;padding:24px;text-align:center}
h1{color:#6B4423;font-size:1.4rem}p{max-width:22rem;line-height:1.5}</style></head>
<body><div><h1>No internet connection</h1><p>Please check your connection and try again.</p>
<h1>ইন্টারনেট সংযোগ নেই</h1><p>অনুগ্রহ করে আপনার সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।</p></div></body></html>`;

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return; // images, scripts and data are not touched at all
  event.respondWith(
    fetch(event.request).catch(
      () => new Response(OFFLINE_PAGE, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } })
    )
  );
});
