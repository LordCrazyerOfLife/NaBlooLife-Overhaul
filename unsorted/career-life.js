/* career-life.js: depth for every regular career (the JOB_DATA ladders: fulltime / parttime, not the military or the special
 * careers that run their own systems).
 *
 *  - Professional reputation per field (state.career.rep[field]) that follows you between employers.
 *  - Your boss is a person (job.boss) with a relationship: talk, ask for feedback, ask for mentoring, complain.
 *  - Ask for a Raise (1/yr), annual review with merit raise, cost-of-living raise that tracks inflation (pay used to stay
 *    frozen at the hiring wage for decades), bonuses for top performers, a performance plan before you get fired.
 *  - Stress from long hours, paid vacation days that grow with tenure, sick days, burnout.
 *  - Training & certifications by field and era (they raise performance, reputation and promotion odds).
 *  - Remote / hybrid work for desk jobs (2010+ hybrid, 2020+ remote).
 *  - Headhunter offers when your reputation is high (with a counteroffer from your employer), layoffs in real recessions
 *    (with severance), and promotion odds that use reputation, boss and certifications.
 * Yearly results go to the life log (no extra cards: event-budget.js keeps a year at 3-5 cards). Offers and layoffs are cards.
 * Off: localStorage.fl_career_life = "0". Test: node dev/career_life_test.js */
