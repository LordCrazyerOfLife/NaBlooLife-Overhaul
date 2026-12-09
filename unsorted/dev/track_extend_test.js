// track_extend_test.js - Track extension: rounds, indoor, doping, coach, fame bridge, second act
// Run from unsorted/:  node dev/track_extend_test.js | grep -i "FAIL\|TODO\|FALLAS"
const path = require("path"), vm = require("vm"), fs = require("fs");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } };
const w = { console, Math, Date, JSON, Object, Array, String, Number, Set, Promise, isNaN, isFinite };
w.window = w; w.document = { getElementById: () => ({ addEventListener() {} }), body: null }; w.global = w;
vm.createContext(w);
const mk = (age, g) => ({ age, birthYear: 2026 - age, money: 100000, dead: false, job: null, name: "Test", gender: g || "m", country: "us", stats: { Health: 75, Smarts: 65, Happiness: 60 } });
w.state = mk(14);
w.cur = () => "$"; w.usd = (n) => "$" + Math.round(n).toLocaleString("en-US"); w.play = () => {}; w.say = () => {}; w.renderStats = () => {};
w.CHEV = ""; w.BACK_ICON = "<"; w.screen = { classList: { add() {}, remove() {}, contains() { return false; } } };
w.sTitle = { textContent: "" }; w.sSub = { style: {} }; w.sBack = { innerHTML: "", onclick: null };
w.sList = { innerHTML: "", scrollTop: 0, querySelectorAll: () => [], querySelector: () => null, insertAdjacentHTML() {} };
w.openSpecialCareers = () => {};
const cards = []; w.jCard = (o) => { cards.push(o); }; w.notice = (t, b, cb) => { if (typeof cb === "function") cb(); };
w.setTimeout = (f) => { try { f(); } catch (e) {} return 0; };
let rndPick = false;
const drain = (limit = 80000) => {
  let n = 0;
  while (cards.length && n++ < limit) {
    const c = cards.shift();
    try {
      if (c.choices && c.choices.length) {
        const okc = c.choices.filter((x) => !/^(Retire|Not now|Back|Cancel|Decline|Pass|Finish college|Stay)/.test(String(x[0])));
        const arr = okc.length ? okc : c.choices;
        (rndPick ? arr[Math.floor(Math.random() * arr.length)] : arr[0])[1]();
      } else if (typeof c.ok === "function") c.ok();
    } catch (e) { fails++; console.log("FAIL card " + c.title + ": " + e.message + " " + (e.stack || "").split("\n")[1]); }
  }
};
const load = (f) => vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", "..", "mod", "content-packs", f), "utf8"), w, { filename: f });
load("track-data.js"); load("track-events.js"); load("track-mini.js");
w.FL_TRACK_MINI.auto = true;
load("track.js");
const A = w.FL_TRACK.api, D = w.FL_TRACK_DATA, T = w.FL_TRACK;
w.socReach = (k, v) => Math.round(v / 50); w.notSocial = () => false; w.socEnded = () => false;
const fresh = (age, g, ev) => { w.state = mk(age, g); w.state.art = { fame: 0, fameOn: false }; w.state.social = { x: { subs: 0, banned: false } }; A.begin(ev || "100", g === "f" ? "w" : "m"); drain(); return T.state(); };
// data
ok(!!D.events.find((e) => e.id === "3000SC") && !!D.events.find((e) => e.id === "HAM") && !!D.events.find((e) => e.id === "60"), "new events exist");
ok(D.indMap["100"] === "60", "indoor map 100->60");
// pickable list hides indoor twins
w.state = mk(20); { const n = { g: "m", stage: "pro" }; ok(!D.events.filter((e) => A.availEv(n, e)).some((e) => e.id === "60"), "60m not pickable"); }
// fame bridge
{ const n = fresh(16); n.fame = 60; A.bridgeFame(n, 1); ok(w.state.art.fameOn && w.state.art.fame >= 60, "fame bridge sets art.fame"); ok(w.state.social.x.subs > 0, "bridge gives followers"); }
// events fix
{ const n = fresh(16, "m", "1600"); w.state.age = 19; n.stage = "college"; A.fixEvents(n); ok(n.main === "1500", "1600 becomes 1500 in college, got " + n.main); }
{ const n = fresh(16, "m", "XC"); n.stage = "pro"; w.state.age = 24; A.fixEvents(n); ok(n.main === "5000", "XC becomes 5000 as pro, got " + n.main); }
// indoor events
{ const n = fresh(16, "m", "100"); ok(A.indoorEvs(n).map((e) => e.id).join() === "60", "indoor twin of 100 is 60"); }
// relays
{ const n = fresh(19, "m", "800"); n.stage = "college"; ok(A.relayFor(n, "ncaa") && A.relayFor(n, "ncaa").id === "4x800", "800 runner gets 4x800 at NCAA"); ok(!A.relayFor(n, "wc"), "no 4x800 at worlds"); }
{ const n = fresh(25, "m", "400"); n.events = ["400"]; ok(A.mixedRelay(n) && A.mixedRelay(n).id === "4x400mx", "400 runner gets the mixed relay"); }
// doping: positive strips this year's medals, bans, and 3rd is for life
{ const n = fresh(25, "m", "100"); n.stage = "pro"; n.medals.oly.g = 1; n.medalLog.push({ y: w.state.birthYear + w.state.age, level: "oly", place: 1 }); n.ach.olyMedal = true; n.dope.using = true;
  A.dopePositive(n, "Test meet", () => {}); drain();
  ok(n.medals.oly.g === 0 && !n.ach.olyMedal, "medals stripped"); ok(n.ban && n.ban.until > 0 && n.dope.bans === 1 && !n.dope.using, "ban set"); n.dope.bans = 2; A.dopePositive(n, "Again", () => {}); drain(); ok(n.retired, "3rd offense = retired for life"); }
