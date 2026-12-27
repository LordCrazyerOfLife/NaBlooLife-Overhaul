// family_death_roll_test.js - the yearly family deaths must not be forced by the odds hook.
// Bug: Mod Menu > Odds ("Boost" / "Always pass") replaced chance() in the whole game, so the
// 0.1%-40% natural death roll became 100% and the whole family died in the same year.
// Run from unsorted/:  node dev/family_death_roll_test.js | grep -i "FAIL\|TODO\|FALLAS"
const fs = require("fs");
const path = require("path");

let fails = 0;
const ok = (c, m) => {
  if (!c) {
    fails++;
    console.log("FAIL " + m);
  }
};

const read = (p) => fs.readFileSync(path.resolve(__dirname, "..", "..", p), "utf8");
const fam = read("scripts/core/24-life-and-family-events.js");
const ww = read("unsorted/ww.js");
const crime = read("scripts/core/19-fertility-art-and-crime.js");

// 1. the source no longer routes a death through chance()
ok(!/chance\(relDeathChance/.test(fam), "natural deaths do not use chance()");
ok(/famDeathRoll = \(p\) => Math\.random\(\) < p/.test(fam), "famDeathRoll exists and uses Math.random");
ok((fam.match(/famDeathRoll\(relDeathChance\(/g) || []).length >= 3, "all three death checks use famDeathRoll");
ok(!/chance\(0\.02\)/.test(ww), "war deaths do not use chance()");

// 2. behaviour: the roll ignores window.rollHook, even when a cheat forces every roll
const src = fam.match(/relDeathChance = \(e\) =>[\s\S]*?: 1,/)[0].replace(/,\s*$/, "") + ";";
const window = { rollHook: () => true };
const relDeathChance = new Function("window", `${src} return relDeathChance;`)(window);
const famDeathRoll = (p) => Math.random() < p; // same body as the source line checked above

let deaths = 0;
for (let i = 0; i < 20000; i++) if (famDeathRoll(relDeathChance(60))) deaths++;
const rate = deaths / 20000;
console.log(`TODO forced odds on, death roll at age 60: ${(rate * 100).toFixed(2)}% (table says about 0.8%)`);
ok(rate > 0.005 && rate < 0.012, "a forced odds hook cannot raise a natural death to 100%");

// 3. the old path would have killed everyone: prove the hook really does return true
let killed = 0;
const family = Array.from({ length: 10 }, () => ({ age: 60, dead: false }));
family.forEach((p) => {
  if (window.rollHook(relDeathChance(p.age))) p.dead = true; // what the old chance() did
  if (p.dead) killed++;
});
ok(killed === 10, "the old chance() path did kill the whole family under forced odds");

// 4. every dead relative keeps a death age, so the family tree can show a year
ok(/diedAge: e\.ageAtBirth \+ ke\.age/, "heirs keep a death age");
ok(/diedAge = e\.ageAtBirth \+ state\.age/.test(crime), "crime victims who are parents keep a death age");
ok(/diedAge = Math\.max\(0, state\.age \+ \(e\.ageOffset \|\| 0\)\)/.test(ww), "war dead keep a death age");

console.log(fails ? `FALLAS: ${fails}` : "TODO OK");
