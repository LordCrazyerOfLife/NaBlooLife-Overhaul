// track_career_test.js (vm, sin jsdom) - Track & Field Career pack
// Run from unsorted/:  node dev/track_career_test.js | grep -i "FAIL\|TODO\|FALLAS"
const path = require("path"), vm = require("vm"), fs = require("fs");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } };
const w = { console, Math, Date, JSON, Object, Array, String, Number, Set, Promise, isNaN, isFinite };
w.window = w; w.document = { getElementById: () => ({ addEventListener() {} }), body: null }; w.global = w;
vm.createContext(w);
const mk = (age, g) => ({ age, birthYear: 2026 - age, money: 100000, dead: false, job: null, name: "Test", gender: g || "m", country: "us", stats: { Health: 75, Smarts: 65, Happiness: 60 } });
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
        const okc = c.choices.filter((x) => !/^(Retire|Not now|Back|Cancel|Decline|Pass|Finish college|Stay)/.test(String(x[0])));
        const arr = okc.length ? okc : c.choices;
        (rndPick ? arr[Math.floor(Math.random() * arr.length)] : arr[0])[1]();
      } else if (typeof c.ok === "function") c.ok();
    } catch (e) { fails++; console.log("FAIL card " + c.title + ": " + e.message + " " + (e.stack || "").split("\n")[1]); }
  }
};
const load = (f) => vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", "..", "mod", "content-packs", f), "utf8"), w, { filename: f });
load("track-data.js"); load("track-events.js"); load("track-mini.js");
w.FL_TRACK_MINI.auto = true;
load("track.js");
ok(!!w.FL_TRACK, "FL_TRACK loaded");
const A = w.FL_TRACK.api, D = w.FL_TRACK_DATA;
ok(D.events.length === 27, "27 events incl. both multis and the 2 indoor twins, got " + D.events.length);
ok(D.ranks.length === 10, "10 career ranks");
ok(w.FL_TRACK_EV.length >= 25, "events >= 25, got " + w.FL_TRACK_EV.length);
w.FL_TRACK_EV.forEach((e) => { ok(e.c && e.c.length === 2 && e.st.length, "event shape " + e.id); try { e.d({ evName: "100m", rival: { name: "X" } }); } catch (er) { ok(false, "event d() " + e.id); } });

// --- mark curve: s=1 is the record, s=0.3 the average high schooler, monotonic, formats sane
D.events.forEach((e) => ["m", "w"].forEach((g) => {
  if (e.only && e.only !== g) return;
  const wr = e.wr[g], hs = e.hs[g];
  const m1 = A.markFromS(e, g, 1), m3 = A.markFromS(e, g, 0.3), m8 = A.markFromS(e, g, 0.8), m0 = A.markFromS(e, g, 0);
  ok(Math.abs(m1 - wr) / wr < 1e-9, `${e.id}${g} s=1 is WR`);
  ok(Math.abs(m3 - hs) / hs < 1e-9, `${e.id}${g} s=.3 is hs avg ${m3} vs ${hs}`);
  ok(A.better(e, m8, m3) && A.better(e, m1, m8) && A.better(e, m3, m0), `${e.id}${g} monotonic`);
  ok(A.better(e, A.markFromS(e, g, 1.05), wr), `${e.id}${g} s>1 beats WR`);
  ok(/\S/.test(A.fmtMark(e, m8)), "fmt " + e.id);
  const eliteGap = Math.abs(m8 - wr) / wr;
  ok(eliteGap < 0.12, `${e.id}${g} elite (s=.8) within 12% of WR: ${eliteGap}`);
}));
const e100 = A.EVT("100"), eMar = A.EVT("MAR");
ok(A.fmtMark(e100, 9.58) === "9.58", "fmt 100");
ok(A.fmtMark(A.EVT("800"), 100.91) === "1:40.91", "fmt 800 " + A.fmtMark(A.EVT("800"), 100.91));
ok(A.fmtMark(eMar, 7235) === "2:00:35", "fmt marathon " + A.fmtMark(eMar, 7235));
ok(A.fmtMark(A.EVT("DEC"), 8500) === "8,500 pts" || /8.?500 pts/.test(A.fmtMark(A.EVT("DEC"), 8500)), "fmt decathlon");
ok(A.rankOf(0.97, "pro") <= 3 && A.rankOf(0.5, "pro") > 500 && A.rankOf(0.8, "pro") < A.rankOf(0.7, "pro"), "rank curve");
ok(A.calendar(2028).oly && !A.calendar(2028).wc && A.calendar(2027).wc && !A.calendar(2027).oly && !A.calendar(1944).oly && A.calendar(2026).dl && !A.calendar(2005).dl, "calendar");

