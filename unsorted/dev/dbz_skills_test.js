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


  ev(`(function(){ window.__cards = []; const j = window.jCard; window.jCard = function(o){ window.__cards.push(o); return j.apply(this, arguments); }; })()`);
  const last = (k) => ev(`__cards[__cards.length-1]${k ? "." + k : ""}`);
  const clickLast = (re) => ev(`(function(){ const c = __cards[__cards.length-1].choices.find(c => ${re}.test(c[0])); if(!c) throw new Error("sin boton ${re}"); c[1](); })()`);
  const sk = JSON.parse(ev("JSON.stringify(Object.keys(FL_DBZ.skills))"));
  ok(sk.length === 13, "13 skills en el catalogo: " + sk.length);
  const evs = JSON.parse(ev("JSON.stringify(FL_DBZ.events.map(e=>[e.cat,!!(e.fx&&e.fx.skill),e.need]))"));
  ok(evs.length >= 430, "eventos totales >= 430: " + evs.length);
  ok(evs.filter((e) => e[1]).length >= 11, "eventos que ensenan skill: " + evs.filter((e) => e[1]).length);
  ok(D().skills && D().skills.length === 0, "Saiyan arranca sin skills");
  ok(ev("FL_DBZ.hasSkill('kamehameha')") === false, "no tiene Kamehameha");

  // maestros -> skill
  // forzar via API simple: terminar sesiones
  ev("state.dbz.train.roshi = 3; state.dbz.pl = 100");
  ev(`(function(){ FL_DBZ.open(); })()`); clickLast(/^Train$/); clickLast(/Muten Roshi/);
  ok(ev("FL_DBZ.hasSkill('kamehameha')"), "terminar con Roshi ensena Kamehameha");

  // eventos: aprender y maestria
  const hpBefore = D().hpMax;
  ev("state.dbz.pl = 500; state.dbz.skills = state.dbz.skills.filter(x => x !== 'sacred_water')");
  const txt = ev("FL_DBZ.learn('sacred_water')");
  ok(ev("FL_DBZ.hasSkill('sacred_water')") && D().hpMax === hpBefore + 40, "Sacred Water da +40 vida max (" + hpBefore + "->" + D().hpMax + ")");
  ev("FL_DBZ.learn('kamehameha')");
  ok(D().skx.kamehameha === 3, "aprender de nuevo sube maestria");

  // accesorio: Scouter -> Scan
  ev("state.dbz.pl = 3000; state.money = 1e9; state.age = 20");
  ev("FL_DBZ.buy('a:scouter')");
  ok(ev("FL_DBZ.hasSkill('scan')"), "el Scouter da Scan");
  ev("FL_DBZ.buy('a:pole')");
  ok(ev("FL_DBZ.hasSkill('pole_strike')"), "el Power Pole da Pole Strike");
  // manual
  ev("FL_DBZ.buy('k:solar_flare')");
  ok(ev("FL_DBZ.hasSkill('solar_flare')"), "manual de Solar Flare");
  const m0 = ev("state.money");
  ev("FL_DBZ.buy('k:kienzan')");
  ok(!ev("FL_DBZ.hasSkill('kienzan')") && ev("state.money") === m0 && /league/.test(last("title")), "manual de Kienzan bloqueado por poder");
  ev("state.dbz.pl = 30000000; FL_DBZ.buy('k:kienzan')");
  ok(ev("FL_DBZ.hasSkill('kienzan')"), "Kienzan comprable con poder 30M");

  // pelea con skills
  ev("state.dbz.pl = 2000; state.dbz.hp = state.dbz.hpMax; state.dbz.ki = state.dbz.kiMax; delete state.dbz.fight");
  ev("FL_DBZ.open()"); clickLast(/Find a fight/); clickLast(/Raditz/);
  ok(!!D().fight, "empieza pelea con Raditz");
  const choices = JSON.parse(ev("JSON.stringify(__cards[__cards.length-1].choices.map(c=>c[0]))"));
  ok(choices.includes("Skills"), "la pelea muestra boton Skills: " + choices.join(" | "));
  clickLast(/^Skills$/);
  const sm = JSON.parse(ev("JSON.stringify(__cards[__cards.length-1].choices.map(c=>c[0]))"));
  ok(sm.some((x) => /Kamehameha/.test(x)) && sm.some((x) => /Solar Flare/.test(x)) && !sm.some((x) => /Scan|Sacred/.test(x)), "menu de skills: solo las activas: " + sm.join(" | "));
  const f0 = D().fight;
  clickLast(/Kamehameha/);
  const f1 = D().fight || {};
  ok(f1.ki === f0.ki - 40 && f1.hp < f0.hp, "Kamehameha gasta 40 ki y baja la vida del rival (" + f0.hp + "->" + f1.hp + ")");
  ok(D().skx.kamehameha === 4, "usarla sube su contador");
  ev("state.dbz.fight.ki = 80");
  const myHp = D().hp;
  clickLast(/^Skills$/); clickLast(/Solar Flare/);
  ok(D().fight && D().hp === myHp && /can't counter/.test(D().fight.log.join(" ")), "Solar Flare: el rival no contraataca");
  // sin ki
  ev("state.dbz.fight.ki = 5");
  clickLast(/^Skills$/); clickLast(/Kamehameha/);
  ok(/Not enough ki/.test(D().fight.log.join(" ")), "sin ki avisa");

  // pasivas
  ev("delete state.dbz.fight");
  ok(Math.abs(ev("FL_DBZ.skills.ki_sense.cut") - 0.15) < 1e-9, "Ki Sense corta 15%");

  // migracion de vida vieja
  ev("delete state.dbz.skills; delete state.dbz.skx; state.dbz.train.kami = 5; state.dbz.beaten = ['vegeta']");
  ev("FL_DBZ.open()");
  ok(ev("FL_DBZ.hasSkill('ki_sense')") && ev("FL_DBZ.hasSkill('galick')"), "vida vieja recupera skills de maestros y jefes");

  // tarjeta de skills
  ev("FL_DBZ.open()"); clickLast(/^Skills$/);
  ok(/Skills/.test(last("title")) && last("rows").length === 13, "tarjeta Skills con 13 filas");
  console.log(fails ? "\n" + fails + " FALLAS" : "\nTODO OK");
  w.close();
  process.exit(fails ? 1 : 0);
})();
