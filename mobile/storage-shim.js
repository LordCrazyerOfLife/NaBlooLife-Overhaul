/* NaBlooLife file storage — Android app only.
 *
 * The app gives the page a synchronous bridge to real files, `window.NBL` (see NblStorage.java). This script, loaded first in game.html,
 * makes the game use it:
 *   - localStorage            -> one file per key       <folder>/config/<key>.json   (the value, exactly as the game wrote it)
 *   - IndexedDB "bitlifepp"   -> one file per record    <folder>/saves/<id>.json     (lives, graveyard snapshots, ...)
 * The folder is /storage/emulated/0/NaBlooLife when the app has "All files access", so the launcher (or you) can read and edit it.
 * On the web (no NBL) nothing here runs and the game uses the browser's own storage as before.
 *
 * Nothing is ever deleted from the old browser storage: the first run copies it into files, and only adds what is missing.
 */
(() => {
  "use strict";
  const N = window.NBL;
  if (!N || window.__nblStorage) return;
  window.__nblStorage = true;

  let realLS = null;
  try { realLS = window.localStorage; } catch (e) {}
  const realIDB = window.indexedDB;

  // ---- 1. localStorage as files ---------------------------------------------------------------------------------------
  const keys = () => { try { return JSON.parse(N.keys()); } catch (e) { return []; } };
  const api = {
    getItem(k) { const v = N.getItem(String(k)); return v == null ? null : v; },
    setItem(k, v) { N.setItem(String(k), String(v)); },
    removeItem(k) { N.removeItem(String(k)); },
    clear() { N.clearConfig(); },
    key(i) { const a = keys(); return i >= 0 && i < a.length ? a[i] : null; },
  };
  const files = new Proxy(api, {
    get(_, k) {
      if (k === "length") return keys().length;
      if (typeof k === "symbol") return undefined;
      if (k in api) return api[k];
      const v = N.getItem(String(k));
      return v == null ? undefined : v;
    },
    set(_, k, v) { N.setItem(String(k), String(v)); return true; },
    deleteProperty(_, k) { N.removeItem(String(k)); return true; },
    has(_, k) { return k in api || (typeof k === "string" && N.getItem(k) != null); },
    ownKeys() { return keys(); },
    getOwnPropertyDescriptor(_, k) {
      const v = typeof k === "string" ? N.getItem(k) : null;
      return v == null ? undefined : { value: v, enumerable: true, configurable: true, writable: true };
    },
  });
  // first run: copy what the browser storage already holds (never overwrites a file, never deletes the original)
  if (realLS && N.getItem("nbl-migrated-ls") == null) {
    try {
      for (let i = 0; i < realLS.length; i++) {
        const k = realLS.key(i);
        if (k != null && N.getItem(k) == null) N.setItem(k, realLS.getItem(k));
      }
      N.setItem("nbl-migrated-ls", "1");
    } catch (e) { console.warn("[nbl] could not copy settings", e); }
  }
  Object.defineProperty(window, "localStorage", { value: files, configurable: true });

  // ---- 2. a faithful codec for save records -----------------------------------------------------------------------------
  // IndexedDB stores objects with the structured clone algorithm (Date, Set, Map, typed arrays, shared references and cycles survive).
  // Plain JSON would not keep those, so records are written in a tagged form and rebuilt exactly. The top-level "meta" is readable
  // by anything (the launcher lists lives from it).
  const TA = { Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array };
  function encode(root) {
    const objs = [], ids = new Map();
    const enc = (v) => {
      if (v === undefined || typeof v === "function" || typeof v === "symbol") return { $u: 1 };
      if (v === null || typeof v === "boolean" || typeof v === "string") return v;
      if (typeof v === "number") return Number.isFinite(v) ? v : { $n: String(v) };
      if (typeof v === "bigint") return { $b: String(v) };
      if (ids.has(v)) return { $r: ids.get(v) };
      const id = objs.length; ids.set(v, id); objs.push(null);
      let node;
      if (v instanceof Date) node = { $d: Number.isNaN(v.getTime()) ? null : v.getTime() };
      else if (v instanceof Set) node = { $s: [...v].map(enc) };
      else if (v instanceof Map) node = { $m: [...v].map(([a, b]) => [enc(a), enc(b)]) };
      else if (ArrayBuffer.isView(v) && TA[v.constructor.name]) node = { $t: v.constructor.name, v: Array.from(v) };
      else if (v instanceof ArrayBuffer) node = { $ab: Array.from(new Uint8Array(v)) };
      else if (Array.isArray(v)) { const a = new Array(v.length); for (let i = 0; i < v.length; i++) a[i] = enc(v[i]); node = { $a: a }; }
      else { const o = {}; for (const k of Object.keys(v)) o[k] = enc(v[k]); node = { $o: o }; }
      objs[id] = node;
      return { $r: id };
    };
    const top = enc(root);
    return { top, objs };
  }
  function decode(top, objs) {
    const made = new Array(objs.length);
    const make = (n) => {
      if ("$d" in n) return n.$d === null ? new Date(NaN) : new Date(n.$d);
      if ("$s" in n) return new Set();
      if ("$m" in n) return new Map();
      if ("$t" in n) return new TA[n.$t](n.v);
      if ("$ab" in n) return new Uint8Array(n.$ab).buffer;
      if ("$a" in n) return new Array(n.$a.length);
      return {};
    };
    for (let i = 0; i < objs.length; i++) made[i] = make(objs[i]);
    const dec = (x) => {
      if (x === null || typeof x !== "object") return x;
      if ("$r" in x) return made[x.$r];
      if ("$u" in x) return undefined;
      if ("$n" in x) return Number(x.$n);
      if ("$b" in x) return BigInt(x.$b);
      return x;
    };
    for (let i = 0; i < objs.length; i++) {
      const n = objs[i], t = made[i];
      if ("$s" in n) n.$s.forEach((v) => t.add(dec(v)));
      else if ("$m" in n) n.$m.forEach(([a, b]) => t.set(dec(a), dec(b)));
      else if ("$a" in n) n.$a.forEach((v, j) => { t[j] = dec(v); });
      else if ("$o" in n) for (const k of Object.keys(n.$o)) t[k] = dec(n.$o[k]);
    }
    return dec(top);
  }
  const plain = (v) => { try { return JSON.parse(JSON.stringify(v)); } catch (e) { return undefined; } };
  function toFile(rec) {
    const { top, objs } = encode(rec);
    const meta = rec && typeof rec === "object" ? { id: rec.id, summary: plain(rec.summary), savedAt: Date.now() } : {};
    return JSON.stringify({ nbl: 1, meta, root: top, objs });
  }
  function fromFile(text) {
    const j = JSON.parse(text);
    return j && j.nbl === 1 ? decode(j.root, j.objs) : j;       // a plain JSON file (made by hand or by the launcher) is used as it is
  }
  const kid = (k) => (typeof k === "object" && k !== null ? JSON.stringify(k) : String(k));

  // ---- 3. IndexedDB "bitlifepp" as files --------------------------------------------------------------------------------
  const DB = "bitlifepp", STORE = "lives";
  const later = (fn) => setTimeout(fn, 0);

  class Request {
    constructor() { this.result = undefined; this.error = null; this.readyState = "pending"; this.onsuccess = null; this.onerror = null; this.transaction = null; }
    _ok(result) { this.result = result; this.readyState = "done"; if (typeof this.onsuccess === "function") this.onsuccess({ target: this, type: "success" }); }
    _fail(err) { this.error = err; this.readyState = "done"; if (typeof this.onerror === "function") this.onerror({ target: this, type: "error" }); }
  }
  class Store {
    constructor(tx) { this.name = STORE; this.keyPath = "id"; this.autoIncrement = false; this._tx = tx; }
    _run(fn) {
      const r = new Request(); this._tx._pending++;
      later(() => {
        try { r._ok(fn()); }
        catch (e) { r._fail(e); this._tx.error = e; if (typeof this._tx.onerror === "function") this._tx.onerror({ target: this._tx, type: "error" }); }
        this._tx._pending--; this._tx._maybeDone();
      });
      return r;
    }
    _check() { if (this._tx.mode === "readonly") throw new DOMException("The transaction is read-only.", "ReadOnlyError"); }
    put(v) { this._check(); return this._run(() => { const id = v && v.id; if (id == null) throw new DOMException("Missing key", "DataError"); N.livePut(kid(id), toFile(v)); return id; }); }
    add(v) { this._check(); return this._run(() => { const id = v && v.id; if (id == null) throw new DOMException("Missing key", "DataError"); if (N.liveGet(kid(id)) != null) throw new DOMException("Key already exists", "ConstraintError"); N.livePut(kid(id), toFile(v)); return id; }); }
    get(k) { return this._run(() => { const t = N.liveGet(kid(k)); return t == null ? undefined : fromFile(t); }); }
    getAll() { return this._run(() => JSON.parse(N.liveAll()).map(fromFile)); }
    getAllKeys() { return this._run(() => JSON.parse(N.liveAll()).map((t) => { const j = JSON.parse(t); return j && j.nbl === 1 ? j.meta.id : j.id; })); }
    delete(k) { this._check(); return this._run(() => { N.liveDelete(kid(k)); return undefined; }); }
    clear() { this._check(); return this._run(() => { N.liveClear(); return undefined; }); }
    count() { return this._run(() => JSON.parse(N.liveAll()).length); }
  }
  class Tx {
    constructor(mode) { this.mode = mode; this.error = null; this._pending = 0; this._done = false; this.oncomplete = null; this.onerror = null; this.onabort = null; this.db = null; this._store = null; }
    objectStore(name) { if (name !== STORE) throw new DOMException("No such object store: " + name, "NotFoundError"); return (this._store ||= new Store(this)); }
    _maybeDone() { if (this._pending === 0 && !this._done) later(() => { if (this._pending === 0 && !this._done) { this._done = true; if (typeof this.oncomplete === "function") this.oncomplete({ target: this, type: "complete" }); } }); }
    abort() { this._done = true; if (typeof this.onabort === "function") this.onabort({ target: this, type: "abort" }); }
  }
  class Database {
    constructor() { this.name = DB; this.version = 1; this.objectStoreNames = { contains: (n) => n === STORE, length: 1, item: (i) => (i === 0 ? STORE : null), [Symbol.iterator]: function* () { yield STORE; } }; this.onclose = null; this.onversionchange = null; }
    transaction(names, mode) {
      const list = [].concat(names);
      if (list.some((n) => n !== STORE)) throw new DOMException("No such object store", "NotFoundError");
      const tx = new Tx(mode || "readonly"); tx.db = this;
      tx._pending++; later(() => { tx._pending--; tx._maybeDone(); });     // an empty transaction still completes
      return tx;
    }
    createObjectStore(name) { if (name !== STORE) throw new DOMException("Only the lives store exists", "InvalidAccessError"); return new Store(new Tx("versionchange")); }
    close() {}
  }

  // once: copy what the browser's own database holds into files (adds missing records only; the original is left untouched)
  let migration = null;
  const migrate = () => (migration ||= new Promise((resolve) => {
    if (!realIDB || N.getItem("nbl-migrated-idb") != null) return resolve();
    let over = false;
    const end = (clean) => { if (over) return; over = true; clearTimeout(t); if (clean) { try { N.setItem("nbl-migrated-idb", "1"); } catch (e) {} } resolve(); };
    const t = setTimeout(() => end(false), 4500);            // the game gives up on a database after 5 s: never be the cause
    try {
      const r = realIDB.open(DB, 1);
      r.onupgradeneeded = () => { try { if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE, { keyPath: "id" }); } catch (e) {} };
      r.onerror = r.onblocked = () => end(false);
      r.onsuccess = () => {
        const db = r.result;
        try {
          const q = db.transaction(STORE, "readonly").objectStore(STORE).getAll();
          q.onsuccess = () => {
            let ok = true;
            try { for (const rec of q.result || []) if (rec && rec.id != null && N.liveGet(kid(rec.id)) == null) N.livePut(kid(rec.id), toFile(rec)); }
            catch (e) { ok = false; console.warn("[nbl] could not copy a save", e); }
            try { db.close(); } catch (e) {}
            end(ok);
          };
          q.onerror = () => { try { db.close(); } catch (e) {} end(false); };
        } catch (e) { try { db.close(); } catch (e2) {} end(false); }
      };
    } catch (e) { end(false); }
  }));

  const factory = {
    open(name, version) {
      if (name !== DB) return realIDB.open.apply(realIDB, arguments);
      const req = new Request(); req.onupgradeneeded = null; req.onblocked = null;
      migrate().then(() => later(() => {
        const db = new Database(); req.result = db; req.readyState = "done";
        if (!N.getItem("nbl-idb-created")) { N.setItem("nbl-idb-created", "1"); if (typeof req.onupgradeneeded === "function") req.onupgradeneeded({ target: req, type: "upgradeneeded", oldVersion: 0, newVersion: version || 1 }); }
        if (typeof req.onsuccess === "function") req.onsuccess({ target: req, type: "success" });
      }));
      return req;
    },
    deleteDatabase(name) {
      if (name !== DB) return realIDB.deleteDatabase(name);
      const req = new Request(); later(() => { try { N.liveClear(); req._ok(undefined); } catch (e) { req._fail(e); } }); return req;
    },
    cmp: (a, b) => (realIDB ? realIDB.cmp(a, b) : a < b ? -1 : a > b ? 1 : 0),
    databases: () => Promise.resolve([{ name: DB, version: 1 }]),
  };
  Object.defineProperty(window, "indexedDB", { value: factory, configurable: true });

  // ---- 4. ask once for the shared folder -------------------------------------------------------------------------------
  // Without "All files access" the files stay private to the app (everything still works, the launcher just can't see them).
  const cap = window.Capacitor;
  let asked = false;
  const ask = () => {
    if (asked) return;
    try { if (N.hasSharedAccess() || files.getItem("nbl-ask-dismissed") === "1" || !cap || typeof cap.nativePromise !== "function") return; } catch (e) { return; }
    asked = true;
    const bar = document.createElement("div");
    bar.style.cssText = "position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:2147483000;background:#10172e;color:#fff;border:1px solid #2c3a66;border-radius:14px;padding:12px;font:14px system-ui,sans-serif;box-shadow:0 8px 30px #000a";
    bar.innerHTML = '<div style="margin-bottom:10px;line-height:1.35">Let NaBlooLife keep its saves and settings in a shared folder, so the launcher can manage mods and saves?<br><span style="opacity:.7;font-size:12px">Folder: NaBlooLife on your phone. You can say no and everything still works.</span></div>';
    const mk = (t, bg, fn) => { const b = document.createElement("button"); b.textContent = t; b.style.cssText = "border:0;border-radius:10px;padding:9px 14px;margin-right:8px;font:700 14px system-ui;color:#fff;background:" + bg; b.onclick = () => { bar.remove(); fn(); }; return b; };
    bar.appendChild(mk("Allow", "#8a2be2", () => cap.nativePromise("NblStorage", "requestAccess", {}).catch(() => {})));
    bar.appendChild(mk("Not now", "#2c3a66", () => {}));
    bar.appendChild(mk("Don't ask again", "#2c3a66", () => files.setItem("nbl-ask-dismissed", "1")));
    document.body.appendChild(bar);
  };
  window.addEventListener("load", () => setTimeout(ask, 2500));

  window.NblStorage = { encode, decode, toFile, fromFile, root: () => { try { return N.root(); } catch (e) { return ""; } } };
})();
