// offroad_test.js (vm, sin jsdom) - Off-Road pack: catalogo, escenarios y efectos
// Run from unsorted/:  node dev/offroad_test.js | grep -i "FAIL\|TODO\|FALLAS"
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

const w = { console, Math, JSON, Object, Array, String, Number, Boolean, Date, isNaN, Map, Set };
w.window = w;
w.setTimeout = () => 0;
w.state = { age: 20, money: 50000, stats: { Happiness: 50, Health: 50, Smarts: 50, Looks: 50 }, offroadGarage: [] };
w.usd = (n) => "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
w.localPrice = (n) => n;
w.notice = () => {};
w.jCard = () => {};
w.play = () => {};
w.say = () => {};
w.renderStats = () => {};
w.chaChing = () => {};
w.CHEV = "";
w.DOTS = "";
w.BACK_ICON = "";
w.sList = { innerHTML: "", querySelector: () => null, querySelectorAll: () => [], insertAdjacentHTML: () => {} };
w.sTitle = { textContent: "ACTIVITIES" };
w.sBack = { innerHTML: "", onclick: null };
w.screen = { classList: { add() {}, remove() {}, contains: () => false } };
w.document = { getElementById: () => null, querySelectorAll: () => [], querySelector: () => null };
w.openActivities = function () {};

const ctx = vm.createContext(w);
const read = (f) => fs.readFileSync(path.join(__dirname, "..", "..", "mod", "content-packs", f), "utf8");
vm.runInContext(read("offroad-data.js"), ctx, { filename: "offroad-data.js" });
vm.runInContext(read("offroad.js"), ctx, { filename: "offroad.js" });

const D = ctx.FL_OFFROAD_DATA,
  F = ctx.FL_OFFROAD;
ok(D && F, "data and pack exposed");
if (!D || !F) {
  console.log("FALLAS " + fails);
  process.exit(1);
}

// ---------------------------------------------------------------- catalog
const V = D.VEHICLES;
ok(Array.isArray(V) && V.length === 37, "catalog has 37 vehicles (got " + (V && V.length) + ")");
const ids = new Set();
let cheapest = Infinity;
for (const v of V) {
  ok(!ids.has(v.id), "unique id " + v.id);
  ids.add(v.id);
  ok(!!v.name && !!v.tag && !!v.desc, "name/tag/desc on " + v.id);
  ok(Number(v.price) >= 600, "price floor 600 on " + v.id + " (" + v.price + ")");
  ok(Number(v.price) <= 60000, "price cap 60000 on " + v.id);
  ok(Number(v.seats) >= 1, "seats on " + v.id);
  ok(/mph/.test(v.speed || ""), "speed on " + v.id);
  ok(fs.existsSync(path.join(__dirname, "..", v.img)), "art exists for " + v.id + " (" + v.img + ")");
  cheapest = Math.min(cheapest, v.price);
}
ok(cheapest === 600, "the store starts at $600 like BitLife (got " + cheapest + ")");

// ---------------------------------------------------------------- scenarios
const S = D.SCENARIOS;
ok(Array.isArray(S) && S.length >= 20, "at least 20 trail scenarios (got " + (S && S.length) + ")");
const sids = new Set();
const allowed = { H: 1, He: 1, Sm: 1, L: 1, $: 1, dmg: 1 };
for (const s of S) {
  ok(!sids.has(s.id), "unique scenario id " + s.id);
  sids.add(s.id);
  ok(!!s.title && !!s.lead, "title/lead on " + s.id);
  ok(fs.existsSync(path.join(__dirname, "..", s.icon)), "icon exists for " + s.id + " (" + s.icon + ")");
  ok(Array.isArray(s.choices) && s.choices.length >= 2, "2+ choices on " + s.id);
  for (const c of s.choices || []) {
    ok(typeof c[0] === "string" && c[0].length > 2, "choice label on " + s.id);
    ok(typeof c[2] === "string" && c[2].length > 10, "choice result on " + s.id + " / " + c[0]);
    ok(c[1] && typeof c[1] === "object", "choice effects on " + s.id + " / " + c[0]);
    for (const k in c[1] || {}) ok(allowed[k], "known effect key " + k + " on " + s.id);
    ok(Math.abs(Number((c[1] || {}).$) || 0) <= 2000, "money swing is modest on " + s.id);
    ok(Number((c[1] || {}).dmg) || 0 <= 30, "damage <= 30 on " + s.id);

    // apply to a throwaway life: stats stay in range, money stays a real number (puede quedar en deuda), condition never negative
    const fake = { money: 500, stats: { Happiness: 50, Health: 50, Smarts: 50, Looks: 50 } };
    const veh = { cond: 100 };
    F.applyEffects(veh, c[1], fake);
    for (const st in fake.stats) ok(fake.stats[st] >= 0 && fake.stats[st] <= 100, "stat in range after " + s.id + " / " + c[0]);
    ok(Number.isFinite(fake.money), "money is a real number after " + s.id + " / " + c[0]);
    ok(veh.cond >= 0 && veh.cond <= 100, "condition in range after " + s.id + " / " + c[0]);
  }
}

// ---------------------------------------------------------------- repairs
const car = { price: 20000, cond: 100 };
ok(F.repairCost(car) >= 60, "repair has a minimum cost");
car.cond = 10;
ok(F.repairCost(car) > F.repairCost({ price: 20000, cond: 90 }), "a wrecked vehicle costs more to repair");
ok(F.value({ price: 20000, cond: 100 }) > F.value({ price: 20000, cond: 40 }), "value follows condition");

// ---------------------------------------------------------------- screens build without throwing
let threw = "";
try {
  F.open();
  ok(w.sTitle.textContent === "OFF-ROAD", "activity screen opens");
  F.store();
  ok(w.sTitle.textContent === "OFF-ROAD MOTORS", "the store opens");
} catch (e) {
  threw = String(e && e.message);
}
ok(!threw, "screens render without throwing" + (threw ? " (" + threw + ")" : ""));

console.log(fails ? "FALLAS " + fails : "TODO OK");
process.exit(fails ? 1 : 0);
