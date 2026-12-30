// Tennis career smoke test (updated for Pro Athlete placement and new hub).
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };
(async () => {
  const enabled = {}; for (const id of allModIds()) enabled[id] = true;
  const g = await boot({ modsEnabled: enabled, quiet: true });
  const { ev } = g;
  for (let i = 0; i < 300; i++) {
    await wait(150);
    if (ev("!!(window.FL_SPORTS && window.CONTENT_PACKS && window.CONTENT_PACKS.loaded().length >= 165)")) break;
  }
  await wait(500);
  const clean = () => ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} true");
  ok(ev("!!window.FL_SPORTS && window.FL_SPORTS.data && window.FL_SPORTS.data.tournaments.length === 7"), "sports pack and tennis data load");
  ev("state.age=23; state.money=50000; state.job=null; state.sportsCareers={}; openOccupation(); true"); await wait(300);
  ev("sList.querySelector('[data-pack=\"athlete\"]').click(); true"); await wait(350);
  ok(ev("!!sList.querySelector('[data-n=\"tennis\"]') && /From the academy to Grand Slam glory/.test(sList.querySelector('[data-n=\"tennis\"]').textContent)"), "Tennis Career row in Pro Athlete");
  ev("sList.querySelector('[data-n=\"tennis\"]').click(); true"); await wait(200);
  ok(ev("sTitle.textContent === 'TENNIS CAREER' && !!document.querySelector('[data-a=\"begin\"]')"), "Tennis opens career without info dump");
  ev("document.querySelector('[data-a=\"begin\"]').click(); true"); await wait(250);
  ok(ev("FL_SPORTS.state().active && FL_SPORTS.state().stage === 'Amateur' && sTitle.textContent === 'TENNIS CAREER'"), "Start at 23 begins as Amateur");
  ok(ev("['train','rtrain','compete','skills','pbs','records','interview','agent','retire'].every(a=>!!document.querySelector('[data-a=\"'+a+'\"]'))"), "Hub has all career sections");
  ev("sList.querySelector('[data-a=\"train\"]').click(); true"); await wait(150);
  ev("sList.querySelector('[data-t=\"serve\"]').click(); true"); await wait(180);
  ok(ev("FL_SPORTS.state().sessions === 1 && FL_SPORTS.state().stats.serve > 40"), "Training session updates skill");
  ev("sBack.onclick(); true"); await wait(120);
  ev("sList.querySelector('[data-a=\"compete\"]').click(); true"); await wait(150);
  ev("document.querySelector('[data-tr=\"ao\"]').click(); true"); await wait(250);
  ok(ev("FL_SPORTS.state().history.length === 1 && !!FL_SPORTS.state().pbs.ao"), "Tournament saves result and personal best");
  ev("document.querySelector('.ev-btn[data-c=\"0\"]').click(); true"); await wait(300);
  if (ev("!!document.querySelector('.ev-btn[data-c=\"0\"]')")) { ev("document.querySelector('.ev-btn[data-c=\"0\"]').click(); true"); await wait(250); }
  ev("sList.querySelector('[data-a=\"retire\"]').click(); true"); await wait(180);
  ev("document.querySelector('.notice-wrap').click(); true"); await wait(300);
  ok(ev("sTitle.textContent === 'TENNIS — RETIRED'"), "Retire opens retired screen");
  ev("document.querySelector('[data-a=\"comeback\"]').click(); true"); await wait(250);
  ok(ev("FL_SPORTS.state().active && sTitle.textContent === 'TENNIS CAREER'"), "Comeback returns to active hub");
  ev("sBack.onclick(); true"); await wait(350);
  ok(ev("sTitle.textContent === 'PRO ATHLETE'"), "Back from Tennis goes to Pro Athlete");
  clean();
  console.log(fails ? "SPORTS_TENNIS FAILS=" + fails : "SPORTS_TENNIS TODO OK");
  g.close(); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
