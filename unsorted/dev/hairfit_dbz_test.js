// hairfit.js: ajuste del pelo DBZ a cada cabeza (planDbz es puro, sin DOM).
const { planDbz } = require("../hairfit.js");
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };

// cabeza sintetica: rectangulo de alpha en un lienzo 250x250 (las caras reales son 250, el pelo 500)
const head = (L, R, top) => {
  const a = new Uint8Array(250 * 250);
  for (let y = top; y < 249; y++) for (let x = L; x <= R; x++) a[y * 250 + x] = 255;
  return a;
};
const run = (L, R, top) => planDbz({ base: head(L, R, top), bw: 250, bh: 250, hw: 500, hh: 500 });

// cabeza adulta de referencia (stage3 m: x 21-228, tope 17 en 250) -> ya encaja, no se toca
ok(run(21, 228, 17) === null, "adulto de referencia: sin cambios");
// bebe (stage0: x 16-234, tope 35): mas ancho y mas baja
const b = run(16, 233, 35);
ok(b && b.sx > 1.0 && b.dy > 30, "bebe: pelo mas ancho (" + (b && b.sx.toFixed(2)) + ") y mas abajo (" + (b && b.dy) + ")");
// nino (stage2: x 24-226, tope 26): mas estrecha, un poco mas baja
const c = run(24, 225, 26);
ok(c && c.sx < 1 && c.dy > 10 && c.dy < 30, "nino: pelo mas estrecho (" + (c && c.sx.toFixed(2)) + ") y algo mas abajo (" + (c && c.dy) + ")");
// mujer adulta (f-stage3: x 24-225, tope 25)
const f = run(24, 225, 25);
ok(f && f.dy > 10 && Math.abs(f.ox - (249 * (1 - f.sx))) < 30, "mujer: baja y queda centrada");
// sin cabeza -> null, sin romper
ok(planDbz({ base: new Uint8Array(250 * 250), bw: 250, bh: 250, hw: 500, hh: 500 }) === null, "sin cabeza: null");
console.log(fails ? "\n" + fails + " FALLAS" : "\nTODO OK");
process.exit(fails ? 1 : 0);
