/* [mod] Arcana (magic.js): an optional magic and fantasy layer. Design: MAGIC-DESIGN.md. Data: magic-data.js.
 *
 * A life with no state.magic is never touched, so old saves and non-magical lives play exactly as before. Magic comes from
 * the New Life screen ("born magical", which also hands you the family Tome), magic lessons (ages 13-17), joining a circle
 * (18+), a school, a curse, or a gifted parent.
 *   state.magic = { origin, school, spec, sk:{school:0-100}, lvl, mana, strain, notice, group, mentor, fam, lic, job,
 *                   known:[spellIds], recipes:[recipeIds], potions:{id:n}, inv:{h,r,p}, hexes:[], acts, hops, bad, rank,
 *                   supreme, tome }
 * Rules: spells and recipes are learned (circle training, bonding with a familiar, the Tome), not granted by skill alone.
 * The specialisation (Spellcaster / Potion Master) is permanent. 30 spells, 30 recipes. Spells cast on yourself cost you.
 * Family: relatives get a lazy `mg` flag; children of a gifted character may be gifted too.
 * Hooks (none in core except the New Life button): #ageBtn click -> tick(), openActivities -> an "Arcana" row.
 * API: FL_MAGIC.open(), FL_MAGIC.gift(origin, school), FL_MAGIC.state(), FL_MAGIC.tick().
 */
