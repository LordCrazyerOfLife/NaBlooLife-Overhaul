#!/usr/bin/env node
/* scripts/tools/auto-align.js — procesamiento por lotes de sprites con weapon-autoalign.js
 *
 * Uso:
 *   node scripts/tools/auto-align.js <carpeta|archivo.png> [...] [opciones]
 *
 * Opciones:
 *   --apply                guarda los resultados "ok" en attachments.json (nuevos items y bloque auto).
 *                          NUNCA pisa anchor/scale/rot/visualScale/slot de items existentes.
 *   --registry <ruta>      archivo registro de attachments a leer/escribir (por defecto attachments.json)
 *   --report <ruta>        ruta del reporte JSON (por defecto weapon-mods-limpieza/auto-align-report.json)
 *   --min-conf <0..1>      confianza minima para aceptar (por defecto 0.6)
 *   --include-review       agrega la lista de sprites en revision al attachments.json (campo "review")
 *   --json                 imprime el reporte compacto en consola
 *
 * Los png se leen con el decodificador PNG propio de weapon-autoalign.js (sin dependencias externas).
 */
"use strict";
const fs = require("fs");
const path = require("path");
const AA = require(path.resolve(__dirname, "..", "..", "weapon-autoalign.js"));
const ROOT = path.resolve(__dirname, "..", "..");

function arg(name, def) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : def;
}
const has = (name) => process.argv.indexOf(name) >= 0;

const inputs = [];
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a === "--apply" || a === "--include-review" || a === "--json") continue;
  if (a === "--report" || a === "--min-conf" || a === "--registry") { i++; continue; }
  if (a.startsWith("--")) continue;
  inputs.push(a);
}
const apply = has("--apply");
const includeReview = has("--include-review");
const minConf = parseFloat(arg("--min-conf", String(AA.DEFAULT_MIN_CONF)));
const reportPath = path.resolve(ROOT, arg("--report", "weapon-mods-limpieza/auto-align-report.json"));
const registryPath = path.resolve(ROOT, arg("--registry", "attachments.json"));

function walk(p, out) {
  const st = fs.statSync(p);
  if (st.isDirectory()) {
    for (const f of fs.readdirSync(p).sort()) walk(path.join(p, f), out);
  } else if (/\.png$/i.test(p)) out.push(p);
}

const files = [];
for (const inp of inputs.length ? inputs : ["unsorted/guns/mods"]) walk(path.resolve(ROOT, inp), files);
if (!files.length) { console.error("No se encontraron PNG en: " + inputs.join(", ")); process.exit(2); }

const attachments = JSON.parse(fs.readFileSync(registryPath, "utf8"));
const anchors = JSON.parse(fs.readFileSync(path.join(ROOT, "weapon-anchors.json"), "utf8"));

const sprites = [];
const undecodable = [];
for (const f of files) {
  const rel = path.relative(path.join(ROOT, "unsorted"), f).split(path.sep).join("/");
  let dec;
  try { dec = AA.decodePng(fs.readFileSync(f)); }
  catch (e) { undecodable.push({ png: rel, error: String(e.message || e) }); continue; }
  sprites.push({ id: AA.deriveId(rel), png: rel, data: dec.data, width: dec.width, height: dec.height });
}

const batch = AA.processBatch(sprites, { attachments: attachments, anchors: anchors, minConfidence: minConf, pxPerMm: attachments.reference && attachments.reference.pxPerMm });

// resumen por sprite para el reporte (sin pixeles)
const compact = batch.results.map((r) => ({
  id: r.id, png: r.png, status: r.status, width: r.width, height: r.height,
  bbox: r.analysis.bbox, margins: r.analysis.margins, aspect: r.analysis.aspect, coverage: r.analysis.coverage,
  orientation: r.analysis.orientation,
  slot: r.classification.slot, type: r.classification.type, confidence: r.alignment ? r.alignment.confidence : r.classification.confidence,
  reasons: r.classification.reasons, candidates: r.classification.candidates,
  alignment: r.alignment, method: r.alignment ? r.alignment.method : null,
  issues: r.issues.map((i) => ({ code: i.code, detail: i.detail })),
  placementCheck: r.placementCheck || null,
  inRegistry: !!attachments.items[r.id],
  registrySource: r.id && attachments.items[r.id] ? AA.resolveItem(attachments.items[r.id]).source : null,
  manualAnchor: r.id && attachments.items[r.id] && attachments.items[r.id].anchor ? attachments.items[r.id].anchor : null,
}));

const report = {
  generatedAt: new Date().toISOString(),
  tool: "scripts/tools/auto-align.js",
  module: "weapon-autoalign.js",
  options: { minConfidence: minConf, pxPerMm: attachments.reference && attachments.reference.pxPerMm, apply: apply },
  summary: batch.summary,
  undecodable: undecodable,
  results: compact,
};
fs.mkdirSync(path.dirname(reportPath), { recursive: true });
fs.writeFileSync(reportPath, JSON.stringify(report, null, 2).replace(/\n/g, "\r\n") + "\r\n");

let reg = null;
if (apply) {
  reg = AA.registerAttachments(attachments, batch.results, { includeReview: includeReview });
  fs.writeFileSync(registryPath, JSON.stringify(reg.attachments, null, 2).replace(/\n/g, "\r\n") + "\r\n");
  report.registry = { file: path.relative(ROOT, registryPath), added: reg.added, kept: reg.kept, updated: reg.updated, matched: reg.matched, review: reg.review };
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2).replace(/\n/g, "\r\n") + "\r\n");
}

console.log("Archivos PNG: " + files.length + " (decodificados " + sprites.length + (undecodable.length ? ", ilegibles " + undecodable.length : "") + ")");
console.log("Resultado: ok " + batch.summary.ok + " / revision " + batch.summary.review + " / total " + batch.summary.total);
console.log("Por slot (ok): " + (Object.keys(batch.summary.bySlot).map((k) => k + "=" + batch.summary.bySlot[k]).join(", ") || "ninguno"));
if (batch.summary.reviewList.length) {
  console.log("Necesitan revision:");
  for (const r of batch.summary.reviewList) console.log("  - " + r.id + " [" + (r.issues.join(",") || "?") + "] slot=" + (r.slot || "?") + " conf=" + r.confidence);
}
if (undecodable.length) for (const u of undecodable) console.log("  ! " + u.png + ": " + u.error);
if (reg) console.log(path.basename(registryPath) + ": agregados " + reg.added.length + (reg.added.length ? " -> " + reg.added.join(", ") : "") + " | conservados (manual) " + reg.kept.length + " | mismo PNG con otro id " + reg.matched.length + " | actualizados " + reg.updated.length + " | en revision " + reg.review.length);
console.log("Reporte: " + path.relative(ROOT, reportPath));
if (has("--json")) console.log(JSON.stringify(report, null, 1));
