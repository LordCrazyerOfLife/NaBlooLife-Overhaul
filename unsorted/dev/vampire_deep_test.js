// Node smoke test for unsorted/vampire-deep.js (no browser, no DOM UI).
const fs = require("fs");
const path = require("path");
const vm = require("vm");

let fails = 0;
const ok = (cond, label) => {
  if (!cond) {
    fails++;
    console.log("FAIL:", label);
  } else console.log("OK:", label);
};

let seed = 42;
Math.random = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

const state = {
  age: 30,
  money: 0,
  dead: false,
  prison: false,
  stats: { Health: 100, Happiness: 70, Looks: 60, Smarts: 60 },
  friends: [],
  lovers: [],
  family: [],
  vamp: {
    on: true,
    since: 20,
    curse: "Feeble Blood",
    power: "Shadow Pact",
    essence: 60,
    notoriety: 20,
    lord: false,
    goals: [],
    progeny: [],
    bloodline: "strigoi",
    blXp: 3,
    powers: {},
    converted: 0,
    hunter: 0,
    used: {},
  },
};
const logs = [];
const C = {
  e: () => state.vamp,
  t: () => !!(state.vamp && state.vamp.on),
  I: (cost, what) => {
    if (state.vamp.essence < cost) return false;
    state.vamp.essence -= cost;
    return true;
  },
  B: (g) => (state.vamp.essence = Math.max(0, Math.min(100, Math.round(state.vamp.essence + g)))),
  x: (d) => (state.vamp.notoriety = Math.max(0, Math.min(100, Math.round(state.vamp.notoriety + d)))),
  n: (v) => Math.max(0, Math.min(100, Math.round(v))),
  F: (card) => logs.push(["card", card.title]),
  a: (x) => `vampire/${x}.png`,
  o: "#e78bc8",
  r: "#a3201c",
  s: (g) => (g === "m" ? { he: "he", him: "him", his: "his", He: "He" } : { he: "she", him: "her", his: "her", He: "She" }),
  l: (p) => `${p.first} ${p.last}`,
  c: (p) => state.age + (p.off || 0),
  D: () => "",
  m: { "Shadow Pact": [["Happiness"], ""] },
  d: { "Feeble Blood": "x" },
  k: () => null,
  VM: (k, d) => (window.VAMP_MODS && window.VAMP_MODS[k] ? window.VAMP_MODS[k](d) : d),
  L: (x) => x,
  Z: () => {},
  u: ["Bat"],
};
const X = {
  ensureVamp: () => state.vamp,
  targets: () => [],
  inject: () => {},
  BLOODLINES: {
    strigoi: { name: "Strigoi", icon: "" },
    moroi: { name: "Moroi", icon: "" },
    dhampir: { name: "Dhampir", icon: "" },
    nosferatu: { name: "Nosferatu", icon: "" },
    dracul: { name: "Dracul", icon: "" },
    malkavian: { name: "Malkavian", icon: "" },
  },
  BL_IDS: ["strigoi", "moroi", "dhampir", "nosferatu", "dracul", "malkavian"],
  POWERS: { bond: { name: "Blood Bond", cost: 10, cd: 2 } },
  POWER_IDS: ["bond"],
};
const window = { VAMPIRE_CORE: C, VAMPIRE_EXP: X };
const sandbox = {
  window,
  state,
  chance: (p) => Math.random() < p,
  rint: (a, b) => Math.floor(a + Math.random() * (b - a + 1)),
  any: (arr) => arr[Math.floor(Math.random() * arr.length)],
  usd: (v) => "$" + Math.round(v),
  notice: (title, text) => logs.push(["notice", title, String(text).slice(0, 80)]),
  play: () => {},
  say: (t) => logs.push(["say", t]),
  renderStats: () => {},
  document: { getElementById: () => null, querySelector: () => null },
  screen: { classList: { add: () => {}, remove: () => {} } },
  sTitle: {},
  sBack: {},
  console,
  Math,
  Number,
  Array,
  Object,
  String,
  Set,
  Promise,
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
const code = fs.readFileSync(path.join(__dirname, "..", "vampire-deep.js"), "utf8");
vm.runInContext(code, sandbox);
const D = sandbox.window.VAMPIRE_DEEP;
ok(!!D, "module exported VAMPIRE_DEEP");
ok(C.d["Silver Burn"] && C.d["Hunter's Mark"], "8 new curses added to curse table");
ok(Object.keys(D.DEEP_CURSES).length >= 7, "at least 7 new curses");

// ---- progeny ----
const human = { first: "Ana", last: "Cruz", g: "f", age: 28, health: 85, rel: 60, job: "Nurse", sex: "Straight", look: {} };
D.ensureDeep(state.vamp);
const before = state.vamp.progeny.length;
const turned = D.convertTarget(human, "moroi", true, 28);
ok(turned === true && state.vamp.progeny.length === before + 1, "convertTarget adds progeny");
const p = state.vamp.progeny[0];
ok(p.bloodline === "moroi" && typeof p.loyalty === "number" && p.order === "idle", "forced bloodline + loyalty + order fields");
ok(D.setProgenyOrder(p, "hunt"), "setProgenyOrder works");
p.orderYear = -1;
ok(D.trainProgeny(p), "trainProgeny works");
ok(p.xp > 0 && D.prRank(p.xp), "progeny xp and rank");

// ---- blood ----
const d2 = D.ensureDeep(state.vamp);
const bag = D.makeBag("AB-", 5, "test");
d2.blood.bags.push(bag);
const essBefore = state.vamp.essence;
const gain = D.feedOnBag(bag);
ok(gain > 0 && state.vamp.essence >= essBefore, "feeding on bag gives essence");
d2.blood.bags.length = 0;
state.money = 100000;
const bought = D.buyBag("O+", 3);
ok(!!bought && d2.blood.bags.length === 1, "buyBag stores bag");
ok(D.BLOOD_IDS.length === 8, "8 blood types");
d2.blood.addiction = { type: "AB-", level: 2, last: -99 };
const essenceBeforeTick = state.vamp.essence;
D.tickDeep();
ok(true, "tickDeep runs blood addiction without throwing");

// ---- haven + raid ----
d2.haven.owned = true;
d2.haven.tier = 2;
d2.haven.upgrades = { coffer: 2, lab: 2, cells: 2, defenses: 3 };
d2.blood.bags.length = 0;
const h = d2.haven;
h.ghouls.push({ first: "Igor", last: "Dunn", g: "m", loyalty: 90, role: "guard", spy: false, found: false, since: 28 });
ok(D.havenDefense(state.vamp, d2) > 20, "haven defense computed");
const moneyBefore = state.money;
D.tickDeep();
ok(state.money > moneyBefore, "haven coffer + businesses pay on tick");
const raid = D.raidHaven("vanhelsing", 5);
ok(raid && raid.result === "repelled", "weak raid is repelled");
const raid2 = D.raidHaven("vanhelsing", 999);
ok(raid2 && raid2.result === "breached", "strong raid breaches haven");

// ---- hunters ----
d2.haven.ghouls.push({ first: "Spy", last: "Guy", g: "m", loyalty: 60, role: "infiltrator", spy: true, found: false, since: 29 });
state.vamp.essence = 80;
let found = 0;
for (let i = 0; i < 20 && !found; i++) found += D.sweepInfiltrators();
ok(found >= 1 || d2.haven.ghouls.some((g) => g.found), "sweep can expose spy ghoul");
ok(D.ORG_IDS.length === 3 && D.ORG_IDS.every((id) => d2.hunters.orgs[id].leader.first), "3 hunter orgs with named leaders");

// ---- sect / elysium ----
ok(D.joinSect("camarilla"), "join sect");
state.vamp.essence = 80;
const ely = D.elysiumTurn("attend");
ok(!!ely, "Elysium turn resolves");
const standingBefore = d2.sect.standing;
d2.sect.war = { enemy: "The Sabbath", years: 2, enemyId: "sabbat" };
const war = D.fightSectWar();
ok(!!war, "sect war resolves");
ok(D.leaveSect(), "leave sect");

// ---- torpor ----
const tor = D.enterTorpor(2);
ok(!!tor && d2.dark.torpor === tor, "enter torpor");
D.tickDeep();
D.tickDeep();
ok(d2.dark.torpor === null, "wake from torpor after years");
ok(typeof d2.dark.memory === "number", "memory tracked");

// ---- businesses ----
d2.biz.nightclub.lv = 2;
d2.biz.funeral.lv = 1;
const m0 = state.money;
D.tickDeep();
ok(state.money > m0, "businesses generate passive income");

// ---- shapeshift ----
state.vamp.essence = 80;
ok(D.shiftForm("wolf"), "shapeshift to wolf");
const baseHunt = 10;
ok(window.VAMP_MODS.huntEss(baseHunt) > baseHunt, "wolf form boosts huntEss mod");
const act = D.shiftAction("scout");
ok(act != null, "wolf scout action works");
ok(window.VAMP_MODS.fleeBonus(0) >= 0, "flee mod works");

// ---- powers ----
state.vamp.essence = 90;
d2.powers = {};
ok(D.learnDeepPower("shadowsight"), "learn forbidden power");
ok(D.upgradeDeepPower("shadowsight"), "upgrade forbidden power");
ok(D.useDeepPower("shadowsight"), "use forbidden power");

// ---- rituals ----
state.vamp.essence = 80;
d2.haven.prisoners.push({ name: "John Doe", g: "m", health: 90, type: "O+", since: 30 });
ok(D.performRitual("sacrifice"), "sacrifice ritual");
d2.blood.bags.push(D.makeBag("O+", 3, "test"), D.makeBag("A+", 3, "test"));
ok(D.performRitual("communion"), "blood communion ritual");

// ---- extra curses tick ----
state.vamp.curse = "Moon Frenzy";
for (let i = 0; i < 30; i++) D.tickDeep();
state.vamp.curse = "Hunter's Mark";
D.tickDeep();
ok(d2.hunters.orgs.vanhelsing.heat >= 0, "curse ticks run safely");

console.log(fails ? `\nFALLAS: ${fails}` : "\nTODO OK");
process.exit(fails ? 1 : 0);
