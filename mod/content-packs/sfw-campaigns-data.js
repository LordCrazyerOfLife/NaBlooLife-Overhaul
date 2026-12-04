/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [data] SF World: campañas (sfw-campaigns-data.js). Cada campaña = 3 fases = 3 años de juego (una por Age up).
 * Basadas en operaciones/personas reales, pero SIN fechas ni tecnologia de una epoca: se juegan en cualquier año.
 * ESQUEMA (todo en inglés; lo valida unsorted/dev/sfw_campaigns_test.js):
 * {
 *   id: "kebab-case-unico",
 *   title: "Codename in quotes style, e.g. Operation Iron Gate",         // nombre dentro del juego
 *   inspired: "Real operation or person it is based on (NO years)",
 *   units: ["sas", ...] | "*",                                           // ids de unidad que pueden recibirla
 *   minRank: 0,                                                           // opcional (indice de rango)
 *   place: "Region or country", client: "UK|France|Russia|Israel|USA|Germany|Canada|Australia", against: "who/what",
 *   clients: { legion: "France" },   // opcional: cuando units mezcla paises, un client por unidad (el client de la campaña debe coincidir con su pais)
 *                                    // paises: sas sbs maroon=UK; 13rpima commandosmarine gign legion=France; spetsnaz alpha navalspetsnaz=Russia; sayeret unit269 shayetet=Israel; seal6 forcerecon=USA; ksk=Germany; jtf2=Canada; sasr=Australia
 *   danger: 0.5-1.0, d: "Intro paragraph (2-3 sentences, no dates).",
 *   phases: [ { t: "Phase name", d: "What is going on (2-3 sentences).",
 *       c: [ [ "Choice label", "tag", { noise, hostage, intel, team }, "Result line shown next phase", "flagToSet?", "needFlag or !needFlag?" ], ... ] } x3 ],
 *   end: { clean: "...", costly: "...", failed: "..." },                  // 2-3 frases cada una
 *   extra: { flagName: "Sentence appended to the ending when that flag was set." }   // opcional
 * }
 * tags: stealth assault recon maritime negotiate irregular rescue. fx values: integers -2..2 (noise/hostage/team: more = worse; intel: more = better).
 * Cada fase tiene 3 o 4 opciones. Una opcion con needFlag solo aparece si una fase anterior puso esa bandera; cada needFlag debe existir. */
