/* Test Node: motor de war-front.js con las guerras reales de wars.js. Solo imprime FAIL. */
const fs = require("fs"), path = require("path"), vm = require("vm");
let fails = 0; const ok = (c, m) => { if (!c) { fails++; if (fails < 25) console.log("  FAIL " + m); } };
const root = path.resolve(__dirname, "..", ".."), g = global; g.window = g;
const loadU = (f) => vm.runInThisContext(fs.readFileSync(path.join(root, "unsorted", f), "utf8"), { filename: f });
const loadP = (f) => vm.runInThisContext(fs.readFileSync(path.join(root, "mod/content-packs", f), "utf8"), { filename: f });
loadU("wars.js"); // window.WAR_TIMELINE

g.setTimeout = (f) => f();
g.state = { age: 28, birthYear: 1990, country: "us", gender: "m", money: 0, stats: { Health: 95, Happiness: 80, Smarts: 70 }, medals: [], dead: false, prison: false,
  job: { c: "Army", t: "Sergeant", rank: 4, yrs: 6, tenure: 6, perf: 70, pay: 40000, mos: null, sf: null, ladder: [] } };
g.clamp = (v) => Math.max(0, Math.min(100, v)); g.rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); g.chance = (p) => Math.random() < p;
g.renderStats = g.renderAvatar = g.crimeSnd = g.play = g.say = g.hurt = () => {};
g.die = (w) => (g.__died = w); g.arrest = (w) => (g.__arrest = w); g.whenClear = (f) => f();
g.awardMedal = (n) => state.medals.push(n); g.MEDALS = new Proxy({}, { get: () => ["medal-military"] });
g.branchMedal = () => "Army Commendation Medal"; g.usd = (n) => "$" + n; g.isMil = () => !!state.job;
g.milTier = (j) => (j.rank >= 6 ? "senior" : j.rank >= 4 ? "nco" : j.rank >= 3 ? "officer" : "junior");
g.warFoe = () => "the enemy forces";
g.warOp = (e) => e.name;
g.activeWars = () => (window.WAR_TIMELINE || []).filter((a) => { const y = state.birthYear + state.age, o = (a.years && a.years[state.country]) || [a.from, a.to]; return !(y < o[0] || y > o[1]) && ("any" === a.who ? !(a.not || []).includes(state.country) : a.who.includes(state.country)); });
const cards = [], notes = [];
g.jCard = (o) => cards.push(o);
g.notice = (t, d, cb) => { notes.push([t, d]); cb && cb(); };
let ageH = null; g.document = { getElementById: () => ({ addEventListener: (e, f) => (ageH = f) }) };
g.warCampaign = function orig() { g.__origCalled = (g.__origCalled || 0) + 1; };
loadP("war-front/war-front-data.js"); loadP("war-front/war-front.js");
const F = window.FL_WARFRONT; ok(!!F, "FL_WARFRONT cargado"); ok(window.warCampaign !== undefined && window.warCampaign.name !== "orig", "warCampaign fue reemplazado");

const autoplay = (pickFn = () => Math.floor(Math.random() * 99)) => { let n = 0; while (cards.length && n++ < 400) { const c = cards.shift(); if (c.choices) { const i = pickFn(c) % c.choices.length; c.choices[i][1](); } else if (c.ok) c.ok(); } return n; };
const wars = () => window.WAR_TIMELINE.filter((w) => w.who === "any" || (w.who || []).includes("us"));
ok(wars().length > 5, "hay guerras de us: " + wars().length);

// fases y estado del frente
const ws = F.warState("Test|us"); ok(["offensive", "stalemate", "counter", "retreat"].includes(ws.phase), "fase valida");
ws.front = 10; ok(F.phaseOf(ws) === "retreat", "front<25 = retreat"); ws.front = 80; ws.trend = 0; ok(F.phaseOf(ws) === "offensive", "front>75 = offensive"); ws.front = 50; ws.trend = -5; ok(F.phaseOf(ws) === "counter", "tendencia -5 = counter");
ok(F.terrainOf("Baghdad") === "urban" && F.terrainOf("Vietnam jungle") === "jungle" && F.terrainOf("Hindu Kush mountain") === "mountain" && F.terrainOf("Sahara desert") === "desert", "terrenos por lugar");

