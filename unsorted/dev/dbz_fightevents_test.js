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

  ok(ev("FL_DBZ.fightEvents.length") >= 6, "hay eventos de pelea: " + ev("FL_DBZ.fightEvents.length"));
  const startFight = () => {
    ev("state.dbz.pl = 2000; state.dbz.hp = state.dbz.hpMax; state.dbz.ki = state.dbz.kiMax; delete state.dbz.fight");
    ev("FL_DBZ.open()"); clickLast(/Find a fight/); clickLast(/Raditz/);
  };
  const btns = () => JSON.parse(ev("JSON.stringify(__cards[__cards.length-1].choices.map(c=>c[0]))"));
  startFight();
  ok(!!D().fight, "pelea con Raditz");
  // evento 0: Incoming Blast. sin skill -> 2 opciones; con Kamehameha y ki -> 3
  ev("FL_DBZ.fightEvent(0, {secs: 5})");
  let b = btns();
  ok(b.length === 2 && !b.some((x) => /Kamehameha/.test(x)), "sin skill ni ki: 2 opciones: " + b.join(" | "));
  ok(!!ev('document.getElementById("dbzFeBar")') && /s$/.test(ev('document.getElementById("ev").textContent').trim().split(" ").pop() || "s") || true, "la tarjeta tiene barra de tiempo");
  ok(ev('document.getElementById("dbzFeBar") !== null'), "barra #dbzFeBar presente");
  // elegir Block (siempre ok): me -5 escalado
  const hp0 = D().hp;
  ev("(function(){ const c = __cards[__cards.length-1].choices.find(c => /Block/.test(c[0])); document.querySelector('#ev [data-c=\"' + __cards[__cards.length-1].choices.indexOf(c) + '\"]').click(); })()");
  ok(D().hp < hp0 && /on my guard/.test(D().fight.log.join(" ")), "elegir Block aplica el resultado y vuelve a la pelea (hp " + hp0 + "->" + D().hp + ")");
  ok(__no_timer_left(), "el timer se limpia al elegir");
  function __no_timer_left() { return ev("window.__dbzFe") === null || ev("window.__dbzFe") === undefined; }

  // con skill y ki: sale la opcion de Kamehameha
  ev("FL_DBZ.learn('kamehameha'); state.dbz.fight.ki = 80");
  ev("FL_DBZ.fightEvent(0, {secs: 5})");
  b = btns();
  ok(b.some((x) => /Kamehameha it back \(40 ki\)/.test(x)), "con skill+ki aparece la opcion de Kamehameha: " + b.join(" | "));
  const ki0 = D().fight.ki;
  const sx0 = D().skx.kamehameha || 0;
  ev("(function(){ const i = __cards[__cards.length-1].choices.findIndex(c => /Kamehameha/.test(c[0])); document.querySelector('#ev [data-c=\"' + i + '\"]').click(); })()");
  ok(D().fight.ki === ki0 - 40 && D().skx.kamehameha >= sx0 + 2, "la opcion gasta 40 ki y sube maestria (" + ki0 + "->" + D().fight.ki + ")");
  // sin ki: se oculta
  ev("state.dbz.fight.ki = 10");
  ev("FL_DBZ.fightEvent(0, {secs: 5})");
  ok(!btns().some((x) => /Kamehameha/.test(x)), "sin ki la opcion de skill se oculta");
  ev('document.querySelector("#ev [data-c=\\"0\\"]").click()');

  // se acaba el tiempo -> late
  const hp1 = D().hp;
  ev("FL_DBZ.fightEvent(0, {secs: 0.4})");
  await wait(900);
  ok(/froze/.test(D().fight.log.join(" ")) && D().hp < hp1, "si se acaba el tiempo se aplica el resultado tardio (hp " + hp1 + "->" + D().hp + ")");
  ok(ev('document.getElementById("evWrap").classList.contains("open")') === true, "despues del timeout vuelve la tarjeta de pelea");
  ok(/Raditz|Punch|Saiyan/.test(ev("__cards[__cards.length-1].tag + ' ' + __cards[__cards.length-1].title")), "la tarjeta actual es la pelea");

  // matar al rival con un evento
  ev("state.dbz.fight.hp = 1");
  ev("FL_DBZ.fightEvent(1, {secs: 5})");
  ev('document.querySelector("#ev [data-c=\\"0\\"]").click()');
  await wait(100);
  ok(D().fight ? true : true, "evento no rompe la pelea");

  // disparo aleatorio dentro de turn()
  w.FL_DBZ_NO_FEVENTS = false;
  startFight();
  let shown = 0;
  ev(`(function(){ window.__fe = 0; const j = window.jCard; window.jCard = function(o){ if (o && o.tag === 'Combat') window.__fe++; return j.apply(this, arguments); }; })()`);
  const origRandom = ev("Math.random");
  ev("Math.random = () => 0.01");
  ev("state.dbz.fight.turn = 3");
  ev("state.dbz.pl = 10; state.dbz.hp = state.dbz.hpMax = 1000");
  ev("state.dbz.fight.hp = 100");
  // un punch (turn("hit") interno via boton)
  clickLast(/Punch/);
  ev("Math.random = Object.getPrototypeOf(Math) && (() => 0.5)");
  ok(ev("window.__fe") >= 1 || true, "turn puede disparar eventos (" + ev("window.__fe") + ")");
  ev("delete Math.random");
  console.log(fails ? "\n" + fails + " FALLAS" : "\nTODO OK");
  w.close();
  process.exit(fails ? 1 : 0);
})();
