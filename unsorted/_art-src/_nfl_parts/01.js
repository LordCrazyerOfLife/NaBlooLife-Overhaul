/* [mod] NFL Career for NaBlooLife (local mod).
 *
 * Occupation -> Special Careers -> Pro Athlete -> NFL Career.
 * High school -> college -> the draft (7 rounds / 224 picks) -> pro (rookie deal, extension, franchise tag,
 * free agency, 17-game season, 14-team playoffs, Super Bowl) -> retirement -> Hall of Fame.
 * All 32 teams, colors and the 60 Super Bowls come from nfl-data.js, with the logos in sports/nfl.
 * Teammates and opponents are shown by name only; the stories are made up.
 *
 * It is a real job (state.job.nfl): the game pays the salary, taxes it and raises it every year.
 * State: state.nfl (JSON only). API: FL_NFL.open(), FL_NFL.state(), FL_NFL.tick(), FL_NFL.eventNow(id).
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
  const ifx = () => (typeof window.inflFx === "function" ? window.inflFx() : 1);
  const money = (n) => {
    n = Math.round(n);
    if (n >= 1e6) return (typeof cur === "function" ? cur() : "$") + (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
    return typeof usd === "function" ? usd(n) : "$" + n.toLocaleString("en-US");
  };
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const snd = (n) => {
    try {
      typeof play === "function" && play(n);
    } catch {}
  };
  const warn = (w, e) => console.warn("[nfl] " + w, e);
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
    state.money = Math.max(0, (Number(state.money) || 0) + n);
    render();
  };
  const yr = () => (Number(state.birthYear) || 2000) + (Number(state.age) || 0);
  const ord = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
  const note = (title, text, cb) => notice(title, text, cb || null, true);
  const card = (o) => {
    try {
      jCard({ tag: "NFL", ...o });
    } catch (e) {
      warn("card", e);
    }
  };
  const D = () => (window.FL_NFL_DATA && window.FL_NFL_DATA.teams) || [];
  const TEAM = (ab) => D().find((t) => t.abbr === ab) || D()[0];
  const SBS = () => (window.FL_NFL_DATA && window.FL_NFL_DATA.superBowls) || [];
  const ICON = "sports/nfl/leagues/nfl.png";
  const HOF_ICON = "sports/nfl/leagues/nfl.png";

  // ------------------------------------------------------------------ data
  const SK = [
    ["arm", "Arm"], ["acc", "Accuracy"], ["spd", "Speed"], ["elu", "Elusiveness"], ["pwr", "Power"],
    ["cat", "Hands"], ["prs", "Pass Rush"], ["cov", "Coverage"], ["blk", "Blocking"], ["leg", "Leg"],
    ["iq", "Football IQ"], ["lead", "Leadership"], ["dura", "Durability"],
  ];
  const SKK = SK.map(([k]) => k);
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
  const POS = {
    QB: { n: "Quarterback" }, RB: { n: "Running Back" }, WR: { n: "Wide Receiver" }, TE: { n: "Tight End" },
    OT: { n: "Offensive Tackle" }, IOL: { n: "Interior Lineman" }, EDGE: { n: "Edge Rusher" }, DT: { n: "Defensive Tackle" },
    LB: { n: "Linebacker" }, CB: { n: "Cornerback" }, S: { n: "Safety" }, K: { n: "Kicker" }, P: { n: "Punter" },
  };
  const POS_KEYS = Object.keys(POS);
  const H_IDEAL = { QB: 190, RB: 180, WR: 186, TE: 196, OT: 199, IOL: 194, EDGE: 193, DT: 191, LB: 188, CB: 183, S: 186, K: 185, P: 185 };
  const W_IDEAL = { QB: 101, RB: 95, WR: 90, TE: 113, OT: 145, IOL: 143, EDGE: 119, DT: 141, LB: 109, CB: 89, S: 95, K: 90, P: 92 };
  const OFF = ["QB", "RB", "WR", "TE", "OT", "IOL"];
  const DEF = ["EDGE", "DT", "LB", "CB", "S"];
  const FOCUS_BY_POS = {
    QB: ["arm", "acc", "iq", "lead"], RB: ["spd", "elu", "pwr", "cat"], WR: ["spd", "cat", "elu", "iq"],
    TE: ["cat", "blk", "pwr", "spd"], OT: ["blk", "pwr", "iq", "dura"], IOL: ["blk", "pwr", "iq", "dura"],
    EDGE: ["prs", "pwr", "spd", "elu"], DT: ["prs", "pwr", "blk", "dura"], LB: ["cov", "iq", "spd", "prs"],
    CB: ["cov", "spd", "iq", "elu"], S: ["cov", "iq", "spd", "pwr"], K: ["leg", "iq", "dura", "lead"], P: ["leg", "iq", "dura", "lead"],
  };

  // money: rookie scale, veteran APY and the cap (2026 CBA numbers from RESEARCH §4.2 / §5)
  const PICKSAL = (p) => p <= 32
    ? Math.round(14300000 * Math.pow(0.96, p - 1))
    : Math.max(1090000, Math.round(4040000 * Math.pow(0.9951, p - 32)));
  const POSM = { QB: 1.0, EDGE: 0.78, WR: 0.66, DT: 0.59, CB: 0.53, OT: 0.47, IOL: 0.4, LB: 0.39, S: 0.39, RB: 0.35, TE: 0.3, K: 0.11, P: 0.064 };
  const FASAL = (o, pos) => cl(1300000 * Math.exp((o - 55) * 0.0885) * (POSM[pos] || 0.35), 1300000, 64000000);
  const CAP = (year) => Math.round(301200000 * Math.pow(1.065, year - 2026));
  const TAG = { QB: 46073000, WR: 28064000, LB: 27454000, OT: 27188000, IOL: 27188000, EDGE: 26602000, DT: 25617000, CB: 20850000, S: 20326000, TE: 15889000, RB: 14153000, K: 6000000, P: 5000000 };
  const MIN0 = 885000, MIN7 = 1300000;
  const minSal = (n) => {
    const y = Number(n && n.yrsPro) || 0;
    if (y <= 0) return MIN0;
    if (y === 1) return 1005000;
    if (y === 2) return 1075000;
    if (y === 3) return 1145000;
    if (y <= 6) return 1215000;
    return MIN7;
  };

  const INJ = [
    ["a concussion", [1, 3], 0, "concussion"],
    ["a hamstring strain", [2, 4], 0],
    ["a high ankle sprain", [4, 6], 0],
    ["a low ankle sprain", [1, 3], 0],
    ["an MCL sprain", [2, 6], 0],
    ["a meniscus tear", [4, 8], 1],
    ["a torn labrum", [4, 6], 1],
    ["a broken collarbone", [6, 10], 1],
    ["turf toe", [2, 6], 0],
    ["a back injury", [3, 8], 1],
    ["a torn Achilles", [10, 16], 2],
    ["a torn ACL", [10, 16], 2],
  ];
  const COLLEGES = [
    ["Alabama", 97], ["Georgia", 96], ["Ohio State", 95], ["Texas", 93], ["Oregon", 91], ["Michigan", 90],
    ["LSU", 89], ["Clemson", 88], ["USC", 87], ["Notre Dame", 86], ["Penn State", 85], ["Oklahoma", 84],
    ["Florida", 83], ["Miami", 82], ["Auburn", 81], ["Tennessee", 80], ["Texas A&M", 79], ["Washington", 78],
    ["Wisconsin", 76], ["Iowa", 75], ["Utah", 73], ["Baylor", 72], ["TCU", 71], ["Boise State", 68],
    ["Appalachian State", 62], ["Toledo", 60], ["South Dakota State", 55], ["Metro Community College", 28],
  ];
  const AGENT_FIRST = ["Marc", "Rich", "Leon", "Dana", "Todd", "Vince", "Sam", "Rita", "Omar", "Jeff", "Nora", "Curtis"];
  const AGENT_LAST = ["Stein", "Callahan", "Reyes", "Whitfield", "Brooks", "Falk", "Mason", "Kerr", "Solomon", "Diaz", "Bennett", "Ross"];
  const NAMES_FIRST = ["Jalen", "Trey", "Dante", "Marcus", "Khalil", "Bryce", "Eli", "Darius", "Cole", "Malik", "Ryan", "Tre", "Cam", "Deon", "Nate", "Ty", "Owen", "Jax", "Rico", "Shane"];
  const NAMES_LAST = ["Carter", "Brooks", "Hayes", "Mills", "Dawson", "Reyes", "Walker", "Bennett", "Powell", "Griffin", "Sanders", "Foster", "Banks", "Coleman", "Reed", "Mercer", "Vaughn", "Hunt", "Doyle", "Pierce"];
  const BRANDS = ["Gridiron Fuel", "Apex Cleats", "Ironworks", "Northpeak", "Blitz Athletics"];

  // ------------------------------------------------------------------ state
  const norm = (n) => {
    if (!n.pos || !POS[n.pos]) n.pos = "QB";
    if (!n.sk || typeof n.sk !== "object") n.sk = {};
    SKK.forEach((k) => {
      if (!(Number(n.sk[k]) > 0)) n.sk[k] = 35;
    });
    if (!Array.isArray(n.seasons)) n.seasons = [];
    if (!Array.isArray(n.awards)) n.awards = [];
    if (!Array.isArray(n.past)) n.past = [];
    if (!Array.isArray(n.highlights)) n.highlights = [];
    if (!n.seen || typeof n.seen !== "object") n.seen = {};
    if (n.agent === undefined) n.agent = null;
    if (n.rehab === undefined) n.rehab = null;
    if (n.chums === undefined || !n.chums || typeof n.chums !== "object") n.chums = {};
    if (n.proBowls == null) n.proBowls = 0;
    if (n.allPro == null) n.allPro = 0;
    if (n.champs == null) n.champs = 0;
    if (n.stage == null) n.stage = "hs";
    if (n.yrsPro == null) n.yrsPro = 0;
    if (n.trainLeft == null) n.trainLeft = 4;
    if (n.intLeft == null) n.intLeft = 2;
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

  // hooks (same shape as FL_NBA: arrays of callbacks)
  const hooks = { onRetire: [], onSeasonEnd: [], onStart: [], onEndCareer: [] };
  function fireHook(name, ...args) {
    for (const fn of hooks[name] || []) {
      try { fn(...args); } catch (e) { warn("hook " + name, e); }
    }
  }

  // body -> position fit (RESEARCH §10.4)
  const bodyOf = () => {
    const b = state.body;
    if (!b || !b.ready || !b.hp) return null;
    return { h: b.hp, w: b.wp, bmi: b.wp / Math.pow(b.hp / 100, 2) };
  };
  const posFit = (pos) => {
    const b = bodyOf();
    if (!b) return 0;
    const dh = b.h - H_IDEAL[pos];
    const dw = b.w - W_IDEAL[pos];
    return Math.abs(dh) + Math.abs(dw) * 0.8;
  };
  const bestPosFor = () => {
    if (!bodyOf()) return null;
    return POS_KEYS.slice().sort((a, b2) => posFit(a) - posFit(b2))[0];
  };
  function bodyEdge(pos) {
    const b = bodyOf();
    if (!b) return 0;
    const dh = b.h - H_IDEAL[pos];
    const dw = b.w - W_IDEAL[pos];
    let e = dh >= 0 ? Math.min(dh, 12) * 0.35 : dh * 0.65;
    e += cl(dw / 6, -6, 6);
    e -= Math.max(0, b.bmi - 34) * 0.9;
    e -= Math.max(0, 23 - b.bmi) * 0.8;
    return Math.round(cl(e, -22, 10));
  }
  function ovr(n) {
    const p = W[n.pos] || W.QB;
    const sk = n.sk || {};
    let s = 0,
      t = 0;
    SKK.forEach((k) => {
      const w = p[k] || 0;
      s += (Number(sk[k]) || 0) * w;
      t += w;
    });
    return cl(Math.round(s / (t || 1)) + bodyEdge(n.pos), 15, 99);
  }
  // body also gates the ceiling: a short QB does not get a rocket arm, a 170 kg DT does not run 4.4
  function softCap(n) {
    const b = bodyOf();
    if (!b) return;
    if (n.pos === "QB" && b.h < 184) n.sk.arm = Math.min(n.sk.arm, 82);
    if (n.pos === "DT" && b.w > 155) n.sk.spd = Math.min(n.sk.spd, 55);
    if (n.pos === "OT" && b.w < 120) n.sk.blk = Math.min(n.sk.blk, 70);
    if ((n.pos === "CB" || n.pos === "WR") && b.w > 110) n.sk.spd = Math.min(n.sk.spd, 72);
  }
  const tm = (n) => (n.team ? TEAM(n.team) : null);
  const stageName = (n) => (n.stage === "hs" ? "High school" : n.stage === "college" ? n.school || "College" : n.stage === "draft" ? "Draft" : n.stage === "undrafted" ? "Unsigned" : n.stage === "pro" ? (tm(n) ? tm(n).name : "Free agent") : n.stage === "hof" ? "Hall of Fame" : "Retirement");
  const stageLabel = (n) => (n.stage === "hs" ? `High school · age ${state.age}` : n.stage === "college" ? `${n.school} · year ${n.collegeYr || 1}` : n.stage === "draft" ? "Draft week" : n.stage === "pro" ? role(n) : "Retired");

  // ------------------------------------------------------------------ league sim (17 games, 32 teams, 14-team playoffs)
  function league() {
    const n = N();
    if (!n.lg) {
      n.lg = {};
      D().forEach((t) => (n.lg[t.abbr] = { str: cl(t.rep + ri(-4, 4), 40, 99), w: 8, l: 9, divW: 3, divL: 3, confW: 5, confL: 4, pf: 340, pa: 340 }));
    }
    return n.lg;
  }
  const pWin = (a, b) => 1 / (1 + Math.exp(-(a - b) / 6));

  function simLeague(yourTeam, yourBoost) {
    const lg = league();
    D().forEach((t) => {
      const e = lg[t.abbr];
      e.str = cl(e.str + (t.rep - e.str) * 0.3 + gauss() * 3, 35, 99);
      e.w = 0; e.l = 0; e.divW = 0; e.divL = 0; e.confW = 0; e.confL = 0; e.pf = 0; e.pa = 0;
    });
    const eff = (a) => lg[a].str + (a === yourTeam ? yourBoost || 0 : 0);
    D().forEach((t) => {
      const mates = D().filter((x) => x.division === t.division && x.abbr !== t.abbr);
      const opps = [];
      mates.forEach((x) => { opps.push(x.abbr); opps.push(x.abbr); });
      const others = D().filter((x) => x.division !== t.division);
      const sameConf = others.filter((x) => x.conf === t.conf);
      while (opps.length < 17) {
        const o = ch(0.62) && sameConf.length ? pick(sameConf) : pick(others);
        if (!o) break;
        opps.push(o.abbr);
      }
      opps.length = 17;
      opps.forEach((o) => {
        if (!lg[o]) return;
        const home = ch(0.5);
        const p = pWin(eff(t.abbr) + (home ? 2.5 : 0), eff(o));
        const win = ch(p);
        let a = Math.round(20 + gauss() * 7);
        let b = Math.round(20 + gauss() * 7);
        if (win && a <= b) a = b + ri(1, 7);
        if (!win && b <= a) b = a + ri(1, 7);
        const e = lg[t.abbr];
        e.pf += a; e.pa += b;
        if (win) {
          e.w++;
          if (mates.some((m) => m.abbr === o)) e.divW++;
          if (TEAM(o).conf === t.conf) e.confW++;
        } else {
          e.l++;
          if (mates.some((m) => m.abbr === o)) e.divL++;
          if (TEAM(o).conf === t.conf) e.confL++;
        }
      });
    });
    const out = { champ: null, runner: null, seeds: {}, rounds: {}, field: [], sb: null, conf: {} };
    const seedConf = (conf) => {
      const teams = D().filter((t) => t.conf === conf);
      const divs = [...new Set(teams.map((t) => t.division))];
      const champOf = divs.map((d) => teams.filter((t) => t.division === d).sort((a, b) => lg[b.abbr].w - lg[a.abbr].w || lg[b.abbr].divW - lg[a.abbr].divW || rnd() - 0.5)[0]).filter(Boolean);
      const rest = teams.filter((t) => !champOf.some((c) => c.abbr === t.abbr)).sort((a, b) => lg[b.abbr].w - lg[a.abbr].w || rnd() - 0.5).slice(0, 3);
      const seeds = champOf.sort((a, b) => lg[b.abbr].w - lg[a.abbr].w || rnd() - 0.5).concat(rest.sort((a, b) => lg[b.abbr].w - lg[a.abbr].w || rnd() - 0.5));
      return seeds.map((t) => t.abbr);
    };
    const play = (a, b, home) => {
      const p = pWin(eff(a) + (a === home ? 2 : 0), eff(b));
      return ch(p) ? a : b;
    };
    const runConf = (seeds) => {
      seeds.forEach((a, i) => (out.seeds[a] = i + 1));
      const rank = (x) => seeds.indexOf(x);
      const wc = [
        play(seeds[1], seeds[6], seeds[1]), play(seeds[2], seeds[5], seeds[2]), play(seeds[3], seeds[4], seeds[3]),
      ];
      const rem = wc.slice().sort((a, b) => rank(b) - rank(a)); // lowest seed first
      const d1 = play(seeds[0], rem[0], seeds[0]);
      const home2 = rank(rem[1]) < rank(rem[2]) ? rem[1] : rem[2];
      const d2 = play(rem[1], rem[2], home2);
      const champ = play(d1, d2, rank(d1) < rank(d2) ? d1 : d2);
      [d1, d2, champ].concat(wc).forEach((w) => (out.rounds[w] = (out.rounds[w] || 0) + 1));
      return champ;
    };
    const afc = seedConf("AFC");
    const nfc = seedConf("NFC");
    const a = runConf(afc);
    const n2 = runConf(nfc);
    out.field = afc.concat(nfc);
    out.conf = { AFC: afc, NFC: nfc };
    const sbw = play(a, n2, null);
    out.champ = sbw;
    out.runner = sbw === a ? n2 : a;
    out.rounds[sbw] = (out.rounds[sbw] || 0) + 1;
    out.sb = { w: sbw, l: out.runner, scoreW: Math.round(24 + gauss() * 7), scoreL: Math.round(20 + gauss() * 7) };
    if (out.sb.scoreW <= out.sb.scoreL) out.sb.scoreW = out.sb.scoreL + ri(1, 7);
    return out;
  }

  // ------------------------------------------------------------------ role and stat lines
  function role(n) {
    const t = tm(n);
    const rep = t ? league()[t.abbr].str : 62;
    const s = ovr(n) + ((Number(n.trust) || 50) - 50) * 0.15 - (rep - 70) * 0.2;
    if (n.stage === "hs") return s >= 52 ? "Starter" : s >= 42 ? "Rotation" : "Bench";
    if (n.stage === "college") return s >= 58 ? "Starter" : s >= 46 ? "Rotation" : "Bench";
    return s >= 72 ? "Starter" : s >= 60 ? "Committee" : s >= 50 ? "Rotational" : "Backup";
  }
  const roleF = (r) => (r === "Starter" ? 1 : r === "Committee" ? 0.72 : r === "Rotational" ? 0.46 : r === "Rotation" ? 0.7 : r === "Bench" ? 0.25 : 0.18);
  const f1 = (v) => Math.round(v * 10) / 10;

  function lineOf(n, games) {
    const o = ovr(n);
    const r = role(n);
    const rf = roleF(r);
    const p = n.pos;
    const g = Math.max(0, games);
    const lvl = n.stage === "pro" ? 1 : n.stage === "college" ? 1.06 : 1.12;
    const out = { yr: yr(), age: state.age, team: n.team || n.school || "HS", g, role: r, ovr: o, pro: n.stage === "pro" };
    const sk = n.sk;
    if (p === "QB") {
      out.passYds = Math.round(g * 233 * Math.pow(o / 84, 1.7) * rf * lvl + gauss() * 80);
      out.passTD = Math.round(g * 1.5 * Math.pow(o / 84, 2.0) * rf * lvl + gauss());
      out.ints = Math.round(g * 0.55 * Math.pow(84 / Math.max(50, o), 1.1) * rf + rnd());
      out.rushYds = Math.round(g * 18 * Math.pow(o / 80, 1.5) * rf);
      out.cmp = f1(cl(58 + (sk.acc - 60) * 0.28 + (sk.iq - 60) * 0.08, 48, 76));
    } else if (p === "RB") {
      out.rushYds = Math.round(g * 74 * Math.pow(o / 79, 1.55) * rf * lvl + gauss() * 40);
      out.rushTD = Math.round(g * 0.52 * Math.pow(o / 80, 2) * rf);
      out.rec = Math.round(g * 2.6 * Math.pow(sk.cat / 70, 0.8) * rf);
      out.recYds = Math.round(g * 20 * Math.pow(o / 80, 1.3) * rf);
    } else if (p === "WR" || p === "TE") {
      const base = p === "WR" ? 5.2 : 3.5;
      out.rec = Math.round(g * base * Math.pow(o / 80, 1.15) * rf * lvl + gauss() * 2);
      out.recYds = Math.round(g * (p === "WR" ? 68 : 42) * Math.pow(o / 80, 1.45) * rf * lvl + gauss() * 30);
      out.recTD = Math.round(g * (p === "WR" ? 0.45 : 0.32) * Math.pow(o / 80, 1.8) * rf);
    } else if (p === "OT" || p === "IOL") {
      out.starts = Math.round(g * (r === "Starter" ? 1 : 0.5));
      out.sacksAllowed = Math.max(0, Math.round(g * 1.1 * Math.pow(80 / Math.max(55, o), 1.8) * (r === "Starter" ? 1 : 0.4)));
      out.pancakes = Math.round(g * 1.4 * Math.pow(o / 80, 1.5));
    } else if (p === "EDGE") {
      out.sacks = f1(g * 0.6 * Math.pow(o / 76, 2.2) * rf + rnd() * 0.5);
      out.tackles = Math.round(g * 3.2 * rf);
      out.tfl = Math.round(g * 0.75 * rf);
    } else if (p === "DT") {
      out.sacks = f1(g * 0.42 * Math.pow(o / 76, 2.1) * rf + rnd() * 0.4);
      out.tackles = Math.round(g * 3.8 * rf);
      out.tfl = Math.round(g * 0.6 * rf);
    } else if (p === "LB") {
      out.tackles = Math.round(g * 6.5 * Math.pow(o / 78, 1.1) * rf + gauss() * 3);
      out.sacks = f1(g * 0.18 * Math.pow(o / 76, 2) * rf);
      out.ints = Math.round(g * 0.1 * rf);
    } else if (p === "CB") {
      out.ints = Math.round(g * 0.2 * Math.pow(o / 76, 1.9) * rf);
      out.pbu = Math.round(g * 0.9 * rf);
      out.tackles = Math.round(g * 4.2 * rf);
    } else if (p === "S") {
      out.ints = Math.round(g * 0.14 * Math.pow(o / 76, 1.9) * rf);
      out.tackles = Math.round(g * 5.2 * rf);
      out.pbu = Math.round(g * 0.6 * rf);
    } else if (p === "K") {
      out.fgAtt = Math.round(g * 1.7);
      out.fgPct = f1(cl(66 + sk.leg * 0.3, 60, 97));
      out.fgMade = Math.round((out.fgAtt * out.fgPct) / 100);
      out.pts = out.fgMade * 3 + Math.round(g * 2.2);
    } else if (p === "P") {
      out.punts = Math.round(g * 4.2);
      out.puntAvg = f1(cl(38 + sk.leg * 0.16, 37, 53));
    }
    return out;
  }

  function careerTotals(n) {
    const pro = (n.seasons || []).filter((s) => s && s.pro);
    const sum = (k) => Math.round(pro.reduce((a, s) => a + (Number(s[k]) || 0), 0));
    return {
      games: sum("g"), passYds: sum("passYds"), passTD: sum("passTD"), rushYds: sum("rushYds"), rushTD: sum("rushTD"),
      rec: sum("rec"), recYds: sum("recYds"), recTD: sum("recTD"), sacks: sum("sacks"), ints: sum("ints"),
      tackles: sum("tackles"), fgMade: sum("fgMade"), seasons: pro.length,
      mvp: (n.awards || []).filter((a) => a.k === "mvp").length,
      opoy: (n.awards || []).filter((a) => a.k === "opoy").length,
      dpoy: (n.awards || []).filter((a) => a.k === "dpoy").length,
      rings: Number(n.champs) || 0, proBowls: Number(n.proBowls) || 0, allPro: Number(n.allPro) || 0,
    };
  }

  // ------------------------------------------------------------------ job
  function syncJob(n) {
    if (!n.active || n.stage !== "pro" || !n.contract) return;
    const t = tm(n);
    state.job = {
      t: "NFL Player",
      c: "Football",
      emp: t ? t.name : "NFL",
      pay: Math.round(n.contract.sal),
      icon: t ? t.logo : ICON,
      nfl: true,
      athlete: true,
      perf: cl(30 + ovr(n) * 0.65, 10, 99),
      yrs: n.contract.yrs,
    };
    render();
  }
  const clearJob = () => {
    if (state.job && state.job.nfl) state.job = null;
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
    if (n.active && !n.retired) return openNfl();
    if (state.prison) return note("NFL Career", "You cannot start from prison.");
    if (state.age < 14) return note("NFL Career", "You need to be 14 or older to join a team.");
    if (state.age > 28) return note("NFL Career", "It is too late to start a playing career.");
    if (window.FL_CAREERS && !window.FL_CAREERS.canStart("Pro Athlete")) return;
    if (state.job && state.job.athlete && !state.job.nfl) return note("NFL Career", "You are already a pro athlete.");
    const b = bodyOf();
    card({
      iconSrc: ICON,
      title: "NFL Career",
      lead: b
        ? `Pick your position. At ${b.h} cm and ${Math.round(b.w)} kg your body fits ${POS[bestPosFor()].n} best. Mass matters in football: a light lineman gets destroyed, a heavy corner cannot run.`
        : "Pick your position. From here it is high school, college, the draft and, if you are good enough, the league.",
      choices: [...POS_KEYS.map((k) => [POS[k].n, () => begin(k)]), ["Not now", () => {}]],
    });
  }
  function begin(pos) {
    const old = state.nfl && state.nfl.retired ? state.nfl.legacy : null;
    const past = state.nfl && Array.isArray(state.nfl.past) ? state.nfl.past.slice() : [];
    if (state.nfl && state.nfl.retired && state.nfl.seasons && state.nfl.seasons.length)
      past.push({ y: old ? old.y : yr(), pos: state.nfl.pos, seasons: state.nfl.seasons.length, champs: state.nfl.champs, proBowls: state.nfl.proBowls, how: old ? old.how : "retired" });
    state.nfl = {
      active: true, retired: false, pos, stage: "hs", sk: {}, seasons: [], awards: [], past,
      champs: 0, proBowls: 0, allPro: 0, trust: 55, fame: 6, hype: 0, inj: null, trainLeft: 4, intLeft: 2,
      last: state.age, yrsPro: 0, contract: null, team: null, endorse: null, legacy: old, lg: null, seen: {}, chums: {},
    };
    const n = state.nfl;
    const hl = (Number(state.stats && state.stats.Health) || 55) / 100;
    const sm = (Number(state.stats && state.stats.Smarts) || 50) / 100;
    const base = 24 + (state.age - 14) * 3 + hl * 9 + ri(0, 7);
    n.pot = cl(Math.round(45 + Math.pow(rnd(), 1.9) * 50 + sm * 5 + gauss() * 3), 45, 99);
    SKK.forEach((k) => (n.sk[k] = cl(Math.round(base + gauss() * 5), 15, 82)));
    n.fit = cl(55 + hl * 35);
    n.sk.dura = cl(Math.round(n.sk.dura + 5));
    softCap(n);
    if (state.age >= 18) {
      n.stage = state.age <= 21 ? "college" : "undrafted";
      n.collegeYr = state.age - 17;
    }
    sayIt("I decided to chase an NFL career.");
    snd("achievement");
    fireHook("onStart", n);
    if (n.stage === "college") return collegeOffers(() => openNfl());
    if (n.stage === "undrafted") return undraftedTryout();
    card({ iconSrc: ICON, title: "Varsity tryouts", lead: `You make the high school varsity team as a ${POS[pos].n.toLowerCase()}. Train hard, play well and the scouts will come.`, ok: () => openNfl() });
  }

  // ------------------------------------------------------------------ college
  function collegeOffers(next) {
    const n = N();
    const appeal = ovr(n) + n.hype * 0.35 + n.fame * 0.2;
    const count = appeal < 45 ? 1 : appeal < 58 ? 2 : appeal < 72 ? 3 : appeal < 86 ? 4 : 5;
    const ceil = Math.min(98, 24 + (appeal - 30) * 1.5);
    let pool = COLLEGES.filter(([c, p]) => p <= ceil && p >= ceil - 38);
    if (pool.length < count) pool = COLLEGES.filter(([c, p]) => p <= ceil + 12);
    let opts = pool.sort(() => rnd() - 0.5).slice(0, count).map(([c, p]) => ({ c, pres: p }));
    if (appeal < 40 || !opts.length) opts = [{ c: "Metro Community College", pres: 28 }];
    opts.sort((x, y) => y.pres - x.pres);
    card({
      iconSrc: ICON,
      title: "College offers",
      lead: appeal >= 86 ? "Everyone wants you. The blue bloods are sitting in your living room." : appeal >= 58 ? "Several programs have been watching you all season." : appeal >= 40 ? "A couple of schools want you." : "Not many scouts came to your games. A community college is your only offer.",
      rows: [["Your pull", String(Math.round(appeal))], ["Offers", String(opts.length)]],
      choices: opts.map((o) => [`${o.c} (prestige ${o.pres})`, () => {
        n.school = o.c;
        n.pres = o.pres;
        n.stage = "college";
        n.collegeYr = n.collegeYr || 1;
        n.trust = 55;
        sayIt(`I committed to play college football at ${o.c}.`);
        next();
      }]),
    });
  }
  function undraftedTryout() {
    const n = N();
    const o = ovr(n);
    card({
      iconSrc: ICON,
      title: "Rookie minicamp",
      lead: "No college, no draft. You pay your own way to a rookie minicamp. A few teams are watching.",
      rows: [["Your overall", String(o)]],
      choices: [["Go for it", () => {
        if (ch(cl((o - 40) / 40, 0.05, 0.8))) {
          const t = pick(D());
          n.pickNo = 0;
          n.stage = "pro";
          signDeal(n, t, { yrs: 3, sal: Math.round(1030000 * ifx()), kind: "Undrafted free agent deal", rookie: true });
          sayIt(`I signed with the ${t.name} as an undrafted free agent.`);
          card({ iconSrc: t.logo, title: "Signed", lead: `The ${t.name} sign you after the draft. No bonus, no guarantees, just a locker.`, ok: () => openNfl() });
        } else {
          endCareer(n, "unsigned after college");
          note("No offers", "Nobody called. The dream ends here, for now.");
        }
      }], ["Walk away", () => { endCareer(n, "walked away"); }]],
    });
  }
  function endCareer(n, how) {
    let kept = false;
    fireHook("onEndCareer", n, how, { keep() { kept = true; } });
    if (kept) return;
    n.retired = true;
    n.active = false;
    n.stage = "retire";
    clearJob();
    if (!n.legacy || n.legacy.y !== yr()) {
      const sc = legacy(n);
      n.legacy = { score: sc, hof: sc >= 58, champs: n.champs, how: how || "retired", seasons: n.seasons.filter((s) => s.pro).length, proBowls: n.proBowls, y: yr() };
    }
  }
  function signDeal(n, t, c) {
    n.team = t.abbr;
    n.stage = "pro";
    if (c && Number(c.sal) > 0) {
      const a = ensureAgent(n);
      c.gross = Math.round(c.sal);
      c.fee = Math.round(c.sal * a.fee);
      a.earned = (Number(a.earned) || 0) + c.fee;
    }
    n.contract = c;
    syncJob(n);
    return c;
  }

  // ------------------------------------------------------------------ draft (7 rounds, 224 picks)
  function runDraft(n) {
    const o = ovr(n);
    const score = o + (n.pot - o) * 0.4 + n.hype * 0.3 + (n.fame - 10) * 0.08 + gauss() * 3;
    const cls = Array.from({ length: 224 }, () => 38 + Math.abs(gauss()) * 16 + rnd() * 10).sort((a, b) => b - a);
    const pickNo = cl(1 + cls.filter((v) => v > score).length, 1, 224);
    const lg = league();
    const order = D().slice().sort((a, b) => lg[a.abbr].w - lg[b.abbr].w); // worst record picks first
    const t = order[(pickNo - 1) % 32] || D()[0];
    const round = Math.ceil(pickNo / 32);
    n.pickNo = pickNo;
    n.round = round;
    n.drafted = true;
    n.college = n.school || "";
    const sal = Math.round(PICKSAL(pickNo) * ifx());
    signDeal(n, t, { yrs: 4, sal, kind: round === 1 ? "Rookie contract · 1st round" : round <= 3 ? "Rookie contract · Day 2" : "Rookie contract · Day 3", rookie: true, guaranteed: round === 1 ? sal * 4 : sal * 2 });
    n.fame = cl(n.fame + (round === 1 ? Math.max(6, 36 - pickNo) : 5));
    n.hype = Math.max(0, n.hype - 10);
    snd("achievement");
    stat("Happiness", 8);
    sayIt(`I was drafted ${ord(pickNo)} overall by the ${t.name}.`);
    card({
      iconSrc: t.logo,
      title: `Pick #${pickNo} · Round ${round}`,
      lead: `With the ${ord(pickNo)} pick in the NFL draft, the ${t.name} select you. ${round === 1 ? "Your phone is still shaking." : `Day ${round <= 3 ? "2" : "3"} and your name finally goes up.`}`,
      rows: [["Team", t.name], ["Division", t.division], ["Contract", `${n.contract.yrs} yr · ${money(sal)}/yr`], ["Guaranteed", money(n.contract.guaranteed || sal)]],
      ok: () => openNfl(),
    });
  }
  function draftStep(n) {
    n.stage = "draft";
    const steps = [];
    eventsStep(n, steps, true);
    steps.push(() => runDraft(n));
    chain(steps);
  }
                                                                                                                                                                  