// island_estate_test.js (vm, sin jsdom) - Island Estate: catalogo de mejoras, costes, ingresos y huespedes
// Run from unsorted/:  node dev/island_estate_test.js | grep -i "FAIL\|TODO\|FALLAS"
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
w.state = { age: 30, money: 100000000, stats: { Happiness: 50, Health: 50 }, eliteVehicles: [], islandHome: null };
w.usd = (n) => "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
w.notice = () => {};
w.jCard = () => {};
w.play = () => {};
w.say = () => {};
w.fx = () => {};
w.renderStats = () => {};
w.CHEV = "";
w.DOTS = "";
w.BACK_ICON = "";
w.sList = { innerHTML: "", querySelector: () => null, querySelectorAll: () => [], insertAdjacentHTML: () => {} };
w.sTitle = { textContent: "ASSETS" };
w.sBack = { innerHTML: "", onclick: null };
w.screen = { classList: { add() {}, remove() {}, contains: () => false } };
w.document = { getElementById: () => null, querySelectorAll: () => [], querySelector: () => null };
w.openAssets = function () {};

const ctx = vm.createContext(w);
vm.runInContext(
  fs.readFileSync(path.join(__dirname, "..", "..", "mod", "content-packs", "island-estate.js"), "utf8"),
  ctx,
  { filename: "island-estate.js" },
);
const E = ctx.FL_ISLAND_ESTATE;
ok(E && Array.isArray(E.IMPROVEMENTS), "pack exposed with improvements");
if (!E) {
  console.log("FALLAS " + fails);
  process.exit(1);
}

// ---------------------------------------------------------------- improvements
const I = E.IMPROVEMENTS;
ok(I.length === 18, "18 improvements (got " + I.length + ")");
const ids = new Set();
const asked = ["dome", "lighthouse", "nightclub", "park", "sauna", "lake"];
for (const imp of I) {
  ok(!ids.has(imp.id), "unique id " + imp.id);
  ids.add(imp.id);
  ok(!!imp.name && !!imp.desc && Number(imp.cost) > 0, "name/desc/cost on " + imp.id);
  ok(fs.existsSync(path.join(__dirname, "..", imp.icon)), "icon exists for " + imp.id + " (" + imp.icon + ")");
  ok(!Number(imp.income) || imp.income > 0, "income is positive on " + imp.id);
}
for (const a of asked) ok(ids.has(a), "the pack offers " + a);

// ---------------------------------------------------------------- costs scale with the island
const small = { price: 5000000, cap: 10, estate: {} },
  huge = { price: 1500000000, cap: 60, estate: {} };
const dome = I.find((i) => i.id === "dome");
ok(E.costOf(small, dome) < E.costOf(huge, dome), "a big island costs more to develop");
ok(E.costOf(small, dome) >= dome.cost * 0.5, "small island never goes below half the base cost");
ok(E.costOf(huge, dome) <= dome.cost * 4, "big island is capped at 4x the base cost");
ok(E.costOf(small, dome) % 1000 === 0, "costs are rounded to the thousand");

// ---------------------------------------------------------------- guests and yearly money
const withStuff = { price: 50000000, cap: 20, estate: { nightclub: 1, vineyard: 1, park: 1 } };
ok(E.guestCap(small) === 10, "no improvements: guests equal the island capacity");
ok(E.guestCap(withStuff) === 20 + 18, "each improvement adds 6 guests");

const y = E.yearly(withStuff);
const club = I.find((i) => i.id === "nightclub"),
  wine = I.find((i) => i.id === "vineyard"),
  park = I.find((i) => i.id === "park");
ok(y.income === club.income + wine.income, "only commercial improvements pay income (got " + y.income + ")");
ok(y.upkeep === Math.round((club.cost + wine.cost + park.cost) * 0.02), "upkeep is 2% of every built improvement");
ok(y.happy === (club.happy || 0) + (wine.happy || 0) + (park.happy || 0), "happiness adds up from every built improvement");

// ---------------------------------------------------------------- screens build without throwing
ctx.FL_ELITE_LIFE = {
  CATALOG: { islands: [{ id: "test-isle", name: "Test Isle", img: "islands/island-01-modern-villa.png", price: 20000000, upkeep: 200000, speed: "40 acres", cap: 25, desc: "A test island." }] },
  buyIsland: () => "ok",
  price: () => 20000000,
};
const island = { id: "test-isle", kind: "islands", name: "Test Isle", img: "islands/island-01-modern-villa.png", price: 20000000, cap: 25, cond: 100, estate: {}, speed: "40 acres" };
w.state.eliteVehicles.push(island);
let threw = "";
try {
  E.open();
  ok(w.sTitle.textContent === "MY ISLAND", "estate screen opens for an owned island");
  E.broker();
  ok(w.sTitle.textContent === "PRIVATE ISLANDS", "broker screen opens");
  w.sTitle.textContent = "MY ISLAND";
  E.open();
} catch (e) {
  threw = String(e && e.message);
}
ok(!threw, "screens render without throwing" + (threw ? " (" + threw + ")" : ""));

console.log(fails ? "FALLAS " + fails : "TODO OK");
process.exit(fails ? 1 : 0);
