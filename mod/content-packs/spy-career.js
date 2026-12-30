/* [mod] Spy Career for NaBlooLife (spy-career.js).
 * Occupation -> Intelligence Agency. Entry, paths (Analyst / Field Agent / Handler),
 * ranks, training, cover identity with suspicion, multi-step missions, sources,
 * double life and double agent, capture and endings. Stored in state.spy.
 * Debug: window.FL_SPY.open(), .state()
 */
(() => {
  "use strict";
  if (window.FL_SPY) return;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const money = (n) => { try { return usd(n); } catch { return "$" + Math.round(n); } };
  const RANKS = ["Trainee", "Officer", "Senior Officer", "Station Chief", "Director"];
  const PATHS = { Analyst: { pay: 45000, risk: 0.12, desc: "Intel, codes and reports. Low risk, lower pay." }, "Field Agent": { pay: 62000, risk: 0.38, desc: "Undercover missions. High risk." }, Handler: { pay: 55000, risk: 0.2, desc: "Recruit and manage sources." } };
  const SKILLS = ["Combat", "Shooting", "Languages", "Disguise", "Lockpicking", "Hacking", "Driving", "Lying"];
  const DEGREES = ["Criminal Justice", "Political Science", "Economics", "Computer Science", "Communications"];
  const MISSIONS = [
    ["Infiltrate an embassy", "Disguise", "Languages"], ["Steal secret files", "Lockpicking", "Hacking"],
    ["Follow a target", "Driving", "Disguise"], ["Recruit a source", "Lying", "Languages"],
    ["Extract an agent", "Combat", "Driving"], ["Stop a plot", "Shooting", "Hacking"], ["Expose a mole", "Lying", "Hacking"],
  ];
  const S = () => {
    if (typeof state === "undefined") return null;
    if (typeof state.fame === "number" && state.fame > 70) return null;
    const d = (state.spy ||= { active: false, path: "", rank: 0, skills: {}, cover: null, suspicion: 0, sources: [], missions: 0, double: false, caught: false, ended: "" });
    d.skills ||= {}; d.sources ||= [];
    return d;
  };
  const skill = (d, k) => d.skills[k] || 0;
  const verdict = (d, path) => {
    const r = path === "Analyst" ? 0.12 : path === "Field Agent" ? 0.38 : 0.2;
    v: {
      let chance = 0.45 + skill(d, "Lying") * 0.03 + (d.rank || 0) * 0.08 - r * 0.3 - (d.suspicion || 0) / 300;
      return Math.max(0.1, Math.min(0.92, chance));
    }
  };
  function open() {
    if (typeof sList === "undefined" || !sList) return;
    const d = state && S();
    if (!d) return;
    if (typeof sTitle !== "undefined") sTitle.textContent = d.active ? "INTELLIGENCE AGENCY" : "SPY CAREER";
    if (typeof sSub !== "undefined") sSub.style.display = "none";
    if (typeof sBack !== "undefined") { sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹"; sBack.onclick = () => { try { openOccupation(); } catch {} }; }
    if (d.ended) return endingCard(d);
    if (!d.active) {
      sList.innerHTML = `<div class="sec">Entry requirements</div>` +
        `<div class="row dis"><div class="t"><b>Age 18+ · No criminal record · Fame under 70</b><span>Background check, polygraph, physical and aptitude tests</span></div></div>` +
        `<div class="row" data-a="apply"><img src="emoji/1f575-fe0f.png"><div class="t"><b>Apply to the Agency</b><span>Degree or military background helps</span></div></div>`;
      sList.querySelector("[data-a='apply']").onclick = apply;
      sList.scrollTop = 0; return;
    }
    if (d.caught) return captureCard(d);
    sList.innerHTML =
      `<div class="sec">${esc(RANKS[d.rank] || "Trainee")} · ${esc(d.path || "Unassigned")} · Suspicion ${Math.round(d.suspicion || 0)}%${d.double ? " · DOUBLE AGENT" : ""}</div>` +
      `<div class="row" data-a="mission"><img src="emoji/1f3c1.png"><div class="t"><b>Take a Mission</b><span>${d.path === "Handler" ? "Run sources and operations" : "Multi-step operation"}</span></div></div>` +
      `<div class="row" data-a="train"><img src="emoji/1f3cb-fe0f.png"><div class="t"><b>Training</b><span>Combat, shooting, languages, disguise, lockpicking, hacking, driving, lying</span></div></div>` +
      `<div class="row" data-a="cover"><img src="emoji/1f3ad.png"><div class="t"><b>Cover Identity</b><span>${d.cover ? `${esc(d.cover.name)} · ${esc(d.cover.job)} · ${esc(d.cover.country)}` : "Set up a cover identity"}</span></div></div>` +
      `<div class="row" data-a="sources"><img src="emoji/1f465.png"><div class="t"><b>Sources</b><span>${d.sources.length} source(s)</span></div></div>` +
      `<div class="row" data-a="double"><img src="emoji/1f4b0.png"><div class="t"><b>${d.double ? "Refuse Foreign Offer" : "Foreign Agency Offer"}</b><span>More money, two suspicion meters, treason if caught</span></div></div>` +
      `<div class="row" data-a="end"><img src="emoji/1f393.png"><div class="t"><b>End Career</b><span>Retire with a new identity or write a tell-all book</span></div></div>`;
    sList.querySelectorAll("[data-a]").forEach((el) => (el.onclick = () => action(el.dataset.a)));
    sList.scrollTop = 0;
  }
  function apply() {
    const d = state && S();
    if (!d) return;
    if (state.age < 18) { if (typeof notice === "function") notice("Rejected", "You must be 18 to apply.", open, !0); return; }
    if (state.felony || (state.prisonYears || 0) > 0) { if (typeof notice === "function") notice("Rejected", "A criminal record disqualifies you from the Agency.", open, !0); return; }
    if (typeof state.fame === "number" && state.fame > 70) { if (typeof notice === "function") notice("Rejected", "You are too famous for intelligence work.", open, !0); return; }
    if (Math.random() < 0.2 && !state.military && !state.veteran) { if (typeof notice === "function") notice("Rejected", "You failed the aptitude tests. Apply again next year.", open, !0); return; }
    d.active = true; d.path = "Analyst"; d.rank = 0;
    if (typeof say === "function") say("I was accepted into the intelligence agency as a trainee.");
    if (typeof notice === "function") notice("Accepted", "You passed the background check, polygraph, physical and aptitude tests.<br><br>Your path: <b>Analyst</b>.", open, !1);
    else open();
  }
  function action(a) {
    const d = state && S();
    if (!d) return;
    if (a === "train") {
      if (typeof sTitle !== "undefined") sTitle.textContent = "TRAINING";
      sList.innerHTML = `<div class="sec">Skills</div>` + SKILLS.map((k) => `<div class="row" data-k="${k}"><div class="t"><b>${k}</b><span>Level ${skill(d, k)} · costs ${money(300)}</span></div></div>`).join("");
      sList.querySelectorAll("[data-k]").forEach((el) => (el.onclick = () => {
        if ((state.money || 0) < 300) { if (typeof notice === "function") notice("No money", "You need $300 for training.", open, !0); return; }
        state.money -= 300; d.skills[el.dataset.k] = skill(d, el.dataset.k) + 1;
        if (typeof say === "function") say(`I trained in ${el.dataset.k}.`);
        action("train");
      }));
      if (typeof sBack !== "undefined") sBack.onclick = open;
      sList.scrollTop = 0; return;
    }
    if (a === "cover") return coverCard(d);
    if (a === "sources") return sourcesCard(d);
    if (a === "double") return doubleCard(d);
    if (a === "end") return endCard(d);
    if (a === "mission") return missionStart(d);
  }
  function coverCard(d) {
    if (typeof sTitle !== "undefined") sTitle.textContent = "COVER IDENTITY";
    const names = ["Victor Hale", "Elena Marsh", "Daniel Cross", "Nina Ward"];
    const jobs = ["Sales rep", "Journalist", "Consultant", "Tour guide"];
    const countries = ["France", "Germany", "Brazil", "Japan"];
    const c = { name: pick(names), job: pick(jobs), country: pick(countries), backstory: "A quiet professional with a boring past", disguise: pick(["Glasses and beard", "Blonde wig", "Business suit", "Old coat"]) };
    sList.innerHTML = `<div class="sec">Proposed cover</div><div class="row dis"><div class="t"><b>${c.name}</b><span>${c.job} · ${c.country} · ${c.disguise}</span></div></div>` +
      `<div class="row" data-a="set"><div class="t"><b>Use This Cover</b><span>Resets cover suspicion to 10%</span></div></div>`;
    sList.querySelector("[data-a='set']").onclick = () => { d.cover = c; d.suspicion = 10; if (typeof say === "function") say(`I am working under cover as ${c.name}, a ${c.job.toLowerCase()} in ${c.country}.`); open(); };
    if (typeof sBack !== "undefined") sBack.onclick = open;
    sList.scrollTop = 0;
  }
  function missionStart(d) {
    if (d.suspicion >= 100) { d.caught = true; return open(); }
    if (!d.cover) d.cover = { name: "Alex Reed", job: "Consultant", country: pick(["France", "Germany", "Brazil", "Japan"]), backstory: "Low-profile contractor", disguise: "Glasses" };
    const m = pick(MISSIONS);
    d.cur = { name: m[0], k1: m[1], k2: m[2], step: 0, score: 0 };
    if (typeof sTitle !== "undefined") sTitle.textContent = "MISSION";
    sList.innerHTML = `<div class="sec">${esc(m[0])}</div><div class="row dis"><div class="t"><b>Step 1 of 3</b><span>Prepare the approach using ${m[1]} or ${m[2]}</span></div></div>` +
      `<div class="row" data-s="0"><div class="t"><b>Use ${m[1]}</b><span>Skill level ${skill(d, m[1])}</span></div></div>` +
      `<div class="row" data-s="1"><div class="t"><b>Use ${m[2]}</b><span>Skill level ${skill(d, m[2])}</span></div></div>`;
    sList.querySelectorAll("[data-s]").forEach((el) => (el.onclick = () => {
      const k = el.dataset.s === "0" ? m[1] : m[2];
      d.cur.score += 1 + (skill(d, k) > 0 ? 1 : 0) + (Math.random() < 0.5 ? 1 : 0);
      missionStep(d);
    }));
    if (typeof sBack !== "undefined") sBack.onclick = open;
    sList.scrollTop = 0;
  }
  function missionStep(d) {
    const c = d.cur;
    if (!c) return open();
    c.step++;
    if (c.step < 3) {
      const opts = [["Take a careful approach", 1, 0.1], ["Take a bold approach", 2, 0.35], ["Back out now", 0, 0]];
      sList.innerHTML = `<div class="sec">${esc(c.name)} · Step ${c.step + 1} of 3</div>` + opts.map((o, i) => `<div class="row" data-o="${i}"><div class="t"><b>${o[0]}</b><span>${o[2] ? "Higher risk, higher reward" : ""}</span></div></div>`).join("");
      sList.querySelectorAll("[data-o]").forEach((el) => (el.onclick = () => {
        const o = opts[+el.dataset.o];
        if (o[0] === "Back out now") { d.cur = null; if (typeof say === "function") say("I aborted the mission."); return open(); }
        c.score += o[1];
        if (Math.random() < o[2] + (d.suspicion || 0) / 200) { d.suspicion = Math.min(100, (d.suspicion || 0) + ri(10, 20)); if (typeof say === "function") say("I made a mistake and someone grew suspicious."); }
        missionStep(d);
      }));
      return;
    }
    const success = c.score >= 5 || Math.random() < verdict(d, d.path);
    d.missions = (d.missions || 0) + 1;
    const pay = Math.round(PATHS[d.path].pay / 12 * (1 + d.rank * 0.25));
    if (success) {
      state.money += pay; d.rank = Math.min(RANKS.length - 1, d.rank + (Math.random() < 0.35 ? 1 : 0));
      d.suspicion = Math.max(0, d.suspicion - 12);
      if (typeof say === "function") say(`I completed the mission: ${c.name}.`);
      if (typeof notice === "function") notice("Mission Success", `${esc(c.name)} succeeded. Pay: ${money(pay)}.<br>Rank: ${RANKS[d.rank]}`, open, !1);
    } else {
      d.suspicion = Math.min(100, (d.suspicion || 0) + ri(15, 30));
      if (typeof say === "function") say(`I failed the mission: ${c.name}.`);
      if (d.suspicion >= 100) d.caught = true;
      if (typeof notice === "function") notice(d.caught ? "Cover Blown" : "Mission Failed", `${esc(c.name)} failed. Suspicion is now ${Math.round(d.suspicion)}%.`, open, !0);
    }
    d.cur = null;
    if (typeof renderStats === "function") renderStats();
  }
  function sourcesCard(d) {
    if (typeof sTitle !== "undefined") sTitle.textContent = "SOURCES";
    sList.innerHTML = `<div class="sec">Recruited sources</div>` +
      (d.sources.length ? d.sources.map((s, i) => `<div class="row" data-s="${i}"><img src="emoji/1f465.png"><div class="t"><b>${esc(s.name)}</b><span>${esc(s.country)} · Loyalty ${s.loyalty}% · ${s.motive}</span></div></div>`).join("") : `<div class="row dis"><div class="t"><b>No sources yet</b><span>Recruit one with money, friendship, ideology or blackmail</span></div></div>`) +
      `<div class="row" data-a="recruit"><div class="t"><b>Recruit a Source</b><span>Costs ${money(500)}</span></div></div>`;
    sList.querySelectorAll("[data-s]").forEach((el) => (el.onclick = () => {
      const s = d.sources[+el.dataset.s];
      if (s.loyalty < 30 && Math.random() < 0.5) { d.suspicion += 15; if (typeof say === "function") say(`${s.name} lied to me and sold false information.`); }
      else if (Math.random() < 0.3) { if (typeof say === "function") say(`${s.name} asked to be extracted.`); }
      else if (Math.random() < 0.15) { d.suspicion += 20; if (typeof say === "function") say(`${s.name} betrayed me to the authorities.`); }
      else { if (typeof say === "function") say(`${s.name} gave me useful information.`); state.money += ri(50, 300); }
      open();
    }));
    const btn = sList.querySelector("[data-a='recruit']");
    if (btn) btn.onclick = () => {
      if ((state.money || 0) < 500) { if (typeof notice === "function") notice("No money", "You need $500 to recruit a source.", open, !0); return; }
      state.money -= 500;
      const motive = pick(["Money", "Friendship", "Ideology", "Blackmail"]);
      d.sources.push({ name: pick(["Claire", "Hugo", "Mira", "Tomas", "Yuki"]) + " " + pick(["Vega", "Bauer", "Silva", "Tanaka"]), country: pick(["France", "Germany", "Brazil", "Japan", "Italy"]), loyalty: ri(35, 80), motive });
      if (typeof say === "function") say(`I recruited a source using ${motive.toLowerCase()}.`);
      sourcesCard(d);
    };
    if (typeof sBack !== "undefined") sBack.onclick = open;
    sList.scrollTop = 0;
  }
  function doubleCard(d) {
    if (typeof sTitle !== "undefined") sTitle.textContent = "FOREIGN AGENCY";
    sList.innerHTML = `<div class="sec">A rival agency wants your loyalty</div><div class="row" data-a="yes"><div class="t"><b>Accept the Offer</b><span>Get ${money(25000)} now. Two suspicion meters. Treason if caught.</span></div></div><div class="row" data-a="no"><div class="t"><b>Stay Loyal</b><span>Report the approach</span></div></div>`;
    sList.querySelector("[data-a='yes']").onclick = () => { d.double = true; state.money += 25000; d.suspicion += 10; if (typeof say === "function") say("I agreed to work as a double agent for a foreign agency."); if (typeof renderStats === "function") renderStats(); open(); };
    sList.querySelector("[data-a='no']").onclick = () => { d.suspicion = Math.max(0, d.suspicion - 5); if (typeof say === "function") say("I refused the foreign agency and reported the offer."); open(); };
    if (typeof sBack !== "undefined") sBack.onclick = open;
    sList.scrollTop = 0;
  }
  function captureCard(d) {
    if (typeof sTitle !== "undefined") sTitle.textContent = "CAPTURED";
    sList.innerHTML = `<div class="sec">You were caught. Interrogation room.</div>` +
      `<div class="row" data-a="escape"><div class="t"><b>Attempt Escape</b><span>Risky. Combat and lockpicking help.</span></div></div>` +
      `<div class="row" data-a="exchange"><div class="t"><b>Prisoner Exchange</b><span>Hope the agency trades for you</span></div></div>` +
      `<div class="row" data-a="secrets"><div class="t"><b>Give Up Secrets</b><span>Survive, but your career is over</span></div></div>` +
      `<div class="row" data-a="exec"><div class="t"><b>Refuse to Talk</b><span>Execution risk</span></div></div>`;
    sList.querySelectorAll("[data-a]").forEach((el) => (el.onclick = () => {
      const a = el.dataset.a;
      if (a === "escape") {
        if (Math.random() < 0.25 + (skill(d, "Lockpicking") + skill(d, "Combat")) * 0.06) { d.caught = false; d.suspicion = 50; if (typeof say === "function") say("I escaped from captivity."); open(); }
        else { d.caught = false; d.ended = "executed"; if (typeof say === "function") say("My escape failed."); endingCard(d); }
      } else if (a === "exchange") {
        if (Math.random() < 0.5) { d.caught = false; d.suspicion = 40; if (typeof say === "function") say("I was released in a prisoner exchange."); open(); }
        else { d.caught = false; d.ended = "executed"; endingCard(d); }
      } else if (a === "secrets") { d.caught = false; d.ended = "traitor"; d.active = false; endingCard(d); }
      else { d.caught = false; d.ended = "executed"; endingCard(d); }
    }));
    sList.scrollTop = 0;
  }
  function endCard(d) {
    if (typeof sTitle !== "undefined") sTitle.textContent = "SPY ENDINGS";
    sList.innerHTML = `<div class="sec">Choose how your career ends</div>` +
      `<div class="row" data-e="medal"><div class="t"><b>Retire with a Secret Medal</b><span>Honorable ending</span></div></div>` +
      `<div class="row" data-e="newid"><div class="t"><b>Retire with a New Identity</b><span>Vanish quietly</span></div></div>` +
      `<div class="row" data-e="book"><div class="t"><b>Write a Tell-All Book</b><span>Fame and legal trouble</span></div></div>` +
      `<div class="row" data-e="defect"><div class="t"><b>Defect</b><span>Start over abroad</span></div></div>`;
    sList.querySelectorAll("[data-e]").forEach((el) => (el.onclick = () => {
      const e = el.dataset.e;
      d.ended = e; d.active = false;
      if (e === "book") { state.fame = Math.min(100, (state.fame || 0) + 35); state.money += 80000; if (typeof addSuit === "function") try { addSuit({ name: "The Government", who: "Government", reason: "publishing state secrets", strength: 0.7, scale: 100000 }); } catch {} if (typeof say === "function") say("I wrote a tell-all book about my spy career."); }
      else if (e === "defect") { state.country = pick(Object.keys(window.COUNTRIES || { us: 1, gb: 1, fr: 1, de: 1 })); if (typeof say === "function") say("I defected to a foreign country."); }
      else if (typeof say === "function") say(e === "medal" ? "I retired from the agency with a secret medal." : "I retired from the agency with a new identity.");
      endingCard(d);
    }));
    if (typeof sBack !== "undefined") sBack.onclick = open;
    sList.scrollTop = 0;
  }
  function endingCard(d) {
    if (typeof sTitle !== "undefined") sTitle.textContent = "SPY ENDING";
    const T = { executed: "You were executed in captivity.", traitor: "You gave up secrets and left the service in disgrace.", medal: "You retired with a secret medal for service.", newid: "You retired with a new identity and vanished.", book: "You wrote a tell-all book. Famous, rich, and in legal trouble.", defect: "You defected and started a new life abroad." };
    sList.innerHTML = `<div class="sec">${esc(RANKS[d.rank] || "Spy")} · ${d.missions || 0} missions</div><div class="row dis"><div class="t"><b>${esc(d.ended || "Ended")}</b><span>${esc(T[d.ended] || "Career over.")}</span></div></div>`;
    if (typeof sBack !== "undefined") sBack.onclick = open;
    sList.scrollTop = 0;
  }
  function injectRow() {
    if (typeof sList === "undefined" || !sList || typeof state === "undefined") return;
    if (document.getElementById("flSpyRow")) return;
    if (!/OCCUPATION|All/i.test((typeof sTitle !== "undefined" && sTitle.textContent) || "")) return;
    const d = state.spy || {};
    const html = `<div class="row" id="flSpyRow"><img src="emoji/1f575-fe0f.png"><div class="t"><b>Spy Career</b><span>${d.active ? `${RANKS[d.rank || 0]} · ${d.path || "Trainee"} · Suspicion ${Math.round(d.suspicion || 0)}%` : "Apply to the intelligence agency"}</span></div>${typeof CHEV !== "undefined" ? CHEV : "›"}</div>`;
    const sec = sList.querySelector(".sec");
    if (sec) sec.insertAdjacentHTML("afterend", html); else sList.insertAdjacentHTML("afterbegin", html);
    const row = document.getElementById("flSpyRow");
    if (row) row.onclick = () => { try { if (typeof play === "function") play("choice"); } catch {} open(); };
  }
  function boot() {
    if (typeof openOccupation !== "function" || typeof state === "undefined") return setTimeout(boot, 150);
    if (!openOccupation.__flSpy) {
      const orig = openOccupation;
      const wrapped = function () { const r = orig.apply(this, arguments); try { injectRow(); } catch (e) { console.warn("[spy-career]", e); } return r; };
      wrapped.__flSpy = true;
      openOccupation = wrapped;
    }
  }
  boot();
  window.FL_SPY = { open, state: S, ranks: RANKS, paths: PATHS, skills: SKILLS, degrees: DEGREES };
})();
