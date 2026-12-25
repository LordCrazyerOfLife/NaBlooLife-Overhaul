/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.
*/
/* [mod] Conglomerate (ws-corporate.js): capa corporativa de Wall Street. Accionista mayor (5%), asiento en la junta (10%),
 * votación de la junta (nombramientos, fusiones, adquisiciones, políticas), inversionista activista, adquisición hostil (oferta
 * pública con prima), fusiones, privatización, nombramiento de ejecutivos y holding con empresas propias. Se apoya en wall-street.js.
 * Estado: state.ws.corp. Textos en inglés (i18n lo hace freebuff). */
(() => {
  "use strict";
  if (window.FL_WS_CORP) return;

  function boot(n) {
    if (window.FL_WS) return init(window.FL_WS);
    if ((n || 0) < 400) setTimeout(() => boot((n || 0) + 1), 80);
  }
  boot(0);

  function init(X) {
    const { sfx, W, co, allTk, price_, mcap, fm, big, px2, pct, esc, row, sec, pc, click, open_, card, list, E, cashU, spendU, gainU, netWorthU, pushNews, diary, SECN, SECTORS, clampN, rnd, ri, pick, queue, CHEV_, A } = X;
    const NAME = "Conglomerate", ICON = "special/business.png";
    const C = () => (W().corp ||= { debt: 0, holding: null, board: [], votes: [], wins: 0, won: [], founded: 0, log: [] });
    const log = (t) => { const c = C(); c.log.unshift({ a: state.age, t }); if (c.log.length > 14) c.log.length = 14; };

    // ---------------------------------------------------------------- participación
    const totalSh = (tk) => (co(tk).sh || 1) * 1e6;
    const heldPos = (tk) => (W().pos[tk] ? W().pos[tk].sh : 0);
    const heldHold = (tk) => { const h = C().holding; return h ? h.subs.filter((s) => s.kind === "public" && s.tk === tk).reduce((n, s) => n + s.sh, 0) : 0; };
    const stake = (tk) => (heldPos(tk) + heldHold(tk)) / totalSh(tk);
    const holdings = () => allTk().map((t) => [t, stake(t)]).filter(([, s]) => s > 0.0005).sort((a, b) => b[1] - a[1]);
    const tier = (s) => (s >= 0.95 ? "Near-total owner" : s >= 0.5 ? "Controlling shareholder" : s >= 0.25 ? "Blocking stake" : s >= 0.1 ? "Board-level stake" : s >= 0.05 ? "Major shareholder" : s >= 0.03 ? "Activist stake" : "Small holder");
    const seat = (tk) => C().board.includes(tk);
    const wealth = () => netWorthU() + holdingValue() - C().debt;
    const unlocked = () => netWorthU() >= 1e6 || holdings().some(([, s]) => s >= 0.05) || !!C().holding;

    // ---------------------------------------------------------------- holding
    const holdingValue = () => {
      const h = C().holding;
      if (!h) return 0;
      let v = h.cash;
      for (const s of h.subs) v += s.kind === "public" ? s.sh * price_(s.tk) : s.val;
      return v;
    };
    function fund(cost) { // usa efectivo y, si no alcanza, deuda de adquisición (tope 60% de tu patrimonio)
      const c = C(), w = W();
      const cash = cashU();
      const need = Math.max(0, cost - cash);
      const cap = Math.max(0, netWorthU() * 0.6 - c.debt);
      if (need > cap + 1e-6) return false;
      if (need > 0) { c.debt += need; spendU(cash); } else spendU(cost);
      return true;
    }
    function sellPos(tk, sh) { // quita acciones de tu portafolio sin pagar nada (ya se compraron)
      const p = W().pos[tk]; if (!p) return;
      const f = Math.min(1, sh / p.sh); p.sh -= sh; p.cost -= p.cost * f; if (p.sh < 1e-6) delete W().pos[tk];
    }
    function addPos(tk, sh, cost) { const p = (W().pos[tk] ||= { sh: 0, cost: 0 }); p.sh += sh; p.cost += cost; }

    // ---------------------------------------------------------------- pantalla principal
    function sub() {
      const c = C();
      if (!unlocked()) return "Locked: reach $1M net worth or a 5% stake";
      const s = holdings();
      return s.length ? `${s.length} stake${s.length > 1 ? "s" : ""}${c.holding ? " · " + esc(c.holding.n) : ""}` : "Build your corporate influence";
    }
    function open(back) {
      const c = C();
      const bk = back || X.main;
      if (!unlocked()) return card(NAME, "You need $1M in net worth or a 5% stake in a company to play at this level.", [], bk);
      open_(NAME, bk);
      const hs = holdings();
      const h = c.holding;
      sList.innerHTML =
        sec("Your position") +
        row("cwSt", ICON, `Corporate net worth ${fm(wealth())}`, [pc(`Debt ${fm(c.debt)}`), pc(`Holding ${fm(holdingValue())}`), pc(`${hs.length} stakes`)].join(" · "), false, " ") +
        sec("Shareholdings") +
        (hs.length ? hs.slice(0, 20).map(([tk, s], i) => row("cwS" + i, E("1f4ca"), `${tk} · ${esc(co(tk).n)}`, `${(s * 100).toFixed(2)}% · ${tier(s)}${seat(tk) ? " · board seat" : ""}`, false, CHEV_())).join("") : row("cwS0", E("1f4ca"), "No stakes yet", "Buy shares in the Stock Market. 5% makes you a major shareholder.", false, " ")) +
        sec("Corporate actions") +
        row("cwBoard", E("1f3db-fe0f"), "Board Room", `${c.board.length} seats · ${c.votes.length} votes waiting`, false, CHEV_()) +
        row("cwAct", E("1f4e3"), "Activist Campaign", "Pressure a company (needs a 3% stake)", false, CHEV_()) +
        row("cwTake", E("2696-fe0f"), "Hostile Takeover", "Tender offer for control", false, CHEV_()) +
        row("cwExe", E("1f454"), "Executive Appointment", "Pick the CEO of a company you control", false, CHEV_()) +
        row("cwPriv", E("1f512"), "Take Private", "Buy the rest and delist (needs 70%+)", false, CHEV_()) +
        sec("Empire") +
        row("cwHold", E("1f3e2"), h ? esc(h.n) : "Create a Holding Company", h ? `${h.subs.length} subsidiaries · cash ${fm(h.cash)}` : `Costs ${fm(250000)}. Manage everything under one parent.`, false, CHEV_()) +
        row("cwDebt", E("1f4b3"), "Acquisition debt", c.debt > 0 ? `Owe ${fm(c.debt)} at ${(W().rate + 3).toFixed(1)}%` : "No debt", c.debt <= 0, CHEV_()) +
        sec("Log") + (c.log.length ? c.log.slice(0, 5).map((l, i) => row("cwL" + i, E("1f4dd"), esc(l.t), `Age ${l.a}`, false, " ")).join("") : row("cwL0", E("1f4dd"), "Nothing yet", "", false, " "));
      hs.slice(0, 20).forEach(([tk], i) => click("cwS" + i, () => stakeScreen(tk, () => open(bk))));
      click("cwBoard", () => board(() => open(bk)));
      click("cwAct", () => activist(() => open(bk)));
      click("cwTake", () => takeover(() => open(bk)));
      click("cwExe", () => exec(() => open(bk)));
      click("cwPriv", () => privatize(() => open(bk)));
      click("cwHold", () => holdingScreen(() => open(bk)));
      click("cwDebt", () => { const r = Math.min(c.debt, cashU()); if (r <= 0) return card("Can't repay", "No cash.", [], () => open(bk)); spendU(r); c.debt -= r; card("Debt repaid", `You paid back ${fm(r)}.`, [], () => open(bk)); });
    }
    function stakeScreen(tk, back) {
      const s = stake(tk), c = co(tk), cp = C();
      open_(`${tk} · ${tier(s)}`, back);
      const perks = [];
      if (s >= 0.05) perks.push("Insider briefing: " + (W().fin[tk].g > 0.08 ? "management guides for strong growth" : W().fin[tk].g < 0 ? "management expects a tough year" : "a steady year ahead"));
      if (s >= 0.05) perks.push("Half-price commissions on this company");
      if (s >= 0.1) perks.push("Can request a board seat");
      if (s >= 0.25) perks.push("Blocking minority on votes");
      if (s >= 0.5) perks.push("Control: appoint the CEO and merge it");
      sList.innerHTML = sec("Stake") + row("wsk", E("1f4ca"), `${(s * 100).toFixed(2)}% of ${esc(c.n)}`, `Worth ${fm(s * mcap(tk))} · ${tier(s)}`, false, " ") + sec("Privileges") + (perks.length ? perks.map((p, i) => row("wp" + i, E("2705"), esc(p), "", false, " ")).join("") : row("wp0", E("1f4a1"), "None yet", "Reach 5% to unlock them.", false, " ")) +
        sec("Actions") + row("wsSeat", E("1f3db-fe0f"), seat(tk) ? "You hold a board seat" : "Request a board seat", seat(tk) ? "Vote on the company's big decisions" : "Needs 10%", seat(tk) || s < 0.1, CHEV_()) + row("wsTr", E("1f3e2"), "Move to holding company", cp.holding ? "Manage it from the holding" : "Create a holding first", !cp.holding || heldPos(tk) <= 0, CHEV_()) + row("wsCo", E("1f4c8"), "Open company page", "Trade, financials, news", false, CHEV_());
      click("wsSeat", () => {
        const p = clampN(0.35 + s * 2 + (window.FL_WS_INVESTOR && FL_WS_INVESTOR.insiderBoost ? FL_WS_INVESTOR.insiderBoost(tk) : 0), 0.2, 0.95);
        if (rnd() < p) { cp.board.push(tk); log(`Joined the board of ${co(tk).n}`); pushNews(`${esc(co(tk).n)} adds a major shareholder to the board`, tk); card("Board seat", `The board voted you in at ${co(tk).n}.`, [], () => twist(tk, () => stakeScreen(tk, back))); }
        else card("Seat refused", "The board closed ranks. Buy more shares or try an activist campaign.", [], () => twist(tk, () => stakeScreen(tk, back)));
      });
      click("wsTr", () => { const sh = heldPos(tk), p = W().pos[tk]; const cost = p.cost; sellPos(tk, sh); cp.holding.subs.push({ kind: "public", tk, sh, cost }); log(`Moved ${tk} into ${cp.holding.n}`); card("Moved", `${tk} now sits inside your holding company.`, [], () => stakeScreen(tk, back)); });
      click("wsCo", () => X.company(tk, () => stakeScreen(tk, back)));
    }

    // ---------------------------------------------------------------- giros (eventos de 3 rutas tras cada jugada corporativa)
    // [titulo, texto, [[ruta, prob, si sale bien, si sale mal, dp bien, dp mal, costo USD]]]  ({co} = empresa)
    const TWISTS = [
      ["A reporter calls", "A financial reporter has your name and a draft about {co}. The story is out tonight either way.",
        [["Give an exclusive interview", 0.6, "The piece paints you as a steady hand. Analysts repeat your lines.", "You said one sentence too many and it became the headline.", 0.03, -0.04, 0], ["Send a short statement through PR", 0.75, "Clean, boring, and exactly enough. The story dies in a day.", "The statement reads cold. The article runs unflattering.", 0.01, -0.02, 15000], ["Ignore the call", 0.4, "Nothing happens and nobody remembers.", "The article runs with 'declined to comment' in bold.", 0, -0.03, 0]]],
      ["Rival fund circles", "Another fund just bought a chunk of {co} and has started calling your allies.",
        [["Call them and offer a deal", 0.6, "You split the agenda and keep the peace. The market calms.", "They used the call to scout you. They publish a counter-plan.", 0.03, -0.03, 0], ["Buy their shares if you can", 0.5, "A small block changes hands and you keep the upper hand.", "The price jumps against you the moment you bid.", 0.04, -0.02, 200000], ["Ask the board for a poison pill", 0.55, "The board adopts it. The rival backs off.", "The board hesitates and shareholders grumble about entrenchment.", 0.01, -0.03, 0]]],
      ["Analyst downgrade", "A big bank's analyst downgrades {co} and blames 'governance noise'. The phone is ringing.",
        [["Publish your plan for the company", 0.6, "The plan lands well and the downgrade looks early.", "The plan reads vague and the doubters feel proven right.", 0.04, -0.03, 0], ["Buy more on the dip", 0.5, "You bought near the low. The market turns.", "It kept sliding and your average got worse.", 0.05, -0.04, 100000], ["Stay quiet and wait", 0.45, "Noise fades. The stock drifts back.", "Silence is read as weakness.", 0.01, -0.03, 0]]],
      ["Union and workers", "The workers at {co} are organizing and want to know where you stand.",
        [["Back a pay deal", 0.65, "Morale jumps and the numbers hold. Press calls it smart.", "The deal costs more than planned and margins feel it.", 0.03, -0.02, 0], ["Offer shares to the staff", 0.6, "The plan buys loyalty. People start acting like owners.", "The offer looks like a bribe and goes nowhere.", 0.04, -0.02, 50000], ["Hold the line", 0.4, "The talks end quietly. Output stays steady.", "A work stoppage hits the quarter.", 0, -0.05, 0]]],
      ["Regulator letter", "A regulator sends {co} a letter with a deadline and a lot of questions.",
        [["Hire a top law firm", 0.75, "The firm closes it fast and cheap. The letter goes away.", "The firm bills a lot and the regulator still wants more.", 0.02, -0.02, 80000], ["Cooperate openly", 0.6, "Openness earns goodwill. The case closes with a warning.", "You gave them more than they needed and now they have follow-ups.", 0.02, -0.04, 0], ["Fight it in public", 0.35, "You win the public argument and the regulator softens.", "The fight becomes the story. Shares sag.", 0.05, -0.07, 0]]],
      ["Leaked memo", "An internal memo from {co} hits a blog. It makes someone look bad and it might be you.",
        [["Own it and explain", 0.65, "Straight talk works. People forget by Friday.", "Explaining only gave the story more oxygen.", 0.02, -0.03, 0], ["Find the leaker quietly", 0.45, "You close the leak without a scene.", "The hunt leaks too and now it is a second story.", 0.01, -0.05, 0], ["Pay for a friendly counter-story", 0.55, "The counter-story lands and drowns the first.", "Readers smell the PR and it backfires.", 0.03, -0.04, 40000]]],
      ["Surprise dividend talk", "Shareholders at {co} are asking for a special payout.",
        [["Push for the payout", 0.55, "Cash lands in everyone's account and the stock cheers.", "It drains the company and growth plans slow.", 0.05, -0.04, 0], ["Push for a buyback instead", 0.6, "Fewer shares out there and a nice bump.", "The buyback is timed badly at a local high.", 0.04, -0.03, 0], ["Argue to reinvest", 0.5, "A big project gets funded and the long view wins.", "The project slips and patience runs out.", 0.03, -0.04, 0]]],
      ["A bold new product", "The team at {co} brings a risky new product idea and wants your blessing.",
        [["Fund it fully", 0.45, "It ships well and the press loves it.", "It ships late and the reviews are rough.", 0.08, -0.06, 150000], ["Run a small pilot first", 0.7, "The pilot works and you scale with confidence.", "The pilot is lukewarm. A quiet shelve.", 0.03, -0.01, 30000], ["Kill it and stay safe", 0.55, "Safe quarters, calm owners.", "A rival launches the same idea and takes the headlines.", 0.01, -0.03, 0]]],
    ];
    let lastTwist = -1;
    function twist(tk, next) {
      let i; do i = Math.floor(rnd() * TWISTS.length); while (i === lastTwist && TWISTS.length > 1);
      lastTwist = i;
      const [t, l, opts] = TWISTS[i], name = co(tk).n;
      jCard({
        tag: NAME, iconSrc: E("1f4e3"), title: t, lead: l.replace(/\{co\}/g, name), rows: [],
        choices: opts.map(([lab, p, win, lose, dw, dl, cost]) => [lab + (cost ? ` (${fm(cost)})` : ""), () => {
          let ok = rnd() < p;
          if (cost) { if (cashU() >= cost) spendU(cost); else ok = false; }
          const dp = ok ? dw : dl;
          if (W().px[tk]) W().px[tk] *= 1 + dp;
          if (!ok && cost && cashU() < cost) { /* sin fondos: sale mal */ }
          card(ok ? "It worked" : "It backfired", ok ? win : lose, [["Stock move", pct(dp)]], next);
        }]),
      });
    }

    // ---------------------------------------------------------------- junta y votos
    const VOTES = [
      { t: "Appoint a new CEO", opts: ["Promote the insider", "Hire a star outsider", "Back the activist's pick"], fx: [[0.01, 0.003], [0.04, 0.0], [0.02, 0.006]], key: "exec" },
      { t: "Approve a merger", opts: ["Approve the merger", "Reject it", "Demand better terms"], fx: [[0.05, 0.002], [-0.01, 0], [0.03, 0.004]], key: "merger" },
      { t: "Acquisition of a rival", opts: ["Approve the buy", "Block it", "Approve with a price cap"], fx: [[0.04, 0.001], [-0.02, 0.002], [0.02, 0.003]], key: "acq" },
      { t: "Capital policy", opts: ["Pay a big dividend", "Reinvest in growth", "Buy back shares"], fx: [[0.02, 0], [0.03, -0.004], [0.04, 0.002]], key: "policy" },
      { t: "Executive pay package", opts: ["Approve it", "Cut it in half", "Tie it to performance"], fx: [[-0.02, 0], [0.01, 0], [0.03, 0.002]], key: "pay" },
    ];
    function genVotes() {
      const c = C();
      c.votes = [];
      for (const tk of c.board.slice()) {
        if (stake(tk) < 0.05) { c.board = c.board.filter((x) => x !== tk); continue; }
        const v = pick(VOTES);
        c.votes.push({ tk, i: VOTES.indexOf(v) });
      }
    }
    function board(back) {
      const c = C();
      list("Board Room", c.votes.map((v, i) => ({ id: i, icon: E("1f3db-fe0f"), t: `${v.tk}: ${VOTES[v.i].t}`, s: `Your vote weight ${(stake(v.tk) * 100).toFixed(1)}%` })), (i) => {
        const v = c.votes[i], def = VOTES[v.i], s = stake(v.tk), name = esc(co(v.tk).n);
        jCard({ tag: NAME, iconSrc: E("1f3db-fe0f"), title: `${name}: ${def.t}`, lead: `The board is split. Your ${(s * 100).toFixed(1)}% decides how hard your side pushes. ${s >= 0.25 ? "You hold a blocking stake." : ""}`, rows: [], choices: [
          ...def.opts.map((o, k) => [o, () => {
            const win = rnd() < clampN(0.3 + s * 2.2 + (window.FL_WS_INVESTOR && FL_WS_INVESTOR.insiderBoost ? FL_WS_INVESTOR.insiderBoost(v.tk) * 0.5 : 0) + (k === 2 ? 0.1 : 0), 0.15, 0.95);
            const [dp, dm] = def.fx[k];
            c.votes.splice(i, 1);
            if (win) { W().px[v.tk] *= 1 + dp; W().fin[v.tk].m = clampN(W().fin[v.tk].m + dm, 0.005, 0.5); if (v.i === 0 && k !== 1) {} c.wins++; log(`Won a vote at ${co(v.tk).n}: ${def.t}`); diary(v.tk, `Board backs a shareholder: ${def.t}`); card("Your side won", `The board went your way. The market liked it.`, [["Stock move", pct(dp)]], () => twist(v.tk, () => board(back))); }
            else { W().px[v.tk] *= 1 - Math.abs(dp) * 0.4; diary(v.tk, `Board overrules a major shareholder: ${def.t}`); card("Outvoted", "The rest of the board overruled you. It stung, and the stock noticed.", [["Stock move", pct(-Math.abs(dp) * 0.4)]], () => twist(v.tk, () => board(back))); }
          }]), ["Back", () => board(back)] ] });
      }, back, sec(`${c.board.length} board seat${c.board.length === 1 ? "" : "s"}`));
    }

    // ---------------------------------------------------------------- activista
    const DEMANDS = [
      { id: "buyback", t: "Demand a share buyback", cost: 100000, g: 0, m: 0, px: 0.06 },
      { id: "ceo", t: "Demand the CEO's resignation", cost: 250000, g: 0.01, m: 0.01, px: 0.08, ceo: true },
      { id: "spin", t: "Demand a spin-off of weak divisions", cost: 400000, g: -0.01, m: 0.03, px: 0.1 },
      { id: "cost", t: "Demand a cost-cutting plan", cost: 150000, g: 0, m: 0.025, px: 0.05 },
    ];
    function activist(back) {
      const cands = holdings().filter(([, s]) => s >= 0.03);
      list("Activist Campaign", cands.map(([tk, s]) => ({ id: tk, icon: E("1f4e3"), t: `${tk} · ${esc(co(tk).n)}`, s: `${(s * 100).toFixed(2)}% · CEO ${esc(co(tk).ceo)}` })), (tk) => {
        const s = stake(tk);
        jCard({ tag: NAME, iconSrc: E("1f4e3"), title: `Campaign at ${co(tk).n}`, lead: `You hold ${(s * 100).toFixed(2)}%. The press and other shareholders will take sides.`, rows: [], choices: [
          ...DEMANDS.map((d) => [`${d.t} (${fm(d.cost)})`, () => {
            if (cashU() < d.cost) return card("Can't do it", "Campaigns cost money (lawyers, PR, a proxy fight).", [], () => activist(back));
            spendU(d.cost);
            const mgmt = clampN(50 + W().fin[tk].g * 150, 10, 90);
            const win = rnd() < clampN(0.25 + s * 3 - (mgmt - 50) / 200, 0.1, 0.9);
            if (win) {
              W().px[tk] *= 1 + d.px; W().fin[tk].m = clampN(W().fin[tk].m + d.m, 0.005, 0.5); W().fin[tk].g = clampN(W().fin[tk].g + d.g, -0.15, 0.4);
              if (d.ceo) { W().co[tk] = Object.assign(W().co[tk] || {}, { ceo: pick(["Elena Maru", "Victor Hale", "Noor Aziz", "Daniel Roth", "Sofia Bellini"]) + "", ceoSince: state.age }); }
              pushNews(`Activist wins at ${co(tk).n}: ${d.t.toLowerCase()}`, tk); diary(tk, `Activist investor forces change: ${d.t.toLowerCase()}`); log(`Activist win at ${co(tk).n}`);
              card("Campaign won", `The board gave in${d.ceo ? `. New CEO: ${co(tk).ceo}` : ""}.`, [["Stock move", pct(d.px)]], () => twist(tk, () => activist(back)));
            } else { W().px[tk] *= 0.97; pushNews(`${co(tk).n} fights off an activist`, tk); card("Campaign failed", "Management rallied other shareholders and you lost the vote.", [["Spent", fm(d.cost)]], () => twist(tk, () => activist(back))); }
          }]), ["Back", () => activist(back)] ] });
      }, back);
    }

    // ---------------------------------------------------------------- adquisición hostil
    function takeover(back) {
      const tks = allTk().filter((t) => !co(t).priv && stake(t) < 0.5 && !co(t).reit).sort((a, b) => mcap(a) - mcap(b)).slice(0, 40);
      list("Hostile Takeover", tks.map((t) => ({ id: t, icon: E("2696-fe0f"), t: `${t} · ${esc(co(t).n)}`, s: `Cap ${big(mcap(t))} · you hold ${(stake(t) * 100).toFixed(1)}%` })), (tk) => {
        const need = Math.max(0, 0.51 - stake(tk));
        const px = price_(tk), shares = need * totalSh(tk);
        const offer = (prem) => px * (1 + prem);
        jCard({ tag: NAME, iconSrc: E("2696-fe0f"), title: `Take over ${co(tk).n}`, lead: `You need ${(need * 100).toFixed(1)}% more (${(shares / 1e6).toFixed(1)}M shares). A higher premium wins shareholders but costs more. Management may fight with a poison pill. You can borrow up to 60% of your net worth.`, rows: [], choices: [
          ...[[0.2, "Low"], [0.4, "Standard"], [0.7, "Knockout"]].map(([prem, nm]) => [`${nm} offer +${prem * 100}% (${fm(shares * offer(prem))})`, () => {
            const cost = shares * offer(prem);
            if (!fund(cost)) return card("Can't do it", `You can't finance ${fm(cost)}. Raise cash or reduce the target.`, [], () => takeover(back));
            const defend = clampN(0.5 - prem * 0.6 + (W().fin[tk].g > 0.1 ? 0.1 : 0), 0.05, 0.6);
            if (rnd() < defend) { const lost = cost * 0.03; pushNews(`${co(tk).n} defeats a hostile bid`, tk); diary(tk, "Management defeats a hostile bid with a poison pill"); card("Bid defeated", `A poison pill diluted you and the board refused. You walked away and paid ${fm(lost)} in fees.`, [], () => takeover(back)); refundBid(cost); return; }
            addPos(tk, shares, cost);
            W().px[tk] = offer(prem) * 0.92;
            log(`Took control of ${co(tk).n}`); pushNews(`${co(tk).n} falls to a hostile takeover`, tk); diary(tk, "Hostile takeover succeeds"); W().co[tk] = Object.assign(W().co[tk] || {}, { ceo: co(tk).ceo, ceoSince: state.age, mgmt: 40 });
            sfx("deal");
            card("Takeover succeeded", `You now control ${co(tk).n} with ${(stake(tk) * 100).toFixed(1)}%.`, [["Paid", fm(cost)]], () => twist(tk, () => takeover(back)));
          }]), ["Back", () => takeover(back)] ] });
      }, back);
    }
    function refundBid(cost) { // la oferta falló: lo que financiaste vuelve (menos tarifas ya cobradas)
      const c = C();
      const back = Math.max(0, cost - cost * 0.03);
      const fromDebt = Math.min(c.debt, back);
      c.debt -= fromDebt; gainU(back - fromDebt);
    }

    // ---------------------------------------------------------------- ejecutivos
    function exec(back) {
      const tks = holdings().filter(([, s]) => s >= 0.5);
      list("Executive Appointment", tks.map(([tk]) => ({ id: tk, icon: E("1f454"), t: `${tk} · ${esc(co(tk).n)}`, s: `CEO ${esc(co(tk).ceo)}` })), (tk) => {
        const cands = [["Insider veteran", 0.0, 0.002], ["Star outsider", 0.04, 0.0], ["Turnaround specialist", 0.02, 0.006]];
        jCard({ tag: NAME, iconSrc: E("1f454"), title: `Pick the CEO of ${co(tk).n}`, lead: "The best fit isn't always the loudest name.", rows: [], choices: [
          ...cands.map(([lab, dp, dm]) => [lab, () => {
            const F = ["Ana", "Ravi", "Lena", "Omar", "Chloe", "Marcus", "Priya", "Tomas", "Ingrid", "Dario"], L = ["Voss", "Kline", "Okafor", "Marlow", "Reyes", "Bianchi", "Holt", "Sato", "Dubois", "Quinn"];
            const name = pick(F) + " " + pick(L);
            const ok = rnd() < 0.7;
            W().co[tk] = Object.assign(W().co[tk] || {}, { ceo: name, ceoSince: state.age });
            if (ok) { W().px[tk] *= 1 + dp; W().fin[tk].m = clampN(W().fin[tk].m + dm, 0.005, 0.5); W().fin[tk].g = clampN(W().fin[tk].g + 0.01, -0.15, 0.4); }
            else W().px[tk] *= 0.96;
            diary(tk, `${name} named CEO by the controlling shareholder`); log(`Appointed ${name} CEO of ${co(tk).n}`);
            card(ok ? "A good hire" : "A rough start", ok ? `${name} settles in and the market approves.` : `${name} struggles in the first months. The stock dipped.`, [], () => twist(tk, () => exec(back)));
          }]), ["Back", () => exec(back)] ] });
      }, back);
    }

    // ---------------------------------------------------------------- privatizar
    function privatize(back) {
      const tks = holdings().filter(([, s]) => s >= 0.7);
      list("Take Private", tks.map(([tk, s]) => ({ id: tk, icon: E("1f512"), t: `${tk} · ${esc(co(tk).n)}`, s: `You hold ${(s * 100).toFixed(1)}% · buyout ${fm((1 - s) * mcap(tk) * 1.3)}` })), (tk) => {
        const s = stake(tk), cost = (1 - s) * mcap(tk) * 1.3;
        jCard({ tag: NAME, iconSrc: E("1f512"), title: `Take ${co(tk).n} private`, lead: `Buy the remaining ${((1 - s) * 100).toFixed(1)}% at a 30% premium (${fm(cost)}) and delist it. It stops trading and becomes a private subsidiary that pays your holding every year.`, rows: [], choices: [
          ["Do it", () => {
            const h = C().holding;
            if (!h) return card("Need a holding", "Create a holding company first. Private subsidiaries live there.", [], () => privatize(back));
            if (!fund(cost)) return card("Can't do it", `You can't finance ${fm(cost)}.`, [], () => privatize(back));
            const f = W().fin[tk], c = co(tk);
            const sh = heldPos(tk); const holdSh = heldHold(tk);
            sellPos(tk, sh);
            h.subs = h.subs.filter((x) => !(x.kind === "public" && x.tk === tk));
            h.subs.push({ kind: "private", id: "p_" + tk, n: c.n, sec: c.sec, rev: f.rev * 1e6, m: f.m, g: f.g, val: mcap(tk), own: 1 });
            W().co[tk] = Object.assign(W().co[tk] || {}, { gone: true, priv: true });
            pushNews(`${c.n} is taken private`, null); log(`Took ${c.n} private`); delete W().stop[tk];
            const b = C().board.indexOf(tk); if (b >= 0) C().board.splice(b, 1);
            card("Delisted", `${c.n} is yours alone. No more quarterly pressure.`, [["Paid", fm(cost)]], () => privatize(back));
          }], ["Back", () => privatize(back)] ] });
      }, back);
    }

    // ---------------------------------------------------------------- holding
    function holdingScreen(back) {
      const c = C(), h = c.holding;
      if (!h) {
        return jCard({ tag: NAME, iconSrc: E("1f3e2"), title: "Holding Company", lead: `A parent company that owns your stakes and subsidiaries. It pays 10% corporate tax on profits instead of the personal capital gains rate. Cost ${fm(250000)}.`, rows: [], choices: [
          ["Create it", () => { if (cashU() < 250000) return card("Can't do it", "You need $250K.", [], back); spendU(250000); c.holding = { n: pick(["Aurelian", "Northgate", "Blackwater", "Meridian", "Cedarline", "Ironbridge"]) + " " + pick(["Holdings", "Group", "Capital", "Partners"]), subs: [], cash: 0, founded: state.age }; log(`Founded ${c.holding.n}`); card("Holding created", `${c.holding.n} is open for business.`, [], () => holdingScreen(back)); }], ["Back", back] ] });
      }
      open_(h.n, back);
      sList.innerHTML = sec("Holding") + row("hh", E("1f3e2"), `${esc(h.n)} · value ${fm(holdingValue())}`, `Cash ${fm(h.cash)} · ${h.subs.length} subsidiaries`, false, " ") +
        sec("Subsidiaries") + (h.subs.length ? h.subs.map((s, i) => row("hs" + i, E(s.kind === "public" ? "1f4ca" : "1f3d7-fe0f"), s.kind === "public" ? `${s.tk} (${(stake(s.tk) * 100).toFixed(1)}%)` : esc(s.n), s.kind === "public" ? `Worth ${fm(s.sh * price_(s.tk))}` : `${s.kind} · value ${fm(s.val)} · profit ${fm(s.rev * s.m * (s.own || 1))}/yr`, false, CHEV_())).join("") : row("hs0", E("1f3d7-fe0f"), "None yet", "Move stakes in, found companies or merge", false, " ")) +
        sec("Actions") + row("hF", E("1f3d7-fe0f"), "Found a company", "Start a new business in an industry", false, CHEV_()) + row("hM", E("1f91d"), "Merge two companies", "Combine two subsidiaries you control", h.subs.filter((s) => s.kind !== "public").length < 2, CHEV_()) +
        row("hC", E("1f4b5"), "Take cash out", h.cash > 0 ? `Pay yourself ${fm(h.cash)} (15% tax)` : "Holding has no cash", h.cash <= 0) + row("hP", E("1f4e6"), "Put cash in", "Move personal cash into the holding", cashU() < 1000);
      h.subs.forEach((s, i) => click("hs" + i, () => subScreen(s, () => holdingScreen(back))));
      click("hF", () => foundCo(() => holdingScreen(back)));
      click("hM", () => merge(() => holdingScreen(back)));
      click("hC", () => { const x = h.cash; h.cash = 0; gainU(x * 0.85); W().taxPaid += x * 0.15; card("Paid out", `${fm(x * 0.85)} reached your account after tax.`, [], () => holdingScreen(back)); });
      click("hP", () => { const x = Math.min(cashU(), 1000000); spendU(x); h.cash += x; card("Funded", `${fm(x)} moved into ${h.n}.`, [], () => holdingScreen(back)); });
    }
    function subScreen(s, back) {
      const h = C().holding;
      if (s.kind === "public") return X.company(s.tk, back);
      open_(s.n, back);
      sList.innerHTML = sec("Subsidiary") + row("sx", E("1f3d7-fe0f"), esc(s.n), `${SECN[s.sec] || s.sec} · ${s.kind}`, false, " ") + row("sx2", E("1f4c8"), `Value ${fm(s.val)}`, `Revenue ${fm(s.rev)}/yr · margin ${(s.m * 100).toFixed(1)}% · growth ${(s.g * 100).toFixed(1)}%`, false, " ") +
        sec("Manage") + row("sI", E("1f4b5"), "Invest in expansion", `${fm(1000000)} for faster growth`, false) + row("sS", E("1f4b0"), "Sell it", `About ${fm(s.val * 0.9)}`, false);
      click("sI", () => { if (h.cash < 1000000 && cashU() < 1000000) return card("Can't do it", "You need $1M.", [], () => subScreen(s, back)); if (h.cash >= 1000000) h.cash -= 1000000; else spendU(1000000); s.g = clampN(s.g + 0.03, -0.1, 0.5); s.val *= 1.04; card("Expanding", "New capacity, new hires, a little more risk.", [], () => subScreen(s, back)); });
      click("sS", () => { const x = s.val * 0.9; h.cash += x; h.subs = h.subs.filter((y) => y !== s); log(`Sold ${s.n}`); card("Sold", `${fm(x)} landed in the holding company.`, [], back); });
    }
    function foundCo(back) {
      list("Found a Company", SECTORS.map((s) => ({ id: s, icon: E("1f3d7-fe0f"), t: SECN[s], s: `Startup cost ${fm(2000000)}` })), (sec_) => {
        const h = C().holding;
        if (h.cash < 2000000 && cashU() < 2000000) return card("Can't do it", "You need $2M to open a company.", [], back);
        if (h.cash >= 2000000) h.cash -= 2000000; else spendU(2000000);
        const nm = pick(["Apex", "Solara", "Brightfield", "Ironclad", "Kestrel", "Lumen", "Vantage", "Northstar"]) + " " + pick(["Labs", "Works", "Industries", "Systems", "Foods", "Logistics"]);
        h.subs.push({ kind: "own", id: "o_" + Date.now(), n: nm, sec: sec_, rev: 1500000, m: 0.08, g: 0.15 + rnd() * 0.1, val: 3000000, own: 1 });
        log(`Founded ${nm}`); C().founded++;
        card(nm, `A new ${SECN[sec_].toLowerCase()} company with a handful of employees and your name on the lease.`, [], back);
      }, back);
    }
    function merge(back) {
      const h = C().holding, ps = h.subs.filter((s) => s.kind !== "public");
      list("Merge Subsidiaries", ps.map((s) => ({ id: s.id, icon: E("1f91d"), t: esc(s.n), s: `${SECN[s.sec] || s.sec} · value ${fm(s.val)}` })), (id) => {
        const a = ps.find((s) => s.id === id);
        list(`Merge ${esc(a.n)} with…`, ps.filter((s) => s.id !== id).map((s) => ({ id: s.id, icon: E("1f91d"), t: esc(s.n), s: `${SECN[s.sec] || s.sec} · value ${fm(s.val)}` })), (id2) => {
          const b = ps.find((s) => s.id === id2);
          const nm = a.n.split(" ")[0] + "-" + b.n.split(" ")[0] + " " + pick(["Group", "Combined", "Industries"]);
          const ok = rnd() < 0.75;
          const rev = (a.rev + b.rev) * (ok ? 1.12 : 0.92);
          h.subs = h.subs.filter((s) => s !== a && s !== b);
          h.subs.push({ kind: "own", id: "m_" + Date.now(), n: nm, sec: a.val >= b.val ? a.sec : b.sec, rev, m: clampN((a.m + b.m) / 2 + (ok ? 0.02 : -0.02), 0.01, 0.4), g: clampN((a.g + b.g) / 2, -0.05, 0.4), val: (a.val + b.val) * (ok ? 1.15 : 0.9), own: 1 });
          log(`Merged ${a.n} and ${b.n}`);
          card(nm, ok ? "The integration went smoothly. Synergies showed up in the first report." : "Cultures clashed and costs ran over. The merger underperforms.", [], back);
        }, () => merge(back));
      }, back);
    }

    // ---------------------------------------------------------------- escenas de subsidiarias (3 opciones)
    const SUBSC = [
      { t: "A supplier raises prices", l: "{n}'s main supplier wants 20% more.", o: [["Absorb it", 0.8, "Margins shrink but nobody quits.", -0.01, 0.0], ["Switch suppliers", 0.55, "The new supplier is cheaper and just as good.", 0.015, 0.02], ["Buy the supplier", 0.4, "You own the supply chain now.", 0.03, 0.08]] },
      { t: "A rival is for sale", l: "A smaller rival of {n} quietly goes on the market.", o: [["Buy it", 0.55, "The rival folds into {n} and sales jump.", 0.02, 0.12], ["Pass", 0.95, "You keep your cash and your focus.", 0, 0], ["Poach their best people", 0.6, "Their top team walks over to you.", 0.01, 0.05]] },
      { t: "Union talks", l: "Workers at {n} ask for better pay.", o: [["Give a raise", 0.9, "Morale up, margin down.", -0.01, 0.02], ["Negotiate hard", 0.55, "A fair deal, quickly.", 0.005, 0.01], ["Refuse", 0.4, "A strike hits production for months.", -0.03, -0.1]] },
      { t: "New product window", l: "{n} could launch a new line this year.", o: [["Launch big", 0.45, "It sold out.", 0.02, 0.2], ["Launch small", 0.75, "A modest launch, healthy reviews.", 0.01, 0.06], ["Wait", 0.95, "Safe, and a little boring.", 0, 0]] },
      { t: "Tax audit", l: "The tax office opens an audit on {n}.", o: [["Hire the best lawyers", 0.75, "Clean result.", 0, 0], ["Settle", 0.9, "A fine and it's over.", -0.005, -0.02], ["Fight in court", 0.4, "You won, and set a precedent.", 0.005, 0.03]] },
    ];
    function subEvent() {
      const h = C().holding;
      const ps = h && h.subs.filter((s) => s.kind !== "public");
      if (!ps || !ps.length) return;
      const s = pick(ps), sc = pick(SUBSC);
      queue(() => jCard({ tag: NAME, iconSrc: E("1f3d7-fe0f"), title: `${s.n}: ${sc.t}`, lead: sc.l.replace(/\{n\}/g, s.n), rows: [], choices: sc.o.map(([lab, p, txt, dm, dv]) => [lab, () => {
        const ok = rnd() < p;
        if (ok) { s.m = clampN(s.m + dm, 0.005, 0.5); s.val *= 1 + dv; } else { s.val *= 1 - Math.abs(dv) * 0.5; s.m = clampN(s.m - 0.01, 0.005, 0.5); }
        card(s.n, ok ? txt.replace(/\{n\}/g, s.n) : "It didn't go the way you hoped.", [["Value", fm(s.val)]], null, E("1f3d7-fe0f"));
      }]) }));
    }

    // ---------------------------------------------------------------- tiempo
    function quarter(quiet) {
      const c = C();
      if (c.debt > 0) c.debt *= 1 + (W().rate + 3) / 400;
    }
    function yearly() {
      const c = C(), w = W();
      genVotes();
      const h = c.holding;
      if (h) {
        let inc = 0;
        for (const s of h.subs) {
          if (s.kind === "public") { const cc = co(s.tk); if (cc && cc.div) inc += s.sh * price_(s.tk) * cc.div; continue; }
          s.rev *= 1 + s.g + 0.04 * X.gauss();
          s.g = clampN(s.g * 0.9 + 0.01, -0.1, 0.4);
          s.m = clampN(s.m + 0.006 * X.gauss(), 0.005, 0.5);
          const profit = s.rev * s.m * (s.own || 1);
          inc += profit * 0.7;
          s.val = Math.max(0, profit * 12 * (1 + s.g * 4));
        }
        h.cash += inc * 0.9;
        W().taxPaid += inc * 0.1;
        if (inc > 0 && rnd() < 0.7) subEvent();
      }
      if (c.debt > 0) { const intr = c.debt * 0.0; }
      // la junta y los votos se notifican
      if (c.votes.length) queue(() => card("Board Room", `${c.votes.length} vote${c.votes.length > 1 ? "s" : ""} are waiting for you in the Conglomerate screen.`, []));
    }
    function onSell(tk) { const c = C(); if (c.board.includes(tk) && stake(tk) < 0.05) { c.board = c.board.filter((x) => x !== tk); log(`Lost your board seat at ${co(tk).n}`); } }

    window.FL_WS_CORP = { open, sub, quarter, yearly, onSell, stake, tier, wealth, holdingValue, state: C, board, stakeScreen, holdings };
    console.log("[ws-corporate] loaded");
  }
})();
