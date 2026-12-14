// Remembers the browser's "install this app" offer, so a button can use it later.
// Chrome, Edge and similar browsers hand the page this offer once (the `beforeinstallprompt` event), usually soon
// after it loads, and it can only be used once. This keeps hold of it until someone taps the button.
export const createInstallStore = (win) => {
  let offer = null;
  const listeners = new Set();
  const changed = () => listeners.forEach((listener) => listener());

  win.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault(); // stop the browser's own small pop-up; our button shows it instead
    offer = event;
    changed();
  });

  win.addEventListener("appinstalled", () => {
    offer = null;
    changed();
  });

  return {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    hasOffer: () => offer !== null,

    // Shows the browser's install question. Returns "accepted", "dismissed", or null if there was no offer.
    install: async () => {
      if (!offer) return null;
      const current = offer;
      offer = null; // an offer can only be used once
      changed();
      current.prompt();
      const choice = await current.userChoice;
      return choice ? choice.outcome : null;
    }
  };
};

// Already running as an installed app (so there is nothing left to install)?
export const isInstalledApp = (win) =>
  Boolean((win.matchMedia && win.matchMedia("(display-mode: standalone)").matches) || (win.navigator && win.navigator.standalone === true));

// iPhones and iPads never give the page an install offer; installing is done by hand from the Share menu
export const isAppleMobile = (nav) => {
  if (!nav) return false;
  const iPadAsMac = nav.platform === "MacIntel" && nav.maxTouchPoints > 1; // newer iPads call themselves Macs
  return /iPhone|iPad|iPod/i.test(nav.userAgent || "") || iPadAsMac;
};
