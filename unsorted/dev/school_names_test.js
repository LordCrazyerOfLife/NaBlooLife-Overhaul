const fs = require("fs");
global.window = global;
const dir = __dirname + "/..";
new Function(fs.readFileSync(dir + "/names.js", "utf8"))();
new Function(fs.readFileSync(dir + "/country-names.js", "utf8"))();
new Function(fs.readFileSync(dir + "/countries.js", "utf8"))();
new Function(fs.readFileSync(dir + "/school-names.js", "utf8"))();

const codes = Object.keys(window.COUNTRIES);
const fails = [];
const levelFails = [];
let min = Infinity;
for (const c of codes) {
  const all = window.SCHOOL_NAMES_FOR(c);
  const uniq = new Set(all);
  if (uniq.size !== all.length) fails.push(c + ":dup");
  if (uniq.size < 100) fails.push(c + ":" + uniq.size);
  min = Math.min(min, uniq.size);
  for (const lv of ["Elementary School", "Middle School", "High School"]) {
    const n = new Set(window.SCHOOL_NAMES_FOR(c, lv)).size;
    if (n < 30) levelFails.push(c + "/" + lv + ":" + n);
  }
  if (!window.pickSchoolName(c)) fails.push(c + ":empty");
  const uni = window.UNI_NAMES_FOR(c);
  if (uni.length < 8) fails.push(c + ":uni" + uni.length);
}
console.log("countries:", codes.length, "min names:", min);
console.log("sample es:", window.SCHOOL_NAMES_FOR("es", "High School").slice(0, 6).join(" | "));
console.log("sample jp:", window.SCHOOL_NAMES_FOR("jp").slice(0, 4).join(" | "));
console.log("sample ng:", window.SCHOOL_NAMES_FOR("ng").slice(0, 4).join(" | "));
console.log("sample de:", window.UNI_NAMES_FOR("de").slice(0, 4).join(" | "));
console.log("sample vn:", window.UNI_NAMES_FOR("vn").slice(0, 3).join(" | "));
if (fails.length) console.log("FAILS:", fails.join(" "));
if (levelFails.length) console.log("LEVEL FAILS:", levelFails.join(" "));
console.log(fails.length || levelFails.length ? "FALLAS" : "TODO OK");
