// ww-roles.js + persecution.js + era-news.js sobre game.html real.
const path = require("path");
const { pathToFileURL } = require("url");
const { JSDOM, VirtualConsole } = require("jsdom");
const file = path.resolve(__dirname, "..", "..", "game.html");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };
async function load(year, country, g) {
  const pick = { g, first: "Test", last: "Wr", look: { skin: "#d9a274", eyes: "#3a2418", hair: "#5b3a22", seed: 1, hairCut: 0, brow: 0, wantBeard: 0, xHair: null }, genes: [], genesNone: true, country, city: null, talent: null, birthYear: year, era: "1800s" };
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
  for (let i = 0; i < 30; i++) { await wait(1500); try { if (w.eval("typeof state.birthYear") === "number" && w.eval("typeof FL_ERANEWS") === "object") break; } catch (e) {} }
  w.HTMLMediaElement.prototype.play = () => Promise.resolve();
  w.eval("window.__c=[];(function(){const j=window.jCard;window.jCard=function(o){window.__c.push(o);return j.apply(this,arguments)};window.queuePopup=function(f){f()}})()");
  return w;
}
(async () => {
  // roles: francesa en 1942 (ocupada)
  let w = await load(1925, "fr", "f"), ev = (c) => w.eval(c);
  ok(ev("typeof FL_WWROLES") === "object" && ev("typeof FL_PERSECUTION") === "object", "motores cargados");
  let got = 0, chained = 0;
  for (let n = 0; n < 40; n++) {
    ev("state.age=17;state.job=null;state.persec=null;state.wwSeen={};state.wwRole=null;window.__c.length=0;Math.random=(r=>()=>0.01)(0);FL_WWROLES.check()");
    if (ev("window.__c.length") > 0) { got++; break; }
  }
  ok(got > 0, "fr 1942: sale un evento de rol");
  ev("window.__c[window.__c.length-1].choices[0][1]()");
  w.close();
  // persecucion: de 1935, forzar
  w = await load(1920, "de", "m"); ev = (c) => w.eval(c);
  ev("state.age=15;state.persec=null;state.persecDone={};window.__c.length=0;Math.random=()=>0.0001;FL_PERSECUTION.check()");
  ok(ev("!!state.persec") && ev("window.__c.length") > 0, "de 1935: cae en persecucion y sale la primera etapa");
  const tags = ev("window.__c.map(c=>c.title).join('|')");
  ok(/laws|Pushed|November/i.test(tags), "primera etapa coherente: " + tags.slice(0, 40));
  ev('window.notice=function(t,x,cb){cb&&cb()}');
  // avanzar etapas hasta terminar (sin muertes)
  let steps = 0;
  for (; steps < 20 && ev("!!state.persec"); steps++) {
    ev("Math.random=()=>0.9999;state.age=60;window.__c.length=0;FL_PERSECUTION.check()");
    if (!ev("window.__c.length")) break;
    ev("window.__c[window.__c.length-1].choices[0][1]()");
  }
  ok(ev("!state.persec") && ev("!!state.persecDone.nazi"), "nazi: ruta termina en 'end' (" + steps + " etapas)");
  w.close();
  // noticias
  w = await load(1930, "gb", "m"); ev = (c) => w.eval(c);
  ev("state.age=15;Math.random=()=>0.01;FL_ERANEWS.check()");
  ok(ev("!!state.newsSeen && Object.keys(state.newsSeen).length") > 0, "era-news deja una noticia");
  w.close();
  console.log(fails ? "FALLAS: " + fails : "TODO OK");
  process.exit(fails ? 1 : 0);
})();
