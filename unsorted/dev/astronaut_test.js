/* Node checks for the Astronaut career pack. Run: node unsorted/dev/astronaut_test.js */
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
  age: 16, money: 10000, cash: 0, dead: false, prison: null, felony: true,
  stats: { Health: 50, Happiness: 60, Smarts: 40, Looks: 60 },
  degrees: [],
  job: null,
};
global.window.usd = (n) => "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
global.window.renderStats = () => {};
global.window.syncProfile = () => {};
global.window.say = () => {};
global.window.notice = (t, x, cb) => { global.lastNotice = { t, x }; if (cb) cb(); };
global.window.jCard = (o) => { global.lastCard = o; return o; };
global.window.play = () => {};
global.window.openOccupation = () => { global.lastScreen = "occupation"; };
global.window.openSpecialCareers = () => { sTitle.textContent = "SPECIAL CAREERS"; sList.innerHTML = '<div class="row sp-pack" data-pack="x">x</div>'; };
global.window.openJobScreen = () => { global.lastScreen = "job"; };
global.DOTS = "›";
global.BACK_ICON = "‹";
global.CHEV = "";
global.HELP = "";
global.sTitle = { textContent: "" };
global.sSub = { style: {} };
global.sBack = { innerHTML: "", onclick: null };
global.screen = { classList: { add() {}, remove() {}, contains: () => false } };
const ageBtn = { addEventListener() {} };
global.sList = {
  innerHTML: "", scrollTop: 0,
  querySelector: () => null,
  querySelectorAll: () => [],
  insertAdjacentHTML(pos, html) {
    if (pos === "beforebegin" || pos === "afterbegin") global.sList.innerHTML = html + global.sList.innerHTML;
    else global.sList.innerHTML += html;
  },
};
global.document = {
  readyState: "complete",
  getElementById: (id) => (id === "ageBtn" ? ageBtn : null),
  addEventListener: () => {},
  querySelector: () => null,
};
global.window.FL_CAREERS = {
  base: true,
  list: () => [],
  canStart: () => true,
};

load("astronaut-data.js");
load("astronaut.js");
load("astronaut-ui.js");

const A = window.FL_ASTRONAUT;
const D = window.FL_ASTRONAUT_DATA;
ok(!!A && !!D, "engine and data exposed");
ok(A.RANKS.length === 5 && A.RANKS[0].t === "Astronaut Cadet" && A.RANKS[4].t === "Astronaut General", "five astronaut ranks");
ok(A.TRAINING.length === 8 && A.TRAINING.every((t) => t.gain > 0), "eight training drills");
ok(A.MISSIONS.length === 11 && A.MISSIONS.some((m) => m.id === "mars_land" && m.mars), "eleven missions including Mars landing");
ok(A.PRE_FLIGHT.length >= 4 && A.FLIGHT_EVENTS.length >= 8 && A.CAREER_EVENTS.length >= 6, "mission and career events present");
ok(A.PRE_FLIGHT.every((e) => e.c && e.c.length >= 2) && A.FLIGHT_EVENTS.every((e) => e.c && e.c.length >= 2), "events have choices");
ok(A.CAREER_EVENTS.every((e) => e.c && e.c.length >= 2), "career events have choices");

// requirements gate
const req0 = A.requirements();
ok(!req0.ok, "underage, no degree, low stats and felony fail requirements");
ok(!A.attemptApplication().ok, "cannot apply while unqualified");
A.openSpaceCenter();
ok(sTitle.textContent === "ASTRONAUT" && /Apply to the Astronaut Corps/.test(sList.innerHTML) && /✗/.test(sList.innerHTML), "space center screen shows requirements");

// qualify
state.age = 22; state.felony = false; state.degrees = [{ prog: "uni", major: "Biology" }];
state.stats = { Health: 80, Happiness: 70, Smarts: 78, Looks: 60 };
ok(A.requirements().ok, "qualified applicant passes");
ok(A.applyChance() > 0.5, "acceptance chance is reasonable");
const oldRandom = Math.random;
Math.random = () => 0.01;
const app = A.attemptApplication();
ok(app.ok && app.accepted, "application accepted on good roll");
ok(!A.attemptApplication().ok, "cannot apply twice in the same year");
ok(A.joinAstronaut(), "joins astronaut corps");
const p = A.A();
ok(p.active && state.job && state.job.astronaut && state.job.c === "Space Agency", "state.job set to astronaut");
ok(state.job.t === "Astronaut Cadet" && state.job.pay === 62351 && state.job.icon === "special/astronaut.png", "job title, pay and icon set");
ok(window.FL_CAREERS.list().includes("Astronaut"), "FL_CAREERS lists astronaut");
ok(!window.FL_CAREERS.canStart("Illegal Street Racer"), "one career at a time blocks another career while astronaut is active");

// job screen wrapper and special row
window.openJobScreen();
ok(sTitle.textContent === "ASTRONAUT" && /Training/.test(sList.innerHTML) && /Missions/.test(sList.innerHTML), "openJobScreen opens astronaut career hub");
sTitle.textContent = "SPECIAL CAREERS";
sList.innerHTML = '<div class="row sp-pack" data-pack="x">x</div>';
A.injectSpecialRow();
ok(/data-pack="astronaut"/.test(sList.innerHTML) && !/data-pack="astronaut"[^>]*dis/.test(sList.innerHTML), "Special Careers row enabled");

