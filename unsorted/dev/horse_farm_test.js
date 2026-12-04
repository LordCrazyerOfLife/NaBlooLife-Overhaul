/* Node test for mod/content-packs/horse-farm.js (no browser). Prints only FAIL lines. */
const fs = require("fs"), path = require("path"), vm = require("vm");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("  FAIL " + m); } };
const root = path.resolve(__dirname, "..", "..");
const g = global;
g.window = g;

const cards = [], notes = [];
let handlers = [];
g.state = {
  age: 30, birthYear: 1996, money: 2000000, dead: false, props: [], horses: [],
  stats: { Happiness: 70, Health: 90, Smarts: 60 },
};
g.sTitle = { textContent: "ASSETS" };
g.sSub = { style: {} };
g.sBack = {};
g.screen = { classList: { add() {}, remove() {}, contains() { return false; } } };
g.sList = {
  innerHTML: "", scrollTop: 0,
  innerHTMLSet(v) { this.innerHTML = v; },
  querySelector() { return null; },
  querySelectorAll() { return []; },
  insertAdjacentHTML(pos, html) { this.innerHTML += html; },
};
g.document = {
  getElementById() { return { addEventListener(e, f) { handlers.push(f); }, onclick: null, style: {}, value: "" }; },
};
g.CHEV = "";
g.BACK_ICON = "";
g.jCard = (o) => (cards.push(o), o);
g.notice = (t, d) => (notes.push([t, d]), undefined);
g.say = () => {};
g.play = () => {};
g.renderStats = () => {};
g.usd = (n) => "$" + Math.round(n).toLocaleString("en-US");
g.openAssets = () => { g.sList.innerHTML = '<div id="assetBank"></div>'; };
g.openSpecialCareers = () => { g.sList.innerHTML = '<div class="sec">Your Job Packs</div><div class="row sp-pack" data-pack="pope"></div>'; };
g.openOccupation = () => {};
g.setTimeout = (f) => { if (typeof f === "function") f(); return 0; };

const oldLog = console.log;
console.log = () => {};
try {
  vm.runInThisContext(fs.readFileSync(path.join(root, "mod/content-packs/horse-farm.js"), "utf8"), { filename: "horse-farm.js" });
} finally {
  console.log = oldLog;
}

const H = window.FL_HORSE;
ok(!!H, "FL_HORSE cargado");
if (!H) {
  console.log("FALLAS: " + fails);
  process.exit(1);
}

// ---- data model
ok(H.LINES.length >= 8, "lineages");
ok(H.RACES.length >= 13, "race calendar");
ok(H.TRAINERS.length === 3, "three trainer levels");
ok(H.JOCKEYS.length === 3, "three jockey levels");
ok(H.EVENTS.length >= 15, "15+ annual events (" + H.EVENTS.length + ")");
ok(H.FARM_LEVELS.length === 3 && H.PLANS.length === 4, "farm levels and training plans");
ok(["Maiden", "Allowance", "Stakes", "Grade 3", "Grade 1", "Triple Crown"].every((l) => H.RACES.some((r) => r.level === l)), "all five levels plus Triple Crown");
ok(typeof H.register === "function", "register present");
ok(H.register("line", { id: "test-line", name: "Test Line", speed: 70, stamina: 70, temperament: 70, size: 70, prestige: 5 }), "register line");
ok(H.register("event", { id: "test-event", weight: 1, run() {} }), "register event");
ok((() => { try { return !!JSON.parse(JSON.stringify(g.state.horse)); } catch (e) { return false; } })(), "state.horse is JSON serializable");

// ---- menu hooks
g.sTitle.textContent = "ASSETS";
g.openAssets();
ok(g.sList.innerHTML.includes("Horse Farm"), "Assets menu row");
g.sTitle.textContent = "";
g.openSpecialCareers();
ok(g.sList.innerHTML.includes("Horse Trainer"), "Special Careers row");

// ---- farm and first horse
const farm = H.buyFarm();
ok(farm && g.state.horse.farm && g.state.horse.farm.level === 1, "buy farm level 1");
ok(g.state.money < 2000000, "farm paid with state.money");
const foal = H.buyHorse({ age: 3, sex: "m" });
ok(!!foal && H.horses().length === 1, "buy a horse");
ok(H.renameHorse(foal.id, "A".repeat(40)).length === 24, "rename capped at 24 characters");
H.renameHorse(foal.id, "Test Runner");

// ---- a training year
foal.age = 3;
foal.form = 60;
H.setPlan(foal.id, "speed");
const spd0 = foal.spd;
g.state.age += 1;
ok(H.tick(true), "year tick runs");
ok(foal.age === 4, "horse ages one year");
ok(foal.spd >= spd0, "speed plan trains speed (" + spd0 + " -> " + foal.spd + ")");
ok(finiteStats(foal), "stats stay finite after training");

// ---- trainer + jockey
const trainer = H.hireTrainer(2);
ok(!!trainer && g.state.horse.trainer.level === 2, "hire trainer level 2");
const jockey = H.hireJockey(2);
ok(!!jockey && g.state.horse.jockey.level === 2, "hire jockey level 2");

