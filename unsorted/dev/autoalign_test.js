// Node harness for weapon-autoalign.js (auto-alignment de accesorios de arma).
//   node unsorted/dev/autoalign_test.js
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const AA = require(path.resolve(__dirname, "..", "..", "weapon-autoalign.js"));
const ROOT = path.resolve(__dirname, "..", "..");
const UNS = path.join(ROOT, "unsorted");

let fail = 0;
function ok(cond, msg) { console.log((cond ? "ok   " : "FAIL ") + msg); if (!cond) fail++; }

// ---------------------------------------------------------------- PNG sintetico (RGBA 8 bits, filtro 0)
function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
function makePng(w, h, draw) {
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) draw(x, y, data, (y * w + x) * 4);
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    for (let x = 0; x < w * 4; x++) raw[y * (w * 4 + 1) + 1 + x] = data[y * w * 4 + x];
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0)),
  ]);
}
function loadSprite(png) {
  const d = AA.decodePng(fs.readFileSync(path.join(UNS, png)));
  return { id: AA.deriveId(png), png: png, data: d.data, width: d.width, height: d.height };
}
function scaleSprite(sp, f) {
  const w = Math.round(sp.width * f), h = Math.round(sp.height * f);
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const sx = Math.min(sp.width - 1, Math.floor(x / f)), sy = Math.min(sp.height - 1, Math.floor(y / f));
    const si = (sy * sp.width + sx) * 4, di = (y * w + x) * 4;
    data[di] = sp.data[si]; data[di + 1] = sp.data[si + 1]; data[di + 2] = sp.data[si + 2]; data[di + 3] = sp.data[si + 3];
  }
  return { id: sp.id + "_x" + f, png: sp.png, data: data, width: w, height: h };
}

// ---------------------------------------------------------------- 1. decodificador PNG + analisis
{
  const png = makePng(20, 16, (x, y, d, i) => { if (x >= 5 && x < 15 && y >= 3 && y < 13) { d[i] = 90; d[i + 1] = 90; d[i + 2] = 90; d[i + 3] = 255; } });
  const dec = AA.decodePng(png);
  ok(dec.width === 20 && dec.height === 16 && dec.data.length === 20 * 16 * 4, "decodePng: dimensiones y RGBA (20x16)");
  const a = AA.analyzeSprite(dec);
  ok(a.bbox.x === 5 && a.bbox.y === 3 && a.bbox.w === 10 && a.bbox.h === 10, "analyzeSprite: bbox ignora el margen transparente (" + JSON.stringify(a.bbox) + ")");
  ok(a.margins.left === 5 && a.margins.top === 3 && a.margins.right === 5 && a.margins.bottom === 3, "analyzeSprite: margenes");
  ok(a.visualCenter.x === 10 && a.visualCenter.y === 8 && Math.abs(a.centerOfMass.x - 9.5) < 0.01, "analyzeSprite: centro visual y centro de masa");
  let threw = false; try { AA.decodePng(Buffer.from("no es png")); } catch (e) { threw = true; }
  ok(threw, "decodePng: lanza error con bytes invalidos");
}
// sprites invalidos / transparencias incorrectas
{
  const empty = AA.analyzeSprite(AA.decodePng(makePng(8, 8, () => {})));
  ok(empty.isEmpty && empty.issues.some((i) => i.code === "empty"), "analisis: imagen vacia detectada");
  const corners = AA.analyzeSprite(AA.decodePng(makePng(10, 10, (x, y, d, i) => { d[i] = 200; d[i + 3] = 255; })));
  ok(corners.issues.some((i) => i.code === "opaque-corners" && i.severity === "error"), "analisis: fondo sin transparencia (4 esquinas opacas)");
  const dirty = AA.analyzeSprite(AA.decodePng(makePng(10, 10, (x, y, d, i) => { if (x < 5) { d[i] = 255; d[i + 3] = 255; } else { d[i] = 255; d[i + 3] = 0; } })));
  ok(dirty.issues.some((i) => i.code === "dirty-transparent" && i.severity === "warn"), "analisis: alfa 0 con color visible (halo)");
  const bad = AA.analyzeSprite({ width: 10, height: 10, data: new Uint8Array(4) });
  ok(!bad.valid && bad.issues.some((i) => i.code === "invalid-data"), "analisis: datos invalidos detectados");
}

