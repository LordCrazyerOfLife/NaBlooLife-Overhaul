// node dev/gang_sets_smoke.js (desde unsorted/). Humo de gang-sets + gang-own + gang-turf con mocks mínimos.
const fs = require("fs");
const html = {};
const el = (id) => html[id] || (html[id] = { classList: { contains: () => false, add() {}, remove() {} }, setAttribute() {}, getAttribute: () => "0", querySelector: () => null });
global.window = global;
let polys = 0, tips = 0;
const chain = () => new Proxy(function () {}, { get: (t, k) => (k === "addTo" || k === "on" || k === "setStyle" || k === "setTooltipContent" ? (...a) => chain() : chain()), apply: () => chain() });
global.L = { map: () => ({ fitBounds() {}, setView() {}, invalidateSize() {}, remove() {} }), tileLayer: () => chain(), latLngBounds: () => ({}), polygon: (pts) => { polys++; if (!pts.length || pts.some((p) => isNaN(p[0]) || isNaN(p[1]))) fail("poligono invalido"); return { addTo() { return this; }, bindTooltip() { tips++; }, on() {}, setStyle() {}, setTooltipContent() {} }; } };
global.fetch = () => Promise.resolve({ json: () => Promise.resolve([{ lat: "51.05", lon: "-114.07" }]) });
global.localStorage = { getItem: () => null, setItem() {} };
global.__doc = { append() {} }; 

