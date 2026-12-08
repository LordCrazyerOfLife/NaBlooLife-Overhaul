/*
 * Dexter - Serial Killer expansion pack for NaBlooLife
 * ----------------------------------------------------
 * Adds "The Code" (Dexter-style) mechanics on top of the base Serial Killer career.
 * Only active when state.serial && state.serial.on.
 *
 * Features:
 * - The Code: discipline/rules; breaking rules raises risk, following lowers it.
 * - Hunt Serial Killers: investigate suspects, confirm guilt, capture. Wrong accusation breaks the Code.
 * - Cover job: Blood Spatter Analyst / police work with evidence manipulation actions.
 * - Boat: buy, name, use to dump evidence at sea.
 * - Kill Room: upgrade in an owned property; reduces evidence/risk; discovery has consequences.
 * - Trial hooks: sympathetic cop can let you go; judge/jury can acquit based on discipline/record/evidence.
 *
 * Extensibility:
 *   window.FL_DEXTER.register("suspect", { id, name, gender, age, job, mo, evidence, danger });
 *   window.FL_DEXTER.register("rule", { id, label, desc, weight });
 *   window.FL_DEXTER.register("job", { id, title, reqSmarts, reqAge, pay, desc });
 *   window.FL_DEXTER.register("boat", { id, name, price, risk, evidenceCut });
 *   window.FL_DEXTER.register("room", { id, name, price, evidenceCut, riskCut });
 *   window.FL_DEXTER.register("event", { id, when, run }); // when: "yearly"|"hunt"|"trial"
 *
 * State: state.serial.dexter (JSON-pure, per life).
 * No graphic gore, no minors, serious tone.
 */
