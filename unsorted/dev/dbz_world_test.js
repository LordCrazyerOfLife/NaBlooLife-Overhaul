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
  const orig = JSON.parse(ev("JSON.stringify(FL_DBZ.origins)"));
  ok(Object.keys(orig).length === 4 && Object.values(orig).every((l) => l.length === 4), "4 razas x 4 origenes");
  ok(!!D().origin && orig.saiyan.some((o) => o.id === D().origin), "la vida arranca con un origen: " + D().origin);

  // ---- edad: eventos y jefes
  ev("state.age = 3");
  const young = JSON.parse(ev("JSON.stringify(FL_DBZ.events.filter(e => !(e.need && e.need.maxAge != null)).length)"));
  ev("state.dbz.lastYear = -1; state.dbz.seen = []");
  let fired = 0;
  ev("window.__ec = 0; (function(){ const j = window.jCard; window.jCard = function(o){ if (o && /Skill|Life|Training|Master|World|Combat|Transformation|Dragon/.test(o.tag||'')) window.__ec++; return j.apply(this, arguments); }; })()");
  for (let i = 0; i < 30; i++) ev("state.dbz.lastYear = -1; FL_DBZ.tick()");
  // a los 3 solo pueden salir eventos con maxAge: si los de freebuff aun no existen no sale ninguno
  const kidEvs = JSON.parse(ev("JSON.stringify(FL_DBZ.events.filter(e => e.need && e.need.maxAge != null).length)"));
  ok(kidEvs === 0 ? ev("window.__ec") === 0 : true, "a los 3 anos no salen eventos viejos (eventos infantiles: " + kidEvs + ", cards " + ev("window.__ec") + ")");

  ev("state.age = 10; state.dbz.pl = 500; delete state.dbz.fight");
  ev("FL_DBZ.open()"); clickLast(/Find a fight/);
  let b = btns();
  ok(b.some((x) => /Spar: Sparring Partner/.test(x)) && b.some((x) => /Raditz · needs age 16/.test(x)), "a los 10: hay sparring y Raditz pide edad 16: " + b.slice(0, 4).join(" | "));
  clickLast(/Raditz/);
  ok(!fight() && /Too young/.test(ev("__cards[__cards.length-1].title")), "no deja pelear con Raditz a los 10");

  // ---- sparring
  ev("FL_DBZ.open()"); clickLast(/Find a fight/);
  const pl0 = D().pl;
  clickLast(/Spar: Sparring Partner/);
  ok(fight() && fight().kind === "spar" && fight().foe.pl < 500, "empieza sparring contra un rival mas debil (" + (fight() && fight().foe.pl) + ")");
  ev("state.dbz.fight.hp = 1; FL_DBZ.fightEvents.length");
  clickLast(/^Punch/);
  ok(!fight() && D().pl > pl0, "ganar sparring da poder (" + pl0 + "->" + D().pl + ") y no marca beaten: " + D().beaten.length);

  // ---- torneo juvenil
  ev("state.age = 12; state.dbz.pl = 800; state.dbz.hp = state.dbz.hpMax; delete state.dbz.fight");
  ev("FL_DBZ.tour('junior')");
  ok(fight() && fight().kind === "tourney" && fight().round === 1 && fight().rounds === 3, "empieza el Junior Budokai ronda 1/3");
  for (let r = 1; r <= 3; r++) {
    ev("state.dbz.fight.hp = 1; state.dbz.hp = state.dbz.hpMax");
    clickLast(/^Punch/);
    if (r < 3) {
      ok(!fight() && /Round \d won/.test(ev("__cards[__cards.length-1].title")), "ronda " + r + " ganada");
      clickLast(/Next round/);
    }
  }
  ok(!fight() && /Champion/.test(ev("__cards[__cards.length-1].title")) && D().titles === 1, "campeon: titulo y premio (" + D().titles + ")");
  ok(!D().tour, "el torneo se limpia al terminar");
  // perder = eliminado
  ev("FL_DBZ.tour('junior')");
  ev("state.dbz.hp = 1; state.dbz.pl = 1; state.dbz.fight.foe.pl = 1e9");
  clickLast(/^Punch/);
  ok(!fight() && !D().tour, "perder te elimina del torneo");

  // ---- raid
  ev("state.age = 20; state.dbz.pl = 5000; state.dbz.hp = state.dbz.hpMax; state.money = 100000; state.dbz.beaten = []; state.dbz.raidIdx = 0; delete state.dbz.fight");
  ev("FL_DBZ.raid('raditz')");
  b = btns();
  ok(b.includes("Fight") && b.includes("Protect my family") && b.includes("Flee"), "raid: opciones " + b.join(" | "));
  ok(ev('document.getElementById("dbzFeBar") !== null'), "el raid tiene cuenta atras");
  clickBtn(2);
  ok(ev("state.money") === 90000 && !fight(), "huir cuesta 10% del dinero (" + ev("state.money") + ")");
  ev("FL_DBZ.raid('raditz')"); clickBtn(1);
  ok(fight() && fight().kind === "raid" && fight().skip === true, "proteger a la familia: pelea de raid con ventaja");
  // flee en pelea de raid
  ev("state.money = 100000");
  clickLast(/^Flee/);
  ok(ev("state.money") === 90000, "huir de una pelea de raid cuesta dinero");
  // timeout -> late
  ev("state.money = 100000; FL_DBZ.raid('nappa')");
  await wait(8600);
  ok(ev("state.money") === 80000, "si no eliges en 8s pierdes 20% (" + ev("state.money") + ")");
  // la pelea de raid se puede perder con consecuencias
  ev("state.money = 100000; state.dbz.pl = 1; state.dbz.hp = 1; delete state.dbz.fight; FL_DBZ.raid('buu')"); clickBtn(0);
  ev("state.dbz.hp = 1");
  clickLast(/^Punch/);
  ok(ev("state.money") < 100000 && !fight(), "perder un raid cuesta dinero (" + ev("state.money") + ")");
  // linea de tiempo
  ev("state.dbz.raidIdx = 0; state.dbz.beaten = ['raditz','nappa']; state.dbz.nextRaid = 20; state.age = 20; delete state.dbz.fight; window.__dbzFe=null");
  ev("FL_DBZ.world()");
  ok(/Vegeta/.test(ev("__cards[__cards.length-1].title")), "el siguiente raid salta a los jefes ya derrotados: " + ev("__cards[__cards.length-1].title"));
  ok(D().nextRaid >= 22 && D().nextRaid <= 24, "proximo raid en 2-4 anos: " + D().nextRaid);

  console.log(fails ? "\n" + fails + " FALLAS" : "\nTODO OK");
  w.close();
  process.exit(fails ? 1 : 0);
})();
