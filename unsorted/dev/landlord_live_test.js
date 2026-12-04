/* Test Node: landlord.js modo "Live here" (sin navegador). Solo imprime FAIL. */
const fs = require("fs"), path = require("path"), vm = require("vm");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("  FAIL " + m); } };
const g = global; g.window = g;
const cards = [];
g.state = { age: 40, birthYear: 1980, era: "modern", dead: false, money: 5e6, props: [], stats: {} };
g.document = { getElementById: () => null };
g.jCard = (o) => cards.push(o);
g.usd = (n) => "$" + n;
g.say = () => {};
vm.runInThisContext(fs.readFileSync(path.join(__dirname, "..", "landlord.js"), "utf8"), { filename: "landlord.js" });
const L = window.FL_LAND;
ok(!!L, "FL_LAND cargado");
const mk = (name) => ({ name, price: 1.5e6, cond: 80, br: 6, ba: 5, sqft: 6000 });
const a = mk("Victorian Mansion"), b = mk("Condo");
state.props = [a, b];
ok(L.LL(a).mode === "live", "la primera casa arranca en 'live'");
ok(L.LL(b).mode === "off", "la segunda arranca vacia (ya vives en la primera)");
// 30 años: la casa donde vives nunca queda "vacia"; la otra si acumula vacantes (que es lo que dispara squatters/vandalismo)
for (let i = 0; i < 30; i++) { state.age = 18 + i; a.cond = 80; b.cond = 80; L.tick(); }
ok(L.LL(a).tenant === null && L.LL(a).vacYears === 0, "viviendo aqui: sin inquilino y vacYears 0 (" + L.LL(a).vacYears + ")");
ok(L.LL(b).vacYears >= 20, "la casa vacia acumula vacYears (" + L.LL(b).vacYears + ")");
// cambiar de casa: vivir en la segunda deja la primera vacia
state.age = 80; L.LL(b).mode = "off";
const f = require("fs").readFileSync(require("path").join(__dirname, "..", "landlord.js"), "utf8");
ok(/mode === "live"\) return `You live here/.test(f) && /setMode\(p, "live"\)/.test(f), "UI de 'Live here' presente");
console.log(fails ? "FALLAS: " + fails : "TODO OK");
process.exit(fails ? 1 : 0);
