// NaBlooLife launcher logic (remote copy at /launcher/; packaged fallback inside the APK assets).
// Reads config.js and talks to: status.json (native endpoint served by MainActivity),
// offline/update.json on main for the update check, and game.html for entering the game.
(() => {
  "use strict";
  const CFG = window.LAUNCHER_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const ICONS = {
    checking: "i-loader-circle",
    ok: "i-circle-check",
    update: "i-download",
    error: "i-alert-circle",
    unavailable: "i-info",
  };
  const SVG_NS = "http://www.w3.org/2000/svg";
  let entering = false;
  let status = null; // { version, local } from the native endpoint

  function setState(el, state, text) {
    if (!el) return;
    el.dataset.state = state;
    el.textContent = "";
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "icon l-state-ico" + (state === "checking" ? " spin" : ""));
    svg.setAttribute("aria-hidden", "true");
    const use = document.createElementNS(SVG_NS, "use");
    use.setAttribute("href", "#" + (ICONS[state] || ICONS.unavailable));
    svg.appendChild(use);
    const b = document.createElement("b");
    b.textContent = text;
    el.appendChild(svg);
    el.appendChild(b);
  }

  function formatBytes(n) {
    if (!Number.isFinite(n) || n < 0) return "";
    if (n >= 1e9) return (n / 1e9).toFixed(2) + " GB";
    if (n >= 1e6) return (n / 1e6).toFixed(1) + " MB";
    if (n >= 1e3) return (n / 1e3).toFixed(3) + " KB";
    return n + " B";
  }

  async function fetchJson(url, ms) {
    const ctrl = typeof AbortController === "function" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), ms || 8000) : 0;
    try {
      const res = await fetch(url + (url.includes("?") ? "&" : "?") + "t=" + Date.now(), {
        cache: "no-store",
        signal: ctrl ? ctrl.signal : undefined,
      });
      if (!res || !res.ok) {
        const err = new Error("HTTP " + (res ? res.status : "?"));
        err.http = true;
        throw err;
      }
      const data = await res.json();
      if (!data || typeof data !== "object") throw new Error("Invalid JSON");
      return data;
    } finally {
      clearTimeout(timer);
    }
  }

  // ------------------------------------------------------------ native status
  async function readStatus() {
    try {
      const data = await fetchJson(String(CFG.statusUrl || "status.json"), 4000);
      return {
        version: typeof data.version === "string" ? data.version.trim() : "",
        local: !!data.local,
      };
    } catch (e) {
      return null;
    }
  }

  function renderBuild() {
    const el = $("buildState");
    const note = $("buildNote");
    const version = status && status.local && status.version ? status.version : String(CFG.build || "");
    if (!version) {
      setState(el, "unavailable", "UNAVAILABLE");
      if (note) note.textContent = "No installed build is available.";
      return;
    }
    setState(el, "ok", version + " Build");
    if (note)
      note.textContent =
        status && status.local
          ? "Downloaded copy stored on this device."
          : "No offline copy yet. Connect once to download the game.";
  }

  // ------------------------------------------------------------ update check
  async function checkUpdate() {
    const el = $("updateState");
    const note = $("updateNote");
    setState(el, "checking", "CHECKING");
    if (note) note.textContent = "Reading the installed build…";

    status = await readStatus();
    renderBuild();
    if (!status) {
      setState(el, "unavailable", "UNAVAILABLE");
      if (note) note.textContent = "The installed build could not be read.";
      return;
    }
    if (!status.local || !status.version) {
      // Never claim UP TO DATE without an installed copy to compare against.
      setState(el, "unavailable", "UNAVAILABLE");
      if (note) note.textContent = "No offline copy yet. Connect once so the game downloads.";
      return;
    }

    if (note) note.textContent = "Contacting the update server…";
    let remote;
    try {
      remote = await fetchJson(String(CFG.updateUrl), 8000);
    } catch (e) {
      if (e && e.http) {
        setState(el, "error", "ERROR");
        if (note) note.textContent = "The update server answered " + e.message + ".";
      } else {
        setState(el, "unavailable", "UNAVAILABLE");
        if (note) note.textContent = "The update server could not be reached.";
      }
      return;
    }
    if (!remote.version) {
      setState(el, "error", "ERROR");
      if (note) note.textContent = "The update file is not valid.";
      return;
    }
    if (String(remote.version) === status.version) {
      setState(el, "ok", "UP TO DATE");
      if (note) note.textContent = "Build " + status.version + " is the newest version.";
    } else {
      setState(el, "update", "UPDATE AVAILABLE");
      if (note)
        note.textContent =
          "Build " + remote.version + " is being downloaded. It will be used on the next launch.";
    }
  }

  // ------------------------------------------------------------ storage + changes
  function readStorage() {
    const el = $("storageState");
    const note = $("storageNote");
    setState(el, "checking", "CHECKING");
    const bytes = Number(CFG.storageBytes);
    if (!Number.isFinite(bytes) || bytes <= 0) {
      setState(el, "unavailable", "UNAVAILABLE");
      if (note) note.textContent = "Storage information is not available.";
      return;
    }
    setState(el, "ok", formatBytes(bytes));
    if (note) note.textContent = "Game files: code, images and sounds.";
  }

  function renderChanges() {
    const list = $("changesList");
    if (!list) return;
    list.textContent = "";
    const items = Array.isArray(CFG.changelog) ? CFG.changelog.filter((x) => typeof x === "string" && x.trim()) : [];
    if (!items.length) {
      const li = document.createElement("li");
      li.className = "l-empty";
      li.textContent = "No changes listed.";
      list.appendChild(li);
      return;
    }
    for (const text of items) {
      const li = document.createElement("li");
      li.textContent = text;
      list.appendChild(li);
    }
  }

  // ------------------------------------------------------------ enter game
  function setEnterIcon(id, spin) {
    const ico = $("enterIcon");
    if (!ico) return;
    const use = ico.querySelector("use");
    if (use) use.setAttribute("href", "#" + id);
    ico.classList.toggle("spin", !!spin);
  }

  async function enterGame() {
    if (entering) return;
    entering = true;
    const btn = $("enterBtn");
    const label = $("enterLabel");
    const hint = $("enterHint");
    const url = String(CFG.gameUrl || "https://www.nabloolife.com/game.html?local=1");
    if (btn) {
      btn.disabled = true;
      btn.classList.add("is-loading");
    }
    if (label) label.textContent = "LOADING…";
    if (hint) {
      hint.classList.remove("is-error");
      hint.textContent = "Preparing the game…";
    }
    setEnterIcon("i-loader-circle", true);

    try {
      // the game page must be reachable: from the downloaded copy, or from the network
      let res = null;
      try {
        res = await fetch(url, { cache: "no-store" });
      } catch (e) {
        res = null;
      }
      if (!res || !res.ok) {
        res = await fetch(url).catch(() => null);
      }
      if (!res || !res.ok) throw new Error("The game files are not available.");

      if (hint) hint.textContent = "Starting…";
      window.FL_LAUNCHER.entered = true;
      location.replace(url);
    } catch (e) {
      entering = false;
      window.FL_LAUNCHER.entered = false;
      if (btn) {
        btn.disabled = false;
        btn.classList.remove("is-loading");
      }
      if (label) label.textContent = "CLICK ENTER TO GO IN";
      setEnterIcon("i-play", false);
      if (hint) {
        hint.classList.add("is-error");
        hint.textContent =
          "Could not start the game: " +
          ((e && e.message) || "unknown error") +
          " Check your connection and try again.";
      }
    }
  }

  // ------------------------------------------------------------ boot
  function boot() {
    renderChanges();
    readStorage();
    checkUpdate();

    const enterBtn = $("enterBtn");
    if (enterBtn) enterBtn.addEventListener("click", enterGame);

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" || e.repeat) return;
      const t = e.target;
      const tag = t && t.tagName ? t.tagName : "";
      if ((tag === "BUTTON" || tag === "A" || tag === "INPUT" || tag === "TEXTAREA") && t.id !== "enterBtn") return;
      e.preventDefault();
      enterGame();
    });
  }

  window.FL_LAUNCHER = {
    entered: false,
    checkUpdate,
    enterGame,
    refresh: () => {
      readStorage();
      renderChanges();
      return checkUpdate();
    },
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
