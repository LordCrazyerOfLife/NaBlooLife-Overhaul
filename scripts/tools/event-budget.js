/*
 * event-budget.js: at most 3-5 event cards per year.
 *
 * ~176 listeners hang off #ageBtn (core + every pack) and each one opens its own cards, so a normal year showed 9-12.
 * Every card in the game ends in evWrap.classList.add("open") (jCard, openEvent, eduCard, packs that draw their own),
 * so the budget lives there:
 *   - "auto" card = opened by Age up (inside the age click, from a timer while the age-up window is open).
 *     A card opened from a choice of another card (chain) or from a menu the player opened never counts.
 *   - each year gets a budget of 3, 4 or 5 (fixed per life+age so reloading doesn't reroll it).
 *   - over budget: an info card (one button) goes to the life log and its button is pressed for you (its callback still
 *     runs, so pack chains keep going); a card with choices is dropped (that random event just doesn't happen),
 *     unless it is essential (death, arrest, offers, drafts, births...), which always shows.
 * On by default. Off with localStorage.fl_qol_evcap2 = "0" (Settings > Quality of life > Fewer event cards).
 */
(function () {
  "use strict";
  const LS = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const on = () => LS("fl_qol_evcap2") !== "0";
  const ESSENTIAL = /\b(death|died|dies|dead|funeral|murder|arrest|police|sentenc|verdict|trial|court|lawsuit|sued|jail|prison|parole|born|birth|pregnan|baby|propos|wedding|divorce|inherit|will reading|lottery|draft|drafted|offer|scholarship|recruit|contract|tryout|signed|promot|fired|laid off|layoff|retire|hall of fame|world record|olympic|championship|final|injur|diagnos|cancer|hospital|emergency|overdose|kidnap|war|deploy|conscript|expel|graduat|accepted|rejected|admission|schooling decision|inheritance|family estate|family business|family debts|election|elected|impeach|coup)\b/i;
  const S = { cur: undefined, win: false, chainAt: 0, shown: [], dropped: [], logged: [] };

  const st = () => (typeof state !== "undefined" ? state : null);
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function budget() {
    const s = st();
    if (!s) return null;
    const b = s.flCardBudget;
    if (b && b.age === s.age) return b;
    const seed = String(s.lifeId || s.seed || s.birthYear || "") + ":" + (document.getElementById("pname") || {}).textContent + ":" + s.age;
    return (s.flCardBudget = { age: s.age, max: 3 + (hash(seed) % 3), n: 0 });
  }

  // age-up window: opens on the Age click, closes when the player taps something outside the event card
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (!t || !t.closest) return;
    if (t.closest("#ageBtn")) { S.win = true; S.chainAt = 0; return; }
    if (t.closest("#evWrap")) { S.chainAt = Date.now(); return; }
    S.win = false;
  }, true);

  function isAuto() {
    const e = window.event;
    if (e && e.type === "click" && e.target && e.target.closest) {
      if (e.target.closest("#ageBtn")) return true;
      return false; // opened from a menu or from another card's choice
    }
    if (typeof runPopupQueue === "function" && runPopupQueue.auto) return true; // queued during Age up
    return S.win && Date.now() - S.chainAt > 1500;
  }
  function cardInfo(ev) {
    const h = ev.querySelector("h4");
    const tag = ev.querySelector(".kind, .jm-tag, .ev-tag");
    const lead = ev.querySelector(".lead, .desc, p");
    const btns = [...ev.querySelectorAll("[data-c], #eduOk, button")].filter((b) => !b.closest(".jm-x"));
    return {
      title: (h && h.textContent.trim()) || "",
      tag: (tag && tag.textContent.trim()) || "",
      lead: (lead && lead.textContent.trim()) || "",
      btns,
    };
  }
  const esc = (x) => String(x).replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[c]);
  function toLog(info) {
    try {
      const L = document.getElementById("log");
      const host = L && (L.lastElementChild || L);
      if (!host) return;
      const lead = info.lead.length > 220 ? info.lead.slice(0, 217) + "..." : info.lead;
      host.insertAdjacentHTML("beforeend", `<p class="evb-log"><b>${esc(info.title || info.tag || "Event")}</b>${lead ? ": " + esc(lead) : ""}</p>`);
      L.scrollTop = L.scrollHeight;
    } catch {}
  }

  // decide: true = show it, false = it was handled silently
  function gate(ev) {
    if (!on()) return true;
    if (ev.dataset && ev.dataset.keep === "1") return true;
    const s = st();
    const auto = S.cur !== undefined ? S.cur : isAuto();
    if (!s || s.dead || !auto) return true;
    const info = cardInfo(ev);
    const text = info.title + " " + info.tag + " " + info.lead;
    if (/^death$/i.test(info.title) || ev.classList.contains("death18")) {
      try {
        window.Engine && Engine.Year && Engine.Year.claimText(text, { essential: true, title: info.title });
      } catch {}
      return true;
    }
    const b = budget();
    if (!b) return true;
    const essential = ESSENTIAL.test(info.title + " " + info.tag);
    // [Year Engine] an incompatible non-essential event does not show in the same year
    let blocked = false;
    try {
      blocked = !essential && info.btns.length > 1 && window.Engine && Engine.Year && Engine.Year.blocks && Engine.Year.blocks(text);
    } catch {}
    if (blocked) {
      S.dropped.push([s.age, info.title]);
      return false;
    }
    if (b.n < b.max || (essential && info.btns.length > 1)) {
      b.n++;
      S.shown.push([s.age, info.title]);
      try {
        window.Engine && Engine.Year && Engine.Year.claimText(text, { essential, title: info.title });
      } catch {}
      return true;
    }
    if (info.btns.length <= 1) {
      toLog(info);
      S.logged.push([s.age, info.title]);
      const btn = info.btns[0];
      if (btn) setTimeout(() => { try { btn.click(); } catch (e) { console.warn("[evbudget] auto-ok", e); } }, 0);
      return false;
    }
    S.dropped.push([s.age, info.title]);
    return false;
  }

  function install() {
    const wrap = document.getElementById("evWrap");
    const ev = document.getElementById("ev");
    if (!wrap || !ev || wrap.__evb) return !!(wrap && wrap.__evb);
    const cl = wrap.classList;
    const add = cl.add.bind(cl);
    cl.add = function (...names) {
      if (names.includes("open") && !cl.contains("open")) {
        let ok = true;
        try { ok = gate(ev); } catch (e) { console.warn("[evbudget]", e); }
        if (!ok) { names = names.filter((n) => n !== "open"); if (!names.length) return; }
      }
      return add(...names);
    };
    const toggle = cl.toggle.bind(cl);
    cl.toggle = function (name, force) {
      if (name === "open" && !cl.contains("open") && force !== false) {
        let ok = true;
        try { ok = gate(ev); } catch (e) { console.warn("[evbudget]", e); }
        if (!ok) return false;
      }
      return force === undefined ? toggle(name) : toggle(name, force);
    };
    wrap.__evb = true;
    return true;
  }
  if (!install()) document.addEventListener("DOMContentLoaded", install);

  // jCard waits and retries while another card is open; decide "auto" at the first call so the retry (which fires right
  // after the player closes the previous card) isn't mistaken for a follow-up of that card
  function wrapJCard() {
    const orig = window.jCard;
    if (typeof orig !== "function" || orig.__evb) return;
    const w = function (o) {
      if (o && typeof o === "object" && !("__evbAuto" in o)) {
        try { Object.defineProperty(o, "__evbAuto", { value: isAuto(), enumerable: false }); } catch {}
      }
      const prev = S.cur;
      S.cur = o && typeof o === "object" ? o.__evbAuto : undefined;
      try { return orig.apply(this, arguments); } finally { S.cur = prev; }
    };
    w.__evb = true;
    window.jCard = w;
  }
  wrapJCard();

  // notice() popups (promotions, "Hard worker", bank unlocked...) are full-screen too: they count, and over budget they
  // go to the log (they have no choices, so nothing is lost). notice() retries itself while a card is open, so the
  // "auto" decision is remembered per title+text until it finally shows.
  const noticeAuto = new Map();
  function wrapNotice() {
    const orig = window.notice;
    if (typeof orig !== "function" || orig.__evb) return;
    const w = function (title, text, cb) {
      const k = title + "|" + text;
      let d = noticeAuto.get(k);
      if (!d) { d = { auto: isAuto(), counted: false }; noticeAuto.set(k, d); if (noticeAuto.size > 200) noticeAuto.delete(noticeAuto.keys().next().value); }
      const s = st();
      if (on() && d.auto && s && !s.dead && !d.counted) {
        const b = budget();
        const plain = String(text || "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
        const essential = ESSENTIAL.test(title + " " + plain.slice(0, 80));
        if (b && b.n >= b.max && !essential) {
          noticeAuto.delete(k);
          toLog({ title: String(title || ""), tag: "", lead: plain, btns: [] });
          S.logged.push([s.age, title]);
          if (typeof cb === "function") setTimeout(cb, 0);
          return;
        }
        if (b) { b.n++; S.shown.push([s.age, title]); }
        d.counted = true;
      }
      const out = orig.apply(this, arguments);
      // it showed (a notice-wrap exists) -> forget the key; if it re-queued itself, keep it
      try { if (document.querySelector && document.querySelector(".notice-wrap")) noticeAuto.delete(k); } catch {}
      return out;
    };
    w.__evb = true;
    window.notice = w;
  }
  wrapNotice();

  window.FL_EVBUDGET = {
    S, budget, gate, isAuto, ESSENTIAL,
    room: () => { const b = budget(); return !on() || !b || b.n < b.max; },
    report: () => `shown ${S.shown.length}, to log ${S.logged.length}, dropped ${S.dropped.length}` + (budget() ? `; this year ${budget().n}/${budget().max}` : ""),
  };
})();
