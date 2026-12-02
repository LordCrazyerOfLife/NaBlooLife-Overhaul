/* Test Node puro de persecution-data.js. No navegador. Solo imprime FAIL y conteos. */
"use strict";

const path = require("path");

global.window = {};
require(path.join(__dirname, "..", "persecution-data.js"));
const P = global.window.FL_PERSEC;

let fails = 0;
let checks = 0;
const fail = (m) => {
  fails++;
  console.log("FAIL: " + m);
};
const ok = (cond, m) => {
  checks++;
  if (!cond) fail(m);
};

const FX = ["Happiness", "Health", "Respect", "money"];
const isStr = (s) => typeof s === "string" && s.trim().length > 0;
const isYear = (v) => Number.isInteger(v) && v >= 1900 && v <= 1980;
const isRange = (r) =>
  Array.isArray(r) && r.length === 2 && isYear(r[0]) && isYear(r[1]) && r[0] <= r[1];

// ------------------------------------------------------------------ API base
ok(!!P, "window.FL_PERSEC no existe");
if (!P) process.exit(1);
ok(typeof P.regime === "function", "falta FL_PERSEC.regime()");
ok(typeof P.stage === "function", "falta FL_PERSEC.stage()");
ok(typeof P.chance === "function", "falta FL_PERSEC.chance()");
ok(Array.isArray(P.REGIMES), "REGIMES no es array");

const regimes = P.REGIMES || [];
ok(regimes.length === 2, "se esperaban 2 regimenes, hay " + regimes.length);

// ------------------------------------------------------------------ regimenes
const regimeIds = new Set();
let stageTotal = 0;
let choiceTotal = 0;
let dieTotal = 0;
let endRoutes = 0;

for (const r of regimes) {
  const tag = "regimen " + r.id;
  ok(isStr(r.id), tag + ": id invalido");
  ok(!regimeIds.has(r.id), tag + ": id duplicado");
  regimeIds.add(r.id);
  ok(isStr(r.name), tag + ": name vacio");
  ok(isStr(r.endText), tag + ": endText vacio");

  ok(!!r.trigger && isRange(r.trigger.y), tag + ": trigger.y invalido");
  ok(
    !!r.trigger && Number.isInteger(r.trigger.ageMin) && r.trigger.ageMin >= 0,
    tag + ": trigger.ageMin invalido"
  );
  const by = (r.trigger && r.trigger.by) || {};
  const codes = Object.keys(by);
  ok(codes.length >= 10, tag + ": trigger.by tiene muy pocos paises (" + codes.length + ")");
  for (const c of codes) {
    ok(/^[a-z]{2}$/.test(c), tag + ": codigo de pais invalido " + c);
    const p = by[c];
    ok(
      typeof p === "number" && p >= 0.005 && p <= 0.08,
      tag + ": prob fuera de rango en " + c + " = " + p
    );
  }

  ok(Array.isArray(r.stages), tag + ": stages no es array");
  const stages = r.stages || [];
  ok(stages.length >= 8 && stages.length <= 12, tag + ": " + stages.length + " etapas (8-12)");
  stageTotal += stages.length;

  const ids = new Set(stages.map((s) => s.id));
  ok(ids.size === stages.length, tag + ": ids de etapa duplicados");
  ok(stages.length > 0 && stages[0].id === "laws" || stages.length > 0 && stages[0].id === "denounce",
    tag + ": no empieza en la etapa esperada");

  const byStage = new Map(stages.map((s) => [s.id, s]));

  for (const s of stages) {
    const st = tag + "/" + s.id;
    ok(isStr(s.id), st + ": id invalido");
    ok(isStr(s.title), st + ": title vacio");
    ok(isStr(s.text), st + ": text vacio");
    ok(isRange(s.y), st + ": y invalido");
    // la etapa puede extenderse mas alla del trigger (posguerra, amnistia), pero no empezar antes
    ok(
      isRange(s.y) && isRange(r.trigger.y) && s.y[0] >= r.trigger.y[0],
      st + ": etapa empieza antes que el regimen"
    );

    ok(Array.isArray(s.choices), st + ": choices no es array");
    const chs = s.choices || [];
    ok(chs.length >= 2 && chs.length <= 4, st + ": " + chs.length + " choices (2-4)");
    choiceTotal += chs.length;

    for (let i = 0; i < chs.length; i++) {
      const c = chs[i];
      const ct = st + " choice " + i;
      ok(isStr(c.t), ct + ": t vacio");
      ok(isStr(c.log), ct + ": log vacio");
      ok(isStr(c.out), ct + ": out vacio");
      ok(!!c.fx && typeof c.fx === "object", ct + ": fx ausente");
      if (c.fx) {
        for (const k of Object.keys(c.fx)) {
          ok(FX.includes(k), ct + ": fx clave desconocida " + k);
          ok(typeof c.fx[k] === "number" && isFinite(c.fx[k]), ct + ": fx." + k + " no numerico");
        }
        for (const k of FX) ok(k in c.fx, ct + ": falta fx." + k);
      }
      ok(c.next === "end" || ids.has(c.next), ct + ": next inexistente " + c.next);
      if (c.next === "end") endRoutes++;

      if (c.die != null) {
        dieTotal++;
        ok(!!c.die && typeof c.die.p === "number", ct + ": die sin p");
        ok(c.die && c.die.p >= 0.02 && c.die.p <= 0.45, ct + ": die.p fuera de rango " + (c.die && c.die.p));
        ok(!!c.die && isStr(c.die.cause), ct + ": die sin cause");
      } else {
        ok(c.die === null, ct + ": die debe ser null");
      }
    }

    // toda etapa debe ofrecer al menos una salida que avance
    ok(chs.some((c) => c.next !== s.id), st + ": todas las choices apuntan a si misma");
  }

  // ---------------------------------------------------------------- grafo
  const color = new Map(); // 0 = nuevo, 1 = en pila, 2 = listo
  let cycle = null;
  const visit = (id, stack) => {
    if (color.get(id) === 1) {
      cycle = stack.concat(id).join(" -> ");
      return;
    }
    if (color.get(id) === 2) return;
    color.set(id, 1);
    const st = byStage.get(id);
    for (const c of st ? st.choices : []) {
      if (c.next && c.next !== "end") visit(c.next, stack.concat(id));
    }
    color.set(id, 2);
  };
  visit(stages[0].id, []);
  ok(!cycle, tag + ": ciclo en el grafo " + (cycle || ""));

  // toda etapa alcanzable y toda ruta llega a "end"
  const reach = new Set();
  const walk = (id) => {
    if (reach.has(id)) return;
    reach.add(id);
    const st = byStage.get(id);
    for (const c of st ? st.choices : []) if (c.next !== "end") walk(c.next);
  };
  walk(stages[0].id);
  ok(reach.size === stages.length, tag + ": " + (stages.length - reach.size) + " etapa(s) inalcanzable(s)");

  const canEnd = new Map();
  for (const s of stages) {
    canEnd.set(
      s.id,
      s.choices.some(
        (c) => c.next === "end" || (canEnd.get(c.next) === true)
      )
    );
  }
  // iterar hasta punto fijo (grafo sin ciclos)
  let changed = true;
  let guard = 0;
  while (changed && guard++ < 20) {
    changed = false;
    for (const s of stages) {
      if (canEnd.get(s.id)) continue;
      if (s.choices.some((c) => c.next === "end" || canEnd.get(c.next) === true)) {
        canEnd.set(s.id, true);
        changed = true;
      }
    }
  }
  for (const s of stages) ok(canEnd.get(s.id) === true, tag + "/" + s.id + ": ninguna ruta llega a end");
}

