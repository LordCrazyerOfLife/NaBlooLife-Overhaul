// Icon audit: every emoji path referenced by the content packs must exist in unsorted/emoji.
// Run from unsorted/: node dev/icons_audit_test.js
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const PACKS = path.resolve(ROOT, "..", "mod", "content-packs");
const EMOJI = path.join(ROOT, "emoji");
const have = new Set(fs.readdirSync(EMOJI).filter((f) => f.endsWith(".png")).map((f) => f.slice(0, -4)));

let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };

const files = fs.readdirSync(PACKS).filter((f) => f.endsWith(".js"));
const missing = {};
let total = 0;
const codeRe = /^[0-9a-f]{4,5}(?:-fe0f)?(?:-200d-[0-9a-f-]+)?$/;
for (const f of files) {
  const s = fs.readFileSync(path.join(PACKS, f), "utf8");
  const set = new Set();
  // Literal paths: emoji/1f3ae.png
  for (const m of s.matchAll(/(?<![\w-])emoji\/([0-9a-z]+(?:-[0-9a-z]+)*)\.png/g)) {
    if (!have.has(m[1])) set.add(m[1]);
  }
  // Codes passed to helpers: E("1f3ae"), ICON("1f3ae"), ROW(..., "1f3ae", ...), icon: "1f3ae", ic: "1f3ae"
  const callRe = /\b(?:E|ICON|iconSrc|ic|IMG|I)\(\s*["']([0-9a-f-]+)["']\s*\)/g;
  for (const m of s.matchAll(callRe)) if (codeRe.test(m[1]) && !have.has(m[1])) set.add(m[1]);
  const propRe = /\b(?:icon|ic)\s*:\s*["']([0-9a-f-]+)["']/g;
  for (const m of s.matchAll(propRe)) if (codeRe.test(m[1]) && !have.has(m[1])) set.add(m[1]);
  const rowRe = /\b(?:ROW|row|SECROW)\([^)\n]*?["']([0-9a-f]{4,5}(?:-fe0f)?)["']/g;
  for (const m of s.matchAll(rowRe)) if (!have.has(m[1])) set.add(m[1]);
  if (set.size) missing[f] = [...set].sort();
  total += set.size;
}
for (const [f, list] of Object.entries(missing)) console.log("  missing in " + f + ": " + list.join(" "));
ok(total === 0, "no missing emoji icons in content packs (" + total + " missing)");

// The redesigned packs must not reference the old broken codes.
const redesigned = {
  "streaming.js": ["1f4f9", "1f7e3", "1f7e9", "1f534", "1f3af", "1f30d"],
  "celebrity-world.js": ["1f30d", "1f5c2", "1f5e8", "1f6a2", "1f942", "274c"],
  "production-company.js": ["1f30d", "1f4ad", "1f504", "2b05-fe0f"],
  "game-dev-career.js": ["1f3af"],
};
for (const [f, codes] of Object.entries(redesigned)) {
  const s = fs.readFileSync(path.join(PACKS, f), "utf8");
  const left = codes.filter((c) => s.includes('"' + c + '"') || s.includes("emoji/" + c + ".png"));
  ok(left.length === 0, f + " has no broken icon codes" + (left.length ? ": " + left.join(" ") : ""));
}
const cp = fs.readFileSync(path.join(ROOT, "..", "scripts", "tools", "content-packs.js"), "utf8");
ok(/icon: "emoji\/1f4cb\.png"/.test(cp) && !/emoji\/1f4cc\.png/.test(cp), "Career Card UI registry icon exists");

console.log(fails ? "ICONS_AUDIT FAILS=" + fails : "ICONS_AUDIT TODO OK");
process.exit(fails ? 1 : 0);
