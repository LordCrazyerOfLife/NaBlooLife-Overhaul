/* [mod] Wear your jewelry for NaBlooLife (local mod).
 *
 * Slots on the avatar: NECK (chains, necklaces, pendants), WRIST (watches, bracelets), HAND (one ring),
 * MOUTH (grillz) and EARS (earrings). Open a piece in Assets -> Jewelry -> pick it -> "Wear".
 * Each slot holds one piece; wearing another one replaces it.
 *
 * The avatar is only a head (250x250). When something is worn on the neck, wrist or hand the face is shrunk into a
 * bust: hair that reaches the bottom keeps falling behind the shoulders, then a neck, a tee and (for wrist/hand) a
 * raised hand are drawn. Necklaces go between the neck and the face, so the chin and long hair cover them like real
 * ones. Each necklace picture is measured once (where its strands end at the top, whether it is an open U, a closed
 * loop or a pendant on a thin chain) and placed so its ends sit on the sides of the neck.
 * Ears and mouth are found on the face itself: earlobes from the skin silhouette, the teeth from the smile's pixels
 * (grillz are clipped to them, so they stay inside the mouth).
 *
 * Hook: composeFace calls window.FL_DRESS_JEWELRY(canvas, info) for the player's own face
 * (info: stage, g, mood, skin, base, eyeY, hair = the hair-only canvas).
 * State: state.jewelEq = { neck, wrist, hand, mouth, ears } -> jewelry item ids (JSON only).
 */
