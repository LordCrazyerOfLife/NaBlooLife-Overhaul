// Mods de usuario: hasta 100 MB, guardados en IndexedDB del dispositivo (no en localStorage ni en servidores).
// jsdom no trae IndexedDB: se inyecta uno falso en memoria con la misma interfaz minima (open/transaction/put/get/delete).
const path = require("path");
const { pathToFileURL } = require("url");
const { JSDOM, VirtualConsole } = require("jsdom");
const file = path.resolve(__dirname, "..", "..", "game.html");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };

const STORE = new Map(); // id -> code (lo que guardaria IndexedDB)
let QUOTA = false;
function fakeIDB() {
  return {
    open(name) {
      const req = {};
      // solo se simula la base de los mods; para cualquier otra (la del juego) falla como si no hubiera IndexedDB
      if (name !== "fl-mods") { setTimeout(() => { req.error = new Error("no idb"); req.onerror && req.onerror(); }, 0); return req; }
      setTimeout(() => {
        const dbo = {
          transaction() {
            const t = {};
            const q = { result: undefined };
            t.objectStore = () => ({
              put(v, k) { if (QUOTA) { const e = new Error("quota"); e.name = "QuotaExceededError"; setTimeout(() => { t.error = e; t.onabort && t.onabort(); }, 0); return q; } STORE.set(k, v); setTimeout(() => t.oncomplete && t.oncomplete(), 0); return q; },
              get(k) { q.result = STORE.get(k); setTimeout(() => t.oncomplete && t.oncomplete(), 0); return q; },
              delete(k) { STORE.delete(k); setTimeout(() => t.oncomplete && t.oncomplete(), 0); return q; },
            });
            return t;
          },
        };
        req.result = dbo;
        dbo.createObjectStore = () => {};
        req.onupgradeneeded && req.onupgradeneeded();
        req.onsuccess && req.onsuccess();
      }, 0);
      return req;
    },
  };
}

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
      Object.defineProperty(win, "indexedDB", { value: fakeIDB(), configurable: true });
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
  for (let i = 0; i < 25; i++) { await wait(1500); if (w.document.readyState === "complete" && w.MOD_LOADER && w.FL_MODS_USER) break; }
  w.HTMLMediaElement.prototype.play = () => Promise.resolve();
  const ev = (c) => w.eval(c);
  await wait(800);
  const MSGS = [];
  w.notice = (t, m) => MSGS.push(String(t) + " " + String(m));
  ok(ev("FL_MODS_USER.maxBytes") === 100 * 1024 * 1024, "limite por mod: 100 MB");

  // 1) pegar un mod de 6 MB (antes el limite era 1.5 MB): va al IndexedDB, no a localStorage
  const pad = "x".repeat(6 * 1024 * 1024);
  ev('FL_MODS_USER.addCode()');
  ev(`document.getElementById("mwName").value = "Big mod"; document.getElementById("mwCode").value = "window.__big = 1; /*${pad}*/";`);
  ev('document.getElementById("mwSave").click()');
  await wait(1500);
  const list = JSON.parse(ev('localStorage.getItem("fl-user-mods")'));
  const big = list.find((m) => m.name === "Big mod");
  ok(!!big && big.idb === 1 && big.code === undefined, "mod grande: en la lista solo metadatos (idb=1, sin code)");
  ok(!!big && big.size > 6 * 1024 * 1024, "se guarda el tamaño real (" + (big && (big.size / 1048576).toFixed(1)) + " MB)");
  ok(!!big && STORE.has(big.id) && STORE.get(big.id).length > 6e6, "el codigo esta en IndexedDB del dispositivo");
  ok(ev("localStorage.getItem('fl-user-mods').length") < 2000, "localStorage sigue chico (" + ev("localStorage.getItem('fl-user-mods').length") + " bytes)");
  ok(ev("window.__big") === 1, "el mod se ejecuta al instalarlo");

  // 2) pasa a pestaña Mods: muestra el tamaño y se puede quitar (borra del IndexedDB)
  ev('MOD_LOADER.open("mods")');
  ok(/6\.\d MB on this device/.test(ev("sList.textContent")), "la lista muestra 'x MB on this device'");
  ev('sList.querySelector("[data-umdel]").click()');
  await wait(300);
  ok(!STORE.has(big.id), "Remove borra tambien el codigo del IndexedDB");

  // 3) mod viejo con el codigo dentro de localStorage -> migra solo a IndexedDB
  ev('localStorage.setItem("fl-user-mods", JSON.stringify([{ id: "umold1", name: "Old mod", code: "window.__old = 1;", enabled: true, added: 1 }]))');
  await ev("(async()=>{ await FL_MODS_USER.load(); })()");
  await wait(600);
  const l2 = JSON.parse(ev('localStorage.getItem("fl-user-mods")'));
  ok(l2[0].idb === 1 && l2[0].code === undefined && STORE.get("umold1") === "window.__old = 1;", "mod viejo migrado de localStorage a IndexedDB");
  ok(ev("window.__old") === 1, "el mod viejo se ejecuta tras migrar");

  // 4) disco lleno: no se guarda, avisa y no deja basura
  QUOTA = true;
  const before = ev('localStorage.getItem("fl-user-mods")');
  ev('FL_MODS_USER.addCode()');
  ev('document.getElementById("mwName").value = "No room"; document.getElementById("mwCode").value = "window.__nr = 1; /*' + "y".repeat(3 * 1024 * 1024) + '*/";');
  ev('document.getElementById("mwSave").click()');
  await wait(800);
  ok(ev('localStorage.getItem("fl-user-mods")') === before && ev("window.__nr") === undefined, "sin espacio: no se guarda ni se ejecuta");
  ok(MSGS.some((m) => /Not enough space/.test(m)), "avisa 'Not enough space'");
  QUOTA = false;

  // 5) demasiado grande: 101 MB se rechaza
  ev('FL_MODS_USER.addCode()');
  ev('document.getElementById("mwName").value = "Huge"; document.getElementById("mwCode").value = "a".repeat(101 * 1024 * 1024);');
  ev('document.getElementById("mwSave").click()');
  await wait(800);
  ok(MSGS.some((m) => /Too big/.test(m)), "101 MB: 'Too big'");

  // 6) instalar desde el Workshop (FL_MODS_USER.add): el codigo va al IndexedDB, no a localStorage
  const pad2 = "z".repeat(4 * 1024 * 1024);
  ev('(async () => { window.__shopId = await FL_MODS_USER.add({ name: "Shop mod", code: "window.__shop = 1; /*' + pad2 + '*/" }); })()');
  await wait(1200);
  const shopId = ev("window.__shopId");
  ok(!!shopId, "add() devuelve el id del mod del Workshop");
  const l3 = JSON.parse(ev('localStorage.getItem("fl-user-mods")'));
  const shop = l3.find((m) => m.name === "Shop mod");
  ok(!!shop && shop.idb === 1 && shop.code === undefined, "instalar desde el Workshop no mete el codigo en localStorage");
  ok(!!shop && STORE.has(shop.id) && STORE.get(shop.id).length > 4e6, "el codigo del mod del Workshop queda en IndexedDB");
  ok(ev("localStorage.getItem('fl-user-mods').length") < 2000, "la lista del Workshop sigue chica (" + ev("localStorage.getItem('fl-user-mods').length") + " bytes)");
  QUOTA = true;
  ev('(async () => { window.__shop2Id = await FL_MODS_USER.add({ name: "No room shop", code: "window.__nrshop = 1" }); })()');
  await wait(600);
  ok(ev("window.__shop2Id") === null, "sin espacio en el IndexedDB, add() devuelve null");
  ok(!JSON.parse(ev('localStorage.getItem("fl-user-mods")')).some((m) => m.name === "No room shop"), "sin espacio no queda una entrada rota");
  QUOTA = false;

  console.log(fails ? "\n" + fails + " FALLAS" : "\nTODO OK");
  w.close();
  process.exit(fails ? 1 : 0);
})();
