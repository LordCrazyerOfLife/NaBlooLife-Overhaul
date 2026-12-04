/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [mod] War Front (war-front.js). Pack "war-front". Reemplaza el tour de combate de Military > War (warCampaign) por:
 *  1. Batallas por pasos: terreno, avance, contacto, repliegue. Cada decision cambia exposicion, cohesion, inteligencia y bajas.
 *  2. Tu escuadron: 5 companeros con nombre, rasgo y vinculo, que persisten entre tours (heridos, caidos, desertores, reemplazos).
 *  3. Un frente que se mueve: cada guerra tiene frente (0-100), moral, suministros y fase (offensive / stalemate / counter / retreat)
 *     que cambia cada ano segun lo que hacen tu y los demas. Tu tour cae en la fase que toque.
 *  4. Rol segun rango: oficial = decisiones de mando; soldado = ordenes que obedeces, cuestionas o improvisas.
 *  5. Dilemas morales (civiles, prisioneros, ordenes) con culpa, honor e investigaciones.
 *  6. Vida entre tours: permisos, regreso a casa, trauma, flashbacks, tension en casa.
 *  7. Balance: un solo calculo de riesgo (Danger visible), herida grave = retiro medico con pension.
 * Datos: war-front-data.js (FL_WARFRONT_DATA). Estado: state.warfront (JSON puro). Si algo falla, cae al warCampaign original. */
