// Smoke test de las carreras creativas (Indie, Producer, Modeling). Solo Node: node unsorted/dev/creative_smoke.js | grep -i "FAIL\|OK\|FALLAS"
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.resolve(__dirname, "../..");
const P = (f) => path.join(ROOT, "mod/content-packs", f);
let fails = 0;
const bad = (m) => (fails++, console.log("FAIL " + m));

// ---- 1. emojis
const emojiDir = path.join(ROOT, "unsorted/emoji");
const files = ["creative-core", "creative-world", "creative-events", "indie-music", "music-producer", "modeling"].map((n) => n + ".js");
for (const f of files) {
  const src = fs.readFileSync(P(f), "utf8");
  for (const m of src.matchAll(/E\("([0-9a-f-]+)"\)/g)) if (!fs.existsSync(path.join(emojiDir, m[1] + ".png"))) bad(`emoji ${m[1]} (${f})`);
}

// ---- 2. entorno falso
let HTML = "", cards = [], timers = [];
const els = {};
const mkEl = (id) => ({ id, value: "Test", onclick: null, style: {}, classList: { contains: (c) => new RegExp(`id="${id}"[^>]*class="[^"]*\b${c}\b|class="[^"]*\b${c}\b[^"]*"[^>]*id="${id}"`).test(HTML) || (c === "dis" && new RegExp(`class="row dis" id="${id}"`).test(HTML)), add() {}, remove() {} }, focus() {}, addEventListener(t, fn) { if (id === "ageBtn") ageHandlers.push(fn); }, insertAdjacentHTML() {}, querySelector: () => null, textContent: "", innerHTML: "" });
const ageHandlers = [];
global.window = global;
global.document = { readyState: "complete", getElementById: (id) => (id === "ageBtn" ? (els.ageBtn ||= mkEl("ageBtn")) : HTML.includes(`id="${id}"`) ? (els[id + "|" + HTML.length] ||= mkEl(id)) : null), createElement: () => ({}), head: { append() {} }, body: { appendChild() {} }, querySelector: () => null, addEventListener() {} };
const mk = () => ({ classList: { add() {}, remove() {} }, style: {}, set innerHTML(v) { HTML = v; Object.keys(els).forEach((k) => k !== "ageBtn" && delete els[k]); }, get innerHTML() { return HTML; }, querySelector: () => null, insertAdjacentHTML() {}, scrollTop: 0, textContent: "" });
global.sList = mk(); global.ev = mk(); global.evWrap = { classList: { add() {}, remove() {} } };
global.screen = { classList: { add() {}, remove() {} } }; global.sTitle = {}; global.sSub = { style: {} }; global.sBack = {};
global.state = { age: 24, money: 5e6, stats: { Looks: 60, Happiness: 60, Health: 60 }, city: "Los Angeles", firstName: "Ezi", jobs: [], dead: false };
global.syncProfile = () => {}; global.renderStats = () => {}; global.play = () => {}; global.say = () => {}; global.notice = () => {}; global.queuePopup = (f) => f();
global.openOccupation = () => {}; global.CHEV = ""; global.DOTS = ""; global.BACK_ICON = ""; global.usd = (n) => "$" + Math.round(n); global.localPrice = (n) => n;
global.openSpecialCareers = () => {};
global.jCard = (o) => cards.push(o);
global.socSelCard = (o) => o.onGo(0);
global.setTimeout = (fn, ms) => { if (ms === 0 || ms === 60 || ms === 80) return setImmediate(fn); timers.push(fn); return 0; };
const origST = global.setTimeout;
for (const f of ["creative-sc-real", "creative-sc-common", "creative-sc-indie-a", "creative-sc-indie-b", "creative-sc-prod-a", "creative-sc-prod-b", "creative-sc-model-a", "creative-sc-model-b", "creative-core", "creative-world", "creative-events", "creative-real-music", "creative-real-prod", "creative-real-models", "creative-real", "indie-music", "music-producer", "modeling"])
  vm.runInThisContext(fs.readFileSync(P(f + ".js"), "utf8"), { filename: f });

