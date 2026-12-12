// skills_lives_test.js (vm, sin jsdom) - cuantas vidas llegan al maximo de skills
// Carreras con skills: deportes de combate (MMA, WWE/pro wrestling, boxeo...), NBA, NFL, atletismo.
// Cada vida entrena TODAS sus sesiones en el skill mas bajo (juego optimo) y se mide:
//   - vidas con TODOS los skills al maximo de la carrera (100 en combate, 99 en NBA/NFL/atletismo)
//   - vidas con TODOS los skills a 90 o mas
// Run from unsorted/:  node dev/skills_lives_test.js [vidas]
// Default: 1000 vidas por carrera.
const path = require("path"), vm = require("vm"), fs = require("fs");
const LIVES = Math.max(1, parseInt(process.argv[2], 10) || 1000);
// ONLY=nba corre solo las carreras cuyo nombre lo contenga (para depurar rapido)
const ONLY = (process.env.ONLY || "").toLowerCase();
const picked = (nm) => !ONLY || nm.toLowerCase().includes(ONLY);
const root = path.resolve(__dirname, "..", "..");

// ---------------------------------------------------------------- random reproducible
let seed = 20261212;
const rndSeed = (s) => { seed = s >>> 0; };
Math.random = function () {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};

// ---------------------------------------------------------------- sandbox
function sandbox() {
  const store = {};
  const w = { console, Math, Date, JSON, Object, Array, String, Number, Set, Map, Promise, isNaN, isFinite, parseInt, parseFloat };
  w.window = w; w.global = w;
  vm.createContext(w);
  w.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  const el = () => ({ style: {}, classList: { add() {}, remove() {}, contains() { return false; } }, appendChild() {}, removeChild() {}, setAttribute() {}, addEventListener() {}, removeEventListener() {}, remove() {}, querySelector() { return null; }, querySelectorAll: () => [], innerHTML: "", textContent: "", onclick: null });
  w.document = {
    getElementById: (id) => (id === "ageBtn" ? { addEventListener() {} } : null),
    createElement: el, body: el(), head: el(), documentElement: el(),
  };
  w.usd = (n) => "$" + Math.round(n).toLocaleString("en-US");
  w.cur = () => "$";
  w.money = (n) => "$" + Math.round(n).toLocaleString("en-US");
  w.localPrice = (n) => n; w.inflFx = () => 1;
  w.play = () => {}; w.say = () => {}; w.renderStats = () => {}; w.addMoney = () => {}; w.stat = () => {};
  w.snd = () => {}; w.SND = () => {}; w.syncJob = () => {}; w.clearJob = () => {};
  w.CHEV = ""; w.BACK_ICON = "<";
  w.screen = { classList: { add() {}, remove() {}, contains() { return false; } } };
  w.sTitle = { textContent: "" }; w.sSub = { style: {} }; w.sBack = { innerHTML: "", onclick: null };
  w.openSpecialCareers = () => {};
  w.setTimeout = (f) => { try { f(); } catch (e) {} return 0; };
  w.notice = (t, b, cb) => { if (typeof cb === "function") cb(); };
  w.cards = [];
  w.jCard = (o) => { w.cards.push(o); };
  // filas pulsables: guarda un elemento por data-n para poder "tocar" la fila
  const els = new Map();
  const sList = {
    innerHTML: "", scrollTop: 0, insertAdjacentHTML() {},
    querySelector: () => null,
    querySelectorAll(sel) {
      if (sel !== "[data-n]") return [];
      const ids = [...new Set([...String(this.innerHTML).matchAll(/data-n="([^"]+)"/g)].map((m) => m[1]))];
      return ids.map((id) => {
        let e = els.get(id);
        if (!e) { e = { dataset: { n: id }, onclick: null, classList: { add() {}, remove() {}, contains() { return false; } }, querySelector() { return null; } }; els.set(id, e); }
        e.onclick = null;
        return e;
      });
    },
  };
  w.sList = sList;
  w.__rows = () => [...new Set([...String(sList.innerHTML).matchAll(/data-n="([^"]+)"/g)].map((m) => m[1]))];
  w.__click = (id) => { const e = els.get(id); if (!e || typeof e.onclick !== "function") return false; e.onclick(); return true; };
  w.__drain = (limit = 4000) => {
    let n = 0;
    while (w.cards.length && n++ < limit) {
      const c = w.cards.shift();
      try {
        if (c.choices && c.choices.length) {
          const good = c.choices.filter((x) => !/^(Retire|Not now|Back|Cancel|Decline|Pass|Stay|Finish)/.test(String(x[0])));
          (good.length ? good : c.choices)[0][1]();
        } else if (typeof c.ok === "function") c.ok();
      } catch (e) {}
    }
  };
  w.run = (f, name) => vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), w, { filename: name || f });
  return w;
}

const mkState = (age) => ({
  age, birthYear: 2026 - age, money: 5000000, dead: false, job: null, name: "Test", gender: "m",
  country: "us", stats: { Health: 90, Smarts: 70, Happiness: 60 }, prison: null,
});
const vals = (o) => Object.values(o).map((v) => Number(v) || 0);
const avg = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);

function blank() { return { by: {}, ever: 0, lives: 0, hit: 0, hit90: 0, years: 0, sumFinal: 0, maxed: 0, near: 0, total: 0, best: 0, top: 0 }; }
function tally(r, v, cap) {
  r.lives++;
  const m = Math.min(...v), a = avg(v);
  if (m >= cap || r.__ever) { r.hit++; r.years += r.__y || 0; }
  if (m >= 90) r.hit90++;
  r.sumFinal += a;
  r.maxed += v.filter((x) => x >= cap).length;
  r.near += v.filter((x) => x >= 90).length;
  r.total += v.length;
  if (a > r.best) r.best = a;
  const t = Math.max(...v);
  if (t > r.top) r.top = t;
}

// ---------------------------------------------------------------- 1) deportes de combate
function combat(sport, cap) {
  const w = sandbox();
  w.run("scripts/tools/era-money.js", "era-money.js");
  w.run("mod/content-packs/combat-data.js", "combat-data.js");
  w.run("mod/content-packs/combat-sports.js", "combat-sports.js");
  const X = w.FL_COMBAT, A = X.api;
  const blocks = { cond: ["cond", "stam"], str: ["str"], agi: ["agi"], tech: ["tech"], def: ["def"], film: ["comp", "disc"] };
  const r = blank();
  for (let life = 0; life < LIVES; life++) {
    w.state = mkState(18);
    w.state.combat = undefined;
    rndSeed(20261212 + life * 7919 + sport.length);
    X.begin(sport, "local");
    const n = X.state();
    r.__y = 0;
    for (let y = 0; y < 40; y++) {
      let guard = 0;
      while (n.sess > 0 && guard++ < 30) {
        if (n.fat > 55) { A.trainBlock(n, "rest"); continue; }
        let bk = null, bv = 1e9;
        for (const k of Object.keys(blocks)) for (const at of blocks[k]) if (n.attrs[at] < bv) { bv = n.attrs[at]; bk = k; }
        if (bv >= cap) break;
        A.trainBlock(n, bk);
      }
      if (Math.min(...vals(n.attrs)) >= cap) { r.__ever = true; if (!r.__y) r.__y = y + 1; }
      w.state.age++;
      try { X.tick(); } catch (e) {}
      if (!n.active || n.retired) break;
    }
    tally(r, vals(n.attrs), cap);
    for (const [k, v] of Object.entries(n.attrs)) r.by[k] = (r.by[k] || 0) + v;
  }
  if (process.env.ATTRS) {
    const o = {};
    for (const k of Object.keys(r.by)) o[k] = (r.by[k] / r.lives).toFixed(1);
    console.log(`${sport} media final por attr:`, JSON.stringify(o));
  }
  return r;
}

// ---------------------------------------------------------------- 2) NBA / NFL / atletismo (mismo patron de UI)
function skillPack(packFile, dataFiles, glob, start, cap) {
  const w = sandbox();
  for (const d of dataFiles) w.run(d, d.split("/").pop());
  w.run(packFile, packFile.split("/").pop());
  const X = w[glob];
  const r = blank();
  for (let life = 0; life < LIVES; life++) {
    w.cards.length = 0;
    w.state = mkState(18);
    rndSeed(20261212 + life * 101 + packFile.length);
    try { start(X); } catch (e) { continue; }
    w.__drain();
    let n = X.state();
    if (!n || !n.active || n.retired) continue;
    r.__y = 0;
    const keys = () => Object.keys(X.state().sk || {});
    for (let y = 0; y < 40; y++) {
      for (let guard = 0; guard < 40; guard++) {
        X.open();
        if (!w.__click("train")) break;
        const rows = w.__rows().filter((x) => keys().includes(x));
        if (!rows.length) break;
        const sk = X.state().sk;
        rows.sort((a, b) => (sk[a] || 0) - (sk[b] || 0));
        if (!w.__click(rows[0])) break;
        w.__drain();
        if ((X.state().trainLeft || 0) <= 0) break;
      }
      const sk = X.state().sk || {};
      if (Math.min(...vals(sk)) >= cap) { r.__ever = true; if (!r.__y) r.__y = y + 1; }
      w.state.age++;
      try { X.tick(); } catch (e) {}
      w.__drain();
      n = X.state();
      if (!n || !n.active || n.retired) break;
    }
    const fin = X.state().sk || {};
    tally(r, vals(fin), cap);
    for (const [k, v] of Object.entries(fin)) r.by[k] = (r.by[k] || 0) + v;
  }
  if (process.env.ATTRS) {
    const o = {};
    for (const k of Object.keys(r.by)) o[k] = (r.by[k] / r.lives).toFixed(1);
    console.log(`${packFile.split("/").pop()} media final por skill:`, JSON.stringify(o));
  }
  return r;
}

// ---------------------------------------------------------------- run
const t0 = Date.now();
console.log(`skills_lives_test: ${LIVES} vidas por carrera, juego optimo (todas las sesiones al skill mas bajo)`);

const rows = [];
const w0 = sandbox();
w0.run("mod/content-packs/combat-data.js", "combat-data.js");
const sports = Object.keys(w0.FL_COMBAT_DATA.SPORTS || {}).filter((k) => (w0.FL_COMBAT_DATA.SPORTS[k].since || 0) <= 2026);
for (const sport of sports) {
  const nm = `combate: ${w0.FL_COMBAT_DATA.SPORTS[sport].n || sport}`;
  if (!picked(nm)) continue;
  const r = combat(sport, 100);
  rows.push([nm, r, 100]);
}
const packs = [
  ["NBA", "mod/content-packs/nba.js", ["mod/content-packs/nba-data.js"], "FL_NBA", (X) => X.start(), 99],
  ["NFL", "mod/content-packs/nfl.js", ["mod/content-packs/nfl-data.js"], "FL_NFL", (X) => X.api.begin("WR"), 99],
  ["atletismo", "mod/content-packs/track.js", ["mod/content-packs/track-data.js", "mod/content-packs/track-events.js", "mod/content-packs/track-mini.js"], "FL_TRACK", (X) => X.api.begin("100", "m"), 99],
];
for (const [nm, file, datas, glob, start, cap] of packs) {
  if (!picked(nm)) continue;
  try { rows.push([nm, skillPack(file, datas, glob, start, cap), cap]); }
  catch (e) { console.log(`${nm}: ERROR ${e.message}`); }
}

console.log("\ncarrera                    | vidas | todo al max | todo >=90 | media final | skills al max | skills >=90 | mejor skill");
let allHit = 0, allLives = 0;
for (const [nm, r, cap] of rows) {
  allHit += r.hit; allLives += r.lives;
  console.log(
    `${nm.padEnd(26)} | ${String(r.lives).padStart(5)} | ${String(r.hit).padStart(5)}       | ${String(r.hit90).padStart(5)}     | ${avg([r.sumFinal / Math.max(1, r.lives)]).toFixed(1).padStart(11)} | ${(r.total ? (100 * r.maxed) / r.total : 0).toFixed(1).padStart(12)}% | ${(r.total ? (100 * r.near) / r.total : 0).toFixed(1).padStart(10)}% | ${r.top.toFixed(0).padStart(3)}`,
  );
}
console.log(`\nRESUMEN: ${allHit} de ${allLives} vidas con TODOS los skills al maximo (${((100 * allHit) / Math.max(1, allLives)).toFixed(1)}%)`);
console.log(`Tiempo: ${((Date.now() - t0) / 1000).toFixed(1)} s`);
console.log("OK");
