/* [mod] Weapon Attachments: Ghost shop + customizer for NaBlooLife.
 * - Lil Ray, Gun Store, Mr. Ortiz and Viper sell the new weapons.json catalog (new PNGs/names);
 *   no mags, attachments or kits in those shops (attachments are sold only by Ghost).
 * - Every attachment from weapons-data.js is sold by Ghost (Gun Dealers > Ghost) with its PNG.
 * - Opening a gun (Review & Customize) shows only the slots the weapon accepts
 *   (e.g. Glock: Optic, Magazine, Switch; AR: Optic, Backgrip, Front Grip, Magazine;
 *   AK/pistols: Magazine). The customizer only installs parts you already own.
 * - Every attachment adds power; FL_ARMS.power()/carried()/stats() include the bonus.
 * - Draws the assembled gun with unsorted/weapon-attachments.js (same anchors as weapons.json).
 * Does not modify arms.js. API: window.FL_WEAPON_ATTACH_GAME
 */
(() => {
  "use strict";
  if (window.FL_WEAPON_ATTACH_GAME) return;

  const TITLE = "Weapon Attachments";
  const ICON = "emoji/1f527.png";
  const KINDS = ["optic", "backgrip", "frontgrip", "mag", "switch", "stock"];
  const KIND_LABEL = {
    optic: "Optic",
    backgrip: "Backgrip",
    frontgrip: "Front Grip",
    mag: "Magazine",
    switch: "Switch",
    stock: "Stock",
  };
  const KIND_ICON = {
    optic: "emoji/1f52d.png",
    backgrip: "emoji/1f9b4.png",
    frontgrip: "emoji/1f6dc.png",
    mag: "emoji/1f4e6.png",
    switch: "emoji/26a1.png",
    stock: "emoji/1f9f1.png",
  };

  // Old arms.js gun id -> id in weapons.json. Guns without an equivalent stay plain.
  const OLD_TO_NEW = {
    glock01: "glock-17",
    glock02: "glock-19-gen-4",
    glock03: "glock-26",
    glock04: "glock-43",
    glock05: "glock-34",
    glock06: "glock-19x",
    glock07: "glock-19",
    glock08: "glock-17-gen-5",
    glock09: "glock-19-gen-5-two-tone",
    glock10: "glock-17-gen-3",
    glock11: "glock-19-gen-4-two-tone",
    glock12: "glock-22",
    m1911: "m1911",
    m1911w: "m1911",
    m1911c: "m1911",
    b92: "beretta-92fs",
    b92b: "beretta-92fs",
    b92c: "beretta-92fs",
    ppk: "walther-ppk",
    cz75: "cz-75-sp-01",
    p226: "sig-p320",
    usp: "hk-usp",
    mak: "makarov-pm",
    draco: "aks-74u",
    mdraco: "aks-74u",
    akm: "akm",
    akml: "akm",
    akmd: "akm",
    akms: "akms",
    akmsw: "akms",
    ak74p: "ak-74",
    ak74p2: "ak-74",
    ak74: "ak-74",
    ak74f: "ak-74",
    ak74m: "ak-74m",
    aks74u: "aks-74u",
    aks74uw: "aks-74u",
    akth: "type-56",
    ak12: "ak-12",
    ak103: "ak-103",
    akt: "ak-74m",
    akmod: "ak-74m",
    akr: "ak-74m",
    akrec: "ak-74m",
    rpk: "rpk",
    rpkb: "rpk",
    m4: "m4a1",
    m16: "m16a1",
    hk416: "hk416",
  };

  let loading = false;
  let observer = null;
  let origStats = null;
  let lastGunUid = null;
  let flashMsg = "";
  let cacheData = null;
  let infoCache = new Map();
  let fitsCache = new Map();
  const ui = { uid: null, tab: "customize", filter: "all", slot: null };

  const DATA = () => (typeof window !== "undefined" && window.WEAPONS_DATA) || null;
  const RND = () => (typeof window !== "undefined" && window.FL_WEAPON_ATTACH) || null;
  const ready = () => !!(DATA() && RND());

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function moneyFmt(n) {
    try {
      if (typeof money === "function") return money(n);
    } catch (e) {}
    try {
      if (typeof usd === "function") return usd(n);
    } catch (e) {}
    return "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
  }
  function pct(v) {
    const p = Math.round((Number(v) || 0) * 1000) / 10;
    return (p % 1 === 0 ? p.toFixed(0) : p.toFixed(1)) + "%";
  }
  function hash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h >>> 0);
  }
  function closestEl(node, sel) {
    let n = node;
    while (n && n.nodeType !== 1) n = n.parentNode;
    if (!n) return null;
    if (n.closest) return n.closest(sel);
    while (n && n.nodeType === 1) {
      if (n.matches && n.matches(sel)) return n;
      n = n.parentNode;
    }
    return null;
  }

  // ---------------------------------------------------------------- stats / prices
  function attInfo(id) {
    const data = DATA();
    if (!data || !data.attachments) return null;
    if (cacheData !== data) {
      cacheData = data;
      infoCache = new Map();
      fitsCache = new Map();
    }
    if (infoCache.has(id)) return infoCache.get(id);
    const a = data.attachments[id];
    if (!a) return null;
    const h = hash(id);
    let price = 100;
    let bonus = 0.01;
    if (a.kind === "switch") {
      price = 650 + (h % 4) * 60;
      bonus = 0.06 + (h % 3) * 0.01;
    } else if (a.kind === "optic") {
      const glock = (a.types || []).includes("glock-sight");
      price = glock ? 140 + (h % 6) * 30 : 240 + (h % 6) * 65;
      bonus = glock ? 0.014 + (h % 5) * 0.004 : 0.022 + (h % 5) * 0.006;
    } else if (a.kind === "backgrip") {
      price = 120 + (h % 6) * 25;
      bonus = 0.014 + (h % 5) * 0.004;
    } else if (a.kind === "frontgrip") {
      price = 100 + (h % 6) * 25;
      bonus = 0.012 + (h % 5) * 0.004;
    } else if (a.kind === "stock") {
      price = 180 + (h % 5) * 40;
      bonus = 0.016 + (h % 4) * 0.005;
    } else if (a.kind === "mag") {
      let tier = 1;
      if (/drum/i.test(id)) tier = 3;
      else if (/ext/i.test(id)) tier = 2;
      else if (/short/i.test(id)) tier = 0;
      price = [55, 95, 175, 420][tier] + (h % 5) * 10;
      bonus = [0.006, 0.010, 0.017, 0.030][tier] + (h % 3) * 0.002;
    }
    const out = {
      id: id,
      name: a.name || id,
      kind: a.kind,
      types: a.types || [],
      png: a.png,
      price: price,
      bonus: Math.round(bonus * 10000) / 10000,
    };
    infoCache.set(id, out);
    return out;
  }
  function allAttIds() {
    const data = DATA();
    return data && data.attachments ? Object.keys(data.attachments) : [];
  }
  function priceOf(id) {
    const i = attInfo(id);
    return i ? i.price : 0;
  }
  function bonusOf(id) {
    const i = attInfo(id);
    return i ? i.bonus : 0;
  }

  // ---------------------------------------------------------------- game state
  function gameState() {
    if (typeof state === "undefined" || !state) return { owned: {} };
    const wa = (state.weaponAttach ||= { v: 1, owned: {} });
    if (!wa.owned || typeof wa.owned !== "object") wa.owned = {};
    return wa;
  }
  function isOwned(id) {
    return !!gameState().owned[id];
  }
  function moneyNow() {
    return typeof state !== "undefined" && state ? Number(state.money) || 0 : 0;
  }
  function mapWeapon(gunOrId) {
    if (gunOrId && typeof gunOrId === "object") {
      if (gunOrId.waWid) return gunOrId.waWid;
      gunOrId = gunOrId.id;
    }
    return OLD_TO_NEW[gunOrId] || null;
  }
  function gunList() {
    if (typeof state === "undefined" || !state || !state.arms || !Array.isArray(state.arms.guns)) return [];
    return state.arms.guns;
  }
  function findGun(uid) {
    if (uid == null || uid === "") return null;
    const list = gunList();
    for (let i = 0; i < list.length; i++) if (String(list[i].uid) === String(uid)) return list[i];
    return null;
  }
  function gunWa(gun) {
    if (!gun || typeof gun !== "object") return { att: {} };
    if (!gun.wa || typeof gun.wa !== "object") gun.wa = { att: {} };
    if (!gun.wa.att || typeof gun.wa.att !== "object") gun.wa.att = {};
    return gun.wa;
  }
  function gunName(gun) {
    try {
      const wid = mapWeapon(gun);
      const d = DATA();
      if (wid && d && d.weapons && d.weapons[wid]) return d.weapons[wid].name || wid;
      if (window.FL_ARMS && typeof FL_ARMS.name === "function") return FL_ARMS.name(gun);
    } catch (e) {}
    return (gun && gun.id) || "Gun";
  }
  function oldGunName(gun) {
    try {
      if (window.FL_ARMS && typeof FL_ARMS.name === "function") return FL_ARMS.name(gun);
    } catch (e) {}
    return (gun && gun.id) || "";
  }
  function rawPower(gun) {
    try {
      if (origStats) {
        const s = origStats(gun);
        if (s && typeof s.power === "number") return s.power;
      }
      const d = window.FL_ARMS && FL_ARMS.def ? FL_ARMS.def(gun.id) : null;
      return (d && Number(d.power)) || 0;
    } catch (e) {
      return 0;
    }
  }
  function accepts(data, wid, kind, id) {
    const w = data && data.weapons && data.weapons[wid];
    if (!w) return false;
    const a = data.attachments[id];
    if (!a || a.kind !== kind) return false;
    const acc = (w.accepts && w.accepts[kind]) || [];
    if (!acc.length || !(a.types || []).some((t) => acc.includes(t))) return false;
    if ((w.exclude || []).includes(id)) return false;
    return true;
  }
  function slotKinds(wid) {
    const data = DATA();
    const R = RND();
    if (!data || !data.weapons || !data.weapons[wid] || !R) return [];
    return KINDS.filter((k) => R.compatible(data, wid, k).length > 0);
  }
  function bonusFor(gun) {
    const data = DATA();
    if (!gun || !data || !data.attachments) return 0;
    const wid = mapWeapon(gun);
    if (!wid || !data.weapons[wid]) return 0;
    const att = gunWa(gun).att;
    let total = 0;
    for (const kind of Object.keys(att)) {
      const id = att[kind];
      if (!id || !accepts(data, wid, kind, id)) continue;
      total += bonusOf(id);
    }
    return Math.round(total * 10000) / 10000;
  }
  function totalPower(gun) {
    return rawPower(gun) + bonusFor(gun);
  }
  function ownedGuns() {
    const data = DATA();
    return gunList()
      .filter((g) => {
        const wid = mapWeapon(g);
        return !!(wid && (!data || (data.weapons && data.weapons[wid])));
      })
      .map((g) => ({ uid: g.uid, gun: g, wid: mapWeapon(g), name: gunName(g), power: totalPower(g), bonus: bonusFor(g) }));
  }

  // ---------------------------------------------------------------- buy / equip
  function buy(id) {
    const info = attInfo(id);
    if (!info) return { ok: false, error: "unknown" };
    const st = gameState();
    if (st.owned[id]) return { ok: true, already: true, id: id };
    const cost = info.price;
    if (moneyNow() < cost) return { ok: false, error: "money", cost: cost, id: id };
    if (typeof state !== "undefined" && state) state.money = (Number(state.money) || 0) - cost;
    st.owned[id] = true;
    try {
      if (typeof renderStats === "function") renderStats();
    } catch (e) {}
    try {
      if (typeof chaChing === "function") chaChing();
    } catch (e) {}
    return { ok: true, id: id, cost: cost };
  }
  function equip(uid, kind, id) {
    const gun = findGun(uid);
    if (!gun) return { ok: false, error: "gun" };
    const data = DATA();
    const wid = mapWeapon(gun);
    if (!data || !wid || !data.weapons[wid]) return { ok: false, error: "data" };
    const wa = gunWa(gun);
    if (!id) {
      delete wa.att[kind];
      return { ok: true };
    }
    if (!accepts(data, wid, kind, id)) return { ok: false, error: "incompatible" };
    if (!isOwned(id)) return { ok: false, error: "not-owned" };
    wa.att[kind] = id;
    return { ok: true, id: id };
  }
  function buyEquip(uid, kind, id) {
    if (!isOwned(id)) {
      const b = buy(id);
      if (!b.ok) return b;
    }
    return equip(uid, kind, id);
  }

  // ---------------------------------------------------------------- FL_ARMS power hook
  function hookArms() {
    const FA = window.FL_ARMS;
    if (!FA || FA.__waHook) return;
    FA.__waHook = true;
    origStats = FA.stats;
    const origPower = FA.power;
    const origCarried = FA.carried;
    const origOpen = FA.open;
    try {
      FA.stats = function (gun) {
        const s = origStats(gun);
        if (!gun || !mapWeapon(gun)) return s;
        const b = bonusFor(gun);
        if (!b) return s;
        return Object.assign({}, s, { power: (Number(s.power) || 0) + b, attachmentBonus: b });
      };
      FA.power = function () {
        const g = typeof FA.carriedRaw === "function" ? FA.carriedRaw() : null;
        if (g && mapWeapon(g)) return rawPower(g) + bonusFor(g);
        return origPower.apply(this, arguments);
      };
      FA.carried = function () {
        const c = origCarried.apply(this, arguments);
        if (!c) return c;
        const g = typeof FA.carriedRaw === "function" ? FA.carriedRaw() : null;
        if (g && mapWeapon(g)) {
          const b = bonusFor(g);
          c.bonus = b;
          c.power = rawPower(g) + b;
        }
        return c;
      };
      if (typeof origOpen === "function") {
        FA.open = function () {
          const r = origOpen.apply(this, arguments);
          setTimeout(() => {
            try {
              scanList();
            } catch (e) {}
          }, 0);
          return r;
        };
      }
    } catch (e) {
      console.warn("[weapon-attachments] arms hook", e);
    }
  }

  // ---------------------------------------------------------------- canvas preview
  function newGunPng(gun) {
    const data = DATA();
    const wid = mapWeapon(gun);
    return wid && data && data.weapons && data.weapons[wid] ? data.weapons[wid].png : null;
  }
  function applyGunImage(img, gun) {
    if (!img || !gun) return;
    const png = newGunPng(gun);
    if (png) img.src = png;
  }
  function fixArsenalGunImages() {
    if (typeof sList === "undefined" || !sList || typeof sList.querySelectorAll !== "function") return;
    sList.querySelectorAll("[id^='aG_']").forEach((r) => {
      const uid = Number(String(r.id).slice(3));
      if (isNaN(uid)) return;
      const gun = findGun(uid);
      if (!gun) return;
      const im = r.querySelector("img");
      if (!im) return;
      const png = newGunPng(gun);
      if (png) {
        im.src = png;
        if (im.classList && !im.classList.contains("gunpic")) im.classList.add("gunpic");
        const b = r.querySelector(".t b");
        if (b) b.textContent = gunName(gun);
      }
    });
  }

  function drawPreview(canvas, gun) {
    const data = DATA();
    const R = RND();
    if (!canvas || !gun || !data || !R) return Promise.resolve(false);
    const wid = mapWeapon(gun);
    if (!wid || !data.weapons[wid]) return Promise.resolve(false);
    try {
      const atts = Object.assign({}, gunWa(gun).att);
      return Promise.resolve(R.draw(canvas, data, wid, atts, {}))
        .then(() => true)
        .catch(() => false);
    } catch (e) {
      return Promise.resolve(false);
    }
  }

  // ---------------------------------------------------------------- data / scripts loader
  function ensure(cb) {
    if (ready()) return cb();
    if (typeof document !== "undefined" && document.head) {
      if (!document.querySelector('script[data-wa="renderer"]')) {
        const a = document.createElement("script");
        a.src = "weapon-attachments.js?v=10";
        a.dataset.wa = "renderer";
        document.head.append(a);
      }
      if (!document.querySelector('script[data-wa="data"]')) {
        const b = document.createElement("script");
        b.src = "../weapons-data.js?v=10";
        b.dataset.wa = "data";
        document.head.append(b);
      }
    }
    let tries = 0;
    const wait = () => {
      if (ready()) return cb();
      if (tries++ > 120) return;
      setTimeout(wait, 60);
    };
    wait();
  }
  function open(uid, slot) {
    if (loading) return;
    loading = true;
    ensure(() => {
      loading = false;
      show(uid);
      if (slot) {
        ui.slot = slot;
        render();
      }
    });
  }
  function openForGun(uid, slot) {
    open(uid == null ? null : String(uid), slot || null);
  }

  // ---------------------------------------------------------------- styles
  function injectStyles() {
    if (typeof document === "undefined" || document.getElementById("waGameStyles")) return;
    const st = document.createElement("style");
    st.id = "waGameStyles";
    st.textContent = `
      #waGame{position:fixed;inset:0;z-index:99999;background:#14151aee;color:#e8e9ee;display:flex;flex-direction:column;font:14px system-ui,Segoe UI,Arial,sans-serif}
      #waGame *{box-sizing:border-box}
      .wa-head{display:flex;gap:8px;align-items:center;padding:10px 14px;border-bottom:1px solid #33363f;flex-wrap:wrap;background:#1c1e25}
      .wa-head b.wa-title{font-size:16px;margin-right:6px}
      .wa-tab{background:#242731;color:#cbd1dc;border:1px solid #33363f;border-radius:8px;padding:7px 12px;cursor:pointer;font-weight:700}
      .wa-tab.sel{background:#3b6ef6;color:#fff;border-color:#3b6ef6}
      .wa-money{margin-left:auto;color:#9fe3a5;font-weight:700;white-space:nowrap}
      .wa-close{background:#242731;color:#e8e9ee;border:1px solid #33363f;border-radius:8px;padding:7px 12px;cursor:pointer}
      #waBody{flex:1;overflow:auto;padding:14px}
      .wa-cols{display:flex;gap:18px;flex-wrap:wrap;align-items:flex-start;justify-content:center}
      .wa-left{flex:1 1 320px;min-width:280px;max-width:520px;display:flex;flex-direction:column;gap:10px}
      .wa-right{flex:1 1 360px;min-width:280px;max-width:560px;display:flex;flex-direction:column;gap:8px}
      .wa-stage{background:transparent;border-radius:12px;padding:12px;display:flex;justify-content:center;align-items:center;min-height:200px}
      .wa-stage canvas,#waDetailCanvas{max-width:100%;height:auto;max-height:210px}
      .wa-power{background:#20232b;border:1px solid #33363f;border-radius:10px;padding:10px 12px;line-height:1.45}
      .wa-power b{color:#fff}
      .wa-plus{color:#7ee787;font-weight:700}
      .wa-note{color:#9aa0ad;font-size:12px;margin-top:3px}
      .wa-guns{display:flex;flex-direction:column;gap:8px;margin-top:8px}
      .wa-gunpick{display:flex;align-items:center;gap:10px;text-align:left;background:#242731;border:1px solid #33363f;border-radius:10px;padding:10px 12px;color:#e8e9ee;cursor:pointer;font:inherit}
      .wa-gunpick:hover{border-color:#5b7cfa}
      .wa-gunpick small{display:block;color:#9aa0ad}
      .wa-gunpick span.wa-pw{margin-left:auto;color:#7ee787;font-weight:700;white-space:nowrap}
      .wa-gunsel{width:100%;background:#242731;color:#e8e9ee;border:1px solid #33363f;border-radius:8px;padding:8px;font:inherit}
      .wa-slots{display:flex;flex-direction:column;gap:7px}
      .wa-slot{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:#242731;border:1px solid #33363f;border-radius:10px;padding:8px 10px;color:#e8e9ee;cursor:pointer;font:inherit}
      .wa-slot:hover,.wa-slot.sel{border-color:#5b7cfa;background:#2a2e3a}
      .wa-slot img{width:56px;height:40px;object-fit:contain;flex:0 0 auto;background:#1b1d23;border-radius:6px}
      .wa-slot-ico{width:56px;height:40px;display:flex;align-items:center;justify-content:center;font-size:20px;background:#1b1d23;border-radius:6px;flex:0 0 auto}
      .wa-slot-t{display:flex;flex-direction:column;min-width:0}
      .wa-slot-t b{font-size:13px}
      .wa-slot-t small{color:#9aa0ad;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:250px}
      .wa-chev{margin-left:auto;color:#9aa0ad;font-size:18px}
      .wa-picker{background:#1b1e25;border:1px solid #3a3f4b;border-radius:12px;padding:10px;margin-top:4px;display:flex;flex-direction:column;gap:6px}
      .wa-picker-head{display:flex;align-items:center;gap:8px;margin-bottom:2px}
      .wa-picker-head b{font-size:14px}
      .wa-picker-head span{color:#9aa0ad;font-size:11px;flex:1}
      .wa-picker-head button{background:#242731;color:#e8e9ee;border:1px solid #33363f;border-radius:8px;padding:3px 9px;cursor:pointer}
      .wa-opt{display:flex;align-items:center;gap:9px;background:#242731;border:1px solid #33363f;border-radius:8px;padding:6px 8px}
      .wa-opt.eq{border-color:#3fb950}
      .wa-opt img{width:50px;height:36px;object-fit:contain;background:#1a1c22;border-radius:5px;flex:0 0 auto}
      .wa-opt-t{display:flex;flex-direction:column;min-width:0;flex:1}
      .wa-opt-t b{font-size:12px}
      .wa-opt-t small{color:#9aa0ad;font-size:11px}
      .wa-opt button,.wa-card button.buy{background:#3b6ef6;color:#fff;border:0;border-radius:7px;padding:6px 10px;font-weight:700;cursor:pointer;white-space:nowrap}
      .wa-opt button:disabled,.wa-card button.buy:disabled{background:#3a3f4b;color:#8b93a1;cursor:not-allowed}
      .wa-opt button.wa-remove{background:#4b2a30;color:#ffd7dc}
      .wa-eq{color:#7ee787;font-weight:700;font-size:12px;white-space:nowrap}
      .wa-shop-top{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
      .wa-chip{background:#242731;color:#cbd1dc;border:1px solid #33363f;border-radius:999px;padding:6px 11px;cursor:pointer;font-size:12px;font-weight:700}
      .wa-chip.sel{background:#3b6ef6;color:#fff;border-color:#3b6ef6}
      .wa-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:9px}
      .wa-card{display:flex;align-items:center;gap:9px;background:#20232b;border:1px solid #33363f;border-radius:10px;padding:8px}
      .wa-card>img{width:64px;height:46px;object-fit:contain;background:#1a1c22;border-radius:6px;flex:0 0 auto}
      .wa-card-t{display:flex;flex-direction:column;min-width:0;flex:1}
      .wa-card-t b{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .wa-card-t small{font-size:11px;color:#9aa0ad;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .wa-card-t small.wa-fits{color:#7f8896}
      .wa-card-foot{display:flex;flex-direction:column;align-items:flex-end;gap:5px;flex:0 0 auto}
      .wa-price{font-size:12px;font-weight:700;color:#9fe3a5;white-space:nowrap}
      .wa-owned{font-size:11px;font-weight:700;color:#7ee787;white-space:nowrap}
      .wa-pad{padding:6px 2px}
      .wa-empty{background:#20232b;border:1px solid #33363f;border-radius:10px;padding:14px;color:#cbd1dc;line-height:1.5}
      .wa-empty button{display:inline-block;margin-top:8px;background:#3b6ef6;color:#fff;border:0;border-radius:8px;padding:8px 12px;font-weight:700;cursor:pointer}
      #waMsg{background:#3b2427;color:#ffd7dc;border:1px solid #6b343b;border-radius:8px;padding:8px 10px;margin-bottom:10px}
      @media(max-width:680px){.wa-card{min-height:64px}.wa-head b.wa-title{font-size:14px}.wa-money{margin-left:0;width:100%;order:5}}
    `;
    document.head.appendChild(st);
  }

  // ---------------------------------------------------------------- overlay render
  function fitsText(id) {
    const data = DATA();
    if (!data || !data.attachments || !data.attachments[id]) return "";
    if (fitsCache.has(id)) return fitsCache.get(id);
    const a = data.attachments[id];
    const names = [];
    for (const wid of Object.keys(data.weapons || {})) {
      const w = data.weapons[wid];
      const acc = (w.accepts && w.accepts[a.kind]) || [];
      if (!acc.length || !(a.types || []).some((t) => acc.includes(t))) continue;
      if ((w.exclude || []).includes(id)) continue;
      names.push(w.name || wid);
    }
    let txt;
    if (!names.length) txt = "No compatible weapon";
    else if (names.length <= 4) txt = "Fits: " + names.join(", ");
    else txt = "Fits: " + names.slice(0, 4).join(", ") + " +" + (names.length - 4) + " more";
    fitsCache.set(id, txt);
    return txt;
  }

  function gunPickerHtml() {
    const list = ownedGuns();
          if (!list.length) {
      return `<div class="wa-empty"><b>No compatible gun in your arsenal.</b><br>Buy a Glock, AK, AR or pistol from Gun Dealers first, then come back to install attachments and raise its power.<br><br>Parts are sold by <b>Ghost</b> (Gun Dealers &gt; Ghost).</div>`;
    }
    let h = `<div class="wa-empty" style="margin-bottom:10px"><b>Choose one of your guns</b><br>Only compatible slots are shown for each weapon.</div><div class="wa-guns">`;
    for (const x of list) {
      h += `<button type="button" class="wa-gunpick" data-wa-gun="${esc(x.uid)}"><span>${esc(x.name)}<small>Accepts: ${slotKinds(x.wid).map((k) => KIND_LABEL[k]).join(", ") || "none"}</small></span><span class="wa-pw">${pct(x.power)}</span><span class="wa-chev">›</span></button>`;
    }
    return h + "</div>";
  }

  function slotPickerHtml(gun, wid, kind) {
    const data = DATA();
    const R = RND();
    if (!data || !R) return "";
    const w = data.weapons[wid];
    const comp = R.compatible(data, wid, kind);
    const current = gunWa(gun).att[kind] || "";
    const st = gameState();
    let h = `<div class="wa-picker"><div class="wa-picker-head"><b>${KIND_LABEL[kind]}</b><span>Compatible with ${esc(w.name)}</span><button type="button" id="waSlotClose">×</button></div>`;
    if (current) {
      const cur = data.attachments[current];
      h += `<button type="button" class="wa-opt wa-remove" data-wa-remove="${kind}"><span class="wa-opt-t"><b>Remove ${esc(cur ? cur.name : current)}</b><small>Empty this slot</small></span></button>`;
    }
    for (const id of comp) {
      const a = data.attachments[id];
      const inf = attInfo(id);
      if (!a || !inf) continue;
      const have = !!st.owned[id];
      h += `<div class="wa-opt${current === id ? " eq" : ""}"><img src="${esc(a.png)}" alt=""><div class="wa-opt-t"><b>${esc(a.name)}</b><small>+${pct(inf.bonus)} power · ${esc(KIND_LABEL[a.kind])}</small></div>`;
      if (current === id) h += `<span class="wa-eq">Equipped</span>`;
      else if (have) h += `<button type="button" data-wa-equip="${esc(id)}" data-kind="${kind}">Equip</button>`;
      else h += `<span class="wa-eq" style="color:#9aa0ad;font-weight:600">Not owned · sold by Ghost</span>`;
      h += "</div>";
    }
    return h + "</div>";
  }

  function customizeHtml() {
    const data = DATA();
    if (!data || !data.weapons) return "";
    if (!ui.uid) return gunPickerHtml();
    const gun = findGun(ui.uid);
    if (!gun) {
      ui.uid = null;
      return gunPickerHtml();
    }
    const wid = mapWeapon(gun);
    if (!wid || !data.weapons[wid]) {
      return `<div class="wa-empty"><b>No attachment data for this weapon.</b><br>Pick another gun from your arsenal.</div>`;
    }
    const w = data.weapons[wid];
    const kinds = slotKinds(wid);
    const att = gunWa(gun).att;
    const base = rawPower(gun);
    const bonus = bonusFor(gun);
    const total = base + bonus;
    const list = ownedGuns();
    let h = `<div class="wa-left" style="max-width:none;margin-bottom:10px"><select id="waGunSel" class="wa-gunsel"><option value="">— Choose another gun —</option>`;
    for (const x of list) h += `<option value="${esc(x.uid)}"${String(x.uid) === String(ui.uid) ? " selected" : ""}>${esc(x.name)} · ${pct(x.power)}</option>`;
    h += `</select></div><div class="wa-cols">`;
    h += `<div class="wa-left"><div class="wa-stage"><canvas id="waCanvas"></canvas></div>`;
    h += `<div class="wa-power"><div><b>${esc(gunName(gun))}</b> <small>(${esc(w.name)})</small></div><div>Base power ${pct(base)} <span class="wa-plus">+ ${pct(bonus)} from attachments</span> = <b>${pct(total)}</b></div><div class="wa-note">Each installed attachment adds power. Total power is used when you carry this gun.</div></div></div>`;
    h += `<div class="wa-right"><div class="wa-slots">`;
    if (!kinds.length) h += `<div class="wa-empty">This weapon does not accept attachments.</div>`;
    for (const kind of kinds) {
      const id = att[kind];
      const a = id ? data.attachments[id] : null;
      const inf = id ? attInfo(id) : null;
      h += `<button type="button" class="wa-slot${ui.slot === kind ? " sel" : ""}" data-wa-slot="${kind}">`;
      if (a) h += `<img src="${esc(a.png)}" alt="">`;
      else h += `<span class="wa-slot-ico">${KIND_ICON[kind] || "＋"}</span>`;
      h += `<span class="wa-slot-t"><b>${KIND_LABEL[kind]}</b><small>${a ? esc(a.name) + (inf ? " · +" + pct(inf.bonus) + " power" : "") : "Empty · tap to install"}</small></span><span class="wa-chev">›</span></button>`;
    }
    h += `</div>`;
    if (ui.slot && kinds.includes(ui.slot)) h += slotPickerHtml(gun, wid, ui.slot);
    h += `<div class="wa-note">Need a part? Buy it from <b>Ghost</b> in Gun Dealers (Gun Dealers &gt; Ghost).</div></div></div>`;
    return h;
  }

  function render() {
    if (typeof document === "undefined") return;
    const ov = document.getElementById("waGame");
    if (!ov) return;
    const cash = moneyNow();
    let h = `<div class="wa-head"><b class="wa-title">WEAPON ATTACHMENTS</b><span class="wa-money">Cash: ${moneyFmt(cash)}</span><button type="button" class="wa-close" id="waClose">Close</button></div><div id="waBody">`;
    if (flashMsg) h += `<div id="waMsg">${esc(flashMsg)}</div>`;
    h += customizeHtml();
    h += `</div>`;
    ov.innerHTML = h;

    const on = (id, fn) => {
      const el = ov.querySelector("#" + id);
      if (el) el.onclick = fn;
    };
    on("waClose", () => ov.remove());
    on("waSlotClose", () => {
      ui.slot = null;
      render();
    });
    const gs = ov.querySelector("#waGunSel");
    if (gs) {
      gs.onchange = () => {
        ui.uid = gs.value || null;
        ui.slot = null;
        flashMsg = "";
        render();
      };
    }
    ov.querySelectorAll("[data-wa-gun]").forEach((el) => {
      el.onclick = () => {
        ui.uid = el.dataset.waGun;
        ui.slot = null;
        flashMsg = "";
        render();
      };
    });
    ov.querySelectorAll("[data-wa-slot]").forEach((el) => {
      el.onclick = () => {
        const k = el.dataset.waSlot;
        ui.slot = ui.slot === k ? null : k;
        flashMsg = "";
        render();
      };
    });
    ov.querySelectorAll("[data-wa-filter]").forEach((el) => {
      el.onclick = () => {
        ui.filter = el.dataset.waFilter;
        render();
      };
    });
    ov.querySelectorAll("[data-wa-equip]").forEach((el) => {
      el.onclick = () => {
        const r = equip(ui.uid, el.dataset.kind, el.dataset.waEquip);
        flashMsg = r.ok ? "" : r.error === "not-owned" ? "Buy this attachment from Ghost first." : "That attachment does not fit this weapon.";
        render();
      };
    });
    ov.querySelectorAll("[data-wa-remove]").forEach((el) => {
      el.onclick = () => {
        equip(ui.uid, el.dataset.waRemove, null);
        flashMsg = "";
        render();
      };
    });

    if (ui.uid) {
      const gun = findGun(ui.uid);
      const cv = ov.querySelector("#waCanvas");
      if (gun && cv) drawPreview(cv, gun);
    }
  }

  function show(uid) {
    injectStyles();
    ui.uid = uid == null || uid === "" ? null : String(uid);
    if (ui.uid && !findGun(ui.uid)) ui.uid = null;
    ui.tab = "customize";
    ui.slot = null;
    ui.filter = "all";
    flashMsg = "";
    if (!ui.uid) {
      const list = ownedGuns();
      if (list.length === 1) ui.uid = String(list[0].uid);
    }
    if (typeof document === "undefined" || !document.body) return;
    if (!document.getElementById("waGame")) {
      const ov = document.createElement("div");
      ov.id = "waGame";
      document.body.appendChild(ov);
    }
    render();
  }

  // ---------------------------------------------------------------- gun dealers / gun detail injection
  function reopenGhost() {
    try {
      const FA = window.FL_ARMS;
      if (FA && typeof FA.open === "function") {
        FA.open();
        const rowEl = document.getElementById("aD_ghost");
        if (rowEl && typeof rowEl.click === "function") rowEl.click();
      }
    } catch (e) {}
  }

  function buyFromGhost(id) {
    const info = attInfo(id);
    const data = DATA();
    if (!info || !data || !data.attachments[id]) return;
    const a = data.attachments[id];
    if (isOwned(id)) {
      if (typeof notice === "function") notice(TITLE, "You already own this attachment.", reopenGhost, true);
      return;
    }
    const doBuy = () => {
      const r = buy(id);
      if (!r.ok) {
        if (r.error === "money" && typeof notice === "function") notice(TITLE, "You don't have enough money for that.", reopenGhost, true);
        return;
      }
      reopenGhost();
    };
    if (typeof jCard === "function") {
      jCard({
        tag: TITLE,
        iconSrc: a.png,
        title: info.name,
        lead: `${KIND_LABEL[a.kind] || a.kind} · +${pct(info.bonus)} power · ${fitsText(id)}`,
        rows: [["Money", moneyFmt(moneyNow())]],
        choices: [["Buy it · " + moneyFmt(info.price), doBuy], ["Never mind", () => reopenGhost()]],
      });
    } else {
      doBuy();
    }
  }

  const PISTOL_BASE = {
    m1911: "m1911",
    "beretta-92fs": "b92",
    "beretta-92a1": "b92b",
    "sw-mp9": "p226",
    "colt-rail-gun": "m1911c",
    "beretta-m9": "b92c",
    "hk-usp": "usp",
    "hk-p30": "p226",
    "makarov-pm": "mak",
    "walther-ppk": "ppk",
    "cz-75-sp-01": "cz75",
    "sig-p320": "p226",
  };

  // Dealer screens rebuilt with the new weapons.json catalog (PNG + name).
  const DEALER_SHOPS = {
    "LIL RAY": { key: "ray", street: true, sections: [["Glocks", "glock"]] },
    "GUN STORE": { key: "store", legal: true, sections: [["Glocks", "glock"], ["Pistols", "pistols"]] },
    "MR. ORTIZ": { key: "ortiz", premiumRank: 1, sections: [["AK Rifles", "ak"]] },
    "VIPER": { key: "viper", premiumRank: 1, sections: [["Assault Rifles", "ar"]] },
  };
  const SEC_TR = {
    glock: ["Glocks", "Glocks", "Glocks"],
    pistols: ["Pistols", "Pistolas", "Pistolas"],
    ak: ["AK Rifles", "Rifles AK", "Rifles AK"],
    ar: ["Assault Rifles", "Rifles de asalto", "Fuzis de assalto"],
  };

  function tr(en, es, pt) {
    try {
      if (typeof T === "function") return T(en, es || en, pt || es || en);
    } catch (e) {}
    return en;
  }
  function newToOld(wid) {
    for (const oldId of Object.keys(OLD_TO_NEW)) if (OLD_TO_NEW[oldId] === wid) return oldId;
    return null;
  }
  function fallbackForFamily(fam) {
    if (fam === "glock") return { price: 600, power: 0.06 };
    if (fam === "pistols") return { price: 700, power: 0.07 };
    if (fam === "ak") return { price: 3300, power: 0.19 };
    if (fam === "ar") return { price: 5200, power: 0.24 };
    return { price: 600, power: 0.06 };
  }
  function baseOldFor(wid) {
    const data = DATA();
    const w = data && data.weapons && data.weapons[wid];
    if (!w) return null;
    const fam = w.family;
    if (fam === "glock") return newToOld(wid) || "glock07";
    if (fam === "pistols") return PISTOL_BASE[wid] || "m1911";
    if (fam === "ak") {
      if (/rpk/.test(wid)) return "rpk";
      if (/aks-74u/.test(wid)) return "aks74u";
      if (/ak-12/.test(wid)) return "ak12";
      if (/ak-103|ak-104|ak-105|ak-308/.test(wid)) return "ak103";
      if (/ak-74/.test(wid)) return "ak74";
      if (/akm/.test(wid)) return "akm";
      if (/type-56/.test(wid)) return "akth";
      if (/draco/.test(wid)) return "draco";
      if (/vityaz|saiga/.test(wid)) return "ak74m";
      return "akm";
    }
    if (fam === "ar") {
      if (/m16|xm16/.test(wid)) return "m16";
      if (/hk416|hk417/.test(wid)) return "hk416";
      if (/famas/.test(wid)) return "famas";
      if (/tavor/.test(wid)) return "tavor";
      if (/saw|m249/.test(wid)) return "saw";
      return "m4";
    }
    return null;
  }
  function oldDefFor(oldId) {
    const FA = window.FL_ARMS;
    if (!oldId || !FA || typeof FA.def !== "function") return null;
    try {
      return FA.def(oldId) || null;
    } catch (e) {
      return null;
    }
  }
  function dealerPremium(spec) {
    if (spec && spec.premiumRank) {
      const g = typeof state !== "undefined" && state && state.gangLife && state.gangLife.member ? state.gangLife : null;
      if (!g || g.rank < spec.premiumRank) return 1.4;
    }
    return 1;
  }
  function dealerOffer(wid, spec) {
    const data = DATA();
    const w = data && data.weapons && data.weapons[wid];
    if (!w) return null;
    const oldId = baseOldFor(wid);
    const oldDef = oldDefFor(oldId);
    const fb = fallbackForFamily(w.family);
    const basePrice = oldDef && Number(oldDef.price) ? Number(oldDef.price) : fb.price;
    const cost = Math.round((typeof localPrice === "function" ? localPrice(basePrice) : basePrice) * dealerPremium(spec));
    const power = oldDef && Number(oldDef.power) ? Number(oldDef.power) : fb.power;
    return { w: w, oldId: oldId, oldDef: oldDef, cost: cost, power: power };
  }
  function dealerTag() {
    return tr("Gun Dealers", "Vendedores de armas", "Vendedores de armas");
  }
  function addNewGun(wid, baseOld) {
    let uid = null;
    const FA = window.FL_ARMS;
    if (baseOld && FA && typeof FA.give === "function") uid = FA.give(baseOld);
    else if (typeof state !== "undefined" && state) {
      const a = (state.arms ||= { v: 4, guns: [], carry: null, mags: {}, parts: [], uid: 1, license: false });
      a.guns = a.guns || [];
      uid = a.uid++;
      a.guns.push({ uid: uid, id: baseOld, mag: null, att: {} });
    }
    if (uid == null) return null;
    for (const g of gunList()) {
      if (String(g.uid) === String(uid)) {
        g.waWid = wid;
        break;
      }
    }
    return uid;
  }
  function reopenDealer(key) {
    try {
      const FA = window.FL_ARMS;
      if (FA && typeof FA.open === "function") {
        FA.open();
        const rowEl = document.getElementById("aD_" + key);
        if (rowEl && typeof rowEl.click === "function") rowEl.click();
      }
    } catch (e) {}
  }
  function buyDealerGun(wid, spec) {
    const offer = dealerOffer(wid, spec);
    if (!offer) return;
    const w = offer.w;
    const cost = offer.cost;
    const tag = dealerTag();
    const reopen = () => reopenDealer(spec.key);
    if (spec.legal && window.FL_LICENSES && typeof FL_LICENSES.has === "function" && !FL_LICENSES.has("firearm")) {
      if (typeof FL_LICENSES.need === "function") FL_LICENSES.need("firearm");
      return;
    }
    if (spec.legal && typeof state !== "undefined" && state) {
      const minAge = offer.oldDef && offer.oldDef.age ? offer.oldDef.age : 21;
      if (state.age < minAge) {
        if (typeof notice === "function") notice(tag, `You have to be at least ${minAge} years old to buy that.`, reopen, true);
        return;
      }
    }
    const doBuy = () => {
      if (moneyNow() < cost) {
        if (typeof notice === "function") notice(tag, "You don't have enough money for that.", reopen, true);
        return;
      }
      const uid = addNewGun(wid, offer.oldId);
      if (uid == null) {
        if (typeof notice === "function") notice(tag, "That gun is not available right now.", reopen, true);
        return;
      }
      if (typeof state !== "undefined" && state) state.money = (Number(state.money) || 0) - cost;
      try {
        if (typeof renderStats === "function") renderStats();
      } catch (e) {}
      try {
        if (typeof chaChing === "function") chaChing();
      } catch (e) {}
      try {
        if (typeof say === "function") say(spec.legal ? "I bought a gun legally." : "I bought some gear from a street dealer.");
      } catch (e) {}
      reopen();
    };
    if (typeof jCard === "function") {
      jCard({
        tag: tag,
        iconSrc: w.png,
        title: w.name || wid,
        lead: spec.legal ? "Background check cleared. It's all yours." : "You got it from a guy who knows a guy. No receipt, no questions.",
        rows: [["Money", moneyFmt(cost)]],
        choices: [["Buy it · " + moneyFmt(cost), doBuy], ["Never mind", reopen]],
      });
    } else {
      doBuy();
    }
  }
  function injectDealerShop(title, spec) {
    if (typeof sList === "undefined" || !sList || typeof sList.querySelector !== "function") return;
    if (sList.querySelector("#waDealerShop")) return;
    const data = DATA();
    if (!data || !data.weapons) return;
    let keepWarn = "";
    const firstSec = sList.querySelector(".sec");
    if (firstSec && /40%|higher|m[aá]s altos|mais altos/i.test(firstSec.textContent || "")) {
      keepWarn = `<div class="sec">${esc(String(firstSec.textContent || "").trim())}</div>`;
    }
    let html = `<div id="waDealerShop">${keepWarn}`;
    for (const sec of spec.sections) {
      const fam = sec[1];
      const ids = Object.keys(data.weapons).filter((wid) => data.weapons[wid] && data.weapons[wid].family === fam);
      if (!ids.length) continue;
      const names = SEC_TR[fam] || [sec[0], sec[0], sec[0]];
      html += `<div class="sec">${esc(tr(names[0], names[1], names[2]))}</div>`;
      for (const wid of ids) {
        const offer = dealerOffer(wid, spec);
        if (!offer) continue;
        const w = offer.w;
        const oldDef = offer.oldDef;
        const tags = `${moneyFmt(offer.cost)} · Power ${pct(offer.power)}${oldDef && oldDef.illegal ? " · Illegal" : ""}`;
        const chev = typeof CHEV !== "undefined" ? CHEV : "›";
        html += `<div class="row" id="waD_${esc(wid)}" data-wa-dealer-gun="${esc(wid)}"><img class="gunpic" src="${esc(w.png)}" alt=""><div class="t"><b>${esc(w.name || wid)}</b><span>${esc(tags)}</span></div><span style="opacity:.6">${chev}</span></div>`;
      }
    }
    html += `</div>`;
    // Replace the dealer's old catalog (old guns, mags, attachments, kits) with the new catalog.
    sList.innerHTML = html;
    sList.scrollTop = 0;
    sList.querySelectorAll("[data-wa-dealer-gun]").forEach((el) => {
      el.onclick = () => {
        try {
          if (typeof play === "function") play("choice");
        } catch (e) {}
        buyDealerGun(el.dataset.waDealerGun, spec);
      };
    });
  }

  function injectGhostShop() {
    if (typeof sList === "undefined" || !sList || typeof sList.querySelector !== "function") return;
    const title = String((typeof sTitle !== "undefined" && sTitle && sTitle.textContent) || "").trim().toUpperCase();
    if (title !== "GHOST") return;
    if (sList.querySelector("#waGhostShop")) return;
    const data = DATA();
    if (!data || !data.attachments) return;
    const st = gameState();
    let html = `<div id="waGhostShop"><div class="sec">Weapon Attachments</div>`;
    for (const kind of KINDS) {
      const ids = allAttIds()
        .filter((id) => data.attachments[id] && data.attachments[id].kind === kind)
        .sort((a, b) => String(data.attachments[a].name || a).localeCompare(String(data.attachments[b].name || b)));
      if (!ids.length) continue;
      html += `<div class="sec">${KIND_LABEL[kind]}</div>`;
      for (const id of ids) {
        const a = data.attachments[id];
        const inf = attInfo(id);
        if (!a || !inf) continue;
        const have = !!st.owned[id];
        const sub = `${moneyFmt(inf.price)} · +${pct(inf.bonus)} power · ${fitsText(id)}`;
        html += `<div class="row" id="waB_${esc(id)}" data-wa-shop="${esc(id)}"${have ? ' style="opacity:.65"' : ""}><img src="${esc(a.png)}" alt="" style="object-fit:contain"><div class="t"><b>${esc(inf.name)}${have ? " · Owned" : ""}</b><span>${esc(sub)}</span></div>${have ? "" : `<span style="opacity:.6">›</span>`}</div>`;
      }
    }
    html += `</div>`;
    // Replace Ghost's old catalog (arms.js mags/parts) with the new attachment shop only.
    sList.innerHTML = html;
    sList.scrollTop = 0;
    sList.querySelectorAll("[data-wa-shop]").forEach((el) => {
      el.onclick = () => {
        try {
          if (typeof play === "function") play("choice");
        } catch (e) {}
        buyFromGhost(el.dataset.waShop);
      };
    });
  }

  function removeOldAttachmentUi() {
    if (typeof sList === "undefined" || !sList || typeof sList.querySelectorAll !== "function") return;
    const oldIds = ["gMag", "gSwap", "gS_optic", "gS_muzzle", "gS_trigger", "gS_grip", "gS_rail", "gS_stock"];
    for (const id of oldIds) {
      const el = sList.querySelector("#" + id);
      if (el && el.parentNode) el.parentNode.removeChild(el);
    }
    sList.querySelectorAll(".sec").forEach((sec) => {
      const t = String(sec.textContent || "").trim();
      if (/^(Magazine|Magazines|Attachments|Cargador|Cargadores|Pente|Pentes|Accesorios|Acessórios)$/i.test(t)) {
        if (sec.parentNode) sec.parentNode.removeChild(sec);
      }
    });
  }

  function resolveDetailUid() {
    const guns = gunList();
    const title = String((typeof sTitle !== "undefined" && sTitle && sTitle.textContent) || "").toUpperCase();
    const matches = (g) => {
      if (!title) return true;
      const a = String(gunName(g)).toUpperCase();
      const b = String(oldGunName(g)).toUpperCase();
      return a === title || title.indexOf(a) >= 0 || b === title || title.indexOf(b) >= 0;
    };
    if (lastGunUid != null) {
      const g = findGun(lastGunUid);
      if (g && matches(g)) return g.uid;
    }
    for (const g of guns) if (matches(g)) return g.uid;
    if (guns.length === 1) return guns[0].uid;
    return null;
  }

  function decorateGunDetail() {
    if (typeof sList === "undefined" || !sList || typeof sList.querySelector !== "function") return;
    if (sList.querySelector("#waDetailSection")) return;
    const uid = resolveDetailUid();
    if (uid == null) return;
    const gun = findGun(uid);
    if (!gun) return;
    const wid = mapWeapon(gun);
    const data = DATA();
    const R = RND();
    const supported = !!(wid && data && data.weapons && data.weapons[wid] && R);
    if (supported) {
      removeOldAttachmentUi();
      const infoEl = sList.querySelector("#gInfo");
      if (infoEl) {
        applyGunImage(infoEl.querySelector("img"), gun);
        const headerDiv = infoEl.previousElementSibling;
        if (headerDiv && headerDiv.querySelector) applyGunImage(headerDiv.querySelector("img"), gun);
      }
    }

    let html = `<div id="waDetailSection"><div class="sec">Attachments</div>`;
    if (!supported) {
      html += `<div class="row" id="waNoDataRow" style="cursor:default"><img src="${ICON}" alt=""><div class="t"><b>Attachments</b><span>No attachment data is available for this weapon yet.</span></div></div>`;
    } else {
      const w = data.weapons[wid];
      const kinds = slotKinds(wid);
      const att = gunWa(gun).att;
      const base = rawPower(gun);
      const bonus = bonusFor(gun);
      const total = base + bonus;
      const chev = typeof CHEV !== "undefined" ? CHEV : "›";
      html += `<div id="waDetailStage" style="text-align:center;padding:4px 0 2px"><canvas id="waDetailCanvas" style="max-width:100%;height:auto;max-height:190px"></canvas></div>`;
      html += `<div class="row" id="waPowerRow" style="cursor:default"><img src="${ICON}" alt=""><div class="t"><b>Power ${pct(total)}</b><span>Base ${pct(base)} + attachments ${pct(bonus)}</span></div></div>`;
      html += `<div class="row" id="waCustomizeRow"><img src="${ICON}" alt=""><div class="t"><b>Review &amp; Customize</b><span>${kinds.map((k) => KIND_LABEL[k]).join(" · ") || "No slots"} · preview and install parts</span></div><span style="opacity:.6">${chev}</span></div>`;
      for (const kind of kinds) {
        const id = att[kind];
        const a = id ? data.attachments[id] : null;
        const inf = id ? attInfo(id) : null;
        const icon = a ? a.png : KIND_ICON[kind] || ICON;
        const title = a ? a.name : KIND_LABEL[kind];
        const sub = a ? `${KIND_LABEL[kind]}${inf ? " · +" + pct(inf.bonus) + " power" : ""}` : "Empty. Tap to install";
        html += `<div class="row" id="waSlot_${kind}"><img src="${esc(icon)}" alt="" style="object-fit:contain"><div class="t"><b>${esc(title)}</b><span>${esc(sub)}</span></div><span style="opacity:.6">${chev}</span></div>`;
      }
      if (!kinds.length) html += `<div class="row" id="waNoSlotsRow" style="cursor:default"><img src="${ICON}" alt=""><div class="t"><b>No attachment slots</b><span>This ${esc(w.name)} does not accept attachments.</span></div></div>`;
    }
    html += `</div>`;
    const sell = sList.querySelector("#gSell");
    let anchor = sell;
    if (sell && sell.previousElementSibling && sell.previousElementSibling.classList && sell.previousElementSibling.classList.contains("sec")) anchor = sell.previousElementSibling;
    if (anchor && anchor.insertAdjacentHTML) anchor.insertAdjacentHTML("beforebegin", html);
    else sList.insertAdjacentHTML("beforeend", html);

    const cust = sList.querySelector("#waCustomizeRow");
    if (cust) cust.onclick = () => openForGun(uid, null);
    if (supported) {
      for (const kind of slotKinds(wid)) {
        const el = sList.querySelector("#waSlot_" + kind);
        if (el) el.onclick = () => openForGun(uid, kind);
      }
      const cv = sList.querySelector("#waDetailCanvas");
      if (cv) drawPreview(cv, gun);
    }
  }

  function scanList() {
    if (typeof document === "undefined" || typeof sList === "undefined" || !sList) return;
    if (typeof sList.querySelector !== "function") return;
    hookArms();
    try {
      if (sList.querySelector("#gInfo")) decorateGunDetail();
      else {
        const title = String((typeof sTitle !== "undefined" && sTitle && sTitle.textContent) || "").trim().toUpperCase();
        if (title === "GHOST") injectGhostShop();
        else if (DEALER_SHOPS[title]) injectDealerShop(title, DEALER_SHOPS[title]);
        if (sList.querySelector("[id^='aG_']")) fixArsenalGunImages();
      }
    } catch (e) {
      console.warn("[weapon-attachments]", e);
    }
  }

  function startObserver() {
    if (observer || typeof MutationObserver === "undefined") return;
    if (typeof sList === "undefined" || !sList || typeof sList.querySelector !== "function") return;
    try {
      observer = new MutationObserver(() => scanList());
      observer.observe(sList, { childList: true });
    } catch (e) {}
  }

  function boot(tries) {
    const n = tries || 0;
    if (typeof window === "undefined" || typeof document === "undefined") return;
    if (typeof window.openActivities !== "function" || typeof state === "undefined" || typeof sList === "undefined") {
      if (n < 120) return setTimeout(() => boot(n + 1), 150);
      return;
    }
    hookArms();
    ensure(() => {
      try {
        scanList();
      } catch (e) {}
    });
    startObserver();
    if (document.addEventListener && !document.__waClick) {
      document.__waClick = true;
      document.addEventListener(
        "click",
        (e) => {
          const el = closestEl(e.target, "[id^='aG_']");
          if (el && el.id) {
            const v = Number(String(el.id).slice(3));
            if (!isNaN(v)) lastGunUid = v;
          }
        },
        true
      );
    }
    if (document.getElementById("ageBtn") && !boot.age) {
      boot.age = true;
      document.getElementById("ageBtn").addEventListener("click", () => {
        setTimeout(() => {
          try {
            scanList();
          } catch (e) {}
        }, 900);
      });
    }
    if (!boot.timer && typeof setInterval === "function") {
      boot.timer = setInterval(() => {
        try {
          hookArms();
          if (!observer) startObserver();
        } catch (e) {}
      }, 1000);
    }
    console.log("[weapon-attachments] loaded");
  }

  window.FL_WEAPON_ATTACH_GAME = {
    open: open,
    openForGun: openForGun,
    refresh: () => {
      try {
        scanList();
      } catch (e) {}
      if (document.getElementById("waGame")) render();
    },
    buy: buy,
    buyEquip: buyEquip,
    equip: equip,
    owned: isOwned,
    ownedList: () => Object.keys(gameState().owned).filter((k) => !!gameState().owned[k]),
    attInfo: attInfo,
    priceOf: priceOf,
    bonusOf: bonusOf,
    allAttachments: allAttIds,
    mapWeapon: mapWeapon,
    accepts: accepts,
    slotKinds: slotKinds,
    bonusFor: bonusFor,
    totalPower: totalPower,
    basePower: rawPower,
    dataReady: ready,
    gunWa: gunWa,
    _ui: ui,
  };

  boot();
})();
