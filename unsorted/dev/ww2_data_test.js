/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* Test de datos: ww2-data.js (Node puro, sin navegador).
 * Uso: node dev/ww2_data_test.js
 * Imprime solo FAIL y los conteos.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const fails = [];
const fail = (m) => fails.push(m);

global.window = {};
const load = (file) => {
  const code = fs.readFileSync(path.join(root, /^(ww2-data|timeline|leaders).js$/.test(file) ? "../mod/content-packs" : ".", file), "utf8");
  try {
    vm.runInThisContext(code, { filename: file });
  } catch (e) {
    fail(`${file}: no carga (${e.message})`);
  }
};

load("countries.js");
load("ww2-data.js");

const CT = window.COUNTRIES || {};
const D = window.FL_WW2DATA;

const SIDE_KEYS = ["allies", "axis", "occupied", "neutral", "colony"];
const ROLES = ["resistance", "collaborator", "refugee", "pow", "homefront", "bombing", "occupied", "spy", "medic"];
const isInt = Number.isInteger;
const isStr = (s) => typeof s === "string" && s.length > 0;

// ---------------------------------------------------------------- API
if (!D) fail("FL_WW2DATA no existe");
else {
  if (!Array.isArray(D.SIDES) || !D.SIDES.length) fail("SIDES vacio o no es lista");
  if (!Array.isArray(D.ROLE_EVENTS) || !D.ROLE_EVENTS.length) fail("ROLE_EVENTS vacio o no es lista");
  if (typeof D.sideOf !== "function") fail("sideOf no es funcion");
  if (typeof D.sideOf === "function") {
    const checks = [
      ["fr", 1941, "occupied"],
      ["us", 1940, "neutral"],
      ["us", 1943, "allies"],
      ["it", 1944, "allies"],
      ["de", 1939, "axis"],
      ["jp", 1945, "axis"],
      ["ch", 1942, "neutral"],
      ["pl", 1943, "occupied"],
      ["in", 1943, "colony"],
      ["yu", 1944, "allies"],
    ];
    for (const [c, y, want] of checks) {
      const got = D.sideOf(c, y);
      if (got !== want) fail(`sideOf("${c}",${y}) = ${got} (esperaba ${want})`);
    }
    if (D.sideOf("zz", 1942) !== null) fail("sideOf de un pais desconocido deberia ser null");
    if (D.sideOf("fr", 1999) !== null) fail("sideOf fuera de 1939-1945 deberia ser null");
  }
}

// ---------------------------------------------------------------- SIDES
if (D && Array.isArray(D.SIDES)) {
  for (const [i, r] of D.SIDES.entries()) {
    const tag = `SIDES[${i}]`;
    if (!r || typeof r !== "object") { fail(`${tag}: fila no es objeto`); continue; }
    if (!isStr(r.c)) fail(`${tag}: sin c`);
    else if (!CT[r.c]) fail(`${tag}: codigo de pais desconocido '${r.c}'`);
    if (!SIDE_KEYS.includes(r.s)) fail(`${tag}: s invalido '${r.s}'`);
    if (!isInt(r.f) || r.f < 1939 || r.f > 1945) fail(`${tag}: f fuera de 1939-1945 (${r.f})`);
    if (!isInt(r.t) || r.t < 1939 || r.t > 1945) fail(`${tag}: t fuera de 1939-1945 (${r.t})`);
    if (isInt(r.f) && isInt(r.t) && r.f > r.t) fail(`${tag}: f > t`);
    if (!isStr(r.k)) fail(`${tag}: sin k`);
    if (r.a !== undefined && r.a !== 1) fail(`${tag}: a deberia ser 1 o ausente`);
  }
}

