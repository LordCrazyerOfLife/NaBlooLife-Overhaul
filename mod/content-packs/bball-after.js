/* [mod] Basketball life after retirement for NaBlooLife (bball-after.js).
 * Hooks into FL_NBA. State: state.nba.after. Careers: coach, GM, owner, analyst, academy.
 */
(() => {
  "use strict";
  if (window.FL_BBAFTER) return;
  const G = () => window.FL_NBA;
  const rp = (a) => a[Math.floor(Math.random() * a.length)];
  const rch = (p) => Math.random() < p;
  const rcl = (v, a, b) => Math.max(a, Math.min(b, v));
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const rusd = (n) => (typeof usd === "function" ? usd(n) : "$" + Math.round(n).toLocaleString("en-US"));
  const rcard = (o) => { try { jCard(o); } catch (e) {} };
  const rnote = (t, b, cb) => { try { notice(t, b, cb || null, true); } catch (e) {} };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;" })[c]);
  const ifx = () => (typeof window.inflFx === "function" ? window.inflFx() : 1);
  const rstat = (k, d) => { if (state.stats) state.stats[k] = rcl((Number(state.stats[k]) || 0) + d, 0, 100); };

  function ensureAfter(n) {
    if (!n.after || typeof n.after !== "object") n.after = { career: null, coach: null, gm: null, owner: null, analyst: null, academy: null, history: [] };
    if (!Array.isArray(n.after.history)) n.after.history = [];
    return n.after;
  }
  function setJob(job) {
    const N = G(); if (!N) return;
    // use nba job conventions: state.job.nba or similar fields accepted by game
    state.job = { t: job.t, c: job.c || "Basketball", emp: job.emp || "Basketball", pay: Math.round(job.pay || 0), icon: job.icon || "bball/ball.png", nba: !!job.nba, bballAfter: true, perf: job.perf == null ? 60 : job.perf, yrs: job.yrs || 0 };
    if (N.api.render) N.api.render();
  }
  function clearAfterJob() { if (state.job && state.job.bballAfter) { state.job = null; if (G() && G().api.render) G().api.render(); } }

  function openAfter() {
    const N = G(); if (!N) { rnote("After basketball", "NBA system not ready."); return; }
    const n = N.state(); if (!n) return;
    ensureAfter(n);
    const choices = [];
    choices.push(["Coach", () => startCoach()]);
    choices.push(["GM / President", () => startGM()]);
    choices.push(["Franchise owner", () => startOwner()]);
    choices.push(["TV Analyst", () => startAnalyst()]);
    choices.push(["Start an academy", () => startAcademy()]);
    if (n.after.career) choices.push(["Current path: " + n.after.career, () => openCurrent()]);
    choices.push(["Back", () => { try { N.open(); } catch {} }]);
    rcard({ iconSrc: "bball/ball.png", title: "After basketball", lead: "Your playing days are over. Pick your next path.", choices });
  }

  function openCurrent() {
    const N = G(); if (!N) return;
    const n = N.state(); const A = ensureAfter(n);
    if (A.career === "coach") return openCoach();
    if (A.career === "gm") return openGM();
    if (A.career === "owner") return openOwner();
    if (A.career === "analyst") return openAnalyst();
    if (A.career === "academy") return openAcademy();
    openAfter();
  }

  function startCoach() {
    const N = G(); const n = N.state(); const A = ensureAfter(n);
    A.career = "coach";
    A.coach = { role: "Assistant Coach", team: rp(["Boston", "Miami", "Chicago", "Los Angeles", "New York", "Dallas", "Denver", "Phoenix"]), wins: 0, losses: 0, seasons: 0, coty: 0, fired: false };
    setJob({ t: "Assistant Coach", c: "Basketball", emp: A.coach.team, pay: Math.round(250000 * ifx()), perf: 60, yrs: 0, nba: true });
    rcard({ iconSrc: "bball/ball.png", title: "Coaching career", lead: "You start as an assistant coach for " + esc(A.coach.team) + ".", rows: [["Role", A.coach.role], ["Salary", rusd(state.job.pay) + "/yr"]], ok: openCoach });
  }
  function openCoach() {
    const N = G(); const n = N.state(); const A = ensureAfter(n); const c = A.coach; if (!c) return openAfter();
    rcard({ iconSrc: "bball/ball.png", title: "Coach", lead: "You are a " + esc(c.role) + " at " + esc(c.team) + ".", rows: [["Record", c.wins + "-" + c.losses], ["Seasons", String(c.seasons)], ["COY", String(c.coty)]],
      choices: [["Run season", () => coachSeason()], ["Resign", () => { c.fired = true; A.career = null; clearAfterJob(); A.history.push({ type: "coach", ...c }); openAfter(); }], ["Back", openAfter]] });
  }
  function coachSeason() {
    const N = G(); const n = N.state(); const A = ensureAfter(n); const c = A.coach; if (!c || c.fired) return;
    const o = N.api.ovr();
    const base = rcl(0.35 + (o - 50) / 200 + (c.role === "Head Coach" ? 0.08 : 0), 0.2, 0.75);
    const wins = Math.round(82 * rcl(base + (Math.random() * 0.12 - 0.06), 0.15, 0.85));
    const losses = 82 - wins;
    c.wins += wins; c.losses += losses; c.seasons += 1;
    let msg = "Season finished: " + wins + "-" + losses + ".";
    if (c.role === "Assistant Coach" && wins >= 45 && rch(0.5)) { c.role = "Head Coach"; setJob({ t: "Head Coach", emp: c.team, pay: Math.round(1200000 * ifx()), perf: 65, yrs: 0, nba: true }); msg += " You were promoted to Head Coach."; }
    else if (c.role === "Head Coach") {
      if (wins >= 55 && rch(0.35)) { c.coty += 1; msg += " You won Coach of the Year!"; rstat("Happiness", 5); }
      if (wins < 30 && rch(0.5)) { c.fired = true; A.career = null; clearAfterJob(); msg += " You were fired."; }
      if (!c.fired && state.job) { state.job.pay = Math.round((state.job.pay || 1200000) * (wins >= 50 ? 1.08 : 0.98)); }
    }
    rcard({ iconSrc: "bball/ball.png", title: "Coach season", lead: msg, rows: [["Record", wins + "-" + losses], ["Role", c.role]], ok: () => { if (c.fired) openAfter(); else openCoach(); } });
  }

  function startGM() {
    const N = G(); const n = N.state(); const A = ensureAfter(n);
    A.career = "gm";
    A.gm = { role: "Assistant GM", team: rp(["Boston", "Miami", "Chicago", "Los Angeles", "New York", "Dallas", "Denver", "Phoenix"]), cap: 140, wins: 0, losses: 0, seasons: 0, titles: 0 };
    setJob({ t: "Assistant GM", c: "Basketball", emp: A.gm.team, pay: Math.round(300000 * ifx()), perf: 60, yrs: 0, nba: true });
    rcard({ iconSrc: "bball/ball.png", title: "GM career", lead: "You start as Assistant GM for " + esc(A.gm.team) + ".", ok: openGM });
  }
  function openGM() {
    const N = G(); const n = N.state(); const A = ensureAfter(n); const g = A.gm; if (!g) return openAfter();
    rcard({ iconSrc: "bball/ball.png", title: "GM", lead: g.role + " at " + esc(g.team), rows: [["Record", g.wins + "-" + g.losses], ["Seasons", String(g.seasons)], ["Titles", String(g.titles)], ["Cap space", "$" + g.cap + "M"]],
      choices: [["Run season", gmSeason], ["Make a trade", gmTrade], ["Resign", () => { A.career = null; clearAfterJob(); openAfter(); }], ["Back", openAfter]] });
  }
  function gmTrade() {
    const N = G(); const n = N.state(); const A = ensureAfter(n); const g = A.gm; if (!g) return;
    const good = rch(0.5);
    if (good) { g.cap = Math.max(0, g.cap - ri(5, 20)); rcard({ iconSrc: "bball/ball.png", title: "Trade", lead: "You made a smart trade. Your team got better.", ok: openGM }); }
    else { g.cap = Math.max(0, g.cap - ri(1, 10)); rcard({ iconSrc: "bball/ball.png", title: "Trade", lead: "The trade didn't work out well.", ok: openGM }); }
  }
  function gmSeason() {
    const N = G(); const n = N.state(); const A = ensureAfter(n); const g = A.gm; if (!g) return;
    const o = N.api.ovr();
    const base = rcl(0.34 + (o - 50) / 220 + (g.cap > 20 ? 0.03 : 0), 0.2, 0.75);
    const wins = Math.round(82 * rcl(base + (Math.random() * 0.12 - 0.06), 0.15, 0.85));
    const losses = 82 - wins; g.wins += wins; g.losses += losses; g.seasons += 1;
    let msg = "Season finished: " + wins + "-" + losses + ".";
    if (g.role === "Assistant GM" && wins >= 46 && rch(0.45)) { g.role = "GM"; setJob({ t: "GM", emp: g.team, pay: Math.round(1500000 * ifx()), perf: 65, yrs: 0, nba: true }); msg += " Promoted to GM."; }
    if (wins >= 60 && rch(0.2)) { g.titles += 1; msg += " Your team won the championship!"; rstat("Happiness", 6); }
    rcard({ iconSrc: "bball/ball.png", title: "GM season", lead: msg, rows: [["Record", wins + "-" + losses], ["Role", g.role]], ok: openGM });
  }

  function startOwner() {
    const N = G(); const n = N.state(); const A = ensureAfter(n);
    const cost = Math.round(200000000 * ifx());
    const canBuy = (state.money || 0) >= cost * 0.1;
    rcard({ iconSrc: "bball/ball.png", title: "Franchise owner", lead: "Buying a franchise requires serious money. Entry cost: " + rusd(cost) + ".",
      rows: [["Your money", rusd(state.money || 0)]],
      choices: canBuy ? [["Buy a team", () => { state.money = Math.max(0, (state.money || 0) - Math.round(cost * 0.1)); A.career = "owner"; A.owner = { team: rp(["Austin", "Seattle", "Las Vegas", "San Diego", "Kansas City"]) + " Franchise", value: cost, income: 0, seasons: 0, risk: 0 }; clearAfterJob(); rcard({ iconSrc: "bball/ball.png", title: "Owner", lead: "You bought into " + esc(A.owner.team) + ".", ok: openOwner }); }], ["Back", openAfter]] : [["Back", openAfter]] });
  }
  function openOwner() {
    const N = G(); const n = N.state(); const A = ensureAfter(n); const o = A.owner; if (!o) return openAfter();
    rcard({ iconSrc: "bball/ball.png", title: "Franchise owner", lead: "You own " + esc(o.team) + ".", rows: [["Value", rusd(o.value)], ["Seasons", String(o.seasons)], ["Risk", String(o.risk)]],
      choices: [["Run season", ownerSeason], ["Sell team", () => { state.money = (state.money || 0) + Math.round(o.value * 0.8); A.history.push({ type: "owner", ...o }); A.owner = null; A.career = null; clearAfterJob(); openAfter(); }], ["Back", openAfter]] });
  }
  function ownerSeason() {
    const N = G(); const n = N.state(); const A = ensureAfter(n); const o = A.owner; if (!o) return;
    o.seasons += 1;
    const profit = Math.round(o.value * (0.01 + Math.random() * 0.04 - (o.risk * 0.005)));
    o.income += profit;
    o.value = Math.max(0, Math.round(o.value * (1 + (profit / Math.max(1, o.value)) + (Math.random() * 0.02 - 0.01))));
    state.money = Math.max(0, (state.money || 0) + Math.max(0, profit));
    o.risk = rcl(o.risk + (profit < 0 ? 2 : -1), 0, 10);
    let msg = profit >= 0 ? "Your franchise made " + rusd(profit) + " this season." : "Your franchise lost " + rusd(Math.abs(profit)) + " this season.";
    if (o.risk >= 9 && rch(0.3)) { msg += " Financial pressure is high."; }
    rcard({ iconSrc: "bball/ball.png", title: "Owner season", lead: msg, rows: [["Profit", rusd(profit)], ["Value", rusd(o.value)]], ok: openOwner });
  }

  function startAnalyst() {
    const N = G(); const n = N.state(); const A = ensureAfter(n);
    A.career = "analyst";
    A.analyst = { network: rp(["Sports Network", "Hoops TV", "Court Central"]), years: 0, fame: 0 };
    setJob({ t: "Sports Analyst", c: "Media", emp: A.analyst.network, pay: Math.round(450000 * ifx()), perf: 65, yrs: 0, nba: true });
    rcard({ iconSrc: "emoji/1f3a4.png", title: "TV Analyst", lead: "You joined " + esc(A.analyst.network) + " as a sports analyst.", ok: openAnalyst });
  }
  function openAnalyst() {
    const N = G(); const n = N.state(); const A = ensureAfter(n); const a = A.analyst; if (!a) return openAfter();
    rcard({ iconSrc: "emoji/1f3a4.png", title: "TV Analyst", lead: "You work at " + esc(a.network) + ".", rows: [["Years", String(a.years)], ["Fame", String(a.fame)]],
      choices: [["Work season", analystSeason], ["Quit", () => { const go = () => { A.career = null; clearAfterJob(); openAfter(); }; typeof iosConfirm === "function" ? iosConfirm("Quit", "Are you sure you want to quit this job?", go) : go(); }], ["Back", openAfter]] });
  }
  function analystSeason() {
    const N = G(); const n = N.state(); const A = ensureAfter(n); const a = A.analyst; if (!a) return;
    a.years += 1; a.fame += ri(1, 4);
    if (state.job) state.job.pay = Math.round((state.job.pay || 450000) * 1.05);
    rcard({ iconSrc: "emoji/1f3a4.png", title: "Analyst season", lead: "Another year on TV. Your profile keeps growing.", rows: [["Salary", rusd(state.job ? state.job.pay : 0) + "/yr"]], ok: openAnalyst });
  }

  function startAcademy() {
    const N = G(); const n = N.state(); const A = ensureAfter(n);
    const cost = Math.round(250000 * ifx());
    if ((state.money || 0) < cost) { rnote("Academy", "You need " + rusd(cost) + " to start an academy."); return; }
    state.money -= cost;
    A.career = "academy";
    A.academy = { name: (state.name || "Your") + " Academy", level: 1, income: 0, prospects: 0, seasons: 0 };
    clearAfterJob();
    rcard({ iconSrc: "bball/ball.png", title: "Basketball academy", lead: "You opened " + esc(A.academy.name) + ".", rows: [["Cost", rusd(cost)]], ok: openAcademy });
  }
  function openAcademy() {
    const N = G(); const n = N.state(); const A = ensureAfter(n); const ac = A.academy; if (!ac) return openAfter();
    rcard({ iconSrc: "bball/ball.png", title: "Academy", lead: esc(ac.name), rows: [["Level", String(ac.level)], ["Prospects produced", String(ac.prospects)], ["Seasons", String(ac.seasons)]],
      choices: [["Run season", academySeason], ["Close academy", () => { A.career = null; A.history.push({ type: "academy", ...ac }); openAfter(); }], ["Back", openAfter]] });
  }
  function academySeason() {
    const N = G(); const n = N.state(); const A = ensureAfter(n); const ac = A.academy; if (!ac) return;
    ac.seasons += 1;
    const income = Math.round((50000 + ac.level * 30000) * ifx() * (0.8 + Math.random() * 0.6));
    ac.income += income; state.money = (state.money || 0) + income;
    let msg = "Your academy earned " + rusd(income) + " this year.";
    if (rch(0.2 + ac.level * 0.03)) { ac.prospects += 1; msg += " A prospect with your last name made headlines."; rstat("Happiness", 2); }
    if (rch(0.25) && ac.level < 5) { ac.level += 1; msg += " Academy level up."; }
    rcard({ iconSrc: "bball/ball.png", title: "Academy season", lead: msg, rows: [["Income", rusd(income)], ["Level", String(ac.level)]], ok: openAcademy });
  }

  function onSeasonEnd(n) {
    const A = ensureAfter(n);
    if (!A.career) return;
    // If they have an active after-career, simulate a light yearly tick
    if (A.career === "coach" && A.coach && !A.coach.fired) { /* player can manually run season from hub; avoid auto-spam */ }
    if (A.career === "gm" && A.gm) {}
    if (A.career === "owner" && A.owner) {}
    if (A.career === "analyst" && A.analyst) { A.analyst.years += 1; if (state.job && state.job.bballAfter) { state.job.pay = Math.round((state.job.pay || 450000) * 1.03); state.job.yrs = (state.job.yrs || 0) + 1; } }
    if (A.career === "academy" && A.academy) { const inc = Math.round((40000 + A.academy.level * 20000) * ifx() * (0.9 + Math.random() * 0.3)); state.money = (state.money || 0) + inc; A.academy.income += inc; A.academy.seasons += 1; }
  }

  function installHooks() {
    const N = G();
    if (!N || !N.hooks) return setTimeout(installHooks, 200);
    if (N.hooks._bbafter) return;
    N.hooks._bbafter = true;
    const add = (name, fn) => { if (!Array.isArray(N.hooks[name])) N.hooks[name] = []; N.hooks[name].push(fn); };
    add("onStart", (n) => { try { ensureAfter(n); } catch {} });
    add("onRetire", (n) => {
      try {
        ensureAfter(n);
        // integrate with TV offer by adding After basketball button in next hub; show prompt
        rcard({ iconSrc: "bball/ball.png", title: "Life after basketball", lead: "Retirement is here. Want to stay in the game?", choices: [["After basketball", () => openAfter()], ["Later", () => {}]] });
      } catch (e) { console.warn("[bball-after] retire", e); }
    });
    add("onSeasonEnd", (n) => { try { onSeasonEnd(n); } catch (e) { console.warn("[bball-after] season", e); } });
  }
  installHooks();

  // expose open button in NBA hub when retired
  function patchOpen() {
    const N = G(); if (!N || !N.api) return setTimeout(patchOpen, 200);
    if (N.api._afterPatched) return; N.api._afterPatched = true;
    const orig = N.open;
    N.open = function () {
      const out = orig.apply(this, arguments);
      try {
        const n = N.state();
        if (n && n.retired && typeof sList !== "undefined" && sList && !sList.querySelector('[data-n="after"]')) {
          const row = N.api.row || ((id,ic,t,s)=>`<div class="row" data-n="${id}"><div class="t"><b>${esc(t)}</b><span>${esc(s)}</span></div></div>`);
          sList.insertAdjacentHTML("beforeend", row("after", "bball/ball.png", "After basketball", "Coach, GM, owner, analyst or academy"));
          const el = sList.querySelector('[data-n="after"]');
          if (el) el.onclick = () => { try { play("choice"); } catch {} openAfter(); };
        }
      } catch (e) {}
      return out;
    };
  }
  patchOpen();

  window.FL_BBAFTER = { open: openAfter, ensureAfter, state: () => { const N=G(); return N ? ensureAfter(N.state()) : null; }, startCoach, startGM, startOwner, startAnalyst, startAcademy, coachSeason, gmSeason, ownerSeason, analystSeason, academySeason };
})();
