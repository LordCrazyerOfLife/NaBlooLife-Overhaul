// land_development_test.js (vm, sin jsdom) - Land & Development pack
// Run from unsorted/:  node dev/land_development_test.js | grep -i "FAIL\|TODO"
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
const read = (f) => fs.readFileSync(path.join(__dirname, "..", "..", "mod", "content-packs", f), "utf8");

function fakeList() {
  const list = {
    _html: "",
    scrollTop: 0,
    _rows: [],
    set innerHTML(v) {
      this._html = String(v);
      this._rows = [];
      const re = /data-([a-z-]+)="([^"]*)"/g;
      let m;
      while ((m = re.exec(this._html)))
        this._rows.push({ attr: m[1], val: m[2], dis: /class="row dis"/.test(this._html.slice(Math.max(0, m.index - 80), m.index)), onclick: null });
    },
    get innerHTML() {
      return this._html;
    },
    querySelector: (sel) => {
      const m = /\[data-([a-z-]+)="([^"]*)"\]/.exec(sel);
      if (!m) return null;
      const r = list._rows.find((x) => x.attr === m[1] && x.val === m[2]);
      return r ? makeEl(r) : null;
    },
    querySelectorAll(sel) {
      const m = /\[data-([a-z-]+)\]/.exec(sel);
      if (!m) return [];
      return list._rows.filter((r) => r.attr === m[1]).map(makeEl);
    },
    insertAdjacentHTML: () => {},
  };
  const makeEl = (r) => ({
    dataset: { [r.attr.replace(/-(\w)/g, (_, c) => c.toUpperCase())]: r.val },
    getAttribute: (n) => (n === `data-${r.attr}` ? r.val : null),
    classList: { contains: (c) => c === "dis" && r.dis },
    set onclick(fn) {
      r.onclick = fn;
    },
    get onclick() {
      return r.onclick;
    },
  });
  return list;
}

function boot(age, birthYear, country) {
  const w = {
    console,
    Math: Object.assign(Object.create(Math), { random: () => 0.7 }),
    JSON,
    Object,
    Array,
    String,
    Number,
    Boolean,
    Date,
    isNaN,
    Map,
    Set,
  };
  const seen = { cards: [], said: [], notes: [], fx: [] };
  w.window = w;
  w.setTimeout = () => 0;
  w.state = {
    age,
    birthYear,
    money: 5e8,
    dead: false,
    country: country || "United States",
    city: "Springfield",
    lifeId: "test-life",
    stats: { Happiness: 60, Health: 70, Looks: 50, Karma: 50 },
    homeless: true,
  };
  w.usd = (n) => "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
  w.fx = (o) => seen.fx.push(o);
  w.renderStats = () => {};
  w.play = () => {};
  w.say = (s) => seen.said.push(s);
  w.notice = (t, m, cb) => {
    seen.notes.push(t);
    if (typeof cb === "function") cb();
  };
  w.jCard = (o) => seen.cards.push(o);
  w.CHEV = "";
  w.DOTS = "";
  w.BACK_ICON = "";
  w.sList = fakeList();
  w.sTitle = { textContent: "" };
  w.sSub = { style: {} };
  w.sBack = { innerHTML: "", onclick: null };
  w.screen = { classList: { add() {}, remove() {}, contains: () => false } };
  w.PRICE_LVL = { "United States": 1 };
  const listeners = {};
  w.document = {
    getElementById: (id) => (id === "ageBtn" ? { addEventListener: (n, f) => (listeners[n] = f) } : null),
    querySelector: () => ({ classList: { contains: () => false } }),
    querySelectorAll: () => [],
    createElement: () => ({ style: {}, classList: { add() {} }, append() {}, insertAdjacentHTML() {} }),
  };
  w.openActivities = () => {};
  w.openSpecialCareers = () => {};
  const ctx = vm.createContext(w);
  vm.runInContext(read("land-development.js"), ctx, { filename: "land-development.js" });
  const click = (attr, val) => {
    const el = w.sList.querySelectorAll(`[data-${attr}]`).find((r) => r.getAttribute(`data-${attr}`) === val);
    ok(!!el, `row data-${attr}="${val}" exists`);
    if (el) el.onclick();
    return el;
  };
  const lastCard = () => seen.cards[seen.cards.length - 1];
  const choose = (re) => {
    const c = lastCard();
    const i = c.choices.findIndex((ch) => re.test(ch[0]));
    ok(i >= 0, `card "${c.title}" has a choice matching ${re}`);
    if (i >= 0) c.choices[i][1]();
  };
  return { w, ctx, seen, click, choose, lastCard, listeners };
}

// ------------------------------------------------------------------ marketplace and purchase
const A = boot(26, 1970);
let X = A.ctx.FL_LAND;
ok(!!X, "pack exposes FL_LAND");
if (!X) {
  console.log("FALLAS " + fails);
  process.exit(1);
}
ok(X.types.length >= 40, "enough building types (" + X.types.length + ")");
ok(X.land.length === 10, "10 land categories");

