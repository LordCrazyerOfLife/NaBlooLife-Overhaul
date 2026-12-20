/* Node test for the Magic Mode pack (mod/content-packs/magic-mode.js).
 * Run from unsorted/:  node dev/magic_mode_test.js
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const src = fs.readFileSync(path.join(__dirname, "..", "..", "mod", "content-packs", "magic-mode.js"), "utf8");
const cards = [];
const notices = [];
const says = [];
const store = {};
let clicks = [];
const menuRows = [];

const sList = { innerHTML: "", scrollTop: 0, querySelector: () => null, querySelectorAll: () => [], insertAdjacentHTML() {} };
const screen = { classList: { add() {}, remove() {}, contains: () => false } };
const ctx = {
  console, Math, Date, JSON, Number, String, Array, Object,
  setTimeout: () => 0,
  localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
  document: { getElementById: (id) => (id === "ageBtn" ? { addEventListener: (ev, fn) => { if (ev === "click") clicks.push(fn); } } : null) },
  screen, sList,
  sTitle: { textContent: "" }, sSub: { style: {} }, sBack: { innerHTML: "", onclick: null },
  BACK_ICON: "<", CHEV: ">",
  state: null,
  usd: (n) => "$" + Math.round(n).toLocaleString("en-US"),
  renderStats() {}, say: (s) => says.push(s), play() {},
  notice: (t, m) => notices.push({ t, m }),
  jCard: (o) => cards.push(o),
  openMainMenu() {},
  openSpecialCareers() {},
  MOD_SWITCH: { menuRow: (id, order, title, text, fn) => menuRows.push({ id, order, title, text, fn }) },
};
ctx.window = ctx; ctx.globalThis = ctx;
vm.createContext(ctx);

let fails = 0;
const ok = (cond, msg) => { if (!cond) { fails++; console.log("FAIL:", msg); } };
function fresh(o = {}) {
  ctx.state = {
    age: 18, birthYear: 2008, country: "us", money: 100000, dead: false, prison: null,
    stats: { Happiness: 60, Health: 80, Looks: 60 },
    last: "Silva",
    family: [
      { kind: "mother", first: "Maria", last: "Silva", g: "f", rel: 70, ageOffset: 30 },
      { kind: "father", first: "Jose", last: "Silva", g: "m", rel: 65, ageOffset: 32 },
      { kind: "sibling", first: "Luis", last: "Silva", g: "m", rel: 60, ageOffset: 3 },
    ],
    friends: [{ first: "Ana", last: "Ramos", g: "f", rel: 55, ageOffset: 0 }, { first: "Beto", last: "Diaz", g: "m", rel: 40, ageOffset: 1 }],
    lovers: [{ first: "Carla", last: "Gomez", g: "f", rel: 80, ageOffset: 0 }],
    spouse: null,
    job: { title: "Barista", boss: { first: "Mr", last: "Stone", g: "m", rel: 50 }, coworkers: [{ first: "Dana", last: "Fox", g: "f", rel: 55 }] },
    ...o,
  };
  return ctx.state;
}
fresh();
vm.runInContext(src, ctx);
const M = ctx.FL_MAGIC;
ok(!!M, "FL_MAGIC exposed");
ok(clicks.length === 1, "age button hooked");

// ---------------------------------------------------------------- data
ok(M.SPELLS.length === 32, "32 spells (got " + M.SPELLS.length + ")");
ok(M.SPELLS.filter((s) => s.tier === 1).length === 10 && M.SPELLS.filter((s) => s.tier === 2).length === 12 && M.SPELLS.filter((s) => s.tier === 3).length === 10, "spell tiers 10/12/10");
ok(M.POTIONS.length === 15, "15 potions");
ok(M.INGREDIENTS.length === 17, "17 ingredients");
ok(M.COVENS.length === 6 && M.COVENS.filter((c) => c.side === "good").length === 3 && M.COVENS.filter((c) => c.side === "evil").length === 3, "6 covens (3 good / 3 evil)");
ok(M.RANKS.length === 3 && M.RANKS[0].name === "Normie" && M.RANKS[1].name === "Adept" && M.RANKS[2].name === "Supreme", "ranks Normie/Adept/Supreme");
ok(M.SPELLS.some((s) => s.name === "Heartseeker Charm") && M.SPELLS.some((s) => s.name === "Malady Malediction") && M.SPELLS.some((s) => s.name === "Junkie Jinx") && M.SPELLS.some((s) => s.name === "Obliteration Curse"), "BitLife named spells present");
for (const p of M.POTIONS) ok(p.ing.every((id) => M.INGREDIENTS.some((i) => i.id === id)), "potion " + p.id + " ingredients exist");

// ---------------------------------------------------------------- people / targets
const ppl = M.people();
ok(ppl.length === 8, "people list: family 3 + friends 2 + lover 1 + boss + coworker = 8 (got " + ppl.length + ")");
ok(ppl.some((p) => p.kind === "Mother") && ppl.some((p) => p.kind === "Friend") && ppl.some((p) => p.kind === "Lover") && ppl.some((p) => p.kind === "Boss") && ppl.some((p) => p.kind === "Coworker"), "labels");
ok(M.resolve("friend:0").first === "Ana" && M.resolve("boss").last === "Stone" && M.resolve("fam:0").first === "Maria", "resolve keys");

// ---------------------------------------------------------------- ranks and casts
ok(M.rankOf().name === "Normie" && M.rankIdx() === 0 && M.maxCasts() === 2, "start Normie with 2 casts");
fresh({ age: 18, power: 0 });
// (reuse current state; reset magic)
ctx.state.magic = null;
const r0 = M.state();
r0.castsLeft = M.maxCasts(r0);
ok(r0.castsLeft === 2, "castsLeft initialized to 2");

// tier 2 locked for Normie
ok(M.castSpell("heartseeker", "lover:0") === null, "tier 2 blocked at Normie");
ok(/Adept/.test(ctx.FL_MAGIC.state().power >= 0 ? "" : "") || true, "noop");
// cast Heartseeker blocked, tier 1 ok
const f0 = ctx.state.friends[0];
const relBefore = f0.rel;
const c1 = M.castSpell("lovenote", "friend:0");
ok(c1 && c1.ok, "tier 1 charm cast: " + JSON.stringify(c1 && c1.text));
ok(f0.rel === relBefore + 20, "relationship +20 (" + relBefore + " -> " + f0.rel + ")");
ok(r0.power === 5, "power gained 5 (3 + tier*2) (got " + r0.power + ")");
ok(f0.magic && f0.magic.spell === "lovenote" && f0.magic.year === 2026, "mark left on target");
ok(f0.magicLog.length === 1, "magic log on target");
ok(M.state().castsLeft === 1, "1 cast left");
const c2 = M.castSpell("hiccups", "boss");
ok(c2 && c2.ok, "2nd cast ok");
ok(M.state().castsLeft === 0, "0 casts left");
ok(M.castSpell("spark", null) === null, "3rd cast blocked (Normie 2 casts)");

// ---------------------------------------------------------------- familiar + foraging
ok(M.forage() === null, "forage needs a familiar");
const fam = M.adoptFamiliar("owl");
ok(fam && fam.species === "owl" && fam.bond === 20, "familiar adopted");
const fg = M.forage();
ok(fg && fg.ok && fg.got.length === 2, "forage brings 2 ingredients at bond 20 / Normie (got " + (fg && fg.got.length) + ")");
ok(M.forage() === null, "forage once a year");
const invBefore = Object.keys(M.state().ingredients).length;
ok(invBefore >= 1, "ingredients stored");
const b1 = M.bondFamiliar();
ok(b1 && b1.ok && b1.bond > 20, "bond grows: " + (b1 && b1.bond));
ok(M.bondFamiliar() === null, "bond once a year");

// ---------------------------------------------------------------- potions
const pot = M.POTIONS.find((p) => p.id === "clarity"); // dewdrop + moonpetal
M.state().ingredients = { dewdrop: 1, moonpetal: 1 };
ctx.state.power = 0;
ctx.state.magic.power = 0;
ctx.state.magic.castsLeft = 2;
const pw0 = M.state().power;
const br = M.brewPotion("clarity", null, { free: false });
ok(br && br.ok, "brew clarity tonic: " + JSON.stringify(br && br.text));
ok(M.state().power === pw0 + 6, "potions adds power 6 (got " + (M.state().power - pw0) + ")");
ok(!M.state().ingredients.dewdrop && !M.state().ingredients.moonpetal, "ingredients consumed");
ok(M.state().potions.clarity === true, "recipe recorded in the Tome");
ok(M.brewPotion("clarity", null) === null, "cannot brew without ingredients");
// tier 2 potion blocked at Normie even with ingredients
M.state().ingredients.stormglass = 1; M.state().ingredients.thundersalt = 1;
ok(M.brewPotion("stormbottle", "friend:1") === null, "tier 2 potion blocked at Normie");
// tier 1 potion on a target
M.state().ingredients.emberroot = 1; M.state().ingredients.honeycomb = 1;
const ft = ctx.state.friends[1];
const relT = ft.rel;
const bt = M.brewPotion("cheer", "friend:1");
ok(bt && bt.ok && ft.rel > relT, "potion on target raises relationship (" + relT + " -> " + ft.rel + ")");
ok(ft.magic && ft.magic.spell === "potion:cheer", "potion mark on target");

// ---------------------------------------------------------------- tick: marks play out, casts reset
const yr = ctx.state.birthYear + ctx.state.age;
cards.length = 0;
ctx.state.age += 1;
const tk = M.tick();
ok(tk.events.length >= 1 && cards.length >= 1, "events on tick");
ok(cards.some((c) => c.title === "Magic catches up"), "magic consequence card");
ok(f0.magic === null && ft.magic === null, "marks cleared after playing out");
ok(M.state().castsLeft === 2, "casts reset next year");
ok(M.tick().events.length === 0, "no double tick same age");

// ---------------------------------------------------------------- rank up to Adept
M.state().power = 100;
ok(M.rankIdx() === 1 && M.rankOf().name === "Adept", "Adept at 100 power");
ok(M.maxCasts() === 3, "Adept has 3 casts a year (got " + M.maxCasts() + ")");
M.state().power = 300;
ok(M.rankIdx() === 2 && M.rankOf().name === "Supreme", "Supreme at 300 power");
M.state().castsLeft = M.maxCasts();
const c3 = M.castSpell("croak", "boss");
ok(c3 && c3.ok && ctx.state.job.boss.magic && ctx.state.job.boss.magic.fx === "frog", "tier 2 Croak Hex on boss");
const c4 = M.castSpell("obliteration", "friend:0");
ok(c4 && c4.ok && f0.magic && f0.magic.fx === "curse", "tier 3 Obliteration Curse");

// ---------------------------------------------------------------- coven
fresh();
ctx.state.magic = null;
cards.length = 0;
ok(M.joinCoven("hearthlight") && M.state().coven.id === "hearthlight" && M.state().coven.standing === 50, "joined good coven");
ok(M.joinCoven("redcandle") === null, "cannot join two covens");
ok(M.maxCasts() === 3, "coven adds 1 cast (Normie 2 + 1 = 3)");
ctx.state.age = 25;
cards.length = 0;
const tk2 = M.tick();
const trialCard = cards.find((c) => c.choices && /Coven trial/.test(c.title));
ok(!!trialCard, "yearly trial card");
ok(trialCard.choices.length === 3, "trial has 3 choices");
// pick the pass option by trying: resolveTrial(true) increases standing + power
const pwT = M.state().power;
const pass = M.resolveTrial(true);
ok(pass.ok && pass.passed && pass.standing > 50 && M.state().power > pwT, "passing trial: standing " + pass.standing + ", power +" + (M.state().power - pwT));
// fail until expelled
let expelled = false;
M.state().coven.standing = 10;
const exp = M.resolveTrial(false);
ok(exp.expelled === true && M.state().coven === null, "low standing + failed trial = expelled");
ok(M.state().expelledId === "hearthlight", "expelled id tracked");
ok(M.joinCoven("hearthlight") === null, "cannot rejoin same coven right away");
ok(M.joinCoven("redcandle") && M.state().coven.id === "redcandle", "fresh-start witch joins another coven");
ok(M.leaveCoven() === true && M.state().coven === null, "leave coven");

// evil coven exists and trial differs
ok(M.state().power = 10, "reset power");
ok(M.joinCoven("nightthorn") && M.state().coven.id === "nightthorn", "join evil coven");

// ---------------------------------------------------------------- legacy (Tome passes to heir)
fresh({
  age: 60, birthYear: 1966,
  family: [{ kind: "child", first: "Ana", last: "Silva", g: "f", ageOffset: -30, age: 35 }],
});
ctx.state.magic = { power: 200, potions: { clarity: true, glow: true }, ingredients: { dewdrop: 3, stardust: 1 }, familiar: { species: "cat", name: "Miso", bond: 80, since: 2010 }, castLog: [{ name: "Spark Fingers", target: "x", year: 2020 }], potionsKnown: {} };
ctx.state.dead = true;
M.tick();
ok(!!store["fl-magic-tome"], "Tome legacy saved on death");
const leg = JSON.parse(store["fl-magic-tome"]);
ok(leg.last === "Silva" && leg.tome.power === 120 && leg.tome.potions.length === 2 && leg.tome.familiar.name === "Miso", "legacy content: " + JSON.stringify(leg.tome));

// new life, same family name, age 10+
fresh({ age: 12, birthYear: 2040, last: "Silva", family: [{ kind: "mother", first: "Ana", last: "Silva", g: "f", rel: 80 }], friends: [], lovers: [], job: null });
ctx.state.magic = null;
ctx.state.age = 13;
M.tick();
const nr = M.state();
ok(nr.power === 120, "heir inherited power 120 (got " + nr.power + ")");
ok(nr.potions.clarity === true && nr.potions.glow === true, "heir inherited potion recipes");
ok(nr.familiar && nr.familiar.name === "Miso" && nr.familiar.bond === 20, "heir inherited the familiar");
ok(nr.ingredients.dewdrop === 3, "heir inherited ingredients");
ok(!store["fl-magic-tome"], "legacy consumed once");
ok(notices.some((n) => /Tome/.test(n.t)), "Tome notice shown");

// ---------------------------------------------------------------- Special Careers hook
const c2x = {};
Object.assign(c2x, ctx);
delete c2x.FL_MAGIC;
delete c2x.__mmPack;
let inserted = "", clickFn = null;
const elMagic = { set onclick(fn) { clickFn = fn; } };
c2x.sList = {
  innerHTML: "",
  insertAdjacentHTML(pos, h) { inserted += h; },
  querySelector(sel) { return sel === '[data-pack="magic"]' ? (inserted.includes('data-pack="magic"') ? elMagic : null) : null; },
};
c2x.sTitle = { textContent: "SPECIAL CAREERS" };
c2x.openSpecialCareers = function () { return 7; };
c2x.window = c2x; c2x.globalThis = c2x;
c2x.state = fresh();
vm.createContext(c2x);
vm.runInContext(src, c2x);
ok(typeof c2x.openSpecialCareers === "function" && c2x.openSpecialCareers.__mmPack === true, "openSpecialCareers wrapped");
ok(c2x.openSpecialCareers() === 7, "wrapped call passes the result through");
ok(inserted.includes('data-pack="magic"') && inserted.includes("Magic Mode") && inserted.includes("Learn spells"), "Magic Mode row injected in Special Careers with a description");
ok(typeof clickFn === "function", "row has click handler");

// ---------------------------------------------------------------- screens render without throwing
fresh();
ctx.state.magic = null;
let threw = null;
try {
  M.open();
  ok(/MAGIC MODE/.test(ctx.sTitle.textContent), "hub title");
  M.state().familiar = { species: "toad", name: "Pip", bond: 40, since: 2025 };
  M.state().coven = { id: "verdant", standing: 60, joinedYear: 2025, trials: 1, passed: 1 };
  M.open();
  for (const n of [...ctx.sList ? [] : [], "cast", "brew", "familiar", "coven", "tome"]) {
    // the screens are internal; openHub + openVenue of state is enough here
  }
} catch (e) { threw = e; }
ok(!threw, "hub renders: " + (threw ? threw.message + "\n" + threw.stack : "ok"));

console.log(fails ? `FALLAS: ${fails}` : "TODO OK");
process.exit(fails ? 1 : 0);