(() => {
  "use strict";
  if (window.FL_CAREER) return;
  const LS = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const on = () => LS("fl_career_life") !== "0";
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const P = (p) => Math.random() < p;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const cl = (v, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
  const $usd = (n) => (typeof usd === "function" ? usd(n) : "$" + Math.round(n).toLocaleString());
  const logp = (t) => { try { if (typeof say === "function") say(t); } catch {} };
  const year = () => { try { return state.birthYear + state.age; } catch { return 2026; } };
  const oldEra = () => { try { return typeof isOldEra === "function" ? isOldEra() : state.era === "1800s"; } catch { return false; } };
  const mil = () => { try { return typeof isMil === "function" && isMil(); } catch { return false; } };
  const special = (j) => !j || !j.ladder || j.nba || j.nfl || j.track || j.trackPost || j.mil1800 || j.special;
  const job = () => { try { const j = state.job; return j && !special(j) && !mil() ? j : null; } catch { return null; } };
  const family = (j) => (window.FL_JOBEV && FL_JOBEV.FAMILY_OF[j.c]) || "general";
  const fieldOf = (j) => { try { return (window.CAREERS && CAREERS.fieldOf(j)) || family(j); } catch { return family(j); } };
  const C = () => {
    const c = (state.career ||= {});
    c.rep ||= {}; c.certs ||= []; c.history ||= [];
    return c;
  };
  const rep = (j) => C().rep[fieldOf(j)] ?? 20;
  const addRep = (j, d) => { const c = C(), f = fieldOf(j); c.rep[f] = cl((c.rep[f] ?? 20) + d); return c.rep[f]; };
  const DESK = new Set(["office", "creative", "freelance", "education"]);
  const TECH = /programmer|developer|software|engineer|analyst|designer|database|data|it |web|app|writer|editor|translator|accountant|auditor|advisor|agent/i;
  const remoteOk = (j) => !oldEra() && year() >= 2010 && (DESK.has(family(j)) || TECH.test(j.t));
  const remoteFull = () => year() >= 2020;

  // ---------------------------------------------------------------- per-job state
  function ensure(j) {
    if (!j.cl) {
      const b = typeof person === "function" ? person(35, 62) : { first: "Pat", g: "m", age: 45, full: "Pat Smith" };
      j.cl = {
        boss: { first: b.first, full: b.full || b.first, g: b.g, age: b.age, look: b.look, rel: R(40, 65) },
        stress: 20, pto: 0, ptoUsed: 0, sick: 0, raiseAsked: -1, lastRaise: state.age, pip: 0, remote: "office",
        trained: -1, bossTalk: -1, mentor: false, base: j.pay, cpi: infl(), hiredAt: state.age, offers: 0,
      };
      if (state.career && state.career.history) C();
    }
    return j.cl;
  }
  function infl() { try { return typeof inflFx === "function" ? inflFx() : 1; } catch { return 1; } }
  const ptoDays = (j) => (oldEra() ? 0 : Math.min(25, 10 + (j.tenure || 0)));
  const sickDays = () => (oldEra() ? 0 : year() >= 1960 ? 5 : 2);

  // ---------------------------------------------------------------- training catalog (family -> courses), era gated
  const COURSES = {
    general: [["Weekend workshop", 0.02, 4, 2, 0.03, 0], ["Night classes", 0.05, 6, 4, 0.05, 1900], ["Online certificate", 0.03, 6, 4, 0.05, 2005]],
    office: [["Spreadsheet certification", 0.02, 5, 3, 0.04, 1985], ["Project management certificate", 0.06, 8, 6, 0.08, 1990], ["Executive MBA", 0.6, 14, 15, 0.2, 1965]],
    health: [["Advanced life support course", 0.03, 6, 4, 0.05, 1975], ["Specialty board certification", 0.1, 10, 10, 0.12, 1940]],
    law: [["Continuing legal education", 0.03, 5, 4, 0.05, 1975], ["Advanced investigations course", 0.06, 8, 6, 0.08, 1950]],
    education: [["Teaching credential renewal", 0.02, 5, 3, 0.04, 1920], ["Master's in Education", 0.3, 12, 12, 0.16, 1930]],
    food: [["Food safety license", 0.01, 4, 2, 0.03, 1950], ["Culinary masterclass", 0.05, 9, 7, 0.08, 1900]],
    retail: [["Customer service training", 0.01, 4, 2, 0.03, 1950], ["Store management program", 0.04, 8, 5, 0.08, 1960]],
    trades: [["Safety certification", 0.02, 5, 3, 0.04, 1970], ["Master license exam", 0.06, 10, 10, 0.12, 1900]],
    creative: [["Portfolio workshop", 0.03, 6, 5, 0.05, 1920], ["Industry masterclass", 0.07, 9, 9, 0.09, 1950]],
    hospitality: [["Guest experience training", 0.01, 4, 2, 0.03, 1950], ["Hospitality management course", 0.05, 8, 6, 0.08, 1960]],
    personal: [["Advanced technique course", 0.03, 7, 5, 0.05, 1930], ["Instructor certification", 0.05, 8, 7, 0.07, 1950]],
    transport: [["Safety and compliance course", 0.02, 5, 3, 0.04, 1960], ["Advanced rating", 0.08, 10, 8, 0.1, 1940]],
    freelance: [["Client marketing course", 0.02, 5, 4, 0.05, 1990]],
  };
  const OLD_COURSES = [["Study under a master", 0.04, 7, 6, 0.06, 0], ["Read the trade manuals", 0.01, 4, 2, 0.03, 0]];
  function courses(j) {
    if (oldEra()) return OLD_COURSES.map(mk);
    const y = year();
    return [...COURSES.general, ...(COURSES[family(j)] || [])].filter((c) => y >= c[5]).map(mk);
    function mk([n, cost, perf, r, promo]) { return { n, cost: Math.max(50, Math.round(j.pay * cost)), perf, rep: r, promo }; }
  }

  // ---------------------------------------------------------------- yearly tick (after core's job tick)
  function tick() {
    if (!on()) return;
    const j = job();
    if (!j || state.dead || state.prison) return;
    const s = ensure(j);
    // stress: hours and the remote setup
    const h = j.hours ?? 40;
    s.stress = cl(s.stress + Math.round((h - 40) / 2.5) + (s.remote === "remote" ? -6 : s.remote === "hybrid" ? -3 : 0) - Math.round(s.ptoUsed / 4) + R(-3, 4) + (s.boss.rel < 30 ? 5 : 0));
    if (s.stress >= 80) {
      state.stats.Health = cl(state.stats.Health - R(2, 5));
      state.stats.Happiness = cl(state.stats.Happiness - R(3, 7));
      if (P(0.25)) { j.perf = cl(j.perf - R(5, 10)); logp(`I burned out at ${j.emp}. Work stopped feeling worth it.`); }
    }
    // unused vacation days make it worse; used ones reset
    if (!oldEra() && s.ptoUsed === 0 && (j.tenure || 0) > 0) s.stress = cl(s.stress + 3);
    s.ptoUsed = 0; s.sick = 0;
    // reputation grows with good years
    const p = j.perf;
    addRep(j, p >= 85 ? 4 : p >= 65 ? 2 : p >= 45 ? 0 : -2);
    // boss drifts with performance
    s.boss.rel = cl(s.boss.rel + (p >= 70 ? 2 : p < 40 ? -3 : 0) + (s.mentor ? 1 : 0));
    review(j, s);
    if (state.job !== j) return; // fired in review
    // extra promotion chance from reputation, boss, mentoring and courses
    if (typeof nextRank === "function" && nextRank() && (j.yrs || 0) >= 1 && p >= 55) {
      const bonus = Math.min(0.35, (j.promoBonus || 0) + (rep(j) - 40) / 400 + (s.boss.rel - 50) / 400 + (s.mentor ? 0.05 : 0));
      if (bonus > 0 && P(bonus * 0.5) && typeof promote === "function") { promote(); s.base = j.pay; s.cpi = infl(); s.lastRaise = state.age; }
    }
    headhunter(j, s);
    layoff(j, s);
  }

  // annual review: cost-of-living + merit raise + bonus, or a performance plan
  function review(j, s) {
    if ((j.tenure || 0) < 1) return;
    const now = infl();
    let cola = s.cpi > 0 ? now / s.cpi - 1 : 0;
    cola = Math.max(0, Math.min(0.12, cola));
    s.cpi = now;
    const p = j.perf;
    const merit = p >= 90 ? 0.035 : p >= 75 ? 0.022 : p >= 60 ? 0.012 : p >= 45 ? 0.005 : 0;
    const before = j.pay;
    if (p >= 35) {
      const raise = oldEra() ? merit / 2 : cola * 0.9 + merit; // raises usually trail inflation a bit
      if (raise > 0.004) { j.pay = Math.round(j.pay * (1 + raise)); s.lastRaise = state.age; }
      s.pip = 0;
      let line = `Annual review at ${j.emp}: ${p >= 85 ? "exceeds expectations" : p >= 60 ? "meets expectations" : "needs improvement"}.`;
      if (j.pay > before) line += ` My pay went from ${$usd(before)} to ${$usd(j.pay)}.`;
      if (p >= 85 && !oldEra() && P(0.7)) {
        const b = Math.round(j.pay * (p >= 95 ? R(10, 20) : R(4, 10)) / 100);
        state.money += b; line += ` I got a ${$usd(b)} bonus.`;
      }
      logp(line);
    } else {
      s.pip++;
      if (s.pip >= 2 && typeof firedForPerformance === "function") {
        addRep(j, -6);
        logp(`I failed my performance plan at ${j.emp}.`);
        return setTimeout(() => (typeof whenClear === "function" ? whenClear(firedForPerformance) : firedForPerformance()), 400);
      }
      logp(`Annual review at ${j.emp}: below expectations. My boss put me on a performance improvement plan.`);
      s.boss.rel = cl(s.boss.rel - 5);
    }
  }

  // ---------------------------------------------------------------- headhunters and layoffs (cards)
  function headhunter(j, s, force) {
    if (!force && (oldEra() || rep(j) < 60 || j.perf < 60 || !P(0.06 + (rep(j) - 60) / 300))) return;
    const rival = pick(["a competitor", "a bigger firm", "a fast-growing startup", "an old client", "a recruiter's client"]);
    const up = R(10, 28) / 100;
    const offer = Math.round(j.pay * (1 + up));
    if (force) return showOffer();
    const go = () => typeof queuePopup === "function" ? queuePopup(showOffer) : setTimeout(showOffer, 500);
    go();
    function showOffer() {
      if (state.job !== j || state.dead) return;
      card({
        tag: "Career", iconSrc: "emoji/1f4de.png", title: "Job Offer",
        lead: oldEra()
          ? `Word of your work got around: another master in town will take you on as ${j.t} for ${$usd(offer)} a year (${Math.round(up * 100)}% more).`
          : force
            ? `Your applications paid off: ${rival} offers you the ${j.t} role for ${$usd(offer)}/yr (${Math.round(up * 100)}% more).`
            : `A headhunter calls: ${rival} wants you as ${j.t} for ${$usd(offer)}/yr (${Math.round(up * 100)}% more).`,
        rows: [["Current pay", $usd(j.pay)], ["Offer", $usd(offer)], ["Your reputation", Math.round(rep(j)) + "/100"]],
        choices: [
          ["Take it", () => {
            const old = j.emp;
            j.emp = rivalName(j); j.pay = offer; j.yrs = 0; j.tenure = 0; j.coworkers = null; delete j.cl;
            ensure(j); addRep(j, 2);
            logp(`I left ${old} for a better offer at ${j.emp}.`);
            return `I took the offer and now earn ${$usd(offer)}.`;
          }],
          ["Use it to ask for a counteroffer", () => {
            if (P(0.35 + (s.boss.rel - 50) / 150 + (j.perf - 70) / 150)) {
              const c = Math.round(j.pay * (1 + up * R(55, 100) / 100)); j.pay = c; s.lastRaise = state.age;
              return `${j.emp} matched most of it. My pay is now ${$usd(c)}.`;
            }
            s.boss.rel = cl(s.boss.rel - 10);
            return `${j.emp} refused to counter, and my boss now knows I was looking.`;
          }],
          ["Turn it down", () => { s.boss.rel = cl(s.boss.rel + 2); return "I turned down the offer and stayed loyal."; }],
        ],
      });
    }
  }
  function rivalName(j) {
    const pre = pick(["North", "Summit", "Blue", "Granite", "Harbor", "Pioneer", "Atlas", "Crescent", "Union", "Keystone"]);
    return `${pre} ${String(j.c || "Group").replace(/^(The )/, "")}`;
  }
  const RECESSION = { 1930: 0.08, 1931: 0.1, 1932: 0.12, 1933: 0.08, 1974: 0.03, 1975: 0.03, 1980: 0.03, 1981: 0.04, 1982: 0.05, 1991: 0.04, 2001: 0.04, 2002: 0.03, 2008: 0.05, 2009: 0.07, 2020: 0.06 };
  function layoff(j, s) {
    const base = RECESSION[year()] || 0.008;
    if (oldEra() || !P(base * (j.perf < 50 ? 1.8 : j.perf > 80 ? 0.5 : 1))) return;
    const weeks = Math.max(2, Math.min(52, 2 * (j.tenure || 1)));
    const sev = Math.round((j.pay / 52) * weeks);
    const card = () => {
      if (state.job !== j || state.dead) return;
      const t = j.t, emp = j.emp;
      if (typeof fireFromJob === "function") fireFromJob(false); else state.job = null;
      state.money += sev;
      C().history.push({ t, emp, end: state.age, why: "laid off" });
      if (typeof renderStats === "function") renderStats();
      jCard({
        tag: "Career", iconSrc: "emoji/1f4e6.png", title: "Laid Off",
        lead: RECESSION[year()] ? `The economy is in a downturn and ${emp} is cutting jobs. Yours is one of them.` : `${emp} is restructuring and your position as ${t} was eliminated.`,
        rows: [["Severance", `${$usd(sev)} (${weeks} weeks)`], ["Job", t]],
        ok: () => logp(`I was laid off from ${emp} and got ${$usd(sev)} in severance.`),
      });
    };
    typeof queuePopup === "function" ? queuePopup(card) : setTimeout(card, 500);
  }

  // ---------------------------------------------------------------- job screen rows
  const IMG = { boss: "emoji/1f454.png", raise: "emoji/1f4b0.png", train: "emoji/1f4da.png", time: "emoji/1f3d6-fe0f.png", remote: "emoji/1f3e0.png", rep: "emoji/2b50.png", hunt: "emoji/1f6b6.png" };
  function rows(j) {
    const s = ensure(j);
    const r = (k, img, b, sub) => `<div class="row" data-cl="${k}"><img src="${img}"><div class="t"><b>${b}</b><span>${sub}</span></div>${typeof DOTS !== "undefined" ? DOTS : ""}</div>`;
    let h = r("boss", IMG.boss, "Your Boss", `${s.boss.full} · relationship ${Math.round(s.boss.rel)}%`);
    h += r("raise", IMG.raise, "Ask for a Raise", s.raiseAsked === state.age ? "Already asked this year" : `Last raise at age ${s.lastRaise}`);
    h += r("train", IMG.train, oldEra() ? "Learn the Trade" : "Training & Certifications", s.trained === state.age ? "Done this year" : "Get better at your job");
    if (!oldEra()) h += r("time", IMG.time, "Time Off", `${Math.max(0, ptoDays(j) - s.ptoUsed)} vacation days · stress ${Math.round(s.stress)}%`);
    if (remoteOk(j)) h += r("remote", IMG.remote, "Work Setup", { office: "In the office", hybrid: "Hybrid", remote: "Fully remote" }[s.remote]);
    h += r("hunt", IMG.hunt, "Look for Another Job", s.hunted === state.age ? "Already looked this year" : "Same role, another employer");
    h += r("rep", IMG.rep, "Career Overview", `Reputation ${Math.round(rep(j))}/100`);
    return h;
  }
  function hookScreen() {
    if (typeof openJobScreen !== "function" || openJobScreen.__cl) return;
    const orig = openJobScreen;
    const w = function () {
      const out = orig.apply(this, arguments);
      try {
        const j = job();
        if (!on() || !j || typeof sList === "undefined") return out;
        const anchor = sList.querySelector('[data-j="resign"]');
        if (!anchor || sList.querySelector("[data-cl]")) return out;
        anchor.insertAdjacentHTML("beforebegin", rows(j));
        sList.querySelectorAll("[data-cl]").forEach((el) => (el.onclick = () => act(el.dataset.cl)));
      } catch (e) { console.warn("[career-life] rows", e); }
      return out;
    };
    w.__cl = true;
    window.openJobScreen = w;
  }
  function hookMyJob() {
    if (typeof openMyJob !== "function" || openMyJob.__cl) return;
    const orig = openMyJob;
    const w = function () {
      const out = orig.apply(this, arguments);
      try {
        const j = job();
        if (!on() || !j) return out;
        const s = ensure(j);
        const tb = ev.querySelector("tbody");
        tb && tb.insertAdjacentHTML("beforeend", `<tr><td><b>Reputation:</b> ${Math.round(rep(j))}/100</td></tr><tr><td><b>Boss:</b> ${s.boss.full} (${Math.round(s.boss.rel)}%)</td></tr>${oldEra() ? "" : `<tr><td><b>Stress:</b> ${Math.round(s.stress)}%</td></tr>`}${s.pip ? "<tr><td><b>On a performance plan</b></td></tr>" : ""}`);
        const btn = ev.querySelector('[data-w="promo"]');
        if (btn && !j.asked) btn.onclick = () => askPromotion(j, s);
      } catch (e) { console.warn("[career-life] my job", e); }
      return out;
    };
    w.__cl = true;
    window.openMyJob = w;
  }
  function askPromotion(j, s) {
    if (j.asked) return;
    j.asked = true;
    evWrap.classList.remove("open");
    let p = (j.yrs || 0) < 1 ? 0.05 : j.perf >= 80 ? 0.7 : j.perf >= 65 ? 0.4 : j.perf >= 50 ? 0.18 : 0.04;
    if ((j.yrs || 0) >= 1) p += (rep(j) - 40) / 250 + (s.boss.rel - 50) / 200 + (j.promoBonus || 0) + (s.mentor ? 0.05 : 0);
    p = Math.max(0.02, Math.min(0.92, p));
    if (P(p)) { promote(); s.base = j.pay; s.cpi = infl(); s.lastRaise = state.age; return; }
    j.perf = Math.max(0, j.perf - 3);
    logp("I asked for a promotion and was turned down.");
    const why = (j.yrs || 0) < 1 ? "you just started. Put in more time first" : j.perf < 65 ? "your performance isn't there yet" : s.boss.rel < 45 ? "they don't see you as leadership material yet. Work on your relationship with them" : rep(j) < 40 ? "you need more experience in the field" : "there's no opening right now. Try again next year";
    show("Promotion Denied", `${s.boss.first} says ${why}.`);
  }

  // jCard ignores what a choice returns: log it, refresh stats and show it
  function card(o) {
    if (o.choices) o.choices = o.choices.map(([label, fn]) => [label, () => {
      let m = "";
      try { m = fn(); } catch (e) { console.warn("[career-life]", e); }
      if (typeof renderStats === "function") renderStats();
      if (m) { logp(m); if (typeof notice === "function") notice(o.title, m); }
    }]);
    return jCard(o);
  }
  function result(title, text, logLine) {
    if (logLine) logp(logLine);
    if (typeof renderStats === "function") renderStats();
    jCard({ tag: "Career", iconSrc: "emoji/1f4bc.png", title, lead: text, ok: () => { try { openJobScreen(); } catch {} } });
  }
  function act(k) {
    const j = job();
    if (!j) return;
    const s = ensure(j);
    if (k === "boss") return bossCard(j, s);
    if (k === "raise") return raiseCard(j, s);
    if (k === "train") return trainCard(j, s);
    if (k === "time") return timeCard(j, s);
    if (k === "remote") return remoteCard(j, s);
    if (k === "rep") return overview(j, s);
    if (k === "hunt") return hunt(j, s);
  }
  function bossCard(j, s) {
    const b = s.boss, used = s.bossTalk === state.age;
    card({
      tag: "Career", person: { name: b.full, look: b.look, g: b.g, age: b.age }, iconSrc: "emoji/1f454.png", title: "Your Boss",
      lead: used ? `You already had a sit-down with ${b.first} this year.` : `${b.first} has a few minutes. What do you want to talk about?`,
      bars: [["Relationship", b.rel]], close: true,
      choices: used ? [["Back", () => { openJobScreen(); return ""; }]] : [

        ["Small talk", () => { s.bossTalk = state.age; b.rel = cl(b.rel + R(2, 6)); return `I chatted with my boss, ${b.first}.`; }],
        ["Ask for feedback", () => {
          s.bossTalk = state.age; j.perf = cl(j.perf + R(2, 5));
          const tip = j.perf < 50 ? "you need to show up and deliver" : (j.hours ?? 40) < 40 ? "more hours would help" : rep(j) < 40 ? "get some training and certifications" : "keep doing what you're doing";
          return `I asked ${b.first} for feedback. ${b.g === "f" ? "She" : "He"} said ${tip}.`;
        }],
        ["Ask them to mentor you", () => {
          s.bossTalk = state.age;
          if (!s.mentor && P(b.rel / 120 + (j.perf - 50) / 200)) { s.mentor = true; b.rel = cl(b.rel + 5); return `${b.first} agreed to mentor me.`; }
          b.rel = cl(b.rel - 2); return `${b.first} said ${b.g === "f" ? "she" : "he"} doesn't have time to mentor anyone.`;
        }],
        ["Complain about the workload", () => {
          s.bossTalk = state.age;
          if (P(0.4 + (b.rel - 50) / 100)) { s.stress = cl(s.stress - 12); return `${b.first} listened and took some work off my plate.`; }
          b.rel = cl(b.rel - R(5, 10)); return `${b.first} told me to stop complaining.`;
        }],
      ],
    });
  }
  function raiseCard(j, s) {
    if (s.raiseAsked === state.age) return result("Raise", "You already asked for a raise this year.");
    const yrs = state.age - s.lastRaise;
    const odds = Math.max(0.03, Math.min(0.85, (j.perf - 45) / 70 + (s.boss.rel - 50) / 200 + (rep(j) - 40) / 300 + Math.min(0.2, yrs * 0.05) - ((j.tenure || 0) < 1 ? 0.3 : 0)));
    const ask = (pct) => () => {
      s.raiseAsked = state.age;
      const p = Math.max(0.02, odds - (pct - 5) / 40);
      if (P(p)) {
        const before = j.pay; j.pay = Math.round(j.pay * (1 + pct / 100)); s.lastRaise = state.age;
        return `I asked for a raise and got ${pct}%: ${$usd(before)} -> ${$usd(j.pay)}.`;
      }
      s.boss.rel = cl(s.boss.rel - (pct >= 15 ? 8 : 3));
      if (pct >= 15 && P(0.08)) { setTimeout(() => typeof fireFromJob === "function" && fireFromJob(), 300); return "I demanded a huge raise and my boss told me to clean out my desk."; }
      return `I asked for a ${pct}% raise and was turned down.`;
    };
    card({
      tag: "Career", iconSrc: IMG.raise, title: "Ask for a Raise", close: true,
      lead: `You make ${$usd(j.pay)}/yr. Your last raise was ${yrs ? yrs + " year" + (yrs > 1 ? "s" : "") + " ago" : "this year"}. Chance of a modest raise: ~${Math.round(odds * 100)}%.`,
      choices: [["Ask for 3%", ask(3)], ["Ask for 7%", ask(7)], ["Ask for 12%", ask(12)], ["Demand 20%", ask(20)]],
    });
  }
  function trainCard(j, s) {
    if (s.trained === state.age) return result("Training", "You already did a course this year. Give it time to sink in.");
    const list = courses(j);
    card({
      tag: "Career", iconSrc: IMG.train, title: oldEra() ? "Learn the Trade" : "Training & Certifications", close: true,
      lead: `Courses for ${j.t}. They raise your performance, reputation and promotion odds.`,
      choices: list.map((c) => [`${c.n} (${$usd(c.cost)})`, () => {
        if (state.money < c.cost) return `I couldn't afford the ${c.n.toLowerCase()}.`;
        state.money -= c.cost; s.trained = state.age;
        const smart = (state.stats.Smarts || 50) / 100;
        const pass = P(0.55 + smart * 0.4);
        if (!pass) { j.perf = cl(j.perf + 1); return `I took the ${c.n.toLowerCase()} but didn't pass.`; }
        j.perf = cl(j.perf + c.perf); addRep(j, c.rep); j.promoBonus = Math.min(0.3, (j.promoBonus || 0) + c.promo);
        if (!C().certs.includes(c.n)) C().certs.push(c.n);
        state.stats.Smarts = cl((state.stats.Smarts || 50) + 1);
        return `I completed the ${c.n.toLowerCase()}.`;
      }]),
    });
  }
  function timeCard(j, s) {
    const left = Math.max(0, ptoDays(j) - s.ptoUsed);
    const sick = sickDays() - s.sick;
    const ch = [];
    if (left >= 5) ch.push(["Take a week off", () => { s.ptoUsed += 5; s.stress = cl(s.stress - 12); state.stats.Happiness = cl(state.stats.Happiness + R(3, 6)); return "I took a week of vacation."; }]);
    if (left >= 10) ch.push(["Take two weeks off", () => { s.ptoUsed += 10; s.stress = cl(s.stress - 22); state.stats.Happiness = cl(state.stats.Happiness + R(6, 10)); j.perf = cl(j.perf - 2); return "I took two full weeks of vacation."; }]);
    if (sick > 0) ch.push(["Call in sick", () => { s.sick++; s.stress = cl(s.stress - 4); if (P(0.15)) { s.boss.rel = cl(s.boss.rel - 6); return "I called in sick, and my boss saw my beach photos."; } return "I called in sick and stayed in bed."; }]);
    ch.push(["Ask for unpaid leave", () => {
      if (!P(0.4 + s.boss.rel / 200)) { s.boss.rel = cl(s.boss.rel - 3); return "My boss denied my request for unpaid leave."; }
      const lost = Math.round(j.pay / 12); state.money -= lost; s.stress = cl(s.stress - 30); state.stats.Happiness = cl(state.stats.Happiness + 8); j.perf = cl(j.perf - 5);
      return `I took a month of unpaid leave (${$usd(lost)} less pay).`;
    }]);
    card({ tag: "Career", iconSrc: IMG.time, title: "Time Off", close: true, lead: `${left} vacation days and ${Math.max(0, sick)} sick days left this year.`, bars: [["Stress", s.stress]], choices: ch });
  }
  function remoteCard(j, s) {
    const opts = [["Work in the office", "office"], ["Ask for hybrid", "hybrid"]];
    if (remoteFull()) opts.push(["Ask to go fully remote", "remote"]);
    card({
      tag: "Career", iconSrc: IMG.remote, title: "Work Setup", close: true,
      lead: `Right now: ${s.remote}. Working from home lowers stress, but being out of sight hurts promotions a little.`,
      choices: opts.filter((o) => o[1] !== s.remote).map(([n, k]) => [n, () => {
        if (k === "office") { s.remote = "office"; return "I went back to working in the office."; }
        const odds = (k === "hybrid" ? 0.65 : 0.4) + (j.perf - 60) / 150 + (s.boss.rel - 50) / 200;
        if (P(odds)) { s.remote = k; j.promoBonus = Math.max(0, (j.promoBonus || 0) - 0.03); return k === "hybrid" ? "My boss approved a hybrid schedule." : "I now work fully remote."; }
        return "My boss said no.";
      }]),
    });
  }
  // job hunting while employed: better reputation and performance = better odds of an offer
  function hunt(j, s) {
    if (s.hunted === state.age) return result("Job Search", "You already sent out applications this year.");
    s.hunted = state.age;
    const odds = oldEra() ? 0.25 + rep(j) / 300 : 0.2 + rep(j) / 160 + (j.perf - 50) / 250;
    if (!P(Math.max(0.05, Math.min(0.9, odds)))) {
      if (P(0.15)) { s.boss.rel = cl(s.boss.rel - 8); return result("Job Search", `No offers came through, and ${s.boss.first} heard you were looking.`, "I looked for another job and my boss found out."); }
      return result("Job Search", "You sent out applications and went to a couple of interviews, but no offers came through this year.", "I looked for another job but got no offers.");
    }
    headhunter(j, s, true);
  }
  function overview(j, s) {
    const c = C();
    const top = Object.entries(c.rep).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([f, v]) => `${f} ${Math.round(v)}`).join(", ");
    jCard({
      tag: "Career", iconSrc: IMG.rep, title: "Career Overview",
      lead: `${j.t} at ${j.emp}.`,
      rows: [
        ["Reputation in your field", Math.round(rep(j)) + "/100"],
        ["Years at this company", j.tenure || 0],
        ["Total years worked", state.workYears || 0],
        ["Certifications", c.certs.length ? c.certs.slice(-4).join(", ") : "None"],
        ["Mentor", s.mentor ? s.boss.full : "None"],
        ["Best fields", top || "-"],
        ...(c.history.length ? [["Past jobs", c.history.slice(-3).map((h) => `${h.t} (${h.why})`).join(", ")]] : []),
      ],
      bars: [["Performance", j.perf], ["Stress", s.stress], ["Boss", s.boss.rel]],
      ok: () => { try { openJobScreen(); } catch {} },
    });
  }

  // ---------------------------------------------------------------- remember jobs you left
  function hookFire() {
    if (typeof fireFromJob !== "function" || fireFromJob.__cl) return;
    const orig = fireFromJob;
    const w = function () {
      try { const j = state.job; if (j && j.ladder && !special(j)) { addRep(j, -4); C().history.push({ t: j.t, emp: j.emp, end: state.age, why: "fired" }); } } catch {}
      return orig.apply(this, arguments);
    };
    w.__cl = true;
    window.fireFromJob = w;
  }

  function boot() {
    hookScreen(); hookMyJob(); hookFire();
    const btn = document.getElementById("ageBtn");
    if (btn && !btn.__cl) { btn.__cl = true; btn.addEventListener("click", () => { try { tick(); } catch (e) { console.warn("[career-life] tick", e); } }); }
  }
  boot();
  window.FL_CAREER = { tick, review, ensure, rep, addRep, courses, remoteOk, act, askPromotion, RECESSION, _layoff: layoff, _headhunter: headhunter };
})();
