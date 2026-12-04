/* Test Node: update-log.js (sin navegador). Solo imprime FAIL. */
const fs = require("fs"), path = require("path"), vm = require("vm");
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("  FAIL " + m); } };
const g = global; g.window = g; const store = {};
g.localStorage = { getItem: (k) => store[k] || null, setItem: (k, v) => (store[k] = v) };
g.sList = { innerHTML: "", scrollTop: 0, querySelectorAll: () => [], insertAdjacentHTML(w, h) { this.innerHTML = h + this.innerHTML; } };
g.sTitle = {}; g.sSub = { style: {} }; g.sBack = {}; g.screen = { classList: { add() {}, remove() {} } };
const cards = []; g.jCard = (o) => cards.push(o);
g.document = { getElementById: (id) => (id === "ulRow" && /id="ulRow"/.test(sList.innerHTML) ? { onclick: null } : null) };
g.openMainMenu = function () { sList.innerHTML = ""; };
g.CONTENT_PACKS = { MODS: [{ id: "a", name: "Pack A", desc: "x".repeat(300) }], isOn: () => true, open() { g.__opened = 1; } };
vm.runInThisContext(fs.readFileSync(path.join(__dirname, "..", "..", "scripts/tools/update-log.js"), "utf8"));
const U = window.UPDATE_LOG; ok(U && U.UPDATES.length >= 3, "UPDATE_LOG cargado");
const ids = new Set(U.UPDATES.map((u) => u.id)); ok(ids.size === U.UPDATES.length, "ids unicos");
for (const u of U.UPDATES) { ok(/^\d{4}-\d\d-\d\d$/.test(u.date) && u.title && u.items.length, "entrada " + u.id); for (const l of u.items) ok(/^(NEW|FIX|CHANGE):/.test(l), "linea sin etiqueta: " + l.slice(0, 30)); }
ok(U.unseenCount() === U.UPDATES.length, "todo es nuevo al inicio");
setTimeout(() => {
  openMainMenu(); ok(/Update Log/.test(sList.innerHTML) && /new\)/.test(sList.innerHTML), "fila con insignia NEW");
  U.open(); ok(/Features in the game/.test(sList.innerHTML) && /Military overhaul/.test(sList.innerHTML), "pantalla del log");
  ok(U.unseenCount() === 0, "abrir el log marca todo como visto");
  openMainMenu(); ok(!/new\)/.test(sList.innerHTML), "ya sin insignia");
  console.log(fails ? "FALLAS: " + fails : "TODO OK"); process.exit(fails ? 1 : 0);
}, 400);
