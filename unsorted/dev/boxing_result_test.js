// Boxing result screen, nickname repair, movement after attack, opponent AI.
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
    if (ev("!!(window.FL_BOXING && window.CONTENT_PACKS && CONTENT_PACKS.loaded().length >= 164)")) break;
  }
  await wait(500);
  ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} try{screen.classList.remove('open');}catch(e){} true");
  ev("state.age=24; state.dead=false; state.prison=null; state.money=5000; state.art=state.art||{fame:0,fans:0,fameOn:false}; true");
  // literal nickname creation and repair of existing save
  ev("FL_BOXING.start({nickname:'${esc(loc.nickname)}', stance:'orthodox', style:'boxerpuncher', block:'highguard', fighterStyle:'counter', measure:{heightCm:178,reachCm:180,weightKg:72,muscle:55}}); true");
  ok(ev("state.boxing.nickname === 'Kid' || !state.boxing.nickname.includes('${')"), "new career rejects stored literal nickname");
  ev("state.boxing.nickname = '${esc(loc.nickname)}'; FL_BOXING.state(); true");
  ok(ev("state.boxing.nickname === 'Kid' || !state.boxing.nickname.includes('${')"), "existing save nickname is repaired");
  ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} FL_BOXING.open(); true");
  await wait(200);
  ok(ev("!sList.textContent.includes('${') && !sList.textContent.includes('undefined')"), "hub header/card shows clean nickname");
  // Fight: attack, then movement must work; opponent acts on its own
  ev("var b=FL_BOXING.state(); b.yr.fought=false; b.offer=null; var off=FL_BOXING.makeOffer(); FL_BOXING.acceptOffer(off); true");
  await wait(350);
  ev("var ui=window.__BX_UI; ui.fight.dist=30; ui.command('punch','jab'); true");
  ev("var ui=window.__BX_UI; FL_BOXING.fight.tick(ui.fight, 250); true");
  const moved = ev("(function(){var ui=window.__BX_UI; var before=ui.fight.dist; var r=FL_BOXING.fight.move(ui.fight,'right'); return r.ok && ui.fight.dist>before;})()");
  ok(moved, "movement works after attacking");
  ev("var ui=window.__BX_UI; ui.fight.dist=30; ui.fight.opponent.nextActionAt=0; var t0=ui.fight.opponent.thrown||0; FL_BOXING.fight.tick(ui.fight, 500); window.__opActed = (ui.fight.opponent.thrown||0) > t0 || ui.fight.opponent.nextActionAt > 0; true");
  ok(ev("!!window.__opActed"), "opponent moves or attacks on its own during the fight");
  // End fight -> direct result screen with Continue
  ev("var ui=window.__BX_UI; if(ui.fight.over){ ui.fight.over=false; ui.fight._resolved=false; } FL_BOXING.fight.opponentAct(ui.fight); FL_BOXING.fight.endFight(ui.fight,'opp','KO',2); FL_BOXING.fight.finishUI(); true");
  await wait(200);
  ok(ev("!!document.getElementById('bxResult') && !!document.getElementById('bxResultContinue')"), "fight end opens result screen directly with Continue button");
  const res = ev("document.getElementById('bxResult').textContent");
  ok(/Winner/.test(res) && /Method/.test(res) && /Round/.test(res) && /Purse/.test(res) && /Fame/.test(res) && /Ranking/.test(res), "result screen shows winner, method, round, purse, fame and ranking");
  ok(ev("!document.getElementById('bxResult').textContent.includes('${') && !document.getElementById('bxResult').textContent.includes('undefined')"), "result screen has no raw code or undefined");
  ev("document.getElementById('bxResultContinue').click(); true");
  await wait(250);
  ok(ev("sTitle.textContent === 'BOXING' && !window.__BX_UI"), "Continue closes result and returns to boxing hub");
  console.log(fails ? "BOXING_RESULT FAILS=" + fails : "BOXING_RESULT TODO OK");
  g.close();
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
