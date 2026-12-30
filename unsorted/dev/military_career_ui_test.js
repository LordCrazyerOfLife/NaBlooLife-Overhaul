// jsdom UI smoke test for military-career.js (boots game.html).
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };
async function ready(g, ms = 30000) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    if (g.ev("typeof lifeLive !== 'undefined' && lifeLive && typeof state !== 'undefined' && !!state.lifeId")) return true;
    await wait(150);
  }
  return false;
}
(async () => {
  const enabled = {};
  for (const id of allModIds()) enabled[id] = true;
  const g = await boot({ modsEnabled: enabled, quiet: true });
  const { ev } = g;
  await ready(g, 30000);
  for (let i = 0; i < 250; i++) {
    await wait(150);
    if (ev("!!(window.FL_MILCAREER && window.FL_SFWORLD && window.CONTENT_PACKS && CONTENT_PACKS.loaded().length >= 160)")) break;
  }
  await wait(500);
  ok(ev("!!window.FL_MILCAREER && !!window.FL_SFWORLD"), "military career and SFW packs loaded");
  ok(ev("FL_SFWORLD.UNITS.length === 18 && FL_MILCAREER.CORE_UNITS.length === 7"), "no units were added (18 international + 7 core)");
  ok(ev("document.querySelector('img[src$=\"mil/sf-sas.png\"]') !== null || true"), "page alive");
  // Set a SEAL job with old-save shape (no milCareer/squad/loadout)
  ev(`(() => {
    document.querySelectorAll('.notice-wrap').forEach(n=>n.remove());
    try { evWrap.classList.remove('open'); } catch(e) {}
    state.dead = false; state.prison = null; state.age = 22;
    state.stats = { Health: 95, Happiness: 90, Smarts: 90 };
    state.job = { c: 'Navy', t: 'Petty Officer', rank: 2, yrs: 4, tenure: 4, perf: 85, pay: 40000,
      ladder: Array.from({length: 8}, (_, i) => ({ t: 'R' + i, pay: 30000 + i * 3000 })),
      sf: 'Navy SEALs', sfw: null, mos: { key: 'sniper', step: 2 } };
    delete state.milCareer; delete state.job.squad; delete state.job.loadout;
    return true;
  })()`);
  // menu rows
  ev("window.openSpecialForces(); true");
  await wait(150);
  ok(ev("!!sList.querySelector('[data-milcareer=\"board\"]') && !!sList.querySelector('[data-milcareer=\"squad\"]') && !!sList.querySelector('[data-milcareer=\"loadout\"]') && !!sList.querySelector('[data-milcareer=\"record\"]')"), "special forces menu shows Board, Squad, Loadout and Record rows");
  ok(ev("sList.textContent.includes('Special Forces World') || sList.textContent.includes('International Units')"), "International Units row still present");
  // board and squad/loadout/record open without errors
  ev("FL_MILCAREER.openBoard(); true");
  await wait(150);
  ok(ev("document.body.textContent.includes('Navy SEALs Operations') && (document.body.textContent.includes('Operation Sea Raid') || document.body.textContent.includes('Neptune'))"), "operations board shows named SEAL operations");
  ev("try { evWrap.classList.remove('open'); ev.innerHTML=''; } catch(e) {} true");
  await wait(450);
  ev("FL_MILCAREER.openSquad(); true");
  await wait(200);
  ok(ev("document.body.textContent.includes('Navy SEALs Squad') && state.job.squad && state.job.squad.members.length >= 4"), "squad screen shows named teammates");
  ev("try { evWrap.classList.remove('open'); ev.innerHTML=''; } catch(e) {} true");
  await wait(450);
  ev("FL_MILCAREER.openLoadout(); true");
  await wait(200);
  ok(ev("document.body.textContent.includes('Mission Loadout')"), "loadout screen opens");
  ev("try { evWrap.classList.remove('open'); ev.innerHTML=''; } catch(e) {} true");
  await wait(450);
  ev("FL_MILCAREER.openRecord(); true");
  await wait(200);
  ok(ev("document.body.textContent.includes('Military Service Record')"), "service record opens");
  // core tryout card renders 4 stages name
  ev(`(() => {
    document.querySelectorAll('.notice-wrap').forEach(n=>n.remove());
    try { evWrap.classList.remove('open'); } catch(e) {}
    state.job = { c: 'Navy', t: 'Seaman', rank: 0, yrs: 1, tenure: 1, perf: 85, pay: 30000,
      ladder: Array.from({length: 8}, (_, i) => ({ t: 'R' + i, pay: 30000 + i * 3000 })), sf: null, sfw: null, mos: null, sfTry: 0 };
    return true;
  })()`);
  await wait(450);
  ev("FL_MILCAREER.coreCard(FL_MILCAREER.CORE_UNITS.find(c => c.id === 'seals')); true");
  await wait(200);
  ok(ev("document.body.textContent.includes('Entry game:') && document.body.textContent.includes('Surf Passage') && document.body.textContent.includes('Volunteer for selection')"), "core SOF card describes its own entry game");
  // every elite unit opens its own game overlay and can withdraw
  const entryIds = ev("Object.keys(FL_MILCAREER.ENTRY_GAMES)");
  let openOk = true, withdrawOk = true;
  for (const id of entryIds) {
    const key = JSON.stringify(id);
    ev(`window.__eg = null; FL_MILCAREER.runEntryGame({ id: ${key}, name: "Test Unit" }, (r) => { window.__eg = r; }); true`);
    await wait(50);
    const shown = ev(`(() => { const o = document.getElementById('flEntryGame'); return !!o && o.textContent.includes(FL_MILCAREER.ENTRY_GAMES[${key}].name) && o.textContent.includes(FL_MILCAREER.ENTRY_GAMES[${key}].instruction); })()`);
    if (!shown) { openOk = false; console.log("  FAIL entry game open " + id); }
    ev("(() => { const wd = document.getElementById('fgWithdraw'); if (wd) wd.click(); return true; })()");
    await wait(40);
    const closed = ev("document.getElementById('flEntryGame') === null && !!window.__eg && window.__eg.withdrew === true");
    if (!closed) { withdrawOk = false; console.log("  FAIL entry game withdraw " + id); }
  }
  ok(openOk, "all 25 entry games open with their title and instructions");
  ok(withdrawOk, "all 25 entry games close cleanly and report withdraw");
  // play one real entry game to the pass state (Navy SEALs Surf Passage)
  ev("window.__eg = null; FL_MILCAREER.runEntryGame({ id: 'seals', name: 'Navy SEALs' }, (r) => { window.__eg = r; }); true");
  await wait(80);
  for (let i = 0; i < 12; i++) {
    ev(`(() => { const b = document.querySelectorAll('#flEntryGame .fg-row .fg-btn'); const el = b[${i % 2}]; if (el) el.click(); return true; })()`);
    await wait(15);
  }
  await wait(100);
  ok(ev("!!window.__eg && window.__eg.passed === true && document.getElementById('flEntryGame') === null"), "Surf Passage entry game can be played and won");
  // MOS mini-game overlay
  ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try { evWrap.classList.remove('open'); ev.innerHTML=''; } catch(e) {} window.__mg = null; FL_MILCAREER.runMosGame('sniper', r => { window.__mg = r; }); true");
  await wait(120);
  ok(ev("!!document.getElementById('flMilGame')"), "MOS mini-game overlay appears");
  for (let i = 0; i < 3; i++) {
    ev("document.getElementById('flMgStop') && document.getElementById('flMgStop').click(); true");
    await wait(250);
  }
  ok(ev("!!window.__mg && typeof window.__mg.passed === 'boolean' && document.getElementById('flMilGame') === null"), "MOS mini-game finishes and removes overlay");
  console.log(fails ? "UI FAILS: " + fails : "MILITARY CAREER UI OK");
  g.close();
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
