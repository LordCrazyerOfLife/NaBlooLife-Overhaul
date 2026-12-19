// Regression test for the second deep audit:
// 1. New Life in place (startLifeHere) must build a complete state, not fall back or crash.
// 2. Expansion Packs menu row must open the existing expansion screen.
// 3. Old/partial saves must load without crashing; missing core fields are repaired.
// 4. The localStorage backup must keep Set values (state.featSeen) usable after restore.
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => {
  if (!c) fails++;
  console.log((c ? "  ok   " : "  FAIL ") + m);
};
const packsOff = () => {
  const e = {};
  for (const id of allModIds()) e[id] = false;
  return e;
};
async function ready(g, ms = 14000) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    if (g.ev("typeof lifeLive !== 'undefined' && lifeLive && typeof state !== 'undefined' && !!state.lifeId")) return;
    await wait(120);
  }
}
const pick = {
  g: "f", first: "Nova", last: "Tester",
  look: { skin: "#e0b090", eyes: "#222222", hair: "#aa5533", seed: 77, hairCut: 1, brow: 1, wantBeard: 0, xHair: null },
  genes: [], genesNone: true, country: "us", city: "Boston", talent: null, birthYear: 2000, lookMods: ["modHair"],
};

(async () => {
  // ---------------------------------------------------------------- in-place new life
  const g = await boot({ modsEnabled: packsOff(), quiet: true });
  await ready(g);
  await wait(400);
  g.ev("document.querySelector('.ll-fl')?.remove(); true");
  const started = g.ev(`startLifeHere(${JSON.stringify(pick)})`);
  ok(started === true, "startLifeHere builds a plain new life in place");
  const shape = JSON.parse(g.ev(`JSON.stringify({
    first: state.first, last: SURNAME, age: state.age,
    acc: !!state.acc, mod: !!state.mod, art: !!state.art, social: !!state.social,
    cars: Array.isArray(state.cars), listings: Array.isArray(state.listings) && state.listings.length > 0,
    shops: !!state.shops, dealers: Array.isArray(state.carDealers),
    featSeen: state.featSeen instanceof Set, bday: !!state.bday, jobBoard: Array.isArray(state.jobBoard),
    lookMod: !!mods.modHair
  })`));
  ok(shape.first === "Nova" && shape.last === "Tester" && shape.age === 0, "new life has the picked name and starts at age 0");
  ok(shape.acc && shape.mod && shape.art && shape.social, "new life has avatar, wardrobe, art and social defaults");
  ok(shape.cars && shape.listings && shape.shops && shape.dealers, "new life has cars, housing listings, shops and dealers");
  ok(shape.featSeen && shape.bday && shape.jobBoard, "new life has event history, birthday and job board");
  ok(shape.lookMod === true, "look mods chosen in the picker are enabled for the new life");
  g.ev("screen.classList.remove('open'); true");
  g.ev("ageBtn.click(); true");
  await wait(350);
  ok(g.ev("state.age") === 1, "Age Up works after starting a new life in place");
  let uiErr = "";
  try {
    g.ev("openMainMenu(); openAssets(); openActivities(); renderStats(); renderAvatar(); true");
  } catch (e) { uiErr = e.message; }
  ok(!uiErr, "main menu, assets, activities and avatar render after the new life" + (uiErr ? ": " + uiErr : ""));

  // ---------------------------------------------------------------- expansion row
  g.ev("openMainMenu(); true");
  await wait(80);
  g.ev("document.querySelector('[data-mm=expansion]').click(); true");
  await wait(80);
  ok(g.ev("sTitle.textContent") === "EXPANSION PACKS", "Expansion Packs row opens the expansion screen");
  const before = g.ev("!!mods.extFamily");
  g.ev("sList.querySelector('[data-mod]').click(); true");
  ok(g.ev("!!mods.extFamily") === !before, "expansion row toggles the Extended Family pack");
  ok(JSON.parse(g.ev("localStorage.getItem('bitlifepp-mods') || '{}'")).extFamily === !before, "expansion toggle is saved to storage");

  // ---------------------------------------------------------------- old / partial save repair
  const oldState = {
    lifeId: "oldid", age: 30, first: "Old", last: "Timer", gender: "m", birthGender: "m",
    money: 5000, birthYear: 1980, country: "us", city: "New York",
    look: { skin: "#d9a274", eyes: "#3a2418", hair: "#5b3a22", seed: 1, hairCut: 0, brow: 0, beard: 0 },
    stats: { Happiness: 60, Health: 80, Smarts: 50, Looks: 50 },
  };
  const rec = {
    id: "oldid", state: oldState, log: "<div class='year'><h3>Age: 30 years</h3></div>",
    mods: {}, modsV: 4, ach: [], surname: "Timer",
    summary: { id: "oldid", first: "Old", last: "Timer", g: "m", age: 30, country: "us", born: 1980, money: 5000, dead: false, savedAt: Date.now() },
  };
  await g.ev(`new Promise((res, rej) => FL_SAVES.dbDo("readwrite", (s) => s.put(${JSON.stringify(rec)})).then(res, rej))`);
  let restoreErr = "";
  try { await g.ev(`restoreLife("oldid")`); } catch (e) { restoreErr = e.message; }
  ok(!restoreErr, "a partial old save restores without throwing" + (restoreErr ? ": " + restoreErr : ""));
  const repaired = JSON.parse(g.ev(`JSON.stringify({
    parents: Array.isArray(state.parents), family: Array.isArray(state.family),
    acc: !!state.acc, mod: !!state.mod, art: !!state.art, social: !!state.social,
    listings: Array.isArray(state.listings), featSeen: state.featSeen instanceof Set,
    statsOk: ["Happiness","Health","Smarts","Looks"].every((k) => Number.isFinite(state.stats[k]))
  })`));
  ok(repaired.parents && repaired.family && repaired.acc && repaired.mod && repaired.art && repaired.social, "missing core objects and arrays are repaired on load");
  ok(repaired.listings && repaired.featSeen && repaired.statsOk, "missing listings, event history and stats are repaired on load");
  let oldUiErr = "";
  try { g.ev("openMainMenu(); openAssets(); openActivities(); renderStats(); renderAvatar(); true"); } catch (e) { oldUiErr = e.message; }
  ok(!oldUiErr, "repaired old save opens main menu, assets, activities and avatar" + (oldUiErr ? ": " + oldUiErr : ""));
  g.close();

  // ---------------------------------------------------------------- backup keeps Set values
  const g2 = await boot({ modsEnabled: packsOff(), quiet: true });
  await ready(g2);
  await wait(400);
  g2.ev("document.querySelector('.ll-fl')?.remove(); state.featSeen = new Set(['Vaccination','Featured']); true");
  const saved = await g2.ev("FL_SAVES.save()");
  ok(saved === true, "save with a Set in state succeeds");
  await g2.ev(`new Promise((res) => FL_SAVES.dbDo("readwrite", (s) => s.delete(state.lifeId)).then(res, res))`);
  g2.close();
  const g3 = await boot({ modsEnabled: packsOff(), quiet: true, storage: g2.mem, idb: g2.idb, pick: null });
  await ready(g3);
  for (let i = 0; i < 40 && !g3.ev("!!(window.state && state.lifeId && state.featSeen)"); i++) await wait(120);
  const setOk = g3.ev("state.featSeen instanceof Set && state.featSeen.has('Vaccination') && state.featSeen.has('Featured')");
  ok(setOk === true, "localStorage backup restores featSeen as a working Set with its values");
  let hasErr = "";
  try { g3.ev("state.featSeen.has('Vaccination'); state.featSeen.add('New'); true"); } catch (e) { hasErr = e.message; }
  ok(!hasErr, "restored featSeen supports has() and add()");
  g3.close();

  console.log(fails ? `\n${fails} FAILED` : "\nALL OK");
  process.exit(fails ? 1 : 0);
})();
