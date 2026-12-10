// node dev/job_events_adult_test.js : validates job-events-adult-1/2/3.js against jobs.js and the jobev/ images
const fs = require("fs"), vm = require("vm"), path = require("path");
const root = path.join(__dirname, "..");
const ctx = { console, setTimeout: (f) => (f(), 0) }; ctx.window = ctx; vm.createContext(ctx);
for (const f of ["jobs.js", "job-events-adult-1.js", "job-events-adult-2.js", "job-events-adult-3.js", "job-events-careers-1.js", "job-events-careers-2.js", "job-events-careers-3.js", "job-events-careers-4.js", "job-events-careers-5.js"]) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
let fails = 0; const bad = (m) => { if (fails++ < 40) console.log("FAIL", m); };
const J = ctx.FL_JOBEV, JE = ctx.JOB_EVENTS, D = ctx.JOB_DATA;
const FX = new Set(["h", "he", "s", "l", "m", "w", "r", "hit", "fire", "cut", "dye"]);
const PH = /\{(\w+)\}/g, OKPH = new Set(["emp", "first", "him", "his", "His", "himself", "He", "he"]);
let events = 0, choices = 0;
const ALL = [...Object.entries(J.SETS), ...J.CAREER_SETS.map((c, i) => ["career#" + i + ":" + c.titles[0], c.events])];
for (const [fam, list] of ALL) {
  const seen = new Set();
  for (const e of list) {
    events++;
    const id = `${fam}/${e.t}`;
    if (!e.t || !e.d || !e.s || !Array.isArray(e.c)) { bad(id + " missing t/d/s/c"); continue; }
    if (seen.has(e.t)) bad(id + " duplicate title in family"); seen.add(e.t);
    if (!fs.existsSync(path.join(root, "jobev", e.s + ".png"))) bad(id + " image jobev/" + e.s + ".png missing");
    if (e.p && !["cw", "cust"].includes(e.p)) bad(id + " bad p");
    if (e.c.length < 2 || e.c.length > 4) bad(id + " choices count " + e.c.length);
    const texts = [e.d];
    for (const ch of e.c) {
      choices++;
      const [label, fx, log, chance, failFx, failLog] = ch;
      if (typeof label !== "string" || typeof log !== "string" || !fx || typeof fx !== "object") { bad(id + " bad choice shape"); continue; }
      texts.push(label, log); failLog && texts.push(failLog);
      for (const k of Object.keys(fx).concat(Object.keys(failFx || {}))) if (!FX.has(k)) bad(id + " unknown fx key " + k);
      if (chance != null && !(chance > 0 && chance < 1 && failFx && failLog)) bad(id + " chance needs 0<c<1 + failFx + failLog");
      if (chance == null && (failFx || failLog)) bad(id + " fail data without chance");
      if (log.length > 140 || (failLog && failLog.length > 140)) bad(id + " log too long");
      if (/[<>]/.test(log)) bad(id + " html in log");
    }
    for (const t of texts) { let m; PH.lastIndex = 0; while ((m = PH.exec(t))) { if (!OKPH.has(m[1])) bad(id + " unknown placeholder {" + m[1] + "}"); if (m[1] !== "emp" && !e.p) bad(id + " uses {" + m[1] + "} without p"); } }
  }
}
// career-specific sets: every title exists and no event title is silently dropped by a family/general event with the same name
const allTitles = new Set(); for (const k of ["fulltime", "parttime", "freelance"]) for (const j of D[k]) allTitles.add(j.t);
const catOf = {}; for (const k of ["fulltime", "parttime", "freelance"]) for (const j of D[k]) catOf[j.t] = j.c;
for (const cs of J.CAREER_SETS) for (const t of cs.titles) {
  if (!allTitles.has(t)) bad("career set names an unknown career: " + t);
  const fam = J.FAMILY_OF[catOf[t]]; const taken = new Set([...(J.SETS.general || []), ...((fam && J.SETS[fam]) || [])].map((e) => e.t));
  for (const e of cs.events) if (taken.has(e.t)) bad(`career event "${e.t}" (${t}) has the same title as a family/general event`);
}
// coverage
let careers = 0, covered = 0; const titles = new Set(); let perCareer = [];
for (const k of ["fulltime", "parttime", "freelance"]) for (const j of D[k]) { careers++; titles.add(j.t); const n = (JE[j.t] || []).length; if (n) covered++; perCareer.push(n); }
if (covered !== careers) bad(`only ${covered}/${careers} careers have events`);
for (const t of Object.keys(JE)) if (!titles.has(t)) bad("events for unknown career " + t);
for (const t of titles) { const s = new Set(); for (const e of JE[t]) { if (s.has(e.t)) bad("duplicate event title in career " + t + ": " + e.t); s.add(e.t); } }
const min = Math.min(...perCareer), max = Math.max(...perCareer);
console.log(`events ${events}, choices ${choices}, careers ${covered}/${careers}, events per career min ${min} max ${max}`);
console.log(fails ? "FALLAS: " + fails : "TODO OK");
process.exit(fails ? 1 : 0);
