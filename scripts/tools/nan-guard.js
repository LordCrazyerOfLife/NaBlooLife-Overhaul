/* NaN guard (nan-guard.js). Always on, loaded right after the core scripts.
 * Rule: when something tries to write a value that is not a finite number into the player's money, cash, stats or age, the write is
 * IGNORED and the previous amount stays. The bad write is logged with the call stack so the code that produced it can be found:
 *   FL_NANGUARD.log()       -> [{ key, bad, kept, age, stack, at }]
 *   FL_NANGUARD.report()    -> the same as text (the Mod Menu > Game tab can copy it)
 * It wraps any accessor that already exists on state.money (laundering.js does that later and wraps this one), and it re-installs
 * itself when a new life replaces the state object. Replaces the old "Money Guard" pack. */
(() => {
  "use strict";
  if (window.FL_NANGUARD) return;
  const MONEY_KEYS = ["money", "cash"];
  const LOG = [], MAX = 60;
  const last = {};            // last good value per key, kept across lives only as a fallback
  const wrapped = new WeakMap(); // state object -> Set of keys already wrapped
  let toasted = false;
  const finite = (v) => typeof v === "number" && Number.isFinite(v);
  const stack = () => { try { return String(new Error().stack || "").split("\n").slice(3, 9).map((s) => s.trim()).join(" | "); } catch { return ""; } };
  const age = () => { try { return state.age; } catch { return null; } };

  function record(key, bad, kept) {
    const entry = { key, bad: String(bad), kept, age: age(), stack: stack(), at: Date.now() };
    LOG.push(entry);
    if (LOG.length > MAX) LOG.shift();
    try { console.warn("[nan-guard] ignored a bad value for", key, "->", bad, "kept", kept, "\n", entry.stack); } catch {}
    if (!toasted && key === "money" && typeof notice === "function") {
      toasted = true;
      setTimeout(() => { try { notice("Money protected", "A bad value tried to wipe your cash, so it was ignored and your money was kept. Please tell the developers what you were doing.", null, true); } catch {} }, 600);
    }
  }

  function wrapKey(st, key) {
    let done = wrapped.get(st);
    if (!done) wrapped.set(st, (done = new Set()));
    if (done.has(key)) return;
    const d = Object.getOwnPropertyDescriptor(st, key);
    if (d && (d.get || d.set) && d.configurable === false) return; // cannot wrap
    const base = d && (d.get || d.set) ? d : null; // an accessor from another mod: we sit on top and delegate to it
    let value = finite(st[key]) ? st[key] : finite(last[key]) ? last[key] : 0;
    try {
      Object.defineProperty(st, key, {
        configurable: true,
        enumerable: true,
        get() { return base && base.get ? base.get.call(st) : value; },
        set(v) {
          if (!finite(v)) return record(key, v, base && base.get ? base.get.call(st) : value);
          value = v;
          last[key] = v;
          if (key === "money") window.__flLastGoodMoney = v;
          if (base && base.set) base.set.call(st, v);
        },
      });
      done.add(key);
      last[key] = value;
    } catch (e) { try { console.warn("[nan-guard] could not wrap", key, e); } catch {} }
  }

  // stats and age are plain numbers: check them once a second and put back the last good value
  const lastStats = {};
  let lastAge = null;
  function sweep() {
    if (typeof state === "undefined" || !state || typeof state !== "object") return;
    for (const k of MONEY_KEYS) if (k in state || k === "money") wrapKey(state, k);
    // a value that got in without going through the setter (state replaced wholesale)
    for (const k of MONEY_KEYS) if (k in state && !finite(state[k]) && finite(last[k])) { record(k, state[k], last[k]); state[k] = last[k]; }
    if (state.stats && typeof state.stats === "object") {
      for (const k of Object.keys(state.stats)) {
        const v = state.stats[k];
        if (finite(v)) lastStats[k] = v;
        else if (typeof v === "number") { record("stats." + k, v, lastStats[k] ?? 50); state.stats[k] = lastStats[k] ?? 50; }
      }
    }
    // fame and followers (these were the source of the "NaN fame" and the 0-follower reports)
    if (state.art && typeof state.art === "object") {
      for (const k of ["fame", "fans"]) {
        const v = state.art[k];
        if (finite(v)) lastStats["art." + k] = v;
        else if (typeof v === "number" || v === undefined) { if (v !== undefined || k === "fame") { record("art." + k, v, lastStats["art." + k] ?? 0); state.art[k] = lastStats["art." + k] ?? 0; } }
      }
    }
    if (state.social && typeof state.social === "object") {
      for (const id of Object.keys(state.social)) {
        const a = state.social[id];
        if (!a || typeof a !== "object") continue;
        for (const k of ["subs", "fake", "momentum", "views", "posts"]) {
          const v = a[k], key = "social." + id + "." + k;
          if (finite(v)) lastStats[key] = v;
          else if (v !== undefined || k === "subs" || k === "momentum") { record(key, v, lastStats[key] ?? 0); a[k] = lastStats[key] ?? 0; }
        }
      }
    }
    if (typeof state.respect === "number" && !finite(state.respect)) { record("respect", state.respect, lastStats.respect ?? 40); state.respect = lastStats.respect ?? 40; }
    else if (finite(state.respect)) lastStats.respect = state.respect;
    if (finite(state.age)) lastAge = state.age;
    else if (typeof state.age === "number" && lastAge != null) { record("age", state.age, lastAge); state.age = lastAge; }
  }

  sweep();
  const timer = setInterval(sweep, 400);
  const report = () => LOG.map((e) => `[age ${e.age}] ${e.key} <- ${e.bad} (kept ${e.kept})\n  ${e.stack}`).join("\n\n") || "No bad values were blocked.";
  // same shape the old Money Guard pack had, in case something still reads it
  window.FL_MONEYGUARD = { log: () => LOG.slice(), installed: () => true, value: () => (typeof state !== "undefined" ? state.money : 0) };
  window.FL_NANGUARD = { log: () => LOG.slice(), report, sweep, clear: () => (LOG.length = 0), _stop: () => clearInterval(timer) };
})();
