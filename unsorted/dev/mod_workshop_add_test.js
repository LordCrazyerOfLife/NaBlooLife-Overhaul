// FL_MODS_USER.add (la ruta que usa el Workshop para instalar): el codigo va al IndexedDB y en
// localStorage solo queda la lista. Antes metia el codigo entero en localStorage y en un telefono
// con poco espacio salia "Storage full" y el mod no se guardaba.
// Run from unsorted/:  node dev/mod_workshop_add_test.js
const path = require("path"),
  vm = require("vm"),
  fs = require("fs");
let fails = 0;
const ok = (c, m) => {
  if (!c) fails++;
  console.log((c ? "  ok   " : "  FAIL ") + m);
};
const SRC = fs.readFileSync(path.join(__dirname, "..", "mod-workshop.js"), "utf8");

function boot({ quota = false, noIdb = false, lsThrows = false } = {}) {
  const store = new Map();
  const mem = new Map();
  const notes = [];
  const w = { console, Math, JSON, Object, Array, String, Number, Boolean, Date, Uint8Array, Map, Set, Promise, isNaN };
  w.window = w;
  w.setTimeout = (fn) => Promise.resolve().then(fn);
  w.navigator = { storage: { persist: () => Promise.resolve() } };
  w.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => {
      if (lsThrows) throw new Error("quota");
      mem.set(k, String(v));
    },
    removeItem: (k) => mem.delete(k),
  };
  w.notice = (t, m) => notes.push(`${t}: ${m}`);
  w.play = () => {};
  w.openMainMenu = () => {};
  w.sList = {};
  w.document = { querySelector: (s) => (s === ".phone" ? {} : null), getElementById: () => null };
  if (!noIdb)
    w.indexedDB = {
      open() {
        const req = {};
        req.result = {
          createObjectStore() {},
          transaction() {
            const t = {};
            const q = { result: undefined };
            t.objectStore = () => ({
              put(v, k) {
                if (quota) {
                  const e = new Error("quota");
                  e.name = "QuotaExceededError";
                  Promise.resolve().then(() => {
                    t.error = e;
                    t.onabort && t.onabort();
                  });
                  return q;
                }
                store.set(k, v);
                Promise.resolve().then(() => t.oncomplete && t.oncomplete());
                return q;
              },
              get(k) {
                q.result = store.get(k);
                Promise.resolve().then(() => t.oncomplete && t.oncomplete());
                return q;
              },
              delete(k) {
                store.delete(k);
                Promise.resolve().then(() => t.oncomplete && t.oncomplete());
                return q;
              },
            });
            return t;
          },
        };
        // los handlers se asignan despues de open(), asi que se llaman en un microtask
        Promise.resolve().then(() => {
          req.onupgradeneeded && req.onupgradeneeded();
          req.onsuccess && req.onsuccess();
        });
        return req;
      },
    };
  const ctx = vm.createContext(w);
  vm.runInContext(SRC, ctx, { filename: "mod-workshop.js" });
  return { w, ctx, store, mem, notes };
}

(async () => {
  // 1) instalar como el Workshop: codigo grande, lista chica
  const a = boot();
  const big = "window.__shop = 1; /*" + "x".repeat(3 * 1024 * 1024) + "*/";
  const id = await a.ctx.FL_MODS_USER.add({ name: "Shop mod", code: big, size: big.length, wsId: "ws-1" });
  ok(!!id, "add devuelve el id del mod");
  const list = JSON.parse(a.mem.get("fl-user-mods"));
  const item = list.find((m) => m.name === "Shop mod");
  ok(!!item && item.code === undefined, "en localStorage no queda el codigo");
  ok(!!item && item.idb === 1 && item.wsId === "ws-1", "la entrada guarda idb=1 y el wsId");
  ok(!!item && a.store.get(item.id) === big, "el codigo esta entero en el IndexedDB");
  ok(a.mem.get("fl-user-mods").length < 1500, "la lista sigue chica (" + a.mem.get("fl-user-mods").length + " bytes)");

  // 2) el dispositivo no tiene espacio en el IndexedDB
  const b = boot({ quota: true });
  const id2 = await b.ctx.FL_MODS_USER.add({ name: "No room", code: "window.__nr = 1;" });
  ok(id2 === null, "sin espacio en IndexedDB, add devuelve null");
  ok(!JSON.parse(b.mem.get("fl-user-mods") || "[]").some((m) => m.name === "No room"), "no queda una entrada rota");
  ok(b.notes.some((n) => /Not enough space/.test(n)), "avisa 'Not enough space'");

  // 3) localStorage lleno: igual se instala (la lista tambien va al IndexedDB)
  const c = boot({ lsThrows: true });
  const id3 = await c.ctx.FL_MODS_USER.add({ name: "Meta full", code: "window.__mf = 1;" });
  ok(!!id3, "con localStorage lleno, add igual devuelve el id");
  ok(!c.notes.some((n) => /Storage full/.test(n)), "no avisa 'Storage full'");
  await new Promise((r) => setTimeout(r, 20));
  ok(c.store.has(id3) && c.store.has("__list__"), "codigo y lista quedan en el IndexedDB");

  // 4) navegador sin IndexedDB y mod chico: sigue guardandose inline como antes
  const d = boot({ noIdb: true });
  const id4 = await d.ctx.FL_MODS_USER.add({ name: "Small", code: "window.__small = 1;" });
  ok(!!id4, "sin IndexedDB un mod chico se guarda igual");
  const small = JSON.parse(d.mem.get("fl-user-mods")).find((m) => m.name === "Small");
  ok(!!small && small.code === "window.__small = 1;", "mod chico: el codigo queda inline (compatibilidad)");

  console.log(fails ? "\n" + fails + " FALLAS" : "\nTODO OK");
  process.exit(fails ? 1 : 0);
})();
