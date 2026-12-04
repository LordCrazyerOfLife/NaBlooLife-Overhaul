// leaders.js: datos de gobernantes reales 1800-1979 (solo datos). Valida codigos, rangos y consultas.
global.window = {};
require("../countries.js");
require("../../mod/content-packs/leaders.js");
const C = window.COUNTRIES, F = window.FL_LEADERS;
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };

ok(F.all.length > 100, "hay " + F.all.length + " gobernantes");
const bad = F.all.filter((e) => !C[e.c] || !(e.f < e.t) || !(e.h >= 1 && e.h <= 5) || !e.n || !e.r || !e.k);
ok(!bad.length, "todas las filas validas (pais existe, f<t, h 1-5)" + (bad.length ? ": " + bad.map((e) => e.n).join(", ") : ""));
const alBad = F.countries().filter((c) => !C[c]);
ok(!alBad.length, "todos los codigos 'al' existen" + (alBad.length ? ": " + alBad : ""));
const REG = new Set(["dictatorship", "one-party", "junta", "monarchy", "empire", "colonial", "puppet", "authoritarian"]);
ok(F.all.every((e) => REG.has(e.r)), "regimenes del catalogo");
ok(new Set(F.all.map((e) => e.n + e.c + e.f)).size === F.all.length, "sin duplicados");

const name = (c, y) => F.at(c, y).map((e) => e.n).join("|");
ok(/Franco/.test(name("es", 1950)), "Espana 1950 = Franco");
ok(F.harsh("es", 1950) === 4 && F.regime("es", 1950) === "dictatorship", "Franco: dureza 4, dictadura");
ok(name("es", 1980) === "", "Espana 1980: sin entrada");
ok(/Trujillo/.test(name("do", 1937)) && /Trujillo/.test(name("do", 1960)) && !/Trujillo/.test(name("do", 1962)), "RD: Trujillo 1930-1961");
ok(/Stalin/.test(name("ru", 1940)) && /Stalin/.test(name("ua", 1945)) && /Stalin/.test(name("ee", 1945)), "Stalin manda en Rusia, Ucrania y Estonia (1945)");
ok(!/Stalin/.test(name("ee", 1930)) && !/Stalin/.test(name("ee", 1939)) && /Stalin/.test(name("ee", 1940)), "Estonia: bajo la URSS solo desde 1940");
ok(/Tito/.test(name("hr", 1960)) && /Tito/.test(name("rs", 1960)), "Tito: Croacia y Serbia");
ok(/Hitler/.test(name("de", 1939)) && !/Hitler/.test(name("de", 1946)), "Hitler 1933-1945");
ok(F.at("de", 1960).length === 1 && F.at("de", 1960)[0].z === "East", "Alemania 1960: RDA marcada como zona East");
ok(F.harsh("pl", 1900) === 0, "sin gobernante registrado = 0");
ok(F.harsh("cl", 1975) === 5, "Chile 1975: 5 (Pinochet)");
console.log(fails ? "\n" + fails + " FALLAS" : "\nTODO OK");
process.exit(fails ? 1 : 0);
