/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [mod] Carrera especial "Road to Power" (dictator.js). Usa FL_DICT_DATA (dictator-data.js), FL_LEADERS (leaders.js),
 * FL_TIMELINE (timeline.js). Estado: state.regime (JSON puro, por vida).
 * Fases: "path" (camino al poder: coup/party/legal/dynasty/puppet) -> "power" (turno del regimen cada año) -> "over".
 * El jugador es SIEMPRE un personaje ficticio. Historia alternativa: si hay gobernante real, su destino es inventado
 * (pool FATES); si no hay, el predecesor es un gobernante falso. Cada evento historico del pais posterior al cambio
 * tiene 50% de pasar (una tirada por evento) y no se inventan eventos de reemplazo. Legado solo personal. */
(() => {
  "use strict";
  if (window.FL_DICTATOR) return;
  const CAREER = "Road to Power";
  const ICON = "emoji/1f3db-fe0f.png";
  const CROWN = "emoji/1f451.png";
  const D = () => window.FL_DICT_DATA;
  const MET = ["army", "elite", "popular", "treasury", "stability", "foreign"];
  const LABEL = { army: "Army loyalty", elite: "Elite support", popular: "Popular support", treasury: "Treasury", stability: "Stability", foreign: "Foreign standing", terror: "Terror" };
  const PATH_ORDER = ["coup", "party", "legal", "dynasty", "puppet"];
  const clampN = (n, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, Math.round(n)));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const year = () => state.birthYear + state.age;
  const eraKey = () => {
    const y = year();
    return y < 1946 ? "early" : y < 1985 ? "mid" : "modern";
  };
  const q = (fn) => (typeof queuePopup === "function" ? queuePopup(fn) : setTimeout(fn, 400));
  const countryName = () => (window.COUNTRIES && COUNTRIES[state.country] ? COUNTRIES[state.country][0] : "your country");
  const RU = () => window.FL_DICT_RULES || { RULES: [], MILITARY: [], OPINION: [[0, "Tolerated"]] };
  const opinion = (pop) => (RU().OPINION.find(([min]) => pop >= min) || RU().OPINION[RU().OPINION.length - 1])[1];
  const eraOk = (list) => !list || !list.length || list.includes("any") || list.includes(eraKey());

  // ---------------------------------------------------------------- estado
  const R = () => state.regime || null;
  function newRegime(path) {
    return {
      phase: "path", path, prog: 0, country: state.country, startAge: state.age,
      m: { army: 50, elite: 50, popular: 50, treasury: 45, stability: 45, foreign: 50 },
      terror: 10, terrorPeak: 10, years: 0, scars: [], seenSteps: {}, seenEv: {}, seenNews: {},
      act: { age: -1, n: 0 }, decree: { age: -1, n: 0, offer: [] }, rules: {}, war: null, mil: -1, civ: -1, shield: 0, sum: 0, n: 0, pred: null, news: 0, skipped: 0,
    };
  }
  function applyFx(r, fx) {
    for (const [k, v] of Object.entries(fx || {})) {
      if (k === "terror") {
        r.terror = clampN(r.terror + v);
        r.terrorPeak = Math.max(r.terrorPeak, r.terror);
      } else if (k in r.m) r.m[k] = clampN(r.m[k] + v);
    }
  }
  const addScar = (r, s) => s && s.text && r.scars.push({ y: year(), text: s.text, cost: s.cost || 0 });

  // ---------------------------------------------------------------- UI helpers
  function bars(r) {
    return [...MET.map((k) => [LABEL[k], r.m[k]]), [LABEL.terror, r.terror]];
  }
  function simple(title, lead, after, rows) {
    jCard({ tag: CAREER, iconSrc: CROWN, title, lead, rows, choices: [["OK", after || (() => {})]] });
  }

  // ---------------------------------------------------------------- inicio
  function pathAvail(id) {
    const y = year();
    if (id === "dynasty" && !state.royal) return "You were not born into a ruling family.";
    if (id === "puppet") {
      const side = window.FL_WW2DATA && FL_WW2DATA.sideOf(state.country, y);
      const ok = (y >= 1939 && y <= 1945 && (side === "occupied" || side === "colony")) || (y >= 1946 && y <= 1989);
      if (!ok) return "No foreign power is installing rulers here right now.";
    }
    return null;
  }
  function openStart() {
    if (!D()) return notice(CAREER, "This career is not ready yet.", null, !0);
    if (state.age < 25) return notice(CAREER, "You need to be at least 25 to chase power.", null, !0);
    if (state.prison) return notice(CAREER, "Nobody takes power from a cell.", null, !0);
    jCard({
      tag: CAREER,
      iconSrc: CROWN,
      title: "Road to Power",
      lead: `You are a nobody in ${countryName()} and you want to rule it. Real history, real consequences: this will cost people their lives, and the final page remembers them.<br><br>Which road do you take?`,
      close: !0,
      choices: PATH_ORDER.map((id) => [
        D().PATHS[id].name,
        () => {
          const why = pathAvail(id);
          if (why) return notice(D().PATHS[id].name, why, openStart, !0);
          state.regime = newRegime(id);
          say(`I decided to chase power: ${D().PATHS[id].name.toLowerCase()}.`);
          if (id === "dynasty") state.regime.prog = 25;
          simple(D().PATHS[id].name, D().PATHS[id].intro, openHub);
        },
      ]),
    });
  }

  // ---------------------------------------------------------------- camino al poder
  function actsLeft(r) {
    if (r.act.age !== state.age) r.act = { age: state.age, n: 0 };
    return 2 - r.act.n;
  }
  function nextStep(r) {
    const steps = D().PATHS[r.path].steps;
    return steps.find((s) => !r.seenSteps[s.id] && eraOk(s.era)) || steps.find((s) => !r.seenSteps[s.id]) || null;
  }
  function advance() {
    const r = R();
    if (!r || r.phase !== "path") return openHub();
    if (actsLeft(r) <= 0) return notice(CAREER, "You have done all you can this year. Time must pass.", openHub, !0);
    const st = nextStep(r);
    if (!st) {
      r.prog = Math.max(r.prog, 100);
      return notice(CAREER, "There is nothing left to prepare. The moment is yours to choose.", openHub, !0);
    }
    r.seenSteps[st.id] = 1;
    r.act.n++;
    jCard({
      tag: D().PATHS[r.path].name,
      iconSrc: CROWN,
      title: st.title,
      lead: st.text,
      bars: [["Progress", r.prog]],
      choices: st.choices.map((c) => [
        c.t,
        () => {
          r.prog = clampN(r.prog + (c.prog || 0));
          applyFx(r, c.fx);
          addScar(r, c.scar);
          c.log && say(c.log);
          if (c.risk && chance(c.risk.p)) {
            if (c.risk.end === "killed") {
              state.regime = null;
              return void setTimeout(() => die(c.risk.cause || "a plot against the state"), 300);
            }
            state.regime = null;
            say("My plot was discovered and I was arrested.");
            return void setTimeout(() => arrest("plotting against the state"), 300);
          }
          c.out ? notice(st.title, c.out, openHub, !0) : openHub();
        },
      ]),
    });
  }
  const SEIZE_BASE = { coup: 45, party: 48, legal: 54, dynasty: 58, puppet: 52 };
  function seizeChance(r) {
    return clampN((SEIZE_BASE[r.path] || 50) + (r.m.army - 50) / 4 + (r.m.elite - 50) / 6 + (r.m.popular - 50) / 8, 25, 85);
  }
  function seize() {
    const r = R();
    if (r.lastSeize === state.age) return notice(CAREER, "Not again so soon. Wait until next year.", openHub, !0);
    r.lastSeize = state.age;
    if (chance(seizeChance(r) / 100)) return takeOver(r);
    if ((r.path === "legal" || r.path === "dynasty") && (r.fails = (r.fails || 0) + 1) < 3) {
      r.prog = 60;
      r.m.popular = clampN(r.m.popular - 6);
      r.m.elite = clampN(r.m.elite - 6);
      say(r.path === "legal" ? "I lost my bid for power at the polls." : "The succession went to someone else, for now.");
      return notice(CAREER, r.path === "legal" ? "Your bid failed. Rebuild your support and try again." : "The succession was blocked. Rebuild your position and try again.", openHub, !0);
    }
    if (r.path === "legal" || r.path === "dynasty") {
      state.regime = null;
      say("My chance at power passed and never came back.");
      return notice(CAREER, "After three failed attempts, your chance has passed. You can start over on another road.", null, !0);
    }
    r.prog = 45;
    if (chance(0.4)) {
      state.regime = null;
      say("I tried to seize power and failed.");
      return void setTimeout(() => die("a failed seizure of power"), 300);
    }
    state.regime = null;
    say("I tried to seize power and failed. I was arrested.");
    notice(CAREER, "The attempt collapsed. You were arrested.", () => arrest("attempting to overthrow the government"), !0);
  }

  // ---------------------------------------------------------------- tomar el poder
  function fakeName() {
    const n = D().NAMES;
    return `${pick(n.first)} ${pick(n.last)}`;
  }
  function takeOver(r) {
    const y = year();
    const real = window.FL_LEADERS && FL_LEADERS.at(state.country, y)[0];
    const name = real ? real.n : fakeName();
    const fate = pick(D().FATES);
    r.pred = { name, real: !!real, regime: real ? real.r : "authoritarian", fate: fate.text.replace("{name}", name) };
    r.phase = "power";
    r.years = 0;
    r.tookAge = state.age;
    r.tookYear = y;
    r.m.army = clampN(r.m.army, 40, 80);
    say(`I took power in ${countryName()}.`);
    jCard({
      tag: CAREER,
      iconSrc: CROWN,
      title: "You rule",
      lead: `${r.pred.fate}<br><br>Power in ${countryName()} is yours now. Every decree has a cost, and history will keep the count.${real ? "<br><br><i>Alternate history: this version of events never happened.</i>" : ""}`,
      choices: [["Begin", openHub]],
    });
  }

  // ---------------------------------------------------------------- turno del regimen
  function decreesLeft(r) {
    if (r.decree.age !== state.age) r.decree = { age: state.age, n: 0, offer: [] };
    return 2 - r.decree.n;
  }
  function openDecrees() {
    const r = R();
    if (!r || r.phase !== "power") return openHub();
    if (decreesLeft(r) <= 0) return notice(CAREER, "Your decrees for this year are issued.", openHub, !0);
    if (!r.decree.offer.length) {
      const all = D().DECREES.filter((d) => !d.minTerror || r.terror >= d.minTerror);
      r.decree.offer = [...all].sort(() => Math.random() - 0.5).slice(0, 5).map((d) => d.id);
    }
    const list = r.decree.offer.map((id) => D().DECREES.find((d) => d.id === id)).filter(Boolean);
    jCard({
      tag: CAREER,
      iconSrc: CROWN,
      title: "Decrees",
      lead: `Choose how to rule this year (${decreesLeft(r)} left).<br><br>${list.map((d) => `<b>${d.name}</b>: ${d.desc}`).join("<br>")}`,
      bars: bars(r),
      close: !0,
      choices: list.map((d) => [
        d.name,
        () => {
          r.decree.n++;
          r.decree.offer = r.decree.offer.filter((i) => i !== d.id);
          applyFx(r, d.fx);
          addScar(r, d.scar);
          say(`I issued a decree: ${d.name.toLowerCase()}.`);
          openHub();
        },
      ]),
    });
  }
  function score(r) {
    const avg = r.n ? r.sum / r.n : 50;
    const cost = r.scars.reduce((a, s) => a + s.cost, 0);
    return clampN(avg * 0.7 + Math.min(r.years, 25) * 1.2 - r.terrorPeak * 0.35 - cost * 2.5);
  }
  function legacyHtml(r, endTitle, endText) {
    const sc = score(r);
    const tier = [...D().LEGACY.tiers].sort((a, b) => b.min - a.min).find((t) => sc >= t.min) || D().LEGACY.tiers[0];
    const worst = [...r.scars].sort((a, b) => b.cost - a.cost).slice(0, 5);
    return (
      `<b>${endTitle}</b><br>${endText}<br><br>` +
      `<b>${tier.title}</b> (legacy ${sc}/100): ${tier.text}<br><br>` +
      (worst.length ? `<b>What your rule cost</b><br>${worst.map((s) => `${s.y}: ${s.text}`).join("<br>")}<br><br>` : "") +
      `<i>${D().LEGACY.note}</i>` +
      (r.pred && r.pred.real ? "<br><br><i>Alternate history.</i>" : "")
    );
  }
  function record(r, type, e) {
    r.phase = "over";
    r.end = { type, title: e.title, y: year(), score: score(r) };
    (state.regimeLegacy ||= []).push({ ...r.end, country: r.country, years: r.years, alt: !!(r.pred && r.pred.real) });
  }
  function endRegime(type, cause) {
    const r = R();
    if (!r || r.phase !== "power") return;
    const e = pick(D().ENDINGS[type] || D().ENDINGS.overthrown);
    record(r, type, e);
    const html = legacyHtml(r, e.title, e.text);
    const showAfter = (fn) => jCard({ tag: "Legacy", iconSrc: CROWN, title: "Legacy", lead: html, choices: [["Close the book", fn]] });
    if (type === "assassinated") {
      say(`My rule ended: ${e.title.toLowerCase()}.`);
      return void showAfter(() => setTimeout(() => die(cause || "assassination"), 200));
    }
    if (type === "retired") {
      say("I handed over power and withdrew from public life.");
      return void showAfter(() => {});
    }
    // caida: carcel, exilio o muerte segun el terror
    const roll = Math.random(),
      pd = 0.12 + r.terror / 250,
      pp = 0.3;
    say(`My rule ended: ${e.title.toLowerCase()}.`);
    showAfter(() => {
      if (roll < pd) return void setTimeout(() => die(cause || "the fall of my regime"), 200);
      if (roll < pd + pp) return void setTimeout(() => arrest("crimes against the state"), 200);
      state.money = Math.round(state.money * 0.3);
      state.exiled = (state.exiled || 0) + 1;
      notice("Exile", "You fled the country with what you could carry. You are no longer in power.", null, !0);
    });
  }
  function openLegacySoFar() {
    const r = R();
    const lines = r.scars.length ? r.scars.slice(-6).map((s) => `${s.y}: ${s.text}`).join("<br>") : "Nothing yet. That will change.";
    simple("Your record", `Years in power: ${r.years}<br>Legacy so far: ${score(r)}/100<br><br>${lines}`, openHub);
  }
  function retire() {
    const r = R();
    if (!r || r.phase !== "power") return;
    jCard({
      tag: CAREER,
      iconSrc: CROWN,
      title: "Hand over power?",
      lead: "You can step down and leave office on your own terms. It cannot be undone.",
      choices: [["Hand over power", () => endRegime("retired")], ["Not yet", openHub]],
    });
  }

  // ---------------------------------------------------------------- ejercito, civiles, guerra
  function openMilitary() {
    const r = R();
    if (!r || r.phase !== "power") return openHub();
    if (r.mil === state.age) return notice(CAREER, "The generals have their orders for this year.", openHub, !0);
    const list = RU().MILITARY;
    jCard({
      tag: CAREER,
      iconSrc: CROWN,
      title: "The military",
      lead: `One order per year. The army decides whether you stay in power.<br><br>${list.map((a) => `<b>${a.name}</b>: ${a.desc}`).join("<br>")}`,
      bars: bars(r),
      close: !0,
      choices: list.map((a) => [
        a.name,
        () => {
          r.mil = state.age;
          applyFx(r, a.fx);
          addScar(r, a.scar);
          if (a.shield) r.shield = a.shield;
          say(`I gave a military order: ${a.name.toLowerCase()}.`);
          const cr = crisis(r);
          cr ? endRegime(cr) : openHub();
        },
      ]),
    });
  }
  function openRules(page) {
    const r = R();
    if (!r || r.phase !== "power") return openHub();
    const all = RU().RULES,
      per = 5,
      pg = Math.max(0, Math.min(page, Math.ceil(all.length / per) - 1)),
      slice = all.slice(pg * per, pg * per + per);
    const on = (id) => r.rules[id] != null;
    jCard({
      tag: CAREER,
      iconSrc: CROWN,
      title: "Civil rules and laws",
      lead: `Laws stay in force and weigh on the country every year. One change per year.<br><br>${slice.map((x) => `<b>${on(x.id) ? "[IN FORCE] " : ""}${x.name}</b>: ${x.desc}`).join("<br>")}`,
      bars: bars(r),
      close: !0,
      choices: [
        ...slice.map((x) => [
          (on(x.id) ? "Repeal: " : "Enact: ") + x.name,
          () => {
            if (r.civ === state.age) return notice(CAREER, "You already changed the laws this year.", () => openRules(pg), !0);
            r.civ = state.age;
            if (on(x.id)) {
              delete r.rules[x.id];
              applyFx(r, { popular: 4, terror: -3 });
              say(`I repealed a law: ${x.name.toLowerCase()}.`);
            } else {
              r.rules[x.id] = year();
              applyFx(r, x.fx);
              addScar(r, x.scar);
              say(`I enacted a law: ${x.name.toLowerCase()}.`);
            }
            const cr = crisis(r);
            cr ? endRegime(cr) : openHub();
          },
        ]),
        ...(all.length > per ? [[pg * per + per < all.length ? "More laws" : "First page", () => openRules(pg * per + per < all.length ? pg + 1 : 0)]] : []),
      ],
    });
  }
  function openWar() {
    const r = R();
    if (!r || r.phase !== "power") return openHub();
    if (r.years < 1) return notice(CAREER, "Consolidate your rule before sending the army abroad.", openHub, !0);
    const names = Object.values(window.COUNTRIES || {}).map((c) => c[0]).filter((n) => n && n !== countryName());
    const rival = [0, 1, 2].map(() => pick(names));
    const strs = [35, 55, 75];
    const tag = (s) => (s < 45 ? "weaker" : s < 65 ? "comparable" : "stronger");
    jCard({
      tag: CAREER,
      iconSrc: CROWN,
      title: "Declare war",
      lead: "A war can unite a country or destroy a regime, and it will cost lives on both sides. Whom do you attack?",
      bars: bars(r),
      close: !0,
      choices: rival.map((n, i) => [
        `${n} (${tag(strs[i])} army)`,
        () => {
          r.war = { name: n, str: strs[i], prog: 0, years: 0, y0: year() };
          applyFx(r, { foreign: -10, popular: 4, army: 2 });
          addScar(r, { text: `You took your country to war against ${n}.`, cost: 2 });
          say(`I declared war on ${n}.`);
          simple("War", `Your country is at war with ${n}. Their army looks ${tag(strs[i])} than yours. Keep the army paid and the treasury full.`, openHub);
        },
      ]),
    });
  }
  function makePeace() {
    const r = R();
    if (!r || !r.war) return openHub();
    const n = r.war.name;
    r.war = null;
    applyFx(r, { popular: -6, foreign: 4 });
    say(`I made peace with ${n}.`);
    simple("Peace", `You sued for peace with ${n}. Some call it weakness; the fighting stops.`, openHub);
  }
  function warYear(r) {
    const w = r.war;
    if (!w) return;
    w.years++;
    const m = r.m;
    w.prog += (m.army - 50) / 8 + (m.treasury - 40) / 25 + rint(-7, 7) - (w.str - 50) / 7;
    m.treasury = clampN(m.treasury - 4);
    m.army = clampN(m.army - 1);
    m.popular = clampN(m.popular - 1.5);
    m.foreign = clampN(m.foreign - 1);
    const res = w.prog >= 35 ? "victory" : w.prog <= -35 ? "defeat" : w.years >= 8 ? "stalemate" : null;
    if (!res) return;
    r.war = null;
    if (w.years >= 4) addScar(r, { text: `The war with ${w.name} dragged on for ${w.years} years.`, cost: 1 });
    if (res === "victory") {
      applyFx(r, { popular: 12, army: 8, treasury: 8, foreign: -3 });
      say(`We won the war against ${w.name}.`);
      q(() => simple("Victory", `After ${w.years} years your army prevailed over ${w.name}. The streets celebrate; the families of the fallen do not.`, openHub));
    } else if (res === "defeat") {
      applyFx(r, { army: -25, popular: -18, stability: -18, elite: -8, foreign: -8 });
      say(`We lost the war against ${w.name}.`);
      q(() => simple("Defeat", `Your army was beaten by ${w.name}. The country is humiliated and the regime is shaken.`, openHub));
    } else {
      applyFx(r, { popular: -3, treasury: -3 });
      say(`The war with ${w.name} ended without a winner.`);
      q(() => simple("Stalemate", `The war with ${w.name} ended without a winner after ${w.years} years.`, openHub));
    }
  }

  function openHub() {
    const r = R();
    if (!r || r.phase === "over") {
      if (r && r.phase === "over") {
        return simple("Road to Power", `Your rule ended in ${r.end.y}: ${r.end.title}. You can chase power again.`, () => {
          state.regime = null;
          openStart();
        });
      }
      return openStart();
    }
    if (r.phase === "path") {
      const ready = r.prog >= 100;
      return jCard({
        tag: CAREER,
        iconSrc: CROWN,
        title: D().PATHS[r.path].name,
        lead: ready ? "Everything is in place. The moment is yours to choose." : "Keep building support. Every move carries risk.",
        bars: [["Progress", r.prog], ["Army loyalty", r.m.army], ["Elite support", r.m.elite], ["Popular support", r.m.popular]],
        close: !0,
        choices: [
          [`Advance the plan (${actsLeft(r)} left this year)`, advance],
          ...(ready ? [["Seize power now", seize]] : []),
          ["Abandon the plan", () => ((state.regime = null), say("I abandoned my ambitions of power."))],
        ],
      });
    }
    jCard({
      tag: CAREER,
      iconSrc: CROWN,
      title: `Ruler of ${countryName()}`,
      lead: `Years in power: ${r.years}. The people see you as: <b>${opinion(r.m.popular)}</b>.${r.war ? `<br>At war with <b>${r.war.name}</b> (year ${r.war.years + 1}).` : ""}`,
      bars: bars(r),
      close: !0,
      choices: [
        [`Issue decrees (${decreesLeft(r)} left)`, openDecrees],
        [r.mil === state.age ? "Military (done this year)" : "Command the military", openMilitary],
        [r.civ === state.age ? "Civil rules (done this year)" : "Civil rules and laws", () => openRules(0)],
        [r.war ? "Sue for peace" : "Declare war", r.war ? makePeace : openWar],
        ["Your record", openLegacySoFar],
        ["Hand over power", retire],
      ],
    });
  }

  // ---------------------------------------------------------------- tick anual
  function crisis(r) {
    const m = r.m;
    if (m.army <= 0 || m.elite <= 0) return "overthrown";
    if (m.stability <= 0 || (m.popular <= 0 && m.stability < 25)) return "revolution";
    if (m.foreign <= 5 && m.army < 35) return "invaded";
    return null;
  }
  // riesgo anual de caida aunque ningun medidor llegue a 0: el poder se desgasta
  function hazard(r) {
    const m = r.m;
    const h =
      (r.shield > 0 ? 0.004 : 0.012) + Math.max(0, 45 - m.army) / 250 + Math.max(0, 45 - m.elite) / 250 + Math.max(0, 40 - m.stability) / 200 +
      Math.max(0, 35 - m.popular) / 400;
    if (chance(h)) return { type: m.stability < Math.min(m.army, m.elite) ? "revolution" : "overthrown" };
    const a = (r.terror > 45 ? 0.006 + r.terror / 4000 : 0.003) + Math.max(0, 35 - m.popular) / 2500;
    if (chance(a)) return { type: "assassinated", cause: "an assassination" };
    return null;
  }
  function eventFor(r) {
    const y = year(),
      ek = eraKey();
    const ok = D().EVENTS.filter(
      (e) =>
        !r.seenEv[e.id] &&
        eraOk(e.era) &&
        (!e.war || (y >= e.war[0] && y <= e.war[1])) &&
        (!e.when || (e.when.max != null ? r.m[e.when.meter] <= e.when.max : r.m[e.when.meter] >= e.when.min)),
    );
    const war = ok.filter((e) => e.war);
    return war.length && chance(0.6) ? pick(war) : ok.length ? pick(ok) : null;
  }
  function showEvent(r, ev) {
    r.seenEv[ev.id] = 1;
    jCard({
      tag: CAREER,
      iconSrc: CROWN,
      title: ev.title,
      lead: ev.text,
      bars: bars(r),
      choices: ev.choices.map((c) => [
        c.t,
        () => {
          applyFx(r, c.fx);
          addScar(r, c.scar);
          c.log && say(c.log);
          if (c.end && chance(c.end.p)) return void endRegime(c.end.type, c.end.cause);
          const cr = crisis(r);
          if (cr) return void endRegime(cr);
          c.out ? notice(ev.title, c.out, null, !0) : null;
        },
      ]),
    });
  }
  function yearTick() {
    const r = R();
    if (!r || r.phase !== "power" || state.dead || !D()) return;
    if (state.prison) return;
    r.years++;
    const m = r.m;
    // deriva anual: el miedo compra orden pero cuesta apoyo; el dinero sostiene al ejercito
    m.popular = clampN(m.popular - r.terror / 25 + (m.treasury - 50) / 40);
    m.stability = clampN(m.stability + r.terror / 60 + (m.popular - 50) / 30 - 0.7);
    m.treasury = clampN(m.treasury + (m.stability - 40) / 30 - 0.8);
    m.army = clampN(m.army + (m.treasury < 30 ? -2 : m.treasury > 60 ? 0.5 : -0.4));
    m.elite = clampN(m.elite + (m.popular < 30 ? -1.5 : 0.2) - r.terror / 55 - (r.terror > 60 ? 0.6 : 0));
    m.foreign = clampN(m.foreign + (50 - m.foreign) / 10 - (r.terror > 60 ? 1 : 0));
    r.terror = clampN(r.terror - 1);
    for (const x of RU().RULES)
      if (r.rules[x.id] != null && x.yr) for (const [k, v] of Object.entries(x.yr)) if (k in m) m[k] = clampN(m[k] + v);
    if (r.shield > 0) r.shield--;
    warYear(r);
    r.sum += (m.popular + m.stability + m.treasury) / 3;
    r.n++;
    // historia real del pais: 50% de pasar, una tirada por evento
    if (window.FL_TIMELINE) {
      FL_TIMELINE.eventsAt(year(), state.country)
        .filter((e) => e.w >= 3 && !r.seenNews[e.y + e.t])
        .slice(0, 2)
        .forEach((e) => {
          r.seenNews[e.y + e.t] = 1;
          if (chance(0.5)) {
            m.stability = clampN(m.stability - rint(1, 4));
            say(`In the news: ${e.t}.`);
          } else r.skipped++;
        });
    }
    const cr = crisis(r) || hazard(r);
    if (cr) return q(() => endRegime(cr.type || cr, cr.cause));
    if (chance(0.85)) {
      const ev = eventFor(r);
      if (ev) q(() => showEvent(r, ev));
    }
    typeof renderStats === "function" && renderStats();
  }

  // ---------------------------------------------------------------- muerte en el cargo
  function wrapDie() {
    if (typeof die !== "function" || die.__dict) return;
    const orig = die;
    const wrapped = function (cause) {
      const r = R();
      if (r && r.phase === "power" && !r.end) {
        try {
          const e = pick(D().ENDINGS.died);
          record(r, "died", e);
          say(`I died in office after ${r.years} years in power. Legacy ${r.end.score}/100.`);
        } catch (e) {
          console.warn("[dictator] die", e);
        }
      }
      return orig.apply(this, arguments);
    };
    wrapped.__dict = 1;
    try {
      die = wrapped; // eslint-disable-line no-global-assign
    } catch (e) {
      console.warn("[dictator] no pude envolver die", e);
    }
  }

  // ---------------------------------------------------------------- arranque
  function boot() {
    if (typeof openSpecialCareers !== "function" || !document.getElementById("ageBtn") || typeof sList === "undefined")
      return setTimeout(boot, 60);
    const orig = openSpecialCareers;
    openSpecialCareers = function () {
      const res = orig.apply(this, arguments);
      try {
        const r = R();
        const sub = r && r.phase === "power" ? `Ruler of ${countryName()} · ${r.years} yrs` : r && r.phase === "path" ? `${D() ? D().PATHS[r.path].name : ""} · ${r.prog}%` : "Seize power. Rule. Face history.";
        const html = `<div class="row sp-pack" id="spDictator"><img src="${ICON}" alt=""><div class="t"><b>${CAREER}</b><span>${sub}</span></div>${typeof CHEV !== "undefined" ? CHEV : ""}</div>`;
        const first = sList.querySelector(".sp-pack");
        first ? first.insertAdjacentHTML("beforebegin", html) : sList.insertAdjacentHTML("beforeend", html);
        document.getElementById("spDictator").onclick = () => (typeof play === "function" && play("choice"), openHub());
      } catch (e) {
        console.warn("[dictator] menu", e);
      }
      return res;
    };
    document.getElementById("ageBtn").addEventListener("click", () =>
      setTimeout(() => {
        try {
          yearTick();
        } catch (e) {
          console.warn("[dictator] yearTick", e);
        }
      }, 350),
    );
    wrapDie();
    window.FL_DICTATOR = { seize, seizeChance, open: openHub, tick: yearTick, state: R, score, endRegime, takeOver, advance, newRegime, openDecrees };
  }
  boot();
})();