(() => {
  "use strict";
  if (window.FL_MAGIC || window.__FL_MAGIC_LOADING) return;
  window.__FL_MAGIC_LOADING = true;

  const D = window.FL_MAGIC_DATA;
  if (!D) return console.warn("[magic] magic-data.js did not load");
  const L = (k, v) => (window.FL_I18N && FL_I18N.L ? FL_I18N.L(k, v) : k);
  const rnd = Math.random;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const pickOf = (a) => a[Math.floor(rnd() * a.length)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const infl = () => (typeof window.inflFx === "function" ? window.inflFx() : 1);
  const money = (n) => (typeof usd === "function" ? usd(Math.round(n)) : "$" + Math.round(n).toLocaleString("en-US"));
  const price = (n) => Math.max(1, Math.round(n * infl()));
  const warn = (w, e) => console.warn("[magic] " + w, e);
  const say2 = (s) => { try { typeof say === "function" && say(s); } catch {} };
  const snd = (n) => { try { typeof play === "function" && play(n); } catch {} };
  const alive = () => !!(typeof state === "object" && state && !state.dead);
  const ACTS = 3; // arcane actions per year
  const SCHOOL = Object.fromEntries(D.SCHOOLS.map((s) => [s.id, s]));
  const SPELL = Object.fromEntries(D.SPELLS.map((s) => [s.id, s]));
  const RECIPE = Object.fromEntries(D.RECIPES.map((s) => [s.id, s]));
  const JOB = Object.fromEntries(D.JOBS.map((s) => [s.id, s]));
  const LOCS = [
    { id: "grove", icon: "emoji/1f9ea.png", need: 0, brewer: 0, yields: [3, 5, 0, 0, 0, 0], hurt: 0 },
    { id: "flats", icon: "emoji/1f525.png", need: 30, brewer: 1, yields: [0, 0, 2, 4, 0, 0], hurt: 0.2 },
    { id: "maze", icon: "emoji/1f47b.png", need: 55, brewer: 1, yields: [0, 0, 0, 0, 2, 3], hurt: 0.25 },
  ];

  // ------------------------------------------------------------------ state
  const M = () => (state.magic && typeof state.magic === "object" ? state.magic : null);
  const fix = (c) => { // fill in anything an older or hand-edited record lacks
    if (!c.sk || typeof c.sk !== "object") c.sk = {};
    D.SCHOOLS.forEach((s) => (c.sk[s.id] = cl(Number(c.sk[s.id]) || 0)));
    for (const k of ["mana", "strain", "notice", "bad", "acts"]) c[k] = Number(c[k]) || 0;
    if (c.mana === 0 && !c.init) c.mana = 100;
    c.init = 1;
    c.known = (Array.isArray(c.known) ? c.known : []).filter((id) => SPELL[id]);
    c.recipes = (Array.isArray(c.recipes) ? c.recipes : []).filter((id) => RECIPE[id]);
    if (!Array.isArray(c.hexes)) c.hexes = [];
    if (!c.potions || typeof c.potions !== "object") c.potions = {};
    if (!c.inv || typeof c.inv !== "object") c.inv = { h: 0, r: 0, p: 0 };
    ["h", "r", "p"].forEach((k) => (c.inv[k] = Math.max(0, Number(c.inv[k]) || 0)));
    if (c.hops == null) c.hops = 1;
    c.lvl = Math.max(0, ...D.SCHOOLS.map((s) => c.sk[s.id]));
    return c;
  };
  const rankOf = (c) => (c.lvl >= 85 && c.supreme ? 4 : c.lvl >= 60 ? 3 : c.lvl >= 35 ? 2 : c.lvl >= 15 ? 1 : 0);
  function checkRank(c) {
    const r = rankOf(c);
    if (r > (c.rank || 0)) say2(L("MAGIC_RANK_UP", { RANK: L("MAGIC_RANK_" + r) }));
    c.rank = Math.max(c.rank || 0, r);
  }

  // ------------------------------------------------------------------ what you may learn (specialisation rules)
  const spellOk = (sp, c) => sp.basic || (c.spec === "caster" && (!sp.ult || c.supreme));
  const recipeOk = (rc, c) => rc.basic || (c.spec === "brewer" && (!rc.ult || c.supreme));
  // training / bonding teach everything allowed except the ultimate pages, which only the Tome gives
  const learnableSpells = (c) => D.SPELLS.filter((s) => !s.ult && spellOk(s, c) && c.sk[s.school] >= s.lvl && !c.known.includes(s.id));
  const learnableRecipes = (c) => D.RECIPES.filter((r) => !r.ult && recipeOk(r, c) && c.sk.root >= r.lvl && !c.recipes.includes(r.id));
  // learn one random spell or recipe from a list of candidates; returns true if something was learned
  function learnFrom(c, spells, recipes) {
    const opts = [];
    if (spells.length) opts.push("s");
    if (recipes.length) opts.push("r");
    if (!opts.length) return false;
    if (pickOf(opts) === "s") {
      const sp = pickOf(spells); c.known.push(sp.id);
      say2(L("MAGIC_LEARNED_SPELL", { SPELL: L("MAGIC_SP_" + sp.id) }));
    } else {
      const rc = pickOf(recipes); c.recipes.push(rc.id);
      say2(L("MAGIC_LEARNED_RECIPE", { POTION: L("MAGIC_PO_" + rc.id) }));
    }
    return true;
  }
  const countKnown = (c) => ({
    sp: c.known.filter((id) => !SPELL[id].ult).length,
    po: c.recipes.filter((id) => !RECIPE[id].ult).length,
  });
  // the Archmage Trial asks for most of what your path can learn
  const trialNeed = (c) => (c.spec === "caster" ? { sp: 20, po: 8 } : { sp: 8, po: 20 });

  function gift(origin, school) {
    if (!alive() || M()) return M();
    if (state.vampire || state.vamp) { try { notice(L("MAGIC_TITLE"), L("MAGIC_NO_VAMP")); } catch {} return null; } // witch and vampire never mix
    const c = fix((state.magic = { origin, school: school || D.SCHOOLS[ri(0, 4)].id, acts: ACTS, sk: {} }));
    c.sk[c.school] = origin === "learned" ? 12 : ri(6, 14);
    c.sk.root = Math.max(c.sk.root, 8);
    c.mana = 100;
    if (origin === "cursed") c.strain = 35;
    fix(c);
    say2(L({ born: "MAGIC_BORN", awakened: "MAGIC_AWAKEN", learned: "MAGIC_LEARN_START", cursed: "MAGIC_CURSE_START", bloodline: "MAGIC_BORN" }[origin] || "MAGIC_AWAKEN"));
    const basicSp = D.SPELLS.filter((s) => s.basic && c.sk[s.school] >= s.lvl);
    const basicRc = D.RECIPES.filter((r) => r.basic && c.sk.root >= r.lvl);
    const tomeSp = D.SPELLS.filter((s) => s.basic), tomeRc = D.RECIPES.filter((r) => r.basic); // the Tome ignores your skill
    if (origin === "born" || origin === "bloodline") {
      // a magical family hands down its Tome: some spells and recipes to start with
      c.tome = 1;
      say2(L("MAGIC_TOME_INHERIT"));
      for (let i = 0; i < 4; i++) { const s = tomeSp.filter((x) => !c.known.includes(x.id)); if (s.length) c.known.push(pickOf(s).id); }
      for (let i = 0; i < 3; i++) { const r = tomeRc.filter((x) => !c.recipes.includes(x.id)); if (r.length) c.recipes.push(pickOf(r).id); }
    } else {
      learnFrom(c, basicSp, []);
      learnFrom(c, [], basicRc);
    }
    checkRank(c);
    return c;
  }

  // ------------------------------------------------------------------ effects
  const statName = () => ({ hap: L("LIFE_EVENTS_HAPPINESS"), hea: L("KID_EVENTS_HEALTH"), sma: L("LIFE_EVENTS_SMARTS"), loo: L("LIFE_EVENTS_LOOKS") });
  function applyFx(c, fx) {
    if (!fx) return;
    const st = state.stats || (state.stats = {});
    const names = statName();
    for (const k in names) if (fx[k]) st[names[k]] = cl((Number(st[names[k]]) || 0) + fx[k]);
    if (fx.money) state.money = (Number(state.money) || 0) + Math.round(fx.money * infl());
    if (fx.mana) c.mana = cl(c.mana + fx.mana);
    if (fx.strain) c.strain = cl(c.strain + fx.strain);
    if (fx.notice) c.notice = cl(c.notice + fx.notice);
    if (fx.skill) c.sk[c.school] = cl((c.sk[c.school] || 0) + fx.skill);
    if (fx.hex) c.hexes.push({ id: fx.hex, y: ri(2, 5) });
    if (fx.unhex) c.hexes.shift();
    if (fx.mentor) c.mentor = { school: c.school };
    fix(c);
    checkRank(c);
    try { typeof renderStats === "function" && renderStats(); } catch {}
  }

  // ------------------------------------------------------------------ yearly tick
  const inPrison = () => !!state.prison;
  function tick() {
    if (!alive()) return;
    const c = M();
    famScan(c);
    if (!c) return roll();
    fix(c);
    c.acts = ACTS;
    c.hops = 1 + Math.floor(c.lvl / 25) + (c.fam && c.fam.id === "fox" ? 1 : 0); // the more skilled you are, the more you can hop
    if (c.fam) { c.fam.bond = cl((c.fam.bond || 0) + 5); if (c.fam.id === "raven") c.notice = cl(c.notice - 2); }
    c.mana = cl(c.mana + 60 + (c.fam && c.fam.id === "cat" ? 10 : 0) - c.strain / 2);
    c.strain = cl(c.strain - (c.origin === "cursed" ? 3 : 8) - (c.mentor ? 2 : 0));
    if (c.origin === "cursed") c.strain = Math.max(c.strain, 25);
    c.hexes = c.hexes.filter((h) => {
      if (h.id === "frail") applyFx(c, { hea: -3 });
      else if (h.id === "whisper") applyFx(c, { hap: -3 });
      else if (h.id === "luck") applyFx(c, { money: -800 });
      return --h.y > 0;
    });
    if (c.strain >= 70) { applyFx(c, { hea: -3 }); say2(L("MAGIC_STRAIN_HIGH")); }
    else if (c.strain < 20 && c.lvl >= 30) applyFx(c, { hea: 1 });
    if (c.strain >= 80 && window.FL_MH && typeof FL_MH.trauma === "function" && rnd() < 0.15) { try { FL_MH.trauma("magic", 25); } catch {} }
    if (c.mentor && rnd() < 0.03) { c.mentor = null; say2(L("MAGIC_MENTOR_LOST")); }
    const circ = D.CIRCLES.find((x) => x.id === c.group);
    c.notice = cl(c.notice - (c.lic ? 0 : 3) + (circ ? circ.notice : 0));
    if (c.lic) { if (state.money >= price(600)) state.money -= price(600); else c.lic = 0; c.notice = Math.max(c.notice, 20); }
    if (c.job && JOB[c.job.id]) {
      const j = JOB[c.job.id];
      const pay = Math.round(j.pay * (0.6 + rankOf(c) * 0.2) * infl());
      state.money = (Number(state.money) || 0) + pay;
      c.strain = cl(c.strain + j.strain);
      c.job.yrs = (c.job.yrs || 0) + 1;
      say2(L("MAGIC_JOB_PAY", { AMOUNT: money(pay) }));
    }
    law(c);
    if (!state.dead) event(c);
  }
  // born magical: chosen on the New Life screen (state.mgBorn). Gives the gift once, at the start of the life.
  function roll() {
    if (state.mgBorn && !state.mgRoll) { state.mgRoll = 1; gift("born"); }
  }
  // children of a gifted character may be gifted too (checked once per child, at age-up)
  function famScan(c) {
    if (!c || !Array.isArray(state.family)) return;
    state.family.forEach((r) => {
      if (!r || typeof r !== "object") return;
      const isKid = /^(child|baby)/i.test(String(r.kind || ""));
      if (isKid && r.mg === undefined) r.mg = rnd() < (c.origin ? 0.35 : 0.02) ? 1 : 0;
      if (isKid && r.mg === 1 && !r.mgSeen && Number(r.ageOffset) + state.age >= 6) {
        r.mgSeen = 1;
        say2(L("MAGIC_SPARK_CHILD"));
      }
    });
  }

  // ------------------------------------------------------------------ law
  function law(c) {
    if (inPrison() || c.lic && !c.bad) return;
    if (c.notice >= 60 && rnd() < 0.25) {
      say2(L("MAGIC_LAW_RAID"));
      c.notice = 40;
      const crime = L(c.bad ? "MAGIC_CRIME_HEX" : "MAGIC_CRIME_CAST");
      setTimeout(() => typeof arrest === "function" && arrest(crime, [1, 3]), 50);
    } else if (c.notice >= 30 && rnd() < 0.2) {
      const fine = price(ri(300, 1500));
      state.money = (Number(state.money) || 0) - fine;
      c.notice -= 5;
      say2(L("MAGIC_LAW_QUESTIONED"));
      say2(L("MAGIC_LAW_FINE", { AMOUNT: money(fine) }));
    }
  }

  // ------------------------------------------------------------------ events
  function pickW(list) {
    const total = list.reduce((s, e) => s + e.w, 0);
    let r = rnd() * total;
    for (const e of list) if ((r -= e.w) <= 0) return e;
    return list[list.length - 1];
  }
  function event(c) {
    if (rnd() > 0.35 || inPrison() || typeof jCard !== "function") return;
    const ev = pickW(D.EVENTS.filter((e) => { try { return e.when(c, state); } catch { return false; } }));
    if (!ev) return;
    const key = "MAGIC_EV_" + ev.id;
    const run = (ch, side) => () => {
      if (ch.duel) return duel(c);
      if (ch.raid && rnd() < ch.raid) setTimeout(() => typeof arrest === "function" && arrest(L("MAGIC_CRIME_CAST"), [1, 3]), 50);
      applyFx(c, ch.fx);
      return L(key + (side === "a" ? "_AR" : "_BR"));
    };
    jCard({
      tag: L("MAGIC_EVENT_TAG"),
      iconSrc: "emoji/2728.png",
      title: L(key + "_T"),
      lead: L(key + "_L"),
      choices: [[L(key + "_A"), run(ev.a, "a")], [L(key + "_B"), run(ev.b, "b")]],
    });
  }
  function duel(c) {
    const me = c.lvl + ri(-15, 15) - (c.strain > 60 ? 10 : 0) + (c.spec === "caster" ? 10 : 0) + c.known.length;
    const foe = Math.max(8, c.lvl + ri(-20, 20));
    c.strain = cl(c.strain + 8);
    if (me > foe + 5) { applyFx(c, { hap: 4, skill: 2, notice: 8 }); return L("MAGIC_DUEL_WIN"); }
    if (me < foe - 5) { applyFx(c, { hea: -5, hap: -3 }); return L("MAGIC_DUEL_LOSE"); }
    applyFx(c, { skill: 1 });
    return L("MAGIC_DUEL_DRAW");
  }

  // ------------------------------------------------------------------ screens (reuse the game's list screen)
  const ready = () => typeof screen !== "undefined" && typeof sList !== "undefined";
  function show(title, back, html, bind) {
    sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
    sBack.onclick = back;
    sList.innerHTML = html;
    screen.classList.add("open");
    sList.querySelectorAll("[data-mg]").forEach((el) => (el.onclick = () => { snd("choice"); bind(el.dataset.mg); }));
  }
  const row = (id, icon, t, s, dis) =>
    `<div class="row${dis ? " dis" : ""}" ${dis ? "" : `data-mg="${esc(id)}"`}><img src="${icon}" alt="" style="object-fit:contain"><div class="t"><b>${esc(t)}</b><span>${esc(s)}</span></div></div>`;
  const sec = (t) => `<div class="sec">${esc(t)}</div>`;
  const bar = (label, v, color) =>
    window.FL_BARS ? FL_BARS.html(label, v, color) : `<div style="margin:3px 0"><span style="font-size:12px;opacity:.8">${esc(label)} ${Math.round(v)}%</span><i style="display:block;height:7px;border-radius:4px;background:#0002;overflow:hidden"><u style="display:block;height:100%;width:${cl(v)}%;background:${color}"></u></i></div>`;
  const toActs = () => (typeof openActivities === "function" ? openActivities() : screen.classList.remove("open"));
  const pickList = (title, items, onPick) => show(title, open, items.map((i) => row(...i)).join(""), onPick); // items: [[id, icon, title, sub, disabled]]
  const msg = (k, v) => notice(L("MAGIC_TITLE"), L(k, v));
  const lessonsOpen = (c) => (state.age >= 13 && state.age < 18) || !!c.group; // lessons: ages 13-17, then only through a circle
  const bagCount = (c) => Object.values(c.potions).reduce((a, b) => a + b, 0);
  const jobPay = (c, j) => Math.round(j.pay * (0.6 + rankOf(c) * 0.2) * infl());

  function open() {
    if (!ready() || !alive()) return;
    const c = M() && fix(M());
    if (!c) return openStart();
    const cn = countKnown(c);
    let h = sec(L("MAGIC_SEC_YOU")) +
      `<div class="row" style="flex-direction:column;align-items:stretch;height:auto;padding:10px 14px"><b>${esc(L("MAGIC_RANK_" + rankOf(c)))} · ${esc(L("MAGIC_ORIGIN_" + c.origin))}${c.spec ? " · " + esc(L("MAGIC_SPEC_" + c.spec)) : ""}</b>` +
      bar(L("MAGIC_BAR_MANA"), c.mana, "#3d7ea6") + bar(L("MAGIC_BAR_STRAIN"), c.strain, c.strain >= 70 ? "#b3261e" : "#f5841f") + bar(L("MAGIC_BAR_NOTICE"), c.notice, "#6b2f8f") + `</div>`;
    h += sec(L("MAGIC_SEC_ACTIONS")) +
      row("", "emoji/2728.png", L("MAGIC_ACTIONS_LEFT", { N: c.acts }), c.hexes.map((x) => L("MAGIC_HEX_LINE", { HEX: L("MAGIC_HEX_" + x.id), Y: x.y })).join(", ") || L("MAGIC_HEX_NONE"), true) +
      row("train", "emoji/1f56f-fe0f.png", L("MAGIC_ACT_TRAIN"), L("MAGIC_ACT_TRAIN_D")) +
      row("bond", "emoji/1f47b.png", L("MAGIC_ACT_BOND"), c.fam ? L("MAGIC_FAM_BOND", { N: c.fam.bond || 0 }) : L("MAGIC_BOND_NEED")) +
      row("practise", "emoji/1f4d6.png", L("MAGIC_ACT_PRACTISE"), L("MAGIC_ACT_PRACTISE_D")) +
      row("study", "emoji/1f4dc.png", L("MAGIC_ACT_STUDY"), (lessonsOpen(c) ? L("MAGIC_ACT_STUDY_D") + " " + money(price(4000)) : L("MAGIC_LESSON_AGE"))) +
      row("meditate", "emoji/1f56f-fe0f.png", L("MAGIC_ACT_MEDITATE"), L("MAGIC_ACT_MEDITATE_D")) +
      row("cast", "emoji/2728.png", L("MAGIC_ACT_CAST"), L("MAGIC_ACT_CAST_D", { N: c.known.length })) +
      row("forage", "emoji/1f9ea.png", L("MAGIC_ACT_FORAGE"), L("MAGIC_INV_LINE", { H: c.inv.h, R: c.inv.r, P: c.inv.p })) +
      row("brew", "emoji/1f9ea.png", L("MAGIC_ACT_BREW"), L("MAGIC_ACT_BREW_D", { N: c.recipes.length })) +
      row("bag", "emoji/1f9ea.png", L("MAGIC_ACT_BAG"), L("MAGIC_ACT_BAG_D", { N: bagCount(c) })) +
      row("hop", "emoji/2728.png", L("MAGIC_ACT_HOP"), L("MAGIC_ACT_HOP_D", { N: c.hops })) +
      row("circle", "emoji/1f52e.png", L("MAGIC_ACT_CIRCLE"), L("MAGIC_CIRCLE_" + (c.group || "none"))) +
      row("mentor", "emoji/1f9ea.png", L("MAGIC_ACT_MENTOR"), c.mentor ? L("MAGIC_MENTOR_HAVE") : L("MAGIC_ACT_MENTOR_D")) +
      row("duel", "emoji/1f525.png", L("MAGIC_ACT_DUEL"), L("MAGIC_ACT_DUEL_D")) +
      row("licence", "emoji/1f4dc.png", L("MAGIC_ACT_LICENCE"), c.lic ? L("MAGIC_ACT_LICENCE_ON") : L("MAGIC_ACT_LICENCE_D", { COST: money(price(600)) }));
    h += sec(L("MAGIC_SEC_PATH")) +
      row("fam", "emoji/1f47b.png", L("MAGIC_ACT_FAM"), c.fam ? L("MAGIC_FAM_" + c.fam.id) + " · " + L("MAGIC_FAM_BOND", { N: c.fam.bond || 0 }) : L("MAGIC_ACT_FAM_D")) +
      row("spec", "emoji/1f4d6.png", L("MAGIC_SPEC_T"), c.spec ? L("MAGIC_SPEC_" + c.spec) + " · " + L("MAGIC_SPEC_FIXED") : L("MAGIC_SPEC_D")) +
      (c.supreme ? row("tome", "emoji/1f4d6.png", L("MAGIC_ACT_TOME"), L("MAGIC_ACT_TOME_D")) : row("trial", "emoji/1f451.png", L("MAGIC_ACT_TRIAL"), L("MAGIC_ACT_TRIAL_D"))) +
      row("", "emoji/1f4d6.png", L("MAGIC_SEC_SPELLS"), L("MAGIC_TRIAL_REQ_SP", { N: cn.sp, NEED: D.SPELLS.filter((s) => !s.ult && spellOk(s, c)).length }) + " · " + L("MAGIC_TRIAL_REQ_PO", { N: cn.po, NEED: D.RECIPES.filter((r) => !r.ult && recipeOk(r, c)).length }), true);
    h += sec(L("MAGIC_SEC_SCHOOLS")) + D.SCHOOLS.map((s) => row("", s.icon, L("MAGIC_SCHOOL_" + s.id), L("MAGIC_SKILL_LINE", { LVL: c.sk[s.id] }) + " · " + L("MAGIC_SCHOOL_" + s.id + "_D"), true)).join("");
    h += sec(L("MAGIC_SEC_CAREER")) + row("job", "emoji/1f4b0.png", c.job ? L("MAGIC_JOB_" + c.job.id) : L("MAGIC_JOB_none"), c.job ? L("MAGIC_JOB_LINE", { SALARY: money(jobPay(c, JOB[c.job.id])) }) : "");
    const kin = (state.family || []).filter((r) => r && r.mg === 1);
    h += sec(L("MAGIC_SEC_FAMILY")) + (kin.length ? kin.map((r) => row("", "emoji/2728.png", L("MAGIC_FAM_LINE", { NAME: ((r.first || "") + " " + (r.last || "")).trim(), KIND: String(r.kind || "") }), "", true)).join("") : row("", "emoji/2728.png", L("MAGIC_FAM_NONE"), "", true));
    show(L("MAGIC_TITLE"), toActs, h, (id) => act(id, c));
  }

  // a life with no magic yet: lessons at 13-17, a circle at 18+
  function openStart() {
    let h = "";
    if (state.age >= 18) h += sec(L("MAGIC_ACT_SEEK")) + row("seek", "emoji/1f56f-fe0f.png", L("MAGIC_ACT_SEEK"), L("MAGIC_ACT_SEEK_D"));
    if (state.age >= 13 && state.age < 18) h += sec(L("MAGIC_ENROL_TITLE")) + row("enrol", "emoji/1f4d6.png", L("MAGIC_ENROL_TITLE"), L("MAGIC_ENROL_TEXT", { COST: money(price(3000)) }));
    if (!h) h = row("", "emoji/2728.png", L("MAGIC_NAME"), L("MAGIC_ACT_SUB_NEW"), true);
    show(L("MAGIC_TITLE"), toActs, h, (id) => {
      if (id === "seek") {
        if (state.mgTry === state.age) return msg("MAGIC_SEEK_NO");
        state.mgTry = state.age;
        if (rnd() < 0.55 && gift("learned")) { M().group = "lantern"; say2(L("MAGIC_SEEK_OK")); return open(); }
        return msg("MAGIC_SEEK_NO");
      }
      if (id === "enrol") {
        if (state.money < price(3000)) return msg("MAGIC_NEED_MONEY");
        state.money -= price(3000);
        gift("learned");
        open();
      }
    });
  }
  const spend = (c) => {
    if (inPrison()) { msg("MAGIC_IN_PRISON"); return false; }
    if (c.acts <= 0) { msg("MAGIC_NO_ACTIONS"); return false; }
    c.acts--;
    return true;
  };

  function act(id, c) {
    if (id === "practise" || id === "study") {
      const cost = id === "study" ? price(4000) : 0;
      if (id === "study" && !lessonsOpen(c)) return msg("MAGIC_LESSON_AGE");
      if (cost && state.money < cost) return msg("MAGIC_NEED_MONEY");
      return pickList(L("MAGIC_PICK_SCHOOL"), D.SCHOOLS.map((s) => ["pick:" + s.id, s.icon, L("MAGIC_SCHOOL_" + s.id), L("MAGIC_SKILL_LINE", { LVL: c.sk[s.id] })]), (pid) => {
        const sid = pid.slice(5);
        if (!spend(c)) return open();
        if (cost) state.money -= cost;
        const gain = Math.round((id === "study" ? ri(5, 9) : ri(2, 5)) * (c.mentor ? 1.5 : 1)) + (c.fam && c.fam.id === "owl" ? 1 : 0);
        c.school = sid;
        c.sk[sid] = cl(c.sk[sid] + gain);
        c.strain = cl(c.strain + (id === "study" ? 2 : 5));
        fix(c); checkRank(c);
        say2(L(id === "study" ? "MAGIC_STUDIED" : "MAGIC_PRACTISED", { SCHOOL: L("MAGIC_SCHOOL_" + sid), LVL: c.sk[sid] }));
        open();
      });
    }
    if (id === "meditate") { if (spend(c)) { applyFx(c, { strain: -15, hap: 2 }); say2(L("MAGIC_MEDITATED")); } return open(); }
    if (id === "train") { // learn from circle members
      if (!c.group) return msg("MAGIC_TRAIN_NEED");
      if (!learnableSpells(c).length && !learnableRecipes(c).length) return msg("MAGIC_TRAIN_NOTHING");
      if (!spend(c)) return open();
      if (rnd() < 0.7 + (c.mentor ? 0.1 : 0)) learnFrom(c, learnableSpells(c), learnableRecipes(c)); else say2(L("MAGIC_TRAIN_FAIL"));
      c.strain = cl(c.strain + 2);
      return open();
    }
    if (id === "bond") { // learn through your familiar
      if (!c.fam) return msg("MAGIC_BOND_NEED");
      if (!learnableSpells(c).length && !learnableRecipes(c).length) return msg("MAGIC_TRAIN_NOTHING");
      if (!spend(c)) return open();
      if (rnd() < 0.3 + (c.fam.bond || 0) / 200 + 0.2) learnFrom(c, learnableSpells(c), learnableRecipes(c)); else say2(L("MAGIC_TRAIN_FAIL"));
      c.fam.bond = cl((c.fam.bond || 0) + 3);
      return open();
    }
    if (id === "cast") {
      if (!c.known.length) return msg("MAGIC_CAST_NOTHING");
      return pickList(L("MAGIC_SEC_SPELLS"), c.known.map((sid) => ["sp:" + sid, SCHOOL[SPELL[sid].school].icon, L("MAGIC_SP_" + sid) + (SPELL[sid].bad ? " ⚠" : ""), L("MAGIC_SPELL_LINE", { SCHOOL: L("MAGIC_SCHOOL_" + SPELL[sid].school), MANA: SPELL[sid].mana })]), (pid) => {
        const sp = SPELL[pid.slice(3)];
        if (c.mana < sp.mana) return msg("MAGIC_NO_MANA");
        pickList(L("MAGIC_TARGET_TITLE"), ["self", "kin", "other"].map((t) => ["tg:" + t, "emoji/2728.png", L("MAGIC_TARGET_" + t), L("MAGIC_TARGET_" + t + "_D")]), (tid) => cast(c, sp, tid.slice(3)));
      });
    }
    if (id === "forage") {
      const brewer = c.spec === "brewer";
      return pickList(L("MAGIC_ACT_FORAGE"), LOCS.map((p) => {
        const ok = (!p.brewer || brewer) && c.sk.root >= p.need;
        return ["loc:" + p.id, p.icon, L("MAGIC_LOC_" + p.id), ok ? L("MAGIC_LOC_" + p.id + "_D") : L("MAGIC_LOC_LOCKED", { LVL: p.need }), !ok];
      }), (pid) => {
        const p = LOCS.find((x) => x.id === pid.slice(4));
        if (!spend(c)) return open();
        const y = p.yields.map((_, i) => (i % 2 ? 0 : p.yields[i] ? ri(p.yields[i], p.yields[i + 1]) : 0));
        const got = { h: 0, r: 0, p: 0 };
        got.h = y[0]; got.r = y[2]; got.p = y[4];
        ["h", "r", "p"].forEach((k) => (c.inv[k] += got[k]));
        say2(L("MAGIC_FORAGED", { PLACE: L("MAGIC_LOC_" + p.id), H: got.h, R: got.r, P: got.p }));
        if (rnd() < p.hurt) { applyFx(c, { hea: -3, strain: 4 }); say2(L("MAGIC_FORAGE_HURT", { PLACE: L("MAGIC_LOC_" + p.id) })); }
        open();
      });
    }
    if (id === "brew") {
      if (!c.recipes.length) return msg("MAGIC_CAST_NOTHING");
      return pickList(L("MAGIC_ACT_BREW"), c.recipes.map((rid) => { const r = RECIPE[rid]; return ["rc:" + rid, "emoji/1f9ea.png", L("MAGIC_PO_" + rid) + (r.bad ? " ⚠" : ""), L("MAGIC_RECIPE_LINE", { H: r.h, R: r.r, P: r.p, MANA: r.mana })]; }), (pid) => {
        const rc = RECIPE[pid.slice(3)];
        if (c.mana < rc.mana) return msg("MAGIC_NO_MANA");
        if (c.inv.h < rc.h || c.inv.r < rc.r || c.inv.p < rc.p) return msg("MAGIC_BREW_NEEDS");
        show(L("MAGIC_TEMP_TITLE"), () => act("brew", c),
          row("", "emoji/1f9ea.png", L("MAGIC_PO_" + rc.id), L("MAGIC_TEMP_HINT", { T: L("MAGIC_TEMP_" + rc.temp) }), true) +
          [0, 1, 2].map((t) => row("t:" + t, "emoji/1f525.png", L("MAGIC_TEMP_" + t), "")).join(""), (tid) => brew(c, rc, +tid.slice(2)));
      });
    }
    if (id === "bag") {
      const have = Object.keys(c.potions).filter((k) => c.potions[k] > 0 && RECIPE[k]);
      if (!have.length) return msg("MAGIC_BAG_EMPTY");
      const items = [];
      have.forEach((k) => {
        const name = L("MAGIC_PO_" + k), val = Math.round(RECIPE[k].sell * infl() * (c.spec === "brewer" ? 1.3 : 1));
        items.push(["dr:" + k, "emoji/1f9ea.png", L("MAGIC_DRINK", { POTION: name }), L("MAGIC_POTION_COUNT", { POTION: name, N: c.potions[k] })]);
        items.push(["sl:" + k, "emoji/1f4b0.png", L("MAGIC_SELL", { POTION: name }), money(val)]);
        if (RECIPE[k].animal) items.push(["gv:" + k, "emoji/1f47b.png", L("MAGIC_GIVE", { POTION: name }), ""]);
      });
      return pickList(L("MAGIC_ACT_BAG"), items, (pid) => {
        const kind = pid.slice(0, 2), k = pid.slice(3), name = L("MAGIC_PO_" + k);
        if (!(c.potions[k] > 0)) return open();
        c.potions[k]--;
        if (kind === "dr") { applyFx(c, RECIPE[k].fx); say2(L("MAGIC_DRANK", { POTION: name })); }
        else if (kind === "gv") { // the animal potion on a rival: loud, illegal
          applyFx(c, { hap: 3, notice: 35 }); c.bad++;
          say2(L("MAGIC_BEAST_DONE"));
          if (rnd() < 0.5) setTimeout(() => typeof arrest === "function" && arrest(L("MAGIC_CRIME_BEAST"), [1, 4]), 50);
        } else { const val = Math.round(RECIPE[k].sell * infl() * (c.spec === "brewer" ? 1.3 : 1)); state.money = (Number(state.money) || 0) + val; if (RECIPE[k].bad) c.notice = cl(c.notice + 6); say2(L("MAGIC_SOLD", { POTION: name, AMOUNT: money(val) })); }
        open();
      });
    }
    if (id === "hop") {
      if (c.hops <= 0) return msg("MAGIC_HOP_NONE");
      if (c.mana < 15) return msg("MAGIC_NO_MANA");
      if (!spend(c)) return open();
      c.hops--; c.mana -= 15;
      applyFx(c, { hap: 4, strain: -3 });
      say2(L("MAGIC_HOP_OK"));
      if (rnd() < 0.3) { applyFx(c, { money: ri(100, 900) }); say2(L("MAGIC_HOP_FIND")); }
      return open();
    }
    if (id === "circle") {
      return pickList(L("MAGIC_ACT_CIRCLE"), D.CIRCLES.map((x) => ["cir:" + x.id, x.icon, L("MAGIC_CIRCLE_" + x.id) + (c.group === x.id ? " ✔" : ""), L("MAGIC_CIRCLE_" + x.id + "_D")]).concat(c.group ? [["cir:", "emoji/1f4dc.png", L("MAGIC_CIRCLE_none"), ""]] : []), (pid) => {
        const g = pid.slice(4);
        if (!g) { say2(L("MAGIC_CIRCLE_LEFT", { CIRCLE: L("MAGIC_CIRCLE_" + c.group) })); c.group = null; return open(); }
        if (D.CIRCLES.find((x) => x.id === g).clean && c.bad) return msg("MAGIC_CIRCLE_DENIED");
        c.group = g;
        say2(L("MAGIC_CIRCLE_JOINED", { CIRCLE: L("MAGIC_CIRCLE_" + g) }));
        open();
      });
    }
    if (id === "mentor") { if (c.mentor) return msg("MAGIC_MENTOR_HAVE"); if (!spend(c)) return open(); c.mentor = { school: c.school }; say2(L("MAGIC_MENTOR_FOUND", { SCHOOL: L("MAGIC_SCHOOL_" + c.school) })); return open(); }
    if (id === "duel") { if (!spend(c)) return open(); say2(duel(c)); return open(); }
    if (id === "licence") { c.lic = c.lic ? 0 : 1; if (c.lic) c.notice = Math.max(c.notice, 20); return open(); }
    if (id === "fam") {
      if (c.fam) return msg("MAGIC_FAM_HAVE");
      return pickList(L("MAGIC_ACT_FAM"), D.FAMILIARS.map((f) => ["fm:" + f, "emoji/1f47b.png", L("MAGIC_FAM_" + f), L("MAGIC_FAM_" + f + "_D") + " · " + money(price(800))]), (pid) => {
        if (state.money < price(800)) return msg("MAGIC_NEED_MONEY");
        state.money -= price(800);
        c.fam = { id: pid.slice(3), bond: 10 };
        say2(L("MAGIC_FAM_ADOPT", { FAM: L("MAGIC_FAM_" + c.fam.id) }));
        open();
      });
    }
    if (id === "spec") { // permanent
      if (c.spec) return msg("MAGIC_SPEC_FIXED");
      if (rankOf(c) < 2) return msg("MAGIC_SPEC_LOCK");
      return pickList(L("MAGIC_SPEC_T"), ["caster", "brewer"].map((k) => ["sp:" + k, "emoji/1f4d6.png", L("MAGIC_SPEC_" + k), L("MAGIC_SPEC_" + k + "_D")]), (pid) => {
        const k = pid.slice(3);
        if (typeof jCard !== "function") { c.spec = k; return open(); }
        jCard({
          tag: L("MAGIC_EVENT_TAG"), iconSrc: "emoji/1f4d6.png",
          title: L("MAGIC_SPEC_CONFIRM_T", { SPEC: L("MAGIC_SPEC_" + k) }), lead: L("MAGIC_SPEC_CONFIRM"),
          choices: [
            [L("MAGIC_SPEC_YES"), () => { c.spec = k; say2(L("MAGIC_SPEC_SET", { SPEC: L("MAGIC_SPEC_" + k) })); setTimeout(open, 0); return L("MAGIC_SPEC_SET", { SPEC: L("MAGIC_SPEC_" + k) }); }],
            [L("MAGIC_SPEC_NO"), () => { setTimeout(open, 0); return L("MAGIC_SPEC_NO"); }],
          ],
        });
      });
    }
    if (id === "trial") { // the Archmage Trial: needs skill 85 and most of what your path can learn
      if (c.lvl < 85) return msg("MAGIC_TRIAL_NEED_SKILL");
      if (!c.spec) return msg("MAGIC_TRIAL_NEED_SPEC");
      const cn = countKnown(c), need = trialNeed(c);
      return show(L("MAGIC_ACT_TRIAL"), open,
        row("", "emoji/1f4d6.png", L("MAGIC_TRIAL_REQ_SP", { N: cn.sp, NEED: need.sp }), "", true) +
        row("", "emoji/1f9ea.png", L("MAGIC_TRIAL_REQ_PO", { N: cn.po, NEED: need.po }), "", true) +
        row("go", "emoji/1f451.png", L("MAGIC_ACT_TRIAL"), ""), () => {
          if (!spend(c)) return open();
          if (cn.sp >= need.sp && cn.po >= need.po) { c.supreme = 1; fix(c); checkRank(c); say2(L("MAGIC_TRIAL_PASS")); }
          else { c.strain = cl(c.strain + 6); say2(L("MAGIC_TRIAL_FAIL")); }
          open();
        });
    }
    if (id === "tome") { // an Archmage reads the last pages: one ultimate spell (Spellcaster) or recipe (Potion Master)
      if (!c.supreme) return msg("MAGIC_TOME_LOCK");
      const sp = c.spec === "caster" ? D.SPELLS.filter((s) => s.ult && !c.known.includes(s.id)) : [];
      const rc = c.spec === "brewer" ? D.RECIPES.filter((r) => r.ult && !c.recipes.includes(r.id)) : [];
      if (!sp.length && !rc.length) return msg("MAGIC_TOME_DONE");
      if (!spend(c)) return open();
      learnFrom(c, sp, rc);
      return open();
    }
    if (id === "job") {
      const jobs = D.JOBS.map((j) => {
        const ok = c.sk[j.school] >= j.need && (!j.clean || !c.bad) && (!j.smarts || (state.stats && Number(state.stats[L("LIFE_EVENTS_SMARTS")]) >= j.smarts));
        return ["job:" + j.id, SCHOOL[j.school].icon, L("MAGIC_JOB_" + j.id), ok ? L("MAGIC_JOB_LINE", { SALARY: money(Math.round(j.pay * infl())) }) : L("MAGIC_JOB_NEEDS", { SCHOOL: L("MAGIC_SCHOOL_" + j.school), LVL: j.need }), !ok];
      });
      if (c.job) jobs.push(["job:", "emoji/1f4dc.png", L("MAGIC_JOB_QUIT"), ""]);
      return pickList(L("MAGIC_SEC_CAREER"), jobs, (pid) => {
        const jid = pid.slice(4);
        if (!jid) { c.job = null; say2(L("MAGIC_JOB_QUIT")); } else { c.job = { id: jid, yrs: 0 }; say2(L("MAGIC_JOB_HIRED", { JOB: L("MAGIC_JOB_" + jid) })); }
        open();
      });
    }
  }

  // casting: on yourself (selfish: you gain less and pay for it), someone you love, or a stranger
  function cast(c, sp, target) {
    const kin = (state.family || []).filter((r) => r && typeof r === "object");
    if (target === "kin" && !kin.length) return msg("MAGIC_NO_KIN");
    if (!spend(c)) return open();
    c.mana -= sp.mana;
    const p = cl(0.5 + c.sk[sp.school] / 200 - c.strain / 250 + (c.spec === "caster" ? 0.08 : 0), 0.2, 0.95);
    c.strain = cl(c.strain + sp.strain);
    if (!c.lic || sp.bad) c.notice = cl(c.notice + sp.notice);
    if (sp.bad) c.bad++;
    if (rnd() < p) {
      const fx = { ...sp.fx };
      if (target === "self") for (const k in fx) fx[k] = Math.round(fx[k] / 2);
      applyFx(c, fx);
      say2(L("MAGIC_SP_" + sp.id + "_OK"));
      if (target === "self") { // nothing is free
        const st = ["hap", "hea", "sma", "loo"]; const a = pickOf(st), b = pickOf(st.filter((x) => x !== a));
        applyFx(c, { [a]: -3, [b]: -2 });
        say2(L("MAGIC_SELF_COST"));
      } else if (target === "kin") {
        const r = pickOf(kin); r.rel = cl((Number(r.rel) || 50) + 5);
        say2(L("MAGIC_KIN_OK"));
      }
    } else { applyFx(c, { hea: -5, strain: 6 }); say2(L("MAGIC_BACKFIRE")); }
    open();
  }
  // brewing: follow the recipe. Wrong heat blows the cauldron up; the right heat still needs skill
  function brew(c, rc, temp) {
    if (!spend(c)) return open();
    c.mana -= rc.mana;
    c.inv.h -= rc.h; c.inv.r -= rc.r; c.inv.p -= rc.p;
    if (temp !== rc.temp) { applyFx(c, { hea: -6, strain: 8 }); say2(L("MAGIC_BREW_BOOM")); return open(); }
    const p = cl(0.6 + c.sk.root / 200 + (c.fam && c.fam.id === "toad" ? 0.1 : 0) + (c.spec === "brewer" ? 0.1 : 0) - c.strain / 300, 0.3, 0.97);
    if (rnd() < p) {
      c.potions[rc.id] = (c.potions[rc.id] || 0) + 1;
      c.sk.root = cl(c.sk.root + 1);
      say2(L("MAGIC_BREW_OK", { POTION: L("MAGIC_PO_" + rc.id) }));
      if (rc.bad) c.notice = cl(c.notice + 8);
    } else { c.strain = cl(c.strain + 3); say2(L("MAGIC_BREW_FAIL")); }
    fix(c);
    open();
  }

  // ------------------------------------------------------------------ boot: hooks after the page is ready
  let started = false;
  function boot() {
    if (started) return;
    if (!document.getElementById("ageBtn") || !document.getElementById("log") || typeof openActivities !== "function") return setTimeout(boot, 80);
    started = true;
    try { if (alive() && !M()) roll(); } catch (e) { warn("start", e); } // a life that was just started born magical
    document.getElementById("ageBtn").addEventListener("click", () => setTimeout(() => { try { tick(); } catch (e) { warn("tick", e); } }, 500));
    const origAct = window.openActivities;
    window.openActivities = function () {
      const r = origAct.apply(this, arguments);
      try {
        if (alive() && state.age >= 5 && sTitle.textContent === "ACTIVITIES" && !document.getElementById("flMagicRow")) {
          const html = `<div class="row" id="flMagicRow"><img src="emoji/2728.png" alt="" style="object-fit:contain"><div class="t"><b>${esc(L("MAGIC_NAME"))}</b><span>${esc(L(M() ? "MAGIC_ACT_SUB" : "MAGIC_ACT_SUB_NEW"))}</span></div>${typeof CHEV !== "undefined" ? CHEV : ""}</div>`;
          const sur = document.getElementById("actSurrender");
          if (sur) sur.insertAdjacentHTML("beforebegin", html); else sList.insertAdjacentHTML("beforeend", html);
          document.getElementById("flMagicRow").onclick = open;
        }
      } catch (e) { warn("activities", e); }
      return r;
    };
  }
  window.FL_MAGIC = { open, gift, tick, state: M };
  // New Life screen: one extra button (the core calls FL_NL_EXTRA(draft, button); its "magic" step toggles draft.magic)
  const prevExtra = window.FL_NL_EXTRA;
  window.FL_NL_EXTRA = (draft, button) =>
    (typeof prevExtra === "function" ? prevExtra(draft, button) : "") +
    button('data-go="magic"', draft.magic ? "purple" : "yellow", `<img class="nl-ico" src="emoji/2728.png" alt="">${esc(L(draft.magic ? "MAGIC_NL_ON" : "MAGIC_NL_OFF"))}`);
  window.__FL_MAGIC_LOADING = false;
  boot();
})();
