// Generic monkey test for the special-career mods. For each career: load its scripts in a fake DOM, enter it through
// Occupation > Special Careers, then live N years clicking random rows / choices and aging up. Reports errors and NaN.
//   node careers-fuzz.js [lives=20] [years=40] [only=id,id] [--verbose]
// Uncaught exceptions are counted per unique message. Missing browser globals are auto-stubbed (and listed) so that
// harness gaps do not hide real bugs; read the "stubbed globals" line to see what the harness had to invent.
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..", "..", "..");
const LIVES = +process.argv[2] || 20;
const YEARS = +process.argv[3] || 40;
const ONLY = (process.argv[4] || "").split(",").filter((x) => x && !x.startsWith("--"));
const VERBOSE = process.argv.includes("--verbose");

const realLog = console.log;
console.log = () => {};
const warnings = new Map();
console.warn = (...a) => { const k = a.map((x) => (x && x.message) || String(x)).join(" ").slice(0, 160); warnings.set(k, (warnings.get(k) || 0) + 1); };
console.error = console.warn;

function mulberry(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ------------------------------------------------------------------ fake DOM
const g = globalThis;
g.window = g;
const stubbed = new Set();
const ANY = new Proxy(function () {}, {
  get: (t, k) => (k === Symbol.toPrimitive ? () => "" : k === "length" ? 0 : k === "then" ? undefined : ANY),
  apply: () => ANY,
  construct: () => ANY,
  set: () => true,
});
let timers = [];
g.setTimeout = (fn) => { timers.push(fn); return timers.length; };
g.setInterval = () => 0;
g.clearTimeout = g.clearInterval = () => {};
g.requestAnimationFrame = () => 0;
const drain = (cap = 400) => { let n = 0; while (timers.length && n++ < cap) { const f = timers.shift(); try { typeof f === "function" && f(); } catch (e) { fail(e); } } timers = []; };

const parseAttrs = (s) => { const o = {}; s.replace(/([\w:-]+)(?:="([^"]*)")?/g, (_, k, v) => ((o[k] = v ?? ""), "")); return o; };
const evObj = (t) => ({ target: t, currentTarget: t, key: "", code: "", preventDefault() {}, stopPropagation() {}, stopImmediatePropagation() {} });
class El {
  constructor(tag, attrs) {
    this.tag = tag; this.attrs = attrs || {}; this.id = this.attrs.id || ""; this.dataset = {};
    for (const k in this.attrs) if (k.startsWith("data-")) this.dataset[k.slice(5).replace(/-(\w)/g, (_, c) => c.toUpperCase())] = this.attrs[k];
    const cls = new Set((this.attrs.class || "").split(/\s+/).filter(Boolean));
    this.classList = { add: (...c) => c.forEach((x) => cls.add(x)), remove: (...c) => c.forEach((x) => cls.delete(x)), contains: (c) => cls.has(c), toggle: (c, f) => (f === undefined ? (cls.has(c) ? cls.delete(c) : cls.add(c)) : f ? cls.add(c) : cls.delete(c)) };
    this._cls = cls; this.style = {}; this.onclick = null; this._h = {}; this.value = this.attrs.value || ""; this.textContent = ""; this.children = [];
  }
  getContext() { return ANY; }
  addEventListener(t, fn) { (this._h[t] ||= []).push(fn); }
  removeEventListener() {}
  click() { const f = this.onclick || (this._h.click && this._h.click[0]); if (f) f(evObj(this)); }
  get disabled() { return this._cls.has("dis") || this._cls.has("disabled"); }
  querySelector() { return null; } querySelectorAll() { return []; } closest() { return null; } appendChild(c) { return c; } append() {} remove() {}
  insertAdjacentHTML(pos, h) {
    const p = this._parent; if (!p) return;
    const add = parseEls(h); add.forEach((e) => (e._parent = p));
    const i = p._els.indexOf(this); p._els.splice(pos === "beforebegin" ? i : pos === "afterend" ? i + 1 : p._els.length, 0, ...add);
  }
  setAttribute(k, v) { this.attrs[k] = v; } getAttribute(k) { return this.attrs[k] ?? null; } focus() {} blur() {} getBoundingClientRect() { return { top: 0, left: 0, width: 0, height: 0 }; }
  get parentElement() { return null; } get parentNode() { return null; } get nextElementSibling() { return null; } get firstElementChild() { return null; }
}
const matchSimple = (el, sel) => {
  sel = sel.trim().replace(/:not\([^)]*\)/g, "").replace(/:[\w-]+(\([^)]*\))?/g, "");
  const last = sel.split(/\s+|>/).filter(Boolean).pop() || "";
  const re = /^([a-z0-9]+)?((?:[#.][\w-]+|\[[^\]]+\])*)$/i; const m = re.exec(last); if (!m) return false;
  if (m[1] && m[1].toLowerCase() !== el.tag) return false;
  for (const part of m[2].match(/[#.][\w-]+|\[[^\]]+\]/g) || []) {
    if (part[0] === "#") { if (el.id !== part.slice(1)) return false; }
    else if (part[0] === ".") { if (!el._cls.has(part.slice(1))) return false; }
    else { const mm = /^\[([\w:-]+)(?:([~|^$*]?=)"?([^"\]]*)"?)?\]$/.exec(part); if (!mm) return false; const v = el.attrs[mm[1]]; if (v === undefined) return false; if (mm[3] !== undefined && v !== mm[3]) return false; }
  }
  return true;
};
const parseEls = (h) => { const out = []; String(h).replace(/<([a-z0-9]+)\b([^>]*?)\/?>/gi, (_, tag, a) => { out.push(new El(tag.toLowerCase(), parseAttrs(a))); return ""; }); return out; };
class Container extends El {
  constructor(tag, attrs) { super(tag, attrs); this._html = ""; this._els = []; }
  set innerHTML(h) {
    this._html = String(h); this._els = parseEls(h); this._els.forEach((e) => (e._parent = this));
  }
  get innerHTML() { return this._html; }
  querySelectorAll(sel) { return this._els.filter((e) => String(sel).split(",").some((s) => matchSimple(e, s))); }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  insertAdjacentHTML(pos, h) { const add = parseEls(h); add.forEach((e) => (e._parent = this)); this._html = pos === "afterbegin" ? h + this._html : this._html + h; this._els = pos === "afterbegin" ? add.concat(this._els) : this._els.concat(add); }
}
const GAME = fs.readFileSync(path.join(ROOT, "game.html"), "utf8");
const STATIC_IDS = new Set([...GAME.matchAll(/id="([\w-]+)"/g)].map((m) => m[1]).filter((i) => !/^sp[A-Z]/.test(i)));
const gameDefines = (n) => new RegExp("\\b" + n + "\\b").test(GAME); // game.html mentions it: the real game provides it
const byId = new Map();
const idEl = (id) => { if (!byId.has(id)) byId.set(id, id === "ageBtn" ? new El("button", { id }) : new Container("div", { id })); return byId.get(id); };
g.document = new Proxy({
  getElementById: (id) => sList._els.find((e) => e.id === id) || (/^(sp[A-Z]|act[A-Z]|fl[A-Z])/.test(id) && !byId.has(id) ? null : idEl(id)),
  querySelector: () => idEl("q"), querySelectorAll: () => [], createElement: (t) => new Container(t, {}),
  addEventListener() {}, removeEventListener() {}, body: new Container("body", {}), documentElement: new El("html", {}), readyState: "complete", hidden: false, fonts: ANY, cookie: "",
  createDocumentFragment: () => new Container("div", {}),
}, { get: (t, k) => (k in t ? t[k] : ANY) });
g.sList = new Container("div", { id: "sList" });
g.sTitle = new El("h1", {}); g.sSub = new El("div", {}); g.sBack = new El("div", {}); g.screen = new El("div", {});
g.localStorage = (() => { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => (m[k] = String(v)), removeItem: (k) => delete m[k], clear: () => Object.keys(m).forEach((k) => delete m[k]) }; })();
g.sessionStorage = g.localStorage;
g.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
g.fetch = () => Promise.resolve({ ok: false, json: () => Promise.resolve({}), text: () => Promise.resolve("") });
g.Audio = function () { return { play: () => Promise.resolve(), pause() {}, addEventListener() {} }; };
g.Image = function () { return {}; };
g.navigator = { userAgent: "node", language: "en", serviceWorker: undefined, maxTouchPoints: 0 };
g.location = { href: "", reload() {}, search: "", hash: "" };
g.addEventListener = g.removeEventListener = () => {};
g.getComputedStyle = () => ({ getPropertyValue: () => "" });
g.indexedDB = ANY;
g.CustomEvent = g.Event = function () { return {}; };

// ------------------------------------------------------------------ game helpers the mods expect
let rng = Math.random;
const pickR = (a) => a[Math.floor(rng() * a.length)];
Object.assign(g, {
  rint: (a, b) => a + Math.floor(rng() * (b - a + 1)), pickR, pick: pickR, chance: (p) => rng() < p, clamp: (v, a = 0, b = 100) => Math.max(a, Math.min(b, v)),
  localPrice: (n) => n, usd: (n) => "$" + Math.round(n), money: (n) => "$" + Math.round(n), price: (n) => n, renderStats() {}, renderAvatar() {}, play() {}, snd() {}, chaChing() {},
  BACK_ICON: "<", CHEV: ">", DOTS: "...", X_ICON: "x", iosConfirm: (t, m, ok) => ok && ok(), queuePopup: (f) => f(), whenClear: (f) => f(), overlayOpen: () => false, popupOpen: () => false,
  isOldEra: () => false, openMainMenu() {}, openOccupation() {}, openAssets() {}, openActivities() {}, openJobScreen() {}, syncProfile() {}, comingSoon() {}, saveLife() { return Promise.resolve(); },
  inflFx: (x = 1) => x, bankTotal: () => state.money, bizYear: () => state.birthYear + state.age, SURNAME: "Test", mods: {}, LISTS: {}, OCC: [], JOB_DATA: { fulltime: [] },
});
let cardsOpened = 0, depth = 0;
const act = (cb, ...args) => { if (depth > 60) return; depth++; try { cb && cb(...args); } catch (e) { fail(e); } finally { depth--; } };
g.say = (s) => { life.log.push(String(s).slice(0, 80)); if (life.log.length > 50) life.log.shift(); };
g.notice = (t, m, cb) => { cardsOpened++; if (cb && rng() < 0.7) act(cb); };
g.jCard = (o) => {
  cardsOpened++;
  const ch = (o && o.choices) || [];
  if (!ch.length) return;
  const real = ch.filter((c) => c[2] !== "gray");
  const c = (real.length && rng() < 0.92 ? pickR(real) : pickR(ch));
  act(c[1]);
};
g.fx = (o) => { for (const k in o || {}) if (state.stats && k in state.stats) state.stats[k] = Math.max(0, Math.min(100, state.stats[k] + o[k])); };
g.hit = () => 5;
g.state = {};

// ------------------------------------------------------------------ error bookkeeping
let life = { log: [] }, cur = "";
const errs = new Map();
function fail(e) {
  const rm = /^(\w+) is not defined$/.exec((e && e.message) || "");
  if (rm && !(rm[1] in g)) { g[rm[1]] = ANY; if (gameDefines(rm[1])) { stubbed.add(rm[1]); return; } }
 const m = ((e && e.message) || String(e)).slice(0, 140); const k = `${m}`; if (!errs.has(cur)) errs.set(cur, new Map()); const mm = errs.get(cur); const x = mm.get(k) || { n: 0, stack: "", lives: new Set() }; x.n++; x.lives.add(life.id); if (!x.stack) x.stack = String(e && e.stack || "").split("\n").slice(1, 3).join(" | ").replace(new RegExp(ROOT.replace(/\\/g, "\\\\"), "g"), ""); mm.set(k, x); }

// ------------------------------------------------------------------ loading scripts (auto-stub missing globals)
function loadScript(file) {
  const src = fs.readFileSync(path.join(ROOT, file), "utf8");
  for (let tries = 0; tries < 120; tries++) {
    const before = new Set(Object.getOwnPropertyNames(g));
    try { new Function(src + "\n//# sourceURL=" + file).call(g); return true; }
    catch (e) {
      const m = /(\w+) is not defined/.exec(e.message || "");
      for (const k of Object.getOwnPropertyNames(g)) if (!before.has(k)) { try { delete g[k]; } catch {} }
      if (m && !(m[1] in g)) { g[m[1]] = ANY; stubbed.add(m[1]); continue; }
      fail(new Error("LOAD " + file + ": " + e.message)); return false;
    }
  }
  return false;
}

// ------------------------------------------------------------------ careers
const PACKS = ["actor", "astronaut", "business", "dealer", "fighter", "mafia", "model", "producer", "musician", "politician", "athlete", "hustler"];
const CAREERS = {
  actor: { files: ["acting.js"], pack: "actor" }, cartel: { files: ["cartel.js"], pack: "cartel" }, fighter: { files: ["fighter.js"], pack: "fighter" },
  mafia: { files: ["mafia.js"], pack: "mafia" }, musician: { files: ["musician.js"], pack: "musician" }, politician: { files: ["politician.js"], pack: "politician" },
  futbol: { files: ["futbol-data.js", "custom-teams.js", "futbol-events.js", "futbol-events-life.js", "futbol.js"], pack: "athlete" },
  nba: { files: ["nba-data.js", "nba.js"], pack: "athlete" }, gang: { files: ["gang.js"], pack: "gang", rowId: "spGang" }, chess: { files: ["chess-engine.js", "chess-puzzles.js", "chess-events.js", "chess.js"], pack: "chess", rowId: "spChess" },
  drift: { files: ["drift-track.js", "drift.js"], pack: "drift", rowId: "spDrift" }, director: { files: ["director-data.js", "director.js"], pack: "director" }, zoo: { files: ["zoo.js"], pack: "zoo", rowId: "spZoo" },
  business: { files: ["bizempire.js"], pack: "business" }, racer: { files: ["special-life.js"], pack: "racer", rowId: "spRacer" }, judge: { files: ["special-life.js"], pack: "judge", rowId: "spJudge" }, artist: { files: ["special-life.js"], pack: "artist", rowId: "spArtist" },
};
const baseSpecial = () => {
  g.openSpecialCareers = function () {
    sTitle.textContent = "SPECIAL CAREERS";
    sList.innerHTML = PACKS.map((p) => `<div class="row sp-pack dis" data-pack="${p}"><b>${p}</b></div>`).join("");
    sList.querySelectorAll("[data-pack]").forEach((e) => (e.onclick = () => {}));
  };
};
const newState = (seed) => {
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, {
    age: 0, birthYear: 1990 + (seed % 12), money: 20000, era: "modern", dead: false, prison: false, country: "us", gender: "m", cars: [], bankAccts: [],
    stats: { Happiness: 70, Health: 80, Smarts: 55, Looks: 55 }, school: null, job: null, partJob: null, name: "Test Person", first: "Test", last: "Person",
    relationships: [], parents: [], kids: [], properties: [], achievements: {}, log: [], looks: {}, look: {}, licenses: {}, crimes: 0, criminalRecord: [], flags: {},
  });
};
const nanScan = (o, p, out, d = 0, seen = new Set()) => {
  if (d > 6 || !o || typeof o !== "object" || seen.has(o)) return; seen.add(o);
  for (const k of Object.keys(o).slice(0, 400)) { const v = o[k]; if (typeof v === "number" && !Number.isFinite(v)) out.push(p + "." + k); else if (v && typeof v === "object") nanScan(v, p + "." + k, out, d + 1, seen); }
};

function runCareer(id) {
  const C = CAREERS[id]; cur = id;
  for (const k of ["FL_CAREERS", "FL_SPECIAL_LIFE"]) delete g[k];
  baseSpecial(); byId.clear(); newState(1);
  const ok = C.files.map(loadScript).every(Boolean);
  drain();
  const res = { id, loaded: ok, lives: 0, entered: 0, completed: 0, withErr: 0, withNaN: 0, cards: 0 };
  if (!ok) return res;
  const snapshotErrs = () => { const m = errs.get(cur); return m ? [...m.values()].reduce((s, x) => s + x.n, 0) : 0; };
  for (let i = 0; i < LIVES; i++) {
    rng = mulberry(1000 + i); Math.random = rng; life = { id: i, log: [] }; newState(i + 3); watchMoney();
    const e0 = snapshotErrs(); cardsOpened = 0; res.lives++;
    // enter the career through Special Careers
    try { g.openSpecialCareers(); } catch (e) { fail(e); }
    const row = (C.rowId && sList._els.find((e) => e.id === C.rowId)) || sList.querySelectorAll(`[data-pack="${C.pack}"]`)[0] || sList.querySelectorAll("[data-pack]").find((e) => e.dataset.pack === C.pack);
    state.age = 18;
    if (row) { act(() => row.click()); drain(); res.entered++; }
    else fail(new Error(`no row data-pack="${C.pack}" in Special Careers`));
    for (let a = 18; a < 18 + YEARS; a++) {
      state.age = a; state.money += 30000;
      const ab = idEl("ageBtn"); (ab._h.click || []).forEach((f) => act(f, evObj(ab))); drain();
      // a few random clicks on whatever screen is open
      for (let k = 0; k < 6; k++) {
        const els = sList.querySelectorAll("[data-pack],[data-a],[data-go],[data-d],[data-n],[data-i],[data-c],[data-f],[data-m],[data-k],[data-t],[data-s],[data-id],[data-x],[data-act],[data-co],[data-sec],[data-tab],[data-row],[data-o],[data-p],[data-v],[data-r],[data-j]").filter((e) => !e.disabled);
        const all = els.length ? els : sList.querySelectorAll(".row").filter((e) => !e.disabled);
        if (all.length) act(() => pickR(all).click()); drain(50);
        if (rng() < 0.2) { try { sBack.onclick && act(sBack.onclick); } catch (e) { fail(e); } }
      }
      const bad = []; nanScan(state, "state", bad); if (bad.length) { res.withNaN++; fail(new Error("NaN/Infinity in " + bad.slice(0, 3).join(", "))); break; }
    }
    res.completed++; res.cards += cardsOpened;
    if (snapshotErrs() > e0) res.withErr++;
  }
  return res;
}

const watchMoney = () => {
  let v = state.money;
  Object.defineProperty(state, "money", { configurable: true, enumerable: true, get: () => v, set: (x) => { if (!Number.isFinite(x)) { fail(new Error("state.money was set to " + JSON.stringify(x) + " (" + typeof x + ")")); x = 0; } v = x; } });
};
const todo = Object.keys(CAREERS).filter((k) => !ONLY.length || ONLY.includes(k));
const toJSON = (r) => JSON.stringify({ r, stubbed: [...stubbed], errs: [...(errs.get(r.id) || new Map()).entries()].map(([k, x]) => [k, x.n, x.lives.size, x.stack]) });
if (process.argv.includes("--child")) {
  const id = todo[0]; let r;
  try { r = runCareer(id); } catch (e) { fail(e); r = { id, loaded: false, lives: 0 }; }
  console.log = realLog; console.log("@@" + toJSON(r)); process.exit(0);
}
// parent: one fresh process per career so the mods cannot interfere with each other
const { spawnSync } = require("child_process");
const results = [], stubAll = new Set(), errAll = {};
for (const id of todo) {
  const out = spawnSync(process.execPath, [__filename, String(LIVES), String(YEARS), id, "--child"], { encoding: "utf8", timeout: 600000, maxBuffer: 1 << 26 });
  const line = (out.stdout || "").split("\n").find((l) => l.startsWith("@@"));
  if (!line) { results.push({ id, loaded: false, lives: 0 }); errAll[id] = [["child crashed: " + String(out.stderr).slice(0, 150), 1, 1, ""]]; continue; }
  const d = JSON.parse(line.slice(2)); results.push(d.r); d.stubbed.forEach((x) => stubAll.add(x)); errAll[id] = d.errs;
}
console.log = realLog;
const pct = (n, d) => (d ? Math.round((100 * n) / d) : 0) + "%";
console.log(`Careers monkey test: ${LIVES} lives x ${YEARS} years each (random clicks + age ups)\n`);
console.log("career        loaded  entered  clean-lives  with-errors  distinct-errors");
for (const r of results) console.log(`${r.id.padEnd(13)} ${(r.loaded ? "yes" : "NO").padEnd(7)} ${pct(r.entered, r.lives).padStart(6)}  ${pct(r.lives - r.withErr, r.lives).padStart(10)}  ${pct(r.withErr, r.lives).padStart(10)}  ${String((errAll[r.id] || []).length).padStart(10)}`);
console.log("\nstubbed globals (provided by game.html in the real game, invented by the harness): " + [...stubAll].sort().join(", "));
for (const r of results) {
  const m = errAll[r.id] || []; if (!m.length) continue;
  console.log(`\n== ${r.id}`);
  m.sort((a, b) => b[1] - a[1]).slice(0, VERBOSE ? 20 : 6).forEach(([k, n, l, st]) => console.log(`  ${String(n).padStart(5)}x in ${l} lives  ${k}\n        ${st.slice(0, 170)}`));
}
