// Prueba la prioridad de queuePopup (core 29) sin navegador: extrae las dos funciones del archivo real.
const fs = require("fs");
const path = require("path");
const src = fs.readFileSync(path.join(__dirname, "..", "..", "scripts", "core", "29-death-and-school.js"), "utf8");
const a = src.indexOf("function queuePopup(e, t) {");
const b = src.indexOf("const rollCounts", a);
if (a < 0 || b < 0) {
  console.log("FAIL no encontre queuePopup/qIndex en 29");
  process.exit(1);
}
const block = src.slice(a, b);
const popupQueue = [];
const runPopupQueue = () => {};
const factory = new Function("popupQueue", "runPopupQueue", "queueTimer", block + "\nreturn { queuePopup, qIndex, timer: () => queueTimer };");
const mod = factory(popupQueue, runPopupQueue, null);
const { queuePopup } = mod;

const names = [];
const mk = (n) => () => names.push(n);
queuePopup(mk("evento1"));
queuePopup(mk("escuela"), 2);
queuePopup(mk("parto"), true);
queuePopup(mk("evento2"));
queuePopup(mk("militar"), 1);
queuePopup(mk("muerte"), 3);

const order = popupQueue.map((f) => f.__flPrio || 0);
const want = [3, 3, 2, 1, 0, 0];
const ok = JSON.stringify(order) === JSON.stringify(want);
console.log((ok ? "ok " : "FAIL ") + "orden de prioridad " + JSON.stringify(order) + " esperado " + JSON.stringify(want));
if (mod.timer() === null) console.log("FAIL no programo runPopupQueue");

// las de misma prioridad mantienen el orden de llegada
popupQueue.length = 0;
queuePopup(mk("a"), 2);
queuePopup(mk("b"), 2);
const seq = popupQueue.map((f) => (f(), names[names.length - 1]));
const ok2 = JSON.stringify(seq) === JSON.stringify(["a", "b"]);
console.log((ok2 ? "ok " : "FAIL ") + "misma prioridad en orden " + JSON.stringify(seq));
process.exit(ok && ok2 && mod.timer() !== null ? 0 : 1);
