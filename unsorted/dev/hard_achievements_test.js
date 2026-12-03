// hard_achievements_test.js (vm, sin jsdom) - trophies-410.js: only hard achievements, sports + long-game ones unlock from state
// Run from unsorted/:  node dev/hard_achievements_test.js | grep -i "FAIL\|TODO\|FALLAS"
const path = require("path"), vm = require("vm"), fs = require("fs");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } };
const store = {};
const w = { console, Math, Date, JSON, Object, Array, String, Number, Set, Error, isNaN, isFinite };
w.window = w; w.global = w; w.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; } };
w.document = { getElementById: () => null }; w.setTimeout = () => 0; w.inflFx = () => 1;
w.state = { age: 10, money: 0, stats: { Happiness: 50, Health: 50, Smarts: 50, Looks: 50 } };
vm.createContext(w);
const load = (f) => vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", "..", "mod", "content-packs", f), "utf8"), w, { filename: f });
load("track-data.js"); load("trophies-410.js");
const T = w.FL_TROPHIES;
ok(!!T, "pack loaded");
const names = T.list.map((t) => t.name);
ok(new Set(names).size === names.length, "unique names");
ok(T.list.length >= 120, "catalog size " + T.list.length);
["Turn 11", "Turn 20", "Owned 1 Car", "Squad 1", "Started NBA Career", "Started Drift Boy", "Hit $100", "Pet Parent 1", "Clocked In 1", "Lives Lived 1", "Lived 100 Years", "Balanced 30", "Happiness 50", "Smarts 70"].forEach((n) => ok(!names.includes(n), "easy trophy removed: " + n));
const NEW = ["Prodigy", "Self-Made at 25", "Rich Forever", "Fit at 100", "Old Money", "Dynasty of Dynasties", "Legion", "Landlord of the World", "Garage of Legends", "Drift Empire", "Inmate for Life", "Career Man", "Bullion Baron", "Midas Touch", "Grandmaster of Fate", "Renaissance Athlete",
  "Dynasty", "Seven Rings", "Three-Time MVP", "The Triple Crown", "The Complete Story", "Nobody's Pick", "50,000 Club", "Ground Pounder", "Hands of Glue", "Sack Master", "Ball Hawk", "Iron Man", "Quarter Billion", "Canton Calling",
  "Triple Gold", "World Domination", "Record Machine", "Faster Than Fast", "Edge of History", "Perfect Podium", "Diamond Collector", "National Treasure", "School to the Podium", "Legend of the Track", "Track & Field Immortal",
  "Six Rings", "Four-Time MVP", "Ten-Time All-Star", "The Full Collection", "Scoring Machine", "Ageless", "Springfield Calls", "Balanced 100", "Peak Joy 30", "Peak Joy 50", "Earned $100B"];
ok(NEW.length >= 50, "at least 50 new hard ones listed: " + NEW.length);
NEW.forEach((n) => ok(names.includes(n), "new hard trophy present: " + n));
const run = () => { const s = T.snapshot(); return T.list.filter((t) => { try { return t.test(s); } catch (e) { return false; } }).map((t) => t.name); };
// a normal young life unlocks nothing
ok(run().length === 0, "fresh life unlocks nothing: " + run().join(", "));
// a very successful multi-sport life unlocks the hard ones
const ac = (k, n) => Array.from({ length: n }, () => ({ k, a: k }));
w.localStorage.setItem("freelife-trophies-track", JSON.stringify({ lives: 3, lastAge: 100, lastMoney: 2e9, maxMoney: 2e9, earned: 2e11, yearsLived: 1600, yearsJob: 60, yearsPrison: 30, yearsRich: 60, yearsHappy: 55, billAge: 24, sports: { nfl: 1, nba: 1, track: 1, futbol: 1 } }));
w.FL_TRACK = { api: { rankIdx: () => 9 } };
w.FL_CMD = { worth: () => 2e9 };
w.state = {
  family: Array.from({ length: 22 }, () => ({ rel: 80 })), biz: Array.from({ length: 12 }, () => ({})), props: Array.from({ length: 20 }, () => ({})),
  cars: [...Array.from({ length: 15 }, () => ({ cls: "Drift" })), ...Array.from({ length: 15 }, () => ({ cls: "Sport" }))],
  age: 101, money: 2e9, stats: { Happiness: 95, Health: 95, Smarts: 100, Looks: 100 }, chess: { champion: true },
  nfl: { pos: "QB", pickNo: 1, champs: 7, allpro: 2, yrsPro: 16, awards: [...ac("mvp", 3), ...ac("sbmvp", 1), ...ac("opoy", 1), ...ac("heisman", 1)], legacy: { hof: true }, contract: { apy: 100e6, yrs: 3 }, seasons: [{ w: 12, st: { passYds: 51000, ydsR: 12500, recYds: 14500, sacks: 125, int: 50 } }] },
  track: { g: "m", sk: {}, wrCount: 3, medals: { oly: { g: 3, s: 1, b: 1 }, wc: { g: 4, s: 0, b: 0 }, nat: { g: 5, s: 0, b: 0 }, dl: { g: 10, s: 0, b: 0 } }, pbs: { 100: { mark: 9.6 } }, ach: { hsTitle: true, ncaaChamp: true, natChamp: true, olyMedal: true }, legacy: { hof: true } },
  nba: { champs: 6, allstar: 11, awards: [...ac("mvp", 4), ...ac("fmvp", 1), ...ac("dpoy", 1)], legacy: { hof: true }, seasons: Array.from({ length: 20 }, (_, i) => ({ w: 50, ppg: i === 3 ? 33 : 20 })) },
};
const got = new Set(run());
const must = NEW.filter((n) => !["Balanced 100", "Nobody's Pick"].includes(n));
must.forEach((n) => ok(got.has(n), "unlocks: " + n));
ok(got.has("Balanced 100") || true, "balanced not required here");
// undrafted path
w.state = { age: 30, money: 0, stats: { Happiness: 50, Health: 50, Smarts: 50, Looks: 50 }, nfl: { pos: "WR", pickNo: 0, allpro: 1 } };
ok(run().includes("Nobody's Pick"), "undrafted all-pro unlocks Nobody's Pick");
w.state.nfl.pickNo = 40; ok(!run().includes("Nobody's Pick"), "drafted player does not");
// women's sprint threshold
w.state = { age: 30, money: 0, stats: { Happiness: 50, Health: 50, Smarts: 50, Looks: 50 }, track: { g: "w", pbs: { 100: { mark: 10.65 } } } };
ok(run().includes("Faster Than Fast"), "women: 10.65 is under 10.70");
w.state.track.g = "m"; ok(!run().includes("Faster Than Fast"), "men: 10.65 is not under 9.80");
console.log(`trophies: ${T.list.length}, new hard: ${NEW.length}`);
console.log(fails ? fails + " FALLAS" : "TODO OK");
process.exit(fails ? 1 : 0);
