// Test Node del pack Social Life: node unsorted/dev/social_life_test.js | grep -i "FAIL\|OK\|FALLAS"
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.resolve(__dirname, "../..");
const SRC = path.join(ROOT, "mod/content-packs/social-life.js");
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
    if (sel === "i.slf" || sel === "i.ffc" || sel === "i.fmc") return out;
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
global.renderStats = () => {};
global.usd = (n) => "$" + Math.round(n);
global.localPrice = (n) => n;
global.openRelationships = () => {
  HTML = '<div class="sec">Parents</div><div class="row sm" data-p="0"><div class="t"><b>Mom</b></div></div>';
  HTML = HTML; // la pantalla real existe; aqui solo simulamos
};
global.npcFace = () => ({ replaceWith() {} });
global.friendAge = (f) => state.age + (f.ageOffset || 0);
global.loverAge = (l) => state.age + (l.ageOffset || 0);
global.relAge = (f) => state.age + (f.ageOffset || 0);
let npcN = 0;
global.makeLover = () => ({ first: "Npc" + ++npcN, last: "Made", g: npcN % 2 ? "f" : "m", look: { hair: 1 }, ageOffset: 2, job: "Clerk", rel: 45 });

let seed = 12345;
Math.random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

// ---- estado base
global.state = {
  age: 26, birthYear: 2000, money: 100000, city: "Boston", country: "USA", gender: "f",
  attrs: { Fertility: 50 }, stats: { Looks: 60, Happiness: 60, Health: 70 },
  parents: [{ first: "Anna", last: "Stone", role: "Mother", g: "f", rel: 70, ageOffset: 30, look: { hair: 2 } }],
  family: [
    { first: "Peter", last: "Stone", kind: "sibling", g: "m", rel: 55, ageOffset: -3, look: { hair: 3 } },
    { first: "June", last: "Stone", kind: "grandparent", g: "f", rel: 60, ageOffset: 55, look: { hair: 4 } },
  ],
  friends: [
    { first: "Daniel", last: "Vega", g: "m", rel: 52, ageOffset: 1, look: { hair: 5 } },
    { first: "Sofia", last: "Marsh", g: "f", rel: 44, ageOffset: -2, look: { hair: 6 } },
  ],
  lovers: [{ first: "Iris", last: "Cole", g: "f", rel: 66, ageOffset: 0, look: { hair: 7 }, main: 1 }],
  exes: [], pets: [],
};

vm.runInThisContext(fs.readFileSync(SRC, "utf8"), { filename: "social-life.js" });
const A = global.FL_SOCIAL;
ok(!!A, "el pack no se cargó");
if (!A) { console.log("FALLAS: 1"); process.exit(1); }

// ---- 1. perfiles
const people = A.ensureAll();
ok(people.length === 6, "esperaba 6 perfiles (madre, 2 familia, 2 amigos, pareja), hubo " + people.length);
const d = A.people().find((p) => p.first === "Daniel");
ok(!!d, "no hay perfil de Daniel");
ok(d.traits.length >= 3 && d.traits.length <= 5, "Daniel traits raro: " + d.traits);
ok(d.traits.every((t) => A.DATA.TRAIT_NAME[t]), "traits sin nombre: " + d.traits);
ok(d.prefs.topic && d.prefs.hobby && d.prefs.place && d.prefs.goal && d.prefs.style, "prefs incompletas");
for (const k of ["aff", "tru", "res", "fam", "loy", "cmp", "com", "rel", "ten", "inf"]) {
  ok(typeof d.a[k] === "number" && d.a[k] >= 0 && d.a[k] <= 100, `atributo ${k} fuera de rango: ${d.a[k]}`);
}
ok(A.stageOf(d) !== "Lifelong Friend", "amistad de toda la vida al crearse");
ok(people.find((p) => p.kind === "lover").kind === "lover", "la pareja no se marcó como lover");
// el rel clasico se sincroniza
ok(Math.abs(state.friends[0].rel - Math.round(d.a.aff * 0.6 + d.a.tru * 0.25 + d.a.res * 0.15)) <= 1, "rel clasico sin sincronizar: " + state.friends[0].rel);

