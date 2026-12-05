// node dev/mod_menu_plus_test.js : loads mod-menu.js + mod-menu-plus.js into a tiny fake DOM, opens every tab and presses EVERY button
const fs = require("fs"), vm = require("vm"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, "../../mod/verified-mods", f), "utf8");
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } };
const warns = [], queue = [];
const flush = (max = 2000) => { let n = 0; while (queue.length && n++ < max) { const f = queue.shift(); try { f(); } catch (e) { warns.push("timeout:" + e.message); } } };
class Node_ {
  constructor(tag) { this.tag = tag; this.children = []; this.handlers = {}; this.style = {}; this.className = ""; this._text = ""; this.dataset = {}; this.value = ""; this.isConnected = true; this.parent = null;
    this.classList = { add: (c) => (this.className += " " + c), remove: (c) => (this.className = this.className.split(" ").filter((x) => x !== c).join(" ")), contains: (c) => this.className.split(" ").includes(c), toggle: (c, on) => { const has = this.classList.contains(c); const want = on === undefined ? !has : on; if (want && !has) this.classList.add(c); if (!want && has) this.classList.remove(c); } }; }
  set textContent(t) { this._text = String(t); this.children = []; } get textContent() { return this._text + this.children.map((c) => c.textContent).join(""); }
  appendChild(c) { c.parent = this; this.children.push(c); return c; } append(...cs) { cs.forEach((c) => this.appendChild(c)); }
  replaceChildren(...cs) { this.children = []; cs.forEach((c) => this.appendChild(c)); }
  insertBefore(c) { return this.appendChild(c); } remove() {}
  addEventListener(t, f) { (this.handlers[t] ||= []).push(f); } setAttribute() {} setPointerCapture() {}
  getBoundingClientRect() { return { left: 0, top: 0 }; }
  all(pred, out = []) { for (const c of this.children) { pred(c) && out.push(c); c.all(pred, out); } return out; }
  click() { for (const f of this.handlers.click || []) f({ target: this }); }
  fire(t, ev = {}) { for (const f of this.handlers[t] || []) f(ev); }
}
const byId = {}; const phone = new Node_("div"); phone.className = "phone";
const doc = { createElement: (t) => new Node_(t), head: new Node_("head"), body: new Node_("body"), querySelector: (s) => (s === ".phone" ? phone : null),
  getElementById: (id) => byId[id] || null, addEventListener() {}, readyState: "complete", baseURI: "http://x/" };
const origBodyAppend = doc.body.append.bind(doc.body);
doc.body.append = (...cs) => { cs.forEach((c) => { if (c.id) byId[c.id] = c; }); origBodyAppend(...cs); };
byId.ageBtn = new Node_("button"); let ages = 0; byId.ageBtn.addEventListener("click", () => ages++);
byId.evWrap = new Node_("div");
const ctx = { console: { log() {}, warn: (...a) => warns.push(a.join(" ")), error: (...a) => warns.push(a.join(" ")) }, Math, JSON, Date, Array, Object, Number, String, Set, Map, Promise, Blob,
  setTimeout: (f) => { queue.push(f); return 0; }, setInterval: (f) => ((ctx.__ticker = f), 1), clearInterval() { ctx.__ticker = null; },
  document: doc, location: { reload() { ctx.__reloads = (ctx.__reloads || 0) + 1; } }, confirm: () => true, URL: { createObjectURL: () => "blob:x", revokeObjectURL() {} }, navigator: { clipboard: { writeText: () => Promise.resolve() } },
  innerWidth: 1000, innerHeight: 800, localStorage: { getItem: () => null, setItem() {} } };
ctx.window = ctx;
ctx.state = { age: 30, money: 5000, cash: 200, stats: { Happiness: 50, Health: 60, Smarts: 55, Looks: 40 }, record: 2, felony: null, ills: [{ name: "Flu" }], conds: [], debt: 1200, loans: [{ amt: 10 }],
  job: { t: "Accountant", emp: "Acme", pay: 60000, perf: 50, yrs: 2, rank: 0, coworkers: [{ first: "Sam", rel: 40 }], group: "x" }, attrs: { Fertility: 50 },
  spouse: { first: "Pat", last: "Lee", rel: 60, bc: true }, lovers: [{ first: "Ana", rel: 30 }], exes: [{ first: "Old", rel: 10 }], friends: [{ first: "Bo", rel: 70 }], family: [{ first: "Mom", rel: 90 }],
  school: { grades: 40, trouble: 3 }, prison: null, serial: { on: true, notice: 50, evidence: 30, fame: 10, kills: 2 } };
