/* Test Node: newlife-extras + start-at-18 + enganche New Life de DBZ (sin navegador). Solo imprime FAIL. */
const fs = require("fs"), path = require("path"), vm = require("vm");
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("  FAIL " + m); } };
const root = path.resolve(__dirname, "..", ".."), g = global; g.window = g;
const load = (f) => vm.runInThisContext(fs.readFileSync(path.join(root, "mod/content-packs", f), "utf8"), { filename: f });

// ---- entorno falso
const store = {};
g.Storage = class { setItem(k, v) { store[k] = v; } }; g.localStorage = new g.Storage();
let startClicks = 0;
g.MutationObserver = class { observe() {} };
g.document = { body: {}, getElementById: () => null, querySelector: (sel) => (/data-go="start"/.test(sel) ? { click: () => startClicks++ } : null) };
g.jCard = (o) => (g.__cards ||= []).push(o);
g.state = { age: 0, dead: false, stats: { Happiness: 50, Health: 50, Smarts: 50, Looks: 50 } };
g.renderStats = () => {}; g.say = () => {}; g.notice = (t, d) => (g.__notes ||= []).push([t, d]);

load("newlife-extras.js");
const NL = window.FL_NEWLIFE; ok(!!NL, "FL_NEWLIFE cargado");

// ---- helper: el extra se mezcla en el pick, incluida la forma funcion y fx
NL.add({ id: "t1", label: "T", run: (done) => done({ species: "Saiyan", fx: { a: 1 } }) });
NL.press("t1"); ok(startClicks === 1, "press toca el boton Start");
localStorage.setItem("bitlifepp-pick", JSON.stringify({ first: "Ana", g: "f" }));
let pick = JSON.parse(store["bitlifepp-pick"]); ok(pick.species === "Saiyan" && pick.fx.a === 1 && pick.first === "Ana", "extra objeto mezclado en el pick");
NL.add({ id: "t2", label: "T2", run: (done) => done((p) => ({ first: p.g === "f" ? "Gine" : "Bardock", fx: { b: 2 } })) });
NL.press("t2"); localStorage.setItem("bitlifepp-pick", JSON.stringify({ first: "Ana", g: "f" }));
pick = JSON.parse(store["bitlifepp-pick"]); ok(pick.first === "Gine" && pick.fx.b === 2, "extra funcion ve el pick");
localStorage.setItem("bitlifepp-pick", JSON.stringify({ first: "Zoe" })); ok(JSON.parse(store["bitlifepp-pick"]).first === "Zoe", "sin pending no toca el pick");
localStorage.setItem("otra-cosa", "x"); ok(store["otra-cosa"] === "x", "otras llaves pasan intactas");

// ---- start at 18: politica y preguntas
load("start-at-18.js");
const S = window.FL_START18; ok(!!S && S.QUESTIONS.length === 5, "start18 cargado, 5 preguntas");
let bad0 = 0, bad2 = 0; const labels = ["Study hard", "Steal a candy bar", "Skip class", "Help a friend"];
for (let i = 0; i < 2000; i++) { if (/Steal|Skip/.test(labels[S.choose(labels, 0)])) bad0++; if (/Steal|Skip/.test(labels[S.choose(labels, 2)])) bad2++; }
ok(bad0 === 0, "riesgo 0 nunca elige lo turbio (" + bad0 + ")"); ok(bad2 > 700 && bad2 < 1300, "riesgo 2 lo elige a veces (" + bad2 + "/2000)");
ok(S.choose(["Steal"], 0) === 0, "si solo hay opcion turbia igual elige una"); ok(S.choose([], 1) === -1, "sin opciones -> -1");
ok(S.policy([0, 2, 2, 0, 0]) === 0 && S.policy([2, 3, 0, 2, 2]) === 2 && S.policy([1, 1, 1, 1, 1]) === 1, "politica 0..2");
const lines = S.applyAnswers([0, 0, 0, 0, 0]); ok(lines.length === 5 && state.stats.Smarts > 50, "las respuestas cambian stats");
const lo = S.applyAnswers([2, 2, 2, 2, 2]); ok(state.stats.Happiness >= 0 && state.stats.Happiness <= 100, "stats acotados");

