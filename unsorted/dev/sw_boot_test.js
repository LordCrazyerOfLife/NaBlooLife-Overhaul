// node dev/sw_boot_test.js : service worker network timeout + boot guard logic (fake globals, no browser)
const fs = require("fs"), vm = require("vm"), path = require("path");
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } };
(async () => {
  // ---------- service worker
  const store = new Map(); let handler = null, netImpl = null;
  const caches = { open: async () => ({ put: async (r, v) => store.set(r.url, v) }), match: async (r) => store.get(r.url), keys: async () => [] };
  const timers = [];
  const ctx = { self: { registration: { scope: "http://x/" }, addEventListener: (t, f) => t === "fetch" && (handler = f), skipWaiting() {}, clients: { claim() {} } }, caches,
    fetch: (r) => netImpl(r), setTimeout: (f, ms) => { timers.push([f, ms]); return timers.length; }, console, Promise };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(__dirname, "../../sw.js"), "utf8"), ctx);
  const req = (u) => ({ url: "http://x/" + u, method: "GET", headers: { has: () => false } });
  const run = (r) => new Promise((res) => handler({ request: r, waitUntil() {}, respondWith: (p) => res(p) })).then((p) => p);
  const R = (t) => ({ status: 200, tag: t, clone() { return this; } });
  // 1) normal
  store.set("http://x/a.js", R("cached")); netImpl = async () => R("net");
  ok((await run(req("a.js"))).tag === "net", "fast network wins");
  // 2) stalled network + cached copy -> after the timeout the cached copy wins
  store.set("http://x/b.js", R("cached")); netImpl = () => new Promise(() => {});
  const p2 = run(req("b.js")); await new Promise((r) => setImmediate(r)); await new Promise((r) => setImmediate(r));
  const t = timers.filter((x) => x[1] === 6000).pop(); ok(!!t, "timeout of 6000 ms scheduled"); t && t[0]();
  ok((await p2).tag === "cached", "stalled network falls back to cache after the timeout");
  // 3) stalled network and nothing cached -> keeps waiting (never answers with garbage)
  netImpl = () => new Promise(() => {}); let answered = false; run(req("c.js")).then(() => (answered = true));
  await new Promise((r) => setImmediate(r)); await new Promise((r) => setImmediate(r)); ok(!answered, "no cache: keeps waiting for the network");
  // 4) network error + cache
  store.set("http://x/d.js", R("cached")); netImpl = async () => { throw new Error("offline"); };
  ok((await run(req("d.js"))).tag === "cached", "network error serves the cache");
  // 5) network error, no cache
  let threw = false; try { await run(req("e.js")); } catch { threw = true; } ok(threw, "no cache and no network rejects");
  // ---------- boot guard
  const body = { children: [], appendChild(c) { this.children.push(c); c.parentNode = this; }, removeChild(c) { this.children = this.children.filter((x) => x !== c); } };
  const mk = () => ({ style: {}, children: [], append(...a) { this.children.push(...a); }, appendChild(c) { this.children.push(c); c.parentNode = this; }, addEventListener() {}, parentNode: null, set textContent(v) { this._t = v; }, get textContent() { return this._t; } });
  let intervalFn = null, now = 0; const listeners = {};
  const g = { window: null, document: { body, createElement: mk }, performance: { now: () => now }, setInterval: (f) => ((intervalFn = f), 7), clearInterval() { intervalFn = null; }, navigator: {}, location: { reload() {} }, console };
  g.window = g; g.addEventListener = (t, f) => (listeners[t] = f);
  vm.createContext(g); vm.runInContext(fs.readFileSync(path.join(__dirname, "../../scripts/tools/boot-guard.js"), "utf8"), g);
  now = 5000; intervalFn(); ok(body.children.length === 0, "no panel before 15 s");
  listeners.error({ message: "x is not defined", filename: "http://x/scripts/core/05-war.js" }); now = 16000; intervalFn();
  ok(body.children.length === 1 && g.FL_BOOTGUARD.errors[0].includes("x is not defined"), "panel after 15 s with the error");
  g.__flBooted = true; intervalFn(); ok(body.children.length === 0, "panel disappears when the game finishes starting");
  console.log(fails ? "FALLAS: " + fails : "TODO OK"); process.exit(fails ? 1 : 0);
})();