// ---- 2. energia y etapas
const s = A.stats();
s.en = 3; s.yr = 2026;
const before = d.a.aff;
A.act(d, "talk", { topic: d.prefs.topic });
A.act(d, "visit");
A.act(d, "deep");
ok(A.stats().en === 0, "la energia no se gastó: " + A.stats().en);
const blocked = A.act(d, "visit");
ok(A.stats().en === 0, "se pudo actuar sin energia");
ok(A.stageOf(d) === "Friend" || A.stageOf(d) === "Casual Friend" || A.stageOf(d) === "Close Friend", "etapa imposible tras 3 acciones: " + A.stageOf(d));
ok(A.stageOf(d) !== "Best Friend" && A.stageOf(d) !== "Lifelong Friend", "se hizo mejor amigo en un año");
ok(d.mem.length > 0, "no se guardaron memorias");

// no se puede subir de etapa a clics dentro del mismo año
const stageNow = A.stageOf(d);
for (let i = 0; i < 10; i++) A.act(d, "visit");
ok(A.stageOf(d) === stageNow, "la etapa subió sin energia: " + stageNow + " -> " + A.stageOf(d));
// en cambio, 12 años de contacto sí la mueven
for (let i = 0; i < 12; i++) { state.age++; A.stats().en = 3; A.act(d, "talk"); A.act(d, "visit"); }
ok(A.stageOf(d) !== "Stranger" && A.stageOf(d) !== "Acquaintance", "12 años juntos no acercaron la amistad: " + A.stageOf(d));
state.age = 26;

// ---- 3. comunicacion por época
const y1850 = A.commsFor(1850).map((c) => c.id);
const y2026 = A.commsFor(2026).map((c) => c.id);
ok(y1850.includes("letter") && !y1850.includes("phone") && !y1850.includes("sms") && !y1850.includes("video"), "1850 con medios modernos: " + y1850);
ok(y2026.includes("sms") && y2026.includes("video") && y2026.includes("letter"), "2026 sin medios modernos: " + y2026);
const y1930 = A.commsFor(1930).map((c) => c.id);
ok(y1930.includes("phone") && !y1930.includes("email"), "1930 con email: " + y1930);

// ---- 4. regalos
const giftPrices = A.giftList().length;
ok(giftPrices > 5, "pocos regalos disponibles");
d.prefs.topic = "music";
const matchGift = A.giftList().find((g) => g.tags.includes("music"));
const flatGift = A.giftList().find((g) => g.id === "sweets");
ok(!!matchGift && !!flatGift, "faltan regalos de prueba");
if (matchGift && flatGift) {
  const p1 = A.people().find((p) => p.first === "Sofia");
  A.stats().en = 3; state.money = 1e6;
  const a0 = p1.a.aff;
  A.gift(p1, matchGift.id);
  const gainMatch = p1.a.aff - a0;
  A.stats().en = 3;
  const a1 = p1.a.aff;
  A.gift(p1, flatGift.id);
  const gainFlat = p1.a.aff - a1;
  ok(gainMatch >= gainFlat, `el regalo que le gusta no gustó más (${gainMatch} vs ${gainFlat})`);
} else bad("no encontré regalos para comparar");

// ---- 5. conflicto y rivalidad
const peter = A.people().find((p) => p.first === "Peter");
peter.a.ten = 70;
peter.flags.conflict = "money";
A.stats().en = 3;
A.resolve(peter, "apologize");
ok(typeof peter.a.ten === "number" && peter.a.ten >= 0 && peter.a.ten <= 100, "tension fuera de rango");
const sofia = A.people().find((p) => p.first === "Sofia");
const r = A.makeRival(sofia, "a promotion");
ok(sofia.kind === "rival" && A.stats().rivals[sofia.id], "no se creó la rivalidad");
ok(A.stageOf(sofia) === "Rival", "la etapa del rival no es Rival");
ok(Math.abs(sofia.a.aff) < 60, "el rival conserva demasiado afecto");

// ---- 6. grupos
const gid = A.createGroup("work", people.slice(0, 3).map((p) => p.id));
ok(!!gid, "no se creó el grupo");
ok(A.stats().groups[gid].members.length === 3, "miembros mal");
ok(A.createGroup("elite", []) !== null, "elite no existe en 1800?");
A.groupAdd(gid, people[4]);
ok(A.stats().groups[gid].members.length === 4, "no se pudo añadir al grupo");

