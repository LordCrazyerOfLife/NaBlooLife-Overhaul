// career_life_test.js - reviews, raises, inflation, PIP, training, remote by era, layoffs, headhunters, promotions
// Run from unsorted/:  node dev/career_life_test.js | grep -i "FAIL\|FALLAS"
const path = require("path"), vm = require("vm"), fs = require("fs");
let fails = 0;
const RND = Math.random;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } else console.log("ok " + m); };
const cards = [], logs = [], popups = [];
let fired = 0, promoted = 0;
const ageL = [];
const w = {
  console: { log() {}, warn: (...a) => console.log("WARN", ...a), error() {} }, Math, Date, JSON, Object, Array, String, Number, Set, Map, Error, RegExp,
  localStorage: { getItem: () => null, setItem() {} },
  setTimeout: (f) => { f(); return 1; },
  document: { getElementById: (id) => (id === "ageBtn" ? { addEventListener: (t, f) => ageL.push(f) } : null) },
};
w.window = w;
vm.createContext(w);
vm.runInContext(`
  var state = { age: 30, birthYear: 1990, money: 1000, stats: { Health: 80, Happiness: 70, Smarts: 70 }, era: "modern" };
  var inflRate = 1.03;
  function inflFx() { return Math.pow(inflRate, state.birthYear + state.age - 2026); }
  function isOldEra() { return state.era === "1800s"; }
  function isMil() { return false; }
  function person() { return { first: "Dana", full: "Dana Cole", g: "f", age: 50 }; }
  function say(t) { __logs.push(t); }
  function usd(n) { return "$" + Math.round(n); }
  function renderStats() {}
  function notice() {}
  function show() {}
  function queuePopup(f) { __pop.push(f); }
  function jCard(o) { __cards.push(o); }
  function fireFromJob() { __f(); state.job = null; }
  function firedForPerformance() { fireFromJob(); }
  function whenClear(f) { f(); }
  function nextRank() { return state.job && state.job.ladder[state.job.rank + 1]; }
  function promote() { __p(); const j = state.job; j.rank++; j.t = j.ladder[j.rank].t; j.pay = Math.round(j.pay * 1.2); j.yrs = 0; }
  function openJobScreen() {}
  function openMyJob() {}
`, w);
w.__logs = logs; w.__cards = cards; w.__pop = popups; w.__f = () => fired++; w.__p = () => promoted++;
vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", "career-life.js"), "utf8"), w);
const F = w.FL_CAREER, S = () => w.state;
ok(!!F && ageL.length === 1, "loaded and hooked Age up");
const newJob = (perf = 70) => (S().job = { t: "Accountant", emp: "Acme", c: "Corporate", pay: 60000, perf, yrs: 0, tenure: 0, rank: 0, hours: 40, ladder: [{ t: "Accountant" }, { t: "Sr. Accountant" }, { t: "Controller" }] });
const age = () => { S().age++; const j = S().job; if (j) { j.yrs++; j.tenure++; } ageL[0](); popups.splice(0).forEach((f) => f()); };

// 1. pay keeps up with inflation over a long stay
newJob(62); w.Math.random = () => 0.99; // no random promos/layoffs/offers
for (let i = 0; i < 20; i++) { S().job && (S().job.perf = 62); age(); }
const p20 = S().job.pay;
ok(p20 > 60000 * Math.pow(1.03, 18) && p20 < 60000 * Math.pow(1.045, 20), `20 years at meets-expectations: pay beat inflation (${p20})`);
ok(logs.some((l) => /Annual review/.test(l)), "annual review goes to the log");

// 2. performance plan then fired
newJob(20); fired = 0;
age(); S().job && (S().job.perf = 20); ok(fired === 0 && S().job.cl.pip === 1, "first bad review = performance plan");
S().job.perf = 20; age(); ok(fired === 1 && !S().job, "second bad review = fired");

