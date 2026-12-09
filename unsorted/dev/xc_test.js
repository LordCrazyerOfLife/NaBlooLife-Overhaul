// xc_test.js (vm, sin jsdom) - Cross Country career pack
// Run from unsorted/:  node dev/xc_test.js | grep -i "FAIL\|TODO\|FALLAS"
const path = require("path"), vm = require("vm"), fs = require("fs");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } };
const w = { console, Math, Date, JSON, Object, Array, String, Number, Set, Promise, isNaN, isFinite };
w.window = w; w.document = { getElementById: () => ({ addEventListener() {} }), body: null }; w.global = w;
vm.createContext(w);
const mk = (age, g) => ({ age, birthYear: 2026 - age, money: 100000, dead: false, job: null, name: "T", gender: g || "m", country: "us", stats: { Health: 75, Smarts: 65, Happiness: 60, Discipline: 50 } });
w.usd = (n) => "$" + Math.round(n).toLocaleString("en-US"); w.play = () => {}; w.say = () => {}; w.renderStats = () => {};
w.CHEV = ""; w.BACK_ICON = "<"; w.screen = { classList: { add() {}, remove() {} } };
w.sTitle = { textContent: "" }; w.sSub = { style: {} }; w.sBack = { innerHTML: "", onclick: null };
w.sList = { innerHTML: "", scrollTop: 0, querySelectorAll: () => [], querySelector: () => null, insertAdjacentHTML() {} };
w.openSpecialCareers = () => {};
const cards = []; w.jCard = (o) => { cards.push(o); }; w.notice = (t, b, cb) => { if (typeof cb === "function") cb(); };
w.setTimeout = (f) => { try { f(); } catch (e) {} return 0; };
let mode = "first";
const drain = (limit = 5000) => {
  let n = 0;
  while (cards.length && n++ < limit) {
    const c = cards.shift();
    try {
      if (c.choices && c.choices.length) {
        const okc = c.choices.filter((x) => !/^(Retire|Not now|Back|Cancel|Hang up|Skip college|Decline|Pass)/.test(String(x[0])));
        const arr = okc.length ? okc : c.choices;
        (mode === "rand" ? arr[Math.floor(Math.random() * arr.length)] : arr[0])[1]();
      } else if (typeof c.ok === "function") c.ok();
    } catch (e) { fails++; console.log("FAIL card " + c.title + ": " + e.message + " " + (e.stack || "").split("\n")[1]); }
  }
  if (n >= limit) { fails++; console.log("FAIL drain loop"); }
};
vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", "..", "mod", "content-packs", "xc.js"), "utf8"), w, { filename: "xc.js" });
// boot waits for DOM stubs; getElementById returns obj so boot already ran
ok(!!w.FL_XC, "FL_XC loaded");
const X = w.FL_XC, A = X.api;
ok(A.fmtT(1020) === "17:00", "fmtT");
ok(A.raceT(62, "5K", "m") > 960 && A.raceT(62, "5K", "m") < 1100, "5K at f62 ~17:30");
ok(A.rankFrom(100, "hs") === 1, "rank 1 at f100");
for (const g of ["m", "f"]) for (const m of ["first", "rand"]) for (let run = 0; run < (m === "rand" ? 25 : 2); run++) {
  mode = m; cards.length = 0;
  w.state = mk(14, g);
  X.start(); drain();
  let n = X.state();
  ok(n.active, "career active");
  for (let a = 15; a <= 45 && !n.retired; a++) {
    w.state.age = a; w.state.birthYear = 2026 - a;
    X.tick(); drain();
    if (n.stage === "hs") ok(a <= 17, "hs only to 17");
  }
  ok(Object.keys(n.pbs).length > 0, "has PBs");
  ok(n.races > 20, "raced enough: " + n.races);
  ok(Number.isFinite(X.fit(n)), "fit finite");
  if (run === 0) console.log(`INFO ${g}/${m}: stage ${n.stage} ${n.school || ""} races ${n.races} wins ${n.wins} medals ${JSON.stringify(n.medals)} AA ${n.allAm} worlds ${n.worlds} fit ${Math.round(X.fit(n))} 5K ${n.pbs["5K"] ? A.fmtT(n.pbs["5K"].t) : "-"} retired ${n.retired}`);
}
X.open();
console.log(fails ? "FALLAS " + fails : "OK xc");
