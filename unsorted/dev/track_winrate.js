// track_winrate.js (Node, vm, sin navegador) - cuantas veces terminas primero en Track & Field con stats "normales"
// Run from unsorted/:  node dev/track_winrate.js
const path = require("path"), vm = require("vm"), fs = require("fs");
const P = path.resolve(__dirname, "..", "..", "mod", "content-packs") + path.sep;
const w = { console, Math, Date, JSON, Object, Array, String, Number, Set, Promise, isNaN, isFinite };
w.window = w; w.global = w; w.document = { getElementById: () => ({ addEventListener() {} }), body: null }; vm.createContext(w);
const mk = (age, g) => ({ age, birthYear: 2026 - age, money: 1e5, dead: false, job: null, name: "T", gender: g || "m", country: "us", stats: { Health: 75, Smarts: 65, Happiness: 60 } });
w.state = mk(14); w.cur = () => "$"; w.usd = (n) => "$" + Math.round(n); w.play = () => {}; w.say = () => {}; w.renderStats = () => {};
w.CHEV = ""; w.BACK_ICON = "<"; w.screen = { classList: { add() {}, remove() {}, contains() { return false; } } };
w.sTitle = { textContent: "" }; w.sSub = { style: {} }; w.sBack = { innerHTML: "", onclick: null };
w.sList = { innerHTML: "", scrollTop: 0, querySelectorAll: () => [], querySelector: () => null, insertAdjacentHTML() {} };
w.openSpecialCareers = () => {}; const cards = []; w.jCard = (o) => cards.push(o); w.notice = (t, b, cb) => { if (typeof cb === "function") cb(); };
w.setTimeout = (f) => { try { f(); } catch (e) {} return 0; };
const load = (f) => vm.runInContext(fs.readFileSync(P + f, "utf8"), w, { filename: f });
load("track-data.js"); load("track-events.js"); load("track-mini.js"); w.FL_TRACK_MINI.auto = true; load("track.js");
const A = w.FL_TRACK.api, M = w.FL_TRACK_MINI, e100 = A.EVT("100");
const drain = () => { let n = 0; while (cards.length && n++ < 80000) { const c = cards.shift(); if (c.choices && c.choices.length) { const ok = c.choices.filter((x) => !/^(Retire|Not now|Back|Cancel|Decline|Pass|Finish college|Stay)/.test(String(x[0]))); (ok.length ? ok : c.choices)[0][1](); } else if (c.ok) c.ok(); } };
const mkAth = (ov) => { w.state = mk(22); w.state.track = undefined; cards.length = 0; A.begin("100", "m"); drain(); const n = w.state.track; Object.keys(n.sk).forEach((k) => (n.sk[k] = ov)); n.exp["100"] = 9; n.fit = 70; n.stage = "pro"; return n; };
const pct = (a, b) => (100 * a / b).toFixed(0).padStart(3) + "%";
const meets = [["hsState", "State HS"], ["colConf", "Conference"], ["ncaa", "NCAA"], ["nat", "Nationals"], ["dl", "Diamond L."], ["wc", "Worlds"], ["oly", "Olympics"]];
const head = "overall".padEnd(9) + meets.map((m) => m[1].padStart(11)).join("");

console.log("\n1) SIMULACION PURA, 100m, sin minijuego (nota 50), 3000 carreras por celda. % de PRIMEROS puestos");
console.log(head);
for (const ov of [40, 50, 60, 70, 80]) { const n = mkAth(ov); let row = String(ov).padEnd(9); for (const [k] of meets) { let win = 0; const N = 3000; for (let i = 0; i < N; i++) if (A.resolve(n, e100, A.MEETS[k], 50, 0).place === 1) win++; row += pct(win, N).padStart(11); } console.log(row); }

