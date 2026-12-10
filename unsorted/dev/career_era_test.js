// career_era_test.js - careers hidden until the year they exist
// Run from unsorted/:  node dev/career_era_test.js | grep -i "FAIL\|FALLAS"
const fs = require("fs"), vm = require("vm"), path = require("path");
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } else console.log("ok " + m); };
function mkRow(title, opts = {}) {
  const r = { title, id: opts.id || "", dataset: { ...(opts.pack ? { pack: opts.pack } : {}) }, style: {}, classList: { contains: (c) => (c === "sp-pack" ? !!opts.sp : c === "sec" ? !!opts.sec : false) }, querySelector: () => ({ textContent: title }), textContent: title, previousElementSibling: null };
  return r;
}
let rows = [];
const list = { querySelectorAll: () => rows.filter((r) => !r.classList.contains("sec")) };
const ctx = { console, setTimeout: () => 0, MutationObserver: function () { this.observe = () => {}; }, document: { getElementById: () => list } };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext("var state = { birthYear: 1820, age: 30 }; var notes = []; function notice(t, m) { notes.push(m); }", ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "..", "scripts", "tools", "career-era.js"), "utf8"), ctx);
const E = ctx.FL_CAREER_ERA;
function build(titles) {
  const sec = mkRow("Special Careers", { sec: true });
  rows = [sec];
  let prev = sec;
  for (const [t, o] of titles) { const r = mkRow(t, o); r.previousElementSibling = prev; prev = r; rows.push(r); }
  return rows;
}
const T = [["Chess Career", { id: "spChess", sp: true }], ["NBA Career", { sp: true }], ["Drift Boy", { sp: true }], ["Astronaut", { pack: "astronaut", sp: true }], ["Model", { pack: "model", sp: true }], ["Zookeeper", { id: "spZoo", sp: true }], ["Movie Director", { sp: true }], ["Horse Farm", { sp: true }], ["Illegal Street Racer", { sp: true }], ["Law Career", { sp: true }], ["Cross Country", { id: "spXc", sp: true }], ["Go Live", { sp: true }], ["Cartel", { pack: "dealer", sp: true }], ["Football Career", { sp: true }]];
const vis = () => rows.filter((r) => !r.classList.contains("sec") && r.style.display !== "none").map((r) => r.title);
build(T); E.sweep(list);
let v = vis();
ok(v.includes("Chess Career") && v.includes("Horse Farm") && v.includes("Law Career") && v.includes("Zookeeper"), "1850: chess, horse farm, law, zoo stay (" + v + ")");
ok(!v.includes("NBA Career") && !v.includes("Drift Boy") && !v.includes("Astronaut") && !v.includes("Model") && !v.includes("Go Live") && !v.includes("Cartel") && !v.includes("Movie Director") && !v.includes("Illegal Street Racer") && !v.includes("Cross Country") && !v.includes("Football Career"), "1850: modern careers hidden");
vm.runInContext("state.birthYear = 1900; state.age = 30", ctx); build(T); E.sweep(list); v = vis();
ok(v.includes("Movie Director") && v.includes("Football Career") && v.includes("Model") && v.includes("Cross Country") && !v.includes("NBA Career") && !v.includes("Astronaut"), "1930: film, football, modeling, XC open; NBA and astronauts not yet");
vm.runInContext("state.birthYear = 1990; state.age = 30", ctx); build(T); E.sweep(list); v = vis();
ok(v.length === T.length, "2020: everything open");
// a regular (non-career) row named like a rule is left alone
rows = [mkRow("Racing Game")]; rows[0].previousElementSibling = mkRow("Activities", { sec: true }); vm.runInContext("state.birthYear = 1820", ctx); E.sweep(list);
ok(rows[0].style.display !== "none", "non-career rows untouched");
// canStart blocked
ctx.FL_CAREERS = { canStart: () => true }; vm.runInContext("state.birthYear = 1820; state.age = 30", ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "..", "scripts", "tools", "career-era.js"), "utf8").replace("if (window.FL_CAREER_ERA) return;", ""), ctx);
ok(ctx.FL_CAREERS.canStart("Movie Director") === false && ctx.notes.length === 1 && ctx.FL_CAREERS.canStart("Chess") === true, "canStart blocks Movie Director in 1850 with a message");
console.log(fails ? `FALLAS: ${fails}` : "career_era OK");
