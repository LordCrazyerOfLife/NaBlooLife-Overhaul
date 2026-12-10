// life_1800s_test.js - 1800s Life pack: background, schooling, child labor, society, clubs, moving, events, estate, news
// Run from unsorted/:  node dev/life_1800s_test.js | grep -i "FAIL\|FALLAS"
const fs = require("fs"), vm = require("vm"), path = require("path");
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } else console.log("ok " + m); };
const dir = path.join(__dirname, "..", "..", "mod", "content-packs");
const cards = [], pops = [], logs = [], notices = [];
const el = () => ({ innerHTML: "", textContent: "", style: {}, classList: { add() {}, remove() {}, contains: () => false }, querySelectorAll: () => [], insertAdjacentHTML() {}, scrollTop: 0 });
const ageL = [];
const ctx = { console, Math, JSON, Object, Array, String, Number, Set, setTimeout: (f) => f(), document: { getElementById: (id) => (id === "ageBtn" ? { addEventListener: (t, f) => ageL.push(f) } : null) } };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(`
  var state = { era: "1800s", birthYear: 1830, age: 0, money: 50, respect: 30, famClass: "poor", country: "gb", stats: { Health: 80, Happiness: 70, Smarts: 60, Looks: 60 }, parents: [{ role: "Father", rel: 70 }, { role: "Mother", rel: 80 }] };
  var sList = { innerHTML: "", querySelectorAll: () => [], insertAdjacentHTML() {}, scrollTop: 0 }, sTitle = {}, sSub = { style: {} }, sBack = {}, screen = { classList: { add() {} } };
  var log = { firstElementChild: { querySelector: () => null, insertAdjacentHTML: (w, h) => __l.push(h) } };
  function eraCash(n) { return Math.max(1, Math.round(n / 40)); }
  function usd(n) { return "$" + n; } function say(t) { __l.push(t); } function renderStats() {} function renderAvatar() {}
  function notice(t, m) { __n.push(t + ": " + m); } function jCard(o) { __c.push(o); } function queuePopup(f) { __p.push(f); }
  function openActivities() {}
  var COUNTRIES = { gb: ["United Kingdom", "London"], us: ["United States", "Washington"], au: ["Australia", "Sydney"], nz: ["New Zealand", "Wellington"] }; window.COUNTRIES = COUNTRIES;
  var CITIES = { us: ["New York"], au: ["Sydney"] }; window.CITIES = CITIES;
  var __left = 0; function leaveCountry() { __left++; } var keepHousehold = () => false;
  var __store = {}; var localStorage = { getItem: (k) => __store[k] ?? null, setItem: (k, v) => (__store[k] = String(v)), removeItem: (k) => delete __store[k] };
  var PICK = null; function die() { state.dead = true; } function hasHorse() { return false; } function PG() { return "m"; } function play() {}
`, ctx);
ctx.__c = cards; ctx.__p = pops; ctx.__l = logs; ctx.__n = notices;
ctx.FL_HISTORY_NEWS = [{ y: 1815, c: "*", t: "Napoleon is defeated at Waterloo", w: 4 }, { y: 1815, c: ["us"], t: "US only item", w: 1 }, { y: 1837, c: ["gb"], t: "Victoria becomes queen", w: 2 }];
ctx.FL_TIMELINE = { allEvents: [{ y: 1901, c: ["gb"], t: "Death of Queen Victoria", w: 1 }] };
ctx.WORLD_EVENTS = { 1995: ["x"] };
vm.runInContext(fs.readFileSync(path.join(dir, "life-1800s.js"), "utf8"), ctx);
const L = ctx.FL_1800, st = () => ctx.state;
const age = (n = 1) => { for (let i = 0; i < n; i++) { st().age++; ageL.forEach((f) => f()); pops.splice(0).forEach((f) => f()); } };
ok(!!L, "pack loaded");

// background
const c = st().c19;
ok(c && c.cls === "poor" && ["factory", "farmhand", "miner", "docker", "servant", "laborer"].includes(c.trade), "poor family gets a working-class trade (" + (c && c.trade) + ")");
ok(logs.some((l) => /born into/.test(l)) && logs.some((l) => /read/.test(l)), "birth log describes family and literacy");
// news
ok(ctx.WORLD_EVENTS[1815] && ctx.WORLD_EVENTS[1815].includes("Napoleon is defeated at Waterloo") && !ctx.WORLD_EVENTS[1815].includes("US only item"), "1815 news filled, filtered by country");
ok(ctx.WORLD_EVENTS[1837].length === 1 && ctx.WORLD_EVENTS[1901].length === 1 && ctx.WORLD_EVENTS[1995][0] === "x", "gb news + timeline, modern years untouched");