// ---- 7. UI
HTML = ""; cards = [];
A.open();
ok(global.sTitle.textContent === "SOCIAL LIFE", "la pantalla no se abrió");
ok(/data-slp=/.test(HTML), "no hay filas de personas");
ok(/Social standing/.test(HTML), "falta la reputación");
const row = global.sList.querySelectorAll("[data-slp]")[0];
ok(!!row && typeof row.onclick === "function", "la fila no tiene handler");
row.onclick();
ok(/PERSON/.test(global.sTitle.textContent), "no abrió la ficha");
ok(/Affection/.test(HTML) && /Tension/.test(HTML) && /Memories/.test(HTML), "ficha incompleta");
ok(/data-sla="talk"/.test(HTML), "faltan acciones");
// regalos desde la ficha
HTML = ""; A.giftList();
const person = A.people()[0];
A.stats().en = 3;
// ---- 8. tick anual
state.age = 30;
const beforeNews = A.stats().news.length;
for (let i = 0; i < 25; i++) { state.age++; A.tick(true); }
const news = A.stats().news;
ok(news.length >= beforeNews, "el tick borró noticias");
ok(news.length > 0, "25 años sin noticias de nadie");
ok(news.every((n) => n.t && n.y && typeof n.t === "string"), "noticia vacía");
const all = A.people();
ok(all.length <= 60, "demasiados NPC guardados: " + all.length);
ok(all.every((p) => !isNaN(p.a.aff) && !isNaN(p.a.ten)), "atributo NaN tras los años");
ok(all.every((p) => p.age === undefined || p.age >= 0), "edad rara");
const j = JSON.stringify(state.socialLife);
ok(j.length < 120000, "estado social enorme: " + j.length);
ok(JSON.parse(j).v === 1, "no sobrevive el round-trip JSON");

// ---- 9. enganche con la pantalla de relaciones
const saved = global.openRelationships;
A.open();
ok(/data-slp=/.test(HTML), "open() dejó de pintar");
HTML = "";
global.openRelationships();
ok(/data-sl=/.test(HTML), "no se inyectó la fila Social Life en Relationships");

// ---- old saves: Social Life lived inside state.social with social media accounts and guard junk
state.socialLife = null;
state.social = {
  v: 1, yr: 0, en: 2, p: { "friend:Old|Pal|2000": { id: "friend:Old|Pal|2000", first: "Old", last: "Pal", kind: "friend", a: { aff: 50, tru: 50, res: 50, fam: 50, loy: 50, cmp: 50, com: 50, rel: 50, ten: 5, inf: 10 }, prefs: {}, flags: {}, links: {}, mem: [] }, subs: 0, momentum: 0 },
  groups: { subs: 0, momentum: 0 }, rivals: {}, rep: { com: 50, pro: 50, soc: 50, subs: 0, momentum: 0 }, news: [], seen: {}, apps: {}, pro: {}, wed: {}, invites: [], youtube: { subs: 123, banned: false },
};
const migrated = A.stats();
ok(migrated.p["friend:Old|Pal|2000"] && !migrated.groups.subs, "mapas migrados sin basura del guard");
ok(state.social.youtube && state.social.youtube.subs === 123 && !state.social.p && !state.social.groups, "cuentas de redes separadas de Social Life");
A.open();
ok(global.sTitle.textContent === "SOCIAL LIFE", "no abre tras migrar un guardado viejo");

// ---- 10. una vida entera, de 1800 a 1890, con gente nueva cada tanto
state.birthYear = 1800; state.age = 10; state.social = null; state.socialLife = null; state.friends = []; state.family = []; state.parents = []; state.lovers = [];
const seenComms = new Set();
for (let i = 0; i < 80; i++) {
  state.age = 10 + i;
  if (i % 5 === 0) state.friends.push({ first: "Pal" + i, last: "Old", g: i % 2 ? "f" : "m", rel: 40 + (i % 30), ageOffset: 0, look: {} });
  const year = 1800 + state.age;
  A.ensureAll();
  const comms = A.commsFor(year).map((c) => c.id);
  comms.forEach((c) => seenComms.add(c));
  if (year < 1844) ok(!comms.includes("telegram") && !comms.includes("phone"), "medios modernos en " + year);
  if (year >= 1844 && year < 1915) ok(!comms.includes("phone"), "telefono antes de 1915: " + year);
  ok(!comms.includes("sms") && !comms.includes("video"), "digital en " + year);
  A.stats().en = 3;
  const someone = A.people()[0];
  if (someone) { A.act(someone, "talk"); A.act(someone, "visit"); }
  A.tick(true);
  ok(!/\.png\.png|undefined|NaN/.test(HTML), "HTML roto en " + year);
}
ok(seenComms.has("letter") && !seenComms.has("sms"), "la época no cambió los medios: " + [...seenComms]);
ok(A.people().length <= 60, "circulo sin podar: " + A.people().length);
ok(A.people().every((p) => !isNaN(p.a.aff) && !isNaN(p.a.loy) && !isNaN(p.a.ten)), "NaN tras 80 años");
const bigJ = JSON.stringify(state.socialLife);
ok(bigJ.length < 200000, "estado social gigante: " + bigJ.length);
ok(/"v":1/.test(bigJ), "no guarda la versión");
console.log("vida 1800-1890: personas " + A.people().length + ", noticias " + A.stats().news.length + ", json " + bigJ.length + " bytes");

