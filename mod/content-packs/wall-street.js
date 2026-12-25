/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.
*/
/* [mod] Wall Street (wall-street.js): mercado de valores avanzado con empresas ficticias (datos en ws-assets.js, noticias en ws-news.js).
 * Perfiles y estados financieros (anual/trimestral), rendimiento, gerencia y noticias; macro (inflación, tasas, política, desastres,
 * auge, recuperación, crash); short, margin, stop-loss, préstamo con acciones como colateral, comisiones e impuestos;
 * materias primas, REITs, inversión en entretenimiento; IPOs, pre-IPO y startups con evaluación.
 * Estado: state.ws (precios en USD base; el dinero del juego se convierte con localPrice). El mercado avanza por trimestres
 * (botón "Next quarter", máx 3 al año) y el año termina al pasar la edad. La parte corporativa vive en ws-corporate.js.
 * Textos en inglés (i18n lo hace freebuff). */
(() => {
  "use strict";
  if (window.FL_WS) return;

  function boot(n) {
    if (window.WS_NEWS && window.WS_ASSETS && typeof openSpecialCareers === "function" && document.getElementById("ageBtn") && typeof sList !== "undefined" && typeof jCard === "function") return init();
    if ((n || 0) < 400) setTimeout(() => boot((n || 0) + 1), 80);
  }
  boot(0);

  function init() {
    const A = window.WS_ASSETS, N = window.WS_NEWS;
    const E = (c) => `emoji/${c}.png`;
    const SFXV = { win: "SFX_MusicProducer_BangerAward.wav", lose: "crowd-jeer.wav", sign: "SFX_MusicProducer_LabelSign.wav", coin: "coins-change.mp3", cash: "a16_sndChaChing.wav", ach: "a16_sndAchievement.wav", bad: "a16_sndBankruptcy.wav", deal: "a16_sndSuccessfulShakedown.wav", tick: "clock-tick.mp3" };
    function sfx(k, vol) { try { const a = new Audio("sounds/" + (SFXV[k] || k)); a.volume = vol == null ? 0.5 : vol; a.play().catch(() => {}); } catch (e) { /* sin sonido */ } }
    const ICON = "emoji/1f4c8.png";
    const NAME = "Wall Street";
    const rnd = Math.random, ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = (a) => a[Math.floor(rnd() * a.length)];
    const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
    const gauss = () => { let u = 0; while (!u) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2831853 * rnd()); };
    const price = (n) => (!n ? 0 : typeof localPrice === "function" ? localPrice(n) : n);
    const R = () => price(1) || 1; // moneda del juego por 1 USD base
    const moneyG = (n) => (typeof usd === "function" ? usd(n) : "$" + Math.round(n).toLocaleString("en-US"));
    const fm = (n) => moneyG(n * R()); // USD base -> texto en moneda del juego
    const big = (n) => { const v = n * (typeof fxRate === "function" ? fxRate() : 1), a = Math.abs(v); const s = a >= 1e12 ? (a / 1e12).toFixed(2) + "T" : a >= 1e9 ? (a / 1e9).toFixed(2) + "B" : a >= 1e6 ? (a / 1e6).toFixed(1) + "M" : a >= 1e3 ? (a / 1e3).toFixed(1) + "K" : a.toFixed(0); return (v < 0 ? "-" : "") + (typeof cur === "function" ? cur() : "$") + s; };
    const px2 = (n) => (typeof usd === "function" ? usd(n) : "$" + (n >= 100 ? n.toFixed(0) : n.toFixed(2)));
    const pct = (n, d = 1) => (n >= 0 ? "+" : "") + (n * 100).toFixed(d) + "%";
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const cashU = () => state.money / R(); // tu efectivo en USD base
    const spendU = (u) => { state.money -= u * R(); };
    const gainU = (u) => { state.money += u * R(); };
    const FEE = 0.005, TAX = 0.15, MAXH = 12;
    const SECTORS = ["tech", "finance", "energy", "health", "consumer", "industrial", "media", "realestate", "telecom", "materials", "utilities", "retail", "transport"];
    const SECN = { tech: "Technology", finance: "Finance", energy: "Energy", health: "Healthcare", consumer: "Consumer goods", industrial: "Industrial", media: "Media", realestate: "Real estate", telecom: "Telecom", materials: "Materials", utilities: "Utilities", retail: "Retail", transport: "Transport" };

    // ---------------------------------------------------------------- universo
    const BASE = new Map();
    for (const c of A.companies) BASE.set(c.tk, Object.assign({ reit: false }, c));
    for (const r of A.reits) BASE.set(r.tk, { tk: r.tk, n: r.n, sec: "realestate", px: r.px, sh: 200, g: 0.03, m: 0.4, v: r.v, div: r.yld, founded: 1995, hq: "the capital", ceo: "A. Whitfield", blurb: r.blurb, rev: r.px * 200 * 0.12, reit: true, rtype: r.type });
    const CMD = new Map(A.commodities.map((c) => [c.id, c]));
    const PRIV = new Map(A.privatecos.map((c) => [c.tk, c]));
    const co = (tk) => { const b = BASE.get(tk) || (state.ws && state.ws.listed[tk]); if (!b) return null; const o = state.ws.co[tk]; return o ? Object.assign({}, b, o) : b; };
    const allTk = () => [...BASE.keys(), ...Object.keys(state.ws.listed)].filter((t) => !state.ws.co[t] || !state.ws.co[t].gone);

    function fresh() {
      const px = {}, hist = {}, fin = {};
      for (const [tk, c] of BASE) { px[tk] = c.px; hist[tk] = [c.px]; fin[tk] = { rev: c.rev, m: c.m, g: c.g, q: [] }; }
      const cm = {}, ch = {};
      for (const [id, c] of CMD) { cm[id] = c.px; ch[id] = [c.px]; }
      return { on: true, v: 1, q: 0, qy: 0, regime: "bull", infl: 2.5, rate: 3.5, mood: 0, px, hist, fin, cmd: cm, cmdH: ch, co: {}, listed: {}, pos: {}, short: {}, stop: {}, hold: {}, ent: [], su: [], pre: {}, ipos: [], margin: 0, loan: 0, fees: 0, taxPaid: 0, realized: 0, news: [], mac: [], diary: {}, corp: null, ipoY: -1, startupY: -1, surveyed: {} };
    }
    const W = () => {
      if (!state.ws) state.ws = fresh();
      return state.ws;
    };
    const pushNews = (t, tk) => { const w = W(); w.news.unshift({ a: state.age, q: w.qy + 1, t: String(t).slice(0, 150), tk: tk || null }); if (w.news.length > 40) w.news.length = 40; };
    const diary = (tk, t) => { const w = W(); const d = (w.diary[tk] ||= []); d.unshift({ a: state.age, t: String(t).slice(0, 140) }); if (d.length > 8) d.length = 8; };

    // ---------------------------------------------------------------- valores
    const price_ = (tk) => W().px[tk] || 0;
    const posVal = () => { const w = W(); let v = 0; for (const [tk, p] of Object.entries(w.pos)) v += p.sh * price_(tk); return v; };
    const cmdVal = () => { const w = W(); let v = 0; for (const [id, p] of Object.entries(w.cmd && w.hold || {})) v += p.u * (w.cmd[id] || 0); return v; };
    const shortPnl = () => { const w = W(); let v = 0; for (const [tk, s] of Object.entries(w.short)) v += s.lock + (s.entry - price_(tk)) * s.sh; return v; };
    const entVal = () => W().ent.reduce((n, e) => n + e.inv, 0) + W().su.reduce((n, s) => n + s.inv, 0);
    const preVal = () => Object.values(W().pre).reduce((n, p) => n + p.sh * p.px, 0);
    const equity = () => posVal() + cmdVal() + shortPnl() + entVal() + preVal() - W().margin - W().loan;
    const netWorthU = () => equity() + cashU();
    const mcap = (tk) => price_(tk) * (co(tk).sh || 0) * 1e6;
    const own = (tk) => { const p = W().pos[tk]; return p ? (p.sh / ((co(tk).sh || 1) * 1e6)) : 0; };

    // ---------------------------------------------------------------- UI helpers
    const DOTS_ = () => (typeof DOTS !== "undefined" ? DOTS : "");
    const CHEV_ = () => (typeof CHEV !== "undefined" ? CHEV : "");
    const row = (id, icon, title, sub, dis, tail) => `<div class="row${dis ? " dis" : ""}" id="${id}"><img src="${icon}"><div class="t"><b>${title}</b><span>${sub}</span></div>${dis ? "" : tail != null ? tail : DOTS_()}</div>`;
    const sec = (t) => `<div class="sec">${t}</div>`;
    const pc = (p) => `<em style="font-style:normal">${p}</em>`;
    const click = (id, fn) => { const el = document.getElementById(id); if (el && !el.classList.contains("dis")) el.onclick = () => (typeof play === "function" && play("choice"), fn()); };
    const open_ = (title, back) => { typeof syncProfile === "function" && syncProfile(); screen.classList.add("open"); sTitle.textContent = String(title).toUpperCase(); sSub.style.display = "none"; sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹"; sBack.onclick = back || main; };
    const card = (title, lead, rows, after, icon) => jCard({ tag: NAME, iconSrc: icon || ICON, title, lead, rows: rows || [], choices: [["OK", after || (() => {})]] });
    function list(title, items, onPick, back, head) { // items [{id,icon,t,s,dis}]
      open_(title, back);
      sList.innerHTML = (head || "") + (items.length ? items.map((it, i) => row("wl" + i, it.icon || ICON, it.t, it.s || "", it.dis, it.dis ? "" : CHEV_())).join("") : sec("Nothing here"));
      items.forEach((it, i) => click("wl" + i, () => onPick(it.id)));
      sList.scrollTop = 0;
    }

    // ---------------------------------------------------------------- simulación trimestral
    const REG = { bull: [0.025, 0.04, { bull: 0.7, sideways: 0.2, bear: 0.07, crash: 0.03 }], sideways: [0.003, 0.035, { bull: 0.35, sideways: 0.4, bear: 0.2, crash: 0.05 }], bear: [-0.03, 0.05, { bear: 0.45, sideways: 0.2, crash: 0.1, recovery: 0.25 }], crash: [-0.12, 0.08, { crash: 0.2, bear: 0.3, recovery: 0.5 }], recovery: [0.06, 0.05, { bull: 0.45, recovery: 0.3, sideways: 0.2, bear: 0.05 }] };
    const wpick = (t) => { let r = rnd(), last = null; for (const k of Object.keys(t)) { last = k; if ((r -= t[k]) <= 0) return k; } return last; };
    const NEWSIMP = { expansion: 0.03, product: 0.04, layoff: 0.015, scandal: -0.09, results_good: 0.06, results_bad: -0.07, ceo_change: 0.01, buyback: 0.03, dividend: 0.02, lawsuit: -0.05, merger_rumor: 0.06, recall: -0.06, contract: 0.05, hack: -0.06, activist: 0.04 };
    const CW = { expansion: 1, product: 1.2, layoff: 0.6, scandal: 0.5, results_good: 1.6, results_bad: 1.2, ceo_change: 0.6, buyback: 0.5, dividend: 0.6, lawsuit: 0.6, merger_rumor: 0.7, recall: 0.4, contract: 0.8, hack: 0.4, activist: 0.5 };
    let silent = false;

    function macroStep(w) {
      const regW = w.regime === "crash" || w.regime === "bear" ? { crash: 3, rates_up: 1, inflation: 2, politics: 1, disaster: 1, boom: 0.2, recovery: 0.3, rates_down: 1.5 } : w.regime === "recovery" ? { recovery: 3, boom: 1.5, rates_down: 1.5, politics: 1, inflation: 0.5, disaster: 0.7, crash: 0.1, rates_up: 0.7 } : { boom: 1.5, politics: 1, inflation: 1.3, rates_up: 1, rates_down: 1, disaster: 0.7, crash: 0.2, recovery: 0.3 };
      if (w.infl > 5) regW.rates_up = (regW.rates_up || 1) * 2.5;
      if (w.rate > 8) regW.rates_down = (regW.rates_down || 1) * 2.5;
      const pool = N.macro.map((m) => [m, regW[m.kind] || 0.5]);
      const tot = pool.reduce((n, [, x]) => n + x, 0);
      let r = rnd() * tot, ev = pool[0][0];
      for (const [m, x] of pool) if ((r -= x) <= 0) { ev = m; break; }
      const f = ev.fx || {};
      w.infl = clampN(w.infl + (f.infl || 0), 0, 15);
      w.rate = clampN(w.rate + (f.rate || 0), 0, 15);
      w.mood = clampN(w.mood + (f.mood || 0), -20, 20);
      w.mac.unshift({ a: state.age, t: ev.t, l: ev.l, k: ev.kind });
      if (w.mac.length > 12) w.mac.length = 12;
      pushNews(ev.t);
      if (ev.kind === "crash" && w.regime !== "crash") w.regime = "crash";
      if (ev.kind === "recovery" && (w.regime === "crash" || w.regime === "bear")) w.regime = "recovery";
      if (ev.kind === "boom" && w.regime === "sideways") w.regime = "bull";
      return ev;
    }

    function stepQuarter(quiet) {
      const w = W();
      silent = !!quiet;
      // régimen de mercado
      // la economía vuelve sola a la normalidad: la inflación se enfría, las tasas siguen a la inflación, el ánimo se calma
      w.infl += (2.5 - w.infl) * 0.2;
      w.rate += (3 + (w.infl - 2.5) * 0.6 - w.rate) * 0.14;
      w.mood *= 0.75;
      const rg = REG[w.regime];
      w.regime = wpick(rg[2]);
      const rm = (REG[w.regime][0] + REG[w.regime][1] * gauss() + w.mood * 0.003) * (window.FL_WS_INVESTOR && window.FL_WS_INVESTOR.riskMult ? window.FL_WS_INVESTOR.riskMult() : 1);
      const ev = rnd() < 0.7 ? macroStep(w) : null;
      const fxAll = ev && ev.fx ? ev.fx.all || 0 : 0, fxSec = (ev && ev.fx && ev.fx.sec) || {};
      const rateDrag = -(w.rate - 3.5) * 0.004; // tasas altas castigan, bajas ayudan
      const inflDrag = -Math.max(0, w.infl - 3) * 0.003;
      for (const tk of allTk()) {
        const c = co(tk), f = w.fin[tk];
        if (!c || !f || c.priv) continue;
        const beta = clampN(0.6 + (c.v || 0.3) * 1.3, 0.5, 1.6);
        const secShock = fxSec[c.sec] || 0;
        const growthSens = c.sec === "tech" || c.sec === "realestate" ? 1.6 : 1;
        const drift = ((f.g || 0) * 0.5 + (f.m || 0.1) * 0.1) / 4 + 0.009;
        let ret = rm * beta + fxAll + secShock + rateDrag * growthSens + (c.sec === "consumer" || c.sec === "retail" ? inflDrag : inflDrag * 0.4) + drift + ((c.v || 0.3) / 2) * gauss() * 0.5;
        ret = clampN(ret, -0.6, 0.8);
        w.px[tk] = Math.max(0.01, w.px[tk] * (1 + ret));
        const h = w.hist[tk] || (w.hist[tk] = []);
        h.push(w.px[tk]); if (h.length > MAXH) h.shift();
        const qrev = (f.rev / 4) * (1 + 0.05 * gauss());
        f.q.push({ rev: qrev, ni: qrev * (f.m || 0.1) * (1 + 0.1 * gauss()) }); if (f.q.length > 4) f.q.shift();
      }
      // materias primas
      for (const [id, c] of CMD) {
        const k = c.kind;
        const sh = (k === "ag" ? (ev && ev.fx && ev.fx.ag) || 0 : k === "energy" ? (ev && ev.fx && ev.fx.en) || 0 : 0) + (k === "metal" ? w.infl * 0.002 + (w.mood < -8 ? -0.02 : 0.005) : w.infl * 0.0015);
        w.cmd[id] = Math.max(0.01, w.cmd[id] * (1 + sh + (c.v / 2) * gauss() * 0.5 + rm * 0.2));
        const h = w.cmdH[id] || (w.cmdH[id] = []); h.push(w.cmd[id]); if (h.length > MAXH) h.shift();
      }
      // noticias de empresas
      const tks = allTk().filter((t) => !co(t).priv);
      for (let i = 0; i < 4 && tks.length; i++) {
        const tk = pick(tks), c = co(tk);
        const type = wpick(Object.fromEntries(Object.entries(CW).map(([k, v]) => [k, v / 11.5])));
        const tpl = pick(N.company[type] || N.company.expansion);
        const fill = (s) => String(s).replace(/\{co\}/g, c.n).replace(/\{ceo\}/g, c.ceo).replace(/\{ind\}/g, SECN[c.sec] || c.sec).replace(/\{city\}/g, c.hq);
        let imp = (NEWSIMP[type] || 0) * (0.6 + rnd() * 0.8);
        w.px[tk] = Math.max(0.01, w.px[tk] * (1 + imp));
        w.hist[tk][w.hist[tk].length - 1] = w.px[tk];
        if (type === "ceo_change") { const f2 = ["Ana", "Ravi", "Lena", "Omar", "Chloe", "Marcus", "Priya", "Tomas", "Ingrid", "Dario"], l2 = ["Voss", "Kline", "Okafor", "Marlow", "Reyes", "Bianchi", "Holt", "Sato", "Dubois", "Quinn"]; w.co[tk] = Object.assign(w.co[tk] || {}, { ceo: pick(f2) + " " + pick(l2), ceoSince: state.age }); }
        if (type === "scandal" || type === "lawsuit" || type === "recall") w.fin[tk].m = clampN(w.fin[tk].m - 0.01, 0.005, 0.5);
        if (type === "expansion" || type === "product" || type === "contract") w.fin[tk].g = clampN((w.fin[tk].g || 0) + 0.01, -0.1, 0.4);
        if (type === "layoff") w.fin[tk].m = clampN(w.fin[tk].m + 0.005, 0.005, 0.5);
        pushNews(fill(tpl.t), tk);
        diary(tk, fill(tpl.t));
      }
      // intereses, tarifas de préstamo de acciones
      const iM = (w.rate + 3) / 400, iL = (w.rate + 2) / 400;
      if (w.margin > 0) { const x = w.margin * iM; w.margin += x; w.fees += x; }
      if (w.loan > 0) { const x = w.loan * iL; w.loan += x; w.fees += x; }
      for (const [tk, s] of Object.entries(w.short)) { const x = s.sh * price_(tk) * 0.005; spendU(x); w.fees += x; }
      // stop-loss
      for (const [tk, st] of Object.entries(w.stop)) {
        const p = w.pos[tk];
        if (p && price_(tk) <= st) { const r = sell(tk, 1, true); pushNews(`Stop-loss sold ${tk} at ${px2(price_(tk))}`); !quiet && queue(() => card("Stop-loss hit", `${tk} fell to ${px2(price_(tk))}. Your stop sold the position${r ? ` for ${fm(r.net)}` : ""}.`, [])); delete w.stop[tk]; }
        else if (!p) delete w.stop[tk];
      }
      // shorts forzados
      for (const [tk, s] of Object.entries(w.short)) if (price_(tk) >= s.entry * 1.4) { cover(tk, true); !quiet && queue(() => card("Short squeezed", `${tk} ran up 40% against you. The broker covered your short.`, [])); }
      marginCheck(quiet);
      w.q++; w.qy++;
      window.FL_WS_CORP && window.FL_WS_CORP.quarter && window.FL_WS_CORP.quarter(quiet); window.FL_WS_INVESTOR && window.FL_WS_INVESTOR.quarter && window.FL_WS_INVESTOR.quarter(quiet);
      silent = false;
    }
    const queue = (f) => (typeof queuePopup === "function" ? queuePopup(f) : f());

    function marginCheck(quiet) {
      const w = W();
      const debt = w.margin + w.loan;
      if (debt <= 0) return;
      let pv = posVal();
      if (pv <= 0 || (pv - debt) / pv < 0.2) {
        const sold = [];
        const order = Object.keys(w.pos).sort((a, b) => w.pos[b].sh * price_(b) - w.pos[a].sh * price_(a));
        for (const tk of order) {
          pv = posVal();
          if (w.margin + w.loan <= 0 || (pv - w.margin - w.loan) / Math.max(1, pv) >= 0.35) break;
          const r = sell(tk, 1, true, true);
          if (r) sold.push(tk);
        }
        if (sold.length) { sfx("bad"); pushNews(`Margin call: ${sold.join(", ")} liquidated`); !quiet && queue(() => card("Margin call", `Your broker liquidated ${sold.join(", ")} to cover your loans.`, [["Debt left", fm(w.margin + w.loan)]])); }
      }
    }

    // ---------------------------------------------------------------- operaciones
    function buy(tk, usd, useMargin) {
      const w = W(), px = price_(tk);
      if (!px || usd <= 0) return { err: "Invalid amount." };
      const fee = Math.max(2, usd * FEE);
      const total = usd + fee;
      let need = total - cashU();
      if (need > 0) {
        if (!useMargin) return { err: "Not enough cash." };
        const cap = Math.max(0, posVal() - w.margin - w.loan);
        if (need > cap + 1e-6) return { err: `Margin limit: you can borrow ${fm(cap)} against your holdings.` };
        w.margin += need;
        spendU(cashU());
      } else spendU(total);
      w.fees += fee;
      sfx("coin");
      const p = (w.pos[tk] ||= { sh: 0, cost: 0 });
      p.sh += usd / px; p.cost += usd;
      return { sh: usd / px, fee };
    }
    function sell(tk, frac, forced, toDebt) {
      const w = W(), p = w.pos[tk];
      if (!p || p.sh <= 0) return null;
      const sh = p.sh * frac, px = price_(tk);
      const gross = sh * px, fee = Math.max(2, gross * FEE);
      const costPart = p.cost * frac;
      const gain = gross - fee - costPart;
      const tax = gain > 0 ? gain * TAX : 0;
      let net = gross - fee - tax;
      p.sh -= sh; p.cost -= costPart;
      if (p.sh < 1e-9) delete w.pos[tk];
      w.fees += fee; w.taxPaid += tax; w.realized += gain;
      // devuelve primero la deuda si es una liquidación
      if (toDebt || forced) { const a = Math.min(net, w.margin); w.margin -= a; net -= a; const b = Math.min(net, w.loan); w.loan -= b; net -= b; }
      gainU(net);
      sfx(forced ? "bad" : gain > 0 ? "cash" : "coin");
      window.FL_WS_CORP && window.FL_WS_CORP.onSell && window.FL_WS_CORP.onSell(tk);
      return { net, gain, tax, fee };
    }
    function openShort(tk, usd) {
      const w = W(), px = price_(tk);
      const fee = Math.max(2, usd * FEE), lock = usd * 0.5;
      if (cashU() < lock + fee) return { err: `A short needs ${fm(lock + fee)} as collateral.` };
      spendU(lock + fee); w.fees += fee;
      const s = (w.short[tk] ||= { sh: 0, entry: px, lock: 0 });
      s.entry = (s.entry * s.sh + px * (usd / px)) / (s.sh + usd / px);
      s.sh += usd / px; s.lock += lock;
      return { sh: usd / px };
    }
    function cover(tk, forced) {
      const w = W(), s = w.short[tk];
      if (!s) return null;
      const px = price_(tk), pnl = (s.entry - px) * s.sh, fee = Math.max(2, s.sh * px * FEE);
      const tax = pnl > 0 ? pnl * TAX : 0;
      const back = Math.max(0, s.lock + pnl - fee - tax);
      gainU(back); w.fees += fee; w.taxPaid += tax; w.realized += pnl;
      delete w.short[tk];
      return { pnl, back };
    }
    function borrow(amt) {
      const w = W();
      const cap = Math.max(0, posVal() * 0.5 - w.loan - w.margin);
      if (amt > cap + 1e-6) return { err: `You can borrow up to ${fm(cap)} against your stocks.` };
      w.loan += amt; gainU(amt);
      return { ok: true };
    }
    function repay(which, amt) {
      const w = W();
      const a = Math.min(amt, cashU(), which === "loan" ? w.loan : w.margin);
      if (a <= 0) return { err: "Nothing to repay or no cash." };
      spendU(a); w[which] -= a;
      return { ok: true, a };
    }
    function buyCmd(id, usd) {
      const w = W(), px = w.cmd[id], fee = Math.max(2, usd * FEE);
      if (cashU() < usd + fee) return { err: "Not enough cash." };
      spendU(usd + fee); w.fees += fee;
      const p = (w.hold[id] ||= { u: 0, cost: 0 }); p.u += usd / px; p.cost += usd;
      return { ok: true };
    }
    function sellCmd(id, frac) {
      const w = W(), p = w.hold[id];
      if (!p) return null;
      const u = p.u * frac, gross = u * w.cmd[id], fee = Math.max(2, gross * FEE), gain = gross - fee - p.cost * frac, tax = gain > 0 ? gain * TAX : 0;
      p.u -= u; p.cost -= p.cost * frac; if (p.u < 1e-9) delete w.hold[id];
      gainU(gross - fee - tax); w.fees += fee; w.taxPaid += tax; w.realized += gain;
      return { net: gross - fee - tax, gain };
    }

    // ---------------------------------------------------------------- año
    function yearEnd() {
      const w = W();
      while (w.qy < 4) stepQuarter(true);
      w.qy = 0;
      // finanzas anuales
      for (const tk of allTk()) {
        const f = w.fin[tk], c = co(tk);
        if (!f || !c) continue;
        const bad = w.mood < -8 ? 0.04 : 0;
        f.rev = Math.max(1, f.rev * (1 + (f.g || 0) + 0.03 * gauss() - Math.max(0, w.infl - 3) * 0.008 - bad));
        f.m = clampN((f.m || 0.1) + 0.008 * gauss(), 0.005, 0.5);
        f.g = clampN((f.g || 0) * 0.85 + 0.03 * 0.15 + 0.02 * gauss(), -0.15, 0.4);
        // dividendos para ti
        const p = w.pos[tk];
        if (p && c.div) { const d = p.sh * price_(tk) * c.div; const net = d * (1 - TAX); gainU(net); w.taxPaid += d * TAX; w.divs = (w.divs || 0) + net; }
      }
      // entretenimiento
      for (const e of w.ent.slice()) {
        e.left--;
        if (e.left > 0) continue;
        const def = A.entertainment.find((x) => x.id === e.id) || { risk: 0.5, upside: 3, n: e.id };
        const win = rnd() > def.risk;
        const out = win ? e.inv * def.upside * (0.7 + rnd() * 0.6) : e.inv * (rnd() < 0.3 ? 0.3 * rnd() : 0);
        w.ent.splice(w.ent.indexOf(e), 1);
        gainU(out * (out > e.inv ? 1 - TAX : 1));
        pushNews(win ? `${def.n} is a hit: your stake pays ${fm(out)}` : `${def.n} flops: your stake returns ${fm(out)}`);
        queue(() => card(def.n, win ? `It worked. Your ${fm(e.inv)} turned into ${fm(out)}.` : `It didn't land. You get back ${fm(out)} of ${fm(e.inv)}.`, [], null, E("1f3ac")));
      }
      // startups
      for (const s of w.su.slice()) {
        s.yrs++;
        const dieP = clampN(0.28 - s.score / 400 + (w.mood < -8 ? 0.08 : 0), 0.04, 0.5);
        const exitP = clampN(0.1 + s.score / 300, 0.05, 0.4);
        if (rnd() < dieP) { w.su.splice(w.su.indexOf(s), 1); pushNews(`${s.n} shuts down`); queue(() => card(s.n, `The startup ran out of cash and closed. Your ${fm(s.inv)} is gone.`, [], null, E("1f4c9"))); }
        else if (s.yrs >= 2 && rnd() < exitP) { const mult = 2 + rnd() * (4 + s.score / 20); const out = s.inv * mult; w.su.splice(w.su.indexOf(s), 1); gainU(out * 0.85); w.taxPaid += out * 0.15; pushNews(`${s.n} is acquired`); queue(() => card(s.n, `A bigger company bought it. Your ${fm(s.inv)} stake returned ${fm(out)} before tax.`, [["Multiple", mult.toFixed(1) + "x"]], null, E("1f4b0"))); }
        else s.inv *= 1 + (s.score - 45) / 400;
      }
      // IPOs: los pre-IPO que salen, las ofertas nuevas
      for (const tk of Object.keys(w.pre)) { if (w.pre[tk].yrs++ >= 1 && rnd() < 0.5) listCompany(tk, true); }
      newIpos(w);
      newStartups(w);
      // presupuesto del mundo: fama de la regla de bolsa
      w.mood = Math.round(w.mood * 0.6);
      window.FL_WS_CORP && window.FL_WS_CORP.yearly && window.FL_WS_CORP.yearly(); window.FL_WS_INVESTOR && window.FL_WS_INVESTOR.yearly && window.FL_WS_INVESTOR.yearly();
    }
    function newIpos(w) {
      w.ipos = [];
      const pool = [...PRIV.values()].filter((p) => !w.listed[p.tk] && !w.pre[p.tk]);
      for (let i = 0; i < 3 && pool.length; i++) {
        const p = pool.splice(Math.floor(rnd() * pool.length), 1)[0];
        w.ipos.push({ tk: p.tk, offer: +(p.px * (0.85 + rnd() * 0.3)).toFixed(2), hot: +(0.7 + rnd() * 0.9).toFixed(2) });
      }
      w.ipoY = state.age;
    }
    function newStartups(w) {
      const pool = A.startups.slice();
      w.startups = [];
      for (let i = 0; i < 4 && pool.length; i++) w.startups.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
      w.startupY = state.age;
    }
    function listCompany(tk, fromPre) {
      const w = W(), p = PRIV.get(tk);
      if (!p || w.listed[tk]) return;
      const hot = rnd() < 0.5 ? 0.9 + rnd() * 0.6 : 0.7 + rnd() * 0.4;
      const base = w.ipos.find((i) => i.tk === tk);
      const pre = w.pre[tk];
      const first = (base ? base.offer : p.px) * hot;
      w.listed[tk] = Object.assign({}, p, { reit: false });
      w.px[tk] = first; w.hist[tk] = [first]; w.fin[tk] = { rev: p.rev, m: p.m, g: p.g, q: [] };
      if (pre) { const pos = (w.pos[tk] ||= { sh: 0, cost: 0 }); pos.sh += pre.sh; pos.cost += pre.sh * pre.px; delete w.pre[tk]; }
      pushNews(`${p.n} (${tk}) goes public at ${px2(first)}`);
      queue(() => card(`${p.n} lists`, `${tk} opened at ${px2(first)}${pre ? `. Your pre-IPO shares are now in your portfolio.` : "."}`, [], null, E("1f514")));
    }

    // ---------------------------------------------------------------- pantallas
    const lastRet = (tk) => { const h = W().hist[tk] || []; return h.length >= 2 ? h[h.length - 1] / h[h.length - 2] - 1 : 0; };
    function main() {
      const w = W();
      open_(NAME, () => (typeof openOccupation === "function" ? openOccupation() : screen.classList.remove("open")));
      const nw = netWorthU();
      const REGN = { bull: "Bull market", sideways: "Sideways", bear: "Bear market", crash: "CRASH", recovery: "Recovery" };
      sList.innerHTML =
        sec(`Q${w.qy + 1}/4 · ${REGN[w.regime]}`) +
        row("wsSt", ICON, `Net worth ${fm(nw)}`, [pc(`Cash ${fm(cashU())}`), pc(`Portfolio ${fm(posVal())}`), pc(`Debt ${fm(w.margin + w.loan)}`)].join(" · "), false, " ") +
        row("wsMac", E("1f310"), "Economy", [pc(`Inflation ${w.infl.toFixed(1)}%`), pc(`Rates ${w.rate.toFixed(2)}%`), pc(`Mood ${w.mood >= 0 ? "+" : ""}${Math.round(w.mood)}`)].join(" · "), false, " ") +
        sec("Trade") +
        row("wsMkt", E("1f4c8"), "Stock Market", `${allTk().length} companies in ${SECTORS.length} industries`, false, CHEV_()) +
        row("wsPort", E("1f4bc"), "My Portfolio", `${Object.keys(w.pos).length} positions · ${Object.keys(w.short).length} shorts`, false, CHEV_()) +
        row("wsCmd", E("1f69c"), "Commodities", "Wheat, corn, coffee, oil, gold and more", false, CHEV_()) +
        row("wsReit", E("1f3e2"), "REITs", "Property income: commercial, residential, industrial", false, CHEV_()) +
        row("wsEnt", E("1f3ac"), "Entertainment", "Platforms, influencers, movies, shows, reality, news media", false, CHEV_()) +
        sec("Private Markets") +
        row("wsIpo", E("1f514"), "IPOs & Pre-IPO", `${(w.ipos || []).length} offerings this year`, false, CHEV_()) +
        row("wsSu", E("1f680"), "Startups", `${(w.startups || []).length} pitches · ${w.su.length} in your book`, false, CHEV_()) +
        sec("Leverage") +
        row("wsLev", E("1f4b3"), "Margin & Loans", `Margin ${fm(w.margin)} · Stock-backed loan ${fm(w.loan)}`, false, CHEV_()) +
        sec("News") +
        row("wsNews", E("1f4f0"), "Market News", w.news[0] ? esc(w.news[0].t) : "Quiet so far", false, CHEV_()) +
        (w.qy < 3 ? row("wsNext", E("23f0"), "Next quarter", "Let the market move 3 months. Stops, interest and fees run.", false) : row("wsNext0", E("23f0"), "Next quarter", "The year ends when you age up.", true)) +
        (window.FL_WS_INVESTOR ? sec("Investor") + row("wsInv", E("1f393"), "Investor Hub", window.FL_WS_INVESTOR.sub(), false, CHEV_()) : "") +
        (window.FL_WS_CORP ? row("wsCorp", E("1f3db-fe0f"), "Conglomerate", window.FL_WS_CORP.sub(), false, CHEV_()) : "");
      click("wsMkt", sectorList); click("wsPort", portfolio); click("wsCmd", commodities); click("wsReit", () => companyList("reit")); click("wsEnt", entertainment);
      click("wsIpo", ipoScreen); click("wsSu", startups); click("wsLev", leverage); click("wsNews", newsScreen); click("wsMac", macroScreen);
      click("wsNext", () => { stepQuarter(false); main(); });
      click("wsCorp", () => window.FL_WS_CORP.open(main)); click("wsInv", () => window.FL_WS_INVESTOR && window.FL_WS_INVESTOR.open(main));
    }
    function sectorList() {
      list("Stock Market", SECTORS.map((s) => ({ id: s, icon: E("1f3d7-fe0f"), t: SECN[s], s: `${allTk().filter((t) => co(t).sec === s && !co(t).reit).length} companies` })), (id) => companyList(id), main);
    }
    function companyList(secId) {
      const tks = allTk().filter((t) => { const c = co(t); return !c.priv && (secId === "reit" ? c.reit : c.sec === secId && !c.reit); }).sort((a, b) => mcap(b) - mcap(a));
      list(secId === "reit" ? "REITs" : SECN[secId], tks.map((t) => ({ id: t, icon: E(secId === "reit" ? "1f3e2" : "1f4ca"), t: `${t} · ${esc(co(t).n)}`, s: `${px2(price_(t))} (${pct(lastRet(t))}) · cap ${big(mcap(t))}${own(t) > 0 ? ` · you own ${(own(t) * 100).toFixed(2)}%` : ""}` })), (t) => company(t, () => companyList(secId)), secId === "reit" ? main : sectorList);
    }
    function pieceRows(arr) { return arr.map(([a, b], i) => row("wr" + i, E("1f4ca"), a, b, false, " ")).join(""); }
    function company(tk, back) {
      const w = W(), c = co(tk), f = w.fin[tk];
      const p = w.pos[tk], s = w.short[tk];
      open_(`${tk} · ${c.n}`, back);
      sList.innerHTML =
        row("wcP", E("1f4b5"), `${px2(price_(tk))} ${pct(lastRet(tk))} this quarter`, `Cap ${big(mcap(tk))} · ${SECN[c.sec] || c.sec}${c.reit ? " · REIT" : ""} · dividend ${((c.div || 0) * 100).toFixed(1)}%`, false, " ") +
        (p ? row("wcH", E("1f4bc"), `You hold ${p.sh.toFixed(p.sh < 100 ? 2 : 0)} shares`, `Worth ${fm(p.sh * price_(tk))} · cost ${fm(p.cost)} · ${pct(p.sh * price_(tk) / Math.max(1, p.cost) - 1)}${w.stop[tk] ? ` · stop ${px2(w.stop[tk])}` : ""}`, false, " ") : "") +
        (s ? row("wcS", E("1f4c9"), `Short ${s.sh.toFixed(0)} shares`, `Entry ${px2(s.entry)} · P/L ${fm((s.entry - price_(tk)) * s.sh)}`, false, " ") : "") +
        sec("Company") +
        row("wcO", E("1f3e2"), "Overview", "Business, history, headquarters", false, CHEV_()) +
        row("wcF", E("1f4cb"), "Financial Statements", "Annual and quarterly", false, CHEV_()) +
        row("wcPf", E("1f4c8"), "Performance", "Growth, profitability, stability, projections", false, CHEV_()) +
        row("wcM", E("1f454"), "Management", `CEO ${esc(c.ceo)}`, false, CHEV_()) +
        (window.FL_WS_INVESTOR && FL_WS_INVESTOR.ratingOf ? (() => { const ar = FL_WS_INVESTOR.ratingOf(tk); return row("wcAr", E("1f4b0"), `Analyst rating: ${ar.label} (${Math.round(ar.score)}/100)`, ar.label === "Buy" ? "Analysts see upside" : ar.label === "Sell" ? "Analysts see downside" : "Analysts expect it to hold steady", false, " "); })() : "") +
        row("wcN", E("1f4f0"), "Company News", `${(w.diary[tk] || []).length} recent items`, false, CHEV_()) +
        sec("Trade") +
        row("wcB", E("1f4b0"), "Buy", `Commission ${(FEE * 100).toFixed(1)}%`, false) +
        row("wcSl", E("1f4b8"), "Sell", p ? "Sell some or all (15% tax on gains)" : "You don't own any", !p) +
        row("wcSh", E("1f43b"), "Short Sell", "Bet against it. Needs 50% collateral", !!c.reit && false) +
        (s ? row("wcCv", E("1f501"), "Cover Short", "Buy back and close", false) : "") +
        row("wcSt", E("1f6d1"), "Stop-Loss", p ? (w.stop[tk] ? `Active at ${px2(w.stop[tk])}` : "Sell automatically if it drops") : "Buy first", !p);
      click("wcO", () => overview(tk, () => company(tk, back)));
      click("wcF", () => financials(tk, "a", () => company(tk, back)));
      click("wcPf", () => performance(tk, () => company(tk, back)));
      click("wcM", () => management(tk, () => company(tk, back)));
      click("wcN", () => coNews(tk, () => company(tk, back)));
      click("wcB", () => tradeBuy(tk, () => company(tk, back)));
      click("wcSl", () => tradeSell(tk, () => company(tk, back)));
      click("wcSh", () => tradeShort(tk, () => company(tk, back)));
      click("wcCv", () => { const r = cover(tk); card("Short closed", `Result ${r.pnl >= 0 ? "profit" : "loss"} ${fm(Math.abs(r.pnl))}.`, [["Returned", fm(r.back)]], () => company(tk, back)); });
      click("wcSt", () => tradeStop(tk, () => company(tk, back)));
    }
    const AMOUNTS = [1000, 10000, 100000, 1000000, 10000000];
    function amountChoices(label, fn, back) {
      return [...AMOUNTS.map((a) => [`${label} ${fm(a)}`, () => fn(a)]), ["Back", back]];
    }
    function tradeBuy(tk, back) {
      const done = (r, usd) => r.err ? card("Can't do it", r.err, [], back) : card(`Bought ${tk}`, `${r.sh.toFixed(r.sh < 100 ? 2 : 0)} shares at ${px2(price_(tk))}.`, [["Commission", fm(r.fee)]], back);
      jCard({ tag: NAME, iconSrc: E("1f4b0"), title: `Buy ${tk}`, lead: `Cash ${fm(cashU())}. Pick the amount.`, rows: [], choices: [
        ...AMOUNTS.slice(0, 4).map((a) => [`Buy ${fm(a)}`, () => done(buy(tk, a, false), a)]),
        ["Buy with all your cash", () => { const a = Math.max(0, cashU() / (1 + FEE)); done(buy(tk, a, false), a); }],
        [`Buy ${fm(100000)} on margin`, () => done(buy(tk, 100000, true), 100000)],
        ["Back", back],
      ] });
    }
    function tradeSell(tk, back) {
      const done = (r) => card(`Sold ${tk}`, r ? `You netted ${fm(r.net)} after commission${r.tax ? ` and ${fm(r.tax)} tax` : ""}.` : "Nothing to sell.", r ? [["Gain", fm(r.gain)]] : [], back);
      jCard({ tag: NAME, iconSrc: E("1f4b8"), title: `Sell ${tk}`, lead: "Gains are taxed 15%. Borrowing against stocks avoids the tax.", rows: [], choices: [["Sell 25%", () => done(sell(tk, 0.25))], ["Sell half", () => done(sell(tk, 0.5))], ["Sell all", () => done(sell(tk, 1))], ["Back", back]] });
    }
    function tradeShort(tk, back) {
      jCard({ tag: NAME, iconSrc: E("1f43b"), title: `Short ${tk}`, lead: "You profit if it falls. If it rises 40% the broker closes it. Borrow fee 0.5% a quarter.", rows: [], choices: [
        ...AMOUNTS.slice(0, 4).map((a) => [`Short ${fm(a)}`, () => { const r = openShort(tk, a); card(r.err ? "Can't do it" : `Shorted ${tk}`, r.err || `You sold ${r.sh.toFixed(0)} borrowed shares at ${px2(price_(tk))}.`, [], back); }]), ["Back", back] ] });
    }
    function tradeStop(tk, back) {
      const w = W(), px = price_(tk);
      jCard({ tag: NAME, iconSrc: E("1f6d1"), title: `Stop-loss on ${tk}`, lead: `Now ${px2(px)}. It sells everything if it drops to your stop (checked each quarter).`, rows: [], choices: [
        ...[0.05, 0.1, 0.2].map((d) => [`Stop at -${d * 100}% (${px2(px * (1 - d))})`, () => { w.stop[tk] = px * (1 - d); back(); }]),
        ...(w.stop[tk] ? [["Remove stop", () => { delete w.stop[tk]; back(); }]] : []), ["Back", back] ] });
    }

    function overview(tk, back) {
      const c = co(tk), f = W().fin[tk];
      open_(c.n, back);
      const age = state.age - (c.founded ? 0 : 0);
      sList.innerHTML = sec("Overview") + pieceRows([["Name", esc(c.n) + ` (${tk})`], ["Industry", SECN[c.sec] || c.sec], ["Headquarters", esc(c.hq)], ["Founded", String(c.founded)], ["Market cap", big(mcap(tk))], ["Share price", px2(price_(tk))], ["Shares", (c.sh).toFixed(0) + "M"], ["Dividend yield", ((c.div || 0) * 100).toFixed(1) + "%"]]) +
        sec("Business history") + row("wo", E("1f3e2"), esc(c.blurb || "A company."), `Founded in ${c.founded} in ${esc(c.hq)}. Led by ${esc(c.ceo)}.`, false, " ");
    }
    function financials(tk, mode, back) {
      const w = W(), c = co(tk), f = w.fin[tk];
      const annual = mode === "a";
      const q = f.q.length ? f.q : [{ rev: f.rev / 4, ni: f.rev / 4 * f.m }];
      const rev = annual ? f.rev : q.reduce((n, x) => n + x.rev, 0) / q.length;
      const ni = annual ? f.rev * f.m : q.reduce((n, x) => n + x.ni, 0) / q.length;
      const assets = f.rev * (c.reit ? 6 : 1.3), liab = assets * (c.reit ? 0.5 : 0.25 + (1 - Math.min(1, f.m * 4)) * 0.2), cashflow = ni * 0.95 - rev * 0.03;
      const M = 1e6;
      open_("Financials · " + tk, back);
      sList.innerHTML = row("wfA", E("1f4cb"), annual ? "Annual (selected)" : "Show annual", "Full-year figures", false, " ") + row("wfQ", E("1f4cb"), annual ? "Show quarterly" : "Quarterly (selected)", "Average of the last quarters", false, " ") +
        sec(annual ? "Annual statement" : "Quarterly statement") + pieceRows([["Revenue", big(rev * M)], ["Net income", big(ni * M)], ["Expenses", big((rev - ni) * M)], ["Total assets", big(assets * M)], ["Total liabilities", big(liab * M)], ["Equity", big((assets - liab) * M)], ["Cash flow", big(cashflow * M)], ["Net margin", ((f.m || 0) * 100).toFixed(1) + "%"], ["EPS", "$" + (ni * M / ((c.sh || 1) * M) * (annual ? 1 : 4)).toFixed(2)]]);
      click("wfA", () => financials(tk, "a", back)); click("wfQ", () => financials(tk, "q", back));
    }
    function performance(tk, back) {
      const w = W(), c = co(tk), f = w.fin[tk], h = w.hist[tk] || [];
      const first = h[0] || price_(tk), growth = h.length > 1 ? price_(tk) / first - 1 : 0;
      const stab = Math.max(0, 100 - (c.v || 0.3) * 110 - (f.m < 0.04 ? 15 : 0));
      const proj = f.rev * (1 + f.g), projNi = proj * f.m;
      open_("Performance · " + tk, back);
      sList.innerHTML = sec("History") + pieceRows([["Price change (last " + h.length + " quarters)", pct(growth)], ["Revenue growth (est.)", pct(f.g)], ["Price now", px2(price_(tk))]]) +
        sec("Profitability & stability") + pieceRows([["Net margin", (f.m * 100).toFixed(1) + "%"], ["Stability score", stab.toFixed(0) + "/100"], ["Volatility", ((c.v || 0.3) * 100).toFixed(0) + "%"]]) +
        sec("Projection (next year)") + pieceRows([["Projected revenue", big(proj * 1e6)], ["Projected net income", big(projNi * 1e6)], ["Outlook", f.g > 0.1 ? "Strong" : f.g > 0.03 ? "Steady" : f.g > -0.01 ? "Flat" : "Declining"]]);
    }
    function management(tk, back) {
      const w = W(), c = co(tk), f = w.fin[tk];
      const perf = clampN(50 + f.g * 150 + f.m * 60 + (w.px[tk] / (w.hist[tk][0] || 1) - 1) * 30, 0, 100);
      open_("Management · " + tk, back);
      sList.innerHTML = sec("Leadership") + pieceRows([["CEO", esc(c.ceo)], ["In charge since", c.ceoSince ? "age " + c.ceoSince : "founding era"], ["CEO performance", perf.toFixed(0) + "/100"], ["Board", perf > 60 ? "Supportive" : perf > 40 ? "Watching" : "Under pressure"]]) +
        sec("Corporate decisions") + ((w.diary[tk] || []).length ? w.diary[tk].map((d, i) => row("wd" + i, E("1f4dd"), esc(d.t), `Age ${d.a}`, false, " ")).join("") : row("wd0", E("1f4dd"), "No notable decisions", "", false, " "));
    }
    function coNews(tk, back) {
      const d = W().diary[tk] || [];
      open_("News · " + tk, back);
      sList.innerHTML = d.length ? d.map((x, i) => row("wn" + i, E("1f4f0"), esc(x.t), `Age ${x.a}`, false, " ")).join("") : sec("Nothing yet");
    }
    function portfolio() {
      const w = W();
      const pos = Object.entries(w.pos).sort((a, b) => b[1].sh * price_(b[0]) - a[1].sh * price_(a[0]));
      open_("Portfolio", main);
      sList.innerHTML = sec(`Stocks · ${fm(posVal())}`) + (pos.length ? pos.map(([tk, p], i) => row("wp" + i, E("1f4ca"), `${tk} · ${esc(co(tk).n)}`, `${fm(p.sh * price_(tk))} · ${pct(p.sh * price_(tk) / Math.max(1, p.cost) - 1)}${w.stop[tk] ? " · stop" : ""}`, false, CHEV_())).join("") : row("wp0", E("1f4ca"), "No stocks", "Buy something in the Stock Market", false, " ")) +
        sec("Shorts") + (Object.keys(w.short).length ? Object.entries(w.short).map(([tk, s], i) => row("wq" + i, E("1f4c9"), `${tk} short`, `P/L ${fm((s.entry - price_(tk)) * s.sh)}`, false, CHEV_())).join("") : row("wq0", E("1f4c9"), "No shorts", "", false, " ")) +
        sec("Other") + pieceRows([["Commodities", fm(cmdVal())], ["Entertainment & startups", fm(entVal())], ["Pre-IPO", fm(preVal())], ["Dividends received", fm(w.divs || 0)], ["Fees & interest paid", fm(w.fees)], ["Taxes paid", fm(w.taxPaid)], ["Realized P/L", fm(w.realized)]]);
      pos.forEach(([tk], i) => click("wp" + i, () => company(tk, portfolio)));
      Object.keys(w.short).forEach((tk, i) => click("wq" + i, () => company(tk, portfolio)));
    }
    function commodities() {
      const w = W();
      list("Commodities", [...CMD.values()].map((c) => ({ id: c.id, icon: E(c.kind === "ag" ? "1f69c" : c.kind === "energy" ? "26fd" : "1f48e"), t: `${c.n} · $${w.cmd[c.id].toFixed(2)}/${c.unit}`, s: `${pct(((w.cmdH[c.id] || [])[w.cmdH[c.id].length - 2] ? w.cmd[c.id] / w.cmdH[c.id][w.cmdH[c.id].length - 2] - 1 : 0))}${w.hold[c.id] ? ` · you hold ${w.hold[c.id].u.toFixed(0)} ${c.unit}s (${fm(w.hold[c.id].u * w.cmd[c.id])})` : ""}` })), (id) => {
        const c = CMD.get(id);
        jCard({ tag: NAME, iconSrc: E("1f69c"), title: c.n, lead: `${c.blurb} Price $${w.cmd[id].toFixed(2)} per ${c.unit}.`, rows: [], choices: [
          ...[10000, 100000, 1000000].map((a) => [`Buy ${fm(a)}`, () => { const r = buyCmd(id, a); card(r.err ? "Can't do it" : "Bought", r.err || `You bought ${c.n}.`, [], commodities); }]),
          ...(w.hold[id] ? [["Sell all", () => { const r = sellCmd(id, 1); card("Sold", `You netted ${fm(r.net)}.`, [["Gain", fm(r.gain)]], commodities); }]] : []), ["Back", commodities] ] });
      }, main);
    }
    function entertainment() {
      const w = W();
      const items = A.entertainment.map((e) => ({ id: e.id, icon: E(e.type === "movie" ? "1f3ac" : e.type === "series" ? "1f4fa" : e.type === "reality" ? "1f3a5" : e.type === "news" ? "1f4f0" : e.type === "influencer" ? "1f4f1" : "1f4bb"), t: `${esc(e.n)} (${e.type})`, s: `Min ${fm(e.min)} · risk ${(e.risk * 100).toFixed(0)}% · up to ${e.upside}x · ${e.years}y${w.ent.some((x) => x.id === e.id) ? " · invested" : ""}` }));
      list("Entertainment", items, (id) => {
        const e = A.entertainment.find((x) => x.id === id);
        jCard({ tag: NAME, iconSrc: E("1f3ac"), title: e.n, lead: `${e.blurb} Minimum ${fm(e.min)}, result in about ${e.years} year${e.years > 1 ? "s" : ""}. If it fails you may lose everything.`, rows: [], choices: [
          [`Invest ${fm(e.min)}`, () => { if (cashU() < e.min) return card("Can't do it", "Not enough cash.", [], entertainment); spendU(e.min); w.ent.push({ id: e.id, inv: e.min, left: e.years }); card("Invested", `You're in. Results in ${e.years} year${e.years > 1 ? "s" : ""}.`, [], entertainment); }],
          [`Invest ${fm(e.min * 3)}`, () => { if (cashU() < e.min * 3) return card("Can't do it", "Not enough cash.", [], entertainment); spendU(e.min * 3); w.ent.push({ id: e.id, inv: e.min * 3, left: e.years }); card("Invested", `A bigger bet. Results in ${e.years} year${e.years > 1 ? "s" : ""}.`, [], entertainment); }], ["Back", entertainment] ] });
      }, main);
    }
    function ipoScreen() {
      const w = W();
      const items = [];
      for (const i of w.ipos || []) { const p = PRIV.get(i.tk); items.push({ id: "i:" + i.tk, icon: E("1f514"), t: `IPO: ${esc(p.n)} (${i.tk})`, s: `Offer ${px2(i.offer)} · buzz ${i.hot > 1.2 ? "hot" : i.hot > 0.9 ? "warm" : "cold"}` }); }
      for (const [tk, p] of Object.entries(w.pre)) items.push({ id: "p:" + tk, icon: E("1f512"), t: `Pre-IPO held: ${tk}`, s: `${p.sh.toFixed(0)} shares at ${px2(p.px)}`, dis: true });
      for (const p of PRIV.values()) if (!w.listed[p.tk] && !w.pre[p.tk] && !(w.ipos || []).some((i) => i.tk === p.tk)) items.push({ id: "q:" + p.tk, icon: E("1f512"), t: `Pre-IPO: ${esc(p.n)} (${p.tk})`, s: `Est. ${px2(p.px * 0.7)} per share · private, locked until it lists` });
      list("IPOs & Pre-IPO", items.slice(0, 40), (id) => {
        const [k, tk] = id.split(":"), p = PRIV.get(tk);
        if (k === "i") {
          const i = (w.ipos || []).find((x) => x.tk === tk);
          if (!i) return ipoScreen();
          return jCard({ tag: NAME, iconSrc: E("1f514"), title: `${p.n} IPO`, lead: `${p.blurb} Offer ${px2(i.offer)}/share. Hot offerings can pop on day one, cold ones can slide. If you buy a majority later, you call the shots.`, rows: [], choices: [
            ...[10000, 100000, 1000000].map((a) => [`Subscribe ${fm(a)}`, () => { if (cashU() < a * 1.005) return card("Can't do it", "Not enough cash.", [], ipoScreen); spendU(a * 1.005); w.fees += a * 0.005; const pos = ((w.sub ||= {})[tk] ||= { sh: 0, cost: 0 }); pos.sh += a / i.offer; pos.cost += a; i.mine = (i.mine || 0) + a / i.offer; card("Subscribed", `You'll get ${(a / i.offer).toFixed(0)} shares when it lists (when the year ends).`, [], ipoScreen); }]),
            ["Back", ipoScreen] ] });
        }
        if (k === "q") {
          if (!p) return ipoScreen();
          return jCard({ tag: NAME, iconSrc: E("1f512"), title: `${p.n} (pre-IPO)`, lead: `${p.blurb} You buy at a discount before it lists, but the shares are locked and it may never go public. Est. ${px2(p.px * 0.7)}/share.`, rows: [], choices: [
            ...[50000, 250000, 1000000].map((a) => [`Invest ${fm(a)}`, () => { if (cashU() < a) return card("Can't do it", "Not enough cash.", [], ipoScreen); spendU(a); const e = (w.pre[tk] ||= { sh: 0, px: p.px * 0.7, yrs: 0 }); e.sh += a / (p.px * 0.7); card("Invested", "Locked in. Watch the IPO list.", [], ipoScreen); }]), ["Back", ipoScreen] ] });
        }
      }, main);
    }
    function startups() {
      const w = W();
      const items = (w.startups || []).map((s) => ({ id: s.n, icon: E("1f680"), t: esc(s.n) + ` (${SECN[s.ind] || s.ind})`, s: `Asks ${fm(s.ask)} · ${esc(s.pitch).slice(0, 70)}` }));
      for (const s of w.su) items.push({ id: "my:" + s.n, icon: E("1f4bc"), t: `In your book: ${esc(s.n)}`, s: `Invested ${fm(s.inv)} · year ${s.yrs}`, dis: true });
      list("Startups", items, (id) => {
        const s = (w.startups || []).find((x) => x.n === id);
        if (!s) return startups();
        const val = s.ask * 4;
        const score = evalStartup(s);
        const seen = w.surveyed[s.n];
        jCard({ tag: NAME, iconSrc: E("1f680"), title: s.n, lead: `${s.pitch} Founder ${s.founder}, team of ${s.team}. Asking ${fm(s.ask)} for ${(s.ask / val * 100).toFixed(0)}% equity (valuation ${fm(val)}).${seen ? ` Your evaluation: revenue ${fm(s.rev)}/yr, assets ${fm(s.assets)}, burn ${fm(s.burn)}/yr, market potential ${s.mkt}/100, projected growth ${(s.growth * 100).toFixed(0)}%. Rating: ${score >= 70 ? "A" : score >= 55 ? "B" : score >= 40 ? "C" : "D"} (${score}/100).` : " Not evaluated yet."}`, rows: [], choices: [
          ["Evaluate (analysts, free)", () => { w.surveyed[s.n] = true; startups(); setTimeout(() => document.getElementById("wl0") && 0, 0); card("Evaluation done", `Revenue ${fm(s.rev)}, assets ${fm(s.assets)}, burn ${fm(s.burn)}/yr, market ${s.mkt}/100, growth ${(s.growth * 100).toFixed(0)}%. Rating ${score >= 70 ? "A" : score >= 55 ? "B" : score >= 40 ? "C" : "D"} (${score}/100).`, [], startups); }],
          [`Invest ${fm(s.ask)} for equity`, () => { if (cashU() < s.ask) return card("Can't do it", "Not enough cash.", [], startups); spendU(s.ask); w.su.push({ n: s.n, inv: s.ask, score, yrs: 0, pct: s.ask / val }); w.startups = w.startups.filter((x) => x.n !== s.n); card("Funded", `You own ${(s.ask / val * 100).toFixed(0)}% of ${s.n}. Startups mostly fail, a few explode.`, [], startups); }],
          ["Pass", startups] ] });
      }, main);
    }
    function evalStartup(s) {
      const v = (Math.min(1, s.rev / 800000) * 20) + (Math.min(1, s.assets / 1200000) * 10) + (s.mkt * 0.3) + (Math.min(1, s.growth / 1.5) * 25) + (Math.max(0, 1 - s.burn / Math.max(1, s.rev + s.ask)) * 15);
      return Math.round(clampN(v, 5, 98));
    }
    function leverage() {
      const w = W();
      open_("Margin & Loans", main);
      const cap = Math.max(0, posVal() * 0.5 - w.loan - w.margin);
      sList.innerHTML = sec("Status") + pieceRows([["Portfolio value", fm(posVal())], ["Margin debt", `${fm(w.margin)} at ${(w.rate + 3).toFixed(1)}%`], ["Stock-backed loan", `${fm(w.loan)} at ${(w.rate + 2).toFixed(1)}%`], ["Safe borrowing room", fm(cap)]]) +
        sec("Use your stocks as collateral") + row("wlB", E("1f3e6"), "Borrow against your portfolio", "Cash without selling, so no capital gains tax. Interest runs each quarter.", false, CHEV_()) +
        row("wlR", E("1f4b5"), "Repay loan", w.loan > 0 ? `Owe ${fm(w.loan)}` : "No loan", w.loan <= 0, CHEV_()) + row("wlM", E("1f4b5"), "Repay margin", w.margin > 0 ? `Owe ${fm(w.margin)}` : "No margin debt", w.margin <= 0, CHEV_());
      click("wlB", () => jCard({ tag: NAME, iconSrc: E("1f3e6"), title: "Borrow", lead: `The bank lends up to 50% of your stock value (${fm(cap)} left). If your debt grows too big compared to your stocks, they sell for you.`, rows: [], choices: [...[0.25, 0.5, 1].map((f) => [`Borrow ${fm(cap * f)}`, () => { const r = borrow(cap * f); card(r.err ? "Can't do it" : "Loan paid out", r.err || `${fm(cap * f)} landed in your account. No sale, no tax.`, [], leverage); }]), ["Back", leverage]] }));
      click("wlR", () => { const r = repay("loan", w.loan); card(r.err ? "Can't do it" : "Repaid", r.err || `You repaid ${fm(r.a)}.`, [], leverage); });
      click("wlM", () => { const r = repay("margin", w.margin); card(r.err ? "Can't do it" : "Repaid", r.err || `You repaid ${fm(r.a)}.`, [], leverage); });
    }
    function newsScreen() {
      const w = W();
      open_("Market News", main);
      sList.innerHTML = w.news.length ? w.news.map((n, i) => row("wnw" + i, E("1f4f0"), esc(n.t), `Age ${n.a}, Q${n.q}${n.tk ? " · " + n.tk : ""}`, false, n.tk && co(n.tk) ? CHEV_() : " ")).join("") : sec("Quiet so far");
      w.news.forEach((n, i) => n.tk && co(n.tk) && click("wnw" + i, () => company(n.tk, newsScreen)));
    }
    function macroScreen() {
      const w = W();
      open_("Economy", main);
      sList.innerHTML = sec("Now") + pieceRows([["Inflation", w.infl.toFixed(1) + "%"], ["Interest rate", w.rate.toFixed(2) + "%"], ["Market mood", String(Math.round(w.mood))], ["Regime", w.regime]]) + sec("Recent events") + (w.mac.length ? w.mac.map((m, i) => row("wm" + i, E("1f310"), esc(m.t), esc(m.l), false, " ")).join("") : row("wm0", E("1f310"), "Calm waters", "", false, " "));
    }

    // ---------------------------------------------------------------- IPOs: al cerrar el año las suscripciones se listan
    const origYear = yearEnd;
    function ipoSettle() {
      const w = W();
      for (const i of w.ipos || []) {
        if (!i.mine && rnd() > 0.6) continue;
        listCompany(i.tk, false);
        i.mine && sfx("ach");
        const mine = w.sub && w.sub[i.tk];
        if (mine) { const pos = (w.pos[i.tk] ||= { sh: 0, cost: 0 }); pos.sh += mine.sh; pos.cost += mine.cost; delete w.sub[i.tk]; }
      }
    }
    function yearly() {
      if (!state.ws || !state.ws.on) return;
      try { ipoSettle(); origYear(); } catch (e) { console.warn("[wall-street] year", e); }
    }

    // ---------------------------------------------------------------- Special Careers y año
    const origOSC = openSpecialCareers;
    openSpecialCareers = function () {
      const r = origOSC.apply(this, arguments);
      try {
        if (document.getElementById("spWS")) return r;
        const w = state.ws;
        const sub = w && w.on ? `Net worth ${fm(netWorthU())} · ${w.regime}` : "Trade stocks, short, margin, IPOs and startups. Build a conglomerate.";
        const html = `<div class="row sp-pack" id="spWS"><img src="${ICON}" alt=""><div class="t"><b>${NAME}</b><span>${sub}</span></div>${CHEV_()}</div>`;
        const first = sList.querySelector(".sp-pack");
        first ? first.insertAdjacentHTML("beforebegin", html) : sList.insertAdjacentHTML("beforeend", html);
        document.getElementById("spWS").onclick = () => (typeof play === "function" && play("choice"), openWS());
      } catch (e) { console.warn("[wall-street] menu", e); }
      return r;
    };
    function openWS() {
      if (state.prison) return notice(NAME, "You can't trade from prison.", null, !0);
      if (state.age < 18) return notice(NAME, "You need to be 18 or older to open a brokerage account.", null, !0);
      W();
      if (!W().ipos.length && W().ipoY < 0) newIpos(W());
      if (!(W().startups || []).length) newStartups(W());
      main();
    }
    document.getElementById("ageBtn").addEventListener("click", () => setTimeout(yearly, 0));
    window.FL_WS = { sfx, W, co, allTk, price_, mcap, own, buy, sell, cover, openShort, fm, big, px2, pct, esc, row, sec, pc, click, open_, card, list, E, cashU, spendU, gainU, netWorthU, posVal, pushNews, diary, SECN, SECTORS, main, openWS, company, listCompany, stepQuarter, yearEnd: origYear, evalStartup, clampN, rnd, ri, pick, gauss, queue, PRIV, BASE, A, N, R, CHEV_, TAX, FEE };
    console.log("[wall-street] loaded");
  }
})();