// schooling at 5
const RND = Math.random; Math.random = () => 0.5;
age(5);
const sc = cards.find((x) => x.title === "Schooling Decision");
ok(sc && sc.choices.some((ch) => /Sunday/.test(ch[0])) && !sc.choices.some((ch) => /tutor/i.test(ch[0])), "schooling card; no private tutor for the poor");
sc.choices.find((ch) => /^No schooling/.test(ch[0]))[1]();
ok(c.school === "none", "chose no schooling");
const m0 = st().money; age(4); // 9..10? age is now 9
ok(st().money > m0 && logs.some((l) => /worked/.test(l)), "a poor child without school works and earns");
ok(c.lit < 50 && !L.literate(), "no schooling -> can't read");
c.school = "parish"; const lit0 = c.lit; age(1); ok(c.lit > lit0, "parish school raises literacy");

// society gating
st().age = 20; c.lit = 70; c.place = "village";
const theatre = L.ACTS.find((a) => a.k === "theatre"); ok(/village/i.test(L.actOk(theatre)), "no theatre in a village");
c.place = "town"; ok(L.actOk(theatre) === "", "theatre in a market town");
const pic = L.ACTS.find((a) => a.k === "picture"); ok(L.actOk(pic) === null, "no picture house in 1850 (hidden)");
st().money = 10000; const h0 = st().stats.Happiness; L.doAct(theatre); ok(st().stats.Happiness > h0 && st().money < 10000, "theatre costs money and lifts happiness");
L.doAct(theatre); L.doAct(theatre); ok(/Done for this year/.test(notices.pop() || ""), "yearly limit on activities");
c.lit = 10; ok(/read/.test(L.actOk(L.ACTS.find((a) => a.k === "paper"))), "illiterate can't read the newspaper");

// clubs
const fr = L.CLUBS.find((k) => k.k === "friendly"); L.toggleClub(fr); ok(c.clubs.includes("friendly"), "joined the friendly society");
const gents = L.CLUBS.find((k) => k.k === "gents"); L.toggleClub(gents); ok(!c.clubs.includes("gents"), "working class can't join a gentlemen's club");
st().stats.Health = 20; const m1 = st().money; age(1); ok(logs.some((l) => /sick pay/.test(l)), "friendly society pays sick pay");
st().money = 0; age(1); ok(!c.clubs.includes("friendly"), "struck off for unpaid dues");
st().stats.Health = 80;

// moving
st().money = 10000; st().job = { t: "Factory Worker", pay: 300 };
L.moveTo("capital"); const mv = cards.pop(); ok(mv.choices.some((ch) => /railway/i.test(ch[0])) && mv.choices.some((ch) => /stagecoach/i.test(ch[0])), "1850s: rail and stagecoach offered");
mv.choices.find((ch) => /railway/i.test(ch[0]))[1](); ok(c.place === "capital" && !st().job, "moved to the capital and left the job");
st().birthYear = 1800; st().age = 20; L.moveTo("town"); ok(!cards.pop().choices.some((ch) => /railway/i.test(ch[0])), "no railway in 1820");
st().birthYear = 1830; st().age = 20;

// events: cholera only in cholera years
Math.random = () => 0.01;
st().age = 1849 - 1830; c.place = "industrial"; c.seen = {};
const ev = L.EVENTS.find((e) => e.k === "cholera"); ok(ev.ok(c, 1849) && !ev.ok(c, 1850), "cholera in 1849, not in 1850");
const pn = L.EVENTS.find((e) => e.k === "panic"); st().job = { t: "Clerk", pay: 500 }; ok(pn.ok(c, 1857) && !pn.ok(c, 1858), "panic of 1857");
const pc = pn.card(c); const pay0 = st().job.pay; pc.choices[0][1](); ok(st().job.pay < pay0, "accepting the wage cut lowers pay");
const wh = L.EVENTS.find((e) => e.k === "workhouse"); st().job = null; st().money = 0; ok(wh.ok(c, 1850) && !wh.ok(c, 1830), "workhouse after the 1834 Poor Law");

