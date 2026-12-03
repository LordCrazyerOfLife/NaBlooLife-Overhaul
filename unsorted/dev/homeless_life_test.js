// homeless_life_test.js (vm, sin jsdom) - homeless-life.js: survival activities while homeless
// Run from unsorted/:  node dev/homeless_life_test.js | grep -i "FAIL\|TODO\|FALLAS"
const path = require("path"),
  vm = require("vm"),
  fs = require("fs");
let fails = 0;
const ok = (c, m) => {
  if (!c) {
    fails++;
    console.log("FAIL " + m);
  }
};
const messages = [],
  notices = [],
  busted = [],
  inserted = [],
  ageHandlers = [];
let mischief = 0,
  renders = 0;
const w = { console, Math, JSON, Object, Array, String, Number, Boolean, Date, isNaN };
w.window = w;
w.global = w;
w.CHEV = '<div class="dots"><i></i><i></i><i></i></div>';
w.DOTS = w.CHEV;
w.clamp = (v) => Math.max(0, Math.min(100, v));
w.rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
w.pickR = (a) => a[Math.floor(Math.random() * a.length)];
w.chance = (p) => Math.random() < p;
w.usd = (n) => "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
w.localPrice = (n) => n;
w.say = (m) => messages.push(m);
w.notice = (t, b) => notices.push([t, b]);
w.renderStats = () => renders++;
w.play = () => {};
w.jCard = () => {};
w.busted = (c) => busted.push(c);
w.mischief = () => mischief++;
w.setTimeout = (fn) => {
  try {
    fn();
  } catch {}
  return 0;
};
w.openActivities = function () {
  return "orig";
};
const els = {};
w.document = {
  getElementById: (id) => {
    if (id === "ageBtn") {
      if (!els.ageBtn) els.ageBtn = { addEventListener: (ev, fn) => ageHandlers.push(fn) };
      return els.ageBtn;
    }
    return els[id] || null;
  },
  querySelector: () => null,
  querySelectorAll: () => [],
};
const allSec = { textContent: "All", insertAdjacentHTML: (pos, html) => inserted.push([pos, html]) };
w.sList = {
  querySelectorAll: (sel) => (sel === ".sec" ? [allSec] : []),
  insertAdjacentHTML: (pos, html) => inserted.push([pos, html]),
  set innerHTML(v) {
    inserted.push(["innerHTML", v]);
  },
};
w.state = {
  age: 30,
  money: 50,
  stats: { Happiness: 60, Health: 70, Smarts: 50, Looks: 50, Strength: 60 },
  homeless: { since: 25 },
  prison: null,
  homelessActs: 0,
  homelessActsYear: 30,
};
vm.createContext(w);
vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", "homeless-life.js"), "utf8"), w, {
  filename: "homeless-life.js",
});
const H = w.HOMELESS;
ok(!!H, "script loaded and exposes HOMELESS");
ok(Object.keys(H.SCAV || {}).length === 4, "scavenge has 4 areas");
ok(Object.keys(H.BEG || {}).length === 4, "beg has 4 places");
ok(Object.keys(H.STEAL || {}).length === 4, "steal has 4 stores");
ok(Object.keys(H.CHAOS || {}).length === 4, "chaos has 4 actions");

// visibility
ok(H.rowsHtml().includes("Survival"), "Survival section visible while homeless");
w.state.prison = { until: 99 };
ok(H.rowsHtml() === "", "hidden while in prison");
w.state.prison = null;
w.state.homeless = null;
ok(H.rowsHtml() === "", "hidden when not homeless");

// no activity runs when not homeless
const snap = JSON.stringify({ money: w.state.money, stats: w.state.stats, acts: w.state.homelessActs });
["scavenge", "beg", "steal", "fight", "chaos", "shelter"].forEach((k) => H[k]());
ok(
  JSON.stringify({ money: w.state.money, stats: w.state.stats, acts: w.state.homelessActs }) === snap,
  "nothing changes when not homeless",
);
w.state.homeless = { since: 25 };

// 200 runs per activity
let bad = 0;
const why = {};
const mark = (r) => {
  bad++;
  why[r] = (why[r] || 0) + 1;
};
for (const name of ["scavenge", "beg", "steal", "fight", "chaos", "shelter"]) {
  for (let i = 0; i < 200; i++) {
    w.state.money = 100;
    w.state.homelessActs = 0;
    w.state.homelessActsYear = w.state.age;
    w.state.stats = { Happiness: 60, Health: 70, Smarts: 50, Looks: 50, Strength: 60 };
    messages.length = 0;
    const r = H[name]();
    if (r !== true) mark("return " + name);
    if (!Number.isFinite(w.state.money) || w.state.money < 0) mark("money " + name);
    for (const s of ["Happiness", "Health", "Smarts", "Looks"]) {
      const v = w.state.stats[s];
      if (!Number.isFinite(v) || v < 0 || v > 100) mark("stat " + s + " " + name + "=" + v);
    }
    if ((Number(w.state.homelessActs) || 0) > 4) mark("acts " + name);
    if (!messages.length || !messages.every((m) => /^I\b/.test(m))) mark("say " + name + "=" + JSON.stringify(messages));
  }
}
ok(bad === 0, "200 runs per activity clean (" + bad + " bad " + JSON.stringify(why) + ")");
ok(mischief > 0, "mischief() called by crimes");
ok(busted.some((c) => c === "shoplifting") && busted.some((c) => c === "vandalism"), "busted() called with shoplifting and vandalism");
ok(renders > 0, "renderStats() called");

// annual cap
w.state.homelessActs = 0;
w.state.homelessActsYear = w.state.age;
w.state.money = 500;
for (let i = 0; i < 10; i++) H.scavenge();
ok(w.state.homelessActs === 4, "annual cap stops at 4 actions");
ok(H.left() === 0, "no actions left after the cap");
const capped = JSON.stringify({ money: w.state.money, stats: w.state.stats, acts: w.state.homelessActs });
H.scavenge();
H.beg();
H.steal();
H.fight();
H.chaos();
H.shelter();
ok(
  JSON.stringify({ money: w.state.money, stats: w.state.stats, acts: w.state.homelessActs }) === capped,
  "actions past the cap do nothing",
);

// age listener resets the yearly quota
ok(ageHandlers.length > 0, "ageBtn listener wired");
w.state.homelessActs = 4;
w.state.age = 31;
ageHandlers.forEach((fn) => fn());
ok(w.state.homelessActs === 0, "quota resets when age changes");

// menu wrapper
inserted.length = 0;
const ret = w.openActivities();
ok(ret === "orig", "wrapper preserves the original return value");
ok(inserted.some((x) => x[1].includes("Survival")), "Survival section inserted into Activities");
w.state.prison = {};
inserted.length = 0;
w.openActivities();
ok(!inserted.some((x) => x[1].includes("Survival")), "wrapper hides Survival in prison");

console.log(fails ? fails + " FALLAS" : "TODO OK");
process.exit(fails ? 1 : 0);
