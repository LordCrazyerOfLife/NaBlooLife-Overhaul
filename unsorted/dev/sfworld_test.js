/* Test Node de special-forces-world.js (sin navegador). Solo imprime FAIL y conteos. */
const fs = require("fs"), path = require("path"), vm = require("vm");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("  FAIL " + m); } };
const root = path.resolve(__dirname, "..", "..");

// ---- entorno falso
const cards = [], notes = [];
let handlers = [];
const g = global;
g.window = g;
g.state = { age: 28, birthYear: 1990, country: "gb", stats: { Health: 95, Happiness: 90, Smarts: 90 }, money: 0, record: 0, medals: [], dead: false,
  job: { c: "Army", t: "Sergeant", rank: 3, yrs: 6, tenure: 6, perf: 90, pay: 40000, ladder: Array.from({ length: 8 }, (_, i) => ({ t: "R" + i })) } };
g.clamp = (x) => Math.max(0, Math.min(100, x));
g.rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
g.chance = (p) => Math.random() < p;
g.pickR = (a) => a[Math.floor(Math.random() * a.length)];
g.renderStats = g.renderAvatar = g.crimeSnd = g.play = () => {};
g.say = () => {};
g.die = (why) => (g.__died = why);
g.arrest = (why) => (g.__arrest = why);
g.awardMedal = (n) => state.medals.push(n);
g.whenClear = (f) => f();
g.screen = { classList: { remove() {} } };
g.sList = { innerHTML: "", prepend() {}, querySelector: () => ({}), querySelectorAll: () => [], scrollTop: 0 };
g.sTitle = {}; g.sSub = { style: {} }; g.sBack = {}; g.BACK_ICON = ""; g.CHEV = "";
g.jCard = (o) => (cards.push(o), o);
g.notice = (t, d, cb) => (notes.push([t, d]), cb && cb());
g.isMil = () => true;
g.openSpecialForces = () => {};
g.MOD_FLAGS = { get: () => true };
let ageHandler = null;
g.document = { getElementById: () => ({ addEventListener: (e, f) => (ageHandler = f) }) };
g.setTimeout = (f) => f(); // sincrono

vm.runInThisContext(fs.readFileSync(path.join(root, "mod/content-packs/special-forces-world.js"), "utf8"), { filename: "sfw.js" });
const W = window.FL_SFWORLD;
ok(!!W && W.UNITS.length === 13, "13 unidades base, hay " + (W && W.UNITS.length));
for (const f of ["sfw-more-units", "sfw-ops", "sfw-veterans"]) vm.runInThisContext(fs.readFileSync(path.join(root, "mod/content-packs/" + f + ".js"), "utf8"), { filename: f + ".js" });
ok(W.UNITS.length === 18, "18 unidades con sfw-more-units, hay " + W.UNITS.length);

// ---- forma de los datos
const tags = new Set(["stealth", "assault", "recon", "maritime", "negotiate", "irregular", "rescue"]);
for (const u of W.UNITS) {
  ok(fs.existsSync(path.join(root, "unsorted/mil", u.icon + ".png")), u.id + ": falta el icono " + u.icon);
  ok(u.phases.length >= 3 && u.missions.length >= 2, u.id + ": pocas fases/misiones");
  ok(u.missions.some((ms) => ms.years[1] >= 2030), u.id + ": sin misiones disponibles despues de 2026");
  for (const p of u.phases) { ok(!!W.METRICS[p.score], u.id + ": metrica " + p.score); ok(p.c.length >= 2, u.id + ": fase sin opciones"); }
  for (const ms of u.missions) { ok(ms.years[0] < ms.years[1], u.id + ": años " + ms.t); for (const c of ms.c) ok(tags.has(c[1]), u.id + ": tag " + c[1]); }
  ok(u.branches.length && u.entry.age, u.id + ": entry/branches");
}
// cada unidad con proceso distinto: la lista de fases/metricas no se repite
const sig = W.UNITS.map((u) => u.phases.map((p) => p.t).join("|"));
ok(new Set(sig).size === W.UNITS.length, "procesos de seleccion duplicados");
const must = { sas: "surv", spetsnaz: "loyal", sayeret: "intel" };
for (const [id, k] of Object.entries(must)) ok(W.UNITS.find((u) => u.id === id).entry[k], id + " debe exigir " + k);

