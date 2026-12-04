// NBA events: runs each x- event with every choice, both outcomes.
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

global.FL_NBA.start();
drain();
const st = global.FL_NBA.state();
const ids = require("fs").readFileSync(path.join(root, "..", "mod", "content-packs", "nba.js"), "utf8").match(/id: "x-[a-z-]+"/g).map((s) => s.slice(5, -1));
ok(ids.length === 20, "20 x- events, got " + ids.length);
let ran = 0;
for (const id of ids) {
  for (const stage of ["hs", "college", "pro"]) {
    st.stage = stage;
    for (let ci = 0; ci < 3; ci++) for (const r of [0.01, 0.99]) {
      const rnd = Math.random; Math.random = () => r;
      queue = []; notices = [];
      try { global.FL_NBA.eventNow(id); } catch (e) { errors.push(id + ": " + String(e.stack || e).slice(0, 200)); }
      const c = queue.shift();
      if (c && c.choices && c.choices[ci]) {
        try { c.choices[ci][1](); ran++; } catch (e) { errors.push(id + " choice " + ci + ": " + String(e.stack || e).slice(0, 200)); }
      }
      drain();
      Math.random = rnd;
    }
  }
}
ok(ran > 100, "events actually ran: " + ran);
errors.forEach((e) => { fails++; console.log("FAIL " + e); });
console.log(fails ? "FALLAS " + fails : "OK events " + ran);
process.exit(fails ? 1 : 0);