// ---------------------------------------------------------------- 2. clasificacion automatica
{
  const cases = [
    ["guns/mods/optic.png", "optic", "holo"],
    ["guns/mods/sight01.png", "optic", "reddot"],
    ["guns/mods/sight06.png", "optic", "holo"],
    ["guns/mods/sight07.png", "optic", "scope"],
    ["guns/mods/grip.png", "grip", "vertical"],
    ["guns/mods/stock.png", "stock", "stock"],
    ["guns/mods/backplate.png", "backplate", "plate"],
    ["guns/mods/mag_ak.png", "mag", "standard"],
    ["guns/mods/mag_s_akext.png", "mag", "extended"],
    ["guns/mods/mag_s_aksteel.png", "mag", "standard"],
    ["guns/mods/mag_s_akdrum.png", "mag", "drum"],
  ];
  for (const [png, slot, type] of cases) {
    const sp = loadSprite(png);
    const a = AA.analyzeSprite(sp);
    const c = AA.classifySprite(a, { id: sp.id, png: png });
    ok(c.slot === slot && c.type === type && c.confidence >= AA.DEFAULT_MIN_CONF, "clasifica " + sp.id + " -> " + c.slot + "/" + c.type + " conf=" + c.confidence);
    // sin pista por nombre: la forma decide (para las formas claras)
    const c2 = AA.classifySprite(a, { id: "sprite_sin_nombre", png: "x.png" });
    ok(c2.slot === slot && c2.confidence >= AA.DEFAULT_MIN_CONF, "clasifica " + sp.id + " solo por forma -> " + c2.slot + " conf=" + c2.confidence);
  }
  // lo que NO debe clasificarse: switch, auto sear, silenciador, vacios
  for (const [png, why] of [["guns/switch/switch-red.png", "diagonal"], ["guns/attachments/auto-sear.png", "diagonal"], ["guns/attachments/suppressor.png", "muy alargado"]]) {
    const sp = loadSprite(png);
    const c = AA.classifySprite(AA.analyzeSprite(sp), { id: sp.id, png: png });
    ok(!c.slot && c.confidence < AA.DEFAULT_MIN_CONF, "marca para revision (sin slot): " + sp.id + " (" + why + ")");
  }
  const empty = AA.classifySprite(AA.analyzeSprite({ width: 4, height: 4, data: new Uint8Array(64) }), { id: "vacio" });
  ok(!empty.slot && empty.needsSlot === false && empty.reasons.some((r) => /vacío/.test(r)), "sprite vacio: no clasificado");
}

// ---------------------------------------------------------------- 3. alineacion automatica
{
  // acuerdo con las anclas manuales existentes en attachments.json
  const att = JSON.parse(fs.readFileSync(path.join(ROOT, "attachments.json"), "utf8"));
  const anchors = JSON.parse(fs.readFileSync(path.join(ROOT, "weapon-anchors.json"), "utf8"));
  let n = 0, maxErr = 0, sum = 0;
  for (const [id, it] of Object.entries(att.items)) {
    if (!it.anchor || !it.png || !fs.existsSync(path.join(UNS, it.png))) continue;
    const sp = loadSprite(it.png);
    const a = AA.analyzeSprite(sp);
    const c = AA.classifySprite(a, { id: id, png: it.png });
    if (c.slot !== it.slot) continue; // solo comparamos mismo slot
    const al = AA.alignSprite(a, c, { attachments: att });
    const d = Math.hypot(al.anchor.x - it.anchor.x, al.anchor.y - it.anchor.y);
    n++; sum += d; if (d > maxErr) maxErr = d;
  }
  ok(n >= 30, "alineacion: " + n + " items comparados contra su ancla manual");
  ok(sum / n < 3 && maxErr <= 6, "alineacion: error medio " + (sum / n).toFixed(2) + " px, max " + maxErr.toFixed(1) + " px (tolerancia 3/6)");
  // normalizacion: el mismo sprite al doble de resolucion da la mitad de escala
  const sp = loadSprite("guns/mods/sight01.png");
  const big = scaleSprite(sp, 2);
  const a1 = AA.analyzeSprite(sp), a2 = AA.analyzeSprite(big);
  const c1 = AA.classifySprite(a1, { id: "sight01", png: "sight01.png" });
  const c2 = AA.classifySprite(a2, { id: "sight01", png: "sight01.png" });
  const al1 = AA.alignSprite(a1, c1, { attachments: att });
  const al2 = AA.alignSprite(a2, c2, { attachments: att });
  ok(Math.abs(al1.scale / al2.scale - 2) < 0.05, "normalizacion: sprite 2x -> escala mitad (" + al1.scale + " vs " + al2.scale + ")");
  ok(Math.abs(al2.anchor.x / 2 - al1.anchor.x) < 3 && Math.abs(al2.anchor.y / 2 - al1.anchor.y) < 3, "normalizacion: ancla 2x -> misma posicion relativa");
  // sin escala ni rot manuales: todo sale de presets
  const it = att.items.sight07;
  ok(it.rot === 0 && al1.rot === 0, "alineacion: rot por defecto 0");
  // tamanos dispares: todos los red dot normalizan al mismo tamano real (realMm)
  const rr = ["guns/mods/sight01.png", "guns/mods/sight02.png", "guns/mods/sight05.png"].map((p) => {
    const s = loadSprite(p); const a = AA.analyzeSprite(s);
    const c = AA.classifySprite(a, { id: AA.deriveId(p), png: p });
    return AA.alignSprite(a, c, { attachments: att });
  });
  ok(rr.every((x) => x.realMm > 0 && Math.abs(x.realMm - rr[0].realMm) < 0.01), "normalizacion: miras de distinto tamano comparten realMm de preset");
}