// ---- seleccion: SAS con stats altos entra, bajos RTU
const sas = W.UNITS.find((u) => u.id === "sas");
const autopilot = (choiceIdx = 0) => { let n = 0; while (cards.length && n++ < 40) { const c = cards.shift(); if (c.choices) c.choices[Math.min(choiceIdx, c.choices.length - 2)][1](); } };
let joined = 0, rtu = 0;
for (let i = 0; i < 200; i++) {
  state.job.sf = null; state.job.sfw = null; state.job.sfTry = 0; state.job.pay = 40000; notes.length = 0; cards.length = 0;
  state.stats = { Health: 95, Happiness: 90, Smarts: 90 }; g.__died = null;
  W.runSelection(sas); autopilot();
  if (state.job.sfw === "sas") joined++; else if (notes.some((n) => /RTU/.test(n[0]))) rtu++;
}
ok(joined > 40, "SAS: con stats altos deberian entrar bastantes (" + joined + "/200)");
let joinedLow = 0;
for (let i = 0; i < 200; i++) { state.job.sf = null; state.job.sfw = null; state.job.sfTry = 0; cards.length = 0; state.stats = { Health: 45, Happiness: 40, Smarts: 50 }; g.__died = null; W.runSelection(sas); autopilot(); if (state.job.sfw === "sas") joinedLow++; }
ok(joinedLow < joined * 0.15, "SAS: stats bajos no deberian entrar (" + joinedLow + " vs " + joined + ")");
console.log(`SAS selection: alto ${joined}/200 (RTU ${rtu}), bajo ${joinedLow}/200`);

// ---- requisitos: cada unidad rechaza a quien no cumple
state.stats = { Health: 95, Happiness: 90, Smarts: 90 };
Object.assign(state.job, { sf: null, sfw: null, sfTry: 0, c: "Army", rank: 3 });
const gate = (id, country, patch = {}) => { state.country = country; const u = W.UNITS.find((x) => x.id === id); return W.reqRows(u).every((r) => r[0] === "✅"); };
ok(gate("sas", "gb"), "SAS gb deberia pasar");
ok(!gate("sas", "us"), "SAS no deberia abrir a un estadounidense");
ok(gate("legion", "us"), "Legion abre a cualquier nacionalidad");
ok(gate("sayeret", "il"), "Sayeret il con intel alto pasa");
state.stats.Smarts = 50; ok(!gate("sayeret", "il"), "Sayeret exige intelligence rating"); state.stats.Smarts = 90;
state.job.perf = 20; ok(!gate("spetsnaz", "ru"), "Spetsnaz exige loyalty score"); state.job.perf = 90;
ok(gate("spetsnaz", "ru"), "Spetsnaz con loyalty pasa");
state.job.c = "Navy"; ok(!gate("seal6", "us"), "SEAL6 exige venir de SEALs"); state.job.sf = "Navy SEALs"; ok(gate("seal6", "us"), "SEAL6 con prior SEALs pasa"); state.job.sf = null; state.job.c = "Army";
state.record = 2; ok(!gate("gign", "fr"), "GIGN exige antecedentes limpios"); state.record = 0;

// ---- Legion: identidad + contrato + cobertura
state.country = "us"; state.job.sf = null; state.job.sfTry = 0; state.job.sfw = null; cards.length = 0;
const legion = W.UNITS.find((u) => u.id === "legion");
for (let i = 0; i < 40 && state.job.sfw !== "legion"; i++) { state.job.sfTry = 0; cards.length = 0; state.stats = { Health: 95, Happiness: 90, Smarts: 90 }; W.runSelection(legion); autopilot(); }
ok(state.job.sfw === "legion" && state.job.cover === "France" && state.job.legionEnd === state.age + 5 && !!W.pol().alias, "Legion: alias, cover y contrato de 5 años");
// misiones de Legion se acreditan a Francia
const before = W.pol().rep.France || 0;
cards.length = 0; state.job.seenSfw = []; W.runMission(legion, legion.missions[0]); cards[0].choices[0][1]();
ok((W.pol().rep.France || 0) !== before || notes.length, "Legion: mision acreditada");
ok(!W.pol().rep.Israel, "Legion no acumula rep con otros paises");
// contrato termina -> carta
state.age += 5; cards.length = 0; ageHandler(); // camerone o contrato
ok(cards.length > 0, "Legion: Camerone/contrato genera carta");
const cam = cards[0]; ok(/Camerone|Contract/.test(cam.title), "Legion: primera carta es Camerone o contrato: " + cam.title);

// ---- politica: Israel + Iran => sospecha
state.age = 30; state.country = "il"; Object.assign(state.job, { sfw: "sayeret", sf: "Sayeret Matkal", cover: null, suspected: 0, seenSfw: [] });
const p = W.pol(); p.rep = { Israel: 30, Iran: 30 }; p.burned = [];
cards.length = 0; state.job.perf = 90; ageHandler();
ok(cards.length && /suspicion/i.test(cards[0].title), "Israel+Iran debe generar sospecha: " + (cards[0] && cards[0].title));
// 'huir' quema al pais
cards[0].choices[1][1]();
ok(p.burned.includes("Israel") && state.job === null, "huir: quemado y sin trabajo");

