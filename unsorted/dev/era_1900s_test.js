// Nacer 1900-1979: era vieja, newCentury, transicion a moderno en 1985.
const path = require("path");
const { pathToFileURL } = require("url");
const { JSDOM, VirtualConsole } = require("jsdom");
const file = path.resolve(__dirname, "..", "..", "game.html");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };
async function run(year, era) {
  const pick = { g: "m", first: "Test", last: "Era", look: { skin: "#d9a274", eyes: "#3a2418", hair: "#5b3a22", seed: 1, hairCut: 0, brow: 0, wantBeard: 0, xHair: null }, genes: [], genesNone: true, country: "us", city: "New York", talent: null, birthYear: year, era };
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
  for (let i = 0; i < 25; i++) { await wait(1500); if (w.document.readyState === "complete" && typeof w.eval("typeof state") === "string" && w.eval("typeof state.birthYear") === "number") break; }
  w.HTMLMediaElement.prototype.play = () => Promise.resolve();
  const ev = (c) => w.eval(c);
  ok(ev("state.birthYear") === year, `${year}: birthYear respetado`);
  ok(ev("state.era") === "1800s", `${year}: era vieja`);
  ok(ev("!!state.newCentury") === true, `${year}: newCentury al nacer`);
  ok(ev(`eraOf(${year})`) === (year < 1946 ? "early1900s" : "midcentury"), `${year}: eraOf`);
  ev(`state.age = ${1984 - year}`);
  ev('document.getElementById("ageBtn").click()');
  ok(ev("state.era") === "1800s" || ev("state.era") === null, `${year}: sigue vivo tras Age`);
  ev(`state.age = ${1986 - year}`);
  ev('document.getElementById("ageBtn").click()');
  ok(ev("state.era") === null, `${year}: transicion a moderno en 1985`);
  w.close();
}
(async () => { for (const y of [1900, 1945, 1979]) await run(y, "1800s"); console.log(fails ? "FALLAS: " + fails : "TODO OK"); process.exit(fails ? 1 : 0); })();
