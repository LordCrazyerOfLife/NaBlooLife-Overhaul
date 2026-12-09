// prison_plus_test.js - limits, good time, juvie->adult, parole, visits, outside life, release extras (Node, vm)
// Run from unsorted/:  node dev/prison_plus_test.js | grep -i "FAIL\|TODO\|FALLAS"
const path = require("path"), vm = require("vm"), fs = require("fs");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } };
const listeners = [];
const w = { console, Math, Date, JSON, Object, Array, String, Number, Set, Map, Promise, Error, isFinite, RegExp, parseInt };
w.window = w;
w.document = { getElementById: () => ({ addEventListener: (t, f) => listeners.push(f), style: {}, classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } } }), createElement: () => ({ getContext: () => ({}) }), querySelector: () => null, addEventListener() {} };
const said = [], notices = [];
Object.assign(w, {
  clamp: (v) => Math.max(0, Math.min(100, v)), rint: (a, b) => a + Math.floor(Math.random() * (b - a + 1)), any: (a) => a[Math.floor(Math.random() * a.length)], chance: () => true,
  say: (t) => said.push(t), notice: (t, b, cb) => { notices.push([t, b]); if (typeof cb === "function") cb(); }, renderStats() {}, renderAvatar() {}, updateDockTab() {}, jCard() {}, tagCard() {},
  yrs: (n) => n + " yr", whenClear: (f) => f(), phoneEl: { classList: { toggle() {}, contains: () => false } }, screen: { classList: { add() {}, remove() {} } },
  toYou: (s) => s, levelFor: () => 0, newSchool: () => null, infamyFromConviction() {}, syncProfile() {}, PRISON_WORDS: ["Rock"], sTitle: {}, sSub: { style: {} }, sBack: {}, sList: { innerHTML: "", querySelectorAll: () => [], scrollTop: 0 },
  BACK_ICON: "<", X_ICON: "x", DOTS: "", CHEV: "", sBar: () => "", usd: (n) => "$" + n, cur: () => "$", capFirst: (s) => s, hurt() {}, die() {}, localPrice: (n) => n, isOldEra: () => false,
  GANGS: [["a"]], INMATE_NICK: ["x"], INMATE_ADJ: ["y"], SEXUALITIES: ["s"], JUV_CRIMES: ["c"], uname: () => "Bob", ulast: () => "Doe", randomLook: () => ({}), LAW_FIRMS: ["f1", "f2", "f3"],
});
w.setTimeout = (f) => { try { f(); } catch {} return 0; }; w.Image = function () { this.addEventListener = () => {}; }; w.Audio = function () { this.play = () => Promise.resolve(); };
w.state = { age: 30, money: 0, stats: { Health: 50, Happiness: 50, Smarts: 50, Looks: 50 }, lovers: [{ first: "Ann", rel: 80 }], parents: [{ first: "Mom", role: "mother", rel: 70 }], family: [], social: {} };
vm.createContext(w);
vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", "..", "scripts", "core", "20-prison.js"), "utf8") + "\nthis.__t = { useDid, leftDid, prisonYearExtras, prisonIntake, releaseExtras, goToPrison, release, requestParole, prisonVisit, prisonRoutine, paroleEligible, bribeNeed, mk: () => state.prison };", w);
const T = w.__t;
const mkP = (o) => ({ crime: "burglary", years: 10, served: 0, name: "Rock Prison", sec: "Medium", juv: false, behavior: 50, respect: 10, gang: null, job: null, death: null, did: {}, ...o });
// limits: once a year, cry twice
{ const p = mkP(); ok(T.useDid(p, "x", 1) && !T.useDid(p, "x", 1), "once-a-year limit"); ok(T.useDid(p, "c", 2) && T.useDid(p, "c", 2) && !T.useDid(p, "c", 2), "two-a-year limit"); ok(T.leftDid(p, "x", 1) === 0, "left counter"); w.state.age++; ok(T.useDid(p, "x", 1), "limit resets next year"); w.state.age--; }
// old save style (number) still counts as used
{ const p = mkP({ did: { escape: 30 } }); ok(!T.useDid(p, "escape", 1), "old save number counts as used"); }
// repeat offender and intake
{ w.state.prisonYears = 8; const p = mkP(); T.goToPrison(p); ok(p.repeat >= 1 && p.years > 10 && p.behavior < 50, "repeat offender gets extra years and worse behavior"); w.state.prison = null; w.state.prisonYears = 0; w.state.felony = null; }
// good time cuts the sentence, capped at 15%
{ w.state.prisonYears = 0; const p = mkP({ behavior: 95, years: 20 }); T.goToPrison(p); for (let i = 0; i < 20; i++) { p.served++; T.prisonYearExtras(p); } ok(p.gtCut === 3 && p.years === 17, "good behavior cuts at most 15% (cut " + p.gtCut + ", years " + p.years + ")"); w.state.prison = null; }
// bad behavior adds time, capped at 25%
{ const p = mkP({ behavior: 10, years: 20 }); T.goToPrison(p); for (let i = 0; i < 30; i++) { p.served = 0; p.behavior = 10; T.prisonYearExtras(p); } ok(p.gtAdd <= 5 && p.years <= 25, "bad behavior adds at most 25%"); w.state.prison = null; }
// juvie turns adult at 18
{ w.state.age = 18; const p = mkP({ juv: true, years: 6, sec: "Minimum" }); T.goToPrison(p); p.served = 1; T.prisonYearExtras(p); ok(!p.juv && p.transferred && /Prison/.test(p.name), "juvie moves to adult prison at 18"); w.state.prison = null; }
// parole: eligibility, request, death row
{ w.state.age = 30; const p = mkP({ years: 10, served: 2, behavior: 60 }); T.goToPrison(p); ok(!T.paroleEligible(p), "not eligible before half"); p.served = 5; ok(T.paroleEligible(p), "eligible at half"); p.death = { age: 40 }; ok(!T.paroleEligible(p), "never on death row"); w.state.prison = null; }
// releasing on parole sets a term, and a clean juvenile release seals the record
{ w.state.felony = null; const p = mkP({ years: 10, served: 6 }); T.goToPrison(p); const x = T.releaseExtras(p, "Parole"); ok(w.state.paroleTerm && w.state.paroleTerm.until > w.state.age && /parole until/.test(x), "parole release sets a term"); w.state.paroleTerm = null; w.state.prison = null; }
{ w.state.felony = null; const p = mkP({ juv: true, years: 2, behavior: 80 }); T.goToPrison(p); const had = w.state.felony; const x = T.releaseExtras(p, "Released"); ok(had && w.state.felony === null && /sealed/.test(x), "good juvie release seals the record"); w.state.prison = null; }
// visits and outside life
{ w.state.age = 30; const p = mkP(); T.goToPrison(p); w.state.lovers[0].rel = 80; w.state.parents[0].rel = 70; const before = w.state.lovers[0].rel; T.prisonYearExtras(p); ok(w.state.lovers[0].rel < before, "relationships decay while inside"); T.prisonVisit(); ok(notices.some((n) => n[0] === "Visitors"), "visiting day happens"); T.prisonVisit(); ok(notices.filter((n) => /already had visiting/.test(n[1])).length === 1, "one visiting day a year"); w.state.prison = null; }
// routine does everything once
{ const p = mkP(); T.goToPrison(p); w.state.stats.Health = 40; const n0 = notices.length; T.prisonRoutine(); ok(notices.length === n0 + 1 && /Routine/.test(notices[notices.length - 1][0]), "routine runs"); T.prisonRoutine(); ok(/already did everything/.test(notices[notices.length - 1][1]), "routine only once a year"); w.state.prison = null; }
// bribe cost is capped
{ ok(T.bribeNeed({ sec: "Maximum", years: 99 }) <= 2e5 * 4, "bribe cost capped"); }
// check-in listener exists and finishing parole clears the term
{ w.state.paroleTerm = { until: 5 }; w.state.prison = null; listeners.forEach((f) => { try { f(); } catch {} }); ok(w.state.paroleTerm === null, "parole term ends"); }
console.log(fails ? fails + " FALLAS" : "prison_plus_test OK");
