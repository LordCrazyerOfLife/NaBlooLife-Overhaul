/* NaBlooLife boot progress (boot-progress.js): how far the game really is with loading, for the loading screens.
 *
 * Loaded by game.html right after freelife.js, inside .phone after #splash. It:
 *  1. starts the purple loading screen straight away (before, it only started when 01-setup-and-stats.js ran,
 *     script 53 of ~175, so the old red splash could show first);
 *  2. measures real progress, in two parts:
 *       scripts  (0 - 85%)   the game's own <script> files that have run, out of the total (remembered from the last
 *                            visit, since the browser hasn't read the whole page yet when this starts)
 *       mods     (85 - 100%) the script files added by code (content packs, verified mods, your own mod files):
 *                            each one counted when its file has loaded
 *     Pictures, sounds and fonts are NOT waited for: they keep loading in the background while you play.
 *  3. says when the game is READY: the whole page has been read (every game script ran), no added script file is
 *     still loading, and nothing new has been added for a moment (the mod loaders start a little after the page).
 *
 * Added scripts are noticed by hooking HTMLScriptElement's `src` (and setAttribute("src")), which every loader
 * uses: the load listener is attached before the file is even requested, so a fast file can't slip past.
 *
 *   NBL_BOOT.progress()   0..1          NBL_BOOT.files()  { done, total } for the "12 / 180" counter
 *   NBL_BOOT.isReady()    true/false    NBL_BOOT.ready    a Promise that resolves when ready
 */
(() => {
  "use strict";
  if (window.NBL_BOOT) return;

  const TOTAL_KEY = "nbl-boot-scripts";
  const QUIET_MS = 300; // after the last file loads, wait this long for more before calling it ready
  const MAX_MS = 45000; // never hold the game back longer than this, even if a file hangs

  let expectedScripts = 180;
  try {
    expectedScripts = Number(localStorage.getItem(TOTAL_KEY)) || expectedScripts;
  } catch (e) {}

  let parsed = false; // the whole page has been read and every <script> in it has run
  const added = new Map(); // script element added by code -> true once its file has loaded (or failed)
  let lastActivity = performance.now();
  let readyNow = false;
  let resolveReady;
  const ready = new Promise((resolve) => (resolveReady = resolve));

  // ---- notice every script file that code adds (mod loaders), before it starts loading
  const track = (el) => {
    if (added.has(el)) return;
    added.set(el, false);
    lastActivity = performance.now();
    const done = () => {
      added.set(el, true);
      lastActivity = performance.now();
    };
    el.addEventListener("load", done, { once: true });
    el.addEventListener("error", done, { once: true });
  };
  try {
    const proto = HTMLScriptElement.prototype;
    const srcProp = Object.getOwnPropertyDescriptor(proto, "src");
    Object.defineProperty(proto, "src", {
      ...srcProp,
      set(value) {
        track(this);
        srcProp.set.call(this, value);
      },
    });
    const setAttribute = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function (name, value) {
      if (this instanceof HTMLScriptElement && String(name).toLowerCase() === "src") track(this);
      return setAttribute.call(this, name, value);
    };
  } catch (e) {}
  // only scripts that are really on the page count (a script whose src was set but never added can't load)
  const live = () => [...added].filter(([el]) => el.isConnected);
  const pending = () => live().filter(([, done]) => !done).length;

  const scriptsRun = () => document.scripts.length - pending();

  function progress() {
    if (readyNow) return 1;
    if (!parsed) return Math.min(0.85, (0.85 * scriptsRun()) / Math.max(1, expectedScripts));
    const all = live();
    const done = all.filter(([, d]) => d).length;
    return Math.min(0.99, 0.85 + (all.length ? 0.14 * (done / all.length) : 0.14));
  }
  const files = () => ({
    done: scriptsRun(),
    total: parsed ? document.scripts.length : Math.max(expectedScripts, document.scripts.length),
  });

  function finishReady() {
    if (readyNow) return;
    readyNow = true;
    resolveReady(performance.now());
    clearInterval(timer);
  }
  function check() {
    if (parsed && pending() === 0 && performance.now() - lastActivity > QUIET_MS) finishReady();
  }
  const timer = setInterval(check, 50);
  setTimeout(finishReady, MAX_MS);

  document.addEventListener(
    "DOMContentLoaded",
    () => {
      parsed = true;
      lastActivity = performance.now();
      try {
        localStorage.setItem(TOTAL_KEY, String(document.scripts.length));
      } catch (e) {}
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
