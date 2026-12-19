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
 * The money perks (piggy, neko, pixie) start paused on every device; tap them
 * in Settings > Perks to turn their yearly pay-out on.
 */
(() => {
  "use strict";
  if (window.FL_PERKS) return;

  const KEY = "bitlifepp-owned";
  const OFF_KEY = "fl-perks-off";
  // Perks that give cash: they start paused, both for new and existing devices.
  const MONEY_OFF = ["piggy", "neko", "pixie"];
  const SEED_KEY = "fl-perks-money-off";
  const read = () => {
    try {
      return JSON.parse(localStorage.getItem(KEY) || "[]");
    } catch {
      return [];
    }
  };
  const readOff = () => {
    try {
      const raw = localStorage.getItem(OFF_KEY);
      if (raw === null) return [...MONEY_OFF];
      const v = JSON.parse(raw);
      return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [...MONEY_OFF];
    } catch {
      return [...MONEY_OFF];
    }
  };
  const writeOff = (ids) => {
    try {
      localStorage.setItem(OFF_KEY, JSON.stringify([...new Set(ids)]));
    } catch {}
  };
  // Add the money perks to the paused list once per device (keeps any other paused perk).
  try {
    if (!localStorage.getItem(SEED_KEY)) {
      writeOff([...readOff(), ...MONEY_OFF]);
      localStorage.setItem(SEED_KEY, "1");
    }
  } catch {}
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

  // Every perk with a real effect, in the order Settings shows them.
  const DEFS = [
    ["resume", "Golden Resume", "Any job hires you, no interview."],
    ["diploma", "Golden Diploma", "Counts as any degree or major for a job."],
    ["pacifier", "Golden Pacifier", "Pick your next baby's sex in VIP Everything."],
    ["potion", "Promiscuity Potion", "You never catch a disease."],
    ["wrench", "Golden Wrench", "Cars never break down or lose condition."],
    ["blade", "Assassin's Blade", "Murders always succeed and you are never caught."],
    ["piggy", "Golden Piggy Bank", "2% interest on your cash every year ($500 to $25,000)."],
    ["neko", "Golden Neko Statue", "$25,000 every birthday."],
    ["aura", "Aura Ring", "+4 Looks every year, up to 100."],
    ["bracelet", "Friendship Bracelet", "+4 relationship with every living relative, every year."],
    ["pixie", "Dab of Pixie Dust", "One free vacation windfall every year."],
  ];

  window.FL_PERKS = {
    owns,
    owned,
    isOff,
    defs: DEFS,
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
    sTitle.textContent = "PERKS";
    sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
    sBack.onclick = back;
    const row = ([id, name, desc]) => {
      const have = owned(id);
      const on = have && !isOff(id);
      return (
        `<div class="row set-row" data-perk="${id}"${have ? "" : ' style="opacity:.5"'}>` +
        `<img src="mkt/${id}.png" alt=""><div class="t"><b>${name}</b>` +
        `<span>${have ? desc : "Not owned &middot; " + desc}</span></div>` +
        `<div class="set-box${on ? " on" : ""}"><svg viewBox="0 0 24 24">` +
        `<path d="M5 12.5l4.5 4.5L19 7" stroke="#e2401f" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div>`
      );
    };
    sList.innerHTML =
      `<div class="sec">Perks</div>` +
      DEFS.map(row).join("") +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">These work like options, not mods: the perk stays yours and only its effect pauses. Turn it back on whenever you want. Money perks start paused.</div>`;
    sList.querySelectorAll("[data-perk]").forEach((el) => {
      el.onclick = () => toggle(el.dataset.perk);
    });
    sList.scrollTop = 0;
    screen.classList.add("open");
  }

  function toggle(id) {
    if (!owned(id)) {
      if (typeof notice === "function")
        notice("Not owned", "You don't own that perk yet.", null, true);
      return;
    }
    const off = readOff();
    const wasOn = !off.includes(id);
    writeOff(wasOn ? [...off, id] : off.filter((x) => x !== id));
    if (typeof play === "function") play("choice");
    open();
    if (typeof notice === "function")
      notice(
        wasOn ? "Perk paused" : "Perk active",
        wasOn
          ? "Its effect stops now. You still own it, and nothing was refunded."
          : "Its effect is back.",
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
      sayIt(`My Golden Piggy Bank paid me ${money(gain)} in interest.`);
      changed = true;
    }
    if (owns("neko")) {
      state.money = (Number(state.money) || 0) + 25000;
      sayIt("My Golden Neko Statue made it rain $25,000.");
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
      if (n) sayIt("My Friendship Bracelet kept everyone close this year.");
      changed = true;
    }
    if (owns("pixie")) {
      const gain = 2500 + Math.floor(Math.random() * 7500);
      state.money = (Number(state.money) || 0) + gain;
      sayIt(`A dab of pixie dust turned into a ${money(gain)} trip of a lifetime.`);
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
