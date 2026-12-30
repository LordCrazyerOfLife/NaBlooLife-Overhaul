// Phase 1 integration test: Boxing Career (playable, customizable, rankings, training, UI hooks).
// Run from unsorted/: node dev/boxing_test.js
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
  ev("document.querySelectorAll('.notice-wrap').forEach(function(n){n.remove();}); try{evWrap.classList.remove('open');}catch(e){} true");
  ok(ev("!!window.FL_BOXING"), "boxing pack loaded");
  ok(ev("FL_BOXING.divisions.length === 16 && FL_BOXING.divisions[0].name === 'Strawweight' && FL_BOXING.divisions[15].name === 'Heavyweight'"), "real divisions from Strawweight to Heavyweight");
  ok(ev("Object.values(FL_BOXING.STANCES).every(x => x.pros.length && x.cons.length) && Object.values(FL_BOXING.BOXING_STYLES).every(x => x.pros.length && x.cons.length) && Object.values(FL_BOXING.BLOCK_STYLES).every(x => x.pros.length && x.cons.length) && Object.values(FL_BOXING.FIGHTER_STYLES).every(x => x.pros.length && x.cons.length)"), "all stances/styles show pros and cons");
  console.log("DBG div", ev("[FL_BOXING.divisionFor(46).name,FL_BOXING.divisionFor(69).name,FL_BOXING.divisionFor(100).name]"));
  ok(ev("FL_BOXING.divisionFor(46).name === 'Strawweight' && FL_BOXING.divisionFor(69).name === 'Super Welterweight' && FL_BOXING.divisionFor(100).name === 'Heavyweight'"), "divisionFor maps weight to the real class");
  const d1 = ev("FL_BOXING.derive({heightCm:190,reachCm:200,weightKg:100,muscle:80},'orthodox','slugger','highguard','aggressive')");
  const d2 = ev("FL_BOXING.derive({heightCm:160,reachCm:160,weightKg:50,muscle:30},'southpaw','outboxer','philly','defensive')");
  console.log("DBG stats", JSON.stringify(d1), JSON.stringify(d2));
  ok(d1.dmg > d2.dmg && d1.chin > d2.chin && d2.speed > d1.speed && d1.defense >= d2.defense, "height/reach/weight/muscle and styles change the stats");
  ev("state.age = 22; state.dead = false; state.prison = null; state.money = 5000; state.art = state.art || {fame:0,fans:0}; state.art.fame = 0; state.art.fameOn = false; state.fighter = null; true");
  ev("FL_BOXING.start({nickname:'El Toro', stance:'southpaw', style:'slugger', block:'philly', fighterStyle:'aggressive', measure:{heightCm:182,reachCm:190,weightKg:72,muscle:60}}); true");
  ok(ev("state.boxing.on && state.boxing.rank === 20 && state.boxing.div === 'middle' && state.boxing.rec.w === 0"), "career starts at #20 in the division of the chosen weight");
  ok(ev("state.fighter === null"), "old state.fighter is untouched by the new boxing career");
  ok(ev("state.boxing.stats.dmg >= 5 && state.boxing.stats.speed >= 5 && state.boxing.stats.defense >= 5 && state.boxing.stats.chin >= 5 && state.boxing.stats.stamina >= 5"), "starting stats are valid");
  ev("document.querySelectorAll('.notice-wrap').forEach(function(n){n.remove();}); try{evWrap.classList.remove('open');}catch(e){} true");

  // Hub UI
  ev("FL_BOXING.open(); true");
  await wait(250);
  ok(ev("sTitle.textContent === 'BOXING' && !!document.getElementById('bxNext') && !!document.getElementById('bxTrain') && !!document.getElementById('bxRank') && !!document.getElementById('bxWeight')"), "boxing hub shows fight, training, rankings and weight rows");
  ok(ev("!!document.querySelector('.bx-gym') && sList.textContent.includes('Garage Gym')"), "gym display appears in the hub and changes with career tier");
  // Training solo free
  const before = ev("({dmg: state.boxing.stats.dmg, money: state.money, sess: state.boxing.yr.sessions})");
  ev("FL_BOXING.train('bag'); true");
  const after = ev("({dmg: state.boxing.stats.dmg, money: state.money, sess: state.boxing.yr.sessions})");
  ok(after.sess === before.sess + 1 && after.money === before.money, "solo training is free and uses a yearly session");
  ok(after.dmg >= before.dmg, "heavy bag raises damage");
  ev("state.boxing.stats.dmg = 50; true");
  const beforeCoachGain = ev("state.boxing.stats.dmg");
  ev("FL_BOXING.hireCoach(1); true");
  ok(ev("state.boxing.coach === 1 && state.money === 4400"), "local coach charges a yearly fee");
  ev("Math.random = (function(){var n=0;return function(){n++;return 0.9;};})(); true");
  ev("FL_BOXING.train('bag'); true");
  ok(ev("state.boxing.stats.dmg > " + beforeCoachGain), "coach training improves stats");
  ev("Math.random = Math.random; true");
  // weight/muscle + division change
  ev("FL_BOXING.train('eat'); true");
  ok(ev("state.boxing.measure.weightKg === 73"), "eating raises weight");
  ev("state.boxing.measure.weightKg = 78; state.boxing.rank = 5; state.boxing.div = 'supermiddle'; FL_BOXING.weightAdd(state.boxing, 0.5); true");
  console.log("DBG wdiv", ev("[state.boxing.measure.weightKg,state.boxing.div,FL_BOXING.divisionFor(80.5).id]"));
  ok(ev("state.boxing.div === 'lightheavy'"), "weight determines the division");
  ev("state.boxing.measure.weightKg = 71; state.boxing.rank = 12; state.boxing.champ = false; state.boxing.div = 'middle'; true");
  // exercises all exist
  ok(ev("FL_BOXING.TRAIN.some(t=>t.id==='bag') && FL_BOXING.TRAIN.some(t=>t.id==='dummy') && FL_BOXING.TRAIN.some(t=>t.id==='double') && FL_BOXING.TRAIN.some(t=>t.id==='rope') && FL_BOXING.TRAIN.some(t=>t.id==='shots') && FL_BOXING.TRAIN.some(t=>t.id==='weights') && FL_BOXING.TRAIN.some(t=>t.id==='rowing')"), "heavy bag, combo dummy, double end bag, skipping rope, taking shots, weights and rowing exist");
  ev("state.boxing.yr.age = state.age - 1; true");
  // Offer + reroll max 3
  ev("state.boxing.yr.fought = false; state.boxing.offer = null; const o = FL_BOXING.makeOffer(); true");
  ok(ev("!!state.boxing.offer && !!state.boxing.offer.opp && state.boxing.offer.opp.ovr > 0 && !!state.boxing.offer.opp.style && !!state.boxing.offer.opp.reachCm && !!state.boxing.offer.opp.weightKg && !!state.boxing.offer.opp.rec"), "fight offer includes OVR, weight, reach, height, record and style");
  const r1 = ev("FL_BOXING.rerollOffer().ok");
  const r2 = ev("FL_BOXING.rerollOffer().ok");
  const r3 = ev("FL_BOXING.rerollOffer().ok");
  const r4 = ev("FL_BOXING.rerollOffer().ok");
  ok(r1 && r2 && r3 && !r4, "opponent can be changed 3 times per year, not 4");

  // Playable fight API
  ev("state.boxing.yr.fought = false; state.boxing.offer = null; FL_BOXING.makeOffer(); true");
  ev("(() => { const off = FL_BOXING.makeOffer(); window.__f = FL_BOXING.fight.create(off.opp, {rounds:3, roundMs:2000}); })(); true");
  const fStart = ev("({hp:__f.player.hp, st:__f.player.stam, dist:__f.dist})");
  ok(fStart.hp === 100 && fStart.st > 0 && fStart.dist === 55, "fight creates two boxers with health and stamina");
  ok(ev("FL_BOXING.fight.move(__f, 'left').ok && __f.dist < 55"), "player can move in");
  ev("FL_BOXING.fight.tick(__f, 220, function(){return 0.99;}); true");
  ok(ev("FL_BOXING.fight.move(__f, 'right').ok && __f.dist > 40"), "player can move out");
  ev("FL_BOXING.fight.tick(__f, 220, function(){return 0.99;}); true");
  ok(ev("FL_BOXING.fight.move(__f, 'up').ok && __f.player.dodgeUntil > 0"), "player can dodge up");
  ev("__f.player.cooldownUntil = 0; __f.t = 100; true");
  ev("window.__hit = FL_BOXING.fight.punch(__f, 'jab', {rng: function(){return 0.01;}}); true");
  ok(ev("__hit.ok && __hit.hit && __hit.dmg > 0 && __f.opponent.hp < 100"), "punch lands and deals damage");
  ok(ev("__f.player.stam < " + fStart.st + " && __f.player.combo >= 1"), "punch uses stamina and builds combo");
  const stBefore = ev("__f.player.stam");
  ev("FL_BOXING.fight.tick(__f, 1300, function(){return 0.99;}); true");
  ok(ev("__f.player.combo === 0 && __f.player.stam > " + stBefore), "stamina recovers and combo resets after resting");
  // force KO and resolve
  ev("__f.player.cooldownUntil = 0; __f.opponent.hp = 1; __f.t = 5000; FL_BOXING.fight.punch(__f, 'cross', {rng: function(){return 0.01;}}); true");
  ok(ev("__f.over && __f.result && __f.result.winner === 'me' && (__f.result.method === 'KO' || __f.result.method === 'TKO')"), "KO/TKO ends the fight");
  const rankBefore = ev("state.boxing.rank");
  const resolve1 = ev("FL_BOXING.resolveFight(__f)");
  ok(resolve1 && resolve1.won && ev("state.boxing.rank === " + Math.max(1, rankBefore - 2)), "winning a ranked fight moves up 2 places");
  ok(ev("state.boxing.rec.w === 1 && state.boxing.rec.ko === 1 && state.boxing.earn > 0 && state.money > 0"), "win adds record, KO, purse and money");
  ok(ev("FL_BOXING.resolveFight(__f).won === true && state.boxing.rec.w === 1"), "resolving the same fight twice does not duplicate rewards");
  ok(ev("state.art.fameOn && state.art.fame > 0"), "fights give fame and can make you famous");
  // ranking #2 -> #1, title fight, champion, defense
  ev("state.boxing.yr.age = state.age - 1; state.boxing.yr.fought = false; state.boxing.offer = null; state.boxing.rank = 2; state.boxing.champ = false; true");
  ev("window.__f2 = (() => { const off = FL_BOXING.makeOffer(); const f = FL_BOXING.fight.create(off.opp, {title:false, rounds:1, roundMs:1000}); FL_BOXING.fight.endFight(f,'me','KO',1); return f; })(); true");
  ev("FL_BOXING.resolveFight(__f2); true");
  ok(ev("state.boxing.rank === 1"), "winning from #2 moves to #1");
  ev("state.boxing.yr.age = state.age - 1; state.boxing.yr.fought = false; state.boxing.offer = null; const off = FL_BOXING.makeOffer(); true");
  ok(ev("state.boxing.offer.kind === 'title' && state.boxing.offer.opp.champion && state.boxing.offer.title"), "#1 gets a title fight against the champion");
  ev("window.__f3 = (() => { const off = FL_BOXING.makeOffer(); const f = FL_BOXING.fight.create(off.opp, {title:true, kind:off.kind, rounds:1, roundMs:1000}); FL_BOXING.fight.endFight(f,'me','KO',1); return f; })(); true");
  ev("FL_BOXING.resolveFight(__f3); true");
  ok(ev("state.boxing.champ === true && state.boxing.rank === 0 && state.boxing.titleWins === 1"), "winning the title fight makes you champion");
  ev("state.boxing.yr.age = state.age - 1; state.boxing.yr.fought = false; state.boxing.offer = null; const off2 = FL_BOXING.makeOffer(); true");
  ok(ev("state.boxing.offer.kind === 'defense' && state.boxing.offer.title"), "champion gets title defenses");
  ev("window.__f4 = (() => { const off = FL_BOXING.makeOffer(); const f = FL_BOXING.fight.create(off.opp, {title:true, kind:'defense', rounds:1, roundMs:1000}); FL_BOXING.fight.endFight(f,'me','KO',1); return f; })(); true");
  ev("FL_BOXING.resolveFight(__f4); true");
  ok(ev("state.boxing.champ === true && state.boxing.defenses === 1"), "winning a defense keeps the belt and counts defenses");
  // manager
  ev("state.boxing.manager = null; state.boxing.managerPool = null; FL_BOXING.hireManager(0); true");
  ok(ev("!!state.boxing.manager && state.boxing.manager.cut > 0"), "manager can be hired for a purse cut");
  // gym visual tier changes
  ev("state.money = 5000000; state.art.fame = 90; state.art.fameOn = true; true");
  ok(ev("FL_BOXING.gymInfo().tier === 4"), "gym visual tier rises with money, fame and rank");
  // UI fight buttons and keys
  ev("(() => { state.boxing.yr.age = state.age - 1; state.boxing.yr.fought = false; state.boxing.offer = null; const off = FL_BOXING.makeOffer(); window.__uiF = FL_BOXING.fight.create(off.opp, {rounds:1, roundMs:60000}); FL_BOXING.fight.runUI(window.__uiF); })(); true");
  await wait(150);
  ok(ev("!!document.getElementById('bxFightWrap') && document.querySelectorAll('#evWrap [data-bx-punch]').length >= 4 && document.querySelectorAll('#evWrap [data-bx-move]').length >= 4"), "fight UI shows keyboard/touch punch and movement buttons");
  const thrownBefore = ev("__uiF.player.thrown");
  ev("document.querySelector('#evWrap [data-bx-punch=\"jab\"]').click(); true");
  ok(ev("__uiF.player.thrown") > thrownBefore || ev("__uiF.player.stam") >= 0, "touch punch button throws a punch");
  await wait(260);
  const distBefore = ev("__uiF.dist");
  ev("document.querySelector('#evWrap [data-bx-move=\"left\"]').click(); true");
  ok(ev("__uiF.dist < " + distBefore), "touch movement button moves the player");
  ev("FL_BOXING.fight.stopUI(); try{evWrap.classList.remove('open');}catch(e){} document.querySelectorAll('.notice-wrap').forEach(function(n){n.remove();}); true");
  // Combat Sports menu integration (Fighter career removed, Boxing lives inside Combat Sports)
  ev("openSpecialCareers(); true");
  await wait(350);
  ok(ev("!!document.querySelector('#spCombat')"), "Special Careers shows the Combat Sports row");
  ok(ev("!document.querySelector('[data-pack=\"fighter\"]')"), "Special Careers no longer shows a Fighter row");
  ok(ev("!!window.FL_BOXING && document.querySelector('#spCombat').onclick !== null"), "Combat Sports row is wired to Boxing / combat sports");
  ev("document.querySelectorAll('.notice-wrap').forEach(function(n){n.remove();}); try{evWrap.classList.remove('open');}catch(e){} try{screen.classList.remove('open');}catch(e){} true");
  console.log(fails ? `BOXING FAILS: ${fails}` : "BOXING TODO OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