(() => {
  "use strict";
  if (window.FL_JEWEL_WEAR) return;

  // ------------------------------------------------------------------ slots
  // rings: up to 5 (ring finger, middle, index, pinky, thumb); every ring is a slot key "hand".."hand5"
  const FINGERS = ["hand", "hand2", "hand3", "hand4", "hand5"];
  const SLOT_NAME = { neck: "neck", wrist: "wrist", hand: "hand", hand2: "hand", hand3: "hand", hand4: "hand", hand5: "hand", mouth: "mouth", ears: "ears" };
  const slotOf = (it) => {
    if (!it) return null;
    const noun = String(it.noun || "").toLowerCase();
    const name = String(it.name || "").toLowerCase();
    const img = String(it.img || "").toLowerCase();
    if (/grillz/.test(noun) || /grillz/.test(img) || /grillz/.test(name)) return "mouth";
    if (/earring/.test(noun) || /earring/.test(img)) return "ears";
    if (/watch/.test(noun) || /^watch/.test(img) || /bracelet|bangle|cuff/.test(noun) || /^bracelet/.test(img)) return "wrist";
    if (/necklace|chain|pendant|choker/.test(noun) || /^(pendant|choker|chains|cuban|encrusted)/.test(img)) return "neck";
    if (/^ring$/.test(noun) || /^(ring-|cocktail-ring)/.test(img) || /^anc-\d+-.*ring/.test(img)) return "hand";
    return null;
  };
  const eq = () => (state.jewelEq && typeof state.jewelEq === "object" ? state.jewelEq : (state.jewelEq = {}));
  const byId = (id) => (state.jewelry || []).find((x) => x && x.id === id);
  const equipped = () => {
    const out = {};
    for (const s of Object.keys(SLOT_NAME)) {
      const id = eq()[s];
      const it = id ? byId(id) : null;
      if (it) out[s] = it;
      else if (id) delete eq()[s]; // sold, gifted or thrown away
    }
    return out;
  };
  const worn = (it) => !!it && Object.values(equipped()).some((x) => x === it);
  const key = () => {
    const e = equipped();
    const parts = Object.entries(e).map(([s, it]) => `${s}:${it.id}`);
    return parts.length ? `|jw${parts.join(",")}` : "";
  };
  const refresh = () => {
    try {
      if (typeof renderAvatar === "function") renderAvatar();
    } catch {}
  };
  function toggle(it) {
    const slot = slotOf(it);
    if (!slot) return;
    if (!it.id) it.id = Math.random().toString(36).slice(2);
    const nm = String(it.name || "jewelry").toLowerCase();
    if (worn(it)) {
      for (const k of Object.keys(SLOT_NAME)) if (eq()[k] === it.id) delete eq()[k];
      if (typeof say === "function") say(`I took off my ${nm}.`);
    } else {
      if (slot === "hand") {
        const cur = equipped();
        eq()[FINGERS.find((k) => !cur[k]) || "hand5"] = it.id; // first free finger, else swap the thumb ring
      } else eq()[slot] = it.id;
      if (typeof say === "function") say(`I put on my ${nm}.`);
    }
    refresh();
  }

  // ------------------------------------------------------------------ small helpers
  const shade = (hex, f) => {
    const m = /^#([0-9a-f]{6})$/i.exec(hex || "");
    if (!m) return hex;
    const n = parseInt(m[1], 16);
    const r = Math.max(0, Math.min(255, Math.round(((n >> 16) & 255) * f)));
    const g = Math.max(0, Math.min(255, Math.round(((n >> 8) & 255) * f)));
    const b = Math.max(0, Math.min(255, Math.round((n & 255) * f)));
    return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
  };
  const canvas = (w, h) => {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    return cv;
  };
  const imgCache = {};
  const loadImg = (src) =>
    (imgCache[src] ||= new Promise((res) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => res(null);
      i.src = src;
    }));
  const METAL = { gold: "#e8b84a", rose: "#e7a08d", silver: "#d4d9df", platinum: "#e3e6ea", titanium: "#a9b0b8", steel: "#c4cad1", black: "#3b3d44" };
  const metalCol = (m) => {
    const s = String(m || "").toLowerCase();
    if (/rose/.test(s)) return METAL.rose;
    if (/black/.test(s)) return METAL.black;
    if (/white gold|platinum/.test(s)) return METAL.platinum;
    if (/gold/.test(s)) return METAL.gold;
    if (/titanium/.test(s)) return METAL.titanium;
    if (/steel/.test(s)) return METAL.steel;
    return METAL.silver;
  };
  const GEM = {
    Diamond: "#f4fbff",
    Emerald: "#2ecc71",
    Ruby: "#d4141c",
    Sapphire: "#2d5fd6",
    Aquamarine: "#58c8d8",
    Pearl: "#fff7ea",
    Amethyst: "#8e44ad",
    Topaz: "#f5b041",
    "Pink Diamond": "#f59ac0",
    "Purple Diamond": "#9b59d0",
    "Black Diamond": "#2c2e35",
    "Yellow Diamond": "#ffd84a",
    "Paraiba Tourmaline": "#2fd6c8",
  };
  const gemCol = (g) => (g ? GEM[g] || GEM[String(g).split(" ").pop()] || null : null);
  const rr = (c, x, y, w, h, r) => {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  };
  const TEE = "#34405a";

  // ------------------------------------------------------------------ anchors from the face's own skin silhouette
  const anchorCache = new WeakMap();
  function anchors(base, eyeY) {
    if (base && anchorCache.has(base)) return anchorCache.get(base);
    const ey = Number.isFinite(eyeY) ? eyeY : 138;
    const c = canvas(250, 250).getContext("2d");
    let d = null;
    try {
      c.drawImage(base, 0, 0, 250, 250);
      d = c.getImageData(0, 0, 250, 250).data;
    } catch {}
    const solid = (x, y) => (d ? d[(Math.max(0, Math.min(249, y)) * 250 + Math.max(0, Math.min(249, x))) * 4 + 3] > 40 : x > 20 && x < 230);
    const left = (y) => {
      let l = 0;
      while (l < 249 && !solid(l, y)) l++;
      return l;
    };
    const right = (y) => {
      let r = 249;
      while (r > 0 && !solid(r, y)) r--;
      return r;
    };
    let chin = 245;
    for (let y = 249; y > 120; y--) {
      let hit = false;
      for (let x = 100; x < 150; x += 2) if (solid(x, y)) hit = true;
      if (hit) {
        chin = y;
        break;
      }
    }
    // face width above the ears (no ears) and jaw width
    const fl = left(ey - 34), fr = right(ey - 34);
    const jy = Math.round(chin - 0.42 * (chin - ey));
    const jl = left(jy), jr = right(jy);
    // earlobes: the ear is the widest part around the eyes; the lobe is where the silhouette pulls back in under it
    const lobe = (edge, dir) => {
      let best = dir < 0 ? 250 : -1, by = ey;
      for (let y = ey - 25; y < ey + 25; y++) {
        const v = edge(y);
        if (dir < 0 ? v < best : v > best) (best = v), (by = y);
      }
      let ly = Math.round(ey + 30);
      for (let y = by; y < chin - 20; y++)
        if (Math.abs(edge(y) - best) > 7) {
          ly = y;
          break;
        }
      const py = ly - 1;
      return [edge(py) - dir * 5, py];
    };
    const a = {
      eyeY: ey,
      chin,
      cx: (fl + fr) / 2,
      width: fr - fl,
      jawW: jr - jl,
      lobeL: lobe(left, -1),
      lobeR: lobe(right, 1),
      mouthY: ey + 0.59 * (chin - ey),
    };
    if (base) anchorCache.set(base, a);
    return a;
  }

  // ------------------------------------------------------------------ necklace pictures: measured once
  // kind: "u" (open at the top: cuban, statement, most pendants on a chain), "collar" (one band: chokers, bib collars),
  // "drop" (a pendant on a thin chain that meets at the top, like a shop photo). top = the strands' outer span at the top.
  const shapeCache = {};
  function shapeOf(img, src) {
    if (shapeCache[src]) return shapeCache[src];
    const W = img.width, H = img.height;
    let out = { cv: img, sx: 0, sy: 0, w: W, h: H, kind: "u", topL: 0, topR: W };
    try {
      const cv = canvas(W, H);
      const x = cv.getContext("2d");
      x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, W, H).data;
      const on = (i, j) => d[(j * W + i) * 4 + 3] > 70;
      let x0 = W, x1 = -1, y0 = H, y1 = -1;
      const rowN = new Array(H).fill(0);
      for (let j = 0; j < H; j++)
        for (let i = 0; i < W; i++)
          if (on(i, j)) {
            rowN[j]++;
            if (i < x0) x0 = i;
            if (i > x1) x1 = i;
            if (j < y0) y0 = j;
            if (j > y1) y1 = j;
          }
      if (x1 < 0) return (shapeCache[src] = out);
      const w = x1 - x0 + 1, h = y1 - y0 + 1;
      const span = (ya, yb) => {
        let l = W, r = -1;
        for (let j = ya; j <= yb; j++)
          for (let i = x0; i <= x1; i++)
            if (on(i, j)) {
              if (i < l) l = i;
              if (i > r) r = i;
            }
        return [l, r];
      };
      const cl = Math.round(x0 + 0.44 * w), cr = Math.round(x0 + 0.56 * w);
      const centre = (j) => {
        for (let i = cl; i <= cr; i++) if (on(i, j)) return true;
        return false;
      };
      const topRows = Math.max(2, Math.round(0.08 * h));
      const [tl, tr] = span(y0, y0 + topRows);
      const spread = (tr - tl + 1) / w;
      let centreTop = false;
      for (let j = y0; j <= y0 + Math.round(0.1 * h); j++) if (centre(j)) centreTop = true;
      // runs of the centre column: a closed loop is strand, hole, strand
      const runs = [];
      let inRun = false;
      for (let j = y0; j <= y1; j++) {
        const v = centre(j);
        if (v && !inRun) runs.push([j, j]);
        if (v) runs[runs.length - 1][1] = j;
        inRun = v;
      }
      const gapAfterFirst = runs.length > 1 ? runs[1][0] - runs[0][1] : 0;
      // longest opaque run of each row: chains are thin runs, a pendant body is a long one
      const runOf = (j) => {
        let best = 0, n = 0;
        for (let i = x0; i <= x1; i++) (n = on(i, j) ? n + 1 : 0), n > best && (best = n);
        return best;
      };
      const rowRun = [];
      for (let j = y0; j <= y1; j++) rowRun.push(runOf(j));
      const maxRun = Math.max(...rowRun);
      let bodyAt = 0;
      while (bodyAt < h && rowRun[bodyAt] < 0.35 * maxRun) bodyAt++;
      const chainRuns = rowRun.slice(0, bodyAt).filter(Boolean);
      const thinChain = bodyAt > 0.15 * h && chainRuns.length && Math.max(...chainRuns) < 0.3 * maxRun;
      let kind = "u", cut = y0, chain = null;
      const name = String(src);
      if (/falcon/.test(name)) kind = "collar";
      else if (/pendant-(white|yellow)|pendant\d/.test(name)) kind = "hang"; // a little loop of chain on top: hang it as it is
      else if (centreTop) {
        if (runs.length > 1 && gapAfterFirst > 0.12 * h && spread > 0.42) cut = runs[0][1] + 1; // closed loop: its top strand goes behind the neck
        else if (spread > 0.6 && h / w < 0.9) kind = "collar";
        else kind = "hang";
      } else if (h / w > 0.95 && thinChain) {
        // a pendant on a long thin V of chain: keep the pendant, the chain is drawn around the neck in its colour
        kind = "drop";
        cut = Math.max(y0, y0 + bodyAt - Math.round(0.05 * h));
        let r = 0, g = 0, b = 0, n = 0;
        for (let j = y0; j < y0 + bodyAt; j++)
          for (let i = x0; i <= x1; i++) {
            const k = (j * W + i) * 4;
            if (d[k + 3] > 200) (r += d[k]), (g += d[k + 1]), (b += d[k + 2]), n++;
          }
        const hex = (v) => Math.round(v / n).toString(16).padStart(2, "0");
        chain = { col: n ? `#${hex(r)}${hex(g)}${hex(b)}` : null, thick: chainRuns.slice().sort((a, b) => a - b)[chainRuns.length >> 1] / 2 };
      }
      const yy = cut;
      const [l2, r2] = span(yy, Math.min(y1, yy + topRows));
      let bx0 = W, bx1 = -1;
      for (let j = yy; j <= y1; j++)
        for (let i = x0; i <= x1; i++)
          if (on(i, j)) {
            if (i < bx0) bx0 = i;
            if (i > bx1) bx1 = i;
          }
      out = { cv: img, sx: bx0, sy: yy, w: bx1 - bx0 + 1, h: y1 - yy + 1, kind, chain, topL: l2 - bx0, topR: r2 - bx0 + 1, body: Math.max(0, y0 + bodyAt - yy) };
    } catch {}
    return (shapeCache[src] = out);
  }

  // ------------------------------------------------------------------ bust: hair behind, tee, neck
  function bustGeo(A, tf, g, stage) {
    const sc = tf.sc;
    const cx = tf.ox + A.cx * sc;
    const chinY = tf.oy + A.chin * sc;
    const ratio = (g === "f" ? 0.4 : 0.46) - (stage <= 1 ? 0.04 : 0);
    const nh = Math.max(16, (A.width * sc * ratio) / 2); // half the neck
    const base = Math.min(236, chinY + 13); // where the neck meets the shoulders
    return { cx, chinY, nh, base, sc };
  }

  // long hair would end in a straight cut at the bottom of the shrunk face: keep it falling (behind the shoulders)
  function drawHairBack(c, hair, tf) {
    if (!hair) return;
    const top = tf.oy + 250 * tf.sc;
    if (top >= 249) return;
    const cv = canvas(250, 250);
    const x = cv.getContext("2d");
    x.drawImage(hair, 0, 244, 250, 6, tf.ox, top - 1, 250 * tf.sc, 252 - top);
    x.globalCompositeOperation = "source-atop";
    const gr = x.createLinearGradient(0, top, 0, 250);
    gr.addColorStop(0, "rgba(0,0,0,.08)");
    gr.addColorStop(1, "rgba(0,0,0,.3)");
    x.fillStyle = gr;
    x.fillRect(0, top, 250, 250 - top);
    c.drawImage(cv, 0, 0);
  }

  function drawTorso(c, B, skin) {
    const { cx, nh, base, chinY } = B;
    const sk = skin || "#e0ac82";
    // neck (its top hides under the chin)
    const ng = c.createLinearGradient(cx - nh, 0, cx + nh, 0);
    ng.addColorStop(0, shade(sk, 0.8));
    ng.addColorStop(0.5, shade(sk, 0.93));
    ng.addColorStop(1, shade(sk, 0.82));
    c.fillStyle = ng;
    c.beginPath();
    c.moveTo(cx - nh, chinY - 30);
    c.lineTo(cx + nh, chinY - 30);
    c.lineTo(cx + nh, base - 6);
    c.quadraticCurveTo(cx + nh + 2, base + 2, cx + nh * 1.9, base + 8);
    c.lineTo(cx - nh * 1.9, base + 8);
    c.quadraticCurveTo(cx - nh - 2, base + 2, cx - nh, base - 6);
    c.closePath();
    c.fill();
    // shadow the chin throws on the neck
    c.save();
    c.clip();
    const sh = c.createLinearGradient(0, chinY - 4, 0, chinY + 9);
    sh.addColorStop(0, "rgba(60,30,20,.38)");
    sh.addColorStop(1, "rgba(60,30,20,0)");
    c.fillStyle = sh;
    c.fillRect(cx - nh * 2, chinY - 30, nh * 4, 40);
    c.restore();
    // tee: shoulders sloping out from the neck, crew neckline
    const sy = base + 9; // shoulder line next to the neck
    const neckL = cx - nh * 1.12, neckR = cx + nh * 1.12;
    const dip = base + Math.max(8, nh * 0.42);
    const tee = () => {
      c.beginPath();
      c.moveTo(-2, 252);
      c.lineTo(-2, sy + 30);
      c.bezierCurveTo(10, sy + 10, cx - nh * 2.6, sy - 2, neckL, base - 1);
      c.quadraticCurveTo(cx, dip + 4, neckR, base - 1);
      c.bezierCurveTo(cx + nh * 2.6, sy - 2, 240, sy + 10, 252, sy + 30);
      c.lineTo(252, 252);
      c.closePath();
    };
    tee();
    const tg = c.createLinearGradient(0, base, 0, 250);
    tg.addColorStop(0, shade(TEE, 1.18));
    tg.addColorStop(1, shade(TEE, 0.85));
    c.fillStyle = tg;
    c.fill();
    c.strokeStyle = shade(TEE, 0.62);
    c.lineWidth = 1.4;
    c.stroke();
    // collar rib
    c.beginPath();
    c.moveTo(neckL, base - 1);
    c.quadraticCurveTo(cx, dip + 4, neckR, base - 1);
    c.strokeStyle = shade(TEE, 0.72);
    c.lineWidth = 3.2;
    c.stroke();
    c.strokeStyle = shade(TEE, 1.3);
    c.lineWidth = 1;
    c.stroke();
    // a hint of the chest/arm fold
    c.strokeStyle = "rgba(0,0,0,.18)";
    c.lineWidth = 1.2;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(cx + s * nh * 3.2, sy + 18);
      c.quadraticCurveTo(cx + s * nh * 3.0, sy + 34, cx + s * nh * 3.15, 250);
      c.stroke();
    }
  }

  // a chain drawn link by link along a path (pendants on a thin chain, the "Cuban Link Chain" icon item)
  function linkPath(c, pts, metal, thick) {
    const dark = shade(metal, 0.62), hi = shade(metal, 1.3);
    c.save();
    c.lineCap = "round";
    c.lineJoin = "round";
    c.shadowColor = "rgba(0,0,0,.35)";
    c.shadowBlur = 2;
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.strokeStyle = dark;
    c.lineWidth = thick + 1.4;
    c.stroke();
    c.shadowBlur = 0;
    c.strokeStyle = metal;
    c.lineWidth = thick;
    c.stroke();
    // links: short bright strokes across the chain, alternating tilt
    let acc = 0;
    const step = Math.max(2.2, thick * 0.9);
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
      const seg = Math.hypot(bx - ax, by - ay);
      if (!seg) continue;
      const ux = (bx - ax) / seg, uy = (by - ay) / seg;
      for (let t = acc; t < seg; t += step) {
        const k = Math.round((t + i * 31) / step) & 1;
        const px = ax + ux * t, py = ay + uy * t;
        const a = Math.atan2(uy, ux) + (k ? 0.7 : -0.7);
        c.beginPath();
        c.ellipse(px, py, step * 0.55, thick * 0.32, a, 0, Math.PI * 2);
        c.fillStyle = k ? hi : shade(metal, 0.85);
        c.fill();
      }
      acc = (acc + Math.ceil((seg - acc) / step) * step) - seg;
    }
    c.restore();
  }
  const curvePts = (x0, y0, qx, qy, x1, y1, n = 24) => {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * x0 + 2 * u * t * qx + t * t * x1, u * u * y0 + 2 * u * t * qy + t * t * y1]);
    }
    return out;
  };
  // a U around the neck: from one side of the neck down to the chest and back up
  const neckU = (B, depth, flare) => {
    const { cx, nh, base } = B;
    const y = base - 5;
    const a = curvePts(cx - nh * 0.98, y, cx - nh * flare, y + depth * 1.05, cx, y + depth);
    const b = curvePts(cx, y + depth, cx + nh * flare, y + depth * 1.05, cx + nh * 0.98, y);
    return a.concat(b.slice(1));
  };

  async function drawNecklace(c, it, B) {
    const src = `jewelry/${it.img}.png`;
    const img = await loadImg(src);
    const metal = metalCol(it.metal);
    const { cx, nh, base } = B;
    if (!img || /^chains$/.test(String(it.img || ""))) {
      linkPath(c, neckU(B, nh * 0.95, 1.25), metal, 4.2);
      return;
    }
    const S = shapeOf(img, src);
    const tag = `${it.noun || ""} ${it.img || ""} ${it.name || ""}`.toLowerCase();
    const put = (x, y, w, h) => {
      c.save();
      c.shadowColor = "rgba(0,0,0,.45)";
      c.shadowBlur = 3;
      c.shadowOffsetY = 1;
      c.drawImage(S.cv, S.sx, S.sy, S.w, S.h, x, y, w, h);
      c.restore();
    };
    if (S.kind === "drop" || S.kind === "hang") {
      // a chain around the neck (in the colour and weight of the picture's own chain), the pendant hangs from its V
      const depth = Math.max(11, nh * 0.5);
      const maxH = Math.max(18, Math.min(nh * 1.3, 250 - (base - 5 + depth) - 2));
      let ph = maxH, pw = (S.w / S.h) * ph;
      if (pw > nh * 1.5) (pw = nh * 1.5), (ph = (S.h / S.w) * pw);
      const thick = S.chain && S.chain.thick ? Math.max(1.8, Math.min(4.5, S.chain.thick * (pw / S.w) * 1.6)) : 2.1;
      linkPath(c, neckU(B, depth, 1.05), (S.chain && S.chain.col) || metal, thick);
      put(cx - pw / 2, base - 5 + depth - 2.5, pw, ph);
      return;
    }
    if (S.kind === "collar") {
      const choker = /choker/.test(tag);
      const w = nh * 2 * (choker ? 1.25 : 2.0);
      const h = (S.h / S.w) * w;
      put(cx - w / 2, choker ? base - h * 0.75 : base - 7, w, Math.min(h, 252 - (base - 7)));
      return;
    }
    // open U: the outer ends of its strands land just outside the sides of the neck
    const topSpan = Math.max(1, S.topR - S.topL);
    let s = (nh * 2 * 1.16) / topSpan;
    if (S.w * s > nh * 2 * 2.3) s = (nh * 2 * 2.3) / S.w; // very wide horseshoes / bibs
    if (S.h * s < nh * 0.7) s = (nh * 0.7) / S.h; // flat pieces still need to hang
    const w = S.w * s, h = S.h * s;
    const x = cx - (S.topL + topSpan / 2) * s;
    const top = base - 7, avail = 249 - top;
    if (h > avail + 6 && S.h / S.w > 1.05 && S.body > 0.15 * S.h && S.body < 0.85 * S.h) {
      // a big pendant on a long V: shorten the chain and shrink the pendant so the whole piece stays in the picture
      const hA = Math.min(S.body * s, avail * 0.42);
      const sb = Math.min(s, (avail - hA) / (S.h - S.body));
      const pcx = x + (S.w / 2) * s;
      c.save();
      c.shadowColor = "rgba(0,0,0,.45)";
      c.shadowBlur = 3;
      c.shadowOffsetY = 1;
      c.drawImage(S.cv, S.sx, S.sy + S.body, S.w, S.h - S.body, pcx - (S.w * sb) / 2, top + hA - 1, S.w * sb, (S.h - S.body) * sb);
      c.drawImage(S.cv, S.sx, S.sy, S.w, S.body, x, top, w, hA);
      c.restore();
      return;
    }
    put(x, top, w, h);
  }

  // ------------------------------------------------------------------ ears
  function drawEars(c, it, A, P, sc) {
    const metal = metalCol(it.metal);
    const gem = gemCol(it.gem);
    const name = `${it.name || ""} ${it.img || ""}`.toLowerCase();
    const hoop = /hoop|earrings-yellow$/.test(name) && !/drop/.test(name);
    const drop = !hoop && /chandelier|drop|dangle|pearl|earrings-white$/.test(name);
    const big = /chandelier/.test(name);
    const k = Math.max(0.8, sc);
    for (const [lx, ly, dir] of [[...A.lobeL, -1], [...A.lobeR, 1]]) {
      const [x, y] = P(lx, ly);
      c.save();
      c.shadowColor = "rgba(0,0,0,.35)";
      c.shadowBlur = 1.5;
      if (hoop) {
        const r = 7.2 * k;
        c.lineWidth = Math.max(1.8, 2.4 * k);
        c.strokeStyle = shade(metal, 0.7);
        c.beginPath();
        c.arc(x + dir * 1.2, y + r - 1, r, 0, Math.PI * 2);
        c.stroke();
        c.shadowBlur = 0;
        c.lineWidth = Math.max(1.1, 1.5 * k);
        c.strokeStyle = metal;
        c.stroke();
        c.strokeStyle = shade(metal, 1.35);
        c.lineWidth = 0.8;
        c.beginPath();
        c.arc(x + dir * 1.2, y + r - 1, r, Math.PI * (dir < 0 ? 0.6 : 0.1), Math.PI * (dir < 0 ? 0.9 : 0.4));
        c.stroke();
      } else {
        const r = 2.8 * k;
        c.fillStyle = shade(metal, 0.75);
        c.beginPath();
        c.arc(x, y, r + 0.9, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;
        c.fillStyle = gem || metal;
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fill();
        if (drop || big) {
          const len = (big ? 11 : 6) * k;
          c.strokeStyle = metal;
          c.lineWidth = Math.max(1, 1.1 * k);
          c.beginPath();
          c.moveTo(x, y + r);
          c.lineTo(x, y + r + len);
          c.stroke();
          const dy = y + r + len + 3.2 * k;
          if (big) {
            // chandelier: a small fan of stones
            c.fillStyle = shade(metal, 0.8);
            c.beginPath();
            c.moveTo(x - 4.5 * k, y + r + len * 0.45);
            c.lineTo(x + 4.5 * k, y + r + len * 0.45);
            c.lineTo(x, dy + 3 * k);
            c.closePath();
            c.fill();
            for (const dx of [-3.4, 0, 3.4]) {
              c.fillStyle = gem || "#f4fbff";
              c.beginPath();
              c.arc(x + dx * k, y + r + len * 0.45 + (dx ? 1.8 : 3.4) * k, 1.5 * k, 0, Math.PI * 2);
              c.fill();
            }
          }
          c.fillStyle = gem || (/pearl/.test(name) ? "#fff7ea" : metal);
          c.beginPath();
          c.ellipse(x, dy, 2.6 * k, 3.6 * k, 0, 0, Math.PI * 2);
          c.fill();
          c.strokeStyle = shade(metal, 0.7);
          c.lineWidth = 0.7;
          c.stroke();
        }
        c.fillStyle = "rgba(255,255,255,.85)";
        c.beginPath();
        c.arc(x - 0.8 * k, y - 0.8 * k, 0.8 * k, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }
  }

  // ------------------------------------------------------------------ mouth
  // The happy face shows its top teeth as a white crescent: find it, then paint the grillz only inside it.
  function teethOf(face, A) {
    try {
      const x0 = Math.max(0, Math.round(A.cx - 0.3 * A.width)), x1 = Math.min(249, Math.round(A.cx + 0.3 * A.width));
      const y0 = Math.round(A.eyeY + 22), y1 = Math.min(249, Math.round(A.chin - 6));
      const W = x1 - x0 + 1, H = y1 - y0 + 1;
      const d = face.getContext("2d").getImageData(x0, y0, W, H).data;
      const white = new Uint8Array(W * H);
      const rows = new Array(H).fill(0);
      for (let j = 0; j < H; j++)
        for (let i = 0; i < W; i++) {
          const k = (j * W + i) * 4;
          const r = d[k], g = d[k + 1], b = d[k + 2];
          if (d[k + 3] > 200 && r > 215 && g > 210 && b > 200 && Math.max(r, g, b) - Math.min(r, g, b) < 45) (white[j * W + i] = 1), rows[j]++;
        }
      // the block of rows with teeth closest to where the mouth should be
      const want = A.mouthY - y0;
      let best = null;
      for (let j = 0; j < H; j++) {
        if (rows[j] < 3) continue;
        let e = j;
        while (e + 1 < H && rows[e + 1] >= 2) e++;
        const mid = (j + e) / 2;
        if (e - j >= 2 && (!best || Math.abs(mid - want) < Math.abs(best.mid - want))) best = { a: j, b: e, mid };
        j = e;
      }
      if (!best) return null;
      let l = W, r = -1;
      for (let j = best.a; j <= best.b; j++)
        for (let i = 0; i < W; i++)
          if (white[j * W + i]) {
            if (i < l) l = i;
            if (i > r) r = i;
          }
      if (r - l < 8) return null;
      const mask = canvas(250, 250);
      const mx = mask.getContext("2d");
      const id = mx.createImageData(W, H);
      for (let j = best.a; j <= best.b; j++)
        for (let i = l; i <= r; i++)
          if (white[j * W + i]) id.data[(j * W + i) * 4 + 3] = 255;
      mx.putImageData(id, x0, y0);
      // grow it by a pixel so the edge of the teeth is covered too
      const grow = canvas(250, 250);
      const gx = grow.getContext("2d");
      for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) gx.drawImage(mask, dx, dy);
      return { mask: grow, x: x0 + l, y: y0 + best.a, w: r - l + 1, h: best.b - best.a + 1 };
    } catch {
      return null;
    }
  }

  async function drawGrillz(c, it, face, A, tf) {
    const T = teethOf(face, A);
    if (!T) return;
    const layer = canvas(250, 250);
    const x = layer.getContext("2d");
    const img = /^(grill\d+|tooth-\d+)/.test(String(it.img || "")) ? await loadImg(`jewelry/${it.img}.png`) : null;
    if (img && /^tooth-/.test(it.img)) {
      // one cap on one front tooth, the rest of the smile stays white
      const w = T.w * 0.17, h = (img.height / img.width) * w;
      x.drawImage(img, T.x + T.w * 0.56 - w / 2, T.y - 1, w, h);
    } else if (img) {
      // only the top row of the grill shows in the smile: stretch it a bit taller than the crescent
      const w = T.w * 1.06;
      const h = T.h * 2.3;
      x.drawImage(img, T.x + T.w / 2 - w / 2, T.y - 1, w, h);
    } else drawGrillzDrawn(x, it, T);
    x.globalCompositeOperation = "destination-in";
    x.drawImage(T.mask, 0, 0);
    c.drawImage(layer, tf.ox, tf.oy, 250 * tf.sc, 250 * tf.sc);
  }

  function drawGrillzDrawn(c, it, T) {
    const name = `${it.name || ""} ${it.img || ""} ${it.metal || ""}`.toLowerCase();
    const diamond = /diamond/.test(name);
    const tint = /black diamond/.test(name) ? "#3b3d44" : /ruby/.test(name) ? "#d6313b" : /emerald/.test(name) ? "#34c471" : /sapphire/.test(name) ? "#3a62d6" : null;
    const base = tint || (diamond ? "#e8f4ff" : /silver|steel|white|platinum/.test(name) ? "#d9dde3" : "#f0be3c");
    const edge = diamond ? "#7f9cc0" : shade(base, 0.62);
    const n = 6;
    const cap = T.w / n;
    for (let i = 0; i < n; i++) {
      const x = T.x + i * cap;
      c.fillStyle = base;
      rr(c, x + 0.3, T.y - 1, cap - 0.6, T.h + 3, 1.5);
      c.fill();
      c.strokeStyle = edge;
      c.lineWidth = 0.8;
      c.stroke();
      c.fillStyle = "rgba(255,255,255,.7)";
      c.fillRect(x + 1.2, T.y, Math.max(1, cap - 2.4), Math.max(1, T.h * 0.3));
    }
    if (diamond) {
      c.fillStyle = "#fff";
      for (const f of [0.2, 0.5, 0.8]) {
        const x = T.x + f * T.w, y = T.y + T.h * 0.5;
        c.beginPath();
        c.moveTo(x, y - 2);
        c.lineTo(x + 0.8, y);
        c.lineTo(x, y + 2);
        c.lineTo(x - 0.8, y);
        c.closePath();
        c.fill();
      }
    }
  }

  // ------------------------------------------------------------------ the raised hand: watch / bracelet on the wrist, ring on a finger
  async function drawHand(c, wristIt, rings, skin) {
    const sk = skin || "#e0ac82";
    const dark = shade(sk, 0.72);
    const X = 213, Y = 205, ang = -0.1;
    const ww = 23; // wrist width
    c.save();
    c.translate(X, Y);
    c.rotate(ang);
    c.shadowColor = "rgba(0,0,0,.35)";
    c.shadowBlur = 5;
    // forearm and sleeve
    const fg = c.createLinearGradient(-ww / 2, 0, ww / 2, 0);
    fg.addColorStop(0, shade(sk, 0.84));
    fg.addColorStop(0.45, shade(sk, 0.98));
    fg.addColorStop(1, shade(sk, 0.8));
    c.fillStyle = fg;
    c.beginPath();
    c.moveTo(-ww / 2, -2);
    c.lineTo(ww / 2, -2);
    c.lineTo(ww / 2 + 4, 60);
    c.lineTo(-ww / 2 - 4, 60);
    c.closePath();
    c.fill();
    c.shadowBlur = 0;
    c.fillStyle = TEE;
    rr(c, -ww / 2 - 7, 30, ww + 14, 40, 6);
    c.fill();
    c.strokeStyle = shade(TEE, 1.3);
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(-ww / 2 - 6, 31.5);
    c.lineTo(ww / 2 + 6, 31.5);
    c.stroke();
    // back of the hand
    const hw = 27, hh = 19, top = -hh - 1;
    const hg = c.createLinearGradient(-hw / 2, 0, hw / 2, 0);
    hg.addColorStop(0, shade(sk, 0.86));
    hg.addColorStop(0.5, sk);
    hg.addColorStop(1, shade(sk, 0.84));
    // fingers (index .. pinky from the face side), thumb on the face side
    const fw = 5.8, FL = [21, 24, 22.5, 18];
    const FA = [-0.16, -0.05, 0.06, 0.17]; // fingers fan out a little
    const fx = (i) => -hw / 2 + 1 + i * ((hw - 2) / 4) + (hw - 2) / 8;
    const fingerAt = (i) => {
      c.translate(fx(i), top + 4);
      c.rotate(FA[i]);
    };
    for (let i = 0; i < 4; i++) {
      c.save();
      fingerAt(i);
      rr(c, -fw / 2, -FL[i], fw, FL[i] + 4, fw / 2);
      c.fillStyle = shade(sk, 0.97 - Math.abs(i - 1.5) * 0.04);
      c.fill();
      c.strokeStyle = shade(sk, 0.6);
      c.lineWidth = 1;
      c.stroke();
      c.fillStyle = "rgba(255,240,235,.3)"; // nail
      rr(c, -fw / 2 + 1.2, -FL[i] + 1, fw - 2.4, 4, 2);
      c.fill();
      c.restore();
    }
    c.fillStyle = hg;
    rr(c, -hw / 2, top, hw, hh + 4, 7);
    c.fill();
    c.strokeStyle = dark;
    c.lineWidth = 0.8;
    c.stroke();
    // knuckle creases
    c.strokeStyle = "rgba(0,0,0,.16)";
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.moveTo(fx(i) - 1.8, top + 3.5);
      c.lineTo(fx(i) + 1.8, top + 3.5);
      c.stroke();
    }
    // thumb
    c.save();
    c.translate(-hw / 2 + 2, top + hh - 3);
    c.rotate(-0.55);
    c.fillStyle = shade(sk, 0.9);
    rr(c, -3.8, -17, 7.6, 19, 3.8);
    c.fill();
    c.strokeStyle = dark;
    c.stroke();
    c.restore();
    // rings: ring finger, middle, index, pinky, thumb
    const FING = { hand: 2, hand2: 1, hand3: 0, hand4: 3, hand5: -1 };
    for (const [slotK, ringIt] of Object.entries(rings || {})) {
      if (!ringIt) continue;
      const metal = metalCol(ringIt.metal);
      const gem = gemCol(ringIt.gem) || (/cocktail/.test(ringIt.img || "") ? "#e25a8a" : null);
      c.save();
      const fi = FING[slotK];
      if (fi >= 0) fingerAt(fi);
      else {
        c.translate(-hw / 2 + 2, top + hh - 3);
        c.rotate(-0.55);
      }
      const rx = 0, ry = fi >= 0 ? -5 : -9;
      c.fillStyle = shade(metal, 0.7);
      rr(c, rx - fw / 2 - 0.8, ry - 1.8, fw + 1.6, 4.4, 2);
      c.fill();
      c.fillStyle = metal;
      rr(c, rx - fw / 2 - 0.8, ry - 1.8, fw + 1.6, 2.8, 1.4);
      c.fill();
      if (gem) {
        c.fillStyle = shade(metal, 0.8);
        c.beginPath();
        c.arc(rx, ry - 0.5, 3.9, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = gem;
        c.beginPath();
        c.arc(rx, ry - 0.5, 3, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "rgba(255,255,255,.9)";
        c.beginPath();
        c.arc(rx - 0.8, ry - 1.3, 0.8, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }
    // the wrist piece
    if (wristIt) {
      const src = `jewelry/${wristIt.img}.png`;
      const img = await loadImg(src);
      const isWatch = /watch/.test(`${wristIt.noun || ""} ${wristIt.img || ""}`.toLowerCase());
      const wy = 7;
      if (img && isWatch) {
        // watch pictures stand upright (strap top and bottom): turn them so the strap wraps across the wrist
        const S = shapeOf(img, src);
        const dial = ww * 0.92; // the case is about as wide as the picture
        const s = dial / S.w;
        c.save();
        c.beginPath();
        c.rect(-ww / 2 - 1.5, wy - dial, ww + 3, dial * 2);
        c.clip();
        c.translate(0, wy);
        c.rotate(Math.PI / 2);
        c.shadowColor = "rgba(0,0,0,.4)";
        c.shadowBlur = 2;
        c.drawImage(S.cv, S.sx, S.sy, S.w, S.h, (-S.w * s) / 2, (-S.h * s) / 2, S.w * s, S.h * s);
        c.restore();
      } else if (img) {
        // bracelets: the picture squashed into a band, the half behind the wrist hidden by the wrist itself
        const S = shapeOf(img, src);
        const bw = ww * 1.22, bh = Math.max(8, ww * 0.5);
        const band = canvas(250, 250);
        const bx = band.getContext("2d");
        bx.drawImage(S.cv, S.sx, S.sy, S.w, S.h, 125 - bw / 2, 125 - bh / 2, bw, bh);
        bx.globalCompositeOperation = "destination-out";
        bx.fillRect(125 - ww / 2 + 1, 0, ww - 2, 125 - bh * 0.05);
        c.save();
        c.shadowColor = "rgba(0,0,0,.4)";
        c.shadowBlur = 2;
        c.drawImage(band, -125, wy - 125);
        c.restore();
      }
    }
    c.restore();
  }

  // ------------------------------------------------------------------ put it all together
  async function dress(face, info) {
    const items = equipped();
    const rings = {};
    for (const k of FINGERS) if (items[k]) rings[k] = items[k];
    const anyRing = Object.keys(rings).length > 0;
    if (!items.neck && !items.wrist && !anyRing && !items.ears && !items.mouth) return face;
    const A = anchors(info.base, info.eyeY);
    const bust = !!(items.neck || items.wrist || anyRing);
    const sc = bust ? 0.76 : 1;
    const tf = { sc, ox: (250 - 250 * sc) / 2, oy: bust ? 0 : 0 };
    const P = (x, y) => [tf.ox + x * sc, tf.oy + y * sc];
    const out = canvas(250, 250);
    const c = out.getContext("2d");
    if (bust) {
      const B = bustGeo(A, tf, info.g, info.stage);
      drawHairBack(c, info.hair, tf);
      drawTorso(c, B, info.skin);
      if (items.neck) await drawNecklace(c, items.neck, B);
    }
    c.drawImage(face, tf.ox, tf.oy, 250 * sc, 250 * sc);
    if (items.mouth && (!info.mood || info.mood === "happy")) await drawGrillz(c, items.mouth, face, A, tf);
    if (items.ears) drawEars(c, items.ears, A, P, sc);
    if (items.wrist || anyRing) await drawHand(c, items.wrist, rings, info.skin);
    return out;
  }

  window.FL_DRESS_JEWELRY = (face, info) => dress(face, info || {}).catch((e) => (console.warn("[jewelry-wear]", e), face));
  window.FL_JEWEL_KEY = key;
  window.FL_JEWEL_WEAR = { slot: slotOf, worn, toggle, equipped, slots: SLOT_NAME };
})();
