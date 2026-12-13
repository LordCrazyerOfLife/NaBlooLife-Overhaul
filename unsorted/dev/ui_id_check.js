// Static UI check: every getElementById("x") / querySelector("#x") id must exist somewhere
// in the HTML shell or in a script that builds it (id="x", id: "x", .id = "x").
// Node only, no browser.
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../..");
const walk = (dir, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", ".git", "www", "dist"].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(js|html)$/i.test(e.name) && !/i18n[\\/](work|_backup)/.test(p)) out.push(p);
  }
  return out;
};

const files = [...walk(path.join(root, "scripts")), ...walk(path.join(root, "unsorted")), ...walk(path.join(root, "mod")), path.join(root, "game.html")].filter((f) => {
  try {
    return fs.statSync(f).isFile();
  } catch {
    return false;
  }
});

const defined = new Set();
const used = new Map(); // id -> [files]

for (const f of files) {
  let text = fs.readFileSync(f, "utf8");
  if (text.length > 4e6) text = text.slice(0, 4e6);
  for (const m of text.matchAll(/\bid\s*=\s*["']([A-Za-z][\w:-]*)["']/g)) defined.add(m[1]);
  for (const m of text.matchAll(/\bid\s*:\s*["']([A-Za-z][\w:-]*)["']/g)) defined.add(m[1]);
  for (const m of text.matchAll(/\.id\s*=\s*["']([A-Za-z][\w:-]*)["']/g)) defined.add(m[1]);
  for (const m of text.matchAll(/getElementById\(\s*["']([^"']+)["']\s*\)/g)) {
    if (!used.has(m[1])) used.set(m[1], new Set());
    used.get(m[1]).add(path.relative(root, f));
  }
  for (const m of text.matchAll(/querySelector(?:All)?\(\s*["'`]#([A-Za-z][\w:-]*)["'`]/g)) {
    if (!used.has(m[1])) used.set(m[1], new Set());
    used.get(m[1]).add(path.relative(root, f));
  }
}

const missing = [...used.keys()].filter((id) => !defined.has(id)).sort();
console.log("files scanned:", files.length);
console.log("ids used:", used.size, "ids defined:", defined.size);
console.log(missing.length ? "MISSING IDS (" + missing.length + "):" : "MISSING IDS: none");
for (const id of missing) console.log(" -", id, "<-", [...used.get(id)].slice(0, 3).join(", "));
