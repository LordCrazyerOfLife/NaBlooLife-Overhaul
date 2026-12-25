// Smoke test de Wall Street + Conglomerate. Solo Node: node unsorted/dev/ws_smoke.js | grep -i "FAIL\|OK\|FALLAS"
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.resolve(__dirname, "../..");
const P = (f) => path.join(ROOT, "mod/content-packs", f);
let fails = 0;
const bad = (m) => (fails++, console.log("FAIL " + m));
for (const f of ["wall-street.js", "ws-corporate.js", "ws-investor.js"]) for (const line of fs.readFileSync(P(f), "utf8").split(String.fromCharCode(10))) if (line.includes("E(")) for (const m of line.matchAll(/"([0-9a-f]{4,5}(?:-[0-9a-f]{3,5})*)"/g)) if (!fs.existsSync(path.join(ROOT, "unsorted/emoji", m[1] + ".png"))) bad("emoji " + m[1] + " (" + f + ")");
let HTML = "", cards = [];
const els = {}, ageHandlers = [];
const mkEl = (id) => ({ id, value: "Test", onclick: null, style: {}, classList: { contains: (c) => c === "dis" && new RegExp(`class="row dis" id="${id}"`).test(HTML), add() {}, remove() {} }, focus() {}, addEventListener(t, fn) { if (id === "ageBtn") ageHandlers.push(fn); }, insertAdjacentHTML() {}, querySelector: () => null });
global.window = global;
global.document = { readyState: "complete", getElementById: (id) => (id === "ageBtn" ? (els.ageBtn ||= mkEl("ageBtn")) : HTML.includes(`id="${id}"`) ? (els[id + "|" + HTML.length] ||= mkEl(id)) : null), createElement: () => ({}), head: { append() {} }, body: { appendChild() {} }, querySelector: () => null, addEventListener() {} };
const mk = () => ({ classList: { add() {}, remove() {} }, style: {}, set innerHTML(v) { HTML = v; Object.keys(els).forEach((k) => k !== "ageBtn" && delete els[k]); }, get innerHTML() { return HTML; }, querySelector: () => null, insertAdjacentHTML() {}, scrollTop: 0 });
global.sList = mk(); global.ev = mk(); global.evWrap = { classList: { add() {}, remove() {} } };
global.screen = { classList: { add() {}, remove() {} } }; global.sTitle = {}; global.sSub = { style: {} }; global.sBack = {};
global.state = { age: 30, money: 5e8, stats: { Looks: 60, Happiness: 60, Health: 60 }, city: "X", dead: false };
global.syncProfile = () => {}; global.renderStats = () => {}; global.play = () => {}; global.say = () => {}; global.notice = () => {}; global.queuePopup = (f) => f();
global.openOccupation = () => {}; global.CHEV = ""; global.DOTS = ""; global.BACK_ICON = ""; global.usd = (n) => "$" + Math.round(n); global.localPrice = (n) => n;
let origOSC = () => {}; global.openSpecialCareers = origOSC;
global.jCard = (o) => cards.push(o);
global.setTimeout = (fn, ms) => { if (ms === 0 || ms === 60 || ms === 80) return setImmediate(fn); return 0; };
for (const f of ["ws-news", "ws-assets", "wall-street", "ws-corporate", "ws-investor"]) vm.runInThisContext(fs.readFileSync(P(f + ".js"), "utf8"), { filename: f });
function lcg(seed) { let s = seed; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const tick = () => new Promise((r) => setImmediate(r));
(async () => {
  await tick(); await tick();
  const X = global.FL_WS;
  if (!X || !global.FL_WS_CORP || !global.FL_WS_INVESTOR) return bad("no cargó " + [!!X, !!global.FL_WS_CORP, !!global.FL_WS_INVESTOR]);
  const drain = (n = 40) => { while (cards.length && n--) { const c = cards.pop(); cards = []; const ch = c.choices || []; if (ch.length) ch[0][1](); } };
  const clickId = (id) => { const el = global.document.getElementById(id); if (!el || !el.onclick) return false; el.onclick(); return true; };
  const yearPass = async () => { state.age++; ageHandlers.forEach((h) => h()); await tick(); cards = []; };
  function click1(rng) {
    const ids = [...HTML.matchAll(/class="row( [^"]*)?" id="([^"]+)"/g)].filter((m) => !(m[1] || "").includes("dis")).map((m) => m[2]);
    if (cards.length && (rng() < 0.65 || !ids.length)) { const c = cards.pop(); cards = []; const ch = c.choices || []; if (ch.length) ch[Math.floor(rng() * ch.length)][1](); }
    else if (ids.length) { const id = ids[Math.floor(rng() * ids.length)]; const el = global.document.getElementById(id); el && el.onclick && el.onclick(); }
  }
  // ---- fuzz
  for (let seed = 1; seed <= 6; seed++) {
    state.ws = null; state.age = 30; state.money = 5e8; HTML = ""; cards = [];
    const rng = lcg(seed * 7919); const real = Math.random; Math.random = rng;
    try {
      X.openWS();
      for (let step = 0; step < 1200; step++) {
        if (step % 50 === 49) { await yearPass(); X.openWS(); }
        try { click1(rng); } catch (e) { throw new Error(`seed ${seed} step ${step}: ${e.stack.split("\n").slice(0, 3).join(" | ")}`); }
      }
      const w = state.ws;
      if (!w) bad("sin estado ws");
      else {
        for (const [tk, p] of Object.entries(w.px)) if (!(p > 0) || !isFinite(p)) { bad(`precio inválido ${tk} ${p}`); break; }
        if (!isFinite(w.margin) || !isFinite(w.loan) || w.margin < -1e-6 || w.loan < -1e-6) bad(`deuda inválida ${w.margin} ${w.loan}`);
        if (!isFinite(state.money)) bad("dinero NaN");
        if (JSON.stringify(w).length > 400000) bad("estado ws enorme " + JSON.stringify(w).length);
      }
    } catch (e) { bad(e.message); }
    Math.random = real;
  }
  // ---- guiado: comprar, short, margin, préstamo, stop, 4 años de mercado
  Math.random = lcg(99);
  state.ws = null; state.age = 30; state.money = 5e8; HTML = ""; cards = [];
  X.openWS();
  const w = X.W();
  const tk = X.allTk()[0];
  let r = X.buy(tk, 1e6, false); if (r.err) bad("buy " + r.err);
  r = X.buy(tk, 5e6, true); if (r.err) bad("margin buy " + r.err);
  const tk2 = X.allTk()[5];
  r = X.sell(tk, 0.1); if (!r) bad("sell");
  const loanR = w.loan; state.money = 5e8;
  for (let i = 0; i < 12; i++) { X.stepQuarter(true); }
  if (!isFinite(w.q) || w.q !== 12) bad("trimestres " + w.q);
  console.log(`mercado: ${X.allTk().length} empresas, régimen ${w.regime}, infl ${w.infl.toFixed(1)}, tasa ${w.rate.toFixed(1)}, tick ${tk} ${X.px2(w.px[tk])}`);
  // ---- conglomerado: tomar control de una empresa chica y operar
  const small = X.allTk().filter((t) => !X.co(t).reit).sort((a, b) => X.mcap(a) - X.mcap(b))[0];
  state.money = 5e12; const br = X.buy(small, X.mcap(small) * 0.6, false); if (br.err) bad('buy control ' + br.err);
  const C = global.FL_WS_CORP;
  if (C.stake(small) < 0.5) bad("no llegó al 50% en " + small + " " + C.stake(small));
  for (const [id, fn] of [["cwStat", null]]) {}
  global.FL_WS_CORP.open(X.main); drain();
  for (const id of ["cwHold", "cwBoard", "cwAct", "cwTake", "cwExe", "cwPriv", "cwDebt"]) { if (!HTML.includes(`id="${id}"`)) { global.FL_WS_CORP.open(X.main); } clickId(id); for (let k = 0; k < 6; k++) { drain(); if (/id="wl0"/.test(HTML)) clickId("wl0"); } global.FL_WS_CORP.open(X.main); }
  // holding + privatizar
  global.FL_WS_CORP.open(X.main); clickId("cwHold"); drain(); global.FL_WS_CORP.open(X.main); clickId("cwHold");
  const h = C.state().holding; if (!h) bad("holding no se creó");
  state.money = 5e12; X.buy(small, X.mcap(small) * 0.4, false);
  global.FL_WS_CORP.open(X.main); clickId("cwPriv"); if (/id="wl0"/.test(HTML)) { clickId("wl0"); drain(); }
  for (let y = 0; y < 5; y++) await yearPass();
  console.log(`holding: ${h ? h.subs.length : 0} subs, caja ${Math.round((h && h.cash) || 0)}, valor ${Math.round(C.holdingValue())}`);
  if (!isFinite(C.wealth())) bad("patrimonio NaN");
  // ---- investor hub: estrategia, ratings, influencia, insiders, fondo, escándalos, legado
  const H = global.FL_WS_INVESTOR;
  state.money = 2e8; X.openWS(); clickId("wsInv"); if (!/id="wiStrat"/.test(HTML)) bad("hub no abrió");
  if (!/id="wiRatings"/.test(HTML) || !/id="wiFund"/.test(HTML) || !/id="wiLegacy"/.test(HTML)) bad("hub sin filas");
  clickId("wiStrat"); if (!/id="wps0"/.test(HTML)) bad("estrategia no abrió"); clickId("wps3"); drain();
  if (H.strategy() !== "aggressive") bad("estrategia no cambió");
  const rr = H.ratingOf(tk); if (!["Buy", "Hold", "Sell"].includes(rr.label) || !(rr.score >= 0 && rr.score <= 100)) bad("rating inválido");
  X.company(tk, X.main); if (!/Analyst rating/.test(HTML)) bad("ficha sin rating");
  H.open(X.main); clickId("wiRatings"); if (!/id="wl0"/.test(HTML)) bad("ratings lista"); clickId("wl0"); drain();
  H.open(X.main); clickId("wiInfl"); clickId("wiScand"); H.open(X.main); clickId("wiOutlook"); if (!/id="weh0"/.test(HTML)) bad("outlook sin sectores");
  H.open(X.main); clickId("wiIns"); if (!/id="wins0"/.test(HTML)) bad("insiders lista"); clickId("wins0"); if (!cards.length) bad("insider card"); drain();
  const invS = H.state(); if (!invS || !invS.insiders || !invS.insiders.length) bad("sin insiders"); else {
    invS.insiders[0].trust = 80; invS.insiders[0].metAge = -1; invS.insiders[0].tipAge = -1;
    H.open(X.main); clickId("wiIns"); clickId("wins0"); const ic = cards.pop(); cards = [];
    const tipCh = (ic.choices || []).find((c) => c[0] === "Ask for a tip"); if (!tipCh) bad("sin opción tip"); else { tipCh[1](); drain(); }
  }
  state.money = 2e8; H.open(X.main); clickId("wiFund"); if (!/id="wfcNew"/.test(HTML)) bad("fondo pantalla inicial");
  clickId("wfcNew"); drain(); if (!invS.fund || !invS.fund.name) bad("fondo no creado");
  H.open(X.main); clickId("wiFund"); if (!/id="wfiDep"/.test(HTML)) bad("fondo sin acciones");
  clickId("wfiDep"); { const dc = cards.pop(); cards = []; const dep = (dc.choices || []).find((c) => String(c[0]).startsWith("Deposit")); if (dep) dep[1](); } drain();
  if (!invS.fund || !(invS.fund.own > 0)) bad("depósito al fondo falló");
  clickId("wfiRaise"); { const rc = cards.pop(); cards = []; const ra = (rc.choices || [])[0]; if (ra) ra[1](); } drain();
  H.quarter(true); H.yearly(); if (!invS.fund || !isFinite(invS.fund.aum)) bad("AUM NaN");
  H.open(X.main); clickId("wiLegacy"); if (!/Legacy score/.test(HTML)) bad("legado sin score");
  H.open(X.main); if (/id="wiBoard"/.test(HTML)) clickId("wiBoard");
  if (invS.fund && !isFinite(H.legacyScore())) bad("legacy score NaN");
  // ---- sanidad de largo plazo: 40 años de mercado, retorno anual medio de las empresas
  for (const seed of [11, 22, 33]) {
    Math.random = lcg(seed); state.ws = null; X.W(); const w0 = X.W(); const tks = X.allTk().filter((t) => !X.co(t).priv); const p0 = Object.fromEntries(tks.map((t) => [t, w0.px[t]]));
    let mn = 1e9, mx = 0, hi = 1, lo = 1;
    for (let q = 0; q < 160; q++) { X.stepQuarter(true); if (q % 4 === 3) { w0.qy = 0; } let idx = 0; for (const t of tks) idx += Math.log(w0.px[t] / p0[t]); idx = Math.exp(idx / tks.length); mn = Math.min(mn, idx); mx = Math.max(mx, idx); lo = idx; }
    const ann = Math.pow(lo, 1 / 40) - 1;
    console.log("largo plazo seed " + seed + ": retorno anual geométrico " + (ann * 100).toFixed(1) + "%, índice mín " + mn.toFixed(2) + " máx " + mx.toFixed(1) + ", infl " + w0.infl.toFixed(1) + " tasa " + w0.rate.toFixed(1));
    if (ann < -0.03 || ann > 0.14) bad("retorno anual fuera de rango: " + (ann * 100).toFixed(1) + "%");
  }
  console.log(fails ? `FALLAS: ${fails}` : "OK: todo pasó");
  process.exit(fails ? 1 : 0);
})();
