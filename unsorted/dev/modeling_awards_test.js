// Node smoke test for the modeling awards (premios modelaje).
// Run from unsorted/: node dev/modeling_awards_test.js
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..");

global.window = global;
global.state = { age: 22, money: 10000, stats: { Looks: 70, Happiness: 70 }, creative: { model: null } };
global.jCard = () => {};
global.queuePopup = (f) => f();
global.C = () => state.creative;
global.FL_CREATIVE = {
  C: () => state.creative,
  E: (x) => "e/" + x,
  rnd: Math.random,
  ri: (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
  pick: (a) => a[Math.floor(Math.random() * a.length)],
  clampN: (v, a, b) => Math.max(a, Math.min(b, v)),
  money: (n) => "$" + Math.round(n),
  price: (n) => Math.round(n),
  esc: (s) => String(s),
  fmt: (n) => String(n),
  row: () => "",
  piece: () => "",
  click: () => {},
  card: () => {},
  scene: () => {},
  acts: () => ({ left: 1, max: 3, use() {} }),
  apply: () => [],
  news: () => {},
  screenOpen: () => {},
  spendCash: () => true,
  reg: (id, d) => { global.__reg = [id, d]; },
  startCareer: () => {},
  levelOf: () => ({ i: 0 }),
  totalFol: () => 0,
  bridge: { syncFame() {} },
};
global.FL_CREATIVE_WORLD = {};

require(path.resolve(root, "..", "mod/content-packs/modeling.js"));

let fails = 0;
const ok = (c, m) => { console.log((c ? "OK   " : "FAIL ") + m); if (!c) fails++; };

const A = FL_MODELING && FL_MODELING.awards;
ok(typeof A === "function", "FL_MODELING.awards is exported");

state.creative.model = { name: "Test", type: "high fashion", portfolio: [], covers: 0, awards: [], born: 10 };
ok(A().length === 0, "no nominations with low fame");

state.creative.fame = 70;
state.creative.model.portfolio = [{ k: "camp" }];
const noms = A();
ok(noms.length > 0, "popular model gets nominations: " + noms.length);
ok(noms.every((n) => fs.existsSync(path.join(root, "modeling", "aw-" + String(n.s * 4 + n.c + 1).padStart(2, "0") + ".png"))), "every nomination maps to a cut image");
ok(noms.some((n) => n.cat === "Model of the Year"), "model of the year is offered at high fame");
ok(!noms.some((n) => n.cat === "New Face of the Year"), "new face is closed after 4 years");

state.creative.model.awards.push({ id: noms[0].id, cat: noms[0].cat, age: 22 });
ok(!A().some((n) => n.id === noms[0].id && n.cat === noms[0].cat), "won category is not offered again");

state.creative.model.type = "plus-size";
const ps = A().map((n) => n.id);
ok(ps.includes("heart"), "plus-size gets the Heart of Fashion Award");
ok(!ps.includes("cfda"), "plus-size does not get the CFDA Award");

console.log(fails ? "FALLAS " + fails : "TODO OK");
process.exit(fails ? 1 : 0);