const ls = X.listings();
ok(ls.length === 12, "12 plots for sale (got " + ls.length + ")");
ok(new Set(ls.map((p) => p.id)).size === 12, "plot IDs are unique");
const first = ls[0];
for (const k of ["district", "area", "ppm", "price", "zone", "cond", "infra", "city", "country"])
  ok(first[k] !== undefined && first[k] !== null, "listing has " + k);
ok(first.price === Math.round(first.area * first.ppm), "price = area x price per m2");

A.w.state.money = 5e8;
X.market();
A.click("ld-buy", first.id);
ok(A.lastCard().title.includes(first.district), "listing card opens");
const before = A.w.state.money;
A.choose(/Buy with cash|Buy with a mortgage/);
ok(A.w.state.ld.plots.length === 1, "plot bought and stored");
ok(A.w.state.money < before, "purchase charged money");
ok(X.listings().every((p) => p.id !== first.id), "bought plot leaves the market");

// ------------------------------------------------------------------ permit + construction
const plot = A.w.state.ld.plots[0];
plot.zone = "residential"; // force a zone so the build path is deterministic
plot.permit = null;
X.myLand();
A.click("ld-plot", plot.id);
A.choose(/Apply for a permit/);
ok(plot.permit && plot.permit.status === "pending", "permit application is filed");
A.w.state.age++;
A.w.state.ld.lastYear = 0;
X.tick();
ok(plot.permit.status === "approved" || plot.permit.status === "rejected", "permit decided after one year");
if (plot.permit.status !== "approved") plot.permit = { status: "approved", year: A.w.state.birthYear + A.w.state.age, years: 1, cost: 0 };
X.myLand();
A.click("ld-plot", plot.id);
A.choose(/Plan a building/);
ok(A.w.sTitle.textContent === "PLAN A BUILDING", "planning screen opens");
A.click("ld-type", "house");
ok(/Floors/.test(A.w.sList.innerHTML), "plan shows floors after a type is picked");
A.click("ld-cfg", "floors");
A.click("ld-cfg", "coverage");
A.click("ld-cfg", "arch");
A.click("ld-cfg", "eng");
A.click("ld-cfg", "pm");
ok(/Project manager/.test(A.w.sList.innerHTML), "project manager option is shown");
A.click("ld-cfg", "start");
const started = A.lastCard();
ok(/Start with/.test(started.choices.map((c) => c[0]).join(" ")), "start card offers cash and a loan");
A.choose(/Start with a loan/);
const proj = A.w.state.ld.projects[0];
ok(!!proj && !proj.done, "project created");
ok(A.w.state.ld.loans.some((l) => l.kind === "construction"), "construction loan recorded");
ok(proj.stage >= 0, "project has a stage");

X.projectsScreen();
A.click("ld-proj", proj.id);
A.choose(/Hire a contractor/);
ok(A.w.sTitle.textContent === "CHOOSE A CONTRACTOR", "contractor screen opens");
ok(A.w.sList.querySelectorAll("[data-ld-firm]").length >= 5, "several firms to choose");
A.click("ld-firm", "f0");
A.choose(/Sign with/);
ok(proj.firm === "f0", "contractor hired");

let guard = 0;
while (!proj.done && guard++ < 25) {
  A.w.state.age++;
  A.w.state.money = Math.max(A.w.state.money, 5e8);
  X.tick();
}
ok(proj.done, "project finishes in reasonable time (" + guard + " years)");
ok(proj.value > 0 && proj.occupancy > 0, "finished building has value and occupancy");
ok(A.w.state.ld.history.length > 0, "history records the work");

// ------------------------------------------------------------------ rent, manage, sell
X.rentalScreen();
A.click("ld-rent", proj.id);
A.choose(/Low rent/);
ok(proj.rentPolicy === "low", "rent policy changes");
A.choose(/Hire a manager/);
ok(proj.manager === true, "manager hired");
A.choose(/Renovate/);
A.choose(/Renovate —|Not now/);
ok(proj.value > 0, "renovation path runs");

const moneyBefore = A.w.state.money;
X.projectsScreen();
A.click("ld-proj", proj.id);
A.choose(/Sell the building/);
A.choose(/Sell for/);
ok(A.w.state.ld.projects.length === 0, "sold building leaves the portfolio");
ok(A.w.state.money > moneyBefore, "sale pays money");

// ------------------------------------------------------------------ loans default and foreclosure
const B = boot(24, 1975);
const Y = B.ctx.FL_LAND;
const plot2 = { ...Y.listings()[0], zone: "residential", bought: 1999, permit: { status: "approved", year: 1999, years: 1, cost: 0 } };
B.w.state.ld.plots.push(plot2);
B.w.state.money = 1;
B.w.state.ld.loans.push({ id: "l1", kind: "land", name: "Test plot", principal: 5e6, balance: 5e6, rate: 0.1, years: 15, yearsLeft: 15, property: { kind: "plot", id: plot2.id } });
B.w.state.age++;
B.w.state.ld.lastYear = 0;
Y.tick();
ok(B.seen.notes.includes("Foreclosure"), "unpaid loan triggers a foreclosure notice");

