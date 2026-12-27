// year_engine_test.js - Year Engine: one #ageBtn dispatcher, phase order, legacy listeners, scheduler, conflicts, autosave.
// Run from unsorted/:  node dev/year_engine_test.js | grep -i "FAIL\\|FALLAS"
const fs = require("fs");
const path = require("path");
const vm = require("vm");
let fails = 0;
const ok = (c, m) => {
  if (!c) fails++;
  console.log((c ? "  ok   " : "  FAIL ") + m);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ENGINE = path.resolve(__dirname, "..", "..", "scripts", "tools", "engine.js");
const SOURCE = fs.readFileSync(ENGINE, "utf8");

function makeEnv() {
  function ET() {
    this._l = new Map();
  }
  ET.prototype.addEventListener = function (type, fn /*, opts*/) {
    if (!this._l) this._l = new Map();
    if (!this._l.has(type)) this._l.set(type, []);
    const arr = this._l.get(type);
    if (!arr.some((x) => x.fn === fn)) arr.push({ fn });
  };
  ET.prototype.removeEventListener = function (type, fn) {
    const arr = (this._l && this._l.get(type)) || [];
    const i = arr.findIndex((x) => x.fn === fn);
    if (i >= 0) arr.splice(i, 1);
  };
  ET.prototype.dispatchEvent = function (ev) {
    const arr = ((this._l && this._l.get(ev.type)) || []).slice();
    for (const x of arr) x.fn.call(this, ev);
  };
  ET.prototype.click = function () {
    this.dispatchEvent({ type: "click", target: this });
  };
  const ageBtn = new ET();
  ageBtn.id = "ageBtn";
  let clock = 1000;
  const w = {
    console: { log() {}, warn() {}, error() {} },
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    performance: { now: () => (clock += 0.01) },
    EventTarget: ET,
    state: { age: 20, lifeId: "year-life", birthYear: 2000, money: 100, dead: false, stats: { Happiness: 80 } },
    document: {
      readyState: "complete",
      getElementById: (id) => (id === "ageBtn" ? ageBtn : null),
      addEventListener() {},
      querySelector() { return null; },
    },
    FL_AUTOSAVE: { on: () => true },
    dispatchEvent() {},
    addEventListener() {},
  };
  w.window = w;
  vm.createContext(w);
  vm.runInContext(SOURCE, w, { filename: "engine.js" });
  return { w, E: w.Engine, ageBtn, ET };
}

(async () => {
  const { w, E, ageBtn } = makeEnv();
  ok(!!E && !!E.Year, "Year Engine is exposed");

  // ---------------------------------------------------------------- one native listener + legacy capture
  const order = [];
  E.Year.on("advance", () => { order.push("advance:1"); w.state.age++; }, { name: "adv", priority: 10 });
  E.Year.on("advance", () => order.push("advance:2"), { priority: 1 });
  E.Year.on("world", () => order.push("world"));
  E.Year.on("player", () => order.push("player"));
  E.Year.on("collect", () => order.push("collect:explicit"), { name: "collect explicit" });
  E.Year.on("schedule", () => order.push("schedule:phase"));
  E.Year.on("results", () => order.push("results:explicit"));
  E.Year.offer({ id: "ev-a", title: "Promotion at work", category: "career", priority: 20, run: () => order.push("offer:run") });

  let lastEvent = null;
  for (let i = 0; i < 40; i++) ageBtn.addEventListener("click", () => order.push("legacy:dummy" + i));
  ageBtn.addEventListener("click", (ev) => { lastEvent = ev; order.push("legacy:1:age" + w.state.age); });
  ageBtn.addEventListener("click", () => order.push("legacy:2:age" + w.state.age));
  ok(ageBtn._l.get("click").length === 1, "40+ legacy listeners become one native click listener");
  ok(E.Year.legacy().length === 42, "legacy capture keeps every registered listener");

  ageBtn.click();
  const expected = [
    "advance:1",
    "advance:2",
    "world",
    "player",
    "collect:explicit",
    ...Array.from({ length: 40 }, (_, i) => "legacy:dummy" + i),
    "legacy:1:age21",
    "legacy:2:age21",
    "schedule:phase",
    "offer:run",
    "results:explicit",
  ];
  ok(order.join(",") === expected.join(","), "phases run in order: advance, world, player, collect (handlers then legacy), schedule, results");
  ok(w.state.age === 21, "advance phase updated the age");
  ok(lastEvent && lastEvent.type === "click" && lastEvent.target === ageBtn, "legacy listeners still receive the click event");
  ok(E.Year.stats().runs === 1 && E.Year.stats().errors === 0, "the year run is counted without errors");
  ok(!!E.Year.current() === false, "year context is cleared after the run");

  // ---------------------------------------------------------------- errors, once, removeEventListener
  order.length = 0;
  let onceCount = 0;
  let removedCount = 0;
  const onceFn = () => { onceCount++; order.push("once"); };
  const removedFn = () => { removedCount++; };
  ageBtn.addEventListener("click", () => { throw new Error("legacy boom"); });
  ageBtn.addEventListener("click", onceFn, { once: true });
  ageBtn.addEventListener("click", removedFn);
  ageBtn.addEventListener("click", () => order.push("after-error"));
  ageBtn.removeEventListener("click", removedFn);
  ageBtn.click();
  ageBtn.click();
  ok(onceCount === 1 && removedCount === 0, "legacy {once:true} and removeEventListener work");
  ok(order.includes("after-error") && order.filter((x) => x === "after-error").length === 2, "a failing legacy listener does not stop the rest");
  ok(E.Year.stats().errors >= 1 && E.Diagnostics.errors().some((e) => /legacy boom/.test(e.message)), "legacy errors are recorded in Diagnostics");

  // ---------------------------------------------------------------- scheduler: cooldown, priority, conflicts
  w.state.age = 10;
  const ran = [];
  const first = E.Year.run();
  ok(first && Array.isArray(first.scheduled) && first.scheduled.length === 0, "no offers means no scheduled events");
  const runAt = (age) => { w.state.age = age; return E.Year.run(); };
  const offerCd = () => E.Year.offer({ id: "cd", title: "A quiet hobby", category: "hobby", priority: 50, cooldown: 3, run: () => ran.push("cd") });
  offerCd();
  ok(runAt(10).scheduled.some((e) => e.id === "cd"), "an event plays on its first year");
  offerCd();
  ok(!runAt(10).scheduled.some((e) => e.id === "cd"), "cooldown blocks the same event in the same year");
  offerCd();
  ok(!runAt(11).scheduled.some((e) => e.id === "cd"), "cooldown blocks the same event next year");
  offerCd();
  ok(!runAt(12).scheduled.some((e) => e.id === "cd"), "cooldown still blocks it in the second year");
  offerCd();
  ok(runAt(13).scheduled.some((e) => e.id === "cd"), "the event returns when the cooldown ends");
  ok(ran.length === 2, "scheduled events run exactly when picked");

  w.state.age = 20;
  E.Year.resetClaims();
  E.Year.offer({ id: "legal", title: "Arrested by the police", priority: 100, weight: 1, run: () => ran.push("legal") });
  E.Year.offer({ id: "career", title: "Promotion at work", priority: 1, weight: 1, run: () => ran.push("career") });
  const conflictRun = E.Year.run();
  ok(conflictRun.scheduled.length === 1 && conflictRun.scheduled[0].id === "legal", "priority picks the legal event first and the incompatible career event is not scheduled");
  ok(E.Year.categoryOf("Arrested by the police") === "legal" && E.Year.categoryOf("Promotion at work") === "career", "event category is inferred from the text");
  ok(E.Year.blocks("Promotion at work") === true && E.Year.blocks("A wild party") === true, "claimed categories block conflicting events");
  ok(E.Year.blocks("A quiet hobby") === false, "unrelated categories are not blocked");
  ok(E.Year.claimText("Promotion at work", { essential: true, title: "Promotion at work" }) === true, "an essential event bypasses the conflict check");

  w.state.age = 21;
  E.Year.resetClaims();
  E.Year.offer({ id: "legal2", title: "Jail sentence", category: "legal", priority: 100, run: () => ran.push("legal2") });
  E.Year.offer({ id: "career2", title: "A job offer", category: "career", priority: 1, essential: true, run: () => ran.push("career2") });
  const essentialRun = E.Year.run();
  ok(essentialRun.scheduled.length === 2 && essentialRun.scheduled.some((e) => e.id === "career2"), "essential events are still scheduled beside conflicting categories");
  ok(E.Year.offer({ id: "bad" }) === false, "offer() rejects an event without run()");

  // ---------------------------------------------------------------- autosave in the results phase
  let saved = 0;
  E.Storage.setSave(() => { saved++; return Promise.resolve(true); });
  E.Year.autoSave = true;
  E.Year.autoSaveDelay = 15;
  w.state.age = 30;
  E.Year.run({ legacy: false });
  await wait(70);
  ok(saved === 1, "the results phase schedules a save when a save handler is registered");
  E.Year.autoSave = false;

  // budget integration is available through FL_EVBUDGET when the event budget script loaded
  ok(E.Year.claim && E.Year.blocks && E.Year.categoryOf && E.Year.offer && E.Year.run, "public scheduler API is present");
  ok(/year: runs 7/.test(E.Diagnostics.report()) || /year: runs/.test(E.Diagnostics.report()), "Diagnostics reports the year runs");

  console.log(fails ? `\nFALLAS: ${fails}` : "\nyear engine OK");
  process.exit(fails ? 1 : 0);
})();