// ---- 11. apps de citas y redes (año 2000)
let weddings = 0;
global.MARRIAGE = { weddingCard: () => weddings++ };
state.birthYear = 2000; state.age = 26; state.social = null; state.socialLife = null; state.money = 1e6;
state.lovers = []; state.friends = [{ first: "Daniel", last: "Vega", g: "m", rel: 52, ageOffset: 1, look: {} }];
state.family = []; state.parents = []; state.career = null; state.job = null;
let socialApps = A.appsFor().map((a) => a.id);
ok(socialApps.includes("swipe") && socialApps.includes("online") && socialApps.includes("photo"), "2000 sin apps modernas: " + socialApps);
state.birthYear = 1800; state.age = 40;
let oldApps = A.appsFor().map((a) => a.id);
ok(oldApps.includes("ads") && !oldApps.includes("swipe") && !oldApps.includes("online"), "1800 con apps modernas: " + oldApps);
state.birthYear = 2000; state.age = 26;
const cands = A.candidates("swipe");
ok(cands.length === 3, "esperaba 3 candidatos, hubo " + cands.length);
ok(cands.every((p) => p.kind === "match" && p.a.cmp >= 0), "candidatos mal formados");
ok(A.candidates("ads").length > 0, "la app de anuncios debería seguir viva en 2026");
const c0 = cands[0];
c0.a.cmp = 100;
A.stats().en = 3;
state.stats.Looks = 100;
let matched = false;
for (let i = 0; i < 60 && !matched; i++) { A.stats().en = 3; A.likeProfile(c0, "swipe"); matched = A.stats().apps.swipe.m.includes(c0.id); }
ok(matched, "60 intentos y ningún match");
const loversBefore = state.lovers.length;
A.startDating(c0);
ok(state.lovers.length === loversBefore + 1, "no se añadió la pareja al juego base");
ok(c0.kind === "lover" && A.get(c0.id) === c0, "el perfil no se convirtió en pareja");
ok(!A.stats().apps.swipe.m.includes(c0.id), "el match quedó duplicado tras empezar a salir");
A.stats().en = 3;
const f0 = A.stats().apps.friends ? A.stats().apps.friends.f : 0;
A.post("friends", "music");
ok(A.stats().apps.friends.f > f0, "postear no dio seguidores");
ok(A.stats().apps.friends.posts.length === 1, "no se guardó el post");
A.stats().en = 3;
const beforeLike = state.socialLife.rep.soc;
A.likePost(A.people()[0]);
ok(state.socialLife.rep.soc >= beforeLike, "dar like bajó la reputación social");

// ---- 12. planificador de boda
const partner = A.people().find((p) => p.kind === "lover" && state.lovers.includes(p.src));
ok(!!partner, "no hay pareja para la boda");
state.money = 1e6;
const total0 = A.wedTotal(partner);
ok(total0 > 0, "la boda sale gratis con plan por defecto");
const plan = A.wedPlanOf(partner);
plan.pick.music = 0; plan.pick.guests = 3;
ok(A.wedTotal(partner) >= total0, "subir invitados no subió el coste");
const moneyBefore = state.money;
A.bookWedding(partner);
ok(state.money < moneyBefore, "la boda no cobró nada");
ok(partner.flags.wedPlan && partner.flags.wedPlan.total > 0, "no se guardó el plan");
ok(weddings === 1, "no se llamó a la boda del core");
ok(A.stats().news.some((n) => /marry/i.test(n.t)), "la boda no salió en las noticias");
// el core la cierra: se detecta y se celebra una sola vez
state.spouse = partner.src;
A.checkWedding();
A.checkWedding();
ok(partner.flags.wedDone === true, "no se detectó la boda");
ok(partner.mem.some((m) => /married/i.test(m.t)), "no quedó memoria de la boda");