// ---- operaciones por pasos: las opciones cambian el resultado
const stepsOps = W.UNITS.flatMap((u) => u.missions.filter((m) => m.steps).map((m) => [u, m]));
ok(stepsOps.length >= 15, "misiones con pasos: " + stepsOps.length);
for (const [u, m] of stepsOps) ok(m.steps.length >= 4 && m.end && m.end.clean && m.end.costly && m.end.failed, u.id + ": " + m.t + " incompleta");
const sayeret = W.UNITS.find((u) => u.id === "sayeret"), thunder = sayeret.missions.find((m) => /Entebbe/.test(m.t));
const play = (pick) => { state.job = { c: "Army", t: "Captain", rank: 4, yrs: 8, tenure: 8, perf: 85, pay: 50000, sfw: "sayeret", seenSfw: [], ladder: [] }; state.job.sfw = "sayeret"; state.job.perf = 85; state.stats = { Health: 90, Happiness: 85, Smarts: 90 }; state.country = "il"; cards.length = 0; notes.length = 0; g.__died = null; W.runMission(sayeret, thunder); let n = 0; while (cards.length && n++ < 10) { const c = cards.shift(); c.choices[pick(c)][1](); } return notes.map((x) => x[0]).join(","); };
const tally = (pick) => { const r = { clean: 0, costly: 0, failed: 0 }; for (let i = 0; i < 400; i++) { const o = play(pick); if (/Clean/.test(o)) r.clean++; else if (/cost/.test(o)) r.costly++; else if (/failed/.test(o)) r.failed++; } return r; };
const careful = tally((c) => c.choices.findIndex((x) => /overwatch|mock|Study|Build|quiet|Silent|Land under|silenced|Secure|Identify|Shout/i.test(x[0])) >= 0 ? c.choices.findIndex((x) => /overwatch|mock|Study|Build|quiet|Silent|Land under|silenced|Secure|Identify|Shout/i.test(x[0])) : 0);
const reckless = tally((c) => c.choices.findIndex((x) => /loud|hard|first window|Explosive|all lights|storm|Fire on|Shoot first/i.test(x[0])) >= 0 ? c.choices.findIndex((x) => /loud|hard|first window|Explosive|all lights|storm|Fire on|Shoot first/i.test(x[0])) : 1);
console.log("Entebbe prudente", JSON.stringify(careful), "temerario", JSON.stringify(reckless));
ok(careful.clean > reckless.clean * 1.3, "las opciones prudentes deben dar mas exitos limpios");

// ---- veteranos y consecuencias
const V = W.vets; ok(!!V && V.VET.length >= 8, "veteranos cargados");
state.job = null; state.veteran = { branch: "Army", end: 30 }; state.age = 40; cards.length = 0;
const pp = W.pol(); pp.served = [{ id: "sas", name: "SAS", since: 2010 }]; pp.lost = 2; pp.guilt = 1; pp.log = [{ unit: "sas", t: "Operation Nimrod", place: "London", year: 1980 }];
g.isMil = () => false;
let ev = 0; for (let i = 0; i < 300; i++) { state.age = 40; cards.length = 0; V.vetYearly(); if (cards.length) ev++; }
ok(ev > 40 && ev < 200, "veteranos: eventos por ano razonables (" + ev + "/300)");
// chantaje
state.job = { c: "Army", perf: 70, ladder: [], loyaltyAdj: 0 }; pp.sold = [{ to: "Iran", gold: 50000, year: 2020 }]; cards.length = 0; let bm = false; for (let i = 0; i < 100 && !bm; i++) bm = V.blackmail(); ok(bm && /old friend/i.test(cards[0].title), "chantaje tras vender secretos");
// represalia
pp.burned = ["Israel"]; cards.length = 0; let rt = false; for (let i = 0; i < 100 && !rt; i++) rt = V.retaliation(); ok(rt && /not forgotten/.test(cards[0].title), "represalia de pais quemado");
// investigacion tras fallo
cards.length = 0; V.inquiry(W.UNITS[0], { t: "X" }, "failed", {}); for (let i = 0; i < 40 && !cards.length; i++) V.inquiry(W.UNITS[0], { t: "X" }, "failed", {}); ok(cards.length && /inquiry/i.test(cards[0].title), "investigacion tras mision fallida");

console.log(fails ? "FALLAS: " + fails : "TODO OK");
process.exit(fails ? 1 : 0);
