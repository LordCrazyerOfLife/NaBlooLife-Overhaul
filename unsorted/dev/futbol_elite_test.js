// futbol_elite_test.js - elite maths + awards + living squads for the Football Career mod.
// Run from unsorted/:  node dev/futbol_elite_test.js | grep -i "FAIL\|TODO\|FALLAS"
const path = require("path");
const vm = require("vm");
const fs = require("fs");

const ROOT = path.resolve(__dirname, "..", "..");
const CP = path.join(ROOT, "mod", "content-packs");

let fails = 0;
const ok = (c, m) => {
  if (!c) {
    fails++;
    console.log("FAIL " + m);
  }
};

// minimal browser + game stubs
const w = { console, Math, Date, JSON, Object, Array, String, Number, Set, Map, isNaN, isFinite, parseInt, parseFloat };
w.window = w;
w.global = w;
w.usd = (n) => "$" + Math.round(n);
w.rnd = Math.random;
w.say = () => {};
w.sayIt = () => {};
w.playSnd = () => {};
w.renderAll = () => {};
w.noticeIt = () => {};
w.money = (n) => "$" + Math.round(n);
w.jCard = () => {};
w.openScreen = () => {};
w.sList = { innerHTML: "", scrollTop: 0 };
w.document = {
  getElementById: () => null,
  querySelector: () => null,
  createElement: () => ({ style: {}, classList: { toggle() {}, add() {}, remove() {} }, appendChild() {}, setAttribute() {} }),
  head: { appendChild() {} },
  body: { appendChild() {} },
  addEventListener: () => {},
};
w.setTimeout = () => 0;
w.setInterval = () => 0;
w.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
w.CHEV = "";
w.state = {
  age: 26,
  birthYear: 2000,
  money: 0,
  first: "Test",
  last: "Player",
  country: "Spain",
  birthCountry: "Spain",
};
w.renderStats = () => {};
w.play = () => {};

vm.createContext(w);
for (const f of ["futbol-data.js", "futbol-squads.js", "futbol-events.js", "futbol.js"]) {
  const p = path.join(CP, f);
  vm.runInContext(fs.readFileSync(p, "utf8"), w, { filename: f });
}
ok(!!w.FL_FUTBOL, "mod loaded");
ok(!!w.FL_FUTBOL.season, "season API exposed");

// --- 1. real squads are there
const squads = w.FL_FUTBOL.squads("real-madrid");
ok(Array.isArray(squads) && squads.length >= 16, "Real Madrid squad has real players");
ok(squads.some((p) => /Kylian Mbapp/.test(p.n)), "Mbappe is in the Real Madrid squad");
ok(w.FL_FUTBOL.squads("inter-miami-cf").some((p) => /Messi/.test(p.n)), "Messi is in the Miami squad");

// every real squad points at a club that exists, and no placeholder name slipped in
const realIds = Object.keys(w.FL_FUTBOL_SQUADS);
const clubIds = new Set();
for (const l of w.FL_FUTBOL_DATA.leagues) for (const c of l.clubs) clubIds.add(c.id);
const orphans = realIds.filter((id) => !clubIds.has(id));
ok(orphans.length === 0, "real squads only use real club ids (orphans: " + orphans.join(",") + ")");
const bad = [];
realIds.forEach((id) => w.FL_FUTBOL_SQUADS[id].forEach(([n]) => /\?| no$/.test(n) && bad.push(n)));
ok(bad.length === 0, "no placeholder player names (" + bad.slice(0, 3).join(",") + ")");
console.log("TODO real squads:", realIds.length, "clubs,", realIds.reduce((a, id) => a + w.FL_FUTBOL_SQUADS[id].length, 0), "players");

// --- 2. elite output: 99 striker at an elite club must produce elite numbers
function career(skill, clubId, pos, age) {
  const club = (() => {
    for (const l of w.FL_FUTBOL_DATA.leagues) for (const c of l.clubs) if (c.id === clubId) return c;
    return null;
  })();
  ok(!!club, "club " + clubId);
  const f = {
    v: 1,
    active: true,
    pro: true,
    youth: false,
    club,
    pos,
    skill,
    attrs: {},
    fit: 92,
    fatigue: 10,
    plan: "normal",
    fame: 80,
    form: 70,
    coachRel: 70,
    clubRel: 70,
    hype: 60,
    wage: 300000,
    potential: 99,
    seasonAge: -1,
    trainYear: -1,
    seasonNo: 0,
    pending: false,
    flowDone: false,
    mods: { atk: 0, def: 0, luck: 0 },
    contract: { wage: 300000, years: 3, release: 0 },
    nat: { called: true, caps: 20, goals: 10, debut: 0, hist: [] },
    trophies: [],
    history: [],
    recent: [],
    highlights: [],
    lastSeason: null,
    injury: null,
    ban: 0,
    career: { apps: 0, goals: 0, assists: 0, seasons: 0 },
    captain: false,
    obj: null,
    memLog: [],
    trainLeft: 0,
    tab: "today",
    retired: false,
  };
  w.state.futbol = f;
  w.state.age = age;
  return f;
}

const ST = 0, CAM = 3, CM = 4, CB = 7;
const runs = (n, skill, clubId, pos, age) => {
  const out = [];
  for (let i = 0; i < n; i++) {
    career(skill, clubId, pos, age);
    const s = w.FL_FUTBOL.season();
    out.push(s);
  }
  const avg = (k) => out.reduce((a, s) => a + s[k], 0) / out.length;
  const max = (k) => Math.max(...out.map((s) => s[k]));
  const min = (k) => Math.min(...out.map((s) => s[k]));
  return { out, avg, max, min };
};

