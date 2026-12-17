/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.

Codigo propietario. Prohibida su copia, re-alojamiento, redistribucion o
reutilizacion total o parcial sin permiso escrito del autor.
*/
/* [mod] Marketplace perks (perks.js, base).
 *
 * The premium items used to be cosmetic: owning them changed nothing. This
 * module gives every *item* perk a real effect. Pack perks (careers, VIP,
 * island) are handled by their own modules.
 *
 * Live hooks in game.html check FL_PERKS.owns(id):
 *   resume / diploma -> openJob never rejects you and skips the degree wall
 *   pacifier         -> newBaby uses the sex you picked (Perks > Baby wish)
 *   potion           -> catchSTDs returns an empty list
 *   wrench           -> carUpkeep returns 0 and vehicles are kept at 100%
 *   blade            -> murder always succeeds and you are not caught
 * Yearly effects live here:
 *   piggy   -> 2% of your cash as interest (min $500, max $25k)
 *   neko    -> $25k "make it rain" every birthday
 *   aura    -> +4 Looks every year, up to 100
 *   bracelet-> +4 relationship with every living family member
 *   pixie   -> one free vacation windfall a year
 *
 * Every perk above can be paused one by one from Settings > Perks. Pausing
 * only silences the effect: the purchase stays owned, and owns() returns false
 * while it is paused, so every hook follows the switch on its own.
 */
