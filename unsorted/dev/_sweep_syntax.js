// Revisa la sintaxis de cada .js del juego. Uso: node unsorted/dev/_sweep_syntax.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const ROOT = path.resolve(__dirname, "../..");
// i18n/work/scripts = snippets pasted into the browser console (top-level await), not game files
const SKIP = /(_original|_rea-export|node_modules|\.min\.|offline\/|webview-ios\/|mobile\/|i18n\/work\/)/;
const bad = [];
let n = 0;
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    const rel = path.relative(ROOT, p).replace(/\\/g, "/");
    if (SKIP.test(rel + "/")) continue;
    if (e.isDirectory()) { if (e.name !== "node_modules") walk(p); continue; }
    if (!/\.js$/.test(e.name)) continue;
    n++;
    const code = fs.readFileSync(p, "utf8").replace(/^\uFEFF/, "");
    try {
      new vm.Script(code, { filename: rel });
    } catch (err) {
      bad.push(rel + ": " + err.message);
    }
  }
}
["scripts", "mod", "unsorted"].forEach((d) => walk(path.join(ROOT, d)));
console.log("revisados " + n + " archivos");
if (!bad.length) console.log("SINTAXIS OK");
else bad.forEach((b) => console.log("SINTAXIS FAIL " + b));