(() => {
  "use strict";
  const DATA = window.FL_WARFRONT_DATA;
  if (window.FL_WARFRONT || !DATA || typeof window.warCampaign !== "function") return;
  const prevCampaign = window.warCampaign;
  const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const st = () => state.stats;
  const yr = () => state.birthYear + state.age;

  // ---------------------------------------------------------------- estado
  const wf = () => {
    const w = (state.warfront ||= {});
    w.wars ||= {}; w.squad ||= []; w.fallen ||= []; w.trauma ??= 0; w.honor ??= 0; w.guilt ??= 0; w.strain ??= 0;
    w.lastTour ??= -99; w.tours ??= 0; w.tickAge ??= -1; w.seenD ||= []; w.seenL ||= [];
    return w;
  };
  const PHASE_LABEL = { offensive: "Offensive", stalemate: "Stalemate", counter: "Enemy counter-offensive", retreat: "Retreat" };
  const phaseOf = (w) => (w.front < 25 ? "retreat" : w.trend <= -4 ? "counter" : w.front > 75 || w.trend >= 4 ? "offensive" : "stalemate");
  const warState = (key) => {
    const W = wf().wars;
    if (!W[key]) W[key] = { front: ri(40, 60), morale: ri(50, 70), supply: ri(45, 70), trend: 0, impact: 0, tours: 0 };
    W[key].phase = phaseOf(W[key]);
    return W[key];
  };
  const keyOf = (war) => `${(war && war.name) || "war"}|${state.country}`;

  // ---------------------------------------------------------------- terreno
  const TERRAIN = [
    ["urban", /city|capital|town|baghdad|gaza|aleppo|mosul|sarajevo|beirut|grozny|kabul|donbas|marawi|mariupol|kyiv|kiev|tripoli/i],
    ["jungle", /vietnam|jungle|congo|philippin|colombia|sierra|panama|grenada|cambod|laos|borneo|somalia/i],
    ["mountain", /afghan|kashmir|kargil|chechen|caucasus|mountain|tigray|kurd|hindu|himalaya|korea/i],
    ["desert", /desert|iraq|kuwait|libya|sahel|mali|yemen|syria|sinai|sudan|chad|lebanon|israel|gulf/i],
    ["sea", /sea|ocean|gulf of|island|falkland|strait|red sea/i],
    ["arctic", /arctic|siberia|finland|norway|winter/i],
    ["forest", /europe|bosnia|kosovo|georgia|ukraine|poland|germany|forest|northern ireland|normandy/i],
  ];
  const terrainOf = (place) => { const t = TERRAIN.find(([, re]) => re.test(place || "")); return t ? t[0] : "any"; };

  // ---------------------------------------------------------------- escuadron
  const FIRST = ["Alex", "Maria", "Jamal", "Ivan", "Chen", "Sofia", "Tariq", "Ben", "Lena", "Omar", "Rosa", "Dmitri", "Kofi", "Nina", "Pablo", "Yuki", "Sam", "Anya", "Luca", "Hana", "Marek", "Ines", "Tomas", "Zara"];
  const LAST = ["Reyes", "Novak", "Okafor", "Kim", "Hughes", "Moretti", "Haddad", "Petrov", "Silva", "Cohen", "Dubois", "Kowalski", "Nguyen", "Brandt", "Mendez", "Sato", "Fraser", "Lindqvist", "Barzani", "Costa"];
  // casMul: multiplica TU riesgo de baja y la del escuadron; tilt: bonus por tag de opcion; tags: rasgos con mecanica propia
  const TRAITS = {
    medic: { label: "Medic", desc: "Fewer of the wounded die", cas: -0.35 },
    sniper: { label: "Sniper", desc: "Better at reconnaissance and overwatch", tilt: { recon: 0.05, support: 0.03 } },
    veteran: { label: "Veteran", desc: "Steady under fire", tilt: { assault: 0.02, defend: 0.02, flank: 0.02 } },
    rookie: { label: "Rookie", desc: "Eager and exposed", cas: 0.3 },
    zealot: { label: "Zealot", desc: "Fights hard, crosses lines", tilt: { assault: 0.05 }, lines: !0 },
    joker: { label: "Joker", desc: "Keeps the squad's spirits up", cohesion: 1 },
    coward: { label: "Nervous", desc: "May break under pressure", deserts: !0 },
    brother: { label: "Brother-in-arms", desc: "Would die for you", cohesion: 1, bond: 25 },
  };
  const newMember = (trait) => ({ name: `${pick(FIRST)} ${pick(LAST)}`, trait: trait || pick(Object.keys(TRAITS)), bond: ri(35, 60), status: "ok", tours: 0 });
  function ensureSquad() {
    const sq = wf().squad;
    while (sq.filter((m) => m.status !== "kia" && m.status !== "deserted").length < 5) sq.push(newMember(sq.length === 0 ? "veteran" : sq.length === 1 ? "medic" : null));
    return sq;
  }
  const active = () => wf().squad.filter((m) => m.status === "ok");
  const members = () => wf().squad.filter((m) => m.status === "ok" || m.status === "wounded");
  const hasTrait = (t) => active().some((m) => m.trait === t);
  const tilt = (tag) => active().reduce((a, m) => a + ((TRAITS[m.trait].tilt || {})[tag] || 0), 0);
  const squadLine = (m) => `${m.name} (${TRAITS[m.trait].label}${m.status === "wounded" ? ", wounded" : ""})`;

  // ---------------------------------------------------------------- rol
  const tier = () => (typeof milTier === "function" ? milTier(state.job) : "junior");
  const isCommander = () => /officer|senior/.test(tier());
  const roleLabel = () => ({ junior: "Rifleman", nco: "Squad leader", officer: "Platoon commander", senior: "Company commander" }[tier()] || "Soldier");
  function roleStep() {
    if (isCommander() || tier() === "nco")
      return { t: "Command decision", d: "You are the one deciding. The squad is looking at you for the next move.", c: [
        ["Lead from the front", "assault", { exposure: 1, cohesion: 2, cas: 1 }, "You led from the front and the squad followed without a word."],
        ["Direct from where you can see everything", "support", { intel: 1, cohesion: 0 }, "You directed from a position where you could see the whole fight."],
        ["Split the squad and flank", "flank", { exposure: 1, intel: 1, cas: 1 }, "You split the squad and sent half around the side."],
        ["Pull back and wait for support", "defend", { exposure: -1, cohesion: -1 }, "You held back and let the fight come to you."],
      ] };
    return { t: "Orders", d: "Your sergeant gives you an order. It is not the one you would have chosen.", c: [
      ["Obey it exactly", "defend", { cohesion: 1 }, "You obeyed to the letter."],
      ["Question it, quietly", "negotiate", { cohesion: -1, intel: 1 }, "You asked and he listened, a little."],
      ["Obey, and improvise when it falls apart", "flank", { exposure: 1, cas: 1 }, "You followed the order until it stopped making sense, then you did what worked."],
    ] };
  }

  // ---------------------------------------------------------------- tour
  function danger(risk, ph) { const v = risk * ({ retreat: 1.25, counter: 1.15, stalemate: 1, offensive: 0.95 }[ph] || 1); return v >= 1.3 ? "Extreme" : v >= 1 ? "High" : v >= 0.7 ? "Moderate" : v >= 0.4 ? "Low" : "Very low"; }
  const fmt = (s, war, place, op) => String(s).replace(/\{place\}/g, place).replace(/\{op\}/g, op).replace(/\{foe\}/g, war && typeof warFoe === "function" ? warFoe(war) : "the enemy");
  const sfTilt = (tag) => { const W = window.FL_SFWORLD, j = state.job; const u = W && j && j.sfw && W.UNITS.find((x) => x.id === j.sfw); return (u && u.style && u.style[tag]) || 0; };

  function tour([op, place, flag, risk = 1, war]) {
    const j = state.job, w = wf(), key = keyOf(war), ws = warState(key), terr = terrainOf(place + " " + (war ? war.name : ""));
    ensureSquad();
    const d = { battles: war && war.peace ? 2 : 4, k: 0, won: 0, valor: 0, wounded: !1, mixed: 0, lost: 0, fallen: [], exposureSum: 0, used: new Set() };
    const finish = () => endTour(d, [op, place, flag, risk, war], ws);
    const next = () => {
      if (state.dead || !state.job) return;
      if (d.k >= d.battles) return finish();
      const tpls = DATA.BATTLES.filter((b) => (b.terrain === "any" || b.terrain === terr) && (b.phases.includes("any") || b.phases.includes(ws.phase)) && !d.used.has(b.id));
      const pool = tpls.length ? tpls : DATA.BATTLES.filter((b) => b.terrain === "any" || b.terrain === terr);
      const tpl = pick(pool.length ? pool : DATA.BATTLES); d.used.add(tpl.id); d.k++;
      battle(tpl, d, [op, place, flag, risk, war], ws, () => (shouldDilemma(d) ? dilemma(d, war, place, () => setTimeout(next, 250)) : setTimeout(next, 250)));
    };
    // sala de guerra: frente, fase, tu rol y tu escuadron
    const sq = members();
    crimeSnd && crimeSnd("BugleCharge");
    say(`I volunteered for a combat tour in ${place} for ${op}.`);
    jCard({
      tag: "War room", iconSrc: flag === "x" || !flag ? "mil/x-fire.png" : `flags/${flag}.png`, title: `${op} · ${place}`, surprise: !0,
      lead: `${war && war.desc ? war.desc + "<br><br>" : ""}Phase: <b>${PHASE_LABEL[ws.phase]}</b>.${ws.phase === "retreat" ? " The front is collapsing." : ws.phase === "offensive" ? " Momentum is with your side." : ws.phase === "counter" ? " The enemy is pushing back hard." : " Neither side is moving."}`,
      rows: [["Front", `${Math.round(ws.front)}/100`], ["Morale", `${Math.round(ws.morale)}`], ["Supplies", `${Math.round(ws.supply)}`], ["Your role", roleLabel()], ["Danger", danger(risk, ws.phase)], ...sq.map((m) => [m.name, `${TRAITS[m.trait].label}${m.status === "wounded" ? " · wounded" : ""} · bond ${m.bond}`])],
      choices: [["Begin the tour", () => next()]],
    });
  }

  function battle(tpl, d, args, ws, done) {
    const [op, place, flag, risk, war] = args, j = state.job;
    const steps = [roleStep(), ...tpl.steps];
    const ctx = { exposure: 0, cohesion: 0, intel: 0, cas: 0, tilt: 0, log: [] };
    const run = (i) => {
      const s = steps[i];
      jCard({
        tag: "Military", iconSrc: flag === "x" || !flag ? "mil/x-fire.png" : `flags/${flag}.png`, title: `${tpl.t}: ${s.t} (${d.k}/${d.battles})`, surprise: !0,
        lead: `${i === 0 ? `${op} · ${place}<br><br>${fmt(tpl.d, war, place, op)}<br><br>` : ""}${fmt(s.d, war, place, op)}${ctx.log.length ? `<br><br><small>${ctx.log[ctx.log.length - 1]}</small>` : ""}`,
        rows: [["Exposure", "■".repeat(Math.max(0, ctx.exposure)) || "—"], ["Intel", "■".repeat(Math.max(0, ctx.intel)) || "—"], ["Squad", members().map((m) => m.name.split(" ")[0]).join(", ") || "—"]],
        choices: s.c.map(([lab, tag, fx, line]) => [lab, () => {
          ctx.exposure += fx.exposure || 0; ctx.cohesion += fx.cohesion || 0; ctx.intel += fx.intel || 0; ctx.cas += fx.cas || 0;
          ctx.tilt += tilt(tag) + sfTilt(tag); ctx.log.push(line);
          if (i + 1 < steps.length) return setTimeout(() => run(i + 1), 220);
          setTimeout(() => resolve(tpl, ctx, d, args, ws, done), 220);
        }]),
      });
    };
    run(0);
  }

  // un solo calculo de riesgo (punto 7): resultado -> bajas del escuadron -> tu riesgo
  function resolve(tpl, ctx, d, args, ws, done) {
    const [op, place, flag, risk, war] = args, j = state.job, w = wf();
    const phaseMod = { offensive: 0.04, stalemate: 0, counter: -0.04, retreat: -0.08 }[ws.phase] || 0;
    const p = clamp(0.5 + ctx.tilt + 0.05 * ctx.intel + 0.04 * ctx.cohesion - 0.06 * Math.max(0, ctx.exposure) + phaseMod + ((j.perf ?? 50) - 50) / 300 + (ws.morale - 50) / 400 + (hasTrait("joker") ? 0.02 : 0) - 0.1 * (risk - 0.8), 0.08, 0.95);
    const r = Math.random(), kind = r < p * 0.55 ? "win" : r < p ? "mixed" : "loss";
    d.exposureSum += Math.max(0, ctx.exposure);
    ws.impact += { win: 3, mixed: 1, loss: -3 }[kind]; ws.morale = clamp(ws.morale + { win: 3, mixed: 0, loss: -4 }[kind]); ws.supply = clamp(ws.supply - ri(1, 4));
    const out = [];
    // escuadron
    const mult = { win: 0.45, mixed: 1.2, loss: 2.2 }[kind], medic = hasTrait("medic") ? 0.65 : 1;
    for (const m of members().filter((x) => x.status === "ok")) {
      const rk = TRAITS[m.trait].cas ? 1 + TRAITS[m.trait].cas : 1;
      const pm = clamp(0.035 * risk * mult * (1 + 0.12 * ctx.cas) * medic * rk, 0, 0.6);
      m.tours += 0; if (!chance(pm)) continue;
      if (chance(0.36 * (hasTrait("medic") && m.trait !== "medic" ? 0.8 : 1))) {
        m.status = "kia"; w.fallen.push({ name: m.name, trait: m.trait, place, year: yr() }); d.fallen.push(m);
        const grief = Math.round((m.bond / 50) * ri(6, 12)); st().Happiness = clamp(st().Happiness - grief); w.trauma = clamp(w.trauma + Math.round(m.bond / 8));
        if (isCommander() && ctx.exposure >= 3) w.guilt++;
        out.push(`<b>${m.name}</b> was killed.`);
      } else { m.status = "wounded"; out.push(`${m.name} was wounded.`); }
    }
    // tu
    const pHit = clamp(0.05 + 0.12 * risk * mult * (1 + 0.12 * ctx.cas) * (j.sf ? 0.75 : 1) * (isCommander() ? 0.9 : 1), 0, 0.85);
    let youLine = "";
    if (chance(pHit)) {
      if (chance((isCommander() ? 0.1 : 0.14) * (j.sf ? 0.8 : 1) * (kind === "loss" ? 1.3 : 1) * (hasTrait("medic") ? 0.85 : 1))) {
        say(`I was killed in action in ${place}.`); return setTimeout(() => die(`being killed in action in ${place}`), 300);
      }
      d.wounded = !0; typeof hurt === "function" && hurt();
      st().Health = clamp(st().Health - ri(15, 40)); st().Happiness = clamp(st().Happiness - ri(5, 15)); w.trauma = clamp(w.trauma + 4);
      youLine = "<br><br>You were wounded in the fighting."; say(`I was wounded in action in ${place}.`);
    }
    if (kind === "win") { d.won++; d.valor += 2.2 + 0.2 * Math.max(0, ctx.exposure); j.perf = clamp(j.perf + ri(2, 5)); }
    else if (kind === "mixed") { d.mixed++; d.valor += 1.4; } else { d.lost++; d.valor += 0.6; }
    members().filter((m) => m.status === "ok").forEach((m) => (m.bond = clamp(m.bond + (kind === "win" ? 3 : 1) + (TRAITS[m.trait].cohesion || 0))));
    renderStats();
    const title = { win: "Victory", mixed: "A costly gain", loss: "Setback" }[kind];
    notice(title, `${fmt(tpl.end[kind], args[4], place, op)}${out.length ? `<br><br>${out.join("<br>")}` : ""}${youLine}<br><br><small>Front ${Math.round(ws.front)} · morale ${Math.round(ws.morale)}</small>`, () => {
      if (st().Health <= 20 && d.wounded && state.job) return medicalCard(() => done());
      done();
    }, !0);
  }

  function medicalCard(cont) {
    const j = state.job, pension = Math.max(8000, Math.round(0.02 * Math.max(1, j.tenure || 1) * j.pay));
    jCard({ tag: "Military", iconSrc: "mil/x-ambulance.png", title: "Medical board", surprise: !0,
      lead: "The doctors say your wounds are serious. You can leave with a disability pension, or stay and push your luck.",
      rows: [["Pension", `${usd ? usd(pension) : pension}/year`], ["Health", `${st().Health}%`]],
      choices: [["Accept medical retirement", () => { state.retired = { pension, emp: `the ${j.c}` }; state.veteran = { ...(state.veteran || {}), branch: j.c, end: state.age, wounded: !0 }; state.job = null; renderAvatar(); say("I was medically retired after my wounds."); notice("Retired", `You leave the ${j.c} with a pension.`, null, !0); }], ["Stay and keep serving", () => cont()]] });
  }

  // ---------------------------------------------------------------- dilemas
  function shouldDilemma(d) { return d.k >= 2 && d.k < d.battles && chance(0.45) && wf().seenD.length < DATA.DILEMMAS.length + 5; }
  function dilemma(d, war, place, cont) {
    const w = wf(), pool = DATA.DILEMMAS.filter((x) => !w.seenD.includes(x.id)), dl = pick(pool.length ? pool : DATA.DILEMMAS);
    w.seenD.push(dl.id); if (w.seenD.length > DATA.DILEMMAS.length) w.seenD = [dl.id];
    jCard({ tag: "Conscience", iconSrc: "mil/x-radio.png", title: dl.t, surprise: !0, lead: fmt(dl.d, war, place, ""),
      choices: dl.c.map(([lab, fx, line, medal]) => [lab, () => {
        w.guilt = Math.max(0, w.guilt + (fx.guilt || 0)); w.honor += fx.honor || 0; st().Happiness = clamp(st().Happiness + (fx.happy || 0)); w.trauma = clamp(w.trauma + Math.max(0, fx.guilt || 0) * 3);
        active().forEach((m) => (m.bond = clamp(m.bond + 2 * (fx.cohesion || 0)))); renderStats();
        const W = window.FL_SFWORLD; if (W && fx.guilt > 0) W.pol().guilt += Math.min(1, fx.guilt);
        say(line.replace(/\bYou\b/g, "I").replace(/\byou\b/g, "I"));
        if (medal && chance(0.25)) awardMedal("Army Commendation Medal", { note: dl.t });
        notice("Aftermath", line, () => { if (fx.inq && chance(fx.inq)) inquiry(dl, cont); else cont(); }, !0);
      }]) });
  }
  function inquiry(dl, cont) {
    const j = state.job, w = wf();
    jCard({ tag: "Military", iconSrc: "mil/x-policeman.png", title: "Board of inquiry", surprise: !0,
      lead: `Investigators want to know exactly what happened: "${dl.t}". Somebody talked.`,
      choices: [
        ["Tell the truth", () => { w.guilt = Math.max(0, w.guilt - 1); w.honor++; if (j) j.perf = clamp(j.perf - 10); renderStats(); say("I told the inquiry the truth."); notice("On the record", "The board notes your honesty. It does not make it easy.", cont, !0); }],
        ["Deny it and ask the squad to back you", () => { if (chance(0.5)) { say("The inquiry accepted our account."); return notice("Closed", "The inquiry closes for lack of evidence.", cont, !0); } if (j) j.perf = clamp(j.perf - 25); active().forEach((m) => (m.bond = clamp(m.bond - 10))); w.honor -= 2; renderStats(); notice("They did not buy it", "Two of the squad contradicted you. Your career takes a hit.", cont, !0); }],
        ["Blame a dead man", () => { w.guilt++; w.honor -= 3; if (chance(0.3)) { say("I was court-martialed after the inquiry."); if (state.job) { state.job = null; state.veteran = { ...(state.veteran || {}), branch: j.c, end: state.age, dishonorable: !0 }; renderAvatar(); } return notice("Court-martial", "The dead man's family produced a letter. You were dishonourably discharged.", () => { setTimeout(() => typeof arrest === "function" && arrest("war crimes"), 400); }, !0); } notice("Case closed", "Nobody pushes it. You live with it.", cont, !0); }]] });
  }

  // ---------------------------------------------------------------- fin del tour (mismas medallas que el original, mas honor)
  function endTour(d, args, ws) {
    const [op, place, flag, risk, war] = args, j = state.job, w = wf();
    if (!j || state.dead) return;
    const o = [], n = d.valor / d.battles, won = d.won + d.mixed * 0.5;
    d.wounded && o.push("Purple Heart");
    won >= d.battles - 0.01 && n >= 2.4 && chance(0.08 + 0.02 * w.honor) && d.wounded ? o.push("Medal of Honor")
      : d.won === d.battles && n >= 2.4 && chance(0.35 + 0.03 * w.honor) ? o.push(chance(0.3) ? "Distinguished Service Cross" : "Silver Star")
      : n >= 1.5 && won >= 2 && chance(0.6) ? o.push("Bronze Star")
      : won && o.push(typeof branchMedal === "function" ? branchMedal("Achievement Medal", j.c) : "Good Conduct Medal");
    o.forEach((a) => awardMedal(a, { where: place, why: a === "Purple Heart" ? "wounds received in action" : "valor in combat", op }));
    j.perf = clamp(j.perf + 3 * d.won); j.tours = (j.tours || 0) + 1; j.warYear = state.age; w.tours++; w.lastTour = state.age; ws.tours++;
    w.trauma = clamp(w.trauma + Math.round(d.exposureSum * 1.5 + d.fallen.length * 4));
    members().forEach((m) => { m.tours++; if (m.status === "wounded") m.status = "ok"; });
    ensureSquad();
    crimeSnd && crimeSnd("BugleSuccess");
    say(`I came home from ${op}${o.length ? ` with the ${o.join(" and the ")}` : ""}.`);
    const awards = (a) => { if (a >= o.length) return; const nn = o[a]; setTimeout(() => jCard({ tag: "Award", iconSrc: "mil/x-flag-us.png", title: nn, lead: `${nn === "Purple Heart" ? `For wounds received in action in ${place}` : `For ${nn === "Medal of Honor" ? "conspicuous gallantry above and beyond the call of duty" : "valor in combat"} in ${place}`}.`, ok: () => awards(a + 1) }), 300); };
    jCard({ tag: "Military", iconSrc: flag === "x" || !flag ? "mil/x-fire.png" : `flags/${flag}.png`, title: "Tour Complete",
      lead: `Your tour in ${place} for ${op} is over. The war goes on without you.` + (o.length ? `<div class="award-row">${o.map((e) => `<img src="mil/${MEDALS[e][0]}.png" alt="" title="${e}">`).join("")}</div>` : ""),
      rows: [["Battles", `${d.won} won · ${d.mixed} costly · ${d.lost} lost`], ["Wounded", d.wounded ? "Yes" : "No"], ["Squad lost", d.fallen.length ? d.fallen.map((m) => m.name).join(", ") : "Nobody"], ["Front now", `${Math.round(ws.front)}/100 · ${PHASE_LABEL[ws.phase]}`], ["Awards", o.length ? o.join(", ") : "None"]],
      ok: () => awards(0) });
  }

  // ---------------------------------------------------------------- cada ano: el frente se mueve + vida entre tours
  function yearTick() {
    const w = wf(); if (w.tickAge === state.age) return; w.tickAge = state.age;
    const live = typeof activeWars === "function" ? activeWars().map((x) => keyOf(x)) : [];
    for (const [k, ws] of Object.entries(w.wars)) {
      if (!live.includes(k)) { delete w.wars[k]; continue; }
      const delta = ri(-7, 7) + ws.impact * 0.8 + (ws.morale - 50) / 25 + (ws.supply - 50) / 25;
      ws.front = clamp(ws.front + delta); ws.trend = Math.round(delta); ws.impact = 0;
      ws.morale = clamp(ws.morale + ri(-5, 5) + (delta > 0 ? 2 : -2)); ws.supply = clamp(ws.supply + ri(-6, 6));
      ws.phase = phaseOf(ws);
    }
    w.squad.forEach((m) => { if (m.status === "wounded") m.status = "ok"; });
    w.trauma = clamp(w.trauma - 1);
    // desertores: nerviosos con la moral baja
    const live0 = Object.values(w.wars);
    if (live0.some((x) => x.morale < 35)) active().filter((m) => TRAITS[m.trait].deserts && chance(0.25)).forEach((m) => { m.status = "deserted"; });
  }
  function offTour() {
    const j = state.job, w = wf();
    if (!j || state.dead || state.prison) return;
    if (!(typeof isMil === "function" && isMil())) return;
    if (w.tours === 0) return;
    const sinceTour = state.age - w.lastTour;
    if (sinceTour === 1 && chance(0.7)) return setTimeout(() => whenClear(homecoming), 800);
    if (w.trauma >= 45 && chance(0.25 + w.trauma / 300)) return setTimeout(() => whenClear(flashback), 800);
    if (sinceTour >= 1 && chance(0.28)) { const pool = DATA.LEAVE.filter((x) => !w.seenL.includes(x.id)); const ev = pick(pool.length ? pool : (w.seenL = [], DATA.LEAVE)); w.seenL.push(ev.id); setTimeout(() => whenClear(() => leave(ev)), 800); }
  }
  function leave(ev) {
    const w = wf();
    jCard({ tag: "Leave", iconSrc: "mil/x-tent.png", title: ev.t, surprise: !0, lead: ev.d,
      choices: ev.c.map(([lab, fx, line]) => [lab, () => {
        st().Happiness = clamp(st().Happiness + (fx.happy || 0)); st().Health = clamp(st().Health + (fx.health || 0));
        w.strain = clamp(w.strain + (fx.strain || 0)); w.trauma = clamp(w.trauma + (fx.trauma || 0)); if (fx.money && typeof state.money === "number") state.money += fx.money;
        renderStats(); say(line.replace(/\bYou\b/g, "I").replace(/\byou\b/g, "I")); notice(ev.t, line, null, !0);
      }]) });
  }
  function homecoming() {
    const w = wf(), bad = w.trauma >= 35;
    jCard({ tag: "Veteran", iconSrc: "mil/x-flag-us.png", title: "Coming home", surprise: !0,
      lead: bad ? "The plane lands and nobody on the tarmac is looking at you the way you expected. You are home, but part of you is still there." : "You are home. Everything is loud and bright and normal, and you keep expecting it to stop.",
      choices: [
        ["Talk to somebody who has been there", () => { w.trauma = clamp(w.trauma - 14); st().Happiness = clamp(st().Happiness + 5); renderStats(); say("I talked to somebody who had been there."); notice("Helps", "It does not fix it. It makes it smaller.", null, !0); }],
        ["Throw yourself back into work", () => { state.job && (state.job.perf = clamp(state.job.perf + 5)); w.trauma = clamp(w.trauma + 4); notice("Busy", "Work keeps your hands full and your head quiet. Mostly.", null, !0); }],
        ["Drink until it is quiet", () => { st().Health = clamp(st().Health - 5); st().Happiness = clamp(st().Happiness - 2); w.trauma = clamp(w.trauma + 3); w.strain = clamp(w.strain + 4); renderStats(); notice("It comes back", "It is quiet for the evening. Then it is morning.", null, !0); }]] });
  }
  function flashback() {
    const w = wf();
    jCard({ tag: "Veteran", iconSrc: "mil/x-ambulance.png", title: "A loud noise", surprise: !0,
      lead: `A car backfires in the street and you are on the ground before you know it. ${w.fallen.length ? `For a second you saw ${pick(w.fallen).name}'s face.` : ""}`,
      choices: [["See a counsellor", () => { w.trauma = clamp(w.trauma - 18); st().Happiness = clamp(st().Happiness + 4); renderStats(); notice("Counselling", "It takes a few sessions before the first useful sentence.", null, !0); }], ["Say nothing and keep going", () => { w.trauma = clamp(w.trauma + 3); st().Happiness = clamp(st().Happiness - 4); renderStats(); }]] });
  }
  document.getElementById("ageBtn").addEventListener("click", () => {
    try { if (state.dead) return; yearTick(); setTimeout(() => !state.dead && offTour(), 100); } catch (e) { console.warn("[war-front] year", e); }
  });

  // ---------------------------------------------------------------- reemplaza el tour; si algo falla, el original
  window.warCampaign = function (args) {
    try { return tour(args); } catch (e) { console.warn("[war-front] tour", e); return prevCampaign.apply(this, arguments); }
  };
  window.FL_WARFRONT = { DATA, TRAITS, tour, battle, resolve, dilemma, inquiry, yearTick, offTour, homecoming, flashback, leave, phaseOf, terrainOf, warState, wf, ensureSquad, roleStep, danger, endTour };
})();
