// Test for the Harder Money toggle (window.hardInc). Run from unsorted/: node dev/hard_money_test.js
const fs = require("fs");
const path = require("path");

let fails = 0;
let asserts = 0;
function check(name, got, want) {
  asserts++;
  if (!Object.is(got, want)) {
    fails++;
    console.log(`FAIL ${name}: got ${String(got)} want ${String(want)}`);
  }
}

// Mirror of the helper in scripts/core/25-health-and-event-picker.js
function makeHardInc(hardMoney) {
  const mods = { hardMoney };
  return (n) => (typeof n === "number" && n > 0 && mods.hardMoney ? Math.max(1, Math.round(n * 0.65)) : n);
}
const on = makeHardInc(true);
const off = makeHardInc(false);

check("100 on -> 65", on(100), 65);
check("100 off -> 100", off(100), 100);
check("0 stays 0", on(0), 0);
check("negative stays", on(-50), -50);
check("NaN stays NaN", on(NaN), NaN);
check("string stays string", on("100"), "100");
check("undefined stays undefined", on(undefined), undefined);
check("1 floors to 1", on(1), 1);
check("3 rounds to 2", on(3), 2);
check("10.5 -> 7", on(10.5), 7);
check("Infinity stays", on(Infinity), Infinity);

// The real source must define the default, the helper and the 0.65 factor.
const srcPath = path.join(__dirname, "..", "..", "scripts", "core", "25-health-and-event-picker.js");
const src = fs.readFileSync(srcPath, "utf8");
check("source has hardMoney default", /hardMoney:\s*!0/.test(src), true);
check("source exposes window.hardInc", /window\.hardInc\s*=/.test(src), true);
check("source uses 0.65", /Math\.round\(n \* 0\.65\)/.test(src), true);

// Settings row must exist in 26.
const menuPath = path.join(__dirname, "..", "..", "scripts", "core", "26-menus-and-saves.js");
const menu = fs.readFileSync(menuPath, "utf8");
check("settings has Harder Money", /"hardMoney"[\s\S]{0,120}"Harder Money"/.test(menu), true);
check("settings icon exists", /hardMoney[\s\S]{0,80}emoji\/1f4b0\.png/.test(menu), true);

console.log(
  `hard_money_test: ${asserts - fails}/${asserts} OK${fails ? `, ${fails} FALLAS` : ""}`,
);
if (fails) process.exit(1);
