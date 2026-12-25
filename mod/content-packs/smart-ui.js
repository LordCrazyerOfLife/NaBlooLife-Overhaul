/* [mod] Smart UI for NaBlooLife (smart-ui.js).
 *
 * Three quality-of-life features that stay out of the way of the normal UI:
 *  1. Global Search: a small magnifier in the top bar / screen header, or Ctrl+K (Cmd+K on Mac).
 *     Searches places (Gym, Hospital, School, University), careers and activities,
 *     people in your life, properties, vehicles, businesses, belongings and settings.
 *  2. Remember Last Position: each screen remembers its scroll position and its selected
 *     tab / filter / sort (football tabs, acting tabs, Mod Loader tabs, leaderboards,
 *     cemetery sort, adoption chips...) so coming back from an event or another screen
 *     never sends you to the top again.
 *  3. Bulk Actions: on Assets, Properties and Painting, a small Select button turns on
 *     selection mode. Pick several vehicles, properties, paintings or heirlooms and sell,
 *     list, unlist or take them off the market together, always with a confirmation.
 *
 * API: window.FL_SMART_UI = { open, close, toggle, openSearch, memory, bulk }.
 */
(() => {
  "use strict";
  if (window.FL_SMART_UI) return;

  // ------------------------------------------------------------------ small helpers
  const doc = document;
  const $id = (id) => doc.getElementById(id);
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const norm = (s) =>
    String(s == null ? "" : s)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  const gs = () => {
    try {
      return state;
    } catch (e) {
      return null;
    }
  };
  const fmtMoney = (n) => {
    try {
      return usd(n);
    } catch (e) {
      return "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
    }
  };
  const snd = (name) => {
    try {
      if (typeof play === "function") play(name);
    } catch (e) {}
  };
  const notify = (title, text, cb) => {
    try {
      if (typeof notice === "function") {
        notice(title, text, cb || null, !0);
        return;
      }
    } catch (e) {}
    try {
      if (window.toast) {
        const t = $id("toast");
        if (t) {
          const h = $id("tTitle"), b = $id("tBody");
          if (h) h.textContent = title;
          if (b) b.textContent = text;
          t.classList.add("show");
        }
      }
    } catch (e) {}
  };
  const confirmAction = (title, text, cb) => {
    try {
      if (typeof iosConfirm === "function") {
        iosConfirm(title, text, cb);
        return;
      }
    } catch (e) {}
    try {
      if (window.confirm(text)) cb();
    } catch (e) {}
  };
  const after = (fn, ms = 60) => {
    setTimeout(() => {
      try {
        fn();
      } catch (e) {
        console.warn("[smart-ui] later", e);
      }
    }, ms);
  };
  const runGlobal = (name, ...args) => {
    try {
      const fn = window[name];
      if (typeof fn === "function") return fn(...args);
    } catch (e) {
      console.warn("[smart-ui] " + name, e);
    }
  };

  const SEARCH_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.2" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.2 15.2L21 21" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';

  // ------------------------------------------------------------------ style (injected once)
  function injectCSS() {
    if ($id("sui-style")) return;
    const st = doc.createElement("style");
    st.id = "sui-style";
    st.textContent = `
/* ---- Smart UI ---- */
.sui-search-btn{width:30px;height:30px;padding:0;border-radius:50%;border:2.2px solid #fff;background:rgba(255,255,255,.12);color:#fff;display:grid;place-items:center;cursor:pointer;flex:none;box-sizing:border-box;z-index:2;touch-action:manipulation}
.sui-search-btn:active{transform:scale(.93)}
.sui-search-btn svg{width:15px;height:15px;display:block}
.sui-top-search{margin-left:0}
.topbar.sui-topbar{gap:7px}
.topbar.sui-topbar .pill.stars{width:70px}
.topbar.sui-topbar .pill.tt{width:68px}
.topbar.sui-topbar .logo-text{font-size:20px}
.topbar.sui-topbar .bitizen{width:38px;height:38px}
.s-head .sui-head-search{position:absolute;right:10px;top:50%;transform:translateY(-50%)}
.s-head .sui-head-search:active{transform:translateY(-50%) scale(.93)}
.s-head.sui-has-search .ver{top:auto;bottom:1px;right:9px}
.sui-bulk-toggle{position:absolute;right:46px;top:50%;transform:translateY(-50%);height:26px;padding:0 9px;border-radius:13px;border:2px solid #fff;background:rgba(255,255,255,.12);color:#fff;font:800 10.5px/1 "Nunito",system-ui,sans-serif;letter-spacing:.3px;cursor:pointer;display:none;z-index:2;white-space:nowrap;touch-action:manipulation}
.sui-bulk-toggle.show{display:block}
.sui-bulk-toggle.on{background:#fff;color:#1a6fd1}
.sui-bulk-toggle:active{transform:translateY(-50%) scale(.95)}
.sui-flash{animation:suiFlash 1.5s ease-out}
@keyframes suiFlash{0%,55%{box-shadow:inset 0 0 0 3px #1a7ed6;background:#e6f1ff}100%{box-shadow:inset 0 0 0 0 transparent}}
.phone.dark .sui-flash{animation-name:suiFlashDark}
@keyframes suiFlashDark{0%,55%{box-shadow:inset 0 0 0 3px #27c3d1;background:#183241}100%{box-shadow:inset 0 0 0 0 transparent}}
.sui-search-wrap{position:absolute;inset:0;z-index:70;background:rgba(7,12,20,.62);display:none;align-items:flex-start;justify-content:center;padding:calc(14px + env(safe-area-inset-top,0px)) 12px 12px;box-sizing:border-box}
.sui-search-wrap.open{display:flex;animation:suiFade .14s ease-out}
@keyframes suiFade{from{opacity:0}to{opacity:1}}
.sui-search{width:100%;max-width:420px;max-height:88%;background:#f5f7fa;border-radius:14px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 14px 44px rgba(0,0,0,.45);color:#1c2430;font-family:"Nunito","Mulish",system-ui,sans-serif}
.sui-search-bar{display:flex;align-items:center;gap:8px;padding:8px 10px;background:#fff;border-bottom:1px solid #d7dde7;flex:none}
.sui-search-bar>svg{width:19px;height:19px;flex:none;color:#71809a}
.sui-search-bar input{flex:1;min-width:0;border:none;outline:none;background:transparent;font:700 16px/1.2 "Nunito","Mulish",system-ui,sans-serif;color:#1c2430;padding:6px 0;-webkit-appearance:none;appearance:none}
.sui-search-bar input::-webkit-search-cancel-button{display:none}
.sui-search-close{border:none;background:transparent;color:#71809a;font:400 24px/1 system-ui,sans-serif;padding:0 4px;cursor:pointer;flex:none}
.sui-search-list{overflow-y:auto;overscroll-behavior:contain;padding:2px 0 8px;scrollbar-width:thin}
.sui-search-sec{padding:9px 14px 4px;font-size:10.5px;font-weight:800;text-transform:uppercase;letter-spacing:.5px;color:#78869b}
.sui-search-item{display:flex;align-items:center;gap:10px;padding:8px 14px;cursor:pointer;border-bottom:1px solid rgba(120,130,145,.12);touch-action:manipulation}
.sui-search-item>img{width:34px;height:34px;object-fit:contain;flex:none}
.sui-search-item .st{flex:1;min-width:0}
.sui-search-item .st b{display:block;font-size:14.5px;line-height:19px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sui-search-item .st span{display:block;font-size:11.5px;line-height:15px;color:#78869b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sui-search-item .tag{flex:none;font-size:9.5px;font-weight:800;text-transform:uppercase;letter-spacing:.3px;color:#4a7ab5;background:#e4eefc;border-radius:8px;padding:3px 6px;margin-left:4px}
.sui-search-item.on{background:#e7f1ff}
.sui-search-empty{padding:26px 16px;text-align:center;color:#78869b;font-size:13.5px;font-weight:600}
.phone.dark .sui-search{background:#1a1d22;color:#e6e9ee}
.phone.dark .sui-search-bar{background:#23272e;border-bottom-color:#343a44}
.phone.dark .sui-search-bar input{color:#e6e9ee}
.phone.dark .sui-search-item{border-bottom-color:rgba(255,255,255,.07)}
.phone.dark .sui-search-item.on{background:#21364f}
.phone.dark .sui-search-item .tag{background:#243b58;color:#7db7ff}
.phone.dark .sui-search-sec,.phone.dark .sui-search-item .st span,.phone.dark .sui-search-empty{color:#9aa7b8}
.sui-bulk-bar{position:absolute;left:0;right:0;bottom:0;z-index:6;display:none;flex-direction:column;gap:6px;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));background:rgba(19,52,92,.97);color:#fff;box-shadow:0 -2px 12px rgba(0,0,0,.28);font-family:"Nunito","Mulish",system-ui,sans-serif;box-sizing:border-box}
.screen.sui-bulk-on .sui-bulk-bar{display:flex}
.screen.sui-bulk-on .s-list{padding-bottom:128px}
.sui-bulk-top{display:flex;align-items:center;gap:8px}
.sui-bulk-count{flex:1;font-size:12px;font-weight:800;text-align:center;white-space:nowrap}
.sui-bulk-acts{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.sui-bulk-hint{font-size:11.5px;font-weight:600;opacity:.85;padding:2px 0}
.sui-bulk-btn{border:none;border-radius:8px;padding:7px 10px;font:800 11.5px/1.15 "Nunito","Mulish",system-ui,sans-serif;cursor:pointer;background:rgba(255,255,255,.16);color:#fff;touch-action:manipulation}
.sui-bulk-btn:active{transform:scale(.97)}
.sui-bulk-btn.primary{background:#fff;color:#135ca8}
.sui-bulk-btn[data-bb="done"]{background:rgba(255,255,255,.16)}
.sui-bulk-btn:disabled{opacity:.45;cursor:default}
#sList>.row.sui-pick{position:relative}
#sList>.row.sui-pick::after{content:"";position:absolute;right:11px;top:50%;transform:translateY(-50%);width:22px;height:22px;border-radius:50%;border:2px solid #8fa0b6;background:#fff;box-sizing:border-box;z-index:1;pointer-events:none}
#sList>.row.sui-pick.sui-selected{background:#e5f0ff}
#sList>.row.sui-pick.sui-selected::after{border-color:#1a6fd1;background:#1a6fd1 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7' fill='none' stroke='%23fff' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/14px no-repeat}
.phone.dark .sui-bulk-bar{background:rgba(10,25,45,.97)}
.phone.dark #sList>.row.sui-pick.sui-selected{background:#17334f}
.phone.dark #sList>.row.sui-pick::after{border-color:#66758a;background:#232529}
.phone.dark #sList>.row.sui-pick.sui-selected::after{border-color:#27c3d1;background:#1c6f7d url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7' fill='none' stroke='%23fff' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/14px no-repeat}
.phone.gold #sList>.row.sui-pick.sui-selected{background:#f8efd5}
@media (max-width: 360px){
.topbar.sui-topbar{gap:6px;padding-inline:7px}
.topbar.sui-topbar .pill.stars{width:62px}
.topbar.sui-topbar .pill.tt{width:60px}
.topbar.sui-topbar .logo-text{font-size:17px}
.topbar.sui-topbar .bitizen{width:34px;height:34px}
.sui-search-wrap{padding-left:8px;padding-right:8px}
}
`;
    doc.head.appendChild(st);
  }

  // ------------------------------------------------------------------ shared refs / state
  let phone = null,
    screenEl = null,
    sListEl = null,
    sTitleEl = null,
    sSubEl = null;
  let booted = false;

  // ================================================================== 2. REMEMBER LAST POSITION
  const mem = new Map(); // screen key -> { scroll, ctrl, autoCtrl }
  let currentKey = "";
  let restoring = false;

  const CTRL_SEL = [
    ".fb-tabs button[data-tab]",
    ".ka-tabs button[data-kg]",
    "[data-mltab]",
    ".lb-sort a[data-lb]",
    ".cm-sort a[data-cs]",
    "b[data-f]",
  ].join(",");

  function getMem(key) {
    let m = mem.get(key);
    if (!m) {
      m = { scroll: 0, ctrl: null, autoCtrl: "" };
      mem.set(key, m);
    }
    return m;
  }

  function screenKey() {
    if (!sListEl || !sTitleEl) return "";
    const title = String(sTitleEl.textContent || "").trim();
    if (!title) return "";
    const sub = sSubEl && sSubEl.style.display !== "none" ? String(sSubEl.textContent || "").trim() : "";
    const secs = [];
    try {
      sListEl.querySelectorAll(".sec").forEach((el) => {
        if (secs.length < 5) secs.push(norm(el.textContent));
      });
    } catch (e) {}
    const attrs = new Set();
    try {
      sListEl.querySelectorAll(".row").forEach((row) => {
        if (attrs.size >= 14) return;
        for (const k in row.dataset) attrs.add(k);
      });
    } catch (e) {}
    return [title, sub, secs.join("/"), [...attrs].sort().join(",")].join("|");
  }

  function onScroll() {
    if (!currentKey || restoring || !sListEl) return;
    getMem(currentKey).scroll = Math.max(0, Number(sListEl.scrollTop) || 0);
  }

  function ctrlDesc(el) {
    const ds = {};
    try {
      for (const k in el.dataset) ds[k] = el.dataset[k];
    } catch (e) {}
    const dsKey = Object.keys(ds)
      .sort()
      .map((k) => k + "=" + ds[k])
      .join(",");
    const txt = String(el.textContent || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 40);
    return { key: el.tagName + "|" + dsKey + "|" + txt };
  }

  function findCtrl(desc) {
    if (!desc || !sListEl) return null;
    let list = [];
    try {
      list = [...sListEl.querySelectorAll(CTRL_SEL)];
    } catch (e) {}
    for (const el of list) if (ctrlDesc(el).key === desc.key) return el;
    return null;
  }

  function ctrlActive(el) {
    if (!el || !el.classList) return false;
    const cl = el.classList;
    if (cl.contains("on") || cl.contains("active") || cl.contains("selected") || cl.contains("sel")) return true;
    if (el.getAttribute("aria-selected") === "true" || el.getAttribute("aria-pressed") === "true") return true;
    return false;
  }

  function recordControlClick(target) {
    if (!target || !target.closest) return;
    const c = target.closest(CTRL_SEL);
    if (!c || !sListEl || !sListEl.contains(c)) return;
    const key = currentKey || screenKey();
    if (!key) return;
    const m = getMem(key);
    m.ctrl = ctrlDesc(c);
    m.autoCtrl = m.ctrl.key; // the click itself applied the state; do not click again on its re-render
  }

  // ================================================================== 3. BULK ACTIONS
  const BULK_SCREENS = new Set(["ASSETS", "PROPERTIES", "PAINTING", "GARAGE"]);
  let bulkActive = false;
  let bulkKeys = new Set();
  let bulkTitle = "";
  let bulkBar = null;
  let bulkToggle = null;
  let bulkCountEl = null;
  let bulkAllBtn = null;
  let bulkActsEl = null;

  function eligibleBulkRows() {
    const title = String((sTitleEl && sTitleEl.textContent) || "").trim();
    if (!BULK_SCREENS.has(title) || !sListEl) return [];
    const S = gs();
    if (!S) return [];
    const out = [];
    let rows = [];
    try {
      rows = [...sListEl.querySelectorAll(".row")];
    } catch (e) {}
    for (const row of rows) {
      if (row.classList.contains("dis")) continue;
      let type = "", key = "", obj = null;
      if (row.dataset.car != null) {
        const c = Array.isArray(S.cars) ? S.cars[+row.dataset.car] : null;
        if (c && !c.rentalId) {
          type = "car";
          key = "car:" + row.dataset.car;
          obj = c;
        }
      } else if (row.dataset.own != null) {
        const p = Array.isArray(S.props) ? S.props[+row.dataset.own] : null;
        if (p) {
          type = "prop";
          key = "prop:" + row.dataset.own;
          obj = p;
        }
      } else if (row.dataset.art != null) {
        const a = Array.isArray(S.paintings) ? S.paintings[+row.dataset.art] : null;
        if (a) {
          type = "art";
          key = "art:" + row.dataset.art;
          obj = a;
        }
      } else if (row.dataset.heir != null) {
        const h = Array.isArray(S.heirlooms) ? S.heirlooms[+row.dataset.heir] : null;
        if (h) {
          type = "heir";
          key = "heir:" + row.dataset.heir;
          obj = h;
        }
      }
      if (type) out.push({ row, type, key, obj });
    }
    return out;
  }

  function ensureBulkUI() {
    if (!screenEl || !sTitleEl) return;
    if (!bulkBar) {
      bulkBar = doc.createElement("div");
      bulkBar.className = "sui-bulk-bar";
      bulkBar.id = "suiBulkBar";
      bulkBar.innerHTML =
        '<div class="sui-bulk-top"><button type="button" class="sui-bulk-btn" data-bb="all">Select all</button>' +
        '<span class="sui-bulk-count" id="suiBulkCount">0 selected</span>' +
        '<button type="button" class="sui-bulk-btn" data-bb="done">Done</button></div>' +
        '<div class="sui-bulk-acts" id="suiBulkActs"></div>';
      screenEl.appendChild(bulkBar);
      bulkCountEl = bulkBar.querySelector("#suiBulkCount");
      bulkAllBtn = bulkBar.querySelector('[data-bb="all"]');
      bulkActsEl = bulkBar.querySelector("#suiBulkActs");
      bulkBar.addEventListener("click", onBulkBarClick);
    }
    const head = screenEl.querySelector(".s-head");
    if (head && !bulkToggle) {
      bulkToggle = doc.createElement("button");
      bulkToggle.type = "button";
      bulkToggle.className = "sui-bulk-toggle";
      bulkToggle.textContent = "Select";
      bulkToggle.setAttribute("aria-label", "Select multiple items");
      bulkToggle.onclick = () => {
        snd("choice");
        if (bulkActive) exitBulk();
        else enterBulk();
      };
      head.appendChild(bulkToggle);
    }
  }

  function enterBulk() {
    const eligible = eligibleBulkRows();
    if (eligible.length < 2) return;
    bulkActive = true;
    bulkKeys = new Set();
    bulkTitle = String(sTitleEl.textContent || "").trim();
    try {
      screenEl.classList.add("sui-bulk-on");
    } catch (e) {}
    if (bulkToggle) {
      bulkToggle.classList.add("on");
      bulkToggle.textContent = "Done";
    }
    renderBulkState();
  }

  function exitBulk() {
    bulkActive = false;
    bulkKeys = new Set();
    bulkTitle = "";
    try {
      screenEl.classList.remove("sui-bulk-on");
    } catch (e) {}
    if (sListEl) {
      try {
        sListEl.querySelectorAll(".row.sui-pick").forEach((r) => r.classList.remove("sui-pick", "sui-selected"));
      } catch (e) {}
    }
    if (bulkToggle) {
      bulkToggle.classList.remove("on");
      bulkToggle.textContent = "Select";
    }
  }

  function renderBulkState() {
    if (!bulkToggle) return;
    const title = String((sTitleEl && sTitleEl.textContent) || "").trim();
    const eligible = eligibleBulkRows();
    const canBulk = BULK_SCREENS.has(title) && eligible.length >= 2;
    bulkToggle.classList.toggle("show", canBulk);
    if (!canBulk) {
      if (bulkActive) exitBulk();
      return;
    }
    if (bulkActive && bulkTitle && bulkTitle !== title) exitBulk();
    if (!bulkActive) return;
    const keys = new Set(eligible.map((x) => x.key));
    for (const k of [...bulkKeys]) if (!keys.has(k)) bulkKeys.delete(k);
    for (const x of eligible) {
      x.row.classList.add("sui-pick");
      x.row.classList.toggle("sui-selected", bulkKeys.has(x.key));
    }
    if (bulkCountEl) bulkCountEl.textContent = `${bulkKeys.size} selected`;
    if (bulkAllBtn) bulkAllBtn.textContent = eligible.length && bulkKeys.size === eligible.length ? "Clear" : "Select all";
    if (!bulkActsEl) return;
    const selected = eligible.filter((x) => bulkKeys.has(x.key));
    if (!selected.length) {
      bulkActsEl.innerHTML = '<span class="sui-bulk-hint">Tap items to select them</span>';
      return;
    }
    const by = { car: [], prop: [], art: [], heir: [] };
    for (const x of selected) by[x.type].push(x);
    const btns = [];
    const s = (n) => (n === 1 ? "" : "s");
    if (by.car.length) btns.push(["sell-cars", `Sell ${by.car.length} vehicle${s(by.car.length)}`]);
    if (by.prop.length) {
      const unlisted = by.prop.filter((x) => !x.obj.forSale).length;
      const listed = by.prop.length - unlisted;
      if (unlisted) btns.push(["list-props", `List ${unlisted} for sale`]);
      if (listed) btns.push(["unlist-props", `Take ${listed} off market`]);
      btns.push(["sell-props", `Sell ${by.prop.length} propert${by.prop.length === 1 ? "y" : "ies"} now`]);
    }
    if (by.art.length) btns.push(["sell-art", `Sell ${by.art.length} painting${s(by.art.length)}`]);
    if (by.heir.length) btns.push(["sell-heirs", `Sell ${by.heir.length} heirloom${s(by.heir.length)}`]);
    bulkActsEl.innerHTML = btns.map(([act, label]) => `<button type="button" class="sui-bulk-btn primary" data-bb="${act}">${esc(label)}</button>`).join("");
  }

  function onBulkBarClick(e) {
    const b = e.target && e.target.closest ? e.target.closest("[data-bb]") : null;
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    const act = b.dataset.bb;
    if (act === "done") {
      exitBulk();
      return;
    }
    if (act === "all") {
      const eligible = eligibleBulkRows();
      const allOn = eligible.length && eligible.every((x) => bulkKeys.has(x.key));
      bulkKeys = allOn ? new Set() : new Set(eligible.map((x) => x.key));
      renderBulkState();
      return;
    }
    const rows = eligibleBulkRows().filter((x) => bulkKeys.has(x.key));
    if (!rows.length) return;
    snd("choice");
    if (act === "sell-cars") bulkSellCars(rows);
    else if (act === "list-props") bulkListProps(rows);
    else if (act === "unlist-props") bulkUnlistProps(rows);
    else if (act === "sell-props") bulkSellProps(rows);
    else if (act === "sell-art") bulkSellArt(rows);
    else if (act === "sell-heirs") bulkSellHeirlooms(rows);
  }

  // ---- value helpers (fallbacks match the core formulas)
  function carValueOf(c) {
    try {
      return carValue(c);
    } catch (e) {}
    return Math.round(
      (Number(c.base) || 0) * Math.pow(0.86, Number(c.age) || 0) * (0.5 + (Number(c.cond) || 0) / 200),
    );
  }
  function carNameOf(c) {
    try {
      const n = carName(c);
      if (n) return n;
    } catch (e) {}
    return [c.color, c.make, c.model].filter(Boolean).join(" ").trim() || "Car";
  }
  function propValueOf(p) {
    // homeValue() is scoped inside the core module; same formula:
    return Math.round((Number(p.price) || 0) * (0.8 + (Number(p.cond) || 0) / 250));
  }
  function propOweOf(p) {
    return p && p.yearsLeft ? Math.round((((p.loan || 0.8 * (Number(p.price) || 0)) * p.yearsLeft) / 30)) : 0;
  }
  function roundListing(v) {
    try {
      if (typeof hRound === "function") return hRound(v);
    } catch (e) {}
    return Math.max(1000, 1000 * Math.round(v / 1000));
  }
  function artValueOf(p) {
    try {
      return artValue(p);
    } catch (e) {}
    return 10 * Math.round((40 + ((Number(p.quality) || 0) / 100) ** 2 * 9000) / 10);
  }
  function heirRound(v) {
    try {
      if (typeof hlRound === "function") return hlRound(v);
    } catch (e) {}
    return v >= 100 ? 10 * Math.round(v / 10) : Math.max(1, Math.round(v));
  }
  function redraw(kind) {
    try {
      if (kind === "props" && typeof window.openProperties === "function") return window.openProperties();
      if (kind === "painting" && typeof window.openPainting === "function") return window.openPainting();
      if (kind === "assets" && sTitleEl && String(sTitleEl.textContent || "").trim() === "GARAGE") {
        const g = window.FL_GARAGE;
        if (g && typeof g.open === "function") return g.open();
      }
      if (typeof window.openAssets === "function") return window.openAssets();
    } catch (e) {
      console.warn("[smart-ui] redraw", e);
    }
  }

  function bulkSellCars(rows) {
    const S = gs();
    if (!S) return;
    try {
      if (typeof needBank === "function" && !needBank("sell a car")) return;
    } catch (e) {}
    const cars = rows.map((x) => x.obj).filter((c) => c && !c.rentalId);
    if (!cars.length) return;
    let est = 0;
    for (const c of cars) est += Math.max(0, Math.round(carValueOf(c) * 0.9));
    confirmAction(
      "Sell vehicles",
      `Quick-sell ${cars.length} vehicle${cars.length === 1 ? "" : "s"} for ${fmtMoney(est)}? This is 90% of market value and cannot be undone.`,
      () => {
        let count = 0,
          sum = 0;
        for (const c of cars) {
          const i = Array.isArray(S.cars) ? S.cars.indexOf(c) : -1;
          if (i < 0 || c.rentalId) continue;
          const v = Math.max(0, Math.round(carValueOf(c) * 0.9));
          S.cars.splice(i, 1);
          count++;
          sum += v;
        }
        if (!count) return;
        S.money = (Number(S.money) || 0) + sum;
        try {
          if (typeof renderStats === "function") renderStats();
        } catch (e) {}
        try {
          if (typeof chaChing === "function") chaChing();
        } catch (e) {}
        try {
          if (typeof say === "function") say(`I sold ${count} vehicle${count === 1 ? "" : "s"} for ${fmtMoney(sum)}.`);
        } catch (e) {}
        exitBulk();
        redraw("assets");
        notify("Sold", `You sold ${count} vehicle${count === 1 ? "" : "s"} for ${fmtMoney(sum)}.`);
      },
    );
  }

  function bulkListProps(rows) {
    const S = gs();
    if (!S) return;
    const props = rows.map((x) => x.obj).filter((p) => p && !p.forSale);
    if (!props.length) return;
    let est = 0;
    for (const p of props) est += roundListing(propValueOf(p));
    confirmAction("List for sale", `List ${props.length} propert${props.length === 1 ? "y" : "ies"} for sale? Total asking price: ${fmtMoney(est)}.`, () => {
      let count = 0,
        sum = 0;
      for (const p of props) {
        if (!Array.isArray(S.props) || !S.props.includes(p) || p.forSale) continue;
        const price = roundListing(propValueOf(p));
        p.forSale = { price, since: S.age };
        count++;
        sum += price;
      }
      if (!count) return;
      try {
        if (typeof say === "function") say(`I listed ${count} propert${count === 1 ? "y" : "ies"} for sale for ${fmtMoney(sum)}.`);
      } catch (e) {}
      exitBulk();
      redraw("props");
      notify("Listed", `${count} propert${count === 1 ? "y was" : "ies were"} listed for sale. Total asking price: ${fmtMoney(sum)}.`);
    });
  }

  function bulkUnlistProps(rows) {
    const S = gs();
    if (!S) return;
    const props = rows.map((x) => x.obj).filter((p) => p && p.forSale);
    if (!props.length) return;
    confirmAction("Take off the market", `Take ${props.length} propert${props.length === 1 ? "y" : "ies"} off the market?`, () => {
      let count = 0;
      for (const p of props) {
        if (!p.forSale) continue;
        p.forSale = null;
        count++;
      }
      if (!count) return;
      try {
        if (typeof say === "function") say(`I took ${count} propert${count === 1 ? "y" : "ies"} off the market.`);
      } catch (e) {}
      exitBulk();
      redraw("props");
      notify("Off the market", `${count} propert${count === 1 ? "y was" : "ies were"} taken off the market.`);
    });
  }

  function bulkSellProps(rows) {
    const S = gs();
    if (!S) return;
    try {
      if (typeof needBank === "function" && !needBank("sell a property")) return;
    } catch (e) {}
    const props = rows.map((x) => x.obj).filter(Boolean);
    if (!props.length) return;
    let gross = 0,
      owe = 0;
    for (const p of props) {
      gross += propValueOf(p);
      owe += propOweOf(p);
    }
    const net = Math.max(0, gross - owe);
    confirmAction(
      "Sell properties",
      `Sell ${props.length} propert${props.length === 1 ? "y" : "ies"} now for ${fmtMoney(net)}?${
        owe ? ` ${fmtMoney(owe)} will go to paying off the mortgage first.` : ""
      } This cannot be undone.`,
      () => {
        let count = 0,
          netSum = 0,
          oweSum = 0;
        for (const p of props) {
          const i = Array.isArray(S.props) ? S.props.indexOf(p) : -1;
          if (i < 0) continue;
          const v = propValueOf(p),
            o = propOweOf(p),
            n = Math.max(0, v - o);
          S.props.splice(i, 1);
          p.forSale = null;
          count++;
          netSum += n;
          oweSum += o;
        }
        if (!count) return;
        S.money = (Number(S.money) || 0) + netSum;
        try {
          if (typeof renderStats === "function") renderStats();
        } catch (e) {}
        try {
          if (typeof chaChing === "function") chaChing();
        } catch (e) {}
        try {
          if (typeof say === "function") say(`I sold ${count} propert${count === 1 ? "y" : "ies"} for ${fmtMoney(netSum)}.`);
        } catch (e) {}
        exitBulk();
        redraw("props");
        notify(
          "Sold!",
          `You sold ${count} propert${count === 1 ? "y" : "ies"} for ${fmtMoney(netSum)}!${
            oweSum ? `<br><br>${fmtMoney(oweSum)} went to paying off the mortgage${count === 1 ? "" : "s"}.` : ""
          }`,
        );
      },
    );
  }

  function bulkSellArt(rows) {
    const S = gs();
    if (!S) return;
    const wasPainting = String(sTitleEl.textContent || "").trim() === "PAINTING";
    const pieces = rows.map((x) => x.obj).filter(Boolean);
    if (!pieces.length) return;
    let est = 0;
    for (const p of pieces) est += artValueOf(p);
    confirmAction(
      "Sell paintings",
      `Sell ${pieces.length} painting${pieces.length === 1 ? "" : "s"} for ${fmtMoney(est)}? This cannot be undone.`,
      () => {
        let count = 0,
          sum = 0;
        for (const p of pieces) {
          if (!Array.isArray(S.paintings) || !S.paintings.includes(p)) continue;
          let got = 0;
          try {
            if (typeof window.sellPainting === "function") got = Number(window.sellPainting(p)) || 0;
          } catch (e) {}
          if (!got) {
            const i = S.paintings.indexOf(p);
            if (i >= 0) S.paintings.splice(i, 1);
            got = artValueOf(p);
            S.money = (Number(S.money) || 0) + got;
            S.art = S.art || { fame: 0, fans: 0, sold: 0 };
            S.art.sold = (S.art.sold || 0) + 1;
            if (S.art.fameOn) S.art.fame = Math.min(100, (Number(S.art.fame) || 0) + Math.max(1, Math.round((Number(p.quality) || 0) / 30)));
            try {
              if (typeof addFans === "function") addFans(Math.max(1, Math.round((Number(p.quality) || 0) / 2 + 10)));
            } catch (e) {}
          }
          count++;
          sum += got;
        }
        if (!count) return;
        try {
          if (typeof renderStats === "function") renderStats();
        } catch (e) {}
        try {
          if (typeof chaChing === "function") chaChing();
        } catch (e) {}
        try {
          if (typeof say === "function") say(`I sold ${count} painting${count === 1 ? "" : "s"} for ${fmtMoney(sum)}.`);
        } catch (e) {}
        exitBulk();
        redraw(wasPainting ? "painting" : "assets");
        notify("Sold!", `You sold ${count} painting${count === 1 ? "" : "s"} for ${fmtMoney(sum)}.`);
      },
    );
  }

  function bulkSellHeirlooms(rows) {
    const S = gs();
    if (!S) return;
    const items = rows.map((x) => x.obj).filter(Boolean);
    if (!items.length) return;
    let est = 0;
    for (const h of items) est += heirRound((Number(h.value) || 0) * 0.45);
    confirmAction(
      "Sell heirlooms",
      `Sell ${items.length} heirloom${items.length === 1 ? "" : "s"} to a pawn shop for ${fmtMoney(est)}? This cannot be undone.`,
      () => {
        let count = 0,
          sum = 0;
        for (const h of items) {
          const i = Array.isArray(S.heirlooms) ? S.heirlooms.indexOf(h) : -1;
          if (i < 0) continue;
          const v = heirRound((Number(h.value) || 0) * 0.45);
          S.heirlooms.splice(i, 1);
          count++;
          sum += v;
        }
        if (!count) return;
        S.money = (Number(S.money) || 0) + sum;
        try {
          if (typeof renderStats === "function") renderStats();
        } catch (e) {}
        try {
          if (typeof chaChing === "function") chaChing();
        } catch (e) {}
        try {
          if (typeof say === "function") say(`I sold ${count} family heirloom${count === 1 ? "" : "s"} for ${fmtMoney(sum)}.`);
        } catch (e) {}
        exitBulk();
        redraw("assets");
        notify("Sold", `You sold ${count} family heirloom${count === 1 ? "" : "s"} for ${fmtMoney(sum)}.`);
      },
    );
  }

  // ---- one capture listener for bulk row clicks + memory of tab/filter controls
  function onListClickCapture(e) {
    const t = e.target;
    if (!sListEl || !t) return;
    if (bulkActive) {
      const row = t.closest ? t.closest(".row") : null;
      if (row && sListEl.contains(row)) {
        e.preventDefault();
        e.stopPropagation();
        const item = eligibleBulkRows().find((x) => x.row === row);
        if (item) {
          if (bulkKeys.has(item.key)) bulkKeys.delete(item.key);
          else bulkKeys.add(item.key);
          snd("choice");
          renderBulkState();
        }
        return;
      }
    }
    recordControlClick(t);
  }

  // ================================================================== 1. GLOBAL SEARCH
  let searchEl = null,
    searchInput = null,
    searchListEl = null,
    searchOpenFlag = false;
  let searchIndex = [];
  let searchResults = [];
  let searchSel = 0;

  const SETTINGS_OPTS = [
    ["ageDown", "Age Down Button", "Display the age down button", "age minus reverse"],
    ["challenges", "Announce Challenges", "Display new challenges", "challenge"],
    ["bigText", "Bigger Text", "Increase log text size", "font size larger text"],
    ["font", "Font Family", "Choose the font of the game", "typeface letters"],
    ["motion", "Reduced Motion", "Turn off most animations and motion effects", "animation"],
    ["bitlifeLoader", "NaBlooLife Loading Theme", "Use the classic BitLife loading screen", "loading splash"],
    ["bitlifeMode", "NaBlooLife Mode", "The classic red NaBlooLife look and loading screen", "theme look classic"],
    ["boosts", "Boosts", "Show boost opportunities", "boost"],
    ["halfYear", "Half-Year Age Up", "Two age-ups per year", "age up"],
    ["haptics", "Haptics", "Good vibrations", "vibration"],
    ["minigames", "Mini-Games", "Mini-games, mega-fun", "mini games"],
    ["perks", "Perks", "Turn each premium perk on or off without losing it", "premium"],
    ["npcAcc", "NPC Accessories", "NPCs can wear accessories", "npc"],
    ["npcMasks", "NPC Masks", "NPCs can wear masks", "npc"],
    ["pcMode", "PC Mode", "Fit the game to your computer screen", "desktop"],
    ["pray", "Pray Button", "Display the Pray button", "prayer"],
    ["snow", "Snow & Ice", "Falling snow, snow caps and icicles in NaBlooLife", "winter"],
    ["sound", "Sound Effects", "Game sounds", "audio music"],
    ["languages", "Languages", "Change the game language", "language spanish portuguese"],
  ];

  const STATIC_ACTIVITIES = [
    ["accessories", "Accessories", "Accessorize yourself"],
    ["adoption", "Adoption", "Adopt a child (21+)"],
    ["fame_acts", "Celebrity Life", "Write books, give interviews, film commercials"],
    ["crime", "Crime", "Commit a crime"],
    ["currency", "Currency Exchange", "Check exchange rates and foreign currencies"],
    ["doctor", "Doctor", "Visit the doctor"],
    ["emigrate", "Emigrate", "Move to another country or city"],
    ["fertility", "Fertility", "Visit a fertility clinic"],
    ["fight", "Fight Betting", "Bet on an Ultimate Fighting League match"],
    ["gamble", "Gamble", "Visit a local casino"],
    ["horse", "Horse Races", "Go to the horse track"],
    ["hunting", "Hunting & Fishing", "Hunt game, fish, and sell what you catch"],
    ["identity", "Identity", "Define your identity"],
    ["lawsuit", "Lawsuit", "Sue someone"],
    ["licenses", "Licenses", "Manage your licenses"],
    ["loan", "Loan", "Borrow money"],
    ["lottery", "Lottery", "Play the lottery"],
    ["love", "Love", "Find someone to love"],
    ["mindbody", "Mind & Body", "Work on self-improvement"],
    ["movies", "Movie Theater", "Go to the movies"],
    ["nightlife", "Nightlife", "Go clubbing"],
    ["pets", "Pets", "Get a pet"],
    ["surgery", "Plastic Surgery", "Go under the knife"],
    ["pray", "Pray", "Pray to the BitLife devs"],
    ["rehab", "Rehab", "Battle your addictions"],
    ["salon", "Salon & Spa", "Take time for yourself"],
    ["shopping", "Shopping", "Go shopping"],
    ["social", "Social Media", "Manage your online identity"],
    ["sweepstakes", "Sweepstakes", "Enter the sweepstakes"],
    ["therapy", "Therapy", "Work on your mental health"],
    ["timemachine", "Time Machine", "Travel back in time"],
    ["vacation", "Vacation", "Go on a vacation"],
    ["visitcountry", "Visit a Country", "Travel abroad for a while and experience local life"],
    ["will", "Will & Testament", "Manage your legacy"],
    ["writebook", "Write a Book", "Write and publish a book"],
    ["zoo", "Zoo Trip", "Go to the zoo"],
  ];

  const ACT_ICONS = {
    adoption: "emoji/1f9d2.png",
    crime: "emoji/1f52b.png",
    doctor: "health/medical-doctor.png",
    emigrate: "emoji/2708-fe0f.png",
    fertility: "emoji/1f476.png",
    fight: "emoji/1f94a.png",
    gamble: "emoji/1f3b0.png",
    horse: "emoji/1f40e.png",
    hunting: "emoji/1f98c.png",
    identity: "emoji/1f9d1.png",
    lawsuit: "emoji/2699-fe0f.png",
    licenses: "emoji/1f697.png",
    loan: "emoji/1f4b0.png",
    lottery: "emoji/1f3ab.png",
    love: "love/date.png",
    mindbody: "mind/gym-m.png",
    movies: "emoji/1f3ac.png",
    nightlife: "emoji/1f378.png",
    pets: "emoji/1f436.png",
    pray: "emoji/1f64f.png",
    rehab: "emoji/1f3e5.png",
    salon: "emoji/1f485.png",
    shopping: "emoji/1f6cd-fe0f.png",
    social: "emoji/1f4f1.png",
    sweepstakes: "emoji/1f381.png",
    therapy: "emoji/1f6cb-fe0f.png",
    timemachine: "emoji/23f0.png",
    vacation: "emoji/2708-fe0f.png",
    will: "emoji/1f4dc.png",
    writebook: "emoji/1f4d6.png",
    zoo: "emoji/1f981.png",
    accessories: "emoji/1f484.png",
    currency: "emoji/1f4b1.png",
    fame_acts: "emoji/2b50.png",
    visitcountry: "emoji/1f30e.png",
  };

  const MB_ITEMS = [
    ["book", "Book", "Find a good book"],
    ["diet", "Diet", "Go on a diet"],
    ["garden", "Garden", "Plant something"],
    ["instrument", "Instruments", "Practice an instrument"],
    ["library", "Library", "Visit the public library"],
    ["martial", "Martial Arts", "Practice a martial art"],
    ["meditate", "Meditation", "Clear your mind"],
    ["memory", "Memory Test", "Test your memory"],
    ["model", "Modeling Lessons", "Take modeling lessons"],
    ["space", "Space Camp", "Go to space camp"],
    ["walk", "Walk", "Go for a walk"],
  ];

  const SPECIAL_FALLBACK = [
    ["actor", "Actor", "Become a famous TV or movie star!"],
    ["astronaut", "Astronaut", "Explore the cosmos!"],
    ["business", "Business", "Start up, acquire, or lead a company!"],
    ["dealer", "Dealer", "Join a drug cartel!"],
    ["fighter", "Fighter", "Fight your way to a world title!"],
    ["mafia", "Mafia", "Join an organized crime syndicate!"],
    ["model", "Model", "Become a famous supermodel!"],
    ["producer", "Music Producer", "Become a famous music producer!"],
    ["musician", "Musician", "Join a band or go for a solo career!"],
    ["politician", "Politician", "Run for a political office!"],
    ["pope", "Pope", "Lead the Catholic Church!"],
    ["athlete", "Pro Athlete", "Become a professional athlete!"],
    ["hustler", "Street Hustler", "Hit the streets and get your hustle on!"],
  ];

  const FALLBACK_ICON = ' onerror="this.onerror=null;this.src=\'ui/ws-browse.png\'"';

  function findRow(sel) {
    try {
      return sListEl ? sListEl.querySelector(sel) : null;
    } catch (e) {
      return null;
    }
  }

  function focusRow(row, clickIt) {
    if (!row) return;
    try {
      if (typeof row.scrollIntoView === "function") row.scrollIntoView({ block: "center" });
    } catch (e) {}
    try {
      const top = Number(row.offsetTop) || 0;
      if (top > 0 && sListEl) sListEl.scrollTop = Math.max(0, top - 110);
    } catch (e) {}
    try {
      row.classList.add("sui-flash");
      setTimeout(() => {
        try {
          row.classList.remove("sui-flash");
        } catch (e) {}
      }, 1600);
    } catch (e) {}
    if (clickIt && !row.classList.contains("dis")) {
      try {
        row.click();
      } catch (e) {}
    }
  }

  function openRelation(openFn, idx, selector) {
    runGlobal("openRelationships");
    const fn = openFn ? window[openFn] : null;
    if (typeof fn === "function") {
      try {
        fn(idx);
        return;
      } catch (e) {
        console.warn("[smart-ui] " + openFn, e);
      }
    }
    after(() => {
      const row = findRow(selector);
      if (row) row.click();
    });
  }

  function personName(p) {
    if (!p) return "Person";
    let surname = "";
    try {
      surname = p.last || (typeof SURNAME === "string" ? SURNAME : "");
    } catch (e) {
      surname = p.last || "";
    }
    return [p.first || p.name, p.last ? p.last : surname].filter(Boolean).join(" ") || p.name || "Person";
  }

  function safeText(fn, arg, fallback) {
    try {
      const v = fn(arg);
      if (v) return String(v);
    } catch (e) {}
    return fallback;
  }

  function addEntry(ix, cat, title, sub, icon, run, opts = {}) {
    const e = {
      cat,
      title: String(title == null ? "" : title),
      sub: String(sub == null ? "" : sub),
      icon: icon || "ui/ws-browse.png",
      run,
      quick: !!opts.quick,
      ord: ix.length,
      ntitle: norm(title),
      search: norm([title, sub, opts.keywords || ""].join(" ")),
    };
    ix.push(e);
  }

  function buildIndex() {
    const ix = [];
    const S = gs();
    // ---- places
    addEntry(
      ix,
      "Places",
      "Gym",
      "Mind & Body · Work out",
      "mind/gym-m.png",
      () => {
        runGlobal("openActivities");
        runGlobal("openMindBodyAct");
        after(() => {
          const row = findRow('[data-mb="gym"]');
          if (row && !row.classList.contains("dis")) row.click();
          else focusRow(row);
        });
      },
      { quick: true, keywords: "fitness workout exercise health training" },
    );
    addEntry(
      ix,
      "Places",
      "Hospital",
      "Doctor, emergency room and clinics",
      "health/medical-doctor.png",
      () => {
        runGlobal("openActivities");
        runGlobal("openDoctorMenu");
        after(() => focusRow(findRow('[data-dm="medical-doctor"]')));
      },
      { quick: true, keywords: "doctor emergency clinic medical health" },
    );
    addEntry(
      ix,
      "Places",
      "School",
      "School and classes",
      "emoji/1f3eb.png",
      () => {
        const s = gs();
        if (s && s.school) {
          runGlobal("openSchool");
        } else {
          runGlobal("openOccupation");
          runGlobal("openEducation");
          after(() => focusRow(findRow("[data-ed]")));
        }
      },
      { quick: true, keywords: "education classes student high school" },
    );
    addEntry(
      ix,
      "Places",
      "University",
      "College and degrees",
      "edu/university.png",
      () => {
        const s = gs();
        if (s && s.school && s.school.college) {
          runGlobal("openCollege");
        } else {
          runGlobal("openOccupation");
          runGlobal("openEducation");
          after(() => focusRow(findRow('[data-ed="uni"]') || findRow("[data-ed]")));
        }
      },
      { quick: true, keywords: "college degree university education" },
    );
    addEntry(
      ix,
      "Places",
      "Properties",
      "Manage your real estate",
      "houses/home-01.png",
      () => {
        runGlobal("openAssets");
        runGlobal("openProperties");
      },
      { quick: true, keywords: "property house home real estate" },
    );
    addEntry(
      ix,
      "Places",
      "Vehicles",
      "Your cars and other vehicles",
      "emoji/1f697.png",
      () => {
        const g = window.FL_GARAGE;
        if (g && typeof g.open === "function") {
          try {
            g.open();
            return;
          } catch (e) {}
        }
        runGlobal("openAssets");
      },
      { keywords: "car vehicle garage" },
    );
    addEntry(
      ix,
      "Places",
      "Businesses",
      "Manage your businesses",
      "emoji/1f4bc.png",
      () => {
        runGlobal("openActivities");
        runGlobal("openBusiness");
      },
      { keywords: "business company company owner" },
    );
    addEntry(
      ix,
      "Places",
      "Relationships",
      "Family, friends, love and pets",
      "emoji/1f465.png",
      () => runGlobal("openRelationships"),
      { keywords: "family friends love partner people" },
    );

    // ---- careers (occupation categories)
    let occ = [];
    try {
      if (typeof OCC !== "undefined" && Array.isArray(OCC)) occ = OCC;
    } catch (e) {}
    for (const row of occ) {
      if (!Array.isArray(row)) continue;
      const icon = row[0] ? (String(row[0]).includes("/") ? row[0] : "emoji/" + row[0] + ".png") : "emoji/1f4bc.png";
      const name = row[1] || "";
      const desc = row[2] || "";
      const id = row[4] || "";
      if (!id) continue;
      addEntry(
        ix,
        "Careers",
        name,
        desc,
        icon,
        () => {
          runGlobal("openOccupation");
          after(() => {
            const r = findRow('[data-go="' + id + '"]');
            if (r && !r.classList.contains("dis")) r.click();
            else focusRow(r);
          });
        },
        { keywords: "career job work occupation " + id },
      );
    }
    let specs = SPECIAL_FALLBACK;
    try {
      if (typeof SPECIAL_PACKS !== "undefined" && Array.isArray(SPECIAL_PACKS)) specs = SPECIAL_PACKS;
    } catch (e) {}
    let specialIcons = null;
    try {
      if (typeof SPECIAL_ICONS !== "undefined") specialIcons = SPECIAL_ICONS;
    } catch (e) {}
    for (const sp of specs) {
      if (!Array.isArray(sp)) continue;
      const id = sp[0],
        name = sp[1],
        desc = sp[2] || "";
      if (!id || !name) continue;
      // Fighter (boxing and MMA) is now inside the Combat Sports career: one search entry only
      const fighterEntry = id === "fighter";
      const icon = fighterEntry ? "emoji/1f94a.png" : (specialIcons && specialIcons[id]) || "special/" + id + ".png";
      addEntry(
        ix,
        "Careers",
        fighterEntry ? "Combat Sports" : name,
        fighterEntry ? "Boxing, MMA, kickboxing, Muay Thai, wrestling and more · Special career" : desc + " · Special career",
        icon,
        () => {
          if (fighterEntry) {
            try {
              if (window.FL_COMBAT && typeof window.FL_COMBAT.open === "function") return window.FL_COMBAT.open();
            } catch (e) {}
          }
          // The Occupation merge script places special career packs directly in Occupation.
          runGlobal("openOccupation");
          after(() => focusRow(findRow(fighterEntry ? '[data-pack="fighter"], #spCombat' : '[data-pack="' + id + '"]')));
        },
        { keywords: "career special job " + (fighterEntry ? "fighter combat sports boxing mma" : id) },
      );
    }

    // ---- activities
    let acts = STATIC_ACTIVITIES;
    try {
      if (Array.isArray(window.FL_ACT_LIST) && window.FL_ACT_LIST.length) acts = window.FL_ACT_LIST;
    } catch (e) {}
    for (const a of acts) {
      if (!Array.isArray(a)) continue;
      const id = a[0],
        name = a[1],
        desc = a[2] || "";
      if (!id || !name) continue;
      addEntry(
        ix,
        "Activities",
        name,
        desc,
        ACT_ICONS[id] || "emoji/2728.png",
        () => {
          runGlobal("openActivities");
          after(() => {
            const r = findRow('[data-act="' + id + '"]');
            if (r && !r.classList.contains("dis")) r.click();
            else focusRow(r);
          });
        },
        { keywords: "activity activity " + id },
      );
    }
    for (const m of MB_ITEMS) {
      const id = m[0],
        name = m[1],
        desc = m[2];
      addEntry(
        ix,
        "Activities",
        name,
        desc + " · Mind & Body",
        "mind/" + id + ".png",
        () => {
          runGlobal("openActivities");
          runGlobal("openMindBodyAct");
          after(() => {
            const r = findRow('[data-mb="' + id + '"]');
            if (r && !r.classList.contains("dis")) r.click();
            else focusRow(r);
          });
        },
        { keywords: "mind body activity " + id },
      );
    }

    // ---- people, properties, vehicles, businesses, belongings
    if (S) {
      (Array.isArray(S.parents) ? S.parents : []).forEach((p, i) => {
        if (!p || p.dead) return;
        addEntry(
          ix,
          "People",
          personName(p),
          (p.role || "Parent") + " · Your parent",
          "emoji/1f465.png",
          () => openRelation("openParent", i, '[data-p="' + i + '"]'),
          { keywords: "parent mother father mom dad family " + (p.role || "") },
        );
      });
      (Array.isArray(S.family) ? S.family : []).forEach((p, i) => {
        if (!p || p.dead) return;
        const role = safeText(
          (x) => {
            try {
              return relTitle(x);
            } catch (e) {
              return "";
            }
          },
          p,
          "",
        );
        addEntry(
          ix,
          "People",
          personName(p),
          (role || "Family") + " · Your family",
          "emoji/1f465.png",
          () => openRelation("openRelative", i, '[data-fam="' + i + '"]'),
          { keywords: "family relative sibling child " + p.kind + " " + role },
        );
      });
      (Array.isArray(S.friends) ? S.friends : []).forEach((p, i) => {
        if (!p) return;
        addEntry(
          ix,
          "People",
          personName(p),
          "Friend" + (p.best ? " · Best friend" : "") + (p.away ? " · Moved away" : ""),
          "emoji/1f91d.png",
          () => openRelation("openFriend", i, '[data-fr="' + i + '"]'),
          { keywords: "friend bestie buddy" },
        );
      });
      (Array.isArray(S.lovers) ? S.lovers : []).forEach((p, i) => {
        if (!p) return;
        const role = safeText(
          (x) => {
            try {
              return loverTitle(x);
            } catch (e) {
              return "";
            }
          },
          p,
          "Partner",
        );
        addEntry(
          ix,
          "People",
          personName(p),
          role,
          "love/date.png",
          () => {
            runGlobal("openRelationships");
            const fn = window.openLover;
            if (typeof fn === "function") {
              try {
                fn(i);
                return;
              } catch (e) {}
            }
            after(() => {
              const r = findRow('[data-lover="' + i + '"]');
              if (r) r.click();
            });
          },
          { keywords: "partner lover spouse wife husband boyfriend girlfriend crush " + role },
        );
      });
      (Array.isArray(S.pets) ? S.pets : []).forEach((p, i) => {
        if (!p) return;
        addEntry(
          ix,
          "People",
          p.name || "Pet",
          (p.species || "Pet") + (p.breed ? " · " + p.breed : ""),
          "emoji/1f436.png",
          () => {
            runGlobal("openRelationships");
            const fn = window.openPet;
            if (typeof fn === "function") {
              try {
                fn(i);
                return;
              } catch (e) {}
            }
            after(() => {
              const r = findRow('[data-pet="' + i + '"]');
              if (r) r.click();
            });
          },
          { keywords: "pet dog cat animal " + (p.species || "") + " " + (p.breed || "") },
        );
      });
      (Array.isArray(S.props) ? S.props : []).forEach((p, i) => {
        if (!p) return;
        const label = p.title || p.name || "Property";
        const sub = (p.addr || "") + (p.forSale ? (p.addr ? " · " : "") + "For sale " + fmtMoney(p.forSale.price) : "");
        addEntry(
          ix,
          "Properties",
          label,
          sub || "Property",
          "houses/" + (p.sprite || "home-01") + ".png",
          () => {
            runGlobal("openAssets");
            runGlobal("openProperties");
            const fn = window.openPropertyScreen;
            if (typeof fn === "function") {
              try {
                fn(p);
                return;
              } catch (e) {}
            }
            after(() => {
              const r = findRow('[data-own="' + i + '"]');
              if (r) r.click();
            });
          },
          { keywords: "property house home real estate " + (p.addr || "") },
        );
      });
      (Array.isArray(S.cars) ? S.cars : []).forEach((c, i) => {
        if (!c) return;
        let img = "emoji/1f697.png";
        try {
          img = carImg(c) || img;
        } catch (e) {}
        addEntry(
          ix,
          "Vehicles",
          carNameOf(c),
          (c.rentalId ? "Rented · " : "") + "Vehicle · " + fmtMoney(carValueOf(c)),
          img,
          () => {
            runGlobal("openAssets");
            const fn = window.openCar;
            if (typeof fn === "function") {
              try {
                fn(c);
                return;
              } catch (e) {}
            }
            after(() => {
              const r = findRow('[data-car="' + i + '"]');
              if (r) r.click();
            });
          },
          { keywords: "car vehicle auto " + (c.make || "") + " " + (c.model || "") + " " + (c.color || "") },
        );
      });
      (Array.isArray(S.biz) ? S.biz : []).forEach((b, i) => {
        if (!b) return;
        let img = "emoji/1f4bc.png";
        try {
          img = bizIco(b) || img;
        } catch (e) {}
        addEntry(
          ix,
          "Businesses",
          b.name || "Business",
          b.n ? `${b.n} staff · Business` : "Business",
          img,
          () => {
            runGlobal("openActivities");
            runGlobal("openBusiness");
            const fn = window.openBizDetail;
            if (typeof fn === "function") {
              try {
                fn(b);
                return;
              } catch (e) {}
            }
            after(() => {
              const r = findRow('[data-biz="' + i + '"]');
              if (r) r.click();
            });
          },
          { keywords: "business company " + (b.name || "") },
        );
      });
      (Array.isArray(S.paintings) ? S.paintings : []).forEach((p, i) => {
        if (!p) return;
        let img = "emoji/1f3a8.png";
        try {
          img = artImg(p) || img;
        } catch (e) {}
        addEntry(
          ix,
          "Belongings",
          p.title || "Painting",
          "Painting · " + fmtMoney(artValueOf(p)),
          img,
          () => {
            runGlobal("openAssets");
            after(() => {
              const r = findRow('[data-art="' + i + '"]');
              if (r) r.click();
            });
          },
          { keywords: "painting art inventory belonging " + (p.title || "") + " " + (p.medium || "") },
        );
      });
      (Array.isArray(S.heirlooms) ? S.heirlooms : []).forEach((h, i) => {
        if (!h) return;
        let img = "emoji/1f4dc.png";
        try {
          img = hlImg(h.sprite) || img;
        } catch (e) {}
        addEntry(
          ix,
          "Belongings",
          h.name || "Heirloom",
          "Heirloom · Worth " + fmtMoney(h.value || 0),
          img,
          () => {
            runGlobal("openAssets");
            after(() => {
              const r = findRow('[data-heir="' + i + '"]');
              if (r) r.click();
            });
          },
          { keywords: "heirloom inventory belonging " + (h.name || "") },
        );
      });
    }

    // ---- settings
    for (const s of SETTINGS_OPTS) {
      const key = s[0],
        name = s[1],
        desc = s[2] || "Game setting",
        kw = s[3] || "";
      addEntry(
        ix,
        "Settings",
        name,
        desc,
        "menu/gear.png",
        () => {
          if (window.SETTINGS_UI && typeof SETTINGS_UI.openSettings === "function") SETTINGS_UI.openSettings();
          else runGlobal("openMainMenu");
          after(() => focusRow(findRow('[data-st="' + key + '"]')), 90);
        },
        { keywords: "setting option settings " + key + " " + kw },
      );
    }
    addEntry(
      ix,
      "Menus",
      "Settings",
      "All game settings",
      "menu/gear.png",
      () => {
        if (window.SETTINGS_UI && typeof SETTINGS_UI.openSettings === "function") SETTINGS_UI.openSettings();
        else runGlobal("openMainMenu");
      },
      { quick: true, keywords: "settings options preferences" },
    );
    addEntry(ix, "Menus", "Main Menu", "Saves, lives and configuration", "menu/gear.png", () => runGlobal("openMainMenu"), {
      keywords: "menu pause home",
    });
    addEntry(
      ix,
      "Menus",
      "Save & System",
      "Saves, autosave, backups and appearance",
      "ui/ws-save.png",
      () => {
        if (window.FL_SETTINGS_HUB && typeof FL_SETTINGS_HUB.open === "function") FL_SETTINGS_HUB.open();
        else runGlobal("openMainMenu");
      },
      { keywords: "save autosave backup export import system storage performance" },
    );
    addEntry(ix, "Menus", "Themes", "Change the look of the game", "menu/moon-crescent.png", () => runGlobal("openThemes"), {
      keywords: "theme dark light style look",
    });
    addEntry(
      ix,
      "Menus",
      "Content Packs",
      "Switch mods and content packs on or off",
      "ui/ws-content.png",
      () => {
        if (window.CONTENT_PACKS && typeof CONTENT_PACKS.open === "function") CONTENT_PACKS.open();
        else runGlobal("openMainMenu");
      },
      { keywords: "mods content packs loader" },
    );
    addEntry(
      ix,
      "Menus",
      "Mod Loader",
      "Mods, install and switches",
      "ui/ws-modloader.png",
      () => {
        if (window.MOD_LOADER && typeof MOD_LOADER.open === "function") MOD_LOADER.open("mods");
        else runGlobal("openModSettings");
      },
      { keywords: "mods mod loader install" },
    );
    addEntry(
      ix,
      "Menus",
      "Update Log",
      "What changed and what features exist",
      "emoji/1f4dc.png",
      () => {
        if (window.UPDATE_LOG && typeof UPDATE_LOG.open === "function") UPDATE_LOG.open();
        else runGlobal("openMainMenu");
      },
      { keywords: "updates changes news changelog features" },
    );
    return ix;
  }

  function ensureSearch() {
    if (searchEl && searchEl.isConnected) return;
    if (!phone) return;
    searchEl = doc.createElement("div");
    searchEl.className = "sui-search-wrap";
    searchEl.id = "suiSearch";
    searchEl.innerHTML =
      '<div class="sui-search" role="dialog" aria-modal="true" aria-label="Search">' +
      '<div class="sui-search-bar">' +
      SEARCH_SVG +
      '<input id="suiSearchInput" type="search" placeholder="Search places, people, careers, settings..." autocomplete="off" spellcheck="false" enterkeyhint="search">' +
      '<button type="button" class="sui-search-close" aria-label="Close search">&times;</button>' +
      "</div>" +
      '<div class="sui-search-list" id="suiSearchList"></div>' +
      "</div>";
    phone.appendChild(searchEl);
    searchInput = searchEl.querySelector("input");
    searchListEl = searchEl.querySelector(".sui-search-list");
    searchEl.addEventListener("mousedown", (e) => {
      if (e.target === searchEl) closeSearch();
    });
    searchEl.querySelector(".sui-search-close").onclick = closeSearch;
    searchInput.addEventListener("input", () => {
      searchSel = 0;
      renderResults();
    });
    searchInput.addEventListener("keydown", onSearchKey);
    searchListEl.addEventListener("click", (e) => {
      const it = e.target && e.target.closest ? e.target.closest(".sui-search-item") : null;
      if (it) chooseResult(+it.dataset.i);
    });
    searchListEl.addEventListener("mousemove", (e) => {
      const it = e.target && e.target.closest ? e.target.closest(".sui-search-item") : null;
      if (it && +it.dataset.i !== searchSel) {
        searchSel = +it.dataset.i;
        paintSearchSel();
      }
    });
  }

  function scoreEntry(e, tokens, q) {
    if (!e.search) return 0;
    for (const t of tokens) if (!e.search.includes(t)) return 0;
    let sc = 10;
    if (e.ntitle === q) sc += 100;
    else if (e.ntitle.startsWith(q)) sc += 60;
    else if (e.ntitle.includes(q)) sc += 35;
    if (e.cat === "Places") sc += 6;
    else if (e.cat === "Menus") sc += 2;
    return sc;
  }

  function renderResults() {
    if (!searchListEl) return;
    const q = norm(searchInput ? searchInput.value : "");
    let list;
    let quick = false;
    if (!q) {
      quick = true;
      list = searchIndex.filter((e) => e.quick).slice(0, 12);
    } else {
      const tokens = q.split(" ").filter(Boolean);
      list = searchIndex
        .map((e) => ({ e, s: scoreEntry(e, tokens, q) }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s || a.e.ord - b.e.ord)
        .slice(0, 60)
        .map((x) => x.e);
    }
    searchResults = list;
    if (searchSel >= list.length) searchSel = Math.max(0, list.length - 1);
    let html = quick ? '<div class="sui-search-sec">Quick links</div>' : "";
    html += list
      .map(
        (e, i) =>
          `<div class="sui-search-item${i === searchSel ? " on" : ""}" data-i="${i}">` +
          `<img src="${esc(e.icon)}" alt=""${FALLBACK_ICON}>` +
          `<div class="st"><b>${esc(e.title)}</b><span>${esc(e.sub)}</span></div>` +
          `<span class="tag">${esc(e.cat)}</span></div>`,
      )
      .join("");
    if (!list.length) html = '<div class="sui-search-empty">No matches. Try a place, a person, a career or a setting.</div>';
    searchListEl.innerHTML = html;
  }

  function paintSearchSel() {
    if (!searchListEl) return;
    try {
      searchListEl.querySelectorAll(".sui-search-item").forEach((el, i) => el.classList.toggle("on", i === searchSel));
      const cur = searchListEl.querySelector('.sui-search-item[data-i="' + searchSel + '"]');
      if (cur && typeof cur.scrollIntoView === "function") cur.scrollIntoView({ block: "nearest" });
    } catch (e) {}
  }

  function onSearchKey(e) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!searchResults.length) return;
      searchSel = (searchSel + 1) % searchResults.length;
      paintSearchSel();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!searchResults.length) return;
      searchSel = (searchSel - 1 + searchResults.length) % searchResults.length;
      paintSearchSel();
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (searchResults.length) chooseResult(searchSel);
    } else if (e.key === "Escape") {
      e.preventDefault();
      closeSearch();
    }
  }

  function chooseResult(i) {
    const r = searchResults[i];
    if (!r) return;
    closeSearch();
    snd("choice");
    after(() => {
      try {
        r.run();
      } catch (e) {
        console.warn("[smart-ui] search action", e);
      }
    }, 10);
  }

  function onGlobalKey(e) {
    const key = String(e.key || "").toLowerCase();
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (key === "k" || e.code === "KeyK")) {
      e.preventDefault();
      e.stopPropagation();
      toggleSearch();
      return;
    }
    if (searchOpenFlag && key === "escape") {
      e.preventDefault();
      e.stopPropagation();
      closeSearch();
    }
  }

  function openSearch() {
    if (!phone) return;
    ensureSearch();
    searchIndex = buildIndex();
    searchSel = 0;
    if (searchInput) searchInput.value = "";
    renderResults();
    searchEl.classList.add("open");
    searchOpenFlag = true;
    setTimeout(() => {
      try {
        searchInput.focus();
      } catch (e) {}
    }, 30);
  }

  function closeSearch() {
    if (!searchEl) return;
    searchEl.classList.remove("open");
    searchOpenFlag = false;
    try {
      if (searchInput && document.activeElement === searchInput) searchInput.blur();
    } catch (e) {}
  }

  function toggleSearch() {
    if (searchOpenFlag) closeSearch();
    else openSearch();
  }

  // ================================================================== triggers & boot
  function makeSearchBtn(cls) {
    const b = doc.createElement("button");
    b.type = "button";
    b.className = "sui-search-btn " + cls;
    b.setAttribute("aria-label", "Search");
    b.title = "Search (Ctrl+K)";
    b.innerHTML = SEARCH_SVG;
    b.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      openSearch();
    };
    return b;
  }

  function ensureTriggers() {
    if (!phone) return;
    try {
      const top = phone.querySelector(".topbar");
      if (top && !top.querySelector(".sui-top-search")) {
        const b = makeSearchBtn("sui-top-search");
        const fs = top.querySelector("#fsBtn");
        if (fs && fs.parentElement === top) top.insertBefore(b, fs);
        else top.appendChild(b);
        top.classList.add("sui-topbar");
      }
      const head = screenEl && screenEl.querySelector(".s-head");
      if (head && !head.querySelector(".sui-head-search")) {
        head.appendChild(makeSearchBtn("sui-head-search"));
        head.classList.add("sui-has-search");
      }
    } catch (e) {
      console.warn("[smart-ui] triggers", e);
    }
  }

  function onScreenMutation() {
    if (!sListEl) return;
    ensureTriggers();
    const key = screenKey();
    if (key !== currentKey) {
      if (currentKey) {
        const old = mem.get(currentKey);
        if (old) old.autoCtrl = ""; // returning to this screen should restore its saved control
      }
      currentKey = key;
    }
    const m = key ? mem.get(key) : null;
    if (m) {
      restoring = true;
      try {
        if (m.scroll > 0 && sListEl.scrollTop !== m.scroll) {
          try {
            sListEl.scrollTop = m.scroll;
          } catch (e) {}
        }
        if (m.ctrl && m.autoCtrl !== m.ctrl.key) {
          const el = findCtrl(m.ctrl);
          if (el) {
            m.autoCtrl = m.ctrl.key;
            if (!ctrlActive(el)) {
              try {
                el.click();
              } catch (e) {}
              restoring = false;
              return;
            }
          }
        }
      } finally {
        restoring = false;
        renderBulkState();
      }
    } else {
      renderBulkState();
    }
  }

  function boot() {
    if (booted) return;
    phone = doc.querySelector(".phone");
    screenEl = $id("screen");
    sListEl = $id("sList");
    sTitleEl = $id("sTitle");
    sSubEl = $id("sSub");
    if (!phone || !screenEl || !sListEl || !sTitleEl) {
      setTimeout(boot, 100);
      return;
    }
    booted = true;
    injectCSS();
    ensureSearch();
    ensureBulkUI();
    ensureTriggers();
    sListEl.addEventListener("scroll", onScroll, { passive: true });
    sListEl.addEventListener("click", onListClickCapture, true);
    try {
      new MutationObserver(onScreenMutation).observe(sListEl, { childList: true });
    } catch (e) {}
    try {
      new MutationObserver(() => {
        if (screenEl && !screenEl.classList.contains("open")) {
          if (bulkActive) exitBulk();
          if (currentKey) {
            const cm = mem.get(currentKey);
            if (cm) cm.autoCtrl = "";
          }
        }
      }).observe(screenEl, { attributes: true, attributeFilter: ["class"] });
    } catch (e) {}
    doc.addEventListener("keydown", onGlobalKey, true);
    currentKey = screenKey();
    renderBulkState();
    console.log("[smart-ui] loaded");
  }

  window.FL_SMART_UI = {
    open: openSearch,
    close: closeSearch,
    toggle: toggleSearch,
    openSearch,
    memory: mem,
    get key() {
      return currentKey;
    },
    bulk: {
      enter: enterBulk,
      exit: exitBulk,
      get active() {
        return bulkActive;
      },
      selected: () => [...bulkKeys],
    },
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