// ---------------------------------------------------------------- 4. validacion
{
  const att = JSON.parse(fs.readFileSync(path.join(ROOT, "attachments.json"), "utf8"));
  const anchors = JSON.parse(fs.readFileSync(path.join(ROOT, "weapon-anchors.json"), "utf8"));
  const sp = loadSprite("guns/mods/optic.png");
  const a = AA.analyzeSprite(sp);
  const cls = AA.classifySprite(a, { id: "optic", png: "guns/mods/mods/optic.png" });
  const al = AA.alignSprite(a, cls, { attachments: att });
  const res = { analysis: a, classification: cls, alignment: al };
  ok(AA.validateSprite(res, { attachments: att, anchors: anchors }).status === "ok", "valida: sprite correcto pasa");
  // escala absurda -> revision
  const alBad = Object.assign({}, al, { scale: 5000 });
  const vBad = AA.validateSprite({ analysis: a, classification: cls, alignment: alBad }, { attachments: att, anchors: anchors });
  ok(vBad.status === "review" && vBad.issues.some((i) => i.code === "placement-conflict" || i.code === "placement-warn"), "valida: escala absurda detectada (" + vBad.issues.map((i) => i.code).join(",") + ")");
  // transformacion invalida
  const alNan = Object.assign({}, al, { anchor: { x: NaN, y: al.anchor.y } });
  const vNan = AA.validateSprite({ analysis: a, classification: cls, alignment: alNan }, { attachments: att, anchors: anchors });
  ok(vNan.status === "review" && vNan.issues.some((i) => i.code === "invalid-anchor"), "valida: ancla NaN detectada");
  // sprite con esquinas opacas (fondo mal recortado) -> revision
  const solid = AA.decodePng(makePng(30, 30, (x, y, d, i) => { d[i] = 100; d[i + 3] = 255; }));
  const solidSp = { analysis: AA.analyzeSprite(solid), classification: null, alignment: null };
  const vSolid = AA.validateSprite(solidSp, {});
  ok(vSolid.status === "review" && vSolid.issues.some((i) => i.code === "opaque-corners"), "valida: fondos opacos van a revision");
  // layout: solapamiento y fuera de canvas
  const W = { size: [200, 90], baked: [] };
  const good = AA.validateLayout([
    { slot: "optic", item: "a", x: 80, y: 5, scale: 0.3, rot: 0, bbox: { x: 0, y: 0, w: 60, h: 37 } },
    { slot: "mag", item: "b", x: 90, y: 45, scale: 1, rot: 0, bbox: { x: 0, y: 0, w: 30, h: 50 } },
  ], W, att);
  ok(good.length === 0, "validaLayout: layout correcto sin avisos (" + JSON.stringify(good.map((i) => i.code)) + ")");
  const overlap = AA.validateLayout([
    { slot: "optic", item: "a", x: 80, y: 5, scale: 0.5, rot: 0, bbox: { x: 0, y: 0, w: 60, h: 37 } },
    { slot: "grip", item: "b", x: 85, y: 10, scale: 0.5, rot: 0, bbox: { x: 0, y: 0, w: 30, h: 60 } },
  ], W, att);
  ok(overlap.some((i) => i.code === "overlap"), "validaLayout: solapamiento inesperado detectado");
  const off = AA.validateLayout([{ slot: "stock", item: "c", x: 900, y: 900, scale: 1, rot: 0, bbox: { x: 0, y: 0, w: 100, h: 60 } }], W, att);
  ok(off.some((i) => i.code === "off-canvas" || i.code === "slot-baked"), "validaLayout: elemento fuera del area del arma detectado (" + off.map((i) => i.code).join(",") + ")");
  const baked = AA.validateLayout([{ slot: "stock", item: "c", x: 10, y: 10, scale: 1, rot: 0, bbox: { x: 0, y: 0, w: 10, h: 10 } }], { size: [200, 90], baked: ["stock"] }, att);
  ok(baked.some((i) => i.code === "slot-baked"), "validaLayout: slot baked detectado");
  const rot = AA.validateLayout([{ slot: "optic", item: "a", x: 80, y: 5, scale: 0.3, rot: 90, bbox: { x: 0, y: 0, w: 60, h: 37 } }], W, att);
  ok(rot.some((i) => i.code === "invalid-transform"), "validaLayout: rotacion invalida detectada");
}

