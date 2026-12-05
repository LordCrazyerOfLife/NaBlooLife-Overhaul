// node dev/dexter_plus_test.js : loads the real dexter.js + dexter-plus.js with a fake game and simulates many lives
const fs = require("fs"), vm = require("vm"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, "../../mod/content-packs", f), "utf8");
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } };
function world(seed) {
  const titles = {}, errors = [], arrests = [];
  const handlers = [];
  const el = () => ({ innerHTML: "", style: {}, classList: { add() {}, remove() {}, contains: () => false }, querySelectorAll: () => [], querySelector: () => null, addEventListener(t, f) { handlers.push(f); }, insertAdjacentHTML() {} });
  const ctx = { console: { log() {}, warn: (...a) => errors.push(a.join(" ")), error: (...a) => errors.push(a.join(" ")) }, Math, JSON, Date, Array, Object, Number, String, Set, Map, Promise, parseInt, isFinite,
    setTimeout: (f) => { try { f(); } catch (e) { errors.push("timeout:" + e.message); } return 0; }, setInterval: () => 0, clearInterval() {},
    document: { readyState: "complete", getElementById: () => el(), addEventListener() {}, createElement: el },
    localStorage: { getItem: () => null, setItem() {} },
    CHEV: "", BACK_ICON: "", usd: (n) => "$" + n, localPrice: (n) => n, renderStats() {}, say() {}, play() {}, queuePopup: (f) => f(),
    arrest: (a, b) => arrests.push(a), aliveParents: () => [{ role: "Father", rel: 50 }], makeLover: (o) => ({ first: "Alex", last: "Rowe", g: o.g }), loveInterest: (e, t) => titles["LOVE"] = (titles["LOVE"] || 0) + 1,
    sTitle: { textContent: "" }, sSub: { style: {} }, sBack: { innerHTML: "" }, sList: el(), screen: el() };
  ctx.window = ctx;
  ctx.SERIAL = { start: () => (titles["SERIAL.start"] = (titles["SERIAL.start"] || 0) + 1) };
  ctx.state = { age: 25, money: 2e6, dead: false, prison: null, stats: { Happiness: 60, Health: 80, Smarts: 60 }, record: 0,
    serial: { on: true, kills: 6, fame: 45, notice: 55, evidence: 20, famous: true, revealed: true },
    family: [{ kind: "child", first: "Sam", g: "m", ageOffset: -24, rel: 60 }], lovers: [], spouse: null, veteran: false, milYears: 0 };
  let pending = 0;
  ctx.jCard = (o) => {
    titles[o.title] = (titles[o.title] || 0) + 1;
    if (!o.choices || !o.choices.length) return;
    if (++pending > 400) return;
    const c = o.choices[Math.floor(Math.random() * o.choices.length)];
    try { c[1](); } catch (e) { errors.push("choice(" + o.title + "):" + e.message); }
  };
  ctx.notice = () => {};
  vm.createContext(ctx);
  vm.runInContext(rd("dexter.js"), ctx);
  vm.runInContext(rd("dexter-plus.js"), ctx);
  return { ctx, titles, errors, arrests, handlers, reset: () => (pending = 0) };
}
const W = world();
const { ctx } = W;
ok(ctx.FL_DEXTER && ctx.FL_DEXTER_PLUS && ctx.FL_DEXTER_HOOKS && ctx.FL_DEXTER_HOOKS.onCapture, "both packs + hooks loaded");
ok(ctx.FL_DEXTER_HOOKS.riskMod() === 0 || typeof ctx.FL_DEXTER_HOOKS.riskMod() === "number", "riskMod numeric");
// many lives
const seen = {};
for (let life = 0; life < 60; life++) {
  const w = world();
  const st = w.ctx.state;
  for (let y = 0; y < 45; y++) {
    st.age++; w.reset();
    if (y % 3 === 0) { st.serial.kills += 1; st.serial.notice = Math.min(100, st.serial.notice + 5); }
    try { w.ctx.FL_DEXTER._tick(); } catch (e) { w.errors.push("tick:" + e.message); }
    const s = st.serial, d = s.dexter;
    for (const [k, v] of [["notice", s.notice], ["fame", s.fame], ["evidence", s.evidence], ["urge", d.urge], ["discipline", d.code.discipline], ["trust", d.plus && d.plus.trust], ["Health", st.stats.Health], ["Happiness", st.stats.Happiness]]) {
      if (v != null && !(v >= 0 && v <= 100 && Number.isFinite(v))) { ok(false, `${k} out of range: ${v}`); }
    }
    if (st.age > 90) break;
  }
  try { JSON.stringify(st); } catch { ok(false, "state not JSON-pure"); }
  w.errors.length && ok(false, "errors: " + w.errors.slice(0, 2).join(" | "));
  for (const k of Object.keys(w.titles)) seen[k] = (seen[k] || 0) + w.titles[k];
}
for (const t of ["Vengeance", "Brought In", "Task Force", "Off the Case", "The Invitation", "In the Headlines", "He Knows", "Held Back"]) ok(seen[t] > 0, "event never fired: " + t);
// player actions and the menu
{
  const w = world(); const P = w.ctx.FL_DEXTER_PLUS; w.ctx.FL_DEXTER._state();
  for (const f of ["tauntPolice", "tauntFamily", "leakPolice", "plant", "befriend", "teachKid", "circle"]) { w.state; try { w.reset(); P[f](() => {}); } catch (e) { ok(false, f + " threw " + e.message); } }
  try { P._open(); } catch (e) { ok(false, "menu threw " + e.message); }
  const p = P._state(); ok(p && typeof p.trust === "number", "plus state exists");
}
// table talk + keepsake
{
  const w = world(); const P = w.ctx.FL_DEXTER_PLUS; const d = w.ctx.FL_DEXTER._state();
  let fin = 0; const s = { name: "Test Killer", bond: true, weapon: "knife" };
  P._onCapture(s, () => fin++);
  ok(fin === 1 && P._state().trophies.length === 1, "capture: table talk finishes and bond gives a keepsake");
  w.ctx.state.age = 16; let f2 = 0; P._onCapture(s, () => f2++); ok(f2 === 1, "under 18 skips the talk but still finishes");
}
// origins: adult only violence, teen learns a Code without any violence, vet leads to SERIAL.start
{
  const w = world(); const P = w.ctx.FL_DEXTER_PLUS; const st = w.ctx.state; st.serial = null; st.age = 16;
  P._origin(); ok(w.titles["Strange Urges"] === 1 && st.dxOrigin.teen, "teen origin card");
  st.dxOrigin.code = true; st.age = 18; P._origin(); ok(w.titles["SERIAL.start"] >= 1, "18 with the Code starts the career card");
  const v = world(); v.ctx.state.serial = null; v.ctx.state.veteran = true; v.ctx.state.milYears = 4; v.ctx.state.age = 30;
  let hit = false; for (let i = 0; i < 80 && !hit; i++) { v.ctx.state.dxOrigin = {}; v.ctx.FL_DEXTER_PLUS._origin(); hit = !!v.titles["Back Home"]; } ok(hit, "veteran origin card appears");
  const k = world(); k.ctx.state.age = 17; k.ctx.FL_DEXTER_PLUS._tick(); ok(Object.keys(k.titles).length === 0, "no events at 17");
}
console.log(fails ? "FALLAS: " + fails : "TODO OK");
process.exit(fails ? 1 : 0);
