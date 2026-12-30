/* [mod] Relationships Plus for NaBlooLife: arranged marriages (toggle in Mod Menu), political royal marriages,
 * matchmaker in Love, cutting contact, more sibling interactions, stalkers, deeper divorce proceedings and
 * more partner arguments. State: state.relPlus. */
(() => {
  "use strict";
  if (window.FL_RELPLUS) return;

  const E = (code) => `emoji/${code}.png`;
  const rnd = () => Math.random();
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const chance = (p) => rnd() < p;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const money = (n) => (typeof usd === "function" ? usd(Math.round(n)) : "$" + Math.round(n).toLocaleString("en-US"));
  const price = (n) => (typeof localPrice === "function" ? localPrice(n) : n);
  const dots = () => (typeof DOTS !== "undefined" ? DOTS : "");
  const backIcon = () => (typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;");
  const sayIt = (s) => { try { typeof say === "function" && say(s); } catch (e) {} };
  const render = () => { try { typeof renderStats === "function" && renderStats(); } catch (e) {} };
  const save = () => { try { typeof saveLife === "function" && saveLife(); } catch (e) {} };
  const note = (title, text) => { try { typeof notice === "function" && notice(title, text, null, !0); } catch (e) {} };
  const RELLAB = { parent: "parent", child: "child", sibling: "sibling", halfsibling: "half-sibling", stepsibling: "stepsibling", exstepsibling: "step-sibling" };
  const FIRST_M = ["James", "Daniel", "Omar", "Wei", "Lucas", "Mateo", "Ethan", "Noah", "Rafael", "Kenji", "Hugo", "Ivan"];
  const FIRST_F = ["Sofia", "Mei", "Amara", "Elena", "Aisha", "Clara", "Nadia", "Yuki", "Isabel", "Lena", "Priya", "Zara"];
  const LAST = ["Smith", "Chen", "Garcia", "Khan", "Miller", "Rossi", "Tanaka", "Novak", "Silva", "Brown", "Dubois", "Kim"];
  const ARRANGE_KEY = "fl-relplus-arranged";

  function fresh() {
    return {
      v: 1, arrangedOn: true, refusals: 0, blackmails: 0, politicalRefusals: 0,
      lastArrangedAge: -9, lastPoliticalAge: -9, lastMatchAge: -9, lastCutEventAge: -9,
      lastPartnerArgAge: -9, lastStalkerEndAge: -9, lastSiblingAge: -9,
      lastEventAge: -9, matchmaker: null, shunned: null, stalker: null, supportAge: null,
      childSupport: [], politicalMarriages: [], history: [], partnerArgs: 0,
    };
  }
  const RP = () => {
    if (!state.relPlus || typeof state.relPlus !== "object") state.relPlus = fresh();
    const r = state.relPlus, f = fresh();
    for (const k of Object.keys(f)) if (r[k] == null) r[k] = f[k];
    if (r.v !== 1) r.v = 1;
    return r;
  };
  const logger = (text) => {
    const r = RP();
    r.history.unshift({ age: state.age, text: String(text) });
    if (r.history.length > 60) r.history.length = 60;
  };

  // ---------------------------------------------------------------- arranged marriage toggle
  function arrangedOn() {
    try { const v = localStorage.getItem(ARRANGE_KEY); if (v === "0") return false; if (v === "1") return true; } catch (e) {}
    return RP().arrangedOn !== false;
  }
  function setArranged(on) {
    on = !!on;
    try { localStorage.setItem(ARRANGE_KEY, on ? "1" : "0"); } catch (e) {}
    RP().arrangedOn = on;
    return on;
  }

  // ---------------------------------------------------------------- generic helpers
  function newLover(opts = {}) {
    if (typeof makeLover === "function") { try { return makeLover(opts); } catch (e) {} }
    const g = opts.g || (chance(0.5) ? "m" : "f");
    return {
      first: g === "f" ? pick(FIRST_F) : pick(FIRST_M), last: pick(LAST), g, gLabel: opts.label || g,
      ageOffset: ri(opts.ages ? opts.ages[0] : state.age, opts.ages ? opts.ages[1] : state.age + 4) - state.age,
      look: { skin: "#d9a274", eyes: "#3a2418", hair: "#5b3a22", seed: ri(1, 9999) },
      rel: 50, sexuality: "Straight", job: "Office worker", house: "Rents an apartment", money: 2000,
      looks: ri(30, 80), smarts: ri(30, 80), crazy: ri(10, 50), prof: {},
    };
  }
  const fullName = (p) => `${p.first || p.name || "Someone"}${p.last ? " " + p.last : ""}`;
  const personId = (p) => { if (!p.rpId) p.rpId = "rp" + Math.random().toString(36).slice(2, 8); return p.rpId; };
  const allPeople = () => [...(state.parents || []), ...(state.family || []), ...(state.friends || []), ...(state.lovers || []), ...(state.exes || [])].filter(Boolean);
  const findPerson = (id) => allPeople().find((p) => p.rpId === id) || null;
  const fameOf = () => {
    let f = 0;
    try { if (state.art && state.art.fameOn) f = Math.max(f, state.art.fame || 0); if (state.creative && state.creative.fame) f = Math.max(f, state.creative.fame || 0); } catch (e) {}
    return f;
  };
  const isRoyal = () => !!(state.royal && state.royal.rank && !state.royal.abdicated);
  const isRich = () => (state.money || 0) >= price(100000);
  const approxWorth = () => Math.round((state.money || 0) + (state.props || []).reduce((s, p) => s + (p.price || 0) * 0.8, 0));
  const highStatus = () => ({ royal: isRoyal(), rich: isRich(), famous: fameOf() >= 20 });

  function blockInfo(p) {
    if (!p) return null;
    if (p.rpCut && (p.rpCut.until == null || p.rpCut.until > state.age)) return { type: "cut", ...p.rpCut };
    if (p.rpShunned) {
      if (p.rpShunned.until > state.age) return { type: "shunned", ...p.rpShunned };
      delete p.rpShunned;
    }
    return null;
  }
  function shunFamily(reason, proposer) {
    const r = RP(), until = state.age + ri(2, 5);
    r.shunned = { since: state.age, until, reason };
    const targets = [...(state.parents || []), ...(state.family || [])].filter((p) => p && !p.dead && (!p.kind || /sibling$/.test(p.kind)));
    targets.forEach((p) => {
      if (typeof p.rel === "number") p.rel = clamp(p.rel - ri(20, 35), 0, 100);
      p.rpShunned = { since: state.age, until, reason };
    });
    if (proposer && proposer.rpShunned == null) proposer.rpShunned = { since: state.age, until, reason };
    logger(`Family is shunning you: ${reason}`);
  }

  // ---------------------------------------------------------------- marriage helper (compatible with marriage.js settlement)
  function completeMarriage(cand, extra = {}) {
    if (!cand) return false;
    if (state.spouse && !state.spouse.dead && state.spouse !== cand) return false;
    const r = RP();
    const broughtCash = Math.max(0, Math.round(cand.money || 0));
    if (broughtCash > 0) state.money = (state.money || 0) + broughtCash;
    const house = cand.house || "Lives with parents";
    const brought = { cash: broughtCash, props: [], cars: [], house, total: broughtCash };
    cand.money = 0;
    cand.house = "Lives with you";
    cand.bride = false; cand.married = true; cand.wasMarried = true; cand.main = true;
    cand.rel = clamp((cand.rel || 50) + ri(5, 12), 0, 100);
    cand.marriage = { age: state.age, prenup: false, mine: approxWorth(), theirs: brought.total, brought, settled: false };
    state.spouse = cand;
    state.lovers ||= [];
    if (!state.lovers.includes(cand)) {
      const others = state.lovers.filter((l) => l && l !== cand && !l.married);
      if (typeof addLover === "function") { try { addLover(cand); } catch (e) {} if (!state.lovers.includes(cand)) state.lovers.push(cand); }
      else { others.forEach((l) => { l.main = false; }); state.lovers.push(cand); }
    }
    state.friends ||= [];
    const fi = state.friends.indexOf(cand);
    if (fi >= 0) state.friends.splice(fi, 1);
    if (extra.dowry) state.money = (state.money || 0) + extra.dowry;
    try { state.stats.Happiness = clamp((state.stats.Happiness || 50) + ri(8, 15)); } catch (e) {}
    const label = extra.label || `I married ${fullName(cand)}.`;
    sayIt(label);
    note(extra.title || "Just married", extra.text || `${extra.html || `You married ${esc(fullName(cand))}.`}${extra.dowry ? `<br><br>Dowry: ${money(extra.dowry)}.` : ""}`);
    logger(`Married ${fullName(cand)}${extra.kind ? ` (${extra.kind})` : ""}.`);
    render(); save();
    return true;
  }

  // ---------------------------------------------------------------- arranged marriage
  function proposer() {
    const parents = (state.parents || []).filter((p) => p && !p.dead && !blockInfo(p));
    if (parents.length) { const p = pick(parents); return { p, role: p.role || "parent" }; }
    const sibs = (state.family || []).filter((f) => f && !f.dead && /sibling$/.test(f.kind || "") && !blockInfo(f));
    if (sibs.length) { const p = pick(sibs); return { p, role: "older sibling" }; }
    return null;
  }
  function arrangedEligible() {
    if (state.dead || state.prison || state.age < 18) return false;
    if (state.spouse && !state.spouse.dead) return false;
    return !!proposer();
  }
  function arrangedChance() {
    const h = highStatus();
    let c = 0.06;
    if (h.royal) c += 0.16;
    if (h.famous) c += Math.min(0.12, 0.03 + fameOf() / 300);
    if (h.rich) c += 0.1;
    if ((state.money || 0) >= price(1000000)) c += 0.06;
    c += Math.min(0.1, RP().refusals * 0.03);
    return clamp(c, 0, 0.65);
  }
  function makeArranged() {
    const prop = proposer();
    if (!prop) return null;
    const h = highStatus();
    const want = state.gender === "f" ? "m" : "f";
    const g = chance(0.85) ? want : chance(0.5) ? "m" : "f";
    const cand = newLover({ g, ages: [Math.max(18, state.age - 4), state.age + 6], minWorth: h.rich ? price(50000) : 0 });
    cand.rel = ri(25, 55); cand.crazy = ri(5, 55);
    const backgrounds = h.royal ? ["a noble family", "a royal household", "an old aristocratic family"] : h.rich ? ["a wealthy business family", "a landowning family", "a respected wealthy family"] : h.famous ? ["a well-known family", "a family with connections", "a respectable local family"] : ["a respectable local family", "a modest but stable family", "an old family friend's household", "a hard-working local family"];
    cand.background = pick(backgrounds);
    cand.job = h.rich || h.royal ? pick(["Heir to a family business", "Trustee of the family estate", "Lawyer", "Doctor", "Civil servant", "Investor"]) : pick(["Teacher", "Accountant", "Nurse", "Farmer", "Shop owner", "Artist", "Engineer", "Clerk"]);
    if (h.royal) cand.money = Math.max(cand.money || 0, price(ri(300000, 900000)));
    else if (h.rich) cand.money = Math.max(cand.money || 0, price(ri(150000, 600000)));
    else if (h.famous) cand.money = Math.max(cand.money || 0, price(ri(80000, 300000)));
    cand.arranged = { by: fullName(prop.p), role: prop.role, age: state.age };
    const dowry = h.royal ? price(ri(100000, 300000)) : h.rich ? price(ri(20000, 80000)) : chance(0.3) ? price(ri(1000, 8000)) : 0;
    const secret = pick(["an affair with a family employee", "a hidden debt that could ruin them", "a forged document in the family will", "a secret child they never acknowledged", "a bribe they paid to keep quiet", "a bad investment they have been hiding"]);
    return { cand, prop, h, dowry, secret };
  }
  function openArranged(data) {
    const { cand, prop, h, dowry } = data;
    const r = RP();
    r.lastArrangedAge = state.age;
    logger(`An arranged marriage was proposed by ${fullName(prop.p)}.`);
    const rows = [
      ["Proposed by", `${fullName(prop.p)} (${prop.role})`],
      ["Match", `${fullName(cand)} · age ${typeof loverAge === "function" ? loverAge(cand) : state.age + (cand.ageOffset || 0)}`],
      ["Family", cand.background],
      ["Occupation", cand.job],
      ["Family reputation", h.royal ? "Royal" : h.rich ? "Wealthy" : h.famous ? "Well-connected" : "Respectable"],
    ];
    if (dowry) rows.push(["Dowry", money(dowry)]);
    jCard({
      tag: "Family", iconSrc: E("1f48d"), title: "An Arranged Match", surprise: !0,
      lead: `Your ${prop.role}, ${esc(fullName(prop.p))}, has found you a match.<br><br>They want you to marry <b>${esc(fullName(cand))}</b> from ${esc(cand.background)}.<br><br>What will you do?`,
      rows,
      choices: [
        ["Accept and marry", () => acceptArranged(data)],
        ["Ask to meet first", () => meetArranged(data)],
        ["Refuse the match", () => refuseArranged(data, false)],
        ["Blackmail the family", () => blackmailFamily(data)],
      ],
    });
  }
  function acceptArranged(data) {
    const { cand, prop, dowry } = data;
    const ok = completeMarriage(cand, {
      dowry, kind: "arranged", title: "Arranged marriage",
      text: `You married ${esc(fullName(cand))} in an arrangement made by your family.${dowry ? `<br><br>Dowry: ${money(dowry)}.` : ""}`,
    });
    if (!ok) return note("Not possible", "You are already married.");
    if (prop.p) prop.p.rel = clamp((prop.p.rel || 50) + ri(4, 10), 0, 100);
    const r = RP();
    r.refusals = 0;
    logger("Accepted the arranged marriage.");
  }
  function meetArranged(data) {
    const { cand } = data;
    const age = typeof loverAge === "function" ? loverAge(cand) : state.age + (cand.ageOffset || 0);
    jCard({
      tag: "Family", iconSrc: E("1f48d"), title: "Meeting Your Match", surprise: !0,
      lead: `You meet ${esc(fullName(cand))} for the first time. They seem ${cand.rel >= 40 ? "pleasant" : "reserved"} and a little nervous.<br><br>What do you do?`,
      rows: [["Age", age], ["Occupation", cand.job], ["Family", cand.background], ["Attraction", `${cand.looks || 50}/100`], ["Smarts", `${cand.smarts || 50}/100`]],
      choices: [
        ["Marry as agreed", () => acceptArranged(data)],
        ["Try dating first", () => {
          cand.rel = clamp(ri(45, 70), 0, 100);
          cand.arranged = { ...(cand.arranged || {}), datingFirst: true };
          try {
            if (typeof addLover === "function") addLover(cand);
            else { state.lovers ||= []; state.lovers.push(cand); }
          } catch (e) { state.lovers ||= []; state.lovers.push(cand); }
          if (data.prop.p) data.prop.p.rel = clamp((data.prop.p.rel || 50) - ri(3, 8), 0, 100);
          logger(`Started dating ${fullName(cand)} after an arranged introduction.`);
          sayIt(`I started dating ${fullName(cand)}.`);
          note("Dating first", `You and ${esc(fullName(cand))} are dating. Your family is a little impatient, but they agreed.`);
          render(); save();
        }],
        ["Refuse", () => refuseArranged(data, false)],
      ],
    });
  }
  function refuseArranged(data, blackmailed) {
    const { cand, prop, h } = data;
    const r = RP();
    r.refusals++;
    const propP = prop.p;
    if (propP) propP.rel = clamp((propP.rel || 50) - ri(10, 22), 0, 100);
    const shunChance = clamp(0.22 + r.refusals * 0.1 + (h.royal ? 0.28 : 0) + (h.rich ? 0.1 : 0) + (h.famous ? 0.08 : 0), 0.12, 0.92);
    const wasShunned = chance(shunChance);
    if (wasShunned) shunFamily(`You refused to marry ${fullName(cand)}`, propP);
    logger(`Refused the arranged marriage to ${fullName(cand)}.`);
    if (wasShunned) {
      sayIt(`I refused to marry ${fullName(cand)}, and my family turned their backs on me.`);
      note("Shunned", `You refused the match. Your family is furious and has cut contact with you${r.shunned ? ` for now (until about age ${r.shunned.until})` : ""}.<br><br>Your parents and siblings will not talk to you.`);
    } else {
      sayIt(`I refused to marry ${fullName(cand)}.`);
      note("Match refused", `You refused the match. Your family is disappointed and upset, but they have not abandoned you.`);
    }
    render(); save();
    return wasShunned;
  }
  function blackmailFamily(data) {
    const { cand, prop, secret, h } = data;
    const r = RP();
    const propP = prop.p;
    const smarts = (state.stats && state.stats.Smarts) || 50;
    const odds = clamp(0.35 + smarts / 300 + (h.famous ? 0.08 : 0) + (h.royal ? 0.04 : 0) - ((propP && propP.rel) || 50) / 300, 0.1, 0.85);
    r.blackmails++;
    if (chance(odds)) {
      const hush = price(ri(3000, 15000)) + (h.rich ? price(ri(5000, 20000)) : 0) + (h.royal ? price(ri(10000, 40000)) : 0);
      state.money = (state.money || 0) + hush;
      if (propP) propP.rel = clamp((propP.rel || 50) - ri(12, 25), 0, 100);
      logger(`Blackmailed the family over ${secret}; got ${money(hush)}.`);
      const shun = chance(clamp(0.28 + r.refusals * 0.05, 0.1, 0.8));
      if (shun) shunFamily("You blackmailed your own family", propP);
      sayIt(`I blackmailed my family over ${secret} to get out of the arranged marriage.`);
      note("Blackmail worked... maybe", `You threatened to expose ${esc(secret)}. The family paid you ${money(hush)} to make the marriage talk go away.${shun ? "<br><br>But they know what you did. Your family has shunned you." : "<br><br>They backed off, though they will not forget this."}`);
    } else {
      if (propP) propP.rel = clamp((propP.rel || 50) - ri(18, 35), 0, 100);
      shunFamily("You tried to blackmail your family", propP);
      logger(`Tried to blackmail the family over ${secret} and failed.`);
      sayIt(`I tried to blackmail my family over ${secret}, and it backfired badly.`);
      note("Blackmail failed", `They did not believe you had proof of ${esc(secret)}. Word spread fast, and your family has shunned you.`);
    }
    render(); save();
  }
  function tryArranged(force) {
    if (!arrangedOn() && !force) return null;
    if (!arrangedEligible()) return null;
    if (!force && state.age - RP().lastArrangedAge < 1) return null;
    if (!force && !chance(arrangedChance())) return null;
    const data = makeArranged();
    if (!data) return null;
    if (force === "return") return data;
    queuePopup(() => { if (!state.dead) openArranged(data); });
    return data;
  }

  // ---------------------------------------------------------------- political marriages (royals)
  function royalTitle() {
    try {
      if (state.royal && state.royal.title) return state.royal.title;
      if (state.royal && state.royal.rank) {
        if (typeof royWord === "function") return royWord(state.royal.rank, state.gender);
        return cap(state.royal.rank);
      }
    } catch (e) {}
    return "Royal";
  }
  function politicalEligible() {
    if (state.dead || state.prison || state.age < 18) return false;
    if (state.spouse && !state.spouse.dead) return false;
    return isRoyal();
  }
  function politicalChance() {
    const rank = state.royal && state.royal.rank;
    let c = 0.1;
    if (rank === "prince" || rank === "princess") c += 0.09;
    if ((state.royal && state.royal.respect || 0) >= 70) c += 0.05;
    c += Math.min(0.08, (RP().politicalRefusals || 0) * 0.02);
    return clamp(c, 0, 0.45);
  }
  function countries() {
    const C = (typeof COUNTRIES !== "undefined" ? COUNTRIES : window.COUNTRIES) || {};
    const keys = Object.keys(C);
    return keys.length ? keys.map((k) => ({ code: k, name: Array.isArray(C[k]) ? C[k][0] : String(C[k]) })) : [
      { code: "gb", name: "United Kingdom" }, { code: "jp", name: "Japan" }, { code: "es", name: "Spain" },
      { code: "cn", name: "China" }, { code: "ma", name: "Morocco" }, { code: "se", name: "Sweden" }, { code: "th", name: "Thailand" },
    ];
  }
  function makePolitical() {
    const pool = countries().filter((c) => c.code !== state.country);
    if (!pool.length) return null;
    const country = pick(pool);
    const want = state.gender === "f" ? "m" : "f";
    const g = chance(0.85) ? want : chance(0.5) ? "m" : "f";
    const cand = newLover({ g, ages: [Math.max(18, state.age - 3), state.age + 6] });
    const rankWord = g === "f" ? "Princess" : "Prince";
    cand.job = `${rankWord} of ${country.name}`;
    cand.royal = { rank: "prince", g, foreign: true, country: country.name, countryCode: country.code, title: `${rankWord} ${cand.first} of ${country.name}` };
    cand.money = Math.max(cand.money || 0, price(ri(400000, 1200000)));
    cand.rel = ri(25, 50); cand.crazy = ri(10, 50);
    cand.background = `the royal family of ${country.name}`;
    const dowry = price(ri(100000, 500000));
    const respectGain = ri(8, 18);
    return { cand, country, dowry, respectGain };
  }
  function openPolitical(data) {
    const { cand, country, dowry, respectGain } = data;
    RP().lastPoliticalAge = state.age;
    logger(`A political marriage alliance with ${country.name} was proposed.`);
    jCard({
      tag: "Royalty", iconSrc: E("1f451"), title: "A Royal Alliance", surprise: !0,
      lead: `Your family has negotiated a marriage alliance with ${esc(country.name)}.<br><br>You are asked to marry <b>${esc(cand.royal.title)}</b>.<br><br>A royal marriage is never only about love. What will you do?`,
      rows: [
        ["You", royalTitle()], ["Match", cand.royal.title], ["Country", country.name],
        ["Alliance benefit", `Royal respect +${respectGain} · dowry ${money(dowry)}`],
        ["Their wealth", money(cand.money || 0)],
      ],
      choices: [
        ["Accept the political marriage", () => acceptPolitical(data, null)],
        ["Negotiate better terms", () => negotiatePolitical(data)],
        ["Refuse the alliance", () => refusePolitical(data)],
      ],
    });
  }
  function acceptPolitical(data, extraNote) {
    const { cand, country, dowry, respectGain } = data;
    const ok = completeMarriage(cand, {
      dowry, kind: "political", title: "Royal Marriage",
      text: `You married ${esc(cand.royal.title)} in a political alliance with ${esc(country.name)}.<br><br>Dowry: ${money(dowry)}.`,
    });
    if (!ok) return note("Not possible", "You are already married.");
    try {
      state.royal ||= {};
      state.royal.respect = clamp((state.royal.respect || 0) + respectGain, 0, 100);
      state.royal.alliances ||= [];
      state.royal.alliances.push({ country: country.name, spouse: fullName(cand), age: state.age });
    } catch (e) {}
    const r = RP();
    r.politicalMarriages.push({ country: country.name, spouse: fullName(cand), age: state.age });
    logger(`Political marriage with ${country.name}: married ${cand.royal.title}.`);
    if (extraNote) note("Alliance sealed", extraNote);
    sayIt(`I married ${cand.royal.title} in a political alliance between our countries.`);
  }
  function refusePolitical(data) {
    const { cand, country } = data;
    const r = RP();
    r.politicalRefusals++;
    try { state.royal.respect = clamp((state.royal.respect || 0) - ri(10, 20), 0, 100); } catch (e) {}
    const prop = proposer();
    if (prop && prop.p) prop.p.rel = clamp((prop.p.rel || 50) - ri(10, 20), 0, 100);
    const shun = chance(clamp(0.22 + r.politicalRefusals * 0.06, 0.1, 0.75));
    if (shun) shunFamily(`You refused the political alliance with ${country.name}`, prop ? prop.p : null);
    logger(`Refused the political marriage alliance with ${country.name}.`);
    sayIt(`I refused to marry ${cand.royal.title}.`);
    note("Alliance refused", `You refused the marriage to ${esc(cand.royal.title)}. Your country's dignity is wounded and your family is angry.${shun ? "<br><br>Your family has shunned you for embarrassing them." : ""}`);
    render(); save();
  }
  function negotiatePolitical(data) {
    const { cand, country } = data;
    const rankRespect = (state.royal && state.royal.respect) || 50;
    const smarts = (state.stats && state.stats.Smarts) || 50;
    const odds = clamp(0.35 + rankRespect / 300 + smarts / 300, 0.1, 0.9);
    if (chance(odds)) {
      const better = { ...data, dowry: Math.round(data.dowry * 1.6), respectGain: data.respectGain + 4 };
      acceptPolitical(better, `You negotiated stronger terms: dowry ${money(better.dowry)} and royal respect +${better.respectGain}.`);
    } else {
      try { state.royal.respect = clamp((state.royal.respect || 0) - 8, 0, 100); } catch (e) {}
      const shun = chance(0.18);
      const prop = proposer();
      if (shun) shunFamily(`You offended the delegation from ${country.name}`, prop ? prop.p : null);
      logger(`Negotiation with ${country.name} failed.`);
      sayIt(`I tried to negotiate better terms with ${country.name}, and they took it as an insult.`);
      note("Talks collapsed", `The delegation from ${esc(country.name)} walked out. They will not be offering this alliance again soon.${shun ? "<br><br>Your family is shunning you for the humiliation." : ""}`);
      render(); save();
    }
  }
  function tryPolitical(force) {
    if (!politicalEligible()) return null;
    if (!force && state.age - RP().lastPoliticalAge < 2) return null;
    if (!force && !chance(politicalChance())) return null;
    const data = makePolitical();
    if (!data) return null;
    if (force === "return") return data;
    queuePopup(() => { if (!state.dead) openPolitical(data); });
    return data;
  }

  // ---------------------------------------------------------------- matchmaker (modern Love menu)
  function matchmaker() {
    const r = RP();
    if (!r.matchmaker) {
      const g = chance(0.5) ? "m" : "f";
      r.matchmaker = { name: `${g === "f" ? pick(FIRST_F) : pick(FIRST_M)} ${pick(LAST)}`, g };
    }
    return r.matchmaker;
  }
  function matchmakerMenu() {
    if (state.age < 18) return note("Matchmaker", "You must be at least 18 to hire a matchmaker.", null);
    const r = RP();
    if (r.lastMatchAge === state.age) return note("Matchmaker", "You already visited the matchmaker this year. Give it some time.", null);
    const mm = matchmaker();
    const tiers = [
      { key: "local", label: `Local introductions · ${money(price(500))}`, cost: price(500), odds: 0.6, rel: [45, 65], worth: 0 },
      { key: "pro", label: `Professional matchmaker · ${money(price(5000))}`, cost: price(5000), odds: 0.8, rel: [55, 75], worth: price(50000) },
      { key: "elite", label: `Elite matchmaking agency · ${money(price(50000))}`, cost: price(50000), odds: 0.92, rel: [65, 85], worth: price(500000) },
    ];
    jCard({
      tag: "Love", iconSrc: E("1f91d"), title: "Matchmaker",
      lead: `${esc(mm.name)} arranges introductions for a fee. "Tell me what you are looking for, and I will find someone suitable."`,
      choices: [...tiers.map((t) => [t.label, () => payMatchmaker(t, mm)]), ["Back", openLoveMenu]],
    });
  }
  function openLoveMenu() { try { if (typeof openLove === "function") return openLove(); } catch (e) {} screen.classList.remove("open"); }
  function payMatchmaker(tier, mm) {
    if (state.money < tier.cost) return note("Not enough money", `That costs ${money(tier.cost)}.`, null);
    state.money -= tier.cost;
    const r = RP();
    r.lastMatchAge = state.age;
    const h = highStatus();
    const bonus = (h.royal ? 1.1 : 1) + (h.famous ? 0.04 : 0) + (h.rich ? 0.04 : 0);
    const odds = clamp(tier.odds * bonus, 0.1, 0.98);
    render();
    if (!chance(odds)) {
      sayIt(`I paid ${money(tier.cost)} for a matchmaker, but no suitable match was found.`);
      note("No match", `You paid ${money(tier.cost)}, but ${esc(mm.name)} could not find anyone suitable this year.`, null);
      save();
      return;
    }
    const want = (typeof crushGender === "function" && crushGender()) || (state.gender === "f" ? "m" : "f");
    const g = chance(0.85) ? want : chance(0.5) ? "m" : "f";
    const cand = newLover({ g, ages: [Math.max(18, state.age - 6), state.age + 8], minWorth: tier.worth, celeb: false });
    cand.rel = ri(tier.rel[0], tier.rel[1]);
    if (tier.key === "elite") {
      cand.job = h.royal ? "Wealthy socialite" : pick(["Company owner", "Surgeon", "Lawyer", "Investor", "Fashion designer", "Diplomat"]);
      cand.money = Math.max(cand.money || 0, price(ri(400000, 1800000)));
      cand.looks = Math.max(cand.looks || 50, ri(65, 95));
    } else if (tier.key === "pro") {
      cand.job = pick(["Teacher", "Engineer", "Accountant", "Doctor", "Architect", "Manager", "Nurse"]);
      cand.money = Math.max(cand.money || 0, price(ri(60000, 250000)));
    }
    cand.matchedBy = mm.name;
    logger(`Matchmaker ${mm.name} arranged a match with ${fullName(cand)}.`);
    sayIt(`I paid ${money(tier.cost)} to a matchmaker and met ${fullName(cand)}.`);
    save();
    if (typeof loveInterest === "function") {
      loveInterest(cand, `${esc(mm.name)} introduced you to ${esc(fullName(cand))}, a ${cand.job.toLowerCase()}.`);
    } else {
      try { if (typeof addLover === "function") addLover(cand); else { state.lovers ||= []; state.lovers.push(cand); } } catch (e) {}
      note("Matched", `${esc(mm.name)} introduced you to ${esc(fullName(cand))}. You are now dating.`);
      render(); save();
    }
  }

  // ---------------------------------------------------------------- cut contact + family wrappers
  function setCut(person, reason) {
    if (!person) return;
    person.rpCut = { age: state.age, reason: reason || "You cut contact." };
    person.rel = clamp((person.rel || 50) - ri(10, 20), 0, 100);
    logger(`Cut contact with ${fullName(person)}.`);
    sayIt(`I cut contact with ${fullName(person)}.`);
    note("Cut contact", `You cut contact with ${esc(fullName(person))}. They will not be able to reach you, and you cannot interact with them until someone reaches out.`);
    save();
  }
  function blockedScreen(person, reopen) {
    const why = blockInfo(person);
    jCard({
      tag: "Family", iconSrc: E("1f6ab"), title: "No Contact",
      lead: why && why.type === "shunned"
        ? `${esc(fullName(person))} is shunning you (since age ${why.since}, for: ${esc(why.reason || "a family matter")}). They refuse to speak to you.`
        : `${esc(fullName(person))} has cut contact with you. They do not want to hear from you.`,
      choices: [
        ["Give them space", () => {}],
        ["Try to reach out anyway", () => {
          const odds = clamp(0.15 + (person.rel || 0) / 200 - (why && why.type === "cut" ? 0.05 : 0), 0.05, 0.7);
          if (chance(odds)) {
            delete person.rpCut; delete person.rpShunned;
            person.rel = clamp((person.rel || 0) + ri(3, 10), 0, 100);
            sayIt(`I reached out to ${fullName(person)}, and they finally answered.`);
            note("Reconnected", `${esc(fullName(person))} agreed to talk to you again.`);
            render(); save();
            if (typeof reopen === "function") { try { reopen(); } catch (e) {} }
          } else {
            person.rel = clamp((person.rel || 0) - ri(1, 4), 0, 100);
            sayIt(`I tried to contact ${fullName(person)}, but they ignored me.`);
            note("No answer", `${esc(fullName(person))} did not answer.`);
            render(); save();
          }
        }],
      ],
    });
  }
  function argueWith(person, name, role, reopen) {
    const topics = {
      parent: ["your life choices", "money", "the way you treat them", "your partner", "your job", "the past"],
      child: ["their friends", "their grades", "their phone", "the rules of the house", "money", "respect"],
      sibling: ["borrowed clothes", "chores", "who is the favorite child", "money", "the family inheritance", "old grudges"],
      relative: ["family history", "money", "politics", "the way you live your life", "old grudges"],
    };
    const topic = pick(topics[role] || topics.relative);
    jCard({
      tag: "Argument", iconSrc: E("1f4a2"), title: `You argue with ${name}`,
      lead: `You and ${esc(name)} start arguing about ${esc(topic)}. The argument gets heated. What do you do?`,
      choices: [
        ["Apologize and defuse it", () => {
          if (chance(0.6)) {
            person.rel = clamp((person.rel || 50) + ri(1, 3), 0, 100);
            sayIt(`I apologized to ${name}, and we calmed down.`);
            note("Cooled off", `You apologized. ${esc(name)} appreciated it.`);
          } else {
            person.rel = clamp((person.rel || 50) - ri(2, 5), 0, 100);
            sayIt(`I tried to apologize to ${name}, but the argument kept going.`);
            note("Still tense", `${esc(name)} was not ready to let it go.`);
          }
          render(); save();
        }],
        ["Stand your ground", () => {
          person.rel = clamp((person.rel || 50) - ri(6, 12), 0, 100);
          person.rpArgs = (person.rpArgs || 0) + 1;
          try { state.stats.Happiness = clamp((state.stats.Happiness || 50) - ri(1, 4)); } catch (e) {}
          logger(`Argued with ${name} about ${topic}.`);
          sayIt(`I argued with ${name} about ${topic}.`);
          note("Bad argument", `You held your ground. ${esc(name)} is upset with you.<br><br>Relationship: ${Math.round(person.rel)}/100`);
          render(); save();
          if (person.rel <= 20 && (person.rpArgs || 0) >= 2 && chance(0.45)) queuePopup(() => cutContactEvent(person, role, reopen));
        }],
        ["Walk away", () => {
          person.rel = clamp((person.rel || 50) - ri(2, 6), 0, 100);
          person.rpArgs = (person.rpArgs || 0) + 1;
          logger(`Walked away from an argument with ${name}.`);
          sayIt(`I walked away from an argument with ${name}.`);
          note("Walked away", `${esc(name)} is still annoyed, but the argument ended.`);
          render(); save();
        }],
      ],
    });
  }
  function cutContactEvent(person, role, reopen) {
    if (!person || blockInfo(person) || state.dead) return;
    const r = RP();
    if (r.lastCutEventAge === state.age) return;
    r.lastCutEventAge = state.age;
    const name = fullName(person);
    const rel = Math.round(person.rel || 0);
    const args = person.rpArgs || 0;
    jCard({
      tag: "Family", iconSrc: E("1f6ab"), title: "Cutting Contact", surprise: !0,
      lead: `You and ${esc(name)} (${role || "family"}) have been arguing${args ? ` again and again` : ""}. Your relationship is ${rel}/100.<br><br>Maybe it is time to cut contact?`,
      choices: [
        ["Cut contact with " + name, () => { setCut(person, "Too many arguments."); }],
        ["Try to fix things", () => {
          const odds = clamp(0.3 + rel / 150, 0.1, 0.9);
          if (chance(odds)) {
            person.rel = clamp(rel + ri(8, 16), 0, 100);
            person.rpArgs = 0;
            sayIt(`I made peace with ${name}.`);
            note("Making peace", `You and ${esc(name)} talked it out and started to repair your relationship.`);
          } else {
            person.rel = clamp(rel + 1, 0, 100);
            person.rpArgs = args + 1;
            sayIt(`I tried to fix things with ${name}, but it did not work.`);
            note("No use", `${esc(name)} is not ready to make peace.`);
          }
          render(); save();
        }],
        ["Take some space", () => { person.rpArgs = Math.max(0, args - 1); note("Space", "You both agreed to take some space from each other for now."); save(); }],
      ],
    });
  }
  function siblingAction(person, kind, action) {
    const name = fullName(person);
    if (blockInfo(person)) return blockedScreen(person);
    if (action === "chat") {
      if (person.rpChatAge === state.age) return note("Chat", `You already caught up with ${name} this year.`);
      person.rpChatAge = state.age;
      person.rel = clamp((person.rel || 50) + ri(2, 6), 0, 100);
      try { state.stats.Happiness = clamp((state.stats.Happiness || 50) + 1); } catch (e) {}
      const lines = [
        `${name} told you about something funny that happened at work.`,
        `You and ${name} swapped childhood stories and laughed for an hour.`,
        `${name} asked for advice about their relationship. You did your best.`,
        `${name} sent you a long message about their week and a photo of their dinner.`,
        `You and ${name} argued about a movie for twenty minutes, then agreed to disagree.`,
      ];
      logger(`Chatted with ${name}.`);
      sayIt(`I chatted with ${name}.`);
      note("Chat", pick(lines));
      render(); save();
      return;
    }
    if (action === "hangout") {
      if (person.rpHangAge === state.age) return note("Hang out", `You already made plans with ${name} this year.`);
      person.rpHangAge = state.age;
      const cost = price(40);
      if (state.money < cost) return note("Not enough money", `Going out costs ${money(cost)}.`, null);
      state.money -= cost;
      person.rel = clamp((person.rel || 50) + ri(5, 10), 0, 100);
      try { state.stats.Happiness = clamp((state.stats.Happiness || 50) + ri(2, 5)); } catch (e) {}
      logger(`Hung out with ${name}.`);
      sayIt(`I hung out with ${name}.`);
      note("Sibling time", `You and ${esc(name)} went out and had a good time. (${money(cost)})`);
      render(); save();
      return;
    }
    if (action === "argue") return argueWith(person, name, kind === "child" ? "child" : /sibling/.test(kind) ? "sibling" : "relative");
  }
  function siblingRandomEvent() {
    const sibs = (state.family || []).filter((f) => f && !f.dead && /sibling$/.test(f.kind || "") && !blockInfo(f));
    if (!sibs.length) return;
    const sib = pick(sibs), name = fullName(sib);
    const r = RP();
    jCard({
      tag: "Family", iconSrc: E("1f46a"), title: "A Message From Your Sibling",
      lead: pick([
        `${esc(name)} sends you a funny video and asks how you have been.`,
        `${esc(name)} calls and wants to know what you are doing this weekend.`,
        `${esc(name)} brings up something annoying you did years ago and wants to talk about it.`,
        `${esc(name)} asks if you can help them move some furniture.`,
      ]),
      choices: [
        ["Have a real chat", () => { sib.rel = clamp((sib.rel || 50) + ri(3, 8), 0, 100); sayIt(`I had a good chat with ${name}.`); note("Chat", `You and ${esc(name)} caught up properly.`); render(); save(); }],
        ["Make plans to hang out", () => { sib.rel = clamp((sib.rel || 50) + ri(5, 10), 0, 100); try { state.stats.Happiness = clamp((state.stats.Happiness || 50) + ri(1, 4)); } catch (e) {} sayIt(`I made plans to hang out with ${name}.`); note("Plans", `You and ${esc(name)} are going to spend some time together soon.`); render(); save(); }],
        ["Brush them off", () => { sib.rel = clamp((sib.rel || 50) - ri(2, 6), 0, 100); sib.rpArgs = (sib.rpArgs || 0) + 1; sayIt(`I brushed off ${name}.`); note("Too busy", `${esc(name)} got the hint and left you alone.`); render(); save(); }],
      ],
    });
  }
  function wrapFamilyScreen(name, kindKey) {
    if (typeof window[name] !== "function") return false;
    if (window[name].__flrp) return true;
    const orig = window[name];
    const wrapped = function (idx) {
      try {
        const listName = kindKey === "parent" ? "parents" : kindKey === "family" ? "family" : kindKey === "friend" ? "friends" : "lovers";
        const person = (state[listName] || [])[idx];
        if (person && blockInfo(person)) return blockedScreen(person, () => wrapped.call(this, idx));
        const out = orig.apply(this, arguments);
        try {
          if (person && typeof sList !== "undefined" && sList && sList.querySelector) {
            const isFamilyList = kindKey === "family";
            let actualKind = kindKey;
            if (isFamilyList) actualKind = /sibling$/.test(person.kind || "") ? person.kind : person.kind === "child" ? "child" : "relative";
            if (actualKind === "child" || actualKind === "parent" || actualKind === "relative" || /sibling$/.test(actualKind) || actualKind === "sibling") {
              if (!sList.querySelector("[data-rp-act]")) {
                const nm = fullName(person), safe = esc(nm);
                const reopen = () => wrapped.call(this, idx);
                let html = `<div class="sec">Family & Contact</div>`;
                if (/sibling$/.test(actualKind)) {
                  html += `<div class="row sm" data-rp-act="sibChat"><img src="emoji/1f4ac.png"><div class="t"><b>Chat</b><span>Catch up with ${safe}</span></div>${dots()}</div>` +
                    `<div class="row sm" data-rp-act="sibHang"><img src="emoji/1f3d6-fe0f.png"><div class="t"><b>Hang Out</b><span>Spend time with ${safe}</span></div>${dots()}</div>` +
                    `<div class="row sm" data-rp-act="sibArgue"><img src="emoji/1f4a2.png"><div class="t"><b>Argue</b><span>Pick a fight with ${safe}</span></div>${dots()}</div>`;
                } else {
                  html += `<div class="row sm" data-rp-act="argue"><img src="emoji/1f4a2.png"><div class="t"><b>Argue</b><span>Have it out with ${safe}</span></div>${dots()}</div>`;
                }
                html += `<div class="row sm" data-rp-act="cut"><img src="emoji/1f6ab.png"><div class="t"><b>Cut Contact</b><span>Stop talking to ${safe}</span></div>${dots()}</div>`;
                sList.insertAdjacentHTML("beforeend", html);
                const bind = (act, fn) => { const el = sList.querySelector(`[data-rp-act="${act}"]`); if (el) el.onclick = () => (typeof play === "function" && play("choice"), fn()); };
                if (/sibling$/.test(actualKind)) {
                  bind("sibChat", () => siblingAction(person, actualKind, "chat"));
                  bind("sibHang", () => siblingAction(person, actualKind, "hangout"));
                  bind("sibArgue", () => argueWith(person, nm, "sibling", reopen));
                } else bind("argue", () => argueWith(person, nm, actualKind === "child" ? "child" : actualKind === "parent" ? "parent" : "relative", reopen));
                bind("cut", () => {
                  const ask = typeof iosConfirm === "function"
                    ? (fn) => iosConfirm("Confirm", `Are you sure you want to cut contact with ${nm}?`, fn)
                    : (fn) => fn();
                  ask(() => { setCut(person, "You chose to cut contact."); try { typeof openRelationships === "function" ? openRelationships() : screen.classList.remove("open"); } catch (e) {} });
                });
              }
            }
          }
        } catch (e) { console.warn("[relplus] inject", e); }
        return out;
      } catch (e) {
        console.warn("[relplus] " + name, e);
        return orig.apply(this, arguments);
      }
    };
    wrapped.__flrp = true;
    window[name] = wrapped;
    return true;
  }

  // ---------------------------------------------------------------- stalkers
  function stalkerPerson(st) {
    if (!st) return null;
    if (st.kind === "stranger" || !st.targetId) return null;
    return findPerson(st.targetId);
  }
  function pickStalkerCandidate() {
    const pool = [];
    const add = (kind, list, weightFn) => {
      (list || []).forEach((p) => {
        if (!p || p.dead) return;
        const w = weightFn(p);
        if (w > 0) pool.push({ kind, p, w });
      });
    };
    add("lover", state.lovers, (p) => ((p.crazy || 0) >= 60 ? 2 + ((p.crazy || 0) - 60) / 20 : 0));
    add("ex", state.exes, (p) => ((p.crazy || 0) >= 50 ? 2 + ((p.crazy || 0) - 50) / 20 : (p.rel || 0) <= 0 ? 0.6 : 0));
    add("friend", state.friends, (p) => ((p.crazy || 0) >= 65 ? 1.5 + ((p.crazy || 0) - 65) / 25 : 0));
    const strangerWeight = 0.35 + (fameOf() >= 20 ? 0.4 : 0);
    pool.push({ kind: "stranger", p: null, w: strangerWeight });
    if (!pool.length) return null;
    let total = pool.reduce((s, x) => s + x.w, 0), roll = rnd() * total;
    for (const x of pool) { roll -= x.w; if (roll <= 0) return x; }
    return pool[pool.length - 1];
  }
  function startStalkerEvent() {
    const r = RP();
    if (r.stalker && r.stalker.active) return;
    const cand = pickStalkerCandidate();
    if (!cand) return;
    let name, g = "m";
    if (cand.kind === "stranger") {
      g = chance(0.5) ? "m" : "f";
      name = `${g === "f" ? pick(FIRST_F) : pick(FIRST_M)} ${pick(LAST)}`;
    } else {
      g = cand.p.g || "m";
      name = fullName(cand.p);
    }
    const st = {
      active: true, kind: cand.kind, name, g, targetId: cand.p ? personId(cand.p) : null,
      since: state.age, level: 0, obsession: ri(25, 45), reports: 0, evidence: 0,
      restraining: false, lastAge: state.age,
    };
    r.stalker = st;
    if (cand.p) cand.p.rpStalking = true;
    logger(`A stalker appeared: ${cand.kind === "stranger" ? "a stranger" : name} (${cand.kind}).`);
    const desc = {
      friend: `Your friend ${esc(name)} has started acting strange: constant messages, showing up where you are, asking who you were with.`,
      lover: `Your partner ${esc(name)} keeps checking your phone and following you when you go out. It is starting to scare you.`,
      ex: `Your ex ${esc(name)} has been driving past your home and messaging your friends to ask where you are.`,
      stranger: `You keep noticing the same ${g === "f" ? "woman" : "man"} watching you. You do not know who they are, but they seem to know your routine.`,
    }[cand.kind];
    jCard({
      tag: "Stalker", iconSrc: E("1f441-fe0f"), title: "Someone Is Watching You", surprise: !0,
      lead: `${desc}<br><br>What do you do?`,
      choices: [
        ["Ignore it and hope it stops", () => { st.obsession = clamp(st.obsession + ri(8, 15), 0, 100); st.level++; sayIt("I tried to ignore it."); note("Uneasy", "You tried to ignore it, but the feeling does not go away."); render(); save(); }],
        ["Confront them", () => confrontStalker(st)],
        ["Report it to the police", () => reportStalker(st)],
        ["Tell someone you trust", () => { st.evidence = clamp(st.evidence + ri(5, 12), 0, 100); try { state.stats.Happiness = clamp((state.stats.Happiness || 50) + ri(1, 4)); } catch (e) {} sayIt("I told someone I trust about the stalking."); note("Not alone", "You told someone you trust, and they promised to keep an eye out for you."); render(); save(); }],
        ...(st.targetId ? [["Cut ties and block them", () => { const p = stalkerPerson(st); if (p) setCut(p, "They were stalking you."); st.obsession = clamp(st.obsession + ri(5, 12), 0, 100); st.level++; save(); }]] : []),
      ],
    });
  }
  function confrontStalker(st) {
    if (!st || !st.active) return;
    const p = stalkerPerson(st);
    const odds = clamp(0.35 - ((p && p.crazy) || 50) / 220 + (st.kind === "stranger" ? -0.05 : 0.05), 0.08, 0.75);
    if (chance(odds)) {
      st.obsession = clamp(st.obsession - ri(10, 25), 0, 100);
      sayIt("I confronted the stalker, and they backed off.");
      note("Backed off", "You confronted them directly. They backed off, at least for now.");
      if (st.obsession < 12) endStalker(st, "deterred");
    } else {
      st.obsession = clamp(st.obsession + ri(10, 22), 0, 100); st.level++;
      try { state.stats.Happiness = clamp((state.stats.Happiness || 50) - ri(2, 6)); } catch (e) {}
      sayIt("I confronted the stalker, and it made things worse.");
      note("Made it worse", "Confronting them made them more obsessed. They seemed to enjoy the attention.");
    }
    render(); save();
  }
  function reportStalker(st) {
    if (!st || !st.active) return;
    st.reports++;
    st.evidence = clamp(st.evidence + ri(12, 24) + (st.restraining ? 10 : 0), 0, 100);
    const odds = clamp(0.08 + st.evidence / 140 + st.reports * 0.06 + (st.level >= 2 ? 0.1 : 0) + (st.restraining ? 0.15 : 0), 0.05, 0.8);
    if (chance(odds)) {
      const p = stalkerPerson(st);
      if (p) p.rpStalking = false;
      logger(`Stalker ${st.name} arrested after police report.`);
      endStalker(st, "arrested");
      return;
    }
    if (st.level >= 1 && !st.restraining) {
      st.restraining = true;
      sayIt("The police gave me a restraining order against the stalker.");
      note("Restraining order", "The police took your report and issued a restraining order. If they contact you again, they will be arrested.");
    } else {
      sayIt("I reported the stalking to the police, but they could not do much yet.");
      note("Police report filed", "The police filed a report, but they need more evidence before they can arrest anyone.");
    }
    render(); save();
  }
  function endStalker(st, outcome) {
    if (!st) return;
    st.active = false;
    const p = stalkerPerson(st);
    if (p) p.rpStalking = false;
    const r = RP();
    r.lastStalkerEndAge = state.age;
    r.history.unshift({ age: state.age, text: `Stalker (${st.kind === "stranger" ? "stranger" : st.name}) ${outcome}.` });
    if (outcome === "arrested") {
      sayIt("The stalker was arrested. It is finally over.");
      note("Stalker arrested", `${esc(st.name)} was arrested and charged with stalking. You can breathe again.`);
    } else if (outcome === "deterred") {
      sayIt("The stalking stopped.");
      note("It stopped", "They stopped bothering you. Hopefully for good.");
    } else if (outcome === "attack") {
      sayIt("The stalker attacked me. The police finally caught them.");
      note("Stalker caught", "After the attack, the police caught your stalker. It is over, but you are shaken.");
    }
    render(); save();
  }
  function stalkerEscalation() {
    const r = RP(), st = r.stalker;
    if (!st || !st.active || state.dead) return;
    st.level++;
    st.lastAge = state.age;
    const p = stalkerPerson(st);
    const name = st.kind === "stranger" ? "the stranger" : esc(st.name);
    const reportChoice = ["Call the police", () => reportStalker(st)];
    const confronting = ["Confront them", () => confrontStalker(st)];
    if (st.level === 1) {
      jCard({
        tag: "Stalker", iconSrc: E("1f441-fe0f"), title: "Gifts and Messages", surprise: !0,
        lead: `${name} left gifts on your doorstep and has been blowing up your phone all week.`,
        choices: [
          ["Throw the gifts away and ignore it", () => { st.obsession = clamp(st.obsession + ri(4, 10), 0, 100); sayIt("I threw the gifts away."); note("Ignored", "You threw the gifts away, but the messages keep coming."); render(); save(); }],
          ["Message them to stop", () => { if (chance(clamp(0.3 - st.obsession / 250, 0.05, 0.5))) { st.obsession = clamp(st.obsession - ri(5, 12), 0, 100); note("Stop", "They said they would stop. For now."); } else { st.obsession = clamp(st.obsession + ri(5, 12), 0, 100); note("No luck", "They took your message as encouragement."); } render(); save(); }],
          reportChoice, confronting,
        ],
      });
      return;
    }
    if (st.level === 2) {
      jCard({
        tag: "Stalker", iconSrc: E("1f6b6"), title: "They Are Outside", surprise: !0,
        lead: `${name} is standing outside your home, watching your windows. You feel trapped in your own house.`,
        choices: [
          reportChoice, confronting,
          ["Hide inside and wait", () => { st.obsession = clamp(st.obsession + ri(8, 16), 0, 100); try { state.stats.Happiness = clamp((state.stats.Happiness || 50) - ri(3, 7)); } catch (e) {} sayIt("I hid inside and waited for them to leave."); note("Terrifying night", "You waited in the dark until they finally left. They know where you live."); render(); save(); }],
        ],
      });
      return;
    }
    if (st.level === 3) {
      jCard({
        tag: "Stalker", iconSrc: E("1f52a"), title: "Followed Home", surprise: !0,
        lead: `${name} followed you home from work. You can hear footsteps behind you as you reach your door.`,
        choices: [
          reportChoice, confronting,
          ["Run inside and lock the door", () => { st.obsession = clamp(st.obsession + ri(6, 12), 0, 100); try { state.stats.Happiness = clamp((state.stats.Happiness || 50) - ri(2, 6)); } catch (e) {} setStalkerHealth(ri(2, 5)); sayIt("I ran inside and locked the door."); note("Locked in", "You made it inside, but you do not feel safe."); render(); save(); }],
        ],
      });
      return;
    }
    // level 4+: attack
    const dmg = ri(8, 22);
    setStalkerHealth(dmg);
    try { state.stats.Happiness = clamp((state.stats.Happiness || 50) - ri(4, 10)); } catch (e) {}
    if (p) p.rel = clamp((p.rel || 0) - ri(10, 20), 0, 100);
    logger(`Stalker attacked you (health -${dmg}).`);
    sayIt("The stalker broke in and attacked me.");
    note("Attack", `${name} broke into your home and attacked you before you could stop them. You were hurt (health -${dmg}).<br><br>The police finally caught them.`);
    endStalker(st, "attack");
  }
  function setStalkerHealth(d) {
    try { state.stats.Health = clamp((state.stats.Health || 50) - d, 1, 100); } catch (e) {}
  }
  function stalkerMenu() {
    const r = RP(), st = r.stalker;
    if (!st || !st.active) return note("Stalker", "Nobody is stalking you right now.");
    const name = st.kind === "stranger" ? "the stranger" : st.name;
    jCard({
      tag: "Stalker", iconSrc: E("1f441-fe0f"), title: "Stalker",
      lead: `You are being stalked by ${esc(name)} (${st.kind}).<br><br>Obsession: ${Math.round(st.obsession)}/100 · Police reports: ${st.reports}${st.restraining ? " · Restraining order" : ""}`,
      choices: [
        ["Report it to the police", () => reportStalker(st)],
        ["Confront them", () => confrontStalker(st)],
        ["Try to ignore it", () => { st.obsession = clamp(st.obsession + ri(3, 8), 0, 100); note("Uneasy", "You try to put it out of your mind."); render(); save(); }],
        ...(st.targetId ? [["Block and cut contact", () => { const p = stalkerPerson(st); if (p) setCut(p, "They were stalking you."); st.obsession = clamp(st.obsession + ri(4, 10), 0, 100); save(); }]] : []),
        ["Close", () => {}],
      ],
    });
  }
  function maybeStalkerTick() {
    const r = RP();
    if (r.stalker && r.stalker.active) {
      if (state.age - (r.stalker.lastAge || 0) >= 1 && chance(0.55)) {
        queuePopup(() => { if (state && !state.dead && r.stalker && r.stalker.active) stalkerEscalation(); });
      }
      return;
    }
    if (state.age < 16 || state.age - r.lastStalkerEndAge < 2) return;
    let c = 0.045 + (fameOf() >= 20 ? 0.035 : 0);
    if (chance(c)) queuePopup(() => { if (state && !state.dead) startStalkerEvent(); });
  }

  // ---------------------------------------------------------------- partner arguments
  const ARG_TOPICS = [
    { t: "money", l: ["your spending", "the bills", "how you split the costs", "your savings plan"] },
    { t: "chores", l: ["who does the housework", "the dirty dishes", "the laundry", "the yard work"] },
    { t: "jealousy", l: ["that coworker who texted you", "your ex liking your photos", "how friendly you were at the party", "a message on your phone"] },
    { t: "family", l: ["your in-laws", "how much time you spend with your family", "your parents' advice", "the holidays"] },
    { t: "work", l: ["how late you work", "your career plans", "the money you turned down", "your boss calling at dinner"] },
    { t: "children", l: ["how to discipline the kids", "who does school runs", "screen time", "the kids' future"], needChild: true },
    { t: "future", l: ["where you want to live", "whether to have another child", "your five-year plan", "buying a house"] },
    { t: "habits", l: ["how loud you eat", "your phone at the table", "being late all the time", "leaving mess everywhere"] },
    { t: "phone", l: ["how much you scroll at night", "who keeps liking your posts", "your group chat", "your privacy"] },
    { t: "trust", l: ["a lie you told", "why you were secretive", "an old flame", "your plans with friends"] },
    { t: "intimacy", l: ["how little time you spend together", "affection", "the spark feeling gone", "feeling ignored"] },
    { t: "politics", l: ["an argument over the news", "your views", "a debate at dinner", "what you posted online"] },
  ];
  const hasChildren = () => (state.family || []).some((f) => f && f.kind === "child" && !f.dead);
  function partnerNow() {
    if (state.spouse && !state.spouse.dead) return state.spouse;
    const lover = (state.lovers || []).find((l) => l && !l.dead && l.main) || (state.lovers || []).find((l) => l && !l.dead);
    return lover || null;
  }
  function partnerArgument(force) {
    const p = partnerNow();
    if (!p || state.dead) return false;
    const r = RP();
    if (!force && r.lastPartnerArgAge === state.age) return false;
    const rel = p.rel || 50;
    let c = 0.17;
    if (rel < 40) c = 0.3; else if (rel < 60) c = 0.22; else if (rel > 85) c = 0.08;
    if (!force && !chance(c)) return false;
    r.lastPartnerArgAge = state.age;
    r.partnerArgs++;
    const topics = ARG_TOPICS.filter((t) => !t.needChild || hasChildren());
    const topic = pick(topics);
    const subj = pick(topic.l);
    const title = typeof loverTitle === "function" ? loverTitle(p) : p.married ? "Spouse" : (p.g === "f" ? "Girlfriend" : "Boyfriend");
    const name = p.first || "your partner";
    const nameLower = title.toLowerCase();
    const applyArg = (kind) => {
      r.lastPartnerArgAge = state.age;
      if (kind === "apology") {
        if (chance(0.62)) {
          p.rel = clamp(rel + ri(1, 4), 0, 100);
          sayIt(`I apologized to ${name}, and we made up after arguing about ${subj}.`);
          note("Made up", `You apologized. ${esc(name)} forgave you, this time.`);
        } else {
          p.rel = clamp(rel - ri(3, 7), 0, 100);
          p.unresolvedArgument = true;
          sayIt(`I apologized, but ${name} is still upset about ${subj}.`);
          note("Still upset", `${esc(name)} is still upset. The argument is unresolved.`);
        }
      } else if (kind === "stand") {
        p.rel = clamp(rel - ri(8, 16), 0, 100);
        p.unresolvedArgument = true;
        p.rpArgs = (p.rpArgs || 0) + 1;
        if (chance(0.35)) p.unhappyYears = (p.unhappyYears || 0) + 1;
        try { state.stats.Happiness = clamp((state.stats.Happiness || 50) - ri(2, 6)); } catch (e) {}
        sayIt(`I stood my ground with ${name} over ${subj}.`);
        note("Heated argument", `You and ${esc(name)} had a real fight about ${subj}. The issue is not resolved.<br><br>Relationship: ${Math.round(p.rel)}/100`);
      } else if (kind === "walk") {
        p.rel = clamp(rel - ri(10, 18), 0, 100);
        p.unresolvedArgument = true;
        p.unhappyYears = (p.unhappyYears || 0) + 1;
        try { state.stats.Happiness = clamp((state.stats.Happiness || 50) - ri(3, 7)); } catch (e) {}
        sayIt(`I walked out on an argument with ${name} about ${subj}.`);
        note("Walked out", `You walked away from ${esc(name)} mid-argument. This one will linger.`);
      } else if (kind === "therapy") {
        const cost = price(150);
        if (state.money < cost) {
          note("Can't afford it", `Couples therapy costs ${money(cost)}.`, null, true);
        } else {
          state.money -= cost;
          if (chance(0.72)) {
            p.rel = clamp(rel + ri(3, 8), 0, 100);
            p.unresolvedArgument = false;
            p.unhappyYears = 0;
            sayIt(`I went to couples therapy with ${name}. It helped us talk about ${subj}.`);
            note("Couples therapy", `You and ${esc(name)} worked through ${subj} with a therapist. (${money(cost)})`);
          } else {
            p.rel = clamp(rel - ri(0, 3), 0, 100);
            p.unresolvedArgument = true;
            sayIt(`I tried couples therapy with ${name}, but we still cannot agree about ${subj}.`);
            note("Therapy did not help", `You paid ${money(cost)}, but the argument is still unresolved.`);
          }
        }
      }
      logger(`Argument with ${fullName(p)} about ${subj} (${kind}).`);
      render(); save();
    };
    jCard({
      tag: title, iconSrc: E("1f4a2"), title: "An Argument", surprise: !0,
      lead: `You and ${esc(name)} are arguing about ${esc(subj)}. It is turning into a real fight.<br><br>How do you handle it?`,
      rows: [["Partner", fullName(p)], ["Relationship", `${Math.round(rel)}/100`], ["Issue", subj]],
      choices: [
        ["Apologize and try to make up", () => applyArg("apology")],
        ["Stand your ground", () => applyArg("stand")],
        ["Walk out", () => applyArg("walk")],
        [`Suggest couples therapy (${price(150)})`, () => applyArg("therapy")],
      ],
    });
    return true;
  }

  // ---------------------------------------------------------------- deeper divorce proceedings
  let origSettle = null;
  function minorsWith(e) {
    if (!e) return [];
    const name = fullName(e);
    return (state.family || []).filter((f) => f && f.kind === "child" && !f.dead && (state.age + (f.ageOffset || 0)) < 18 && (f.otherParent === name || (!f.otherParent && e.married)));
  }
  function startDivorce(e, initiator) {
    e = e || state.spouse;
    if (!e || e.dead) return note("Divorce", "You are not married.", null);
    if (!e.married && e.marriage && e.marriage.settled) return note("Divorce", "You are already divorced.", null);
    if (!e.marriage) { e.marriage = { age: state.age, prenup: false, mine: approxWorth(), theirs: Math.round(e.money || 0), brought: null, settled: false }; }
    const r = RP();
    r.divorce = r.divorce || {};
    const ctx = { initiator: initiator || "me", fees: 0, gain: 0, penalty: 0, lawyer: false, contested: false, custody: null, support: null, e };
    logger(`Divorce proceedings started with ${fullName(e)}.`);
    if ((initiator || "me") === "partner") return askContest(e, ctx);
    askForDivorce(e, ctx);
  }
  function askForDivorce(e, ctx) {
    const rel = e.rel ?? 50;
    const refuses = chance(clamp(0.15 + rel / 180 + ((e.crazy ?? 40) - 50) / 400, 0.08, 0.82));
    jCard({
      tag: typeof loverTitle === "function" ? loverTitle(e) : "Spouse", iconSrc: E("1f494"), title: "Ask for a Divorce", surprise: !0,
      lead: refuses
        ? `You tell ${esc(e.first)} you want a divorce. ${esc(e.first)} refuses to accept it: "I am not signing anything. We can work this out!"<br><br>What do you do?`
        : `You tell ${esc(e.first)} you want a divorce. They are hurt, but they agree to discuss the terms.<br><br>What do you do?`,
      rows: [["Spouse", fullName(e)], ["Married since age", e.marriage.age], ["Relationship", `${Math.round(rel)}/100`]],
      choices: refuses
        ? [
            ["Try to work it out", () => {
              const odds = clamp(0.2 + rel / 180, 0.08, 0.85);
              if (chance(odds)) {
                e.rel = clamp(rel + ri(4, 10), 0, 100); e.unhappyYears = 0; e.unresolvedArgument = false;
                sayIt(`I tried to work things out with ${e.first}, and we stayed married.`);
                note("Second chance", `${esc(e.first)} agreed to work on the marriage. The divorce is off.`);
                logger("Divorce called off to work on the marriage.");
                render(); save();
              } else {
                e.rel = clamp(rel - ri(4, 9), 0, 100); e.unresolvedArgument = true;
                sayIt(`I tried to work things out with ${e.first}, but we still want different things.`);
                note("Still over", `Talking did not help. ${esc(e.first)} still refuses to sign. You can file for a contested divorce.`);
                render(); save();
                askForDivorce(e, ctx);
              }
            }],
            ["Offer a bigger settlement", () => {
              ctx.gain = Math.min(ctx.gain, 0) - Math.max(0, ctx.gain);
              ctx.penalty += price(ri(1500, 5000));
              ctx.offer = true;
              askMoney(e, ctx);
            }],
            [`File for a contested divorce (${money(price(2500))})`, () => {
              if ((state.money || 0) < price(2500)) return note("Not enough money", `Filing costs ${money(price(2500))}.`, null);
              state.money -= price(2500); ctx.fees += price(2500); ctx.contested = true;
              render(); save();
              logger("Filed for a contested divorce.");
              askMoney(e, ctx);
            }],
            ["Cancel", () => note("Divorce", "You decided not to ask for a divorce right now.")],
          ]
        : [
            ["Discuss the terms", () => askMoney(e, ctx)],
            ["Cancel", () => note("Divorce", "You decided not to ask for a divorce right now.")],
          ],
    });
  }
  function askMoney(e, ctx) {
    const theirMoney = Math.round(e.money || 0);
    const myMoney = Math.round(state.money || 0);
    const choices = [
      ["Argue for a better deal", () => {
        const odds = clamp(0.3 + ((state.stats && state.stats.Smarts) || 50) / 300 + (ctx.contested ? -0.05 : 0.05) + (ctx.lawyer ? 0.12 : 0), 0.08, 0.9);
        if (chance(odds)) {
          const gain = Math.max(price(1000), Math.round(theirMoney * 0.15 + price(ri(1000, 5000))));
          ctx.gain += gain;
          sayIt(`I argued for a better settlement with ${e.first} and got more.`);
          note("Better terms", `You pushed for a better deal, and ${esc(e.first)} agreed to give up an extra ${money(gain)} in the settlement.`);
        } else {
          const pen = price(ri(500, 2500));
          ctx.penalty += pen; e.rel = clamp((e.rel || 50) - ri(4, 10), 0, 100);
          sayIt(`I argued for a better deal with ${e.first}, and it backfired.`);
          note("Backfired", `The argument annoyed ${esc(e.first)} and their lawyer. It may cost you extra in the settlement.`);
        }
        logger(`Negotiated money in the divorce (${ctx.gain ? "better" : "worse"} terms).`);
        render(); save();
        nextStage(e, ctx);
      }],
      ["Offer a fair, clean split", () => { nextStage(e, ctx); }],
      [ctx.lawyer ? "Lawyer hired: continue" : `Hire a divorce lawyer (${money(price(2000))})`, () => {
        if (ctx.lawyer) return nextStage(e, ctx);
        if ((state.money || 0) < price(2000)) return note("Not enough money", `A lawyer costs ${money(price(2000))}.`, null);
        state.money -= price(2000); ctx.fees += price(2000); ctx.lawyer = true;
        render(); save();
        note("Lawyer hired", "Your lawyer will protect your interests in the settlement and custody talks.");
        askMoney(e, ctx);
      }],
      [theirMoney > 0 ? "Try to hide some assets" : "Hide some money", () => {
        const smarts = (state.stats && state.stats.Smarts) || 50;
        const caught = chance(clamp(0.4 - smarts / 400 - (ctx.lawyer ? 0.08 : 0), 0.08, 0.8));
        if (caught) {
          const pen = Math.min(myMoney, price(ri(2000, 9000)));
          ctx.penalty += pen; e.rel = clamp((e.rel || 50) - ri(8, 15), 0, 100);
          sayIt(`I tried to hide assets in the divorce, and ${e.first}'s lawyer caught me.`);
          note("Caught hiding assets", `The court caught you hiding assets. It will hurt your settlement and your reputation.`);
          logger("Caught hiding assets in the divorce.");
        } else {
          const gain = Math.min(myMoney, price(ri(2500, 12000)));
          ctx.gain += gain;
          sayIt(`I hid some assets from ${e.first} in the divorce.`);
          note("Hidden assets", `You quietly moved ${money(gain)} where ${esc(e.first)} and the court will not see it.`);
          logger("Hid assets in the divorce.");
        }
        render(); save();
        nextStage(e, ctx);
      }],
    ];
    jCard({
      tag: "Divorce", iconSrc: E("1f4bc"), title: "Dividing the Money", surprise: !0,
      lead: `${esc(e.first)} and your lawyers sit down to divide the money and property.<br><br>How do you handle the settlement?`,
      rows: [
        ["Your money", money(myMoney)], ["Their money", money(theirMoney)], ["Your net worth", money(approxWorth())],
        ["Prenup", e.marriage && e.marriage.prenup ? "Yes" : "No"], ["Lawyer", ctx.lawyer ? "Yes" : "No"],
      ],
      choices,
    });
  }
  function nextStage(e, ctx) {
    const kids = minorsWith(e);
    if (kids.length) return askCustody(e, ctx, kids);
    finalizeDivorce(e, ctx);
  }
  function askCustody(e, ctx, kids) {
    const names = kids.map((k) => `${k.first} (age ${state.age + (k.ageOffset || 0)})`).join(", ");
    const bonds = kids.reduce((s, k) => s + (k.rel || 50), 0) / kids.length;
    const income = (state.job && state.job.pay) || (state.partJob && state.partJob.pay) || 0;
    const cost = ctx.lawyer ? 0 : price(1200);
    jCard({
      tag: "Divorce", iconSrc: E("1f46a"), title: "Custody Battle", surprise: !0,
      lead: `You have ${kids.length} minor child${kids.length > 1 ? "ren" : ""} with ${esc(e.first)}: ${esc(names)}.<br><br>Who gets custody?`,
      rows: [["Children", names], ["Your bond", `${Math.round(bonds)}/100`], ["Your income", income ? money(income) + "/yr" : "Unemployed"], ["Lawyer", ctx.lawyer ? "Yes" : "No"]],
      choices: [
        ["Fight for full custody", () => {
          if (cost && (state.money || 0) < cost) return note("Not enough money", `Filing the custody case costs ${money(cost)}.`, null);
          if (cost) { state.money -= cost; ctx.fees += cost; }
          const odds = clamp(0.15 + bonds / 250 + (income ? 0.16 : -0.05) + (ctx.lawyer ? 0.16 : 0) - (state.prison ? 0.25 : 0) + ((state.stats.Happiness || 50) >= 60 ? 0.04 : 0), 0.05, 0.9);
          render();
          if (chance(odds)) {
            kids.forEach((k) => { k.custody = "me"; k.rpCustodyParent = personId(e); });
            const amt = price(ri(2400, 7200));
            ctx.custody = "me"; ctx.support = { with: "me", from: "them", amount: amt, untilAge: state.age + Math.max(0, 18 - Math.min(...kids.map((k) => state.age + (k.ageOffset || 0)))) };
            sayIt(`I won full custody of ${names.split(",").join(" and")}.`);
            note("Full custody", `The court gave you full custody of your children. ${esc(e.first)} was ordered to pay child support.`);
            logger("Won full custody in the divorce.");
          } else {
            kids.forEach((k) => { k.custody = "partner"; k.rpCustodyParent = personId(e); });
            const amt = price(ri(2400, 7200));
            ctx.custody = "partner"; ctx.support = { with: "partner", from: "me", amount: amt, untilAge: state.age + Math.max(0, 18 - Math.min(...kids.map((k) => state.age + (k.ageOffset || 0)))) };
            sayIt(`I lost the custody battle for ${names.split(",").join(" and")}.`);
            note("Lost custody", `The court gave ${esc(e.first)} custody. You were ordered to pay child support.`);
            logger("Lost custody in the divorce.");
          }
          save();
          finalizeDivorce(e, ctx);
        }],
        ["Agree to shared custody", () => {
          kids.forEach((k) => { k.custody = "shared"; k.rpCustodyParent = personId(e); });
          ctx.custody = "shared"; ctx.support = null;
          sayIt("We agreed to shared custody.");
          logger("Agreed to shared custody.");
          save();
          finalizeDivorce(e, ctx);
        }],
        [`Let ${e.first} have custody`, () => {
          kids.forEach((k) => { k.custody = "partner"; k.rpCustodyParent = personId(e); });
          const amt = price(ri(1800, 6000));
          ctx.custody = "partner"; ctx.support = { with: "partner", from: "me", amount: amt, untilAge: state.age + Math.max(0, 18 - Math.min(...kids.map((k) => state.age + (k.ageOffset || 0)))) };
          sayIt(`I gave ${e.first} custody of the children.`);
          note("Custody agreed", `${esc(e.first)} gets custody. You will pay child support.`);
          logger("Gave partner custody.");
          save();
          finalizeDivorce(e, ctx);
        }],
      ],
    });
  }
  function finalizeDivorce(e, ctx) {
    if (!e || !e.marriage) return note("Divorce", "You are not married.", null);
    const settle = origSettle || (window.MARRIAGE && window.MARRIAGE.settle);
    if (typeof settle !== "function") return note("Divorce", "The marriage system is not loaded.", null);
    const t = typeof loverTitle === "function" ? loverTitle(e).toLowerCase() : "spouse";
    let r = null;
    try { r = settle(e); } catch (err) { console.warn("[relplus] settle", err); }
    if (!r) return note("Divorce", "The divorce could not be completed.", null);
    let extraGain = 0, extraPen = 0;
    if (ctx.gain > 0 && e.money > 0) { extraGain = Math.min(e.money, Math.round(ctx.gain)); state.money += extraGain; e.money -= extraGain; }
    if (ctx.penalty > 0) { extraPen = Math.min(state.money || 0, Math.round(ctx.penalty)); state.money -= extraPen; e.money = (e.money || 0) + extraPen; }
    if (ctx.support) {
      const rr = RP();
      rr.childSupport = (rr.childSupport || []).filter((o) => o.name !== fullName(e));
      rr.childSupport.push({ name: fullName(e), ...ctx.support, startAge: state.age, createdAge: state.age });
    }
    e.rpDivorce = { age: state.age, contested: !!ctx.contested, lawyer: !!ctx.lawyer, custody: ctx.custody || null, extraGain, extraPen, fees: ctx.fees || 0 };
    try { state.stats.Happiness = clamp((state.stats.Happiness || 50) - ri(4, 10)); } catch (err) {}
    sayIt(`I divorced my ${t}, ${e.first}.`);
    const lines = [];
    if (r.got) lines.push(`I received ${money(r.got + extraGain)} in the divorce settlement.`);
    else if (r.paid) lines.push(`I paid ${e.first} ${money(r.paid + extraPen)} in the divorce settlement.`);
    else lines.push("Neither of us owed the other anything in the divorce.");
    if (extraGain) lines.push(`Extra negotiated: +${money(extraGain)}.`);
    if (extraPen) lines.push(`Extra penalties: -${money(extraPen)}.`);
    if (ctx.fees) lines.push(`Legal fees: ${money(ctx.fees)}.`);
    if (ctx.custody) lines.push(`Custody: ${ctx.custody === "me" ? "you" : ctx.custody === "partner" ? e.first : "shared"}.`);
    if (ctx.support) lines.push(ctx.support.from === "me" ? `Child support: you pay ${money(ctx.support.amount)}/year until age ${ctx.support.untilAge}.` : `Child support: ${e.first} pays you ${money(ctx.support.amount)}/year until age ${ctx.support.untilAge}.`);
    lines.forEach((x) => sayIt(x));
    screen.classList.remove("open");
    note("Divorced", `You divorced your ${t}, ${esc(e.first)}.<br><br>${lines.map(esc).join("<br>")}`);
    logger(`Divorced ${fullName(e)}${ctx.contested ? " (contested)" : ""}.`);
    render(); save();
  }
  function askContest(e, ctx) {
    // spouse wants a divorce and you decide how to respond
    const rel = e.rel ?? 50;
    jCard({
      tag: typeof loverTitle === "function" ? loverTitle(e) : "Spouse", iconSrc: E("1f494"), title: "Your Spouse Wants a Divorce", surprise: !0,
      lead: `${esc(e.first)} says the marriage is over and wants a divorce.<br><br>What do you do?`,
      rows: [["Spouse", fullName(e)], ["Relationship", `${Math.round(rel)}/100`]],
      choices: [
        ["Accept and discuss terms", () => { ctx.initiator = "partner"; askMoney(e, ctx); }],
        ["Beg them to stay", () => {
          if (chance(clamp(0.2 + rel / 250, 0.08, 0.6))) {
            e.rel = clamp(rel + ri(5, 12), 0, 100); e.unhappyYears = 0;
            sayIt(`I begged ${e.first} not to divorce me, and they agreed to stay.`);
            note("Second chance", `${esc(e.first)} agreed to give the marriage another chance.`);
            render(); save();
          } else {
            sayIt(`I begged ${e.first} not to divorce me, but they refused.`);
            note("Refused", `${esc(e.first)} still wants a divorce.`);
            askMoney(e, ctx);
          }
        }],
        [`Refuse and fight it in court (${money(price(2000))})`, () => {
          if ((state.money || 0) < price(2000)) {
            note("Not enough money", `Fighting the divorce costs ${money(price(2000))}. You have to accept the terms instead.`);
            return askMoney(e, ctx);
          }
          state.money -= price(2000); ctx.fees += price(2000); ctx.contested = true; ctx.lawyer = true;
          render(); save();
          logger("Contested a spouse-initiated divorce.");
          askMoney(e, ctx);
        }],
      ],
    });
  }
  function processChildSupport() {
    const r = RP();
    if (r.supportAge === state.age) return;
    r.supportAge = state.age;
    if (!r.childSupport || !r.childSupport.length) return;
    r.childSupport = r.childSupport.filter((o) => !o.untilAge || state.age <= o.untilAge);
    for (const o of r.childSupport) {
      if (!o.amount || o.amount <= 0) continue;
      if (o.from === "me") {
        const pay = Math.min(state.money || 0, o.amount);
        state.money = (state.money || 0) - pay;
        if (pay < o.amount) {
          try { state.stats.Happiness = clamp((state.stats.Happiness || 50) - 2); } catch (e) {}
          sayIt(`I could not pay the full child support to ${o.name} this year.`);
        } else sayIt(`I paid ${money(pay)} in child support to ${o.name}.`);
      } else if (o.from === "them") {
        state.money = (state.money || 0) + o.amount;
        sayIt(`I received ${money(o.amount)} in child support from ${o.name}.`);
      }
    }
    render(); save();
  }

  // ---------------------------------------------------------------- yearly tick
  function eligibleCutCandidates() {
    const out = [];
    const consider = (p, role) => {
      if (!p || p.dead || blockInfo(p)) return;
      if (role === "parent" && state.age < 16) return;
      if (role === "child" && !(state.age >= 18 || (p.ageOffset || 0) + state.age >= 16)) return;
      const low = (p.rel || 0) <= 20;
      const args = (p.rpArgs || 0) >= 3;
      if (args || low) out.push({ p, role, severity: (p.rel || 0) <= 12 || args ? 2 : 1 });
    };
    (state.parents || []).forEach((p) => consider(p, "parent"));
    (state.family || []).forEach((p) => {
      if (!p || p.dead) return;
      if (p.kind === "child") consider(p, "child");
      else if (/sibling$/.test(p.kind || "")) consider(p, "sibling");
    });
    return out;
  }
  function tick() {
    if (typeof state === "undefined" || state.dead) return;
    const r = RP();
    processChildSupport();
    if (state.prison) { maybeStalkerTick(); return; }
    // political royal marriage first for royals
    if (politicalEligible() && state.age - r.lastPoliticalAge >= 2 && chance(politicalChance())) {
      const data = makePolitical();
      if (data) {
        r.lastPoliticalAge = state.age;
        queuePopup(() => { if (!state.dead) openPolitical(data); });
      }
    } else if (arrangedOn() && arrangedEligible() && state.age - r.lastArrangedAge >= 1 && chance(arrangedChance())) {
      tryArranged(true);
    }
    maybeStalkerTick();
    if (partnerNow() && state.age >= 16) partnerArgument(false);
    // cutting contact event
    if (state.age >= 16 && r.lastCutEventAge !== state.age) {
      const cands = eligibleCutCandidates().sort((a, b) => b.severity - a.severity || (a.p.rel || 0) - (b.p.rel || 0));
      if (cands.length) {
        const top = cands[0];
        const pCut = top.severity >= 2 ? 0.3 : 0.14;
        if (chance(pCut)) {
          const person = top.p, role = top.role;
          r.lastCutEventAge = state.age;
          queuePopup(() => { if (!state.dead && !blockInfo(person)) cutContactEvent(person, role); });
        }
      }
    }
    if (state.age >= 14 && (state.family || []).some((f) => f && !f.dead && /sibling$/.test(f.kind || "") && !blockInfo(f)) && chance(0.06)) {
      queuePopup(() => { if (!state.dead) siblingRandomEvent(); });
    }
  }

  // ---------------------------------------------------------------- UI hooks
  function injectLoveRow() {
    try {
      if (typeof sList === "undefined" || !sList.querySelector) return;
      if (sList.querySelector('[data-lv="matchmaker"]')) return;
      const app = sList.querySelector('[data-lv="app"]');
      if (!app) return;
      app.insertAdjacentHTML("afterend", `<div class="row" data-lv="matchmaker"><img src="emoji/1f91d.png" alt=""><div class="t"><b>Matchmaker</b><span>Pay a professional to arrange a relationship</span></div>${dots()}</div>`);
      const el = sList.querySelector('[data-lv="matchmaker"]');
      if (el) el.onclick = () => { if (typeof play === "function") play("choice"); matchmakerMenu(); };
    } catch (e) { console.warn("[relplus] love row", e); }
  }
  function injectStalkerRow() {
    try {
      if (typeof sList === "undefined" || !sList.querySelector) return;
      if (sList.querySelector('[data-rp-stalker]')) return;
      const r = RP();
      if (!r.stalker || !r.stalker.active) return;
      const st = r.stalker;
      sList.insertAdjacentHTML("beforeend", `<div class="row" data-rp-stalker="1"><img src="emoji/1f441-fe0f.png" alt=""><div class="t"><b>Stalker</b><span>${esc(st.kind === "stranger" ? "A stranger is watching you" : fullName(st))} · report or confront</span></div>${dots()}</div>`);
      const el = sList.querySelector("[data-rp-stalker]");
      if (el) el.onclick = () => { if (typeof play === "function") play("choice"); stalkerMenu(); };
    } catch (e) {}
  }
  function wrapOpen(name, afterFn) {
    if (typeof window[name] !== "function") return false;
    if (window[name].__flrpWrap) return true;
    const orig = window[name];
    const wrapped = function () {
      const out = orig.apply(this, arguments);
      try { afterFn.apply(this, arguments); } catch (e) { console.warn("[relplus] wrap " + name, e); }
      return out;
    };
    wrapped.__flrpWrap = true;
    window[name] = wrapped;
    return true;
  }
  function installUI() {
    wrapOpen("openLove", injectLoveRow);
    wrapOpen("openRelationships", injectStalkerRow);
    wrapFamilyScreen("openParent", "parent");
    wrapFamilyScreen("openChild", "child");
    wrapFamilyScreen("openRelative", "family");
    // marriage integration
    if (window.MARRIAGE && !window.MARRIAGE.__flrpDivorce) {
      origSettle = window.MARRIAGE.settle;
      const oldDiv = window.MARRIAGE.divorce;
      window.MARRIAGE.divorce = function (e) { return startDivorce(e, "me"); };
      const oldThey = window.MARRIAGE.theyDivorce;
      window.MARRIAGE.theyDivorce = function (e) { return askContest(e || state.spouse, { initiator: "partner", fees: 0, gain: 0, penalty: 0, lawyer: false, contested: false, custody: null, support: null, e }); };
      const oldRisk = window.MARRIAGE.divorceRisk;
      if (typeof oldRisk === "function") window.MARRIAGE.divorceRisk = function (e) {
        try { return clamp(oldRisk(e) + ((e.rpArgs || 0) >= 3 ? 0.05 : 0), 0, 0.95); } catch (err) { return oldRisk(e); }
      };
      window.MARRIAGE.__flrpDivorce = true;
    }
  }
  function installMenu(tries = 0) {
    if (!window.MOD_MENU || typeof window.MOD_MENU.addTab !== "function") {
      if (tries < 120) setTimeout(() => installMenu(tries + 1), 150);
      return;
    }
    try {
      if (window.MOD_MENU && !installMenu.done) {
        installMenu.done = true;
        window.MOD_MENU.addTab("Relations", (ctx) => {
          ctx.note(ctx.body, "Relationships Plus adds arranged marriages, royal political marriages, a matchmaker, cutting contact, more sibling interactions, stalkers, deeper divorce proceedings and partner arguments.");
          const on = arrangedOn();
          ctx.button(ctx.body, `${on ? "ON" : "OFF"} · Arranged marriage events`, (b) => {
            const next = setArranged(!arrangedOn());
            b.textContent = `${next ? "ON" : "OFF"} · Arranged marriage events`;
            b.classList.toggle("on", next);
            if (ctx.note) ctx.note(ctx.body, next ? "Arranged marriage proposals can appear when you are single and 18+." : "Arranged marriage proposals are turned off.");
          });
          ctx.note(ctx.body, "The chance of a proposal rises if you are royal, famous or rich. Refusing or blackmailing your family can make them shun you.");
        });
      }
    } catch (e) { console.warn("[relplus] mod menu", e); }
  }
  function boot(tries = 0) {
    try {
      if (typeof state === "undefined" || typeof jCard !== "function" || typeof queuePopup !== "function" || !document.getElementById("ageBtn") || typeof window.openLove !== "function" || typeof window.openRelationships !== "function" || typeof window.openParent !== "function") {
        if (tries < 200) return setTimeout(() => boot(tries + 1), 100);
      }
      if (!boot.installed) {
        boot.installed = true;
        installUI();
        document.getElementById("ageBtn").addEventListener("click", () => {
          setTimeout(() => { try { tick(); } catch (e) { console.warn("[relplus] tick", e); } }, 1250);
        });
      } else installUI();
      installMenu();
      console.log("[relationships-plus] loaded");
    } catch (e) { console.warn("[relplus]", e); if (tries < 200) setTimeout(() => boot(tries + 1), 100); }
  }

  window.FL_RELPLUS = {
    RP, arrangedOn, setArranged, arrangedChance, tryArranged, makeArranged, openArranged, acceptArranged, refuseArranged,
    blackmailFamily, completeMarriage, tryPolitical, makePolitical, openPolitical, politicalEligible, politicalChance,
    matchmaker, matchmakerMenu, startDivorce, askForDivorce, askMoney, askCustody, finalizeDivorce, askContest, minorsWith,
    partnerArgument, partnerNow, startStalkerEvent, stalkerEscalation, reportStalker, confrontStalker, stalkerMenu, endStalker,
    setCut, blockInfo, shunFamily, cutContactEvent, argueWith, siblingAction, siblingRandomEvent, tick, injectLoveRow,
    history: () => RP().history, stalker: () => RP().stalker, conditions: null,
  };
  boot();
})();