(() => {
  "use strict";
  if (window.FL_DEXTER) return;

  const MOD = "Dexter";
  const TAG = "The Code";
  const ICON = "serial/skull"; // reuse base icon path style; resolved by game
  const BOAT_ICON = "emoji/26f5"; // sailboat emoji asset path fallback
  const LAB_ICON = "emoji/1f52c"; // drop of blood
  const ROOM_ICON = "emoji/1f6aa"; // door
  const COP_ICON = "emoji/1f46e";
  const JUDGE_ICON = "prison/gavel.png";

  // ---------- helpers ----------
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = () => Math.random();
  const chance = (p) => rnd() < p;
  const rint = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const money = (n) => (typeof usd === "function" ? usd(n) : "$" + Math.round(n).toLocaleString("en-US"));
  const price = (n) => (!n ? 0 : typeof localPrice === "function" ? localPrice(n) : n);
  const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const say2 = (t) => { try { typeof say === "function" && say(t); } catch {} };
  const play2 = (s) => { try { typeof play === "function" && play(s); } catch {} };
  const render = () => { try { typeof renderStats === "function" && renderStats(); } catch {} };
  const hasSerial = () => !!(typeof state !== "undefined" && state && state.serial && state.serial.on && !state.dead);
  const serial = () => (state && state.serial ? state.serial : null);
  const isPrison = () => !!(state && state.prison);

  function dx() {
    const s = serial();
    if (!s) return null;
    if (!s.dexter || typeof s.dexter !== "object") {
      s.dexter = {
        code: { discipline: 70, broken: 0, followed: 0 },
        urge: 35,
        suspects: [],
        hunted: 0,
        innocentAccused: 0,
        job: null, // { id, title, years, heat }
        boat: null, // { id, name, condition }
        room: null, // { level, propAddr, discovered }
        evidenceManip: 0,
        caughtLetGo: 0,
        acquittals: 0,
        lastHuntAge: -99
      };
    }
    const d = s.dexter;
    d.code = d.code || { discipline: 70, broken: 0, followed: 0 };
    d.code.discipline = clamp(+d.code.discipline || 0, 0, 100);
    d.code.broken = Math.max(0, +d.code.broken || 0);
    d.code.followed = Math.max(0, +d.code.followed || 0);
    d.urge = clamp(+d.urge || 0, 0, 100);
    d.suspects = Array.isArray(d.suspects) ? d.suspects : [];
    d.hunted = Math.max(0, +d.hunted || 0);
    d.innocentAccused = Math.max(0, +d.innocentAccused || 0);
    d.evidenceManip = Math.max(0, +d.evidenceManip || 0);
    d.caughtLetGo = Math.max(0, +d.caughtLetGo || 0);
    d.acquittals = Math.max(0, +d.acquittals || 0);
    d.lastHuntAge = typeof d.lastHuntAge === "number" ? d.lastHuntAge : -99;
    return d;
  }

  function addNotice(n) {
    const s = serial();
    if (!s) return;
    s.notice = clamp((+s.notice || 0) + n, 0, 100);
  }
  function addFame(n) {
    const s = serial();
    if (!s) return;
    s.fame = clamp((+s.fame || 0) + n, 0, 100);
  }
  function addEvidence(n) {
    const s = serial();
    if (!s) return;
    s.evidence = clamp((+s.evidence || 0) + n, 0, 100);
  }
  function getEvidence() {
    const s = serial();
    return s ? clamp(+s.evidence || 0, 0, 100) : 0;
  }
  function addHeat(n) {
    addNotice(n);
  }

  function disciplineDelta(n, reason) {
    const d = dx(); if (!d) return;
    const before = d.code.discipline;
    d.code.discipline = clamp(before + n, 0, 100);
    if (n > 0) d.code.followed++; else if (n < 0) d.code.broken++;
    if (reason) say2(reason);
    render();
  }

  function urgeDelta(n) {
    const d = dx(); if (!d) return;
    d.urge = clamp(d.urge + n, 0, 100);
    render();
  }

  // ---------- data registries ----------
  const RULES = [
    { id: "no_innocent", label: "Never harm an innocent", desc: "Only target people who are proven killers.", weight: 30 },
    { id: "dont_get_caught", label: "Don't get caught", desc: "Preparation and cleanup come first.", weight: 25 },
    { id: "be_prepared", label: "Be prepared", desc: "Investigate, confirm, and control the scene.", weight: 20 },
    { id: "no_evidence", label: "Leave no evidence", desc: "Minimize traces, witnesses, and forensic links.", weight: 25 }
  ];

  const JOBS = [
    { id: "blood_analyst", title: "Blood Spatter Analyst", reqSmarts: 70, reqAge: 21, pay: 62000, desc: "Analyze crime scenes and blood patterns for the police department." },
    { id: "forensic_tech", title: "Forensic Technician", reqSmarts: 60, reqAge: 20, pay: 52000, desc: "Handle evidence in the lab and support investigations." },
    { id: "police_officer", title: "Police Officer", reqSmarts: 45, reqAge: 21, pay: 56000, desc: "Work inside the department with access to case files." }
  ];

  const BOATS = [
    { id: "skiff", name: "Used Skiff", price: 12000, risk: 8, evidenceCut: 18, upkeep: 900 },
    { id: "center", name: "Center Console", price: 45000, risk: 6, evidenceCut: 28, upkeep: 2200 },
    { id: "cabin", name: "Cabin Cruiser", price: 120000, risk: 5, evidenceCut: 38, upkeep: 5200 }
  ];

  const ROOM_LEVELS = [
    { level: 1, name: "Basic Kill Room", price: 15000, evidenceCut: 15, riskCut: 10, desc: "Plastic sheeting, basic tools, and a careful setup." },
    { level: 2, name: "Prepared Kill Room", price: 45000, evidenceCut: 28, riskCut: 20, desc: "Sound dampening, drainage planning, and controlled access." },
    { level: 3, name: "Master Kill Room", price: 120000, evidenceCut: 40, riskCut: 32, desc: "A meticulously prepared, concealed room with strict protocols." }
  ];

  const SUSPECT_POOL = [
    { id: "truck_driver", name: "Victor Harlan", gender: "m", age: 44, job: "Long-haul Truck Driver", mo: "targets travelers at rest stops", evidence: 35, danger: 55 },
    { id: "nurse", name: "Marianne Cole", gender: "f", age: 39, job: "Night Nurse", mo: "patients die under suspicious circumstances", evidence: 30, danger: 45 },
    { id: "landlord", name: "Darren Pike", gender: "m", age: 51, job: "Landlord", mo: "tenants disappear after disputes", evidence: 28, danger: 50 },
    { id: "security", name: "Elias Boone", gender: "m", age: 36, job: "Security Guard", mo: "prowls closed industrial sites at night", evidence: 32, danger: 60 },
    { id: "chemist", name: "Nadia Frost", gender: "f", age: 42, job: "Chemist", mo: "poisonings with untraceable compounds", evidence: 26, danger: 65 },
    { id: "fisher", name: "Colin Marsh", gender: "m", age: 47, job: "Fisherman", mo: "victims last seen near the docks", evidence: 34, danger: 52 },
    { id: "clerk", name: "Renee Kade", gender: "f", age: 33, job: "Records Clerk", mo: "uses access to target isolated people", evidence: 24, danger: 40 },
    { id: "mechanic", name: "Troy Beck", gender: "m", age: 38, job: "Mechanic", mo: "disposes of evidence in scrapyards", evidence: 29, danger: 58 }
  ];

  const EVENTS = []; // {id, when, run(ctx)}

  function register(kind, obj) {
    if (!obj || typeof obj !== "object") return false;
    const k = String(kind || "").toLowerCase();
    const map = { rule: RULES, rules: RULES, suspect: SUSPECT_POOL, suspects: SUSPECT_POOL, job: JOBS, jobs: JOBS, boat: BOATS, boats: BOATS, room: ROOM_LEVELS, rooms: ROOM_LEVELS, event: EVENTS, events: EVENTS };
    const arr = map[k];
    if (!arr) return false;
    arr.push(obj);
    return true;
  }

  // ---------- suspect system ----------
  function newSuspect(fromPool) {
    const base = fromPool || pick(SUSPECT_POOL);
    const guilty = chance(0.72);
    return {
      uid: "dxs_" + Math.random().toString(36).slice(2, 10),
      id: base.id,
      name: base.name,
      gender: base.gender || "m",
      age: clamp((+base.age || rint(25, 60)) + rint(-3, 4), 20, 75),
      job: base.job || "Unknown",
      mo: base.mo || "suspicious pattern of disappearances",
      danger: clamp(+base.danger || rint(30, 70), 10, 100),
      guilty: guilty,
      // evidence starts low; investigation reveals more
      evidence: clamp(+base.evidence || rint(15, 40), 0, 100),
      knownEvidence: 0,
      confirmed: false,
      caught: false,
      dead: false,
      stage: "new", // new|watched|confirmed
      notes: []
    };
  }

  function ensureSuspects() {
    const d = dx(); if (!d) return [];
    // keep a small pool of active suspects
    while (d.suspects.filter(s => !s.caught && !s.dead).length < 3) d.suspects.push(newSuspect());
    return d.suspects;
  }

  function suspectLabel(s) {
    return `${s.name}, ${s.age}, ${s.job}`;
  }

  // ---------- UI helpers ----------
  // icons were written without an extension ("serial/magnifier"), which gave broken images
  const imgSrc = (p) => (p && !/\.[a-z0-9]{2,4}$/i.test(p) ? p + ".png" : p);
  function card(opts) {
    const o = Object.assign({ tag: TAG, iconSrc: ICON, surprise: false, close: true }, opts || {});
    o.iconSrc = imgSrc(o.iconSrc);
    try { if (typeof jCard === "function") return jCard(o); } catch {}
    // fallback minimal
    const lead = o.lead || "";
    const choices = (o.choices || [["OK", () => {}]]);
    try {
      if (typeof notice === "function") notice(o.title || TAG, lead, choices[0][1] || null, true);
    } catch {}
  }

  function openScreen(title, back, html) {
    try {
      if (typeof sTitle !== "undefined") sTitle.textContent = title;
      if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
      if (typeof sBack !== "undefined") {
        sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
        sBack.onclick = back;
      }
      if (typeof sList !== "undefined") {
        sList.innerHTML = html;
        sList.scrollTop = 0;
      }
      if (typeof screen !== "undefined" && screen.classList) screen.classList.add("open");
      return true;
    } catch { return false; }
  }

  function row(data, icon, title, sub, right) {
    const chev = typeof CHEV !== "undefined" ? CHEV : "";
    const img = icon ? `<img src="${esc(imgSrc(icon))}" alt="" style="object-fit:contain">` : "";
    return `<div class="row" ${data}>${img}<div class="t"><b>${esc(title)}</b><span>${sub || ""}</span></div>${right || chev}</div>`;
  }

  // ---------- The Code ----------
  function codeSummary() {
    const d = dx(); if (!d) return "";
    const lines = RULES.map(r => `• ${r.label}`).join("<br>");
    return `<b>Discipline:</b> ${d.code.discipline}/100<br><b>Urge:</b> ${d.urge}/100<br><b>Serial killers hunted:</b> ${d.hunted}<br><br><b>Rules</b><br>${lines}`;
  }

  function breakCode(ruleId, severity = 10, reason) {
    const d = dx(); if (!d) return;
    const rule = RULES.find(r => r.id === ruleId);
    const amt = -Math.max(1, severity);
    disciplineDelta(amt, reason || (rule ? `You broke the Code: ${rule.label}.` : "You broke the Code."));
    addNotice(Math.max(2, Math.round(Math.abs(amt) / 2)));
    addEvidence(Math.max(1, Math.round(Math.abs(amt) / 3)));
  }

  function followCode(ruleId, gain = 6, reason) {
    const d = dx(); if (!d) return;
    const rule = RULES.find(r => r.id === ruleId);
    disciplineDelta(Math.max(1, gain), reason || (rule ? `You followed the Code: ${rule.label}.` : "You followed the Code."));
    addNotice(-Math.max(1, Math.round(gain / 3)));
  }

  function openCodeMenu(back) {
    const d = dx(); if (!d) return;
    const b = back || openDexterMenu;
    const rows = RULES.map(r => `<div class="row dis"><div class="t"><b>${esc(r.label)}</b><span>${esc(r.desc)}</span></div></div>`).join("");
    const html = `<div class="sec">The Code</div>
      <div class="row dis"><div class="t"><b>Discipline</b><span>${d.code.discipline}/100 · Followed ${d.code.followed} · Broken ${d.code.broken}</span></div></div>
      <div class="row dis"><div class="t"><b>Urge</b><span>${d.urge}/100 · Higher urge means more pressure to act.</span></div></div>
      <div class="sec">Rules</div>${rows}
      <div class="mm-foot" style="padding:10px 14px;text-align:left">Breaking rules raises risk and evidence. Following them keeps you controlled.</div>`;
    openScreen("THE CODE", b, html);
  }

  // ---------- Blood Analyst / Cover Job ----------
  function jobDef(id) { return JOBS.find(j => j.id === id); }

  function canTakeJob(j) {
    const smarts = (state.stats && +state.stats.Smarts) || 0;
    return (state.age || 0) >= j.reqAge && smarts >= j.reqSmarts;
  }

  function openJobMenu(back) {
    const d = dx(); if (!d) return;
    const b = back || openDexterMenu;
    let html = `<div class="sec">Cover Career</div>`;
    if (d.job) {
      const jd = jobDef(d.job.id) || { title: d.job.title, desc: "Department work." };
      html += `<div class="row dis"><div class="t"><b>${esc(d.job.title)}</b><span>${esc(jd.desc)}<br>Years: ${d.job.years || 0} · Heat: ${d.job.heat || 0}</span></div></div>`;
      html += row(`data-dx="job:work"`, LAB_ICON, "Work Shift", "Use your access to influence investigations.");
      html += row(`data-dx="job:quit"`, "emoji/1f6ab", "Quit Job", "Leave this cover position.");
    } else {
      html += `<div class="row dis"><div class="t"><b>No cover job</b><span>A legitimate job in law enforcement or forensics can give you access.</span></div></div>`;
      for (const j of JOBS) {
        const ok = canTakeJob(j);
        const reason = ok ? `${money(price(j.pay))}/yr · Smarts ${j.reqSmarts}+` : `Requires Age ${j.reqAge}+ and Smarts ${j.reqSmarts}+`;
        html += `<div class="row${ok ? "" : " dis"}" data-dx="job:apply:${esc(j.id)}"><div class="t"><b>${esc(j.title)}</b><span>${esc(j.desc)}<br>${esc(reason)}</span></div>${ok ? (typeof CHEV !== "undefined" ? CHEV : "") : ""}</div>`;
      }
    }
    openScreen("COVER JOB", b, html);
    if (typeof sList === "undefined") return;
    sList.querySelectorAll("[data-dx]").forEach(el => {
      el.onclick = () => {
        const v = el.dataset.dx || "";
        if (v.startsWith("job:apply:")) {
          const id = v.slice("job:apply:".length);
          const j = jobDef(id);
          if (!j || !canTakeJob(j)) return;
          d.job = { id: j.id, title: j.title, years: 0, heat: 0 };
          followCode("be_prepared", 4, "You took a cover job to stay close to investigations.");
          card({ iconSrc: LAB_ICON, title: "Hired", lead: `You were hired as a ${j.title}.`, choices: [["OK", () => openJobMenu(b)]] });
        } else if (v === "job:quit") {
          d.job = null;
          card({ iconSrc: "emoji/1f6ab", title: "Resigned", lead: "You left your cover job.", choices: [["OK", () => openJobMenu(b)]] });
        } else if (v === "job:work") {
          openWorkActions(b);
        }
      };
    });
  }

  function openWorkActions(back) {
    const d = dx(); if (!d || !d.job) return;
    const b = back || openDexterMenu;
    const html = `<div class="sec">Department Access</div>
      ${row(`data-dx="work:clean"`, "emoji/1f9f9", "Manipulate Your Case Evidence", "Reduce evidence against you. Risk of discovery.")}
      ${row(`data-dx="work:frame"`, "serial/magnifier", "Redirect Another Case", "Shift suspicion to help hunt a real killer. Risky.")}
      ${row(`data-dx="work:files"`, "emoji/1f4cb", "Review Case Files", "Look for serial killer patterns and new suspects.")}
      <div class="mm-foot" style="padding:10px 14px;text-align:left">Manipulating evidence can protect you, but getting caught has serious consequences.</div>`;
    openScreen("WORK SHIFT", () => openJobMenu(b), html);
    sList.querySelectorAll("[data-dx]").forEach(el => {
      el.onclick = () => {
        const v = el.dataset.dx;
        if (v === "work:clean") doManipulateOwn(b);
        else if (v === "work:frame") doManipulateOther(b);
        else if (v === "work:files") doReviewFiles(b);
      };
    });
  }

  function jobDiscoveryRisk(extra = 0) {
    const d = dx(); if (!d) return 1;
    const smarts = (state.stats && +state.stats.Smarts) || 0;
    const base = 0.18 + extra;
    const smartsMod = smarts >= 80 ? -0.06 : smarts >= 65 ? -0.03 : 0.03;
    const heatMod = ((d.job && d.job.heat) || 0) / 400;
    return clamp(base + smartsMod + heatMod - d.code.discipline / 500, 0.03, 0.75);
  }

  function jobCaught(consequence) {
    const d = dx(); if (!d) return;
    d.job.heat = clamp((d.job.heat || 0) + 25, 0, 100);
    addNotice(12);
    addEvidence(10);
    breakCode("dont_get_caught", 12, "Your tampering raised suspicion at work.");
    if (consequence === "fired") {
      d.job = null;
      card({ iconSrc: COP_ICON, title: "Caught Tampering", lead: "An internal review flagged your access. You were fired before charges could stick.", choices: [["OK", () => openDexterMenu()]] });
    } else {
      d.job = null;
      card({ iconSrc: COP_ICON, title: "Exposed", lead: "Your evidence tampering was discovered. Officers moved in immediately.", choices: [["Continue", () => { try { typeof arrest === "function" && arrest("evidence tampering", [2, 6]); } catch {} }]] });
    }
  }

  function doManipulateOwn(back) {
    const d = dx(); if (!d || !d.job) return;
    const risk = jobDiscoveryRisk(0.05);
    if (chance(risk)) {
      if (chance(0.45)) return jobCaught("arrest");
      return jobCaught("fired");
    }
    const cut = rint(8, 16) + (d.job.id === "blood_analyst" ? 6 : d.job.id === "forensic_tech" ? 4 : 2);
    const before = getEvidence();
    addEvidence(-cut);
    addNotice(-rint(2, 6));
    d.evidenceManip++;
    d.job.heat = clamp((d.job.heat || 0) + 4, 0, 100);
    followCode("no_evidence", 4, "You carefully reduced the evidence against you.");
    card({
      iconSrc: LAB_ICON,
      title: "Evidence Manipulated",
      lead: `You used your department access to weaken the case against you.<br><br>Evidence: ${before} -> ${getEvidence()}<br>Discovery risk was ${Math.round(risk * 100)}%.`,
      choices: [["OK", () => openWorkActions(back)]]
    });
  }

  function doManipulateOther(back) {
    const d = dx(); if (!d || !d.job) return;
    ensureSuspects();
    const targets = d.suspects.filter(s => !s.caught && !s.dead);
    if (!targets.length) return card({ iconSrc: LAB_ICON, title: "No Cases", lead: "There are no active suspect cases to redirect.", choices: [["OK", () => openWorkActions(back)]] });
    const s = targets.sort((a,b) => (b.guilty?1:0) - (a.guilty?1:0))[0];
    const risk = jobDiscoveryRisk(0.12);
    if (chance(risk)) {
      if (chance(0.5)) return jobCaught("arrest");
      return jobCaught("fired");
    }
    // redirecting evidence helps you hunt them, but framing innocents is bad
    if (s.guilty) {
      s.knownEvidence = clamp(s.knownEvidence + rint(10, 20), 0, 100);
      s.evidence = clamp(s.evidence + rint(5, 12), 0, 100);
      addNotice(-2);
      followCode("be_prepared", 5, "You redirected evidence toward a real killer.");
      card({ iconSrc: "serial/magnifier", title: "Case Redirected", lead: `You subtly steered the investigation toward ${s.name}. The case against them got stronger.`, choices: [["OK", () => openWorkActions(back)]] });
    } else {
      s.knownEvidence = clamp(s.knownEvidence + rint(8, 15), 0, 100);
      breakCode("no_innocent", 18, "You pushed evidence toward someone who was not proven guilty.");
      card({ iconSrc: "emoji/26a0-fe0f", title: "Dangerous Redirect", lead: `You shifted suspicion toward ${s.name}, but your own Code says you cannot be sure they deserve it.`, choices: [["OK", () => openWorkActions(back)]] });
    }
  }

  function doReviewFiles(back) {
    const d = dx(); if (!d || !d.job) return;
    ensureSuspects();
    const hidden = d.suspects.filter(s => !s.caught && !s.dead && s.knownEvidence < 70);
    if (!hidden.length) {
      card({ iconSrc: "emoji/1f4cb", title: "Case Files", lead: "You reviewed files, but found nothing new.", choices: [["OK", () => openWorkActions(back)]] });
      return;
    }
    const s = pick(hidden);
    s.knownEvidence = clamp(s.knownEvidence + rint(10, 25), 0, 100);
    s.stage = s.knownEvidence >= 40 ? "watched" : s.stage;
    followCode("be_prepared", 2, "You studied case files and found a useful pattern.");
    card({
      iconSrc: "emoji/1f4cb",
      title: "Case File Review",
      lead: `You found a pattern in ${s.name}'s file: ${esc(s.mo)}.<br><br>Known evidence: ${s.knownEvidence}/100`,
      choices: [["OK", () => openWorkActions(back)]]
    });
  }

  // ---------- Boat ----------
  function ownedHomeProps() {
    const props = Array.isArray(state.props) ? state.props : [];
    // keep properties in same country context when possible; no strict filter needed
    return props;
  }

  function openBoatMenu(back) {
    const d = dx(); if (!d) return;
    const b = back || openDexterMenu;
    let html = `<div class="sec">Boat</div>`;
    if (d.boat) {
      html += `<div class="row dis"><div class="t"><b>${esc(d.boat.name)}</b><span>Type: ${esc(d.boat.typeName || "Boat")} · Condition: ${d.boat.condition || 100}%</span></div></div>`;
      html += row(`data-dx="boat:rename"`, BOAT_ICON, "Rename Boat", "Give your boat a name (max 24 chars).");
      html += row(`data-dx="boat:dump"`, "emoji/1f30a", "Dispose of Evidence at Sea", "Lower evidence, but the ocean is not without risk.");
      html += row(`data-dx="boat:maintain"`, "emoji/1f527", "Maintain Boat", "Pay upkeep to keep it reliable.");
      html += row(`data-dx="boat:sell"`, "emoji/1f4b8", "Sell Boat", "Get rid of the boat.");
    } else {
      html += `<div class="row dis"><div class="t"><b>No boat</b><span>A boat can help you dispose of evidence far from shore.</span></div></div>`;
      for (const bt of BOATS) {
        const p = price(bt.price);
        const can = (state.money || 0) >= p;
        html += `<div class="row${can ? "" : " dis"}" data-dx="boat:buy:${esc(bt.id)}"><div class="t"><b>${esc(bt.name)}</b><span>${money(p)} · Evidence cut ${bt.evidenceCut} · Risk ${bt.risk}% · Upkeep ${money(price(bt.upkeep))}/yr</span></div>${can ? (typeof CHEV !== "undefined" ? CHEV : "") : ""}</div>`;
      }
    }
    openScreen("BOAT", b, html);
    if (typeof sList === "undefined") return;
    sList.querySelectorAll("[data-dx]").forEach(el => {
      el.onclick = () => {
        const v = el.dataset.dx || "";
        if (v.startsWith("boat:buy:")) {
          const id = v.slice("boat:buy:".length);
          const bt = BOATS.find(x => x.id === id);
          if (!bt) return;
          const p = price(bt.price);
          if ((state.money || 0) < p) return;
          state.money -= p;
          d.boat = { id: bt.id, typeName: bt.name, name: "Slice of Life", condition: 100 };
          followCode("no_evidence", 3, "You bought a boat for careful disposal.");
          render();
          card({ iconSrc: BOAT_ICON, title: "Boat Purchased", lead: `You bought a ${bt.name}. You can name it whatever you want.`, choices: [["OK", () => openBoatMenu(b)]] });
        } else if (v === "boat:rename") {
          promptBoatName(b);
        } else if (v === "boat:dump") {
          doBoatDump(b);
        } else if (v === "boat:maintain") {
          doBoatMaintain(b);
        } else if (v === "boat:sell") {
          const bt = BOATS.find(x => x.id === d.boat.id);
          const refund = Math.round(price((bt ? bt.price : 10000) * 0.45));
          state.money = (state.money || 0) + refund;
          d.boat = null;
          render();
          card({ iconSrc: BOAT_ICON, title: "Boat Sold", lead: `You sold the boat for ${money(refund)}.`, choices: [["OK", () => openBoatMenu(b)]] });
        }
      };
    });
  }

  function promptBoatName(back) {
    const d = dx(); if (!d || !d.boat) return;
    const current = d.boat.name || "Slice of Life";
    // use jCard prompt-like fallback: simple choices not enough; use browser prompt if available
    let name = current;
    try {
      if (typeof prompt === "function") name = prompt("Name your boat (max 24 chars):", current) || current;
    } catch {}
    name = String(name || current).replace(/[\r\n\t]/g, " ").trim().slice(0, 24);
    if (!name) name = current;
    d.boat.name = name;
    card({ iconSrc: BOAT_ICON, title: "Boat Renamed", lead: `Your boat is now called "${esc(name)}".`, choices: [["OK", () => openBoatMenu(back)]] });
  }

  function doBoatMaintain(back) {
    const d = dx(); if (!d || !d.boat) return;
    const bt = BOATS.find(x => x.id === d.boat.id) || BOATS[0];
    const cost = price(bt.upkeep);
    if ((state.money || 0) < cost) return card({ iconSrc: BOAT_ICON, title: "Not Enough Money", lead: `Boat upkeep costs ${money(cost)}.`, choices: [["OK", () => openBoatMenu(back)]] });
    state.money -= cost;
    d.boat.condition = clamp((d.boat.condition || 100) + rint(15, 30), 0, 100);
    render();
    card({ iconSrc: "emoji/1f527", title: "Boat Maintained", lead: `You paid ${money(cost)} for upkeep. Condition is now ${d.boat.condition}%.`, choices: [["OK", () => openBoatMenu(back)]] });
  }

  function doBoatDump(back) {
    const d = dx(); if (!d || !d.boat) return;
    const bt = BOATS.find(x => x.id === d.boat.id) || BOATS[0];
    const cond = d.boat.condition || 100;
    const risk = clamp(bt.risk + (cond < 40 ? 12 : cond < 70 ? 5 : 0) - Math.floor(d.code.discipline / 20), 2, 50);
    if (chance(risk / 100)) {
      d.boat.condition = clamp(cond - rint(10, 25), 0, 100);
      addNotice(rint(4, 10));
      addEvidence(rint(2, 8));
      breakCode("dont_get_caught", 8, "The disposal at sea drew unwanted attention.");
      const msg = chance(0.5) ? "A storm forced you back early and left traces behind." : "A coast guard patrol passed too close for comfort.";
      card({ iconSrc: "emoji/1f30a", title: "Risky Disposal", lead: msg + `<br><br>Risk was ${risk}%.`, choices: [["OK", () => openBoatMenu(back)]] });
      return;
    }
    const before = getEvidence();
    addEvidence(-bt.evidenceCut);
    addNotice(-rint(3, 8));
    d.boat.condition = clamp(cond - rint(2, 8), 0, 100);
    followCode("no_evidence", 6, "You disposed of evidence at sea with careful planning.");
    card({
      iconSrc: "emoji/1f30a",
      title: "Evidence Disposed",
      lead: `You took "${esc(d.boat.name)}" out and disposed of evidence far from shore.<br><br>Evidence: ${before} -> ${getEvidence()}<br>Boat condition: ${d.boat.condition}%`,
      choices: [["OK", () => openBoatMenu(back)]]
    });
  }

  // ---------- Kill Room ----------
  function getOwnedHome() {
    const props = ownedHomeProps();
    return props.length ? props[0] : null;
  }

  function openRoomMenu(back) {
    const d = dx(); if (!d) return;
    const b = back || openDexterMenu;
    const home = getOwnedHome();
    let html = `<div class="sec">Kill Room</div>`;
    if (!home) {
      html += `<div class="row dis"><div class="t"><b>No property</b><span>You need to own a house or property before building a kill room.</span></div></div>`;
      openScreen("KILL ROOM", b, html);
      return;
    }
    if (d.room) {
      const lvl = ROOM_LEVELS.find(x => x.level === d.room.level) || ROOM_LEVELS[0];
      html += `<div class="row dis"><div class="t"><b>${esc(lvl.name)}</b><span>Level ${d.room.level} · Property: ${esc(d.room.propAddr || home.addr || "Owned property")} · ${d.room.discovered ? "Compromised" : "Hidden"}</span></div></div>`;
      html += row(`data-dx="room:use"`, ROOM_ICON, "Prepare Room", "Reduce evidence and risk before acting. Following the Code.");
      if (d.room.level < 3) {
        const next = ROOM_LEVELS.find(x => x.level === d.room.level + 1);
        const p = price(next.price);
        const can = (state.money || 0) >= p;
        html += `<div class="row${can ? "" : " dis"}" data-dx="room:upgrade"><div class="t"><b>Upgrade to ${esc(next.name)}</b><span>${money(p)} · Evidence -${next.evidenceCut}% · Risk -${next.riskCut}%</span></div>${can ? (typeof CHEV !== "undefined" ? CHEV : "") : ""}</div>`;
      }
      html += row(`data-dx="room:dismantle"`, "emoji/1f9f9", "Dismantle Room", "Remove the room and reduce discovery risk.");
    } else {
      html += `<div class="row dis"><div class="t"><b>No kill room</b><span>Build a concealed, prepared room in ${esc(home.addr || "your property")}.</span></div></div>`;
      for (const lvl of ROOM_LEVELS) {
        if (lvl.level !== 1) continue;
        const p = price(lvl.price);
        const can = (state.money || 0) >= p;
        html += `<div class="row${can ? "" : " dis"}" data-dx="room:build"><div class="t"><b>Build ${esc(lvl.name)}</b><span>${money(p)} · Evidence -${lvl.evidenceCut}% · Risk -${lvl.riskCut}%</span></div>${can ? (typeof CHEV !== "undefined" ? CHEV : "") : ""}</div>`;
      }
    }
    html += `<div class="mm-foot" style="padding:10px 14px;text-align:left">Discovery by tenants, inspection, or fire can have severe consequences.</div>`;
    openScreen("KILL ROOM", b, html);
    if (typeof sList === "undefined") return;
    sList.querySelectorAll("[data-dx]").forEach(el => {
      el.onclick = () => {
        const v = el.dataset.dx;
        if (v === "room:build") {
          const lvl = ROOM_LEVELS[0]; const p = price(lvl.price);
          if ((state.money || 0) < p) return;
          state.money -= p;
          d.room = { level: 1, propAddr: home.addr || home.name || "Property", discovered: false, heat: 0 };
          followCode("be_prepared", 5, "You prepared a controlled kill room.");
          render();
          card({ iconSrc: ROOM_ICON, title: "Kill Room Built", lead: `You built a ${lvl.name} in ${esc(d.room.propAddr)}.`, choices: [["OK", () => openRoomMenu(b)]] });
        } else if (v === "room:upgrade") {
          const next = ROOM_LEVELS.find(x => x.level === (d.room.level + 1));
          if (!next) return;
          const p = price(next.price);
          if ((state.money || 0) < p) return;
          state.money -= p;
          d.room.level = next.level;
          followCode("be_prepared", 4, "You improved your kill room protocols.");
          render();
          card({ iconSrc: ROOM_ICON, title: "Kill Room Upgraded", lead: `Your kill room is now level ${next.level}: ${next.name}.`, choices: [["OK", () => openRoomMenu(b)]] });
        } else if (v === "room:use") {
          if (d.room.discovered) {
            addNotice(6);
            card({ iconSrc: "emoji/26a0-fe0f", title: "Compromised Room", lead: "This room has been compromised. Using it is dangerous.", choices: [["OK", () => openRoomMenu(b)]] });
            return;
          }
          const lvl = ROOM_LEVELS.find(x => x.level === d.room.level) || ROOM_LEVELS[0];
          addEvidence(-Math.round(lvl.evidenceCut / 3));
          addNotice(-Math.round(lvl.riskCut / 4));
          followCode("no_evidence", 4, "You prepared the room carefully and reduced risk.");
          card({ iconSrc: ROOM_ICON, title: "Room Prepared", lead: `You used the ${lvl.name} protocols. Evidence and risk were reduced.`, choices: [["OK", () => openRoomMenu(b)]] });
        } else if (v === "room:dismantle") {
          d.room = null;
          addNotice(-4);
          followCode("dont_get_caught", 3, "You dismantled the kill room to reduce exposure.");
          card({ iconSrc: "emoji/1f9f9", title: "Room Dismantled", lead: "You dismantled the kill room and cleaned the area.", choices: [["OK", () => openRoomMenu(b)]] });
        }
      };
    });
  }

  // ---------- Hunt Serial Killers ----------
  function huntTargets() {
    const d = dx(); if (!d) return [];
    ensureSuspects();
    return d.suspects.filter(s => !s.caught && !s.dead);
  }

  function openHuntMenu(back) {
    const d = dx(); if (!d) return;
    const b = back || openDexterMenu;
    const targets = huntTargets();
    let html = `<div class="sec">Hunt Serial Killers</div>`;
    html += `<div class="row dis"><div class="t"><b>The Code</b><span>Discipline ${d.code.discipline}/100 · Urge ${d.urge}/100 · Hunted ${d.hunted}</span></div></div>`;
    html += row(`data-dx="hunt:scan"`, "serial/magnifier", "Look for a New Suspect", "Find someone who may fit a killer pattern.");
    if (!targets.length) {
      html += `<div class="row dis"><div class="t"><b>No suspects</b><span>Scan for suspects to begin.</span></div></div>`;
    } else {
      html += `<div class="sec">Suspects</div>`;
      for (const s of targets) {
        const st = s.confirmed ? "Confirmed killer" : s.knownEvidence >= 40 ? "Under watch" : "Suspicious";
        html += `<div class="row" data-dx="hunt:view:${esc(s.uid)}"><div class="t"><b>${esc(s.name)}</b><span>${esc(s.job)}, ${s.age} · ${esc(st)} · Evidence ${s.knownEvidence}/100</span></div>${typeof CHEV !== "undefined" ? CHEV : ""}</div>`;
      }
    }
    openScreen("HUNT", b, html);
    if (typeof sList === "undefined") return;
    sList.querySelectorAll("[data-dx]").forEach(el => {
      el.onclick = () => {
        const v = el.dataset.dx || "";
        if (v === "hunt:scan") return doScanSuspect(b);
        if (v.startsWith("hunt:view:")) {
          const uid = v.slice("hunt:view:".length);
          const s = d.suspects.find(x => x.uid === uid);
          if (s) openSuspectView(s, b);
        }
      };
    });
  }

  function doScanSuspect(back) {
    const d = dx(); if (!d) return;
    if (state.age === d.lastHuntAge && d.suspects.filter(s=>!s.caught&&!s.dead).length >= 5) {
      return card({ iconSrc: "serial/magnifier", title: "Lay Low", lead: "You already have enough leads right now. Pushing further could expose you.", choices: [["OK", () => openHuntMenu(back)]] });
    }
    d.lastHuntAge = state.age;
    const s = newSuspect();
    // small chance it's from generated pool with variation
    d.suspects.push(s);
    addNotice(rint(1, 3));
    urgeDelta(rint(1, 4));
    card({ iconSrc: "serial/magnifier", title: "New Suspect", lead: `You found a possible lead: ${esc(suspectLabel(s))}.<br><br>Pattern: ${esc(s.mo)}.`, choices: [["OK", () => openHuntMenu(back)]] });
  }

  function openSuspectView(s, back) {
    const d = dx(); if (!d) return;
    const b = back || openDexterMenu;
    const status = s.caught ? "Caught" : s.dead ? "Dead" : s.confirmed ? "Confirmed killer" : s.knownEvidence >= 40 ? "Under watch" : "Suspicious";
    let html = `<div class="sec">Suspect</div>`;
    html += `<div class="row dis" style="height:auto;min-height:0;padding:12px 14px;align-items:flex-start"><div class="t" style="white-space:normal;line-height:1.35"><b>${esc(s.name)}</b><span style="white-space:normal">${esc(s.job)}, ${s.age}<br>Pattern: ${esc(s.mo)}<br>Status: ${esc(status)}<br>Known evidence: ${s.knownEvidence}/100</span></div></div>`;
    if (!s.caught && !s.dead) {
      html += row(`data-dx="s:investigate"`, "emoji/1f575-fe0f", "Investigate", "Gather clues and evidence. Raises exposure slightly.");
      html += row(`data-dx="s:confirm"`, "emoji/2705", "Confirm Guilt", "Only act when you are sure. A mistake breaks the Code.");
      html += row(`data-dx="s:capture"`, "serial/dagger", "Capture / Kill", "Satisfy your urge. Requires preparation and carries risk.");
      html += row(`data-dx="s:drop"`, "emoji/1f6ab", "Drop Lead", "Stop watching this person.");
    }
    openScreen("SUSPECT", () => openHuntMenu(b), html);
    if (typeof sList === "undefined") return;
    sList.querySelectorAll("[data-dx]").forEach(el => {
      el.onclick = () => {
        const v = el.dataset.dx;
        if (v === "s:investigate") doInvestigateSuspect(s, b);
        else if (v === "s:confirm") doConfirmSuspect(s, b);
        else if (v === "s:capture") doCaptureSuspect(s, b);
        else if (v === "s:drop") {
          d.suspects = d.suspects.filter(x => x.uid !== s.uid);
          card({ iconSrc: "emoji/1f6ab", title: "Lead Dropped", lead: `You stopped watching ${esc(s.name)}.`, choices: [["OK", () => openHuntMenu(b)]] });
        }
      };
    });
  }

  function doInvestigateSuspect(s, back) {
    const d = dx(); if (!d) return;
    const smarts = (state.stats && +state.stats.Smarts) || 0;
    const gain = rint(8, 16) + (smarts >= 75 ? 6 : smarts >= 55 ? 3 : 0);
    s.knownEvidence = clamp(s.knownEvidence + gain, 0, 100);
    s.stage = s.knownEvidence >= 40 ? "watched" : s.stage;
    addNotice(rint(1, 4));
    urgeDelta(rint(1, 3));
    if (s.knownEvidence >= 65 && chance(0.6)) s.confirmed = s.guilty; // can confirm truth if actually guilty
    followCode("be_prepared", 3, "You investigated carefully before acting.");
    card({
      iconSrc: "emoji/1f575-fe0f",
      title: "Investigation",
      lead: `You gathered information on ${esc(s.name)}.<br><br>Known evidence: ${s.knownEvidence}/100${s.confirmed ? "<br>You have enough proof: they are a killer." : ""}`,
      choices: [["OK", () => openSuspectView(s, back)]]
    });
  }

  function doConfirmSuspect(s, back) {
    const d = dx(); if (!d) return;
    const threshold = 70 - Math.floor(d.code.discipline / 10);
    if (s.knownEvidence < 35) {
      addNotice(3);
      return card({ iconSrc: "emoji/26a0-fe0f", title: "Not Enough Evidence", lead: "You do not have enough evidence to confirm anything. Investigate more.", choices: [["OK", () => openSuspectView(s, back)]] });
    }
    if (s.guilty && s.knownEvidence >= threshold) {
      s.confirmed = true;
      followCode("no_innocent", 8, "You confirmed the target was guilty before acting.");
      card({ iconSrc: "emoji/2705", title: "Guilt Confirmed", lead: `You confirmed that ${esc(s.name)} fits the Code: a killer.`, choices: [["OK", () => openSuspectView(s, back)]] });
    } else if (!s.guilty) {
      // wrong confirmation - major Code break
      s.confirmed = true; // falsely
      d.innocentAccused++;
      breakCode("no_innocent", 30, "You convinced yourself an innocent person was guilty. That breaks the Code.");
      addNotice(10);
      addEvidence(6);
      card({ iconSrc: "emoji/26a0-fe0f", title: "Wrong Conclusion", lead: `Your evidence was misleading. ${esc(s.name)} was not a proven killer. You broke the Code.`, choices: [["OK", () => openSuspectView(s, back)]] });
    } else {
      addNotice(2);
      card({ iconSrc: "serial/magnifier", title: "Still Unclear", lead: "The signs are there, but the proof is not solid enough yet.", choices: [["OK", () => openSuspectView(s, back)]] });
    }
  }

  function doCaptureSuspect(s, back) {
    const d = dx(); if (!d) return;
    if (s.caught || s.dead) return openHuntMenu(back);
    if (!s.confirmed) {
      addNotice(4);
      breakCode("be_prepared", 8, "You acted without confirming guilt.");
      if (!s.guilty) {
        d.innocentAccused++;
        breakCode("no_innocent", 35, "You targeted an innocent person. That is a grave violation of the Code.");
        addEvidence(15);
        addNotice(15);
        card({ iconSrc: "emoji/26a0-fe0f", title: "The Code Broken", lead: `You went after ${esc(s.name)} without proof. They were innocent. The consequences are severe.`, choices: [["OK", () => openHuntMenu(back)]] });
        return;
      }
    }
    if (s.confirmed && !s.guilty) {
      d.innocentAccused++;
      breakCode("no_innocent", 35, "You harmed an innocent person. The Code is shattered.");
      addEvidence(15);
      addNotice(12);
      card({ iconSrc: "emoji/26a0-fe0f", title: "Innocent Target", lead: `${esc(s.name)} was innocent. You broke the Code in the worst way.`, choices: [["OK", () => openHuntMenu(back)]] });
      return;
    }

    // successful hunt on a guilty serial killer
    const room = d.room && !d.room.discovered ? ROOM_LEVELS.find(x => x.level === d.room.level) : null;
    const boat = d.boat;
    let risk = 22 + Math.round(s.danger / 3) - Math.floor(d.code.discipline / 5);
    if (room) risk -= room.riskCut;
    if (boat && (boat.condition || 100) > 50) risk -= 5;
    try { const H = window.FL_DEXTER_HOOKS; if (H && typeof H.riskMod === "function") risk += +H.riskMod(s) || 0; } catch {}
    risk = clamp(risk, 5, 80);

    if (chance(risk / 100)) {
      addNotice(rint(8, 16));
      addEvidence(rint(6, 14));
      urgeDelta(-5);
      breakCode("dont_get_caught", 10, "The hunt went wrong and left exposure behind.");
      if (chance(0.25 + getEvidence() / 300)) {
        card({ iconSrc: COP_ICON, title: "Hunt Failed", lead: `The confrontation with ${esc(s.name)} went wrong and police attention followed.`, choices: [["Continue", () => { try { typeof arrest === "function" && arrest("attempted murder", [5, 15]); } catch {} }]] });
        return;
      }
      card({ iconSrc: "emoji/26a0-fe0f", title: "Close Call", lead: `You failed to control the situation with ${esc(s.name)}. You escaped, but evidence and suspicion increased.<br><br>Risk was ${risk}%.`, choices: [["OK", () => openSuspectView(s, back)]] });
      return;
    }

    // success
    s.caught = true;
    s.dead = true;
    d.hunted++;
    urgeDelta(-rint(25, 45));
    addNotice(-rint(3, 8));
    addEvidence(-(room ? Math.round(room.evidenceCut / 4) : 0));
    followCode("no_innocent", 10, "You satisfied the urge by targeting a confirmed killer.");
    followCode("dont_get_caught", 5, "You controlled the scene and got away clean.");
    // hunting known killers helps in trial
    addFame(rint(1, 4));
    say2(`I dealt with ${s.name}. They fit the Code.`);

    const fin = () => card({
      iconSrc: "serial/dagger",
      title: "Target Removed",
      lead: `You successfully hunted ${esc(s.name)}.<br><br>They were a confirmed killer. Your urge dropped, and your record of hunting killers grew.<br><br>Serial killers hunted: ${d.hunted}`,
      choices: [["OK", () => openHuntMenu(back)]]
    });
    try { const H = window.FL_DEXTER_HOOKS; if (H && typeof H.onCapture === "function") return H.onCapture(s, fin); } catch {}
    fin();
  }

  // ---------- Trial / Arrest hooks ----------
  function getArrestCharge(stateObj) {
    // best effort: serial trial charge or prison crime
    try {
      const s = stateObj.serial;
      if (s && s.trial) return String(s.trial);
      if (stateObj.prison && stateObj.prison.crime) return String(stateObj.prison.crime);
    } catch {}
    return "";
  }

  function isMurderCharge(charge) {
    return /murder|homicide|kill|manslaughter/i.test(String(charge || ""));
  }

  function shouldCopLetGo() {
    const d = dx(); if (!d) return false;
    const discipline = d.code.discipline;
    const hunted = d.hunted;
    const evidence = getEvidence();
    // more likely when disciplined, hunted killers, low evidence
    let p = 0.03 + hunted * 0.03 + discipline / 500 - evidence / 220;
    p = clamp(p, 0.01, 0.35);
    return chance(p);
  }

  function shouldAcquit() {
    const d = dx(); if (!d) return false;
    const discipline = d.code.discipline;
    const hunted = d.hunted;
    const evidence = getEvidence();
    const notice = serial() ? (+serial().notice || 0) : 0;
    // jury/judge more sympathetic if you hunted killers and evidence is weak
    let p = 0.02 + hunted * 0.025 + discipline / 700 - evidence / 180 - notice / 900;
    p = clamp(p, 0.005, 0.28);
    return chance(p);
  }

  function hookArrest() {
    if (typeof arrest !== "function") return;
    if (arrest.__dexterWrapped) return;
    const prev = arrest;
    const wrapped = function(charge, years) {
      const d = dx();
      if (!hasSerial() || !d || state.prison) return prev.apply(this, arguments);
      // If SERIAL.skArrest wrapper already handled let-go, don't double-intervene
      if (wrapped.__dexterSkip) { wrapped.__dexterSkip = false; return prev.apply(this, arguments); }
      const serious = isMurderCharge(charge) || /evidence tampering|attempted murder/i.test(String(charge || ""));
      if (serious && shouldCopLetGo()) {
        d.caughtLetGo++;
        followCode("dont_get_caught", 4, "A sympathetic officer looked the other way.");
        addNotice(-8);
        addEvidence(-6);
        render();
        try {
          card({
            tag: "Police",
            iconSrc: COP_ICON,
            title: "Let Go",
            lead: `An officer recognized the pattern: you have been hunting killers. They decided to let you go... this time.<br><br>Charge avoided: ${esc(String(charge || "serious charge"))}`,
            choices: [["OK", () => {}]]
          });
        } catch {}
        return; // skip arrest
      }
      return prev.apply(this, arguments);
    };
    wrapped.__dexterWrapped = true;
    wrapped.__dexterPrev = prev;
    arrest = wrapped;
  }

  function hookSkArrest() {
    try {
      const S = window.SERIAL;
      if (!S || typeof S.skArrest !== "function" || S.skArrest.__dexterWrapped) return;
      const prev = S.skArrest;
      const wrapped = function(charge) {
        const d = dx();
        if (!hasSerial() || !d || state.prison) return prev.apply(this, arguments);
        const serious = isMurderCharge(charge) || !charge;
        if (serious && shouldCopLetGo()) {
          d.caughtLetGo++;
          followCode("dont_get_caught", 4, "A sympathetic officer looked the other way.");
          addNotice(-8);
          addEvidence(-6);
          render();
          // prevent double let-go if base arrest hook also fires later in other flows
          try { if (typeof arrest === "function") arrest.__dexterSkip = true; } catch {}
          card({
            tag: "Police",
            iconSrc: COP_ICON,
            title: "Let Go",
            lead: `An officer recognized the pattern: you have been hunting killers. They decided to let you go... this time.<br><br>Charge avoided: ${esc(String(charge || "serial murder case"))}`,
            choices: [["OK", () => {}]]
          });
          return;
        }
        return prev.apply(this, arguments);
      };
      wrapped.__dexterWrapped = true;
      wrapped.__dexterPrev = prev;
      S.skArrest = wrapped;
    } catch {}
  }

  function hookVerdict() {
    if (typeof verdict !== "function") return;
    if (verdict.__dexterWrapped) return;
    const prev = verdict;
    const wrapped = function(t, o) {
      const d = dx();
      if (!hasSerial() || !d) return prev.apply(this, arguments);
      try {
        const charge = t && t.crime ? String(t.crime) : "";
        const isSerialTrial = !!(state.serial && state.serial.trial && charge === String(state.serial.trial));
        // If pleading not guilty in a murder/serial case, allow acquittal chance
        if (isSerialTrial && o === "not" && shouldAcquit()) {
          d.acquittals++;
          if (state.serial) state.serial.trial = null;
          followCode("dont_get_caught", 6, "You kept your composure in court.");
          addNotice(-10);
          addFame(rint(2, 6));
          render();
          say2("I was found not guilty.");
          card({
            tag: "Court",
            iconSrc: JUDGE_ICON,
            title: "Not Guilty",
            lead: `The jury returned a not guilty verdict.<br><br>Your disciplined image, weak evidence, and your record of hunting other killers created reasonable doubt.`,
            choices: [["OK", () => {}]]
          });
          return;
        }
      } catch {}
      return prev.apply(this, arguments);
    };
    wrapped.__dexterWrapped = true;
    wrapped.__dexterPrev = prev;
    verdict = wrapped;
  }

  // ---------- Yearly tick / discovery ----------
  function yearlyTick() {
    const d = dx(); if (!d || !hasSerial() || isPrison()) return;
    // urge rises over time
    d.urge = clamp(d.urge + rint(2, 6) - (d.hunted ? 1 : 0), 0, 100);
    // discipline decays slightly if urges high and no hunting
    if (d.urge > 75 && d.hunted === 0) d.code.discipline = clamp(d.code.discipline - 1, 0, 100);

    // job yearly effects
    if (d.job) {
      d.job.years = (d.job.years || 0) + 1;
      d.job.heat = clamp((d.job.heat || 0) - 2, 0, 100);
      // small salary bonus (light touch; don't fight core job system)
      if (typeof state.money === "number") {
        const jd = jobDef(d.job.id);
        if (jd) state.money += Math.round(price(jd.pay) * 0.15);
      }
    }

    // boat upkeep and condition
    if (d.boat) {
      const bt = BOATS.find(x => x.id === d.boat.id) || BOATS[0];
      const upkeep = price(bt.upkeep);
      if ((state.money || 0) >= upkeep) {
        state.money -= upkeep;
        d.boat.condition = clamp((d.boat.condition || 100) - rint(3, 8), 0, 100);
      } else {
        d.boat.condition = clamp((d.boat.condition || 100) - rint(8, 15), 0, 100);
        addNotice(2);
      }
      if ((d.boat.condition || 0) <= 0) {
        d.boat = null;
        say2("My boat fell apart and had to be scrapped.");
      }
    }

    // kill room discovery risk
    if (d.room && !d.room.discovered) {
      const home = getOwnedHome();
      if (!home) {
        d.room.discovered = true;
      } else {
        let risk = 0.03 + d.room.level * 0.01 + getEvidence() / 500;
        // tenant/inspection/fire abstract risk
        if (chance(risk)) {
          d.room.discovered = true;
          addNotice(rint(10, 20));
          addEvidence(rint(8, 16));
          breakCode("dont_get_caught", 15, "Your kill room was discovered.");
          say2("Someone discovered my kill room.");
          try {
            card({
              iconSrc: "emoji/1f6a8",
              title: "Kill Room Discovered",
              lead: "Your hidden kill room was discovered during an unexpected incident. This is a serious problem.",
              choices: [["OK", () => {}]]
            });
          } catch {}
        }
      }
    }

    // run registered yearly events
    for (const ev of EVENTS) {
      if (ev && ev.when === "yearly") {
        try { ev.run({ state, dx: d, hasSerial, card, addNotice, addEvidence, followCode, breakCode, urgeDelta }); } catch {}
      }
    }
  }

  // ---------- Menu injection ----------
  function openDexterMenu() {
    const d = dx(); if (!d) return;
    const back = () => {
      try { if (window.SERIAL && typeof window.SERIAL.openSerial === "function") return window.SERIAL.openSerial(); } catch {}
      try { if (typeof openActivities === "function") return openActivities(); } catch {}
      try { screen.classList.remove("open"); } catch {}
    };
    const job = d.job ? `${d.job.title}` : "No cover job";
    const boat = d.boat ? `${d.boat.name} (${d.boat.condition || 100}%)` : "No boat";
    const room = d.room ? `Level ${d.room.level}${d.room.discovered ? " (compromised)" : ""}` : "No kill room";
    let html = `<div class="sec">Dexter</div>`;
    html += `<div class="row dis"><div class="t"><b>The Code</b><span>Discipline ${d.code.discipline}/100 · Urge ${d.urge}/100 · Hunted ${d.hunted}</span></div></div>`;
    html += row(`data-dx="menu:code"`, "emoji/1f4dc", "The Code", "Rules, discipline, and your inner control.");
    html += row(`data-dx="menu:hunt"`, "serial/magnifier", "Hunt Serial Killers", "Investigate, confirm, and hunt other killers.");
    html += row(`data-dx="menu:job"`, LAB_ICON, "Cover Job", job);
    html += row(`data-dx="menu:boat"`, BOAT_ICON, "Boat", boat);
    html += row(`data-dx="menu:room"`, ROOM_ICON, "Kill Room", room);
    html += `<div class="mm-foot" style="padding:10px 14px;text-align:left">Stay in control. Follow the Code. Don't get caught.</div>`;
    openScreen("DEXTER", back, html);
    if (typeof sList === "undefined") return;
    sList.querySelectorAll("[data-dx]").forEach(el => {
      el.onclick = () => {
        const v = el.dataset.dx;
        if (v === "menu:code") openCodeMenu(() => openDexterMenu());
        else if (v === "menu:hunt") openHuntMenu(() => openDexterMenu());
        else if (v === "menu:job") openJobMenu(() => openDexterMenu());
        else if (v === "menu:boat") openBoatMenu(() => openDexterMenu());
        else if (v === "menu:room") openRoomMenu(() => openDexterMenu());
      };
    });
  }

  function injectIntoSerialMenu() {
    // wrap window.SERIAL.openSerial if present
    try {
      const S = window.SERIAL;
      if (S && typeof S.openSerial === "function" && !S.openSerial.__dexterWrapped) {
        const prev = S.openSerial;
        const wrapped = function() {
          const res = prev.apply(this, arguments);
          try { injectDexterRow(); } catch {}
          return res;
        };
        wrapped.__dexterWrapped = true;
        wrapped.__dexterPrev = prev;
        S.openSerial = wrapped;
      }
    } catch {}
  }

  function injectDexterRow() {
    if (!hasSerial()) return;
    try {
      if (typeof sList === "undefined" || !sList) return;
      if (sList.querySelector('[data-dx="entry"]')) return;
      // Only inject when on serial killer screen
      const title = (typeof sTitle !== "undefined" && sTitle && sTitle.textContent) ? sTitle.textContent.toUpperCase() : "";
      if (!/SERIAL KILLER/.test(title)) return;
      const d = dx(); if (!d) return;
      const html = `<div class="sec">Dexter</div><div class="row" data-dx="entry"><img src="${esc(ICON)}.png" alt="" style="object-fit:contain"><div class="t"><b>The Code</b><span>Discipline ${d.code.discipline}/100 · Urge ${d.urge}/100 · Hunted ${d.hunted}</span></div>${typeof CHEV !== "undefined" ? CHEV : ""}</div>`;
      // insert after first .sec or at top
      const firstSec = sList.querySelector(".sec");
      if (firstSec) firstSec.insertAdjacentHTML("beforebegin", html);
      else sList.insertAdjacentHTML("afterbegin", html);
      const el = sList.querySelector('[data-dx="entry"]');
      if (el) el.onclick = () => { play2("choice"); openDexterMenu(); };
    } catch {}
  }

  // Also try to hook crimeEvent/openActivities as fallback? safer to just rely on openSerial + yearly tick

  // ---------- Boot ----------
  function boot() {
    hookArrest();
    hookSkArrest();
    hookVerdict();
    injectIntoSerialMenu();

    // yearly hook via ageBtn
    try {
      const ageBtn = document.getElementById("ageBtn");
      if (ageBtn && !ageBtn.__dexterHooked) {
        ageBtn.__dexterHooked = true;
        ageBtn.addEventListener("click", () => {
          try { yearlyTick(); } catch (e) { console.error("[Dexter]", e); }
          try { setTimeout(injectDexterRow, 50); } catch {}
        });
      }
    } catch {}

    // periodic injection attempts for menu (safe/no-op when not visible)
    try {
      if (!window.__dexterMenuPoll) {
        window.__dexterMenuPoll = setInterval(() => {
          try {
            hookArrest(); hookSkArrest(); hookVerdict(); injectIntoSerialMenu(); injectDexterRow();
          } catch {}
        }, 1500);
      }
    } catch {}
  }

  window.FL_DEXTER = {
    RULES,
    SUSPECTS: SUSPECT_POOL,
    JOBS,
    BOATS,
    ROOM_LEVELS,
    EVENTS,
    register,
    // helpers for tests/extenders
    _state: () => dx(),
    _hasSerial: hasSerial,
    _openMenu: openDexterMenu,
    _openHunt: openHuntMenu,
    _openJob: openJobMenu,
    _openBoat: openBoatMenu,
    _openRoom: openRoomMenu,
    _tick: yearlyTick,
    _hookArrest: hookArrest,
    _hookSkArrest: hookSkArrest,
    _hookVerdict: hookVerdict,
    _injectRow: injectDexterRow
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
