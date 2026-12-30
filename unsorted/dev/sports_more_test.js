// Sports Expansion More: click-through test for 12 new careers.
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };
const IDS = ["baseball", "f1", "mma", "golf", "hockey", "cricket", "rugby", "volleyball", "swimming", "gymnastics", "cycling", "esports"];
(async () => {
  const enabled = {}; for (const id of allModIds()) enabled[id] = true;
  const g = await boot({ modsEnabled: enabled, quiet: true });
  const { ev } = g;
  for (let i = 0; i < 300; i++) {
    await wait(150);
    if (ev("!!(window.FL_SPORTS_MORE && window.FL_SPORTS && window.CONTENT_PACKS && window.CONTENT_PACKS.loaded().length >= 165)")) break;
  }
  await wait(700);
  const clear = () => ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} try{screen.classList.remove('open');}catch(e){} true");
  const reset = (age) => ev(`(()=>{document.querySelectorAll('.notice-wrap').forEach(n=>n.remove());try{evWrap.classList.remove('open');}catch(e){} state.dead=false; state.prison=null; state.age=${age}; state.money=50000; state.job=null; state.partJob=null; state.school=null; state.sportsCareers={}; return true;})()`);
  const cell = () => ev("Array.from(sList.children).filter(n=>n.style.display!=='none').map(n=>({sec:n.classList.contains('sec'),txt:(n.textContent||'').trim().slice(0,60)}))");
  const noStack = (label) => {
    const kids = cell();
    let bad = false; for (let i = 0; i < kids.length - 1; i++) if (kids[i].sec && kids[i + 1].sec) bad = true;
    ok(!bad, label + ": no stacked section headers");
  };
  const openAthlete = async () => { ev("openOccupation(); true"); await wait(280); ev("sList.querySelector('[data-pack=\"athlete\"]').click(); true"); await wait(420); };
  const arena = () => ev("({names:Array.from(sList.querySelectorAll('[data-n]')).map(n=>n.dataset.n), txt:sList.textContent})");

  const defs = ev("FL_SPORTS_MORE.ids.map(id=>({id, ...FL_SPORTS_MORE.data.sports[id]}))");
  ok(defs.length === 12, "twelve new sports are registered");

  // Pro Athlete hub
  await reset(23);
  await openAthlete();
  ok(ev("sTitle.textContent === 'PRO ATHLETE'"), "Pro Athlete opens");
  const hub = arena();
  ok(hub.names.includes("tennis") && IDS.every((id) => hub.names.includes(id)), "Pro Athlete has Tennis and all 12 new careers (" + hub.names.length + " rows)");
  ok(!/How football works/i.test(hub.txt), "How football works is removed");
  ok(!ev("!!document.getElementById('faAbout')"), "faAbout row does not exist");
  IDS.forEach((id) => {
    const d = defs.find((x) => x.id === id);
    ok(ev(`(()=>{const el=sList.querySelector('[data-n="${id}"]');return el && el.textContent.includes(${JSON.stringify(d.name + " Career")}) && el.textContent.includes(${JSON.stringify(d.tagline)}) && (el.querySelector('img')||{}).src.includes(${JSON.stringify("assets/sports/" + id + "/")})})()`), id + ": icon, title and tagline");
  });
  noStack("Pro Athlete");

  // Each sport full flow
  for (const d of defs) {
    const id = d.id, up = d.name.toUpperCase();
    console.log("--- " + d.name + " ---");
    await reset(23);
    await openAthlete();
    ev(`sList.querySelector('[data-n="${id}"]').click(); true`); await wait(220);
    ok(ev(`sTitle.textContent === ${JSON.stringify(up + " CAREER")} && !!document.querySelector('[data-a="begin"]')`), id + ": opens career screen with Start");
    const firstText = ev("sList.textContent");
    const dumpChecks = ["Shared Sports Career", "No fake players", "Data sources", "http://", "https://", d.athletes[0].name];
    ok(dumpChecks.every((w) => !firstText.includes(w)), id + ": no info dump or athlete list on start screen");
    ev("document.querySelector('[data-a=\"begin\"]').click(); true"); await wait(260);
    ok(ev(`FL_SPORTS_MORE.state("${id}").active && FL_SPORTS_MORE.state("${id}").stage === "Amateur" && sTitle.textContent === ${JSON.stringify(up + " CAREER")}`), id + ": starts at 23 as Amateur");
    const ht = ev("sList.textContent");
    ["Training", "Coach and team", "Tournaments", "Skills", "Personal bests", "Records and rankings", "Interview", "Sponsors", "Retire"].forEach((w) => ok(ht.includes(w), id + ": hub has " + w));
    ok(!ht.includes(d.athletes[0].name), id + ": hub hides real athletes until rankings/tournaments");
    // training
    ev("sList.querySelector('[data-a=\"train\"]').click(); true"); await wait(140);
    ok(ev("sTitle.textContent === " + JSON.stringify(up + " TRAINING") + " && document.querySelectorAll('[data-t]').length === 6"), id + ": training screen has 6 skills");
    const sk = ev(`FL_SPORTS_MORE.state("${id}").stats.power`);
    ev("sList.querySelector('[data-t=\"power\"]').click(); true"); await wait(160);
    ok(ev(`FL_SPORTS_MORE.state("${id}").sessions === 1 && FL_SPORTS_MORE.state("${id}").stats.power > ${sk}`), id + ": training raises skill");
    ev("sBack.onclick(); true"); await wait(120);
    // coach and team
    ev("sList.querySelector('[data-a=\"rtrain\"]').click(); true"); await wait(140);
    ok(ev("sTitle.textContent === " + JSON.stringify(up + " COACH") + " && /national .* team|National .* team/.test(sList.textContent) && /Elite coach/.test(sList.textContent)"), id + ": coach and team screen");
    ev("sBack.onclick(); true"); await wait(120);
    // skills / pbs / rankings
    ev("sList.querySelector('[data-a=\"skills\"]').click(); true"); await wait(120);
    ok(ev("sTitle.textContent === " + JSON.stringify(up + " SKILLS") + " && sList.textContent.includes(" + JSON.stringify(d.skillLabels[0]) + ")"), id + ": skills screen shows sport labels");
    ev("sBack.onclick(); true"); await wait(100);
    ev("sList.querySelector('[data-a=\"pbs\"]').click(); true"); await wait(120);
    ok(ev("sTitle.textContent === " + JSON.stringify(up + " PERSONAL BESTS") + " && sList.textContent.includes(" + JSON.stringify(d.tournaments[0].name) + ") && /No result yet/.test(sList.textContent)"), id + ": personal bests screen");
    ev("sBack.onclick(); true"); await wait(100);
    ev("sList.querySelector('[data-a=\"records\"]').click(); true"); await wait(120);
    ok(ev("sTitle.textContent === 'RECORDS AND RANKINGS' && sList.textContent.includes(" + JSON.stringify(d.athletes[0].name) + ") && /World rank/.test(sList.textContent)"), id + ": rankings list real athletes only here");
    ev("sBack.onclick(); true"); await wait(100);
    // interview
    ev("sList.querySelector('[data-a=\"interview\"]').click(); true"); await wait(180);
    ok(ev("!!document.querySelector('.ev-btn[data-c=\"0\"]') && !document.getElementById('ev').textContent.includes('undefined') && !document.getElementById('ev').textContent.includes('NaN')"), id + ": interview card clean");
    ev("document.querySelector('.ev-btn[data-c=\"0\"]').click(); true"); await wait(220);
    ok(ev(`FL_SPORTS_MORE.state("${id}").interviewsLeft === 1 && sTitle.textContent === ${JSON.stringify(up + " CAREER")}`), id + ": interview uses slot and returns to hub");
    // sponsors + agent
    ev("sList.querySelector('[data-a=\"agent\"]').click(); true"); await wait(140);
    ok(ev("sTitle.textContent === " + JSON.stringify(up + " SPONSORS")), id + ": sponsors screen opens");
    ev("sList.querySelector('[data-i=\"0\"]').click(); true"); await wait(100);
    ok(ev(`FL_SPORTS_MORE.state("${id}").agent && FL_SPORTS_MORE.state("${id}").agent.cut === 10`), id + ": agent can be hired");
    ev("sList.querySelector('[data-a=\"sponsor\"]').click(); true"); await wait(160);
    ok(ev("/Sponsor Offer/.test(document.getElementById('ev').textContent)"), id + ": sponsor offer opens");
    ev("document.querySelector('.ev-btn[data-c=\"0\"]').click(); true"); await wait(180);
    ok(ev(`FL_SPORTS_MORE.state("${id}").sponsors.length === 1`), id + ": sponsor signed");
    ev("sBack.onclick(); true"); await wait(140);
    ok(ev("sTitle.textContent === " + JSON.stringify(up + " CAREER")), id + ": back from sponsors returns to hub");
    // tournament
    ev("sList.querySelector('[data-a=\"compete\"]').click(); true"); await wait(140);
    ok(ev(`sTitle.textContent === ${JSON.stringify(up + " TOURNAMENTS")} && document.querySelectorAll('[data-tr]').length === ${d.tournaments.length}`), id + ": tournaments screen lists events");
    const trId = d.tournaments[0].id;
    ev(`document.querySelector('[data-tr="${trId}"]').click(); true`); await wait(230);
    ok(ev(`FL_SPORTS_MORE.state("${id}").history.length === 1 && FL_SPORTS_MORE.state("${id}").lastResult.tournament === ${JSON.stringify(d.tournaments[0].name)}`), id + ": event result recorded");
    ok(ev(`!!FL_SPORTS_MORE.state("${id}").pbs[${JSON.stringify(trId)}]`), id + ": personal best saved");
    ok(ev("!document.getElementById('ev').textContent.includes('undefined') && !document.getElementById('ev').textContent.includes('NaN') && !document.getElementById('ev').textContent.includes('${')"), id + ": result card has no undefined/NaN/raw template");
    ev("document.querySelector('.ev-btn[data-c=\"0\"]').click(); true"); await wait(280);
    if (ev("!!document.querySelector('.ev-btn[data-c=\"0\"]')")) { ev("document.querySelector('.ev-btn[data-c=\"0\"]').click(); true"); await wait(220); }
    ok(ev("sTitle.textContent === " + JSON.stringify(up + " CAREER")), id + ": back to hub after result/event");
    // legacy
    ev("sList.querySelector('[data-a=\"legacy\"]').click(); true"); await wait(130);
    ok(ev("sTitle.textContent === " + JSON.stringify(up + " LEGACY") + " && /Recent events/.test(sList.textContent)"), id + ": legacy screen");
    ev("sBack.onclick(); true"); await wait(100);
    // retire and comeback
    ev("sList.querySelector('[data-a=\"retire\"]').click(); true"); await wait(180);
    ok(ev(`!!document.querySelector('.notice-wrap') && /Retired/.test(document.querySelector('.notice-wrap').textContent)`), id + ": retire notice");
    ev("document.querySelector('.notice-wrap').click(); true"); await wait(300);
    ok(ev(`sTitle.textContent === ${JSON.stringify(up + " — RETIRED")} && !!document.querySelector('[data-a="comeback"]')`), id + ": retired screen");
    const rec = ev(`({e:FL_SPORTS_MORE.state("${id}").earnings,h:FL_SPORTS_MORE.state("${id}").history.length})`);
    ev("state.age=32; document.querySelector('[data-a=\"comeback\"]').click(); true"); await wait(260);
    ok(ev(`FL_SPORTS_MORE.state("${id}").active && FL_SPORTS_MORE.state("${id}").earnings === ${rec.e} && FL_SPORTS_MORE.state("${id}").history.length === ${rec.h}`), id + ": comeback keeps earnings and history");
    ok(ev("sTitle.textContent === " + JSON.stringify(up + " CAREER")), id + ": comeback opens hub");
    ev("sBack.onclick(); true"); await wait(360);
    ok(ev("sTitle.textContent === 'PRO ATHLETE' && !!sList.querySelector('[data-n=\"tennis\"]') && !!sList.querySelector('[data-n=\"" + id + "\"]')"), id + ": Back goes to Pro Athlete with all rows");
  }

  // Age rules + late start slowdown on Baseball
  await reset(14);
  ev("FL_SPORTS_MORE.start('baseball'); true"); await wait(220); clear();
  ok(ev("FL_SPORTS_MORE.state('baseball').stage === 'Youth' && FL_SPORTS_MORE.state('baseball').lateStart === false"), "Youth available at age 14 for new sports");
  await reset(32);
  ev("FL_SPORTS_MORE.start('baseball'); true"); await wait(200);
  const lateNote = ev("(document.querySelector('.notice-wrap')||{textContent:''}).textContent");
  ok(/Late start/.test(lateNote) && /slower|harder/i.test(lateNote), "late adult gets Late start notice for new sports");
  ev("state.money=100000; window.__mr=Math.random; Math.random=()=>0.99; true");
  const lateGain = ev("FL_SPORTS_MORE.train('baseball','power').gain");
  await reset(23);
  ev("FL_SPORTS_MORE.start('baseball'); state.money=100000; Math.random=()=>0.99; true"); await wait(150);
  const normGain = ev("FL_SPORTS_MORE.train('baseball','power').gain");
  ev("Math.random=window.__mr; true");
  ok(lateGain < normGain, "late starter training is slower for new sports (" + lateGain + " vs " + normGain + ")");

  // Job integration + Occupation
  await reset(23);
  ev("FL_SPORTS_MORE.start('baseball'); (()=>{const c=FL_SPORTS_MORE.state('baseball'); c.stage='Pro'; c.rankPoints=1000; FL_SPORTS_MORE.syncJob('baseball', c);})(); openOccupation(); true"); await wait(300);
  const occ = cell();
  ok(occ[0] && occ[0].sec && occ[0].txt === "Your Job" && occ[1] && /Baseball Player/.test(occ[1].txt), "Pro baseball job appears at the top of Occupation");
  noStack("Occupation with pro baseball job");
  ev("openJobScreen(); true"); await wait(220);
  ok(ev("sTitle.textContent === 'BASEBALL CAREER'"), "clicking current job opens the sport career");
  ev("sBack.onclick(); true"); await wait(350);
  ok(ev("sTitle.textContent === 'PRO ATHLETE'"), "Back from career returns to Pro Athlete");
  ev("sBack.onclick(); true"); await wait(250);
  ok(ev("sTitle.textContent === 'OCCUPATION'"), "Back from Pro Athlete returns to Occupation");
  noStack("Occupation after back");

  // Old save with partial baseball data loads
  await reset(23);
  ev("state.sportsCareers={baseball:{active:true,retired:false,stage:'Amateur',year:state.age,stats:{overall:45,fitness:55,technique:45,mentality:50,form:60,injuryRisk:5,power:40,accuracy:40,speed:40,agility:40,mental:40,stamina:45},agent:null,sponsors:[],earnings:0,prizeTotal:0,expenses:0,titles:0,trophies:[],history:[],eventsLog:[],legacy:{hallOfFame:false},rankPoints:0,lastResult:null,retiredAt:null}}; FL_SPORTS_MORE.open('baseball'); true"); await wait(220);
  ok(ev("sTitle.textContent === 'BASEBALL CAREER' && !!FL_SPORTS_MORE.state('baseball').pbs && !!FL_SPORTS_MORE.state('baseball').records"), "old partial save migrates without breaking");

  clear();
  console.log(fails ? "SPORTS_MORE FAILS=" + fails : "SPORTS_MORE TODO OK");
  g.close(); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
