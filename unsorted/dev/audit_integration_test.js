// Regression test for the full integration audit:
// 1. FL_CAREERS (one career at a time) sees creative, combat, horse trainer and astronaut careers.
// 2. Special careers with no normal job show their profession under the avatar (FL_JOBLINE).
// 3. GI Bill (ww.js) pays tuition and helps buy a house.
// 4. Social Life posts use the real player fame (state.art.fame).
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => {
  if (!c) fails++;
  console.log((c ? "  ok   " : "  FAIL ") + m);
};
async function ready(g, ms = 16000) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    if (g.ev("typeof lifeLive !== 'undefined' && lifeLive && typeof state !== 'undefined' && !!state.lifeId")) return;
    await wait(120);
  }
}

(async () => {
  const enabled = {};
  for (const id of allModIds()) enabled[id] = true;
  const g = await boot({ modsEnabled: enabled, quiet: true });
  const { w, ev } = g;
  await ready(g, 20000);
  for (let i = 0; i < 200; i++) {
    await wait(150);
    if (w.CONTENT_PACKS && w.CONTENT_PACKS.loaded().length >= 160 && w.FL_COMBAT && w.FL_LAW && w.FL_HORSE && w.FL_GANG && w.FL_DIR) break;
  }
  await wait(1000);
  ok(!!w.FL_COMBAT && !!w.FL_COMBAT_DATA, "Combat Sports pack is loaded in the all-packs game");
  ev("document.querySelector('.ll-fl')?.remove(); true");

  // ---------------------------------------------------------------- 1. career rule
  const setState = (code) => ev(`(() => { ${code}; return true; })()`);
  const list = () => ev("FL_CAREERS.list()");
  const canStart = (name) => ev(`FL_CAREERS.canStart(${JSON.stringify(name)})`);
  setState("state.creative = { indie: { on: true } }");
  ok(list().includes("Independent artist"), "FL_CAREERS lists an active Indie Artist");
  ok(canStart("Movie Director") === false, "Indie Artist blocks starting another career");
  ok(canStart("Independent artist") === true, "Indie Artist does not block itself");

  setState("state.creative = { prod: { on: true } }; state.dir = { active: false }");
  ok(canStart("Independent artist") === false, "Music Producer blocks starting Indie Artist");
  setState("state.creative = { model: { on: true } }");
  ok(canStart("Pro Athlete") === false, "Model blocks starting another career");

  setState("state.creative = null; state.combat = { active: true, retired: false }");
  ok(list().includes("Combat Sports"), "FL_CAREERS lists an active Combat Sports career");
  ok(canStart("Movie Director") === false, "Combat Sports blocks starting another career");
  ok(canStart("Combat Sports") === true, "Combat Sports does not block itself");
  setState("state.combat = { active: false, retired: true }");
  ok(!list().includes("Combat Sports"), "retired Combat Sports is not listed");

  setState("state.astronaut = { active: true, retired: false }");
  ok(list().includes("Astronaut"), "FL_CAREERS lists an active Astronaut");
  ok(canStart("Gang member") === false, "Astronaut blocks starting another career");
  setState("state.astronaut = { active: false, retired: true }");

  setState("state.horse = { career: { active: true } }");
  ok(list().includes("Horse Trainer"), "FL_CAREERS lists an active Horse Trainer");
  ok(canStart("Gang member") === false, "Horse Trainer blocks starting another career");
  setState("state.horse = { career: { active: false } }; state.lawCareer = { active: true }");
  ok(list().includes("Legal Career"), "FL_CAREERS lists an active Legal Career");
  ok(canStart("Independent artist") === false, "Legal Career blocks starting another career");
  ok(canStart("Legal Career") === true, "Legal Career does not block itself");
  setState("state.lawCareer = { active: false }");
  // Legal Career enrollment through its real menu is blocked by another career
  const dismissNotices = async () => {
    for (let i = 0; i < 3; i++) {
      if (!ev("!!document.querySelector('.notice-wrap')")) break;
      ev("document.querySelector('.notice-wrap').click(); true");
      await wait(300);
    }
  };
  const lawTry = async () => {
    await dismissNotices();
    ev("FL_LAW.open(); true");
    await wait(600);
    ev(`(() => { const b = [...document.querySelectorAll('#evWrap [data-c]')].find(x => /Enroll as a law student/.test(x.textContent)); if (b) b.click(); return true; })()`);
    await wait(600);
    ev(`(() => { const b = [...document.querySelectorAll('#evWrap [data-c]')].find(x => x.textContent.includes('\u00b7')); if (b) b.click(); return true; })()`);
    await wait(600);
    const active = ev("!!(state.lawCareer && state.lawCareer.active)");
    // dismiss the "one career only" notice if the attempt was blocked, then close any open card
    await dismissNotices();
    ev("(() => { const x = document.getElementById('jcX'); if (x) x.click(); return true; })()");
    await wait(400);
    await dismissNotices();
    return active;
  };
  setState("state.age = 22; state.lawCareer = null; state.dir = { active: true }; state.combat = { active: false, retired: false }");
  ok((await lawTry()) === false, "Legal Career enrollment is blocked while another career is active");
  setState("state.lawCareer = null; state.dir = { active: false }");
  ok((await lawTry()) === true, "Legal Career enrollment works when no other career is active");
  setState("state.lawCareer = null");

  const sportId = ev("Object.keys(FL_COMBAT.api.SPORTS)[0]");
  setState("state.dir = { active: true }; state.combat = {}");
  ev(`FL_COMBAT.begin(${JSON.stringify(sportId)}); true`);
  ok(ev("state.combat.active") !== true, "Combat Sports begin() is blocked while another career is active");
  setState("state.dir = { active: false }; state.combat = {}");
  ev(`FL_COMBAT.begin(${JSON.stringify(sportId)}); true`);
  ok(ev("state.combat.active") === true, "Combat Sports begin() works when no other career is active");
  ev("state.combat = { active: false, retired: false }; true");

  // ---------------------------------------------------------------- 2. job line under the avatar
  const jobLine = () =>
    JSON.parse(ev(`JSON.stringify({ t: document.getElementById('pjob').textContent, i: (document.getElementById('pjobIco')||{}).getAttribute ? (document.getElementById('pjobIco').getAttribute('src')||'') : '' })`));
  setState("state.job = null; state.uni = null; state.royal = null; state.prison = null; state.dir = { active: true }");
  ev("renderJobLine()");
  ok(jobLine().t === "Movie Director", "avatar job line shows Movie Director: " + JSON.stringify(jobLine()));

  setState("state.dir.active = false; state.gangLife = { member: true }");
  ev("renderJobLine()");
  ok(jobLine().t === "Gang member", "avatar job line shows Gang member");

  setState("state.gangLife = { member: false }; state.lawCareer = { active: true }");
  ev("renderJobLine()");
  ok(jobLine().t === "Legal Career", "avatar job line shows Legal Career");

  setState("state.lawCareer = { active: false }; state.horse = { career: { active: true } }");
  ev("renderJobLine()");
  ok(jobLine().t === "Horse Trainer", "avatar job line shows Horse Trainer");

  setState("state.horse = { career: { active: false } }; state.combat = { active: true, retired: false }");
  ev("renderJobLine()");
  ok(jobLine().t === "Combat Sports", "avatar job line shows Combat Sports");
  setState("state.combat = { active: false, retired: true }");

  // ---------------------------------------------------------------- 3a. GI Bill pays tuition
  ev("window.__origRandom = Math.random; Math.random = () => 0.6; true");
  setState("state.age = 18; state.school = null; state.graduated = true; state.goldenDiploma = false; state.giBill = true; state.scholarship = false; state.degrees = []; state.studentLoans = 0; state.money = 5000; state.hsGrades = 90");
  ev("openEducation(); true");
  ok(ev("!!sList.querySelector('[data-ed=\"uni\"]')"), "Education screen opens with University");
  ev("sList.querySelector('[data-ed=\"uni\"]').click(); true");
  await wait(500);
  ev("document.getElementById('edGo') && document.getElementById('edGo').click(); true");
  await wait(900);
  const payCard = ev(`(() => { const btn = [...document.querySelectorAll('#evWrap [data-c]')].find(b => /GI Bill/.test(b.textContent)); return btn ? btn.textContent : 'no gi option in: ' + [...document.querySelectorAll('#evWrap [data-c]')].map(b=>b.textContent).join('|'); })()`);
  ok(payCard === "Use my GI Bill", "accepted card offers Use my GI Bill: " + payCard);
  ev(`(() => { const btn = [...document.querySelectorAll('#evWrap [data-c]')].find(b => /GI Bill/.test(b.textContent)); if (btn) btn.click(); return true; })()`);
  await wait(500);
  ok(ev("state.giBill") === false, "GI Bill is used up after paying tuition");
  ok(ev("!!state.school && state.school.college === true"), "enrollment happens with the GI Bill");
  ok(ev("state.money") === 5000 && ev("(state.studentLoans||0)") === 0, "GI Bill pays tuition without cash or loans");

  // ---------------------------------------------------------------- 3b. GI Bill house loan
  setState("state.age = 30; state.dead = false; state.spouse = null; state.giBill = true; state.props = []; state.bankOpen = true; state.bankAcct = '1234'; state.money = 10000; state.prison = null");
  ev("openShopping(); true");
  await wait(400);
  ok(ev("!!sList.querySelector('[data-broker]')"), "Shopping shows housing brokers");
  ev("sList.querySelector('[data-broker]').click(); true");
  await wait(400);
  ok(ev("!!sList.querySelector('[data-l]')"), "broker lists houses");
  ev("sList.querySelector('[data-l]').click(); true");
  await wait(300);
  const gibtn = ev(`(() => { const b = document.querySelector('#evWrap [data-p="gibill"]'); return b ? b.textContent : 'missing'; })()`);
  ok(gibtn === "Buy with a GI Bill loan", "house card offers the GI Bill loan: " + gibtn);
  ev(`document.querySelector('#evWrap [data-p="gibill"]').click(); true`);
  await wait(700);
  const house = JSON.parse(ev(`JSON.stringify({ gi: state.giBill, props: state.props.length, money: state.money, loan: state.props[0] ? state.props[0].loan : -1, price: state.props[0] ? state.props[0].price : -1, years: state.props[0] ? state.props[0].yearsLeft : -1 })`));
  ok(house.props === 1 && house.gi === false, "the GI Bill loan buys the house and is used up");
  ok(house.money === 10000 && house.loan === house.price && house.years === 30, "no down payment and a 30-year loan: " + JSON.stringify(house));

  // ---------------------------------------------------------------- 4. Social Life post reach uses real fame
  setState("state.age = 30; state.birthYear = 1990; state.dead = false; state.stats = state.stats || {}; state.stats.Looks = 50; state.art = { fameOn: true, fame: 0 }; state.social = {}");
  ev("window.notice = (t, m) => { window.__lastNotice = m; }; true");
  const minReach = (fame, tries, fameOn = true) => {
    const out = ev(`(() => {
      state.art = { fameOn: ${!!fameOn}, fame: ${fame} };
      let min = 9999;
      for (let i = 0; i < ${tries}; i++) {
        FL_SOCIAL.stats().rep.soc = 0;
        FL_SOCIAL.post("board", "lunch");
        const m = /([0-9]+) people saw it/.exec(window.__lastNotice || "");
        if (m) min = Math.min(min, +m[1]);
      }
      return min;
    })()`);
    return out;
  };
  const low = minReach(0, 120);
  const high = minReach(100, 120);
  ok(low > 0 && high === low + 1, `Social Life reach uses player fame (min with fame 0: ${low}, fame 100: ${high})`);
  const off = minReach(100, 120, false);
  ok(off === low, `fame does not count when fame is off (min: ${off})`);
  ev("state.art = { fameOn: true, fame: 0 }; true");

  ev("Math.random = window.__origRandom; true");
  g.close();
  console.log(fails ? `\n${fails} FAILED` : "\nALL OK");
  process.exit(fails ? 1 : 0);
})();
