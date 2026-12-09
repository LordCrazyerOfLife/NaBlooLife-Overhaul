// node dev/gang_sets_test.js  (desde unsorted/)
const fs = require("fs");
const w = {};
new Function("window", fs.readFileSync("../mod/content-packs/gang-sets-data.js", "utf8"))(w);
const D = w.FL_GANG_SETS_DATA;
let fails = 0;
const bad = (m) => (fails++, console.log("FAIL " + m));
const keys = Object.keys(D);
let total = 0;
for (const k of keys) {
  const seen = new Set();
  for (const [n, t] of D[k]) {
    total++;
    if (!n || n.length > 60) bad("name " + k + ":" + n);
    if (!"cbsenx".includes(t)) bad("type " + k + ":" + n);
    if (seen.has(n.toLowerCase())) bad("dup " + k + ":" + n);
    seen.add(n.toLowerCase());
  }
}
if (total < 1400) bad("total " + total);
if (!D["Los Angeles"] || !D["New York City"]) bad("missing metros");
// relacion: simetrica en tipo, crip vs blood es opp
const src = fs.readFileSync("../mod/content-packs/gang-sets.js", "utf8");
if (!/Brooklyn/.test(src)) bad("brooklyn alias");
console.log(fails ? "FALLAS " + fails : "OK " + total + " sets, " + keys.length + " ciudades");