// estate: parents die -> inherit land, rent each year
c.estate = { kind: "land", acres: 1000 }; c.inherited = false; st().parents.forEach((p) => (p.dead = true)); st().age = 40; st().money = 0;
Math.random = () => 0.5;
L.estateYear(); pops.splice(0).forEach((f) => f());
const est = cards.filter((x) => x.title === "The Family Estate").pop(); ok(est && est.rows.length === 2, "estate card on inheritance");
est.choices[0][1](); ok(c.landRent > 0, "kept the land -> rent");
const m2 = st().money; L.estateYear(); ok(st().money > m2, "tenants pay rent");
c.estate = { kind: "debt", amount: 4000, to: "the pawnbroker" }; c.inherited = false; L.estateYear(); pops.splice(0).forEach((f) => f());
ok(cards.some((x) => x.title === "Family Debts"), "inherited debts card");

// railway mania crash
c.shares = 1000; c.landRent = 0; st().age = 1846 - 1830; Math.random = () => 0.1; L.estateYear(); ok(c.shares === 400, "railway mania crash cuts shares");

// emigration
Math.random = () => 0.5;
st().era = "1800s"; st().birthYear = 1830; st().age = 20; st().country = "gb"; st().money = 100000; st().job = { t: "Clerk", pay: 400 }; c.cls = "poor";
const dests = L.emigrateOptions().map((d) => d.c);
ok(dests.includes("us") && dests.includes("au") && !dests.includes("gb") && !dests.includes("nz") === false, "1850: America, Australia, New Zealand offered (" + dests + ")");
L.emigrateCard(L.DEST.find((d) => d.c === "au")); const ec = cards.pop();
ok(/assisted/i.test(ec.choices[0][0]) && /months/.test(ec.lead), "poor emigrant to Australia in 1850: assisted passage, months under sail");
const steer = ec.choices.find((ch) => /Steerage/.test(ch[0])); steer[1]();
ok(st().country === "au" && st().city === "Sydney" && !st().job && c.place === "port" && ctx.__left === 1, "emigrated: country, city, job left, household handled");
st().birthYear = 1900; st().age = 30; st().country = "gb";
Math.random = () => 0.9; const m3 = st().money; L.sail(L.DEST.find((d) => d.c === "us"), 100, 0, true);
ok(st().country === "gb" && st().money < m3, "1930: refused under US quotas, part of the fare lost");
st().birthYear = 1830;

// courtship
Math.random = () => 0.3;
st().lovers = [{ first: "Ann", last: "Lee", rel: 70, money: 1e9, main: true }]; c.cls = "poor"; st().respect = 40;
L.courtCard(); let cc = cards.pop();
ok(/better family/.test(cc.lead) && cc.choices.some((ch) => /blessing/.test(ch[0])), "courting above your station is flagged");
const bl = cc.choices.find((ch) => /blessing/.test(ch[0])); bl[1]();
ok(!st().lovers[0].c19.blessing, "a rich family refuses a poor suitor (at these odds)");
c.cls = "middle"; st().lovers = [{ first: "Tom", last: "Ash", rel: 90, money: 1000, main: true }]; Math.random = () => 0.1;
L.courtCard(); cc = cards.pop(); cc.choices.find((ch) => /blessing/.test(ch[0]))[1]();
ok(st().lovers[0].c19.blessing, "blessing given for a good match");
L.courtCard(); cc = cards.pop(); const m4 = st().money; cc.choices.find((ch) => /settlement/.test(ch[0]))[1]();
ok(st().money !== m4 && st().lovers[0].c19.settled, "marriage settlement moves money");

// legacy
c.landRent = 500; c.estate = { kind: "land", acres: 800 }; c.inherited = true; c.famBiz = null; c.shares = 0; st().respect = 85; c.cls = "rich";
ctx.die("old age"); ok(!!ctx.__store.fl_c19_legacy && st().dead, "death saves the family legacy");
delete st().c19; st().dead = false; st().respect = 40;
vm.runInContext("PICK = { intro: [\"My father, X, passed away. I am carrying on the family story.\", \"I inherited $500.\"], money: 500 };", ctx);
ok(L.takeLegacy() && st().c19.landRent === 500 && st().c19.estate.acres === 800 && st().respect > 40, "the heir gets the land, the rent and the family's good name");
ok(!ctx.__store.fl_c19_legacy, "legacy is used once");

// modern era: nothing happens
const n0 = cards.length; st().era = "modern"; age(1); ok(cards.length === n0, "no 1800s cards outside the historical era");

Math.random = RND;
console.log(fails ? `FALLAS: ${fails}` : "life_1800s OK");
