// Sports Events Catalog test: 300 new events per sport (13 sports) + integration.
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };
(async () => {
  const enabled = {}; for (const id of allModIds()) enabled[id] = true;
  const g = await boot({ modsEnabled: enabled, quiet: true });
  const { ev } = g;
  for (let i = 0; i < 300; i++) {
    await wait(150);
    if (ev("!!(window.FL_SPORTS_EVENTS && window.FL_SPORTS && window.FL_SPORTS_MORE && window.CONTENT_PACKS && window.CONTENT_PACKS.loaded().length >= 165)")) break;
  }
  await wait(500);
  const clean = () => ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} true");
  clean();

  ok(ev("!!window.FL_SPORTS_EVENTS && FL_SPORTS_EVENTS.ids.length === 13"), "sports-events pack loads with 13 sports");
  ok(ev("FL_SPORTS_EVENTS.archetypes.length === 30"), "30 event archetypes are registered");

  // Validate all 13 sports with their real names, skills, athletes and tournaments.
  const summary = ev(`(() => {
    const out = {};
    const specs = [["tennis", FL_SPORTS.data, FL_SPORTS.skills.map(x=>x[0]), FL_SPORTS.skills.map(x=>x[1])]];
    FL_SPORTS_MORE.ids.forEach((id) => { const d = FL_SPORTS_MORE.data.sports[id]; specs.push([id, d, FL_SPORTS_MORE.skills, d.skillLabels]); });
    specs.forEach(([id, def, skills, labels]) => {
      const raw = FL_SPORTS_EVENTS.raw(id, { name: def.name, skills, skillLabels: labels, athletes: (def.athletes || []).map(a => a.name), tournaments: (def.tournaments || []).map(t => t.name) });
      const titles = new Set(); const keys = new Set();
      let bad = 0, badChoice = 0, badFx = 0, minCh = 9, unfilled = 0;
      raw.forEach((e) => {
        titles.add(e.title); keys.add(e.key);
        if (!e.title || !e.lead || /[{}]/.test(e.title + e.lead)) bad++;
        minCh = Math.min(minCh, e.choices.length);
        e.choices.forEach((c) => {
          if (!c.label || !c.out) badChoice++;
          if (/[{}]/.test(c.label + c.out)) unfilled++;
          const vals = Object.values(c.fx || {}).filter((n) => typeof n === "number" && n !== 0);
          if (!vals.length) badFx++;
        });
      });
      out[id] = { count: raw.length, uniqueTitles: titles.size, uniqueKeys: keys.size, bad, badChoice, badFx, minCh, unfilled };
    });
    return out;
  })()`);
  const ids = ev("FL_SPORTS_EVENTS.ids");
  ids.forEach((id) => {
    const s = summary[id];
    ok(s && s.count === 300, id + ": 300 events (" + (s && s.count) + ")");
    ok(s && s.uniqueKeys === 300 && s.uniqueTitles === 300, id + ": 300 unique keys and titles (" + (s && s.uniqueTitles) + ")");
    ok(s && s.bad === 0 && s.unfilled === 0, id + ": no missing text or unresolved placeholders");
    ok(s && s.minCh >= 2 && s.badChoice === 0 && s.badFx === 0, id + ": every event has 2+ actions with consequence and effects");
  });

  // Integration: Tennis event runs through FL_SPORTS.runEvent and applies effects.
  ev("state.age = 23; state.dead = false; state.prison = null; state.money = 50000; state.job = null; state.sportsCareers = {}; FL_SPORTS.start(); true");
  await wait(200);
  clean();
  const beforeT = ev("(() => { const c = FL_SPORTS.state(); return { rp: c.rankPoints, serve: c.stats.serve, money: Number(state.money) }; })()");
  const rawT = ev("FL_SPORTS_EVENTS.raw('tennis', { name: FL_SPORTS.data.name, skills: FL_SPORTS.skills.map(x=>x[0]), skillLabels: FL_SPORTS.skills.map(x=>x[1]), athletes: (FL_SPORTS.data.athletes||[]).map(a=>a.name), tournaments: (FL_SPORTS.data.tournaments||[]).map(t=>t.name) })[0]");
  ev("window.__evtDone = false; window.__evtRet = FL_SPORTS.runEvent('sp_tennis_0_0', () => { window.__evtDone = true; }); true");
  await wait(120);
  ok(ev("window.__evtRet && window.__evtRet.key === 'sp_tennis_0_0' && window.__evtRet.title === " + JSON.stringify(rawT.title)), "Tennis: new event runs with its own title (" + rawT.title + ")");
  ok(ev(`!!document.querySelector('.ev-btn[data-c="0"]') && document.querySelector('.ev-btn[data-c="0"]').textContent === ${JSON.stringify(rawT.choices[0].label)}`), "Tennis: event card shows the new action label");
  ev(`document.querySelector('.ev-btn[data-c="0"]').click(); true`);
  await wait(150);
  const afterT = ev("(() => { const c = FL_SPORTS.state(); return { rp: c.rankPoints, serve: c.stats.serve, money: Number(state.money), done: !!window.__evtDone, log: c.eventsLog[c.eventsLog.length - 1] && c.eventsLog[c.eventsLog.length - 1].key }; })()");
  ok(afterT.done && afterT.log === "sp_tennis_0_0", "Tennis: choosing the action finishes the event");
  ok(afterT.rp > beforeT.rp, "Tennis: rank points benefit applied (" + beforeT.rp + " -> " + afterT.rp + ")");
  ok(afterT.serve > beforeT.serve, "Tennis: skill benefit applied (serve " + beforeT.serve + " -> " + afterT.serve + ")");
  ok(afterT.money < beforeT.money, "Tennis: money consequence applied (" + beforeT.money + " -> " + afterT.money + ")");
  clean();

  // Integration: more sports (Baseball) and pool count.
  ev("state.age = 23; state.dead = false; state.prison = null; state.money = 50000; state.job = null; state.sportsCareers = {}; FL_SPORTS_MORE.start('baseball'); true");
  await wait(120);
  clean();
  ok(ev("Object.keys(FL_SPORTS_MORE.events(FL_SPORTS_MORE.data.sports.baseball)).filter(k=>k.startsWith('sp_')).length === 300"), "Baseball: eventsFor includes 300 new events");
  ok(ev("Object.keys(FL_SPORTS_MORE.events(FL_SPORTS_MORE.data.sports.f1)).filter(k=>k.startsWith('sp_')).length === 300"), "F1: eventsFor includes 300 new events");
  const beforeB = ev("(() => { const c = FL_SPORTS_MORE.state('baseball'); return { rp: c.rankPoints, power: c.stats.power, money: Number(state.money) }; })()");
  const rawB = ev("FL_SPORTS_EVENTS.raw('baseball', { name: FL_SPORTS_MORE.data.sports.baseball.name, skills: FL_SPORTS_MORE.skills, skillLabels: FL_SPORTS_MORE.data.sports.baseball.skillLabels, athletes: (FL_SPORTS_MORE.data.sports.baseball.athletes||[]).map(a=>a.name), tournaments: (FL_SPORTS_MORE.data.sports.baseball.tournaments||[]).map(t=>t.name) })[0]");
  ev("window.__evtDone2 = false; window.__evtRet2 = FL_SPORTS_MORE.runEvent('baseball', 'sp_baseball_0_0', () => { window.__evtDone2 = true; }); true");
  await wait(120);
  ok(ev("window.__evtRet2 && window.__evtRet2.key === 'sp_baseball_0_0' && window.__evtRet2.title === " + JSON.stringify(rawB.title)), "Baseball: new event runs with its own title (" + rawB.title + ")");
  ev(`document.querySelector('.ev-btn[data-c="0"]').click(); true`);
  await wait(150);
  const afterB = ev("(() => { const c = FL_SPORTS_MORE.state('baseball'); return { rp: c.rankPoints, power: c.stats.power, money: Number(state.money), done: !!window.__evtDone2 }; })()");
  ok(afterB.done && afterB.rp > beforeB.rp, "Baseball: rank points benefit applied (" + beforeB.rp + " -> " + afterB.rp + ")");
  ok(afterB.power > beforeB.power, "Baseball: skill benefit applied (power " + beforeB.power + " -> " + afterB.power + ")");
  ok(afterB.money < beforeB.money, "Baseball: money consequence applied (" + beforeB.money + " -> " + afterB.money + ")");
  clean();

  console.log(fails ? "SPORTS_EVENTS FAILS=" + fails : "SPORTS_EVENTS TODO OK");
  g.close();
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
