const fs = require("fs"), vm = require("vm"), path = require("path");
const root = path.join(__dirname, "..");
const ctx = { console, setTimeout: (f) => (f(), 0) }; ctx.window = ctx; vm.createContext(ctx);
for (const f of ["job-events-1800s.js", "job-events-1800s-b.js", "job-events-1800s-c.js", "job-events-1800s-d.js", "job-events-1800s-e.js"]) if (fs.existsSync(path.join(root, f))) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
let fails = 0; const bad = (m) => { if (fails++ < 60) console.log("FAIL", m); };
const JE = ctx.JOB_EVENTS || {};
const FX = new Set(["h", "he", "s", "l", "m", "w", "r", "hit", "fire"]);
const PH = /\{(\w+)\}/g, OKPH = new Set(["emp", "first", "him", "his", "His", "himself", "He", "he"]);
const MODERN = /\b(internet|online|e-?mail|smartphone|cell ?phone|app|website)\b/i;

const TITLES = [
  "Washerwoman","Chimney Sweep","Seamstress","Housemaid","Farm Hand","Shepherd","Stable Hand","Fisherman","Servant","Dock Worker","Soldier","Carpenter","Factory Worker","Lumberjack","Baker","Tavern Keeper","Coal Miner","Tailor","Blacksmith","Schoolteacher","Constable","Shopkeeper","Clerk","Priest","Doctor","Lawyer","Merchant","Banker","Cobbler","Printer","Midwife","Farmer","Railway Worker","Sailor","Bounty Hunter","Cave Miner","Surgeon","Clergyman","Civil Engineer","Scientist","Surveyor","Architect","Dentist","Pharmacist","Veterinary Surgeon","Professor","Lecturer","Chemist","Agricultural Specialist","Historian","Tutor",
  "Telephone Operator","Typist","Stenographer","Streetcar Conductor","Electrician","Lineman","Steelworker","Plumber","Nurse","Photographer","Newspaper Reporter","Accountant","Insurance Salesman","Elevator Operator","Milkman","Iceman","Hotel Bellhop","Auto Mechanic","Chauffeur","Movie Projectionist","Film Actor","Soda Jerk","Radio Operator","Assembly Line Worker","Aviator","Truck Driver","Gas Station Attendant","Bus Driver","Construction Foreman","Radio Announcer","Flight Attendant","Airline Pilot","Television Repairman","Computer Programmer","Rocket Engineer"
];
const MODERN_OK = new Set(["Television Repairman","Computer Programmer","Rocket Engineer"]); // start 1940+

let events = 0, choices = 0;
const seenTitles = new Set();
for (const title of TITLES) {
  const key = "1800s:" + title;
  const list = JE[key];
  if (!Array.isArray(list) || list.length < 4) { bad(key + " missing or has < 4 events (" + (list ? list.length : 0) + ")"); continue; }
  const seen = new Set();
  for (const e of list) {
    events++;
    const id = `${key}/${e && e.t}`;
    if (!e || !e.t || !e.d || !e.s || !Array.isArray(e.c)) { bad(id + " missing t/d/s/c"); continue; }
    if (seen.has(e.t)) bad(id + " duplicate title in job"); seen.add(e.t);
    if (!fs.existsSync(path.join(root, "jobev", e.s + ".png"))) bad(id + " image jobev/" + e.s + ".png missing");
    if (e.p && !["cw", "cust"].includes(e.p)) bad(id + " bad p");
    if (e.c.length < 2 || e.c.length > 4) bad(id + " choices count " + e.c.length);
    const texts = [e.d];
    for (const ch of e.c) {
      choices++;
      if (!Array.isArray(ch)) { bad(id + " choice not array"); continue; }
      const [label, fx, log, chance, failFx, failLog] = ch;
      if (typeof label !== "string" || typeof log !== "string" || !fx || typeof fx !== "object") { bad(id + " bad choice shape"); continue; }
      texts.push(label, log); if (failLog) texts.push(failLog);
      for (const k of Object.keys(fx).concat(Object.keys(failFx || {}))) if (!FX.has(k)) bad(id + " unknown fx key " + k);
      if (chance != null && !(chance > 0 && chance < 1 && failFx && failLog)) bad(id + " chance needs 0<c<1 + failFx + failLog");
      if (chance == null && (failFx || failLog)) bad(id + " fail data without chance");
    }
    for (const t of texts) {
      let m; PH.lastIndex = 0; while ((m = PH.exec(t))) { if (!OKPH.has(m[1])) bad(id + " unknown placeholder {" + m[1] + "}"); if (m[1] !== "emp" && !e.p) bad(id + " uses {" + m[1] + "} without p"); }
      if (!MODERN_OK.has(title) && MODERN.test(t)) bad(id + " modern word in: " + t.slice(0, 80));
    }
  }
}
// no duplicate job keys in our set
for (const title of TITLES) { const k = "1800s:" + title; if (seenTitles.has(k)) bad("duplicate job key " + k); seenTitles.add(k); }
// also ensure no accidental duplicate career keys produced twice (object can't, but sanity check count)
const keys1800 = Object.keys(JE).filter((k) => k.startsWith("1800s:"));
if (keys1800.length !== TITLES.length) bad("expected " + TITLES.length + " 1800s keys, got " + keys1800.length);

console.log(`1800s jobs ${TITLES.length}, events ${events}, choices ${choices}`);
console.log(fails ? "FALLAS: " + fails : "job_events_1800s OK");
process.exit(fails ? 1 : 0);
