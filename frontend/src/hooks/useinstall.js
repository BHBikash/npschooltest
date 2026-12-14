import { useCallback, useSyncExternalStore } from "react";
import { createInstallStore, isAppleMobile, isInstalledApp } from "../utils/installstore";

// One store for the whole page, created as soon as this file loads so the browser's offer is not missed
const store = typeof window !== "undefined" ? createInstallStore(window) : null;
const noSubscription = () => () => {};

// Everything the "Install app" button needs to know
export const useInstall = () => {
  const hasOffer = useSyncExternalStore(
    store ? store.subscribe : noSubscription,
    () => (store ? store.hasOffer() : false),
    () => false
  );

  const installed = typeof window !== "undefined" && isInstalledApp(window);
  const apple = typeof navigator !== "undefined" && isAppleMobile(navigator);

  const install = useCallback(() => (store ? store.install() : Promise.resolve(null)), []);

  return {
    visible: !installed && (hasOffer || apple), // nothing to offer on browsers with no install support, or once installed
    canPrompt: hasOffer, // false on iPhone: show the steps instead
    install
  };
};
