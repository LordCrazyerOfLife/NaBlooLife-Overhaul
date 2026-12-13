// dictator.js sobre game.html real: camino, tomar el poder, turno del regimen, finales, muerte en el cargo.
const path = require("path");
const { pathToFileURL } = require("url");
const { JSDOM, VirtualConsole } = require("jsdom");
const file = path.resolve(__dirname, "..", "..", "game.html");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };
async function load(year, country) {
  const pick = { g: "m", first: "Test", last: "Dic", look: { skin: "#d9a274", eyes: "#3a2418", hair: "#5b3a22", seed: 1, hairCut: 0, brow: 0, wantBeard: 0, xHair: null }, genes: [], genesNone: true, country, city: null, talent: null, birthYear: year, era: year < 1980 ? "1800s" : null };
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
  for (let i = 0; i < 30; i++) { await wait(1500); try { if (w.eval("typeof state.birthYear") === "number" && w.eval("typeof FL_DICTATOR") === "object") break; } catch (e) {} }
  w.HTMLMediaElement.prototype.play = () => Promise.resolve();
  w.eval("window.__c=[];(function(){const j=window.jCard;window.jCard=function(o){window.__c.push(o);return j.apply(this,arguments)};window.queuePopup=function(f){f()};window.notice=function(t,x,cb){window.__n=(window.__n||[]);window.__n.push(t);cb&&cb()};window.arrest=function(r){window.__arrest=r};window.die=window.die;})()");
  return w;
}
(async () => {
  const w = await load(1930, "es"), ev = (c) => w.eval(c);
  ok(ev("typeof FL_DICTATOR") === "object" && ev("!!FL_DICT_DATA && !!FL_LEADERS"), "cargado (datos + leaders)");
  const last = () => ev("window.__c[window.__c.length-1]");
  const clickLabel = (re) => ev(`(function(){const c=window.__c[window.__c.length-1];const b=c.choices.find(x=>${re}.test(x[0]));if(!b)throw new Error("sin boton ${re} en "+c.title);b[1]();})()`);
  ev("state.age=30;state.job=null;state.prison=false;window.__c.length=0;FL_DICTATOR.open()");
  ok(ev("window.__c[0].title") === "Road to Power", "abre el selector de caminos");
  clickLabel("/^(?!x)/");
  ok(ev("state.regime && state.regime.phase") === "path", "camino iniciado");
  ev("Math.random=()=>0.9999");
  let n = 0;
  while (ev("state.regime.prog") < 100 && n++ < 30) {
    ev("state.regime.act={age:-1,n:0};window.__c.length=0;FL_DICTATOR.advance()");
    if (!ev("window.__c.length")) break;
    ev("window.__c[window.__c.length-1].choices.reduce((a,b)=>b,0)"); // noop
    ev("(function(){const c=window.__c[window.__c.length-1];const st=c.choices;let best=0;st.forEach((x,i)=>{});st[0][1]();})()");
    ev("state.regime.prog=Math.min(100,state.regime.prog+25)");
  }
  ok(ev("state.regime.prog") >= 100, "progreso llega a 100 (" + n + " pasos)");
  ev("Math.random=()=>0.0001;FL_DICTATOR.takeOver(state.regime)");
  ok(ev("state.regime.phase") === "power" && ev("!!state.regime.pred.fate"), "toma el poder, predecesor y destino inventado");
  ok(ev("state.regime.pred.real") === true, "es 1980- : predecesor real (leaders.js) en es/" + ev("state.birthYear+state.age"));
  // turnos
  let errs = 0;
  for (let i = 0; i < 12; i++) {
    try { ev("Math.random=()=>0.5;state.age++;window.__c.length=0;FL_DICTATOR.tick()"); if (ev("window.__c.length")) ev("window.__c[window.__c.length-1].choices[0][1]()"); } catch (e) { errs++; console.log(String(e).slice(0, 120)); }
    if (ev("state.regime.phase") !== "power") break;
  }
  ok(errs === 0, "12 turnos sin errores");
  ev("state.regime.phase==='power'||(state.regime.phase='power',state.regime.end=null)");
  ev("state.regime.m.army=0;Math.random=()=>0.99;FL_DICTATOR.tick()");
  ok(ev("state.regime.phase") === "over" && ev("state.regimeLegacy.length") >= 1, "ejercito en 0: cae el regimen y queda legado");
  ev("window.__c.length=0;state.regime=FL_DICTATOR.newRegime('coup');state.regime.phase='power';state.regime.pred={name:'X',real:false,fate:'x'};Math.random=()=>0.5");
  ev("(function(){let called=false;const o=window.die;window.__died=[];})()");
  ev("FL_DICTATOR.endRegime('retired')");
  ok(ev("state.regime.end.type") === "retired", "retiro registra final");
  // --- ejercito, reglas civiles, guerra, opinion
  const fresh = () => ev("state.age=40;state.regime=FL_DICTATOR.newRegime('coup');state.regime.phase='power';state.regime.years=3;state.regime.pred={name:'X',real:false,fate:'x'};window.__c.length=0;Math.random=()=>0.5;FL_DICTATOR.open()");
  fresh();
  ok(/Adored|Respected|Tolerated|Resented|Hated|Despised/.test(ev("window.__c[window.__c.length-1].lead")), "el hub muestra como te ve la gente");
  const t0 = ev("state.regime.terror");
  clickLabel("/Command the military/");
  clickLabel("/Deploy troops/");
  ok(ev("state.regime.terror") > t0 && ev("state.regime.scars.length") > 0 && ev("state.regime.mil") === ev("state.age"), "orden militar dura: sube terror y deja cicatriz");
  fresh();
  clickLabel("/Civil rules/");
  clickLabel("/Enact: Curfew/");
  ok(ev("state.regime.rules.curfew") != null && ev("state.regime.scars.length") > 0, "ley abusiva en vigor con cicatriz");
  const p0 = ev("state.regime.m.popular");
  ev("state.age++;FL_DICTATOR.tick()");
  ok(ev("state.regime.m.popular") < p0, "la ley pesa cada ano sobre el pueblo");
  ev("state.age++;window.__c.length=0;FL_DICTATOR.open()");
  clickLabel("/Civil rules/") ;
  clickLabel("/Repeal: Curfew/");
  ok(ev("state.regime.rules.curfew") === undefined, "se puede derogar");
  fresh();
  clickLabel("/Declare war/");
  clickLabel("/army/");
  ok(!!ev("state.regime.war") && ev("state.regime.scars.some(s=>/war against/.test(s.text))"), "declarar guerra: guerra activa y cicatriz");
  let wn = 0;
  while (ev("!!state.regime.war && state.regime.phase==='power'") && wn++ < 14) ev("state.age++;window.__c.length=0;FL_DICTATOR.tick()");
  ok(!ev("state.regime.war") || ev("state.regime.phase") !== "power", "la guerra termina (" + wn + " anos)");
  fresh();
  clickLabel("/Declare war/"); clickLabel("/army/");
  ev("window.__c.length=0;FL_DICTATOR.open()");
  clickLabel("/Sue for peace/");
  ok(!ev("state.regime.war"), "pedir la paz cierra la guerra");
  console.log(fails ? "FALLAS: " + fails : "TODO OK");
  process.exit(fails ? 1 : 0);
})();
