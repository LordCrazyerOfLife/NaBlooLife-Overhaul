/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [mod] SF World: mas unidades (sfw-more-units.js). Pack "sfw-more-units". Necesita special-forces-world.
 * Solo datos: cada entrada es una unidad (mismo molde que UNITS en special-forces-world.js). Sin logo propio aun:
 * usan iconos genericos de mil/ (x-trident, x-eagle...). Cuando haya arte, cambiar `icon` y listo. */
(() => {
  "use strict";
  const W = window.FL_SFWORLD;
  if (!W || W.moreUnits) return;
  Object.assign(W.NAME, { de: "Germany", ca: "Canada", au: "Australia" });
  const MORE = [
    {
      id: "shayetet", name: "Shayetet 13", full: "Shayetet 13 (naval commandos)", country: ["il"], branches: ["Navy"], tier: "spec ops", icon: "x-trident", pass: 0.05,
      entry: { age: [18, 27], rank: 0, yrs: 0, health: 78, smarts: 55, surv: 66, lead: 45 },
      how: "Israeli naval commandos. Selection is a weeks-long sea-and-sand test with almost no sleep, and the cut is made by who keeps the team together, not who is fastest.",
      phases: [
        { t: "Naval Gibbush", score: "lead", need: 58, risk: 0.004, d: "Boat carrying, swim-and-run and sleepless nights, all in teams. The staff watch who holds the team together at 4 a.m.", c: [["Carry the weak link's gear", 0.08, "Your team carried on together. The staff wrote your name down.", "You carried too much and fell back."], ["Keep your own pace", -0.04, "You finished on time.", "The team left you behind and the staff saw it."]] },
        { t: "Combat swimming", score: "swim", need: 74, risk: 0.007, d: "Night swims of several kilometres in cold water, with a weapon bag towed behind you.", c: [["Steady long strokes", 0.08, "You touched the beach calm.", "You cramped halfway across."], ["Swim hard to the front", -0.05, "You hit the beach first.", "You ran out of strength."]] },
        { t: "Silent diving & limpet", score: "surv", need: 68, risk: 0.006, d: "A night dive on rebreathers to place a dummy charge on a hull, in zero visibility.", c: [["Slow and exact on the bearing", 0.1, "You placed the charge and slipped away.", "You got lost in the dark."], ["Surface once to correct", -0.06, "You came up unseen.", "You surfaced beside a guard boat."]] },
      ],
      rtu: true, welcome: "You are given the Shayetet 13 badge. The sea becomes your approach.",
      style: { maritime: 0.14, stealth: 0.06, rescue: 0.02, assault: 0.02 },
      perks: ["Pay +30%", "Maritime operations go better"], drawbacks: { riskMul: 1.35, happyDrain: 2, secrecy: 3 },
      missions: [
        { t: "Karine A", d: "A ship is carrying weapons toward Gaza. You board it in the Red Sea at night.", place: "Red Sea", client: "Israel", against: "arms smugglers", years: [1995, 2026], danger: 0.7, c: [["Board from rigid boats and take the bridge", "maritime", 0.08, "You took the ship without losing anyone.", "The crew fought you on the deck."], ["Wait for the ship to enter the exclusion zone", "negotiate", -0.02, "The captain gave up.", "The ship scuttled its cargo."]] },
        { t: "Port infiltration", d: "A foreign port hides a weapons depot. Your team swims in at night with charges.", place: "Beirut port", client: "Israel", against: "Hezbollah", years: [1985, 2026], danger: 0.8, c: [["Swim in with a limpet team", "maritime", 0.08, "The depot went up and you swam out.", "A patrol saw the swimmers."], ["Come in on a fast boat", "assault", -0.04, "You landed and left in 20 minutes.", "The boat took fire."]] },
      ],
    },
    {
      id: "ksk", name: "KSK", full: "Kommando Spezialkräfte", country: ["de"], branches: ["Army"], tier: "spec ops", icon: "x-eagle", pass: 0.1,
      entry: { age: [21, 33], rank: 1, yrs: 3, health: 72, smarts: 60, lead: 50, intel: 55 },
      how: "Germany's special forces. Years of service first, then a psychological screening, a mountain march and a leadership phase.",
      phases: [
        { t: "Psychological screening", score: "mind", need: 62, d: "Interviews, questionnaires and long tests, with a psychologist watching how you handle uncertainty.", c: [["Stay calm and honest", 0.08, "The report was clean.", "They flagged you as unsuited."], ["Be what they want to see", -0.05, "Your answers matched the profile.", "They saw the act."]] },
        { t: "Mountain march", score: "phys", need: 70, risk: 0.005, d: "Alpine terrain, heavy load, bad weather and not enough food.", c: [["Pace yourself on the climb", 0.06, "You came through.", "You collapsed on the ridge."], ["Press the leaders", -0.04, "You kept up.", "You blew up on the descent."]] },
        { t: "Leadership under stress", score: "lead", need: 58, d: "A staff exercise: lead a team through a failing patrol with no sleep and conflicting orders.", c: [["Delegate and trust your team", 0.08, "The team rallied behind you.", "The team lost faith in you."], ["Control everything", -0.04, "You held the patrol together.", "You burned out."]] },
      ],
      rtu: true, welcome: "You are badged with the KSK crest. Facit omnia voluntas.",
      style: { stealth: 0.06, recon: 0.08, assault: 0.04, rescue: 0.04, irregular: 0.0 },
      perks: ["Pay +25%", "Recon and evacuation missions go better"], drawbacks: { riskMul: 1.2, happyDrain: 1, secrecy: 3 },
      missions: [
        { t: "Hostage rescue abroad", d: "A national is held by armed men in a foreign city. Diplomats have run out of options and your team is sent to bring them home.", place: "A foreign city", client: "Germany", against: "hostage-takers", years: [1900, 2100], danger: 0.7, c: [["Slip in through the service entrance at night", "rescue", 0.08, "You got the hostage out without a shot.", "The service door was guarded."], ["Breach the front at dawn with a distraction", "assault", 0, "You took the room and the hostage was safe.", "The hostage-takers were waiting."]] },
        { t: "Border reconnaissance", d: "A hostile force is massing across the border. Your team goes out for ten days to count them.", place: "The border region", client: "Germany", against: "a hostile force", years: [1900, 2100], danger: 0.6, c: [["Dig in and observe from a ridge", "recon", 0.08, "You counted every vehicle and slipped away.", "A patrol stumbled on your hide."], ["Move by night along the tree line", "stealth", 0.04, "You mapped the whole camp.", "A guard dog gave you away."]] },
        { t: "Evacuation, Libya", d: "Foreign nationals are stuck in a collapsing country. Your team flies in to bring them out.", place: "Libya", client: "Germany", against: "armed militias", years: [2000, 2026], danger: 0.6, c: [["Land at night and move the group to the pickup", "rescue", 0.08, "Every civilian made it out.", "The landing zone was compromised."], ["Fly in at first light by helicopter", "assault", 0, "You took the airfield and loaded the helicopters.", "The helicopters took fire."]] },
        { t: "Taliban commander", d: "A mid-level commander sleeps in a compound. Your team goes for the capture, not the kill.", place: "Afghanistan", client: "Germany", against: "Taliban", years: [2002, 2021], danger: 0.7, c: [["Cordon the compound and wait for him to move", "recon", 0.06, "You took him alive.", "He slipped out before dawn."], ["Breach and grab him", "assault", 0.0, "You grabbed him in his room.", "He was already armed."]] },
      ],
    },
    {
      id: "jtf2", name: "JTF2", full: "Joint Task Force 2", country: ["ca"], branches: ["Army"], tier: "spec ops", icon: "x-bullseye", pass: 0.1,
      entry: { age: [22, 36], rank: 1, yrs: 3, health: 70, smarts: 58, intel: 56 },
      how: "Canada's counter-terrorism unit. The shooting standard is brutal, and the psychology interview is as hard as the fitness test.",
      phases: [
        { t: "Tactical shooting", score: "intel", need: 58, d: "Thousands of rounds on the range, shooting on the move, with a score that cannot dip.", c: [["Take your time and make every shot count", 0.08, "You shot a perfect score.", "One round off the score."], ["Shoot fast and clean up", -0.05, "You were the fastest.", "You missed the cut-off."]] },
        { t: "Fitness & endurance", score: "phys", need: 68, risk: 0.004, d: "Ruck marches, swims and a final fitness test that kills most candidates.", c: [["Steady throughout", 0.06, "You passed.", "You ran out of gas."], ["All-in effort", -0.03, "You posted a strong time.", "You pulled a muscle."]] },
        { t: "Psychological interview", score: "mind", need: 60, d: "A panel of three psychologists spends two days trying to understand what you are like when no one is watching.", c: [["Say what is true", 0.08, "They saw someone they could trust.", "They saw too many cracks."], ["Stay measured and short", 0, "You gave them nothing to worry about.", "You gave them nothing at all."]] },
      ],
      rtu: true, welcome: "You are issued the JTF2 badge. Your name vanishes from the unit lists.",
      style: { rescue: 0.1, assault: 0.08, negotiate: 0.04, stealth: 0.04, recon: 0.02 },
      perks: ["Pay +25%", "Counter-terror missions go better"], drawbacks: { riskMul: 1.2, happyDrain: 2, secrecy: 3 },
      missions: [
        { t: "Embassy evacuation", d: "An embassy in a collapsing country has hours left. Your team goes in to get the staff out.", place: "A capital in unrest", client: "Canada", against: "armed mobs", years: [1900, 2100], danger: 0.6, c: [["Move the staff out in small groups by car", "rescue", 0.06, "Everyone made it to the airport.", "A roadblock stopped the first convoy."], ["Hold the building and call for an airlift", "negotiate", 0, "The airlift arrived before the gates did.", "The gates were breached before it landed."]] },
        { t: "Protect a convoy", d: "A convoy carrying relief supplies crosses a lawless region. Your team rides in the lead vehicle.", place: "A lawless region", client: "Canada", against: "armed raiders", years: [1900, 2100], danger: 0.6, c: [["Scout ahead and avoid the choke points", "recon", 0.06, "The convoy reached the town untouched.", "The scout missed a bridge."], ["Keep moving and answer fire hard", "assault", 0.02, "You shot your way through and the convoy kept rolling.", "A truck was lost in the ambush."]] },
        { t: "Hostage rescue, Haiti", d: "A foreign aid team is held in a Port-au-Prince compound by a gang.", place: "Port-au-Prince", client: "Canada", against: "gang kidnappers", years: [2000, 2026], danger: 0.7, c: [["Hit the compound at dawn", "rescue", 0.08, "You got every hostage out.", "The gang moved them."], ["Wait for a negotiated release", "negotiate", 0, "They released the hostages.", "The gang raised its demands."]] },
        { t: "Counter-terror, Kandahar", d: "An insurgent cell has been tracked for weeks. Tonight is the night.", place: "Kandahar, Afghanistan", client: "Canada", against: "insurgent cell", years: [2002, 2014], danger: 0.7, c: [["Breach the front door", "assault", 0.04, "You took the house.", "The cell was waiting."], ["Cordon the block and call them out", "negotiate", 0.02, "They surrendered.", "They fired out of the windows."]] },
      ],
    },
    {
      id: "sasr", name: "SASR", full: "Special Air Service Regiment (Australia)", country: ["au"], branches: ["Army"], tier: "spec ops", icon: "x-dagger", pass: 0.1,
      entry: { age: [21, 34], rank: 1, yrs: 3, health: 72, smarts: 55, surv: 64 },
      how: "Australian SAS selection is a bush survival and navigation test. It is mostly about getting yourself, and your mates, through the outback.",
      phases: [
        { t: "Endurance patrol", score: "phys", need: 66, risk: 0.005, d: "Days of patrolling in the bush with a heavy pack and not enough water.", c: [["Ration water and walk at night", 0.08, "You came in with water to spare.", "You ran dry on the second day."], ["Walk by day while you are strong", -0.05, "You made good time.", "Heat exhaustion got you."]] },
        { t: "Navigation & survival", score: "surv", need: 66, d: "A solo navigation exercise through unmarked country, with a few matches and a knife.", c: [["Follow the ridge lines", 0.08, "You hit every checkpoint.", "You lost a day."], ["Take the shortest line", -0.05, "You were early.", "You walked into a gorge."]] },
        { t: "Resistance to interrogation", score: "mind", need: 60, d: "Captured, hooded and questioned for 24 hours by instructors who know your file.", c: [["Say nothing", 0.08, "You gave nothing.", "You talked."], ["Tell a bad lie and stick to it", -0.04, "They accepted your story.", "They tore it up."]] },
      ],
      rtu: true, welcome: "You are given the sand beret and the winged dagger. Who Dares Wins, mate.",
      style: { recon: 0.1, stealth: 0.08, irregular: 0.05, assault: 0.0, rescue: 0.0 },
      perks: ["Pay +25%", "Reconnaissance missions go better"], drawbacks: { riskMul: 1.25, happyDrain: 1, secrecy: 2 },
      missions: [
        { t: "Jungle patrol", d: "A small team patrols a stretch of jungle for weeks, watching a trail used by armed groups.", place: "Dense jungle", client: "Australia", against: "armed groups", years: [1900, 2100], danger: 0.6, c: [["Set up an observation post and wait", "recon", 0.08, "You logged every movement on the trail.", "A patrol stumbled onto the post."], ["Ambush the next group that passes", "assault", -0.02, "You hit them and withdrew before dawn.", "They were stronger than you thought."]] },
        { t: "Rescue a lost patrol", d: "A friendly patrol has not reported in for three days. You go to find them.", place: "Rough country", client: "Australia", against: "the terrain and a hostile band", years: [1900, 2100], danger: 0.7, c: [["Follow their last known route", "recon", 0.06, "You found them, tired but alive.", "The trail went cold in a gorge."], ["Fly a search pattern and drop in by rope", "rescue", 0.04, "You dropped in and brought them out.", "The helicopter had to turn back."]] },
        { t: "Long-range patrol, Uruzgan", d: "Four men go into the mountains for three weeks to find and track a Taliban commander.", place: "Uruzgan, Afghanistan", client: "Australia", against: "Taliban", years: [2002, 2014], danger: 0.7, c: [["Dig in and observe", "recon", 0.08, "You called in the strike.", "A goat herder found your hide."], ["Ambush his convoy", "assault", -0.02, "The convoy was destroyed.", "The convoy had an escort."]] },
        { t: "East Timor patrol", d: "A small team patrols the border of the country, watching militia movements.", place: "East Timor", client: "Australia", against: "militias", years: [1999, 2003], danger: 0.6, c: [["Observe and report", "recon", 0.06, "Your reports shaped the whole operation.", "A militia patrol spotted you."], ["Intercept a militia truck", "assault", 0.0, "You took the truck.", "The ambush turned into a firefight."]] },
      ],
    },
    {
      id: "navalspetsnaz", name: "Naval Spetsnaz", full: "Russian Naval Spetsnaz (Combat swimmers)", country: ["ru"], branches: ["Navy"], tier: "spec ops", icon: "x-skull-and-bones", pass: 0.05,
      entry: { age: [19, 30], rank: 1, yrs: 2, health: 78, smarts: 55, loyal: 68, surv: 64 },
      how: "Russian naval combat swimmers. Political reliability first, then very cold water and a long dive test.",
      phases: [
        { t: "Reliability interview", score: "loyal", need: 68, d: "A political officer asks about your family, your friends and your views.", c: [["Answer plainly", 0.08, "Your file was stamped.", "Your file was marked."], ["Say as little as possible", -0.03, "They moved on.", "They took your silence as a no."]] },
        { t: "Cold-water swim", score: "swim", need: 74, risk: 0.008, d: "Hours of swimming in Arctic water, in a thin suit, with a rubber boat waiting offshore.", c: [["Slow and economical", 0.08, "You got out of the water alive.", "You came out hypothermic."], ["Swim hard to keep warm", -0.05, "You kept moving.", "You wore yourself out."]] },
        { t: "Deep dive endurance", score: "surv", need: 66, risk: 0.007, d: "A long dive under the ice with rebreathers, ending in a navigation problem.", c: [["Count strokes and trust the compass", 0.08, "You surfaced on target.", "You surfaced under the ice."], ["Surface early for a fix", -0.06, "You corrected quickly.", "You were seen."]] },
      ],
      rtu: true, welcome: "You receive the Naval Spetsnaz badge. The cold sea is yours now.",
      style: { maritime: 0.12, irregular: 0.08, stealth: 0.06, assault: 0.0, rescue: -0.04 },
      perks: ["Pay +28%", "Maritime and irregular operations go better"], drawbacks: { riskMul: 1.35, happyDrain: 2, secrecy: 3 },
      missions: [
        { t: "Seabed reconnaissance", d: "A foreign cable is on the seabed. Your swimmers go down to map it.", place: "Baltic Sea", client: "Russia", against: "NATO cable", years: [2000, 2026], danger: 0.8, c: [["Dive at night and map it", "stealth", 0.08, "You mapped the cable and left no trace.", "A patrol vessel picked up your ping."], ["Plant a device on it", "irregular", 0.02, "The device is in place.", "The device was found."]] },
        { t: "Arctic infiltration", d: "A winter landing on a remote shore to observe a foreign exercise.", place: "Norwegian Sea", client: "Russia", against: "foreign navy", years: [1975, 2026], danger: 0.7, c: [["Land by rubber boat in the dark", "maritime", 0.08, "You landed unseen and watched the exercise.", "The boat was seen."], ["Come in by submarine", "recon", 0.04, "You stepped ashore from the sub.", "The sub had to turn back."]] },
      ],
    },
  ];
  for (const u of MORE) if (!W.UNITS.some((x) => x.id === u.id)) W.UNITS.push(u);
  W.moreUnits = MORE.length;
})();