// ---------------------------------------------------------------- ROLE_EVENTS
const sideCount = { allies: 0, axis: 0, occupied: 0, neutral: 0, colony: 0 };
if (D && Array.isArray(D.ROLE_EVENTS)) {
  const seen = new Set();
  for (const [i, e] of D.ROLE_EVENTS.entries()) {
    const tag = `EV[${i}] ${e && e.id ? e.id : "?"}`;
    if (!e || typeof e !== "object") { fail(`${tag}: fila no es objeto`); continue; }

    if (!isStr(e.id)) fail(`${tag}: sin id`);
    else if (seen.has(e.id)) fail(`${tag}: id duplicado '${e.id}'`);
    else seen.add(e.id);

    if (!Array.isArray(e.sides) || !e.sides.length) fail(`${tag}: sides vacio`);
    else {
      for (const s of e.sides) if (!SIDE_KEYS.includes(s)) fail(`${tag}: side invalido '${s}'`);
      for (const s of e.sides) if (SIDE_KEYS.includes(s)) sideCount[s]++;
    }

    if (!Array.isArray(e.y) || e.y.length !== 2) fail(`${tag}: y no es [desde, hasta]`);
    else {
      if (!isInt(e.y[0]) || !isInt(e.y[1])) fail(`${tag}: y no son enteros`);
      if (isInt(e.y[0]) && (e.y[0] < 1939 || e.y[0] > 1945)) fail(`${tag}: y[0] fuera de 1939-1945 (${e.y[0]})`);
      if (isInt(e.y[1]) && (e.y[1] < 1939 || e.y[1] > 1945)) fail(`${tag}: y[1] fuera de 1939-1945 (${e.y[1]})`);
      if (isInt(e.y[0]) && isInt(e.y[1]) && e.y[0] > e.y[1]) fail(`${tag}: y[0] > y[1]`);
    }

    if (!Array.isArray(e.age) || e.age.length !== 2) fail(`${tag}: age no es [min, max]`);
    else {
      if (!isInt(e.age[0]) || !isInt(e.age[1])) fail(`${tag}: age no son enteros`);
      if (isInt(e.age[0]) && (e.age[0] < 0 || e.age[0] > 100)) fail(`${tag}: age[0] fuera de 0-100 (${e.age[0]})`);
      if (isInt(e.age[1]) && (e.age[1] < 0 || e.age[1] > 100)) fail(`${tag}: age[1] fuera de 0-100 (${e.age[1]})`);
      if (isInt(e.age[0]) && isInt(e.age[1]) && e.age[0] > e.age[1]) fail(`${tag}: age[0] > age[1]`);
    }

    if (e.sex !== null && e.sex !== "m" && e.sex !== "f") fail(`${tag}: sex invalido '${e.sex}'`);

    if (e.countries !== null) {
      if (!Array.isArray(e.countries) || !e.countries.length) fail(`${tag}: countries no es lista ni null`);
      else for (const c of e.countries) if (!CT[c]) fail(`${tag}: codigo de pais desconocido '${c}'`);
    }

    if (!isStr(e.title)) fail(`${tag}: sin title`);
    if (!isStr(e.text)) fail(`${tag}: sin text`);
    if (e.role !== null && !ROLES.includes(e.role)) fail(`${tag}: role invalido '${e.role}'`);
    if (e.needRole !== null && !ROLES.includes(e.needRole)) fail(`${tag}: needRole invalido '${e.needRole}'`);

    if (!Array.isArray(e.choices) || e.choices.length < 2 || e.choices.length > 4) {
      fail(`${tag}: choices debe tener 2-4 (${e.choices && e.choices.length})`);
      continue;
    }
    for (const [j, ch] of e.choices.entries()) {
      const ctag = `${tag}.choice[${j}]`;
      if (!ch || typeof ch !== "object") { fail(`${ctag}: no es objeto`); continue; }
      if (!isStr(ch.t)) fail(`${ctag}: sin t`);
      if (!isStr(ch.log)) fail(`${ctag}: sin log`);
      if (!isStr(ch.out)) fail(`${ctag}: sin out`);

      if (!ch.fx || typeof ch.fx !== "object") fail(`${ctag}: sin fx`);
      else {
        for (const k of ["Happiness", "Health", "Respect", "money"]) {
          if (!isInt(ch.fx[k])) fail(`${ctag}: fx.${k} no es entero`);
          else if (ch.fx[k] < -15 || ch.fx[k] > 10) fail(`${ctag}: fx.${k} fuera de -15..10 (${ch.fx[k]})`);
        }
      }

      if (ch.set !== null) {
        if (!ch.set || typeof ch.set !== "object") fail(`${ctag}: set no es objeto ni null`);
        else if (!ROLES.includes(ch.set.role)) fail(`${ctag}: set.role invalido '${ch.set.role}'`);
      }

      if (ch.die !== null) {
        if (!ch.die || typeof ch.die !== "object") fail(`${ctag}: die no es objeto ni null`);
        else {
          const p = ch.die.p;
          if (typeof p !== "number" || !Number.isFinite(p)) fail(`${ctag}: die.p no es numero`);
          else if (p <= 0 || p >= 1) fail(`${ctag}: die.p fuera de 0..1 (${p})`);
          else if (p < 0.03 || p > 0.35) fail(`${ctag}: die.p fuera de 0.03..0.35 (${p})`);
          if (!isStr(ch.die.cause)) fail(`${ctag}: die.cause vacio`);
        }
      }
    }
  }
}

// ---------------------------------------------------------------- cobertura
if (D && Array.isArray(D.ROLE_EVENTS)) {
  for (const s of SIDE_KEYS) if (sideCount[s] < 15) fail(`lado '${s}' tiene ${sideCount[s]} eventos (minimo 15)`);
}

// ---------------------------------------------------------------- resumen
for (const m of fails) console.log("FAIL " + m);
const sn = (D && D.SIDES && D.SIDES.length) || 0;
const en = (D && D.ROLE_EVENTS && D.ROLE_EVENTS.length) || 0;
console.log(`sides: ${sn} | events: ${en}`);
console.log(`by side: allies ${sideCount.allies} | axis ${sideCount.axis} | occupied ${sideCount.occupied} | neutral ${sideCount.neutral} | colony ${sideCount.colony}`);
console.log(fails.length ? `${fails.length} FAIL` : "OK");
process.exit(fails.length ? 1 : 0);
