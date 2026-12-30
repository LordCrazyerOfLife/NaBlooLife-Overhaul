// Family & Life options inside Relationships screens.
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };
(async () => {
  const enabled = {}; for (const id of allModIds()) enabled[id] = true;
  const g = await boot({ modsEnabled: enabled, quiet: true });
  const { ev } = g;
  for (let i = 0; i < 300; i++) {
    await wait(150);
    if (ev("!!(window.FL_FAMILY_LIFE && window.CONTENT_PACKS && window.CONTENT_PACKS.loaded().length >= 164)")) break;
  }
  await wait(900); // boot() installs the wrappers after openActivities exists
  const clear = () => ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} try{screen.classList.remove('open');}catch(e){} true");
  clear();

  // 1) Married spouse: money agreement + income + divorce inside her Relationships screen.
  ev(`(() => {
    state.age = 30; state.dead = false; state.prison = null; state.money = 80000;
    const look = randomLook("f", 0);
    const sp = { first: "Ana", last: "Diaz", g: "f", rel: 70, married: true, main: true, job: "Engineer", ageOffset: 0, look };
    state.lovers = [sp]; state.spouse = sp; state.married = true; state.family = []; state.exSpouse = null; state.divorced = false;
    state.familyLife = { agreement: "shared", lastSpouseIncome: 0, lastSpouseJob: "", funeralsSeen: [], kidsCollege: {}, relocation: null };
    openRelationships(); return true;
  })()`);
  await wait(150);
  ok(ev("!!document.querySelector('[data-lover=\"0\"]')"), "Relationships lists the spouse");
  ev("document.querySelector('[data-lover=\"0\"]').click(); true");
  await wait(200);
  const spouseTxt = ev("sList.textContent");
  ok(ev("sTitle.textContent === 'WIFE'"), "Spouse screen opens (WIFE)");
  ok(spouseTxt.includes("Family & Life") && spouseTxt.includes("Contribution") && spouseTxt.includes("Agreement"), "Spouse screen shows spouse income and money agreement");
  ok(ev("!!document.querySelector('[data-fl=\"agree\"]') && !!document.querySelector('[data-fl=\"divorce\"]')"), "Spouse screen has Change Money Agreement and Divorce options");
  ev("document.querySelector('[data-fl=\"agree\"]').click(); true");
  await wait(200);
  ok(ev("sTitle.textContent === 'MONEY AGREEMENT' && !!document.querySelector('[data-a=\"set-all\"]') && !!document.querySelector('[data-a=\"talk\"]')"), "Money agreement opens a negotiation screen");
  // Force acceptance: high relationship and low roll.
  ev("state.lovers[0].rel = 100; window.__origRandom = Math.random; Math.random = () => 0.001; true");
  ev("document.querySelector('[data-a=\"set-all\"]').click(); true");
  await wait(200);
  ev("Math.random = window.__origRandom; true");
  ok(ev("FL_FAMILY_LIFE.state().agreement === 'all'"), "Spouse accepts the new money agreement when the roll is good");
  ok(ev("!!document.querySelector('.notice-wrap') && /Accepted/.test(document.querySelector('.notice-wrap').textContent)"), "Acceptance shows a notice");
  ev("(document.querySelector('.notice-wrap')||{click(){}}).click(); true");
  await wait(400);
  ok(ev("sTitle.textContent === 'WIFE' && /all income shared/.test(sList.textContent)"), "Spouse screen shows the accepted agreement");
  // Refusal path: low relationship and high roll.
  ev("FL_FAMILY_LIFE.state().agreement = 'shared'; state.lovers[0].rel = 50; window.__origRandom = Math.random; Math.random = () => 0.97; true");
  ev("document.querySelector('[data-fl=\"agree\"]').click(); true");
  await wait(180);
  ev("document.querySelector('[data-a=\"set-all\"]').click(); true");
  await wait(200);
  ev("Math.random = window.__origRandom; true");
  ok(ev("FL_FAMILY_LIFE.state().agreement === 'shared' && state.lovers[0].rel < 50"), "Spouse can refuse the agreement and start an argument");
  ok(ev("!!document.querySelector('.notice-wrap') && /Refused/.test(document.querySelector('.notice-wrap').textContent)"), "Refusal shows a notice");
  ev("(document.querySelector('.notice-wrap')||{click(){}}).click(); true");
  await wait(400);
  ev("openLover(0); true");
  await wait(180);
  clear();
  // Counter-offer path.
  ev("FL_FAMILY_LIFE.state().agreement = 'separate'; state.lovers[0].rel = 50; openLover(0); true");
  await wait(200);
  ev("document.querySelector('[data-fl=\"agree\"]').click(); true");
  await wait(180);
  // chance for 'all' at rel 50 with partner Engineer: 0.5 + 0 = 0.5 (theirPay > 0) - 0.22 + 0.05 = 0.33; roll 0.45 -> counter
  ev("window.__origRandom = Math.random; Math.random = () => 0.45; true");
  ev("document.querySelector('[data-a=\"set-all\"]').click(); true");
  await wait(200);
  ev("Math.random = window.__origRandom; true");
  ok(ev("sTitle.textContent === 'COUNTER-OFFER' && !!document.querySelector('[data-a=\"take\"]')"), "Spouse can make a counter-offer");
  ev("document.querySelector('[data-a=\"take\"]').click(); true");
  await wait(200);
  ev("(document.querySelector('.notice-wrap')||{click(){}}).click(); true");
  await wait(400);
  ok(ev("FL_FAMILY_LIFE.state().agreement === 'shared'"), "Accepting the counter-offer sets shared money");
  clear();
  // Discuss Finances: good talk can raise relationship and give a bonus.
  ev("state.lovers[0].rel = 80; state.money = 1000; window.__origRandom = Math.random; Math.random = () => 0.01; true");
  ev("document.querySelector('[data-fl=\"agree\"]').click(); true");
  await wait(180);
  ev("document.querySelector('[data-a=\"talk\"]').click(); true");
  await wait(200);
  ev("Math.random = window.__origRandom; true");
  ok(ev("state.lovers[0].rel > 80 && state.money > 1000"), "Discuss Finances can raise the relationship and give a bonus");
  clear();
  ev("openLover(0); true");
  await wait(180);
  ev("document.querySelector('[data-fl=\"divorce\"]').click(); true");
  await wait(150);
  ok(ev("sTitle.textContent === 'DIVORCE & CUSTODY' && !!document.querySelector('[data-a=\"back\"]')"), "Divorce with Custody Battle opens from the spouse screen");
  ev("document.querySelector('[data-a=\"back\"]').click(); true");
  await wait(150);
  ok(ev("sTitle.textContent === 'WIFE' && !!document.querySelector('[data-fl=\"divorce\"]')"), "Cancel in divorce returns to the spouse screen");
  clear();

  // 2) Girlfriend: money agreement option, no divorce option.
  ev(`(() => {
    const look = randomLook("f", 0);
    const gf = { first: "Mia", last: "Rios", g: "f", rel: 65, married: false, main: true, job: "Teacher", ageOffset: 0, look };
    state.lovers = [gf]; state.spouse = null; state.married = false;
    openRelationships(); return true;
  })()`);
  await wait(150);
  ev("document.querySelector('[data-lover=\"0\"]').click(); true");
  await wait(200);
  ok(ev("sTitle.textContent === 'GIRLFRIEND'"), "Girlfriend screen opens");
  ok(ev("!!document.querySelector('[data-fl=\"agree\"]') && !document.querySelector('[data-fl=\"divorce\"]')"), "Girlfriend screen has agreement option and no divorce option");
  ok(ev("/apply after marriage/.test(sList.textContent)"), "Girlfriend screen explains when spouse income and divorce apply");
  clear();

  // 3) Adult child: College and custody choice inside the child's Relationships screen.
  ev(`(() => {
    state.lovers = []; state.spouse = null; state.married = false;
    const k = { kind: "child", first: "Leo", last: "Diaz", g: "m", rel: 60, ageOffset: -10, look: randomLook("m", 0), livesWith: "me" };
    state.family = [k]; state.familyLife.kidsCollege = {};
    openRelationships(); return true;
  })()`);
  await wait(150);
  ok(ev("!!document.querySelector('[data-fam=\"0\"]')"), "Relationships lists the child");
  ev("document.querySelector('[data-fam=\"0\"]').click(); true");
  await wait(200);
  ok(ev("!!document.querySelector('[data-fl=\"college\"]') && !!document.querySelector('[data-fl=\"choose\"]')"), "Child screen has College and Ask Who They Want to Live With");
  ev("document.querySelector('[data-fl=\"college\"]').click(); true");
  await wait(150);
  ok(ev("sTitle.textContent === 'COLLEGE' && !!document.querySelector('[data-a=\"skip\"]')"), "College screen opens from the child screen");
  ev("sBack.onclick(); true");
  await wait(180);
  ok(ev("sTitle.textContent === 'SON' && !!document.querySelector('[data-fl=\"college\"]')"), "Back from College returns to the child screen");
  ev("document.querySelector('[data-fl=\"choose\"]').click(); true");
  await wait(180);
  ok(ev("!!document.querySelector('.notice-wrap') && /Living together/.test((document.querySelector('.notice-wrap') || {}).textContent || '')"), "Custody choice explains when both parents live together");
  clear();

  // 4) Relationships main screen: job relocation opens as an event card with choices.
  clear();
  ev("state.job = { t: 'Engineer', c: 'Engineering Firm', pay: 70000, kind: 'fulltime' }; state.relocated = null; state.family = []; openRelationships(); true");
  await wait(180);
  ok(ev("!!document.querySelector('[data-fl=\"relocate\"]') && /Ask About Job Relocation/.test(sList.textContent)"), "Relationships main screen has Ask About Job Relocation");
  ev("document.querySelector('[data-fl=\"relocate\"]').click(); true");
  await wait(700);
  ok(ev("!!document.querySelector('#evWrap.open') && /Job Relocation Offer/.test(ev.textContent) && /Accept the Move/.test(ev.textContent) && /Decline/.test(ev.textContent)"), "Relocation opens as an event card with Accept and Decline");
  ev("window.__origRandom = Math.random; Math.random = () => 0.99; true");
  ev("Array.from(ev.querySelectorAll('.ev-btn')).find((b) => /Accept the Move/.test(b.textContent)).click(); true");
  await wait(900);
  ev("Math.random = window.__origRandom; true");
  ok(ev("typeof state.relocated === 'string' && state.relocated.length > 0"), "Accepting the relocation event moves the player");
  ok(ev("!!document.querySelector('.notice-wrap') && /Relocated/.test(document.querySelector('.notice-wrap').textContent)"), "Accepting the relocation shows a notice");
  ev("(document.querySelector('.notice-wrap')||{click(){}}).click(); true");
  await wait(500);
  ok(ev("sTitle.textContent === 'RELATIONSHIPS' && !!document.querySelector('[data-fl=\"relocate\"]')"), "After the relocation event, Relationships screen is back");
  clear();

  // 4b) Relocation depends on profession and sector (not every job moves)
  const relInfo = ev(`(() => {
    const R = FL_FAMILY_LIFE.relocationInfo;
    return {
      corp: R({ t: 'Accountant', c: 'Corporate', kind: 'fulltime' }).ok,
      eng: R({ t: 'Engineer', c: 'Engineering Firm', kind: 'fulltime' }).ok,
      airline: R({ t: 'Pilot', c: 'Airline', kind: 'fulltime' }).ok,
      actor: R({ t: 'Actor', c: 'Television', kind: 'fulltime' }).ok,
      cashier: R({ t: 'Cashier', c: 'Retailer', kind: 'fulltime' }).ok,
      waiter: R({ t: 'Waiter', c: 'Restaurant', kind: 'fulltime' }).ok,
      barista: R({ t: 'Barista', c: 'Fast Food', kind: 'fulltime' }).ok,
      janitor: R({ t: 'Janitor', c: 'Corporate', kind: 'fulltime' }).ok,
      parttime: R({ t: 'Accountant', c: 'Corporate', kind: 'parttime' }).ok,
      freelance: R({ t: 'Tutor', c: 'Freelance', kind: 'freelance' }).ok,
      queen: R({ t: 'Cashier', c: 'Retailer', kind: 'fulltime' }).reason,
      corpWhy: R({ t: 'Accountant', c: 'Corporate', kind: 'fulltime' }).reason,
    };
  })()`);
  ok(relInfo.corp && relInfo.eng && relInfo.airline && relInfo.actor, "Corporate, engineering, airline and TV jobs can require relocation");
  ok(!relInfo.cashier && !relInfo.waiter && !relInfo.barista && !relInfo.janitor, "Cashier, waiter, barista and janitor jobs stay local");
  ok(!relInfo.parttime && !relInfo.freelance, "Part-time and freelance jobs never require relocation");
  ok(/Corporate/.test(relInfo.corpWhy) && relInfo.queen.length > 5, "Relocation info explains why a job moves or stays");
  ev("state.job = { t: 'Cashier', c: 'Retailer', pay: 30000, kind: 'fulltime' }; FL_FAMILY_LIFE.relocationCard(); true");
  await wait(450);
  ok(ev("!document.querySelector('#evWrap.open') && !!document.querySelector('.notice-wrap') && /No Relocation Needed/.test(document.querySelector('.notice-wrap').textContent) && /not moved/.test(document.querySelector('.notice-wrap').textContent)"), "A local job shows no relocation event");
  clear();
  await wait(500);
  ev("state.job = { t: 'Accountant', c: 'Corporate', pay: 60000, kind: 'fulltime' }; FL_FAMILY_LIFE.relocationCard(); true");
  await wait(700);
  ok(ev("!!document.querySelector('#evWrap.open') && /Accept the Move/.test(ev.textContent) && /Decline/.test(ev.textContent) && /Corporate/.test(ev.textContent)"), "A Corporate job shows the move event with the reason");
  ev("window.__origRandom = Math.random; Math.random = () => 0.01; true");
  ev("Array.from(ev.querySelectorAll('.ev-btn')).find((b) => /Decline/.test(b.textContent)).click(); true");
  await wait(900);
  ev("Math.random = window.__origRandom; true");
  ok(ev("state.job === null && !!document.querySelector('.notice-wrap') && /Job Lost/.test(document.querySelector('.notice-wrap').textContent)"), "Declining can lose the job and shows a notice");
  ev("(document.querySelector('.notice-wrap')||{click(){}}).click(); true");
  await wait(400);
  clear();

  // 5) Old Family & Life overview still works.
  ev("FL_FAMILY_LIFE.open(); true");
  await wait(150);
  ok(ev("sTitle.textContent === 'FAMILY & LIFE' && /Spouse income/.test(sList.textContent)"), "Family & Life overview screen still opens");
  clear();

  console.log(fails ? "FAMILY_LIFE_REL FAILS=" + fails : "FAMILY_LIFE_REL TODO OK");
  g.close();
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
