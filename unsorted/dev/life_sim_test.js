// life_sim_test.js - many simulated lives through the Year Engine (cooldowns, conflicts, phases, no errors).
// Run from unsorted/:  node dev/life_sim_test.js | grep -i "FAIL\\|FALLAS"
const fs = require("fs");
const path = require("path");
const vm = require("vm");
let fails = 0;
const ok = (c, m) => {
  if (!c) fails++;
  console.log((c ? "  ok   " : "  FAIL ") + m);
};
const SOURCE = fs.readFileSync(path.resolve(__dirname, "..", "..", "scripts", "tools", "engine.js"), "utf8");

const w = {
  console: { log() {}, warn() {}, error() {} },
  setTimeout,
  clearTimeout,
  setInterval,
  clearInterval,
  performance: { now: () => Date.now() },
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  navigator: {},
  state: { age: 0, lifeId: "sim-0", dead: false, stats: {}, money: 0 },
  dispatchEvent() {},
  addEventListener() {},
};
w.window = w;
vm.createContext(w);
vm.runInContext(SOURCE, w, { filename: "engine.js" });
const E = w.Engine;
E.Year.autoSave = false;

const META = {
  party: { title: "A wild party", category: "fun", cooldown: 1 },
  arrest: { title: "Arrested by the police", category: "legal", cooldown: 4 },
  promotion: { title: "Promotion at work", category: "career", cooldown: 2 },
  illness: { title: "A hospital stay", category: "health", cooldown: 3 },
  lottery: { title: "A lottery prize", category: "money", cooldown: 5 },
  date: { title: "A first date", category: "romance", cooldown: 1 },
  trip: { title: "A summer trip abroad", category: "travel", cooldown: 3 },
  death: { title: "A death in the family", category: "death", cooldown: 6 },
};
const IDS = Object.keys(META);

// phases: every life advances the age once and counts the other phases
const phaseCounts = { world: 0, player: 0, collect: 0, results: 0 };
E.Year.on("advance", () => { w.state.age++; }, { name: "sim.advance", priority: 100 });
E.Year.on("world", () => { phaseCounts.world++; }, { name: "sim.world:" + "x".repeat(60) });
E.Year.on("player", () => { phaseCounts.player++; });
E.Year.on("collect", () => { phaseCounts.collect++; });
E.Year.on("results", () => { phaseCounts.results++; });

const LIVES = 500;
const MAX_YEARS = 80;
let totalYears = 0;
let totalEvents = 0;
let cooldownBad = 0;
let conflictBad = 0;
let duplicateBad = 0;
let ageBad = 0;
const t0 = Date.now();

for (let life = 0; life < LIVES; life++) {
  w.state.age = 0;
  w.state.lifeId = "sim-" + life;
  w.state.__yearEvents = { seen: {} };
  E.Year.resetClaims();
  const lastPlayed = {};
  for (let y = 0; y < MAX_YEARS; y++) {
    const before = w.state.age;
    for (let k = 0; k < 3; k++) {
      if (Math.random() > 0.7) continue;
      const id = IDS[Math.floor(Math.random() * IDS.length)];
      const meta = META[id];
      E.Year.offer({
        id,
        title: meta.title,
        category: meta.category,
        priority: 10 + Math.floor(Math.random() * 90),
        weight: 0.2 + Math.random() * 2,
        cooldown: meta.cooldown,
        run: () => {},
      });
    }
    const ctx = E.Year.run();
    totalYears++;
    if (w.state.age !== before + 1) ageBad++;
    const ageNow = w.state.age;
    const pickedIds = ctx.scheduled.map((e) => e.id);
    if (new Set(pickedIds).size !== pickedIds.length) duplicateBad++;
    for (const ev of ctx.scheduled) {
      const meta = META[ev.id];
      totalEvents++;
      const last = lastPlayed[ev.id];
      if (last != null && ageNow - last < meta.cooldown) cooldownBad++;
      lastPlayed[ev.id] = ageNow;
    }
    for (let i = 0; i < ctx.scheduled.length; i++) {
      for (let j = i + 1; j < ctx.scheduled.length; j++) {
        if (E.Year.conflicts(ctx.scheduled[i].category, ctx.scheduled[j].category)) conflictBad++;
      }
    }
  }
}
const elapsed = Date.now() - t0;
console.log(`  info ${LIVES} lives x ${MAX_YEARS} years = ${totalYears} simulated years, ${totalEvents} scheduled events in ${elapsed} ms`);
ok(totalYears === LIVES * MAX_YEARS, "every simulated life ran every year through the pipeline");
ok(phaseCounts.world === totalYears && phaseCounts.player === totalYears && phaseCounts.collect === totalYears && phaseCounts.results === totalYears, "world, player, collect and results ran once per year");
ok(ageBad === 0, "advance ran once per year in every life");
ok(totalEvents > 0, "events were scheduled across the simulated lives");
ok(cooldownBad === 0, "no event ignored its cooldown in thousands of simulated years");
ok(conflictBad === 0, "no two incompatible categories were scheduled in the same year");
ok(duplicateBad === 0, "the same event was never scheduled twice in one year");
ok(E.Year.stats().runs === totalYears && E.Year.stats().errors === 0, "the engine reports the exact run count and no errors");
ok(elapsed < 15000, "the many-lives simulation stays fast enough for CI");
ok(Array.isArray(E.Year.handlers("world")) && E.Year.handlers("world")[0].name.includes("sim.world"), "phase handlers are listed in Diagnostics");

console.log(fails ? `\nFALLAS: ${fails}` : "\nmany lives simulation OK");
process.exit(fails ? 1 : 0);