// ---------------------------------------------------------------- 5. registro: prioridad manual y sin duplicados
{
  const att = JSON.parse(fs.readFileSync(path.join(ROOT, "attachments.json"), "utf8"));
  const anchors = JSON.parse(fs.readFileSync(path.join(ROOT, "weapon-anchors.json"), "utf8"));
  const files = [];
  (function walk(p) { const st = fs.statSync(p); if (st.isDirectory()) for (const f of fs.readdirSync(p).sort()) walk(path.join(p, f)); else if (/\.png$/i.test(p)) files.push(p); })(path.join(UNS, "guns/mods"));
  files.push(path.join(UNS, "guns/attachments/red-dot.png"), path.join(UNS, "guns/attachments/suppressor.png"));
  const sprites = files.map((f) => {
    const rel = path.relative(UNS, f).split(path.sep).join("/");
    const d = AA.decodePng(fs.readFileSync(f));
    return { id: AA.deriveId(rel), png: rel, data: d.data, width: d.width, height: d.height };
  });
  const batch = AA.processBatch(sprites, { attachments: att, anchors: anchors });
  ok(batch.summary.total === sprites.length && batch.summary.ok + batch.summary.review === sprites.length, "lote: " + batch.summary.total + " sprites procesados (ok " + batch.summary.ok + ", revision " + batch.summary.review + ")");
  ok(batch.summary.reviewList.some((r) => r.id === "suppressor"), "lote: silenciador marcado para revision");
  const reg = AA.registerAttachments(att, batch.results, {});
  let changed = 0;
  for (const id of Object.keys(att.items)) {
    const before = JSON.stringify(att.items[id]);
    const after = JSON.parse(JSON.stringify(reg.attachments.items[id])); delete after.auto;
    if (JSON.stringify(after) !== before) changed++;
  }
  ok(changed === 0, "registro: 0 de " + Object.keys(att.items).length + " items existentes cambiaron (manual manda)");
  ok(reg.kept.filter((k) => att.items[k] && att.items[k].anchor).length === reg.kept.length && reg.kept.length >= 30, "registro: " + reg.kept.length + " items manuales conservados");
  ok(reg.matched.length >= 4 && reg.matched.every((m) => att.items[m.registryId]), "registro: mismo PNG con otro id no se duplica (" + reg.matched.length + " emparejados)");
  ok(reg.added.includes("mag_s_aksteel") && reg.added.includes("red_dot"), "registro: items nuevos agregados (" + reg.added.join(", ") + ")");
  const added = reg.attachments.items.red_dot;
  ok(added && added.slot === "optic" && added.anchor && added.auto && added.auto.status === "ok" && added.auto.confidence >= AA.DEFAULT_MIN_CONF, "registro: red_dot nuevo con anchor y bloque auto");
  ok(!reg.attachments.items.suppressor, "registro: item en revision NO se agrega");
  // segunda pasada: idempotente
  const reg2 = AA.registerAttachments(reg.attachments, batch.results, {});
  ok(reg2.added.length === 0, "registro: segunda pasada no agrega nada");
  // lo manual editado se detecta
  const edited = Object.assign({}, reg.attachments.items.red_dot, { anchor: { x: 1, y: 2 } });
  ok(AA.resolveItem(edited).source === "manual-edited" && AA.resolveItem(edited).anchor.x === 1, "resolveItem: ancla editada a mano tiene prioridad");
  ok(AA.resolveItem(reg.attachments.items.red_dot).source === "manual", "resolveItem: item nuevo con anchor -> manual");
  const onlyAuto = { slot: "optic", png: "x.png", auto: { status: "ok", slot: "optic", anchor: { x: 5, y: 6 }, scale: 1, rot: 0, visualScale: 1 } };
  ok(AA.resolveItem(onlyAuto).source === "auto" && AA.resolveItem(onlyAuto).anchor.x === 5, "resolveItem: sin anchor usa el bloque auto");
}

console.log(fail ? "FAILED: " + fail : "ALL OK");
process.exit(fail ? 1 : 0);