// banned season: no racing
{ const n = fresh(25, "m", "100"); n.stage = "pro"; n.contract = null; n.ban = { until: w.state.birthYear + w.state.age + 1, bans: 1 }; n.last = -1; const before = n.seasons.length; T.tick(); drain(); ok(n.seasons.length === before, "banned season has no meets"); }
// full careers: random bots through every stage, with all the new systems, must not throw or break
for (const [ev, g] of [["100", "m"], ["800", "f"], ["5000", "m"], ["110H", "f"], ["400", "m"], ["HAM", "m"], ["3000SC", "f"], ["XC", "m"], ["LJ", "f"], ["HM", "m"]]) {
  for (let run = 0; run < 6; run++) {
    rndPick = run % 2 === 1;
    w.state = mk(14 + (run % 3), g); w.state.art = { fame: 0, fameOn: false }; w.state.social = { x: { subs: 0 } };
    try { A.begin(ev, g === "f" ? "w" : "m"); drain(); } catch (e) { fails++; console.log("FAIL begin " + ev + ": " + e.message); }
    const n = T.state();
    for (let y = 0; y < 22 && !n.retired; y++) {
      w.state.age++; if (n.dope && n.stage !== "hs" && run % 3 === 0) n.dope.using = true;
      try { T.tick(); drain(); } catch (e) { fails++; console.log("FAIL season " + ev + " y" + y + ": " + e.message + " " + (e.stack || "").split("\n")[1]); break; }
      ["ovr"].forEach(() => { if (!Number.isFinite(T.ovr())) { fails++; console.log("FAIL ovr NaN " + ev); } });
      if (!Number.isFinite(n.fame)) { fails++; console.log("FAIL fame NaN " + ev); break; }
    }
  }
}
// second act
{ const n = fresh(40, "m", "100"); n.retired = true; n.active = false; w.state.job = null; n.fame = 70; n.medals.oly.g = 2; n.legacy = { score: 60, how: "retired", y: 2000, hofYear: 3000, voted: false };
  T.api.startPost("coach"); drain(); ok(w.state.job && w.state.job.trackPost && w.state.job.pay > 0, "coach job set"); w.state.age++; T.tick(); drain(); ok(w.state.job && w.state.job.trackPost, "post job survives a year"); }
// skip result screens: with the setting on, result cards go past and the text goes to the log
{ const count = (skip) => { w.localStorage = { getItem: (k) => (k === "fl_qol_skip" && skip ? "1" : null) }; let shown = 0, said = 0; const sayOld = w.say, jOld = w.jCard;
    w.say = () => { said++; }; w.jCard = (o) => { shown++; cards.push(o); };
    w.state = mk(15, "m"); w.state.art = { fame: 0, fameOn: false }; w.state.social = {}; rndPick = false; A.begin("100", "m"); drain();
    const n = T.state(); const base = shown; for (let y = 0; y < 3; y++) { w.state.age++; T.tick(); drain(); }
    w.say = sayOld; w.jCard = jOld; return { shown: shown - base, said }; };
  const off = count(false), on = count(true);
  ok(on.shown < off.shown, "skip result screens shows fewer cards (" + on.shown + " vs " + off.shown + ")");
  ok(on.said > off.said, "skipped cards go to the life log"); w.localStorage = undefined; }
console.log(fails ? fails + " FALLAS" : "track_extend_test OK");