// 3. raise card
newJob(90); S().job.tenure = 3; S().job.yrs = 3; F.ensure(S().job).boss.rel = 80; w.Math.random = () => 0.01;
F.act("raise"); const rc = cards.pop(); ok(rc && rc.choices.length === 4, "raise card has 4 asks");
const before = S().job.pay; rc.choices[1][1](); ok(S().job.pay > before, "a good employee gets the 7% raise");
F.act("raise"); ok(/already/i.test(cards.pop().lead), "only one raise ask per year");

// 4. training gated by era, costs money, raises reputation
S().money = 1e6; const rep0 = F.rep(S().job);
F.act("train"); const tc = cards.pop(); tc.choices[0][1]();
ok(F.rep(S().job) > rep0 && S().money < 1e6 && S().career.certs.length === 1, "a course costs money and adds reputation and a cert");
S().birthYear = 1950; S().age = 30; ok(!F.courses(S().job).some((c) => /Online|Project management/.test(c.n)), "no online certificate in 1980");
S().era = "1800s"; ok(F.courses(S().job).every((c) => /master|manuals/i.test(c.n)), "1800s only has old-trade learning"); S().era = "modern";

// 5. remote only for desk jobs and the right years
S().birthYear = 1960; S().age = 40; ok(!F.remoteOk(S().job), "no remote work in 2000");
S().birthYear = 1990; S().age = 32; ok(F.remoteOk(S().job), "desk job can go remote in 2022");
S().job.c = "Restaurant"; S().job.t = "Line Cook"; ok(!F.remoteOk(S().job), "a line cook can't work from home");

// 6. layoffs cluster in recessions
let lay08 = 0, layNorm = 0;
const R0 = w.Math.random; w.Math.random = RND;
for (let i = 0; i < 4000; i++) {
  newJob(60); S().job.tenure = 5; F.ensure(S().job);
  S().birthYear = 1979; S().age = 30; F._layoff(S().job, S().job.cl); popups.splice(0).forEach((f) => f()); if (!S().job) lay08++;
  newJob(60); S().job.tenure = 5; F.ensure(S().job);
  S().birthYear = 1980; S().age = 25; F._layoff(S().job, S().job.cl); popups.splice(0).forEach((f) => f()); if (!S().job) layNorm++;
}
ok(lay08 > layNorm * 3 && lay08 < 600, `2009 layoffs (${lay08}/4000) far above a normal year (${layNorm}/4000)`);
const lc = cards.filter((c) => c.title === "Laid Off").pop(); ok(lc && /Severance/.test(JSON.stringify(lc.rows)), "layoff card shows severance");

// 7. headhunter only with high reputation; taking it changes employer and pay
newJob(85); S().birthYear = 1990; S().age = 30; S().career.rep = { office: 20 };
let offers = 0; for (let i = 0; i < 500; i++) { F._headhunter(S().job, F.ensure(S().job)); offers += popups.length; popups.length = 0; }
ok(offers === 0, "no headhunter calls with a low reputation");
S().career.rep = {}; F.addRep(S().job, 80);
for (let i = 0; i < 200 && !popups.length; i++) F._headhunter(S().job, F.ensure(S().job));
ok(popups.length > 0, "high reputation brings offers"); popups.splice(0).forEach((f) => f());
const oc = cards.filter((c) => c.title === "Job Offer").pop(); const pay0 = S().job.pay; oc.choices[0][1]();
ok(S().job.emp !== "Acme" && S().job.pay > pay0, "taking the offer = new employer, more pay");

// 8. stress from long hours hurts, vacation helps
newJob(70); w.Math.random = () => 0.99; S().job.hours = 70; const s = F.ensure(S().job);
for (let i = 0; i < 4; i++) age();
ok(S().job.cl.stress >= 60, `70-hour weeks build stress (${S().job.cl.stress})`);
const st = S().job.cl.stress; F.act("time"); cards.pop().choices[0][1](); ok(S().job.cl.stress < st, "a week off lowers stress");

Math.random = RND;
console.log(fails ? `FALLAS: ${fails}` : "career_life OK");
