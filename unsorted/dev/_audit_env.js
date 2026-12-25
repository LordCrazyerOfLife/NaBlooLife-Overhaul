// Shared jsdom harness for NaBlooLife audit tests.
// Adds what jsdom lacks: canvas 2D stub, IndexedDB, blob: script URLs, structuredClone.
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const { JSDOM, VirtualConsole, requestInterceptor } = require("jsdom");

const GAME = path.resolve(__dirname, "..", "..", "game.html");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function fakeIDB() {
  const dbs = new Map(); // name -> { version, stores: Map(name -> { keyPath, data: Map }) }
  function connect(name) {
    if (!dbs.has(name)) dbs.set(name, { version: 1, stores: new Map() });
    const info = dbs.get(name);
    const db = {
      objectStoreNames: { contains: (n) => info.stores.has(n) },
      createObjectStore(storeName, opts = {}) {
        if (!info.stores.has(storeName)) info.stores.set(storeName, { keyPath: opts.keyPath || null, data: new Map() });
        return {};
      },
      transaction(storeName, mode) {
        const tx = { mode: mode || "readonly", error: null, oncomplete: null, onerror: null, onabort: null };
        const finish = (fn) => setTimeout(() => { try { fn(); } catch (e) { tx.error = e; tx.onerror && tx.onerror(); } }, 0);
        tx.objectStore = (n) => {
          const st = info.stores.get(n);
          if (!st) throw new Error("No object store " + n);
          return {
            put(value, key) {
              let k = key;
              if (k === undefined && st.keyPath) k = value && value[st.keyPath];
              finish(() => {
                st.data.set(k, value);
                tx.oncomplete && tx.oncomplete();
              });
              return { result: k };
            },
            get(k) {
              const q = { result: undefined };
              finish(() => {
                q.result = st.data.get(k);
                tx.oncomplete && tx.oncomplete();
              });
              return q;
            },
            getAll() {
              const q = { result: [] };
              finish(() => {
                q.result = [...st.data.values()];
                tx.oncomplete && tx.oncomplete();
              });
              return q;
            },
            delete(k) {
              finish(() => {
                st.data.delete(k);
                tx.oncomplete && tx.oncomplete();
              });
              return {};
            },
          };
        };
        return tx;
      },
      close() {},
    };
    return db;
  }
  return {
    open(name) {
      const req = {};
      const isNew = !dbs.has(name);
      setTimeout(() => {
        if (isNew && req.onupgradeneeded) {
          const db = connect(name);
          req.result = db;
          try { req.onupgradeneeded({ target: req }); } catch (e) {}
        }
        req.result = req.result || connect(name);
        req.onsuccess && req.onsuccess({ target: req });
      }, 0);
      return req;
    },
    deleteDatabase(name) {
      const req = {};
      setTimeout(() => { dbs.delete(name); req.onsuccess && req.onsuccess(); }, 0);
      return req;
    },
    _dbs: dbs,
  };
}

/**
 * Boot the real game.html in jsdom.
 * opts: { storage: Map (reuse localStorage), idb, pick, modsEnabled: {id: bool}, quiet: bool }
 */
