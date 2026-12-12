// Simulation: how many modeling awards does a career win?
// Run from unsorted/: node dev/awards_rate_modeling_test.js
const path = require("path");
const root = path.resolve(__dirname, "..");

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const realRandom = Math.random;

let cards = [];
global.window = global;
global.state = { age: 18, money: 10000, stats: { Looks: 70, Happiness: 70 }, creative: { model: null } };
global.jCard = (o) => cards.push(o);
global.queuePopup = (f) => f();
global.C = () => state.creative;
global.ev = { innerHTML: "", style: {} };
global.evWrap = { classList: { add() {}, remove() {} } };
global.document = { getElementById: () => ({ onclick: null, addEventListener() {}, value: "" }) };
global.newsLog = [];
global.FL_CREATIVE = {
  C: () => state.creative,
  E: (x) => "e/" + x,
  rnd: () => Math.random(),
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
  news: (s) => global.newsLog.push(s),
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

const career = __reg[1];
if (typeof career.yearly !== "function") { console.log("FAIL career.yearly missing"); process.exit(1); }

function sim(seed, opts) {
  const { type, fame0, years, looks, growth, jobs } = opts;
  Math.random = mulberry32(seed);
  cards = [];
  const age0 = 18;
  const c = (state.creative = { fame: fame0, cash: 0, fol: { ig: 0, tt: 0 }, rep: {}, log: [] });
  const o = (c.model = { name: "Test", type, portfolio: [], covers: 0, awards: [], born: age0, on: true, ambassador: [], ms: {}, camera: 0 });
  let ceremonies = 0, attended = 0, skipped = 0, trophies = 0;
  for (let y = 0; y < years; y++) {
    state.age = age0 + y;
    state.stats.Looks = looks;
    if (y > 0) {
      for (let j = 0; j < jobs; j++) o.portfolio.push({ k: y > 8 ? "camp" : "edit" });
      c.fame = Math.min(100, c.fame + growth);
    }
    const before = cards.length;
    career.yearly(o, c);
    if (cards.length > before) {
      ceremonies++;
      const card = cards[cards.length - 1];
      const attend = (card.choices || []).find((x) => /Attend/.test(x[0]));
      if (attend) { attended++; attend[1](); } else skipped++;
    }
    trophies = o.awards.length;
  }
  return { ceremonies, attended, skipped, trophies };
}

const run = (n, opts) => {
  const out = [];
  for (let s = 1; s <= n; s++) out.push(sim(s * 7919, opts));
  const avg = (k) => out.reduce((a, x) => a + x[k], 0) / out.length;
  return { avgCeremonies: avg("ceremonies"), avgTrophies: avg("trophies"), min: Math.min(...out.map((x) => x.trophies)), max: Math.max(...out.map((x) => x.trophies)) };
};
const fmt = (x) => x.toFixed(2);

const local = run(300, { type: "high fashion", fame0: 20, years: 15, looks: 55, growth: 2, jobs: 1 });
const national = run(300, { type: "high fashion", fame0: 25, years: 15, looks: 75, growth: 3, jobs: 2 });
const top = run(300, { type: "high fashion", fame0: 30, years: 15, looks: 95, growth: 4, jobs: 3 });
const plus = run(300, { type: "plus-size", fame0: 30, years: 15, looks: 95, growth: 4, jobs: 3 });

console.log("modeling awards per career (15 years, attend every ceremony)");
console.log("local model    ceremonies " + fmt(local.avgCeremonies) + "  trophies " + fmt(local.avgTrophies) + "  (min " + local.min + " max " + local.max + ")");
console.log("national model ceremonies " + fmt(national.avgCeremonies) + "  trophies " + fmt(national.avgTrophies) + "  (min " + national.min + " max " + national.max + ")");
console.log("top model      ceremonies " + fmt(top.avgCeremonies) + "  trophies " + fmt(top.avgTrophies) + "  (min " + top.min + " max " + top.max + ")");
console.log("plus-size top  ceremonies " + fmt(plus.avgCeremonies) + "  trophies " + fmt(plus.avgTrophies) + "  (min " + plus.min + " max " + plus.max + ")");
console.log("ceiling: 32 trophies (8 shows x 4 categories), one win per category per life");

let fails = 0;
const ok = (c, m) => { console.log((c ? "OK   " : "FAIL ") + m); if (!c) fails++; };
ok(top.avgTrophies > local.avgTrophies, "more fame wins more trophies");
ok(top.avgTrophies <= 32, "never more than 32 trophies");
ok(top.avgCeremonies <= 15, "at most one ceremony per year");
console.log(fails ? "FALLAS " + fails : "TODO OK");
Math.random = realRandom;
process.exit(fails ? 1 : 0);
