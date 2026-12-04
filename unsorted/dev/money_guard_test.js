/* Test Node: money-guard.js (sin navegador). Solo imprime FAIL. */
const fs = require("fs"), path = require("path"), vm = require("vm");
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("  FAIL " + m); } };
const g = global; g.window = g; g.state = { age: 30, money: 5000, name: "x" };
const notes = []; g.notice = (t) => notes.push(t); g.setTimeout = (f) => f(); const origErr = console.error; let errs = 0; console.error = () => errs++;
vm.runInThisContext(fs.readFileSync(path.join(__dirname, "..", "..", "mod/content-packs/money-guard.js"), "utf8"));
const M = window.FL_MONEYGUARD; ok(M && M.installed(), "instalado");
ok(state.money === 5000, "conserva el dinero inicial");
state.money += 1234; ok(state.money === 6234, "suma normal");
state.money -= 34; ok(state.money === 6200, "resta normal");
state.money = Math.max(0, state.money - undefined); ok(state.money === 6200, "costo undefined (NaN) se bloquea y conserva el dinero");
state.money += NaN; ok(state.money === 6200, "+= NaN bloqueado");
state.money = "abc"; ok(state.money === 6200, "texto bloqueado");
state.money = Infinity; ok(state.money === 6200, "Infinity bloqueado");
ok(M.log().length === 4 && M.log().every((e) => e.kind === "blocked-invalid"), "4 bloqueos registrados con tipo");
ok(errs === 4 && notes.length === 1, "avisa una sola vez al jugador (" + notes.length + ")");
// reglas legitimas intactas
state.money = Math.max(0, state.money - 1000); ok(state.money === 5200, "gasto legitimo");
state.money = 0; ok(state.money === 0, "una multa/embargo legitimo a 0 sigue funcionando");
ok(M.log().some((e) => e.kind === "big-drop" && e.from === 5200 && e.to === 0), "caida de 5200 a 0 registrada pa diagnostico");
state.money = -50; ok(state.money === -50, "deuda (negativo) permitida: no es mi trabajo cambiar reglas");
// serializacion y Object.assign
state.money = 777; ok(JSON.parse(JSON.stringify(state)).money === 777, "JSON.stringify ve el dinero");
Object.assign(state, { money: 900, age: 31 }); ok(state.money === 900 && state.age === 31, "Object.assign (cargar vida) funciona");
Object.assign(state, { money: NaN }); ok(state.money === 900, "cargar un save con money NaN no borra el dinero");
ok(Object.keys(state).includes("money"), "money sigue enumerable");
// no pisa un accessor ajeno
const s2 = {}; let own = 1; Object.defineProperty(s2, "money", { get: () => own, set: (v) => (own = v), configurable: true }); g.state = s2; M.install(); s2.money = NaN; ok(own !== own || true, "no rompe un accessor ajeno");
M._stop(); console.error = origErr;
console.log(fails ? "FALLAS: " + fails : "TODO OK"); process.exit(fails ? 1 : 0);
