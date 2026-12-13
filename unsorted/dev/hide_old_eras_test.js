// 1800s y WW1/WW2 ocultos (FL_HIDE_OLD_ERAS): una vida pedida en 1850 con era 1800s sale moderna.
const path = require("path");
const { pathToFileURL } = require("url");
const { JSDOM, VirtualConsole } = require("jsdom");
const file = path.resolve(__dirname, "..", "..", "game.html");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };

(async () => {
  const pick = {
    g: "m", first: "Test", last: "Old",
    look: { skin: "#d9a274", eyes: "#3a2418", hair: "#5b3a22", seed: 123, hairCut: 0, brow: 0, wantBeard: 0, xHair: null },
    genes: [], genesNone: true, country: "us", city: "New York", talent: null, birthYear: 1850, era: "1800s", lookMods: [],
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
  for (let i = 0; i < 25; i++) { await wait(1500); if (w.document.readyState === "complete" && w.state && w.state.birthYear) break; }
  const ev = (c) => w.eval(c);
  ok(ev("window.FL_HIDE_OLD_ERAS") === true, "bandera FL_HIDE_OLD_ERAS activa");
  ok(ev("state.era") === null && !ev("isOldEra()"), "era 1800s pedida -> vida moderna (era=" + ev("state.era") + ")");
  ok(ev("state.birthYear") >= 1980, "año de nacimiento >= 1980 (" + ev("state.birthYear") + ")");
  ok(ev("typeof WW") === "object", "ww.js carga sin errores");
  console.log(fails ? fails + " FALLAS" : "TODO OK");
  w.close();
  process.exit(fails ? 1 : 0);
})();
