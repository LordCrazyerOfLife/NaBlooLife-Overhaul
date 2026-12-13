// Node-only CSS review: repeat selectors and same-property conflicts, plus !important count.
const fs = require("node:fs");
const css = fs.readFileSync(require("node:path").resolve(__dirname, "../../style/game.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

const rules = [];
let depth = 0;
let buf = "";
let selector = "";
for (let i = 0; i < css.length; i++) {
  const ch = css[i];
  if (ch === "{") {
    depth++;
    if (depth === 1) selector = buf.trim();
    buf = "";
  } else if (ch === "}") {
    if (depth === 1) rules.push({ selector, body: buf });
    depth--;
    buf = "";
  } else buf += ch;
}

const map = new Map();
for (const r of rules) {
  for (const sel of r.selector.split(",").map((s) => s.trim())) {
    if (!sel || sel.startsWith("@")) continue;
    if (!map.has(sel)) map.set(sel, []);
    map.get(sel).push(r.body);
  }
}

const props = (body) => {
  const out = new Map();
  for (const decl of body.split(";")) {
    const i = decl.indexOf(":");
    if (i < 0) continue;
    const k = decl.slice(0, i).trim();
    const v = decl.slice(i + 1).replace(/!important/g, "").trim();
    if (!k) continue;
    if (!out.has(k)) out.set(k, []);
    out.get(k).push(v);
  }
  return out;
};

let repeated = 0;
let conflicts = 0;
for (const [sel, bodies] of map) {
  if (bodies.length < 2) continue;
  repeated++;
  if (bodies.length > 3) continue;
  const seen = new Map();
  for (const b of bodies) for (const [k, vs] of props(b)) for (const v of vs) {
    if (!seen.has(k)) seen.set(k, new Set());
    seen.get(k).add(v);
  }
  const clash = [...seen].filter(([, vs]) => vs.size > 1);
  if (clash.length) {
    conflicts++;
    if (conflicts <= 12) {
      console.log("CONFLICT", sel, "->", clash.map(([k, vs]) => k + ": " + [...vs].join(" | ")).join("; ").slice(0, 130));
    }
  }
}
console.log("rules:", rules.length, "distinct selectors:", map.size, "repeated selectors:", repeated, "with conflicts:", conflicts);
console.log("!important:", (css.match(/!important/g) || []).length);
