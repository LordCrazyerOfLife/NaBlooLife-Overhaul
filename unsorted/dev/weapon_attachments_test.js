// Focused check for weapon attachments: no optics on classic ARs, new AK drums, AR grips and Glock switches.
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

ok(Object.keys(data.weapons).length === 120 && Object.keys(data.attachments).length === 129, "120 weapons and 129 attachments after adding 12 drums, 24 AR grips and 12 Glock switches");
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

const backgrips = Object.keys(json.attachments).filter((a) => json.attachments[a].kind === "backgrip");
const frontgrips = Object.keys(json.attachments).filter((a) => json.attachments[a].kind === "frontgrip");
ok(backgrips.length === 12 && frontgrips.length === 12, "Twelve backgrips and twelve frontgrips added from NO TOCAR sheets");
ok(backgrips.every((a) => { const at = json.attachments[a]; return at.kind === "backgrip" && at.layer === "front" && at.types.includes("ar-backgrip") && at.png.indexOf("ar-backgrips/") >= 0 && fs.existsSync(path.join(uns, at.png)); }), "Backgrips are front-layer AR grips with existing PNGs");
ok(frontgrips.every((a) => { const at = json.attachments[a]; return at.kind === "frontgrip" && at.layer === "front" && at.types.includes("ar-frontgrip") && at.png.indexOf("ar-frontgrips/") >= 0 && fs.existsSync(path.join(uns, at.png)); }), "Frontgrips are front-layer AR grips with existing PNGs");
const arWeapons = Object.keys(json.weapons).filter((wid) => json.weapons[wid].family === "ar");
ok(arWeapons.length === 48, "48 AR-family weapons");
ok(arWeapons.every((wid) => {
  const w = json.weapons[wid];
  return w.anchors.backgrip && w.anchors.frontgrip && backgrips.every((a) => R.compatible(data, wid, "backgrip").includes(a) && w.placements[a]) && frontgrips.every((a) => R.compatible(data, wid, "frontgrip").includes(a) && w.placements[a]);
}), "Every AR accepts and places all 12 backgrips and all 12 frontgrips");
const nonArGrips = Object.keys(json.weapons).filter((wid) => {
  const w = json.weapons[wid];
  if (w.family === "ar") return false;
  return R.compatible(data, wid, "backgrip").length || R.compatible(data, wid, "frontgrip").length || w.anchors.backgrip || w.anchors.frontgrip || backgrips.some((a) => w.placements[a]) || frontgrips.some((a) => w.placements[a]);
});
ok(nonArGrips.length === 0, "No non-AR weapon accepts, anchors or places AR grips");
const gripDef = R.defaults("m4a1", data);
const gripLayout = R.layout(data, "m4a1", { ...gripDef, backgrip: "ar-backgrip-classic-black", frontgrip: "ar-frontgrip-vertical-black" });
ok(!gripDef.backgrip && !gripDef.frontgrip, "Grips are optional and not selected by default");
ok(gripLayout && gripLayout.items.filter((it) => it.kind === "backgrip" || it.kind === "frontgrip").length === 2 && gripLayout.items.filter((it) => it.kind === "backgrip" || it.kind === "frontgrip").every((it) => it.layer === "front" && it.w > 0 && it.h > 0), "M4A1 layout draws selected backgrip and frontgrip in front layer");

const switches = Object.keys(json.attachments).filter((a) => json.attachments[a].kind === "switch");
ok(switches.length === 12, "Twelve Glock switches added from Glock switches.webp");
ok(switches.every((a) => { const at = json.attachments[a]; return at.kind === "switch" && at.layer === "front" && at.types.includes("glock-switch") && at.png.indexOf("glock-switches/") >= 0 && fs.existsSync(path.join(uns, at.png)); }), "Glock switches are front-layer Glock parts with existing PNGs");
const glockWeapons = Object.keys(json.weapons).filter((wid) => json.weapons[wid].family === "glock");
ok(glockWeapons.length === 12, "12 Glock-family weapons");
ok(glockWeapons.every((wid) => {
  const w = json.weapons[wid];
  return w.anchors.switch && switches.every((a) => R.compatible(data, wid, "switch").includes(a) && w.placements[a]);
}), "Every Glock accepts and places all 12 switches");
const nonGlockSwitches = Object.keys(json.weapons).filter((wid) => {
  const w = json.weapons[wid];
  if (w.family === "glock") return false;
  return R.compatible(data, wid, "switch").length || w.anchors.switch || switches.some((a) => w.placements[a]);
});
ok(nonGlockSwitches.length === 0, "No non-Glock weapon accepts, anchors or places Glock switches");
const switchDef = R.defaults("glock-17", data);
const switchLayout = R.layout(data, "glock-17", { ...switchDef, switch: "glock-switch-skull-black" });
const switchItems = switchLayout ? switchLayout.items.filter((it) => it.kind === "switch") : [];
ok(!switchDef.switch, "Glock switches are optional and not selected by default");
ok(switchItems.length === 1 && switchItems[0].layer === "front" && switchItems[0].w > 0 && switchItems[0].h > 0, "Glock-17 layout draws the selected switch in front layer");

console.log(fails ? "WEAPON_ATTACHMENTS FAILS=" + fails : "WEAPON_ATTACHMENTS TODO OK");
process.exit(fails ? 1 : 0);
