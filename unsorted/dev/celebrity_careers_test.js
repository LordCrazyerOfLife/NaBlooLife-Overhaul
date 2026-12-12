// Test Node de carreras del pack Celebrity World:
// node unsorted/dev/celebrity_careers_test.js
// Simula una carrera de famoso (20 a 65 anios) en cada industria y mide
//   - si la fama llega al 100%
//   - cuantos premios tiene al retirarse
// Politica del jugador: cada anio trabaja (entrevista + publicacion).
// No toca el juego real: corre el pack en un sandbox de vm.

const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.resolve(__dirname, "../..");
const SRC = path.join(ROOT, "mod/content-packs/celebrity-world.js");
const CODE = fs.readFileSync(SRC, "utf8");

const START_AGE = 20, RETIRE_AGE = 65, YEARS = RETIRE_AGE - START_AGE;
const SEEDS = Number(process.argv[2] || 4);
const START_YEAR = 2026;

function makeCtx(seed) {
  const sandbox = {
    console: { log() {}, warn() {}, error() {} },
    Date, JSON, setTimeout: () => 0, clearTimeout() {},
  };
  sandbox.window = sandbox;
  sandbox.global = sandbox;
  vm.createContext(sandbox);
  // azar determinista por semilla
  let s = (seed * 2654435761) >>> 0 || 1;
  vm.runInContext("Math.random = () => 0", sandbox);
  sandbox.Math = Object.assign(Object.create(Math), {
    random: () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296),
  });
  const noop = () => {};
  const list = {
    classList: { add: noop, remove: noop, contains: () => false },
    style: {}, textContent: "", innerHTML: "",
    insertAdjacentHTML: noop, querySelector: () => null, querySelectorAll: () => [],
  };
  Object.assign(sandbox, {
    document: {
      readyState: "complete",
      getElementById: (id) => (id === "ageBtn" ? { addEventListener: noop, insertAdjacentHTML: noop } : null),
      createElement: () => ({}), head: { append: noop }, body: { appendChild: noop },
      querySelector: () => null, addEventListener: noop,
    },
    sList: list,
    screen: { classList: { add: noop, remove: noop, contains: () => false } },
    sTitle: { textContent: "" }, sSub: { style: {} }, sBack: { innerHTML: "", onclick: null },
    play: noop, say: noop, notice: noop, jCard: noop,
    usd: (n) => "$" + Math.round(n), localPrice: (n) => n,
    openActivities: noop, openRelationships: noop, openShopping: noop,
    state: {
      age: START_AGE, birthYear: START_YEAR - START_AGE,
      money: 5e6, city: "Boston", country: "USA", gender: "f", job: "Singer",
      attrs: { Fertility: 50 }, stats: { Looks: 70, Happiness: 60, Health: 70 },
      parents: [], family: [], friends: [], lovers: [], exes: [], pets: [],
    },
  });
  vm.runInContext(CODE, sandbox, { filename: "celebrity-world.js" });
  return sandbox;
}

function career(ind, seed) {
  const ctx = makeCtx(seed);
  const A = ctx.window.FL_CELEB;
  A.ensure();
  A.action("enter", ind);
  let hit100 = 0, maxFame = 0, yearsTo100 = 0;
  for (let i = 1; i <= YEARS; i++) {
    ctx.state.age = START_AGE + i;
    A.action("interview");
    A.action("post");           // no hay redes antes de 2005; falla sin efecto
    A.sim(1);
    const p = A.player();
    if (p.fame > maxFame) maxFame = p.fame;
    if (!hit100 && p.fame >= 100) { hit100 = 1; yearsTo100 = i; }
  }
  const p = A.player();
  return {
    ind, seed, fame: Math.round(p.fame), maxFame: Math.round(maxFame),
    hit100, yearsTo100,
    wins: p.wins.length, noms: p.noms.length,
    rep: Math.round(p.rep), sent: Math.round(p.sent), fan: Math.round(p.fan),
  };
}

const ctx0 = makeCtx(1);
const A0 = ctx0.window.FL_CELEB;
const INDS = A0.DATA.INDS.map((i) => ({ id: i.id, n: i.n, since: i.since })).filter((i) => i.since <= START_YEAR);

console.log(`Carreras ${START_AGE}->${RETIRE_AGE} (${YEARS} anios), ${SEEDS} semillas por industria, inicio ${START_YEAR}\n`);
const rows = [], all = [];
for (const ind of INDS) {
  const runs = [];
  for (let k = 1; k <= SEEDS; k++) runs.push(career(ind.id, k * 7919 + ind.id.length));
  all.push(...runs);
  const hits = runs.filter((r) => r.hit100).length;
  const avg = (f) => (runs.reduce((a, r) => a + f(r), 0) / runs.length).toFixed(1);
  const y100 = runs.filter((r) => r.hit100).map((r) => r.yearsTo100);
  rows.push({
    ind: ind.n,
    reached: `${hits}/${runs.length}`,
    pct: Math.round((hits / runs.length) * 100) + "%",
    fame: avg((r) => r.fame),
    maxFame: Math.max(...runs.map((r) => r.maxFame)),
    years: y100.length ? (y100.reduce((a, b) => a + b, 0) / y100.length).toFixed(1) : "-",
    wins: avg((r) => r.wins),
    winsRange: `${Math.min(...runs.map((r) => r.wins))}-${Math.max(...runs.map((r) => r.wins))}`,
    noms: avg((r) => r.noms),
    rep: avg((r) => r.rep),
  });
}
const pad = (s, n) => String(s).padEnd(n);
console.log(pad("Industria", 22) + pad("100%", 8) + pad("%", 6) + pad("fama", 7) + pad("max", 6) + pad("anios a 100", 13) + pad("premios", 9) + pad("rango", 9) + pad("noms", 7) + "respeto");
console.log("-".repeat(96));
for (const r of rows) console.log(pad(r.ind, 22) + pad(r.reached, 8) + pad(r.pct, 6) + pad(r.fame, 7) + pad(r.maxFame, 6) + pad(r.years, 13) + pad(r.wins, 9) + pad(r.winsRange, 9) + pad(r.noms, 7) + r.rep);

const hits = all.filter((r) => r.hit100).length;
const avgWins = (all.reduce((a, r) => a + r.wins, 0) / all.length).toFixed(1);
console.log("\nRESUMEN: " + hits + "/" + all.length + " carreras llegan al 100% de fama.");
console.log("Premios al retirarse: " + avgWins + " de media; min " + Math.min(...all.map((r) => r.wins)) + ", max " + Math.max(...all.map((r) => r.wins)) + ".");
const zero = rows.filter((r) => Number(r.wins) === 0).map((r) => r.ind);
if (zero.length) console.log("Sin premios posibles: " + zero.join(", "));
console.log(hits ? "OK: el test corrio" : "FAIL: ninguna carrera llego al 100%");
process.exit(0);
