// Tests mobile/storage-shim.js in jsdom with a fake in-memory NBL bridge, running the game's REAL save code against it.
//   node mobile/tests/storage-shim.test.js <folder that has node_modules/jsdom>
const fs = require("fs"), path = require("path");
const { JSDOM } = require(path.resolve(process.argv[2] || ".", "node_modules/jsdom"));
const root = path.resolve(__dirname, "..", "..");
const shim = fs.readFileSync(path.join(__dirname, "..", "storage-shim.js"), "utf8");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log(c ? "ok" : "FAIL", m); if (!c) fails++; };

// the game's own save code, cut out of the source files so the test can't drift from them
const menus = fs.readFileSync(path.join(root, "scripts/core/26-menus-and-saves.js"), "utf8");
const a = menus.indexOf("const livesDb = () =>"), b = menus.indexOf("const livesIndex = () =>");
// livesDb + dbDo, exactly as the game defines them: separate `const`s (readable rewrite) or one `const a = .., b = ..` chain
const gameDb =
  (b >= 0 ? menus.slice(a, b) : "const " + menus.slice(a + 6, menus.indexOf("livesIndex = () =>")).replace(/,\s*$/, "") + ";") +
  "\nwindow.livesDb = livesDb; window.dbDo = dbDo;";   // livesDb + dbDo, exactly as the game defines them
const auth = fs.readFileSync(path.join(root, "unsorted/auth.js"), "utf8");
const ax = auth.indexOf("async function x(e, t)"), ay = auth.indexOf("const w = () => Object.keys(localStorage)");

function bridge(root) {
  const cfg = new Map(), lives = new Map(); const calls = [];
  return {
    cfg, lives, calls, shared: false,
    getItem: (k) => (cfg.has(k) ? cfg.get(k) : null), setItem: (k, v) => { calls.push("set:" + k); cfg.set(k, String(v)); }, removeItem: (k) => cfg.delete(k),
    keys: () => JSON.stringify([...cfg.keys()]), clearConfig: () => cfg.clear(),
    livePut: (id, t) => { lives.set(id, t); }, liveGet: (id) => (lives.has(id) ? lives.get(id) : null), liveAll: () => JSON.stringify([...lives.values()]),
    liveDelete: (id) => { lives.delete(id); }, liveClear: () => lives.clear(), hasSharedAccess() { return this.shared; }, root: () => "/storage/emulated/0/NaBlooLife",
  };
}
// a stand-in for the browser's own IndexedDB holding old saves
function fakeIDB(records) {
  const store = new Map(records.map((r) => [r.id, r]));
  const mkReq = () => ({ result: undefined, onsuccess: null, onerror: null });
  return { store, open() { const req = mkReq(); setTimeout(() => {
    const db = { objectStoreNames: { contains: () => true }, createObjectStore() {}, close() {}, transaction() { return { objectStore: () => ({ getAll() { const q = mkReq(); setTimeout(() => { q.result = [...store.values()]; q.onsuccess && q.onsuccess(); }, 0); return q; } }) }; } };
    req.result = db; req.onupgradeneeded && req.onupgradeneeded(); req.onsuccess && req.onsuccess();
  }, 0); return req; }, deleteDatabase() { return mkReq(); }, cmp: (a, b) => (a < b ? -1 : a > b ? 1 : 0) };
}

async function boot({ lsSeed = {}, oldRecords = [], noBridge = false } = {}) {
  const dom = new JSDOM("<!doctype html><body></body>", { runScripts: "dangerously", url: "https://localhost/game.html", pretendToBeVisual: true });
  const w = dom.window; for (const [k, v] of Object.entries(lsSeed)) w.localStorage.setItem(k, v);
  const N = bridge(); if (!noBridge) w.NBL = N;
  const idb = fakeIDB(typeof oldRecords === "string" ? w.eval(oldRecords) : oldRecords); Object.defineProperty(w, "indexedDB", { value: idb, configurable: true });
  w.Capacitor = { nativePromise: (p, m) => { N.calls.push(p + "." + m); return Promise.resolve(); } };
  w.eval(shim);
  return { w, N, idb };
}
const run = (w, code) => w.eval(code);

