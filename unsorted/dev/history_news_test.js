// Node test for mod/content-packs/history-news-data.js. No jsdom, no browser.
//   cd unsorted && node dev/history_news_test.js
// Loads countries.js and the data file in one vm context with window = context.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..", "..");
const countriesFile = path.join(root, "unsorted", "countries.js");
const dataFile = path.join(root, "mod", "content-packs", "history-news-data.js");

const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);

for (const f of [countriesFile, dataFile]) {
  if (!fs.existsSync(f)) {
    console.log("FAIL archivo no existe: " + f);
    console.log("FALLAS: 1");
    process.exit(0);
  }
  vm.runInContext(fs.readFileSync(f, "utf8"), ctx, { filename: f });
}

const fails = [];
const fail = (m) => fails.push(m);
const COUNTRIES = ctx.COUNTRIES || {};
const codes = new Set(Object.keys(COUNTRIES));
if (!codes.size) fail("countries.js no definio window.COUNTRIES");

const data = ctx.FL_HISTORY_NEWS;
if (!Array.isArray(data)) {
  fail("FL_HISTORY_NEWS no es un array");
  console.log(fails.join("\n"));
  console.log("FALLAS: " + fails.length);
  process.exit(0);
}

const RANGES = [[1800, 1899], [1980, 1989]];
const wanted = new Set();
for (const [a, b] of RANGES) for (let y = a; y <= b; y++) wanted.add(y);

const byYear = new Map();
for (const e of data) {
  if (e && Number.isInteger(e.y)) byYear.set(e.y, (byYear.get(e.y) || []).concat([e]));
}

// 1) every requested year has >= 4 entries
for (const y of wanted) {
  const n = (byYear.get(y) || []).length;
  if (n < 4) fail("FAIL " + y + ": solo " + n + " entradas (min 4)");
}

// 2) shape + country codes
for (const e of data) {
  if (!e || typeof e !== "object") { fail("FAIL entrada no es objeto"); continue; }
  if (!Number.isInteger(e.y)) fail("FAIL y no entero: " + JSON.stringify(e));
  if (typeof e.t !== "string" || !e.t.trim()) fail("FAIL t vacio en " + e.y);
  else if (e.t.length > 110) fail("FAIL t > 110 en " + e.y + ": " + e.t.length);
  if (!Number.isInteger(e.w) || e.w < 1 || e.w > 5) fail("FAIL w invalido en " + e.y + ": " + e.w);
  if (e.c === "*") {
    // ok
  } else if (Array.isArray(e.c) && e.c.length) {
    for (const c of e.c) {
      if (c === "*") fail("FAIL * dentro de array en " + e.y);
      else if (typeof c !== "string" || !codes.has(c)) fail("FAIL codigo de pais desconocido '" + c + "' en " + e.y);
    }
  } else {
    fail("FAIL c invalido en " + e.y + ": " + JSON.stringify(e.c));
  }
  if (e.a !== undefined && e.a !== 1) fail("FAIL a invalido en " + e.y + ": " + e.a);
}

// 3) no exact duplicate t within a year
for (const [y, list] of byYear) {
  const seen = new Set();
  for (const e of list) {
    if (seen.has(e.t)) fail("FAIL " + y + ": t duplicado: " + e.t);
    seen.add(e.t);
  }
}

// 4) anachronisms: word before its time
const RULES = [
  [/\btelephone\b/i, 1876],
  [/\brailways?\b/i, 1825],
  [/\brailroads?\b/i, 1825],
  [/\bautomobiles?\b/i, 1886],
  [/\bcars?\b/i, 1886],
  [/\bairplanes?\b/i, 1903],
  [/\bradio\b/i, 1895],
  [/\bcomputers?\b/i, 1940],
  [/\binternet\b/i, 1940],
  [/\bphotographs?\b/i, 1826],
  [/\btelegraphs?\b/i, 1837],
  [/\bphonographs?\b/i, 1877],
  [/\blight[\s-]bulbs?\b/i, 1879],
  [/\btypewriters?\b/i, 1874],
  [/\bplastics?\b/i, 1907],
  [/\btelevisions?\b/i, 1926],
];
for (const e of data) {
  for (const [re, minYear] of RULES) {
    if (e.y < minYear && re.test(e.t)) fail("FAIL " + e.y + " anacronismo (" + minYear + "): " + e.t);
  }
}

if (fails.length) {
  for (const f of fails) console.log(f);
  console.log("FALLAS: " + fails.length);
} else {
  console.log("history_news OK");
}
