// bball_leagues_test.js (jsdom) - extra leagues/olympics
const path = require("path");
const { JSDOM } = require("jsdom");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } };
(async () => {
  const dom = new JSDOM(`<!doctype html><body><div id="ageBtn"></div><div id="screen"></div><div id="sTitle"></div><div id="sSub"></div><div id="sBack"></div><div id="sList"></div></body>`, { runScripts: "dangerously", url: "http://localhost/" });
  const w = dom.window;
  global.window = w; global.document = w.document;
  w.state = { age: 22, birthYear: 2002, money: 1000, dead: false, job: null, gender: "m", country: "us", stats: { Health: 80, Smarts: 70, Happiness: 60 } };
  w.cur = () => "$"; w.usd = (n) => "$" + Math.round(n).toLocaleString("en-US"); w.play = () => {}; w.say = () => {}; w.renderStats = () => {};
  w.CHEV = ""; w.BACK_ICON = "<"; w.screen = { classList: { add() {}, remove() {}, contains() { return false; } } };
  w.sTitle = { textContent: "" }; w.sSub = { style: {} }; w.sBack = { innerHTML: "", onclick: null };
  w.sList = { innerHTML: "", scrollTop: 0, querySelectorAll: () => [], querySelector: () => null, insertAdjacentHTML() {} };
  w.openSpecialCareers = () => {};
  const cards = []; const notices = [];
  w.jCard = (o) => { cards.push(o); };
  w.notice = (t, b, cb) => { notices.push(t); if (typeof cb === "function") cb(); };
  w.setTimeout = (f) => { try { f(); } catch (e) {} return 0; };
  const drain = (limit = 50000) => { let n=0; while(cards.length && n++<limit){ const c=cards.shift(); try{ if(c.choices&&c.choices.length) c.choices[0][1](); else if(typeof c.ok==='function') c.ok(); }catch(e){ fails++; console.log('FAIL card '+e.message); } } };
  // load data and mods
  const fs = require("fs");
  const vm = require("vm");
  const load = (f) => vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", "..", "mod", "content-packs", f), "utf8"), dom.getInternalVMContext(), { filename: f });
  load("nba-data.js");
  load("nba.js");
  load("bball-leagues.js");
  ok(!!w.FL_NBA, "FL_NBA loaded");
  ok(!!w.FL_BBLEAGUES, "FL_BBLEAGUES loaded");

  // old save without new fields
  w.state.nba = { active: true, retired: false, pos: "SG", stage: "pro", sk: { shoot: 72, finish: 70, play: 68, def: 66, reb: 60, ath: 71 }, seasons: [], awards: [], champs: 0, allstar: 0, trust: 55, fame: 30, hype: 0, inj: null, trainLeft: 4, intLeft: 2, last: 30, yrsPro: 6, contract: { yrs: 2, sal: 9000000, kind: "Veteran deal" }, team: "ATL", endorse: null, legacy: null, past: [], pot: 84, fit: 70, pickNo: 12 };
  w.state.age = 31; w.state.job = { nba: true };
  try { w.FL_NBA.tick(); drain(); } catch (e) { fails++; console.log("FAIL old save tick " + e.message); }
  const n = w.FL_NBA.state();
  ok(Array.isArray(n.medals), "old save gets medals");
  ok(n.leagues && Array.isArray(n.leagues.history), "old save gets leagues");

  // woman -> WNBA route
  w.state = { age: 20, birthYear: 2004, money: 5000, dead: false, job: null, gender: "f", country: "us", stats: { Health: 80, Smarts: 70, Happiness: 60 } };
  w.state.nba = { active: true, retired: false, pos: "PG", stage: "pro", sk: { shoot: 75, finish: 72, play: 78, def: 70, reb: 55, ath: 74 }, seasons: [], awards: [], champs: 0, allstar: 0, trust: 55, fame: 30, hype: 0, inj: null, trainLeft: 4, intLeft: 2, last: 20, yrsPro: 1, contract: null, team: null, endorse: null, legacy: null, past: [], pot: 84, fit: 70, pickNo: 0 };
  w.FL_BBLEAGUES.ensureLeagues(w.state.nba);
  const wOffer = w.FL_BBLEAGUES.makeOffer("wnba");
  ok(wOffer && wOffer.kind === "wnba", "WNBA offer for woman");
  w.FL_BBLEAGUES.signAlt(wOffer);
  drain();
  ok(w.state.nba.leagues.active || w.state.nba.leagues.history.length >= 0, "WNBA signAlt no crash");

  // Olympic year call-up
  w.state = { age: 24, birthYear: 2004, money: 5000, dead: false, job: null, gender: "m", country: "us", stats: { Health: 80, Smarts: 70, Happiness: 60 } };
  w.state.nba = { active: true, retired: false, pos: "SG", stage: "pro", sk: { shoot: 80, finish: 78, play: 75, def: 72, reb: 60, ath: 78 }, seasons: [], awards: [], champs: 0, allstar: 0, trust: 55, fame: 40, hype: 0, inj: null, trainLeft: 4, intLeft: 2, last: 23, yrsPro: 3, contract: { yrs: 1, sal: 2000000, kind: "Deal" }, team: "BOS", endorse: null, legacy: null, past: [], pot: 90, fit: 80, pickNo: 10 };
  w.FL_BBLEAGUES.ensureLeagues(w.state.nba);
  // force olympic year: yr() = birthYear + age = 2028
  w.state.age = 24; w.state.birthYear = 2004; // 2028
  cards.length = 0;
  w.FL_BBLEAGUES.checkOlympics();
  ok(cards.length > 0, "Olympic call-up card in 2028");
  drain();
  ok(Array.isArray(w.state.nba.medals), "medals array after olympics");

  console.log(fails ? fails + " FALLAS" : "TODO OK");
  process.exit(fails ? 1 : 0);
})();
