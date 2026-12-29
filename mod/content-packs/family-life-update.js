/* [mod] Family and Life Update for NaBlooLife (family-life-update.js).
 * Spouse income contribution, divorce with custody battles and lawyers, older
 * kids choosing a parent, college costs split with the other parent, job
 * relocation offers, and funerals abroad (fly back / watch online / skip).
 * Stored in state.familyLife. Debug: window.FL_FAMILY_LIFE.open(), .state()
 */
(() => {
  "use strict";
  if (window.FL_FAMILY_LIFE) return;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const money = (n) => { try { return usd(n); } catch { return "$" + Math.round(n); } };
  const S = () => {
    if (typeof state === "undefined") return null;
    const d = (state.familyLife ||= { agreement: "shared", lastSpouseIncome: 0, lastSpouseJob: "", funeralsSeen: [], kidsCollege: {}, relocation: null });
    d.funeralsSeen ||= []; d.kidsCollege ||= {};
    return d;
  };
  const kids = () => ((state && state.family) || []).filter((f) => f && !f.dead && f.kind === "child");
  const kidAge = (k) => (typeof relAge === "function" ? relAge(k) : (k.age || 10));
  const spouseJob = (sp) => {
    if (!sp || sp.dead) return "";
    if (sp.job && typeof sp.job === "object") return sp.job.t || sp.job.title || "";
    return String(sp.job || sp.occupation || "");
  };
  const spousePay = (sp) => {
    const j = sp && sp.job;
    if (j && typeof j === "object" && j.pay) return Number(j.pay) || 0;
    const title = spouseJob(sp);
    if (!title) return 0;
    if (/doctor|surgeon/i.test(title)) return 180000;
    if (/lawyer|attorney|judge/i.test(title)) return 130000;
    if (/engineer|developer|programmer/i.test(title)) return 95000;
    if (/teacher|nurse/i.test(title)) return 55000;
    if (/manager|director|chief/i.test(title)) return 85000;
    return ri(26000, 48000);
  };
  // ---- Job relocation rules: only some professions and sectors ask you to move.
  // Sector (job.c) that can transfer staff to another office, branch or set.
  const RELOCATION_SECTORS = new Set([
    "Corporate", "Airline", "Engineering Firm", "Bank", "Law Firm", "University",
    "Hospital", "Film Studio", "Television", "Animation Studio", "Record Label",
    "Modeling Agency", "Design Studio", "Fashion House", "Newspaper", "Trucking Company",
    "Architectural Firm", "Architecture Firm",
  ]);
  // Professions that can be sent to another city even at a local employer.
  const RELOCATION_TITLES = /\b(chief executive|ceo|cfo|cto|vice president|director|manager|engineer|pilot|flight attendant|surgeon|physician|doctor|professor|dean|architect|lawyer|attorney|actor|actress|model|animator|designer|musician|composer|singer|trucker|banker|financial advisor|judge|magistrate|journalist|reporter|editor|curator|veterinarian|pharmacist|dentist)\b/i;
  // Local, entry-level or part-time work that stays in town.
  const LOCAL_TITLES = /\b(cashier|crew member|barista|waiter|waitress|bartender|busser|sommelier|salesperson|sales associate|stock(?:er)?|bagger|janitor|cashier|cleaner|housekeeper|babysitter|dog walker|lawn mower|handyman|caretaker|tutor|valet|bellhop|usher|bouncer|doorman|guard|mall cop|receptionist|clerk|assistant|intern|apprentice|trainee|delivery|mail carrier|bus driver|driver|farmhand|farmer|lifeguard|swim instructor|barista|cook|chef|dishwasher|barista)\b/i;
  function relocationInfo(job) {
    if (!job || typeof job !== "object" || (!job.t && !job.title)) return { ok: false, reason: "You do not have a job." };
    const title = String(job.t || job.title || "worker");
    const sector = String(job.c || job.sector || job.emp || "");
    const kind = String(job.kind || "fulltime");
    if (kind === "parttime" || kind === "freelance") return { ok: false, title, sector, reason: "Part-time and freelance work stays local." };
    if (LOCAL_TITLES.test(title)) return { ok: false, title, sector, reason: "Local or entry-level jobs are not moved." };
    if (RELOCATION_SECTORS.has(sector)) return { ok: true, title, sector, reason: sector + " roles can be transferred to another office or branch." };
    if (RELOCATION_TITLES.test(title)) return { ok: true, title, sector, reason: "This profession often works in other cities." };
    return { ok: false, title, sector, reason: "Your job does not need to move." };
  }
  const relocationEligible = (job) => relocationInfo(job);

  function yearly() {
    const d = S(); if (!d) return;
    const sp = state.spouse;
    const hasSpouse = !!(sp && !sp.dead && (sp.married || state.married));
    if (!hasSpouse) {
      if (d.lastSpouseIncome > 0) {
        d.lastSpouseIncome = 0; d.lastSpouseJob = "";
        if (typeof say === "function") say("Without my spouse's income, household expenses hit my budget hard.");
        if (typeof notice === "function") notice("Budget Hit", "You lost your spouse's income. Household expenses now come out of your own money.", null, !0);
      }
      return;
    }
    const job = spouseJob(sp);
    const pay = spousePay(sp) * (d.agreement === "shared" ? 0.5 : d.agreement === "all" ? 1 : 0);
    if (d.lastSpouseJob && !job) {
      if (typeof say === "function") say("My spouse lost their job, so their contribution to the household stopped.");
      if (typeof notice === "function") notice("Spouse Job Loss", "Your spouse lost their job. The household budget takes the hit.", null, !0);
    }
    if (pay > 0) {
      state.money = (state.money || 0) + pay;
      d.lastSpouseIncome = pay;
      if (typeof say === "function") say(`My spouse contributed ${money(pay)} to household expenses.`);
      if (typeof renderStats === "function") renderStats();
    } else d.lastSpouseIncome = 0;
    d.lastSpouseJob = job;
  }
  function open() {
    if (typeof sList === "undefined" || !sList) return;
    const d = S(); if (!d) return;
    if (typeof sTitle !== "undefined") sTitle.textContent = "FAMILY & LIFE";
    if (typeof sSub !== "undefined") sSub.style.display = "none";
    if (typeof sBack !== "undefined") { sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹"; sBack.onclick = () => { try { openActivities(); } catch {} }; }
    const sp = state.spouse && !state.spouse.dead ? state.spouse : null;
    const ks = kids();
    sList.innerHTML =
      `<div class="sec">Spouse income</div>` +
      (sp
        ? `<div class="row dis"><div class="t"><b>${esc(sp.first || "Spouse")} · ${esc(spouseJob(sp) || "Unemployed")}</b><span>Contribution ${money(d.lastSpouseIncome || 0)}/year · Agreement: ${d.agreement === "all" ? "all income shared" : d.agreement === "shared" ? "half income shared" : "separate money"}</span></div></div>` +
          `<div class="row" data-a="agree"><div class="t"><b>Change Money Agreement</b><span>Shared half, all income, or separate</span></div></div>`
        : `<div class="row dis"><div class="t"><b>No spouse</b><span>Spouse income helps pay household expenses when married.</span></div></div>`) +
      `<div class="sec">Children (${ks.length})</div>` +
      (ks.length ? ks.map((k, i) => `<div class="row" data-k="${i}"><img src="emoji/1f476.png"><div class="t"><b>${esc(k.first || "Child")} · age ${kidAge(k)}</b><span>Relationship ${k.rel ?? 50}${d.kidsCollege[k.first] ? " · College: " + d.kidsCollege[k.first] : ""}</span></div></div>`).join("") : `<div class="row dis"><div class="t"><b>No children</b><span></span></div></div>`) +
      `<div class="sec">Divorce & custody</div>` +
      (sp ? `<div class="row" data-a="divorce"><div class="t"><b>Divorce with Custody Battle</b><span>Lawyers, custody and support</span></div></div>` : `<div class="row dis"><div class="t"><b>Not married</b><span>Custody battles apply after divorce.</span></div></div>`) +
      `<div class="sec">Job relocation</div>` +
      `<div class="row" data-a="relocate"><div class="t"><b>Ask About Job Relocation</b><span>Some jobs require moving. Accept or decline.</span></div></div>`;
    sList.querySelectorAll("[data-k]").forEach((el) => (el.onclick = () => kidCard(ks[+el.dataset.k])));
    sList.querySelectorAll("[data-a]").forEach((el) => (el.onclick = () => action(el.dataset.a)));
    sList.scrollTop = 0;
  }
  function action(a) {
    const d = S();
    if (a === "agree") return agreementCard(open, state.spouse, true);
    if (a === "divorce") return divorceCard();
    if (a === "relocate") return relocationCard(open);
  }
  function chooseCustody(k, back) {
    const go = typeof back === "function" ? back : open;
    const ex = state.exSpouse;
    const meRel = k.rel ?? 50, exRel = k.relOther ?? 40;
    if (!ex && !state.divorced) { if (typeof notice === "function") notice("Living together", "Your child lives with both parents right now.", go, !1); return; }
    if (meRel >= exRel) { k.livesWith = "me"; if (typeof say === "function") say(`${k.first} chose to live with me.`); }
    else { k.livesWith = "other"; if (typeof say === "function") say(`${k.first} chose to live with my ex.`); }
    if (typeof notice === "function") notice("Custody Choice", `${esc(k.first)} chose to live with ${meRel >= exRel ? "you" : "your ex"} (relationship ${meRel} vs ${exRel}).`, go, !1);
  }
  function kidCard(k) {
    if (!k) return open();
    const d = S();
    if (typeof sTitle !== "undefined") sTitle.textContent = `${k.first || "Child"}`.toUpperCase();
    sList.innerHTML = `<div class="row dis"><img src="emoji/1f476.png"><div class="t"><b>${esc(k.first)} · age ${kidAge(k)}</b><span>Relationship ${k.rel ?? 50}</span></div></div>` +
      (kidAge(k) >= 18 && !d.kidsCollege[k.first] ? `<div class="row" data-a="college"><div class="t"><b>College</b><span>Ask your kid to ask the other parent to pay, or pay yourself</span></div></div>` : "") +
      (kidAge(k) >= 12 ? `<div class="row" data-a="choose"><div class="t"><b>Ask Who They Want to Live With</b><span>Older kids choose a parent based on relationship</span></div></div>` : "");
    const col = sList.querySelector("[data-a='college']");
    if (col) col.onclick = () => collegeCard(k);
    const ch = sList.querySelector("[data-a='choose']");
    if (ch) ch.onclick = () => chooseCustody(k, open);
    if (typeof sBack !== "undefined") sBack.onclick = open;
    sList.scrollTop = 0;
  }
  function collegeCard(k, back) {
    const d = S(), cost = ri(8000, 25000);
    const go = typeof back === "function" ? back : open;
    const doneBack = () => { if (typeof back === "function") go(); else kidCard(k); };
    if (typeof sTitle !== "undefined") sTitle.textContent = "COLLEGE";
    sList.innerHTML = `<div class="sec">${esc(k.first)} · Cost ${money(cost)}/year</div>` +
      `<div class="row" data-a="ask"><div class="t"><b>Tell Your Kid to Ask the Other Parent</b><span>They can accept, refuse or split the cost</span></div></div>` +
      `<div class="row" data-a="pay"><div class="t"><b>Pay It Yourself</b><span>${money(cost)}</span></div></div>` +
      `<div class="row" data-a="skip"><div class="t"><b>No College</b><span>Skip college for now</span></div></div>`;
    sList.querySelectorAll("[data-a]").forEach((el) => (el.onclick = () => {
      const a = el.dataset.a;
      if (a === "ask") {
        const roll = Math.random();
        if (roll < 0.4) { d.kidsCollege[k.first] = "other parent pays"; k.rel = Math.min(100, (k.rel || 50) + 4); if (typeof say === "function") say("My kid's other parent agreed to pay for college."); if (typeof notice === "function") notice("Accepted", "The other parent agreed to pay for college.", go, !1); }
        else if (roll < 0.7) { d.kidsCollege[k.first] = "costs split"; const half = Math.round(cost / 2); if ((state.money || 0) >= half) state.money -= half; else state.money = 0; k.rel = Math.min(100, (k.rel || 50) + 2); if (typeof renderStats === "function") renderStats(); if (typeof say === "function") say(`The other parent agreed to split college costs; I paid ${money(half)}.`); if (typeof notice === "function") notice("Split", `The cost is split. You paid ${money(half)}.`, go, !1); }
        else { k.rel = Math.max(0, (k.rel || 50) - 6); if (typeof say === "function") say("My kid's other parent refused to pay for college."); if (typeof notice === "function") notice("Refused", "The other parent refused to pay.", go, !0); }
        return;
      }
      if (a === "pay") {
        if ((state.money || 0) < cost) { if (typeof notice === "function") notice("No money", `You need ${money(cost)}.`, go, !0); return; }
        state.money -= cost; d.kidsCollege[k.first] = "you pay"; k.rel = Math.min(100, (k.rel || 50) + 6);
        if (typeof renderStats === "function") renderStats();
        if (typeof say === "function") say(`I paid ${money(cost)} for ${k.first}'s college.`);
        go(); return;
      }
      d.kidsCollege[k.first] = "skipped"; k.rel = Math.max(0, (k.rel || 50) - 3); go();
    }));
    if (typeof sBack !== "undefined") sBack.onclick = doneBack;
    sList.scrollTop = 0;
  }
  function divorceCard(back) {
    const go = typeof back === "function" ? back : open;
    if (typeof sTitle !== "undefined") sTitle.textContent = "DIVORCE & CUSTODY";
    const sp = state.spouse;
    sList.innerHTML = `<div class="sec">Divorce from ${esc(sp.first || "spouse")} · Custody battle</div>` +
      `<div class="row" data-a="cheap"><div class="t"><b>Hire a Cheap Lawyer (${money(1500)})</b><span>Lower chance of full custody</span></div></div>` +
      `<div class="row" data-a="good"><div class="t"><b>Hire a Good Lawyer (${money(8000)})</b><span>Better custody and support odds</span></div></div>` +
      `<div class="row" data-a="top"><div class="t"><b>Hire a Top Lawyer (${money(25000)})</b><span>Best odds</span></div></div>` +
      `<div class="row" data-a="back"><div class="t"><b>Cancel</b><span>Stay married for now</span></div></div>`;
    sList.querySelectorAll("[data-a]").forEach((el) => (el.onclick = () => {
      if (el.dataset.a === "back") return go();
      const fee = el.dataset.a === "cheap" ? 1500 : el.dataset.a === "good" ? 8000 : 25000;
      if ((state.money || 0) < fee) { if (typeof notice === "function") notice("No money", `You need ${money(fee)} for that lawyer.`, () => divorceCard(back), !0); return; }
      state.money -= fee;
      const win = Math.random() < (el.dataset.a === "cheap" ? 0.35 : el.dataset.a === "good" ? 0.6 : 0.8);
      const ks = kids();
      ks.forEach((k) => {
        if (kidAge(k) >= 12) { k.livesWith = (k.rel ?? 50) >= (k.relOther ?? 40) ? "me" : "other"; }
        else k.livesWith = win ? "me" : "other";
        k.relOther = k.relOther ?? ri(25, 65);
      });
      state.exSpouse = sp; state.divorced = true; state.spouse = null; state.married = false;
      if (typeof renderStats === "function") renderStats();
      if (typeof say === "function") say(`I divorced ${sp.first || "my spouse"} after a custody battle.`);
      if (typeof notice === "function") notice("Divorced", `The custody battle is over. You ${win ? "won" : "lost"} primary custody.<br>Older kids chose their parent based on relationship.`, go, !0);
    }));
    if (typeof sBack !== "undefined") sBack.onclick = go;
    sList.scrollTop = 0;
  }
  function relocateAccept(city, done) {
    const go = typeof done === "function" ? done : null;
    if (state.home && state.home.owned) { state.home.rented = true; state.home.sold = true; state.money = (state.money || 0) + Math.round((state.home.value || 100000) * 0.6); }
    state.relocated = city;
    if (state.spouse) state.spouse.rel = Math.max(0, (state.spouse.rel || 50) - ri(5, 15));
    ((state.family) || []).forEach((f) => { if (f && !f.dead) f.rel = Math.max(0, (f.rel || 50) - ri(2, 8)); });
    if (typeof renderStats === "function") renderStats();
    if (typeof say === "function") say(`I accepted a job relocation to ${city}. My family had to adjust.`);
    if (typeof notice === "function") notice("Relocated", `You moved to ${city}. Home sold or rented and family relationships dropped.`, go, !1);
    else if (go) go();
  }
  function relocateDecline(done) {
    const go = typeof done === "function" ? done : null;
    if (Math.random() < 0.45) {
      state.job = null;
      if (typeof say === "function") say("I declined the relocation and lost my job.");
      if (typeof notice === "function") notice("Job Lost", "You declined the relocation and lost your job.", go, !0);
      else if (go) go();
    } else {
      if (typeof say === "function") say("I declined the relocation and kept my job, but a promotion is unlikely.");
      state.promotionBlocked = state.age;
      if (typeof notice === "function") notice("Declined", "You kept your job, but promotion is on hold.", go, !1);
      else if (go) go();
    }
  }
  function relocationCard(back) {
    const go = typeof back === "function" ? back : null;
    if (!state.job) {
      if (typeof notice === "function") notice("Job Relocation", "Relocation offers apply to some jobs.", go, !1);
      return;
    }
    const info = relocationInfo(state.job);
    if (!info.ok) {
      if (typeof notice === "function") notice("No Relocation Needed", esc(info.reason), go, !1);
      return;
    }
    const city = pick(["another city", "another state", "another country"]);
    // Event-style card: same look and flow as other in-game events (choices + Surprise me!).
    if (typeof jCard === "function") {
      try {
        jCard({
          tag: "Family & Life",
          iconSrc: "emoji/1f30e.png",
          title: "Job Relocation Offer",
          lead: `Your job as <b>${esc(info.title)}</b>${info.sector ? ` (${esc(info.sector)})` : ""} requires moving to <b>${city}</b>.<br>${esc(info.reason)}`,
          rows: [
            ["Your job", `${esc(info.title)}${info.sector ? ` · ${esc(info.sector)}` : ""}`],
            ["Relocation", `Move to ${city}`],
            ["If you decline", "You may lose the job or a promotion"],
          ],
          choices: [
            ["Accept the Move", () => relocateAccept(city, go), "green"],
            ["Decline", () => relocateDecline(go), "gray"],
          ],
          surprise: !0,
        });
        return;
      } catch (e) { console.warn("[family-life]", e); }
    }
    // Fallback when the event card is not available: render in the list screen.
    if (typeof sTitle !== "undefined") sTitle.textContent = "JOB RELOCATION";
    sList.innerHTML = `<div class="sec">Your job as ${esc(info.title)} requires moving to ${city}.</div>` +
      `<div class="row dis"><div class="t"><b>Why</b><span>${esc(info.reason)}</span></div></div>` +
      `<div class="row" data-a="accept"><div class="t"><b>Accept the Move</b><span>Sell or rent your home; family reacts</span></div></div>` +
      `<div class="row" data-a="decline"><div class="t"><b>Decline</b><span>Risk losing the job or a promotion</span></div></div>`;
    sList.querySelectorAll("[data-a]").forEach((el) => (el.onclick = () => {
      if (el.dataset.a === "accept") relocateAccept(city, go || open);
      else relocateDecline(go || open);
    }));
    if (typeof sBack !== "undefined") sBack.onclick = go || open;
    sList.scrollTop = 0;
  }
  function funeralAbroad(rel, place) {
    const d = S();
    const cost = ri(600, 2200);
    if (typeof sTitle !== "undefined") sTitle.textContent = "FUNERAL ABROAD";
    if (typeof sList === "undefined" || !sList) return;
    sList.innerHTML = `<div class="sec">${esc(rel.title || "Relative")} ${esc(rel.name || rel.first || "")} died in ${esc(place)}.</div>` +
      `<div class="row" data-a="fly"><div class="t"><b>Fly Back (${money(cost)})</b><span>Attend in person</span></div></div>` +
      `<div class="row" data-a="online"><div class="t"><b>Watch Online</b><span>Free. Participate remotely.</span></div></div>` +
      `<div class="row" data-a="skip"><div class="t"><b>Skip It</b><span>Relationships drop</span></div></div>`;
    sList.querySelectorAll("[data-a]").forEach((el) => (el.onclick = () => {
      const a = el.dataset.a;
      if (a === "fly") {
        if ((state.money || 0) < cost) { if (typeof notice === "function") notice("No money", `You need ${money(cost)} to fly back.`, open, !0); return; }
        state.money -= cost; state.stats.Happiness = Math.max(0, (state.stats.Happiness || 50) - 2);
        if (typeof renderStats === "function") renderStats();
        if (typeof say === "function") say(`I flew back for the funeral of my ${rel.title || "relative"}.`);
      } else if (a === "online") {
        if (typeof say === "function") say(`I watched the funeral of my ${rel.title || "relative"} online.`);
      } else {
        ((state.family) || []).forEach((f) => { if (f && !f.dead) f.rel = Math.max(0, (f.rel || 50) - ri(3, 8)); });
        if (state.spouse) state.spouse.rel = Math.max(0, (state.spouse.rel || 50) - 4);
        if (typeof say === "function") say(`I skipped the funeral of my ${rel.title || "relative"}.`);
      }
      open();
    }));
    if (typeof sBack !== "undefined") sBack.onclick = open;
    sList.scrollTop = 0;
  }
  function flChev() { return typeof CHEV !== "undefined" && CHEV ? CHEV : "›"; }
  function agreementLabel(a) { return a === "all" ? "all income shared" : a === "shared" ? "half income shared" : "separate money"; }
  const agreementTitle = (a) => a === "all" ? "All Income Shared" : a === "shared" ? "Share Half of Income" : "Separate Money";
  function agreementCard(back, t, married) {
    const d = S(); if (!d) return;
    const go = typeof back === "function" ? back : open;
    const p = t || state.spouse || null;
    if (!p) {
      if (typeof notice === "function") notice("No partner", "Money agreements apply to a spouse or partner.", go, !1);
      return;
    }
    const isMarried = married != null ? married : !!(p.married || state.spouse === p);
    const rel = p.rel != null ? p.rel : 50;
    if (typeof sTitle !== "undefined") sTitle.textContent = "MONEY AGREEMENT";
    const opt = (v, desc) => d.agreement === v
      ? `<div class="row dis"><div class="t"><b>${agreementTitle(v)} · Current</b><span>${desc}</span></div></div>`
      : `<div class="row" data-a="set-${v}"><div class="t"><b>${agreementTitle(v)}</b><span>${desc}</span></div>${flChev()}</div>`;
    sList.innerHTML = `<div class="sec">${esc(p.first || "Partner")} · ${esc(spouseJob(p) || "Unemployed")} · Relationship ${rel}</div>` +
      `<div class="row dis"><div class="t"><b>Current: ${agreementLabel(d.agreement)}</b><span>${isMarried ? `Contribution ${money(d.lastSpouseIncome || 0)}/year` : "Takes effect after marriage"}</span></div></div>` +
      opt("shared", "Half of both incomes goes to the household.") +
      opt("all", "All income goes to the household.") +
      opt("separate", "Each person keeps their own money.") +
      `<div class="row" data-a="talk"><div class="t"><b>Discuss Finances</b><span>Talk about money. It can go well or turn into an argument.</span></div>${flChev()}</div>` +
      `<div class="row" data-a="back"><div class="t"><b>Back</b><span>Keep the current agreement</span></div></div>`;
    sList.querySelectorAll("[data-a]").forEach((el) => (el.onclick = () => {
      const a = el.dataset.a;
      if (a === "back") return go();
      if (a === "talk") return discussFinances(back, p, isMarried);
      negotiateAgreement(back, p, isMarried, a.slice(4));
    }));
    if (typeof sBack !== "undefined") sBack.onclick = go;
    sList.scrollTop = 0;
  }
  function negotiateChance(p, isMarried, target) {
    const trust = p.rel != null ? p.rel : 50;
    const theirPay = spousePay(p);
    const myPay = (state.job && Number(state.job.pay)) || 0;
    let chance = 0.5 + (trust - 50) / 250;
    if (target === "all") chance += theirPay > myPay ? -0.22 : 0.05;
    else if (target === "separate") chance += theirPay < 25000 ? -0.1 : 0.08;
    chance += isMarried ? 0.05 : -0.08;
    return Math.max(0.08, Math.min(0.92, chance));
  }
  function negotiateAgreement(back, t, married, target) {
    const d = S(); if (!d) return;
    const go = typeof back === "function" ? back : open;
    const p = t || state.spouse || null;
    if (!p) return go();
    const isMarried = married != null ? married : !!(p.married || state.spouse === p);
    const trust = p.rel != null ? p.rel : 50;
    const name = p.first || "Partner";
    const chance = negotiateChance(p, isMarried, target);
    const roll = Math.random();
    if (roll < chance) {
      d.agreement = target;
      p.rel = Math.min(100, trust + ri(2, 6));
      if (typeof say === "function") say(`${name} agreed to change our money agreement to ${agreementLabel(target)}.`);
      if (typeof notice === "function") notice("Agreement Accepted", `${esc(name)} agreed: ${agreementLabel(target)}.<br>Relationship improved.`, go, !1);
      return;
    }
    const canCounter = target !== "shared" && d.agreement !== "shared";
    if (roll < chance + 0.3 && canCounter) {
      p.rel = Math.max(0, trust - ri(1, 4));
      if (typeof say === "function") say(`${name} does not want that. We argued about money.`);
      return counterCard(back, p, isMarried);
    }
    if (roll < chance + 0.55) {
      const drop = ri(4, 9);
      p.rel = Math.max(0, trust - drop);
      if (typeof say === "function") say(`I asked ${name} to change our money agreement. We had an argument and nothing changed.`);
      if (typeof notice === "function") notice("Argument", `${esc(name)} refused to change the agreement. You had a money argument.<br>Relationship -${drop}.`, () => agreementCard(back, p, isMarried), !0);
      return;
    }
    const drop = ri(8, 15);
    p.rel = Math.max(0, trust - drop);
    if (typeof state !== "undefined" && state.stats) state.stats.Happiness = Math.max(0, (state.stats.Happiness || 50) - ri(1, 3));
    if (typeof renderStats === "function") renderStats();
    if (typeof say === "function") say(`${name} got angry and refused to talk about money anymore.`);
    if (typeof notice === "function") notice("Refused", `${esc(name)} refused flatly. The money argument got bad.<br>Relationship -${drop}.`, go, !0);
  }
  function counterCard(back, t, married) {
    const d = S(); if (!d) return;
    const go = typeof back === "function" ? back : open;
    const p = t || state.spouse || null;
    if (!p) return go();
    const isMarried = married != null ? married : !!(p.married || state.spouse === p);
    const name = p.first || "Partner";
    if (typeof sTitle !== "undefined") sTitle.textContent = "COUNTER-OFFER";
    sList.innerHTML = `<div class="sec">${esc(name)} does not accept that change.</div>` +
      `<div class="row" data-a="take"><div class="t"><b>Accept the Counter-Offer: ${agreementTitle("shared")}</b><span>Half of both incomes goes to the household</span></div></div>` +
      `<div class="row" data-a="push"><div class="t"><b>Keep Pushing for Your Deal</b><span>They can give in, or the argument gets worse</span></div></div>` +
      `<div class="row" data-a="drop"><div class="t"><b>Drop It</b><span>Keep the current agreement</span></div></div>`;
    sList.querySelectorAll("[data-a]").forEach((el) => (el.onclick = () => {
      const a = el.dataset.a;
      if (a === "drop") return go();
      const trust = p.rel != null ? p.rel : 50;
      if (a === "take") {
        d.agreement = "shared";
        p.rel = Math.min(100, trust + ri(2, 5));
        if (typeof say === "function") say(`I accepted ${name}'s counter-offer: half income shared.`);
        if (typeof notice === "function") notice("Counter-Offer Accepted", `You both agreed: ${agreementLabel("shared")}.<br>Relationship improved.`, go, !1);
        return;
      }
      if (Math.random() < 0.4) {
        d.agreement = "shared";
        p.rel = Math.max(0, trust - ri(1, 3));
        if (typeof say === "function") say(`${name} gave in, but we still argued.`);
        if (typeof notice === "function") notice("They Gave In", `${esc(name)} accepted half income shared after a long argument.`, go, !1);
      } else {
        const drop = ri(5, 12);
        p.rel = Math.max(0, trust - drop);
        if (typeof say === "function") say(`I pushed too hard. ${name} refused and the argument got worse.`);
        if (typeof notice === "function") notice("Refused", `${esc(name)} refused again and walked away from the talk.<br>Relationship -${drop}.`, go, !0);
      }
    }));
    if (typeof sBack !== "undefined") sBack.onclick = go;
    sList.scrollTop = 0;
  }
  function discussFinances(back, t, married) {
    const d = S(); if (!d) return;
    const go = typeof back === "function" ? back : open;
    const p = t || state.spouse || null;
    if (!p) return go();
    const isMarried = married != null ? married : !!(p.married || state.spouse === p);
    const trust = p.rel != null ? p.rel : 50;
    const name = p.first || "Partner";
    const chance = Math.max(0.2, Math.min(0.85, 0.5 + (trust - 50) / 200));
    if (Math.random() < chance) {
      const gain = ri(2, 6);
      p.rel = Math.min(100, trust + gain);
      const bonus = trust >= 65 ? ri(150, 900) : 0;
      if (bonus) { state.money = (state.money || 0) + bonus; if (typeof renderStats === "function") renderStats(); }
      if (typeof say === "function") say(`I talked with ${name} about money. We understand each other better.`);
      if (typeof notice === "function") notice("Good Talk", `${esc(name)} opened up about money.<br>Relationship +${gain}${bonus ? `.<br>You got ${money(bonus)} from a shared bonus` : ""}.`, go, !1);
    } else {
      const drop = ri(2, 6);
      p.rel = Math.max(0, trust - drop);
      if (typeof say === "function") say(`I talked with ${name} about money and it turned into an argument.`);
      if (typeof notice === "function") notice("Money Argument", `The money talk with ${esc(name)} turned into an argument.<br>Relationship -${drop}.`, go, !0);
    }
  }
  // [Relationships] Family & Life options live inside each relationship screen.
  function decorateLover(idx) {
    if (typeof sList === "undefined" || !sList || !state.lovers) return;
    const t = state.lovers[idx]; if (!t) return;
    if (sList.querySelector("[data-fl-sec='lover']")) return;
    const d = S();
    const married = !!(t.married || state.spouse === t);
    const job = spouseJob(t) || "Unemployed";
    const agr = agreementLabel(d.agreement);
    const html = `<div class="sec" data-fl-sec="lover">Family & Life</div>` +
      `<div class="row dis"><img src="emoji/1f46a.png"><div class="t"><b>${esc(t.first || "Partner")} · ${esc(job)}</b><span>${married ? `Contribution ${money(d.lastSpouseIncome || 0)}/year · Agreement: ${agr}` : `Agreement: ${agr}. Spouse income and divorce apply after marriage.`}</span></div></div>` +
      `<div class="row" data-fl="agree"><img src="rel/deal.png"><div class="t"><b>Change Money Agreement</b><span>Shared half, all income, or separate</span></div>${flChev()}</div>` +
      (married ? `<div class="row" data-fl="divorce"><img src="love/exes.png"><div class="t"><b>Divorce with Custody Battle</b><span>Lawyers, custody and support</span></div>${flChev()}</div>` : "");
    sList.insertAdjacentHTML("beforeend", html);
    const reopen = () => { try { window.openLover(idx); } catch {} };
    const ag = sList.querySelector('[data-fl="agree"]');
    if (ag) ag.onclick = () => agreementCard(reopen, t, married);
    const dv = sList.querySelector('[data-fl="divorce"]');
    if (dv) dv.onclick = () => divorceCard(reopen);
  }
  function decorateChild(e) {
    if (typeof sList === "undefined" || !sList || !state.family) return;
    const k = state.family[e];
    if (!k || k.kind !== "child" || sList.querySelector("[data-fl-sec='child']")) return;
    const d = S();
    const age = kidAge(k);
    const rows = [];
    if (age >= 18 && !d.kidsCollege[k.first]) rows.push(`<div class="row" data-fl="college"><div class="t"><b>College</b><span>Ask your kid to ask the other parent to pay, or pay yourself</span></div>${flChev()}</div>`);
    if (age >= 12) rows.push(`<div class="row" data-fl="choose"><div class="t"><b>Ask Who They Want to Live With</b><span>${k.livesWith === "me" ? "Currently lives with you" : k.livesWith === "other" ? "Currently lives with your ex" : "Older kids choose a parent based on relationship"}</span></div>${flChev()}</div>`);
    if (!rows.length) return;
    sList.insertAdjacentHTML("beforeend", `<div class="sec" data-fl-sec="child">Family & Life</div>` + rows.join(""));
    const reopen = () => { try { window.openChild(e); } catch {} };
    const col = sList.querySelector('[data-fl="college"]');
    if (col) col.onclick = () => collegeCard(k, reopen);
    const ch = sList.querySelector('[data-fl="choose"]');
    if (ch) ch.onclick = () => chooseCustody(k, reopen);
  }
  function decorateRelationships() {
    if (typeof sList === "undefined" || !sList || sList.querySelector("[data-fl-sec='rel']")) return;
    if (!/RELATIONSHIPS/i.test((typeof sTitle !== "undefined" && sTitle.textContent) || "")) return;
    sList.insertAdjacentHTML("beforeend", `<div class="sec" data-fl-sec="rel">Family & Life</div>` +
      `<div class="row" data-fl="relocate"><div class="t"><b>Ask About Job Relocation</b><span>Some jobs require moving. Accept or decline.</span></div>${flChev()}</div>`);
    const rel = sList.querySelector('[data-fl="relocate"]');
    if (rel) rel.onclick = () => relocationCard(() => { try { window.openRelationships(); } catch {} });
  }
  function installHooks() {
    const wrap = (name, after) => {
      const orig = window[name];
      if (typeof orig !== "function" || orig.__flFam) return;
      const w = function () {
        const r = orig.apply(this, arguments);
        try { after.apply(this, arguments); } catch (err) { console.warn("[family-life]", err); }
        return r;
      };
      w.__flFam = true;
      window[name] = w;
    };
    wrap("openLover", (idx) => decorateLover(+idx));
    wrap("openChild", (e) => decorateChild(+e));
    wrap("openRelationships", () => decorateRelationships());
  }
  function injectRow() {
    if (typeof sList === "undefined" || !sList || typeof state === "undefined") return;
    if (document.getElementById("flFamRow")) return;
    if (!/ACTIVIT/i.test((typeof sTitle !== "undefined" && sTitle.textContent) || "")) return;
    const html = `<div class="row" id="flFamRow"><img src="emoji/1f46a.png"><div class="t"><b>Family & Life</b><span>Spouse income, custody, kids' college, relocation and funerals abroad</span></div>${typeof CHEV !== "undefined" ? CHEV : "›"}</div>`;
    const sec = sList.querySelector(".sec");
    if (sec) sec.insertAdjacentHTML("afterend", html); else sList.insertAdjacentHTML("afterbegin", html);
    const row = document.getElementById("flFamRow");
    if (row) row.onclick = () => { try { if (typeof play === "function") play("choice"); } catch {} open(); };
  }
  let lastAge = null;
  function boot() {
    if (typeof openActivities !== "function" || typeof state === "undefined") return setTimeout(boot, 150);
    if (!openActivities.__flFam) {
      const orig = openActivities;
      const wrapped = function () { const r = orig.apply(this, arguments); try { injectRow(); } catch (e) { console.warn("[family-life]", e); } return r; };
      wrapped.__flFam = true;
      openActivities = wrapped;
    }
    lastAge = state.age;
    installHooks();
    setInterval(() => {
      try {
        if (!state || lastAge === null) { if (state) lastAge = state.age; return; }
        if (state.age === lastAge) return;
        lastAge = state.age;
        yearly();
        // Check for family member deaths abroad
        const d = S();
        ((state.family) || []).forEach((f, i) => {
          if (!f || !f.dead) return;
          const key = `${i}:${f.first}:${f.last}`;
          if (d.funeralsSeen.includes(key)) return;
          d.funeralsSeen.push(key);
          if (state.country && f.country && f.country !== state.country && !d.funeralOpen) {
            d.funeralOpen = true;
            const r = { first: f.first, last: f.last, title: f.kind || "Relative", name: `${f.first || ""} ${f.last || ""}`.trim() };
            const openFn = () => { d.funeralOpen = false; funeralAbroad(r, f.country); };
            if (typeof queuePopup === "function") { try { queuePopup(openFn); } catch {} } else setTimeout(openFn, 200);
          }
        });
        // Spontaneous relocation offer, shown as a normal random event.
        if (state.job && relocationInfo(state.job).ok && Math.random() < 0.12 && d.relocationAskedAge !== state.age) {
          d.relocationAskedAge = state.age;
          if (typeof queuePopup === "function") { try { queuePopup(() => relocationCard()); } catch { relocationCard(); } }
          else relocationCard();
        }
      } catch {}
    }, 1200);
  }
  boot();
  window.FL_FAMILY_LIFE = { open, state: S, yearly, kids, divorceCard, relocationCard, relocationInfo, relocationEligible, RELOCATION_SECTORS, funeralAbroad, decorateLover, decorateChild, decorateRelationships, agreementCard, negotiateAgreement, discussFinances };
})();
