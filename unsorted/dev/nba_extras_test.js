// NBA extras: rivals, styles, agent negotiation, highlights/records and the shot hook.
// Plain Node harness (no jsdom needed): mocks the game globals and drains the card queue.
// Run: node dev/nba_extras_test.js
const path = require("path");
const root = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } };

// ---------------------------------------------------------------- game globals
global.window = global;
global.state = { age: 14, birthYear: 2000, money: 500000, dead: false, job: null, stats: { Health: 80, Smarts: 70, Happiness: 60 } };
global.cur = () => "$";
global.usd = (n) => "$" + Math.round(n).toLocaleString("en-US");
global.play = () => {};
global.say = () => {};
global.renderStats = () => {};
global.CHEV = "";
global.BACK_ICON = "<";
global.screen = { classList: { add() {}, remove() {}, contains() { return false; } } };
global.sTitle = { textContent: "" };
global.sSub = { style: {} };
global.sBack = { innerHTML: "", onclick: null };
global.sList = { innerHTML: "", scrollTop: 0, querySelectorAll: () => [], querySelector: () => null, insertAdjacentHTML() {} };
global.openSpecialCareers = () => {};
global.document = { getElementById: (id) => (id === "ageBtn" ? { addEventListener() {} } : null) };
global.setTimeout = (f) => f();

let queue = [];
let notices = [];
const errors = [];
global.jCard = (o) => queue.push(o);
global.notice = (t, b, cb) => {
  notices.push(t);
  if (typeof cb === "function") cb();
};
function drain(limit = 40000) {
  let n = 0;
  while (queue.length && n++ < limit) {
    const c = queue.shift();
    try {
      if (c.choices && c.choices.length) c.choices[0][1]();
      else if (typeof c.ok === "function") c.ok();
    } catch (e) {
      errors.push(String((e && e.stack) || e).slice(0, 300));
    }
  }
  if (n >= limit) errors.push("card drain limit reached");
}

// ---------------------------------------------------------------- load data + mod
require(path.join(root, "..", "mod", "content-packs", "nba-data.js"));
require(path.join(root, "..", "mod", "content-packs", "nba.js"));
ok(!!global.FL_NBA, "FL_NBA loaded");
ok(typeof global.FL_NBA.shotHook === "function", "shotHook exposed");
ok(global.FL_NBA.shotHook("finals", {}) === false, "shotHook returns false without FL_BBSHOT");

let gotOpts = null;
global.FL_BBSHOT = { play: (o, cb) => { gotOpts = o; cb({ made: true, attempts: 1, points: 2, win: true, perfect: false, summary: "Bang." }); } };
let shotRes = null;
const shot = global.FL_NBA.shotHook("finals", { title: "T", subtitle: "S", oppTeam: "BOS", clutch: 1 }, (r) => (shotRes = r));
ok(shot === true && shotRes && shotRes.win === true && gotOpts && gotOpts.skill > 0 && gotOpts.oppTeam.name === "BOS" && gotOpts.clutch === 100 && gotOpts.mode === "finals", "shotHook calls FL_BBSHOT.play(opts, cb)");
delete global.FL_BBSHOT;

// ---------------------------------------------------------------- 40-year career
global.FL_NBA.start();
drain();
for (let age = 15; age <= 54; age++) {
  global.state.age = age;
  try {
    global.FL_NBA.tick();
  } catch (e) {
    errors.push("tick " + age + ": " + String((e && e.stack) || e).slice(0, 300));
  }
  drain();
}
const st = global.FL_NBA.state();
ok(errors.length === 0, "no exceptions in 40 years: " + errors.slice(0, 2).join(" | "));
ok(st.seasons && st.seasons.length > 0, "career has seasons: " + (st.seasons ? st.seasons.length : 0));
ok(st.rivals && st.rivals.rookie && st.rivals.rookie.name && st.rivals.mentor && st.rivals.mentor.name, "rookie rival and mentor generated");
ok(["scorer", "playmaker", "defender", "3&D", "allround"].includes(st.style), "playing style set: " + st.style);
ok(st.agent && st.agent.name && st.agent.skill >= 1 && st.agent.skill <= 99 && st.agent.fee >= 0.03 && st.agent.fee <= 0.1, "agent generated with skill/fee");
ok(Array.isArray(st.highlights), "highlights array exists");
ok(st.contract == null || typeof st.contract.sal === "number", "contract stays valid");

// screens render without throwing
try { global.FL_NBA.highlights(); } catch (e) { errors.push("highlights screen: " + e); }
try { global.FL_NBA.records(); } catch (e) { errors.push("records screen: " + e); }
ok(/Your career/.test(global.sList.innerHTML) || /Historical benchmarks/.test(global.sList.innerHTML), "records screen renders");
ok(errors.length === 0, "screens render without exceptions");

// ---------------------------------------------------------------- old save without the new fields
global.state.nba = {
  active: true, retired: false, pos: "SG", stage: "pro", sk: { shoot: 72, finish: 70, play: 68, def: 66, reb: 60, ath: 71 },
  seasons: [], awards: [], champs: 0, allstar: 0, trust: 55, fame: 30, hype: 0, inj: null, trainLeft: 4, intLeft: 2,
  last: 30, yrsPro: 6, contract: { yrs: 2, sal: 9000000, kind: "Veteran deal" }, team: "ATL", endorse: null, legacy: null, past: [], pot: 84, fit: 70, pickNo: 12,
};
global.state.age = 31;
global.state.job = { nba: true };
queue = [];
try { global.FL_NBA.tick(); } catch (e) { errors.push("old save tick: " + String((e && e.stack) || e).slice(0, 300)); }
drain();
const old = global.FL_NBA.state();
ok(errors.length === 0, "old save loads without exceptions: " + errors.slice(0, 2).join(" | "));
ok(Array.isArray(old.highlights), "old save gets highlights[]");
ok(old.agent && old.agent.name, "old save gets an agent");
ok(["scorer", "playmaker", "defender", "3&D", "allround"].includes(old.style), "old save gets a style");
ok(old.rivals && old.rivals.rookie && old.rivals.mentor, "old save gets rivals");

console.log(fails ? fails + " FALLAS" : "TODO OK");
process.exit(fails ? 1 : 0);