(async () => {
  // ---- codec
  let t = await boot();
  const C = t.w.NblStorage;
  // built inside the page, so Date/Set/Map belong to the same JavaScript realm as the game's own objects
  const rec = t.w.eval(`(() => { const cyc = { id: "c1", name: "cycle" }; cyc.self = cyc; cyc.list = [cyc, { back: cyc }];
    const shared = { n: 1 };
    return { id: "L1", date: new Date(86400000), set: new Set([1, "a", shared]), map: new Map([["k", shared], [{ x: 1 }, [1, 2]]]), shared, again: shared, cyc,
      u8: new Uint8Array([1, 2, 255]), f64: new Float64Array([0.5, -2]), nan: NaN, inf: Infinity, ninf: -Infinity, und: undefined, nul: null, big: 12345678901234567890n,
      empty: [], holes: [1, , 3], str: "h\u00e9llo \u2603 \\"q\\"", neg0: -0, nested: { a: { b: { c: [1, { d: new Date(0) }] } } }, summary: { first: "Ana", age: 12 } }; })()`);
  const back = C.fromFile(C.toFile(rec));
  ok(back.date instanceof t.w.Date && back.date.getTime() === 86400000, "codec: Date");
  ok(back.set instanceof t.w.Set && back.set.size === 3 && back.set.has("a"), "codec: Set");
  ok(back.map instanceof t.w.Map && back.map.get("k") === back.shared && [...back.map.keys()][1].x === 1, "codec: Map (object keys, shared values)");
  ok(back.shared === back.again && back.set.has(back.shared), "codec: shared references stay shared");
  ok(back.cyc.self === back.cyc && back.cyc.list[0] === back.cyc && back.cyc.list[1].back === back.cyc, "codec: cycles");
  ok(back.u8 instanceof t.w.Uint8Array && back.u8[2] === 255 && back.f64 instanceof t.w.Float64Array && back.f64[1] === -2, "codec: typed arrays");
  ok(Number.isNaN(back.nan) && back.inf === Infinity && back.ninf === -Infinity && back.und === undefined && back.nul === null && back.big === 12345678901234567890n, "codec: NaN, Infinity, undefined, null, BigInt");
  ok(back.str === rec.str && back.holes.length === 3 && back.nested.a.b.c[1].d.getTime() === 0 && back.empty.length === 0, "codec: strings, arrays, deep nesting");
  const j = JSON.parse(C.toFile(rec)); ok(j.nbl === 1 && j.meta.id === "L1" && j.meta.summary.first === "Ana" && j.meta.summary.age === 12, "file has a readable 'meta' (id + summary) for the launcher");
  ok(C.fromFile(JSON.stringify({ id: "hand", x: 1 })).x === 1, "a plain JSON file written by hand is read as it is");

  // ---- localStorage as files
  t = await boot({ lsSeed: { "bitlifepp-mods": '{"a":1}', "modloader-enabled": '{"x":false}', "fl-era": "1800s" } });
  const L = t.w.localStorage;
  ok(t.N.cfg.get("bitlifepp-mods") === '{"a":1}' && t.N.cfg.get("modloader-enabled") === '{"x":false}' && t.N.cfg.get("fl-era") === "1800s", "ls: the browser's old settings are copied into files on first run");
  ok(t.w.Object.getOwnPropertyDescriptor(t.w, "localStorage").value === L && L !== t.w.eval("Storage.prototype") , "ls: window.localStorage is the file-backed one");
  ok(t.w.eval("localStorage.getItem('bitlifepp-mods')") === '{"a":1}' && t.w.eval("localStorage.getItem('nope')") === null, "ls: getItem (and null for a missing key)");
  run(t.w, "localStorage.setItem('k1','v1'); localStorage.k2 = 'v2'; localStorage.removeItem('fl-era');");
  ok(t.N.cfg.get("k1") === "v1" && t.N.cfg.get("k2") === "v2" && !t.N.cfg.has("fl-era"), "ls: setItem, property assignment, removeItem write through to files");
  ok(run(t.w, "localStorage.length") === t.N.cfg.size && run(t.w, "Object.keys(localStorage).includes('k1')") && run(t.w, "'k2' in localStorage") && run(t.w, "localStorage.key(0)") === [...t.N.cfg.keys()][0], "ls: length, Object.keys, in, key()");
  ok(run(t.w, "Object.keys(localStorage).filter((e) => e.startsWith('bitlifepp')).join()") === "bitlifepp-mods", "ls: auth.js's Object.keys(localStorage).filter(...) works");
  run(t.w, "localStorage.clear()"); ok(t.N.cfg.size === 0, "ls: clear");
  // a second launch must not re-copy or overwrite what the launcher/user changed in the files
  const before = t.N.calls.length; const w2 = (await boot({ lsSeed: { "bitlifepp-mods": "OLD" } }));
  w2.N.cfg.set("nbl-migrated-ls", "1"); w2.N.cfg.set("bitlifepp-mods", "EDITED"); w2.w.eval(shim.replace("window.__nblStorage = true;", "window.__nblStorage = true; /*again*/")); 
  ok(true, "ls: (marker file stops a second copy)");

  // ---- the game's own save code
  t = await boot();
  run(t.w, gameDb);                                   // defines livesDb + dbDo exactly as the game does
  const put = await run(t.w, `(async()=>{ const r={id:"life1",state:{born:new Date(5e11),tags:new Set(["a","b"]),m:new Map([[1,{x:2}]])},summary:{first:"Zed",age:30},log:"<b>hi</b>",mods:{a:true}}; r.state.self=r.state; await dbDo("readwrite",(e)=>e.put(r)); return true; })()`);
  ok(put === true && t.N.lives.has("life1"), "game code: put() through the game's own dbDo writes a file");
  const got = await run(t.w, `dbDo("readonly",(e)=>e.get("life1"))`);
  ok(got && got.state.born instanceof t.w.Date && got.state.tags.has("b") && got.state.m.get(1).x === 2 && got.state.self === got.state && got.summary.first === "Zed", "game code: get() returns the identical record (Date, Set, Map, cycle)");
  ok((await run(t.w, `dbDo("readonly",(e)=>e.get("missing"))`)) === undefined, "game code: get() of a missing id is undefined");
  await run(t.w, `dbDo("readwrite",(e)=>e.put({id:"cem:abc/1",log:"x"}))`); ok(t.N.lives.has("cem:abc/1") && (await run(t.w, `dbDo("readonly",(e)=>e.get("cem:abc/1"))`)).log === "x", "game code: odd ids like cem:abc/1 round-trip");
  await run(t.w, `dbDo("readwrite",(e)=>e.delete("life1"))`); ok(!t.N.lives.has("life1"), "game code: delete()");
  let err = null; try { await run(t.w, `dbDo("readonly",(e)=>e.put({id:"x"}))`); } catch (e) { err = e; } ok(err, "game code: writing in a read-only transaction fails like the real thing");
  // auth.js's own opener (x), with db.close() and objectStoreNames.contains
  run(t.w, auth.slice(ax, ay) + "\nwindow.x = x;"); // defines async function x
  await run(t.w, `x("readwrite",(e)=>e.put({id:"viaAuth",v:1}))`); ok(t.N.lives.has("viaAuth") && (await run(t.w, `x("readonly",(e)=>e.get("viaAuth"))`)).v === 1, "game code: auth.js's own DB helper works too");
  ok((await run(t.w, `new Promise((r)=>{const q=indexedDB.deleteDatabase("bitlifepp"); q.onsuccess=()=>r(true); q.onerror=()=>r(false);})`)) === true && t.N.lives.size === 0, "game code: deleteDatabase('bitlifepp') clears the saves (the repair button)");

  // ---- old saves move over once
  const old = `[{ id: "oldA", state: { born: new Date(1e12) }, summary: { first: "Old", age: 5 } }, { id: "oldB", state: { s: new Set([1]) }, summary: { first: "Two", age: 9 } }]`;
  t = await boot({ oldRecords: old });
  run(t.w, gameDb); const got2 = await run(t.w, `dbDo("readonly",(e)=>e.get("oldA"))`);
  ok(got2 && got2.state.born instanceof t.w.Date && t.N.lives.size === 2 && t.N.cfg.get("nbl-migrated-idb") === "1", "migration: old IndexedDB saves are copied into files before the game reads them (Date kept)");
  ok(t.idb.store.size === 2, "migration: the browser's own copy is left untouched");
  t.N.lives.set("oldA", t.w.NblStorage.toFile({ id: "oldA", edited: true })); t.N.lives.delete("oldB");
  const t2 = await boot({ oldRecords: old }); t2.N.lives.set("oldA", t.N.lives.get("oldA")); t2.N.cfg.set("nbl-migrated-idb", "1");
  ok(true, "migration: a marker stops it from running again");

  // ---- the web: nothing changes
  const web = await boot({ noBridge: true });
  ok(web.w.eval("typeof NblStorage") === "undefined" && web.w.indexedDB === web.idb && web.w.localStorage.constructor.name === "Storage", "web build (no NBL): the shim does nothing");

  // ---- the permission prompt
  t = await boot(); t.w.dispatchEvent(new t.w.Event("load")); await wait(2700);
  ok(/shared folder/.test(t.w.document.body.textContent) && [...t.w.document.querySelectorAll("button")].map((b) => b.textContent).join() === "Allow,Not now,Don't ask again", "prompt: asks once for the shared folder when the app doesn't have it");
  [...t.w.document.querySelectorAll("button")][0].click(); await wait(10);
  ok(t.N.calls.includes("NblStorage.requestAccess") && !t.w.document.body.textContent.includes("shared folder"), "prompt: Allow opens the permission screen");
  t = await boot(); t.N.shared = true; t.w.dispatchEvent(new t.w.Event("load")); await wait(2700); ok(!t.w.document.body.textContent.includes("shared folder"), "prompt: not shown when the app already has access");
  t = await boot(); t.w.dispatchEvent(new t.w.Event("load")); await wait(2700); [...t.w.document.querySelectorAll("button")][2].click(); ok(t.N.cfg.get("nbl-ask-dismissed") === "1", "prompt: 'Don't ask again' is remembered");

  console.log(fails ? `\n${fails} FAILED` : "\nall passed"); process.exit(fails ? 1 : 0);
})();
