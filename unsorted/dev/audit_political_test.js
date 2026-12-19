// Regression test: political career lifecycle, race with content-pack loading, saving/reloading in office.
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => {
  if (!c) fails++;
  console.log((c ? "  ok   " : "  FAIL ") + m);
};

async function bootPacks(ids, opts = {}) {
  const enabled = {};
  for (const id of allModIds()) enabled[id] = false;
  for (const id of ids) enabled[id] = true;
  const g = await boot({ modsEnabled: enabled, quiet: true, ...opts });
  for (let i = 0; i < 120; i++) {
    await wait(150);
    if (g.w.FL_SAVES && ids.every((id) => g.ev(`!!window.${{ "political-career": "FL_POLITICS", "special-life": "FL_SPECIAL_LIFE" }[id]}`))) break;
  }
  await wait(500);
  return g;
}

(async () => {
  // ---------------------------------------------------------------- full lifecycle
  let g = await bootPacks(["political-career", "special-life"]);
  let ev = g.ev;
  ok(ev("FL_CAREERS && FL_CAREERS.base === true"), "special-life no longer overwrites the full career rule list");
  ev(`(state.age=25, state.birthYear=1995, state.job={t:"Cashier",c:"Retail",emp:"Corner Store",pay:22000,perf:65,yrs:2,icon:"emoji/1f4bc.png"}, state.money=50000, true)`);
  ev("openOccupation()");
  await wait(150);
  ok(ev(`(()=>{const b=document.querySelector('[data-pack="politician"]'); return !!b && !b.classList.contains("dis")})()`), "Politician row is enabled in Occupation");
  ev(`document.querySelector('[data-pack="politician"]').click()`);
  await wait(150);
  ok(ev("sTitle.textContent") === "POLITICS", "Politician row opens Politics");
  ev('document.getElementById("pStart").click()');
  await wait(150);
  ev('document.getElementById("socGo").click()');
  await wait(450);
  ev(`(()=>{const i=document.getElementById("pCampName"); i.value="Audit Campaign"; document.getElementById("pCampGo").click(); return true})()`);
  await wait(550);
  ev(`document.querySelector('#ev [data-c="0"]').click()`);
  await wait(550);
  ok(ev("state.politics && state.politics.candidate && state.politics.candidate.rank === 0"), "candidacy is created");
  ev("sBack.onclick()");
  await wait(200);
  ok(ev("sTitle.textContent") === "OCCUPATION" && ev(`(()=>{const b=document.querySelector('[data-pack="politician"]'); return !!b && !b.classList.contains("dis") && b.onclick && /Candidate/.test(b.textContent)})()`), "after accepting candidacy the row stays clickable and shows the campaign");
  ev(`document.querySelector('[data-pack="politician"]').click()`);
  await wait(150);
  ok(ev("sTitle.textContent") === "POLITICS" && /My Campaign/.test(ev("sList.textContent")), "candidate can open the campaign tab again");

  // win the election
  ev("Object.assign(state.politics, { approval: 100, funds: 200000, party: 0 }); FL_POLITICS.election(0); true");
  await wait(600);
  ok(ev("state.politics.active === true && state.job && state.job.politician === true"), "winning the election installs the political office job");
  ok(ev("sTitle.textContent") === "OCCUPATION" || ev("sTitle.textContent") === "POLITICS", "navigation title is valid after the election card");
  // annual tick in office must not throw or clear the office
  const started = Date.now();
  ev("FL_POLITICS.tick(); true");
  ok(ev("state.politics.active === true && state.job && state.job.politician === true && Date.now() - " + started + " < 3000"), "political year tick keeps the office state valid");
  ev(`(()=>{state.age=26; state.politics.termEnd=2000; return true})()`);
  ev("FL_POLITICS.tick(); true");
  await wait(500);
  ok(ev("state.politics.active === true && state.job && state.job.politician === true"), "a re-election tick can keep the office");
  // occupation and politics both remain reachable
  ev("openOccupation()");
  await wait(150);
  ok(ev(`(()=>{const b=document.querySelector('[data-pack="politician"]'); return !!b && !b.classList.contains("dis")})()`), "Politician row stays enabled while holding office");
  ev(`document.querySelector('[data-pack="politician"]').click()`);
  await wait(150);
  ok(ev("sTitle.textContent") === "POLITICS" && /My Office/.test(ev("sList.textContent")), "office tab opens from Occupation while holding office");

  // save and reload while in office
  const saved = await ev("FL_SAVES.save()");
  ok(saved === true, "saving while holding a political office succeeds");
  const record = await ev(`new Promise((res, rej) => FL_SAVES.dbDo("readonly", (s) => s.get(state.lifeId)).then((r) => res(!!(r && r.state && r.state.politics && r.state.politics.active && r.state.job && r.state.job.politician)), rej))`);
  ok(record === true, "saved record contains the active political office and job");
  g.close();

  // reload with the same storage and database
  g = await bootPacks(["political-career", "special-life"], { storage: g.mem, idb: g.idb, pick: null });
  ev = g.ev;
  for (let i = 0; i < 60; i++) {
    await wait(150);
    if (ev("state.lifeId && state.politics && state.politics.active")) break;
  }
  ok(ev("!!(state.lifeId && state.politics && state.politics.active && state.job && state.job.politician)"), "political office is restored after a reload");
  ev("openOccupation()");
  await wait(200);
  ok(ev(`(()=>{const b=document.querySelector('[data-pack="politician"]'); return !!b && !b.classList.contains("dis")})()`), "Politician row is enabled after reload");
  ev(`document.querySelector('[data-pack="politician"]').click()`);
  await wait(150);
  ok(ev("sTitle.textContent") === "POLITICS" && /My Office/.test(ev("sList.textContent")), "restored office screen opens after reload");
  // resign
  ev('document.getElementById("pResign").click()');
  await wait(150);
  ev(`(()=>{const b=document.querySelector('.ios-box [data-y="1"]') || document.querySelector('.ios-box button:last-child'); if (b) b.click(); return !!b})()`);
  await wait(350);
  ok(ev("state.politics.active === false && !state.job"), "resigning clears the office and job");
  g.close();

  // ---------------------------------------------------------------- content-pack load race
  const race = await boot({ modsEnabled: (() => { const e = {}; for (const id of allModIds()) e[id] = false; return e; })(), quiet: true });
  for (let i = 0; i < 80; i++) {
    await wait(150);
    if (race.w.FL_SAVES) break;
  }
  await wait(300);
  race.ev("openOccupation()");
  await wait(100);
  // the politician pack arrives after Occupation was already opened once
  race.ev(`(()=>{const s=document.createElement('script'); s.src='../mod/content-packs/politician.js?v=6'; document.head.append(s); return true})()`);
  for (let i = 0; i < 60; i++) {
    await wait(150);
    if (race.w.FL_POLITICS) break;
  }
  await wait(300);
  race.ev("openOccupation()");
  await wait(150);
  const raceRow = race.ev(`(()=>{const b=document.querySelector('[data-pack="politician"]'); return b ? {dis:b.classList.contains("dis"), text:b.textContent.slice(0,40)} : null})()`);
  ok(race.w.FL_POLITICS && raceRow && raceRow.dis === false, "Politician row becomes enabled after a late pack load (no stale menu chain)");
  race.ev(`document.querySelector('[data-pack="politician"]').click()`);
  await wait(150);
  ok(race.ev("sTitle.textContent") === "POLITICS", "late-loaded Politics screen opens from the Occupation row");
  race.close();

  console.log(fails ? `\n${fails} FAILED` : "\nALL OK");
  process.exit(fails ? 1 : 0);
})();
