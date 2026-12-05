// node scripts/tools/gen-offline-manifest.js : writes offline-manifest.json (every file the game can request, with size + short hash).
// sw.js uses it for Offline Mode: files are grouped into "packs" of about PACK_MB so progress is steady and a bad connection only repeats a small piece.
// Run it before every deploy (CI should too); a changed hash makes "Check for updates" download only that file again.
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const ROOT = path.resolve(__dirname, "../..");
const PACK_MB = 8;
const SKIP_DIR = /^(\.git|\.github|node_modules|mobile|_art-src|_original|_rea-export|dev|work|icons-src)$/;
const SKIP_FILE = /\.(md|tsv|py|bat|sql|map|log|txt)$|^(nul|CNAME|LICENSE|sw\.js|offline-manifest\.json)$|^C:/;
const TOP_OK = /^(index\.html|game\.html|manifest\.webmanifest|icons|style|scripts|mod|unsorted)$/;
const files = [];
(function walk(dir, top) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (top && !TOP_OK.test(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (!SKIP_DIR.test(e.name)) walk(p, false);
    } else if (!SKIP_FILE.test(e.name)) {
      const buf = fs.readFileSync(p);
      files.push({ u: path.relative(ROOT, p).split(path.sep).join("/"), s: buf.length, h: crypto.createHash("md5").update(buf).digest("hex").slice(0, 8) });
    }
  }
})(ROOT, true);
// pack = consecutive files up to PACK_MB
let packs = [], cur = [], size = 0;
files.forEach((f, i) => {
  cur.push(i);
  size += f.s;
  if (size >= PACK_MB * 1048576) (packs.push([cur[0], cur[cur.length - 1] + 1]), (cur = []), (size = 0));
});
if (cur.length) packs.push([cur[0], cur[cur.length - 1] + 1]);
const build = crypto.createHash("md5").update(files.map((f) => f.u + f.h).join("|")).digest("hex").slice(0, 10);
const out = { build, bytes: files.reduce((a, f) => a + f.s, 0), files, packs };
fs.writeFileSync(path.join(ROOT, "offline-manifest.json"), JSON.stringify(out));
console.log(`offline-manifest.json: ${files.length} files, ${(out.bytes / 1048576).toFixed(0)} MB, ${packs.length} packs, build ${build}`);