// ---- piloto contra un juego falso: llega a 18, cierra modales, elige segun la politica
function fakeGame({ modalChance = 0.4, sticky = false } = {}) {
  const chosen = []; const st = { age: 0, dead: false };
  const ev = { innerHTML: "", querySelectorAll: () => [], querySelector: () => null };
  const evWrap = { classList: { _o: false, contains() { return this._o; }, add() { this._o = true; }, remove() { this._o = false; } } };
  const screen = { classList: { contains: () => false, remove() {} } };
  const mk = (t) => ({ dataset: { c: "0" }, textContent: t, click() { chosen.push(t); if (!sticky) evWrap.classList._o = false; } });
  const ageBtn = { click() { st.age++; if (Math.random() < modalChance) { evWrap.classList._o = true; const b = [mk("Study"), mk("Steal something"), mk("Talk to a teacher")]; ev.innerHTML = "x".repeat(10 + st.age) + Math.random(); ev.querySelectorAll = () => b; } } };
  let tim = null; const timers = { setInterval: (f) => (tim = setInterval(f, 1)), clearInterval: () => clearInterval(tim) };
  return { st, ev, evWrap, screen, ageBtn, chosen, timers };
}
const run = (opt, risk) => new Promise((res) => { const G = fakeGame(opt); S.autopilot({ state: G.st, evWrap: G.evWrap, ev: G.ev, screen: G.screen, ageBtn: G.ageBtn, setInterval: G.timers.setInterval, clearInterval: G.timers.clearInterval, risk, interval: 1, onEnd: (r, a) => res({ r, a, G }) }); });
(async () => {
  const a = await run({}, 0); ok(a.r === "ok" && a.a === 18, "piloto llega a 18 (" + a.r + "," + a.a + ")"); ok(a.G.chosen.length > 0 && !a.G.chosen.some((t) => /Steal/.test(t)), "riesgo 0: nunca elige 'Steal' (" + a.G.chosen.length + " decisiones)");
  const b = await run({ modalChance: 0.9 }, 2); ok(b.r === "ok", "con muchos modales tambien llega"); ok(b.G.chosen.some((t) => /Steal/.test(t)), "riesgo 2: alguna vez elige lo turbio");
  const c = await run({ modalChance: 1, sticky: true }, 0); ok(c.r === "stuck", "modal que no cierra -> detecta atasco (" + c.r + ")");
  // DBZ: el boton de New Life usa los datos reales del mundo DBZ
  load("dbz/dbz-world.js"); load("dbz/dbz-newlife.js");
  const W = window.FL_DBZ_WORLD; ok(W && Object.keys(W.races).length === 4, "4 razas DBZ");
  g.__cards = []; NL.press("dbz"); ok(g.__cards.length === 1 && g.__cards[0].choices.length === 4, "boton DBZ abre selector de 4 razas");
  g.__cards[0].choices[0][1](); setTimeout(() => {
    const c2 = g.__cards[1]; ok(c2 && c2.choices.length === W.races.saiyan.places.length, "luego elige ciudad del planeta");
    startClicks = 0; c2.choices[2][1]();
    localStorage.setItem("bitlifepp-pick", JSON.stringify({ g: "f", first: "Ana", last: "Lopez", country: "es" }));
    const p = JSON.parse(store["bitlifepp-pick"]);
    ok(startClicks === 1 && p.species === "Saiyan" && p.country === "jp" && p.city === W.races.saiyan.places[2] && p.last === W.races.saiyan.lastName && p.first !== "Ana" && p.fx.dbz.race === "saiyan", "pick de vida Saiyan: " + JSON.stringify(p).slice(0, 160));
    // START AT 18: birthYear valido
    NL.press("start18"); localStorage.setItem("bitlifepp-pick", JSON.stringify({ birthYear: 2020 }));
    const q = JSON.parse(store["bitlifepp-pick"]); ok(q.birthYear + 18 <= 2026 && q.fx.start18, "start18 corrige birthYear imposible: " + q.birthYear);
    console.log(fails ? "FALLAS: " + fails : "TODO OK"); process.exit(fails ? 1 : 0);
  }, 300);
})();
