/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [mod] Special Forces World (special-forces-world.js). Pack "special-forces-world" (content-packs.js). Necesita Military Expanded.
 * 13 unidades de elite extranjeras como DATOS (UNITS) + un motor generico:
 *   - Seleccion por fases: cada unidad tiene sus propias pruebas (survivability, loyalty, intelligence rating...). No se "desbloquea": te la ganas.
 *   - Misiones con nombre que solo esa unidad hace (missions[]), con estilo propio (style) y desventajas (drawbacks).
 *   - Capa politica (state.sfPol): reputacion por pais, ofertas extranjeras, sospecha de doble agente, Legion = identidad cubierta por Francia.
 * Para agregar una unidad: una entrada nueva en UNITS (ver SAS como molde). No hay codigo por unidad. */
(() => {
  "use strict";
  if (window.FL_SFWORLD) return;

  // ---------------------------------------------------------------- metricas (0-100)
  const st = () => state.stats;
  const job = () => state.job;
  const METRICS = {
    phys: () => st().Health,
    swim: () => Math.round(0.8 * st().Health + 0.2 * (job().perf ?? 50)),
    surv: () => Math.round(0.45 * st().Health + 0.35 * st().Happiness + 0.2 * (job().perf ?? 50)), // Survivability score
    mind: () => Math.round(0.6 * st().Happiness + 0.4 * st().Smarts),
    intel: () => Math.min(100, Math.round(0.65 * st().Smarts + 0.2 * (job().perf ?? 50) + 3 * (job().rank || 0))), // Intelligence rating
    lead: () => Math.min(100, Math.round(0.4 * st().Smarts + 0.35 * (job().perf ?? 50) + 5 * (job().rank || 0))),
    loyal: () => Math.max(0, Math.min(100, Math.round(0.6 * (job().perf ?? 50) + 3 * Math.min(10, job().tenure || 0) + (job().loyaltyAdj || 0)))), // Loyalty score
  };
  const LABEL = { surv: "Survivability score", loyal: "Loyalty score", intel: "Intelligence rating", lead: "Leadership", swim: "Swimming", phys: "Fitness", mind: "Resilience" };
  const m = (k) => METRICS[k]();

  // ---------------------------------------------------------------- UNIDADES (datos)
  // entry: age[min,max] rank yrs health smarts + metricas minimas (surv, loyal, intel, lead) + prior[] (unidad previa) + clean (sin antecedentes)
  // phases: { t, d, score:<metrica>, need, risk (muerte), c:[[opcion, mod, textoOK, textoFAIL]] }
  // missions: { t, d, place, client, against, years:[a,b], danger, c:[[opcion, tag, mod, ok, fail]] }
  // style: tilt por tag de opcion (stealth/assault/recon/maritime/negotiate/irregular/rescue). drawbacks: riskMul, happyDrain, secrecy(0-3)
  const UNITS = [
    {
      id: "sas", name: "SAS", full: "Special Air Service", country: ["gb"], branches: ["Army"], tier: "spec ops", icon: "sf-sas", pass: 0.1,
      entry: { age: [21, 34], rank: 1, yrs: 2, health: 70, smarts: 55, surv: 66 },
      how: "Soldiers come from other units to try the SAS. Test Week in the Brecon Beacons, then jungle and escape-and-evasion. If you fail a phase you are RTU'd: returned to your own unit.",
      phases: [
        { t: "Test Week: Fan Dance", score: "phys", need: 66, risk: 0.006, d: "Pen y Fan, 4 a.m., with a 55 lb Bergen, in the Welsh rain. Nobody tells you the time and nobody tells you the distance.", c: [["Keep a steady pace and do not race anyone", 0.08, "You came in under time without looking at your watch.", "You were a few minutes over. RTU."], ["Push hard on the climb", -0.06, "You took the hill first and still had legs for the descent.", "You blew up halfway down and missed the cut-off."]] },
        { t: "Jungle phase (Brunei)", score: "surv", need: 64, d: "Weeks in the Borneo jungle: heat, leeches, navigation by compass and map, little food. The directing staff watch from far away.", c: [["Move slow and conserve calories", 0.08, "You kept your weight and your head.", "You lost too much weight and got confused on a bearing."], ["Move fast and bank the time", -0.04, "You found every checkpoint early.", "You walked in circles and missed the final RV."]] },
        { t: "Escape & Evasion", score: "surv", need: 66, d: "You get 36 hours to evade a hunter force across the countryside with nothing but what you wear. If they catch you, you go to the next part.", c: [["Hide up and move only at night", 0.1, "They never saw you. You walked into the RV.", "A dog team found your lying-up point."], ["Make a bold run for the road", -0.1, "You crossed the road and left no tracks.", "A checkpoint caught you in the open."]] },
        { t: "Tactical Questioning", score: "mind", need: 62, d: "Hooded, in stress positions, with white noise in your ears and a voice that already knows your name. You are allowed to give name, rank and number. That is all.", c: [["Name, rank, number. Nothing else.", 0.08, "You gave them nothing. The hood came off and an instructor nodded.", "You started explaining. They wrote every word."], ["Give them something small to chew on", -0.08, "Your cover story held. They moved on.", "Your story had a hole and they pulled on it."]] },
      ],
      rtu: true,
      welcome: "You are given the sand-coloured beret and the winged-dagger badge. Who Dares Wins.",
      style: { stealth: 0.1, assault: 0.02, maritime: -0.04, irregular: 0.03, rescue: 0.04 },
      perks: ["Pay +25%", "Stealth and sabotage missions go better"], drawbacks: { riskMul: 1.2, happyDrain: 1, secrecy: 3 },
      missions: [
        { t: "Operation Nimrod", d: "Six gunmen hold 26 hostages in the Iranian Embassy at Princes Gate, London, live on every TV in Britain. The Home Office hands you the building.", place: "Princes Gate, London", client: "UK", against: "embassy gunmen", years: [1975, 1995], danger: 0.9, c: [["Abseil to the balcony windows and breach together", "assault", 0.08, "You went in through the windows together and the siege ended in 17 minutes.", "A frame charge started a fire and the room turned into chaos."], ["Wait for negotiations to run out", "negotiate", -0.04, "The gunmen walked into the open and you took them down.", "They killed a hostage and everything accelerated."]] },
        { t: "Pebble Island raid", d: "Argentine Pucara aircraft sit on a Falklands airstrip. The task force wants them gone before the landings.", place: "Falkland Islands", client: "UK", against: "Argentine garrison", years: [1975, 1995], danger: 0.8, c: [["Plant charges on the aircraft and slip out", "stealth", 0.1, "Eleven aircraft burned and nobody on your team was hurt.", "Your team was spotted on the way in and had to run."], ["Draw the garrison off with a diversion", "assault", -0.02, "The garrison chased the diversion and you finished the job.", "The diversion went off early."]] },
        { t: "Operation Barras", d: "Eleven British soldiers are held by the West Side Boys in the Sierra Leone jungle. The clock is running.", place: "Sierra Leone", client: "UK", against: "West Side Boys", years: [1995, 2012], danger: 0.7, c: [["Hit the camp from helicopters at first light", "rescue", 0.08, "You took the compound and brought every hostage home.", "The landing zone was hot and you took casualties."], ["Insert at night by river", "stealth", 0.05, "You came up the river unseen.", "The boats ran aground and the plan fell apart."]] },
        { t: "Deep recon, Helmand", d: "A four-man patrol goes behind the lines to watch a bomb-maker's compound for a week.", place: "Helmand, Afghanistan", client: "UK", against: "Taliban cell", years: [2002, 9999], danger: 0.6, c: [["Dig a hide and watch in silence", "stealth", 0.08, "You called in the strike and walked away.", "A shepherd saw you and your hide was blown."], ["Raid the compound on the fifth night", "assault", 0, "You hit the compound and took the cell.", "The bomb-maker was warned."]] },
      ],
    },
    {
      id: "sbs", name: "SBS", full: "Special Boat Service", country: ["gb"], branches: ["Navy", "Marines"], tier: "spec ops", icon: "sf-sbs", pass: 0.12,
      entry: { age: [20, 34], rank: 1, yrs: 2, health: 72, smarts: 52, surv: 62 },
      how: "Recruited from the Royal Marines and the Navy. The diving and boat phases are what set it apart. Fail a phase and you are returned to your own unit.",
      phases: [
        { t: "Swimming & endurance", score: "swim", need: 68, risk: 0.006, d: "Pool tests, cold water and long runs in wet kit. Instructors take points for panic.", c: [["Stay long and smooth in the water", 0.08, "You came out of the pool calm.", "You swallowed water and the instructor ended your test."], ["Sprint the lengths", -0.05, "You posted a fast time.", "You were gassed with two lengths to go."]] },
        { t: "Combat Diver", score: "swim", need: 70, risk: 0.007, d: "Closed-circuit rebreathers, night, zero visibility. A hull comes out of the dark.", c: [["Follow the compass and trust your depth gauge", 0.1, "You hit the hull on the first pass.", "You drifted off the bearing and ran out of gas."], ["Surface for a quick bearing check", -0.1, "You came up unseen and corrected.", "You surfaced next to the guard boat."]] },
        { t: "Boat handling & canoe", score: "phys", need: 64, d: "Folding canoes in a bad sea, outboards in the dark and a shore landing with full kit.", c: [["Paddle with the swell, not against it", 0.06, "You landed on the beach dry.", "A wave rolled the canoe."], ["Power straight through the surf", -0.04, "You made landfall first.", "You flipped in the surf line."]] },
      ],
      rtu: true,
      welcome: "You are badged with the winged sword and the trident. The Special Boat Service is yours.",
      style: { maritime: 0.12, stealth: 0.04, assault: 0.0, rescue: 0.02, recon: 0.02 },
      perks: ["Pay +25%", "Maritime operations go better"], drawbacks: { riskMul: 1.15, happyDrain: 1, secrecy: 3 },
      missions: [
        { t: "Operation Paraquet", d: "South Georgia has been taken. Your boat teams get ashore ahead of the recapture.", place: "South Georgia", client: "UK", against: "Argentine garrison", years: [1975, 1995], danger: 0.6, c: [["Land by Gemini inflatables in the dark", "maritime", 0.1, "You were ashore before the garrison knew.", "The weather split the boat teams."], ["Use the supporting gunfire and land in daylight", "assault", -0.04, "The garrison surrendered quickly.", "The landing was spotted."]] },
        { t: "Tanker boarding", d: "A tanker off the Gulf of Aden has been hijacked. You come in from the sea at night.", place: "Gulf of Aden", client: "UK", against: "pirates", years: [2005, 9999], danger: 0.6, c: [["Hook the stern and climb silently", "maritime", 0.08, "You took the bridge without a shot.", "A lookout saw the grapnel."], ["Fast-rope from the helicopter", "assault", 0.02, "Your team landed on the deck and cleared it.", "The crew was used as shields."]] },
        { t: "Oil platform assault", d: "Armed men have taken a North Sea platform and threaten to blow it.", place: "North Sea", client: "UK", against: "extremists", years: [1975, 9999], danger: 0.8, c: [["Swim in under the legs and climb", "maritime", 0.08, "You took them from below and nobody saw you.", "A light caught you in the water."], ["Land by helicopter on the pad", "assault", -0.02, "You landed and cleared the deck.", "They saw the helicopter coming."]] },
      ],
    },
    {
      id: "maroon", name: "Maroon Berets", full: "Airborne (P Company)", country: ["gb"], branches: ["Army"], tier: "elite", icon: "sf-maroon", pass: 0.38,
      entry: { age: [18, 32], rank: 0, yrs: 0, health: 66, smarts: 40 },
      how: "P Company: the toughest pre-parachute course in the British Army. It is shorter than SAS selection and all about physical will. Pass it and the maroon beret is yours.",
      phases: [
        { t: "Log race & stretcher race", score: "phys", need: 60, risk: 0.003, d: "Eight men, a telegraph pole and a long stretch of Aldershot.", c: [["Take the heavy end and shout encouragement", 0.06, "Your team crossed first.", "You collapsed under the log."], ["Pace yourself and stay on the line", 0, "You finished in time.", "Your team fell behind."]] },
        { t: "Ten-miler", score: "phys", need: 62, d: "Ten miles with a 35 lb Bergen and a rifle in under 1 hr 50.", c: [["Start slow and finish fast", 0.06, "You overtook half the platoon.", "You never found a second wind."], ["Start with the pack leaders", -0.03, "You held on.", "You went out too fast and cooked."]] },
        { t: "Trainasium", score: "mind", need: 52, d: "Twenty metres up on narrow planks. The instructor says jump.", c: [["Do not look down. Walk it", 0.08, "You crossed it without breathing.", "You froze."], ["Crawl and look at the bars", 0, "You crawled across and made the jump.", "Your legs would not move."]] },
      ],
      rtu: true,
      welcome: "You are given the maroon beret and the wings. Utrinque Paratus.",
      style: { assault: 0.08, rescue: 0.04, stealth: -0.04, recon: 0.0 },
      perks: ["Pay +15%", "Assault and airborne missions go better"], drawbacks: { riskMul: 1.1, happyDrain: 0, secrecy: 0 },
      missions: [
        { t: "Battle of Mount Longdon", d: "A night attack across open ground against dug-in Argentine positions in the Falklands.", place: "Falkland Islands", client: "UK", against: "Argentine infantry", years: [1975, 1995], danger: 0.9, c: [["Advance quietly and fix bayonets", "assault", 0.06, "You got among the positions before they woke.", "The advance was spotted and pinned."], ["Wait for artillery then rush", "assault", -0.02, "The guns did half the job.", "The barrage lifted too early."]] },
        { t: "Airborne assault", d: "A battalion drop onto a hostile airfield before first light.", place: "Overseas", client: "UK", against: "hostile garrison", years: [1975, 9999], danger: 0.7, c: [["Jump with the first stick and secure the DZ", "assault", 0.05, "The DZ was secure by dawn.", "You landed in a minefield."], ["Hold the second wave", "recon", -0.02, "You came in behind a cleared perimeter.", "The second wave was late."]] },
      ],
    },
    {
      id: "13rpima", name: "13e RPIMA", full: "13e Régiment de Parachutistes d'Infanterie de Marine", country: ["fr"], branches: ["Army", "Marines"], tier: "spec ops", icon: "sf-13rpima", pass: 0.1,
      entry: { age: [20, 32], rank: 1, yrs: 2, health: 70, smarts: 52 },
      how: "French marine paratrooper commandos: deep recon and sabotage. Parachute school first, then a long recon course.",
      phases: [
        { t: "Parachute training", score: "phys", need: 64, risk: 0.003, d: "Static line jumps, then free fall from altitude.", c: [["Stay relaxed and count", 0.06, "You landed on the mark.", "You landed hard and hurt your ankle."], ["Fly fast to get ahead of the stick", -0.04, "You landed first.", "You drifted off the DZ."]] },
        { t: "Reconnaissance course", score: "intel", need: 56, d: "Five days of land navigation and observation, building a report from what you can see.", c: [["Take notes and sketch everything", 0.06, "Your report was accurate.", "Your report missed a unit."], ["Watch and memorise", -0.04, "You remembered it all.", "You forgot a detail."]] },
        { t: "Endurance march", score: "phys", need: 68, risk: 0.004, d: "A 60 km march with a full load across the Pyrenees.", c: [["Slow and steady", 0.06, "You finished.", "You dropped out at kilometre 48."], ["Press on with the leaders", -0.03, "You held on.", "Your knee gave out."]] },
      ],
      rtu: true,
      welcome: "You are badged with the winged sword and marine anchor. Deep reconnaissance is now your trade.",
      style: { recon: 0.1, stealth: 0.06, irregular: 0.04, assault: 0.0, maritime: 0.0 },
      perks: ["Pay +22%", "Recon missions go better"], drawbacks: { riskMul: 1.15, happyDrain: 1, secrecy: 2 },
      missions: [
        { t: "Deep recon, Mali", d: "A four-man team goes north to watch the militant supply routes before the French offensive.", place: "Northern Mali", client: "France", against: "jihadist groups", years: [2010, 9999], danger: 0.7, c: [["Go on foot at night and dig in", "recon", 0.08, "You mapped the whole route and called in the strike.", "A patrol found your hide."], ["Use a pickup posing as locals", "irregular", 0.02, "Your cover held at three checkpoints.", "A checkpoint wanted papers you did not have."]] },
        { t: "Sabotage a bridge", d: "A key bridge lets a rebel column advance. Your team has to drop it.", place: "Central Africa", client: "France", against: "rebel column", years: [1975, 9999], danger: 0.7, c: [["Place charges under the deck at night", "stealth", 0.08, "The bridge dropped and the column stalled.", "The sentries were awake."], ["Call in an air strike", "recon", 0, "You marked the target and the jets did the rest.", "The jets could not clear the target."]] },
      ],
    },
    {
      id: "commandosmarine", name: "Commandos Marine", full: "Commandos Marine (Kieffer)", country: ["fr"], branches: ["Navy", "Marines"], tier: "spec ops", icon: "sf-commandosmarine", pass: 0.1,
      entry: { age: [20, 32], rank: 1, yrs: 2, health: 72, smarts: 52 },
      how: "The French navy commandos: amphibious raids, boarding and combat swimming. The course is long and starts with weeks of sea training.",
      phases: [
        { t: "Combat swimmer course", score: "swim", need: 70, risk: 0.007, d: "Night swims in cold water with fins and a weapon bag.", c: [["Keep a long, low stroke", 0.08, "You made the beach.", "You cramped halfway."], ["Fin hard to stay ahead", -0.04, "You hit the shore first.", "You ran out of air."]] },
        { t: "Boarding & maritime interdiction", score: "phys", need: 66, d: "Boarding a moving vessel from a rigid-hull boat with a rope ladder.", c: [["Time the swell and climb", 0.08, "You boarded without trouble.", "You fell between the boat and the hull."], ["Go in with the first wave", -0.03, "You cleared the deck.", "You were slow on the ladder."]] },
        { t: "Amphibious raid planning", score: "intel", need: 56, d: "You plan a raid from the sea against a small port, on paper and then for real.", c: [["Plan for what can go wrong", 0.06, "Your plan survived contact.", "Your plan missed the tide."], ["Aim for speed", -0.03, "The speed worked.", "You were too fast for your own boat."]] },
      ],
      rtu: true,
      welcome: "You wear the anchor-and-wings badge. The sea is your approach.",
      style: { maritime: 0.12, assault: 0.04, rescue: 0.04, stealth: 0.0 },
      perks: ["Pay +22%", "Sea operations go better"], drawbacks: { riskMul: 1.15, happyDrain: 1, secrecy: 2 },
      missions: [
        { t: "Le Ponant", d: "Pirates have hijacked a French luxury yacht off Somalia. Your commandos shadow the ransom drop.", place: "Gulf of Aden", client: "France", against: "pirates", years: [2000, 9999], danger: 0.6, c: [["Track the pirates from the air and take them ashore", "maritime", 0.08, "You took the pirates ashore and recovered the crew.", "The pirates scattered."], ["Storm the yacht at sea", "assault", -0.04, "You boarded and cleared the ship.", "A hostage was hurt in the assault."]] },
        { t: "Beach recon", d: "A frigate needs a safe beach. You swim in at night.", place: "Mediterranean", client: "France", against: "coastal defences", years: [1975, 9999], danger: 0.5, c: [["Swim in and measure the surf", "maritime", 0.08, "You reported the beach was clear.", "A patrol boat picked up your swim line."], ["Land by boat and withdraw fast", "recon", 0, "You landed and left in 20 minutes.", "The boat engine failed."]] },
      ],
    },
    {
      id: "spetsnaz", name: "Spetsnaz GRU", full: "Spetsnaz GRU", country: ["ru"], branches: ["Army"], tier: "spec ops", icon: "sf-spetsnaz", pass: 0.06,
      entry: { age: [19, 30], rank: 1, yrs: 2, health: 76, smarts: 55, loyal: 66 },
      how: "Not just physical. First they check whether you are reliable: loyalty score, political file, family. Only then do they break your body.",
      phases: [
        { t: "Reliability interview", score: "loyal", need: 66, d: "A political officer reads your file aloud: your family, your friends, your opinions, the last foreign broadcast you listened to.", c: [["Answer plainly and say you serve the motherland", 0.08, "The officer nodded and stamped your file.", "He wrote one word beside your name: unreliable."], ["Stay quiet and let the file speak", -0.04, "Your file spoke well enough.", "Your silence was taken as a refusal."]] },
        { t: "Physical breaking-point", score: "phys", need: 72, risk: 0.007, d: "Long marches, no sleep, hand-to-hand sparring until you drop.", c: [["Take the punishment and stay standing", 0.06, "You were still standing at the end.", "You went down and did not get up."], ["Pace the sparring", -0.03, "You saved energy and passed.", "They noticed you were holding back."]] },
        { t: "Isolation test", score: "mind", need: 60, d: "Three days in a dark cell, no clock, no voice. A guard shouts the wrong time to confuse you.", c: [["Keep a routine and count steps", 0.08, "You kept your head.", "You lost track of time and started to hear things."], ["Sleep as much as you can", -0.02, "You came out rested.", "You slept through the call."]] },
        { t: "Behind-the-lines infiltration", score: "surv", need: 66, d: "Cross a hundred kilometres of forest without being detected and report to the control officer.", c: [["Travel at night and lie up by day", 0.08, "You reached the control point unseen.", "A patrol picked up your tracks."], ["Move by day in the open", -0.1, "You moved quickly and unseen.", "A helicopter spotted you."]] },
      ],
      rtu: true,
      welcome: "You are given the blue beret and the bat badge of the GRU. You are now a name on no list.",
      style: { irregular: 0.12, recon: 0.08, stealth: 0.04, assault: 0.0, rescue: -0.04 },
      perks: ["Pay +28%", "Irregular and behind-the-lines operations go better"], drawbacks: { riskMul: 1.3, happyDrain: 2, secrecy: 3 },
      missions: [
        { t: "Operation Storm-333", d: "A night attack on the presidential palace in Kabul. A small team dressed as local soldiers goes in first.", place: "Kabul, Afghanistan", client: "Russia", against: "palace guard", years: [1970, 1990], danger: 0.8, c: [["Go in dressed as the local guard", "irregular", 0.08, "You took the palace in under an hour.", "Your uniform did not fool the guards."], ["Storm the gates with armour", "assault", -0.04, "The tanks broke through.", "The defenders were ready."]] },
        { t: "Crimea, 2014", d: "Armed men without insignia take the airport and parliament in a night. You are one of them.", place: "Crimea", client: "Russia", against: "local garrison", years: [2008, 9999], danger: 0.5, c: [["Seize the building and say nothing", "irregular", 0.08, "The building fell and nobody fired a shot.", "A guard raised the alarm."], ["Take the airfield first", "assault", 0, "The airfield was yours in 15 minutes.", "The runway was blocked."]] },
        { t: "Deep recon, Donbas", d: "Behind enemy lines you watch an ammunition depot for six days.", place: "Eastern Ukraine", client: "Russia", against: "enemy depot", years: [2014, 9999], danger: 0.8, c: [["Dig in and observe", "recon", 0.08, "You called in the strike.", "A drone found your position."], ["Plant a charge and pull out", "irregular", 0.02, "The depot went up and you walked out.", "A sentry found the charge."]] },
      ],
    },
    {
      id: "alpha", name: "Alpha Group", full: "Alpha Group (FSB)", country: ["ru"], branches: ["Army"], tier: "spec ops", icon: "sf-alpha", pass: 0.05,
      entry: { age: [22, 34], rank: 2, yrs: 4, health: 74, smarts: 62, loyal: 80, lead: 60 },
      how: "The counter-terrorist unit. You must prove loyalty first, then show you can think under pressure and negotiate before you shoot.",
      phases: [
        { t: "Security vetting", score: "loyal", need: 78, d: "They check three generations of your family and every friend you have ever had.", c: [["Tell them everything", 0.1, "Your file was clean.", "They found a contact you forgot to mention."], ["Answer only what you are asked", -0.02, "Nothing came up.", "Something did."]] },
        { t: "Hostage negotiation drill", score: "lead", need: 62, d: "A trained actor holds a room hostage. You have one hour and no weapon.", c: [["Talk him down slowly", 0.08, "He gave himself up.", "You lost his trust."], ["Show force and demand surrender", -0.08, "He gave up in a minute.", "He panicked."]] },
        { t: "Close-quarters assault", score: "phys", need: 70, risk: 0.005, d: "Live-fire room clearing with real hostages (volunteers) and paper targets.", c: [["Clear the room in order", 0.08, "You cleared every room.", "You shot a hostage target."], ["Go fast and trust your partner", -0.04, "You were the fastest.", "You missed a corner."]] },
      ],
      rtu: true,
      welcome: "You wear the red A and sword of Alpha. You are on call from now on.",
      style: { assault: 0.1, rescue: 0.1, negotiate: 0.05, stealth: -0.02, irregular: 0.0 },
      perks: ["Pay +28%", "Hostage and counter-terror missions go better"], drawbacks: { riskMul: 1.3, happyDrain: 2, secrecy: 3 },
      missions: [
        { t: "Nord-Ost theatre siege", d: "Armed militants have taken 850 people in a Moscow theatre. Alpha is called in.", place: "Moscow", client: "Russia", against: "theatre hostage-takers", years: [1995, 9999], danger: 0.9, c: [["Storm the hall after the gas", "assault", 0.04, "You took the hall and the hostages came out.", "The gas hurt hostages and fire broke out."], ["Wait and negotiate", "negotiate", -0.04, "They released a group of hostages.", "They killed a hostage and everything accelerated."]] },
        { t: "Hijacked airliner", d: "An airliner at Domodedovo has been hijacked. You approach in the dark.", place: "Domodedovo Airport", client: "Russia", against: "hijackers", years: [1985, 9999], danger: 0.8, c: [["Breach through the rear door", "assault", 0.06, "You took the cabin in seconds.", "They saw you at the rear."], ["Talk them into surrendering", "negotiate", 0.02, "They gave up in four hours.", "They set a deadline."]] },
      ],
    },
    {
      id: "sayeret", name: "Sayeret Matkal", full: "Sayeret Matkal (General Staff Reconnaissance Unit)", country: ["il"], branches: ["Army"], tier: "spec ops", icon: "sf-sayeret", pass: 0.04,
      entry: { age: [18, 28], rank: 1, yrs: 1, health: 64, smarts: 78, intel: 76, lead: 55 },
      how: "More brain than muscle. They pick for intelligence and leadership, not size. The weeks-long Gibbush test puts you in leaderless groups to see who actually leads.",
      phases: [
        { t: "Intelligence & psychometric tests", score: "intel", need: 76, d: "Two days of written tests, puzzles and profile interviews. The people running them never say what they are looking for.", c: [["Answer honestly and fast", 0.08, "Your scores came back in the top two percent.", "You scored just below the cut."], ["Think each puzzle through", 0, "You finished with minutes to spare.", "You ran out of time."]] },
        { t: "Gibbush: leaderless teams", score: "lead", need: 62, risk: 0.003, d: "Your team carries a stretcher across the desert. Nobody is in charge and everyone is being watched.", c: [["Lead quietly by example", 0.08, "The others followed you without being asked.", "Nobody followed. You carried alone."], ["Take control and give orders", -0.05, "Your team followed your orders.", "Your team resented you."]] },
        { t: "Navigation under pressure", score: "intel", need: 70, d: "Night navigation across the Negev with a map but no compass, after 30 hours with no sleep.", c: [["Use the stars and the terrain", 0.08, "You hit every checkpoint.", "You ended up in the wrong wadi."], ["Take a straight line", -0.05, "Your line was dead on.", "A ridge cost you an hour."]] },
        { t: "Long march", score: "phys", need: 56, risk: 0.004, d: "A 50 km march with a stretcher through the Judean desert.", c: [["Keep the team together", 0.06, "You all arrived.", "You collapsed."], ["Push the pace", -0.04, "You finished first.", "You hit the wall."]] },
      ],
      rtu: true,
      welcome: "You are issued the winged dagger beret. The General Staff has a new member.",
      style: { rescue: 0.12, recon: 0.08, stealth: 0.06, assault: 0.02, negotiate: 0.0 },
      perks: ["Pay +30%", "Hostage-rescue missions go better"], drawbacks: { riskMul: 1.35, happyDrain: 1, secrecy: 3 },
      missions: [
        { t: "Operation Thunderbolt (Entebbe)", d: "Hijackers have flown 100 hostages to Entebbe, Uganda. You are going to fly 4,000 km to get them out.", place: "Entebbe, Uganda", client: "Israel", against: "hijackers and Ugandan guards", years: [1970, 1990], danger: 1.0, c: [["Land in the dark and drive up in a fake motorcade", "rescue", 0.1, "The hostages were out in 90 minutes.", "The sentry saw through the motorcade and the first shots rang out."], ["Land and hit the terminal directly", "assault", -0.04, "You took the terminal and held it.", "The gunmen reacted fast."]] },
        { t: "Sabena 571", d: "A hijacked airliner sits on the runway at Lod. You and your team go in disguised as technicians.", place: "Lod Airport, Israel", client: "Israel", against: "hijackers", years: [1970, 1985], danger: 0.8, c: [["Approach in white overalls as mechanics", "rescue", 0.08, "You were on the plane before the hijackers saw a weapon.", "A hijacker spotted the pistols."], ["Rush the doors", "assault", -0.04, "You cleared the plane.", "A hostage was hit."]] },
        { t: "Embassy hostage rescue", d: "Israeli diplomats are held in an embassy abroad. You plan a rescue in a country that does not want you there.", place: "Overseas embassy", client: "Israel", against: "hostage-takers", years: [1975, 9999], danger: 0.8, c: [["Slip in through the service entrance", "rescue", 0.08, "You brought the diplomats out.", "The service door was locked."], ["Blow the wall and go in", "assault", -0.02, "You took the hostage room.", "The hostage-takers were ready."]] },
      ],
    },
    {
      id: "unit269", name: "Unit 269", full: "Unit 269 (deep reconnaissance and intelligence)", country: ["il"], branches: ["Army"], tier: "spec ops", icon: "sf-unit269", pass: 0.03,
      entry: { age: [22, 38], rank: 2, yrs: 3, health: 62, smarts: 82, intel: 82, prior: ["Sayeret Matkal"] },
      how: "Only for veterans of Sayeret Matkal. Unit 269 is deep reconnaissance and intelligence collection: you are asked to read a target and build a cover, not to fight.",
      phases: [
        { t: "Analysis exam", score: "intel", need: 82, d: "Given three satellite photos and a stack of intercepts, you have six hours to find what is wrong with them.", c: [["Cross-check everything against a map", 0.08, "You found the error in hour four.", "You missed the key detail."], ["Follow your gut", -0.06, "Your gut was right.", "Your gut was wrong."]] },
        { t: "Cover identity", score: "mind", need: 66, d: "You are given a fake name and a week to live in a foreign city without breaking cover.", c: [["Stay in character, always", 0.08, "No one doubted you.", "You slipped in a bar."], ["Keep out of sight", 0, "You avoided everyone.", "You were noticed hiding."]] },
        { t: "Deep infiltration", score: "surv", need: 70, risk: 0.005, d: "A 3-day, 80 km cross-border walk in hostile country.", c: [["Move by night and go slowly", 0.08, "You crossed unseen.", "A border patrol caught you."], ["Move at dusk in a vehicle", 0, "You made the border crossing.", "A checkpoint stopped you."]] },
      ],
      rtu: true,
      welcome: "You are given a name you will never use at home. Unit 269 is yours.",
      style: { recon: 0.12, stealth: 0.1, irregular: 0.05, rescue: 0.0, assault: -0.04 },
      perks: ["Pay +35%", "Reconnaissance and espionage missions go better"], drawbacks: { riskMul: 1.4, happyDrain: 2, secrecy: 3 },
      missions: [
        { t: "Centrifuge reconnaissance", d: "A foreign enrichment site needs a ground survey before any other option is considered.", place: "Iran", client: "Israel", against: "Iran", years: [2000, 9999], danger: 0.9, c: [["Walk in as a surveyor with a cover job", "stealth", 0.08, "You returned with detailed photographs.", "A guard questioned your papers."], ["Observe from a ridge three kilometres away", "recon", 0.04, "Your report was accurate.", "Your team was spotted by a drone."]] },
        { t: "Courier interception", d: "A Hezbollah courier crosses into Lebanon with a laptop. You get the laptop and leave him alone.", place: "Beirut", client: "Israel", against: "Hezbollah", years: [1985, 9999], danger: 0.7, c: [["Swap the laptop on a train", "stealth", 0.08, "You copied the drive and returned the laptop.", "He noticed the swap."], ["Intercept him at the checkpoint", "assault", -0.04, "You grabbed the laptop.", "The checkpoint was a trap."]] },
      ],
    },
    {
      id: "legion", name: "Foreign Legion", full: "Légion étrangère (2e REP)", country: null, branches: ["Army"], tier: "elite", icon: "sf-legion", pass: 0.55, legion: true,
      entry: { age: [17, 40], rank: 0, yrs: 0, health: 55, smarts: 0 },
      how: "Open to anyone, any nationality. You enlist under a declared identity (you may take a new name) and sign a five-year contract. No questions are asked about your past. Serve well and you can request French citizenship.",
      phases: [
        { t: "Aubagne selection", score: "phys", need: 52, risk: 0.003, d: "Three weeks of tests, cross-country runs, interviews and medical checks. Half the volunteers leave in the first week.", c: [["Say little and run hard", 0.08, "You were taken in with the next intake.", "You were sent home with a rail ticket."], ["Be open about your reasons", -0.02, "They liked your honesty.", "Your reasons did not satisfy them."]] },
        { t: "Declared identity", score: "mind", need: 40, d: "You are asked for your name. You are told you may give any name, and that this name will be yours for the contract.", c: [["Give your real name", 0, "They wrote it down.", "They noted a lie."], ["Take a new name for the Legion", 0.04, "You took a new name and your old life stayed behind.", "They marked you down as evasive."]] },
        { t: "Four months at Castelnaudary", score: "phys", need: 56, risk: 0.004, d: "Basic training with the kepi blanc as the prize: marches, shooting, songs in French, and the Camerone ritual.", c: [["Keep your head down and march", 0.06, "You received the kepi blanc.", "Your body gave out in month three."], ["Stand out as a leader", 0.02, "A sergeant took notice of you.", "You were seen as a showman."]] },
      ],
      rtu: false,
      welcome: "You receive the white kepi and a five-year contract. Legio Patria Nostra.",
      style: { assault: 0.1, irregular: 0.05, stealth: -0.06, rescue: 0.0, recon: -0.02 },
      perks: ["Pay +20%", "Declared identity (Legion cover)", "French citizenship after five years", "The toughest troops, but shock troops: precision is not their trade"], drawbacks: { riskMul: 1.25, happyDrain: 0, secrecy: 1 },
      missions: [
        { t: "Operation Serval", d: "French forces drive Islamist columns out of northern Mali. Your company is on the lead vehicles.", place: "Mali", client: "France", against: "jihadist groups", years: [2010, 9999], danger: 0.8, c: [["Charge the column in the vehicles", "assault", 0.06, "The column broke and your company took the town.", "An ambush hit the lead vehicles."], ["Dismount and clear on foot", "assault", 0, "You cleared the town house by house.", "The advance was slow and bloody."]] },
        { t: "Kolwezi", d: "Rebels have taken the mining town and are holding 3,000 civilians. Your regiment jumps at dawn.", place: "Kolwezi, Zaire", client: "France", against: "rebel gendarmes", years: [1970, 1990], danger: 0.9, c: [["Jump onto the town and fight street by street", "assault", 0.08, "You freed the town in two days.", "The drop zone was hot and you took losses."], ["Land outside and move in", "irregular", 0, "You came into the town from behind.", "The rebels saw you coming."]] },
        { t: "Chad and the Central African Republic", d: "Convoy protection and a rescue of European workers in a collapsing country.", place: "Central Africa", client: "France", against: "armed militias", years: [1970, 9999], danger: 0.7, c: [["Escort the convoy and hold the crossings", "assault", 0.04, "The convoy arrived safe.", "A crossing was cut."], ["Fly the workers out by helicopter", "rescue", 0.04, "Everyone was out by nightfall.", "The helicopter was shot at."]] },
      ],
    },
    {
      id: "gign", name: "GIGN", full: "Groupe d'intervention de la Gendarmerie nationale", country: ["fr"], branches: ["Army"], tier: "spec ops", icon: "sf-gign", pass: 0.08,
      entry: { age: [23, 36], rank: 1, yrs: 3, health: 70, smarts: 62, lead: 50, clean: true },
      how: "A police-military counter-terror unit. Clean record required. A hostage negotiator first, a shooter second.",
      phases: [
        { t: "Marksmanship & decision", score: "intel", need: 58, d: "A shoot/no-shoot range with moving targets and hostages mixed in.", c: [["Take a breath and identify first", 0.08, "You hit every target and no hostages.", "You hit a hostage target."], ["Shoot fast", -0.06, "You were the fastest.", "You shot a hostage."]] },
        { t: "Negotiation", score: "lead", need: 58, d: "Play the negotiator for a barricaded actor with a gun and a grievance.", c: [["Listen and ask open questions", 0.08, "He walked out.", "He felt unheard and fired a shot."], ["Offer a deal fast", -0.03, "He accepted.", "He did not believe you."]] },
        { t: "Physical selection", score: "phys", need: 68, risk: 0.004, d: "Marches, climbing, a long swim and hand-to-hand.", c: [["Pace yourself", 0.06, "You were still fresh.", "You ran out of strength."], ["Go all out", -0.03, "You beat the course.", "You blew up in the swim."]] },
      ],
      rtu: true,
      welcome: "You are given the GIGN badge and the red beret. The Gendarmerie's last resort.",
      style: { rescue: 0.12, negotiate: 0.08, assault: 0.06, stealth: -0.02, irregular: -0.02 },
      perks: ["Pay +24%", "Hostage and counter-terror missions go better"], drawbacks: { riskMul: 1.2, happyDrain: 2, secrecy: 1 },
      missions: [
        { t: "Air France 8969", d: "An airliner at Marseille has been taken over by hijackers who plan to crash it in Paris.", place: "Marignane Airport, Marseille", client: "France", against: "hijackers", years: [1985, 9999], danger: 0.9, c: [["Storm the plane before it takes off", "rescue", 0.08, "You took the cockpit and all hostages lived.", "The hijackers fired as you entered."], ["Negotiate until they let down their guard", "negotiate", 0, "They gave up the cockpit.", "They set a deadline."]] },
        { t: "Dammartin hostage standoff", d: "Two armed men barricaded in a printing works with one hostage.", place: "Dammartin-en-Goële", client: "France", against: "barricaded gunmen", years: [2000, 9999], danger: 0.8, c: [["Sneak in and free the hostage", "rescue", 0.08, "You got the hostage out unseen.", "They saw you."], ["Storm the building", "assault", 0, "You took the building.", "They fought back."]] },
      ],
    },
    {
      id: "seal6", name: "SEAL Team 6", full: "DEVGRU (SEAL Team Six)", country: ["us"], branches: ["Navy"], tier: "spec ops", icon: "sf-seal6", pass: 0.1,
      entry: { age: [24, 38], rank: 2, yrs: 4, health: 76, smarts: 62, prior: ["Navy SEALs"] },
      how: "Only SEALs apply: you need years as a regular SEAL first. The selection (Green Team) is about counter-terror and maritime interdiction, not about physical survival. That was BUD/S.",
      phases: [
        { t: "Green Team: close-quarters", score: "intel", need: 60, d: "Months of CQB in the shoot house and a lot of live ammunition.", c: [["Stay slow and accurate", 0.08, "You cleared the house flawlessly.", "You missed a corner."], ["Go fast and trust the stack", -0.04, "You were the fastest.", "You lost the stack."]] },
        { t: "Hostage rescue assault", score: "lead", need: 60, d: "Rescue a hostage in a mock embassy in 90 seconds.", c: [["Follow the plan to the second", 0.06, "The hostage was out unharmed.", "You ran over time."], ["Improvise on the entry", -0.04, "Your improvisation worked.", "It did not."]] },
        { t: "Maritime interdiction", score: "swim", need: 72, risk: 0.006, d: "Board a moving ship at night from a fast boat.", c: [["Time the swell and go", 0.08, "You were aboard in seconds.", "You fell in the gap."], ["Wait for a calmer window", -0.02, "The window came.", "The ship moved away."]] },
      ],
      rtu: true,
      welcome: "You are given the Team Six crest. Officially you do not exist.",
      style: { assault: 0.1, rescue: 0.1, maritime: 0.08, stealth: 0.04, recon: 0.0 },
      perks: ["Pay +30%", "Counter-terror and maritime missions go better"], drawbacks: { riskMul: 1.4, happyDrain: 2, secrecy: 3 },
      missions: [
        { t: "Operation Neptune Spear", d: "A night raid by helicopter on a compound in Abbottabad, Pakistan. One helicopter will go down.", place: "Abbottabad, Pakistan", client: "USA", against: "the compound", years: [2005, 9999], danger: 0.9, c: [["Fast-rope in and clear the compound", "assault", 0.08, "The raid took 38 minutes and you flew home with the target.", "The helicopter crashed and the raid went off script."], ["Land outside the wall and breach", "stealth", 0.04, "You blew the gate and went through.", "Locals started to wake."]] },
        { t: "Maersk Alabama", d: "Pirates hold a US captain in a lifeboat off Somalia. Three SEAL snipers jump on to the fantail of a ship.", place: "Indian Ocean", client: "USA", against: "pirates", years: [2000, 9999], danger: 0.7, c: [["Take the shot from the fantail at night", "rescue", 0.08, "Three shots, three pirates, one captain freed.", "The sea state made the shot impossible."], ["Wait for negotiations to run out", "negotiate", -0.02, "The negotiator bought time.", "The pirates moved the captain."]] },
        { t: "Hostage rescue, Somalia", d: "A US aid worker is held by a gang in Somalia. You jump from helicopters at night.", place: "Somalia", client: "USA", against: "kidnappers", years: [2005, 9999], danger: 0.8, c: [["Parachute and walk in for 3 km", "rescue", 0.06, "You took the camp with no casualties.", "The camp was warned."], ["Helicopter and fast-rope", "assault", 0.0, "You landed on top of them.", "The helicopter was shot at."]] },
      ],
    },
    {
      id: "forcerecon", name: "Force Recon", full: "Force Reconnaissance (USMC)", country: ["us"], branches: ["Marines"], tier: "spec ops", icon: "sf-forcerecon", pass: 0.2,
      entry: { age: [20, 32], rank: 1, yrs: 2, health: 72, smarts: 55, surv: 60 },
      how: "Marines only. The emphasis is reconnaissance and combat swimming: get close, watch, report. Not direct action.",
      phases: [
        { t: "Basic Reconnaissance Course", score: "intel", need: 56, d: "Reconnaissance and surveillance, patrol planning and calling for fire.", c: [["Plan, then plan again", 0.06, "Your patrol plan was perfect.", "You forgot an exfil."], ["Keep it simple", 0, "Your simple plan held.", "It was too simple."]] },
        { t: "Combat swimmer", score: "swim", need: 70, risk: 0.006, d: "Open-water surface swims and diving in full kit.", c: [["Stay relaxed and steady", 0.08, "You passed the swim.", "You swallowed water."], ["Race the pool times", -0.04, "You posted a fast time.", "You cramped."]] },
        { t: "Survival & evasion", score: "surv", need: 62, d: "A week in the high desert with a knife and a poncho liner.", c: [["Ration and move at night", 0.06, "You finished on weight.", "You got dehydrated."], ["Hunt for food", -0.03, "You ate and held strength.", "You lost two days chasing a rabbit."]] },
      ],
      rtu: true,
      welcome: "You are given the Force Recon crest and the jump wings. Swift, silent, deadly.",
      style: { recon: 0.12, maritime: 0.06, stealth: 0.06, assault: -0.02, rescue: 0.0 },
      perks: ["Pay +22%", "Reconnaissance missions go better"], drawbacks: { riskMul: 1.2, happyDrain: 1, secrecy: 2 },
      missions: [
        { t: "Fallujah deep recon", d: "A six-man team goes to the edge of the city before the main attack to watch the approaches.", place: "Fallujah, Iraq", client: "USA", against: "insurgents", years: [2003, 9999], danger: 0.8, c: [["Hide on a rooftop and observe", "recon", 0.08, "You called in the fires.", "A civilian spotted you."], ["Move through the alleys at night", "stealth", 0.02, "You mapped the defences.", "A sentry heard you."]] },
        { t: "Beach recon", d: "A 30-man amphibious landing needs to know the beach is safe. You swim in the night before.", place: "Persian Gulf", client: "USA", against: "coastal defences", years: [1975, 9999], danger: 0.6, c: [["Swim in with a hydrographic line", "maritime", 0.08, "You sent the data and left.", "The surf was too heavy."], ["Land by boat and hurry", "recon", 0, "You took the readings.", "A patrol boat found you."]] },
      ],
    },
  ];

  // ---------------------------------------------------------------- politica
  const NAME = { gb: "UK", fr: "France", ru: "Russia", il: "Israel", us: "USA", ir: "Iran", ua: "Ukraine" };
  const HOSTILE = [["Israel", "Iran"], ["Russia", "UK"], ["Russia", "USA"], ["Russia", "France"], ["Russia", "Ukraine"], ["Russia", "Germany"], ["Russia", "Canada"], ["Russia", "Australia"]];
  const OFFERS = { // quien te ofrece dinero si tienes secretos de...
    Israel: { from: "Iran", who: "a man at an embassy party who knows your regiment" },
    Iran: { from: "Israel", who: "an Israeli handler" },
    Russia: { from: "UK", who: "a quiet man from MI6" },
    UK: { from: "Russia", who: "a Russian attache" },
    USA: { from: "Russia", who: "an SVR officer posing as a businessman" },
    France: { from: "Russia", who: "a Russian trade attache" },
    Germany: { from: "Russia", who: "a Russian consular officer" },
    Canada: { from: "Russia", who: "a Russian cultural attache" },
    Australia: { from: "Russia", who: "a Russian trade envoy" },
  };
  const LEGION_NAMES = ["Marek Novak", "Julien Marchand", "Dmitri Sokolov", "Andrei Petrescu", "Tomas Alvarez", "Kofi Mensah", "Jan Kowalski", "Luca Moretti"];
  const pol = () => {
    const p = (state.sfPol ||= { rep: {}, burned: [], alias: null, french: false });
    p.log ||= []; p.served ||= []; p.sold ||= []; p.lost ||= 0; p.guilt ||= 0; // misiones hechas, unidades, secretos vendidos, companeros perdidos, culpa
    return p;
  };
  const rep = (c) => pol().rep[c] || 0;
  const addRep = (c, n) => (pol().rep[c] = Math.max(-100, Math.min(100, rep(c) + n)));
  const unitOf = () => UNITS.find((u) => job() && job().sfw === u.id);
  const home = () => NAME[state.country] || "your country";
  const an = (w) => (/^[AEIOU]/i.test(w) ? "an" : "a");
  const yr = () => state.birthYear + state.age;
  const coverFor = (client) => (unitOf() && unitOf().legion ? "France" : client); // la Legion acredita todo a Francia

  // ---------------------------------------------------------------- requisitos
  const unitAvail = (u) => !u.country || u.country.includes(state.country);
  function reqRows(u) {
    const j = job(), e = u.entry, s = st(), r = [];
    const row = (label, ok, why) => r.push([ok ? "✅" : "❌", `${label}${ok ? "" : ` <small>(${why})</small>`}`]);
    const burned = pol().burned.includes(u.country && NAME[u.country[0]]);
    row(u.country ? `${NAME[u.country[0]]} service` : "Open to any nationality", unitAvail(u), `unit of ${u.country ? NAME[u.country[0]] : "any"}; you are in ${home()}`);
    if (u.country) row("Not blacklisted by that country", !burned, "you were burned there");
    row(`Branch: ${u.branches.join(" or ")}`, u.branches.includes(j.c), `you are in the ${j.c}`);
    row(`Age ${e.age[0]}–${e.age[1]}`, state.age >= e.age[0] && state.age <= e.age[1], `you're ${state.age}`);
    if (e.rank) row(`Rank: ${j.ladder[Math.min(e.rank, j.ladder.length - 1)].t} or higher`, j.rank >= e.rank, `you're ${j.t}`);
    if (e.yrs) row(`${e.yrs}+ years in service`, Math.max(j.yrs || 0, j.tenure || 0) >= e.yrs, `you have ${Math.max(j.yrs || 0, j.tenure || 0)}`);
    if (e.health) row("Fitness", s.Health >= e.health, `${s.Health}%, need ${e.health}%`);
    if (e.smarts) row("Aptitude", s.Smarts >= e.smarts, `${s.Smarts}%, need ${e.smarts}%`);
    for (const k of ["surv", "loyal", "intel", "lead"]) if (e[k]) row(`${LABEL[k]} ${e[k]}+`, m(k) >= e[k], `yours is ${m(k)}`);
    if (e.prior) row(`Come from ${e.prior.join(" or ")}`, e.prior.includes(j.sf), j.sf ? `you're in the ${j.sf}` : "you're regular military");
    if (e.clean) row("Clean record", !state.record, "you have a criminal record");
    row("Haven't tried this year", j.sfTry !== state.age, "you already tried");
    return r;
  }

  // ---------------------------------------------------------------- seleccion por fases
  function runSelection(u) {
    const j = job();
    j.sfTry = state.age;
    screen.classList.remove("open");
    say(`I volunteered to try out for the ${u.name}.`);
    if (window.FL_MILCAREER && typeof window.FL_MILCAREER.tryoutSFW === "function") return window.FL_MILCAREER.tryoutSFW(u, join);
    let k = 0;
    const loadLevel = () => (m(u.phases[k].score) - u.phases[k].need) / 100;
    const step = () => {
      const ph = u.phases[k];
      jCard({
        tag: u.name, iconSrc: `mil/${u.icon}.png`, title: `${ph.t} (${k + 1}/${u.phases.length})`, surprise: !0,
        lead: `${ph.d}<br><br><small>${LABEL[ph.score]}: ${m(ph.score)} (this phase wants ${ph.need})</small>`,
        bars: [["Health", st().Health], ["Happiness", st().Happiness]],
        choices: [
          ...ph.c.map(([lab, mod, okT, noT]) => [lab, () => {
            st().Health = clamp(st().Health - rint(3, 9)); st().Happiness = clamp(st().Happiness - rint(0, 4)); renderStats();
            if (ph.risk && chance(ph.risk * (st().Health < 40 ? 2.5 : 1))) return (say(`I died during ${ph.t} for the ${u.name}.`), setTimeout(() => die(`${ph.t} during ${u.name} selection`), 300));
            const p = Math.max(0.06, Math.min(0.95, 0.52 + loadLevel() * 1.1 + mod));
            if (chance(p)) {
              if (++k < u.phases.length) return setTimeout(() => notice("Still in", okT, () => setTimeout(step, 200), !0), 60);
              return join(u, okT);
            }
            say(u.rtu ? `I was returned to my unit (RTU) during ${ph.t}.` : `I was dropped during ${ph.t}.`);
            setTimeout(() => notice(u.rtu ? "Returned to Unit (RTU)" : "Washed out", `${noT}<br><br>${u.rtu ? "You are sent back to your old unit." : "You were turned away."} You can try again next year.`, null, !0), 60);
          }]),
          ["Withdraw", () => { st().Happiness = clamp(st().Happiness - rint(3, 8)); renderStats(); say(`I withdrew from ${u.name} selection.`); setTimeout(() => notice("Withdrew", `You handed in your name and returned to your unit.`, null, !0), 60); }],
        ],
      });
    };
    step();
  }
  function join(u, lastText) {
    const j = job();
    j.sf = u.name; j.sfw = u.id; j.icon = `mil/${u.icon}.png`;
    pol().served.push({ id: u.id, name: u.name, since: yr() }); j.sfSince = state.age; j.seenSfw = [];
    j.pay = Math.round(j.pay * (u.legion ? 1.2 : 1 + (u.tier === "spec ops" ? 0.28 : 0.15)));
    j.perf = clamp(j.perf + 15);
    if (u.legion) {
      const alias = pickR(LEGION_NAMES);
      pol().alias = alias; j.legionEnd = state.age + 5; j.cover = "France";
      say(`I enlisted in the Foreign Legion under the declared identity ${alias}.`);
    } else say(`I made it through selection and joined the ${u.name}.`);
    crimeSnd("BugleSuccess"); renderStats(); renderAvatar();
    const extra = u.legion ? `<br><br>Declared identity: <b>${pol().alias}</b>. Five-year contract. From now on your missions are credited to France.` : "";
    setTimeout(() => notice("Welcome to the " + u.name, `${lastText}<br><br>${u.welcome}${extra}`, null, !0, `<img src="mil/${u.icon}.png" alt="" style="width:80px;margin-top:12px">`), 60);
  }
  function unitCard(u) {
    const rows = reqRows(u), ok = rows.every((x) => x[0] === "✅");
    const d = u.drawbacks;
    const eg = window.FL_MILCAREER && typeof window.FL_MILCAREER.entryGameInfo === "function" ? window.FL_MILCAREER.entryGameInfo(u.id) : null;
    jCard({
      tag: "Military", iconSrc: `mil/${u.icon}.png`, title: u.name, close: !0,
      lead: `${u.how}<br><br>About ${Math.round(100 * u.pass)}% of candidates make it.${eg ? `<br><br><b>Entry game:</b> ${eg.name}. ${eg.instruction}` : ""}<br><br><b>Perks:</b> ${u.perks.join("; ")}.<br><b>Drawbacks:</b> death risk x${d.riskMul}${d.happyDrain ? ", less free time" : ""}${d.secrecy >= 3 ? ", high secrecy" : d.secrecy ? ", some secrecy" : ""}.${ok ? "" : "<br><br><b>You don't meet all the requirements yet.</b>"}`,
      rows,
      choices: ok ? [["Volunteer for selection", () => runSelection(u)], ["Not now", () => {}]] : [["OK", () => {}]],
    });
  }

  // ---------------------------------------------------------------- ganchos para otros packs (sfw-ops, sfw-veterans)
  const EXT = { afterMission: [], yearlyUnit: [], offDuty: [], runOps: null, priorityUnit: [] }; // priorityUnit: f(u) => true si ya uso el ano (campanas en curso)

  // ---------------------------------------------------------------- misiones propias
  function missionPool(u) {
    const y = yr(), j = job();
    // missions that ended at 2026 are ongoing: they stay open past 2026
    const fit = u.missions.filter((x) => y >= x.years[0] && (x.years[1] >= 2026 || y <= x.years[1]));
    const fresh = fit.filter((x) => !(j.seenSfw || []).includes(x.t));
    if (!fresh.length && fit.length) j.seenSfw = []; // se acabaron: vuelven a salir
    return fresh.length ? fresh : fit;
  }
  // fin de mision (comun a las de 1 carta y a las de varios pasos): registro + ganchos de consecuencias
  function endMission(u, ms, result, extra) {
    pol().log.push({ unit: u.id, t: ms.t, year: yr(), result, place: ms.place, client: ms.client, against: ms.against });
    if (pol().log.length > 60) pol().log.shift();
    for (const f of EXT.afterMission) { try { f(u, ms, result, extra || {}); } catch (e) { console.warn("[sfw] afterMission", e); } }
  }
  function runMission(u, ms) {
    const j = job();
    (j.seenSfw ||= []).push(ms.t);
    if (ms.steps && EXT.runOps) return EXT.runOps(u, ms);
    const client = coverFor(ms.client);
    jCard({
      tag: u.name, iconSrc: `mil/${u.icon}.png`, title: ms.t, surprise: !0,
      lead: `${ms.d}<br><br><small>Only the ${u.name} gets this assignment.</small>`,
      rows: [["Where", ms.place], ["For", ms.client + (client !== ms.client ? ` (credited to ${client})` : "")], ["Against", ms.against], ["Danger", ms.danger >= 0.9 ? "Extreme" : ms.danger >= 0.7 ? "High" : "Moderate"]],
      choices: ms.c.map(([lab, tag, mod, okT, noT]) => [lab, () => {
        const tilt = (u.style[tag] || 0) + mod;
        const p = Math.max(0.1, Math.min(0.93, 0.6 + tilt + (m("surv") / 100 - 0.5) * 0.3 + ((j.perf ?? 50) - 50) / 250 - ms.danger * 0.15));
        if (chance(p)) {
          j.perf = clamp(j.perf + rint(6, 12)); j.loyaltyAdj = (j.loyaltyAdj || 0) + 3;
          st().Happiness = clamp(st().Happiness + rint(2, 6)); renderStats();
          addRep(client, rint(8, 14));
          say(`${ms.t}: the mission succeeded.`);
          if (chance(0.3)) awardMedal("Bronze Star", { note: ms.t });
          endMission(u, ms, "clean");
          return notice("Mission accomplished", `${okT}<br><br>+performance. Standing with ${client} rises.`, null, !0);
        }
        const dead = chance(Math.min(0.4, 0.04 * ms.danger * u.drawbacks.riskMul));
        if (dead) return (say(`I was killed during ${ms.t}.`), setTimeout(() => die(`${ms.t} (${u.name})`), 300));
        endMission(u, ms, "failed");
        st().Health = clamp(st().Health - rint(10, 30)); st().Happiness = clamp(st().Happiness - rint(2, 7)); j.perf = clamp(j.perf - 4); renderStats();
        addRep(client, 2);
        say(`${ms.t}: the mission went wrong and I was wounded.`);
        if (chance(0.5)) awardMedal("Purple Heart", { note: ms.t });
        notice("Mission went wrong", `${noT}<br><br>You were wounded but you got out.`, null, !0);
      }]),
    });
  }
  function camerone() {
    const j = job(), first = !j.camSeen;
    j.camAge = state.age; j.camSeen = true;
    st().Happiness = clamp(st().Happiness + rint(4, 9)); j.perf = clamp(j.perf + 4); renderStats();
    say("I took part in the Camerone parade.");
    if (!first) return notice("Camerone Day", "Another 30 April. The wooden hand is carried out, the Legion stands to attention, and for one day nobody works. Morale up.", null, !0);
    jCard({
      tag: "Foreign Legion", iconSrc: "mil/sf-legion.png", title: "Camerone Day, 30 April", surprise: !0,
      lead: "On 30 April 1863 sixty-two legionnaires held an abandoned farm at Camerone, Mexico, against two thousand men. Every year the whole Legion stops. The captain's wooden hand is brought out and you stand at attention in front of it. For one day the Legion drinks and sings and does not work.",
      choices: [["March in the parade", () => notice("Camerone", "You marched, you sang, and you felt like part of something. Morale +.", null, !0)]],
    });
  }
  function legionContract() {
    const j = job(), served = state.age - (j.sfSince ?? state.age);
    jCard({
      tag: "Foreign Legion", iconSrc: "mil/sf-legion.png", title: "Contract complete", surprise: !0,
      lead: `Your five-year contract as <b>${pol().alias || "legionnaire"}</b> has ended. "Français par le sang versé" is the Legion's motto for a man who has bled for France. You may now request citizenship.`,
      rows: [["Years served", served], ["Standing with France", rep("France")]],
      choices: [
        [pol().french ? "Re-enlist for five more years" : "Request French citizenship (and re-enlist)", () => { pol().french = true; j.legionEnd = state.age + 5; j.perf = clamp(j.perf + 6); say("I became a French citizen after five years in the Legion."); notice("Citoyen français", "Your citizenship papers arrive in the post. The Legion renews your contract.", null, !0); }],
        ["Re-enlist, keep the declared identity", () => { j.legionEnd = state.age + 5; say("I re-enlisted in the Legion."); }],
        ["Take my discharge", () => { state.job = null; state.veteran = { ...(state.veteran || {}), branch: "Army", end: state.age }; renderAvatar(); pol().french = pol().french || rep("France") >= 20; say("I left the Legion after my contract."); }],
      ],
    });
  }

  // ---------------------------------------------------------------- consecuencias politicas
  function foreignOffer(u) {
    const home = u.country ? NAME[u.country[0]] : "France", of = OFFERS[home];
    if (!of || rep(home) < 25 || chance(0.92) || u.legion) return false;
    const gold = rint(30, 90) * 1000;
    jCard({
      tag: u.name, iconSrc: `mil/${u.icon}.png`, title: "A quiet offer", surprise: !0,
      lead: `${of.who} (${of.from}) offers you $${gold.toLocaleString()} for a few details about your unit's work. It would be easy. No one would ever know.`,
      choices: [
        ["Take the money", () => { addRep(of.from, 25); addRep(home, -20); job().loyaltyAdj = (job().loyaltyAdj || 0) - 30; state.money = (state.money || 0) + gold; if (window.FL_SFWORLD && FL_SFWORLD.noteSold) FL_SFWORLD.noteSold(of.from, gold); renderStats(); say(`I sold details of my work to ${of.from}.`); notice("Done", `$${gold.toLocaleString()} lands in your account. Your handlers at home are not aware. For now.`, null, !0); }],
        ["Report the approach to security", () => { addRep(home, 10); job().loyaltyAdj = (job().loyaltyAdj || 0) + 8; job().perf = clamp(job().perf + 5); say(`I reported an approach by ${of.from}.`); notice("Reported", "Your commanding officer thanks you. Your file now carries a note: reliable.", null, !0); }],
        ["Ignore it", () => {}],
      ],
    });
    return true;
  }
  function suspicion(u) {
    const j = job();
    if (j.cover === "France") return false;
    const pair = HOSTILE.find(([a, b]) => rep(a) >= 20 && rep(b) >= 20);
    if (!pair) return false;
    j.suspected = state.age;
    const [a, b] = pair;
    jCard({
      tag: u.name, iconSrc: "mil/x-skull-and-bones.png", title: "Under suspicion", surprise: !0,
      lead: `You have worked for ${a} and for ${b}. Both of their services know it. Security officers in ${home()} ask you into a room with no windows and say they have a few questions.`,
      choices: [
        ["Cooperate fully", () => {
          if (chance(0.5)) { j.perf = clamp(j.perf - 20); j.loyaltyAdj = (j.loyaltyAdj || 0) - 15; return notice("Cleared, barely", "They did not find a thing they could prove. Your file is marked and your career has stalled.", null, !0); }
          state.job = null; state.veteran = { ...(state.veteran || {}), branch: "Army", end: state.age, dishonorable: !0 }; renderAvatar(); pol().burned.push(a); say(`I was dismissed as a security risk after working for ${a} and ${b}.`); notice("Security risk", "You were dishonourably discharged as a security risk. A letter is sent to both services.", null, !0);
        }],
        ["Run", () => { state.job = null; state.veteran = { ...(state.veteran || {}), branch: "Army", end: state.age, dishonorable: !0 }; renderAvatar(); pol().burned.push(a); say("I fled before they could question me."); chance(0.4) ? setTimeout(() => arrest("espionage"), 500) : chance(0.1) ? setTimeout(() => die("a targeted killing by a foreign service"), 800) : notice("Gone", "You vanished before dawn. You can never serve that country again.", null, !0); }],
        ["Deny everything", () => { if (chance(0.3)) return notice("They believed you", "For now.", null, !0); state.job = null; renderAvatar(); pol().burned.push(a); setTimeout(() => arrest("espionage"), 400); }],
      ],
    });
    return true;
  }
  function standing() {
    const p = pol(), names = Object.keys(p.rep).filter((k) => p.rep[k] !== 0);
    jCard({
      tag: "Military", iconSrc: "mil/x-compass.png", title: "Standing & cover", close: !0,
      lead: "Every mission earns you standing with the country it was for. Work for two sides that hate each other and it will catch up with you. The Legion credits your missions to France instead.",
      rows: [...(names.length ? names.map((k) => [k, `${p.rep[k]}`]) : [["Standing", "no foreign work yet"]]), ["Identity", p.alias ? `declared as ${p.alias}` : "your own"], ["French citizenship", p.french ? "yes" : "no"], ["Blacklisted by", p.burned.length ? p.burned.join(", ") : "nobody"]],
      choices: [["OK", () => {}]],
    });
  }

  // ---------------------------------------------------------------- menu + ano
  function openWorld() {
    const j = job();
    sTitle.textContent = "INTERNATIONAL UNITS"; sSub.style.display = "none";
    sBack.innerHTML = BACK_ICON; sBack.onclick = openSpecialForces;
    const chev = typeof CHEV !== "undefined" ? CHEV : "";
    sList.innerHTML = `<div class="row logo-row" data-st="1"><img src="mil/x-compass.png"><div class="t"><b>Standing &amp; cover</b><span>Who you have worked for</span></div>${chev}</div>` +
      UNITS.map((u) => {
        const ok = unitAvail(u) && u.branches.includes(j.c);
        return `<div class="row logo-row${ok ? "" : " dis locked"}" data-u="${u.id}"><img src="mil/${u.icon}.png"><div class="t"><b>${u.name}</b><span>${j.sfw === u.id ? "Your unit" : ok ? u.tier === "spec ops" ? "Spec ops" : "Elite" : `${u.country ? NAME[u.country[0]] : "Any"} · ${u.branches.join("/")} only`}</span></div></div>`;
      }).join("");
    sList.scrollTop = 0;
    sList.querySelector("[data-st]").onclick = () => { play("choice"); standing(); };
    sList.querySelectorAll("[data-u]").forEach((el) => (el.onclick = () => {
      if (el.classList.contains("dis")) return;
      const u = UNITS.find((x) => x.id === el.dataset.u);
      if (j.sfw === u.id) return notice(u.name, `You are already in the ${u.name}.`, null, !0);
      unitCard(u);
    }));
  }
  const prevOpenSF = window.openSpecialForces;
  if (typeof prevOpenSF === "function") {
    window.openSpecialForces = function () {
      prevOpenSF.apply(this, arguments);
      if (typeof sList === "undefined" || !isMil()) return;
      const chev = typeof CHEV !== "undefined" ? CHEV : "";
      const row = document.createElement("div");
      row.className = "row logo-row"; row.dataset.world = "1";
      row.innerHTML = `<img src="mil/sf-sas.png"><div class="t"><b>International Units</b><span>SAS, Spetsnaz, Sayeret Matkal, Legion and more</span></div>${chev}`;
      row.onclick = () => { play("choice"); openWorld(); };
      sList.prepend(row);
    };
  }

  // cada ano (despues del listener del juego): Camerone, misiones propias, ofertas, sospecha, contrato de la Legion
  document.getElementById("ageBtn").addEventListener("click", () => {
    if (state.dead || state.prison) return;
    if (!window.MOD_FLAGS || !MOD_FLAGS.get("militaryExpanded")) return;
    const u = job() && unitOf();
    if (!u) return void setTimeout(() => !state.dead && EXT.offDuty.forEach((f) => { try { f(); } catch (e) { console.warn("[sfw] offDuty", e); } }), 1300);
    const j = job();
    j.icon = `mil/${u.icon}.png`; // milRankUp lo pisa cada ascenso
    if (u.drawbacks.happyDrain) { st().Happiness = clamp(st().Happiness - rint(0, u.drawbacks.happyDrain + 1)); renderStats(); }
    setTimeout(() => {
      if (state.dead || !state.job || state.job !== j) return;
      if (u.legion && j.camAge !== state.age) whenClear(camerone); // anual, pero NO bloquea lo demas del ano
      if (u.legion && j.legionEnd && state.age >= j.legionEnd) return whenClear(legionContract);
      if (j.cover !== "France" && j.suspected !== state.age && HOSTILE.some(([a, b]) => rep(a) >= 20 && rep(b) >= 20)) return whenClear(() => suspicion(u));
      for (const f of EXT.priorityUnit) { try { if (f(u)) return; } catch (e) { console.warn("[sfw] priorityUnit", e); } }
      if (chance(0.45)) { const pool = missionPool(u); if (pool.length) return whenClear(() => runMission(u, pickR(pool))); }
      if (foreignOffer(u)) return;
      EXT.yearlyUnit.forEach((f) => { try { f(u); } catch (e) { console.warn("[sfw] yearlyUnit", e); } });
    }, 1100);
  });

  // logo de la unidad en vez del de la rama mientras estas en ella (lo usa milLogo en 03-jobs-and-hiring.js)
  const logoFor = (branch) => {
    const j = state && state.job, u = j && j.sfw && j.c === branch && UNITS.find((x) => x.id === j.sfw);
    return u ? `mil/${u.icon}.png` : null;
  };
  window.FL_SFWORLD = { EXT, endMission, NAME, HOSTILE, LABEL, rep, addRep, coverFor, unitOf, yr, logoFor, UNITS, METRICS, reqRows, runSelection, runMission, pol, openWorld, suspicion, foreignOffer, missionPool };
})();
