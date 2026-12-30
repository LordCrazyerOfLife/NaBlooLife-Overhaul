// Sports menu + Occupation fixes: real click-through in jsdom.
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
  const enabled = {}; for (const id of allModIds()) enabled[id] = true;
  const g = await boot({ modsEnabled: enabled, quiet: true });
  const { ev } = g;
  await ready(g, 30000);
  for (let i = 0; i < 300; i++) {
    await wait(150);
    if (ev("!!(window.FL_SPORTS && window.FL_FUTBOL && window.FL_TRACK && window.FL_NBA && window.FL_NFL && window.CONTENT_PACKS && window.CONTENT_PACKS.loaded().length >= 165)")) break;
  }
  await wait(600);
  const clear = () => ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} try{screen.classList.remove('open');}catch(e){} true");
  const reset = (age) => ev(`(()=>{document.querySelectorAll('.notice-wrap').forEach(n=>n.remove());try{evWrap.classList.remove('open');}catch(e){} state.dead=false; state.prison=null; state.age=${age}; state.money=50000; state.job=null; state.partJob=null; state.school=null; state.racing=null; state.judge=null; state.art=null; state.dir=null; state.gangLife=null; state.nba=null; state.nfl=null; state.track=null; state.futbol=null; state.sportsCareers={}; return true;})()`);
  const cell = () => ev("Array.from(sList.children).filter(n=>n.style.display!=='none').map(n=>({sec:n.classList.contains('sec'),cls:n.className,txt:(n.textContent||'').trim().slice(0,60),id:n.id,dn:n.dataset?n.dataset.n||'':'',pack:n.dataset?n.dataset.pack||'':'',disp:n.style.display}))");
  const noStack = (label) => {
    const kids = cell();
    const secs = kids.filter((k) => k.sec);
    let bad = false; for (let i = 0; i < kids.length - 1; i++) if (kids[i].sec && kids[i + 1].sec) bad = true;
    ok(!bad, label + ": no stacked section headers");
    ok(new Set(secs.map((s) => s.txt)).size === secs.length, label + ": no duplicate section headers (" + secs.map((s) => s.txt).join(" / ") + ")");
  };

  // ---------------- 1-3, 6-7: Occupation rows / placement / order / headers
  await reset(25);
  ev("openOccupation(); true"); await wait(300);
  ok(!ev("!!document.getElementById('flSportsRow')"), "Occupation has no Sports Career starter row");
  ok(!ev("!!document.querySelector('[id^=\"flsport_\"]')"), "Occupation has no duplicate active sports rows");
  noStack("Occupation (no job)");
  // Your Job first, current career hidden under Special Careers
  ev("state.job={t:'Street Racer',c:'Motorsport',emp:'Underground circuit',pay:9000,perf:60,icon:'emoji/1f3ce-fe0f.png',racing:true}; state.racing={active:true}; openOccupation(); true"); await wait(300);
  const kidsJob = cell();
  ok(kidsJob[0] && kidsJob[0].sec && kidsJob[0].txt === "Your Job", "Your Job is the first section at the very top");
  ok(kidsJob[1] && kidsJob[1].txt.includes("Street Racer"), "current job row sits under Your Job at the top");
  ok(ev("!document.getElementById('spRacer') || getComputedStyle(document.getElementById('spRacer')).display === 'none'"), "current career is not listed again under Special Careers");
  noStack("Occupation (with job)");
  // Pro Athlete hub
  await reset(23);
  ev("openOccupation(); true"); await wait(300);
  const athlete = ev("sList.querySelector('[data-pack=\"athlete\"]')"); ok(!!athlete, "Occupation has Pro Athlete");
  ev("sList.querySelector('[data-pack=\"athlete\"]').click(); true"); await wait(450);
  ok(ev("sTitle.textContent === 'PRO ATHLETE'"), "Pro Athlete hub opens");
  const hubTxt = ev("sList.textContent");
  ["Football Career", "NBA Career", "NFL Career", "Track & Field", "Tennis Career"].forEach((t) => ok(hubTxt.includes(t), "Pro Athlete shows " + t));
  ok(ev("((sList.querySelector('[data-n=\"tennis\"] b')||{}).textContent==='Tennis Career') && /From the academy to Grand Slam glory/.test(sList.querySelector('[data-n=\"tennis\"]').textContent)"), "Tennis row has title and attractive line");
  ok(ev("(sList.querySelector('[data-n=\"tennis\"] img')||{}).src.includes('assets/sports/tennis/tennis.png')"), "Tennis row uses tennis icon");
  noStack("Pro Athlete");
  // Open Tennis Career
  ev("sList.querySelector('[data-n=\"tennis\"]').click(); true"); await wait(250);
  ok(ev("sTitle.textContent === 'TENNIS CAREER' && !!document.querySelector('[data-a=\"begin\"]')"), "Tennis Career opens as a career screen with Start");
  const startTxt = ev("sList.textContent");
  const dumpWords = ["Shared Sports Career", "Real players", "Data sources", "No fake players", "http://", "https://", "Alcaraz", "Sinner", "Djokovic", "Sabalenka", "Swiatek", "Gauff", "seed", "Seed #"];
  dumpWords.forEach((w) => ok(!startTxt.includes(w), "no info dump text: " + w));
  // navigation: Tennis -> Pro Athlete -> Occupation
  ev("sBack.onclick(); true"); await wait(350);
  ok(ev("sTitle.textContent === 'PRO ATHLETE' && !!document.querySelector('[data-n=\"tennis\"]')"), "Back from Tennis goes to Pro Athlete");
  ev("sBack.onclick(); true"); await wait(300);
  ok(ev("sTitle.textContent === 'OCCUPATION'"), "Back from Pro Athlete goes to Occupation");
  noStack("Occupation after back");

  // ---------------- 5: age rules
  await reset(23);
  ev("FL_SPORTS.start(); true"); await wait(250); clear();
  ok(ev("FL_SPORTS.state().active && FL_SPORTS.state().stage === 'Amateur'"), "new career at 23 starts as Amateur");
  await reset(14);
  ev("FL_SPORTS.start(); true"); await wait(250); clear();
  ok(ev("FL_SPORTS.state().active && FL_SPORTS.state().stage === 'Youth' && FL_SPORTS.state().lateStart === false"), "Youth available at age 14");
  await reset(32);
  ev("FL_SPORTS.start(); true"); await wait(200);
  ok(ev("FL_SPORTS.state().active && FL_SPORTS.state().stage === 'Amateur' && FL_SPORTS.state().lateStart === true"), "late adult starts as Amateur with lateStart flag");
  const __lateWrap = ev("(document.querySelector('.notice-wrap')||{textContent:''}).textContent");
  ok(/Late start/.test(__lateWrap), "late start tells the player");
  ok(/slower|harder/i.test(__lateWrap), "late start notice explains harder progression");
  clear(); ev("FL_SPORTS.open(); true"); await wait(200);
  // harder training for late starter: fix random to 0.99
  ev("window.__mr=Math.random; Math.random=()=>0.99; state.money=100000; true");
  const lateGain = ev("FL_SPORTS.train('serve').gain");
  await reset(23); ev("FL_SPORTS.start(); state.money=100000; FL_SPORTS.open(); Math.random=()=>0.99; true"); await wait(150);
  const normGain = ev("FL_SPORTS.train('serve').gain");
  ev("Math.random=window.__mr; true");
  ok(lateGain < normGain, "late starter progresses slower in training (" + lateGain + " vs " + normGain + ")");

  // ---------------- 4 + 8: full career structure and click-through from Pro Athlete
  await reset(23);
  ev("openOccupation(); true"); await wait(250);
  ev("sList.querySelector('[data-pack=\"athlete\"]').click(); true"); await wait(350);
  ev("sList.querySelector('[data-n=\"tennis\"]').click(); true"); await wait(200);
  ev("document.querySelector('[data-a=\"begin\"]').click(); true"); await wait(300);
  ok(ev("sTitle.textContent === 'TENNIS CAREER' && FL_SPORTS.state().active && FL_SPORTS.state().stage === 'Amateur'"), "clicking Start opens Tennis hub");
  const hub = ev("sList.textContent");
  ["Training", "Coach and team", "Tournaments", "Skills", "Personal bests", "Records and rankings", "Interview", "Sponsors", "Retire"].forEach((t) => ok(hub.includes(t), "hub has " + t));
  ok(!/Alcaraz|Sinner|Djokovic|https?:\/\//.test(hub), "hub has no info dump or athlete list");
  const backToHub = async (expect) => { ev("sBack.onclick(); true"); await wait(150); ok(ev("sTitle.textContent === '" + expect + "'"), "Back returns to " + expect); };
  const openRowAndBack = async (sel, title, expect, extra) => {
    ev("sList.querySelector('" + sel + "').click(); true"); await wait(200);
    ok(ev("sTitle.textContent === '" + title + "'"), "opens " + title);
    if (extra) ok(ev(extra), title + " content check");
    await backToHub(expect);
  };
  await openRowAndBack('[data-a="skills"]', "TENNIS SKILLS", "TENNIS CAREER", "/Serve/.test(sList.textContent) && /Forehand/.test(sList.textContent) && /Overall/.test(sList.textContent)");
  await openRowAndBack('[data-a="pbs"]', "TENNIS PERSONAL BESTS", "TENNIS CAREER", "/Australian Open/.test(sList.textContent) && /No result yet/.test(sList.textContent)");
  await openRowAndBack('[data-a="records"]', "RECORDS AND RANKINGS", "TENNIS CAREER", "/Alcaraz/.test(sList.textContent) && /World rank/.test(sList.textContent)");
  await openRowAndBack('[data-a="rtrain"]', "TENNIS COACH", "TENNIS CAREER", "/Team|national team/.test(sList.textContent) && /Elite coach/.test(sList.textContent)");
  // training -> coach -> back to training -> back to hub
  ev("sList.querySelector('[data-a=\"train\"]').click(); true"); await wait(150);
  ok(ev("sTitle.textContent === 'TENNIS TRAINING' && document.querySelectorAll('[data-t]').length === 6"), "Training screen has six skills");
  ev("sList.querySelector('[data-a=\"coach\"]').click(); true"); await wait(120);
  ok(ev("sTitle.textContent === 'TENNIS COACH'"), "Coach opens from Training");
  ev("sBack.onclick(); true"); await wait(120);
  ok(ev("sTitle.textContent === 'TENNIS TRAINING'"), "Back from Coach returns to Training");
  const sk0 = ev("FL_SPORTS.state().stats.serve");
  ev("sList.querySelector('[data-t=\"serve\"]').click(); true"); await wait(160);
  ok(ev("FL_SPORTS.state().stats.serve > " + sk0 + " && FL_SPORTS.state().sessions === 1"), "Training click raises skill");
  await backToHub("TENNIS CAREER");
  // interview
  ev("sList.querySelector('[data-a=\"interview\"]').click(); true"); await wait(200);
  ok(ev("!!document.querySelector('.ev-btn[data-c=\"0\"]') && /Interview|Rivalry|Fan Moment|Record Broken/.test(document.getElementById('ev').textContent)"), "Interview opens a press card");
  ok(ev("!document.getElementById('ev').textContent.includes('undefined') && !document.getElementById('ev').textContent.includes('NaN')"), "Interview card has no undefined/NaN");
  ev("document.querySelector('.ev-btn[data-c=\"0\"]').click(); true"); await wait(250);
  ok(ev("FL_SPORTS.state().interviewsLeft === 1 && sTitle.textContent === 'TENNIS CAREER'"), "Interview uses one slot and returns to hub");
  // sponsors + agent
  ev("sList.querySelector('[data-a=\"agent\"]').click(); true"); await wait(180);
  ok(ev("sTitle.textContent === 'TENNIS AGENT' && /Sponsors/.test(sList.textContent)"), "Sponsors screen opens");
  ev("sList.querySelector('[data-i=\"0\"]').click(); true"); await wait(120);
  ok(ev("FL_SPORTS.state().agent && FL_SPORTS.state().agent.cut === 10"), "Agent can be hired");
  ev("sList.querySelector('[data-a=\"sponsor\"]').click(); true"); await wait(180);
  ok(ev("!!document.querySelector('.ev-btn[data-c=\"0\"]') && /Sponsor Offer/.test(document.getElementById('ev').textContent)"), "Sponsor offer opens");
  ev("document.querySelector('.ev-btn[data-c=\"0\"]').click(); true"); await wait(220);
  ok(ev("FL_SPORTS.state().sponsors.length === 1"), "Sponsor signed");
  ev("FL_SPORTS.screenHub(); true"); await wait(150);
  // tournaments: play AO
  ev("sList.querySelector('[data-a=\"compete\"]').click(); true"); await wait(160);
  ok(ev("sTitle.textContent === 'TENNIS TOURNAMENTS' && document.querySelectorAll('[data-tr]').length === 7"), "Tournaments screen lists seven events");
  ev("window.__m0=state.money; document.querySelector('[data-tr=\"ao\"]').click(); true"); await wait(250);
  ok(ev("FL_SPORTS.state().history.length === 1 && FL_SPORTS.state().lastResult.tournament === 'Australian Open'"), "Tournament result recorded");
  ok(ev("FL_SPORTS.state().pbs.ao && FL_SPORTS.state().pbs.ao.rounds === 4"), "Personal best saved for Australian Open");
  ok(ev("!document.getElementById('ev').textContent.includes('undefined') && !document.getElementById('ev').textContent.includes('NaN') && !document.getElementById('ev').textContent.includes('${')"), "Tournament result clean (no undefined/NaN/raw code)");
  ev("document.querySelector('.ev-btn[data-c=\"0\"]').click(); true"); await wait(300);
  if (ev("!!document.querySelector('.ev-btn[data-c=\"0\"]')")) { ev("document.querySelector('.ev-btn[data-c=\"0\"]').click(); true"); await wait(250); }
  ok(ev("sTitle.textContent === 'TENNIS CAREER'"), "after result (and any event) returns to Tennis hub");
  // legacy
  await openRowAndBack('[data-a="legacy"]', "TENNIS LEGACY", "TENNIS CAREER", "/Recent matches/.test(sList.textContent)");
  // retire / comeback
  ev("sList.querySelector('[data-a=\"retire\"]').click(); true"); await wait(200);
  ok(ev("!!document.querySelector('.notice-wrap') && /Retired/.test(document.querySelector('.notice-wrap').textContent)"), "Retire shows notice");
  ev("document.querySelector('.notice-wrap').click(); true"); await wait(350);
  ok(ev("sTitle.textContent === 'TENNIS — RETIRED' && !!document.querySelector('[data-a=\"comeback\"]')"), "Retired screen offers comeback");
  const rec = ev("({e:FL_SPORTS.state().earnings,h:FL_SPORTS.state().history.length})");
  ev("state.age=32; document.querySelector('[data-a=\"comeback\"]').click(); true"); await wait(300);
  ok(ev("FL_SPORTS.state().active && !FL_SPORTS.state().retired && FL_SPORTS.state().earnings === " + rec.e + " && FL_SPORTS.state().history.length === " + rec.h), "Comeback keeps earnings and history");
  ok(ev("sTitle.textContent === 'TENNIS CAREER'"), "Comeback opens Tennis hub");
  // every screen back to Pro Athlete from hub
  ev("sBack.onclick(); true"); await wait(350);
  ok(ev("sTitle.textContent === 'PRO ATHLETE'"), "Back from Tennis hub goes to Pro Athlete");
  noStack("Pro Athlete after tennis");

  // ---------------- other screens check: Activities / Special Careers
  ev("if (typeof openActivities==='function') openActivities(); true"); await wait(250);
  noStack("Activities");
  clear();
  console.log(fails ? "SPORTS_MENU_FIXES FAILS=" + fails : "SPORTS_MENU_FIXES TODO OK");
  g.close(); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
