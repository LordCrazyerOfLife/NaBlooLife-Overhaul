// track_partners_test.js (Node, vm, sin navegador) - los "partners" de Track: los 3 companeros del relevo (4x100 y 4x400)
// Run from unsorted/:  node dev/track_partners_test.js | grep -i "FAIL\|TODO\|FALLAS"      (sin el grep imprime las tablas)
const path = require("path"), vm = require("vm"), fs = require("fs");
const P = path.resolve(__dirname, "..", "..", "mod", "content-packs") + path.sep;
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } };
const w = { console, Math, Date, JSON, Object, Array, String, Number, Set, Promise, isNaN, isFinite };
w.window = w; w.global = w; w.document = { getElementById: () => ({ addEventListener() {} }), body: null }; vm.createContext(w);
const mk = (age, cc) => ({ age, birthYear: 2026 - age, money: 1e5, dead: false, job: null, name: "T", gender: "m", country: cc || "us", stats: { Health: 75, Smarts: 65, Happiness: 60 } });
w.state = mk(22); w.cur = () => "$"; w.usd = (n) => "$" + Math.round(n); w.play = () => {}; w.say = () => {}; w.renderStats = () => {};
w.CHEV = ""; w.BACK_ICON = "<"; w.screen = { classList: { add() {}, remove() {}, contains() { return false; } } };
w.sTitle = { textContent: "" }; w.sSub = { style: {} }; w.sBack = { innerHTML: "", onclick: null };
w.sList = { innerHTML: "", scrollTop: 0, querySelectorAll: () => [], querySelector: () => null, insertAdjacentHTML() {} };
w.openSpecialCareers = () => {}; const cards = []; w.jCard = (o) => cards.push(o); w.notice = (t, b, cb) => { if (typeof cb === "function") cb(); };
w.setTimeout = (f) => { try { f(); } catch (e) {} return 0; };
const load = (f) => vm.runInContext(fs.readFileSync(P + f, "utf8"), w, { filename: f });
load("track-data.js"); load("track-events.js"); load("track-mini.js"); w.FL_TRACK_MINI.auto = true; load("track.js");
const A = w.FL_TRACK.api, D = w.FL_TRACK_DATA;
const drain = () => { let n = 0; while (cards.length && n++ < 80000) { const c = cards.shift(); if (c.choices && c.choices.length) { const okc = c.choices.filter((x) => !/^(Retire|Not now|Back|Cancel|Decline|Pass|Finish college|Stay)/.test(String(x[0]))); (okc.length ? okc : c.choices)[0][1](); } else if (c.ok) c.ok(); } };
const mkAth = (ev, ov, tec, cc) => { w.state = mk(22, cc); w.state.track = undefined; cards.length = 0; A.begin(ev, "m"); drain(); const n = w.state.track; Object.keys(n.sk).forEach((k) => (n.sk[k] = ov)); if (tec != null) n.sk.tec = tec; n.exp[ev] = 9; n.fit = 70; n.stage = "pro"; cards.length = 0; return n; };
const pct = (a, b) => (100 * a / b).toFixed(0).padStart(3) + "%";

// one relay: runs the real relayStep and reads the result card. returns { place, dq }
function relay(n, meetKey, medalKey) {
  cards.length = 0;
  A.relayStep(n, meetKey, "Test", medalKey, 0)(() => {});
  const intro = cards.shift();
  ok(intro && /Relay/.test(intro.title) && intro.choices.length === 2, "relay intro card with 2 choices");
  intro.choices[1][1](); // "Let the sim decide"
  const res = cards.shift();
  ok(res && /Relay/.test(res.title) && res.rows.length >= 5, "relay result card with the table");
  const m = /^(\d+)(?:st|nd|rd|th) in/.exec(res.lead);
  const dq = /disqualified/.test(res.lead);
  ok(dq || m, "result lead is a place or a DQ: " + res.lead);
  const place = dq ? null : +m[1];
  if (!dq) ok(place >= 1 && place <= 8, "place 1..8, got " + place);
  cards.length = 0;
  return { place, dq };
}
const run = (n, meet, medal, N) => { let dq = 0, gold = 0, pod = 0, ran = 0; for (let i = 0; i < N; i++) { const r = relay(n, meet, medal); ran++; if (r.dq) dq++; else { if (r.place === 1) gold++; if (r.place <= 3) pod++; } } return { dq, gold, pod, ran }; };

// --- structure
ok(D.relays.length === 4 && A.relayById("4x100").leg === "100" && A.relayById("4x400").leg === "400", "relays 4x100 (leg 100) and 4x400 (leg 400)");
ok(A.relayFor({ events: ["SP"], main: "SP" }) == null, "a thrower has no relay");
ok(A.relayFor({ events: ["100"], main: "100" }).id === "4x100" && A.relayFor({ events: ["200"], main: "200" }).id === "4x100", "100m / 200m run the 4x100");
ok(A.relayFor({ events: ["400"], main: "400" }).id === "4x400" && A.relayFor({ events: ["400H"], main: "400H" }).id === "4x400", "400m / 400H run the 4x400");
ok(A.relayFor({ events: ["800", "100"], main: "800" }).id === "4x100", "an 800m runner who also does the 100 can still run the 4x100");
ok(A.relayFor({ events: ["400", "100"], main: "100" }).id === "4x100", "the main event picks the relay");

