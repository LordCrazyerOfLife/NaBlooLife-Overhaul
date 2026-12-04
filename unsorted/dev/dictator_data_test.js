/* Test Node puro de dictator-data.js. No navegador. Solo imprime FAIL y conteos. */
"use strict";

const path = require("path");

global.window = {};
require(path.join(__dirname, "..", "..", "mod", "content-packs", "dictator-data.js"));
const D = global.window.FL_DICT_DATA;

let fails = 0;
let checks = 0;
const fail = (m) => { fails++; console.log("FAIL: " + m); };
const ok = (cond, m) => { checks++; if (!cond) fail(m); };

const FX = ["army","elite","popular","treasury","stability","foreign","terror"];
const PATH_IDS = ["coup","party","legal","dynasty","puppet"];
const ERAS = ["early","mid","modern","any"];
const ENDING_TYPES = ["overthrown","revolution","invaded","assassinated","died","retired","exile","trial"];
const RISK_ENDS = ["arrested","killed","overthrown","assassinated","exile"];
const EVENT_END_TYPES = ENDING_TYPES;
const isStr = (s) => typeof s === "string" && s.trim().length > 0;
const isInt = (n) => Number.isInteger(n);

ok(!!D, "window.FL_DICT_DATA no existe");
if (!D) process.exit(1);

function checkFx(fx, tag, allowEmpty) {
  ok(!!fx && typeof fx === "object" && !Array.isArray(fx), tag + ": fx missing");
  if (!fx || typeof fx !== "object") return;
  const keys = Object.keys(fx);
  if (!allowEmpty) ok(keys.length > 0, tag + ": fx empty");
  for (const k of keys) {
    ok(FX.includes(k), tag + ": unknown fx key " + k);
    const v = fx[k];
    ok(isInt(v), tag + ": fx." + k + " not int");
    if (isInt(v)) {
      if (k === "terror") ok(v >= -5 && v <= 15, tag + ": terror delta out of range " + v);
      else ok(v >= -20 && v <= 20, tag + ": fx." + k + " out of range " + v);
    }
  }
}

function checkScar(scar, tag) {
  if (scar === null) return;
  ok(!!scar && typeof scar === "object", tag + ": scar invalid");
  if (!scar || typeof scar !== "object") return;
  ok(isStr(scar.text), tag + ": scar.text empty");
  ok(isInt(scar.cost) && scar.cost >= 0 && scar.cost <= 3, tag + ": scar.cost invalid " + scar.cost);
}

function checkRisk(risk, tag) {
  if (risk === null) return;
  ok(!!risk && typeof risk === "object", tag + ": risk invalid");
  if (!risk || typeof risk !== "object") return;
  ok(typeof risk.p === "number" && risk.p >= 0 && risk.p <= 1, tag + ": risk.p invalid " + risk.p);
  ok(RISK_ENDS.includes(risk.end), tag + ": risk.end invalid " + risk.end);
  ok(isStr(risk.cause), tag + ": risk.cause empty");
}

// PATHS
ok(!!D.PATHS && typeof D.PATHS === "object", "PATHS missing");
const pathIds = D.PATHS ? Object.keys(D.PATHS) : [];
for (const id of PATH_IDS) ok(pathIds.includes(id), "missing path " + id);
let stepCount = 0;
let choiceCount = 0;
const seenIds = new Set();
for (const pid of pathIds) {
  const p = D.PATHS[pid];
  const pt = "path " + pid;
  ok(isStr(p.name), pt + ": name empty");
  ok(isStr(p.intro), pt + ": intro empty");
  ok(Array.isArray(p.steps), pt + ": steps not array");
  const steps = Array.isArray(p.steps) ? p.steps : [];
  ok(steps.length >= 10, pt + ": steps < 10 (" + steps.length + ")");
  stepCount += steps.length;
  for (const s of steps) {
    const st = pt + "/" + s.id;
    ok(isStr(s.id), st + ": id empty");
    ok(!seenIds.has(s.id), st + ": duplicate id");
    seenIds.add(s.id);
    ok(isStr(s.title), st + ": title empty");
    ok(isStr(s.text), st + ": text empty");
    ok(Array.isArray(s.era) && s.era.length > 0, st + ": era invalid");
    for (const e of (s.era||[])) ok(ERAS.includes(e), st + ": bad era " + e);
    ok(Array.isArray(s.choices) && s.choices.length >= 2 && s.choices.length <= 4, st + ": choices count " + (s.choices?s.choices.length:0));
    for (let i=0;i<(s.choices||[]).length;i++) {
      const c = s.choices[i];
      const ct = st + " choice " + i;
      ok(isStr(c.t), ct + ": t empty");
      ok(isInt(c.prog) && c.prog >= -10 && c.prog <= 30, ct + ": prog out of range " + c.prog);
      checkFx(c.fx, ct);
      ok(isStr(c.log), ct + ": log empty");
      checkRisk(c.risk, ct);
      checkScar(c.scar, ct);
      ok(isStr(c.out), ct + ": out empty");
      choiceCount++;
    }
  }
}

// DECREES
ok(Array.isArray(D.DECREES), "DECREES missing");
const decrees = Array.isArray(D.DECREES) ? D.DECREES : [];
ok(decrees.length === 18, "DECREES count " + decrees.length + " (want 18)");
for (const d of decrees) {
  const dt = "decree " + d.id;
  ok(isStr(d.id), dt + ": id empty");
  ok(!seenIds.has(d.id), dt + ": duplicate id");
  seenIds.add(d.id);
  ok(isStr(d.name), dt + ": name empty");
  ok(isStr(d.desc), dt + ": desc empty");
  checkFx(d.fx, dt);
  checkScar(d.scar, dt);
  ok(d.minTerror === null || (isInt(d.minTerror) && d.minTerror >= 0 && d.minTerror <= 100), dt + ": minTerror invalid");
}