ctx.renderStats = () => {}; ctx.openJob = () => {}; ctx.hireJob = () => {}; ctx.say = () => {}; ctx.play = () => {};
let died = 0; ctx.die = () => { died++; ctx.state.dead = true; }; let arrests = 0; ctx.arrest = () => arrests++; let fired = 0; ctx.fireFromJob = () => fired++;
let promoted = 0; ctx.nextRank = () => ({ t: "Senior Accountant" }); ctx.promote = () => promoted++; ctx.blSaveLife = () => {};
const EVENTSLOG = []; ctx.openEvent = (e) => EVENTSLOG.push(e.t); ctx.evSeen = () => ctx.__seen || (ctx.__seen = { a: 1, b: 1 });
ctx.workEvent = (e) => ({ t: e.t }); ctx.careerEvents = () => [{ t: "Perf Review" }, { t: "Stolen Lunch" }];
ctx.EVENTS = [{ t: "Pregnancy", min: 18, max: 50 }, { t: "Kid Thing", min: 3, max: 10 }]; ctx.DANGER_EVENTS = [{ t: "Mugging" }]; ctx.dangerEvent = (e) => ({ t: e.t });
ctx.mods = { hardMoney: false, extFamily: true }; ctx.MOD_LOADER = { loaded: () => ["a", "b"] };
ctx.FL_DEXTER = { _state: () => ({ code: { discipline: 70 }, urge: 30, hunted: 0, suspects: [{ confirmed: false }] }) };
ctx.FL_DEXTER_PLUS = { EV: [{ id: "avenger", run() { EVENTSLOG.push("plus:avenger"); } }], _state: () => ({ trust: 60, avengers: 0 }) };
vm.createContext(ctx);
vm.runInContext(rd("mod-menu-plus.js"), ctx);   // loads BEFORE mod-menu (like deps): it must wait for addTab
vm.runInContext(rd("mod-menu.js"), ctx);
flush();
const MM = ctx.MOD_MENU;
ok(MM && typeof MM.addTab === "function" && ctx.MOD_MENU_PLUS, "both loaded and linked");
MM.open();
const panel = byId.modMenu, tabsBar = panel.children[1], body = panel.children[2];
const tabNames = tabsBar.children.map((t) => t.textContent);
for (const n of ["Quick", "Career", "Odds", "Hiring", "Data", "Cheats", "Money", "Life", "Job", "Events", "People", "Crime", "Game"]) ok(tabNames.includes(n), "tab missing " + n);
let pressed = 0;
for (const name of tabNames) {
  tabsBar.children.find((t) => t.textContent === name).click();
  ok(body.children.length > 0, `tab ${name} rendered nothing`);
  const seen = new Set();
  for (let round = 0; round < 3; round++) {
    const btns = body.all((n) => n.className.includes("mm-btn") && !seen.has(n));
    for (const b of btns) { seen.add(b); try { b.click(); flush(); pressed++; } catch (e) { ok(false, `${name}: button "${b.textContent.slice(0, 40)}" threw ${e.message}`); } }
    if (!btns.length) break;
  }
}
// events search
tabsBar.children.find((t) => t.textContent === "Events").click();
const search = body.all((n) => n.className.includes("mm-search"))[0]; search.value = "pregn"; search.fire("input");
const hit = body.all((n) => n.className.includes("mm-btn") && /Pregnancy/.test(n.textContent)); ok(hit.length === 1, "events search finds Pregnancy");
hit[0].click(); flush(); ok(EVENTSLOG.includes("Pregnancy"), "event opens from the menu");
// switches
const P = ctx.MOD_MENU_PLUS;
for (const k of Object.keys(P.T)) delete P.T[k]; ctx.state.dead = false; // the button sweep above switched things on
tabsBar.children.find((t) => t.textContent === "Cheats").click();
const sw = (label) => body.all((n) => n.className.includes("mm-btn") && n.textContent.includes(label))[0];
sw("Can't die").click(); ok(P.T.nodie === true, "nodie on"); ctx.state.dead = false; ctx.die("x"); ok(died === 0 && ctx.state.dead === false && ctx.state.stats.Health >= 35, "can't die blocks die()");
sw("Never get arrested").click(); ctx.arrest("x"); ok(arrests === 0, "no arrests blocks arrest()");
sw("Never get fired").click(); ctx.fireFromJob(); ok(fired === 0, "never fired blocks fireFromJob()");
sw("Lock all main stats").click(); ctx.state.stats.Health = 5; ctx.__ticker && ctx.__ticker(); ok(ctx.state.stats.Health === 100, "stats lock restores 100");
sw("Money floor").click(); ctx.state.money = 3; ctx.__ticker && ctx.__ticker(); ok(ctx.state.money >= 1e6, "money floor");
sw("Promote me every Age Up").click(); byId.ageBtn.fire("click"); ok(promoted >= 1, "auto promotion after age up");
const before = ages; sw("Can't die").click(); ok(P.T.nodie === false, "switch turns off"); ctx.state.dead = false; ctx.die("x"); ok(died === 1, "die works again when off");
const fab = byId.modMenuFab; ok(String(fab.style.outline).includes("solid"), "fab ring on while switches are on");
// money / life tools did real work
tabsBar.children.find((t) => t.textContent === "Money").click();
ctx.state.debt = 1200; body.all((n) => n.className.includes("mm-btn") && n.textContent.startsWith("Zero every debt"))[0].click(); ok(ctx.state.debt === 0 && Array.isArray(ctx.state.loans) && ctx.state.loans.length === 0, "zero debts");
// undo restores
ctx.state.money = 777; const m0 = ctx.state.money; const dbl = body.all((n) => n.className.includes("mm-btn") && n.textContent.startsWith("Double")); dbl[0].click(); ok(ctx.state.money === m0 * 2, "double money: " + m0 + " -> " + ctx.state.money + " children=" + body.children.length); byId.modMenu.children[0].children[1].click(); ok(ctx.state.money === m0, "undo restores money");
ok(pressed > 100, "pressed " + pressed + " buttons (expected 100+)");
ok(!warns.some((w) => /mod-menu/.test(w)), "warnings: " + warns.filter((w) => /mod-menu/.test(w)).slice(0, 3).join(" | "));
console.log(`tabs ${tabNames.length}, buttons pressed ${pressed}`);
console.log(fails ? "FALLAS: " + fails : "TODO OK");
process.exit(fails ? 1 : 0);