// --- the partners: three teammates. At the NCAA they come from your SCHOOL, as a pro from your COUNTRY
console.log("\n1) % de relevos con MEDALLA (oro/podio) segun tu overall y quienes son tus partners. 1500 relevos por celda");
const cols = [
  ["NCAA big school", (ov) => { const n = mkAth("100", ov, null, "us"); n.pres = 92; return [n, "ncaa", "ncaa"]; }],
  ["NCAA small school", (ov) => { const n = mkAth("100", ov, null, "us"); n.pres = 25; return [n, "ncaa", "ncaa"]; }],
  ["Worlds, US team", (ov) => [mkAth("100", ov, null, "us"), "wc", "wc"]],
  ["Worlds, DO team", (ov) => [mkAth("100", ov, null, "do"), "wc", "wc"]],
  ["Olympics, US team", (ov) => [mkAth("100", ov, null, "us"), "oly", "oly"]],
];
console.log("overall".padEnd(9) + cols.map((c) => c[0].padStart(20)).join(""));
const table = {};
for (const ov of [40, 60, 80, 95]) {
  let line = String(ov).padEnd(9);
  for (const [name, mkc] of cols) { const [n, k, mk_] = mkc(ov); const r = run(n, k, mk_, 1500); table[name + ov] = r; line += (pct(r.gold, r.ran) + "/" + pct(r.pod, r.ran).trim()).padStart(20); }
  console.log(line);
}
const T = (name, ov) => table[name + ov];
// at the NCAA the school decides who your partners are
ok(T("NCAA big school", 80).pod > T("NCAA small school", 80).pod + 150, "NCAA: same runner, big-program partners -> clearly more medals: " + T("NCAA big school", 80).pod + " vs " + T("NCAA small school", 80).pod);
ok(T("NCAA big school", 60).pod >= T("NCAA small school", 60).pod, "NCAA: a mid runner also does not do worse with a big school");
// as a pro the country decides
ok(T("Worlds, US team", 95).pod > T("Worlds, DO team", 95).pod + 100, "Worlds: same elite runner, power-country partners -> more medals: " + T("Worlds, US team", 95).pod + " vs " + T("Worlds, DO team", 95).pod);
// your own leg matters too, but it is one of four
ok(T("NCAA big school", 95).pod > T("NCAA big school", 40).pod, "NCAA: a better runner medals more with the same partners");
ok(T("Worlds, US team", 95).pod > T("Worlds, US team", 60).pod, "Worlds: elite beats mid with the same partners");
const own = (T("NCAA big school", 95).pod - T("NCAA big school", 60).pod) / 1500, partners = (T("NCAA big school", 80).pod - T("NCAA small school", 80).pod) / 1500;
console.log(`
   efecto de TU nivel (60 -> 95, universidad grande): +${(100 * own).toFixed(0)} puntos de podio`);
console.log(`   efecto de tus PARTNERS (universidad chica -> grande, tu mismo corredor de 80): +${(100 * partners).toFixed(0)} puntos de podio`);
ok(partners > 0 && own > 0, "both your level and your partners move the result");
// with weak partners nobody medals at the top level
ok(T("Worlds, DO team", 60).pod === 0 && T("Worlds, DO team", 40).pod === 0, "a mid runner with weak partners does not medal at the Worlds");

// --- the baton: your technique lowers the drop chance (0.10 - tec*0.0008, between 2% and 10%), AI teams drop 6%
console.log("\n2) El testigo: % de descalificaciones de TU equipo segun tu tecnica (Worlds, 2500 relevos por fila). Esperado: 10% - tec*0.08%");
const dqs = {};
for (const tec of [10, 40, 70, 99]) { const n = mkAth("100", 70, tec, "us"); const r = run(n, "wc", "wc", 2500); dqs[tec] = r.dq / r.ran; const exp = Math.min(0.1, Math.max(0.02, 0.1 - tec * 0.0008)); console.log(`   tecnica ${String(tec).padStart(2)}: DQ ${(100 * r.dq / r.ran).toFixed(1)}% (esperado ${(100 * exp).toFixed(1)}%)`); ok(Math.abs(r.dq / r.ran - exp) < 0.02, `tec ${tec}: DQ rate ${(r.dq / r.ran).toFixed(3)} vs expected ${exp.toFixed(3)}`); }
ok(dqs[10] > dqs[99], "better technique drops the baton less");

// --- medals are counted once, only for a podium, never for a DQ
{
  const n = mkAth("100", 85, 80, "us"); const before = { ...n.medals.wc };
  let pod = 0, dq = 0; for (let i = 0; i < 400; i++) { const r = relay(n, "wc", "wc"); if (r.dq) dq++; else if (r.place <= 3) pod++; }
  const m = n.medals.wc, got = (m.g - before.g) + (m.s - before.s) + (m.b - before.b);
  ok(got === pod, `medal table matches podiums: table +${got}, podiums ${pod}`);
  ok(dq > 0, "some baton drops over 400 relays");
  ok(n.pbs["4x100"] && isFinite(n.pbs["4x100"].mark) && n.pbs["4x100"].mark > 36 && n.pbs["4x100"].mark < 48, "relay PB stored (seconds), " + (n.pbs["4x100"] && n.pbs["4x100"].mark));
  const t = n.awards.filter((a) => /r\d$/.test(a.k || "")).length; ok(t === pod, "one award per relay medal: " + t + " vs " + pod);
}
// --- injured: you do not run the relay
{ const n = mkAth("100", 85, 80, "us"); cards.length = 0; let called = 0; A.relayStep(n, "wc", "Test", "wc", 0.7)(() => { called++; }); ok(called === 1 && cards.length === 0, "injured runner (70% of the season lost) skips the relay without a card"); }
console.log(fails ? "\n" + fails + " FALLAS" : "\nTODO OK");
process.exit(fails ? 1 : 0);
