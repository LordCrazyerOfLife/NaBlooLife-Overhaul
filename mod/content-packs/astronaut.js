/* Astronaut career engine: state, application, training, missions, promotion, retirement.
 * Uses the existing Space Agency / Astronaut special career slot and the game's state.job job system.
 */
(() => {
  "use strict";
  if (window.FL_ASTRONAUT) return;
  const D = window.FL_ASTRONAUT_DATA || {};
  const RANKS = D.RANKS || [];
  const TRAINING = D.TRAINING || [];
  const MISSIONS = D.MISSIONS || [];
  const PRE_FLIGHT = D.PRE_FLIGHT || [];
  const FLIGHT_EVENTS = D.FLIGHT_EVENTS || [];
  const CAREER_EVENTS = D.CAREER_EVENTS || [];
  const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const chance = (p) => Math.random() < (Number(p) || 0);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const usd = (n) => {
    if (typeof window.usd === "function") return window.usd(n);
    return "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
  };
  const logger = () => (typeof say === "function" ? say : null);
  const refresh = () => { if (typeof renderStats === "function") { try { renderStats(); } catch (e) {} } };

  const PUBLIC = [
    { id: "school", name: "Visit a school", icon: "emoji/1f3eb.png", d: "Talk to students in your hometown about space and answer their questions.", fx: { fame: 2, happy: 3 }, text: "I talked to the students and answered every question they had." },
    { id: "tv", name: "Television interview", icon: "emoji/1f4fa.png", d: "Sit down with a national morning show about the next flight.", fx: { fame: 5, money: 2500, happy: 1 }, text: "I did a television interview about the space program." },
    { id: "book", name: "Publish a memoir", icon: "emoji/1f4d6.png", d: "Once in your career: a publisher turns your logbook and life story into a book.", fx: { money: 30000, fame: 6, happy: -1 }, once: true, text: "I published a memoir about my life in the astronaut corps." },
    { id: "quiet", name: "Keep a low profile", icon: "emoji/1f6cf-fe0f.png", d: "Skip the cameras, rest and let the work speak for itself.", fx: { happy: 2, perf: 1 }, text: "I kept a low profile and rested that year." },
  ];

  function A() {
    if (typeof state === "undefined") return null;
    if (!state.astronaut || typeof state.astronaut !== "object" || Array.isArray(state.astronaut)) state.astronaut = {};
    const p = state.astronaut;
    const num = (k, d) => { if (typeof p[k] !== "number" || !Number.isFinite(p[k])) p[k] = d; };
    if (typeof p.active !== "boolean") p.active = false;
    if (typeof p.retired !== "boolean") p.retired = false;
    num("rank", 0); p.rank = clamp(Math.round(p.rank), 0, Math.max(0, RANKS.length - 1));
    num("training", 0); p.training = clamp(p.training);
    num("performance", 60); p.performance = clamp(p.performance);
    num("fame", 0); p.fame = clamp(p.fame);
    num("prestige", 0); p.prestige = clamp(p.prestige);
    num("missions", 0); num("attempts", 0); num("spacewalks", 0);
    num("hours", 0); num("days", 0); num("years", 0);
    for (const k of ["moon", "mars", "deep", "book"]) if (typeof p[k] !== "boolean") p[k] = false;
    for (const k of ["medals", "patches", "missionLog", "careerLog"]) if (!Array.isArray(p[k])) p[k] = [];
    if (!p.missionCounts || typeof p.missionCounts !== "object") p.missionCounts = {};
    num("appliedYear", -1); num("applications", 0); num("groundedUntil", 0);
    num("joinedYear", -1); num("retiredYear", -1); num("lastYear", -1);
    num("pay", 0);
    if (!Array.isArray(p.risky)) p.risky = [];
    if (typeof p.heat !== "number") p.heat = 0;
    return p;
  }
  function YR(p) {
    const age = Number(state.age) || 0;
    if (!p.yr || p.yr.age !== age) p.yr = { age, train: 0, mission: false, leave: false, public: false, promo: false, event: false, protocol: false, friendCrew: false, longMission: false };
    const yr = p.yr;
    if (typeof yr.protocol !== "boolean") yr.protocol = false;
    if (typeof yr.friendCrew !== "boolean") yr.friendCrew = false;
    if (typeof yr.longMission !== "boolean") yr.longMission = false;
    return yr;
  }
  function onDuty() {
    return !!(typeof state !== "undefined" && state.job && state.job.astronaut && A().active);
  }
  function hasDegree() {
    try {
      if (typeof degrees === "function" && degrees().some((d) => d && (d.prog === "uni" || /uni|college|degree/i.test(String(d.prog || d.level || ""))))) return true;
    } catch (e) {}
    if (state.degree) return true;
    if (Array.isArray(state.degrees) && state.degrees.some((d) => d && (d.prog === "uni" || /uni|degree/i.test(String(d.prog || d.level || ""))))) return true;
    return false;
  }
  function requirements() {
    const p = A();
    const health = Number(state.stats && state.stats.Health) || 0;
    const smarts = Number(state.stats && state.stats.Smarts) || 0;
    const list = [
      { k: "age", label: "Age 18 or older", ok: state.age >= 18, value: `age ${state.age}` },
      { k: "degree", label: "University degree", ok: hasDegree(), value: hasDegree() ? "yes" : "no" },
      { k: "smarts", label: "Smarts 60+", ok: smarts >= 60, value: String(Math.round(smarts)) },
      { k: "health", label: "Health 65+", ok: health >= 65, value: String(Math.round(health)) },
      { k: "felony", label: "Clean criminal record", ok: !state.felony, value: state.felony ? "felony on record" : "clean" },
    ];
    return { ok: list.every((x) => x.ok), list, health, smarts, p };
  }
  function applyChance() {
    const req = requirements();
    const p = req.p;
    if (!req.ok) return 0;
    return clamp(0.4 + (req.smarts - 60) / 250 + (req.health - 65) / 300 + Math.min(0.12, (p.applications || 0) * 0.04), 0.15, 0.95);
  }
  function attemptApplication() {
    const p = A(), req = requirements();
    if (p.active) return { ok: false, msg: "You are already in the astronaut corps." };
    if (!req.ok) {
      const why = req.list.filter((x) => !x.ok).map((x) => `${x.label} (${x.value})`).join(", ");
      return { ok: false, msg: `You do not meet the Space Agency requirements: ${why}.` };
    }
    if (p.appliedYear === state.age) return { ok: false, msg: "You already applied to the Space Agency this year." };
    p.appliedYear = state.age;
    p.applications = (p.applications || 0) + 1;
    const ch = applyChance();
    if (!chance(ch)) return { ok: true, accepted: false, chance: ch, msg: "The Space Agency reviewed your file and did not select you this year." };
    return { ok: true, accepted: true, chance: ch, msg: "The Space Agency accepted your application to the astronaut corps." };
  }
  function wagePay(base) {
    try { return Math.round(typeof wage === "function" ? wage(base) : base); } catch (e) { return Math.round(base); }
  }
  function joinAstronaut() {
    const p = A();
    if (window.FL_CAREERS && typeof window.FL_CAREERS.canStart === "function" && !window.FL_CAREERS.canStart("Astronaut")) return false;
    p.active = true; p.retired = false; p.rank = 0;
    p.training = clamp(12 + Math.round(((Number(state.stats && state.stats.Smarts) || 60) - 50) / 5), 10, 35);
    p.performance = 60;
    p.missions = 0; p.attempts = 0; p.spacewalks = 0; p.hours = 0; p.days = 0;
    p.moon = false; p.mars = false; p.deep = false;
    p.joinedYear = state.age; p.years = 0; p.fame = clamp((p.fame || 0) + 2); p.prestige = 0;
    p.pay = wagePay(RANKS[0].pay);
    if (state.retired) state.retired = null;
    p.lastYear = state.age;
    p.yr = { age: state.age, train: 0, mission: false, leave: false, public: false, promo: false, event: false };
    state.job = {
      t: RANKS[0].t, c: "Space Agency", emp: "Space Agency", pay: p.pay,
      icon: "special/astronaut.png", astronaut: true, perf: p.performance,
      yrs: 0, tenure: 0, worked: false, asked: false, payYears: 0,
    };
    p.careerLog.push({ age: state.age, text: "Accepted into the astronaut corps as an Astronaut Cadet." });
    if (logger()) logger()("I was accepted into the astronaut corps at the Space Agency.");
    refresh();
    return true;
  }
  function syncJob() {
    const p = A();
    if (!state.job || !state.job.astronaut) return;
    const r = RANKS[p.rank] || RANKS[0];
    state.job.t = r.t;
    state.job.c = "Space Agency";
    state.job.emp = "Space Agency";
    state.job.icon = "special/astronaut.png";
    state.job.perf = clamp(p.performance);
    state.job.yrs = p.years || 0;
    state.job.tenure = Math.max(Number(state.job.tenure) || 0, p.years || 0);
    if (!p.pay) p.pay = wagePay(r.pay);
    if (!state.job.pay) state.job.pay = p.pay;
    state.job.astronaut = true;
  }
  function applyStatFx(fx) {
    const p = A(), out = [];
    if (!fx || typeof fx !== "object") return out;
    const labels = { health: "Health", happy: "Happiness", smarts: "Smarts", money: "Money", fame: "Fame", prestige: "Prestige", training: "Training", perf: "Performance" };
    if (fx.health && state.stats) { const b = state.stats.Health; state.stats.Health = clamp((Number(b) || 0) + fx.health, 1, 100); if (state.stats.Health !== b) out.push(`Health ${state.stats.Health - b > 0 ? "+" : ""}${Math.round(state.stats.Health - b)}`); }
    if (fx.happy && state.stats) { const b = state.stats.Happiness; state.stats.Happiness = clamp((Number(b) || 0) + fx.happy); if (state.stats.Happiness !== b) out.push(`Happiness ${state.stats.Happiness - b > 0 ? "+" : ""}${Math.round(state.stats.Happiness - b)}`); }
    if (fx.smarts && state.stats) { const b = state.stats.Smarts; state.stats.Smarts = clamp((Number(b) || 0) + fx.smarts); if (state.stats.Smarts !== b) out.push(`Smarts ${state.stats.Smarts - b > 0 ? "+" : ""}${Math.round(state.stats.Smarts - b)}`); }
    if (fx.money) { const m = Math.round(Number(fx.money) || 0); if (m) { state.money = (Number(state.money) || 0) + m; out.push(`${m > 0 ? "Gained" : "Paid"} ${usd(Math.abs(m))}`); } }
    if (fx.fame) { const b = p.fame; p.fame = clamp(p.fame + (Number(fx.fame) || 0)); if (p.fame !== b) out.push(`Fame ${p.fame - b > 0 ? "+" : ""}${Math.round(p.fame - b)}`); }
    if (fx.prestige) { const b = p.prestige; p.prestige = clamp(p.prestige + (Number(fx.prestige) || 0)); if (p.prestige !== b) out.push(`Prestige ${p.prestige - b > 0 ? "+" : ""}${Math.round(p.prestige - b)}`); }
    if (fx.training) { const b = p.training; p.training = clamp(p.training + (Number(fx.training) || 0)); if (p.training !== b) out.push(`Training ${p.training - b > 0 ? "+" : ""}${Math.round(p.training - b)}`); }
    if (fx.perf) { const b = p.performance; p.performance = clamp(p.performance + (Number(fx.perf) || 0)); if (p.performance !== b) out.push(`Performance ${p.performance - b > 0 ? "+" : ""}${Math.round(p.performance - b)}`); }
    void labels;
    syncJob();
    refresh();
    return out;
  }
  function train(id) {
    const p = A();
    if (!onDuty()) return { ok: false, msg: "You are not on active duty." };
    const t = TRAINING.find((x) => x.id === id);
    if (!t) return { ok: false, msg: "Unknown training." };
    if (t.minRank && p.rank < t.minRank) return { ok: false, msg: `You need rank ${RANKS[t.minRank].t} for that training.` };
    const yr = YR(p);
    if (yr.train >= 3) return { ok: false, msg: "You already did 3 training sessions this year." };
    yr.train++;
    let injury = false, gain = t.gain || 5;
    if (t.risk && chance(t.risk)) {
      injury = true;
      gain = Math.max(1, Math.round(gain / 2));
      applyStatFx(t.riskFx || { health: -6 });
      p.performance = clamp(p.performance - 1);
    }
    const lines = applyStatFx(t.fx || {});
    p.training = clamp(p.training + gain);
    p.performance = clamp(p.performance + (injury ? 0 : rint(1, 3)) + (t.id === "gym" ? 1 : 0));
    syncJob(); refresh();
    const text = injury
      ? `I got hurt during ${t.name.toLowerCase()}, but I still learned something.`
      : `I completed ${t.name.toLowerCase()} at the astronaut training centre.`;
    p.careerLog.push({ age: state.age, text });
    if (logger()) logger()(text);
    return { ok: true, injury, gain, lines, text };
  }
  function missionInfo(m) {
    const p = A(), yr = YR(p), why = [];
    if (!onDuty()) why.push("not on active duty");
    if (yr.mission) why.push("already flew a mission this year");
    if (p.groundedUntil > state.age) why.push(`grounded until age ${p.groundedUntil}`);
    if ((Number(state.stats && state.stats.Health) || 0) < 55) why.push("Health below 55");
    if (p.rank < m.rank) why.push(`rank ${RANKS[m.rank].t}`);
    if (p.training < m.train) why.push(`Training ${m.train}% (have ${Math.round(p.training)}%)`);
    if (p.missions < m.missions) why.push(`${m.missions} mission${m.missions === 1 ? "" : "s"} (have ${p.missions})`);
    if (m.needSpacewalk && p.spacewalks < m.needSpacewalk) why.push(`${m.needSpacewalk} spacewalk${m.needSpacewalk > 1 ? "s" : ""}`);
    if (m.needMoon && !p.moon) why.push("a Moon landing first");
    const fitnessBonus = ((Number(state.stats && state.stats.Health) || 0) - 60) / 500 + (p.training - m.train) / 600;
    const riskyBonus = (yr.protocol ? 0.12 : 0) + (yr.friendCrew ? 0.1 : 0);
    const risk = clamp(m.risk + riskyBonus - fitnessBonus, 0.025, 0.75);
    const flown = p.missionCounts[m.id] || 0;
    return { ok: !why.length, why, risk, success: clamp(1 - risk, 0.25, 0.975), flown, firstTime: !flown };
  }
  function missionEvents(m) {
    const tags = m.tags || ["generic"];
    const pre = PRE_FLIGHT.length ? pick(PRE_FLIGHT) : null;
    const pool = FLIGHT_EVENTS.filter((e) => !e.tag || e.tag === "generic" || tags.includes(e.tag));
    const flight = pool.length ? pick(pool) : null;
    return [pre, flight].filter(Boolean);
  }
  function resolveMission(m, choices) {
    const p = A(), info = missionInfo(m);
    if (!info.ok) return { ok: false, msg: `Mission not available: ${info.why.join(", ")}.` };
    const yr = YR(p);
    yr.mission = true;
    p.attempts = (p.attempts || 0) + 1;
    const lines = [];
    let bonus = 0;
    for (const ch of choices || []) {
      if (!ch) continue;
      bonus += Number(ch.b) || 0;
      if (ch.fx) lines.push(...applyStatFx(ch.fx));
    }
    if (choices && choices.length) p.missionLog.push({ age: state.age, mission: m.name, notes: choices.map((c) => c.text).filter(Boolean) });
    const successChance = clamp(info.success + bonus + (p.performance - 50) / 600, 0.04, 0.97);
    const success = chance(successChance);
    if (success) {
      p.missions++;
      const first = !(p.missionCounts[m.id]);
      p.missionCounts[m.id] = (p.missionCounts[m.id] || 0) + 1;
      const reward = Math.round(rint(m.reward[0], m.reward[1]) * (first ? 1 : 0.6));
      state.money = (Number(state.money) || 0) + reward;
      const fameGain = Math.round((m.fame || 0) * (first ? 1 : 0.35));
      const prestigeGain = Math.round((m.prestige || 0) * (first ? 1 : 0.35));
      p.fame = clamp(p.fame + fameGain);
      p.prestige = clamp(p.prestige + prestigeGain);
      p.training = clamp(p.training + rint(1, 4));
      p.performance = clamp(p.performance + (m.perf || 4));
      p.days = (Number(p.days) || 0) + (Number(m.days) || 0);
      p.hours = (Number(p.hours) || 0) + Math.round((Number(m.days) || 0) * 24);
      if (m.spacewalk) p.spacewalks++;
      if (m.moon) p.moon = true;
      if (m.mars) p.mars = true;
      if (m.deep) p.deep = true;
      if (first && !p.patches.includes(m.name)) p.patches.push(m.name);
      const medal = m.mars ? "Mars Medal" : m.moon ? "Lunar Medal" : m.spacewalk ? "Spacewalk Medal" : m.deep ? "Deep Space Medal" : m.id === "suborbital" ? "Wings" : "Spaceflight Medal";
      if (first && !p.medals.includes(medal)) p.medals.push(medal);
      lines.push(`Mission bonus ${usd(reward)}`, `Fame +${fameGain}`, `Prestige +${prestigeGain}`);
      const text = `I flew ${m.name} and came home safe${first ? " for the first time" : " again"}.`;
      p.careerLog.push({ age: state.age, text });
      if (logger()) logger()(text);
      syncJob(); refresh();
      return { ok: true, success: true, reward, fameGain, prestigeGain, first, medal, chance: successChance, lines, text };
    }
    const severe = chance(clamp(0.25 + m.risk * 0.8, 0.2, 0.7));
    const healthLoss = severe ? rint(18, 36) : rint(4, 12);
    state.stats.Health = clamp((Number(state.stats.Health) || 50) - healthLoss, 1, 100);
    p.performance = clamp(p.performance - (severe ? 8 : 3));
    p.prestige = clamp(p.prestige - 1);
    p.training = clamp(p.training + 1);
    if (severe) p.groundedUntil = state.age + 1;
    lines.push(`Health -${healthLoss}`, `Performance -${severe ? 8 : 3}`, "Training +1");
    const text = severe
      ? `The ${m.name.toLowerCase()} went wrong and I was hurt. The flight surgeon grounded me for a year.`
      : `The ${m.name.toLowerCase()} was aborted. I came home in one piece but empty-handed.`;
    p.careerLog.push({ age: state.age, text });
    if (logger()) logger()(text);
    syncJob(); refresh();
    return { ok: true, success: false, severe, healthLoss, grounded: severe ? p.groundedUntil : 0, chance: successChance, lines, text };
  }
  function promotionInfo() {
    const p = A(), yr = YR(p);
    if (p.rank >= RANKS.length - 1) return { top: true, ok: false, why: [], chance: 0, asked: yr.promo };
    const next = RANKS[p.rank + 1], why = [];
    if (!onDuty()) why.push("not on active duty");
    if (p.training < next.train) why.push(`Training ${next.train}% (have ${Math.round(p.training)}%)`);
    if (p.missions < next.missions) why.push(`${next.missions} mission${next.missions === 1 ? "" : "s"} (have ${p.missions})`);
    if (p.performance < next.perf) why.push(`Performance ${next.perf}% (have ${Math.round(p.performance)}%)`);
    const chancePromo = clamp(0.35 + (p.training - next.train) / 200 + p.prestige / 200 + (p.performance - 50) / 200 + Math.min(0.2, p.fame / 300), 0.1, 0.95);
    return { top: false, next, ok: why.length === 0, why, chance: chancePromo, asked: yr.promo };
  }
  function askPromotion() {
    const p = A(), info = promotionInfo();
    if (!onDuty()) return { ok: false, msg: "You are not on active duty." };
    if (info.top) return { ok: false, msg: "You already hold the top rank in the astronaut corps." };
    if (!info.ok) return { ok: false, msg: `Not eligible yet: ${info.why.join(", ")}.` };
    const yr = YR(p);
    if (yr.promo) return { ok: false, msg: "The promotion board already reviewed your file this year." };
    yr.promo = true;
    if (chance(info.chance)) {
      p.rank++;
      p.performance = clamp(Math.max(p.performance - 10, 45));
      p.pay = wagePay(RANKS[p.rank].pay);
      syncJob(); if (state.job) state.job.pay = p.pay; refresh();
      const text = `I was promoted to ${RANKS[p.rank].t} at the Space Agency.`;
      p.careerLog.push({ age: state.age, text });
      if (logger()) logger()(text);
      return { ok: true, promoted: true, rank: p.rank, title: RANKS[p.rank].t, pay: p.pay, text };
    }
    p.performance = clamp(p.performance - 3);
    syncJob(); refresh();
    const text = "The promotion board reviewed my file and said not yet.";
    p.careerLog.push({ age: state.age, text });
    if (logger()) logger()(text);
    return { ok: true, promoted: false, text };
  }
  function publicAction(id) {
    const p = A(), yr = YR(p);
    if (!onDuty()) return { ok: false, msg: "You are not on active duty." };
    const act = PUBLIC.find((x) => x.id === id);
    if (!act) return { ok: false, msg: "Unknown activity." };
    if (yr.public) return { ok: false, msg: "You already did a public appearance this year." };
    if (act.once && p.book) return { ok: false, msg: "You already published your memoir." };
    yr.public = true;
    const fx = Object.assign({}, act.fx);
    if (act.id === "book") { fx.money = Math.round(25000 + (p.rank + 1) * 4000 + (p.fame || 0) * 100); p.book = true; }
    const lines = applyStatFx(fx);
    let text = act.text;
    if (act.id === "tv" && chance(0.22)) {
      const extra = applyStatFx({ fame: -2, happy: -1 });
      lines.push(...extra);
      text = "The television interview got a hostile question and not every viewer liked my answer.";
    }
    p.careerLog.push({ age: state.age, text });
    if (logger()) logger()(text);
    syncJob(); refresh();
    return { ok: true, lines, text };
  }
  function takeLeave() {
    const p = A(), yr = YR(p);
    if (!onDuty()) return { ok: false, msg: "You are not on active duty." };
    if (yr.leave) return { ok: false, msg: "You already took leave this year." };
    yr.leave = true;
    const lines = applyStatFx({ health: 8, happy: 5, perf: -1 });
    const text = "I took leave from the Space Agency and spent time resting with my family.";
    p.careerLog.push({ age: state.age, text });
    if (logger()) logger()(text);
    syncJob(); refresh();
    return { ok: true, lines, text };
  }
  function retire() {
    const p = A();
    if (!p.active) return { ok: false, msg: "You are not in the astronaut corps." };
    const yrs = p.years || 0;
    const pay = (state.job && state.job.pay) || p.pay || 0;
    const pension = yrs >= 5 ? Math.round((pay * Math.min(0.6, 0.08 + 0.025 * yrs)) / 100) * 100 : 0;
    p.active = false; p.retired = true; p.retiredYear = state.age; p.retiredPension = pension; p.retiredRank = RANKS[p.rank] ? RANKS[p.rank].t : "Astronaut";
    state.job = null;
    state.retired = { pension, emp: "the Space Agency" };
    const text = pension
      ? `I retired from the Space Agency after ${yrs} years with a pension of ${usd(pension)} a year.`
      : `I left the Space Agency after ${yrs} year${yrs === 1 ? "" : "s"}.`;
    p.careerLog.push({ age: state.age, text });
    if (logger()) logger()(text);
    refresh();
    return { ok: true, pension, yrs, title: p.retiredRank, text };
  }
  // ------------------------------------------------------------------ risky moves
  function riskyFlags() {
    const p = A(), yr = YR(p);
    if (!Array.isArray(p.risky)) p.risky = [];
    return { p, yr };
  }
  function riskyAction(kind) {
    const { p, yr } = riskyFlags();
    if (!onDuty()) return { ok: false, msg: "You are not on active duty." };
    if (kind === "protocol") {
      if (yr.protocol) return { ok: false, msg: "You already ignored a protocol this year." };
      yr.protocol = true;
      yr.train = Math.max(0, (yr.train || 0) - 1);
      p.performance = clamp(p.performance + 2);
      p.riskHeat = (p.riskHeat || 0) + 1;
      const rows = applyStatFx({});
      p.risky.push({ k: "protocol", y: state.age + 1, done: false });
      const text = "I skipped a safety protocol to save time. It gave me extra room in the schedule, and the flight surgeon will not like it.";
      p.careerLog.push({ age: state.age, text });
      if (logger()) logger()(text);
      syncJob(); refresh();
      return { ok: true, text, rows, detail: "Time saved, danger up. Possible events: a leak, you lose your rank." };
    }
    if (kind === "friend") {
      if (yr.friendCrew) return { ok: false, msg: "You already put a friend on the crew this year." };
      yr.friendCrew = true;
      p.riskHeat = (p.riskHeat || 0) + 1;
      const rows = applyStatFx({ happy: 6, perf: -2 });
      p.risky.push({ k: "friend", y: state.age + 1, done: false });
      const text = "I picked my friend for the crew over a stronger candidate. Morale in the cabin is high, but the crew is less skilled.";
      p.careerLog.push({ age: state.age, text });
      if (logger()) logger()(text);
      syncJob(); refresh();
      return { ok: true, text, rows, detail: "More morale, less skill. Possible event: failure in an emergency." };
    }
    if (kind === "long") {
      if (yr.longMission) return { ok: false, msg: "You already accepted a long mission this year." };
      yr.longMission = true;
      const rows = applyStatFx({ prestige: 8, fame: 2, happy: -5 });
      p.risky.push({ k: "long", y: state.age + 1, done: false });
      const text = "I accepted a long mission. The agency is giving me prestige and the public is watching. My family is far away.";
      p.careerLog.push({ age: state.age, text });
      if (logger()) logger()(text);
      syncJob(); refresh();
      return { ok: true, text, rows, detail: "Great prestige, family far away. Possible events: divorce, historic discovery." };
    }
    return { ok: false, msg: "Unknown risky move." };
  }
  function riskPopup(title, lead, rows) {
    const show = () => {
      if (typeof jCard === "function") jCard({ tag: "Space Agency", iconSrc: "special/astronaut.png", title, lead, rows: rows || [], choices: [["Understood", () => {}]] });
    };
    if (typeof queuePopup === "function") queuePopup(show);
    else show();
  }
  function riskyYear(p) {
    const age = Number(state.age) || 0;
    for (const ev of p.risky || []) {
      if (ev.done || ev.y > age) continue;
      ev.done = true;
      if (ev.k === "protocol") {
        if (chance(0.35)) {
          if (chance(0.4)) {
            p.groundedUntil = Math.max(p.groundedUntil || 0, age + 2);
            const lines = applyStatFx({ prestige: -8, fame: -2 });
            riskPopup("Protocol leak", "A report leaked showing you skipped a safety protocol. The agency grounded you for two years and the press is calling you careless.", lines);
          } else {
            p.rank = Math.max(0, p.rank - 1);
            p.pay = wagePay(RANKS[p.rank].pay);
            syncJob();
            if (state.job) state.job.pay = p.pay;
            const lines = applyStatFx({ prestige: -6 });
            riskPopup("You lose your rank", `The review board found out about the skipped protocol. You were demoted to ${RANKS[p.rank].t}.`, lines);
          }
        }
      } else if (ev.k === "friend") {
        if (chance(0.35)) {
          p.groundedUntil = Math.max(p.groundedUntil || 0, age + 1);
          const lines = applyStatFx({ health: -8, perf: -6, prestige: -4 });
          riskPopup("Failure in an emergency", "An emergency hit the crew and your friend did not have the skill to handle it. You got hurt and the agency noticed the weak link you chose.", lines);
        }
      } else if (ev.k === "long") {
        if (chance(0.45)) {
          const spouse = state.spouse && !state.spouse.dead ? state.spouse : null;
          if (spouse && chance(0.5)) {
            const doDivorce = () => {
              if (window.MARRIAGE && typeof window.MARRIAGE.theyDivorce === "function") window.MARRIAGE.theyDivorce(spouse);
              else {
                const lines = applyStatFx({ happy: -12 });
                riskPopup("Divorce", "The long mission cost you your marriage. Your spouse filed for divorce while you were away.", lines);
              }
            };
            if (typeof queuePopup === "function") queuePopup(doDivorce);
            else doDivorce();
          } else if (chance(0.6)) {
            const reward = Math.round((40000 + (p.rank + 1) * 10000) / 100) * 100;
            p.historic = true;
            const lines = applyStatFx({ prestige: 12, fame: 8, money: reward });
            p.careerLog.push({ age, text: "I made a historic discovery on a long mission." });
            if (logger()) logger()("I made a historic discovery on a long mission.");
            riskPopup("Historic discovery", `The long mission paid off. You found something no one had seen before: the data is in every textbook and the agency gave you a bonus of ${usd(reward)}.`, lines);
          }
        }
      }
    }
    if (p.risky && p.risky.length > 30) p.risky = p.risky.slice(-30);
  }
  function yearTick() {
    if (typeof state === "undefined" || state.dead) return;
    const p = A();
    if (!p.active) return;
    if (!state.job || !state.job.astronaut) {
      p.active = false; p.retired = true; p.retiredYear = state.age;
      p.careerLog.push({ age: state.age, text: "Left the astronaut corps." });
      return;
    }
    const age = Number(state.age) || 0;
    if (p.lastYear === age) return;
    p.lastYear = age;
    p.years = (p.years || 0) + 1;
    const health = Number(state.stats && state.stats.Health) || 0;
    p.performance = clamp(p.performance + rint(-2, 3) + (health >= 75 ? 1 : 0) - (health < 45 ? 3 : 0));
    syncJob();
    riskyYear(p);
    p.yr = { age, train: 0, mission: false, leave: false, public: false, promo: false, event: false, protocol: false, friendCrew: false, longMission: false };
    if (chance(0.35) && CAREER_EVENTS.length) {
      const ev = pick(CAREER_EVENTS);
      p.yr.event = true;
      if (typeof jCard === "function") {
        jCard({
          tag: "Space Agency", iconSrc: "special/astronaut.png", title: ev.t, lead: ev.d,
          choices: (ev.c || ev.choices || []).map((ch) => [ch.l, () => {
            const lines = applyStatFx(ch.fx || {});
            const text = ch.text;
            p.careerLog.push({ age: state.age, text });
            if (logger()) logger()(text);
            if (typeof notice === "function") notice(ev.t, `${esc(text)}${lines.length ? `<br><br>${lines.map(esc).join("<br>")}` : ""}`);
          }]),
        });
      }
    }
    refresh();
  }
  function wrapCareers() {
    const c = window.FL_CAREERS;
    if (!c || c.__astroWrapped) return;
    const origList = c.list, origCan = c.canStart;
    c.list = function () {
      const l = origList.apply(this, arguments) || [];
      if (A().active && !l.includes("Astronaut")) l.push("Astronaut");
      return l;
    };
    c.canStart = function (name) {
      if (name === "Astronaut") {
        const busy = (origList.apply(this, arguments) || []).filter((x) => x !== "Astronaut");
        if (busy.length) {
          if (typeof notice === "function") notice("One career at a time", `You are already a ${busy[0]}. Quit that career before starting a new one.`, null, true);
          return false;
        }
        return true;
      }
      const busy = (origList.apply(this, arguments) || []).filter((x) => x !== name);
      if (A().active && !busy.includes("Astronaut")) busy.push("Astronaut");
      if (busy.length) {
        if (typeof notice === "function") notice("One career at a time", `You are already a ${busy[0]}. Quit that career before starting a new one.`, null, true);
        return false;
      }
      return true;
    };
    c.__astroWrapped = true;
  }

  window.FL_ASTRONAUT = {
    A, YR, onDuty, requirements, applyChance, attemptApplication, joinAstronaut, syncJob,
    train, missionInfo, missionEvents, resolveMission, promotionInfo, askPromotion,
    publicAction, takeLeave, retire, yearTick, wrapCareers, applyStatFx, wagePay,
    riskyAction, riskyYear,
    RANKS, TRAINING, MISSIONS, PRE_FLIGHT, FLIGHT_EVENTS, CAREER_EVENTS, PUBLIC,
    esc, usd, clamp, rint, chance, pick,
  };
  wrapCareers();
})();
