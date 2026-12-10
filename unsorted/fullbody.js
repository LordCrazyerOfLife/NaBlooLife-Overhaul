/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [mod] Cuerpo completo y armario (fullbody.js). Dibuja tu cuerpo entero con la cabeza de tu avatar (con todo lo que ya
 * llevas: pelo, accesorios, joyas) y la ropa de ropa/ y los tenis de tenis/ (los catalogos names.json).
 * Activities -> Accessories -> "Full Body & Wardrobe". Por ahora todo se puede probar sin comprar.
 * Estado: state.wardrobe = { top, bottom, shoes } (nombres de archivo, JSON puro).
 * API: FL_FULLBODY.draw(ctx, opts) (puro, sirve en Node), FL_FULLBODY.render(), FL_FULLBODY.open(). */
(() => {
  "use strict";
  if (window.FL_FULLBODY) return;

  // ------------------------------------------------------------------ layout (px en un lienzo de W x H)
  const W = 360,
    H = 720;
  const L = {
    cx: W / 2,
    head: 190, // lado de la cabeza dibujada (el avatar es cuadrado)
    headY: 6,
    chinFrac: 248 / 250, // la barbilla del avatar esta casi abajo del lienzo
    shoulderY: 214,
    shoulderHalf: 62,
    waistY: 402,
    waistHalf: 60,
    armW: 30,
    handR: 19,
    hipY: 396,
    legW: 60,
    legGap: 36, // centro de cada pierna respecto al eje
    ankleY: 655,
  };

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function shade(hex, f) {
    const m = /^#([0-9a-f]{6})$/i.exec(hex || "");
    if (!m) return hex || "#e0ac82";
    const n = parseInt(m[1], 16);
    const c = (v) => clamp(Math.round(v * f), 0, 255);
    return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
  }
  function rr(c, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + rad, y);
    c.arcTo(x + w, y, x + w, y + h, rad);
    c.arcTo(x + w, y + h, x, y + h, rad);
    c.arcTo(x, y + h, x, y, rad);
    c.arcTo(x, y, x + w, y, rad);
    c.closePath();
  }
  // una extremidad: capsula inclinada de (x1,y1) a (x2,y2) con grosor w
  function limb(c, x1, y1, x2, y2, w, fill, stroke) {
    const dx = x2 - x1,
      dy = y2 - y1,
      len = Math.hypot(dx, dy) || 1,
      nx = (-dy / len) * (w / 2),
      ny = (dx / len) * (w / 2);
    c.beginPath();
    c.moveTo(x1 + nx, y1 + ny);
    c.lineTo(x2 + nx, y2 + ny);
    c.arc(x2, y2, w / 2, Math.atan2(ny, nx), Math.atan2(-ny, -nx), true);
    c.lineTo(x1 - nx, y1 - ny);
    c.arc(x1, y1, w / 2, Math.atan2(-ny, -nx), Math.atan2(ny, nx), true);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    c.strokeStyle = stroke;
    c.lineWidth = 2;
    c.stroke();
  }
  // una mano colgando: muñeca, palma, cuatro dedos separados y el pulgar hacia el cuerpo (sgn = -1 izquierda, 1 derecha)
  function hand(c, x, y, sgn, fill, stroke) {
    c.fillStyle = fill;
    c.strokeStyle = stroke;
    c.lineWidth = 1.6;
    const pill = (px, py, w, h, rot) => {
      c.save();
      c.translate(px, py);
      c.rotate(rot);
      rr(c, -w / 2, 0, w, h, w / 2);
      c.fill();
      c.stroke();
      c.restore();
    };
    // pulgar
    pill(x - sgn * 12, y + 2, 9, 22, -sgn * 0.45);
    // dedos (cuatro, el del lado del cuerpo un poco mas corto)
    const fx = [-8, -2.7, 2.7, 8];
    const fh = [26, 31, 29, 23];
    fx.forEach((dx, i) => pill(x + dx * 1, y + 12, 6.2, fh[i], 0));
    // palma por encima para tapar la raiz de los dedos
    c.beginPath();
    c.moveTo(x - 12, y - 8);
    c.quadraticCurveTo(x - 15, y + 12, x - 11, y + 22);
    c.lineTo(x + 11, y + 22);
    c.quadraticCurveTo(x + 15, y + 12, x + 12, y - 8);
    c.closePath();
    c.fill();
    c.stroke();
    // tapa la linea superior de la palma para que se funda con la muneca
    c.fillStyle = fill;
    c.fillRect(x - 11, y - 9, 22, 6);
  }
  // un tenis visto de frente (3/4): si hay arte de frente se usa, si no el de lado angostado y girado hacia afuera
  function shoe(c, img, front, cx, y, sgn) {
    c.save();
    c.translate(cx, y);
    if (front) {
      if (sgn < 0) c.scale(-1, 1);
      fit(c, front, 0, 0, 82, 70, "bottom");
    } else {
      c.rotate(sgn * 0.2);
      c.scale(sgn < 0 ? -0.62 : 0.62, 1);
      fit(c, img, 0, 0, 120, 66, "bottom");
    }
    c.restore();
  }
  // dibuja una imagen ajustada a un recuadro conservando proporcion (anclada arriba o abajo)
  function fit(c, img, cx, y, maxW, maxH, anchor) {
    if (!img) return null;
    const iw = img.width || img.naturalWidth,
      ih = img.height || img.naturalHeight;
    if (!iw || !ih) return null;
    const s = Math.min(maxW / iw, maxH / ih);
    const w = iw * s,
      h = ih * s;
    const yy = anchor === "bottom" ? y - h : y;
    c.drawImage(img, cx - w / 2, yy, w, h);
    return { x: cx - w / 2, y: yy, w, h };
  }

  function skinFromHead(head, fallback) {
    try {
      const cv = typeof document !== "undefined" && document.createElement ? document.createElement("canvas") : null;
      if (!cv || !cv.getContext) return fallback;
      cv.width = cv.height = 8;
      const x = cv.getContext("2d");
      const sz = head.width || 250;
      x.drawImage(head, sz * 0.5 - 4, sz * 0.84 - 4, 8, 8, 0, 0, 8, 8);
      const d = x.getImageData(0, 0, 8, 8).data;
      let r = 0, gg = 0, b = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; }
      if (n < 20) return fallback;
      const h = (v) => ("0" + Math.round(v / n).toString(16)).slice(-2);
      return `#${h(r)}${h(gg)}${h(b)}`;
    } catch {
      return fallback;
    }
  }

  /** Dibuja el cuerpo completo. o = { head: canvas/imagen cuadrada, skin, images: {top,bottom,shoes}, base: bool } */
  function draw(c, o) {
    o = o || {};
    const skin = (o.head && o.sampleSkin !== false && skinFromHead(o.head, o.skin)) || o.skin || "#e0ac82";
    const sk = skin,
      line = shade(skin, 0.62),
      cx = L.cx;
    c.clearRect(0, 0, W, H);
    const g = (y0, y1) => {
      const gr = c.createLinearGradient(0, y0, 0, y1);
      gr.addColorStop(0, shade(sk, 0.96));
      gr.addColorStop(1, shade(sk, 0.82));
      return gr;
    };
    // sombra en el piso
    c.fillStyle = "rgba(0,0,0,0.13)";
    c.beginPath();
    c.ellipse(cx, L.ankleY + 40, 118, 13, 0, 0, Math.PI * 2);
    c.fill();

    // piernas
    for (const sgn of [-1, 1]) {
      limb(c, cx + sgn * L.legGap, L.hipY, cx + sgn * (L.legGap + 4), L.ankleY, L.legW, g(L.hipY, L.ankleY), line);
    }
    // pies descalzos (si no hay tenis)
    if (!o.images || !o.images.shoes) {
      c.fillStyle = shade(sk, 0.9);
      c.strokeStyle = line;
      c.lineWidth = 2;
      for (const sgn of [-1, 1]) {
        c.beginPath();
        c.ellipse(cx + sgn * (L.legGap + 14), L.ankleY + 14, 34, 15, 0, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      }
    }
    // torso
    const sy = L.shoulderY,
      wy = L.waistY;
    c.beginPath();
    c.moveTo(cx - L.shoulderHalf, sy + 6);
    c.quadraticCurveTo(cx - L.shoulderHalf - 4, sy - 6, cx - 34, sy - 8);
    c.lineTo(cx + 34, sy - 8);
    c.quadraticCurveTo(cx + L.shoulderHalf + 4, sy - 6, cx + L.shoulderHalf, sy + 6);
    c.lineTo(cx + L.waistHalf, wy);
    c.lineTo(cx - L.waistHalf, wy);
    c.closePath();
    c.fillStyle = g(sy, wy);
    c.fill();
    c.strokeStyle = line;
    c.lineWidth = 2;
    c.stroke();
    // brazos (empiezan bajo la manga) y manos
    for (const sgn of [-1, 1]) {
      const ax = cx + sgn * (L.shoulderHalf + 10),
        bx = cx + sgn * (L.shoulderHalf + 18);
      limb(c, ax - 2, sy + 52, bx, wy - 22, L.armW, g(sy, wy), line);
      hand(c, bx + sgn * 1, wy - 18, sgn, shade(sk, 0.93), line);
    }
    // cuello
    c.fillStyle = g(L.headY + 150, sy);
    rr(c, cx - 22, L.headY + L.head * L.chinFrac - 16, 44, 40, 10);
    c.fill();
    c.strokeStyle = line;
    c.stroke();

    const im = o.images || {};
    // ropa de abajo
    if (im.bottom) {
      const w = im.bottom.width || im.bottom.naturalWidth,
        h = im.bottom.height || im.bottom.naturalHeight;
      const shorts = w / h > 0.95;
      fit(c, im.bottom, cx, L.hipY - 12, shorts ? 170 : 164, shorts ? 150 : 262, "top");
    } else {
      // calzoncillo basico para no dejarlo desnudo
      c.fillStyle = "#3c4150";
      rr(c, cx - 78, L.hipY - 8, 156, 70, 18);
      c.fill();
      c.strokeStyle = shade("#3c4150", 0.6);
      c.stroke();
    }
    // ropa de arriba
    if (im.top) {
      fit(c, im.top, cx, sy - 22, 252, 250, "top");
    } else {
      c.fillStyle = "#e9e9ee";
      c.beginPath();
      c.moveTo(cx - L.shoulderHalf - 10, sy + 4);
      c.quadraticCurveTo(cx - 40, sy - 14, cx - 20, sy - 14);
      c.quadraticCurveTo(cx, sy + 10, cx + 20, sy - 14);
      c.quadraticCurveTo(cx + 40, sy - 14, cx + L.shoulderHalf + 10, sy + 4);
      c.lineTo(cx + L.shoulderHalf + 4, sy + 50);
      c.lineTo(cx + L.waistHalf + 10, wy + 28);
      c.lineTo(cx - L.waistHalf - 10, wy + 28);
      c.lineTo(cx - L.shoulderHalf - 4, sy + 50);
      c.closePath();
      c.fill();
      c.strokeStyle = "#b8b8c4";
      c.lineWidth = 2;
      c.stroke();
    }
    // tenis
    if (im.shoes) {
      for (const sgn of [-1, 1]) shoe(c, im.shoes, im.shoesFront, cx + sgn * (L.legGap + 16), L.ankleY + 36, sgn);
    }
    // cabeza (el avatar ya trae pelo, accesorios y joyas)
    if (o.head) {
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = "high";
      c.drawImage(o.head, cx - L.head / 2, L.headY, L.head, L.head);
    }
  }

  // ------------------------------------------------------------------ catalogos
  const cat = { loaded: false, top: [], bottom: [], shoes: [], head: [], face: [] };
  const TOP = /tee|t-shirt|shirt|jersey|hoodie|hooded|jacket|sweater|sweatshirt|tank|vest|coat|puffer|bomber|polo|crewneck|cardigan|top\b|blazer|windbreaker|fleece/i;
  const BOTTOM = /pants|jeans|shorts|joggers|trousers|skirt|cargo|sweatpants|leggings|denim/i;
  const kindOf = (label) => (BOTTOM.test(label) ? "bottom" : TOP.test(label) ? "top" : null);
  async function loadCatalog() {
    if (cat.loaded) return cat;
    const get = async (u) => {
      try {
        const r = await fetch(u);
        return r.ok ? await r.json() : [];
      } catch {
        return [];
      }
    };
    const [ropa, tenis] = await Promise.all([get("ropa/names.json"), get("tenis/names.json")]);
    for (const it of ropa) {
      const k = kindOf(it.label);
      if (k) cat[k].push({ file: `ropa/${it.file}`, label: it.label });
    }
    for (const it of tenis) cat.shoes.push({ file: `tenis/${it.file}`, label: it.label });
    cat.loaded = true;
    return cat;
  }
  const imgCache = {};
  function loadImg(src) {
    if (!src) return Promise.resolve(null);
    if (imgCache[src]) return imgCache[src];
    return (imgCache[src] = new Promise((res) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => res(null);
      i.src = src;
    }));
  }

  // ------------------------------------------------------------------ pantalla
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  const W_ = () => (state.wardrobe ||= {});
  const dots = () => (typeof DOTS !== "undefined" ? DOTS : "");
  const row = (data, icon, t, s) =>
    `<div class="row" ${data}><img src="${icon}" alt="" style="object-fit:contain"><div class="t"><b>${t}</b><span>${s}</span></div>${dots()}</div>`;
  const openScreen = (title, back, html) => {
    sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
    sBack.onclick = back;
    sList.innerHTML = html;
    sList.scrollTop = 0;
    screen.classList.add("open");
  };
  const nameOf = (slot) => {
    const f = W_()[slot];
    const it = f && cat[slot].find((x) => x.file === f);
    return it ? esc(it.label) : "Nothing · tap to choose";
  };
  async function paint() {
    const cv = document.getElementById("flBodyCv");
    const ctx = cv && cv.getContext && cv.getContext("2d");
    if (!ctx) return;
    const w = W_();
    const [top, bottom, shoes, shoesFront] = await Promise.all([loadImg(w.top), loadImg(w.bottom), loadImg(w.shoes), loadImg(w.shoes && w.shoes.replace("tenis/", "tenis-front/"))]);
    const head = document.querySelector(".phone > .profile canvas.avatar") || document.querySelector("canvas.avatar");
    const skin = (state.look && state.look.skin) || "#e0ac82";
    draw(ctx, { head: head && head.width ? head : null, skin, images: { top, bottom, shoes, shoesFront } });
  }
  async function open() {
    await loadCatalog();
    const h =
      `<div style="display:flex;justify-content:center;padding:10px 12px 2px"><canvas id="flBodyCv" width="${W}" height="${H}" style="width:min(70vw,300px);height:auto;border-radius:22px;border:2px solid rgba(39,128,168,.35);background:linear-gradient(#eaf6fb,#cfe7f3)"></canvas></div>` +
      `<div class="sec">Wardrobe (try anything on)</div>` +
      row('data-wd="top"', "emoji/1f455.png", "Top", nameOf("top")) +
      row('data-wd="bottom"', "emoji/1f455.png", "Bottom", nameOf("bottom")) +
      row('data-wd="shoes"', "emoji/1f45f.png", "Shoes", nameOf("shoes")) +
      row('data-wd="clear"', "emoji/1f9fa.png", "Take everything off", "Back to the basics");
    openScreen("FULL BODY", () => (typeof openAccessories === "function" ? openAccessories() : screen.classList.remove("open")), h);
    paint();
    sList.querySelectorAll("[data-wd]").forEach((el) => {
      el.onclick = () => {
        const k = el.dataset.wd;
        if (k === "clear") {
          state.wardrobe = {};
          return open();
        }
        pickScreen(k);
      };
    });
  }
  function pickScreen(slot) {
    const items = cat[slot];
    const title = { top: "TOPS", bottom: "BOTTOMS", shoes: "SHOES" }[slot];
    const h =
      `<div class="sec">${items.length} to try</div>` +
      row('data-pk="none"', "emoji/1f6ab.png", "Nothing", "Take it off") +
      items.map((it, i) => row(`data-pk="${i}"`, it.file, esc(it.label), "Tap to wear")).join("");
    openScreen(title, open, h);
    sList.querySelectorAll("[data-pk]").forEach((el) => {
      el.onclick = () => {
        const v = el.dataset.pk;
        if (v === "none") delete W_()[slot];
        else W_()[slot] = items[+v].file;
        open();
      };
    });
  }

  function boot() {
    if (typeof state === "undefined" || typeof openAccessories !== "function" || typeof sList === "undefined") return setTimeout(boot, 120);
    const orig = window.openAccessories;
    window.openAccessories = function () {
      const r = orig.apply(this, arguments);
      try {
        if (sTitle.textContent === "ACCESSORIES" && !(typeof isOldEra === "function" && isOldEra())) {
          sList.insertAdjacentHTML("afterbegin", row('data-fb="1"', "emoji/1f6b6.png", "Full Body &amp; Wardrobe", "See your whole body and try on clothes"));
          const el = sList.querySelector('[data-fb="1"]');
          el && (el.onclick = () => (typeof play === "function" && play("choice"), open()));
        }
      } catch (e) {
        console.warn("[fullbody] menu", e);
      }
      return r;
    };
  }

  window.FL_FULLBODY = { draw, open, layout: L, size: { W, H }, kindOf, loadCatalog };
  boot();
})();
