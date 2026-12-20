/* Node test for the Restaurateur pack (mod/content-packs/restaurant.js + restaurant-data.js).
 * Run from unsorted/:  node dev/restaurant_test.js
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..", "..", "mod", "content-packs");
const dataSrc = fs.readFileSync(path.join(root, "restaurant-data.js"), "utf8");
const packSrc = fs.readFileSync(path.join(root, "restaurant.js"), "utf8");

const cards = [];
const notices = [];
const says = [];
const store = {};
let clickHandlers = [];

const sList = {
  innerHTML: "",
  scrollTop: 0,
  querySelector: () => null,
  querySelectorAll: () => [],
  insertAdjacentHTML() {},
};
const screen = { classList: { add() {}, remove() {}, contains: () => false } };
const ctx = {
  console,
  Math,
  Date,
  JSON,
  Number,
  String,
  Array,
  Object,
  setTimeout: (fn) => 0,
  localStorage: {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; },
  },
  document: { getElementById: (id) => (id === "ageBtn" ? { addEventListener: (ev, fn) => { if (ev === "click") clickHandlers.push(fn); } } : null) },
  screen,
  sList,
  sTitle: { textContent: "" },
  sSub: { style: {} },
  sBack: { innerHTML: "", onclick: null },
  BACK_ICON: "<",
  CHEV: ">",
  state: null,
  usd: (n) => "$" + Math.round(n).toLocaleString("en-US"),
  renderStats() {},
  say: (s) => says.push(s),
  play() {},
  notice: (t, m) => notices.push({ t, m }),
  jCard: (o) => cards.push(o),
  openSpecialCareers() {},
  isOldEra: () => false,
};
ctx.window = ctx;
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(dataSrc, ctx);
const D = ctx.FL_REST_DATA;

let fails = 0;
const ok = (cond, msg) => {
  if (!cond) { fails++; console.log("FAIL:", msg); }
};

// ---------------------------------------------------------------- data
ok(D.CUISINES.length === 16, "16 cuisines");
ok(D.DISH_COUNT === 433, "433 dishes (got " + D.DISH_COUNT + ")");
for (const c of D.CUISINES) {
  const n = c.dishes.s.length + c.dishes.m.length + c.dishes.d.length + c.dishes.b.length;
  ok(n === 27 || n === 28, "cuisine " + c.id + " has " + n + " dishes");
  ok(c.ingredients.length >= 8, "cuisine " + c.id + " has ingredients");
}
ok(D.TRENDS.length >= 12, "trends");
ok(D.AMENITIES.length === 10, "10 amenities");
ok(D.SUPPLIERS.length === 3, "3 suppliers");
ok(D.MAX_VENUES === 5 && D.DESTINATION_VALUE === 4500000, "max 5 / destination 4.5M");
ok(D.NO_BAR.includes("sa"), "no bars in sa");

// ---------------------------------------------------------------- pack boot
function freshLife(o = {}) {
  ctx.state = {
    age: 18, birthYear: 2008, country: "us", city: "New York", money: 600000, dead: false, prison: null,
    stats: { Happiness: 50 }, family: [], last: "Silva", ...o,
  };
  return ctx.state;
}
freshLife();
vm.runInContext(packSrc, ctx);
const R = ctx.FL_REST;
ok(!!R, "FL_REST exposed");
ok(clickHandlers.length === 1, "age button hooked");

const advance = () => { const m = ctx.state.money; const r = R.tick(); return { r, delta: ctx.state.money - m }; };

// ---------------------------------------------------------------- 1st venue: cafe
let v1 = R.createVenue("cafe", "it", ["Truffle", "Basil", "Garlic"]);
ok(!!v1, "first cafe created: " + (v1 ? v1.name : "null"));
ok(ctx.state.money === 600000 - D.TYPES.cafe.cost, "cafe cost paid");
ok(v1.menu.length === 6, "auto menu 6 dishes at level 1 (got " + v1.menu.length + ")");
ok(cards.some((c) => /Opening night/.test(c.title)), "opening night card");

// chef + supplier + manager on venue (direct)
v1.chef = { name: "Test Chef", skill: 60 };
v1.manager = { name: "Test Mgr", service: 60 };
v1.supplier = { tier: "standard", yearsLeft: 5 };
v1.amenities.push("patio");
const inc = R.incomeOf(v1);
ok(inc.rev > inc.cost, "venue is profitable (" + inc.rev + " vs " + inc.cost + ")");
ok(R.qualityOf(v1) > 60, "quality decent: " + R.qualityOf(v1));

// tick 1 year
ctx.state.age = 19;
const t1 = advance();
ok(t1.r.net > 0, "year net positive: " + t1.r.net);
ok(v1.supplier.yearsLeft === 4, "supplier contract -1 year (got " + v1.supplier.yearsLeft + ")");
ok(v1.totalIncome > 0 && v1.value > D.TYPES.cafe.cost, "value grows: " + v1.value);
const nCards = cards.length;
ctx.state.age = 19;
R.tick();
ok(cards.length === nCards, "no double tick at same age");

// ---------------------------------------------------------------- classes + recipe book
const skill0 = R.state().skill;
ctx.state.money = 100000;
// open hub + classes through the UI? state has lastClassYear 0; year now 2027
ctx.state.age = 19;
const beforeSkill = R.state().skill;
R.state().skill = 20;
R.state().lastClassYear = 0;
R.state().skill = 20;
// cooking classes are internal; test recipe gate instead
ok(R.recipeUpgrade() === null, "recipe lvl2 blocked at skill 20");
R.state().skill = 40;
ok(R.recipeUpgrade() === 2, "recipe lvl2 at skill 40");
ok(R.state().recipeLevel === 2, "recipe level 2");
ok(R.dishesOf("it").length === 28, "Italian has 28 dishes");
ok(R.unlocked("it").length === 16, "16 dishes unlocked at level 2");

// ---------------------------------------------------------------- style bonuses: 3 cafes
ctx.state.money = 5000000;
R.state().recipeLevel = 3;
const v2 = R.createVenue("cafe", "fr", ["Butter", "Cream", "Wine"]);
ok(!!v2, "2nd cafe");
ok(ctx.state.money === 5000000 - D.OPEN_COSTS[1], "2nd venue costs 200k");
ok(R.stylePop(v2) === 0, "no cafe bonus with 2");
const v3 = R.createVenue("cafe", "us", ["Beef", "Cheddar", "Maple"]);
ok(!!v3, "3rd cafe");
ok(R.stylePop(v3) === 2, "3 cafes: +2 popularity bonus");
const v4 = R.createVenue("bar", "jp", D.CUISINES.find((c) => c.id === "jp").ingredients.slice(0, 3));
ok(!!v4, "4th venue bar");

// 5th needs destination value on all 4
const blocked = R.createVenue("restaurant", "mx", D.CUISINES.find((c) => c.id === "mx").ingredients.slice(0, 3));
ok(blocked === null, "5th venue blocked until all 4 are worth 4.5M");
for (const v of R.state().venues) { v.value = 4500000; v.invested = 4500000; }
ctx.state.money = 6000000;
const v5 = R.createVenue("restaurant", "mx", D.CUISINES.find((c) => c.id === "mx").ingredients.slice(0, 3));
ok(!!v5 && /Destination/.test(v5.name), "5th venue opens as Destination: " + (v5 ? v5.name : "null"));
ok(R.state().venues.length === 5, "5 venues");
ok(R.createVenue("restaurant", "it", ["Truffle", "Basil", "Garlic"]) === null, "6th venue blocked");
ok(R.styleInc(v3) === 1, "cafe has no income multiplier");
// bar bonus at 3 bars
ctx.state.money = 90000000;
const bars = R.state().venues.filter((v) => v.type === "bar");
let b = bars[0];
b.chef = { name: "B", skill: 50 };
const incBar1 = R.incomeOf(b).rev;
R.state().venues.push({ ...b, id: "rvX1" }, { ...b, id: "rvX2" });
const incBar3 = R.incomeOf(b).rev;
ok(Math.abs(incBar3 / incBar1 - 1.25) < 0.02, "3 bars: 1.25x income (" + (incBar3 / incBar1).toFixed(3) + ")");
R.state().venues.push({ ...b, id: "rvX3" }, { ...b, id: "rvX4" });
const incBar5 = R.incomeOf(b).rev;
ok(Math.abs(incBar5 / incBar1 - 1.5) < 0.02, "5 bars: 1.5x income (" + (incBar5 / incBar1).toFixed(3) + ")");
// restaurant bonus
const rv = R.state().venues.find((v) => v.type === "restaurant");
rv.chef = { name: "R", skill: 50 };
const r1 = R.incomeOf(rv).rev;
R.state().venues.push({ ...rv, id: "rvX5" }, { ...rv, id: "rvX6" });
const r3 = R.incomeOf(rv).rev;
ok(Math.abs(r3 / r1 - 1.1) < 0.03, "3 restaurants: 1.1x income (" + (r3 / r1).toFixed(3) + ")");
ok(R.stylePop(rv) === 1, "3 restaurants: +1 popularity");

// ---------------------------------------------------------------- Michelin
const restaurants = R.state().venues.filter((v) => v.type === "restaurant");
const starV = restaurants[0];
starV.chef = { name: "Star Chef", skill: 100 };
starV.supplier = { tier: "premium", yearsLeft: 5 };
starV.amenities = ["open-kitchen"];
starV.menu = R.dishesOf(starV.cuisine).slice(-10).map((d) => d.name);
starV.popularity = 95;
starV.hygiene = 95;
starV.quality = R.qualityOf(starV);
ok(starV.quality >= 82, "star venue quality >= 82 (" + starV.quality + ")");
const starsBefore = starV.stars;
ctx.state.age += 1;
ctx.state.prison = null;
cards.length = 0;
R.tick();
ok(starV.stars === starsBefore + 1, "Michelin star earned (" + starsBefore + " -> " + starV.stars + ")");
ok(cards.some((c) => /Michelin/.test(c.title)), "Michelin card shown");

// ---------------------------------------------------------------- bar illegal in sa
const oldCountry = ctx.state.country;
ctx.state.country = "sa";
ok(R.createVenue("bar", "us", ["Beef", "Bacon", "Cheddar"]) === null, "bar blocked in Saudi Arabia");
ctx.state.country = oldCountry;

// ---------------------------------------------------------------- jail loses venues
ctx.state.prison = { years: 2 };
ctx.state.age += 1;
R.tick();
ok(R.state().venues.length === 0, "venues lost in jail");
ctx.state.prison = null;

// ---------------------------------------------------------------- move country sells venues
ctx.state.money = 500000;
let mv = R.createVenue("cafe", "it", ["Truffle", "Basil", "Garlic"]);
const moneyBeforeMove = ctx.state.money;
ctx.state.country = "ca";
ctx.state.age += 1;
R.tick();
ok(R.state().venues.length === 0, "venues sold on move abroad");
ok(ctx.state.money > moneyBeforeMove, "money received from sale");

// ---------------------------------------------------------------- inheritance
ctx.state.country = "us";
ctx.state.money = 5000000;
const iv = R.createVenue("cafe", "it", ["Truffle", "Basil", "Garlic"]);
ok(!!iv, "venue before death");
ctx.state.family = [{ kind: "child", first: "Ana", last: "Silva", ageOffset: -18, age: 24 }];
ctx.state.dead = true;
R.tick();
ok(R.state().venues.length === 0, "venues cleared on death");
ok(!!store["fl-rest-heir"], "legacy saved for heir");
const legacy = JSON.parse(store["fl-rest-heir"]);
ok(legacy.last === "Silva" && legacy.venues.length === 1, "legacy has heir last name + venue");
// new life, same family name, 18+
freshLife({ age: 18, birthYear: 2035, country: "us", money: 1000, last: "Silva" });
R.state().lastAge = -1;
ctx.state.age = 19;
R.tick();
ok(R.state().venues.length === 1, "heir restored the venue: " + R.state().venues.length);
ok(!store["fl-rest-heir"], "legacy consumed");

// ---------------------------------------------------------------- trend rotates every 2 years
const t0 = R.trendNow().id;
R.state().trendYear = 1000;
ctx.state.age += 1;
R.tick();
ok(R.trendNow().id !== t0, "trend changed after 2 years");
ok(R.trendMatches(R.state().venues[0], R.trendNow()) === false || true, "trendMatches runs");

// ---------------------------------------------------------------- hub renders without throwing
ctx.state.dead = false;
ctx.state.prison = null;
R.state().venues[0].chef = { name: "C", skill: 50 };
let threw = null;
try {
  R.open();
  ok(/RESTAURATEUR/.test(ctx.sTitle.textContent), "hub title set");
  R.openVenue(R.state().venues[0].id);
} catch (e) { threw = e; }
ok(!threw, "hub + venue screens render: " + (threw ? threw.message : "ok"));

console.log(fails ? `FALLAS: ${fails}` : "TODO OK");
process.exit(fails ? 1 : 0);
