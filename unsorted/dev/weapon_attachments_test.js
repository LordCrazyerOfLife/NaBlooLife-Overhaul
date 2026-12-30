// Focused check for weapon attachments: no optics on classic ARs and new AK drums.
const fs = require("fs");
const path = require("path");
const vm = require("vm");
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };
const root = path.join(__dirname, "..", "..");
const uns = path.join(__dirname, "..");
const json = JSON.parse(fs.readFileSync(path.join(root, "weapons.json"), "utf8"));
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "weapons-data.js"), "utf8"), ctx);
const data = ctx.window.WEAPONS_DATA;
vm.runInNewContext(fs.readFileSync(path.join(uns, "weapon-attachments.js"), "utf8"), ctx);
const R = ctx.window.FL_WEAPON_ATTACH;

ok(Object.keys(data.weapons).length === 120 && Object.keys(data.attachments).length === 93, "120 weapons and 93 attachments after adding 12 drums");
ok(Object.keys(json.attachments).length === Object.keys(data.attachments).length && JSON.stringify(Object.keys(json.attachments)) === JSON.stringify(Object.keys(data.attachments)), "weapons-data.js matches weapons.json attachments");

const noOptic = ["car-15", "colt-ro635", "diemaco-c7", "m16a2", "m16a1", "xm16e1"];
for (const wid of noOptic) {
  const w = json.weapons[wid];
  const opticPlacements = Object.entries(w.placements).filter(([aid]) => json.attachments[aid] && json.attachments[aid].kind === "optic");
  const def = R.defaults(wid, data);
  const layout = R.layout(data, wid, def);
  ok(Array.isArray(w.accepts.optic) && w.accepts.optic.length === 0 && opticPlacements.length === 0, `${wid}: no optic accepted and no optic placement`);
  ok(R.compatible(data, wid, "optic").length === 0 && !def.optic && layout && !layout.items.some((it) => it.kind === "optic"), `${wid}: workbench and defaults show no optic`);
}
ok(R.compatible(data, "m4a1", "optic").length === 9 && R.defaults("m4a1", data).optic === "red-dot-mini", "AR with rail keeps its 9 optics and default red dot");

const newDrums = Object.keys(json.attachments).filter((a) => a.startsWith("ak-drum-") && !["ak-drum-steel", "ak-drum-polymer", "ak-drum-bakelite"].includes(a));
ok(newDrums.length === 12, "Twelve new AK drums added from AK drums.webp");
ok(newDrums.every((a) => { const at = json.attachments[a]; return at.kind === "mag" && at.layer === "back" && at.types.includes("ak762") && at.png.indexOf("ak-mags/") >= 0 && fs.existsSync(path.join(uns, at.png)); }), "New AK drums are back-layer AK magazines with existing PNGs");
const drumWeapons = Object.keys(json.weapons).filter((wid) => {
  const w = json.weapons[wid];
  return w.family === "ak" && w.accepts.mag.includes("ak762") && newDrums.some((a) => w.placements[a]);
});
ok(drumWeapons.length === 44 && drumWeapons.every((wid) => newDrums.every((a) => R.compatible(data, wid, "mag").includes(a) && json.weapons[wid].placements[a])), "All 44 drum-capable AKs can use every new AK drum");
const nonAk = Object.keys(json.weapons).filter((wid) => json.weapons[wid].family !== "ak" && newDrums.some((a) => json.weapons[wid].placements[a] || R.compatible(data, wid, "mag").includes(a)));
ok(nonAk.length === 0, "No non-AK weapon accepts or places the new AK drums");
for (const wid of ["saiga-mk", "saiga-12", "saiga-5-45"]) {
  const w = json.weapons[wid];
  ok(newDrums.every((a) => (w.exclude || []).includes(a) && !w.placements[a] && !R.compatible(data, wid, "mag").includes(a)), `${wid}: all new drums excluded`);
}
const sampleLayout = R.layout(data, "akm", { mag: "ak-drum-ribbed-black-large" });
ok(sampleLayout && sampleLayout.items.length === 1 && sampleLayout.items[0].layer === "back" && sampleLayout.items[0].w > 0 && sampleLayout.items[0].h > 0, "AKM layout draws a new drum behind the rifle");

console.log(fails ? "WEAPON_ATTACHMENTS FAILS=" + fails : "WEAPON_ATTACHMENTS TODO OK");
process.exit(fails ? 1 : 0);
