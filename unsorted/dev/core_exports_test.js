// core_exports_test.js - core lexical globals (const/let) are copied to window for the packs
// Run from unsorted/:  node dev/core_exports_test.js | grep -i "FAIL\|FALLAS"
const fs = require("fs"), vm = require("vm"), path = require("path");
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } else console.log("ok " + m); };
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(`const state = { age: 3 }; const say = (t) => (state.last = t); const play = () => 1; const eraFx = () => 2; const inflFx = () => 1.5;
  var renderStats = function () { return "mine"; };`, ctx);
ctx.renderStats = () => "already";
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "..", "scripts", "tools", "core-exports.js"), "utf8"), ctx);
ok(ctx.state && ctx.state.age === 3, "window.state is the core state object");
ctx.say("hi"); ok(ctx.state.last === "hi", "window.say writes through the core say");
ok(typeof ctx.play === "function" && typeof ctx.eraFx === "function" && ctx.inflFx() === 1.5, "play, eraFx, inflFx exposed");
ok(ctx.renderStats() === "already", "existing window values are left alone");
ok(!("nextRank" in ctx) || ctx.nextRank === undefined, "missing core names are skipped");
// the packs this fixes really call window.X
const root = path.join(__dirname, "..", "..");
const uses = [["mod/content-packs/drift.js", "window.say"], ["mod/content-packs/mycartel.js", "window.say"], ["mod/content-packs/golive.js", "window.play"], ["mod/content-packs/ww-roles.js", "window.eraFx"]];
for (const [f, w] of uses) ok(fs.readFileSync(path.join(root, f), "utf8").includes(w), `${f} uses ${w}`);
console.log(fails ? `FALLAS: ${fails}` : "core_exports OK");