// ------------------------------------------------------------------ companies
const C = boot(35, 1985);
const Z = C.ctx.FL_LAND;
Z.companiesScreen();
C.click("ld-co", "found");
C.choose(/Register it/);
ok(C.w.state.ld.company && C.w.state.ld.company.name, "construction company founded");
Z.companiesScreen();
C.click("ld-co", "holding");
C.choose(/Create it/);
ok(C.w.state.ld.holding, "holding company created");
Z.companiesScreen();
C.click("ld-co", "execs");
C.click("ld-ex", "new");
ok(C.w.state.ld.execs.length === 1, "executive hired");
Z.companiesScreen();
C.click("ld-co", "investor");
C.choose(/Sign the partnership/);
ok(C.w.state.ld.investor && C.w.state.ld.investor.share > 0, "investor partnership signed");
Z.cityScreen();
const devRow = C.w.sList.querySelectorAll("[data-ld-dev]")[0];
ok(!!devRow, "developers are listed in the city screen");
if (devRow) {
  devRow.onclick();
  C.choose(/Acquire for/);
  ok(C.w.state.ld.acquired.length === 1, "a competing developer can be acquired");
}

// ------------------------------------------------------------------ city, history, financial screens
Z.cityScreen();
ok(/Districts/.test(C.w.sList.innerHTML), "city screen lists districts");
const idxBefore = Z.data().district[Z.data().city.list[0].name] || 1;
C.w.state.age++;
C.w.state.ld.lastYear = 0;
Z.tick();
ok((Z.data().district[Z.data().city.list[0].name] || 1) !== idxBefore, "district land index moves every year");
ok(Z.data().devs.length === 5, "NPC developers exist");
Z.finScreen();
ok(/Net worth/.test(C.w.sList.innerHTML), "financial screen shows net worth");
Z.historyScreen();
ok(/Your development history|Nothing yet/.test(C.w.sList.innerHTML), "history screen opens");

// ------------------------------------------------------------------ permits after 2026 (game starts in 2026)
const P = boot(30, 1996); // year 2026
const R = P.ctx.FL_LAND;
const plot3 = { ...R.listings()[0], zone: "residential", bought: 2026, permit: { status: "pending", year: 2026, years: 2, cost: 0 } };
P.w.state.ld.plots.push(plot3);
P.w.state.age = 31; // 2027
R.tick();
ok(plot3.permit.status === "pending", "permit still pending after 1 year in 2027");
P.w.state.age = 32; // 2028
P.w.state.money = 5e8;
R.tick();
ok(plot3.permit.status === "approved" || plot3.permit.status === "rejected", "permit decided after 2 years past 2026");

// ------------------------------------------------------------------ timeline gates
const E = boot(6, 1968); // year 1974
const Q = E.ctx.FL_LAND;
Q.data();
ok(Q.types.some((t) => t.id === "condo" && t.from === 1980), "condo starts in 1980");
ok(!Q.types.some((t) => t.id === "penthouse" && t.from <= 1974), "no penthouse technology in 1974");
E.w.state.age = 40; // year 2008
ok(Q.yearNow() === 2008, "year follows age");
E.w.state.age = 80; // year 2048, no longer clamped
ok(Q.yearNow() === 2048, "timeline continues past 2026");

// ------------------------------------------------------------------ dashboard opens every section
const H = boot(30, 1980);
const W = H.ctx.FL_LAND;
W.open();
const menu = H.w.sList.innerHTML;
for (const k of ["market", "myland", "projects", "permits", "contractors", "portfolio", "rentals", "agri", "companies", "city", "history", "fin"])
  ok(menu.includes(`data-ld="${k}"`), "dashboard lists " + k);
for (const k of ["market", "myland", "projects", "permits", "contractors", "portfolio", "rentals", "agri", "companies", "city", "history", "fin"])
  try {
    W.open();
    H.click("ld", k);
  } catch (e) {
    ok(false, "dashboard section " + k + " crashes: " + e.message);
  }
ok(W.yearNow() === 2010, "1980 + 30 = 2010");

// ------------------------------------------------------------------ art and activities
for (const t of X.types) ok(fs.existsSync(path.join(__dirname, "..", t.icon)), "type icon exists: " + t.icon);
for (const l of X.land) ok(fs.existsSync(path.join(__dirname, "..", l.icon)), "land icon exists: " + l.icon);
ok(typeof A.w.openActivities === "function", "activities screen still works");
let specialOk = true;
try {
  A.w.sTitle.textContent = "SPECIAL CAREERS";
  A.w.openSpecialCareers();
} catch (e) {
  specialOk = false;
}
ok(specialOk, "special careers screen still works with the pack row");

if (fails) {
  console.log("FALLAS " + fails);
  process.exit(1);
}
console.log("TODO OK");