// EVENTS
ok(Array.isArray(D.EVENTS), "EVENTS missing");
const events = Array.isArray(D.EVENTS) ? D.EVENTS : [];
ok(events.length >= 110, "EVENTS count " + events.length + " (want >=110)");
let warCount = 0;
for (const ev of events) {
  const et = "event " + ev.id;
  ok(isStr(ev.id), et + ": id empty");
  ok(!seenIds.has(ev.id), et + ": duplicate id");
  seenIds.add(ev.id);
  ok(isStr(ev.title), et + ": title empty");
  ok(isStr(ev.text), et + ": text empty");
  ok(Array.isArray(ev.era) && ev.era.length > 0, et + ": era invalid");
  for (const e of (ev.era||[])) ok(ERAS.includes(e), et + ": bad era " + e);
  if (ev.war === null) { /* ok */ }
  else {
    ok(Array.isArray(ev.war) && ev.war.length === 2 && isInt(ev.war[0]) && isInt(ev.war[1]), et + ": war invalid");
    if (Array.isArray(ev.war) && ev.war[0]===1939 && ev.war[1]===1945) warCount++;
  }
  if (ev.when === null) { /* ok */ }
  else {
    ok(!!ev.when && typeof ev.when === "object", et + ": when invalid");
    ok(FX.includes(ev.when.meter), et + ": when.meter invalid " + ev.when.meter);
    const hasMax = Object.prototype.hasOwnProperty.call(ev.when, "max");
    const hasMin = Object.prototype.hasOwnProperty.call(ev.when, "min");
    ok(hasMax !== hasMin, et + ": when must have max or min");
    const v = hasMax ? ev.when.max : ev.when.min;
    ok(isInt(v) && v >= 0 && v <= 100, et + ": when threshold invalid " + v);
  }
  ok(Array.isArray(ev.choices) && ev.choices.length >= 2 && ev.choices.length <= 4, et + ": choices count");
  for (let i=0;i<(ev.choices||[]).length;i++) {
    const c = ev.choices[i];
    const ct = et + " choice " + i;
    ok(isStr(c.t), ct + ": t empty");
    checkFx(c.fx, ct);
    ok(isStr(c.log), ct + ": log empty");
    checkScar(c.scar, ct);
    if (c.end === null) { /* ok */ }
    else {
      ok(!!c.end && typeof c.end === "object", ct + ": end invalid");
      ok(EVENT_END_TYPES.includes(c.end.type), ct + ": end.type invalid " + c.end.type);
      ok(typeof c.end.p === "number" && c.end.p >= 0.03 && c.end.p <= 0.4, ct + ": end.p out of range " + c.end.p);
      ok(isStr(c.end.cause), ct + ": end.cause empty");
    }
    ok(isStr(c.out), ct + ": out empty");
  }
}
ok(warCount >= 14, "war [1939,1945] events " + warCount + " (want >=14)");

// ENDINGS
ok(!!D.ENDINGS && typeof D.ENDINGS === "object", "ENDINGS missing");
for (const k of ENDING_TYPES) {
  ok(Array.isArray(D.ENDINGS && D.ENDINGS[k]), "ENDINGS." + k + " missing");
  const arr = (D.ENDINGS && D.ENDINGS[k]) || [];
  ok(arr.length === 3, "ENDINGS." + k + " count " + arr.length + " (want 3)");
  for (const v of arr) {
    ok(isStr(v.title), "ENDINGS." + k + " title empty");
    ok(isStr(v.text), "ENDINGS." + k + " text empty");
  }
}

// FATES
ok(Array.isArray(D.FATES), "FATES missing");
const fates = Array.isArray(D.FATES) ? D.FATES : [];
ok(fates.length === 18, "FATES count " + fates.length + " (want 18)");
for (const f of fates) {
  ok(isStr(f.id), "fate id empty");
  ok(!seenIds.has(f.id), "fate duplicate id " + f.id);
  seenIds.add(f.id);
  ok(isStr(f.text) && f.text.includes("{name}"), "fate text missing {name} " + f.id);
}

// NAMES
ok(!!D.NAMES && typeof D.NAMES === "object", "NAMES missing");
ok(Array.isArray(D.NAMES.first) && D.NAMES.first.length >= 40, "NAMES.first count");
ok(Array.isArray(D.NAMES.last) && D.NAMES.last.length >= 40, "NAMES.last count");
ok(!!D.NAMES.titles && typeof D.NAMES.titles === "object", "NAMES.titles missing");
for (const tk of ["dictatorship","one-party","junta","monarchy","authoritarian"]) ok(isStr(D.NAMES.titles[tk]), "missing title " + tk);

// LEGACY
ok(!!D.LEGACY && typeof D.LEGACY === "object", "LEGACY missing");
ok(Array.isArray(D.LEGACY.tiers) && D.LEGACY.tiers.length === 6, "LEGACY.tiers count");
for (const t of (D.LEGACY.tiers||[])) { ok(isInt(t.min), "legacy tier min"); ok(isStr(t.title), "legacy tier title"); ok(isStr(t.text), "legacy tier text"); }
ok(isStr(D.LEGACY.note), "LEGACY.note empty");

console.log("checks: " + checks);
console.log("paths: " + pathIds.length + ", steps: " + stepCount + ", pathChoices: " + choiceCount);
console.log("decrees: " + decrees.length + ", events: " + events.length + ", war1939-45: " + warCount);
console.log("endings: " + ENDING_TYPES.length + ", fates: " + fates.length);
console.log(fails ? (fails + " FAIL") : "OK");
process.exit(fails ? 1 : 0);
