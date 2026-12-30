/* [mod] Save & System settings hub:
 *  - Saves: manual save, autosave on/off and frequency, 5 save slots, rename, backup,
 *    export/import JSON, delete with confirmation, reset settings, storage information.
 *  - Performance: performance mode, background simulation, animation/render quality,
 *    reduced visual effects, memory optimization, low-end device mode.
 *  - Appearance: theme dark/light/system, accent color, font size/family, density,
 *    animations, reduced motion, compact mode, sidebar side, UI scaling, number and date format.
 *
 * Row: Main Menu > Save & System. Settings live in localStorage (fl_save_* / fl_ui_* / fl_perf_*).
 * Slots and backups live in IndexedDB "fl-save-extra" (stores: slots, backups).
 * Exposed: window.FL_SETTINGS_HUB, window.FL_FMT_NUM, window.FL_FMT_DATE.
 */
(() => {
  "use strict";
  if (window.FL_SETTINGS_HUB) return;

  // ------------------------------------------------------------------ storage keys
  const K = {
    auto: "fl_save_auto",
    freq: "fl_save_freq",
    theme: "fl_ui_theme",
    accent: "fl_ui_accent",
    fsize: "fl_ui_fsize",
    ffamily: "fl_ui_ffamily",
    density: "fl_ui_density",
    anim: "fl_ui_anim",
    motion: "fl_ui_motion",
    compact: "fl_ui_compact",
    side: "fl_ui_side",
    scale: "fl_ui_scale",
    num: "fl_ui_num",
    date: "fl_ui_date",
    perf: "fl_perf_mode",
    bg: "fl_perf_bg",
    anq: "fl_perf_anim",
    rq: "fl_perf_render",
    fx: "fl_perf_fx",
    mem: "fl_perf_mem",
    low: "fl_perf_lowend",
    touched: "fl_perf_touched",
  };
  const ls = {
    get(k, d) {
      try {
        const v = localStorage.getItem(k);
        return v === null ? d : v;
      } catch {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, String(v));
      } catch {}
    },
    del(k) {
      try {
        localStorage.removeItem(k);
      } catch {}
    },
  };
  const on = (k, d = "0") => ls.get(k, d) === "1";
  const onOff = (k, d = "0") => (on(k, d) ? "On" : "Off");
  const cycle = (list, cur) => list[(list.indexOf(cur) + 1) % list.length];
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const snd = (n) => { try { typeof play === "function" && play(n); } catch {} };
  const F = () => window.FL_SAVES;
  const phone = () => document.querySelector(".phone");

  // ------------------------------------------------------------------ number / date format
  window.FL_FMT_NUM = (v, opts) => {
    const n = Number(v) || 0;
    return ls.get(K.num, "comma") === "dot" ? n.toLocaleString("de-DE", opts) : n.toLocaleString("en-US", opts);
  };
  window.FL_FMT_DATE = (d, long) => {
    const dt = d instanceof Date ? d : new Date(d || Date.now());
    if (isNaN(dt)) return "";
    const p = (x) => String(x).padStart(2, "0");
    if (long) return dt.toLocaleDateString("en-US", { month: "long", day: "numeric" });
    const f = ls.get(K.date, "dmy");
    if (f === "mdy") return `${p(dt.getMonth() + 1)}/${p(dt.getDate())}/${dt.getFullYear()}`;
    if (f === "ymd") return `${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())}`;
    return `${p(dt.getDate())}/${p(dt.getMonth() + 1)}/${dt.getFullYear()}`;
  };
  const fmtBytes = (b) => {
    b = Number(b) || 0;
    if (b >= 1073741824) return (b / 1073741824).toFixed(2) + " GB";
    if (b >= 1048576) return (b / 1048576).toFixed(2) + " MB";
    if (b >= 1024) return (b / 1024).toFixed(1) + " KB";
    return Math.round(b) + " B";
  };

  // ------------------------------------------------------------------ extra IndexedDB (slots, backups)
  let exDbP = null;
  const exDb = () =>
    (exDbP ||= new Promise((res, rej) => {
      let rq;
      try {
        rq = indexedDB.open("fl-save-extra", 1);
      } catch (e) {
        return rej(e);
      }
      rq.onupgradeneeded = () => {
        const db = rq.result;
        if (!db.objectStoreNames.contains("slots")) db.createObjectStore("slots", { keyPath: "n" });
        if (!db.objectStoreNames.contains("backups")) db.createObjectStore("backups", { keyPath: "id" });
      };
      rq.onsuccess = () => res(rq.result);
      rq.onerror = () => { exDbP = null; rej(rq.error); };
      rq.onblocked = () => { exDbP = null; rej(new Error("IndexedDB blocked")); };
    }));
  const exDo = (store, mode, fn) =>
    exDb().then(
      (db) =>
        new Promise((res, rej) => {
          const tx = db.transaction(store, mode),
            r = fn(tx.objectStore(store));
          tx.oncomplete = () => res(r && r.result);
          tx.onerror = tx.onabort = () => rej(tx.error || new Error("db error"));
        }),
    );
  const liveName = (s) => (s && (s.alias || [s.first, s.last].filter(Boolean).join(" "))) || "Unnamed";

  // ------------------------------------------------------------------ styles
  const CSS = `
html.fl-anim-off *, html.fl-anim-off *::before, html.fl-anim-off *::after { animation: none !important; transition: none !important; }
html.fl-motion-reduced .log, html.fl-motion-reduced .screen, html.fl-motion-reduced .s-list { scroll-behavior: auto !important; }
html.fl-motion-reduced *, html.fl-motion-reduced *::before, html.fl-motion-reduced *::after { animation-duration: .001s !important; animation-iteration-count: 1 !important; transition-duration: .05s !important; }
html.fl-bg-idle * { animation-play-state: paused !important; }
html.fl-render-low * { box-shadow: none !important; text-shadow: none !important; filter: none !important; backdrop-filter: none !important; }
html.fl-render-med * { box-shadow: 0 1px 2px rgba(0,0,0,.12) !important; }
html.fl-fx-reduced .fl-hsnow, html.fl-fx-reduced .fl-logsnow, html.fl-fx-reduced #snow, html.fl-fx-reduced .fl-snow,
html.fl-fx-reduced .fl-bloom, html.fl-fx-reduced .fl-haze, html.fl-fx-reduced .fl-mglow, html.fl-fx-reduced .pg-snow,
html.fl-fx-reduced .ll-snow, html.fl-fx-reduced .e19puff, .phone.fl-nosnow .fl-hsnow, .phone.fl-nosnow .fl-logsnow { display: none !important; }
html.fl-perf *, html.fl-perf *::before, html.fl-perf *::after { transition-duration: .04s !important; }
html.fl-perf .notice, html.fl-perf .row, html.fl-perf .screen, html.fl-perf .jm { box-shadow: none !important; }
.phone .log, .phone .s-list { zoom: var(--fl-fs, 1); }
.phone .log, .phone .log *, .phone .s-list, .phone .s-list *, .phone .notice, .phone .notice * { font-family: var(--fl-font, "Avenir Next", "Mulish", "Nunito", system-ui, sans-serif) !important; }
html.fl-dens-compact .row { min-height: 56px !important; padding-top: 6px !important; padding-bottom: 6px !important; }
html.fl-dens-spacious .row { min-height: 82px !important; padding-top: 14px !important; padding-bottom: 14px !important; }
html.fl-compact .sec { padding-top: 6px !important; padding-bottom: 4px !important; font-size: 11px !important; }
html.fl-compact .row { min-height: 52px !important; }
html.fl-compact .log .year h3 { margin-top: 4px !important; }
html.fl-side-right .phone .nav { flex-direction: row-reverse; }
.sh-ask .ios-box input { width: 100%; box-sizing: border-box; margin: 10px 0 6px; padding: 10px 12px; border-radius: 8px; border: 2px solid #d7dbe0; font-size: 15px; }
.sh-info { margin: 14px; padding: 14px 16px; border-radius: 12px; background: rgba(127,127,127,.12); font-size: 14px; line-height: 1.5; }
.sh-info b { display: block; margin-top: 8px; }
.sh-ver { opacity: .7; font-size: 12px; margin-top: 8px; }
`;
  const injectCSS = () => {
    if (document.getElementById("fl-sh-style")) return;
    const st = document.createElement("style");
    st.id = "fl-sh-style";
    st.textContent = CSS;
    document.head.appendChild(st);
  };

  // ------------------------------------------------------------------ performance apply
  function applyPerf() {
    const html = document.documentElement,
      p = phone(),
      low = on(K.low),
      perf = on(K.perf) || low,
      bg = on(K.bg) || low,
      anq = low ? "low" : ls.get(K.anq, "normal"),
      rq = low ? "low" : ls.get(K.rq, "high"),
      fx = on(K.fx) || low;
    html.classList.toggle("fl-perf", perf);
    html.classList.toggle("fl-anim-low", anq === "low");
    html.classList.toggle("fl-render-low", rq === "low");
    html.classList.toggle("fl-render-med", rq === "medium");
    html.classList.toggle("fl-fx-reduced", fx);
    html.classList.toggle("fl-mem", on(K.mem) || low);
    html.classList.toggle("fl-bg-sim", bg);
    html.classList.toggle("fl-bg-idle", bg && document.hidden);
    p && p.classList.toggle("fl-nosnow", fx || perf);
  }

  // ------------------------------------------------------------------ UI apply
  const ACCENTS = {
    red: ["#ee3d23", "#c92a14", "Red"],
    blue: ["#1f6fd0", "#1553a0", "Blue"],
    green: ["#1e9e4a", "#157a37", "Green"],
    purple: ["#7b3fd4", "#5c2ba3", "Purple"],
    orange: ["#f27a1a", "#c85f0d", "Orange"],
    pink: ["#d63f8c", "#a82c6a", "Pink"],
    teal: ["#0e9aa7", "#0a7680", "Teal"],
  };
  const FONTS = {
    default: ["'Avenir Next','Mulish','Nunito',system-ui,sans-serif", "Default"],
    dmsans: ["'FL DM Sans','Avenir Next',system-ui,sans-serif", "DM Sans"],
    inter: ["'FL Inter','Avenir Next',system-ui,sans-serif", "Inter"],
    roboto: ["'FL Roboto','Avenir Next',system-ui,sans-serif", "Roboto"],
    montserrat: ["'FL Montserrat','Avenir Next',system-ui,sans-serif", "Montserrat"],
    poppins: ["'FL Poppins','Avenir Next',system-ui,sans-serif", "Poppins"],
    lato: ["'FL Lato','Avenir Next',system-ui,sans-serif", "Lato"],
    nunito: ["'FL Nunito Sans','Avenir Next',system-ui,sans-serif", "Nunito Sans"],
    space: ["'FL Space Grotesk','Avenir Next',system-ui,sans-serif", "Space Grotesk"],
    oswald: ["'FL Oswald','Avenir Next',system-ui,sans-serif", "Oswald"],
    jetbrains: ["'FL JetBrains Mono',Consolas,monospace", "JetBrains Mono"],
    playfair: ["'FL Playfair Display',Georgia,serif", "Playfair Display"],
    merriweather: ["'FL Merriweather',Georgia,serif", "Merriweather"],
  };
  const FSIZES = { s: [0.9, "Small"], m: [1, "Medium"], l: [1.08, "Large"], xl: [1.16, "Extra Large"] };
  const DENS = { compact: "Compact", comfortable: "Comfortable", spacious: "Spacious" };
  function applyScale() {
    const p = phone();
    if (!p) return;
    const sc = (+ls.get(K.scale, "100") || 100) / 100,
      html = document.documentElement;
    if (sc === 1) {
      p.style.zoom = "";
      p.style.height = "";
      return;
    }
    const base = html.classList.contains("pc") ? window.PCZ || 1 : 1,
      z = +(base * sc).toFixed(3);
    p.style.zoom = z;
    p.style.height = window.innerHeight / z + "px";
  }
  function applyUI() {
    const html = document.documentElement,
      p = phone();
    // theme: dark / light / system
    const pref = ls.get(K.theme, "dark"),
      sysDark = !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches),
      resolved = pref === "system" ? (sysDark ? "dark" : "light") : pref === "light" ? "light" : "dark";
    try {
      localStorage.setItem("bitlifepp-theme", resolved);
    } catch {}
    if (window.FL_SAVES && FL_SAVES.applyTheme) FL_SAVES.applyTheme(resolved);
    else p && p.classList.toggle("dark", resolved === "dark");
    // accent
    const ac = ACCENTS[ls.get(K.accent, "red")] || ACCENTS.red;
    html.style.setProperty("--red", ac[0]);
    html.style.setProperty("--red-dark", ac[1]);
    // font size / family
    html.style.setProperty("--fl-fs", (FSIZES[ls.get(K.fsize, "m")] || FSIZES.m)[0]);
    const fontKey = ls.get(K.ffamily, "default");
    html.style.setProperty("--fl-font", (FONTS[fontKey] || FONTS.default)[0]);
    html.classList.toggle("fl-font-custom", !!FONTS[fontKey] && fontKey !== "default");
    // density / compact / side
    const dens = ls.get(K.density, "comfortable");
    html.classList.toggle("fl-dens-compact", dens === "compact");
    html.classList.toggle("fl-dens-spacious", dens === "spacious");
    html.classList.toggle("fl-compact", on(K.compact));
    html.classList.toggle("fl-side-right", ls.get(K.side, "left") === "right");
    // animations / motion: the explicit Reduced Motion switch controls motion effects
    const animOff = ls.get(K.anim, "1") === "0",
      motion = on(K.motion);
    html.classList.toggle("fl-anim-off", animOff || motion);
    html.classList.toggle("fl-motion-reduced", motion);
    html.classList.toggle("fl-motion-allow", !motion);
    applyScale();
  }
  function applyAll() {
    applyPerf();
    applyUI();
  }

  // ------------------------------------------------------------------ screen helpers
  const rowHTML = (act, icon, title, sub, right) =>
    `<div class="row sh-row" data-sh="${act}"><img src="${icon}" alt=""><div class="t"><b>${title}</b><span>${sub || ""}</span></div>${right === "" ? "" : right || (typeof DOTS !== "undefined" ? DOTS : "")}</div>`;
  const secHTML = (title) => `<div class="sec">${title}</div>`;
  const BACK = () => (typeof BACK_ICON !== "undefined" ? BACK_ICON : "");
  const DOTS_ = () => (typeof DOTS !== "undefined" ? DOTS : "");
  const CHEV_ = () => (typeof CHEV !== "undefined" ? CHEV : DOTS_());
  function head(title, back) {
    if (typeof sTitle !== "undefined") sTitle.textContent = title;
    if (typeof sSub !== "undefined") sSub.style.display = "none";
    if (typeof sBack !== "undefined") {
      sBack.innerHTML = back ? BACK() : XCLOSE();
      sBack.onclick = () => {
        snd("choice");
        (back || openHub)();
      };
    }
    if (typeof screen !== "undefined") screen.classList.add("open");
  }
  const XCLOSE = () =>
    typeof X_ICON !== "undefined"
      ? X_ICON
      : '<svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const bind = (map) => {
    if (typeof sList === "undefined") return;
    sList.querySelectorAll("[data-sh]").forEach((el) => {
      el.onclick = () => {
        const fn = map[el.dataset.sh];
        if (fn) {
          snd("choice");
          fn(el);
        }
      };
    });
  };
  const confirmAsk = (title, text, fn) => {
    try {
      if (typeof iosConfirm === "function") return iosConfirm(title, text, fn);
    } catch {}
    if (window.confirm(text)) fn();
  };
  const notify = (title, text, cb) => {
    try {
      if (typeof notice === "function") return notice(title, text, cb || null, true);
    } catch {}
    window.alert(`${title}\n${text}`);
    cb && cb();
  };
  function promptText(title, value, onOk) {
    const w = document.createElement("div");
    w.className = "ios-wrap sh-ask";
    w.innerHTML = `<div class="ios-box"><h4>${esc(title)}</h4><input type="text" maxlength="28" value="${esc(value || "")}" autocomplete="off"><button data-y="1">Save</button><button data-y="0"><b>Cancel</b></button></div>`;
    const inp = w.querySelector("input");
    w.querySelectorAll("button").forEach((b) => {
      b.onclick = () => {
        const ok = b.dataset.y === "1",
          v = ok ? inp.value.trim() : "";
        w.remove();
        if (ok) onOk(v);
      };
    });
    (phone() || document.body).append(w);
    setTimeout(() => {
      inp.focus();
      inp.select();
    }, 60);
  }

  // ------------------------------------------------------------------ home
  function openHub() {
    head("SAVE & SYSTEM", () => {
      if (typeof openMainMenu === "function") openMainMenu();
      else if (typeof screen !== "undefined") screen.classList.remove("open");
    });
    if (typeof sList === "undefined") return;
    const freq = +ls.get(K.freq, "40") || 40,
      freqLabel = freq % 60 === 0 ? `${freq / 60} minute${freq / 60 === 1 ? "" : "s"}` : `${freq} seconds`,
      low = on(K.low),
      over = low ? " (overridden by Low-End Mode)" : "";
    sList.innerHTML =
      secHTML("Saves") +
      rowHTML("save", "menu/floppy-disk.png", "Manual Save", "Save this life in this browser now") +
      rowHTML("auto", "menu/gear.png", "Autosave", onOff(K.auto, "1")) +
      rowHTML("freq", "menu/gear.png", "Autosave Frequency", freqLabel + over) +
      rowHTML("slots", "menu/users.png", "Save Slots", "Keep up to 5 saved snapshots", CHEV_()) +
      rowHTML("rename", "menu/hand-writing.png", "Rename Saves", "Change the name of a saved life", CHEV_()) +
      rowHTML("backup", "menu/users.png", "Backup Saves", "Copy all saved lives as a backup", CHEV_()) +
      rowHTML("export", "menu/floppy-disk.png", "Export Save", "Download a save as a JSON file", CHEV_()) +
      rowHTML("import", "menu/floppy-disk.png", "Import Save", "Load a save from a JSON file") +
      rowHTML("delete", "menu/trash.png", "Delete Save", "Remove a save with confirmation", CHEV_()) +
      rowHTML("storage", "menu/cityscape.png", "Storage Information", "Space used by this game", CHEV_()) +
      secHTML("System") +
      rowHTML("reset", "menu/gear.png", "Reset Settings", "Restore the default options") +
      secHTML("Performance") +
      rowHTML("perf", "menu/gear.png", "Performance Mode", onOff(K.perf) + over) +
      rowHTML("bg", "menu/gear.png", "Background Simulation", `${on(K.bg) ? "On" : "Off"} · less activity when the tab is hidden`) +
      rowHTML("anq", "menu/gear.png", "Animation Quality", (low ? "Low" : cap(ls.get(K.anq, "normal"))) + over) +
      rowHTML("rq", "menu/gear.png", "Rendering Quality", (low ? "Low" : cap(ls.get(K.rq, "high"))) + over) +
      rowHTML("fx", "menu/gear.png", "Reduced Visual Effects", onOff(K.fx) + over) +
      rowHTML("mem", "menu/gear.png", "Memory Optimization", onOff(K.mem) + over) +
      rowHTML("low", "menu/gear.png", "Low-End Device Mode", `${low ? "On · automatic preset" : "Off · automatic preset for slow devices"}`) +
      secHTML("Appearance") +
      rowHTML("theme", "menu/moon-crescent.png", "Theme", cap(ls.get(K.theme, "dark"))) +
      rowHTML("accent", "menu/moon-crescent.png", "Accent Color", (ACCENTS[ls.get(K.accent, "red")] || ACCENTS.red)[2]) +
      rowHTML("fsize", "menu/hand-writing.png", "Font Size", (FSIZES[ls.get(K.fsize, "m")] || FSIZES.m)[1]) +
      rowHTML("ffamily", "menu/hand-writing.png", "Font Family", (FONTS[ls.get(K.ffamily, "default")] || FONTS.default)[1]) +
      rowHTML("density", "menu/cityscape.png", "Interface Density", DENS[ls.get(K.density, "comfortable")] || "Comfortable") +
      rowHTML("anim", "menu/moon-crescent.png", "Animations", onOff(K.anim, "1")) +
      rowHTML("motion", "menu/moon-crescent.png", "Reduced Motion", onOff(K.motion)) +
      rowHTML("compact", "menu/cityscape.png", "Compact Mode", onOff(K.compact)) +
      rowHTML("side", "menu/cityscape.png", "Sidebar Position", ls.get(K.side, "left") === "right" ? "Right" : "Left") +
      rowHTML("scale", "menu/cityscape.png", "UI Scaling", `${ls.get(K.scale, "100")}%`) +
      rowHTML("num", "menu/gear.png", "Number Formatting", ls.get(K.num, "comma") === "dot" ? "1.000.000" : "1,000,000") +
      rowHTML("date", "menu/gear.png", "Date Format", { dmy: "DD/MM/YYYY", mdy: "MM/DD/YYYY", ymd: "YYYY-MM-DD" }[ls.get(K.date, "dmy")] || "DD/MM/YYYY");
    bind({
      save: manualSave,
      auto: () => { ls.set(K.auto, on(K.auto, "1") ? "0" : "1"); openHub(); },
      freq: () => {
        const list = [10, 20, 30, 40, 60, 120, 300],
          cur = +ls.get(K.freq, "40") || 40;
        ls.set(K.freq, cycle(list, cur));
        ls.set("fl_save_freq40", "1");
        openHub();
      },
      slots: openSlots,
      rename: openRename,
      backup: openBackups,
      export: openExport,
      import: () => pickImportFile(),
      delete: openDelete,
      storage: openStorage,
      reset: resetSettings,
      perf: () => { ls.set(K.perf, on(K.perf) ? "0" : "1"); ls.set(K.touched, "1"); applyAll(); openHub(); },
      bg: () => { ls.set(K.bg, on(K.bg) ? "0" : "1"); ls.set(K.touched, "1"); applyAll(); openHub(); },
      anq: () => { ls.set(K.anq, cycle(["low", "normal", "high"], ls.get(K.anq, "normal"))); ls.set(K.touched, "1"); applyAll(); openHub(); },
      rq: () => { ls.set(K.rq, cycle(["low", "medium", "high"], ls.get(K.rq, "high"))); ls.set(K.touched, "1"); applyAll(); openHub(); },
      fx: () => { ls.set(K.fx, on(K.fx) ? "0" : "1"); ls.set(K.touched, "1"); applyAll(); openHub(); },
      mem: () => { ls.set(K.mem, on(K.mem) ? "0" : "1"); ls.set(K.touched, "1"); applyAll(); openHub(); },
      low: () => { ls.set(K.low, on(K.low) ? "0" : "1"); ls.set(K.touched, "1"); applyAll(); openHub(); },
      theme: () => { ls.set(K.theme, cycle(["dark", "light", "system"], ls.get(K.theme, "dark"))); applyAll(); openHub(); },
      accent: () => { ls.set(K.accent, cycle(Object.keys(ACCENTS), ls.get(K.accent, "red"))); applyAll(); openHub(); },
      fsize: () => { ls.set(K.fsize, cycle(["s", "m", "l", "xl"], ls.get(K.fsize, "m"))); applyAll(); openHub(); },
      ffamily: () => { ls.set(K.ffamily, cycle(Object.keys(FONTS), ls.get(K.ffamily, "default"))); applyAll(); openHub(); },
      density: () => { ls.set(K.density, cycle(["compact", "comfortable", "spacious"], ls.get(K.density, "comfortable"))); applyAll(); openHub(); },
      anim: () => { ls.set(K.anim, on(K.anim, "1") ? "0" : "1"); applyAll(); openHub(); },
      motion: () => { ls.set(K.motion, on(K.motion) ? "0" : "1"); applyAll(); openHub(); },
      compact: () => { ls.set(K.compact, on(K.compact) ? "0" : "1"); applyAll(); openHub(); },
      side: () => { ls.set(K.side, ls.get(K.side, "left") === "right" ? "left" : "right"); applyAll(); openHub(); },
      scale: () => {
        const list = [80, 90, 100, 110, 120, 130],
          cur = +ls.get(K.scale, "100") || 100;
        ls.set(K.scale, cycle(list, cur));
        applyAll();
        openHub();
      },
      num: () => { ls.set(K.num, ls.get(K.num, "comma") === "dot" ? "comma" : "dot"); applyAll(); openHub(); },
      date: () => { ls.set(K.date, cycle(["dmy", "mdy", "ymd"], ls.get(K.date, "dmy"))); openHub(); },
    });
    sList.scrollTop = 0;
  }
  const cap = (s) => String(s || "").charAt(0).toUpperCase() + String(s || "").slice(1);

  // ------------------------------------------------------------------ saves actions
  function manualSave() {
    const S = F();
    if (!S || !S.save) return notify("Not Saved", "The save system is not available.");
    S.save().then((ok) => {
      if (ok) return notify("Saved", "You've successfully saved this life in this browser!");
      const why = window.FL_SAVE_ERROR;
      const msg =
        why === "inactive"
          ? "This tab is paused because the game is open in another tab, so it was not saved."
          : why === "locked"
            ? "The game is locked, so it was not saved. Unlock it and try again."
            : why === "nolife"
              ? "Start a life before saving."
              : "This life couldn't be saved. Your browser may block site storage (private mode), IndexedDB may be disabled, or storage is full." +
                (window.FL_SAVE_ERROR_MSG ? ` (${window.FL_SAVE_ERROR_MSG})` : "");
      notify("Not Saved", msg);
    });
  }
  function resetSettings() {
    confirmAsk(
      "Reset Settings",
      "Restore all game and mod settings to their defaults? Your saved lives are not deleted. The game reloads after this.",
      () => {
        ls.del("bitlifepp-settings");
        Object.values(K).forEach((k) => ls.del(k));
        try { localStorage.removeItem("fl_qol_evcap"); } catch {}
        try { if (typeof blReload === "function") blReload(); else location.reload(); } catch { location.reload(); }
      },
    );
  }

  // ------------------------------------------------------------------ slots
  function openSlots() {
    head("SAVE SLOTS", openHub);
    if (typeof sList === "undefined") return;
    sList.innerHTML = rowHTML("x", "menu/users.png", "Loading...", "");
    exDo("slots", "readonly", (s) => s.getAll())
      .then((list) => {
        const by = {};
        (list || []).forEach((s) => (by[s.n] = s));
        head("SAVE SLOTS", openHub);
        sList.innerHTML =
          rowHTML("slot1", "menu/floppy-disk.png", "Slot 1", slotSub(by[1]), CHEV_()) +
          rowHTML("slot2", "menu/floppy-disk.png", "Slot 2", slotSub(by[2]), CHEV_()) +
          rowHTML("slot3", "menu/floppy-disk.png", "Slot 3", slotSub(by[3]), CHEV_()) +
          rowHTML("slot4", "menu/floppy-disk.png", "Slot 4", slotSub(by[4]), CHEV_()) +
          rowHTML("slot5", "menu/floppy-disk.png", "Slot 5", slotSub(by[5]), CHEV_());
        const map = {};
        for (let n = 1; n <= 5; n++) map[`slot${n}`] = () => openSlot(n, by[n]);
        bind(map);
      })
      .catch(() => {
        head("SAVE SLOTS", openHub);
        sList.innerHTML = rowHTML("noop", "menu/users.png", "Slots unavailable", "This browser blocked local storage.");
        sList.scrollTop = 0;
      });
  }
  const slotSub = (s) => (s && s.rec ? `${esc(s.name || "Saved life")} · ${window.FL_FMT_DATE(s.savedAt)} · Age ${s.rec.summary ? s.rec.summary.age : "?"}` : "Empty · tap to save your current life here");
  function openSlot(n, slot) {
    head(`SLOT ${n}`, openSlots);
    if (typeof sList === "undefined") return;
    if (!slot || !slot.rec || !slot.rec.state) {
      sList.innerHTML = rowHTML("saveslot", "menu/floppy-disk.png", "Save current life here", "Empty slot");
      bind({ saveslot: () => saveSlot(n, slot) });
    } else {
      const s = slot.rec.summary || {};
      sList.innerHTML =
        rowHTML("loadslot", "menu/bang.png", "Load this slot", `${esc(slot.name || liveName(s))} · Age ${s.age != null ? s.age : "?"}`) +
        rowHTML("overwrite", "menu/floppy-disk.png", "Save current life here", "Overwrite this slot with the current life") +
        rowHTML("renameslot", "menu/hand-writing.png", "Rename this slot", esc(slot.name || liveName(s))) +
        rowHTML("delslot", "menu/trash.png", "Delete this slot", "Remove this snapshot");
      bind({
        loadslot: () =>
          confirmAsk("Load Slot", `Leave this life and continue as ${esc(slot.name || liveName(s))}? This life is saved first.`, () => loadSlot(n, slot)),
        overwrite: () => confirmAsk("Overwrite Slot", `Replace slot ${n} with your current life?`, () => saveSlot(n, slot, true)),
        renameslot: () => promptText("Slot name", slot.name || "", (v) => {
          if (!v) return;
          exDo("slots", "readwrite", (s) => s.put({ ...slot, name: v })).then(() => openSlot(n, { ...slot, name: v }), () => {});
        }),
        delslot: () =>
          confirmAsk("Delete Slot", `Delete slot ${n}? This can't be undone.`, () => {
            exDo("slots", "readwrite", (s) => s.delete(n)).then(openSlots, openSlots);
          }),
      });
    }
    sList.scrollTop = 0;
  }
  function saveSlot(n, old, overwrite) {
    const S = F();
    if (!S) return;
    if (!window.state || !state.lifeId) return notify("Not Saved", "Start a life first.");
    S.save()
      .catch(() => false)
      .then((ok) => {
        if (!ok) return notify("Not Saved", "Could not save the current life first.");
        return S.dbDo("readonly", (st) => st.get(state.lifeId)).then((rec) => {
          if (!rec || !rec.state) return notify("Not Saved", "This life is not saved yet.");
          const name = (old && old.name) || liveName(rec.summary || { first: state.first, last: rec.surname });
          return exDo("slots", "readwrite", (st) => st.put({ n, name, savedAt: Date.now(), rec })).then(
            () => {
              notify("Slot Saved", `Slot ${n} now holds ${esc(name)}.`);
              openSlot(n, { n, name, savedAt: Date.now(), rec });
            },
            () => notify("Not Saved", "Could not write the slot."),
          );
        });
      })
      .catch(() => notify("Not Saved", "Could not save the slot."));
  }
  function loadSlot(n, slot) {
    const S = F();
    if (!S || !slot || !slot.rec || !slot.rec.state) return;
    const newId = Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      // [fix] saved lives contain circular links (spouseOf, family): plain JSON.stringify throws
      rec = JSON.parse(safeJson(slot.rec));
    reviveSpecial(rec.state);
    rec.id = newId;
    rec.state.lifeId = newId;
    rec.summary = { ...(rec.summary || {}), id: newId, dead: !!rec.state.dead, alias: (slot.rec.summary && slot.rec.summary.alias) || slot.name };
    S.dbDo("readwrite", (st) => st.put(rec))
      .then(() => {
        const idx = S.livesIndex().filter((e) => e.id !== newId);
        idx.unshift(rec.summary);
        S.setLivesIndex(idx);
        if (S.switchLife) S.switchLife(newId);
        else notify("Slot Loaded", "The life is now in My Lives.");
      })
      .catch(() => notify("Could Not Load", "The slot could not be restored."));
  }

  // ------------------------------------------------------------------ rename
  function openRename() {
    head("RENAME SAVES", openHub);
    const S = F();
    if (!S || typeof sList === "undefined") return;
    const idx = S.livesIndex();
    if (!idx.length) {
      sList.innerHTML = rowHTML("noop", "menu/users.png", "No saved lives", "Save a life first.");
      return;
    }
    sList.innerHTML = idx
      .map((e, i) => rowHTML(`ren${i}`, "menu/hand-writing.png", esc(liveName(e)), `Age ${e.age != null ? e.age : "?"} · ${window.FL_FMT_DATE(e.savedAt)}`))
      .join("");
    const map = {};
    idx.forEach((e, i) => {
      map[`ren${i}`] = () =>
        promptText("Rename life", liveName(e), (v) => {
          if (!v) return;
          renameLife(e.id, v.slice(0, 28)).then(openRename, openRename);
        });
    });
    bind(map);
    sList.scrollTop = 0;
  }
  function renameLife(id, alias) {
    const S = F();
    if (!S) return Promise.resolve();
    const idx = S.livesIndex().map((e) => (e.id === id ? { ...e, alias } : e));
    S.setLivesIndex(idx);
    return S.dbDo("readwrite", (st) => st.get(id))
      .then((rec) => {
        if (!rec) return;
        rec.summary = { ...(rec.summary || {}), alias };
        return S.dbDo("readwrite", (st) => st.put(rec));
      })
      .catch(() => {});
  }

  // ------------------------------------------------------------------ backup
  function openBackups() {
    head("BACKUP SAVES", openHub);
    if (typeof sList === "undefined") return;
    sList.innerHTML = rowHTML("mk", "menu/users.png", "Create Backup", "Copy all saved lives on this device");
    exDo("backups", "readonly", (s) => s.getAll())
      .then((list) => {
        list = (list || []).sort((a, b) => b.at - a.at);
        sList.innerHTML =
          rowHTML("mk", "menu/users.png", "Create Backup", "Copy all saved lives on this device") +
          (list.length
            ? secHTML("Backups") +
              list
                .map((b) => rowHTML(`bk_${b.id}`, "menu/floppy-disk.png", `${(b.lives || []).length} saved ${(b.lives || []).length === 1 ? "life" : "lives"}`, window.FL_FMT_DATE(b.at)))
                .join("")
            : "");
        const map = { mk: createBackup };
        list.forEach((b) => {
          map[`bk_${b.id}`] = () => openBackup(b);
        });
        bind(map);
      })
      .catch(() => {});
  }
  function createBackup() {
    const S = F();
    if (!S) return;
    S.dbDo("readonly", (st) => st.getAll()).then((lives) => {
      if (!lives || !lives.length) return notify("Nothing to Back Up", "There are no saved lives yet.");
      const b = { id: "b" + Date.now(), at: Date.now(), lives, index: S.livesIndex() };
      exDo("backups", "readwrite", (st) => st.put(b)).then(
        () => {
          notify("Backup Created", `${lives.length} saved ${lives.length === 1 ? "life" : "lives"} backed up.`);
          openBackups();
        },
        () => notify("Backup Failed", "This browser could not write the backup."),
      );
    });
  }
  function openBackup(b) {
    head("BACKUP", openBackups);
    if (typeof sList === "undefined") return;
    sList.innerHTML =
      rowHTML("restore", "menu/bang.png", "Restore this backup", `Adds back ${(b.lives || []).length} saved ${(b.lives || []).length === 1 ? "life" : "lives"}`) +
      rowHTML("del", "menu/trash.png", "Delete this backup", "This can't be undone");
    bind({
      restore: () =>
        confirmAsk("Restore Backup", "Put the lives from this backup back? Lives saved after the backup stay too.", () => restoreBackup(b)),
      del: () => confirmAsk("Delete Backup", "Delete this backup? This can't be undone.", () => exDo("backups", "readwrite", (s) => s.delete(b.id)).then(openBackups, openBackups)),
    });
  }
  function restoreBackup(b) {
    const S = F();
    if (!S || !b || !b.lives) return;
    let chain = Promise.resolve();
    b.lives.forEach((rec) => {
      chain = chain.then(() => S.dbDo("readwrite", (st) => st.put(rec)));
    });
    chain
      .then(() => {
        const idx = S.livesIndex(),
          ids = new Set(idx.map((x) => x.id));
        for (const e of b.index || []) if (e && e.id && !ids.has(e.id)) { idx.unshift(e); ids.add(e.id); }
        for (const rec of b.lives) if (rec.summary && rec.id && !ids.has(rec.id)) { idx.unshift(rec.summary); ids.add(rec.id); }
        S.setLivesIndex(idx);
        notify("Backup Restored", "The lives from this backup are back in My Lives.");
      })
      .catch(() => notify("Restore Failed", "The backup could not be restored."));
  }

  // ------------------------------------------------------------------ export
  function openExport() {
    head("EXPORT SAVE", openHub);
    const S = F();
    if (!S || typeof sList === "undefined") return;
    const idx = S.livesIndex();
    const cur = typeof state !== "undefined" && state && state.lifeId ? idx.find((e) => e.id === state.lifeId) : null;
    let html = "";
    if (cur) html += rowHTML("exp_cur", "menu/floppy-disk.png", `Current: ${esc(liveName(cur))}`, "Download this life as a JSON file");
    const others = idx.filter((e) => !cur || e.id !== cur.id);
    if (others.length) html += secHTML("Saved Lives");
    html += others.map((e, i) => rowHTML(`exp_${i}`, "menu/floppy-disk.png", esc(liveName(e)), `Age ${e.age != null ? e.age : "?"} · ${window.FL_FMT_DATE(e.savedAt)}`)).join("");
    if (!html) html = rowHTML("noop", "menu/users.png", "No saved lives", "Save a life first.");
    sList.innerHTML = html;
    const map = {};
    if (cur) map.exp_cur = () => exportLife(cur.id);
    others.forEach((e, i) => {
      map[`exp_${i}`] = () => exportLife(e.id);
    });
    bind(map);
    sList.scrollTop = 0;
  }
  function safeJson(root) {
    const stack = [];
    const walk = (v) => {
      if (v === null || typeof v !== "object") return typeof v === "function" ? void 0 : v;
      if (v instanceof Date) return v;
      if (typeof Node !== "undefined" && v instanceof Node) return void 0;
      if (stack.includes(v)) return void 0;
      if (v instanceof Set) {
        const arr = [];
        stack.push(v);
        for (const x of v) arr.push(walk(x));
        stack.pop();
        return { __flSet: arr };
      }
      if (v instanceof Map) {
        const arr = [];
        stack.push(v);
        for (const [k, val] of v) arr.push([walk(k), walk(val)]);
        stack.pop();
        return { __flMap: arr };
      }
      if (Array.isArray(v)) {
        const a = [];
        stack.push(v);
        for (const x of v) {
          const d = walk(x);
          a.push(d === void 0 ? null : d);
        }
        stack.pop();
        return a;
      }
      const c = {};
      stack.push(v);
      for (const k of Object.keys(v)) {
        const d = walk(v[k]);
        if (d !== void 0) c[k] = d;
      }
      stack.pop();
      return c;
    };
    return JSON.stringify(walk(root));
  }
  function reviveSpecial(v) {
    if (Array.isArray(v)) {
      for (let i = 0; i < v.length; i++) v[i] = reviveSpecial(v[i]);
      return v;
    }
    if (!v || typeof v !== "object") return v;
    if (Array.isArray(v.__flSet)) {
      const s = new Set(),
        arr = v.__flSet;
      delete v.__flSet;
      arr.forEach((x) => s.add(reviveSpecial(x)));
      return s;
    }
    if (Array.isArray(v.__flMap)) {
      const m = new Map(),
        arr = v.__flMap;
      delete v.__flMap;
      arr.forEach(([k, val]) => m.set(reviveSpecial(k), reviveSpecial(val)));
      return m;
    }
    for (const k of Object.keys(v)) v[k] = reviveSpecial(v[k]);
    return v;
  }
  function summaryFrom(st, surname, prev) {
    const p = prev && typeof prev === "object" ? prev : {},
      look = st.look && typeof st.look === "object" ? st.look : p.look || {};
    return {
      id: st.lifeId || p.id,
      first: st.first != null ? st.first : p.first,
      last: surname || st.last || p.last || "",
      g: st.gender || st.birthGender || p.g || "m",
      age: typeof st.age === "number" ? st.age : p.age,
      country: st.country || p.country,
      look: { skin: look.skin, eyes: look.eyes, hair: look.hair, seed: look.seed, beard: look.beard || 0 },
      dead: !!st.dead,
      born: st.birthYear != null ? st.birthYear : p.born,
      money: st.money != null ? st.money : p.money,
      savedAt: p.savedAt || Date.now(),
    };
  }
  // Mobile export / import helpers (Android WebView, iOS WKWebView and mobile browsers)
  const androidBridge = () => (window.FLNative && typeof window.FLNative.saveToDownloads === "function" ? window.FLNative : null);
  const iosBridge = () =>
    window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.FLNative
      ? window.webkit.messageHandlers.FLNative
      : null;
  function b64ToText(b64) {
    const bin = atob(String(b64 || ""));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    if (typeof TextDecoder !== "undefined") return new TextDecoder("utf-8").decode(bytes);
    let out = "";
    for (let i = 0; i < bytes.length; i++) out += String.fromCharCode(bytes[i]);
    try {
      return decodeURIComponent(escape(out));
    } catch {
      return out;
    }
  }
  function bytesToB64(u8) {
    let bin = "";
    const CH = 0x8000;
    for (let i = 0; i < u8.length; i += CH) bin += String.fromCharCode.apply(null, u8.subarray(i, i + CH));
    return btoa(bin);
  }
  function b64ToBytes(b64) {
    const bin = atob(String(b64 || ""));
    const u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return u8;
  }
  // Compress the export with gzip + base64. A long life save can be many megabytes of JSON,
  // which phones refuse to copy or paste. The compressed text is still valid JSON.
  function packSaveText(json) {
    if (typeof CompressionStream === "undefined" || typeof TextEncoder === "undefined") return Promise.resolve(json);
    try {
      const bytes = new TextEncoder().encode(json);
      const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("gzip"));
      return new Response(stream)
        .arrayBuffer()
        .then((buf) =>
          JSON.stringify({ app: "NaBlooLife", kind: "life-save-gz", version: 1, encoding: "gzip", data: bytesToB64(new Uint8Array(buf)) }),
        )
        .catch(() => json);
    } catch {
      return Promise.resolve(json);
    }
  }
  function unpackSaveText(txt) {
    let obj;
    try {
      obj = JSON.parse(String(txt || "").trim());
    } catch {
      return Promise.reject(new Error("bad json"));
    }
    if (!obj || obj.kind !== "life-save-gz") return Promise.resolve(obj);
    if (typeof DecompressionStream === "undefined") return Promise.reject(new Error("no gzip"));
    try {
      const bytes = b64ToBytes(obj.data);
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream(obj.encoding === "deflate-raw" ? "deflate-raw" : "gzip"));
      return new Response(stream)
        .text()
        .then((json) => JSON.parse(json));
    } catch (err) {
      return Promise.reject(err);
    }
  }
  function importSaveText(txt) {
    unpackSaveText(txt).then(
      (data) => {
        try {
          importData(data);
        } catch {
          notify("Import Failed", "That file is not a valid save file.");
        }
      },
      () => notify("Import Failed", "That file is not a valid save file."),
    );
  }
  function downloadByLink(fileName, blob, content) {
    let url = "";
    try {
      url = URL.createObjectURL(blob || new Blob([content], { type: "application/json" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        try {
          URL.revokeObjectURL(url);
        } catch {}
        a.remove();
      }, 2000);
      return true;
    } catch {
      return false;
    }
  }
  function exportSheet(fileName, content, title, text) {
    try {
      document.querySelectorAll(".sh-export").forEach((n) => n.remove());
    } catch {}
    const wrap = document.createElement("div");
    wrap.className = "ios-wrap sh-export";
    wrap.innerHTML =
      `<div class="ios-box" style="max-width:96%;width:420px"><h4>${esc(title)}</h4><p>${esc(text)}</p>` +
      `<textarea readonly style="width:100%;height:150px;font:12px ui-monospace,Menlo,Consolas,monospace;margin:8px 0 10px;padding:8px;border-radius:8px;border:1px solid #bbb;user-select:text;-webkit-user-select:text;resize:vertical">${esc(content)}</textarea>` +
      `<a data-exp-dl download="${esc(fileName)}" href="#" style="display:block;padding:10px;border-radius:10px;background:#1a7ed6;color:#fff;text-decoration:none;font-weight:700;margin-bottom:8px">Download JSON</a>` +
      `<button data-exp-copy>Copy JSON</button><button data-exp-close><b>Close</b></button></div>`;
    let url = "";
    try {
      url = URL.createObjectURL(new Blob([content], { type: "application/json" }));
    } catch {}
    const dl = wrap.querySelector("[data-exp-dl]");
    if (!url) dl.style.display = "none";
    else dl.href = url;
    wrap.querySelector("[data-exp-copy]").onclick = () => {
      const ta = wrap.querySelector("textarea");
      const done = () => notify("Copied", "The JSON is on your clipboard.");
      try {
        ta.focus();
        ta.select();
        ta.setSelectionRange(0, 99999999);
        if (document.execCommand("copy")) return done();
      } catch {}
      if (navigator.clipboard && navigator.clipboard.writeText)
        navigator.clipboard.writeText(content).then(done, () => {});
    };
    wrap.querySelector("[data-exp-close]").onclick = () => {
      if (url)
        try {
          URL.revokeObjectURL(url);
        } catch {}
      wrap.remove();
    };
    (phone() || document.body).append(wrap);
  }
  function deliverExport(fileName, content) {
    const ab = androidBridge();
    if (ab) {
      try {
        const res = String(ab.saveToDownloads(fileName, "application/json", content) || "");
        if (res.indexOf("OK:") === 0) return notify("Exported", `Saved to ${res.slice(3) || "Downloads/" + fileName}.`);
        if (res.indexOf("ERR:") === 0)
          return exportSheet(fileName, content, "Export Save", "Downloads could not be written: " + res.slice(4));
      } catch {}
    }
    const ib = iosBridge();
    if (ib) {
      try {
        ib.postMessage({ action: "export", filename: fileName, content });
        return;
      } catch {}
    }
    const mime = "application/json";
    let blob = null,
      file = null;
    try {
      blob = new Blob([content], { type: mime });
      file = new File([blob], fileName, { type: mime });
    } catch {}
    const touch = !!(window.matchMedia && matchMedia("(pointer: coarse)").matches);
    if (file && navigator.share && navigator.canShare) {
      let can = false;
      try {
        can = navigator.canShare({ files: [file] });
      } catch {}
      if (can) {
        navigator.share({ files: [file], title: fileName }).then(
          () => {},
          (err) => {
            if (err && err.name === "AbortError") return;
            if (touch) exportSheet(fileName, content, "Export Save", "The share sheet did not open. Copy the JSON or use the download link.");
            else if (blob && downloadByLink(fileName, blob)) notify("Exported", "The save file is in your Downloads folder.");
          },
        );
        return;
      }
    }
    if (touch) {
      exportSheet(fileName, content, "Export Save", "Tap Download JSON to save it to your Downloads or Files.");
      return;
    }
    if (blob && downloadByLink(fileName, blob)) {
      notify("Exported", "The save file is in your Downloads folder.");
      return;
    }
    exportSheet(fileName, content, "Export Save", "Copy the JSON or use the download link.");
  }
  // replies from the iOS app shell
  window.__flNativeResult = function (action, status, data) {
    if (action === "import") {
      if (status === "OK" && data) {
        importSaveText(b64ToText(data));
      } else if (status !== "CANCEL") notify("Import Failed", "Could not read that file.");
    } else if (action === "export") {
      if (status === "OK") notify("Exported", "The JSON file was saved.");
      else if (status !== "CANCEL") notify("Export Failed", "The save file could not be saved.");
    }
  };
  function exportLife(id) {
    const S = F();
    if (!S) return;
    const isCur = typeof state !== "undefined" && state && state.lifeId === id;
    // make sure the current life is stored before exporting it
    const ready = isCur && typeof S.save === "function" ? Promise.resolve(S.save()).catch(() => false) : Promise.resolve();
    ready
      .then(() => S.dbDo("readonly", (st) => st.get(id)))
      .then((rec) => {
        if (!rec || !rec.state) return notify("Not Found", "That life is not saved on this device.");
        rec.summary = summaryFrom(rec.state, rec.surname, rec.summary);
        const data = { app: "NaBlooLife", kind: "life-save", version: 1, exportedAt: Date.now(), record: rec };
        const name = liveName(rec.summary || { first: rec.state.first, last: rec.surname }).replace(/[^\w-]+/g, "_");
        return packSaveText(safeJson(data)).then((content) => deliverExport(`nabloolife-${name || "save"}.json`, content));
      })
      .catch(() => notify("Export Failed", "Could not read the save."));
  }

  // ------------------------------------------------------------------ import
  function pickImportFile() {
    const ib = iosBridge();
    if (ib) {
      try {
        ib.postMessage({ action: "import" });
        return;
      } catch {}
    }
    let inp = document.getElementById("flShImport");
    if (inp) inp.remove();
    inp = document.createElement("input");
    inp.type = "file";
    inp.accept = ".json,application/json,text/plain";
    inp.id = "flShImport";
    inp.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;";
    inp.onchange = () => {
      const file = inp.files && inp.files[0];
      inp.remove();
      if (!file) return;
      if (typeof file.text === "function") {
        file
          .text()
          .then((txt) => importSaveText(txt))
          .catch(() => notify("Import Failed", "Could not read that file."));
        return;
      }
      const fr = new FileReader();
      fr.onload = () => importSaveText(fr.result || "");
      fr.onerror = () => notify("Import Failed", "Could not read that file.");
      fr.readAsText(file);
    };
    document.body.appendChild(inp);
    try {
      inp.click();
    } catch {}
  }
  function importData(data) {
    const S = F();
    if (!S) return;
    const rec = data && data.record && data.record.state ? data.record : data && data.state ? data : null;
    if (!rec || !rec.state || typeof rec.state !== "object")
      return notify("Import Failed", "That file does not contain a saved life.");
    const newId = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    rec.id = newId;
    reviveSpecial(rec.state);
    rec.state.lifeId = newId;
    const sum = summaryFrom(rec.state, rec.surname, rec.summary);
    sum.id = newId;
    sum.dead = !!rec.state.dead;
    ["first", "last", "age", "g", "country", "born", "money"].forEach((k) => {
      if (sum[k] == null) sum[k] = k === "last" ? rec.surname || "" : rec.state[k];
    });
    sum.savedAt = Date.now();
    rec.summary = sum;
    S.dbDo("readwrite", (st) => st.put(rec))
      .then(() => {
        const idx = S.livesIndex().filter((e) => e.id !== newId);
        idx.unshift(sum);
        S.setLivesIndex(idx);
        confirmAsk("Save Imported", `Continue as ${esc(liveName(sum))} now?`, () => {
          if (S.switchLife) S.switchLife(newId);
          else notify("Imported", "The save is now in My Lives.");
        });
      })
      .catch(() => notify("Import Failed", "This browser could not store the save."));
  }

  // ------------------------------------------------------------------ delete
  function openDelete() {
    head("DELETE SAVE", openHub);
    const S = F();
    if (!S || typeof sList === "undefined") return;
    const idx = S.livesIndex();
    if (!idx.length) {
      sList.innerHTML = rowHTML("noop", "menu/users.png", "No saved lives", "Nothing to delete.");
      return;
    }
    sList.innerHTML = idx
      .map((e, i) => rowHTML(`del${i}`, "menu/trash.png", esc(liveName(e)), `Age ${e.age != null ? e.age : "?"} · ${window.FL_FMT_DATE(e.savedAt)}`))
      .join("");
    const map = {};
    idx.forEach((e, i) => {
      map[`del${i}`] = () =>
        confirmAsk("Delete Save", `Delete ${liveName(e)}? This can't be undone.`, () => {
          S.dbDo("readwrite", (st) => st.delete(e.id))
            .catch(() => {})
            .then(() => {
              S.setLivesIndex(S.livesIndex().filter((x) => x.id !== e.id));
              notify("Deleted", `${esc(liveName(e))} was deleted.`);
              openDelete();
            });
        });
    });
    bind(map);
    sList.scrollTop = 0;
  }

  // ------------------------------------------------------------------ storage
  function openStorage() {
    head("STORAGE", openHub);
    if (typeof sList === "undefined") return;
    sList.innerHTML = rowHTML("noop", "menu/cityscape.png", "Calculating...", "");
    const S = F();
    const estP = navigator.storage && navigator.storage.estimate ? navigator.storage.estimate().catch(() => null) : Promise.resolve(null);
    const slotsP = exDo("slots", "readonly", (s) => s.getAll()).catch(() => []);
    const bkP = exDo("backups", "readonly", (s) => s.getAll()).catch(() => []);
    Promise.all([estP, slotsP, bkP]).then(([est, slots, backups]) => {
      let usedLs = 0;
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i) || "";
          usedLs += k.length + (localStorage.getItem(k) || "").length;
        }
        usedLs *= 2;
      } catch {}
      const lives = S ? S.livesIndex() : [],
        slotCount = (slots || []).filter((s) => s && s.rec).length,
        bkCount = (backups || []).length;
      const usage = est && est.usage != null ? fmtBytes(est.usage) : "Not available",
        quota = est && est.quota != null ? fmtBytes(est.quota) : "Not available",
        pct = est && est.quota ? ((est.usage / est.quota) * 100).toFixed(2) + "%" : "";
      head("STORAGE", openHub);
      sList.innerHTML =
        `<div class="sh-info"><b>Browser storage</b>` +
        `Used by this game: ${usage}<br>` +
        `Available: ${quota}${pct ? " · " + pct + " used" : ""}<br>` +
        `Settings and index (localStorage): ${fmtBytes(usedLs)}` +
        `<b>Your data</b>` +
        `Saved lives: ${lives.length}<br>` +
        `Filled save slots: ${slotCount} of 5<br>` +
        `Backups: ${bkCount}` +
        `<b>Estimate</b>` +
        `Each life includes its log, money, stats, family, assets and mod state. Export a life to make an external copy.` +
        `<div class="sh-ver">Storage use is an estimate from the browser.</div></div>`;
      sList.scrollTop = 0;
    });
  }

  // ------------------------------------------------------------------ boot
  function detectLowEnd() {
    const cores = navigator.hardwareConcurrency || 8,
      mem = navigator.deviceMemory || 8,
      weak = cores <= 2 || mem <= 2,
      cur = ls.get(K.low, null);
    if (cur !== null) {
      // clear an old automatic Low-End preset on PCs that are not actually weak
      if (cur === "1" && ls.get(K.touched, null) !== "1" && !weak) ls.del(K.low);
      return;
    }
    if (ls.get(K.touched, null) === "1") return;
    if (weak) ls.set(K.low, "1");
  }
  function boot() {
    if (typeof openMainMenu !== "function" || typeof MOD_SWITCH === "undefined" || !MOD_SWITCH.menuRow) return setTimeout(boot, 80);
    injectCSS();
    detectLowEnd();
    applyAll();
    if (window.matchMedia) {
      try {
        const mq = matchMedia("(prefers-color-scheme: dark)");
        if (mq.addEventListener) mq.addEventListener("change", () => ls.get(K.theme, "dark") === "system" && applyUI());
      } catch {}
    }
    document.addEventListener("visibilitychange", applyPerf);
    window.addEventListener("resize", applyScale);
    setInterval(() => {
      if (!on(K.mem) && !on(K.low)) return;
      try {
        if (typeof window.FL_CLEAR_FACE_CACHE === "function") window.FL_CLEAR_FACE_CACHE();
      } catch {}
      try {
        document.querySelectorAll(".notice-wrap.nw-closing, .jm.ev-closing, .jcw.jcw-out").forEach((n) => n.remove());
      } catch {}
    }, 45000);
    const orig = openMainMenu;
    openMainMenu = function () {
      const r = orig.apply(this, arguments);
      try {
        MOD_SWITCH.menuRow("shRow", 1, "Save & System", "Saves, performance and appearance", () => {
          snd("choice");
          openHub();
        }, "ui/ws-save.png");
      } catch (e) {
        console.warn("[settings-hub] menu row", e);
      }
      return r;
    };
  }

  window.FL_SETTINGS_HUB = { open: openHub, apply: applyAll, keys: K, ACCENTS, FONTS };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