console.log("\n2) CARRERA 2D (bot de 10 taps/s) contra el campo REAL de cada campeonato, 150 por celda. % primero / % podio");
const SK = (o) => Math.min(1, Math.max(0, (o - 20) / 79));
const race = (ovr, rivals) => { const S = { s: SK(ovr), hard: 1, attempts: 1, flash() {}, dim() {}, rivals }; const G = M._make("100", S); let t = 0, ft = 0, side = 0; const dt = 1 / 60; if (G.start) G.start(); while (!G.done && t < 120) { t += dt; ft += dt; if (t > 3.2 && ft > 0.1) { ft = 0; G.down(side ? "R" : "L"); G.up(side ? "R" : "L"); side = 1 - side; } G.update(dt); } return G.place; };
console.log(head);
for (const ov of [40, 50, 60, 70]) { const n = mkAth(ov); let row = String(ov).padEnd(9); for (const [k] of meets) { let win = 0, pod = 0; const N = 150; for (let i = 0; i < N; i++) { const f = A.mkField(n, e100, A.MEETS[k], 7); const p = race(ov, f.map((a) => Math.round(a.s * 100))); if (p === 1) win++; if (p <= 3) pod++; } row += (pct(win, N) + "/" + pct(pod, N).trim()).padStart(11); } console.log(row); }

console.log("\n3) CARRERAS COMPLETAS desde los 14 (100m, stats iniciales al azar, primera opcion en cada carta, sin minijuego), 600 carreras");
const C = { n: 0, hs: 0, college: 0, schol: 0, walk: 0, quit: 0, ncaa: 0, pro: 0, nat: 0, wc: 0, oly: 0, olyMed: 0, wr: 0, natTitles: 0, wcTitles: 0 }, startOvr = [], peak = [];
for (let c = 0; c < 600; c++) {
  w.state = mk(14); w.state.track = undefined; cards.length = 0; A.begin("100", "m"); drain(); startOvr.push(w.FL_TRACK.ovr()); let mx = 0;
  for (let y = 0; y < 26; y++) { w.state.age++; try { w.FL_TRACK.tick(); drain(); } catch (e) {} const n = w.state.track; if (!n) break; mx = Math.max(mx, w.FL_TRACK.ovr()); if (n.retired) break; }
  const n = w.state.track; C.n++; peak.push(mx);
  if (n.ach.hsTitle) C.hs++; if (n.ach.college) C.college++; if (n.ach.college && !n.walkOn) C.schol++; if (n.walkOn) C.walk++; if (n.legacy && /scholarship/.test(n.legacy.how || "")) C.quit++; if (n.ach.ncaaChamp) C.ncaa++; if (n.ach.pro) C.pro++; if (n.ach.natChamp) C.nat++; if (n.ach.worldChamp) C.wc++; if (n.ach.olympian) C.oly++; if (n.ach.olyMedal) C.olyMed++; if (n.ach.wr) C.wr++;
  C.natTitles += n.medals.nat.g; C.wcTitles += n.medals.wc.g;
}
const avg = (a) => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(0);
console.log(`overall inicial promedio a los 14: ${avg(startOvr)} | overall pico promedio: ${avg(peak)}`);
console.log(`titulo estatal HS: ${pct(C.hs, C.n)} | beca de verdad: ${pct(C.schol, C.n)} | walk-on (sin beca): ${pct(C.walk, C.n)} | sin beca y lo dejo: ${pct(C.quit, C.n)}`);
console.log(`campeon NCAA: ${pct(C.ncaa, C.n)} | llego a pro con contrato: ${pct(C.pro, C.n)}`);
console.log(`campeon nacional: ${pct(C.nat, C.n)} | campeon mundial: ${pct(C.wc, C.n)} | olimpico: ${pct(C.oly, C.n)} | medalla olimpica: ${pct(C.olyMed, C.n)} | record mundial: ${pct(C.wr, C.n)}`);
console.log(`titulos nacionales por carrera: ${(C.natTitles / C.n).toFixed(2)} | oros en Mundiales por carrera: ${(C.wcTitles / C.n).toFixed(2)}`);