// ---- one race per level
for (const level of H.LEVELS) {
  const rc = H.RACES.find((r) => r.level === level);
  ok(!!rc, "race exists for " + level);
  if (!rc) continue;
  foal.age = 5;
  foal.retired = false;
  foal.injury = 0;
  foal.out = 0;
  foal.form = 88;
  foal.health = 95;
  foal.spd = 80;
  foal.sta = 76;
  const before = g.state.money;
  const res = H.race(rc.id, foal.id, "stalker", "patient");
  ok(res && !res.error, level + " race ran" + (res && res.error ? " (" + res.error + ")" : ""));
  if (!res || res.error) continue;
  ok(Number.isFinite(res.place) && res.place >= 1 && res.place <= res.field, level + " finish in range");
  ok(Number.isFinite(res.prize) && res.prize >= 0, level + " prize finite");
  ok(Number.isFinite(before) && Number.isFinite(g.state.money) && g.state.money >= 0, level + " money not negative");
  ok(finiteStats(foal), level + " horse stats finite");
}

// ---- breeding and selling
ok(H.upgradeFarm() === true, "farm upgrade to level 2");
const male = H.buyHorse({ age: 5, sex: "m" });
const female = H.buyHorse({ age: 5, sex: "f" });
ok(!!male && !!female, "buy two parents");
const beforeBreed = H.horses().length;
const baby = H.breed(male.id, female.id, "Baby Test");
ok(!!baby && H.horses().length === beforeBreed + 1, "breeding adds a foal");
ok(baby && finiteStats(baby), "foal stats finite");
const sale = H.sellHorse(baby.id);
ok(Number.isFinite(sale) && sale > 0 && !H.horses().some((x) => x.id === baby.id), "sell a horse");

// ---- every annual event, forced, and every choice callback with no exceptions
let evErrors = 0;
for (const ev of H.EVENTS) {
  const beforeCards = cards.length;
  const r = H.fireEvent(ev.id, true);
  if (r && r.error) { evErrors++; console.log("  FAIL event " + ev.id + ": " + r.error); }
  for (let i = beforeCards; i < cards.length; i++) {
    for (const choice of cards[i].choices || []) {
      if (typeof choice[1] !== "function") continue;
      try { choice[1](); } catch (e) { evErrors++; console.log("  FAIL event choice " + ev.id + ": " + (e && e.message)); }
    }
  }
}
ok(evErrors === 0, "all annual events and their choices run without exceptions");
ok(cleanMoney(), "money stays non-negative after events");
ok(cleanHorses(), "horse stats stay finite after events");
for (let i = 0; i < 3; i++) { g.state.age += 1; H.tick(true); }
ok(g.state.money >= 0 && finiteStats(null), "post-event years are clean");

// ---- 200 multi-year simulations
let simBad = 0;
const plans = ["speed", "stamina", "rest", "mixed"];
for (let s = 0; s < 200 && !simBad; s++) {
  g.state.age = 25 + (s % 10);
  g.state.money = 600000;
  g.state.horse = undefined;
  H.ensure();
  H.buyFarm();
  const pack = [];
  for (let i = 0; i < 2; i++) {
    const hh = H.buyHorse({ age: 3 + i, sex: i ? "f" : "m" });
    if (hh) pack.push(hh);
  }
  for (let y = 0; y < 8; y++) {
    g.state.age += 1;
    for (const hh of pack) H.setPlan(hh.id, plans[(s + y + hh.age) % plans.length]);
    H.tick(true);
    if (!cleanMoney() || !cleanHorses()) { simBad++; break; }
    const alive = H.horses().find((x) => x.owner === "player" && !x.retired && x.age >= 3 && x.age <= 9);
    if (alive) {
      const rc = H.RACES[(s + y) % H.RACES.length];
      H.race(rc.id, alive.id, ["front", "stalker", "closer"][(s + y) % 3], ["push", "patient", "save"][(s + y) % 3]);
    }
    if (!cleanMoney() || !cleanHorses()) { simBad++; break; }
  }
}
ok(simBad === 0, "200 multi-year simulations stay finite and non-negative");

function cleanMoney() {
  return Number.isFinite(g.state.money) && g.state.money >= 0;
}
function finiteStats(hh) {
  if (hh) {
    if (![hh.spd, hh.sta, hh.tmp, hh.health, hh.form].every((v) => Number.isFinite(v) && v >= 0 && v <= 100)) return false;
    if (!Number.isFinite(hh.age) || hh.age < 0) return false;
  }
  return cleanNumbers(g.state.horse);
}
function cleanNumbers(o, seen) {
  seen = seen || new Set();
  if (o == null) return true;
  if (typeof o === "number") return Number.isFinite(o);
  if (typeof o !== "object") return true;
  if (seen.has(o)) return true;
  seen.add(o);
  for (const k of Object.keys(o)) if (!cleanNumbers(o[k], seen)) return false;
  return true;
}
function cleanHorses() {
  if (!cleanNumbers(g.state.horse)) return false;
  return H.horses().every((hh) => finiteStats(hh));
}

console.log(fails ? "FALLAS: " + fails : "TODO OK");
process.exit(fails ? 1 : 0);
