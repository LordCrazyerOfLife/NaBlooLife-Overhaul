// jsdom flow test for the packs marked PARTIAL in the audit.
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
    if (ev("!!(window.FL_STORES && window.FL_SPY && window.FL_GAMEDEV && window.FL_PRISON_OVERHAUL && window.FL_FAMILY_LIFE && window.FL_SOCIAL_VAC && window.FL_ENDINGS && window.FL_BANK_PLUS && window.CONTENT_PACKS && window.CONTENT_PACKS.loaded().length >= 164)")) break;
  }
  await wait(500);
  ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} try{screen.classList.remove('open');}catch(e){} true");
  ev("state.age = 25; state.dead = false; state.cash = 0; state.money = 80000; state.prison = null; state.felony = null; state.prisonYears = 0; state.stats.Health = 80; state.stats.Happiness = 70; true");

  // Stores & gas
  ev("FL_STORES.open(); true");
  ok(ev("sTitle.textContent === 'STORES & GAS' && !!document.querySelector('[data-a=\"snacks\"]')"), "Stores screen opens with all actions");
  ev("document.querySelector('[data-a=\"snacks\"]').click(); true");
  await wait(200);
  ok(ev("!document.getElementById('ev').innerHTML.includes('${') && !document.getElementById('ev').innerHTML.includes('undefined')"), "Store snack result has no raw code/undefined");
  ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} try{screen.classList.remove('open');}catch(e){} true");

  // Spy
  ev("FL_SPY.open(); true");
  ok(ev("sTitle.textContent === 'SPY CAREER' && !!document.querySelector('[data-a=\"apply\"]')"), "Spy application screen opens");
  ev("document.querySelector('[data-a=\"apply\"]').click(); true");
  await wait(250);
  ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} if(!state.spy || !state.spy.active){ state.spy = Object.assign(state.spy||{}, {active:true,path:'Field Agent',rank:0,skills:{},suspicion:10,sources:[],missions:0,double:false,caught:false,ended:''}); } FL_SPY.open(); true");
  await wait(200);
  ok(ev("!!state.spy && state.spy.active && !!document.querySelector('[data-a=\"mission\"]')"), "Spy hub opens after acceptance");
  ev("document.querySelector('[data-a=\"mission\"]').click(); true");
  await wait(150);
  ok(ev("document.querySelectorAll('[data-s]').length === 2"), "Spy mission offers two multi-step choices");
  ev("document.querySelector('[data-s=\"0\"]').click(); true");
  await wait(150);
  ok(ev("document.querySelectorAll('[data-o]').length === 3"), "Spy mission moves to step 2 of 3");
  ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} try{screen.classList.remove('open');}catch(e){} true");

  // Game Dev
  ev("FL_GAMEDEV.open(); true");
  ok(ev("sTitle.textContent === 'GAME DEV' && !!document.querySelector('[data-a=\"start\"]')"), "Game Dev start screen opens");
  ev("document.querySelector('[data-a=\"start\"]').click(); true");
  await wait(200);
  ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} try{screen.classList.remove('open');}catch(e){} state.money=80000; FL_GAMEDEV.open(); true");
  await wait(150);
  ok(ev("state.gameDev && state.gameDev.active && !!document.querySelector('[data-a=\"new\"]')"), "Game Dev studio opens");
  ev("document.querySelector('[data-a=\"new\"]').click(); true");
  await wait(100);
  ok(ev("!!document.querySelector('[data-plat=\"pc\"]') && !!document.querySelector('[data-plat=\"console\"]') && !!document.querySelector('[data-plat=\"phone\"]')"), "New game platform screen opens (Console, PC, Phone)");
  ev("document.querySelector('[data-plat=\"pc\"]').click(); true");
  await wait(100);
  ok(ev("!!document.getElementById('gdBudget') && !!document.querySelector('[data-a=\"budget-ok\"]')"), "Budget slider screen opens");
  ev("var b=document.getElementById('gdBudget'); b.value=String(Math.min(5000, Number(b.max))); b.dispatchEvent(new Event('input')); document.querySelector('[data-a=\"budget-ok\"]').click(); true");
  await wait(100);
  ok(ev("!!document.querySelector('[data-a=\"genre\"]') && !!document.querySelector('[data-a=\"launch\"]')"), "Project menu opens with genre, employees, promote and hype");
  ev("document.querySelector('[data-a=\"genre\"]').click(); true");
  await wait(100);
  ev("document.querySelector('[data-genre=\"action\"]').click(); true");
  await wait(100);
  ev("document.querySelector('[data-a=\"launch\"]').click(); true");
  await wait(250);
  ev("while (state.gameDev.project && state.gameDev.project.started && state.age < 60) { state.age += 1; FL_GAMEDEV.advanceDevelopment(state.gameDev, 1); } true");
  ok(ev("state.gameDev.games.length === 1 && state.gameDev.games[0].revenue > 0"), "Releasing a game adds revenue and game record");
  ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} try{screen.classList.remove('open');}catch(e){} true");

  // Prison Overhaul
  ev("state.prison = { name:'County Jail', years:3, served:1, behavior:60, respect:50, did:{}, inmates:null }; FL_BOXING; setTimeout(()=>{},0); true");
  ev("FL_PRISON_OVERHAUL.open(); true");
  ok(ev("sTitle.textContent === 'PRISON REPUTATION' && sList.textContent.includes('Respected') || sList.textContent.includes('Ignored')"), "Prison Overhaul screen opens with reputation");
  ev("var o=FL_PRISON_OVERHAUL.state(); state.money=5000; var r=document.querySelector('[data-a=\"craft\"]'); if(r) r.click(); true");
  await wait(100);
  ok(ev("FL_PRISON_OVERHAUL.state().weapons.length >= 1"), "Crafting a prison weapon adds it");
  ev("try{FL_PRISON_OVERHAUL.yearly();}catch(e){window.__poErr=String(e);} true");
  ok(ev("!window.__poErr"), "Prison yearly event/shakedown runs without error");
  ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} try{screen.classList.remove('open');}catch(e){} state.prison = null; true");

  // Banking Plus
  ev("state.bankOpen = true; state.bankAcct = '1234'; FL_BANK_PLUS.open(); true");
  ok(ev("sTitle.textContent === 'BANKING PLUS' && !!document.querySelector('[data-a=\"loan\"]')"), "Banking Plus opens");
  ev("window.__moneyBeforeLoan = state.money; document.querySelector('[data-a=\"loan\"]').click(); true");
  await wait(200);
  ok(ev("state.bankPlus.loans.length === 1 && state.money > window.__moneyBeforeLoan"), "Taking a loan adds money and loan record");
  ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} try{screen.classList.remove('open');}catch(e){} true");

  // Family & Life
  ev("state.spouse = state.spouse || {first:'Ana', g:'f', rel:60, married:true, job:'Engineer'}; state.family = state.family || []; FL_FAMILY_LIFE.open(); true");
  ok(ev("sTitle.textContent === 'FAMILY & LIFE' && sList.textContent.includes('Spouse income')"), "Family & Life screen opens");
  ev("window.FL_FAMILY_LIFE.yearly(); true");
  ok(ev("state.familyLife.lastSpouseIncome > 0"), "Spouse income contributes to the household");
  ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} try{screen.classList.remove('open');}catch(e){} true");

  // Social & Vacation
  ev("state.exFriends = [{id:'a|b|f',first:'Mia',last:'Stone',g:'f',rel:30,since:20,reason:'fell out'}]; FL_SOCIAL_VAC.openExFriends(); true");
  ok(ev("sTitle.textContent === 'EX FRIENDS' && sList.textContent.includes('Mia')"), "Ex Friends list opens");
  ev("FL_SOCIAL_VAC.startVacation(); true");
  ok(ev("sTitle.textContent === 'VACATION' && sList.querySelectorAll('[data-d]').length > 0"), "Vacation destination screen opens");
  ev("document.querySelector('[data-d=\"0\"]').click(); true");
  await wait(150);
  ok(ev("!!document.getElementById('flVacReturn') && !!document.querySelector('[data-a=\"monuments\"]')"), "Vacation stay menu has Return Home and activities");
  ev("document.querySelector('[data-a=\"monuments\"]').click(); true");
  await wait(200);
  ok(ev("!document.getElementById('ev').innerHTML.includes('undefined') && !document.getElementById('ev').innerHTML.includes('${')"), "Vacation activity result has no undefined/raw code");
  ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} try{screen.classList.remove('open');}catch(e){} state.vacation = null; true");

  // Life Endings
  ev("FL_ENDINGS.open(); true");
  ok(ev("sTitle.textContent === 'LIFE ENDINGS' && sList.textContent.includes('Millionaire')"), "Life Endings gallery opens");
  ok(ev("!sList.innerHTML.includes('undefined') && !sList.innerHTML.includes('NaN')"), "Life Endings has no undefined/NaN");
  ev("try{screen.classList.remove('open');}catch(e){} true");

  console.log(fails ? "ALL_PARTIAL FAILS=" + fails : "ALL_PARTIAL TODO OK");
  g.close();
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
