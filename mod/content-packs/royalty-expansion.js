/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.
*/
/* [mod] Royalty Expansion (royalty-expansion.js): title progression from commoner to knight, baron,
 * viscount, count/earl, marquess, duke, prince/princess and unique king/queen; public approval,
 * yearly duties, court events, a 350-year legacy and a visible dynasty tree. Wraps the existing
 * Royalty screen (scripts/core/31-royalty-and-property.js) and keeps state.royal intact.
 * State: state.royalExpansion (JSON only). API: window.FL_ROYALTY_EXP */
(() => {
  "use strict";
  if (window.FL_ROYALTY_EXP) return;
  const E = (c) => `emoji/${c}.png`;
  const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const rnd = () => Math.random();
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const chance = (p) => rnd() < p;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const moneyFmt = (n) => (typeof window.usd === "function" ? window.usd(Math.round(n)) : "$" + Math.round(n).toLocaleString("en-US"));
  const yearNow = () => (state.birthYear || 2000) + (state.age || 0);
  const gender = () => { try { return (typeof PG === "function" ? PG() : state.gender) === "f" ? "f" : "m"; } catch (e) { return "m"; } };
  const rankData = (k) => (typeof ROY_RANKS !== "undefined" && ROY_RANKS[k]) || null;
  const order = () => (typeof ROY_ORDER !== "undefined" ? ROY_ORDER : ["knight", "baron", "viscount", "earl", "marquess", "duke", "prince", "monarch"]);
  const LABEL = { knight: "Knight / Dame", baron: "Baron / Baroness", viscount: "Viscount / Viscountess", earl: "Earl / Countess", marquess: "Marquess / Marchioness", duke: "Duke / Duchess", prince: "Prince / Princess", monarch: "King / Queen" };
  const REQUIRE = {
    knight: { respect: 40, fame: 30, approval: 40, years: 1 },
    baron: { respect: 52, fame: 50, approval: 45, years: 2 },
    viscount: { respect: 60, fame: 58, approval: 50, years: 3 },
    earl: { respect: 66, fame: 64, approval: 55, years: 4 },
    marquess: { respect: 72, fame: 70, approval: 60, years: 5 },
    duke: { respect: 80, fame: 78, approval: 66, years: 6 },
    prince: { respect: 88, fame: 86, approval: 72, years: 7 },
    monarch: { respect: 94, fame: 94, approval: 78, years: 8 },
  };
  const DUTIES = [
    { id: "hospital", t: "Visit a children's hospital", icon: E("1f3e5"), approval: 5, respect: 2, fame: 2, cost: 0, desc: "Spend the day with patients and staff." },
    { id: "parade", t: "Lead a military parade", icon: E("1f396-fe0f"), approval: 4, respect: 4, fame: 2, cost: 1000, desc: "Tradition and ceremony in front of the nation." },
    { id: "charity", t: "Host a charity gala", icon: E("1f381"), approval: 6, respect: 2, fame: 3, cost: 5000, desc: "Raise money for a public cause." },
    { id: "parliament", t: "Address parliament", icon: E("1f3db-fe0f"), approval: 3, respect: 3, fame: 1, cost: 0, desc: "Make the case for a law or reform." },
    { id: "citizens", t: "Meet ordinary citizens", icon: E("1f91d"), approval: 5, respect: 1, fame: 1, cost: 0, desc: "Listen to complaints and promises." },
    { id: "service", t: "Royal service / local duty", icon: E("2696-fe0f"), approval: 3, respect: 6, fame: 1, cost: 0, desc: "Earn respect and work toward a knighthood." },
  ];
  const EVENTS = [
    { id: "scandal", t: "Palace scandal", l: "A tabloid prints a story about your private life and the palace is silent.", choices: [
      ["Apologize publicly", { approval: 2, respect: -1 }, "The apology cools the story."],
      ["Deny everything", { approval: -4, respect: 2 }, "Your denial divides the country."],
      ["Ignore the press", { approval: -2, respect: 1 }, "The story burns out slowly."],
    ] },
    { id: "protest", t: "Street protest", l: "Crowds gather outside the palace gates demanding reform.", choices: [
      ["Meet the protesters", { approval: 5, respect: -1 }, "You listen to the crowd."],
      ["Send the guards", { approval: -6, respect: 3 }, "Order is restored, but people remember."],
      ["Announce reforms", { approval: 4, respect: 1 }, "A commission is promised."],
    ] },
    { id: "foreign", t: "Foreign royal visit", l: "A royal delegation arrives from another kingdom. A political marriage is hinted.", choices: [
      ["Host a state banquet", { approval: 3, respect: 3, cost: 8000 }, "The alliance grows stronger."],
      ["Keep it brief", { approval: 1, respect: 1 }, "Polite but distant."],
      ["Refuse the visit", { approval: -3, respect: -2 }, "Diplomats are insulted."],
    ] },
    { id: "heir", t: "Heir and succession", l: "The court asks who will carry the bloodline and the crown.", choices: [
      ["Name an heir", { approval: 2, respect: 2 }, "The succession is clear."],
      ["Leave it open", { approval: -1, respect: 1 }, "Rumours fill the court."],
      ["Marry for alliance", { approval: 3, respect: 3 }, "A political match is discussed."],
    ] },
    { id: "disaster", t: "National disaster", l: "Floods hit the provinces. The country looks to the crown.", choices: [
      ["Fund relief from the estate", { approval: 8, respect: 3, cost: 15000 }, "Your money and presence help."],
      ["Make a speech only", { approval: 1, respect: 0 }, "Words without help."],
      ["Do nothing", { approval: -7, respect: -3 }, "The country is furious."],
    ] },
  ];

  function XS() {
    if (!state.royalExpansion || typeof state.royalExpansion !== "object") {
      state.royalExpansion = {
        v: 1, approval: 50, startedYear: yearNow(), legacySpan: 350, legacyEnd: yearNow() + 350,
        line: [], court: { king: null, queen: null }, yr: { age: -1, dutyAge: -1, petitionAge: -1, eventAge: -1 },
      };
    }
    const x = state.royalExpansion;
    if (!x.court) x.court = { king: null, queen: null };
    if (!Array.isArray(x.line)) x.line = [];
    if (!x.yr) x.yr = { age: -1, dutyAge: -1, petitionAge: -1, eventAge: -1 };
    if (!x.legacySpan || x.legacySpan < 300 || x.legacySpan > 400) x.legacySpan = 350;
    if (!x.legacyEnd) x.legacyEnd = (x.startedYear || yearNow()) + x.legacySpan;
    return x;
  }
  const isRoyal = () => !!(state.royal && !state.royal.abdicated);
  function progress() {
    if (!isRoyal()) return 0;
    const i = order().indexOf(state.royal.rank);
    return i < 0 ? 0 : i + 1;
  }
  function currentRankKey() { return isRoyal() ? state.royal.rank : null; }
  function rankName(key) {
    const d = rankData(key);
    if (!d) return key || "Commoner";
    return gender() === "f" ? d.f : d.m;
  }
  function nextKey() {
    const p = progress();
    const o = order();
    return p >= o.length ? null : o[p];
  }
  function titleFor(key) {
    const d = rankData(key), g = gender();
    if (!d) return "Commoner";
    const base = g === "f" ? d.f : d.m;
    return base;
  }
  function makeRoyal(key) {
    const d = rankData(key) || rankData("knight");
    const places = ["Northgate", "Rivermark", "Alden", "Valemont", "Kingsport", "Highfell"];
    const place = pick(places);
    return {
      rank: key, place, title: `${titleFor(key)} of ${place}`, respect: 55, honorific: key === "monarch" ? "Your majesty" : "Your excellency",
      acquired: "Royal Service", years: 0, salary: Math.round((d ? d.pay : 50000) * (0.9 + rnd() * 0.2)),
      estate: `${pick(places)} ${key === "monarch" ? "Palace" : pick(["Castle", "Manor", "Hall", "House"])}`,
      activeAt: -1, lawAt: -1, celebAt: -1, svcAt: -1, svcN: 0, abdicated: false, honorificPick: "",
    };
  }
  function canPromote() {
    const x = XS(), nk = nextKey();
    if (!nk) return { ok: false, why: "You already hold the highest title." };
    if (!isRoyal() && state.age < 18) return { ok: false, why: "You must be 18 to enter royal service." };
    if (x.yr.petitionAge === state.age) return { ok: false, why: "You already petitioned this year." };
    const req = REQUIRE[nk];
    if (!req) return { ok: false, why: "No requirement data." };
    const respect = isRoyal() ? state.royal.respect : 0;
    const yrs = isRoyal() ? state.royal.years : 0;
    const fame = (state.art && state.art.fameOn && Number(state.art.fame)) || 0;
    const checks = [
      ["Respect", respect, req.respect], ["Fame", fame, req.fame], ["Public approval", x.approval, req.approval], ["Years in service", yrs, req.years],
    ];
    const missing = checks.filter(([, have, need]) => have < need);
    if (nk === "monarch") {
      const g = gender();
      if (g === "m" && x.court.king) return { ok: false, why: `A King already reigns (${x.court.king}). Only one King is allowed.` };
      if (g === "f" && x.court.queen) return { ok: false, why: `A Queen already reigns (${x.court.queen}). Only one Queen is allowed.` };
    }
    return { ok: missing.length === 0, next: nk, missing, checks, req };
  }
  function promote(force) {
    const x = XS(), c = canPromoteFull();
    if (!c.ok) return { ok: false, why: c.why || "You do not meet the requirements yet.", missing: c.missing || [] };
    const nk = c.next;
    x.yr.petitionAge = state.age;
    if (!isRoyal()) {
      if (nk !== "knight") return { ok: false, why: "You must be knighted first." };
      state.royal = makeRoyal("knight");
    } else {
      const r = state.royal;
      const d = rankData(nk);
      r.rank = nk; r.title = `${titleFor(nk)} of ${r.place || "the Realm"}`;
      r.salary = Math.round((d ? d.pay : r.salary) * (0.9 + rnd() * 0.2));
      r.acquired = "Promotion";
    }
    const r = state.royal;
    if (nk === "monarch") {
      const g = gender();
      const slot = g === "f" ? "queen" : "king";
      if (x.court[slot]) { // unique guard: give the title back
        return { ok: false, why: `A ${slot === "king" ? "King" : "Queen"} already reigns.` };
      }
      x.court[slot] = `${state.first || "The ruler"} ${state.last || (typeof SURNAME !== "undefined" ? SURNAME : "")}`.trim();
    }
    x.line.push({ year: yearNow(), age: state.age, name: `${state.first || "Ruler"} ${state.last || ""}`.trim(), rank: nk, title: r.title, approval: x.approval });
    if (x.line.length > 60) x.line.shift();
    try { if (typeof renderStats === "function") renderStats(); if (typeof saveLife === "function") saveLife(); } catch (e) {}
    return { ok: true, rank: nk, title: r.title, salary: r.salary, unique: nk === "monarch" ? `${gender() === "f" ? "Queen" : "King"} is now unique: ${x.court[gender() === "f" ? "queen" : "king"]}` : null };
  }
  function admitCommoner() {
    const x = XS();
    x.active = true;
    if (x.yr.dutyAge === state.age) return { ok: false, why: "You already did a royal duty this year." };
    x.yr.dutyAge = state.age;
    x.approval = clamp(x.approval + 4, 0, 100);
    if (isRoyal()) state.royal.respect = clamp(state.royal.respect + 3, 0, 100);
    else {
      // commoner service builds respect/fame in the expansion state
      x.commonerRespect = clamp((x.commonerRespect || 0) + 6, 0, 100);
      x.commonerYears = (x.commonerYears || 0) + 1;
      x.approval = clamp(x.approval + 1, 0, 100);
    }
    return { ok: true, approval: x.approval, respect: isRoyal() ? state.royal.respect : x.commonerRespect || 0 };
  }
  function commonerRespect() { const x = XS(); return x.commonerRespect || 0; }
  function canPromoteFull() {
    if (!isRoyal()) {
      const x = XS(), req = REQUIRE.knight;
      if (state.age < 18) return { ok: false, next: "knight", why: "You must be 18 to enter royal service.", missing: [], checks: [] };
      const haveR = commonerRespect();
      const fame = (state.art && state.art.fameOn && Number(state.art.fame)) || 0;
      const yrs = x.commonerYears || 0;
      const checks = [["Respect", haveR, req.respect], ["Fame", fame, req.fame], ["Public approval", x.approval, req.approval], ["Years in service", yrs, req.years]];
      const missing = checks.filter(([, have, need]) => have < need);
      return { ok: missing.length === 0, next: "knight", missing, checks, req, respect: haveR };
    }
    return canPromote();
  }
  function doDuty(id) {
    const x = XS(), d = DUTIES.find((z) => z.id === id);
    if (!d) return { ok: false };
    if (!isRoyal() && id !== "service") return { ok: false, why: "Only titled royals can perform official duties." };
    if (x.yr.dutyAge === state.age) return { ok: false, why: "You already did a duty this year." };
    if (d.cost && (Number(state.money) || 0) < d.cost) return { ok: false, why: "Not enough money for that duty." };
    x.yr.dutyAge = state.age;
    if (d.cost) state.money = (Number(state.money) || 0) - d.cost;
    x.approval = clamp(x.approval + (d.approval || 0), 0, 100);
    if (isRoyal()) {
      state.royal.respect = clamp(state.royal.respect + (d.respect || 0), 0, 100);
      state.royal.years = (state.royal.years || 0) + 0;
    } else if (id === "service") { x.commonerRespect = clamp((x.commonerRespect || 0) + 14, 0, 100); x.commonerYears = (x.commonerYears || 0) + 1; }
    try {
      if (state.art) { state.art.fameOn = state.art.fameOn || (d.fame > 0); if (state.art.fameOn) state.art.fame = clamp((Number(state.art.fame) || 0) + (d.fame || 0), 0, 100); }
      if (typeof renderStats === "function") renderStats(); if (typeof saveLife === "function") saveLife();
    } catch (e) {}
    return { ok: true, approval: x.approval, respect: isRoyal() ? state.royal.respect : (x.commonerRespect || 0), cost: d.cost || 0 };
  }
  function fireEvent(id) {
    const x = XS();
    const ev = EVENTS.find((e) => e.id === id) || pick(EVENTS);
    const show = () => {
      if (typeof jCard !== "function") return;
      jCard({
        tag: "Royal Court", iconSrc: "royal/crest.png", title: ev.t, lead: ev.l,
        rows: [["Public approval", `${x.approval}%`]],
        choices: ev.choices.map(([label, fx, text]) => [label, () => {
          let cost = fx.cost || 0;
          if (cost && (Number(state.money) || 0) < cost) { cost = 0; }
          if (cost) state.money -= cost;
          x.approval = clamp(x.approval + (fx.approval || 0), 0, 100);
          if (isRoyal()) state.royal.respect = clamp(state.royal.respect + (fx.respect || 0), 0, 100);
          try { if (typeof renderStats === "function") renderStats(); if (typeof saveLife === "function") saveLife(); } catch (e) {}
          if (typeof jCard === "function") jCard({ tag: "Royal Court", iconSrc: "royal/crest.png", title: ev.t, lead: `${text}<br><br>Public approval: <b>${x.approval}%</b>${cost ? `<br>Spent ${moneyFmt(cost)}.` : ""}`, rows: [], choices: [["Continue", () => open()]] });
        }]),
      });
    };
    if (typeof queuePopup === "function") queuePopup(show); else show();
    x.yr.eventAge = state.age;
    return ev.id;
  }
  function show(title, back) {
    if (typeof sList === "undefined" || typeof screen === "undefined") return false;
    try { if (typeof syncProfile === "function") syncProfile(); } catch (e) {}
    sTitle.textContent = title;
    if (typeof sSub !== "undefined") sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹";
    sBack.onclick = back || (() => { try { if (typeof openActivities === "function") openActivities(); else screen.classList.remove("open"); } catch (e) { screen.classList.remove("open"); } });
    screen.classList.add("open");
    sList.scrollTop = 0;
    return true;
  }
  function open() {
    XS();
    if (state.prison) { if (typeof notice === "function") return notice("Royal Court", "You cannot run royal duties from prison.", null, !0); return; }
    if (!show("ROYAL COURT", () => { try { if (typeof openActivities === "function") openActivities(); else screen.classList.remove("open"); } catch (e) { screen.classList.remove("open"); } })) return;
    const x = XS(), r = isRoyal() ? state.royal : null;
    const p = progress(), nk = nextKey();
    const title = r ? r.title : "Commoner";
    const respect = r ? r.respect : commonerRespect();
    const fame = (state.art && state.art.fameOn && Number(state.art.fame)) || 0;
    const nextTxt = nk ? `${LABEL[nk]} — needs respect ${REQUIRE[nk].respect}, fame ${REQUIRE[nk].fame}, approval ${REQUIRE[nk].approval}, years ${REQUIRE[nk].years}` : "Highest title reached";
    const legEnd = x.legacyEnd, legNow = yearNow();
    sList.innerHTML =
      `<div class="sec">${esc(title)} · ${r ? "Royal" : "Commoner"}</div>` +
      `<div class="row" id="ryInfo"><img src="${r ? rankData(r.rank).ico : "royal/crest.png"}" alt=""><div class="t"><b>${esc(title)}</b><span>Respect ${respect} · Fame ${fame} · Public approval ${x.approval}% · Salary ${r ? moneyFmt(r.salary) : "none"}</span></div></div>` +
      `<div class="sec">Rules & Progress</div>` +
      `<div class="row" id="ryProgress"><img src="royal/crown.png" alt=""><div class="t"><b>${p}/${order().length} titles</b><span>${esc(nextTxt)}</span></div></div>` +
      `<div class="row" id="ryPetition"><img src="royal/crest.png" alt=""><div class="t"><b>${nk ? "Petition for " + esc(LABEL[nk]) : "No higher title"}</b><span>${nk ? (canPromoteFull().ok ? "Requirements met — petition the crown" : "Missing requirements — see details") : "You hold the highest rank"}</span></div></div>` +
      `<div class="sec">Duties & Court</div>` +
      `<div class="row" id="ryDuties"><img src="emoji/2696-fe0f.png" alt=""><div class="t"><b>Royal Duties</b><span>Public events that raise approval and respect${x.yr.dutyAge === state.age ? " · done this year" : ""}</span></div></div>` +
      `<div class="row" id="ryEvent"><img src="emoji/1f514.png" alt=""><div class="t"><b>Court Events</b><span>Scandals, protests, foreign visits and disasters${x.yr.eventAge === state.age ? " · already happened this year" : " · random each year"}</span></div></div>` +
      `<div class="row" id="ryUnique"><img src="royal/monarch.png" alt=""><div class="t"><b>Unique Crown</b><span>King: ${x.court.king ? esc(x.court.king) : "vacant"} · Queen: ${x.court.queen ? esc(x.court.queen) : "vacant"} (only one of each)</span></div></div>` +
      `<div class="sec">Legacy · ${x.legacySpan} years</div>` +
      `<div class="row" id="ryLegacy"><img src="emoji/1f333.png" alt=""><div class="t"><b>Dynasty Tree & Legacy</b><span>${Math.max(0, legEnd - legNow)} years remaining · ${x.line.length} ruler record(s) · year ${legNow}</span></div></div>` +
      `<div class="row" id="ryBack"><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiI+PHBhdGggZD0iTTExIDJMNSA4bDYgNiIgc3Ryb2tlPSIjODg4IiBzdHJva2Utd2lkdGg9IjIuNiIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PC9zdmc+" alt=""><div class="t"><b>Back</b><span>Activities</span></div></div>`;
    const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.onclick = fn; };
    bind("ryInfo", () => { if (typeof royalInfo === "function") return royalInfo(); });
    bind("ryProgress", () => {
      if (typeof jCard === "function") jCard({ tag: "Royal Court", iconSrc: "royal/crown.png", title: "Title Progression", lead: order().map((k, i) => `${i < p ? "✓" : "•"} ${esc(LABEL[k])}${k === "monarch" ? " (unique)" : ""}`).join("<br>"), rows: [], choices: [["Back", open]] });
    });
    bind("ryPetition", () => {
      const c = canPromoteFull();
      if (typeof jCard !== "function") return;
      jCard({
        tag: "Royal Court", iconSrc: "royal/crest.png", title: nk ? `Petition for ${LABEL[nk]}` : "Highest Title",
        lead: nk ? (c.ok ? "Your service has earned the next title. The crown waits for your petition." : "You do not meet the requirements yet.") : "You already hold the highest title.",
        rows: nk ? (c.checks || []).map(([n, have, need]) => [n, `${have} / ${need}`]).concat((c.missing || []).filter(([n]) => !(c.checks || []).some(([x]) => x === n)).map(([n, have, need]) => [n, `${have} / ${need}`])) : [],
        choices: nk && c.ok ? [[`Accept ${LABEL[nk]}`, () => {
          const r = promote();
          if (typeof jCard === "function") jCard({ tag: "Royal Court", iconSrc: "royal/crown.png", title: r.ok ? `Now ${r.title || LABEL[nk]}` : "Petition failed", lead: r.ok ? `You rose to <b>${esc(r.title || LABEL[nk])}</b>${r.unique ? `<br>${esc(r.unique)}` : ""}.${r.salary ? `<br>Royal salary: ${moneyFmt(r.salary)}.` : ""}` : r.why, rows: [], choices: [["Continue", open]] });
        }], ["Not yet", open]] : [["Back", open]],
      });
    });
    bind("ryDuties", dutiesScreen);
    bind("ryEvent", () => fireEvent());
    bind("ryUnique", () => {
      if (typeof jCard === "function") jCard({ tag: "Royal Court", iconSrc: "royal/monarch.png", title: "Unique Crown", lead: `Only one King and one Queen may hold the crown at a time.<br><br>King: <b>${esc(x.court.king || "vacant")}</b><br>Queen: <b>${esc(x.court.queen || "vacant")}</b><br><br>If the throne is occupied, wait for the line of succession or earn the crown through a new dynasty.`, rows: [], choices: [["Back", open]] });
    });
    bind("ryLegacy", legacyScreen);
    bind("ryBack", () => { try { if (typeof openActivities === "function") openActivities(); else screen.classList.remove("open"); } catch (e) { screen.classList.remove("open"); } });
    sList.scrollTop = 0;
  }
  function dutiesScreen() {
    XS();
    if (!show("ROYAL DUTIES", open)) return;
    const r = isRoyal() ? state.royal : null;
    sList.innerHTML = `<div class="sec">Public approval ${XS().approval}%${r ? ` · Respect ${r.respect}` : ""}</div>` +
      DUTIES.filter((d) => isRoyal() || d.id === "service").map((d) => `<div class="row" id="ryD_${d.id}"><img src="${d.icon}" alt=""><div class="t"><b>${esc(d.t)}</b><span>${esc(d.desc)} · Approval +${d.approval} · Respect +${d.respect}${d.fame ? ` · Fame +${d.fame}` : ""}${d.cost ? ` · Cost ${moneyFmt(d.cost)}` : ""}</span></div></div>`).join("") +
      `<div class="row" id="ryDBack"><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiI+PHBhdGggZD0iTTExIDJMNSA4bDYgNiIgc3Ryb2tlPSIjODg4IiBzdHJva2Utd2lkdGg9IjIuNiIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PC9zdmc+" alt=""><div class="t"><b>Back</b><span>Royal Court</span></div></div>`;
    DUTIES.filter((d) => isRoyal() || d.id === "service").forEach((d) => {
      const el = document.getElementById("ryD_" + d.id);
      if (el) el.onclick = () => {
        const res = doDuty(d.id);
        if (typeof jCard === "function") jCard({ tag: "Royal Duties", iconSrc: d.icon, title: res.ok ? d.t : "Cannot do that", lead: res.ok ? `The duty is done. Public approval is now <b>${res.approval}%</b>.` : res.why, rows: res.ok ? [["Approval", res.approval + "%"], ["Respect", String(res.respect)]] : [], choices: [["Continue", dutiesScreen]] });
      };
    });
    const b = document.getElementById("ryDBack"); if (b) b.onclick = open;
    sList.scrollTop = 0;
  }
  function legacyScreen() {
    const x = XS();
    if (!show("DYNASTY LEGACY", open)) return;
    const now = yearNow(), elapsed = now - x.startedYear, left = Math.max(0, x.legacyEnd - now);
    const line = x.line.length ? x.line.slice().reverse() : [{ year: now, name: `${state.first || "Current"} ${state.last || (typeof SURNAME !== "undefined" ? SURNAME : "")}`.trim(), rank: currentRankKey() || "commoner", title: isRoyal() ? state.royal.title : "Commoner", approval: x.approval }];
    const dyn = (state.royal && Array.isArray(state.royal.dynasty)) ? state.royal.dynasty : [];
    sList.innerHTML =
      `<div class="sec">${x.legacySpan}-year legacy · ${left} years left</div>` +
      `<div class="row"><img src="emoji/1f333.png" alt=""><div class="t"><b>${esc(state.first || "Your")} dynasty</b><span>Started ${x.startedYear} · ${elapsed} years elapsed · ends ${x.legacyEnd}</span></div></div>` +
      `<div class="sec">Rulers in this line</div>` +
      line.map((r, i) => `<div class="row"><img src="royal/crest.png" alt=""><div class="t"><b>${esc(r.title || LABEL[r.rank] || r.rank)}</b><span>${esc(r.name || "Ruler")} · year ${r.year} · approval ${r.approval ?? "-"}%</span></div></div>`).join("") +
      (dyn.length ? `<div class="sec">Dynasty register</div>` + dyn.slice(-12).map((d) => `<div class="row"><img src="royal/crest.png" alt=""><div class="t"><b>${esc(d.name || d.title || "Relative")}</b><span>${esc(d.title || d.rank || "")}</span></div></div>`).join("") : "") +
      `<div class="row" id="ryLBack"><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiI+PHBhdGggZD0iTTExIDJMNSA4bDYgNiIgc3Ryb2tlPSIjODg4IiBzdHJva2Utd2lkdGg9IjIuNiIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PC9zdmc+" alt=""><div class="t"><b>Back</b><span>Royal Court</span></div></div>`;
    const b = document.getElementById("ryLBack"); if (b) b.onclick = open;
    sList.scrollTop = 0;
  }
  function yearTick() {
    if (!state || state.dead) return;
    if (!state.royal && !(state.royalExpansion && (state.royalExpansion.active || state.royalExpansion.commonerRespect))) return;
    const x = XS();
    if (state.royal && !state.royal.abdicated) {
      state.royal.years = (state.royal.years || 0) + 1;
      state.royal.salary = Math.round((state.royal.salary || 0) * 1.02);
      state.money = (Number(state.money) || 0) + (state.royal.salary || 0);
      x.approval = clamp(x.approval + ri(-2, 3), 0, 100);
      if (x.line.length && x.line[x.line.length - 1].rank === state.royal.rank) x.line[x.line.length - 1].approval = x.approval;
    }
    if (state.prison) return;
    if (state.age !== x.yr.eventAge && state.age > 17 && chance(0.35)) fireEvent();
    try { if (typeof renderStats === "function") renderStats(); if (typeof saveLife === "function") saveLife(); } catch (e) {}
  }
  function install(tries = 0) {
    if (typeof openActivities !== "function" || typeof openRoyalty !== "function" || !document.getElementById("ageBtn")) {
      if (tries < 100) return setTimeout(() => install(tries + 1), 150);
      return;
    }
    if (install.done) return; install.done = true;
    const origRoyal = window.openRoyalty || openRoyalty;
    window.openRoyalty = function () { return open(); };
    // keep global function name too if it is a global binding
    try { if (typeof openRoyalty === "function") openRoyalty = function () { return open(); }; } catch (e) {}
    const origAct = window.openActivities || openActivities;
    window.openActivities = function () {
      const out = origAct.apply(this, arguments);
      try {
        if (typeof sTitle !== "undefined" && /^ACTIVITIES/i.test(sTitle.textContent) && !document.getElementById("ryCourtRow")) {
          const html = `<div class="row" id="ryCourtRow"><img src="royal/crest.png" alt=""><div class="t"><b>Royal Court</b><span>${isRoyal() ? `${esc(state.royal.title)} · ${progress()}/${order().length} titles` : "Commoner · start royal service and rise to the crown"}</span></div></div>`;
          const back = document.getElementById("actBack") || document.getElementById("actSurrender");
          if (back) back.insertAdjacentHTML("beforebegin", html); else sList.insertAdjacentHTML("beforeend", html);
          document.getElementById("ryCourtRow").onclick = () => { try { play("choice"); } catch (e) {} open(); };
        }
      } catch (e) {}
      return out;
    };
    try { if (typeof openActivities === "function") openActivities = window.openActivities; } catch (e) {}
    document.getElementById("ageBtn").addEventListener("click", () => setTimeout(() => { try { yearTick(); } catch (e) {} }, 1300));
    console.log("[royalty-expansion] loaded");
  }
  window.FL_ROYALTY_EXP = {
    open, state: XS, progress, nextKey, canPromote: canPromoteFull, promote, doDuty, admitCommoner, fireEvent,
    DUTIES, EVENTS, REQUIRE, LABEL, order, legacy: () => { const x = XS(); return { span: x.legacySpan, start: x.startedYear, end: x.legacyEnd, left: Math.max(0, x.legacyEnd - yearNow()), line: x.line.slice(), court: { ...x.court } }; },
    tick: yearTick, dutiesScreen, legacyScreen, makeRoyal, isRoyal,
  };
  install();
})();
