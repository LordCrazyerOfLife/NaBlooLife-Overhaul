// DBZ: requisito de poder por jefe, sin regalo de poder al perder, y Shopping de accesorios/mejoras.
const path = require("path");
const { pathToFileURL } = require("url");
const { JSDOM, VirtualConsole } = require("jsdom");
const file = path.resolve(__dirname, "..", "..", "game.html");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };

(async () => {
  const pick = {
    g: "m", first: "Test", last: "Dbz",
    look: { skin: "#d9a274", eyes: "#3a2418", hair: "#5b3a22", seed: 123, hairCut: 0, brow: 0, wantBeard: 0, xHair: null },
    genes: [], genesNone: true, country: "jp", city: "Vegeta City", talent: null,
    species: "Saiyan", birthYear: 2000, lookMods: ["hairPack"],
  };
  const dom = await JSDOM.fromFile(file, {
    runScripts: "dangerously", resources: "usable", pretendToBeVisual: true, virtualConsole: new VirtualConsole(),
    url: pathToFileURL(file).href,
    beforeParse(win) {
      win.ResizeObserver = win.ResizeObserver || class { observe() {} unobserve() {} disconnect() {} };
      const mem = new Map();
      const ls = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)),
        removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null,
        get length() { return mem.size; } };
      Object.defineProperty(win, "localStorage", { value: ls, configurable: true });
      Object.defineProperty(win, "sessionStorage", { value: ls, configurable: true });
      ls.setItem("bitlifepp-pick", JSON.stringify(pick));
    },
  });
  const w = dom.window;
  for (let i = 0; i < 25; i++) { await wait(1500); if (w.document.readyState === "complete" && w.FL_DBZ) break; }
  w.HTMLMediaElement.prototype.play = () => Promise.resolve();
  const ev = (c) => w.eval(c);
  const D = () => JSON.parse(ev("JSON.stringify(state.dbz)"));
  const closeCard = () => ev('document.getElementById("evWrap") && document.getElementById("evWrap").classList.remove("open")');
  const evText = () => ev('document.getElementById("ev").textContent').replace(/\s+/g, " ");
  ok(!!w.FL_DBZ, "FL_DBZ cargo");
  closeCard();


  w.FL_DBZ_NO_FEVENTS = true;
  ev(`(function(){ window.__cards = []; const j = window.jCard; window.jCard = function(o){ window.__cards.push(o); return j.apply(this, arguments); }; })()`);
  const last = (k) => ev(`__cards[__cards.length-1]${k ? "." + k : ""}`);
  const clickLast = (re) => ev(`(function(){ const c = __cards[__cards.length-1].choices.find(c => ${re}.test(c[0])); if(!c) throw new Error("sin boton ${re}"); c[1](); })()`);

  const btns = () => JSON.parse(ev("JSON.stringify(__cards[__cards.length-1].choices.map(c=>c[0]))"));
  const fight = () => JSON.parse(ev("JSON.stringify(state.dbz.fight||null)"));
  const clickBtn = (i) => ev(`document.querySelector('#ev [data-c="${i}"]').click()`);
  const idx = (re) => JSON.parse(ev("JSON.stringify(__cards[__cards.length-1].choices.map(c=>c[0]))")).findIndex((x) => re.test(x));
  ev("window.__sfx = []; (function(){ const A = window.Audio; window.Audio = function(src){ window.__sfx.push(src); return { play(){ return Promise.resolve(); }, set volume(v){} }; }; })()");
  ev("state.age = 20");
  const start = (kind) => {
    ev("state.dbz.pl = 2000; state.dbz.hp = state.dbz.hpMax; state.dbz.ki = state.dbz.kiMax; delete state.dbz.fight; window.__dbzFe = null");
    ev("FL_DBZ.open()"); clickLast(/Find a fight/); clickLast(kind === "spar" ? /Spar: Dojo Rival/ : /Raditz/);
  };
  start("spar");
  ok(fight() && fight().kind === "spar", "sparring empieza");

  // forzar contragolpe: Math.random bajo hace que salte el prompt
  w.FL_DBZ_NO_FEVENTS = false; w.FL_DBZ_NO_FIGHT_EVENTS = true;
  ev("window.__r = Math.random; Math.random = () => 0.01");
  clickLast(/^Punch/);
  ev("Math.random = window.__r");
  ok(/Counter/.test(ev("__cards[__cards.length-1].tag")) && /attacks!/.test(ev("__cards[__cards.length-1].title")), "el rival anuncia un ataque: " + ev("__cards[__cards.length-1].title"));
  const bs = btns();
  ok(bs.includes("Dodge") && bs.includes("Block") && bs.includes("Counter-strike"), "opciones: " + bs.join(" | "));
  ok(ev('document.getElementById("dbzFeBar") !== null'), "tiene cuenta atras");

  // bloquear: siempre funciona y baja el dano
  const hp0 = fight() && JSON.parse(ev("JSON.stringify(state.dbz.hp)"));
  clickBtn(idx(/^Block/));
  ok(ev("state.dbz.hp") < hp0 && /blocked it/.test(fight().log.join(" ")), "Block aplica dano reducido");
  ok(ev("window.__sfx").some((s) => /BlockedHit/.test(s)), "suena el bloqueo");

  // contragolpe exitoso
  ev("state.dbz.hp = state.dbz.hpMax; window.__dbzFe = null; window.__r = Math.random; Math.random = () => 0.01");
  clickLast(/^Punch/);
  ev("(function(){ let n = 0; Math.random = () => (n++ === 0 ? 0.01 : 0.99); })()"); // 1a tirada: exito; luego sin eventos
  const f0 = fight().hp;
  const hpA = ev("state.dbz.hp");
  clickBtn(idx(/Counter-strike/));
  ev("Math.random = window.__r");
  ok(fight().hp < f0 && ev("state.dbz.hp") >= hpA, "Counter-strike exitoso: pegas y no recibes dano (" + f0 + "->" + fight().hp + ")");

  // late: se acaba el tiempo
  ev("window.__dbzFe = null; window.__r = Math.random; Math.random = () => 0.01");
  clickLast(/^Punch/);
  ev("Math.random = window.__r");
  const hpB = ev("state.dbz.hp");
  await wait(3600);
  ok(ev("state.dbz.hp") < hpB && /froze/.test(fight().log.join(" ")), "si no reaccionas, golpe x1.3: " + hpB + "->" + ev("state.dbz.hp"));

  // problemas: bleed / weak / dazed
  w.FL_DBZ_NO_FEVENTS = true;
  ev("window.__dbzFe = null; state.dbz.hp = state.dbz.hpMax; state.dbz.fight.st = { bleed: 2 }");
  const hC = ev("state.dbz.hp");
  clickLast(/Charge ki/);
  ok(ev("state.dbz.hp") < hC && /bleeding/.test(fight().log.join(" ")), "bleed quita vida cada turno");
  ok(/Bleeding/.test(ev("JSON.stringify(__cards[__cards.length-1].rows)")), "la tarjeta muestra el estado");
  ev("state.dbz.fight.st = { dazed: 5 }");
  ev("window.__r = Math.random; Math.random = () => 0.01");
  clickLast(/^Punch/);
  ev("Math.random = window.__r");
  ok(/dazed and my attack missed/.test(fight().log.join(" ")), "dazed hace fallar el ataque");
  ev("FL_DBZ.statuses");
  ok(Object.keys(JSON.parse(ev("JSON.stringify(FL_DBZ.statuses)"))).join() === "bleed,dazed,weak", "3 estados definidos");

  // lesion: baja el poder y la cura el senzu
  ev("delete state.dbz.fight; state.dbz.pl = 1000; state.dbz.injury = 0");
  const pw0 = ev("FL_DBZ.power()");
  ev("state.dbz.injury = 2");
  ok(ev("FL_DBZ.power()") < pw0 * 0.9, "lesion baja 15% el poder (" + pw0 + "->" + ev("FL_DBZ.power()") + ")");
  ev("state.dbz.senzu = 1; FL_DBZ.open()"); clickLast(/senzu bean/);
  ok(ev("state.dbz.injury") === 0, "el senzu cura la lesion");

  // frecuencia en sparring/torneo
  const src = require("fs").readFileSync(path.resolve(__dirname, "..", "dbz", "dbz.js"), "utf8");
  ok(/drill \? 0\.5 : 0\.24/.test(src), "eventos de pelea 50% en sparring/torneo, 24% en el resto");
  ok(ev("FL_DBZ.fightEvents.length") >= 300, "eventos de pelea totales: " + ev("FL_DBZ.fightEvents.length"));
  console.log(fails ? "\n" + fails + " FALLAS" : "\nTODO OK");
  w.close();
  process.exit(fails ? 1 : 0);
})();
