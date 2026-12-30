// combat_sports_test.js (vm, sin jsdom) - Combat Sports content pack
// Run from unsorted/:  node dev/combat_sports_test.js | grep -i "FAIL\|FALLAS"
const path = require("path"), vm = require("vm"), fs = require("fs");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } };

const store = {};
const w = { console, Math, Date, JSON, Object, Array, String, Number, Set, Promise, isNaN, isFinite };
w.window = w;
w.global = w;
vm.createContext(w);
w.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
w.document = { getElementById: (id) => (id === "ageBtn" ? { addEventListener() {} } : null), body: null };
w.usd = (n) => "$" + Math.round(n).toLocaleString("en-US");
w.play = () => {}; w.say = () => {}; w.renderStats = () => {};
w.CHEV = ""; w.BACK_ICON = "<";
w.screen = { classList: { add() {}, remove() {} } };
w.sTitle = { textContent: "" }; w.sSub = { style: {} }; w.sBack = { innerHTML: "", onclick: null };
w.sList = { innerHTML: "", scrollTop: 0, querySelectorAll: () => [], querySelector: () => null, insertAdjacentHTML() {} };
w.openSpecialCareers = () => {}; w.openActivities = () => {};

const cards = [];
w.jCard = (o) => { cards.push(o); };
w.notice = (t, b, cb) => { if (typeof cb === "function") cb(); };
w.setTimeout = (f) => { try { f(); } catch (e) { console.log("FAIL boot " + e.message); } return 0; };

let mode = "first";
const STOP = /^(Cancel|Back|Not now|Keep fighting|Decline|Nothing|Boxing$|Boxing or MMA)/;
const drain = (limit = 2000) => {
  let n = 0;
  while (cards.length && n++ < limit) {
    const c = cards.shift();
    try {
      if (c.choices && c.choices.length) {
        const good = c.choices.filter((x) => !STOP.test(String(x[0])));
        const arr = good.length ? good : c.choices;
        const pickIt = mode === "rand" ? arr[Math.floor(Math.random() * arr.length)] : arr[0];
        pickIt[1]();
      } else if (typeof c.ok === "function") c.ok();
    } catch (e) {
      fails++; console.log("FAIL card " + c.title + ": " + e.message + " " + String((e.stack || "").split("\n")[1] || "").trim());
    }
  }
  if (n >= limit) { fails++; console.log("FAIL drain loop"); }
};

const loadPath = (p, f) => vm.runInContext(fs.readFileSync(path.resolve(__dirname, p), "utf8"), w, { filename: f });
const load = (f) => loadPath(path.join("..", "..", "mod", "content-packs", f), f);
loadPath(path.join("..", "..", "scripts", "tools", "era-money.js"), "era-money.js");
load("combat-data.js");
load("combat-sports.js");
ok(!!w.FL_COMBAT_DATA, "data loaded");
ok(!!w.FL_COMBAT, "FL_COMBAT loaded");
const X = w.FL_COMBAT, A = X.api;

// ---- data / era gating
const SP = A.SPORTS;
ok(!SP.boxing && !SP.mma, "boxing and MMA are not duplicated in the sport list (Boxing opens the playable Boxing career)");
for (const k of ["kickboxing", "muaythai", "prowrestling", "wrestling", "judo", "karate", "taekwondo", "bjj", "sambo", "fencing"]) {
  ok(SP[k], "sport present: " + k);
  ok(Array.isArray(SP[k].div) && SP[k].div.length > 0, k + " has divisions");
  ok(Array.isArray(SP[k].outcomes) && SP[k].outcomes.length > 0, k + " has outcomes");
  ok(Array.isArray(SP[k].promos) && SP[k].promos.length > 0, k + " has promotions");
  for (const p of SP[k].promos) ok(p.since <= 2026, k + " promo " + p.n + " since <= 2026");
}
ok(SP.judo.since === 1882, "judo starts in 1882");
ok(SP.kickboxing.since === 1970, "kickboxing starts in 1970");
ok(SP.bjj.since === 1993, "BJJ starts in 1993");
ok(A.media(1850)[2] < A.media(1990)[2], "media reach grows with the year");
ok(A.media(2026)[2] > A.media(2000)[2], "streaming beats the PPV era");
ok(A.venue(1850)[2] < A.venue(2010)[2], "venues grow with the year");
ok(A.idx(1950) < A.idx(2000) && A.idx(2000) < A.idx(2026), "money index grows with the year");

