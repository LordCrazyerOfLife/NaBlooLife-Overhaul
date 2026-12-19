// node dev/lottery_anim_test.js : lottery draw animation + sounds + the panel comes back after win/lose (fake DOM/timers)
const fs = require("fs"), vm = require("vm"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "../../scripts/core/18-timber-metals-and-activities.js"), "utf8");
const start = src.indexOf("const LOTTO_TEN = 0.01,");
const end = src.indexOf("function openAdoption()");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } else console.log("OK", m); };
if (start < 0 || end < 0) { console.log("FAIL snippet not found"); process.exit(1); }
const snippet = src.slice(start, end);

function makeSandbox(chanceResult) {
  let now = 0, tid = 1;
  const timers = [];
  const schedule = (fn, ms, period) => { const t = { id: tid++, fn, at: now + ms, period: period || 0 }; timers.push(t); return t.id; };
  const clear = (id) => { const i = timers.findIndex((t) => t.id === id); if (i >= 0) timers.splice(i, 1); };
  const advance = (ms) => {
    const until = now + ms;
    for (;;) {
      timers.sort((a, b) => a.at - b.at);
      const t = timers[0];
      if (!t || t.at > until) break;
      now = t.at;
      if (t.period) t.at += t.period; else timers.shift();
      t.fn();
    }
    now = until;
  };
  const makeClassList = () => { const s = new Set(); return { add: (...c) => c.forEach((x) => s.add(x)), remove: (...c) => c.forEach((x) => s.delete(x)), contains: (c) => s.has(c) }; };
  const sounds = [], notices = [], says = [];
  const msg = { textContent: "Drawing...", className: "lot-msg" };
  const holder = { children: [], appendChild(c) { this.children.push(c); } };
  const ltX = { onclick: null };
  let html = "";
  let buttons = [], balls = [];
  const ev = {
    style: { overflow: "" },
    classList: makeClassList(),
    get innerHTML() { return html; },
    set innerHTML(v) {
      html = v;
      buttons = [...v.matchAll(/data-n="(\d+)"/g)].map((m) => ({ dataset: { n: m[1] }, onclick: null }));
      balls = (v.match(/class="lot-ball"/g) || []).map(() => ({ textContent: "?", className: "lot-ball", style: {}, classList: makeClassList() }));
    },
    querySelectorAll(sel) { return sel === "[data-n]" ? buttons : sel === ".lot-ball" ? balls : []; },
    querySelector(sel) { return sel === ".lot-draw" ? holder : null; },
  };
  const evWrap = { classList: makeClassList() };
  const screen = { classList: makeClassList() };
  const document = {
    head: { appendChild: () => {} },
    createElement: () => ({ style: { setProperty: () => {} }, className: "", textContent: "" }),
    getElementById: (id) => (id === "ltX" ? ltX : id === "lotMsg" ? msg : id === "lotCss" ? null : null),
  };
  let seed = 7;
  const rint = (a, b) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return a + (seed % (b - a + 1)); };
  const ctx = {
    console, setTimeout: (fn, ms) => schedule(fn, ms), clearTimeout: clear, setInterval: (fn, ms) => schedule(fn, ms, ms), clearInterval: clear,
    state: { age: 30, money: 100, dead: false }, localPrice: (n) => n, rint, usd: (n) => "$" + n,
    chance: () => chanceResult, hardInc: (n) => n, notice: (t, m, cb) => notices.push({ t, m, cb }), say: (s) => says.push(s), play: () => {},
    renderStats: () => {}, brokeRows: () => "", ID_X: "", Audio: function (s) { sounds.push(s); return { play: () => Promise.resolve() }; },
    document, ev, evWrap, screen,
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext("(function(){" + snippet + "\n;this.__openLottery = openLottery;})()", ctx);
  return { ctx, open: ctx.__openLottery, ev, evWrap, screen, sounds, notices, says, advance, msg, holder, getHtml: () => html, getBalls: () => balls, getButtons: () => buttons };
}

// ---- LOSE
let s = makeSandbox(false);
s.open();
ok(s.evWrap.classList.contains("open") && /Buy 1 ticket/.test(s.getHtml()), "lottery panel opens with buy buttons");
s.getButtons()[0].onclick(); // buy 1 ticket
ok(s.ctx.state.money === 95 && s.ctx.state.lottoBought === 1, "ticket cost charged");
ok(/lot-ball/.test(s.getHtml()) && /Drawing/.test(s.getHtml()), "draw animation panel replaces the buttons");
ok(s.sounds.includes("sounds/a16_sndCasinoDraw.wav"), "draw sound starts when playing");
s.advance(1800);
ok(s.getBalls().every((b) => b.classList.contains("lose")) && !s.getBalls().every((b) => b.textContent === "7"), "losing balls animate gray and are not three sevens");
ok(s.sounds.includes("sounds/a16_sndCasinoLose1.wav"), "losing sound plays");
ok(/No jackpot this time/.test(s.msg.textContent), "losing message shown in the panel");
ok(s.notices.length === 0, "result notice waits for the reveal");
s.advance(1000);
ok(s.notices.length === 1 && s.notices[0].t === "Jackpot...not!" && typeof s.notices[0].cb === "function", "loss notice has a continue callback");
ok(!s.evWrap.classList.contains("open"), "panel closes before the notice");
s.notices[0].cb();
ok(s.evWrap.classList.contains("open") && /Buy 1 ticket/.test(s.getHtml()) && /Tickets this year:<\/b> 1 \/ 1000/.test(s.getHtml()), "lottery panel comes back after losing (can buy again)");
ok(s.ctx.state.money === 95, "no jackpot paid on loss");

// ---- WIN
s = makeSandbox(true);
s.open();
const pot = s.ctx.state.lotto.pot;
s.getButtons()[0].onclick();
ok(s.ctx.state.money === 95 + pot && s.ctx.state.lotto === null && s.ctx.state.lottoWins === 1, "jackpot paid on win and pot resets");
s.advance(1800);
ok(s.getBalls().every((b) => b.classList.contains("win") && b.textContent === "7"), "winning balls show 777 with win animation");
ok(s.sounds.includes("sounds/a16_sndCasinoWin1.wav"), "first win sound plays");
ok(s.holder.children.length === 10 && s.holder.children.every((c) => c.className === "lot-coin"), "coin rain animation added on win");
ok(/JACKPOT!/.test(s.msg.textContent), "win message shown in the panel");
s.advance(1300);
ok(s.sounds.includes("sounds/a16_sndCasinoWin2.wav"), "second win sound plays");
ok(s.notices.length === 1 && s.notices[0].t === "Oh my god" && typeof s.notices[0].cb === "function", "win notice has a continue callback");
const moneyAfterWin = s.ctx.state.money;
s.notices[0].cb();
ok(s.evWrap.classList.contains("open") && /Buy 1 ticket/.test(s.getHtml()) && s.ctx.state.lotto && s.ctx.state.lotto.pot !== pot, "panel comes back with a new jackpot after winning");
ok(s.ctx.state.money === moneyAfterWin, "reopening the panel does not pay the jackpot again");

console.log(fails ? `FALLAS: ${fails}` : "TODO OK");
process.exit(fails ? 1 : 0);
