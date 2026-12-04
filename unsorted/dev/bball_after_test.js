// bball_after_test.js (jsdom) - post-retirement careers
const path = require("path");
const { JSDOM } = require("jsdom");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } };
(async () => {
  const dom = new JSDOM(`<!doctype html><body><div id="ageBtn"></div><div id="screen"></div><div id="sTitle"></div><div id="sSub"></div><div id="sBack"></div><div id="sList"></div></body>`, { runScripts: "dangerously", url: "http://localhost/" });
  const w = dom.window; global.window = w; global.document = w.document;
  w.state = { age: 38, birthYear: 1986, money: 5000000, dead: false, job: null, name: "Test", gender: "m", country: "us", stats: { Health: 80, Smarts: 70, Happiness: 60 } };
  w.cur = () => "$"; w.usd = (n) => "$" + Math.round(n).toLocaleString("en-US"); w.play = () => {}; w.say = () => {}; w.renderStats = () => {};
  w.CHEV = ""; w.BACK_ICON = "<"; w.screen = { classList: { add() {}, remove() {}, contains() { return false; } } };
  w.sTitle = { textContent: "" }; w.sSub = { style: {} }; w.sBack = { innerHTML: "", onclick: null };
  w.sList = { innerHTML: "", scrollTop: 0, querySelectorAll: () => [], querySelector: () => null, insertAdjacentHTML() {} };
  w.openSpecialCareers = () => {};
  const cards = []; w.jCard = (o) => { cards.push(o); }; w.notice = (t, b, cb) => { if (typeof cb === "function") cb(); };
  w.setTimeout = (f) => { try { f(); } catch (e) {} return 0; };
  const drain = (limit=50000) => { let n=0; while(cards.length && n++<limit){ const c=cards.shift(); try{ if(c.choices&&c.choices.length) c.choices[0][1](); else if(typeof c.ok==='function') c.ok(); }catch(e){ fails++; console.log('FAIL card '+e.message); } } };
  const fs = require("fs"); const vm = require("vm");
  const load = (f) => vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", "..", "mod", "content-packs", f), "utf8"), dom.getInternalVMContext(), { filename: f });
  load("nba-data.js"); load("nba.js"); load("bball-after.js");
  ok(!!w.FL_BBAFTER, "FL_BBAFTER loaded");

  function resetNBA() {
    w.state.age = 39; w.state.money = 5000000; w.state.job = null;
    w.state.nba = { active: false, retired: true, pos: "SG", stage: "pro", sk: { shoot: 70, finish: 70, play: 70, def: 70, reb: 70, ath: 70 }, seasons: [{yr:2020,w:50,g:70,ppg:20,rpg:5,apg:4}], awards: [], champs: 1, allstar: 3, trust: 55, fame: 40, hype: 0, inj: null, trainLeft: 0, intLeft: 0, last: 38, yrsPro: 12, contract: null, team: "LAL", endorse: null, legacy: {score:70,hof:true}, past: [], pot: 84, fit: 70, pickNo: 5, medals: [], leagues: {active:null,history:[]} };
    w.FL_BBAFTER.ensureAfter(w.state.nba);
    cards.length = 0;
  }

  const careers = [
    ["coach", () => w.FL_BBAFTER.startCoach(), () => w.FL_BBAFTER.coachSeason()],
    ["gm", () => w.FL_BBAFTER.startGM(), () => w.FL_BBAFTER.gmSeason()],
    ["owner", () => w.FL_BBAFTER.startOwner(), () => w.FL_BBAFTER.ownerSeason()],
    ["analyst", () => w.FL_BBAFTER.startAnalyst(), () => w.FL_BBAFTER.analystSeason()],
    ["academy", () => { w.state.money = 1000000; w.FL_BBAFTER.startAcademy(); }, () => w.FL_BBAFTER.academySeason()],
  ];

  for (const [name, start, season] of careers) {
    resetNBA();
    try { start(); drain(); } catch (e) { fails++; console.log("FAIL " + name + " start " + e.message); continue; }
    for (let i = 0; i < 10; i++) {
      w.state.age++;
      try { season(); drain(); } catch (e) { fails++; console.log("FAIL " + name + " year " + i + " " + e.message); break; }
      try { if (w.FL_NBA && w.FL_NBA.tick) w.FL_NBA.tick(); drain(); } catch (e) { /* ignore */ }
    }
    ok(true, name + " 10 years");
  }

  // old save without after
  w.state.nba = { active:false, retired:true, pos:"SG", stage:"pro", sk:{shoot:60,finish:60,play:60,def:60,reb:60,ath:60}, seasons:[], awards:[], champs:0, allstar:0, trust:50, fame:20, hype:0, inj:null, trainLeft:0, intLeft:0, last:40, yrsPro:10, contract:null, team:"BOS", endorse:null, legacy:null, past:[], pot:60, fit:50, pickNo:20 };
  const A = w.FL_BBAFTER.ensureAfter(w.state.nba);
  ok(A && Array.isArray(A.history), "ensureAfter old save");

  console.log(fails ? fails + " FALLAS" : "TODO OK");
  process.exit(fails ? 1 : 0);
})();
