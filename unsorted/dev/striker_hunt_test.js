/* Node test for the Soccer Striker Scavenger Hunt pack (mod/content-packs/striker-hunt.js).
 * Run from unsorted/:  node dev/striker_hunt_test.js
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const src = fs.readFileSync(path.join(__dirname, "..", "..", "mod", "content-packs", "striker-hunt.js"), "utf8");
const notices = [];
const store = {};
let clicks = [];
const menuRows = [];
const cards = [];
const sList = { innerHTML: "", scrollTop: 0, querySelector: () => null, querySelectorAll: () => [], insertAdjacentHTML() {} };
const screen = { classList: { add() {}, remove() {}, contains: () => false } };
const profile = { classList: { _s: new Set(), add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); }, contains(c) { return this._s.has(c); } } };
const ctx = {
  console, Math, Date, JSON, Number, String, Array, Object,
  setTimeout: () => 0,
  localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
  document: {
    readyState: "complete",
    getElementById: (id) => (id === "ageBtn" ? { addEventListener: (ev, fn) => { if (ev === "click") clicks.push(fn); } } : null),
    querySelector: (sel) => (sel === ".phone > .profile" ? profile : null),
    createElement: () => ({ id: "", textContent: "" }),
    head: { appendChild() {} },
  },
  screen, sList,
  sTitle: { textContent: "" }, sSub: { style: {} }, sBack: { innerHTML: "", onclick: null },
  BACK_ICON: "<", CHEV: ">",
  state: null,
  notice: (t, m) => notices.push({ t, m }),
  jCard: (o) => cards.push(o),
  play() {},
  openMainMenu() {},
  MOD_SWITCH: { menuRow: (id, order, title, text, fn, icon) => menuRows.push({ id, order, title, text, fn, icon }) },
};
ctx.window = ctx; ctx.globalThis = ctx;
vm.createContext(ctx);

let fails = 0;
const ok = (cond, msg) => { if (!cond) { fails++; console.log("FAIL:", msg); } };
function fresh(o = {}) {
  ctx.state = {
    age: 18, birthYear: 2008, country: "us", money: 1000, dead: false, first: "Test", last: "Silva",
    stats: { Happiness: 60, Health: 80, Looks: 60, Smarts: 60 },
    ...o,
  };
  return ctx.state;
}

fresh();
vm.runInContext(src, ctx);
const SH = ctx.FL_STRIKER;
ok(!!SH, "FL_STRIKER exposed");
ok(clicks.length === 1, "age button hooked");

// ---------------------------------------------------------------- data
ok(SH.BADGES.length === 11, "11 badges (got " + SH.BADGES.length + ")");
ok(new Set(SH.BADGES.map((b) => b.id)).size === 11, "badge ids unique");
const HINTS = {
  "Football Captain Badge": "Everyone's gotta start somewhere, captain",
  "Messi Badge": "Mirror Messi's origin story",
  "Charity Badge": "Give like Cristiano",
  "Posh Badge": "Bag it like Beckham",
  "Centerfold Badge": "Sports Illustrated, anyone?",
  "Pumping Iron Badge": "Pump, brah",
  "Barcelona Badge": "Barcelona calls",
  "Football Influencer Badge": "This post was sponsored by Adidas",
  "Poker Badge": "The best Poker face is furry",
  "Ronaldo Badge": "Have your very own Cristiano",
  "High Ball Badge": "Soar like Messi & Ronaldo",
};
for (const [name, hint] of Object.entries(HINTS)) {
  const b = SH.BADGES.find((x) => x.name === name);
  ok(!!b, "badge exists: " + name);
  if (b) ok(b.hint === hint, "hint matches for " + name + ": " + b.hint);
  if (b) ok(fs.existsSync(path.join(__dirname, "..", "emoji", b.hex + ".png")), "emoji exists for " + b.id + ": " + b.hex);
}
ok(SH.foundCount() === 0, "0 badges at start");
ok(SH.state().reward === false, "reward not yet earned");

// ---------------------------------------------------------------- each badge's condition
const unlock = (id, stateObj, msg) => {
  fresh({ strikerHunt: null, ...stateObj });
  const before = SH.foundCount();
  const r = SH.check();
  const s = SH.state();
  ok(s.found[id] != null, msg + " (unlocked " + JSON.stringify(Object.keys(s.found)) + ")");
  if (before === 0) ok(r.length >= 1, msg + " returns newly unlocked");
};

unlock("captain", { school: { club: { id: "soccer", years: 1 } } }, "school soccer team for a year = Football Captain");
SH.reset();
fresh({ school: { club: { id: "soccer", years: 0 } } });
SH.check();
ok(SH.state().found.captain == null, "soccer team with 0 years does NOT unlock captain");
fresh({ futbol: { captain: true } });
SH.check();
ok(SH.state().found.captain != null, "football club captain unlocks captain");
SH.reset();

fresh({ country: "ar" });
SH.check();
ok(SH.state().found.messi != null, "born in Argentina = Messi");
SH.reset();
fresh({ country: "es", immigration: { from: "ar", to: "es" } });
SH.check();
ok(SH.state().found.messi != null && SH.state().found.barcelona != null, "immigration from ar to es = Messi + Barcelona");

unlock("charity", { lux: { given: 500 } }, "luxury charity donation = Charity");
SH.reset();
fresh({ lux: { given: 0 } });
SH.check();
ok(SH.state().found.charity == null, "given 0 does NOT unlock Charity");
fresh({ willPlan: { mode: "charity", key: "charity" } });
SH.check();
ok(SH.state().found.charity != null, "will to charity unlocks Charity");
SH.reset();

unlock("posh", { spouse: { dead: false, job: "Famous Singer", celeb: { career: "Singer" } } }, "married celebrity = Posh");
SH.reset();
fresh({ spouse: { dead: false, job: "Famous Singer", celeb: { career: "Singer" } } });
SH.check();
ok(SH.state().found.posh != null, "spouse with celeb flag unlocks Posh");
SH.reset();
fresh({ spouse: { dead: true, celeb: { career: "Singer" } } });
SH.check();
ok(SH.state().found.posh == null, "dead celebrity spouse does NOT unlock Posh");
SH.reset();

unlock("centerfold", { creative: { model: { covers: 1, awards: [] } } }, "modeling cover = Centerfold");
SH.reset();
fresh({ creative: { model: { covers: 0, awards: [] } } });
SH.check();
ok(SH.state().found.centerfold == null, "0 covers does NOT unlock Centerfold");
fresh({ creative: { model: { covers: 0, awards: [{ id: "si" }] } } });
SH.check();
ok(SH.state().found.centerfold != null, "Sports Illustrated award unlocks Centerfold");
SH.reset();

unlock("iron", { mb: { did: { gym: 18 } } }, "gym workout = Pumping Iron");
SH.reset();

unlock("barcelona", { country: "es", immigration: { from: "us", to: "es" } }, "emigrate to Spain = Barcelona");
SH.reset();
fresh({ futbol: { club: { id: "barcelona", name: "Barcelona" } } });
SH.check();
ok(SH.state().found.barcelona != null, "signing for Barcelona unlocks Barcelona");
SH.reset();

unlock("influencer", { social: { twitter: { subs: 5000, promoteAge: 18 } } }, "promoted product on social = Football Influencer");
SH.reset();
fresh({ social: { twitter: { subs: 5000, promoteAge: 18 } } });
SH.check();
ok(SH.state().found.influencer != null, "promoteAge set unlocks influencer");
SH.reset();
fresh({ luxSocial: { contracts: [{ brand: "Adidas", pay: 1000 }] } });
SH.check();
ok(SH.state().found.influencer != null, "brand contract unlocks influencer");
SH.reset();

unlock("poker", { pets: [{ breed: "Golden Retriever", name: "Poker" }] }, "Golden Retriever named Poker = Poker");
SH.reset();
fresh({ pets: [{ breed: "Golden Retriever", name: "Biscuit" }] });
SH.check();
ok(SH.state().found.poker == null, "Golden Retriever with other name does NOT unlock Poker");
fresh({ pets: [{ breed: "Labrador Retriever", name: "Poker" }] });
SH.check();
ok(SH.state().found.poker == null, "non-Golden Retriever named Poker does NOT unlock Poker");
SH.reset();

unlock("ronaldo", { family: [{ kind: "child", first: "Cristiano", last: "Silva", g: "m" }] }, "child named Cristiano = Ronaldo");
SH.reset();
fresh({ family: [{ kind: "child", first: "Cristiano", last: "Silva", g: "m" }] });
SH.check();
ok(SH.state().found.ronaldo != null, "child named Cristiano unlocks Ronaldo");
SH.reset();
fresh({ family: [{ kind: "sibling", first: "Cristiano", last: "Silva" }] });
SH.check();
ok(SH.state().found.ronaldo == null, "sibling named Cristiano does NOT unlock Ronaldo");
SH.reset();

unlock("highball", { eliteVehicles: [{ kind: "planes", id: "jet-g650", name: "Sovereign G650 Jet" }] }, "Gulfstream/G650 jet = High Ball");
SH.reset();
fresh({ eliteVehicles: [{ kind: "planes", id: "jet-g650", name: "Sovereign G650 Jet" }] });
SH.check();
ok(SH.state().found.highball != null, "Sovereign G650 Jet unlocks High Ball");
SH.reset();
fresh({ eliteVehicles: [{ kind: "planes", id: "plane-01", name: "Kingfisher Seaplane" }] });
SH.check();
ok(SH.state().found.highball == null, "seaplane does NOT unlock High Ball");
SH.reset();

// ---------------------------------------------------------------- full collection + reward
fresh({ strikerHunt: null });
store["fl-striker-hunt"] = JSON.stringify({
  v: 1, found: { captain: 2026, messi: 2026, charity: 2026, posh: 2026, centerfold: 2026, iron: 2026, barcelona: 2026, influencer: 2026, poker: 2026, ronaldo: 2026 }, reward: false,
});
fresh({ eliteVehicles: [{ kind: "planes", id: "jet-g650", name: "Sovereign G650 Jet" }] });
const newly = SH.check();
ok(newly.length === 1 && newly[0].id === "highball", "11th badge unlocks High Ball");
ok(SH.state().reward === true, "reward granted after all 11");
ok(notices.some((n) => /Scavenger Hunt complete/.test(n.t)), "completion notice shown");
ok(profile.classList.contains("sh-champion"), "Golden Striker cosmetic applied to profile");
ok(ctx.state.strikerHunt && ctx.state.strikerHunt.reward === true, "badge state mirrored in save");
SH.reset();
ok(SH.foundCount() === 0 && SH.state().reward === false && !profile.classList.contains("sh-champion"), "reset clears badges/reward/cosmetic");

// ---------------------------------------------------------------- tick: age up hook, once per age
fresh({ strikerHunt: null, country: "ar" });
SH.reset();
clicks[0]();
ctx.state.age += 1;
const t1 = SH.tick();
ok(t1.newBadges.some((b) => b.id === "messi"), "tick unlocks Messi");
const t2 = SH.tick();
ok(t2.newBadges.length === 0, "tick twice at same age is a no-op");
ctx.state.dead = true;
ok(SH.tick().newBadges.length === 0, "dead life does not unlock");

// ---------------------------------------------------------------- screens
fresh({ strikerHunt: null });
store["fl-striker-hunt"] = JSON.stringify({ v: 1, found: { messi: 2026 }, reward: false });
SH.open();
ok(ctx.sTitle.textContent === "LIVE EVENTS", "screen title LIVE EVENTS");
ok(/Soccer Striker Scavenger Hunt/.test(sList.innerHTML), "screen header");
ok(SH.BADGES.every((b) => sList.innerHTML.includes(b.name)), "all 11 badges listed");
ok(/Unlocked in 2026/.test(sList.innerHTML), "unlocked badge shows year");
ok(/1\/11 badges/.test(sList.innerHTML), "progress shown");

// ---------------------------------------------------------------- no menu row
let menuCalls = [];
const c2 = {};
Object.assign(c2, ctx);
delete c2.FL_STRIKER;
c2.openMainMenu = function () { return 1; };
c2.MOD_SWITCH = { menuRow: (id, order, title, text, fn, icon) => menuCalls.push({ id, order, title, text, fn, icon }) };
c2.window = c2; c2.globalThis = c2;
c2.state = fresh({ strikerHunt: null });
vm.createContext(c2);
vm.runInContext(src, c2);
c2.openMainMenu();
ok(menuCalls.length === 0, "no Live Events row in the Main Menu");

console.log(fails ? `FALLAS: ${fails}` : "TODO OK");
process.exit(fails ? 1 : 0);