// 400 tours completos contra guerras reales
const stats = { tours: 0, died: 0, medals: 0, fallen: 0, medical: 0, dilemma: 0, inq: 0, fronts: new Set(), phases: new Set() };
for (let i = 0; i < 400; i++) {
  state.dead = false; state.age = 28; g.__died = null; delete state.warfront; delete state.retired;
  state.job = { c: "Army", t: "X", rank: [1, 3, 4, 6][i % 4], yrs: 6, tenure: 6, perf: 70, pay: 40000, mos: null, sf: null, ladder: [], warYear: -1 }; state.stats = { Health: 95, Happiness: 80, Smarts: 70 }; state.medals = [];
  const war = pick(wars()); cards.length = 0; notes.length = 0; state.job.tenure = 6; state.job.pay = 40000;
  try { window.warCampaign([war.name, war.place, war.flag || "x", war.risk || 1, war]); autoplay(); } catch (e) { ok(false, "excepcion en " + war.name + ": " + e.stack.split("\n").slice(0, 2).join(" | ")); }
  if (g.__died) { stats.died++; continue; }
  if (!state.job) { stats.medical++; continue; }
  const w = F.wf(); ok(w.squad.filter((m) => m.status !== "kia" && m.status !== "deserted").length >= 5, "escuadron repuesto >=5"); ok(w.tours === 1 || w.tours === 0, "tours contados");
  if (/Tour Complete/.test(JSON.stringify(notes)) || w.lastTour === 28) stats.tours++; stats.medals += state.medals.length; stats.fallen += w.fallen.length;
  stats.inq += notes.filter((n) => /inquiry|Board/i.test(n[0])).length; stats.dilemma += notes.filter((n) => n[0] === "Aftermath").length;
  const k = Object.values(w.wars)[0]; if (k) { stats.fronts.add(Math.round(k.front)); stats.phases.add(k.phase); ok(k.front >= 0 && k.front <= 100 && !Number.isNaN(k.front), "front acotado"); }
  ok(!Number.isNaN(w.trauma) && w.trauma >= 0 && w.trauma <= 100, "trauma acotado " + w.trauma);
  ok(state.stats.Health >= 0 && state.stats.Happiness >= 0, "stats >=0");
}
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
ok(stats.tours > 250, "la mayoria de los tours se completan (" + stats.tours + "/400)"); ok(stats.died > 5 && stats.died < 160, "la muerte ocurre sin dominar (" + stats.died + "/400)");
ok(stats.medals > 50, "se dan condecoraciones (" + stats.medals + ")"); ok(stats.fallen > 20, "hay compañeros caidos (" + stats.fallen + ")"); ok(stats.dilemma > 20, "salen dilemas (" + stats.dilemma + ")");
ok(!g.__origCalled, "nunca cayo al warCampaign original");

// el frente se mueve cada año; el impacto del jugador cuenta
state.dead = false; state.age = 28; delete state.warfront; const war = wars()[0]; state.birthYear = (war.from || 1990) - 20; state.age = 25;
const key = `${war.name}|us`; const w1 = F.warState(key); w1.front = 50; w1.impact = 30; const live = activeWars().some((x) => `${x.name}|us` === key);
if (live) { let up = 0; for (let i = 0; i < 100; i++) { const w2 = F.warState(key); w2.front = 50; w2.impact = 30; F.wf().tickAge = -1; F.yearTick(); if (w2.front > 50) up++; } ok(up > 70, "impacto positivo empuja el frente (" + up + "/100)"); }
// tour de un oficial vs soldado cambia el primer paso
state.job = state.job || { c: "Army", t: "X", rank: 6, yrs: 6, tenure: 6, perf: 70, pay: 40000, ladder: [] }; state.job.rank = 6; ok(F.roleStep().t === "Command decision", "oficial: decision de mando"); state.job.rank = 1; ok(F.roleStep().t === "Orders", "soldado: ordenes");
// vida entre tours
state.job = state.job || { c: "Army", t: "X", rank: 4, yrs: 6, tenure: 6, perf: 70, pay: 40000, ladder: [] }; state.job.rank = 4; const W = F.wf(); W.tours = 1; W.lastTour = state.age - 1; W.trauma = 60; cards.length = 0; let off = 0; for (let i = 0; i < 40; i++) { cards.length = 0; W.lastTour = state.age - 1; F.offTour(); if (cards.length) off++; } ok(off > 20, "entre tours salen cartas (" + off + "/40)");
console.log("tours", JSON.stringify({ ...stats, fronts: stats.fronts.size, phases: [...stats.phases].join(",") }));
console.log(fails ? "FALLAS: " + fails : "TODO OK"); process.exit(fails ? 1 : 0);