(() => {
  "use strict";
  if (window.FL_PERKS) return;

  const KEY = "bitlifepp-owned";
  const OFF_KEY = "fl-perks-off";
  const read = () => {
    try {
      return JSON.parse(localStorage.getItem(KEY) || "[]");
    } catch {
      return [];
    }
  };
  const readOff = () => {
    try {
      const v = JSON.parse(localStorage.getItem(OFF_KEY) || "[]");
      return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
    } catch {
      return [];
    }
  };
  const writeOff = (ids) => {
    try {
      localStorage.setItem(OFF_KEY, JSON.stringify([...new Set(ids)]));
    } catch {}
  };
  const owned = (id) => {
    if (read().includes(id)) return true;
    try {
      return (window.MKT_OWNED || []).some((r) => r[0] === id);
    } catch {
      return false;
    }
  };
  const isOff = (id) => readOff().includes(id);
  // An owned perk that was paused from Settings counts as not having it.
  const owns = (id) => owned(id) && !isOff(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, Number(v) || 0));
  const money = (n) =>
    typeof usd === "function" ? usd(Math.max(0, Math.round(n))) : "$" + Math.max(0, Math.round(n)).toLocaleString("en-US");

  // Text lives under keys in localisation/english/perks_l_english.yml (translations in the other language folders).
  const L = (key, vars) => (window.FL_I18N && FL_I18N.L ? FL_I18N.L(key, vars) : key);
  const PERK_VARS = { piggy: () => ({ MIN: money(500), MAX: money(25000) }), neko: () => ({ AMOUNT: money(25000) }) };
  // Every perk with a real effect, in the order Settings shows them: [id, name, description], read when shown.
  const IDS = ["resume", "diploma", "pacifier", "potion", "wrench", "blade", "piggy", "neko", "aura", "bracelet", "pixie"];
  const def = (id) => [id, L(`PERK_${id.toUpperCase()}`), L(`PERK_${id.toUpperCase()}_DESC`, PERK_VARS[id] && PERK_VARS[id]())];


  window.FL_PERKS = {
    owns,
    owned,
    isOff,
    get defs() {
      return IDS.map(def);
    },
    babySex: () => (state && state.perkBabySex) || null,
    setBabySex: (s) => {
      state.perkBabySex = s === "m" || s === "f" ? s : null;
      return state.perkBabySex;
    },
    open,
    toggle,
  };

  const sayIt = (s) => {
    try {
      if (typeof say === "function") say(s);
    } catch {}
  };
  const render = () => {
    try {
      if (typeof renderStats === "function") renderStats();
    } catch {}
  };

  function open() {
    if (typeof sList === "undefined" || typeof sTitle === "undefined") return;
    if (typeof play === "function") play("choice");
    const back = () =>
      window.SETTINGS_UI
        ? SETTINGS_UI.openSettings()
        : typeof openMainMenu === "function"
          ? openMainMenu()
          : null;
    sTitle.textContent = L("PERKS_TITLE").toUpperCase();
    sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
    sBack.onclick = back;
    const row = ([id, name, desc]) => {
      const have = owned(id);
      const on = have && !isOff(id);
      return (
        `<div class="row set-row" data-perk="${id}"${have ? "" : ' style="opacity:.5"'}>` +
        `<img src="mkt/${id}.png" alt=""><div class="t"><b>${name}</b>` +
        `<span>${have ? desc : L("PERK_NOT_OWNED_ROW", { DESC: desc })}</span></div>` +
        `<div class="set-box${on ? " on" : ""}"><svg viewBox="0 0 24 24">` +
        `<path d="M5 12.5l4.5 4.5L19 7" stroke="#e2401f" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div>`
      );
    };
    sList.innerHTML =
      `<div class="sec">${L("PERKS_TITLE")}</div>` +
      IDS.map(def).map(row).join("") +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">${L("PERKS_FOOTNOTE")}</div>`;
    sList.querySelectorAll("[data-perk]").forEach((el) => {
      el.onclick = () => toggle(el.dataset.perk);
    });
    sList.scrollTop = 0;
    screen.classList.add("open");
  }

  function toggle(id) {
    if (!owned(id)) {
      if (typeof notice === "function")
        notice(L("PERK_NOT_OWNED"), L("PERK_NOT_OWNED_TEXT"), null, true);
      return;
    }
    const off = readOff();
    const wasOn = !off.includes(id);
    writeOff(wasOn ? [...off, id] : off.filter((x) => x !== id));
    if (typeof play === "function") play("choice");
    open();
    if (typeof notice === "function")
      notice(
        L(wasOn ? "PERK_PAUSED" : "PERK_ACTIVE"),
        L(wasOn ? "PERK_PAUSED_TEXT" : "PERK_ACTIVE_TEXT"),
        null,
        true,
      );
  }

  function yearly() {
    if (typeof state === "undefined" || state.dead) return;
    let changed = false;

    if (owns("piggy")) {
      const rate = 0.02;
      const gain = clamp(Math.round((Number(state.money) || 0) * rate), 500, 25000);
      state.money = (Number(state.money) || 0) + gain;
      sayIt(L("PERK_PIGGY_LOG", { AMOUNT: money(gain) }));
      changed = true;
    }
    if (owns("neko")) {
      state.money = (Number(state.money) || 0) + 25000;
      sayIt(L("PERK_NEKO_LOG", { AMOUNT: money(25000) }));
      changed = true;
    }
    if (owns("aura")) {
      if (!state.stats) state.stats = {};
      state.stats.Looks = clamp((Number(state.stats.Looks) || 0) + 4, 0, 100);
      changed = true;
    }
    if (owns("bracelet") && Array.isArray(state.family)) {
      let n = 0;
      for (const p of state.family) {
        if (!p || p.dead) continue;
        p.rel = clamp((Number(p.rel) || 0) + 4, 0, 100);
        n++;
      }
      if (n) sayIt(L("PERK_BRACELET_LOG"));
      changed = true;
    }
    if (owns("pixie")) {
      const gain = 2500 + Math.floor(Math.random() * 7500);
      state.money = (Number(state.money) || 0) + gain;
      sayIt(L("PERK_PIXIE_LOG", { AMOUNT: money(gain) }));
      changed = true;
    }
    if (owns("wrench") && Array.isArray(state.cars)) {
      for (const c of state.cars) if (c) c.cond = 100;
      changed = true;
    }
    if (changed) render();
  }

  // Run after the game's own birthday handler so the new year is already settled.
  const hook = () => {
    const btn = document.getElementById("ageBtn");
    if (!btn) return setTimeout(hook, 200);
    btn.addEventListener("click", () => setTimeout(yearly, 120));
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hook);
  else hook();

  console.log("[perks] loaded");
})();
