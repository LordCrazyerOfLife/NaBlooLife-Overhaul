// node dev/living_world_test.js : Living World (core, lives, contact, social) with fake game globals. Prints only failures.
const fs = require("fs"), vm = require("vm"), path = require("path");
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } };
const dir = path.join(__dirname, "../../mod/content-packs/living-world");
const logs = [], cards = [], notices = [];
const mk = (o) => ({ rel: 60, look: {}, ...o });
const state = { age: 30, birthYear: 1996, money: 50000, cash: 100, country: "us", stats: { Happiness: 60, Health: 80, Smarts: 70, Looks: 60 },
  parents: [mk({ first: "Ana", role: "Mother", gender: "f", ageAtBirth: 28 }), mk({ first: "Joe", role: "Father", gender: "m", ageAtBirth: 30 })],
  lovers: [mk({ first: "Sam", g: "f", ageOffset: -1, married: true })],
  family: [mk({ first: "Lia", g: "f", kind: "sibling", ageOffset: 2 }), mk({ first: "Tom", g: "m", kind: "child", ageOffset: -25 }), mk({ first: "Gran", g: "f", kind: "grandparent", ageOffset: 50 }),
    mk({ first: "Uncle", g: "m", kind: "auntuncle", ageOffset: 20 }), mk({ first: "Cuz", g: "m", kind: "cousin", ageOffset: -3 }), mk({ first: "Ned", g: "m", kind: "cousin", ageOffset: 5, dead: true })],
  friends: [mk({ first: "Kai", g: "m", ageOffset: 0 }), mk({ first: "Zed", g: "f", ageOffset: 1, rel: 20 })] };
state.spouse = state.lovers[0];
const ageBtn = { addEventListener() {} };
const ctx = { state, console: { log() {}, warn: (...a) => console.log("WARN", ...a) }, Math, Date, JSON, Object, Array, Promise, String, Number, Set, Map, MutationObserver: class { observe() {} },
  document: { readyState: "complete", getElementById: (id) => (id === "ageBtn" ? ageBtn : null), addEventListener() {} }, COUNTRIES: { us: ["United States"], fr: ["France"], jp: ["Japan"] },
  say: (t) => logs.push(t), notice: (t, m) => notices.push([t, m]), renderStats() {}, famOn: () => true, relTitle: (p) => ({ sibling: "Sister", child: "Son", grandparent: "Grandmother", auntuncle: "Uncle", cousin: "Cousin" }[p.kind] || "Relative"),
  loverTitle: (p) => (p.married ? "Wife" : "Girlfriend"), moodOf: () => "happy", jCard: (s) => cards.push(s), setTimeout: (f, ms) => 0, clearTimeout() {}, spendTimeWithAll() {} };
