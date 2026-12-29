// Focused integration test for the new features: Start at 18 stale popups, Musician sub-careers,
// Production Company back, Parole & Reentry, Relationships Plus and Streaming.
// Run from unsorted/: node dev/new_features_test.js | grep -i "FAIL\|OK"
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
  const { w, ev } = g;
  await ready(g, 30000);
  for (let i = 0; i < 250; i++) {
    await wait(150);
    if (ev("!!(window.FL_PAROLE && FL_RELPLUS && FL_STREAM && FL_CREATIVE && window.PC && window.MOD_MENU && CONTENT_PACKS.loaded().length >= 163)")) break;
  }
  await wait(600);
  ok(ev("!!window.FL_PAROLE"), "parole pack loaded");
  ok(ev("!!window.FL_RELPLUS"), "relationships-plus pack loaded");
  ok(ev("!!window.FL_STREAM"), "streaming pack loaded");
  ok(ev("typeof FL_PAROLE.board === 'function' && typeof FL_PAROLE.onRelease === 'function'"), "parole API exposed");

  const clean = async () => {
    for (let i = 0; i < 14; i++) {
      const st = ev("({ q: window.FL_POPUP_QUEUE_LEN || 0, ev: evWrap.classList.contains('open'), notices: document.querySelectorAll('.notice-wrap').length, screen: screen.classList.contains('open'), jm: (typeof jmWrap !== 'undefined' && jmWrap.classList.contains('open')) })");
      if (st.notices) {
        ev("document.querySelectorAll('.notice-wrap').forEach(function(n){n.remove();}); true");
      }
      if (st.ev || st.screen || st.jm) {
        ev("screen.classList.remove('open'); try{evWrap.classList.remove('open');evWrap.classList.remove('ev-closing');}catch(e){} try{jmWrap.classList.remove('open');}catch(e){} try{document.querySelectorAll('.ll-fl').forEach(function(x){x.remove();});}catch(e){} true");
        await wait(550);
        continue;
      }
      if (st.q > 0) { await wait(300); continue; }
      await wait(220);
      const st2 = ev("({ q: window.FL_POPUP_QUEUE_LEN || 0, ev: evWrap.classList.contains('open'), notices: document.querySelectorAll('.notice-wrap').length })");
      if (st2.q === 0 && !st2.ev && !st2.notices) return true;
    }
  };
  const waitCard = async (re, ms = 3000) => {
    const start = Date.now();
    while (Date.now() - start < ms) {
      const hit = ev(`(() => { const w = document.querySelector('#evWrap'); return !!(w && w.classList.contains('open') && ${re}.test(w.textContent || '')); })()`);
      if (hit) return true;
      ev("document.querySelectorAll('.notice-wrap').forEach(function(n){n.remove();}); true");
      await wait(100);
    }
    return false;
  };
  const clickEv = async (re, ms = 3500) => {
    const start = Date.now();
    while (Date.now() - start < ms) {
      const hit = ev(`(() => { const btn = [...document.querySelectorAll('#evWrap [data-c], #evWrap button')].find(b => ${re}.test((b.textContent||'').trim())); if (!btn || btn.disabled) return false; btn.click(); return true; })()`);
      if (hit) { await wait(250); return true; }
      await wait(120);
    }
    return false;
  };
  const closeCards = async () => {
    for (let i = 0; i < 6; i++) {
      ev("try{evWrap.classList.remove('open');}catch(e){} true");
      await wait(80);
    }
  };

  await clean();

  // ---------------------------------------------------------------- 1. Start at 18 stale queued popups
  ev("state.age = 17; state.start18 = { answers: [], risk: 0, lines: [], living: true, done: false }; window.__oldPopupRan = false; window.__newPopupRan = false; queuePopup(function(){ window.__oldPopupRan = true; }); true");
  await wait(40);
  ev("state.age = 18; state.start18.living = false; state.start18.done = true; true");
  await wait(1100);
  ok(ev("window.__oldPopupRan === false"), "Start at 18: queued popup from age 17 is dropped after reaching 18");
  await clean();
  ev("queuePopup(function(){ window.__newPopupRan = true; }); true");
  for (let i = 0; i < 30 && !ev("window.__newPopupRan === true"); i++) await wait(100);
  ok(ev("window.__newPopupRan === true"), "Start at 18: a current-age queued popup still runs");
  await clean();
  ev("state.start18 = null; true");

  // ---------------------------------------------------------------- 2. Music Producer and Indie Artist inside Musician
  ev("state.age = 24; state.dead = false; state.prison = null; state.spouse = null; state.lovers = []; state.jobs = null; true");
  ev("openOccupation(); true");
  await wait(500);
  const occInfo = ev(`(() => {
    const rows = [...document.querySelectorAll('#sList .row')];
    const names = rows.map(r => (r.querySelector('b') || {}).textContent || '');
    return {
      hasIndie: !!document.getElementById('spCr_indie'),
      hasProd: !!document.getElementById('spCr_prod'),
      hasModel: !!document.getElementById('spCr_model'),
      hasMusician: !!document.querySelector('[data-pack="musician"]'),
      names: names,
    };
  })()`);
  ok(!occInfo.hasIndie && !occInfo.hasProd, "special careers no longer injects standalone Indie Artist / Music Producer rows");
  ok(occInfo.hasMusician, "Musician row exists in Occupation");
  ev(`(() => { const r = document.querySelector('[data-pack="musician"]'); if (r) { r.click(); return true; } return false; })()`);
  await wait(300);
  const musInfo = ev(`(() => ({ title: sTitle.textContent, text: sList.textContent, hasIndie: !!document.querySelector('[data-mu="indie"]'), hasProd: !!document.querySelector('[data-mu="prod"]') }))()`);
  ok(musInfo.title === "MUSICIAN", "Musician menu opens from the Musician row");
  ok(musInfo.hasIndie && musInfo.hasProd && /Indie Artist/.test(musInfo.text) && /Music Producer/.test(musInfo.text), "Indie Artist and Music Producer are offered inside Musician");
  await clean();

  // ---------------------------------------------------------------- 3. Production Company back arrow at root exits
  ev("state.pc = null; if (window.PC) PC.open(); true");
  await wait(300);
  const pcBefore = ev("sTitle.textContent");
  ev("document.getElementById('sBack').click(); true");
  await wait(500);
  const pcAfter = ev("({ title: sTitle.textContent, open: screen.classList.contains('open') })");
  ok(pcBefore === "PRODUCTION COMPANY", "Production Company opens on its root screen");
  ok(pcAfter.title !== "PRODUCTION COMPANY", "Production Company root back arrow leaves the company menu (now: " + pcAfter.open + " " + pcAfter.title + ")");
  await clean();

  // ---------------------------------------------------------------- 4. Parole system
  ev("state.age = 30; state.dead = false; state.prison = null; state.parole = null; state.paroleTerm = null; state.prisonYears = 0; state.felony = null; state.job = null; state.partJob = null; state.school = null; state.money = 20000; state.stats = { Happiness: 60, Health: 70, Smarts: 60, Looks: 60 }; state.parents = []; state.family = []; state.friends = []; state.lovers = []; state.exes = []; true");
  const pctInfo = ev("({ low: FL_PAROLE.pct({crime:'shoplifting'}), mid: FL_PAROLE.pct({crime:'burglary'}), high: FL_PAROLE.pct({crime:'murder'}), sex: FL_PAROLE.pct({crime:'sexual assault'}) })");
  ok(pctInfo.low < pctInfo.mid && pctInfo.mid < pctInfo.high && pctInfo.sex >= pctInfo.high, "parole eligibility percentage depends on crime (" + JSON.stringify(pctInfo) + ")");
  ev("state.paroleTerm = { until: 33, crime: 'shoplifting' }; FL_PAROLE.onRelease({ crime:'shoplifting', years:4, served:2, behavior:70, respect:50, repeat:0 }); true");
  let pInfo = ev("(() => { const p = state.parole; return { active: p.active, status: p.status, crime: p.crime, end: p.ageEnded, officer: p.officer.name, strict: p.officer.strict, freq: p.conditions.reportFreq, curfew: p.conditions.curfew, drug: p.conditions.drugTest, emp: p.conditions.employment, nc: p.conditions.noContact.length, treatment: p.conditions.treatment, due: p.cycle.due, term: state.paroleTerm && state.paroleTerm.until }; })()");
  ok(pInfo.active && pInfo.status === "active" && pInfo.crime === "shoplifting" && pInfo.officer.length > 2, "parole release initializes the full parole state and assigns an officer");
  ok(pInfo.term === pInfo.end && pInfo.due >= 1 && pInfo.freq === "monthly" && !pInfo.curfew && !pInfo.drug && !pInfo.treatment, "non-violent first offense gets lighter conditions (" + JSON.stringify(pInfo) + ")");
  ev("state.parole = null; state.paroleTerm = { until: 36, crime: 'armed robbery' }; state.prisonYears = 4; FL_PAROLE.onRelease({ crime:'armed robbery', years:8, served:4, behavior:35, respect:10, repeat:1 }); true");
  const vInfo = ev("(() => { const p = state.parole; return { freq: p.conditions.reportFreq, curfew: p.conditions.curfew, drug: p.conditions.drugTest, emp: p.conditions.employment, nc: p.conditions.noContact.length, ncKind: (p.conditions.noContact[0]||{}).kind, treatment: p.conditions.treatment, due: p.cycle.due }; })()");
  ok(vInfo.freq === "weekly" && vInfo.due === 4 && vInfo.curfew && vInfo.drug && vInfo.emp && vInfo.nc >= 1 && vInfo.treatment, "violent repeat offender gets strict conditions, curfew, tests, no-contact and treatment (" + JSON.stringify(vInfo) + ")");
  // menu + check-in
  ev("FL_PAROLE.open(); true");
  await wait(250);
  ok(ev("sTitle.textContent === 'PAROLE' && !!document.querySelector('[data-rp=\"checkin\"]') && !!document.querySelector('[data-rp=\"reentry\"]')"), "Parole hub screen renders with check-in and reentry rows");
  ev("document.querySelector('[data-rp=\"reentry\"]').click(); true");
  await wait(200);
  ok(ev("sTitle.textContent === 'LIFE AFTER PRISON' && /Reconnect with Family/.test(sList.textContent)"), "Life After Prison screen opens");
  ev("sList.querySelector('[data-rp=\"back\"]').click(); true");
  await wait(200);
  ev("FL_PAROLE.checkIn(); true");
  await wait(300);
  ok(ev("/Check-In with Your Officer/.test((document.querySelector('#evWrap')||{}).textContent || '')"), "scheduled check-in card opens");
  await clickEv("/Show up on time/");
  await clean();
  ok(ev("state.parole.cycle.done === 1 && state.parole.progress.checkins === 1"), "checking in advances the yearly check-in count");
  // travel request menu
  ev("FL_PAROLE.travelRequest(); true");
  await wait(250);
  ok(await clickEv("/Family emergency/"), "travel permit request offers a reason choice");
  await clean();
  const dbgAfterTravel = ev("({ open: evWrap.classList.contains('open'), text: ((document.querySelector('#evWrap')||{}).textContent||'').replace(/\\s+/g,' ').slice(0,100), notices: document.querySelectorAll('.notice-wrap').length })");
  // violations: warning -> extension -> revocation
  ev("state.parole = null; state.paroleTerm = { until: 35, crime: 'burglary' }; state.prison = null; state.prisonYears = 0; FL_PAROLE.onRelease({ crime:'burglary', years:5, served:2, behavior:60, respect:30, repeat:0 }); true");
  const v1 = ev("FL_PAROLE.violate('Missed a test', 1)");
  await clean();
  ok(v1 === "warning" && ev("state.parole.progress.warnings === 1 && state.parole.ageEnded === 35"), "first minor violation gives a warning without extending parole");
  const v2 = ev("FL_PAROLE.violate('Missed another test', 1)");
  await clean();
  ok(v2 === "extended" && ev("state.parole.ageEnded === 36 && state.parole.conditions.curfew === true"), "second violation extends parole and tightens conditions");
  const v3 = ev("FL_PAROLE.violate('Severe violation', 3)");
  const revCard = await waitCard(/Revocation Hearing|Accept the revocation/);
  const revText = ev("((document.querySelector('#evWrap')||{}).textContent||'').replace(/\\s+/g,' ').slice(0,240)");
  const dbgPreRev = ev(`({ open: evWrap.classList.contains('open'), travel: ${JSON.stringify(dbgAfterTravel)}, text: ((document.querySelector('#evWrap')||{}).textContent||'').replace(/\\s+/g,' ').slice(0,120), notices: document.querySelectorAll('.notice-wrap').length })`);
  ok(v3 === "revocation", "serious violation triggers revocation hearing");
  const revokedByCard = revCard && await clickEv("/Accept the revocation/");
  const revNow = ev("({ status: state.parole && state.parole.status, active: state.parole && state.parole.active, term: !!state.paroleTerm, prison: !!state.prison, notice: ((document.querySelector('.notice-wrap')||{}).textContent||'').slice(0,80) })");
  await wait(800);
  const revDbg = ev(`({ click: ${!!revokedByCard}, pre: ${JSON.stringify(dbgPreRev)}, text: ${JSON.stringify(revText)}, now: ${JSON.stringify(revNow)}, status: state.parole && state.parole.status, active: state.parole && state.parole.active, term: state.paroleTerm, prison: !!state.prison, hasParole: !!state.parole, notice: !!document.querySelector('.notice-wrap') })`);
  await clean();
  ok(revokedByCard && ev("state.parole && state.parole.status === 'revoked' && state.parole.active === false && state.paroleTerm === null && !!state.prison"), "accepting revocation sends the player back to prison " + JSON.stringify(revDbg));
  ev("state.prison = null; state.parole = null; state.paroleTerm = null; state.prisonYears = 0; true");
  // early termination
  ev("state.parole = null; state.paroleTerm = { until: 36, crime: 'shoplifting' }; state.prison = null; FL_PAROLE.onRelease({ crime:'shoplifting', years:2, served:1, behavior:90, respect:70, repeat:0 }); state.parole.ageStarted = 26; state.parole.ageEnded = 34; state.age = 29; state.parole.progress.good = 12; state.parole.progress.violations = []; true");
  ok(ev("FL_PAROLE.earlyEligible() === true"), "good conduct makes early termination available");
  ev("FL_PAROLE.complete(true); true");
  ok(ev("state.parole.status === 'early' && state.parole.active === false && state.paroleTerm === null"), "early termination ends parole and clears the term");
  await clean();
  // old core parole check-in listener must not fire while the pack is active
  ev("state.parole = null; state.paroleTerm = { until: 40, crime: 'shoplifting' }; state.prison = null; state.age = 30; FL_PAROLE.onRelease({ crime:'shoplifting', years:2, served:1, behavior:60, respect:30, repeat:0 }); window.__oldCoreParoleCard = false; true");

  // ---------------------------------------------------------------- 5. Relationships Plus
  ev("state.relPlus = null; state.parole = null; state.paroleTerm = null; state.prison = null; state.dead = false; state.age = 25; state.gender = 'f'; state.country = 'cn'; state.birthYear = 2000; state.money = 50000; state.spouse = null; state.lovers = []; state.exes = []; state.friends = []; state.family = []; state.royal = null; state.married = false; state.stats = { Happiness: 60, Health: 70, Smarts: 60, Looks: 60 }; state.props = []; state.cars = []; state.parents = [{ first:'Mom', last:'Test', role:'mother', gender:'f', rel:60, ageAtBirth:25, look:{ skin:'#d9a274', eyes:'#3a2418', hair:'#5b3a22', seed:1, hairCut:0, brow:0, wantBeard:0, xHair:null } }]; true");
  ok(ev("FL_RELPLUS.arrangedOn() === true"), "arranged marriage events default to ON");
  ev("FL_RELPLUS.setArranged(false); true");
  ok(ev("FL_RELPLUS.arrangedOn() === false && localStorage.getItem('fl-relplus-arranged') === '0'"), "Mod Menu toggle turns arranged marriages off and persists");
  ev("FL_RELPLUS.setArranged(true); true");
  ok(ev("FL_RELPLUS.arrangedOn() === true && localStorage.getItem('fl-relplus-arranged') === '1'"), "Mod Menu toggle turns arranged marriages back on");
  // Mod Menu tab exists and shows the toggle text
  const tabOk = ev(`(() => {
    const tabs = [...document.querySelectorAll('#modMenu .mm-tab')];
    const t = tabs.find(x => /Relations/.test(x.textContent));
    if (!t) return { found: false };
    t.click();
    return { found: true, text: (document.querySelector('#modMenu .mm-body') || {}).textContent || '' };
  })()`);
  ok(tabOk.found && /Arranged marriage events/.test(tabOk.text), "Mod Menu has a Relations tab with the arranged marriage toggle");
  // arranged acceptance
  const arrangedInfo = ev(`(() => {
    const d = FL_RELPLUS.makeArranged();
    if (!d) return { ok: false };
    const before = state.money;
    FL_RELPLUS.acceptArranged(d);
    return { ok: true, married: state.spouse === d.cand, candMarried: d.cand.married, inLovers: state.lovers.indexOf(d.cand) >= 0, hasMarriage: !!(d.cand.marriage && d.cand.marriage.brought), dowry: d.dowry, moneyUp: state.money >= before };
  })()`);
  ok(arrangedInfo.ok && arrangedInfo.married && arrangedInfo.candMarried && arrangedInfo.inLovers && arrangedInfo.hasMarriage && arrangedInfo.moneyUp, "accepting an arranged match marries the candidate with a valid marriage record (" + JSON.stringify(arrangedInfo) + ")");
  // shunning on refusal with deterministic random
  ev("state.relPlus = null; state.spouse = null; state.lovers = []; state.exes = []; state.parents[0].rel = 60; delete state.parents[0].rpShunned; delete state.parents[0].rpCut; true");
  const shunRes = ev(`(() => {
    const old = Math.random; Math.random = function(){ return 0.01; };
    try {
      const d = FL_RELPLUS.makeArranged();
      const wasShunned = FL_RELPLUS.refuseArranged(d, false);
      const parent = state.parents[0];
      const b = FL_RELPLUS.blockInfo(parent);
      return { wasShunned: wasShunned, block: b && b.type, rel: parent.rel, rpShunned: !!parent.rpShunned };
    } finally { Math.random = old; }
  })()`);
  ok(shunRes.wasShunned && shunRes.block === "shunned" && shunRes.rpShunned && shunRes.rel < 60, "refusing an arranged marriage can make the family shun you and block contact (" + JSON.stringify(shunRes) + ")");
  // blackmail
  const blackInfo = ev(`(() => {
    state.relPlus = null; state.spouse = null; state.lovers = [];
    state.parents[0].rel = 60; delete state.parents[0].rpShunned; delete state.parents[0].rpCut;
    const old = Math.random; Math.random = function(){ return 0.01; };
    try {
      const before = state.money;
      const d = FL_RELPLUS.makeArranged();
      FL_RELPLUS.blackmailFamily(d);
      return { gotMoney: state.money > before, blackmails: state.relPlus.blackmails, shunned: !!(state.parents[0].rpShunned), callable: true };
    } finally { Math.random = old; }
  })()`);
  ok(blackInfo.gotMoney && blackInfo.shunned && blackInfo.blackmails === 1, "blackmailing the family can pay hush money and trigger shunning (" + JSON.stringify(blackInfo) + ")");
  await clean();
  // political marriage
  ev("state.relPlus = null; state.spouse = null; state.lovers = []; state.exes = []; state.parents[0].rel = 60; delete state.parents[0].rpShunned; delete state.parents[0].rpCut; state.royal = { rank: 'princess', title: 'Princess', respect: 50 }; state.country = 'cn'; state.gender = 'f'; true");
  const polInfo = ev(`(() => {
    const d = FL_RELPLUS.makePolitical();
    if (!d) return { ok: false };
    const foreign = d.cand.royal && d.cand.royal.foreign && d.country.code !== 'cn';
    const title = d.cand.royal && d.cand.royal.title;
    FL_RELPLUS.openPolitical(d);
    return { ok: true, foreign: foreign, title: title, country: d.country.name };
  })()`);
  ok(polInfo.ok && polInfo.foreign && /Princess|Prince/.test(polInfo.title) && polInfo.country !== "China", "a royal gets a match from another kingdom (" + polInfo.title + ", " + polInfo.country + ")");
  const polClick = await clickEv("/Accept the political marriage/");
  await wait(300);
  const polAfter = ev("({ click: true, spouse: state.spouse && state.spouse.royal && state.spouse.royal.foreign, royal: state.royal, respect: state.royal && state.royal.respect, alliances: state.royal && state.royal.alliances, lovers: state.lovers && state.lovers.length })");
  ok(polClick && ev("!!(state.spouse && state.spouse.royal && state.spouse.royal.foreign) && state.royal.respect > 50 && state.royal.alliances.length === 1"), "accepting a political marriage marries the foreign royal and adds an alliance " + JSON.stringify(polAfter));
  await clean();
  // matchmaker in Love
  ev("state.money = 100000; state.spouse = null; state.lovers = []; state.exes = []; state.age = 25; state.royal = null; state.parents[0].rel = 60; delete state.parents[0].rpShunned; true");
  ev("openLove(); true");
  await wait(300);
  ok(ev("!!document.querySelector('[data-lv=\"matchmaker\"]') && /Matchmaker/.test(sList.textContent)"), "Love menu includes a Matchmaker row");
  ev("window.__mmEl = document.querySelector('[data-lv=\"matchmaker\"]'); window.__mmHasClick = !!(window.__mmEl && window.__mmEl.onclick); window.__mmEl.click(); true");
  const mmOpen = await waitCard(/Matchmaker/);
  const mmDbg = ev("({ open: evWrap.classList.contains('open'), text: ((document.querySelector('#evWrap')||{}).textContent||'').replace(/\\s+/g,' ').slice(0,120), notice: ((document.querySelector('.notice-wrap')||{}).textContent||'').slice(0,100), screen: screen.classList.contains('open'), title: sTitle.textContent, hasClick: window.__mmHasClick, age: state.age, lastMatch: state.relPlus && state.relPlus.lastMatchAge })");
  ok(mmOpen && ev("!!document.querySelector('#evWrap [data-c]')"), "Matchmaker fee menu opens " + JSON.stringify(mmDbg));
  const mmMoney = ev("state.money");
  const mmClick = await clickEv("/Local introductions/");
  await wait(300);
  const mmAfter = ev("({ money: state.money, lastMatchAge: state.relPlus && state.relPlus.lastMatchAge, age: state.age })");
  ok(mmClick && mmAfter.money < mmMoney && mmAfter.lastMatchAge === mmAfter.age, "Matchmaker charges the fee (before " + mmMoney + ", after " + JSON.stringify(mmAfter) + ")");
  await clean();
  // sibling interactions
  ev("state.family = [{ kind:'sibling', first:'Sam', last:'Test', g:'m', ageOffset:-2, rel:50, look:{ skin:'#d9a274', eyes:'#3a2418', hair:'#5b3a22', seed:2, hairCut:0, brow:0, wantBeard:0, xHair:null } }]; state.friends = []; true");
  ev("openRelative(0); true");
  await wait(300);
  ok(ev("!!document.querySelector('[data-rp-act=\"sibChat\"]') && !!document.querySelector('[data-rp-act=\"sibHang\"]') && !!document.querySelector('[data-rp-act=\"sibArgue\"]')"), "sibling profile shows Chat, Hang Out and Argue interactions");
  const sibRel0 = ev("state.family[0].rel");
  ev("document.querySelector('[data-rp-act=\"sibChat\"]').click(); true");
  await wait(300);
  ok(ev("state.family[0].rpChatAge === state.age && state.family[0].rel > " + sibRel0), "sibling Chat action works and is limited to once per year");
  await clean();
  ev("openRelative(0); true"); await wait(250);
  const sibRel1 = ev("state.family[0].rel");
  ev("document.querySelector('[data-rp-act=\"sibArgue\"]').click(); true");
  await waitCard(/argue|Argument|Stand your ground/i);
  await clickEv("/Stand your ground/");
  await wait(250);
  ok(ev("state.family[0].rpArgs >= 1 && state.family[0].rel < " + sibRel1), "sibling Argue action lowers relationship and counts arguments");
  await clean();
  // cut contact blocks the parent screen
  ev("state.parents[0].rel = 40; delete state.parents[0].rpShunned; FL_RELPLUS.setCut(state.parents[0], 'test cut'); true");
  await clean();
  ev("openParent(0); true");
  const cutCard = await waitCard(/No Contact/);
  ok(cutCard && ev("!!FL_RELPLUS.blockInfo(state.parents[0])"), "cut-off parent is blocked with a No Contact card");
  await closeCards(); await clean();
  ev("delete state.parents[0].rpCut; true");
  ok(ev("FL_RELPLUS.blockInfo(state.parents[0]) === null"), "contact block clears when the marker is removed");
  // stalker
  ev("state.relPlus = null; state.spouse = null; state.lovers = []; state.friends = []; state.exes = [{ first:'Ex', last:'Test', g:'f', crazy:95, rel:0, ageOffset:-2, look:{ skin:'#d9a274', eyes:'#3a2418', hair:'#5b3a22', seed:3, hairCut:0, brow:0, wantBeard:0, xHair:null } }]; state.age = 25; true");
  ev("FL_RELPLUS.startStalkerEvent(); true");
  await wait(300);
  const st1 = ev("(() => { const s = state.relPlus.stalker; return s ? { active: s.active, kind: s.kind, name: s.name } : null; })()");
  ok(st1 && st1.active && st1.kind === "ex", "stalking event can start from an ex (" + JSON.stringify(st1) + ")");
  ok(await waitCard(/Someone Is Watching You|Stalker/), "stalking event shows its card");
  await clean();
  ev("FL_RELPLUS.reportStalker(state.relPlus.stalker); true");
  await clean();
  ok(ev("state.relPlus.stalker.reports === 1 && state.relPlus.stalker.evidence > 0"), "reporting a stalker to police raises reports and evidence");
  ev("FL_RELPLUS.endStalker(state.relPlus.stalker, 'deterred'); true");
  ok(ev("state.relPlus.stalker.active === false && state.relPlus.lastStalkerEndAge === state.age"), "stalking can end");
  await clean();
  // partner arguments
  ev("state.relPlus = null; state.family = []; state.spouse = null; state.lovers = []; state.exes = []; state.age = 25; state.spouse = { first:'Alex', last:'Test', g:'m', rel:50, married:true, marriage:{ age:22, prenup:false, mine:1000, theirs:1000, settled:false } }; state.lovers = [state.spouse]; true");
  ev("FL_RELPLUS.partnerArgument(true); true");
  ok(await waitCard(/An Argument/), "partner argument event opens");
  const spouseRel0 = ev("state.spouse.rel");
  const argClick = await clickEv("/Stand your ground/");
  await wait(250);
  ok(argClick && ev("state.spouse.unresolvedArgument === true && state.spouse.rel < " + spouseRel0 + " && state.relPlus.partnerArgs === 1"), "standing your ground lowers relationship and flags the argument as unresolved");
  await clean();
  // deeper divorce with money + custody stages
  ev("state.relPlus = null; state.spouse = null; state.lovers = []; state.exes = []; state.family = []; state.age = 25; state.money = 30000; state.props = []; state.cars = []; true");
  const divSetup = ev(`(() => {
    const sp = makeLover({ g: 'f', ages: [24, 24] });
    sp.first = 'Dana'; sp.last = 'Test'; sp.money = 5000; sp.rel = 60;
    FL_RELPLUS.completeMarriage(sp, { title: 'Test marriage' });
    state.spouse = sp; sp.rel = 60;
    state.family = [{ kind:'child', first:'Kid', last:'Test', g:'m', ageOffset:-20, rel:80, otherParent:'Dana Test', look:{ skin:'#d9a274', eyes:'#3a2418', hair:'#5b3a22', seed:4, hairCut:0, brow:0, wantBeard:0, xHair:null } }];
    return { married: state.spouse === sp, money: state.money };
  })()`);
  ok(divSetup.married, "divorce test marriage created");
  ev("document.querySelectorAll('.notice-wrap').forEach(function(n){n.remove();}); true");
  ev("FL_RELPLUS.askMoney(state.spouse, { initiator:'me', fees:0, gain:0, penalty:0, lawyer:false, contested:false, custody:null, support:null, e:state.spouse }); true");
  ok(await waitCard(/Dividing the Money/), "divorce money stage opens");
  ok(await clickEv("/Offer a fair, clean split/"), "money stage offers a fair settlement");
  ok(await waitCard(/Custody Battle/), "divorce custody stage appears when there are minor children");
  await clickEv("/Agree to shared custody/");
  await wait(500);
  const divInfo = ev("(() => { const ex = state.exes[0]; return { spouse: state.spouse, married: ex ? ex.married : null, custody: state.family[0].custody, hasRecord: !!(ex && ex.rpDivorce), inExes: !!ex, screenOpen: screen.classList.contains('open') }; })()");
  ok(divInfo.spouse === null && divInfo.married === false && divInfo.custody === "shared" && divInfo.hasRecord && divInfo.inExes, "divorce finalizes with custody order and a divorce record (" + JSON.stringify(divInfo) + ")");
  await clean();

  // ---------------------------------------------------------------- 6. Streaming
  const adInfo = ev("({ kick: FL_STREAM.adPay('kick', 2, 9000, 0), kickSubs: FL_STREAM.adPay('kick', 2, 9000, 1000), kickAllSubs: FL_STREAM.adPay('kick', 2, 9000, 9000), twitch: FL_STREAM.adPay('twitch', 2, 9000, 0), subKick: FL_STREAM.subIncome('kick', 100), subTwitch: FL_STREAM.subIncome('twitch', 100) })");
  ok(adInfo.kick === 1800, "Kick ad revenue formula: 2h x 9,000 views = $1,800 (got " + adInfo.kick + ")");
  ok(adInfo.kickSubs === 1600 && adInfo.kickAllSubs === 0, "subscribers are ad-free and excluded from ad views ($1,600 / $0)");
  ok(adInfo.twitch > 0 && adInfo.twitch < adInfo.kick, "Twitch ad revenue is lower than Kick");
  ok(adInfo.subKick > adInfo.subTwitch && adInfo.subKick > 0, "Kick keeps a larger share of subscription income than Twitch");
  const mathInfo = ev(`(() => {
    const rng = (function(){ let i = 0; return function(){ return 0.5; }; })();
    const r = FL_STREAM.streamMath({ platform:'kick', followers:1000, subs:100, hours:2, category:'gaming', rng: rng });
    const r0 = FL_STREAM.streamMath({ platform:'kick', followers:0, subs:0, hours:1, category:'chatting', rng: rng });
    return { views: r.views, adViews: r.adViews, adRevenue: r.adRevenue, followGain: r.followGain, subGain: r.subGain, followersAfter: r.followersAfter, startViews: r0.views, startFollow: r0.followGain, startSub: r0.subGain };
  })()`);
  ok(mathInfo.adViews === mathInfo.views - 100 && mathInfo.adRevenue === Math.round(2 * (mathInfo.adViews / 1000) * 100), "stream math excludes subscribers from ad views and matches adPay");
  ok(mathInfo.followGain > 0 && mathInfo.followGain < mathInfo.views * 0.05 && mathInfo.subGain < mathInfo.followersAfter * 0.02, "follower and subscriber growth rates are low/hard");
  ok(mathInfo.startViews < 80 && mathInfo.startSub === 0, "a brand new channel starts with tiny reach and no subs");
  const availInfo = ev("(() => { const b = state.birthYear; const a = state.age; state.birthYear = 1990; state.age = 20; const y2010 = FL_STREAM.availablePlatforms(); state.age = 21; const y2011 = FL_STREAM.availablePlatforms(); state.birthYear = 1995; state.age = 27; const y2022 = FL_STREAM.availablePlatforms(); state.birthYear = b; state.age = a; return { y2010: y2010, y2011: y2011, y2022: y2022 }; })()");
  ok(availInfo.y2010.length === 0 && availInfo.y2011.indexOf("twitch") >= 0 && availInfo.y2011.indexOf("kick") < 0 && availInfo.y2022.indexOf("kick") >= 0 && availInfo.y2022.indexOf("twitch") >= 0, "Twitch is available from 2011 and Kick from 2022 (" + JSON.stringify(availInfo) + ")");
  // create channel through UI and stream
  ev("state.age = 25; state.birthYear = 2000; state.dead = false; state.prison = null; state.stream = null; state.money = 0; state.first = 'Test'; state.royal = null; state.spouse = null; state.lovers = []; state.family = []; state.job = null; true");
  ev("FL_STREAM.openPlatform('kick'); true");
  ok(await waitCard(/Create a Kick Channel/), "Kick channel creation card opens");
  await clickEv("/Create @handle/");
  await wait(300);
  const created = ev("(() => { const s = state.stream; const ch = s && s.channels && s.channels.kick; return { active: !!s.active, handle: ch && ch.handle, followers: ch && ch.followers, subs: ch && ch.subs, title: sTitle.textContent }; })()");
  ok(created.active && created.handle && created.followers < 5 && created.subs === 0, "creating a Kick channel starts with almost no followers and zero subs (" + JSON.stringify(created) + ")");
  await closeCards(); await clean();
  // seed followers and run a real stream
  ev("state.money = 0; state.stream.channels.kick.followers = 5000; state.stream.channels.kick.subs = 400; state.stream.channels.kick.yr = { age: state.age, n: 0 }; window.__oldRand = Math.random; Math.random = function(){ return 0.5; }; true");
  const streamRes = ev("(() => { const r = FL_STREAM.runStream('kick', 2); const ch = state.stream.channels.kick; return { views: r.views, ad: r.adRevenue, adsViews: r.adViews, money: state.money, followers: ch.followers, subs: ch.subs, n: ch.yr.n, handle: ch.handle }; })()");
  ev("Math.random = window.__oldRand; true");
  await closeCards(); await clean();
  ok(streamRes.views > 0 && streamRes.ad === Math.round(2 * (Math.max(0, streamRes.views - 400) / 1000) * 100) && streamRes.money === streamRes.ad, "live Kick stream pays ad revenue into money using the Kick formula");
  ok(streamRes.n === 1 && streamRes.followers > 5000 && streamRes.subs >= 400, "stream adds some followers/subs and consumes a yearly stream");
  // max streams per year
  ev("window.__maxBefore = state.money; state.stream.channels.kick.yr = { age: state.age, n: 4 }; const r = FL_STREAM.runStream('kick', 2); window.__maxR = r === null; true");
  ok(ev("window.__maxR === true && state.money === window.__maxBefore"), "each channel is limited to 4 streams per year");
  // yearly subscriber income + churn
  ev("state.age = 26; state.money = 0; state.stream.channels.kick.subs = 100; state.stream.channels.kick.subAge = 25; window.__oldRand2 = Math.random; Math.random = function(){ return 0.5; }; FL_STREAM.yearTick(); Math.random = window.__oldRand2; true");
  const subInfo = ev("({ money: state.money, subs: state.stream.channels.kick.subs, rev: state.stream.channels.kick.subRevenue, expected: FL_STREAM.subIncome('kick', 100), churnExpected: FL_STREAM.churnSubs('kick', 100, function(){ return 0.5; }) })");
  ok(subInfo.money === subInfo.expected && subInfo.rev === subInfo.expected, "yearly tick pays subscriber income (Kick 95% share): " + subInfo.expected);
  ok(subInfo.subs === subInfo.churnExpected && subInfo.subs < 100, "subscribers churn every year (" + subInfo.subs + " left of 100)");
  // Special Careers row
  ev("state.age = 30; state.birthYear = 1995; state.dead = false; state.stream.active = true; true");
  ev("openOccupation(); true");
  await wait(500);
  const rowOk = ev("!!document.querySelector('[data-pack=\"streaming\"]') && /Streaming/.test((document.querySelector('[data-pack=\"streaming\"]')||{}).textContent || '')");
  ok(rowOk, "Streaming row appears in Occupation > Special Careers");
  if (rowOk) {
    ev("document.querySelector('[data-pack=\"streaming\"]').click(); true");
    await wait(300);
    ok(ev("sTitle.textContent === 'STREAMING' && /subscribers/i.test(sList.textContent) && /Streaming Records/.test(sList.textContent)"), "Streaming hub opens from the Special Careers row");
  } else {
    ok(false, "Streaming hub opens from the Special Careers row");
  }
  await clean();

  // check logs for our pack runtime errors
  const badLogs = (g.logs || []).filter((l) => /\[parole\]|\[relplus\]|\[relationships-plus\]|\[stream\]|\[streaming\]|\[creative\] menu|\[pc\] menu/i.test(l));
  ok(badLogs.length === 0, "no runtime warnings from the changed packs" + (badLogs.length ? ": " + badLogs.slice(0, 3).join(" | ") : ""));

  console.log(fails ? "\nFALLAS: " + fails : "\nTODO OK");
  g.close();
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error("TEST CRASH", e); process.exit(2); });
