// Registers the service worker so the game can be installed as an app.
// The path is relative to <base href="unsorted/">, so it points at the sw.js next to game.html.
// ?local=1 = the Android app serves its own downloaded copy from the device: no service worker needed.
const FL_LOCAL_APP = /[?&]local=1(?:&|$)/.test(location.search);
if (!FL_LOCAL_APP && "serviceWorker" in navigator && window.isSecureContext && !window.Capacitor?.isNativePlatform?.()) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("../sw.js").catch((e) => console.warn("app install setup failed:", e));
  });
}
