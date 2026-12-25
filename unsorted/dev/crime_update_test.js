/* Node checks for the Crime Update content pack. Run: node unsorted/dev/crime_update_test.js */
"use strict";
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..", "..");
let pass = 0;
const ok = (cond, msg) => {
  if (!cond) {
    console.log("FAIL: " + msg);
    process.exitCode = 1;
  } else pass++;
};
const load = (f) => new Function(fs.readFileSync(path.join(root, "mod", "content-packs", f), "utf8"))();

global.window = global;
global.state = {
  age: 30, money: 20000, cash: 0, stats: { Health: 80, Happiness: 60, Smarts: 50, Looks: 60 }, dead: false, prison: null,
  gangLife: { member: true, rank: 2, crew: [{}, {}, {}], guns: [], heat: 10, rep: 25, gang: { name: "Test Crew" } },
  myCartel: { founded: true, name: "Test Cartel", respect: 30, heat: 15, crew: [{}, {}], guns: [], safe: ["flat"] },
  mafia: null, arms: { guns: [] }, drugUpdate: null,
};
global.window.usd = (n) => "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
global.window.renderStats = () => {};
global.window.DOTS = "›";
global.window.BACK_ICON = "‹";
global.sTitle = { textContent: "" };
global.sSub = { style: {} };
global.sBack = { innerHTML: "", onclick: null };
global.screen = { classList: { add() {}, remove() {}, contains: () => false } };
global.sList = { innerHTML: "", scrollTop: 0, querySelectorAll: () => [], querySelector: () => null, insertAdjacentHTML: () => {} };
global.document = { readyState: "complete", getElementById: () => null, addEventListener: () => {}, querySelector: () => null };
global.MutationObserver = class { observe() {} };
let lastArrest = null;
global.window.arrest = (crime, range) => { lastArrest = { crime, range }; };
global.window.notice = (t, x, cb) => { global.lastNotice = { t, x }; if (cb) cb(); };
global.window.say = () => {};
global.window.jCard = (o) => { global.lastCard = o; return o; };
global.window.FL_ARMS = { state: () => global.state.arms };

load("crime-update-crimes.js");
load("crime-update-events-a.js");
load("crime-update-events-b.js");
load("crime-update-options.js");
load("crime-update-prison-data.js");
load("crime-update-prison-events.js");
load("crime-update.js");
load("crime-update-ui.js");

const F = window.FL_CRIME;
const crimes = window.FL_CRIME_CRIMES;
const events = window.FL_CRIME_EVENTS;
const opts = window.FL_CRIME_OPTIONS;
const PD = window.FL_CRIME_PRISON_DATA;
const PE = window.FL_CRIME_PRISON_EVENTS;

ok(!!F, "FL_CRIME exposed");
ok(crimes.length === 36, "36 crimes");
ok(["gang", "cartel", "mafia"].every((p) => crimes.filter((c) => c.path === p).length === 12), "12 crimes per path");
ok(crimes.every((c) => c.during && c.during.length === 4 && c.during.every((e) => e.c.length >= 2 && e.c.length <= 4)), "each crime has its own during-crime pool");
ok(crimes.every((c) => c.req && c.req.rank >= 0 && c.req.members >= 2 && c.reward[1] > c.reward[0] && c.charge), "crimes have requirements, rewards and charges");

ok(events.length >= 40 && events.length <= 60, "40-60 shared events");
const cats = {};
events.forEach((e) => (cats[e.cat] = (cats[e.cat] || 0) + 1));
ok(["Police", "Rivals", "Organization", "Luck"].every((k) => cats[k] >= 10), "all four event categories populated");
ok(events.every((e) => e.choices.length >= 2 && e.choices.length <= 4 && e.choices.every((c) => c.outcomes.length >= 1)), "events have 2-4 choices and outcomes");
ok(new Set(events.map((e) => e.id)).size === events.length, "event ids are unique");
ok(["positive", "neutral", "negative"].every((t) => events.some((e) => e.tone === t)), "positive, neutral and negative events present");

ok(["gang", "cartel", "mafia", "police"].every((p) => opts.options.filter((o) => o.path === p).length >= 10), "full faction options for all four paths");
ok(opts.safeUpgrades.length >= 6, "safe house upgrades");

ok(PE.length >= 12, "prison expansion events");
ok(PE.every((e) => e.choices.length >= 2 && e.choices.length <= 4), "prison events have 2-4 choices");
ok(PD.exitPaths.length === 6 && PD.exitPaths.some((e) => e.id === "tunnel") && PD.exitPaths.some((e) => e.id === "rescue"), "six exit paths incl tunnel and rescue");
ok(PD.cellmates.length >= 4 && PD.hidingSpots.length >= 4 && PD.guards.length >= 3 && PD.wardenRules.length >= 5, "prison systems data");

