/* NaBlooLife Mod Menu Plus (verified mod, loaded together with mod-menu.js). Adds tabs to the Mod Menu through MOD_MENU.addTab:
 *  Cheats  - switches: can't die, no arrests, locked stats, money floor, no illness, perfect job performance, never fired,
 *            auto promotion, everyone loves me, plus "age up x5 / x10" that waits for pop-ups.
 *  Money   - cash and bank, deposit / withdraw, scale your money, zero every debt.
 *  Life    - age, stats, fertility, attributes, talent, school grades.
 *  Job     - promote now, performance, pay, years, coworkers, fire / quit.
 *  Events  - search every event in the game (life, danger, job, coworker) and trigger it, let events repeat, roll a random one.
 *  People  - every relationship, birth control and fertility tools, clear exes and lovers.
 *  Crime   - clear heat everywhere, prison, serial killer / Dexter tools (set discipline and urge, trigger a Dexter+ event).
 *  Game    - game switches (the "mods" flags), save download / copy, hard reload that clears the cache.
 * Everything that edits the saved life goes through the menu's Undo. Switches are not saved: they reset on reload. */
(() => {
  "use strict";
  if (window.MOD_MENU_PLUS) return;

  const isNum = (v) => typeof v === "number" && Number.isFinite(v);
  const num = (v, d = 0) => (isNum(v) ? v : d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmt = (n) => Math.round(n).toLocaleString("en-US");
  const people = () =>
    [state.spouse, ...(state.lovers || []), ...(state.exes || []), ...(state.family || []), ...(state.friends || [])].filter((p) => p && typeof p === "object");
  const pname = (p) => `${p.first || p.name || "?"}${p.last ? " " + p.last : ""}`;
  const call = (name, ...a) => { try { return typeof window[name] === "function" ? window[name](...a) : undefined; } catch (e) { console.warn("[mod-menu-plus]", name, e); } };
  const ageBtn = () => document.getElementById("ageBtn");
  const popupOpen = () => { const w = document.getElementById("evWrap"); return !!(w && w.classList && w.classList.contains("open")); };

  // ------------------------------------------------------------------ switches (kept in memory, run by one timer)
  const T = {}; // key -> true while on
  const originals = {};
  let timer = null, aging = false;
  const lockers = {
    stats: () => state.stats && Object.keys(state.stats).forEach((k) => (state.stats[k] = 100)),
    floor: () => isNum(state.money) && state.money < T.floorAmt && (state.money = T.floorAmt),
    noill: () => { if (Array.isArray(state.ills) && state.ills.length) state.ills = []; if (Array.isArray(state.conds) && state.conds.length) state.conds = []; },
    perf: () => state.job && isNum(state.job.perf) && (state.job.perf = 100),
    love: () => people().forEach((p) => isNum(p.rel) && (p.rel = 100)),
  };
  function tick() {
    let any = false;
    for (const k of Object.keys(lockers)) if (T[k]) { any = true; try { lockers[k](); } catch {} }
    if (any) call("renderStats");
    else if (timer) (clearInterval(timer), (timer = null));
  }
  const startTimer = () => { if (!timer) timer = setInterval(tick, 600); };
  function wrapGlobal(name, make) {
    if (typeof window[name] !== "function" || originals[name]) return false;
    originals[name] = window[name];
    window[name] = make(originals[name]);
    return true;
  }
  const guard = (name, key, fallback) =>
    wrapGlobal(name, (orig) => function (...a) { return T[key] ? (fallback ? fallback.apply(this, a) : undefined) : orig.apply(this, a); });
  function installWraps() {
    guard("fireFromJob", "nofire");
    guard("arrest", "noarrest");
    guard("die", "nodie", () => {
      if (state.stats) state.stats.Health = Math.max(num(state.stats.Health), 35);
      call("renderStats");
      call("say", "I cheated death.");
    });
  }
  // after every Age Up: promote when there is a rank above
  let promoHooked = false;
  function hookPromo() {
    if (promoHooked || !ageBtn()) return;
    promoHooked = true;
    ageBtn().addEventListener("click", () => setTimeout(() => {
      if (T.promo && state.job && typeof window.nextRank === "function") { try { window.nextRank() && call("promote"); } catch {} }
    }, 1500));
  }

  function autoAge(n, done) {
    if (aging) return;
    aging = true;
    let left = n;
    const step = () => {
      if (!aging || state.dead || left <= 0) { aging = false; return done && done(); }
      if (popupOpen()) return setTimeout(step, 600);
      left--; ageBtn() && ageBtn().click();
      setTimeout(step, 1100);
    };
    step();
  }

  // ------------------------------------------------------------------ helpers over the menu context
  function section(ctx, text) {
    const d = ctx.el("div", "mm-sec", text);
    ctx.body.appendChild(d);
  }
  function grid(ctx) { const g = ctx.el("div", "mm-grid"); ctx.body.appendChild(g); return g; }
  function sw(ctx, key, label, note, extra) {
    const b = ctx.button(ctx.body, `${T[key] ? "ON" : "OFF"} · ${label}`, () => {
      T[key] = !T[key];
      ctx.ring("plus:" + key, !!T[key]);
      installWraps();
      extra && extra(T[key]);
      T[key] && lockers[key] && startTimer();
      ctx.show(currentTab);
    }, T[key] ? "on" : "");
    note && ctx.note(ctx.body, note);
    return b;
  }
  let currentTab = "Cheats";

  // ================================================================== tabs
  const TABS = {
    Cheats(ctx) {
      currentTab = "Cheats";
      installWraps(); hookPromo();
      ctx.note(ctx.body, "Switches stay on until you reload (the yellow ring on the button reminds you). Some of them make the game much easier.");
      section(ctx, "Survival");
      sw(ctx, "nodie", "Can't die", "When something would kill you, you survive with some health instead.");
      sw(ctx, "stats", "Lock all main stats at 100");
      sw(ctx, "noill", "No illnesses or conditions");
      section(ctx, "Law and work");
      sw(ctx, "noarrest", "Never get arrested", "arrest() does nothing while this is on. Prison you are already in is not removed.");
      sw(ctx, "nofire", "Never get fired");
      sw(ctx, "perf", "Perfect job performance");
      sw(ctx, "promo", "Promote me every Age Up", "Promotes after each Age Up whenever there is a rank above yours.", () => hookPromo());
      section(ctx, "People and money");
      sw(ctx, "love", "Everyone loves me (relationships locked at 100)");
      sw(ctx, "floor", "Money floor", `Keeps your bank balance at or above $${fmt(num(T.floorAmt, 1e6))}.`, (on) => on && (T.floorAmt ||= 1e6));
      const row = ctx.el("div", "mm-row"), input = ctx.el("input");
      input.type = "text"; input.inputMode = "numeric"; input.value = String(num(T.floorAmt, 1e6));
      input.addEventListener("change", () => { const n = Math.round(Number(input.value)); if (isNum(n) && n >= 0) T.floorAmt = n; input.value = String(num(T.floorAmt, 1e6)); });
      row.append(ctx.el("div", "mm-name", "Floor amount ($)"), input);
      ctx.body.appendChild(row);
      section(ctx, "Time");
      const g = grid(ctx);
      for (const n of [5, 10, 20]) ctx.button(g, `Age up x${n}`, () => { ctx.close(); autoAge(n); });
      ctx.button(g, aging ? "Stop auto age" : "(auto age idle)", () => { aging = false; ctx.show("Cheats"); });
      ctx.note(ctx.body, "Auto age waits while a pop-up is open and keeps going when you answer it.");
    },

    Money(ctx) {
      currentTab = "Money";
      ctx.note(ctx.body, `Bank balance: $${fmt(num(state.money))} · Cash: $${fmt(num(state.cash))}`);
      section(ctx, "Bank balance");
      const g = grid(ctx);
      for (const a of [1e4, 1e5, 1e6, 1e7, 1e8, 1e9]) ctx.button(g, `+$${a.toLocaleString("en-US")}`, () => { ctx.apply([[state, "money", num(state.money) + a]]); ctx.show("Money"); });
      section(ctx, "Cash in hand");
      const c = grid(ctx);
      for (const a of [1e3, 1e4, 1e5, 1e6]) ctx.button(c, `+$${a.toLocaleString("en-US")}`, () => { ctx.apply([[state, "cash", num(state.cash) + a]]); ctx.show("Money"); });
      section(ctx, "Move and scale");
      ctx.button(ctx.body, "Deposit all cash in the bank", () => { ctx.apply([[state, "money", num(state.money) + num(state.cash)], [state, "cash", 0]]); ctx.show("Money"); });
      ctx.button(ctx.body, "Withdraw all the bank balance as cash", () => { ctx.apply([[state, "cash", num(state.cash) + num(state.money)], [state, "money", 0]]); ctx.show("Money"); });
      const m = grid(ctx);
      ctx.button(m, "Double", () => { ctx.apply([[state, "money", num(state.money) * 2]]); ctx.show("Money"); });
      ctx.button(m, "x10", () => { ctx.apply([[state, "money", num(state.money) * 10]]); ctx.show("Money"); });
      ctx.button(m, "Halve", () => { ctx.apply([[state, "money", Math.round(num(state.money) / 2)]]); ctx.show("Money"); });
      ctx.button(m, "Set to $0", () => { ctx.apply([[state, "money", 0], [state, "cash", 0]]); ctx.show("Money"); });
      section(ctx, "Debts");
      ctx.button(ctx.body, "Zero every debt, loan and amount owed", () => {
        const ch = [];
        const scan = (o, d) => {
          if (!o || typeof o !== "object" || d > 2) return;
          for (const k of Object.keys(o)) {
            const v = o[k];
            if (isNum(v) && /^(debt|debts|loan|loans|owed|owe|balanceOwed|studentLoan|mortgage|unpaid)$/i.test(k)) v !== 0 && ch.push([o, k, 0]);
            else if (Array.isArray(v) && /^(loans|debts)$/i.test(k)) v.length && ch.push([o, k, []]);
            else if (v && typeof v === "object" && !Array.isArray(v)) scan(v, d + 1);
          }
        };
        scan(state, 0);
        ctx.apply(ch);
        ctx.note(ctx.body, ch.length ? `Cleared ${ch.length} debt field(s).` : "No debt fields found.");
      });
      ctx.group(ctx.body, "Edit exact values", (inner) => { ctx.valueRow(inner, state, "money", "Bank balance"); ctx.valueRow(inner, state, "cash", "Cash"); }, false);
    },

    Life(ctx) {
      currentTab = "Life";
      ctx.note(ctx.body, `Age ${state.age} · Born ${num(state.birthYear) ? state.birthYear : "?"}`);
      section(ctx, "Main stats");
      const g = grid(ctx);
      ctx.button(g, "All stats 100", () => { ctx.apply(Object.keys(state.stats || {}).map((k) => [state.stats, k, 100])); ctx.show("Life"); });
      ctx.button(g, "All stats 50", () => { ctx.apply(Object.keys(state.stats || {}).map((k) => [state.stats, k, 50])); ctx.show("Life"); });
      ctx.button(g, "All stats 1", () => { ctx.apply(Object.keys(state.stats || {}).map((k) => [state.stats, k, 1])); ctx.show("Life"); });
      ctx.button(g, "Heal fully", () => { ctx.apply([[state.stats, "Health", 100], [state, "ills", []], [state, "conds", []]]); ctx.show("Life"); });
      ctx.group(ctx.body, "Edit each stat", (inner) => state.stats && Object.keys(state.stats).forEach((k) => ctx.valueRow(inner, state.stats, k)), true);
      section(ctx, "Age (careful: it changes your age, not your history)");
      const a = grid(ctx);
      for (const d of [-1, 1, 5, 10]) ctx.button(a, `${d > 0 ? "+" : ""}${d} year${Math.abs(d) > 1 ? "s" : ""}`, () => { ctx.apply([[state, "age", clamp(num(state.age) + d, 0, 120)]]); call("renderAvatar"); ctx.show("Life"); });
      section(ctx, "Fertility");
      const f = grid(ctx);
      for (const v of [100, 50, 0]) ctx.button(f, `Fertility ${v}`, () => { state.attrs = state.attrs || {}; ctx.apply([[state.attrs, "Fertility", v]]); ctx.show("Life"); });
      ctx.note(ctx.body, "Fertility is read when you try for a baby.");
      if (state.attrs && Object.keys(state.attrs).length) ctx.group(ctx.body, "Attributes", (inner) => Object.keys(state.attrs).forEach((k) => ctx.valueRow(inner, state.attrs, k)), false);
      section(ctx, "Other");
      if (typeof state.talent === "string" || state.talent == null) ctx.group(ctx.body, "Talent", (inner) => ctx.valueRow(inner, state, "talent", "Talent (text)"), false);
      if (state.school && isNum(state.school.grades)) {
        ctx.button(ctx.body, "School: grades to 100 and no trouble", () => { ctx.apply([[state.school, "grades", 100], [state.school, "trouble", 0]]); ctx.show("Life"); });
      }
      ctx.button(ctx.body, "Clean slate: record, felony, expulsion, homeless", () => ctx.apply([[state, "record", 0], [state, "felony", null], [state, "expelled", null], [state, "homeless", null]]));
      ctx.button(ctx.body, "Reset 'depressed' and mental conditions", () => ctx.apply([[state, "depressed", null], [state, "conds", []]]));
    },

    Job(ctx) {
      currentTab = "Job";
      const j = state.job;
      if (!j) {
        ctx.note(ctx.body, "You have no job right now.");
        if (state.partJob) ctx.group(ctx.body, "Part-time job", (inner) => Object.keys(state.partJob).forEach((k) => ctx.valueRow(inner, state.partJob, k)), true);
        return;
      }
      ctx.note(ctx.body, `${j.t || "Job"} at ${j.emp || "?"} · pay $${fmt(num(j.pay))}/yr · performance ${num(j.perf)} · years ${num(j.yrs)} · rank ${num(j.rank)}`);
      section(ctx, "Career");
      const nr = typeof window.nextRank === "function" ? (() => { try { return window.nextRank(); } catch { return null; } })() : null;
      ctx.button(ctx.body, nr ? `Promote me now to ${nr.t}` : "Promote (no higher rank for this job)", () => { if (nr) { call("promote"); ctx.refresh(); ctx.show("Job"); } });
      const g = grid(ctx);
      ctx.button(g, "Performance 100", () => { ctx.apply([[j, "perf", 100]]); ctx.show("Job"); });
      ctx.button(g, "Performance 0", () => { ctx.apply([[j, "perf", 0]]); ctx.show("Job"); });
      ctx.button(g, "Pay x2", () => { ctx.apply([[j, "pay", Math.round(num(j.pay) * 2)]]); ctx.show("Job"); });
      ctx.button(g, "Pay +$50,000", () => { ctx.apply([[j, "pay", num(j.pay) + 50000]]); ctx.show("Job"); });
      ctx.button(g, "+5 years there", () => { ctx.apply([[j, "yrs", num(j.yrs) + 5]]); ctx.show("Job"); });
      ctx.button(g, "Reset years", () => { ctx.apply([[j, "yrs", 0]]); ctx.show("Job"); });
      section(ctx, "People at work");
      ctx.button(ctx.body, "Max every coworker relationship", () => ctx.apply((j.coworkers || []).filter((c) => isNum(c.rel)).map((c) => [c, "rel", 100])));
      ctx.button(ctx.body, "Everyone at work hates me", () => ctx.apply((j.coworkers || []).filter((c) => isNum(c.rel)).map((c) => [c, "rel", 0])));
      section(ctx, "Ending it");
      ctx.button(ctx.body, "Get fired right now", () => { ctx.close(); call("fireFromJob"); });
      ctx.group(ctx.body, "Edit the job", (inner) => Object.keys(j).filter((k) => ["string", "number", "boolean"].includes(typeof j[k])).forEach((k) => ctx.valueRow(inner, j, k)), false);
    },

    Events(ctx) {
      currentTab = "Events";
      const catalog = () => {
        const out = [];
        const add = (src, name, open) => name && out.push({ src, name: String(name), open });
        try { if (typeof EVENTS !== "undefined") for (const e of EVENTS) add("Life", e.t || e.title, () => call("openEvent", e)); } catch {}
        try { if (window.DANGER_EVENTS && typeof window.dangerEvent === "function") for (const e of window.DANGER_EVENTS) add("Danger", e.t, () => call("openEvent", window.dangerEvent(e))); } catch {}
        const j = state.job;
        try { if (j && typeof window.careerEvents === "function" && typeof window.workEvent === "function") for (const e of window.careerEvents(j)) add("Job", e.t, () => call("openEvent", window.workEvent(e))); } catch {}
        try { if (j && j.group && window.WORK_EVENTS && window.WORK_EVENTS[j.group]) for (const e of window.WORK_EVENTS[j.group]) add("Work", e.t, () => call("openEvent", window.workEvent(e))); } catch {}
        try { if (j && window.COWORKER_EVENTS) for (const e of window.COWORKER_EVENTS) add("Coworker", e.t, () => call("openEvent", window.workEvent(e))); } catch {}
        return out;
      };
      const all = catalog();
      ctx.note(ctx.body, `${all.length} events can be triggered for this life (life, danger, your job, coworkers). Pick one to open it now.`);
      const input = ctx.el("input", "mm-search");
      input.type = "text"; input.placeholder = "Search events by title (e.g. pregnancy, promotion, fight)";
      ctx.body.appendChild(input);
      const results = ctx.el("div");
      ctx.body.appendChild(results);
      const paint = () => {
        const q = input.value.trim().toLowerCase();
        results.replaceChildren();
        const hit = (q ? all.filter((e) => e.name.toLowerCase().includes(q)) : all.filter((e) => e.src === "Job" || e.src === "Work")).slice(0, 40);
        if (!hit.length) return void results.appendChild(ctx.el("div", "mm-note", q ? "No events match." : "Type to search."));
        for (const e of hit) ctx.button(results, `[${e.src}] ${e.name}`, () => { ctx.close(); setTimeout(() => { try { e.open(); } catch (x) { console.warn("[mod-menu-plus] event", x); } }, 150); });
      };
      input.addEventListener("input", paint);
      paint();
      section(ctx, "Shortcuts");
      ctx.button(ctx.body, "Random life event for my age now", () => {
        let pool = [];
        try { pool = (typeof EVENTS !== "undefined" ? EVENTS : []).filter((e) => state.age >= (e.min ?? 0) && state.age <= (e.max ?? 200) && (!e.ok || e.ok())); } catch {}
        if (!pool.length) return ctx.note(ctx.body, "No life event fits your age right now.");
        ctx.close(); setTimeout(() => call("openEvent", pool[Math.floor(Math.random() * pool.length)]), 150);
      });
      ctx.button(ctx.body, "Random job event now", () => {
        const jobs = all.filter((e) => e.src === "Job" || e.src === "Work");
        if (!jobs.length) return ctx.note(ctx.body, "Your job has no events loaded.");
        ctx.close(); setTimeout(() => jobs[Math.floor(Math.random() * jobs.length)].open(), 150);
      });
      ctx.button(ctx.body, "Let seen events happen again", () => {
        try { const seen = typeof window.evSeen === "function" ? window.evSeen() : typeof evSeen === "function" ? evSeen() : null; if (seen) { const n = Object.keys(seen).length; Object.keys(seen).forEach((k) => delete seen[k]); ctx.note(ctx.body, `Forgot ${n} seen event(s).`); } } catch (e) { ctx.note(ctx.body, "Could not reach the seen-events list."); }
      });
    },

    People(ctx) {
      currentTab = "People";
      const list = people();
      ctx.note(ctx.body, `${list.length} people in your life.`);
      section(ctx, "Relationships");
      const g = grid(ctx);
      ctx.button(g, "Everyone to 100", () => ctx.apply(list.filter((p) => isNum(p.rel)).map((p) => [p, "rel", 100])));
      ctx.button(g, "Everyone to 50", () => ctx.apply(list.filter((p) => isNum(p.rel)).map((p) => [p, "rel", 50])));
      ctx.button(g, "Everyone to 0", () => ctx.apply(list.filter((p) => isNum(p.rel)).map((p) => [p, "rel", 0])));
      ctx.button(g, "Friends are best friends", () => ctx.apply((state.friends || []).map((p) => [p, "best", true])));
      section(ctx, "Babies");
      const b = grid(ctx);
      ctx.button(b, "Birth control OFF for everyone", () => ctx.apply([...(state.lovers || []), ...(state.spouse ? [state.spouse] : []), ...(state.exes || [])].map((p) => [p, "bc", false]).concat([[state, "bc", false]])));
      ctx.button(b, "Partners fertility 100", () => ctx.apply([...(state.lovers || []), ...(state.spouse ? [state.spouse] : [])].map((p) => [p, "fertility", 100])));
      ctx.note(ctx.body, "Birth control and fertility decide whether a pregnancy can happen.");
      section(ctx, "Cleanup");
      ctx.button(ctx.body, "Remove all exes", () => ctx.apply([[state, "exes", []]]));
      ctx.button(ctx.body, "Remove all lovers (not your spouse)", () => ctx.apply([[state, "lovers", []]]));
      const cats = [["Spouse", state.spouse ? [state.spouse] : []], ["Lovers", state.lovers || []], ["Exes", state.exes || []], ["Friends", state.friends || []], ["Family", state.family || []]];
      for (const [label, arr] of cats) {
        if (!arr.length) continue;
        ctx.group(ctx.body, `${label} (${arr.length})`, (inner) => arr.slice(0, 60).forEach((p) => ctx.valueRow(inner, p, "rel", pname(p))), false);
      }
    },

    Crime(ctx) {
      currentTab = "Crime";
      ctx.note(ctx.body, state.prison ? "You are in prison." : "You are free.");
      section(ctx, "Heat and the law");
      ctx.button(ctx.body, "Clear heat, wanted level and suspicion everywhere", () => {
        const ch = [];
        const scan = (o, d) => {
          if (!o || typeof o !== "object" || d > 3) return;
          for (const k of Object.keys(o)) {
            if (k === "suspects" || k === "family" || k === "friends" || k === "lovers" || k === "exes") continue;
            const v = o[k];
            if (isNum(v) && /^(heat|wanted|wantedLevel|notice|suspicion|bounty|policeHeat)$/i.test(k) && v !== 0) ch.push([o, k, 0]);
            else if (v && typeof v === "object" && !Array.isArray(v)) scan(v, d + 1);
          }
        };
        scan(state, 0);
        ctx.apply(ch);
        ctx.note(ctx.body, ch.length ? `Cleared ${ch.length} heat value(s).` : "No heat values found.");
      });
      ctx.button(ctx.body, "Clean slate: record, charges, expulsion", () => ctx.apply([[state, "record", 0], [state, "felony", null], [state, "expelled", null]]));
      ctx.button(ctx.body, "Get out of prison", () => state.prison && ctx.apply([[state, "prison", null]]));
      if (state.prison && typeof state.prison === "object") ctx.group(ctx.body, "Edit the sentence", (inner) => Object.keys(state.prison).filter((k) => ["number", "boolean", "string"].includes(typeof state.prison[k])).forEach((k) => ctx.valueRow(inner, state.prison, k)), false);
      const s = state.serial;
      if (s && s.on) {
        section(ctx, "Serial killer");
        const g = grid(ctx);
        ctx.button(g, "Notice to 0", () => { ctx.apply([[s, "notice", 0]]); ctx.show("Crime"); });
        ctx.button(g, "Evidence to 0", () => { ctx.apply([[s, "evidence", 0]]); ctx.show("Crime"); });
        ctx.button(g, "Fame +20", () => { ctx.apply([[s, "fame", clamp(num(s.fame) + 20, 0, 100)]]); ctx.show("Crime"); });
        ctx.button(g, "Kills +5", () => { ctx.apply([[s, "kills", num(s.kills) + 5]]); ctx.show("Crime"); });
        ctx.group(ctx.body, "Edit serial killer numbers", (inner) => Object.keys(s).filter((k) => isNum(s[k])).forEach((k) => ctx.valueRow(inner, s, k)), false);
        const dx = window.FL_DEXTER && window.FL_DEXTER._state && window.FL_DEXTER._state();
        if (dx) {
          section(ctx, "Dexter");
          ctx.group(ctx.body, "The Code and the urge", (inner) => { ctx.valueRow(inner, dx.code, "discipline", "Discipline"); ctx.valueRow(inner, dx, "urge", "Urge"); ctx.valueRow(inner, dx, "hunted", "Killers hunted"); }, true);
          ctx.button(ctx.body, "Confirm every suspect as a guilty killer", () => ctx.apply((dx.suspects || []).flatMap((x) => [[x, "confirmed", true], [x, "guilty", true], [x, "knownEvidence", 100]])));
          const plus = window.FL_DEXTER_PLUS;
          if (plus && plus.EV && plus._state()) {
            const p = plus._state();
            ctx.group(ctx.body, "Dexter+", (inner) => {
              ctx.valueRow(inner, p, "trust", "Public trust in the police");
              ctx.valueRow(inner, p, "avengers", "Angry families");
            }, false);
            ctx.group(ctx.body, "Trigger a Dexter+ event now", (inner) => plus.EV.forEach((e) => ctx.button(inner, e.id, () => { ctx.close(); setTimeout(() => { try { e.run(state.serial, p); } catch (x) { console.warn("[mod-menu-plus]", x); } }, 150); })), false);
          }
        }
      }
    },

    Game(ctx) {
      currentTab = "Game";
      section(ctx, "Game switches");
      let flags = null;
      try { if (typeof mods !== "undefined" && mods && typeof mods === "object") flags = mods; } catch {}
      if (flags) {
        const keys = Object.keys(flags).filter((k) => typeof flags[k] === "boolean").sort();
        ctx.note(ctx.body, `${keys.length} switches from the game's mod settings. A change applies now; the game may not remember it after a reload.`);
        ctx.group(ctx.body, "All switches", (inner) => keys.forEach((k) => ctx.button(inner, `${flags[k] ? "ON" : "OFF"} · ${k}`, (b) => { flags[k] = !flags[k]; b.textContent = `${flags[k] ? "ON" : "OFF"} · ${k}`; b.classList.toggle("on", !!flags[k]); }, flags[k] ? "on" : "")), false);
      } else ctx.note(ctx.body, "The game's switch list is not reachable from here.");
      section(ctx, "Save");
      ctx.button(ctx.body, "Save the game now", () => {
        let p;
        try { p = call("blSaveLife"); } catch { p = false; }
        Promise.resolve(p).then(
          (ok) => {
            if (ok === true) ctx.note(ctx.body, "Saved.");
            else if (ok === false) ctx.note(ctx.body, "Not saved. " + (window.FL_SAVE_ERROR === "inactive" ? "Another tab is using the game." : window.FL_SAVE_ERROR === "locked" ? "The game is locked." : "Storage is blocked or full."));
            else ctx.note(ctx.body, "Not saved. The save system is not available.");
          },
          () => ctx.note(ctx.body, "Not saved. The save failed."),
        );
      });
      ctx.button(ctx.body, "Download this life as a file (.json)", () => {
        try {
          const blob = new Blob([JSON.stringify(state)], { type: "application/json" });
          const a = document.createElement("a");
          a.href = URL.createObjectURL(blob); a.download = `naboolife-${state.age}.json`;
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        } catch (e) { ctx.note(ctx.body, "Could not build the file."); }
      });
      ctx.button(ctx.body, "Copy this life to the clipboard", () => {
        try { navigator.clipboard.writeText(JSON.stringify(state)).then(() => ctx.note(ctx.body, "Copied."), () => ctx.note(ctx.body, "The browser blocked copying.")); } catch { ctx.note(ctx.body, "The browser blocked copying."); }
      });
      ctx.note(ctx.body, "To change values inside a life, use the Data tab. Putting a file back is not offered here because it can break a life.");
      section(ctx, "NaN guard");
      const ng = window.FL_NANGUARD;
      if (ng) {
        const n = ng.log().length;
        ctx.note(ctx.body, n ? `${n} bad value(s) were blocked and your amounts were kept. Copy the report and send it so the source can be fixed.` : "No bad values have been blocked in this session.");
        ctx.button(ctx.body, "Copy the NaN report", () => { try { navigator.clipboard.writeText(ng.report()).then(() => ctx.note(ctx.body, "Copied."), () => ctx.note(ctx.body, "The browser blocked copying.")); } catch { ctx.note(ctx.body, "The browser blocked copying."); } });
        ctx.button(ctx.body, "Clear the NaN log", () => { ng.clear(); ctx.show("Game"); });
      } else ctx.note(ctx.body, "The NaN guard is not loaded.");
      section(ctx, "Reloading");
      ctx.button(ctx.body, "Reload the page", () => location.reload());
      ctx.button(ctx.body, "Hard reload: clear the cache and the service worker", async () => {
        if (typeof confirm === "function" && !confirm("This clears cached game files (not your saves) and reloads. Continue?")) return;
        try { const regs = await navigator.serviceWorker.getRegistrations(); await Promise.all(regs.map((r) => r.unregister())); } catch {}
        try { const ks = await caches.keys(); await Promise.all(ks.map((k) => caches.delete(k))); } catch {}
        location.reload();
      });
      section(ctx, "Info");
      const loaded = (window.MOD_LOADER && window.MOD_LOADER.loaded && window.MOD_LOADER.loaded()) || [];
      ctx.note(ctx.body, `Age ${state.age} · money $${fmt(num(state.money))} · ${people().length} people · ${loaded.length} verified mod file(s) loaded`);
    },
  };

  function boot(tries = 0) {
    if (!window.MOD_MENU || typeof window.MOD_MENU.addTab !== "function") return tries < 200 ? setTimeout(() => boot(tries + 1), 100) : undefined;
    const style = document.createElement("style");
    style.textContent =
      "#modMenu .mm-sec{margin:12px 0 6px;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#8f7bd6}" +
      "#modMenu .mm-body .mm-sec:first-child{margin-top:2px}";
    document.head.appendChild(style);
    for (const [name, fn] of Object.entries(TABS)) window.MOD_MENU.addTab(name, (ctx) => { try { fn(ctx); } catch (e) { console.warn("[mod-menu-plus]", name, e); ctx.note(ctx.body, "This tab couldn't be shown for this life."); } });
    console.log("[mod-menu-plus] loaded");
  }
  window.MOD_MENU_PLUS = { TABS, T, autoAge, _boot: boot };
  boot();
})();