// ---- start a career (2026)
const mk = (age) => ({ age, birthYear: 2026 - age, money: 500000, dead: false, job: null, first: "Test", last: "Fighter", country: "us", gender: "m", stats: { Health: 80, Smarts: 60, Looks: 60, Happiness: 70 } });
w.state = mk(20);
X.start();
const sportMenu = cards.pop();
ok(!!sportMenu && sportMenu.choices.some((c) => c[0] === "Boxing"), "Combat Sports menu includes Boxing");
ok(!!sportMenu && !sportMenu.choices.some((c) => /Fighter|MMA/i.test(String(c[0]))), "Combat Sports menu has no Fighter / MMA career option");
if (sportMenu) cards.unshift(sportMenu);
drain();
let n = X.state();
ok(n.active, "career started");
ok(SP[n.sport], "sport picked: " + n.sport);
ok(n.gym, "gym picked");
const ov0 = A.overall(n);
ok(ov0 > 10 && ov0 < 90, "starting overall sensible: " + ov0.toFixed(1));

// ---- training
const sess0 = n.sess;
const tech0 = n.attrs.tech;
A.trainBlock(n, "tech");
ok(n.sess === sess0 - 1, "session consumed");
ok(n.attrs.tech >= tech0, "technique does not go down");
const fat0 = n.fat;
A.trainBlock(n, "rest");
ok(n.fat <= fat0, "recovery lowers fatigue");
ok(n.sess >= 0, "sessions never negative");

// ---- fight engine: better fighter wins more
const weak = A.makeNpc("kickboxing", n.div, 35);
const strong = A.makeNpc("kickboxing", n.div, 95);
n.attrs = { cond: 90, str: 90, agi: 90, tech: 90, def: 90, stam: 90, comp: 90, disc: 90, exp: 90 };
n.health = 100; n.fat = 0;
let wWeak = 0, wStrong = 0, badMethod = 0;
for (let i = 0; i < 300; i++) {
  const a = A.simFight(n, weak, { sport: "kickboxing", rounds: 3 });
  if (a.winner === "me") wWeak++;
  if (!a.method || !SP.kickboxing.outcomes.includes(a.method)) badMethod++;
  ok(a.rounds.length <= 3, "no more rounds than scheduled");
  const b = A.simFight(n, strong, { sport: "kickboxing", rounds: 3 });
  if (b.winner === "me") wStrong++;
}
ok(wWeak > 220, "elite beats a 35 rated NPC most times: " + wWeak + "/300");
ok(wStrong < wWeak, "a 95 rated NPC is harder than a 35 rated one: " + wStrong + " < " + wWeak);
ok(wStrong > 40, "the elite still wins some fights against 95: " + wStrong + "/300");
ok(badMethod === 0, "every method comes from the sport rules");

// ---- title fight uses more rounds and is harder
const t = A.simFight(n, weak, { sport: "kickboxing", rounds: 5, title: true });
ok(t.rounds.length <= 5, "title fight respects rounds");

// ---- purses scale with the year
w.state = mk(24); w.state.combat = JSON.parse(JSON.stringify(n));
w.state.birthYear = 1990 - 24;
const offer1990 = A.makeOffer(X.state());
w.state.birthYear = 2026 - 24;
const offer2026 = A.makeOffer(X.state());
ok(offer2026.purse > offer1990.purse * 4, "2026 purse is much bigger than 1990: " + offer2026.purse + " vs " + offer1990.purse);
ok(offer2026.opp && offer2026.opp.rating, "offer has an opponent");