const elite = runs(120, 99, "real-madrid", ST, 26);
console.log(`TODO elite ST 99 Real Madrid: goals avg ${elite.avg("goals").toFixed(1)} (min ${elite.min("goals")} max ${elite.max("goals")}), assists avg ${elite.avg("assists").toFixed(1)}, apps ${elite.avg("apps").toFixed(1)}`);
ok(elite.avg("goals") >= 35, "99 striker average goals >= 35 (got " + elite.avg("goals").toFixed(1) + ")");
ok(elite.max("goals") >= 45, "99 striker can reach 45+ goals (got " + elite.max("goals") + ")");
ok(elite.avg("goals") + elite.avg("assists") >= 55, "99 striker 55+ goal contributions on average");

const mid = runs(120, 70, "real-madrid", ST, 26);
console.log(`TODO ST 70 Real Madrid: goals avg ${mid.avg("goals").toFixed(1)} (max ${mid.max("goals")})`);
ok(mid.avg("goals") < elite.avg("goals") * 0.45, "70 striker scores far less than 99 (70: " + mid.avg("goals").toFixed(1) + ")");

const avgPro = runs(120, 70, "elche", ST, 26);
console.log(`TODO ST 70 Elche: goals avg ${avgPro.avg("goals").toFixed(1)}`);
ok(avgPro.avg("goals") < elite.avg("goals") * 0.5, "a 70 striker never scores like a 99 striker");

const creator = runs(120, 99, "barcelona", CAM, 25);
console.log(`TODO elite CAM 99: goals ${creator.avg("goals").toFixed(1)} assists ${creator.avg("assists").toFixed(1)}`);
ok(creator.avg("assists") >= 22, "elite playmaker reaches 22+ assists (got " + creator.avg("assists").toFixed(1) + ")");

const def = runs(120, 99, "real-madrid", CB, 27);
console.log(`TODO elite CB 99: goals ${def.avg("goals").toFixed(1)} assists ${def.avg("assists").toFixed(1)}`);
ok(def.avg("goals") < 12, "defenders do not score like strikers");

const young = runs(80, 85, "real-madrid", ST, 19);
const peak = runs(80, 85, "real-madrid", ST, 27);
console.log(`TODO age curve ST 85: age 19 ${young.avg("goals").toFixed(1)} vs age 27 ${peak.avg("goals").toFixed(1)}`);
ok(young.avg("goals") < peak.avg("goals"), "teenagers score less than players in their prime");

// --- 3. awards: rank is a number, repeat wins possible, winners have real seasons
const trophies = (r) => r.out.reduce((a, s) => a + s.awards.length, 0);
ok(trophies(elite) > 0, "elite seasons win individual awards");
const ballons = elite.out.filter((s) => s.ballon).length;
console.log(`TODO Ballon d'Or in 120 elite seasons: ${ballons}`);
ok(ballons > 25, "an elite 99 season wins the Ballon d'Or often (got " + ballons + "/120)");
// a normal (not perfect) elite season leaves room for a rival
let rivalWins = 0;
for (let i = 0; i < 120; i++) {
  const fm = career(93, "barcelona", ST, 27);
  fm.form = 45 + (i % 20);
  fm.fit = 74;
  const s = w.FL_FUTBOL.season();
  if (!s.ballon) rivalWins++;
}
console.log(`TODO rival winner with a normal 93 season: ${rivalWins}/120`);
ok(rivalWins > 10, "rival players can beat a normal elite season (got " + rivalWins + "/120)");
const hundreds = elite.out.filter((s) => s.goals + s.assists >= 100).length;
console.log(`TODO 100+ goal contributions in 120 elite seasons: ${hundreds}`);
ok(hundreds < 12, "100+ contributions stay extremely rare (got " + hundreds + "/120)");
ok(elite.out.every((s) => Number.isInteger(s.ballonRank) && s.ballonRank >= 1), "every season has a ranking");
ok(elite.out.some((s) => s.awardTable && s.awardTable.length >= 5), "award table has rivals");

// four in a row: no repeat penalty, so the same dominant player can keep winning
career(99, "real-madrid", ST, 26);
const f = w.state.futbol;
let streak = 0;
let best = 0;
for (let s = 0; s < 10; s++) {
  f.skill = 99;
  f.form = 70;
  f.club = (() => {
    for (const l of w.FL_FUTBOL_DATA.leagues) for (const c of l.clubs) if (c.id === "real-madrid") return c;
    return null;
  })();
  const sum = w.FL_FUTBOL.season();
  streak = sum.ballon ? streak + 1 : 0;
  best = Math.max(best, streak);
}
console.log(`TODO best Ballon d'Or streak in 10 perfect seasons: ${best}`);
ok(best >= 2, "back-to-back Ballon d'Ors are possible (got streak " + best + ")");

// --- 4. living world: squads age and stars move
const world = w.FL_FUTBOL.world();
ok(!!world && typeof world === "object", "world state exists");
const before = JSON.stringify(w.FL_FUTBOL.squads("real-madrid").slice(0, 3));
w.state.age += 6;
w.FL_FUTBOL.squads("real-madrid");
w.FL_FUTBOL.squads("liverpool");
const after = JSON.stringify(w.FL_FUTBOL.squads("real-madrid").slice(0, 3));
ok(before !== after, "six seasons later the Real Madrid squad is different");
const ages = w.FL_FUTBOL.squads("barcelona").map((p) => p.age);
ok(ages.every((a) => a >= 16 && a <= 45), "ages stay in a sane range");

console.log(fails ? `FALLAS: ${fails}` : "TODO OK");
