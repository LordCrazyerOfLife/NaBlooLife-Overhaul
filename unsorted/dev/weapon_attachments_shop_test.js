// Weapon attachments shop + customizer integration test (jsdom, no real browser).
// Run from unsorted/dev: node weapon_attachments_shop_test.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { JSDOM } = require("jsdom");

let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("  FAIL " + m); } else console.log("  ok   " + m); };
const root = path.resolve(__dirname, "..", "..");
const uns = path.resolve(__dirname, "..");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const dom = new JSDOM(`<!doctype html><html><head></head><body>
    <div id="screen" class="open"></div>
    <div id="sTitle"></div>
    <div id="sList"></div>
    <button id="ageBtn"></button>
    <button id="aG_1">gun row</button>
  </body></html>`, { url: "http://localhost/unsorted/game.html", runScripts: "outside-only", pretendToBeVisual: true });

  const w = dom.window;
  const ctx = dom.getInternalVMContext();
  const json = JSON.parse(fs.readFileSync(path.join(root, "weapons.json"), "utf8"));

  // Game globals used by arms.js and the content pack.
  w.state = {
    age: 25, money: 2000000,
    arms: { v: 4, guns: [{ uid: 1, id: "glock07", mag: null, att: {} }, { uid: 2, id: "m4", mag: null, att: {} }, { uid: 3, id: "mp5", mag: null, att: {} }], carry: 1, mags: {}, parts: [], uid: 4 },
  };
  const oldDefs = {
    glock07: { n: "Glock 19", price: 550, power: 0.06, age: 21 },
    m4: { n: "M4A1", price: 5200, power: 0.24, illegal: 1 },
    mp5: { n: "MP5", price: 3400, power: 0.17, illegal: 1 },
    glock12: { n: "Glock 22", price: 1000, power: 0.08 },
    m1911: { n: "M1911", price: 700, power: 0.07, age: 21 },
    ak103: { n: "AK-103", price: 3400, power: 0.19, illegal: 1 },
    akm: { n: "AKM", price: 3000, power: 0.18, illegal: 1 },
  };
  w.FL_ARMS = {
    def: (id) => oldDefs[id] || null,
    name: (g) => (oldDefs[g.id] ? oldDefs[g.id].n : g.id),
    owned: () => w.state.arms.guns.slice(),
    carriedRaw: () => w.state.arms.guns.find((g) => g.uid === w.state.arms.carry) || null,
    stats: (g) => ({ power: oldDefs[g.id] ? oldDefs[g.id].power : 0, heat: 0 }),
    power() { const g = this.carriedRaw(); return g ? this.stats(g).power : 0; },
    carried() { const g = this.carriedRaw(); return g ? { name: this.name(g), ...this.stats(g) } : null; },
    open() {},
    give: (id) => { const uid = w.state.arms.uid++; w.state.arms.guns.push({ uid, id, mag: null, att: {} }); return uid; },
  };
  w.sList = w.document.getElementById("sList");
  w.sTitle = w.document.getElementById("sTitle");
  w.sBack = {};
  w.sSub = { style: {} };
  w.screen = w.document.getElementById("screen");
  w.openActivities = () => {};
  w.play = () => {};
  w.money = (n) => "$" + Math.round(n).toLocaleString("en-US");
  w.renderStats = () => {};
  w.chaChing = () => {};
  w.setTimeout = setTimeout;
  w.clearTimeout = clearTimeout;

  vm.runInContext(fs.readFileSync(path.join(root, "weapons-data.js"), "utf8"), ctx);
  vm.runInContext(fs.readFileSync(path.join(uns, "weapon-attachments.js"), "utf8"), ctx);
  vm.runInContext(fs.readFileSync(path.join(root, "mod", "content-packs", "weapon-attachments.js"), "utf8"), ctx);

  const G = w.FL_WEAPON_ATTACH_GAME;
  const R = w.FL_WEAPON_ATTACH;
  ok(!!G && G.dataReady(), "content pack loaded and data ready");

  // Every attachment has PNG, price and power bonus.
  const ids = G.allAttachments();
  ok(ids.length === 141, "141 attachments in catalog");
  let missingPng = 0, badStats = 0;
  for (const id of ids) {
    const a = json.attachments[id];
    const info = G.attInfo(id);
    if (!a || !fs.existsSync(path.join(uns, a.png))) missingPng++;
    if (!info || !(info.price > 0) || !(info.bonus > 0)) badStats++;
  }
  ok(missingPng === 0, "every attachment has an existing PNG");
  ok(badStats === 0, "every attachment has a price and a power bonus");

  // Compatibility by weapon.
  ok(JSON.stringify(G.slotKinds("glock-19")) === JSON.stringify(["optic", "mag", "switch"]), "Glock slots: Optic, Magazine, Switch");
  ok(JSON.stringify(G.slotKinds("m4a1")) === JSON.stringify(["optic", "backgrip", "frontgrip", "mag"]), "AR slots: Optic, Backgrip, Front Grip, Magazine");
  ok(JSON.stringify(G.slotKinds("akm")) === JSON.stringify(["mag"]), "AK slots: Magazine");
  ok(G.mapWeapon("glock07") === "glock-19" && G.mapWeapon("m4") === "m4a1" && G.mapWeapon("mp5") === null, "old gun ids map to weapons.json ids");

  // Buy every attachment once.
  const money0 = w.state.money;
  let spent = 0, buyFail = 0;
  for (const id of ids) {
    const before = w.state.money;
    const r = G.buy(id);
    if (!r.ok) buyFail++;
    spent += before - w.state.money;
    if (G.buy(id).already !== true) buyFail++;
  }
  ok(buyFail === 0 && G.ownedList().length === 141, "all 141 attachments can be bought and stay owned");
  ok(spent > 0 && Math.abs((money0 - w.state.money) - spent) < 0.01, "shop deducts the exact total price");
  const moneyAfter = w.state.money;
  G.buy(ids[0]);
  ok(w.state.money === moneyAfter, "buying an owned attachment does not charge again");

  // Equip on the Glock, incompatible rejected, power rises.
  const gun = w.state.arms.guns[0];
  const baseGlock = G.basePower(gun);
  ok(Math.abs(G.totalPower(gun) - baseGlock) < 1e-9, "base power without attachments");
  const sw = ids.find((id) => json.attachments[id].kind === "switch");
  const optic = ids.find((id) => json.attachments[id].kind === "optic" && json.attachments[id].types.includes("glock-sight"));
  const mag = ids.find((id) => json.attachments[id].kind === "mag" && json.attachments[id].types.includes("glock9"));
  ok(G.equip(1, "switch", sw).ok && G.equip(1, "optic", optic).ok && G.equip(1, "mag", mag).ok, "Glock equips switch, optic and magazine");
  const bonusG = G.bonusFor(gun);
  ok(bonusG > 0 && Math.abs(G.totalPower(gun) - (baseGlock + bonusG)) < 1e-9, "each attachment adds power to the Glock");
  const m4 = w.state.arms.guns[1];
  ok(!G.equip(2, "switch", sw).ok && G.bonusFor(m4) === 0, "non-Glock rejects a Glock switch");
  const bg = ids.find((id) => json.attachments[id].kind === "backgrip");
  const fg = ids.find((id) => json.attachments[id].kind === "frontgrip");
  ok(G.equip(2, "backgrip", bg).ok && G.equip(2, "frontgrip", fg).ok && G.bonusFor(m4) > 0, "AR equips backgrip and frontgrip with power bonus");
  ok(typeof R.layout(w.WEAPONS_DATA, "glock-19", G.gunWa(gun).att) === "object", "renderer builds a layout for the armed Glock");
  ok(typeof R.layout(w.WEAPONS_DATA, "m4a1", G.gunWa(m4).att) === "object", "renderer builds a layout for the armed M4A1");

  // FL_ARMS power hook.
  ok(Math.abs(w.FL_ARMS.power() - (baseGlock + bonusG)) < 1e-9, "FL_ARMS.power() includes attachment bonus");
  const carried = w.FL_ARMS.carried();
  ok(carried && Math.abs(carried.power - (baseGlock + bonusG)) < 1e-9 && carried.bonus === bonusG, "FL_ARMS.carried() includes attachment bonus");

  // My Arsenal rows use the new gun PNG instead of the old arms.js icon.
  w.sTitle.textContent = "GUN DEALERS";
  w.sList.innerHTML = `<div class="row" id="aG_1"><img class="gunpic" src="guns/glock/glock07-icon.png?v=2"></div>`;
  G.refresh();
  await wait(10);
  ok(w.sList.querySelector("#aG_1 img").getAttribute("src") === w.WEAPONS_DATA.weapons["glock-19"].png, "My Arsenal row uses the new gun PNG");

  // Gun detail injection: click owned row first so the pack knows the uid.
  w.document.getElementById("aG_1").dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  w.sTitle.textContent = "GLOCK 19";
  w.sList.innerHTML = `<div class="sec">Glock 19</div><div style="text-align:center;padding:6px 0 2px"><img id="oldHeader" src="guns/glock/glock07-icon.png?v=2" alt=""></div><div class="row" id="gInfo"><img id="oldInfo" src="guns/glock/glock07-icon.png?v=2"><div class="t"></div></div><div class="row" id="gCarry"></div><div class="sec">Magazine</div><div class="row" id="gMag"></div><div class="sec">Attachments</div><div class="row" id="gS_optic"></div><div class="row" id="gS_trigger"></div><div class="sec">Get Rid of It</div><div class="row" id="gSell"></div>`;
  G.refresh();
  await wait(30);
  ok(!!w.document.getElementById("waDetailSection"), "gun detail gets the attachments section");
  ok(w.document.getElementById("oldHeader").getAttribute("src") === w.WEAPONS_DATA.weapons["glock-19"].png, "gun detail header uses the new gun PNG");
  ok(w.document.getElementById("oldInfo").getAttribute("src") === w.WEAPONS_DATA.weapons["glock-19"].png, "gun detail info row uses the new gun PNG");
  ok(!!w.document.getElementById("waPowerRow") && /Power/.test(w.document.getElementById("waPowerRow").textContent), "gun detail shows total power");
  const detailSlots = [...w.document.querySelectorAll("[id^='waSlot_']")].map((el) => el.id);
  ok(JSON.stringify(detailSlots) === JSON.stringify(["waSlot_optic", "waSlot_mag", "waSlot_switch"]), "Gun detail shows only Optic, Magazine, Switch for the Glock");
  ok(!w.document.getElementById("gS_optic") && !w.document.getElementById("gMag"), "old duplicate attachment rows are removed");
  ok(/Power/.test(w.document.getElementById("waPowerRow").textContent) && /attachments/.test(w.document.getElementById("waPowerRow").textContent), "gun detail power reflects installed parts");

  // Preview canvas must be transparent.
  let drawOpts = null;
  const origDraw = w.FL_WEAPON_ATTACH.draw;
  w.FL_WEAPON_ATTACH.draw = (cv, d, wid, atts, opts) => { drawOpts = opts; return Promise.resolve(null); };
  const oldDetail = w.document.getElementById("waDetailSection");
  if (oldDetail) oldDetail.remove();
  G.refresh();
  await wait(20);
  ok(!!drawOpts && !drawOpts.bg, "detail preview draws with a transparent background");
  w.FL_WEAPON_ATTACH.draw = origDraw;

  // Saved placements: weapons-moved.json overrides weapons (6).json, and renderer uses saved size.
  const movedPl = w.WEAPONS_DATA.weapons.akm.placements["ak-mag-30-steel"];
  ok(movedPl && movedPl.x === 93.5 && movedPl.y === 37 && movedPl.size[0] === 69 && movedPl.size[1] === 123, "weapons.json uses the moved saved placement");
  const basePl = w.WEAPONS_DATA.weapons.akm.placements["ak-mag-20-steel"];
  ok(basePl && basePl.x === 97.5 && basePl.y === 40 && basePl.size[0] === 45 && basePl.size[1] === 69, "weapons.json uses weapons (6).json placements");
  const akmLay = w.FL_WEAPON_ATTACH.layout(w.WEAPONS_DATA, "akm", { mag: "ak-mag-30-steel" });
  ok(!!akmLay && akmLay.items[0] && akmLay.items[0].w === 69 && akmLay.items[0].h === 123, "renderer draws with the saved placement size");

  // Choosing Optic opens a new screen in the main UI, not a separate overlay.
  const opticSlotEl = w.document.getElementById("waSlot_optic");
  ok(!!opticSlotEl, "detail has a clickable Optic row");
  opticSlotEl.click();
  await wait(20);
  ok(!w.document.getElementById("waGame"), "no separate customizer overlay is created");
  ok(!!w.document.getElementById("waSlotScreen"), "choosing a slot opens a screen in the main UI");
  ok(w.sTitle.textContent === "OPTIC", "slot screen uses the main screen title");
  const ownedOpts = [...w.document.querySelectorAll("#waSlotScreen [data-wa-pick]")];
  ok(ownedOpts.length > 0 && ownedOpts.every((el) => !!w.state.weaponAttach.owned[el.dataset.waPick]), "slot screen lists only owned compatible parts");
  ok(ownedOpts.every((el) => { const im = el.querySelector("img"); return im && /guns\/attachments\//.test(im.getAttribute("src")); }), "slot screen shows attachment PNGs");
  ok(typeof w.sBack.onclick === "function", "slot screen sets the main back button");
  const pickOptic = ownedOpts.find((el) => el.dataset.waPick !== gun.wa.att.optic) || ownedOpts[0];
  pickOptic.click();
  await wait(10);
  ok(gun.wa.att.optic === pickOptic.dataset.waPick, "clicking an owned part equips it");
  const rem = w.document.getElementById("waSlotRemove");
  ok(!!rem, "equipped part offers Remove");
  rem.click();
  await wait(10);
  ok(!gun.wa.att.optic, "Remove clears the slot");

  // Unowned parts are not listed in the slot screen.
  const equippedMag = gun.wa.att.mag;
  const unownedId = ids.find((id) => id !== equippedMag && json.attachments[id].kind === "mag" && w.WEAPONS_DATA.weapons["glock-19"].accepts.mag.some((t) => json.attachments[id].types.includes(t)));
  delete w.state.weaponAttach.owned[unownedId];
  G.openSlot(1, "mag");
  await wait(10);
  const pickIds = [...w.document.querySelectorAll("#waSlotScreen [data-wa-pick]")].map((el) => el.dataset.waPick);
  ok(!pickIds.includes(unownedId), "unowned part is not shown in the slot screen");

  // Gun Dealers menu: no Attachment Shop row.
  w.sTitle.textContent = "GUN DEALERS";
  w.sList.innerHTML = `<div class="sec">Legal</div><div class="row" id="aD_store"></div><div class="sec">Street Dealers</div><div class="row" id="aD_ghost"></div><div class="sec">My Arsenal</div><div class="row" id="aMags"></div>`;
  G.refresh();
  await wait(20);
  ok(!w.document.getElementById("waShopRow"), "Gun Dealers / My Arsenal no longer gets an Attachment Shop row");

  // Ghost shop: all attachments sold with PNG, price and power bonus.
  w.sTitle.textContent = "GHOST";
  w.sList.innerHTML = `<div class="sec">Magazines</div><div class="row" id="aB_m_glock:m01"></div><div class="sec">Attachments</div><div class="row" id="aB_p_reddot"></div>`;
  G.refresh();
  await wait(20);
  ok(!!w.document.getElementById("waGhostShop"), "Ghost shop gets the Weapon Attachments section");
  ok(!w.document.getElementById("aB_m_glock:m01") && !w.document.getElementById("aB_p_reddot"), "Ghost's old magazines and old attachments are removed");
  ok(![...w.document.querySelectorAll("#sList .sec")].some((s) => /^(Magazines|Attachments)$/.test(s.textContent.trim())) && !/Red Dot Sight/.test(w.sList.textContent), "Ghost shop shows only the new attachment catalog");
  const ghostRows = [...w.document.querySelectorAll("#waGhostShop [data-wa-shop]")];
  ok(ghostRows.length === 141, "Ghost sells all 141 attachments");
  ok(ghostRows.every((r) => { const im = r.querySelector("img"); return im && /guns\/attachments\//.test(im.getAttribute("src")); }), "Ghost shop rows show attachment PNGs");
  ok(ghostRows.every((r) => /\$[\d,]+ · \+[\d.]+% power · Fits:/.test(r.textContent)), "Ghost shop rows show price, power bonus and gun fit");
  const m0 = w.state.money;
  const ghostRow = w.document.querySelector(`#waGhostShop [data-wa-shop="${unownedId}"]`);
  ghostRow.click();
  await wait(10);
  ok(G.owned(unownedId) && w.state.money === m0 - G.priceOf(unownedId), "clicking a Ghost row buys the attachment");

  // Lil Ray: new Glock catalog only, no mags/attachments/kits.
  w.sTitle.textContent = "LIL RAY";
  w.sList.innerHTML = `<div class="sec">Glocks</div><div class="row" id="aB_g_glock05"></div><div class="sec">Magazines</div><div class="row" id="aB_m_glock:m01"></div><div class="sec">Attachments</div><div class="row" id="aB_p_switch"></div><div class="sec">Ready-Made (with attachments)</div><div class="row" id="aB_k_kglock"></div>`;
  G.refresh();
  await wait(20);
  ok(!!w.document.getElementById("waDealerShop"), "Lil Ray shop gets the new Glock catalog");
  const rayRows = [...w.document.querySelectorAll("#waDealerShop [data-wa-dealer-gun]")];
  ok(rayRows.length === 12, "Lil Ray shows the 12 new Glocks");
  ok(rayRows.every((r) => { const im = r.querySelector("img"); return im && /guns\/glock\/glock-/.test(im.getAttribute("src")); }), "Lil Ray rows show the new Glock PNGs");
  ok(rayRows.every((r) => /Power/.test(r.textContent) && /\$[\d,]+/.test(r.textContent)), "Lil Ray rows show price and power");
  ok(!w.document.getElementById("aB_g_glock05") && !w.document.getElementById("aB_m_glock:m01") && !w.document.getElementById("aB_p_switch") && !w.document.getElementById("aB_k_kglock"), "Lil Ray old glocks, mags, switch and kits are removed");
  ok(![...w.document.querySelectorAll("#sList .sec")].some((s) => /^(Magazines|Attachments|Ready-Made)/.test(s.textContent.trim())) && !/Switch|Ready-Made/.test(w.sList.textContent), "Lil Ray shop shows no attachments nor kits");
  const rayMoney = w.state.money, rayGuns = w.state.arms.guns.length;
  const rayRow = w.document.querySelector('#waDealerShop [data-wa-dealer-gun="glock-22"]');
  ok(!!rayRow && /Glock 22/.test(rayRow.textContent), "Lil Ray lists the new Glock 22");
  rayRow.click();
  await wait(10);
  ok(w.state.arms.guns.length === rayGuns + 1 && w.state.money === rayMoney - Math.round(1000), "clicking a Lil Ray Glock buys it and charges its price");
  ok(G.mapWeapon(w.state.arms.guns[w.state.arms.guns.length - 1]) === "glock-22", "bought Lil Ray Glock maps to the new catalog");

  // Gun Store: new Glocks + Pistols, legal, no old guns/mags/attachments.
  w.sTitle.textContent = "GUN STORE";
  w.sList.innerHTML = `<div class="sec">Glocks</div><div class="row" id="aB_g_glock01"></div><div class="sec">Pistols</div><div class="row" id="aB_g_m1911"></div><div class="sec">Shotguns</div><div class="row" id="aB_g_pump"></div>`;
  G.refresh();
  await wait(20);
  const storeRows = [...w.document.querySelectorAll("#waDealerShop [data-wa-dealer-gun]")];
  ok(storeRows.length === 24, "Gun Store shows 12 new Glocks and 12 new pistols");
  ok(storeRows.every((r) => { const im = r.querySelector("img"); return im && /guns\/(glock|pistols)\//.test(im.getAttribute("src")); }), "Gun Store uses the new Glock and pistol PNGs");
  ok(!w.document.getElementById("aB_g_pump") && !w.document.getElementById("aB_g_m1911"), "Gun Store old catalog rows are removed");
  ok(!/Shotguns|Revolvers|Hunting/.test(w.sList.textContent), "Gun Store has no old categories");
  const stMoney = w.state.money, stGuns = w.state.arms.guns.length;
  w.document.querySelector('#waDealerShop [data-wa-dealer-gun="m1911"]').click();
  await wait(10);
  ok(w.state.arms.guns.length === stGuns + 1 && w.state.money === stMoney - 700, "buying a Gun Store pistol charges its price");
  ok(G.mapWeapon(w.state.arms.guns[w.state.arms.guns.length - 1]) === "m1911", "bought Gun Store pistol maps to the new catalog");

  // Mr. Ortiz: new AK catalog, no old mags/attachments/kits, keeps 40% warning.
  w.sTitle.textContent = "MR. ORTIZ";
  w.sList.innerHTML = `<div class="sec">He doesn't know you. Prices are 40% higher.</div><div class="sec">AK Rifles</div><div class="row" id="aB_g_akm"></div><div class="sec">Magazines</div><div class="row" id="aB_m_ak:std"></div><div class="sec">Attachments</div><div class="row" id="aB_p_sear"></div><div class="sec">Ready-Made (with attachments)</div><div class="row" id="aB_k_kdraco1"></div>`;
  G.refresh();
  await wait(20);
  const ortizRows = [...w.document.querySelectorAll("#waDealerShop [data-wa-dealer-gun]")];
  ok(ortizRows.length === 48, "Mr. Ortiz shows the 48 new AKs");
  ok(ortizRows.every((r) => { const im = r.querySelector("img"); return im && /guns\/ak\//.test(im.getAttribute("src")); }), "Mr. Ortiz uses the new AK PNGs");
  ok(!w.document.getElementById("aB_g_akm") && !w.document.getElementById("aB_p_sear") && !w.document.getElementById("aB_k_kdraco1") && !w.document.getElementById("aB_m_ak:std"), "Mr. Ortiz old AKs, mags, attachments and kits are removed");
  ok(/40% higher/.test(w.sList.textContent), "Mr. Ortiz keeps the 40% warning");
  const orMoney = w.state.money, orGuns = w.state.arms.guns.length;
  const orRow = w.document.querySelector('#waDealerShop [data-wa-dealer-gun="ak-103"]');
  ok(!!orRow && /AK-103/.test(orRow.textContent), "Mr. Ortiz lists the new AK-103");
  orRow.click();
  await wait(10);
  ok(w.state.arms.guns.length === orGuns + 1 && w.state.money === orMoney - Math.round(3400 * 1.4), "buying a Mr. Ortiz AK charges the marked-up price");
  ok(G.mapWeapon(w.state.arms.guns[w.state.arms.guns.length - 1]) === "ak-103", "bought Ortiz AK maps to the new catalog");

  // Viper: new AR catalog, no old SMGs/mags/attachments.
  w.sTitle.textContent = "VIPER";
  w.sList.innerHTML = `<div class="sec">Submachine Guns</div><div class="row" id="aB_g_mp5"></div><div class="sec">Assault Rifles & Machine Gun</div><div class="row" id="aB_g_m4"></div><div class="sec">Magazines</div><div class="row" id="aB_m_ar:stanag"></div>`;
  G.refresh();
  await wait(20);
  const viperRows = [...w.document.querySelectorAll("#waDealerShop [data-wa-dealer-gun]")];
  ok(viperRows.length === 48, "Viper shows the 48 new ARs");
  ok(viperRows.every((r) => { const im = r.querySelector("img"); return im && /guns\/ar\//.test(im.getAttribute("src")); }), "Viper uses the new AR PNGs");
  ok(!w.document.getElementById("aB_g_mp5") && !w.document.getElementById("aB_g_m4") && !w.document.getElementById("aB_m_ar:stanag") && !/Submachine Guns|Magazines/.test(w.sList.textContent), "Viper old SMGs, mags and categories are removed");
  const vpMoney = w.state.money, vpGuns = w.state.arms.guns.length;
  const vpRow = w.document.querySelector('#waDealerShop [data-wa-dealer-gun="m4a1"]');
  ok(!!vpRow && /M4A1/.test(vpRow.textContent), "Viper lists the new M4A1");
  vpRow.click();
  await wait(10);
  ok(w.state.arms.guns.length === vpGuns + 1 && w.state.money === vpMoney - Math.round(5200 * 1.4), "buying a Viper AR charges the marked-up price");
  ok(G.mapWeapon(w.state.arms.guns[w.state.arms.guns.length - 1]) === "m4a1", "bought Viper AR maps to the new catalog");

  // Unsupported old gun: no crash, message shown.
  w.sTitle.textContent = "MP5";
  w.sList.innerHTML = `<div class="row" id="gInfo"></div><div class="row" id="gCarry"></div><div class="sec">Get Rid of It</div><div class="row" id="gSell"></div>`;
  G.refresh();
  await wait(20);
  ok(!!w.document.getElementById("waNoDataRow"), "unsupported gun shows a clear no-data message instead of breaking");

  console.log(fails ? `WEAPON_ATTACHMENTS_SHOP FAILS=${fails}` : "WEAPON_ATTACHMENTS_SHOP OK");
  process.exit(fails ? 1 : 0);
})();
