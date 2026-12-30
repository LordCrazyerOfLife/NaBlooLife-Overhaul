/* [mod] Sports Expansion for NaBlooLife (sports-expansion.js).
 * Shared sports career system + Tennis (sport 1 of 13).
 * Data: unsorted/sports/tennis.json (fallback copy embedded here for offline play).
 * Careers: Youth > Amateur > Pro > Elite > Retirement > Comeback.
 * Training, coach levels, agent, sponsors, tournaments, unique + general events,
 * prize money, expenses, taxes, legacy/Hall of Fame.
 * Debug: window.FL_SPORTS.open(), .state(), .start(), .train(), .compete(), .retire(), .comeback()
 */
(() => {
  "use strict";
  if (window.FL_SPORTS) return;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const money = (n) => { try { return usd(n); } catch { return "$" + Math.round(n); } };
  const priceOf = (n) => { try { return Math.max(1, Math.round(typeof price === "function" ? price(n) : n)); } catch { return Math.round(n); } };
  const sayIt = (s) => { try { if (typeof say === "function") say(s); } catch (e) {} };
  const noticeIt = (t, m, cb, bad) => { try { if (typeof notice === "function") return notice(t, m, cb || null, !!bad); } catch (e) {} };
  const AVATAR = "emoji/1f465.png";
  const FALLBACK = "emoji/1f3c6.png";
  const TENNIS_ICON = "assets/sports/tennis/tennis.png";
  const DATA = {
    sport: "tennis", name: "Tennis",
    sources: [
      { name: "ATP Tour official rankings (7 Dec 2026)", url: "https://www.atptour.com/en/rankings/singles?dateWeek=2026-12-07" },
      { name: "WTA official players hub/rankings (Dec 2026)", url: "https://www.wtatennis.com/players-hub" },
      { name: "WTA year-end rankings wrap (19 Nov 2026)", url: "https://www.wtatennis.com/news/4610892" },
    ],
    assets: { dir: "assets/sports/tennis/", logoBase: "assets/sports/tennis/tournaments/", placeholder: FALLBACK },
    athletes: [
      { name: "Carlos Alcaraz", country: "ESP", position: "Singles", rating: 93, age: 23, seedRank: 3 },
      { name: "Jannik Sinner", country: "ITA", position: "Singles", rating: 94, age: 25, seedRank: 2 },
      { name: "Novak Djokovic", country: "SRB", position: "Singles", rating: 89, age: 39, seedRank: 12 },
      { name: "Aryna Sabalenka", country: "BLR", position: "Singles", rating: 92, age: 28, seedRank: 3 },
      { name: "Iga Swiatek", country: "POL", position: "Singles", rating: 91, age: 25, seedRank: 9 },
      { name: "Coco Gauff", country: "USA", position: "Singles", rating: 90, age: 22, seedRank: 4 },
    ],
    tournaments: [
      { id: "ao", name: "Australian Open", surface: "hard", tier: "Grand Slam", rounds: 4, basePrize: 18000, logo: "ao.png" },
      { id: "rg", name: "Roland Garros", surface: "clay", tier: "Grand Slam", rounds: 4, basePrize: 19000, logo: "roland-garros.png" },
      { id: "wimbledon", name: "Wimbledon", surface: "grass", tier: "Grand Slam", rounds: 4, basePrize: 20000, logo: "wimbledon.png" },
      { id: "usopen", name: "US Open", surface: "hard", tier: "Grand Slam", rounds: 4, basePrize: 19000, logo: "us-open.png" },
      { id: "masters", name: "ATP/WTA 1000", surface: "hard", tier: "Masters", rounds: 3, basePrize: 9000, logo: "masters.png" },
      { id: "davis", name: "Davis Cup", surface: "hard", tier: "Team", rounds: 2, basePrize: 6000, logo: "davis-cup.png" },
      { id: "bjkc", name: "Billie Jean King Cup", surface: "hard", tier: "Team", rounds: 2, basePrize: 6000, logo: "bjkc.png" },
    ],
  };
  let loaded = false;
  let coachReturn = null;
  let athleteOpen = null;
  const loadData = () => {
    if (loaded) return;
    loaded = true;
    try {
      if (typeof fetch === "function") fetch("sports/tennis.json").then((r) => r.ok ? r.json() : null).then((j) => {
        if (j && Array.isArray(j.tournaments) && Array.isArray(j.athletes)) Object.assign(DATA, j);
      }).catch(() => {});
    } catch (e) {}
  };
  const STAGES = ["Youth", "Amateur", "Pro", "Elite", "Retired"];
  const SKILLS = [
    ["serve", "Serve", "1f525"], ["forehand", "Forehand", "1f4aa"], ["backhand", "Backhand", "1f4aa"],
    ["volley", "Volley", "1f3c1"], ["footwork", "Footwork", "1f3c3"], ["endurance", "Endurance", "1f9e0"],
  ];
  const COACHES = [
    { level: 0, name: "No coach (self-training)", cost: 0, mult: 1 },
    { level: 1, name: "Local coach", cost: 40, mult: 1.3 },
    { level: 2, name: "Tour coach", cost: 150, mult: 1.7 },
    { level: 3, name: "Elite coach", cost: 500, mult: 2.2 },
  ];
  const coachOf = (c) => COACHES.find((x) => x.level === Number(c.coachLevel)) || COACHES[0];
  const teamName = () => {
    try { if (typeof state !== "undefined" && state.country && window.COUNTRIES && window.COUNTRIES[state.country]) return `${window.COUNTRIES[state.country][0]} national team`; } catch (e) {}
    return "National tennis team";
  };
  const fresh = () => ({
    active: false, retired: false, stage: "Youth", year: -1, sessions: 0, coachLevel: 0, interviewsLeft: 2, lateStart: false,
    stats: { overall: 45, fitness: 55, technique: 45, mentality: 50, form: 60, injuryRisk: 5, serve: 40, forehand: 40, backhand: 40, volley: 35, footwork: 45, endurance: 45 },
    agent: null, sponsors: [], earnings: 0, prizeTotal: 0, expenses: 0, titles: 0, trophies: [],
    history: [], eventsLog: [], legacy: { hallOfFame: false }, rankPoints: 0, lastResult: null, retiredAt: null,
    pbs: {}, records: { bestRank: null, bestSeasonWins: 0, grandSlams: 0 },
  });
  const C = () => {
    if (typeof state === "undefined") return null;
    const all = (state.sportsCareers ||= {});
    const c = (all.tennis ||= fresh());
    const f = fresh();
    Object.keys(f).forEach((k) => { if (c[k] == null) c[k] = f[k]; });
    if (!c.stats || typeof c.stats !== "object") c.stats = f.stats;
    Object.keys(f.stats).forEach((k) => { if (typeof c.stats[k] !== "number") c.stats[k] = f.stats[k]; });
    if (!Array.isArray(c.sponsors)) c.sponsors = [];
    if (!Array.isArray(c.trophies)) c.trophies = [];
    if (!Array.isArray(c.history)) c.history = [];
    if (!Array.isArray(c.eventsLog)) c.eventsLog = [];
    c.legacy ||= { hallOfFame: false };
    if (!c.pbs || typeof c.pbs !== "object") c.pbs = {};
    if (!c.records || typeof c.records !== "object") c.records = f.records;
    if (c.interviewsLeft == null) c.interviewsLeft = 2;
    if (c.rankPoints == null) c.rankPoints = 0;
    return c;
  };
  const overallOf = (s) => Math.round((s.serve + s.forehand + s.backhand + s.volley + s.footwork + s.endurance + s.fitness + s.technique + s.mentality) / 9);
  const worldRank = (c) => (c.rankPoints > 0 ? Math.max(1, 60 - Math.floor(c.rankPoints / 150)) : null);
  const show = (title, back, html) => {
    if (typeof sList === "undefined" || !sList) return;
    try { if (typeof syncProfile === "function") syncProfile(); } catch (e) {}
    if (typeof sTitle !== "undefined") sTitle.textContent = title;
    if (typeof sSub !== "undefined") sSub.style.display = "none";
    if (typeof sBack !== "undefined") {
      sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹";
      sBack.onclick = back || closeSports;
    }
    sList.innerHTML = html;
    sList.scrollTop = 0;
    try { if (typeof screen !== "undefined") screen.classList.add("open"); } catch (e) {}
  };
  const row = (attrs, icon, title, sub, dis) => `<div class="row${dis ? " dis" : ""}" ${attrs}>${icon ? `<img src="${icon}" onerror="this.onerror=null;this.src='${FALLBACK}'" alt="">` : ""}<div class="t"><b>${title}</b><span>${sub || ""}</span></div>${dis ? "" : (typeof CHEV !== "undefined" ? CHEV : "›")}</div>`;
  function openProAthlete() {
    try { if (window.FL_SPORTS_MORE && typeof window.FL_SPORTS_MORE.openProAthlete === "function") return window.FL_SPORTS_MORE.openProAthlete(); } catch (e) {}
    try { if (typeof athleteOpen === "function" && athleteOpen) return athleteOpen(); } catch (e) {}
    try { if (window.FL_FUTBOL && typeof FL_FUTBOL.hub === "function") return FL_FUTBOL.hub(); } catch (e) {}
    try { if (typeof openSpecialCareers === "function") return openSpecialCareers(); } catch (e) {}
    try { screen.classList.remove("open"); } catch (e) {}
  }
  function closeSports() { return openProAthlete(); }
  function ensureYear(c) {
    if (c.year === state.age) return;
    c.year = state.age;
    c.sessions = 0;
    c.interviewsLeft = 2;
    // yearly sponsor income
    c.sponsors.forEach((sp) => { const pay = Math.round(priceOf(sp.pay)); state.money = (Number(state.money) || 0) + pay; c.earnings += pay; sayIt(`My sponsor ${sp.name} paid ${money(pay)} this year.`); });
    // agent can cheat
    if (c.agent && Math.random() < 0.15) {
      const cut = Math.max(50, Math.round((Number(state.money) || 0) * 0.03));
      state.money = Math.max(0, (Number(state.money) || 0) - cut);
      c.expenses += cut;
      sayIt(`My agent ${c.agent.name} took an extra ${money(cut)} in hidden fees.`);
    }
    // legacy
    if (c.trophies.length >= 2 && !c.legacy.hallOfFame) {
      c.legacy.hallOfFame = true;
      sayIt("I was inducted into the Tennis Hall of Fame.");
      noticeIt("Hall of Fame", "Your tennis legacy earned a place in the Hall of Fame.", null, false);
    }
    syncJob(c);
  }
  const startStage = () => (state.age <= 17 ? "Youth" : "Amateur");
  function open() {
    loadData();
    const c = C();
    if (!c) return;
    ensureYear(c);
    if (!c.active && c.retired) return retiredScreen();
    if (!c.active) return hub0();
    screenHub();
  }
  function hub0() {
    const c = C();
    const late = state.age >= 30;
    const html =
      `<div class="sec">Tennis</div>` +
      `<div class="row sm" style="display:block"><b>Tennis Career</b><span>From the academy to Grand Slam glory.</span></div>` +
      row('data-a="begin"', TENNIS_ICON, "Start a tennis career", `Academy and juniors, then the tour · age ${state.age} · ${startStage()}${late ? " · late start" : ""}`) +
      (c.retired ? row('data-a="comeback"', TENNIS_ICON, "Start a Comeback", "Return keeping your history, trophies and earnings") : "") +
      (c.retired ? row('data-a="legacy"', "emoji/1f4dc.png", "Legacy & History", "Trophies, records and Hall of Fame") : "");
    show("TENNIS CAREER", closeSports, html);
    const begin = sList.querySelector('[data-a="begin"]');
    if (begin) begin.onclick = () => { if (state.age < 12) return noticeIt("Too young", "You can start the tennis pathway at age 12.", null, true); start(); };
    const cb = sList.querySelector('[data-a="comeback"]'); if (cb) cb.onclick = () => comeback();
    const lg = sList.querySelector('[data-a="legacy"]'); if (lg) lg.onclick = legacyScreen;
  }
  function start() {
    const c = C();
    if (c.active) return open();
    if (state.prison) { noticeIt("Tennis", "You cannot start from prison.", null, true); return { ok: false, reason: "prison" }; }
    if (state.age < 12) { noticeIt("Too young", "You can start the tennis pathway at age 12.", null, true); return { ok: false, reason: "age" }; }
    if (window.FL_CAREERS && typeof window.FL_CAREERS.canStart === "function" && !window.FL_CAREERS.canStart("Tennis")) return { ok: false, reason: "career" };
    const late = state.age >= 30;
    c.active = true; c.retired = false; c.stage = startStage(); c.lateStart = late;
    c.year = state.age; c.sessions = 0;
    if (late) {
      sayIt("I started tennis late. The tour is a step faster, so my progress will be harder.");
      noticeIt("Late start", "At your age the academy doors are closed, but you can still start as an amateur. Progress is slower and the climb is harder.", null, true);
    } else sayIt(`I started my tennis career in the ${c.stage} stage.`);
    try { if (typeof renderStats === "function") renderStats(); } catch (e) {}
    open();
    return { ok: true, stage: c.stage, lateStart: late };
  }
  function screenHub() {
    const c = C(); const s = c.stats;
    c.stats.overall = overallOf(s);
    const rk = worldRank(c);
    const html =
      `<div class="sec">${esc(c.stage)} · ${esc(c.rankLabel || "")}</div>` +
      `<div class="row" style="flex-direction:column;align-items:stretch;height:auto;padding:10px 14px"><b>${esc(state.first || "Player")} ${esc(state.last || "")}</b><span style="opacity:.75">Overall ${s.overall} · Fitness ${s.fitness}% · Form ${s.form} · Injury risk ${s.injuryRisk}%${rk ? " · World #" + rk : ""}</span><span style="opacity:.6;margin-top:4px">Coach: ${esc(coachOf(c).name)}${c.agent ? " · Agent: " + esc(c.agent.name) : ""} · Earnings ${money(c.earnings)}</span></div>` +
      `<div class="sec">Work</div>` +
      row('data-a="train"', "emoji/1f3cb-fe0f.png", "Training", `${8 - c.sessions} sessions left this year · coach: ${esc(coachOf(c).name)}`) +
      row('data-a="rtrain"', TENNIS_ICON, "Coach and team", `${esc(coachOf(c).name)} · Team: ${esc(teamName())}`) +
      row('data-a="compete"', TENNIS_ICON, "Tournaments", "Australian Open, Roland Garros, Wimbledon, US Open, 1000s and team cups") +
      row('data-a="skills"', "emoji/1f4c8.png", "Skills", `Overall ${s.overall} · six tennis skills`) +
      row('data-a="pbs"', "emoji/1f4ca.png", "Personal bests", `${Object.keys(c.pbs).length} tournament${Object.keys(c.pbs).length === 1 ? "" : "s"} on record`) +
      row('data-a="records"', "emoji/1f3c6.png", "Records and rankings", `${c.titles} title${c.titles === 1 ? "" : "s"} · ${rk ? "World #" + rk : "Unranked"} · ${c.rankPoints} points`) +
      row('data-a="interview"', "emoji/1f3a4.png", "Interview", c.interviewsLeft > 0 ? `Talk to the press · ${c.interviewsLeft} left this year` : "No interviews left this year") +
      row('data-a="agent"', "emoji/1f4b0.png", "Sponsors", c.sponsors.length ? `${c.sponsors.length} sponsor${c.sponsors.length === 1 ? "" : "s"}${c.agent ? " · agent " + esc(c.agent.name) : ""}` : "Sponsors and agent") +
      row('data-a="legacy"', "emoji/1f4dc.png", "Legacy & History", `${c.history.length} matches · ${c.trophies.length} trophies${c.legacy.hallOfFame ? " · Hall of Fame" : ""}`) +
      row('data-a="retire"', "emoji/1f6d1.png", "Retire", "Hang up the racket and keep your legacy");
    show("TENNIS CAREER", closeSports, html);
    const on = (a, fn) => { const el = sList.querySelector(`[data-a="${a}"]`); if (el && !el.classList.contains("dis")) el.onclick = fn; };
    on("train", trainScreen); on("compete", competeScreen); on("agent", agentScreen);
    on("rtrain", () => { coachReturn = screenHub; coachScreen(); }); on("legacy", legacyScreen);
    on("skills", skillsScreen); on("pbs", pbsScreen); on("records", rankingsScreen); on("interview", interview);
    on("retire", () => { const r = retire(); noticeIt("Retired", "You retired from tennis. History, trophies and earnings are kept. Start a comeback anytime.", () => open(), false); return r; });
  }
  function trainScreen() {
    const c = C(); ensureYear(c); const co = coachOf(c);
    const html = `<div class="sec">Training · ${8 - c.sessions} of 8 sessions left · ${esc(co.name)} (x${co.mult}, ${money(priceOf(co.cost))}/session)</div>` +
      SKILLS.map(([k, name, ic]) => row(`data-t="${k}"`, `emoji/${ic}.png`, name, `Level ${c.stats[k]} · trains ${name.toLowerCase()} and overall`)).join("") +
      `<div class="sec">Overtraining raises injury risk above 6 sessions.</div>` +
      row('data-a="coach"', "emoji/1f3c5.png", "Change Coach", esc(co.name)) +
      row('data-a="back"', "emoji/1f4cb.png", "Back", "Tennis hub");
    show("TENNIS TRAINING", screenHub, html);
    sList.querySelectorAll("[data-t]").forEach((el) => (el.onclick = () => {
      const r = train(el.dataset.t);
      if (r && r.ok) return trainScreen();
    }));
    const cg = sList.querySelector('[data-a="coach"]'); if (cg) cg.onclick = () => { coachReturn = trainScreen; coachScreen(); };
    sList.querySelector('[data-a="back"]').onclick = screenHub;
  }
  function coachScreen() {
    const c = C();
    const back = coachReturn || screenHub;
    const html = `<div class="sec">Coach and team</div>` +
      `<div class="row dis"><div class="t"><b>${esc(teamName())}</b><span>${esc(coachOf(c).name)} · gains x${coachOf(c).mult} · ${money(priceOf(coachOf(c).cost))}/session</span></div></div>` +
      `<div class="sec">Coach levels (paid per training session)</div>` + COACHES.map((co) => row(`data-c="${co.level}"`, `emoji/1f3c5.png`, `${esc(co.name)}${co.level === Number(c.coachLevel) ? " · current" : ""}`, `${money(priceOf(co.cost))}/session · gains x${co.mult}`)).join("") + row('data-a="back"', "emoji/1f4cb.png", "Back", "Tennis hub");
    show("TENNIS COACH", back, html);
    sList.querySelectorAll("[data-c]").forEach((el) => (el.onclick = () => { c.coachLevel = Number(el.dataset.c); sayIt(`I set my tennis coach to ${coachOf(c).name}.`); coachScreen(); }));
    sList.querySelector('[data-a="back"]').onclick = back;
  }
  function train(skill) {
    const c = C(); ensureYear(c); const s = c.stats; const sp = SKILLS.find((x) => x[0] === skill);
    if (!sp) return { ok: false, reason: "unknown skill" };
    if (c.sessions >= 8) { noticeIt("Rest", "You already did 8 training sessions this year.", null, true); return { ok: false, reason: "no sessions" }; }
    const co = coachOf(c); const cost = priceOf(co.cost);
    if ((Number(state.money) || 0) < cost) { noticeIt("No money", `You need ${money(cost)} for ${co.name}.`, null, true); return { ok: false, reason: "money" }; }
    state.money = (Number(state.money) || 0) - cost; c.expenses += cost;
    const lateMul = c.lateStart || state.age >= 30 ? 0.6 : 1;
    const gain = Math.max(1, Math.round(ri(2, 5) * co.mult * lateMul));
    const before = s[skill]; s[skill] = clamp(s[skill] + gain, 5, 99);
    s.fitness = clamp(s.fitness + 1, 5, 99); s.technique = clamp(s.technique + Math.max(0, Math.round(gain / 2)), 5, 99);
    c.sessions++;
    let overtrained = false;
    if (c.sessions > 6) {
      s.injuryRisk = clamp(s.injuryRisk + 8, 0, 80); s.form = clamp(s.form - 6, 0, 100);
      if (Math.random() < 0.25) { overtrained = true; s.fitness = clamp(s.fitness - 12, 5, 99); s.form = clamp(s.form - 12, 0, 100); sayIt("I overtrained and picked up a minor injury."); }
    }
    s.overall = overallOf(s);
    sayIt(`I trained ${sp[1].toLowerCase()}: ${before} → ${s[skill]}.`);
    try { if (typeof renderStats === "function") renderStats(); } catch (e) {}
    return { ok: true, skill, gain: s[skill] - before, cost, sessionsLeft: 8 - c.sessions, overtrained };
  }
  function agentScreen() {
    const c = C();
    const candidates = [["Marta Vidal", 10], ["Dean Cole", 15], ["Sofia Kim", 20]];
    const html = `<div class="sec">Agent</div>` +
      (c.agent ? `<div class="row sm" style="display:block"><b>${esc(c.agent.name)}</b><span>Takes ${c.agent.cut}% of prize money. Agents can find sponsors, but some cheat with hidden fees.</span></div>` + row('data-a="fire"', "emoji/1f6ab.png", "Fire Agent", "Keep 100% of prize money") : `<div class="row dis"><div class="t"><b>No agent</b><span>An agent negotiates sponsors and takes a cut.</span></div></div>`) +
      `<div class="sec">Hire an agent</div>` + candidates.map(([n, cut], i) => row(`data-i="${i}"`, "emoji/1f91d.png", n, `${cut}% of prize money · finds sponsor offers`)).join("") +
      `<div class="sec">Sponsors</div>` + (c.sponsors.length ? c.sponsors.map((sp) => `<div class="row dis"><div class="t"><b>${esc(sp.name)}</b><span>${money(sp.pay)}/year</span></div></div>`).join("") : `<div class="row dis"><div class="t"><b>No sponsors yet</b><span>Win matches to attract sponsors.</span></div></div>`) +
      row('data-a="sponsor"', "emoji/1f4b0.png", "Look for a Sponsor", "One offer per year") +
      row('data-a="back"', "emoji/1f4cb.png", "Back", "Tennis hub");
    show("TENNIS AGENT", screenHub, html);
    sList.querySelectorAll("[data-i]").forEach((el) => (el.onclick = () => { const [n, cut] = candidates[+el.dataset.i]; c.agent = { name: n, cut }; sayIt(`I hired agent ${n} for ${cut}% of my prize money.`); agentScreen(); }));
    const fire = sList.querySelector('[data-a="fire"]'); if (fire) fire.onclick = () => { c.agent = null; agentScreen(); };
    const sp = sList.querySelector('[data-a="sponsor"]');
    if (sp) sp.onclick = () => {
      if (c.sponsorAskedYear === state.age) return noticeIt("Sponsors", "You already looked for a sponsor this year.", agentScreen, true);
      c.sponsorAskedYear = state.age;
      const pay = ri(1000, 5000) + c.titles * 500;
      const name = pick(["Ace Sportswear", "Grand Slam Energy", "Clay Court Bank"]);
      const offer = { name, pay };
      if (typeof jCard === "function") jCard({ tag: "Sponsor", title: "Sponsor Offer", lead: `${esc(name)} offers ${money(offer.pay)} per year.`, choices: [["Accept", () => { c.sponsors.push(offer); sayIt(`I signed a sponsor deal with ${name}.`); agentScreen(); }], ["Decline", () => agentScreen()]] });
      else { c.sponsors.push(offer); agentScreen(); }
    };
    sList.querySelector('[data-a="back"]').onclick = screenHub;
  }
  function skillsScreen() {
    const c = C(); const s = c.stats;
    const rows = [...SKILLS.map(([k, name]) => [name, s[k]]), ["Fitness", s.fitness], ["Technique", s.technique], ["Mentality", s.mentality], ["Form", s.form]];
    const bars = rows.map(([nm, val]) => `<div style="display:flex;align-items:center;gap:8px;margin:5px 0"><span style="width:112px">${esc(nm)}</span><div style="flex:1;height:8px;border-radius:4px;background:#2a2e38;overflow:hidden"><div style="height:100%;width:${clamp(val, 0, 100)}%;background:${val >= 80 ? "#1fa34a" : val >= 60 ? "#e0a21b" : "#a33a3a"}"></div></div><b style="width:26px;text-align:right">${Math.round(val)}</b></div>`).join("");
    const html = `<div class="sec">Tennis skills · Overall ${overallOf(s)} · Injury risk ${s.injuryRisk}%</div><div class="row" style="flex-direction:column;align-items:stretch;height:auto;padding:10px 14px">${bars}</div>` + row('data-a="back"', "emoji/1f4cb.png", "Back", "Tennis hub");
    show("TENNIS SKILLS", screenHub, html);
    sList.querySelector('[data-a="back"]').onclick = screenHub;
  }
  function pbsScreen() {
    const c = C();
    const list = DATA.tournaments.map((t) => {
      const p = c.pbs[t.id];
      const txt = p ? `${p.final ? "Champion" : "Reached round " + (p.wins + 1)} · ${p.year} · best ${p.wins}/${p.rounds}` : "No result yet";
      return `<div class="row dis"><div class="t"><b>${esc(t.name)}</b><span>${esc(txt)}</span></div></div>`;
    }).join("");
    const html = `<div class="sec">Personal bests</div>${list}<div class="sec">Career records</div>` +
      `<div class="row dis"><div class="t"><b>Grand Slam titles</b><span>${c.records.grandSlams || 0}</span></div></div>` +
      `<div class="row dis"><div class="t"><b>Best season wins</b><span>${c.records.bestSeasonWins || 0}</span></div></div>` +
      row('data-a="back"', "emoji/1f4cb.png", "Back", "Tennis hub");
    show("TENNIS PERSONAL BESTS", screenHub, html);
    sList.querySelector('[data-a="back"]').onclick = screenHub;
  }
  function rankingsScreen() {
    const c = C(); const rk = worldRank(c);
    const list = DATA.athletes.slice().sort((a, b) => a.seedRank - b.seedRank).map((a) => `<div class="row dis"><img src="${AVATAR}" onerror="this.onerror=null;this.src='${FALLBACK}'" alt=""><div class="t"><b>#${a.seedRank} ${esc(a.name)}</b><span>${esc(a.country)} · ${esc(a.position)}</span></div></div>`).join("");
    const html = `<div class="sec">Your ranking</div>` +
      `<div class="row dis"><div class="t"><b>World rank</b><span>${rk ? "#" + rk : "Unranked"} · ${c.rankPoints} points</span></div></div>` +
      `<div class="row dis"><div class="t"><b>Best rank</b><span>${c.records.bestRank ? "#" + c.records.bestRank : "-"}</span></div></div>` +
      `<div class="row dis"><div class="t"><b>Tour titles</b><span>${c.titles} · Grand Slams ${c.records.grandSlams || 0}</span></div></div>` +
      `<div class="sec">World rankings</div>${list}` +
      row('data-a="back"', "emoji/1f4cb.png", "Back", "Tennis hub");
    show("RECORDS AND RANKINGS", screenHub, html);
    sList.querySelector('[data-a="back"]').onclick = screenHub;
  }
  function interview() {
    const c = C(); ensureYear(c);
    if (c.interviewsLeft <= 0) return noticeIt("Interviews", "The press has moved on for this year.", screenHub, true);
    c.interviewsLeft--;
    const mediaKeys = ["media", "rivalry", "fan", "record"];
    const newKeys = eventKeys().filter((k) => k.indexOf("sp_tennis_") === 0);
    runEvent(Math.random() < 0.5 && newKeys.length ? pick(newKeys) : pick(mediaKeys), screenHub);
  }
  function competeScreen() {
    const c = C(); ensureYear(c);
    const html = `<div class="sec">Choose a tournament · ${esc(c.stage)}</div>` +
      DATA.tournaments.map((t) => row(`data-tr="${t.id}"`, "emoji/1f3c6.png", `${esc(t.name)} · ${esc(t.tier)}`, `${esc(t.surface)} · ${t.rounds} rounds · base prize ${money(t.basePrize)}`)).join("") +
      row('data-a="back"', "emoji/1f4cb.png", "Back", "Tennis hub");
    show("TENNIS TOURNAMENTS", screenHub, html);
    sList.querySelectorAll("[data-tr]").forEach((el) => (el.onclick = () => { compete(el.dataset.tr); }));
    sList.querySelector('[data-a="back"]').onclick = screenHub;
  }
  function compete(id) {
    const c = C(); ensureYear(c); const t = DATA.tournaments.find((x) => x.id === id);
    if (!t) return { ok: false, reason: "unknown tournament" };
    const s = c.stats; s.overall = overallOf(s);
    if (!c.active) return { ok: false, reason: "inactive" };
    const late = c.lateStart || state.age >= 30;
    const travel = priceOf(400 + t.rounds * 100);
    if ((Number(state.money) || 0) < travel) { noticeIt("No money", `You need ${money(travel)} for travel and equipment.`, competeScreen, true); return { ok: false, reason: "money" }; }
    state.money -= travel; c.expenses += travel;
    const surfaceBonus = t.surface === "clay" ? s.footwork * 0.12 : t.surface === "grass" ? s.volley * 0.12 : s.serve * 0.1;
    let wins = 0; const opponents = []; let fiveSet = false;
    for (let r = 0; r < t.rounds; r++) {
      const opp = pick(DATA.athletes.filter((a) => a.rating >= 85));
      const form = (s.form - 50) * 0.18 + surfaceBonus + (c.stage === "Elite" ? 4 : c.stage === "Pro" ? 2 : 0);
      const chance = clamp(0.32 + (s.overall - opp.rating) * 0.025 + form * 0.02 - s.injuryRisk * 0.004 - (late ? 0.06 : 0), 0.08, 0.9);
      const won = Math.random() < chance;
      opponents.push({ name: opp.name, rating: opp.rating, won });
      if (won) wins++; else break;
      if (t.rounds >= 4 && r === t.rounds - 1 && wins === t.rounds && Math.random() < 0.3) fiveSet = true;
    }
    const final = wins === t.rounds;
    const prizeBase = Math.round(t.basePrize * (wins / t.rounds) * (final ? 1.5 : 1));
    let prize = prizeBase + Math.round(s.overall * 8);
    if (c.agent) prize = Math.round(prize * (1 - c.agent.cut / 100));
    const tax = Math.round(prize * 0.15);
    const net = Math.max(0, prize - tax);
    state.money = (Number(state.money) || 0) + net;
    c.earnings += net; c.prizeTotal += prize;
    const pts = Math.round((final ? 500 : wins * 80) * (late ? 0.75 : 1));
    c.rankPoints += pts;
    const rkNow = worldRank(c);
    if (rkNow && (!c.records.bestRank || rkNow < c.records.bestRank)) c.records.bestRank = rkNow;
    const prevPb = c.pbs[t.id];
    if (!prevPb || wins > prevPb.wins || (wins === prevPb.wins && final && !prevPb.final)) c.pbs[t.id] = { year: state.age, wins, rounds: t.rounds, final };
    if (final) { c.titles++; c.records.grandSlams = (c.records.grandSlams || 0) + (t.tier === "Grand Slam" ? 1 : 0); c.trophies.push({ name: t.name, year: state.age, tier: t.tier }); sayIt(`I won ${t.name}!`); }
    else if (wins > 0) sayIt(`I reached round ${wins + 1} at ${t.name}.`);
    else sayIt(`I lost in the first round at ${t.name}.`);
    s.form = clamp(s.form + (final ? 10 : wins ? 4 : -5), 0, 100);
    s.fitness = clamp(s.fitness - t.rounds * 2, 5, 99);
    if (c.stage === "Youth" && c.rankPoints > 300) c.stage = "Amateur";
    else if (c.stage === "Amateur" && c.rankPoints > 800) c.stage = "Pro";
    else if (c.stage === "Pro" && c.titles >= 4) c.stage = "Elite";
    syncJob(c);
    const seasonWins = c.history.filter((h) => h.year === state.age).reduce((n, h) => n + h.wins, 0) + wins;
    if (seasonWins > (c.records.bestSeasonWins || 0)) c.records.bestSeasonWins = seasonWins;
    const rec = { sport: "tennis", tournament: t.name, surface: t.surface, year: state.age, wins, rounds: t.rounds, final, net, tax, opponents, fiveSet };
    c.history.push(rec); c.lastResult = rec;
    if (c.history.length > 60) c.history.shift();
    try { if (typeof renderStats === "function") renderStats(); } catch (e) {}
    let pendingEvent = null;
    if (final && Math.random() < 0.35) pendingEvent = "rain";
    else if (final && fiveSet) pendingEvent = "fiveSet";
    else if (Math.random() < 0.12) pendingEvent = pick(["racket", "wildcard"]);
    if (!pendingEvent && Math.random() < 0.2) pendingEvent = pick(eventKeys().filter((k) => k.indexOf("sp_tennis_") === 0));
    const msg = `${opponents.length ? opponents.map((o) => `${o.won ? "W" : "L"} vs ${esc(o.name)}`).join("<br>") : "No rounds played."}<br><br>Prize: ${money(prize)} · Tax: ${money(tax)} · Net: ${money(net)} · Rank points +${pts}${final ? `<br><b>Champion: ${esc(t.name)}</b>` : ""}`;
    const afterResult = () => { if (pendingEvent) runEvent(pendingEvent, screenHub); else screenHub(); };
    if (typeof jCard === "function") jCard({ tag: t.tier, title: final ? "Tournament Win!" : wins ? "Tournament Run" : "First-Round Exit", lead: msg, choices: [["Continue", afterResult]] });
    else { noticeIt("Tournament Result", msg, afterResult, !final && !wins); show("TENNIS CAREER", closeSports, ""); screenHub(); }
    return { ok: true, wins, final, net, tax, prize, rec };
  }
  function sponsorOffer() {
    const c = C();
    const pay = ri(1200, 6000);
    const name = pick(["Ace Sportswear", "Grand Slam Energy", "Clay Court Bank"]);
    if (typeof jCard === "function") jCard({ tag: "Sponsor", title: "Sponsor Offer", lead: `${esc(name)} wants to sponsor you for ${money(pay)} per year.`, choices: [["Sign", () => { c.sponsors.push({ name, pay }); sayIt(`I signed with sponsor ${name}.`); }], ["Decline", () => {}]] });
  }
  const UNIQUE_EVENTS = {
    rain: { title: "Rain Delay in the Final", lead: "Rain stops play in the final. What do you do?", choices: [["Stay focused and wait", () => { C().stats.mentality = clamp(C().stats.mentality + 2, 5, 99); sayIt("I stayed focused through the rain delay."); }], ["Complain to the umpire", () => { C().stats.form = clamp(C().stats.form - 4, 0, 100); sayIt("I complained about the rain delay and lost focus."); }]] },
    racket: { title: "Racket Smash Fine", lead: "You smashed your racket after a bad point. The tour fines you.", choices: [["Pay the fine", () => { const fine = priceOf(250); state.money = Math.max(0, (Number(state.money) || 0) - fine); C().expenses += fine; sayIt(`I paid a ${money(fine)} fine for smashing my racket.`); }], ["Accept extra community work", () => { C().stats.mentality = clamp(C().stats.mentality + 2, 5, 99); sayIt("I accepted community work instead of paying the racket fine."); }]] },
    wildcard: { title: "Wildcard into a Grand Slam", lead: "A Grand Slam tournament offers you a wildcard entry. Accept?", choices: [["Accept the wildcard", () => { C().rankPoints += 120; C().stats.form = clamp(C().stats.form + 6, 0, 100); sayIt("I accepted a wildcard into a Grand Slam."); }], ["Decline and prepare", () => { C().stats.fitness = clamp(C().stats.fitness + 4, 5, 99); sayIt("I declined the wildcard to prepare better."); }]] },
    fiveSet: { title: "Five-Set Comeback", lead: "You came back from two sets down to win a five-setter!", choices: [["Celebrate the comeback", () => { C().stats.mentality = clamp(C().stats.mentality + 4, 5, 99); C().rankPoints += 60; sayIt("I celebrated a five-set comeback win."); }], ["Rest and recover", () => { C().stats.fitness = clamp(C().stats.fitness + 6, 5, 99); sayIt("I rested after a five-set comeback."); }]] },
    injury: { title: "Injury Setback", lead: "A minor injury is limiting your training. What now?", choices: [["Rest and recover", () => { C().stats.injuryRisk = clamp(C().stats.injuryRisk - 15, 0, 80); C().stats.fitness = clamp(C().stats.fitness + 4, 5, 99); sayIt("I rested to recover from a minor injury."); }], ["Play through it", () => { C().stats.injuryRisk = clamp(C().stats.injuryRisk + 12, 0, 80); sayIt("I played through the pain."); }]] },
    slump: { title: "Slump", lead: "You are in a bad run of form. What do you do?", choices: [["Extra practice", () => { C().stats.technique = clamp(C().stats.technique + 3, 5, 99); sayIt("I trained extra to break my slump."); }], ["Take a break", () => { C().stats.form = clamp(C().stats.form + 8, 0, 100); sayIt("I took a short break to reset my form."); }]] },
    media: { title: "Media Interview", lead: "A reporter asks about your season.", choices: [["Stay humble", () => { C().stats.mentality = clamp(C().stats.mentality + 2, 5, 99); sayIt("I gave a humble media interview."); }], ["Make a bold promise", () => { C().stats.form = clamp(C().stats.form + 5, 0, 100); sayIt("I made a bold promise in a media interview."); }]] },
    rivalry: { title: "Rivalry", lead: "A rival calls you out before the next event.", choices: [["Answer on court", () => { C().stats.mentality = clamp(C().stats.mentality + 3, 5, 99); sayIt("I answered my rival on court."); }], ["Ignore the talk", () => { C().stats.form = clamp(C().stats.form + 3, 0, 100); sayIt("I ignored my rival's talk."); }]] },
    callup: { title: "National Team Call-Up", lead: "Your country calls you up for the Davis Cup or Billie Jean King Cup.", choices: [["Accept the call-up", () => { C().rankPoints += 100; sayIt("I accepted a national team call-up."); }], ["Skip this tie", () => { C().stats.fitness = clamp(C().stats.fitness + 5, 5, 99); sayIt("I skipped the national team tie to rest."); }]] },
    doping: { title: "Doping Test", lead: "You are selected for a random doping test.", choices: [["Cooperate", () => { sayIt("I passed a doping test."); }], ["Delay the test", () => { C().stats.form = clamp(C().stats.form - 5, 0, 100); sayIt("I delayed the doping test and it hurt my focus."); }]] },
    fan: { title: "Fan Moment", lead: "A young fan asks for your autograph after practice.", choices: [["Sign it", () => { C().stats.mentality = clamp(C().stats.mentality + 2, 5, 99); sayIt("I signed an autograph for a young fan."); }], ["Walk past", () => { C().stats.form = clamp(C().stats.form - 2, 0, 100); sayIt("I walked past a young fan."); }]] },
    record: { title: "Record Broken", lead: "You set a new personal tournament record!", choices: [["Celebrate it", () => { C().rankPoints += 150; sayIt("I broke a personal tournament record."); }], ["Stay focused", () => { C().stats.mentality = clamp(C().stats.mentality + 3, 5, 99); sayIt("I stayed focused after breaking a record."); }]] },
  };
  // [Sports Events] 300 new tennis events from sports-events.js (loaded as a dependency).
  let SPORT_EVENTS = null;
  function sportEvents() {
    if (SPORT_EVENTS) return SPORT_EVENTS;
    SPORT_EVENTS = {};
    try {
      if (window.FL_SPORTS_EVENTS) {
        SPORT_EVENTS = FL_SPORTS_EVENTS.build("tennis", {
          getC: C,
          name: DATA.name,
          skills: SKILLS.map((x) => x[0]),
          skillLabels: SKILLS.map((x) => x[1]),
          athletes: (DATA.athletes || []).map((a) => a.name),
          tournaments: (DATA.tournaments || []).map((t) => t.name),
        }) || {};
      }
    } catch (e) { console.warn("[sports-expansion] events", e); SPORT_EVENTS = {}; }
    return SPORT_EVENTS;
  }
  let EVENT_POOL = null;
  function eventPool() {
    if (EVENT_POOL) return EVENT_POOL;
    const extra = sportEvents();
    EVENT_POOL = Object.keys(extra).length ? Object.assign({}, extra, UNIQUE_EVENTS) : UNIQUE_EVENTS;
    return EVENT_POOL;
  }
  function eventKeys() { return Object.keys(eventPool()); }
  function runEvent(key, done) {
    const c = C(); if (!c) return null;
    const pool = eventPool();
    const ev = pool[key] || pick(Object.values(pool));
    const name = pool[key] ? key : Object.keys(pool).find((k) => pool[k] === ev);
    c.eventsLog.push({ key: name, age: state.age });
    if (c.eventsLog.length > 50) c.eventsLog.shift();
    const choices = ev.choices.map(([label, fn]) => [label, () => { try { fn(); } finally { if (typeof done === "function") done(); } }]);
    if (typeof jCard === "function") jCard({ tag: "Tennis", title: ev.title, lead: ev.lead, choices });
    else { choices[0][1](); }
    return { key: name, title: ev.title };
  }
  function legacyScreen() {
    const c = C();
    const html = `<div class="sec">Legacy · ${c.trophies.length} trophy/trophies · ${c.legacy.hallOfFame ? "Hall of Fame" : "Not in Hall of Fame"} · Earnings ${money(c.earnings)}</div>` +
      `<div class="sec">Trophies</div>` + (c.trophies.length ? c.trophies.map((t) => `<div class="row dis"><img src="emoji/1f3c6.png"><div class="t"><b>${esc(t.name)}</b><span>${t.year} · ${esc(t.tier)}</span></div></div>`).join("") : `<div class="row dis"><div class="t"><b>No trophies yet</b><span>Win a tournament to fill the cabinet.</span></div></div>`) +
      `<div class="sec">Recent matches</div>` + (c.history.length ? [...c.history].slice(-10).reverse().map((h) => `<div class="row dis"><div class="t"><b>${esc(h.tournament)} · ${h.wins}/${h.rounds}</b><span>Age ${h.year} · ${h.final ? "Champion" : "Eliminated"} · net ${money(h.net)}</span></div></div>`).join("") : `<div class="row dis"><div class="t"><b>No matches yet</b><span></span></div></div>`) +
      `<div class="sec">Events</div>` + (c.eventsLog.length ? `<div class="row sm" style="display:block"><span>${c.eventsLog.slice(-8).map((e) => `${e.key} (age ${e.age})`).map(esc).join(" · ")}</span></div>` : `<div class="row dis"><div class="t"><b>No events yet</b><span></span></div></div>`) +
      row('data-a="back"', "emoji/1f4cb.png", "Back", "Tennis hub");
    const back = c.retired ? retiredScreen : screenHub;
    show("TENNIS LEGACY", back, html);
    sList.querySelector('[data-a="back"]').onclick = back;
  }
  function syncJob(c) {
    if (!c || !c.active || c.retired || !["Pro", "Elite"].includes(c.stage)) { if (state.job && state.job.tennis) state.job = null; return; }
    const sal = c.stage === "Elite" ? 250000 : 60000;
    state.job = { t: "Tennis Player", c: "Pro Tennis", emp: "ATP/WTA Tour", pay: sal, icon: TENNIS_ICON, tennis: true, athlete: true, perf: clamp(overallOf(c.stats), 10, 99), yrs: state.job && state.job.tennis ? state.job.yrs || 0 : 0 };
    try { if (typeof renderStats === "function") renderStats(); } catch (e) {}
  }
  function retire() {
    const c = C();
    if (!c.active) return { ok: false };
    c.retired = true; c.active = false; c.stage = "Retired"; c.retiredAt = state.age;
    if (state.job && state.job.tennis) state.job = null;
    sayIt(`I retired from tennis with ${c.trophies.length} title(s) and ${money(c.earnings)} earned.`);
    return { ok: true };
  }
  function retiredScreen() {
    const c = C();
    const yrs = Math.max(0, (state.age || 0) - (c.retiredAt ?? state.age));
    const html = `<div class="sec">Retired at age ${c.retiredAt ?? state.age} · away ${yrs} year${yrs === 1 ? "" : "s"}</div>` +
      `<div class="row sm" style="display:block"><b>${esc(state.first || "Player")} ${esc(state.last || "")}</b><span>${c.titles} titles · ${c.history.length} matches · ${money(c.earnings)} earned${c.legacy.hallOfFame ? " · Hall of Fame" : ""}</span></div>` +
      row('data-a="comeback"', "emoji/1f3c6.png", "Start a Comeback", "Return keeping history, trophies and earnings. Age lowers stats and form.") +
      row('data-a="legacy"', "emoji/1f4dc.png", "Legacy & History", "Trophies, records and Hall of Fame") +
      row('data-a="back"', "emoji/1f4cb.png", "Go back", "Pro Athlete");
    show("TENNIS — RETIRED", closeSports, html);
    sList.querySelector('[data-a="comeback"]').onclick = () => comeback();
    const lg = sList.querySelector('[data-a="legacy"]'); if (lg) lg.onclick = legacyScreen;
    sList.querySelector('[data-a="back"]').onclick = closeSports;
  }
  function comeback() {
    const c = C();
    if (!c.retired) return { ok: false };
    const away = Math.max(0, (state.age || 0) - (c.retiredAt ?? state.age));
    const agePen = Math.max(0, (state.age || 0) - 28);
    const pen = Math.min(30, away * 2 + agePen);
    ["fitness", "form", "serve", "footwork", "endurance"].forEach((k) => { c.stats[k] = clamp(c.stats[k] - pen, 5, 99); });
    c.stats.injuryRisk = clamp(c.stats.injuryRisk + Math.round(pen / 2), 0, 80);
    c.active = true; c.retired = false; c.stage = agePen > 8 ? "Amateur" : "Pro";
    c.rankPoints = Math.max(0, Math.round(c.rankPoints * 0.5));
    c.year = state.age; c.sessions = 0; c.interviewsLeft = 2;
    syncJob(c);
    sayIt(`I came back to tennis in the ${c.stage} stage at age ${state.age}.`);
    open();
    return { ok: true, stage: c.stage, penalty: pen };
  }
  // yearly general events + sponsor renewal
  let lastAge = null;
  function yearlyTick() {
    const c = C();
    if (!c || !c.active || state.dead) return;
    if (c.year === state.age) return;
    ensureYear(c);
    if (Math.random() < 0.45) runEvent(pick(eventKeys()));
  }
  // Occupation cleanup: Your Job first, no duplicate current career rows, no stacked headers, no Sports Career starter row.
  function normalizeOccupation() {
    if (typeof sList === "undefined" || !sList || typeof state === "undefined") return;
    const title = (typeof sTitle !== "undefined" && sTitle.textContent) || "";
    if (!/OCCUPATION/i.test(title)) return;
    const oldSport = document.getElementById("flSportsRow"); if (oldSport) oldSport.remove();
    // sports-dock active rows are duplicates of the current job / Pro Athlete hub
    sList.querySelectorAll('[id^="flsport_"]').forEach((el) => el.remove());
    const secs = () => [...sList.querySelectorAll(".sec")];
    let specialSec = secs().find((el) => /^special careers$/i.test((el.textContent || "").trim()));
    if (specialSec) {
      ["flLawRow", "flGdRow", "flSpyRow"].forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.parentNode === sList && el.previousElementSibling !== specialSec) specialSec.insertAdjacentElement("afterend", el);
      });
    }
    // hide the current career from Special Careers (it already lives in Your Job / career dock)
    const j = state.job || {};
    const hide = [];
    if (j.racing && state.racing && state.racing.active) hide.push("#spRacer");
    if (j.judge && state.judge && state.judge.active) hide.push("#spJudge");
    if (j.artist && state.art && state.art.active) hide.push("#spArtist");
    if (j.acting) hide.push('[data-pack="actor"]');
    if (j.fighter) hide.push('[data-pack="fighter"]', "#spCombat");
    if (j.politician) hide.push('[data-pack="politician"]', "#spPolitician");
    if (j.drift && state.drift && state.drift.active) hide.push("#spDrift");
    if (j.astronaut) hide.push('[data-pack="astronaut"]', "#spAstronaut");
    if (j.zoo) hide.push("#spZoo");
    if (state.dir && state.dir.active) hide.push('[data-pack="director"]');
    if (state.gangLife && state.gangLife.member) hide.push("#spGang");
    hide.forEach((sel) => { const el = sList.querySelector(sel); if (el) el.style.display = "none"; });
    // remove empty top Special Career header left behind
    secs().forEach((sec) => {
      if (!/^special career$/i.test((sec.textContent || "").trim())) return;
      let n = sec.nextElementSibling, hasRow = false;
      while (n && !n.classList.contains("sec")) { if (n.style.display !== "none" && n.classList.contains("row")) hasRow = true; n = n.nextElementSibling; }
      if (!hasRow) sec.remove();
    });
    // stacked headers like All + Special Careers: keep one
    let changed = true;
    while (changed) {
      changed = false;
      const kids = [...sList.children].filter((n) => n.style.display !== "none");
      for (let i = 0; i < kids.length - 1; i++) {
        const a = kids[i], b = kids[i + 1];
        if (a.classList.contains("sec") && b.classList.contains("sec")) {
          const at = (a.textContent || "").trim(), bt = (b.textContent || "").trim();
          if (/^all$/i.test(bt) || /^all$/i.test(at)) a.remove();
          else if (/^special careers?$/i.test(at) && /^special careers?$/i.test(bt)) b.remove();
          else a.remove();
          changed = true; break;
        }
      }
    }
    // Your Job always at the very top (with its own rows)
    const yj = secs().find((el) => /^your job$/i.test((el.textContent || "").trim()));
    if (yj && sList.firstElementChild !== yj) {
      const group = [yj];
      let n = yj.nextElementSibling;
      while (n && !n.classList.contains("sec")) { if (n.style.display !== "none") group.push(n); n = n.nextElementSibling; }
      sList.insertBefore(yj, sList.firstElementChild);
      let ref = yj;
      group.slice(1).forEach((el) => { ref.after(el); ref = el; });
    }
  }
  function appendTennisRow() {
    if (typeof sList === "undefined" || !sList) return;
    if (sList.querySelector('[data-n="tennis"]')) return;
    const c = C();
    const sub = c.active && !c.retired ? `${c.stage} · ${c.titles} title${c.titles === 1 ? "" : "s"}` : c.retired ? "Retired · comeback available" : "From the academy to Grand Slam glory";
    const chev = typeof CHEV !== "undefined" ? CHEV : "›";
    const html = `<div class="row" data-n="tennis" id="flTennisRow"><img src="${TENNIS_ICON}" alt="" style="object-fit:contain" onerror="this.onerror=null;this.src='${FALLBACK}'"><div class="t"><b>Tennis Career</b><span>${esc(sub)}</span></div>${chev}</div>`;
    sList.insertAdjacentHTML("beforeend", html);
    const el = document.getElementById("flTennisRow");
    if (el) el.onclick = () => { try { if (typeof play === "function") play("choice"); } catch (e) {} open(); };
  }
  function boot() {
    loadData();
    if (typeof state === "undefined" || typeof openOccupation !== "function") return setTimeout(boot, 150);
    if (!window.FL_FUTBOL || !window.FL_TRACK || !window.FL_NBA || !window.FL_NFL) return setTimeout(boot, 150);
    if (typeof window.openSpecialCareers === "function" && !window.openSpecialCareers.__flTennisMenu) {
      const prevSpecial = window.openSpecialCareers;
      const wrappedSpecial = function () {
        const out = prevSpecial.apply(this, arguments);
        try {
          const pack = sList && sList.querySelector('[data-pack="athlete"]');
          if (pack) {
            const prev = pack.classList.contains("dis") ? null : pack.onclick;
            pack.classList.remove("dis");
            if (!pack.querySelector(".chev") && !pack.querySelector("svg")) pack.insertAdjacentHTML("beforeend", typeof CHEV !== "undefined" ? CHEV : "›");
            pack.onclick = function () {
              if (typeof prev === "function") prev.apply(this, arguments);
              else openProAthlete();
              appendTennisRow();
            };
            athleteOpen = pack.onclick;
          }
        } catch (e) { console.warn("[sports-expansion] menu", e); }
        return out;
      };
      wrappedSpecial.__flTennisMenu = true;
      window.openSpecialCareers = wrappedSpecial;
    }
    if (!openOccupation.__flSports) {
      const orig = openOccupation;
      openOccupation = function () { const r = orig.apply(this, arguments); try { normalizeOccupation(); } catch (e) { console.warn("[sports-expansion]", e); } return r; };
      openOccupation.__flSports = true;
    }
    if (typeof window.openJobScreen === "function" && !window.openJobScreen.__flTennis) {
      const origJob = window.openJobScreen;
      const wj = function () { if (state.job && state.job.tennis) return open(); return origJob.apply(this, arguments); };
      wj.__flTennis = true;
      window.openJobScreen = wj;
    }
    lastAge = state.age;
    setInterval(() => { try { if (typeof state === "undefined" || !state) return; if (lastAge === null) { lastAge = state.age; return; } if (state.age !== lastAge) { lastAge = state.age; yearlyTick(); } } catch (e) {} }, 1200);
  }
  boot();
  window.FL_SPORTS = { open, state: C, start, train, compete, retire, comeback, runEvent, openProAthlete, normalizeOccupation, events: UNIQUE_EVENTS, data: DATA, skills: SKILLS, coaches: COACHES, legacyScreen, screenHub, closeSports };
})();
