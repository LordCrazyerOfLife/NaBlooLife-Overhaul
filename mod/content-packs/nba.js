/* [mod] NBA Career for NaBlooLife (local mod).
 *
 * Occupation -> Special Careers -> Pro Athlete -> NBA Career.
 * High school (14-17) -> college offers (18-21) -> draft lottery and pick -> NBA contract (rookie scale,
 * free agency, max deals) -> playoffs, awards, endorsements, trades, injuries, 30+ events -> retirement and
 * the Hall of Fame. All 30 teams, coaches and rosters come from nba-data.js (generated from nba/jugadores.txt),
 * with the logos in nba/logos. Teammates and opponents are shown by name only; the stories are made up.
 *
 * It is a real job (state.job.nba): the game pays the salary, taxes it and raises it every year. Endorsement
 * money is added on top. It never blocks Age up: each birthday plays the season, then shows a few cards.
 * State: state.nba (JSON only). API: FL_NBA.open(), FL_NBA.state(), FL_NBA.tick(), FL_NBA.eventNow(id).
 */
(() => {
  "use strict";
  if (window.FL_NBA) return;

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
  const snd = (n) => {
    try {
      typeof play === "function" && play(n);
    } catch {}
  };
  const warn = (w, e) => console.warn("[nba] " + w, e);
  const sayIt = (s) => {
    try {
      typeof say === "function" && say(s);
    } catch {}
  };
  const render = () => {
    try {
      renderStats();
    } catch {}
  };
  const stat = (k, d) => {
    if (state.stats) state.stats[k] = cl((Number(state.stats[k]) || 0) + d);
  };
  const addMoney = (n) => {
    const amt = window.hardInc ? hardInc(n) : n;
    state.money = ((Number(state.money) || 0) + amt);
    render();
  };
  const yr = () => (Number(state.birthYear) || 2000) + (Number(state.age) || 0);
  const ord = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
  const note = (title, text, cb) => notice(title, text, cb || null, true);
  const card = (o) => {
    try {
      jCard({ tag: "NBA", ...o });
    } catch (e) {
      warn("card", e);
    }
  };
  const D = () => (window.FL_NBA_DATA && window.FL_NBA_DATA.teams) || [];
  const TEAM = (ab) => D().find((t) => t.abbr === ab) || D()[0];
  const ICON = "bball/ball.png";
  const trophy = (n) => `trophies/nba-${n}.png`;
  const TROPHY = { champ: trophy("01-larry-obrien"), fmvp: trophy("02-finals-mvp"), mvp: trophy("03-mvp"), dpoy: trophy("04-defensive-player"), roy: trophy("05-rookie-of-the-year"), smoy: trophy("06-sixth-man"), asmvp: trophy("08-all-star-mvp"), alld: trophy("09-all-defensive-team"), scorer: trophy("10-scoring-champion") };

  // [extras] playing styles: they change the overall formula, the season line, awards and which events show up
  const STYLES = {
    scorer: { n: "Scorer", d: "Live in the paint and behind the arc. High volume, low playmaking.", w: { shoot: 1.14, finish: 1.12, play: 0.88, def: 0.88, reb: 0.92, ath: 1.05 }, sc: 1.14, ast: 0.82, reb: 0.95, stl: 0.9, blk: 0.85, scorer: 1.9, dpoy: 0.55, mvp: 1.05 },
    playmaker: { n: "Playmaker", d: "Run the offense, create for everyone and control the tempo.", w: { shoot: 0.95, finish: 0.9, play: 1.42, def: 0.9, reb: 0.8, ath: 0.95 }, sc: 0.84, ast: 1.5, reb: 0.9, stl: 1.05, blk: 0.85, scorer: 0.7, dpoy: 0.9, mvp: 1.16 },
    defender: { n: "Defender", d: "Guard the best player every night. The offense runs through stops.", w: { shoot: 0.85, finish: 0.9, play: 0.9, def: 1.46, reb: 1.05, ath: 1.05 }, sc: 0.82, ast: 0.95, reb: 1.05, stl: 1.55, blk: 1.45, scorer: 0.65, dpoy: 2.3, mvp: 0.9 },
    "3&D": { n: "3&D", d: "Spot up from three and lock down the wing. Low usage, high value.", w: { shoot: 1.2, finish: 0.8, play: 0.85, def: 1.2, reb: 0.9, ath: 0.9 }, sc: 1, ast: 0.9, reb: 1, stl: 1.32, blk: 1.05, scorer: 0.85, dpoy: 1.45, mvp: 0.95 },
    allround: { n: "All-around", d: "No holes in your game. You do a little of everything.", w: { shoot: 1, finish: 1, play: 1, def: 1, reb: 1, ath: 1 }, sc: 1, ast: 1, reb: 1, stl: 1, blk: 1, scorer: 1, dpoy: 1, mvp: 1.1 },
  };
  const STYLE_KEYS = Object.keys(STYLES);
  const styleOf = (n) => (n && STYLES[n.style] ? n.style : "allround");
  const STY = (n) => STYLES[styleOf(n)];
  const AGENT_FIRST = ["Marc", "Rich", "Leon", "Dana", "Todd", "Vince", "Sam", "Rita", "Omar", "Jeff", "Nora", "Curtis"];
  const AGENT_LAST = ["Stein", "Callahan", "Reyes", "Whitfield", "Brooks", "Falk", "Mason", "Kerr", "Solomon", "Diaz", "Bennett", "Ross"];
  // [extras] real players are used ONLY as a historical benchmark for career totals, never as characters or quotes
  const LEGENDS = [
    ["LeBron James", 42184, 4, 4, 21], ["Kareem Abdul-Jabbar", 38387, 6, 6, 19], ["Karl Malone", 36928, 2, 0, 14],
    ["Kobe Bryant", 33643, 1, 5, 18], ["Michael Jordan", 32292, 5, 6, 14], ["Dirk Nowitzki", 31560, 1, 1, 14],
    ["Wilt Chamberlain", 31419, 4, 2, 13], ["Kevin Durant", 30366, 1, 2, 15], ["Shaquille O'Neal", 28596, 1, 4, 15],
    ["Moses Malone", 27409, 3, 1, 12], ["Elvin Hayes", 27313, 0, 1, 12], ["Hakeem Olajuwon", 26946, 1, 2, 12],
    ["Oscar Robertson", 26710, 1, 1, 12], ["Dominique Wilkins", 26668, 0, 0, 9], ["Tim Duncan", 26496, 2, 5, 15],
    ["John Havlicek", 26395, 0, 8, 13], ["Kevin Garnett", 26071, 1, 1, 15], ["Vince Carter", 25728, 0, 0, 8],
    ["Reggie Miller", 25279, 0, 0, 5], ["Jerry West", 25192, 1, 1, 14], ["Patrick Ewing", 24815, 0, 0, 11],
    ["Allen Iverson", 24368, 1, 0, 11], ["Charles Barkley", 23757, 1, 0, 11], ["Dwyane Wade", 23165, 0, 3, 13],
    ["Larry Bird", 21791, 3, 3, 12], ["Gary Payton", 21813, 0, 1, 9],
  ];

  // ------------------------------------------------------------------ data
  const SK = [
    ["shoot", "Shooting"],
    ["finish", "Finishing"],
    ["play", "Playmaking"],
    ["def", "Defense"],
    ["reb", "Rebounding"],
    ["ath", "Athleticism"],
  ];
  const POS = {
    PG: { n: "Point Guard", w: { shoot: 1.1, finish: 0.8, play: 1.6, def: 0.8, reb: 0.4, ath: 1 }, reb: 0.3, ast: 1, sc: 0.95 },
    SG: { n: "Shooting Guard", w: { shoot: 1.6, finish: 1, play: 0.9, def: 0.8, reb: 0.5, ath: 1 }, reb: 0.4, ast: 0.55, sc: 1.05 },
    SF: { n: "Small Forward", w: { shoot: 1.2, finish: 1.2, play: 0.8, def: 1, reb: 0.8, ath: 1.1 }, reb: 0.6, ast: 0.5, sc: 1 },
    PF: { n: "Power Forward", w: { shoot: 0.8, finish: 1.3, play: 0.6, def: 1.1, reb: 1.4, ath: 1 }, reb: 0.85, ast: 0.35, sc: 0.95 },
    C: { n: "Center", w: { shoot: 0.5, finish: 1.5, play: 0.5, def: 1.3, reb: 1.7, ath: 0.9 }, reb: 1.1, ast: 0.3, sc: 0.9 },
  };
  const FOCUS = SK.map(([k, n]) => [k, n]);
  const BRANDS = ["Strideline", "Apex Kicks", "Volt Athletics", "Northpeak", "Hardwood Co."];
  const INJ = [
    ["a sprained ankle", 3, 0], ["a jammed finger", 2, 0], ["a bruised knee", 5, 0], ["a strained hamstring", 8, 0], ["a concussion", 6, 0],
    ["a broken hand", 20, 0], ["a stress fracture", 35, 1], ["a dislocated shoulder", 40, 1], ["a torn meniscus", 30, 1], ["a torn ACL", 82, 2], ["a torn Achilles", 82, 2],
  ];
  const COLLEGES = ["Duke", "Kentucky", "Kansas", "North Carolina", "UCLA", "Gonzaga", "Michigan State", "Arizona", "Houston", "Connecticut", "Villanova", "Baylor", "Purdue", "Texas", "Florida", "Alabama", "Auburn", "Syracuse", "Louisville", "Indiana", "Illinois", "Tennessee", "Virginia", "Arkansas"];
  const PICKSAL = (p) => Math.round(14500000 * Math.pow(0.955, p - 1));
  const FASAL = (ovr) => Math.min(58000000, Math.max(1300000, 1200000 * Math.exp((ovr - 55) * 0.118)));

  // ------------------------------------------------------------------ state
  // [extras] defaults for old saves: never wipe a field that already exists, just fill the gaps
  const norm = (n) => {
    if (!n.pos || !POS[n.pos]) n.pos = "SF";
    if (!n.sk || typeof n.sk !== "object") n.sk = {};
    SK.forEach(([k]) => {
      if (!(Number(n.sk[k]) > 0)) n.sk[k] = 50;
    });
    if (!Array.isArray(n.seasons)) n.seasons = [];
    if (!Array.isArray(n.awards)) n.awards = [];
    if (!Array.isArray(n.past)) n.past = [];
    if (!Array.isArray(n.highlights)) n.highlights = [];
    if (n.rivals === undefined) n.rivals = null;
    if (n.agent === undefined) n.agent = null;
    if (n.style === undefined) n.style = null;
    if (n.cool === undefined || !n.cool || typeof n.cool !== "object") n.cool = {};
    if (n.rehab === undefined) n.rehab = null;
    if (n.stylePenalty === undefined) n.stylePenalty = null;
    if (n.rivals && typeof n.rivals === "object") {
      if (n.rivals.rookie === undefined) n.rivals.rookie = null;
      if (n.rivals.mentor === undefined) n.rivals.mentor = null;
      if (n.rivals.nemesis === undefined) n.rivals.nemesis = null;
    }
    if (n.leagues === undefined) n.leagues = null;
    if (n.medals === undefined) n.medals = null;
    if (n.after === undefined) n.after = null;
    return n;
  };
  const N = () => {
    if (!state.nba || typeof state.nba !== "object") state.nba = {};
    const n = state.nba;
    if (n.active == null) n.active = false;
    if (n.retired == null) n.retired = false;
    return norm(n);
  };
  const on = () => !!(state.nba && state.nba.active && !state.nba.retired);
  const ovr = (n) => {
    const p = POS[n.pos] || POS.SF;
    const sw = STY(n).w;
    const sk = n.sk || {};
    let s = 0,
      t = 0;
    SK.forEach(([k]) => {
      const w = p.w[k] * (sw[k] || 1);
      s += (Number(sk[k]) || 0) * w;
      t += w;
    });
    // [body] height, wingspan and build (see heightEdge)
    const body = heightEdge(n);
    return cl(Math.round(s / t) + body, 1, 99);
  };
  // [body] HEIGHT MATTERS. Each position has an NBA-ish ideal height; being short for it hurts a lot, being taller helps a bit.
  // Uses your adult height (scouts project growth), your wingspan and your build. state.body comes from body-genes.js.
  const H_IDEAL = { PG: 187, SG: 196, SF: 203, PF: 208, C: 213 };
  const bodyOf = () => {
    const b = state.body;
    if (!b || !b.ready || !b.hp) return null;
    return { h: b.hp, w: b.wp, s: Math.round(b.hp * (b.ratio || 1.02)) };
  };
  function heightEdge(n) {
    const b = bodyOf();
    if (!b) return 0;
    const d = b.h - (H_IDEAL[n.pos] || 203);
    let e = d >= 0 ? Math.min(d, 14) * 0.3 : d * 0.75;
    e += cl((b.s - b.h - 6) * 0.35, -3, 3);
    const bmi = b.w / Math.pow(b.h / 100, 2);
    e -= Math.max(0, bmi - 27) * 1.1 + Math.max(0, 20 - bmi) * 1.2;
    return Math.round(cl(e, -22, 8));
  }
  // rebounds and blocks follow height more than anything: a 175 cm center does not block shots
  const hMult = (n, k) => {
    const b = bodyOf();
    if (!b) return 1;
    const d = b.h - (H_IDEAL[n.pos] || 203);
    return cl(1 + d / k, 0.45, 1.6);
  };
  const bestPosFor = () => {
    const b = bodyOf();
    if (!b) return null;
    return Object.keys(H_IDEAL).sort((x, y) => Math.abs(b.h - H_IDEAL[x]) - Math.abs(b.h - H_IDEAL[y]))[0];
  };
  const tm = (n) => (n.team ? TEAM(n.team) : null);
  const stageName = (n) => (n.stage === "hs" ? "High school" : n.stage === "college" ? n.school || "College" : n.stage === "pro" ? (tm(n) ? tm(n).name : "Free agent") : "Draft");

  // ------------------------------------------------------------------ league sim
  function league() {
    const n = N();
    if (!n.lg) {
      n.lg = {};
      D().forEach((t) => (n.lg[t.abbr] = { str: t.rep + ri(-4, 4), w: 41, rs: 0 }));
    }
    return n.lg;
  }
  function simLeague(yourTeam, yourBoost) {
    const lg = league();
    D().forEach((t) => {
      const e = lg[t.abbr];
      e.str = cl(e.str + (t.rep - e.str) * 0.25 + gauss() * 3.2, 25, 99);
    });
    const eff = (a) => lg[a].str + (a === yourTeam ? yourBoost : 0);
    D().forEach((t) => {
      lg[t.abbr].w = Math.round(82 * cl(0.5 + (eff(t.abbr) - 66) / 80 + gauss() * 0.05, 0.1, 0.9));
    });
    const out = { champ: null, finals: null, rounds: {}, seeds: {} };
    const seed = (conf) =>
      D().filter((t) => t.conf === conf).sort((a, b) => lg[b.abbr].w - lg[a.abbr].w || rnd() - 0.5).slice(0, 8).map((t) => t.abbr);
    const series = (a, b) => {
      const p = 1 / (1 + Math.exp(-(eff(a) - eff(b)) / 11));
      let x = 0,
        y = 0;
      while (x < 4 && y < 4) rnd() < p ? x++ : y++;
      return x === 4 ? [a, b, y] : [b, a, x];
    };
    const runConf = (s) => {
      s.forEach((a, i) => (out.seeds[a] = i + 1));
      let live = s.slice();
      let rd = 0;
      while (live.length > 1) {
        const nx = [];
        for (let i = 0; i < live.length / 2; i++) {
          const [w, l] = series(live[i], live[live.length - 1 - i]);
          out.rounds[w] = (out.rounds[w] || 0) + 1;
          nx.push(w);
        }
        live = nx.sort((a, b) => out.seeds[a] - out.seeds[b]);
        rd++;
      }
      return live[0];
    };
    const e = runConf(seed("E"));
    const w = runConf(seed("W"));
    const [c, l, g] = series(e, w);
    out.champ = c;
    out.finals = l;
    out.rounds[c] = (out.rounds[c] || 0) + 1;
    out.games = 4 + g;
    return out;
  }

  // ------------------------------------------------------------------ player impact and stats
  function role(n) {
    const t = tm(n);
    const rep = t ? league()[t.abbr].str : 60;
    const s = ovr(n) + (n.trust - 50) * 0.2 - (rep - 65) * 0.25 + (n.contract && n.contract.two ? -8 : 0);
    if (n.stage === "hs" || n.stage === "college") return s >= 52 ? "Starter" : s >= 42 ? "Rotation" : "Bench";
    return s >= 64 ? "Starter" : s >= 53 ? "Rotation" : "Bench";
  }
  function lineOf(n, games) {
    const o = ovr(n);
    const r = role(n);
    const mins = r === "Starter" ? ri(30, 36) : r === "Rotation" ? ri(18, 26) : ri(5, 13);
    const p = POS[n.pos] || POS.SF;
    const sy = STY(n);
    const lvl = n.stage === "pro" ? 1 : n.stage === "college" ? 1.12 : 1.25;
    const pen = n.stylePenalty && n.stylePenalty.year === yr() ? Number(n.stylePenalty.mult) || 0.9 : 1;
    const ppg = cl((o - (n.stage === "pro" ? 33 : 25)) * 0.56 * (mins / 34) * p.sc * sy.sc * lvl * pen + gauss() * 1.4, 0.4, 40);
    const rpg = cl((n.sk.reb / 100) * 13 * p.reb * sy.reb * hMult(n, 45) * (mins / 34) * (0.8 + o / 250) * pen + rnd(), 0.3, 18);
    const apg = cl((n.sk.play / 100) * 10.5 * p.ast * sy.ast * (mins / 34) * (0.8 + o / 250) * pen + rnd() * 0.8, 0.2, 15);
    const stl = cl((n.sk.def / 100) * 1.7 * sy.stl * (mins / 34) * (0.7 + o / 220) + rnd() * 0.2, 0.1, 4.2);
    const blk = cl((n.sk.def / 100) * (n.pos === "C" || n.pos === "PF" ? 2.1 : 1.1) * sy.blk * hMult(n, 30) * (mins / 34) * (0.7 + o / 220) + rnd() * 0.15, 0.1, 3.8);
    const f = (v) => Math.round(v * 10) / 10;
    return { yr: yr(), age: state.age, team: n.team || n.school || "HS", g: games, mins, ppg: f(ppg), rpg: f(rpg), apg: f(apg), stl: f(stl), blk: f(blk), role: r, ovr: o };
  }
  const best = (n) => ({ ppg: Math.max(0, ...n.seasons.map((s) => s.ppg)) });

  // ------------------------------------------------------------------ [extras] style, agent, rivals, highlights
  function autoStyle(n) {
    const s = n.sk || {};
    const v = {
      scorer: (s.shoot || 0) + (s.finish || 0) * 0.9,
      playmaker: (s.play || 0) * 1.25,
      defender: (s.def || 0) * 1.2 + (s.reb || 0) * 0.2,
      "3&D": (s.shoot || 0) * 0.8 + (s.def || 0) * 0.9,
      allround: 0,
    };
    return STYLE_KEYS.reduce((a, k) => (v[k] > v[a] ? k : a), "allround");
  }
  function ensureStyle(n, assign) {
    if (!STYLES[n.style]) n.style = assign ? autoStyle(n) : "allround";
    return n.style;
  }
  function switchStyle(n, key) {
    if (!STYLES[key] || key === styleOf(n)) return false;
    n.style = key;
    n.trainLeft = 0;
    n.fit = cl((Number(n.fit) || 50) - 10);
    n.stylePenalty = { year: yr() + 1, mult: 0.9 };
    syncJob(n);
    return true;
  }
  function ensureAgent(n) {
    if (!n.agent || typeof n.agent !== "object") n.agent = {};
    const a = n.agent;
    if (!a.name) a.name = pick(AGENT_FIRST) + " " + pick(AGENT_LAST);
    if (!(Number(a.skill) >= 1)) a.skill = ri(35, 95);
    a.skill = cl(Math.round(a.skill), 1, 99);
    if (!(Number(a.fee) >= 0.03 && Number(a.fee) <= 0.1)) a.fee = Math.round((0.03 + (a.skill / 99) * 0.07) * 100) / 100;
    if (!(Number(a.earned) >= 0)) a.earned = 0;
    return a;
  }
  const agentFee = (n, sal) => {
    const a = ensureAgent(n);
    const fee = Math.max(0, Math.round((Number(sal) || 0) * a.fee));
    a.earned = (Number(a.earned) || 0) + fee;
    return fee;
  };
  const posFrom = (p) => {
    const s = String((p && p.pos) || "");
    if (s === "G") return pick(["PG", "SG"]);
    if (s === "F") return pick(["SF", "PF"]);
    if (s === "C") return "C";
    return POS[s] ? s : pick(Object.keys(POS));
  };
  function ensureRivals(n) {
    if (!n.rivals || typeof n.rivals !== "object") n.rivals = { rookie: null, mentor: null, nemesis: null };
    if (n.rivals.rookie && n.rivals.rookie.name) return n.rivals;
    const teams = D();
    if (!teams.length) return null;
    const rt = pick(teams);
    const young = (rt.players || []).filter((p) => Number(p.age) <= 25);
    const rp = pick(young.length ? young : rt.players || []);
    const mt = pick(teams);
    const old = (mt.players || []).filter((p) => Number(p.age) >= 30 || Number(p.yrs) >= 8);
    const mp = pick(old.length ? old : mt.players || []);
    const pickNo = Number(n.pickNo) || ri(2, 45);
    n.rivals = n.rivals || {};
    n.rivals.rookie = { name: (rp && rp.n) || "the rookie", pos: posFrom(rp), pick: Math.max(1, pickNo - (ch(0.5) ? 1 : 0)), team: rt.abbr };
    n.rivals.mentor = { name: (mp && mp.n) || "the veteran", team: mt.abbr, yrs: Math.max(8, Number(mp && mp.yrs) || (Number(mp && mp.age) || 34) - 19) };
    if (n.rivals.nemesis === undefined) n.rivals.nemesis = null;
    return n.rivals;
  }
  function addHighlight(n, h) {
    if (!Array.isArray(n.highlights)) n.highlights = [];
    n.highlights.push({ yr: h.yr || yr(), team: h.team || n.team || n.school || "HS", opp: h.opp || "", text: h.text || "", type: h.type || "game" });
    if (n.highlights.length > 80) n.highlights = n.highlights.slice(-80);
  }
  function careerTotals(n) {
    const pro = (n.seasons || []).filter((s) => s && s.w != null && Number(s.g) > 0);
    const games = pro.reduce((a, s) => a + (Number(s.g) || 0), 0);
    const pts = Math.round(pro.reduce((a, s) => a + (Number(s.ppg) || 0) * (Number(s.g) || 0), 0));
    return {
      games,
      pts,
      mvp: (n.awards || []).filter((a) => a.k === "mvp").length,
      rings: Number(n.champs) || 0,
      allstar: Number(n.allstar) || 0,
      seasons: pro.length,
    };
  }

  // ------------------------------------------------------------------ job
  function syncJob(n) {
    if (!n.active || n.stage !== "pro" || !n.contract) return;
    const t = tm(n);
    state.job = {
      t: n.contract.two ? "Two-way Player" : "NBA Player",
      c: "Basketball",
      emp: t ? t.name : "NBA",
      pay: Math.round(n.contract.sal),
      icon: t ? t.logo : ICON,
      nba: true,
      athlete: true,
      perf: cl(30 + ovr(n) * 0.65, 10, 99),
      yrs: n.contract.yrs,
    };
    render();
  }
  const clearJob = () => {
    if (state.job && state.job.nba) state.job = null;
    render();
  };

  // ------------------------------------------------------------------ flow helper
  function chain(steps) {
    const list = steps.filter(Boolean);
    const next = () => {
      const s = list.shift();
      if (s) {
        try {
          s(next);
        } catch (e) {
          warn("step", e);
          next();
        }
      }
    };
    next();
  }
  const info = (title, lead, rows, icon, bars) => (next) => card({ iconSrc: icon || ICON, title, lead, rows: rows || [], bars: bars || [], ok: next });

  // ------------------------------------------------------------------ start
  function startCareer() {
    const n = N();
    if (n.active && !n.retired) return openNba();
    if (state.prison) return note("NBA Career", "You cannot start from prison.");
    if (state.age < 14) return note("NBA Career", "You need to be 14 or older to join a team.");
    if (state.age > 28) return note("NBA Career", "It is too late to start a playing career.");
    if (window.FL_CAREERS && !window.FL_CAREERS.canStart("Pro Athlete")) return;
    if (state.job && state.job.athlete && !state.job.nba) return note("NBA Career", "You are already a pro athlete.");
    if (window.FL_NFL && window.FL_NFL.on && window.FL_NFL.on()) return note("NBA Career", "You are already building an NFL career. One sport at a time.");
    if (window.FL_TRACK && window.FL_TRACK.on && window.FL_TRACK.on()) return note("NBA Career", "You are already building a track and field career. One sport at a time.");
    card({
      iconSrc: ICON,
      title: "NBA Career",
      lead: bodyOf()
        ? `Pick your position. At ${bodyOf().h} cm (wingspan ${bodyOf().s} cm) your body fits ${POS[bestPosFor()].n} best. Height matters a lot in this game: playing out of position costs you.`
        : "Pick your position. From here it is high school, college, the draft and, if you are good enough, the league.",
      choices: [...Object.keys(POS).map((k) => [POS[k].n, () => begin(k)]), ["Not now", () => {}]],
    });
  }
  function begin(pos) {
    const old = state.nba && state.nba.retired ? state.nba.legacy : null;
    const past = state.nba && Array.isArray(state.nba.past) ? state.nba.past.slice() : [];
    if (state.nba && state.nba.retired && state.nba.seasons && state.nba.seasons.length)
      past.push({ y: old ? old.y : yr(), pos: state.nba.pos, seasons: state.nba.seasons.length, champs: state.nba.champs, allstar: state.nba.allstar, how: old ? old.how : "retired" });
    state.nba = { active: true, retired: false, pos, stage: "hs", sk: {}, seasons: [], awards: [], champs: 0, allstar: 0, trust: 55, fame: 6, hype: 0, inj: null, trainLeft: 4, intLeft: 2, last: state.age, yrsPro: 0, contract: null, team: null, endorse: null, legacy: old, past };
    const n = state.nba;
    const hl = (Number(state.stats && state.stats.Health) || 55) / 100;
    const sm = (Number(state.stats && state.stats.Smarts) || 50) / 100;
    const base = 33 + (state.age - 14) * 3.5 + hl * 12 + ri(0, 10);
    n.pot = cl(Math.round(52 + Math.pow(rnd(), 1.6) * 52 + sm * 6 + gauss() * 3), 45, 100);
    SK.forEach(([k]) => (n.sk[k] = cl(Math.round(base + gauss() * 5), 20, 85)));
    n.fit = cl(55 + hl * 35);
    n.hypeStart = 0;
    if (state.age >= 18) {
      n.stage = state.age <= 21 ? "college" : "undrafted";
      n.collegeYr = state.age - 17;
    }
    sayIt("I decided to chase an NBA career.");
    snd("achievement");
    fireHook("onStart", n);
    if (n.stage === "college") return collegeOffers(() => open0());
    if (n.stage === "undrafted") return undraftedTryout();
    card({ iconSrc: ICON, title: "Varsity tryouts", lead: `You make the high school varsity team as a ${POS[pos].n.toLowerCase()}. Train hard, play well and the scouts will come.`, ok: () => openNba() });
  }
  const open0 = () => openNba();

  // ------------------------------------------------------------------ college
  const presOf = (c) => {
    const i = COLLEGES.indexOf(c);
    return i < 0 ? 28 : Math.round(96 - i * 2.7);
  };
  // the better you are in high school (overall, hype, fame), the more programs call and the bigger they are
  function collegeOffers(next) {
    const n = N();
    const appeal = ovr(n) + n.hype * 0.4 + n.fame * 0.2;
    const count = appeal < 45 ? 1 : appeal < 58 ? 2 : appeal < 72 ? 3 : appeal < 86 ? 4 : 5;
    const ceil = Math.min(99, 22 + (appeal - 30) * 1.45);
    let pool = COLLEGES.filter((c) => presOf(c) <= ceil && presOf(c) >= ceil - 38);
    if (pool.length < count) pool = COLLEGES.filter((c) => presOf(c) <= ceil + 12);
    let opts = pool.sort(() => rnd() - 0.5).slice(0, count).map((c) => ({ c, pres: presOf(c) }));
    if (appeal < 40 || !opts.length) opts = [{ c: "Metro Community College", pres: 25 }];
    opts.sort((x, y) => y.pres - x.pres);
    card({
      iconSrc: ICON,
      title: "College offers",
      lead: appeal >= 86 ? "Everyone wants you. Blue bloods are sitting in your living room." : appeal >= 58 ? "Several programs have been watching you all season." : appeal >= 40 ? "A couple of schools want you." : "Not many scouts came to your games. A community college is your only offer.",
      rows: [["Your pull", `${Math.round(appeal)}`], ["Offers", String(opts.length)]],
      choices: opts.map((o) => [`${o.c} (prestige ${o.pres})`, () => {
        n.school = o.c;
        n.pres = o.pres;
        n.stage = "college";
        n.collegeYr = n.collegeYr || 1;
        n.trust = 55;
        sayIt(`I committed to play college basketball at ${o.c}.`);
        next();
      }]),
    });
  }
  function undraftedTryout() {
    const n = N();
    const o = ovr(n);
    card({
      iconSrc: ICON,
      title: "Summer league",
      lead: "No college, no draft. You pay your own way to a summer league tryout. A few teams are watching.",
      rows: [["Your overall", String(o)]],
      choices: [["Go for it", () => {
        if (ch(cl((o - 42) / 40, 0.05, 0.8))) {
          const t = pick(D());
          n.pickNo = 0;
          signDeal(n, t, { yrs: 2, sal: Math.round(700000 * ifx()), two: true, kind: "Two-way deal" });
          n.stage = "pro";
          ensureRivals(n);
          sayIt(`I signed a two-way contract with the ${t.name}.`);
          card({ iconSrc: t.logo, title: "Two-way contract", lead: `The ${t.name} sign you to a two-way deal. It is not much, but it is the NBA.`, ok: () => openNba() });
        } else {
          endCareer(n, "unsigned after college");
          note("No offers", "Nobody called. The dream ends here, for now.");
        }
      }], ["Walk away", () => { endCareer(n, "walked away"); }]],
    });
  }
  // [fix] every way a career can end (no offers, walked away, overseas...) keeps its history in n.legacy; before, only the
  // formal retirement did, so an unsigned player lost everything and came back as a rookie.
  function endCareer(n, how) {
    let kept = false;
    fireHook("onEndCareer", n, how, { keep() { kept = true; } });
    if (kept) return;
    n.retired = true;
    n.active = false;
    clearJob();
    if (!n.legacy || n.legacy.y !== yr()) {
      const sc = legacy(n);
      n.legacy = { score: sc, hof: false, champs: n.champs, how: how || "retired", seasons: n.seasons.filter((s) => s.w != null).length, allstar: n.allstar, y: yr() };
    }
  }
  function signDeal(n, t, c) {
    n.team = t.abbr;
    n.stage = "pro";
    ensureStyle(n, true);
    if (c && Number(c.sal) > 0) {
      const a = ensureAgent(n);
      const fee = agentFee(n, c.sal);
      c.gross = c.sal;
      c.fee = fee;
      c.sal = Math.max(1, Math.round(c.sal) - fee);
    }
    n.contract = c;
    syncJob(n);
    return c;
  }

  // ------------------------------------------------------------------ draft
  function runDraft(n, wasHs) {
    const o = ovr(n);
    const score = o + (n.pot - o) * 0.35 + n.hype * 0.25 + (n.fame - 10) * 0.1 + gauss() * 3;
    const cls = Array.from({ length: 80 }, () => 38 + Math.abs(gauss()) * 17 + rnd() * 12);
    const pickNo = 1 + cls.filter((v) => v > score).length;
    const lg = league();
    let order = D().slice().sort((a, b) => lg[a.abbr].w - lg[b.abbr].w);
    const lot = order.slice(0, 14).sort(() => rnd() - 0.5);
    order = [...lot, ...order.slice(14)];
    n.drafted = true;
    n.college = wasHs ? "" : n.school;
    if (pickNo > 60) {
      sayIt("I went undrafted in the NBA draft.");
      return card({
        iconSrc: ICON,
        title: "Draft night",
        lead: "Sixty names are called and yours is not one of them. Your phone is still quiet.",
        choices: [["Sign a two-way deal after the draft", () => {
          if (ovr(n) < 46 && ch(0.5)) { endCareer(n, "no team after the draft"); return note('No team', 'No team picked up your contract. It is over.'); }
          const t = pick(D());
          signDeal(n, t, { yrs: 2, sal: Math.round(650000 * ifx()), two: true, kind: "Two-way deal" });
          n.pickNo = 0;
          ensureRivals(n);
          sayIt(`I signed a two-way deal with the ${t.name}.`);
          card({ iconSrc: t.logo, title: "Welcome", lead: `The ${t.name} take a chance on you with a two-way deal.`, ok: () => openNba() });
        }], ["Play overseas (retire from the NBA dream)", () => { endCareer(n, "went overseas"); }]],
      });
    }
    const t = pickNo <= 30 ? order[pickNo - 1] : order[60 - pickNo];
    n.pickNo = pickNo;
    const first = pickNo <= 30;
    const sal = Math.round((first ? PICKSAL(pickNo) : 1250000 + (60 - pickNo) * 8000) * ifx());
    signDeal(n, t, { yrs: first ? 4 : 2, sal, kind: first ? "Rookie scale" : "Second-round deal", rookie: true });
    ensureRivals(n);
    n.fame = cl(n.fame + (first ? Math.max(5, 35 - pickNo) : 4));
    snd("achievement");
    sayIt(`I was drafted ${ord(pickNo)} overall by the ${t.name}.`);
    stat("Happiness", 8);
    card({
      iconSrc: t.logo,
      title: `Pick #${pickNo}`,
      lead: `With the ${ord(pickNo)} pick in the NBA draft, the ${t.name} select you. Your name is on the screen and your family is losing it.`,
      rows: [["Team", t.name], ["Coach", t.coach], ["Contract", `${n.contract.yrs} yr · ${money(sal)}/yr`]],
      ok: () => openNba(),
    });
  }

  // ------------------------------------------------------------------ yearly
  const growth = (n) => {
    const a = state.age;
    const o = ovr(n);
    if (n.pot < 100 && o >= n.pot - 2 && a <= 30 && ch(0.5)) n.pot = Math.min(100, n.pot + 1);
    let g;
    if (a <= 24) g = (n.pot - o) * 0.2 + rnd() * 1.6;
    else if (a <= 29) g = (n.pot - o) * 0.06 + gauss() * 0.7;
    else if (a <= 33) g = -rnd() * 1.2;
    else g = -(1 + rnd() * 2.2);
    if (n.fit < 40) g -= 1;
    SK.forEach(([k]) => {
      let d = g + gauss() * 0.8;
      if (k === "ath" && a >= 28) d -= 1;
      if (k === "shoot" && a >= 30) d += 0.5;
      n.sk[k] = cl(Math.round(n.sk[k] + d), 15, 100);
    });
  };
  function tick() {
    if (!on() || state.dead) return;
    const n = N();
    if (n.last === state.age) return;
    n.last = state.age;
    n.trainLeft = 5;
    n.intLeft = 2;
    const steps = [];
    if (n.rehab && n.rehab.season === state.age && !n.rehab.done) {
      const mod = Number(n.rehab.skill) || 0;
      if (mod) SK.forEach(([k]) => (n.sk[k] = cl((Number(n.sk[k]) || 30) + mod, 15, 100)));
      n.rehab.done = true;
    }
    growth(n);
    n.fit = cl(n.fit + 8 + ((Number(state.stats && state.stats.Health) || 50) - 50) / 6);
    n.hype = Math.max(0, n.hype - 3);
    if (n.stage === "hs") hsSeason(n, steps);
    else if (n.stage === "college") collegeSeason(n, steps);
    else if (n.stage === "pro") proSeason(n, steps);
    if (n.rehab && n.rehab.season === state.age) n.rehab = null;
    steps.push((next) => { fireHook("onSeasonEnd", n); next(); });
    chain(steps);
  }

  function injuryRoll(n) {
    if (n.inj) {
      n.inj.left -= 82;
      if (n.inj.left <= 0) n.inj = null;
    }
    const p = 0.12 + (60 - n.fit) / 300;
    if (!n.inj && ch(p)) {
      const i = pick(INJ.filter((x) => x[2] === 0 || ch(0.35)));
      n.inj = { name: i[0], left: i[1] * ri(8, 12) / 10, sev: i[2] };
      n.fit = cl(n.fit - 15);
      if (i[2] >= 1) SK.forEach(([k]) => (n.sk[k] = cl(n.sk[k] - (i[2] === 2 ? ri(1, 3) : ri(0, 1)))));
      return i;
    }
    return null;
  }

  // ------------------------------------------------------------------ [extras] shot minigame hook
  // FL_BBSHOT.play(opts, cb): callback API (bball-shot.js). Modes there: finals | buzzer | freethrow | hs | practice.
  const SHOT_MODE = { "hs-final": "buzzer", hs: "hs", finals: "finals", playoffs: "buzzer", buzzer: "buzzer", freethrow: "freethrow", practice: "practice" };
  const teamObj = (v) => {
    if (v && typeof v === "object") return v;
    const name = String(v || "");
    const d = D().find((x) => x.name === name);
    return { name, logo: d ? d.logo : undefined };
  };
  function shotOpts(mode, ctx) {
    const n = N();
    const t = tm(n);
    const c = ctx || {};
    const m = SHOT_MODE[mode] || "buzzer";
    const o = {
      mode: m,
      title: c.title || "The shot",
      subtitle: c.subtitle || "",
      myTeam: teamObj(c.myTeam || (t ? t.name : "")),
      oppTeam: teamObj(c.oppTeam || ""),
      skill: shotSkill(n),
      clutch: Math.round(cl(c.clutch == null ? 0.5 : c.clutch, 0, 1) * 100),
    };
    if (m !== "buzzer" && m !== "finals" && m !== "hs") {
      if (c.scoreMe != null) o.scoreMe = c.scoreMe;
      if (c.scoreOpp != null) o.scoreOpp = c.scoreOpp;
    }
    if (c.seconds) o.seconds = c.seconds;
    if (c.shots) o.shots = c.shots;
    return o;
  }
  // shooting skill for the minigame: the shoot rating leads, the overall and your style tilt it, height does not
  function shotSkill(n) {
    const sk = n.sk && n.sk.shoot != null ? n.sk.shoot : ovr(n);
    return cl(Math.round(sk * 0.65 + ovr(n) * 0.35 + (styleOf(n) === "3&D" || styleOf(n) === "scorer" ? 3 : 0)), 1, 99);
  }
  // true if the minigame took over (cb fires once with its result), false if it is not installed
  function runShot(n, mode, ctx, done) {
    try {
      const B = window.FL_BBSHOT;
      if (!B || typeof B.play !== "function") return false;
      let fired = false;
      B.play(shotOpts(mode, ctx), (r) => {
        if (fired) return;
        fired = true;
        done(r || null);
      });
      return true;
    } catch (e) {
      warn("shot", e);
      return false;
    }
  }
  function shotHook(mode, ctx, cb) {
    return runShot(N(), mode, ctx, cb || (() => {}));
  }
  const shotWin = (res) => !!res && (typeof res.win === "boolean" ? res.win : typeof res.made === "boolean" ? res.made : false);
  function simShot(ctx, mode) {
    const B = window.FL_BBSHOT;
    try {
      if (B && typeof B.simulate === "function") return { ...B.simulate(shotOpts(mode || "buzzer", ctx)), simulated: true };
    } catch (e) {
      warn("simShot", e);
    }
    const n = N();
    const c = ctx || {};
    const p = cl(0.24 + shotSkill(n) / 200 + (Number(c.clutch) || 0.5) / 100, 0.15, 0.9);
    const made = ch(p);
    return { made, attempts: 1, points: made ? Number(c.points) || 2 : 0, win: made, perfect: made && ch(0.1), summary: made ? "It went in. The place erupts." : "It rimmed out.", simulated: true };
  }
  function shotStep(n, mode, title, subtitle, ctx, done) {
    const finish = (res, simmed) => {
      const win = shotWin(res);
      if (window.FL_SND) {
        try {
          FL_SND.result(win);
        } catch {}
      }
      const summary = res && res.summary ? String(res.summary) : win ? "It went in." : "It rimmed out.";
      note(title, summary + (simmed ? " (simulated)" : ""), () => done({ result: res || null, win, simmed: !!simmed }));
    };
    card({
      iconSrc: ICON,
      title,
      lead: subtitle,
      rows: [["My team", ctx.myTeam || (tm(n) ? tm(n).name : "")], ["Opponent", ctx.oppTeam || ""], ["Clutch", `${Math.round((ctx.clutch == null ? 0.5 : ctx.clutch) * 100)}%`]],
      choices: [
        ["Play the shot", () => {
          const handled = runShot(n, mode, ctx, (res) => finish(res || simShot(ctx, mode), false));
          if (!handled) note("Simulated", "The shot minigame is not installed, so the shot is simulated.", () => finish(simShot(ctx, mode), true));
        }],
        ["Sim it", () => finish(simShot(ctx, mode), true)],
      ],
    });
  }
  const rehabMult = (n) => (n.rehab && n.rehab.season === state.age ? Number(n.rehab.games) || 1 : 1);
  function rehabStep(n, inj, steps) {
    if (!inj || Number(inj[2]) < 1) return;
    steps.push((next) => {
      card({
        iconSrc: "emoji/1f3e5.png",
        title: "Rehab plan",
        lead: `The doctors sit you down after ${inj[0]}. How you come back matters more than how fast you come back.`,
        rows: [["Injury", inj[0]], ["Projected games out", String(Math.round(inj[1]))]],
        choices: [
          ["Aggressive rehab", () => {
            n.rehab = { season: state.age + 1, games: 0.82, skill: -1, done: false };
            n.fit = cl((Number(n.fit) || 50) - 6);
            stat("Happiness", -2);
            note("Aggressive rehab", "You attack the rehab. You should be ready sooner, but the body may pay for it.", next);
          }],
          ["Standard rehab", () => {
            n.rehab = { season: state.age + 1, games: 0.92, skill: 0, done: false };
            n.fit = cl((Number(n.fit) || 50) + 2);
            note("Standard rehab", "You follow the plan. No shortcuts, no surprises.", next);
          }],
          ["Surgery", () => {
            n.rehab = { season: state.age + 1, games: 0.55, skill: 1, done: false };
            n.fit = cl((Number(n.fit) || 50) + 8);
            note("Surgery", "You go under the knife. You will miss a lot of next season, but the fix is permanent.", next);
          }],
        ],
      });
    });
  }

  function hsSeason(n, steps) {
    const inj = injuryRoll(n);
    const games = Math.max(5, Math.round((inj ? Math.max(5, 28 - Math.round(n.inj ? n.inj.left / 3 : 0)) : 28) * rehabMult(n)));
    const ln = lineOf(n, games);
    n.seasons.push(ln);
    const hsFinal = n.age >= 15 && ch(cl(0.18 + ovr(n) / 350, 0.12, 0.5));
    const hon = [];
    if (ovr(n) >= 66 && ch(0.5)) hon.push("All-State");
    if (n.age >= 17 && ovr(n) >= 74 && ch(0.5)) { hon.push("McDonald's All-American"); n.hype += 14; }
    n.hype += Math.max(0, (ovr(n) - 50) / 3);
    n.fame = cl(n.fame + (ovr(n) - 40) / 10);
    n.trust = cl(n.trust + ri(-3, 5));
    hon.forEach((h) => n.awards.push({ y: yr(), a: h }));
    steps.push(info(`${yr()} · High school`, `${ln.ppg} points, ${ln.rpg} rebounds and ${ln.apg} assists per game as a ${ln.role.toLowerCase()}.${inj ? ` You missed time with ${inj[0]}.` : ""}${hon.length ? ` ${hon.join(", ")}.` : ""}`, [["Overall", String(ovr(n))], ["Hype", `${Math.round(n.hype)}`]]));
    if (hsFinal)
      steps.push((next) => {
        const opp = pick(D());
        shotStep(n, "hs-final", "State final · Game winner", "The state championship comes down to one possession. The ball is in your hands.", {
          title: "State final", subtitle: "One shot for the title", myTeam: n.school || "High school", oppTeam: opp ? opp.name : "State finalist", clutch: 0.62, scoreMe: 58, scoreOpp: 58, points: 2,
        }, (out) => {
          if (out.win) {
            n.awards.push({ y: yr(), a: "State champions" });
            n.hype += 10;
            n.fame = cl(n.fame + 5);
            stat("Happiness", 6);
            addHighlight(n, { type: "buzzer", team: n.school || "HS", opp: opp ? opp.name : "State finalist", text: "Game-winner in the state championship" });
            sayIt("I hit the game-winner to win the state championship.");
          } else {
            n.hype = Math.max(0, n.hype - 2);
            stat("Happiness", -2);
          }
          next();
        });
      });
    rehabStep(n, inj, steps);
    if (state.age >= 17 || (state.age >= 16 && ovr(n) > 80)) {
      steps.push((next) => {
        if (state.age >= 18) {
          n.stage = "college";
          n.collegeYr = 1;
          return collegeOffers(next);
        }
        next();
      });
    }
    eventsStep(n, steps);
  }

  function collegeSeason(n, steps) {
    const inj = injuryRoll(n);
    const games = Math.max(6, Math.round((inj ? Math.max(6, 35 - Math.round(n.inj ? n.inj.left / 3 : 0)) : 35) * rehabMult(n)));
    const ln = lineOf(n, games);
    n.seasons.push(ln);
    const hon = [];
    const tourney = ch(cl(0.01 + (n.pres - 40) / 400 + ovr(n) / 900, 0, 0.35));
    if (tourney) { hon.push("NCAA champions"); n.awards.push({ y: yr(), a: "NCAA champions", k: "ncaa" }); n.fame += 10; }
    if (ovr(n) >= 70 && ch(0.5)) { hon.push("All-American"); n.hype += 12; n.awards.push({ y: yr(), a: "All-American" }); }
    n.hype += Math.max(0, (ovr(n) - 55) / 2.5);
    n.fame = cl(n.fame + (ovr(n) - 45) / 7);
    steps.push(info(`${yr()} · ${n.school}`, `Year ${n.collegeYr}: ${ln.ppg} points, ${ln.rpg} rebounds and ${ln.apg} assists per game${inj ? ` after ${inj[0]}` : ""}.${hon.length ? ` ${hon.join(", ")}.` : ""}`, [["Overall", String(ovr(n))], ["Draft hype", `${Math.round(n.hype)}`]], ICON));
    rehabStep(n, inj, steps);
    steps.push((next) => {
      const yrc = n.collegeYr;
      n.collegeYr++;
      const go = () => {
        runDraft(n, false);
      };
      if (yrc >= 4) return go();
      if (state.age >= 19 && state.age >= 18 + yrc - 1) {
        const o = ovr(n);
        const proj = o + (n.pot - o) * 0.35 + n.hype * 0.25;
        return card({
          iconSrc: ICON,
          title: "Declare for the draft?",
          lead: `Scouts have you projected as ${proj >= 78 ? "a lottery pick" : proj >= 66 ? "a first-round pick" : proj >= 56 ? "a second-round pick" : "a long shot"}. One more year of college could raise or hurt your stock.`,
          rows: [["Overall", String(o)], ["Draft hype", `${Math.round(n.hype)}`]],
          choices: [["Declare", go], ["Stay in school", next]],
        });
      }
      next();
    });
    eventsStep(n, steps);
  }

  // ------------------------------------------------------------------ pro season
  function proSeason(n, steps) {
    ensureStyle(n, true);
    ensureAgent(n);
    ensureRivals(n);
    const t = tm(n) || pick(D());
    if (!t) return;
    if (!n.team) n.team = t.abbr;
    const o = ovr(n);
    n.yrsPro++;
    const boost = (o - 62) * (role(n) === "Bench" ? 0.1 : role(n) === "Rotation" ? 0.28 : 0.45);
    const inj = injuryRoll(n);
    let games = ri(66, 80);
    if (n.inj) games = Math.max(0, Math.round(82 - n.inj.left));
    if (n.contract && n.contract.two) games = Math.min(games, 40);
    games = Math.max(0, Math.round(games * rehabMult(n)));
    const res = simLeague(n.team, boost);
    const lg = league();
    const w = lg[n.team].w;
    const ln = lineOf(n, games);
    ln.w = w;
    ln.rounds = res.rounds[n.team] || 0;
    ln.champ = res.champ === n.team;
    n.seasons.push(ln);
    // awards (playing style changes the award odds)
    const sy = STY(n);
    const noise = gauss() * 2.5;
    const sc = ln.ppg;
    const elite = games >= 55;
    const aw = [];
    const award = (key, label) => {
      n.awards.push({ y: yr(), a: label, k: key });
      aw.push(label);
      if (key === "mvp") n.fame += 20;
    };
    if (elite && ovr(n) + noise >= 77 && sc >= 17) { n.allstar++; award("allstar", "All-Star"); n.fame += 6; if (ovr(n) + noise >= 86 && ch(0.2)) award("asmvp", "All-Star MVP"); }
    if (elite && ovr(n) + noise >= 88) award("allnba", "All-NBA First Team");
    else if (elite && ovr(n) + noise >= 84) award("allnba", "All-NBA Second Team");
    else if (elite && ovr(n) + noise >= 80) award("allnba", "All-NBA Third Team");
    if (elite && ovr(n) + noise >= 92 && w >= 50 && ch(cl(0.45 * sy.mvp, 0.05, 0.85))) award("mvp", "MVP");
    if (elite && n.sk.def >= 82 && ovr(n) + noise >= 78 && ch(cl(0.28 * sy.dpoy, 0.03, 0.85))) award("dpoy", "Defensive Player of the Year");
    else if (elite && n.sk.def >= 74 && ovr(n) + noise >= 70 && ch(cl(0.2 * sy.dpoy, 0.03, 0.8))) award("alld", "All-Defensive Team");
    if (elite && sc >= 28 && ch(cl(0.5 * sy.scorer, 0.02, 0.95))) award("scorer", "Scoring Champion");
    if (n.yrsPro === 1 && games >= 40 && ovr(n) + noise >= 64 && ch(0.35)) award("roy", "Rookie of the Year");
    if (ln.role === "Rotation" && sc >= 12 && games >= 55 && ch(0.15)) award("smoy", "Sixth Man of the Year");
    if (ln.champ) {
      n.champs++;
      award("champ", "NBA Champion");
      if (ovr(n) + noise >= 76 && games >= 50 && ch(0.3)) award("fmvp", "Finals MVP");
    }
    const lvl = ovr(n);
    n.fame = cl(n.fame + (lvl - 55) / 10 + (ln.champ ? 8 : 0) + (ln.rounds >= 2 ? 2 : 0));
    n.trust = cl(n.trust + (ln.role === "Starter" ? 2 : -1) + ri(-4, 4));
    stat("Happiness", ln.champ ? 10 : w >= 50 ? 2 : -1);
    const seed = res.seeds[n.team];
    const inFinals = res.finals === n.team || ln.champ;
    const resTxt = ln.champ ? "You won the NBA championship!" : res.finals === n.team ? "You lost in the NBA Finals." : seed ? `Playoffs: eliminated after ${ln.rounds === 0 ? "round 1" : ln.rounds === 1 ? "round 2" : "the conference finals"}.` : "The team missed the playoffs.";
    genHighlights(n, ln, res, t);
    steps.push(info(`${yr()} · ${t.name}`, `${w}-${82 - w}. ${resTxt}${inj ? ` You missed time with ${inj[0]}.` : ""}`, [
      ["Role", ln.role], ["Style", sy.n], ["Games", String(games)], ["Points", String(ln.ppg)], ["Rebounds", String(ln.rpg)], ["Assists", String(ln.apg)], ["Steals", String(ln.stl)], ["Blocks", String(ln.blk)], ["Overall", String(ovr(n))], ...aw.map((a) => ["Award", a]),
    ], aw.includes("NBA Champion") ? TROPHY.champ : t.logo));
    if (ln.champ) sayIt(`I won the NBA championship with the ${t.name}.`);
    aw.filter((a) => a !== "NBA Champion").forEach((a) => sayIt(`I was named ${a}.`));
    rehabStep(n, inj, steps);
    if (inFinals) steps.push((next) => finalsShotStep(n, ln, res, next));
    else if (seed && ln.rounds >= 1 && ch(0.3)) steps.push((next) => playoffShotStep(n, ln, res, next));
    // endorsements
    if (n.endorse) {
      addMoney(Math.round(n.endorse.pay * ifx()));
    }
    // contract
    if (n.contract) {
      n.contract.yrs--;
      n.contract.sal *= 1.03 > 1 && n.contract.rookie ? 1.04 : 1;
    }
    if (n.contract && n.contract.yrs <= 0) {
      if (n.contract.po) steps.push((next) => playerOptionCard(n, next));
      else steps.push((next) => freeAgency(n, next));
    } else {
      syncJob(n);
      if (n.contract && !n.contract.rookie && ch(0.12)) steps.push((next) => tradeCard(n, next));
      if (n.contract && n.contract.yrs >= 1 && !n.contract.two && !n.contract.rookie && ch(0.14)) steps.push((next) => extensionOffer(n, next));
    }
    steps.push((next) => endorseOffer(n, next));
    steps.push((next) => styleYearStep(n, next));
    eventsStep(n, steps);
    rivalsStep(n, steps, { allstar: aw.includes("All-Star"), playoffs: ln.rounds >= 1, finals: inFinals, champ: ln.champ, retire: state.age >= 33 });
    steps.push((next) => {
      if (n.retired || !n.active) return;
      if (state.age >= 33 && (ovr(n) < 55 || state.age >= 40 || (state.age >= 36 && ch(0.35)))) return retireCard(n, true);
      next();
    });
  }

  // ------------------------------------------------------------------ [extras] finals shot, playoff buzzer and style cards
  function finalsShotStep(n, ln, res, next) {
    const t = tm(n) || D()[0];
    const oppAb = res.finals === n.team ? res.champ : res.finals;
    const opp = TEAM(oppAb) || pick(D());
    const ctx = { title: "NBA Finals", subtitle: "Game 7, one possession left. The whole season is on your fingertips.", myTeam: t ? t.name : "NBA", oppTeam: opp ? opp.name : "NBA", clutch: 1, scoreMe: 101, scoreOpp: 100, points: 2 };
    shotStep(n, "finals", "NBA Finals · The last shot", ctx.subtitle, ctx, (out) => {
      if (out.win) {
        if (!ln.champ) {
          ln.champ = true;
          n.champs++;
          n.awards.push({ y: yr(), a: "NBA Champion", k: "champ" });
          n.fame = cl(n.fame + 8);
          stat("Happiness", 8);
          sayIt(`I hit the shot and we won the NBA championship with the ${t ? t.name : "team"}.`);
        }
        if (!n.awards.some((a) => a.y === yr() && a.k === "fmvp") && ch(0.45)) {
          n.awards.push({ y: yr(), a: "Finals MVP", k: "fmvp" });
          n.fame = cl(n.fame + 6);
          sayIt("I was named Finals MVP.");
        }
        addHighlight(n, { type: "finals", team: n.team, opp: opp ? opp.abbr : "", text: "Game-winner in the NBA Finals" });
      } else {
        stat("Happiness", -4);
      }
      syncJob(n);
      next();
    });
  }
  function playoffShotStep(n, ln, res, next) {
    const t = tm(n);
    const oppAb = pick(D().filter((x) => !t || x.abbr !== t.abbr)).abbr;
    const opp = TEAM(oppAb);
    const ctx = { title: "Playoff buzzer", subtitle: "Down one in the playoffs. The clock is bleeding.", myTeam: t ? t.name : "NBA", oppTeam: opp ? opp.name : "NBA", clutch: 0.85, scoreMe: 98, scoreOpp: 99, points: 3 };
    shotStep(n, "playoffs", "Playoff buzzer beater", ctx.subtitle, ctx, (out) => {
      if (out.win) {
        n.fame = cl(n.fame + 7);
        n.trust = cl(n.trust + 3);
        stat("Happiness", 5);
        addHighlight(n, { type: "buzzer", team: n.team, opp: opp ? opp.abbr : "", text: "Buzzer beater in the playoffs" });
        sayIt("I hit a buzzer beater in the playoffs.");
      } else {
        stat("Happiness", -3);
      }
      next();
    });
  }
  function styleYearStep(n, next) {
    if (n.styleYear === yr()) return next();
    if (!ch(0.12)) return next();
    n.styleYear = yr();
    const cur = styleOf(n);
    card({
      iconSrc: ICON,
      title: "Your game is changing",
      lead: `Coaches see a different role for you. Right now you are a ${STYLES[cur].n.toLowerCase()}. Changing your style costs one year of rhythm.`,
      rows: [["Current", STYLES[cur].n], ["Trainer", "One year of reduced production if you switch"]],
      choices: [...STYLE_KEYS.filter((k) => k !== cur).map((k) => [STYLES[k].n, () => {
        switchStyle(n, k);
        note("New style", `You are now a ${STYLES[k].n.toLowerCase()}. It will take a year to feel natural.`, next);
      }]), ["Keep my game", next]],
    });
  }
  function genHighlights(n, ln, res, t) {
    const opp = () => {
      const pool = D().filter((x) => x.abbr !== n.team);
      return pool.length ? pick(pool).name : "a rival";
    };
    if (ln.ppg >= 30 && ch(0.12)) addHighlight(n, { type: "scoring", team: n.team, opp: opp(), text: `${60 + ri(0, 9)}-point game` });
    else if (ln.ppg >= 22 && ch(cl((ln.ppg - 20) / 45, 0.05, 0.45))) addHighlight(n, { type: "scoring", team: n.team, opp: opp(), text: `${50 + ri(0, 11)}-point game` });
    else if (ln.ppg >= 16 && ch(0.16)) addHighlight(n, { type: "scoring", team: n.team, opp: opp(), text: `${40 + ri(0, 9)}-point game` });
    if (ln.rpg >= 6 && ln.apg >= 6 && ch(0.12 + (ln.rpg + ln.apg - 12) / 120)) addHighlight(n, { type: "triple", team: n.team, opp: opp(), text: "Triple-double" });
    if (ln.rounds >= 2 && ln.ppg >= 22 && ch(0.2)) addHighlight(n, { type: "playoffs", team: n.team, opp: opp(), text: `${40 + ri(0, 11)} points in a playoff game` });
    if (ln.champ && ch(0.25)) addHighlight(n, { type: "finals", team: n.team, opp: opp(), text: "40-point close-out game in the NBA Finals" });
    if (ch(cl(0.03 + ((Number(n.sk && n.sk.shoot) || 50) - 50) / 1800, 0.02, 0.09))) addHighlight(n, { type: "buzzer", team: n.team, opp: opp(), text: "Buzzer beater to win the game" });
  }
  function playerOptionCard(n, next) {
    const c = n.contract;
    card({
      iconSrc: tm(n) ? tm(n).logo : ICON,
      title: "Player option",
      lead: "The final year of your contract is a player option. You can pick it up or bet on the market.",
      rows: [["Salary", `${money(c.sal)}/yr`], ["Team", tm(n) ? tm(n).name : ""]],
      choices: [
        ["Pick up the option", () => { c.yrs = 1; c.po = false; syncJob(n); note("Option picked up", "You stay for one more year.", next); }],
        ["Decline and test free agency", () => { freeAgency(n, next); }],
      ],
    });
  }

  function endorseOffer(n, next) {
    if (n.endorse || n.fame < 35 || !ch(0.45)) return next();
    const pay = Math.round((n.fame - 25) * 70000 * (1 + (ovr(n) - 70) / 40));
    const b = pick(BRANDS);
    card({
      iconSrc: "emoji/1f45f.png",
      title: "Sneaker deal",
      lead: `${b} wants you as the face of their next shoe line.`,
      rows: [["Brand", b], ["Pay", `${money(pay)}/yr`]],
      choices: [["Sign it", () => { n.endorse = { brand: b, pay }; n.fame = cl(n.fame + 3); sayIt(`I signed a shoe deal with ${b}.`); next(); }], ["Decline", next]],
    });
  }

  // ------------------------------------------------------------------ free agency, trades
  function freeAgency(n, next) {
    const o = ovr(n);
    if (o < 52 && (n.contract ? n.contract.yrs <= 0 : true) && (n.contract && (n.contract.two || n.yrsPro >= 3))) {
      return card({ iconSrc: ICON, title: "No offers", lead: "Your contract expires and nobody calls. The league has moved on.", ok: () => { endCareer(n, "no offers in free agency"); sayIt("My NBA career ended when no team offered me a contract."); } });
    }
    const a = ensureAgent(n);
    const val = FASAL(o) * (1 + (n.fame - 40) / 400) * (1 + (a.skill - 50) / 600);
    const offers = [];
    const cur = tm(n);
    const mk = (t, f, yrs) => ({ t, yrs, sal: Math.round(Math.min(58000000, val * f) * ifx()) });
    if (cur && n.trust >= 30) offers.push(mk(cur, 1.05, ri(2, 4)));
    const pool = D().filter((t) => !cur || t.abbr !== cur.abbr).sort(() => rnd() - 0.5).slice(0, o >= 64 ? 3 : 2);
    pool.forEach((t, i) => offers.push(mk(t, 0.85 + rnd() * 0.5, ri(1, 5))));
    const minSal = Math.round(1300000 * ifx());
    card({
      iconSrc: cur ? cur.logo : ICON,
      title: "Free agency",
      lead: `Your contract is up. ${a.name} is working the phones. Overall ${o}, fame ${Math.round(n.fame)}%.`,
      rows: [["Agent", `${a.name} · skill ${a.skill} · fee ${Math.round(a.fee * 100)}%`], ["Offers", String(offers.length)]],
      choices: [
        ...offers.map((f) => [`${f.t.name} · ${f.yrs} yr · ${money(Math.max(minSal, f.sal))}/yr`, () => faNegotiate(n, f, next)]),
        ["Retire", () => retireCard(n, false)],
      ],
    });
  }
  function faNegotiate(n, f, next) {
    const a = ensureAgent(n);
    const cur = tm(n);
    const same = cur && f.t.abbr === cur.abbr;
    const o = ovr(n);
    const minSal = Math.round(1300000 * ifx());
    const take = (kind) => {
      const gross = Math.max(minSal, Math.round(f.sal));
      const c = signDeal(n, f.t, { yrs: f.yrs, sal: gross, kind: kind || (same ? "Re-signed" : "Free agent deal"), po: !!f.po });
      n.trust = same ? n.trust : 55;
      sayIt(`I ${same ? "re-signed with" : "signed with"} the ${f.t.name} for ${money(c.sal)} a year.`);
      note("Signed", `${f.yrs} years with the ${f.t.name}. Net ${money(c.sal)}/yr after the ${money(c.fee || 0)} agent fee.`, next);
    };
    const counterP = cl(0.12 + (a.skill - 40) / 170 + (o - 70) / 260 + ((Number(n.fame) || 0) - 40) / 500, 0.08, 0.86);
    const optP = cl(0.1 + (a.skill - 50) / 160 + ((Number(n.trust) || 50) - 50) / 280, 0.08, 0.8);
    const satP = cl(0.2 + (a.skill - 50) / 180 + ((Number(n.fame) || 0) - 40) / 500, 0.12, 0.82);
    card({
      iconSrc: f.t.logo,
      title: "Negotiation",
      lead: `${a.name} is on the phone with the ${f.t.name}. The offer is ${f.yrs} years at ${money(Math.max(minSal, f.sal))} a year.`,
      rows: [["Agent", `${a.name} · skill ${a.skill}`], ["Market", money(FASAL(o) * ifx())], ["Current deal", `${f.yrs} yr`]],
      choices: [
        ["Accept the offer", () => take()],
        ["Counteroffer", () => {
          if (ch(counterP)) {
            f.sal = Math.round(f.sal * 1.12);
            f.yrs = Math.min(5, f.yrs + 1);
            note("Counteroffer accepted", `The ${f.t.name} improve the offer to ${f.yrs} years and ${money(Math.max(minSal, f.sal))}/yr.`, () => faNegotiate(n, f, next));
          } else if (ch(0.35)) note("Offer pulled", `The ${f.t.name} move on to another player.`, next);
          else note("Counteroffer rejected", "They will not move. The original offer is still on the table.", () => faNegotiate(n, f, next));
        }],
        ["Ask for a player option", () => {
          if (ch(optP)) {
            f.po = true;
            note("Player option added", "Your agent gets a player option into the deal. You control the final year.", () => faNegotiate(n, f, next));
          } else note("No option", "They refuse the player option. The rest of the offer stands.", () => faNegotiate(n, f, next));
        }],
        ["Sign-and-trade", () => {
          if (!cur || same) note("Not now", "A sign-and-trade needs your current team and a new one.", () => faNegotiate(n, f, next));
          else if (ch(satP)) take("Sign-and-trade");
          else note("No sign-and-trade", `The ${f.t.name} would rather keep their assets.`, () => faNegotiate(n, f, next));
        }],
        ["Walk away", next],
      ],
    });
  }
  function extensionOffer(n, next) {
    const cur = tm(n);
    if (!cur || !n.contract) return next();
    const a = ensureAgent(n);
    const offer = { yrs: ri(2, 4), sal: Math.round(n.contract.sal * 1.15) };
    const take = (po) => {
      const gross = Math.round(offer.sal * (po ? 1.02 : 1));
      const fee = Math.round(gross * a.fee);
      a.earned = (Number(a.earned) || 0) + fee;
      n.contract.gross = gross;
      n.contract.fee = fee;
      n.contract.sal = Math.max(1, gross - fee);
      n.contract.yrs += offer.yrs;
      n.contract.po = !!po;
      n.contract.kind = "Extension";
      syncJob(n);
      sayIt(`I signed a ${offer.yrs}-year extension with the ${cur.name}.`);
      note("Extension signed", `${offer.yrs} more years. Net ${money(n.contract.sal)}/yr after the ${money(fee)} agent fee.`, next);
    };
    const open = () =>
      card({
        iconSrc: cur.logo,
        title: "Contract extension",
        lead: `${cur.name} want to lock you up. ${a.name} thinks there is room to negotiate.`,
        rows: [["Offer", `${offer.yrs} yr · ${money(offer.sal)}/yr`], ["Agent", `${a.name} · skill ${a.skill}`]],
        choices: [
          ["Accept the extension", () => take(false)],
          ["Counteroffer", () => {
            const p = cl(0.12 + (a.skill - 40) / 170 + (ovr(n) - 70) / 260, 0.08, 0.86);
            if (ch(p)) {
              offer.sal = Math.round(offer.sal * 1.08);
              offer.yrs = Math.min(5, offer.yrs + 1);
              note("Counteroffer accepted", `They improve it to ${offer.yrs} years and ${money(offer.sal)}/yr.`, open);
            } else note("Counteroffer rejected", "The extension stays where it was.", open);
          }],
          ["Ask for a player option", () => {
            if (ch(cl(0.1 + (a.skill - 50) / 160 + ((Number(n.trust) || 50) - 50) / 280, 0.08, 0.8))) take(true);
            else note("No option", "They will not give you the option year.", open);
          }],
          ["Wait for free agency", () => { n.trust = cl((Number(n.trust) || 50) - 2); next(); }],
        ],
      });
    open();
  }
  function tradeCard(n, next) {
    const cur = tm(n);
    const t = pick(D().filter((x) => x.abbr !== cur.abbr));
    card({
      iconSrc: t.logo,
      title: "You have been traded",
      lead: `The ${cur.name} send you to the ${t.name}. Your phone will not stop buzzing.`,
      choices: [["Accept it", () => {
        n.team = t.abbr;
        n.trust = 55;
        n.contract.sal = n.contract.sal;
        sayIt(`I was traded to the ${t.name}.`);
        syncJob(n);
        next();
      }], ["Demand to stay (risky)", () => {
        if (ch(0.35)) { stat("Happiness", 4); note("It worked", "The front office backs down. You stay.", next); }
        else { n.team = t.abbr; n.trust = 40; syncJob(n); sayIt(`I was traded to the ${t.name} anyway.`); note("Traded anyway", "They did it anyway, and word got around that you are difficult.", next); }
      }]],
    });
  }

  // ------------------------------------------------------------------ retirement
  function legacy(n) {
    const a = (k) => n.awards.filter((x) => x.k === k).length;
    return n.champs * 14 + a("mvp") * 22 + a("fmvp") * 10 + a("dpoy") * 9 + a("allnba") * 4 + n.allstar * 3 + a("scorer") * 5 + Math.round(n.seasons.filter((s) => s.team && s.w != null).reduce((s, x) => s + x.ppg * x.g, 0) / 900);
  }
  function retireCard(n, forced) {
    const go = () => {
      n.retired = true;
      n.active = false;
      clearJob();
      const sc = legacy(n);
      const hof = sc >= 60;
      n.legacy = { score: sc, hof, champs: n.champs };
      sayIt(hof ? "I retired from the NBA and was elected to the Hall of Fame." : "I retired from the NBA.");
      const pro = n.seasons.filter((s) => s.w != null);
      const g = pro.reduce((s, x) => s + x.g, 0) || 1;
      const pts = (pro.reduce((s, x) => s + x.ppg * x.g, 0) / g).toFixed(1);
      if (hof) { n.fame = 100; stat("Happiness", 12); }
      const rv = n.rivals;
      const rvTxt = rv && rv.mentor ? ` ${rv.mentor.name} was there when you made it official.` : "";
      fireHook("onRetire", n);
      card({
        iconSrc: hof ? "bball/hof.png" : ICON,
        title: hof ? "Hall of Fame" : "Retirement",
        lead: (hof ? "A legendary career. Your jersey goes to the rafters and your bust to Springfield." : "The game gave you a lot. Time for what comes next.") + rvTxt,
        rows: [["Seasons", String(pro.length)], ["Career points per game", pts], ["Championships", String(n.champs)], ["All-Stars", String(n.allstar)], ["Legacy score", String(sc)]],
        ok: () => {
          try { if (window.FL_BBAFTER && typeof window.FL_BBAFTER.open === "function") window.FL_BBAFTER.open(); } catch (e) { warn("after", e); }
        },
      });
    };
    if (forced) return card({ iconSrc: ICON, title: "The end of the road", lead: "Your body and the numbers agree: it is time to hang it up.", ok: go });
    card({ iconSrc: ICON, title: "Retire?", lead: "You walk away from the league. You cannot come back.", choices: [["Retire", go], ["Keep playing", () => {}]] });
  }

  // ------------------------------------------------------------------ events
  const bonus = (n) => ({ ppg: n.seasons.length ? n.seasons[n.seasons.length - 1].ppg : 0 });
  const mate = (n) => {
    const t = tm(n);
    return t ? pick(t.players).n : "a teammate";
  };
  const fxApply = (n, fx) => {
    if (!fx) return;
    if (fx.skill) SK.forEach(([k]) => (n.sk[k] = cl(n.sk[k] + fx.skill, 15, 100)));
    if (fx.fame) n.fame = cl(n.fame + fx.fame);
    if (fx.trust) n.trust = cl(n.trust + fx.trust);
    if (fx.fit) n.fit = cl(n.fit + fx.fit);
    if (fx.hype) n.hype = Math.max(0, n.hype + fx.hype);
    if (fx.hap) stat("Happiness", fx.hap);
    if (fx.hea) stat("Health", fx.hea);
    if (fx.money) addMoney(Math.round(fx.money * ifx()));
    if (fx.inj) { n.inj = { name: "a bad injury", left: fx.inj, sev: 1 }; }
  };
  const EV = [
    { id: "agent", st: ["pro"], w: 3, t: "Your agent calls", d: (n) => "Your agent says another agency wants to sign you and promises bigger deals.", c: [
      ["Switch agents", 0.55, { fame: 4, money: 150000 }, { fame: -4, hap: -3 }, "The new agent finds you a few small deals.", "The new agent is all talk and the old one is furious."],
      ["Stay loyal", null, { hap: 2, trust: 2 }, null, "You stay put. The old agent works harder for you."],
    ] },
    { id: "coach", st: ["pro", "college"], w: 4, t: "Words with the coach", d: (n) => `${tm(n) ? tm(n).coach : "The coach"} benches you in the fourth quarter and you did not like it.`, c: [
      ["Talk to him privately", 0.7, { trust: 6 }, { trust: -5, hap: -2 }, "You clear the air. He respects it.", "He takes it as an attack."],
      ["Say it to the media", 0.3, { fame: 4, hype: 2 }, { trust: -14, fame: -3 }, "The fans take your side.", "The coach is livid and so is the front office."],
      ["Swallow it", null, { hap: -2, trust: 1 }, null, "You keep it inside."],
    ] },
    { id: "rival", st: ["pro", "college", "hs"], w: 4, t: "Trash talk", d: (n) => "A rival star talks trash to you during warm-ups and the whole arena sees it.", c: [
      ["Answer on the court", 0.55, { fame: 4, hype: 3, skill: 0 }, { fame: -2, hap: -3 }, "You drop a big night on him. The clip is everywhere.", "He torches you and you hear about it."],
      ["Ignore him", null, { hap: 1 }, null, "You stay quiet."],
    ] },
    { id: "charity", st: ["pro"], w: 3, t: "Charity game", d: (n) => "A kids' hospital asks you to host a charity game.", c: [
      ["Host it and donate", null, { fame: 4, hap: 6, money: -50000, trust: 2 }, null, "The kids remember it forever, and so do you."],
      ["Send a signed jersey", null, { fame: 1, hap: 1 }, null, "A nice gesture, nothing more."],
    ] },
    { id: "dunk", st: ["pro"], w: 2, t: "Dunk contest", d: (n) => "The league invites you to the All-Star Saturday dunk contest.", c: [
      ["Enter", (n) => cl(0.2 + n.sk.ath / 180, 0.2, 0.7), { fame: 8, hype: 3, hap: 4 }, { hea: -6, fame: -2 }, "A perfect fifty. The arena erupts.", "You bang it off the rim and hurt your wrist."],
      ["Pass", null, { fit: 4 }, null, "You rest."],
    ] },
    { id: "party", st: ["pro", "college"], w: 4, t: "A wild night", d: (n) => "Teammates invite you out the night before a big game.", c: [
      ["Go", 0.4, { hap: 6, fame: 1 }, { fit: -12, trust: -6, fame: -2 }, "A great night and no consequences.", "You play like a ghost and the coach noticed."],
      ["Stay in", null, { fit: 5, trust: 3 }, null, "You sleep early and feel it."],
    ] },
    { id: "buzzer", st: ["pro", "college", "hs"], w: 3, t: "Buzzer beater", d: (n) => "Down one, three seconds left. The ball is yours.", c: [
      ["Take the shot", (n) => cl(0.2 + n.sk.shoot / 220, 0.2, 0.6), { fame: 8, hype: 5, hap: 8, trust: 4 }, { hap: -5, fame: -3 }, "Bang! The crowd goes wild.", "It rattles out. You are crushed."],
      ["Pass to the open man", 0.6, { trust: 3, hap: 2 }, { trust: -1 }, "The pass works. Everyone shares the win.", "He misses. You take the blame anyway."],
    ] },
    { id: "social", st: ["pro", "college"], w: 4, t: "A post goes viral", d: (n) => "A rough tweet from your past surfaces and it is trending.", c: [
      ["Apologize publicly", 0.7, { fame: -1, trust: 2 }, { fame: -5 }, "People forgive you.", "The apology makes things worse."],
      ["Say nothing", 0.4, {}, { fame: -6, hap: -4 }, "It blows over.", "It lingers all week."],
    ] },
    { id: "veteran", st: ["pro"], w: 3, t: "A veteran takes you under his wing", d: (n) => `${mate(n)} offers to show you how to prepare like a pro.`, c: [
      ["Listen and learn", null, { skill: 1, trust: 3, fit: 3 }, null, "Everything you pick up is worth it."],
      ["Do it your way", 0.4, { hap: 1 }, { trust: -3 }, "You do alright.", "He drops it, and the room takes his side."],
    ] },
    { id: "ref", st: ["pro", "college"], w: 2, t: "A bad call", d: (n) => "A terrible foul call gives the other team the win.", c: [
      ["Scream at the ref", 0.25, { fame: 3 }, { money: -25000, trust: -2, hap: -2 }, "He ignores you.", "You get ejected and fined."],
      ["Walk away", null, { hap: -1 }, null, "You cool off in the tunnel."],
    ] },
    { id: "sneaker", st: ["pro"], w: 2, t: "Signature shoe", d: (n) => "A brand wants to design a signature shoe with you.", gate: (n) => n.fame >= 55, c: [
      ["Co-design it", null, { fame: 6, money: 1200000, hap: 4 }, null, "The shoe sells out in a weekend."],
      ["Pass", null, {}, null, "You say no."],
    ] },
    { id: "olympics", st: ["pro"], w: 2, t: "National team", d: (n) => "USA Basketball invites you to the national team camp.", gate: (n) => ovr(n) >= 76, c: [
      ["Join", 0.55, { fame: 10, hap: 6, hype: 2 }, { fame: 2, hea: -4 }, "You bring home the gold.", "A hard bronze and a sore back."],
      ["Rest your body", null, { fit: 8, trust: 1 }, null, "A quiet summer."],
    ] },
    { id: "slump", st: ["pro", "college"], w: 4, t: "A shooting slump", d: (n) => "You have missed twenty shots in a row. The crowd is getting restless.", c: [
      ["Extra gym hours", 0.65, { skill: 1, fit: -6 }, { fit: -10, hap: -3 }, "It pays off. The shot comes back.", "You burn yourself out."],
      ["See the team psychologist", null, { hap: 3, trust: 1 }, null, "You talk, you breathe, you move on."],
    ] },
    { id: "fan", st: ["pro", "college"], w: 3, t: "A fan at the airport", d: (n) => "A kid runs up in the airport, almost crying, and asks for a photo.", c: [
      ["Stop and chat", null, { fame: 3, hap: 4 }, null, "You make his year."],
      ["Keep walking", null, { fame: -1 }, null, "A phone catches it."],
    ] },
    { id: "workout", st: ["pro", "college", "hs"], w: 3, t: "Summer workouts", d: (n) => "A famous trainer opens a spot for you at his camp.", c: [
      ["Pay for the camp", (n) => 0.8, { skill: 1, fit: 6, money: -40000 }, { fit: 2 }, "You come back sharper.", "A decent camp, nothing special."],
      ["Work out at home", null, { fit: 3 }, null, "A solid summer."],
    ] },
    { id: "media", st: ["pro"], w: 3, t: "The press room", d: (n) => "A reporter asks about your team's playoff chances.", c: [
      ["Be honest", 0.6, { fame: 2, trust: 2 }, { trust: -4 }, "A mature answer.", "Your honesty hurts feelings in the locker room."],
      ["Stay on script", null, {}, null, "Nobody remembers it."],
    ] },
    { id: "family", st: ["pro", "college", "hs"], w: 2, t: "Family needs help", d: (n) => "A relative asks you for money to cover an emergency.", c: [
      ["Help out", null, { money: -30000, hap: 3 }, null, "Family is family."],
      ["Say no", null, { hap: -3 }, null, "It gets awkward."],
    ] },
    { id: "gym", st: ["pro", "college", "hs"], w: 3, t: "Late-night session", d: (n) => "The gym is empty at midnight and the shot is calling.", c: [
      ["Shoot until dawn", 0.7, { skill: 1, fit: -4 }, { fit: -9 }, "The reps pay off.", "You are wrecked at practice."],
      ["Sleep", null, { fit: 5 }, null, "You take care of yourself."],
    ] },
    { id: "gambling", st: ["pro"], w: 1, t: "Teammates organize a poker night", d: (n) => "The stakes are higher than you thought.", c: [
      ["Play", 0.45, { money: 150000, hap: 4 }, { money: -250000, hap: -4 }, "You clean the table.", "You lose a lot of money."],
      ["Skip", null, {}, null, "You stay out of it."],
    ] },
    { id: "hype", st: ["hs", "college"], w: 4, t: "A scout is watching", d: (n) => "A scout from the league is in the stands tonight.", c: [
      ["Go for the highlights", 0.45, { hype: 8, fame: 3 }, { hype: -3, trust: -3 }, "You throw down a poster dunk.", "You force it and the coach is mad."],
      ["Play your game", null, { hype: 2, trust: 2 }, null, "A clean, smart game."],
    ] },
    { id: "recruit", st: ["hs"], w: 3, t: "Recruiting letters", d: (n) => "Letters from big programs fill your mailbox.", c: [
      ["Answer all of them", null, { hype: 5, fame: 2 }, null, "Coaches start calling your parents."],
      ["Focus on school", null, { skill: 0, hap: 1 }, null, "Your grades stay safe."],
    ] },
    { id: "nil", st: ["college"], w: 3, t: "NIL deal", d: (n) => "A local company offers you money to be their ambassador.", c: [
      ["Take it", null, { money: 80000, fame: 3 }, null, "Easy money."],
      ["Say no", null, { trust: 2 }, null, "You keep your head on the court."],
    ] },
    { id: "fight", st: ["pro", "college"], w: 2, t: "Tempers flare", d: (n) => "A scuffle breaks out on the court and you are right in the middle of it.", c: [
      ["Step in to calm it", 0.6, { trust: 3, fame: 1 }, { money: -30000, trust: -3 }, "You break it up.", "You get fined for being involved."],
      ["Throw a punch", 0.3, { fame: 4 }, { money: -100000, trust: -8, hap: -3 }, "Nobody sees it.", "Suspended for two games and fined."],
    ] },
    { id: "ownership", st: ["pro"], w: 0, t: "Contract extension", d: (n) => `${tm(n) ? tm(n).name : "Your team"} want to talk about an extension.`, gate: (n) => n.contract && !n.contract.two && n.contract.yrs >= 1, c: [
      ["Extend (+2 yrs)", null, { hap: 2 }, null, "You get paid more.", "", (n) => { n.contract.yrs += 2; n.contract.sal = Math.round(n.contract.sal * 1.15); syncJob(n); }],
      ["Wait for free agency", 0.55, { fame: 1 }, { hap: -2 }, "You bet on yourself.", "No improved offer later."],
    ] },
    // [extras2] 20 more events (hs / college / pro)
    { id: "x-viral", st: ["hs", "college", "pro"], w: 3, t: "Viral clip", d: (n) => "A crossover you did in practice gets posted by a fan page and blows up overnight.", c: [
      ["Repost it", null, { fame: 4, hype: 4 }, null, "Millions of views and a lot of new followers."],
      ["Stay off social", null, { trust: 2, hap: 1 }, null, "You keep the focus on the next game."],
    ] },
    { id: "x-sneaker", st: ["pro", "college"], w: 2, t: "Sneaker deal", d: (n) => "Two shoe brands want you. One pays more, the other lets you design your own shoe.", c: [
      ["Take the money", null, { money: 400000, fame: 2 }, null, "The check clears and you wear their shoes."],
      ["Design your own", 0.55, { fame: 6, hype: 3, hap: 4, money: 120000 }, { hap: -2, money: -20000 }, "Your signature shoe sells out in a day.", "The design flops and the brand loses interest."],
    ] },
    { id: "x-snub", st: ["pro"], w: 3, t: "All-Star snub", d: (n) => "Your numbers say you belong, but the voters leave you off the All-Star team.", c: [
      ["Use it as fuel", 0.6, { skill: 1, fame: 3 }, { fit: -4, hap: -3 }, "You go on a tear and make the replacement list.", "You press and your shot goes cold."],
      ["Laugh it off", null, { hap: 1, trust: 1 }, null, "You take a short vacation."],
    ] },
    { id: "x-bighit", st: ["pro", "college"], w: 2, t: "Hard foul", d: (n) => `${mate(n)} sees a flagrant foul on you and wants to retaliate.`, c: [
      ["Hold him back", null, { trust: 4, hap: 1 }, null, "You keep the team calm."],
      ["Let him go", 0.35, { trust: 3, fame: 2 }, { money: -40000, trust: -3 }, "The other team gets the message.", "Both of you get fined."],
    ] },
    { id: "x-summer", st: ["pro", "college"], w: 3, t: "Summer run", d: (n) => "A trainer invites you to a private summer run with a group of stars.", c: [
      ["Go and compete", 0.65, { skill: 1, fame: 2, fit: 3 }, { hea: -5 }, "You hold your own and come back sharper.", "You roll an ankle in the second game."],
      ["Take the summer off", null, { hap: 3, hea: 2 }, null, "You recharge for the year."],
    ] },
    { id: "x-podcast", st: ["pro", "college"], w: 2, t: "Podcast invite", d: (n) => "A popular podcast wants you as a guest and asks about your teammates.", c: [
      ["Be honest", 0.5, { fame: 5, hype: 3 }, { trust: -6, fame: -2 }, "It is the clip of the week.", "A teammate takes it personally."],
      ["Keep it clean", null, { fame: 2, trust: 1 }, null, "A safe, fun interview."],
    ] },
    { id: "x-fanfight", st: ["pro", "college"], w: 2, t: "Heckler in the stands", d: (n) => "A fan keeps screaming insults at your family from the front row.", c: [
      ["Ignore it", null, { hap: -1, trust: 1 }, null, "Security removes him in the second half."],
      ["Say something back", 0.35, { fame: 3 }, { money: -60000, trust: -4, hap: -2 }, "The crowd turns on him.", "A fine and a headline you did not want."],
    ] },
    { id: "x-clutch", st: ["hs", "college", "pro"], w: 3, t: "Last-second shot", d: (n) => "Your team is down one with 4 seconds left. The coach draws the play for you.", c: [
      ["Take the shot", 0.5, { fame: 6, hype: 4, hap: 4 }, { fame: -2, hap: -4 }, "Buzzer-beater. The bench runs on the court.", "It rims out and you hear about it on the bus."],
      ["Pass to the open man", 0.55, { trust: 4, fame: 2 }, { trust: -2 }, "A smart pass and a clean finish.", "He misses it and the game ends."],
    ] },
    { id: "x-trade-rumor", st: ["pro"], w: 3, t: "Trade rumors", d: (n) => "A national reporter says your team is shopping you before the deadline.", c: [
      ["Ask the front office", 0.6, { trust: 3, hap: 2 }, { trust: -3, hap: -3 }, "They tell you you are part of the future.", "They will not give you a straight answer."],
      ["Focus on the court", null, { fit: 2 }, null, "You block out the noise."],
    ] },
    { id: "x-teammate-injury", st: ["pro", "college"], w: 2, t: "A teammate goes down", d: (n) => `${mate(n)} tears a ligament in practice and the locker room is quiet.`, c: [
      ["Visit him daily", null, { trust: 5, hap: 2 }, null, "The team notices how you show up for people."],
      ["Take his minutes", 0.6, { fame: 3, skill: 1 }, { trust: -3 }, "You step up in a big role.", "People think you are celebrating."],
    ] },
    { id: "x-doc", st: ["pro", "college"], w: 2, t: "Documentary crew", d: (n) => "A streaming service wants to follow you for a full season.", c: [
      ["Say yes", null, { fame: 6, hype: 3, money: 100000, hap: -1 }, null, "The cameras are everywhere, but the paycheck is real."],
      ["Say no", null, { hap: 2, trust: 1 }, null, "You keep your privacy."],
    ] },
    { id: "x-camp", st: ["pro"], w: 3, t: "Youth camp", d: (n) => "Your old coach asks you to run a free camp for kids in your neighborhood.", c: [
      ["Run it yourself", null, { hap: 6, fame: 3, trust: 2, money: -20000 }, null, "A kid asks you to sign his shoes and you think about your own start."],
      ["Send an assistant", null, { fame: 1 }, null, "It goes fine, but you were not there."],
    ] },
    { id: "x-diet", st: ["pro", "college"], w: 2, t: "New diet", d: (n) => "A nutrition coach swears a strict plan will give you another gear.", c: [
      ["Commit", 0.6, { fit: 6, hea: 3 }, { hap: -3, fit: -2 }, "You feel quicker on every rotation.", "You hate every meal and it shows."],
      ["Cheat a little", null, { hap: 2, fit: -1 }, null, "A burger never killed anyone."],
    ] },
    { id: "x-hs-rival", st: ["hs"], w: 4, t: "City rivalry game", d: (n) => "Your school plays the rival across town and the gym is sold out.", c: [
      ["Go for the win", 0.55, { fame: 5, hype: 4, hap: 3 }, { fame: -2, hap: -3 }, "You put up a big line and the student section storms the floor.", "They beat you and the memes begin."],
      ["Play smart", null, { trust: 3, fit: 1 }, null, "You make the right plays and win by 6."],
    ] },
    { id: "x-hs-scout", st: ["hs"], w: 3, t: "Scout in the stands", d: (n) => "A college scout is at your game and the coach says he only stays for the first half.", c: [
      ["Show out", 0.5, { hype: 6, fame: 3 }, { hype: -2, hap: -2 }, "He stays to the end and takes notes.", "You force too much and he leaves early."],
      ["Play your normal game", null, { trust: 2, hype: 1 }, null, "A solid game and no pressure."],
    ] },
    { id: "x-hs-grades", st: ["hs"], w: 2, t: "Grades warning", d: (n) => "Your grades are slipping and the coach says you might miss games.", c: [
      ["Hit the books", null, { hap: -1, trust: 3 }, null, "You pass and keep your spot."],
      ["Ignore it", 0.4, { hap: 2 }, { hype: -4, trust: -4 }, "It works out for now.", "You sit out two games."],
    ] },
    { id: "x-college-rank", st: ["college"], w: 3, t: "Ranked matchup", d: (n) => "Your school is playing the number one team on national TV.", c: [
      ["Go at their star", 0.5, { fame: 6, hype: 4 }, { fame: -2, hap: -3 }, "You win the matchup and the upset is yours.", "He puts you on a poster."],
      ["Trust the system", null, { trust: 3, fit: 2 }, null, "A tight, disciplined game."],
    ] },
    { id: "x-college-transfer", st: ["college"], w: 2, t: "Transfer portal", d: (n) => "Another school offers you more minutes and a bigger role if you transfer.", c: [
      ["Stay put", null, { trust: 4, hap: 1 }, null, "The coach appreciates the loyalty."],
      ["Look at the offer", 0.5, { hype: 3, hap: 2 }, { trust: -6, hap: -2 }, "You use the interest to get more playing time.", "The news leaks and the coach is not happy."],
    ] },
    { id: "x-ref", st: ["pro", "college", "hs"], w: 2, t: "Bad call", d: (n) => "The ref misses an obvious travel and it costs you the possession.", c: [
      ["Argue it", 0.35, { fame: 2, hype: 1 }, { money: -25000, trust: -2 }, "The crowd roars in your favor.", "Technical foul and a fine."],
      ["Run back on defense", null, { trust: 2 }, null, "You keep your head and force a stop."],
    ] },
    { id: "x-fanletter", st: ["pro", "college"], w: 2, t: "A letter from a fan", d: (n) => "A kid writes that your game got him through a rough year and asks to meet you.", c: [
      ["Invite him to practice", null, { hap: 5, fame: 3, trust: 2 }, null, "He watches from the front row and you both remember it."],
      ["Send a signed ball", null, { hap: 2, fame: 1 }, null, "A small gesture that means a lot to him."],
    ] },
  ];
  // [extras] style-flavoured events: only show up when they match your playing style
  const STYLE_EV = [
    { id: "sty-scorer", st: ["pro"], style: "scorer", w: 3, t: "Heat check", d: (n) => "You are 8 for 9 from the field and the crowd wants you to keep shooting.", c: [
      ["Keep firing", 0.6, { fame: 4, hap: 4, skill: 1 }, { trust: -4, hap: -2 }, "You finish with 45 and the arena bows.", "You force the next four and the coach sits you."],
      ["Move the ball", null, { trust: 3 }, null, "Good shots for everyone. The lead grows."],
    ] },
    { id: "sty-playmaker", st: ["pro"], style: "playmaker", w: 3, t: "Floor general", d: (n) => `${mate(n)} cannot miss, but the offense is stalling whenever you sit.`, c: [
      ["Run everything through you", 0.62, { trust: 5, fame: 3 }, { fit: -6, hap: -2 }, "You finish with 16 assists and the offense hums.", "You run out of gas in the fourth."],
      ["Trust the second unit", null, { trust: 2, fit: 3 }, null, "The bench holds the lead. Good for the room."],
    ] },
    { id: "sty-defender", st: ["pro"], style: "defender", w: 3, t: "The assignment", d: (n) => "The coach taps your chest: the other team's best scorer is yours tonight.", c: [
      ["Take the challenge", 0.58, { fame: 4, trust: 4, skill: 1 }, { hea: -5, hap: -2 }, "He shoots 5 for 20. The tape is a masterpiece.", "He drops 40 on you and lets you know."],
      ["Ask for help", null, { trust: -2, fit: 3 }, null, "You hedge every screen. It works, but the coach wanted more."],
    ] },
    { id: "sty-3d", st: ["pro"], style: "3&D", w: 3, t: "Corner specialist", d: (n) => "The scouting report says leave you open in the corner. Again.", c: [
      ["Make them pay", 0.65, { fame: 4, skill: 1 }, { trust: -3 }, "Six threes. The report goes in the trash.", "You go cold and they dare you all night."],
      ["Stay locked in on defense", null, { trust: 3, fit: 2 }, null, "You shut down the wing and take the open ones."],
    ] },
    { id: "sty-allround", st: ["pro"], style: "allround", w: 3, t: "Swiss army knife", d: (n) => "The coach moves you to a new position for one night and asks for everything.", c: [
      ["Fill every column", 0.6, { fame: 4, trust: 3, skill: 1 }, { fit: -6, hap: -2 }, "You guard five spots and nearly triple-double.", "You are stretched too thin and it shows."],
      ["Keep it simple", null, { trust: 2 }, null, "You do the little things. The coach notices."],
    ] },
  ];
  // [extras] rival and mentor story cards. Each one has a cooldown (years) in n.cool.
  const RIVAL_EV = [
    { id: "rv-rookie-mvp", cd: 4, tag: "any", w: 3, t: "The rookie takes your award", d: (n) => `${n.rivals.rookie.name} wins MVP and the highlights are all him. People ask if you are the second-best player from your class.`, c: [
      ["Use it as fuel", 0.6, { skill: 1, fame: 2 }, { fit: -4, hap: -3 }, "You go back to the gym at 5 a.m. every day.", "You press and your game gets tight."],
      ["Congratulate him", null, { fame: 1, hap: 1 }, null, "A classy message. The league notices."],
    ] },
    { id: "rv-rookie-duel", cd: 3, tag: "any", w: 4, t: "Rookie night", d: (n) => `${n.rivals.rookie.name} is across from you tonight and the broadcast will not stop showing your draft night.`, c: [
      ["Take it personally", 0.58, { fame: 5, hype: 2, hap: 3 }, { fame: -3, hap: -3 }, "You outscore him by 20 and stare at the bench.", "He gets the last laugh and the win."],
      ["Treat it like any game", null, { trust: 2, fit: 2 }, null, "No drama. Just a win."],
    ] },
    { id: "rv-rookie-allstar", cd: 3, tag: "allstar", w: 3, t: "All-Star weekend", d: (n) => `You and ${n.rivals.rookie.name} are both in the All-Star Game. The league keeps putting you two on the poster.`, c: [
      ["Go at him", 0.55, { fame: 5, hype: 2 }, { fame: -2, hap: -2 }, "You win the matchup and the MVP chant.", "He puts on a show and you are a footnote."],
      ["Enjoy the weekend", null, { fame: 2, hap: 4 }, null, "You sign autographs and leave the rivalry for the season."],
    ] },
    { id: "rv-rookie-roy", cd: 8, tag: "any", w: 4, gate: (n) => n.yrsPro <= 2, t: "Rookie of the Year", d: (n) => `${n.rivals.rookie.name} wins Rookie of the Year over you. The voters say it was not close.`, c: [
      ["Prove them wrong", 0.55, { skill: 1, fame: 3 }, { fit: -5, hap: -3 }, "You make All-Rookie and the tape does the talking.", "The chip on your shoulder gets too heavy."],
      ["Let it go", null, { hap: 2, trust: 2 }, null, "You focus on the next season."],
    ] },
    { id: "rv-mentor-retires", cd: 9, tag: "any", w: 3, gate: (n) => n.yrsPro >= 2, t: "Your mentor retires", d: (n) => `${n.rivals.mentor.name} announces his retirement after ${n.rivals.mentor.yrs} years. He leaves you a long message about the work nobody sees.`, c: [
      ["Take the message to heart", null, { skill: 1, trust: 3, hap: 3 }, null, "You keep the message on your phone."],
      ["Dedicate the season to him", 0.7, { fame: 4, hap: 4 }, { fit: -4 }, "Every game has a little extra weight.", "You try too hard and the season gets away."],
    ] },
    { id: "rv-mentor-call", cd: 4, tag: "playoffs", w: 3, t: "A call from your mentor", d: (n) => `${n.rivals.mentor.name} calls before the playoffs and tells you what the second round feels like.`, c: [
      ["Listen closely", null, { trust: 3, fit: 3, hap: 2 }, null, "You sleep better than you have all year."],
      ["Tell him you are ready", 0.6, { fame: 2, hap: 2 }, { trust: -2 }, "He laughs and says he believes you.", "He hears the nerves and says so."],
    ] },
    { id: "rv-mentor-advice", cd: 5, tag: "any", w: 3, t: "Mentor in your ear", d: (n) => `${n.rivals.mentor.name} watches your film and sends you one note: slow down in the paint.`, c: [
      ["Work on it", 0.7, { skill: 1, hap: 2 }, { fit: -3 }, "The next game feels slower.", "You overthink every drive."],
      ["Trust your instincts", null, { trust: 1 }, null, "You keep your game."],
    ] },
    { id: "rv-teammate-hate", cd: 7, tag: "any", w: 3, gate: (n) => !n.rivals.nemesis, t: "A teammate resents you", d: (n) => `${mate(n)} thinks the offense should run through him, not you. The locker room is split.`, c: [
      ["Clear the air", 0.65, { trust: 4, hap: 3 }, { trust: -5 }, "You talk for an hour and find common ground.", "It turns into a shouting match."],
      ["Ignore him", 0.35, { hap: 1 }, { trust: -8, hap: -3 }, "The noise dies down.", "He becomes a problem in every huddle."],
    ], },
    { id: "rv-nemesis-trash", cd: 4, tag: "any", w: 3, gate: (n) => !!n.rivals.nemesis, t: "Your nemesis speaks", d: (n) => `${n.rivals.nemesis.name} says your numbers are empty and the media runs with it.`, c: [
      ["Answer with your play", 0.6, { fame: 4, hype: 3 }, { fame: -3, hap: -3 }, "You drop a triple-double in his building.", "You force it and the loss is on you."],
      ["Stay above it", null, { trust: 2, hap: 1 }, null, "You refuse the bait."],
    ] },
    { id: "rv-nemesis-playoffs", cd: 5, tag: "playoffs", w: 3, gate: (n) => !!n.rivals.nemesis, t: "Playoff grudge", d: (n) => `${n.rivals.nemesis.name} is on the other bench in the playoffs. Nobody needs a speech.`, c: [
      ["Guard him yourself", 0.58, { fame: 6, trust: 3, skill: 1 }, { hea: -6, hap: -3 }, "You hold him under 20 and win the series.", "He torches you and the series flips."],
      ["Let the game come to you", null, { trust: 2, fit: 2 }, null, "You stay patient and take the open ones."],
    ] },
    { id: "rv-finals-rookie", cd: 8, tag: "finals", w: 4, t: "The rookie is waiting in the Finals", d: (n) => `${n.rivals.rookie.name} is on the other side of the NBA Finals. The 1-2 matchup from your draft class is finally real.`, c: [
      ["Take over", 0.55, { fame: 9, hap: 5, skill: 1 }, { fame: -2, hap: -4 }, "You win the matchup and the ring.", "He outplays you on the biggest stage."],
      ["Trust the team", null, { trust: 5, fit: 2 }, null, "The team wins the possession battle."],
    ] },
    { id: "rv-media-compare", cd: 4, tag: "any", w: 3, t: "The comparison", d: (n) => `A national show runs a segment: ${n.rivals.rookie.name} versus you. The graphic has you second.`, c: [
      ["Say it on the record", 0.45, { fame: 6, hype: 3 }, { fame: -4, trust: -3 }, "The quote goes viral in your favor.", "It reads as bitter."],
      ["Say nothing", null, { hap: 1 }, null, "The segment dies by Wednesday."],
    ] },
    { id: "rv-allstar-photo", cd: 6, tag: "allstar", w: 2, t: "All-Star photo", d: (n) => `The league asks you and ${n.rivals.rookie.name} to recreate the draft-night photo. The internet has opinions.`, c: [
      ["Do it with a smile", null, { fame: 4, hap: 2 }, null, "It becomes a meme in the best way."],
      ["Skip it", null, { hap: -1, trust: 1 }, null, "You stay in the gym."],
    ] },
    { id: "rv-farewell", cd: 99, tag: "retire", w: 4, t: "Farewell tour", d: (n) => `The arenas start giving you ovations on the road. ${n.rivals.rookie.name} says the league will miss you, and even ${n.rivals.mentor.name} shows up.`, c: [
      ["Enjoy every stop", null, { fame: 5, hap: 7 }, null, "You take a picture at every arena."],
      ["Keep it business", null, { trust: 2, fit: 4 }, null, "You want one more run."],
    ] },
    { id: "rv-rookie-injury", cd: 6, tag: "any", w: 2, t: "The rookie goes down", d: (n) => `${n.rivals.rookie.name} tears something and the rivalry goes quiet for a while.`, c: [
      ["Reach out", null, { hap: 3, fame: 2 }, null, "You text him. He remembers it."],
      ["Say nothing", null, { hap: -1 }, null, "You focus on your own season."],
    ] },
  ];
  const evId = (id) => EV.find((e) => e.id === id);
  function runEvent(n, e, next) {
    const prob = (c) => (typeof c[1] === "function" ? c[1](n) : c[1]);
    card({
      iconSrc: tm(n) ? tm(n).logo : ICON,
      title: e.t,
      lead: e.d(n),
      surprise: true,
      choices: e.c.map((c) => [c[0], () => {
        const p = prob(c);
        const win = p == null ? true : ch(p);
        if (window.FL_SND) FL_SND.result(win);
        fxApply(n, win ? c[2] : c[3]);
        const text = win ? c[4] : c[5] || "It did not go your way.";
        if (c[6] && win) c[6](n);
        syncJob(n);
        render();
        note(e.t, text, next);
      }]),
    });
  }
  function eventsStep(n, steps) {
    const cnt = ch(0.7) ? 1 : 0;
    const stage = n.stage;
    const pool = [...EV, ...STYLE_EV].filter((e) => e.st.includes(stage) && (!e.style || e.style === styleOf(n)) && (!e.gate || e.gate(n)));
    for (let i = 0; i < cnt + (ch(0.2) ? 1 : 0); i++) {
      const bag = pool.flatMap((e) => Array(e.w).fill(e));
      if (!bag.length) break;
      const e = pick(bag);
      steps.push((next) => runEvent(n, e, next));
    }
  }
  // [extras] rival/mentor cards with cooldowns; context decides whether they fit (All-Star, playoffs, Finals, retirement)
  function rivalsStep(n, steps, ctx) {
    const rv = n.rivals;
    if (!rv || !rv.rookie || !rv.mentor) return;
    const y = yr();
    const c = ctx || {};
    const pool = RIVAL_EV.filter((e) => {
      if (e.tag && e.tag !== "any" && !c[e.tag]) return false;
      if (e.gate && !e.gate(n)) return false;
      const last = Number(n.cool && n.cool[e.id]) || 0;
      return !last || y - last >= e.cd;
    });
    if (!pool.length) return;
    const count = (c.finals ? 1 : 0) + (ch(0.55) ? 1 : 0);
    const used = new Set();
    for (let i = 0; i < count && pool.length; i++) {
      const e = pick(pool.filter((x) => !used.has(x.id)));
      if (!e) break;
      used.add(e.id);
      n.cool[e.id] = y;
      if (e.id === "rv-teammate-hate" && !rv.nemesis) rv.nemesis = { name: mate(n), team: n.team };
      steps.push((next) => runEvent(n, e, next));
    }
  }

  // ------------------------------------------------------------------ screens
  const barOld = (label, v, color) => `<div style="margin:3px 0"><span style="font-size:12px;opacity:.8">${esc(label)} ${Math.round(v)}%</span><i style="display:block;height:7px;border-radius:4px;background:#0002;overflow:hidden;margin-top:2px"><u style="display:block;height:100%;width:${Math.max(3, v)}%;background:${color}"></u></i></div>`;
  const bar = (label, v, color, hint) => (window.FL_BARS ? FL_BARS.html(label, v, color, hint) : barOld(label, v, color));
  const col = (v) => (v >= 70 ? "#2fa03b" : v >= 45 ? "#f5841f" : "#b3261e");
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
  const wire = (map) =>
    sList.querySelectorAll("[data-n]").forEach((el) => {
      el.onclick = () => {
        snd("choice");
        const f = map[el.dataset.n];
        if (f) f();
      };
    });


  // ------------------------------------------------------------------ interviews (2 per year, from the hub)
  // same shape as EV: [text, win chance, win fx, lose fx, win msg, lose msg]
  const INTERVIEWS = [
    { t: "Post-game interview", d: (n) => "The cameras find you right after the buzzer. The reporter asks what made the difference tonight.", c: [
      ["Credit your teammates", 0.85, { trust: 4, fame: 2 }, { trust: 1 }, "The locker room hears it and loves it.", "Nobody cares, but nothing bad happens."],
      ["Hype yourself up", 0.5, { fame: 6, hype: 4 }, { trust: -5, fame: -2 }, "Big quote, big clip. The internet eats it.", "It sounds arrogant and the coach is not happy."],
      ["Take a shot at the other team", 0.35, { fame: 8, hap: 2 }, { trust: -6, money: -50000, fame: -2 }, "They are furious and your clip goes viral.", "The league fines you for the comments."],
    ] },
    { t: "The future question", d: (n) => "A reporter asks if you see yourself staying long term with your current team.", c: [
      ["Say you are all in", 0.8, { trust: 5, fame: 1 }, { trust: 1 }, "The fans and the coach love it.", "Nobody believes you."],
      ["Keep it vague", null, { fame: 1 }, null, "A boring answer. Nobody remembers it."],
      ["Hint you want a bigger stage", 0.4, { fame: 7, hap: 2 }, { trust: -8, fame: -3 }, "Rumors everywhere. Your name is trending.", "The team takes it as an insult. Your trust drops."],
    ] },
    { t: "Sit-down feature", d: (n) => "A big outlet wants a long, personal feature about your story.", c: [
      ["Open up about your journey", 0.75, { fame: 5, hap: 4 }, { hap: -3, fame: 1 }, "A touching piece. People connect with you.", "They twist a couple of things. It stings."],
      ["Talk only about basketball", null, { fame: 2, trust: 2 }, null, "Clean, professional, a little dry."],
      ["Say something spicy about a rival", 0.4, { fame: 9 }, { trust: -5, fame: -3, hap: -3 }, "The headline writes itself. You win the week.", "The rival answers back and you look petty."],
    ] },
    { t: "Podcast appearance", d: (n) => "A popular podcast invites you for a loose, no-filter conversation.", c: [
      ["Be funny and relaxed", 0.65, { fame: 6, hap: 4 }, { fame: 1 }, "Clips of you go around everywhere.", "The jokes do not land."],
      ["Spill locker room stories", 0.3, { fame: 8 }, { trust: -10, fame: -2 }, "Fans eat it up.", "Your teammates feel betrayed. Trust drops hard."],
      ["Decline politely", null, { trust: 1 }, null, "You stay out of trouble."],
    ] },
    { t: "Hot take", d: (n) => "A reporter asks you to rate the best player in the league, and you are not on the list.", c: [
      ["Name someone and respect the game", 0.85, { fame: 3, trust: 2 }, { fame: 0 }, "A classy answer.", "They find it forgettable."],
      ["Say it should be you", 0.45, { fame: 8, hype: 4 }, { trust: -4, fame: -3 }, "Bold. Fans love the confidence.", "You get roasted for a week."],
      ["Laugh it off", null, { hap: 2 }, null, "You dodge it with a smile."],
    ] },
  ];
  function openInterview() {
    const n = N();
    if (n.intLeft == null) n.intLeft = 2;
    if (n.intLeft <= 0) return note("No interviews left", "The media had enough of you for this year. Age up for more.");
    n.intLeft--;
    runEvent(n, pick(INTERVIEWS), () => openNba());
  }
  const potLabel = (n) => (n.pot >= 85 ? "Extraordinary" : n.pot >= 72 ? "High" : "Solid");
  function openNba() {
    const n = N();
    if (!n.active || n.retired) return openHub0();
    snd("choice");
    if (!openScreen("NBA CAREER", () => (typeof openSpecialCareers === "function" ? openSpecialCareers() : screen.classList.remove("open")))) return;
    const t = tm(n);
    const logo = t ? t.logo : ICON;
    const o = ovr(n);
    let h = `<div class="sec">${esc(stageName(n))}</div><div class="row" style="flex-direction:column;align-items:stretch;height:auto;padding:10px 14px"><div style="display:flex;align-items:center;gap:10px"><img src="${logo}" alt="" style="width:44px;height:44px;object-fit:contain"><div><b style="color:#fff">${esc(POS[n.pos].n)} · ${n.stage === "pro" ? role(n) : stageLabel(n)}</b><div style="font-size:12px;opacity:.75">${n.contract ? `${esc(n.contract.kind || "Contract")} · ${money(n.contract.sal)}/yr · ${n.contract.yrs} yr left` : n.stage === "college" ? `Year ${n.collegeYr} of 4` : "Keep working"}</div></div></div>` + bar("Overall", o, col(o)) + bar("Fitness", n.fit, col(n.fit)) + bar("Fame", n.fame, "#6b2f8f") + bar("Coach trust", n.trust, col(n.trust)) + (n.stage !== "pro" ? bar("Draft hype", cl(n.hype), "#2d7dd2") : "") + (n.inj ? `<span style="font-size:12px;color:#b3261e">Injured: ${esc(n.inj.name)} (about ${Math.max(1, Math.round(n.inj.left))} games left)</span>` : "") + `</div>`;
    h += `<div class="sec">Work</div>`;
    h += row("train", "emoji/1f3cb-fe0f.png", "Training", n.trainLeft > 0 ? `${n.trainLeft} sessions left this year` : "No sessions left this year");
    h += row("skills", "bball/ball.png", "Skills", `Overall ${o} · Potential ${potLabel(n)}`);
    h += row("interview", "emoji/1f3a4.png", "Interview", (n.intLeft == null ? 2 : n.intLeft) > 0 ? `Talk to the press · ${n.intLeft == null ? 2 : n.intLeft} left this year` : "No interviews left this year");
    h += row("stats", "emoji/1f4ca.png", "Stats", `${n.seasons.length} season${n.seasons.length === 1 ? "" : "s"}`);
    h += row("highlights", "emoji/26a1.png", "Highlights", `${n.highlights.length} moment${n.highlights.length === 1 ? "" : "s"} on record`);
    h += row("style", "bball/ball.png", "Playing style", `${STYLES[styleOf(n)].n}${n.stylePenalty && n.stylePenalty.year === yr() ? " · adjusting" : ""}`);
    if (n.stage === "pro") {
      h += row("roster", logo, "Team roster", t ? `${t.name} · coach ${t.coach}` : "");
      h += row("table", "emoji/1f3c0.png", "League standings", "Wins, conference and your seed");
      h += row("deal", "emoji/1f4b0.png", "Contract and money", n.endorse ? `Endorsement: ${n.endorse.brand} ${money(n.endorse.pay)}/yr` : "No endorsements yet");
    }
    h += row("awards", TROPHY.champ, "Trophy case", `${n.champs} title${n.champs === 1 ? "" : "s"} · ${n.awards.length} honors`);
    h += row("records", "emoji/1f3c6.png", "Records", "Compare your career totals with the legends");
    h += row("retire", "emoji/1f6aa.png", "Retire", "Hang it up");
    sList.innerHTML = h;
    wire({ train: openTrain, interview: openInterview, skills: openSkills, stats: openStats, highlights: openHighlights, style: openStyle, roster: openRoster, table: openTable, deal: openDeal, awards: openAwards, records: openRecords, retire: () => retireCard(n, false) });
  }
  const stageLabel = (n) => (n.stage === "hs" ? `High school · age ${state.age}` : n.stage === "college" ? n.school : "Undrafted");
  function openHub0() {
    const n = N();
    if (!openScreen("NBA CAREER", () => (typeof openSpecialCareers === "function" ? openSpecialCareers() : screen.classList.remove("open")))) return;
    let h = `<div class="sec">NBA</div>`;
    if (n.retired && n.legacy) h += row("legacy", n.legacy.hof ? "bball/hof.png" : ICON, "Your last career", n.legacy.hof ? `Hall of Famer · ${n.legacy.champs} titles` : `Legacy score ${n.legacy.score}${n.legacy.how && n.legacy.how !== "retired" ? " · " + n.legacy.how : ""}`);
    if (n.retired && n.seasons && n.seasons.length) h += row("hist", ICON, "Career history", `${n.seasons.length} season${n.seasons.length === 1 ? "" : "s"} on record`);
    h += row("records", "emoji/1f3c6.png", "Records", "Compare your career totals with the legends");
    h += row("start", ICON, "Start an NBA career", "High school, college, the draft and the league (age 14-28)");
    sList.innerHTML = h;
    wire({ start: () => startCareer(), hist: () => openStats(), records: openRecords, legacy: () => note("NBA", n.legacy.hof ? "You are in the Hall of Fame." : "A career worth remembering.") });
  }
  function openTrain() {
    const n = N();
    if (!openScreen("TRAINING", () => openNba())) return;
    let h = `<div class="sec">${n.trainLeft} sessions left</div>`;
    if (n.inj && n.inj.sev > 0) h += `<div class="mm-foot" style="padding:8px 14px">You are injured, so training is lighter.</div>`;
    h += FOCUS.map(([k, nm]) => row(k, "bball/ball.png", `Train ${nm.toLowerCase()}`, `${n.sk[k]}%`)).join("");
    h += row("rest", "emoji/1f4a4.png", "Rest and recovery", `Fitness ${Math.round(n.fit)}%`);
    h += row("shoot10", "bball/ball.png", "Shooting practice", "10 free throws, uses a session");
    h += row("warmup", "bball/ball.png", "Shootaround", "Free shots, no pressure, no session");
    sList.innerHTML = h;
    const map = {};
    map.shoot10 = () => {
      if (n.trainLeft <= 0) return note("No sessions left", "You are done for this year. Age up for more.");
      const ctx = { title: "Shooting practice", subtitle: "Ten free throws. Find your rhythm.", clutch: 0.2, shots: 10 };
      const done = (r) => {
        n.trainLeft--;
        const rate = r && r.attempts ? r.made / r.attempts : shotWin(simShot(ctx, "freethrow")) ? 0.6 : 0.3;
        const gain = rate >= 0.9 ? ri(2, 3) : rate >= 0.7 ? ri(1, 2) : rate >= 0.5 ? (ch(0.6) ? 1 : 0) : ch(0.25) ? 1 : 0;
        n.sk.shoot = cl(n.sk.shoot + gain, 15, 100);
        n.fit = cl(n.fit + (n.inj ? 1 : ri(1, 2)));
        render();
        note("Shooting practice", `${r && r.attempts ? `${r.made} of ${r.attempts} from the line. ` : ""}${gain ? `Your shooting gets better (+${gain}).` : "A rough day, nothing sticks."}`, () => openTrain());
      };
      if (!runShot(n, "freethrow", ctx, done)) done(null);
    };
    map.warmup = () => {
      const ctx = { title: "Shootaround", subtitle: "No score, no pressure. Just you and the rim.", clutch: 0, shots: 10 };
      if (!runShot(n, "practice", ctx, () => openTrain())) note("Shootaround", "The shot minigame is not installed.", () => openTrain());
    };
    FOCUS.forEach(([k, nm]) => (map[k] = () => {
      if (n.trainLeft <= 0) return note("No sessions left", "You are done for this year. Age up for more.");
      n.trainLeft--;
      n.sk[k] = cl(n.sk[k] + (ch(0.8) ? ri(1, 2) : 0), 15, 100);
      n.fit = cl(n.fit + (n.inj ? 1 : ri(2, 4)));
      stat("Health", ri(1, 2));
      render();
      note("Training", `You put in the work on your ${nm.toLowerCase()}.`, () => openTrain());
    }));
    map.rest = () => {
      if (n.trainLeft <= 0) return note("No sessions left", "You are done for this year.");
      n.trainLeft--;
      n.fit = cl(n.fit + 14);
      note("Rest", "A full week of recovery.", () => openTrain());
    };
    wire(map);
  }
  function openSkills() {
    const n = N();
    if (!openScreen("SKILLS", () => openNba())) return;
    sList.innerHTML = `<div class="sec">${esc(POS[n.pos].n)} · overall ${ovr(n)} · potential ${potLabel(n).toLowerCase()}</div><div class="row" style="flex-direction:column;align-items:stretch;height:auto;padding:10px 14px">${SK.map(([k, nm]) => bar(nm, n.sk[k], col(n.sk[k]))).join("")}</div>`;
  }
  function openStats() {
    const n = N();
    if (!openScreen("STATS", () => openNba())) return;
    const rows = n.seasons.slice().reverse().map((s) => `<div class="row"><div class="t"><b>${s.yr} · ${esc(s.w != null && TEAM(s.team) ? TEAM(s.team).name : s.team)}</b><span>${s.ppg} pts · ${s.rpg} reb · ${s.apg} ast${s.stl != null ? ` · ${s.stl} stl` : ""}${s.blk != null ? ` · ${s.blk} blk` : ""} · ${s.g} g${s.w != null ? ` · ${s.w}-${82 - s.w}` : ""}${s.champ ? " · Champions" : ""}</span></div></div>`).join("");
    sList.innerHTML = `<div class="sec">Seasons</div>` + (rows || `<div class="mm-foot" style="padding:12px 14px">No seasons yet.</div>`);
  }
  function openRoster() {
    const n = N();
    const t = tm(n);
    if (!t || !openScreen("ROSTER", () => openNba())) return;
    const list = t.players.slice().sort((a, b) => b.yrs - a.yrs);
    sList.innerHTML = `<div class="sec">${esc(t.name)} · coach ${esc(t.coach)}</div><div class="row"><img src="${n.contract ? t.logo : ICON}" alt="" style="object-fit:contain"><div class="t"><b>You · ${esc(POS[n.pos].n)}</b><span>${role(n)} · overall ${ovr(n)}</span></div></div>` + list.map((p) => `<div class="row"><div class="t"><b>${esc(p.n)}</b><span>${p.pos} · ${p.age} · ${esc(p.ht)}${p.col ? " · " + esc(p.col) : ""}</span></div></div>`).join("");
  }
  function openTable() {
    const n = N();
    if (!openScreen("STANDINGS", () => openNba())) return;
    const lg = league();
    const mk = (conf) => D().filter((t) => t.conf === conf).sort((a, b) => lg[b.abbr].w - lg[a.abbr].w).map((t, i) => `<div class="row"${t.abbr === n.team ? ' style="background:#2d7dd222"' : ""}><img src="${t.logo}" alt="" style="object-fit:contain"><div class="t"><b>${i + 1}. ${esc(t.name)}</b><span>${lg[t.abbr].w}-${82 - lg[t.abbr].w}</span></div></div>`).join("");
    sList.innerHTML = `<div class="sec">Eastern Conference</div>${mk("E")}<div class="sec">Western Conference</div>${mk("W")}`;
  }
  function openDeal() {
    const n = N();
    if (!openScreen("CONTRACT", () => openNba())) return;
    const c = n.contract;
    const a = n.agent ? ensureAgent(n) : null;
    sList.innerHTML = `<div class="sec">Contract</div>` + (c ? `<div class="row"><div class="t"><b>${esc(c.kind || "Contract")}</b><span>${money(c.sal)} net a year · ${c.yrs} year${c.yrs === 1 ? "" : "s"} left${c.po ? " · player option" : ""}${n.pickNo ? ` · pick #${n.pickNo}` : ""}</span></div></div>${c.gross ? `<div class="row"><div class="t"><b>Agent fee</b><span>${money(c.fee || 0)} of ${money(c.gross)} gross</span></div></div>` : ""}` : "") + `<div class="sec">Agent</div><div class="row"><div class="t"><b>${a ? esc(a.name) : "None"}</b><span>${a ? `Skill ${a.skill} · fee ${Math.round(a.fee * 100)}% · earned ${money(a.earned || 0)}` : "Sign a pro deal to get an agent"}</span></div></div><div class="sec">Endorsements</div><div class="row"><div class="t"><b>${n.endorse ? esc(n.endorse.brand) : "None"}</b><span>${n.endorse ? money(n.endorse.pay) + " a year" : "Win games and gain fame to get offers"}</span></div></div>`;
  }
  function openAwards() {
    const n = N();
    if (!openScreen("TROPHY CASE", () => openNba())) return;
    const img = (k) => TROPHY[k] || TROPHY.champ;
    const rows = n.awards.slice().reverse().map((a) => `<div class="row"><img src="${img(a.k)}" alt="" style="object-fit:contain"><div class="t"><b>${esc(a.a)}</b><span>${a.y}</span></div></div>`).join("");
    sList.innerHTML = `<div class="sec">${n.champs} championship${n.champs === 1 ? "" : "s"} · ${n.allstar} All-Star</div>` + (rows || `<div class="mm-foot" style="padding:12px 14px">Nothing yet.</div>`);
  }

  // ------------------------------------------------------------------ [extras] style, highlights and records screens
  function openStyle() {
    const n = N();
    if (!openScreen("PLAYING STYLE", () => openNba())) return;
    const cur = styleOf(n);
    let h = `<div class="sec">Current: ${esc(STYLES[cur].n)}</div><div class="row" style="flex-direction:column;align-items:stretch;height:auto;padding:10px 14px"><b style="color:#fff">${esc(STYLES[cur].n)}</b><span style="font-size:12px;opacity:.8">${esc(STYLES[cur].d)}</span></div>`;
    if (n.stylePenalty && n.stylePenalty.year === yr()) h += `<div class="mm-foot" style="padding:8px 14px">You are still adjusting to a new style. Production is reduced this year.</div>`;
    h += `<div class="sec">Change style · costs one year</div>`;
    h += STYLE_KEYS.map((k, i) => row("sty" + i, "bball/ball.png", STYLES[k].n, k === cur ? "Current style" : STYLES[k].d)).join("");
    h += `<div class="mm-foot" style="padding:8px 14px">Switching uses all your training sessions and cuts production for one season.</div>`;
    sList.innerHTML = h;
    const map = {};
    STYLE_KEYS.forEach((k, i) => (map["sty" + i] = () => {
      if (k === cur) return note("Same style", "You already play this way.");
      card({
        iconSrc: ICON,
        title: "Change playing style?",
        lead: `Move from ${STYLES[cur].n} to ${STYLES[k].n}? You lose the rest of this year's training and start next season a step slow.`,
        rows: [["Current", STYLES[cur].n], ["New", STYLES[k].n]],
        choices: [
          ["Yes, change my game", () => {
            switchStyle(n, k);
            sayIt(`I changed my game to a ${STYLES[k].n.toLowerCase()} style.`);
            note("New style", `You are now a ${STYLES[k].n.toLowerCase()}. Give it a year.`, () => openStyle());
          }],
          ["Never mind", () => openStyle()],
        ],
      });
    }));
    wire(map);
  }
  function openHighlights() {
    const n = N();
    if (!openScreen("HIGHLIGHTS", () => openNba())) return;
    const icon = (t) => (t === "finals" ? TROPHY.champ : t === "triple" ? "emoji/1f4ca.png" : t === "buzzer" ? "emoji/23f1-fe0f.png" : t === "playoffs" ? TROPHY.mvp : "bball/ball.png");
    const rows = n.highlights.slice().reverse().map((h) => `<div class="row"><img src="${icon(h.type)}" alt="" style="object-fit:contain"><div class="t"><b>${esc(h.text || "A big night")}</b><span>${h.yr} · ${esc(h.team && TEAM(h.team) ? TEAM(h.team).name : h.team || "")}${h.opp ? " vs " + esc(TEAM(h.opp) ? TEAM(h.opp).name : h.opp) : ""}</span></div></div>`).join("");
    sList.innerHTML = `<div class="sec">${n.highlights.length} highlight${n.highlights.length === 1 ? "" : "s"}</div>` + (rows || `<div class="mm-foot" style="padding:12px 14px">No highlights yet. Play a few seasons.</div>`);
  }
  function openRecords() {
    const n = N();
    if (!openScreen("RECORDS", () => openNba())) return;
    const tot = careerTotals(n);
    const all = LEGENDS.map(([name, pts, mvp, rings, as]) => ({ name, pts, mvp, rings, as })).concat([{ name: "You", pts: tot.pts, mvp: tot.mvp, rings: tot.rings, as: tot.allstar, me: true }]);
    all.sort((a, b) => b.pts - a.pts);
    const rank = all.findIndex((x) => x.me) + 1;
    const rows = all.map((x, i) => `<div class="row"${x.me ? ' style="background:#2d7dd222"' : ""}><div class="t"><b>${i + 1}. ${esc(x.name)}</b><span>${x.pts.toLocaleString("en-US")} pts · ${x.mvp} MVP · ${x.rings} rings · ${x.as} All-Star</span></div></div>`).join("");
    sList.innerHTML = `<div class="sec">Your career · #${rank} all time</div><div class="row"><div class="t"><b>You</b><span>${tot.pts.toLocaleString("en-US")} pts · ${tot.mvp} MVP · ${tot.rings} rings · ${tot.allstar} All-Star</span></div></div><div class="sec">Historical benchmarks</div>${rows}<div class="mm-foot" style="padding:10px 14px">Legends are real players used as historical benchmarks. Career regular-season totals are approximate.</div>`;
  }

  // ------------------------------------------------------------------ hooks
  function boot() {
    if (typeof state === "undefined" || typeof jCard !== "function" || typeof notice !== "function" || typeof sList === "undefined" || typeof openSpecialCareers !== "function" || !document.getElementById("ageBtn") || !window.FL_NBA_DATA) return setTimeout(boot, 80);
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
            if (typeof prev !== "function") return openNba();
            prev.apply(this, arguments);
            if (sList.querySelector('[data-n="nba"]')) return;
            const n = N();
            sList.insertAdjacentHTML("beforeend", row("nba", ICON, "NBA Career", on() ? `${stageName(n)} · ${POS[n.pos].n}` : "High school to the league, the draft and the Hall of Fame"));
            const el = sList.querySelector('[data-n="nba"]');
            el.onclick = () => (snd("choice"), openNba());
          };
        }
      } catch (e) {
        warn("menu", e);
      }
      return out;
    };
    const origJob = window.openJobScreen;
    if (typeof origJob === "function")
      window.openJobScreen = function () {
        if (state.job && state.job.nba) return openNba();
        return origJob.apply(this, arguments);
      };
    document.getElementById("ageBtn").addEventListener("click", () =>
      setTimeout(() => {
        try {
          tick();
        } catch (e) {
          warn("tick", e);
        }
      }, 600),
    );
    console.log("[nba] loaded");
  }
  const hooks = { onRetire: [], onSeasonEnd: [], onStart: [], onEndCareer: [] };
  const fireHook = (name, ...args) => {
    const list = hooks[name] || [];
    for (const fn of list) {
      try { fn(...args); } catch (e) { warn("hook " + name, e); }
    }
  };
  const api = { card, note, N, ovr: (n) => ovr(n || N()), tm, TEAM, ri, ch, cl, pick, stat, sayIt, addMoney, render, esc, yr, money, snd, gauss, rnd, norm, on, syncJob, clearJob, endCareer, signDeal, POS, SK, STYLES, LEGENDS, ICON, TROPHY, row, wire, openScreen, openNba, ifx, ord };
  window.FL_NBA = {
    open: () => openNba(),
    start: startCareer,
    state: () => N(),
    tick,
    ovr: () => ovr(N()),
    eventNow: (id) => (evId(id) ? runEvent(N(), evId(id), () => {}) : null),
    draft: () => runDraft(N(), N().stage === "hs"),
    shotHook,
    style: () => styleOf(N()),
    highlights: () => openHighlights(),
    records: () => openRecords(),
    hooks,
    api,
  };
  boot();
})();
