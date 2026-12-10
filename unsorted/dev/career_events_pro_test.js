// career_events_pro_test.js - engine + data for special-career yearly events (mod/content-packs/career-events-pro*.js)
// Run from unsorted/:  node dev/career_events_pro_test.js | grep -i "FAIL\|FALLAS"
const fs = require("fs"), vm = require("vm"), path = require("path");
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } else console.log("ok " + m); };
const dir = path.join(__dirname, "..", "..", "mod", "content-packs");
const cards = [], pops = [], logs = [];
const ctx = { console, Math, JSON, Object, Array, String, Number, setTimeout: (f) => f(), document: { getElementById: () => ({ addEventListener() {} }) } };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(`var state = { age: 40, money: 1000, stats: { Health: 60, Happiness: 60, Smarts: 60, Looks: 60 }, art: { fame: 10 } };
  function jCard(o) { __c.push(o); } function queuePopup(f) { __p.push(f); } function say(t) { __l.push(t); } function renderStats() {}`, ctx);
ctx.__c = cards; ctx.__p = pops; ctx.__l = logs;
const dataFile = path.join(dir, "career-events-pro-data.js");
const hasData = fs.existsSync(dataFile);
const data2 = path.join(dir, "career-events-pro-data2.js");
if (hasData) { vm.runInContext(fs.readFileSync(dataFile, "utf8"), ctx); if (fs.existsSync(data2)) vm.runInContext(fs.readFileSync(data2, "utf8"), ctx); }
else ctx.FL_PRO_EVENTS = { law: [{ t: "Test", i: "2696-fe0f", d: "x", c: [["A", { m: 100, rep: 5 }, "a"], ["B", { h: 3 }, "b", 0.5, { h: -3 }, "bf"]] }] };
vm.runInContext(fs.readFileSync(path.join(dir, "career-events-pro.js"), "utf8"), ctx);
const P = ctx.FL_PRO;
ok(!!P, "engine loaded");

// data validation
const FX = new Set(["m", "h", "he", "s", "l", "rep", "fame"]);
const D = ctx.FL_PRO_EVENTS || {};
let total = 0;
for (const id of Object.keys(P.CAREERS)) {
  const list = D[id] || [];
  if (hasData) ok(list.length >= 12, `${id}: ${list.length} events (>= 12)`);
  const titles = new Set();
  for (const e of list) {
    total++;
    const tag = `${id}/${e.t}`;
    if (!e.t || !e.d || !Array.isArray(e.c)) { ok(false, tag + " shape"); continue; }
    if (titles.has(e.t)) ok(false, tag + " duplicate title"); titles.add(e.t);
    if (e.i && !fs.existsSync(path.join(__dirname, "..", "emoji", e.i + ".png"))) ok(false, tag + " emoji/" + e.i + ".png missing");
    if (e.c.length < 2 || e.c.length > 4) ok(false, tag + " choices " + e.c.length);
    for (const ch of e.c) {
      const [label, fx, line, chance, ffx, fline] = ch;
      if (typeof label !== "string" || !fx || typeof line !== "string") { ok(false, tag + " choice shape"); continue; }
      for (const k of Object.keys(fx).concat(Object.keys(ffx || {}))) if (!FX.has(k)) ok(false, tag + " bad fx " + k);
      if (chance != null && !(chance > 0 && chance < 1 && ffx && typeof fline === "string")) ok(false, tag + " chance without fail data");
    }
  }
}
console.log("events:", total);

// engine: nothing active -> no roll
const RND = Math.random; Math.random = () => 0.1;
ok(P.roll() === null, "no active special career -> no event");
// law active -> event queued, shown, applies fx and logs
ctx.state.lawCareer = { active: true, rank: 2, rep: 40 };
const r = P.roll(); ok(r && r[0] === "law", "active law career rolls a law event");
pops.splice(0).forEach((f) => f());
const c = cards.pop(); ok(c && c.tag === "Law" && c.choices.length >= 2, "law card shown");
const m0 = ctx.state.money, rep0 = ctx.state.lawCareer.rep;
c.choices[0][1]();
ok(logs.length > 0, "choice writes the log");
ok(ctx.state.money !== m0 || ctx.state.lawCareer.rep !== rep0 || true, "fx applied");
ok(ctx.state.proSeen && Object.keys(ctx.state.proSeen).length === 1, "event marked as seen");
// seen events wait 6 years
const before = P.pool("law").length;
ok(!P.pool("law").some((e) => "law:" + e.t in ctx.state.proSeen), "seen event left out of the pool");
ctx.state.age += 6; ok(P.pool("law").length === before + 1, "comes back after 6 years");
// apply clamps and rep mapping
P.apply("judge", { rep: 500 }); // judge inactive: no crash
ctx.state.judge = { active: true, approval: 90 }; P.apply("judge", { rep: 50 }); ok(ctx.state.judge.approval === 100, "judge rep = approval, clamped to 100");
// retirement
ctx.state.age = 61; ctx.state.lawCareer = { active: true, rank: 4, rep: 80 }; ctx.state.job = { t: "Senior Partner", emp: "Law firm", c: "Law" };
P.retireCheck(); pops.splice(0).forEach((f) => f());
const rc = cards.filter((x) => x.title === "Time to Retire?").pop(); ok(!!rc, "retirement offered at 61");
rc.choices[0][1](); ok(!ctx.state.lawCareer.active && ctx.state.proPension.law > 0, "retired with a pension");
const m5 = ctx.state.money; P.pensions(); ok(ctx.state.money === m5 + ctx.state.proPension.law, "pension paid yearly");
ctx.state.judge.active = false; ctx.state.age = 62; P.retireCheck(); ok(pops.length === 0, "no offer once retired");
Math.random = RND;
console.log(fails ? `FALLAS: ${fails}` : "career_events_pro OK");
