// event_budget_test.js - Age up shows at most 3-5 event cards per year; the rest go to the log (info) or are dropped (choices)
// Run from unsorted/:  node dev/event_budget_test.js | grep -i "FAIL\|FALLAS"
const path = require("path"), vm = require("vm"), fs = require("fs");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } else console.log("ok " + m); };

class CL {
  constructor() { this.s = new Set(); }
  add(...n) { n.forEach((x) => this.s.add(x)); }
  remove(...n) { n.forEach((x) => this.s.delete(x)); }
  contains(n) { return this.s.has(n); }
  toggle(n, f) { const on = f === undefined ? !this.s.has(n) : f; on ? this.s.add(n) : this.s.delete(n); return on; }
}
// a card = {title, tag, lead, buttons:n}
let card = null, clicks = 0;
const btnEl = (i) => ({ closest: () => null, click() { clicks++; } });
const ev = {
  classList: new CL(),
  querySelector(sel) {
    if (!card) return null;
    if (sel === "h4") return { textContent: card.title };
    if (sel.includes(".kind")) return { textContent: card.tag || "" };
    if (sel.includes(".lead")) return { textContent: card.lead || "" };
    return null;
  },
  querySelectorAll() { return card ? Array.from({ length: card.buttons }, (_, i) => btnEl(i)) : []; },
};
const evWrap = { id: "evWrap", classList: new CL() };
const logged = [];
const logEl = { scrollTop: 0, scrollHeight: 0, lastElementChild: { insertAdjacentHTML: (_, h) => logged.push(h) } };
const docL = [];
const timers = [];
const store = {};
const w = {
  console: { log() {}, warn() {}, error() {} }, Math, Date, JSON, Object, Array, String, Number, Set, Map, Error, RegExp,
  localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => (store[k] = String(v)) },
  setTimeout: (f) => { timers.push(f); return timers.length; },
};
w.window = w;
w.document = {
  getElementById: (id) => (id === "evWrap" ? evWrap : id === "ev" ? ev : id === "log" ? logEl : id === "pname" ? { textContent: "Test" } : null),
  addEventListener: (t, f) => docL.push([t, f]),
};
w.state = { age: 20, birthYear: 2000 };
w.jCard = function (o) { card = o.card; evWrap.classList.add("open"); };
let notices = 0;
w.notice = function () { notices++; };
function runPopupQueue() {}
w.runPopupQueue = runPopupQueue;
vm.createContext(w);
vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", "..", "scripts", "tools", "event-budget.js"), "utf8"), w);
const B = w.FL_EVBUDGET;
ok(!!B, "FL_EVBUDGET loaded");
const flush = () => { while (timers.length) timers.shift()(); };
const clickOn = (sel) => { const target = { closest: (s) => (s === sel ? {} : null) }; docL.forEach(([t, f]) => t === "click" && f({ target })); return target; };
const close = () => evWrap.classList.remove("open");

function ageUp(cards) {
  w.state.age++;
  const tgt = clickOn("#ageBtn");
  let shown = 0;
  for (const c of cards) {
    runPopupQueue.auto = true;
    w.jCard({ card: c });
    runPopupQueue.auto = false;
    if (evWrap.classList.contains("open")) { shown++; close(); }
  }
  flush();
  return shown;
}
const flavor = (n) => Array.from({ length: n }, (_, i) => ({ title: "Random thing " + i, tag: "Life", buttons: 2 }));
const info = (n) => Array.from({ length: n }, (_, i) => ({ title: "Season recap " + i, tag: "Sports", lead: "You ran fast.", buttons: 1 }));

let maxShown = 0, minShown = 99;
for (let y = 0; y < 40; y++) {
  const s = ageUp([...flavor(6), ...info(5)]);
  maxShown = Math.max(maxShown, s); minShown = Math.min(minShown, s);
}
ok(maxShown <= 5 && minShown >= 3, `11 cards per year -> shown between 3 and 5 (got ${minShown}-${maxShown})`);
ok(logged.length > 0 && /Season recap/.test(logged.join("")), "info cards over budget go to the log");
ok(clicks > 0, "info cards over budget still run their OK callback");

// essential multi-choice still shows over budget
clicks = 0;
const s2 = ageUp([...flavor(6), { title: "Scholarship Offer", tag: "College", buttons: 2 }]);
ok(evWrap.classList.contains("open") === false && s2 >= 4, "an essential offer shows even when the budget is spent");

// cards opened from a menu (user click outside the card) don't count and always show
w.state.age++;
clickOn("#ageBtn");
for (const c of flavor(5)) { runPopupQueue.auto = true; w.jCard({ card: c }); runPopupQueue.auto = false; close(); }
clickOn("#menu");
const before = B.budget().n;
w.jCard({ card: { title: "Gym", buttons: 1 } });
ok(evWrap.classList.contains("open") && B.budget().n === before, "a card from a menu is never capped");
close();

// pref off -> unlimited
store.fl_qol_evcap2 = "0";
ok(ageUp(flavor(10)) === 10, "Fewer event cards off -> every card shows");
delete store.fl_qol_evcap2;

// budget is stable per age (reload doesn't reroll)
w.state.flCardBudget = null; const m1 = B.budget().max; w.state.flCardBudget = null; ok(B.budget().max === m1, "budget per age is deterministic");

// notices count too and go to the log over budget
w.state.age++; clickOn("#ageBtn");
for (const c of flavor(5)) { runPopupQueue.auto = true; w.jCard({ card: c }); runPopupQueue.auto = false; close(); }
notices = 0; const lg = logged.length; let cbRan = 0;
runPopupQueue.auto = true; w.notice("Raise", "You got a <b>raise</b>!", () => cbRan++); runPopupQueue.auto = false; flush();
ok(notices === 0 && logged.length === lg + 1 && cbRan === 1, "a notice over budget goes to the log and still runs its callback");
runPopupQueue.auto = true; w.notice("Arrested", "The police arrested you."); runPopupQueue.auto = false;
ok(notices === 1, "an essential notice still shows over budget");
clickOn("#menu"); w.notice("Gym", "You worked out."); ok(notices === 2, "a notice from a menu always shows");

// priority system: low notes are logged even with budget room; high/critical cards show over budget
ok(!!w.FL_EVENTS && ["critical", "high", "normal", "low", "silent"].every((l) => w.FL_EVENTS.LEVELS.includes(l)), "FL_EVENTS exposes the 5 priority levels");
ok(w.FL_EVENTS.normalize({ level: "critical" }).rank > w.FL_EVENTS.normalize({ level: "high" }).rank && w.FL_EVENTS.normalize({ level: "normal" }).rank > w.FL_EVENTS.normalize({ level: "low" }).rank, "priority ranks are ordered");
w.state.age++; clickOn("#ageBtn");
const lg2 = logged.length; notices = 0;
runPopupQueue.auto = true; w.notice("Celebrity World", "A minor name change on the front page."); runPopupQueue.auto = false; flush();
ok(notices === 0 && logged.length === lg2 + 1, "low priority auto notice goes to the history log, not an event card");
for (const c of flavor(5)) { runPopupQueue.auto = true; w.jCard({ card: c }); runPopupQueue.auto = false; close(); }
clickOn("#ageBtn");
runPopupQueue.auto = true; w.jCard({ card: { title: "Breakup", tag: "Love", lead: "You broke up.", buttons: 2 } }); runPopupQueue.auto = false;
ok(evWrap.classList.contains("open"), "a major life event still shows over budget");
close();

console.log(fails ? `FALLAS: ${fails}` : "event_budget OK");
