// Silent auto-update for the downloaded game (iOS app only).
// It runs inside the game page: checks the version marker on the site, downloads the new game zip
// in the background and marks it for the next launch. No popup, no reload, nothing for the user to do.
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var U =
    (C.Plugins && C.Plugins.CapacitorUpdater) ||
    (window.capacitorCapacitorUpdater && window.capacitorCapacitorUpdater.CapacitorUpdater) ||
    null;
  if (!U) return;

  // published by the "Offline bundle" workflow on every push to main (raw.githubusercontent sends CORS *)
  var META =
    "https://raw.githubusercontent.com/LordCrazyerOfLife/NaBlooLife-Overhaul/main/offline/update.json";
  var FIRST_DELAY = 12000; // let the game start first

  function log(msg) {
    try {
      console.log("[auto-update] " + msg);
    } catch (e) {}
  }

  async function meta() {
    var res = await fetch(META + "?t=" + Date.now(), { cache: "no-store" });
    if (!res.ok) throw new Error("marker " + res.status);
    var d = await res.json();
    if (!d || !d.version || !d.url) throw new Error("marker without version/url");
    return d;
  }

  async function check() {
    if (!navigator.onLine) return;
    var info = await meta();
    // current() answers { bundle, native }; older builds answer the bundle itself
    var res = await U.current();
    var current = res && (res.bundle || res);
    if (current && String(current.version) === String(info.version)) return;

    var next = null;
    try {
      next = await U.next();
    } catch (e) {}
    if (next && next.version === info.version) return; // already downloaded, waits for a restart

    log("downloading " + info.version);
    var bundle = await U.download({ url: info.url, version: info.version });
    // next() = use it on the next launch. No reload now, so the game is never interrupted.
    await U.next({ id: bundle.id });
    log("ready on the next launch: " + bundle.version);
  }

  function later() {
    setTimeout(function () {
      check().catch(function (e) {
        log("skipped: " + ((e && e.message) || e));
      });
    }, FIRST_DELAY);
  }

  if (document.readyState === "complete") later();
  else window.addEventListener("load", later, { once: true });
})();
