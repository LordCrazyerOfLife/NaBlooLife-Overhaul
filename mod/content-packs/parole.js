/* [mod] Parole & Reentry for NaBlooLife: full parole system on top of the prison release.
 * Features: eligibility percentages by crime/record, enhanced parole board hearing, assigned officer,
 * scheduled check-ins, travel permits, curfew, random drug/alcohol tests, employment requirement,
 * no-contact orders, violations/warnings, revocation, early termination, extensions, conditions by crime,
 * and Life After Prison reentry tools. State: state.parole (also syncs state.paroleTerm). */
(() => {
  "use strict";
  if (window.FL_PAROLE) return;

  const E = (code) => `emoji/${code}.png`;
  const rnd = () => Math.random();
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const chance = (p) => rnd() < p;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const money = (n) => (typeof usd === "function" ? usd(Math.round(n)) : "$" + Math.round(n).toLocaleString("en-US"));
  const price = (n) => (typeof localPrice === "function" ? localPrice(n) : n);
  const cap = (s) => String(s || "").charAt(0).toUpperCase() + String(s || "").slice(1);
  const dots = () => (typeof DOTS !== "undefined" ? DOTS : "");
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const sayIt = (s) => { try { typeof say === "function" && say(s); } catch (e) {} };
  const render = () => { try { typeof renderStats === "function" && renderStats(); } catch (e) {} };
  const save = () => { try { typeof saveLife === "function" && saveLife(); } catch (e) {} };
  const ICON = E("2696-fe0f");
  const FIRST_M = ["Walter", "Dennis", "Marcus", "Raymond", "Oscar", "Victor", "Gordon", "Elena", "Karen", "Diane", "Paula", "Rosa"];
  const FIRST_F = ["Diane", "Karen", "Paula", "Rosa", "Monica", "Angela", "Brenda", "Carla"];
  const LAST = ["Hughes", "Barnes", "Coleman", "Doyle", "Foster", "Grant", "Hayes", "Keller", "Mercer", "Nolan", "Porter", "Vance", "Ward", "Price"];
  const PRISONS = ["Ironwood", "Ravenrock", "Blackpine", "Stonecrest", "Redgate"];

  const freqDue = { monthly: 1, biweekly: 2, weekly: 4 };
  const FREQ_LABEL = { monthly: "Monthly", biweekly: "Twice a month", weekly: "Weekly" };
  const SLOT_HOUR = { monthly: 9, biweekly: 17, weekly: 21 };

  function fresh() {
    return {
      v: 1, active: false, status: "none", ageStarted: null, ageEnded: null,
      crime: "", sentence: 0, served: 0, terms: 0,
      officer: { name: "", g: "m", strict: 3, mood: 55, corrupt: false },
      conditions: {
        reportFreq: "monthly", curfew: false, curfewStart: 21, curfewEnd: 6,
        drugTest: false, employment: false, travel: true, noContact: [],
        treatment: null, treatmentRequired: 0, treatmentDone: 0, treatmentYear: null,
      },
      cycle: { age: null, due: 0, done: 0, skipped: 0, treatmentDone: 0, violations: 0 },
      progress: { good: 0, warnings: 0, violations: [], checkins: 0, cleanTests: 0, failedTests: 0, jobYears: 0, travelPermits: 0, earlyTries: 0 },
      permit: null, earlyDeniedAge: null, lastEventAge: null, testedAge: null, jobTryAge: null,
      history: [],
    };
  }
  const D = () => {
    if (!state.parole || typeof state.parole !== "object") state.parole = fresh();
    const p = state.parole;
    if (p.v !== 1) { const f = fresh(); Object.keys(f).forEach((k) => { if (p[k] == null) p[k] = f[k]; }); p.v = 1; }
    p.officer ||= fresh().officer;
    p.conditions ||= fresh().conditions;
    p.cycle ||= fresh().cycle;
    p.progress ||= fresh().progress;
    p.history ||= [];
    p.progress.violations ||= [];
    p.conditions.noContact ||= [];
    return p;
  };
  const active = () => !!(typeof state !== "undefined" && state && state.parole && state.parole.active && !state.dead);
  const hist = (text) => {
    const p = D();
    p.history.unshift({ age: state.age, text: String(text) });
    if (p.history.length > 60) p.history.length = 60;
  };

  // ---------------------------------------------------------------- crime classification + conditions
  function classify(crime) {
    const s = String(crime || "").toLowerCase();
    const sex = /(rape|sexual|molest|indecent|prostitut|pimp|sex traffick|child porn)/.test(s);
    const violent = sex || /(murder|kill|homicide|manslaughter|assault|battery|attack|stab|shoot|robbery|armed|kidnap|arson|terror|hostage|domestic|abuse|poison|weapon|gun|violence|riot)/.test(s);
    const drug = /(drug|narcotic|cocaine|heroin|meth|marijuana|weed|cannabis|ecstasy|lsd|pills|dealer|possession)/.test(s);
    const dui = /(dui|drunk|drink.?driv|intoxicat|hit and run)/.test(s);
    const theft = /(theft|steal|burglar|shoplift|larceny|rob|break.?in|trespass|carjack)/.test(s);
    const petty = /(shoplift|petty|minor|vandal|trespass|joyrid)/.test(s) && !violent && !/(armed|robbery|burglar|carjack)/.test(s);
    const fraud = /(fraud|scam|embezzle|forg|identity|ponzi|tax|launder|bribe|corrupt)/.test(s);
    const gang = /(gang|cartel|mafia|racket|extort|smuggl)/.test(s);
    let sev = 1;
    if (drug || (theft && !petty) || fraud || dui || gang) sev = Math.max(sev, 2);
    if (violent) sev = Math.max(sev, 3);
    if (sex || /(murder|kill|homicide|rape|kidnap|arson|terror)/.test(s)) sev = 4;
    return { sex, violent, drug, dui, theft, petty, fraud, gang, sev };
  }
  function pct(e) {
    if (!e) return 0.5;
    const c = classify(e.crime);
    const prior = ((state && state.prisonYears) || 0) + (e.repeat || 0);
    let p = c.sex ? 0.7 : c.violent ? 0.6 : c.petty ? 0.4 : c.theft || c.drug || c.fraud || c.dui || c.gang ? 0.5 : 0.4;
    if (prior >= 6) p += 0.15;
    else if (prior >= 3) p += 0.1;
    else if (e.repeat) p += 0.05;
    return clamp(p, 0.35, 0.8);
  }
  function hasJob() {
    try {
      if (state.job || state.partJob) return true;
      if (state.creative && Object.keys(state.creative).some((k) => state.creative[k] && state.creative[k].on)) return true;
      if (state.pc && state.pc.started) return true;
      if (state.stream && state.stream.active) return true;
      if (state.royal && !state.royal.abdicated) return true;
    } catch (e) {}
    return false;
  }
  const jobName = () => (state.job && state.job.t) || (state.partJob && state.partJob.t) || (state.pc && state.pc.started ? "Production Company owner" : state.creative && state.creative.musicActive ? "Independent musician" : state.stream && state.stream.active ? "Streamer" : "Unemployed");

  function buildConditions(a, c) {
    const prior = (state.prisonYears || 0) + (a.repeat || 0);
    const left = Math.max(1, (a.years || 1) - (a.served || 0));
    const bad = (a.behavior ?? 50) < 45;
    const reportFreq = c.sev >= 3 || prior >= 2 || left > 6 ? "weekly" : c.sev === 2 || prior > 0 || left > 3 ? "biweekly" : "monthly";
    const curfew = c.violent || (c.theft && !c.petty) || c.gang || prior >= 2 || bad;
    const drugTest = c.drug || c.dui || c.sev >= 3 || prior >= 3;
    const employment = state.age >= 18 && state.age < 70 && !(state.school && state.school.college);
    let treatment = null;
    if (c.sex) treatment = "Sex offender counseling";
    else if (c.violent) treatment = "Anger management program";
    else if (c.drug || c.dui) treatment = "Substance abuse program";
    else if (c.fraud) treatment = "Financial responsibility class";
    const required = treatment ? clamp(1 + Math.floor((a.years || 1) / 6), 1, 3) : 0;
    const noContact = [];
    const addNC = (name, kind, person) => {
      let id = "nc" + (noContact.length + 1);
      if (person) { if (!person.rpId) person.rpId = "rp" + Math.random().toString(36).slice(2, 8); person.rpNoContact = id; }
      noContact.push({ id, name, kind, personId: person ? person.rpId : null });
    };
    if (c.violent || c.sex || /(stalk|harass|domestic|abuse)/i.test(a.crime || "")) {
      addNC(`${pick(FIRST_F)} ${pick(LAST)}`, "victim");
    }
    const associatePool = [...(state.friends || []), ...(state.lovers || []), ...(state.exes || [])].filter((p) => p && !p.dead);
    if (c.gang || prior >= 3 || /(drug|cartel|mafia|gang|theft|rob)/i.test(a.crime || "")) {
      if (associatePool.length) {
        const p = pick(associatePool);
        addNC(`${p.first || "Unknown"} ${p.last || ""}`.trim(), "associate", p);
      } else addNC(`${pick(FIRST_M)} ${pick(LAST)}`, "associate");
    }
    return {
      reportFreq, curfew, curfewStart: 21, curfewEnd: 6, drugTest, employment,
      travel: true, noContact,
      treatment, treatmentRequired: required, treatmentDone: 0, treatmentYear: null,
    };
  }

  function onRelease(a) {
    if (!a || state.dead) return;
    if (state.prison) return;
    const p = D();
    if (p.active) return; // already on parole
    const c = classify(a.crime);
    const term = state.paroleTerm || { until: state.age + 1, crime: a.crime };
    Object.assign(p, fresh());
    p.active = true; p.status = "active"; p.crime = a.crime || "unknown crime";
    p.sentence = a.years || 1; p.served = a.served || 0;
    p.ageStarted = state.age; p.ageEnded = term.until || state.age + 1;
    p.terms = (p.terms || 0) + 1;
    const g = chance(0.5) ? "m" : "f";
    const first = g === "m" ? pick(FIRST_M) : pick(FIRST_F);
    const strict = clamp(Math.round(2 + c.sev + (a.repeat ? 1 : 0) + ((a.behavior ?? 50) < 45 ? 1 : 0) - ((a.behavior ?? 50) > 80 ? 1 : 0)), 1, 5);
    p.officer = {
      name: `${first} ${pick(LAST)}`, g, strict, mood: clamp(Math.round(48 + ((a.behavior ?? 50) - 50) / 2 + (a.respect > 60 ? 5 : 0)), 20, 80),
      corrupt: strict <= 2 ? chance(0.22) : chance(0.05),
    };
    p.conditions = buildConditions(a, c);
    p.cycle = { age: state.age, due: freqDue[p.conditions.reportFreq], done: 0, skipped: 0, treatmentDone: 0, violations: 0 };
    p.progress = fresh().progress;
    p.permit = null; p.earlyDeniedAge = null; p.lastEventAge = null; p.testedAge = null; p.jobTryAge = null;
    p.history = [];
    hist(`Parole started: ${p.crime}, until age ${p.ageEnded}. Officer ${p.officer.name}.`);
    if (state.paroleTerm) state.paroleTerm.until = p.ageEnded;
  }

  function adoptLegacy() {
    const term = state.paroleTerm;
    if (!term || state.dead || state.prison) return;
    const years = Math.max(1, (term.until || state.age + 1) - state.age + 1);
    onRelease({ crime: term.crime || "unknown crime", years, served: 0, behavior: state.prison ? state.prison.behavior : 55, respect: 20, repeat: 0 });
    if (state.parole && state.parole.active) { state.paroleTerm = { until: state.parole.ageEnded, crime: state.parole.crime }; }
  }

  // ---------------------------------------------------------------- parole board hearing
  function board(e) {
    if (!e) return;
    if (state.dead) return;
    const c = classify(e.crime);
    const rehab = clamp(Math.round(0.45 * (e.behavior ?? 50) + 0.15 * (e.respect ?? 0) + (e.job ? 8 : 0) + (e.gtCut ? 4 : 0) + ((e.behavior ?? 0) >= 80 ? 5 : 0)), 0, 100);
    const prior = (state.prisonYears || 0) + (e.repeat || 0);
    const base = clamp(0.08 + rehab / 200 + Math.min(0.15, 0.025 * (e.paroleDenied || 0)) - c.sev * 0.055 - prior * 0.012, 0.03, 0.88);
    const questions = [
      ["I took every program I could and I have a plan for my life.", base + 0.1],
      ["I'm sorry for what I did. I'm ready to make amends.", base + 0.05],
      ["I just want out of here as fast as possible.", base - 0.12],
      ["It wasn't really my fault. The system is against me.", base - 0.22],
    ];
    jCard({
      tag: "Parole Board", brick: !0, iconSrc: ICON, title: "Parole Hearing",
      lead: `You stand before the parole board for "${esc(e.crime)}".<br><br>The chairperson reads your file and asks: <b>"What have you done to change?"</b>`,
      rows: [
        ["Crime", e.crime || "Unknown"],
        ["Sentence", `${e.years || 1} year(s) · served ${e.served || 0}`],
        ["Behavior", `${Math.round(e.behavior ?? 50)}/100`],
        ["Criminal history", prior ? `${prior} prior year(s)` : "No prior record"],
        ["Rehabilitation", `${rehab}/100${e.job ? " · prison job" : ""}`],
      ],
      choices: questions.map(([label, odds]) => [label, () => {
        const p = clamp(odds, 0.03, 0.93);
        if (chance(p)) {
          sayIt(`I was granted parole after serving ${e.served || 0} years.`);
          return typeof release === "function" ? release(`I was granted parole after serving ${e.served || 0} year(s).`, "Parole") : undefined;
        }
        e.paroleDenied = (e.paroleDenied || 0) + 1;
        e.paroleNext = state.age + ri(1, 2);
        sayIt(`I was denied parole after serving ${e.served || 0} years.`);
        notice("Parole Denied", `The board denied your parole. They were not convinced by: "${esc(label)}"<br><br>Your sentence continues. You can apply again in a year or two.`, null, !0);
      }]),
    });
  }

  // ---------------------------------------------------------------- screen helpers
  function screenOpen(title, back) {
    if (typeof sList === "undefined" || typeof screen === "undefined") return false;
    sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
    sBack.onclick = back || (() => { try { typeof openOccupation === "function" ? openOccupation() : screen.classList.remove("open"); } catch (e) { screen.classList.remove("open"); } });
    screen.classList.add("open");
    sList.scrollTop = 0;
    return true;
  }
  const row = (id, icon, title, sub, dis) => `<div class="row${dis ? " dis" : ""}" data-rp="${id}"><img src="${icon}" alt=""><div class="t"><b>${esc(title)}</b><span>${sub || ""}</span></div>${dis ? "" : chev()}</div>`;
  function bind(fnMap) {
    if (typeof sList === "undefined") return;
    sList.querySelectorAll("[data-rp]").forEach((el) => {
      const fn = fnMap[el.dataset.rp];
      el.onclick = fn ? () => { el.classList.contains("dis") || (play("choice"), fn()); } : null;
    });
  }
  const back = () => open();
  function open() {
    if (typeof state === "undefined" || state.dead) return;
    if (typeof sList === "undefined") return;
    const p = D();
    if (!p.active) {
      const done = p.status === "completed" || p.status === "early" || p.status === "revoked";
      const title = done ? (p.status === "early" ? "Parole ended early" : p.status === "revoked" ? "Parole revoked" : "Parole complete") : "Parole";
      const lead = done
        ? `Your last parole (${esc(p.crime || "unknown crime")}) is over. Status: ${cap(p.status)}${p.ageEnded != null ? ` · ended at age ${p.ageEnded}` : ""}.`
        : "You are not on parole. You can request a parole hearing from the prison menu when you are eligible.";
      screenOpen(title, () => { try { typeof openOccupation === "function" ? openOccupation() : screen.classList.remove("open"); } catch (e) { screen.classList.remove("open"); } });
      sList.innerHTML = `<div class="row sm" data-rp="noop"><img src="${ICON}" alt=""><div class="t"><b>${title}</b><span>${lead}</span></div></div>` +
        (p.history.length ? `<div class="sec">Records</div>${p.history.slice(0, 12).map((h) => `<div class="row sm"><div class="t"><b>Age ${h.age}</b><span>${esc(h.text)}</span></div></div>`).join("")}` : "");
      return;
    }
    if (state.prison) return notice("Parole", "You are in prison. Your parole is on hold.", null, !0);
    const c = p.conditions, pr = p.progress;
    const doneCheckins = p.cycle.age === state.age ? p.cycle.done : 0;
    const due = p.cycle.age === state.age ? p.cycle.due : freqDue[c.reportFreq];
    const term = p.officer;
    screenOpen("PAROLE", () => { try { typeof openOccupation === "function" ? openOccupation() : screen.classList.remove("open"); } catch (e) { screen.classList.remove("open"); } });
    sList.innerHTML =
      `<div class="sec">Status</div>` +
      `<div class="row sm" data-rp="noop"><img src="${ICON}" alt=""><div class="t"><b>On parole · ${esc(p.crime)}</b><span>Until age ${p.ageEnded} · started at ${p.ageStarted}</span></div></div>` +
      `<div class="row sm" data-rp="noop"><img src="emoji/1f46e.png" alt=""><div class="t"><b>Officer ${esc(term.name)}</b><span>Strictness ${term.strict}/5 · Mood ${term.mood}/100 · ${term.corrupt ? "May be open to deals" : "By the book"}</span></div></div>` +
      `<div class="row sm" data-rp="noop"><img src="emoji/1f4ca.png" alt=""><div class="t"><b>Conduct ${pr.good} · Warnings ${pr.warnings} · Violations ${pr.violations.length}</b><span>${c.reportFreq ? FREQ_LABEL[c.reportFreq] : ""} check-ins · ${hasJob() ? "Employed: " + esc(jobName()) : "Unemployed"}</span></div></div>` +
      `<div class="sec">This year</div>` +
      row("checkin", "emoji/1f4cb.png", "Report to Officer", `${doneCheckins}/${due} check-ins done · next appointment age ${state.age}`, doneCheckins >= due) +
      row("conditions", "emoji/1f4dc.png", "Conditions of Parole", "Curfew, tests, employment, no-contact orders and more") +
      row("test", "emoji/1f9ea.png", c.drugTest ? "Drug & Alcohol Testing" : "Drug & Alcohol Testing", c.drugTest ? "Required condition · random tests" : "Not a condition of your parole", !c.drugTest) +
      row("curfew", "emoji/1f319.png", "Curfew", c.curfew ? `${String(c.curfewStart).padStart(2, "0")}:00 – ${String(c.curfewEnd).padStart(2, "0")}:00` : "No curfew ordered", !c.curfew) +
      row("travel", "emoji/2708-fe0f.png", "Travel Permit", p.permit && p.permit.until > state.age ? `Permit valid until age ${p.permit.until} (${esc(p.permit.reason)})` : "Out-of-state travel needs permission") +
      row("employment", "emoji/1f4bc.png", "Employment Requirement", c.employment ? (hasJob() ? `Employed: ${esc(jobName())}` : "You must find and keep a job") : "Not required for you", !c.employment) +
      row("treatment", "emoji/1f9e0.png", "Treatment & Programs", c.treatment ? `${esc(c.treatment)} · ${c.treatmentDone}/${c.treatmentRequired} sessions` : "No treatment ordered", !c.treatment) +
      row("nocontact", "emoji/1f6ab.png", "No-Contact Orders", c.noContact.length ? `${c.noContact.length} person(s) you must avoid` : "None", !c.noContact.length) +
      row("reentry", "emoji/1f3e0.png", "Life After Prison", "Rebuild your life: family, work, support and housing") +
      row("early", "emoji/23f3.png", "Request Early Termination", earlyEligible() ? "You may ask the board to end your parole early" : "Good behavior over time can earn early release") +
      row("records", "emoji/1f4d6.png", "Parole Records", `${p.history.length} entries`);
    bind({
      checkin: () => checkIn(), conditions: () => showConditions(), test: () => drugTest(false),
      curfew: () => curfewCheck(), travel: () => travelRequest(), employment: () => employmentMenu(),
      treatment: () => treatmentSession(), nocontact: () => noContactMenu(), reentry: () => reentryMenu(),
      early: () => requestEarly(), records: () => showRecords(),
    });
  }

  function showConditions() {
    const p = D(), c = p.conditions;
    if (!screenOpen("PAROLE CONDITIONS", back)) return;
    const rows = [
      ["Reporting", `${FREQ_LABEL[c.reportFreq]} · ${freqDue[c.reportFreq]} scheduled check-in(s) per year`],
      ["Curfew", c.curfew ? `Home between ${String(c.curfewStart).padStart(2, "0")}:00 and ${String(c.curfewEnd).padStart(2, "0")}:00` : "Not required"],
      ["Drug testing", c.drugTest ? "Random drug and alcohol tests" : "Not required"],
      ["Employment", c.employment ? "You must find and maintain a job" : "Not required"],
      ["Travel", "Out-of-state travel requires your officer's permission"],
      ["No-contact", c.noContact.length ? c.noContact.map((x) => `${x.name} (${x.kind})`).join(", ") : "None"],
      ["Treatment", c.treatment ? `${c.treatment} (${c.treatmentDone}/${c.treatmentRequired} sessions done)` : "None"],
    ];
    sList.innerHTML = rows.map(([k, v]) => `<div class="row sm" style="cursor:default"><div class="t"><b>${esc(k)}</b><span>${esc(v)}</span></div></div>`).join("") +
      `<div class="row" data-rp="back"><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiI+PHBhdGggZD0iTTExIDJMNSA4bDYgNiIgc3Ryb2tlPSIjODg4IiBzdHJva2Utd2lkdGg9IjIuNiIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PC9zdmc+" alt=""><div class="t"><b>Back</b><span>Parole menu</span></div></div>`;
    bind({ back });
  }
  function showRecords() {
    const p = D();
    if (!screenOpen("PAROLE RECORDS", back)) return;
    sList.innerHTML = (p.history.length ? p.history.map((h) => `<div class="row sm" style="cursor:default"><div class="t"><b>Age ${h.age}</b><span>${esc(h.text)}</span></div></div>`).join("") : '<div class="row sm"><div class="t"><b>Nothing yet</b><span>Your parole record is clean so far.</span></div></div>') +
      `<div class="row" data-rp="back"><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiI+PHBhdGggZD0iTTExIDJMNSA4bDYgNiIgc3Ryb2tlPSIjODg4IiBzdHJva2Utd2lkdGg9IjIuNiIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PC9zdmc+" alt=""><div class="t"><b>Back</b><span>Parole menu</span></div></div>`;
    bind({ back });
  }

  // ---------------------------------------------------------------- check-ins
  function ensureCycle() {
    const p = D();
    if (!p.active) return;
    if (!p.cycle || p.cycle.age !== state.age) {
      p.cycle = { age: state.age, due: freqDue[p.conditions.reportFreq] || 1, done: 0, skipped: 0, treatmentDone: 0, violations: p.progress.violations.length };
    }
  }
  function checkIn() {
    const p = D();
    if (!p.active || state.prison) return notice("Parole", p.active ? "You can't check in from prison." : "You are not on parole.", null, !0);
    ensureCycle();
    if (p.cycle.done >= p.cycle.due) return notice("Parole", "You already completed all your check-ins for this year.", null, !0);
    const o = p.officer, c = p.conditions;
    const left = p.cycle.due - p.cycle.done;
    jCard({
      tag: "Parole", iconSrc: ICON, title: "Check-In with Your Officer",
      lead: `You report to Officer ${esc(o.name)}. ${left} check-in(s) left this year.<br><br>What do you do?`,
      rows: [["Officer", o.name], ["Strictness", `${o.strict}/5`], ["Mood", `${o.mood}/100`], ["Appointments Left", left]],
      choices: [
        ["Show up on time and answer honestly", () => {
          p.cycle.done++; p.progress.checkins++; p.progress.good += 1;
          o.mood = clamp(o.mood + ri(1, 4), 0, 100);
          hist(`Checked in with Officer ${o.name}.`);
          sayIt("I checked in with my parole officer on time.");
          render(); save();
          notice("Checked in", `Officer ${esc(o.name)} is satisfied with your report.${c.drugTest && p.testedAge !== state.age && chance(0.35) ? "<br><br>They hand you a cup for a random drug test." : ""}`, null, !0);
          if (c.drugTest && p.testedAge !== state.age && chance(0.35)) queuePopup(() => drugTest(true));
        }],
        [`Bring a small gift / slip ${o.g === "f" ? "her" : "him"} some money (${price(500)})`, () => {
          const cost = price(500);
          if (state.money < cost) return notice("Not enough money", `That costs ${money(cost)}.`, null, !0);
          const okOdds = clamp(0.22 + (o.corrupt ? 0.42 : 0) - o.strict * 0.045 + o.mood / 400, 0.03, 0.9);
          if (chance(okOdds)) {
            state.money -= cost; p.cycle.done++; p.progress.checkins++; o.mood = clamp(o.mood + 10, 0, 100);
            hist("Brought a gift to the parole officer.");
            render(); save();
            notice("Smooth visit", `${esc(o.name)} accepted the gift and marked your check-in complete.`, null, !0);
          } else {
            o.mood = clamp(o.mood - 12, 0, 100);
            hist("Tried to bribe the parole officer.");
            notice("Bribery attempt", `${esc(o.name)} refused the gift and wrote you up for attempting to bribe an officer.`, null, !0);
            violate("Attempted to bribe a parole officer", o.strict >= 4 ? 3 : 2, { fromCheckin: true });
          }
        }],
        ["Ask to reschedule", () => {
          const ok = chance(clamp(0.25 + o.mood / 180 - o.strict * 0.05, 0.08, 0.85));
          if (ok) {
            o.mood = clamp(o.mood - 2, 0, 100); p.cycle.skipped++; hist("Rescheduled a check-in.");
            render(); save();
            notice("Rescheduled", `${esc(o.name)} allowed you to move the appointment. It still counts toward this year.`, null, !0);
          } else {
            hist("Was refused a reschedule.");
            notice("Request denied", `${esc(o.name)} refused to reschedule. You need to show up.`, null, !0);
          }
        }],
        ["Skip the appointment", () => {
          p.cycle.skipped++;
          hist("Skipped a scheduled check-in.");
          sayIt("I skipped a check-in with my parole officer.");
          render(); save();
          violate("Skipped a scheduled parole check-in", 1, { fromCheckin: true });
        }],
      ],
    });
  }

  // ---------------------------------------------------------------- drug tests, curfew, travel, no-contact
  function drugTest(auto) {
    const p = D();
    if (!p.active || state.prison) return;
    if (!p.conditions.drugTest) return notice("Drug test", "Drug testing is not a condition of your parole.", null, !0);
    if (p.testedAge === state.age) return auto ? undefined : notice("Drug test", "You already took a test this year.", null, !0);
    p.testedAge = state.age;
    const risky = (state.addictions && state.addictions.length) || (state.drugUse && state.drugUse.uses > 0);
    jCard({
      tag: "Parole", iconSrc: E("1f9ea"), title: auto ? "Random Drug Test" : "Drug & Alcohol Test",
      lead: auto ? "Your parole officer shows up with a test kit. You have to give a sample." : "You ask to take a voluntary drug and alcohol test to prove you are clean.",
      choices: [
        ["Take the test", () => {
          const dirtyChance = risky ? clamp(0.35 + (state.drugUse && state.drugUse.uses > 0 ? 0.2 : 0), 0.15, 0.75) : 0.04;
          if (chance(dirtyChance)) {
            p.progress.failedTests++;
            hist("Failed a drug test.");
            sayIt("I failed a drug test.");
            render(); save();
            notice("Positive test", "The test came back positive. Your officer is opening a violation.", null, !0);
            violate("Failed a drug or alcohol test", 2, { fromTest: true });
          } else {
            p.progress.cleanTests++; p.progress.good += 2; p.officer.mood = clamp(p.officer.mood + 2, 0, 100);
            hist("Passed a drug test.");
            sayIt("I passed a drug and alcohol test.");
            render(); save();
            notice("Clean", "The test came back clean. Your officer notes your cooperation.", null, !0);
          }
        }],
        ["Refuse the test", () => {
          hist("Refused a drug test.");
          sayIt("I refused to take a drug test.");
          render(); save();
          violate("Refused a drug and alcohol test", 2, { fromTest: true });
        }],
        ["Try to cheat the test", () => {
          const ok = chance(clamp(0.18 + (state.stats.Smarts || 50) / 300 - p.officer.strict * 0.04, 0.04, 0.55));
          if (ok) {
            p.progress.cleanTests++; p.progress.good += 1; hist("Passed a drug test.");
            render(); save();
            notice("Clean... on paper", "The sample came back clean. Your officer does not look convinced.", null, !0);
          } else {
            p.progress.failedTests++; hist("Was caught cheating a drug test.");
            render(); save();
            notice("Caught", "Your officer caught you tampering with the sample.", null, !0);
            violate("Tampered with a drug test", 3, { fromTest: true });
          }
        }],
      ],
    });
  }
  function curfewCheck() {
    const p = D();
    if (!p.active || state.prison) return;
    if (!p.conditions.curfew) return notice("Curfew", "You do not have a curfew.", null, !0);
    const c = p.conditions;
    jCard({
      tag: "Parole", iconSrc: E("1f319"), title: "Curfew Check",
      lead: `It is ${String(c.curfewStart).padStart(2, "0")}:00. Your curfew starts now and runs until ${String(c.curfewEnd).padStart(2, "0")}:00.<br><br>What will you do?`,
      choices: [
        ["Stay home all night", () => {
          p.progress.good += 1;
          hist("Stayed in for curfew.");
          render(); save();
          notice("Quiet night", "You stayed home and kept your curfew. Your officer has nothing to report.", null, !0);
        }],
        ["Go out after curfew", () => {
          const caught = chance(clamp(0.35 + p.officer.strict * 0.07 - (p.officer.corrupt ? 0.1 : 0), 0.15, 0.85));
          if (caught) {
            hist("Caught breaking curfew.");
            sayIt("I broke curfew and got caught.");
            render(); save();
            notice("Curfew violation", `Officer ${esc(p.officer.name)} found out you were out past curfew.`, null, !0);
            violate("Broke curfew", p.progress.warnings ? 2 : 1, { fromCurfew: true });
          } else {
            try { state.stats.Happiness = clamp((state.stats.Happiness || 50) + ri(1, 4)); } catch (e) {}
            render(); save();
            notice("Got away with it", "You went out after curfew and made it home unnoticed. This time.", null, !0);
          }
        }],
      ],
    });
  }
  function travelRequest() {
    const p = D();
    if (!p.active || state.prison) return;
    if (p.permit && p.permit.until > state.age) return notice("Travel permit", `You already have a permit valid until age ${p.permit.until}.`, null, !0);
    const chooseReason = () => {
      jCard({
        tag: "Parole", iconSrc: E("2708-fe0f"), title: "Travel Permit",
        lead: "You want permission to leave the state. What is the reason for the trip?",
        choices: [
          ["Family emergency", () => requestTravel("Family emergency", 0.35)],
          ["Job opportunity", () => requestTravel("Job opportunity", 0.2)],
          ["Vacation", () => requestTravel("Vacation", -0.1)],
          ["Go without permission", () => goWithoutPermission()],
          ["Back", open],
        ],
      });
    };
    chooseReason();
  }
  function requestTravel(reason, bonus) {
    const p = D();
    if (!p.active || state.prison) return;
    const o = p.officer;
    const odds = clamp(0.3 + o.mood / 250 + p.progress.good / 100 - o.strict * 0.06 + bonus, 0.05, 0.95);
    if (chance(odds)) {
      p.permit = { until: state.age + 1, reason };
      p.progress.travelPermits++;
      hist(`Travel permit approved (${reason}).`);
      sayIt(`My parole officer approved my travel permit for a ${reason.toLowerCase()}.`);
      render(); save();
      notice("Permit approved", `Officer ${esc(o.name)} approved your travel permit for: ${esc(reason)}. It is valid until age ${state.age + 1}.`, null, !0);
    } else {
      o.mood = clamp(o.mood - 1, 0, 100);
      hist(`Travel permit denied (${reason}).`);
      render(); save();
      notice("Permit denied", `Officer ${esc(o.name)} denied your travel request.`, null, !0);
    }
  }
  function goWithoutPermission() {
    const p = D();
    if (!p.active || state.prison) return;
    const caught = chance(clamp(0.5 + p.officer.strict * 0.06, 0.25, 0.9));
    if (caught) {
      hist("Caught traveling without permission.");
      sayIt("I left the state without permission and got caught.");
      render(); save();
      notice("Caught out of state", "Your officer found out you left the state without permission.", null, !0);
      violate("Left the state without permission", 2, { fromTravel: true });
    } else {
      try { state.stats.Happiness = clamp((state.stats.Happiness || 50) + ri(2, 6)); } catch (e) {}
      render(); save();
      notice("Unnoticed", "You left the state without permission and got away with it. Your officer does not know. Yet.", null, !0);
    }
  }
  function noContactMenu() {
    const p = D();
    if (!p.active) return;
    const list = p.conditions.noContact;
    if (!screenOpen("NO-CONTACT ORDERS", back)) return;
    sList.innerHTML = list.map((x) => `<div class="row sm" style="cursor:default"><img src="emoji/1f6ab.png" alt=""><div class="t"><b>${esc(x.name)}</b><span>${x.kind === "victim" ? "Victim in your case" : "Former criminal associate"} · do not contact</span></div></div>`).join("") +
      `<div class="sec">Stay away from these people. Contacting them breaks your parole.</div>` +
      `<div class="row" data-rp="back"><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiI+PHBhdGggZD0iTTExIDJMNSA4bDYgNiIgc3Ryb2tlPSIjODg4IiBzdHJva2Utd2lkdGg9IjIuNiIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PC9zdmc+" alt=""><div class="t"><b>Back</b><span>Parole menu</span></div></div>`;
    bind({ back });
  }

  // ---------------------------------------------------------------- employment & treatment
  function employmentMenu() {
    const p = D();
    if (!p.active) return;
    if (!p.conditions.employment) return notice("Employment", "Employment is not a condition of your parole.", null, !0);
    if (hasJob()) return notice("Employment", `You are already employed as ${jobName()}.`, null, !0);
    if (p.jobTryAge === state.age) return notice("Employment", "You already looked for work this year. Try again next year, or open the job listings.", null, !0);
    jCard({
      tag: "Parole", iconSrc: E("1f4bc"), title: "Employment Requirement",
      lead: "Your parole requires you to find and keep a job. What do you do?",
      choices: [
        ["Apply at local businesses", () => {
          p.jobTryAge = state.age;
          const odds = clamp(0.3 + (state.stats.Smarts || 50) / 300 + p.progress.good / 100 + p.officer.mood / 400 - 0.04, 0.12, 0.92);
          if (chance(odds)) {
            giveJob("Warehouse Associate", "Liberty Logistics", price(ri(24000, 34000)), "emoji/1f4e6.png");
            hist("Found a job through local applications.");
            notice("Hired", "A local business took a chance on you. You start as a Warehouse Associate at Liberty Logistics.", null, !0);
          } else {
            render(); save();
            notice("No call back", "Nobody called you back this time. Keep trying, or take a sure thing next year.", null, !0);
          }
        }],
        ["Take a warehouse job today", () => {
          p.jobTryAge = state.age;
          giveJob("Warehouse Associate", "Liberty Logistics", price(ri(22000, 30000)), "emoji/1f4e6.png");
          hist("Took a warehouse job.");
          notice("Hired", "You start right away as a Warehouse Associate at Liberty Logistics.", null, !0);
        }],
        ["Open the job listings", () => { try { typeof openOccupation === "function" ? openOccupation() : screen.classList.remove("open"); } catch (e) { screen.classList.remove("open"); } }],
        ["Later", () => {}],
      ],
    });
  }
  function giveJob(t, c, pay, icon) {
    const j = { t, c, pay, emp: c, icon, ladder: [{ t, c, pay, emp: c, icon }], rank: 0, perf: 50, yrs: 0, worked: false, asked: true, startMonths: 1, group: null, coworkers: [], kind: "fulltime" };
    state.job = j;
    hist(`Started work as ${t} at ${c}.`);
    sayIt(`I got a job as a ${t} at ${c}.`);
    render(); save();
  }
  function treatmentSession() {
    const p = D();
    if (!p.active) return;
    const c = p.conditions;
    if (!c.treatment) return notice("Treatment", "No treatment program is required for you.", null, !0);
    if (c.treatmentDone >= c.treatmentRequired) return notice("Treatment", "You already completed your required treatment sessions.", null, !0);
    const cost = price(60);
    jCard({
      tag: "Parole", iconSrc: E("1f9e0"), title: c.treatment,
      lead: `You attend a session of your required program: ${esc(c.treatment)}.<br><br>Cost: ${money(cost)}`,
      choices: [
        ["Attend and pay", () => {
          if (state.money < cost) return notice("Not enough money", `That costs ${money(cost)}.`, null, !0);
          state.money -= cost;
          c.treatmentDone++; p.cycle.treatmentDone = (p.cycle.treatmentDone || 0) + 1; p.progress.good += 2;
          hist(`Attended ${c.treatment}.`);
          sayIt(`I attended a session of ${c.treatment}.`);
          render(); save();
          notice("Session complete", `You attended ${esc(c.treatment)} (${c.treatmentDone}/${c.treatmentRequired}).`, null, !0);
        }],
        ["Skip it", () => { hist(`Skipped ${c.treatment}.`); render(); save(); notice("Skipped", "You skipped a required treatment session.", null, !0); }],
      ],
    });
  }

  // ---------------------------------------------------------------- Life After Prison
  function reentryMenu() {
    const p = D();
    if (!screenOpen("LIFE AFTER PRISON", back)) return;
    sList.innerHTML =
      `<div class="row sm" data-rp="noop"><img src="${ICON}" alt=""><div class="t"><b>Rebuilding your life</b><span>Supervision ends at age ${p.ageEnded}. Keep your record clean and build a future.</span></div></div>` +
      row("family", "emoji/1f46a.png", "Reconnect with Family", "Repair relationships after prison") +
      row("support", "emoji/1f91d.png", "Support Group", "Talk with others rebuilding their lives") +
      row("training", "emoji/1f393.png", "Job Training", "Learn skills to find better work") +
      row("housing", "emoji/1f3e0.png", "Housing & Stability", "Check your living situation and stability") +
      row("back", "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiI+PHBhdGggZD0iTTExIDJMNSA4bDYgNiIgc3Ryb2tlPSIjODg4IiBzdHJva2Utd2lkdGg9IjIuNiIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PC9zdmc+", "Back", "Parole menu");
    bind({ family: () => reconnectFamily(), support: () => supportGroup(), training: () => jobTraining(), housing: () => housingCheck(), back });
  }
  function candidates() {
    const out = [];
    const add = (p, label) => { if (p && !p.dead && typeof p.rel === "number") out.push({ p, label }); };
    (state.parents || []).forEach((p) => add(p, "Parent"));
    (state.family || []).forEach((p) => add(p, p.kind === "child" ? "Child" : relTitle ? "Family" : "Family"));
    add(state.spouse, "Spouse");
    (state.lovers || []).forEach((p) => add(p, "Partner"));
    (state.friends || []).forEach((p) => add(p, "Friend"));
    return out;
  }
  function reconnectFamily() {
    const p = D();
    const list = candidates().sort((a, b) => (a.p.rel || 0) - (b.p.rel || 0));
    if (!list.length) return notice("Family", "You have nobody left to reconnect with.", null, !0);
    const target = list[0];
    const person = target.p;
    const name = `${person.first || person.name || "Someone"}${person.last ? " " + person.last : ""}`;
    const cut = person.rpCut && person.rpCut.until == null || (person.rpCut && person.rpCut.age != null);
    if (cut) {
      return notice("No contact", `${name} has cut contact with you. They are not ready to hear from you.`, null, !0);
    }
    jCard({
      tag: "Life After Prison", iconSrc: E("1f46a"), title: "Reconnect with Family",
      lead: `You reach out to your ${target.label.toLowerCase()}, ${esc(name)}.<br><br>Relationship: ${Math.round(person.rel)}/100`,
      choices: [
        ["Apologize and really listen", () => {
          const odds = clamp(0.25 + person.rel / 150 + p.progress.good / 150, 0.1, 0.95);
          if (chance(odds)) {
            person.rel = clamp(person.rel + ri(8, 18)); p.progress.good += 2;
            try { state.stats.Happiness = clamp((state.stats.Happiness || 50) + ri(3, 7)); } catch (e) {}
            hist(`Reconnected with ${name}.`);
            sayIt(`I apologized to ${name}, and we started to reconnect.`);
            render(); save();
            notice("Reconnecting", `${esc(name)} listened. Your relationship improved.`, null, !0);
          } else {
            person.rel = clamp(person.rel + ri(0, 3));
            hist(`Tried to reconnect with ${name}.`);
            render(); save();
            notice("Not ready", `${esc(name)} is not ready to forgive you yet.`, null, !0);
          }
        }],
        ["Check in and ask how they are", () => {
          person.rel = clamp(person.rel + ri(2, 6)); p.progress.good += 1;
          hist(`Checked in with ${name}.`);
          sayIt(`I checked in with ${name}.`);
          render(); save();
          notice("Still connected", `${esc(name)} appreciated the call.`, null, !0);
        }],
        ["Back", reentryMenu],
      ],
    });
  }
  function supportGroup() {
    const p = D();
    if (p.progress.lastSupport === state.age) return notice("Support group", "You already went to your support group this year.", null, !0);
    p.progress.lastSupport = state.age; p.progress.good += 2;
    try { state.stats.Happiness = clamp((state.stats.Happiness || 50) + ri(2, 6)); state.stats.Smarts = clamp((state.stats.Smarts || 50) + 1); } catch (e) {}
    hist("Attended a support group.");
    sayIt("I went to a support group for people rebuilding their lives after prison.");
    render(); save();
    notice("Support group", "You shared your story with people who understand. You feel a little steadier.", null, !0);
  }
  function jobTraining() {
    const p = D();
    if (p.progress.lastTraining === state.age) return notice("Job training", "You already did job training this year.", null, !0);
    const cost = price(150);
    if (state.money >= cost) state.money -= cost;
    p.progress.lastTraining = state.age; p.progress.good += 2;
    try { state.stats.Smarts = clamp((state.stats.Smarts || 50) + ri(1, 3)); } catch (e) {}
    hist("Completed job training.");
    sayIt("I took a job training class.");
    render(); save();
    notice("Job training", "You picked up practical skills for work and earned a certificate.", null, !0);
  }
  function housingCheck() {
    const p = D();
    let status = "Stable";
    if (state.prison) status = "Incarcerated";
    else if (state.homeless || state.evicted) status = "Unstable — you need housing";
    else if (state.props && state.props.some((x) => /home|house|apartment/i.test(x.name || ""))) status = "You own or rent a home";
    else status = "Living with family or renting a room";
    if (status.startsWith("Unstable")) { p.progress.good = Math.max(0, p.progress.good - 1); hist("Housing was unstable."); }
    render(); save();
    notice("Housing & Stability", `Your living situation: ${esc(status)}. Stable housing helps your parole case.`, null, !0);
  }

  // ---------------------------------------------------------------- violations, revocation, early termination, extensions
  function tighten() {
    const p = D();
    if (p.conditions.reportFreq !== "weekly") {
      p.conditions.reportFreq = p.conditions.reportFreq === "monthly" ? "biweekly" : "weekly";
      const due = freqDue[p.conditions.reportFreq];
      p.cycle.due = due;
    }
    p.conditions.curfew = true;
    if (p.conditions.employment === false && state.age >= 18 && state.age < 70) p.conditions.employment = true;
  }
  function revoke(reason) {
    const p = D();
    if (!p.active) return;
    p.active = false; p.status = "revoked"; p.ageEnded = state.age;
    state.paroleTerm = null;
    hist(`Parole revoked: ${reason}`);
    sayIt("My parole was revoked. I am going back to prison.");
    render(); save();
    notice("Parole revoked", `Your parole was revoked: ${esc(reason)}.<br><br>You are going back to prison.`, null, !0);
    const years = ri(1, 3);
    const prison = { crime: "parole violation", years, served: 0, name: `${pick(PRISONS)} Medium Security Prison`, sec: "Medium", juv: false, behavior: ri(25, 45), respect: ri(4, 20), gang: null, job: null, repeat: 0 };
    try { if (typeof goToPrison === "function") goToPrison(prison); } catch (e) { console.warn("[parole] goToPrison", e); }
  }
  function revocationCard(reason) {
    const p = D();
    if (!p.active) return;
    jCard({
      tag: "Parole", brick: !0, iconSrc: ICON, title: "Revocation Hearing",
      lead: `Your parole officer is asking the board to revoke your parole.<br><br>Violation: <b>${esc(reason)}</b><br><br>What do you do?`,
      choices: [
        ["Accept the revocation", () => revoke(reason)],
        ["Argue your case before the board", () => {
          const odds = clamp(0.15 + p.progress.good / 80 + p.officer.mood / 300 - p.progress.violations.length * 0.08, 0.04, 0.75);
          if (chance(odds)) {
            p.ageEnded += 2; p.conditions.reportFreq = "weekly"; p.cycle.due = freqDue.weekly; tighten();
            hist(`Kept parole after hearing; extended 2 years (${reason}).`);
            if (state.paroleTerm) state.paroleTerm.until = p.ageEnded;
            render(); save();
            notice("Second chance", `The board let you stay on parole, but extended it by 2 years and tightened your conditions.`, null, !0);
          } else {
            revoke(reason);
          }
        }],
      ],
    });
  }
  function violate(reason, severity = 1, opts = {}) {
    const p = D();
    if (!p.active || state.dead) return null;
    severity = clamp(Number(severity) || 1, 1, 3);
    p.progress.violations.push({ age: state.age, reason, severity });
    p.progress.warnings++;
    p.officer.mood = clamp(p.officer.mood - severity * 7, 0, 100);
    hist(`Violation: ${reason} (${severity === 1 ? "minor" : severity === 2 ? "serious" : "severe"}).`);
    render(); save();
    const total = p.progress.violations.length;
    const severeCount = p.progress.violations.filter((v) => v.severity >= 2).length;
    const serious = severity >= 3 || severeCount >= 2 || total >= 4 || (severity >= 2 && p.progress.warnings >= 2);
    if (serious) {
      queuePopup(() => revocationCard(reason));
      return "revocation";
    }
    if (severity === 1 && p.progress.warnings <= 1) {
      queuePopup(() => notice("Parole warning", `Officer ${esc(p.officer.name)} gave you a formal warning: ${esc(reason)}. Next time there will be consequences.`, null, !0));
      return "warning";
    }
    // repeated or serious violation: extend supervision and tighten conditions
    const add = severity >= 2 ? 2 : 1;
    p.ageEnded += add;
    if (state.paroleTerm) state.paroleTerm.until = p.ageEnded;
    tighten();
    if (p.cycle) p.cycle.violations = (p.cycle.violations || 0) + 1;
    hist(`Parole extended by ${add} year(s) after violation.`);
    queuePopup(() => notice("Parole extended", `For "${esc(reason)}", your parole was extended by ${add} year(s) to age ${p.ageEnded}, and your conditions were tightened.`, null, !0));
    return "extended";
  }
  function earlyEligible() {
    const p = D();
    if (!p.active || state.prison) return false;
    const term = Math.max(1, p.ageEnded - p.ageStarted);
    const served = state.age - p.ageStarted;
    const recent = p.progress.violations.filter((v) => v.age >= state.age - 2);
    return served >= Math.max(1, Math.ceil(term / 3)) && p.progress.good >= 8 && recent.length === 0 && p.earlyDeniedAge !== state.age;
  }
  function requestEarly() {
    const p = D();
    if (!p.active || state.prison) return notice("Parole", "You are not on active parole.", null, !0);
    if (!earlyEligible()) {
      return notice("Early termination", "The board is not ready to consider early termination yet. Keep a clean record, complete check-ins and stay employed.", null, !0);
    }
    jCard({
      tag: "Parole", iconSrc: E("23f3"), title: "Request Early Termination",
      lead: `You have served ${state.age - p.ageStarted} year(s) of a ${p.ageEnded - p.ageStarted} year parole term.<br><br>Good conduct: ${p.progress.good} · Violations: ${p.progress.violations.length}<br><br>Ask the board to end your parole early?`,
      choices: [
        ["Present your case", () => {
          p.progress.earlyTries++;
          const odds = clamp(0.08 + p.progress.good / 60 + (p.officer.mood - 40) / 250 + (hasJob() ? 0.12 : 0) - p.progress.warnings * 0.04, 0.03, 0.88);
          if (chance(odds)) {
            complete(true);
          } else {
            p.earlyDeniedAge = state.age;
            hist("Requested early termination and was denied.");
            render(); save();
            notice("Denied", "The board decided you need more time under supervision. You can ask again next year.", null, !0);
          }
        }],
        ["Not yet", open],
      ],
    });
  }
  function complete(early) {
    const p = D();
    if (!p.active) return;
    p.active = false; p.status = early ? "early" : "completed"; p.ageEnded = state.age; p.ageEndedEarly = !!early;
    state.paroleTerm = null;
    hist(early ? "Parole terminated early for good conduct." : "Parole completed successfully.");
    sayIt(early ? "My parole ended early for good behavior." : "I finished my parole.");
    render(); save();
    notice(early ? "Parole ended early" : "Parole complete", early ? "The board terminated your parole early for good conduct. You are free of conditions." : "You completed your parole. You are free of conditions.", null, !0);
  }

  // ---------------------------------------------------------------- yearly cycle + events
  function finishCycle() {
    const p = D();
    if (!p.active) return false;
    if (!p.cycle) return false;
    const c = p.conditions, cy = p.cycle;
    let violated = false;
    const missed = Math.max(0, cy.due - cy.done - cy.skipped);
    if (missed > 0) {
      violated = true;
      violate(`Missed ${missed} scheduled check-in${missed > 1 ? "s" : ""}`, missed >= 2 ? 2 : 1);
      if (!p.active) return true;
    }
    if (c.employment && !hasJob()) {
      violated = true;
      violate("Failed to maintain employment", 1);
      if (!p.active) return true;
    }
    if (c.treatment && c.treatmentDone < c.treatmentRequired && !(cy.treatmentDone > 0)) {
      violated = true;
      violate(`Missed ${c.treatment}`, 1);
      if (!p.active) return true;
    }
    if (hasJob()) p.progress.jobYears++;
    if (cy.violations === p.progress.violations.length) {
      p.progress.good += 2 + (hasJob() ? 2 : 0);
      p.officer.mood = clamp(p.officer.mood + 2, 0, 100);
    }
    return violated;
  }
  function startCycle() {
    const p = D();
    p.cycle = { age: state.age, due: freqDue[p.conditions.reportFreq] || 1, done: 0, skipped: 0, treatmentDone: 0, violations: p.progress.violations.length };
    if (p.conditions.treatment && p.conditions.treatmentDone < p.conditions.treatmentRequired) {
      // treatment continues across years
    }
  }
  function travelOpportunity() {
    const p = D();
    if (!p.active || state.prison) return;
    const hasPermit = p.permit && p.permit.until > state.age;
    jCard({
      tag: "Parole", iconSrc: E("2708-fe0f"), title: "Out-of-State Opportunity",
      lead: hasPermit
        ? "A relative is getting married out of state. You have a valid travel permit."
        : "A relative is getting married out of state. You do not have a travel permit.",
      choices: [
        ["Go (permit is valid)", () => {
          if (!hasPermit) return notice("No permit", "You do not have a travel permit. Request one first, or risk going without it.", null, !0);
          try { state.stats.Happiness = clamp((state.stats.Happiness || 50) + ri(3, 7)); } catch (e) {}
          p.progress.good += 1; hist("Traveled out of state with a permit.");
          render(); save();
          notice("Family wedding", "You traveled with permission and had a good time. You returned on time.", null, !0);
        }],
        ["Go without permission", () => goWithoutPermission()],
        ["Stay home", () => { p.progress.good += 1; hist("Skipped an out-of-state trip."); render(); save(); notice("Stayed home", "You stayed home and followed the rules.", null, !0); }],
      ],
    });
  }
  function noContactTemptation() {
    const p = D();
    if (!p.active) return;
    const nc = pick(p.conditions.noContact);
    if (!nc) return;
    jCard({
      tag: "Parole", iconSrc: E("1f6ab"), title: "No-Contact Order",
      lead: nc.kind === "victim"
        ? `You feel the urge to reach out to ${esc(nc.name)}. Your no-contact order forbids it.`
        : `${esc(nc.name)}, a former associate, has been trying to reach you. Your no-contact order forbids contact.`,
      choices: [
        ["Stay away and keep your parole clean", () => {
          p.progress.good += 1; hist(`Resisted contact with ${nc.name}.`); render(); save();
          notice("Good choice", "You stayed away. Your parole record stays clean.", null, !0);
        }],
        ["Contact them anyway", () => {
          hist(`Violated no-contact order (${nc.name}).`); sayIt(`I contacted ${nc.name}, breaking my no-contact order.`); render(); save();
          violate(`Contacted ${nc.name} in violation of a no-contact order`, 2, { fromNoContact: true });
        }],
      ],
    });
  }
  function associateDeal() {
    const p = D();
    if (!p.active) return;
    const nc = p.conditions.noContact.find((x) => x.kind === "associate");
    if (!nc) return;
    jCard({
      tag: "Parole", iconSrc: E("1f6ab"), title: "Old Associates",
      lead: `${esc(nc.name)} wants to meet up. "Just like old times," they say. Your no-contact order forbids it.`,
      choices: [
        ["Say no and stay away", () => { p.progress.good += 1; hist("Refused to meet an old associate."); render(); save(); notice("Stayed clean", "You told them no. Your parole officer would be proud.", null, !0); }],
        ["Meet them anyway", () => { hist("Met a former associate, violating a no-contact order."); sayIt("I met up with an old associate, breaking my no-contact order."); render(); save(); violate("Met a former criminal associate in violation of a no-contact order", 3, { fromNoContact: true }); }],
        ["Report the contact to your officer", () => { p.progress.good += 3; p.officer.mood = clamp(p.officer.mood + 4, 0, 100); hist("Reported a former associate's contact."); render(); save(); notice("Reported", "Your officer thanked you for the information and noted your cooperation.", null, !0); }],
      ],
    });
  }
  function employmentReminder() {
    const p = D();
    if (!p.active || hasJob()) return;
    jCard({
      tag: "Parole", iconSrc: E("1f4bc"), title: "Employment Check",
      lead: "Your parole officer asks about your job search. You still do not have a job.",
      choices: [
        ["I have been applying everywhere", () => { p.progress.good += 1; p.officer.mood = clamp(p.officer.mood + 1, 0, 100); hist("Told the officer about job applications."); render(); save(); notice("Noted", "Your officer made a note, but you still need a job.", null, !0); }],
        ["I will find work this year", () => { lookupIgnore(); }],
        ["Ask for job leads", () => { lookupIgnore(); }],
      ],
    });
  }
  function lookupIgnore() { render(); save(); notice("Job search", "Use the Parole menu > Employment Requirement to find work before the year ends.", null, !0); }

  function syncTerm() {
    const p = D();
    if (p.active && state.paroleTerm) { state.paroleTerm.until = p.ageEnded; state.paroleTerm.crime = p.crime; }
  }
  function yearTick() {
    if (typeof state === "undefined" || state.dead || state.age == null) return;
    if (state.prison) { if (state.parole && state.parole.active) onPrison(state.prison); return; }
    let p = state.parole;
    if (!p || !p.active) {
      if (state.paroleTerm) adoptLegacy();
      p = state.parole;
      if (!p || !p.active) return;
    }
    syncTerm();
    if (state.age >= p.ageEnded) {
      if (p.cycle && p.cycle.age < state.age) finishCycle();
      if (p.active) complete(false);
      return;
    }
    let dirty = false;
    if (!p.cycle || p.cycle.age !== state.age) {
      if (p.cycle && p.cycle.age != null && p.cycle.age < state.age) dirty = finishCycle();
      if (!p.active) return;
      startCycle();
    }
    syncTerm();
    if (!p.active || state.prison) return;
    if (p.lastEventAge === state.age) return;
    const c = p.conditions;
    // one event per year, chosen by the current conditions
    if (p.cycle.done < p.cycle.due && chance(dirty ? 0.25 : 0.55)) {
      p.lastEventAge = state.age; queuePopup(() => { if (active() && state.age === p.lastEventAge) checkIn(); });
    } else if (c.drugTest && p.testedAge !== state.age && chance(dirty ? 0.2 : 0.4)) {
      p.lastEventAge = state.age; queuePopup(() => { if (active() && state.age === p.lastEventAge && p.testedAge !== state.age) drugTest(true); });
    } else if (c.curfew && chance(dirty ? 0.18 : 0.32)) {
      p.lastEventAge = state.age; queuePopup(() => { if (active() && state.age === p.lastEventAge) curfewCheck(); });
    } else if (c.travel && chance(0.12)) {
      p.lastEventAge = state.age; queuePopup(() => { if (active() && state.age === p.lastEventAge) travelOpportunity(); });
    } else if (c.noContact.length && chance(0.16)) {
      p.lastEventAge = state.age; queuePopup(() => { if (active() && state.age === p.lastEventAge) (chance(0.6) ? noContactTemptation() : associateDeal()); });
    } else if (c.employment && !hasJob() && chance(dirty ? 0.2 : 0.45)) {
      p.lastEventAge = state.age; queuePopup(() => { if (active() && state.age === p.lastEventAge && !hasJob()) employmentReminder(); });
    }
  }
  function onPrison(e) {
    const p = state.parole;
    if (!p || !p.active) return;
    p.active = false; p.status = "revoked"; p.ageEnded = state.age;
    state.paroleTerm = null;
    hist("Parole revoked after a new arrest or imprisonment.");
    render(); save();
  }

  // ---------------------------------------------------------------- menu entry + boot
  function occRow() {
    try {
      if (typeof sTitle === "undefined" || typeof sList === "undefined" || sTitle.textContent !== "OCCUPATION") return;
      const old = sList.querySelector('[data-go="parole"]');
      const p = state.parole;
      if (!p || !p.active || state.prison) { old && old.remove(); return; }
      if (old) return;
      const html = `<div class="row" data-go="parole"><img src="${ICON}" alt=""><div class="t"><b>Parole &amp; Reentry</b><span>On parole · Officer ${esc(p.officer.name)} · ${p.cycle && p.cycle.age === state.age ? p.cycle.done : 0}/${freqDue[p.conditions.reportFreq] || 1} check-ins</span></div>${dots()}</div>`;
      const sec = sList.querySelector(".row");
      sec ? sec.insertAdjacentHTML("beforebegin", html) : sList.insertAdjacentHTML("afterbegin", html);
      const el = sList.querySelector('[data-go="parole"]');
      if (el) el.onclick = () => (typeof play === "function" && play("choice"), open());
    } catch (e) { console.warn("[parole] occupation row", e); }
  }
  function install() {
    if (typeof window.openOccupation !== "function" || !document.getElementById("ageBtn")) return setTimeout(install, 80);
    if (!install.occ) {
      install.occ = true;
      const origOcc = window.openOccupation;
      window.openOccupation = function () {
        const r = origOcc.apply(this, arguments);
        try { occRow(); } catch (e) {}
        return r;
      };
    }
    if (!install.tick) {
      install.tick = true;
      document.getElementById("ageBtn").addEventListener("click", () => {
        setTimeout(() => { try { yearTick(); } catch (e) { console.warn("[parole] tick", e); } }, 1100);
      });
    }
    // block contact with no-contact associates through friend/lover screens
    const wrapPerson = (name) => {
      if (install[name] || typeof window[name] !== "function") return;
      const orig = window[name];
      window[name] = function (idx) {
        try {
          const arr = name === "openFriend" ? state.friends : state.lovers;
          const person = arr && arr[idx];
          const p = state.parole;
          if (person && p && p.active && p.conditions.noContact.some((x) => x.personId && x.personId === person.rpId)) {
            const nc = p.conditions.noContact.find((x) => x.personId === person.rpId);
            jCard({
              tag: "Parole", iconSrc: E("1f6ab"), title: "No-Contact Order",
              lead: `${esc(nc.name)} is covered by your no-contact order. Contacting them would violate your parole.`,
              choices: [
                ["Stay away", () => {}],
                ["Contact them anyway", () => { hist(`Contacted ${nc.name}, breaking a no-contact order.`); render(); save(); violate(`Contacted ${nc.name} in violation of a no-contact order`, 2, { fromNoContact: true }); }],
              ],
            });
            return;
          }
        } catch (e) {}
        return orig.apply(this, arguments);
      };
      install[name] = true;
    };
    wrapPerson("openFriend"); wrapPerson("openLover");
  }

  window.FL_PAROLE = {
    D, fresh, active, pct, classify, board, onRelease, onPrison, open, checkIn, drugTest, curfewCheck,
    travelRequest, goWithoutPermission, employmentMenu, treatmentSession, reentryMenu, reentry: reentryMenu,
    noContactMenu, violate, revoke, complete, requestEarly, earlyEligible, yearTick, hasJob, conditions: () => D().conditions,
    progress: () => D().progress, history: () => D().history, adoptLegacy, screenOpen, _complete: complete,
  };
  install();
  console.log("[parole] loaded");
})();
