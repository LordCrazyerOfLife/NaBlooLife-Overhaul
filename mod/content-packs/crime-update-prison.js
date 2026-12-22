/* Crime Update: prison expansion logic (intake, yearly changes, events, release). */
(() => {
  "use strict";
  const F = window.FL_CRIME;
  if (!F) return;
  const { CU, info, applyFx, clamp, rint, chance, pick, syncCareer } = F;
  const D = window.FL_CRIME_PRISON_DATA || {};
  const esc = F.esc;

  function pr() {
    const c = CU();
    if (!c.prison || typeof c.prison !== "object") c.prison = null;
    return c.prison;
  }
  function ensureP() {
    const e = state.prison;
    if (!e) return null;
    let p = pr();
    if (!p || p.sentenceKey !== `${e.crime}|${e.years0 || e.years}|${e.name}`) p = initPrison(e);
    return p;
  }
  function pathRank() {
    let best = 0;
    for (const path of ["gang", "cartel", "mafia"]) {
      const i = info(path);
      if (i.joined && (i.rank || 0) > best) best = i.rank || 0;
    }
    return best;
  }
  function cellmateOf(id) { return (D.cellmates || []).find((x) => x.id === id) || (D.cellmates || [])[0]; }
  function guardOf(id) { return (D.guards || []).find((x) => x.id === id) || (D.guards || [])[0]; }
  function ruleOf(id) { return (D.wardenRules || []).find((x) => x.id === id) || (D.wardenRules || [])[0]; }
  function spotOf(id) { return (D.hidingSpots || []).find((x) => x.id === id) || (D.hidingSpots || [])[0]; }
  function routeOf(id) { return (D.contrabandRoutes || []).find((x) => x.id === id) || (D.contrabandRoutes || [])[0]; }
  function stance(x) { return (D.tunnelStages || [])[x] || null; }

  function initPrison(e) {
    const c = CU();
    const rank = pathRank();
    const sev = Math.min(30, Math.floor((Number(e.years) || 1) * 1.3));
    const evidence = c.stats.evidence || 0;
    const respect = clamp(8 + sev + rank * 8 + Math.round(evidence * 0.15), 0, 100);
    const p = {
      sentenceKey: `${e.crime}|${e.years0 || e.years}|${e.name}`,
      entryCrime: e.crime, entryRank: rank, entryEvidence: evidence,
      respect, power: Math.round(respect / 2),
      cigs: 2 + Math.floor(rank / 2), favors: 1 + rank,
      security: e.sec || "Medium",
      cellmate: pick(D.cellmates || [{ id: "quiet", name: "The quiet one" }]).id,
      ratSilenced: false,
      spot: "mattress", spotUnlocked: ["mattress"],
      contraband: { cigs: 0, phone: 0, blade: 0, drugs: 0, tools: 0, papers: 0 },
      guard: pick(D.guards || [{ id: "decent", name: "By-the-book guard" }]).id,
      rule: pick(D.wardenRules || [{ id: "lockdown", name: "Lockdown" }]).id,
      ruleYear: state.age, guardYear: state.age, cellmateYear: state.age,
      contactsUsed: 0, injury: 0, illness: 0,
      bossProtection: false, protYear: -1, bodyYear: -1,
      bribeYear: -1, judgeYear: -1,
      tunnelStage: 0, tunnelBonus: 0, tunnelYear: state.age,
      gangControl: { phones: false, food: false, drugs: false },
      appealPoints: 0, rescueBonus: 0,
      did: {}, eventsSeen: {}, lastYear: state.age, lastEventAge: -1, lastEvent: null,
      log: [],
    };
    c.prison = p;
    // bring the core prison's respect bar in line with the expansion's entry respect
    try { e.respect = clamp(Math.max(Number(e.respect) || 0, Math.round(respect / 2))); } catch (err) {}
    plog(`Entered ${e.name} at age ${state.age}. Prison respect starts at ${respect}.`);
    return p;
  }
  function plog(text) {
    try {
      if (Array.isArray(state.prisonLog)) {
        state.prisonLog.push({ age: state.age, text: String(text).replace(/<[^>]*>/g, "") });
        if (state.prisonLog.length > 80) state.prisonLog.splice(0, state.prisonLog.length - 80);
      }
      const p = pr();
      if (p) { p.log = p.log || []; p.log.push({ age: state.age, text: String(text) }); if (p.log.length > 60) p.log.shift(); }
    } catch (e) {}
  }
  function useP(k, max = 1) {
    const p = ensureP();
    if (!p) return false;
    p.did = p.did || {};
    const d = p.did[k], rec = d && typeof d === "object" ? d : null;
    if (rec && rec.a === state.age) {
      if (rec.n >= max) return false;
      rec.n++;
      return true;
    }
    p.did[k] = { a: state.age, n: 1 };
    return true;
  }
  function leftP(k, max = 1) {
    const p = ensureP();
    if (!p) return max;
    const d = p.did && p.did[k], rec = d && typeof d === "object" ? d : null;
    return rec && rec.a === state.age ? Math.max(0, max - rec.n) : max;
  }
  function isProtected() {
    const p = ensureP();
    if (!p) return false;
    const age = state.age;
    return !!(p.bossProtection || p.protYear === age || p.bodyYear === age || p.bribeYear === age);
  }
  function bumpRespect(delta) {
    const p = ensureP();
    if (!p) return;
    p.respect = clamp((p.respect || 0) + delta);
    if (state.prison) { try { state.prison.respect = clamp(Math.max(Number(state.prison.respect) || 0, Math.round(p.respect / 2))); } catch (e) {} }
  }
  function bumpPower(delta) {
    const p = ensureP();
    if (!p) return;
    p.power = clamp((p.power || 0) + delta);
  }
  function itemCount(p) {
    return Object.values(p.contraband || {}).reduce((s, n) => s + Math.max(0, Number(n) || 0), 0);
  }
  function conceal(p) {
    const sp = spotOf(p.spot);
    return clamp((sp && sp.conceal) || 0.2, 0, 1);
  }
  function searchChance(p, mult = 1) {
    const g = guardOf(p.guard), rl = ruleOf(p.rule);
    let chanceSearch = 0.12 * mult * ((g && g.search) || 1) * ((rl && rl.search) || 1) * (1 - conceal(p) * 0.6);
    if (isProtected()) chanceSearch *= 0.35;
    if (p.cellmate === "quiet") chanceSearch *= 0.8;
    return clamp(chanceSearch, 0.01, 0.9);
  }
  function contrabandRiskMult() {
    const p = ensureP();
    const g = guardOf(p.guard), rl = ruleOf(p.rule);
    return ((g && g.search) || 1) * ((rl && rl.search) || 1) * (1 - conceal(p) * 0.5) * (isProtected() ? 0.4 : 1);
  }
  function addItems(p, items) {
    if (!items) return;
    if (typeof items === "string") {
      items.split(",").forEach((part) => {
        const [k, v] = part.split(":").map((x) => x.trim());
        if (!k) return;
        if (k === "cigs" || k === "favors") {
          if (k === "cigs") p.cigs = Math.max(0, (p.cigs || 0) + (Number(v) || 0));
          else p.favors = Math.max(0, (p.favors || 0) + (Number(v) || 0));
        } else {
          p.contraband[k] = Math.max(0, (Number(p.contraband[k]) || 0) + (Number(v) || 0));
        }
      });
    } else if (typeof items === "object") {
      for (const k of Object.keys(items)) {
        const v = Number(items[k]) || 0;
        if (k === "cigs") p.cigs = Math.max(0, (p.cigs || 0) + v);
        else if (k === "favors" || k === "favor") p.favors = Math.max(0, (p.favors || 0) + v);
        else p.contraband[k] = Math.max(0, (Number(p.contraband[k]) || 0) + v);
      }
    }
  }
  function applyPrisonFx(fx) {
    const p = ensureP();
    if (!p || !fx || typeof fx !== "object") return [];
    const out = [];
    const e = state.prison;
    for (const rawKey of Object.keys(fx)) {
      const key = rawKey === "favor" ? "favors" : rawKey;
      const v = Number(fx[rawKey]);
      if (!Number.isFinite(v) || !v) {
        if (key === "contraband" && fx[rawKey] && typeof fx[rawKey] === "object") addItems(p, fx[rawKey]);
        continue;
      }
      if (key === "respect") { bumpRespect(v); out.push(`Respect ${v > 0 ? "+" : ""}${v}`); }
      else if (key === "power") { bumpPower(v); out.push(`Power ${v > 0 ? "+" : ""}${v}`); }
      else if (key === "cigs") { p.cigs = Math.max(0, (p.cigs || 0) + v); out.push(`Cigarettes ${v > 0 ? "+" : ""}${v}`); }
      else if (key === "favors") { p.favors = Math.max(0, (p.favors || 0) + v); out.push(`Favors ${v > 0 ? "+" : ""}${v}`); }
      else if (key === "injury") { p.injury = clamp((p.injury || 0) + v, 0, 5); if (v > 0) out.push(`Injury +${v}`); }
      else if (key === "illness") { p.illness = clamp((p.illness || 0) + v, 0, 5); if (v > 0) out.push(`Illness +${v}`); }
      else if (key === "health" && state.stats) { state.stats.Health = clamp((state.stats.Health || 0) + v); out.push(`Health ${v > 0 ? "+" : ""}${v}`); }
      else if (key === "happy" && state.stats) { state.stats.Happiness = clamp((state.stats.Happiness || 0) + v); }
      else if (key === "smarts" && state.stats) { state.stats.Smarts = clamp((state.stats.Smarts || 0) + v); }
      else if (key === "evidence") { const c = CU(); c.stats.evidence = clamp(c.stats.evidence + v); out.push(`Evidence ${v > 0 ? "+" : ""}${v}`); }
      else if (key === "attention") { const c = CU(); c.stats.attention = clamp(c.stats.attention + v); out.push(`Police Attention ${v > 0 ? "+" : ""}${v}`); }
      else if (key === "rep") { const c = CU(); c.stats.rep = clamp(c.stats.rep + v); syncCareer(null, { rep: v }); out.push(`Reputation ${v > 0 ? "+" : ""}${v}`); }
      else if (key === "money") { state.money = (Number(state.money) || 0) + Math.round(v); out.push(`${v > 0 ? "Gained" : "Paid"} ${F.usd(Math.abs(Math.round(v)))}`); }
      else if (key === "years" && e) {
        if (v > 0) {
          if (chance(v)) { e.years = Math.max((e.served || 0) + 1, (e.years || 1) - 1); out.push("Sentence reduced by 1 year"); }
        } else if (v < 0) { e.years = (e.years || 1) + Math.abs(Math.round(v)); out.push(`Sentence +${Math.abs(Math.round(v))} year(s)`); }
      } else if (key === "tunnel") { p.tunnelBonus = clamp((p.tunnelBonus || 0) + v * 0.08, 0, 0.4); out.push("Tunnel work improved"); }
      else if (key === "rescue") { p.rescueBonus = clamp((p.rescueBonus || 0) + v * 0.1, 0, 0.4); out.push("Rescue plan improved"); }
      else if (key === "appeal") { p.appealPoints = (p.appealPoints || 0) + v; out.push("Appeal file improved"); }
      else if (key === "contraband") { addItems(p, fx[rawKey]); }
    }
    if (window.renderStats) { try { renderStats(); } catch (err) {} }
    return out;
  }

  function shakedown(p, severity = 1) {
    const lost = {};
    let totalLost = 0;
    for (const k of Object.keys(p.contraband || {})) {
      const n = Number(p.contraband[k]) || 0;
      if (n <= 0) continue;
      const take = Math.min(n, chance(0.55 * severity) ? Math.max(1, Math.round(n * 0.5)) : 0);
      if (take) { lost[k] = take; p.contraband[k] = n - take; totalLost += take; }
    }
    const lines = [];
    if (totalLost) lines.push(`Guards took ${Object.entries(lost).map(([k, n]) => `${n} ${((D.contrabandItems || {})[k] || {}).name || k}`).join(", ")}.`);
    const fx = applyPrisonFx({ evidence: 2 + Math.round(severity * 2), respect: -1 });
    lines.push(...fx);
    if (chance(0.18 * severity) || p.guard === "grudge") {
      const inj = applyPrisonFx({ injury: 1 });
      lines.push(...inj);
    }
    return lines;
  }

  function tickPrison() {
    const e = state.prison;
    if (!e || state.dead) return;
    const p = ensureP();
    if (!p) return;
    const c = CU();
    const newYear = p.lastYear !== state.age;
    if (newYear) {
      p.lastYear = state.age;
      p.contactsUsed = 0;
      p.injury = Math.max(0, (p.injury || 0) - (chance(0.5) ? 1 : 0));
      p.illness = Math.max(0, (p.illness || 0) - (chance(0.55) ? 1 : 0));
      if (p.illness > 0) { state.stats.Health = clamp((state.stats.Health || 0) - 2); }
      if (p.injury > 0) { state.stats.Health = clamp((state.stats.Health || 0) - 1); }
      // changing warden rules and shifts
      if (chance(0.45)) p.rule = pick(D.wardenRules || [{ id: "lockdown" }]).id;
      if (chance(0.22)) p.guard = pick(D.guards || [{ id: "decent" }]).id;
      if (chance(0.12)) p.cellmate = pick(D.cellmates || [{ id: "quiet" }]).id;
      // cellmate effects
      if (p.cellmate === "connected") { p.cigs += 2; }
      else if (p.cellmate === "dealer") { p.favors += 2; p.cigs += 1; }
      else if (p.cellmate === "rat" && !p.ratSilenced && chance(0.18)) {
        const lines = applyPrisonFx({ evidence: 3 });
        if (typeof say === "function") say("My cellmate has been talking to the guards again.");
        if (typeof notice === "function" && !window.FL_CRIME_SILENT) notice("The rat talks", `Your cellmate gave the guards something to write down.<br><br>${lines.map(esc).join("<br>")}`);
      }
      // gang control income
      if (p.gangControl.phones) { p.cigs += 1; }
      if (p.gangControl.food) { p.favors += 1; p.cigs += 1; }
      if (p.gangControl.drugs) {
        p.cigs += 2;
        state.money = (Number(state.money) || 0) + rint(250, 900);
        if (chance(0.14)) applyPrisonFx({ evidence: 3, attention: 2 });
      }
      // search of the cell
      if (itemCount(p) > 0 && chance(searchChance(p))) {
        const lines = shakedown(p, 1);
        if (typeof say === "function") say("The guards tore the cell apart.");
        if (typeof notice === "function" && !window.FL_CRIME_SILENT) notice("Shakedown", `The guards searched the cell.<br><br>${lines.map(esc).join("<br>")}`);
      }
      // guard grudge
      if (p.guard === "grudge" && chance(0.16) && !isProtected()) {
        const lines = applyPrisonFx({ injury: 1, respect: -1 });
        if (typeof say === "function") say("The guard with a grudge found a reason to put hands on me.");
        if (typeof notice === "function" && !window.FL_CRIME_SILENT) notice("A hard night", `The guard with a grudge made his point.<br><br>${lines.map(esc).join("<br>")}`);
      }
    }
    // expansion event
    if (p.lastEventAge !== state.age && !e.death && chance(0.4)) {
      const pool = (window.FL_CRIME_PRISON_EVENTS || []).filter((ev) => !p.eventsSeen[ev.id] && (!ev.cond || Object.keys(ev.cond).every((k) => (p[k] || 0) >= ev.cond[k])));
      if (pool.length) {
        const ev = pick(pool);
        p.eventsSeen[ev.id] = true;
        p.lastEventAge = state.age;
        if (typeof jCard === "function") {
          jCard({
            tag: "Prison", iconSrc: "prison/yard.png", title: ev.t, lead: ev.d,
            choices: ev.choices.map((ch) => [ch.l, () => {
              const res = F.rollOutcome({ outcomes: ch.outs.map(([p2, fx, text]) => ({ p: p2, fx, text })) });
              const lines = applyPrisonFx(res.fx);
              plog(`${ev.t}: ${res.text}`);
              if (typeof say === "function") say(res.text);
              if (typeof notice === "function") notice(ev.t, `${esc(res.text)}${lines.length ? `<br><br>${lines.map(esc).join("<br>")}` : ""}`);
            }]),
          });
        }
      }
    }
    if (window.renderStats) { try { renderStats(); } catch (err) {} }
  }

  // ------------------------------------------------------------ exits
  function attemptTunnelEscape() {
    const p = ensureP(), e = state.prison;
    if (!p || !e) return { ok: false, msg: "You are not in prison." };
    if ((p.tunnelStage || 0) < (D.tunnelStages || []).length) return { ok: false, msg: "The tunnel is not finished yet." };
    const g = guardOf(p.guard), rl = ruleOf(p.rule);
    const ch = clamp(0.55 + (p.tunnelBonus || 0) - ((g && g.search) || 1) * 0.08 - ((rl && rl.tunnel) || 1) * 0.05 + (p.cellmate === "veteran" ? 0.08 : 0) - (p.injury > 0 ? 0.1 : 0), 0.08, 0.92);
    if (chance(ch)) {
      if (typeof release === "function") release("I went through the tunnel and came out on the other side of the wall.", "Escaped");
      return { ok: true, escaped: true, msg: "You went through the tunnel and came out free." };
    }
    const lines = applyPrisonFx({ evidence: 6, injury: 2, respect: -2 });
    if (e) e.years = (e.years || 1) + 1;
    plog("Tunnel escape failed; the guards found the hole.");
    if (typeof say === "function") say("The tunnel collapsed behind me and the guards pulled me out.");
    if (typeof notice === "function") notice("Tunnel failed", `The tunnel gave way and the guards found it. A year was added to your sentence.<br><br>${lines.map(esc).join("<br>")}`);
    return { ok: false, msg: "The tunnel failed." };
  }
  function attemptRescue() {
    const p = ensureP(), e = state.prison;
    if (!p || !e) return { ok: false, msg: "You are not in prison." };
    if (!useP("rescue", 1)) return { ok: false, msg: "You already tried to arrange a rescue this year." };
    const c = CU();
    const cost = 5000 + (e.years || 1) * 800;
    if (cost > (Number(state.money) || 0)) return { ok: false, msg: `The crew needs ${F.usd(cost)} to put a rescue together.` };
    state.money -= cost;
    let bestCrew = 0, bestContacts = c.contacts.gang || 0;
    for (const path of ["gang", "cartel", "mafia"]) {
      const i = info(path);
      if (i.joined) { bestCrew = Math.max(bestCrew, i.members || 0); bestContacts = Math.max(bestContacts, c.contacts[path] || 0); }
    }
    const ch = clamp(0.2 + (c.stats.rep || 0) / 300 + bestCrew / 35 + bestContacts / 30 + (c.spared.length || 0) * 0.04 + (p.rescueBonus || 0) - (c.stats.attention || 0) / 450, 0.06, 0.92);
    plog(`Tried an armed rescue (chance ${Math.round(ch * 100)}%).`);
    if (chance(ch)) {
      if (typeof release === "function") release("My people hit the transport with guns and a driver and pulled me out.", "Escaped");
      return { ok: true, escaped: true, msg: "The rescue worked. You are out." };
    }
    const lines = applyPrisonFx({ evidence: 7, attention: 8, injury: 2, respect: -2 });
    if (e) e.years = (e.years || 1) + 2;
    if (typeof say === "function") say("The rescue went wrong and the guards dragged me back inside.");
    if (typeof notice === "function") notice("Rescue failed", `The rescue was stopped at the gate. Two years were added to your sentence.<br><br>${lines.map(esc).join("<br>")}`);
    return { ok: false, msg: "The rescue failed." };
  }
  function attemptJudge() {
    const p = ensureP(), e = state.prison;
    if (!p || !e) return { ok: false, msg: "You are not in prison." };
    if (!useP("judge", 1)) return { ok: false, msg: "Your people already reached out to a judge this year." };
    const c = CU();
    const cost = 12000 + (e.years || 1) * 2500;
    if (cost > (Number(state.money) || 0)) return { ok: false, msg: `The judge wants ${F.usd(cost)}.` };
    state.money -= cost;
    const contacts = Math.max(c.contacts.police || 0, c.contacts.gang || 0, c.contacts.cartel || 0, c.contacts.mafia || 0);
    const ch = clamp(0.28 + (p.favors || 0) / 60 + contacts / 35 - (c.stats.evidence || 0) / 320 + (p.appealPoints || 0) * 0.03, 0.06, 0.9);
    plog(`Tried to buy a judge (chance ${Math.round(ch * 100)}%).`);
    if (chance(ch)) {
      if (typeof release === "function") release("The judge signed the papers and the gate opened the same afternoon.", "Case dismissed");
      return { ok: true, escaped: true, msg: "The judge signed the release." };
    }
    const lines = applyPrisonFx({ evidence: 5, attention: 4, respect: -2 });
    if (typeof say === "function") say("The judge took the money and did not sign anything.");
    if (typeof notice === "function") notice("No release", `The money disappeared into a robe and nothing changed.<br><br>${lines.map(esc).join("<br>")}`);
    return { ok: false, msg: "The judge did not come through." };
  }

  function releaseHook(a, title) {
    const c = CU();
    const p = c.prison;
    if (!p) return "";
    const escaped = /Escap/i.test(String(title || ""));
    const next = [];
    if (escaped) {
      next.push("Escaped prison");
      c.stats.rep = clamp(c.stats.rep + 8);
      c.stats.attention = clamp(Math.max(c.stats.attention, 70) + 12);
      c.stats.wanted = clamp(Math.max(c.stats.wanted, 55) + 12);
      c.stats.evidence = clamp(c.stats.evidence + 4);
    } else {
      c.stats.attention = clamp(Math.max(c.stats.attention + 12, 35));
      c.stats.wanted = clamp(c.stats.wanted + 3);
    }
    let out = `<br><br><b>Prison Respect ${Math.round(p.respect)}</b>`;
    if (p.respect >= 70) {
      const pay = Math.round(p.respect * 60);
      state.money = (Number(state.money) || 0) + pay;
      c.stats.rep = clamp(c.stats.rep + 9);
      c.stats.loyalty = clamp(c.stats.loyalty + 4);
      out += `<br>Word about you reached the street before you did. Respect pays: ${F.usd(pay)} and a stronger name.`;
    } else if (p.respect >= 40) {
      c.stats.rep = clamp(c.stats.rep + 4);
      out += `<br>People inside remembered your name. The street will hear about it.`;
    } else {
      out += `<br>You kept your head down and served your time.`;
    }
    if (p.tunnelStage > 0 && !escaped) out += `<br>Your tunnel work stayed in the cell behind you.`;
    if (c.spared.length) out += `<br>Rivals you spared: ${esc(c.spared.join(", "))}.`;
    out += `<br><b>Police Attention is high now (${Math.round(c.stats.attention)}).</b> Expect the police to be watching.`;
    c.history.push({ age: state.age, type: "release", id: "release", title: `${title || "Released"} · respect ${Math.round(p.respect)}` });
    if (c.history.length > 80) c.history.shift();
    syncCareer(null, { attention: 5, rep: 3, wanted: 3 });
    c.prison = null;
    if (window.renderStats) { try { renderStats(); } catch (e) {} }
    return out;
  }

  function onIntake(e) {
    if (!e) return;
    try { initPrison(e); } catch (err) { console.warn("[crime-update] intake", err); }
  }

  F.prison = Object.assign(F.prison || {}, {
    pr, ensureP, initPrison, onIntake, releaseHook,
    tickPrison, yearlyTick: tickPrison,
    useP, leftP, isProtected, bumpRespect, bumpPower,
    cellmateOf, guardOf, ruleOf, spotOf, routeOf, stance,
    itemCount, conceal, searchChance, contrabandRiskMult, addItems,
    applyPrisonFx, shakedown, plog,
    attemptTunnelEscape, attemptRescue, attemptJudge,
  });
})();
