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


  const cls = () => ev('document.querySelector(".phone").className');
  const th = () => ev('localStorage.getItem("bitlifepp-theme")');
  ev("renderStats()");
  ok(/dbz-theme/.test(cls()) && /dbz/.test(th()), "al empezar vida DBZ se activa el theme solo: " + th() + " | " + cls());
  ok(ev("state.dbz.themed") === 1, "queda marcado por vida");
  ok(ev('localStorage.getItem("dbz-prev-theme")') !== null, "guarda el theme anterior");
  // el usuario elige otro: se respeta
  ev('localStorage.setItem("bitlifepp-theme","light"); applyTheme("light"); renderStats()');
  ok(th() === "light" && !/dbz-theme/.test(cls()), "si eliges otro theme no se vuelve a forzar");
  // vida normal: devuelve el anterior
  ev('localStorage.setItem("bitlifepp-theme","dbz-dark"); applyTheme("dbz-dark")');
  const prev = ev('localStorage.getItem("dbz-prev-theme")');
  ev('state.species = "Human"; renderStats()');
  ok(th() === prev && !/dbz-theme/.test(cls()), "en vida normal vuelve al theme de antes (" + prev + ")");
  ok(ev('localStorage.getItem("dbz-prev-theme")') === null, "limpia el guardado");
  console.log(fails ? "\n" + fails + " FALLAS" : "\nTODO OK");
  w.close();
  process.exit(fails ? 1 : 0);
})();
