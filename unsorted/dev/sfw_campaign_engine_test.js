/* Test Node: motor de campañas (sfw-campaigns.js) con las 30 campañas reales. Solo imprime FAIL. */
const fs = require("fs"), path = require("path"), vm = require("vm");
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("  FAIL " + m); } };
const root = path.resolve(__dirname, "..", ".."), g = global; g.window = g;
g.state = { age: 30, birthYear: 1990, country: "gb", stats: { Health: 90, Happiness: 80, Smarts: 85 }, money: 0, record: 0, medals: [], dead: false, job: null };
g.clamp = (x) => Math.max(0, Math.min(100, x)); g.rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); g.chance = (p) => Math.random() < p;
g.pickR = (a) => a[Math.floor(Math.random() * a.length)]; g.renderStats = g.renderAvatar = g.crimeSnd = g.play = g.say = () => {};
g.die = (w) => (g.__died = w); g.arrest = () => {}; g.awardMedal = (n) => state.medals.push(n); g.whenClear = (f) => f();
g.screen = { classList: { remove() {} } }; g.sList = { innerHTML: "", prepend() {} }; g.sTitle = {}; g.sSub = { style: {} }; g.sBack = {};
g.BACK_ICON = ""; g.CHEV = ""; g.isMil = () => true; g.openSpecialForces = () => {}; g.MOD_FLAGS = { get: () => true };
const cards = [], notes = []; g.jCard = (o) => cards.push(o); g.notice = (t, d, cb) => (notes.push([t, d]), cb && cb());
g.document = { getElementById: () => ({ addEventListener() {} }) }; g.setTimeout = (f) => f();
const load = (f) => vm.runInThisContext(fs.readFileSync(path.join(root, "mod/content-packs", f), "utf8"), { filename: f });
["special-forces-world.js", "sfw-more-units.js", "sfw-ops.js", "sfw-veterans.js", "sfw-campaigns-data.js", "sfw-campaigns.js"].forEach(load);
const W = window.FL_SFWORLD, C = W.campaigns;
ok(C && C.DATA.length === 30, "30 campañas cargadas");
const mkJob = (u) => (state.job = { c: "Army", t: "Captain", rank: 5, yrs: 9, tenure: 9, perf: 80, pay: 60000, sf: u.name, sfw: u.id, ladder: Array.from({ length: 9 }, (_, i) => ({ t: "R" + i })), camp: null });
// cada campaña, con cada unidad que la recibe, se juega completa en 3 fases con elecciones aleatorias
const res = { clean: 0, costly: 0, failed: 0 }; let plays = 0;
for (const c of C.DATA) {
  const us = c.units === "*" ? W.UNITS.map((u) => u.id) : c.units;
  for (const id of us) {
    const u = W.UNITS.find((x) => x.id === id);
    for (let rep = 0; rep < 6; rep++) {
      mkJob(u); W.pol().campsDone = []; g.__died = null; state.stats = { Health: 90, Happiness: 80, Smarts: 85 };
      cards.length = 0; notes.length = 0; state.age = 30; C.start(u, c);
      let n = 0;
      while (state.job && state.job.camp && n++ < 10) {
        ok(cards.length === 1 && cards[0].choices.length >= 2, c.id + "/" + id + ": fase sin opciones");
        if (!cards.length) break;
        const card = cards.shift(); card.choices[Math.floor(Math.random() * card.choices.length)][1]();
        state.age++; if (state.job.camp && !g.__died) { cards.length = 0; C.runPhase(u, c); }
      }
      plays++;
      const out = notes.map((x) => x[0]).join("|");
      if (g.__died) res.failed++; else if (/at a cost/.test(out)) res.costly++; else if (/failed/.test(out)) res.failed++; else if (/complete/.test(out)) res.clean++; else ok(false, c.id + "/" + id + ": sin final (" + out + ")");
      ok(!state.job || state.job.camp === null || g.__died, c.id + ": campaña no termino");
    }
  }
}
ok(res.clean > 0 && res.costly > 0 && res.failed > 0, "los 3 finales ocurren: " + JSON.stringify(res));
// entrada anual: arranca una y la continua año tras año (prioridad)
mkJob(W.UNITS.find((u) => u.id === "sas")); W.pol().campsDone = []; let started = 0;
for (let i = 0; i < 200 && !started; i++) { cards.length = 0; state.age = 30 + i; started = W.EXT.priorityUnit.some((f) => f(W.UNITS.find((u) => u.id === "sas"))) ? 1 : 0; }
ok(started && state.job.camp, "priorityUnit arranca una campaña");
const idc = state.job.camp.id; cards.length = 0; state.age++; ok(W.EXT.priorityUnit.some((f) => f(W.UNITS[0])) && state.job.camp.id === idc, "la campaña en curso tiene prioridad");
console.log(`campañas jugadas: ${plays} ${JSON.stringify(res)}`);
console.log(fails ? "FALLAS: " + fails : "TODO OK"); process.exit(fails ? 1 : 0);
