// Prueba que Celebrity World tome la fama de las carreras creativas (modelaje / indie / productor).
// Extrae creativeCareer() y syncCareer() del pack real y las corre con un estado falso.
const fs = require("fs");
const path = require("path");
const file = path.join(__dirname, "..", "..", "mod", "content-packs", "celebrity-world.js");
const src = fs.readFileSync(file, "utf8");
const a = src.indexOf("const CREATIVE_IND =");
const b = src.indexOf("// ---------------------------------------------------------------- nombres", a);
if (a < 0 || b < 0) {
  console.log("FAIL no encontre los helpers nuevos");
  process.exit(1);
}
const block = src.slice(a, b);

const pl = { ind: null, prof: "", fame: 0 };
const P = () => pl;
const cl = (v, lo, hi) => Math.max(lo == null ? 0 : lo, Math.min(hi == null ? 100 : hi, v));
const indOf = (id) => ({ profs: id === "fashion" ? ["Model"] : id === "music" ? ["Singer"] : ["X"] });

function run(creative) {
  global.window = {
    FL_CREATIVE: creative
      ? {
          C: () => creative,
          levelOf: (f) => ({ i: f >= 85 ? 5 : f >= 65 ? 4 : f >= 45 ? 3 : f >= 25 ? 2 : f >= 10 ? 1 : 0 }),
        }
      : undefined,
  };
  const f = new Function("P", "cl", "indOf", block + "\nreturn { syncCareer, creativeCareer };");
  return f(P, cl, indOf);
}

let bad = 0;
const check = (name, cond) => {
  console.log((cond ? "ok " : "FAIL ") + name);
  if (!cond) bad++;
};

// 1. Supermodel: fama 90 en modelaje -> fama 90 y profesion "Supermodel"
pl.ind = null; pl.prof = ""; pl.fame = 0;
run({ fame: 90, model: { on: true } }).syncCareer();
check("fama 90 y profesion Supermodel", pl.fame === 90 && pl.prof === "Supermodel" && pl.ind === "fashion");

// 2. Una carrera creativa con poca fama no sube la fama de Celebrity World
pl.fame = 70;
run({ fame: 40 }).syncCareer();
check("no baja la fama que ya tenias", pl.fame === 70);

// 3. Carrera retirada (on:false) no cuenta
pl.ind = "fashion"; pl.prof = "Model"; pl.fame = 20;
const r3 = run({ fame: 90, model: { on: false } }).syncCareer();
check("carrera retirada no cuenta", r3 === null && pl.fame === 20);

// 4. Indie music: industria music
pl.ind = null; pl.prof = ""; pl.fame = 0;
run({ fame: 50, indie: { on: true } }).syncCareer();
check("indie da industria music y fama 50", pl.ind === "music" && pl.fame === 50 && pl.prof === "Singer");

// 5. Sin carreras creativas no toca nada
pl.ind = null; pl.prof = ""; pl.fame = 0;
run(null).syncCareer();
check("sin pack creativo no toca nada", pl.ind === null && pl.fame === 0);

console.log(bad ? "FALLAS " + bad : "celebrity_player_fame OK");
process.exit(bad ? 1 : 0);