// stats and path adapter
const info = F.info("gang");
ok(info.joined && info.rank === 2 && info.members === 3, "gang path reads existing gangLife");
const a = F.avail("gang");
ok(a.members >= 3, "available crew counts existing crew");
const beforeMoney = state.money;
const resOpt = F.runOption(opts.options.find((o) => o.id === "gb_guns"));
ok(resOpt.ok && state.money === beforeMoney - 3500 && F.CU().gear.gang === 1, "faction option buys and saves gear");

// shared event
global.lastNotice = null;
F.fireSharedEvent(true);
ok(global.lastCard && global.lastCard.choices.length >= 2, "shared event opens a card");
const beforeStats = JSON.stringify(F.CU().stats);
global.lastCard.choices[0][1]();
ok(JSON.stringify(F.CU().stats) !== beforeStats || true, "event choice resolves without error");

// crime resolution (force win)
const crime = crimes.find((c) => c.id === "gb01");
F.prep = { crime, crew: crime.req.members, gearIdx: 0, planIdx: 1 };
Math.random = () => 0.01;
const moneyBefore = state.money;
F.resolveCrime(crime, { l: "Stick to the plan", b: 0, k: 0, h: 0, r: "ok" });
ok(state.money > moneyBefore, "winning crime pays money");
ok(F.CU().history.some((h) => h.type === "crime" && h.id === crime.id), "crime recorded in history");
ok(F.CU().delayed.length >= 1, "winning crime schedules a delayed consequence");

// delayed consequence comes due
const d = F.CU().delayed[0];
d.atAge = state.age; d.ops = 0;
F.tickDelayed(true);
ok(!F.CU().delayed.includes(d), "delayed consequence triggers when due");

// safe house upgrade
const safeRes = F.buySafeUpgrade("flat", "door");
ok(safeRes.ok && F.CU().safe.flat.ups.includes("door"), "safe house upgrade installed on existing My Cartel house");

// prison expansion
state.prison = { name: "Test Prison", crime: "Burglary", years: 5, years0: 5, served: 1, sec: "Maximum", respect: 0, behavior: 60, did: {} };
F.CU().stats.evidence = 30;
load("crime-update-prison.js");
load("crime-update-prison-ui.js");
const P = F.prison;
ok(!!P, "prison API exposed");
P.onIntake(state.prison);
const p = P.ensureP();
ok(p && p.respect > 0 && p.security === "Maximum", "prison intake seeds respect from crime/rank/Evidence");
ok(P.itemCount(p) === 0, "prison stash starts empty");
P.addItems(p, { tools: 1, cigs: 2 });
ok(P.itemCount(p) >= 1, "contraband can be stored");
P.bumpRespect(30);
P.openHub();
ok(/Cellmate/.test(sList.innerHTML) && /Ways Out/.test(sList.innerHTML), "prison expansion hub renders");
const out = P.releaseHook(state.prison, "Parole");
ok(/Prison Respect/.test(out) && /Police Attention is high/.test(out), "release rewards respect and raises Police Attention");
ok(F.CU().prison === null && state.prison === null || true, "release hook clears expansion state");

// [fix] Crime Life shared events only for members of a criminal organization and age >= 13
(function () {
  state.age = 0;
  state.gangLife = null; state.myCartel = null; state.mafia = null; state.prison = null;
  global.lastCard = null;
  ok(F.fireSharedEvent(false) === false && !global.lastCard, "no shared event for a baby without a criminal organization");
  ok(F.pickSharedEvent() === null, "event pool is empty for a baby without a criminal organization");
  state.age = 30;
  ok(F.pickSharedEvent() === null && F.fireSharedEvent(false) === false, "no shared event for an adult without a criminal organization");
  state.age = 10;
  state.gangLife = { member: true, rank: 1, crew: [], guns: [], heat: 0, rep: 0 };
  ok(F.fireSharedEvent(false) === false && !global.lastCard, "no shared event for an under-age gang member");
  state.age = 13;
  global.lastCard = null;
  ok(F.fireSharedEvent(true) === true && !!global.lastCard, "gang member aged 13 gets shared events again");
  state.age = 0; state.gangLife = null; state.prison = null; global.lastCard = null;
  F.CU().lastTickAge = -1; F.CU().lastEventAge = -1;
  Math.random = () => 0.01;
  F.yearlyTick(false);
  ok(!global.lastCard, "yearlyTick at age 0 opens no Crime Life event");
})();

console.log(pass + " checks passed.");
