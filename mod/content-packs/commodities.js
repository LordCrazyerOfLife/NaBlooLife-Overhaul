/* [mod] Metals & Minerals market (commodities.js).
 * Assets -> "Metals & Minerals": buy and sell gold, silver, platinum, palladium, copper, lithium and uranium.
 * Past prices follow real yearly averages (approximate; gold/silver/copper share the game's own ORE_PRICE tables).
 * From 2027 on prices are simulated with a long-run upward drift (inflation + scarcity), real volatility, yearly
 * news and rare macro shocks (crisis, inflation spike, industrial boom). The simulated years are written into
 * ORE_PRICE too, so the old Vault / Bullion Dealer (openMetals) sees the same prices.
 * State: state.cmd = { sim: {key: {year: price}}, news: {year: [{k, t}]}, hold: {key: {u, cost}}, last }  (JSON only).
 * API: FL_CMD.open(), FL_CMD.price(key, year), FL_CMD.ensure(), FL_CMD.worth(), FL_CMD.buy(key, usd), FL_CMD.sell(key, fraction).
 */
(() => {
  "use strict";
  if (window.FL_CMD) return;

  const rnd = Math.random;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) / 0.58;
  const ch = (p) => rnd() < p;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const usdf = (n) => (typeof usd === "function" ? usd(n) : "$" + Math.round(n).toLocaleString("en-US"));
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const snd = (n) => { try { typeof play === "function" && play(n); } catch {} };
  const warn = (w, e) => console.warn("[cmd] " + w, e);
  const yearNow = () => (Number(state.birthYear) || 2000) + (Number(state.age) || 0);
  const oldEra = () => state.era === "1800s";
  const note = (t, b, cb) => { try { notice(t, b, cb || null, true); } catch {} };
  const LAST_TABLE = 2026;

  // key, name, icon, unit, drift (log/yr), volatility, first year offered, table (own) or null (ORE_PRICE[key])
  const C = [
    { k: "gold", n: "Gold", ic: "mining/gold-bar.png", u: "oz", dr: 0.055, vo: 0.11, from: 1975, why: "a safe haven when people are scared" },
    { k: "silver", n: "Silver", ic: "mining/silver-bar.png", u: "oz", dr: 0.06, vo: 0.22, from: 1975, why: "half precious, half industrial" },
    { k: "platinum", n: "Platinum", ic: "mining/tin-bar.png", u: "oz", dr: 0.045, vo: 0.18, from: 1990, why: "catalytic converters and jewelry",
      t: [[1990, 460], [1995, 425], [2000, 544], [2005, 897], [2008, 1570], [2010, 1610], [2012, 1550], [2014, 1385], [2016, 990], [2018, 880], [2020, 880], [2021, 1090], [2022, 960], [2023, 970], [2024, 960], [2025, 1300], [2026, 1500]] },
    { k: "palladium", n: "Palladium", ic: "mining/iron-bar.png", u: "oz", dr: 0.03, vo: 0.27, from: 1990, why: "gasoline car exhaust systems",
      t: [[1990, 120], [1995, 140], [1999, 360], [2001, 600], [2003, 200], [2008, 350], [2010, 525], [2014, 800], [2016, 600], [2018, 1000], [2019, 1500], [2020, 2200], [2021, 2400], [2022, 2100], [2023, 1330], [2024, 1000], [2025, 1050], [2026, 1150]] },
    { k: "copper", n: "Copper", ic: "mining/copper-bar.png", u: "lb", dr: 0.045, vo: 0.17, from: 1980, why: "wires, motors and everything electric" },
    { k: "lithium", n: "Lithium", ic: "emoji/1f9ea.png", u: "tonne", dr: 0.07, vo: 0.4, from: 1990, why: "batteries for phones and cars",
      t: [[1990, 1500], [2000, 1500], [2005, 2200], [2010, 4000], [2015, 6500], [2017, 14000], [2019, 12000], [2020, 7000], [2021, 17000], [2022, 70000], [2023, 30000], [2024, 11000], [2025, 9500], [2026, 12000]] },
    { k: "uranium", n: "Uranium", ic: "mining/sulfur.png", u: "lb", dr: 0.065, vo: 0.28, from: 1990, why: "fuel for nuclear power",
      t: [[1990, 9], [2000, 8], [2003, 10], [2005, 30], [2007, 90], [2008, 60], [2010, 45], [2014, 35], [2016, 25], [2018, 25], [2020, 30], [2022, 50], [2023, 65], [2024, 85], [2025, 72], [2026, 80]] },
  ];
  const BY = Object.fromEntries(C.map((c) => [c.k, c]));
  const TABLE = {};
  const BASE = {};
  let ready = false;

  function init() {
    if (ready) return true;
    if (!window.ORE_PRICE || typeof window.priceAt !== "function") return false;
    C.forEach((c) => { TABLE[c.k] = c.t || window.ORE_PRICE[c.k]; BASE[c.k] = TABLE[c.k] ? TABLE[c.k].length : 0; });
    ready = C.every((c) => TABLE[c.k] && TABLE[c.k].length);
    return ready;
  }
  const S = () => {
    if (!state.cmd || typeof state.cmd !== "object") state.cmd = {};
    const s = state.cmd;
    if (!s.sim) s.sim = {};
    if (!s.news) s.news = {};
    if (!s.hold) s.hold = {};
    if (s.last == null) s.last = LAST_TABLE;
    C.forEach((c) => { if (!s.sim[c.k]) s.sim[c.k] = {}; });
    return s;
  };
  // write this life's simulated years into the (shared) tables; drop any left over from another save
  function sync() {
    if (!init()) return false;
    const s = S();
    C.forEach((c) => {
      const arr = TABLE[c.k];
      arr.length = BASE[c.k];
      Object.keys(s.sim[c.k]).map(Number).sort((a, b) => a - b).forEach((y) => { if (y > arr[arr.length - 1][0]) arr.push([y, s.sim[c.k][y]]); });
    });
    return true;
  }
  const lastPoint = (k) => TABLE[k][BASE[k] - 1][1]; // last REAL table value, never a simulated one from another life
  const NEWS = {
    up: ["{n} jumps on strong demand", "Supply worries push {n} higher", "{n} hits a multi-year high", "A big buyer stocks up on {n}"],
    down: ["{n} slides as demand cools", "A new mine floods the market with {n}", "{n} falls on a stronger dollar", "Investors dump {n}"],
  };
  const MACRO = [
    { t: "Financial crisis: investors run to gold while factories slow", f: { gold: 0.22, silver: 0.05, platinum: -0.2, palladium: -0.25, copper: -0.25, lithium: -0.3, uranium: -0.08 }, p: 0.03 },
    { t: "Inflation spike lifts every hard asset", f: { gold: 0.15, silver: 0.2, platinum: 0.12, palladium: 0.1, copper: 0.12, lithium: 0.1, uranium: 0.1 }, p: 0.03 },
    { t: "Global industrial boom, factories can not get enough metal", f: { gold: -0.04, silver: 0.1, platinum: 0.15, palladium: 0.12, copper: 0.22, lithium: 0.25, uranium: 0.1 }, p: 0.03 },
    { t: "Nuclear power wave: countries restart reactors", f: { uranium: 0.35, copper: 0.05 }, p: 0.02 },
    { t: "Battery glut: too many lithium mines opened at once", f: { lithium: -0.35, copper: -0.03 }, p: 0.02 },
  ];
  function simYear(y) {
    const s = S();
    const news = [];
    const macro = MACRO.filter((m) => ch(m.p));
    macro.forEach((m) => news.push({ k: "*", t: m.t }));
    C.forEach((c) => {
      const prev = s.sim[c.k][y - 1] != null ? s.sim[c.k][y - 1] : lastPoint(c.k);
      let r = c.dr + c.vo * gauss() * 0.7;
      macro.forEach((m) => { if (m.f[c.k]) r += m.f[c.k]; });
      let ev = 0;
      if (ch(0.1)) { ev = (rnd() < 0.55 ? 1 : -1) * (0.08 + rnd() * 0.18); r += ev; }
      r = cl(r, -0.45, 0.8);
      const p = Math.max(prev * 0.35, prev * Math.exp(r));
      s.sim[c.k][y] = Math.round(p * 1000) / 1000;
      if (ev) news.push({ k: c.k, t: NEWS[ev > 0 ? "up" : "down"][Math.floor(rnd() * 4)].replace("{n}", c.n) });
    });
    s.news[y] = news;
  }
  function ensure() {
    if (!init()) return false;
    const s = S();
    const y = yearNow();
    const limit = Math.min(y, LAST_TABLE + 80);
    if (s.last < LAST_TABLE) s.last = LAST_TABLE;
    while (s.last < limit) { s.last++; simYear(s.last); }
    sync();
    return true;
  }
  const price = (k, y) => { if (!init()) return 0; return window.priceAt(TABLE[k], y == null ? yearNow() : y); };
  const avail = (c) => !oldEra() && yearNow() >= c.from && !(c.k === "gold" && state.country === "us" && yearNow() >= 1934 && yearNow() <= 1974);
  const worth = () => { const s = S(); const y = yearNow(); return Object.keys(s.hold).reduce((t, k) => (BY[k] && s.hold[k].u > 0 ? t + s.hold[k].u * price(k, y) * 0.99 : t), 0); };
  const paid = () => { const s = S(); return Object.keys(s.hold).reduce((t, k) => t + (s.hold[k].u > 0 ? s.hold[k].cost : 0), 0); };
  const fmtU = (c, u) => (u >= 100 ? u.toFixed(0) : u >= 1 ? u.toFixed(2) : u.toFixed(4)) + " " + c.u;
  const pct = (a) => `<span style="color:${a >= 0 ? "#2e9a45" : "#c62828"};font-weight:800">${a >= 0 ? "▲" : "▼"} ${Math.abs(a * 100).toFixed(1)}%</span>`;
  const unitPrice = (c, v) => (v >= 1000 ? usdf(Math.round(v)) : v >= 10 ? usdf(Math.round(v * 100) / 100) : "$" + v.toFixed(2));

  function buy(k, amt) {
    const c = BY[k];
    if (!c || !ensure()) return { ok: false, why: "Market closed." };
    if (state.age < 18) return { ok: false, why: "You need to be 18 to open a commodities account." };
    if (!avail(c)) return { ok: false, why: c.n + " is not available to buy right now." };
    amt = Math.floor(Number(amt) || 0);
    if (amt <= 0) return { ok: false, why: "Nothing to buy." };
    if ((Number(state.money) || 0) < amt) return { ok: false, why: "You do not have enough cash." };
    const p = price(k) * 1.01;
    const u = amt / p;
    state.money -= amt;
    const h = S().hold;
    if (!h[k]) h[k] = { u: 0, cost: 0 };
    h[k].u += u; h[k].cost += amt;
    try { renderStats(); } catch {}
    return { ok: true, u, p };
  }
  function sell(k, frac) {
    const c = BY[k];
    const h = S().hold[k];
    if (!c || !h || !(h.u > 0) || !ensure()) return { ok: false, why: "You hold none." };
    frac = cl(Number(frac) || 0, 0, 1);
    const u = h.u * frac;
    const got = Math.round(u * price(k) * 0.99);
    if (frac < 1 && got < 1) return { ok: false, why: "That amount is worth less than $1. Pick a larger amount." };
    const costPart = h.cost * frac;
    h.u -= u; h.cost -= costPart;
    if (h.u < 1e-9) { h.u = 0; h.cost = 0; }
    state.money = (Number(state.money) || 0) + got;
    try { renderStats(); } catch {}
    return { ok: true, got, gain: got - costPart, u };
  }

  // ------------------------------------------------------------------ screens
  const openScreen = (title, back) => {
    if (typeof screen === "undefined" || typeof sList === "undefined") return false;
    sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
    sBack.onclick = back;
    sList.scrollTop = 0;
    return true;
  };
  const row = (id, ic, t, s) => `<div class="row" data-n="${id}"><img src="${ic}" alt="" style="object-fit:contain"><div class="t"><b>${esc(t)}</b><span>${s}</span></div>${chev()}</div>`;
  const wire = (map) => sList.querySelectorAll("[data-n]").forEach((el) => { el.onclick = () => { snd("choice"); const f = map[el.dataset.n]; if (f) f(); }; });
  const infl = () => (typeof window.inflFx === "function" ? window.inflFx() : 1);

  function open() {
    if (!ensure()) return note("Metals & Minerals", "The market is not ready yet. Try again in a moment.");
    if (!openScreen("METALS & MINERALS", () => (typeof openAssets === "function" ? openAssets() : screen.classList.remove("open")))) return;
    const y = yearNow();
    const s = S();
    const w = worth(), p0 = paid();
    let h = `<div class="sec">Your account</div><div class="row"><img src="mining/gold-bars.png" alt=""><div class="t"><b>Holdings worth ${usdf(w)}</b><span>${p0 > 0 ? "You paid " + usdf(p0) + " · " + pct(w / p0 - 1) : "You do not own any metals or minerals yet"}</span></div></div>`;
    const nw = (s.news[y] || []).concat([]);
    if (nw.length) h += `<div class="sec">News in ${y}</div>` + nw.map((x) => `<div class="row"><img src="emoji/1f4c8.png" alt=""><div class="t"><b>${esc(x.t)}</b><span>${x.k === "*" ? "The whole market" : esc(BY[x.k].n)}</span></div></div>`).join("");
    h += `<div class="sec">Market · prices in ${y}</div>`;
    C.filter((c) => y >= c.from || oldEra() === false).forEach((c) => {
      if (!avail(c)) return;
      const a = price(c.k, y), b = price(c.k, y - 1), f = price(c.k, y - 5);
      const hd = s.hold[c.k] && s.hold[c.k].u > 0 ? ` · you hold ${fmtU(c, s.hold[c.k].u)}` : "";
      h += row(c.k, c.ic, c.n, `${unitPrice(c, a)} per ${c.u} · ${pct(a / b - 1)} this year · ${pct(a / f - 1)} in 5 years${hd}`);
    });
    if (typeof window.openMetals === "function" && y >= 1975) h += `<div class="sec">Physical</div>` + row("vault", "mining/gold-bars.png", "Bullion Dealer", "Buy coins and bars to keep in your vault");
    h += `<div class="mm-foot" style="padding:10px 14px">Past prices are approximate yearly averages. Future prices are a simulation: they tend to rise over the years with inflation and demand, but they swing and can crash. Buying costs 1% over the market price, selling 1% under.</div>`;
    sList.innerHTML = h;
    const map = { vault: () => window.openMetals(open) };
    C.forEach((c) => (map[c.k] = () => detail(c.k)));
    wire(map);
  }
  function series(k, y) {
    const a = [];
    for (let i = Math.max(1, 12); i >= 0; i--) a.push(price(k, y - i));
    return a;
  }
  function detail(k) {
    const c = BY[k];
    ensure();
    if (!openScreen(c.n.toUpperCase(), open)) return;
    const y = yearNow(), s = S();
    const a = price(k, y), b = price(k, y - 1), f = price(k, y - 5);
    const hd = s.hold[k] && s.hold[k].u > 0 ? s.hold[k] : null;
    let h = `<div class="sec">${esc(c.n)} · ${y}</div><div class="row"><img src="${c.ic}" alt="" style="object-fit:contain"><div class="t"><b>${unitPrice(c, a)} per ${c.u}</b><span>${pct(a / b - 1)} this year · ${pct(a / f - 1)} in 5 years · ${esc(c.why)}</span></div></div>`;
    if (window.INVEST && INVEST.chart) { try { h += `<div style="padding:4px 10px 8px">${INVEST.chart(series(k, y), c.n + " · 12-Year Price per " + c.u)}</div>`; } catch (e) { warn("chart", e); } }
    const news = (s.news[y] || []).filter((x) => x.k === k || x.k === "*");
    if (news.length) h += news.map((x) => `<div class="row"><img src="emoji/1f4c8.png" alt=""><div class="t"><b>${esc(x.t)}</b><span>News in ${y}</span></div></div>`).join("");
    if (hd) {
      const val = hd.u * a * 0.99;
      h += `<div class="sec">You hold</div><div class="row"><div class="t"><b>${fmtU(c, hd.u)} · worth ${usdf(val)}</b><span>You paid ${usdf(hd.cost)} · ${pct(val / hd.cost - 1)}</span></div></div>`;
    }
    const f1 = infl();
    const amts = [1000, 5000, 25000, 100000].map((v) => Math.round((v * f1) / 100) * 100);
    h += `<div class="sec">Buy</div>` + amts.map((v, i) => row("b" + i, c.ic, "Buy " + usdf(v), "About " + fmtU(c, v / (a * 1.01)))).join("");
    const cash = Math.floor(Number(state.money) || 0);
    if (cash >= 100) h += row("ball", c.ic, "Buy with all your cash", usdf(cash));
    if (hd) h += `<div class="sec">Sell</div>` + [["s25", "Sell 25%", 0.25], ["s50", "Sell half", 0.5], ["s100", "Sell everything", 1]].map(([id, t, fr]) => row(id, "emoji/1f4b0.png", t, "About " + usdf(hd.u * fr * a * 0.99))).join("");
    sList.innerHTML = h;
    const map = {};
    const doBuy = (amt) => { const r = buy(k, amt); if (!r.ok) return note(c.n, r.why, () => detail(k)); try { say("I bought " + usdf(amt) + " of " + c.n.toLowerCase() + "."); } catch {} note(c.n, `You bought ${fmtU(c, r.u)} for ${usdf(amt)}.`, () => detail(k)); };
    amts.forEach((v, i) => (map["b" + i] = () => doBuy(v)));
    map.ball = () => doBuy(Math.floor(Number(state.money) || 0));
    [["s25", 0.25], ["s50", 0.5], ["s100", 1]].forEach(([id, fr]) => (map[id] = () => { const r = sell(k, fr); if (!r.ok) return note(c.n, r.why, () => detail(k)); note(c.n, `You sold ${fmtU(c, r.u)} for ${usdf(r.got)}. ${r.gain >= 0 ? "Profit" : "Loss"}: ${usdf(Math.abs(r.gain))}.`, () => detail(k)); }));
    wire(map);
  }

  // ------------------------------------------------------------------ yearly check and boot
  function yearly() {
    try {
      const y = yearNow();
      const s = S();
      if (!ensure()) return;
      if (s.checked === y) return;
      s.checked = y;
      const keep = s.prevWorth;
      s.prevWorth = worth();
      if (keep > 20000) {
        const d = s.prevWorth / keep - 1;
        if (Math.abs(d) >= 0.2) {
          const nw = (s.news[y] || [])[0];
          note("Metals & Minerals", `${nw ? nw.t + ". " : ""}Your holdings ${d > 0 ? "gained" : "lost"} ${Math.abs(d * 100).toFixed(0)}% this year and are now worth ${usdf(s.prevWorth)}.`);
        }
      }
    } catch (e) { warn("yearly", e); }
  }
  function boot() {
    if (typeof state === "undefined" || typeof openAssets !== "function" || typeof sList === "undefined" || !document.getElementById("ageBtn") || !window.ORE_PRICE) return setTimeout(boot, 120);
    const orig = window.openAssets;
    window.openAssets = function () {
      const out = orig.apply(this, arguments);
      try {
        if ("ASSETS" === sTitle.textContent && !oldEra() && ensure()) {
          const w = worth();
          const html = `<div class="row" id="cmdRow"><img src="mining/gold-bars.png" alt="" style="object-fit:contain"><div class="t"><b>Metals &amp; Minerals</b><span>${w > 0 ? "Holdings worth " + usdf(w) : "Gold, silver, platinum, copper, lithium and uranium"}</span></div>${chev()}</div>`;
          const inv = document.getElementById("invRow");
          if (inv) inv.insertAdjacentHTML("afterend", html);
          else sList.insertAdjacentHTML("afterbegin", html);
          const el = document.getElementById("cmdRow");
          if (el) el.onclick = () => { snd("choice"); if (state.age < 18) return note("Metals & Minerals", "You need to be 18 to open a commodities account."); open(); };
        }
      } catch (e) { warn("assets row", e); }
      return out;
    };
    document.getElementById("ageBtn").addEventListener("click", () => setTimeout(yearly, 700));
    ensure();
    console.log("[cmd] loaded");
  }
  window.FL_CMD = { open, ensure, price, worth, paid, buy, sell, list: C, state: S, sync, yearly, detail };
  boot();
})();
