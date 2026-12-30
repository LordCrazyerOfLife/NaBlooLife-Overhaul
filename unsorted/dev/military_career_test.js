/* Focused Node test for military-career.js (no browser). Prints FAIL and counts. */
const fs = require("fs"), path = require("path"), vm = require("vm");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("  FAIL " + m); } };
const root = path.resolve(__dirname, "..", "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

const cards = [], notes = [];
const g = global;
g.window = g;
g.state = { age: 28, birthYear: 1998, country: "us", stats: { Health: 96, Happiness: 92, Smarts: 92 }, money: 0, record: 0, medals: [], dead: false,
  job: { c: "Navy", t: "Sergeant", rank: 3, yrs: 6, tenure: 6, perf: 92, pay: 40000, ladder: Array.from({ length: 8 }, (_, i) => ({ t: "R" + i, pay: 30000 + i * 4000 })) } };
g.clamp = (x) => Math.max(0, Math.min(100, x));
g.rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
g.chance = (p) => Math.random() < p;
g.pickR = (a) => a[Math.floor(Math.random() * a.length)];
g.renderStats = g.renderAvatar = g.crimeSnd = g.play = () => {};
g.say = () => {};
g.die = (why) => (g.__died = why);
g.arrest = () => {};
g.awardMedal = (n, o) => state.medals.push({ name: n, note: o && o.note, age: state.age });
g.whenClear = (f) => f();
g.screen = { classList: { remove() {} } };
g.sList = { innerHTML: "", prepend() {}, querySelector: () => ({}), querySelectorAll: () => [], scrollTop: 0 };
g.sTitle = {}; g.sSub = { style: {} }; g.sBack = {}; g.BACK_ICON = ""; g.CHEV = "";
g.jCard = (o) => (cards.push(o), o);
g.notice = (t, d, cb) => (notes.push([t, d]), cb && cb());
g.isMil = () => true;
g.openSpecialForces = () => {};
g.MOD_FLAGS = { get: () => true };
g.document = { getElementById: () => ({ addEventListener() {} }) };
g.setTimeout = (f) => f();

// Load in the same order as content-packs: dependant military-career, then SFW packs.
vm.runInThisContext(read("mod/content-packs/military-career.js"), { filename: "military-career.js" });
const M = window.FL_MILCAREER;
ok(!!M && M.version === 2, "FL_MILCAREER loaded");
vm.runInThisContext(read("mod/content-packs/special-forces-world.js"), { filename: "sfw.js" });
for (const f of ["sfw-more-units", "sfw-ops", "sfw-veterans"]) vm.runInThisContext(read("mod/content-packs/" + f + ".js"), { filename: f + ".js" });
const W = window.FL_SFWORLD;
ok(!!W && W.UNITS.length === 18, "SFW still has 18 units (no added units)");
ok(M.CORE_UNITS.length === 7, "core SOF still has 7 units (no added units)");

// ---- 0. every elite unit has its own named entry game
const allIds = [...M.CORE_UNITS.map((c) => c.id), ...W.UNITS.map((u) => u.id)];
ok(allIds.length === 25, "25 elite units total (7 + 18)");
ok(Object.keys(M.ENTRY_GAMES).length === 25, "25 entry games (one per elite unit)");
for (const id of allIds) {
  const g = M.ENTRY_GAMES[id];
  ok(!!g && !!g.name && !!g.instruction && typeof g.run === "function", id + " has its own entry game");
}
const gameNames = allIds.map((id) => M.ENTRY_GAMES[id] && M.ENTRY_GAMES[id].name);
ok(new Set(gameNames).size === 25, "all 25 entry games have different names: " + gameNames.join(", "));
ok(M.entryGameInfo("sas").name === "Fan Dance" && /MARCH/.test(M.entryGameInfo("sas").instruction), "SAS entry game info is Hearts... Fan Dance");
ok(M.entryGameInfo("seals").name === "Surf Passage", "SEAL entry game info is Surf Passage");

// ---- 1. icon mappings exist and the three swapped crest files are distinct
const expectIcons = { spetsnaz: "sf-spetsnaz", sayeret: "sf-sayeret", legion: "sf-legion", sas: "sf-sas", unit269: "sf-unit269" };
for (const [id, icon] of Object.entries(expectIcons)) {
  const u = W.UNITS.find((x) => x.id === id);
  ok(u && u.icon === icon, id + " icon should be " + icon);
  ok(fs.existsSync(path.join(root, "unsorted/mil", icon + ".png")), "missing icon " + icon);
}
const b1 = fs.readFileSync(path.join(root, "unsorted/mil/sf-spetsnaz.png"));
const b2 = fs.readFileSync(path.join(root, "unsorted/mil/sf-sayeret.png"));
const b3 = fs.readFileSync(path.join(root, "unsorted/mil/sf-legion.png"));
ok(!b1.equals(b2) && !b2.equals(b3) && !b1.equals(b3), "three crest files must be distinct");
ok(b1.length === 86277 && b2.length === 89689 && b3.length === 79571, "crest files are the corrected contents (spetsnaz/sayeret/legion)");
for (const u of W.UNITS) ok(fs.existsSync(path.join(root, "unsorted/mil", u.icon + ".png")), u.id + " icon file exists");
for (const c of M.CORE_UNITS) ok(fs.existsSync(path.join(root, "unsorted/mil", c.icon + ".png")), c.id + " core icon exists");

// ---- 2. entry game: pass / fail / injury / retry (no browser uses the fallback outcome)
const sas = W.UNITS.find((u) => u.id === "sas");
let joined = 0, fail = 0;
for (let i = 0; i < 200; i++) {
  state.job.sf = null; state.job.sfw = null; state.job.sfTry = 0; state.stats = { Health: 95, Happiness: 90, Smarts: 90 }; g.__died = null; cards.length = 0; notes.length = 0;
  W.runSelection(sas);
  if (state.job.sfw === "sas") joined++; else fail++;
}
ok(joined > 30, "SAS high stats join often (" + joined + "/200)");
ok(fail > 0, "SAS tryout can fail (" + fail + "/200)");
let lowJoin = 0;
for (let i = 0; i < 200; i++) {
  state.job.sf = null; state.job.sfw = null; state.job.sfTry = 0; state.stats = { Health: 45, Happiness: 40, Smarts: 50 }; g.__died = null; cards.length = 0; W.runSelection(sas);
  if (state.job.sfw === "sas") lowJoin++;
}
ok(lowJoin < joined * 0.2, "SAS low stats fail most of the time (" + lowJoin + "/200)");
// deterministic fail then injury + retry next year
state.job.sf = null; state.job.sfw = null; state.job.sfTry = 0; state.job.c = "Army"; state.job.rank = 3; state.job.perf = 90; state.country = "gb";
state.stats = { Health: 95, Happiness: 90, Smarts: 90 }; delete state.milCareer; cards.length = 0; notes.length = 0;
const seq = [0.99, 0.0]; const oldR = Math.random; Math.random = () => (seq.length ? seq.shift() : 0.5);
W.runSelection(sas);
Math.random = oldR;
ok(notes.some((x) => /Medical drop/.test(x[0])) && M.state().injuries.length > 0, "tryout injury ends selection with medical drop");
ok(state.job.sfw === null && state.job.sfTry === state.age, "injured candidate cannot retry in the same year");
ok(W.reqRows(sas).some((r) => /Haven't tried this year/.test(r[1]) && r[0] === "❌"), "same-year retry is blocked");
state.age += 1;
ok(W.reqRows(sas).some((r) => /Haven't tried this year/.test(r[1]) && r[0] === "✅"), "retry opens next year");
state.age -= 1;
// deterministic fail without injury: washed out, no join
state.job.sf = null; state.job.sfw = null; state.job.sfTry = 0; state.job.c = "Army"; state.job.rank = 3; state.job.perf = 90; state.country = "gb"; state.stats = { Health: 95, Happiness: 90, Smarts: 90 }; delete state.milCareer; notes.length = 0;
const oldR2 = Math.random; Math.random = () => 0.99; W.runSelection(sas); Math.random = oldR2;
ok(state.job.sfw === null && notes.some((x) => /Returned to Unit \(RTU\)/.test(x[0])), "failed SAS game is RTU without joining");
state.job.sfTry = 0; cards.length = 0; M.tryoutMeta(W.UNITS[0]); // metadata works
ok(M.tryoutMeta(sas).needs.phys >= 55 && M.tryoutMeta(sas).needs.nav >= 55, "tryout needs built");
// retry blocked same year, allowed next year: reqRows uses sfTry
state.job.sfTry = state.age; state.job.sfw = null; state.job.sf = null; state.country = "gb"; state.stats = { Health: 95, Happiness: 90, Smarts: 90 }; state.job.perf = 90; state.job.c = "Army"; state.job.rank = 3;
ok(M.tryoutMeta(sas) && true, "tryout meta available");
// core SOF tryout (Navy SEALs)
state.job = { c: "Navy", t: "Seaman", rank: 0, yrs: 1, tenure: 1, perf: 85, pay: 30000, ladder: Array.from({ length: 8 }, (_, i) => ({ t: "R" + i, pay: 30000 + i * 3000 })) };
state.stats = { Health: 96, Happiness: 92, Smarts: 90 };
let coreJoin = 0;
for (let i = 0; i < 80; i++) {
  state.job.sf = null; state.job.sfTry = 0; state.job.c = "Navy"; state.job.rank = 0; state.stats = { Health: 96, Happiness: 92, Smarts: 90 }; g.__died = null; cards.length = 0;
  M.coreCard(M.CORE_UNITS.find((c) => c.id === "seals"));
  let n = 0; while (cards.length && n++ < 20) { const c = cards.shift(); if (c.choices) c.choices[0][1](); }
  if (state.job.sf === "Navy SEALs") coreJoin++;
}
ok(coreJoin > 15, "SEAL core tryout can be passed (" + coreJoin + "/80)");

// ---- squad + wounds + memorial (old save lazy init)
state.job = { c: "Navy", t: "Sergeant", rank: 2, yrs: 4, tenure: 4, perf: 80, pay: 40000, ladder: Array.from({ length: 8 }, (_, i) => ({ t: "R" + i, pay: 30000 + i * 3000 })), sfw: "sas", sf: "SAS", squad: null };
delete state.milCareer;
const sq = M.ensureSquad();
ok(sq && sq.unit === "sas" && sq.members.length >= 4, "squad generated lazily for old save");
ok(sq.members.every((m) => m.name && m.role && typeof m.loyalty === "number"), "squad members named with roles and loyalty");
const fallen = sq.members[0]; M.woundSquadMember(fallen, true, "Test op");
ok(fallen.status === "dead" && M.state().memorial.length === 1, "dead teammate recorded in memorial");
M.woundSquadMember(sq.members[1], false, "Test op");
ok(sq.members[1].status === "wounded", "wounded teammate can recover");

// ---- 5. loadout from owned guns and attachments
g.FL_ARMS = {
  state: () => state.arms, owned: () => (state.arms ? state.arms.guns || [] : []),
  name: (g) => g.name, stats: (g) => ({ power: g.power || 0.1 }), pic: () => "emoji/1f52b.png",
};
state.arms = { guns: [{ uid: 1, id: "akm", name: "AKM", power: 0.18, att: { optic: { id: "reddot" } } }], parts: [{ id: "supp" }, { id: "reddot" }], carry: 1 };
delete state.milCareer;
const li = M.loadoutInfo();
ok(li.gun && li.gun.name === "AKM", "loadout picks owned gun");
ok(li.allParts.includes("reddot"), "attached reddot is counted");
ok(M.loadoutBonus() > 0.05, "loadout raises mission odds (" + M.loadoutBonus() + ")");
cards.length = 0; M.openLoadout();
ok(cards[0] && cards[0].choices.some((c) => /Carry Suppressor/.test(c[0])), "loadout UI lists owned attachment");
const supChoice = cards[0].choices.find((c) => /Carry Suppressor/.test(c[0]));
supChoice[1](); // toggle suppressor
ok(M.state().loadout.parts.includes("supp"), "owned attachment can be selected");
const bonusWithSupp = M.loadoutBonus();
ok(bonusWithSupp > li.odds, "suppressor adds odds/stealth bonus");
delete g.FL_ARMS; delete state.arms;

// ---- 6. MOS mini-games
state.job.mos = { key: "sniper", step: 2 };
const plan = M.mosPlan("sniper");
ok(plan && plan.zone > 0 && plan.rounds === 3, "sniper game plan exists");
const good = M.mosGameResult("sniper", { positions: [0, 0.05, 0.9] });
const bad = M.mosGameResult("sniper", { positions: [0.99, -0.99, 0.95] });
ok(good.passed && !bad.passed && good.hits === 2, "sniper shot mini-game pure outcome");
for (const key of ["medic", "sapper", "pilot"]) {
  state.job.mos = { key, step: 1 };
  ok(M.mosPlan(key) && M.mosGameResult(key, { positions: [0, 0, 0] }).passed, key + " mini-game exists");
}

// ---- 3/7. operations board by unit type + aftermath
state.job = { c: "Navy", t: "Sergeant", rank: 2, yrs: 4, tenure: 4, perf: 82, pay: 40000, ladder: Array.from({ length: 8 }, (_, i) => ({ t: "R" + i, pay: 30000 + i * 3000 })), sf: "Navy SEALs", sfw: null, mos: { key: "sniper", step: 2 }, squad: null };
state.stats = { Health: 95, Happiness: 90, Smarts: 90 };
delete state.milCareer;
let unit = M.currentUnit();
let ops = M.boardOps(unit);
ok(unit && unit.id === "seals" && ops.length >= 2, "SEAL has operations");
ok(ops.every((o) => o.country && o.objective && typeof o.danger === "number" && o.phases.length >= 2 && o.phases.every((p) => p.c.length >= 2)), "ops have country, objective, risk and phase choices");
ok(/Sea Raid|Neptune/.test(ops.map((o) => o.t).join("|")), "SEAL gets sea operations");
state.job = { c: "Army", t: "Sergeant", rank: 3, yrs: 5, tenure: 5, perf: 80, pay: 42000, ladder: Array.from({ length: 8 }, (_, i) => ({ t: "R" + i, pay: 30000 + i * 3000 })), sf: "SAS", sfw: "sas", mos: { key: "medic", step: 1 }, squad: null };
state.country = "gb";
ops = M.boardOps(M.currentUnit());
ok(ops.some((o) => /Nimrod/.test(o.t) && o.phases.length >= 3), "SAS has hostage rescue op (Nimrod) with phases");
state.job = { c: "Air Force", t: "Sergeant", rank: 1, yrs: 3, tenure: 3, perf: 80, pay: 38000, ladder: Array.from({ length: 8 }, (_, i) => ({ t: "R" + i, pay: 30000 + i * 3000 })), sf: "Pararescue", sfw: null, mos: { key: "pilot", step: 1 }, squad: null };
ops = M.boardOps(M.currentUnit());
ok(ops.some((o) => /Mountain/.test(o.t)) && ops[0].type === "rescue", "Pararescue gets mountain rescue op");
// play one op with mos auto mini-game
cards.length = 0; notes.length = 0; g.__died = null;
const first = ops[0]; M.runOp(M.currentUnit(), first);
let guard = 0; const shown = [];
while (cards.length && guard++ < 30) { const c = cards.shift(); if (c.tag === "Aftermath") { shown.push(c); break; } if (c.choices) c.choices[Math.floor(Math.random() * c.choices.length)][1](); }
const mc = M.state();
ok(mc.ops >= 1 && mc.opsLog.length >= 1, "operation played and logged");
ok(shown.length > 0, "aftermath card shown");
// force clean aftermath with promotion
state.job = { c: "Army", t: "R2", rank: 2, yrs: 6, tenure: 6, perf: 95, pay: 40000, ladder: Array.from({ length: 8 }, (_, i) => ({ t: "R" + i, pay: 30000 + i * 3000 })), sf: "SAS", sfw: "sas", mos: { key: "medic", step: 1 }, squad: null };
state.stats = { Health: 95, Happiness: 90, Smarts: 92 };
const oldRnd = Math.random; Math.random = () => 0.1; // clean outcome, medal and promotion rolls succeed
cards.length = 0; const shown2 = [];
M.runOp(M.currentUnit(), M.boardOps(M.currentUnit())[0]);
guard = 0; while (cards.length && guard++ < 30) { const c = cards.shift(); if (c.tag === "Aftermath") { shown2.push(c); break; } if (c.choices) c.choices[0][1](); }
Math.random = oldRnd;
ok(state.job.rank > 2, "clean operation can promote");
const afterCard = shown2[0] || cards.find((c) => c.tag === "Aftermath") || cards[cards.length - 1];
ok(afterCard && afterCard.rows && afterCard.rows.some((r) => r[1] !== "none"), "aftermath card lists medals/injuries/promotions");
// costly/failed injury + medal via direct finishOp with controlled rng
state.job = { c: "Navy", t: "Sergeant", rank: 2, yrs: 4, tenure: 4, perf: 80, pay: 40000, ladder: Array.from({ length: 8 }, (_, i) => ({ t: "R" + i, pay: 30000 + i * 3000 })), sf: "Navy SEALs", sfw: null, mos: { key: "sapper", step: 1 }, squad: null };
const u2 = M.currentUnit(), op2 = M.boardOps(u2)[0];
cards.length = 0; Math.random = () => 0.6; // costly band if p ~ .8
M.finishOp(u2, op2, { op: op2, noise: 0, hostage: 0, intel: 1, team: 0, tilt: 0.1, log: [], mos: { key: "sapper", passed: true }, ldBonus: 0, ld: { sniper: 0, stealth: 0 } });
Math.random = oldRnd;
const costly = cards.find((c) => c.tag === "Aftermath");
ok(costly && costly.rows.some((r) => /Purple Heart|Injuries/.test(r[0])), "costly/failed operation records injuries or Purple Heart");
ok(M.state().injuries.length > 0 || state.medals.some((m) => m.name === "Purple Heart" || m === "Purple Heart"), "injury or Purple Heart recorded");

console.log(fails ? "FAILS: " + fails : "MILITARY CAREER OK");
process.exit(fails ? 1 : 0);
