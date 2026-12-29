// Boxing fixes test: back to Occupation, UFL-style ring visuals, retirement/comeback, nickname log.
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
  ev("state.age = 22; state.dead = false; state.prison = null; state.money = 5000; state.art = state.art || {fame:0,fans:0,fameOn:false}; state.art.fame = 7; state.art.fameOn = true; true");
  ev("FL_BOXING.start({nickname:'El Toro', stance:'southpaw', style:'slugger', block:'philly', fighterStyle:'aggressive', measure:{heightCm:182,reachCm:190,weightKg:72,muscle:60}}); true");
  await wait(300);
  // nickname log has actual value, not raw ${esc(loc.nickname)}
  ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); true");
  ok(ev("log.textContent.includes('El Toro') && !log.textContent.includes('${')"), "life log shows the real nickname");
  // Go back row and < return to Occupation
  ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} FL_BOXING.open(); true");
  await wait(250);
  ok(ev("!!document.getElementById('bxBack') && document.getElementById('bxBack').textContent.includes('Occupation')"), "hub has Go back to Occupation row");
  ev("document.getElementById('bxBack').click(); true");
  await wait(250);
  ok(ev("sTitle.textContent === 'OCCUPATION'"), "Go back returns to Occupation");
  ev("FL_BOXING.open(); true");
  await wait(200);
  ev("sBack.click(); true");
  await wait(200);
  ok(ev("sTitle.textContent === 'OCCUPATION'"), "< returns to Occupation");
  // Fight visuals (UFL structure + ring + controls)
  ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} var off = FL_BOXING.makeOffer(); if(!off){ FL_BOXING.state().yr.fought=false; off = FL_BOXING.makeOffer(); } FL_BOXING.acceptOffer(off); true");
  await wait(400);
  ok(ev("!!document.querySelector('.uf-ring.bx-ring-uf')"), "fight uses a boxing ring with UFL ring class");
  ok(ev("document.querySelectorAll('.uf-ring .uf-f').length === 2 && document.querySelectorAll('.uf-ring .uf-body').length === 2"), "two UFL-style fighters with bodies in the ring");
  ok(ev("document.querySelectorAll('.uf-ring .uf-g').length === 4"), "each fighter has two gloves");
  ok(ev("!!document.getElementById('bxFlash') && !!document.querySelector('.uf-hp .uf-bar u') && !!document.querySelector('.uf-hp .bx-st u')"), "flash, health bars and stamina bars exist");
  ok(ev("document.querySelectorAll('[data-bx-move]').length === 4 && document.querySelectorAll('[data-bx-punch]').length === 4"), "movement and four punch controls exist");
  const beforeLeft = ev("document.getElementById('bxMe').style.left");
  ev("document.querySelector('[data-bx-move=\"up\"]').click(); true");
  ok(ev("document.getElementById('bxMe').style.top !== ''"), "movement control repositions fighter");
  ev("document.querySelector('[data-bx-punch=\"jab\"]').click(); true");
  await wait(100);
  ok(ev("window.__BX_UI && !!window.__BX_UI.fight.log.join(' ').length"), "punch control runs fight logic");
  ev("try{FL_BOXING.fight.stopUI(); FL_BOXING.fight.reset();}catch(e){} try{evWrap.classList.remove('open');}catch(e){} true");
  // Retirement + comeback
  ev("FL_BOXING.open(); true");
  await wait(200);
  ev("var b=FL_BOXING.state(); b.rec.w=12; b.rec.l=2; b.rec.ko=8; b.earn=50000; b.rank=4; state.art.fame=33; true");
  ok(ev("!!document.getElementById('bxRetire')"), "hub has Retire row");
  ev("document.getElementById('bxRetire').click(); true");
  await wait(300);
  ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} FL_BOXING.open(); true");
  await wait(250);
  ok(ev("sTitle.textContent === 'BOXING — RETIRED' && !!document.getElementById('bxComeBack')"), "retired screen has Start a Comeback");
  ev("state.age = 34; true");
  ev("document.getElementById('bxComeBack').click(); true");
  await wait(300);
  ok(ev("state.boxing.on === true && state.boxing.retired === false && sTitle.textContent === 'BOXING'"), "Start a Comeback button returns to the boxing hub");
  ok(ev("state.boxing.on === true && state.boxing.retired === false"), "comeback turns career back on");
  ok(ev("state.boxing.rec.w === 12 && state.boxing.rec.l === 2 && state.boxing.earn === 50000 && state.art.fame === 33"), "comeback keeps record, earnings and fame");
  ok(ev("state.boxing.rank >= 12 && state.boxing.rank > 4"), "comeback starts lower in rankings");
  ok(ev("state.boxing.stats.speed < 30 && state.boxing.stats.stamina < 30"), "age lowers stats on comeback");
  ok(ev("log.textContent.includes('El Toro') && !log.textContent.includes('${')"), "retire/comeback logs show nickname without raw code");
  console.log(fails ? "BOXING_FIXES FAILS=" + fails : "BOXING_FIXES TODO OK");
  g.close();
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
