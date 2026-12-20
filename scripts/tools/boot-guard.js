/* Boot guard (boot-guard.js). Loaded FIRST in game.html. If the game has not finished starting after a while, it shows a small
 * recovery panel instead of leaving the player staring at the placeholder screen: it lists the real errors, and offers
 * Reload, Keep waiting and "Clear cache and reload" (game files and the service worker only: saves are NOT touched).
 * The end of scripts/core/32-spirits-and-mind-body.js sets window.__flBooted = true when the start-up finished.
 * The clock only counts while the tab is visible, so loading in a background tab never shows the panel. */
(() => {
  "use strict";
  if (window.FL_BOOTGUARD) return;
  const WAIT_MS = 15000;
  const errors = [];
  const note = (msg, src) => {
    const t = String(msg || "").slice(0, 300) + (src ? ` (${String(src).split("/").slice(-2).join("/")})` : "");
    if (t && !errors.includes(t) && errors.length < 8) errors.push(t);
  };
  window.addEventListener("error", (e) => {
    if (e && e.target && e.target !== window && (e.target.src || e.target.href)) return note("Could not load " + (e.target.src || e.target.href));
    note(e && e.message, e && e.filename);
  }, true);
  window.addEventListener("unhandledrejection", (e) => note("Promise: " + (e && e.reason && (e.reason.message || e.reason))));

  let panel = null, dismissed = false;
  const booted = () => !!window.__flBooted;
  function clearCache() {
    const done = () => location.reload();
    const regs = navigator.serviceWorker && navigator.serviceWorker.getRegistrations ? navigator.serviceWorker.getRegistrations() : Promise.resolve([]);
    regs
      .then((rs) => Promise.all(rs.map((r) => r.unregister())))
      .catch(() => {})
      .then(() => (window.caches && caches.keys ? caches.keys().then((ks) => Promise.all(ks.map((k) => caches.delete(k)))) : null))
      .catch(() => {})
      .then(done, done);
  }
  function show() {
    if (panel || dismissed || booted() || !document.body) return;
    panel = document.createElement("div");
    panel.id = "flBootGuard";
    panel.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:2147483647;background:#1b1e26;color:#fff;padding:14px 14px 18px;font:14px/1.4 system-ui,sans-serif;box-shadow:0 -6px 24px rgba(0,0,0,.5);max-height:70vh;overflow:auto";
    const btn = (label, fn, bg) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = label;
      b.style.cssText = `display:block;width:100%;margin:8px 0 0;padding:12px;border:0;border-radius:10px;background:${bg || "#2a2f3b"};color:#fff;font:700 14px system-ui,sans-serif`;
      b.addEventListener("click", fn);
      return b;
    };
    const title = document.createElement("div");
    title.style.cssText = "font-weight:800;font-size:16px;margin-bottom:6px";
    title.textContent = "NaBlooLife is taking too long to start";
    const msg = document.createElement("div");
    msg.style.cssText = "opacity:.8;font-size:13px";
    msg.textContent = errors.length
      ? "Something went wrong while loading. This is what the game reported:"
      : "Nothing has failed yet, so it may just be a slow connection. You can keep waiting, or try the options below.";
    panel.append(title, msg);
    if (errors.length) {
      const pre = document.createElement("pre");
      pre.style.cssText = "white-space:pre-wrap;word-break:break-word;background:#12141a;border-radius:8px;padding:8px;margin:8px 0 0;font:11px/1.4 monospace;max-height:26vh;overflow:auto";
      pre.textContent = errors.join("\n");
      panel.appendChild(pre);
    }
    panel.append(
      btn("Reload", () => location.reload(), "#2e7d46"),
      btn("Clear cache and reload (your saves are kept)", clearCache),
      btn("Keep waiting", () => { dismissed = true; hide(); }),
    );
    document.body.appendChild(panel);
  }
  const hide = () => { if (panel && panel.parentNode) panel.parentNode.removeChild(panel); panel = null; };
  let timer = null, hiddenMs = 0, lastTick = performance.now();
  const onVis = () => { lastTick = performance.now(); if (panel && !document.hidden) hide(); };
  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
    document.removeEventListener && document.removeEventListener("visibilitychange", onVis);
    hide();
  }
  function check() {
    const now = performance.now();
    if (document.hidden) hiddenMs += now - lastTick;
    lastTick = now;
    if (booted()) return stop();
    if (!document.hidden && now - hiddenMs >= WAIT_MS) show();
  }
  timer = setInterval(check, 1000);
  document.addEventListener && document.addEventListener("visibilitychange", onVis);
  window.FL_BOOTGUARD = { errors, check, _show: show, _hide: hide };
})();