(async () => {
  await new Promise((r) => setImmediate(r)); await new Promise((r) => setImmediate(r));
  const X = global.FL_CREATIVE;
  if (!X || !global.FL_CREATIVE_WORLD || !global.FL_INDIE || !global.FL_PRODUCER || !global.FL_MODELING) return bad("packs no cargaron " + [!!X, !!global.FL_CREATIVE_WORLD, !!global.FL_INDIE, !!global.FL_PRODUCER, !!global.FL_MODELING]);

  // ---- 3. escenas: 3 opciones, texto, placeholders conocidos, todas las opciones ganando y perdiendo
  let nScenes = 0, nOpts = 0;
  const known = new Set(["star", "artist", "rival", "label", "brand", "city", "song", "producer", "agency"]);
  for (const [kind, list] of Object.entries(X.SC)) for (const s of list) {
    nScenes++;
    if (!s.t || !s.l || !Array.isArray(s.o) || s.o.length !== 3) { bad(`escena ${kind}/${s.t} no tiene 3 opciones`); continue; }
    for (const o of s.o) {
      nOpts++;
      if (!o[0] || !o[2] || !o[3] || !o[2].t || !o[3].t) bad(`opción vacía ${kind}/${s.t}`);
      for (const txt of [s.t, s.l, o[0], o[2].t, o[3].t]) for (const m of String(txt).matchAll(/\{(\w+)\}/g)) if (!known.has(m[1])) bad(`placeholder {${m[1]}} en ${kind}/${s.t}`);
    }
  }
  console.log(`escenas: ${nScenes}, opciones: ${nOpts}`);

  // ---- 4. fuzz: juega cada carrera con clics/elecciones al azar y años que pasan
  function click1(rng) {
    const ids = [...HTML.matchAll(/class="row( [^"]*)?" id="([^"]+)"/g)].filter((m) => !(m[1] || "").includes("dis")).map((m) => m[2]);
    if (cards.length && (rng() < 0.7 || !ids.length)) {
      const c = cards.pop(); cards = [];
      const ch = c.choices || []; if (!ch.length) return;
      ch[Math.floor(rng() * ch.length)][1]();
    } else if (ids.length) {
      const id = ids[Math.floor(rng() * ids.length)];
      const el = global.document.getElementById(id); el && el.onclick && el.onclick();
    } else {
      for (const k of ["crGo"]) { const el = global.document.getElementById(k); el && el.onclick && el.onclick(); }
    }
  }
  function lcg(seed) { let s = seed; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  for (const [id, fn, min] of [["indie", global.FL_INDIE, 12], ["prod", global.FL_PRODUCER, 14], ["model", global.FL_MODELING, 16]]) {
    for (let seed = 1; seed <= 6; seed++) {
      state.age = min; state.creative = null; HTML = ""; cards = [];
      const rng = lcg(seed * 977);
      const realRandom = Math.random; Math.random = rng;
      try {
        X.openCareer(id);
        for (let step = 0; step < 900; step++) {
          if (step % 40 === 39) { state.age++; ageHandlers.forEach((h) => h()); await new Promise((r) => setImmediate(r)); cards = []; if (state.creative && state.creative[id] && state.creative[id].on) fn.open(); }
          try { click1(rng); } catch (e) { throw new Error(`${id} seed ${seed} step ${step}: ${e.stack.split("\n").slice(0, 3).join(" | ")}`); }
        }
        const c = state.creative;
        if (seed === 1 && c && c[id]) { const o = c[id]; console.log(`${id}: age ${state.age} fame ${c.fame} fol ${X.totalFol(c)} cash ${Math.round(c.cash)} songs/beats/jobs ${(o.catalog||o.beats||o.portfolio||[]).length} log ${c.log.length}`); }
        if (!c || !c[id]) bad(`${id} nunca arrancó (seed ${seed})`);
        else if (JSON.stringify(c).length > 60000) bad(`${id} estado enorme ${JSON.stringify(c).length}`);
        if (c && (isNaN(c.fame) || c.fame < 0 || c.fame > 100)) bad(`${id} fama fuera de rango ${c.fame}`);
      } catch (e) { bad(e.message); }
      Math.random = realRandom;
    }
  }
  // ---- 5. recorrido guiado: la economía de verdad se mueve
  const drain = (n = 40) => { while (cards.length && n--) { const c = cards.pop(); cards = []; const ch = c.choices || []; if (ch.length) ch[0][1](); } };
  const clickId = (id) => { const el = global.document.getElementById(id); if (!el || !el.onclick) return false; el.onclick(); return true; };
  const yearPass = async () => { state.age++; ageHandlers.forEach((h) => h()); await new Promise((r) => setImmediate(r)); cards = []; };
  const pass = (ids, open) => { open(); for (const id of ids) { if (clickId(id)) { drain(); if (/id="crGo"/.test(HTML)) { clickId("crGo"); drain(); } for (let k = 0; k < 3 && /id="cPk0"/.test(HTML); k++) { clickId("cPk0"); drain(); } } } };
  Math.random = lcg(4242);
  state.age = 16; state.creative = null; HTML = ""; cards = []; state.money = 5e6;
  X.openCareer("indie"); clickId("crGo"); drain();
  for (let y = 0; y < 6; y++) { pass(["iWrite", "iWrite", "iRel", "iPerf"], () => global.FL_INDIE.open()); await yearPass(); }
  const ci = state.creative.indie;
  const rel = ci.catalog.filter((x) => x.out).length, st = ci.catalog.reduce((n, x) => n + (x.streams || 0), 0);
  console.log("indie guiado: lanzadas " + rel + ", streams " + st + ", fama " + state.creative.fame + ", caja " + Math.round(state.creative.cash));
  if (!rel) bad("indie: no se lanzó ninguna canción");
  if (rel && !st) bad("indie: sin streams tras varios años");
  state.age = 17; state.creative = null; HTML = ""; cards = [];
  X.openCareer("prod"); clickId("crGo"); drain();
  for (let y = 0; y < 6; y++) { pass(["pBeat", "pSell", "pNet", "pNet"], () => global.FL_PRODUCER.open()); await yearPass(); }
  const cp = state.creative.prod;
  console.log("producer guiado: beats " + cp.beats.length + ", vendidos " + cp.sold + ", clientes " + cp.clients.length + ", caja " + Math.round(state.creative.cash));
  if (!cp.sold && !cp.beats.length) bad("producer: no hizo beats");
  state.age = 16; state.creative = null; HTML = ""; cards = [];
  X.openCareer("model"); clickId("crGo"); drain();
  for (let y = 0; y < 6; y++) { pass(["mCast", "mCast", "mShoot"], () => global.FL_MODELING.open()); await yearPass(); }
  const cm = state.creative.model;
  console.log("modeling guiado: trabajos " + cm.portfolio.length + ", portadas " + cm.covers + ", fama " + state.creative.fame + ", caja " + Math.round(state.creative.cash));
  if (!cm.portfolio.length) bad("modeling: ningún trabajo");
  // ---- colabs reales: cada carrera abre la lista, elige al azar y termina sin errores
  for (const [car, age, ent] of [["indie", 17, "FL_INDIE"], ["prod", 17, "FL_PRODUCER"], ["model", 18, "FL_MODELING"]]) {
    state.age = age; state.creative = null; HTML = ""; cards = [];
    X.openCareer(car); clickId("crGo"); drain();
    const c = state.creative; c.fame = 30; c.cash = 900000; state.money = 900000;
    let hist0 = 0;
    for (let k = 0; k < 6; k++) {
      state.age = age + k; HTML = ""; cards = [];
      global[ent].open();
      const idRow = car === "indie" ? "iReal" : car === "prod" ? "pReal" : "mReal";
      if (!HTML.includes(idRow)) { bad("falta fila " + idRow); break; }
      clickId(idRow); drain();
      const pk = [...HTML.matchAll(/id="(cPk\d+)"/g)].map((m) => m[1]);
      if (pk.length < 4) { bad(car + ": lista real corta " + pk.length); break; }
      clickId(pk[Math.floor(Math.random() * pk.length)]); drain();
      cards = [];
    }
    const h = (state.creative.real || { hist: [] }).hist.filter((x) => x.car === car).length;
    console.log("real " + car + ": intentos " + h);
    if (h < 3) bad(car + ": colabs reales no registraron intentos (" + h + ")");
  }
  console.log(fails ? `FALLAS: ${fails}` : "OK: todo pasó");
  process.exit(fails ? 1 : 0);
})();
