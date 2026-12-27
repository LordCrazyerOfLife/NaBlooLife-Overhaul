/* engine.js — NaBlooLife central engine layer.
 *
 * Loaded before the core scripts and before qol-guard.js. It gives the game and the mods one
 * small, explicit surface instead of many hidden globals and independent listeners:
 *
 *   Engine.State        read / replace / touch / validate the current life
 *   Engine.Events       named events: on, once, off, emit (errors are isolated)
 *   Engine.Systems      install() · start() · stop() · dispose(), API version and deps checked
 *   Engine.Year         the year pipeline: advance, world, player, collect, schedule, results
 *   Engine.Storage      save schema, migrations, cross-tab lock, timings, smart-save hooks
 *   Engine.Plugins      mod lifecycle, API version, dependencies, declared permissions, scoped API
 *   Engine.Diagnostics  one report with systems, year timings, errors, saves and mods
 *
 * The year pipeline owns #ageBtn: existing listeners are captured into the "collect" phase in
 * their original order, so old packs keep working while new code registers handlers in the phase
 * it needs. One native click listener replaces the old ~176 listeners.
 *
 * This file must stay dependency-free (classic script, no modules, no build step).
 */
(function () {
  "use strict";
  if (window.Engine && window.Engine.__flEngine) return;

  var API_VERSION = 1;
  var ENGINE_VERSION = "1.0.0";
  var now = function () {
    try { return typeof performance !== "undefined" && performance.now ? performance.now() : Date.now(); } catch (e) { return Date.now(); }
  };
  var ls = function () { try { return window.localStorage; } catch (e) { return null; } };
  var MAX_ERRORS = 120;
  var errors = [];
  var errorSeq = 0;

  function srcOf() {
    try {
      var lines = String(new Error().stack || "").split("\n");
      for (var i = 2; i < lines.length; i++) {
        var m = lines[i].match(/([\w.\-]+\.js)(?:\?[^:)]*)?:(\d+)/);
        if (m && !/engine\.js/.test(m[1])) return m[1] + ":" + m[2];
      }
    } catch (e) {}
    return "?";
  }
  function recordError(where, err, extra) {
    var entry = {
      id: ++errorSeq,
      where: String(where || "engine"),
      message: String((err && err.message) || err || "error"),
      src: (extra && extra.src) || srcOf(),
      at: Date.now(),
    };
    errors.push(entry);
    if (errors.length > MAX_ERRORS) errors.shift();
    try { console.warn("[engine] " + entry.where + ": " + entry.message, extra || ""); } catch (e) {}
    return entry;
  }
  function isObj(x) { return !!x && typeof x === "object"; }
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d; }
  function arr(x) { return Array.isArray(x) ? x.slice() : []; }

  // ------------------------------------------------------------------ Events
  var eventMap = new Map();
  var eventSeq = 0;
  var Events = {
    on: function (type, fn, opts) {
      type = String(type || "");
      if (!type || typeof fn !== "function") return function () {};
      var h = { id: ++eventSeq, fn: fn, once: !!(opts && opts.once), src: (opts && opts.src) || srcOf(), type: type };
      if (!eventMap.has(type)) eventMap.set(type, []);
      eventMap.get(type).push(h);
      return function () { Events.off(type, h); };
    },
    once: function (type, fn, opts) {
      var o = {}; if (opts) for (var k in opts) o[k] = opts[k];
      o.once = true;
      return Events.on(type, fn, o);
    },
    off: function (type, ref) {
      var list = eventMap.get(type);
      if (!list) return false;
      var i = -1;
      if (typeof ref === "function") i = list.findIndex(function (h) { return h.fn === ref; });
      else if (ref && typeof ref === "object") i = list.indexOf(ref) >= 0 ? list.indexOf(ref) : list.findIndex(function (h) { return h.id === ref.id; });
      else i = list.findIndex(function (h) { return h.id === ref; });
      if (i < 0) return false;
      list.splice(i, 1);
      return true;
    },
    emit: function (type, detail) {
      var list = (eventMap.get(type) || []).slice();
      var out = [];
      for (var i = 0; i < list.length; i++) {
        var h = list[i];
        if (h.once) Events.off(type, h);
        try { out.push(h.fn(detail)); }
        catch (e) { recordError("event:" + type, e, { src: h.src }); }
      }
      return out;
    },
    count: function (type) {
      if (type) return (eventMap.get(type) || []).length;
      var n = 0;
      eventMap.forEach(function (l) { n += l.length; });
      return n;
    },
    names: function () { return Array.from(eventMap.keys()); },
    clear: function () { eventMap.clear(); },
  };

  // ------------------------------------------------------------------ State
  var validators = [];
  var revision = 0;
  var State = {
    get: function () {
      try { if (typeof state !== "undefined" && state) return state; } catch (e) {}
      return isObj(window.state) ? window.state : null;
    },
    replace: function (next) {
      var s = State.get();
      if (!s || !isObj(next)) return false;
      for (var k of Object.keys(s)) delete s[k];
      for (var j of Object.keys(next)) s[j] = next[j];
      revision++;
      Events.emit("state:replaced", { revision: revision });
      return true;
    },
    touch: function (why) {
      revision++;
      Events.emit("state:changed", { why: String(why || ""), revision: revision });
      return revision;
    },
    revision: function () { return revision; },
    addValidator: function (fn) {
      if (typeof fn !== "function") return function () {};
      validators.push(fn);
      return function () { var i = validators.indexOf(fn); if (i >= 0) validators.splice(i, 1); };
    },
    validate: function (where) {
      var s = State.get();
      if (!s) return [];
      var issues = [];
      for (var i = 0; i < validators.length; i++) {
        try {
          var r = validators[i](s, where || "check");
          if (Array.isArray(r)) issues = issues.concat(r);
          else if (r) issues.push(String(r));
        } catch (e) { recordError("validate:" + (where || "check"), e); }
      }
      return issues;
    },
    snapshot: function () {
      var s = State.get();
      if (!s) return null;
      try { return JSON.parse(JSON.stringify(s)); } catch (e) { return null; }
    },
  };

  // ------------------------------------------------------------------ Storage (Save Manager)
  var SCHEMA = 3;
  var migrations = [];
  var saveFn = null;
  var lockOwner = "fl-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  var dirty = { rev: 0, at: 0, why: "" };
  var saveStats = { saves: 0, skipped: 0, errors: 0, totalMs: 0, lastMs: 0, lastAt: 0, migrations: 0 };
  var storageQueues = new Map();
  var nativeLocks = true;

  function storageLockAcquire(name, ttl) {
    ttl = Math.max(1000, num(ttl, 8000));
    if (nativeLocks && typeof navigator !== "undefined" && navigator.locks && typeof navigator.locks.request === "function") {
      return new Promise(function (resolve) {
        var release;
        var held = new Promise(function (r) { release = r; });
        var done = false;
        var finish = function (rel) { if (!done) { done = true; resolve(rel || function () {}); } };
        try {
          var req = navigator.locks.request("fl-engine:" + name, function () { finish(function () { release(); }); return held; });
          if (req && req.catch) req.catch(function () { finish(function () {}); });
        } catch (e) { finish(function () {}); }
      });
    }
    var store = ls();
    if (!store) return Promise.resolve(function () {});
    var key = "fl_engine_lock_" + name;
    var start = Date.now();
    return new Promise(function (resolve) {
      (function attempt() {
        var cur = null;
        try { cur = JSON.parse(store.getItem(key) || "null"); } catch (e) { cur = null; }
        var free = !cur || cur.owner === lockOwner || Date.now() - num(cur.at, 0) > ttl;
        if (free) {
          try { store.setItem(key, JSON.stringify({ owner: lockOwner, at: Date.now() })); } catch (e) { resolve(function () {}); return; }
          resolve(function () {
            try {
              var v = JSON.parse(store.getItem(key) || "null");
              if (v && v.owner === lockOwner) store.removeItem(key);
            } catch (e) {}
          });
          return;
        }
        if (Date.now() - start > 2500) { resolve(function () {}); return; }
        setTimeout(attempt, 40);
      })();
    });
  }

  var Storage = {
    SCHEMA: SCHEMA,
    schema: SCHEMA,
    now: now,
    registerMigration: function (version, fn) {
      version = Math.floor(num(version, 0));
      if (version < 1 || typeof fn !== "function") return false;
      var i = migrations.findIndex(function (m) { return m.version === version; });
      var rec = { version: version, fn: fn };
      if (i >= 0) migrations[i] = rec; else migrations.push(rec);
      migrations.sort(function (a, b) { return a.version - b.version; });
      return true;
    },
    migrations: function () { return migrations.map(function (m) { return m.version; }); },
    versionOf: function (record) {
      if (!isObj(record)) return 0;
      return Math.floor(num(record.schema != null ? record.schema : record.schemaVersion, 0));
    },
    migrate: function (record) {
      if (!isObj(record)) return record;
      var from = Storage.versionOf(record);
      var rec = record;
      for (var i = 0; i < migrations.length; i++) {
        var m = migrations[i];
        if (m.version <= from || m.version > SCHEMA) continue;
        try {
          var next = m.fn(rec);
          if (isObj(next)) rec = next;
          rec.schema = m.version;
          saveStats.migrations++;
          Events.emit("save:migrated", { from: from, to: m.version, id: rec.id });
          from = m.version;
        } catch (e) { recordError("migration:" + m.version, e); }
      }
      if (from < SCHEMA) { try { rec.schema = Math.max(from, SCHEMA); } catch (e) {} }
      return rec;
    },
    setSave: function (fn) { if (typeof fn === "function") saveFn = fn; return !!saveFn; },
    clearSave: function () { saveFn = null; return true; },
    hasSave: function () { return typeof saveFn === "function"; },
    save: function (force) {
      if (typeof saveFn !== "function") return Promise.resolve(false);
      try { return Promise.resolve(saveFn(force)); } catch (e) { recordError("save", e); return Promise.resolve(false); }
    },
    markDirty: function (why) { dirty.rev++; dirty.at = Date.now(); dirty.why = String(why || ""); return dirty.rev; },
    dirty: function () { return { rev: dirty.rev, at: dirty.at, why: dirty.why }; },
    noteSaved: function (ms) {
      saveStats.saves++;
      saveStats.lastMs = Math.max(0, num(ms, 0));
      saveStats.totalMs += saveStats.lastMs;
      saveStats.lastAt = Date.now();
    },
    noteSkipped: function () { saveStats.skipped++; },
    noteError: function () { saveStats.errors++; },
    stats: function () {
      var copy = {};
      for (var k in saveStats) copy[k] = saveStats[k];
      copy.avgMs = saveStats.saves ? saveStats.totalMs / saveStats.saves : 0;
      copy.dirty = dirty.rev;
      copy.hasSave = !!saveFn;
      copy.schema = SCHEMA;
      return copy;
    },
    acquire: storageLockAcquire,
    withLock: function (name, fn) {
      // in-page queue first (same tab shares one lock owner), then the cross-tab lease
      var local = storageQueues.get(name) || Promise.resolve();
      var run = local.catch(function () {}).then(async function () {
        var release = await storageLockAcquire(name);
        try { return await fn(); }
        finally { try { release(); } catch (e) {} }
      });
      var tail = run.catch(function () {});
      storageQueues.set(name, tail);
      tail.then(function () { if (storageQueues.get(name) === tail) storageQueues.delete(name); });
      return run;
    },
    fingerprint: function (obj) {
      var text;
      try { text = typeof obj === "string" ? obj : JSON.stringify(obj); } catch (e) { text = String(obj); }
      var h = 2166136261;
      for (var i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
      return (h >>> 0).toString(36);
    },
    _useNativeLocks: function (on) { nativeLocks = !!on; },
  };

  // built-in schema migrations: make old save records safe before anything reads them
  Storage.registerMigration(1, function (rec) {
    if (!isObj(rec.state)) return rec;
    if (!isObj(rec.mods)) rec.mods = {};
    if (!Array.isArray(rec.ach)) rec.ach = [];
    if (rec.modsV == null) rec.modsV = 0;
    return rec;
  });
  Storage.registerMigration(2, function (rec) {
    var s = rec.state;
    if (!isObj(s)) return rec;
    ["heirlooms", "bankAccts", "offshoreAccts", "bankTx", "paintings", "medals", "listings", "jobBoard", "cars", "pets", "ills"].forEach(function (k) {
      if (!Array.isArray(s[k])) s[k] = [];
    });
    if (!Number.isFinite(Number(s.cash))) s.cash = 0;
    return rec;
  });
  Storage.registerMigration(3, function (rec) {
    var s = rec.state;
    if (!isObj(s)) return rec;
    if (!Array.isArray(s.family)) s.family = [];
    if (!Array.isArray(s.parents)) s.parents = [];
    if (s.familyVer == null) s.familyVer = 0; // the family migration will rebuild real links
    return rec;
  });

  // ------------------------------------------------------------------ Systems
  var systems = new Map();
  function systemCtx(name) {
    return Object.freeze({ name: name, apiVersion: API_VERSION, Engine: Engine, events: Events, state: State, storage: Storage, year: Year });
  }
  function runHook(rec, hook, label) {
    if (!rec || !rec.def || typeof rec.def[hook] !== "function") return true;
    var t0 = now();
    try {
      rec.def[hook](systemCtx(rec.name));
      rec.timings.push({ hook: label || hook, ms: now() - t0, at: Date.now() });
      if (rec.timings.length > 20) rec.timings.shift();
      return true;
    } catch (e) {
      rec.error = recordError("system:" + rec.name + ":" + hook, e);
      rec.state = "error";
      return false;
    }
  }
  function checkSystem(rec) {
    if (rec.apiVersion !== API_VERSION) {
      rec.error = recordError("system:" + rec.name, new Error("API version " + rec.apiVersion + " is not supported (engine " + API_VERSION + ")"));
      rec.state = "error";
      return false;
    }
    for (var i = 0; i < rec.deps.length; i++) {
      var d = rec.deps[i];
      if (!systems.has(d)) {
        rec.error = recordError("system:" + rec.name, new Error("Missing dependency: " + d));
        rec.state = "error";
        return false;
      }
    }
    return true;
  }
  function startSystem(rec, seen) {
    if (!rec || rec.state === "started") return true;
    if (rec.state === "error") return false;
    seen = seen || new Set();
    if (seen.has(rec.name)) { rec.error = recordError("system:" + rec.name, new Error("Circular dependency")); rec.state = "error"; return false; }
    seen.add(rec.name);
    if (!checkSystem(rec)) return false;
    for (var i = 0; i < rec.deps.length; i++) {
      var d = systems.get(rec.deps[i]);
      if (!d || !startSystem(d, seen)) { rec.state = "error"; rec.error = rec.error || recordError("system:" + rec.name, new Error("Dependency failed: " + rec.deps[i])); return false; }
    }
    if (rec.state === "registered" || rec.state === "stopped" || rec.state === "installed") {
      if (!rec.installed) {
        if (!runHook(rec, "install")) return false;
        rec.installed = true;
        rec.state = "installed";
        Events.emit("system:installed", { name: rec.name });
      }
    }
    if (!runHook(rec, "start")) return false;
    rec.state = "started";
    Events.emit("system:started", { name: rec.name });
    return true;
  }
  var Systems = {
    register: function (name, def) {
      name = String(name || "");
      if (!name || systems.has(name)) return null;
      def = def || {};
      var rec = {
        name: name,
        def: def,
        apiVersion: Math.floor(num(def.apiVersion != null ? def.apiVersion : API_VERSION, -1)),
        deps: arr(def.deps).map(String),
        state: "registered",
        installed: false,
        error: null,
        timings: [],
        version: def.version || "1",
        api: def.api && typeof def.api === "object" ? Object.freeze(def.api) : null,
      };
      systems.set(name, rec);
      Events.emit("system:registered", { name: name });
      if (def.autoStart !== false) {
        var ok = startSystem(rec);
        if (!ok) console.warn("[engine] system could not start:", name);
      }
      return Systems.get(name);
    },
    install: function (name) {
      var rec = systems.get(name);
      if (!rec) return false;
      if (rec.installed) return true;
      if (!checkSystem(rec)) return false;
      if (!runHook(rec, "install")) return false;
      rec.installed = true;
      rec.state = "installed";
      return true;
    },
    start: function (name) { return startSystem(systems.get(name)); },
    stop: function (name) {
      var rec = systems.get(name);
      if (!rec || rec.state === "stopped" || rec.state === "registered") return false;
      if (!runHook(rec, "stop")) return false;
      rec.state = "stopped";
      Events.emit("system:stopped", { name: name });
      return true;
    },
    dispose: function (name) {
      var rec = systems.get(name);
      if (!rec) return false;
      if (rec.state === "started") runHook(rec, "stop");
      if (rec.installed) runHook(rec, "dispose");
      rec.state = "disposed";
      rec.installed = false;
      systems.delete(name);
      Events.emit("system:disposed", { name: name });
      return true;
    },
    get: function (name) { return systems.get(name) || null; },
    api: function (name) { var rec = systems.get(name); return rec ? rec.api : null; },
    has: function (name) { return systems.has(name); },
    list: function () {
      return Array.from(systems.values()).map(function (r) {
        return { name: r.name, state: r.state, apiVersion: r.apiVersion, deps: r.deps.slice(), version: r.version, error: r.error ? r.error.message : null };
      });
    },
    startAll: function () {
      var seen = new Set();
      systems.forEach(function (rec) { startSystem(rec, seen); });
      return Systems.list().every(function (s) { return s.state === "started"; });
    },
    stopAll: function () {
      var list = Array.from(systems.keys());
      for (var i = list.length - 1; i >= 0; i--) Systems.stop(list[i]);
    },
  };

  // ------------------------------------------------------------------ Year Engine
  var PHASES = ["advance", "world", "player", "collect", "schedule", "results"];
  var phaseHandlers = {};
  PHASES.forEach(function (p) { phaseHandlers[p] = []; });
  var yearRunning = false;
  var yearCtx = null;
  var yearStats = { runs: 0, last: null, errors: 0, autoSaveAt: 0 };
  var autoSaveTimer = null;
  var claimed = new Set();
  var claimLog = [];
  var legacyAge = [];
  var ageBtnEl = null;
  var ageBound = false;
  var nativeAgeAdd = null;
  var offerSeq = 0;
  var scheduler = { queue: [], picked: [], maxPerYear: 2, offered: 0 };

  var CATEGORIES = [
    ["death", /\b(death\w*|die[ds]?|dead|funeral\w*|murder\w*|kill(?:ed|s)?|passed away|widow\w*)\b/i],
    ["legal", /\b(arrest\w*|police|court\w*|trial\w*|sentenc\w*|verdict\w*|jail\w*|prison\w*|parole|lawsuit\w*|sued?|convict\w*|charge[ds]?|audit\w*|investigat\w*|lawyer\w*|custody)\b/i],
    ["health", /\b(hospital\w*|surger\w*|diagnos\w*|cancer|illness\w*|sick\w*|disease\w*|overdos\w*|injur\w*|doctor\w*|therap\w*|rehab|pregnan\w*|miscarriage)\b/i],
    ["career", /\b(promot\w*|job\w*|boss\w*|career\w*|fired?|laid off|layoff\w*|retir\w*|raise|interview\w*|hir(?:e|ed|ing)|business\w*|compan(?:y|ies)|contract\w*|draft\w*|scholarship\w*|college|school\w*|graduat\w*|degree|exam\w*)\b/i],
    ["romance", /\b(dat(?:e|ed|ing)|love\w*|crush\w*|wedding\w*|marri\w*|propos\w*|divorc\w*|breakup|break up|romanc\w*|girlfriend|boyfriend|partner\w*|spouse|cheat\w*)\b/i],
    ["family", /\b(bab(?:y|ies)|pregnan\w*|born|birth\w*|child\w*|son|daughter\w*|family|families|adopt\w*|inherit\w*|will reading|twins?)\b/i],
    ["fun", /\b(part(?:y|ies)|vacation\w*|holiday\w*|festival\w*|concert\w*|club\w*|drink\w*|trip\w*|game\w*|movie\w*|restaurant\w*|beach\w*|carnival\w*)\b/i],
    ["money", /\b(lottery|money|bank\w*|invest\w*|tax\w*|rich|debt\w*|loan\w*|bill\w*|win|wins|won|prize\w*|jackpot\w*|stock\w*|crypto|business\w*)\b/i],
    ["crime", /\b(crime\w*|steal\w*|stole|rob\w*|heist\w*|gang\w*|drug\w*|smuggl\w*|hack\w*|scam\w*|fraud\w*|launder\w*|kidnap\w*|shoot\w*|shot|stab\w*)\b/i],
    ["travel", /\b(trip\w*|travel\w*|flight\w*|countr(?:y|ies)|vacation\w*|abroad|tour\w*|airport\w*|hotel\w*|island\w*)\b/i],
  ];
  var CATEGORY_CONFLICTS = {
    death: ["fun", "travel", "romance", "career"],
    legal: ["fun", "travel", "romance", "career"],
    health: ["fun", "travel", "fun"],
    career: ["death", "legal", "health"],
    romance: ["death", "legal"],
    fun: ["death", "legal", "health"],
    travel: ["death", "legal", "health"],
  };
  function conflicts(a, b) {
    if (!a || !b || a === b) return false;
    return (CATEGORY_CONFLICTS[a] || []).indexOf(b) >= 0 || (CATEGORY_CONFLICTS[b] || []).indexOf(a) >= 0;
  }
  function categoryOf(text) {
    text = String(text || "");
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i][1].test(text)) return CATEGORIES[i][0];
    return "";
  }
  function claimCategory(cat, info) {
    cat = cat || "";
    if (!cat) return true;
    var essential = !!(info && info.essential);
    if (!essential) {
      var cur = Array.from(claimed);
      for (var i = 0; i < cur.length; i++) if (conflicts(cur[i], cat)) return false;
    }
    claimed.add(cat);
    claimLog.push({ cat: cat, title: String((info && info.title) || ""), essential: essential, age: yearCtx ? yearCtx.age : null, at: Date.now() });
    if (claimLog.length > 200) claimLog.shift();
    return true;
  }
  function runLegacy(ctx) {
    var list = legacyAge.slice();
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      if (item.removed) continue;
      if (item.once) removeLegacy(item);
      var t0 = now();
      try { item.fn.call(ageBtnEl, ctx.event); item.calls++; item.ms += now() - t0; }
      catch (e) {
        item.errors++;
        yearStats.errors++;
        recordError("ageBtn:" + item.src, e, { src: item.src });
      }
    }
  }
  function removeLegacy(item) {
    item.removed = true;
    var i = legacyAge.indexOf(item);
    if (i >= 0) legacyAge.splice(i, 1);
  }
  function wrapAgeAdd() {
    if (typeof EventTarget !== "function" || !EventTarget.prototype) return;
    var proto = EventTarget.prototype;
    if (proto.addEventListener && proto.addEventListener.__flEngine) return;
    var nativeAdd = proto.addEventListener;
    var nativeRemove = proto.removeEventListener;
    if (!nativeAdd || !nativeRemove) return;
    nativeAgeAdd = nativeAdd;
    function wrappedAdd(type, fn, options) {
      if (type === "click" && this && this.id === "ageBtn" && typeof fn === "function" && !fn.__flYearDispatch) {
        ageBtnEl = this;
        bindAgeButton(this);
        for (var i = 0; i < legacyAge.length; i++) if (legacyAge[i].fn === fn) return;
        var item = {
          fn: fn,
          src: (fn && fn.__flSrc) || srcOf(),
          name: fn.name || "anonymous",
          once: !!(options && typeof options === "object" && options.once),
          calls: 0,
          ms: 0,
          errors: 0,
          removed: false,
        };
        legacyAge.push(item);
        if (options && typeof options === "object" && options.signal) {
          try {
            if (options.signal.aborted) removeLegacy(item);
            else options.signal.addEventListener("abort", function () { removeLegacy(item); });
          } catch (e) {}
        }
        return;
      }
      return nativeAdd.call(this, type, fn, options);
    }
    function wrappedRemove(type, fn, options) {
      if (type === "click" && this && this.id === "ageBtn" && typeof fn === "function") {
        for (var i = 0; i < legacyAge.length; i++) {
          if (legacyAge[i].fn === fn) { removeLegacy(legacyAge[i]); return; }
        }
      }
      return nativeRemove.call(this, type, fn, options);
    }
    wrappedAdd.__flEngine = true;
    proto.addEventListener = wrappedAdd;
    proto.removeEventListener = wrappedRemove;
  }
  function onAgeClick(ev) {
    if (yearRunning) { recordError("year:reentrant", new Error("A year is already running")); return; }
    Year.run({ event: ev, source: "ageBtn" });
  }
  function bindAgeButton(btn) {
    if (ageBound && ageBtnEl === btn) return;
    if (!btn && typeof document !== "undefined" && document.getElementById) btn = document.getElementById("ageBtn");
    if (!btn) return;
    if (ageBound && ageBtnEl === btn) return;
    ageBtnEl = btn;
    ageBound = true;
    try {
      if (nativeAgeAdd) nativeAgeAdd.call(btn, "click", onAgeClick);
      else btn.addEventListener("click", onAgeClick);
    } catch (e) { recordError("year:bind", e); }
  }
  function weightedPick(list) {
    var total = 0;
    for (var i = 0; i < list.length; i++) total += Math.max(0.01, num(list[i].priority, 50)) * Math.max(0.01, num(list[i].weight, 1));
    if (total <= 0) return list[0];
    var r = Math.random() * total;
    for (var j = 0; j < list.length; j++) {
      r -= Math.max(0.01, num(list[j].priority, 50)) * Math.max(0.01, num(list[j].weight, 1));
      if (r <= 0) return list[j];
    }
    return list[list.length - 1];
  }
  function runScheduler(ctx) {
    var s = State.get();
    var queue = scheduler.queue.slice();
    scheduler.queue = [];
    if (!queue.length || !s) return [];
    var age = num(s.age, 0);
    if (!isObj(s.__yearEvents)) s.__yearEvents = { seen: {} };
    if (!isObj(s.__yearEvents.seen)) s.__yearEvents.seen = {};
    var seen = s.__yearEvents.seen;
    var picked = [];
    var budgetOpen = function () {
      try {
        if (window.FL_EVBUDGET && typeof FL_EVBUDGET.room === "function") return !!FL_EVBUDGET.room();
      } catch (e) {}
      return true;
    };
    var available = queue.filter(function (it) {
      if (picked.some(function (p) { return p.id === it.id; })) return false;
      var last = seen[it.id];
      if (last == null) return true;
      return age - num(last, -9999) >= num(it.cooldown, 0);
    });
    while (available.length && picked.length < scheduler.maxPerYear) {
      if (!budgetOpen()) {
        var essentialLeft = available.some(function (it) { return it.essential; });
        if (!essentialLeft) break;
      }
      var pickable = available.filter(function (it) { return it.essential || !hasConflictFor(it); });
      if (!pickable.length) break;
      var chosen = weightedPick(pickable);
      // remove every offer with the same id so one event cannot be picked twice in a year
      available = available.filter(function (it) { return it.id !== chosen.id; });
      var okCat = claimCategory(chosen.category, { essential: chosen.essential, title: chosen.title });
      if (!okCat && !chosen.essential) continue;
      seen[chosen.id] = age;
      picked.push(chosen);
      try { chosen.run(ctx, { category: chosen.category, id: chosen.id, title: chosen.title }); }
      catch (e) { recordError("year:event:" + chosen.id, e); }
    }
    scheduler.picked = picked;
    ctx.scheduled = picked.map(function (p) { return { id: p.id, title: p.title, category: p.category, priority: p.priority, weight: p.weight }; });
    return picked;
  }
  function hasConflictFor(item) {
    var cat = item && item.category;
    if (!cat) return false;
    var list = arr(item.conflict);
    var cur = Array.from(claimed);
    for (var i = 0; i < cur.length; i++) {
      if (conflicts(cur[i], cat)) return true;
      for (var j = 0; j < list.length; j++) if (cur[i] === list[j]) return true;
    }
    return false;
  }

  var Year = {
    phases: PHASES.slice(),
    autoSave: true,
    autoSaveDelay: 2500,
    on: function (phase, fn, opts) {
      if (!phaseHandlers[phase]) throw new Error("Unknown year phase: " + phase);
      if (typeof fn !== "function") return function () {};
      opts = opts || {};
      var h = {
        phase: phase,
        fn: fn,
        priority: num(opts.priority, 0),
        name: opts.name || fn.name || "handler",
        src: opts.src || srcOf(),
        once: !!opts.once,
        calls: 0,
        ms: 0,
        errors: 0,
      };
      var list = phaseHandlers[phase];
      list.push(h);
      list.sort(function (a, b) { return b.priority - a.priority; });
      return function () { Year.off(phase, h); };
    },
    off: function (phase, ref) {
      var list = phaseHandlers[phase];
      if (!list) return false;
      var i = -1;
      if (typeof ref === "function") i = list.findIndex(function (h) { return h.fn === ref; });
      else if (ref && typeof ref === "object") i = list.indexOf(ref);
      else i = list.findIndex(function (h) { return h.id === ref; });
      if (i < 0) return false;
      list.splice(i, 1);
      return true;
    },
    handlers: function (phase) {
      if (phase) return (phaseHandlers[phase] || []).map(function (h) { return { name: h.name, priority: h.priority, src: h.src, calls: h.calls, ms: h.ms, errors: h.errors }; });
      var out = {};
      PHASES.forEach(function (p) { out[p] = phaseHandlers[p].length + (p === "collect" ? legacyAge.length : 0); });
      return out;
    },
    legacy: function () {
      return legacyAge.map(function (h) { return { src: h.src, name: h.name, calls: h.calls, ms: h.ms, errors: h.errors }; });
    },
    isRunning: function () { return yearRunning; },
    current: function () { return yearCtx; },
    run: function (opts) {
      opts = opts || {};
      if (yearRunning) { recordError("year:reentrant", new Error("A year is already running")); return null; }
      var s = State.get();
      var ctx = {
        event: opts.event || null,
        source: opts.source || (opts.event ? "ageBtn" : "manual"),
        age: s ? s.age : null,
        startedAt: Date.now(),
        phases: {},
        scheduled: [],
      };
      var legacyOn = opts.legacy != null ? !!opts.legacy : (opts.event != null);
      yearRunning = true;
      yearCtx = ctx;
      claimed = new Set();
      scheduler.picked = [];
      Events.emit("year:start", ctx);
      for (var pi = 0; pi < PHASES.length; pi++) {
        var phase = PHASES[pi];
        var t0 = now();
        var errStart = errors.length;
        var list = phaseHandlers[phase].slice();
        for (var i = 0; i < list.length; i++) {
          var h = list[i];
          if (h.once) Year.off(phase, h);
          try {
            var r0 = now();
            h.fn(ctx);
            h.calls++;
            h.ms += now() - r0;
          } catch (e) {
            h.errors++;
            yearStats.errors++;
            recordError("year:" + phase + ":" + h.name, e, { src: h.src });
          }
        }
        // legacy click listeners run in the collect phase after the handlers registered for it
        if (phase === "collect" && legacyOn) runLegacy(ctx);
        if (phase === "schedule") {
          try { runScheduler(ctx); } catch (e) { recordError("year:schedule", e); }
        }
        ctx.phases[phase] = { ms: now() - t0, handlers: list.length + (phase === "collect" && legacyOn ? legacyAge.length : 0), errors: errors.length - errStart };
        Events.emit("year:phase", { phase: phase, ctx: ctx });
      }
      yearStats.runs++;
      yearStats.last = ctx;
      yearRunning = false;
      yearCtx = null;
      Events.emit("year:done", ctx);
      return ctx;
    },
    offer: function (spec) {
      if (!isObj(spec) || typeof spec.run !== "function") return false;
      var item = {
        id: String(spec.id != null ? spec.id : "evt-" + (++offerSeq)),
        title: String(spec.title || ""),
        category: spec.category != null ? String(spec.category) : categoryOf(String(spec.title || "")),
        priority: num(spec.priority, 50),
        weight: Math.max(0.01, num(spec.weight, 1)),
        cooldown: Math.max(0, num(spec.cooldown, 0)),
        essential: !!spec.essential,
        conflict: Array.isArray(spec.conflict) ? spec.conflict.map(String) : null,
        run: spec.run,
      };
      scheduler.queue.push(item);
      scheduler.offered++;
      return item.id;
    },
    pending: function () { return scheduler.queue.length; },
    picked: function () { return scheduler.picked.map(function (p) { return p.id; }); },
    categoryOf: categoryOf,
    conflicts: conflicts,
    claim: claimCategory,
    claimText: function (text, info) {
      var cat = categoryOf(text);
      if (!cat) return true;
      var o = { title: (info && info.title) || "", essential: !!(info && info.essential) };
      return claimCategory(cat, o);
    },
    blocks: function (text) {
      var cat = categoryOf(text);
      if (!cat) return false;
      var cur = Array.from(claimed);
      for (var i = 0; i < cur.length; i++) if (conflicts(cur[i], cat)) return true;
      return false;
    },
    claimed: function () { return Array.from(claimed); },
    claims: function () { return claimLog.slice(-40); },
    resetClaims: function () { claimed = new Set(); },
    stats: function () {
      var last = yearStats.last;
      return {
        runs: yearStats.runs,
        errors: yearStats.errors,
        lastAge: last ? last.age : null,
        lastMs: last ? Object.keys(last.phases).reduce(function (n, k) { return n + last.phases[k].ms; }, 0) : 0,
        phases: last ? last.phases : null,
        legacyListeners: legacyAge.length,
        scheduled: last ? (last.scheduled || []).length : 0,
      };
    },
    state: function () { return yearStats; },
    _scheduler: scheduler,
    bindAgeButton: bindAgeButton,
  };
  // results phase: history, events and save
  Year.on("results", function (ctx) {
    Storage.markDirty("year");
    Events.emit("year:results", ctx || yearCtx || {});
    if (!Year.autoSave || !Storage.hasSave()) return;
    try { if (window.FL_AUTOSAVE && typeof FL_AUTOSAVE.on === "function" && !FL_AUTOSAVE.on()) return; } catch (e) {}
    var s = State.get();
    if (!s || s.dead) return;
    clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(function () {
      try {
        var cur = State.get();
        if (cur && !cur.dead) {
          var p = Storage.save();
          if (p && p.catch) p.catch(function () {});
        }
      } catch (e) { recordError("year:autosave", e); }
    }, Year.autoSaveDelay);
  }, { name: "engine.results", priority: -1000 });

  // ------------------------------------------------------------------ Plugins (mod lifecycle)
  var PERMISSIONS = ["state:read", "state:write", "events", "storage", "ui", "menus", "year", "game"];
  var plugins = new Map();
  var pluginStats = { registered: 0, started: 0, stopped: 0, disposed: 0, errors: 0 };

  function pluginCtx(rec) {
    return Object.freeze({
      id: rec.id,
      apiVersion: API_VERSION,
      permissions: Object.freeze(rec.permissions.slice()),
      api: apiFor(rec),
      log: function () { try { console.log.apply(console, ["[mod:" + rec.id + "]"].concat(Array.prototype.slice.call(arguments))); } catch (e) {} },
    });
  }
  function hasPerm(rec, p) { return rec.permissions.indexOf(p) >= 0 || rec.permissions.indexOf("game") >= 0; }
  function apiFor(rec) {
    var api = { apiVersion: API_VERSION };
    var state = {};
    if (hasPerm(rec, "state:read") || hasPerm(rec, "state:write")) {
      state.get = function () { return State.get(); };
      state.read = function (fn) {
        var s = State.get();
        if (typeof fn !== "function") return s;
        try { return fn(s); } catch (e) { recordError("plugin:" + rec.id + ":read", e); return undefined; }
      };
    }
    if (hasPerm(rec, "state:write")) {
      state.update = function (fn) {
        var s = State.get();
        if (!s || typeof fn !== "function") return false;
        try { fn(s); State.touch("plugin:" + rec.id); return true; }
        catch (e) { recordError("plugin:" + rec.id + ":update", e); return false; }
      };
    }
    if (Object.keys(state).length) api.state = Object.freeze(state);
    if (hasPerm(rec, "events")) {
      api.events = Object.freeze({
        on: function (t, fn, o) { var opt = {}; if (o) for (var k in o) opt[k] = o[k]; opt.src = "plugin:" + rec.id; return Events.on(t, fn, opt); },
        once: function (t, fn, o) { var opt = {}; if (o) for (var k in o) opt[k] = o[k]; opt.src = "plugin:" + rec.id; return Events.once(t, fn, opt); },
        off: Events.off,
        emit: function (t, d) { return Events.emit(t, d); },
      });
    }
    if (hasPerm(rec, "storage")) {
      var prefix = "fl-mod-" + rec.id + "-";
      api.storage = Object.freeze({
        get: function (key, fallback) {
          try { var raw = ls() && ls().getItem(prefix + key); return raw == null ? fallback : JSON.parse(raw); } catch (e) { return fallback; }
        },
        set: function (key, value) {
          try { ls().setItem(prefix + key, JSON.stringify(value)); return true; } catch (e) { return false; }
        },
        remove: function (key) { try { ls().removeItem(prefix + key); return true; } catch (e) { return false; } },
      });
    }
    if (hasPerm(rec, "ui")) {
      api.ui = Object.freeze({
        notice: function () { if (typeof window.notice === "function") return window.notice.apply(null, arguments); return undefined; },
        say: function (text) { if (typeof window.say === "function") return window.say(text); return undefined; },
        render: function () { if (typeof window.renderStats === "function") return window.renderStats(); return undefined; },
      });
    }
    if (hasPerm(rec, "menus")) {
      api.menu = Object.freeze({
        add: function () {
          if (window.MOD_SWITCH && typeof window.MOD_SWITCH.menuRow === "function") return window.MOD_SWITCH.menuRow.apply(null, arguments);
          return undefined;
        },
      });
    }
    if (hasPerm(rec, "year")) {
      api.year = Object.freeze({
        on: function (phase, fn, o) { var opt = {}; if (o) for (var k in o) opt[k] = o[k]; opt.src = "plugin:" + rec.id; return Year.on(phase, fn, opt); },
        offer: function (spec) { return Year.offer(spec); },
        phases: Year.phases.slice(),
      });
    }
    return Object.freeze(api);
  }
  function pluginRun(rec, hook) {
    var fn = rec.def[hook];
    if (typeof fn !== "function") return true;
    var t0 = now();
    try {
      var r = fn(pluginCtx(rec));
      if (r && typeof r.then === "function") r.catch(function (e) { recordError("plugin:" + rec.id + ":" + hook, e); rec.error = String((e && e.message) || e); rec.state = "error"; pluginStats.errors++; });
      rec.calls[hook] = (rec.calls[hook] || 0) + 1;
      rec.ms[hook] = (rec.ms[hook] || 0) + (now() - t0);
      return true;
    } catch (e) {
      rec.error = recordError("plugin:" + rec.id + ":" + hook, e);
      rec.state = "error";
      pluginStats.errors++;
      return false;
    }
  }
  function pluginDepsOk(rec, seen) {
    seen = seen || new Set();
    if (seen.has(rec.id)) return false;
    seen.add(rec.id);
    for (var i = 0; i < rec.deps.length; i++) {
      var dep = plugins.get(rec.deps[i]);
      if (!dep) { rec.error = "Missing dependency: " + rec.deps[i]; return false; }
      if (dep.state === "error" || dep.state === "blocked") { rec.error = "Dependency failed: " + rec.deps[i]; return false; }
      if (dep.state === "registered" || dep.state === "stopped") {
        if (!pluginEnable(rec.deps[i], seen)) return false;
      }
    }
    return true;
  }
  function pluginEnable(id, seen) {
    var rec = plugins.get(id);
    if (!rec) return false;
    if (rec.state === "started") return true;
    if (rec.state === "error" || rec.state === "blocked") return false;
    if (!pluginDepsOk(rec, seen)) { rec.state = "blocked"; pluginStats.errors++; return false; }
    if (!rec.installed) {
      if (!pluginRun(rec, "install")) return false;
      rec.installed = true;
      Events.emit("plugin:installed", { id: id });
    }
    if (!pluginRun(rec, "start")) return false;
    rec.state = "started";
    rec.enabled = true;
    pluginStats.started++;
    Events.emit("plugin:started", { id: id });
    return true;
  }
  function pluginDisable(id) {
    var rec = plugins.get(id);
    if (!rec) return false;
    if (rec.state !== "started") return true;
    var dependents = [];
    plugins.forEach(function (p) { if (p !== rec && p.state === "started" && p.deps.indexOf(id) >= 0) dependents.push(p.id); });
    if (dependents.length) { rec.error = "Still required by: " + dependents.join(", "); return false; }
    if (!pluginRun(rec, "stop")) return false;
    rec.state = "stopped";
    rec.enabled = false;
    pluginStats.stopped++;
    Events.emit("plugin:stopped", { id: id });
    return true;
  }
  function pluginDispose(id) {
    var rec = plugins.get(id);
    if (!rec) return false;
    if (rec.state === "started") pluginRun(rec, "stop");
    if (rec.installed) { pluginRun(rec, "dispose"); rec.installed = false; }
    rec.state = "disposed";
    rec.enabled = false;
    pluginStats.disposed++;
    plugins.delete(id);
    Events.emit("plugin:disposed", { id: id });
    return true;
  }
  var Plugins = {
    API_VERSION: API_VERSION,
    permissions: PERMISSIONS.slice(),
    register: function (def) {
      if (!isObj(def)) { recordError("plugin:register", new Error("Plugin definition must be an object")); return null; }
      var id = String(def.id || (window.MOD_SWITCH && typeof window.MOD_SWITCH.current === "function" && window.MOD_SWITCH.current()) || "");
      if (!id) { recordError("plugin:register", new Error("Plugin needs an id")); return null; }
      if (plugins.has(id)) { recordError("plugin:" + id, new Error("Plugin is already registered")); return null; }
      var apiVersion = Math.floor(num(def.apiVersion != null ? def.apiVersion : API_VERSION, -1));
      if (apiVersion !== API_VERSION) {
        recordError("plugin:" + id, new Error("API version " + def.apiVersion + " is not supported (engine " + API_VERSION + ")"));
        return null;
      }
      var deps = Array.isArray(def.deps) ? def.deps.map(String) : (typeof def.deps === "string" ? [def.deps] : []);
      var permissions = Array.isArray(def.permissions) ? def.permissions.map(String) : [];
      var bad = permissions.filter(function (p) { return PERMISSIONS.indexOf(p) < 0; });
      if (bad.length) { recordError("plugin:" + id, new Error("Unknown permission(s): " + bad.join(", "))); return null; }
      if (deps.indexOf(id) >= 0) { recordError("plugin:" + id, new Error("A plugin cannot depend on itself")); return null; }
      var rec = {
        id: id,
        name: String(def.name || id),
        apiVersion: apiVersion,
        deps: deps,
        permissions: permissions,
        def: def,
        state: "registered",
        installed: false,
        enabled: false,
        error: null,
        calls: {},
        ms: {},
        registeredAt: Date.now(),
      };
      plugins.set(id, rec);
      pluginStats.registered++;
      // explicit lifecycle owns its own cleanup: auto-tracking of timers/listeners is not needed
      if (window.MOD_SWITCH && typeof window.MOD_SWITCH.ignore === "function" && def.autoTrack !== true) {
        try { window.MOD_SWITCH.ignore(id); } catch (e) {}
      }
      Events.emit("plugin:registered", { id: id });
      if (def.autoStart !== false) pluginEnable(id);
      return Plugins.get(id);
    },
    has: function (id) { return plugins.has(id); },
    get: function (id) {
      var r = plugins.get(id);
      if (!r) return null;
      return {
        id: r.id, name: r.name, apiVersion: r.apiVersion, deps: r.deps.slice(), permissions: r.permissions.slice(),
        state: r.state, installed: r.installed, enabled: r.enabled, error: r.error, calls: Object.assign({}, r.calls), ms: Object.assign({}, r.ms), autoTrack: !!(r.def && r.def.autoTrack === true),
      };
    },
    list: function () {
      var out = [];
      plugins.forEach(function (r) { out.push(Plugins.get(r.id)); });
      return out;
    },
    compatible: function (v) { return Math.floor(num(v, -1)) === API_VERSION; },
    setEnabled: function (id, on) { return on ? pluginEnable(id) : pluginDisable(id); },
    enable: function (id) { return pluginEnable(id); },
    disable: function (id) { return pluginDisable(id); },
    dispose: function (id) { return pluginDispose(id); },
    api: function (id) {
      var r = plugins.get(id);
      if (typeof id === "string" && r) return apiFor(r);
      // called from inside a lifecycle hook without an id: use the active plugin if any
      if (isObj(id)) { recordError("plugin:api", new Error("Engine.Plugins.api(id) needs a registered plugin id")); }
      return null;
    },
    stats: function () { var c = {}; for (var k in pluginStats) c[k] = pluginStats[k]; c.active = Array.from(plugins.values()).filter(function (r) { return r.state === "started"; }).length; return c; },
  };

  // global helper so a mod file can register its lifecycle at top level
  window.FL_MOD_REGISTER = function (def) { return Plugins.register(def); };

  // ------------------------------------------------------------------ Diagnostics
  var Diagnostics = {
    errors: function () { return errors.slice(); },
    report: function () {
      var lines = [];
      lines.push("Engine " + ENGINE_VERSION + " (API " + API_VERSION + ")");
      var sl = Systems.list();
      lines.push("systems (" + sl.length + "): " + (sl.length ? sl.map(function (s) { return s.name + "=" + s.state; }).join(", ") : "none"));
      var y = Year.stats();
      lines.push("year: runs " + y.runs + ", errors " + y.errors + ", last " + (y.lastMs ? y.lastMs.toFixed(1) + "ms" : "n/a") + ", legacy listeners " + y.legacyListeners);
      var st = Storage.stats();
      lines.push("storage: schema " + SCHEMA + ", saves " + st.saves + ", skipped " + st.skipped + ", errors " + st.errors + ", avg " + st.avgMs.toFixed(1) + "ms");
      var ps = Plugins.stats();
      lines.push("plugins: " + ps.active + " active / " + plugins.size + " registered, errors " + ps.errors);
      lines.push("events: " + Events.count() + " listeners, errors " + errors.length);
      if (errors.length) {
        lines.push("last errors:");
        errors.slice(-8).forEach(function (e) { lines.push("  [" + e.where + "] " + e.message + " (" + e.src + ")"); });
      }
      return lines.join("\n");
    },
    snapshot: function () {
      return {
        engine: ENGINE_VERSION,
        apiVersion: API_VERSION,
        systems: Systems.list(),
        year: Year.stats(),
        storage: Storage.stats(),
        plugins: Plugins.list(),
        pluginStats: Plugins.stats(),
        events: { listeners: Events.count(), names: Events.names() },
        errors: Diagnostics.errors(),
      };
    },
  };

  // ------------------------------------------------------------------ wiring and export
  wrapAgeAdd();
  function bootDom() {
    try { bindAgeButton(); } catch (e) { recordError("year:boot", e); }
  }
  if (typeof document !== "undefined") {
    if (document.readyState === "loading" && typeof document.addEventListener === "function") document.addEventListener("DOMContentLoaded", bootDom);
    else bootDom();
  }

  var Engine = {
    __flEngine: true,
    version: ENGINE_VERSION,
    apiVersion: API_VERSION,
    State: State,
    Events: Events,
    Systems: Systems,
    Year: Year,
    Storage: Storage,
    Save: Storage,
    Plugins: Plugins,
    Diagnostics: Diagnostics,
    _recordError: recordError,
    _srcOf: srcOf,
  };
  window.Engine = Engine;
})();
