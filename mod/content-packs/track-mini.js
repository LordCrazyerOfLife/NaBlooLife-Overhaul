/* [mod] Track & Field minigames (track-mini.js). Loaded before track.js. Defines window.FL_TRACK_MINI.
 * Side-view canvas games, one per event, with big thumb buttons (pointer events, multitouch) and keys (arrows / Z X / space).
 * FL_TRACK_MINI.play(kind, { ovr, title, sub, hard, reps, ev }, cb(grade 0-100)); kind in sprint/mid/hurdle/jump/throw/multi.
 * opts.ev picks the event (100 ... MAR, DEC, HEP); without it the kind's default event is used. Returns null when interactive.
 * Without a DOM (Node tests) or with FL_TRACK_MINI.auto = true it returns sim(ovr) and calls cb synchronously.
 */
(() => {
  "use strict";
  if (window.FL_TRACK_MINI) return;
  const rnd = Math.random;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const PI = Math.PI, RAD = PI / 180;
  const NAMES = {
    sprint: ["Block start and drive", "React to the gun, then alternate LEFT and RIGHT to drive."],
    mid: ["Race pacing", "Hold PUSH to raise the pace, save energy, kick at the end."],
    hurdle: ["Hurdle rhythm", "Run with LEFT and RIGHT, tap JUMP just before each hurdle."],
    jump: ["Run-up and take-off", "Build speed, take off at the board, nail the flight."],
    throw: ["Wind-up and release", "Build power, hold THROW to aim, release at the right angle."],
    multi: ["Combined events", "Three events back to back."],
  };
  const sim = (o) => cl(Math.round(((Number(o) || 60) - 25) * 1.1 + (rnd() * 24 - 12)), 0, 100);
  const EV = {
    "100": { n: "100m", m: "sprint", len: 100, v: [8.4, 11.6], tc: 1 },
    "200": { n: "200m", m: "sprint", len: 200, v: [8.1, 11.3], tc: 1.6 },
    "400": { n: "400m", m: "sprint", len: 400, v: [7.2, 10.2], tc: 2.4, fat: 1 },
    "110H": { n: "110m Hurdles", m: "hurdle", len: 110, v: [7.2, 9.6], tc: 1, first: 13.72, gap: 9.14, nh: 10, ht: 1.0 },
    "400H": { n: "400m Hurdles", m: "hurdle", len: 400, v: [6.6, 9.0], tc: 2.2, first: 45, gap: 35, nh: 10, ht: 0.91, fat: 1 },
    "800": { n: "800m", m: "mid", len: 800, v: [6.0, 7.9] },
    "1500": { n: "1500m", m: "mid", len: 1500, v: [5.5, 7.3] },
    "1600": { n: "1600m", m: "mid", len: 1609, v: [5.4, 7.2] },
    "3200": { n: "3200m", m: "mid", len: 3200, v: [5.1, 6.7] },
    "5000": { n: "5000m", m: "mid", len: 5000, v: [4.9, 6.6] },
    "10000": { n: "10,000m", m: "mid", len: 10000, v: [4.7, 6.3] },
    "60": { n: "60m", m: "sprint", len: 60, v: [8.4, 11.6], tc: 1 },
    "60H": { n: "60m Hurdles", m: "hurdle", len: 60, v: [7.2, 9.6], tc: 1, first: 13, gap: 9.14, nh: 5, ht: 1.0 },
    "3000SC": { n: "3000m Steeplechase", m: "mid", len: 3000, v: [5.0, 6.6] },
    XC: { n: "Cross Country", m: "mid", len: 8000, v: [4.8, 6.4] },
    HM: { n: "Half Marathon", m: "mid", len: 21097, v: [4.3, 6.0], road: 1 },
    HAM: { n: "Hammer Throw", m: "throw", imp: "disc", rv: [18, 28] },
    MAR: { n: "Marathon", m: "mid", len: 42195, v: [4.1, 5.8], road: 1 },
    LJ: { n: "Long Jump", m: "lj", v: [7.6, 10.8] },
    TJ: { n: "Triple Jump", m: "tj", v: [7.4, 10.6] },
    HJ: { n: "High Jump", m: "hj", top: [1.5, 2.32] },
    PV: { n: "Pole Vault", m: "pv", v: [7.0, 9.8], top: [3.0, 5.9] },
    SP: { n: "Shot Put", m: "throw", imp: "shot", rv: [8.0, 14.2] },
    DT: { n: "Discus", m: "throw", imp: "disc", rv: [15, 25.5] },
    JT: { n: "Javelin", m: "throw", imp: "jav", rv: [17, 30.5] },
    DEC: { n: "Decathlon", m: "multi", seq: ["100", "LJ", "SP"] },
    HEP: { n: "Heptathlon", m: "multi", seq: ["110H", "HJ", "JT"] },
  };
  const DEF = { sprint: "100", mid: "1500", hurdle: "110H", jump: "LJ", throw: "SP", multi: "DEC" };
  const SK = (o) => cl(((Number(o) || 60) - 20) / 79, 0, 1);
  const SING = ["#e63946", "#2a9d8f", "#8e7dbe", "#f4a261", "#4cc9f0", "#ffd166", "#06d6a0"];
  const SKIN = ["#c68642", "#8d5524", "#f1c27d", "#5c3a21", "#e0ac69", "#a0683c", "#d9a066"];
  const ME = { col: "#ffd23f", col2: "#1d3557", skin: "#a86b3c", ol: 1 };
  const ord = (n) => n + (n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th");
  const fmtT = (x) => {
    if (x < 60) return x.toFixed(2);
    const h = Math.floor(x / 3600), m = Math.floor(x / 60) % 60, sc = x - Math.floor(x / 60) * 60;
    if (h) return h + ":" + String(m).padStart(2, "0") + ":" + String(Math.floor(sc)).padStart(2, "0");
    return m + ":" + (sc < 10 ? "0" : "") + (Math.floor(sc * 10) / 10).toFixed(1);
  };
  const md = (k, n) => ((k % n) + n) % n;
  const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const SH = {};
  const shade = (h, f) => {
    const key = h + (f || 0.7);
    if (!SH[key]) { const n = parseInt(h.slice(1), 16); SH[key] = "rgb(" + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * (f || 0.7))).join(",") + ")"; }
    return SH[key];
  };

  // ---------- drawing helpers
  const POSE = {
    stand: { legs: [[0.06, 0.08], [-0.06, 0.08]], arms: [[0.12, 0.25], [-0.12, 0.25]], lean: 0, hip: 0.49 },
    set: { legs: [[-0.25, 1.05], [1.2, 1.95]], arms: [[-0.05, 0], [0.05, 0]], lean: 1.45, hip: 0.3 },
    crouch: { legs: [[0.5, 1.1], [0.2, 0.9]], arms: [[-2.2, 0.4], [-1.9, 0.4]], lean: 0.35, hip: 0.4 },
    air: { legs: [[1.0, 1.0], [0.75, 0.7]], arms: [[-2.5, 0.3], [-2.2, 0.3]], lean: -0.15, hip: 0.49 },
    land: { legs: [[1.45, 0.15], [1.35, 0.15]], arms: [[1.3, 0.2], [1.1, 0.2]], lean: 0.75, hip: 0.49 },
    hurdle: { legs: [[-0.35, 1.9], [1.5, 0.05]], arms: [[1.3, 0.25], [-0.6, 1.3]], lean: 0.6, hip: 0.49 },
  };
  function fig(c, x, y, h, o) {
    let P;
    if (o.pose === "throw") P = { legs: [[-0.4, 0.25], [0.4, 0.2]], arms: [[1.1, 0.5], [o.arm || 0, 0.15]], lean: o.lean || 0.05, hip: 0.47 };
    else if (o.pose && o.pose !== "run") P = POSE[o.pose] || POSE.stand;
    else {
      const ph = o.ph || 0, L = [], A = [];
      for (let i = 0; i < 2; i++) { const a = ph + i * PI; L.push([0.62 * Math.sin(a), 0.25 + 1.35 * Math.max(0, Math.cos(a))]); A.push([-0.85 * Math.sin(a), 1.45]); }
      P = { legs: L, arms: A, lean: o.lean == null ? 0.2 : o.lean, hip: 0.46 + 0.02 * Math.abs(Math.sin(ph)) };
    }
    const L1 = h * 0.25, L2 = h * 0.26, TU = h * 0.3, UA = h * 0.17, FA = h * 0.16, HR = h * 0.08, lw = Math.max(2, h * 0.07);
    const hip = [x, y - h * P.hip], lean = P.lean;
    const sh = [hip[0] + TU * Math.sin(lean), hip[1] - TU * Math.cos(lean)];
    const hd = [sh[0] + HR * 1.25 * Math.sin(lean), sh[1] - HR * 1.25 * Math.cos(lean)];
    c.save();
    if (o.alpha != null) c.globalAlpha = o.alpha;
    if (o.sx != null) { c.translate(x, 0); c.scale(o.sx, 1); c.translate(-x, 0); }
    if (o.rot) { c.translate(hip[0], hip[1]); c.rotate(o.rot); c.translate(-hip[0], -hip[1]); }
    c.lineCap = "round"; c.lineJoin = "round";
    const line = (pts, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); };
    const OL = o.ol ? "#0b0f18" : null, skin = o.skin || "#c68642";
    const leg = (Lg, near) => {
      const t = Lg[0], a = t - Lg[1], k = [hip[0] + L1 * Math.sin(t), hip[1] + L1 * Math.cos(t)], f = [k[0] + L2 * Math.sin(a), k[1] + L2 * Math.cos(a)];
      const sk = near ? skin : shade(skin);
      if (OL) line([hip, k, f], OL, lw + 3);
      line([hip, k, f], sk, lw);
      line([hip, [hip[0] + L1 * 0.5 * Math.sin(t), hip[1] + L1 * 0.5 * Math.cos(t)]], near ? o.col2 : shade(o.col2), lw * 1.3);
      line([f, [f[0] + h * 0.07 * Math.cos(a), f[1] - h * 0.07 * Math.sin(a)]], near ? "#f5f5f5" : "#9a9a9a", lw * 0.9);
    };
    const arm = (Ar, near) => {
      const t = Ar[0], a = t + Ar[1], k = [sh[0] + UA * Math.sin(t), sh[1] + UA * Math.cos(t)], f = [k[0] + FA * Math.sin(a), k[1] + FA * Math.cos(a)];
      if (OL) line([sh, k, f], OL, lw * 0.85 + 3);
      line([sh, k, f], near ? skin : shade(skin), lw * 0.85);
    };
    leg(P.legs[0], false); arm(P.arms[0], false);
    if (OL) line([hip, sh], OL, lw * 1.9 + 3);
    line([hip, sh], o.col, lw * 1.9);
    if (OL) { c.fillStyle = OL; c.beginPath(); c.arc(hd[0], hd[1], HR + 1.5, 0, 2 * PI); c.fill(); }
    c.fillStyle = skin; c.beginPath(); c.arc(hd[0], hd[1], HR, 0, 2 * PI); c.fill();
    c.fillStyle = "#1a1a1a"; c.beginPath(); c.arc(hd[0], hd[1], HR * 1.02, PI * 0.85 + lean, PI * 1.9 + lean); c.closePath(); c.fill();
    leg(P.legs[1], true); arm(P.arms[1], true);
    c.restore();
  }
  function txt(c, s, x, y, sz, col, al) {
    c.font = "800 " + Math.round(sz) + "px system-ui,-apple-system,Segoe UI,sans-serif";
    c.textAlign = al || "left"; c.textBaseline = "middle"; c.lineJoin = "round";
    c.lineWidth = Math.max(2, sz * 0.2); c.strokeStyle = "rgba(0,0,0,.6)"; c.strokeText(s, x, y);
    c.fillStyle = col || "#fff"; c.fillText(s, x, y);
  }
  function meter(c, x, y, w, h, f, col, label, z0, z1) {
    c.fillStyle = "rgba(0,0,0,.55)"; c.fillRect(x - 2, y - 2, w + 4, h + 4);
    if (z1) { c.fillStyle = "rgba(124,252,138,.35)"; c.fillRect(x + w * z0, y, w * (z1 - z0), h); }
    c.fillStyle = col; c.fillRect(x, y, w * cl(f, 0, 1), h);
    if (label) txt(c, label, x, y - 9, 11, "#fff");
  }
  function shadow(c, x, y, w) { c.save(); c.translate(x, y); c.scale(1, 0.28); c.fillStyle = "rgba(0,0,0,.28)"; c.beginPath(); c.arc(0, 0, w, 0, 2 * PI); c.fill(); c.restore(); }
  function dial(c, cx, cy, r, ang, lo, hi) {
    c.fillStyle = "rgba(0,0,0,.55)"; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, r + 6, -PI / 2 - 0.08, 0.08); c.closePath(); c.fill();
    c.fillStyle = "rgba(124,252,138,.6)"; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, r, -hi * RAD, -lo * RAD); c.closePath(); c.fill();
    c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1;
    for (let a = 0; a <= 90; a += 15) { c.beginPath(); c.moveTo(cx + r * 0.8 * Math.cos(-a * RAD), cy + r * 0.8 * Math.sin(-a * RAD)); c.lineTo(cx + r * Math.cos(-a * RAD), cy + r * Math.sin(-a * RAD)); c.stroke(); }
    c.strokeStyle = "#fff"; c.lineWidth = 3; c.lineCap = "round";
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + r * Math.cos(-ang * RAD), cy + r * Math.sin(-ang * RAD)); c.stroke();
    txt(c, Math.round(ang) + "°", cx + r * 0.62, cy - r * 0.2, 14, "#fff", "center");
  }
  const ADS = [["#1d3557", "FREE LIFE"], ["#e63946", "SPRINT"], ["#2a9d8f", "ATHLETICS"], ["#f4a261", "GO FAST"], ["#264653", "STRIDE"], ["#8e7dbe", "NEW PB"]];
  const CROWD = ["#e63946", "#f1faee", "#a8dadc", "#457b9d", "#ffb703", "#fb8500", "#8ecae6", "#e9c46a", "#d62828", "#2a9d8f"];
  // sky, stands (or city for road races) and the ad wall; top = where the track starts
  // [perf] the backdrop no longer rebuilds hundreds of rects every frame. Sky, stands, crowd, towers,
  // road buildings and the ad wall are prerendered once per size/config into offscreen canvases (at the
  // device pixel ratio) and then only scrolled with drawImage.
  let bgDpr = 1;
  const BGC = { key: "", L: null };
  const bgCv = (w, h, d) => {
    const cv = document.createElement("canvas");
    cv.width = Math.max(1, Math.round(w * d)); cv.height = Math.max(1, Math.round(h * d));
    const x = cv.getContext("2d"); x.scale(d, d);
    return { cv, w, h, x };
  };
  function bgLayers(W, H, top, road) {
    const d = bgDpr || 1, wallH = cl(H * 0.045, 12, 30), wallTop = top - wallH;
    const key = W + "|" + H + "|" + top + "|" + (road ? 1 : 0) + "|" + d;
    if (BGC.key === key && BGC.L) return BGC.L;
    const L = { wallH, wallTop, d };
    const sky = bgCv(Math.max(1, W), Math.max(1, wallTop), d), sg = sky.x.createLinearGradient(0, 0, 0, Math.max(1, wallTop));
    sg.addColorStop(0, "#2f7fd0"); sg.addColorStop(1, "#bfe1ff");
    sky.x.fillStyle = sg; sky.x.fillRect(0, 0, W, Math.max(0, wallTop));
    L.sky = sky;
    if (road) {
      // road race: city buildings tile (period 46 px)
      const tw = 46 * 64, rb = bgCv(tw, Math.max(1, wallTop), d), x = rb.x;
      for (let j = 0; j < 64; j++) {
        const bx = j * 46, hh = (0.25 + hash(j) * 0.6) * wallTop * 0.8, bw = 30 + hash(j + 9) * 22;
        x.fillStyle = ["#5b6b82", "#6c7a91", "#4a586e", "#7d8aa0"][md(j, 4)]; x.fillRect(bx, wallTop - hh, bw, hh);
        x.fillStyle = "rgba(255,240,180,.55)";
        for (let r = 0; r * 10 + 12 < hh; r++) for (let q = 0; q * 9 + 10 < bw; q++) if (hash(j * 131 + r * 17 + q) > 0.45) x.fillRect(bx + 5 + q * 9, wallTop - hh + 6 + r * 10, 4, 5);
      }
      L.road = rb;
    } else {
      // stadium: light towers (period 360), static rows, crowd tile (256 cells of 7 px)
      const sTop = Math.max(H * 0.05, wallTop - H * 0.3), cs = 7, rows = Math.max(0, Math.floor((wallTop - sTop) / cs));
      const tws = bgCv(360, Math.max(1, wallTop), d), tx = tws.x, lx = 120;
      tx.fillStyle = "#3a4458"; tx.fillRect(lx, sTop - H * 0.1, 5, H * 0.1);
      tx.fillStyle = "#fff8d6"; tx.fillRect(lx - 14, sTop - H * 0.1 - 10, 33, 10);
      L.towers = tws;
      const rw = bgCv(Math.max(1, W), Math.max(1, wallTop), d), rx = rw.x;
      rx.fillStyle = "#1b2230"; rx.fillRect(0, sTop - 8, W, 8);
      rx.fillStyle = "#2b3447"; rx.fillRect(0, sTop, W, wallTop - sTop);
      for (let r = 0; r < rows; r++) if (r % 4 === 3) { rx.fillStyle = "rgba(0,0,0,.3)"; rx.fillRect(0, sTop + (r + 1) * cs - 1, W, 2); }
      L.rows = rw;
      const NC = 256, cw = bgCv(cs * NC, Math.max(1, wallTop), d), cx = cw.x;
      for (let r = 0; r < rows; r++) for (let j = 0; j < NC; j++) {
        const hv = hash(j * 59 + r * 7.3);
        if (hv < 0.2) continue;
        cx.fillStyle = CROWD[Math.floor(hv * 1000) % CROWD.length];
        cx.fillRect(j * cs + 1, sTop + r * cs + 1, cs - 2, cs - 2);
      }
      L.crowd = cw;
    }
    // ad wall (period 780 px = 6 ads of 130 px)
    const ads = bgCv(ADS.length * 130, Math.max(1, wallH), d), ax = ads.x;
    ax.font = "800 " + Math.round(wallH * 0.55) + "px system-ui,sans-serif"; ax.textAlign = "center"; ax.textBaseline = "middle";
    for (let k = 0; k < ADS.length; k++) {
      const a = ADS[k], bx = k * 130;
      ax.fillStyle = a[0]; ax.fillRect(bx, 0, 128, wallH);
      ax.fillStyle = "#fff"; ax.fillText(a[1], bx + 65, wallH / 2 + 1);
    }
    L.ads = ads;
    BGC.key = key; BGC.L = L;
    return L;
  }
  function bg(c, W, H, camPx, top, road) {
    const L = bgLayers(W, H, top, road);
    const strip = (layer, off, y, th) => {
      const tw = layer.w, x0 = -(((off % tw) + tw) % tw);
      for (let x = x0; x < W; x += tw) c.drawImage(layer.cv, x, y, tw, th);
    };
    c.drawImage(L.sky.cv, 0, 0, L.sky.w, L.sky.h);
    if (road) strip(L.road, camPx * 0.25, 0, L.road.h);
    else {
      strip(L.towers, camPx * 0.2, 0, L.towers.h);
      c.drawImage(L.rows.cv, 0, 0, L.rows.w, L.rows.h);
      strip(L.crowd, camPx * 0.35, 0, L.crowd.h);
    }
    strip(L.ads, camPx * 0.85, L.wallTop, L.wallH);
  }
  function ground(c, W, H, top, bot, col) {
    c.fillStyle = col; c.fillRect(0, top, W, bot - top);
    c.fillStyle = "#3e8e41"; c.fillRect(0, bot, W, H - bot);
    c.fillStyle = "rgba(255,255,255,.05)";
    for (let y = bot + 8; y < H; y += 16) c.fillRect(0, y, W, 8);
  }
  function checker(c, X, top, bot, sz) {
    for (let y = top, i = 0; y < bot; y += sz, i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? "#111" : "#fff"; c.fillRect(X + j * sz, y, sz, Math.min(sz, bot - y)); }
  }
  function hurdleG(c, X, Y, hp, ppm, laneH, down) {
    const dx = ppm * 0.12, dy = laneH * 0.55, w = Math.max(2, ppm * 0.05);
    c.lineCap = "butt";
    if (down) { c.strokeStyle = "#e8e8e8"; c.lineWidth = w; c.beginPath(); c.moveTo(X - ppm * 0.1, Y); c.lineTo(X + ppm * 0.75, Y - dy * 0.4); c.stroke(); return; }
    c.strokeStyle = "#d8d8d8"; c.lineWidth = w;
    c.beginPath(); c.moveTo(X + dx, Y - dy); c.lineTo(X + dx, Y - dy - hp); c.moveTo(X, Y); c.lineTo(X, Y - hp); c.moveTo(X - ppm * 0.25, Y); c.lineTo(X + ppm * 0.1, Y); c.stroke();
    const bh = Math.max(3, ppm * 0.1);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = i % 2 ? "#111" : "#fff";
      c.beginPath();
      const a0 = i / 4, a1 = (i + 1) / 4;
      c.moveTo(X + dx * a0, Y - hp - dy * a0); c.lineTo(X + dx * a1, Y - hp - dy * a1); c.lineTo(X + dx * a1, Y - hp - dy * a1 + bh); c.lineTo(X + dx * a0, Y - hp - dy * a0 + bh);
      c.closePath(); c.fill();
    }
  }
  function implG(c, imp, X, Y, ppm, ang) {
    if (imp === "shot") {
      c.fillStyle = "#3b3b3b"; c.beginPath(); c.arc(X, Y, Math.max(4, ppm * 0.07), 0, 2 * PI); c.fill();
      c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.arc(X - 1.5, Y - 1.5, Math.max(1.5, ppm * 0.02), 0, 2 * PI); c.fill();
    } else if (imp === "disc") {
      c.save(); c.translate(X, Y); c.rotate(-ang * 0.3); c.scale(1, 0.35);
      c.fillStyle = "#e9e9e9"; c.beginPath(); c.arc(0, 0, Math.max(6, ppm * 0.11), 0, 2 * PI); c.fill();
      c.fillStyle = "#c0392b"; c.beginPath(); c.arc(0, 0, Math.max(2.5, ppm * 0.04), 0, 2 * PI); c.fill();
      c.restore();
    } else {
      const L = Math.max(34, ppm * 2.6) / 2, dx = Math.cos(ang) * L, dy = -Math.sin(ang) * L;
      c.lineCap = "round"; c.strokeStyle = "#f1f1f1"; c.lineWidth = Math.max(2, ppm * 0.04);
      c.beginPath(); c.moveTo(X - dx, Y - dy); c.lineTo(X + dx, Y + dy); c.stroke();
      c.strokeStyle = "#333"; c.lineWidth = Math.max(3, ppm * 0.06);
      c.beginPath(); c.moveTo(X - dx * 0.1, Y - dy * 0.1); c.lineTo(X + dx * 0.12, Y + dy * 0.12); c.moveTo(X + dx * 0.92, Y + dy * 0.92); c.lineTo(X + dx, Y + dy); c.stroke();
    }
  }
  function strip(c, W, H, items) {
    const x0 = 14, x1 = W - 14, y = H - 10;
    c.fillStyle = "rgba(0,0,0,.45)"; c.fillRect(x0 - 2, y - 3, x1 - x0 + 4, 6);
    items.forEach(([f, col, me]) => { c.fillStyle = col; c.beginPath(); c.arc(x0 + (x1 - x0) * cl(f, 0, 1), y, me ? 6 : 4, 0, 2 * PI); c.fill(); if (me) { c.strokeStyle = "#000"; c.lineWidth = 1.5; c.stroke(); } });
  }
  const tap = (o, id, vmax, gain) => { if (id === o.last) { o.v *= 0.9; return false; } o.last = id; o.v = Math.min(vmax, o.v + (vmax * 1.08 - o.v) * (gain || 0.2)); return true; };

  // ---------- sprints and hurdles
  function Race(S, cfg) {
    const s = S.s, hard = S.hard, hurd = cfg.m === "hurdle", len = cfg.len, tc = cfg.tc, nR = S.rivals && S.rivals.length ? Math.min(7, S.rivals.length) : 4;
    const vmax = lerp(cfg.v[0], cfg.v[1], s);
    // your real stats matter: start/reaction (acc) sets how fast you pick up speed, endurance (end) how little you fade
    const kAcc = S.acc != null ? S.acc : s, kEnd = S.end != null ? S.end : s, gainTap = 0.12 + 0.16 * kAcc, fadeK = 1.45 - 0.9 * kEnd;
    const G = {
      name: cfg.n, gun: true, done: false, score: 0, lines: [],
      hint: hurd ? "Alternate LEFT and RIGHT to run. Tap JUMP just before each hurdle: too early or too late and you clip it."
        : "Wait for the gun, then alternate LEFT and RIGHT as fast as you can." + (cfg.fat ? " Mash too hard and you fade at the end." : ""),
      btns: hurd ? [["L", "LEFT"], ["A", "JUMP", "#e07a1f"], ["R", "RIGHT"]] : [["L", "LEFT"], ["R", "RIGHT"]],
    };
    const P = { x: 0, v: 0, last: "", ph: 0, react: null, fin: null, stam: 1, air: null, hi: 0, q: [], hits: 0, knock: {}, stT: -1 };
    const R = [];
    for (let i = 0; i < nR; i++) {
      const rs = S.rivals && S.rivals[i] != null ? cl(SK(S.rivals[i]) + (rnd() - 0.5) * 0.03, 0, 1) : cl(s + (rnd() - 0.5) * 0.26 + hard * 0.07, 0, 1);
      // every rival has his own start: reaction time (better athletes react a bit faster, plus a lot of personal spread and the odd slow start)
      // and his own way of picking up speed (explosive starters vs slow builders), so nobody leaves the blocks together
      const react = cl(0.205 - rs * 0.05 + (rnd() + rnd() + rnd() - 1.5) * 0.1 + (rnd() < 0.08 ? 0.06 + rnd() * 0.1 : 0), 0.105, 0.4);
      R.push({ x: 0, v: 0, vmax: lerp(cfg.v[0], cfg.v[1], rs), eff: 0.9 + rnd() * 0.07, react, acc: 1.2 + rnd() * 1.5, fin: null, ph: rnd() * 6, col: SING[i], skin: SKIN[(i + 1) % SKIN.length], knock: {}, hk: 0 });
    }
    const HX = hurd ? Array.from({ length: cfg.nh }, (_, i) => cfg.first + i * cfg.gap) : [];
    const D = (3.0 + 0.7 * s - 0.25 * hard) * Math.max(1, tc * 0.7);
    const AH = hurd ? cfg.ht * (1.3 + 0.06 * s - 0.04 * hard) : 0;
    let t = 0, gunAt = 1.4 + rnd() * 1.4, gunT = -1, fs = 0, endT = -1, dq = false;
    const cap = () => (cfg.fat && P.stam < 0.3 ? vmax * (0.72 + (0.28 * P.stam) / 0.3) : vmax);
    const reset = () => { t = 0; gunAt = 1.4 + rnd() * 1.4; gunT = -1; R.forEach((r) => { r.x = 0; r.v = 0; }); };
    function refT() {
      let v = 0, x = 0, tt = 0.14, nt = 0.14, st = 1;
      const dt = 1 / 120;
      while (x < len && tt < 300) {
        const cp = cfg.fat && st < 0.3 ? vmax * (0.72 + (0.28 * st) / 0.3) : vmax;
        if (tt >= nt) { v = Math.min(cp, v + (vmax * 1.08 - v) * 0.2); nt += 0.125; }
        if (cfg.fat) st = cl(st - 0.055 * Math.pow(v / vmax, 4) * dt, 0, 1);
        v -= v * 0.18 * dt;
        if (v > cp) v = cp;
        x += v * tc * dt; tt += dt;
      }
      return tt * tc;
    }
    function finish() {
      if (G.done) return;
      G.done = true;
      const T = P.fin;
      if (dq || T == null) { G.place = nR + 1; G.of = nR + 1; G.score = dq ? 0.03 : 0.05; G.lines = [cfg.n + ": " + (dq ? "disqualified (two false starts)" : "did not finish")]; return; }
      const el = gunT >= 0 ? t - gunT : 0;
      R.forEach((r) => { if (r.fin == null) r.fin = (el + (len - r.x) / Math.max(0.5, r.v * tc)) * tc; });
      const place = 1 + R.filter((r) => r.fin < T).length, placeS = (nR + 1 - place) / nR;
      G.place = place; G.of = nR + 1;
      const timeS = cl(1 - (T / refT() - 1) / (hurd ? 0.3 : 0.22), 0, 1);
      const reactS = cl(1 - (P.react - 0.12) / 0.4, 0, 1) * (fs ? 0.6 : 1);
      if (hurd) { const hq = P.q.reduce((a, b) => a + b, 0) / HX.length; G.score = 0.12 * reactS + 0.4 * hq + 0.3 * timeS + 0.18 * placeS; }
      else G.score = 0.15 * reactS + 0.6 * timeS + 0.25 * placeS;
      G.lines = [`${cfg.n}: ${fmtT(T)} · ${ord(place)} of ${nR + 1}`, `Reaction ${P.react.toFixed(3)} s` + (hurd ? ` · ${HX.length - P.hits}/${HX.length} hurdles clean` : "")];
    }
    function hurdleCheck() {
      const hx = HX[P.hi];
      let q = 0;
      if (P.air) {
        const u = (hx - P.air.x0) / P.air.D, hg = 4 * AH * u * (1 - u);
        if (hg >= cfg.ht * 0.97) q = cl(1 - (Math.abs(u - 0.5) / 0.25) * 0.5, 0.4, 1);
      }
      if (q) S.flash(q > 0.88 ? "PERFECT" : "CLEAN", "#7CFC8A", 0.5);
      else { P.v *= 0.6; P.hits++; P.knock[P.hi] = 1; S.flash("HIT!", "#ff5a5a", 0.6); }
      P.q.push(q); P.hi++;
    }
    G.start = () => { t = 0; };
    G._ = () => ({ P, t, gunT, HX, D, R });
    G.update = (dt) => {
      if (G.done) return;
      t += dt;
      if (gunT < 0 && t >= gunAt) { gunT = t; S.flash("BANG!", "#ffffff", 0.6); }
      if (gunT < 0) return;
      const el = t - gunT;
      if (P.react != null) {
        if (cfg.fat) P.stam = cl(P.stam - 0.055 * fadeK * Math.pow(P.v / vmax, 4) * dt, 0, 1);
        P.v -= P.v * (P.air ? 0.06 : 0.18) * dt;
        const cp = cap();
        if (P.v > cp) P.v = Math.max(cp, P.v - vmax * 0.6 * dt);
        if (P.fin != null) P.v *= 1 - 1.2 * dt;
        const dx = P.v * tc * dt;
        P.x += dx; P.ph += (dx * 2 * PI) / 4.3;
        if (hurd) while (P.hi < HX.length && P.x >= HX[P.hi]) hurdleCheck();
        if (P.air && (P.x - P.air.x0) / P.air.D >= 1) P.air = null;
        if (P.fin == null && P.x >= len) { P.fin = (el - (P.x - len) / Math.max(0.5, P.v * tc)) * tc; endT = t; }
      } else if (el > 5) { S.flash("YOU NEVER LEFT THE BLOCKS", "#ff5a5a", 1.2); finish(); return; }
      for (const r of R) {
        if (el > r.react) {
          const fade = cfg.fat && r.x > len * 0.65 ? 1 - (0.12 * (r.x / len - 0.65)) / 0.35 : 1;
          r.v += (r.vmax * r.eff * fade - r.v) * Math.min(1, r.acc * dt);
          if (r.fin != null) r.v *= 1 - 1.2 * dt;
        }
        const dx = r.v * tc * dt;
        r.x += dx; r.ph += (dx * 2 * PI) / 4.3;
        if (hurd) while (r.hk < HX.length && r.x >= HX[r.hk]) { if (rnd() < 0.07 - 0.04 * s) { r.knock[r.hk] = 1; r.v *= 0.85; } r.hk++; }
        if (r.fin == null && r.x >= len) r.fin = (el - (r.x - len) / Math.max(0.5, r.v * tc)) * tc;
      }
      if (P.fin != null && t - endT > 1.6) finish();
      if (el > 90) finish();
    };
    G.down = (id) => {
      if (G.done) return;
      if (id === "L" || id === "R") {
        if (P.react == null) {
          if (gunT < 0 || t - gunT < 0.1) {
            fs++;
            if (fs >= 2) { dq = true; S.flash("DISQUALIFIED", "#ff5a5a", 1.4); finish(); return; }
            S.flash("FALSE START", "#ff5a5a", 1.3); reset(); return;
          }
          P.react = t - gunT;
        }
        if (P.fin != null) return;
        if (P.air) { P.last = id; return; }
        if (!tap(P, id, cap(), gainTap) && t - P.stT > 0.4) { P.stT = t; S.flash("STUMBLE", "#ffb703", 0.4); }
      } else if (id === "A" && hurd && P.react != null && !P.air && P.fin == null) P.air = { x0: P.x, D };
    };
    G.up = () => {};
    const airH = (x) => {
      for (const hx of HX) { const u = (x - (hx - D / 2)) / D; if (u > 0 && u < 1) return [4 * AH * u * (1 - u), u]; }
      return [0, 0];
    };
    G.draw = (c, W, H) => {
      const nL = nR + 1, ppm = Math.min(W / 10, H / 5.2), Y0 = H * 0.74, laneH = cl(Math.min(ppm * 0.5, H * 0.065), 8, 40);
      const top = Y0 - (nL - 0.5) * laneH, bot = Y0 + 0.5 * laneH;
      const camX = P.x - (W * 0.3) / ppm, sx = (wx) => (wx - camX) * ppm;
      bg(c, W, H, camX * ppm, top, false);
      ground(c, W, H, top, bot, "#c4493a");
      c.fillStyle = "rgba(255,255,255,.85)";
      for (let k = 0; k <= nL; k++) c.fillRect(0, Math.round(bot - k * laneH) - 1, W, 2);
      const stp = len > 150 ? 20 : 10;
      for (let m = Math.ceil(camX / stp) * stp; m < camX + W / ppm + stp; m += stp) {
        if (m <= 0 || m >= len) continue;
        const X = sx(m);
        c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(X - 1, top, 2, bot - top);
        txt(c, m + "m", X, bot + 12, 12, "#fff", "center");
      }
      c.fillStyle = "#fff"; c.fillRect(sx(0) - 2, top, 4, bot - top);
      const FX = sx(len);
      if (FX > -40 && FX < W + 40) {
        checker(c, FX, top, bot, Math.max(4, laneH / 4));
        c.fillStyle = "#222"; c.fillRect(FX - 3, top - laneH * 3, 4, laneH * 3);
        c.fillStyle = "#e63946"; c.fillRect(FX - 3, top - laneH * 3, ppm * 1.6, laneH * 0.9);
        txt(c, "FINISH", FX - 3 + ppm * 0.8, top - laneH * 2.55, cl(laneH * 0.55, 9, 16), "#fff", "center");
      }
      for (let k = nL - 1; k >= 0; k--) {
        const ly = Y0 - k * laneH, scl = 1 - 0.06 * k, hp = 1.8 * ppm * scl, me = k === 0, r = me ? null : R[k - 1];
        if (hurd) HX.forEach((hx, j) => { const X = sx(hx); if (X > -60 && X < W + 60) hurdleG(c, X, ly, cfg.ht * ppm * scl, ppm * scl, laneH, me ? P.knock[j] : r.knock[j]); });
        const x = me ? P.x : r.x, X = sx(x);
        if (X < -60 || X > W + 60) continue;
        let ah = 0, pose = "run";
        if (me) {
          if (P.air) { const u = (P.x - P.air.x0) / P.air.D; ah = 4 * AH * u * (1 - u); if (u > 0.15 && u < 0.85) pose = "hurdle"; }
          if (P.react == null) pose = "set";
        } else {
          if (hurd) { const a = airH(r.x); ah = a[0]; if (a[1] > 0.15 && a[1] < 0.85) pose = "hurdle"; }
          if (gunT < 0 || t - gunT < r.react) pose = "set";
        }
        shadow(c, X, ly, hp * 0.18);
        const o = me ? Object.assign({}, ME) : { col: r.col, col2: "#222", skin: r.skin };
        o.pose = pose; o.ph = me ? P.ph : r.ph; o.lean = 0.2 + (me ? P.v : r.v) / vmax * 0.12;
        fig(c, X, ly - ah * ppm * scl, hp, o);
      }
      const clock = gunT < 0 ? 0 : P.fin != null ? P.fin : (t - gunT) * tc;
      txt(c, fmtT(clock), 12, 20, 22, "#fff");
      txt(c, cfg.n, 12, 44, 13, "#cfe3ff");
      txt(c, Math.max(0, Math.ceil(len - P.x)) + " m", W - 12, 20, 16, "#fff", "right");
      meter(c, 12, 70, Math.min(150, W * 0.35), 9, P.v / cfg.v[1], "#ffd23f", "SPEED");
      if (cfg.fat) meter(c, 12, 98, Math.min(150, W * 0.35), 9, P.stam, P.stam < 0.3 ? "#ff5a5a" : "#7CFC8A", "ENERGY");
      if (gunT < 0 && P.react == null) {
        txt(c, t < 0.7 ? "ON YOUR MARKS" : "SET", W / 2, H * 0.3, cl(W / 10, 24, 50), "#ffd23f", "center");
        txt(c, "Tap LEFT or RIGHT on the gun", W / 2, H * 0.3 + 34, 13, "#fff", "center");
      } else if (P.react == null) txt(c, "GO! GO! GO!", W / 2, H * 0.3, cl(W / 10, 24, 50), "#7CFC8A", "center");
      if (P.fin != null) txt(c, fmtT(P.fin), W / 2, H * 0.42, cl(W / 8, 26, 56), "#fff", "center");
      strip(c, W, H, R.map((r) => [r.x / len, r.col]).concat([[P.x / len, ME.col, 1]]));
    };
    return G;
  }

  // ---------- middle distance, distance and marathon
  function Distance(S, cfg) {
    const s = S.s, hard = S.hard, len = cfg.len, road = !!cfg.road, nR = S.rivals && S.rivals.length ? Math.min(7, S.rivals.length) : 4;
    const vb = lerp(cfg.v[0], cfg.v[1], s), tc = len / (vb * 22), kickAt = 0.86, gs = cl(500 / len, 0.03, 1), laps = Math.ceil(len / 400);
    const G = {
      name: cfg.n, done: false, score: 0, lines: [],
      hint: "Hold PUSH to raise the pace, let go to ease off. Keep the pace in the green and save energy. In the last stretch, kick with LEFT and RIGHT." + (road ? " Tap DRINK at every water station." : ""),
      btns: road ? [["L", "LEFT"], ["A", "PUSH", "#e07a1f", 1.3], ["B", "DRINK", "#2a9d8f"], ["R", "RIGHT"]] : [["L", "LEFT"], ["A", "PUSH", "#e07a1f", 1.4], ["R", "RIGHT"]],
    };
    const P = { d: 0, vis: 0, e: 0.42, st: 1, kick: 0, push: false, last: "", ph: 0, v: vb, drinks: 0, fin: null };
    const R = [];
    for (let i = 0; i < nR; i++) {
      const rs = S.rivals && S.rivals[i] != null ? cl(SK(S.rivals[i]) + (rnd() - 0.5) * 0.03, 0, 1) : cl(s + (rnd() - 0.5) * 0.24 + hard * 0.06, 0, 1);
      R.push({ d: 0, v: 0, vb: lerp(cfg.v[0], cfg.v[1], rs), eb: 0.48 + rnd() * 0.12 + hard * 0.05, e: 0.5, surge: 0, kickAt: 0.82 + rnd() * 0.08, fin: null, ph: rnd() * 6, col: SING[i], skin: SKIN[(i + 2) % SKIN.length] });
    }
    const ST = road ? [5, 10, 15, 20, 25, 30, 35, 40].map((k) => ({ d: k * 1000, x: null, hit: false, act: false })) : [];
    let t = 0, endT = -1, bell = false, kickShown = false, finX = null;
    const Tref = 22 * (kickAt / (0.82 + 0.3 * 0.62) + (1 - kickAt) / 1.25) * tc;
    function finish() {
      if (G.done) return;
      G.done = true;
      const T = P.fin != null ? P.fin : t * tc + (len - P.d) / Math.max(0.5, P.v);
      R.forEach((r) => { if (r.fin == null) r.fin = t * tc + (len - r.d) / Math.max(0.5, r.v); });
      const place = 1 + R.filter((r) => r.fin < T).length, placeS = (nR + 1 - place) / nR;
      G.place = place; G.of = nR + 1;
      const timeS = cl(1 - (T / Tref - 1) / 0.14, 0, 1);
      G.score = 0.65 * timeS + 0.35 * placeS;
      G.lines = [`${cfg.n}: ${fmtT(T)} · ${ord(place)} of ${nR + 1}`, road ? `Water stations hit: ${P.drinks}/${ST.length}` : `Energy left at the line: ${Math.round(P.st * 100)}%`];
    }
    G._ = () => ({ P, ST });
    G.start = () => { S.dim("L", true); S.dim("R", true); if (road) S.dim("B", true); };
    G.update = (dt) => {
      if (G.done) return;
      t += dt;
      const frac = P.d / len, kickOn = frac >= kickAt && P.fin == null, bonk = P.st <= 0.001;
      if (kickOn && !kickShown) { kickShown = true; S.flash("KICK! LEFT + RIGHT", "#ffd23f", 1.3); S.dim("L", false); S.dim("R", false); }
      const tg = P.fin != null ? 0.1 : bonk ? 0.25 : P.push ? 1 : 0.42;
      P.e += (tg - P.e) * Math.min(1, dt * 1.6);
      const drain = 0.44 * Math.pow(Math.max(0, P.e - 0.38), 2) + (road ? 0.02 : 0);
      P.st = cl(P.st - drain * dt + (P.e < 0.38 ? 0.012 * dt : 0), 0, 1);
      P.kick -= P.kick * 0.9 * dt;
      if (bonk) P.kick = 0;
      P.v = P.fin != null ? vb * 0.55 : vb * (0.82 + 0.3 * P.e) + P.kick;
      P.d += P.v * tc * dt; P.vis += P.v * 1.5 * dt; P.ph += (P.v * 1.5 * dt * 2 * PI) / 3.6;
      if (finX == null && P.fin == null) { const tt = (len - P.d) / (P.v * tc); if (tt < 1.6) finX = P.vis + tt * P.v * 1.5; }
      if (P.fin == null && P.d >= len) { P.fin = t * tc - (P.d - len) / P.v; endT = t; S.dim("L", true); S.dim("R", true); }
      if (!road && !bell && len - P.d <= 400 && len > 400) { bell = true; S.flash("BELL: LAST LAP", "#ffd23f", 1.1); }
      let act = false;
      for (const st of ST) {
        const tt = (st.d - P.d) / (P.v * tc);
        if (st.x == null && tt < 1.4) st.x = P.vis + tt * P.v * 1.5;
        st.act = !st.hit && Math.abs(tt) < 0.42;
        if (st.act) act = true;
      }
      if (road) S.dim("B", !act);
      for (const r of R) {
        const fr = r.d / len;
        if (r.surge > 0) r.surge -= dt; else if (rnd() < dt * 0.15) r.surge = 1 + rnd() * 1.5;
        const kick = fr >= r.kickAt && r.fin == null;
        const tg2 = r.fin != null ? 0.1 : kick ? 1 : r.eb + (r.surge > 0 ? 0.18 : 0);
        r.e += (tg2 - r.e) * Math.min(1, dt * 1.2);
        r.v = r.fin != null ? r.vb * 0.55 : r.vb * (0.82 + 0.3 * r.e) + (kick ? r.vb * 0.08 : 0);
        r.d += r.v * tc * dt; r.ph += (r.v * 1.5 * dt * 2 * PI) / 3.6;
        if (r.fin == null && r.d >= len) r.fin = t * tc - (r.d - len) / r.v;
      }
      if (P.fin != null && t - endT > 1.5) finish();
      if (t > 90) finish();
    };
    G.down = (id) => {
      if (G.done || P.fin != null) return;
      if (id === "A") P.push = true;
      else if (id === "B") {
        const st = ST.find((x) => x.act);
        if (st) { st.hit = true; st.act = false; P.st = cl(P.st + 0.07, 0, 1); P.drinks++; S.flash("+ WATER", "#8ecae6", 0.6); }
      } else if ((id === "L" || id === "R") && P.d / len >= kickAt) {
        if (id === P.last) { P.kick *= 0.85; return; }
        P.last = id;
        if (P.st > 0.001) { P.kick = Math.min(vb * 0.2, P.kick + vb * 0.03); P.st = cl(P.st - 0.006, 0, 1); }
      }
    };
    G.up = (id) => { if (id === "A") P.push = false; };
    G.draw = (c, W, H) => {
      const nL = nR + 1, ppm = Math.min(W / 10, H / 5.2), Y0 = H * 0.74, laneH = cl(Math.min(ppm * 0.5, H * 0.065), 8, 40);
      const top = Y0 - (nL - 0.5) * laneH, bot = Y0 + 0.5 * laneH;
      const camX = P.vis - (W * 0.4) / ppm, sx = (wx) => (wx - camX) * ppm;
      bg(c, W, H, camX * ppm, top, road);
      ground(c, W, H, top, bot, road ? "#4b5058" : "#c4493a");
      c.fillStyle = "rgba(255,255,255,.85)";
      if (road) {
        c.fillRect(0, top, W, 3); c.fillRect(0, bot - 3, W, 3);
        const my = (top + bot) / 2;
        for (let m = Math.floor(camX / 4) * 4; m < camX + W / ppm + 4; m += 4) c.fillRect(sx(m), my - 1, ppm * 2, 3);
      } else for (let k = 0; k <= nL; k++) c.fillRect(0, Math.round(bot - k * laneH) - 1, W, 2);
      c.fillStyle = "rgba(255,255,255,.14)";
      for (let m = Math.floor(camX / 10) * 10; m < camX + W / ppm + 10; m += 10) c.fillRect(sx(m) - 1, top, 2, bot - top);
      for (const st of ST) {
        if (st.x == null) continue;
        const X = sx(st.x);
        if (X < -80 || X > W + 80) continue;
        if (st.act) { c.fillStyle = "rgba(142,202,230,.35)"; c.fillRect(X - ppm * 0.8, top, ppm * 1.6, bot - top); }
        c.fillStyle = "#e9ecef"; c.fillRect(X - ppm * 0.6, bot + 6, ppm * 1.2, ppm * 0.12);
        c.fillStyle = "#6c757d"; c.fillRect(X - ppm * 0.55, bot + 6 + ppm * 0.12, 3, ppm * 0.4); c.fillRect(X + ppm * 0.55 - 3, bot + 6 + ppm * 0.12, 3, ppm * 0.4);
        c.fillStyle = st.hit ? "#adb5bd" : "#4cc9f0";
        for (let i = 0; i < 4; i++) c.fillRect(X - ppm * 0.45 + i * ppm * 0.28, bot + 6 - ppm * 0.22, ppm * 0.1, ppm * 0.22);
        txt(c, "WATER", X, bot + 14 + ppm * 0.55, 11, "#fff", "center");
      }
      if (finX != null) { const FX = sx(finX); if (FX > -40 && FX < W + 40) checker(c, FX, top, bot, Math.max(4, laneH / 4)); }
      for (let k = nL - 1; k >= 0; k--) {
        const ly = Y0 - k * laneH, scl = 1 - 0.06 * k, hp = 1.8 * ppm * scl, me = k === 0, r = me ? null : R[k - 1];
        const wx = me ? P.vis : P.vis + cl((r.d - P.d) * gs, (-W * 0.42) / ppm, (W * 0.58) / ppm);
        const X = sx(wx);
        shadow(c, X, ly, hp * 0.18);
        const o = me ? Object.assign({}, ME) : { col: r.col, col2: "#222", skin: r.skin };
        o.ph = me ? P.ph : r.ph; o.lean = 0.12 + (me ? P.e : r.e) * 0.12;
        fig(c, X, ly, hp, o);
      }
      txt(c, fmtT(P.fin != null ? P.fin : t * tc), 12, 20, 22, "#fff");
      txt(c, cfg.n, 12, 44, 13, "#cfe3ff");
      txt(c, road ? (Math.min(P.d, len) / 1000).toFixed(1) + " / 42.2 km" : "Lap " + Math.min(laps, Math.floor(P.d / 400) + 1) + "/" + laps, W - 12, 20, 15, "#fff", "right");
      txt(c, ord(1 + R.filter((r) => r.d > P.d).length), W - 12, 42, 15, "#ffd23f", "right");
      const mw = Math.min(160, W * 0.38);
      meter(c, 12, 72, mw, 10, P.e, P.e > 0.78 ? "#ff8a3d" : "#ffd23f", "PACE", 0.55, 0.75);
      meter(c, 12, 100, mw, 10, P.st, P.st < 0.25 ? "#ff5a5a" : "#7CFC8A", "ENERGY");
      if (P.st <= 0.001 && P.fin == null) txt(c, "EMPTY TANK", W / 2, H * 0.42, cl(W / 14, 16, 30), "#ff5a5a", "center");
      if (P.fin != null) txt(c, fmtT(P.fin), W / 2, H * 0.42, cl(W / 8, 26, 56), "#fff", "center");
      strip(c, W, H, R.map((r) => [r.d / len, r.col]).concat([[P.d / len, ME.col, 1]]));
    };
    return G;
  }

  // ---------- long jump and triple jump
  function Jump(S, cfg) {
    const s = S.s, hard = S.hard, tri = cfg.m === "tj", n = S.attempts;
    const vmax = lerp(cfg.v[0], cfg.v[1], s);
    const B = 30, PIT = tri ? B + 11 : B + 1, PEND = PIT + 9, g = 9.81 / (tri ? 1.45 : 1.15);
    const rate = 62 * (1.15 - 0.3 * s) * (1 + 0.25 * hard), lw = 0.09 + 0.06 * s - 0.03 * hard, cw = 0.12 + 0.08 * s - 0.03 * hard;
    const TA = [15, 12, 19], PN = ["HOP", "STEP", "JUMP"];
    const eff = (th) => Math.max(0.5, 1 - 1.2 * Math.pow((th - 21) / 40, 2));
    const ljd = (v, th) => { const ve = v * eff(th); return (ve * ve * Math.sin(2 * th * RAD)) / g; };
    let opt = 21;
    for (let a = 8; a <= 50; a++) if (ljd(1, a) > ljd(1, opt)) opt = a;
    const band = hard ? 3 : 4;
    const tjd = (v) => { let d = 0; for (let i = 0; i < 3; i++) { d += (v * v * Math.sin(2 * TA[i] * RAD)) / g; v *= 0.94; } return d; };
    const vI = vmax * 0.97 * 0.9, ideal = (tri ? tjd(vI) : ljd(vI, opt)) + 0.27;
    const G = {
      name: cfg.n, done: false, score: 0, lines: [],
      hint: tri ? "Run with LEFT and RIGHT, tap JUMP on the white board, then tap JUMP each time your foot lands (hop, step, jump) and once more before the sand."
        : "Run with LEFT and RIGHT. Hold JUMP on the white board to set the angle, release in the green to fly, then tap JUMP just before landing.",
      btns: [["L", "LEFT"], ["A", "JUMP", "#e07a1f", 1.2], ["R", "RIGHT"]],
    };
    let att = 0, best = null, bestS = 0;
    const marks = [];
    const fresh = () => ({ ph: "wait", t: 0, x: 0, v: 0, last: "", rp: 0, ang: 8, to: 0, foul: false, seg: null, k: 0, ft: 0, land: null, pre: false, ct: 0, lx: 0, mark: null, landX: null });
    let A = fresh();
    const newAtt = () => { A = fresh(); S.flash("Attempt " + (att + 1) + "/" + n, "#fff", 0.9); };
    const launch = (v, th, x0) => {
      const ve = tri ? v : v * eff(th);
      A.seg = { x0, vx: ve * Math.cos(th * RAD), vy: ve * Math.sin(th * RAD), v: ve, T: 0 };
      A.seg.T = (2 * A.seg.vy) / g; A.ft = 0; A.ph = "air"; A.pre = false;
    };
    const fly = () => launch(A.v * 0.9, A.ang, A.to);
    const contact = (q) => {
      A.k++;
      if (q > 0.85) S.flash(PN[A.k] + "!", "#7CFC8A", 0.5);
      launch(A.seg.v * (0.74 + 0.2 * q), TA[A.k], A.lx);
    };
    const endAtt = () => {
      A.ph = "show"; A.t = 0;
      let sc = 0;
      if (A.foul || A.mark == null) { marks.push("X"); S.flash("FOUL", "#ff5a5a", 1.4); }
      else {
        const d = Math.max(0, A.mark);
        marks.push(d.toFixed(2)); sc = cl((d / ideal - 0.6) / 0.4, 0, 1);
        if (best == null || d > best) best = d;
        S.flash(d.toFixed(2) + " m", "#ffffff", 1.6);
      }
      bestS = Math.max(bestS, sc);
    };
    const finish = () => { G.done = true; G.score = bestS; G.lines = [`${cfg.n}: ${best != null ? best.toFixed(2) + " m" : "no valid jump"} (${marks.join(", ")})`]; };
    G.start = () => newAtt();
    G._ = () => ({ A, B, opt, ideal });
    G.update = (dt) => {
      if (G.done) return;
      A.t += dt;
      if (A.ph === "wait") { if (A.t > 0.9) A.ph = "run"; return; }
      if (A.ph === "run") {
        A.v -= A.v * 0.18 * dt; A.x += A.v * dt; A.rp += (A.v * dt * 2 * PI) / 4.0;
        if (A.x > B + 0.5) { A.foul = true; S.flash("RUN THROUGH", "#ff5a5a", 1); endAtt(); }
        return;
      }
      if (A.ph === "angle") { A.ang = Math.min(50, A.ang + rate * dt); if (A.ang >= 50) fly(); return; }
      if (A.ph === "air") {
        A.ft += dt * (tri ? 0.6 : 0.5);
        if (A.ft >= A.seg.T) {
          const lx = A.seg.x0 + A.seg.vx * A.seg.T;
          if (tri && A.k < 2) { A.ph = "contact"; A.ct = 0; A.lx = lx; if (A.pre) contact(0.45); }
          else { const adj = A.land == null ? -0.25 : A.land; A.landX = lx + adj; A.mark = A.foul ? null : lx + adj - B; endAtt(); }
        }
        return;
      }
      if (A.ph === "contact") { A.ct += dt * 0.6; if (A.ct > 0.3) { S.flash("STUMBLE", "#ffb703", 0.6); contact(0); } return; }
      if (A.ph === "show" && A.t > 2.0) { att++; if (att >= n) finish(); else newAtt(); }
    };
    G.down = (id) => {
      if (G.done) return;
      if (A.ph === "run") {
        if (id === "L" || id === "R") tap(A, id, vmax);
        else if (id === "A" && A.x > 8) {
          A.to = A.x; A.foul = A.x > B;
          if (A.foul) S.flash("OVER THE BOARD", "#ff5a5a", 0.9);
          else if (B - A.x < 0.25) S.flash("ON THE BOARD", "#7CFC8A", 0.6);
          if (tri) launch(A.v * 0.9, TA[0], A.to); else { A.ph = "angle"; A.ang = 8; }
        }
        return;
      }
      if (id !== "A") return;
      if (A.ph === "air") {
        const u = A.ft / A.seg.T;
        if (tri && A.k < 2) { if (u > 0.75) A.pre = true; return; }
        if (A.land != null) return;
        const du = u - 0.86;
        A.land = Math.abs(du) <= lw ? 0.3 * (1 - (Math.abs(du) / lw) * 0.6) : du < 0 ? -0.12 : -0.08;
        if (A.land > 0.2) S.flash("GREAT LANDING", "#7CFC8A", 0.6);
        return;
      }
      if (A.ph === "contact") contact(cl(1 - Math.abs(A.ct - 0.07) / cw, 0.25, 1));
    };
    G.up = (id) => { if (id === "A" && A.ph === "angle") fly(); };
    G.draw = (c, W, H) => {
      const ppm = Math.min(W / 11, H / 5.2), Y0 = H * 0.74, bh = cl(ppm * 0.7, 10, 40), top = Y0 - bh * 0.6, bot = Y0 + bh * 0.4;
      let ax = A.x, ay = 0, pose = "run";
      if (A.ph === "wait") pose = "stand";
      else if (A.ph === "angle") { ax = A.to; pose = "crouch"; }
      else if (A.ph === "air") { const sg = A.seg, ft = A.ft; ax = sg.x0 + sg.vx * ft; ay = Math.max(0, sg.vy * ft - 0.5 * g * ft * ft); pose = ft / sg.T > 0.7 && (!tri || A.k === 2) ? "land" : "air"; }
      else if (A.ph === "contact") ax = A.lx;
      else if (A.ph === "show") { ax = A.landX != null ? A.landX : A.x; pose = A.landX != null ? "land" : "stand"; }
      const camX = ax - (W * 0.38) / ppm, sx = (wx) => (wx - camX) * ppm;
      bg(c, W, H, camX * ppm, top, false);
      ground(c, W, H, top, bot, "#3e8e41");
      c.fillStyle = "#c4493a"; c.fillRect(sx(-12), top, (PIT + 12) * ppm, bot - top);
      c.fillStyle = "#e9c77b"; c.fillRect(sx(PIT), top, (PEND - PIT) * ppm, bot - top);
      c.fillStyle = "rgba(160,120,60,.35)";
      for (let i = 0; i < 40; i++) c.fillRect(sx(PIT + hash(i) * (PEND - PIT)), top + hash(i + 50) * (bot - top), 2, 2);
      c.fillStyle = "#fff"; c.fillRect(sx(B - 0.2), top, 0.2 * ppm, bot - top);
      c.fillStyle = "#ff6b6b"; c.fillRect(sx(B), top, Math.max(2, 0.08 * ppm), bot - top);
      c.fillStyle = "rgba(255,255,255,.35)";
      for (let m = 0; m < B; m += 5) c.fillRect(sx(m) - 1, top, 2, bot - top);
      for (let m = Math.ceil(PIT - B); m <= PEND - B; m++) { const X = sx(B + m); c.fillStyle = "#fff"; c.fillRect(X - 1, bot, 2, 6); if (m % 2 === 0 || ppm > 40) txt(c, m + "m", X, bot + 14, 11, "#fff", "center"); }
      if (best != null) { const X = sx(B + best); c.fillStyle = "#ff8a3d"; c.beginPath(); c.moveTo(X, top - 2); c.lineTo(X - 6, top - 14); c.lineTo(X + 6, top - 14); c.closePath(); c.fill(); }
      if (A.ph === "show" && A.mark != null) {
        const X = sx(B + A.mark);
        c.fillStyle = "#ffd23f"; c.fillRect(sx(B), bot + 3, X - sx(B), 3);
        txt(c, A.mark.toFixed(2) + " m", X, top - 22, 16, "#ffd23f", "center");
      }
      const h = 1.8 * ppm, X = sx(ax);
      shadow(c, X, Y0, h * 0.18);
      fig(c, X, Y0 - ay * ppm, h, Object.assign({}, ME, { pose, ph: A.rp, lean: 0.25 }));
      txt(c, cfg.n, 12, 20, 16, "#fff");
      txt(c, "Attempt " + Math.min(att + 1, n) + "/" + n, 12, 42, 13, "#cfe3ff");
      txt(c, best != null ? "Best " + best.toFixed(2) + " m" : "Best -", W - 12, 20, 15, "#ffd23f", "right");
      if (A.ph === "run" || A.ph === "wait") { meter(c, 12, 70, Math.min(150, W * 0.35), 9, A.v / vmax, "#ffd23f", "SPEED"); txt(c, Math.max(0, B - A.x).toFixed(1) + " m to the board", W - 12, 42, 13, "#fff", "right"); }
      if (A.ph === "angle" || (A.ph === "air" && !tri && A.ft < 0.3)) dial(c, 16, H - 22, cl(Math.min(W, H) * 0.22, 60, 110), A.ang, opt - band, opt + band);
      if (A.ph === "angle") txt(c, "RELEASE IN THE GREEN", W / 2, H * 0.3, cl(W / 16, 14, 26), "#7CFC8A", "center");
      if (tri && (A.ph === "air" || A.ph === "contact")) txt(c, PN[A.k], W - 12, 42, 16, "#7CFC8A", "right");
      if (A.ph === "contact") txt(c, "JUMP!", X, Y0 - h * 1.3, 22, "#ffd23f", "center");
    };
    return G;
  }

  // ---------- high jump and pole vault
  function High(S, cfg) {
    const s = S.s, hard = S.hard, pole = cfg.m === "pv";
    const Hs = lerp(cfg.top[0], cfg.top[1], s), stepH = Hs * (pole ? 0.06 : 0.05), maxJ = 5;
    const barX = pole ? 26 : 15;
    const vmax = pole ? lerp(cfg.v[0], cfg.v[1], s) : 5.6 + 1.6 * s;
    const ideal = pole ? barX - 4.3 : barX - 1.1, box = barX - 0.3;
    const tol = 0.55 + 0.4 * s - 0.12 * hard, aw = 0.12 + 0.08 * s - 0.03 * hard, dur = pole ? 1.7 : 1.2, RES = 0.62;
    let bar = Math.round(Hs * (pole ? 0.88 : 0.9) * 100) / 100, jumps = 0, miss = 0, best = 0;
    const log = [];
    const G = {
      name: cfg.n, done: false, score: 0, lines: [],
      hint: pole ? "Run with LEFT and RIGHT (more speed, more height). Tap JUMP on the white mark to plant the pole, then tap JUMP again at the top to push off."
        : "The run-up is automatic. Tap JUMP on the white take-off mark, then tap JUMP again at the top of the jump to arch over the bar.",
      btns: pole ? [["L", "LEFT"], ["A", "JUMP", "#e07a1f", 1.2], ["R", "RIGHT"]] : [["A", "JUMP", "#e07a1f"]],
    };
    const fresh = () => ({ ph: "wait", t: 0, x: 0, v: pole ? 0 : vmax * 0.5, last: "", rp: 0, to: 0, q1: 0, q2: null, base: 0, peak: 0, u: 0, res: null, knock: false, fall: 0 });
    let A = fresh();
    const newAtt = () => { A = fresh(); S.flash("Bar " + bar.toFixed(2) + " m" + (miss ? " · try " + (miss + 1) : ""), "#ffffff", 1.0); };
    const finish = () => {
      G.done = true;
      G.score = best ? cl((best / Hs - 0.8) / 0.2, 0, 1) : 0;
      G.lines = [`${cfg.n}: ${best ? best.toFixed(2) + " m" : "no height"} (${log.join(", ")})`];
    };
    const next = () => {
      jumps++;
      if (A.res) { best = bar; log.push(bar.toFixed(2) + " O"); bar = Math.round((bar + stepH) * 100) / 100; miss = 0; }
      else { miss++; log.push(bar.toFixed(2) + " X"); }
      if (miss >= 3 || jumps >= maxJ) finish(); else newAtt();
    };
    G.start = () => newAtt();
    G._ = () => ({ A, ideal, bar, Hs });
    G.update = (dt) => {
      if (G.done) return;
      A.t += dt;
      if (A.knock) A.fall = Math.min(1, A.fall + dt * 2);
      if (A.ph === "wait") { if (A.t > 1.0) A.ph = "run"; return; }
      if (A.ph === "run") {
        if (pole) A.v -= A.v * 0.18 * dt; else A.v = Math.min(vmax, A.v + vmax * 0.6 * dt);
        A.x += A.v * dt; A.rp += (A.v * dt * 2 * PI) / 3.8;
        if (A.x > (pole ? barX - 2.5 : barX - 0.2)) { S.flash("BALK", "#ff5a5a", 0.9); A.res = false; A.ph = "show"; A.t = 0; }
        return;
      }
      if (A.ph === "air") {
        A.u += dt / dur;
        if (A.u >= RES && A.res == null) {
          A.res = A.peak >= bar;
          if (!A.res) { A.knock = true; S.flash("BAR DOWN", "#ff5a5a", 0.9); }
        }
        if (A.u >= 1) { A.u = 1; A.ph = "show"; A.t = 0; if (A.res) S.flash("CLEARED " + bar.toFixed(2), "#7CFC8A", 1.0); }
        return;
      }
      if (A.ph === "show" && A.t > 1.5) next();
    };
    G.down = (id) => {
      if (G.done) return;
      if (A.ph === "run") {
        if (pole && (id === "L" || id === "R")) tap(A, id, vmax);
        else if (id === "A" && A.x > 3) {
          const dx = A.x - ideal, spd = pole ? cl(A.v / vmax, 0, 1) : 1;
          A.q1 = cl(1 - Math.abs(dx) / tol, 0, 1);
          A.base = pole ? Hs * (0.8 + 0.1 * spd + 0.07 * A.q1) : Hs * (0.9 + 0.07 * A.q1);
          A.peak = A.base; A.to = A.x; A.ph = "air"; A.u = 0;
          S.flash(A.q1 > 0.85 ? "PERFECT TAKE-OFF" : A.q1 > 0.5 ? "OK TAKE-OFF" : dx < 0 ? "TOO EARLY" : "TOO LATE", A.q1 > 0.5 ? "#7CFC8A" : "#ffb703", 0.6);
        }
        return;
      }
      if (A.ph === "air" && id === "A" && A.q2 == null && A.u < RES) {
        A.q2 = cl(1 - Math.abs(A.u - 0.5) / aw, 0, 1);
        A.peak = A.base + 0.05 * Hs * A.q2;
        if (A.q2 > 0.8) S.flash(pole ? "PUSH OFF!" : "ARCH!", "#7CFC8A", 0.5);
      }
    };
    G.up = () => {};
    G.draw = (c, W, H) => {
      const ppm = Math.min(W / (pole ? 16 : 12), (H * 0.74 - 50) / (pole ? 7 : 3.2)), Y0 = H * 0.74, bh = cl(ppm * 0.7, 10, 40), top = Y0 - bh * 0.6, bot = Y0 + bh * 0.4;
      const h = 1.8 * ppm;
      let ax = A.x, cy = null, rot = 0, pose = A.ph === "wait" ? "stand" : "run";
      if (A.ph === "air" || (A.ph === "show" && A.u > 0)) {
        const u = A.u, b0 = lerp(0.85, pole ? 0.75 : 0.6, u);
        ax = u < 0.5 ? lerp(A.to, barX, u / 0.5) : lerp(barX, barX + (pole ? 2.2 : 1.6), (u - 0.5) / 0.5);
        cy = b0 + (A.peak + 0.08 - lerp(0.85, pole ? 0.75 : 0.6, 0.5)) * Math.sin(PI * u);
        rot = pole ? PI * 0.95 * cl(u * 1.4, 0, 1) - (u > 0.75 ? (u - 0.75) * 2.4 : 0) : PI * 0.55 * cl(u * 1.6, 0, 1);
        pose = pole && u < 0.4 ? "air" : "stand";
      }
      const fx = A.ph === "air" || A.ph === "show" ? Math.max(ax, barX - 2) : ax;
      const camX = fx - (W * 0.45) / ppm, sx = (wx) => (wx - camX) * ppm, Y = (m) => Y0 - m * ppm;
      bg(c, W, H, camX * ppm, top, false);
      ground(c, W, H, top, bot, "#c4493a");
      c.fillStyle = "#fff";
      if (pole) { c.fillStyle = "#222"; c.fillRect(sx(box) - ppm * 0.25, top, ppm * 0.5, bot - top); c.fillStyle = "#fff"; }
      c.fillRect(sx(ideal) - 2, top, 4, bot - top);
      const mh = pole ? 0.8 : 0.6;
      c.fillStyle = "#1e5aa8"; c.fillRect(sx(barX - 0.2), Y(mh), 3.4 * ppm, mh * ppm);
      c.fillStyle = "#3f7fd6"; c.fillRect(sx(barX - 0.2) + ppm * 0.12, Y(mh) - ppm * 0.18, 3.4 * ppm, ppm * 0.18);
      const PX = sx(barX), bdx = ppm * 0.18, bdy = ppm * 0.3, by = Y(bar);
      c.fillStyle = "#cfd6df"; c.fillRect(PX + bdx - 2, Y(bar + 0.45) - bdy, 4, (bar + 0.45) * ppm); c.fillRect(PX - 2, Y(bar + 0.45), 4, (bar + 0.45) * ppm);
      c.lineCap = "round"; c.lineWidth = Math.max(3, ppm * 0.07);
      if (A.knock) {
        const f = A.fall, yy = lerp(by, Y0 - 3, f);
        c.strokeStyle = "#ffd23f"; c.beginPath(); c.moveTo(PX, yy); c.lineTo(PX + bdx + ppm * 0.4 * f, yy - bdy * (1 - f)); c.stroke();
      } else { c.strokeStyle = "#ffd23f"; c.beginPath(); c.moveTo(PX, by); c.lineTo(PX + bdx, by - bdy); c.stroke(); }
      txt(c, bar.toFixed(2) + " m", PX + bdx + 8, by - bdy, 13, "#fff");
      const X = sx(ax);
      if (cy == null) {
        shadow(c, X, Y0, h * 0.18);
        if (pole) { const hx = X + h * 0.05, hy = Y0 - h * 0.62; c.strokeStyle = "#e8e8e8"; c.lineWidth = Math.max(2, ppm * 0.05); c.beginPath(); c.moveTo(hx - ppm * 0.8 * Math.cos(0.3), hy + ppm * 0.8 * Math.sin(0.3)); c.lineTo(hx + 3.8 * ppm * Math.cos(0.3), hy - 3.8 * ppm * Math.sin(0.3)); c.stroke(); }
        fig(c, X, Y0, h, Object.assign({}, ME, { pose, ph: A.rp, lean: 0.2 }));
      } else {
        const HY = Y(cy);
        if (pole) {
          c.strokeStyle = "#e8e8e8"; c.lineWidth = Math.max(2, ppm * 0.05);
          const bxs = sx(box);
          c.beginPath();
          if (A.u < 0.55) { const bend = 0.8 * ppm * Math.sin((PI * A.u) / 0.55) * (1 - A.u); c.moveTo(bxs, Y0); c.quadraticCurveTo((bxs + X) / 2 - bend, (Y0 + HY) / 2 - bend * 0.5, X, HY - h * 0.15); }
          else { const a = lerp(PI / 2, PI * 0.8, cl((A.u - 0.55) / 0.45, 0, 1)); c.moveTo(bxs, Y0); c.lineTo(bxs + 4.6 * ppm * Math.cos(a), Y0 - 4.6 * ppm * Math.sin(a)); }
          c.stroke();
        }
        shadow(c, X, Y0, h * 0.14);
        fig(c, X, HY + h * 0.47, h, Object.assign({}, ME, { pose, rot, ph: 0 }));
      }
      txt(c, cfg.n, 12, 20, 16, "#fff");
      txt(c, "Jump " + Math.min(jumps + 1, maxJ) + "/" + maxJ + (miss ? " · misses " + miss : ""), 12, 42, 13, "#cfe3ff");
      txt(c, best ? "Best " + best.toFixed(2) + " m" : "Best -", W - 12, 20, 15, "#ffd23f", "right");
      if (pole && (A.ph === "run" || A.ph === "wait")) meter(c, 12, 70, Math.min(150, W * 0.35), 9, A.v / vmax, "#ffd23f", "SPEED");
      if (A.ph === "air" && A.u < RES && A.q2 == null && A.u > 0.3) txt(c, "TAP!", W / 2, H * 0.3, cl(W / 12, 18, 34), "#ffd23f", "center");
    };
    return G;
  }

  // ---------- throws
  function Throw(S, cfg) {
    const s = S.s, hard = S.hard, imp = cfg.imp, jav = imp === "jav", n = S.attempts;
    const vrel = lerp(cfg.rv[0], cfg.rv[1], s);
    const g = 9.81 * (imp === "disc" ? 0.9 : jav ? 0.95 : 1), h0 = imp === "shot" ? 2.1 : 1.9;
    const rate = 55 * (1.15 - 0.3 * s) * (1 + 0.25 * hard), LINE = jav ? 22 : 0, runV = 6 + 2.5 * s;
    const rng = (v, a) => { const vx = v * Math.cos(a * RAD), vy = v * Math.sin(a * RAD); return (vx * (vy + Math.sqrt(vy * vy + 2 * g * h0))) / g; };
    let opt = 40;
    for (let a = 20; a <= 55; a++) if (rng(vrel, a) > rng(vrel, opt)) opt = a;
    const ideal = rng(vrel, opt), band = hard ? 3 : 5;
    const G = {
      name: cfg.n, done: false, score: 0, lines: [],
      hint: jav ? "Run with LEFT and RIGHT. Before the white line, hold THROW to raise the angle and release in the green."
        : "Spin up with LEFT and RIGHT to build power, then hold THROW to raise the angle and release in the green.",
      btns: [["L", "LEFT"], ["A", "THROW", "#e07a1f", 1.2], ["R", "RIGHT"]],
    };
    let att = 0, best = null, bestS = 0;
    const marks = [];
    const fresh = () => ({ ph: "wait", t: 0, x: jav ? 0 : -1.07, v: 0, p: 0, last: "", rp: 0, spin: 0, ang: 5, foul: false, f: null, d: null, z: 0, trail: [] });
    let A = fresh();
    const newAtt = () => { A = fresh(); S.flash("Attempt " + (att + 1) + "/" + n, "#fff", 0.9); };
    const release = () => {
      if (A.ph !== "angle") return;
      const v0 = vrel * (0.5 + 0.5 * A.p), rx = jav ? A.x + 0.5 : 0;
      if (jav && A.x > LINE) A.foul = true;
      A.f = { x0: rx, vx: v0 * Math.cos(A.ang * RAD), vy: v0 * Math.sin(A.ang * RAD), ft: 0, T: 0 };
      A.f.T = (A.f.vy + Math.sqrt(A.f.vy * A.f.vy + 2 * g * h0)) / g;
      A.ph = "fly"; A.t = 0;
      const da = Math.abs(A.ang - opt);
      S.flash(da <= band ? "GREAT ANGLE" : A.ang < opt ? "TOO FLAT" : "TOO HIGH", da <= band ? "#7CFC8A" : "#ffb703", 0.7);
    };
    const endAtt = () => {
      A.ph = "show"; A.t = 0;
      let sc = 0;
      if (A.foul || A.d == null) { marks.push("X"); S.flash("FOUL", "#ff5a5a", 1.4); }
      else { marks.push(A.d.toFixed(2)); sc = cl((A.d / ideal - 0.6) / 0.4, 0, 1); if (best == null || A.d > best) best = A.d; S.flash(A.d.toFixed(2) + " m", "#ffffff", 1.6); }
      bestS = Math.max(bestS, sc);
    };
    const finish = () => { G.done = true; G.score = bestS; G.lines = [`${cfg.n}: ${best != null ? best.toFixed(2) + " m" : "no valid throw"} (${marks.join(", ")})`]; };
    const ipos = () => { const f = A.f, ft = Math.min(f.ft, f.T); return [f.x0 + f.vx * ft, Math.max(0, h0 + f.vy * ft - 0.5 * g * ft * ft), Math.atan2(f.vy - g * ft, f.vx)]; };
    G.start = () => newAtt();
    G._ = () => ({ A, opt, LINE });
    G.update = (dt) => {
      if (G.done) return;
      A.t += dt;
      if (A.ph === "wait") { if (A.t > 0.9) { A.ph = "power"; A.t = 0; } return; }
      if (A.ph === "power") {
        if (jav) {
          A.v -= A.v * 0.18 * dt; A.x += A.v * dt; A.rp += (A.v * dt * 2 * PI) / 3.8; A.p = cl(A.v / runV, 0, 1);
          if (A.x > LINE + 0.3) { A.foul = true; endAtt(); }
        } else {
          A.p = Math.max(0, A.p - A.p * 0.25 * dt); A.spin += (2 + 9 * A.p) * dt;
          if (A.t > 4.5) { A.ph = "angle"; S.flash("HOLD THROW!", "#ffd23f", 0.8); }
        }
        return;
      }
      if (A.ph === "angle") {
        A.ang = Math.min(75, A.ang + rate * dt);
        if (jav) { A.v *= 1 - 3 * dt; A.x += A.v * dt * 0.25; } else A.spin += (2 + 9 * A.p) * dt * 0.5;
        if (A.ang >= 75) release();
        return;
      }
      if (A.ph === "fly") {
        A.f.ft += dt; A.z = Math.min(1, A.z + dt * 1.5);
        const p = ipos();
        A.trail.push([p[0], p[1]]); if (A.trail.length > 26) A.trail.shift();
        if (A.f.ft >= A.f.T) { A.d = A.foul ? null : A.f.x0 + A.f.vx * A.f.T - LINE; endAtt(); }
        return;
      }
      if (A.ph === "show" && A.t > 2.2) { att++; if (att >= n) finish(); else newAtt(); }
    };
    G.down = (id) => {
      if (G.done || A.ph !== "power") return;
      if (id === "L" || id === "R") {
        if (jav) tap(A, id, runV);
        else if (id === A.last) A.p *= 0.92;
        else { A.last = id; A.p = Math.min(1, A.p + (1.12 - A.p) * 0.2); }
      } else if (id === "A") { A.ph = "angle"; A.ang = 5; }
    };
    G.up = (id) => { if (id === "A") release(); };
    G.draw = (c, W, H) => {
      const ppm0 = Math.min(W / 11, H / 5.2), ppmF = Math.min(ppm0, W / (imp === "shot" ? 14 : 28));
      const flying = A.f && (A.ph === "fly" || A.ph === "show"), z = flying ? A.z : 0, ppm = lerp(ppm0, ppmF, z);
      const Y0 = H * 0.74, bh = cl(ppm * 0.7, 8, 40), top = Y0 - bh * 0.6, bot = Y0 + bh * 0.4;
      const ip = flying ? ipos() : null;
      const camX = lerp(A.x - (W * 0.35) / ppm, (ip ? ip[0] : A.x) - (W * 0.55) / ppm, z), sx = (wx) => (wx - camX) * ppm, Y = (m) => Y0 - m * ppm;
      bg(c, W, H, camX * ppm, top, false);
      ground(c, W, H, top, bot, "#3e8e41");
      if (jav) { c.fillStyle = "#c4493a"; c.fillRect(sx(-10), top, (LINE + 10) * ppm, bot - top); }
      else { c.fillStyle = "#9aa3ad"; c.fillRect(sx(-2.14), top, 2.14 * ppm, bot - top); c.fillStyle = "#fff"; c.fillRect(sx(0), top - ppm * 0.1, Math.max(3, ppm * 0.11), bot - top + ppm * 0.1); }
      c.fillStyle = "#fff"; if (jav) c.fillRect(sx(LINE) - 2, top, 4, bot - top);
      const st = imp === "shot" ? 1 : 5, lab = imp === "shot" ? 5 : 10;
      for (let m = Math.max(st, Math.ceil((camX - LINE) / st) * st); LINE + m < camX + W / ppm + st; m += st) {
        const X = sx(LINE + m);
        c.fillStyle = m % lab === 0 ? "rgba(255,255,255,.7)" : "rgba(255,255,255,.3)"; c.fillRect(X - 1, top, 2, bot - top);
        if (m % lab === 0) txt(c, m + "m", X, bot + 13, 12, "#fff", "center");
      }
      if (imp === "disc") {
        c.strokeStyle = "rgba(20,20,20,.45)"; c.lineWidth = 1;
        const x0 = sx(-3.3), x1 = sx(0.6), y0 = Y(4.5);
        for (let xx = x0; xx <= x1; xx += Math.max(5, ppm * 0.25)) { c.beginPath(); c.moveTo(xx, y0); c.lineTo(xx, Y0); c.stroke(); }
        for (let yy = y0; yy <= Y0; yy += Math.max(5, ppm * 0.25)) { c.beginPath(); c.moveTo(x0, yy); c.lineTo(x1, yy); c.stroke(); }
        c.fillStyle = "#333"; c.fillRect(x0 - 2, y0, 4, Y0 - y0); c.fillRect(x1 - 2, y0, 4, Y0 - y0);
      }
      marks.forEach((m) => { if (m === "X") return; const X = sx(LINE + Number(m)); c.fillStyle = "#ff8a3d"; c.fillRect(X - 1, top - 14, 2, 14); c.fillRect(X, top - 14, 8, 6); });
      const h = 1.8 * ppm, X = sx(A.x);
      shadow(c, X, Y0, h * 0.18);
      let pose = "throw", arm = -2.5, lean = 0.05, sxv = null, rp = 0;
      if (A.ph === "wait") pose = "stand";
      else if (A.ph === "power") { if (jav) { pose = "run"; rp = A.rp; } else { const cs = Math.cos(A.spin); sxv = Math.sign(cs || 1) * Math.max(0.18, Math.abs(cs)); arm = imp === "disc" ? -1.6 + Math.sin(A.spin) * 1.2 : -2.6; } }
      else if (A.ph === "angle") { arm = -2.7; lean = -0.25; }
      else { arm = 1.6; lean = 0.4; }
      fig(c, X, Y0, h, Object.assign({}, ME, { pose, arm, lean, sx: sxv, ph: rp }));
      if (!flying && A.ph !== "show") {
        if (jav) {
          const aa = A.ph === "angle" ? A.ang * RAD : 0.2;
          implG(c, imp, X - h * 0.05, Y0 - h * 0.85, ppm, aa);
        } else implG(c, imp, X + (sxv == null ? h * 0.08 : sxv * h * 0.2), Y0 - h * (imp === "shot" ? 0.88 : 0.65), ppm, 0);
      }
      if (flying) {
        c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 2; c.setLineDash([4, 5]);
        c.beginPath(); A.trail.forEach((p, i) => (i ? c.lineTo(sx(p[0]), Y(p[1])) : c.moveTo(sx(p[0]), Y(p[1])))); c.stroke(); c.setLineDash([]);
        implG(c, imp, sx(ip[0]), Y(ip[1]), ppm, ip[2]);
        txt(c, Math.max(0, ip[0] - LINE).toFixed(1) + " m", W - 12, 42, 15, "#fff", "right");
        if (A.ph === "show" && A.d != null) {
          const LX = sx(LINE + A.d);
          c.fillStyle = "#ffd23f"; c.fillRect(sx(LINE), bot + 3, LX - sx(LINE), 3);
          c.fillStyle = "#ffd23f"; c.fillRect(LX - 1, top - 20, 3, 20); c.fillRect(LX + 2, top - 20, 10, 8);
          txt(c, A.d.toFixed(2) + " m", LX, top - 32, 16, "#ffd23f", "center");
        }
      }
      txt(c, cfg.n, 12, 20, 16, "#fff");
      txt(c, "Attempt " + Math.min(att + 1, n) + "/" + n, 12, 42, 13, "#cfe3ff");
      txt(c, best != null ? "Best " + best.toFixed(2) + " m" : "Best -", W - 12, 20, 15, "#ffd23f", "right");
      if (A.ph === "power" || A.ph === "angle" || A.ph === "wait") meter(c, 12, 70, Math.min(150, W * 0.35), 9, A.p, "#ff8a3d", "POWER");
      if (jav && A.ph === "power") txt(c, Math.max(0, LINE - A.x).toFixed(1) + " m to the line", W - 12, 42, 13, "#fff", "right");
      if (A.ph === "angle") { dial(c, 16, H - 22, cl(Math.min(W, H) * 0.22, 60, 110), A.ang, opt - band, opt + band); txt(c, "RELEASE IN THE GREEN", W / 2, H * 0.3, cl(W / 16, 14, 26), "#7CFC8A", "center"); }
    };
    return G;
  }

  const MAKE = { sprint: Race, hurdle: Race, mid: Distance, lj: Jump, tj: Jump, hj: High, pv: High, throw: Throw };
  const KEYS = { ArrowLeft: "L", KeyZ: "L", KeyA: "L", ArrowRight: "R", KeyX: "R", KeyD: "R", Space: "A", ArrowUp: "A", KeyW: "A", ArrowDown: "B", KeyC: "B", KeyS: "B" };
  const KEYHINT = { L: "← / Z", R: "→ / X", A: "Space", B: "↓ / C" };

  // ---------- session: overlay, buttons, keys, loop, intro / countdown / result
  function run(evId, opts, cb) {
    const s = SK(opts.ovr), hard = opts.hard ? 1 : 0, top = EV[evId];
    const seq = top.m === "multi" ? top.seq : [evId];
    const attempts = seq.length > 1 ? 1 : cl(Math.round(Number(opts.reps) || 2), 1, 3);
    const lowEnd = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3;
    const fine = !!(window.matchMedia && window.matchMedia("(pointer: fine)").matches);
    let W = 0, H = 0, dpr = 1, raf = 0, last = 0, hintT = 0, dead = false, called = false, state = "intro", cd = 0, game = null, idx = 0, panelAct = null, btns = {}, fit = null;
    const scores = [], lines = [], held = {}, flashes = [];
    const el = (tag, css, text) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; };
    const root = el("div", "position:fixed;left:0;top:0;right:0;bottom:0;z-index:99999;background:#0b1220;display:flex;flex-direction:column;color:#fff;font-family:system-ui,-apple-system,Segoe UI,sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;overscroll-behavior:none");
    document.body.appendChild(root);
    let onKey = null, unlisten = null;
    let lastInfo = null;
    const close = (g, info) => {
      if (dead) return;
      dead = true;
      BGC.key = ""; BGC.L = null; bgDpr = 1;
      try { cancelAnimationFrame(raf); } catch (e) {}
      if (unlisten) { try { unlisten(); } catch (e) {} }
      if (onKey) { window.removeEventListener("keydown", onKey, true); window.removeEventListener("keyup", onKey, true); }
      try { root.remove(); } catch (e) {}
      if (!called) { called = true; if (cb) cb(g, info); }
    };
    try {
      const bar = el("div", "display:flex;align-items:center;gap:10px;padding:8px 12px;padding-top:max(8px,env(safe-area-inset-top))");
      const tb = el("div", "flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-weight:800;font-size:15px", opts.title || top.n);
      const skip = el("button", "border:0;border-radius:10px;background:rgba(255,255,255,.14);color:#fff;font:700 13px system-ui,sans-serif;padding:9px 14px;min-height:40px;min-width:60px;touch-action:manipulation;cursor:pointer", "Skip");
      bar.appendChild(tb); bar.appendChild(skip);
      const wrap = el("div", "flex:1;position:relative;min-height:0;overflow:hidden");
      const cv = el("canvas", "position:absolute;left:0;top:0;width:100%;height:100%;display:block;touch-action:none");
      const panel = el("div", "position:absolute;left:0;top:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;background:rgba(6,10,18,.55)");
      wrap.appendChild(cv); wrap.appendChild(panel);
      const ctrl = el("div", "display:flex;gap:10px;padding:10px 12px;padding-bottom:max(10px,env(safe-area-inset-bottom));height:clamp(86px,19vh,150px);box-sizing:border-box;visibility:hidden");
      root.appendChild(bar); root.appendChild(wrap); root.appendChild(ctrl);
      // Android: follow the visible viewport (address bar, keyboard, rotation), compact landscape with controls over the game,
      // safe areas for notches, no page scroll / pull-to-refresh behind the game
      const layout = () => {
        const vv = window.visualViewport;
        const vh = Math.round(vv ? vv.height : window.innerHeight), vw = Math.round(vv ? vv.width : window.innerWidth);
        root.style.left = (vv ? vv.offsetLeft : 0) + "px"; root.style.top = (vv ? vv.offsetTop : 0) + "px";
        root.style.right = "auto"; root.style.bottom = "auto"; root.style.width = vw + "px"; root.style.height = vh + "px";
        root.style.paddingLeft = "env(safe-area-inset-left)"; root.style.paddingRight = "env(safe-area-inset-right)";
        if (vw > vh && vh < 560) {
          ctrl.style.position = "absolute"; ctrl.style.left = "0"; ctrl.style.right = "0"; ctrl.style.bottom = "0";
          ctrl.style.height = "clamp(64px,30vh,110px)"; ctrl.style.opacity = ".72"; ctrl.style.padding = "6px 12px max(6px,env(safe-area-inset-bottom)) 12px";
          bar.style.padding = "3px 12px";
        } else {
          ctrl.style.position = ""; ctrl.style.left = ""; ctrl.style.right = ""; ctrl.style.bottom = "";
          ctrl.style.height = "clamp(86px,19vh,150px)"; ctrl.style.opacity = ""; ctrl.style.padding = "10px 12px max(10px,env(safe-area-inset-bottom)) 12px";
          bar.style.padding = "8px 12px"; bar.style.paddingTop = "max(8px,env(safe-area-inset-top))";
        }
        fit && fit();
      };
      const noScroll = (e) => e.preventDefault();
      const prevOv = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      root.addEventListener("touchmove", noScroll, { passive: false });
      window.addEventListener("resize", layout); window.addEventListener("orientationchange", layout);
      if (window.visualViewport) { window.visualViewport.addEventListener("resize", layout); window.visualViewport.addEventListener("scroll", layout); }
      unlisten = () => {
        window.removeEventListener("resize", layout); window.removeEventListener("orientationchange", layout);
        if (window.visualViewport) { window.visualViewport.removeEventListener("resize", layout); window.visualViewport.removeEventListener("scroll", layout); }
        document.body.style.overflow = prevOv;
      };
      layout();
      const c = cv.getContext("2d");
      if (!c) throw new Error("no canvas");
      const flash = (t, col, d) => { flashes.push({ s: t, c: col, d: d || 0.8, t: 0 }); if (flashes.length > 2) flashes.shift(); };
      const press = (id) => {
        if (held[id] || !btns[id]) return;
        held[id] = true;
        btns[id].style.transform = "translateY(3px) scale(.98)"; btns[id].style.filter = "brightness(1.25)";
        if (state === "play" && game) game.down(id);
      };
      const release = (id) => {
        if (!held[id]) return;
        held[id] = false;
        if (btns[id]) { btns[id].style.transform = ""; btns[id].style.filter = ""; }
        if (state === "play" && game) game.up(id);
      };
      const releaseAll = () => Object.keys(held).forEach(release);
      // the screen itself is a controller: lower part = LEFT / RIGHT halves, upper band = JUMP (or the event's action)
      const enabled = (id) => !!btns[id] && btns[id].style.opacity !== ".35";
      const zoneAt = (x, y) => {
        const a = enabled("A"), lr = enabled("L") && enabled("R");
        if (lr && a) return y < H * 0.36 ? "A" : x < W / 2 ? "L" : "R";
        if (lr) return x < W / 2 ? "L" : "R";
        if (a) return "A";
        return null;
      };
      const touches = {};
      const tdown = (e) => {
        if (state !== "play" && state !== "count") return;
        e.preventDefault();
        const r = cv.getBoundingClientRect();
        const id = zoneAt(e.clientX - r.left, e.clientY - r.top);
        if (!id) return;
        try { cv.setPointerCapture(e.pointerId); } catch (x) {}
        touches[e.pointerId] = id;
        press(id);
      };
      const tup = (e) => { const id = touches[e.pointerId]; if (id) { delete touches[e.pointerId]; release(id); } };
      const setButtons = (list) => {
        releaseAll();
        ctrl.innerHTML = ""; btns = {};
        list.forEach(([id, label, col, fx]) => {
          const b = el("button", `flex:${fx || 1};min-width:0;border:0;border-radius:16px;background:${col || "#2a6f97"};color:#fff;font:800 clamp(15px,4.6vw,22px) system-ui,sans-serif;letter-spacing:.04em;touch-action:none;box-shadow:0 4px 0 rgba(0,0,0,.35);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;-webkit-user-select:none;user-select:none`);
          b.appendChild(el("span", "", label));
          if (fine) b.appendChild(el("span", "font-size:11px;font-weight:600;opacity:.7", KEYHINT[id]));
          b.addEventListener("pointerdown", (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} press(id); });
          const up = () => release(id);
          b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up); b.addEventListener("lostpointercapture", up);
          b.addEventListener("contextmenu", (e) => e.preventDefault());
          ctrl.appendChild(b); btns[id] = b;
        });
      };
      const S = {
        s, hard, attempts, flash, acc: Number.isFinite(opts.acc) ? opts.acc : null, end: Number.isFinite(opts.end) ? opts.end : null, rivals: Array.isArray(opts.rivals) && opts.rivals.length ? opts.rivals : null,
        dim: (id, on) => { if (btns[id]) btns[id].style.opacity = on ? ".35" : "1"; },
      };
      const make = (id) => { const cf = EV[id]; return MAKE[cf.m](S, cf); };
      const card = (title, body, btnTxt, act, whole, big) => {
        panel.innerHTML = ""; panel.style.display = "flex";
        const k = el("div", "background:#121a28;border-radius:18px;padding:20px 18px;max-width:360px;width:100%;box-sizing:border-box;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.5);max-height:100%;overflow:auto");
        k.appendChild(el("div", "font-size:20px;font-weight:800;margin-bottom:8px", title));
        if (big != null) k.appendChild(el("div", `font-size:56px;font-weight:900;line-height:1.1;color:${big >= 80 ? "#7CFC8A" : big >= 55 ? "#ffd23f" : "#ff7b7b"}`, String(big)));
        body.forEach((b) => { if (b) k.appendChild(el("div", "font-size:14px;opacity:.85;line-height:1.45;margin-bottom:6px", b)); });
        const b = el("button", "margin-top:12px;width:100%;border:0;border-radius:12px;background:#ffd23f;color:#111;font:800 17px system-ui,sans-serif;padding:15px;touch-action:manipulation;cursor:pointer", btnTxt);
        k.appendChild(b); panel.appendChild(k);
        panelAct = () => { panelAct = null; panel.style.display = "none"; panel.onpointerdown = null; act(); };
        b.addEventListener("click", (e) => { e.stopPropagation(); if (panelAct) panelAct(); });
        panel.onpointerdown = whole ? (e) => { if (e.target === b) return; e.preventDefault(); if (panelAct) panelAct(); } : null;
      };
      const keysLine = fine ? "Keys: ← → (or Z X) to run, Space to jump / throw / push, ↓ to drink." : "Tap the screen: left half = LEFT, right half = RIGHT, top strip = JUMP. The buttons at the bottom work too.";
      const begin = () => {
        hintT = 0;
        setButtons(game.btns); ctrl.style.visibility = "visible";
        if (game.gun) { state = "play"; if (game.start) game.start(); }
        else { state = "count"; cd = 2.4; }
      };
      const gameOver = () => {
        scores.push(cl(game.score, 0, 1)); lines.push(...game.lines);
        if (seq.length === 1 && game.place != null) lastInfo = { place: game.place, of: game.of };
        idx++;
        releaseAll(); ctrl.style.visibility = "hidden";
        if (idx < seq.length) {
          const prev = game, sc = Math.round(cl(prev.score, 0, 1) * 100);
          game = make(seq[idx]); state = "between";
          card(prev.name + ": " + sc, prev.lines.concat(["Next: " + game.name + ". " + game.hint]), "Next event", begin, true);
        } else {
          state = "result";
          const g = Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100);
          card(opts.title || top.n, [g >= 85 ? "Perfect execution." : g >= 65 ? "Strong effort." : g >= 40 ? "Room to improve." : "Not your day."].concat(lines), "OK", () => close(g, lastInfo), false, g);
        }
      };
      fit = () => {
        const w = wrap.clientWidth, h = wrap.clientHeight, d = Math.min(lowEnd ? 1.5 : 2, window.devicePixelRatio || 1);
        bgDpr = d;
        if (w !== W || h !== H || d !== dpr) { W = w; H = h; dpr = d; cv.width = Math.max(1, Math.round(w * d)); cv.height = Math.max(1, Math.round(h * d)); }
      };
      fit();
      const frame = (ts) => {
        if (dead) return;
        raf = requestAnimationFrame(frame);
        try {
          const dt = last ? Math.min(0.05, Math.max(0, (ts - last) / 1000)) : 1 / 60;
          last = ts;
          if ((!W || !H) && fit) fit();
          if (state === "count") { cd -= dt; if (cd <= 0) { state = "play"; flash("GO!", "#7CFC8A", 0.7); if (game.start) game.start(); } }
          else if (state === "play") { game.update(dt); if (game.done) gameOver(); }
          for (let i = flashes.length - 1; i >= 0; i--) { flashes[i].t += dt; if (flashes[i].t > flashes[i].d) flashes.splice(i, 1); }
          if (!W || !H) return;
          c.setTransform(dpr, 0, 0, dpr, 0, 0);
          c.clearRect(0, 0, W, H);
          game.draw(c, W, H);
          if (state === "play") hintT += dt;
          if ((state === "count" || state === "play") && hintT < 7) {
            const lr = enabled("L") && enabled("R"), a = enabled("A");
            const al = state === "count" ? 0.28 : cl((7 - hintT) / 2.5, 0, 1) * 0.28;
            if (lr || a) {
              c.save(); c.globalAlpha = al; c.strokeStyle = "#ffffff"; c.fillStyle = "#ffffff"; c.lineWidth = 2; c.setLineDash([8, 8]);
              if (lr) { c.beginPath(); c.moveTo(W / 2, a ? H * 0.36 : 0); c.lineTo(W / 2, H); c.stroke(); }
              if (lr && a) { c.beginPath(); c.moveTo(0, H * 0.36); c.lineTo(W, H * 0.36); c.stroke(); }
              c.setLineDash([]);
              const fs = cl(W / 18, 14, 26);
              if (lr) { txt(c, "TAP: LEFT", W * 0.25, H * 0.68, fs, "#ffffff", "center"); txt(c, "TAP: RIGHT", W * 0.75, H * 0.68, fs, "#ffffff", "center"); }
              if (a) txt(c, lr ? "TAP TOP: JUMP" : "TAP ANYWHERE", W / 2, lr ? H * 0.2 : H * 0.5, fs, "#ffd23f", "center");
              c.restore();
            }
          }
          if (state === "count") txt(c, String(Math.max(1, Math.ceil(cd / 0.8))), W / 2, H * 0.4, cl(W / 5, 48, 110), "#ffffff", "center");
          flashes.forEach((f, i) => {
            const a = f.t < 0.12 ? f.t / 0.12 : f.t > f.d - 0.25 ? cl((f.d - f.t) / 0.25, 0, 1) : 1, k = f.t < 0.12 ? 0.6 + (0.4 * f.t) / 0.12 : 1;
            c.globalAlpha = a; txt(c, f.s, W / 2, H * 0.2 + i * 40, cl(W / 12, 20, 44) * k, f.c, "center"); c.globalAlpha = 1;
          });
        } catch (err) {
          if (window.console) console.error("[track-mini]", err);
          close(sim(opts.ovr));
        }
      };
      onKey = (e) => {
        if (dead) return;
        if (e.type === "keydown" && panelAct && (e.code === "Enter" || e.code === "Space" || e.code === "NumpadEnter")) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) panelAct(); return; }
        const id = KEYS[e.code];
        if (!id) return;
        e.preventDefault(); e.stopPropagation();
        if (e.type === "keydown") { if (!e.repeat) press(id); } else release(id);
      };
      window.addEventListener("keydown", onKey, true); window.addEventListener("keyup", onKey, true);
      cv.addEventListener("pointerdown", tdown);
      cv.addEventListener("pointerup", tup); cv.addEventListener("pointercancel", tup); cv.addEventListener("lostpointercapture", tup);
      cv.addEventListener("contextmenu", (e) => e.preventDefault());
      skip.addEventListener("click", () => close(sim(opts.ovr)));
      game = make(seq[0]);
      const g0 = game, body = [];
      if (seq.length > 1) body.push(top.n + ": " + seq.map((id) => EV[id].n).join(", ") + ".", "First: " + g0.name + ". " + g0.hint);
      else body.push(opts.sub || g0.hint);
      if (attempts > 1 && /^(lj|tj|throw)$/.test(top.m)) body.push(attempts + " attempts, the best one counts.");
      body.push(keysLine);
      card(opts.title || top.n, body, "Tap to start", begin, true);
      raf = requestAnimationFrame(frame);
    } catch (e) {
      try { root.remove(); } catch (x) {}
      dead = true;
      throw e;
    }
  }

  function play(kind, opts, cb) {
    opts = opts || {};
    const k = NAMES[kind] ? kind : "sprint";
    const fallback = () => { const g = sim(opts.ovr); if (cb) cb(g); return g; };
    if (typeof document === "undefined" || !document.body || window.FL_TRACK_MINI.auto || typeof requestAnimationFrame !== "function") return fallback();
    const ev = EV[String(opts.ev)] ? String(opts.ev) : DEF[k];
    try { run(ev, opts, cb); } catch (e) { return fallback(); }
    return null;
  }
  window.FL_TRACK_MINI = { play, sim, names: NAMES, auto: false, events: EV, _make: (id, S) => MAKE[EV[id].m](S, EV[id]) };
})();
