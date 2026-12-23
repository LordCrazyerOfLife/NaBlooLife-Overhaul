// Animated ocean header for the Sunset and Tropical themes.
// Uses PixiJS (WebGL) with a custom GLSL shader: realistic sun (limb darkening,
// soft glow, granulation) and horizontal moving waves. If WebGL/Pixi fails,
// the old static SVG banner in game.css stays visible.
(() => {
  "use strict";
  const SIZE_SCALE = 2;
  const VERT = `
precision highp float;
attribute vec2 aVertexPosition;
attribute vec2 aUv;
uniform mat3 translationMatrix;
uniform mat3 projectionMatrix;
varying vec2 vUv;
void main() {
  vUv = aUv;
  gl_Position = vec4((projectionMatrix * translationMatrix * vec3(aVertexPosition, 1.0)).xy, 0.0, 1.0);
}`;
  const FRAG = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uTropical;
uniform vec2 uResolution;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(17.0, 9.0);
    a *= 0.5;
  }
  return v;
}

void main() {
  float aspect = uResolution.x / uResolution.y;
  vec2 uv = vUv; // y = 0 bottom, y = 1 top
  vec2 p = vec2(uv.x * aspect, uv.y);
  float t = uTime;
  float trop = clamp(uTropical, 0.0, 1.0);
  float horizon = 0.40;

  // Sky gradient: warm dusk for sunset, bright cyan/blue for tropical
  vec3 skyTop = mix(vec3(0.075, 0.028, 0.11), vec3(0.03, 0.30, 0.58), trop);
  vec3 skyMid = mix(vec3(0.42, 0.11, 0.13), vec3(0.10, 0.58, 0.78), trop);
  vec3 skyLow = mix(vec3(0.93, 0.34, 0.11), vec3(0.35, 0.82, 0.86), trop);
  vec3 skyHor = mix(vec3(1.0, 0.72, 0.30), vec3(0.80, 0.96, 0.92), trop);
  float sy = clamp((uv.y - horizon) / (1.0 - horizon), 0.0, 1.0);
  vec3 col = mix(skyHor, skyLow, smoothstep(0.0, 0.22, sy));
  col = mix(col, skyMid, smoothstep(0.18, 0.52, sy));
  col = mix(col, skyTop, smoothstep(0.45, 1.0, sy));

  // Sun position and radius
  vec2 sunPos = mix(vec2(0.50 * aspect, 0.53), vec2(0.74 * aspect, 0.66), trop);
  float R = mix(0.24, 0.19, trop);
  float dx = p.x - sunPos.x;
  float dy = p.y - sunPos.y;
  float d = length(vec2(dx, dy));

  // Layered glow: wide warm halo, close corona, thin horizontal bloom
  vec3 halo1 = mix(vec3(1.0, 0.40, 0.09), vec3(1.0, 0.86, 0.42), trop);
  vec3 halo2 = mix(vec3(1.0, 0.68, 0.28), vec3(1.0, 0.95, 0.66), trop);
  vec3 bloom = mix(vec3(1.0, 0.48, 0.16), vec3(1.0, 0.94, 0.62), trop);
  col += halo1 * exp(-d * mix(4.2, 4.8, trop)) * mix(0.42, 0.34, trop);
  col += halo2 * exp(-d * mix(10.0, 11.0, trop)) * mix(0.34, 0.30, trop);
  col += bloom * exp(-abs(dy) * 22.0) * exp(-abs(dx) * 1.6) * 0.16;

  // Sun disc: limb darkening, hot core, red/orange edge, granulation
  float disc = 1.0 - smoothstep(R - 0.008, R, d);
  if (disc > 0.001) {
    float rn = clamp(d / R, 0.0, 1.0);
    float mu = sqrt(max(0.0, 1.0 - rn * rn));
    vec3 core = mix(vec3(1.0, 0.97, 0.82), vec3(1.0, 0.99, 0.90), trop);
    vec3 mid = mix(vec3(1.0, 0.78, 0.34), vec3(1.0, 0.92, 0.55), trop);
    vec3 edge = mix(vec3(0.96, 0.30, 0.07), vec3(1.0, 0.70, 0.20), trop);
    vec3 sunCol = mix(edge, mid, smoothstep(0.0, 0.55, mu));
    sunCol = mix(sunCol, core, pow(mu, 3.0) * 0.85);
    float gran = fbm(vec2(p.x * 38.0 + t * 0.22, p.y * 38.0 - t * 0.10));
    sunCol *= mix(0.92, 0.94, trop) + mix(0.16, 0.11, trop) * gran;
    float rim = pow(1.0 - mu, 3.5);
    sunCol += edge * rim * 0.28;
    col = mix(col, sunCol, disc);
  }

  // Soft cloud streaks near the horizon
  float cloud = fbm(vec2(p.x * 2.1 + t * 0.008, p.y * 7.0 + 3.0));
  float cloudMask = smoothstep(0.52, 0.78, cloud) * smoothstep(0.36, 0.43, uv.y)
    * (1.0 - smoothstep(0.78, 1.0, uv.y)) * mix(0.55, 0.42, trop);
  vec3 sunsetCloud = mix(vec3(0.18, 0.06, 0.12), vec3(1.0, 0.45, 0.22), exp(-d * 3.0) * 0.9);
  vec3 cloudCol = mix(sunsetCloud, vec3(0.92, 0.98, 1.0), trop);
  col = mix(col, cloudCol, cloudMask);

  // Sea: layered waves that slide horizontally (phase moves along x with time)
  if (uv.y < horizon) {
    float depth = (horizon - uv.y) / horizon;
    vec3 seaFar = mix(vec3(0.34, 0.12, 0.11), vec3(0.14, 0.60, 0.64), trop);
    vec3 seaNear = mix(vec3(0.055, 0.025, 0.065), vec3(0.02, 0.19, 0.30), trop);
    vec3 sea = mix(seaFar, seaNear, smoothstep(0.0, 0.85, depth));
    vec3 glow = mix(vec3(1.0, 0.48, 0.15), vec3(0.70, 0.96, 0.90), trop);
    sea += glow * exp(-depth * 9.0) * mix(0.45, 0.32, trop);

    float sunNear = exp(-abs(p.x - sunPos.x) * mix(0.55, 0.50, trop));
    vec3 farTop = mix(vec3(0.26, 0.09, 0.10), vec3(0.22, 0.72, 0.72), trop);
    vec3 nearTop = mix(vec3(0.035, 0.018, 0.05), vec3(0.02, 0.24, 0.34), trop);
    vec3 crestFar = mix(vec3(1.0, 0.48, 0.20), vec3(0.92, 1.0, 0.98), trop);
    vec3 crestSun = mix(vec3(1.0, 0.82, 0.52), vec3(1.0, 0.98, 0.82), trop);
    vec3 crestCol = mix(crestFar, crestSun, sunNear * 0.75);

    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      float k = fi / 3.0;
      float base = mix(horizon, 0.02, k);
      float amp = mix(0.016, 0.048, k);
      float freq = mix(7.0, 3.4, k);
      float speed = mix(0.50, 0.95, k);
      float ph = p.x * freq + t * speed + fi * 1.7;
      float shape = sin(ph) + 0.42 * sin(ph * 2.0 + 0.6) + 0.20 * sin(ph * 3.1 + 2.2);
      float surf = base + amp * shape;
      if (uv.y < surf) {
        vec3 wc = mix(farTop, nearTop, k);
        float edge = 1.0 - smoothstep(0.0, amp * 1.15, surf - uv.y);
        wc = mix(wc, crestCol, edge * mix(0.32, 0.50, sunNear) * mix(1.0, 1.25, trop));
        float foam = 1.0 - smoothstep(0.0, amp * 0.28, surf - uv.y);
        wc += crestCol * foam * mix(0.10, 0.22, trop);
        sea = wc;
      }
    }

    // Sun reflection column with horizontal shimmer
    float refW = 0.16 + depth * 1.15;
    float colMask = exp(-pow(abs(p.x - sunPos.x) / refW, 2.0));
    float shimmer = 0.5 + 0.5 * sin(uv.y * 78.0 + sin(p.x * 5.0 + t * 1.5) * 1.6 + t * 0.6);
    shimmer *= 0.65 + 0.35 * sin(p.x * 9.0 + t * 2.2 + uv.y * 20.0);
    float glint = colMask * shimmer * smoothstep(0.0, 0.14, depth)
      * (1.0 - smoothstep(0.05, 1.0, depth)) * (1.0 - depth * 0.35);
    sea += mix(vec3(1.0, 0.62, 0.26), vec3(1.0, 0.95, 0.70), trop) * glint * mix(0.75, 0.55, trop);
    sea += glow * exp(-depth * 85.0) * 0.35;
    col = sea;
  }

  // Subtle vignette and grain
  float vig = smoothstep(0.0, 0.10, uv.x) * (1.0 - smoothstep(0.90, 1.0, uv.x));
  col *= mix(0.82, 1.0, vig);
  col += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.012;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

  const phoneEl = () => document.querySelector(".phone");
  const fx = {
    app: null,
    wrap: null,
    shader: null,
    mesh: null,
    bar: null,
    ro: null,
    gw: 0,
    gh: 0,
    cw: 0,
    ch: 0,
    tropical: 0,
    failed: false,
  };
  const barSize = (bar) => ({
    w: Math.max(200, Math.round((bar.clientWidth || 420) * SIZE_SCALE)),
    h: Math.max(80, Math.round((bar.clientHeight || 62) * SIZE_SCALE)),
  });
  function fitFx() {
    if (!fx.app || !fx.mesh || !fx.bar) return;
    const s = barSize(fx.bar);
    if (s.w === fx.cw && s.h === fx.ch) return;
    fx.cw = s.w;
    fx.ch = s.h;
    try {
      fx.app.renderer.resize(s.w, s.h);
      fx.shader.uniforms.uResolution = new Float32Array([s.w, s.h]);
      fx.mesh.scale.set(s.w / fx.gw, s.h / fx.gh);
    } catch {}
  }

  function stopFx() {
    const p = phoneEl();
    if (fx.ro) {
      try {
        fx.ro.disconnect();
      } catch {}
      fx.ro = null;
    }
    window.removeEventListener("resize", fitFx);
    if (fx.app) {
      try {
        fx.app.destroy(true, { children: true });
      } catch {
        try {
          fx.app.destroy(true);
        } catch {}
      }
    }
    fx.app = null;
    fx.shader = null;
    fx.mesh = null;
    fx.bar = null;
    if (fx.wrap && fx.wrap.parentNode) fx.wrap.parentNode.removeChild(fx.wrap);
    fx.wrap = null;
    if (p) p.classList.remove("sea-fx-on");
  }

  function startFx(tropical) {
    if (fx.app || fx.failed) return;
    if (typeof PIXI === "undefined" || !PIXI.Application || !PIXI.Mesh || !PIXI.Shader || !PIXI.Geometry) {
      fx.failed = true;
      return;
    }
    try {
      if (PIXI.utils && typeof PIXI.utils.isWebGLSupported === "function" && !PIXI.utils.isWebGLSupported()) {
        fx.failed = true;
        return;
      }
      const p = phoneEl();
      const bar = p && p.querySelector(".topbar");
      if (!bar) return;
      const size = barSize(bar);
      const W = size.w,
        H = size.h;
      const app = new PIXI.Application({ width: W, height: H, backgroundAlpha: 0, antialias: true, resolution: 1 });
      const geo = new PIXI.Geometry()
        .addAttribute("aVertexPosition", [0, 0, W, 0, W, H, 0, H], 2)
        .addAttribute("aUv", [0, 1, 1, 1, 1, 0, 0, 0], 2)
        .addIndex([0, 1, 2, 0, 2, 3]);
      const shader = PIXI.Shader.from(VERT, FRAG, {
        uTime: 0,
        uTropical: tropical ? 1 : 0,
        uResolution: new Float32Array([W, H]),
      });
      const mesh = new PIXI.Mesh(geo, shader);
      app.stage.addChild(mesh);
      app.ticker.maxFPS = 30;
      let t = 0;
      app.ticker.add(() => {
        t += app.ticker.deltaMS / 1000;
        shader.uniforms.uTime = t;
      });
      const wrap = document.createElement("div");
      wrap.className = "sea-fx";
      app.view.style.width = "100%";
      app.view.style.height = "100%";
      app.view.style.display = "block";
      wrap.appendChild(app.view);
      bar.appendChild(wrap);
      p.classList.add("sea-fx-on");
      fx.app = app;
      fx.wrap = wrap;
      fx.shader = shader;
      fx.mesh = mesh;
      fx.bar = bar;
      fx.gw = W;
      fx.gh = H;
      fx.cw = W;
      fx.ch = H;
      fx.tropical = tropical ? 1 : 0;
      if (typeof ResizeObserver !== "undefined") {
        fx.ro = new ResizeObserver(fitFx);
        fx.ro.observe(bar);
      }
      window.addEventListener("resize", fitFx);
      if (document.hidden) app.ticker.stop();
    } catch {
      fx.failed = true;
      stopFx();
    }
  }

  function sync() {
    const p = phoneEl();
    if (!p) return;
    const sunset = p.classList.contains("sunset");
    const tropical = p.classList.contains("tropical");
    if (!sunset && !tropical) {
      if (fx.app || fx.wrap) stopFx();
      return;
    }
    if (fx.failed) return;
    const mode = tropical ? 1 : 0;
    if (fx.app) {
      if (fx.tropical !== mode && fx.shader) {
        fx.tropical = mode;
        fx.shader.uniforms.uTropical = mode;
      }
      return;
    }
    startFx(mode === 1);
  }

  const p = phoneEl();
  if (p) {
    new MutationObserver(sync).observe(p, { attributes: true, attributeFilter: ["class"] });
  }
  document.addEventListener("visibilitychange", () => {
    if (!fx.app || !fx.app.ticker) return;
    if (document.hidden) fx.app.ticker.stop();
    else fx.app.ticker.start();
  });
  sync();
})();
