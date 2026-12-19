// qol_guard_test.js - age-up profiler, stuck pack watch, orphan jobs, what-changed, nan-guard fame/social
// Run from unsorted/:  node dev/qol_guard_test.js | grep -i "FAIL\|TODO\|FALLAS"
const path = require("path"), vm = require("vm"), fs = require("fs");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } };
class ET { constructor() { this.l = {}; } addEventListener(t, f) { (this.l[t] = this.l[t] || []).push(f); } removeEventListener(t, f) { this.l[t] = (this.l[t] || []).filter((x) => x !== f); } fire(t) { (this.l[t] || []).slice().forEach((f) => { try { f(); } catch {} }); } }
const btn = new ET(); btn.id = "ageBtn";
const timers = [];
const w = { console, Math, Date, JSON, Object, Array, String, Number, Set, Map, WeakMap, Promise, Error, isFinite, performance: { now: () => Date.now() }, EventTarget: ET, localStorage: { getItem: () => null } };
w.window = w;
w.document = { readyState: "complete", head: { appendChild() {} }, body: { appendChild() {} }, getElementById: (id) => (id === "ageBtn" ? btn : null), querySelector: () => ({ textContent: "I got sick" }), addEventListener() {}, createElement: () => ({ style: {}, classList: { add() {}, remove() {} } }) };
w.setTimeout = (f, ms) => { timers.push([f, ms]); return timers.length; };
w.clearTimeout = () => {}; w.requestAnimationFrame = (f) => f();
w.state = { money: 1000, age: 10, stats: { Health: 60, Happiness: 50 }, art: { fame: 20, fameOn: true }, social: { x: { subs: 100, momentum: 1 } } };
w.renderStats = () => {};
vm.createContext(w);
vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", "..", "scripts", "tools", "qol-guard.js"), "utf8"), w);
const Q = w.FL_QOL;
ok(!!Q, "FL_QOL loaded");
// 1. age profiler wraps listeners and counts errors
let ran = 0;
btn.addEventListener("click", () => { ran++; });
btn.addEventListener("click", () => { throw new Error("boom"); });
btn.fire("click");
const a = Q.age();
ok(ran === 1, "good listener still runs");
ok(a.length === 2 && a[1].errors === 1 && /boom/.test(a[1].last), "profiler records the failing listener");
// 2. stuck pack watch
function boot() { w.setTimeout(boot, 80); }
let dropped = false;
for (let i = 0; i < 1600; i++) { if (w.setTimeout(boot, 80) === 0) { dropped = true; break; } }
ok(dropped && Q.stuck.length === 1, "a pack polling forever is dropped after a long wait");
// 3. orphan jobs
w.state.job = { t: "Track Pro", track: true }; w.state.track = { active: false };
Q.sweepJob(); ok(w.state.job === null && Q.orphans.length === 1, "phantom track job removed");
w.state.job = { t: "Coach", trackPost: true }; w.state.track = { retired: true, post: { kind: "coach" } };
Q.sweepJob(); ok(w.state.job && w.state.job.trackPost, "a real second-act job is kept");
w.state.job = { t: "NBA Player", nba: true }; w.state.nba = { active: true };
Q.sweepJob(); ok(w.state.job && w.state.job.nba, "an active nba job is kept");
// 4. what changed
Q.diff();
w.state.stats.Health = 55; w.state.money = 1500; w.state.social.x.subs = 150;
Q.diff();
const c = Q.changes();
ok(c.some((x) => x.k === "Health" && x.d === -5), "health change recorded");
ok(c.some((x) => x.k === "Money" && x.d === 500), "money change recorded");
ok(c.some((x) => x.k === "Followers" && x.d === 50), "follower change recorded");
ok(c.every((x) => x.why === "I got sick"), "reason is the closest log line");
// 5. renderStats coalescing keeps working
let calls = 0; w.renderStats = () => { calls++; };
ok(Q._hookRender() === true, "renderStats hooked");
w.renderStats(); w.renderStats(); w.renderStats();
ok(calls >= 1 && calls <= 3, "renderStats still runs, got " + calls);
// nan-guard: fame and social
const w2 = { console, Math, Date, JSON, Object, Array, String, Number, Set, Map, WeakMap, Promise, Error, isFinite, setInterval() { return 1; }, clearInterval() {} };
w2.window = w2; w2.state = { money: 10, age: 5, stats: { Health: 50 }, art: { fame: 30, fans: 5 }, social: { y: { subs: 200, momentum: 1 } } };
vm.createContext(w2);
vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", "..", "scripts", "tools", "nan-guard.js"), "utf8"), w2);
w2.state.art.fame = NaN; w2.state.social.y.subs = NaN; w2.state.social.y.momentum = undefined;
w2.FL_NANGUARD.sweep();
ok(w2.state.art.fame === 30, "NaN fame restored to the last good value, got " + w2.state.art.fame);
ok(w2.state.social.y.subs === 200, "NaN followers restored, got " + w2.state.social.y.subs);
ok(w2.state.social.y.momentum === 1, "undefined momentum restored");
// 4b. fx() exact amounts + reason from the nearest log line
w.state.stats = { Health: 50, Happiness: 50 }; w.state.money = 1000; w.state.art = { fame: 20, fameOn: true }; w.state.social = { x: { subs: 100, momentum: 1 } };
w.fx = function (e) { for (const k in e) { if (k === "money") w.state.money += e[k]; else w.state.stats[k] += e[k]; } return "ret"; };
Q.diff();
ok(Q._hookFx() === true && w.fx.__qol, "fx wrapped");
const n0 = Q.changes().length;
ok(w.fx({ Happiness: -4, money: -100 }) === "ret", "fx still returns what it returned");
const nc = Q.changes().slice(n0);
ok(nc.length === 2 && nc.every((x) => x.fx) && nc.find((x) => x.k === "Happiness").d === -4 && nc.find((x) => x.k === "Money").d === -100, "fx recorded with exact amounts");
// 4c. preferences + diagnostics (the what-changed toast was removed)
ok(Q.pref("changes") === null && Q.pref("skip") === false, "default prefs without the what-changed switch");
ok(Q.summary === undefined && typeof Q.toast === "function", "no age-up summary; generic toast still available");
const tBefore = timers.length;
btn.fire("click");
ok(timers.length === tBefore, "Age up no longer schedules the what-changed toast");
const dx = Q.diagnostics();
ok(/diagnostics/.test(dx) && /age listeners/.test(dx), "diagnostics text has the report");
console.log(fails ? fails + " FALLAS" : "qol_guard_test OK");
