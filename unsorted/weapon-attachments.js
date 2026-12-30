/* [mod] Weapon Attachments renderer.
 * Coloca cada attachment sobre el arma haciendo coincidir los anclajes:
 *   x = weapon.anchors[kind].x - att.anchor.x * attW * scale
 *   y = weapon.anchors[kind].y - att.anchor.y * attH * scale
 * Compatibilidad: att.types debe intersectar weapon.accepts[kind].
 * API: window.FL_WEAPON_ATTACH = { compatible, layout, draw, defaults, DEFAULT_ATTACHMENTS, data }
 */
(() => {
  "use strict";
  if (window.FL_WEAPON_ATTACH) return;

  const DEFAULT_ATTACHMENTS = {
    ak: { mag: "ak-mag-30-steel" },
    ar: { mag: "ar-mag-30-metal", optic: "red-dot-mini" },
    glock: { mag: "glock-mag-std-black", optic: "glock-sight-low-profile" },
    pistols: { mag: "glock-mag-std-black" },
  };

  const imgCache = new Map();
  function loadImg(src) {
    if (imgCache.has(src)) return imgCache.get(src);
    const p = new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => rej(new Error("No se pudo cargar " + src));
      im.src = src;
    });
    imgCache.set(src, p);
    return p;
  }

  function dataObj(data) {
    return data || window.WEAPONS_DATA || null;
  }

  /** Lista de ids de attachments compatibles con el arma en ese anclaje. */
  function compatible(data, weaponId, kind) {
    const d = dataObj(data);
    if (!d || !d.weapons[weaponId]) return [];
    const w = d.weapons[weaponId];
    const accepts = (w.accepts && w.accepts[kind]) || [];
    if (!accepts.length) return [];
    const exclude = (w.exclude && w.exclude.length) ? w.exclude : null;
    const out = [];
    for (const [id, a] of Object.entries(d.attachments)) {
      if (a.kind !== kind) continue;
      if (exclude && exclude.includes(id)) continue; // p.ej. drums no permitidos
      if (a.types.some((t) => accepts.includes(t))) out.push(id);
    }
    return out;
  }

  /** Normaliza las elecciones a [{kind, id}] y descarta las incompatibles. */
  function resolve(data, weaponId, atts) {
    const d = dataObj(data);
    const w = d && d.weapons[weaponId];
    if (!w) return [];
    let map = {};
    if (Array.isArray(atts)) {
      for (const id of atts) {
        const a = d.attachments[id];
        if (a) map[a.kind] = id;
      }
    } else if (atts && typeof atts === "object") {
      map = Object.assign({}, atts);
    }
    const out = [];
    for (const [kind, id] of Object.entries(map)) {
      if (!id) continue;
      const a = d.attachments[id];
      if (!a || a.kind !== kind) continue;
      const accepts = (w.accepts && w.accepts[kind]) || [];
      if (!a.types.some((t) => accepts.includes(t))) continue; // solo compatibles
      if (w.exclude && w.exclude.includes(id)) continue; // excluidos para esta arma
      out.push({ kind, id, att: a });
    }
    return out;
  }

  /** Calcula la posicion final de cada attachment en coordenadas del lienzo final. */
  function layout(data, weaponId, atts) {
    const d = dataObj(data);
    const w = d && d.weapons[weaponId];
    if (!w) return null;
    const list = resolve(d, weaponId, atts);
    const items = [];
    let minX = 0, minY = 0, maxX = w.size[0], maxY = w.size[1];
    for (const { kind, id, att } of list) {
      const pl = w.placements && w.placements[id];
      let x, y, sc;
      let pw = null, ph = null;
      if (pl && typeof pl.x === "number" && typeof pl.y === "number") {
        // Cada cargador/mira tiene su propia posicion, tamano y escala.
        sc = pl.scale || att.scale;
        x = pl.x;
        y = pl.y;
        if (Array.isArray(pl.size) && pl.size.length === 2) {
          pw = Math.max(1, Math.round(pl.size[0]));
          ph = Math.max(1, Math.round(pl.size[1]));
        }
      } else {
        const ov = (w.attachOverrides && w.attachOverrides[id]) || {};
        sc = att.scale * (ov.scale || 1);
        const wa = w.anchors[kind];
        if (!wa) continue;
        const iw0 = Math.max(1, Math.round(att.size[0] * sc));
        const ih0 = Math.max(1, Math.round(att.size[1] * sc));
        x = wa[0] - (att.anchor[0] + (ov.ax || 0)) * iw0 + (ov.dx || 0);
        y = wa[1] - (att.anchor[1] + (ov.ay || 0)) * ih0 + (ov.dy || 0);
      }
      const iw = pw != null ? pw : Math.max(1, Math.round(att.size[0] * sc));
      const ih = ph != null ? ph : Math.max(1, Math.round(att.size[1] * sc));
      // Todos los cargadores van DETRAS del arma; las miras siguen DELANTE.
      const layer = kind === "mag" ? "back" : (att.layer || "front");
      items.push({ id, kind, att, x, y, w: iw, h: ih, layer, src: att.png });
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x + iw);
      maxY = Math.max(maxY, y + ih);
    }
    const pad = 4;
    const ox = -Math.floor(minX) + pad;
    const oy = -Math.floor(minY) + pad;
    const width = Math.ceil(maxX) - Math.floor(minX) + pad * 2;
    const height = Math.ceil(maxY) - Math.floor(minY) + pad * 2;
    for (const it of items) {
      it.x += ox;
      it.y += oy;
    }
    return {
      width,
      height,
      ox,
      oy,
      weapon: { id: weaponId, src: w.png, x: ox, y: oy, w: w.size[0], h: w.size[1] },
      items,
    };
  }

  /** Dibuja el arma armada en un canvas. opts.base = prefijo de ruta (ej. "unsorted/"). */
  async function draw(canvas, data, weaponId, atts, opts) {
    const d = dataObj(data);
    const o = opts || {};
    const L = layout(d, weaponId, atts);
    if (!L) return null;
    const base = o.base || "";
    const wimg = await loadImg(base + L.weapon.src);
    const imgs = await Promise.all(L.items.map((it) => loadImg(base + it.src)));
    const scale = o.pixelRatio || 1;
    canvas.width = Math.round(L.width * scale);
    canvas.height = Math.round(L.height * scale);
    const g = canvas.getContext("2d");
    g.clearRect(0, 0, canvas.width, canvas.height);
    if (o.bg) {
      g.fillStyle = o.bg;
      g.fillRect(0, 0, canvas.width, canvas.height);
    }
    g.imageSmoothingEnabled = true;
    const drawItem = (it, im) => g.drawImage(im, it.x * scale, it.y * scale, it.w * scale, it.h * scale);
    L.items.forEach((it, i) => { if (it.layer === "back") drawItem(it, imgs[i]); });
    g.drawImage(wimg, L.weapon.x * scale, L.weapon.y * scale, L.weapon.w * scale, L.weapon.h * scale);
    L.items.forEach((it, i) => { if (it.layer !== "back") drawItem(it, imgs[i]); });
    return L;
  }

  function defaults(weaponId, data) {
    const d = dataObj(data);
    const w = d && d.weapons[weaponId];
    if (!w) return {};
    const out = Object.assign({}, DEFAULT_ATTACHMENTS[w.family] || {});
    // Compatibilidad por arma: si el default de la familia no vale (p.ej. AR-10),
    // usar el primer attachment compatible de ese tipo.
    for (const kind of Object.keys(out)) {
      const comp = compatible(d, weaponId, kind);
      if (!comp.length) delete out[kind];
      else if (!comp.includes(out[kind])) out[kind] = comp[0];
    }
    return out;
  }

  window.FL_WEAPON_ATTACH = { compatible, resolve, layout, draw, loadImg, defaults, DEFAULT_ATTACHMENTS };
})();
