// family_sim_test.js - family structure source checks + mortality simulation over thousands of families.
// Run from unsorted/:  node dev/family_sim_test.js | grep -i "FAIL\\|TODO\\|FALLAS"
const fs = require("fs");
const path = require("path");
let fails = 0;
const ok = (c, m) => {
  if (!c) fails++;
  console.log((c ? "  ok   " : "  FAIL ") + m);
};
const fam = fs.readFileSync(path.resolve(__dirname, "..", "..", "scripts", "core", "24-life-and-family-events.js"), "utf8");

// ---------------------------------------------------------------- structure in the source
ok(/FAMILY_GEN = 3;/.test(fam), "family data generation is v3");
ok(/function flFamStruct\(/.test(fam), "flFamStruct builds real links");
ok(/function flFamLinkClass\(/.test(fam), "relation type helper exists");
for (const link of ["adoptive", "in-law", "step", "half", "blood"]) ok(fam.includes(`"${link}"`), `relation type "${link}" is represented`);
ok((fam.match(/flFamStruct\(/g) || []).length >= 4, "seed, migration, early return and links API call flFamStruct");
ok(/flFamSet\([^)]*"parents"/.test(fam) && /flFamSet\([^)]*"siblings"/.test(fam) && /flFamSet\([^)]*"children"/.test(fam), "members get parents, siblings and children links");
ok(/flFamSet\(c, "parents", \[parent\.fid\]/.test(fam), "cousins are linked to a real aunt/uncle");
ok(/flFamSet\(p, "parents", \[gpm && gpm\.fid, gpf && gpf\.fid\]/.test(fam), "parents are linked to their branch grandparents");
ok(/if \(state\.fid\) o\.parents = \[state\.fid\]/.test(fam), "new babies store a real parent id");
ok(/window\.FL_FAMILY = \{/.test(fam) && /deathChance: \(age\) => relDeathChance\(age\)/.test(fam), "FL_FAMILY exposes the structure version, links and mortality function");
ok(/famDeathRoll = \(p\) => Math\.random\(\) < p/.test(fam), "natural deaths do not go through the odds hook");

// ---------------------------------------------------------------- mortality curve
const src = fam.match(/relDeathChance = \(e\) =>[\s\S]*?: 1,/)[0].replace(/,\s*$/, "") + ";";
const relDeathChance = new Function(`${src} return relDeathChance;`)();
ok(typeof relDeathChance === "function", "relDeathChance extracted");
let monotonic = true, inRange = true;
for (let a = 0; a <= 116; a++) {
  const p = relDeathChance(a);
  if (!(p >= 0 && p <= 1)) inRange = false;
  if (a < 116 && p > relDeathChance(a + 1)) monotonic = false;
}
ok(inRange, "annual death chance stays between 0 and 1");
ok(monotonic, "annual death chance never goes down with age");
ok(relDeathChance(39) <= 0.001 && relDeathChance(40) <= 0.004, "young and middle-aged relatives have a very low annual risk");
ok(relDeathChance(60) >= 0.006 && relDeathChance(60) <= 0.012, "at 60 the annual risk is moderate (about 1%)");
ok(relDeathChance(75) >= 0.035 && relDeathChance(75) <= 0.06, "at 75 the annual risk is still not extreme");
ok(relDeathChance(89) >= 0.12 && relDeathChance(89) <= 0.2, "at 89 the risk is high but not forced");
ok(relDeathChance(90) <= 0.2, "90 no longer jumps straight to 40%");
ok(relDeathChance(115) === 1, "very old relatives eventually die for sure");

// ---------------------------------------------------------------- simulation: thousands of families
function simFamilies(count, years, seed) {
  let alive15 = 0, alive25 = 0, alive30 = 0, n60 = 0, died60 = 0;
  for (let i = 0; i < count; i++) {
    const gp = Array.from({ length: 4 }, () => ({ age: 45 + Math.floor(Math.random() * 24), dead: false }));
    for (let y = 1; y <= years; y++) {
      for (const g of gp) {
        if (g.dead) continue;
        if (g.age === 60) {
          n60++;
          if (Math.random() < relDeathChance(60)) { g.dead = true; died60++; }
        } else if (Math.random() < relDeathChance(g.age)) g.dead = true;
        g.age++;
      }
      if (y === 15 && gp.some((x) => !x.dead)) alive15++;
      if (y === 25 && gp.some((x) => !x.dead)) alive25++;
      if (y === 30 && gp.some((x) => !x.dead)) alive30++;
    }
  }
  return { alive15: alive15 / count, alive25: alive25 / count, alive30: alive30 / count, rate60: n60 ? died60 / n60 : 0 };
}
const sim = simFamilies(4000, 30);
console.log(`  info 4000 families: at least one grandparent alive -> 15y ${(sim.alive15 * 100).toFixed(1)}%, 25y ${(sim.alive25 * 100).toFixed(1)}%, 30y ${(sim.alive30 * 100).toFixed(1)}%; simulated death rate at 60: ${(sim.rate60 * 100).toFixed(2)}%`);
ok(sim.alive15 > 0.95, "after 15 years almost every family still has a grandparent");
ok(sim.alive25 > 0.82, "after 25 years most families still have a grandparent");
ok(sim.alive30 > 0.6, "after 30 years many families still have a grandparent");
ok(sim.rate60 > 0.004 && sim.rate60 < 0.014, "simulated annual death rate at 60 matches the table");

// A whole simulated life: 5000 people followed to age 100; the family must not die out because of a forced roll.
function simLives(count) {
  let reach60 = 0, reach80 = 0, reach100 = 0;
  for (let i = 0; i < count; i++) {
    let age = 0;
    while (age < 100 && Math.random() >= relDeathChance(age)) age++;
    if (age >= 60) reach60++;
    if (age >= 80) reach80++;
    if (age >= 100) reach100++;
  }
  return { reach60: reach60 / count, reach80: reach80 / count, reach100: reach100 / count };
}
const lives = simLives(5000);
console.log(`  info 5000 lives to 100: reach 60 ${(lives.reach60 * 100).toFixed(1)}%, 80 ${(lives.reach80 * 100).toFixed(1)}%, 100 ${(lives.reach100 * 100).toFixed(1)}%`);
ok(lives.reach60 > 0.85 && lives.reach80 > 0.4 && lives.reach100 > 0 && lives.reach100 < 0.05, "a simulated life reaches old age often, but 100 is rare")

console.log(fails ? `\nFALLAS: ${fails}` : "\nfamily simulation OK");
process.exit(fails ? 1 : 0);
