// Step 1 test: street-defense + banking-plus registered and reachable via Activities.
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
    if (ev("!!(window.FL_STREET && window.FL_BANK_PLUS && window.CONTENT_PACKS && window.CONTENT_PACKS.loaded().length >= 164)")) break;
  }
  await wait(600);
  ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} try{screen.classList.remove('open');}catch(e){} true");
  ok(ev("!!window.FL_STREET"), "street-defense pack loaded");
  ok(ev("!!window.FL_BANK_PLUS"), "banking-plus pack loaded");
  // open Activities via real route
  ev("openActivities(); true");
  await wait(300);
  ok(ev("!!document.getElementById('flStoreRow')"), "Activities has Stores row");
  ok(ev("!!document.getElementById('flFamRow')"), "Activities has Family & Life row");
  ok(ev("!!document.getElementById('flBankPlusRow')"), "Activities has Banking Plus row");
  ok(ev("!!document.getElementById('flEndRow')"), "Activities has Life Endings row");
  // click Banking Plus row
  ev("document.getElementById('flBankPlusRow').click(); true");
  await wait(300);
  ok(ev("sTitle.textContent === 'BANKING PLUS' && sList.textContent.length > 20"), "clicking Banking Plus opens its screen");
  ok(ev("!sList.innerHTML.includes('undefined') && !sList.innerHTML.includes('NaN')"), "Banking Plus screen has no undefined/NaN");
  // click back to activities and open street-defense through a real incident
  ev("openActivities(); true");
  await wait(200);
  ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} try{jCard({tag:'Street',title:'Mugging',lead:'test',choices:[['ok',()=>{}]]});}catch(e){} true");
  ok(ev("!!window.FL_STREET.incident && !!window.FL_STREET.hasGun"), "street-defense API available");
  console.log(fails ? "STEP1 FAILS=" + fails : "STEP1 TODO OK");
  g.close();
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
