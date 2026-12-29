#!/usr/bin/env node
/* scripts/tools/build-autoalign-preview.js — genera autoalign-preview.html
 * (pagina para probar el auto-alignment con cada arma y con sprites propios).
 * Vuelve a correrlo si cambian attachments.json o weapon-anchors.json:
 *   node scripts/tools/build-autoalign-preview.js
 */
"use strict";
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..", "..");
const anchors = JSON.parse(fs.readFileSync(path.join(ROOT, "weapon-anchors.json"), "utf8"));
const attachments = JSON.parse(fs.readFileSync(path.join(ROOT, "attachments.json"), "utf8"));

const TPL = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Auto-align de accesorios — probar con cualquier arma</title>
<style>
:root{color-scheme:dark;--bg:#0f1115;--panel:#171b22;--panel2:#1d222b;--line:#2a313c;--txt:#e8edf4;--dim:#93a0b4;--acc:#ffcc4d;--ok:#5ddc88;--warn:#ffb454;--bad:#ff6b5e}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--txt);font:13px/1.45 system-ui,Segoe UI,sans-serif}
header{display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:12px 18px;border-bottom:1px solid var(--line);background:#12151b;position:sticky;top:0;z-index:5}
header h1{font-size:15px;margin:0 12px 0 0}
header .sp{flex:1}
button,select,input[type=file]{background:#232a34;color:var(--txt);border:1px solid var(--line);border-radius:7px;padding:6px 9px;cursor:pointer;font:inherit}
button:hover{background:#303a48}
button.primary{background:#3a2f12;border-color:#6b5417;color:var(--acc)}
button:disabled{opacity:.45;cursor:default}
.app{display:grid;grid-template-columns:300px minmax(0,1fr) 330px;gap:14px;padding:14px;max-width:1600px;margin:auto;align-items:start}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:12px}
h2{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--acc);margin:12px 0 6px}
h2:first-child{margin-top:0}
.hint{color:var(--dim);font-size:12px}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}
.slotrow,.itemrow{display:flex;align-items:center;gap:7px;width:100%;text-align:left;padding:6px 8px;border-radius:8px;border:1px solid var(--line);background:var(--panel2);margin-bottom:5px}
.slotrow.sel,.itemrow.sel{border-color:var(--acc);background:#242018}
.slotrow:disabled,.itemrow:disabled{opacity:.45}
.badge{font:11px ui-monospace,Consolas,monospace;padding:1px 6px;border-radius:99px;border:1px solid var(--line);white-space:nowrap}
.b-ok{color:var(--ok);border-color:#27593a}.b-warn{color:var(--warn);border-color:#6b4c1c}.b-bad{color:var(--bad);border-color:#6b2a24}.b-dim{color:var(--dim)}
.grow{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
canvas#cv{display:block;width:100%;height:auto;border-radius:10px;background-color:#20242c;border:1px solid var(--line)}
.formula{margin-top:8px;font:12px ui-monospace,Consolas,monospace;color:var(--dim);word-break:break-word}
.list{max-height:300px;overflow:auto;padding-right:3px}
pre.kv{margin:6px 0 0;white-space:pre-wrap;font:11px ui-monospace,Consolas,monospace;color:var(--dim);background:var(--panel2);border:1px solid var(--line);border-radius:8px;padding:8px;max-height:260px;overflow:auto}
.msg{padding:6px 10px;border-radius:7px;border:1px solid var(--line);background:var(--panel2);color:var(--warn);font-size:12px}
.msg:empty{display:none}
.thumb{width:34px;height:26px;object-fit:contain;background:#11141a;border-radius:4px;border:1px solid var(--line);flex:none}
details{margin-top:12px}summary{cursor:pointer;color:var(--acc)}
@media(max-width:1100px){.app{grid-template-columns:1fr}}
</style>
</head>
<body>
<header>
  <h1>Auto-align · probar con cualquier arma</h1>
  <span class="hint">1) elige arma · 2) carga sprites (o usa uno del registro) · 3) mira cómo se acoplan solos</span>
  <span class="sp"></span>
  <span id="src" class="badge b-dim">cargando…</span>
</header>
<div class="app">
  <aside class="panel">
    <h2>Arma (todas las del juego: <span id="wCount">0</span>)</h2>
    <div class="row" style="margin-top:0">
      <button id="prevW" title="arma anterior">◀</button>
      <select id="weaponSel" class="grow" style="flex:1"></select>
      <button id="nextW" title="arma siguiente">▶</button>
    </div>
    <div id="weaponInfo" class="hint" style="margin-top:6px"></div>
    <h2>Slot</h2>
    <div id="slotBtns"></div>
    <h2>Accesorio del slot</h2>
    <div id="itemList" class="list"></div>
  </aside>
  <main class="panel">
    <canvas id="cv"></canvas>
    <div class="row">
      <label class="hint">zoom <input id="zoom" type="range" min="1" max="4" step="0.5" value="2"></label>
      <label class="hint"><input id="showAnchors" type="checkbox" checked> ver anclas</label>
      <button id="clearEq">quitar todos</button>
    </div>
    <div id="formula" class="formula"></div>
    <details open>
      <summary>Cómo usarlo</summary>
      <div class="hint" style="margin-top:6px">
        1. Elige un arma arriba (cualquiera de las 78). Cada arma muestra los slots que tiene anclados; los que no aplican salen bloqueados y los <b>baked</b> ya vienen dibujados en el PNG.<br>
        2. Carga uno o varios PNG de accesorio con el botón de la derecha: se analizan, clasifican y alinean solos (sin configurarlos a mano). Toca un resultado <b>ok</b> para probarlo en el arma.<br>
        3. También puedes elegir cualquiera de los accesorios que ya están en el registro (<code>attachments.json</code>).<br>
        4. «Cargar ejemplos del repo» necesita abrir la página con un servidor local (por ejemplo <code>npx serve</code> o <code>python -m http.server</code>); con archivos locales usa el botón de archivos.<br>
        5. El detalle muestra tipo, confianza, ancla, escala y avisos de validación contra todas las armas que tienen ese slot.
      </div>
    </details>
  </main>
  <aside class="panel">
    <h2>Sprites propios (lote)</h2>
    <input id="files" type="file" accept="image/png" multiple>
    <div class="row"><button id="loadSamples">Cargar ejemplos del repo</button></div>
    <div id="batchSummary" class="hint" style="margin-top:8px"></div>
    <div id="batchList" class="list"></div>
    <h2>Detalle</h2>
    <div id="detail"><span class="hint">Toca un accesorio para ver su detalle.</span></div>
  </aside>
</div>
<div id="msg" class="msg" style="margin:0 14px 14px"></div>
<script src="weapon-autoalign.js"></script>
<script src="weapon-mods.js"></script>
<script>
(() => {
"use strict";
const M = window.FL_WEAPON_MODS, AA = window.FL_AUTOALIGN;
const SEED_A = __SEED_A__;
const SEED_T = __SEED_T__;
const BASE = "unsorted/";
const LS_KEY = "fl-autoalign-preview-v1";
const $ = (id) => document.getElementById(id);
let A = null, T = null;
const S = { weapon: "draco", slot: "optic", zoom: 2, showAnchors: true, equip: {}, custom: {}, selCustom: null };
const imgs = {};

function msg(t) { $("msg").textContent = t || ""; }
function save() { try { localStorage.setItem(LS_KEY, JSON.stringify({ weapon: S.weapon, slot: S.slot, zoom: S.zoom, showAnchors: S.showAnchors, equip: S.equip })); } catch (e) {} }

function getImg(src) {
  if (!imgs[src]) {
    const im = new Image();
    im.onload = () => draw();
    im.onerror = () => msg("No se pudo cargar " + src);
    im.src = /^(data:|blob:|https?:|\\/)/.test(src) ? src : M.assetUrl(src, BASE);
    imgs[src] = im;
  }
  return imgs[src];
}

function customItems() { const o = {}; for (const k in S.custom) o[k] = S.custom[k].item; return o; }
function allItems() { return Object.assign({}, T.items, customItems()); }

// ---------- lista de armas
function buildWeaponSelect() {
  const sel = $("weaponSel"); sel.innerHTML = "";
  const order = ["pistol", "rifle", "ak", "smg", "shotgun", "glock"];
  const ids = Object.keys(A).sort((a, b) => {
    const ca = A[a].category || "", cb = A[b].category || "";
    const d = order.indexOf(ca) - order.indexOf(cb);
    if (d !== 0 && order.indexOf(ca) >= 0 && order.indexOf(cb) >= 0) return d;
    return a.localeCompare(b);
  });
  const byCat = {};
  for (const id of ids) { const c = A[id].category || "otros"; (byCat[c] = byCat[c] || []).push(id); }
  for (const c of Object.keys(byCat)) {
    const g = document.createElement("optgroup"); g.label = c + " (" + byCat[c].length + ")";
    for (const id of byCat[c]) { const o = document.createElement("option"); o.value = id; o.textContent = id; g.appendChild(o); }
    sel.appendChild(g);
  }
  $("wCount").textContent = ids.length;
  sel.value = A[S.weapon] ? S.weapon : ids[0];
}

// ---------- slots del arma
function slotState(slot) {
  const w = A[S.weapon];
  if (!w) return { ok: false, why: "sin arma" };
  if (!w[slot]) return { ok: false, why: "esta arma no tiene ancla de " + slot };
  if (Array.isArray(w.baked) && w.baked.indexOf(slot) >= 0) return { ok: false, why: "baked: el PNG base ya trae esta pieza" };
  return { ok: true };
}

function renderWeaponInfo() {
  const w = A[S.weapon]; if (!w) return;
  const eq = S.equip[S.weapon] || {};
  $("weaponInfo").innerHTML = "PNG <code>" + w.png + "</code> · " + w.size[0] + "×" + w.size[1] + " px · escala " + w.scale + " · categoría " + (w.category || "?") + (w.baked && w.baked.length ? " · baked: " + w.baked.join(", ") : "") + "<br>Equipado: " + (Object.keys(eq).length ? Object.keys(eq).map((s) => s + "=" + eq[s]).join(", ") : "nada");
}

function renderSlots() {
  const box = $("slotBtns"); box.innerHTML = "";
  for (const slot of M.SLOTS) {
    const st = slotState(slot);
    const b = document.createElement("button");
    b.className = "slotrow" + (slot === S.slot ? " sel" : "");
    b.disabled = !st.ok && st.why.indexOf("no tiene ancla") >= 0;
    const eq = (S.equip[S.weapon] || {})[slot];
    b.innerHTML = '<span class="grow">' + slot + '</span>' + (st.ok ? '<span class="badge b-ok">ancla</span>' : '<span class="badge ' + (st.why.indexOf("baked") >= 0 ? "b-warn" : "b-dim") + '">' + (st.why.indexOf("baked") >= 0 ? "baked" : "no aplica") + '</span>') + (eq ? '<span class="badge b-dim">' + eq + '</span>' : "");
    b.onclick = () => { if (!st.ok) { msg(st.why); return; } S.slot = slot; save(); renderAll(); };
    box.appendChild(b);
  }
}

// ---------- items del slot
function itemRow(id, it, isCustom) {
  const eq = (S.equip[S.weapon] || {});
  const b = document.createElement("button");
  b.className = "itemrow" + (eq[S.slot] === id ? " sel" : "");
  const img = document.createElement("img"); img.className = "thumb"; img.src = getImg(it.png).src;
  b.appendChild(img);
  const span = document.createElement("span"); span.className = "grow"; span.textContent = it.name || id;
  b.appendChild(span);
  if (isCustom) { const bd = document.createElement("span"); bd.className = "badge b-ok"; bd.textContent = "auto"; b.appendChild(bd); }
  b.onclick = () => {
    const st = slotState(S.slot);
    if (!st.ok) { msg(st.why); return; }
    S.equip[S.weapon] = S.equip[S.weapon] || {};
    if (S.equip[S.weapon][S.slot] === id) { delete S.equip[S.weapon][S.slot]; } else { S.equip[S.weapon][S.slot] = id; }
    S.selCustom = isCustom ? id : null;
    save(); renderAll();
  };
  return b;
}

function renderItems() {
  const box = $("itemList"); box.innerHTML = "";
  const items = allItems();
  const list = Object.keys(items).filter((id) => items[id].slot === S.slot);
  const cust = list.filter((id) => S.custom[id]);
  const reg = list.filter((id) => !S.custom[id]);
  if (cust.length) { const h = document.createElement("div"); h.className = "hint"; h.textContent = "Analizados ahora (auto):"; box.appendChild(h); cust.forEach((id) => box.appendChild(itemRow(id, items[id], true))); }
  if (reg.length) { const h = document.createElement("div"); h.className = "hint"; h.style.marginTop = "6px"; h.textContent = "Del registro (attachments.json):"; box.appendChild(h); reg.forEach((id) => box.appendChild(itemRow(id, items[id], false))); }
  if (!list.length) { const d = document.createElement("div"); d.className = "hint"; d.textContent = "No hay accesorios para " + S.slot + ". Carga un PNG de ese tipo."; box.appendChild(d); }
}

// ---------- dibujo
function drawOverlay(ctx, w, items, eq) {
  ctx.save();
  for (const slot of M.SLOTS) {
    const a = w[slot]; if (!a) continue;
    const on = !!eq[slot];
    ctx.lineWidth = 1.6; ctx.strokeStyle = on ? "#5ddc88" : "#ffcc4d"; ctx.fillStyle = ctx.strokeStyle;
    ctx.beginPath(); ctx.arc(a.x, a.y, on ? 5 : 3.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(a.x, a.y, 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.font = "9px sans-serif"; ctx.fillText(slot, a.x + 7, a.y - 6);
  }
  ctx.restore();
}

function draw() {
  const w = A[S.weapon]; if (!w) return;
  const cv = $("cv"); const Z = S.zoom; const PAD = 80;
  const cw = w.size[0] + PAD * 2, ch = w.size[1] + PAD * 2;
  cv.width = Math.round(cw * Z); cv.height = Math.round(ch * Z);
  cv.style.maxWidth = Math.min(1100, cw) + "px";
  const ctx = cv.getContext("2d");
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, cv.width, cv.height);
  const items = allItems();
  const T2 = { slots: T.slots, items: items };
  const eq = S.equip[S.weapon] || {};
  const images = {}, usedEq = {};
  const wimg = getImg(w.png);
  for (const s of M.SLOTS) {
    const id = eq[s]; if (!id) continue;
    const it = items[id]; if (!it || it.slot !== s) continue;
    if (!w[s] || (w.baked || []).indexOf(s) >= 0) continue;
    usedEq[s] = id;
    images[it.png] = getImg(it.png);
  }
  M.drawComposite(ctx, {
    weaponId: S.weapon, weaponImg: wimg, anchors: A, attachments: T2, images: images, equipped: usedEq,
    pad: PAD, zoom: Z, overlay: S.showAnchors ? function (c) { drawOverlay(c, w, items, usedEq); } : null,
  });
  renderFormula();
}

function renderFormula() {
  const w = A[S.weapon]; const eq = S.equip[S.weapon] || {};
  const parts = [];
  for (const slot of M.SLOTS) {
    const id = eq[slot]; if (!id) continue;
    const it = allItems()[id]; const a = w[slot];
    if (!it || !a || (w.baked || []).indexOf(slot) >= 0) continue;
    const p = M.place(a, it, w.scale, M.visualScale(T2slots(), slot, w));
    parts.push(slot + ": pos = (" + a.x + ", " + a.y + ") − (" + it.anchor.x + ", " + it.anchor.y + ") × " + p.scale.toFixed(3) + " = (" + p.x.toFixed(1) + ", " + p.y.toFixed(1) + ") · rot " + p.rot + "°" + (it.auto ? " · auto conf " + it.auto.confidence : " · manual"));
  }
  $("formula").textContent = parts.join(" | ") || "Sin accesorios equipados en esta arma.";
  $("formula").innerHTML = ($("formula").textContent || "").replace(/</g, "&lt;");
  function T2slots() { return { slots: T.slots }; }
}

// ---------- detalle
function detailHtml(it, res) {
  let h = "<b>" + (it.name || "?") + "</b><br>id <code>" + (it.id || "") + "</code> · slot <b>" + it.slot + "</b>";
  if (res) {
    const a = res.analysis, c = res.classification, al = res.alignment;
    h += '<div style="margin-top:6px">';
    h += '<span class="badge ' + (res.status === "ok" ? "b-ok" : "b-bad") + '">' + res.status + '</span> ';
    h += '<span class="badge b-dim">' + (c.slot || "?") + (c.type ? "/" + c.type : "") + '</span> ';
    h += '<span class="badge ' + (res.confidence >= 0.6 ? "b-ok" : "b-warn") + '">conf ' + (al ? al.confidence : c.confidence) + '</span>';
    h += "</div>";
    const lines = [];
    if (a && a.bbox) lines.push("imagen " + a.width + "×" + a.height + " · bbox " + a.bbox.w + "×" + a.bbox.h + " en (" + a.bbox.x + "," + a.bbox.y + ") · aspecto " + a.aspect + " · cobertura " + a.coverage);
    if (a && a.margins) lines.push("márgenes izq " + a.margins.left + " · der " + a.margins.right + " · arr " + a.margins.top + " · abajo " + a.margins.bottom);
    if (a && a.orientation) lines.push("orientación: " + a.orientation.horizontal + " / " + a.orientation.vertical + (a.orientation.massX != null ? " · masaX " + a.orientation.massX : ""));
    if (c && c.reasons && c.reasons.length) lines.push("clasificación: " + c.reasons.join("; "));
    if (al) {
      lines.push("ancla (" + al.anchor.x + ", " + al.anchor.y + ") · escala " + al.scale + " · rot " + al.rot + " · visualScale " + al.visualScale + " · realMm " + al.realMm + " · método " + al.method);
      lines.push("posición en el arma = ancla_arma − ancla × " + (A[S.weapon].scale * al.scale).toFixed(3) + " (escala del arma × del accesorio × visual)");
    }
    if (res.issues && res.issues.length) lines.push("avisos: " + res.issues.map((i) => i.code + " (" + i.severity + "): " + i.detail).join("; "));
    if (res.placementCheck) lines.push("armas revisadas con slot " + it.slot + ": " + res.placementCheck.weaponsChecked + " · con problema de escala/posición: " + res.placementCheck.problems);
    h += '<pre class="kv">' + lines.join("\\n").replace(/</g, "&lt;") + "</pre>";
  } else {
    const lines = [];
    lines.push("png " + it.png + (it.size ? " · " + it.size[0] + "×" + it.size[1] + " px" : ""));
    lines.push("ancla manual (" + it.anchor.x + ", " + it.anchor.y + ") · escala " + (it.scale == null ? 1 : it.scale) + " · visualScale " + (it.visualScale == null ? 1 : it.visualScale) + " · rot " + (it.rot || 0));
    if (it.auto) lines.push("bloque auto: status " + it.auto.status + " · conf " + it.auto.confidence + " · método " + it.auto.method + (it.auto.issues && it.auto.issues.length ? " · avisos " + it.auto.issues.join(",") : ""));
    else lines.push("configuración manual (sin bloque auto): el auto-align no la pisa.");
    h += '<pre class="kv">' + lines.join("\\n").replace(/</g, "&lt;") + "</pre>";
  }
  return h;
}

function showDetail(html) { $("detail").innerHTML = html; }

// ---------- lote (archivos propios / ejemplos)
function loadImgUrl(url) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => rej(new Error("No se pudo cargar la imagen"));
    im.src = url;
  });
}
function imgToPixels(im) {
  const c = document.createElement("canvas");
  c.width = im.naturalWidth || im.width; c.height = im.naturalHeight || im.height;
  const ctx = c.getContext("2d");
  ctx.drawImage(im, 0, 0);
  const data = ctx.getImageData(0, 0, c.width, c.height).data;
  return { data: data, width: c.width, height: c.height, url: c.toDataURL("image/png") };
}

async function analyzeList(list) {
  msg("");
  const sprites = [];
  for (const s of list) {
    let im, px;
    try {
      im = await loadImgUrl(s.url);
      px = imgToPixels(im);
    } catch (e) {
      msg("No se pudo leer " + s.png + " (¿PNG válido?): " + e.message);
      continue;
    }
    sprites.push({ id: s.id, png: s.png, name: s.name, data: px.data, width: px.width, height: px.height, _url: px.url });
  }
  if (!sprites.length) return;
  const batch = AA.processBatch(sprites, { attachments: T, anchors: A, minConfidence: AA.DEFAULT_MIN_CONF });
  const urls = {};
  for (const sp of sprites) urls[sp.id] = sp._url;
  for (const r of batch.results) {
    const cid = "auto__" + r.id;
    const url = urls[r.id] || "";
    const item = { slot: (r.alignment && r.alignment.slot) || r.classification.slot || null, name: r.name + " [auto]", png: url, size: [r.width, r.height] };
    if (r.alignment) {
      item.anchor = r.alignment.anchor; item.scale = r.alignment.scale; item.rot = r.alignment.rot; item.visualScale = r.alignment.visualScale;
      item.auto = { status: r.status, confidence: r.alignment.confidence, method: r.alignment.method };
    }
    S.custom[cid] = { item: item, result: r, url: url };
  }
  renderBatch(batch);
}

function renderBatch(batch) {
  $("batchSummary").innerHTML = "Lote: " + batch.summary.total + " sprites · <span class='badge b-ok'>ok " + batch.summary.ok + "</span> <span class='badge b-bad'>revisión " + batch.summary.review + "</span>" + (Object.keys(batch.summary.bySlot).length ? " · " + Object.keys(batch.summary.bySlot).map((k) => k + " " + batch.summary.bySlot[k]).join(", ") : "");
  const box = $("batchList"); box.innerHTML = "";
  for (const r of batch.results) {
    const cid = "auto__" + r.id;
    const b = document.createElement("button");
    b.className = "itemrow";
    const img = document.createElement("img"); img.className = "thumb"; img.src = S.custom[cid].url; b.appendChild(img);
    const sp = document.createElement("span"); sp.className = "grow"; sp.textContent = r.name; b.appendChild(sp);
    const slot = (r.alignment && r.alignment.slot) || r.classification.slot;
    const bd = document.createElement("span"); bd.className = "badge " + (r.status === "ok" ? "b-ok" : "b-bad"); bd.textContent = r.status === "ok" ? (slot + (r.alignment && r.alignment.type ? "/" + r.alignment.type : "")) : "revisión"; b.appendChild(bd);
    b.onclick = () => {
      const c = S.custom[cid];
      showDetail(detailHtml(Object.assign({ id: r.id }, c.item), c.result));
      if (r.status !== "ok" || !slot) { msg("Sprite en revisión: no se le asigna posición. " + r.issues.map((i) => i.code).join(", ")); return; }
      const st = slotState(slot);
      if (!st.ok) { msg(st.why); return; }
      S.slot = slot; S.weapon = S.weapon; S.equip[S.weapon] = S.equip[S.weapon] || {};
      S.equip[S.weapon][slot] = cid;
      msg("");
      save(); renderAll();
    };
    box.appendChild(b);
  }
}

async function onFiles(files) {
  const list = [];
  for (const f of files) {
    if (!/\\.png$/i.test(f.name)) continue;
    const url = URL.createObjectURL(f);
    list.push({ id: AA.deriveId(f.name), png: f.name, name: AA.humanName(AA.deriveId(f.name)), url: url, _revoke: url });
  }
  if (!list.length) { msg("Elige archivos .png"); return; }
  try { await analyzeList(list); } catch (e) { msg("Error al analizar: " + e.message); }
  for (const s of list) { try { URL.revokeObjectURL(s.url); } catch (e) {} }
}

const SAMPLES = [
  "guns/mods/sight01.png", "guns/mods/sight06.png", "guns/mods/sight07.png", "guns/mods/optic.png",
  "guns/mods/grip.png", "guns/mods/stock.png", "guns/mods/backplate.png",
  "guns/mods/mag_ak.png", "guns/mods/mag_s_aksteel.png", "guns/mods/mag_s_akdrum.png",
  "guns/attachments/red-dot.png", "guns/attachments/auto-sear.png", "guns/attachments/suppressor.png", "guns/switch/switch-red.png",
];
async function loadSamples() {
  msg("");
  const list = [];
  for (const rel of SAMPLES) {
    try {
      const r = await fetch(BASE + rel, { cache: "no-store" });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const blob = await r.blob();
      list.push({ id: AA.deriveId(rel), png: rel, name: AA.humanName(AA.deriveId(rel)), url: URL.createObjectURL(blob) });
    } catch (e) {
      msg("Para «Cargar ejemplos» abre la página con un servidor local (npx serve) o usa el botón de archivos. " + rel + ": " + e.message);
      return;
    }
  }
  try { await analyzeList(list); } catch (e) { msg("Error al analizar: " + e.message); }
  for (const s of list) { try { URL.revokeObjectURL(s.url); } catch (e) {} }
}

// ---------- render global
function renderAll() {
  if (!A[S.weapon]) S.weapon = Object.keys(A)[0];
  if (S.slot && (slotState(S.slot).why || "").indexOf("baked") >= 0) { /* baked: se puede mirar igual */ }
  $("weaponSel").value = S.weapon;
  renderWeaponInfo(); renderSlots(); renderItems(); draw();
  const eq = (S.equip[S.weapon] || {})[S.slot];
  if (eq) {
    const it = allItems()[eq];
    if (it) showDetail(detailHtml(Object.assign({ id: eq }, it), S.custom[eq] ? S.custom[eq].result : null));
  }
}

function setWeapon(id) { S.weapon = id; save(); renderAll(); }

async function boot() {
  let srcTxt = "JSON del disco";
  try {
    const [ra, rt] = await Promise.all([fetch("weapon-anchors.json", { cache: "no-store" }), fetch("attachments.json", { cache: "no-store" })]);
    if (!ra.ok || !rt.ok) throw new Error("HTTP");
    A = await ra.json(); T = await rt.json();
  } catch (e) {
    A = SEED_A; T = SEED_T; srcTxt = "copia interna (fetch bloqueado)";
  }
  $("src").textContent = srcTxt + " · " + Object.keys(A).length + " armas · " + Object.keys(T.items).length + " accesorios";
  try {
    const st = JSON.parse(localStorage.getItem(LS_KEY) || "null");
    if (st) { if (A[st.weapon]) S.weapon = st.weapon; if (st.slot) S.slot = st.slot; if (st.zoom) S.zoom = st.zoom; if (typeof st.showAnchors === "boolean") S.showAnchors = st.showAnchors; if (st.equip) S.equip = st.equip; }
  } catch (e) {}
  buildWeaponSelect();
  $("zoom").value = S.zoom; $("showAnchors").checked = S.showAnchors;
  $("weaponSel").onchange = (e) => setWeapon(e.target.value);
  $("prevW").onclick = () => { const ids = Object.keys(A).sort(); setWeapon(ids[(ids.indexOf(S.weapon) - 1 + ids.length) % ids.length]); };
  $("nextW").onclick = () => { const ids = Object.keys(A).sort(); setWeapon(ids[(ids.indexOf(S.weapon) + 1) % ids.length]); };
  $("zoom").oninput = (e) => { S.zoom = +e.target.value || 2; save(); draw(); };
  $("showAnchors").onchange = (e) => { S.showAnchors = e.target.checked; save(); draw(); };
  $("clearEq").onclick = () => { S.equip[S.weapon] = {}; save(); renderAll(); };
  $("files").onchange = (e) => { onFiles(e.target.files || []); e.target.value = ""; };
  $("loadSamples").onclick = loadSamples;
  renderAll();
}
boot();
})();
</script>
</body>
</html>
`;

const out = TPL
  .replace("__SEED_A__", JSON.stringify(anchors))
  .replace("__SEED_T__", JSON.stringify(attachments));
const dest = path.join(ROOT, "autoalign-preview.html");
fs.writeFileSync(dest, out.replace(/\r?\n/g, "\r\n"));
console.log("escrito " + path.relative(ROOT, dest) + " (" + out.length + " chars)");
