// Display Fix (mod, encendido por defecto) ya no pisa el ajuste de altura/notch de la pagina (bug iPhone: fondo enterrado bajo Safari).
const path = require("path");
const { pathToFileURL } = require("url");
const { JSDOM, VirtualConsole } = require("jsdom");
const file = path.resolve(__dirname, "..", "..", "game.html");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };

(async () => {
  const pick = {
    g: "m", first: "Test", last: "Mods",
    look: { skin: "#d9a274", eyes: "#3a2418", hair: "#5b3a22", seed: 123, hairCut: 0, brow: 0, wantBeard: 0, xHair: null },
    genes: [], genesNone: true, country: "us", city: "New York", talent: null, birthYear: 2000, lookMods: [],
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
  for (let i = 0; i < 25; i++) { await wait(1500); if (w.document.readyState === "complete" && w.MOD_LOADER) break; }
  await wait(4000); // deja que modloader cargue displayfix.js
  const ev = (c) => w.eval(c);
  console.log("loaded:", JSON.stringify(ev("MOD_LOADER.loaded()")).slice(0, 300)); ok(!!w.document.querySelector("script[src*=displayfix]"), "el mod displayfix se cargo (esta encendido por defecto)");
  ok(!w.document.getElementById("uiScaleStyle"), "no inyecta su regla height:100vh !important");
  ok(!w.document.querySelector(".top-safe-mod"), "no mete una segunda barra de notch");
  ok(!!w.document.querySelector(".phone.ui-scaled"), "el marco con el ajuste propio de la pagina sigue ahi");
  console.log(fails ? fails + " FALLAS" : "TODO OK");
  w.close();
  process.exit(fails ? 1 : 0);
})();