// ---- rankings / world
const roster = A.roster(n.sport, n.div);
ok(roster.length >= 8, "NPC roster built: " + roster.length);
const r1 = A.rankIn(X.state());
ok(r1 >= 1, "rank is at least 1");
ok(A.championOf(n.sport, n.div), "a champion exists");

// ---- a full career: year ticks, no crash, records move, retires
mode = "rand";
cards.length = 0;
w.state = mk(18);
X.start(); drain();
n = X.state();
let lastRec = 0;
for (let age = 19; age <= 48; age++) {
  w.state.age = age; w.state.birthYear = 2026 - age;
  X.tick(); drain();
  if (n.offer && !n.retired) { X.fight(); drain(); }
  ok(n.lastAge === age, "tick runs once per age at " + age);
  if (n.rec.w + n.rec.l > 40) { fails++; console.log("FAIL too many fights"); }
  lastRec = n.rec.w + n.rec.l;
}
ok(n.retired, "career retires by 48");
ok(A.hof().length > 0, "retiring writes a Hall of Fame entry");
ok(n.history.length > 0, "history has entries: " + n.history.length);

// ---- business maths are finite and positive
const n2 = X.state();
n2.biz.gym = 2; n2.biz.promo = 1;
const gi = A.gymIncome(n2);
ok(isFinite(gi) && gi > 0, "owned gym makes money: " + gi);
const ev = A.eventResult(n2);
ok(isFinite(ev.profit) && ev.tickets > 0 && ev.gate > 0, "event economics: " + JSON.stringify({ t: ev.tickets, g: ev.gate, c: ev.cost, p: ev.profit }));
ok(ev.medium && ev.venue, "event knows its medium and venue");

// ---- retirement opens the post-career paths and still pays every year
cards.length = 0;
X.retire(n2, "test");
ok(n2.retired, "retired");
A.postMenu(); drain();
ok(typeof n2.post === "string" && !!w.FL_COMBAT_DATA.POST[n2.post], "post-career path chosen: " + n2.post);
const cash0 = w.state.money;
w.state.age = 49; w.state.birthYear = 2026 - 49;
X.tick(); drain();
ok(w.state.money > cash0, "a retired fighter with a post-career path still earns");
X.open(); drain();
ok(w.sTitle.textContent === "COMBAT SPORTS", "hub renders after retirement");

// ---- a 1820 life has nothing to start
cards.length = 0;
const old = { age: 20, birthYear: 1800, money: 1000, dead: false, first: "Old", last: "Timer", country: "uk", gender: "m", stats: {} };
w.state = old;
X.start(); drain();
ok(!w.state.combat || !w.state.combat.active, "no modern sport can start in 1820");