// training
Math.random = () => 0.5;
const t1 = A.train("gym"); const t2 = A.train("sim"); const t3 = A.train("science");
ok(t1.ok && t2.ok && t3.ok, "three training sessions allowed per year");
const t4 = A.train("comms");
ok(!t4.ok && /3 training/.test(t4.msg), "fourth training session blocked in same year");
ok(p.training >= 40, "training rises from sessions");
A.openTraining();
ok(sTitle.textContent === "TRAINING" && /Physical training/.test(sList.innerHTML), "training screen renders");
A.openMissions();
ok(sTitle.textContent === "MISSIONS" && /Suborbital test flight/.test(sList.innerHTML), "missions screen renders");

// mission success
Math.random = () => 0.01;
const sub = A.MISSIONS.find((m) => m.id === "suborbital");
const evs = A.missionEvents(sub);
ok(evs.length === 2, "mission picks pre-flight and flight events");
const beforeMoney = state.money;
const mres = A.resolveMission(sub, [evs[0].c[0], evs[1].c[0]]);
ok(mres.ok && mres.success, "suborbital mission succeeds on good roll");
ok(state.money > beforeMoney, "mission pays bonus");
ok(p.missions === 1 && p.patches.includes(sub.name) && p.medals.includes("Wings"), "mission counted, patch and award recorded");
ok(p.days > 0 && p.hours > 0, "mission time logged");
ok(!A.resolveMission(sub, []).ok, "only one mission per year");

// promotion eligibility after mission
const pinfo = A.promotionInfo();
ok(pinfo.ok && pinfo.next.t === "Astronaut", "eligible for promotion after training and one mission");
const promo = A.askPromotion();
ok(promo.ok && promo.promoted && p.rank === 1 && state.job.t === "Astronaut" && state.job.pay === 81178, "promotion raises rank, title and pay");
ok(!A.askPromotion().ok, "promotion board only meets once a year");
A.openPromotion();
ok(sTitle.textContent === "PROMOTION" && /Astronaut/.test(sList.innerHTML), "promotion screen renders");

// mission failure and injury
state.age = 23; p.yr = null;
let seq = [0.99, 0.01, 0.5];
Math.random = () => (seq.length ? seq.shift() : 0.5);
const sat = A.MISSIONS.find((m) => m.id === "satellite");
const h0 = state.stats.Health;
const fail = A.resolveMission(sat, []);
ok(fail.ok && !fail.success && fail.severe, "failed mission can injure the astronaut");
ok(state.stats.Health < h0, "injury lowers Health");
ok(fail.grounded === state.age + 1 && p.groundedUntil === state.age + 1, "serious injury grounds astronaut for a year");
ok(p.missions === 1, "failed mission does not count as successful");
const lockedInfo = A.missionInfo(sub);
ok(!lockedInfo.ok, "grounded astronaut cannot fly that year");

// public appearance, leave, records
state.age = 24;
Math.random = () => 0.5;
const pub = A.publicAction("school");
ok(pub.ok && p.fame > 0, "public appearance raises fame");
ok(!A.publicAction("tv").ok, "only one public appearance per year");
A.openPublic();
ok(sTitle.textContent === "PUBLIC APPEARANCES" && /Visit a school/.test(sList.innerHTML), "public screen renders");
const leave = A.takeLeave();
ok(leave.ok && !A.takeLeave().ok, "leave works once a year");
A.openRecords();
ok(sTitle.textContent === "ASTRONAUT RECORD" && /Astronaut record/.test(sList.innerHTML), "records screen renders");

// yearly tick and career event
p.lastYear = state.age; p.years = 2; state.age = 25; p.yr = null;
global.lastCard = null;
seq = [0.01, 0.0];
Math.random = () => (seq.length ? seq.shift() : 0.5);
A.yearTick();
ok(p.years === 3 && p.lastYear === 25, "yearTick advances years of service once per age");
ok(global.lastCard && Array.isArray(global.lastCard.choices) && global.lastCard.choices.length >= 2, "yearly career event opens a card");
const beforeLog = p.careerLog.length;
global.lastCard.choices[0][1]();
ok(p.careerLog.length > beforeLog, "career event choice applies and logs");

// retirement with pension
p.years = 6;
state.job.pay = 81178;
const ret = A.retire();
ok(ret.ok && ret.pension > 0 && p.active === false && state.job === null, "retirement clears job and grants pension");
ok(state.retired && state.retired.emp === "the Space Agency" && state.retired.pension === ret.pension, "state.retired set for core pension payment");
const listAfter = window.FL_CAREERS.list();
ok(!listAfter.includes("Astronaut"), "retired astronaut no longer listed as active");

// retirement before 5 years gives no pension
state.age = 30; state.job = null;
Math.random = () => 0.01;
ok(A.joinAstronaut(), "can rejoin as astronaut");
p.years = 2;
const ret2 = A.retire();
ok(ret2.ok && ret2.pension === 0, "under 5 years of service gives no pension");

Math.random = oldRandom;
console.log(pass + " checks passed" + (process.exitCode ? " (with failures)" : ""));
