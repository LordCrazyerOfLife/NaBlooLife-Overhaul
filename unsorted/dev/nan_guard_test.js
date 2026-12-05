// node dev/nan_guard_test.js : nan-guard.js restores the previous amount on every bad write
const fs = require("fs"), vm = require("vm"), path = require("path");
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } };
const src = fs.readFileSync(path.join(__dirname, "../../scripts/tools/nan-guard.js"), "utf8");
const queue = []; const ctx = { console: { warn() {} , log() {} }, setTimeout: (f) => { queue.push(f); return 0; }, setInterval: () => 0, clearInterval() {}, Date, Math, Number, Object, WeakMap, Set, String, JSON, Error };
ctx.window = ctx; ctx.notice = () => { ctx.__notices = (ctx.__notices || 0) + 1; };
ctx.state = { age: 30, money: 5000, cash: 100, stats: { Happiness: 50, Health: 70 } };
vm.createContext(ctx); vm.runInContext(src, ctx);
const S = () => vm.runInContext("state", ctx), G = ctx.FL_NANGUARD;
S().money = 7000; ok(S().money === 7000, "normal write works");
for (const bad of [NaN, undefined, "abc", Infinity, null, {}]) { S().money = bad; ok(S().money === 7000, "money keeps 7000 after " + String(bad)); }
S().money = S().money + undefined; ok(S().money === 7000, "money += undefined is ignored (the classic NaN)");
S().money += NaN; ok(S().money === 7000, "money += NaN is ignored");
S().cash = NaN; ok(S().cash === 100, "cash is protected too");
ok(G.log().length >= 8 && /\|/.test(G.log()[0].stack) && G.log()[0].key === "money", "log has entries with a stack");
ok(G.report().includes("money <-"), "report text");
// 'notice' only once
queue.forEach((f) => f()); ok(ctx.__notices === 1, "one toast per session, got " + ctx.__notices);
// stats / age
S().stats.Happiness = NaN; S().age = NaN; G.sweep(); ok(S().stats.Happiness === 50 && S().age === 30, "stats and age restored by the sweep");
// a layer on top (like laundering.js): it delegates to the guard's accessor
{ const st = S(); const d = Object.getOwnPropertyDescriptor(st, "money"); let v = d.get.call(st);
  Object.defineProperty(st, "money", { configurable: true, enumerable: true, get: () => d.get.call(st), set(nv) { const n = Number(nv); if (!Number.isFinite(n)) return; v = n; d.set.call(st, n); } });
  st.money = 9000; ok(st.money === 9000, "layer on top writes through"); st.money = NaN; ok(st.money === 9000, "layer on top keeps value"); st.money = st.money + undefined; ok(st.money === 9000, "bad arithmetic through the layer"); }
// a new life replaces the state object
ctx.state = { age: 0, money: 0, cash: 0, stats: { Happiness: 50 } }; G.sweep();
S().money = 123; ok(S().money === 123, "new life: normal write"); S().money = NaN; ok(S().money === 123, "new life: protected after the sweep");
ctx.state.money = 0; // plain property replaced
console.log(fails ? "FALLAS: " + fails : "TODO OK"); process.exit(fails ? 1 : 0);
