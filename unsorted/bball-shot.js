/* Basketball shot minigame: camera behind the shooter, arena drawn in code (no assets, no libraries).
 * Aim (mouse hover / finger drag / arrows) + hold to charge power (mouse, touch or Space) + release.
 * The ball flies with real projectile physics in 3D (meters), projected in perspective; it collides with
 * the rim (a circle), the backboard, the net and the floor. Outcome comes from the physics.
 *
 * FL_BBSHOT.play(opts, cb)  opts = { mode: "finals"|"buzzer"|"freethrow"|"hs"|"practice", title, subtitle,
 *   myTeam:{name,logo,color}, oppTeam:{name,logo,color}, skill 0-100, clutch 0-100, scoreMe, scoreOpp, seconds, shots, seed }
 *   cb(result) once: { made, attempts, points, win (bool|null), perfect, streak, summary, mode, scoreMe, scoreOpp }
 * FL_BBSHOT.simulate(opts) -> same result, no UI (seeded if opts.seed is a number).
 * FL_BBSHOT.open(mode) debug. FL_BBSHOT.close() ends the active game (cb gets a simulated finish). FL_BBSHOT.active().
 * A second play() while one is running closes the first one (its cb gets the simulated result) and starts the new one.
 * UI text is English (i18n done elsewhere). */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.FL_BBSHOT) return;

  const MODES = ["finals", "buzzer", "freethrow", "hs", "practice"];
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const num = (v, d) => (typeof v === "number" && isFinite(v) ? v : d);
  const lerp = (a, b, t) => a + (b - a) * t;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const safeColor = (c, d) => (typeof c === "string" && /^(#[0-9a-fA-F]{3,8}|rgba?\([0-9.,\s%]+\)|hsla?\([0-9.,\s%deg]+\)|[a-zA-Z]{3,20})$/.test(c.trim()) ? c.trim() : d);
  const snd = (n) => {
    try {
      typeof window.play === "function" && window.play(n);
    } catch (e) {}
  };
  const sfx = (name, a) => {
    try {
      const S = window.FL_BBSFX;
      S && typeof S[name] === "function" && S[name](a);
    } catch (e) {}
  };

  function mkRng(seed) {
    if (typeof seed !== "number" || !isFinite(seed)) return Math.random;
    let a = Math.floor(seed) >>> 0 || 1;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ------------------------------------------------------------------ court + ball physics (meters; x right, y up, z from shooter to hoop)
  const PH = {
    g: 9.81, br: 0.12, rimR: 0.2286, tube: 0.011, rimY: 3.05, boardOff: 0.379, boardW: 0.915, boardY0: 2.9, boardY1: 3.97,
    baseOff: 1.575, relX: 0.1, relY: 2.45, relZ: 0.28, vLo: 4.8, vHi: 11.2
  };
  const DIST = { ft: 4.225, mid: 5.6, three: 7.45 };

  function idealSpeed(d, dy, th) {
    const c = Math.cos(th), den = 2 * c * c * (d * Math.tan(th) - dy);
    return den > 0 ? Math.sqrt((PH.g * d * d) / den) : PH.vHi;
  }
  // aimX: lateral meters at the rim, aimY: -1..1 arc (low..high)
  function shotParams(D, aimX, aimY) {
    const th = ((57 + 7 * cl(aimY, -1, 1)) * Math.PI) / 180;
    const hx = aimX - PH.relX, hz = D - PH.relZ, d = Math.hypot(hx, hz);
    const v = idealSpeed(d, PH.rimY - PH.relY, th);
    return { th, hx, hz, d, v, p: cl((v - PH.vLo) / (PH.vHi - PH.vLo), 0, 1) };
  }
  // power error -> effective error: inside the green zone the shot is almost perfect, outside it grows linearly
  const effErr = (e, w) => {
    const a = Math.abs(e);
    return a <= w ? e * 0.08 : Math.sign(e) * (0.08 * w + (a - w) * 0.85);
  };
  function launchBall(D, aimX, aimY, power, zone) {
    const sp = shotParams(D, aimX, aimY);
    const v = PH.vLo + (sp.p + effErr(power - sp.p, zone)) * (PH.vHi - PH.vLo);
    const ch = Math.cos(sp.th) * v;
    return {
      x: PH.relX, y: PH.relY, z: PH.relZ, vx: (ch * sp.hx) / sp.d, vy: Math.sin(sp.th) * v, vz: (ch * sp.hz) / sp.d,
      rot: 0, made: false, inNet: false, rim: 0, rimHard: 0, board: 0, floor: 0, landZ: null, crossZ: null, crossX: 0, D
    };
  }
  // ev(type, strength): "in" | "rim" | "board" | "floor"
  function stepBall(b, dt, ev) {
    const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n, D = b.D, bz = D + PH.boardOff, md = PH.br + PH.tube;
    for (let i = 0; i < n; i++) {
      const py = b.y;
      b.vy -= PH.g * h;
      if (b.inNet) {
        const k = Math.exp(-5 * h), c = Math.min(1, 7 * h);
        b.vx *= k;
        b.vz *= k;
        if (b.vy < -2.6) b.vy += (-2.6 - b.vy) * Math.min(1, 8 * h);
        b.x -= b.x * c;
        b.z -= (b.z - D) * c;
        if (b.y < PH.rimY - 0.5) b.inNet = false;
      }
      b.x += b.vx * h;
      b.y += b.vy * h;
      b.z += b.vz * h;
      b.rot += h * 9;
      if (!b.made && py >= PH.rimY && b.y < PH.rimY && b.vy < 0 && Math.hypot(b.x, b.z - D) < PH.rimR - 0.025) {
        b.made = true;
        b.inNet = true;
        ev("in", 0);
      }
      if (b.crossZ == null && py >= PH.rimY && b.y < PH.rimY && b.vy < 0) (b.crossZ = b.z), (b.crossX = b.x);
      // rim: torus = circle of radius rimR at rimY, tube radius PH.tube
      if (!b.inNet && Math.abs(b.y - PH.rimY) < 0.2) {
        const dx = b.x, dz = b.z - D, hd = Math.hypot(dx, dz);
        if (Math.abs(hd - PH.rimR) < 0.2) {
          const ux = hd > 1e-6 ? dx / hd : 1, uz = hd > 1e-6 ? dz / hd : 0;
          const qx = ux * PH.rimR, qz = D + uz * PH.rimR;
          let nx = b.x - qx, ny = b.y - PH.rimY, nz = b.z - qz;
          const dd = Math.hypot(nx, ny, nz);
          if (dd < md && dd > 1e-6) {
            nx /= dd; ny /= dd; nz /= dd;
            b.x = qx + nx * md;
            b.y = PH.rimY + ny * md;
            b.z = qz + nz * md;
            const vn = b.vx * nx + b.vy * ny + b.vz * nz;
            if (vn < 0) {
              const tx = b.vx - vn * nx, ty = b.vy - vn * ny, tz = b.vz - vn * nz;
              b.vx = tx * 0.86 - vn * 0.55 * nx;
              b.vy = ty * 0.86 - vn * 0.55 * ny;
              b.vz = tz * 0.86 - vn * 0.55 * nz;
              b.rim++;
              b.rimHard = Math.max(b.rimHard, -vn);
              if (-vn > 0.35) ev("rim", -vn);
            }
          }
        }
      }
      // backboard (front face plane)
      if (b.vz > 0 && b.z + PH.br > bz && b.z < bz + 0.06 && Math.abs(b.x) < PH.boardW && b.y > PH.boardY0 - 0.04 && b.y < PH.boardY1 + 0.04) {
        b.z = bz - PH.br;
        ev("board", b.vz);
        b.vz = -b.vz * 0.6;
        b.vx *= 0.9;
        b.vy *= 0.92;
        b.board++;
      }
      // floor
      if (b.y < PH.br) {
        b.y = PH.br;
        if (b.vy < 0) {
          const s = -b.vy;
          b.vy = s < 0.5 ? 0 : s * 0.68;
          b.vx *= 0.86;
          b.vz *= 0.86;
          if (!b.floor) b.landZ = b.z;
          b.floor++;
          if (s > 0.6) ev("floor", s);
        }
      }
      if (b.y <= PH.br + 1e-3 && b.vy === 0) {
        const k = Math.exp(-1.5 * h);
        b.vx *= k;
        b.vz *= k;
      }
    }
  }

  // ------------------------------------------------------------------ options
  function normOpts(opts, rng) {
    const o = opts && typeof opts === "object" ? opts : {};
    const mode = MODES.indexOf(o.mode) >= 0 ? o.mode : "practice";
    const team = (t, defName, defCol) => {
      t = t && typeof t === "object" ? t : {};
      return { name: String(t.name || defName).slice(0, 40), logo: typeof t.logo === "string" ? t.logo : "", color: safeColor(t.color, defCol) };
    };
    const r = {
      mode, skill: cl(num(o.skill, 60), 0, 100), clutch: cl(num(o.clutch, 50), 0, 100),
      myTeam: team(o.myTeam, "You", "#1d6fd8"), oppTeam: team(o.oppTeam, mode === "practice" ? "" : "Opponent", "#c8322b"),
      title: o.title != null ? String(o.title).slice(0, 80) : "", subtitle: o.subtitle != null ? String(o.subtitle).slice(0, 160) : "",
      shots: 0, seconds: 0, scoreMe: null, scoreOpp: null
    };
    const hasMe = typeof o.scoreMe === "number" && isFinite(o.scoreMe), hasOpp = typeof o.scoreOpp === "number" && isFinite(o.scoreOpp);
    const shots = (d, a, b) => Math.round(cl(num(o.shots, d), a, b));
    if (mode === "practice") {
      r.shots = shots(10, 1, 50);
      r.title = r.title || "Shootaround";
    } else if (mode === "freethrow") {
      r.shots = shots(2, 1, 10);
      if (hasMe && hasOpp) (r.scoreMe = Math.round(o.scoreMe)), (r.scoreOpp = Math.round(o.scoreOpp));
      r.title = r.title || "Free throws";
    } else if (mode === "buzzer") {
      r.shots = shots(1, 1, 3);
      r.seconds = cl(num(o.seconds, 3), 1, 10);
      r.scoreOpp = hasOpp ? Math.round(o.scoreOpp) : 88 + Math.floor(rng() * 22);
      r.scoreMe = hasMe ? Math.round(o.scoreMe) : r.scoreOpp - (rng() < 0.6 ? 2 : 1);
      r.title = r.title || "Buzzer beater";
    } else {
      const hs = mode === "hs";
      r.shots = shots(hs ? 4 : 5, 1, 12);
      r.seconds = cl(num(o.seconds, hs ? 40 : 48), 5, 720);
      r.scoreOpp = hasOpp ? Math.round(o.scoreOpp) : hs ? 50 + Math.floor(rng() * 12) : 95 + Math.floor(rng() * 10);
      r.scoreMe = hasMe ? Math.round(o.scoreMe) : r.scoreOpp + Math.floor(rng() * 7) - 4;
      r.title = r.title || (hs ? "State championship" : "The Finals");
    }
    return r;
  }

  // ------------------------------------------------------------------ match engine (shared by play and simulate)
  function makeMatch(o, rng) {
    const m = {
      o, rng, me: o.scoreMe, opp: o.scoreOpp, hasScore: o.scoreMe != null, idx: 0, total: o.shots, extra: 0,
      made: 0, attempts: 0, points: 0, streak: 0, best: 0, oppDone: -1, log: [], over: false
    };
    const ingame = o.mode === "finals" || o.mode === "hs";
    m.clock = () => {
      if (!ingame) return null;
      const per = o.seconds / Math.max(1, m.total);
      return Math.max(0, o.seconds - per * m.idx);
    };
    m.pressure = () => {
      if (o.mode === "practice") return 0;
      const diff = m.hasScore ? Math.abs(m.me - m.opp) : 99;
      const close = diff <= 3 ? 1 : diff <= 6 ? 0.55 : m.hasScore ? 0.2 : 0;
      const late = m.total > 1 ? Math.min(1, m.idx / (m.total - 1)) : 1;
      const base = { freethrow: 0.15, buzzer: 0.6, finals: 0.3, hs: 0.12 }[o.mode];
      const lw = { freethrow: 0.2, buzzer: 0.4, finals: 0.35, hs: 0.2 }[o.mode];
      return cl(base + 0.3 * close + lw * late, 0, 1);
    };
    // next action: {type:"opp"} | {type:"shot", cfg} | {type:"end"}
    m.next = () => {
      if (m.over) return { type: "end" };
      if (m.idx >= m.total) {
        if (ingame && m.me === m.opp && m.extra < 3) {
          m.extra++;
          m.total++;
        } else {
          m.over = true;
          return { type: "end" };
        }
      }
      if (ingame && m.oppDone < m.idx) {
        m.oppDone = m.idx;
        const p = o.mode === "hs" ? 0.3 : 0.5;
        const pts = rng() < p ? (rng() < 0.3 ? 3 : 2) : 0;
        m.opp += pts;
        return { type: "opp", pts };
      }
      return { type: "shot", cfg: m.shotCfg() };
    };
    m.shotCfg = () => {
      let value;
      if (o.mode === "freethrow") value = 1;
      else if (o.mode === "buzzer") value = m.opp - m.me >= 2 ? 3 : 2;
      else if (o.mode === "practice") value = rng() < 0.4 ? 3 : 2;
      else {
        const last = m.idx >= m.total - 1;
        value = last && m.opp - m.me === 3 ? 3 : rng() < 0.3 + 0.2 * (o.skill / 100) ? 3 : 2;
      }
      const p = m.pressure(), sk = o.skill / 100, nerves = p * (1 - o.clutch / 100);
      const dist = value === 1 ? "ft" : value === 3 ? "three" : "mid";
      const distMul = value === 1 ? 1.15 : value === 3 ? 0.85 : 1;
      return {
        value, dist, D: DIST[dist], p,
        zone: cl((0.03 + 0.06 * sk) * distMul * (1 - 0.45 * nerves), 0.02, 0.12), // half width of the green zone (power units 0-1)
        wobble: 0.015 + 0.1 * (1 - sk) + 0.12 * nerves, // aim tremor amplitude (meters at the rim)
        barSpeed: (1 / 0.85) * (1 + 0.35 * p),
        limit: o.mode === "buzzer" ? o.seconds : ingame ? 7 : 0 // real seconds to release (0 = none)
      };
    };
    m.record = (cfg, made, kind) => {
      m.attempts++;
      m.idx++;
      if (made) {
        m.made++;
        m.points += cfg.value;
        if (m.hasScore) m.me += cfg.value;
        m.streak++;
        m.best = Math.max(m.best, m.streak);
      } else m.streak = 0;
      m.log.push({ value: cfg.value, made, kind });
      return { made, kind };
    };
    // probability model for simulated shots (~50% at skill 20, ~70% at 50, ~92% at 90 from mid range, no pressure)
    m.autoShot = (cfg) => {
      const sk = o.skill / 100, adj = cfg.value === 1 ? 0.06 : cfg.value === 3 ? -0.09 : 0;
      const pr = cl(0.36 + 0.62 * sk + adj - 0.14 * cfg.p * (1 - o.clutch / 100), 0.05, 0.97);
      const made = rng() < pr, u = rng();
      const kind = made ? (u < 0.4 + 0.3 * sk ? "swish" : u < 0.85 ? "rimin" : "bank") : u < 0.45 ? "rimout" : u < 0.7 ? "brick" : u < 0.85 ? "short" : "long";
      return m.record(cfg, made, kind);
    };
    m.result = () => {
      let win = null;
      if (o.mode !== "practice" && m.hasScore && (o.mode !== "freethrow" || o.scoreMe != null)) win = m.me > m.opp;
      const pct = m.attempts ? Math.round((100 * m.made) / m.attempts) : 0;
      const vs = o.oppTeam.name ? " vs " + o.oppTeam.name : "";
      let summary;
      if (o.mode === "practice") summary = "Practice: " + m.made + "/" + m.attempts + " (" + pct + "%). Best streak " + m.best + ".";
      else if (o.mode === "freethrow") summary = "Free throws: " + m.made + "/" + m.attempts + "." + (m.hasScore ? " Final " + m.me + "-" + m.opp + (win ? ", you win." : ", you lose.") : "");
      else if (o.mode === "buzzer") summary = m.made ? "Buzzer beater! You win " + m.me + "-" + m.opp + vs + "." : "The last shot doesn't fall. You lose " + m.me + "-" + m.opp + vs + ".";
      else summary = (win ? "You win " : "You lose ") + m.me + "-" + m.opp + vs + ". You made " + m.made + " of " + m.attempts + " shots for " + m.points + " points.";
      return {
        made: m.made, attempts: m.attempts, points: m.points, win, perfect: m.attempts > 0 && m.made === m.attempts, streak: m.best, summary,
        mode: o.mode, scoreMe: m.hasScore ? m.me : null, scoreOpp: m.hasScore ? m.opp : null
      };
    };
    m.autoFinish = () => {
      let guard = 0;
      for (;;) {
        const a = m.next();
        if (a.type === "end" || guard++ > 200) break;
        if (a.type === "shot") m.autoShot(a.cfg);
      }
      return m.result();
    };
    return m;
  }

  function simulate(opts) {
    const rng = mkRng(opts && opts.seed);
    return makeMatch(normOpts(opts, rng), rng).autoFinish();
  }

  // ------------------------------------------------------------------ UI
  const W = 360, H = 560, F = 480, CX = 180, CY = 250, CAMX = -0.22, CAMY = 2.5, CAMZ = -4;
  const GAIN = 2.2, AIMY_PX = 45, RET_DY = 22; // reticle: px per rim-meter multiplier, px per arc unit, offset above the rim
  const CW = W + 80, CH = 380;
  const CSS =
    ".bbs-ov{inset:0;z-index:2147482000;background:#07070c;color:#fff;display:flex;flex-direction:column;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;font-family:inherit}" +
    ".bbs-hud{display:flex;align-items:center;gap:6px;padding:10px 10px 6px;background:rgba(255,255,255,.04)}" +
    ".bbs-tm{flex:1;display:flex;align-items:center;gap:6px;min-width:0}.bbs-tm.opp{flex-direction:row-reverse;text-align:right}" +
    ".bbs-tm img{width:30px;height:30px;object-fit:contain}.bbs-tm .n{font-size:12px;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-bottom:3px solid var(--c);padding-bottom:1px}" +
    ".bbs-tm .s{font-size:24px;font-weight:800;margin-left:auto}.bbs-tm.opp .s{margin-left:0;margin-right:auto}" +
    ".bbs-mid{text-align:center;min-width:86px}.bbs-mid .c{font-size:18px;font-weight:800;font-variant-numeric:tabular-nums}.bbs-mid .i{font-size:11px;opacity:.7}" +
    ".bbs-ttl{text-align:center;font-size:13px;font-weight:700;padding:2px 10px 0;opacity:.9}.bbs-ttl span{display:block;font-weight:400;font-size:11px;opacity:.7}" +
    ".bbs-wrap{flex:1;display:flex;align-items:center;justify-content:center;min-height:0}.bbs-wrap canvas{display:block;cursor:crosshair}" +
    ".bbs-bar{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 12px 14px;font-size:12px;opacity:.85}" +
    ".bbs-btn{background:#2a2f45;color:#fff;border:0;border-radius:10px;padding:8px 14px;font:inherit;font-size:13px;cursor:pointer;flex:none}" +
    ".bbs-end{position:absolute;inset:0;background:rgba(5,6,12,.88);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:24px;text-align:center}" +
    ".bbs-end h2{margin:0;font-size:28px}.bbs-end p{margin:0;font-size:15px;line-height:1.4;max-width:320px;opacity:.9}.bbs-end .st{font-size:13px;opacity:.7}" +
    ".bbs-end .bbs-btn{background:#1f8a3a;font-size:16px;padding:12px 34px;margin-top:8px}";

  let G = null;

  function ensureStyle() {
    if (document.getElementById("bbs-style")) return;
    const st = document.createElement("style");
    st.id = "bbs-style";
    st.textContent = CSS;
    (document.head || document.body).appendChild(st);
  }

  const teamHtml = (t, cls, score) =>
    '<div class="bbs-tm ' + cls + '" style="--c:' + esc(t.color) + '">' + (t.logo ? '<img alt="" src="' + esc(t.logo) + '">' : "") +
    '<span class="n">' + esc(t.name) + '</span><span class="s">' + (score == null ? "" : esc(score)) + "</span></div>";

  const tri01 = (t) => {
    const u = ((t % 2) + 2) % 2;
    return u < 1 ? u : 2 - u;
  };
  const easeOutBack = (t) => {
    const c = 1.7;
    t = cl(t, 0, 1) - 1;
    return 1 + (c + 1) * t * t * t + c * t * t;
  };
  const smooth = (t) => (t = cl(t, 0, 1)) * t * (3 - 2 * t);

  // pre-rendered blurred crowd (drawn once per game)
  function buildCrowd(teamCol) {
    let c, x;
    try {
      c = document.createElement("canvas");
      c.width = CW * 2;
      c.height = CH * 2;
      x = c.getContext && c.getContext("2d");
    } catch (e) {
      return null;
    }
    if (!x) return null;
    const r = mkRng(90210);
    x.setTransform(2, 0, 0, 2, 0, 0);
    const bg = x.createLinearGradient(0, 0, 0, CH);
    bg.addColorStop(0, "#04050a");
    bg.addColorStop(0.45, "#11121e");
    bg.addColorStop(1, "#1c1a24");
    x.fillStyle = bg;
    x.fillRect(0, 0, CW, CH);
    // roof lights
    for (let i = 0; i < 9; i++) {
      x.fillStyle = "rgba(255,244,214," + (0.25 + r() * 0.3) + ")";
      x.fillRect(20 + i * 48 + r() * 10, 4 + r() * 3, 14, 2);
    }
    const shirts = [teamCol, teamCol, teamCol, "#f2c14e", "#f2c14e", "#e8e6df", "#2b2b35", "#1d1d24", "#5a3d8a", "#c0392b", "#3d6fb5", "#8a8a8a"];
    const skins = ["#f1c7a3", "#d9a77d", "#b07650", "#7d4f31", "#4a2e1c"];
    const person = (px, py, rr) => {
      x.fillStyle = shirts[Math.floor(r() * shirts.length)];
      x.beginPath();
      x.ellipse(px, py + rr * 1.35, rr * 1.15, rr * 1.05, 0, 0, Math.PI * 2);
      x.fill();
      if (r() < 0.07) {
        x.strokeStyle = x.fillStyle;
        x.lineWidth = rr * 0.5;
        x.beginPath();
        x.moveTo(px + rr * 0.8, py + rr);
        x.lineTo(px + rr * 1.2, py - rr * 1.4);
        x.stroke();
      }
      x.fillStyle = skins[Math.floor(r() * skins.length)];
      x.beginPath();
      x.arc(px, py, rr * 0.72, 0, Math.PI * 2);
      x.fill();
      if (r() < 0.5) {
        x.fillStyle = "#14100c";
        x.beginPath();
        x.arc(px, py - rr * 0.2, rr * 0.7, Math.PI, Math.PI * 2);
        x.fill();
      }
    };
    const rows = (y0, y1, r0, r1) => {
      for (let y = y0; y < y1; ) {
        const k = (y - y0) / Math.max(1, y1 - y0), rr = lerp(r0, r1, k);
        for (let px = -rr; px < CW + rr; px += rr * (1.9 + r() * 0.6)) person(px + (r() - 0.5) * rr, y + (r() - 0.5) * rr * 0.6, rr * (0.85 + r() * 0.3));
        y += rr * 2.2;
      }
    };
    rows(16, 118, 1.5, 2.6);
    // luxury suites / ad ring
    x.fillStyle = "#0a0b14";
    x.fillRect(0, 120, CW, 22);
    for (let i = 0; i < 11; i++) {
      x.fillStyle = i % 3 === 0 ? teamCol : "#1f2336";
      x.globalAlpha = 0.75;
      x.fillRect(4 + i * 40, 124, 34, 13);
      x.globalAlpha = 1;
      x.fillStyle = "rgba(255,255,255,.55)";
      x.fillRect(10 + i * 40, 129, 18, 2);
    }
    rows(150, CH, 3, 7.5);
    // depth darkening
    const dk = x.createLinearGradient(0, 0, 0, CH);
    dk.addColorStop(0, "rgba(3,4,10,.6)");
    dk.addColorStop(0.5, "rgba(3,4,10,.3)");
    dk.addColorStop(1, "rgba(3,4,10,.15)");
    x.fillStyle = dk;
    x.fillRect(0, 0, CW, CH);
    try {
      if ("filter" in x) {
        const c2 = document.createElement("canvas");
        c2.width = c.width;
        c2.height = c.height;
        const x2 = c2.getContext("2d");
        if (x2) {
          x2.filter = "blur(2.2px)";
          x2.drawImage(c, 0, 0);
          return c2;
        }
      }
    } catch (e) {}
    return c;
  }

  // [perf] vignette and backboard flash baked once as sprites instead of radial gradients every frame
  let VIG = null, FLARE = null;
  function vigSprite() {
    if (VIG) return VIG;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d");
    const vg = x.createRadialGradient(CX, H * 0.45, H * 0.3, CX, H * 0.45, H * 0.75);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.5)");
    x.fillStyle = vg; x.fillRect(0, 0, W, H);
    VIG = c; return c;
  }
  function flareSprite() {
    if (FLARE) return FLARE;
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const x = c.getContext("2d");
    const gl = x.createRadialGradient(64, 64, 1, 64, 64, 64);
    gl.addColorStop(0, "rgba(255,250,210,0.75)"); gl.addColorStop(1, "rgba(255,250,210,0)");
    x.fillStyle = gl; x.fillRect(0, 0, 128, 128);
    FLARE = c; return c;
  }

  function play(opts, cb) {
    if (typeof cb !== "function") cb = opts && typeof opts.onEnd === "function" ? opts.onEnd : null;
    if (G) close();
    if (typeof document === "undefined" || !document.body) {
      const r = simulate(opts);
      try { cb && cb(r); } catch (e) { console.warn("[bbshot] cb", e); }
      return;
    }
    const rng = mkRng(opts && opts.seed);
    const o = normOpts(opts, rng);
    const m = makeMatch(o, rng);
    ensureStyle();
    const host = document.querySelector(".phone") || document.body;
    const ov = document.createElement("div");
    ov.className = "bbs-ov";
    ov.style.position = host === document.body ? "fixed" : "absolute";
    ov.innerHTML =
      '<div class="bbs-hud">' + teamHtml(o.myTeam, "me", m.me) + '<div class="bbs-mid"><div class="c"></div><div class="i"></div></div>' +
      (o.oppTeam.name ? teamHtml(o.oppTeam, "opp", m.opp) : '<div class="bbs-tm opp"></div>') + "</div>" +
      '<div class="bbs-ttl">' + esc(o.title) + (o.subtitle ? "<span>" + esc(o.subtitle) + "</span>" : "") + "</div>" +
      '<div class="bbs-wrap"><canvas></canvas></div>' +
      '<div class="bbs-bar"><span class="h">Aim at the rim · hold to charge (or Space) · release in the green</span><button class="bbs-btn" data-k="skip">Skip</button></div>';
    ov.querySelectorAll("img").forEach((im) => im.addEventListener("error", () => im.remove()));
    host.appendChild(ov);
    const canvas = ov.querySelector("canvas");
    let ctx = null;
    try { ctx = canvas.getContext && canvas.getContext("2d"); } catch (e) { ctx = null; }
    // [perf] lower internal resolution on weaker devices (1.5x instead of 2x pixels)
    const LOW = typeof navigator !== "undefined" && ((navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3);
    const RS = LOW ? 1.5 : 2;
    canvas.width = Math.round(W * RS);
    canvas.height = Math.round(H * RS);

    let jn = 0;
    for (const ch of o.myTeam.name) jn = (jn * 31 + ch.charCodeAt(0)) >>> 0;
    const g = (G = {
      o, m, rng, ov, canvas, ctx, cb, done: false, phase: "intro", t: 0, pt: 0, cfg: null, aimT: 0,
      aim: { x: 0, y: 0 }, wob: { x: 0, y: 0 }, wph: [Math.random() * 9, Math.random() * 9, Math.random() * 9], charging: false, chargeT: 0, power: 0, tickT: 0,
      ball: null, flightT: 0, decided: false, decT: 0, lastRimSfx: -1, buzzed: false, buzzT: 0,
      fx: [], banner: null, net: 0, flash: 0, excite: 0, sag: 0, shake: 0, armA: 0, fol: 0, crouch: 0, jump: 0,
      co: { x: 0, y: 0, z: -1.4 }, cam: { x: CAMX, y: CAMY, z: CAMZ - 1.4 }, drag: null, result: null, raf: 0, tmo: 0,
      jersey: String(((jn % 45) + 1) | 0), crowd: ctx ? buildCrowd(o.myTeam.color) : null
    });

    const q = (s) => ov.querySelector(s);
    g.clockLeft = () => (g.cfg && g.cfg.limit ? Math.max(0, g.cfg.limit - g.aimT) : 0);
    g.hud = () => {
      const s = ov.querySelectorAll(".bbs-tm .s");
      if (m.hasScore) {
        if (s[0]) s[0].textContent = String(m.me);
        if (s[1]) s[1].textContent = String(m.opp);
      }
      const c = q(".bbs-mid .c"), i = q(".bbs-mid .i");
      let clock = "";
      if (o.mode === "buzzer") clock = (g.cfg ? g.clockLeft() : o.seconds).toFixed(1);
      else if (m.clock() != null) {
        const s2 = Math.ceil(m.clock());
        clock = Math.floor(s2 / 60) + ":" + String(s2 % 60).padStart(2, "0");
      } else clock = m.made + "/" + m.attempts;
      if (c) c.textContent = clock;
      const shotNo = Math.min(m.total, m.idx + (g.phase === "aim" || (g.phase === "flight" && !g.decided) ? 1 : 0));
      if (i) i.textContent = (m.extra ? "OT · " : "") + "Shot " + Math.max(1, shotNo) + "/" + m.total + " · Streak " + m.streak;
    };

    const advance = () => {
      if (g.done) return;
      const a = m.next();
      if (a.type === "end") return showEnd();
      g.pt = 0;
      g.ball = null;
      g.charging = false;
      if (a.type === "opp") {
        g.phase = "opp";
        g.banner = { text: a.pts ? o.oppTeam.name + " score " + a.pts : o.oppTeam.name + " miss", col: a.pts ? "#ff8a7a" : "#9fe3a8" };
      } else {
        g.cfg = a.cfg;
        g.phase = "aim";
        g.aimT = 0;
        g.power = 0;
        g.chargeT = 0;
        g.aim = { x: 0, y: 0 };
        g.buzzed = false;
        g.banner = null;
      }
      g.hud();
    };

    const feedback = (text, sub, col) => g.fx.push({ text, sub: sub || "", col, t: 0, life: 1.5 });

    const decide = (made, kind) => {
      if (g.decided) return;
      g.decided = true;
      g.decT = g.flightT;
      m.record(g.cfg, made, kind);
      const v = "+" + g.cfg.value;
      const T = {
        swish: ["SWISH!", v], rimin: ["Good!", v + " · rolled in"], bank: ["Bank shot!", v], rimout: ["Rim out", "So close"], brick: ["Brick", "Off the iron"],
        board: ["Off the glass", "No rim"], short: ["AIR BALL", "Short"], long: ["AIR BALL", "Too long"], air: ["AIR BALL", "Wide"]
      }[kind] || ["Miss", ""];
      feedback(T[0], T[1], made ? (kind === "swish" ? "#7dffb0" : "#ffe27a") : "#ff8a7a");
      if (made) {
        g.excite = 1;
        g.flash = 1;
        if (o.mode !== "practice") sfx("cheer");
      } else {
        g.sag = 1;
        if (kind === "short" || kind === "long" || kind === "air") sfx("air");
        if (o.mode !== "practice") setTimeout(() => G === g && !g.done && sfx("groan"), 250);
      }
      g.hud();
    };

    const late = () => {
      g.charging = false;
      m.record(g.cfg, false, "late");
      feedback("Too late!", o.mode === "buzzer" ? "The buzzer beat you" : "Shot clock violation", "#ff8a7a");
      sfx("shot", "late");
      g.buzzT = 1;
      g.phase = "after";
      g.pt = 0;
      g.sag = 1;
      g.hud();
    };

    const press = () => {
      if (g.done) return;
      if ((g.phase === "intro" || g.phase === "opp") && g.pt > 0.25) return advance();
      if (g.phase !== "aim" || g.charging) return;
      g.charging = true;
      g.chargeT = 0;
      g.power = 0;
      g.tickT = 0;
    };
    const release = () => {
      if (g.phase !== "aim" || !g.charging) return;
      g.charging = false;
      const ax = g.aim.x + g.wob.x, ay = g.aim.y + g.wob.y;
      g.ball = launchBall(g.cfg.D, ax, ay, g.power, g.cfg.zone);
      g.relPower = g.power;
      g.relIdeal = shotParams(g.cfg.D, ax, ay).p;
      g.phase = "flight";
      g.flightT = 0;
      g.decided = false;
      g.pt = 0;
      snd("choice");
      g.hud();
    };
    g.press = press;
    g.release = release;

    const onBallEv = (type, s) => {
      if (type === "in") {
        g.net = 1;
        sfx("swish");
      } else if (type === "rim") {
        g.shake = Math.min(1, s / 5);
        if (g.t - g.lastRimSfx > 0.09) (g.lastRimSfx = g.t), sfx("rim");
      } else if (type === "board") {
        g.shake = Math.min(1, s / 6);
        sfx("board", s);
      } else if (type === "floor") sfx("bounce", s);
    };

    function showEnd() {
      if (g.phase === "end") return;
      g.phase = "end";
      g.charging = false;
      g.result = m.result();
      g.hud();
      const r = g.result;
      sfx("end", r.win);
      const head = r.win === true ? "You win!" : r.win === false ? "You lose" : r.perfect ? "Perfect!" : "Done";
      const end = document.createElement("div");
      end.className = "bbs-end";
      end.innerHTML =
        "<h2>" + esc(head) + "</h2><p>" + esc(r.summary) + '</p><div class="st">' + esc(r.made + "/" + r.attempts + " made · " + r.points + " pts · best streak " + r.streak + (r.perfect ? " · perfect" : "")) +
        '</div><button class="bbs-btn" data-k="cont">Continue</button>';
      ov.appendChild(end);
      const sk = q('[data-k="skip"]');
      if (sk) sk.style.visibility = "hidden";
    }

    // ---------------------------------------------------------------- input
    const P = (x, y, z) => {
      const d = z - g.cam.z;
      if (d < 0.25) return null;
      const s = F / d;
      return { x: CX + (x - g.cam.x) * s, y: CY - (y - g.cam.y) * s, s };
    };
    const rimScr = () => P(0, PH.rimY, g.cfg ? g.cfg.D : DIST.ft) || { x: CX, y: 220, s: 58 };
    const toCanvas = (cx, cy) => {
      let rect = null;
      try { rect = canvas.getBoundingClientRect(); } catch (e) {}
      if (!rect || !rect.width || !rect.height) return { x: cx, y: cy };
      return { x: ((cx - rect.left) * W) / rect.width, y: ((cy - rect.top) * H) / rect.height };
    };
    const setAimFromScreen = (sx, sy) => {
      const rs = rimScr();
      g.aim.x = cl((sx - rs.x) / (rs.s * GAIN), -1.2, 1.2);
      g.aim.y = cl((rs.y - RET_DY - sy) / AIMY_PX, -1, 1);
    };
    g.setAimFromScreen = setAimFromScreen;
    const ptOf = (e) => {
      const t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]) || e;
      return { x: num(t.clientX, 0), y: num(t.clientY, 0) };
    };
    const isTouch = (e) => /^touch/.test(e.type) || e.pointerType === "touch" || e.pointerType === "pen";
    const onDown = (e) => {
      const t = e.target;
      if (t && t.closest && t.closest("button")) return;
      if (e.cancelable) e.preventDefault();
      if (g.phase === "end") return;
      const p = ptOf(e);
      if (g.phase === "aim") {
        if (isTouch(e)) g.drag = { x: p.x, y: p.y, ax: g.aim.x, ay: g.aim.y };
        else {
          const c = toCanvas(p.x, p.y);
          setAimFromScreen(c.x, c.y);
        }
      }
      press();
    };
    const onMove = (e) => {
      if (g.phase !== "aim") return;
      const p = ptOf(e);
      if (g.drag) {
        if (e.cancelable && isTouch(e)) e.preventDefault();
        const a = toCanvas(p.x, p.y), b = toCanvas(g.drag.x, g.drag.y), rs = rimScr();
        g.aim.x = cl(g.drag.ax + (a.x - b.x) / (rs.s * GAIN), -1.2, 1.2);
        g.aim.y = cl(g.drag.ay - (a.y - b.y) / AIMY_PX, -1, 1);
      } else if (!isTouch(e)) {
        const c = toCanvas(p.x, p.y);
        setAimFromScreen(c.x, c.y);
      }
    };
    const onUp = () => {
      g.drag = null;
      release();
    };
    const onCancel = () => {
      g.drag = null;
      g.charging = false;
    };
    const onClick = (e) => {
      const b = e.target && e.target.closest && e.target.closest("button");
      if (!b) return;
      if (b.dataset.k === "cont") finish();
      else if (b.dataset.k === "skip") {
        m.autoFinish();
        showEnd();
      }
    };
    const isSpace = (e) => e.code === "Space" || e.key === " " || e.key === "Spacebar";
    const onKey = (e) => {
      if (G !== g) return;
      if (isSpace(e)) {
        e.preventDefault();
        if (g.phase === "end") finish();
        else if (!e.repeat) press();
      } else if (e.key === "Enter" && g.phase === "end") {
        e.preventDefault();
        finish();
      } else if (g.phase === "aim" && /^Arrow/.test(e.key)) {
        e.preventDefault();
        if (e.key === "ArrowLeft") g.aim.x = cl(g.aim.x - 0.03, -1.2, 1.2);
        if (e.key === "ArrowRight") g.aim.x = cl(g.aim.x + 0.03, -1.2, 1.2);
        if (e.key === "ArrowUp") g.aim.y = cl(g.aim.y + 0.15, -1, 1);
        if (e.key === "ArrowDown") g.aim.y = cl(g.aim.y - 0.15, -1, 1);
      }
    };
    const onKeyUp = (e) => {
      if (G === g && isSpace(e)) {
        e.preventDefault();
        release();
      }
    };
    const onResize = () => layout();
    const PE = typeof window.PointerEvent === "function";
    g.listen = [
      [ov, PE ? "pointerdown" : "mousedown", onDown],
      [window, PE ? "pointermove" : "mousemove", onMove],
      [window, PE ? "pointerup" : "mouseup", onUp],
      [ov, "click", onClick],
      [document, "keydown", onKey],
      [document, "keyup", onKeyUp],
      [window, "resize", onResize]
    ];
    if (PE) g.listen.push([window, "pointercancel", onCancel]);
    else g.listen.push([ov, "touchstart", onDown], [window, "touchmove", onMove], [window, "touchend", onUp], [window, "touchcancel", onCancel]);
    g.listen.forEach(([el, ev, fn]) => el.addEventListener(ev, fn, { passive: false }));

    function layout() {
      const wrap = q(".bbs-wrap");
      const w = (wrap && wrap.clientWidth) || W, h = (wrap && wrap.clientHeight) || H;
      const s = Math.max(0.3, Math.min(w / W, h / H));
      canvas.style.width = Math.floor(W * s) + "px";
      canvas.style.height = Math.floor(H * s) + "px";
    }
    layout();

    // ---------------------------------------------------------------- loop
    g.step = (dt) => {
      if (g.done) return;
      g.t += dt;
      g.pt += dt;
      const dec = (k, r) => (g[k] = Math.max(0, g[k] - dt * r));
      dec("net", 1.1);
      dec("flash", 2.2);
      dec("excite", 0.45);
      dec("sag", 0.7);
      dec("shake", 4);
      dec("buzzT", 0.8);
      g.fx = g.fx.filter((f) => (f.t += dt) < f.life);
      const cfg = g.cfg;
      if (g.phase === "intro") {
        if (g.pt > 1.6) advance();
      } else if (g.phase === "opp") {
        if (g.pt > 1.3) advance();
      } else if (g.phase === "aim") {
        g.aimT += dt;
        const amp = cfg.wobble * (o.mode === "buzzer" && cfg.limit ? 1 + 0.6 * (g.aimT / cfg.limit) : 1) * (g.charging ? 1.15 : 1);
        const t = g.t, ph = g.wph;
        g.wob.x = amp * (0.6 * Math.sin(t * 1.7 + ph[0]) + 0.3 * Math.sin(t * 3.3 + ph[1]) + 0.1 * Math.sin(t * 7.9 + ph[2]));
        g.wob.y = (amp / 0.12) * 0.18 * Math.sin(t * 1.3 + ph[2]);
        if (g.charging) {
          g.chargeT += dt;
          g.power = tri01(g.chargeT * cfg.barSpeed);
          g.tickT -= dt;
          if (g.tickT <= 0) (g.tickT = 0.11), sfx("charge", g.power);
        }
        if (cfg.limit && g.aimT >= cfg.limit) late();
        else if (o.mode === "buzzer") g.hud();
      } else if (g.phase === "flight") {
        g.flightT += dt;
        if (o.mode === "buzzer" && cfg.limit) {
          g.aimT += dt;
          if (!g.buzzed && g.aimT >= cfg.limit) (g.buzzed = true), (g.buzzT = 1), sfx("buzzer");
          g.hud();
        }
        const b = g.ball;
        if (b) {
          stepBall(b, dt, onBallEv);
          if (!g.decided) {
            if (b.made) decide(true, b.rim ? "rimin" : b.board ? "bank" : "swish");
            else if (b.floor > 0 || g.flightT > 4.5) {
              let kind;
              if (b.rim) kind = b.rimHard > 4.2 ? "brick" : "rimout";
              else if (b.board) kind = "board";
              else {
                const cz = b.crossZ; // where it came down through rim height (null = never got there)
                kind = cz == null || cz < b.D - PH.rimR ? "short" : cz > b.D + PH.rimR ? "long" : "air";
              }
              decide(false, kind);
            }
          }
        }
        if (g.decided && g.flightT - g.decT > 1.5) advance();
      } else if (g.phase === "after") {
        if (g.pt > 1.4) advance();
      }
      // body animation
      let aT = 0, fT = 0, cT = 0;
      if (g.phase === "aim") (aT = 1), (cT = g.charging ? 0.35 + 0.45 * g.power : 0.08);
      else if (g.phase === "flight") (aT = g.flightT < 1.3 ? 1 : 0), (fT = g.flightT < 1 ? 1 : 0);
      const k = Math.min(1, dt * 9);
      g.armA += (aT - g.armA) * k;
      g.fol += (fT - g.fol) * Math.min(1, dt * (fT ? 18 : 5));
      g.crouch += (cT - g.crouch) * Math.min(1, dt * (g.phase === "flight" ? 20 : 8));
      g.jump = g.phase === "flight" && g.flightT < 0.5 ? Math.sin((Math.PI * g.flightT) / 0.5) * 0.16 : 0;
      // camera: slight follow of the ball, dolly-in on intro
      let tx = 0, ty = 0, tz = 0;
      if (g.phase === "flight" && g.ball) {
        tx = cl(g.ball.x * 0.35, -0.6, 0.6);
        ty = cl((g.ball.y - 2.6) * 0.12, -0.12, 0.22);
        tz = cl(g.ball.z * 0.07, 0, 0.5);
      }
      const ck = 1 - Math.exp(-2.5 * dt);
      g.co.x += (tx - g.co.x) * ck;
      g.co.y += (ty - g.co.y) * ck;
      g.co.z += (tz - g.co.z) * (1 - Math.exp(-(g.phase === "intro" ? 2 : 2.5) * dt));
      const sh = g.shake * 0.035;
      g.cam.x = CAMX + g.co.x + (sh ? (Math.random() - 0.5) * sh : 0);
      g.cam.y = CAMY + g.co.y + (sh ? (Math.random() - 0.5) * sh : 0);
      g.cam.z = CAMZ + g.co.z;
      draw();
    };

    const loop = (ts) => {
      if (G !== g || g.done) return;
      const now = typeof ts === "number" ? ts : Date.now();
      const dt = g.lastTs ? cl((now - g.lastTs) / 1000, 0, 0.05) : 0.016;
      g.lastTs = now;
      g.step(dt);
      schedule();
    };
    const schedule = () => {
      if (typeof window.requestAnimationFrame === "function") g.raf = window.requestAnimationFrame(loop);
      else g.tmo = setTimeout(() => loop(Date.now()), 16);
    };

    // ---------------------------------------------------------------- drawing
    const poly = (pts, close) => {
      let started = false;
      ctx.beginPath();
      for (const p of pts) {
        if (!p) continue;
        if (!started) ctx.moveTo(p.x, p.y), (started = true);
        else ctx.lineTo(p.x, p.y);
      }
      if (close && started) ctx.closePath();
      return started;
    };
    const line3 = (pts, col, w) => {
      if (!poly(pts.map((p) => P(p[0], p[1], p[2])))) return;
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.stroke();
    };
    const quad3 = (pts, fill) => {
      if (!poly(pts.map((p) => P(p[0], p[1], p[2])), true)) return;
      ctx.fillStyle = fill;
      ctx.fill();
    };

    function drawCrowd() {
      if (!g.crowd) {
        ctx.fillStyle = "#11121e";
        ctx.fillRect(0, 0, W, H);
        return;
      }
      const bx = -40 - (g.cam.x - CAMX) * 30, by = -20 + g.co.y * 40 - g.co.z * 10;
      if (g.excite <= 0.001 && g.sag <= 0.001) {
        // [perf] still stands: one blit of the whole crowd instead of 22 slices with per-band offsets
        ctx.drawImage(g.crowd, 0, 0, CW * 2, CH * 2, bx, by, CW, CH);
      } else {
        const N = 22, sw = (CW * 2) / N, dw = CW / N;
        for (let i = 0; i < N; i++) {
          const dy = -g.excite * Math.abs(Math.sin(g.t * 13 + i * 1.7)) * 5 + g.sag * 2;
          ctx.drawImage(g.crowd, i * sw, 0, Math.min(sw + 1, CW * 2 - i * sw), CH * 2, bx + i * dw, by + dy, dw + 0.5, CH);
        }
      }
      // camera flashes
      if (g.excite > 0.2) {
        for (let i = 0; i < 6; i++) {
          if (Math.random() > g.excite * 0.5) continue;
          ctx.fillStyle = "rgba(255,255,255," + (0.5 + Math.random() * 0.5) + ")";
          ctx.beginPath();
          ctx.arc(Math.random() * W, 30 + Math.random() * 280, 1 + Math.random() * 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function drawCourt(D) {
      const baseZ = D + PH.baseOff, zFar = baseZ + 3.2, zNear = g.cam.z + 1.2, ftZ = baseZ - 5.8;
      // far wall + LED ad board
      quad3([[-14, 0, zFar], [14, 0, zFar], [14, 1.1, zFar], [-14, 1.1, zFar]], "#0b0c16");
      const a = P(-14, 0.75, zFar), b = P(14, 0.3, zFar);
      if (a && b) {
        const gr = ctx.createLinearGradient(0, a.y, 0, b.y);
        gr.addColorStop(0, o.myTeam.color);
        gr.addColorStop(1, "#0b0c16");
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = gr;
        ctx.fillRect(a.x, a.y, b.x - a.x, b.y - a.y);
        ctx.globalAlpha = 1;
        const label = o.mode === "finals" ? "THE FINALS" : o.mode === "hs" ? "STATE CHAMPIONSHIP" : "FREE LIFE";
        ctx.fillStyle = "rgba(255,255,255,.85)";
        ctx.font = "800 " + Math.max(6, Math.round(0.32 * a.s)) + "px sans-serif";
        ctx.textAlign = "center";
        for (const x of [-7, 0, 7]) {
          const p = P(x, 0.43, zFar);
          if (p) ctx.fillText(label, p.x, p.y);
        }
      }
      // wood floor
      const f0 = P(0, 0, zFar), f1 = P(0, 0, zNear);
      if (f0 && f1) {
        const gr = ctx.createLinearGradient(0, f0.y, 0, Math.min(H, f1.y));
        gr.addColorStop(0, "#c99256");
        gr.addColorStop(0.5, "#d8a466");
        gr.addColorStop(1, "#b77a42");
        quad3([[-14, 0, zFar], [14, 0, zFar], [14, 0, zNear], [-14, 0, zNear]], gr);
      }
      ctx.lineWidth = 0.7;
      ctx.strokeStyle = "rgba(95,52,18,.18)";
      ctx.beginPath();
      for (let x = -9; x <= 9; x += 0.55) {
        const p0 = P(x, 0, zFar), p1 = P(x, 0, zNear + 0.6);
        if (p0 && p1) ctx.moveTo(p0.x, p0.y), ctx.lineTo(p1.x, p1.y);
      }
      ctx.stroke();
      // paint (lane) + lines
      ctx.globalAlpha = 0.55;
      quad3([[-2.45, 0, ftZ], [2.45, 0, ftZ], [2.45, 0, baseZ], [-2.45, 0, baseZ]], o.myTeam.color);
      ctx.globalAlpha = 1;
      const L = "#f4efe4";
      line3([[-2.45, 0, baseZ], [-2.45, 0, ftZ], [2.45, 0, ftZ], [2.45, 0, baseZ]], L, 2);
      line3([[-7.5, 0, baseZ], [7.5, 0, baseZ]], L, 2);
      line3([[-7.5, 0, baseZ], [-7.5, 0, zNear + 0.6]], L, 2);
      line3([[7.5, 0, baseZ], [7.5, 0, zNear + 0.6]], L, 2);
      const circ = [];
      for (let i = 0; i <= 24; i++) {
        const t = Math.PI + (Math.PI * i) / 24;
        circ.push([1.8 * Math.cos(t), 0, ftZ + 1.8 * Math.sin(t)]);
      }
      line3(circ, L, 2);
      const arc3 = [], R3 = 7.24, cx = 6.6;
      arc3.push([-cx, 0, baseZ]);
      for (let i = 0; i <= 40; i++) {
        const t = -Math.asin(cx / R3) + ((2 * Math.asin(cx / R3)) * i) / 40;
        arc3.push([R3 * Math.sin(t), 0, D - R3 * Math.cos(t)]);
      }
      arc3.push([cx, 0, baseZ]);
      line3(arc3, L, 2);
      // floor gloss under the lights
      const gp = P(0, 0, D);
      if (gp) {
        const gl = ctx.createRadialGradient(gp.x, gp.y, 2, gp.x, gp.y, 170);
        gl.addColorStop(0, "rgba(255,244,220,.22)");
        gl.addColorStop(1, "rgba(255,244,220,0)");
        ctx.fillStyle = gl;
        ctx.fillRect(0, gp.y - 170, W, 340);
      }
    }

    function drawShadow(x, z, y) {
      const p = P(x, 0, z);
      if (!p) return;
      const k = cl(1 - y / 6, 0.2, 1);
      ctx.fillStyle = "rgba(0,0,0," + 0.35 * k + ")";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, PH.br * p.s * 1.2, PH.br * p.s * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawHoopBack(D) {
      const bz = D + PH.boardOff, baseZ = D + PH.baseOff, sz = baseZ + 1.25;
      // stanchion: padded base + pole + arm
      quad3([[-0.55, 0, sz], [0.55, 0, sz], [0.55, 1.3, sz], [-0.55, 1.3, sz]], "#1b1a2b");
      quad3([[-0.55, 1.15, sz], [0.55, 1.15, sz], [0.55, 1.3, sz], [-0.55, 1.3, sz]], o.myTeam.color);
      const pb = P(0, 0.62, sz);
      if (pb) {
        ctx.fillStyle = "rgba(255,255,255,.7)";
        ctx.font = "800 " + Math.max(5, Math.round(0.18 * pb.s)) + "px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("FREE LIFE", pb.x, pb.y);
      }
      const ps = P(0, 0, sz);
      line3([[0, 1.3, sz + 0.25], [0, 3.62, sz + 0.25], [0, 3.62, bz + 0.25], [0, 3.35, bz + 0.05]], "#3a3c49", ps ? Math.max(2, 0.12 * ps.s) : 3);
      // scoreboard / shot clock on top of the board
      const sb = [[-0.42, 4.04, bz + 0.06], [0.42, 4.04, bz + 0.06], [0.42, 4.62, bz + 0.06], [-0.42, 4.62, bz + 0.06]];
      quad3(sb, "#0a0a0e");
      const sc = P(0, 4.2, bz + 0.06);
      if (sc) {
        ctx.fillStyle = g.buzzT > 0 && Math.sin(g.t * 30) > 0 ? "#ffd2c8" : "#ff3b2f";
        ctx.font = "800 " + Math.max(7, Math.round(0.4 * sc.s)) + "px monospace";
        ctx.textAlign = "center";
        ctx.fillText(boardText(), sc.x, sc.y);
      }
      quad3([[-0.42, 3.98, bz + 0.06], [0.42, 3.98, bz + 0.06], [0.42, 4.04, bz + 0.06], [-0.42, 4.04, bz + 0.06]], "#e9e9ee");
    }

    function boardText() {
      if (o.mode === "buzzer") return (g.cfg ? Math.max(0, g.cfg.limit - g.aimT) : o.seconds).toFixed(1);
      if (g.cfg && g.cfg.limit) return String(Math.ceil(g.phase === "aim" ? g.clockLeft() : g.cfg.limit));
      return o.mode === "freethrow" ? "FT" : String(m.made);
    }

    function drawBoard(D) {
      const bz = D + PH.boardOff, w = PH.boardW, y0 = PH.boardY0, y1 = PH.boardY1;
      const c = [[-w, y0, bz], [w, y0, bz], [w, y1, bz], [-w, y1, bz]];
      quad3(c, "rgba(205,222,255,.14)");
      const p = P(0, 3.4, bz), lw = p ? Math.max(1.5, 0.05 * p.s) : 2;
      if (poly(c.map((v) => P(v[0], v[1], v[2])), true)) {
        ctx.strokeStyle = g.buzzT > 0 ? "rgba(255,60,40," + (0.5 + 0.5 * g.buzzT) + ")" : "#f6f6f8";
        ctx.lineWidth = lw;
        ctx.stroke();
      }
      line3([[-0.295, PH.rimY + 0.0, bz], [-0.295, PH.rimY + 0.45, bz], [0.295, PH.rimY + 0.45, bz], [0.295, PH.rimY + 0.0, bz], [-0.295, PH.rimY + 0.0, bz]], "#f6f6f8", lw * 0.8);
      // rim bracket
      const rp = P(0, PH.rimY, D + PH.rimR);
      line3([[0, PH.rimY - 0.02, D + PH.rimR], [0, PH.rimY - 0.08, bz]], "#b8430f", rp ? Math.max(1.5, 0.05 * rp.s) : 2);
    }

    // rim (front or back half) + net mesh
    function drawRimNet(D, front) {
      const R = PH.rimR, N = 14, LV = 4, b = g.ball;
      const inNet = b && b.inNet;
      let ox = 0, oz = 0, drop = 0;
      if (inNet) (ox = b.x * 0.7), (oz = (b.z - D) * 0.7), (drop = 0.12);
      else if (g.net > 0) (ox = Math.sin(g.t * 22) * 0.05 * g.net), (drop = 0.07 * g.net * Math.abs(Math.sin(g.t * 14)));
      const pt = (k, i) => {
        const u = k / LV, rr = lerp(R, 0.14, u) + 0.02 * Math.sin(u * Math.PI), a = (2 * Math.PI * (i + (k % 2) * 0.5)) / N, w = Math.pow(u, 1.5);
        return [rr * Math.cos(a) + ox * w, PH.rimY - (0.42 + drop) * u, D + rr * Math.sin(a) + oz * w];
      };
      ctx.strokeStyle = front ? "rgba(255,255,255,.88)" : "rgba(220,220,225,.55)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let k = 0; k < LV; k++) {
        for (let i = 0; i < N; i++) {
          const a = pt(k, i), nb = k % 2 ? [i, i + 1] : [i - 1, i];
          for (const j of nb) {
            const c = pt(k + 1, (j + N) % N);
            if ((a[2] + c[2]) / 2 < D === front) {
              const pa = P(a[0], a[1], a[2]), pc = P(c[0], c[1], c[2]);
              if (pa && pc) ctx.moveTo(pa.x, pa.y), ctx.lineTo(pc.x, pc.y);
            }
          }
        }
      }
      ctx.stroke();
      const ring = [];
      for (let i = 0; i <= 28; i++) {
        const a = front ? Math.PI + (Math.PI * i) / 28 : (Math.PI * i) / 28;
        ring.push([R * Math.cos(a), PH.rimY, D + R * Math.sin(a)]);
      }
      const rp = P(0, PH.rimY, D);
      line3(ring, front ? "#ff5a14" : "#d4470f", rp ? Math.max(1.6, 0.035 * rp.s) : 2);
    }

    function drawBall(x, y, z, rot) {
      const p = P(x, y, z);
      if (!p) return;
      const r = PH.br * p.s;
      if (!(r > 0.3)) return;
      const gr = ctx.createRadialGradient(p.x - r * 0.35, p.y - r * 0.35, r * 0.1, p.x, p.y, r);
      gr.addColorStop(0, "#f7a25a");
      gr.addColorStop(0.7, "#e2682a");
      gr.addColorStop(1, "#a9461a");
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.strokeStyle = "rgba(40,16,4,.8)";
      ctx.lineWidth = Math.max(0.6, r * 0.09);
      const sy = Math.sin(rot) * r;
      ctx.beginPath();
      ctx.moveTo(p.x - r, p.y + sy);
      ctx.quadraticCurveTo(p.x, p.y + sy * 0.2, p.x + r, p.y + sy);
      ctx.moveTo(p.x - r, p.y - sy * 0.3);
      ctx.lineTo(p.x + r, p.y - sy * 0.3);
      ctx.moveTo(p.x, p.y - r);
      ctx.lineTo(p.x, p.y + r);
      ctx.stroke();
      ctx.restore();
    }

    // shooter seen from behind; local meters (x right, y up) on the z=0 plane
    const POSE = {
      low: { re: [0.33, -0.3], rh: [0.37, -0.56], le: [-0.31, -0.3], lh: [-0.28, -0.58] },
      set: { re: [0.31, 0.06], rh: [0.16, 0.33], le: [-0.27, 0.08], lh: [-0.03, 0.37] },
      fol: { re: [0.2, 0.34], rh: [0.13, 0.64], le: [-0.24, 0.22], lh: [-0.1, 0.45] }
    };
    let _skin = null;
    function playerSkin() {
      if (_skin) return _skin;
      let c = null;
      try {
        // same trick as fullbody.js: sample the avatar's neck so it matches the face
        const head = document.querySelector(".phone > .profile canvas.avatar") || document.querySelector("canvas.avatar");
        if (head && head.width) {
          const cv = document.createElement("canvas");
          cv.width = cv.height = 8;
          const x = cv.getContext("2d");
          x.drawImage(head, head.width * 0.5 - 4, head.width * 0.84 - 4, 8, 8, 0, 0, 8, 8);
          const d = x.getImageData(0, 0, 8, 8).data;
          let r = 0, gg = 0, b = 0, n = 0;
          for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; }
          if (n >= 20) c = "rgb(" + Math.round(r / n) + "," + Math.round(gg / n) + "," + Math.round(b / n) + ")";
        }
      } catch (e) {}
      if (!c && typeof state !== "undefined" && state && state.look && state.look.skin) c = state.look.skin;
      return (_skin = c || "#e0ac82");
    }
    function drawPlayer() {
      const pp = P(0, 0, 0);
      if (!pp) return;
      const s = pp.s, X = (lx) => pp.x + lx * s, Y = (ly) => pp.y - ly * s;
      const skin = playerSkin(), jy = g.jump, cr = g.crouch;
      const hipY = 0.95 - cr * 0.14 + jy, sh = hipY + 0.58, footY = jy + 0.08;
      ctx.fillStyle = "rgba(0,0,0,.35)";
      ctx.beginPath();
      ctx.ellipse(pp.x, pp.y, 0.48 * s, 0.09 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      // held ball (behind the body / above the head)
      const a = smooth(g.armA);
      const held = !(g.phase === "flight" || (g.phase === "end" && g.ball));
      const J = (k) => {
        const lo = POSE.low[k], se = POSE.set[k], fo = POSE.fol[k], f = g.fol;
        return [lerp(lerp(lo[0], se[0], a), fo[0], f), sh + lerp(lerp(lo[1], se[1], a), fo[1], f)];
      };
      const rh = J("rh");
      if (held) {
        const dr = Math.abs(Math.sin(g.t * 5.5));
        const low = [0.4, 0.13 + (rh[1] - 0.13 - 0.1) * dr];
        const up = [0.07, sh + 0.47];
        const bx = lerp(low[0], up[0], a), by = lerp(low[1], up[1], a);
        drawBall(bx, by, 0.08, g.t * (1 - a) * 6);
      }
      // legs
      ctx.lineCap = "round";
      for (const sd of [-1, 1]) {
        const hip = [sd * 0.1, hipY], knee = [sd * (0.15 + cr * 0.06), (hipY + footY) / 2 + 0.02], ank = [sd * 0.12, footY + 0.06];
        ctx.strokeStyle = skin;
        ctx.lineWidth = 0.13 * s;
        ctx.beginPath();
        ctx.moveTo(X(hip[0]), Y(hip[1]));
        ctx.lineTo(X(knee[0]), Y(knee[1]));
        ctx.lineTo(X(ank[0]), Y(ank[1]));
        ctx.stroke();
        ctx.strokeStyle = "#f1f1f1";
        ctx.lineWidth = 0.12 * s;
        ctx.beginPath();
        ctx.moveTo(X(ank[0]), Y(ank[1] + 0.16));
        ctx.lineTo(X(ank[0]), Y(ank[1]));
        ctx.stroke();
        ctx.fillStyle = "#1c1c22";
        ctx.beginPath();
        ctx.ellipse(X(sd * 0.13), Y(footY), 0.1 * s, 0.06 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#e9e9ee";
        ctx.fillRect(X(sd * 0.13 - 0.08), Y(footY - 0.01), 0.16 * s, 0.025 * s);
      }
      // shorts
      const shorts = () => {
        ctx.beginPath();
        ctx.moveTo(X(-0.21), Y(hipY + 0.1));
        ctx.lineTo(X(0.21), Y(hipY + 0.1));
        ctx.lineTo(X(0.26), Y(hipY - 0.36));
        ctx.lineTo(X(0.03), Y(hipY - 0.33));
        ctx.lineTo(X(0), Y(hipY - 0.22));
        ctx.lineTo(X(-0.03), Y(hipY - 0.33));
        ctx.lineTo(X(-0.26), Y(hipY - 0.36));
        ctx.closePath();
      };
      shorts();
      ctx.fillStyle = o.myTeam.color;
      ctx.fill();
      shorts();
      ctx.fillStyle = "rgba(0,0,0,.28)";
      ctx.fill();
      // upper back / shoulders (skin) then the jersey
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.ellipse(X(0), Y(sh - 0.07), 0.27 * s, 0.11 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      const jersey = () => {
        ctx.beginPath();
        ctx.moveTo(X(-0.2), Y(hipY + 0.02));
        ctx.lineTo(X(0.2), Y(hipY + 0.02));
        ctx.lineTo(X(0.215), Y(sh - 0.2));
        ctx.quadraticCurveTo(X(0.17), Y(sh - 0.06), X(0.15), Y(sh + 0.01));
        ctx.lineTo(X(0.085), Y(sh + 0.01));
        ctx.quadraticCurveTo(X(0), Y(sh - 0.05), X(-0.085), Y(sh + 0.01));
        ctx.lineTo(X(-0.15), Y(sh + 0.01));
        ctx.quadraticCurveTo(X(-0.17), Y(sh - 0.06), X(-0.215), Y(sh - 0.2));
        ctx.closePath();
      };
      jersey();
      ctx.fillStyle = o.myTeam.color;
      ctx.fill();
      jersey();
      ctx.strokeStyle = "rgba(255,255,255,.55)";
      ctx.lineWidth = Math.max(1, 0.015 * s);
      ctx.stroke();
      ctx.font = "900 " + Math.round(0.25 * s) + "px sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = Math.max(1.5, 0.025 * s);
      ctx.strokeStyle = "rgba(0,0,0,.65)";
      ctx.strokeText(g.jersey, X(0), Y(sh - 0.36));
      ctx.fillStyle = "#ffffff";
      ctx.fillText(g.jersey, X(0), Y(sh - 0.36));
      // head
      ctx.fillStyle = skin;
      ctx.fillRect(X(-0.05), Y(sh + 0.1), 0.1 * s, 0.1 * s);
      ctx.beginPath();
      ctx.ellipse(X(-0.11), Y(sh + 0.2), 0.025 * s, 0.04 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(X(0.11), Y(sh + 0.2), 0.025 * s, 0.04 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(X(0), Y(sh + 0.2), 0.11 * s, 0.13 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#17110d";
      ctx.beginPath();
      ctx.ellipse(X(0), Y(sh + 0.22), 0.112 * s, 0.12 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      // arms
      for (const side of ["l", "r"]) {
        const shp = [side === "r" ? 0.23 : -0.23, sh - 0.05], el = J(side + "e"), hd = J(side + "h");
        ctx.strokeStyle = skin;
        ctx.lineWidth = 0.095 * s;
        ctx.beginPath();
        ctx.moveTo(X(shp[0]), Y(shp[1]));
        ctx.lineTo(X(el[0]), Y(el[1]));
        ctx.lineTo(X(hd[0]), Y(hd[1]));
        ctx.stroke();
        ctx.fillStyle = skin;
        ctx.beginPath();
        ctx.arc(X(hd[0]), Y(hd[1]), 0.055 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.lineCap = "butt";
    }

    function drawPowerBar() {
      const cfg = g.cfg;
      if (!cfg || (g.phase !== "aim" && !(g.phase === "flight" && g.flightT < 0.8))) return;
      const bx = W - 34, by = 250, bh = 210, bw = 16;
      const fade = g.phase === "flight" ? 1 - g.flightT / 0.8 : 1;
      ctx.globalAlpha = fade;
      ctx.fillStyle = "rgba(0,0,0,.55)";
      ctx.fillRect(bx - 4, by - 4, bw + 8, bh + 8);
      ctx.fillStyle = "#26141a";
      ctx.fillRect(bx, by, bw, bh);
      const ideal = g.phase === "flight" ? g.relIdeal : shotParams(cfg.D, g.aim.x + g.wob.x, g.aim.y + g.wob.y).p;
      const yAt = (p) => by + bh * (1 - cl(p, 0, 1));
      const band = (p0, p1, col) => {
        const y0 = yAt(p1), y1 = yAt(p0);
        ctx.fillStyle = col;
        ctx.fillRect(bx, y0, bw, Math.max(1, y1 - y0));
      };
      band(ideal - cfg.zone * 2.4, ideal + cfg.zone * 2.4, "rgba(240,200,60,.45)");
      band(ideal - cfg.zone, ideal + cfg.zone, "#2fd35a");
      const pw = g.phase === "flight" ? g.relPower : g.power;
      if (g.charging || g.phase === "flight") {
        const gr = ctx.createLinearGradient(0, by + bh, 0, by);
        gr.addColorStop(0, "rgba(120,170,255,.35)");
        gr.addColorStop(1, "rgba(255,120,80,.45)");
        ctx.fillStyle = gr;
        ctx.fillRect(bx + 3, yAt(pw), bw - 6, by + bh - yAt(pw));
        const my = yAt(pw);
        ctx.fillStyle = "#fff";
        ctx.fillRect(bx - 5, my - 1.5, bw + 10, 3);
        ctx.beginPath();
        ctx.moveTo(bx - 6, my);
        ctx.lineTo(bx - 13, my - 5);
        ctx.lineTo(bx - 13, my + 5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = "rgba(255,255,255,.4)";
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
      ctx.fillStyle = "rgba(255,255,255,.8)";
      ctx.font = "700 9px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("POWER", bx + bw / 2, by - 8);
      if (g.phase === "aim" && !g.charging) {
        ctx.globalAlpha = fade * (0.55 + 0.45 * Math.sin(g.t * 5));
        ctx.font = "800 11px sans-serif";
        ctx.fillText("HOLD", bx + bw / 2, by + bh + 18);
      }
      ctx.globalAlpha = 1;
    }

    function drawReticle() {
      if (g.phase !== "aim") return;
      const rs = rimScr(), ax = g.aim.x + g.wob.x, ay = g.aim.y + g.wob.y;
      const x = rs.x + ax * rs.s * GAIN, y = rs.y - RET_DY - ay * AIMY_PX;
      const good = Math.abs(ax) < 0.06;
      ctx.strokeStyle = good ? "rgba(125,255,160,.95)" : "rgba(255,255,255,.85)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, Math.PI * 2);
      ctx.moveTo(x - 15, y);
      ctx.lineTo(x - 5, y);
      ctx.moveTo(x + 5, y);
      ctx.lineTo(x + 15, y);
      ctx.moveTo(x, y - 15);
      ctx.lineTo(x, y - 5);
      ctx.moveTo(x, y + 5);
      ctx.lineTo(x, y + 15);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.7)";
      ctx.font = "700 9px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(g.aim.y > 0.35 ? "HIGH ARC" : g.aim.y < -0.35 ? "FLAT" : "ARC", x + 17, y + 3);
    }

    function drawHudCanvas() {
      // shot type pill
      if (g.cfg && (g.phase === "aim" || g.phase === "flight")) {
        const label = g.cfg.dist === "ft" ? "Free throw · 1 pt" : g.cfg.dist === "three" ? "Three · 3 pts" : "Jumper · 2 pts";
        ctx.font = "700 11px sans-serif";
        ctx.textAlign = "left";
        const w = ctx.measureText ? (ctx.measureText(label) || {}).width || 80 : 80;
        ctx.fillStyle = "rgba(0,0,0,.5)";
        ctx.fillRect(10, 10, w + 16, 20);
        ctx.fillStyle = "#fff";
        ctx.fillText(label, 18, 24);
      }
      // feedback text with pop
      ctx.textAlign = "center";
      for (const f of g.fx) {
        const k = easeOutBack(f.t / 0.28), al = f.t > f.life - 0.4 ? (f.life - f.t) / 0.4 : 1;
        ctx.save();
        ctx.globalAlpha = cl(al, 0, 1);
        ctx.translate(CX, 118 - f.t * 10);
        ctx.scale(Math.max(0.01, k), Math.max(0.01, k));
        ctx.font = "900 40px sans-serif";
        ctx.lineWidth = 6;
        ctx.strokeStyle = "rgba(0,0,0,.7)";
        ctx.strokeText(f.text, 0, 0);
        ctx.fillStyle = f.col;
        ctx.fillText(f.text, 0, 0);
        if (f.sub) {
          ctx.font = "700 15px sans-serif";
          ctx.lineWidth = 4;
          ctx.strokeText(f.sub, 0, 24);
          ctx.fillStyle = "#fff";
          ctx.fillText(f.sub, 0, 24);
        }
        ctx.restore();
      }
      if (g.banner || g.phase === "intro") {
        ctx.fillStyle = "rgba(0,0,0,.6)";
        ctx.fillRect(0, 84, W, 46);
        ctx.fillStyle = g.banner ? g.banner.col : "#fff";
        ctx.font = "800 18px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(g.banner ? g.banner.text : "Get ready", CX, 113);
      }
    }

    // [perf] the court (wall, LED board, wood, lines, gloss) is prerendered into an offscreen canvas
    // for the current camera position; while the camera rests or aims the frame just blits it back.
    const courtCache = { key: "", cv: null, cx: null };
    function drawCourtCached(D) {
      const key = D + "|" + Math.round(g.cam.x * 100) + "|" + Math.round(g.cam.y * 100) + "|" + Math.round(g.cam.z * 100);
      if (courtCache.cv && courtCache.key === key) { ctx.drawImage(courtCache.cv, 0, 0, W, H); return; }
      const atRest = Math.abs(g.co.x) < 0.01 && Math.abs(g.co.y) < 0.01 && Math.abs(g.co.z) < 0.01 && !(g.shake > 0.001);
      if (!atRest) { drawCourt(D); return; }
      if (!courtCache.cv) {
        const cv = document.createElement("canvas");
        cv.width = Math.round(W * RS); cv.height = Math.round(H * RS);
        const cc = cv.getContext && cv.getContext("2d");
        if (!cc) { drawCourt(D); return; }
        courtCache.cv = cv; courtCache.cx = cc;
      }
      const main = ctx;
      ctx = courtCache.cx;
      ctx.setTransform(RS, 0, 0, RS, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      drawCourt(D);
      ctx.globalAlpha = 1;
      ctx = main;
      courtCache.key = key;
      ctx.drawImage(courtCache.cv, 0, 0, W, H);
    }

    function draw() {
      if (!ctx) return;
      ctx.setTransform(RS, 0, 0, RS, 0, 0);
      ctx.globalAlpha = 1;
      const D = g.cfg ? g.cfg.D : o.mode === "freethrow" ? DIST.ft : DIST.mid;
      const bz = D + PH.boardOff, b = g.phase === "flight" || g.phase === "end" ? g.ball : null;
      drawCrowd();
      drawCourtCached(D);
      if (b) drawShadow(b.x, b.z, b.y);
      drawHoopBack(D);
      if (b && b.z > bz) drawBall(b.x, b.y, b.z, b.rot);
      drawBoard(D);
      drawRimNet(D, false);
      if (b && b.z <= bz && b.z >= D - PH.rimR) drawBall(b.x, b.y, b.z, b.rot);
      drawRimNet(D, true);
      if (g.flash > 0) {
        const p = P(0, PH.rimY, D);
        if (p) {
          ctx.globalAlpha = cl(g.flash, 0, 1);
          ctx.drawImage(flareSprite(), p.x - 70, p.y - 70, 140, 140);
          ctx.globalAlpha = 1;
        }
      }
      if (b && b.z < D - PH.rimR && b.z >= 0.02) drawBall(b.x, b.y, b.z, b.rot);
      drawPlayer();
      if (b && b.z < 0.02) drawBall(b.x, b.y, b.z, b.rot);
      // vignette (cached sprite)
      ctx.drawImage(vigSprite(), 0, 0, W, H);
      drawReticle();
      drawPowerBar();
      drawHudCanvas();
    }

    g.step(0);
    g.hud();
    snd("choice");
    if (o.mode !== "practice") sfx("whistle");
    schedule();
  }

  function cleanup(g) {
    if (!g) return;
    g.done = true;
    try { if (g.raf && typeof window.cancelAnimationFrame === "function") window.cancelAnimationFrame(g.raf); } catch (e) {}
    if (g.tmo) clearTimeout(g.tmo);
    (g.listen || []).forEach(([el, ev, fn]) => {
      try { el.removeEventListener(ev, fn, { passive: false }); } catch (e) {}
    });
    if (g.ov && g.ov.parentNode) g.ov.parentNode.removeChild(g.ov);
    g.crowd = null;
    if (G === g) G = null;
    if (!G) {
      const st = document.getElementById("bbs-style");
      if (st && st.parentNode) st.parentNode.removeChild(st);
    }
  }

  function finish() {
    const g = G;
    if (!g || g.done) return;
    const r = g.result || g.m.result();
    cleanup(g);
    if (g.cb) {
      try { g.cb(r); } catch (e) { console.warn("[bbshot] cb", e); }
    }
  }

  // ends the active game: remaining shots are simulated, cb fires once
  function close() {
    const g = G;
    if (!g || g.done) return;
    if (!g.result) g.result = g.m.autoFinish();
    finish();
  }

  function open(mode) {
    play({ mode: MODES.indexOf(mode) >= 0 ? mode : "practice", skill: 70, clutch: 60, title: "Debug: " + (mode || "practice"), myTeam: { name: "You", color: "#1d6fd8" }, oppTeam: { name: "Rivals", color: "#c8322b" } }, (r) => {
      try {
        if (typeof window.notice === "function") window.notice("Shot test", esc(r.summary), null, true);
        else console.log("[bbshot]", r);
      } catch (e) { console.log("[bbshot]", r); }
    });
  }

  window.FL_BBSHOT = {
    play, simulate, open, close,
    active: () => !!G,
    _state: () => G,
    _step: (dt) => { if (G) G.step(dt); },
    // test hook: intro/opp -> skip; aim -> press + release at power p (default: the ideal power for the current aim)
    _tap: (p) => {
      const g = G;
      if (!g) return;
      if (g.phase !== "aim") return g.press();
      g.press();
      g.power = typeof p === "number" ? p : shotParams(g.cfg.D, g.aim.x + g.wob.x, g.aim.y + g.wob.y).p;
      g.release();
    },
    _phys: { PH, DIST, shotParams, launchBall, stepBall, effErr }
  };
})();
