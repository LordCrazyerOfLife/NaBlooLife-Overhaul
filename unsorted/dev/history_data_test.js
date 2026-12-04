/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* Test de datos: parties.js + timeline.js (Node puro, sin navegador).
 * Uso: node dev/history_data_test.js
 * Imprime solo FAIL y el conteo de filas.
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
load("parties.js");
load("timeline.js");

const CT = window.COUNTRIES || {};
const P = window.FL_PARTIES;
const T = window.FL_TIMELINE;

// ---------------------------------------------------------------- API
if (!P) fail("FL_PARTIES no existe");
else {
  if (typeof P.at !== "function") fail("FL_PARTIES.at no es funcion");
  if (typeof P.byType !== "function") fail("FL_PARTIES.byType no es funcion");
  if (!Array.isArray(P.all) || !P.all.length) fail("FL_PARTIES.all vacio");
  if (!Array.isArray(P.at("es", 1940))) fail("FL_PARTIES.at('es',1940) no devuelve lista");
  if (P.byType("es", 1940, "single").length !== 1) fail("FL_PARTIES.byType('es',1940,'single') mal");
  if (P.at("de", 1935).length === 0) fail("FL_PARTIES.at('de',1935) esta vacio");
  if (P.at("yu", 1950).length === 0) fail("alias 'yu' no resuelve a rs");
}

if (!T) fail("FL_TIMELINE no existe");
else {
  if (typeof T.eventsAt !== "function") fail("FL_TIMELINE.eventsAt no es funcion");
  if (typeof T.exists !== "function") fail("FL_TIMELINE.exists no es funcion");
  if (typeof T.inventedBy !== "function") fail("FL_TIMELINE.inventedBy no es funcion");
  if (T.eventsAt(1945).length === 0) fail("eventsAt(1945) vacio");
  if (T.eventsAt(1945, "de").length === 0) fail("eventsAt(1945,'de') vacio");
  if (T.exists("television", 1930) !== false) fail("exists('television',1930) deberia ser false");
  if (T.exists("television", 1955) !== true) fail("exists('television',1955) deberia ser true");
  if (!T.inventedBy("television")) fail("inventedBy('television') vacio");
  if (T.exists("mobile phone", 1979) !== false) fail("exists('mobile phone',1979) deberia ser false");
}

// ---------------------------------------------------------------- partidos
if (P && Array.isArray(P.all)) {
  const seen = new Set();
  for (const [i, p] of P.all.entries()) {
    const tag = `parties[${i}]`;
    if (!p || typeof p !== "object") { fail(`${tag}: fila no es objeto`); continue; }
    if (!p.c || typeof p.c !== "string") fail(`${tag}: sin c`);
    if (p.c && !CT[p.c]) fail(`${tag}: codigo de pais desconocido '${p.c}'`);
    if (!p.n || typeof p.n !== "string") fail(`${tag}: sin n`);
    if (!p.i || typeof p.i !== "string") fail(`${tag}: sin i`);
    if (!Number.isInteger(p.f) || p.f < 1900 || p.f > 1979) fail(`${tag}: f fuera de 1900-1979 (${p.f})`);
    if (!Number.isInteger(p.t) || p.t < 1900 || p.t > 1979) fail(`${tag}: t fuera de 1900-1979 (${p.t})`);
    if (Number.isInteger(p.f) && Number.isInteger(p.t) && p.f > p.t) fail(`${tag}: f > t`);
    if (!["legal", "illegal", "single"].includes(p.ty)) fail(`${tag}: ty invalido '${p.ty}'`);
    if (p.a !== undefined && p.a !== 1) fail(`${tag}: a deberia ser 1 o ausente`);
    const k = JSON.stringify(p);
    if (seen.has(k)) fail(`${tag}: fila duplicada exacta`);
    seen.add(k);
  }
}

// ---------------------------------------------------------------- eventos
if (T && Array.isArray(T.allEvents)) {
  const seen = new Set();
  for (const [i, e] of T.allEvents.entries()) {
    const tag = `events[${i}] @${e && e.y}`;
    if (!e || typeof e !== "object") { fail(`${tag}: fila no es objeto`); continue; }
    if (!Number.isInteger(e.y) || e.y < 1900 || e.y > 1979) fail(`${tag}: y fuera de 1900-1979 (${e.y})`);
    if (!e.c || (e.c !== "*" && (!Array.isArray(e.c) || !e.c.length))) fail(`${tag}: sin c`);
    if (Array.isArray(e.c)) {
      for (const c of e.c) if (c !== "*" && !CT[c]) fail(`${tag}: codigo de pais desconocido '${c}'`);
    }
    if (!e.t || typeof e.t !== "string") fail(`${tag}: sin t`);
    if (typeof e.t === "string" && /[^\x20-\x7E]/.test(e.t)) fail(`${tag}: texto no ASCII`);
    if (!Number.isInteger(e.w) || e.w < 1 || e.w > 5) fail(`${tag}: w fuera de 1-5 (${e.w})`);
    if (e.a !== undefined && e.a !== 1) fail(`${tag}: a deberia ser 1 o ausente`);
    const k = `${e.y}|${JSON.stringify(e.c)}|${e.t}`;
    if (seen.has(k)) fail(`${tag}: evento duplicado exacto`);
    seen.add(k);
  }
}

// ---------------------------------------------------------------- inventos
if (T && Array.isArray(T.allInventions)) {
  const seen = new Set();
  for (const [i, iv] of T.allInventions.entries()) {
    const tag = `inventions[${i}]`;
    if (!iv || typeof iv !== "object") { fail(`${tag}: fila no es objeto`); continue; }
    if (!iv.n || typeof iv.n !== "string") fail(`${tag}: sin n`);
    if (!Number.isInteger(iv.y) || iv.y < 1800 || iv.y > 1990) fail(`${tag}: y fuera de 1800-1990 (${iv.y})`);
    if (!iv.k || typeof iv.k !== "string") fail(`${tag}: sin k`);
    if (typeof iv.n === "string") {
      const k = iv.n.toLowerCase();
      if (seen.has(k)) fail(`${tag}: invento duplicado '${iv.n}'`);
      seen.add(k);
    }
  }
}

// ---------------------------------------------------------------- resumen
for (const m of fails) console.log("FAIL " + m);
const pn = (P && P.all && P.all.length) || 0;
const en = (T && T.allEvents && T.allEvents.length) || 0;
const inn = (T && T.allInventions && T.allInventions.length) || 0;
console.log(`parties: ${pn} | events: ${en} | inventions: ${inn}`);
console.log(fails.length ? `${fails.length} FAIL` : "OK");
process.exit(fails.length ? 1 : 0);