// --- full careers: every event, both genders, several start ages
let seasons = 0, medalsSeen = 0, wrs = 0, natch = 0, worldch = 0, oly = 0, legend = 0, hof = 0, retires = 0, nCareers = 0;
const startAges = [14, 14, 17, 19, 22];
for (const g of ["m", "w"]) {
  for (const e of D.events) {
    if (e.only && e.only !== g) continue;
    for (let k = 0; k < startAges.length; k++) {
      const age0 = startAges[k];
      const stage = age0 <= 17 ? "hs" : age0 <= 21 ? "college" : "pro";
      if (!A.availEv({ g }, e, stage)) continue;
      rndPick = k % 2 === 1;
      w.state = mk(age0, g); w.state.track = undefined; cards.length = 0; nCareers++;
      try { A.begin(e.id, g); drain(); } catch (er) { fails++; console.log(`FAIL start ${e.id}${g}: ${er.message}`); continue; }
      for (let y = 0; y < 26; y++) {
        w.state.age++;
        try { w.FL_TRACK.tick(); drain(); } catch (er) { fails++; console.log(`FAIL ${e.id}${g} age ${w.state.age}: ${er.message} ${(er.stack || "").split("\n")[1]}`); break; }
        const n = w.state.track;
        if (!n) break;
        const o = w.FL_TRACK.ovr();
        ok(o >= 5 && o <= 100, `${e.id} ovr ${o}`);
        Object.keys(n.sk).forEach((s) => ok(n.sk[s] >= 15 && n.sk[s] <= 100, `${e.id} skill ${s}=${n.sk[s]}`));
        Object.keys(n.pbs).forEach((id) => { const ev = A.EVT(id) || D.relays.find((r) => r.id === id); const m = n.pbs[id].mark; ok(isFinite(m) && m > 0, `pb finite ${id}`); ok(m <= ev.hs[g] * 2.5 && m >= ev.wr[g] * 0.6 || ev.kind !== "time", `pb range ${id} ${m}`); });
        ok(A.rankIdx(n) >= 0 && A.rankIdx(n) <= 9, "rankIdx");
        if (n.stage === "pro" && n.active && n.contract) ok(w.state.job && w.state.job.track && w.state.job.athlete, "pro job synced");
        if (n.retired) { retires++; break; }
      }
      const n = w.state.track;
      if (n) {
        seasons += n.seasons.length;
        const m = n.medals;
        medalsSeen += m.oly.g + m.oly.s + m.oly.b + m.wc.g + m.wc.s + m.wc.b;
        wrs += n.wrCount || 0; if (n.ach.natChamp) natch++; if (n.ach.worldChamp) worldch++; if (n.ach.olympian) oly++;
        if (A.rankIdx(n) === 9) legend++;
        if (n.active && !n.retired) { cards.length = 0; A.retireCard(n, true); drain(); }
        if (n.retired) { ok(!(w.state.job && w.state.job.track), "job cleared"); w.state.age += 6; A.hofCheck(); drain(); if (n.legacy && n.legacy.hof) hof++; }
      }
    }
  }
}
ok(nCareers > 100, "careers simulated " + nCareers);

// --- every event runs from both choices
w.state = mk(25); w.state.track = undefined; A.begin("100", "m"); drain();
const n = w.state.track; n.stage = "pro"; n.proYears = 5; n.fame = 60; n.collegeYr = 2;
for (const e of w.FL_TRACK_EV) for (let c = 0; c < 2; c++) {
  n.active = true; n.retired = false; n.stage = e.st[0] === "hs" ? "hs" : e.st[0] === "college" ? "college" : "pro";
  cards.length = 0;
  try { w.FL_TRACK.eventNow(e.id); const cd = cards.shift(); cd.choices[c][1](); drain(); } catch (er) { fails++; console.log(`FAIL event ${e.id}[${c}]: ${er.message}`); }
}

