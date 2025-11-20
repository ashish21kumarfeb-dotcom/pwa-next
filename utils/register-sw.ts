export async function registerSW() {
  if ("serviceWorker" in navigator) {
    // Register the generated service worker
    return navigator.serviceWorker.register("/sw.js");
  }
  return null;
}
