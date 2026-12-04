/* Reporte Node: simula carreras en CADA fuerza especial y cuenta que eventos, misiones, campañas y consecuencias tocan.
 * Uso: node dev/sfw_report.js [carreras por unidad, 250] [años por carrera, 25]. Solo lectura (no es un test que falle). */
const fs = require("fs"), path = require("path"), vm = require("vm");
const N = +process.argv[2] || 250, YEARS = +process.argv[3] || 25;
const root = path.resolve(__dirname, "..", ".."), g = global; g.window = g;
const load = (f) => vm.runInThisContext(fs.readFileSync(path.join(root, "mod/content-packs", f), "utf8"), { filename: f });
g.setTimeout = (f) => f(); g.clamp = (v) => Math.max(0, Math.min(100, v)); g.rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); g.chance = (p) => Math.random() < p;
g.pickR = (a) => a[Math.floor(Math.random() * a.length)]; g.renderStats = g.renderAvatar = g.crimeSnd = g.play = g.say = () => {}; g.whenClear = (f) => f();
let died = null, arrested = null; g.die = (w) => (died = w); g.arrest = (w) => (arrested = w); g.awardMedal = (n) => state.medals.push(n);
g.screen = { classList: { remove() {} } }; g.sList = { innerHTML: "", prepend() {} }; g.sTitle = {}; g.sSub = { style: {} }; g.sBack = {}; g.BACK_ICON = ""; g.CHEV = "";
g.isMil = () => !!(state.job && state.job.c); g.openSpecialForces = () => {}; g.MOD_FLAGS = { get: () => true };
let ageH = null; g.document = { getElementById: () => ({ addEventListener: (e, f) => (ageH = f) }) };
const cards = [], notes = []; g.jCard = (o) => cards.push(o); g.notice = (t, d, cb) => { notes.push(t); cb && cb(); };
g.state = { age: 30, birthYear: 1990, country: "gb", stats: { Health: 90, Happiness: 80, Smarts: 85 }, money: 0, record: 0, medals: [], dead: false, job: null };
["special-forces-world.js", "sfw-more-units.js", "sfw-ops.js", "sfw-veterans.js", "sfw-campaign" + "s-data.js", "sfw-campaigns.js"].forEach(load);
const W = window.FL_SFWORLD, C = W.campaigns, V = W.vets;
const OWN = { sas: "gb", sbs: "gb", maroon: "gb", "13rpima": "fr", commandosmarine: "fr", gign: "fr", legion: "us", spetsnaz: "ru", alpha: "ru", navalspetsnaz: "ru", sayeret: "il", unit269: "il", shayetet: "il", seal6: "us", forcerecon: "us", ksk: "de", jtf2: "ca", sasr: "au" };
const BR = { sbs: "Navy", commandosmarine: "Navy", seal6: "Navy", shayetet: "Navy", navalspetsnaz: "Navy", forcerecon: "Marines" };
const ladder = Array.from({ length: 9 }, (_, i) => ({ t: "R" + i }));
const pickBtn = (c) => { const i = Math.floor(Math.random() * c.choices.length); return c.choices[i][1](); };
const play = () => { let n = 0; while (cards.length && n++ < 300) { const c = cards.shift(); if (c.choices) pickBtn(c); else if (c.ok) c.ok(); } };
const rows = [], global_ = { missionsFired: {}, campaignsFired: {} };
for (const u of W.UNITS) {
  const R = { unit: u.id, careers: N, years: 0, deaths: 0, dismissed: 0, arrested: 0, singles: {}, ops: {}, camps: {}, campResult: { clean: 0, costly: 0, failed: 0 }, events: {}, medals: 0, repMax: 0, burned: 0, jobsEnded: 0, cardsPerYear: 0, cards: 0 };
  for (let i = 0; i < N; i++) {
    state.country = OWN[u.id]; state.birthYear = 1940 + Math.floor(Math.random() * 70); state.age = 24; state.dead = false; state.stats = { Health: 90, Happiness: 80, Smarts: 85 }; state.medals = []; delete state.sfPol; state.record = 0; died = arrested = null;
    state.job = { c: BR[u.id] || "Army", t: "Captain", rank: 5, yrs: 8, tenure: 8, perf: 82, pay: 60000, sf: u.name, sfw: u.id, sfSince: 24, seenSfw: [], ladder, camp: null, legionEnd: u.legion ? 29 : undefined };
    for (let y = 0; y < YEARS; y++) {
      if (!state.job || state.dead || died) break;
      state.age++; R.years++; cards.length = 0; notes.length = 0;
      const before = state.medals.length; ageH();
      const seen = cards.map((c) => c.title); R.cards += cards.length;
      for (const t of seen) {
        const tt = t || "";
        if (/Camerone/.test(tt)) R.events.Camerone = (R.events.Camerone || 0) + 1;
        else if (/Contract complete/.test(tt)) R.events["Legion contract"] = (R.events["Legion contract"] || 0) + 1;
        else if (/Under suspicion/.test(tt)) R.events.Suspicion = (R.events.Suspicion || 0) + 1;
        else if (/quiet offer/i.test(tt)) R.events["Foreign offer"] = (R.events["Foreign offer"] || 0) + 1;
        else if (/old friend/i.test(tt)) R.events.Blackmail = (R.events.Blackmail || 0) + 1;
        else if (/not forgotten/i.test(tt)) R.events.Retaliation = (R.events.Retaliation || 0) + 1;
        else if (/inquiry/i.test(tt)) R.events.Inquiry = (R.events.Inquiry || 0) + 1;
        else if (/\(1\/\d\)/.test(tt)) { const base = tt.split(":")[0]; const camp = C.DATA.find((c) => c.title === base); if (camp) R.camps[camp.id] = (R.camps[camp.id] || 0) + (tt.includes("(1/3)") ? 1 : 0); else R.ops[base] = (R.ops[base] || 0) + 1; }
        else if (u.missions.some((m) => m.t === tt)) R.singles[tt] = (R.singles[tt] || 0) + 1;
      }
      play();
      R.medals += state.medals.length - before;
      if (died) { R.deaths++; break; }
      if (arrested) { R.arrested++; break; }
      if (!state.job) { R.dismissed++; break; }
    }
    const p = W.pol(); R.repMax = Math.max(R.repMax, ...Object.values(p.rep), 0); if (p.burned.length) R.burned++;
    for (const l of p.log) if (l.campaign || C.DATA.some((c) => c.title === l.t)) R.campResult[l.result]++;
    for (const l of p.log) global_.missionsFired[u.id + "|" + l.t] = 1;
  }
  R.cardsPerYear = +(R.cards / Math.max(1, R.years)).toFixed(2); rows.push(R);
}
// ---------- informe
const pct = (a, b) => ((100 * a) / Math.max(1, b)).toFixed(0) + "%";
console.log(`\n=== SIMULACION: ${N} carreras x hasta ${YEARS} años por unidad (años totales jugados por unidad en la tabla) ===\n`);
console.log("unidad".padEnd(17) + "años".padStart(6) + "cartas/año".padStart(11) + "muere".padStart(7) + "baja".padStart(6) + "arrest".padStart(7) + "medallas".padStart(9) + "misiones".padStart(9) + "ops".padStart(5) + "campañas".padStart(9) + "  fin(c/$/f)");
for (const R of rows) {
  const sTot = Object.values(R.singles).reduce((a, b) => a + b, 0), oTot = Object.values(R.ops).reduce((a, b) => a + b, 0), cTot = Object.values(R.camps).reduce((a, b) => a + b, 0), cr = R.campResult;
  console.log(R.unit.padEnd(17) + String(R.years).padStart(6) + String(R.cardsPerYear).padStart(11) + pct(R.deaths, R.careers).padStart(7) + pct(R.dismissed, R.careers).padStart(6) + pct(R.arrested, R.careers).padStart(7) + String(R.medals).padStart(9) + String(sTot).padStart(9) + String(oTot).padStart(5) + String(cTot).padStart(9) + `  ${cr.clean}/${cr.costly}/${cr.failed}`);
}
console.log("\n=== EVENTOS por unidad (veces) ===");
for (const R of rows) console.log(R.unit.padEnd(17) + (Object.entries(R.events).map(([k, v]) => `${k} ${v}`).join(" · ") || "(ninguno)"));
console.log("\n=== MISIONES que nunca salieron (por filtro de año/país o mala suerte) ===");
for (const u of W.UNITS) { const never = u.missions.filter((m) => !global_.missionsFired[u.id + "|" + m.t]).map((m) => m.t); console.log(u.id.padEnd(17) + (never.length ? never.join("; ") : "todas salieron")); }
console.log("\n=== CAMPAÑAS: cuales disponibles por unidad y cuantas arrancaron ===");
for (const u of W.UNITS) { const el = C.DATA.filter((c) => c.units === "*" || c.units.includes(u.id)); const R = rows.find((r) => r.unit === u.id); const started = el.filter((c) => R.camps[c.id]).length; console.log(u.id.padEnd(17) + `${started}/${el.length} arrancaron   ` + el.filter((c) => !R.camps[c.id]).map((c) => c.id).join(", ")); }
console.log("\n=== VETERANOS (eventos por 1000 años de veterano con bitacora de ejemplo) ===");
const vc = {}; g.isMil = () => false; state.job = null; state.veteran = { branch: "Army", end: 30 };
for (let i = 0; i < 6000; i++) { state.age = 40; state.dead = false; const p = W.pol(); p.served = [{ id: "sas", name: "SAS", since: 2000 }]; p.lost = i % 3 ? 1 : 0; p.guilt = i % 2; p.log = [{ unit: "sas", t: "Operation X", place: "P", year: 2000 }]; (state.medals = i % 4 ? [] : ["Bronze Star"]); cards.length = 0; V.vetYearly(); for (const c of cards) vc[c.title] = (vc[c.title] || 0) + 1; }
console.log(Object.entries(vc).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}: ${v}`).join(" · "));