// --- elite 100m sprinter at peak: should be able to win Worlds and sometimes set records
w.state = mk(26); w.state.track = undefined; A.begin("100", "m"); drain();
const t = w.state.track; Object.keys(t.sk).forEach((k) => (t.sk[k] = 97)); t.pot = 99; t.fit = 100; t.stage = "pro"; t.collegeYr = 4; t.exp["100"] = 9;
const sc = A.evScore(t, e100);
ok(sc > 0.93, "elite score " + sc);
let wrN = 0, winN = 0; const T = 400;
for (let i = 0; i < T; i++) { const r = A.resolve(t, e100, A.MEETS.wc, 50, 0); if (r.win) winN++; if (r.mark < 9.58) wrN++; }
console.log(`elite 100m: score ${sc.toFixed(3)}, world titles ${winN}/${T}, WR-beating marks ${wrN}/${T}`);
ok(winN / T > 0.3, "elite sprinter wins Worlds often: " + winN / T);
ok(wrN / T < 0.5, "WR not trivially common: " + wrN / T);
w.state = mk(15); w.state.track = undefined; A.begin("100", "m"); drain();
const hsn = w.state.track; hsn.sk.spd = 40; hsn.sk.acc = 40; hsn.sk.pwr = 40; hsn.sk.tec = 40; hsn.sk.men = 40;
let wins = 0; for (let i = 0; i < 300; i++) if (A.resolve(hsn, e100, A.MEETS.wc, 50, 0).win) wins++;
ok(wins / 300 < 0.01, "a weak teenager does not win Worlds: " + wins / 300);

