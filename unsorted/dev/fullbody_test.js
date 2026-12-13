// fullbody.js sobre game.html real (jsdom, sin canvas): la fila aparece en Accessories, abre la pantalla y el armario lista el catalogo.
const path = require("path"), fs = require("fs");
const { pathToFileURL } = require("url");
const { JSDOM, VirtualConsole } = require("jsdom");
const file = path.resolve(__dirname, "..", "..", "game.html");
const root = path.resolve(__dirname, "..");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };
(async () => {
  const pick = { g: "m", first: "Test", last: "Fb", look: { skin: "#d9a274", eyes: "#3a2418", hair: "#5b3a22", seed: 1, hairCut: 0, brow: 0, wantBeard: 0, xHair: null }, genes: [], genesNone: true, country: "us", city: null, talent: null, birthYear: 2000 };
  const dom = await JSDOM.fromFile(file, { runScripts: "dangerously", resources: "usable", pretendToBeVisual: true, virtualConsole: new VirtualConsole(), url: pathToFileURL(file).href,
    beforeParse(win) {
      win.ResizeObserver = win.ResizeObserver || class { observe() {} unobserve() {} disconnect() {} };
      win.fetch = async (u) => { const p = path.join(root, u); return fs.existsSync(p) ? { ok: true, json: async () => JSON.parse(fs.readFileSync(p, "utf8")) } : { ok: false }; };
      const mem = new Map();
      const ls = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
      Object.defineProperty(win, "localStorage", { value: ls, configurable: true });
      Object.defineProperty(win, "sessionStorage", { value: ls, configurable: true });
      ls.setItem("bitlifepp-pick", JSON.stringify(pick));
    } });
  const w = dom.window;
  for (let i = 0; i < 30; i++) { await wait(1500); try { if (w.eval("typeof state.birthYear") === "number" && w.eval("typeof FL_FULLBODY") === "object" && w.eval("typeof FL_ACCPLUS") === "object") break; } catch (e) {} }
  w.HTMLMediaElement.prototype.play = () => Promise.resolve();
  const ev = (c) => w.eval(c);
  ok(ev("typeof FL_FULLBODY.draw") === "function", "FL_FULLBODY cargado");
  ok(ev("FL_FULLBODY.kindOf('Black Cargo Pants')") === "bottom" && ev("FL_FULLBODY.kindOf('Adidas Trefoil Black Tee')") === "top" && ev("FL_FULLBODY.kindOf('Gold Cuban Chain')") === null, "clasifica ropa (top/bottom/otro)");
  ev("state.age=20;openAccessories()");
  await wait(100);
  ok(!!ev("document.querySelector('[data-fb=\"1\"]')"), "fila 'Full Body & Wardrobe' en Accessories");
  ev("document.querySelector('[data-fb=\"1\"]').click()");
  await wait(600);
  ok(ev("sTitle.textContent") === "FULL BODY" && !!ev("document.getElementById('flBodyCv')"), "abre la pantalla con el lienzo");
  ev("document.querySelector('[data-wd=\"top\"]').click()");
  ok(ev("sTitle.textContent") === "TOPS" && ev("document.querySelectorAll('[data-pk]').length") > 30, "lista de tops (" + ev("document.querySelectorAll('[data-pk]').length") + ")");
  ev("document.querySelectorAll('[data-pk]')[3].click()");
  await wait(300);
  ok(/^ropa\//.test(ev("state.wardrobe.top||''")), "ponerse un top lo guarda en state.wardrobe: " + ev("state.wardrobe.top"));
  ev("document.querySelector('[data-wd=\"shoes\"]').click()");
  ok(ev("document.querySelectorAll('[data-pk]').length") > 60, "lista de tenis (" + ev("document.querySelectorAll('[data-pk]').length") + ")");
  ev("document.querySelectorAll('[data-pk]')[2].click()");
  await wait(300);
  ev("document.querySelector('[data-wd=\"clear\"]').click()");
  await wait(300);
  ok(Object.keys(ev("state.wardrobe")).length === 0, "quitar todo vacia el armario");
  console.log(fails ? "FALLAS: " + fails : "TODO OK");
  process.exit(fails ? 1 : 0);
})();
