/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.
*/
/* [mod] Investor Hub (ws-investor.js): capa de inversionista de Wall Street.
 *  - Portfolio strategy: Conservative, Balanced, Growth, Aggressive (cambia volatilidad y riesgo).
 *  - Analyst ratings: Buy / Hold / Sell para cada empresa (se muestra en la ficha y en una lista).
 *  - Company influence y Boardroom: resumen de influencia por empresa; acceso a la junta de ws-corporate.
 *  - Corporate scandals: fraudes, investigaciones, demandas y renuncias con consecuencias y decisiones.
 *  - Insider relationships: contactos con ejecutivos e inversores; reuniones, regalos y rumores.
 *  - Investment fund: fundar un hedge fund, captar capital, depositar/retirar y cobrar comisiones.
 *  - Economic cycles: panorama actual y sectores favorecidos / castigados.
 *  - Financial legacy: rango de inversor legendario, firma y traspaso del fondo a un heredero.
 * Estado: state.ws.inv. Textos en inglés (i18n lo hace freebuff). */
(() => {
  "use strict";
  if (window.FL_WS_INVESTOR) return;

  function boot(n) {
    if (window.FL_WS && window.FL_WS_CORP) return init(window.FL_WS);
    if ((n || 0) < 400) setTimeout(() => boot((n || 0) + 1), 80);
  }
  boot(0);

  function init(X) {
    const { W, co, allTk, price_, fm, big, px2, pct, esc, row, sec, click, open_, card, list, E, cashU, spendU, gainU, netWorthU, pushNews, diary, SECN, SECTORS, clampN, rnd, ri, pick, queue, CHEV_ } = X;
    const NAME = "Investor Hub", ICON = E("1f393");

    const STRATS = {
      conservative: { n: "Conservative", icon: "1f6e1-fe0f", risk: 0.8, mix: "60% cash and income, 25% blue chips, 15% alternatives", d: "Small swings and steady dividends. Market moves hurt less and boom quarters help less." },
      balanced: { n: "Balanced", icon: "2696-fe0f", risk: 1.0, mix: "35% cash, 45% stocks, 20% alternatives", d: "A mix of growth and safety. Standard market swings." },
      growth: { n: "Growth", icon: "1f680", risk: 1.25, mix: "15% cash, 65% stocks, 20% high-growth bets", d: "Bigger market swings and higher expected return." },
      aggressive: { n: "Aggressive", icon: "1f525", risk: 1.6, mix: "5% cash, 70% high-beta stocks, 25% speculation", d: "Huge swings. Boom quarters are huge, crash quarters hurt twice as much." },
    };
    const STRAT_KEYS = Object.keys(STRATS);
    const Y = () => (state.birthYear || 2000) + (state.age || 0);
    const yearNow = () => Y();
    const firstNames = ["Ava", "Marcus", "Elena", "Ravi", "Sofia", "Daniel", "Priya", "Owen", "Lena", "Tomas"];
    const lastNames = ["Voss", "Kline", "Okafor", "Marlow", "Reyes", "Holt", "Sato", "Quinn", "Bianchi", "Dubois"];
    const FOUNDER_NAMES = ["Capital Partners", "Global Macro Fund", "Meridian Investments", "Northstar Capital", "Atlas Asset Management"];

    const I = () => {
      const w = W();
      if (!w.inv || typeof w.inv !== "object") w.inv = {};
      const inv = w.inv;
      if (!STRATS[inv.strategy]) inv.strategy = "balanced";
      if (!Array.isArray(inv.scandals)) inv.scandals = [];
      if (inv.fund === undefined) inv.fund = null;
      if (!Array.isArray(inv.risky)) inv.risky = [];
      if (inv.friend === undefined) inv.friend = null;
      if (typeof inv.heat !== "number") inv.heat = 0;
      if (typeof inv.enemies !== "number") inv.enemies = 0;
      if (!inv.legacy || typeof inv.legacy !== "object") inv.legacy = { heir: "", passed: false, title: "" };
      if (!Array.isArray(inv.insiders) || !inv.insiders.length) inv.insiders = genInsiders();
      return inv;
    };
    function genInsiders() {
      const tks = allTk().filter((t) => co(t) && !co(t).priv);
      const roles = ["CEO", "CFO", "Board member", "Fund manager", "Business journalist"];
      const out = [];
      for (let i = 0; i < 5 && tks.length; i++) {
        const tk = pick(tks);
        out.push({
          id: "in" + i + "_" + ri(1000, 9999),
          name: pick(firstNames) + " " + pick(lastNames),
          role: roles[i] || pick(roles),
          tk,
          trust: ri(22, 48),
          metAge: -1,
          tipAge: -1,
        });
      }
      return out;
    }
    const stratOf = () => STRATS[I().strategy] || STRATS.balanced;

    // ------------------------------------------------------------------ strategy
    function riskMult() {
      const inv = state.ws && state.ws.inv;
      return inv && STRATS[inv.strategy] ? STRATS[inv.strategy].risk : 1;
    }
    function strategyScreen(back) {
      const inv = I();
      open_("Portfolio Strategy", back);
      let html = sec("Risk profile");
      STRAT_KEYS.forEach((k, i) => {
        const s = STRATS[k];
        html += row("wps" + i, E(s.icon), `${s.n}${inv.strategy === k ? " · active" : ""}`, `${s.d} Risk x${s.risk}.`, false, inv.strategy === k ? "✓" : CHEV_());
      });
      const w = W();
      const nw = Math.max(1, netWorthU());
      const stocksPct = Math.round((X.posVal() / nw) * 100);
      const cashPct = Math.round((cashU() / nw) * 100);
      const altPct = Math.max(0, 100 - stocksPct - cashPct);
      html += sec("Current mix") +
        row("wpsMix", E("1f4ca"), `Stocks ${clampN(stocksPct, 0, 100)}% · Cash ${clampN(cashPct, 0, 100)}% · Other ${clampN(altPct, 0, 100)}%`, `Target for ${STRATS[inv.strategy].n}: ${STRATS[inv.strategy].mix}`, false, " ") +
        sec("How it works") +
        row("wpsNote", E("1f4a1"), "Your profile scales every quarterly market move", "Aggressive multiplies swings by 1.6x. Conservative keeps them at 0.8x. Fund returns use the same profile.", false, " ");
      sList.innerHTML = html;
      STRAT_KEYS.forEach((k, i) => click("wps" + i, () => {
        inv.strategy = k;
        pushNews(`You switched your portfolio to a ${STRATS[k].n.toLowerCase()} strategy`);
        card("Strategy changed", `Your portfolio now follows the ${STRATS[k].n} profile: ${STRATS[k].mix}.`, [["Risk multiplier", "x" + STRATS[k].risk]], () => strategyScreen(back), E(STRATS[k].icon));
      }));
      sList.scrollTop = 0;
    }

    // ------------------------------------------------------------------ analyst ratings
    function ratingOf(tk) {
      const w = W(), c = co(tk), f = w.fin && w.fin[tk];
      if (!c || !f) return { score: 50, label: "Hold" };
      const h = (w.hist && w.hist[tk]) || [];
      const ret = h.length >= 2 ? h[h.length - 1] / h[h.length - 2] - 1 : 0;
      let score = 50 + clampN(ret * 140, -20, 20) + clampN(((f.m || 0.1) - 0.1) * 90, -10, 10) + clampN(((f.g || 0) - 0.05) * 60, -8, 8) + (w.mood || 0) * 0.35;
      const sc = (w.inv && Array.isArray(w.inv.scandals) ? w.inv.scandals : []).filter((s) => s.tk === tk && !s.resolved);
      score -= sc.length * 14;
      score = clampN(score, 0, 100);
      const label = score >= 65 ? "Buy" : score >= 40 ? "Hold" : "Sell";
      return { score, label };
    }
    function ratingsScreen(back) {
      const tks = allTk().filter((t) => co(t) && !co(t).priv);
      const items = tks.map((t) => ({ tk: t, r: ratingOf(t) })).sort((a, b) => b.r.score - a.r.score).slice(0, 35);
      const buys = tks.filter((t) => ratingOf(t).label === "Buy").length;
      const sells = tks.filter((t) => ratingOf(t).label === "Sell").length;
      list("Analyst Ratings", items.map(({ tk, r }) => ({
        id: tk, icon: E(r.label === "Buy" ? "1f4c8" : r.label === "Sell" ? "1f4c9" : "1f4ca"),
        t: `${tk} · ${esc(co(tk).n)}`,
        s: `${r.label} · ${Math.round(r.score)}/100 · ${px2(price_(tk))} (${pct(lastRet(tk))}) · ${SECN[co(tk).sec] || co(tk).sec}`,
      })), (tk) => X.company(tk, () => ratingsScreen(back)), back, sec(`${buys} Buy · ${tks.length - buys - sells} Hold · ${sells} Sell · top 35 shown`));
    }
    function lastRet(tk) {
      const h = (W().hist && W().hist[tk]) || [];
      return h.length >= 2 ? h[h.length - 1] / h[h.length - 2] - 1 : 0;
    }

    // ------------------------------------------------------------------ influence + boardroom
    function insiderBoost(tk) {
      const inv = state.ws && state.ws.inv;
      if (!inv || !Array.isArray(inv.insiders)) return 0;
      let t = 0;
      for (const p of inv.insiders) if (p && p.tk === tk) t += Math.max(0, (Number(p.trust) || 0) - 35);
      return clampN(t / 500, 0, 0.22);
    }
    function influenceOf(tk) {
      const st = window.FL_WS_CORP && FL_WS_CORP.stake ? FL_WS_CORP.stake(tk) : X.own(tk);
      const c = window.FL_WS_CORP && FL_WS_CORP.state ? FL_WS_CORP.state() : null;
      const seat = c && c.board && c.board.includes(tk) ? 10 : 0;
      return { stake: st, score: clampN(st * 100 + insiderBoost(tk) * 45 + seat, 0, 100), seat: !!seat };
    }
    function influenceScreen(back) {
      const tks = allTk().filter((t) => co(t) && !co(t).priv && (influenceOf(t).stake >= 0.0005 || influenceOf(t).seat));
      tks.sort((a, b) => influenceOf(b).score - influenceOf(a).score);
      list("Company Influence", tks.slice(0, 25).map((tk) => {
        const inf = influenceOf(tk), c = co(tk);
        return { id: tk, icon: E("1f3db-fe0f"), t: `${tk} · ${esc(c.n)}`, s: `Influence ${Math.round(inf.score)}/100 · stake ${(inf.stake * 100).toFixed(2)}%${inf.seat ? " · board seat" : ""} · ${FL_WS_CORP.tier ? FL_WS_CORP.tier(inf.stake) : ""}` };
      }), (tk) => {
        const inf = influenceOf(tk), c = co(tk), r = ratingOf(tk);
        card(`${tk} · ${c.n}`, `You own ${(inf.stake * 100).toFixed(2)}% of ${c.n}. ${inf.seat ? "You sit on the board, so your vote counts in board decisions." : "Reach 10% to request a board seat, 25% for a blocking stake and 50% for control."}`, [
          ["Influence", Math.round(inf.score) + "/100"], ["Analyst rating", `${r.label} (${Math.round(r.score)}/100)`],
          ["Insider boost", insiderBoost(tk) > 0 ? "+" + Math.round(insiderBoost(tk) * 100) + "% board support" : "None"],
        ], () => influenceScreen(back), E("1f3db-fe0f"));
      }, back, tks.length ? sec(`${tks.length} compan${tks.length === 1 ? "y" : "ies"} where you have influence`) : sec("No influence yet"));
    }

    // ------------------------------------------------------------------ corporate scandals
    const SCANDALS = [
      { k: "Fraud investigation", d: "Regulators open a fraud investigation into the accounts.", drop: -0.12 },
      { k: "Accounting scandal", d: "Auditors refuse to sign off the books and the stock gaps down.", drop: -0.1 },
      { k: "Shareholder lawsuit", d: "A group of shareholders files a class-action lawsuit against the board.", drop: -0.07 },
      { k: "Executive resignation", d: "A senior executive resigns amid misconduct allegations.", drop: -0.05 },
    ];
    function startScandal(quiet) {
      const inv = I(), w = W();
      const tks = allTk().filter((t) => co(t) && !co(t).priv);
      if (!tks.length) return;
      const owned = tks.filter((t) => { try { return FL_WS_CORP.stake(t) >= 0.03; } catch { return false; } });
      const tk = owned.length && rnd() < 0.55 ? pick(owned) : pick(tks);
      const base = pick(SCANDALS);
      const drop = clampN(base.drop * (0.6 + rnd() * 0.8), -0.2, -0.02);
      const sc = { id: "sc" + Date.now() + "_" + ri(1, 999), tk, kind: base.k, detail: base.d, startAge: state.age, stage: 0, resolved: false, drop };
      inv.scandals.unshift(sc);
      if (inv.scandals.length > 12) inv.scandals.length = 12;
      w.px[tk] = Math.max(0.01, w.px[tk] * (1 + drop));
      if (w.hist && w.hist[tk]) w.hist[tk][w.hist[tk].length - 1] = w.px[tk];
      pushNews(`${co(tk).n}: ${base.k.toLowerCase()}`, tk);
      diary(tk, `Scandal: ${base.k}`);
      const st = FL_WS_CORP.stake ? FL_WS_CORP.stake(tk) : X.own(tk);
      if (!quiet && st >= 0.05) {
        queue(() => jCard({
          tag: "Corporate Scandal", iconSrc: E("1f575-fe0f"), title: `${esc(co(tk).n)}: ${base.k}`,
          lead: `${base.d} You hold ${(st * 100).toFixed(1)}%, so the board wants your answer.`,
          rows: [["Stock move", pct(drop)]],
          choices: [
            ["Cooperate with investigators", () => {
              sc.stage = 3; sc.resolved = true; sc.endAge = state.age;
              W().px[tk] *= 1.03; pushNews(`${co(tk).n} settles the ${base.k.toLowerCase()} with a fine`, tk);
              card("Settled", "The company cooperates, pays a fine and the investigation winds down.", [["Stock move", pct(drop + 0.03)]], null, E("1f575-fe0f"));
            }],
            ["Deny everything", () => {
              if (rnd() < 0.45) {
                sc.resolved = true; sc.endAge = state.age; W().px[tk] *= 1.05;
                pushNews(`${co(tk).n} denies wrongdoing and the story fades`, tk);
                card("Story fades", "The denial holds and the market moves on.", [["Stock rebound", "+5%"]], null, E("1f575-fe0f"));
              } else {
                sc.stage = 0; W().px[tk] *= 0.95;
                pushNews(`${co(tk).n} faces a deeper probe after denying the allegations`, tk);
                card("It escalates", "Investigators expand the case and the stock falls again.", [["Stock move", "-5%"]], null, E("1f575-fe0f"));
              }
            }],
            ["Blame the CEO and force them out", () => {
              sc.resolved = true; sc.endAge = state.age;
              W().co[tk] = Object.assign(W().co[tk] || {}, { ceo: pick(firstNames) + " " + pick(lastNames), ceoSince: state.age });
              W().px[tk] *= 1.06;
              pushNews(`${co(tk).n} replaces its CEO after the ${base.k.toLowerCase()}`, tk);
              card("Clean slate", `The board forces out the CEO. Investors like the fresh start.`, [["Stock move", "+6%"]], null, E("1f454"));
            }],
            ["Do nothing", () => {}],
          ],
        }));
      }
    }
    function resolveScandal(sc) {
      sc.resolved = true; sc.endAge = state.age;
      const w = W(), c = co(sc.tk);
      if (c && w.px[sc.tk]) {
        w.fin[sc.tk].m = clampN((w.fin[sc.tk].m || 0.1) - 0.008, 0.005, 0.5);
        pushNews(`${c.n} settles the ${sc.kind.toLowerCase()} and pays a fine`, sc.tk);
      }
    }
    function scandalsScreen(back) {
      const inv = I();
      list("Corporate Scandals", inv.scandals.slice(0, 8).map((sc) => ({
        id: sc.id, icon: E("1f575-fe0f"), t: `${co(sc.tk) ? esc(co(sc.tk).n) : sc.tk}: ${sc.kind}`,
        s: `${sc.resolved ? "Settled" : "Under investigation"} · age ${sc.startAge} · ${pct(sc.drop)} market hit`,
      })), (id) => {
        const sc = inv.scandals.find((x) => x.id === id);
        if (!sc) return scandalsScreen(back);
        card(`${co(sc.tk) ? co(sc.tk).n : sc.tk}`, sc.detail, [["Status", sc.resolved ? "Settled" : "Under investigation"], ["Start", "Age " + sc.startAge], ["Stock hit", pct(sc.drop)]], () => scandalsScreen(back), E("1f575-fe0f"));
      }, back, inv.scandals.length ? sec(`${inv.scandals.filter((s) => !s.resolved).length} active investigation${inv.scandals.filter((s) => !s.resolved).length === 1 ? "" : "s"}`) : sec("No scandals on record"));
    }

    // ------------------------------------------------------------------ insider relationships
    function insidersScreen(back) {
      const inv = I();
      open_("Insider Network", back);
      const avg = Math.round(inv.insiders.reduce((n, p) => n + (Number(p.trust) || 0), 0) / Math.max(1, inv.insiders.length));
      sList.innerHTML = sec(`Your contacts · average trust ${avg}%`) +
        inv.insiders.map((p, i) => row("wins" + i, E("1f464"), `${esc(p.name)} · ${esc(p.role)}`, `${p.tk} · ${esc(co(p.tk) ? co(p.tk).n : p.tk)} · trust ${Math.round(p.trust)}% · ${p.metAge === state.age ? "met this year" : "available"}`, false, CHEV_())).join("") +
        sec("Why trust matters") + row("winsNote", E("1f4a1"), "Trust gives tips and board support", "High trust can leak news before it moves the stock and adds weight when you ask for a board seat or vote.", false, " ");
      inv.insiders.forEach((p, i) => click("wins" + i, () => insiderCard(i, () => insidersScreen(back))));
      sList.scrollTop = 0;
    }
    function insiderCard(idx, back) {
      const inv = I(), p = inv.insiders[idx];
      if (!p) return insidersScreen(back);
      const c = co(p.tk);
      const meet = (costU, lo, hi, label) => {
        if (p.metAge === state.age) return card("Already met", `${p.name} has no time for another meeting this year.`, [], () => insiderCard(idx, back), E("1f464"));
        if (cashU() < costU) return card("Not enough cash", `That costs ${fm(costU)}.`, [], () => insiderCard(idx, back), E("1f464"));
        spendU(costU);
        const gain = ri(lo, hi);
        p.trust = clampN(p.trust + gain, 0, 100);
        p.metAge = state.age;
        pushNews(`You met ${p.name} of ${c ? c.n : p.tk}`, p.tk);
        card(label, `${p.name} enjoyed the time. Trust rose to ${Math.round(p.trust)}%.`, [["Trust", "+" + gain + "%"]], () => insiderCard(idx, back), E("1f464"));
      };
      jCard({
        tag: "Insider Network", iconSrc: E("1f464"), title: `${p.name} · ${p.role}`,
        lead: `${p.tk} · ${c ? esc(c.n) : p.tk}. Trust ${Math.round(p.trust)}%. ${p.trust >= 60 ? "A close contact who takes your calls." : "Build trust with time and money."}`,
        rows: [["Company", p.tk], ["Role", p.role], ["Trust", Math.round(p.trust) + "%"], ["Board support", "+" + Math.round(insiderBoost(p.tk) * 100) + "%"]],
        choices: [
          ["Coffee · " + fm(2000) + " (+4 to 9 trust)", () => meet(2000, 4, 9, "Coffee")],
          ["Lunch · " + fm(15000) + " (+8 to 15 trust)", () => meet(15000, 8, 15, "Lunch")],
          ["Gift · " + fm(75000) + " (+14 to 25 trust)", () => meet(75000, 14, 25, "Gift")],
          ["Ask for a tip", () => {
            if (p.tipAge === state.age) return card("Nothing new", `${p.name} has already shared what they know this year.`, [], () => insiderCard(idx, back), E("1f464"));
            if (p.trust < 45) return card("Not yet", `${p.name} does not trust you enough to talk about ${p.tk}.`, [["Trust needed", "45%"]], () => insiderCard(idx, back), E("1f464"));
            p.tipAge = state.age;
            const r = ratingOf(p.tk), f = W().fin[p.tk];
            const good = r.label === "Buy" || (f && (f.g || 0) > 0.06);
            pushNews(good ? `Insider tip: ${p.name} says ${p.tk} has strong demand ahead` : `Insider tip: ${p.name} warns ${p.tk} may miss expectations`, p.tk);
            card("A quiet word", good ? `${p.name} says the numbers at ${c ? c.n : p.tk} are better than the street thinks.` : `${p.name} warns that ${c ? c.n : p.tk} is weaker than the street thinks.`, [["Tip", good ? "Positive" : "Negative"]], () => insiderCard(idx, back), E("1f464"));
          }],
          ["Back", () => insidersScreen(back)],
        ],
      });
    }

    // ------------------------------------------------------------------ investment fund
    function fundScreen(back) {
      const inv = I(), f = inv.fund;
      open_("Investment Fund", back);
      if (!f) {
        const setup = 250000;
        sList.innerHTML = sec("Found your own fund") +
          row("wfc0", E("1f4b0"), "Hedge fund or investment firm", `Setup costs ${fm(setup)}. You need ${fm(1000000)} net worth. Raise outside money, invest it, and charge 2% plus 20% of profits.`, false, "") +
          row("wfcNew", E("1f680"), "Found the fund", netWorthU() >= 1000000 && cashU() >= setup ? "Pick a name and sign the papers" : "Reach $1M net worth and have the setup cash", !(netWorthU() >= 1000000 && cashU() >= setup), CHEV_());
        click("wfcNew", () => {
          if (netWorthU() < 1e6 || cashU() < setup) return card("Not ready", "You need $1M in net worth and $250,000 in cash.", [], () => fundScreen(back), E("1f4b0"));
          jCard({
            tag: "Investment Fund", iconSrc: E("1f680"), title: "Name your firm", lead: "Pick the name investors will see on the door.",
            rows: [["Setup cost", fm(setup)], ["Strategy", stratOf().n]],
            choices: FOUNDER_NAMES.map((nm) => [`Found ${nm}`, () => {
              spendU(setup);
              inv.fund = { name: (state.last ? state.last + " " : "") + nm, founded: yearNow(), aum: 0, own: 0, feesEarned: 0, lastRet: 0, years: 0 };
              pushNews(`Founded ${inv.fund.name}, a new investment firm`);
              card("Fund founded", `${inv.fund.name} is open. Raise outside capital or deposit your own money to start investing.`, [["Strategy", stratOf().n]], () => fundScreen(back), E("1f680"));
            }]).concat([["Back", () => fundScreen(back)]]),
          });
        });
        return;
      }
      const outside = Math.max(0, f.aum - f.own);
      sList.innerHTML = sec("Your fund") +
        row("wfs0", E("1f4b0"), esc(f.name), `Founded ${f.founded} · ${stratOf().n} strategy`, false, " ") +
        row("wfsAum", E("1f4c8"), `Assets under management ${fm(f.aum)}`, `Your capital ${fm(f.own)} · outside investors ${fm(outside)}`, false, " ") +
        row("wfsPerf", E("1f4ca"), `Last year ${pct(f.lastRet || 0)} · fees earned ${fm(f.feesEarned || 0)}`, `${f.years || 0} year${(f.years || 0) === 1 ? "" : "s"} running · 2% management fee + 20% of profits`, false, " ") +
        sec("Fund actions") +
        row("wfiRaise", E("1f91d"), "Raise outside capital", "Pitch investors and add money to the fund", false, CHEV_()) +
        row("wfiDep", E("1f4b5"), "Deposit your own money", `Cash available ${fm(cashU())}`, cashU() < 1000, CHEV_()) +
        row("wfiWdr", E("1f4b8"), "Withdraw your capital", f.own > 0 ? `Your stake ${fm(f.own)}` : "Nothing invested yet", !(f.own > 0), CHEV_()) +
        row("wfiStrat", E("2696-fe0f"), "Fund strategy", `${stratOf().n} · change it from Portfolio Strategy`, false, CHEV_());
      click("wfiRaise", () => {
        const trustAvg = inv.insiders.reduce((n, p) => n + p.trust, 0) / Math.max(1, inv.insiders.length);
        const max = Math.max(50000, Math.round((netWorthU() * 0.5 + trustAvg * 1000) / 1000) * 1000);
        const opts = [100000, 500000, 2000000, max].filter((v, i, a) => v > 0 && v <= max && a.indexOf(v) === i);
        jCard({
          tag: "Fundraising", iconSrc: E("1f91d"), title: "Raise outside capital",
          lead: `Investors look at your net worth and your insider network. You can raise up to ${fm(max)}.`,
          rows: [["Current AUM", fm(f.aum)], ["Your network average trust", Math.round(trustAvg) + "%"]],
          choices: opts.map((amt) => [`Raise ${fm(amt)}`, () => {
            const chance = clampN(0.55 + trustAvg / 250 + Math.min(0.2, netWorthU() / 1e9), 0.15, 0.95);
            if (rnd() < chance) {
              f.aum += amt;
              pushNews(`${f.name} raises ${fm(amt)} from outside investors`);
              card("Capital raised", `Outside investors put ${fm(amt)} into ${f.name}. Assets under management are now ${fm(f.aum)}.`, [], () => fundScreen(back), E("1f91d"));
            } else {
              card("No takers", "Investors passed on this round. Build more trust and try again.", [], () => fundScreen(back), E("1f91d"));
            }
          }]).concat([["Back", () => fundScreen(back)]]),
        });
      });
      click("wfiDep", () => {
        const opts = [100000, 1000000, 10000000].filter((v) => cashU() >= v);
        jCard({
          tag: "Investment Fund", iconSrc: E("1f4b5"), title: "Deposit your money",
          lead: `Move personal cash into ${esc(f.name)}. Cash available ${fm(cashU())}.`,
          rows: [["Your stake", fm(f.own)]],
          choices: opts.map((amt) => [`Deposit ${fm(amt)}`, () => {
            spendU(amt); f.own += amt; f.aum += amt;
            card("Deposited", `${fm(amt)} is now inside ${f.name}.`, [], () => fundScreen(back), E("1f4b5"));
          }]).concat([["Back", () => fundScreen(back)]]),
        });
      });
      click("wfiWdr", () => {
        jCard({
          tag: "Investment Fund", iconSrc: E("1f4b8"), title: "Withdraw your capital",
          lead: `Pull money out of ${esc(f.name)} back to your bank account.`,
          rows: [["Your stake", fm(f.own)], ["Fund AUM", fm(f.aum)]],
          choices: [0.25, 0.5, 1].map((fr) => [`Withdraw ${fr === 1 ? "all" : Math.round(fr * 100) + "%"} · ${fm(f.own * fr)}`, () => {
            const amt = Math.min(f.own, f.aum) * fr;
            f.own = Math.max(0, f.own - amt); f.aum = Math.max(0, f.aum - amt);
            gainU(amt);
            card("Withdrawn", `${fm(amt)} moved back to your account.`, [], () => fundScreen(back), E("1f4b8"));
          }]).concat([["Back", () => fundScreen(back)]]),
        });
      });
      click("wfiStrat", () => strategyScreen(() => fundScreen(back)));
      sList.scrollTop = 0;
    }
    function fundYearly() {
      const inv = I(), f = inv.fund;
      if (!f) return;
      const w = W();
      const base = { bull: 0.12, sideways: 0.05, bear: -0.08, crash: -0.25, recovery: 0.18 }[w.regime] || 0.05;
      const risk = stratOf().risk;
      const ret = clampN(base * risk + X.gauss() * 0.07 * risk, -0.65, 0.9);
      const profit = f.aum * ret;
      f.aum = Math.max(0, f.aum + profit);
      f.own = Math.max(0, Math.min(f.aum, f.own * (1 + ret)));
      f.lastRet = ret;
      f.years = (f.years || 0) + 1;
      const mgmt = f.aum * 0.02;
      const perf = profit > 0 ? profit * 0.2 : 0;
      const fee = mgmt + perf;
      if (fee > 0) {
        const before = f.aum;
        f.aum = Math.max(0, f.aum - Math.min(f.aum, fee));
        f.own = Math.max(0, Math.min(f.aum, f.own - Math.min(f.own, fee * (f.own / Math.max(1, before)))));
        f.feesEarned = (f.feesEarned || 0) + fee;
        gainU(fee);
      }
      if (f.aum > 0 && (rnd() < 0.4 || Math.abs(ret) > 0.15)) pushNews(`${f.name} ${ret >= 0 ? "gains" : "loses"} ${(Math.abs(ret) * 100).toFixed(1)}% this year`);
    }

    // ------------------------------------------------------------------ economic cycles
    function sectorsNow() {
      const w = W();
      const out = {};
      for (const s of SECTORS) out[s] = 0;
      for (const tk of allTk()) {
        const c = co(tk);
        if (!c || c.priv || c.reit) continue;
        out[c.sec] = (out[c.sec] || 0) + lastRet(tk);
      }
      return Object.keys(out).map((s) => {
        const n = allTk().filter((t) => co(t) && !co(t).priv && !co(t).reit && co(t).sec === s).length || 1;
        return { sec: s, ret: out[s] / n };
      }).sort((a, b) => b.ret - a.ret);
    }
    function outlookScreen(back) {
      const w = W();
      const REGN = { bull: "Bull market", sideways: "Sideways", bear: "Bear market", crash: "Crash", recovery: "Recovery" };
      const ss = sectorsNow();
      const hot = ss.slice(0, 3), cold = ss.slice(-3).reverse();
      open_("Economic Outlook", back);
      sList.innerHTML = sec("Cycle") +
        row("weo0", E("1f310"), REGN[w.regime] || w.regime, `Inflation ${w.infl.toFixed(1)}% · Interest rate ${w.rate.toFixed(2)}% · Mood ${Math.round(w.mood)} · Quarter ${w.qy + 1}/4`, false, " ") +
        sec("Sector winners this quarter") + hot.map((x, i) => row("weh" + i, E("1f4c8"), SECN[x.sec] || x.sec, `${pct(x.ret)} average move`, false, " ")).join("") +
        sec("Sector laggards this quarter") + cold.map((x, i) => row("wel" + i, E("1f4c9"), SECN[x.sec] || x.sec, `${pct(x.ret)} average move`, false, " ")).join("") +
        sec("How cycles hit sectors") +
        row("weoNote", E("1f4a1"), "Rates up: real estate, tech and utilities suffer", "Inflation hurts consumer and retail margins. Rate cuts lift real estate and tech. Politics and trade events move specific industries.", false, " ");
      if (w.mac && w.mac.length) {
        sList.innerHTML += sec("Recent economic events") + w.mac.slice(0, 6).map((m, i) => row("wem" + i, E("1f4f0"), esc(m.t), esc(m.l), false, " ")).join("");
      }
      sList.scrollTop = 0;
    }

    // ------------------------------------------------------------------ financial legacy
    const LEGACY_RANKS = [
      [0, "Retail Investor", "1f464"], [1e6, "Seasoned Investor", "1f4bc"], [1e7, "Market Player", "1f4c8"],
      [1e8, "Wall Street Mogul", "1f3db-fe0f"], [1e9, "Legendary Investor", "1f451"],
    ];
    function legacyScore() {
      const cw = window.FL_WS_CORP && FL_WS_CORP.wealth ? FL_WS_CORP.wealth() : netWorthU();
      const inv = state.ws && state.ws.inv;
      const fundAum = inv && inv.fund ? inv.fund.aum : 0;
      return Math.max(0, cw) + fundAum;
    }
    function legacyRank() {
      const v = legacyScore();
      let cur = LEGACY_RANKS[0], next = null;
      for (const r of LEGACY_RANKS) { if (v >= r[0]) cur = r; else { next = r; break; } }
      return { v, cur, next: next || null };
    }
    function heirs() {
      const fam = Array.isArray(state.family) ? state.family : [];
      return fam.filter((p) => p && p.kind === "child" && (p.age == null || Number(p.age) >= 18)).map((p) => `${p.first || "Child"} ${p.last || state.last || ""}`.trim());
    }
    function legacyScreen(back) {
      const inv = I(), f = inv.fund, lg = inv.legacy;
      const rk = legacyRank(), hs = heirs();
      const firm = f ? f.name : (state.ws && state.ws.corp && FL_WS_CORP.state().holding ? FL_WS_CORP.state().holding.n : "");
      open_("Financial Legacy", back);
      sList.innerHTML = sec("Legacy") +
        row("wlg0", E("1f451"), `${rk.cur[1]}`, `Legacy score ${fm(rk.v)}${rk.next ? ` · next rank ${rk.next[1]} at ${fm(rk.next[0])}` : " · top rank reached"}`, false, " ") +
        row("wlg1", E("1f3db-fe0f"), "Your firm", firm || "No firm yet. Found an Investment Fund to build one.", false, " ") +
        row("wlg2", E("1f4bc"), "Board seats", `${FL_WS_CORP.state().board.length} seat${FL_WS_CORP.state().board.length === 1 ? "" : "s"} · fund AUM ${fm(f ? f.aum : 0)}`, false, " ") +
        sec("Succession") +
        (f && hs.length && !lg.passed ? row("wlgPass", E("1f91d"), `Pass ${esc(f.name)} to ${esc(hs[0])}`, "Name your heir and keep the firm in the family", false, CHEV_()) : row("wlgPass", E("1f91d"), lg.passed ? `Passed to ${esc(lg.heir)}` : "No heir to pass the fund to", lg.passed ? "The next generation takes over" : "Have a child aged 18+ and an investment fund", true, "")) +
        (f ? row("wlgFund", E("1f4b0"), "Open your investment fund", esc(f.name), false, CHEV_()) : row("wlgFund", E("1f4b0"), "Found an investment fund", "Start the firm that carries your name", false, CHEV_()));
      if (f && hs.length && !lg.passed) click("wlgPass", () => {
        lg.passed = true; lg.heir = hs[0];
        f.heir = hs[0];
        pushNews(`${f.name} names ${hs[0]} as its successor`);
        card("Legacy secured", `${f.name} will pass to ${hs[0]}. The firm and its assets stay in the family.`, [["Heir", hs[0]], ["Fund AUM", fm(f.aum)]], () => legacyScreen(back), E("1f451"));
      });
      click("wlgFund", () => fundScreen(() => legacyScreen(back)));
      sList.scrollTop = 0;
    }

    // ------------------------------------------------------------------ hub
    function sub() {
      const inv = I();
      const st = STRATS[inv.strategy] || STRATS.balanced;
      const f = inv.fund;
      const act = inv.scandals.filter((s) => !s.resolved).length;
      return `${st.n}${f ? " · " + esc(f.name) : ""}${act ? " · " + act + " scandal" + (act === 1 ? "" : "s") : ""}`;
    }
    function open(back) {
      const inv = I();
      const bk = back || X.main;
      open_("Investor Hub", bk);
      const st = STRATS[inv.strategy] || STRATS.balanced;
      const f = inv.fund;
      const corp = FL_WS_CORP.state();
      const avgTrust = Math.round(inv.insiders.reduce((n, p) => n + p.trust, 0) / Math.max(1, inv.insiders.length));
      const activeSc = inv.scandals.filter((s) => !s.resolved).length;
      const rk = legacyRank();
      sList.innerHTML =
        sec("Profile") +
        row("wiStrat", E("1f4ca"), "Portfolio Strategy", `${st.n} · risk x${st.risk}`, false, CHEV_()) +
        sec("Research") +
        row("wiRatings", E("1f4b0"), "Analyst Ratings", "Buy, Hold and Sell calls on listed companies", false, CHEV_()) +
        row("wiOutlook", E("1f310"), "Economic Outlook", `${W().regime} cycle · inflation ${W().infl.toFixed(1)}% · rates ${W().rate.toFixed(2)}%`, false, CHEV_()) +
        row("wiScand", E("1f575-fe0f"), "Corporate Scandals", `${activeSc} active · ${inv.scandals.length} on record`, false, CHEV_()) +
        sec("Risky Plays") +
        row("wiRisky", E("1f575-fe0f"), "Risky Plays", `${inv.risky.filter((x) => !x.done).length} consequence${inv.risky.filter((x) => !x.done).length === 1 ? "" : "s"} pending · heat ${inv.heat} · ${inv.enemies} enem${inv.enemies === 1 ? "y" : "ies"}${inv.friend ? ` · managing ${esc(inv.friend.who)}'s money` : ""}`, false, CHEV_()) +
        sec("Influence") +
        row("wiInfl", E("1f3db-fe0f"), "Company Influence", "Ownership, board seats and insider trust decide your pull", false, CHEV_()) +
        row("wiBoard", E("1f5f3-fe0f"), "Boardroom", `${(corp.board || []).length} seats · ${(corp.votes || []).length} votes waiting`, false, CHEV_()) +
        row("wiIns", E("1f91d"), "Insider Network", `${inv.insiders.length} contacts · average trust ${avgTrust}%`, false, CHEV_()) +
        sec("Empire") +
        row("wiFund", E("1f4b0"), "Investment Fund", f ? `${esc(f.name)} · AUM ${fm(f.aum)}` : "Found your own hedge fund or investment firm", false, CHEV_()) +
        row("wiLegacy", E("1f451"), "Financial Legacy", `${rk.cur[1]} · score ${fm(rk.v)}`, false, CHEV_());
      click("wiStrat", () => strategyScreen(() => open(bk)));
      click("wiRatings", () => ratingsScreen(() => open(bk)));
      click("wiOutlook", () => outlookScreen(() => open(bk)));
      click("wiScand", () => scandalsScreen(() => open(bk)));
      click("wiRisky", () => riskyScreen(() => open(bk)));
      click("wiInfl", () => influenceScreen(() => open(bk)));
      click("wiBoard", () => window.FL_WS_CORP && FL_WS_CORP.board ? FL_WS_CORP.board(() => open(bk)) : card("Boardroom", "Board voting is not available.", [], () => open(bk), E("1f5f3-fe0f")));
      click("wiIns", () => insidersScreen(() => open(bk)));
      click("wiFund", () => fundScreen(() => open(bk)));
      click("wiLegacy", () => legacyScreen(() => open(bk)));
      sList.scrollTop = 0;
    }

    // ------------------------------------------------------------------ risky plays
    function riskyScreen(back) {
      const inv = I();
      open_("Risky Plays", back);
      const pending = inv.risky.filter((x) => !x.done).length;
      sList.innerHTML =
        sec("Risky plays") +
        row("wrInsider", E("1f575-fe0f"), "Use insider information", "Fast money, open investigation · Events: subpoena, your source betrays you", false, CHEV_()) +
        row("wrFriend", E("1f91d"), "Manage a friend's money", inv.friend ? `Already managing ${esc(inv.friend.who)}'s ${fm(inv.friend.amt)}` : "Extra capital, friendship at risk · Events: crash, they ask for it back early", !!inv.friend, CHEV_()) +
        row("wrShort", E("1f4c9"), "Short a company", "Profit if it falls, make enemies · Events: unexpected rebound, the CEO comes after you", false, CHEV_()) +
        sec("Exposure") +
        row("wrStatus", E("1f4ca"), `${pending} pending consequence${pending === 1 ? "" : "s"}`, `Investigation heat ${inv.heat} · Enemies ${inv.enemies}${inv.friend ? ` · Friend capital ${fm(inv.friend.amt)} (${esc(inv.friend.who)})` : ""}`, false, " ");
      click("wrInsider", () => {
        const pool = allTk().filter((t) => co(t) && !co(t).priv);
        if (!pool.length) return card("No target", "No listed company is available to trade.", [], () => riskyScreen(back), E("1f575-fe0f"));
        const tk = pick(pool);
        const profit = Math.round(Math.max(2000, Math.min(2000000, netWorthU() * 0.05 + cashU() * 0.02)));
        jCard({
          tag: "Risky plays", iconSrc: E("1f575-fe0f"), title: "Use insider information",
          lead: `A contact gives you a tip on ${tk}. The trade is quick and very profitable, and it leaves a trail.`,
          rows: [["Target", tk], ["Fast profit", fm(profit)], ["Consequence", "Fast money, open investigation"], ["Possible events", "Subpoena · Your source betrays you"]],
          choices: [["Trade on the tip", () => {
            gainU(profit);
            inv.heat = (inv.heat || 0) + 1;
            inv.risky.push({ k: "insider", y: yearNow() + 1, done: false, tk, profit });
            pushNews(`Regulators opened an investigation into unusual trading in ${tk}`);
            card("Fast money", `You cleared ${fm(profit)} on ${tk}. The investigation is open and the trail leads back to you.`, [["Gain", fm(profit)], ["Heat", String(inv.heat)]], () => riskyScreen(back), E("1f575-fe0f"));
          }], ["Back", () => riskyScreen(back)]],
        });
      });
      click("wrFriend", () => {
        if (inv.friend) return card("Already managing it", `You are already managing ${inv.friend.who}'s ${fm(inv.friend.amt)}. It settles next year.`, [], () => riskyScreen(back), E("1f91d"));
        const amt = Math.max(5000, Math.round((netWorthU() * 0.08 + cashU() * 0.1) / 1000) * 1000);
        const who = pick(firstNames) + " " + pick(lastNames);
        jCard({
          tag: "Risky plays", iconSrc: E("1f91d"), title: "Manage a friend's money",
          lead: `${who} trusts you with ${fm(amt)} to invest. It is extra capital now, and your friendship is on the line.`,
          rows: [["Friend", who], ["Capital received", fm(amt)], ["Consequence", "Extra capital, friendship at risk"], ["Possible events", "Crash · They ask for it back early"]],
          choices: [["Take the money", () => {
            gainU(amt);
            inv.friend = { who, amt, since: yearNow() };
            inv.risky.push({ k: "friend", y: yearNow() + 1, done: false, amt, who });
            pushNews(`You are now managing ${who}'s investments`);
            card("Friend's money", `${who} transferred you ${fm(amt)}. It is in your account now. If the market turns or ${who} wants it back early, things get awkward.`, [["Capital", fm(amt)], ["Friend", who]], () => riskyScreen(back), E("1f91d"));
          }], ["Back", () => riskyScreen(back)]],
        });
      });
      click("wrShort", () => {
        if (cashU() < 1200) return card("Not enough cash", "A short needs collateral plus fees. You need at least about $2,000 of buying power.", [], () => riskyScreen(back), E("1f4c9"));
        const pool = allTk().filter((t) => co(t) && !co(t).priv && !(W().short[t]));
        if (!pool.length) return card("No target", "Every listed company is already in your short book.", [], () => riskyScreen(back), E("1f4c9"));
        const tk = pick(pool);
        const usd = Math.max(1000, Math.round(Math.min(cashU() * 1.4, netWorthU() * 0.05)));
        jCard({
          tag: "Risky plays", iconSrc: E("1f4c9"), title: "Short a company",
          lead: `Borrow shares of ${tk} and sell them, betting the price falls. The company and its CEO will notice.`,
          rows: [["Target", tk], ["Short size", fm(usd)], ["Collateral locked", fm(usd * 0.5)], ["Consequence", "You win if it falls, you make enemies"], ["Possible events", "Unexpected rebound · The CEO comes after you"]],
          choices: [["Open the short", () => {
            const r = X.openShort(tk, usd);
            if (r && r.err) return card("Can't do it", r.err, [], () => riskyScreen(back), E("1f4c9"));
            inv.enemies = (inv.enemies || 0) + 1;
            inv.risky.push({ k: "short", y: yearNow() + 1, done: false, tk, usd });
            pushNews(`You shorted ${tk}. The company noticed.`);
            card("Short opened", `You sold ${r.sh.toFixed(0)} borrowed shares of ${tk} at ${px2(price_(tk))}. The bet is live.`, [["Shorted", tk], ["Shares", r.sh.toFixed(0)], ["Collateral", fm(usd * 0.5)]], () => riskyScreen(back), E("1f4c9"));
          }], ["Back", () => riskyScreen(back)]],
        });
      });
      sList.scrollTop = 0;
    }

    function riskyYearly() {
      const inv = I(), y = yearNow();
      for (const ev of inv.risky || []) {
        if (ev.done || ev.y > y) continue;
        ev.done = true;
        if (ev.k === "insider") {
          if (rnd() < 0.4) {
            if (rnd() < 0.5) {
              const fine = Math.min(cashU(), Math.max(1000, ev.profit * 0.6));
              if (fine > 0) spendU(fine);
              pushNews(`Subpoena: you paid ${fm(fine)} over the ${ev.tk} insider trade`);
              X.queue(() => X.card("Subpoena", `Regulators subpoenaed your trading records for ${ev.tk}. You paid ${fm(fine)} in penalties.`, [["Penalty", fm(fine)]], null, E("1f4dc")));
            } else {
              const fine = Math.min(cashU(), Math.max(1000, ev.profit * 1.2));
              if (fine > 0) spendU(fine);
              inv.heat = (inv.heat || 0) + 1;
              pushNews(`Your insider source at ${ev.tk} told regulators everything`);
              X.queue(() => X.card("Your source talked", `The source who gave you the ${ev.tk} tip cut a deal with prosecutors. You paid ${fm(fine)} and your name is in the file.`, [["Penalty", fm(fine)]], null, E("1f575-fe0f")));
            }
          }
        } else if (ev.k === "friend") {
          const who = inv.friend ? inv.friend.who : ev.who;
          const amt = inv.friend ? inv.friend.amt : ev.amt;
          const roll = rnd();
          if (roll < 0.35) {
            const lost = Math.min(amt, Math.round(amt * (0.35 + rnd() * 0.3)));
            const back = Math.max(0, amt - lost);
            const paid = Math.min(cashU(), back);
            if (paid > 0) spendU(paid);
            inv.friend = null;
            pushNews(`The account you managed for ${who} crashed`);
            X.queue(() => X.card("The account crashed", `${who}'s money took a hit of ${fm(lost)}. You used ${fm(paid)} of your own cash to cover the rest. The friendship is strained.`, [["Lost", fm(lost)], ["You covered", fm(paid)]], null, E("1f4c9")));
          } else if (roll < 0.7) {
            const paid = Math.min(cashU(), amt);
            if (paid > 0) spendU(paid);
            inv.friend = null;
            pushNews(`${who} asked for their money back early`);
            X.queue(() => X.card("They want it back", `${who} asked for the ${fm(amt)} back early. You returned ${fm(paid)}${paid < amt ? ", and had to scramble the rest" : ""}.`, [["Returned", fm(paid)]], null, E("1f91d")));
          } else {
            const paid = Math.min(cashU(), amt);
            if (paid > 0) spendU(paid);
            inv.friend = null;
            pushNews(`${who} moved their money to another manager`);
          }
        } else if (ev.k === "short") {
          if (rnd() < 0.45) {
            if (rnd() < 0.5) {
              const w = W();
              const jump = 0.12 + rnd() * 0.18;
              if (w.px[ev.tk]) w.px[ev.tk] *= 1 + jump;
              pushNews(`${ev.tk} stages an unexpected rebound, up ${Math.round(jump * 100)}%`);
              X.queue(() => X.card("Unexpected rebound", `${ev.tk} jumped ${Math.round(jump * 100)}% and squeezed your short.`, [["Move", pct(jump)]], null, E("1f4c8")));
            } else {
              const fine = Math.min(cashU(), Math.max(1000, ev.usd * 0.4));
              if (fine > 0) spendU(fine);
              pushNews(`The CEO of ${ev.tk} sued you over your short position`);
              X.queue(() => X.card("The CEO comes after you", `The CEO of ${ev.tk} took your short personally. Legal fees and pressure cost you ${fm(fine)}.`, [["Legal cost", fm(fine)]], null, E("1f4bc")));
            }
          }
        }
      }
      if (inv.risky.length > 30) inv.risky = inv.risky.slice(-30);
    }

    // ------------------------------------------------------------------ time hooks
    function quarter(quiet) {
      const inv = I(), w = W();
      for (const sc of inv.scandals) {
        if (sc.resolved) continue;
        sc.stage = (sc.stage || 0) + 1;
        if (sc.stage >= 3) resolveScandal(sc);
      }
      const active = inv.scandals.filter((s) => !s.resolved).length;
      if (active < 3 && rnd() < 0.16) startScandal(quiet);
    }
    function yearly() {
      const inv = I();
      fundYearly();
      riskyYearly();
      for (const p of inv.insiders) {
        if (!p) continue;
        if (p.trust >= 60 && rnd() < 0.45) {
          const c = co(p.tk);
          if (c) {
            const good = rnd() < clampN((p.trust - 40) / 100, 0.2, 0.7);
            pushNews(`Insider tip: ${p.name} at ${c.n} hints at ${good ? "stronger results" : "weaker results"} ahead`, p.tk);
          }
        }
      }
    }

    window.FL_WS_INVESTOR = {
      open, sub, quarter, yearly, ratingOf, insiderBoost, influenceOf, riskMult, strategy: () => I().strategy,
      riskyScreen, riskyYearly,
      state: I, STRATS, legacyRank, legacyScore,
    };
    console.log("[ws-investor] loaded");
  }
})();
