// Simulation: how many music awards does a career win?
// Run from unsorted/: node dev/awards_rate_music_test.js
const path = require("path");
const root = path.resolve(__dirname, "..");

// deterministic random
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
global.state = { age: 22, money: 100000, country: "us", city: "New York", stats: { Looks: 50 }, job: null, social: {}, art: { fameOn: false, fame: 0 }, look: {}, dead: false };
global.clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
global.rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
global.chance = (p) => Math.random() < p;
global.pickR = (a) => a[Math.floor(Math.random() * a.length)];
global.S = (n) => Math.round(n);
global.localPrice = (n) => Math.round(n);
global.usd = (n) => "$" + Math.round(n);
global.say = () => {};
global.notice = () => {};
global.jCard = (o) => cards.push(o);
global.queuePopup = (f) => f();
global.g = () => {};
global.statBar = () => "";
global.barCol = () => "#000";
global.renderStats = () => {};
global.socialStarCheck = () => {};
global.Audio = function () { return { play: () => ({ catch() {} }) }; };
global.MB_LIST = [];
global.MB_DO = {};
global.MB = () => ({ voice: 60, instr: {} });
global.openSpecialCareers = () => {};
global.openOccupation = () => {};
global.openJobScreen = () => {};
global.screen = { classList: { add() {}, remove() {} } };
global.sTitle = { textContent: "" };
global.sSub = { style: {} };
global.sBack = { innerHTML: "", onclick: null };
global.BACK_ICON = "<";
global.DOTS = "...";
global.stats = { insertAdjacentHTML() {}, offsetHeight: 0 };
global.sList = { innerHTML: "", scrollTop: 0, insertAdjacentHTML() {}, querySelectorAll: () => [], querySelector: () => null };
global.ageBtnEl = { addEventListener() {} };
global.document = {
  getElementById: () => ({ addEventListener() {}, value: "" }),
  querySelector: () => ({ classList: { toggle() {} }, style: {} }),
  createElement: () => ({ style: {} }),
  head: { insertAdjacentHTML() {} },
};
global.setTimeout = (f) => f();
global.COUNTRIES = { us: ["United States", "Washington"] };
global.CITIES = { us: ["New York"] };
require(path.resolve(root, "musician.js"));

const M = global.MUSICIAN;

// One career. pop0 = popularity at debut, skill = voice level, years = career length.
function career(seed, opts) {
  const { pop0, years, startCopies, growth } = opts;
  Math.random = mulberry32(seed);
  cards = [];
  const age0 = 22;
  const m = (state.music = { releases: [], tried: {}, signed: true, pop: pop0, genre: "Pop", role: "Singer", label: "X", awards: [], start: age0, term: 99 });
  state.job = { music: true, emp: "X", t: "X" };
  state.dead = false;
  let ceremonies = 0, attended = 0, skipped = 0, trophies = 0;
  for (let y = 0; y < years; y++) {
    state.age = age0 + y;
    const copies = Math.round(startCopies * (1 + y * 0.35));
    m.releases.push({ single: true, flop: false, age: state.age, copies, mine: copies * 2 });
    if (y % 2 === 1) m.releases.push({ single: false, flop: false, age: state.age, copies: copies * 3, mine: copies * 6 });
    m.pop = Math.min(100, m.pop + growth);
    const before = cards.length;
    M.year();
    if (cards.length > before) {
      ceremonies++;
      const c = cards[cards.length - 1];
      const attend = c.choices.find((x) => /Attend/.test(x[0]));
      if (attend) { attended++; attend[1](); } else skipped++;
    }
    trophies = m.awards.length;
  }
  return { ceremonies, attended, skipped, trophies, nomPool: M.awards().length };
}

const run = (n, opts) => {
  const out = [];
  for (let s = 1; s <= n; s++) out.push(career(s * 7919, opts));
  const avg = (k) => out.reduce((a, o) => a + o[k], 0) / out.length;
  return { avgCeremonies: avg("ceremonies"), avgTrophies: avg("trophies"), min: Math.min(...out.map((o) => o.trophies)), max: Math.max(...out.map((o) => o.trophies)) };
};

const fmt = (x) => x.toFixed(2);

// A) local act: popularity stops being enough
const local = run(300, { pop0: 20, years: 25, startups: 1, startCopies: 800, growth: 2 });
// B) national act
const national = run(300, { pop0: 25, years: 25, startCopies: 8000, growth: 3 });
// C) superstar
const star = run(300, { pop0: 30, years: 25, startCopies: 40000, growth: 4 });

console.log("music awards per career (25 years, attend every ceremony)");
console.log("local act    ceremonies " + fmt(local.avgCeremonies) + "  trophies " + fmt(local.avgTrophies) + "  (min " + local.min + " max " + local.max + ")");
console.log("national act ceremonies " + fmt(national.avgCeremonies) + "  trophies " + fmt(national.avgTrophies) + "  (min " + national.min + " max " + national.max + ")");
console.log("superstar    ceremonies " + fmt(star.avgCeremonies) + "  trophies " + fmt(star.avgTrophies) + "  (min " + star.min + " max " + star.max + ")");
console.log("ceiling: 48 trophies (12 shows x 4 categories), one win per category per life");

// sanity checks
let fails = 0;
const ok = (c, msg) => { console.log((c ? "OK   " : "FAIL ") + msg); if (!c) fails++; };
ok(star.avgTrophies > local.avgTrophies, "more popularity wins more trophies");
ok(star.avgTrophies <= 48, "never more than 48 trophies");
ok(star.avgCeremonies <= 25, "at most one ceremony per year");
console.log(fails ? "FALLAS " + fails : "TODO OK");
Math.random = realRandom;
process.exit(fails ? 1 : 0);