// ---- 13. red profesional
state.job = { t: "Clerk", emp: "First Bank", c: "office", perf: 50, cl: { boss: { first: "Walter", full: "Walter Reed", g: "m", age: 55, look: {}, rel: 60 } } };
A.syncWork();
const pro = A.stats().pro;
ok(!!pro.boss && A.get(pro.boss) && A.get(pro.boss).kind === "work", "el jefe no entró en el círculo");
const mentor = A.people().find((p) => p.id !== pro.boss);
mentor.a.inf = 85; mentor.born = 1940;
A.stats().pro.asked = -1;
A.askMentor(mentor);
ok(A.stats().pro.mentor === mentor.id, "no se asignó el mentor");
ok(A.stats().pro.asked === 2026, "no se marcó la mentoría del año");
ok(mentor.mem.some((m) => /advice/i.test(m.t)), "el mentor no recordó la conversación");
ok(typeof mentor.a.inf === "number", "influencia rota tras la mentoría");
A.introduceContacts();

// ---- 14. mundo NPC-NPC e invitaciones
state.age = 30;
for (let i = 0; i < 40; i++) { state.age++; A.tick(true); }
const everyone = A.people();
const linked = everyone.filter((p) => p.links && Object.keys(p.links).length);
ok(linked.length > 0, "40 años y ningún NPC se relaciona con otro");
ok(everyone.every((p) => { const l = p.links || {}; return Object.keys(l).every((id) => typeof l[id] === "string" || typeof l[id] === "boolean"); }), "enlaces con formato raro");
ok(A.stats().invites.every((i) => i.who && i.type), "invitaciones mal formadas");
const known = everyone[0];
const inv = { who: known.id, y: 2026 + state.age, type: "wedding" };
state.socialLife.invites.unshift(inv);
state.money = 1e6;
const affBefore = known.a.aff;
A.inviteAction(inv, "go");
ok(known.a.aff >= affBefore, "ir a la invitación no mejoró la relación");
ok(!state.socialLife.invites.includes(inv), "la invitación no se consumió");

// ---- 15. la UI nueva se pinta
HTML = "";
A.open();
ok(/Apps & Social/.test(HTML) && /Professional network/.test(HTML), "faltan las entradas nuevas en el hub");
ok(/data-sln="apps"/.test(HTML) && /data-sln="pro"/.test(HTML), "las entradas nuevas no tienen handler");
ok(!/<img src="emoji\/\.png|undefined|NaN/.test(HTML), "HTML roto en el hub nuevo");
const byData = (attr, val) => {
  const exact = global.sList.querySelector(`[data-${attr}='${val}']`);
  if (exact && typeof exact.onclick === "function") return exact;
  const all = global.sList.querySelectorAll(`[data-${attr}]`);
  return all.find((r) => r.dataset[camel(attr)] === val) || exact;
};
const appsRow = byData("sln", "apps");
ok(!!appsRow, "no encontré la fila de apps");
if (appsRow) {
  appsRow.onclick();
  ok(/data-app=/.test(HTML), "la pantalla de apps no pintó plataformas");
  const socialRow = byData("app", "friends");
  ok(!!socialRow, "no encontré FriendSpace");
  if (socialRow) {
    socialRow.onclick();
    ok(/followers/.test(HTML), "la red social no muestra seguidores");
    const postRow = byData("post", "1");
    ok(!!postRow, "no hay botón de publicar");
    if (postRow) {
      postRow.onclick();
      ok(/data-tp=/.test(HTML), "el selector de tema no pintó");
      const topicRow = byData("tp", "music");
      const postsBefore = (A.stats().apps.friends.posts || []).length;
      A.stats().en = 3;
      topicRow.onclick();
      ok(A.stats().apps.friends.posts.length === postsBefore + 1, "publicar desde la UI no guardó el post");
    }
  }
}
HTML = ""; A.open();
const proRow = byData("sln", "pro");
ok(!!proRow, "no encontré la red profesional");
if (proRow) {
  proRow.onclick();
  ok(/Professional moves/.test(HTML) && /Mentor|mentor/.test(HTML), "la red profesional no pintó");
}
A.wedScreen(partner);
ok(/data-wc=/.test(HTML), "el planificador de boda no pintó categorías");
const catRow = byData("wc", "food");
ok(!!catRow, "no encontré la categoría de comida");
if (catRow) {
  catRow.onclick();
  ok(/data-wo=/.test(HTML), "las opciones de la categoría no pintaron");
}

const finalJ = JSON.stringify(state.socialLife);
ok(finalJ.length < 400000, "estado social gigante: " + finalJ.length);
ok(!/NaN|"undefined"/.test(finalJ), "el estado guarda NaN/undefined");
console.log("estado final: " + finalJ.length + " bytes");

console.log(fails ? `FALLAS: ${fails}` : "OK: todo pasó");
process.exit(fails ? 1 : 0);