ctx.window = ctx; vm.createContext(ctx);
for (const f of ["lw-core", "lw-lives", "lw-contact", "lw-social", "lw-super"]) vm.runInContext(fs.readFileSync(path.join(dir, f + ".js"), "utf8"), ctx, { filename: f });
const LW = ctx.FL_LW;
ok(LW && LW.lives && LW.contact && LW.social && LW.sup, "all five files register on FL_LW");
const rs = LW.people();
const groups = rs.map((r) => r.group).sort().join(",");
ok(groups === "child,friend,friend,grand,lover,parent,parent,relative,relative,sibling".split(",").sort().join(","), "people() groups: " + groups + " (dead cousin must be left out)");
ok(rs.every((r) => LW.life(r.p).pers && Array.isArray(LW.life(r.p).mem)), "every NPC gets a personality");
ok(typeof ctx.spendTimeWithAll === "function" && ctx.spendTimeWithAll === LW.social.open, "Spend Time All is replaced");
// ---- lives: many years, no junk text, no crash
const bad = /undefined|NaN|\{ref\}|\{he\}|\{his\}|\{him\}|\[object/;
let events = 0;
for (let y = 0; y < 400; y++) { state.age = 20 + (y % 60); for (const r of LW.people()) { const e = LW.lives.yearFor(r, {}); if (e) { events++; ok(!bad.test(e.text), "event text clean: " + e.text); } } }
ok(events > 200, "lives produce events (" + events + ")");
// ---- year hook end to end
state.age = 31; logs.length = 0; LW.tick(); ok(LW.data().last === 31, "tick records the last processed age");
state.age = 33; LW.tick(); ok(Array.isArray(LW.lastNews), "lastNews is set after a tick");
ok(LW.data().j.length > 0, "journal got entries from NPC news");
// ---- journal dedupe + cap
const before = LW.data().j.length; LW.journal("same line", "life"); LW.journal("same line", "life"); ok(LW.data().j.length === before + 1, "journal ignores duplicates in the same year");
for (let i = 0; i < 700; i++) LW.journal("filler " + i, "life"); ok(LW.data().j.length <= 500, "journal is capped at 500");
// ---- contact: every template builds and every choice runs without breaking numbers
state.age = 35; state.stats.Happiness = 30; // low happiness so "checkup" is allowed
const T = LW.contact.T; const seenIds = new Set();
for (const t of T) {
  const cands = LW.people().filter((r) => t.g.includes(r.group));
  for (const r of cands) {
    state.stats.Happiness = 30; const L = LW.life(r.p); L.money = "tight"; L.mem.push({ a: 20, tag: "fight", t: "went to the lake", w: 1 }); r.p.rel = 30;
    if (t.ok && !t.ok(r, L)) continue;
    cards.length = 0; logs.length = 0;
    let out; try { out = t.make(r, L); } catch (e) { ok(false, t.id + " make threw " + e.message); continue; }
    seenIds.add(t.id);
    if (t.light) { ok(typeof out === "string" && !bad.test(out), t.id + " light text: " + out); continue; }
    if (out && out.__trip) { LW.contact.tripCard(r); ok(cards.length === 1, "trip card shown"); cards[0].choices.forEach(([, fn]) => fn()); continue; }
    ok(out && out.title && out.lead && Array.isArray(out.choices) && out.choices.length, t.id + " returns a card");
    ok(!bad.test(out.lead + out.title), t.id + " card text clean: " + out.lead);
    for (const [label, fn] of out.choices) { try { fn(); } catch (e) { ok(false, t.id + " / " + label + " threw " + e.message); } }
  }
}
for (const need of ["call", "visit", "dinner", "loan", "update", "remember", "fight", "peace", "gift", "advice", "report", "school", "hang", "birthday", "checkup", "party", "help", "date", "surprise", "future", "jealous", "sorry", "tripinvite"]) ok(seenIds.has(need), "template exercised: " + need);
ok(Object.values(state.stats).every((v) => v >= 0 && v <= 100) && Number.isFinite(state.money) && state.money >= 0, "stats and money stay sane");
ok(LW.people().every((r) => r.p.rel >= 0 && r.p.rel <= 100), "relationships stay in 0..100");
// ---- news-driven invitations + run()
const wed = LW.people().find((r) => r.group === "sibling");
cards.length = 0; const nc = LW.contact.newsCards([{ id: "wed", r: wed }, { id: "baby", r: wed }, { id: "degree", r: wed }], 3); ok(nc.length === 3, "wedding, baby and graduation invitations"); nc.forEach((f) => f()); ok(cards.length === 3, "invitations show cards"); cards.forEach((c) => c.choices.forEach(([, fn]) => fn()));
// ---- Spend Time All: every activity, every size of group
state.money = 100000;
for (const id of Object.keys(LW.social.ACTS)) for (const rows of [LW.people({ near: true }), LW.people({ group: "friend" }), LW.people({ group: "lover" })]) {
  if (!rows.length) continue; state.spentAllAt = -1; cards.length = 0; notices.length = 0; LW.social.outing(rows, id);
  ok(cards.length === 1 || notices.length === 1, "outing " + id + " ends in one card or notice");
  if (cards[0]) ok(!bad.test(cards[0].lead) && cards[0].lead.length > 30, "outing text clean: " + cards[0].lead);
}
state.spentAllAt = -1; cards.length = 0; LW.social.open(); ok(cards.length === 1 && cards[0].choices.length >= 3, "Spend Time menu has options");
state.spentAllAt = -1; notices.length = 0; LW.social.oneByOne(LW.people({ near: true })); ok(notices.length === 1 && !bad.test(notices[0][1]), "one-by-one writes real scenes");
state.spentAllAt = state.age; notices.length = 0; LW.social.plan(LW.people({ near: true })); ok(notices.length === 1 && /Already done/.test(notices[0][0]), "once a year");
state.money = 5; state.spentAllAt = -1; cards.length = 0; LW.social.plan(LW.people({ near: true })); ok(cards.length === 1, "broke players still get cheap options");
// ---- supernatural
const S = LW.sup.mine(); S.lines = ["werewolf", "witch"]; S.power = 30; state.species = "Wolf";
const abil = LW.sup.ABIL.filter((a) => a.line === "hybrid" || S.lines.includes(a.line)); ok(abil.length >= 5, "abilities exist for werewolf, witch and animal hybrid");
for (const a of abil) { state.age = 40 + abil.indexOf(a); S.used = {}; let txt; try { txt = a.run(); } catch (e) { ok(false, a.id + " threw " + e.message); } ok(typeof txt === "string" && !bad.test(txt) && txt.length > 5, "ability text: " + a.id); }
ok(Object.values(state.stats).every((v) => v >= 0 && v <= 100), "abilities keep stats in range");
const kid = LW.people({ group: "child" })[0].p; delete kid.lw.sup; LW.sup.inherit(kid); ok(Array.isArray(kid.lw.sup.lines), "children inherit bloodlines");
let tri = 0; for (let i = 0; i < 200; i++) { const k = { first: "K" + i, g: "m", kind: "child", ageOffset: -30, rel: 60 }; S.lines = ["werewolf", "witch", "vampire"]; state.spouse.lw.sup = { lines: ["werewolf", "witch", "vampire"] }; LW.sup.inherit(k); if (k.lw.sup.lines.length >= 3) tri++; } ok(tri > 5 && tri < 120, "tribrids are born sometimes (" + tri + "/200)");
S.lines = ["werewolf"]; for (let y = 0; y < 300; y++) { state.age = 14 + (y % 50); LW.data().last = state.age - 1; try { LW.tick(); } catch (e) { ok(false, "year tick threw " + e.message); } }
ok(state.money >= 0 && Object.values(state.stats).every((v) => v >= 0 && v <= 100), "300 supernatural years keep numbers sane");
console.log(fails ? "FALLAS: " + fails : "living_world OK"); process.exit(fails ? 1 : 0);
