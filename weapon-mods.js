/* weapon-mods.js — colocador/renderizador de accesorios de arma anclados por JSON.
 *
 * Sin offsets por arma: toda la geometría sale de weapon-anchors.json + attachments.json.
 * Fórmula: pos = anclaArma - anclaAccesorio * scale   (en píxeles del PNG del arma)
 *   scale = weapon.scale * (item.scale || 1) * visualScale(slot, categoría) * (item.visualScale || 1); item.anchor en píxeles del PNG del accesorio.
 *   visualScale(slot, categoría) = attachments.slots[slot].visualScale[weapon.category] (si no existe, "default"; si no hay mapa, 1).
 *   item.visualScale = attachments.items[id].visualScale (multiplicador visual del accesorio; si no existe, 1).
 *     Son multiplicadores SOLO visuales (ej.: sight01 1.6; sight02 y sight03 1.15). No cambian weapon.scale ni realMm.
 *   weapon.scale = densidad del sprite / densidad de referencia:
 *     (anchoPngArma / largoRealArmaMm) / 1.284
 *   (1.284 px/mm = glock01: 262 px / 204 mm; los PNG de accesorios se dibujan a esa densidad).
 *   Si el arma tiene "flip": true (PNG con el cañón a la izquierda), el accesorio se espeja
 *   horizontalmente alrededor de su ancla para apuntar en la misma dirección que el arma.
 *
 * Uso en navegador: window.FL_WEAPON_MODS
 * Uso en Node (tests): module.exports
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.FL_WEAPON_MODS = api;
})(typeof window !== "undefined" ? window : null, function () {
  "use strict";
  const SLOTS = ["optic", "grip", "stock", "mag", "backplate"];
  const PAD = 120; // margen alrededor del PNG del arma (culatas hacia la izquierda, cargadores hacia abajo)

  // multiplicador visual por slot y categoría de arma (attachments.slots[slot].visualScale[weapon.category])
  function visualScale(attachments, slot, weapon) {
    const spec = attachments && attachments.slots && attachments.slots[slot];
    const map = spec && spec.visualScale;
    if (!map || typeof map !== "object") return 1;
    const cat = (weapon && weapon.category) || "default";
    const v = typeof map[cat] === "number" ? map[cat] : map.default;
    return typeof v === "number" && v > 0 ? v : 1;
  }

  // multiplicador visual del accesorio (attachments.items[id].visualScale)
  function itemVisualScale(item) {
    const v = item && item.visualScale;
    return typeof v === "number" && v > 0 ? v : 1;
  }

  // pos = anclaArma - anclaAccesorio * scale
  function place(weaponAnchor, item, weaponScale, categoryMul) {
    const mul = categoryMul == null ? 1 : categoryMul;
    const s = (weaponScale == null ? 1 : weaponScale) * ((item && item.scale) || 1) * mul * itemVisualScale(item);
    const a = (item && item.anchor) || { x: 0, y: 0 };
    return {
      x: (weaponAnchor.x || 0) - a.x * s,
      y: (weaponAnchor.y || 0) - a.y * s,
      scale: s,
      rot: (weaponAnchor.rot || 0) + ((item && item.rot) || 0),
    };
  }

  function isBlocked(weapon, slot) {
    return !!(weapon && Array.isArray(weapon.baked) && weapon.baked.indexOf(slot) >= 0);
  }

  // slots ordenados de menor a mayor z (orden de capa)
  function drawOrder(attachments) {
    const slots = (attachments && attachments.slots) || {};
    return SLOTS.slice().sort(function (a, b) {
      const za = (slots[a] && typeof slots[a].z === "number") ? slots[a].z : 0;
      const zb = (slots[b] && typeof slots[b].z === "number") ? slots[b].z : 0;
      return za - zb;
    });
  }

  /* Dibuja arma + accesorios sobre ctx (contexto 2D ya creado).
   * opts: { weaponId, weaponImg, anchors, attachments, images, equipped, pad, zoom, ignoreBaked, overlay }
   *   images: mapa rutaRelativa ("guns/mods/optic.png") -> Image/ImageBitmap cargado.
   *   equipped: { slot: itemId } (solo se dibuja lo que tenga ancla y no esté baked).
   *   overlay(ctx): callback opcional que dibuja en coordenadas del PNG del arma (marcadores, guías).
   */
  function drawComposite(ctx, opts) {
    const anchors = opts.anchors || {};
    const attachments = opts.attachments || {};
    const items = attachments.items || {};
    const images = opts.images || {};
    const equipped = opts.equipped || {};
    const pad = opts.pad == null ? PAD : opts.pad;
    const zoom = opts.zoom || 1;
    const weapon = anchors[opts.weaponId];
    if (!weapon) return false;
    const W = (weapon.size && weapon.size[0]) || (opts.weaponImg && opts.weaponImg.naturalWidth) || 0;
    const H = (weapon.size && weapon.size[1]) || (opts.weaponImg && opts.weaponImg.naturalHeight) || 0;
    const order = drawOrder(attachments);
    const scale = weapon.scale == null ? 1 : weapon.scale;

    ctx.save();
    ctx.setTransform(zoom, 0, 0, zoom, pad * zoom, pad * zoom);
    ctx.imageSmoothingEnabled = true;
    if ("imageSmoothingQuality" in ctx) ctx.imageSmoothingQuality = "high";

    function drawSlot(slot) {
      const wa = weapon[slot];
      const id = equipped[slot];
      if (!wa || !id) return;
      if (isBlocked(weapon, slot) && !opts.ignoreBaked) return;
      const item = items[id];
      if (!item || item.slot !== slot) return;
      const img = images[item.png];
      if (!img || !(img.naturalWidth || img.width)) return;
      const p = place(wa, item, scale, visualScale(attachments, slot, weapon));
      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      const a = item.anchor || { x: 0, y: 0 };
      ctx.save();
      ctx.translate(wa.x, wa.y);
      if (p.rot) ctx.rotate((p.rot * Math.PI) / 180);
      if (weapon.flip) ctx.scale(-1, 1);
      ctx.drawImage(img, -a.x * p.scale, -a.y * p.scale, iw * p.scale, ih * p.scale);
      ctx.restore();
    }

    order.filter(function (s) { const z = attachments.slots && attachments.slots[s] ? attachments.slots[s].z : 0; return z < 0; }).forEach(drawSlot);

    if (opts.weaponImg && (opts.weaponImg.naturalWidth || opts.weaponImg.width)) {
      ctx.drawImage(opts.weaponImg, 0, 0, W, H);
    }

    order.filter(function (s) { const z = attachments.slots && attachments.slots[s] ? attachments.slots[s].z : 0; return !(z < 0); }).forEach(drawSlot);

    if (typeof opts.overlay === "function") opts.overlay(ctx);

    ctx.restore();
    return true;
  }

  // confianza mínima entre las anclas no nulas del arma (null si no tiene ninguna)
  function minConfidence(weapon) {
    let min = null;
    SLOTS.forEach(function (s) {
      const a = weapon && weapon[s];
      if (a && typeof a.confidence === "number") min = min == null ? a.confidence : Math.min(min, a.confidence);
    });
    return min;
  }

  // cuántas anclas no nulas siguen sin aprobar
  function pendingCount(weapon) {
    let n = 0;
    SLOTS.forEach(function (s) {
      const a = weapon && weapon[s];
      if (a && !a.approved) n++;
    });
    return n;
  }

  // confianza mínima entre las anclas sin aprobar (para ordenar el trabajo pendiente)
  function pendingMinConfidence(weapon) {
    let min = null;
    SLOTS.forEach(function (s) {
      const a = weapon && weapon[s];
      if (a && !a.approved && typeof a.confidence === "number") min = min == null ? a.confidence : Math.min(min, a.confidence);
    });
    return min;
  }

  // armas ordenadas: primero las que tienen anclas sin aprobar de menor confianza
  function sortWeapons(anchors) {
    return Object.keys(anchors || {}).map(function (id) {
      const w = anchors[id];
      const mc = minConfidence(w);
      const pm = pendingMinConfidence(w);
      return { id: id, weapon: w, minConf: mc, pendingConf: pm == null ? mc : pm, pending: pendingCount(w) };
    }).sort(function (a, b) {
      const ap = a.pending ? 0 : 1, bp = b.pending ? 0 : 1;
      if (ap !== bp) return ap - bp;
      if (a.pendingConf !== b.pendingConf) return (a.pendingConf == null ? 9 : a.pendingConf) - (b.pendingConf == null ? 9 : b.pendingConf);
      return a.id.localeCompare(b.id);
    });
  }

  // slots del arma ordenados: los de menor confianza primero; null al final
  function sortSlots(weapon) {
    return SLOTS.slice().sort(function (a, b) {
      const A = weapon && weapon[a], B = weapon && weapon[b];
      const ca = A && typeof A.confidence === "number" ? A.confidence : 9;
      const cb = B && typeof B.confidence === "number" ? B.confidence : 9;
      if (!!A !== !!B) return A ? -1 : 1;
      if (ca !== cb) return ca - cb;
      return SLOTS.indexOf(a) - SLOTS.indexOf(b);
    });
  }

  /* Merge para "re-correr" anclas sin pisar las aprobadas.
   * current = lo que ya existe (con approved:true en lo aprobado), incoming = propuesta nueva.
   * Devuelve { merged, kept: ["glock01.optic", ...] }.
   */
  function mergeAnchors(current, incoming) {
    const out = {};
    const kept = [];
    const cur = current || {};
    const inc = incoming || {};
    Object.keys(cur).forEach(function (id) { out[id] = JSON.parse(JSON.stringify(cur[id])); });
    Object.keys(inc).forEach(function (id) {
      const src = inc[id];
      const dst = JSON.parse(JSON.stringify(cur[id] || {}));
      Object.keys(src).forEach(function (k) {
        if (SLOTS.indexOf(k) < 0) dst[k] = JSON.parse(JSON.stringify(src[k]));
      });
      SLOTS.forEach(function (slot) {
        const prev = cur[id] && cur[id][slot];
        if (prev && prev.approved === true) {
          dst[slot] = JSON.parse(JSON.stringify(prev));
          kept.push(id + "." + slot);
        } else if (Object.prototype.hasOwnProperty.call(src, slot)) {
          dst[slot] = src[slot] == null ? null : JSON.parse(JSON.stringify(src[slot]));
        } else if (src[slot] == null) {
          dst[slot] = null;
        } else {
          dst[slot] = null;
        }
      });
      out[id] = dst;
    });
    // asegurar que todas las armas tengan los 5 slots
    Object.keys(out).forEach(function (id) {
      SLOTS.forEach(function (s) { if (!(s in out[id])) out[id][s] = null; });
      if (!Array.isArray(out[id].baked)) out[id].baked = [];
    });
    return { merged: out, kept: kept };
  }

  // "guns/..." -> "unsorted/guns/..." si se sirve desde la raíz del repo
  function assetUrl(path, base) {
    if (!path) return path;
    if (/^(https?:|data:|blob:|\/)/.test(path)) return path;
    return (base == null ? "unsorted/" : base) + path;
  }

  return {
    SLOTS: SLOTS,
    PAD: PAD,
    place: place,
    visualScale: visualScale,
    itemVisualScale: itemVisualScale,
    isBlocked: isBlocked,
    drawOrder: drawOrder,
    drawComposite: drawComposite,
    minConfidence: minConfidence,
    pendingCount: pendingCount,
    sortWeapons: sortWeapons,
    sortSlots: sortSlots,
    mergeAnchors: mergeAnchors,
    assetUrl: assetUrl,
  };
});