// ---- women's divisions
cards.length = 0;
w.state = mk(20); w.state.gender = "f";
X.start(); drain();
n = X.state();
ok(n.gender === "f", "career remembers the gender");
ok(/^Women's/.test(n.div), "a female fighter starts in a women's division: " + n.div);
ok(SP[n.sport].wdiv && A.divList(n.sport, "f").every((d) => /^Women's/.test(d)), "women's list is separate");
ok(A.divList(n.sport, "m")[0] !== A.divList(n.sport, "f")[0], "men's and women's lists differ");
const wl = A.roster(n.sport, n.div);
ok(wl.length >= 8 && wl.every((x) => x.g === "f"), "women's roster is female");
ok(A.championOf(n.sport, n.div), "women's division has its own champion");

// ---- NPC managers
n.mgrPool = [];
const mpool = A.managerPool(n);
ok(mpool.length === 3, "three manager candidates: " + mpool.length);
ok(mpool.every((m) => m.name && m.q > 0 && m.cut > 0), "managers have name, quality and cut");
ok(!n.manager, "no manager before hiring");
const hired = A.hireManager(n, 2);
ok(n.manager && n.manager.name === hired.name, "manager hired");
const gross = 10000;
const net = A.payManager(n, gross);
ok(net < gross, "the manager keeps a cut: " + net);
ok(Math.abs(net - Math.round(gross * (1 - n.manager.cut))) <= 1, "cut maths are exact");
ok(A.managerBump(n) > 1, "a manager bumps the purse multiplier");
n.manager = null;
ok(A.managerBump(n) === 1 && A.payManager(n, gross) === gross, "without a manager you keep everything");

// ---- pay-per-view
n.sport = "kickboxing"; n.pop = 60;
w.state.birthYear = 1970 - 20;
ok(A.ppvInfo(n, 3) === null, "no pay-per-view in 1970");
w.state.birthYear = 2026 - 20;
const ppvSmall = A.ppvInfo(n, 1), ppvBig = A.ppvInfo(n, 5);
ok(ppvSmall && ppvBig && ppvBig.buys > ppvSmall.buys, "bigger cards sell more buys");
ok(ppvBig.cut > 0 && ppvBig.cut < ppvBig.gross, "the fighter gets a share of the PPV pot");
n.pop = 20;
ok(A.ppvInfo(n, 5).cut < ppvBig.cut, "popularity raises the PPV share");
n.pop = 60;

// ---- merchandise
n.merch = { level: 0, item: null, earn: 0 };
ok(A.merchSales(n) === 0, "no merch without a line");
n.merch = { level: 2, item: "tees", earn: 0 };
const ms1 = A.merchSales(n);
ok(ms1 > 0, "a merch line sells: " + ms1);
n.titles = ["World title"];
const ms2 = A.merchSales(n);
ok(ms2 > ms1, "belts sell merch: " + ms2 + " > " + ms1);
n.merch.level = 3;
ok(A.merchSales(n) > ms2, "a bigger brand sells more");
ok(A.merchItems(1850).every((m) => m[4] <= 1850) && A.merchItems(1850).length < A.merchItems(2026).length, "merch products appear by era");

// ---- dynasties
w.SURNAME = "Fighter";
ok(typeof A.inherit === "function" && typeof A.addDynasty === "function" && typeof A.dynFor === "function", "dynasty api present");
cards.length = 0;
X.retire(n, "test");
ok(A.dynFor("Fighter").length >= 1, "retiring writes the family record");
const famBefore = A.dynFor("Fighter").length;
w.state = mk(18); w.state.gender = "m";
cards.length = 0;
X.start(); drain();
const n3 = X.state();
ok(n3.gen > 1 && n3.dynasty === "Fighter", "next generation inherits the name: gen " + n3.gen);
ok(A.dynFor("Fighter").length === famBefore, "starting a life does not duplicate the family record");
const n3attrs = n3.attrs.tech + n3.attrs.str + n3.attrs.agi;
ok(n3attrs > 60, "the inherited head start is real: " + n3attrs.toFixed(1));
ok(A.hof().some((x) => /Fighter/.test(x.name)), "Hall of Fame uses the family name");

// ---- the new screens render and their choices work
mode = "first";
w.state.money = 5000000;
n3.merch = { level: 0, item: null, earn: 0 };
n3.sess = 3; n3.retired = false; n3.champ = false;
cards.length = 0;
const failsBefore = fails;
A.divisionMenu(); drain();
A.managerMenu(); drain();
A.merchMenu(); drain();
ok(fails === failsBefore, "division, manager and merch screens render without errors");
ok(n3.merch.level >= 1, "the merch screen opens a line: level " + n3.merch.level);
n3.manager = null; n3.mgrPool = [];
A.managerMenu(); drain();
ok(n3.manager && n3.manager.name, "the manager screen hires someone");
n3.manager.demand = 0.3; n3.manager.cut = 0.15;
A.managerMenu(); drain();
ok(n3.manager.cut === 0.3 && !n3.manager.demand, "the raise is accepted from the screen");

console.log(fails ? `FALLAS: ${fails}` : "combat sports: OK");
process.exit(fails ? 1 : 0);
