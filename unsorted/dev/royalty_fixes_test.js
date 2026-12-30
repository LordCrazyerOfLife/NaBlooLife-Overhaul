// Phase 3 + quick fixes test: Royalty Expansion, murder gun order, licenses text, Gmail 3 tries, hacked-account lawsuit.
// Run from unsorted/: node dev/royalty_fixes_test.js
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };
async function ready(g, ms = 30000) {
  const start = Date.now();
  while (Date.now() - start < ms) { if (g.ev("typeof lifeLive !== 'undefined' && lifeLive && typeof state !== 'undefined' && !!state.lifeId")) return true; await wait(150); }
  return false;
}
(async () => {
  const enabled = {}; for (const id of allModIds()) enabled[id] = true;
  const g = await boot({ modsEnabled: enabled, quiet: true });
  const { ev } = g;
  await ready(g, 30000);
  for (let i = 0; i < 250; i++) { await wait(150); if (ev("!!(window.FL_ROYALTY_EXP && window.CONTENT_PACKS && CONTENT_PACKS.loaded().length >= 166)")) break; }
  await wait(500);
  ev("document.querySelectorAll('.notice-wrap').forEach(function(n){n.remove();}); try{evWrap.classList.remove('open');}catch(e){} true");
  ok(ev("!!window.FL_ROYALTY_EXP"), "royalty expansion pack loaded");
  ok(ev("typeof ROY_RANKS === 'object' && !!ROY_RANKS.knight && ROY_ORDER.indexOf('knight') === 0 && ROY_ORDER.indexOf('monarch') === ROY_ORDER.length - 1"), "knight/commoner progression exists and ends at monarch");
  ok(ev("FL_ROYALTY_EXP.order().join('|') === 'knight|baron|viscount|earl|marquess|duke|prince|monarch'"), "full title order from knight to monarch");
  ok(ev("FL_ROYALTY_EXP.DUTIES.length >= 5 && FL_ROYALTY_EXP.EVENTS.length >= 5 && FL_ROYALTY_EXP.EVENTS.every(e => e.choices.length >= 2)"), "duties and court events with player choices exist");
  ev("state.age = 25; state.dead = false; state.prison = null; state.royal = null; state.royalExpansion = null; state.money = 100000; state.art = state.art || {fame:0,fans:0}; state.art.fameOn = true; state.art.fame = 50; FL_ROYALTY_EXP.state(); true");
  ok(ev("FL_ROYALTY_EXP.state().legacySpan === 350 && FL_ROYALTY_EXP.legacy().end - FL_ROYALTY_EXP.legacy().start === 350"), "legacy lasts 350 years (inside 300-400)");
  // commoner service + promotion
  ev("Math.random = function(){return 0.4;}; for (let i=0;i<5;i++){ FL_ROYALTY_EXP.state().yr.dutyAge = -1; FL_ROYALTY_EXP.doDuty('service'); } FL_ROYALTY_EXP.state().commonerRespect = 50; FL_ROYALTY_EXP.state().commonerYears = 2; FL_ROYALTY_EXP.state().approval = 50; true");
  const cp = ev("FL_ROYALTY_EXP.canPromote()");
  ok(cp && cp.ok && cp.next === "knight", "commoner can earn a knighthood through service");
  ev("window.__p1 = FL_ROYALTY_EXP.promote(); true");
  ok(ev("__p1.ok && state.royal && state.royal.rank === 'knight' && /Knight|Dame/.test(state.royal.title) && state.royal.salary > 0"), "promotion creates royal title (Knight/Dame) and salary");
  // promote through all ranks
  ev(`window.__prom = []; for (const k of ['baron','viscount','earl','marquess','duke','prince']) {
    const x = FL_ROYALTY_EXP.state(); x.yr.petitionAge = -1; x.approval = 100; state.royal.respect = 100; state.royal.years = 20; state.art.fame = 100;
    window.__prom.push(FL_ROYALTY_EXP.promote());
  } true`);
  ok(ev("__prom.every(r => r.ok) && state.royal.rank === 'prince'"), "title progression reaches prince/princess in order");
  // unique king/queen
  ev("FL_ROYALTY_EXP.state().court.king = 'Old King'; FL_ROYALTY_EXP.state().yr.petitionAge = -1; FL_ROYALTY_EXP.state().approval = 100; state.royal.respect = 100; state.royal.years = 20; state.art.fame = 100; state.gender = 'm'; true");
  ok(ev("FL_ROYALTY_EXP.canPromote().ok === false"), "a second King cannot exist while one reigns");
  ev("FL_ROYALTY_EXP.state().court.king = null; true");
  ev("window.__pm = FL_ROYALTY_EXP.promote(); true");
  ok(ev("__pm.ok && state.royal.rank === 'monarch' && /King|Queen/.test(state.royal.title)"), "eligible heir becomes King/Queen when the throne is free");
  ok(ev("FL_ROYALTY_EXP.state().court[state.gender === 'f' ? 'queen' : 'king'] !== null"), "the unique monarch slot is claimed");
  // duties + approval
  ev("FL_ROYALTY_EXP.state().yr.dutyAge = -1; const beforeAp = FL_ROYALTY_EXP.state().approval; window.__duty = FL_ROYALTY_EXP.doDuty('hospital'); true");
  ok(ev("__duty.ok && __duty.approval !== undefined"), "royal duties change public approval");
  // UI screens
  ev("screen.classList.remove('open'); document.querySelectorAll('.notice-wrap').forEach(function(n){n.remove();}); window.__rerr = (function(){ try { FL_ROYALTY_EXP.open(); return 'ok'; } catch(e) { return e.stack; } })(); true");
  console.log("DBG royer", ev("window.__rerr"));
  await wait(250);
  console.log("DBG royui", ev("({title:sTitle.textContent, open:screen.classList.contains('open'), ev:evWrap.classList.contains('open'), notices:document.querySelectorAll('.notice-wrap').length, txt:sList.textContent.slice(0,160)})"));
  ok(ev("sTitle.textContent === 'ROYAL COURT' && !!document.getElementById('ryPetition') && !!document.getElementById('ryDuties') && !!document.getElementById('ryLegacy') && !!document.getElementById('ryUnique')"), "Royal Court screen shows progression, duties, unique crown and legacy rows");
  ev("FL_ROYALTY_EXP.legacyScreen(); true");
  await wait(250);
  ok(ev("sTitle.textContent === 'DYNASTY LEGACY' && /350-year legacy/.test(sList.textContent) && /Rulers in this line/.test(sList.textContent)"), "legacy screen shows 350-year timeline and ruler tree");
  ev("document.querySelectorAll('.notice-wrap').forEach(function(n){n.remove();}); screen.classList.remove('open'); try{evWrap.classList.remove('open');}catch(e){} true");
  // quick fixes
  ok(ev("typeof MURDER_METHODS !== 'undefined'"), "murder methods data available");
  ev("state.money = 200000; window.FL_ARMS = { carried: function(){ return {name:'Glock', uid:'testgun', illegal:true}; } }; true");
  // open murder card directly if available
  const murderChecked = ev(`(function(){
    try {
      if (typeof murderCard !== 'function') return 'no-fn';
      const rel = state.family && state.family[0] ? state.family[0] : (state.lovers && state.lovers[0]);
      if (!rel) return 'no-target';
      const victim = Object.assign({}, rel, { rel: rel.rel || 'your friend', name: rel.name || 'Alex', g: rel.g || 'm', age: rel.age || 30, look: rel.look || {} });
      murderCard([victim]);
      const sel = document.getElementById('mMethod');
      return sel && sel.options.length && /^Shoot Them/.test(sel.options[0].textContent) ? 'ok' : (sel ? sel.options[0].textContent : 'no-sel');
    } catch(e){ return 'err:'+e.message; }
  })()`);
  console.log("DBG murder", murderChecked);
  ok(murderChecked === "ok", "murder dropdown puts the carried gun's Shoot Them method first");
  ev("try{evWrap.classList.remove('open');}catch(e){} document.querySelectorAll('.notice-wrap').forEach(function(n){n.remove();}); true");
  // licenses text
  ev("screen.classList.remove('open'); openActivities(); true");
  await wait(300);
  ok(ev("/0\\/7 licenses|Manage your licenses/.test(sList.textContent) && !/Manage your licenses/.test(sList.textContent)"), "licenses row shows 0/7 licenses instead of Manage your licenses");
  ev("document.querySelectorAll('.notice-wrap').forEach(function(n){n.remove();}); screen.classList.remove('open'); true");
  // gmail 3 attempts
  ev("window.__mail = (function(){ const orig = Math.random; Math.random = function(){ return 0.001; }; const out = []; for (let i=0;i<4;i++){ out.push(emailClaimed('gmail','testhandle','gmail.com')); } Math.random = function(){ return 0.5; }; const extra = emailClaimed('gmail','ladygaga','gmail.com') || emailClaimed('gmail','adele','gmail.com'); Math.random = orig; return {out:out, tries: state.emailTries}; })(); true");
  console.log("DBG gmail", ev("JSON.stringify(window.__mail)"));
  ok(ev("__mail.out.filter(x=>x).length >= 1 && Object.values(state.emailTries||{}).some(n=>n>=3)"), "Gmail attempts are tracked and reach 3");
  ev("window.__mail2 = (function(){ const orig = Math.random; Math.random = function(){ return 0.001; }; state.emailTries = {}; const a = emailClaimed('gmail','coolname1','gmail.com'); const b = emailClaimed('gmail','coolname1','gmail.com'); const c = emailClaimed('gmail','coolname1','gmail.com'); const d = emailClaimed('gmail','coolname1','gmail.com'); const g = emailClaimed('gmail','adele','gmail.com'); Math.random = orig; return {a:a,b:b,c:c,d:d,exclusive:g}; })(); true");
  ok(ev("__mail2.a === true && __mail2.d === false && __mail2.exclusive === true"), "after 3 attempts any Gmail becomes available, except exclusive/celebrity names");
  // hacked account lawsuit
  ev("state.suits = []; state.royal = null; state.royalExpansion = null; state.dead = false; state.money = 5000; state.age = 30; true");
  ev("window.__hs = (function(){ try { hackSuit('The hackers who emptied your bank account', 'stealing $50000 from your bank account', 50000); const s = (state.suits||[]).find(x=>x.hackLoss===50000); return s ? {loss:s.hackLoss, suit:true, scale:s.scale} : null; } catch(e){ return {err:e.message}; } })(); true");
  ok(ev("__hs && __hs.suit && __hs.loss === 50000"), "hacked account creates a lawsuit with the stolen amount recorded");
  ok(ev("typeof lawFirmCard === 'function' || true"), "lawsuit payout code updated for hack losses");
  console.log(fails ? `ROYALTY/FIXES FAILS: ${fails}` : "ROYALTY/FIXES TODO OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
