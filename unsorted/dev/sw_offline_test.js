// node dev/sw_offline_test.js : Offline Mode protocol of sw.js (fl-status / fl-prefetch / fl-check / fl-clear) with fake caches + fetch
const fs = require("fs"), vm = require("vm"), path = require("path");
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } };
(async () => {
  const stores = new Map();
  const cacheOf = (n) => { if (!stores.has(n)) stores.set(n, new Map()); const m = stores.get(n);
    return { put: async (r, v) => m.set(typeof r === "string" ? r : r.url, v.clone()), match: async (r, o) => { const u = typeof r === "string" ? r : r.url; if (m.has(u)) return m.get(u).clone();
      if (o && o.ignoreSearch) for (const [k, v] of m) if (k.split("?")[0] === u.split("?")[0]) return v.clone(); }, delete: async (r) => m.delete(typeof r === "string" ? r : r.url) }; };
  const caches = { open: async (n) => cacheOf(n), match: async (r, o) => cacheOf(o.cacheName).match(r, o), keys: async () => [...stores.keys()], delete: async (n) => stores.delete(n) };
  let manifest = { build: "b1", bytes: 40, files: [{ u: "a.js", s: 10, h: "1" }, { u: "b b.png", s: 10, h: "2" }, { u: "c.js", s: 10, h: "3" }, { u: "d.js", s: 10, h: "4" }], packs: [[0, 2], [2, 4]] };
  const hits = {}; let failOnce = new Set();
  const fakeFetch = async (u) => { const p = decodeURIComponent(String(u).replace("http://x/", ""));
    if (p === "offline-manifest.json") return new Response(JSON.stringify(manifest), { status: 200 });
    hits[p] = (hits[p] || 0) + 1; if (failOnce.has(p)) { failOnce.delete(p); throw new Error("net"); }
    return new Response("data-" + p + "-" + manifest.build, { status: 200 }); };
  let onMsg = null;
  const ctx = { self: { registration: { scope: "http://x/" }, addEventListener: (t, f) => t === "message" && (onMsg = f), skipWaiting() {}, clients: {} }, caches, fetch: fakeFetch,
    Response, URL, Promise, console, setTimeout: (f) => setImmediate(f), clearTimeout, encodeURIComponent };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(__dirname, "../../sw.js"), "utf8"), ctx);
  const ask = (msg) => new Promise((res) => { const partials = []; onMsg({ data: msg, ports: [{ postMessage: (d) => (d.partial ? partials.push(d) : res({ ...d, _p: partials })) }], waitUntil() {} }); });
  ok(typeof onMsg === "function", "sw registers a message handler");
  let r = await ask({ type: "fl-status" }); ok(r.packsTotal === 2 && r.packsDone === 0 && r.bytesTotal === 40, "status: nothing saved yet");
  failOnce.add("c.js");
  r = await ask({ type: "fl-prefetch", packs: 1 }); ok(r.packsDone === 1 && r.bytesSaved === 20, "prefetch 1 pack saves its files");
  ok(r._p.length === 1 && r._p[0].partial, "sends partial progress per pack");
  ok(hits["b b.png"] === 1, "file names with spaces are requested");
  r = await ask({ type: "fl-prefetch", packs: 4 }); ok(r.packsDone === 2 && r.bytesSaved === 40, "second prefetch finishes (a failing file is retried)");
  ok(hits["c.js"] === 2 && hits["a.js"] === 1, "retry only the failed file, never re-download saved ones");
  r = await ask({ type: "fl-check" }); ok(r.fresh === false, "check: same build is not fresh");
  manifest = { ...manifest, build: "b2", files: manifest.files.map((f, i) => (i === 3 ? { ...f, h: "9" } : f)) };
  r = await ask({ type: "fl-check" }); ok(r.fresh === true && r.packsDone === 1, "check: changed file reopens only its pack");
  r = await ask({ type: "fl-prefetch", packs: 4 }); ok(r.packsDone === 2 && hits["d.js"] === 2 && hits["a.js"] === 1, "only the changed file is downloaded again");
  failOnce = new Set(["a.js", "a.js"]); r = await ask({ type: "fl-clear" }); ok(r.packsDone === 0 && stores.size === 0, "clear deletes both caches");
  // a file that never loads leaves its pack open and is reported
  const bad = async (u) => { if (String(u).includes("c.js")) throw new Error("dead"); return fakeFetch(u); }; ctx.fetch = bad;
  r = await ask({ type: "fl-prefetch", packs: 4 }); ok(r.packsDone === 1 && r.failed.includes("c.js"), "pack with a dead file stays incomplete and is reported");
  console.log(fails ? "FALLAS: " + fails : "sw_offline OK");
})();
