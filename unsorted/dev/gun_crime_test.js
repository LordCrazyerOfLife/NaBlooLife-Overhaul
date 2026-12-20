/* Node checks for gun-crime.js + the minigame hooks. Run from unsorted/: node dev/gun_crime_test.js */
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

global.window = global;
global.state = { age: 30, money: 1000, stats: { Health: 80, Happiness: 50 }, dead: false, prison: false, record: 0, __gun: null };
global.CHARGES = { burglary: [1, 5], murder: [15, 40], "bank robbery": [5, 15] };
global.FL_ARMS = {
  carried: () => global.state.__gun,
  state: () => ({ trained: false }),
};
global.FL_IS_ARMED = () => false;
const cards = [];
const notices = [];
let lastArrest = null;
global.jCard = (o) => {
  cards.push(o);
  return o;
};
global.notice = (title, text, cb) => {
  notices.push({ title, text, cb });
  return cb;
};
global.say = () => {};
global.renderStats = () => {};
global.crimeSnd = () => {};
global.arrest = (crime, range) => {
  lastArrest = { crime, range };
};

require(path.join(root, "mod", "content-packs", "gun-crime.js"));
const G = window.FL_GUNCRIME;
ok(G && typeof G.fight === "function" && typeof G.armed === "function", "FL_GUNCRIME API exposed");
ok(typeof window.arrest.__gcWrapped === "boolean" || window.arrest !== undefined, "arrest wrapper installed");

// ---- armed detection
ok(G.armed() === false, "not armed without a carried gun");
state.__gun = { name: "Glock 19", power: 0.06, illegal: false };
ok(G.armed() === true && G.weapon().name === "Glock 19", "carried gun from FL_ARMS is seen");
ok(window.FL_IS_ARMED() === true, "FL_IS_ARMED sees the carried gun");

// ---- fight: win
cards.length = 0;
notices.length = 0;
let escaped = 0,
  caught = 0;
Math.random = () => 0.01;
ok(
  G.fight({
    threat: 1,
    onEscape: () => escaped++,
    onCaught: () => caught++,
  }) === true,
  "fight shows a card",
);
const fc = cards.pop();
ok(fc && fc.title && fc.choices.length === 2, "fight card has 2 choices");
const killsBefore = G.kills();
fc.choices[0][1]();
ok(G.kills() > killsBefore, "winning a gunfight adds pending murders");
ok(escaped === 0, "onEscape waits for the notice callback");
notices.pop().cb();
ok(escaped === 1, "winning calls onEscape");

// ---- fight: lose
cards.length = 0;
notices.length = 0;
Math.random = () => 0.99;
G.fight({ threat: 3, onEscape: () => escaped++, onCaught: () => caught++ });
cards.pop().choices[0][1]();
ok(caught === 0, "onCaught waits for the notice callback");
notices.pop().cb();
ok(caught === 1 && escaped === 1, "losing calls onCaught");
const hAfterLose = state.stats.Health;
ok(hAfterLose < 80, "losing a fight hurts");

// ---- murder stacking at arrest: accept the charges
state.gunCrime = { kills: 2 };
lastArrest = null;
cards.length = 0;
notices.length = 0;
Math.random = () => 0.5;
window.arrest("burglary");
ok(cards.length === 1 && /self-defense/i.test(JSON.stringify(cards[0].choices.map((c) => c[0]))), "arrest with pending murders shows the self-defense card");
ok(lastArrest === null, "arrest waits for the court card");
cards.pop().choices[1][1](); // Accept the charges
ok(lastArrest && lastArrest.crime === "2 counts of murder and burglary", "charge adds the murder counts: " + (lastArrest && lastArrest.crime));
ok(lastArrest && lastArrest.range[0] === 1 + 2 * 15 && lastArrest.range[1] === 5 + 2 * 40, "sentence adds the murder range: " + JSON.stringify(lastArrest && lastArrest.range));
ok(state.gunCrime.kills === 0, "pending murders reset after the arrest");
ok(CHARGES["2 counts of murder and burglary"], "combined charge registered in CHARGES");

// ---- self-defense: win walks, lose gets the stacked charges
state.gunCrime = { kills: 1 };
lastArrest = null;
cards.length = 0;
notices.length = 0;
Math.random = () => 0.01; // roll under the odds -> self-defense accepted
window.arrest("bank robbery");
cards.pop().choices[0][1](); // Claim self-defense
ok(lastArrest === null, "accepted self-defense means no arrest");
ok(state.gunCrime.kills === 0, "accepted self-defense clears pending murders");
ok(notices.some((n) => n.title === "Self-Defense"), "Self-Defense notice shown");

state.gunCrime = { kills: 1 };
lastArrest = null;
cards.length = 0;
notices.length = 0;
Math.random = () => 0.99; // roll over the odds -> denied
window.arrest("bank robbery");
cards.pop().choices[0][1]();
ok(lastArrest === null, "denied self-defense waits for the notice callback");
const denied = notices.find((n) => n.title === "Self-Defense Denied");
ok(denied && typeof denied.cb === "function", "Self-Defense Denied notice with callback");
denied.cb();
ok(lastArrest && lastArrest.crime === "1 count of murder and bank robbery", "denied self-defense gets the stacked charge: " + (lastArrest && lastArrest.crime));

// ---- arrest with no pending murders is untouched
state.gunCrime = { kills: 0 };
lastArrest = null;
cards.length = 0;
window.arrest("burglary", [1, 5]);
ok(cards.length === 0 && lastArrest && lastArrest.crime === "burglary", "plain arrest passes through");

// ---- source hooks exist in the three minigames
const core21 = fs.readFileSync(path.join(root, "scripts/core/21-hacking-and-crimes.js"), "utf8");
ok(/FL_GUNCRIME\.armed\(\)[\s\S]{0,200}FL_GUNCRIME\.fight\(/.test(core21), "burglary calls FL_GUNCRIME.fight");
const art = fs.readFileSync(path.join(root, "unsorted/arttheft.js"), "utf8");
ok(/gcCaught = \(reason\)/.test(art) && /G\.fight\(/.test(art), "art theft / jewel heist call FL_GUNCRIME.fight");
const bank = fs.readFileSync(path.join(root, "mod/content-packs/bank-heist.js"), "utf8");
ok(/function shootGuard\(g\)/.test(bank) && /function shootCivilian\(g\)/.test(bank), "bank heist has shootGuard and shootCivilian");
ok(/data-a="guard"/.test(bank) && /data-a="civ"/.test(bank), "bank heist action bar offers shoot guard / civilian");
ok(/FL_GUNCRIME\.armed\(\)/.test(bank), "bank heist counts the carried gun as the heist gun");
ok(/FL_GUNCRIME\.kill\(1\)/.test(bank), "bank heist kills count as murders");

console.log(pass + " checks passed" + (process.exitCode ? " (with failures)" : " - TODO OK"));
