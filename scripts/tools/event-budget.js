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
  // ── Event importance / priority system (shared by every pack) ─────────────
  // critical: life events that need attention now (death, birth, divorce, arrest, emergency)
  // high: major relationship, family, career and money milestones
  // normal: meaningful developments that can wait for the yearly budget
  // low: minor updates, publicity and administrative notes (logged, never a main card)
  // silent: processed quietly, only written to the life log
  const LEVELS = ["silent", "low", "normal", "high", "critical"];
  const RANK = { silent: 1, low: 2, normal: 3, high: 4, critical: 5 };
  const CRIT_RE = /\b(death|died|dies|dead|passed away|funeral|murder|killed|divorce|divorced|broke up|breakup|break up|propos|engaged|wedding|married|marriage|pregnan|miscarriage|gives birth|born|baby|arrest|arrested|jail|prison|overdose|hospital|emergency|diagnos|cancer|heart attack|stroke|kidnap|assault|suicide)\b/i;
  const HIGH_RE = /\b(dating|girlfriend|boyfriend|moved in|adopt|orphan|inherit|inheritance|bankrupt|foreclos|evict|homeless|lottery|jackpot|scholarship|graduat|accepted|rejected|promotion|promoted|fired|laid off|layoff|retire|contract|offer|signed|draft|drafted|award|won|nominee|nominated|breakout|smash hit|renewed|cancelled|surgery|trial|verdict|lawsuit|sued|accident|crash)\b/i;
  const LOW_RE = /\b(celebrity world|name change|stage name|new name|changed (his|her|their) name|magazine cover|paparazzi|rumou?r|tabloid|minor update|follower|posted|profile|interview|commercial|photoshoot|talk show|red carpet|cameo|couple spotted|seen together)\b/i;
  function norm(t) {
    if (t && typeof t === "object") {
      let level = String(t.level || t.importance || "").toLowerCase();
      if (!RANK[level]) level = t.critical ? "critical" : t.silent ? "silent" : "normal";
      const requiresInput = t.requiresInput != null ? !!t.requiresInput : !!t.requiresInteraction;
      return {
        level, rank: RANK[level], category: t.category || "general",
        requiresInput, timeSensitive: !!t.timeSensitive,
        groupable: !!t.groupable, silent: level === "silent" || !!t.silent,
        summary: t.summary || "", groupKey: t.groupKey || "",
      };
    }
    let level = "normal";
    if (t === true || t === 3) level = "critical";
    else if (t === 2 || t === 1) level = "high";
    return { level, rank: RANK[level], category: "general", requiresInput: false, timeSensitive: false, groupable: false, silent: false, summary: "", groupKey: "" };
  }
  function infer(info, explicit) {
    if (explicit && typeof explicit === "object" && explicit.level) return explicit;
    const text = `${info.title || ""} ${info.tag || ""} ${info.lead || info.text || ""}`;
    let level = "normal";
    if (CRIT_RE.test(text)) level = "critical";
    else if (LOW_RE.test(`${info.title || ""} ${info.tag || ""}`) && !HIGH_RE.test(`${info.title || ""} ${info.tag || ""}`)) level = "low";
    else if (HIGH_RE.test(text)) level = "high";
    return { level, rank: RANK[level], category: "general", requiresInput: false, timeSensitive: false, groupable: level === "low", silent: false, summary: "", groupKey: "" };
  }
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
    if (t.closest("#ageBtn")) { S.win = true; S.chainAt = 0; S.ageAt = Date.now(); return; }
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
      const lead = String(info.lead || "").length > 220 ? String(info.lead || "").slice(0, 217) + "..." : String(info.lead || "");
      const cls = info.level === "low" || info.level === "silent" ? "evb-log evb-log-low" : "evb-log";
      host.insertAdjacentHTML("beforeend", `<p class="${cls}"><b>${esc(info.title || info.tag || "Event")}</b>${lead ? ": " + esc(lead) : ""}</p>`);
      L.scrollTop = L.scrollHeight;
    } catch {}
  }
  // Small note that never interrupts the year: history/log only.
  function logLow(title, text) {
    const plain = String(text || "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    toLog({ title: String(title || ""), lead: plain, level: "low", btns: [] });
    const s = st();
    if (s) S.logged.push([s.age, String(title || "")]);
  }

  // decide: true = show it, false = it was handled silently
  function gate(ev) {
    if (!on()) return true;
    if (ev.dataset && ev.dataset.keep === "1") return true;
    const s = st();
    // [fix] cards queued by the age-up keep counting as auto even if the player opens
    // Assets, Occupation or another menu before they show, so the same events cannot repeat.
    const recent = S.ageAt && Date.now() - S.ageAt < 20000 && !(S.chainAt && Date.now() - S.chainAt < 6000);
    const auto = S.cur !== undefined ? S.cur : isAuto() || recent;
    if (!s || s.dead || !auto) return true;
    const info = cardInfo(ev);
    const qm = window.__FL_QUEUED_META;
    const meta = infer(info, qm);
    if (ev.dataset) ev.dataset.eventLevel = meta.level;
    info.level = meta.level;
    const text = info.title + " " + info.tag + " " + info.lead;
    // Low / silent automatic notes never take a card slot: write them to the life log.
    // Choices stay visible so the player never loses a decision.
    if ((meta.level === "low" || meta.silent) && !meta.requiresInput && info.btns.length <= 1) {
      toLog(info);
      S.logged.push([s.age, info.title]);
      const btn = info.btns[0];
      if (btn) setTimeout(() => { try { btn.click(); } catch (e) { console.warn("[evbudget] auto-ok", e); } }, 0);
      return false;
    }
    if (/^death$/i.test(info.title) || ev.classList.contains("death18")) {
      try {
        window.Engine && Engine.Year && Engine.Year.claimText(text, { essential: true, title: info.title });
      } catch {}
      return true;
    }
    const b = budget();
    if (!b) return true;
    // Block exact duplicate auto cards within the same year.
    if (info.btns.length > 1 && S.shown.some(([age, title]) => age === s.age && title === info.title) && !/^death$/i.test(info.title)) {
      S.dropped.push([s.age, info.title]);
      return false;
    }
    const important = meta.level === "critical" || meta.level === "high" || meta.requiresInput || meta.timeSensitive;
    const essential = important || ESSENTIAL.test(info.title + " " + info.tag);
    // [Year Engine] an incompatible non-essential event does not show in the same year
    let blocked = false;
    try {
      blocked = !essential && info.btns.length > 1 && window.Engine && Engine.Year && Engine.Year.blocks && Engine.Year.blocks(text);
    } catch {}
    if (blocked) {
      S.dropped.push([s.age, info.title]);
      return false;
    }
    if (b.n < b.max || (essential && info.btns.length > 1) || meta.level === "critical" || meta.level === "high" || meta.timeSensitive) {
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
        const meta = infer({ title: String(title || ""), tag: "", text: plain.slice(0, 80) }, window.__FL_QUEUED_META);
        const essential = meta.level === "critical" || meta.level === "high" || meta.requiresInput || meta.timeSensitive || ESSENTIAL.test(title + " " + plain.slice(0, 80));
        if (meta.level === "low" || meta.silent) {
          noticeAuto.delete(k);
          toLog({ title: String(title || ""), tag: "", lead: plain, level: meta.level, btns: [] });
          S.logged.push([s.age, title]);
          if (typeof cb === "function") setTimeout(cb, 0);
          return;
        }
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
  // Shared priority helpers used by queuePopup, acting, celebrity-world and other packs.
  window.FL_EVENTS = { LEVELS, RANK, normalize: norm, infer, logLow, meta: () => window.__FL_QUEUED_META || null };
})();
