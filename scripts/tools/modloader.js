/* NaBlooLife Mod Loader (modloader.js)
 *
 * Cargado desde game.html despues de mod-switch.js. No usa mods.js.
 * One screen with three tabs: Mods (verified + your mods + custom sources),
 * Install (paste code, URL or file) and Switches (built-in game switches).
 * Choices are saved in localStorage["modloader-enabled"] (mods are on by default).
 * User mods are managed through FL_MODS_USER (unsorted/mod-workshop.js).
 */
(() => {
  "use strict";

  if (window.MOD_LOADER) return;

  const MODS = [
    {
      id: "mod-menu",
      name: "Mod Menu",
      icon: "emoji/1f9e9.png",
      src: "../mod/verified-mods/mod-menu.js?v=2",
      deps: ["../mod/verified-mods/mod-menu-plus.js?v=2"],
      desc: "Edit career and job stats, change success and acceptance odds, skip hiring checks, and search or edit anything in your saved life. Extra tabs: cheat switches (can't die, no arrests, locked stats), money, life and age, job, a search-and-trigger list of every event, people, crime and Dexter tools, and game switches with save download.",
    },
    {
      id: "displayfix",
      name: "Display Fix (Scale + Safe Area)",
      icon: "emoji/1f4cf.png",
      src: "../mod/verified-mods/displayfix.js?v=3",
      desc: "Keeps the phone at the real screen size (100% scale) so the screen ratio matches the device. The notch / status-bar safe-area bar is built into the page itself.",
    },
  ];

  // Game features that live inside the base scripts (switched on/off through MOD_FLAGS)
  const FEATURES = [
    { name: "Famous Life", icon: "emoji/2b50.png", flags: ["famousLife"], desc: "Random famous parents, spouses and relatives can appear in new lives. The New Life screen's Start famous button lets you choose your family's fame level." },
    { name: "Extended Hairstyles", icon: "emoji/1f487.png", flags: ["hairPack", "modHair"], desc: "Extra hair pack styles in the New Life appearance picker and on characters." },
    { name: "Family Pack", icon: "emoji/1f468.png", flags: ["extFamily", "familyTree", "lateAncestors"], desc: "Bigger family trees, extended relatives and late ancestors." },
    { name: "Genetic Traits", icon: "emoji/1f9ec.png", flags: ["birthTraits"], desc: "Pick and inherit genetic traits in New Life." },
    { name: "Expanded Jobs", icon: "emoji/1f4bc.png", flags: ["expandedJobs"], desc: "Extra careers and job paths." },
    { name: "Military Expanded", icon: "emoji/1fa96.png", flags: ["militaryExpanded", "battleScars", "warReunion", "showMedals"], desc: "More military paths, battle scars, war reunions and medals." },
  ];

  // ---------------------------------------------------------------- on/off por mod
  const STORE_KEY = "modloader-enabled";
  const readState = () => {
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
      return s && typeof s === "object" ? s : {};
    } catch {
      return {};
    }
  };
  const writeState = (s) => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(s));
    } catch {}
  };
  const isOn = (m) => {
    const s = readState();
    if (typeof s[m.id] === "boolean") return s[m.id];
    if (typeof s[m.src] === "boolean") return s[m.src]; // formato viejo, por src
    return true; // por defecto: encendido
  };
  const setOn = (m, on) => {
    const s = readState();
    (s[m.id] = on), writeState(s);
  };

  // ---------------------------------------------------------------- carga de scripts
  const loaded = new Set();
  const order = [];
  const addScript = (src, done) => {
    const s = document.createElement("script");
    (s.src = src), (s.async = !1); // async=false keeps the order the tags were added in
    if (done) s.onload = s.onerror = done;
    document.head.append(s);
  };
  function inject(src, id) {
    if (!src || loaded.has(src)) return;
    loaded.add(src);
    order.push(src);
    try {
      MOD_SWITCH.watch(new URL(src, document.baseURI).href, id);
      // runs just before the mod's file, to note the game's functions as they are
      const marker = URL.createObjectURL(new Blob([`MOD_SWITCH.begin(${JSON.stringify(id)})`], { type: "text/javascript" }));
      addScript(marker, () => URL.revokeObjectURL(marker));
      addScript(src, () => MOD_SWITCH.end(id));
      console.log(`[modloader] loaded "${src}"`);
    } catch (e) {
      console.warn("[modloader] failed to load", src, e);
    }
  }
  function loadOne(m) {
    if (!m || !m.src || !isOn(m)) return false;
    [...(m.deps || []), m.src].forEach((s) => inject(s, m.id));
    return true;
  }
  const loadAll = () => MODS.forEach(loadOne);
  // switch a mod on or off now, without a reload
  function toggle(m, on) {
    setOn(m, on);
    MOD_SWITCH.set(m.id, on);
    if (on) loadOne(m);
  }

  // ---------------------------------------------------------------- helpers
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const sizeLabel = (n) =>
    n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : n >= 1024 ? Math.round(n / 1024) + " KB" : (Number(n) || 0) + " B";
  const tabBar = (active) => {
    const btn = (id, label) =>
      `<button type="button" data-mltab="${id}" style="flex:1;padding:8px 6px;border:1px solid #c9d3e0;border-radius:9px;background:${
        active === id ? "#1d3a6b" : "#fff"
      };color:${active === id ? "#fff" : "#24313f"};font:700 13px system-ui,sans-serif">${label}</button>`;
    return `<div style="display:flex;gap:6px;padding:8px 10px">${btn("mods", "Mods")}${btn("install", "Install")}${btn("switches", "Switches")}</div>`;
  };
  const checkImg = (on) => `<img class="ck" src="${modBox(on)}">`;

  // ---------------------------------------------------------------- rows con alto flexible
  (() => {
    const css = document.createElement("style");
    css.textContent =
      "[data-ml],[data-um],[data-msrc]{height:auto;min-height:76px;padding:10px 14px;align-items:flex-start}" +
      "[data-ml] img,[data-um] img,[data-msrc] img{margin-top:2px}" +
      "[data-ml] .ck,[data-um] .ck,[data-msrc] .ck{margin-top:2px}";
    document.head.append(css);
  })();

  // ---------------------------------------------------------------- pantalla del loader
  let origModSettings = null;
  let opening = false;

  function modsScreen() {
    const user = window.FL_MODS_USER && FL_MODS_USER.list ? FL_MODS_USER.list() : [];
    let html =
      '<div class="mm-foot" style="padding:8px 14px;text-align:left">Mod Loader: switch verified mods, content packs and the mods you added. Changes apply straight away unless a line says reload.</div>' +
      `<div class="sec">Your mods${user.length ? ` · ${user.length}` : ""}</div>`;
    if (user.length)
      html += user
        .map(
          (m) =>
            `<div class="row" data-um="${esc(m.id)}"><img src="emoji/1f9e9.png" style="object-fit:contain"><div class="t"><b>${esc(
              m.name || "Untitled mod",
            )}</b><span>${m.enabled === false ? "Disabled" : "Enabled"} · ${
              m.src ? "URL" : sizeLabel(m.size || 0) + " on this device"
            }${m.errors ? " · check the console" : ""}</span></div>` +
            `<span class="ms-del" data-umdel="${esc(m.id)}" style="padding:6px 10px;font-weight:700;opacity:.7">&times;</span>${checkImg(
              m.enabled !== false,
            )}</div>`,
        )
        .join("");
    else
      html +=
        '<div class="row" id="mlNoUser"><div class="t"><b>No user mods yet</b><span>Open Install to paste code, load a URL or pick a .js file</span></div></div>';
    html += `<div class="sec">Verified Mods${MODS.length ? ` · ${MODS.length}` : ""}</div>`;
    html += MODS.map((m) => {
      const on = isOn(m);
      return (
        `<div class="row" data-ml="${esc(m.id)}"><img src="${esc(m.icon || "ui/gear.png")}" style="object-fit:contain"><div class="t"><b>${esc(
          m.name || m.src,
        )}</b><span>${on ? "Enabled" : "Disabled"}${m.desc ? ` · ${esc(m.desc)}` : ""}</span></div>${checkImg(on)}</div>`
      );
    }).join("");
    const packs = window.CONTENT_PACKS && Array.isArray(window.CONTENT_PACKS.MODS) ? window.CONTENT_PACKS.MODS : [];
    if (packs.length) {
      html += `<div class="sec">Content Packs · ${packs.length}</div>`;
      html += packs.map((m) => {
        const on = window.CONTENT_PACKS.isOn ? window.CONTENT_PACKS.isOn(m) : true;
        return `<div class="row" data-mlcp="${esc(m.id)}"><img src="${esc(m.icon || "ui/ws-content.png")}" style="object-fit:contain"><div class="t"><b>${esc(m.name || m.src)}</b><span>${on ? "Enabled" : "Disabled"}${m.desc ? ` · ${esc(m.desc)}` : ""}</span></div>${checkImg(on)}</div>`;
      }).join("");
    }
    html += `<div class="sec">Game Features</div>`;
    if (window.MOD_FLAGS) {
      FEATURES.forEach((f) => {
        const on = MOD_FLAGS.get(f.flags);
        html += `<div class="row" data-feat="${FEATURES.indexOf(f)}"><img src="${esc(f.icon)}" style="object-fit:contain"><div class="t"><b>${esc(
          f.name,
        )}</b><span>${on ? "Enabled" : "Disabled"} · ${esc(f.desc)}</span></div>${checkImg(on)}</div>`;
      });
    } else {
      html += '<div class="row"><div class="t"><b>Game Features unavailable</b><span>This game version has no feature switches.</span></div></div>';
    }
    return html;
  }

  function installScreen() {
    const row = (key, icon, title, sub) =>
      `<div class="row" data-mw="${key}"><img src="${icon}" style="object-fit:contain"><div class="t"><b>${title}</b><span>${sub}</span></div>${
        typeof CHEV !== "undefined" ? CHEV : ""
      }</div>`;
    return (
      '<div class="mm-foot" style="padding:8px 14px;text-align:left">Install a mod on this device. It is stored in the app and can be switched off or removed from the Mods tab. Only install code from people you trust.</div>' +
      '<div class="sec">Install a mod</div>' +
      row("add-code", "menu/hand-writing.png", "Paste the code", "Copy a mod's .js and paste it here") +
      row("add-url", "emoji/1f310.png", "From a URL", "Load the .js straight from a link") +
      row("add-file", "emoji/1f4be.png", "From a file", "Pick a .js file saved on this device") +
      '<div class="sec">Custom Mod Sources</div>' +
      row("open-sources", "ui/gear.png", "Custom Mod Sources", "See and remove your own .js files") +
      '<div class="mm-foot" style="padding:10px 14px;text-align:left">A mod that has a syntax error is rejected before it is saved. Mods run with the same power as the game itself.</div>'
    );
  }

    function bindTabs() {
    sList.querySelectorAll("[data-mltab]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        openModLoader(btn.getAttribute("data-mltab"));
      };
    });
  }

  function openModLoader(tab, noSound) {
    if (opening) return;
    opening = true;
    try {
      if (typeof tab !== "string" || !tab) tab = "mods";
      const switches = tab === "switches" && typeof origModSettings === "function";
      // origModSettings() plays the click sound itself, so only sound non-switch screens here
      if (!noSound && !switches && typeof play === "function") play("choice");
      const back = () =>
        typeof openMainMenu === "function"
          ? openMainMenu()
          : window.SETTINGS_UI && SETTINGS_UI.openSettings
            ? SETTINGS_UI.openSettings()
            : screen.classList.remove("open");
      if (switches) {
        origModSettings();
        sTitle.textContent = "MOD LOADER";
        sSub.style.display = "none";
        sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
        sBack.onclick = back;
        const self = sList.querySelector('[data-mod="modLoader"]');
        if (self) self.remove();
        sList.insertAdjacentHTML("afterbegin", tabBar("switches"));
        bindTabs();
        return;
      }
      screen.classList.add("open");
      sTitle.textContent = "MOD LOADER";
      sSub.style.display = "none";
      sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
      sBack.onclick = back;
      sList.innerHTML = tabBar(tab) + (tab === "install" ? installScreen() : modsScreen());
      bindTabs();

      const click = (el, fn) =>
        (el.onclick = (ev) => {
          ev.stopPropagation();
          typeof play === "function" && play("choice");
          fn(ev);
        });

      if (tab === "mods") {
        // user mods: tap = on/off, × = remove
        sList.querySelectorAll("[data-um]").forEach((el) => {
          click(el, () => {
            const id = el.getAttribute("data-um");
            const m = (FL_MODS_USER.list() || []).find((x) => x.id === id);
            if (!m) return;
            FL_MODS_USER.setOn(id, m.enabled === false);
            openModLoader("mods", true);
          });
        });
        sList.querySelectorAll("[data-umdel]").forEach((el) => {
          click(el, () => {
            FL_MODS_USER.remove(el.getAttribute("data-umdel"));
            openModLoader("mods", true);
          });
        });
        // game features (famous life, hair pack, family pack...)
        sList.querySelectorAll("[data-feat]").forEach((el) => {
          click(el, () => {
            if (!window.MOD_FLAGS) return;
            const f = FEATURES[+el.getAttribute("data-feat")];
            if (!f) return;
            const nowOn = !MOD_FLAGS.get(f.flags);
            MOD_FLAGS.set(f.flags, nowOn);
            openModLoader("mods", true);
            if (typeof notice === "function")
              notice(
                nowOn ? "Feature Enabled" : "Feature Disabled",
                nowOn
                  ? `${f.name} is on.`
                  : `${f.name} is off. New lives and the New Life screen use the new setting right away; characters already in a saved life can change on your next life or reload.`,
                null,
                !0,
              );
          });
        });
        // verified mods
        sList.querySelectorAll("[data-ml]").forEach((el) => {
          click(el, () => {
            const m = MODS.find((x) => x.id === el.getAttribute("data-ml"));
            if (!m) return;
            const nowOn = !isOn(m);
            toggle(m, nowOn);
            openModLoader("mods", true);
            if (typeof notice === "function")
              notice(
                nowOn ? "Mod Enabled" : "Mod Disabled",
                nowOn
                  ? `${m.name || m.src} is on.`
                  : `${m.name || m.src} is off. Changes it already made to your life, save or things on screen may stay until you reload.`,
                null,
                !0,
              );
          });
        });
        // content packs (same list as the old standalone screen, now inside the Mod Loader)
        sList.querySelectorAll("[data-mlcp]").forEach((el) => {
          click(el, () => {
            const cp = window.CONTENT_PACKS;
            if (!cp || typeof cp.toggle !== "function") return;
            const m = (cp.MODS || []).find((x) => x.id === el.getAttribute("data-mlcp"));
            if (!m) return;
            const nowOn = !cp.isOn(m);
            cp.toggle(m, nowOn);
            openModLoader("mods", true);
          });
        });
      } else {
        sList.querySelectorAll("[data-mw]").forEach((el) => {
          click(el, () => {
            const k = el.getAttribute("data-mw");
            if (!window.FL_MODS_USER) return;
            if (k === "add-code" && FL_MODS_USER.addCode) return FL_MODS_USER.addCode();
            if (k === "add-url" && FL_MODS_USER.addUrl) return FL_MODS_USER.addUrl();
            if (k === "add-file" && FL_MODS_USER.addFile) return FL_MODS_USER.addFile();
            if (k === "open-sources" && window.MOD_SOURCES && MOD_SOURCES.open) return MOD_SOURCES.open();
          });
        });
      }
      sList.scrollTop = 0;
    } finally {
      opening = false;
    }
  }


  // ---------------------------------------------------------------- menú principal + arranque
  let hooked = false;
  function hookMenu() {
    if (hooked) return;
    hooked = true;
    const orig = openMainMenu;
    openMainMenu = function () {
      const r = orig.apply(this, arguments);
      try {
        MOD_SWITCH.menuRow("mlRow", 1, "Mod Loader", "Mods, content packs, install and switches", () => openModLoader("mods"), "ui/ws-modloader.png");
      } catch (e) {
        console.warn("[modloader] menu", e);
      }
      return r;
    };
  }

  function ready() {
    return (
      !!window.MOD_SWITCH &&
      typeof openMainMenu === "function" &&
      typeof sList !== "undefined" &&
      !!sList &&
      typeof modBox === "function" &&
      !!document.querySelector(".phone")
    );
  }
  function boot() {
    if (!ready()) return setTimeout(boot, 60);
    // the game's "Mods" setting (Mod Workshop) turns this whole screen off
    if (typeof mods !== "undefined" && mods && mods.modLoader === false) return;
    hookMenu();
    loadAll();
    // the old Settings > Mod Workshop screen now opens the unified Mod Loader
    try {
      if (typeof openModSettings === "function") {
        origModSettings = openModSettings;
        openModSettings = openModLoader;
        window.openModSettings = openModLoader;
      }
    } catch (e) {
      console.warn("[modloader] openModSettings hook", e);
    }
  }

  window.MOD_LOADER = {
    MODS,
    load: loadOne,
    reload: loadAll,
    open: openModLoader,
    loaded: () => order.slice(),
    isOn,
    setOn,
    toggle,
  };
  // loaded from game.html: wait for the rest of the page's scripts first
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
