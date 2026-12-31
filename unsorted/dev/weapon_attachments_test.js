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

ok(Object.keys(data.weapons).length === 120 && Object.keys(data.attachments).length === 141, "120 weapons and 141 attachments after adding 12 drums, 24 AR grips, 12 Glock switches and 12 AR-15 mags");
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

const ar15Mags = Object.keys(json.attachments).filter((a) => /^ar-mag-30-(crusader|floral|military|leather)/.test(a));
ok(ar15Mags.length === 12, "Twelve new AR-15 mags added from ar15 mags.webp");
ok(ar15Mags.every((a) => { const at = json.attachments[a]; return at.kind === "mag" && at.layer === "back" && at.types.includes("ar556") && at.png.indexOf("ar-mags/") >= 0 && fs.existsSync(path.join(uns, at.png)); }), "New AR-15 mags are back-layer AR magazines with existing PNGs");
const arWithMag = Object.keys(json.weapons).filter((wid) => (json.weapons[wid].accepts.mag || []).includes("ar556"));
const ar15Base = { x: 125, y: 54, size: [45, 104], scale: 0.47 };
const ar15Ref = {
  "ar-mag-30-crusader": [133.8, 48.4, 45, 104, 0.47],
  "ar-mag-30-military": [131.4, 54, 52, 100, 0.3636410664960001],
  "ar-mag-30-crusader-ranger": [127.4, 50, 80, 117, 0.4268829911040001],
  "ar-mag-30-crusader-compact": [129.8, 54.8, 43, 86, 0.3345497811763201],
  "ar-mag-30-floral-compact": [126.6, 50, 45, 104, 0.47],
  "ar-mag-30-leather-compact": [132.2, 46, 44, 80, 0.3324086625767917],
};
const ar15Expected = (base, aid) => {
  const r = ar15Ref[aid];
  if (!r) return { x: base.x, y: base.y, size: base.size.slice(), scale: base.scale };
  return {
    x: Math.round((base.x + r[0] - ar15Base.x) * 10) / 10,
    y: Math.round((base.y + r[1] - ar15Base.y) * 10) / 10,
    size: [Math.max(1, Math.round(base.size[0] * r[2] / ar15Base.size[0])), Math.max(1, Math.round(base.size[1] * r[3] / ar15Base.size[1]))],
    scale: Math.round(base.scale * r[4] / ar15Base.scale * 10000) / 10000,
  };
};
const closePl = (got, exp) => got && Math.abs(got.x - exp.x) <= 0.11 && Math.abs(got.y - exp.y) <= 0.11 && Math.abs(got.size[0] - exp.size[0]) <= 1 && Math.abs(got.size[1] - exp.size[1]) <= 1 && Math.abs(got.scale - exp.scale) <= 0.0002;
ok(arWithMag.length === 45 && arWithMag.every((wid) => {
  const w = json.weapons[wid];
  const base = w.placements["ar-mag-30-metal"];
  return base && ar15Mags.every((a) => R.compatible(data, wid, "mag").includes(a) && closePl(w.placements[a], ar15Expected(base, a)));
}), "All 45 AR weapons place the new AR-15 mags proportional to their normal AR Mag 30, using the new weapons-moved reference");
const bcmMoved = JSON.parse(fs.readFileSync(path.join(root, "weapons-moved.json"), "utf8")).weapons["bcm-recce-16"].placements;
ok(Object.keys(bcmMoved).every((a) => JSON.stringify(json.weapons["bcm-recce-16"].placements[a]) === JSON.stringify(bcmMoved[a])), "bcm-recce-16 uses the exact new weapons-moved.json placements");
const ar15Lay = R.layout(data, "m4a1", { mag: "ar-mag-30-crusader" });
ok(ar15Lay && ar15Lay.items.length === 1 && ar15Lay.items[0].w === 45 && ar15Lay.items[0].h === 104, "Renderer draws the new AR-15 mag at the reference 45x104 px box");

// Regresion de encaje: Glocks/pistolas con escala nativa consistente, tambores AK
// con la misma escala y sin piezas flotando en AR.
const glockPistolMags = Object.entries(json.weapons).filter(([, w]) => w.family === "glock" || w.family === "pistols")
  .flatMap(([wid, w]) => Object.entries(w.placements).filter(([aid]) => json.attachments[aid].kind === "mag").map(([aid, p]) => ({ wid, aid, p, a: json.attachments[aid] })));
ok(glockPistolMags.length > 0 && glockPistolMags.every(({ p, a }) => Math.abs(p.scale - a.scale) < 0.001 && p.size[0] === Math.max(1, Math.round(a.size[0] * a.scale)) && p.size[1] === Math.max(1, Math.round(a.size[1] * a.scale))), "Every Glock and pistol magazine keeps its native scale and consistent size");
const newAkDrums = newDrums;
ok(Object.entries(json.weapons).filter(([, w]) => w.family === "ak").every(([, w]) => newAkDrums.every((a) => !w.placements[a] || Math.abs(w.placements[a].scale - 0.5) < 0.001)), "Every AK new drum uses the same 0.5 scale on every AK");
ok(Math.abs(json.weapons["ak-101"].placements["ak-drum-polymer"].y - json.weapons["ak-101"].placements["ak-drum-steel"].y) <= 1, "AK-101 polymer drum sits at the same height as the other drums (no floating)");
for (const wid of ["m4a1-urgi", "sig516"]) {
  const w = json.weapons[wid];
  const b30 = w.placements["ar-mag-30-metal"];
  const dx = b30.x - 125, dy = b30.y - 54;
  ok(["ar-mag-20-metal", "ar-mag-20-polymer", "ar-mag-20-fde"].every((aid) => {
    const p = w.placements[aid];
    return p && Math.abs(p.x - (128 + dx)) <= 0.11 && Math.abs(p.y - (63 + dy)) <= 0.11;
  }), `${wid}: 20-round mags follow the same offset as its 30-round mag (no gap)`);
}
for (const wid of ["m16a3", "fn-15"]) {
  const w = json.weapons[wid];
  ok(JSON.stringify(w.placements["ar-frontgrip-vertical-black"]) === JSON.stringify(w.placements["ar-frontgrip-vertical-tan"]), `${wid}: black front grip sits on the handguard like the other grips`);
}

console.log(fails ? "WEAPON_ATTACHMENTS FAILS=" + fails : "WEAPON_ATTACHMENTS TODO OK");
process.exit(fails ? 1 : 0);
