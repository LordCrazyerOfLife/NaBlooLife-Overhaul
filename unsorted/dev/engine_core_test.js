// engine_core_test.js - central Engine: events, state, systems, storage/save manager, plugins, diagnostics.
// Run from unsorted/:  node dev/engine_core_test.js | grep -i "FAIL\\|FALLAS"
const fs = require("fs");
const path = require("path");
const vm = require("vm");
let fails = 0;
const ok = (c, m) => {
  if (!c) fails++;
  console.log((c ? "  ok   " : "  FAIL ") + m);
};
const ENGINE = path.resolve(__dirname, "..", "..", "scripts", "tools", "engine.js");
const SOURCE = fs.readFileSync(ENGINE, "utf8");

function makeEngine(extra) {
  const store = new Map();
  let clock = 1000;
  const w = {
    console: { log() {}, warn() {}, error() {} },
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    performance: { now: () => clock++ },
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    },
    navigator: {},
    state: { age: 20, lifeId: "life1", money: 100, cash: 0, dead: false, stats: { Happiness: 80 } },
    dispatchEvent() {},
    addEventListener() {},
    MOD_SWITCH: { current: () => "auto-mod", ignore() {} },
  };
  if (extra) Object.assign(w, extra);
  w.window = w;
  vm.createContext(w);
  vm.runInContext(SOURCE, w, { filename: "engine.js" });
  return { w, E: w.Engine, store, tick: (n = 1) => (clock += n) };
}

