/* Lockdown (lockdown.js). Loaded early in game.html.
 * Blocks the browser context menu and the usual devtools / view-source shortcuts.
 * This stops casual clicks. It cannot stop a determined user: the code still runs on their device. */
(() => {
  "use strict";
  if (window.FL_LOCKDOWN) return;

  const block = (e) => {
    if (!e) return;
    e.preventDefault();
    e.stopPropagation();
    return false;
  };

  // Right click and long press menu.
  document.addEventListener("contextmenu", block, true);
  window.addEventListener("contextmenu", block, true);

  // Do not let images be dragged out of the page.
  document.addEventListener("dragstart", (e) => {
    if (e && e.target && String(e.target.tagName || "").toUpperCase() === "IMG") block(e);
  }, true);

  const devKeys = new Set(["I", "J", "C", "K", "M", "E"]);
  const isDevShortcut = (e) => {
    const k = String(e.key || "").toUpperCase();
    if (k === "F12") return true;
    if (e.shiftKey && k === "F10") return true; // context menu key
    if (e.ctrlKey && e.shiftKey && devKeys.has(k)) return true; // Chrome, Edge, Firefox
    if (e.metaKey && e.altKey && ["I", "C", "U"].includes(k)) return true; // Safari
    if (e.ctrlKey && !e.shiftKey && ["U", "S", "P"].includes(k)) return true; // source, save, print
    return false;
  };

  const onKey = (e) => {
    if (isDevShortcut(e)) block(e);
  };
  document.addEventListener("keydown", onKey, true);
  window.addEventListener("keydown", onKey, true);

  window.FL_LOCKDOWN = { on: true, isDevShortcut };
})();