async function boot(opts = {}) {
  const mem = opts.storage || new Map();
  if (!mem.has("bitlifepp-pick") && opts.pick !== null) {
    const pick = opts.pick || {
      g: "m", first: "Test", last: "Audit",
      look: { skin: "#d9a274", eyes: "#3a2418", hair: "#5b3a22", seed: 123, hairCut: 0, brow: 0, wantBeard: 0, xHair: null },
      genes: [], genesNone: true, country: "us", city: "New York", talent: null, birthYear: 1990, lookMods: [],
    };
    mem.set("bitlifepp-pick", JSON.stringify(pick));
  }
  if (opts.modsEnabled) mem.set("modloader-enabled", JSON.stringify(opts.modsEnabled));
  const idb = opts.idb || fakeIDB();
  const blobs = new Map();
  let blobSeq = 0;
  const logs = [];
  const interceptor = requestInterceptor((request) => {
    if (request.url.startsWith("blob:audit/")) {
      const code = blobs.get(request.url);
      if (code == null) return new Response("", { status: 404 });
      return new Response(code, { headers: { "Content-Type": "application/javascript" } });
    }
    return undefined;
  });
  const vc = new VirtualConsole();
  if (!opts.quiet) {
    vc.on("jsdomError", (e) => {
      const m = String((e && e.message) || e);
      if (/Could not load script|Not implemented/.test(m)) return;
      logs.push("JSDOMERR: " + m);
    });
    vc.on("warn", (...a) => logs.push("WARN: " + a.join(" ")));
  }
  const dom = await JSDOM.fromFile(GAME, {
    runScripts: "dangerously", resources: { interceptors: [interceptor] }, pretendToBeVisual: true, virtualConsole: vc,
    url: pathToFileURL(GAME).href,
    beforeParse(win) {
      const grad = { addColorStop() {} };
      const ctx = new Proxy({}, {
        get: (t, k) => {
          if (k === "createRadialGradient" || k === "createLinearGradient" || k === "createPattern") return () => grad;
          if (k === "measureText") return () => ({ width: 10 });
          if (k === "getImageData") return () => ({ data: new Uint8ClampedArray(4) });
          if (k === "canvas") return { width: 100, height: 100 };
          if (k === "save" || k === "restore") return () => {};
          return () => {};
        },
        set: () => true,
      });
      win.HTMLCanvasElement.prototype.getContext = () => ctx;
      win.ResizeObserver = win.ResizeObserver || class { observe() {} unobserve() {} disconnect() {} };
      win.structuredClone = win.structuredClone || ((v) => global.structuredClone(v));
      // jsdom has no Web Animations API; several UI helpers call el.animate()
      if (win.Element && !win.Element.prototype.animate)
        win.Element.prototype.animate = () => ({ cancel() {}, finish() {}, play() {}, pause() {}, reverse() {}, addEventListener() {}, removeEventListener() {}, finished: Promise.resolve(), onfinish: null });
      win.performance.getEntriesByType = () => [];
      win.fetch = () => Promise.reject(new Error("offline"));
      if (win.navigator && !win.navigator.storage) {
        try { Object.defineProperty(win.navigator, "storage", { value: { persist: () => Promise.resolve() }, configurable: true }); } catch (e) {}
      }
      class FakeBlob {
        constructor(parts = [], options = {}) {
          this.parts = parts.map((p) => String(p));
          this.type = options.type || "";
          this.size = this.parts.join("").length;
        }
        text() { return Promise.resolve(this.parts.join("")); }
        arrayBuffer() { return Promise.resolve(Buffer.from(this.parts.join(""), "utf8")); }
      }
      win.Blob = FakeBlob;
      win.URL.createObjectURL = (blob) => {
        const url = "blob:audit/" + ++blobSeq;
        blobs.set(url, blob && blob.parts ? blob.parts.join("") : String(blob));
        return url;
      };
      win.URL.revokeObjectURL = (url) => blobs.delete(url);
      Object.defineProperty(win, "indexedDB", { value: idb, configurable: true });
      const ls = {
        getItem: (k) => (mem.has(k) ? mem.get(k) : null),
        setItem: (k, v) => { mem.set(k, String(v)); },
        removeItem: (k) => { mem.delete(k); },
        clear: () => mem.clear(),
        key: (i) => [...mem.keys()][i] ?? null,
        get length() { return mem.size; },
      };
      Object.defineProperty(win, "localStorage", { value: ls, configurable: true });
      Object.defineProperty(win, "sessionStorage", { value: ls, configurable: true });
    },
  });
  const w = dom.window;
  w.HTMLMediaElement.prototype.play = () => Promise.resolve();
  w.scrollTo = () => {};
  w.confirm = () => true;
  w.prompt = () => null;
  const ev = (code) => w.eval(code);
  return { dom, w, ev, mem, idb, blobs, logs, wait, close: () => w.close() };
}

// Read content pack ids from scripts/tools/content-packs.js and verified mod ids from modloader.js.
function allModIds() {
  const cp = fs.readFileSync(path.resolve(__dirname, "..", "..", "scripts", "tools", "content-packs.js"), "utf8");
  const ml = fs.readFileSync(path.resolve(__dirname, "..", "..", "scripts", "tools", "modloader.js"), "utf8");
  const ids = [];
  for (const src of [cp, ml]) {
    const re = /id:\s*"([^"]+)"/g;
    let m;
    while ((m = re.exec(src))) ids.push(m[1]);
  }
  return [...new Set(ids)];
}

module.exports = { boot, wait, allModIds, fakeIDB, GAME };