(async () => {
  const { w, E, store } = makeEngine();
  ok(!!E && E.__flEngine === true, "Engine is exposed on window");
  ok(E.apiVersion === 1 && typeof E.version === "string", "Engine reports API and engine version");
  ok(typeof w.FL_MOD_REGISTER === "function", "FL_MOD_REGISTER helper is available to mod files");

  // ---------------------------------------------------------------- Events
  const seen = [];
  const off = E.Events.on("demo", (d) => seen.push("a:" + d));
  E.Events.once("demo", (d) => seen.push("once:" + d));
  E.Events.on("demo", () => {
    throw new Error("boom");
  });
  E.Events.on("demo", (d) => seen.push("b:" + d));
  E.Events.emit("demo", 1);
  E.Events.emit("demo", 2);
  ok(seen.join(",") === "a:1,once:1,b:1,a:2,b:2", "on/once/emit keep order and isolate errors");
  ok(E.Diagnostics.errors().some((e) => /event:demo/.test(e.where) && /boom/.test(e.message)), "an event listener error is recorded");
  off();
  E.Events.emit("demo", 3);
  ok(seen.filter((x) => x === "a:3").length === 0, "the returned unsubscribe stops the listener");

  // ---------------------------------------------------------------- State
  ok(E.State.get() === w.state, "State.get returns the live state");
  ok(E.State.addValidator((s) => (s.age < 0 ? "age < 0" : null)) !== null, "State.addValidator registers a validator");
  w.state.age = -1;
  ok(E.State.validate("test").includes("age < 0"), "State.validate reports validator issues");
  w.state.age = 30;
  const beforeRev = E.State.revision();
  E.State.touch("test");
  ok(E.State.revision() === beforeRev + 1, "State.touch bumps the revision");
  E.State.replace({ age: 31, lifeId: "life1", money: 5, dead: false, stats: {} });
  ok(w.state.age === 31 && w.state.money === 5 && !("custom" in w.state), "State.replace swaps the live state in place");

  // ---------------------------------------------------------------- Systems
  const slog = [];
  E.Systems.register("base", {
    install() { slog.push("base:i"); },
    start() { slog.push("base:s"); },
    stop() { slog.push("base:t"); },
    dispose() { slog.push("base:d"); },
  });
  E.Systems.register("child", {
    deps: ["base"],
    install() { slog.push("child:i"); },
    start() { slog.push("child:s"); },
    stop() { slog.push("child:t"); },
    dispose() { slog.push("child:d"); },
  });
  ok(slog.join(",") === "base:i,base:s,child:i,child:s", "Systems run install then start, dependencies first");
  E.Systems.stop("child");
  E.Systems.stop("base");
  E.Systems.dispose("child");
  E.Systems.dispose("base");
  ok(slog.join(",") === "base:i,base:s,child:i,child:s,child:t,base:t,child:d,base:d", "Systems stop and dispose in lifecycle order");
  E.Systems.register("badver", { apiVersion: 99 });
  ok(E.Systems.get("badver").state === "error", "Systems reject an unsupported API version");
  E.Systems.register("missingdep", { deps: ["nope"] });
  ok(E.Systems.get("missingdep").state === "error", "Systems reject a missing dependency");
  E.Systems.dispose("badver");
  E.Systems.dispose("missingdep");

  // ---------------------------------------------------------------- Storage: schema and migrations
  ok(E.Storage.SCHEMA === 3 && E.Storage.versionOf({ schema: 2 }) === 2, "Storage exposes the save schema and versionOf");
  const old = E.Storage.migrate({
    id: "old",
    state: { age: 40, cash: "bad", family: "no", parents: null },
  });
  ok(old.schema === 3, "an old save record is brought up to the current schema");
  ok(Array.isArray(old.state.family) && Array.isArray(old.state.parents), "migration 3 repairs family arrays");
  ok(old.state.familyVer === 0, "migration 3 marks old families for the link migration");
  ok(Array.isArray(old.state.bankAccts) && old.state.listings.length === 0 && old.state.cash === 0, "migration 2 repairs save arrays and cash");
  ok(old.mods && Array.isArray(old.ach) && old.modsV === 0, "migration 1 adds missing record collections");
  const fresh = E.Storage.migrate({ schema: 3, id: "new", state: { family: [], parents: [], familyVer: 3, cash: 5 } });
  ok(fresh.schema === 3 && fresh.state.familyVer === 3 && fresh.state.cash === 5, "a current record is left untouched");
  ok(E.Storage.migrations().join(",") === "1,2,3", "Storage lists registered migrations in order");

  // custom migrations run in ascending order and only up to the schema
  const second = makeEngine();
  const order = [];
  second.E.Storage.registerMigration(2, (r) => (order.push(2), (r.state.v = (r.state.v || "") + "2"), r));
  second.E.Storage.registerMigration(3, (r) => (order.push(3), (r.state.v = (r.state.v || "") + "3"), r));
  const custom = second.E.Storage.migrate({ schema: 1, state: {} });
  ok(order.join(",") === "2,3" && custom.state.v === "23" && custom.schema === 3, "custom migrations run in version order");
  ok(second.E.Storage.migrate({ schema: 3, state: { v: "x" } }).state.v === "x", "migrations do not rerun on current records");

  // locks serialize work
  const lockOrder = [];
  await Promise.all([
    E.Storage.withLock("demo", async () => {
      lockOrder.push("a1");
      await new Promise((r) => setTimeout(r, 30));
      lockOrder.push("a2");
    }),
    E.Storage.withLock("demo", async () => {
      lockOrder.push("b1");
      lockOrder.push("b2");
    }),
  ]);
  ok(lockOrder.join(",") === "a1,a2,b1,b2", "Storage.withLock serializes concurrent work");
  ok(!store.has("fl_engine_lock_demo"), "the lock is released after use");

  // stats + dirty + fingerprint
  E.Storage.markDirty("year");
  E.Storage.noteSaved(12);
  E.Storage.noteSkipped();
  E.Storage.noteError();
  const st = E.Storage.stats();
  ok(st.dirty === 1 && st.saves === 1 && st.skipped === 1 && st.errors === 1 && st.avgMs === 12, "Storage.stats tracks saves, skips, errors, timings and dirty writes");
  ok(E.Storage.fingerprint({ a: 1 }) === E.Storage.fingerprint("{\"a\":1}"), "fingerprint is stable for the same data");

  // ---------------------------------------------------------------- Plugins: lifecycle, versions, deps, permissions
  const plog = [];
  let pctx = null;
  const p1 = E.Plugins.register({
    id: "p1",
    apiVersion: 1,
    permissions: ["state:read", "storage", "events"],
    install(ctx) { plog.push("i"); pctx = ctx; },
    start() { plog.push("s"); },
    stop() { plog.push("t"); },
    dispose() { plog.push("d"); },
  });
  ok(p1 && p1.state === "started" && plog.join(",") === "i,s", "Plugins run install then start automatically");
  ok(!!pctx && pctx.id === "p1" && pctx.apiVersion === 1, "lifecycle hooks receive the plugin context");
  const api1 = E.Plugins.api("p1");
  ok(api1.state.get() === w.state, "a plugin with state:read gets the state");
  ok(api1.state.update === undefined, "a plugin without state:write cannot update the state");
  ok(api1.events && typeof api1.events.on === "function" && api1.events.emit, "a plugin with events permission gets the event bus");
  ok(api1.storage.set("k", { v: 1 }) === true && store.get("fl-mod-p1-k") === "{\"v\":1}", "plugin storage is namespaced by plugin id");
  ok(api1.storage.get("k").v === 1, "plugin storage reads its own namespaced value");
  ok(E.Plugins.setEnabled("p1", false) === true && plog.join(",") === "i,s,t" && E.Plugins.get("p1").state === "stopped", "disabling a plugin calls stop");
  ok(E.Plugins.setEnabled("p1", true) === true && plog.join(",") === "i,s,t,s" && E.Plugins.get("p1").state === "started", "enabling again calls start without a second install");
  E.Plugins.dispose("p1");
  ok(plog.join(",") === "i,s,t,s,t,d" && !E.Plugins.has("p1"), "dispose stops and removes the plugin");

  ok(E.Plugins.register({ id: "badver", apiVersion: 2 }) === null, "Plugins reject an unsupported API version");
  ok(E.Plugins.register({ id: "badperm", permissions: ["root"] }) === null, "Plugins reject unknown permissions");
  ok(E.Plugins.register({ id: "badself", deps: ["badself"] }) === null, "Plugins reject a self dependency");
  const d1log = [];
  E.Plugins.register({ id: "dep1", permissions: [], start() { d1log.push("d1s"); }, stop() { d1log.push("d1t"); } });
  E.Plugins.register({ id: "dep2", deps: ["dep1"], permissions: [], start() { d1log.push("d2s"); }, stop() { d1log.push("d2t"); } });
  ok(E.Plugins.setEnabled("dep1", false) === false && E.Plugins.get("dep1").state === "started", "a plugin required by another one cannot be disabled");
  E.Plugins.dispose("dep2");
  ok(E.Plugins.setEnabled("dep1", false) === true, "after removing the dependent, the dependency can be disabled");
  const missing = E.Plugins.register({ id: "lost", deps: ["nope"], permissions: [] });
  ok(!missing || missing.state === "blocked" || missing.state === "error", "a missing plugin dependency is reported");
  E.Plugins.dispose("dep1");
  if (E.Plugins.has("lost")) E.Plugins.dispose("lost");

  const auto = w.FL_MOD_REGISTER({ apiVersion: 1, permissions: ["game"], install() {}, start() {}, stop() {}, dispose() {} });
  ok(auto && auto.id === "auto-mod" && auto.state === "started", "FL_MOD_REGISTER uses the mod id reported by MOD_SWITCH.current()");

  // ---------------------------------------------------------------- Diagnostics
  const report = E.Diagnostics.report();
  ok(/^Engine /.test(report) && /systems \(/.test(report) && /year: runs/.test(report) && /storage: schema 3/.test(report) && /plugins:/.test(report), "Diagnostics.report includes engine, systems, year, storage and plugins");
  const snap = E.Diagnostics.snapshot();
  ok(snap.apiVersion === 1 && snap.storage.schema === 3 && Array.isArray(snap.systems) && Array.isArray(snap.plugins), "Diagnostics.snapshot returns structured data");

  console.log(fails ? `\nFALLAS: ${fails}` : "\nengine core OK");
  process.exit(fails ? 1 : 0);
})();
