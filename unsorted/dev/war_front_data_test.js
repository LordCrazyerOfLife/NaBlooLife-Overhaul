/* Test Node: esquema de war-front-data.js (batallas, dilemas, permisos). Solo imprime FAIL. */
const fs = require("fs"), path = require("path"), vm = require("vm");
global.window = global;
vm.runInThisContext(fs.readFileSync(path.resolve(__dirname, "..", "..", "mod/content-packs/war-front/war-front-data.js"), "utf8"));
const D = window.FL_WARFRONT_DATA; let fails = 0; const bad = (m) => { fails++; console.log("  FAIL " + m); };
const YEAR = /\b(1[0-9]{3}|20[0-9]{2})\b/, noYear = (s, w) => { if (typeof s === "string" && YEAR.test(s)) bad(w + ": menciona un año"); };
const TERR = new Set(["urban", "desert", "jungle", "mountain", "forest", "sea", "arctic", "any"]);
const KIND = new Set(["assault", "defense", "patrol", "ambush", "siege", "convoy", "recon", "evac", "amphibious", "air"]);
const PH = new Set(["any", "offensive", "stalemate", "counter", "retreat"]);
const TAGS = new Set(["assault", "defend", "recon", "stealth", "support", "evac", "negotiate", "flank"]);
const FX = new Set(["exposure", "cohesion", "intel", "cas"]);
const DKIND = new Set(["civilians", "prisoners", "order", "loot", "cover-up", "mercy", "comrade", "propaganda", "medical"]);
const DFX = new Set(["guilt", "honor", "cohesion", "happy", "inq"]);
const LFX = new Set(["happy", "health", "strain", "money", "trauma"]);
const MIN = { BATTLES: 30, DILEMMAS: 16, LEAVE: 12 };
for (const k of Object.keys(MIN)) if (!Array.isArray(D[k]) || D[k].length < MIN[k]) bad(`${k}: minimo ${MIN[k]}, hay ${(D[k] || []).length}`);
const ids = new Set(); const uniq = (id, w) => { if (!/^[a-z0-9-]+$/.test(id || "")) bad(w + ": id invalido"); if (ids.has(id)) bad(w + ": id repetido " + id); ids.add(id); };
const terrains = {}, kinds = {};
for (const b of D.BATTLES || []) {
  const w = "batalla " + b.id; uniq(b.id, w); terrains[b.terrain] = (terrains[b.terrain] || 0) + 1; kinds[b.kind] = (kinds[b.kind] || 0) + 1;
  if (!b.t || !b.d || b.d.length < 50) bad(w + ": t/d"); if (!TERR.has(b.terrain)) bad(w + ": terrain"); if (!KIND.has(b.kind)) bad(w + ": kind");
  if (!Array.isArray(b.phases) || !b.phases.length || !b.phases.every((p) => PH.has(p))) bad(w + ": phases");
  noYear(b.d, w); noYear(b.t, w);
  if (!Array.isArray(b.steps) || b.steps.length !== 3) { bad(w + ": 3 pasos"); continue; }
  b.steps.forEach((s, i) => { const sw = w + " paso " + (i + 1); if (!s.t || !s.d || s.d.length < 40) bad(sw + ": t/d"); noYear(s.d, sw);
    if (!Array.isArray(s.c) || s.c.length < 3 || s.c.length > 4) return bad(sw + ": 3-4 opciones");
    s.c.forEach(([lab, tag, fx, line], j) => { if (!lab || lab.length < 6 || !line || line.length < 12) bad(sw + " op" + j + ": textos"); if (!TAGS.has(tag)) bad(sw + " op" + j + ": tag " + tag);
      if (!fx || typeof fx !== "object") bad(sw + " op" + j + ": fx"); else for (const [k, v] of Object.entries(fx)) { if (!FX.has(k)) bad(sw + ": fx key " + k); if (!Number.isInteger(v) || v < -2 || v > 2) bad(sw + ": fx valor " + v); }
      noYear(lab, sw); noYear(line, sw); }); });
  for (const k of ["win", "mixed", "loss"]) { if (!b.end || !b.end[k] || b.end[k].length < 30) bad(w + ": end." + k); noYear(b.end && b.end[k], w); }
}
for (const t of ["urban", "desert", "jungle", "mountain", "forest", "sea", "any"]) if ((D.BATTLES || []).length >= MIN.BATTLES && !terrains[t]) bad("ninguna batalla de terreno " + t);
for (const k of ["assault", "defense", "patrol", "ambush", "convoy", "recon", "evac"]) if ((D.BATTLES || []).length >= MIN.BATTLES && !kinds[k]) bad("ninguna batalla de tipo " + k);
const dk = {};
for (const x of D.DILEMMAS || []) { const w = "dilema " + x.id; uniq(x.id, w); dk[x.kind] = 1;
  if (!x.t || !x.d || x.d.length < 60 || !DKIND.has(x.kind)) bad(w + ": t/d/kind"); noYear(x.d, w);
  if (!Array.isArray(x.c) || x.c.length < 3) { bad(w + ": >=3 opciones"); continue; }
  let clean = 0; x.c.forEach(([lab, fx, line], j) => { if (!lab || !line || line.length < 12) bad(w + " op" + j + ": textos"); if (!fx || typeof fx !== "object") return bad(w + " op" + j + ": fx");
    for (const [k, v] of Object.entries(fx)) { if (!DFX.has(k)) bad(w + ": fx key " + k); if (typeof v !== "number") bad(w + ": fx valor"); }
    if (fx.inq != null && (fx.inq < 0 || fx.inq > 1)) bad(w + ": inq 0..1"); if ((fx.guilt || 0) <= 0) clean++; noYear(lab, w); noYear(line, w); });
  if (!clean) bad(w + ": sin opcion limpia (guilt<=0)"); }
if (Object.keys(dk).length < 6 && (D.DILEMMAS || []).length >= MIN.DILEMMAS) bad("dilemas: faltan tipos distintos (" + Object.keys(dk).join(",") + ")");
for (const x of D.LEAVE || []) { const w = "permiso " + x.id; uniq(x.id, w); if (!x.t || !x.d || x.d.length < 40) bad(w + ": t/d"); noYear(x.d, w);
  if (!Array.isArray(x.c) || x.c.length < 3) { bad(w + ": >=3 opciones"); continue; }
  x.c.forEach(([lab, fx, line], j) => { if (!lab || !line || line.length < 12) bad(w + " op" + j + ": textos"); for (const k of Object.keys(fx || {})) if (!LFX.has(k)) bad(w + ": fx key " + k); noYear(lab, w); noYear(line, w); }); }
console.log(`war-front data: ${(D.BATTLES || []).length} batallas, ${(D.DILEMMAS || []).length} dilemas, ${(D.LEAVE || []).length} permisos`);
console.log(fails ? "FALLAS: " + fails : "TODO OK"); process.exit(fails ? 1 : 0);
