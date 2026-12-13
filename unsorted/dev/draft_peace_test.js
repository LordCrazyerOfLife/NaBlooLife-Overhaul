// Draft de paz (draft-peace.js): carta segun FL_DRAFT, una vez por pais, ww.js lo cubre en guerras mundiales.
const path = require("path");
const { pathToFileURL } = require("url");
const { JSDOM, VirtualConsole } = require("jsdom");
const file = path.resolve(__dirname, "..", "..", "game.html");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };
async function load(year, country, g) {
  const pick = { g, first: "Test", last: "Dr", look: { skin: "#d9a274", eyes: "#3a2418", hair: "#5b3a22", seed: 1, hairCut: 0, brow: 0, wantBeard: 0, xHair: null }, genes: [], genesNone: true, country, city: null, talent: null, birthYear: year, era: year < 1980 ? "1800s" : null };
  const dom = await JSDOM.fromFile(file, { runScripts: "dangerously", resources: "usable", pretendToBeVisual: true, virtualConsole: new VirtualConsole(), url: pathToFileURL(file).href,
    beforeParse(win) {
      win.ResizeObserver = win.ResizeObserver || class { observe() {} unobserve() {} disconnect() {} };
      const mem = new Map();
      const ls = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
      Object.defineProperty(win, "localStorage", { value: ls, configurable: true });
      Object.defineProperty(win, "sessionStorage", { value: ls, configurable: true });
      ls.setItem("bitlifepp-pick", JSON.stringify(pick));
    } });
  const w = dom.window;
  for (let i = 0; i < 30; i++) { await wait(1500); try { if (w.eval("typeof state.birthYear") === "number" && w.eval("typeof FL_DRAFT_PEACE") === "object") break; } catch (e) {} }
  w.HTMLMediaElement.prototype.play = () => Promise.resolve();
  w.eval("window.__c=[];(function(){const j=window.jCard;window.jCard=function(o){window.__c.push(o);return j.apply(this,arguments)};window.queuePopup=function(f){f()}})()");
  return w;
}
async function probe(name, year, country, g, age, expect) {
  const w = await load(year, country, g);
  const ev = (c) => w.eval(c);
  ev(`state.age=${age};state.job=null;state.draftCall={};window.__c.length=0;FL_DRAFT_PEACE.check()`);
  const titles = JSON.parse(ev("JSON.stringify(window.__c.map(c=>c.title))"));
  ok(expect ? titles.includes("Call-up papers") : !titles.includes("Call-up papers"), `${name}: ${expect ? "sale la carta" : "no sale"}`);
  if (expect) {
    ev('window.__c[0].choices.find(c=>/Report/.test(c[0]))[1]()');
    ok(ev("state.draftCall[state.country]") === "served", `${name}: cumplir marca served`);
    ev("window.__c.length=0;FL_DRAFT_PEACE.check()");
    ok(ev("window.__c.length") === 0, `${name}: no se repite`);
  }
  w.close();
}
(async () => {
  await probe("kr 2000 hombre", 2000, "kr", "m", 19, true);
  await probe("kr 2000 mujer", 2000, "kr", "f", 19, false);
  await probe("us 1947 Vietnam", 1947, "us", "m", 19, true);
  await probe("us 1970 (1989 sin draft)", 1970, "us", "m", 19, false);
  await probe("us 1922 (WW2 lo cubre ww.js)", 1922, "us", "m", 20, false);
  console.log(fails ? "FALLAS: " + fails : "TODO OK");
  process.exit(fails ? 1 : 0);
})();
