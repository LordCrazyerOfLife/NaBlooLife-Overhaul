/* Test Node: esquema de sfw-campaigns-data.js (30 campañas, sin fechas, banderas coherentes). Solo imprime FAIL. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.resolve(__dirname, "..", "..");
global.window = global;
vm.runInThisContext(fs.readFileSync(path.join(root, "mod/content-packs/sfw-campaigns-data.js"), "utf8"));
const D = window.FL_SFW_CAMPAIGNS;
let fails = 0;
const bad = (m) => { fails++; console.log("  FAIL " + m); };
const TAGS = new Set(["stealth", "assault", "recon", "maritime", "negotiate", "irregular", "rescue"]);
const FX = new Set(["noise", "hostage", "intel", "team"]);
const CLIENTS = new Set(["UK", "France", "Russia", "Israel", "USA", "Germany", "Canada", "Australia"]);
const UNITS = ["sas", "sbs", "maroon", "13rpima", "commandosmarine", "spetsnaz", "alpha", "sayeret", "unit269", "legion", "gign", "seal6", "forcerecon", "shayetet", "ksk", "jtf2", "sasr", "navalspetsnaz"];
const YEAR = /\b(1[0-9]{3}|20[0-9]{2})\b/;
const noYear = (s, w) => { if (typeof s === "string" && YEAR.test(s)) bad(w + ": menciona un año -> " + s.match(YEAR)[0]); };
if (!Array.isArray(D)) { bad("FL_SFW_CAMPAIGNS no es array"); process.exit(1); }
if (D.length < 30) bad("deben ser 30 campañas, hay " + D.length);
const ids = new Set(), perUnit = {};
for (const c of D) {
  const w = c.id || "(sin id)";
  if (!/^[a-z0-9-]+$/.test(c.id || "")) bad(w + ": id invalido");
  if (ids.has(c.id)) bad(w + ": id repetido"); ids.add(c.id);
  for (const k of ["title", "inspired", "place", "client", "against", "d"]) if (!c[k] || typeof c[k] !== "string" || c[k].length < 2) bad(w + ": falta " + k);
  if (!CLIENTS.has(c.client)) bad(w + ": client invalido " + c.client);
  // clients: { unitId: pais } cuando la campaña la reciben unidades de varios paises (si no, el client de la campaña debe ser el pais de cada unidad)
  const OWN = { sas: "UK", sbs: "UK", maroon: "UK", "13rpima": "France", commandosmarine: "France", gign: "France", legion: "France", spetsnaz: "Russia", alpha: "Russia", navalspetsnaz: "Russia", sayeret: "Israel", unit269: "Israel", shayetet: "Israel", seal6: "USA", forcerecon: "USA", ksk: "Germany", jtf2: "Canada", sasr: "Australia" };
  for (const u of c.units === "*" ? UNITS : c.units || []) { const cl = (c.clients && c.clients[u]) || c.client; if (cl !== OWN[u]) bad(w + ": la unidad " + u + " sirve a " + OWN[u] + " pero la campaña pone client " + cl + " (usa clients:{" + u + ':"' + OWN[u] + '"})'); }
  if (!(c.danger >= 0.4 && c.danger <= 1)) bad(w + ": danger fuera de rango");
  const us = c.units === "*" ? UNITS : c.units;
  if (!Array.isArray(us) || !us.length) bad(w + ": units invalido");
  else for (const u of us) { if (!UNITS.includes(u)) bad(w + ": unidad desconocida " + u); perUnit[u] = (perUnit[u] || 0) + 1; }
  for (const k of ["title", "inspired", "place", "against", "d"]) noYear(c[k], w + "." + k);
  if (!c.d || c.d.length < 60) bad(w + ": d muy corto");
  if (!Array.isArray(c.phases) || c.phases.length !== 3) { bad(w + ": deben ser 3 fases"); continue; }
  const set = new Set();
  c.phases.forEach((p, i) => {
    const pw = w + " fase " + (i + 1);
    if (!p.t || !p.d || p.d.length < 50) bad(pw + ": t/d incompletos");
    noYear(p.d, pw); noYear(p.t, pw);
    if (!Array.isArray(p.c) || p.c.length < 3 || p.c.length > 4) { bad(pw + ": 3 o 4 opciones"); return; }
    const setHere = [];
    p.c.forEach((o, j) => {
      const [lab, tag, fx, line, flag, need] = o;
      if (!lab || !line || lab.length < 6 || line.length < 10) bad(pw + " op" + j + ": textos");
      if (!TAGS.has(tag)) bad(pw + " op" + j + ": tag " + tag);
      if (!fx || typeof fx !== "object") bad(pw + " op" + j + ": fx");
      else for (const [k, v] of Object.entries(fx)) { if (!FX.has(k)) bad(pw + " op" + j + ": fx key " + k); if (!Number.isInteger(v) || v < -2 || v > 2) bad(pw + " op" + j + ": fx valor " + v); }
      noYear(lab, pw); noYear(line, pw);
      if (need) { const n = need.replace(/^!/, ""); if (!set.has(n)) bad(pw + " op" + j + ": needFlag '" + n + "' no se pone antes"); if (i === 0) bad(pw + ": la fase 1 no puede pedir banderas"); }
      if (flag) setHere.push(flag);
    });
    if (i < 2 && !setHere.length) bad(pw + ": ninguna opcion pone bandera");
    if (p.c.every((o) => o[5])) bad(pw + ": todas las opciones tienen need (puede quedar sin opciones)");
    if (p.c.filter((o) => !o[5]).length < 2) bad(pw + ": necesita >=2 opciones SIN needFlag (si no, el jugador queda con 1 sola opcion)");
    setHere.forEach((f) => set.add(f));
  });
  // fases 2 y 3 deben tener al menos una opcion sin 'need' (siempre disponible): ya validado arriba
  const e = c.end || {};
  for (const k of ["clean", "costly", "failed"]) { if (!e[k] || e[k].length < 40) bad(w + ": end." + k); noYear(e[k], w + ".end." + k); }
  for (const [f, t] of Object.entries(c.extra || {})) { if (!set.has(f)) bad(w + ": extra." + f + " nunca se pone"); noYear(t, w + ".extra." + f); }
}
for (const u of UNITS) if (!perUnit[u]) bad("la unidad " + u + " no tiene ninguna campaña");
console.log(`campañas: ${D.length}, unidades cubiertas: ${Object.keys(perUnit).length}/18`);
console.log(fails ? "FALLAS: " + fails : "TODO OK");
process.exit(fails ? 1 : 0);
