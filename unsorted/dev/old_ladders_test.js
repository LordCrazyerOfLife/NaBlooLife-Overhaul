// old_ladders_test.js - 1800s trades get promotion ladders; special-system jobs stay one rung; no cycles
// Run from unsorted/:  node dev/old_ladders_test.js | grep -i "FAIL\|FALLAS"
const fs = require("fs"), vm = require("vm"), path = require("path");
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } else console.log("ok " + m); };
const src02 = fs.readFileSync(path.join(__dirname, "..", "..", "scripts", "core", "02-avatar-and-faces.js"), "utf8");
const names = [...src02.slice(src02.indexOf("OLD_JOBS = ["), src02.indexOf("].map(([e, t, a, o, n])")).matchAll(/\["([^"]+)", "([^"]+)", ([\de.]+), (\d+), "(\w+)"\]/g)].map((m) => ({ t: m[1], img: m[2], pay: +m[3], minAge: +m[4], cls: m[5], c: "Trade", old: true }));
ok(names.length > 40, "parsed OLD_JOBS from core 02 (" + names.length + ")");
const ctx = { console, setTimeout: () => 0, OLD_JOBS: names, state: { job: { t: "Blacksmith", ladder: [names.find((e) => e.t === "Blacksmith")], rank: 0 } } };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext("var OLD_JOBS = this.OLD_JOBS;" + fs.readFileSync(path.join(__dirname, "..", "old-ladders.js"), "utf8"), ctx);
const L = ctx.FL_OLD_LADDERS;
ok(L && L.applied >= 30, "ladders applied: " + (L && L.applied));
for (const t of Object.keys(L.L)) ok(names.some((e) => e.t === t), "ladder base exists in OLD_JOBS: " + t);
for (const t of ["Coal Miner", "Cave Miner", "Lumberjack", "Soldier", "Bounty Hunter", "Midwife", "Farmer"]) { const e = names.find((x) => x.t === t); ok(!e || !e.ladder, t + " keeps one rung"); }
const bs = names.find((e) => e.t === "Blacksmith");
ok(bs.ladder[0].t === "Blacksmith" && bs.ladder[2].t === "Master Blacksmith" && bs.ladder[2].pay > bs.ladder[1].pay && bs.ladder[1].pay > bs.pay, "blacksmith ladder climbs in title and pay");
ok(bs.ladder.every((r) => r.old && !r.ladder), "rungs are plain old-era jobs");
let cyc = false; try { JSON.stringify(names); } catch { cyc = true; } ok(!cyc, "no circular references (saves stay JSON-safe)");
console.log(fails ? `FALLAS: ${fails}` : "old_ladders OK");
