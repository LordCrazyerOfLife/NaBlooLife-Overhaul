/* NaBlooLife boot progress (boot-progress.js): how far the game really is with loading, for the loading screens.
 *
 * Loaded by game.html right after freelife.js, inside .phone after #splash. It:
 *  1. starts the purple loading screen straight away (before, it only started when 01-setup-and-stats.js ran,
 *     script 53 of ~175, so the old red splash could show first);
 *  2. measures real progress, in three parts:
 *       scripts  (0 - 75%)   the game's own <script> files that have run, out of the total (remembered from the last
 *                            visit, since the browser hasn't read the whole page yet when this starts)
 *       page     (75 - 85%)  the page's "load" event (pictures, sounds and fonts the page asked for)
 *       mods     (85 - 100%) the mod files the loaders add after the page (content packs, verified mods, your own
 *                            mod files): each one counted when its file has loaded
 *  3. says when the game is READY: all scripts ran, the page loaded, no mod file is still loading, and nothing new
 *     has been added for a moment (the mod loaders start a little after the page).
 *
 *   NBL_BOOT.progress()   0..1          NBL_BOOT.files()  { done, total } for the "12 / 180" counter
 *   NBL_BOOT.isReady()    true/false    NBL_BOOT.ready    a Promise that resolves when ready
 */
(() => {
  "use strict";
  if (window.NBL_BOOT) return;

  const TOTAL_KEY = "nbl-boot-scripts";
  const QUIET_MS = 500; // after the last file loads, wait this long for more before calling it ready
  const MAX_MS = 45000; // never hold the game back longer than this, even if a file hangs

  let expectedScripts = 180;
  try {
    expectedScripts = Number(localStorage.getItem(TOTAL_KEY)) || expectedScripts;
  } catch (e) {}

  let parsed = false; // the whole page has been read and every <script> in it has run
  let pageLoaded = document.readyState === "complete";
  let pageScripts = 0; // set when the page has been read
  const late = new Map(); // script element -> true when done (added after the page was read: mod files)
  let lastActivity = performance.now();
  let readyNow = false;
  let resolveReady;
  const ready = new Promise((resolve) => (resolveReady = resolve));

  const scriptsRun = () => (parsed ? pageScripts : document.scripts.length);
  const lateDone = () => [...late.values()].filter(Boolean).length;

  function progress() {
    if (readyNow) return 1;
    const scriptPart = Math.min(1, scriptsRun() / Math.max(1, parsed ? pageScripts : expectedScripts));
    let value = 0.75 * scriptPart;
    if (pageLoaded) value = Math.max(value, 0.85);
    if (parsed && pageLoaded && late.size) value = 0.85 + 0.14 * (lateDone() / late.size);
    return Math.min(0.99, value);
  }
  const files = () => ({
    done: scriptsRun() + lateDone(),
    total: (parsed ? pageScripts : Math.max(expectedScripts, document.scripts.length)) + late.size,
  });

  function check() {
    if (readyNow) return;
    const pending = late.size - lateDone();
    const quiet = performance.now() - lastActivity > QUIET_MS;
    if (parsed && pageLoaded && pending === 0 && quiet) {
      readyNow = true;
      resolveReady(performance.now());
      clearInterval(timer);
    }
  }
  const timer = setInterval(check, 100);
  setTimeout(() => {
    if (!readyNow) {
      readyNow = true;
      resolveReady(performance.now());
      clearInterval(timer);
    }
  }, MAX_MS);

  document.addEventListener(
    "DOMContentLoaded",
    () => {
      parsed = true;
      pageScripts = document.scripts.length;
      lastActivity = performance.now();
      try {
        localStorage.setItem(TOTAL_KEY, String(pageScripts));
      } catch (e) {}
      // every <script> added from now on is a mod file (or a mod's own extra file): wait for it to load
      new MutationObserver((mutations) => {
        for (const mutation of mutations)
          for (const node of mutation.addedNodes) {
            if (node.nodeName !== "SCRIPT" || !node.src || late.has(node)) continue;
            late.set(node, false);
            lastActivity = performance.now();
            const done = () => {
              late.set(node, true);
              lastActivity = performance.now();
            };
            node.addEventListener("load", done, { once: true });
            node.addEventListener("error", done, { once: true });
          }
      }).observe(document.documentElement, { childList: true, subtree: true });
    },
    { once: true },
  );
  addEventListener(
    "load",
    () => {
      pageLoaded = true;
      lastActivity = performance.now();
    },
    { once: true },
  );

  window.NBL_BOOT = { progress, files, isReady: () => readyNow, ready };

  // ---- start the purple loading screen now (01-setup-and-stats.js sees NBL_SPLASH_STARTED and leaves it)
  const splash = document.getElementById("splash");
  let quickReload = false;
  try {
    quickReload = sessionStorage.getItem("bitlifepp-quick-reload") === "1";
  } catch (e) {}
  if (splash && !quickReload && typeof window.FreeLifeSplash === "function") {
    window.NBL_SPLASH_STARTED = true;
    FreeLifeSplash(splash, () => {});
  }
})();
