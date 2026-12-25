/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.
*/
/* [mod] Cross Country Career (xc.js).
 * Occupation -> Special Careers -> Cross Country.
 * High school (14-17): JV / varsity, preseason camp, regular meets, invitationals (Bob Firman, Woodbridge, Great American XC Festival,
 * Brooks XC Championships, RunningLane Championships) by invitation with seeded entries, then District -> Regional -> State -> NXR -> NXN
 * with real team scoring (top 5 of 7 count, lowest total wins), individual + team qualification, medals and trophies. Captain vote.
 * Recruiting: letters, offers from D-I / D-II / D-III / NAIA / NJCAA with scholarship %, official visits, commitment, transfers.
 * College (18-21): meets, Conference, Regionals, Nationals, All-American (top 40). Pro (22+): pro club + sponsors, XC tour, USATF /
 * national champs, World Cross Country Championships (even years, nations + team scoring).
 * Times come from a fitness curve (endurance, speed, strength, recovery, tactics + coach, fatigue, injury) times terrain, weather and pacing.
 * State: state.xc (JSON only). Never blocks Age up. Texts in English (i18n lo hace freebuff).
 * API: FL_XC.open(), .start(), .state(), .tick(), .sim, .api */
(() => {
  "use strict";
  if (window.FL_XC) return;

  // ------------------------------------------------------------------ helpers
  const rnd = Math.random;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const ch = (p) => rnd() < p;
  const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) / 0.58;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const money = (n) => (typeof usd === "function" ? usd(Math.round(n)) : "$" + Math.round(n).toLocaleString("en-US"));
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const snd = (n) => { try { typeof play === "function" && play(n); } catch {} };
  const warn = (w, e) => console.warn("[xc] " + w, e);
  const sayIt = (s) => { try { typeof say === "function" && say(s); } catch {} };
  const render = () => { try { renderStats(); } catch {} };
  const stat = (k, d) => { if (state.stats && state.stats[k] != null) state.stats[k] = cl((Number(state.stats[k]) || 0) + d); };
  const addMoney = (v) => { state.money = ((Number(state.money) || 0) + v); render(); };
  const ord = (v) => v + (v % 100 >= 11 && v % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][v % 10] || "th");
  const note = (t, x, cb) => notice(t, x, cb || null, true);
  const ICON = "emoji/1f3c3.png";
  const skipOn = () => { try { return localStorage.getItem("fl_qol_skip") === "1"; } catch { return false; } };
  const plainTxt = (s) => String(s || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const card = (o) => {
    try {
      if (o && o.skippable && typeof o.ok === "function" && !o.choices && skipOn()) { sayIt(String(o.title) + ": " + plainTxt(o.skipText || o.lead)); return o.ok(); }
      jCard({ tag: "Cross Country", iconSrc: ICON, ...o });
    } catch (e) { warn("card", e); }
  };
  const fmtT = (s) => { s = Math.round(s); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  const gOf = () => (state.gender === "f" ? "w" : "m");
  const N = () => { if (!state.xc || typeof state.xc !== "object") state.xc = {}; return state.xc; };
  const on = () => !!(state.xc && state.xc.active && !state.xc.retired);
  const FIRST = ["Jalen", "Marcus", "Devin", "Caleb", "Mateo", "Hiro", "Tobias", "Andre", "Kofi", "Liam", "Noah", "Eli", "Amara", "Zoe", "Imani", "Sasha", "Nia", "Elena", "Mia", "Chloe", "Lina", "Ava", "Grace", "Maya"];
  const LAST = ["Walker", "Hayes", "Okafor", "Tanaka", "Silva", "Novak", "Barnes", "Foster", "Grant", "Pierce", "Rojas", "Kim", "Nguyen", "Brooks", "Reyes", "Hall", "Moore", "Ortiz", "Bell", "Cole"];
  const cName = (c) => (window.COUNTRIES && window.COUNTRIES[c] ? window.COUNTRIES[c][0] : String(c || "us").toUpperCase());
  const pName = () => pick(FIRST) + " " + pick(LAST);
  const HSP = ["Westlake", "Eastview", "Lakeside", "Mountain View", "Oak Ridge", "Central", "Northgate", "Riverside", "St. Anthony", "Cedar Park", "Summit", "Bishop Hall", "Lincoln", "Heritage", "Valley", "Franklin", "Redwood", "Foothill", "Canyon", "Brookfield"];
  const schoolName = () => pick(HSP) + " HS";

  // ------------------------------------------------------------------ data
  const DIST = { "3K": 3000, "2 Mile": 3219, "3 Mile": 4828, "5K": 5000, "6K": 6000, "8K": 8000, "10K": 10000 };
  const TERR = { "Flat, fast course": 0, "Rolling hills": 0.018, "Hilly, technical course": 0.035, "Muddy grass": 0.045, "Trails and roots": 0.03 };
  const WEA = { "Perfect conditions": 0, "Hot and humid": 0.03, "Cold and windy": 0.015, "Rain": 0.02, "Strong wind": 0.018 };
  const BLOCKS = {
    base: { t: "Base mileage", d: "High volume. Endurance and strength, tired legs.", g: { end: 5, str: 3, rec: 1, spd: 1, tac: 1 }, fat: 12 },
    speed: { t: "Speed and hills", d: "Strides, tempo runs and hill repeats.", g: { spd: 5, str: 4, end: 2, tac: 1, rec: 0 }, fat: 14 },
    bal: { t: "Balanced plan", d: "A little of everything.", g: { end: 3.5, spd: 3, str: 3, rec: 2, tac: 2 }, fat: 9 },
    rec: { t: "Smart recovery", d: "Sleep, mobility, drills and race tactics.", g: { rec: 5, tac: 5, end: 2, spd: 1.5, str: 1 }, fat: -10 },
  };
  const SK = { end: "Endurance", spd: "Speed", str: "Strength", rec: "Recovery", tac: "Tactics" };
  const HSC = [
    { k: "district", name: "District Championships", teams: 12, mu: 52, sd: 6, K: 4, M: 8, aa: "All-District", medalTo: 10, nxt: "Regional Championships" },
    { k: "regional", name: "Regional Championships", teams: 16, mu: 57, sd: 6, K: 5, M: 10, aa: "All-Region", medalTo: 12, nxt: "State Championships" },
    { k: "state", name: "State Championships", teams: 24, mu: 62, sd: 6, K: 3, M: 6, aa: "All-State", medalTo: 15, nxt: "Nike Cross Regionals (NXR)" },
    { k: "nxr", name: "Nike Cross Regionals (NXR)", teams: 22, mu: 71, sd: 5, K: 5, M: 5, aa: "NXR All-Region", medalTo: 15, nxt: "Nike Cross Nationals (NXN)" },
    { k: "nxn", name: "Nike Cross Nationals (NXN)", teams: 22, mu: 77, sd: 4, K: 0, M: 0, aa: "NXN All-American", medalTo: 25 },
  ];
  const INV = [
    { id: "firman", name: "Bob Firman Invitational", tier: 2, minTeam: 50, minInd: 58, teams: 20, mu: 56, note: "A big early-season meet that draws strong programs." },
    { id: "woodbridge", name: "Woodbridge Classic", tier: 3, minTeam: 58, minInd: 66, teams: 24, mu: 63, note: "One of the most prestigious invitationals in the country." },
    { id: "gaxc", name: "Great American XC Festival", tier: 3, minTeam: 60, minInd: 68, teams: 24, mu: 64, note: "Seeded races with teams from across the country." },
    { id: "brooks", name: "Brooks XC Championships", tier: 4, minTeam: 68, minInd: 76, teams: 20, mu: 71, note: "Elite seeded heats. You race the best in the nation." },
    { id: "runninglane", name: "RunningLane Championships", tier: 4, minTeam: 70, minInd: 78, teams: 20, mu: 72, note: "Top-ranked teams only, by invitation." },
  ];
  const LV = {
    D1: { name: "NCAA Division I", short: "D-I", mu: 74, nat: "NCAA Division I Championships", reg: "NCAA Regionals", dist: { m: "10K", w: "6K" }, tuition: 36000, aid: 1, cap: 100, gap: 8 },
    D2: { name: "NCAA Division II", short: "D-II", mu: 66, nat: "NCAA Division II Championships", reg: "NCAA Regionals", dist: { m: "10K", w: "6K" }, tuition: 24000, aid: 1, cap: 70, gap: 10 },
    D3: { name: "NCAA Division III", short: "D-III", mu: 60, nat: "NCAA Division III Championships", reg: "NCAA Regionals", dist: { m: "8K", w: "6K" }, tuition: 52000, aid: 0, cap: 0, gap: 12 },
    NAIA: { name: "NAIA", short: "NAIA", mu: 62, nat: "NAIA Championships", reg: "NAIA Qualifier", dist: { m: "8K", w: "5K" }, tuition: 28000, aid: 1, cap: 70, gap: 12 },
    NJCAA: { name: "NJCAA", short: "NJCAA", mu: 55, nat: "NJCAA Championships", reg: "NJCAA Regional", dist: { m: "8K", w: "5K" }, tuition: 5000, aid: 1, cap: 100, gap: 22 },
  };
  const SCH = {
    D1: [["Oregon", 80, 85], ["Stanford", 79, 80], ["BYU", 80, 82], ["Northern Arizona", 79, 84], ["Colorado", 78, 80], ["NC State", 78, 78], ["Notre Dame", 76, 78], ["Wisconsin", 75, 76], ["Iowa State", 75, 74], ["Washington", 74, 76], ["Arkansas", 74, 78], ["Virginia", 73, 74], ["Oklahoma State", 73, 74], ["Syracuse", 72, 70], ["Michigan", 71, 72], ["Georgetown", 70, 70], ["Penn State", 70, 68], ["Princeton", 69, 72], ["Florida State", 69, 66], ["Furman", 66, 70]],
    D2: [["Adams State", 70, 76], ["Western Colorado", 68, 70], ["Grand Valley State", 67, 68], ["Colorado Mines", 66, 66], ["Chico State", 64, 62], ["Alaska Anchorage", 63, 64], ["Western Washington", 63, 64], ["Saint Leo", 60, 60], ["Southern Indiana", 58, 56]],
    D3: [["Pomona-Pitzer", 68, 72], ["Washington University", 64, 66], ["Williams", 64, 66], ["Middlebury", 63, 66], ["Johns Hopkins", 62, 64], ["Calvin", 62, 64], ["Wartburg", 60, 62], ["Carleton", 60, 64], ["MIT", 58, 60], ["Hope", 56, 56]],
    NAIA: [["Lee University", 64, 66], ["Lindsey Wilson", 62, 62], ["Taylor University", 60, 60], ["Southern Oregon", 60, 60], ["Embry-Riddle Prescott", 57, 58], ["Corban University", 58, 58], ["Grand View", 56, 56], ["Saint Francis (Ind.)", 56, 54]],
    NJCAA: [["Iowa Central CC", 58, 62], ["Western Texas College", 57, 60], ["Butler CC", 55, 56], ["Garden City CC", 54, 56], ["Barton CC", 52, 52], ["Johnson County CC", 50, 52], ["Mesa CC", 50, 50]],
  };
  const COL_MEETS = {
    D1: ["Pre-Nationals", "Roy Griak Invitational", "Joe Piane Notre Dame Invitational", "Panorama Farms Invitational", "Sundodger Invitational", "Cowboy Jamboree"],
    other: ["Season-Opening Invitational", "Regional Classic", "Conference Preview", "Mid-Season Open", "Big Invitational"],
  };
  const PROT = [["Bowerman Track Club", 92, 450000, 90], ["Brooks Beasts Track Club", 88, 300000, 86], ["HOKA NAZ Elite", 84, 220000, 88], ["On Athletics Club", 82, 180000, 84], ["New Balance Boston", 78, 120000, 80], ["Tinman Elite", 74, 70000, 78], ["Run Elite", 70, 45000, 70], ["Local pro running club", 60, 20000, 60]];
  const BRANDS = ["Nike", "Adidas", "Puma", "Brooks", "HOKA", "New Balance", "On", "Saucony", "ASICS"];
  const NATIONS = [["Kenya", 96], ["Ethiopia", 96], ["Uganda", 92], ["Eritrea", 88], ["Burundi", 84], ["Tanzania", 84], ["Morocco", 86], ["Great Britain", 84], ["Spain", 84], ["Belgium", 84], ["Norway", 84], ["France", 83], ["Italy", 83], ["Portugal", 83], ["Japan", 82], ["Australia", 82], ["Canada", 82], ["Germany", 81], ["Netherlands", 81], ["Turkey", 81], ["Ireland", 81]];
  const INJ = [["Shin splints", 8], ["Stress reaction", 14], ["IT band flare-up", 7], ["Ankle sprain", 6], ["Stomach bug", 5], ["Achilles tendinitis", 10]];

  // ------------------------------------------------------------------ fitness and race model
  function fit(n, extra) {
    const s = n.sk;
    let f = 0.38 * s.end + 0.22 * s.spd + 0.16 * s.str + 0.12 * s.rec + 0.12 * s.tac;
    f += ((n.coachQ || 50) - 50) * 0.05;
    if (n.fat > 45) f -= (n.fat - 45) * 0.12;
    if (n.inj) f -= n.inj.pen * (n.hidePain ? 0.3 : 1);
    return f + (extra || 0);
  }
  const t5 = (f, g) => (1400 - 5.6 * f) * (g === "w" ? 1.14 : 1);
  const raceT = (f, dist, g) => t5(f, g) * Math.pow(DIST[dist] / 5000, 1.06);
  const mkEnv = () => ({ t: pick(Object.keys(TERR)), w: ch(0.5) ? "Perfect conditions" : pick(Object.keys(WEA)) });
  function envMult(e, s, mine) {
    const kt = TERR[e.t], kw = WEA[e.w];
    if (!mine) return 1 + (kt + kw) * 0.7;
    return 1 + kt * (1.4 - s.str / 100) + kw * (1.4 - (e.w === "Hot and humid" ? s.rec : s.str) / 100);
  }
  function paceMult(p, s) {
    const tac = -((s.tac - 50) / 100) * 0.006;
    if (p === "fast") return 1 + tac + (s.end >= 60 ? -0.004 : 0.009) + gauss() * 0.02;
    if (p === "kick") return 1 + tac + (s.spd >= 60 ? -0.003 : 0.003) + gauss() * 0.01;
    return 1 + tac + gauss() * 0.008;
  }
  const roster = (n) => { const a = n.mates.map((f) => ({ f, me: false })); a.push({ f: fit(n), me: true }); return a.sort((x, y) => y.f - x.f); };
  const rankInTeam = (n) => roster(n).findIndex((x) => x.me) + 1;
  const isVarsity = (n) => rankInTeam(n) <= 7;
  const teamStr = (n) => { const r = roster(n).slice(0, 5); return r.reduce((a, x) => a + x.f, 0) / r.length; };
  function rankFrom(f, stage) {
    if (stage === "pro") return Math.max(1, Math.round(Math.pow(Math.max(0, 104 - f) / 5, 3.1) * 2));
    const r = Math.max(1, Math.round(Math.pow(Math.max(0, 100 - f) / 6, 3.2) * 3));
    return stage === "college" ? Math.max(1, Math.round(r / 5)) : r;
  }

  // c: { dist, teams, per, mu, mus, sd, labels, mode: team|solo, squad, score, pace, env, field }
  function sim(c) {
    const n = N(), g = gOf(), s = n.sk, per = c.per || 7, scoreN = c.score || 5, R = [];
    const env = c.env || mkEnv();
    const D = DIST[c.dist] || 5000;
    for (let t = 0; t < c.teams; t++) {
      const mu = (c.mus ? c.mus[t] : c.mu) + gauss() * (c.sd == null ? 6 : c.sd);
      const tn = c.labels ? c.labels[t] : schoolName();
      for (let i = 0; i < per; i++) R.push({ t, tn, f: mu + ((per - 1) / 2 - i) * 2.6 + gauss() * 3.5, me: false });
    }
    const dF = (5000 - D) / 5000, myT = c.teams;
    const myF = fit(n) + (s.spd - s.end) * 0.06 * dF;
    let me = null;
    if (c.mode === "team") {
      const sq = c.squad || roster(n).slice(0, per);
      sq.forEach((x) => { const r = { t: myT, tn: n.teamName || n.school || "My team", f: x.me ? myF : x.f + gauss() * 2.5, me: !!x.me }; R.push(r); if (x.me) me = r; });
    }
    if (!me) { me = { t: -1, tn: n.teamName || n.school || "Me", f: myF, me: true }; R.push(me); }
    const seedOrder = R.slice().sort((a, b) => b.f - a.f);
    R.forEach((r) => { r.seed = seedOrder.indexOf(r) + 1; });
    for (const r of R) {
      const base = raceT(r.f, c.dist, g);
      r.time = r.me ? base * envMult(env, s, true) * paceMult(c.pace || "even", s) * (1 + gauss() * 0.006) : base * envMult(env, null, false) * (1 + gauss() * 0.012);
    }
    R.sort((a, b) => a.time - b.time);
    R.forEach((r, i) => { r.place = i + 1; });
    let teamsRes = null, teamPlace = 0, teamScore = 0;
    if (c.mode === "team") {
      const by = {};
      R.forEach((r) => { if (r.t >= 0) (by[r.t] = by[r.t] || []).push(r); });
      teamsRes = Object.keys(by).map((k) => { const a = by[k]; return { t: +k, tn: a[0].tn, score: a.slice(0, scoreN).reduce((x, r) => x + r.place, 0), sixth: a[scoreN] ? a[scoreN].place : 999 }; }).filter((x) => by[x.t].length >= scoreN);
      teamsRes.sort((a, b) => a.score - b.score || a.sixth - b.sixth);
      teamPlace = teamsRes.findIndex((x) => x.t === myT) + 1;
      teamScore = teamPlace ? teamsRes[teamPlace - 1].score : 0;
    }
    for (let i = 0; i < 3 && i < R.length; i++) R[i].nm = R[i].me ? "you" : pName();
    return { R, me, myT, place: me.place, size: R.length, time: me.time, seed: me.seed, win: R[0], teamsRes, teamPlace, teamScore, env, dist: c.dist, team: c.mode === "team", pace: c.pace || "even" };
  }
  function qual(res, K, M) {
    if (!res.teamsRes) return res.place <= M ? "individual" : null;
    const tq = res.teamsRes.slice(0, K).map((x) => x.t);
    if (tq.includes(res.myT) && res.me.t === res.myT) return "team";
    const non = res.R.filter((r) => !tq.includes(r.t));
    return non.indexOf(res.me) >= 0 && non.indexOf(res.me) < M ? "individual" : null;
  }

  // ------------------------------------------------------------------ progress
  const coachMult = (n) => 0.85 + (n.coachQ || 50) / 300;
  const ageMult = (n) => (n.stage === "hs" ? 1 : n.stage === "college" ? 0.5 : state.age <= 27 ? 0.3 : state.age <= 31 ? 0.1 : -0.4);
  function grow(n, k, v) {
    const before = n.sk[k];
    const d = v >= 0 ? v * 3.1 * n.talent * coachMult(n) * ageMult(n) * (1 - before / 120) * (0.8 + rnd() * 0.4) : v;
    n.sk[k] = cl(before + d, 5, 100);
    return n.sk[k] - before;
  }
  function applyBlock(n, key, scale) {
    const b = BLOCKS[key], out = [];
    for (const k of Object.keys(b.g)) { const d = grow(n, k, b.g[k] * (scale || 1)); if (Math.abs(d) >= 0.5) out.push(SK[k] + " " + (d > 0 ? "+" : "") + d.toFixed(1)); }
    n.fat = cl(n.fat + b.fat * (scale || 1), 0, 100);
    return out;
  }
  function natural(n) {
    if (n.stage === "hs") { grow(n, "tac", 1.5); grow(n, "rec", 1); }
    else if (n.stage === "pro" && state.age >= 32) { n.sk.end = cl(n.sk.end - 1.4); n.sk.spd = cl(n.sk.spd - 1.8); n.sk.rec = cl(n.sk.rec - 1.2); }
    n.fat = Math.max(0, n.fat - 20 - n.sk.rec / 4);
  }
  function advanceMates(n) {
    n.mates = n.mates.map((f) => f + (n.stage === "college" ? ri(2, 4) : ri(2, 5)) + gauss() * 1.5 + (n.captain ? 1 : 0));
    n.mates.sort((a, b) => b - a);
    const base = n.stage === "college" ? n.schoolMu : teamBase(n);
    const out = n.stage === "pro" ? 0 : 2;
    for (let i = 0; i < out; i++) { n.mates.splice(ri(0, 3), 1); n.mates.push(base - 6 + gauss() * 4); }
    n.mates.sort((a, b) => b - a);
  }
  const teamBase = (n) => n.teamQ || 50;
  const mkMates = (mu, cnt) => Array.from({ length: cnt || 13 }, () => mu + gauss() * 7).sort((a, b) => b - a);

  // ------------------------------------------------------------------ results
  function record(n, dist, time, name) {
    n.races = (n.races || 0) + 1;
    let pr = false;
    const p = n.pbs[dist];
    if (!p || time < p.t) { n.pbs[dist] = { t: time, at: name, age: state.age }; pr = !!p; if (!p) pr = false; }
    if (!n.sb[dist] || time < n.sb[dist]) n.sb[dist] = time;
    return pr;
  }
  function medal(n, place) { if (place === 1) n.medals.g++; else if (place === 2) n.medals.s++; else if (place === 3) n.medals.b++; }
  function logRes(n, name, res, extra) {
    n.results.unshift({ age: state.age, name, dist: res.dist, place: res.place, size: res.size, time: Math.round(res.time), tp: res.teamPlace || 0, x: extra || "" });
    if (n.results.length > 40) n.results.length = 40;
    if (res.place === 1) n.wins = (n.wins || 0) + 1;
  }
  function showRace(def, res, extra, next) {
    const n = N();
    const hadPb = n.pbs[res.dist];
    const pr = record(n, res.dist, res.time, def.name);
    const better = hadPb && res.time < hadPb.t;
    logRes(n, def.name, res, extra.tag);
    let l = `<b>${esc(def.name)}</b> · ${esc(res.dist)}<br>${esc(res.env.t)} · ${esc(res.env.w)}<br>`;
    if (def.seeded) l += `Seeded <b>#${res.seed}</b> of ${res.size}<br>`;
    l += `Time <b>${fmtT(res.time)}</b> · <b>${ord(res.place)}</b> of ${res.size}${better ? " · <b>NEW PR</b>" : !hadPb ? " · first time at this distance (PR)" : ""}<br>`;
    if (res.team && res.teamPlace) l += `Team: <b>${ord(res.teamPlace)}</b> (${res.teamScore} pts)<br>`;
    l += res.win.me ? `You won the race.<br>` : `Winner: ${esc(res.win.nm)} (${esc(res.win.tn)}) ${fmtT(res.win.time)}<br>`;
    if (extra.lines && extra.lines.length) l += "<br>" + extra.lines.join("<br>");
    if (res.place === 1) { stat("Happiness", 4); } else if (res.place > res.size * 0.75) { stat("Happiness", -1); }
    n.fat = cl(n.fat + (DIST[res.dist] >= 8000 ? 7 : 5), 0, 100);
    card({ title: def.name, lead: l, ok: next, skippable: !def.big, skipText: `${ord(res.place)} of ${res.size}, ${fmtT(res.time)}` + (extra.skipText ? ". " + extra.skipText : "") });
  }
  function askPace(def, c, go) {
    const seedTxt = def.preview ? def.preview() : "";
    card({
      title: def.name, lead: `<b>${esc(c.dist)}</b> · ${esc(c.env.t)} · ${esc(c.env.w)}<br>${c.teams + 1} teams on the line.${seedTxt ? "<br>" + seedTxt : ""}<br><br>How do you want to race it?`,
      choices: [["Even pace (safe)", () => go("even")], ["Go out fast (gamble)", () => go("fast")], ["Sit and kick (speed finish)", () => go("kick")]],
    });
  }
  function raceStep(def) {
    return (next, end) => {
      const c = def.cfg();
      c.env = c.env || mkEnv();
      const run = (p) => {
        c.pace = p || "even";
        const res = sim(c);
        const ex = def.after ? def.after(res, c) || {} : {};
        showRace(def, res, ex, () => (ex.stop ? end() : next()));
      };
      if (def.ask) askPace(def, c, run); else run("even");
    };
  }
  function chain(steps, done) {
    let i = 0, over = false;
    const end = () => { if (over) return; over = true; done && done(); };
    const next = () => {
      if (over) return;
      if (i >= steps.length) return end();
      const f = steps[i++];
      try { f(next, end); } catch (e) { warn("step", e); next(); }
    };
    next();
  }

  // ------------------------------------------------------------------ start
  function startCareer() {
    const n = N();
    if (n.active && !n.retired) return openXc();
    if (n.retired) return note("Cross Country", "Your running career is over. The legs are done.");
    if (state.prison) return note("Cross Country", "You cannot join a team from prison.");
    if (state.age < 14 || state.age > 17) return note("Cross Country", state.age < 14 ? "You need to be 14 or older to join the high school team." : "High school teams are for ages 14 to 17. You are past that.");
    if (window.FL_CAREERS && window.FL_CAREERS.canStart && !window.FL_CAREERS.canStart("Pro Athlete")) return;
    if ((state.track && state.track.active && !state.track.retired) || (state.nba && state.nba.active && !state.nba.retired) || (state.nfl && state.nfl.active && !state.nfl.retired)) return note("Cross Country", "You are already building another sports career. One sport at a time.");
    card({
      title: "Join the Cross Country team",
      lead: `Cross country is 5K through the woods, hills and mud. Seven run for the team, the top five count, and the lowest score wins.<br><br>You start as a ${["", "", "", "", "freshman", "sophomore", "junior", "senior"][state.age - 10] || "freshman"} on JV and have to earn a varsity spot. Ready?`,
      choices: [["Join the team", begin], ["Not now", () => {}]],
    });
  }
  function begin() {
    const hp = (state.stats && Number(state.stats.Health)) || 60, up = (state.age - 14) * 4;
    const j = () => ri(-5, 6);
    state.xc = {
      active: true, retired: false, stage: "hs", start: state.age, cls: state.age - 13, talent: +(0.85 + rnd() * 0.6).toFixed(2),
      sk: { end: cl(24 + j() + (hp - 50) / 8 + up), spd: cl(24 + j() + up), str: cl(24 + j() + up), rec: cl(34 + j() + (hp - 50) / 8), tac: cl(16 + ri(-4, 6) + up / 2) },
      fat: 0, coachQ: ri(35, 70), teamQ: ri(42, 58), div: "jv", captain: false, pbs: {}, sb: {}, results: [], races: 0, wins: 0, medals: { g: 0, s: 0, b: 0 }, trophies: 0,
      titles: [], awards: [], allAm: 0, offers: [], school: null, lv: null, region: { q: ri(-4, 5), d: pick(["5K", "3 Mile"]) }, teamName: schoolName(),
      earn: 0, rankNat: null, bestRank: null, lastAge: state.age, sess: 6, inv: [], interest: 0, worlds: 0, tour: 0, usatf: 0, hist: [],
    };
    const n = state.xc;
    n.mates = mkMates(n.teamQ, 13);
    state.xc.teamQ = Math.round(teamStr(n));
    sayIt("I joined the cross country team.");
    snd("choice");
    playSeason(n, true);
  }

  // ------------------------------------------------------------------ the season
  const stageLabel = (n) => (n.stage === "hs" ? ["", "Freshman", "Sophomore", "Junior", "Senior"][n.cls] + (n.div === "varsity" ? " · Varsity" : " · JV") : n.stage === "college" ? `${n.school || "College"} · ${["", "Freshman", "Sophomore", "Junior", "Senior"][Math.min(4, n.cls)]}` : n.pro && n.pro.team ? n.pro.team : "Professional runner");
  function tick() {
    if (!on() || state.dead) return;
    const n = N();
    if (n.lastAge === state.age) return;
    n.lastAge = state.age;
    if (state.prison) return;
    try { transition(n, () => playSeason(n, false)); } catch (e) { warn("tick", e); }
  }
  function transition(n, go) {
    if (n.stage === "hs" && state.age >= 18) {
      if (n.commit) {
        const o = n.commit;
        n.stage = "college"; n.cls = 1; n.school = o.name; n.lv = o.lv; n.schoolMu = o.mu; n.coachQ = o.coachQ; n.pct = o.pct; n.value = o.value; n.teamName = o.name;
        n.mates = mkMates(o.mu, 13); n.commit = null; n.captain = false;
        return card({ title: "Move-in day", lead: `You are a freshman at <b>${esc(o.name)}</b> (${LV[o.lv].short}).<br>The team is around ${Math.round(o.mu)} strength and your coach is level ${o.coachQ}.${o.pct ? `<br>Athletic scholarship: ${o.pct}% (~${money(o.value)}/yr).` : ""}`, ok: go });
      }
      n.stage = "pro"; n.pro = { team: null, sponsor: null, yrs: 0 }; n.mates = mkMates(70, 8); n.teamName = "Unattached";
      return card({ title: "No college program", lead: "You skipped college. You are running on your own now: local races, a road club and a lot of hope.", ok: go });
    }
    if (n.stage === "college") {
      n.cls = state.age - 17 - (n.shift || 0);
      if (n.lv === "NJCAA" && n.cls === 3 && !n.transferred) return transfer(n, true, go);
      if (n.cls === 3 && !n.transferred && fit(n) >= (n.schoolMu || 60) + 6 && ch(0.7)) return transfer(n, false, go);
      if (n.cls > 4) return proEntry(n, go);
    }
    go();
  }
  function playSeason(n, first) {
    if (n.retired) return;
    n.sess = 6; n.sb = {}; n.inj = null; n.season = { wins: 0, best: 999 };
    if (!first) { advanceMates(n); natural(n); }
    if (n.stage === "hs") n.cls = state.age - 13;
    n.teamQ = Math.round(teamStr(n));
    riskSeason(n);
    const steps = n.stage === "hs" ? hsSteps(n) : n.stage === "college" ? colSteps(n) : proSteps(n);
    chain(steps, () => endSeason(n));
  }
  function endSeason(n) {
    if (n.retired) return;
    n.rankNat = rankFrom(fit(n, 0), n.stage);
    if (!n.bestRank || n.rankNat < n.bestRank) n.bestRank = n.rankNat;
    n.hist.push({ age: state.age, stage: n.stage, rank: n.rankNat });
    stat("Health", 2); stat("Happiness", 1);
    if (state.stats && state.stats.Discipline != null) stat("Discipline", 1);
    render();
    const pb = Object.keys(n.pbs).map((d) => `${d} ${fmtT(n.pbs[d].t)}`).join(" · ") || "none yet";
    const rk = n.stage === "pro" ? `World rank #${n.rankNat}` : n.stage === "college" ? `National rank #${n.rankNat}` : `National rank #${n.rankNat} · State #${Math.max(1, Math.round(n.rankNat / 14))}`;
    card({
      title: "Season recap", lead: `${esc(stageLabel(n))}<br>Fitness <b>${Math.round(fit(n))}</b> · ${esc(rk)}<br>Wins: ${n.wins || 0} · Medals: ${n.medals.g}G ${n.medals.s}S ${n.medals.b}B<br>PRs: ${esc(pb)}`,
      ok: () => { render(); if (n.stage === "hs") recruitCheck(n, () => {}); },
    });
  }

  // preseason: training block + camp + time trial
  const trainStep = (n) => (next) => {
    const choices = Object.keys(BLOCKS).map((k) => [BLOCKS[k].t + " - " + BLOCKS[k].d, () => {
      const out = applyBlock(n, k);
      sayIt("I put in the summer miles.");
      camp(n, out, next);
    }]);
    card({ title: "Preseason training", lead: `${esc(stageLabel(n))}.<br>Fitness <b>${Math.round(fit(n))}</b> · Fatigue ${Math.round(n.fat)}%<br><br>How do you train this summer? Your coach (level ${n.coachQ}) and your talent shape what you gain.`, choices });
  };
  function camp(n, out, next) {
    const fin = (x) => { card({ title: "Training block done", lead: out.concat(x || []).join("<br>") || "A quiet block.", ok: next, skippable: true, skipText: out.join(", ") }); };
    card({
      title: "Summer camp", lead: "Do you go to a camp before the season?",
      choices: [
        ["Team camp (free)", () => { grow(n, "tac", 1.5); grow(n, "end", 1); n.mates = n.mates.map((f) => f + 0.5); fin(["Team camp: +tactics, the group is tighter"]); }],
        ["Elite running camp ($500)", () => { if ((state.money || 0) < 500) return fin(["You could not afford the camp."]); addMoney(-500); const a = grow(n, "end", 3), b = grow(n, "tac", 2.5); n.fat = cl(n.fat + 5, 0, 100); fin([`Elite camp: Endurance +${a.toFixed(1)}, Tactics +${b.toFixed(1)}`]); }],
        ["Stay home and rest", () => { grow(n, "rec", 1.5); n.fat = Math.max(0, n.fat - 6); fin(["Rest: fresher legs"]); }],
      ],
    });
  }
  const trialStep = (n) => (next) => {
    const r = roster(n), pos = r.findIndex((x) => x.me) + 1;
    const was = n.div;
    n.div = pos <= 7 ? "varsity" : "jv";
    const c = { dist: "2 Mile", teams: 0, mode: "solo", mu: 0 };
    const t = raceT(fit(n), "2 Mile", gOf()) * (1 + gauss() * 0.01);
    let l = `The coach runs a team 2 mile time trial.<br>You run <b>${fmtT(t)}</b> and finish <b>${ord(pos)}</b> of ${r.length} on the team.<br>`;
    if (n.div === "varsity") l += was !== "varsity" ? "<br><b>You earned a varsity spot.</b>" : "<br>You keep your varsity spot.";
    else l += `<br>You are on <b>JV</b>. The top 7 make varsity. Beat the ${ord(7)} man to move up.`;
    if (n.div === "varsity" && was !== "varsity") { sayIt("I made the varsity cross country team."); n.awards.push(`Varsity letter (${state.age})`); }
    record(n, "2 Mile", t, "Team time trial");
    card({ title: "Time trial", lead: l, ok: next, skippable: true, skipText: `${ord(pos)} on the team, ${n.div}` });
  };
  const distHS = (n, jv) => (jv && n.cls === 1 ? "3K" : n.region.d);
  function regSteps(n) {
    const names = [["Home Dual Meet", 4, -6], ["Season Opener Invitational", 10, 0], ["League Meet", 8, 2], ["Big Regional Invitational", 16, 4]];
    return names.map(([nm, teams, off]) => raceStep({
      name: nm,
      cfg: () => { const v = n.div === "varsity"; return { dist: distHS(n, !v), teams: v ? teams : teams + 4, mu: 48 + n.region.q + off - (v ? 0 : 12), sd: 6, mode: v ? "team" : "solo" }; },
      after: (res) => { const lines = []; if (res.place <= 3) { medal(n, res.place); lines.push(`${["", "Gold", "Silver", "Bronze"][res.place]} medal.`); } return { lines }; },
    }));
  }
  const injStep = (n) => (next) => {
    if (!(n.fat > 60 && ch((n.fat - 55) / 110)) && !ch(0.04)) return next();
    const [nm, pen] = pick(INJ);
    n.inj = { name: nm, pen };
    card({
      title: "Injury: " + nm, lead: "Your body is telling you something. What do you do?",
      choices: [
        ["Rest and rehab", () => { n.inj.pen = Math.round(pen * 0.4); n.fat = 20; sayIt("I had to rest an injury."); next(); }],
        ["Run through it", () => { if (ch(0.35)) n.inj.pen += 5; n.fat = cl(n.fat + 6, 0, 100); next(); }],
      ],
    });
  };
  const captainStep = (n) => (next) => {
    if (n.captain || n.div !== "varsity" || n.cls < 3 || rankInTeam(n) > 3 || !ch(0.35 + (n.cls - 3) * 0.3)) return next();
    card({
      title: "Team captain", lead: "Your teammates vote you as team captain. It means leading the long runs, the pasta dinners and the pep talks.",
      choices: [["Accept", () => { n.captain = true; n.awards.push(`Team captain (${state.age})`); n.sk.tac = cl(n.sk.tac + 3); stat("Happiness", 5); sayIt("I was voted cross country team captain."); next(); }], ["Pass", next]],
    });
  };
  function inviteStep(n) {
    return (next) => {
      if (n.div !== "varsity") return next();
      const f = fit(n), ts = teamStr(n);
      const ok = INV.filter((i) => ts >= i.minTeam || f >= i.minInd);
      if (!ok.length) return card({ title: "Invitations", lead: `No big invitationals called this year. Your team ranks around #${Math.max(1, Math.round(rankFrom(ts, "hs") / 3))} nationally. Run faster.`, ok: next, skippable: true, skipText: "No invitations" });
      const seq = [];
      let left = 2;
      const offer = () => {
        const avail = ok.filter((i) => !seq.includes(i.id));
        if (!left || !avail.length) return next();
        card({
          title: "Invitations", lead: `Your school received invitations. You can attend ${left} more.<br><br>` + avail.map((i) => `<b>${esc(i.name)}</b>: ${esc(i.note)}`).join("<br>"),
          choices: [...avail.map((i) => ["Accept: " + i.name, () => { seq.push(i.id); left--; n.inv.push(i.id); runInv(i, offer); }]), ["Decline the rest", next]],
        });
      };
      const runInv = (i, back) => {
        raceStep({
          name: i.name, big: true, ask: true, seeded: true,
          preview: () => `Seeded entry: your team's top runner is seeded around ${ord(Math.max(1, Math.round((i.mu - f) / 1.2 + 6)))}.`,
          cfg: () => ({ dist: n.region.d === "3 Mile" ? "5K" : "5K", teams: i.teams, mu: i.mu + n.region.q, sd: 4, mode: "team" }),
          after: (res) => {
            const lines = []; let sk = "";
            if (res.teamPlace === 1) { n.titles.push(`${i.name} team champion (${state.age})`); n.trophies++; lines.push("Team title!"); }
            if (res.place === 1) { n.titles.push(`${i.name} individual champion (${state.age})`); lines.push("You won it."); }
            if (res.place <= 25) { n.awards.push(`${i.name}: ${ord(res.place)} (${state.age})`); }
            if (res.seed > res.place + 4) lines.push(`You beat your seed (#${res.seed}).`);
            return { lines, skipText: sk };
          },
        })(back, back);
      };
      offer();
    };
  }
  function champStage(n, st, label, getCfg) {
    return raceStep({
      name: st.name, big: true, ask: true,
      cfg: () => ({ dist: "5K", teams: st.teams, mu: st.mu + n.region.q + (st.k === "nxn" || st.k === "nxr" ? 0 : 0), sd: st.sd, mode: "team" }),
      after: (res) => {
        const lines = []; const how = st.K ? qual(res, st.K, st.M) : null;
        if (res.place <= st.medalTo) { n.awards.push(`${st.aa} (${state.age})`); lines.push(`<b>${st.aa}</b> honors (top ${st.medalTo}).`); if (st.k === "nxn") n.allAm++; }
        if (res.place <= 3) { medal(n, res.place); lines.push(`${["", "Gold", "Silver", "Bronze"][res.place]} medal.`); }
        if (res.place === 1) n.titles.push(`${st.name} individual champion (${state.age})`);
        if (res.teamPlace && res.teamPlace <= 3) { n.trophies++; lines.push(`Team trophy (${ord(res.teamPlace)}).`); if (res.teamPlace === 1) n.titles.push(`${st.name} team champion (${state.age})`); }
        if (st.K) {
          if (how) { lines.push(`<b>Qualified</b> for the ${st.nxt} (${how}).`); if (st.k === "state") sayIt("I qualified for Nike Cross Regionals."); }
          else lines.push("<b>Season over.</b> You did not qualify for the next round.");
        }
        return { lines, stop: st.K ? !how : false, skipText: lines.join(" ") };
      },
    });
  }
  function hsSteps(n) {
    const steps = [trainStep(n), trialStep(n)];
    steps.push(...regSteps(n));
    steps.push(injStep(n), captainStep(n), inviteStep(n));
    steps.push((next, end) => {
      if (n.div === "varsity") return next();
      raceStep({ name: "JV District Championship", big: true, cfg: () => ({ dist: distHS(n, true), teams: 14, mu: 38 + n.region.q, sd: 5, mode: "solo" }), after: (res) => { const lines = []; if (res.place <= 10) { medal(n, res.place); n.awards.push(`JV District: ${ord(res.place)} (${state.age})`); lines.push("JV medal."); } return { lines, stop: true }; } })(next, end);
    });
    HSC.forEach((st) => steps.push(champStage(n, st)));
    return steps;
  }

  // ------------------------------------------------------------------ recruiting
  function score(n) { return fit(n) + Math.min(6, (n.wins || 0) * 0.4) + (n.captain ? 2 : 0) + (n.titles.length ? 2 : 0) + Math.min(4, n.awards.length * 0.5); }
  function makeOffers(n) {
    const sc = score(n), g = gOf(), out = [];
    for (const lv of Object.keys(SCH)) for (const [nm, mu, cq] of SCH[lv]) {
      const L = LV[lv];
      if (sc < mu - L.gap || (lv === "NJCAA" && sc < 30)) continue;
      if (!ch(lv === "D1" ? 0.55 : 0.75)) continue;
      let pct = 0;
      if (L.aid) pct = Math.min(L.cap, Math.max(10, Math.round((20 + (sc - (mu - L.gap)) * 3.5) / 5) * 5));
      else pct = Math.min(60, Math.round((25 + (sc - (mu - L.gap)) * 2) / 5) * 5);
      out.push({ name: nm, lv, mu, coachQ: cq, pct, kind: L.aid ? "athletic" : "academic", value: Math.round(L.tuition * pct / 100), visited: false });
    }
    out.sort((a, b) => b.mu - a.mu);
    if (!out.length) { const [nm, mu, cq] = pick(SCH.NJCAA); out.push({ name: nm, lv: "NJCAA", mu, coachQ: cq, pct: 20, kind: "athletic", value: Math.round(LV.NJCAA.tuition * 0.2), visited: false }); }
    return out.slice(0, 7);
  }
  const offerLine = (o) => `<b>${esc(o.name)}</b> (${LV[o.lv].short}) · team ${o.mu} · coach ${o.coachQ}<br>&nbsp;&nbsp;${o.kind === "athletic" ? "Athletic scholarship" : "Academic aid (D-III has no athletic scholarships)"}: ${o.pct}% (~${money(o.value)}/yr)${o.visited ? " · visited" : ""}`;
  function recruitCheck(n, done) {
    if (n.cls === 3) {
      const offs = makeOffers(n);
      n.interest = offs.length;
      return card({ title: "College coaches are watching", lead: `Your results are getting around. <b>${offs.length}</b> college program${offs.length === 1 ? "" : "s"} sent letters and emails.<br>The big offers come after your senior season. Keep dropping time.`, ok: done, skippable: true, skipText: offs.length + " programs reached out" });
    }
    if (n.cls !== 4) return done();
    n.offers = makeOffers(n);
    recruitMenu(n, done, false);
  }
  function recruitMenu(n, done, transferMode) {
    const left = 3 - (n.visits || 0);
    const ch1 = [];
    if (left > 0) ch1.push([`Take an official visit (${left} left)`, () => visitPick(n, done, transferMode)]);
    ch1.push(["Commit to a school", () => commitPick(n, done, transferMode)]);
    if (!transferMode) ch1.push(["Skip college", () => { n.commit = null; n.skip = true; sayIt("I decided not to run in college."); done(); }]);
    card({ title: transferMode ? "Transfer portal" : "Recruiting", lead: `${transferMode ? "Programs want you:" : "Your senior season put you on the map. Offers:"}<br><br>${n.offers.map(offerLine).join("<br>")}`, choices: ch1 });
  }
  function visitPick(n, done, transferMode) {
    card({
      title: "Official visit", lead: "Which school do you visit?",
      choices: [...n.offers.filter((o) => !o.visited).map((o) => [o.name, () => {
        o.visited = true; n.visits = (n.visits || 0) + 1;
        const vibe = pick(["The team is tight and the coach believes in you.", "Facilities are incredible: indoor track, a trail network and a rehab center.", "The coach is demanding but gets results.", "The culture is relaxed. Maybe too relaxed.", "You click with the team right away."]);
        let l = vibe;
        if (o.kind === "athletic" && o.pct < LV[o.lv].cap && ch(0.4)) { const up = ri(1, 3) * 5; o.pct = Math.min(LV[o.lv].cap, o.pct + up); o.value = Math.round(LV[o.lv].tuition * o.pct / 100); l += `<br>The coach raises the scholarship to <b>${o.pct}%</b>.`; }
        if (ch(0.3)) { o.coachQ = Math.min(99, o.coachQ + 3); l += "<br>You love the training setup (+coach level)."; }
        stat("Happiness", 2);
        card({ title: o.name, lead: l, ok: () => recruitMenu(n, done, transferMode) });
      }]), ["Back", () => recruitMenu(n, done, transferMode)]],
    });
  }
  function commitPick(n, done, transferMode) {
    card({
      title: "Commit", lead: "Pick your school. This is a big one.",
      choices: [...n.offers.map((o) => [`${o.name} (${LV[o.lv].short}) ${o.pct}%`, () => {
        n.commit = o; n.skip = false;
        n.awards.push(`Signed with ${o.name} (${state.age})`);
        sayIt(`I committed to run for ${o.name}.`);
        if (transferMode) { transitionTransfer(n, o); return done(); }
        card({ title: "Signing day", lead: `You sign with <b>${esc(o.name)}</b>. ${o.pct ? `${o.pct}% scholarship (~${money(o.value)}/yr).` : ""}<br>College starts when you turn 18.`, ok: done });
      }]), ["Back", () => recruitMenu(n, done, transferMode)]],
    });
  }
  function transitionTransfer(n, o) {
    n.school = o.name; n.lv = o.lv; n.schoolMu = o.mu; n.coachQ = o.coachQ; n.pct = o.pct; n.value = o.value; n.teamName = o.name; n.commit = null; n.transferred = true;
    n.mates = mkMates(o.mu, 13);
  }
  function transfer(n, forced, go) {
    n.visits = 0;
    const sc = score(n), pool = [];
    for (const lv of ["D1", "D2", "D3", "NAIA"]) for (const [nm, mu, cq] of SCH[lv]) {
      const L = LV[lv];
      if (nm === n.school || sc < mu - L.gap + 2 || !ch(0.65)) continue;
      const pct = L.aid ? Math.min(L.cap, Math.max(10, Math.round((20 + (sc - (mu - L.gap)) * 3.5) / 5) * 5)) : 30;
      pool.push({ name: nm, lv, mu, coachQ: cq, pct, kind: L.aid ? "athletic" : "academic", value: Math.round(L.tuition * pct / 100), visited: false });
    }
    pool.sort((a, b) => b.mu - a.mu);
    n.offers = pool.slice(0, 5);
    if (!n.offers.length) { n.transferred = true; return forced ? card({ title: "Transfer", lead: "No four-year program called. You stay one more year and keep working.", ok: go }) : go(); }
    const body = () => recruitMenu(n, () => { n.transferred = true; go(); }, true);
    if (forced) return card({ title: "Time to move on", lead: "Your two years at the junior college are done. Four-year programs are calling.", ok: body });
    card({ title: "Transfer portal", lead: "Programs noticed your progress. Do you look at moving up?", choices: [["Look at offers", body], ["Stay put", () => { n.transferred = true; go(); }]] });
  }

  // ------------------------------------------------------------------ college
  function colSteps(n) {
    const L = LV[n.lv], d = L.dist[gOf()], steps = [trainStep(n)];
    const varsity = () => isVarsity(n);
    const meetNames = n.lv === "D1" ? COL_MEETS.D1 : COL_MEETS.other;
    const picks = meetNames.slice().sort(() => rnd() - 0.5).slice(0, 3);
    picks.forEach((nm, i) => steps.push(raceStep({
      name: nm, big: i === 2,
      cfg: () => ({ dist: d, teams: 14, mu: L.mu - 4 + (n.lv === "D1" ? i : 0) - (varsity() ? 0 : 10), sd: 5, mode: varsity() ? "team" : "solo" }),
      after: (res) => { const lines = []; if (res.place <= 3) { medal(n, res.place); lines.push(`${["", "Gold", "Silver", "Bronze"][res.place]} medal.`); } if (res.teamPlace === 1) { n.trophies++; lines.push("Team win."); } return { lines }; },
    })));
    steps.push(injStep(n));
    steps.push((next, end) => {
      if (!varsity()) return card({ title: "Postseason", lead: `You are ${ord(rankInTeam(n))} on the team. Only the top 7 travel to the championships. Get faster and take your spot next year.`, ok: end });
      next();
    });
    steps.push(raceStep({
      name: "Conference Championships", big: true, ask: true,
      cfg: () => ({ dist: d, teams: 9, mu: L.mu + 1, sd: 5, mode: "team" }),
      after: (res) => {
        const lines = []; const how = qual(res, 3, 8);
        if (res.place <= 7) { n.awards.push(`All-Conference (${state.age})`); lines.push("<b>All-Conference</b> (top 7)."); }
        if (res.place <= 3) { medal(n, res.place); lines.push(`${["", "Gold", "Silver", "Bronze"][res.place]} medal.`); }
        if (res.place === 1) n.titles.push(`Conference champion (${state.age})`);
        if (res.teamPlace && res.teamPlace <= 3) { n.trophies++; lines.push(`Team trophy (${ord(res.teamPlace)}).`); if (res.teamPlace === 1) n.titles.push(`Conference team champion (${state.age})`); }
        lines.push(how ? `<b>Qualified</b> for ${L.reg} (${how}).` : "<b>Season over.</b> No postseason this year.");
        return { lines, stop: !how, skipText: lines.join(" ") };
      },
    }));
    steps.push(raceStep({
      name: L.reg, big: true, ask: true,
      cfg: () => ({ dist: d, teams: 28, mu: L.mu + 3, sd: 5, mode: "team" }),
      after: (res) => {
        const lines = []; const how = qual(res, 4, 4);
        if (res.place <= 25) { n.awards.push(`All-Region (${state.age})`); lines.push("<b>All-Region</b> (top 25)."); }
        lines.push(how ? `<b>Qualified</b> for the ${L.nat} (${how}).` : "<b>Season over.</b> You missed the national meet.");
        return { lines, stop: !how, skipText: lines.join(" ") };
      },
    }));
    steps.push(raceStep({
      name: L.nat, big: true, ask: true,
      cfg: () => ({ dist: d, teams: 31, mu: L.mu + 7, sd: 4, mode: "team" }),
      after: (res) => {
        const lines = [];
        if (res.place <= 40) { n.allAm++; n.awards.push(`All-American, ${L.short} (${state.age})`); lines.push("<b>All-American</b> (top 40)."); sayIt("I earned cross country All-American honors."); }
        if (res.place <= 3) { medal(n, res.place); lines.push(`${["", "Gold", "Silver", "Bronze"][res.place]} medal.`); }
        if (res.place === 1) { n.titles.push(`${L.name} national champion (${state.age})`); lines.push("<b>NATIONAL CHAMPION.</b>"); sayIt("I won the national cross country title."); }
        if (res.teamPlace && res.teamPlace <= 4) { n.trophies++; lines.push(`Team trophy (${ord(res.teamPlace)}).`); if (res.teamPlace === 1) n.titles.push(`${L.name} team national champion (${state.age})`); }
        return { lines, skipText: lines.join(" ") };
      },
    }));
    return steps;
  }

  // ------------------------------------------------------------------ pro
  function proEntry(n, go) {
    const f = fit(n);
    const offers = PROT.filter((p) => f >= p[1] && ch(0.8));
    const base = [...offers.slice(0, 4).map((p) => [`${p[0]} - ${money(p[2])}/yr`, () => signPro(n, p, go)])];
    if (n.allAm) base.push(["Run unattached (no pay)", () => signPro(n, ["Unattached", 0, 0, 55], go)]);
    base.push(["Hang up the spikes", () => retire(n, "after college", go)]);
    n.stage = "pro"; n.pro = { team: null, sponsor: null, yrs: 0 }; n.mates = mkMates(70, 8); n.teamName = "Unattached"; n.school = n.school;
    card({ title: "Turning pro", lead: `You graduate from ${esc(n.school || "college")}.<br>Fitness <b>${Math.round(f)}</b> · ${n.allAm} All-American honor${n.allAm === 1 ? "" : "s"}.<br>${offers.length ? "Pro clubs want you:" : "No pro club called. You can run unattached."}`, choices: base });
  }
  function signPro(n, p, go) {
    n.pro.team = p[0] === "Unattached" ? null : p[0]; n.pro.salary = p[2]; n.pro.yrs = 0; n.coachQ = p[3]; n.teamName = p[0];
    if (p[2]) sayIt(`I signed with ${p[0]}.`);
    n.awards.push(`Turned pro: ${p[0]} (${state.age})`);
    go();
  }
  function retire(n, why, go) {
    n.retired = true;
    const sc = legacy(n);
    n.legacyScore = sc;
    sayIt("I retired from running.");
    card({ title: "Retirement", lead: `You retire ${esc(why)}.<br>Titles: ${n.titles.length} · Medals ${n.medals.g}G ${n.medals.s}S ${n.medals.b}B · All-American ${n.allAm} · Worlds ${n.worlds}<br>Legacy score <b>${sc}</b>.`, ok: go || (() => {}) });
  }
  const legacy = (n) => Math.round(n.titles.length * 6 + n.medals.g * 4 + n.medals.s * 2 + n.medals.b + n.allAm * 5 + n.worlds * 5 + n.trophies * 2 + (n.bestRank ? Math.max(0, 20 - Math.log2(n.bestRank + 1) * 2) : 0));
  const natName = () => (state.country && state.country !== "us" ? "National Cross Country Championships" : "USATF Cross Country Championships");
  function proSteps(n) {
    const g = gOf(), d = g === "m" ? "10K" : "6K";
    const steps = [trainStep2(n), sponsorStep(n)];
    steps.push(raceStep({
      name: pick(["Great Edinburgh International XC", "Cross Internacional de Itálica", "Cinque Mulini", "Cross de Elgoibar"]), big: true, ask: true,
      cfg: () => ({ dist: g === "m" ? "8K" : "6K", teams: 10, per: 6, mu: 83 + ri(0, 4), sd: 4, mode: "solo" }),
      after: (res) => { const pz = Math.round(Math.max(0, 6000 * Math.pow(0.55, res.place - 1))); n.tour++; if (pz) addMoney(pz); n.earn += pz; return { lines: [pz ? `Prize money: ${money(pz)}.` : "No prize money."], skipText: "" }; },
    }));
    steps.push(injStep(n));
    steps.push(raceStep({
      name: natName(), big: true, ask: true,
      cfg: () => ({ dist: d, teams: 8, per: 6, mu: 85, sd: 4, mode: "solo" }),
      after: (res) => {
        const lines = []; const pz = Math.round(res.place <= 10 ? 4000 / res.place : 0); if (pz) { addMoney(pz); n.earn += pz; lines.push(`Prize money: ${money(pz)}.`); }
        if (res.place <= 3) { medal(n, res.place); lines.push(`${["", "Gold", "Silver", "Bronze"][res.place]} medal.`); }
        if (res.place === 1) { n.titles.push(`${natName()} champion (${state.age})`); n.usatf++; lines.push("<b>National champion.</b>"); }
        n.wq = res.place <= 6; if (n.wq && yrEven()) lines.push("<b>You made the national team</b> for the World Cross Country Championships.");
        return { lines, skipText: lines.join(" ") };
      },
    }));
    steps.push((next) => {
      if (!yrEven() || !n.wq) return next();
      worlds(n, d, next);
    });
    steps.push((next, end) => { // contract salary and aging
      n.pro.yrs++;
      if (n.pro.salary) { addMoney(n.pro.salary); n.earn += n.pro.salary; }
      if (n.pro.sponsor) { addMoney(n.pro.sponsor.pay); n.earn += n.pro.sponsor.pay; }
      if (state.age >= 36 || (state.age >= 33 && ch((state.age - 32) * 0.1))) return retireAsk(n, next, end);
      next();
    });
    return steps;
  }
  const yrEven = () => ((Number(state.birthYear) || 2000) + state.age) % 2 === 0;
  const trainStep2 = (n) => (next) => {
    const choices = Object.keys(BLOCKS).map((k) => [BLOCKS[k].t, () => { const out = applyBlock(n, k); card({ title: "Training block", lead: out.join("<br>") || "Steady work.", ok: next, skippable: true, skipText: out.join(", ") }); }]);
    card({ title: "Pro training", lead: `${esc(stageLabel(n))} · age ${state.age}<br>Fitness <b>${Math.round(fit(n))}</b> · Fatigue ${Math.round(n.fat)}%${state.age >= 32 ? "<br>Father time is catching up: you lose a little speed every year." : ""}`, choices });
  };
  const sponsorStep = (n) => (next) => {
    const f = fit(n);
    if (n.pro.sponsor && ch(0.7)) return next();
    if (f < 66) return next();
    const brand = pick(BRANDS), pay = Math.round((f - 55) * 2500 + (n.allAm || 0) * 4000 + (n.titles.length * 3000)) ;
    card({ title: "Sponsorship offer", lead: `<b>${brand}</b> offers a shoe and apparel deal: <b>${money(pay)}/yr</b>.`, choices: [["Sign it", () => { n.pro.sponsor = { brand, pay }; sayIt(`I signed a ${brand} sponsorship.`); next(); }], ["Pass", next]] });
  };
  const retireAsk = (n, next, end) => card({ title: "The finish line?", lead: `You are ${state.age}. Do you keep racing?`, choices: [["One more year", next], ["Retire", () => retire(n, "at " + state.age, end)]] });
  function worlds(n, d, next) {
    const mine = cName(state.country || "us");
    const pool = NATIONS.filter((x) => x[0] !== mine).sort(() => rnd() - 0.5).slice(0, 19);
    const mus = pool.map((x) => x[1] - 4), labels = pool.map((x) => x[0]);
    const f = fit(n), sq = [{ f, me: true }];
    for (let i = 0; i < 5; i++) sq.push({ f: f - ri(0, 12) + gauss() * 2, me: false });
    n.teamName = mine;
    raceStep({
      name: "World Cross Country Championships", big: true, ask: true,
      cfg: () => ({ dist: d, teams: pool.length, per: 6, score: 4, mus, labels, sd: 2, mode: "team", squad: sq }),
      after: (res) => {
        const lines = []; n.worlds++;
        if (res.place <= 3) { medal(n, res.place); lines.push(`${["", "Gold", "Silver", "Bronze"][res.place]} medal.`); }
        if (res.place === 1) { n.titles.push(`World Cross Country champion (${state.age})`); lines.push("<b>WORLD CHAMPION.</b>"); sayIt("I won the World Cross Country Championships."); }
        if (res.teamPlace && res.teamPlace <= 3) { n.trophies++; lines.push(`Team medal for ${esc(mine)} (${ord(res.teamPlace)}).`); }
        const pz = res.place <= 10 ? Math.round(30000 / res.place) : 0; if (pz) { addMoney(pz); n.earn += pz; lines.push(`Prize money: ${money(pz)}.`); }
        return { lines, skipText: lines.join(" ") };
      },
    })(next, next);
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
  function openXc() {
    const n = N();
    if (!n.active) return startCareer();
    snd("choice");
    if (!openScreen("CROSS COUNTRY", () => (typeof openSpecialCareers === "function" ? openSpecialCareers() : screen.classList.remove("open")))) return;
    let h = `<div class="sec">${esc(n.retired ? "Retired" : stageLabel(n))}</div>`;
    h += plain("Fitness " + Math.round(fit(n)), `Fatigue ${Math.round(n.fat)}% · Talent ${n.talent >= 1.2 ? "high" : n.talent >= 1.0 ? "solid" : "average"} · Coach level ${n.coachQ}${n.inj ? " · Injured: " + n.inj.name : ""}`);
    h += plain("Rankings", n.rankNat ? `${n.stage === "pro" ? "World" : "National"} #${n.rankNat} · best #${n.bestRank}` : "Unranked until the first season ends");
    if (!n.retired) {
      h += `<div class="sec">Work</div>`;
      h += row("train", "emoji/1f3cb-fe0f.png", "Extra training", n.sess > 0 ? `${n.sess} sessions left this year` : "No sessions left this year");
      h += row("team", ICON, "Team and role", `${n.stage === "pro" ? n.teamName : n.teamName} · you are ${ord(rankInTeam(n))} of ${roster(n).length}${n.captain ? " · Captain" : ""}`);
      h += row("risk", "emoji/1f575-fe0f.png", "Risky moves", `Overtraining, hiding pain, helping a rival${(n.risk || []).filter((x) => !x.done).length ? " · " + n.risk.filter((x) => !x.done).length + " pending" : ""}`);
      if (n.stage === "hs" && n.cls >= 3) h += row("recruit", "emoji/1f393.png", "College recruiting", n.offers.length ? `${n.offers.length} offers` : `${n.interest} programs interested`);
    }
    h += `<div class="sec">Record</div>`;
    h += row("skills", ICON, "Skills", Object.keys(SK).map((k) => SK[k] + " " + Math.round(n.sk[k])).join(" · "));
    h += row("pbs", "emoji/1f4ca.png", "Personal bests", `${Object.keys(n.pbs).length} distances on record`);
    h += row("res", ICON, "Race results", n.results.length ? `Last: ${ord(n.results[0].place)} at ${n.results[0].name}` : "No races yet");
    h += row("awards", "emoji/1f3c6.png", "Medals and honors", `${n.medals.g}G ${n.medals.s}S ${n.medals.b}B · ${n.trophies} team trophies · ${n.allAm} All-American`);
    if (n.stage === "pro" && !n.retired) h += row("retire", "emoji/1f6d1.png", "Retire", "Hang up the spikes");
    sList.innerHTML = h;
    wire({
      train: trainMenu, team: teamMenu, risk: riskMenu, recruit: () => recruitMenu(n, () => openXc(), false), skills: () => info("Skills", Object.keys(SK).map((k) => `${SK[k]}: ${Math.round(n.sk[k])}`).join("<br>") + `<br><br>Endurance and strength matter most on long, hilly courses. Speed helps the kick and shorter races.`),
      pbs: () => info("Personal bests", Object.keys(n.pbs).map((d) => `${d}: <b>${fmtT(n.pbs[d].t)}</b> (${esc(n.pbs[d].at)}, age ${n.pbs[d].age})${n.sb[d] ? ` · season best ${fmtT(n.sb[d])}` : ""}`).join("<br>") || "No races yet."),
      res: () => info("Race results", n.results.slice(0, 14).map((r) => `${r.age}: ${esc(r.name)} ${r.dist} · ${ord(r.place)}/${r.size} · ${fmtT(r.time)}${r.tp ? ` · team ${ord(r.tp)}` : ""}`).join("<br>") || "None."),
      awards: () => info("Medals and honors", (n.titles.concat(n.awards)).slice(-24).reverse().map((a) => esc(a)).join("<br>") || "Nothing yet. Keep running."),
      retire: () => card({ title: "Retire?", lead: "This ends your running career for good.", choices: [["Retire", () => retire(n, "now", openXc)], ["Keep running", () => {}]] }),
    });
  }
  const info = (t, l) => card({ title: t, lead: l, ok: () => {} });
  function rq(n) {
    if (!Array.isArray(n.risk)) n.risk = [];
    return n.risk;
  }
  function riskCard(o) {
    const show = () => card(o);
    if (typeof queuePopup === "function") queuePopup(show);
    else show();
  }
  function riskMenu() {
    const n = N();
    if (!openScreen("RISKY MOVES", openXc)) return;
    const pending = rq(n).filter((x) => !x.done).length;
    let h = `<div class="sec">Risky moves</div>`;
    h += row("xOver", "emoji/1f3cb-fe0f.png", "Overtrain", "Better time, injury risk · Events: stress fracture before State");
    h += row("xPain", "emoji/1fa79.png", "Hide pain from the coach", n.inj ? `Keeping the ${n.inj.name} quiet · Events: collapse in a race` : "You are not carrying an injury");
    h += row("xRival", "emoji/1f91d.png", "Help a rival", "Better relation, harder competition · Events: returns the favor, takes your scholarship");
    h += `<div class="sec">Status</div>` + plain(`${pending} pending consequence${pending === 1 ? "" : "s"}`, `Fatigue ${Math.round(n.fat)}% · ${n.inj ? "Injury: " + n.inj.name : "No injury"}${n.hidePain ? " · pain hidden" : ""}`);
    sList.innerHTML = h;
    wire({ xOver: riskOvertrain, xPain: riskHidePain, xRival: riskHelpRival });
  }
  function riskOvertrain() {
    card({
      title: "Overtrain",
      lead: "Add extra miles on top of the plan. You will be fitter now; your legs may pay for it before State.",
      choices: [["Push the extra miles", () => {
        const n = N();
        const out = applyBlock(n, "base", 0.55);
        n.fat = cl(n.fat + 10, 0, 100);
        rq(n).push({ k: "over", y: state.age + 1, done: false });
        card({ title: "Extra miles done", lead: (out.join("<br>") || "A hard block.") + `<br>Fatigue is now ${Math.round(n.fat)}%. Watch for a stress fracture before State.`, ok: openXc });
      }], ["Back", () => riskMenu()]],
    });
  }
  function riskHidePain() {
    const n = N();
    if (!n.inj) return card({ title: "Nothing to hide", lead: "You are not injured right now. See the coach or rest instead.", ok: openXc });
    card({
      title: "Hide pain from the coach",
      lead: `You have a ${n.inj.name}. Tape it, say nothing, and keep racing. It will feel better now and much worse later.`,
      choices: [["Hide it and compete", () => {
        n.hidePain = true;
        rq(n).push({ k: "pain", y: state.age + 1, done: false });
        card({ title: "Pain hidden", lead: "You told the coach it feels fine. You keep your place in the lineup. Watch for a collapse in a race.", ok: openXc });
      }], ["Back", () => riskMenu()]],
    });
  }
  function riskHelpRival() {
    const n = N();
    card({
      title: "Help a rival",
      lead: "Share your training secrets with a rival. The team gets closer and the competition gets harder.",
      choices: [["Help him", () => {
        stat("Happiness", 3);
        grow(n, "tac", 2);
        n.mates = n.mates.map((f) => f + 2).sort((a, b) => b - a);
        rq(n).push({ k: "rival", y: state.age + 1, done: false });
        card({ title: "Rival helped", lead: "Your rival listened to every word. He is faster for it, and so is the rest of the team. Watch for a favor returned or a scholarship taken.", ok: openXc });
      }], ["Back", () => riskMenu()]],
    });
  }
  function riskSeason(n) {
    for (const ev of rq(n)) {
      if (ev.done || ev.y > state.age) continue;
      ev.done = true;
      if (ev.k === "over") {
        if (ch(0.35)) {
          n.inj = { name: "Stress fracture", pen: 16 };
          n.fat = cl(n.fat + 10, 0, 100);
          stat("Health", -5);
          riskCard({ title: "Stress fracture before State", lead: "The extra miles caught up. A stress fracture in the shin rules you out of the biggest race of the season.", ok: openXc });
        }
      } else if (ev.k === "pain") {
        n.hidePain = false;
        if (ch(0.4)) {
          n.inj = { name: "Collapse", pen: 14 };
          n.fat = cl(n.fat + 20, 0, 100);
          stat("Health", -6);
          riskCard({ title: "You collapse in a race", lead: "Your body gave out on the course. The pain you hid all season came back at once.", ok: openXc });
        }
      } else if (ev.k === "rival") {
        const roll = rnd();
        if (roll < 0.35) {
          n.coachQ = Math.min(100, (n.coachQ || 50) + 4);
          grow(n, "tac", 3);
          stat("Happiness", 4);
          riskCard({ title: "Your rival returns the favor", lead: "He shared his own training tricks and put in a word with the coach. Your tactics and coaching improved.", ok: openXc });
        } else if (roll < 0.6) {
          if (n.pct > 0) n.pct = Math.max(0, n.pct - 25);
          else n.mates = n.mates.map((f, i) => (i === 0 ? f + 4 : f));
          stat("Happiness", -5);
          riskCard({ title: "Your scholarship is gone", lead: n.pct > 0 || n.stage === "college" ? "Your rival took the scholarship money you were counting on. The coach says the decision is final." : "Your rival took your place at the top of the lineup. You are outside the top seven.", ok: openXc });
        }
      }
    }
    if (n.risk.length > 30) n.risk = n.risk.slice(-30);
  }
  function trainMenu() {
    const n = N();
    if (n.sess <= 0) return info("Extra training", "You are out of sessions this year. Rest.");
    const ch1 = Object.keys(BLOCKS).map((k) => [BLOCKS[k].t, () => {
      n.sess--;
      if (n.fat > 65 && ch((n.fat - 60) / 130)) { n.inj = { name: pick(INJ)[0], pen: ri(4, 9) }; return card({ title: "Overdid it", lead: `You tweak something: <b>${esc(n.inj.name)}</b>. It will cost you some fitness this year.`, ok: openXc }); }
      const out = applyBlock(n, k, 0.3);
      card({ title: "Session done", lead: out.join("<br>") || "A solid day.", ok: openXc });
    }]);
    ch1.push(["Cancel", () => {}]);
    card({ title: "Extra training", lead: `${n.sess} sessions left. Fatigue is ${Math.round(n.fat)}%: push too hard and you get hurt.`, choices: ch1 });
  }
  function teamMenu() {
    const n = N(), r = roster(n);
    info("Team and role", `${esc(n.teamName)}<br>You are <b>${ord(rankInTeam(n))}</b> on the team. ${n.stage !== "pro" ? (isVarsity(n) ? "Top 7: you travel and score." : "Outside the top 7: JV / B races.") : ""}<br>Team strength: ${Math.round(teamStr(n))} · ${n.captain ? "You are team captain." : ""}<br><br>` + r.slice(0, 10).map((x, i) => `${i + 1}. ${x.me ? "<b>You</b>" : "Teammate"} · ${Math.round(x.f)}`).join("<br>"));
  }

  // ------------------------------------------------------------------ boot
  function boot() {
    if (typeof state === "undefined" || typeof jCard !== "function" || typeof notice !== "function" || typeof sList === "undefined" || typeof openSpecialCareers !== "function" || !document.getElementById("ageBtn")) return setTimeout(boot, 80);
    const orig = window.openSpecialCareers;
    window.openSpecialCareers = function () {
      const out = orig.apply(this, arguments);
      try {
        if (!document.getElementById("spXc")) {
          const n = N();
          const first = sList.querySelector(".sp-pack");
          const sub = n.active && !n.retired ? `${stageLabel(n)} · fitness ${Math.round(fit(n))}` : "From high school freshman to World Cross Country: 5K through the woods";
          const html = `<div class="row sp-pack" id="spXc"><img src="${ICON}" alt="" style="object-fit:contain"><div class="t"><b>Cross Country</b><span>${esc(sub)}</span></div>${chev()}</div>`;
          first ? first.insertAdjacentHTML("beforebegin", html) : sList.insertAdjacentHTML("beforeend", html);
          document.getElementById("spXc").onclick = () => (snd("choice"), openXc());
        }
      } catch (e) { warn("menu", e); }
      return out;
    };
    document.getElementById("ageBtn").addEventListener("click", () => setTimeout(() => { try { tick(); } catch (e) { warn("tick", e); } }, 700));
    console.log("[xc] loaded");
  }
  window.FL_XC = { open: () => openXc(), start: startCareer, begin, state: () => N(), on, tick, sim, fit, riskMenu, api: { fmtT, t5, raceT, rankFrom, roster, makeOffers, qual, legacy, chain, LV, SCH, HSC, INV, PROT, NATIONS, N, hsSteps, colSteps, proSteps, playSeason, transition, recruitCheck, proEntry, score, riskSeason } };
  boot();
})();