global.document = { getElementById: (id) => el(id), addEventListener() {} };
const age = { fn: null };
global.document.getElementById = (id) => (id === "ageBtn" ? { addEventListener: (_, f) => (age.fn = f) } : el(id));
global.document.head = { append() {} }; global.document.createElement = () => ({});
global.state = { city: "Los Angeles", age: 10, money: 9999, stats: {}, country: "us" };
global.screen = { classList: { add() {}, remove() {} } }; global.sTitle = {}; global.sSub = { style: {} }; global.sBack = {}; global.sList = {};
global.ev = { classList: { remove() {} }, style: {} }; global.evWrap = { classList: { add() {}, remove() {} } };
let await_map; let last, soc, pops = []; global.socSelCard = (o) => (soc = o); global.jCard = (o) => (last = o); global.play = () => {};
global.say = () => {}; global.renderStats = () => {}; global.queuePopup = (fn) => pops.push(fn); global.iosConfirm = (a, b, f) => f();
global.CITIES = { us: ["Chicago"] };
const g = { member: false, heat: 0, rep: 0, earned: 0, yr: { acts: 0 } };
const cards = [];
window.FL_GANG_API = {
  G: () => g, ICON: "i", GANGS: [{ name: "GDs", nation: "folk" }, { name: "VLs", nation: "people" }, { name: "Slime", nation: "indie" }],
  fx: (gg, f) => { if (f.rep) gg.rep += f.rep; if (f.heat) gg.heat += f.heat; return []; },
  card: (t, l, r, a) => (last = { title: t, lead: l, a }, cards.push(t)), money: (n) => "$" + n,
  row: (id, i, t, s) => `<${id}|${t}|${s}>`, E: (x) => x, clampN: (v, a, b) => Math.max(a, Math.min(b, v)), openGang() {}, busted: () => false,
};
new Function(fs.readFileSync("../mod/content-packs/gang-sets-data.js", "utf8"))();
for (const f of ["gang-sets", "gang-turf", "gang-own", "gang-scenes", "gang-life"]) new Function(fs.readFileSync("../mod/content-packs/" + f + ".js", "utf8"))();
const fail = (m) => { throw new Error(m); };
setTimeout(() => {
  const O = window.FL_GANG_OWN, S = window.FL_GANG_SETS, Tn = window.FL_GANG_TURF;
  if (!O || !S || !Tn) fail("no cargó");
  if (!S.SETS.Chicago || S.SETS.Chicago.length !== 3) fail("chicago");
  // desde los 10, sin ser miembro
  O.gate(() => {}); if (!last.choices.some((c) => c[0] === "Found your own set")) fail("gate 10");
  state.age = 9; O.gate(() => {}); state.age = 10;
  O.gate(() => {}); last.choices[0][1](); soc.onGo(0);
  Object.assign(el("gsName"), { value: "Test Mob", focus() {} });
  global.document.getElementById("gsGo").onclick();
  const o = O.get(); if (!o || o.size !== 0) fail("fundar con 0 miembros");
  // +4 por año
  state.age = 11; age.fn(); setTimeout(() => {}, 0);
}, 50);
setTimeout(() => {
  const O = window.FL_GANG_OWN, Tn = window.FL_GANG_TURF, S = window.FL_GANG_SETS, o = O.get();
  if (o.size !== 4) fail("+4 por año: " + o.size);
  // acciones por edad: 11 años no ve negocios
  O.openOwn(); if (html.goBiz && /goBiz/.test(String(sList.innerHTML))) fail("negocios a los 11");
  // territorio: cuenta, escaramuza, tomar cuadra
  const k = Tn.count("Los Angeles"); if (!k.n || k.mine) fail("count");
  let flips = 0; for (let i = 0; i < 400; i++) if (Tn.skirmish("Los Angeles")) flips++;
  if (!flips) fail("sin escaramuzas");
  const keys = Object.keys(G_turf()["Los Angeles"] || {}); if (keys.length > 30) fail("turf cap");
  Tn.setOwner("Los Angeles", 0, o.n); if (Tn.count("Los Angeles").mine !== 1) fail("setOwner");
  // mapas
  Tn.openCountry(); Tn.openRegion("CA"); Tn.openCity("Los Angeles", () => {}); Tn.stop();
  Tn.openCity("Chicago", () => {}); Tn.stop();
  // a los 16 negocios, a los 21 modo infiltrado
  state.age = 16; o.size = 30; O.openOwn();
  if (!/goBiz/.test(sList.innerHTML) || !/goBranch/.test(sList.innerHTML)) fail("16+ ui");
  state.age = 22; O.gate(() => {}); // ya tiene gang -> openOwn
  g.own = null; O.gate(() => {}); if (!last.choices.some((c) => /undercover/i.test(c[0]))) fail("undercover");
  last.choices.find((c) => /undercover/i.test(c[0]))[1](); soc.onGo(0); if (!g.cop || !g.cop.active) fail("cop");
  // ciudad sin catálogo: se llena con las gangs que ya hay y cada cuadra tiene nombre
  state.city = "Calgary"; g.own = { n: "Mine", c: "Calgary", ty: "street", size: 20, cash: 5000, biz: ["sales"], yr: state.age, acts: 0, born: 10, cityRep: {}, heatC: {}, grudges: {}, allies: [], branches: [], fort: {}, rent: {}, bio: [] };
  state.age = 22; g.cop = null;
  const calg = Tn.count("Calgary"); if (calg.n < 16 || calg.by["-"] || Object.keys(calg.by).length < 12) fail("calgary vacía o con un solo dueño " + JSON.stringify(calg.by));
  Tn.openCityGrid("Calgary", () => {}); if (!/<text/.test(sList.innerHTML) || !/gtLegend/.test(sList.innerHTML)) fail("mapa sin nombres");
  Tn.stop();
  // todas las escenas, todas las opciones, ganando y perdiendo
  const SC = window.FL_GANG_SCENES; let n = 0;
  const rnd = Math.random;
  for (const kind of Object.keys(SC.SC)) for (const forced of [0.001, 0.999]) {
    for (let v = 0; v < SC.SC[kind].length * 3; v++) {
      Math.random = rnd; last = null; g.own.cash = 9000; state.money = 99999; g.own.size = 20;
      SC.run(kind, () => {}, { biz: "Street sales", turf: { c: "Calgary", z: 0 }, free: true });
      if (!last || !last.choices) continue;
      if (last.choices.length !== 3) fail(kind + " no tiene 3 opciones");
      for (const ch of last.choices) { Math.random = () => forced; ch[1](); n++; }
    }
  }
  Math.random = rnd;
  // mapa 2D real (Leaflet simulado): polígonos Voronoi por cuadra, con nombre
  // el testigo solo sale por trato
  if (/goWit/.test(sList.innerHTML)) fail("goWit visible");
  O.openOwn(); if (/goWit/.test(sList.innerHTML)) fail("witness row");
  SC.deal("prison", () => {}); if (last.choices.length !== 3) fail("deal 3 opciones");
  last.choices[0][1](); if (g.own) fail("witness no cerró la gang");
  console.log("OK smoke own/turf/sets/scenes", n, "opciones");
  state.city = "Calgary"; Tn.openCity("Calgary", () => {});
  setTimeout(() => { if (!/gtMap/.test(sList.innerHTML) || polys < 16 || tips !== polys) fail("mapa 2D " + polys + "/" + tips + " " + (window.__gtErr && window.__gtErr.stack)); Tn.stop(); console.log("OK mapa 2D", polys, "territorios"); }, 100);
  return;
}, 150);
function G_turf() { return window.FL_GANG_API.G().turf || {}; }
// vida de cada set: simula 3000 pasos en 3 ciudades, comprueba variedad de eventos, estado acotado y perfiles
setTimeout(() => {
  const Tn = window.FL_GANG_TURF, LF = window.FL_GANG_LIFE; if (!LF) { console.log("FAIL sin FL_GANG_LIFE"); process.exit(1); }
  const kinds = {}; let flips = 0;
  for (const c of ["Los Angeles", "Calgary", "Chicago"]) for (let i = 0; i < 1000; i++) { const f = Tn.skirmish(c); if (!f) continue; kinds[f.kind] = (kinds[f.kind] || 0) + 1; if (f.z != null) flips++; if (!f.text) { console.log("FAIL evento sin texto"); process.exit(1); } }
  const life = window.FL_GANG_API.G().life || {};
  if (Object.keys(life).length > 300) { console.log("FAIL life sin tope"); process.exit(1); }
  for (const k of ["spin", "diss", "ally", "recruit", "raid"]) if (!kinds[k]) { console.log("FAIL sin evento " + k, JSON.stringify(kinds)); process.exit(1); }
  const own = Tn.owner("Los Angeles", 0); const p = LF.profile("Los Angeles", own); if (p.rows.length < 6) { console.log("FAIL perfil"); process.exit(1); }
  console.log("OK vida de gangs", JSON.stringify(kinds), flips + " cambios de territorio");
  process.exit(0);
}, 400);