// --- the place you finish on the track is the place on the result card (field passed to the minigame)
{
  const wk = w.state.track; // an elite sprinter from the block above
  for (const ev of [A.EVT("100"), A.EVT("800"), A.EVT("LJ"), A.EVT("110H")]) {
    for (let p = 1; p <= 8; p++) {
      const field = A.mkField(wk, ev, A.MEETS.nat, 7);
      const r = A.resolve(wk, ev, A.MEETS.nat, 50, 0, { field, mg: { place: p, of: 8 } });
      ok(r.place === p, `${ev.id}: minigame place ${p} -> result place ${r.place}`);
      ok(r.all.length === 8 && r.all[p - 1].you, "you sit at your place in the table");
      for (let i = 1; i < r.all.length; i++) ok(!A.better(ev, r.all[i].mark, r.all[i - 1].mark), `${ev.id} p${p}: marks stay in order at row ${i + 1}`);
    }
  }
  const field2 = A.mkField(wk, A.EVT("100"), A.MEETS.nat, 7);
  const r2 = A.resolve(wk, A.EVT("100"), A.MEETS.nat, 50, 0, { field: field2, mg: { place: 1, of: 5 } });
  ok(r2.place >= 1 && r2.all.length === 8, "a minigame with another field size is ignored (falls back to the sim)");
  // a weak athlete that the sim puts near the back stays at the back when the track says so
  const weak = JSON.parse(JSON.stringify(wk)); Object.keys(weak.sk).forEach((k) => (weak.sk[k] = 30));
  const fl = A.mkField(weak, A.EVT("100"), A.MEETS.nat, 7);
  ok(A.resolve(weak, A.EVT("100"), A.MEETS.nat, 50, 0, { field: fl, mg: { place: 7, of: 8 } }).place === 7, "weak athlete 7th on the track is 7th on the card");
}
// --- the minigame itself: with the real field passed in, the lanes ARE the field and the place comes back (headless bot, no DOM)
{
  const M = w.FL_TRACK_MINI;
  const race = (ev, ovr, rivals) => {
    const S = { s: Math.min(1, Math.max(0, (ovr - 20) / 79)), hard: 0, attempts: 1, flash() {}, dim() {}, rivals };
    const G = M._make(ev, S);
    let t = 0, ft = 0, side = 0; const dt = 1 / 60;
    if (G.start) G.start();
    while (!G.done && t < 120) { t += dt; ft += dt; if (t > 3.2 && ft > 0.1) { ft = 0; G.down(side ? "R" : "L"); G.up(side ? "R" : "L"); side = 1 - side; } G.update(dt); }
    return { place: G.place, of: G.of };
  };
  for (const ev of ["100", "400"]) {
    const avg = (f) => { let t = 0, last = null; for (let i = 0; i < 12; i++) { last = f(); t += last.place; } return [t / 12, last]; };
    const [wp, wl] = avg(() => race(ev, 50, Array(7).fill(30))), [sp, sl] = avg(() => race(ev, 50, Array(7).fill(95))), none = race(ev, 50, null);
    ok(wl.of === 8 && sl.of === 8, ev + ": 8 lanes when the field is passed in");
    ok(wp <= 3, ev + ": a decent run against a weak field finishes up front, avg place " + wp.toFixed(1));
    ok(sp >= 7, ev + ": the same run against a stacked field finishes at the back, avg place " + sp.toFixed(1));
    ok(none.of === 5, ev + ": without a field it keeps the old 5-lane race");
  }
}
// --- scholarships and pro contracts have to be earned
{
  const mkA = (v, age) => { w.state = mk(age); w.state.track = undefined; cards.length = 0; A.begin("100", "m"); drain(); const x = w.state.track; Object.keys(x.sk).forEach((k) => (x.sk[k] = v)); x.exp["100"] = 9; x.hype = 0; x.fame = 0; x.fit = 70; x.stage = "hs"; cards.length = 0; return x; };
  let x = mkA(25, 17); A.collegeOffers(() => {}); ok(cards[0] && cards[0].title === "No scholarship offers", "weak athlete: no scholarship, got " + (cards[0] && cards[0].title));
  ok(cards[0].choices.length === 2 && /Walk on/.test(cards[0].choices[0][0]), "weak athlete can walk on");
  cards[0].choices[0][1](); ok(x.walkOn === true && x.school === "Metro Community College" && x.ach.college, "walking on puts you at the community college"); cards.length = 0;
  x = mkA(25, 17); A.collegeOffers(() => {}); cards[0].choices[1][1](); ok(x.retired === true, "weak athlete can stop competing"); cards.length = 0;
  x = mkA(80, 17); A.collegeOffers(() => {}); ok(cards[0] && cards[0].title === "Scholarship offers" && cards[0].choices.length >= 3, "strong athlete gets real offers"); cards.length = 0;
  x = mkA(25, 21); x.stage = "college"; A.firstPro(x, () => {}); ok(cards[0] && cards[0].title === "No pro offers", "weak athlete: no pro contract, got " + (cards[0] && cards[0].title));
  let cbRan = false; cards[0].choices[0][1] = cards[0].choices[0][1]; A.firstPro(x, () => { cbRan = true; }); cards[cards.length - 1].choices[0][1](); ok(cbRan && x.stage === "pro" && !x.contract && !x.ach.pro, "unattached: pro stage, no contract, no 'pro' flag"); cards.length = 0;
  x = mkA(85, 21); x.stage = "college"; A.firstPro(x, () => {}); ok(cards[0] && cards[0].title === "Turning professional" && x.contract && x.ach.pro, "strong athlete signs a pro contract"); cards.length = 0;
}
// --- the rivals do not all leave the blocks together: each one has his own reaction time and acceleration
{
  const M = w.FL_TRACK_MINI;
  const spreads = [], accSp = [], mins = [], maxs = [];
  for (let i = 0; i < 60; i++) {
    const G = M._make("100", { s: 0.5, hard: 0, attempts: 1, flash() {}, dim() {}, rivals: [70, 70, 70, 70, 70, 70, 70] });
    const R = G._().R, rs = R.map((r) => r.react), ac = R.map((r) => r.acc);
    spreads.push(Math.max(...rs) - Math.min(...rs)); accSp.push(Math.max(...ac) - Math.min(...ac)); mins.push(Math.min(...rs)); maxs.push(Math.max(...rs));
    ok(R.every((r) => r.react >= 0.105 && r.react <= 0.4), "reaction times stay human (0.105 - 0.4 s)");
  }
  const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  ok(avg(spreads) > 0.12, "same-level rivals: reaction spread between first and last in one race is wide, avg " + avg(spreads).toFixed(3) + " s");
  ok(avg(accSp) > 0.8, "rivals pick up speed differently, avg spread " + avg(accSp).toFixed(2));
  ok(avg(mins) < 0.14 && avg(maxs) > 0.23, "the fastest reacts near 0.12 s and the slowest well after (0.23+), got " + avg(mins).toFixed(3) + " / " + avg(maxs).toFixed(3));
  // better athletes react faster on average
  const mean = (rv) => { let t = 0, c = 0; for (let i = 0; i < 80; i++) { const G = M._make("100", { s: 0.5, hard: 0, attempts: 1, flash() {}, dim() {}, rivals: Array(7).fill(rv) }); G._().R.forEach((r) => { t += r.react; c++; }); } return t / c; };
  ok(mean(95) < mean(30), "stronger rivals react a little faster on average: " + mean(95).toFixed(3) + " vs " + mean(30).toFixed(3));
}
// --- the world rank comes from what you RAN (season best), not from your stats
{
  D.events.forEach((ev) => ["m", "w"].forEach((g) => { if (ev.only && ev.only !== g) return; [0.2, 0.5, 0.8, 0.95, 1, 1.03].forEach((sv) => { const mk = A.markFromS(ev, g, sv), back = A.sFromMark(ev, g, mk); ok(Math.abs(back - sv) < 1e-6, `${ev.id}${g}: sFromMark(markFromS(${sv})) = ${back}`); }); }));
  const rk = (mark) => A.rankOf(A.sFromMark(e100, "m", mark), "pro");
  const r1000 = rk(10.00);
  ok(r1000 >= 250 && r1000 <= 350, "a 10.00 in the 100m is around #300 in the world, got #" + r1000);
  ok(rk(9.58) === 1 && rk(9.7) < 40 && rk(9.9) > rk(9.7) && rk(10.2) > r1000 && rk(10.5) > rk(10.2) && rk(11.5) > 3000, "ranks climb steadily as the mark gets slower: " + [9.58, 9.7, 9.9, 10.0, 10.2, 10.5, 11.5].map((m) => rk(m)).join(", "));
  const wk = (() => { w.state = mk(25); w.state.track = undefined; A.begin("100", "m"); drain(); const x = w.state.track; Object.keys(x.sk).forEach((k) => (x.sk[k] = 45)); x.exp["100"] = 9; x.sb = {}; return x; })();
  const noRace = A.rankOf(A.perfS(wk, e100), "pro");
  wk.sb["100"] = 10.0; // weak stats, but he ran 10.00 this season
  const rkRan = A.rankOf(A.perfS(wk, e100), "pro");
  ok(noRace > 3000, "before racing, a 45 overall is ranked far down: #" + noRace);
  ok(rkRan < noRace && rkRan > 350, "running 10.00 lifts a weak-stats athlete, but stats count too (rank blends mark and stats): #" + rkRan + " vs #" + noRace);
  ok(Math.abs(A.sFromMark(e100, "m", 10.0) - 0.787) < 0.01, "10.00 corresponds to level 0.79: " + A.sFromMark(e100, "m", 10.0).toFixed(3));
}
// --- relays
ok(D.relays.length === 4, "4 relays (4x100, 4x800, 4x400, mixed)");
D.relays.forEach((r) => ["m", "w"].forEach((g) => { ok(Math.abs(A.markFromS(r, g, 1) - r.wr[g]) < 1e-6, "relay s=1 is WR " + r.id); ok(A.better(r, A.markFromS(r, g, 0.8), A.markFromS(r, g, 0.3)), "relay monotonic"); }));
ok(A.fmtMark(D.relays[1], 174.29) === "2:54.29", "fmt 4x400 " + A.fmtMark(D.relays[1], 174.29));
let relayRuns = 0, dq = 0;
cards.length = 0;
for (let i = 0; i < 200; i++) { const before = JSON.stringify(t.medals.wc); A.relayStep(t, "wc", "Test Worlds", "wc", 0)(() => {}); drain(); relayRuns++; }
const mw = t.medals.wc;
ok(mw.g + mw.s + mw.b > 40, "elite relay runner medals at Worlds: " + JSON.stringify(mw));
ok(t.pbs["4x100"] && t.pbs["4x100"].mark > 36 && t.pbs["4x100"].mark < 45, "relay PB recorded " + (t.pbs["4x100"] && t.pbs["4x100"].mark));
const weak = A.relayFor({ events: ["SP"], main: "SP" }); ok(weak == null, "shot putter has no relay");
ok(A.relayFor({ events: ["100"], main: "100" }).id === "4x100" && A.relayFor({ events: ["400H"], main: "400H" }).id === "4x400", "relay by event");
console.log(`relays: Worlds medals ${mw.g}-${mw.s}-${mw.b} in 200 runs`);
console.log(`careers ${nCareers}, seasons ${seasons}, retired ${retires}, olympians ${oly}, natl champs ${natch}, world champs ${worldch}, major medals ${medalsSeen}, WRs ${wrs}, legends ${legend}, HOF ${hof}`);
console.log(fails ? fails + " FALLAS" : "TODO OK");
process.exit(fails ? 1 : 0);
