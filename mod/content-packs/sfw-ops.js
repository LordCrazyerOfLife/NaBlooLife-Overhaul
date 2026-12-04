/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [mod] SF World: operaciones por pasos, estilo CQB (sfw-ops.js). Pack "sfw-ops". Necesita special-forces-world.
 * Una mision con `steps` ya no es una sola carta: cada paso (planeacion, aproximacion, entrada, limpieza...) te deja elegir
 * una opcion y esa opcion cambia el ruido (noise), el riesgo a rehenes (hostage), la inteligencia que juntas (intel) y el riesgo
 * de bajas (team). El resultado final (limpio / costoso / fallido) sale de TODO eso mas el estilo de tu unidad.
 * Para volver "por pasos" una mision existente: up(idUnidad, titulo, { steps, end }). */
(() => {
  "use strict";
  const W = window.FL_SFWORLD;
  if (!W || W.EXT.runOps) return;
  const { EXT, UNITS, rep, addRep, coverFor, endMission } = W;
  const pol = W.pol, st = () => state.stats;

  // ---------------------------------------------------------------- plantilla CQB (4 pasos)
  // opcion = [texto, tag de estilo, { noise, hostage, intel, team }, linea que se muestra]
  const cqb = (place, foe, hostages = true) => [
    { t: "Planning", d: `${place}. ${hostages ? "People are being held." : "The target is inside."} You have a few minutes before the window closes.`, c: [
      ["Study the layout and set up an overwatch", "recon", { intel: 2 }, "Your overwatch gives you the whole floor plan."],
      ["Go on the first window of opportunity", "assault", { noise: 1 }, "You take the first chance. Speed over information."],
      [`Open a line to ${foe} and stall`, "negotiate", { intel: 1, hostage: -1 }, "Talking buys you time and a little information."],
    ] },
    { t: "Approach", d: "How do you reach the door?", c: [
      ["Quiet approach on foot", "stealth", { noise: 0, team: 0 }, "You reach the stack unseen."],
      ["Vehicles or helicopter, fast and loud", "assault", { noise: 1, team: -1 }, "You are on the target in seconds, and they know it."],
      ["Through the neighbouring building", "stealth", { intel: 1 }, "You come in from a side nobody was watching."],
    ] },
    { t: "Entry", d: "The stack is on the door. Pick your breach.", c: [
      ["Explosive breach and flashbangs", "assault", { noise: 2, hostage: 1 }, "The door is gone and the room is full of noise."],
      ["Silent breach through a back door", "stealth", { team: 1 }, "The lock gives way without a sound."],
      ["Two breach points at the same instant", "rescue", { noise: 1 }, "They are split between two doors and cannot cover both."],
    ] },
    { t: hostages ? "Clearing the hostage room" : "Clearing the building", d: "Everything now depends on the next 30 seconds.", c: [
      ["Clear room by room", "assault", { team: 1 }, "You clear every room in order."],
      [hostages ? "Go straight to the hostage room" : "Go straight to the target", "rescue", { hostage: -1, team: 1 }, "You go straight for the main prize."],
      ["Hold the corridor and call them out", "negotiate", { hostage: 1 }, "You hold position and tell them it is over."],
    ] },
  ];
  const endGeneric = (place) => ({
    clean: `The operation in ${place} is over in minutes and nobody on your side is hurt.`,
    costly: `The operation in ${place} succeeds, but not cleanly. Someone on your team pays for it.`,
    failed: `The operation in ${place} falls apart. You get out, and not everyone with you does.`,
  });

  // ---------------------------------------------------------------- operaciones con nombre (pasos propios)
  const NAMED = {
    "sas|Operation Nimrod": { end: { clean: "The siege ends in 17 minutes. Five of the six gunmen are down and every remaining hostage walks out alive.", costly: "The embassy is retaken, but a hostage died during the assault and a fire gutted the first floor.", failed: "The assault stalls on the first floor. More hostages are lost than should have been." },
      steps: [
        { t: "Planning", d: "The Home Office has given the Regiment the building. A hostage was killed this morning and the gunmen threaten more at noon.", c: [["Build a model of the embassy from the neighbours' floor plans", "recon", { intel: 2 }, "A scale model lets every man learn his room."], ["Put a listening device on the wall and wait", "stealth", { intel: 1, noise: 0 }, "You hear where the hostages are being held."], ["Attack as soon as the first deadline passes", "assault", { noise: 1 }, "You choose speed over planning."]] },
        { t: "Approach", d: "Two teams: one on the roof, one at the ground floor. The balcony windows are shuttered.", c: [["Abseil from the roof to the first-floor balcony", "assault", { noise: 1, team: 0 }, "Eight men go down ropes on to the balcony."], ["Hold the ground floor team on the street", "stealth", { team: 0 }, "The ground team waits under cover."], ["Make a loud diversion on the street", "irregular", { noise: 1, hostage: -1 }, "The gunmen look at the street for a few seconds."]] },
        { t: "Entry", d: "The charges go on the frame. A rope snags on the way down.", c: [["Frame charges and stun grenades at once", "assault", { noise: 2, hostage: 1 }, "Every window goes at the same moment."], ["Cut the glass and enter quietly", "stealth", { team: 1, noise: 0 }, "You slip in through the cut window."], ["Delay one team to reduce risk", "rescue", { team: 1, hostage: -1 }, "You delay the second team to keep the hostages clear."]] },
        { t: "Clearing", d: "Smoke fills the rooms. A hostage is in the telex room.", c: [["Shoot first, identify second", "assault", { hostage: 2 }, "Fire at anything that moves."], ["Identify every target before firing", "rescue", { hostage: -1, team: 1 }, "You check each face. It takes a second longer."], ["Cover the hostages with your body", "rescue", { hostage: -2, team: 2 }, "You step between the hostages and the gunmen."]] },
      ] },
    "sayeret|Operation Thunderbolt (Entebbe)": { end: { clean: "The old terminal is yours in 53 minutes. Out of 106 hostages, almost all are on the planes.", costly: "The terminal is taken and the hostages are out, but the unit's commander is killed in the first minutes.", failed: "The motorcade is stopped early. The assault goes in under fire, and the hostages pay for it." },
      steps: [
        { t: "Planning", d: "100 hostages are held 4,000 km from home, and the Ugandan army guards the terminal. The Cabinet has not yet said yes.", c: [["Build a mock terminal from the architects' drawings", "recon", { intel: 2 }, "You rehearse in a copy of the building."], ["Plan around a Mercedes motorcade", "stealth", { intel: 1, noise: 0 }, "You borrow the head of state's own car."], ["Go in loud and hard", "assault", { noise: 2 }, "No tricks. Just speed."]] },
        { t: "Approach", d: "The Hercules lands at night with the lights off.", c: [["Land under the cover of another aircraft", "stealth", { noise: 0, team: 0 }, "The airport's own tower never sees you."], ["Land on the main runway with all lights on", "assault", { noise: 1, team: -1 }, "You land like a normal flight."], ["Drop paratroopers first", "irregular", { noise: 1, intel: 1 }, "A small team goes in ahead."]] },
        { t: "Entry", d: "The motorcade drives up to the old terminal. A sentry steps out.", c: [["Shoot the sentry with a silenced pistol", "stealth", { noise: 0, team: 1 }, "The sentry falls without a sound."], ["Keep driving and storm the door", "assault", { noise: 2 }, "You hit the door before the alarm."], ["Bluff with Ugandan uniforms", "irregular", { noise: 1, hostage: -1 }, "The guards hesitate for a second."]] },
        { t: "Clearing", d: "Hostages are lying on the floor. The hijackers are in the main hall.", c: [["Shout in Hebrew for the hostages to lie down", "rescue", { hostage: -2, team: 1 }, "The hostages flatten on the floor."], ["Fire on every armed man in sight", "assault", { hostage: 1, team: 1 }, "You fire into the hall."], ["Secure the exits first, then clear", "stealth", { team: 0, noise: 1 }, "You close the exits and work inward."]] },
      ] },
    "seal6|Operation Neptune Spear": { end: { clean: "The raid takes 38 minutes. You are back across the border with the target and a lot of paper, and nobody on the team is hurt.", costly: "A helicopter crashes in the yard. You finish the job, but the raid runs out of time and one teammate is wounded.", failed: "The raid runs out of luck at the wall. You leave with less than you came for." },
      steps: [
        { t: "Planning", d: "A compound in Abbottabad. The CIA is 'sixty to eighty percent' sure. The President wants an answer.", c: [["Rehearse in a full-size mock-up of the compound", "recon", { intel: 2 }, "You rehearse in a copy built in the desert."], ["Prepare two helicopters and a backup", "assault", { team: -1, intel: 1 }, "You plan for something to go wrong."], ["Plan a small, fast raid with no backup", "stealth", { noise: 0, team: 1 }, "A smaller footprint means less warning."]] },
        { t: "Approach", d: "Two stealth helicopters cross the border at low altitude.", c: [["Fly low through the valleys", "stealth", { noise: 0, team: 0 }, "The radars never see you."], ["Take the direct route and go fast", "assault", { noise: 1, team: -1 }, "You are on the compound quickly."], ["Land outside the walls and breach on foot", "irregular", { noise: 0, intel: 1 }, "You land beyond the wall."]] },
        { t: "Entry", d: "A helicopter loses lift in the yard and goes down hard.", c: [["Fast-rope and blow the wall", "assault", { noise: 2, team: 1 }, "The wall goes. The compound wakes up."], ["Use the crashed helicopter as cover and go in", "stealth", { noise: 1 }, "You turn the accident into cover."], ["Call for the backup helicopter", "rescue", { team: -1, noise: 1 }, "You use your reserve."]] },
        { t: "Clearing", d: "Three floors, a dozen rooms and a lot of unknowns. The clock is running.", c: [["Clear floor by floor", "assault", { team: 1 }, "You clear the building in order."], ["Go straight up to the third floor", "rescue", { team: 1, intel: 1 }, "You head for the target."], ["Collect every laptop and disk on the way", "recon", { intel: 2, noise: 1 }, "You carry out a mountain of intelligence."]] },
      ] },
    "sas|Operation Barras": { end: endGeneric("the Sierra Leone jungle"), steps: cqb("Eleven soldiers are held by the West Side Boys in a village on a river in Sierra Leone", "the rebels") },
    "commandosmarine|Le Ponant": { end: endGeneric("the Gulf of Aden"), steps: cqb("Pirates hold a luxury yacht and its crew", "the pirates") },
    "gign|Air France 8969": { end: endGeneric("Marseille airport"), steps: cqb("An airliner sits on the runway at Marseille with hijackers aboard", "the hijackers") },
    "alpha|Nord-Ost theatre siege": { end: endGeneric("a Moscow theatre"), steps: cqb("850 people are held in a Moscow theatre by armed militants", "the militants") },
    "sbs|Oil platform assault": { end: endGeneric("a North Sea platform"), steps: cqb("Armed men hold an oil platform in the North Sea", "the gunmen", false) },
    "alpha|Hijacked airliner": { end: endGeneric("Domodedovo airport"), steps: cqb("A hijacked airliner at Domodedovo", "the hijackers") },
    "gign|Dammartin hostage standoff": { end: endGeneric("a printing works at Dammartin"), steps: cqb("Two armed men are barricaded in a printing works with one hostage", "the gunmen") },
    "seal6|Hostage rescue, Somalia": { end: endGeneric("Somalia"), steps: cqb("A US aid worker is held in a camp in Somalia", "the kidnappers") },
    "sayeret|Sabena 571": { end: endGeneric("Lod airport"), steps: cqb("A hijacked airliner on the runway at Lod", "the hijackers") },
    "sayeret|Embassy hostage rescue": { end: endGeneric("an embassy abroad"), steps: cqb("Israeli diplomats are held in an embassy abroad", "the hostage-takers") },
    "jtf2|Hostage rescue, Haiti": { end: endGeneric("Port-au-Prince"), steps: cqb("An aid team is held in a Port-au-Prince compound", "the gang") },
    "jtf2|Counter-terror, Kandahar": { end: endGeneric("Kandahar"), steps: cqb("An insurgent cell sits in a compound in Kandahar", "the cell", false) },
    "ksk|Taliban commander": { end: endGeneric("Afghanistan"), steps: cqb("A commander sleeps in a compound", "the Taliban", false) },
    "legion|Kolwezi": { end: endGeneric("Kolwezi"), steps: cqb("Rebels hold a mining town with 3,000 civilians", "the rebels") },
    "maroon|Battle of Mount Longdon": { end: endGeneric("a ridge in the dark"), steps: cqb("Dug-in positions on a ridge, attacked at night over open ground", "the defenders", false) },
    "maroon|Airborne assault": { end: endGeneric("a hostile airfield"), steps: cqb("A battalion drops onto a hostile airfield before first light", "the garrison", false) },
    "spetsnaz|Operation Storm-333": { end: endGeneric("a palace in a foreign capital"), steps: cqb("A night attack on a palace guarded by loyal troops", "the guard", false) },
    "shayetet|Port infiltration": { end: endGeneric("a foreign port"), steps: cqb("A foreign port hides a weapons depot guarded from shore and sea", "the guards", false) },
    "sbs|Tanker boarding": { end: endGeneric("a tanker at sea"), steps: cqb("A hijacked tanker rides at anchor with armed men aboard", "the pirates") },
    "sas|Pebble Island raid": { end: endGeneric("an island airstrip"), steps: cqb("Aircraft sit on a remote island airstrip the task force wants gone", "the garrison", false) },
    "13rpima|Sabotage a bridge": { end: endGeneric("a river bridge"), steps: cqb("A key bridge lets a rebel column advance and your team has to drop it", "the sentries", false) },
    "unit269|Courier interception": { end: endGeneric("Beirut"), steps: cqb("A courier crosses Beirut with a laptop", "the courier", false) },
  };
  for (const [key, v] of Object.entries(NAMED)) {
    if (!v) continue;
    const [uid, title] = key.split("|"), u = UNITS.find((x) => x.id === uid), ms = u && u.missions.find((x) => x.t === title);
    if (ms) Object.assign(ms, v); else console.warn("[sfw-ops] sin mision:", key);
  }

  // ---------------------------------------------------------------- motor
  function runOps(u, ms) {
    const j = state.job, ctx = { noise: 0, hostage: 0, intel: 0, team: 0, tilt: 0, log: [] };
    const client = coverFor(ms.client);
    const surv = Math.round(0.45 * st().Health + 0.35 * st().Happiness + 0.2 * (j.perf ?? 50));
    const step = (i) => {
      const s = ms.steps[i];
      jCard({
        tag: u.name, iconSrc: `mil/${u.icon}.png`, title: `${ms.t}: ${s.t} (${i + 1}/${ms.steps.length})`, surprise: !0,
        lead: `${i === 0 ? `${ms.d}<br><br>` : ""}${s.d}${ctx.log.length ? `<br><br><small>${ctx.log[ctx.log.length - 1]}</small>` : ""}`,
        rows: [["Noise", "■".repeat(Math.max(0, ctx.noise)) || "—"], ["Intel", "■".repeat(Math.max(0, ctx.intel)) || "—"]],
        choices: s.c.map(([lab, tag, fx, line]) => [lab, () => {
          ctx.noise += fx.noise || 0; ctx.hostage += fx.hostage || 0; ctx.intel += fx.intel || 0; ctx.team += fx.team || 0;
          ctx.tilt += (u.style[tag] || 0); ctx.log.push(line);
          if (i + 1 < ms.steps.length) return setTimeout(() => step(i + 1), 250);
          setTimeout(() => finish(), 250);
        }]),
      });
    };
    function finish() {
      const p = Math.max(0.08, Math.min(0.95, 0.55 + ctx.tilt / 2 + 0.06 * ctx.intel - 0.07 * Math.max(0, ctx.noise) - 0.03 * Math.max(0, ctx.team) + (surv / 100 - 0.5) * 0.3 + ((j.perf ?? 50) - 50) / 300 - ms.danger * 0.12 - 0.02 * Math.max(0, ctx.hostage)));
      const r = Math.random();
      const kind = r < p * 0.55 ? "clean" : r < p ? "costly" : "failed";
      const extra = [];
      if (ctx.noise >= 4) extra.push("The alarm went up early.");
      if (ctx.intel >= 4) extra.push("Good intelligence kept you a step ahead.");
      if (ctx.hostage >= 2) extra.push("The hostages were in real danger at one point.");
      if (ctx.hostage <= -2) extra.push("You kept the hostages out of the line of fire.");
      const txt = `${ms.end[kind]}${extra.length ? "<br><br>" + extra.join(" ") : ""}`;
      const P = pol();
      if (kind === "clean") {
        j.perf = Math.min(100, j.perf + rint(8, 14)); j.loyaltyAdj = (j.loyaltyAdj || 0) + 3;
        st().Happiness = Math.min(100, st().Happiness + rint(3, 7)); renderStats(); addRep(client, rint(10, 16));
        say(`${ms.t}: a clean success.`); if (chance(0.4)) awardMedal("Bronze Star", { note: ms.t });
        endMission(u, ms, "clean", { ctx });
        return notice("Clean success", `${txt}<br><br>+performance. Standing with ${client} rises.`, null, !0);
      }
      if (kind === "costly") {
        st().Health = Math.max(1, st().Health - rint(5, 20)); j.perf = Math.min(100, j.perf + rint(2, 6)); renderStats(); addRep(client, rint(5, 9));
        const lost = chance(0.35 + 0.1 * Math.max(0, ctx.team)); if (lost) P.lost++;
        if (ctx.hostage >= 2 && chance(0.5)) P.guilt++;
        say(`${ms.t}: it worked, at a cost.`); if (chance(0.4)) awardMedal("Purple Heart", { note: ms.t });
        endMission(u, ms, "costly", { ctx, lost });
        return notice("Success, at a cost", `${txt}${lost ? "<br><br>A teammate did not come home." : ""}`, null, !0);
      }
      if (chance(Math.min(0.5, 0.055 * ms.danger * u.drawbacks.riskMul * (1 + 0.1 * Math.max(0, ctx.team))))) return (say(`I was killed during ${ms.t}.`), setTimeout(() => die(`${ms.t} (${u.name})`), 300));
      st().Health = Math.max(1, st().Health - rint(15, 40)); st().Happiness = Math.max(0, st().Happiness - rint(5, 12)); j.perf = Math.max(0, j.perf - 6); renderStats(); addRep(client, 1);
      const lost = chance(0.6); if (lost) P.lost++;
      if (ctx.hostage >= 1 && chance(0.6)) P.guilt++;
      say(`${ms.t}: the operation failed.`);
      endMission(u, ms, "failed", { ctx, lost });
      notice("Operation failed", `${txt}${lost ? "<br><br>A teammate did not come home." : ""}`, null, !0);
    }
    step(0);
  }
  EXT.runOps = runOps;
  W.ops = { cqb, runOps, count: Object.values(NAMED).filter(Boolean).length };
})();
