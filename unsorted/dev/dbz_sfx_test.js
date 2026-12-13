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

  const fs = require("fs");
  const fight = () => JSON.parse(ev("JSON.stringify(state.dbz.fight||null)"));
  const sfxPlayed = () => JSON.parse(ev("JSON.stringify(window.__sfx)"));
  ev("window.__sfx = []; window.Audio = function(src){ window.__sfx.push(src); return { play(){ return Promise.resolve(); }, set volume(v){} }; }");
  const lens = JSON.parse(ev("JSON.stringify(window.FL_DBZ_SFX_LEN||{})"));
  const map = JSON.parse(ev("JSON.stringify(window.FL_DBZ_SFX||{})"));
  ok(Object.keys(lens).length === 36 && Object.keys(map).length >= 36, "36 sonidos con su duracion: " + Object.keys(lens).length);
  ok(Object.values(map).every((f) => fs.existsSync(path.resolve(__dirname, "..", f))), "todos los .ogg existen");
  ok(Math.max(...Object.entries(lens).filter(([k]) => !/^mus_|^longkame/.test(k)).map(([, v]) => v)) <= 4.6, "ningun efecto pasa de 4.6 s");

  w.FL_DBZ_NO_FEVENTS = false; w.FL_DBZ_NO_FIGHT_EVENTS = true;
  ev("state.age = 20; state.dbz.pl = 2000; state.dbz.hp = state.dbz.hpMax; state.dbz.ki = state.dbz.kiMax; delete state.dbz.fight");
  ev("FL_DBZ.learn('kamehameha'); FL_DBZ.learn('solar_flare')");
  ev("FL_DBZ.open()"); clickLast(/Find a fight/); clickLast(/Spar: Dojo Rival/);
  ev("Math.random = () => 0.99");
  ev("state.dbz.fight.ki = 100");
  clickLast(/^Skills$/); clickLast(/Kamehameha/);
  ok(sfxPlayed().some((s) => /kamehameha\.ogg/.test(s)), "suena kamehameha.ogg");
  ok(ev("__cards[__cards.length-1].tag") === "Technique" && /Kamehameha!/.test(ev("__cards[__cards.length-1].title")), "sale la cinematica de la tecnica: " + ev("__cards[__cards.length-1].title"));
  ok(fight().hp < 100, "el dano ya se aplico (" + fight().hp + ")");
  // OK la salta
  ev('document.querySelector("#ev [data-c=\\"ok\\"]").click()');
  ok(ev("__cards[__cards.length-1].tag") !== "Technique", "tocar OK salta la cinematica y sigue la pelea");
  // sola: espera la duracion del audio (2.76 s + margen)
  ev("state.dbz.fight.ki = 100");
  clickLast(/^Skills$/); clickLast(/Solar Flare/);
  ok(ev("__cards[__cards.length-1].tag") === "Technique", "Solar Flare tambien tiene cinematica");
  await wait(1700);
  ok(ev("__cards[__cards.length-1].tag") !== "Technique", "avanza sola tras ~1.2 s (lo que dura solarflare.ogg: " + lens.solarflare + "s)");
  ok(sfxPlayed().some((s) => /solarflare\.ogg/.test(s)), "suena solarflare.ogg");

  // sin audio para la clave: no hay cinematica, solo sigue
  ev("window.FL_DBZ_SFX_LEN = {}");
  ev("state.dbz.fight.ki = 100");
  clickLast(/^Skills$/); clickLast(/Kamehameha/);
  ok(ev("__cards[__cards.length-1].tag") !== "Technique", "sin duracion registrada no hay cinematica");
  ev("window.FL_DBZ_SFX_LEN = " + JSON.stringify(lens));

  // transformacion en pelea
  ev("delete state.dbz.fight; state.dbz.pl = 3000000; state.dbz.forms = ['ozaru']; state.dbz.form = null; state.dbz.ki = state.dbz.kiMax; state.dbz.hp = state.dbz.hpMax");
  ev("FL_DBZ.open()"); clickLast(/Find a fight/); clickLast(/Spar: Dojo Rival/);
  ev("state.dbz.ki = state.dbz.kiMax");
  clickLast(/^Transform/);
  ok(ev("state.dbz.form") === "ozaru" && sfxPlayed().some((s) => /transform\.ogg/.test(s)), "transformarse suena transform.ogg");
  ok(ev("__cards[__cards.length-1].tag") === "Transformation", "y muestra la cinematica de la forma");
  ev('document.querySelector("#ev [data-c=\\"ok\\"]").click()');

  // esfera y over 9000
  ev("delete state.dbz.fight; state.dbz.balls = 0; state.dbz.o9k = 0; state.dbz.pl = 20000; Math.random = () => 0.01");
  ev("FL_DBZ.tick && 0");
  ev("window.__sfx = []; state.dbz.lastYear = -1; FL_DBZ.tick()");
  ev("delete Math.random");
  ok(sfxPlayed().some((s) => /over9000\.ogg/.test(s)) && ev("state.dbz.o9k") === 1, "pasar de 9000 suena over9000.ogg (una vez)");
  console.log(fails ? "\n" + fails + " FALLAS" : "\nTODO OK");
  w.close();
  process.exit(fails ? 1 : 0);
})();
