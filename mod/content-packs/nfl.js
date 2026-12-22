/* [mod] NFL Career for NaBlooLife (nfl.js).
 *
 * Occupation -> Special Careers -> Pro Athlete -> NFL Career.
 * High school (14-17) -> college (18-21, redshirt, portal, combine) -> the draft (7 rounds, 257 picks, or undrafted) ->
 * rookie deal / fifth-year option / extension / franchise tag / free agency -> 17-game seasons with the real schedule formula,
 * 14-team playoff bracket (reseeded), Super Bowl, awards (MVP, OPOY, DPOY, OROY/DROY, All-Pro, Pro Bowl, SB MVP), injuries by weeks,
 * the concussion protocol, 40+ events with two choices, retirement and a Hall of Fame vote five years later.
 *
 * Mirrors nba.js: state.nfl (JSON only), state.job.nfl = true (the game pays and taxes the salary), never blocks Age up:
 * each birthday plays the season, then shows a few cards. Data: nfl-data.js, events: nfl-events.js. No minigames: big moments are play-call decisions.
 * API: FL_NFL.open(), .start(), .state(), .tick(), .ovr(), .hooks, .api.
 */
(() => {
  "use strict";
  if (window.FL_NFL) return;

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
  const warn = (w, e) => console.warn("[nfl] " + w, e);
  const sayIt = (s) => { try { typeof say === "function" && say(s); } catch {} };
  const render = () => { try { renderStats(); } catch {} };
  const stat = (k, d) => { if (state.stats) state.stats[k] = cl((Number(state.stats[k]) || 0) + d); };
  const addMoney = (n) => { state.money = ((Number(state.money) || 0) + n); render(); };
  const yr = () => (Number(state.birthYear) || 2000) + (Number(state.age) || 0);
  const ord = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
  const f1 = (v) => Math.round(v * 10) / 10;
  const note = (title, text, cb) => notice(title, text, cb || null, true);
  const ICON = "sports/nfl/leagues/nfl.png";
  const card = (o) => { try { jCard({ tag: "NFL", ...o }); } catch (e) { warn("card", e); } };

  const DATA = () => window.FL_NFL_DATA || { teams: [], divisions: {}, superBowls: [], colleges: [], first: [], last: [] };
  const D = () => DATA().teams;
  const TEAM = (ab) => D().find((t) => t.abbr === ab) || D()[0];

  // ------------------------------------------------------------------ data tables
  const SK = [
    ["arm", "Arm"], ["acc", "Accuracy"], ["spd", "Speed"], ["elu", "Elusiveness"], ["pwr", "Power"], ["cat", "Hands"], ["prs", "Pass rush"],
    ["cov", "Coverage"], ["blk", "Blocking"], ["leg", "Leg"], ["iq", "Football IQ"], ["lead", "Leadership"], ["dura", "Durability"],
  ];
  const W = {
    QB: { arm: 1.4, acc: 1.7, spd: 0.4, elu: 0.5, pwr: 0.2, cat: 0, prs: 0, cov: 0, blk: 0, leg: 0, iq: 1.4, lead: 0.6, dura: 0.3 },
    RB: { arm: 0, acc: 0, spd: 1.2, elu: 1.5, pwr: 1.2, cat: 0.8, prs: 0, cov: 0, blk: 0.7, leg: 0, iq: 0.6, lead: 0.2, dura: 0.4 },
    WR: { arm: 0, acc: 0, spd: 1.4, elu: 1.1, pwr: 0.5, cat: 1.6, prs: 0, cov: 0, blk: 0.4, leg: 0, iq: 0.8, lead: 0.2, dura: 0.3 },
    TE: { arm: 0, acc: 0, spd: 0.8, elu: 0.7, pwr: 1.0, cat: 1.3, prs: 0, cov: 0, blk: 1.2, leg: 0, iq: 0.8, lead: 0.3, dura: 0.4 },
    OT: { arm: 0, acc: 0, spd: 0.3, elu: 0.3, pwr: 1.6, cat: 0, prs: 0, cov: 0, blk: 1.9, leg: 0, iq: 0.9, lead: 0.3, dura: 0.4 },
    IOL: { arm: 0, acc: 0, spd: 0.3, elu: 0.3, pwr: 1.7, cat: 0, prs: 0, cov: 0, blk: 1.8, leg: 0, iq: 0.8, lead: 0.3, dura: 0.4 },
    EDGE: { arm: 0, acc: 0, spd: 1.0, elu: 0.9, pwr: 1.3, cat: 0, prs: 1.9, cov: 0.3, blk: 0.6, leg: 0, iq: 0.7, lead: 0.2, dura: 0.4 },
    DT: { arm: 0, acc: 0, spd: 0.6, elu: 0.5, pwr: 1.7, cat: 0, prs: 1.6, cov: 0, blk: 0.7, leg: 0, iq: 0.7, lead: 0.2, dura: 0.4 },
    LB: { arm: 0, acc: 0, spd: 0.9, elu: 0.6, pwr: 1.2, cat: 0.4, prs: 0.8, cov: 1.1, blk: 0.4, leg: 0, iq: 1.2, lead: 0.4, dura: 0.4 },
    CB: { arm: 0, acc: 0, spd: 1.5, elu: 0.9, pwr: 0.4, cat: 0.6, prs: 0, cov: 1.9, blk: 0.2, leg: 0, iq: 0.9, lead: 0.2, dura: 0.3 },
    S: { arm: 0, acc: 0, spd: 1.1, elu: 0.7, pwr: 0.9, cat: 0.5, prs: 0.3, cov: 1.3, blk: 0.4, leg: 0, iq: 1.3, lead: 0.4, dura: 0.4 },
    K: { arm: 0, acc: 0, spd: 0.1, elu: 0.1, pwr: 0.4, cat: 0, prs: 0, cov: 0, blk: 0, leg: 2.4, iq: 0.6, lead: 0.2, dura: 0.2 },
    P: { arm: 0, acc: 0, spd: 0.1, elu: 0.1, pwr: 0.3, cat: 0, prs: 0, cov: 0, blk: 0, leg: 2.4, iq: 0.6, lead: 0.1, dura: 0.2 },
  };
  const POSN = { QB: "Quarterback", RB: "Running back", WR: "Wide receiver", TE: "Tight end", OT: "Offensive tackle", IOL: "Guard / Center", EDGE: "Edge rusher", DT: "Defensive tackle", LB: "Linebacker", CB: "Cornerback", S: "Safety", K: "Kicker", P: "Punter" };
  const POSK = Object.keys(W);
  const OFF = ["QB", "RB", "WR", "TE", "OT", "IOL"];
  const H_IDEAL = { QB: 190, RB: 180, WR: 186, TE: 196, OT: 199, IOL: 194, EDGE: 193, DT: 191, LB: 188, CB: 183, S: 186, K: 185, P: 185 };
  const W_IDEAL = { QB: 101, RB: 95, WR: 90, TE: 113, OT: 145, IOL: 143, EDGE: 119, DT: 141, LB: 109, CB: 89, S: 95, K: 90, P: 92 };
  const POSM = { QB: 1.0, EDGE: 0.78, WR: 0.66, DT: 0.59, CB: 0.53, OT: 0.47, IOL: 0.4, LB: 0.39, S: 0.39, RB: 0.35, TE: 0.3, K: 0.11, P: 0.064 };
  const IMPACT = { QB: 0.55, RB: 0.12, WR: 0.14, TE: 0.08, OT: 0.12, IOL: 0.1, EDGE: 0.2, DT: 0.14, LB: 0.1, CB: 0.16, S: 0.1, K: 0.06, P: 0.04 };
  const PEAK = { QB: [26, 35], RB: [22, 27], WR: [24, 31], TE: [25, 31], OT: [25, 33], IOL: [25, 33], EDGE: [24, 31], DT: [25, 31], LB: [24, 30], CB: [23, 29], S: [24, 30], K: [25, 40], P: [25, 40] };
  const DRAFTVAL = { QB: 6, EDGE: 3, OT: 3, CB: 2, WR: 2, DT: 1, S: -1, TE: -1, LB: -2, IOL: -2, RB: -3, K: -14, P: -16 };
  const START = { QB: 70, RB: 64, WR: 66, TE: 64, OT: 66, IOL: 65, EDGE: 68, DT: 66, LB: 65, CB: 67, S: 65, K: 55, P: 55 };
  const RISK = { QB: -0.05, RB: 0.1, WR: 0.03, TE: 0.04, OT: 0.0, IOL: 0.0, EDGE: 0.04, DT: 0.03, LB: 0.06, CB: 0.05, S: 0.04, K: -0.28, P: -0.28 };
  const NEIGH = { QB: ["TE", "S"], RB: ["WR", "CB"], WR: ["RB", "CB", "TE"], TE: ["OT", "WR"], OT: ["IOL", "TE"], IOL: ["OT", "DT"], EDGE: ["LB", "DT"], DT: ["EDGE", "IOL"], LB: ["S", "EDGE"], CB: ["S", "WR"], S: ["CB", "LB"], K: ["P"], P: ["K"] };
  const FOCUS_BY = (pos) => SK.filter(([k]) => k !== "dura");
  // [name, min weeks, max weeks, severity 0-2, weight]
  const INJ = [
    ["a concussion", 1, 3, 0, 7], ["a hamstring strain", 2, 4, 0, 9], ["a high ankle sprain", 4, 6, 1, 6], ["a low ankle sprain", 1, 3, 0, 9],
    ["an MCL sprain", 2, 6, 0, 6], ["a meniscus tear", 4, 8, 1, 4], ["a torn ACL", 40, 52, 2, 2], ["a torn Achilles", 40, 52, 2, 1],
    ["a torn labrum", 18, 26, 2, 1.5], ["a broken collarbone", 6, 10, 1, 2], ["turf toe", 2, 6, 0, 4], ["a Lisfranc injury", 18, 26, 2, 1], ["a back and hip strain", 3, 8, 0, 4],
  ];
  const LEGENDS = {
    QB: ["Tom Brady", "passYds", 89214, "Passing yards"], RB: ["Emmitt Smith", "ydsR", 18355, "Rushing yards"], WR: ["Jerry Rice", "recYds", 22895, "Receiving yards"],
    TE: ["Jerry Rice", "recYds", 22895, "Receiving yards (league record)"], EDGE: ["Bruce Smith", "sacks", 200, "Sacks"], DT: ["Bruce Smith", "sacks", 200, "Sacks"],
    LB: ["Bruce Smith", "sacks", 200, "Sacks"], CB: ["Paul Krause", "int", 81, "Interceptions"], S: ["Paul Krause", "int", 81, "Interceptions"],
  };
  const BENCH = { QB: ["passYds", 60000], RB: ["ydsR", 12000], WR: ["recYds", 14000], TE: ["recYds", 9000], EDGE: ["sacks", 120], DT: ["sacks", 70], LB: ["tkl", 1100], CB: ["int", 40], S: ["int", 40], K: ["fgm", 450], OT: ["g", 220], IOL: ["g", 220], P: ["g", 240] };
  const AGENT_FIRST = ["Marc", "Rich", "Leon", "Dana", "Todd", "Vince", "Sam", "Rita", "Omar", "Jeff", "Nora", "Curtis"];
  const AGENT_LAST = ["Stein", "Callahan", "Reyes", "Whitfield", "Brooks", "Falk", "Mason", "Kerr", "Solomon", "Diaz", "Bennett", "Ross"];
  const BOUNDS = [32, 64, 100, 138, 178, 220, 257];
  const PICKSAL = (p) => (p <= 32 ? Math.round(14300000 * Math.pow(0.96, p - 1)) : Math.max(1090000, Math.round(4040000 * Math.pow(0.9951, p - 32))));
  const FASAL = (o, pos) => cl(1300000 * Math.exp((o - 55) * 0.0885) * (POSM[pos] || 0.4), 1300000, 64000000);
  const CAP = (year) => Math.round(301200000 * Math.pow(1.065, year - 2026));
  const MINSAL = (yrs) => [885000, 1005000, 1075000, 1145000, 1215000, 1215000, 1215000, 1300000][Math.min(7, Math.max(0, yrs))];
  const roundOf = (p) => BOUNDS.findIndex((b) => p <= b) + 1;
  const COLLEGES = () => (DATA().colleges && DATA().colleges.length ? DATA().colleges : ["State University"]);

  // ------------------------------------------------------------------ state
  const norm = (n) => {
    if (!n.pos || !W[n.pos]) n.pos = "QB";
    if (!n.sk || typeof n.sk !== "object") n.sk = {};
    SK.forEach(([k]) => { if (!(Number(n.sk[k]) > 0)) n.sk[k] = 40; });
    ["seasons", "awards", "past", "history"].forEach((k) => { if (!Array.isArray(n[k])) n[k] = []; });
    ["champs", "probowls", "allpro", "yrsPro", "concussions"].forEach((k) => { if (!(n[k] > 0)) n[k] = 0; });
    if (!n.cool || typeof n.cool !== "object") n.cool = {};
    if (n.fit == null) n.fit = 70;
    if (n.trust == null) n.trust = 55;
    if (n.fame == null) n.fame = 6;
    if (n.hype == null) n.hype = 0;
    if (n.pot == null) n.pot = 70;
    return n;
  };
  const N = () => {
    if (!state.nfl || typeof state.nfl !== "object") state.nfl = {};
    const n = state.nfl;
    if (n.active == null) n.active = false;
    if (n.retired == null) n.retired = false;
    return norm(n);
  };
  const on = () => !!(state.nfl && state.nfl.active && !state.nfl.retired);
  const bodyOf = () => {
    const b = state.body;
    if (!b || !b.ready || !b.hp) return null;
    return { h: b.hp, w: b.wp };
  };
  function bodyEdge(n) {
    const b = bodyOf();
    if (!b) return 0;
    const dh = b.h - H_IDEAL[n.pos];
    const dw = b.w - W_IDEAL[n.pos];
    const bmi = b.w / Math.pow(b.h / 100, 2);
    let e = dh >= 0 ? Math.min(dh, 12) * 0.35 : dh * 0.65;
    e += cl(dw / 6, -6, 6);
    e -= Math.max(0, bmi - 34) * 0.9;
    e -= Math.max(0, 23 - bmi) * 0.8;
    return Math.round(cl(e, -22, 10));
  }
  const ovr = (n) => {
    const w = W[n.pos] || W.QB;
    let s = 0, t = 0;
    Object.keys(w).forEach((k) => { if (w[k] > 0) { s += (Number(n.sk[k]) || 0) * w[k]; t += w[k]; } });
    return cl(Math.round(s / t) + bodyEdge(n), 15, 99);
  };
  function bestPosFor() {
    const b = bodyOf();
    if (!b) return null;
    return POSK.slice().sort((x, y) => Math.abs(b.h - H_IDEAL[x]) + Math.abs(b.w - W_IDEAL[x]) * 0.5 - (Math.abs(b.h - H_IDEAL[y]) + Math.abs(b.w - W_IDEAL[y]) * 0.5))[0];
  }
  // soft caps from the body: a 175 cm QB tops out his arm, a 170 kg DT is never fast
  function skCap(n, k) {
    const b = bodyOf();
    if (!b) return 100;
    const bmi = b.w / Math.pow(b.h / 100, 2);
    if (k === "spd") return Math.round(cl(99 - Math.max(0, bmi - 38) * 5, 55, 100));
    if (k === "arm" && n.pos === "QB" && b.h < 182) return Math.round(cl(90 + (b.h - 175) * 1.2, 75, 100));
    return 100;
  }
  const setSk = (n, k, v) => { n.sk[k] = cl(Math.round(v), 15, skCap(n, k)); };
  const addSk = (n, k, d) => setSk(n, k, (Number(n.sk[k]) || 40) + d);
  const tm = (n) => (n.team ? TEAM(n.team) : null);
  const stageName = (n) => (n.stage === "hs" ? "High school" : n.stage === "college" ? n.school || "College" : n.stage === "pro" ? (tm(n) ? tm(n).name : "Free agent") : "Draft");
  const role = (n) => {
    const o = ovr(n);
    const adj = (n.trust - 50) / 10 + (n.pickNo && n.pickNo <= 32 && n.yrsPro <= 2 ? 5 : 0) + (n.stage === "hs" ? 8 : 0);
    const st = START[n.pos];
    return o + adj >= st ? "Starter" : o + adj >= st - 8 ? "Rotation" : "Backup";
  };
  const RF = { Starter: 1, Rotation: 0.55, Backup: 0.2 };
  const lvlOf = (n) => (n.stage === "pro" ? 1 : n.stage === "college" ? 1.1 : 1.22);

  // ------------------------------------------------------------------ league: ratings, schedule, standings, playoffs
  function league() {
    const n = N();
    if (!n.lg) {
      n.lg = {};
      D().forEach((t) => (n.lg[t.abbr] = { str: t.rep + ri(-4, 4), w: 8, l: 9, rank: 0 }));
      rank();
    }
    return n.lg;
  }
  function rank() {
    const lg = N().lg;
    Object.keys(DATA().divisions).forEach((d) => {
      DATA().divisions[d].slice().sort((a, b) => lg[b].w - lg[a].w || lg[b].str - lg[a].str + gauss()).forEach((ab, i) => (lg[ab].rank = i + 1));
    });
  }
  const divList = (conf) => ["East", "North", "South", "West"].map((s) => DATA().divisions[conf + " " + s] || []);
  function byRank(list) {
    const lg = league();
    return list.slice().sort((a, b) => (lg[a].rank || 9) - (lg[b].rank || 9) || lg[b].str - lg[a].str);
  }
  // 17-game formula: 6 division, 4 intra-conference rotation (3 yr), 4 inter-conference rotation (4 yr), 2 same-place, 1 extra inter-conference
  function buildSchedule(year) {
    const games = [];
    const add = (h, a) => games.push({ h, a });
    const P3 = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
    ["AFC", "NFC"].forEach((conf) => {
      const dv = divList(conf).map(byRank);
      dv.forEach((d) => { for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { add(d[i], d[j]); add(d[j], d[i]); } });
      const pairs = P3[year % 3];
      pairs.forEach(([a, b]) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) ((i + j + year) % 2 ? add(dv[a][i], dv[b][j]) : add(dv[b][j], dv[a][i])); });
      const [p0, p1] = pairs;
      for (let i = 0; i < 4; i++) {
        p0.forEach((a, ai) => p1.forEach((b, bi) => ((i + ai + bi + year) % 2 ? add(dv[a][i], dv[b][i]) : add(dv[b][i], dv[a][i]))));
      }
    });
    const A = divList("AFC").map(byRank), Nn = divList("NFC").map(byRank);
    const s4 = year % 4, s17 = (s4 + 1 + (year % 3)) % 4;
    for (let a = 0; a < 4; a++) {
      const b = (a + s4) % 4;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) ((i + j + year) % 2 ? add(A[a][i], Nn[b][j]) : add(Nn[b][j], A[a][i]));
      const c = (a + s17) % 4;
      for (let i = 0; i < 4; i++) (year % 2 ? add(A[a][i], Nn[c][i]) : add(Nn[c][i], A[a][i]));
    }
    return games;
  }
  const eff = (lg, a, your, boost) => lg[a].str + (a === your ? boost : 0);
  const pWin = (d) => 1 / (1 + Math.exp(-d / 6));
  function playGame(lg, a, b, your, boost, homeA) {
    const d = eff(lg, a, your, boost) - eff(lg, b, your, boost) + (homeA ? 2.5 : 0);
    const win = rnd() < pWin(d);
    const m = Math.max(1, Math.round(Math.abs(gauss()) * 8 + 3));
    const wp = ri(17, 38);
    return { aWin: win, wp: Math.max(wp, m + 3), lp: Math.max(0, Math.max(wp, m + 3) - m), p: pWin(d) };
  }
  function simSeason(your, boost) {
    const lg = league();
    const year = yr();
    D().forEach((t) => { const e = lg[t.abbr]; e.str = cl(e.str + (t.rep - e.str) * 0.25 + gauss() * 3.2, 30, 97); e.w = 0; e.l = 0; e.dw = 0; e.dl = 0; e.cw = 0; e.pf = 0; e.pa = 0; });
    const sched = buildSchedule(year);
    const mine = [];
    const divOf = (ab) => TEAM(ab).div;
    sched.forEach((g) => {
      const r = playGame(lg, g.h, g.a, your, boost, true);
      const w = r.aWin ? g.h : g.a, l = r.aWin ? g.a : g.h;
      lg[w].w++; lg[l].l++;
      lg[w].pf += r.wp; lg[w].pa += r.lp; lg[l].pf += r.lp; lg[l].pa += r.wp;
      if (divOf(w) === divOf(l)) { lg[w].dw++; lg[l].dl++; }
      if (TEAM(w).conf === TEAM(l).conf) lg[w].cw++;
      if (g.h === your || g.a === your) mine.push({ opp: g.h === your ? g.a : g.h, home: g.h === your, win: w === your, us: w === your ? r.wp : r.lp, them: w === your ? r.lp : r.wp });
    });
    // your week-by-week order, with a bye in weeks 5-14
    mine.sort(() => rnd() - 0.5);
    const bye = ri(5, 14);
    mine.forEach((g, i) => (g.wk = i + 1 >= bye ? i + 2 : i + 1));
    const out = { seeds: { AFC: [], NFC: [] }, rounds: {}, games: mine, champ: null, sbLoser: null, po: [], bye };
    const tb = (a, b) => lg[b].w - lg[a].w || lg[b].dw - lg[a].dw || lg[b].cw - lg[a].cw || lg[b].pf - lg[b].pa - (lg[a].pf - lg[a].pa) || rnd() - 0.5;
    ["AFC", "NFC"].forEach((conf) => {
      const winners = divList(conf).map((d) => d.slice().sort(tb)[0]);
      const rest = D().filter((t) => t.conf === conf && !winners.includes(t.abbr)).map((t) => t.abbr).sort(tb);
      out.seeds[conf] = [...winners.sort(tb), ...rest.slice(0, 3)];
      out.seeds[conf].forEach((a) => (out.rounds[a] = 0));
    });
    const poGame = (a, b, conf, label, home) => {
      const r = playGame(lg, a, b, your, boost, home);
      const w = r.aWin ? a : b, l = r.aWin ? b : a;
      out.rounds[w] = (out.rounds[w] || 0) + 1;
      if (a === your || b === your) out.po.push({ label, opp: a === your ? b : a, home: a === your && home, win: w === your, us: w === your ? r.wp : r.lp, them: w === your ? r.lp : r.wp });
      return { w, l, p: r.p };
    };
    const seedOf = {};
    ["AFC", "NFC"].forEach((c) => out.seeds[c].forEach((a, i) => (seedOf[a] = i + 1)));
    const confs = {};
    ["AFC", "NFC"].forEach((conf) => {
      const s = out.seeds[conf];
      let live = [s[0]];
      const wc = [[s[1], s[6]], [s[2], s[5]], [s[3], s[4]]];
      wc.forEach(([h, a]) => live.push(poGame(h, a, conf, "Wild Card", true).w));
      live.sort((a, b) => seedOf[a] - seedOf[b]);
      const nx = [poGame(live[0], live[3], conf, "Divisional", true).w, poGame(live[1], live[2], conf, "Divisional", true).w];
      live = nx.sort((a, b) => seedOf[a] - seedOf[b]);
      confs[conf] = poGame(live[0], live[1], conf, conf + " Championship", true).w;
    });
    const sbA = confs.AFC, sbB = confs.NFC;
    out.sb = { a: sbA, b: sbB };
    const r = poGame(sbA, sbB, "SB", "Super Bowl", false);
    out.champ = r.w;
    out.sbLoser = r.l;
    out.sbP = { your: sbA === your || sbB === your, pYou: sbA === your ? r.p : sbB === your ? 1 - r.p : 0.5 };
    rank();
    out.made = !!seedOf[your];
    out.seed = seedOf[your] || 0;
    return out;
  }

  // ------------------------------------------------------------------ stats
  function lineOf(n, games, extra) {
    const o = ovr(n);
    const r = role(n);
    const rf = RF[r] * (0.9 + rnd() * 0.2) * lvlOf(n) * (extra && extra.mult ? extra.mult : 1);
    const f = o / 70;
    const p = n.pos;
    const g = games;
    const st = {};
    const R = (v) => Math.max(0, Math.round(v));
    if (p === "QB") {
      st.att = R(g * 33 * (0.5 + 0.5 * rf) + gauss() * 8);
      st.cmp = R(st.att * cl(0.52 + (o - 60) * 0.0045 + gauss() * 0.015, 0.46, 0.76));
      st.passYds = Math.min(5477, R(g * 220 * f * rf + gauss() * 90));
      st.passTD = Math.min(55, R(g * 1.6 * Math.pow(f, 1.7) * rf + gauss() * 2));
      st.int = R(g * 0.5 * Math.max(0.3, 1.7 - f) * Math.min(1, rf + 0.3) + gauss());
      st.rushYds = R(g * 14 * (n.sk.spd / 70) * (0.5 + rf * 0.5));
      st.sacks = R(g * 2 * (r === "Starter" ? 1 : 0.4) * cl(1.3 - f * 0.3, 0.5, 1.5));
      st.rating = f1(cl(60 + (o - 60) * 1.0 + gauss() * 3, 40, 125));
    } else if (p === "RB") {
      st.car = R(g * 14 * (0.3 + 0.7 * rf));
      st.ydsR = Math.min(2105, R(g * 72 * Math.pow(f, 1.5) * rf + gauss() * 60));
      st.tdR = R(g * 0.55 * Math.pow(f, 1.6) * rf + gauss());
      st.rec = R(g * 2.2 * f * rf * (n.sk.cat / 70));
      st.recYds = R(st.rec * 7.5);
      st.fum = R(g * 0.07 + gauss() * 0.4);
    } else if (p === "WR" || p === "TE") {
      const te = p === "TE";
      st.tgt = R(g * (te ? 5.4 : 7) * rf + gauss() * 8);
      st.rec = R(g * (te ? 3.6 : 4.6) * Math.pow(f, 1.3) * rf + gauss() * 4);
      st.recYds = Math.min(1964, R(g * (te ? 42 : 62) * Math.pow(f, 1.5) * rf + gauss() * 90));
      st.recTD = R(g * (te ? 0.33 : 0.42) * Math.pow(f, 1.8) * rf + gauss() * 1.4);
      st.drops = R(g * 0.22 * (1.5 - n.sk.cat / 80));
    } else if (p === "OT" || p === "IOL") {
      st.gs = R(g * (r === "Starter" ? 1 : 0.3));
      st.sacksAll = R(g * 0.3 * Math.max(0.2, 1.7 - f) * RF[r] + gauss());
      st.pen = R(g * 0.22 * (1.6 - n.sk.iq / 80));
      st.grade = f1(cl(o * 0.92 + gauss() * 3, 40, 99));
    } else if (p === "EDGE" || p === "DT") {
      const e = p === "EDGE";
      st.tkl = R(g * (e ? 3.2 : 3) * f * rf + gauss() * 4);
      st.sacks = f1(Math.min(22.5, Math.max(0, g * (e ? 0.62 : 0.32) * Math.pow(f, 2.2) * rf + gauss() * 1.6)));
      st.tfl = R(g * (e ? 1 : 0.7) * Math.pow(f, 1.6) * rf + gauss() * 1.4);
      st.ff = R(g * 0.1 * Math.pow(f, 2) * rf + gauss() * 0.7);
    } else if (p === "LB") {
      st.tkl = R(g * 7.5 * f * rf + gauss() * 8);
      st.sacks = f1(Math.max(0, g * 0.22 * Math.pow(f, 2.2) * rf + gauss()));
      st.int = R(g * 0.1 * Math.pow(f, 2) * rf + gauss() * 0.6);
      st.pd = R(g * 0.3 * f * rf + gauss());
    } else if (p === "CB" || p === "S") {
      const s = p === "S";
      st.tkl = R(g * (s ? 5.2 : 3.2) * f * rf + gauss() * 5);
      st.int = R(g * (s ? 0.18 : 0.22) * Math.pow(f, 2) * rf + gauss() * 0.8);
      st.pd = R(g * (s ? 0.6 : 0.9) * Math.pow(f, 1.8) * rf + gauss() * 1.6);
      st.defTD = R(g * 0.04 * rf + gauss() * 0.3);
    } else if (p === "K") {
      const fga = R(g * 1.8 * rf + gauss() * 3);
      const pct = cl((74 + (n.sk.leg - 60) * 0.4 + gauss() * 3) / 100, 0.6, 0.97);
      st.fga = fga; st.fgm = R(fga * pct); st.xp = R(g * 2.4 * rf * 0.96); st.long = R(cl(48 + (n.sk.leg - 50) * 0.3 + ri(-2, 4), 38, 70));
    } else {
      st.punts = R(g * 4.2 * rf); st.avg = f1(cl(41 + (n.sk.leg - 50) * 0.2 + gauss() * 1.2, 36, 52)); st.in20 = R(st.punts * cl(0.38 + (n.sk.leg - 55) * 0.003, 0.2, 0.55));
    }
    return { yr: yr(), age: state.age, pos: p, team: n.team || n.school || "HS", g, role: r, ovr: o, st };
  }
  const statText = (p, st) => {
    if (p === "QB") return `${st.cmp}/${st.att} · ${st.passYds} yds · ${st.passTD} TD · ${st.int} INT · rating ${st.rating}`;
    if (p === "RB") return `${st.car} car · ${st.ydsR} yds · ${st.tdR} TD · ${st.rec} rec · ${st.recYds} rec yds`;
    if (p === "WR" || p === "TE") return `${st.rec} rec · ${st.recYds} yds · ${st.recTD} TD`;
    if (p === "OT" || p === "IOL") return `${st.gs} starts · ${st.sacksAll} sacks allowed · ${st.pen} penalties · grade ${st.grade}`;
    if (p === "EDGE" || p === "DT") return `${st.tkl} tkl · ${st.sacks} sacks · ${st.tfl} TFL · ${st.ff} FF`;
    if (p === "LB") return `${st.tkl} tkl · ${st.sacks} sacks · ${st.int} INT · ${st.pd} PD`;
    if (p === "CB" || p === "S") return `${st.tkl} tkl · ${st.int} INT · ${st.pd} PD`;
    if (p === "K") return `${st.fgm}/${st.fga} FG · long ${st.long} · ${st.xp} XP`;
    return `${st.punts} punts · ${st.avg} avg · ${st.in20} inside the 20`;
  };
  const statRows = (p, st) => {
    const r = (a) => a.map(([k, v]) => [k, String(v)]);
    if (p === "QB") return r([["Comp/Att", `${st.cmp}/${st.att}`], ["Pass yards", st.passYds], ["Pass TD", st.passTD], ["INT", st.int], ["Rating", st.rating], ["Sacks", st.sacks]]);
    if (p === "RB") return r([["Carries", st.car], ["Rush yards", st.ydsR], ["Rush TD", st.tdR], ["Receptions", st.rec], ["Rec yards", st.recYds]]);
    if (p === "WR" || p === "TE") return r([["Targets", st.tgt], ["Receptions", st.rec], ["Yards", st.recYds], ["TD", st.recTD], ["Drops", st.drops]]);
    if (p === "OT" || p === "IOL") return r([["Starts", st.gs], ["Sacks allowed", st.sacksAll], ["Penalties", st.pen], ["Pass-block grade", st.grade]]);
    if (p === "EDGE" || p === "DT") return r([["Tackles", st.tkl], ["Sacks", st.sacks], ["TFL", st.tfl], ["Forced fumbles", st.ff]]);
    if (p === "LB") return r([["Tackles", st.tkl], ["Sacks", st.sacks], ["INT", st.int], ["PD", st.pd]]);
    if (p === "CB" || p === "S") return r([["Tackles", st.tkl], ["INT", st.int], ["Pass defended", st.pd]]);
    if (p === "K") return r([["FG", `${st.fgm}/${st.fga}`], ["Long", st.long], ["XP", st.xp]]);
    return r([["Punts", st.punts], ["Average", st.avg], ["Inside 20", st.in20]]);
  };
  function careerTotals(n) {
    const tot = {};
    let g = 0;
    n.seasons.filter((s) => s.w != null).forEach((s) => {
      g += s.g;
      Object.keys(s.st || {}).forEach((k) => { if (typeof s.st[k] === "number" && !["rating", "grade", "avg", "long"].includes(k)) tot[k] = (tot[k] || 0) + s.st[k]; });
    });
    tot.g = g;
    return tot;
  }

  // ------------------------------------------------------------------ job
  function syncJob(n) {
    if (!n.active || n.stage !== "pro" || !n.contract) return;
    const t = tm(n);
    state.job = { t: n.contract.kind === "Practice squad" ? "Practice Squad Player" : "NFL Player", c: "Football", emp: t ? t.name : "NFL", pay: Math.round(n.contract.sal), icon: t ? t.logo : ICON, nfl: true, athlete: true, perf: cl(30 + ovr(n) * 0.65, 10, 99), yrs: n.contract.yrs };
    render();
  }
  const clearJob = () => { if (state.job && state.job.nfl) state.job = null; render(); };

  // ------------------------------------------------------------------ flow helpers
  function chain(steps) {
    const list = steps.filter(Boolean);
    const next = () => {
      const s = list.shift();
      if (s) { try { s(next); } catch (e) { warn("step", e); next(); } }
    };
    next();
  }
  const info = (title, lead, rows, icon, bars) => (next) => card({ iconSrc: icon || ICON, title, lead, rows: rows || [], bars: bars || [], ok: next });
  const hooks = { onRetire: [], onSeasonEnd: [], onStart: [], onEndCareer: [] };
  const fireHook = (name, ...a) => (hooks[name] || []).forEach((fn) => { try { fn(...a); } catch (e) { warn("hook " + name, e); } });
  const addHL = (n, h) => { if (!Array.isArray(n.history)) n.history = []; n.history.push({ y: yr(), ...h }); if (n.history.length > 60) n.history.shift(); };


  // ------------------------------------------------------------------ agent and contracts
  function ensureAgent(n) {
    if (!n.agent || typeof n.agent !== "object") n.agent = {};
    const a = n.agent;
    if (!a.name) a.name = pick(AGENT_FIRST) + " " + pick(AGENT_LAST);
    if (!(a.skill >= 1)) a.skill = ri(35, 95);
    a.fee = 0.03; // the CBA caps it at 3%
    if (!(a.earned >= 0)) a.earned = 0;
    return a;
  }
  // apy = average per year. A signing bonus is paid in cash when you sign; the rest is paid as salary every year.
  function signDeal(n, t, c) {
    n.team = t.abbr;
    n.stage = "pro";
    const a = ensureAgent(n);
    const apy = Math.round(c.apy);
    const b = c.bonusPct != null ? c.bonusPct : 0.3;
    const total = apy * c.yrs;
    const bonus = Math.round(total * b);
    const fee = Math.round(total * a.fee);
    a.earned += fee;
    n.contract = { yrs: c.yrs, apy, sal: Math.max(1, Math.round(apy * (1 - b))), gross: apy, bonus, fee, kind: c.kind || "Contract", rookie: !!c.rookie, guaranteed: c.guaranteed != null ? c.guaranteed : 0.4, optionUsed: !!c.optionUsed, tag: !!c.tag, signed: yr() };
    if (bonus > fee) addMoney(bonus - fee);
    syncJob(n);
    return n.contract;
  }
  const ensureRival = (n) => {
    if (!n.rival) n.rival = { name: pick(DATA().first) + " " + pick(DATA().last), pos: n.pos, yr: yr() };
    return n.rival;
  };
  function endCareer(n, how) {
    let kept = false;
    fireHook("onEndCareer", n, how, { keep() { kept = true; } });
    if (kept) return;
    n.retired = true;
    n.active = false;
    clearJob();
    if (!n.legacy || n.legacy.y !== yr()) {
      const sc = legacy(n);
      n.legacy = { score: sc, hof: false, how: how || "retired", y: yr(), champs: n.champs, hofYear: yr() + 5, voted: false };
    }
  }

  // ------------------------------------------------------------------ start
  function startCareer() {
    const n = N();
    if (n.active && !n.retired) return openNfl();
    if (state.prison) return note("NFL Career", "You cannot start from prison.");
    if (state.age < 14) return note("NFL Career", "You need to be 14 or older to join a team.");
    if (state.age > 28) return note("NFL Career", "It is too late to start a playing career.");
    if (window.FL_CAREERS && !window.FL_CAREERS.canStart("Pro Athlete")) return;
    if (state.job && state.job.athlete && !state.job.nfl) return note("NFL Career", "You are already a pro athlete.");
    if (state.nba && state.nba.active && !state.nba.retired) return note("NFL Career", "You are already building an NBA career. One sport at a time.");
    if (window.FL_TRACK && window.FL_TRACK.on && window.FL_TRACK.on()) return note("NFL Career", "You are already building a track and field career. One sport at a time.");
    const b = bodyOf();
    const best = bestPosFor();
    card({
      iconSrc: ICON, title: "NFL Career",
      lead: b ? `Pick your position. At ${b.h} cm and ${b.w} kg your body fits ${POSN[best].toLowerCase()} best. Size matters a lot here: a lineman cannot be 75 kg and a corner cannot be 150.` : "Pick your position. From here it is high school, college, the draft and, if you are good enough, the league.",
      choices: [...POSK.map((k) => [POSN[k] + (best === k ? " (best fit)" : ""), () => begin(k)]), ["Not now", () => {}]],
    });
  }
  function begin(pos) {
    const old = state.nfl && state.nfl.retired ? state.nfl.legacy : null;
    const past = state.nfl && Array.isArray(state.nfl.past) ? state.nfl.past.slice() : [];
    if (state.nfl && state.nfl.retired && state.nfl.seasons && state.nfl.seasons.length) past.push({ y: old ? old.y : yr(), pos: state.nfl.pos, seasons: state.nfl.seasons.length, champs: state.nfl.champs, probowls: state.nfl.probowls, how: old ? old.how : "retired" });
    state.nfl = { active: true, retired: false, pos, stage: "hs", sk: {}, seasons: [], awards: [], past, champs: 0, probowls: 0, allpro: 0, trust: 55, fame: 6, hype: 0, inj: null, trainLeft: 4, intLeft: 2, last: state.age - 1, yrsPro: 0, lg: null, cool: {}, concussions: 0 };
    const n = state.nfl;
    const hl = (Number(state.stats && state.stats.Health) || 55) / 100;
    const sm = (Number(state.stats && state.stats.Smarts) || 50) / 100;
    const base = 30 + (state.age - 14) * 3.2 + hl * 10 + ri(0, 8);
    n.pot = cl(Math.round(70 + Math.pow(rnd(), 1.2) * 40 + sm * 6 + gauss() * 3), 60, 100);
    SK.forEach(([k]) => {
      const w = W[pos][k];
      let v = base + gauss() * 4;
      if (w >= 1.2) v += ri(4, 12);
      else if (w >= 0.5) v += ri(0, 6);
      else if (w > 0) v -= ri(0, 6);
      else v = 56;
      n.sk[k] = cl(Math.round(v), 15, 85);
    });
    n.sk.dura = cl(Math.round(52 + hl * 28 + ri(-8, 8)), 25, 90);
    n.sk.lead = cl(ri(35, 62), 20, 90);
    n.fit = cl(55 + hl * 35);
    if (state.age >= 18) { n.stage = state.age <= 21 ? "college" : "undrafted"; n.collegeYr = state.age - 17; }
    sayIt("I decided to chase an NFL career.");
    snd("achievement");
    fireHook("onStart", n);
    if (n.stage === "college") return collegeOffers(() => openNfl());
    if (n.stage === "undrafted") return undraftedTryout();
    card({ iconSrc: ICON, title: "Varsity tryouts", lead: `You make the varsity team as a ${POSN[pos].toLowerCase()}. Train hard, play well and the recruiters will come.`, ok: () => openNfl() });
  }

  // ------------------------------------------------------------------ college
  const presOf = (c) => { const i = COLLEGES().indexOf(c); return i < 0 ? 30 : Math.round(96 - i * 1.4); };
  function collegeOffers(next) {
    const n = N();
    const appeal = ovr(n) + n.hype * 0.4 + n.fame * 0.2 + (n.cap4 ? -6 : 0);
    const count = appeal < 45 ? 1 : appeal < 58 ? 2 : appeal < 72 ? 3 : appeal < 86 ? 4 : 5;
    const ceil = Math.min(99, 22 + (appeal - 30) * 1.45);
    let pool = COLLEGES().filter((c) => presOf(c) <= ceil && presOf(c) >= ceil - 40);
    if (pool.length < count) pool = COLLEGES().filter((c) => presOf(c) <= ceil + 12);
    let opts = pool.sort(() => rnd() - 0.5).slice(0, count).map((c) => ({ c, pres: presOf(c) }));
    if (appeal < 40 || !opts.length) opts = [{ c: "Metro Community College", pres: 25 }];
    opts.sort((x, y) => y.pres - x.pres);
    const stars = appeal >= 90 ? "five-star" : appeal >= 72 ? "four-star" : appeal >= 55 ? "three-star" : "two-star";
    card({
      iconSrc: ICON, title: "Signing day",
      lead: `Recruiting services rank you a ${stars} ${POSN[n.pos].toLowerCase()}. ` + (appeal >= 86 ? "Blue bloods are sitting in your living room." : appeal >= 58 ? "Several programs have been on your film all season." : appeal >= 40 ? "A couple of schools want you." : "Not many scouts came to your games."),
      rows: [["Your pull", String(Math.round(appeal))], ["Offers", String(opts.length)]],
      choices: opts.map((o) => [`${o.c} (prestige ${o.pres})`, () => {
        n.school = o.c; n.pres = o.pres; n.stage = "college"; n.collegeYr = n.collegeYr || 1; n.trust = 55;
        sayIt(`I committed to play college football at ${o.c}.`);
        next();
      }]),
    });
  }
  function undraftedTryout() {
    const n = N();
    const o = ovr(n);
    card({
      iconSrc: ICON, title: "Open tryout",
      lead: "No college, no draft. You pay your own way to a rookie minicamp tryout. A few scouts are watching.",
      rows: [["Your overall", String(o)]],
      choices: [["Go for it", () => {
        if (ch(cl((o - 45) / 40, 0.05, 0.75))) { n.pickNo = 0; udfaSign(n, () => openNfl()); }
        else { endCareer(n, "no offers"); note("No offers", "Nobody called. The dream ends here, for now."); }
      }], ["Walk away", () => endCareer(n, "walked away")]],
    });
  }
  function udfaSign(n, cb) {
    const t = pick(D());
    n.pickNo = 0;
    signDeal(n, t, { yrs: 3, apy: Math.round(MINSAL(0) * ifx()), kind: "Undrafted free agent", rookie: true, bonusPct: 0.03, guaranteed: 0.03 });
    ensureRival(n);
    sayIt(`I signed with the ${t.name} as an undrafted free agent.`);
    card({ iconSrc: t.logo, title: "Undrafted free agent", lead: `The ${t.name} sign you as a UDFA. It is not guaranteed, but you are in the building. Every year over 100 UDFAs make an opening-day roster.`, ok: cb || (() => openNfl()) });
  }

  // ------------------------------------------------------------------ combine and draft
  function combineStep(n, next) {
    card({
      iconSrc: ICON, title: "NFL Scouting Combine",
      lead: "Indianapolis, February. 330 prospects, 40-yard dash, bench press, vertical, cones and interviews. The drills do not predict much, but the scouts watch every rep.",
      choices: [
        ["Do every drill", () => {
          const o = ovr(n);
          const g = (n.sk.spd * 0.4 + n.sk.pwr * 0.2 + o * 0.4) + gauss() * 12;
          const d = (g - 55) / 4;
          n.hype += d;
          note("Combine", d > 4 ? "You run and jump out of the building. The internet loves it." : d < -3 ? "A bad 40 and a worse vertical. The memes are brutal." : "A solid week. No surprises.", next);
        }],
        ["Positional drills only", () => { n.hype += 1; note("Combine", "You skip the track events. Safe, and a little boring.", next); }],
      ],
    });
  }
  function runDraft(n) {
    const o = ovr(n);
    const score = o + (n.pot - o) * 0.35 + n.hype * 0.25 + (n.fame - 10) * 0.1 + (DRAFTVAL[n.pos] || 0) + gauss() * 3;
    const cls = Array.from({ length: 330 }, () => 36 + Math.abs(gauss()) * 17 + rnd() * 14);
    const pickNo = 1 + cls.filter((v) => v > score).length;
    n.drafted = true;
    n.college = n.school || "";
    n.stage = "draft";
    if (pickNo > 257) {
      sayIt("I went undrafted in the NFL draft.");
      return card({
        iconSrc: ICON, title: "Draft night",
        lead: "Seven rounds are over and your name never came up. Your phone starts ringing at the end of round seven: teams want to sign you as a free agent.",
        choices: [["Sign as an undrafted free agent", () => {
          if (o < 48 && ch(0.5)) { endCareer(n, "no team after the draft"); return note("No team", "Nobody picked up your contract. It is over."); }
          udfaSign(n, () => chain([(nx) => draftEvent(n, nx), (nx) => { n.stage = "pro"; nx(); }, () => openNfl()]));
        }], ["Walk away", () => endCareer(n, "walked away")]],
      });
    }
    const lg = league();
    const order = D().map((t) => t.abbr).sort((a, b) => (lg[a].w + (lg[a].w === lg[b].w ? rnd() * 0.5 : 0)) - (lg[b].w + (lg[a].w === lg[b].w ? rnd() * 0.5 : 0)));
    const round = roundOf(pickNo);
    const prev = round > 1 ? BOUNDS[round - 2] : 0;
    const slot = pickNo - prev - 1;
    const t = TEAM(slot < 32 ? order[slot] : pick(order));
    n.pickNo = pickNo; n.round = round;
    const first = pickNo <= 32;
    const apy = Math.round(PICKSAL(pickNo) * ifx());
    const c = signDeal(n, t, { yrs: 4, apy, kind: first ? "Rookie contract (first round)" : `Rookie contract (round ${round})`, rookie: true, bonusPct: first ? 0.62 : round <= 2 ? 0.28 : 0.08, guaranteed: first ? 1 : round === 2 ? 0.7 : 0.35 });
    ensureRival(n);
    n.fame = cl(n.fame + (first ? Math.max(5, 35 - pickNo) : 4));
    snd("achievement");
    sayIt(`I was drafted ${ord(pickNo)} overall by the ${t.name}.`);
    stat("Happiness", 8);
    addHL(n, { type: "draft", text: `Drafted #${pickNo} by the ${t.name}` });
    card({
      iconSrc: t.logo, title: `Pick #${pickNo} · Round ${round}`,
      lead: `With the ${ord(pickNo)} pick in the NFL draft, the ${t.name} select you. ${pickNo === 1 ? "The first name called. You are the face of the league." : pickNo <= 10 ? "Top ten. Your family is losing it." : first ? "First round. The green room erupts." : round <= 3 ? "Day two. A real chance to start." : "Day three. A long shot, but you are in."}`,
      rows: [["Team", t.name], ["Contract", `${c.yrs} yr · ${money(c.apy)}/yr · ${Math.round(c.guaranteed * 100)}% guaranteed`], ["Signing bonus", money(c.bonus)], ["Salary cap", money(CAP(yr()))]],
      ok: () => chain([(nx) => draftEvent(n, nx), (nx) => { n.stage = "pro"; n.team = t.abbr; syncJob(n); nx(); }, () => openNfl()]),
    });
  }
  function draftEvent(n, next) {
    if (!ch(0.55)) return next();
    const pool = evPool(n, "draft");
    if (!pool.length) return next();
    runEvent(n, pick(pool), next);
  }

  // ------------------------------------------------------------------ yearly
  const growth = (n) => {
    const a = state.age;
    const o = ovr(n);
    const [p0, p1] = PEAK[n.pos];
    if (n.pot < 100 && o >= n.pot - 2 && a <= 30 && ch(0.5)) n.pot = Math.min(100, n.pot + 1);
    let g;
    if (a < p0) g = (n.pot - o) * 0.35 + rnd() * 1.8;
    else if (a <= p1) g = (n.pot - o) * 0.12 + gauss() * 0.7;
    else g = -(0.6 + rnd() * 1.4) - (a - p1) * 0.1;
    if (n.fit < 40) g -= 1;
    SK.forEach(([k]) => {
      if (k === "lead" || k === "dura") return;
      const off = !(W[n.pos][k] > 0);
      let d = (g + gauss() * 0.8) * (off ? 1 : 1);
      if ((k === "spd" || k === "elu") && a > p1) d -= 1;
      if (k === "iq" && a < 31) d += 0.6;
      if (k === "leg" && a > p1 && (n.pos === "K" || n.pos === "P")) d = d * 0.4;
      addSk(n, k, d);
    });
    n.sk.dura = cl(Math.round(n.sk.dura + (a > p1 ? -1.2 : 0.2) + gauss() * 0.4), 15, 100);
    n.sk.lead = cl(Math.round(n.sk.lead + (n.stage === "pro" ? 1.3 : 0.5) + gauss() * 0.5), 15, 100);
  };
  function injuryRoll(n) {
    let missed = 0;
    if (n.inj) {
      missed = Math.min(17, n.inj.left);
      n.inj.left -= 17 + 22;
      if (n.inj.left <= 0) n.inj = null;
    }
    const p = cl(0.38 + (60 - n.sk.dura) / 220 + (RISK[n.pos] || 0) + n.concussions * 0.02, 0.1, 0.78);
    let got = null;
    if (!n.inj && missed === 0 && ch(p)) {
      const bag = INJ.flatMap((i) => Array(Math.round(i[4] * 2)).fill(i));
      const i = pick(bag);
      const weeks = ri(i[1], i[2]);
      const wk = ri(1, 17);
      const out = Math.min(17 - wk + 1, weeks);
      missed = out;
      n.fit = cl(n.fit - 12);
      if (weeks - out - 22 > 0) n.inj = { name: i[0], left: weeks - out - 22, sev: i[3] };
      if (i[3] >= 2) {
        ["spd", "elu", "dura"].forEach((k) => addSk(n, k, -ri(1, 3)));
      }
      if (i[0] === "a concussion") { n.concussions++; if (ch(0.5)) addSk(n, "dura", -1); }
      got = { name: i[0], weeks, wk, sev: i[3] };
    }
    return { missed: Math.min(17, missed), got };
  }
  const evPool = (n, stage) => {
    n.ovr = ovr(n);
    n.age = state.age;
    return (window.FL_NFL_EV || []).filter((e) => e.st.includes(stage) && (!e.gate || e.gate(n)) && !(e.id && n.cool[e.id] && n.cool[e.id] > yr()));
  };
  function tick() {
    if (!on() || state.dead) return hofCheck();
    const n = N();
    if (n.last === state.age) return;
    n.last = state.age;
    n.trainLeft = 6;
    n.intLeft = 2;
    const steps = [];
    if (n.stage === "hs" && state.age >= 18) {
      n.collegeYr = 1;
      steps.push((next) => collegeOffers(next));
      chain(steps);
      return;
    }
    growth(n);
    n.fit = cl(n.fit + 8 + ((Number(state.stats && state.stats.Health) || 50) - 50) / 6);
    n.hype = Math.max(0, n.hype - 3);
    if (n.stage === "hs") hsSeason(n, steps);
    else if (n.stage === "college") collegeSeason(n, steps);
    else if (n.stage === "pro") proSeason(n, steps);
    else if (n.stage === "undrafted") steps.push(() => undraftedTryout());
    steps.push((next) => { fireHook("onSeasonEnd", n); next(); });
    chain(steps);
  }
  const minorLg = (n) => { try { if (!n.lg) league(); simSeason(null, 0); } catch (e) { warn("lg", e); } };

  // ------------------------------------------------------------------ high school
  function hsSeason(n, steps) {
    minorLg(n);
    const ij = injuryRoll(n);
    const games = Math.max(2, 12 - Math.round(ij.missed * 0.7));
    const ln = lineOf(n, games);
    n.seasons.push(ln);
    const o = ovr(n);
    const hon = [];
    if (o >= 66 && ch(0.5)) hon.push("All-State");
    if (state.age >= 17 && o >= 74 && ch(0.5)) { hon.push("Army All-American"); n.hype += 14; }
    n.hype += Math.max(0, (o - 50) / 3);
    n.fame = cl(n.fame + (o - 40) / 10);
    n.trust = cl(n.trust + ri(-3, 5));
    hon.forEach((h) => n.awards.push({ y: yr(), a: h }));
    steps.push(info(`${yr()} · High school`, `${statText(n.pos, ln.st)}.${ij.got ? ` You missed time with ${ij.got.name}.` : ""}${hon.length ? ` Honors: ${hon.join(", ")}.` : ""}`, [["Games", String(games)], ["Role", ln.role], ["Overall", String(o)]], ICON));
    if (state.age >= 15 && ch(cl(0.18 + o / 350, 0.12, 0.5)) && games >= 6) steps.push((next) => clutch(n, "State final", "One drive for the state title. Everyone is watching.", 0.5, (win) => {
      if (win) { n.awards.push({ y: yr(), a: "State champions" }); n.hype += 10; n.fame = cl(n.fame + 5); stat("Happiness", 6); addHL(n, { type: "title", text: "Won the state championship" }); sayIt("I won the state championship."); }
      else { n.hype = Math.max(0, n.hype - 2); stat("Happiness", -2); }
      next();
    }));
    injuryStep(n, ij, steps);
    eventsStep(n, steps, "hs");
    if (state.age >= 17) steps.push((next) => { n.collegeYr = 1; collegeOffers(next); });
  }
  function injuryStep(n, ij, steps) {
    if (!ij.got) return;
    steps.push((next) => {
      const g = ij.got;
      const lead = `You suffer ${g.name} in Week ${g.wk}. ${g.weeks <= 6 ? `Expected out ${g.weeks} week${g.weeks === 1 ? "" : "s"}.` : g.weeks <= 30 ? `This is a long one: about ${Math.round(g.weeks / 4.3)} months.` : "A season-ending injury and then some. The rehab will test you."}${g.name === "a concussion" ? " You enter the concussion protocol: no practice until an independent neurologist clears you." : ""}`;
      card({ iconSrc: "emoji/1f3e5.png", title: "Injury report", lead, rows: [["Injury", g.name], ["Weeks out", String(g.weeks)]], ok: next });
    });
  }
  // a single decisive moment: pick the play call (risky / safe / sideline), the call and your overall move the odds, and the drive is told as a short story
  const DRIVE = {
    QB: ["Your own 25, 1:58 left, down by four. The huddle looks at you.",
      ["Take the deep shot", "You see single coverage and launch it. The ball drops into the bucket 50 yards downfield.", "You force it into double coverage and the safety jumps it."],
      ["Take what they give you", "Checkdowns, a scramble for 12 and a back-shoulder throw on third down. You march the field one chunk at a time.", "Short throws eat the clock and the drive stalls near midfield."]],
    RB: ["Fourth quarter, the offense leans on you. Third and two on their 40.",
      ["Bounce it outside", "You bounce it to the edge, beat the corner to the pylon angle and rip off 30 yards.", "The edge sets it hard. A loss of four and the punt team trots out."],
      ["Hit the hole and fall forward", "You lower your shoulder, move the chains and grind the clock down.", "The hole closes. You fall forward for a yard, one short."]],
    REC: ["Two-minute drill. The quarterback looks your way in the huddle.",
      ["Run the go route", "You win off the line, stack the corner and haul it in over your shoulder.", "The corner stays in your hip pocket and the ball falls incomplete."],
      ["Sit in the zone", "You find the soft spot on third down, catch it and get out of bounds.", "You sit down a yard short of the sticks and the clock keeps running."]],
    OL: ["Goal line, last drive. The play is coming right behind you.",
      ["Pull and lead the sweep", "You pull, find the linebacker and bury him. The back walks in behind you.", "You pull a step late and the linebacker beats you to the spot."],
      ["Down block and drive", "You drive your man three yards off the ball and the back falls in behind you.", "You win your block, but the defensive end crashes the gap."]],
    DL: ["They need a field goal to win and they are at your 40. You are lined up over the tackle.",
      ["Pin your ears back and rush", "You beat the tackle with a cross-chop and strip the ball on the way down.", "You fly upfield and they run the draw right where you were."],
      ["Play the run and keep contain", "You hold the edge, the back bounces into your arms and they lose yardage.", "You hold your gap, but the quarterback has all day and finds the open man."]],
    LB: ["Last stand. Their offense is at your 35 and needs a score.",
      ["Call the blitz", "You time the snap, shoot the A-gap untouched and drop the quarterback.", "You blitz and the tight end leaks out right where you used to be."],
      ["Drop into coverage", "You read the quarterback's eyes, sink under the crossing route and knock it away.", "You keep everything in front of you, but they dink and dunk into range."]],
    DB: ["Final drive. Their best receiver lines up across from you.",
      ["Jump the route", "You read the break, jump the out route and pick it off.", "You bite on the double move and he is behind you."],
      ["Play it safe over the top", "You stay on top, contest every throw and the clock runs out on them.", "You give the cushion and they take the underneath route, again and again."]],
    K: ["It comes down to your leg. The offense stalls at the 34. A 52-yarder, swirling wind.",
      ["Kick it as is", "You hit it pure. It splits the uprights with room to spare.", "It starts on line and the wind pushes it wide."],
      ["Ask for one more play to get closer", "They pick up eight more yards and you drill a 44-yarder.", "The extra play loses yardage and you are kicking from 55."]],
    P: ["Fourth and six at midfield, late in the fourth. Everyone expects you to punt.",
      ["Call the fake punt", "You take the snap, see the gap and run for the first down.", "They smell it out and you are dropped two yards short."],
      ["Pin them inside the 10", "You drop it at the 4 and the gunner downs it. Their offense has 96 yards to go.", "It bounces into the end zone for a touchback."]],
  };
  const DGRP = { QB: "QB", RB: "RB", WR: "REC", TE: "REC", OT: "OL", IOL: "OL", EDGE: "DL", DT: "DL", LB: "LB", CB: "DB", S: "DB", K: "K", P: "P" };
  function clutch(n, title, lead, p, cb) {
    const o = ovr(n), dr = DRIVE[DGRP[n.pos]] || DRIVE.QB;
    const pct = (x) => Math.round(cl(x, 0.06, 0.94) * 100) + "%";
    const finish = (pp, story) => {
      const win = ch(cl(pp, 0.06, 0.94));
      if (window.FL_SND) try { FL_SND.result(win); } catch {}
      note(title, `${story} ${win ? "When the clock hits zero, you are the ones celebrating." : "It is not enough. The other side walks off the winners."}`, () => cb(win, win ? 75 : 35));
    };
    const call = (play, risk) => () => {
      const ps = risk ? cl(0.3 + (o - 55) / 90, 0.15, 0.85) : cl(0.55 + (o - 55) / 120, 0.35, 0.92);
      const hit = ch(ps), sw = risk ? (hit ? 0.24 : -0.22) : hit ? 0.08 : -0.08;
      finish(p + sw, hit ? play[1] : play[2]);
    };
    card({
      iconSrc: tm(n) ? tm(n).logo : ICON, title, lead: `${lead} ${dr[0]}`,
      rows: [["Your overall", String(o)], ["Odds right now", pct(p + (o - 65) / 200)]],
      choices: [
        [`${dr[1][0]} (big risk, big reward)`, call(dr[1], true)],
        [`${dr[2][0]} (safe)`, call(dr[2], false)],
        ["Trust the call from the sideline", () => finish(p + (o - 65) / 200, "You run what the coaches call and play it straight.")],
      ],
    });
  }

  // ------------------------------------------------------------------ college
  function collegeSeason(n, steps) {
    minorLg(n);
    if (n.skipSeason) {
      n.skipSeason = false;
      steps.push(info(`${yr()} · ${n.school}`, "Redshirt year. You work with the scout team, add weight and learn the playbook.", [["Eligibility", "Preserved"]], ICON));
      n.pot = Math.min(99, n.pot + 3);
      eventsStep(n, steps, "college");
      return;
    }
    const ij = injuryRoll(n);
    const games = Math.max(2, 12 - Math.round(ij.missed * 0.7));
    const ln = lineOf(n, games);
    n.seasons.push(ln);
    const o = ovr(n);
    const hon = [];
    const title = ch(cl(0.005 + (n.pres - 40) / 700 + o / 1200, 0, 0.18));
    if (title) { hon.push("National champions"); n.awards.push({ y: yr(), a: "National champions", k: "ncaa" }); n.fame = cl(n.fame + 10); n.hype += 6; }
    if (o + gauss() * 2 >= 76 && ch(0.55)) { hon.push("All-American"); n.hype += 12; n.awards.push({ y: yr(), a: "All-American" }); }
    if (["QB", "RB", "WR"].includes(n.pos) && o + gauss() * 2 >= 88 && ch(0.35)) { hon.push("Heisman Trophy"); n.hype += 25; n.fame = cl(n.fame + 22); n.awards.push({ y: yr(), a: "Heisman Trophy", k: "heisman" }); sayIt("I won the Heisman Trophy."); }
    n.hype += Math.max(0, (o - 55) / 2.5);
    n.fame = cl(n.fame + (o - 45) / 7);
    steps.push(info(`${yr()} · ${n.school}`, `Year ${n.collegeYr}: ${statText(n.pos, ln.st)}${ij.got ? ` after ${ij.got.name}` : ""}.${hon.length ? ` ${hon.join(", ")}.` : ""}`, [["Games", String(games)], ["Role", ln.role], ["Overall", String(o)]], ICON));
    injuryStep(n, ij, steps);
    eventsStep(n, steps, "college");
    steps.push((next) => {
      const yrc = n.collegeYr;
      n.collegeYr++;
      const go = () => chain([(nx) => combineStep(n, nx), () => runDraft(n)]);
      if (yrc >= 4) return go();
      if (yrc >= 3 || (yrc >= 2 && state.age >= 20)) {
        const proj = o + (n.pot - o) * 0.35 + n.hype * 0.25 + (DRAFTVAL[n.pos] || 0);
        return card({
          iconSrc: ICON, title: "Declare for the draft?",
          lead: `The advisory board has you projected as ${proj >= 82 ? "a top-ten pick" : proj >= 72 ? "a first-round pick" : proj >= 62 ? "a day-two pick" : proj >= 52 ? "a day-three pick" : "a long shot"}. One more year of college could raise or lower that.`,
          rows: [["Overall", String(o)], ["Draft hype", String(Math.round(n.hype))]],
          choices: [["Declare", go], ["Stay in school", next]],
        });
      }
      next();
    });
  }

  // ------------------------------------------------------------------ pro season
  function boostOf(n, role_) { return (ovr(n) - 62) * IMPACT[n.pos] * RF[role_]; }
  function proSeason(n, steps) {
    ensureAgent(n); ensureRival(n);
    const t = tm(n) || pick(D());
    if (!n.team) n.team = t.abbr;
    n.yrsPro++;
    const o = ovr(n);
    const r0 = role(n);
    const ij = injuryRoll(n);
    const practice = n.contract && n.contract.kind === "Practice squad";
    const games = practice ? 0 : cl(17 - ij.missed, 0, 17);
    const res = simSeason(n.team, boostOf(n, r0));
    const lg = league();
    const w = lg[n.team].w, l = lg[n.team].l;
    const ln = lineOf(n, games, { mult: practice ? 0 : 1 });
    ln.w = w; ln.l = l; ln.rounds = res.rounds[n.team] || 0; ln.made = res.made; ln.champ = res.champ === n.team; ln.seed = res.seed;
    n.seasons.push(ln);
    n.sched = res.games;
    n.po = res.po;
    const aw = [];
    const noise = gauss() * 2.5;
    const elite = games >= 12;
    const ap = ln.st;
    const award = (key, label) => { n.awards.push({ y: yr(), a: label, k: key }); aw.push(label); if (key === "mvp") n.fame = cl(n.fame + 20); };
    const offense = OFF.includes(n.pos);
    const yds = n.pos === "QB" ? ap.passYds : n.pos === "RB" ? ap.ydsR : ap.recYds;
    const eo = o + noise;
    const scarce = n.pos === "K" || n.pos === "P" ? 0.3 : n.pos === "OT" || n.pos === "IOL" ? 0.6 : 0.8;
    if (elite && eo >= 80 && ch(scarce + 0.15)) { n.probowls++; award("probowl", "Pro Bowl"); n.fame = cl(n.fame + 4); }
    if (elite && eo >= 90 && ch(scarce * 0.8)) { n.allpro++; award("allpro", "First-team All-Pro"); }
    else if (elite && eo >= 85 && ch(scarce * 0.8)) award("allpro2", "Second-team All-Pro");
    if (n.pos === "QB" && elite && eo >= 90 && w >= 11 && ch(0.45)) award("mvp", "NFL MVP");
    else if (n.pos === "RB" && ap.ydsR >= 2000 && ch(0.5)) award("mvp", "NFL MVP");
    if (offense && n.pos !== "QB" && elite && eo >= 88 && yds >= 1300 && ch(0.35)) award("opoy", "Offensive Player of the Year");
    if (!offense && n.pos !== "K" && n.pos !== "P" && elite && eo >= 88 && ch(0.4)) award("dpoy", "Defensive Player of the Year");
    if (n.yrsPro === 1 && games >= 10 && n.pos !== "K" && n.pos !== "P" && eo >= 62 && ch(0.3)) award(offense ? "oroy" : "droy", offense ? "Offensive Rookie of the Year" : "Defensive Rookie of the Year");
    n.fame = cl(n.fame + (o - 55) / 10 + (ln.rounds >= 2 ? 2 : 0));
    n.trust = cl(n.trust + (ln.role === "Starter" ? 2 : -1) + ri(-4, 4));
    const seedTxt = res.made ? `Seed ${res.seed}` : "Missed the playoffs";
    const lastPo = res.po[res.po.length - 1];
    const exit = !lastPo ? "no playoff game" : lastPo.win ? "champions" : "lost in the " + lastPo.label + " round";
    const finishCard = (champ, lost) => (next) => {
      ln.champ = champ;
      if (champ) {
        n.champs++;
        award("champ", "Super Bowl champion");
        const mvp = n.pos === "QB" ? ovr(n) >= 82 && ch(0.55) : n.pos === "K" || n.pos === "P" ? ch(0.04) : ovr(n) >= 80 && ch(0.15);
        if (mvp && games >= 8) award("sbmvp", "Super Bowl MVP");
        n.fame = cl(n.fame + 10);
        stat("Happiness", 10);
        addHL(n, { type: "title", text: `Won the Super Bowl with the ${t.name}` });
        sayIt(`I won the Super Bowl with the ${t.name}.`);
      } else if (res.made) {
        stat("Happiness", w >= 11 ? 3 : 0);
      } else stat("Happiness", -1);
      aw.filter((a) => a !== "Super Bowl champion" && a !== "Pro Bowl").forEach((a) => sayIt(`I was named ${a}.`));
      const resTxt = champ ? "You won the Super Bowl!" : lost ? "You lost the Super Bowl." : res.made ? `${seedTxt}: ${exit}.` : "You missed the playoffs.";
      card({
        iconSrc: champ ? "emoji/1f3c6.png" : t.logo, title: `${yr()} · ${t.name}`,
        lead: `${w}-${l}${ln.made ? ` (${seedTxt})` : ""}. ${resTxt}${ij.got ? ` You missed time with ${ij.got.name}.` : ""}${aw.length ? " " + aw.join(", ") + "." : ""}`,
        rows: [["Role", ln.role], ["Games", String(games)], ...statRows(n.pos, ln.st)], ok: next,
      });
    };
    // the Super Bowl: you can play the decisive drive
    steps.push((next) => {
      if (!res.sbP.your) { finishCard(false, false)(next); return; }
      const p0 = res.sbP.pYou;
      const e = (window.FL_NFL_EV || []).find((x) => x.id === "pro-sbweek");
      const go = () => clutch(n, "Super Bowl", `${TEAM(res.sb.a).name} vs ${TEAM(res.sb.b).name}. The final drive is yours.`, p0, (win) => { finishCard(win, !win)(next); });
      if (e && ch(0.6)) runEvent(n, e, go); else go();
    });
    injuryStep(n, ij, steps);
    steps.push((next) => {
      if (!ij.got) return next();
      if (ij.got.name === "a concussion" && n.concussions >= 3) {
        return card({ iconSrc: "emoji/1f3e5.png", title: "Third concussion", lead: "The neurologist is blunt: each one is worse than the last. Retire now, or keep playing and accept the risk.", choices: [["Retire", () => retireCard(n, false)], ["Keep playing", () => { n.sk.dura = cl(n.sk.dura - 8, 15, 99); stat("Health", -4); next(); }]] });
      }
      next();
    });
    if (n.contract) {
      n.contract.yrs--;
      if (!n.contract.rookie && n.contract.kind !== "Practice squad") n.contract.sal = Math.round(n.contract.sal * 1.01);
    }
    steps.push((next) => { if (n.contract && n.contract.yrs <= 0) return contractEnd(n, next); next(); });
    steps.push((next) => {
      if (n.retired || !n.active) return next();
      if (n.contract && n.contract.yrs === 1 && !n.contract.rookie && n.contract.kind !== "Franchise tag" && ovr(n) >= 66 && ch(0.4)) return extensionOffer(n, next);
      if (n.contract && n.contract.rookie && n.contract.yrs === 1 && ovr(n) >= 70 && ch(0.5)) return extensionOffer(n, next);
      if (ch(0.08) && n.contract && !n.contract.rookie && n.yrsPro >= 2) return tradeCard(n, next);
      next();
    });
    steps.push((next) => endorseStep(n, next));
    eventsStep(n, steps, "pro");
    steps.push((next) => {
      if (n.retired || !n.active) return;
      const over = state.age - PEAK[n.pos][1];
      if ((ovr(n) < 50 && state.age >= 26 && n.yrsPro >= 3) || (over >= 3 && ch(0.18 + 0.09 * (over - 3))) || (n.yrsPro >= 4 && ovr(n) < START[n.pos] - 12 && ch(0.3)) || state.age >= 44) return retireCard(n, true);
      next();
    });
  }

  // ------------------------------------------------------------------ contracts
  function contractEnd(n, next) {
    const c = n.contract;
    const o = ovr(n);
    const t = tm(n);
    if (!c) return next();
    if (c.rookie && n.pickNo && n.pickNo <= 32 && !c.optionUsed && o >= 68 && ch(0.8)) {
      const apy = Math.round(FASAL(o - 3, n.pos) * 0.9 * ifx());
      const nc = signDeal(n, t, { yrs: 1, apy, kind: "Fifth-year option", optionUsed: true, bonusPct: 0, guaranteed: 0.5 });
      return card({ iconSrc: t.logo, title: "Fifth-year option", lead: `The ${t.name} pick up your fifth-year option: one more year at ${money(nc.apy)}. It is not an extension, so you will want a real deal soon.`, ok: next });
    }
    if (!c.rookie && !c.tag && n.yrsPro >= 4 && o >= 80 && ch(0.4)) {
      const apy = Math.round(FASAL(Math.min(99, o + 6), n.pos) * 1.1 * ifx());
      return card({
        iconSrc: t.logo, title: "Franchise tag",
        lead: `The ${t.name} want to keep you but not long-term. They place the franchise tag on you: one year, fully guaranteed, ${money(apy)}.`,
        choices: [["Sign the tender", () => { signDeal(n, t, { yrs: 1, apy, kind: "Franchise tag", tag: true, bonusPct: 0.1, guaranteed: 1 }); sayIt("I played under the franchise tag."); note("Franchise tag", `${money(apy)} for one year. Big money, no security.`, next); }], ["Hold out", () => { n.trust = cl(n.trust - 12); note("Holdout", "You skip camp. The team lets you walk into free agency.", () => freeAgency(n, next)); }]],
      });
    }
    freeAgency(n, next);
  }
  function freeAgency(n, next) {
    const o = ovr(n);
    const a = ensureAgent(n);
    const cur = tm(n);
    if (o < 50 && n.yrsPro >= 3) return card({ iconSrc: ICON, title: "No offers", lead: "Your contract expires and nobody calls. The league has moved on.", ok: () => { endCareer(n, "no offers in free agency"); sayIt("My NFL career ended."); } });
    const val = FASAL(o, n.pos) * (1 + (n.fame - 40) / 400) * (1 + (a.skill - 50) / 600) * ifx();
    const mk = (t, f, yrs) => ({ t, yrs, apy: Math.round(Math.min(64000000 * ifx(), val * f)) });
    const offers = [];
    if (cur && n.trust >= 30) offers.push(mk(cur, 1.05, ri(2, 5)));
    D().filter((t) => !cur || t.abbr !== cur.abbr).sort(() => rnd() - 0.5).slice(0, o >= 70 ? 3 : 2).forEach((t) => offers.push(mk(t, 0.85 + rnd() * 0.5, ri(1, 5))));
    const minS = Math.round(MINSAL(n.yrsPro) * ifx());
    card({
      iconSrc: cur ? cur.logo : ICON, title: "Free agency",
      lead: `Your contract is up. ${a.name} is working the phones. Overall ${o}, fame ${Math.round(n.fame)}%. The cap is ${money(CAP(yr()))}.`,
      rows: [["Agent", `${a.name} · skill ${a.skill} · fee 3%`], ["Offers", String(offers.length)]],
      choices: [...offers.map((f) => [`${f.t.name} · ${f.yrs} yr · ${money(Math.max(minS, f.apy))}/yr`, () => faNegotiate(n, f, next)]), ["Retire", () => retireCard(n, false)]],
    });
  }
  function faNegotiate(n, f, next) {
    const a = ensureAgent(n);
    const cur = tm(n);
    const same = cur && f.t.abbr === cur.abbr;
    const o = ovr(n);
    const minS = Math.round(MINSAL(n.yrsPro) * ifx());
    const take = () => {
      const apy = Math.max(minS, f.apy);
      const c = signDeal(n, f.t, { yrs: f.yrs, apy, kind: same ? "Re-signed" : "Free agent deal", bonusPct: 0.32, guaranteed: o >= 80 ? 0.6 : o >= 68 ? 0.4 : 0.2 });
      if (!same) n.trust = 55;
      sayIt(`I ${same ? "re-signed with" : "signed with"} the ${f.t.name} for ${money(c.apy)} a year.`);
      note("Signed", `${f.yrs} years with the ${f.t.name}. ${money(c.apy)}/yr, ${money(c.bonus)} signing bonus, ${Math.round(c.guaranteed * 100)}% guaranteed.`, next);
    };
    const counterP = cl(0.12 + (a.skill - 40) / 170 + (o - 70) / 260 + (n.fame - 40) / 500, 0.08, 0.86);
    card({
      iconSrc: f.t.logo, title: "Negotiation",
      lead: `${a.name} is on the phone with the ${f.t.name}. The offer is ${f.yrs} years at ${money(Math.max(minS, f.apy))} a year.`,
      rows: [["Market value", money(FASAL(o, n.pos) * ifx())], ["Cap", money(CAP(yr()))]],
      choices: [
        ["Accept the offer", take],
        ["Counteroffer", () => {
          if (ch(counterP)) { f.apy = Math.round(f.apy * 1.1); f.yrs = Math.min(5, f.yrs + 1); note("Counteroffer accepted", `The ${f.t.name} improve it to ${f.yrs} years and ${money(Math.max(minS, f.apy))}/yr.`, () => faNegotiate(n, f, next)); }
          else if (ch(0.35)) note("Offer pulled", `The ${f.t.name} move on to another player.`, () => freeAgency(n, next));
          else note("Counteroffer rejected", "They will not move. The original offer is still on the table.", () => faNegotiate(n, f, next));
        }],
        ["Walk away", () => freeAgency(n, next)],
      ],
    });
  }
  function extensionOffer(n, next) {
    const t = tm(n);
    const o = ovr(n);
    if (!t || !n.contract) return next();
    ensureAgent(n);
    const yrs = ri(3, 5);
    const apy = Math.round(FASAL(Math.min(99, o + 2), n.pos) * 1.08 * ifx());
    card({
      iconSrc: t.logo, title: "Extension offer",
      lead: `The ${t.name} want to lock you up: ${yrs} years, ${money(apy)} a year, ${o >= 80 ? "70" : "45"}% guaranteed.`,
      rows: [["Current deal", `${n.contract.yrs} yr left`], ["Market", money(FASAL(o, n.pos) * ifx())]],
      choices: [["Sign the extension", () => { signDeal(n, t, { yrs, apy, kind: "Extension", bonusPct: 0.38, guaranteed: o >= 80 ? 0.7 : 0.45 }); sayIt(`I signed a ${yrs}-year extension with the ${t.name}.`); next(); }], ["Hit the market", next]],
    });
  }
  function tradeCard(n, next) {
    const old = tm(n);
    const t = pick(D().filter((x) => !old || x.abbr !== old.abbr));
    card({
      iconSrc: t.logo, title: "Trade",
      lead: `The ${old ? old.name : "team"} trade you to the ${t.name}. New city, new scheme, same contract.`,
      choices: [["Report to the new team", () => { n.team = t.abbr; n.trust = 55; syncJob(n); sayIt(`I was traded to the ${t.name}.`); next(); }]],
    });
  }
  function endorseStep(n, next) {
    if (n.fame < 38 || n.endorse || !ch(0.3)) return next();
    const brand = pick(["Strideline", "Apex Kicks", "Volt Athletics", "Northpeak", "Gridiron Co."]);
    const pay = Math.round(60000 + n.fame * 8000 + (n.pos === "QB" ? 200000 : 0));
    card({ iconSrc: ICON, title: "Endorsement", lead: `${brand} offers you a deal: ${money(pay * ifx())} a year.`, choices: [["Sign", () => { n.endorse = { brand, pay }; next(); }], ["Pass", next]] });
  }

  // ------------------------------------------------------------------ events
  function fxApply(n, fx) {
    if (!fx) return;
    if (fx.s) Object.keys(fx.s).forEach((k) => addSk(n, k, fx.s[k]));
    if (fx.sk) SK.forEach(([k]) => { if (W[n.pos][k] > 0 && k !== "dura") addSk(n, k, fx.sk); });
    if (fx.lead) addSk(n, "lead", fx.lead);
    if (fx.pot) n.pot = cl(n.pot + fx.pot, 40, 99);
    if (fx.fame) n.fame = cl(n.fame + fx.fame);
    if (fx.trust) n.trust = cl(n.trust + fx.trust);
    if (fx.fit) n.fit = cl(n.fit + fx.fit);
    if (fx.hype) n.hype = Math.max(0, n.hype + fx.hype);
    if (fx.pres && n.pres != null) n.pres = cl(n.pres + fx.pres);
    if (fx.hap) stat("Happiness", fx.hap);
    if (fx.hea) stat("Health", fx.hea);
    if (fx.money) addMoney(Math.round(fx.money * ifx()));
    if (fx.inj) n.inj = { name: "a bad injury", left: fx.inj, sev: 1 };
  }
  function changePos(n, np) {
    if (!np || np === n.pos) return;
    const old = W[n.pos];
    const rel = SK.filter(([k]) => old[k] >= 0.5 && k !== "dura" && k !== "lead");
    const avg = rel.reduce((s, [k]) => s + n.sk[k], 0) / Math.max(1, rel.length);
    SK.forEach(([k]) => { if (W[np][k] >= 0.5 && k !== "dura" && k !== "lead") setSk(n, k, (n.sk[k] + (avg - 6 + ri(-4, 4))) / 2 + (W[np][k] >= 1.2 ? 2 : 0)); });
    n.pos = np;
    addHL(n, { type: "pos", text: `Moved to ${POSN[np]}` });
  }
  function moveTeam(n) {
    const old = tm(n);
    const t = pick(D().filter((x) => !old || x.abbr !== old.abbr));
    n.team = t.abbr;
    if (n.contract) syncJob(n);
  }
  function retireNow(n) { setTimeout(() => retireCard(n, false), 50); }
  function bestAlt(n) {
    const b = bestPosFor();
    if (b && b !== n.pos && ch(0.6)) return b;
    return pick(NEIGH[n.pos]);
  }
  function runEvent(n, e, next) {
    const prob = (c) => (typeof c[1] === "function" ? c[1](n) : c[1]);
    card({
      iconSrc: tm(n) ? tm(n).logo : ICON, title: e.t, lead: e.d(n), surprise: true,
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
    { t: "Press conference", d: () => "The local beat reporters want to know how you feel about the next game.", c: [["Give the standard answers", null, { trust: 3 }, null, "Nobody writes a headline."], ["Be bold", 0.55, { fame: 6, hype: 3 }, { fame: 2, trust: -4 }, "You make the highlights.", "Your quote gets taken out of context."]] },
    { t: "Podcast invite", d: () => "A popular football podcast wants you on for an hour.", c: [["Do it", 0.7, { fame: 5, hype: 3 }, { fame: 1, trust: -3 }, "You are funny and people share the clip.", "A joke lands wrong."], ["Skip it", null, { s: { iq: 1 } }, null, "You use the time to watch film."]] },
    { t: "Game-week presser", d: () => "A reporter asks about your biggest rival.", c: [["Praise him", null, { fame: 2, lead: 2 }, null, "The respect is noted."], ["Poke at him", 0.5, { fame: 6, hype: 4 }, { fame: 3, trust: -5 }, "It trends all week.", "He gets the last laugh."]] },
  ];
  function openInterview() {
    const n = N();
    if (n.intLeft == null) n.intLeft = 2;
    if (n.intLeft <= 0) return note("No interviews left", "The media had enough of you for this year. Age up for more.");
    n.intLeft--;
    runEvent(n, pick(INTERVIEWS), () => openNfl());
  }

  // ------------------------------------------------------------------ legacy, retirement, Hall of Fame
  function legacy(n) {
    const a = (k) => n.awards.filter((x) => x.k === k).length;
    const tot = careerTotals(n);
    const b = BENCH[n.pos];
    const prod = b ? cl((tot[b[0]] || 0) / b[1], 0, 1.25) * 40 : 0;
    return Math.round(n.champs * 12 + a("sbmvp") * 8 + a("mvp") * 18 + (a("opoy") + a("dpoy")) * 7 + a("allpro") * 6 + a("allpro2") * 3 + n.probowls * 2 + prod + (a("heisman") ? 4 : 0));
  }
  function retireCard(n, forced) {
    const go = () => {
      n.retired = true; n.active = false;
      clearJob();
      const sc = legacy(n);
      const pro = n.seasons.filter((s) => s.w != null);
      n.legacy = { score: sc, hof: false, champs: n.champs, y: yr(), hofYear: yr() + 5, voted: false, how: "retired" };
      sayIt("I retired from the NFL.");
      fireHook("onRetire", n);
      const tot = careerTotals(n);
      const rows = [["Seasons", String(pro.length)], ["Games", String(tot.g || 0)], ["Super Bowls", String(n.champs)], ["Pro Bowls", String(n.probowls)], ["All-Pro (1st)", String(n.allpro)], ["Legacy score", String(sc)]];
      const b = BENCH[n.pos];
      if (b && b[0] !== "g") rows.splice(2, 0, [b[0], String(tot[b[0]] || 0)]);
      card({ iconSrc: ICON, title: "Retirement", lead: "The game gave you a lot. You are eligible for the Hall of Fame five years from now.", rows, ok: () => {} });
    };
    if (forced) return card({ iconSrc: ICON, title: "The end of the road", lead: "Your body and the numbers agree: it is time to hang it up. The helmet goes on the shelf.", ok: go });
    card({ iconSrc: ICON, title: "Retire?", lead: "You walk away from the league. You cannot come back.", choices: [["Retire", go], ["Keep playing", () => {}]] });
  }
  function hofCheck() {
    const n = state.nfl;
    if (!n || !n.retired || !n.legacy || n.legacy.voted || state.dead) return;
    if (yr() < (n.legacy.hofYear || 0)) return;
    n.legacy.voted = true;
    const sc = legacy(n);
    n.legacy.score = sc;
    const hof = ch(cl((sc - 45) / 45, 0, 0.97)) && sc >= 50;
    n.legacy.hof = hof;
    if (hof) { n.fame = 100; stat("Happiness", 12); sayIt("I was elected to the Pro Football Hall of Fame."); }
    card({
      iconSrc: hof ? "emoji/1f3c6.png" : ICON, title: hof ? "Hall of Fame" : "Hall of Fame vote",
      lead: hof ? "The 50-person committee votes you in. Canton gets your bust. You give a 14-minute speech and cry through three of them." : "You fall short of the 80% needed. There is always next year, and the senior committee, someday.",
      rows: [["Legacy score", String(sc)], ["Super Bowls", String(n.champs)], ["Pro Bowls", String(n.probowls)]], ok: () => {},
    });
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
  const wire = (map) => sList.querySelectorAll("[data-n]").forEach((el) => { el.onclick = () => { snd("choice"); const f = map[el.dataset.n]; if (f) f(); }; });
  const potLabel = (n) => (n.pot >= 85 ? "Extraordinary" : n.pot >= 72 ? "High" : "Solid");
  function openNfl() {
    const n = N();
    if (!n.active || n.retired) return openHub0();
    snd("choice");
    if (!openScreen("NFL CAREER", () => (typeof openSpecialCareers === "function" ? openSpecialCareers() : screen.classList.remove("open")))) return;
    const t = tm(n);
    const logo = t ? t.logo : ICON;
    const o = ovr(n);
    let h = `<div class="sec">${esc(stageName(n))}</div><div class="row" style="flex-direction:column;align-items:stretch;height:auto;padding:10px 14px"><div style="display:flex;align-items:center;gap:10px"><img src="${logo}" alt="" style="width:44px;height:44px;object-fit:contain"><div><b>${esc(POSN[n.pos])} · overall ${o}</b><br><span style="opacity:.7">${esc(role(n))} · fitness ${Math.round(n.fit)}% · fame ${Math.round(n.fame)}%${n.stage === "pro" ? "" : " · hype " + Math.round(n.hype)}</span></div></div>${n.inj ? `<div style="margin-top:6px;color:#e07070">Rehabbing ${esc(n.inj.name)}</div>` : ""}</div>`;
    h += `<div class="sec">Work</div>`;
    h += row("train", "emoji/1f3cb-fe0f.png", "Training", n.trainLeft > 0 ? `${n.trainLeft} sessions left this year` : "No sessions left this year");
    h += row("skills", ICON, "Skills", `Overall ${o} · Potential ${potLabel(n)}`);
    h += row("interview", "emoji/1f3a4.png", "Interview", n.intLeft > 0 ? `Talk to the press · ${n.intLeft} left this year` : "No interviews left this year");
    h += row("stats", "emoji/1f4ca.png", "Stats", `${n.seasons.length} season${n.seasons.length === 1 ? "" : "s"}`);
    if (n.stage === "pro") {
      h += row("sched", "emoji/1f4c5.png", "Schedule and playoffs", n.sched ? "Last season's games, week by week" : "Starts after your first season");
      h += row("table", "emoji/1f3c8.png", "League standings", "Division, conference and seeds");
      h += row("deal", "emoji/1f4b0.png", "Contract and money", n.contract ? `${n.contract.kind} · ${money(n.contract.apy)}/yr` : "Free agent");
    }
    h += row("awards", "emoji/1f3c6.png", "Trophy case", `${n.champs} Super Bowl${n.champs === 1 ? "" : "s"} · ${n.awards.length} honors`);
    h += row("records", "emoji/1f4cb.png", "Records", "Compare your career with the legends");
    h += row("retire", "emoji/1f6aa.png", "Retire", "Hang up the helmet");
    sList.innerHTML = h;
    wire({ train: openTrain, interview: openInterview, skills: openSkills, stats: openStats, sched: openSched, table: openTable, deal: openDeal, awards: openAwards, records: openRecords, retire: () => retireCard(n, false) });
  }
  function openHub0() {
    const n = N();
    if (!openScreen("NFL CAREER", () => (typeof openSpecialCareers === "function" ? openSpecialCareers() : screen.classList.remove("open")))) return;
    let h = `<div class="sec">NFL</div>`;
    if (n.retired && n.legacy) h += row("legacy", n.legacy.hof ? "emoji/1f3c6.png" : ICON, "Your last career", n.legacy.hof ? `Hall of Famer · ${n.legacy.champs} titles` : `Legacy score ${n.legacy.score}${n.legacy.voted ? "" : " · Hall of Fame vote in " + Math.max(0, (n.legacy.hofYear || 0) - yr()) + " years"}`);
    if (n.retired && n.seasons.length) h += row("hist", ICON, "Career history", `${n.seasons.length} season${n.seasons.length === 1 ? "" : "s"} on record`);
    h += row("records", "emoji/1f4cb.png", "Records", "Compare your career with the legends");
    h += row("start", ICON, "Start an NFL career", "High school, college, the draft and the league (age 14-28)");
    sList.innerHTML = h;
    wire({ start: () => startCareer(), hist: () => openStats(), records: openRecords, legacy: () => note("NFL", n.legacy.hof ? "You are in the Hall of Fame." : "A career worth remembering.") });
  }
  function openTrain() {
    const n = N();
    if (!openScreen("TRAINING", () => openNfl())) return;
    let h = `<div class="sec">${n.trainLeft} sessions left</div>`;
    if (n.inj) h += `<div class="mm-foot" style="padding:8px 14px">You are rehabbing ${esc(n.inj.name)}, so training is lighter.</div>`;
    h += row("work", ICON, "Position work", "Extra reps or film and recovery with your position coach");
    h += row("film", "emoji/1f3ac.png", "Film study", `Football IQ ${n.sk.iq}`);
    h += row("gym", "emoji/1f3cb-fe0f.png", "Weight room", `Power ${n.sk.pwr} · durability ${n.sk.dura}`);
    h += FOCUS_BY(n.pos).map(([k, nm]) => row(k, ICON, `Train ${nm.toLowerCase()}`, `${n.sk[k]}`)).join("");
    h += row("dura", "emoji/1f9b4.png", "Durability work", `Durability ${n.sk.dura}`);
    h += row("rest", "emoji/1f4a4.png", "Rest and recovery", `Fitness ${Math.round(n.fit)}%`);
    sList.innerHTML = h;
    const use = () => { if (n.trainLeft <= 0) { note("No sessions left", "You are done for this year. Age up for more.", () => openTrain()); return false; } n.trainLeft--; return true; };
    const map = {};
    map.work = () => {
      if (!use()) return;
      const top2 = [...FOCUS_BY(n.pos)].sort((a, b) => W[n.pos][b[0]] - W[n.pos][a[0]]).slice(0, 2);
      card({
        iconSrc: ICON, title: "Position work", lead: `Your ${POSN[n.pos].toLowerCase()} coach has you for the afternoon. How do you use it?`,
        choices: [
          ["Extra reps", () => {
            const tweak = ch(n.inj ? 0.25 : 0.12), gain = tweak ? (ch(0.5) ? 1 : 0) : ch(0.7) ? ri(1, 3) : ri(0, 1);
            top2.forEach(([k]) => addSk(n, k, gain));
            n.fit = cl(n.fit - (tweak ? ri(6, 10) : ri(2, 5)));
            render();
            note("Position work", tweak ? `You push through one rep too many and tweak something. You will be sore for a week.${gain ? ` Still, your ${top2.map((x) => x[1].toLowerCase()).join(" and ")} improve (+${gain}).` : ""}` : gain ? `Rep after rep until it is automatic. Your ${top2.map((x) => x[1].toLowerCase()).join(" and ")} improve (+${gain}).` : "Lots of sweat, nothing new clicks today.", () => openTrain());
          }],
          ["Film and recovery", () => {
            const iq = ch(0.8) ? ri(1, 2) : 0, one = ch(0.5) ? 1 : 0;
            addSk(n, "iq", iq);
            if (top2[0]) addSk(n, top2[0][0], one);
            n.fit = cl(n.fit + ri(4, 8));
            render();
            note("Position work", `Tape, then the cold tub.${iq ? ` Football IQ +${iq}.` : ""}${one && top2[0] ? ` ${top2[0][1]} +1.` : ""} You leave fresher than you came in.`, () => openTrain());
          }],
        ],
      });
    };
    map.film = () => { if (!use()) return; addSk(n, "iq", ch(0.8) ? ri(1, 2) : 0); n.trust = cl(n.trust + 1); render(); note("Film study", "You break down every snap of last week's tape.", () => openTrain()); };
    map.gym = () => { if (!use()) return; addSk(n, "pwr", ch(0.7) ? 1 : 0); addSk(n, "dura", ch(0.6) ? 1 : 0); n.fit = cl(n.fit + 3); stat("Health", 1); render(); note("Weight room", "Heavy squats, light conversation.", () => openTrain()); };
    FOCUS_BY(n.pos).forEach(([k, nm]) => (map[k] = () => { if (!use()) return; addSk(n, k, ch(0.85) ? ri(1, 3) : 0); n.fit = cl(n.fit + (n.inj ? 1 : ri(1, 3))); stat("Health", ri(0, 2)); render(); note("Training", `You put in the work on your ${nm.toLowerCase()}.`, () => openTrain()); }));
    map.dura = () => { if (!use()) return; addSk(n, "dura", ch(0.7) ? ri(1, 2) : 0); n.fit = cl(n.fit + 1); render(); note("Durability work", "Core work and recovery so your body lasts the season.", () => openTrain()); };
    map.rest = () => { if (!use()) return; n.fit = cl(n.fit + 14); note("Rest", "A full week of recovery.", () => openTrain()); };
    wire(map);
  }
  function openSkills() {
    const n = N();
    if (!openScreen("SKILLS", () => openNfl())) return;
    const w = W[n.pos];
    const rows = SK.filter(([k]) => w[k] > 0).map(([k, nm]) => `<div style="display:flex;align-items:center;gap:8px;margin:5px 0"><span style="width:96px">${nm}</span><div style="flex:1;height:8px;border-radius:4px;background:#2a2e38;overflow:hidden"><div style="height:100%;width:${n.sk[k]}%;background:${n.sk[k] >= 80 ? "#1fa34a" : n.sk[k] >= 60 ? "#e0a21b" : "#a33a3a"}"></div></div><b style="width:26px;text-align:right">${n.sk[k]}</b></div>`).join("");
    const b = bodyOf();
    sList.innerHTML = `<div class="sec">${esc(POSN[n.pos])} · overall ${ovr(n)} · potential ${potLabel(n).toLowerCase()}</div><div class="row" style="flex-direction:column;align-items:stretch;height:auto;padding:10px 14px">${rows}</div>${b ? `<div class="mm-foot" style="padding:10px 14px">Body: ${b.h} cm, ${b.w} kg. Ideal for ${esc(POSN[n.pos].toLowerCase())}: ${H_IDEAL[n.pos]} cm, ${W_IDEAL[n.pos]} kg. Body effect on overall: ${bodyEdge(n) >= 0 ? "+" : ""}${bodyEdge(n)}.</div>` : ""}`;
  }
  function openStats() {
    const n = N();
    if (!openScreen("STATS", () => openNfl())) return;
    const rows = n.seasons.slice().reverse().map((s) => `<div class="row"><div class="t"><b>${s.yr} · ${esc(s.w != null && TEAM(s.team) ? TEAM(s.team).name : s.team)}${s.w != null ? ` · ${s.w}-${s.l}` : ""}</b><span>${esc(statText(s.pos || n.pos, s.st || {}))} · ${s.g} g</span></div></div>`).join("");
    sList.innerHTML = `<div class="sec">Seasons</div>` + (rows || `<div class="mm-foot" style="padding:12px 14px">No seasons yet.</div>`);
  }
  function openSched() {
    const n = N();
    if (!openScreen("SCHEDULE", () => openNfl())) return;
    const g = (n.sched || []).slice().sort((a, b) => a.wk - b.wk);
    const rows = g.map((x) => `<div class="row"><img src="${TEAM(x.opp).logo}" alt="" style="object-fit:contain"><div class="t"><b>Wk ${x.wk} · ${x.home ? "vs" : "@"} ${esc(TEAM(x.opp).name)}</b><span>${x.win ? "W" : "L"} ${x.us}-${x.them}</span></div></div>`).join("");
    const po = (n.po || []).map((x) => `<div class="row"><img src="${TEAM(x.opp).logo}" alt="" style="object-fit:contain"><div class="t"><b>${esc(x.label)} · ${x.home ? "vs" : "@"} ${esc(TEAM(x.opp).name)}</b><span>${x.win ? "W" : "L"} ${x.us}-${x.them}</span></div></div>`).join("");
    sList.innerHTML = `<div class="sec">Regular season</div>${rows || `<div class="mm-foot" style="padding:12px 14px">No games yet.</div>`}${po ? `<div class="sec">Playoffs</div>${po}` : ""}`;
  }
  function openTable() {
    const n = N();
    if (!openScreen("STANDINGS", () => openNfl())) return;
    const lg = league();
    const mk = (d) => `<div class="sec">${d}</div>` + (DATA().divisions[d] || []).slice().sort((a, b) => (lg[a].rank || 9) - (lg[b].rank || 9)).map((ab) => `<div class="row"${ab === n.team ? ' style="background:#2d7dd222"' : ""}><img src="${TEAM(ab).logo}" alt="" style="object-fit:contain"><div class="t"><b>${esc(TEAM(ab).name)}</b><span>${lg[ab].w}-${lg[ab].l}</span></div></div>`).join("");
    sList.innerHTML = Object.keys(DATA().divisions).map(mk).join("");
  }
  function openDeal() {
    const n = N();
    if (!openScreen("CONTRACT", () => openNfl())) return;
    const c = n.contract;
    const a = n.agent ? ensureAgent(n) : null;
    sList.innerHTML = `<div class="sec">Contract</div>` + (c ? `<div class="row"><div class="t"><b>${esc(c.kind)}</b><span>${money(c.apy)} a year (${money(c.sal)} salary + ${money(c.bonus)} signing bonus) · ${c.yrs} year${c.yrs === 1 ? "" : "s"} left · ${Math.round(c.guaranteed * 100)}% guaranteed</span></div></div>` : `<div class="mm-foot" style="padding:12px 14px">No contract.</div>`) + `<div class="sec">Money</div><div class="row"><div class="t"><b>Salary cap ${yr()}</b><span>${money(CAP(yr()))} per team</span></div></div>` + (a ? `<div class="row"><div class="t"><b>Agent: ${esc(a.name)}</b><span>Skill ${a.skill} · fee 3% · earned ${money(a.earned)}</span></div></div>` : "") + (n.endorse ? `<div class="row"><div class="t"><b>Endorsement: ${esc(n.endorse.brand)}</b><span>${money(n.endorse.pay * ifx())} a year</span></div></div>` : "");
  }
  function openAwards() {
    const n = N();
    if (!openScreen("TROPHY CASE", () => openNfl())) return;
    const rows = n.awards.slice().reverse().map((a) => `<div class="row"><img src="${a.k === "champ" || a.k === "ncaa" ? "emoji/1f3c6.png" : ICON}" alt="" style="object-fit:contain"><div class="t"><b>${esc(a.a)}</b><span>${a.y}</span></div></div>`).join("");
    sList.innerHTML = `<div class="sec">${n.champs} Super Bowl${n.champs === 1 ? "" : "s"} · ${n.probowls} Pro Bowl${n.probowls === 1 ? "" : "s"} · ${n.allpro} first-team All-Pro</div>` + (rows || `<div class="mm-foot" style="padding:12px 14px">Nothing yet.</div>`);
  }
  function openRecords() {
    const n = N();
    if (!openScreen("RECORDS", () => (n.active ? openNfl() : openHub0()))) return;
    const t = careerTotals(n);
    const L = LEGENDS[n.pos];
    let h = `<div class="sec">Your career</div>`;
    h += `<div class="row"><div class="t"><b>${t.g || 0} games · ${n.seasons.filter((s) => s.w != null).length} seasons</b><span>${n.champs} Super Bowls · ${n.probowls} Pro Bowls · ${n.allpro} first-team All-Pro</span></div></div>`;
    if (L) h += `<div class="sec">${L[3]}</div><div class="row"><div class="t"><b>You: ${(t[L[1]] || 0).toLocaleString("en-US")}</b><span>Record: ${L[2].toLocaleString("en-US")} (${esc(L[0])})</span></div></div>`;
    h += `<div class="sec">Super Bowl history</div>` + DATA().superBowls.slice(-8).reverse().map((s) => `<div class="row"><div class="t"><b>Super Bowl ${esc(s.game)} · ${esc(s.winner)}</b><span>${s.winner_score}-${s.loser_score} over ${esc(s.loser)} · ${esc(s.date)}</span></div></div>`).join("");
    sList.innerHTML = h;
  }

  // ------------------------------------------------------------------ boot
  const api = { card, note, N, ovr: (n) => ovr(n || N()), tm, TEAM, ri, ch, cl, pick, stat, sayIt, addMoney, render, esc, yr, money, snd, gauss, W, POSN, SK, changePos, bestAlt, moveTeam, retireNow, signDeal, endCareer, syncJob, buildSchedule, simSeason, league, runDraft, lineOf, legacy, hofCheck, FASAL, PICKSAL, CAP, MINSAL, roundOf, role, careerTotals, begin, freeAgency, retireCard, growth, injuryRoll, BOUNDS, bodyEdge, bestPosFor, clutch };
  function boot() {
    if (typeof state === "undefined" || typeof jCard !== "function" || typeof notice !== "function" || typeof sList === "undefined" || typeof openSpecialCareers !== "function" || !document.getElementById("ageBtn") || !window.FL_NFL_DATA) return setTimeout(boot, 80);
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
            if (typeof prev !== "function") return openNfl();
            prev.apply(this, arguments);
            if (sList.querySelector('[data-n="nfl"]')) return;
            const n = N();
            sList.insertAdjacentHTML("beforeend", row("nfl", ICON, "NFL Career", on() ? `${stageName(n)} · ${POSN[n.pos]}` : "High school to the league, the draft and the Hall of Fame"));
            const el = sList.querySelector('[data-n="nfl"]');
            el.onclick = () => (snd("choice"), openNfl());
          };
        }
      } catch (e) { warn("menu", e); }
      return out;
    };
    const origJob = window.openJobScreen;
    if (typeof origJob === "function") window.openJobScreen = function () { if (state.job && state.job.nfl) return openNfl(); return origJob.apply(this, arguments); };
    document.getElementById("ageBtn").addEventListener("click", () => setTimeout(() => { try { tick(); } catch (e) { warn("tick", e); } }, 600));
    console.log("[nfl] loaded");
  }
  window.FL_NFL = { open: () => openNfl(), start: startCareer, state: () => N(), on, tick, ovr: () => ovr(N()), eventNow: (id) => { const e = (window.FL_NFL_EV || []).find((x) => x.id === id); return e ? runEvent(N(), e, () => {}) : null; }, hooks, api, status: () => { const n = N(); return `${stageName(n)} · ${POSN[n.pos]}`; } };
  boot();
})();
