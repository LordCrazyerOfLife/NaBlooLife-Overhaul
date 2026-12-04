// Node harness for Business Empire (bizempire.js): plays N full lives per (starting money x strategy) with a bot and prints percentages.
//   node biz-test.js [lives=200] [seed0=1]
// bizempire.js is loaded unchanged except that its internals are exposed (window.FL_EMP.__x) and boot() is skipped.
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..", "..", "..");
const LIVES = +process.argv[2] || 200;
const SEED0 = +process.argv[3] || 1;

const realLog = console.log;
console.log = () => {};
const warns = {};
console.warn = (...a) => {
  const k = a.map(String).join(" ").slice(0, 90);
  warns[k] = (warns[k] || 0) + 1;
};

function mulberry(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------- fake game globals
const g = globalThis;
g.window = g;
let timers = [];
g.setTimeout = (fn) => { timers.push(fn); return timers.length; };
const drain = () => { let n = 0; while (timers.length && n++ < 50000) timers.shift()(); timers = []; };
g.sList = { innerHTML: "", scrollTop: 0, querySelectorAll: () => [], querySelector: () => null };
g.sTitle = { textContent: "" };
g.sSub = { style: {} };
g.sBack = { innerHTML: "", onclick: null };
g.screen = { classList: { add() {}, remove() {}, contains: () => false } };
g.BACK_ICON = "<"; g.CHEV = ">";
g.renderStats = () => {};
g.play = () => {};
g.usd = (n) => "$" + Math.round(n);
g.say = (s) => { if (/went bankrupt/.test(s)) life.bankrupt++; if (/went public/.test(s)) life.ipo = true; };
g.notice = () => {};
let pickRe = null;
g.jCard = (o) => {
  const ch = (o.choices || []);
  let c = null;
  if (pickRe) c = ch.find((x) => pickRe.test(x[0]));
  else {
    // events that pop up on their own: a random non-"back" option, like an average player
    const real = ch.filter((x) => x[2] !== "gray");
    c = real.length ? real[Math.floor(Math.random() * real.length)] : null;
  }
  if (c) { const f = pickRe; pickRe = null; try { c[1](); } finally { pickRe = f; } }
};
const act = (re, fn) => { pickRe = re; try { fn(); } finally { pickRe = null; } };

// load bizempire.js with its internals exposed
let src = fs.readFileSync(path.join(ROOT, "bizempire.js"), "utf8");
src = src.replace("window.FL_EMP = {", "window.FL_EMP = { __x: { foundConfirm, openLocs, stageUp, mgrCard, finAct, locCost, stageReq, stageUpCost, maxLocs, payCo, coFunds, bank, STAGES, rN, K, profitAvg, salary }, ");
src = src.replace(/\n  boot\(\);\n\}\)\(\);\s*$/, "\n})();\n");
src = src.replace("const rnd = Math.random;", "const rnd = () => Math.random();"); // so the seeded generator is really used
// FIX=1: test the Local->Regional requirement fixed (3 locations = the Local cap) without touching the game
if (process.env.FIX) src = src.replace("[[4, 0], [15, 50], [50, 65]]", "[[3, 0], [15, 50], [50, 65]]");
g.state = { age: 18, money: 0, era: "modern", birthYear: 1977, dead: false, stats: {} };
(0, eval)(src);
const X = FL_EMP.__x;
const CATS = FL_EMP.CATS;