// ------------------------------------------------------------------ API tests
const rNazi = P.regime("nazi");
const rGulag = P.regime("gulag");
ok(!!rNazi, "regime('nazi') es null");
ok(!!rGulag, "regime('gulag') es null");
ok(P.regime("nope") === null, "regime('nope') deberia ser null");
ok(!!P.stage("nazi", "laws"), "stage('nazi','laws') es null");
ok(P.stage("nazi", "nope") === null, "stage inexistente deberia ser null");
ok(P.stage("nope", "laws") === null, "regimen inexistente deberia ser null");

const cDe = P.chance("nazi", "de", 1935);
ok(typeof cDe === "number" && cDe > 0, "chance('nazi','de',1935) debe ser > 0");
ok(P.chance("nazi", "de", 1920) === 0, "chance fuera de rango de anos debe ser 0");
ok(P.chance("nazi", "us", 1940) === 0, "chance('nazi','us',1940) debe ser 0");
ok(P.chance("gulag", "ru", 1937) > 0, "chance('gulag','ru',1937) debe ser > 0");
ok(typeof P.chance("gulag", "ru", 1937) === "number", "chance debe devolver number");
ok(P.chance("gulag", "de", 1937) === 0, "chance('gulag','de',1937) debe ser 0");

// ------------------------------------------------------------------ RESCUERS
const R = P.RESCUERS;
ok(Array.isArray(R), "RESCUERS no es array");
ok(R && R.length >= 6 && R.length <= 8, "RESCUERS: " + (R ? R.length : 0) + " eventos (6-8)");

const rIds = new Set();
let rescuerChoices = 0;
for (const e of R || []) {
  const tag = "rescuer " + e.id;
  ok(isStr(e.id), tag + ": id invalido");
  ok(!rIds.has(e.id), tag + ": id duplicado");
  rIds.add(e.id);
  ok(isRange(e.y), tag + ": y invalido");
  ok(Array.isArray(e.countries) && e.countries.length > 0, tag + ": countries vacio");
  for (const c of e.countries || []) ok(/^[a-z]{2}$/.test(c), tag + ": pais invalido " + c);
  ok(isStr(e.title), tag + ": title vacio");
  ok(isStr(e.text), tag + ": text vacio");
  ok(Array.isArray(e.choices) && e.choices.length >= 2 && e.choices.length <= 4,
    tag + ": choices deben ser 2-4");
  for (const c of e.choices || []) {
    rescuerChoices++;
    ok(isStr(c.t), tag + ": t vacio");
    ok(isStr(c.log), tag + ": log vacio");
    ok(isStr(c.out), tag + ": out vacio");
    ok(!!c.fx && FX.every((k) => typeof c.fx[k] === "number"), tag + ": fx incompleto");
    if (c.die != null) {
      ok(typeof c.die.p === "number" && c.die.p >= 0.02 && c.die.p <= 0.45,
        tag + ": die.p fuera de rango");
      ok(isStr(c.die.cause), tag + ": die sin cause");
    }
  }
}

// ------------------------------------------------------------------ resumen
console.log("checks: " + checks);
console.log("fails: " + fails);
console.log("regimes: " + regimes.length + " | stages: " + stageTotal + " | choices: " + choiceTotal);
console.log("choices con die: " + dieTotal + " | rutas directas a end: " + endRoutes);
console.log("rescuers: " + (R ? R.length : 0) + " | rescuer choices: " + rescuerChoices);
process.exit(fails ? 1 : 0);
