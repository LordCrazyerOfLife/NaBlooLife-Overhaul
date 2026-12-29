/* weapon-autoalign.js — sistema de AUTO-ALIGNMENT para accesorios de arma (sprites PNG).
 *
 * Modulo puro y reutilizable (sin DOM obligatorio): sirve en Node (con su propio decodificador PNG) y en
 * navegador (pasando píxeles RGBA: ImageData.data + ancho + alto).
 *
 * REGLAS DEL SISTEMA
 *   - No reemplaza imágenes ni borra configuraciones manuales.
 *   - Las entradas existentes de attachments.json con anchor/scale/rot propios NUNCA se pisan.
 *   - Un sprite sin confianza suficiente NO recibe posición: queda "review" en el reporte.
 *   - Los presets salen de attachments.slots (refSize, anchorAt, visualScale) y de la tabla PRESETS de aquí;
 *     no de valores por asset. Un asset nuevo solo necesita su PNG (y opcionalmente el nombre como pista).
 *
 * API (window.FL_AUTOALIGN / module.exports):
 *   decodePng(buffer)                     -> { width, height, data: Uint8Array RGBA }   (Node)
 *   analyzeSprite({ data, width, height })-> analysis (bbox, centro visual, margenes, problemas)
 *   classifySprite(analysis, hints)      -> { slot, type, orientation, aspect, confidence, reasons, candidates }
 *   alignSprite(analysis, cls, opts)     -> { slot, type, anchor:{x,y}, scale, rot, visualScale, confidence, method, status }
 *   validateSprite(result, opts)         -> { status, issues:[{code, detail}] }
 *   validateLayout(layout, weapon, attachments) -> issues[] (contra un layout ya colocado por arma)
 *   processBatch(sprites, opts)          -> { results, summary }
 *   registerAttachments(attachments, results, opts) -> { attachments, added, kept, updated, review }
 *   resolveItem(item)                    -> { slot, anchor, scale, rot, visualScale, source: "manual"|"auto"|"none" }
 *
 * Sin commit; probado en Node (ver unsorted/dev/autoalign_test.js y scripts/tools/auto-align.js).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.FL_AUTOALIGN = api;
})(typeof window !== "undefined" ? window : null, function () {
  "use strict";

  const ALPHA_MIN = 8; // un pixel cuenta como visible si alfa >= 8
  const DEFAULT_PX_PER_MM = 1.284; // densidad de referencia del juego (glock01: 262 px / 204 mm)
  const DEFAULT_MIN_CONF = 0.6;
  const AUTO_VERSION = 1;

  // ------------------------------------------------------------------ utilidades
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const round1 = (v) => Math.round(v * 10) / 10;
  const round3 = (v) => Math.round(v * 1000) / 1000;
  const round2 = (v) => Math.round(v * 100) / 100;
  const isFiniteNum = (v) => typeof v === "number" && isFinite(v);

  // ------------------------------------------------------------------ PNG (Node)
  function zlibMod() {
    if (typeof require === "function") { try { return require("zlib"); } catch (e) {} }
    return null;
  }
  function rd32(b, p) { return ((b[p] << 24) | (b[p + 1] << 16) | (b[p + 2] << 8) | b[p + 3]) >>> 0; }

  // Decodifica PNG 8 bits (colorType 0,2,3,4,6) sin interlace a RGBA. Lanza Error si no se puede.
  function decodePng(bytes) {
    const z = zlibMod();
    if (!z) throw new Error("decodePng: hace falta zlib (Node)");
    const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    const sig = [137, 80, 78, 71, 13, 10, 26, 10];
    for (let i = 0; i < 8; i++) if (b[i] !== sig[i]) throw new Error("PNG inválido (firma)");
    let pos = 8, width = 0, height = 0, depth = 0, ctype = 0, interlace = 0;
    let plte = null, trns = null;
    const idat = [];
    const dec = (n) => Buffer.from(n);
    while (pos + 8 <= b.length) {
      const len = rd32(b, pos);
      const type = String.fromCharCode(b[pos + 4], b[pos + 5], b[pos + 6], b[pos + 7]);
      const d = b.subarray(pos + 8, pos + 8 + len);
      pos += 12 + len;
      if (type === "IHDR") {
        width = rd32(d, 0); height = rd32(d, 4); depth = d[8]; ctype = d[9]; interlace = d[12];
      } else if (type === "PLTE") plte = d;
      else if (type === "tRNS") trns = d;
      else if (type === "IDAT") idat.push(dec(d));
      else if (type === "IEND") break;
    }
    if (!width || !height) throw new Error("PNG sin IHDR");
    if (depth !== 8) throw new Error("PNG " + depth + " bits: solo se admite 8 bits");
    if (interlace) throw new Error("PNG entrelazado: no admitido");
    const CH = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };
    const ch = CH[ctype];
    if (!ch) throw new Error("PNG colorType " + ctype + " no admitido");
    const raw = z.inflateSync(Buffer.concat(idat));
    const bpp = ch;
    const stride = width * bpp;
    const out = new Uint8Array(width * height * 4);
    const prev = new Uint8Array(stride);
    const cur = new Uint8Array(stride);
    let rp = 0;
    for (let y = 0; y < height; y++) {
      const ft = raw[rp++];
      for (let x = 0; x < stride; x++) {
        const v = raw[rp++];
        const a = x >= bpp ? cur[x - bpp] : 0;
        const bb = prev[x];
        const c = x >= bpp ? prev[x - bpp] : 0;
        let val;
        switch (ft) {
          case 0: val = v; break;
          case 1: val = v + a; break;
          case 2: val = v + bb; break;
          case 3: val = v + ((a + bb) >> 1); break;
          case 4: {
            const p = a + bb - c;
            const pa = Math.abs(p - a), pb = Math.abs(p - bb), pc = Math.abs(p - c);
            val = v + (pa <= pb && pa <= pc ? a : pb <= pc ? bb : c);
            break;
          }
          default: throw new Error("PNG filtro " + ft + " no admitido");
        }
        cur[x] = val & 255;
      }
      const o = y * width * 4;
      for (let x = 0; x < width; x++) {
        const i = x * bpp;
        if (ctype === 6) {
          out[o + x * 4] = cur[i]; out[o + x * 4 + 1] = cur[i + 1]; out[o + x * 4 + 2] = cur[i + 2]; out[o + x * 4 + 3] = cur[i + 3];
        } else if (ctype === 2) {
          out[o + x * 4] = cur[i]; out[o + x * 4 + 1] = cur[i + 1]; out[o + x * 4 + 2] = cur[i + 2]; out[o + x * 4 + 3] = 255;
        } else if (ctype === 0) {
          out[o + x * 4] = cur[i]; out[o + x * 4 + 1] = cur[i]; out[o + x * 4 + 2] = cur[i]; out[o + x * 4 + 3] = 255;
        } else if (ctype === 4) {
          out[o + x * 4] = cur[i]; out[o + x * 4 + 1] = cur[i]; out[o + x * 4 + 2] = cur[i]; out[o + x * 4 + 3] = cur[i + 1];
        } else if (ctype === 3) {
          if (!plte) throw new Error("PNG paleta sin PLTE");
          const p = cur[i] * 3;
          out[o + x * 4] = plte[p]; out[o + x * 4 + 1] = plte[p + 1]; out[o + x * 4 + 2] = plte[p + 2];
          out[o + x * 4 + 3] = trns && cur[i] < trns.length ? trns[cur[i]] : 255;
        }
      }
      prev.set(cur);
    }
    return { width: width, height: height, data: out };
  }

  // ------------------------------------------------------------------ 1. analisis del sprite
  function analyzeSprite(src) {
    const width = Math.round(src && src.width) || 0;
    const height = Math.round(src && src.height) || 0;
    const data = src && src.data;
    const issues = [];
    const bad = (code, detail) => issues.push({ code: code, detail: detail, severity: code === "dirty-transparent" || code === "low-fill" ? "warn" : "error" });
    if (!data || !width || !height || width < 1 || height < 1 || data.length < width * height * 4) {
      bad("invalid-data", "faltan píxeles RGBA o dimensiones");
      return {
        width: width, height: height, valid: false, isEmpty: true, issues: issues,
        bbox: null, content: { w: 0, h: 0 }, margins: null, aspect: 0, coverage: 0,
        alpha: { transparent: 0, opaque: 0, semi: 0, sum: 0 }, visualCenter: null, centerOfMass: null,
        band: null, orientation: null,
      };
    }
    let x0 = width, y0 = height, x1 = -1, y1 = -1;
    let transparent = 0, opaque = 0, semi = 0, alphaSum = 0;
    let dirty = 0; // alfa 0 con color visible -> halo al escalar
    let sx = 0, sy = 0;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        const a = data[i + 3];
        if (a === 0) {
          transparent++;
          if (data[i] > 8 || data[i + 1] > 8 || data[i + 2] > 8) dirty++;
        } else {
          if (a === 255) opaque++; else semi++;
          alphaSum += a;
          sx += x * a; sy += y * a;
          if (a >= ALPHA_MIN) {
            if (x < x0) x0 = x; if (x > x1) x1 = x;
            if (y < y0) y0 = y; if (y > y1) y1 = y;
          }
        }
      }
    }
    const total = width * height;
    const isEmpty = x1 < 0;
    const bbox = isEmpty ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, x1: x1, y1: y1 };
    const visible = opaque + semi;
    const coverage = visible / total;
    const cornersOpaque = [0, width - 1, width * (height - 1), width * height - 1].filter((p) => data[p * 4 + 3] > 16).length;

    if (isEmpty) bad("empty", "sin píxeles visibles (todo transparente)");
    if (dirty > 0) bad("dirty-transparent", dirty + " px con alfa 0 y color visible (halo)");
    if (cornersOpaque === 4 && !isEmpty) bad("opaque-corners", "las 4 esquinas son opacas: el sprite no está recortado o el fondo no es transparente");
    if (!isEmpty && opaque === 0 && semi > 0) bad("no-opaque-pixels", "solo píxeles semitransparentes");
    if (!isEmpty && (bbox.w < 4 || bbox.h < 4)) bad("too-small", "contenido de " + bbox.w + "×" + bbox.h + " px");
    if (!isEmpty && coverage > 0.98 && cornersOpaque === 4) bad("filled-rect", "imagen sin transparencia");

    const out = {
      width: width, height: height, valid: !isEmpty && !issues.some((i) => i.code === "invalid-data" || i.code === "empty"),
      isEmpty: isEmpty, issues: issues, bbox: bbox,
      content: bbox ? { w: bbox.w, h: bbox.h } : { w: 0, h: 0 },
      margins: bbox ? { left: bbox.x, top: bbox.y, right: width - (bbox.x + bbox.w), bottom: height - (bbox.y + bbox.h) } : null,
      aspect: bbox ? bbox.w / bbox.h : 0,
      coverage: round3(coverage),
      alpha: { transparent: transparent, opaque: opaque, semi: semi, sum: alphaSum, dirty: dirty },
      visualCenter: bbox ? { x: bbox.x + bbox.w / 2, y: bbox.y + bbox.h / 2 } : null,
      centerOfMass: alphaSum > 0 ? { x: sx / alphaSum, y: sy / alphaSum } : null,
      cornersOpaque: cornersOpaque,
    };
    if (bbox) {
      out.bands = bandProfile(data, width, bbox);
      out.orientation = detectOrientation(out);
    }
    return out;
  }

  // densidad de alfa por bandas (arriba/abajo/izquierda/derecha) para el ancla y la orientacion
  function bandProfile(data, width, bb) {
    const x1 = bb.x + bb.w, y1 = bb.y + bb.h;
    const bandX = (rows) => { let s = 0, sw = 0; for (let y = rows[0]; y < rows[1]; y++) for (let x = bb.x; x < x1; x++) { const a = data[(y * width + x) * 4 + 3]; if (a) { s += x * a; sw += a; } } return sw ? s / sw : null; };
    const bandY = (cols) => { let s = 0, sw = 0; for (let x = cols[0]; x < cols[1]; x++) for (let y = bb.y; y < y1; y++) { const a = data[(y * width + x) * 4 + 3]; if (a) { s += y * a; sw += a; } } return sw ? s / sw : null; };
    const th = Math.max(1, Math.round(bb.h * 0.06));
    const tw = Math.max(1, Math.round(bb.w * 0.06));
    const widthAt = (rows) => { let n = 0; for (let y = rows[0]; y < rows[1]; y++) for (let x = bb.x; x < x1; x++) if (data[(y * width + x) * 4 + 3] >= ALPHA_MIN) n++; return n / Math.max(1, rows[1] - rows[0]); };
    return {
      top: { cx: bandX([bb.y, bb.y + th]), cy: null, width: widthAt([bb.y, bb.y + th]) },
      bottom: { cx: bandX([y1 - th, y1]), cy: null, width: widthAt([y1 - th, y1]) },
      left: { cy: bandY([bb.x, bb.x + tw]), cx: null },
      right: { cy: bandY([x1 - tw, x1]), cx: null },
      massX: null,
    };
  }

  // heuristica de orientacion: "normal", "mirrored" (hflip sospechoso) o "unknown"
  function detectOrientation(a) {
    if (!a.bbox || !a.bands) return null;
    const top = a.bands.top, bottom = a.bands.bottom;
    const out = { horizontal: "normal", vertical: "normal", ratio: 0, notes: [] };
    // masa a izquierda/derecha del centro
    if (a.centerOfMass) {
      const dx = (a.centerOfMass.x - a.visualCenter.x) / (a.bbox.w || 1);
      out.massX = round3(dx);
      if (Math.abs(dx) > 0.08) out.horizontal = dx < 0 ? "heavy-left" : "heavy-right";
    }
    // mas ancho arriba que abajo
    if (top.width && bottom.width) {
      const r = bottom.width / top.width;
      out.ratio = round3(r);
      if (r < 0.55) out.vertical = "wide-top"; else if (r > 1.8) out.vertical = "wide-bottom"; else out.vertical = "even";
    }
    return out;
  }

  // ------------------------------------------------------------------ 2. clasificacion automatica
  // Pistas por nombre (no obligatorias): si no hay pista, la forma decide y la ambiguedad va a review.
  const HINTS = [
    { re: /(^|[_\-\/])(mag|mags|magazine|clip|drum|cargador|pente)([_\-\/.\d]|$)/i, slot: "mag" },
    { re: /(sight|optic|scope|reddot|red[_\-\/]?dot|holo|mira|aimpoint|eotech|acog|prism)/i, slot: "optic" },
    { re: /(grip|foregrip|handstop|empuñadura|empunhadura)/i, slot: "grip" },
    { re: /(stock|butt|culata|coronha)/i, slot: "stock" },
    { re: /(backplate|placa)/i, slot: "backplate" },
  ];
  const SLOT_RULES = {
    // [slot, minAspect, maxAspect, minH, maxH] para el ancla y el tipo
    optic: { anchorAt: [0.5, 0.95], band: "bottom", mount: "centro de la base de montaje (abajo)" },
    grip: { anchorAt: [0.5, 0.08], band: "top", mount: "centro de la abrazadera superior" },
    mag: { anchorAt: [0.5, 0.05], band: "top", mount: "boca del cargador (arriba)" },
    stock: { anchorAt: [0.95, 0.47], band: "right", mount: "extremo que entra en el arma (derecha)" },
    backplate: { anchorAt: [0.5, 0.5], band: "center", mount: "centro de la placa" },
  };
  // tamano real por defecto (mm) y visualScale por tipo (solo para normalizar; no se aplica a assets existentes)
  const PRESETS = {
    optic: {
      reddot: { realMm: 55, visualScale: 1 },
      holo: { realMm: 120, visualScale: 1 },
      scope: { realMm: 300, visualScale: 1 },
    },
    grip: { vertical: { realMm: 62, visualScale: 1 }, angled: { realMm: 62, visualScale: 1 } },
    mag: { standard: { realMm: 78, visualScale: 1 }, extended: { realMm: 120, visualScale: 1 }, drum: { realMm: 100, visualScale: 1 } },
    stock: { stock: { realMm: 87, visualScale: 1 } },
    backplate: { plate: { realMm: 14, visualScale: 1 } },
  };
  // realMm "de referencia" por slot sacado de refSize de attachments.json (si no, valores de arriba)
  function presetFor(slot, type, slotSpec) {
    const table = PRESETS[slot] || {};
    const base = table[type] || table[Object.keys(table)[0]] || { realMm: 60, visualScale: 1 };
    let realMm = base.realMm;
    if (slotSpec && Array.isArray(slotSpec.refSize) && slotSpec.refSize.length === 2) {
      const rs = slotSpec.refSize;
      const byRef = slot === "mag" || slot === "grip" ? rs[1] : rs[0];
      realMm = byRef / DEFAULT_PX_PER_MM; // tamano que tendria el refSize a la densidad de referencia
      if (slot === "optic") realMm = base.realMm; // las miras usan su tamano real por tipo
    }
    return { realMm: round1(realMm), visualScale: base.visualScale, anchorAt: SLOT_RULES[slot].anchorAt, band: SLOT_RULES[slot].band };
  }

  function hintSlot(hints) {
    const text = [hints && hints.id, hints && hints.name, hints && hints.png, hints && hints.path].filter(Boolean).join(" ");
    for (const h of HINTS) if (h.re.test(text)) return h.slot;
    return null;
  }

  // forma -> candidatos por slot con puntaje (sin mirar el nombre)
  function shapeCandidates(a) {
    const asp = a.aspect, c = {};
    const add = (slot, sc, why) => { c[slot] = { slot: slot, score: Math.max(0, sc), why: why }; };
    if (asp > 3.2) return []; // demasiado alargado (boca de cañon / riel / silenciador): fuera de los slots actuales
    const bb = a.bbox;
    const topCx = a.bands && a.bands.top.cx, botCx = a.bands && a.bands.bottom.cx;
    // forma en diagonal (switch, auto sear): los centroides de arriba y abajo no coinciden
    if (topCx != null && botCx != null && Math.abs(topCx - botCx) > bb.w * 0.42) return [];
    const topW = a.bands ? a.bands.top.width : 0, botW = a.bands ? a.bands.bottom.width : 0;
    const small = bb.w <= 32 && bb.h <= 40;
    if (asp >= 0.35 && asp <= 0.95 && small && a.coverage > 0.55) add("backplate", 0.86, "pequeño y macizo (placa)");
    if (asp <= 0.36) add("grip", 0.82, "vertical muy estrecho (empuñadura)");
    if (!small && asp > 0.36 && asp <= 0.72) add("mag", 0.84, botW > topW * 1.15 ? "vertical con base más ancha (cargador)" : "vertical (cargador)");
    if (asp > 0.72 && asp <= 1.02 && a.coverage >= 0.45 && botW > topW * 1.3) add("mag", 0.82, "casi cuadrado con base más ancha que la boca (tambor)");
    if (asp >= 0.95 && asp <= 3.2) {
      let sc = 0.68, why = "ancho >= alto (perfil de mira)";
      if (botW > topW * 1.05) { sc += 0.16; why += "; base más ancha abajo"; }
      add("optic", sc, why);
    }
    if (asp >= 1.25 && asp <= 3.0) {
      const heavyLeft = a.orientation && a.orientation.massX != null && a.orientation.massX < -0.04;
      const narrows = botW < topW * 0.75;
      if (heavyLeft || narrows) {
        let sc = 0.6, why = "más ancho que alto";
        if (heavyLeft) { sc += 0.2; why += "; masa a la izquierda (culata)"; }
        if (narrows) { sc += 0.08; why += "; se angosta abajo"; }
        add("stock", sc, why);
      }
    }
    return Object.values(c).sort((x, y) => y.score - x.score);
  }

  function classifySprite(a, hints) {
    const out = { slot: null, type: null, orientation: a && a.orientation ? a.orientation : null, aspect: a ? round2(a.aspect) : 0, confidence: 0, reasons: [], candidates: [], needsSlot: false };
    if (!a || a.isEmpty) { out.reasons.push("sprite vacío o inválido"); return out; }
    const hs = hintSlot(hints);
    const cands = shapeCandidates(a);
    out.candidates = cands.map((c) => ({ slot: c.slot, score: round2(c.score) }));
    let slot = null, conf = 0;
    if (hs && SLOT_RULES[hs]) {
      const sc = cands.find((c) => c.slot === hs);
      slot = hs;
      const topSlot = cands.length ? cands[0].slot : null;
      conf = 0.82 + (sc ? Math.min(0.1, sc.score * 0.1) : 0);
      out.reasons.push("pista por nombre: " + hs);
      if (!sc) { out.reasons.push("la forma no acompaña la pista (revisar)"); conf -= 0.12; }
      else if (topSlot && topSlot !== hs) { out.reasons.push("la forma apunta a " + topSlot + " (revisar)"); conf -= 0.1; }
    } else if (cands.length) {
      const top = cands[0], second = cands[1];
      slot = top.slot;
      conf = top.score * 0.78;
      if (second && top.score - second.score < 0.14) {
        // ambiguedad: dos formas compatibles y sin pista de nombre -> no se inventa
        out.needsSlot = true;
        conf = Math.min(conf, 0.45);
        out.reasons.push("ambiguo entre " + top.slot + " y " + second.slot + " (sin pista por nombre)");
      }
      out.reasons.push("forma: " + top.why);
    } else {
      // sin regla de forma: dejar como desconocido
      out.reasons.push("forma no reconocida (aspecto " + out.aspect + ")");
      return out;
    }
    out.slot = slot;
    out.type = typeFor(slot, a, hints);
    // confianza: ajustes por geometria
    const rule = SLOT_RULES[slot];
    if (slot === "optic" && a.aspect < 0.75) { conf -= 0.2; out.reasons.push("aspecto raro para mira"); }
    if (slot === "mag" && a.aspect > 1.15) { conf -= 0.2; out.reasons.push("cargador no vertical"); }
    if (slot === "grip" && a.aspect > 1.0) { conf -= 0.2; out.reasons.push("empuñadura no vertical"); }
    if (a.bbox && (a.bbox.w < 8 || a.bbox.h < 8)) { conf -= 0.2; out.reasons.push("sprite muy pequeño"); }
    if (a.coverage < 0.05) { conf -= 0.15; out.reasons.push("poco relleno visible"); }
    if (a.orientation) {
      // coherente con el slot?
      if (slot === "mag" && a.orientation.vertical === "wide-top") { conf -= 0.08; out.reasons.push("nota: más ancho arriba que abajo (normal si es un recorte de la parte alta del cargador)"); }
      if (slot === "grip" && a.orientation.vertical === "wide-top") { conf -= 0.2; out.reasons.push("empuñadura posiblemente invertida"); }
      if (slot === "stock" && a.orientation.massX != null && a.orientation.massX > 0.05) { conf -= 0.15; out.reasons.push("culata posiblemente espejada (masa a la derecha)"); }
      if (slot === "optic" && a.orientation.vertical === "wide-top" && rule.band === "bottom") { out.reasons.push("mira: base ancha abajo (ok)"); }
    }
    out.confidence = round2(clamp(conf, 0, 1));
    return out;
  }

  function typeFor(slot, a, hints) {
    const asp = a.aspect;
    if (slot === "optic") return asp >= 2.4 ? "scope" : asp >= 1.45 ? "holo" : "reddot";
    if (slot === "mag") {
      const tW = a.bands ? a.bands.top.width : 0, bW = a.bands ? a.bands.bottom.width : 0;
      if (asp >= 0.7 && asp <= 1.4 && bW > tW * 1.3) return "drum";
      const text = [hints && hints.id, hints && hints.name, hints && hints.png, hints && hints.path].filter(Boolean).join(" ");
      if (/ext(ended|endido|endida)?|estendido/i.test(text)) return "extended";
      return "standard";
    }
    if (slot === "grip") return asp <= 0.5 ? "vertical" : "angled";
    if (slot === "stock") return "stock";
    if (slot === "backplate") return "plate";
    return "unknown";
  }

  // ------------------------------------------------------------------ 3. alineacion automatica
  // Calcula anchor (px del PNG del accesorio), scale, rot y visualScale SOLO con metadatos y geometria.
  function alignSprite(a, cls, opts) {
    opts = opts || {};
    const pxPerMm = opts.pxPerMm || DEFAULT_PX_PER_MM;
    const slotSpec = (opts.attachments && opts.attachments.slots && opts.attachments.slots[cls.slot]) || null;
    const preset = presetFor(cls.slot, cls.type, slotSpec);
    const b = a.bbox;
    const rule = SLOT_RULES[cls.slot] || { anchorAt: (slotSpec && slotSpec.anchorAt) || [0.5, 0.5], band: "center" };
    const fx = slotSpec && slotSpec.anchorAt ? slotSpec.anchorAt[0] : rule.anchorAt[0];
    const fy = slotSpec && slotSpec.anchorAt ? slotSpec.anchorAt[1] : rule.anchorAt[1];
    let ax = b.x + b.w * fx, ay = b.y + b.h * fy, method = "bbox-fraction", alignConf = 0.7;
    // banda de contacto: donde el accesorio toca el arma
    if (rule.band === "bottom" && a.bands && a.bands.bottom.cx != null) {
      ax = a.bands.bottom.cx;
      if (Math.abs(ax - (b.x + b.w * fx)) > b.w * 0.25) { alignConf -= 0.08; } else alignConf += 0.1;
      method = "band-bottom";
    } else if (rule.band === "top" && a.bands && a.bands.top.cx != null) {
      ax = a.bands.top.cx;
      ay = b.y + Math.max(1, Math.round(b.h * 0.02));
      if (Math.abs(ax - (b.x + b.w * fx)) > b.w * 0.25) alignConf -= 0.05; else alignConf += 0.1;
      method = "band-top";
    } else if (rule.band === "right" && a.bands && a.bands.right.cy != null) {
      ay = a.bands.right.cy;
      ax = b.x + b.w * fx;
      if (Math.abs(ay - (b.y + b.h * fy)) > b.h * 0.3) alignConf -= 0.1; else alignConf += 0.1;
      method = "band-right";
    } else if (rule.band === "center") {
      ax = b.x + b.w * 0.5; ay = b.y + b.h * 0.5; method = "bbox-center"; alignConf += 0.1;
    }
    // normalizacion de tamano: el contenido debe medir realMm a la densidad de referencia
    const dominant = b.h >= b.w ? b.h : b.w;
    const scale = preset.realMm / (dominant / pxPerMm);
    const out = {
      slot: cls.slot, type: cls.type,
      anchor: { x: round1(ax), y: round1(ay) },
      scale: round3(clamp(scale, 0.02, 50)),
      rot: 0,
      visualScale: preset.visualScale,
      realMm: preset.realMm,
      contentPx: { w: b.w, h: b.h },
      confidence: round2(clamp(cls.confidence * 0.72 + alignConf * 0.28, 0, 1)),
      method: method,
      status: "ok",
    };
    if (out.confidence < (opts.minConfidence == null ? DEFAULT_MIN_CONF : opts.minConfidence)) out.status = "review";
    return out;
  }

  // ------------------------------------------------------------------ 4. validacion automatica
  // contra el arma: ancla dentro del arma, el accesorio toca el arma, tamano razonable, slot no baked
  function validateSprite(result, opts) {
    opts = opts || {};
    const issues = [];
    const WARN_CODES = ["dirty-transparent", "placement-warn", "low-fill"];
    const add = (code, detail) => issues.push({ code: code, detail: detail, severity: WARN_CODES.indexOf(code) >= 0 ? "warn" : "error" });
    const a = result.analysis, al = result.alignment, cls = result.classification;
    if (a && a.issues) for (const i of a.issues) add(i.code, i.detail);
    if (!a || a.isEmpty) return { status: "review", issues: issues };
    if (!cls || !cls.slot) add("unclassified", "no se pudo clasificar el sprite");
    if (!al) { add("no-alignment", "sin datos de alineacion"); return { status: "review", issues: issues }; }
    // transformacion invalida
    if (!isFiniteNum(al.anchor.x) || !isFiniteNum(al.anchor.y)) add("invalid-anchor", "ancla no finita");
    if (!isFiniteNum(al.scale) || al.scale <= 0) add("invalid-scale", "escala <= 0 o no finita");
    if (!isFiniteNum(al.rot) || Math.abs(al.rot) > 45) add("invalid-rot", "rotacion fuera de rango");
    if (a && a.bbox) {
      const an = al.anchor, m = Math.max(2, Math.min(a.bbox.w, a.bbox.h) * 0.15);
      if (an.x < a.bbox.x - m || an.x > a.bbox.x + a.bbox.w + m || an.y < a.bbox.y - m || an.y > a.bbox.y + a.bbox.h + m) {
        add("anchor-outside-sprite", "el ancla queda fuera del contenido (" + an.x + "," + an.y + ")");
      }
    }
    // contra las armas que tienen ese slot
    const anchors = opts.anchors || null;
    const A = opts.attachments || null;
    const det = validateAgainstWeapons(result, anchors, A, opts);
    for (const i of det.issues) add(i.code, i.detail);
    result.placementCheck = det.summary;
    if (al.status === "review" && !issues.some((i) => i.severity === "error")) issues.push({ code: "low-confidence", detail: "confianza " + al.confidence, severity: "error" });
    const hard = issues.some((i) => i.severity === "error");
    if (al.status === "review" || hard) return { status: "review", issues: issues };
    return { status: "ok", issues: issues };
  }

  function validateAgainstWeapons(result, anchors, attachments, opts) {
    const issues = [];
    const cls = result.classification, al = result.alignment, a = result.analysis;
    if (!anchors || !cls || !cls.slot || !al || !a || !a.bbox) return { issues: issues, summary: null };
    const items = (attachments && attachments.items) || {};
    const minRatio = opts.minSizeRatio == null ? 0.05 : opts.minSizeRatio;
    const maxRatio = opts.maxSizeRatio == null ? 1.6 : opts.maxSizeRatio;
    let checked = 0, touching = 0;
    const bad = [];
    for (const wid of Object.keys(anchors)) {
      const w = anchors[wid];
      const wa = w[cls.slot];
      if (!wa) continue;
      if (Array.isArray(w.baked) && w.baked.indexOf(cls.slot) >= 0) continue;
      checked++;
      if (!Array.isArray(w.size) || w.size.length < 2) continue;
      const W = w.size[0], H = w.size[1];
      const sc = (w.scale == null ? 1 : w.scale) * (al.scale == null ? 1 : al.scale) * (al.visualScale == null ? 1 : al.visualScale);
      const px = wa.x - al.anchor.x * sc, py = wa.y - al.anchor.y * sc;
      const cw = a.bbox.w * sc, ch = a.bbox.h * sc;
      const L = px + a.bbox.x * sc, T = py + a.bbox.y * sc, R = L + cw, B = T + ch;
      // el accesorio debe tocar (tener area en comun con) el rectangulo del arma con margen
      const padX = W * 0.25, padY = H * 0.45;
      const touch = R > -padX && L < W + padX && B > -padY && T < H + padY;
      const anchorIn = wa.x >= -W * 0.1 && wa.x <= W * 1.1 && wa.y >= -H * 0.1 && wa.y <= H * 1.1;
      const ratio = Math.max(ch / H, cw / W);
      if (touch) touching++;
      if (!touch) bad.push(wid + ": no toca el arma");
      else if (!anchorIn) bad.push(wid + ": ancla fuera del arma");
      else if (ratio < minRatio) bad.push(wid + ": escala muy chica (" + ratio.toFixed(2) + ")");
      else if (ratio > maxRatio) bad.push(wid + ": escala muy grande (" + ratio.toFixed(2) + ")");
    }
    if (bad.length > 0) {
      const frac = bad.length / Math.max(1, checked);
      const code = frac > 0.35 ? "placement-conflict" : "placement-warn";
      issues.push({ code: code, detail: bad.length + "/" + checked + " armas con problema: " + bad.slice(0, 3).join("; ") });
    }
    return { issues: issues, summary: { weaponsChecked: checked, weaponsTouch: touching, problems: bad.length } };
  }

  // valida un layout ya colocado por arma (salida de attachLayout de armas-logica / weapon-mods)
  function validateLayout(layout, weapon, attachments) {
    const issues = [];
    const add = (code, detail) => issues.push({ code: code, detail: detail });
    if (!weapon || !Array.isArray(weapon.size)) return issues;
    const W = weapon.size[0], H = weapon.size[1];
    const boxes = [];
    for (const p of layout || []) {
      if (!isFiniteNum(p.x) || !isFiniteNum(p.y)) { add("invalid-transform", p.slot + ": posición no finita"); continue; }
      if (!isFiniteNum(p.scale) || p.scale <= 0) { add("invalid-transform", p.slot + ": escala inválida"); continue; }
      if (!isFiniteNum(p.rot) || Math.abs(p.rot) > 45) { add("invalid-transform", p.slot + ": rotación fuera de rango"); continue; }
      const spec = attachments && attachments.slots && attachments.slots[p.slot];
      const baked = Array.isArray(weapon.baked) && weapon.baked.indexOf(p.slot) >= 0;
      if (baked) add("slot-baked", p.slot + ": el PNG base ya trae esa pieza");
      if (p.bbox) {
        const b = p.bbox;
        const cx = p.x + (b.x + b.w / 2) * p.scale, cy = p.y + (b.y + b.h / 2) * p.scale;
        const far = cx < -W * 0.5 || cx > W * 1.5 || cy < -H * 0.6 || cy > H * 1.6;
        if (far) add("off-canvas", p.slot + ": " + p.item + " queda fuera del área del arma");
        const box = { slot: p.slot, x: p.x + b.x * p.scale, y: p.y + b.y * p.scale, w: b.w * p.scale, h: b.h * p.scale };
        boxes.push(box);
      } else {
        // sin bbox: usar el ancla como caja minima
        boxes.push({ slot: p.slot, x: p.x - 1, y: p.y - 1, w: 2, h: 2 });
      }
    }
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const A = boxes[i], B = boxes[j];
        const ox = Math.max(0, Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x));
        const oy = Math.max(0, Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y));
        if (ox <= 0 || oy <= 0) continue;
        const area = ox * oy, minA = Math.min(A.w * A.h, B.w * B.h);
        if (area / Math.max(1, minA) > 0.25) add("overlap", A.slot + " y " + B.slot + " se superponen (" + Math.round((area / Math.max(1, minA)) * 100) + "%)");
      }
    }
    return issues;
  }

  // ------------------------------------------------------------------ 5. procesamiento por lotes
  // sprites: [{ id?, png, data, width, height, hints? }]
  function processBatch(sprites, opts) {
    opts = opts || {};
    const minConf = opts.minConfidence == null ? DEFAULT_MIN_CONF : opts.minConfidence;
    const results = [];
    for (const sp of sprites || []) {
      const id = sp.id || deriveId(sp.png || sp.path || "sprite");
      const a = analyzeSprite(sp);
      const hints = Object.assign({ id: id, png: sp.png || sp.path || "" }, sp.hints || {});
      const cls = classifySprite(a, hints);
      let al = null;
      if (cls.slot && a.valid) al = alignSprite(a, cls, { attachments: opts.attachments, pxPerMm: opts.pxPerMm, minConfidence: minConf });
      const res = { id: id, png: sp.png || sp.path || "", name: sp.name || sp.hints && sp.hints.name || humanName(id), width: a.width, height: a.height, analysis: a, classification: cls, alignment: al };
      const v = validateSprite(res, opts);
      res.status = cls.slot && al && v.status === "ok" ? "ok" : "review";
      res.issues = v.issues.slice();
      if (res.status === "review" && !res.issues.length) res.issues.push({ code: "low-confidence", detail: "confianza " + (al ? al.confidence : cls.confidence) });
      results.push(res);
    }
    const summary = {
      total: results.length,
      ok: results.filter((r) => r.status === "ok").length,
      review: results.filter((r) => r.status === "review").length,
      bySlot: {},
      reviewList: results.filter((r) => r.status === "review").map((r) => ({ id: r.id, png: r.png, issues: r.issues.map((i) => i.code), slot: r.classification.slot, confidence: r.alignment ? r.alignment.confidence : r.classification.confidence })),
    };
    for (const r of results) {
      if (r.status === "ok") summary.bySlot[r.classification.slot] = (summary.bySlot[r.classification.slot] || 0) + 1;
    }
    return { results: results, summary: summary };
  }

  function deriveId(png) {
    const base = String(png).split(/[\\\/]/).pop().replace(/\.[a-z0-9]+$/i, "");
    return base.replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  }
  function humanName(id) {
    return String(id).replace(/[_-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  }

  // ------------------------------------------------------------------ 6. registro (attachments.json)
  // Reglas: las entradas existentes NO se tocan (anchor/scale/rot/visualScale/slot propios se conservan).
  // Solo se completa `auto` si falta, y se agregan items nuevos que salieron "ok".
  function registerAttachments(attachments, results, opts) {
    opts = opts || {};
    const out = JSON.parse(JSON.stringify(attachments || {}));
    out.items = out.items || {};
    const added = [], kept = [], updated = [], review = [], matched = [];
    // un mismo PNG registrado con otro id no se duplica
    const normPng = (p) => String(p || "").replace(/\?.*$/, "").replace(/^unsorted\//, "");
    const byPng = {};
    for (const k of Object.keys(out.items)) { const it = out.items[k]; if (it && it.png) byPng[normPng(it.png)] = k; }
    for (const r of results || []) {
      const existing = out.items[r.id];
      if (existing) {
        const hasManual = !!(existing.anchor && isFiniteNum(existing.anchor.x) && isFiniteNum(existing.anchor.y));
        if (!existing.auto && r.alignment) existing.auto = autoBlock(r, opts);
        if (hasManual) kept.push(r.id); else updated.push(r.id);
        continue;
      }
      const alias = r.png ? byPng[normPng(r.png)] : null;
      if (alias) {
        matched.push({ id: r.id, registryId: alias });
        if (r.alignment && !out.items[alias].auto) out.items[alias].auto = autoBlock(r, opts);
        continue;
      }
      if (r.status !== "ok") { review.push({ id: r.id, png: r.png, issues: r.issues.map((i) => i.code) }); continue; }
      out.items[r.id] = {
        slot: r.alignment.slot,
        name: r.name,
        png: r.png,
        size: [r.width, r.height],
        anchor: r.alignment.anchor,
        rot: r.alignment.rot,
        scale: r.alignment.scale,
        visualScale: r.alignment.visualScale,
        auto: autoBlock(r, opts),
      };
      added.push(r.id);
    }
    if (review.length && opts.includeReview) {
      out.review = (out.review || []).concat(review.map((x) => ({ id: x.id, png: x.png, issues: x.issues })));
    }
    return { attachments: out, added: added, kept: kept, updated: updated, matched: matched, review: review };
  }

  function autoBlock(r, opts) {
    return {
      version: AUTO_VERSION,
      status: r.status === "ok" ? "ok" : "review",
      slot: r.alignment ? r.alignment.slot : null,
      type: r.alignment ? r.alignment.type : null,
      anchor: r.alignment ? r.alignment.anchor : null,
      scale: r.alignment ? r.alignment.scale : null,
      rot: r.alignment ? r.alignment.rot : 0,
      visualScale: r.alignment ? r.alignment.visualScale : null,
      realMm: r.alignment ? r.alignment.realMm : null,
      confidence: r.alignment ? r.alignment.confidence : r.classification.confidence,
      method: r.alignment ? r.alignment.method : null,
      content: r.analysis && r.analysis.bbox ? { x: r.analysis.bbox.x, y: r.analysis.bbox.y, w: r.analysis.bbox.w, h: r.analysis.bbox.h } : null,
      issues: (r.issues || []).map((i) => i.code),
    };
  }

  // valores efectivos de un item: lo manual manda; si falta, se usa auto (si esta ok)
  function resolveItem(item) {
    if (!item) return null;
    const auto = item.auto && item.auto.status === "ok" ? item.auto : null;
    const hasManual = !!(item.anchor && isFiniteNum(item.anchor.x) && isFiniteNum(item.anchor.y));
    let source = "none";
    if (hasManual) {
      source = "manual";
      if (auto && (Math.abs(item.anchor.x - auto.anchor.x) > 0.51 || Math.abs(item.anchor.y - auto.anchor.y) > 0.51)) source = "manual-edited";
    } else if (auto) source = "auto";
    return {
      slot: item.slot || (auto && auto.slot) || null,
      anchor: hasManual ? { x: item.anchor.x, y: item.anchor.y } : (auto ? { x: auto.anchor.x, y: auto.anchor.y } : null),
      scale: isFiniteNum(item.scale) ? item.scale : (auto ? auto.scale : 1),
      rot: isFiniteNum(item.rot) ? item.rot : (auto ? auto.rot : 0),
      visualScale: isFiniteNum(item.visualScale) ? item.visualScale : (auto ? auto.visualScale : 1),
      content: auto && auto.content ? auto.content : null,
      source: source,
    };
  }

  return {
    VERSION: AUTO_VERSION,
    ALPHA_MIN: ALPHA_MIN,
    DEFAULT_PX_PER_MM: DEFAULT_PX_PER_MM,
    DEFAULT_MIN_CONF: DEFAULT_MIN_CONF,
    SLOT_RULES: SLOT_RULES,
    PRESETS: PRESETS,
    decodePng: decodePng,
    analyzeSprite: analyzeSprite,
    classifySprite: classifySprite,
    alignSprite: alignSprite,
    validateSprite: validateSprite,
    validateLayout: validateLayout,
    processBatch: processBatch,
    registerAttachments: registerAttachments,
    resolveItem: resolveItem,
    deriveId: deriveId,
    humanName: humanName,
  };
});
