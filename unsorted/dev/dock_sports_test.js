// dock_sports_test.js (vm, sin jsdom) - sports-dock.js: sports careers show under "Special Career" in Occupation
// Run from unsorted/:  node dev/dock_sports_test.js | grep -i "FAIL\|TODO\|FALLAS"
const path = require("path"), vm = require("vm"), fs = require("fs");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } };
const w = { console, Math, Date, JSON, Object, Array, String, Number, Set, isNaN };
w.window = w; w.global = w; w.CHEV = ""; w.play = () => {};
const inserted = [];
w.sList = { insertAdjacentHTML: (pos, h) => inserted.push([pos, h]) };
w.document = { getElementById: () => null };
let opened = 0; w.openOccupation = function () { opened++; return "orig"; };
w.setTimeout = () => 0;
w.state = { age: 16 };
vm.createContext(w);
vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", "..", "mod", "content-packs", "sports-dock.js"), "utf8"), w, { filename: "sports-dock.js" });
const D = w.FL_SPORTS_DOCK;
ok(!!D, "pack loaded");
ok(w.openOccupation.__flSports === true, "openOccupation wrapped");
ok(w.openOccupation() === "orig" && opened === 1, "original still runs and returns");
ok(inserted.length === 0, "no sports career -> nothing inserted");
w.state = { age: 16, nfl: { active: true, retired: false }, nba: { active: true, retired: false, stage: "hs", pos: "PG" }, track: { active: true, retired: false }, futbol: { active: true, retired: false, club: { name: "Real Test FC" } } };
w.FL_NFL = { open() {}, status: () => "High school · Quarterback" };
w.FL_NBA = { open() {}, state: () => w.state.nba, api: { POS: { PG: { n: "Point Guard" } }, TEAM: () => null } };
w.FL_TRACK = { open() {}, status: () => "High School Athlete · 100m" };
w.FL_FUTBOL = { open() {} };
w.openOccupation();
ok(inserted.length === 1 && inserted[0][0] === "afterbegin", "section inserted at the top");
const h = inserted[0] ? inserted[0][1] : "";
["Special Career", "NFL Career", "NBA Career", "Track & Field", "Footballer", "High school · Quarterback", "Point Guard", "Real Test FC", "High School Athlete"].forEach((t) => ok(h.includes(t.replace("&", "&amp;")) || h.includes(t), "shows " + t));
ok((h.match(/class="row"/g) || []).length === 4, "4 rows");
// retired or missing pack -> hidden
w.state.nfl.retired = true; delete w.FL_FUTBOL;
const h2 = D.rowsHtml(D.active());
ok(!h2.includes("NFL Career") && !h2.includes("Footballer") && h2.includes("NBA Career") && h2.includes("Track"), "retired or missing careers are hidden");
// joins the existing Special Career section (gang / director) instead of duplicating the title
inserted.length = 0;
const el = { insertAdjacentHTML: (pos, html) => inserted.push([pos, html]) };
w.document.getElementById = (id) => (id === "fldock_dir" ? el : null);
w.openOccupation();
ok(inserted.length === 1 && inserted[0][0] === "afterend" && !inserted[0][1].includes("Special Career"), "joins the existing section");
console.log(fails ? fails + " FALLAS" : "TODO OK");
process.exit(fails ? 1 : 0);
