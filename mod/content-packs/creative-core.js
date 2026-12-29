/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.
*/
/* [mod] Creative Core (creative-core.js): motor compartido de las carreras creativas (Indie Music, Music Producer, Modeling).
 * Estado en state.creative (JSON puro). Aquí viven: fama, seguidores, caja, equipo, motor de escenas de 3 opciones,
 * noticias, hook anual, entrada en Special Careers y el puente con musician.js. Las carreras se registran con
 * FL_CREATIVE.reg(id, {...}). Textos en inglés (i18n lo hace freebuff).
 * Escenas: window.FL_CREATIVE_SC[kind] = [{t,l,min,max,if,o:[[label,p,win,lose,extra]]}] (archivos creative-sc-*.js). */
(() => {
  "use strict";
  if (window.FL_CREATIVE) return;

  const E = (code) => `emoji/${code}.png`;
  const rnd = Math.random;
  const SFXV = { win: "SFX_MusicProducer_BangerAward.wav", lose: "crowd-jeer.wav", sign: "SFX_MusicProducer_LabelSign.wav", coin: "coins-change.mp3", cash: "a16_sndChaChing.wav", ach: "a16_sndAchievement.wav", bad: "a16_sndBankruptcy.wav", deal: "a16_sndSuccessfulShakedown.wav", tick: "clock-tick.mp3" };
  function sfx(k, vol) { try { const a = new Audio("sounds/" + (SFXV[k] || k)); a.volume = vol == null ? 0.5 : vol; a.play().catch(() => {}); } catch (e) { /* sin sonido */ } }
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const money = (n) => (typeof usd === "function" ? usd(n) : "$" + Math.round(n).toLocaleString("en-US"));
  const price = (n) => (!n ? 0 : typeof localPrice === "function" ? localPrice(n) : n);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const sg = (n) => (n > 0 ? "+" : "") + n;
  const fmt = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? (n / 1e3).toFixed(1) + "K" : String(Math.round(n)));

  // ---------------------------------------------------------------- datos base
  const LEVELS = [
    [0, "Nobody"], [10, "Local"], [25, "Regional"], [45, "National"], [65, "International"], [85, "Icon"],
  ];
  const levelOf = (fame) => {
    let i = 0;
    for (let k = 0; k < LEVELS.length; k++) if (fame >= LEVELS[k][0]) i = k;
    return { i, name: LEVELS[i][1] };
  };
  const PLATS = { tt: "TikTok", ig: "Instagram", yt: "YouTube", sc: "SoundCloud" };
  const CAREERS = {}; // id -> def registrado por cada pack
  const MAXLOG = 12;

  function fresh() {
    return {
      v: 1, fame: 0, rep: { music: 0, prod: 0, model: 0, street: 0 }, fol: { tt: 0, ig: 0, yt: 0, sc: 0 }, cash: 0, debt: 0,
      team: { manager: false, lawyer: false, pr: false, engineer: false, photographer: false }, deals: [], log: [], flags: {},
      musicActive: null, seen: {}, idle: 0,
    };
  }
  const C = () => {
    if (!state.creative || state.creative.v !== 1) state.creative = Object.assign(fresh(), state.creative || {});
    return state.creative;
  };
  const totalFol = (c) => { c = c || C(); return c.fol.tt + c.fol.ig + c.fol.yt + c.fol.sc; };

  // ---------------------------------------------------------------- tarjetas y pantallas
  function card(tag, icon, title, lead, rows, after) {
    jCard({ tag, iconSrc: icon, title, lead, rows: rows || [], choices: [["OK", after || (() => {})]] });
  }
  const DOTS_ = () => (typeof DOTS !== "undefined" ? DOTS : "");
  const CHEV_ = () => (typeof CHEV !== "undefined" ? CHEV : "");
  function row(id, icon, title, sub, dis, tail) {
    return `<div class="row${dis ? " dis" : ""}" id="${id}"><img src="${icon}"><div class="t"><b>${title}</b><span>${sub}</span></div>${dis ? "" : tail != null ? tail : DOTS_()}</div>`;
  }
  const piece = (p) => `<em style="font-style:normal">${p}</em>`;
  function screenOpen(title, back) {
    typeof syncProfile === "function" && syncProfile();
    screen.classList.add("open");
    sTitle.textContent = String(title).toUpperCase();
    sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹";
    sBack.onclick = back || (() => (typeof openOccupation === "function" ? openOccupation() : screen.classList.remove("open")));
  }
  const click = (id, fn) => {
    const el = document.getElementById(id);
    if (el && !el.classList.contains("dis")) el.onclick = () => (typeof play === "function" && play("choice"), fn());
  };

  // ---------------------------------------------------------------- noticias
  function news(t) {
    const c = C();
    c.log.unshift({ a: state.age, t: String(t).slice(0, 140) });
    if (c.log.length > MAXLOG) c.log.length = MAXLOG;
  }

  // ---------------------------------------------------------------- efectos
  const REPKEY = { indie: "music", prod: "prod", model: "model" };
  const SPREAD = { indie: ["tt", "yt", "sc"], prod: ["yt", "sc", "ig"], model: ["ig", "tt", "yt"] };
  const SKILLKEY = { indie: "skill", prod: "skill", model: "looks" };

  function spendCash(n) { // gasta primero la caja de la carrera y luego tu bolsillo; devuelve false si no alcanza
    const c = C();
    const amt = price(n);
    if (c.cash + state.money < amt) return false;
    const fromBox = Math.min(c.cash, amt);
    c.cash -= fromBox;
    state.money -= amt - fromBox;
    return true;
  }
  const canPay = (n) => C().cash + state.money >= price(n);

  // aplica un fx a la carrera `car` y devuelve filas para la tarjeta
  function apply(car, f) {
    const c = C(), o = c[car] || {}, rows = [];
    if (f.money) {
      const m = price(Math.abs(f.money)) * Math.sign(f.money);
      state.money += m;
      m > 0 && typeof chaChing === "function" && chaChing();
      rows.push(["Money", `${m > 0 ? "+" : "-"}${money(Math.abs(m))}`]);
    }
    if (f.cash) {
      const m = price(Math.abs(f.cash)) * Math.sign(f.cash);
      c.cash += m;
      rows.push(["Career box", `${m > 0 ? "+" : "-"}${money(Math.abs(m))}`]);
      if (c.cash < 0) { c.debt += -c.cash; c.cash = 0; }
    }
    if (f.fame) { const b = c.fame; c.fame = clampN(c.fame + f.fame, 0, 100); c.fame !== b && rows.push(["Fame", sg(c.fame - b)]); c.idle = 0; }
    if (f.rep) { const k = REPKEY[car] || "music"; const b = c.rep[k]; c.rep[k] = clampN(b + f.rep, 0, 100); c.rep[k] !== b && rows.push(["Reputation", sg(c.rep[k] - b)]); }
    if (f.fol) {
      const keys = SPREAD[car] || ["tt", "ig", "yt"];
      const share = Math.round(f.fol / keys.length);
      let net = 0;
      for (const k of keys) { const b = c.fol[k]; c.fol[k] = Math.max(0, b + share + (f.fol > 0 ? ri(0, Math.ceil(Math.abs(share) * 0.2)) : 0)); net += c.fol[k] - b; }
      net && rows.push(["Followers", sg(net)]);
    }
    for (const k of ["skill", "ear", "gear", "camera", "walk", "fit", "hype"]) {
      if (!f[k] || !o) continue;
      const b = o[k] || 0;
      o[k] = clampN(b + f[k], 0, 100);
      o[k] !== b && rows.push([{ skill: "Skill", ear: "Ear", gear: "Gear", camera: "Camera", walk: "Walk", fit: "Fitness", hype: "Hype" }[k], sg(o[k] - b)]);
    }
    if (f.looks && state.stats) { const b = state.stats.Looks || 0; state.stats.Looks = clampN(b + f.looks, 0, 100); rows.push(["Looks", sg(state.stats.Looks - b)]); }
    if (f.stress && state.stats) { state.stats.Happiness = clampN((state.stats.Happiness || 0) - f.stress, 0, 100); rows.push(["Happiness", sg(-f.stress)]); }
    for (const [k, name] of [["He", "Health"], ["H", "Happiness"]]) {
      if (!f[k] || !state.stats) continue;
      state.stats[name] = clampN((state.stats[name] || 0) + f[k], 0, 100);
      rows.push([name, sg(f[k])]);
    }
    if (f.flag) Object.assign(c.flags, f.flag);
    if (f.news) news(f.news);
    typeof renderStats === "function" && renderStats();
    return rows;
  }

  // ---------------------------------------------------------------- motor de escenas
  const SC = (window.FL_CREATIVE_SC = window.FL_CREATIVE_SC || {});
  const NAMES = {
    rival: ["Kid Vanta", "Lola Ember", "MC Halcyon", "Dre Solano", "Nova Reyes", "Jax Monroe", "Sage Delmar", "Tito Blaze", "Mira Voss", "Cashmere Jay"],
    label: ["Nightshade Records", "Gold Coast Music", "Blue Static", "Ironwood Entertainment", "Velvet Hour Records", "Rustbelt Sound", "Neon Parish", "Highrise Music Group"],
    brand: ["Maison Veraux", "Northline", "Kestrel & Co", "Lumina Beauty", "Atlas Street", "Orchid Lane", "Fable Denim", "Solstice Sport"],
    agency: ["Northline Models", "Prism Management", "Velour Agency", "Cedar & Vale", "Apex Faces"],
    song: ["Midnight Rent", "Lights Off", "Slow Burn", "Paper Crown", "Runaway Sun", "Cold Coffee", "Second Wind", "Back Seat"],
    producer: ["Beatsmith Ro", "Studio Mae", "DJ Corvo", "Ten Fingers Tito", "Wavy Lee"],
  };
  function ctx(car, extra) {
    const c = C(), o = c[car] || {};
    const world = window.FL_CREATIVE_WORLD;
    const X = {
      car, c, o, fame: c.fame, rep: c.rep[REPKEY[car]] || 0, fol: totalFol(c), cash: c.cash, age: state.age,
      skill: o[SKILLKEY[car]] || o.skill || 0, looks: (state.stats && state.stats.Looks) || 0, deal: o.deal || null, type: o.type, team: c.team,
      artist: o.name || (state.firstName || "You"), city: state.city || "your city",
    };
    for (const k of Object.keys(NAMES)) X[k] = world && world.name ? world.name(k, NAMES[k]) : pick(NAMES[k]);
    if (o.catalog && o.catalog.length) X.song = o.catalog[o.catalog.length - 1].title || X.song;
    return Object.assign(X, extra || {});
  }
  const fill = (X, t) => String(t == null ? "" : t).replace(/\{(\w+)\}/g, (m, k) => (X[k] != null && typeof X[k] !== "object" ? X[k] : m));

  const recent = {}; // kind -> últimos títulos (para no repetir seguido)
  function select(X, kind) {
    const list = (SC[kind] || []).filter((s) => (!s.min || X.age >= s.min) && (!s.max || X.age <= s.max) && (!s.if || safe(() => s.if(X))));
    if (!list.length) return null;
    const r = recent[kind] || (recent[kind] = []);
    const fresh_ = list.filter((s) => !r.includes(s.t));
    const s = pick(fresh_.length ? fresh_ : list);
    r.push(s.t);
    if (r.length > Math.min(6, list.length - 1)) r.shift();
    return s;
  }
  const safe = (fn) => { try { return fn(); } catch { return false; } };

  // scene(car, kind, after, extra): 3 opciones, gana/pierde con texto propio. tag = nombre de la carrera.
  function scene(car, kind, after, extra) {
    const X = ctx(car, extra);
    const sc = select(X, kind);
    const def = CAREERS[car] || {};
    if (!sc) return after && after();
    const done = () => after && after();
    const icon = def.icon || E("2b50");
    const choices = sc.o.map(([label, p, win, lose, ex]) => {
      const cost = ex && ex.cost ? ex.cost : 0;
      const lockMin = ex && ex.min && X.age < ex.min;
      return [
        fill(X, label) + (cost ? ` (${money(price(cost))})` : ""),
        () => {
          if (lockMin || (ex && ex.if && !safe(() => ex.if(X)))) return card(def.name || "Career", icon, fill(X, sc.t), "You can't do that right now.", [], () => scene(car, kind, after, extra));
          if (cost && !spendCash(cost)) return card(def.name || "Career", icon, fill(X, sc.t), "You can't afford that.", [], () => scene(car, kind, after, extra));
          const pr = typeof p === "function" ? safe(() => p(X)) || 0.4 : p;
          const ok = rnd() < clampN(pr, 0.05, 0.95);
          const r = ok ? win : lose;
          const f = Object.assign({}, r.fx);
          if (cost && f.money < 0) delete f.money; // ya se cobró con spendCash
          const rows = apply(car, f);
          sfx(ok ? "win" : "lose", ok ? 0.45 : 0.3);
          if (cost) rows.unshift(["Spent", "-" + money(price(cost))]);
          card(def.name || "Career", icon, fill(X, sc.t), fill(X, r.t || (ok ? "That went well." : "That went badly.")), rows, done);
        },
      ];
    });
    jCard({ tag: def.name || "Career", iconSrc: icon, title: fill(X, sc.t), lead: fill(X, sc.l), rows: [], choices });
  }

  // acciones por año
  function acts(car) {
    const o = C()[car];
    if (!o) return { left: 0, max: 0 };
    if (!o.yr || o.yr.age !== state.age) o.yr = { age: state.age, acts: 0, rel: 0 };
    const max = (CAREERS[car] && CAREERS[car].acts) || 4;
    return { left: max - o.yr.acts, max, use: () => o.yr.acts++ };
  }

  // ---------------------------------------------------------------- equipo
  const TEAM = {
    manager: { t: "Manager", icon: E("1f4bc"), cost: 4000, s: "Better offers, takes 15% of your career income." },
    lawyer: { t: "Lawyer", icon: E("2696-fe0f"), cost: 3000, s: "Safer contracts and lawsuits." },
    pr: { t: "Publicist", icon: E("1f4e3"), cost: 3500, s: "Softens scandals, more fame per headline." },
    engineer: { t: "Sound engineer", icon: E("1f3a7"), cost: 2500, s: "Better sounding releases and beats.", only: ["indie", "prod"] },
    photographer: { t: "Photographer", icon: E("1f4f7"), cost: 2500, s: "Better portfolio shots.", only: ["model"] },
  };
  function teamRows(car) {
    const c = C();
    return Object.entries(TEAM)
      .filter(([, v]) => !v.only || v.only.includes(car))
      .map(([k, v]) => row(`cTeam_${k}`, v.icon, c.team[k] ? `${v.t} (hired)` : `Hire ${v.t}`, c.team[k] ? `Costs ${money(price(v.cost))}/yr · click to let go` : `${v.s} ${money(price(v.cost))}/yr`, false));
  }
  function teamBind(car, back) {
    const c = C();
    for (const k of Object.keys(TEAM)) {
      click(`cTeam_${k}`, () => {
        if (c.team[k]) { c.team[k] = false; return card("Team", TEAM[k].icon, `${TEAM[k].t} let go`, "You parted ways. No hard feelings, mostly.", [], back); }
        if (!canPay(TEAM[k].cost)) return card("Team", TEAM[k].icon, "Can't afford it", `You need ${money(price(TEAM[k].cost))} for their first year.`, [], back);
        spendCash(TEAM[k].cost);
        c.team[k] = true;
        card("Team", TEAM[k].icon, `${TEAM[k].t} hired`, "They start Monday. Your career just got a little more professional.", [["Paid", "-" + money(price(TEAM[k].cost))]], back);
      });
    }
  }

  // ---------------------------------------------------------------- redes: acciones comunes
  function socialAction(car, after) {
    const c = C();
    const ads = (n) => () => {
      if (!spendCash(n)) return card("Social", E("1f4f1"), "Can't afford it", "Ads cost money.", [], after);
      const rows = apply(car, { fol: Math.round(n * 0.6 * (1 + c.fame / 80)), hype: 2 });
      card("Social", E("1f4f1"), "Ads running", "The numbers moved, but ads fade fast.", [["Spent", "-" + money(price(n))], ...rows], after);
    };
    jCard({
      tag: "Social", iconSrc: E("1f4f1"), title: "Post and Promote", lead: "Where do you put your effort?", rows: [],
      choices: [
        ["Post a clip (free)", () => { if ((SC.com_post || []).length) return scene(car, "com_post", after); const ok = rnd() < 0.55 + c.fame / 300; card("Social", E("1f4f1"), ok ? "It took off" : "Crickets", ok ? "People shared it more than you expected." : "A few likes and your mom.", apply(car, ok ? { fol: ri(40, 200) * (1 + Math.floor(c.fame / 15)), hype: 2 } : { fol: ri(0, 12) }), after); }],
        [`Buy ads (${money(price(300))})`, ads(300)],
        [`Buy bots (${money(price(100))}, risky)`, () => {
          if (!spendCash(100)) return card("Social", E("1f4f1"), "Can't afford it", "Even fake fans cost money.", [], after);
          if ((SC.com_bots || []).length) return scene(car, "com_bots", after);
        const caught = rnd() < 0.4;
          if (caught) return card("Social", E("1f4f1"), "Caught", "The platform purged the fake accounts and the internet noticed.", [["Spent", "-" + money(price(100))], ...apply(car, { fol: -ri(100, 600), fame: -2, rep: -3, news: "Fake follower scandal" })], after);
          card("Social", E("1f4f1"), "Numbers up", "Nobody checked. This time.", [["Spent", "-" + money(price(100))], ...apply(car, { fol: ri(400, 1500) })], after);
        }],
        ["Never mind", after],
      ],
    });
  }

  // ---------------------------------------------------------------- ayudas de UI: nombre y lista
  function askName(o) { // {tag,title,lead,def,btn,dice:[...],onGo(name),onNo}
    const pickDice = () => (o.dice && o.dice.length ? pick(o.dice) : o.def || "");
    ev.innerHTML =
      `<div class="jcw"><div class="jm-tag" style="margin-top:12px">${esc(o.tag)}</div><h4><span>${esc(o.title)}</span></h4><div class="lead">${esc(o.lead)}</div>` +
      `<label class="hr-lab">Name:</label><div class="hr-sel txt"><input id="crName" name="cr-name-${Date.now()}" maxlength="24" autocomplete="new-password" spellcheck="false" value="${esc(o.def || pickDice())}" style="width:100%;padding:9px 11px;border-radius:10px;border:1px solid #c8c8c8;font-size:16px;box-sizing:border-box;background:#fff;color:#111;caret-color:#111;-webkit-text-fill-color:#111"></div>` +
      (o.dice ? `<button class="jm-apply ev-btn" id="crDice">Random name</button>` : "") +
      `<button class="jm-apply ev-btn" id="crGo">${esc(o.btn || "Start")}</button><button class="jm-apply ev-btn" id="crNo">Cancel</button></div>`;
    ev.style.overflow = "visible";
    evWrap.classList.add("open");
    const close = () => (evWrap.classList.remove("open"), (ev.style.overflow = ""));
    const inp = document.getElementById("crName");
    const dice = document.getElementById("crDice");
    if (dice) dice.onclick = () => (inp.value = pickDice());
    document.getElementById("crNo").onclick = () => (close(), o.onNo && o.onNo());
    document.getElementById("crGo").onclick = () => {
      const n = String(inp.value || "").trim().slice(0, 24);
      if (!n) return inp.focus();
      close();
      o.onGo(n);
    };
  }
  // pickList(title, items[{id,icon,t,s,dis}], onPick(id), back, head): subpantalla con filas
  function pickList(title, items, onPick, back, head) {
    screenOpen(title, back);
    sList.innerHTML = (head || "") + (items.length ? items.map((it, i) => row("cPk" + i, it.icon, it.t, it.s || "", it.dis, it.dis ? "" : CHEV_())).join("") : `<div class="sec">Nothing here yet</div>`);
    items.forEach((it, i) => click("cPk" + i, () => onPick(it.id)));
    sList.scrollTop = 0;
  }
  const NAMEDICE = ["Kid Static", "Mirage", "Lunar Ray", "Don Ember", "Vela", "Saint Neon", "Cipher", "Nova Jade", "Rook", "Lil Compass", "Moonwalker", "Sable", "Tango Jones", "Indigo Rae", "Flux", "Velvet Ash"];

  // ---------------------------------------------------------------- etiqueta del trabajo especial (linea bajo el avatar)
  const JOB_LABELS = { model: ["emoji/1f457.png", "Model"], indie: ["emoji/1f3a4.png", "Indie Artist"], prod: ["emoji/1f3b9.png", "Music Producer"] };
  window.FL_JOBLINE = window.FL_JOBLINE || [];
  window.FL_JOBLINE.push(function () {
    try {
      const c = state.creative;
      if (!c) return null;
      for (const id of Object.keys(JOB_LABELS)) if (c[id] && c[id].on) return JOB_LABELS[id];
    } catch {}
    return null;
  });

  // ---------------------------------------------------------------- hook anual
  let ticking = false;
  function yearTick() {
    if (ticking || state.dead) return;
    ticking = true;
    try {
      const c = state.creative;
      if (!c) return;
      let any = false;
      for (const id of Object.keys(CAREERS)) {
        const o = c[id];
        if (!o || !o.on) continue;
        any = true;
        const d = CAREERS[id];
        // salarios del equipo, una vez por año de carrera
        d.yearly && d.yearly(o, c);
      }
      if (!any) return;
      let pay = 0;
      for (const [k, v] of Object.entries(TEAM)) if (c.team[k]) pay += price(v.cost);
      if (pay) {
        if (c.cash >= pay) c.cash -= pay;
        else { const rest = pay - c.cash; c.cash = 0; if (state.money >= rest) state.money -= rest; else { c.debt += rest - Math.max(0, state.money); state.money = Math.max(0, state.money - rest); } }
      }
      if (c.debt > 0 && c.cash > 0) { const p = Math.min(c.cash, c.debt); c.cash -= p; c.debt -= p; }
      if (c.debt > 0) c.debt = Math.round(c.debt * 1.08);
      // la fama decae si no hiciste nada
      c.idle = (c.idle || 0) + 1;
      c.fame = clampN(c.fame - (c.idle > 1 ? ri(1, 3) : 0), 0, 100);
      window.FL_CREATIVE_WORLD && window.FL_CREATIVE_WORLD.tick && window.FL_CREATIVE_WORLD.tick(c);
      window.FL_CREATIVE_EVENTS && window.FL_CREATIVE_EVENTS.yearly && window.FL_CREATIVE_EVENTS.yearly(c);
      typeof renderStats === "function" && renderStats();
    } catch (e) {
      console.warn("[creative] yearTick", e);
    } finally {
      ticking = false;
    }
  }

  // ---------------------------------------------------------------- puente con musician.js (label)
  const bridge = {
    inLabel: () => !!(state.music && state.music.signed),
    syncFame: () => { try { const c = C(); if (state.art && typeof state.art.fame === "number") c.fame = Math.max(c.fame, clampN(state.art.fame, 0, 100)); } catch {} },
  };

  // ---------------------------------------------------------------- registro de carreras y Special Careers
  function reg(id, def) { CAREERS[id] = def; }
  function startCareer(id, init) {
    const c = C();
    c[id] = Object.assign({ on: true, born: state.age, yr: { age: state.age, acts: 0, rel: 0 } }, init);
    if (id === "indie" || id === "prod") c.musicActive = id;
    sfx("sign");
    // the line under the avatar follows the active special career instead of saying "Unemployed"
    if (typeof window.renderJobLine === "function") try { window.renderJobLine(); } catch {}
    return c[id];
  }
  function openCareer(id) {
    const d = CAREERS[id];
    if (!d) return;
    if (state.prison) return notice(d.name, "You can't do that from prison.", null, !0);
    if (state.age < d.min) return notice(d.name, `You need to be ${d.min} or older to start this.`, null, !0);
    d.open();
  }

  function boot() {
    if (typeof openSpecialCareers !== "function" || !document.getElementById("ageBtn") || typeof sList === "undefined" || typeof jCard !== "function") return setTimeout(boot, 60);
    const orig = openSpecialCareers;
    openSpecialCareers = function () {
      const r = orig.apply(this, arguments);
      try {
        // quita el placeholder muerto del juego base ("job pack is not available") cuando el pack ya trae esa carrera
        const DEAD_PACK = { indie: ["musician"], prod: ["producer"], model: ["model"] };
        for (const id of Object.keys(CAREERS))
          for (const p of DEAD_PACK[id] || []) {
            const dead = sList.querySelector(`[data-pack="${p}"].dis`);
            if (dead) dead.remove();
          }
        const first = sList.querySelector(".sp-pack");
        for (const id of Object.keys(CAREERS)) {
          // Indie Artist and Music Producer live inside the Musician menu (musician.js), not as separate rows.
          if (id === "indie" || id === "prod") {
            const old = document.getElementById("spCr_" + id);
            old && old.remove();
            continue;
          }
          const d = CAREERS[id];
          if (document.getElementById("spCr_" + id)) continue;
          const o = state.creative && state.creative[id];
          const sub = o && o.on ? d.status(o) : d.pitch;
          const html = `<div class="row sp-pack" id="spCr_${id}"><img src="${d.icon}" alt=""><div class="t"><b>${d.name}</b><span>${sub}</span></div>${CHEV_()}</div>`;
          first ? first.insertAdjacentHTML("beforebegin", html) : sList.insertAdjacentHTML("beforeend", html);
          document.getElementById("spCr_" + id).onclick = () => (typeof play === "function" && play("choice"), openCareer(id));
        }
      } catch (e) {
        console.warn("[creative] menu", e);
      }
      return r;
    };
    document.getElementById("ageBtn").addEventListener("click", () => setTimeout(yearTick, 0));
    console.log("[creative-core] loaded");
  }
  boot();

  window.FL_CREATIVE = {
    sfx, C, fresh, reg, startCareer, askName, pickList, NAMEDICE, openCareer, scene, apply, acts, card, row, piece, click, screenOpen, news, spendCash, canPay, teamRows, teamBind, socialAction,
    levelOf, LEVELS, PLATS, CAREERS, TEAM, NAMES, ctx, fill, E, rnd, ri, pick, clampN, money, price, esc, sg, fmt, totalFol, bridge, yearTick, REPKEY, SC,
  };
})();
