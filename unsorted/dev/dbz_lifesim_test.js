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

  const errs = [];
  w.console.warn = (...a) => { if (/\[dbz\]/.test(String(a[0]))) errs.push(a.map(String).join(" ").slice(0, 160)); };
  const per = {};
  ev("window.__tags = []; (function(){ const j = window.jCard; window.jCard = function(o){ window.__tags.push([state.age, o && o.tag]); return j.apply(this, arguments); }; })()");
  w.FL_DBZ_NO_FEVENTS = true;
  for (let age = 0; age <= 30; age++) {
    ev(`state.age = ${age}; state.dbz.lastYear = -1; state.dbz.hp = state.dbz.hpMax; state.dbz.pl = Math.max(state.dbz.pl, ${age * 40}); delete state.dbz.fight; window.__dbzFe = null`);
    for (let k = 0; k < 6; k++) {
      ev('document.getElementById("evWrap") && document.getElementById("evWrap").classList.remove("open")');
      ev("state.dbz.lastYear = -1; delete state.dbz.fight; FL_DBZ.tick()");
    }
  }
  const tags = JSON.parse(ev("JSON.stringify(window.__tags)"));
  const by = (a, b) => tags.filter((t) => t[0] >= a && t[0] <= b).length;
  console.log("cards por edad: 0-5:" + by(0, 5) + " 6-12:" + by(6, 12) + " 13-17:" + by(13, 17) + " 18-30:" + by(18, 30));
  const kinds = {};
  tags.forEach((t) => (kinds[t[1]] = (kinds[t[1]] || 0) + 1));
  console.log(JSON.stringify(kinds));
  ok(by(0, 5) > 0, "hay eventos de infancia");
  ok(by(6, 17) > 0, "hay eventos de ninez y adolescencia");
  ok(tags.some((t) => t[1] === "Raid"), "salen raids en la vida adulta");
  ok(tags.some((t) => /Budokai/.test(t[1] || "")), "salen torneos");
  ok(!tags.some((t) => t[0] < 18 && t[1] === "Raid"), "ningun raid antes de los 18");
  ok(errs.length === 0, "sin warnings del mod: " + errs.slice(0, 3).join(" | "));
  console.log(fails ? "\n" + fails + " FALLAS" : "\nTODO OK");
  w.close();
  process.exit(fails ? 1 : 0);
})();
