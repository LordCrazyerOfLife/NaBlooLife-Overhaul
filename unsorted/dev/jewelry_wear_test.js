// Node harness for jewelry-wear.js (no real canvas: a stub 2D context). Run from unsorted/: node dev/jewelry_wear_test.js
// Checks slots (ring -> hand), the cache key, and that dressing every slot at once runs without falling back on an error.
const path = require("path");
global.window = global;
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };
const ctx = () => new Proxy({}, {
  get(t, k) {
    if (k in t) return t[k];
    if (k === "getImageData" || k === "createImageData") return (x, y, w, h) => ({ data: new Uint8ClampedArray((w || 1) * (h || 1) * 4) });
    if (/Gradient$/.test(k)) return () => ({ addColorStop() {} });
    return () => {};
  },
  set(t, k, v) { t[k] = v; return true; },
});
global.document = { createElement: () => { const c = { width: 0, height: 0 }; const x = ctx(); c.getContext = () => x; return c; } };
global.Image = class { set src(s) { this.width = 120; this.height = 160; setTimeout(() => this.onload && this.onload()); } };
const warns = [];
console.warn = (...a) => warns.push(a.join(" "));
global.state = { jewelry: [], jewelEq: {} };
require(path.resolve(__dirname, "..", "jewelry-wear.js"));
const W = FL_JEWEL_WEAR;
const S = (o) => W.slot(o);
ok(S({ noun: "ring", img: "ring-yellow-red" }) === "hand", "ring -> hand");
ok(S({ noun: "ring", img: "lux-05" }) === "hand", "luxury ring -> hand");
ok(S({ noun: "watch", img: "watch-gold" }) === "wrist", "watch -> wrist");
ok(S({ noun: "bracelet", img: "gem-12-gold-bangle" }) === "wrist", "bangle -> wrist");
ok(S({ noun: "chain", img: "cuban-01" }) === "neck", "cuban -> neck");
ok(S({ noun: "necklace", img: "pendant-white-red" }) === "neck", "pendant -> neck");
ok(S({ noun: "earrings", img: "earrings-yellow" }) === "ears", "earrings -> ears");
ok(S({ noun: "grillz", img: "grill3" }) === "mouth", "grillz -> mouth");
ok(S({ noun: "brooch", img: "anc-11-ruby-brooch" }) === null, "brooch has no slot");
ok(S({ noun: "crown", img: "anc-02-royal-crown" }) === null, "crown has no slot");
const items = [
  { id: "n", noun: "chain", img: "cuban-01", name: "Gold Cuban Chain", metal: "18K Gold" },
  { id: "w", noun: "watch", img: "watch-gold", name: "Gold Watch", metal: "18K Gold" },
  { id: "h", noun: "ring", img: "ring-yellow-red", name: "Ruby Ring", metal: "18K Gold", gem: "Ruby" },
  { id: "e", noun: "earrings", img: "earrings-yellow", name: "Gold Hoop Earrings", metal: "18K Gold" },
  { id: "m", noun: "grillz", img: "grill3", name: "Silver Grillz No. 3", metal: "Sterling Silver" },
];
state.jewelry = items.slice();
items.forEach((it) => W.toggle(it));
ok(Object.keys(W.equipped()).sort().join(",") === "ears,hand,mouth,neck,wrist", "five slots worn at once");
ok(/hand:h/.test(FL_JEWEL_KEY()), "cache key has the ring");
(async () => {
  const face = document.createElement("canvas");
  face.width = face.height = 250;
  const hair = document.createElement("canvas");
  for (const g of ["m", "f"])
    for (const stage of [0, 3, 5]) {
      const out = await FL_DRESS_JEWELRY(face, { stage, g, mood: "happy", skin: "#c68642", base: face, eyeY: 138, hair });
      ok(out !== face && out.width === 250, `dressed ${g} stage ${stage} (new 250px canvas)`);
    }
  ok(!warns.length, "no drawing errors" + (warns.length ? ": " + warns[0] : ""));
  W.toggle(items[2]);
  ok(!W.equipped().hand, "ring taken off");
  state.jewelry = state.jewelry.filter((x) => x.id !== "n");
  ok(!W.equipped().neck && !state.jewelEq.neck, "sold chain leaves the neck slot");
  state.jewelEq = {};
  const plain = await FL_DRESS_JEWELRY(face, { stage: 3, g: "m" });
  ok(plain === face, "nothing worn -> same face");
  console.log(fails ? `FALLAS: ${fails}` : "todo ok");
})();
