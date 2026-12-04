// conscription.js + prices.js: datos de draft y precios (solo datos). Valida forma y consultas clave.
global.window = {};
require("../countries.js");
require("../../mod/content-packs/conscription.js");
require("../prices.js");
const C = window.COUNTRIES, D = window.FL_DRAFT, P = window.FL_PRICES;
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("  FAIL " + m); } };

ok(!!D && !!P, "existen FL_DRAFT y FL_PRICES");
ok(typeof D.at === "function" && typeof D.isCompulsory === "function" && typeof D.range === "function", "API de FL_DRAFT");
ok(typeof P.range === "function" && typeof P.regionOf === "function", "API de FL_PRICES");

// ---------------------------------------------------------------- draft
const OPT = new Set(["objection", "exile", "exemption"]);
const dBad = D.all.filter((e) => !C[e.c] || !(e.f < (e.t === null ? 9999 : e.t)) || !(e.a > 0 && e.a < e.m) || !["male", "all"].includes(e.s) || !Array.isArray(e.x) || e.x.some((o) => !OPT.has(o)) || !e.k);
ok(!dBad.length, "filas de draft validas (pais, fechas, edades, s, x, k)" + (dBad.length ? ": " + dBad.slice(0, 3).map((e) => e.c + e.f).join(", ") : ""));

const byC = {};
D.all.forEach((e) => { (byC[e.c] = byC[e.c] || []).push(e); });
const overlaps = Object.keys(byC).filter((c) => {
  const rows = byC[c].slice().sort((a, b) => a.f - b.f);
  return rows.some((e, i) => i > 0 && rows[i - 1].t !== null && e.f <= rows[i - 1].t);
});
ok(!overlaps.length, "sin rangos solapados por pais" + (overlaps.length ? ": " + overlaps.join(", ") : ""));

ok(D.isCompulsory("fr", 1980, "male") === true, "fr 1980 male = obligatorio");
ok(D.isCompulsory("fr", 2005, "male") === false, "fr 2005 male = no obligatorio");
ok(D.isCompulsory("kr", 2020, "male") === true, "kr 2020 male = obligatorio");
ok(D.isCompulsory("us", 1965, "male") === true, "us 1965 male = obligatorio");
ok(D.isCompulsory("us", 1990, "male") === false, "us 1990 male = no obligatorio");
ok(D.isCompulsory("il", 2020, "female") === true, "il 2020 female = obligatorio (s:all)");
ok(D.isCompulsory("de", 1930, "male") === false, "de 1930 = sin draft (Weimar)");
ok(D.isCompulsory("gb", 1970, "male") === false, "gb 1970 = National Service terminado");
ok(D.at("ru", 2020) !== null && D.at("ru", 2020).t === null, "ru hoy sigue abierto");
const rr = D.range("us", 1968);
ok(rr && rr.min === 18 && rr.max === 26, "range us 1968 = 18..26");

// ---------------------------------------------------------------- prices
const DECS = new Set([1900, 1910, 1920, 1930, 1940, 1950, 1960, 1970]);
const REGS = new Set(["west", "east", "latam", "asia", "africa", "mideast"]);
const pair = (v) => Array.isArray(v) && v.length === 2 && v[0] < v[1] && v[0] >= 0;
const pBad = P.all.filter((e) => !DECS.has(e.dec) || !REGS.has(e.reg) || !pair(e.wage) || !pair(e.food) || !pair(e.rent) || !pair(e.house) || !(e.car === null || pair(e.car)) || !(e.n > 0));
ok(!pBad.length, "filas de precios validas (decada, region, rangos lo<hi, n)" + (pBad.length ? ": " + pBad.slice(0, 3).map((e) => e.dec + e.reg).join(", ") : ""));
ok(P.all.length === 48, "48 filas de precios (8 decadas x 6 regiones) = " + P.all.length);

const w50 = P.range(1950, "west", "wage");
ok(pair(w50), "range(1950, west, wage) = [" + (w50 || []).join(", ") + "] con lo<hi");
ok(P.range(1900, "west", "car") === null, "coche 1900 west = null");
ok(P.range(1900, "east", "car") === null, "coche 1900 east = null");

const noRegion = Object.keys(C).filter((c) => !P.regionOf(c));
ok(!noRegion.length, "regionOf cubre todos los paises de countries.js" + (noRegion.length ? ": " + noRegion.join(", ") : ""));
ok(P.regionOf("fr") === "west" && P.regionOf("ru") === "east" && P.regionOf("br") === "latam" && P.regionOf("jp") === "asia" && P.regionOf("ng") === "africa" && P.regionOf("eg") === "mideast", "regionOf mapea fr/ru/br/jp/ng/eg");

// ---------------------------------------------------------------- resumen
console.log("conscription: " + D.all.length + " filas, " + D.countries().length + " paises, " + D.all.filter((e) => e.t === null).length + " vigentes hoy");
console.log("prices: " + P.all.length + " filas, " + Object.keys(C).length + " paises mapeados");
console.log(fails ? fails + " FALLAS" : "TODO OK");
process.exit(fails ? 1 : 0);
