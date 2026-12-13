// nfl_career_test.js (vm, sin jsdom) - NFL Career pack: schedule formula, league sim, careers for every position, events
// Run from unsorted/:  node dev/nfl_career_test.js | grep -i "FAIL\|TODO\|FALLAS"
const path = require("path");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } };
(async () => {
  const vm = require("vm"), fs = require("fs");
  const w = { console, Math, Date, JSON, Object, Array, String, Number, Set, Promise, isNaN };
  w.window = w; w.document = { getElementById: () => ({ addEventListener() {} }), body: null };
  w.global = w; vm.createContext(w);
  const dom = { getInternalVMContext: () => w };
  const mk = (age) => ({ age, birthYear: 2026 - age, money: 1000000, dead: false, job: null, name: "Test", gender: "m", country: "us", stats: { Health: 75, Smarts: 65, Happiness: 60 } });
  w.state = mk(14);
  w.cur = () => "$"; w.usd = (n) => "$" + Math.round(n).toLocaleString("en-US"); w.play = () => {}; w.say = () => {}; w.renderStats = () => {};
  w.CHEV = ""; w.BACK_ICON = "<"; w.screen = { classList: { add() {}, remove() {}, contains() { return false; } } };
  w.sTitle = { textContent: "" }; w.sSub = { style: {} }; w.sBack = { innerHTML: "", onclick: null };
  w.sList = { innerHTML: "", scrollTop: 0, querySelectorAll: () => [], querySelector: () => null, insertAdjacentHTML() {} };
  w.openSpecialCareers = () => {};
  const cards = []; w.jCard = (o) => { cards.push(o); }; w.notice = (t, b, cb) => { if (typeof cb === "function") cb(); };
  w.setTimeout = (f) => { try { f(); } catch (e) {} return 0; };
  let rndPick = false;
  const drain = (limit = 80000) => {
    let n = 0;
    while (cards.length && n++ < limit) {
      const c = cards.shift();
      try {
        if (c.choices && c.choices.length) {
          // never pick "Retire"/"Walk away" labels so careers last; otherwise random
          const okc = c.choices.filter((x) => !/^(Retire|Walk away|Not now|Hit the market)/.test(String(x[0])));
          const arr = okc.length ? okc : c.choices;
          (rndPick ? arr[Math.floor(Math.random() * arr.length)] : arr[0])[1]();
        } else if (typeof c.ok === "function") c.ok();
      } catch (e) { fails++; console.log("FAIL card " + c.title + ": " + e.message + " " + (e.stack || "").split("\n")[1]); }
    }
  };
  const load = (f) => vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", "..", "mod", "content-packs", f), "utf8"), dom.getInternalVMContext(), { filename: f });
  load("nfl-data.js"); load("nfl-events.js");
  ok(!w.FL_NFL_MINI, "no NFL minigames");
  load("nfl.js");
  ok(!!w.FL_NFL, "FL_NFL loaded");
  const A = w.FL_NFL.api;
  const D = w.FL_NFL_DATA;
  ok(D.teams.length === 32, "32 teams");
  ok(D.superBowls.length === 60, "60 super bowls");
  ok(w.FL_NFL_EV.length >= 40, "events >= 40, got " + w.FL_NFL_EV.length);
  w.FL_NFL_EV.forEach((e) => {
    ok(e.c && e.c.length === 2, "event " + e.id + " has 2 choices");
    ok(e.st && e.st.length, "event " + e.id + " has stages");
    try { e.d({ pos: "QB", age: 20, collegeYr: 1, pickNo: 5, ovr: 80, yrsPro: 4, concussions: 2, contract: {} }); } catch (er) { ok(false, "event " + e.id + " d() " + er.message); }
  });

  // --- schedule formula, 12 consecutive years
  A.begin("QB"); drain();
  for (let y = 2026; y < 2040; y++) {
    w.state.age = y - 2000; w.state.birthYear = 2000;
    const lg = A.league();
    const g = A.buildSchedule(y);
    ok(g.length === 272, `schedule ${y} has ${g.length} games`);
    const cnt = {}, home = {};
    g.forEach((x) => { ok(x.h !== x.a, "self game"); cnt[x.h] = (cnt[x.h] || 0) + 1; cnt[x.a] = (cnt[x.a] || 0) + 1; home[x.h] = (home[x.h] || 0) + 1; });
    D.teams.forEach((t) => { if (cnt[t.abbr] !== 17) ok(false, `${y} ${t.abbr} plays ${cnt[t.abbr]}`); if (home[t.abbr] < 7 || home[t.abbr] > 10) ok(false, `${y} ${t.abbr} home ${home[t.abbr]}`); });
    // division rivals twice
    const key = (a, b) => [a, b].sort().join("-");
    const pc = {};
    g.forEach((x) => { const k = key(x.h, x.a); pc[k] = (pc[k] || 0) + 1; });
    Object.keys(pc).forEach((k) => { const [a, b] = k.split("-"); const same = D.teams.find((t) => t.abbr === a).div === D.teams.find((t) => t.abbr === b).div; if (same ? pc[k] !== 2 : pc[k] !== 1) ok(false, `${y} pair ${k} x${pc[k]} same=${same}`); });
  }

  // --- league sim
  for (let i = 0; i < 40; i++) {
    const r = A.simSeason("KC", 0);
    const lg = A.league();
    const tw = D.teams.reduce((s, t) => s + lg[t.abbr].w, 0), tl = D.teams.reduce((s, t) => s + lg[t.abbr].l, 0);
    ok(tw === 272 && tl === 272, `wins ${tw} losses ${tl}`);
    ok(r.seeds.AFC.length === 7 && r.seeds.NFC.length === 7, "7 seeds per conference");
    ok(new Set([...r.seeds.AFC, ...r.seeds.NFC]).size === 14, "14 distinct playoff teams");
    ok(!!r.champ && r.champ !== r.sbLoser, "champion and finalist");
    const wins = r.rounds[r.champ];
    ok(wins === 3 || wins === 4, "champion wins 3-4 playoff games: " + wins);
    ok(TEAMCONF(r.sb.a) !== TEAMCONF(r.sb.b), "super bowl is AFC vs NFC");
    const kcg = r.games.length;
    ok(kcg === 17, "your team has 17 games: " + kcg);
    ok(new Set(r.games.map((x) => x.wk)).size === 17 && Math.max(...r.games.map((x) => x.wk)) <= 18, "17 distinct weeks within 18");
  }
  function TEAMCONF(a) { return D.teams.find((t) => t.abbr === a).conf; }

  // --- money formulas
  ok(A.PICKSAL(1) > 14000000 && A.PICKSAL(1) < 14400000, "pick 1 salary " + A.PICKSAL(1));
  ok(Math.abs(A.PICKSAL(32) - 4040000) < 400000, "pick 32 salary " + A.PICKSAL(32));
  ok(A.PICKSAL(257) >= 1090000, "pick 257 floor");
  ok(A.FASAL(99, "QB") <= 64000000 && A.FASAL(40, "QB") >= 1300000, "FASAL bounds");
  ok(A.roundOf(1) === 1 && A.roundOf(32) === 1 && A.roundOf(33) === 2 && A.roundOf(257) === 7, "roundOf");

  // --- full careers for every position
  const POS = Object.keys(A.W);
  const startAges = [14, 14, 17, 19, 23];
  let draftSlots = [], pros = 0, retires = 0, hofs = 0;
  for (const pos of POS) {
    for (let k = 0; k < startAges.length; k++) {
      rndPick = k % 2 === 1;
      w.state = mk(startAges[k]);
      w.state.nfl = undefined;
      cards.length = 0;
      try { A.begin(pos); drain(); } catch (e) { fails++; console.log(`FAIL start ${pos}: ${e.message}`); continue; }
      let maxPro = 0;
      for (let yrs = 0; yrs < 26; yrs++) {
        w.state.age++;
        try { w.FL_NFL.tick(); drain(); } catch (e) { fails++; console.log(`FAIL ${pos} age ${w.state.age}: ${e.message} ${(e.stack || "").split("\n")[1]}`); break; }
        const n = w.state.nfl;
        if (!n) break;
        const o = w.FL_NFL.ovr();
        ok(o >= 15 && o <= 99, `${pos} ovr ${o}`);
        Object.keys(n.sk).forEach((s) => ok(n.sk[s] >= 15 && n.sk[s] <= 100, `${pos} skill ${s}=${n.sk[s]}`));
        if (n.pickNo) draftSlots.push(n.pickNo);
        if (n.pickNo) ok(n.pickNo >= 1 && n.pickNo <= 257, "pick range " + n.pickNo);
        if (n.stage === "pro" && n.contract && n.active && !n.retired) {
          pros++;
          ok(n.contract.sal > 0 && n.contract.apy >= 800000, `${pos} contract apy ${n.contract.apy}`);
          ok(n.contract.yrs >= 0 && n.contract.yrs <= 6, "contract yrs " + n.contract.yrs);
          ok(w.state.job && w.state.job.nfl && w.state.job.athlete, "job synced");
        }
        n.seasons.filter((s) => s.w != null).forEach((s) => { ok(s.g >= 0 && s.g <= 17, "games " + s.g); ok(s.w + s.l === 17, "record " + s.w + "-" + s.l); });
        if (n.retired) { retires++; break; }
      }
      const n = w.state.nfl;
      if (n && !n.retired && n.active) { cards.length = 0; A.retireCard(n, true); drain(); }
      if (n && n.retired) {
        ok(!(w.state.job && w.state.job.nfl), "job cleared on retire");
        // hall of fame vote 5 years later
        w.state.age += 6; A.hofCheck(); drain();
        if (n.legacy && n.legacy.voted) { ok(typeof n.legacy.hof === "boolean", "hof boolean"); if (n.legacy.hof) hofs++; }
      }
    }
  }
  ok(draftSlots.length > 0 && Math.min(...draftSlots) >= 0, "picks recorded");
  ok(pros > 100, "pro seasons simulated: " + pros);

  // --- every event runs from both choices
  w.state = mk(25); w.state.nfl = undefined; A.begin("QB"); drain();
  const n = w.state.nfl; n.stage = "pro"; n.yrsPro = 5; n.team = "KC"; n.contract = { yrs: 2, apy: 5e6, sal: 4e6, gross: 5e6, bonus: 1e6, fee: 1e5, kind: "Contract", rookie: true, guaranteed: 0.4 }; n.school = "Alabama"; n.collegeYr = 1; n.pickNo = 20; n.pres = 70;
  for (const e of w.FL_NFL_EV) {
    for (let c = 0; c < 2; c++) {
      n.active = true; n.retired = false; n.stage = e.st[0] === "hs" ? "hs" : e.st[0] === "college" ? "college" : "pro";
      cards.length = 0;
      try { w.FL_NFL.eventNow(e.id); const cd = cards.shift(); cd.choices[c][1](); drain(); } catch (er) { fails++; console.log(`FAIL event ${e.id}[${c}]: ${er.message}`); }
    }
  }
  // --- decisive moments are play-call decisions (no minigames): every position, every choice
  let wins = 0, tot = 0;
  for (const pos of Object.keys(A.POSN)) {
    n.pos = pos;
    for (let c = 0; c < 3; c++) {
      cards.length = 0; let got = null;
      try {
        A.clutch(n, "Super Bowl", "The final drive.", 0.5, (win) => { got = win; });
        const cd = cards.shift();
        ok(cd && cd.choices && cd.choices.length === 3, "clutch " + pos + " has 3 choices");
        cd.choices[c][1](); drain();
        ok(typeof got === "boolean", "clutch " + pos + "[" + c + "] resolves");
        tot++; if (got) wins++;
      } catch (er) { fails++; console.log("FAIL clutch " + pos + "[" + c + "]: " + er.message); }
    }
  }
  ok(wins > 0 && wins < tot, "clutch outcomes vary: " + wins + "/" + tot);
  console.log(`pro seasons ${pros}, retired ${retires}, HOF ${hofs}`);
  console.log(fails ? fails + " FALLAS" : "TODO OK");
  process.exit(fails ? 1 : 0);
})();
