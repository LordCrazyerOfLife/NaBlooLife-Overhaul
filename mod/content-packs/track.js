/* [mod] Track & Field Career for NaBlooLife (track.js).
 *
 * Occupation -> Special Careers -> Pro Athlete -> Track & Field.
 * Pick up to three of 20 events (sprints, middle distance, distance, hurdles, jumps, throws, decathlon / heptathlon, marathon).
 * High school (14-17, regionals / state / prep nationals) -> college (18-21, conference / NCAA) -> professional (Diamond League,
 * National Championships or Olympic Trials, national team selection, World Championships in odd years, Olympic Games every 4 years).
 * Marks come from a curve anchored on the world record, so the numbers are real: a 9.9 100m is elite, 9.58 is the record.
 * Personal bests, season bests, national and world records (the world moves too), world rankings, medals, rivals, sponsors,
 * a pro contract, 10 career ranks (High School Athlete ... Track & Field Legend), retirement and a Hall of Fame vote.
 *
 * Mirrors nfl.js / nba.js: state.track (JSON only), state.job.track = true while you are a pro, never blocks Age up.
 * Data: track-data.js, events: track-events.js, drills: track-mini.js.  API: FL_TRACK.open(), .start(), .state(), .tick(), .ovr(), .api
 */
(() => {
  "use strict";
  if (window.FL_TRACK) return;

  // ------------------------------------------------------------------ helpers
  const rnd = Math.random;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const ch = (p) => rnd() < p;
  const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) / 0.58;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ifx = () => (typeof window.FL_SPORT_IDX === "function" ? window.FL_SPORT_IDX() : typeof window.inflFx === "function" ? window.inflFx() : 1); // era-money.js: real pay by year
  const money = (n) => {
    n = Math.round(n);
    const v = n * (typeof fxRate === "function" ? fxRate() : 1);
    if (v >= 1e6) return (v < 0 ? "-" : "") + (typeof cur === "function" ? cur() : "$") + (Math.abs(v) / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
    return typeof usd === "function" ? usd(n) : "$" + n.toLocaleString("en-US");
  };
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const snd = (n) => { try { typeof play === "function" && play(n); } catch {} };
  const warn = (w, e) => console.warn("[track] " + w, e);
  const sayIt = (s) => { try { typeof say === "function" && say(s); } catch {} };
  const render = () => { try { renderStats(); } catch {} };
  const stat = (k, d) => { if (state.stats) state.stats[k] = cl((Number(state.stats[k]) || 0) + d); };
  const addMoney = (n) => { state.money = ((Number(state.money) || 0) + n); render(); };
  const yr = () => (Number(state.birthYear) || 2000) + (Number(state.age) || 0);
  const ord = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
  const note = (title, text, cb) => notice(title, text, cb || null, true);
  const ICON = "emoji/1f3c3.png";
  const skipOn = () => { try { return localStorage.getItem("fl_qol_skip") === "1"; } catch { return false; } };
  // with Settings > Quality of life > "Skip result screens" on, result cards marked skippable go straight past; their text still goes to the life log
  const card = (o) => {
    try {
      if (o && o.skippable && typeof o.ok === "function" && !o.choices && skipOn()) {
        sayIt(String(o.title) + ": " + String(o.skipText || o.lead || "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim());
        return o.ok();
      }
      jCard({ tag: "T&F", ...o });
    } catch (e) { warn("card", e); }
  };
  const DATA = () => window.FL_TRACK_DATA || { events: [], body: {}, peak: {}, ranks: [], miniBy: {}, brands: [], clubs: [], tier1: [] };
  const MINI = () => window.FL_TRACK_MINI;
  const EVT = (id) => DATA().events.find((e) => e.id === id);
  const FIRST = ["Jalen", "Marcus", "Devin", "Tyrese", "Caleb", "Kofi", "Yusuf", "Mateo", "Hiro", "Lars", "Andre", "Tobias", "Amara", "Zoe", "Imani", "Sasha", "Keisha", "Nia", "Elena", "Mia", "Chloe", "Fatou", "Lina", "Aaliyah", "Noor", "Sofia", "Rina", "Tessa", "Jade", "Mara"];
  const LAST = ["Walker", "Hayes", "Okafor", "Bolt", "Mwangi", "Kebede", "Rojas", "Tanaka", "Lindqvist", "Dubois", "Silva", "Novak", "Adeyemi", "Kipchoge", "Barnes", "Foster", "Grant", "Pierce", "Ibrahim", "Ferrari", "Nasser", "Mendes", "Kovacs", "Holloway", "Banks", "Strickland", "Gaines", "Ito", "Sato", "Park"];
  const CC = () => (window.COUNTRIES ? Object.keys(window.COUNTRIES) : ["us", "jm", "ke", "et", "gb", "jp", "br", "fr", "de", "au"]);
  const cName = (c) => (window.COUNTRIES && window.COUNTRIES[c] ? window.COUNTRIES[c][0] : String(c || "").toUpperCase());
  const aiName = () => pick(FIRST) + " " + pick(LAST);

  // ------------------------------------------------------------------ data model
  const SK = [["spd", "Speed"], ["acc", "Start and reaction"], ["end", "Endurance"], ["pwr", "Explosive power"], ["tec", "Technique"], ["str", "Strength"], ["men", "Mental toughness"], ["dura", "Durability"]];
  const SKN = Object.fromEntries(SK);
  const STYLES = { sprint: { n: "Sprint specialist", sk: ["spd", "acc", "pwr"] }, endurance: { n: "Endurance guru", sk: ["end", "men", "dura"] }, tech: { n: "Technical coach", sk: ["tec", "acc", "spd"] }, power: { n: "Strength coach", sk: ["str", "pwr", "spd"] } };
  const styleFor = (e) => ({ sprint: "sprint", mid: "endurance", dist: "endurance", road: "endurance", hurdle: "tech", jump: "tech", throw: "power", multi: "tech" })[e.group] || "sprint";
  const gOf = (n) => (n && n.g) || (state.gender === "f" ? "w" : "m");
  const evName = (e, g) => (g === "w" && e.wName ? e.wName : e.name);
  const STAGE_L = { hs: "h", college: "c", pro: "p" };
  const availEv = (n, e, stage) => !e.indoorOnly && (!e.only || e.only === gOf(n)) && e.stages.includes(STAGE_L[stage || n.stage] || "p") && (!e.minAge || state.age >= e.minAge);
  const GROUPS = [["sprint", "Sprints"], ["mid", "Middle distance"], ["dist", "Distance"], ["hurdle", "Hurdles"], ["jump", "Jumps"], ["throw", "Throws"], ["multi", "Combined events"], ["road", "Road"]];
  const INJ = [
    ["a hamstring strain", 0.1, 0.25, 0, 9], ["shin splints", 0.15, 0.3, 0, 6], ["plantar fasciitis", 0.2, 0.4, 0, 4], ["an ankle sprain", 0.08, 0.2, 0, 7],
    ["a knee problem", 0.3, 0.6, 1, 3], ["a back and hip strain", 0.2, 0.4, 0, 4], ["a stress fracture", 0.5, 0.85, 1, 2.5], ["a torn Achilles", 1, 1, 2, 0.8], ["a groin strain", 0.1, 0.25, 0, 5],
  ];
  const MEETS = {
    hsReg: { n: "Regional meet", mean: 0.34, sd: 0.07, lvl: "hs" }, hsState: { n: "State Championships", mean: 0.42, sd: 0.08, lvl: "hs" },
    hsNat: { n: "Prep Nationals", mean: 0.56, sd: 0.07, lvl: "hs" }, colConf: { n: "Conference Championships", mean: 0.5, sd: 0.08, lvl: "col" },
    ncaaReg: { n: "NCAA Regionals", mean: 0.58, sd: 0.07, lvl: "col" }, ncaa: { n: "NCAA Championships", mean: 0.66, sd: 0.07, lvl: "col", rounds: ["Prelims"] },
    dl: { n: "Diamond League", mean: 0.8, sd: 0.06, lvl: "pro" }, ct: { n: "Continental Tour", mean: 0.68, sd: 0.07, lvl: "pro" },
    dlFinal: { n: "Diamond League Final", mean: 0.84, sd: 0.05, lvl: "pro" }, nat: { n: "National Championships", mean: 0.62, sd: 0.09, lvl: "pro" },
    natT1: { n: "National Championships", mean: 0.76, sd: 0.07, lvl: "pro" }, wc: { n: "World Athletics Championships", mean: 0.87, sd: 0.05, lvl: "pro", rounds: ["Heats", "Semifinal"] },
    oly: { n: "Olympic Games", mean: 0.89, sd: 0.05, lvl: "pro", rounds: ["Heats", "Semifinal"] },
    hsInd: { n: "State Indoor Championships", mean: 0.4, sd: 0.08, lvl: "hs", indoor: true },
    colInd: { n: "Indoor Conference Championships", mean: 0.48, sd: 0.08, lvl: "col", indoor: true },
    ncaaInd: { n: "NCAA Indoor Championships", mean: 0.64, sd: 0.07, lvl: "col", indoor: true, rounds: ["Prelims"] },
    proInd: { n: "Indoor Tour", mean: 0.76, sd: 0.06, lvl: "pro", indoor: true },
    wi: { n: "World Indoor Championships", mean: 0.84, sd: 0.05, lvl: "pro", indoor: true, rounds: ["Heats"] },
    cg: { n: "Continental Games", mean: 0.72, sd: 0.06, lvl: "pro", intl: true },
    jr: { n: "World Junior Championships", mean: 0.6, sd: 0.07, lvl: "col", intl: true },
  };
  const PRIZE = {
    dl: [10000, 6000, 3500, 2500, 2000, 1500, 1200, 1000], dlFinal: [30000, 15000, 10000, 6000, 5000, 4000, 3000, 2000],
    nat: [10000, 5000, 3000, 2000, 1500, 1000, 800, 600], wc: [70000, 35000, 22000, 16000, 11000, 7000, 5000, 4000], oly: [100000, 50000, 30000, 20000, 15000, 10000, 8000, 6000],
    wi: [20000, 10000, 6000, 4000, 3000, 2000, 1500, 1000], cg: [15000, 8000, 5000, 3000, 2000, 1500, 1000, 800],
  };
  const LEGENDS = { sprint: ["Usain Bolt", "100m / 200m", "9.58 / 19.19"], mid: ["David Rudisha", "800m", "1:40.91"], dist: ["Joshua Cheptegei", "5000m / 10,000m", "12:35 / 26:11"], hurdle: ["Karsten Warholm", "400m hurdles", "45.94"], jump: ["Mondo Duplantis", "Pole vault", "6.30 m"], throw: ["Ryan Crouser", "Shot put", "23.56 m"], multi: ["Kevin Mayer", "Decathlon", "9,126 pts"], road: ["Kelvin Kiptum", "Marathon", "2:00:35"] };

  // ------------------------------------------------------------------ calendar
  const calendar = (year) => {
    const oly = year >= 1896 && year % 4 === 0 && ![1916, 1940, 1944].includes(year);
    return { oly, wc: !oly && year >= 1983 && year % 2 === 1, dl: year >= 2010, wi: year >= 1987 && year % 2 === 0, cg: !oly && year >= 1930 && year % 4 === 2, jr: year >= 1986 && year % 2 === 0 };
  };

  // ------------------------------------------------------------------ state
  const norm = (n) => {
    if (!Array.isArray(n.events) || !n.events.length) n.events = [n.main || "100"];
    if (!n.main) n.main = n.events[0];
    if (!n.sk || typeof n.sk !== "object") n.sk = {};
    SK.forEach(([k]) => { if (!(Number(n.sk[k]) > 0)) n.sk[k] = 35; });
    ["seasons", "awards", "history", "sponsors", "past", "rivals"].forEach((k) => { if (!Array.isArray(n[k])) n[k] = []; });
    ["pbs", "sb", "wr", "nr", "rank", "exp", "cool", "ach", "hsr"].forEach((k) => { if (!n[k] || typeof n[k] !== "object") n[k] = {}; });
    if (!n.medals || typeof n.medals !== "object") n.medals = {};
    ["hs", "ncaa", "nat", "wc", "oly", "dl", "wi", "cg", "jr"].forEach((k) => { if (!n.medals[k]) n.medals[k] = { g: 0, s: 0, b: 0 }; });
    if (!Array.isArray(n.medalLog)) n.medalLog = [];
    if (!n.dope || typeof n.dope !== "object") n.dope = { using: false, cycles: 0, bans: 0 };
    if (n.fit == null) n.fit = 70;
    if (n.trust == null) n.trust = 55;
    if (n.fame == null) n.fame = 6;
    if (n.hype == null) n.hype = 0;
    if (n.pot == null) n.pot = 70;
    if (!(n.proYears > 0)) n.proYears = 0;
    return n;
  };
  const N = () => {
    if (!state.track || typeof state.track !== "object") state.track = {};
    const n = state.track;
    if (n.active == null) n.active = false;
    if (n.retired == null) n.retired = false;
    return norm(n);
  };
  const on = () => !!(state.track && state.track.active && !state.track.retired);
  const bodyOf = () => { const b = state.body; return b && b.ready && b.hp ? { h: b.hp, w: b.wp } : null; };

  // ------------------------------------------------------------------ marks: a curve anchored on the world record
  const PW = { time: 1.6, dist: 1.4, pts: 1.3 };
  function coef(e, g) {
    const wr = e.wr[g], hs = e.hs[g], k = Math.pow(0.7, PW[e.kind]);
    return e.kind === "time" ? (hs / wr - 1) / k : (1 - hs / wr) / k;
  }
  // s = 0.30 is the average high school athlete, 0.80 elite, 1.00 equals the base world record
  function markFromS(e, g, s) {
    s = cl(s, 0, 1.1);
    const d = Math.max(0, 1 - s), over = Math.max(0, s - 1), c = coef(e, g), wr = e.wr[g];
    if (e.kind === "time") return wr * (1 + c * Math.pow(d, PW.time)) * (1 - over * 0.012);
    return wr * (1 - c * Math.pow(d, PW[e.kind])) * (1 + over * 0.012);
  }
  // the level (s) that a mark corresponds to: the inverse of markFromS
  function sFromMark(e, g, mark) {
    const wr = e.wr[g], c = coef(e, g), p = PW[e.kind];
    if (!(mark > 0)) return 0;
    if (e.kind === "time") { const r = mark / wr; return r <= 1 ? 1 + (1 - r) / 0.012 : 1 - Math.pow((r - 1) / c, 1 / p); }
    const r = mark / wr;
    return r >= 1 ? 1 + (r - 1) / 0.012 : 1 - Math.pow((1 - r) / c, 1 / p);
  }
  const better = (e, a, b) => (e.kind === "time" ? a < b : a > b);
  function fmtMark(e, v) {
    if (v == null || !isFinite(v)) return "-";
    if (e.kind === "pts") return Math.round(v).toLocaleString("en-US") + " pts";
    if (e.kind === "dist") return v.toFixed(2) + " m";
    if (v < 60) return v.toFixed(2);
    if (v < 3600) { const m = Math.floor(v / 60), s = v - m * 60; return m + ":" + (s < 10 ? "0" : "") + s.toFixed(2); }
    const h = Math.floor(v / 3600), m = Math.floor((v - h * 3600) / 60), s = Math.round(v - h * 3600 - m * 60);
    return h + ":" + (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }
  function bodyEdge(n, e) {
    const b = bodyOf();
    if (!b) return 0;
    const t = DATA().body[e.group] || { bmi: 22, h: 180 };
    const bmi = b.w / Math.pow(b.h / 100, 2);
    return Math.round(cl(3 - Math.min(Math.abs(bmi - t.bmi) * 1.3, 9) - Math.min(Math.abs(b.h - t.h) * 0.12, 4), -10, 3));
  }
  // learning penalty for an event you have barely trained
  const learn = (n, e) => { const x = (n.exp[e.id] || 0); const hard = e.group === "jump" || e.group === "throw" || e.group === "hurdle" || e.group === "multi"; return Math.max(0, (hard ? 8 : 4) - x * (hard ? 4 : 2)); };
  function evScore(n, e) {
    let s = 0, t = 0;
    Object.keys(e.w).forEach((k) => { s += (Number(n.sk[k]) || 0) * e.w[k]; t += e.w[k]; });
    return cl(s / t + bodyEdge(n, e) - learn(n, e), 5, 100) / 100;
  }
  // the level you actually ran at this season (best mark); before your first race of the year, what your stats say
  // your standing, which is what the world ranking is made of. Three things count, not your overall alone:
  //  1) what you actually ran this season (best mark), 2) your raw stats for this event, 3) how you finish: this season's places and your career wins.
  const resultBonus = (n) => {
    const res = n.res || [];
    let b = 0;
    res.forEach((p) => { b += p === 1 ? 0.012 : p <= 3 ? 0.006 : p <= 6 ? 0.001 : -0.004; });
    b = cl(b, -0.04, 0.05);
    const m = n.medals || {}, tot = (k) => (m[k] ? m[k].g * 3 + m[k].s * 2 + m[k].b : 0);
    b += Math.min(0.04, (tot("oly") * 1.4 + tot("wc") + tot("nat") * 0.4 + tot("ncaa") * 0.3 + (m.dl ? m.dl.g * 0.5 : 0)) * 0.0012 + (n.wrCount || 0) * 0.01);
    return b;
  };
  const perfS = (n, e) => {
    const stat = evScore(n, e);
    const ran = n.sb && n.sb[e.id] != null ? cl(sFromMark(e, gOf(n), n.sb[e.id]), 0, 1.1) : stat;
    return cl(ran * 0.5 + stat * 0.5 + resultBonus(n), 0, 1.1);
  };
  const mkCoach = (n, level, style) => ({ name: aiName(), style: style || styleFor(mainEv(n)), level: cl(Math.round(level), 30, 96), years: 0, fee: 0 });
  const mkAgent = (lvl) => ({ name: aiName(), level: lvl || ri(35, 85), cut: Math.round((0.08 + rnd() * 0.07) * 100) / 100 });
  const FALLBACK = { "1600": "1500", "3200": "5000", XC: "5000", "60": "100", "60H": "110H" };
  // events that no longer exist at your level (1600m / 3200m are high school only, cross country has no pro season) become their closest cousin
  function fixEvents(n) {
    n.events = n.events.map((id) => { const e = EVT(id); if (e && availEv(n, e)) return id; const f = FALLBACK[id], fe = f && EVT(f); return fe && availEv(n, fe) ? f : null; }).filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);
    if (!n.events.length) n.events = [(EVT("100") && availEv(n, EVT("100"))) ? "100" : "5000"];
    if (!n.events.includes(n.main)) n.main = n.events[0];
  }
  const mainEv = (n) => EVT(n.main) || DATA().events[0];
  const ovr = (n) => Math.round(evScore(n, mainEv(n)) * 100);
  const nrOf = (n, e) => {
    if (!n.nr[e.id]) {
      const t1 = DATA().tier1.includes(state.country);
      const f = (t1 ? 0.012 + rnd() * 0.01 : 0.04 + rnd() * 0.03);
      const g = gOf(n);
      n.nr[e.id] = { mark: e.kind === "time" ? e.wr[g] * (1 + f) : e.wr[g] * (1 - f * 1.3), who: "A national great" };
    }
    return n.nr[e.id];
  };
  const wrOf = (n, e) => {
    if (!n.wr[e.id]) n.wr[e.id] = { mark: e.wr[gOf(n)], who: "The world record holder", y: 0 };
    return n.wr[e.id];
  };
  // rank among the competitive field at this level. s is the level you RAN at (see perfS), not your stats.
  // About 15,900 serious pro sprinters worldwide: s=0.79 (a 10.00 in the 100m) is around #300, s=0.90 around #30, s=0.97 is #1
  function rankOf(s, level) {
    const pool = level === "hs" ? 4500 : level === "col" ? 2400 : 15900;
    return Math.max(1, Math.round(pool * Math.pow(cl((1 - s) / 0.8, 0, 2), 3)));
  }

  // ------------------------------------------------------------------ job, contract
  const LEVEL = (n) => (n.stage === "hs" ? "hs" : n.stage === "college" ? "col" : "pro");
  function syncJob(n) {
    if (!n.active || n.stage !== "pro" || !n.contract) return;
    state.job = { t: "Professional Athlete", c: "Track & Field", emp: n.contract.club, pay: Math.round(n.contract.sal), icon: ICON, track: true, athlete: true, perf: cl(30 + ovr(n) * 0.65, 10, 99), yrs: n.contract.yrs };
    render();
  }
  const clearJob = () => { if (state.job && state.job.track) state.job = null; render(); };
  function chain(steps) {
    const list = steps.filter(Boolean);
    const next = () => { const s = list.shift(); if (s) { try { s(next); } catch (e) { warn("step", e); next(); } } };
    next();
  }
  const info = (title, lead, rows, icon) => (next) => card({ iconSrc: icon || ICON, title, lead, rows: rows || [], ok: next });
  const hooks = { onRetire: [], onSeasonEnd: [], onStart: [] };
  const fireHook = (name, ...a) => (hooks[name] || []).forEach((fn) => { try { fn(...a); } catch (e) { warn("hook " + name, e); } });
  const addHL = (n, h) => { n.history.push({ y: yr(), ...h }); if (n.history.length > 80) n.history.shift(); };


  // ------------------------------------------------------------------ races
  function mkField(n, e, meet, count) {
    const field = [];
    const t1 = DATA().tier1.includes(state.country);
    let mean = meet.mean, sd = meet.sd;
    if (meet === MEETS.nat && t1) { mean = MEETS.natT1.mean; sd = MEETS.natT1.sd; }
    for (let i = 0; i < (count || 7); i++) field.push({ name: aiName(), cc: (meet.lvl === "pro" || meet.intl) && meet !== MEETS.nat && meet !== MEETS.natT1 ? pick(CC()) : state.country, s: cl(mean + gauss() * sd * 0.8, 0.05, 1.0) });
    field.sort((a, b) => b.s - a.s);
    if (field.length) field[0].s = cl(Math.max(field[0].s, mean + (meet === MEETS.ct ? 1.1 : 1.9) * sd), 0.05, 1.0);
    // a rival of yours shows up if they run this event
    const rv = n.rivals.find((r) => r.ev === e.id);
    if (rv && !meet.noRival && ch(0.75) && field.length) { field[field.length - 1] = { name: rv.name, cc: rv.cc, s: cl(rv.s + gauss() * 0.01, 0.05, 1.02), rival: rv }; }
    return field;
  }
  // you in a race. grade: 0-100 from the minigame (50 = neutral)
  // pre = { field, mg }: the field you raced in the minigame and the place you finished on the track. When you race it yourself the
  // track IS the race: the place you finish on the screen is the place on the result card (the rivals on the track are the real field).
  function resolve(n, e, meet, grade, inj, pre) {
    const g = gOf(n);
    const field = pre && pre.field ? pre.field : mkField(n, e, meet, 7);
    // luck: about +-1% in time on a normal day. Bad days are easier than great days, and now and then somebody has a breakthrough or a disaster
    const luck = (sd) => { let x = gauss() * sd; if (x > 0) x *= 0.65; if (ch(0.06)) x += (ch(0.5) ? 0.05 : -0.07) * (0.5 + rnd()); return x; };
    const form = luck(cl(0.036 - n.sk.men * 0.00018, 0.02, 0.036)) + (n.fit - 70) * 0.0004 + ((grade == null ? 50 : grade) - 50) * 0.0008 - (inj || 0) * 0.05 + (n.dope && n.dope.using && n.stage !== "hs" ? 0.012 : 0) + (n.coach ? (n.coach.level - 60) * 0.00008 : 0);
    const me = { name: "YOU", cc: state.country, s: evScore(n, e) + form, you: true };
    let all = [...field, me].map((a) => ({ ...a, mark: markFromS(e, g, a.s + luck(a.you ? 0.004 : 0.024)) }));
    all.sort((a, b) => (better(e, a.mark, b.mark) ? -1 : 1));
    const mg = pre && pre.mg;
    if (mg && mg.place >= 1 && mg.of === field.length + 1) {
      // keep the AI order, put you at the place you finished, and give you a mark that fits between your neighbours
      const ai = all.filter((a) => !a.you);
      const p = Math.min(mg.place, ai.length + 1);
      const t = e.kind === "time", eps = e.kind === "pts" ? 1 : 0.01;
      let m = all.find((a) => a.you).mark;
      const hi = ai[p - 2], lo = ai[p - 1];
      if (hi) m = t ? Math.max(m, hi.mark + eps) : Math.min(m, hi.mark - eps);
      if (lo) m = t ? Math.min(m, lo.mark - eps) : Math.max(m, lo.mark + eps);
      if (hi && lo && (t ? m <= hi.mark : m >= hi.mark)) m = (hi.mark + lo.mark) / 2;
      const you = { ...all.find((a) => a.you), mark: m };
      all = [...ai.slice(0, p - 1), you, ...ai.slice(p - 1)];
    }
    const place = all.findIndex((a) => a.you) + 1;
    const mine = all[place - 1];
    const rv = all.find((a) => a.rival);
    if (rv) { const r = rv.rival; if (!r.h2h) r.h2h = [0, 0]; if (mine.mark === rv.mark) {} else if (all.indexOf(mine) < all.indexOf(rv)) r.h2h[0]++; else r.h2h[1]++; }
    return { place, mark: mine.mark, s: mine.s, all, win: place === 1, podium: place <= 3 };
  }
  const resRows = (e, r) => r.all.slice(0, 8).map((a, i) => [`${i + 1}. ${a.you ? "YOU" : a.name} (${String(a.cc).toUpperCase()})`, fmtMark(e, a.mark)]);
  function recordPb(n, e, mark, meetName) {
    const old = n.pbs[e.id];
    const isPb = !old || better(e, mark, old.mark);
    if (isPb) n.pbs[e.id] = { mark, y: yr(), where: meetName };
    if (!n.sb[e.id] || better(e, mark, n.sb[e.id])) n.sb[e.id] = mark;
    return isPb && !!old;
  }
  // checks national and world records for a mark that is legal (a pro meet or championship)
  function checkRecords(n, e, mark, meetName, steps) {
    if (n.stage === "hs") {
      const hr = n.hsr[e.id] || (n.hsr[e.id] = { mark: markFromS(e, gOf(n), 0.7), who: "A prep legend" });
      if (better(e, mark, hr.mark)) {
        n.hsr[e.id] = { mark, who: "You" };
        n.fame = cl(n.fame + 6); n.hype += 6;
        addHL(n, { type: "hsr", text: `High school record in the ${evName(e, gOf(n))}: ${fmtMark(e, mark)}` });
        sayIt(`I broke the national high school record in the ${evName(e, gOf(n))}.`);
        steps.push(info("High school record", `${fmtMark(e, mark)} in the ${evName(e, gOf(n))}. The national high school record falls and the college coaches are lining up.`, [["New", fmtMark(e, mark)], ["Old", fmtMark(e, hr.mark)]], ICON));
      }
      return;
    }
    if (n.stage !== "pro") return;
    const g = gOf(n);
    const wr = wrOf(n, e), nr = nrOf(n, e);
    const nm = evName(e, g);
    if (better(e, mark, wr.mark)) {
      n.wr[e.id] = { mark, who: "You", y: yr() };
      n.ach.wr = true;
      n.wrCount = (n.wrCount || 0) + 1;
      n.fame = cl(n.fame + 25);
      n.hype += 15;
      bridgeFame(n, 3);
      stat("Happiness", 15);
      addHL(n, { type: "wr", text: `World record in the ${nm}: ${fmtMark(e, mark)}` });
      sayIt(`I broke the ${nm} world record: ${fmtMark(e, mark)}.`);
      steps.push(info("WORLD RECORD", `${fmtMark(e, mark)} in the ${nm} at the ${meetName}. The stadium comes apart. Nobody has ever done this.`, [["Event", nm], ["New world record", fmtMark(e, mark)], ["Old record", fmtMark(e, wr.mark)]], "emoji/1f3c6.png"));
    } else if (better(e, mark, nr.mark)) {
      n.nr[e.id] = { mark, who: "You" };
      n.fame = cl(n.fame + 6);
      addHL(n, { type: "nr", text: `National record in the ${nm}: ${fmtMark(e, mark)}` });
      sayIt(`I broke the national record in the ${nm}.`);
      steps.push(info("National record", `${fmtMark(e, mark)} in the ${nm}. A national record that stood for years falls.`, [["New", fmtMark(e, mark)], ["Old", fmtMark(e, nr.mark)]], ICON));
    }
  }
  // interactive final for the main event, auto for the rest
  function playMain(n, e, meet, label, cb, hard) {
    const mini = DATA().miniBy[e.group] || "sprint";
    const field = mkField(n, e, meet, 7); // the real rivals: they are the other lanes on the track
    card({
      iconSrc: ICON, title: label, lead: `${evName(e, gOf(n))}. ${hard ? "This is the one that matters. " : ""}Take your mark.`,
      rows: [["Event", evName(e, gOf(n))], ["Your PB", n.pbs[e.id] ? fmtMark(e, n.pbs[e.id].mark) : "-"], ["Overall", String(ovr(n))]],
      choices: [["Race it", () => {
        const run = (g, info) => cb(g, { field, mg: info });
        const skn = (k) => cl(((Number(n.sk[k]) || 35) - 15) / 84, 0, 1);
        MINI().play(mini, { ovr: ovr(n), acc: skn("acc"), end: skn("end"), title: label, hard: !!hard, reps: 1, ev: e.id, rivals: field.map((a) => Math.round(a.s * 100)) }, run);
      }], ["Let the sim decide", () => cb(null, { field })]],
    });
  }
  function medalAdd(n, level, place) { if (place <= 3) { n.medalLog.push({ y: yr(), level, place }); if (n.medalLog.length > 80) n.medalLog.shift(); } const m = n.medals[level]; if (place === 1) m.g++; else if (place === 2) m.s++; else if (place === 3) m.b++; }
  const medalWord = (p) => (p === 1 ? "gold" : p === 2 ? "silver" : "bronze");
  function prizeFor(key, place) { const t = PRIZE[key]; return t && place >= 1 && place <= t.length ? Math.round(t[place - 1] * ifx()) : 0; }

  // ------------------------------------------------------------------ start
  function startCareer() {
    const n = N();
    if (n.active && !n.retired) return openTrack();
    if (state.prison) return note("Track & Field", "You cannot start from prison.");
    if (state.age < 14) return note("Track & Field", "You need to be 14 or older to join a team.");
    if (state.age > 30) return note("Track & Field", "It is too late to start a track career.");
    if (window.FL_CAREERS && !window.FL_CAREERS.canStart("Pro Athlete")) return;
    if (state.job && state.job.athlete && !state.job.track) return note("Track & Field", "You are already a pro athlete.");
    if ((state.nba && state.nba.active && !state.nba.retired) || (state.nfl && state.nfl.active && !state.nfl.retired)) return note("Track & Field", "You are already building another sports career. One sport at a time.");
    const g = state.gender === "f" ? "w" : "m";
    const stage = state.age <= 17 ? "hs" : state.age <= 21 ? "college" : "pro";
    const groups = GROUPS.filter(([k]) => DATA().events.some((e) => e.group === k && (!e.only || e.only === g) && availEv({ g }, e, stage)));
    card({
      iconSrc: ICON, title: "Track & Field",
      lead: `Choose your discipline. You can run up to three events and change them later, but the event you start in becomes your main one. ${bodyOf() ? `At ${bodyOf().h} cm and ${bodyOf().w} kg your body shapes what suits you.` : ""}`,
      choices: [...groups.map(([k, nm]) => [nm, () => pickEvent(k, g, stage)]), ["Not now", () => {}]],
    });
  }
  function pickEvent(group, g, stage) {
    const evs = DATA().events.filter((e) => e.group === group && (!e.only || e.only === g) && availEv({ g }, e, stage));
    card({ iconSrc: ICON, title: "Pick your event", lead: "This is your main event.", choices: [...evs.map((e) => [evName(e, g), () => begin(e.id, g)]), ["Back", startCareer]] });
  }
  function begin(evId, g) {
    if (state.job && state.job.trackPost) state.job = null;
    const old = state.track && state.track.retired ? state.track.legacy : null;
    const past = state.track && Array.isArray(state.track.past) ? state.track.past.slice() : [];
    if (state.track && state.track.retired && state.track.seasons && state.track.seasons.length) past.push({ y: old ? old.y : yr(), ev: state.track.main, seasons: state.track.seasons.length, how: old ? old.how : "retired" });
    g = g || (state.gender === "f" ? "w" : "m");
    const stage = state.age <= 17 ? "hs" : state.age <= 21 ? "college" : "pro";
    state.track = { active: true, retired: false, g, stage, main: evId, events: [evId], sk: {}, pbs: {}, sb: {}, wr: {}, nr: {}, rank: {}, exp: {}, cool: {}, ach: {}, seasons: [], awards: [], history: [], sponsors: [], past, rivals: [], medals: {}, trust: 55, fame: 6, hype: 0, inj: null, trainLeft: 4, intLeft: 2, last: state.age - 1, proYears: 0 };
    const n = state.track;
    norm(n);
    const hl = (Number(state.stats && state.stats.Health) || 55) / 100;
    const sm = (Number(state.stats && state.stats.Smarts) || 50) / 100;
    const e = EVT(evId);
    const base = 22 + (state.age - 14) * 3 + hl * 8 + ri(0, 6);
    n.pot = cl(Math.round(62 + Math.pow(rnd(), 1.3) * 44 + sm * 5 + gauss() * 2), 55, 100);
    SK.forEach(([k]) => {
      let v = base + gauss() * 4;
      if ((e.w[k] || 0) >= 1.2) v += ri(3, 10);
      else if (!e.w[k]) v -= ri(0, 4);
      n.sk[k] = cl(Math.round(v), 15, 85);
    });
    n.sk.dura = cl(Math.round(48 + hl * 26 + ri(-8, 8)), 25, 90);
    n.sk.men = cl(ri(35, 62), 20, 90);
    n.fit = cl(55 + hl * 35);
    n.exp[evId] = 2;
    n.coach = mkCoach(n, 40 + ri(0, 18));
    if (stage === "college") { n.collegeYr = Math.max(1, state.age - 17); }
    sayIt(`I started a track and field career in the ${evName(e, g)}.`);
    snd("achievement");
    fireHook("onStart", n);
    if (stage === "college") return collegeOffers(() => openTrack());
    if (stage === "pro") return firstPro(n, () => openTrack());
    card({ iconSrc: ICON, title: "Making the team", lead: `You make the high school track team in the ${evName(e, g)}. Run well and the college coaches will find you.`, ok: () => openTrack() });
  }

  // ------------------------------------------------------------------ college and pro entry
  const COLLEGES = ["Oregon", "Texas A&M", "Florida", "LSU", "Arkansas", "Stanford", "USC", "Georgia", "Kentucky", "Auburn", "Houston", "Virginia Tech", "Michigan", "Ohio State", "Washington", "BYU", "Arizona State", "Villanova", "Penn State", "Iowa State", "Texas Tech", "Alabama", "Tennessee", "Indiana", "Baylor", "Notre Dame"];
  const presOf = (c) => { const i = COLLEGES.indexOf(c); return i < 0 ? 28 : Math.round(95 - i * 2.4); };
  function collegeOffers(next) {
    const n = N();
    const appeal = ovr(n) + n.hype * 0.4 + n.fame * 0.2;
    const count = appeal < 52 ? 0 : appeal < 60 ? 1 : appeal < 70 ? 2 : appeal < 80 ? 3 : appeal < 90 ? 4 : 5;
    if (!count) {
      return card({
        iconSrc: ICON, title: "No scholarship offers",
        lead: "Your times are not enough for a scholarship yet. You can walk on at a community college, pay your own way and prove yourself, or stop competing.",
        rows: [["Your pull", String(Math.round(appeal))], ["Needed", "52"]],
        choices: [["Walk on at Metro Community College", () => { n.school = "Metro Community College"; n.pres = 25; n.coach = mkCoach(n, 30 + ri(0, 8)); n.stage = "college"; n.collegeYr = n.collegeYr || 1; n.trust = 55; n.ach.college = true; n.walkOn = true; sayIt("I walked on at Metro Community College."); next(); }],
          ["Stop competing", () => { endCareer(n, "no scholarship"); }]],
      });
    }
    const ceil = Math.min(99, 22 + (appeal - 28) * 1.5);
    let pool = COLLEGES.filter((c) => presOf(c) <= ceil && presOf(c) >= ceil - 42);
    if (pool.length < count) pool = COLLEGES.filter((c) => presOf(c) <= ceil + 12);
    let opts = pool.sort(() => rnd() - 0.5).slice(0, count).map((c) => ({ c, pres: presOf(c) }));
    if (!opts.length) opts = [{ c: "Metro Community College", pres: 25 }];
    opts.sort((x, y) => y.pres - x.pres);
    card({
      iconSrc: ICON, title: "Scholarship offers",
      lead: appeal >= 80 ? "Every top program wants you." : appeal >= 60 ? "Several programs have you on their board." : appeal >= 40 ? "A couple of coaches have called." : "Few coaches know your name yet.",
      rows: [["Your pull", String(Math.round(appeal))], ["Offers", String(opts.length)]],
      choices: opts.map((o) => [`${o.c} (prestige ${o.pres})`, () => {
        n.school = o.c; n.pres = o.pres; n.coach = mkCoach(n, 35 + o.pres * 0.55 + ri(-4, 6)); n.stage = "college"; n.collegeYr = n.collegeYr || 1; n.trust = 55; n.ach.college = true;
        sayIt(`I signed a track scholarship with ${o.c}.`);
        next();
      }]),
    });
  }
  function proContract(n) {
    const e = mainEv(n);
    const r = rankOf(perfS(n, e), "pro");
    const sal = r <= 12 ? 400000 : r <= 78 ? 150000 : r <= 388 ? 60000 : r <= 1916 ? 25000 : 9000;
    const club = pick(DATA().clubs);
    n.contract = { club, sal: Math.round(sal * ifx()), yrs: ri(2, 4), kind: "Professional contract" };
    n.stage = "pro";
    n.ach.pro = true;
    if (!n.coach || !n.coach.pro) { n.coach = mkCoach(n, 55 + ri(0, 25)); n.coach.pro = true; n.coach.fee = Math.round(n.contract.sal * 0.05 / 1000) * 1000; }
    if (!n.agent) n.agent = mkAgent();
    syncJob(n);
    return n.contract;
  }
  function firstPro(n, cb) {
    const rk = rankOf(perfS(n, mainEv(n)), "pro");
    if (rk > 2000) {
      return card({
        iconSrc: ICON, title: "No pro offers",
        lead: `You are around #${rk} in the world. No club or shoe company wants to sign you yet. You can keep racing unattached (prize money only, no salary) and hope to improve, or retire.`,
        rows: [["World rank (est.)", "#" + rk], ["Needed for a club", "#2000"]],
        choices: [["Race unattached", () => { n.stage = "pro"; n.contract = null; clearJob(); sayIt("I kept racing as an unattached athlete."); cb(); }], ["Retire from competition", () => { endCareer(n, "no pro offers"); }]],
      });
    }
    const c = proContract(n);
    sayIt(`I turned professional with the ${c.club}.`);
    card({ iconSrc: ICON, title: "Turning professional", lead: `The ${c.club} sign you to a ${c.yrs}-year deal. From now on there is prize money, appearance fees and the real stage.`, rows: [["Club", c.club], ["Salary", money(c.sal) + "/yr"]], ok: cb });
  }

  // ------------------------------------------------------------------ yearly growth, injuries
  function growth(n) {
    const a = state.age;
    const e = mainEv(n);
    const [p0, p1] = DATA().peak[e.group] || [24, 30];
    const o = ovr(n);
    if (n.pot < 100 && o >= n.pot - 2 && a <= 30 && ch(0.5)) n.pot = Math.min(100, n.pot + 1);
    let g;
    if (a < p0) g = (n.pot - o) * 0.32 + rnd() * 1.7;
    else if (a <= p1) g = (n.pot - o) * 0.1 + gauss() * 0.6;
    else g = -(0.6 + rnd() * 1.3) - (a - p1) * 0.1;
    if (n.fit < 40) g -= 1;
    if (n.dope && n.dope.using) g += 1.2;
    const used = {};
    n.events.forEach((id) => Object.keys(EVT(id).w).forEach((k) => (used[k] = 1)));
    SK.forEach(([k]) => {
      if (k === "dura") return;
      const off = !used[k];
      let d = (g + gauss() * 0.7) * (off ? 0.8 : 1);
      if (n.coach && STYLES[n.coach.style] && STYLES[n.coach.style].sk.includes(k)) d += ((n.coach.level - 55) / 60) * (0.5 + n.trust / 200);
      if (a > p1 && (k === "spd" || k === "acc" || k === "pwr")) d -= 0.8;
      if (a > p1 && (k === "end" || k === "men" || k === "tec")) d += 0.5;
      if (k === "men" && a < 32) d += 0.4;
      n.sk[k] = cl(Math.round((n.sk[k] || 35) + d), 15, 100);
    });
    n.sk.dura = cl(Math.round(n.sk.dura + (a > p1 ? -1.2 : 0.45) + gauss() * 0.4), 15, 100);
    n.events.forEach((id) => (n.exp[id] = (n.exp[id] || 0) + 1));
  }
  function injuryRoll(n) {
    let frac = 0;
    if (n.inj) { frac = Math.min(1, n.inj.carry); n.inj.carry -= 1; if (n.inj.carry <= 0.01) n.inj = null; }
    const e = mainEv(n);
    const p = cl(0.32 + (60 - n.sk.dura) / 230 + (e.group === "dist" || e.group === "road" ? 0.06 : 0) + (state.age > 32 ? 0.08 : 0), 0.1, 0.7);
    let got = null;
    if (!n.inj && frac === 0 && ch(p)) {
      const i = pick(INJ.flatMap((x) => Array(Math.round(x[4] * 2)).fill(x)));
      const f = i[1] + rnd() * (i[2] - i[1]);
      frac = Math.min(1, f);
      n.fit = cl(n.fit - 10);
      if (f > 1) n.inj = { name: i[0], carry: f - 1 };
      if (i[3] >= 2) ["spd", "pwr", "dura"].forEach((k) => (n.sk[k] = cl(n.sk[k] - ri(1, 3), 15, 100)));
      got = { name: i[0], frac, sev: i[3] };
    }
    return { frac, got };
  }
  function injuryStep(n, ij, steps) {
    if (!ij.got) return;
    steps.push((next) => card({ iconSrc: "emoji/1f3e5.png", title: "Injury", lead: `You pick up ${ij.got.name}. ${ij.frac >= 0.9 ? "It is a season-ending injury and the rehab will be long." : ij.frac >= 0.5 ? "You will miss most of the season." : "You will miss some training and a couple of meets."}`, rows: [["Injury", ij.got.name], ["Season lost", Math.round(ij.frac * 100) + "%"]], ok: next }));
  }

  // ------------------------------------------------------------------ the yearly tick
  const evPool = (n, stage) => {
    n.age = state.age; n.evName = evName(mainEv(n), gOf(n));
    return (window.FL_TRACK_EV || []).filter((e) => e.st.includes(stage) && (!e.gate || e.gate(n)) && !(n.cool[e.id] && n.cool[e.id] > yr()));
  };
  function tick() {
    if (!on() || state.dead) { try { postYear(); } catch (e) { warn("post", e); } return hofCheck(); }
    const n = N();
    if (n.last === state.age) return;
    n.last = state.age;
    if (state.age <= 17 && n.stage !== "hs") { n.stage = "hs"; n.contract = null; n.sponsors = []; clearJob(); }
    n.trainLeft = 6; n.intLeft = 2;
    n.sb = {}; n.res = [];
    const steps = [];
    fixEvents(n);
    if (n.stage === "hs" && state.age >= 18) { n.collegeYr = 1; steps.push((next) => collegeOffers(next)); chain(steps); return; }
    if (n.dope.using) n.dope.cycles++; else n.dope.cycles = Math.max(0, n.dope.cycles - 0.5);
    if (n.coach) n.coach.years++;
    if (n.ban && yr() <= n.ban.until) {
      n.dope.using = false; n.fit = cl(n.fit - 4); n.hype = Math.max(0, n.hype - 5); n.fame = cl(n.fame - 2);
      steps.push(info(`${yr()} · Suspended`, `You are serving your doping ban. No races this year. You can compete again in ${n.ban.until + 1}.`, [["Ban ends", String(n.ban.until + 1)]]));
      chain(steps);
      return;
    }
    if (n.ban) n.ban = null;
    growth(n);
    n.fit = cl(n.fit + 8 + ((Number(state.stats && state.stats.Health) || 50) - 50) / 6);
    n.hype = Math.max(0, n.hype - 3);
    n.seasons.push({ y: yr(), age: state.age, stage: n.stage, ev: n.main, ovr: ovr(n) });
    if (n.stage === "hs") hsSeason(n, steps);
    else if (n.stage === "college") collegeSeason(n, steps);
    else proSeason(n, steps);
    steps.push((next) => { bridgeFame(n, n.awards.some((a) => a.y === yr()) ? 2 : 1); fireHook("onSeasonEnd", n); next(); });
    chain(steps);
  }
  // medal ceremony: you walk in, get the medal hung round your neck and jump onto your step
  // tfpod:start (podium-preview.html is generated from this block)
  const TFPOD_B = [{ x: 160, h: 60 }, { x: 95, h: 42 }, { x: 225, h: 30 }], TFPOD_BASE = 204, TFPOD_Y = 226;
  const TFPOD_MC = [["#ffd447", "#a87708", "GOLD"], ["#e4e9ef", "#7d8796", "SILVER"], ["#e3975a", "#8a5124", "BRONZE"]];
  const TFPOD_CSS = `
.tfpod{position:relative;margin:6px 0 10px;border-radius:14px;overflow:hidden;background:#0b1533;box-shadow:0 8px 22px rgba(8,12,36,.38),inset 0 0 0 1px rgba(255,255,255,.08);user-select:none;-webkit-user-select:none;line-height:0}
.tfpod svg{display:block;width:100%;height:auto}
.tfpod-skip{position:absolute;top:8px;right:8px;padding:5px 11px;border-radius:999px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.3);color:#fff;font:700 11px/1.2 system-ui,-apple-system,Segoe UI,Arial,sans-serif;letter-spacing:.05em;cursor:pointer;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);transition:opacity .3s}
.tfpod-skip:active{background:rgba(255,255,255,.3)}
.tfpod-skip.off{opacity:0;pointer-events:none}
.tfpod-ban{position:absolute;left:50%;top:7%;padding:6px 15px;border-radius:10px;font:900 13px/1 system-ui,-apple-system,Segoe UI,Arial,sans-serif;letter-spacing:.14em;white-space:nowrap;color:#3b2600;background:linear-gradient(#fff0a0,#f2b81c);box-shadow:0 4px 12px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.75);opacity:0;transform:translate(-50%,-12px) scale(.6);transition:transform .5s cubic-bezier(.2,1.7,.4,1),opacity .3s}
.tfpod-ban.s2{color:#262b35;background:linear-gradient(#ffffff,#b5bfcc)}
.tfpod-ban.s3{color:#371b05;background:linear-gradient(#f6c08e,#b8692e)}
.tfpod-ban.on{opacity:1;transform:translate(-50%,0) scale(1)}
.tfpod-star{animation:tfpod-tw 3.2s ease-in-out infinite}
.tfpod-fb{opacity:0;animation:tfpod-fb 2.8s linear infinite}
.tfpod-glow{animation:tfpod-glow 2.6s ease-in-out infinite}
.tfpod-sp{transform-box:fill-box;transform-origin:center;animation:tfpod-sp 1.2s ease-in-out infinite}
@keyframes tfpod-tw{0%,100%{opacity:.2}50%{opacity:1}}
@keyframes tfpod-fb{0%,90%,100%{opacity:0}93%{opacity:1}}
@keyframes tfpod-glow{0%,100%{opacity:.78}50%{opacity:1}}
@keyframes tfpod-sp{0%,100%{opacity:0;transform:scale(.3) rotate(0deg)}50%{opacity:1;transform:scale(1) rotate(45deg)}}
@media (prefers-reduced-motion:reduce){html:not(.fl-motion-allow) .tfpod *{animation:none!important;transition:none!important}html:not(.fl-motion-allow) .tfpod-sp{opacity:1}}`;
  function tfpodCss() {
    if (document.getElementById("tfpod-css")) return;
    const s = document.createElement("style");
    s.id = "tfpod-css";
    s.textContent = TFPOD_CSS;
    document.head.appendChild(s);
  }
  // medal with the disc at 0,0; loop = ribbon held up as a loop (before it goes over the head)
  function tfpodMedal(i, loop) {
    const [c, r] = TFPOD_MC[i], rib = loop ? "M-1,-3.4C-9,-13-8.4,-25 0,-25 8.4,-25 9,-13 1,-3.4" : "M-6.6,-13.6L0,-2.8 6.6,-13.6";
    return `<path d="${rib}" stroke="#d63a47" stroke-width="2.8" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<path d="${rib}" stroke="#fff" stroke-opacity=".6" stroke-width=".7" fill="none"/>` +
      `<circle r="4.5" fill="${c}" stroke="${r}" stroke-width=".9"/><circle r="2.8" fill="none" stroke="${r}" stroke-width=".5" stroke-opacity=".8"/>` +
      `<ellipse cx="-1.5" cy="-1.6" rx="1.4" ry=".85" fill="#fff" fill-opacity=".8"/>`;
  }
  // cartoon figure, feet at 0,0; limbs are separate groups so tfpodPlay can pose them
  function tfpodFig(o) {
    const sk = o.skin, sh = o.shirt, lc = o.pants || sk, hr = o.hair, g = o.gid;
    const leg = (c, x) => `<g class="${c}"><rect x="${x}" y="-23" width="6" height="20" rx="3" fill="${lc}"/>` +
      (o.pants ? "" : `<rect x="${x}" y="-9.5" width="6" height="4" fill="#f4f6fa"/>`) +
      `<ellipse cx="${x + 3}" cy="-2.6" rx="4.8" ry="2.7" fill="${o.shoe || "#262a3b"}"/>` +
      `<rect x="${x - 1.6}" y="-1.4" width="9.2" height="1.3" rx=".65" fill="#fff" fill-opacity=".5"/></g>`;
    const arm = (c, x) => `<g class="${c}"><rect x="${x}" y="-44.5" width="5.6" height="${o.long ? 18 : 9}" rx="2.8" fill="${sh}"/>` +
      (o.long ? "" : `<rect x="${x + 0.4}" y="-37.6" width="4.8" height="11.6" rx="2.4" fill="${sk}"/>`) +
      `<circle cx="${x + 2.8}" cy="-25.6" r="3" fill="${sk}"/></g>`;
    const hair = [
      `<path d="M-10.4,-58.6C-10.8,-66.4-5.2,-70 .4,-69.8 6.6,-69.6 11,-65.6 10.4,-58.6 8.2,-62.8 4.2,-64 0,-63.8-4.2,-64-8,-62.4-10.4,-58.6Z" fill="${hr}"/>`,
      `<g fill="${hr}"><circle cx="-6" cy="-65" r="5"/><circle cx="0" cy="-67.6" r="5.4"/><circle cx="6" cy="-65" r="5"/><circle cx="-9.2" cy="-60" r="3.4"/><circle cx="9.2" cy="-60" r="3.4"/></g>`,
      `<path d="M-10.6,-57C-11.4,-67-5,-70.4 .4,-70.2 6.8,-70 11.6,-66 10.6,-57 9,-61.6 5,-64.6-.6,-64.4-5,-64.2-8.6,-61.8-10.6,-57Z" fill="${hr}"/>`,
      `<path d="M-9.8,-60.5C-9,-66.5-4.4,-68.6 0,-68.6 4.4,-68.6 9,-66.5 9.8,-60.5 6,-63.4 3,-64 0,-64-3,-64-6,-63.4-9.8,-60.5Z" fill="${hr}" fill-opacity=".92"/>`,
    ][o.style || 0];
    const back = o.style === 2 ? `<path d="M-10,-60C-12,-50-10,-44-6,-43H6C10,-44 12,-50 10,-60Z" fill="${hr}"/>` : "";
    const neckline = o.suit
      ? `<path d="M-4.4,-46.5L0,-38.4 4.4,-46.5Z" fill="#fff"/><path d="M0,-44.8l-1.4,1.6 1.4,7.6 1.4,-7.6Z" fill="#c8323f"/>` +
        `<path d="M-4.4,-46.3L-1.6,-35M4.4,-46.3L1.6,-35" stroke="#000" stroke-opacity=".25" stroke-width=".8"/>`
      : `<path d="M-4.2,-46.2q4.2,4.2 8.4,0" stroke="#fff" stroke-opacity=".55" stroke-width="1.3" fill="none"/>` +
        `<rect x="-9.5" y="-34" width="19" height="1.4" fill="#fff" fill-opacity=".22"/>`;
    const cc = o.cc ? `<text x="0" y="-25.5" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="4.6" font-weight="900" fill="#fff" fill-opacity=".92" letter-spacing=".3">${o.cc}</text>` : "";
    const med = o.medal >= 0 ? `<g class="tfpod-md"${o.hideMedal ? ' opacity="0"' : ""}><g transform="translate(0 -32.6)">${tfpodMedal(o.medal)}</g></g>` : "";
    return `<g class="${o.cls || ""}"${o.id ? ` id="${o.id}"` : ""} data-x="${o.x}" data-y="${o.y}" transform="translate(${o.x} ${o.y})">` +
      `<ellipse class="tfpod-shd" cx="0" cy="0" rx="12.5" ry="3" fill="#000" fill-opacity=".32"/><g class="tfpod-sq">` +
      leg("tfpod-ll", -6.4) + leg("tfpod-lr", 0.4) +
      `<g class="tfpod-up">${back}<rect x="-2.7" y="-51" width="5.4" height="7" rx="2" fill="${sk}"/>` +
      `<rect x="-8.6" y="-28" width="17.2" height="9.5" rx="3" fill="${o.shorts || lc}"/>` +
      `<rect x="-9.5" y="-46.5" width="19" height="22.5" rx="5.6" fill="${sh}"/><rect x="-9.5" y="-46.5" width="19" height="22.5" rx="5.6" fill="url(#${g}-ts)"/>` +
      neckline + cc + med + arm("tfpod-al", -12.6) + arm("tfpod-ar", 7) +
      `<g class="tfpod-hd"><circle cx="-9.9" cy="-57.4" r="2.4" fill="${sk}"/><circle cx="9.9" cy="-57.4" r="2.4" fill="${sk}"/>` +
      `<circle cy="-58" r="10" fill="${sk}"/><circle cy="-58" r="10" fill="url(#${g}-hs)"/>${hair}` +
      `<g class="tfpod-fc"><ellipse cx="-3.6" cy="-58.2" rx="1.35" ry="1.8" fill="#1e2030"/><ellipse cx="3.6" cy="-58.2" rx="1.35" ry="1.8" fill="#1e2030"/>` +
      `<circle cx="-3.1" cy="-58.9" r=".5" fill="#fff"/><circle cx="4.1" cy="-58.9" r=".5" fill="#fff"/>` +
      `<path d="M-5.6,-62q2-1.2 3.6-.3M2,-62.3q1.6-.9 3.6.3" stroke="${hr}" stroke-width=".9" fill="none" stroke-linecap="round"/>` +
      `<circle cx="-6" cy="-54.8" r="1.8" fill="#ff6b6b" fill-opacity=".28"/><circle cx="6" cy="-54.8" r="1.8" fill="#ff6b6b" fill-opacity=".28"/>` +
      `<path class="tfpod-m1" d="M-3,-54q3,2.8 6,0" stroke="#6b2a22" stroke-width="1.15" fill="none" stroke-linecap="round"/>` +
      `<path class="tfpod-m2" d="M-3.3,-54.5q3.3,5.4 6.6,0z" fill="#7d2331" opacity="0"/></g></g></g></g></g>`;
  }
  function tfpodHtml(all, place, id) {
    const esc = (t) => String(t == null ? "" : t).replace(/[<>&"']/g, "");
    let sd = 20240611;
    const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, f1 = (v) => v.toFixed(1);
    const hash = (t) => { let h = 7; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
    const SK = ["#f6d2b0", "#e7b48c", "#c98e62", "#9a6440", "#6e4528"], HR = ["#2b1d16", "#5a3a22", "#1b1b1f", "#b5793a", "#e2c07a"];
    const SH = ["#2f7fd6", "#21a06b", "#7b58d6", "#f08a24", "#14a3b8"];
    const you = all.find((a) => a.you) || {}, oth = all.filter((a) => !a.you).slice(0, 2);
    const cc = (a) => esc(a && a.cc).toUpperCase().slice(0, 3);
    const P = TFPOD_B[place - 1], PX = P.x - 4, Y = TFPOD_Y, BASE = TFPOD_BASE;
    let s = `<div class="tfpod" id="${id}"><svg viewBox="0 0 320 250" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>` +
      `<linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050a20"/><stop offset=".5" stop-color="#16245a"/><stop offset="1" stop-color="#3a3f88"/></linearGradient>` +
      `<radialGradient id="${id}-gl"><stop offset="0" stop-color="#fffbe6" stop-opacity=".95"/><stop offset=".22" stop-color="#fff2c0" stop-opacity=".45"/><stop offset="1" stop-color="#fff2c0" stop-opacity="0"/></radialGradient>` +
      `<linearGradient id="${id}-bm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d8" stop-opacity=".2"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></linearGradient>` +
      `<linearGradient id="${id}-tr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9503a"/><stop offset="1" stop-color="#7e3122"/></linearGradient>` +
      `<linearGradient id="${id}-cp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d5bb4"/><stop offset="1" stop-color="#16306e"/></linearGradient>` +
      `<radialGradient id="${id}-sp"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>` +
      `<linearGradient id="${id}-fc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c5ccda"/></linearGradient>` +
      `<linearGradient id="${id}-ts" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".24"/></linearGradient>` +
      `<radialGradient id="${id}-hs" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></radialGradient>` +
      `<radialGradient id="${id}-fl"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#fff6b0" stop-opacity=".75"/><stop offset="1" stop-color="#ffd84d" stop-opacity="0"/></radialGradient>` +
      `</defs><rect width="320" height="250" fill="url(#${id}-sky)"/>`;
    for (let i = 0; i < 16; i++) s += `<circle class="tfpod-star" cx="${f1(rnd() * 320)}" cy="${f1(4 + rnd() * 40)}" r="${f1(0.5 + rnd() * 0.8)}" fill="#fff" style="animation-delay:-${f1(rnd() * 3)}s"/>`;
    // stands with the crowd
    s += `<path d="M0,60Q160,42 320,60V166H0Z" fill="#121a3c"/>`;
    const CR = ["#2e3d73", "#384a86", "#2a3566", "#45417a", "#3a5a8c", "#5a3f6e", "#4b5a96"];
    for (let j = 0; j < 4; j++) {
      const ty = 70 + j * 21, rr = 2.5 + j * 0.4;
      s += `<rect y="${ty}" width="320" height="21" fill="${j % 2 ? "#1b2752" : "#17214a"}"/>`;
      for (let x = -3 + rnd() * 4; x < 324; x += 8 + rr + rnd() * 2.5) {
        const c = CR[(rnd() * CR.length) | 0], hy = ty + 9 + rnd() * 1.5;
        s += `<circle cx="${f1(x)}" cy="${f1(hy)}" r="${f1(rr)}" fill="${c}"/><path d="M${f1(x - rr * 1.7)},${f1(hy + rr * 3.4)}q0,-${f1(rr * 2.6)} ${f1(rr * 1.7)},-${f1(rr * 2.6)}q${f1(rr * 1.7)},0 ${f1(rr * 1.7)},${f1(rr * 2.6)}z" fill="${c}"/>`;
        if (rnd() < 0.18) s += `<path d="M${f1(x + rr)},${f1(hy + 2)}l${f1(1.5 + rnd() * 2)},-${f1(rr * 2.6)}" stroke="${c}" stroke-width="${f1(rr * 0.7)}" stroke-linecap="round"/>`;
      }
      s += `<rect y="${ty + 19}" width="320" height="2" fill="#0a1029"/>`;
    }
    for (let i = 0; i < 13; i++) s += `<g class="tfpod-fb" transform="translate(${f1(rnd() * 320)} ${f1(76 + rnd() * 80)})" style="animation-delay:-${f1(rnd() * 3)}s;animation-duration:${f1(2 + rnd() * 2.6)}s"><circle r="4.5" fill="#fff" fill-opacity=".28"/><circle r="1.4" fill="#fff"/></g>`;
    // floodlights
    [26, 294].forEach((cx) => {
      s += `<rect x="${cx - 1.5}" y="24" width="3" height="46" fill="#0b1230"/><circle class="tfpod-glow" cx="${cx}" cy="20" r="60" fill="url(#${id}-gl)"/>` +
        `<rect x="${cx - 18}" y="11" width="36" height="17" rx="3" fill="#0f1838" stroke="#33467e" stroke-width="1"/>`;
      for (let a = 0; a < 4; a++) for (let b = 0; b < 2; b++) s += `<circle cx="${cx - 12 + a * 8}" cy="${16 + b * 7}" r="2.6" fill="#fffbe8"/>`;
    });
    // ad board, track, carpet, light beams
    s += `<rect y="156" width="320" height="10" fill="#0e1a44"/><rect y="156" width="320" height="1" fill="#5d7fe0" fill-opacity=".7"/>` +
      `<text x="160" y="163.2" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="6" font-weight="700" letter-spacing="1.4" fill="#9fc0ff" fill-opacity=".85">TRACK &amp; FIELD · CHAMPIONSHIPS · TRACK &amp; FIELD</text>` +
      `<rect y="166" width="320" height="84" fill="url(#${id}-tr)"/>`;
    [172, 180, 190, 203, 218, 236].forEach((ly) => (s += `<rect y="${ly}" width="320" height=".9" fill="#fff" fill-opacity=".3"/>`));
    s += `<path d="M46,196H274L304,238H16Z" fill="url(#${id}-cp)"/><path d="M46,196H274L304,238M46,196L16,238" stroke="#f2cf63" stroke-opacity=".75" stroke-width="1.2" fill="none"/>` +
      `<ellipse cx="160" cy="208" rx="135" ry="28" fill="url(#${id}-sp)"/>` +
      `<polygon points="14,24 38,24 236,208 96,208" fill="url(#${id}-bm)"/><polygon points="282,24 306,24 224,208 84,208" fill="url(#${id}-bm)"/>` +
      `<ellipse cx="160" cy="205" rx="108" ry="5" fill="#000" fill-opacity=".28"/>`;
    // podium blocks
    [1, 2, 0].forEach((k) => {
      const b = TFPOD_B[k], top = BASE - b.h, [mc, mr] = TFPOD_MC[k];
      s += `<polygon points="${b.x - 32},${top} ${b.x + 32},${top} ${b.x + 27},${top - 6} ${b.x - 27},${top - 6}" fill="#eef1f7"/>` +
        `<rect x="${b.x - 32}" y="${top}" width="64" height="${b.h}" fill="url(#${id}-fc)"/><rect x="${b.x - 32}" y="${top}" width="64" height="2" fill="#fff"/>` +
        `<rect x="${b.x - 32}" y="${BASE - 3}" width="64" height="3" fill="#000" fill-opacity=".14"/>` +
        `<text x="${b.x}" y="${top + Math.min(b.h - 6, 30)}" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="${b.h > 40 ? 26 : 21}" fill="${mc}" stroke="${mr}" stroke-width="1.1" paint-order="stroke">${k + 1}</text>`;
    });
    // the two other medallists, already on their steps
    const rest = oth.slice();
    let labels = "";
    for (let k = 0; k < 3; k++) {
      const b = TFPOD_B[k], me = k === place - 1, a = me ? you : rest.shift();
      const nm = me ? "YOU" : esc(String((a && a.name) || "").split(" ").slice(-1)[0]).slice(0, 11) || "-";
      const w = nm.length * 5 + 14;
      labels += `<g${me ? ` id="${id}-yl" opacity="0"` : ""}><rect x="${b.x - w / 2}" y="${me ? 232 : 233}" width="${w}" height="${me ? 13 : 12}" rx="6.5" fill="${me ? "#ffd447" : "#0a1028"}" fill-opacity="${me ? 1 : 0.72}"/>` +
        `<text x="${b.x}" y="241.6" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="7.6" font-weight="800" letter-spacing=".4" fill="${me ? "#3b2600" : "#fff"}">${nm}</text></g>`;
      if (me || !a) continue;
      const hh = hash(a.name);
      s += tfpodFig({ gid: id, cls: "tfpod-o", x: b.x, y: BASE - b.h - 3, skin: SK[hh % 5], hair: HR[(hh >> 3) % 5], style: (hh >> 6) % 4, shirt: SH[(hh >> 9) % 5], shorts: "#2b2f45", cc: cc(a), medal: k });
    }
    s += labels +
      tfpodFig({ gid: id, id: `${id}-h`, x: PX + 36, y: Y, skin: "#edc6a3", hair: "#a7adb8", style: 0, shirt: "#26324f", pants: "#1f2740", shoe: "#0f1320", long: true, suit: true, medal: -1 }) +
      tfpodFig({ gid: id, id: `${id}-p`, x: -26, y: Y, skin: "#eab48c", hair: "#3a2416", style: 0, shirt: "#e23a3a", shorts: "#1d2240", cc: cc(you), medal: place - 1, hideMedal: true }) +
      `<g id="${id}-fly" style="display:none">${tfpodMedal(place - 1, true)}</g><circle id="${id}-fx" r="0" fill="url(#${id}-fl)"/>` +
      `<g id="${id}-spk" style="display:none">`;
    [[-27, -20], [25, -30], [-18, -50], [29, -6], [2, -62], [-33, 4]].forEach(([dx, dy], i) => {
      s += `<g transform="translate(${P.x + dx} ${BASE - P.h - 40 + dy}) scale(${(0.7 + (i % 3) * 0.25).toFixed(2)})"><path class="tfpod-sp" style="animation-delay:-${(i * 0.37).toFixed(2)}s" d="M0,-5L1.2,-1.2 5,0 1.2,1.2 0,5-1.2,1.2-5,0-1.2,-1.2Z" fill="#fff3a8"/></g>`;
    });
    s += `</g><g id="${id}-cf" style="display:none">`;
    const CF = ["#ff4d6d", "#ffd447", "#4dd4ff", "#7cf29a", "#b48cff", "#ff9f43", "#ffffff"];
    for (let i = 0; i < 46; i++) s += `<rect class="tfpod-cf" x="-1.6" y="-2.6" width="3.2" height="5.2" rx=".6" fill="${CF[i % CF.length]}"/>`;
    return s + `</g></svg><div class="tfpod-skip" role="button">Skip &rsaquo;</div><div class="tfpod-ban s${place}">${TFPOD_MC[place - 1][2]} MEDAL</div></div>`;
  }
  // drives the ceremony on requestAnimationFrame; returns stop(). Stops by itself when the card is gone.
  function tfpodPlay(root, place) {
    const id = root.id, $ = (q) => root.querySelector(q), D = Math.PI / 180;
    const P = TFPOD_B[place - 1], Y = TFPOD_Y, PX = P.x - 4, HX = PX + 36, TOPF = TFPOD_BASE - P.h - 3, END = 7.4, LAND = 5.18;
    const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), lin = (a, b, t) => cl((t - a) / (b - a)), L = (a, b, u) => a + (b - a) * u;
    const sm = (a, b, t) => { const u = lin(a, b, t); return u * u * (3 - 2 * u); };
    const parts = (g) => ({ g, x: +g.dataset.x, y: +g.dataset.y, shd: g.querySelector(".tfpod-shd"), sq: g.querySelector(".tfpod-sq"), up: g.querySelector(".tfpod-up"),
      al: g.querySelector(".tfpod-al"), ar: g.querySelector(".tfpod-ar"), ll: g.querySelector(".tfpod-ll"), lr: g.querySelector(".tfpod-lr"),
      fc: g.querySelector(".tfpod-fc"), m1: g.querySelector(".tfpod-m1"), m2: g.querySelector(".tfpod-m2"), md: g.querySelector(".tfpod-md") });
    const ME = parts($(`#${id}-p`)), HO = parts($(`#${id}-h`)), OT = [...root.querySelectorAll(".tfpod-o")].map(parts);
    const fly = $(`#${id}-fly`), fx = $(`#${id}-fx`), spk = $(`#${id}-spk`), cfG = $(`#${id}-cf`), yl = $(`#${id}-yl`);
    const skip = $(".tfpod-skip"), ban = $(".tfpod-ban");
    let sd = 99991;
    const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const cf = [...root.querySelectorAll(".tfpod-cf")].map((el) => ({ el, x: rnd() * 320, y: -12 - rnd() * 250, vy: 48 + rnd() * 46, a: 4 + rnd() * 9, f: 1.5 + rnd() * 3, w: 180 + rnd() * 380, p: rnd() * 6 }));
    const rot = (el, a, px, py) => el.setAttribute("transform", `rotate(${a.toFixed(1)} ${px} ${py})`);
    const pose = (F, x, y, p) => {
      F.g.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      const sy = p.sy || 1;
      F.sq.setAttribute("transform", `scale(${(1 + (1 - sy) * 0.6).toFixed(3)} ${sy.toFixed(3)})`);
      F.up.setAttribute("transform", `translate(0 ${(p.bob || 0).toFixed(2)})`);
      rot(F.al, p.al, -9.8, -42); rot(F.ar, p.ar, 9.8, -42); rot(F.ll, p.ll || 0, -3.4, -22); rot(F.lr, p.lr || 0, 3.4, -22);
      F.fc.setAttribute("transform", `translate(${(p.fdx || 0).toFixed(2)} 0)`);
      F.m1.setAttribute("opacity", p.open ? 0 : 1); F.m2.setAttribute("opacity", p.open ? 1 : 0);
      F.shd.setAttribute("fill-opacity", (0.32 * (p.shd == null ? 1 : p.shd)).toFixed(2));
    };
    const render = (t) => {
      // you: walk in, wait for the medal, turn, crouch, jump onto your step, celebrate
      let x = PX, y = Y, p = { al: 7, ar: -7, fdx: 2.4 };
      if (t < 2.55) {
        const u = lin(0.3, 2.55, t), ph = (t - 0.3) * 10, amp = (t < 0.3 ? 0 : 1) * (1 - sm(2.25, 2.55, t)), w = Math.sin(ph);
        x = L(-26, PX, 1 - Math.pow(1 - u, 1.5));
        Object.assign(p, { ll: w * 30 * amp, lr: -w * 30 * amp, al: 7 - w * 28 * amp, ar: -7 + w * 28 * amp, bob: -Math.abs(Math.cos(ph)) * 1.8 * amp });
      } else if (t >= LAND) {
        const k = t - LAND;
        y = TOPF - Math.abs(Math.sin(k * 6.5)) * 3 * Math.max(0.35, 1 - k / 2.5);
        p = { al: 152 + Math.sin(k * 9) * 14, ar: -152 + Math.sin(k * 9 + 0.7) * 14, open: true };
      } else if (t >= 5.0) {
        const u = sm(5.0, LAND, t);
        y = TOPF;
        p = { sy: 0.86 + 0.14 * u, ll: 22 * (1 - u), lr: -22 * (1 - u), al: L(140, 152, u), ar: L(-140, -152, u), open: true };
      } else if (t >= 4.5) {
        const u = lin(4.5, 5.0, t);
        y = L(Y, TOPF, 1 - (1 - u) * (1 - u)) - Math.sin(Math.PI * u) * 20;
        p = { sy: 1.06, ll: 24, lr: -24, al: 140, ar: -140, open: true, shd: 0.35 };
      } else if (t >= 4.3) {
        const c = sm(4.3, 4.5, t);
        p = { sy: 1 - 0.14 * c, al: 7 - 32 * c, ar: -7 + 32 * c, ll: 10 * c, lr: -10 * c, open: true };
      } else if (t >= 3.9) {
        const u = lin(3.9, 4.3, t), hop = Math.sin(Math.PI * u);
        y = Y - hop * 5;
        p = { al: 7 + hop * 45, ar: -7 - hop * 45, fdx: L(2.4, 0, sm(3.9, 4.15, t)), open: true };
      }
      pose(ME, x, y, p);
      ME.md.setAttribute("opacity", t >= 3.9 ? 1 : 0);
      // presenter: holds the medal up, places it over your head, claps and steps back
      let hx = HX + 14 * sm(4.4, 5.0, t), hal = -16, har = 16, hll = 0;
      if (t >= 2.5 && t < 4.2) hal = t < 2.95 ? L(-16, 115, sm(2.5, 2.9, t)) : t < 3.45 ? L(115, 150, sm(2.95, 3.45, t)) : t < 3.9 ? L(150, 118, sm(3.45, 3.9, t)) : L(118, -16, sm(3.9, 4.2, t));
      else if (t >= 4.2 && t < 6.2) { hal = -14 - 22 * Math.abs(Math.sin((t - 4.2) * 11)); har = -hal; }
      if (t > 4.4 && t < 5.0) hll = Math.sin((t - 4.4) * 16) * 20 * (1 - sm(4.85, 5.0, t));
      pose(HO, hx, Y, { al: hal, ar: har, ll: hll, lr: -hll, fdx: -2, bob: Math.sin(t * 2) * 0.4, open: t >= 4.2 && t < 6.2 });
      if (t >= 2.5 && t < 3.9) {
        let fX = hx - 9.8 - 16.4 * Math.sin(hal * D), fY = Y - 42 + 16.4 * Math.cos(hal * D) + 24;
        if (t >= 3.45) { fX = PX; fY = L(Y - 52, Y - 32.6, sm(3.45, 3.9, t)); }
        else if (t >= 2.95) { const a = sm(2.95, 3.45, t); fX = L(fX, PX, a); fY = L(fY, Y - 52, a) - Math.sin(Math.PI * a) * 8; }
        fly.style.display = "";
        fly.setAttribute("transform", `translate(${fX.toFixed(2)} ${fY.toFixed(2)}) rotate(${(Math.sin(t * 7) * 6).toFixed(1)})`);
      } else fly.style.display = "none";
      // flash when the medal lands on your neck and when you land on the step
      const f1 = lin(3.9, 4.4, t), f2 = lin(5.0, 5.5, t), fa = t >= 3.9 && t < 4.4 ? f1 : t >= 5.0 && t < 5.5 ? f2 : -1;
      if (fa >= 0) {
        fx.setAttribute("cx", PX); fx.setAttribute("cy", t < 5 ? Y - 33 : TOPF - 34);
        fx.setAttribute("r", (4 + 30 * fa).toFixed(1)); fx.setAttribute("opacity", (1 - fa).toFixed(2));
      } else fx.setAttribute("r", 0);
      // the other two: idle wave, look at you, cheer when you land
      OT.forEach((F, i) => {
        const k = t + i * 1.7, cheer = t >= LAND && t < 6.9;
        let al = 10, ar = -10;
        if (i === 0) ar = -128 + Math.sin(k * 5.5) * 22; else al = 128 + Math.sin(k * 5.5) * 22;
        if (cheer) { al = 150 + Math.sin(k * 8) * 12; ar = -150 + Math.sin(k * 8 + 0.8) * 12; }
        pose(F, F.x, F.y, { al, ar, open: cheer, fdx: t < LAND ? Math.max(-2.2, Math.min(2.2, (x - F.x) / 30)) : 0,
          bob: Math.sin(k * 2.4) * 0.7 - (cheer ? Math.abs(Math.sin(k * 6)) * 1.6 : 0) });
      });
      const on = t >= LAND;
      spk.style.display = on ? "" : "none";
      yl.setAttribute("opacity", on ? 1 : 0);
      skip.classList.toggle("off", on);
      ban.classList.toggle("on", t >= 5.3);
      if (t >= 5.1) {
        cfG.style.display = "";
        const k = t - 5.1;
        cf.forEach((c) => {
          let cy = c.y + c.vy * k;
          if (cy > 262) cy = ((cy + 30) % 292) - 30;
          c.el.setAttribute("transform", `translate(${(c.x + Math.sin(k * c.f + c.p) * c.a).toFixed(1)} ${cy.toFixed(1)}) rotate(${((k * c.w) % 360).toFixed(0)}) scale(1 ${Math.cos(k * c.f * 2 + c.p).toFixed(2)})`);
        });
      } else cfG.style.display = "none";
    };
    let raf = 0, dead = false, t0 = performance.now();
    const stop = () => { dead = true; cancelAnimationFrame(raf); };
    skip.onclick = (ev) => {
      ev.stopPropagation();
      if ((performance.now() - t0) / 1000 < LAND + 0.02) t0 = performance.now() - (LAND + 0.02) * 1000;
    };
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { render(END); return stop; }
    const frame = (now) => {
      if (dead) return;
      if (!root.isConnected) return stop();
      render((now - t0) / 1000);
      raf = requestAnimationFrame(frame);
    };
    render(0);
    raf = requestAnimationFrame(frame);
    return stop;
  }
  // tfpod:end
  function podiumStep(n, e, r, label, next) {
    if (!r || r.dns || !r.podium || !r.all || r.all.length < 3) return next();
    const place = Math.min(3, Math.max(1, r.place | 0 || 1));
    const word = place === 1 ? "gold" : place === 2 ? "silver" : "bronze";
    const id = "tfpod" + Date.now().toString(36);
    let stop = null;
    tfpodCss();
    card({ iconSrc: ICON, title: "Medal ceremony", skippable: true, skipText: `${label}: you step up for ${word}.`, lead: tfpodHtml(r.all, place, id) + `<div style="margin-top:4px">${label}: you step up for ${word}.</div>`, ok: () => { if (stop) stop(); next(); } });
    setTimeout(() => { const el = document.getElementById(id); if (el) stop = tfpodPlay(el, place); }, 0);
  }

  // ------------------------------------------------------------------ fame bridge: track fame also lifts the game's Fame and your social accounts
  function bridgeFame(n, big) {
    try {
      const f = Math.round(cl(n.fame));
      if (!state.art || f < 10) return;
      state.art.fameOn = true;
      if (!Number.isFinite(state.art.fame)) state.art.fame = 0;
      state.art.fame = Math.max(state.art.fame, Math.min(100, f));
      if (state.social && typeof socReach === "function") {
        let tot = 0;
        for (const k in state.social) {
          const sa = state.social[k];
          if (!sa || sa.banned || (typeof notSocial === "function" && notSocial(k)) || (typeof socEnded === "function" && socEnded(k))) continue;
          const add = socReach(k, f * f * ri(6, 24) * (big || 1));
          if (add > 0) { sa.subs = (Number.isFinite(sa.subs) ? sa.subs : 0) + add; tot += add; }
        }
        if (tot) sayIt(`My track career brought me ${tot.toLocaleString("en-US")} new followers.`);
      }
      render();
    } catch (e) { warn("fame", e); }
  }

  // ------------------------------------------------------------------ indoor, rounds, doping tests
  const indoorEvs = (n) => {
    const map = DATA().indMap || {}, g = gOf(n), seen = new Set(), out = [];
    n.events.map(EVT).filter((e) => e && availEv(n, e)).forEach((e) => {
      const x = EVT(map[e.id]);
      if (x && !seen.has(x.id) && (!x.only || x.only === g) && x.stages.includes(STAGE_L[n.stage] || "p")) { seen.add(x.id); out.push(x); }
    });
    return out;
  };
  const RND_OK = (e) => !["multi", "road"].includes(e.group) && !["10000", "XC"].includes(e.id);
  const TESTED = { ncaa: 0.15, ncaaInd: 0.1, nat: 0.2, natT1: 0.2, wc: 0.35, oly: 0.4, dl: 0.15, dlFinal: 0.2, wi: 0.25, cg: 0.15 };
  function dopeTest(n, key, label, frac, nx) {
    const d = n.dope;
    if (!d.using || n.stage === "hs" || (frac || 0) >= 0.85 || !TESTED[key] || !ch(TESTED[key])) return nx();
    const p = cl(0.3 + d.cycles * 0.07 + (key === "oly" || key === "wc" ? 0.1 : 0) - n.sk.men * 0.001, 0.15, 0.75);
    if (!ch(p)) return nx();
    dopePositive(n, label, nx);
  }
  function dopePositive(n, label, nx) {
    const d = n.dope;
    d.bans++; d.using = false;
    const yrs = d.bans >= 3 ? 99 : d.bans === 2 ? 4 : 2;
    const lost = n.medalLog.filter((x) => x.y === yr());
    lost.forEach((x) => { const m = n.medals[x.level]; if (!m) return; if (x.place === 1) m.g = Math.max(0, m.g - 1); else if (x.place === 2) m.s = Math.max(0, m.s - 1); else m.b = Math.max(0, m.b - 1); });
    n.medalLog = n.medalLog.filter((x) => x.y !== yr());
    const aw = n.awards.filter((a) => a.y === yr()).length;
    n.awards = n.awards.filter((a) => a.y !== yr());
    const m = n.medals, any = (x) => x.g + x.s + x.b > 0;
    if (!any(m.oly)) n.ach.olyMedal = false;
    if (!m.wc.g) n.ach.worldChamp = false;
    if (!m.nat.g) n.ach.natChamp = false;
    if (!m.ncaa.g) n.ach.ncaaChamp = false;
    n.fame = cl(n.fame - 35); n.hype = 0; n.trust = cl(n.trust - 30);
    stat("Happiness", -20);
    n.sponsors = [];
    const dropped = n.contract && ch(0.7);
    if (dropped) { n.contract = null; clearJob(); }
    n.ban = { until: yr() + yrs - 1, bans: d.bans };
    addHL(n, { type: "ban", text: `Banned ${yrs > 50 ? "for life" : "for " + yrs + " years"} for doping` });
    sayIt(`I tested positive at the ${label} and was banned ${yrs > 50 ? "for life" : "for " + yrs + " years"}.`);
    card({
      iconSrc: "emoji/1f6ab.png", title: "POSITIVE TEST",
      lead: `The sample from the ${label} comes back positive. ${yrs > 50 ? "Third offense: a lifetime ban." : `You are banned for ${yrs} years.`} ${lost.length || aw ? "This year's medals and awards are stripped. " : ""}Sponsors walk away${dropped ? " and your club cuts you" : ""}.`,
      rows: [["Ban", yrs > 50 ? "Life" : yrs + " years"], ["Medals stripped", String(lost.length)], ["Offense", String(d.bans)]],
      ok: () => { if (d.bans >= 3) { endCareer(n, "banned for life"); return; } nx(); },
    });
  }

  // medals, prize and awards for the smaller championships (World Indoors, Continental Games, Juniors, NCAA Indoor)
  function minorAfter(n, medalKey, prizeKey, label) {
    return (r) => {
      const rm = r[n.main];
      if (!rm || rm.dns) return;
      const nm = evName(rm.e, gOf(n));
      const pz = prizeFor(prizeKey, rm.place); if (pz) addMoney(pz);
      if (rm.place <= 3) {
        medalAdd(n, medalKey, rm.place);
        n.fame = cl(n.fame + (rm.place === 1 ? 6 : 3)); n.hype += 4;
        n.awards.push({ y: yr(), a: `${label} ${medalWord(rm.place)} · ${nm}`, k: prizeKey + rm.place });
        if (rm.win) { addHL(n, { type: "title", text: `${label} champion in the ${nm}` }); sayIt(`I won the ${label} in the ${nm}.`); }
      }
    };
  }
  function indoorSeason(n, steps, ij) {
    if (yr() < 1980 || !indoorEvs(n).length) return;
    const f = ij.frac, cal = calendar(yr());
    if (n.stage === "hs") {
      runMeet(n, "hsInd", `${yr()} · State Indoor`, steps, { indoor: true, frac: f, after: (r) => { const rm = r[n.main]; if (rm && !rm.dns && rm.win) { n.awards.push({ y: yr(), a: `State indoor champion · ${evName(rm.e, gOf(n))}`, k: "hsind" }); n.fame = cl(n.fame + 3); } } });
      return;
    }
    if (n.stage === "college") {
      runMeet(n, "colInd", `${yr()} · Indoor Conference`, steps, { indoor: true, frac: f });
      steps.push((next) => {
        if (f >= 0.6 || rankOf(perfS(n, mainEv(n)), "col") > 90) return next();
        const sub = [];
        runMeet(n, "ncaaInd", `${yr()} · NCAA Indoor`, sub, { indoor: true, frac: f, interactive: true, after: minorAfter(n, "ncaa", "ncaaInd", "NCAA Indoor") });
        chain([...sub, () => next()]);
      });
      return;
    }
    runMeet(n, "proInd", `${yr()} · Indoor Tour`, steps, { indoor: true, frac: f });
    if (cal.wi) steps.push((next) => {
      if (f >= 0.6 || rankOf(perfS(n, mainEv(n)), "pro") > 300) return next();
      const sub = [];
      runMeet(n, "wi", `${yr()} · World Indoor Championships`, sub, { indoor: true, frac: f, interactive: true, hard: true, icon: "emoji/1f3c6.png", after: minorAfter(n, "wi", "wi", "World Indoors") });
      chain([...sub, () => next()]);
    });
  }
  function juniorStep(n, steps, ij) {
    steps.push((next) => {
      if (!calendar(yr()).jr || state.age < 16 || state.age > 19 || ij.frac >= 0.6) return next();
      const e = mainEv(n);
      if (n.stage === "college" ? rankOf(perfS(n, e), "col") > 60 : !(n.stateWin || ovr(n) >= 58)) return next();
      const sub = [];
      runMeet(n, "jr", `${yr()} · World Junior Championships`, sub, { frac: ij.frac, interactive: true, hard: true, after: minorAfter(n, "jr", "jr", "World Juniors") });
      chain([...sub, () => next()]);
    });
  }

  // runs every event you have in one meet, the main one interactive when asked. Big meets have rounds (heats, semifinals) before the final.
  function runMeet(n, meetKey, label, steps, o) {
    o = o || {};
    const meet = MEETS[meetKey];
    const g = gOf(n);
    const evs = o.indoor ? indoorEvs(n) : n.events.map(EVT).filter((e) => e && availEv(n, e));
    if (!evs.length) return {};
    const mainId = o.indoor ? (DATA().indMap || {})[n.main] || null : n.main;
    const results = {};
    const roundsOf = (e) => {
      if (!meet.rounds || e.id !== mainId || !RND_OK(e) || (o.frac || 0) >= 0.6) return [];
      return e.group === "jump" || e.group === "throw" ? ["Qualification"] : meet.rounds.slice();
    };
    const doEvents = (done) => {
      const list = evs.slice();
      const one = () => {
        const e = list.shift();
        if (!e) return done();
        const interactive = o.interactive && e.id === mainId && (o.frac || 0) < 0.6;
        const names = roundsOf(e), info_ = [], fit0 = n.fit;
        const fin = (grade, pre) => {
          const r = resolve(n, e, meet, grade, o.frac, pre);
          r.e = e; r.meet = meet;
          if (info_.length) { r.rounds = info_; n.fit = cl(fit0 - 1); }
          results[e.id] = r;
          if (o.frac >= 0.85) { r.dns = true; }
          one();
        };
        const final = () => (interactive ? playMain(n, e, meet, label, fin, o.hard) : fin(null));
        const step = () => {
          const nm = names.shift();
          if (!nm) return final();
          const r = resolve(n, e, { ...meet, mean: meet.mean - 0.045, noRival: true }, null, o.frac);
          const adv = r.place <= 4;
          info_.push({ name: nm, place: r.place, mark: r.mark, adv });
          n.fit = cl(n.fit - 2);
          if (adv) return step();
          n.fit = cl(fit0 - 1);
          r.e = e; r.meet = meet; r.out = nm; r.rounds = info_; r.place = 8 + r.place; r.win = false; r.podium = false;
          results[e.id] = r;
          one();
        };
        step();
      };
      one();
    };
    steps.push((next) => doEvents(() => {
      const rows = [];
      let lead = "";
      evs.forEach((e) => {
        const r = results[e.id];
        if (!r) return;
        if (o.frac >= 0.85) { rows.push([evName(e, g), "DNS (injured)"]); return; }
        const isPb = recordPb(n, e, r.mark, label);
        if (e.id === mainId) {
          if (r.rounds) r.rounds.forEach((x) => rows.push([x.name, `${ord(x.place)} · ${fmtMark(e, x.mark)}${x.adv ? " · through" : " · out"}`]));
          if (r.out) lead = `You are knocked out in the ${r.out.toLowerCase()} of the ${evName(e, g)} (${ord(r.rounds[r.rounds.length - 1].place)} in your group).`;
          else {
            lead = `${ord(r.place)} in the ${evName(e, g)}${r.win ? " (win)" : ""}: ${fmtMark(e, r.mark)}${isPb ? ", a personal best" : ""}.`;
            r.all.slice(0, 5).forEach((a, i) => rows.push([`${i + 1}. ${a.you ? "YOU" : a.name} (${String(a.cc).toUpperCase()})`, fmtMark(e, a.mark)]));
            if (r.place > 5) rows.push([`${r.place}. YOU`, fmtMark(e, r.mark)]);
          }
        } else rows.push([`${evName(e, g)}: ${ord(r.place)}`, fmtMark(e, r.mark) + (isPb ? " PB" : "")]);
      });
      { const mr = mainId ? results[mainId] : null; if (mr && !mr.dns && !o.indoor) (n.res = n.res || []).push(mr.place); }
      if (o.indoor && mainId && results[mainId]) results[n.main] = results[mainId];
      if (o.after) o.after(results);
      const sub = [];
      evs.forEach((e) => { const r = results[e.id]; if (r && !r.dns) checkRecords(n, e, r.mark, label, sub); });
      const mainR = mainId ? results[mainId] : null, mainE = mainId ? EVT(mainId) : null;
      chain([(nx) => card({ iconSrc: o.icon || ICON, title: label, skippable: true, lead: o.frac >= 0.85 ? "You cannot compete this season because of injury." : lead, rows, ok: nx }), (nx) => podiumStep(n, mainE, mainR, label, nx), ...sub, (nx) => dopeTest(n, meetKey, label, o.frac, nx), () => next()]);
    }));
    return results;
  }

  // ------------------------------------------------------------------ high school
  function hsSeason(n, steps) {
    const ij = injuryRoll(n);
    const g = gOf(n);
    const e = mainEv(n);
    const res = {};
    indoorSeason(n, steps, ij);
    runMeet(n, "hsReg", `${yr()} · Regional meet`, steps, { frac: ij.frac, icon: ICON });
    runMeet(n, "hsState", `${yr()} · State Championships`, steps, { frac: ij.frac, interactive: true, hard: true, after: (r) => {
      const rm = r[n.main];
      if (!rm || rm.dns) return;
      if (rm.place <= 3) medalAdd(n, "hs", rm.place);
      if (rm.win) { n.awards.push({ y: yr(), a: `State champion · ${evName(e, g)}`, k: "state" }); n.fame = cl(n.fame + 8); n.hype += 8; stat("Happiness", 6); n.ach.hsTitle = true; addHL(n, { type: "title", text: `State champion in the ${evName(e, g)}` }); sayIt(`I won the state title in the ${evName(e, g)}.`); }
      else if (rm.place <= 3) n.awards.push({ y: yr(), a: `All-State · ${evName(e, g)}`, k: "allstate" });
      n.stateWin = rm.win;
    } });
    steps.push((next) => {
      if (n.stateWin || ovr(n) >= 58) {
        const pre = [];
        runMeet(n, "hsNat", `${yr()} · Prep Nationals`, pre, { frac: ij.frac, interactive: true, after: (r) => {
          const rm = r[n.main];
          if (!rm || rm.dns) return;
          if (rm.place <= 3) medalAdd(n, "hs", rm.place);
          if (rm.place <= 8) { n.awards.push({ y: yr(), a: `Prep All-American · ${evName(e, g)}`, k: "prepaa" }); n.hype += 10; }
          if (rm.win) { n.awards.push({ y: yr(), a: "National Prep Athlete of the Year", k: "prepaoy" }); n.fame = cl(n.fame + 10); n.hype += 12; }
        } });
        chain([...pre, () => next()]);
      } else next();
    });
    juniorStep(n, steps, ij);
    n.stateWin = false;
    n.fame = cl(n.fame + (ovr(n) - 38) / 10);
    n.hype += Math.max(0, (ovr(n) - 45) / 3);
    n.trust = cl(n.trust + ri(-3, 5));
    steps.push((next) => {
      const s = perfS(n, e);
      const r = rankOf(s, "hs");
      n.rank[e.id] = { r, lvl: "hs" };
      card({ iconSrc: ICON, title: `${yr()} · Season wrap`, skippable: true, lead: `You finish the season ranked ${ord(r)} nationally in the ${evName(e, g)} among high schoolers.`, rows: [["Season best", fmtMark(e, n.sb[e.id])], ["Personal best", n.pbs[e.id] ? fmtMark(e, n.pbs[e.id].mark) : "-"], ["Overall", String(ovr(n))]], ok: next });
    });
    injuryStep(n, ij, steps);
    eventsStep(n, steps, "hs");
    ensureRivals(n);
    if (state.age >= 17) steps.push((next) => { n.collegeYr = 1; collegeOffers(next); });
  }

  // ------------------------------------------------------------------ college
  function collegeSeason(n, steps) {
    const e = mainEv(n), g = gOf(n);
    if (n.skipSeason) {
      n.skipSeason = false;
      steps.push(info(`${yr()} · ${n.school}`, "Redshirt year. You train with the group, add strength and do not compete.", [["Eligibility", "Preserved"]], ICON));
      n.pot = Math.min(99, n.pot + 2);
      eventsStep(n, steps, "college");
      return;
    }
    const ij = injuryRoll(n);
    indoorSeason(n, steps, ij);
    runMeet(n, "colConf", `${yr()} · Conference Championships`, steps, { frac: ij.frac, interactive: true, after: (r) => { const rm = r[n.main]; if (rm && rm.win && !rm.dns) { n.awards.push({ y: yr(), a: `Conference champion · ${evName(e, g)}`, k: "conf" }); n.fame = cl(n.fame + 4); } } });
    steps.push((next) => {
      const s = perfS(n, e);
      const rk = rankOf(s, "col");
      if (ij.frac >= 0.85 || rk > 145) {
        n.ncaaIn = false;
        return card({ iconSrc: ICON, title: "NCAA qualification", lead: ij.frac >= 0.85 ? "You are hurt and cannot go to the NCAA Championships." : `You are ranked ${ord(rk)} nationally. Only the top 145 in the country qualify for the NCAA Championships.`, ok: next });
      }
      n.ncaaIn = true;
      const pre = [];
      runMeet(n, "ncaa", `${yr()} · NCAA Championships`, pre, { frac: ij.frac, interactive: true, hard: true, after: (r) => {
        const rm = r[n.main];
        if (!rm || rm.dns) return;
        if (rm.place <= 3) medalAdd(n, "ncaa", rm.place);
        if (rm.place <= 8) { n.awards.push({ y: yr(), a: `NCAA All-American · ${evName(e, g)}`, k: "aa" }); n.hype += 12; }
        if (rm.win) { n.awards.push({ y: yr(), a: `NCAA champion · ${evName(e, g)}`, k: "ncaa" }); n.ach.ncaaChamp = true; n.fame = cl(n.fame + 12); n.hype += 15; stat("Happiness", 8); addHL(n, { type: "title", text: `NCAA champion in the ${evName(e, g)}` }); sayIt(`I won the NCAA title in the ${evName(e, g)}.`); if (ch(0.5)) n.awards.push({ y: yr(), a: "Collegiate Athlete of the Year", k: "caoy" }); }
      } });
      pre.push(relayStep(n, "ncaa", `${yr()} NCAA Championships`, "ncaa", ij.frac));
      chain([...pre, () => next()]);
    });
    juniorStep(n, steps, ij);
    n.fame = cl(n.fame + (ovr(n) - 42) / 8);
    n.hype += Math.max(0, (ovr(n) - 50) / 3);
    injuryStep(n, ij, steps);
    eventsStep(n, steps, "college");
    ensureRivals(n);
    steps.push((next) => {
      const yrc = n.collegeYr;
      n.collegeYr++;
      const r = rankOf(perfS(n, e), "pro");
      n.rank[e.id] = { r, lvl: "pro" };
      const go = () => firstPro(n, next);
      if (yrc >= 4) return go();
      if (yrc >= 3 && r <= 500) return card({ iconSrc: ICON, title: "Turn pro?", lead: `You are ranked about ${ord(r)} in the world. A shoe company and a pro club want you now instead of a final year of college.`, rows: [["World rank (est.)", String(r)], ["Overall", String(ovr(n))]], choices: [["Turn pro", go], ["Finish college", next]] });
      next();
    });
  }

  // ------------------------------------------------------------------ pro season
  function proSeason(n, steps) {
    const e = mainEv(n), g = gOf(n);
    const cal = calendar(yr());
    n.proYears++;
    const ij = injuryRoll(n);
    // the world moves too
    DATA().events.forEach((x) => { if (ch(0.04)) { const w = wrOf(n, x); const d = x.kind === "time" ? 1 - (0.001 + rnd() * 0.002) : 1 + (0.001 + rnd() * 0.002); if (w.who !== "You") n.wr[x.id] = { mark: w.mark * d, who: "An elite rival", y: yr() }; } });
    indoorSeason(n, steps, ij);
    // Diamond League (or Grand Prix) and fees: auto sim, one summary card
    steps.push((next) => {
      const s0 = perfS(n, e);
      const rk0 = rankOf(s0, "pro");
      const dlIn = rk0 <= 300;
      const meet = dlIn ? MEETS.dl : MEETS.ct;
      const lines = [];
      let pts = 0, prize = 0;
      const recSteps = [];
      const nm = dlIn ? (cal.dl ? "Diamond League" : "Grand Prix") : "Continental Tour";
      const tally = (i, r) => {
        recordPb(n, e, r.mark, nm);
        pts += r.place <= 8 ? 9 - r.place : 0;
        prize += prizeFor("dl", r.place);
        if (r.win && dlIn) { n.medals.dl.g++; }
        lines.push([`Meet ${i + 1}`, `${ord(r.place)} · ${fmtMark(e, r.mark)}`]);
      };
      const finish = () => {
        const fee = dlIn ? Math.round(Math.max(0, n.fame - 30) * 600 * ifx() * 3 * (n.agent ? 1 - n.agent.cut : 1)) : 0;
        n.dlPoints = pts;
        if (prize + fee > 0) addMoney(prize + fee);
          card({ iconSrc: ICON, title: `${yr()} · ${nm}`, skippable: true, lead: ij.frac >= 0.85 ? `Injured: you cannot race the ${nm} this year.` : dlIn ? `Three meets on the circuit. You score ${pts} points.` : `You are not on the main circuit yet. Three Continental Tour meets for ${pts} points.`, rows: [...lines, ["Prize money", money(prize)], ["Appearance fees", money(fee)]], ok: () => chain([...recSteps, () => next()]) });
      };
      if (ij.frac >= 0.85) return finish();
      // meet 1 of the circuit you PLAY (same year as nationals and the big one); the other two are auto-simmed
      const sub = [];
      runMeet(n, dlIn ? "dl" : "ct", `${yr()} · ${nm} · Meet 1`, sub, { frac: ij.frac, interactive: true, hard: dlIn, icon: ICON, after: (r) => {
        const rm = r[n.main];
        if (rm && !rm.dns) tally(0, rm);
      } });
      chain([...sub, () => {
        for (let i = lines.length; i < 3; i++) {
          const r = resolve(n, e, meet, null, ij.frac);
          tally(i, r);
          checkRecords(n, e, r.mark, nm, recSteps);
        }
        finish();
      }]);
    });
    // National Championships / Olympic Trials
    const natLabel = cal.oly ? `${yr()} · Olympic Trials` : `${yr()} · National Championships`;
    const natRes = {};
    steps.push((next) => {
      const sub = [];
      runMeet(n, "nat", natLabel, sub, { frac: ij.frac, interactive: true, hard: true, icon: ICON, after: (r) => {
        Object.assign(natRes, r);
        const rm = r[n.main];
        if (!rm || rm.dns) return;
        const pz = prizeFor("nat", rm.place); if (pz) addMoney(pz);
        if (rm.place <= 3) medalAdd(n, "nat", rm.place);
        if (rm.win) { n.awards.push({ y: yr(), a: `${cal.oly ? "Olympic Trials" : "National"} champion · ${evName(e, g)}`, k: "natchamp" }); n.ach.natChamp = true; n.fame = cl(n.fame + 8); n.hype += 8; addHL(n, { type: "title", text: `National champion in the ${evName(e, g)}` }); sayIt(`I won the national title in the ${evName(e, g)}.`); }
      } });
      chain([...sub, () => next()]);
    });
    // Continental Games (Commonwealth / Pan-Am / Asian style, years between the Olympics and the Worlds)
    steps.push((next) => {
      if (!cal.cg || ij.frac >= 0.6 || rankOf(perfS(n, e), "pro") > 1200) return next();
      const sub = [];
      runMeet(n, "cg", `${yr()} · Continental Games`, sub, { frac: ij.frac, interactive: true, icon: "emoji/1f3c6.png", after: minorAfter(n, "cg", "cg", "Continental Games") });
      chain([...sub, () => next()]);
    });
    // national team selection and the big one
    steps.push((next) => {
      const big = cal.oly ? "oly" : cal.wc ? "wc" : null;
      if (!big) return next();
      const rm = natRes[n.main];
      const rkSel = rankOf(perfS(n, e), "pro");
      // top three at the trials / nationals go to the team (like the real thing), or a top world ranking / wildcard even if nationals went badly
      const sel = ij.frac < 0.6 && ((rm && rm.place <= 3) || rkSel <= 120 || (rm && rm.place <= 6 && rkSel <= 200));
      const label = big === "oly" ? `${yr()} Olympic Games` : `${yr()} World Championships`;
      if (!sel) {
        const pool = relayFor(n, big) && ij.frac < 0.6 && rankOf(perfS(n, e), "pro") <= 430 && ch(0.6);
        const lead = ij.frac >= 0.6 ? "Injury keeps you off the national team this year." : rm && rm.place <= 3 ? "You finish in the top three, but you do not have the qualifying standard." : "You miss the top three. The team goes without you.";
        if (pool) return card({ iconSrc: ICON, title: "Relay pool", lead: lead + " But the relay coach names you to the relay pool.", ok: () => { n.ach[big === "oly" ? "olympian" : "worldTeam"] = true; chain([relayStep(n, big, label, big, ij.frac), () => next()]); } });
        return card({ iconSrc: ICON, title: "National team", lead, ok: next });
      }
      n.ach[big === "oly" ? "olympian" : "worldTeam"] = true;
      card({ iconSrc: ICON, title: "National team selection", lead: `You are on the team for the ${label}. Heats, semifinals and the final are on three different days.`, ok: () => {
        const sub = [];
        runMeet(n, big, label, sub, { frac: ij.frac, interactive: true, hard: true, icon: "emoji/1f3c6.png", after: (r) => {
          const rr = r[n.main];
          if (!rr || rr.dns) return;
          const pz = prizeFor(big, rr.place); if (pz) addMoney(pz);
          if (rr.place <= 3) { medalAdd(n, big, rr.place); n.fame = cl(n.fame + (big === "oly" ? 20 : 14) - (rr.place - 1) * 3); n.hype += 10; n.sponsorBump = true; }
          if (rr.place <= 8 && big === "oly") n.fame = cl(n.fame + 4);
          if (big === "oly" && rr.place <= 3) { n.ach.olyMedal = true; addHL(n, { type: "medal", text: `Olympic ${medalWord(rr.place)} in the ${evName(e, g)}` }); sayIt(`I won Olympic ${medalWord(rr.place)} in the ${evName(e, g)}.`); n.awards.push({ y: yr(), a: `Olympic ${medalWord(rr.place)} · ${evName(e, g)}`, k: "oly" + rr.place }); }
          if (big === "wc" && rr.win) { n.ach.worldChamp = true; addHL(n, { type: "title", text: `World champion in the ${evName(e, g)}` }); sayIt(`I became world champion in the ${evName(e, g)}.`); n.awards.push({ y: yr(), a: `World champion · ${evName(e, g)}`, k: "wc1" }); }
          else if (big === "wc" && rr.place <= 3) n.awards.push({ y: yr(), a: `World Championships ${medalWord(rr.place)} · ${evName(e, g)}`, k: "wc" + rr.place });
        } });
        sub.push(relayStep(n, big, label, big, ij.frac));
        if (mixedRelay(n)) sub.push(relayStep(n, big, label, big, ij.frac, mixedRelay(n)));
        chain([...sub, () => next()]);
      } });
    });
    // Diamond League final
    steps.push((next) => {
      const cal2 = calendar(yr());
      if (!cal2.dl || (n.dlPoints || 0) < 14 || ij.frac >= 0.6) return next();
      const sub = [];
      runMeet(n, "dlFinal", `${yr()} · Diamond League Final`, sub, { frac: ij.frac, interactive: true, hard: true, after: (r) => {
        const rm = r[n.main];
        if (!rm || rm.dns) return;
        const pz = prizeFor("dlFinal", rm.place); if (pz) addMoney(pz);
        if (rm.win) { n.awards.push({ y: yr(), a: `Diamond League champion · ${evName(e, g)}`, k: "dlchamp" }); n.medals.dl.g++; n.fame = cl(n.fame + 8); }
      } });
      chain([...sub, () => next()]);
    });
    // season wrap: rankings, awards, money
    steps.push((next) => {
      const sc = perfS(n, e);
      const rk = rankOf(sc, "pro");
      n.rank[e.id] = { r: rk, lvl: "pro" };
      n.events.forEach((id) => { const x = EVT(id); if (id !== e.id) n.rank[id] = { r: rankOf(perfS(n, x), "pro"), lvl: "pro" }; });
      const aoy = (n.ach.worldChamp || n.ach.olyMedal) && rk <= 3 && ch(0.35) && n.awards.length && (n.awards[n.awards.length - 1].y === yr());
      if (aoy) { n.awards.push({ y: yr(), a: "World Athlete of the Year", k: "waoy" }); sayIt("I was named World Athlete of the Year."); n.fame = cl(n.fame + 8); }
      n.fame = cl(n.fame + (ovr(n) - 55) / 12 - (rk > 1000 ? 4 : rk > 500 ? 2.5 : rk > 250 ? 1 : 0));
      n.trust = cl(n.trust + ri(-3, 4));
      const rowsPb = [["Season best", n.sb[e.id] != null ? fmtMark(e, n.sb[e.id]) : "-"], ["Personal best", n.pbs[e.id] ? fmtMark(e, n.pbs[e.id].mark) : "-"], ["World rank", "#" + rk], ["World record", fmtMark(e, wrOf(n, e).mark)]];
      let pay = 0;
      n.sponsors.forEach((sp) => { pay += sp.pay; sp.yrs--; });
      n.sponsors = n.sponsors.filter((sp) => sp.yrs > 0);
      if (pay) addMoney(Math.round(pay * ifx()));
      const cfee = n.coach && n.coach.fee ? n.coach.fee : 0;
      if (cfee) addMoney(-cfee);
      if (n.contract) { n.contract.yrs--; }
      card({ iconSrc: ICON, title: `${yr()} · Season wrap`, skippable: true, lead: `You finish the year ranked #${rk} in the world in the ${evName(e, g)}.${aoy ? " You are named World Athlete of the Year." : ""}${pay ? ` Sponsors paid you ${money(pay * ifx())}.` : ""}${cfee ? ` Your coach cost ${money(cfee)}.` : ""}`, rows: rowsPb, ok: next });
    });
    injuryStep(n, ij, steps);
    steps.push((next) => contractStep(n, next));
    steps.push((next) => sponsorStep(n, next));
    eventsStep(n, steps, "pro");
    ensureRivals(n);
    steps.push((next) => rivalStep(n, next));
    steps.push((next) => {
      if (n.retired || !n.active) return;
      const [, p1] = DATA().peak[e.group] || [24, 30];
      const over = state.age - p1;
      if ((ovr(n) < 38 && state.age >= 26 && n.proYears >= 3) || (over >= 3 && ch(0.15 + 0.1 * (over - 3))) || state.age >= 46) return retireCard(n, true);
      next();
    });
  }

  // ------------------------------------------------------------------ relays (4x100 and 4x400)
  const EVX = (id) => EVT(id) || (DATA().relays || []).find((r) => r.id === id);
  const relayById = (id) => (DATA().relays || []).find((r) => r.id === id) || null;
  const relayFor = (n, key) => {
    const sp = n.events.includes("100") || n.events.includes("200"), lp = n.events.includes("400") || n.events.includes("400H");
    const mid = n.events.some((id) => id === "800" || id === "1500" || id === "1600");
    if (key === "ncaa" && ["800", "1500", "1600"].includes(n.main)) return relayById("4x800");
    if (n.main === "100" || n.main === "200") return relayById("4x100");
    if (n.main === "400" || n.main === "400H") return relayById("4x400");
    if (key === "ncaa" && mid && !sp && !lp) return relayById("4x800");
    return sp ? relayById("4x100") : lp ? relayById("4x400") : null;
  };
  // the 4x400 mixed relay (World Championships and Olympics since 2019) for 400m runners
  const mixedRelay = (n) => (yr() >= 2019 && (n.events.includes("400") || n.events.includes("400H")) ? relayById("4x400mx") : null);
  // you run a leg with three teammates from your country; the baton can drop, and the anchor leg is yours to play
  function relayStep(n, meetKey, label, medalKey, frac, rdef) {
    return (next) => {
      const r = rdef || relayFor(n, medalKey);
      if (!r || (frac || 0) >= 0.6) return next();
      const g = gOf(n), meet = MEETS[meetKey], t1 = DATA().tier1.includes(state.country);
      const leg = EVT(r.leg);
      const run = (grade) => {
        // your partners: at the NCAA they are your college teammates (a big program has a strong relay), as a pro they are your national team (power countries are deep)
        const mate = cl(medalKey === "ncaa" ? meet.mean + ((n.pres || 40) - 55) * 0.0025 + gauss() * 0.02 : meet.mean - (t1 ? 0.02 : 0.1) + gauss() * 0.02, 0.2, 0.98);
        const mine = (evScore(n, leg) + mate * 3) / 4 + ((grade == null ? 50 : grade) - 50) * 0.0004 + gauss() * 0.012;
        const drop = ch(cl(0.1 - n.sk.tec * 0.0008, 0.02, 0.1));
        const teams = [];
        for (let i = 0; i < 7; i++) teams.push({ cc: pick(CC()), s: cl(meet.mean + 0.02 + gauss() * meet.sd * 0.8, 0.2, 1.0), dq: ch(0.06) });
        const all = [...teams, { cc: state.country, s: mine, you: true, dq: drop }].map((a) => ({ ...a, mark: a.dq ? Infinity : markFromS(r, g, a.s + gauss() * 0.006) }));
        all.sort((a, b) => (a.dq ? 1 : 0) - (b.dq ? 1 : 0) || a.mark - b.mark);
        const place = all.findIndex((a) => a.you) + 1;
        const me = all[place - 1];
        const rows = all.slice(0, 5).map((a, i) => [`${i + 1}. ${a.you ? "YOUR TEAM" : "Team"} (${String(a.cc).toUpperCase()})`, a.dq ? "DQ" : fmtMark(r, a.mark)]);
        if (place > 5) rows.push([`${place}. YOUR TEAM`, me.dq ? "DQ" : fmtMark(r, me.mark)]);
        let lead;
        if (me.dq) lead = "The baton drops on the last exchange. Your team is disqualified.";
        else {
          recordPb(n, r, me.mark, label);
          lead = `${ord(place)} in the ${r.name}: ${fmtMark(r, me.mark)}.`;
          if (place <= 3) {
            medalAdd(n, medalKey, place);
            n.awards.push({ y: yr(), a: `${medalKey === "oly" ? "Olympic" : medalKey === "wc" ? "World Championships" : "NCAA"} ${medalWord(place)} · ${r.name}`, k: medalKey + "r" + place });
            n.fame = cl(n.fame + (medalKey === "oly" ? 8 : medalKey === "wc" ? 6 : 3));
            if (medalKey === "oly") n.ach.olyMedal = true;
            if (medalKey === "wc" && place === 1) n.ach.worldChamp = true;
            addHL(n, { type: "medal", text: `${medalWord(place)} medal in the ${r.name}` });
            sayIt(`I won ${medalWord(place)} with the ${r.name} team.`);
            const pz = Math.round(prizeFor(medalKey, place) * 0.5);
            if (pz) addMoney(pz);
          }
        }
        card({ iconSrc: "emoji/1f3c3.png", title: `${label} · ${r.name}`, lead, rows, ok: next });
      };
      card({
        iconSrc: ICON, title: `${r.name}`, lead: `Your country sends a relay team to the ${label}. You run a leg and the baton exchanges have to be perfect.`,
        choices: [["Run the anchor leg", () => MINI().play(DATA().miniBy[(EVT(r.leg) || {}).group] || "sprint", { ovr: ovr(n), title: `${r.name} anchor`, hard: true, reps: 1, ev: r.leg }, run)], ["Let the sim decide", () => run(null)]],
      });
    };
  }

  // ------------------------------------------------------------------ contract and sponsors
  function contractStep(n, next) {
    const e = mainEv(n);
    const rk = rankOf(perfS(n, e), "pro");
    if (!n.contract && n.stage === "pro") {
      // unattached: a club comes calling once your level is good enough
      if (rk <= 2000 && ch(0.7)) { const c = proContract(n); sayIt(`I signed with the ${c.club}.`); return note("Club offer", `The ${c.club} sign you for ${c.yrs} years at ${money(c.sal)} a year. You are no longer unattached.`, next); }
      return next();
    }
    if (!n.contract || n.contract.yrs > 0) { syncJob(n); return next(); }
    if (rk > 7000 && n.proYears >= 4) return card({ iconSrc: ICON, title: "No contract", lead: "Your club does not renew you. You can still race for prize money, but the paychecks stop.", ok: () => { n.contract = null; clearJob(); next(); } });
    const old = n.contract;
    const c = proContract(n);
    note("Contract", `${c.club} offer a new ${c.yrs}-year deal: ${money(c.sal)} a year.`, next);
  }
  function sponsorStep(n, next) {
    const e = mainEv(n);
    const rk = rankOf(perfS(n, e), "pro");
    // more years in track and big titles (conference, NCAA, Diamond League Final, nationals, worlds, Olympics) = more offers
    const BIG = { conf: 0.12, ncaa: 0.2, dlchamp: 0.25, natchamp: 0.15, wc1: 0.3, wc2: 0.15, wc3: 0.1, oly1: 0.35, oly2: 0.25, oly3: 0.2, state: 0.05 };
    const yrAw = (n.awards || []).filter((a) => a.y === yr());
    const titleBonus = Math.min(0.45, yrAw.reduce((s, a) => s + (BIG[a.k] || 0), 0));
    const tenure = Math.max((n.seasons || []).length, n.proYears || 0);
    const tenureBonus = Math.min(0.3, tenure * 0.03);
    const chance = Math.min(0.95, ((n.sponsorBump ? 0.9 : 0.55) + tenureBonus + titleBonus) * (n.agent ? 1 + (n.agent.level - 50) / 250 : 1));
    if (n.sponsors.length >= 3 || rk > 3500 || n.fame < 5 || !ch(chance)) { n.sponsorBump = false; return next(); }
    n.sponsorBump = false;
    const used = n.sponsors.map((s) => s.brand);
    const brand = pick(DATA().brands.filter((b) => !used.includes(b)));
    if (!brand) return next();
    // pay follows world rank first (a #800 athlete does not make millions); fame, years and titles only nudge it
    const rankBase = rk <= 3 ? 900000 : rk <= 10 ? 600000 : rk <= 35 ? 350000 : rk <= 100 ? 180000 : rk <= 300 ? 90000 : rk <= 800 ? 40000 : rk <= 1500 ? 22000 : 12000;
    const nudge = Math.min(0.3, tenure * 0.015 + titleBonus * 0.4);
    const pay = Math.round(rankBase * (0.85 + n.fame / 330) * (1 + nudge) * (n.agent ? (1 + (n.agent.level - 50) / 300) * (1 - n.agent.cut) : 1) / 1000) * 1000;
    const yrs = ri(2, 4);
    card({
      iconSrc: ICON, title: "Sponsorship offer",
      lead: `${brand} want to put your name on their kit: ${money(pay * ifx())} a year for ${yrs} years.`,
      rows: [["World rank", "#" + rk], ["Fame", Math.round(n.fame) + "%"]],
      choices: [["Sign", () => { n.sponsors.push({ brand, pay, yrs }); n.ach.sponsored = true; sayIt(`I signed a sponsorship with ${brand}.`); next(); }], ["Decline", next]],
    });
  }

  // ------------------------------------------------------------------ rivals
  function ensureRivals(n) {
    const e = mainEv(n);
    if (n.rivals.length >= 2 && n.rivals.every((r) => r.ev === e.id)) {
      // rivals grow along with you, but with their own luck
      n.rivals.forEach((r) => { r.s = cl(r.s + (evScore(n, e) - r.s) * 0.35 + gauss() * 0.012, 0.15, 1.0); });
      return;
    }
    n.rivals = [];
    for (let i = 0; i < 2; i++) n.rivals.push({ name: aiName(), cc: i ? pick(CC()) : state.country, ev: e.id, s: cl(evScore(n, e) + (rnd() - 0.4) * 0.06, 0.15, 1.0), h2h: [0, 0] });
  }
  function rivalStep(n, next) {
    const r = n.rivals[0];
    if (!r || !r.h2h || r.h2h[0] + r.h2h[1] < 3 || n.cool.rival > yr()) return next();
    n.cool.rival = yr() + 2;
    const lead = r.h2h[0] >= r.h2h[1] ? `You lead ${r.name} ${r.h2h[0]}-${r.h2h[1]} in their races. The press builds it as a rivalry.` : `${r.name} leads the head-to-head ${r.h2h[1]}-${r.h2h[0]}. The press says you cannot beat them when it matters.`;
    card({
      iconSrc: ICON, title: "The rivalry", lead,
      choices: [["Embrace it", () => { n.fame = cl(n.fame + 5); n.hype += 4; note("Rivalry", "The next meet sells out because of you two.", next); }], ["Keep it respectful", () => { addSk(n, "men", 1); n.trust = cl(n.trust + 2); note("Rivalry", "You shake hands after every race. People respect it.", next); }]],
    });
  }
  const addSk = (n, k, d) => { n.sk[k] = cl(Math.round((Number(n.sk[k]) || 35) + d), 15, 100); };

  // ------------------------------------------------------------------ events
  function fxApply(n, fx) {
    if (!fx) return;
    if (fx.s) Object.keys(fx.s).forEach((k) => addSk(n, k, fx.s[k]));
    if (fx.sk) SK.forEach(([k]) => { if (k !== "dura") addSk(n, k, fx.sk); });
    if (fx.pot) n.pot = cl(n.pot + fx.pot, 40, 99);
    if (fx.fame) n.fame = cl(n.fame + fx.fame);
    if (fx.trust) n.trust = cl(n.trust + fx.trust);
    if (fx.hype) n.hype = Math.max(0, n.hype + fx.hype);
    if (fx.hap) stat("Happiness", fx.hap);
    if (fx.hea) stat("Health", fx.hea);
    if (fx.money) addMoney(Math.round(fx.money * ifx()));
    if (fx.inj) n.inj = { name: "a bad injury", carry: fx.inj };
  }
  function runEvent(n, e, next) {
    const prob = (c) => (typeof c[1] === "function" ? c[1](n) : c[1]);
    card({
      iconSrc: ICON, title: e.t, lead: e.d(n), surprise: true,
      choices: e.c.map((c) => [c[0], () => {
        const p = prob(c);
        const win = p == null ? true : ch(p);
        if (window.FL_SND) try { FL_SND.result(win); } catch {}
        fxApply(n, win ? c[2] : c[3]);
        if (e.id) n.cool[e.id] = yr() + 2;
        const text = win ? c[4] : c[5] || "It did not go your way.";
        if (c[6] && win) { try { c[6](n, api); } catch (er) { warn("ev fn", er); } }
        syncJob(n);
        render();
        note(e.t, text, next);
      }]),
    });
  }
  function eventsStep(n, steps, stage) {
    const cnt = (ch(0.7) ? 1 : 0) + (ch(0.2) ? 1 : 0);
    for (let i = 0; i < cnt; i++) {
      const bag = evPool(n, stage).flatMap((e) => Array(e.w).fill(e));
      if (!bag.length) break;
      const e = pick(bag);
      steps.push((next) => runEvent(n, e, next));
    }
  }
  const INTERVIEWS = [
    { t: "Post-race interview", d: () => "A reporter sticks a microphone in your face right after a hard race.", c: [["Say something honest", 0.65, { fame: 4, hype: 2 }, { fame: 1, trust: -3 }, "It becomes the quote of the week.", "It is taken out of context."], ["Thank the team", null, { trust: 3 }, null, "Safe and classy."]] },
    { t: "Podcast", d: () => "A popular running podcast wants an hour of your time.", c: [["Do it", 0.7, { fame: 5, hype: 3 }, { fame: 1 }, "People share the clip.", "A joke lands wrong."], ["Skip it", null, { s: { men: 1 } }, null, "You rest instead."]] },
    { t: "Social media", d: () => "A fan thread says you are overrated.", c: [["Reply with your PB", null, { fame: 4 }, null, "The thread flips on its head."], ["Mute it", null, { s: { men: 1 }, hap: 1 }, null, "You stay out of it."]] },
  ];
  function openInterview() {
    const n = N();
    if (n.intLeft == null) n.intLeft = 2;
    if (n.intLeft <= 0) return note("No interviews left", "The media had enough of you for this year. Age up for more.");
    n.intLeft--;
    runEvent(n, pick(INTERVIEWS), () => openTrack());
  }

  // ------------------------------------------------------------------ ranks, legacy, retirement, Hall of Fame
  function legacy(n) {
    const m = n.medals;
    const a = (k) => n.awards.filter((x) => x.k === k).length;
    return Math.round(m.oly.g * 28 + (m.oly.s + m.oly.b) * 9 + m.wc.g * 14 + (m.wc.s + m.wc.b) * 5 + m.nat.g * 3 + m.ncaa.g * 3 + m.dl.g * 2 + m.wi.g * 4 + m.cg.g * 3 + m.jr.g * 2 + (n.wrCount || 0) * 20 + a("waoy") * 8 + a("natchamp") * 2 + (n.ach.ncaaChamp ? 3 : 0) + Math.min(10, n.proYears * 0.6));
  }
  function rankIdx(n) {
    const a = n.ach;
    let i = 0;
    if (a.college) i = 1;
    if (a.ncaaChamp) i = 2;
    if (a.pro) i = Math.max(i, 3);
    if (a.natChamp) i = Math.max(i, 4);
    if (a.worldChamp) i = Math.max(i, 5);
    if (a.olympian) i = Math.max(i, 6);
    if (a.olyMedal) i = Math.max(i, 7);
    if (a.wr) i = Math.max(i, 8);
    if (legacy(n) >= 100 && (a.wr || n.medals.oly.g >= 1 || n.medals.wc.g >= 2)) i = 9;
    return i;
  }
  const rankName = (n) => DATA().ranks[rankIdx(n)] || DATA().ranks[0];
  function endCareer(n, how) {
    n.retired = true; n.active = false;
    clearJob();
    n.legacy = { score: legacy(n), hof: false, how: how || "retired", y: yr(), hofYear: yr() + 5, voted: false };
  }
  function retireCard(n, forced) {
    const go = () => {
      endCareer(n, "retired");
      const pro = n.proYears;
      const e = mainEv(n);
      sayIt("I retired from track and field.");
      fireHook("onRetire", n);
      const m = n.medals;
      card({ iconSrc: ICON, title: "Retirement", lead: `You retire as a ${rankName(n)}. You are eligible for the Hall of Fame in five years.`, rows: [["Pro seasons", String(pro)], ["Olympic medals", `${m.oly.g}-${m.oly.s}-${m.oly.b}`], ["World medals", `${m.wc.g}-${m.wc.s}-${m.wc.b}`], ["National titles", String(m.nat.g)], ["World records", String(n.wrCount || 0)], ["Legacy score", String(n.legacy.score)]], ok: () => {} });
    };
    if (forced) return card({ iconSrc: ICON, title: "The end of the road", lead: "The times are not coming back. It is time to hang up the spikes.", ok: go });
    card({ iconSrc: ICON, title: "Retire?", lead: "You walk away from competition. You cannot come back.", choices: [["Retire", go], ["Keep competing", () => {}]] });
  }
  function hofCheck() {
    const n = state.track;
    if (!n || !n.retired || !n.legacy || n.legacy.voted || state.dead) return;
    if (yr() < (n.legacy.hofYear || 0)) return;
    n.legacy.voted = true;
    const sc = legacy(n);
    n.legacy.score = sc;
    const dirty = !!(n.dope && (n.dope.bans > 0 || (n.dope.cycles >= 3 && ch(0.35))));
    const hof = !dirty && sc >= 45 && ch(cl((sc - 35) / 60, 0, 0.97));
    n.legacy.hof = hof;
    if (hof) { n.fame = 100; bridgeFame(n, 1); stat("Happiness", 12); sayIt("I was inducted into the Track & Field Hall of Fame."); }
    card({ iconSrc: hof ? "emoji/1f3c6.png" : ICON, title: hof ? "Hall of Fame" : "Hall of Fame vote", lead: hof ? "The committee votes you in. A plaque, a ceremony and a standing ovation from the sport you gave everything to." : dirty ? "Old doping questions sink your candidacy. The committee passes." : "You fall short of the votes this time. Your name will come up again.", rows: [["Legacy score", String(sc)]], ok: () => {} });
  }

  // ------------------------------------------------------------------ screens
  const openScreen = (title, back) => {
    if (typeof screen === "undefined" || typeof sList === "undefined") return false;
    sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
    sBack.onclick = back;
    screen.classList.add("open");
    sList.scrollTop = 0;
    return true;
  };
  const row = (id, ic, t, s) => `<div class="row" data-n="${id}"><img src="${ic}" alt="" style="object-fit:contain"><div class="t"><b>${esc(t)}</b><span>${esc(s)}</span></div>${chev()}</div>`;
  const plain = (t, s) => `<div class="row"><div class="t"><b>${esc(t)}</b><span>${esc(s)}</span></div></div>`;
  const wire = (map) => sList.querySelectorAll("[data-n]").forEach((el) => { el.onclick = () => { snd("choice"); const f = map[el.dataset.n]; if (f) f(); }; });
  const stageName = (n) => (n.stage === "hs" ? "High school" : n.stage === "college" ? n.school || "College" : n.contract ? n.contract.club : "Professional");
  function openTrack() {
    const n = N();
    if (!n.active || n.retired) return openHub0();
    snd("choice");
    if (!openScreen("TRACK & FIELD", () => (typeof openSpecialCareers === "function" ? openSpecialCareers() : screen.classList.remove("open")))) return;
    const e = mainEv(n), g = gOf(n);
    const ri_ = rankIdx(n);
    const next = DATA().ranks[Math.min(9, ri_ + 1)];
    const rk = n.rank[e.id];
    let h = `<div class="sec">${esc(stageName(n))}</div><div class="row" style="flex-direction:column;align-items:stretch;height:auto;padding:10px 14px"><b>${esc(rankName(n))}</b><span style="opacity:.75">${esc(evName(e, g))} · overall ${ovr(n)} · fitness ${Math.round(n.fit)}% · fame ${Math.round(n.fame)}%${rk ? " · rank #" + rk.r : ""}</span><span style="opacity:.6;margin-top:4px">Next: ${esc(ri_ >= 9 ? "You are at the top" : next)}</span>${n.inj ? `<span style="color:#e07070;margin-top:4px">Rehabbing ${esc(n.inj.name)}</span>` : ""}</div>`;
    h += `<div class="sec">Work</div>`;
    h += row("train", "emoji/1f3cb-fe0f.png", "Training", n.trainLeft > 0 ? `${n.trainLeft} sessions left this year` : "No sessions left this year");
    h += row("coach", ICON, "Coach and team", n.coach ? `${n.coach.name} · ${STYLES[n.coach.style].n} · level ${n.coach.level}` : "No coach");
    h += row("events", ICON, "My events", n.events.map((id) => evName(EVT(id), g)).join(", "));
    h += row("skills", ICON, "Skills", `Overall ${ovr(n)}`);
    h += row("pbs", "emoji/1f4ca.png", "Personal bests", `${Object.keys(n.pbs).length} event${Object.keys(n.pbs).length === 1 ? "" : "s"} on record`);
    h += row("records", "emoji/1f3c6.png", "Records and rankings", "National and world records, your rank");
    h += row("interview", "emoji/1f3a4.png", "Interview", n.intLeft > 0 ? `Talk to the press · ${n.intLeft} left this year` : "No interviews left this year");
    h += row("rivals", "emoji/1f525.png", "Rivals", n.rivals.length ? n.rivals.map((r) => r.name).join(" · ") : "None yet");
    if (n.stage === "pro") h += row("money", "emoji/1f4b0.png", "Contract and sponsors", n.contract ? `${n.contract.club} · ${money(n.contract.sal)}/yr${n.sponsors.length ? " · " + n.sponsors.length + " sponsor(s)" : ""}` : "No contract");
    h += row("medals", "emoji/1f3c6.png", "Medals and awards", `Olympic ${medalStr(n.medals.oly)} · Worlds ${medalStr(n.medals.wc)}`);
    h += row("retire", "emoji/1f6aa.png", "Retire", "Hang up the spikes");
    sList.innerHTML = h;
    wire({ coach: openCoach, train: openTrain, events: openEvents, skills: openSkills, pbs: openPbs, records: openRecords, interview: openInterview, rivals: openRivals, money: openMoney, medals: openMedals, retire: () => retireCard(n, false) });
  }
  const medalStr = (m) => `${m.g}-${m.s}-${m.b}`;
  function openHub0() {
    const n = N();
    if (!openScreen("TRACK & FIELD", () => (typeof openSpecialCareers === "function" ? openSpecialCareers() : screen.classList.remove("open")))) return;
    let h = `<div class="sec">Track &amp; Field</div>`;
    if (n.retired && n.legacy) h += row("legacy", n.legacy.hof ? "emoji/1f3c6.png" : ICON, "Your last career", n.legacy.hof ? "Hall of Famer" : `Legacy score ${n.legacy.score}${n.legacy.voted ? "" : " · Hall of Fame vote in " + Math.max(0, (n.legacy.hofYear || 0) - yr()) + " years"}`);
    if (n.retired) {
      h += `<div class="sec">Second act</div>`;
      if (n.post) h += plain(POST[n.post.kind].t, `Since ${n.post.since}`) + row("quitpost", ICON, "Leave the job", "Walk away from it");
      else Object.keys(POST).forEach((k) => { const d = POST[k]; h += d.ok(n) ? row("post_" + k, ICON, d.n, `${d.d} · about ${money(d.pay(n) * ifx())}/yr`) : ""; });
    }
    h += row("start", ICON, "Start a track and field career", "High school, college, pro and the Olympics (age 14-30)");
    sList.innerHTML = h;
    const pmap = { quitpost: () => (typeof iosConfirm === "function" ? iosConfirm("Leave the job", "Are you sure you want to walk away from it?", () => { quitPost(n); openHub0(); }) : (quitPost(n), openHub0())) };
    Object.keys(POST).forEach((k) => (pmap["post_" + k] = () => startPost(k)));
    wire({ ...pmap, start: () => startCareer(), legacy: () => note("Track & Field", n.legacy.hof ? "You are in the Hall of Fame." : "A career worth remembering.") });
  }
  function openEvents() {
    const n = N(), g = gOf(n);
    if (!openScreen("MY EVENTS", () => openTrack())) return;
    const evs = DATA().events.filter((e) => availEv(n, e));
    let h = `<div class="sec">Up to three events · tap to change</div>`;
    h += evs.map((e) => row(e.id, ICON, evName(e, g) + (e.id === n.main ? " · MAIN" : n.events.includes(e.id) ? " · entered" : ""), `${n.pbs[e.id] ? "PB " + fmtMark(e, n.pbs[e.id].mark) : "Not yet run"} · fit ${Math.round(evScore(n, e) * 100)}${learn(n, e) ? " (still learning it)" : ""}`)).join("");
    sList.innerHTML = h;
    const map = {};
    evs.forEach((e) => (map[e.id] = () => {
      const on_ = n.events.includes(e.id);
      const ch_ = [];
      if (e.id !== n.main) ch_.push(["Make it my main event", () => { if (!n.events.includes(e.id)) { if (n.events.length >= 3) n.events = n.events.filter((x) => x !== n.main).slice(0, 2).concat([n.main]); n.events.push(e.id); } n.main = e.id; openEvents(); }]);
      if (!on_ && n.events.length < 3) ch_.push(["Add it to my events", () => { n.events.push(e.id); openEvents(); }]);
      if (on_ && e.id !== n.main) ch_.push(["Drop it", () => { n.events = n.events.filter((x) => x !== e.id); openEvents(); }]);
      ch_.push(["Cancel", () => openEvents()]);
      card({ iconSrc: ICON, title: evName(e, g), lead: `World record ${fmtMark(e, wrOf(n, e).mark)}. Your main event gets the big-race minigame.`, choices: ch_ });
    }));
    wire(map);
  }
  function openTrain() {
    const n = N();
    if (!openScreen("TRAINING", () => openTrack())) return;
    const e = mainEv(n);
    const mini = DATA().miniBy[e.group] || "sprint";
    let h = `<div class="sec">${n.trainLeft} sessions left</div>`;
    if (n.inj) h += `<div class="mm-foot" style="padding:8px 14px">You are rehabbing ${esc(n.inj.name)}, so training is lighter.</div>`;
    const treatCost = n.inj ? Math.round(localPrice(1500) * Math.max(1, Math.min(4, n.inj.carry || 1))) : 0;
    if (n.inj) h += row("treat", "emoji/1f3e5.png", `Treat ${n.inj.name}`, `Physio and doctors · ${money(treatCost)} · cuts the recovery by a season`);
    h += row("drill", ICON, MINI().names[mini][0], "Event drill: the grade gives skill points");
    const top = [...new Set([...Object.keys(e.w), ...SK.map(([k]) => k)])].filter((k) => k !== "dura").sort((a, b) => (e.w[b] || 0) - (e.w[a] || 0));
    h += top.map((k) => row(k, ICON, `Train ${SKN[k].toLowerCase()}`, `${n.sk[k]}`)).join("");
    h += row("dura", "emoji/1f9b4.png", "Durability work", `Durability ${n.sk.dura}`);
    h += row("rest", "emoji/1f4a4.png", "Rest and recovery", `Fitness ${Math.round(n.fit)}%`);
    if (n.stage !== "hs" && !n.ban) h += row("dope", "emoji/1f48a.png", n.dope.using ? "Stop the program" : "Performance enhancers", n.dope.using ? "You are on a program. Every big meet can test you." : "Faster gains and a better form, but a real chance of a ban");
    sList.innerHTML = h;
    const use = () => { if (n.trainLeft <= 0) { note("No sessions left", "You are done for this year. Age up for more.", () => openTrain()); return false; } n.trainLeft--; return true; };
    const map = {};
    map.drill = () => {
      if (!use()) return;
      const done = (g) => {
        const gain = g >= 85 ? ri(2, 3) : g >= 65 ? ri(1, 2) : g >= 40 ? (ch(0.6) ? 1 : 0) : ch(0.2) ? 1 : 0;
        top.slice(0, 2).forEach((k) => addSk(n, k, gain));
        n.fit = cl(n.fit + (n.inj ? 0 : ri(0, 2)));
        render();
        note("Drill", `Grade ${g}. ${gain ? `Your top skills improve (+${gain}).` : "Nothing sticks today."}`, () => openTrain());
      };
      MINI().play(mini, { ovr: ovr(n), ev: e.id }, done);
    };
    top.forEach((k) => (map[k] = () => { if (!use()) return; const before = n.sk[k]; addSk(n, k, ch(0.85) ? ri(1, 3) : 0); const got = n.sk[k] - before; n.fit = cl(n.fit + (n.inj ? 1 : ri(1, 3))); stat("Health", ri(0, 2)); render(); note("Training", `You put in the work on your ${SKN[k].toLowerCase()}${got ? ` (+${got})` : " (maxed out)"}.`, () => openTrain()); }));
    map.treat = () => {
      if (!n.inj) return openTrain();
      if ((Number(state.money) || 0) < treatCost) return note("Not enough money", `Treatment costs ${money(treatCost)}.`, () => openTrain());
      if (!use()) return;
      state.money = ((Number(state.money) || 0) - treatCost);
      n.inj.carry -= 1;
      const healed = n.inj.carry <= 0.01;
      const nm = n.inj.name;
      if (healed) n.inj = null;
      n.fit = cl(n.fit + 3);
      stat("Health", ri(2, 5));
      render();
      note("Treatment", healed ? `Your ${nm} is fully healed. You are cleared to compete.` : `The treatment on your ${nm} helps. You are closer to full recovery.`, () => openTrain());
    };
    map.dope = () => {
      if (n.dope.using) return card({ iconSrc: ICON, title: "Stop the program?", lead: "You come off it. The risk fades season by season.", choices: [["Stop", () => { n.dope.using = false; note("Clean", "You are off it. Your test risk starts to fall.", () => openTrain()); }], ["Keep going", () => openTrain()]] });
      card({ iconSrc: "emoji/1f48a.png", title: "Performance enhancers", lead: "A fixer offers you a program nobody can see. You will gain faster and race better. If a test catches you: a 2-year ban, your medals stripped, no sponsors. A second offense is 4 years, a third is for life.", choices: [["Start the program", () => { n.dope.using = true; sayIt("I started taking performance enhancers."); note("Done", "It starts. Do not get caught.", () => openTrain()); }], ["Walk away", () => openTrain()]] });
    };
    map.dura = () => { if (!use()) return; addSk(n, "dura", ch(0.7) ? ri(1, 2) : 0); n.fit = cl(n.fit + 1); render(); note("Durability work", "Core, mobility and strength work to hold up over a long season.", () => openTrain()); };
    map.rest = () => { if (!use()) return; n.fit = cl(n.fit + 14); note("Rest", "A full week of recovery.", () => openTrain()); };
    wire(map);
  }
  function openSkills() {
    const n = N();
    if (!openScreen("SKILLS", () => openTrack())) return;
    const e = mainEv(n);
    const rows = SK.filter(([k]) => e.w[k] > 0).map(([k, nm]) => `<div style="display:flex;align-items:center;gap:8px;margin:5px 0"><span style="width:116px">${nm}</span><div style="flex:1;height:8px;border-radius:4px;background:#2a2e38;overflow:hidden"><div style="height:100%;width:${n.sk[k]}%;background:${n.sk[k] >= 80 ? "#1fa34a" : n.sk[k] >= 60 ? "#e0a21b" : "#a33a3a"}"></div></div><b style="width:26px;text-align:right">${n.sk[k]}</b></div>`).join("");
    const b = bodyOf();
    sList.innerHTML = `<div class="sec">${esc(evName(e, gOf(n)))} · overall ${ovr(n)}</div><div class="row" style="flex-direction:column;align-items:stretch;height:auto;padding:10px 14px">${rows}</div>${b ? `<div class="mm-foot" style="padding:10px 14px">Body: ${b.h} cm, ${b.w} kg. Body effect on this event: ${bodyEdge(n, e) >= 0 ? "+" : ""}${bodyEdge(n, e)}.</div>` : ""}`;
  }
  function openPbs() {
    const n = N(), g = gOf(n);
    if (!openScreen("PERSONAL BESTS", () => openTrack())) return;
    const rows = n.events.concat(Object.keys(n.pbs).filter((id) => id.startsWith("4x"))).map((id) => { const e = EVX(id); const p = n.pbs[id]; return plain(evName(e, g), p ? `PB ${fmtMark(e, p.mark)} · ${p.y} · ${p.where}${n.sb[id] != null ? " · SB " + fmtMark(e, n.sb[id]) : ""}` : "No mark yet"); }).join("");
    const hist = n.history.slice().reverse().slice(0, 12).map((x) => plain(String(x.y), x.text)).join("");
    sList.innerHTML = `<div class="sec">Your events</div>${rows}${hist ? `<div class="sec">Career highlights</div>${hist}` : ""}`;
  }
  function openRecords() {
    const n = N(), g = gOf(n);
    if (!openScreen("RECORDS AND RANKINGS", () => openTrack())) return;
    const rows = n.events.map((id) => {
      const e = EVT(id), w = wrOf(n, e), r = nrOf(n, e), rk = n.rank[id];
      return `<div class="sec">${esc(evName(e, g))}</div>${plain("World record", `${fmtMark(e, w.mark)} · ${w.who}`)}${plain("National record (" + cName(state.country) + ")", `${fmtMark(e, r.mark)} · ${r.who}`)}${n.stage === "hs" && n.hsr[id] ? plain("High school record", `${fmtMark(e, n.hsr[id].mark)} · ${n.hsr[id].who}`) : ""}${plain("Your world rank", rk ? "#" + rk.r + (rk.lvl === "hs" ? " among high schoolers" : rk.lvl === "col" ? " among college" : "") : "Not ranked yet")}`;
    }).join("");
    const lg = LEGENDS[mainEv(n).group];
    sList.innerHTML = rows + (lg ? `<div class="sec">Legend to chase</div>${plain(lg[0], `${lg[1]} · ${lg[2]}`)}` : "");
  }
  function openRivals() {
    const n = N();
    if (!openScreen("RIVALS", () => openTrack())) return;
    sList.innerHTML = `<div class="sec">Rivals in your main event</div>` + (n.rivals.length ? n.rivals.map((r) => plain(`${r.name} (${String(r.cc).toUpperCase()})`, `Head to head: ${r.h2h ? r.h2h[0] : 0} wins, ${r.h2h ? r.h2h[1] : 0} losses · level ${Math.round(r.s * 100)}`)).join("") : `<div class="mm-foot" style="padding:12px 14px">No rivals yet. Race at the bigger meets.</div>`);
  }
  function openMoney() {
    const n = N();
    if (!openScreen("CONTRACT AND SPONSORS", () => openTrack())) return;
    const c = n.contract;
    sList.innerHTML = `<div class="sec">Pro contract</div>` + (c ? plain(c.club, `${money(c.sal)} a year · ${c.yrs} year${c.yrs === 1 ? "" : "s"} left`) : `<div class="mm-foot" style="padding:12px 14px">No contract.</div>`) + `<div class="sec">Sponsors</div>` + (n.sponsors.length ? n.sponsors.map((s) => plain(s.brand, `${money(s.pay * ifx())} a year · ${s.yrs} year${s.yrs === 1 ? "" : "s"} left`)).join("") : `<div class="mm-foot" style="padding:12px 14px">No sponsors yet. Win bigger races and they will call.</div>`);
  }
  function openMedals() {
    const n = N();
    if (!openScreen("MEDALS AND AWARDS", () => openTrack())) return;
    const m = n.medals;
    const line = (t, x) => plain(t, `${x.g} gold · ${x.s} silver · ${x.b} bronze`);
    const aw = n.awards.slice().reverse().map((a) => plain(a.a, String(a.y))).join("");
    sList.innerHTML = `<div class="sec">Medal table</div>${line("Olympic Games", m.oly)}${line("World Championships", m.wc)}${line("National Championships", m.nat)}${line("NCAA", m.ncaa)}${line("High school", m.hs)}${line("Diamond League wins", m.dl)}${line("World Indoors", m.wi)}${line("Continental Games", m.cg)}${line("World Juniors", m.jr)}<div class="sec">Awards</div>` + (aw || `<div class="mm-foot" style="padding:12px 14px">Nothing yet.</div>`);
  }

  // ------------------------------------------------------------------ coach and agent
  function openCoach() {
    const n = N();
    if (!openScreen("COACH AND TEAM", () => openTrack())) return;
    const c = n.coach, a = n.agent;
    let h = `<div class="sec">Coach</div>` + (c ? plain(c.name, `${STYLES[c.style].n} · level ${c.level} · trust ${Math.round(n.trust)}% · ${c.years} yr${c.fee ? " · " + money(c.fee) + "/yr" : ""}`) : plain("No coach", "You train alone"));
    h += row("session", ICON, "Private session", "Uses 1 training session. Your coach works your key skills");
    h += row("newcoach", ICON, "Look for a new coach", n.stage === "pro" ? "Costs more, trust starts over" : "Switch groups, trust starts over");
    if (n.stage === "pro") {
      h += `<div class="sec">Agent</div>` + (a ? plain(a.name, `level ${a.level} · takes ${Math.round(a.cut * 100)}% of sponsors and fees`) : plain("No agent", "Sponsors and fees come to you directly"));
      h += row("newagent", ICON, a ? "Change agent" : "Hire an agent", "A better agent brings bigger deals");
    }
    sList.innerHTML = h;
    const map = {};
    map.session = () => {
      if (!c) return note("Coach", "You have no coach.", () => openCoach());
      if (n.trainLeft <= 0) return note("No sessions left", "You are done for this year. Age up for more.", () => openCoach());
      n.trainLeft--;
      const gain = c.level >= 75 ? ri(1, 3) : ri(0, 2);
      STYLES[c.style].sk.slice(0, 2).forEach((k) => addSk(n, k, gain));
      n.trust = cl(n.trust + 3);
      render();
      note("Private session", `${c.name} works you hard on ${STYLES[c.style].sk.slice(0, 2).map((k) => SKN[k].toLowerCase()).join(" and ")}${gain ? ` (+${gain})` : ". Nothing sticks today"}.`, () => openCoach());
    };
    map.newcoach = () => {
      const pro = n.stage === "pro";
      const cands = [0, 1, 2].map(() => { const k = mkCoach(n, 45 + n.fame * 0.25 + n.hype * 0.15 + ri(-10, 22), pick(Object.keys(STYLES))); if (pro) { k.pro = true; k.fee = Math.round((k.level * 900 * ifx()) / 1000) * 1000; } return k; });
      card({ iconSrc: ICON, title: "Coaches", lead: "Your old coach will not forget it. Trust starts over.", choices: [...cands.map((k) => [`${k.name} · ${STYLES[k.style].n} · level ${k.level}${k.fee ? " · " + money(k.fee) + "/yr" : ""}`, () => { n.coach = k; n.trust = 40; sayIt(`I switched to a new coach, ${k.name}.`); openCoach(); }]), ["Cancel", () => openCoach()]] });
    };
    map.newagent = () => {
      const cands = [0, 1, 2].map(() => mkAgent(cl(Math.round(40 + n.fame * 0.3 + ri(-10, 25)), 30, 96)));
      card({ iconSrc: ICON, title: "Agents", lead: "Better agents take a bigger cut but bring more.", choices: [...cands.map((k) => [`${k.name} · level ${k.level} · ${Math.round(k.cut * 100)}%`, () => { n.agent = k; sayIt(`I signed with a new agent, ${k.name}.`); openCoach(); }]), ["Cancel", () => openCoach()]] });
    };
    wire(map);
  }

  // ------------------------------------------------------------------ life after the track
  const POST = {
    coach: { n: "Track coach", t: "Track Coach", e: "Youth track program", d: "Train the next generation of athletes", pay: (n) => 45000 + legacy(n) * 600, ok: () => true },
    tv: { n: "TV analyst", t: "Sports Analyst", e: "Athletics broadcast", d: "Call the big meets on TV", pay: (n) => 38000 + n.fame * 900 + legacy(n) * 400, ok: (n) => n.fame >= 35 || legacy(n) >= 20 },
    director: { n: "Meet director", t: "Meet Director", e: "International meet", d: "Run a Diamond League style meet", pay: (n) => 70000 + legacy(n) * 700, ok: (n) => legacy(n) >= 35 },
    agent: { n: "Athlete agent", t: "Sports Agent", e: "Own agency", d: "Sign and manage young athletes", pay: (n) => 60000 + legacy(n) * 900, ok: (n) => legacy(n) >= 15 },
  };
  function syncPost(n) {
    const d = POST[n.post.kind];
    state.job = { t: d.t, c: "Track & Field", emp: d.e, pay: Math.round(d.pay(n) * ifx()), icon: ICON, trackPost: true };
    render();
  }
  function quitPost(n) { n.post = null; if (state.job && state.job.trackPost) state.job = null; render(); }
  function startPost(kind) {
    const n = state.track, d = POST[kind];
    if (!n || !n.retired || !d || !d.ok(n)) return;
    if (state.job && !state.job.trackPost) return note("Track & Field", "You already have a job. Leave it first.");
    if (state.age > 66) return note("Track & Field", "You are too old to start a new job in the sport.");
    n.post = { kind, since: yr(), last: state.age, titles: 0 };
    syncPost(n);
    sayIt(`I became a ${d.t.toLowerCase()} after retiring from track and field.`);
    note("Second act", `You are now a ${d.t.toLowerCase()}. ${d.d}.`, () => openHub0());
  }
  function postYear() {
    const n = state.track;
    if (!n || !n.retired || !n.post || state.dead || n.post.last === state.age) return;
    n.post.last = state.age;
    if (!state.job || !state.job.trackPost) { n.post = null; return; }
    if (state.age >= 68) { quitPost(n); sayIt("I retired from my job in track and field."); return; }
    syncPost(n);
    const k = n.post.kind;
    if (k === "coach" && ch(0.15)) { n.post.titles++; n.fame = cl(n.fame + 3); addMoney(Math.round(8000 * ifx())); sayIt("An athlete I coach won a national title."); note("Your athlete wins", "A kid you coach wins a national title and thanks you on the podium. The club gives you a bonus.", null); }
    else if (k === "tv" && ch(0.12)) { n.fame = cl(n.fame + 4); sayIt("A clip of my commentary went viral."); note("Viral call", "Your call of a last-lap finish goes viral. The network gives you a raise.", null); }
    else if (k === "director" && ch(0.15)) { n.fame = cl(n.fame + 2); addMoney(Math.round(25000 * ifx())); sayIt("The meet I direct broke attendance records."); note("Sold out", "Your meet sells out and a world record falls on your track.", null); }
    else if (k === "agent" && ch(0.12)) { addMoney(Math.round(60000 * ifx())); sayIt("One of my clients signed a huge deal."); note("Big client", "One of your athletes signs a shoe deal and your cut is huge.", null); }
    bridgeFame(n, 0.3);
  }

  // ------------------------------------------------------------------ boot
  const api = { card, note, N, ovr: (n) => ovr(n || N()), ri, ch, cl, pick, stat, sayIt, addMoney, render, yr, money, snd, gauss, markFromS, sFromMark, perfS, fmtMark, better, evScore, evName, EVT, begin, calendar, rankOf, rankIdx, rankName, legacy, hofCheck, relayStep, relayFor, collegeOffers, firstPro, retireCard, retireNow: (n) => setTimeout(() => retireCard(n, false), 50), growth, injuryRoll, resolve, indoorEvs, dopePositive, bridgeFame, startPost, postYear, mkCoach, fixEvents, relayById, mixedRelay, STYLES, mkField, nrOf, wrOf, MEETS, availEv, bodyEdge, learn, coef };
  function boot() {
    if (typeof state === "undefined" || typeof jCard !== "function" || typeof notice !== "function" || typeof sList === "undefined" || typeof openSpecialCareers !== "function" || !document.getElementById("ageBtn") || !window.FL_TRACK_DATA || !window.FL_TRACK_MINI) return setTimeout(boot, 80);
    const orig = window.openSpecialCareers;
    window.openSpecialCareers = function () {
      const out = orig.apply(this, arguments);
      try {
        const pack = sList.querySelector('[data-pack="athlete"]');
        if (pack) {
          const prev = pack.classList.contains("dis") ? null : pack.onclick;
          pack.classList.remove("dis");
          if (!pack.querySelector(".chev") && !pack.querySelector("svg")) pack.insertAdjacentHTML("beforeend", chev());
          pack.onclick = function () {
            if (typeof prev !== "function") return openTrack();
            prev.apply(this, arguments);
            if (sList.querySelector('[data-n="track"]')) return;
            const n = N();
            sList.insertAdjacentHTML("beforeend", row("track", ICON, "Track & Field", on() ? `${rankName(n)} · ${evName(mainEv(n), gOf(n))}` : "Sprints, jumps, throws, distance: from high school to the Olympics"));
            const el = sList.querySelector('[data-n="track"]');
            el.onclick = () => (snd("choice"), openTrack());
          };
        }
      } catch (e) { warn("menu", e); }
      return out;
    };
    const origJob = window.openJobScreen;
    if (typeof origJob === "function") window.openJobScreen = function () { if (state.job && state.job.track) return openTrack(); return origJob.apply(this, arguments); };
    document.getElementById("ageBtn").addEventListener("click", () => setTimeout(() => { try { tick(); } catch (e) { warn("tick", e); } }, 600));
    console.log("[track] loaded");
  }
  window.FL_TRACK = { open: () => openTrack(), start: startCareer, state: () => N(), on, tick, ovr: () => ovr(N()), eventNow: (id) => { const e = (window.FL_TRACK_EV || []).find((x) => x.id === id); return e ? runEvent(N(), e, () => {}) : null; }, hooks, api, status: () => { const n = N(); return `${rankName(n)} · ${evName(mainEv(n), gOf(n))}`; } };
  boot();
})();
