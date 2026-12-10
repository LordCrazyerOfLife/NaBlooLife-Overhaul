// era_money_test.js - window.inflFx exposed for packs + pro sports pay index by year
// Run from unsorted/:  node dev/era_money_test.js | grep -i "FAIL\|FALLAS"
const fs = require("fs"), vm = require("vm"), path = require("path");
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } else console.log("ok " + m); };
const ctx = { console, Math }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext("var state = { birthYear: 1990, age: 36, era: null }; const inflFx = (r) => Math.pow(r || 1.03, state.birthYear + state.age - 2026);", ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "..", "scripts", "tools", "era-money.js"), "utf8"), ctx);
ok(typeof ctx.inflFx === "function" && Math.abs(ctx.inflFx() - 1) < 1e-9, "window.inflFx exposed (packs used to get 1 forever)");
const I = ctx.FL_SPORT_IDX;
ok(Math.abs(I(2026) - 1) < 1e-9, "2026 = 1");
const nba = (y) => Math.round(11.5e6 * I(y));
ok(nba(1950) > 2000 && nba(1950) < 15000, "1950 average NBA pay ~ $5k (" + nba(1950) + ")");
ok(nba(1980) > 100000 && nba(1980) < 300000, "1980 ~ $170k (" + nba(1980) + ")");
ok(nba(2000) > 2.5e6 && nba(2000) < 5e6, "2000 ~ $3.6M (" + nba(2000) + ")");
let mono = true; for (let y = 1880; y < 2060; y++) if (I(y + 1) < I(y)) mono = false; ok(mono, "index never goes down");
ok(I(2036) > 1.4 && I(2036) < 1.5, "after 2026 +4%/yr");
vm.runInContext("state.birthYear = 1930; state.age = 25", ctx); ok(Math.abs(I() - I(1955)) < 1e-12, "defaults to the life's year");
console.log(fails ? `FALLAS: ${fails}` : "era_money OK");