window.FL_SFW_CAMPAIGNS = [
  {
    id: "behind-the-lines-patrol", title: "Operation Long Shadow", inspired: "A famous eight-man patrol sent behind enemy lines to hunt missile launchers",
    units: ["sas", "sasr", "sayeret", "spetsnaz", "ksk", "jtf2"], minRank: 1, place: "Desert, deep behind enemy lines", client: "UK", clients: { sasr: "Australia", sayeret: "Israel", spetsnaz: "Russia", ksk: "Germany", jtf2: "Canada"}, against: "missile launchers and their escorts", danger: 0.9,
    d: "Intelligence says mobile missile launchers are firing from a stretch of empty desert. Your patrol is told to find them and stay unseen for as long as it takes.",
    phases: [
      { t: "Insertion and planning", d: "A helicopter will put your patrol down far from anything. The maps are older than the men carrying them, and nobody is sure how cold the nights are.", c: [
        ["Carry extra water and ammunition, and travel heavy", "assault", { noise: 1, team: -1 }, "You carried everything and moved like pack mules.", "heavy"],
        ["Go light with a radio and bare minimum rations", "stealth", { intel: 1, team: 1 }, "You moved light and fast, and had little to fall back on.", "light"],
        ["Take a local guide who knows the wadis", "irregular", { intel: 2, noise: 1 }, "The guide knew every wadi and every shepherd.", "guide"],
      ] },
      { t: "Contact", d: "The patrol finds the launcher tracks, and the radio fails. A convoy passes less than a mile away.", c: [
        ["Hide in a wadi and watch the convoy for a full day", "recon", { intel: 2 }, "You learned their schedule down to the hour.", "schedule"],
        ["Call in an air strike on the convoy", "assault", { noise: 2, intel: 1 }, "The strike hit the convoy and the whole desert woke up.", "exposed", "!light"],
        ["Cross open ground at night to reach the launchers", "stealth", { team: 1, intel: 1 }, "You crossed the plain with no cover and nobody saw you.", "closer"],
        ["Use the guide to scout a safe route", "irregular", { intel: 2, noise: -1 }, "The guide found a ridge line with no patrols.", "route", "guide"],
      ] },
      { t: "Compromised", d: "A goat herder has spotted your patrol. By morning, everyone in the valley will know.", c: [
        ["Hold the man and move at once", "stealth", { noise: 1, hostage: 1 }, "You kept him quiet and moved out in minutes.", "held"],
        ["Let him go and run for the border", "irregular", { noise: 2, team: 1 }, "You left him and ran for a pick-up that might not be there.", "ran"],
        ["Dig in on a hilltop and fight", "assault", { noise: 2, team: 2 }, "You dug in on the hill and waited for what came.", "fought"],
        ["Call for extraction on the emergency frequency", "recon", { intel: 1, noise: 1 }, "The extraction helicopters came from the south.", "extract", "schedule"],
      ] },
    ],
    end: {
      clean: "The patrol reaches the border with every man and the launcher coordinates. Years later, people still tell the story.",
      costly: "The patrol makes it out, but two men are lost along the way and one is captured. The coordinates are good.",
      failed: "The patrol is hunted across the desert. A few of you reach the border, and not in the order you went in.",
    },
    extra: { guide: "The guide stayed with you the whole way and is mentioned in the report.", schedule: "The notes on the convoy schedule were later used to plan a larger strike." },
  },
  {
    id: "island-garrison", title: "Operation Salt Wind", inspired: "A small garrison cut off from the main force and holding a remote outpost against a much larger attack",
    units: ["maroon", "legion", "13rpima", "forcerecon", "ksk", "jtf2", "sasr"], place: "Remote outpost on a hill", client: "UK", clients: { legion: "France", "13rpima": "France", forcerecon: "USA", ksk: "Germany", jtf2: "Canada", sasr: "Australia"}, against: "a much larger attacking force", danger: 0.85,
    d: "A small garrison sits on a hill the enemy wants. Your team is sent to reinforce it before the road is cut.",
    phases: [
      { t: "Reach the outpost", d: "There is one road and it is watched. The garrison commander says his ammunition will last about two weeks.", c: [
        ["Move at night by the main road", "stealth", { noise: 1, team: 0 }, "You reached the outpost before dawn with most of your supplies.", "supplies"],
        ["Cross by the hills on foot", "irregular", { intel: 1, team: 1 }, "You came in over the hills with little but your weapons.", "hills"],
        ["Fly in at first light and take the risk", "assault", { noise: 2, team: -1 }, "You landed under fire but brought everything.", "airlift"],
      ] },
      { t: "Dig in", d: "The garrison is tired and the walls are thin. Scouts say the attack is a few days away.", c: [
        ["Build a second line of fighting positions", "assault", { team: -1 }, "A second line of trenches made the outpost harder to take.", "trenches"],
        ["Send small patrols to harass the enemy", "irregular", { noise: 1, intel: 1 }, "Your patrols slowed their buildup and brought back information.", "patrols"],
        ["Ration ammunition and wait", "recon", { intel: 1, team: 1 }, "You saved ammunition and nerves."],
        ["Use the extra supplies to pay a local informer", "negotiate", { intel: 2 }, "The informer gave you the exact hour of the attack.", "informer", "supplies"],
      ] },
      { t: "The assault", d: "They come at dusk, in waves, and the first wave overruns the northern wall.", c: [
        ["Counter-attack to retake the wall", "assault", { team: 2, noise: 1 }, "You retook the wall and lost men doing it.", "counter"],
        ["Fall back to the inner position and hold", "recon", { team: 0, intel: 1 }, "You fell back and held the inner position.", "held"],
        ["Call down fire on your own position", "irregular", { noise: 2, team: 2, hostage: 1 }, "You called fire on yourselves. It stopped them.", "danger-close"],
        ["Use the informer's timing to hit them first", "stealth", { intel: 2, team: -1 }, "You hit them before they were ready.", "preempt", "informer"],
      ] },
    ],
    end: {
      clean: "The outpost holds. Relief arrives after nine days to find the garrison still standing and the enemy gone.",
      costly: "The outpost holds, barely. When the relief column arrives, half the garrison is wounded and several are dead.",
      failed: "The outpost is overrun on the final night. A handful make it out, and you are one of them.",
    },
    extra: { informer: "The informer's timing was later praised in the report.", preempt: "The first strike by your team became a case study." },
  },
  {
    id: "balkan-snatch", title: "Operation Quiet Warrant", inspired: "The arrest of a Balkan war criminal in a night snatch raid by special boat teams",
    units: ["sbs", "sas"], place: "A quiet town in the Balkans", client: "UK", against: "a wanted war criminal and his bodyguards", danger: 0.8,
    d: "A man wanted for atrocities is living quietly in a small town under another name. Your team is sent to take him alive, at night, without waking the street.",
    phases: [
      { t: "Approach", d: "The town is small and the police are not friendly. The house sits at the end of a lane with one way in and one way out, and the neighbours notice strangers.", c: [
        ["Scout the lane dressed as market traders", "recon", { intel: 2, noise: -1 }, "You mapped the lane and the guards' routine.", "scouted"],
        ["Come in through the drainage channel", "stealth", { noise: 1, team: 1 }, "You crawled through the drain and came up behind the house.", "drain"],
        ["Drive straight to the door in armoured cars", "assault", { noise: 2, team: -1 }, "You arrived loudly and the street woke up.", "loud"],
      ] },
      { t: "The house", d: "The guards are awake and the lights are on upstairs. The back door is flimsy and the front door is not.", c: [
        ["Wait in the dark until the lights go out", "stealth", { noise: -1, intel: 1 }, "You waited until the house went quiet.", "dark"],
        ["Use a neighbour who knows the layout", "negotiate", { intel: 2, noise: 1 }, "The neighbour drew the rooms from memory.", "layout"],
        ["Blow the front door and go up the stairs", "assault", { noise: 2, hostage: 1 }, "The door came off its hinges and the shouting started.", "breach"],
      ] },
      { t: "Taking him out", d: "You have him in a back room, and the town is starting to stir. The border is a long drive and every road has a checkpoint.", c: [
        ["Walk him out through the back gardens", "stealth", { noise: 1, hostage: -1 }, "You were gone before the street filled.", "gardens", "dark"],
        ["Put him in a car and bluff through the checkpoints", "irregular", { noise: 1, intel: 1 }, "The papers held at two checkpoints and failed at the third.", "bluff", "layout"],
        ["Call the reaction force and fight your way out", "assault", { noise: 2, team: 1 }, "The convoy came in shooting and left the same way.", "fight"],
        ["Hand him to the police at the station", "negotiate", { hostage: -1, intel: 1 }, "The station took him without a word.", "station"],
      ] },
    ],
    end: {
      clean: "He is handed over before dawn and the town wakes to nothing unusual. The case file finally has a name on it.",
      costly: "You get him out, but a guard dies on the stairs and a neighbour sees too much. The arrest still stands.",
      failed: "The house turns into a firefight and he slips away in the confusion. You leave with nothing and a trail behind you.",
    },
    extra: { layout: "The neighbour's sketch of the rooms was kept and used in later raids.", dark: "The wait in the dark is remembered as the reason nobody in the street was hurt." },
  },
  {
    id: "two-bridges-glider", title: "Operation Pale Lantern", inspired: "The glider assault that seized two bridges ahead of a seaborne landing",
    units: ["maroon"], place: "Two bridges over a canal", client: "UK", against: "defenders dug in around the bridges", danger: 0.9,
    d: "Two bridges have to be taken whole before the main landing. Your men will arrive by glider, in the dark, on ground nobody has walked.",
    phases: [
      { t: "Landing", d: "The gliders are fragile and the fields are small. The bridges sit a short walk apart, and the defenders sleep on the far bank.", c: [
        ["Land the gliders close and move fast", "assault", { noise: 2, team: 1 }, "The gliders came down hard and the men moved before the dust settled.", "hard-landing"],
        ["Land further out and walk in silently", "stealth", { noise: -1, intel: 1 }, "You landed in a field and reached the bank unseen.", "quiet-landing"],
        ["Send two men ahead to mark the field", "recon", { intel: 2, noise: -1 }, "The markers were in place before the gliders came.", "marked"],
      ] },
      { t: "The bridges", d: "Both bridges are wired for demolition and the sentries are nervous. The canal is deep and the far bank is higher than it looks.", c: [
        ["Take both bridges at once", "assault", { noise: 2, team: 2 }, "Both bridges fell at the same hour, at a cost.", "both"],
        ["Take one and hold the other under fire", "recon", { intel: 1, noise: 1 }, "One bridge was yours and the other was covered.", "one"],
        ["Bluff the sentries with stolen passwords", "irregular", { intel: 2, noise: -1 }, "The sentries opened the barrier themselves.", "passwords"],
        ["Use the marked field to bring up the heavy weapons", "irregular", { intel: 1, team: -1 }, "The heavy weapons arrived on the marked ground.", "heavy", "marked"],
      ] },
      { t: "Holding", d: "The first counter-attack comes before dawn, and the engineers are still cutting the charges on the second bridge.", c: [
        ["Dig in and hold both ends", "assault", { noise: 1, team: 1 }, "You held both ends through the night.", "hold", "both"],
        ["Set the charges and be ready to drop the bridges", "irregular", { noise: 1, intel: 1 }, "The charges were laid and the decision was not yours.", "charges"],
        ["Push out and clear the far bank", "assault", { noise: 2, team: 2 }, "You cleared the far bank and paid for it.", "far-bank"],
        ["Talk the defenders into surrendering", "negotiate", { hostage: -1, intel: 1 }, "A dozen men put down their weapons.", "surrender", "passwords"],
      ] },
    ],
    end: {
      clean: "Both bridges stand when the main landing comes ashore. The engineers never had to press the charges.",
      costly: "One bridge is held and one is blown, and the landing has to cross a single span. The men who took it are not all there to see it.",
      failed: "The counter-attack takes the bridges back before dawn. You withdraw across the canal and leave the charges behind.",
    },
    extra: { marked: "The marked field was later used as a landing point for supplies.", passwords: "The stolen passwords are still quoted in the training notes." },
  },
  {
    id: "bridge-too-far", title: "Operation Far Bank", inspired: "An airborne force holding a bridge too far, cut off for days",
    units: ["maroon", "13rpima"], place: "A river crossing inland", client: "UK", clients: { "13rpima": "France" }, against: "armoured units closing on the bridge", danger: 0.95,
    d: "The bridge is taken by airborne troops and then the armour arrives. You are on the far side, low on everything, and the road behind you is cut.",
    phases: [
      { t: "Dig in", d: "The far bank is flat and open and the bridge is the only way back. The dropped supplies have scattered across the fields.", c: [
        ["Dig in around the bridge and wait", "assault", { team: 1 }, "You dug in and waited for the armour.", "dug-in"],
        ["Spread out into the houses along the road", "irregular", { intel: 1, noise: 1 }, "The houses gave you cover and a dozen firing points.", "houses"],
        ["Send a patrol back to find the missing supplies", "recon", { intel: 2, team: 1 }, "The patrol found the dropped supplies and a way back.", "supplies"],
      ] },
      { t: "Encircled", d: "The armour is on both flanks and the bridge is under fire. The wounded are in the cellar and the ammunition is going fast.", c: [
        ["Hold the bridge and call for relief", "recon", { noise: 1, team: 1 }, "You held and called and waited.", "relief"],
        ["Break out to the woods and fight from there", "irregular", { noise: 2, team: 2 }, "You broke out in the dark and lost the bridge.", "broke-out"],
        ["Use the supplies to keep the wounded alive", "negotiate", { hostage: -1, intel: 1 }, "The wounded were stable and the line held.", "aid", "supplies"],
      ] },
      { t: "Relief or surrender", d: "The relief column is close enough to hear on the radio, and the bridge is down to its last span.", c: [
        ["Fight to the last bridge span", "assault", { noise: 2, team: 2, hostage: 1 }, "The span held and so did you, barely.", "last-span"],
        ["Radio the relief column and guide them in", "recon", { intel: 2, noise: -1 }, "The relief column came in on your directions.", "guided", "relief"],
        ["Withdraw across the river in small groups", "stealth", { noise: 1, team: 1 }, "You crossed at night in twos and threes.", "withdraw"],
        ["Negotiate a truce to move the wounded out", "negotiate", { hostage: -1, intel: 1 }, "The enemy let the ambulances through.", "truce", "aid"],
      ] },
    ],
    end: {
      clean: "The relief column reaches the bridge and finds it still standing with men on it. The far bank is held.",
      costly: "The bridge is held, but the far bank is a wreck and the men who took it are mostly wounded.",
      failed: "The bridge is lost and the crossing is closed. You come back across the river in the dark with what is left.",
    },
    extra: { aid: "The care given to the wounded in the cellar is remembered by the survivors.", guided: "The radio directions from the far bank are still used as an example." },
  },
  {
    id: "sahel-valley-recon", title: "Operation Dry Compass", inspired: "A deep reconnaissance of a mountain valley ahead of an offensive in the Sahel",
    units: ["13rpima", "legion"], place: "A mountain valley in the Sahel", client: "France", against: "armed groups moving through the valley", danger: 0.85,
    d: "A valley needs to be mapped before anyone moves into it. The groups there know the ground, and the heat takes more men than the bullets do.",
    phases: [
      { t: "Insertion", d: "The border is a day's walk away and the valley beyond it is full of eyes. Water is the first thing to run out.", c: [
        ["Walk in from the border with light kit", "stealth", { noise: -1, team: 1 }, "You walked in with water and a radio.", "light"],
        ["Drive in with vehicles and hide them", "irregular", { noise: 1, intel: 1 }, "The vehicles were hidden and the tracks were not.", "vehicles"],
        ["Hire herders who know the valley", "negotiate", { intel: 2, noise: 1 }, "The herders knew every spring and every ambush.", "herders"],
      ] },
      { t: "The valley", d: "The valley is wider than the maps show and the villages are nervous. The groups there move at night and hide by day.", c: [
        ["Climb above the valley and watch", "recon", { intel: 2, team: 1 }, "You watched the valley from the ridge for three days.", "ridge"],
        ["Walk the villages and count the fighters", "irregular", { intel: 1, noise: 1 }, "You counted men and trucks and were counted in return.", "counted"],
        ["Use the herders to reach a camp unseen", "stealth", { intel: 2, noise: -1 }, "The herders walked you past two outposts.", "camp", "herders"],
      ] },
      { t: "Getting out", d: "The maps are full and the radio is working, but the valley has started to look for you.", c: [
        ["Send the maps by radio and leave light", "recon", { intel: 1, team: 1 }, "The maps went out and you walked back.", "sent"],
        ["Stay and guide the first strike in", "assault", { noise: 2, team: 2 }, "You stayed and marked the targets yourself.", "guided", "ridge"],
        ["Leave by the ridge and cover your tracks", "stealth", { noise: -1, team: 1 }, "You left no tracks that anyone found.", "clean-exit"],
        ["Take a prisoner back for questioning", "irregular", { hostage: 1, noise: 2 }, "The prisoner talked before you reached the border.", "prisoner", "camp"],
      ] },
    ],
    end: {
      clean: "The maps reach the planners and the valley is understood before anyone enters it. The team comes home whole.",
      costly: "The maps are good, but the walk out costs you men to heat and to a night ambush. The offensive still goes in.",
      failed: "The team is broken up in the valley and the maps never reach anyone. The offensive goes in blind.",
    },
    extra: { herders: "The herders were paid and their families were left alone by the offensive.", camp: "The camp you found was struck the following week." },
  },
  {
    id: "desert-journalists", title: "Operation Sand Quill", inspired: "The hunt for kidnapped journalists across a desert",
    units: ["13rpima", "commandosmarine", "gign", "ksk", "sasr"], place: "A desert crossing", client: "France", clients: { ksk: "Germany", sasr: "Australia" }, against: "kidnappers moving a group of captives", danger: 0.9,
    d: "Two journalists are taken on a desert road and moved from camp to camp. Your job is to find them before the trail goes cold.",
    phases: [
      { t: "Find the trail", d: "The ambush site is a day old and the wind is already covering the tracks. Nobody in the nearest town wants to talk.", c: [
        ["Follow the tracks from the ambush site", "recon", { intel: 2, noise: -1 }, "The tracks led to a fuel dump and a name.", "tracks"],
        ["Talk to the drivers who use the road", "negotiate", { intel: 2, noise: 1 }, "A driver remembered a convoy that turned north.", "driver"],
        ["Fly the route and look for camps", "recon", { intel: 1, noise: 2 }, "The aircraft found three camps and no captives.", "flight"],
      ] },
      { t: "The camps", d: "The captives are moved every second night, and the camps are guarded by men who know the desert better than you do.", c: [
        ["Watch a camp for a full day", "recon", { intel: 2, team: 1 }, "You watched and learned the guard change.", "watch"],
        ["Take a courier quietly and ask questions", "stealth", { hostage: 1, intel: 1 }, "The courier gave up a meeting place.", "courier"],
        ["Use the driver to get inside the network", "irregular", { intel: 2, noise: 1 }, "The driver put you in touch with a cousin.", "network", "driver"],
      ] },
      { t: "The rescue", d: "You have a camp and a time, and the wind is rising. The captives may be moved again before morning.", c: [
        ["Go in at night while the guards sleep", "stealth", { noise: 1, hostage: -1 }, "You were in and out before the camp stirred.", "night"],
        ["Hit the camp from two sides", "assault", { noise: 2, hostage: 1, team: 1 }, "The camp broke and the captives came out running.", "two-sides", "watch"],
        ["Trade a prisoner for the journalists", "negotiate", { hostage: -1, intel: -1 }, "The exchange was done at a well before dawn.", "exchange", "network"],
        ["Follow a courier to the meeting place", "recon", { intel: 2, noise: 1 }, "The meeting place held both the captives and the leader.", "meeting"],
      ] },
    ],
    end: {
      clean: "Both journalists are brought out alive and flown home. Their notes are published, and the road is watched after that.",
      costly: "The journalists come out, but one of them is wounded and a rescue team member is lost. The story still gets told.",
      failed: "The camp is empty when you reach it and the trail is cold. The journalists are not seen again for a long time.",
    },
    extra: { network: "The network the driver opened was rolled up over the following months.", courier: "The courier's meeting place was watched for a year after." },
  },
  {
    id: "yacht-rescue", title: "Operation Blue Halyard", inspired: "The rescue of a hijacked sailing yacht crew from pirates",
    units: ["commandosmarine"], place: "Open sea off a pirate coast", client: "France", against: "pirates holding a hijacked yacht", danger: 0.8,
    d: "A sailing yacht is taken at sea and its crew is held below deck. The pirates want money and the weather is turning.",
    phases: [
      { t: "Approach", d: "The yacht is anchored close to shore and the sea is rough. The pirates have posted a lookout on the bow.", c: [
        ["Approach under cover of darkness by boat", "stealth", { noise: -1, team: 1 }, "The boats came alongside without a sound.", "boats"],
        ["Use a fishing boat as a decoy", "irregular", { intel: 1, noise: 1 }, "The decoy drew the lookout's eye.", "decoy"],
        ["Fly a drone over the yacht first", "recon", { intel: 2, noise: -1 }, "The drone showed four men and one hatch.", "drone"],
      ] },
      { t: "The yacht", d: "The crew is below and the pirates are on deck. One of them keeps walking to the rail and looking at the water.", c: [
        ["Board from the stern and go for the hatch", "assault", { noise: 1, hostage: 1 }, "The stern was clear and the hatch was not.", "stern"],
        ["Cut the engine and drift alongside", "stealth", { noise: -1, intel: 1 }, "You drifted alongside with the engine dead.", "drift"],
        ["Talk to the pirates on the radio", "negotiate", { hostage: -1, intel: 1 }, "The radio talk bought an hour.", "talk"],
        ["Use the drone to time the boarding", "recon", { intel: 2, noise: 1 }, "You boarded on the drone's mark.", "timed", "drone"],
      ] },
      { t: "The crew", d: "The hatch is open and the crew is below it, and the pirates have started to argue about the money.", c: [
        ["Free the crew and hold the deck", "rescue", { hostage: -1, team: 1 }, "The crew was on deck and the pirates were in the water.", "freed"],
        ["Take the leader first and the rest will stop", "assault", { noise: 2, hostage: 1 }, "The leader went down and the rest gave up.", "leader", "timed"],
        ["Tow the yacht to open water before anything else", "maritime", { noise: 1, intel: 1 }, "You towed clear before the shooting started.", "tow"],
        ["Let the negotiator finish the deal", "negotiate", { hostage: -1, intel: 1 }, "The deal was cash and a promise.", "deal", "talk"],
      ] },
    ],
    end: {
      clean: "The yacht is towed to a safe port with every crew member aboard. The pirates are handed over and the sea is quiet again.",
      costly: "The crew is freed, but the yacht is damaged and one sailor is hurt in the boarding. The owners get the boat back anyway.",
      failed: "The boarding goes wrong in the dark and the pirates scatter with the crew still below. The yacht is found empty the next day.",
    },
    extra: { drone: "The drone footage was used to train later boarding teams.", talk: "The radio negotiator kept the pirates calm long enough to matter." },
  },
  {
    id: "atlantic-beachhead", title: "Operation First Tide", inspired: "The commandos who landed with the first wave on a defended Atlantic beachhead",
    units: ["commandosmarine", "sbs"], place: "A defended beach on the Atlantic coast", client: "France", clients: { sbs: "UK" }, against: "dug-in defenders on the seawall", danger: 0.95,
    d: "The first wave goes in on a beach that is covered by guns on the seawall. Your commandos are in the front boats with the engineers.",
    phases: [
      { t: "The run in", d: "The boats are crowded and the sea is heavy, and the beach ahead is lit by the guns firing over it.", c: [
        ["Land on the flank and climb the seawall", "assault", { noise: 2, team: 1 }, "You landed on the flank and climbed while the guns turned.", "flank"],
        ["Go in with the first boat and take the beach", "assault", { noise: 2, team: 2 }, "You took the beach and lost men on the sand.", "first-wave"],
        ["Land early in the dark and mark the obstacles", "recon", { intel: 2, noise: -1 }, "The obstacles were marked before the main boats came.", "marked"],
      ] },
      { t: "The seawall", d: "The wire is thick and the bunkers are above you. The engineers are behind you and the tide is coming in.", c: [
        ["Blow the wire and go over the top", "assault", { noise: 2, hostage: 1 }, "The wire went and the wall was yours.", "wire"],
        ["Clear the bunkers one by one", "assault", { noise: 1, team: 1 }, "The bunkers fell one by one and slowly.", "bunkers"],
        ["Use the marked gaps to move inland", "stealth", { intel: 1, noise: -1 }, "You moved through the gaps without a shot.", "gaps", "marked"],
      ] },
      { t: "Inland", d: "The beach is behind you and the village ahead is full of defenders, and the follow-on waves are still on the water.", c: [
        ["Push to the village before the counter-attack", "assault", { noise: 2, team: 1 }, "You reached the village first.", "village"],
        ["Hold the beach exit for the follow-on waves", "recon", { intel: 1, team: 1 }, "The exits stayed open all morning.", "exit"],
        ["Link up with the airborne troops inland", "irregular", { intel: 2, noise: 1 }, "You found the airborne troops at the crossroads.", "link"],
        ["Guide the follow-on waves through the gaps", "negotiate", { intel: 2, noise: -1 }, "The follow-on waves came through clean.", "guide-waves", "gaps"],
      ] },
    ],
    end: {
      clean: "The beachhead holds and the follow-on waves come ashore on schedule. The commandos are taken off the line before noon.",
      costly: "The beachhead holds, but the front boats are wrecked and the commandos are down to half their men. The line still moves inland.",
      failed: "The first wave is pinned on the sand and the beachhead is not secured. You are pulled back out under fire.",
    },
    extra: { marked: "The marked obstacles saved the engineers from the worst of the wire.", gaps: "The gaps your men found were used by every wave that followed." },
  },
  {
    id: "caucasus-teams", title: "Operation Short Knife", inspired: "Small teams sent behind the lines in a short war in the Caucasus",
    units: ["spetsnaz", "navalspetsnaz"], place: "A mountain valley in the Caucasus", client: "Russia", against: "militia units holding the roads", danger: 0.85,
    d: "A short war is being fought in the mountains, and small teams are sent behind the lines to break the roads and the radios.",
    phases: [
      { t: "Cross the line", d: "The front is a line of villages and the mountains go around it. The nights are cold and the passes are watched.", c: [
        ["Cross the ridge on foot at night", "stealth", { noise: -1, team: 1 }, "You crossed the ridge before the moon came up.", "ridge"],
        ["Ride in with the armoured column and slip away", "irregular", { noise: 1, intel: 1 }, "You left the column at the first bend.", "column"],
        ["Take a guide from the last village", "negotiate", { intel: 2, noise: 1 }, "The guide took you by a path nobody used.", "guide"],
      ] },
      { t: "Behind the lines", d: "The valley behind the front is full of trucks and the roads are the only thing that matters.", c: [
        ["Cut the road and the telephone line", "irregular", { noise: 1, intel: 1 }, "The road was cut and the valley went quiet.", "cut"],
        ["Watch a command post and call it in", "recon", { intel: 2, noise: -1 }, "The command post was mapped to the tent.", "post"],
        ["Ambush a supply convoy", "assault", { noise: 2, hostage: 1 }, "The convoy burned and the valley woke.", "ambush"],
        ["Use the guide's path to reach the bridge", "stealth", { intel: 2, noise: -1 }, "The path led to the bridge unguarded.", "bridge", "guide"],
      ] },
      { t: "Out", d: "The teams are being hunted and the passes are closing. Every hour spent here is an hour of daylight on the way back.", c: [
        ["Blow the bridge and walk out", "irregular", { noise: 2, team: 1 }, "The bridge dropped and you were already moving.", "blown", "bridge"],
        ["Call fire on a suspected command post", "recon", { noise: 2, intel: 1 }, "The post was gone before the reply came.", "fire"],
        ["Split up and cross the ridge alone", "stealth", { noise: -1, team: 2 }, "You crossed alone and met at the trucks.", "split"],
        ["Take prisoners from the convoy", "irregular", { hostage: 2, noise: 1 }, "The prisoners walked all the way back.", "prisoners", "ambush"],
      ] },
    ],
    end: {
      clean: "The teams come back across the ridge with the roads cut behind them. The front moves forward the next morning.",
      costly: "The mission works, but the teams come back short and the pass is full of patrols. The roads stay cut for a week.",
      failed: "The teams are hunted through the valley and the bridge still stands. Only a few men make it back.",
    },
    extra: { guide: "The guide was taken out with the teams and resettled far from the valley.", bridge: "The bridge was rebuilt by the other side and blown again later." },
  },
  {
    id: "desert-city-air-strike", title: "Operation Own Ground", inspired: "An officer who called an air strike on his own position to stop an assault in a desert city",
    units: ["spetsnaz", "alpha"], place: "A desert city", client: "Russia", against: "fighters pressing an assault", danger: 0.95,
    d: "An officer and his small group are surrounded in a city block. The enemy is closing in, and the only thing left that can stop them is the officer's own radio.",
    phases: [
      { t: "The block", d: "The building is four floors of concrete and the street outside belongs to the enemy. The radios are working and the ammunition is not unlimited.", c: [
        ["Hold the ground floor and the stairwell", "assault", { team: 1 }, "The stairwell became the line.", "stairwell"],
        ["Move up to the roof and watch the street", "recon", { intel: 2, noise: -1 }, "From the roof you saw them forming up.", "roof"],
        ["Send two men to find a back way out", "recon", { intel: 1, team: 1 }, "The two men found a courtyard and a wall.", "backway"],
      ] },
      { t: "Closing in", d: "The enemy is using the houses across the street and the wounded are in the back room. The officer keeps asking how far away the aircraft are.", c: [
        ["Call for fire on the street outside", "recon", { noise: 2, intel: 1 }, "The street outside emptied and filled again.", "street-fire"],
        ["Hold the stairwell and save ammunition", "assault", { team: 1, hostage: 1 }, "You held the stairs and counted rounds.", "ammo"],
        ["Use the courtyard to pull the wounded out", "rescue", { hostage: -1, intel: 1 }, "The wounded went out through the courtyard.", "courtyard", "backway"],
        ["Bring the fire onto the building itself", "irregular", { noise: 2, team: 2, hostage: 1 }, "You called it in on your own position.", "own-position", "roof"],
      ] },
      { t: "Holding the line", d: "The aircraft are overhead and the enemy is at the wall. There is time for one decision and not much else.", c: [
        ["Get everyone into the cellar before the strike", "rescue", { hostage: -1, team: 1 }, "Everyone reached the cellar.", "cellar", "own-position"],
        ["Keep the radio up and guide the aircraft", "recon", { intel: 2, noise: 1 }, "The aircraft came in on your voice.", "controlled"],
        ["Break out through the courtyard at the last minute", "stealth", { noise: 1, team: 2 }, "You broke out as the first bombs fell.", "breakout", "courtyard"],
        ["Hold the roof and mark the target yourself", "assault", { noise: 2, team: 2 }, "You marked the target from the roof.", "marked-roof"],
      ] },
    ],
    end: {
      clean: "The strike lands on the street and the assault stops. The group comes out of the cellar with most of its men.",
      costly: "The strike stops the assault, but the block is wrecked and men are lost to their own bombs. The position holds.",
      failed: "The building is overrun before the aircraft arrive. The officer's last call is heard, and then nothing.",
    },
    extra: { "own-position": "The decision to bring fire onto the block is taught as a last resort, never a first one.", courtyard: "The courtyard exit later became part of the city's civil defence plan." },
  },
  {
    id: "hospital-siege", title: "Operation White Corridor", inspired: "A hospital siege with hundreds held by raiders",
    units: ["alpha"], place: "A city hospital", client: "Russia", against: "raiders holding hundreds of patients", danger: 0.9,
    d: "Armed raiders take a hospital and hold hundreds of patients and staff inside. The building is full of corridors, and every corridor is a risk.",
    phases: [
      { t: "The perimeter", d: "The building has two wings and a service yard, and the raiders have had hours to learn it. The patients are on every floor.", c: [
        ["Map the building from the plans", "recon", { intel: 2, noise: -1 }, "The plans showed two service corridors.", "plans"],
        ["Talk to the staff who escaped", "negotiate", { intel: 2, noise: 1 }, "The staff drew the wards from memory.", "staff"],
        ["Move in through the service entrance at once", "assault", { noise: 2, team: 1 }, "You were inside before they knew the door was open.", "service"],
      ] },
      { t: "Inside", d: "The corridors are dark and the wards are full of people who cannot move. The raiders are on the upper floors.", c: [
        ["Move ward by ward and free the patients", "rescue", { hostage: -1, team: 1 }, "The wards were freed one by one.", "wards"],
        ["Cut the power and use the dark", "stealth", { noise: 1, intel: 1 }, "The dark slowed them and helped you.", "dark"],
        ["Use the staff to talk the raiders down", "negotiate", { hostage: -1, intel: 2 }, "A doctor talked two of them into laying down arms.", "talk"],
        ["Take the service corridor to the main hall", "stealth", { intel: 2, noise: -1 }, "The service corridor led behind the hall.", "hall", "service"],
      ] },
      { t: "The main hall", d: "The raiders have gathered the remaining hostages in the main hall. The doors are covered from the inside.", c: [
        ["Go in through the main doors at once", "assault", { noise: 2, hostage: 1, team: 1 }, "The main doors opened at the same second.", "three-doors"],
        ["Let the staff call the raiders out", "negotiate", { hostage: -1, intel: 1 }, "They came out one at a time.", "called-out", "talk"],
        ["Move the patients out before anything else", "rescue", { hostage: -1, team: 1 }, "The patients left by the service door.", "evacuated", "wards"],
        ["Wait for the dark and go in quiet", "stealth", { noise: -1, team: 1 }, "You went in with the lights out.", "quiet-in"],
      ] },
    ],
    end: {
      clean: "The hall is taken and the hostages walk out into the car park. The hospital reopens its doors the same week.",
      costly: "The hall is taken, but there are casualties among the hostages and the building is a wreck. The city still counts it as a rescue.",
      failed: "The assault stalls in the corridors and the raiders start shooting hostages. You take the hall, but too late.",
    },
    extra: { staff: "The staff who stayed with the patients are named in the official report.", talk: "The doctor who talked two raiders down refused any public credit." },
  },
  {
    id: "palace-night", title: "Operation Night Gate", inspired: "The storming of a palace in a capital at night",
    units: ["alpha", "spetsnaz"], place: "A capital city at night", client: "Russia", against: "a government and its guards", danger: 0.9,
    d: "A palace in the middle of a capital is the seat of a government that has to fall in one night. The streets outside are full and the guards are loyal.",
    phases: [
      { t: "Recon", d: "The palace is lit all night and the guards change at the same hour. The streets around it are wide and hard to cross unseen.", c: [
        ["Watch the gates from a rented room", "recon", { intel: 2, noise: -1 }, "You watched the gate change for three nights.", "gates"],
        ["Bribe a guard to leave a door open", "negotiate", { intel: 2, noise: 1 }, "A side door was left on the latch.", "door"],
        ["Drive the route at the same hour", "recon", { intel: 1, noise: 1 }, "The route took eleven minutes at that hour.", "route"],
      ] },
      { t: "The palace", d: "The outer gate is open and the courtyard is lit. The guards inside are awake and the radios are on.", c: [
        ["Go in through the side door", "stealth", { noise: -1, intel: 1 }, "The side door was open and the corridor was empty.", "inside", "door"],
        ["Take the main gate with the armoured cars", "assault", { noise: 2, team: 2 }, "The gate came open and the courtyard filled.", "gate"],
        ["Cut the phone lines and the power first", "irregular", { noise: 1, intel: 1 }, "The palace went dark and deaf.", "cut-lines"],
        ["Use the roof route from the next building", "stealth", { intel: 2, noise: 1 }, "The roof route put you above the guardroom.", "roof-route", "gates"],
      ] },
      { t: "The government", d: "The cabinet is somewhere on the upper floors and the radio station is in the east wing. The night will not last.", c: [
        ["Secure the cabinet room and the radio station", "assault", { noise: 2, team: 1 }, "The cabinet room and the radio were yours.", "secured", "gate"],
        ["Surround the building and demand surrender", "negotiate", { hostage: -1, intel: 1 }, "The guards put down their weapons at dawn.", "surround"],
        ["Push through the ground floor to the private rooms", "stealth", { noise: 1, intel: 1 }, "The private rooms were taken without a shot.", "rooms"],
        ["Use the roof route to reach the radio station", "recon", { intel: 2, noise: -1 }, "The radio station fell from the roof.", "radio", "roof-route"],
      ] },
    ],
    end: {
      clean: "The palace is secured by morning and the radio station reads out the new order. The city wakes to a different government.",
      costly: "The palace falls, but there is fighting in the east wing and the night leaves a mark on the city. The government still changes.",
      failed: "The guards hold the upper floors until dawn and the operation is called off. You leave the palace as you found it.",
    },
    extra: { door: "The guard who left the door open was never identified and never paid.", gates: "The gate timings from the rented room were used again in later planning." },
  },
  {
    id: "capital-disguise-raid", title: "Operation Borrowed Faces", inspired: "A raid across the border to eliminate a terrorist leadership in a capital, disguised as civilians",
    units: ["sayeret", "shayetet", "unit269"], place: "A foreign capital, near the coast", client: "Israel", against: "a terrorist leadership living under cover", danger: 0.9,
    d: "The men on the list live in a foreign capital under false names, in ordinary flats. Your teams will go in dressed as tourists and leave before the police understand.",
    phases: [
      { t: "Cover", d: "The teams arrive on separate flights with separate stories. The city is full of tourists and the police are not looking for tourists.", c: [
        ["Enter as tourists on separate flights", "stealth", { noise: -1, intel: 1 }, "You came in as tourists and rented two flats.", "tourists"],
        ["Buy a car and a safehouse from a local", "negotiate", { intel: 2, noise: 1 }, "The local found a garage and said nothing.", "safehouse"],
        ["Walk the target street until it is familiar", "recon", { intel: 2, noise: -1 }, "The street became a map in your head.", "street"],
      ] },
      { t: "The flats", d: "The targets are in two buildings on the same street, and the guards are local men with no uniforms.", c: [
        ["Watch the building for two days", "recon", { intel: 2, team: 1 }, "You counted the visitors and the hours.", "watch"],
        ["Take the guard in the stairwell quietly", "stealth", { hostage: 1, intel: 1 }, "The stairwell was clear in seconds.", "stairwell"],
        ["Use the safehouse garage for the cars", "irregular", { intel: 1, noise: -1 }, "The cars left the garage without being seen.", "garage", "safehouse"],
        ["Knock and go in as delivery men", "stealth", { intel: 2, noise: 1 }, "The door opened for the delivery and closed behind you.", "delivery", "street"],
      ] },
      { t: "Out", d: "The flats are done and the police radio is getting busy. Every hour in the country is an hour too long.", c: [
        ["Leave by separate flights the same night", "stealth", { noise: -1, team: 1 }, "You were in the air before the news broke.", "flights"],
        ["Drive to the coast and take the boat", "maritime", { noise: 1, intel: 1 }, "The boat was waiting at the seawall.", "boat", "garage"],
        ["Leave the cars and walk to the station", "stealth", { noise: 1, team: 1 }, "You walked to the station with the crowds.", "station"],
        ["Hold the flat until the last team is out", "assault", { noise: 2, hostage: 1 }, "The last team got out and the flat was left clean.", "rear-guard", "stairwell"],
      ] },
    ],
    end: {
      clean: "Every team is out of the country before the police find the flats. The names on the list are gone and the city is left guessing.",
      costly: "The teams get out, but one man is left behind and the police find a car with papers in it. The operation is still counted as done.",
      failed: "The police close the airport and the teams are trapped in the city. What follows is a long, quiet, ugly fight to the coast.",
    },
    extra: { street: "The street walk became the template for later operations in the same city.", garage: "The garage was rented for a month and never used again." },
  },
  {
    id: "long-range-rehearsal", title: "Operation Patient Hand", inspired: "Three years of rehearsals and intelligence before a long-range hostage rescue",
    units: ["sayeret", "unit269"], place: "A training base and a distant airport", client: "Israel", against: "captors holding hostages in an airport terminal", danger: 0.9,
    d: "A group of hostages is held in a far airport terminal. Before anything happens, there will be years of rehearsal, models, and arguments about the same three minutes.",
    phases: [
      { t: "Rehearsal", d: "The terminal is being rebuilt in a warehouse, down to the seats and the signs. The teams run the same doors until they dream about them.", c: [
        ["Build a full model of the terminal", "recon", { intel: 2, team: 1 }, "The model filled a warehouse and matched the real thing.", "model"],
        ["Run the assault again and again at night", "assault", { intel: 1, team: 1 }, "The teams ran it until they could do it half asleep.", "rehearsed"],
        ["Talk to the airline staff about the building", "negotiate", { intel: 2, noise: 1 }, "The staff knew where the doors and the ducts were.", "staff"],
      ] },
      { t: "Intelligence", d: "The captors move the hostages between rooms, and the information changes every week. Nothing is certain except the layout.", c: [
        ["Send an officer to walk the airport in disguise", "stealth", { intel: 2, noise: -1 }, "The officer came back with photos and a floor plan.", "walked"],
        ["Listen to the captors' radio traffic", "recon", { intel: 2, noise: 1 }, "The traffic gave you the guard changes.", "traffic"],
        ["Use the staff to learn the captors' habits", "irregular", { intel: 1, team: 1 }, "The staff noticed which guard slept on duty.", "habits", "staff"],
        ["Send the model teams through the real building", "assault", { intel: 1, noise: 2 }, "The run through the real building was the last rehearsal.", "real-run", "model"],
      ] },
      { t: "The three minutes", d: "The order comes and the planes are already turning. The teams are at the doors, and the whole operation is now three minutes long.", c: [
        ["Go in through the main doors at once", "assault", { noise: 2, hostage: 1, team: 1 }, "The main doors, one minute, and it was over.", "four-doors"],
        ["Come in from the roof and the cellars", "stealth", { noise: 1, intel: 1 }, "The roof and the cellars came together.", "roof-cellars", "walked"],
        ["Wait for the captors' radio to go quiet", "recon", { intel: 2, noise: -1 }, "You went in when the radio went silent.", "quiet-radio", "traffic"],
        ["Use the staff to call the captives out first", "negotiate", { hostage: -1, intel: 1 }, "The staff walked the first group out.", "called-out"],
      ] },
    ],
    end: {
      clean: "The teams come out with nearly all the hostages, and the airport is quiet again by morning. The model is burned the same week.",
      costly: "The rescue works, but hostages are killed in the crossfire and the airport is wrecked. The government calls it a success and says little.",
      failed: "The assault goes in late and the captors start shooting. The terminal is taken, but most of the hostages never leave it.",
    },
    extra: { model: "The warehouse model was kept for training and rebuilt twice.", traffic: "The radio traffic logs filled a whole room in the archive." },
  },
  {
    id: "village-snatch", title: "Operation Small Harvest", inspired: "The snatch of a militia leader from his home village",
    units: ["sayeret", "unit269", "shayetet"], place: "A village on a border ridge", client: "Israel", against: "a militia leader and his guards", danger: 0.85,
    d: "A militia leader sleeps in his own village most nights. The village is on a ridge, the roads are watched, and the man never sleeps in the same house twice.",
    phases: [
      { t: "The village", d: "The village has one road and a dozen footpaths, and the leader's relatives live on every one of them.", c: [
        ["Watch the village from the ridge", "recon", { intel: 2, noise: -1 }, "You found three houses he used and the pattern.", "pattern"],
        ["Ask a relative to confirm the house", "negotiate", { intel: 2, noise: 1 }, "The relative pointed at the third house.", "relative"],
        ["Walk in with the morning workers", "stealth", { intel: 1, noise: -1 }, "You walked in with the field hands.", "workers"],
      ] },
      { t: "The house", d: "There are two guards in the yard and a dog that barks at everything. The leader is inside with his family.", c: [
        ["Take the guards in the yard quietly", "stealth", { hostage: 1, intel: 1 }, "The yard was clear before the dogs woke.", "yard"],
        ["Cut the power and use the dark", "irregular", { noise: 1, intel: 1 }, "The village went dark and stayed quiet.", "dark"],
        ["Go through the back wall with charges", "assault", { noise: 2, team: 1 }, "The back wall opened and the house woke up.", "wall"],
        ["Use the relative's house as a staging point", "negotiate", { intel: 2, noise: -1 }, "The relative's house was the staging point.", "staging", "relative"],
      ] },
      { t: "Out", d: "The leader is bound in the back of the truck and the village is waking up. The ridge is the only way out without a checkpoint.", c: [
        ["Walk him out to the ridge before dawn", "stealth", { noise: -1, hostage: -1 }, "You were on the ridge before the call to prayer.", "ridge-out", "pattern"],
        ["Drive out in a borrowed truck", "irregular", { noise: 1, intel: 1 }, "The truck passed two checkpoints.", "truck"],
        ["Call the helicopters to the ridge", "assault", { noise: 2, team: 1 }, "The helicopters came in low over the ridge.", "helos", "staging"],
        ["Hand him to the border police", "negotiate", { hostage: -1, intel: 1 }, "The border police took him quietly.", "police"],
      ] },
    ],
    end: {
      clean: "The leader is in a cell before the village finishes its morning and nobody fires a shot. The ridge path is used again.",
      costly: "The leader is taken, but a guard and a relative are killed in the yard. The village remembers both sides of that night.",
      failed: "The guards wake early and the truck never leaves the village. You come back with casualties and an empty seat.",
    },
    extra: { relative: "The relative was moved to another town and given a new name.", pattern: "The pattern of the three houses was taught to the next rotation." },
  },
  {
    id: "deep-cover-agent", title: "Operation Quiet Tenant", inspired: "A deep-cover agent living inside an enemy capital, close to its government",
    units: ["unit269", "sayeret"], place: "An enemy capital", client: "Israel", against: "a government and its security services", danger: 0.8,
    d: "One officer lives in an enemy capital under a false name, running a small business and meeting the people who matter. Every year the risk grows.",
    phases: [
      { t: "The cover", d: "The cover has to explain the travel, the money, and the friends. Anything unusual is remembered by the neighbours.", c: [
        ["Build a business that explains the travel", "negotiate", { intel: 2, noise: -1 }, "The business grew and so did the invitations.", "business"],
        ["Cultivate a clerk in a ministry", "irregular", { intel: 2, noise: 1 }, "The clerk began to talk over coffee.", "clerk"],
        ["Keep entirely to the cover and wait", "stealth", { intel: 1, noise: -1 }, "You waited and the cover held.", "patient"],
      ] },
      { t: "The network", d: "The clerk has access to documents and a family, and both are a risk. The service is starting to ask about foreign businesses.", c: [
        ["Photograph documents in the clerk's office", "stealth", { intel: 2, noise: 1 }, "The documents were photographed and returned.", "documents", "clerk"],
        ["Meet a contact in a crowded market", "recon", { intel: 1, noise: -1 }, "The market meeting went unnoticed.", "market"],
        ["Recruit a second source in the army", "negotiate", { intel: 2, noise: 2 }, "The second source was useful and dangerous.", "source"],
        ["Use the business to move messages", "irregular", { intel: 1, noise: -1 }, "The messages moved with the goods.", "messages", "business"],
      ] },
      { t: "Getting out", d: "The service has begun to look at the business, and the clerk is frightened. Staying is a choice with a price.", c: [
        ["Leave on a normal flight and never return", "stealth", { noise: -1, team: 1 }, "You left on a normal flight with a normal bag.", "flight-out"],
        ["Stay one more year to finish the work", "recon", { intel: 2, noise: 2 }, "You stayed and the work was finished.", "stayed", "documents"],
        ["Get the clerk and his family out first", "rescue", { hostage: -1, intel: 1 }, "The clerk and his family crossed the border.", "clerk-out", "source"],
        ["Break cover and run when the service closes in", "irregular", { noise: 2, team: 2 }, "You ran and they were two hours behind.", "ran"],
      ] },
    ],
    end: {
      clean: "The officer comes home after years abroad and the files come with him. Nobody in the capital ever learns his real name.",
      costly: "The officer gets out, but the clerk is arrested and the business is seized. The reports still reach home for a while.",
      failed: "The service closes the business and the officer disappears into a cell. The network is rolled up within the month.",
    },
    extra: { clerk: "The clerk's family was resettled and given new papers.", business: "The business front was later copied by another officer in another capital." },
  },
  {
    id: "missing-ship-material", title: "Operation Empty Hold", inspired: "A ship carrying stolen nuclear material that goes missing at sea",
    units: ["unit269", "shayetet"], place: "A busy shipping lane", client: "Israel", against: "a crew smuggling stolen nuclear material", danger: 0.85,
    d: "A freighter carrying stolen nuclear material disappears from the shipping lanes. It has to be found at sea, and boarded before anyone can scuttle it.",
    phases: [
      { t: "Finding the ship", d: "The ship changed its name and its flag, and the last port it left is full of men who do not remember.", c: [
        ["Follow the last known course by air", "recon", { intel: 2, noise: -1 }, "The aircraft found a wake and a changed name.", "course"],
        ["Talk to the agents who booked the cargo", "negotiate", { intel: 2, noise: 1 }, "An agent remembered a second manifest.", "manifest"],
        ["Watch the ports where it might refuel", "recon", { intel: 1, noise: 1 }, "The port watch found a ship that matched.", "port"],
      ] },
      { t: "The boarding", d: "The ship is under way and the crew has been warned. The sea is calm and the deck is lit.", c: [
        ["Board from fast boats at night", "maritime", { noise: 1, team: 1 }, "The boats came alongside in the dark.", "boarding"],
        ["Send a team by helicopter onto the deck", "assault", { noise: 2, team: 1 }, "The team came down the ropes onto the deck.", "heliboard"],
        ["Use the manifest to find the hold first", "recon", { intel: 2, noise: -1 }, "The hold was aft and the crew knew you knew.", "hold", "manifest"],
        ["Hail the ship and demand to inspect", "negotiate", { intel: 1, noise: 2 }, "The captain refused and the ship turned away.", "hailed"],
      ] },
      { t: "The hold", d: "The hold is sealed and warm, and the crew is watching the water for a chance to open the sea cocks.", c: [
        ["Secure the hold and the engineer room", "assault", { noise: 1, hostage: 1 }, "The hold and the engine room were secured.", "secured"],
        ["Search the ship deck by deck", "recon", { intel: 2, team: 1 }, "The material was behind a false bulkhead.", "found", "hold"],
        ["Talk the crew into abandoning the ship", "negotiate", { hostage: -1, intel: 1 }, "The crew took the boats and left the ship.", "abandoned"],
        ["Board from the helicopter and take the bridge", "assault", { noise: 2, team: 1 }, "The bridge was taken from above.", "bridge", "heliboard"],
      ] },
    ],
    end: {
      clean: "The material is found and the ship is taken to a friendly port. The crew spends the rest of the year in a cell.",
      costly: "The material is found, but the crew floods a compartment and two boarders are hurt. The ship limps into port under guard.",
      failed: "The ship goes down with the hold still sealed, and the material with it. The sea is searched for a month and nothing comes up.",
    },
    extra: { hold: "The manifest trick was written up for every boarding team in the service.", boarding: "The night boarding became the standard method for the next decade." },
  },
  {
    id: "hilltop-outpost", title: "Operation Last Step", inspired: "A hilltop outpost held against an overwhelming siege until relief",
    units: ["legion"], place: "A hilltop outpost", client: "France", against: "a besieging force", danger: 0.95,
    d: "A hilltop outpost watches a valley that matters. A much larger force surrounds it, and the relief column is days away.",
    phases: [
      { t: "The outpost", d: "The outpost is old and its walls are thin in places. The water comes from a well inside the wire and the ammunition is counted every morning.", c: [
        ["Improve the wire and the trenches", "assault", { team: 1 }, "The wire went out another twenty metres.", "wire"],
        ["Send patrols to find the enemy's route", "recon", { intel: 2, noise: 1 }, "The patrols found the path they would use.", "patrols"],
        ["Store water and ammunition in the tunnels", "irregular", { intel: 1, team: 1 }, "The tunnels were full of water and boxes.", "stores"],
      ] },
      { t: "The siege", d: "The first shells come at dawn and the telephone line is cut. The force outside is patient and there is a lot of it.", c: [
        ["Hold fire until they are close", "stealth", { noise: -1, intel: 1 }, "The first wave came in close and did not go back.", "close-fire"],
        ["Harass them at night with small patrols", "irregular", { noise: 2, team: 1 }, "The night patrols kept them awake.", "harass"],
        ["Use the tunnels to move between positions", "recon", { intel: 1, team: 1 }, "The tunnels let you shift men unseen.", "tunnels", "stores"],
        ["Call for air support on the approach", "recon", { noise: 2, intel: 1 }, "The aircraft broke the first attack.", "air", "patrols"],
      ] },
      { t: "Relief", d: "The relief column is on the radio and the enemy is on the wire. The outpost has hours left, not days.", c: [
        ["Hold the gate until the relief arrives", "assault", { noise: 1, team: 2 }, "The gate held and the relief came through it.", "gate"],
        ["Counter-attack down the hill at dawn", "assault", { noise: 2, team: 2 }, "You went down the hill and they broke.", "counter"],
        ["Guide the relief column in by radio", "recon", { intel: 2, noise: -1 }, "The column came up the back road.", "guided", "tunnels"],
        ["Use the night patrols to open a corridor", "irregular", { intel: 1, noise: 2 }, "The corridor was open for an hour.", "corridor", "harass"],
      ] },
    ],
    end: {
      clean: "The relief column reaches the gate and the outpost is still standing. The garrison is relieved, and most of it walks down the hill.",
      costly: "The outpost holds, but the walls are broken and the garrison is down to a third. The relief finds more wounded than men on their feet.",
      failed: "The wire is overrun on the last night and the outpost is lost. What is left of the garrison breaks out down the back road.",
    },
    extra: { stores: "The tunnels were kept stocked for the rest of the posting.", air: "The air support on the approach is credited with breaking the first wave." },
  },
  {
    id: "mining-town-airborne", title: "Operation Deep Shaft", inspired: "An airborne rescue of civilians in a mining town",
    units: ["legion", "13rpima"], place: "A mining town in the mountains", client: "France", against: "armed groups holding the town", danger: 0.9,
    d: "Armed groups have taken a mining town and its people are caught between them and the hills. The only way in is from the air.",
    phases: [
      { t: "The drop", d: "The town sits in a bowl and the roads into it are covered. The drop zones are small and the wind is not helpful.", c: [
        ["Drop onto the ridge above the town", "assault", { noise: 2, team: 1 }, "The drop scattered on the ridge and regrouped.", "ridge"],
        ["Land by helicopter on the sports field", "assault", { noise: 2, hostage: 1 }, "The helicopters put you on the field under fire.", "field"],
        ["Send a small team in first to mark a drop zone", "recon", { intel: 2, noise: -1 }, "The drop zone was marked and quiet.", "dz"],
      ] },
      { t: "The town", d: "The streets are narrow and the mine buildings are strong. The civilians are in the school and the church.", c: [
        ["Move house to house to the mine", "assault", { noise: 2, team: 1 }, "The houses fell one by one.", "houses"],
        ["Free the civilians in the school first", "rescue", { hostage: -1, intel: 1 }, "The school was emptied before dark.", "school"],
        ["Use the marked drop zone for the follow-on force", "irregular", { intel: 2, noise: -1 }, "The follow-on force came in clean.", "follow-on", "dz"],
        ["Talk to the mine engineers about the tunnels", "negotiate", { intel: 2, noise: 1 }, "The engineers showed you the tunnel map.", "tunnels"],
      ] },
      { t: "The mine", d: "The armed groups have pulled back into the mine buildings, and the civilians are still in the streets between you.", c: [
        ["Take the mine head and the gates", "assault", { noise: 2, team: 2 }, "The mine head was taken at a cost.", "mine-head"],
        ["Use the tunnels to come up behind them", "stealth", { noise: -1, intel: 1 }, "You came up through the tunnels behind them.", "tunnel-move", "tunnels"],
        ["Escort the civilians out to the hills", "rescue", { hostage: -1, team: 1 }, "The civilians walked out with your men.", "escort"],
        ["Hold the school until the evacuation is done", "recon", { intel: 1, team: 1 }, "The school held until the last truck left.", "held", "follow-on"],
      ] },
    ],
    end: {
      clean: "The town is cleared and the civilians come down from the hills the next day. The mine is handed back to its engineers.",
      costly: "The town is cleared, but civilians are killed in the crossfire and the mine head is wrecked. The evacuation still gets out.",
      failed: "The drop is scattered and the town is not cleared. The armed groups stay, and the civilians stay with them.",
    },
    extra: { tunnels: "The mine tunnels were mapped by the engineers and kept by the garrison.", dz: "The marked drop zone was used again for the medical evacuation." },
  },
  {
    id: "desert-fort", title: "Operation Red Wall", inspired: "A desert fort held for weeks by a mixed brigade against an armoured army",
    units: ["legion"], place: "A desert fort", client: "France", against: "an armoured army", danger: 0.95,
    d: "A mixed brigade holds an old desert fort with thick walls and no way out. An armoured army is coming up the road, and the fort has to hold for weeks.",
    phases: [
      { t: "The fort", d: "The fort was built for a different war and the walls are thick enough. The well is low and the road outside is wide open.", c: [
        ["Repair the walls and the well", "irregular", { team: 1, intel: 1 }, "The walls were patched and the well cleaned.", "walls"],
        ["Send riders to find the relief force", "recon", { intel: 2, noise: 1 }, "The riders found a column and a promise.", "riders"],
        ["Lay mines on the approach road", "assault", { noise: 1, team: 1 }, "The road was mined for a mile.", "mines"],
      ] },
      { t: "The armour", d: "The armoured column arrives with the sun behind it and stops just out of range. The guns inside the fort are old but they still work.", c: [
        ["Hold fire and let them come to the wall", "stealth", { noise: -1, intel: 1 }, "The first vehicles came to the wall and stopped.", "close"],
        ["Break the attack with artillery", "assault", { noise: 2, team: 1 }, "The guns broke the first attack on the road.", "guns", "mines"],
        ["Use the well tunnels to move supplies", "recon", { intel: 1, team: 1 }, "The tunnels kept the fort supplied.", "tunnels"],
        ["Trick the column into the mined road", "irregular", { intel: 2, noise: 1 }, "The column took the mined road.", "tricked", "riders"],
      ] },
      { t: "The last week", d: "The armour has settled into a siege and the water is rationed. The relief column is out there somewhere, and nobody knows how far.", c: [
        ["Hold the gate until the relief comes", "assault", { noise: 2, team: 2 }, "The gate held and the relief came.", "gate"],
        ["Counter-attack out of the fort at night", "assault", { noise: 2, team: 1 }, "The night attack scattered the guns.", "night-sortie", "close"],
        ["Use the tunnels to get the wounded out", "rescue", { hostage: -1, intel: 1 }, "The wounded left by the tunnels.", "wounded"],
        ["Send the riders again to hurry the relief", "recon", { intel: 2, noise: -1 }, "The riders came back with the column.", "hurried", "riders"],
      ] },
    ],
    end: {
      clean: "The relief column arrives and the armour pulls back. The fort is still standing and the brigade walks out with its flags.",
      costly: "The fort holds, but the brigade is shattered and the wells are dry. The relief finds a garrison that cannot march out on its own.",
      failed: "The gate falls in the last week and the fort is overrun. A few men get out across the desert and that is all.",
    },
    extra: { riders: "The riders made the trip four times and lost two horses.", mines: "The mined road was never cleared and is still avoided." },
  },
  {
    id: "cave-hostage", title: "Operation Cold Hollow", inspired: "A hostage crisis in a mountain cave with armed separatists",
    units: ["gign"], place: "A mountain cave", client: "France", against: "armed separatists holding hostages", danger: 0.85,
    d: "Armed separatists have taken a group of hostages into a mountain cave. The cave is deep, cold, and they have had time to prepare it.",
    phases: [
      { t: "The cave", d: "The cave mouth is wide and the tunnels behind it go deeper than the maps show. The weather is closing in and the hostages are cold.", c: [
        ["Reconnoitre the cave mouth from above", "recon", { intel: 2, noise: -1 }, "You found two ways in and one way out.", "mouth"],
        ["Talk to the shepherds who know the caves", "negotiate", { intel: 2, noise: 1 }, "The shepherds drew the tunnels from memory.", "shepherds"],
        ["Talk to the group on the radio", "negotiate", { hostage: -1, intel: 1 }, "The radio talk kept them calm for a day.", "radio"],
      ] },
      { t: "Inside", d: "The tunnels are narrow and the air is cold and wet. The hostages are somewhere past the third chamber.", c: [
        ["Move in at night with lights off", "stealth", { noise: -1, intel: 1 }, "You moved in with the lights off.", "dark"],
        ["Use the shepherd's second entrance", "irregular", { intel: 2, noise: 1 }, "The second entrance came out behind them.", "second", "shepherds"],
        ["Cut the power to the cave lights", "irregular", { noise: 1, intel: 1 }, "The cave went dark and quiet.", "power"],
        ["Wait for the negotiator to free a few hostages", "negotiate", { hostage: -1, intel: 1 }, "Two hostages walked out at dusk.", "released", "radio"],
      ] },
      { t: "The deep chamber", d: "The last chamber is where they keep the hostages, and there is only one way in from your side. The night is running out.", c: [
        ["Go in fast from both entrances", "assault", { noise: 2, hostage: 1 }, "Both entrances went at once.", "both", "second"],
        ["Use the dark to reach the hostages quietly", "stealth", { noise: -1, hostage: -1 }, "You reached them in the dark.", "quiet"],
        ["Let the negotiator finish", "negotiate", { hostage: -1, intel: 1 }, "They came out without a shot.", "finished", "released"],
        ["Hold the mouth and wait them out", "recon", { intel: 1, team: 1 }, "The cold did the work for you.", "waited"],
      ] },
    ],
    end: {
      clean: "The hostages come out of the cave on their own feet and the separatists are taken away. The mountain is quiet again.",
      costly: "The hostages are freed, but one of them is shot in the last chamber and a rescuer is hurt. The cave is sealed afterwards.",
      failed: "The assault goes wrong in the tunnels and the separatists start shooting. The cave is taken, but the price is heavy.",
    },
    extra: { shepherds: "The shepherds' map of the tunnels was copied for the rescue services.", released: "The negotiator kept talking for two days without a break." },
  },
  {
    id: "motorbike-gunman", title: "Operation Rolling Shadow", inspired: "The manhunt for a lone gunman who kills from a motorbike",
    units: ["gign"], place: "A city and its outskirts", client: "France", against: "a lone gunman on a motorbike", danger: 0.75,
    d: "A lone gunman shoots from a motorbike and disappears into traffic. The city is afraid, and the man has done it before.",
    phases: [
      { t: "The pattern", d: "The attacks happen at the same hour on the same kind of street. The witnesses all describe a dark bike and a closed helmet.", c: [
        ["Map every attack on a wall map", "recon", { intel: 2, noise: -1 }, "The map showed a route and a time.", "map"],
        ["Talk to the witnesses on the route", "negotiate", { intel: 2, noise: 1 }, "A witness remembered the helmet colour.", "witness"],
        ["Follow the motorbike shops and garages", "recon", { intel: 1, noise: 1 }, "A garage knew the bike and the man.", "garage"],
      ] },
      { t: "The hunt", d: "The city is full of motorbikes and the man is one of them. Every stop and search makes him more careful.", c: [
        ["Watch the route at the same hour", "recon", { intel: 2, noise: -1 }, "You watched the route and saw him pass.", "watch"],
        ["Stop every bike on the route and check papers", "irregular", { noise: 2, team: 1 }, "The checks made him change his route.", "checks"],
        ["Use the garage owner to identify the bike", "negotiate", { intel: 2, noise: 1 }, "The owner gave you a registration.", "bike", "garage"],
        ["Ask the witnesses to look at photographs", "negotiate", { intel: 1, noise: -1 }, "A witness picked a face from the book.", "photo", "witness"],
      ] },
      { t: "The arrest", d: "The registration leads to a name and a street. The man is somewhere in the city, and the next attack is due.", c: [
        ["Take him at his home before dawn", "stealth", { noise: 1, hostage: 1 }, "The door came open at first light.", "home"],
        ["Box the bike in at the next attack", "assault", { noise: 2, hostage: 2 }, "The bike went down in the street.", "boxed", "watch"],
        ["Follow the registration to a garage and wait", "recon", { intel: 2, noise: -1 }, "He came to the garage and you were waiting.", "garage-wait", "bike"],
        ["Offer a reward for sightings of the bike", "irregular", { intel: 1, noise: -1 }, "The call came and the net closed.", "called"],
      ] },
    ],
    end: {
      clean: "He is taken before dawn without a shot and the city sleeps again. The wall map comes down the same week.",
      costly: "He is stopped, but there is a chase through traffic and a passer-by is hurt. The man is in a cell and the city is shaken.",
      failed: "The trap closes on the wrong man and the gunman disappears. The attacks stop, but nobody is ever charged.",
    },
    extra: { map: "The wall map was kept by the unit and used to teach pattern analysis.", photo: "The witness picked the right face and was never named in public." },
  },
  {
    id: "four-man-recon", title: "Operation Thin Line", inspired: "A four-man recon team compromised in mountains and hunted",
    units: ["seal6", "forcerecon", "ksk", "jtf2", "sasr"], place: "A mountain range", client: "USA", clients: { ksk: "Germany", jtf2: "Canada", sasr: "Australia" }, against: "fighters hunting a small team", danger: 0.9,
    d: "A four-man team is put into the mountains to watch a road. They are seen, and then the hunt begins.",
    phases: [
      { t: "Insertion", d: "The ridge is high and the trees are thin, and the road below is the only thing that matters. The team carries enough to watch and not enough to fight.", c: [
        ["Climb in from the valley on foot", "stealth", { noise: -1, team: 1 }, "You climbed in without a trace.", "climb"],
        ["Drop by helicopter onto the ridge", "assault", { noise: 2, team: 1 }, "The helicopter left and the dust hung in the air.", "helo"],
        ["Use the old smugglers' path", "irregular", { intel: 2, noise: 1 }, "The smugglers' path brought you above the road.", "path"],
      ] },
      { t: "Seen", d: "A boy with a herd sees the team and runs. Within an hour there are men on the ridge with rifles.", c: [
        ["Break contact and move fast", "stealth", { noise: 1, team: 2 }, "You broke contact and ran the ridge.", "break"],
        ["Hide in a cave and wait them out", "stealth", { noise: -1, team: 1 }, "You hid and counted their boots.", "cave"],
        ["Call for extraction and hold the ridge", "assault", { noise: 2, team: 2 }, "The team held the ridge until the helicopters came.", "hold", "helo"],
        ["Use the path to get behind them", "irregular", { intel: 2, noise: 1 }, "The path put you behind the hunters.", "behind", "path"],
      ] },
      { t: "The way out", d: "The team is split across the ridge and the hunters are between the pieces. The pick-up point is a night's walk away.", c: [
        ["Move at night to the pick-up point", "stealth", { noise: -1, team: 1 }, "You reached the pick-up before dawn.", "pickup"],
        ["Call fire on the hunters on the ridge", "recon", { noise: 2, intel: 1 }, "The ridge went quiet.", "fire", "behind"],
        ["Split into pairs and meet at the border", "irregular", { noise: 1, team: 2 }, "The pairs met at the border two days later.", "split"],
        ["Take one of them alive for questioning", "assault", { noise: 2, hostage: 1 }, "The prisoner talked on the way out.", "prisoner", "hold"],
      ] },
    ],
    end: {
      clean: "All four men reach the pick-up point and the road is watched for another week. The team is extracted without a scratch.",
      costly: "The team gets out, but one man is wounded and the radio is gone. The road is never watched again from that ridge.",
      failed: "The hunters close in and the team is broken. Two men are taken, and the rest are still missing when the search ends.",
    },
    extra: { path: "The smugglers' path was added to the maps for the next rotation.", cave: "The cave was used again by a later team and is still marked on the chart." },
  },
  {
    id: "mountaintop-firebase", title: "Operation High Ladder", inspired: "A mountaintop firebase where a helicopter is shot down",
    units: ["seal6", "forcerecon", "jtf2"], place: "A mountaintop firebase", client: "USA", clients: { jtf2: "Canada" }, against: "fighters surrounding the base", danger: 0.95,
    d: "A firebase sits on a mountaintop with a helicopter pad and not much else. A helicopter is shot down on the pad, and the base is surrounded.",
    phases: [
      { t: "The crash", d: "The helicopter is burning on the pad and the crew is still inside. The fighters outside are shooting at anything that moves.", c: [
        ["Secure the wreck before the fire spreads", "rescue", { hostage: -1, team: 1 }, "The crew was out before the fire reached them.", "crew"],
        ["Take the high ground above the pad", "assault", { noise: 2, team: 1 }, "The high ground was yours before dark.", "high"],
        ["Call in the quick reaction force", "recon", { intel: 2, noise: 1 }, "The reaction force launched from the valley.", "qrf"],
      ] },
      { t: "The perimeter", d: "The wire is thin on the north side and the fighters know it. The ammunition is shared out by the handful.", c: [
        ["Dig in and hold the wire", "assault", { team: 1 }, "The wire held through the night.", "wire"],
        ["Send a patrol to find a way down", "recon", { intel: 2, noise: 1 }, "The patrol found a track down the north face.", "track"],
        ["Use the crew's radios to call for air", "recon", { intel: 1, noise: 2 }, "The radios brought aircraft over the base.", "air", "crew"],
        ["Mark the drop zone for the reaction force", "recon", { intel: 2, noise: -1 }, "The reaction force came in on the mark.", "lz", "qrf"],
      ] },
      { t: "Holding or leaving", d: "The base is surrounded and the pad is unusable. The choice is to hold the hill or to walk off it.", c: [
        ["Hold the base and wait for the column", "assault", { noise: 2, team: 2 }, "The base held until the column arrived.", "held"],
        ["Move the wounded down the north track", "rescue", { hostage: -1, intel: 1 }, "The wounded went down the north track.", "wounded", "track"],
        ["Use artillery to break the attack", "recon", { noise: 2, intel: 1 }, "The guns broke the attack on the wire.", "broken"],
        ["Bring the reaction force in and counter-attack", "assault", { noise: 2, team: 1 }, "The counter-attack came from the landing zone.", "counter", "lz"],
      ] },
    ],
    end: {
      clean: "The column reaches the base and the fighters pull back. The crew and the wounded leave on the first helicopter that lands.",
      costly: "The base holds, but the pad is wrecked and there are dead on both sides of the wire. The column arrives to a silent hill.",
      failed: "The north wire is overrun and the base is abandoned. The survivors walk down the track and leave the hill to the fighters.",
    },
    extra: { crew: "The crew of the helicopter credited the rescue team with getting them out alive.", lz: "The landing zone was kept marked and used for a month afterwards." },
  },
  {
    id: "deep-patrol-firebase", title: "Operation Long Watch", inspired: "A deep patrol sent ahead of a besieged firebase",
    units: ["forcerecon", "sasr", "jtf2"], place: "A jungle firebase and the ground around it", client: "USA", clients: { sasr: "Australia", jtf2: "Canada" }, against: "a force about to attack the base", danger: 0.85,
    d: "A firebase is being watched by a force that is getting ready to attack. A small patrol is sent out ahead of it to find out when.",
    phases: [
      { t: "The patrol", d: "The ground is wet and loud, and the patrol has to move without being heard. The base is a day behind you.", c: [
        ["Move out along the ridge line", "stealth", { noise: -1, intel: 1 }, "The ridge line gave you a good view.", "ridge"],
        ["Follow the river and listen", "recon", { intel: 2, noise: 1 }, "The river carried the sound of trucks.", "river"],
        ["Take a local scout from the village", "negotiate", { intel: 2, noise: -1 }, "The scout knew the trails.", "scout"],
      ] },
      { t: "The force", d: "The force is camped in the trees and the fires are small. The patrol counts and listens and does not shoot.", c: [
        ["Watch the camp and count the fires", "recon", { intel: 2, noise: -1 }, "The fires told you how many were there.", "fires"],
        ["Move closer and listen to the radio", "stealth", { intel: 2, noise: 1 }, "The radio gave you a time and a direction.", "radio"],
        ["Use the scout to get a prisoner", "irregular", { hostage: 1, intel: 1 }, "The prisoner talked before morning.", "prisoner", "scout"],
        ["Set a warning device on the trail", "irregular", { noise: 1, intel: 1 }, "The device would tell you when they moved.", "device", "ridge"],
      ] },
      { t: "The warning", d: "The patrol has what it came for. The base needs to hear it, and the way back is longer than the way out.", c: [
        ["Take the information back yourself", "stealth", { noise: 1, team: 1 }, "You were back before the attack.", "back"],
        ["Radio the base and stay out", "recon", { intel: 2, noise: 1 }, "The base was ready when they came.", "stayed", "fires"],
        ["Call fire onto a camp in the trees", "assault", { noise: 2, intel: 1 }, "The camp burned and the attack came anyway.", "fire"],
        ["Guide the base's guns onto the trail", "recon", { intel: 2, noise: -1 }, "The guns hit the trail at the right hour.", "guided", "device"],
      ] },
    ],
    end: {
      clean: "The warning reaches the base in time and the attack is broken before it starts. The patrol comes in behind the last of them.",
      costly: "The warning arrives, but late, and the base takes a beating. The patrol is still out there when the shooting stops.",
      failed: "The patrol is found and cut off, and the base never hears the warning. The attack lands on a base that is not ready.",
    },
    extra: { scout: "The scout was paid and taken out of the area before the attack.", device: "The warning device worked twice and was recovered both times." },
  },
  {
    id: "city-recon-assault", title: "Operation Street Glass", inspired: "A reconnaissance of a hostile city before an assault",
    units: ["forcerecon", "seal6", "ksk", "jtf2"], place: "A hostile city", client: "USA", clients: { ksk: "Germany", jtf2: "Canada" }, against: "fighters holding the city", danger: 0.85,
    d: "The city has to be taken, and someone has to go in first to see how it is held. Your team goes in ahead of the assault.",
    phases: [
      { t: "Into the city", d: "The city is crowded and the fighters are in among the people. Nobody in the street will meet your eyes.", c: [
        ["Enter at night in civilian clothes", "stealth", { intel: 1, noise: -1 }, "You walked in with the market crowds.", "civvies"],
        ["Go in with the first patrol and stay ahead", "recon", { intel: 2, noise: 1 }, "The patrol drew eyes while you looked.", "ahead"],
        ["Use the rooftops to cross the districts", "recon", { intel: 2, noise: -1 }, "The rooftops gave you a route and a view.", "roofs"],
      ] },
      { t: "The defence", d: "The main road is covered from three directions and the bridge is the only way across the river. The assault is waiting on your report.", c: [
        ["Map the strongpoints on the main road", "recon", { intel: 2, noise: 1 }, "The main road was covered from three buildings.", "map"],
        ["Photograph the bridge and the checkpoints", "recon", { intel: 2, noise: -1 }, "The photos showed the checkpoints and the gaps.", "photos", "roofs"],
        ["Take a prisoner from a checkpoint", "assault", { hostage: 1, noise: 2 }, "The checkpoint gave you a prisoner and a fight.", "prisoner"],
        ["Use the civvies to move through the checkpoints", "irregular", { intel: 1, noise: -1 }, "The checkpoints waved you through.", "passed", "civvies"],
      ] },
      { t: "Before the assault", d: "The report is ready and the assault is hours away. Somebody has to stay and mark the way in.", c: [
        ["Bring the maps back to the commanders", "recon", { intel: 2, noise: -1 }, "The commanders had the city on paper.", "delivered"],
        ["Stay and mark the strongpoints for the attack", "recon", { intel: 2, noise: 1 }, "The strongpoints were marked from the roofs.", "marked", "photos"],
        ["Take out the bridge guards before the assault", "assault", { noise: 2, team: 1 }, "The bridge was open when the assault came.", "bridge"],
        ["Guide the first units through the checkpoints", "irregular", { intel: 1, noise: -1 }, "The first units came through without a shot.", "guided", "passed"],
      ] },
    ],
    end: {
      clean: "The assault goes in with a map of every strongpoint and the city falls in a day. Most of the fighters surrender when the bridge is cut.",
      costly: "The city is taken, but the fighting on the main road is house to house and the team loses men marking the way. The report was worth it.",
      failed: "The team is found before the report is finished and the assault goes in blind. The city is taken at a cost nobody planned for.",
    },
    extra: { photos: "The bridge photographs were used by the engineers to plan the crossing.", passed: "The checkpoint route stayed open and was used for three days." },
  },
  {
    id: "missile-boats", title: "Operation Borrowed Fleet", inspired: "The theft of a flotilla of missile boats from a foreign port at night",
    units: ["shayetet", "navalspetsnaz"], place: "A foreign port at night", client: "Israel", clients: { navalspetsnaz: "Russia" }, against: "a flotilla of missile boats and their crews", danger: 0.85,
    d: "A flotilla of missile boats sits in a foreign port, waiting to be handed over. Your teams are going to take them out of the harbour in one night.",
    phases: [
      { t: "The port", d: "The harbour is shallow and the boats are tied close together. The guard boats run a slow circle and the dock is lit all night.", c: [
        ["Watch the harbour from a fishing boat", "maritime", { intel: 2, noise: -1 }, "The fishing boat saw the watch changes.", "watch"],
        ["Talk to a dockworker about the berths", "negotiate", { intel: 2, noise: 1 }, "The dockworker knew which boat had fuel.", "dock"],
        ["Walk the quay as tourists", "recon", { intel: 1, noise: -1 }, "The quay walk gave you the guard posts.", "quay"],
      ] },
      { t: "The boats", d: "The boats are fuelled and the keys are aboard. The crews sleep on the quay and the guard boats pass every half hour.", c: [
        ["Board the boats from the water", "stealth", { noise: -1, team: 1 }, "You came up the sides without a sound.", "water"],
        ["Use the dockworker's gate to reach the berths", "irregular", { intel: 2, noise: 1 }, "The gate was open and the berths were close.", "gate", "dock"],
        ["Take the harbour patrol boat first", "assault", { noise: 2, hostage: 1 }, "The patrol boat was yours in minutes.", "patrol"],
        ["Wait for the watch change on the quay", "recon", { intel: 2, noise: -1 }, "The watch changed and the quay was empty.", "change", "quay"],
      ] },
      { t: "The escape", d: "The engines are running and the harbour mouth is narrow. The guard boats are somewhere in the dark.", c: [
        ["Take the boats out under their own colours", "maritime", { noise: 1, intel: 1 }, "The boats left the harbour in a line.", "colours"],
        ["Use the patrol boat to clear the harbour mouth", "maritime", { noise: 2, team: 1 }, "The patrol boat cleared the way out.", "cleared", "patrol"],
        ["Move at the watch change and run for open sea", "stealth", { noise: -1, team: 1 }, "The watch change covered the whole escape.", "open-sea", "change"],
        ["Get the boat crews off the quay", "rescue", { hostage: -1, intel: 1 }, "The crews left through the gate.", "crews"],
      ] },
    ],
    end: {
      clean: "The flotilla leaves the harbour in a line and is at sea before anyone raises the alarm. The boats are handed over the next day.",
      costly: "Most of the flotilla gets out, but one boat runs aground and the crews are caught on the quay. The rest reach open water.",
      failed: "The guard boats wake up early and the harbour mouth is closed. The flotilla never leaves, and the teams leave by land.",
    },
    extra: { dock: "The dockworker was paid and moved inland with his family.", change: "The watch change timings were used for a second raid on the same port." },
  },
  {
    id: "hijacked-airliner", title: "Operation Far Runway", inspired: "A hijacked airliner rescue on a far runway",
    units: ["ksk", "gign", "jtf2"], place: "A runway far from home", client: "Germany", clients: { gign: "France", jtf2: "Canada" }, against: "hijackers holding an airliner", danger: 0.9,
    d: "A hijacked airliner is standing on a runway far from home. The hijackers are tired, the fuel is low, and the governments have run out of time.",
    phases: [
      { t: "The runway", d: "The aircraft sits alone under the lights and the hijackers have not moved it. The airport is surrounded and the passengers are still aboard.", c: [
        ["Study the aircraft layout from the airline", "recon", { intel: 2, noise: -1 }, "The airline gave you the doors and the seats.", "layout"],
        ["Talk to the crew by radio", "negotiate", { hostage: -1, intel: 1 }, "The crew described the hijackers' positions.", "crew"],
        ["Rehearse on a similar aircraft nearby", "assault", { intel: 1, team: 1 }, "The teams rehearsed the doors until it was boring.", "rehearsed"],
      ] },
      { t: "The aircraft", d: "The hijackers have closed the blinds and the cabin is hot. The teams move up the runway in the dark.", c: [
        ["Move to the doors under the wings", "stealth", { noise: -1, team: 1 }, "You reached the doors from under the wings.", "doors"],
        ["Use the crew's description to pick the doors", "recon", { intel: 2, noise: -1 }, "The crew's description picked the right doors.", "right-doors", "crew"],
        ["Cut the lights on the runway", "irregular", { noise: 1, intel: 1 }, "The runway went dark.", "dark"],
        ["Take the cockpit first through the cargo hold", "assault", { noise: 2, hostage: 1 }, "The cockpit was taken from below.", "cockpit", "layout"],
      ] },
      { t: "The cabin", d: "The doors are set and the teams are waiting for the word. The hijackers have started shouting at the passengers.", c: [
        ["Go in through every door at once", "assault", { noise: 2, hostage: 1, team: 1 }, "Every door opened in the same second.", "all-doors", "doors"],
        ["Come in dark and use torches", "stealth", { noise: -1, hostage: -1 }, "The torches found the hijackers first.", "torches"],
        ["Use the right doors from the crew's plan", "rescue", { hostage: -1, intel: 1 }, "The right doors put you behind them.", "planned", "right-doors"],
        ["Talk them into releasing the passengers first", "negotiate", { hostage: -1, intel: 1 }, "The passengers walked down the steps.", "released"],
      ] },
    ],
    end: {
      clean: "The aircraft is taken in minutes and the passengers walk down the steps into the lights. The hijackers are led away and the runway reopens.",
      costly: "The aircraft is taken, but there is shooting in the cabin and passengers are killed. The governments call it a rescue and say little else.",
      failed: "The assault goes in late and the hijackers start shooting in the cabin. The aircraft is taken, but the news is very bad.",
    },
    extra: { "right-doors": "The crew's description of the doors was the reason the teams went in the right way.", cockpit: "The cargo hold route was kept as the preferred approach for wide-body aircraft." },
  },
  {
    id: "sniper-campaign", title: "Operation Still Air", inspired: "A long-range sniper campaign supporting an infantry battle",
    units: ["jtf2", "sasr"], place: "A valley and a ridge above it", client: "Canada", clients: { sasr: "Australia" }, against: "an infantry force in the valley", danger: 0.85,
    d: "An infantry battle is being fought in a valley, and the ridge above it is empty. Your sniper teams are sent up there to make the valley expensive.",
    phases: [
      { t: "The ridge", d: "The ridge is bare on top and the climb is long. The infantry below is waiting for the teams to be in place.", c: [
        ["Climb at night with light kit", "stealth", { noise: -1, team: 1 }, "You climbed with water and one rifle each.", "climb"],
        ["Go up with the first patrol and stay behind", "recon", { intel: 2, noise: 1 }, "The patrol drew attention while you set up.", "behind"],
        ["Use a local guide to find a hidden track", "negotiate", { intel: 2, noise: -1 }, "The guide found a track up the north face.", "track"],
      ] },
      { t: "The positions", d: "The ridge has three good hides and no cover between them. The valley below is full of movement.", c: [
        ["Build one hide and stay in it", "stealth", { noise: -1, intel: 1 }, "The hide was invisible from the valley.", "hide"],
        ["Split into pairs along the ridge", "recon", { intel: 2, noise: 1 }, "The pairs covered the whole valley.", "pairs"],
        ["Use the track to move between hides", "irregular", { intel: 1, noise: -1 }, "The track let you move without being seen.", "moving", "track"],
        ["Call in artillery on the valley first", "recon", { noise: 2, intel: 1 }, "The guns softened the valley.", "guns", "behind"],
      ] },
      { t: "The battle", d: "The infantry attack goes in at first light and the valley answers with everything it has. The ridge is the only advantage you have.", c: [
        ["Take the officers and the radios", "stealth", { noise: 1, intel: 2 }, "The officers fell and the radios stopped.", "officers", "hide"],
        ["Cover the infantry attack from the ridge", "recon", { intel: 2, noise: 1 }, "The attack went in under your rifles.", "cover"],
        ["Move hides and keep shooting", "irregular", { noise: 2, team: 1 }, "You moved and kept them guessing.", "shoot-move", "moving"],
        ["Hold fire and watch for the counter-attack", "recon", { intel: 2, noise: -1 }, "You saw the counter-attack forming.", "watched"],
      ] },
    ],
    end: {
      clean: "The infantry takes the valley and the sniper teams come down off the ridge at dusk. The ridge is empty again by nightfall.",
      costly: "The valley is taken, but the teams are found on the ridge and one pair does not come down. The infantry still gets its victory.",
      failed: "The teams are spotted on the ridge and the valley is warned. The infantry attack goes in without its cover and pays for it.",
    },
    extra: { hide: "The hide was left in place and used by the next rotation.", track: "The north track was marked on the maps and kept for supply runs." },
  },
];
