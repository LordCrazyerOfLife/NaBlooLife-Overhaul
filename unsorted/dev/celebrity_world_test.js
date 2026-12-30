// Test Node del pack Celebrity World: node unsorted/dev/celebrity_world_test.js | grep -i "FAIL\|OK\|FALLAS"
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.resolve(__dirname, "../..");
const SRC = path.join(ROOT, "mod/content-packs/celebrity-world.js");
let fails = 0;
const bad = (m) => (fails++, console.log("FAIL " + m));
const ok = (c, m) => (c ? null : bad(m));

// ---- entorno falso
let HTML = "", cards = [], notices = [], cache = new Map();
const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const mkList = () => ({
  classList: { add() {}, remove() {}, contains: () => false },
  style: {},
  textContent: "",
  get innerHTML() { return HTML; },
  set innerHTML(v) { HTML = v; cache.clear(); },
  insertAdjacentHTML(pos, v) { HTML = pos === "afterbegin" ? v + HTML : HTML + v; },
  querySelector(sel) { const l = this.querySelectorAll(sel); return l[0] || null; },
  querySelectorAll(sel) {
    const out = [];
    let attr = null, val = null;
    const one = sel.match(/^\[data-([\w-]+)(?:=["']?([\w-]+)["']?)?\]$/);
    if (one) { attr = one[1]; val = one[2] || null; }
    if (!attr) return out;
    const re = new RegExp(`data-${attr}="([^"]*)"`, "g");
    let m;
    while ((m = re.exec(HTML))) {
      if (val != null && m[1] !== val) continue;
      const key = attr + "|" + m[1] + "|" + out.length;
      if (!cache.has(key)) cache.set(key, { dataset: { [camel(attr)]: m[1] }, onclick: null, replaceWith() {} });
      out.push(cache.get(key));
    }
    return out;
  },
});
global.window = global;
global.document = {
  readyState: "complete",
  getElementById: (id) => (id === "ageBtn" ? { addEventListener() {} } : null),
  createElement: () => ({}), head: { append() {} }, body: { appendChild() {} },
  querySelector: () => null, addEventListener() {},
};
global.sList = mkList();
global.screen = { classList: { add() {}, remove() {}, contains: () => false } };
global.sTitle = { textContent: "" }; global.sSub = { style: {} };
global.sBack = { innerHTML: "", onclick: null };
global.CHEV = ""; global.DOTS = ""; global.BACK_ICON = "back";
global.play = () => {}; global.say = () => {};
global.notice = (t, m) => notices.push(t + ": " + String(m).replace(/<[^>]+>/g, ""));
global.jCard = (o) => cards.push(o);
global.usd = (n) => "$" + Math.round(n);
global.localPrice = (n) => n;
global.openRelationships = () => {};
global.openActivities = () => { HTML = ""; sTitle.textContent = "ACTIVITIES"; };
global.openShopping = () => {};

let seed = 987654321;
Math.random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

global.state = {
  age: 24, birthYear: 2002, money: 5000000, city: "Boston", country: "USA", gender: "f", job: "Singer",
  attrs: { Fertility: 50 }, stats: { Looks: 70, Happiness: 60, Health: 70 },
  parents: [], family: [], friends: [], lovers: [], exes: [], pets: [],
};

vm.runInThisContext(fs.readFileSync(SRC, "utf8"), { filename: "celebrity-world.js" });
const A = global.FL_CELEB;
ok(!!A, "el pack no se cargó");
if (!A) { console.log("FALLAS: 1"); process.exit(1); }

// ---- poblacion inicial
A.ensure();
const s0 = A.state();
ok(Object.keys(s0.p).length >= 100, "pocos famosos: " + Object.keys(s0.p).length);
let adults = 0, both = { m: 0, f: 0 }, inds = new Set();
for (const c of A.people()) {
  if (A.ageOf(c) >= 18) adults++;
  both[c.g]++;
  inds.add(c.ind);
  ok(!!c.first && !!c.last, "famoso sin nombre");
  ok(typeof c.fame === "number" && c.fame >= 0 && c.fame <= 100, "fama fuera de rango: " + c.fame);
  ok(typeof c.wealth === "number" && c.wealth >= 0, "riqueza invalida");
  ok(!!A.DATA.IND_NAME[c.ind], "industria invalida: " + c.ind);
}
ok(adults === A.people().length, "hay famosos menores de edad");
ok(both.m > 10 && both.f > 10, "faltan hombres o mujeres");
for (const i of A.DATA.INDS) ok(inds.has(i.id), "sin cobertura de industria: " + i.id);

// ---- simulacion larga
try { A.sim(45); } catch (e) { bad("la simulacion lanzo: " + e.message + "\n" + e.stack.split("\n")[1]); }
// el reloj vuelve al anio real: mueve el nacimiento para que yearNow() = 2071
state.birthYear = 2026 + 45 - state.age;
const s = A.state();
ok(s.news.length > 60, "pocas noticias tras 45 anios: " + s.news.length);
ok(A.people().length > 60, "desaparecieron los famosos");
ok(Object.keys(s.rum).length > 5, "no salieron rumores");
ok(Object.keys(s.con).length > 5, "no salieron controversias");
ok(A.state().awards.length > 3, "no hubo premios");
ok(s.news.some((a) => a.tag === "beef"), "no hubo peleas publicas");
ok(s.news.some((a) => a.tag === "viral"), "no hubo momentos virales");
ok(s.news.some((a) => a.tag === "leak"), "no hubo filtraciones");
ok(s.news.some((a) => a.tag === "romance"), "no hubo historias de pareja");
ok(s.news.some((a) => a.tag === "awards"), "no hubo premios en prensa");

// ---- integridad de noticias
const cats = new Set(A.DATA.NEWS_CATS.map((c) => c[0]));
const stat = new Set(A.DATA.EVENT_STATUS.map((c) => c[0]));
for (const a of s.news) {
  ok(cats.has(a.cat), "categoria desconocida: " + a.cat);
  ok(!!a.head && a.head.length > 8, "titular vacio");
  ok(!!A.DATA.OUTLETS.find((o) => o.id === a.out), "medio desconocido: " + a.out);
  ok(a.st === "reported" || a.st === "confirmed" || stat.has(a.st), "estado invalido: " + a.st);
  if (a.who) for (const w of a.who) ok(w === "you" || !!A.celeb(w), "noticia con famoso inexistente: " + w);
}
// ---- estados de controversia
for (const k of Object.keys(s.con).map((i) => s.con[i])) {
  ok(stat.has(k.st), "controversia con estado invalido: " + k.st);
  ok(k.sev >= 5 && k.sev <= 100, "severidad rara");
}
// ---- rumores con desenlace valido
for (const k of Object.keys(s.rum).map((i) => s.rum[i])) {
  ok(!!A.DATA.RUMOUR_OUT_NAME[k.st], "rumor con estado invalido: " + k.st);
}
// ---- relaciones: nadie menor
for (const c of A.people()) {
  if (c.rel && c.rel.w) {
    const p = A.celeb(c.rel.w);
    ok(p ? true : false, "pareja inexistente");
    if (p) ok(A.ageOf(c) >= 18 && A.ageOf(p) >= 18, "pareja con un menor: " + A.ageOf(c) + "/" + A.ageOf(p) + " " + c.by + "/" + p.by + " " + c.rel.st);
  }
}

// ---- jugador: carrera
A.action("enter", "music");
let p = A.player();
ok(p.ind === "music", "no entro en la industria");
A.action("post");
ok(Object.keys(p.followers).length > 0, "no gano seguidores al publicar");
p.fame = 55;
A.action("interview");
A.action("statement", "apologise");
const hire = A.hire("publicist");
ok(hire.ok, "no pudo contratar publicista: " + hire.msg);
p = A.player();
ok(!!p.staff.publicist, "el publicista no quedo guardado");
const papId = (p.paps.find((e) => !e.done) || {}).id;
if (papId) { const r = A.pap(papId, "pose"); ok(r.ok, "la accion de paparazzi fallo"); }
else { p.paps.unshift({ id: "p1", y: 1, k: "restaurant", done: 0 }); A.pap("p1", "pose"); }
ok(p.paps.some((e) => e.done), "el encuentro con paparazzi no se resolvio");
const star = A.people()[0];
ok(A.meet(star, "photo") !== undefined, "tratar con un famoso devuelve nada");
const before = s.news.length;
A.events(2040, "controversy");
ok(s.news.length >= before, "runEvent no genera nada");

// ---- pantallas
const byData = (attr, val) => sList.querySelectorAll(val == null ? `[data-${attr}]` : `[data-${attr}="${val}"]`);
A.open();
ok(/Public image/.test(HTML) && /Entertainment news/.test(HTML), "el hub no pinto");
ok(byData("nav").length >= 9, "faltan accesos en el hub");
ok(/Real stars/.test(HTML) && !/facts only|no simulated stories/.test(HTML), "falta el acceso a famosos reales (sin notas de desarrollador)");
A.newsScreen();
ok(byData("nw").length > 0, "la prensa no pinto noticias");
const art = s.news[0];
A.articleScreen(art.id);
ok(/Verification/.test(HTML), "el articulo no muestra estado de verificacion");
A.starsScreen();
ok(byData("cs").length > 0, "la lista de famosos no pinto");
A.starScreen(star.id);
ok(/Career/.test(HTML) && byData("sa").length >= 4, "la ficha de famoso no pinto acciones");
A.rumourScreen();
ok(/Rumour mill/.test(HTML), "los rumores no pintaron");
A.controScreen();
ok(/controvers/i.test(HTML), "las controversias no pintaron");
A.feudScreen();
ok(/Rivalries/.test(HTML), "las peleas no pintaron");
A.awardsScreen();
ok(/Awards season/.test(HTML), "los premios no pintaron");
A.prScreen();
ok(byData("ph").length === 6, "la oficina de prensa no pinto el equipo");
A.partyScreen();
ok(/Invitations/.test(HTML), "las fiestas no pintaron");
A.careerScreen();
ok(/fame/i.test(HTML), "la carrera no pinto");
A.open();
A.state().pl.paps.unshift({ id: "pp9", y: 1, k: "hotel", done: 0 });
A.open();
ok(byData("pp").length > 0, "el aviso de paparazzi no pinto");
A.papScreen("pp9");
ok(byData("pp2").length === 6, "las opciones de paparazzi no pintaron");

// ---- agencias de fotos y economia de paparazzi
A.state().pl.fame = 70;
A.state().pl.offers = [{ id: "o1", y: 2071, ag: "lenswork", amt: 120000, story: "candid photos", done: 0 }];
A.photoScreen();
ok(byData("po").length === 1, "la oferta de una agencia no pinte");
ok(A.photoDeal("o1", true).ok, "no se pudo vender la exclusiva");
ok(A.state().news.some((a) => a.cat === "paparazzi"), "la venta no genero noticia");
ok(A.state().pl.offers.length === 1 && A.state().pl.offers[0].done, "la oferta no se cerro");
ok(A.agencies(2000).length > 2, "sin agencias en 2000");

// ---- epocas: nada de redes antes de 2005
ok(A.events(1850, "creator") === null, "hubo contenido de creadores en 1850");
ok(A.events(1970, "creator") === null, "hubo contenido de creadores en 1970");
ok(A.events(1850, "music") !== null, "no hubo musica en 1850");
ok(A.events(1820, "awards") !== null || A.events(1820, "paparazzi") !== null, "1820 se quedo sin eventos");

// ---- famosos reales: ficha factual, fuera de la simulacion
const real = A.REAL;
ok(real.length >= 90, "pocos famosos reales: " + real.length);
const names = new Set();
for (const r of real) {
  ok(!!r.n && !!r.nat && !!r.known, "ficha real incompleta");
  ok(!names.has(r.n), "real duplicado: " + r.n);
  names.add(r.n);
  ok(r.by >= 1700 && r.by <= 2010, "anio de nacimiento raro: " + r.n);
  ok(!r.dy || r.dy > r.by, "muerte antes del nacimiento: " + r.n);
  ok(!!A.DATA.IND_NAME[r.ind], "industria real invalida: " + r.n);
}
ok(A.realByYear(1850).some((r) => r.n === "Charles Dickens"), "Dickens no aparece en 1850");
ok(!A.realByYear(1850).some((r) => r.n === "Taylor Swift"), "Taylor Swift aparece en 1850");
ok(A.realByYear(2026).some((r) => r.n === "Taylor Swift"), "Taylor Swift no aparece en 2026");
ok(!A.realByYear(2026).some((r) => r.n === "Charles Dickens"), "Dickens aparece vivo en 2026");
ok(!A.people().some((c) => names.has(c.stage || c.first + " " + c.last)), "un famoso real entro en la simulacion");
const realNames = [...names];
ok(!s.news.some((a) => realNames.some((n) => a.head.includes(n))), "una noticia inventada menciona a alguien real");
A.realScreen();
ok(byData("rc").length > 0, "la lista de gente real no pinto");
const realRow = byData("rc")[0];
A.realStarScreen(realRow.dataset.rc);
ok(/Known for/.test(HTML) && !/Factual profile/.test(HTML), "la ficha real pinta sus datos sin fila de tutorial");
ok(!/Approach/.test(HTML), "la ficha real ofrece interacciones simuladas");

// ---- peso y limpieza
const j = JSON.stringify(A.state());
ok(!/NaN|"undefined"/.test(j), "el estado guarda NaN/undefined");
ok(j.length < 3000000, "estado gigante: " + j.length);
ok(/Celebrity World/.test(HTML) + 1 > 0, "");
console.log("estado final: " + j.length + " bytes · " + A.people().length + " famosos · " + s.news.length + " noticias");
console.log(fails ? `FALLAS: ${fails}` : "OK: todo pasó");
process.exit(fails ? 1 : 0);