// ---------------------------------------------------------------- one life
let life = null;
function playLife(seed, startMoney, policy) {
  const rnd = mulberry(seed);
  Math.random = rnd;
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, { age: 18, money: startMoney, era: "modern", birthYear: 1977, dead: false, stats: {} });
  g.bizYear = () => state.birthYear + state.age;
  g.bankTotal = () => state.money;
  life = { bankrupt: 0, ipo: false, founded: -1, maxStage: -1, everCo: false, peakNW: 0, alive: 0, locsMax: 0 };
  const E = FL_EMP.state();
  const nw = () => state.money + E.cos.reduce((s, c) => s + FL_EMP.myValue(c), 0);
  for (state.age = 18; state.age <= 78; state.age++) {
    state.money += 15000; // net savings from a normal job
    const cos = E.cos;
    // --- the player's decisions this year
    if (policy !== "idle" || !cos.length) {
      if (!cos.length && (life.founded < 0 || policy !== "idle")) {
        const ok = Object.entries(CATS).filter(([, C]) => X.rN(C.startup * X.K()) * 1.15 <= state.money).sort(() => rnd() - 0.5);
        if (ok.length) {
          const [cat, C] = ok[0];
          const icon = C.icons.find((i) => !/^$/.test(i)) || C.icons[0];
          act(/^Open it/, () => X.foundConfirm(cat, icon));
          if (E.cos.length && life.founded < 0) life.founded = state.age;
        }
      }
    }
    if (policy !== "idle") {
      for (const c of E.cos.slice()) {
        c.pay = c.stage >= 3 ? 1 : 0;
        if (X.coFunds(c) > 400000) c.mkt = 2;
        else if (X.coFunds(c) > 60000) c.mkt = 1;
        // hire a director only when the company clearly earns more than the salary (profit >= 3x cautious / 2x aggressive)
        for (const k of ["ops", "mkt", "fin"]) {
          const lvl = c.mgr[k], need = X.salary(lvl + 1) * (policy === "aggressive" ? 2 : 3);
          if (lvl < 3 && c.last && X.profitAvg(c) > need && X.coFunds(c) > need) act(/^Hire/, () => X.mgrCard(c, k));
        }
        // aggressive: borrow before expanding, but only a profitable company
        if (policy === "aggressive" && c.stage < 3 && c.last && c.last.profit > 0 && X.coFunds(c) < X.locCost(c) * 6) act(/^Borrow/, () => X.finAct(c, "loan"));
        const profitable = c.hist.length >= 2 && X.profitAvg(c) > 0;
        const reserve = policy === "aggressive" ? 0.1 : 0.35;
        // stage up as soon as it is allowed
        if (c.stage < 3) {
          const [rl, rr] = X.stageReq(c);
          if (profitable && c.locs >= rl && c.rep >= rr && X.coFunds(c) > X.stageUpCost(c) * 1.1) X.stageUp(c);
        }
        for (const n of [10, 5, 1]) {
          const room = X.maxLocs(c) - c.locs;
          if (profitable && room >= n && X.coFunds(c) * (1 - reserve) > X.locCost(c) * n) { X.openLocs(c, n); break; }
        }
        if (!c.pub && c.stage >= 2 && c.locs >= 15 && (policy === "aggressive" || X.coFunds(c) > 1e7)) act(/^Ring/, () => X.finAct(c, "ipo"));
        if (c.debt > 0 && c.cash > c.debt * 1.5) act(/^Repay/, () => X.finAct(c, "repay"));
      }
    }
    // --- the year goes by
    FL_EMP.tick();
    drain();
    for (const c of E.cos) { life.maxStage = Math.max(life.maxStage, c.stage); life.locsMax = Math.max(life.locsMax, c.locs); }
    if (E.cos.length) life.alive++;
    life.peakNW = Math.max(life.peakNW, nw());
    if (process.env.DEBUG && seed === SEED0 && policy === process.env.DEBUG && startMoney === 50000 && state.age % 6 === 0) realLog(state.age, "money", Math.round(state.money), E.cos.map((c) => `${c.cat} st${c.stage} locs${c.locs}/${X.maxLocs(c)} rep${Math.round(c.rep)} cash${Math.round(c.cash)} debt${Math.round(c.debt)} last${c.last ? Math.round(c.last.profit) : "-"} lc${Math.round(X.locCost(c))} sup${Math.round(X.stageUpCost(c))}`).join(" | "));
    if (state.money < -2e6) state.money = -2e6;
  }
  life.endNW = nw();
  life.endCos = E.cos.length;
  return life;
}

// ---------------------------------------------------------------- batch + report
const pct = (n, d) => (100 * n / d).toFixed(0).padStart(3) + "%";
const med = (a) => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const money = (n) => (n < 0 ? "-" : "") + "$" + (Math.abs(n) >= 1e9 ? (Math.abs(n) / 1e9).toFixed(1) + "B" : Math.abs(n) >= 1e6 ? (Math.abs(n) / 1e6).toFixed(1) + "M" : Math.round(Math.abs(n) / 1e3) + "K");
const STAGES = X.STAGES;
const rows = [];
for (const start of [5000, 50000, 500000]) {
  for (const policy of ["idle", "cautious", "aggressive"]) {
    const L = [];
    for (let i = 0; i < LIVES; i++) L.push({ ...playLife(SEED0 + i, start, policy) });
    const n = L.length;
    rows.push({
      start, policy,
      founded: pct(L.filter((l) => l.founded >= 0).length, n),
      bankrupt: pct(L.filter((l) => l.bankrupt > 0).length, n),
      alive: pct(L.filter((l) => l.endCos > 0).length, n),
      reg: pct(L.filter((l) => l.maxStage >= 1).length, n),
      nat: pct(L.filter((l) => l.maxStage >= 2).length, n),
      glob: pct(L.filter((l) => l.maxStage >= 3).length, n),
      ipo: pct(L.filter((l) => l.ipo).length, n),
      m1: pct(L.filter((l) => l.endNW >= 1e6).length, n),
      m10: pct(L.filter((l) => l.endNW >= 1e7).length, n),
      b1: pct(L.filter((l) => l.endNW >= 1e9).length, n),
      med: money(med(L.map((l) => l.endNW))),
      p90: money(L.map((l) => l.endNW).sort((a, b) => a - b)[Math.floor(n * 0.9)]),
      age: (L.filter((l) => l.founded >= 0).reduce((s, l) => s + l.founded, 0) / Math.max(1, L.filter((l) => l.founded >= 0).length)).toFixed(0),
    });
  }
}
console.log = realLog;
console.log(`Business Empire: ${LIVES} lives per row (age 18-78, +$15K/yr net job income). Percentages of lives.\n`);
console.log("start    strategy    founded  bankrupt  hasCo@78  regional  national  global  IPO   NW>=1M  NW>=10M  NW>=1B   median    p90   avgFoundAge");
for (const r of rows)
  console.log(`${money(r.start).padEnd(8)} ${r.policy.padEnd(11)} ${r.founded.padStart(6)}  ${r.bankrupt.padStart(7)}  ${r.alive.padStart(7)}  ${r.reg.padStart(7)}  ${r.nat.padStart(7)}  ${r.glob.padStart(5)}  ${r.ipo.padStart(4)}  ${r.m1.padStart(6)}  ${r.m10.padStart(7)}  ${r.b1.padStart(6)}  ${r.med.padStart(7)}  ${r.p90.padStart(7)}   ${r.age}`);
const w = Object.entries(warns).sort((a, b) => b[1] - a[1]).slice(0, 5);
if (w.length) { console.log("\nwarnings:"); w.forEach(([k, v]) => console.log(" ", v, k)); }
