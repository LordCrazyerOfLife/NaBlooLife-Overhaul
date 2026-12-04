/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [data] War Front (war-front-data.js). Todo en inglés. Lo valida unsorted/dev/war_front_test.js.
 *
 * BATTLES: plantillas de batalla de 3 pasos. El motor agrega solo un paso de rol (mando u órdenes) al inicio.
 *   { id, t: "title", terrain: "urban|desert|jungle|mountain|forest|sea|arctic|any",
 *     kind: "assault|defense|patrol|ambush|siege|convoy|recon|evac|amphibious|air",
 *     phases: ["any"] o lista de "offensive|stalemate|counter|retreat",   // en qué fase del frente puede salir
 *     d: "Intro 2 frases. Puede usar {place} {op} {foe}.",
 *     steps: [ { t: "Step name", d: "2 frases.", c: [ [ "Option label", "tag", { exposure, cohesion, intel, cas }, "Line shown next step" ], ... 3 o 4 ] } x3 ],
 *     end: { win: "...", mixed: "...", loss: "..." } }                      // 1-2 frases cada una
 *   tags: assault defend recon stealth support evac negotiate flank.
 *   fx (enteros -2..2): exposure (más = peor: te ven/te pegan), cohesion (más = mejor: moral del escuadrón),
 *                       intel (más = mejor), cas (más = peor: riesgo de bajas).
 *   Cada paso: >=3 opciones. Sin fechas ni años en ningún texto (se juega en cualquier época).
 *
 * DILEMMAS: dilemas morales que salen entre batallas.
 *   { id, t, kind: "civilians|prisoners|order|loot|cover-up|mercy|comrade|propaganda|medical", d: "2-3 frases. Puede usar {place} {foe}.",
 *     c: [ [ "Option label", { guilt, honor, cohesion, happy, inq }, "Result line", "medal?" ] x3 ] }
 *   fx: guilt (+ = más culpa), honor (+ = más honor), cohesion (-2..2: moral escuadrón), happy (-10..10: Happiness),
 *       inq (0..1: probabilidad de que abran una investigación por esto). 4to elemento "medal" = puede darte una condecoración.
 *   Tono serio, sin gore ni glorificación. Cada dilema >=3 opciones y al menos una "limpia" (guilt<=0).
 *
 * LEAVE: eventos de permiso entre tours. { id, t, d, c: [ [ "Option label", { happy, health, strain, money, trauma }, "Result line" ] x3 ] }
 *   strain (+ = tensión con tu pareja/familia), trauma (+ = peor), money en dólares (puede ser negativo).
 */
window.FL_WARFRONT_DATA = {
  BATTLES: [
    {
      id: "urban-street-clearing", t: "Street by street", terrain: "urban", kind: "assault", phases: ["any"],
      d: "Your unit has to clear a district of {place} before dark. Every window is a possible firing position and civilians are still in the cellars.",
      steps: [
        { t: "Approach", d: "The lead vehicle is stopped by rubble at the end of the main street.", c: [
          ["Go on foot through the side alleys", "flank", { exposure: 0, intel: 1, cas: 1 }, "The alleys were quiet, and narrow enough to keep the squad close."],
          ["Wait for the armour and move behind it", "support", { exposure: -1, cohesion: 1 }, "The armour took the first hits and you moved behind it."],
          ["Rush the street before they can organise", "assault", { exposure: 2, cas: 1 }, "You ran the street at full speed with the whole squad."],
        ] },
        { t: "Contact", d: "Fire opens from two floors up and a corner shop. The squad is pinned in a doorway.", c: [
          ["Suppress the windows and move one fire team up", "assault", { exposure: 1, cas: 0 }, "Your suppression bought the fire team the ten metres it needed."],
          ["Pull back to the last corner and call for support", "defend", { exposure: -1, cohesion: -1 }, "You gave ground and called for fire support."],
          ["Throw smoke and cross the junction", "stealth", { exposure: 0, intel: -1, cas: 1 }, "The smoke hid you and everybody else too."],
          ["Look for a way through the building next door", "recon", { intel: 2, exposure: 1 }, "Next door had a stairwell that led into their flank."],
        ] },
        { t: "The last building", d: "The enemy is holed up in a school. Civilians are rumoured to be inside.", c: [
          ["Clear it room by room", "assault", { exposure: 1, cas: 2 }, "You cleared it floor by floor and it was slow and costly."],
          ["Call them out with a loudspeaker and wait", "negotiate", { exposure: -1, intel: 1 }, "They called back, and some came out with their hands up."],
          ["Hold the perimeter and let them run out of food", "defend", { cohesion: -1, exposure: -1 }, "You waited. It took two days."],
        ] },
      ],
      end: { win: "By dusk the district is held, the civilians are out of the cellars and your squad is catching its breath.", mixed: "The district is taken, but it took longer than planned and you left more than rubble behind.", loss: "The attack stalls. You fall back to the start line under fire." },
    },
    {
      id: "desert-convoy-ambush", t: "The long road", terrain: "desert", kind: "convoy", phases: ["any"],
      d: "A supply convoy has to cross a long stretch of road near {place}. Every kilometre is a possible ambush for {foe}.",
      steps: [
        { t: "Departure", d: "The convoy commander gives you the lead vehicle and a radio that works about half the time.", c: [
          ["Send a scout vehicle two kilometres ahead", "recon", { intel: 2, exposure: 1 }, "Your scout vehicle told you where not to go."],
          ["Keep the convoy tight and close", "defend", { cohesion: 1, exposure: 0 }, "You kept the convoy tight and it moved as one."],
          ["Leave early, before the heat and the watchers", "stealth", { exposure: -1, intel: -1 }, "You left in the dark and nobody saw you go."],
        ] },
        { t: "The ambush", d: "A roadside charge stops the lead truck and fire comes from a ridge on the right.", c: [
          ["Drive through the kill zone and keep moving", "assault", { exposure: 2, cas: 1 }, "You drove through the fire and out the other side."],
          ["Dismount and hit the ridge", "flank", { exposure: 1, cas: 1, cohesion: 1 }, "You hit the ridge from below and drove them off it."],
          ["Hold your position and call air support", "support", { exposure: 0, cas: 0 }, "Air support came in twenty minutes and it felt like two hours."],
          ["Pull the convoy back along the road", "defend", { exposure: -1, cohesion: -1 }, "You turned the convoy around and gave the road back."],
        ] },
        { t: "Recovery", d: "The road is clear, but two trucks are burning and a driver is trapped.", c: [
          ["Pull the driver out under fire", "evac", { exposure: 2, cohesion: 2, cas: 1 }, "You got the driver out. The squad will not forget it."],
          ["Secure the perimeter first", "defend", { exposure: -1, cohesion: -1 }, "You secured the road first and the driver had to wait."],
          ["Leave the trucks and press on to the depot", "assault", { cohesion: -2, exposure: -1 }, "You left them and the squad did not like it."],
        ] },
      ],
      end: { win: "The convoy arrives with most of its cargo. The depot commander shakes your hand.", mixed: "The convoy gets through, thin and late, with wreckage left on the road.", loss: "The convoy is turned back with most of its trucks lost." },
    },
    {
      id: "jungle-night-ambush", t: "Night in the green", terrain: "jungle", kind: "ambush", phases: ["any"],
      d: "A patrol near {place} walks a trail through thick jungle. {foe} knows the ground better than you do.",
      steps: [
        { t: "On the trail", d: "The point man stops and raises a closed fist. He has seen something and does not know what.", c: [
          ["Wait and watch for ten minutes", "recon", { intel: 1, exposure: 0 }, "Ten minutes of stillness told you there was a wire on the trail."],
          ["Leave the trail and cut your own path", "flank", { intel: 0, exposure: -1, cas: 1 }, "You cut your own path and it was slow and loud."],
          ["Push on carefully", "assault", { exposure: 1, intel: -1 }, "You pushed on and nothing happened. Yet."],
        ] },
        { t: "Contact", d: "The first shot comes from the left and the second from behind. It is an L-shaped ambush.", c: [
          ["Charge into the long side of the L", "assault", { exposure: 2, cas: 1 }, "You charged the long arm and broke it."],
          ["Drop and return fire from where you are", "defend", { exposure: 1, cohesion: 0 }, "You dropped and shot back and held your ground."],
          ["Break contact and fall back to a rally point", "stealth", { exposure: -1, cohesion: -1 }, "You broke contact and left the trail to them."],
          ["Throw smoke and flank the shorter arm", "flank", { exposure: 1, intel: 1, cas: 1 }, "You came round the short arm and took them from behind."],
        ] },
        { t: "Morning after", d: "The firing has stopped. A man is wounded and the jungle is waking up around you.", c: [
          ["Carry him to the landing zone", "evac", { exposure: 1, cohesion: 2 }, "You carried him all the way to the landing zone."],
          ["Treat him where he is and move at dusk", "support", { exposure: 1, cohesion: 1 }, "You stayed until dusk and the squad stayed with you."],
          ["Press on with the patrol and leave him with a medic", "assault", { cohesion: -1 }, "You left him with the medic and kept going."],
        ] },
      ],
      end: { win: "The ambush fails. The patrol returns with its wounded and a map of their positions.", mixed: "You come out of the jungle with what you went in with, plus a few bad nights.", loss: "The patrol is badly mauled and walks out in pieces." },
    },
    {
      id: "mountain-outpost-defence", t: "Holding the ridge", terrain: "mountain", kind: "defense", phases: ["any"],
      d: "A small outpost on a ridge near {place} is the only thing between {foe} and the valley below. They are coming at dawn.",
      steps: [
        { t: "Preparation", d: "You have one night, a pile of sandbags and fewer rounds than anyone would like.", c: [
          ["Build a second line of positions behind the first", "defend", { exposure: -1, cohesion: 1 }, "A second line of positions made the ridge hard to take."],
          ["Send a patrol down the slope to spot their approach", "recon", { intel: 2, exposure: 1 }, "The patrol saw them coming and told you from which side."],
          ["Pre-register mortar fire on the approaches", "support", { cas: -1, intel: 1 }, "Every approach was already covered by fire."],
        ] },
        { t: "The first wave", d: "They come up the slope in the grey light, and the machine gun on the left jams.", c: [
          ["Fix the gun yourself under fire", "assault", { exposure: 2, cohesion: 1 }, "You cleared the jam and the gun spoke again."],
          ["Shift your fire team to cover the gap", "defend", { exposure: 1, cohesion: 0 }, "You covered the gap with riflemen."],
          ["Call the mortars onto your own approaches", "support", { exposure: 0, cas: 1 }, "The mortars stopped the first wave cold."],
        ] },
        { t: "The breach", d: "A section of the wall is overrun. They are inside the position and the squad is split.", c: [
          ["Counter-attack to retake the wall", "assault", { exposure: 2, cas: 2, cohesion: 1 }, "You retook the wall in hand-to-hand fighting."],
          ["Fall back to the inner position", "defend", { exposure: 0, cohesion: -1 }, "You fell back and held the inner ring."],
          ["Call fire onto your own position", "support", { exposure: 2, cas: 2 }, "You called fire on yourselves. It stopped them and nearly stopped you."],
          ["Withdraw down the reverse slope", "evac", { exposure: -1, cohesion: -2 }, "You pulled out and left the ridge to them."],
        ] },
      ],
      end: { win: "The ridge holds. When the relief column arrives, the position is still yours.", mixed: "The ridge holds at the end of the day, but at a price that shows on every face.", loss: "The outpost falls. You and a few others get away down the far slope." },
    },
    {
      id: "urban-street-push", t: "The old quarter", terrain: "urban", kind: "assault", phases: ["offensive"],
      d: "The order is to push {foe} out of the old quarter of {place} before the next supply window. The streets are narrow and the rooftops belong to whoever is bravest.",
      steps: [
        { t: "The first block", d: "Your squad waits behind a corner while a machine gun sweeps the street ahead.", c: [
          ["Move up the far side under cover", "flank", { exposure: 1, intel: 1 }, "You worked along the far wall and got level with the gun."],
          ["Pin it with fire and rush the door", "assault", { exposure: 2, cas: 1 }, "The rush worked and the door came off its hinges."],
          ["Call for smoke before you move", "support", { exposure: -1, cohesion: 1 }, "The smoke came and the street went quiet for a minute."],
        ] },
        { t: "Up the stairs", d: "The building is a maze of stairs and locked doors, and someone is moving on the floor above.", c: [
          ["Clear the floors from the top down", "assault", { exposure: 1, cas: 1, cohesion: 1 }, "You came down through the building and cleared it room by room."],
          ["Hold the stairwell and let them come", "defend", { exposure: -1, intel: 1 }, "You held the stairwell and counted their footsteps."],
          ["Cut through the roof to the next house", "flank", { exposure: 0, intel: 1 }, "The roof route put you behind the next strongpoint."],
        ] },
        { t: "The square", d: "The last strongpoint looks onto the square, and a crowd is still crossing it.", c: [
          ["Wait for the crowd to clear, then attack", "defend", { exposure: -1, cohesion: -1 }, "You waited and the moment came late but clean."],
          ["Push through the side streets to cut it off", "flank", { exposure: 1, intel: 1 }, "You came in from the side and they never saw the door open."],
          ["Bring the armour up and level the position", "support", { exposure: 1, cas: 2 }, "The armour ended it quickly and left the square in dust."],
        ] },
      ],
      end: { win: "By nightfall the old quarter is yours and the supply road is open again.", mixed: "You take the quarter, but the square is a ruin and the squad is exhausted.", loss: "The push stalls at the square and you pull back to the first block." },
    },
    {
      id: "urban-siege-block", t: "The block that would not fall", terrain: "urban", kind: "siege", phases: ["stalemate"],
      d: "A single block of {place} has held out for days, and {foe} shows no sign of giving it up. Your job is to close the ring and wait them out.",
      steps: [
        { t: "Closing the ring", d: "There is one gap left on the east side, and it is covered by a gun you cannot see.", c: [
          ["Seal the gap with a barricade at night", "stealth", { exposure: -1, cohesion: 1 }, "The barricade went up in the dark and nobody fired."],
          ["Storm the position and close it by force", "assault", { exposure: 2, cas: 2 }, "You took the position and paid for the gap."],
          ["Leave the gap and watch it", "recon", { intel: 2, exposure: 0 }, "You watched the gap and learned their routine."],
        ] },
        { t: "The long wait", d: "Days pass. The block is quiet, and your squad is bored, tired and starting to argue.", c: [
          ["Rotate the men so everyone sleeps", "support", { cohesion: 2, exposure: -1 }, "Everyone got rest and the arguing stopped."],
          ["Keep everyone at the line and push harder", "assault", { cohesion: -2, cas: 1 }, "You kept them at the line and the line wore them down."],
          ["Send in a messenger to talk terms", "negotiate", { exposure: 1, intel: 1 }, "The messenger came back with a name and a delay."],
        ] },
        { t: "The end", d: "A white flag appears at a window, and a young officer asks to speak to whoever is in charge.", c: [
          ["Accept the surrender and treat them well", "negotiate", { cohesion: 1, cas: -1 }, "They came out in order and nobody was hurt."],
          ["Demand they leave their weapons and walk out", "defend", { exposure: -1, intel: 1 }, "They left their weapons in a pile and walked out."],
          ["Keep firing until the block is empty", "assault", { exposure: 1, cas: 2, cohesion: -1 }, "The block went quiet and stayed quiet."],
        ] },
      ],
      end: { win: "The block surrenders and the ring holds without another push.", mixed: "The block falls, but the wait has cost you men and time.", loss: "The siege drags on and the block is still theirs when you are relieved." },
    },
    {
      id: "urban-patrol-curfew", t: "After curfew", terrain: "urban", kind: "patrol", phases: ["any"],
      d: "Your patrol walks the streets of {place} after curfew, and every shadow could be a sniper or a family trying to get home.",
      steps: [
        { t: "The first corner", d: "A figure runs across the street and disappears into an alley.", c: [
          ["Chase him down the alley", "assault", { exposure: 2, cas: 1 }, "You caught him at the end of the alley, shaking and unarmed."],
          ["Hold the corner and call it in", "defend", { exposure: -1, intel: 1 }, "You called it in and another patrol picked him up."],
          ["Walk on and note the alley", "recon", { intel: 1, exposure: 0 }, "You marked the alley on the map and kept walking."],
        ] },
        { t: "The checkpoint", d: "A car stops short of your checkpoint and the driver will not turn off the engine.", c: [
          ["Approach slowly with your weapon low", "negotiate", { exposure: 1, cohesion: 1 }, "You talked him out of the car and found only groceries."],
          ["Order him out at gunpoint", "defend", { exposure: -1, cohesion: -1 }, "He got out and the street went silent around you."],
          ["Wave him through and keep the line moving", "support", { intel: -1, exposure: 0 }, "He drove on and you never learned what was in the boot."],
        ] },
        { t: "The last street", d: "A shop window is broken and someone is moving inside with a light.", c: [
          ["Enter and clear it quietly", "stealth", { exposure: 0, intel: 1 }, "You found a boy taking food and let him go."],
          ["Call it in and wait for support", "support", { exposure: -1, cohesion: 1 }, "Support arrived and took over the shop."],
          ["Fire a warning shot into the shop", "assault", { exposure: 1, cas: 1, cohesion: -1 }, "The light went out and the street emptied."],
        ] },
      ],
      end: { win: "The patrol ends without a shot and you learn the streets a little better.", mixed: "The patrol gets through, but the squad is jumpy and the night was long.", loss: "The patrol is ambushed on the way back and you come in short." },
    },
    {
      id: "urban-evac-building", t: "The burning block", terrain: "urban", kind: "evac", phases: ["any"],
      d: "An apartment block in {place} is on fire and still under fire. There are people inside and {foe} has the street covered.",
      steps: [
        { t: "The doorway", d: "The front door is blocked by rubble and the stairwell is full of smoke.", c: [
          ["Go in through the basement window", "stealth", { exposure: 1, cas: 1 }, "You went in low and the smoke stayed above your heads."],
          ["Clear the rubble from the door", "support", { exposure: 1, cohesion: 1 }, "You cleared the door and the smoke poured out."],
          ["Wait for the fire to ease", "defend", { exposure: -1, cohesion: -1 }, "You waited, and the fire did not ease."],
        ] },
        { t: "Upstairs", d: "A family is trapped on the top floor and the stairwell is gone.", c: [
          ["Climb the outside wall with a rope", "assault", { exposure: 2, cas: 1, cohesion: 1 }, "You climbed and brought them down one at a time."],
          ["Lower them from a window on the quiet side", "flank", { exposure: 0, intel: 1 }, "The quiet side worked and nobody fired."],
          ["Call for ladders and keep them calm", "support", { exposure: -1, cohesion: 1 }, "The ladders came and the family waited without panic."],
        ] },
        { t: "The last run", d: "One child is still inside and the roof is starting to come down.", c: [
          ["Go back in for the child", "assault", { exposure: 2, cas: 2, cohesion: 2 }, "You came out with the child and the roof came down behind you."],
          ["Send the youngest soldier instead", "defend", { exposure: 1, cohesion: -1 }, "He went and came back, and you did not look at him."],
          ["Let the fire crew take the risk", "negotiate", { exposure: -1, cohesion: 0 }, "The fire crew went in and brought the child out."],
        ] },
      ],
      end: { win: "Everyone is out and the block burns behind you.", mixed: "Most of them are out, and the ones who are not will stay with you.", loss: "The building comes down with people still inside, and you carry that out with you." },
    },
    {
      id: "desert-dune-patrol", t: "The dry crossing", terrain: "desert", kind: "patrol", phases: ["any"],
      d: "A long patrol crosses the dunes near {place}, looking for tracks and signs of {foe} in a country with no cover at all.",
      steps: [
        { t: "The heat", d: "The sun is high, the water is low, and one man has stopped sweating.", c: [
          ["Halt and share water with him", "support", { cohesion: 2, exposure: -1 }, "You stopped and shared water and he came back to himself."],
          ["Push on to the wells before dark", "assault", { exposure: 1, cas: 1 }, "You pushed on and reached the wells with nothing to spare."],
          ["Send two men ahead for water", "recon", { intel: 1, exposure: 1 }, "Two men went ahead and came back with full canteens."],
        ] },
        { t: "The tracks", d: "You find vehicle tracks that are fresh and heading toward a dry riverbed.", c: [
          ["Follow the tracks from a distance", "recon", { intel: 2, exposure: 0 }, "You followed them to a camp and counted the tents."],
          ["Cut across the dunes to head them off", "flank", { exposure: 1, cas: 1 }, "You cut across and reached the riverbed first."],
          ["Report the tracks and turn back", "support", { exposure: -1, intel: 1 }, "You sent the report and turned the patrol home."],
        ] },
        { t: "The riverbed", d: "The camp is real but nearly empty, and a single guard is walking the perimeter.", c: [
          ["Take the guard quietly", "stealth", { exposure: 0, intel: 1 }, "You took him without a sound and he talked."],
          ["Hit the camp before they can scatter", "assault", { exposure: 2, cas: 1 }, "You hit the camp and it scattered into the dunes."],
          ["Watch and mark it on the map", "recon", { intel: 2, exposure: -1 }, "You marked it and left the camp for someone else."],
        ] },
      ],
      end: { win: "The patrol finds the camp and brings back the map everyone needed.", mixed: "You find the camp, but the water runs out before you can do more.", loss: "The patrol comes back empty and one man short, and the dunes keep the rest." },
    },
    {
      id: "desert-well-recon", t: "Where the water is", terrain: "desert", kind: "recon", phases: ["any"],
      d: "Command wants to know where {foe} gets its water near {place}. Your squad has to find the wells and get back without being seen.",
      steps: [
        { t: "The approach", d: "The only road in is watched, so you take the open desert and hope the night is long.", c: [
          ["Cross the open ground at night", "stealth", { exposure: -1, intel: 1 }, "The night covered you and the sand hid your tracks."],
          ["Use the old caravan route", "flank", { exposure: 1, intel: 1 }, "The old route was faster and someone had used it recently."],
          ["Send one man ahead to scout", "recon", { intel: 2, exposure: 1 }, "He came back and drew the wells in the sand."],
        ] },
        { t: "The wells", d: "Two wells, a pump and a small guard, all in a hollow you can see from the ridge.", c: [
          ["Count the guard and mark the pumps", "recon", { intel: 2, exposure: 0 }, "You counted them twice and marked every pump."],
          ["Get closer for a better look", "stealth", { exposure: 1, intel: 2, cas: 1 }, "You got close enough to read the fuel drums."],
          ["Leave now with what you have", "defend", { exposure: -1, intel: 0 }, "You left quietly with a rough sketch."],
        ] },
        { t: "The way back", d: "A patrol is moving along your only route back and the first light is coming.", c: [
          ["Wait for them to pass", "stealth", { exposure: -1, cohesion: -1 }, "You waited in the rocks until they were gone."],
          ["Take the long way around the dunes", "flank", { exposure: 0, cas: 1 }, "The long way cost you a day and a lot of water."],
          ["Walk straight through and bluff", "negotiate", { exposure: 2, intel: 1 }, "They waved you through and never asked your name."],
        ] },
      ],
      end: { win: "You come back with the wells mapped and the water route clear.", mixed: "You come back with half a map and a patrol on your trail.", loss: "The patrol is spotted near the wells and chased out of the desert." },
    },
    {
      id: "jungle-river-evac", t: "Down the river", terrain: "jungle", kind: "evac", phases: ["any"],
      d: "A team is cut off on the far bank near {place}, and the only way out is down the river through {foe} country.",
      steps: [
        { t: "The boat", d: "There is one boat at the landing and it is older than anyone in the squad.", c: [
          ["Bail it out and patch the hull", "support", { cohesion: 1, intel: 0 }, "The boat floated and the squad trusted it just enough."],
          ["Commandeer a second boat from the village", "negotiate", { exposure: 1, cohesion: -1 }, "The villagers gave you a boat and asked for nothing."],
          ["Swim the wounded across on a raft", "assault", { exposure: 2, cas: 1 }, "The raft made it across with the wounded shaking."],
        ] },
        { t: "The bend", d: "The river bends into open water and a position on the bank watches the whole bend.", c: [
          ["Drift past with the engine off", "stealth", { exposure: -1, intel: 1 }, "The current carried you past and they never looked."],
          ["Put men on the bank to cover the boat", "defend", { exposure: 1, cohesion: 1 }, "Your men on the bank kept their heads down."],
          ["Run the bend at full speed", "assault", { exposure: 2, cas: 1 }, "You ran the bend and the bullets hit the water behind you."],
        ] },
        { t: "The pickup", d: "The landing zone is quiet, too quiet, and the boat is taking on water.", c: [
          ["Send a man ahead to check the bank", "recon", { intel: 2, exposure: 1 }, "He found a wire on the path and cut it."],
          ["Beach the boat and move on foot", "evac", { exposure: 0, cohesion: -1 }, "You left the boat and walked out through the trees."],
          ["Wait for the signal from the bank", "defend", { exposure: -1, cohesion: 1 }, "The signal came and the wounded went first."],
        ] },
      ],
      end: { win: "The team is out and the river is behind you.", mixed: "The team gets out, but the boat and half the kit stay on the bank.", loss: "The pickup fails and the team scatters into the jungle." },
    },
    {
      id: "jungle-bunker-assault", t: "The bunker on the trail", terrain: "jungle", kind: "assault", phases: ["any"],
      d: "A bunker near {place} has stopped every patrol that tried the trail. {foe} has had weeks to dig it in.",
      steps: [
        { t: "The wire", d: "The bunker is ringed with wire and the ground in front is cleared for fire.", c: [
          ["Cut the wire at night", "stealth", { exposure: 1, intel: 1 }, "You cut a gap and marked it with a white rag."],
          ["Blow the wire with charges", "assault", { exposure: 2, cas: 1 }, "The charge opened the wire and woke the whole ridge."],
          ["Go around through the ravine", "flank", { exposure: 0, intel: 1, cas: 1 }, "The ravine brought you to the blind side."],
        ] },
        { t: "The bunker", d: "The firing slit is narrow and the walls are thick, and the only door faces the clearing.", c: [
          ["Throw smoke and rush the door", "assault", { exposure: 2, cas: 2 }, "You reached the door and the fight inside was short and loud."],
          ["Put fire on the slit and work closer", "support", { exposure: 1, cas: 1, cohesion: 1 }, "Your fire kept the slit empty while the squad closed in."],
          ["Call for mortars on the roof", "support", { exposure: -1, cas: 0, intel: 0 }, "The mortars shook it and the firing stopped."],
        ] },
        { t: "The clearing", d: "The bunker is silent, and the trail beyond it runs through open ground.", c: [
          ["Send a team to check the bunker", "recon", { intel: 2, exposure: 1 }, "The team found it empty and a second position behind it."],
          ["Move fast before they recover", "assault", { exposure: 2, cohesion: 1, cas: 1 }, "You crossed the open ground at a run and made the trees."],
          ["Hold and report the breakthrough", "defend", { exposure: -1, intel: 1 }, "You held the bunker and called the news back."],
        ] },
      ],
      end: { win: "The bunker falls and the trail is open for the first time in weeks.", mixed: "The bunker falls, but the second position is still watching the trail.", loss: "The assault breaks on the wire and you carry the squad back into the trees." },
    },
    {
      id: "mountain-pass-assault", t: "The pass", terrain: "mountain", kind: "assault", phases: ["any"],
      d: "The pass above {place} is the only way through for the relief column, and {foe} holds the high ground on both sides.",
      steps: [
        { t: "The climb", d: "The path up is steep, exposed and watched from the ridge above.", c: [
          ["Climb at night with no lights", "stealth", { exposure: -1, cas: 1 }, "You climbed in the dark and reached the shoulder unseen."],
          ["Move in the open and trust the speed", "assault", { exposure: 2, cas: 1 }, "You moved fast and the first shots came too late."],
          ["Send a team up the gully to the left", "flank", { exposure: 1, intel: 1 }, "The gully team came out above the first position."],
        ] },
        { t: "The ridge", d: "Two positions cover the pass, and the gap between them is swept by fire.", c: [
          ["Take the near position first", "assault", { exposure: 1, cas: 1, cohesion: 1 }, "The near position fell and gave you a base of fire."],
          ["Suppress both and cross the gap", "support", { exposure: 2, cas: 1 }, "You crossed the gap with fire over your heads."],
          ["Wait for the column to draw their fire", "defend", { exposure: -1, intel: 1, cohesion: -1 }, "The column drew their fire and you moved in the noise."],
        ] },
        { t: "The far side", d: "The far position is still firing, and the relief column is waiting below.", c: [
          ["Attack downhill before they reorganise", "assault", { exposure: 1, cohesion: 2, cas: 1 }, "You came down on them and the pass went quiet."],
          ["Call the column up under cover", "support", { exposure: -1, intel: 1 }, "The column came up and the pass was yours."],
          ["Hold the near ridge and wait", "defend", { exposure: -1, cohesion: -1, cas: 0 }, "You held and waited, and the column waited too."],
        ] },
      ],
      end: { win: "The pass is open and the relief column comes through before dark.", mixed: "The pass opens late and the column arrives tired and thin.", loss: "The pass stays closed and the column turns back down the mountain." },
    },
    {
      id: "mountain-last-ridge", t: "The last ridge", terrain: "mountain", kind: "defense", phases: ["counter"],
      d: "The front has collapsed and your company is the last thing on the ridge above {place}. {foe} is coming up the slope in numbers.",
      steps: [
        { t: "The line", d: "You have a line of rocks, two machine guns and a lot of men who have not slept.", c: [
          ["Spread thin and hold the whole ridge", "defend", { exposure: 1, cohesion: -1 }, "You spread thin and the line held by a thread."],
          ["Keep a reserve behind the centre", "defend", { cohesion: 2, exposure: -1 }, "The reserve plugged the first gap before it opened."],
          ["Pull back to the highest ground", "evac", { exposure: -1, cohesion: -1, intel: 1 }, "You gave up the slope and kept the summit."],
        ] },
        { t: "The first push", d: "They come up through the rocks and a gun on the left goes quiet.", c: [
          ["Send the reserve to the left", "support", { exposure: 0, cohesion: 1, cas: 1 }, "The reserve reached the gun and brought it back."],
          ["Counter-attack down the slope", "assault", { exposure: 2, cas: 2, cohesion: 1 }, "You went down at them and they broke."],
          ["Call fire on your own slope", "support", { exposure: 1, cas: 2 }, "The fire stopped them short of the rocks."],
        ] },
        { t: "The last hour", d: "Ammunition is low and the ridge is down to a handful of positions.", c: [
          ["Hold and make every round count", "defend", { exposure: 1, cohesion: 1, cas: 1 }, "You held and the slope filled with smoke."],
          ["Fix bayonets and charge the nearest group", "assault", { exposure: 2, cas: 2, cohesion: 2 }, "The charge carried and the slope went quiet."],
          ["Withdraw while there is still a squad", "evac", { exposure: -1, cohesion: -1, cas: 1 }, "You pulled out with the wounded and the ridge behind you."],
        ] },
      ],
      end: { win: "The ridge holds and the relief finds you still on it.", mixed: "The ridge holds until dusk, and then you are ordered off it.", loss: "The ridge is lost and the company comes down the mountain in pieces." },
    },
    {
      id: "forest-track-recon", t: "The forest road", terrain: "forest", kind: "recon", phases: ["any"],
      d: "Command needs to know if the forest road near {place} is still used by {foe}. Your squad goes in light and comes out quiet.",
      steps: [
        { t: "Into the trees", d: "The road is two hours in and the forest is loud with birds and nothing else.", c: [
          ["Follow the road from the treeline", "recon", { intel: 2, exposure: 1 }, "You followed it and found fresh ruts in the mud."],
          ["Move parallel and stay deep", "stealth", { exposure: -1, intel: 1, cas: 1 }, "You stayed deep and the walking was slow."],
          ["Send a two-man team to the road", "recon", { intel: 1, exposure: 0 }, "The team came back with a count of vehicles."],
        ] },
        { t: "The clearing", d: "A logging clearing has been turned into a supply point, with a sentry at each corner.", c: [
          ["Watch until the shift changes", "recon", { intel: 2, exposure: 0 }, "You watched the change and learned their gaps."],
          ["Creep to the edge for a closer look", "stealth", { exposure: 1, intel: 2 }, "You got close enough to count the stacks."],
          ["Take a prisoner from the far sentry", "assault", { exposure: 2, cas: 1, intel: 1 }, "You took him quietly and he told you the schedule."],
        ] },
        { t: "Out", d: "The way out is back down the road, and a patrol is coming up it.", c: [
          ["Off the road and let them pass", "stealth", { exposure: -1, cohesion: 1 }, "You went to ground and they walked past."],
          ["Take them from the side", "flank", { exposure: 1, cas: 1, intel: 1 }, "You hit them from the trees and broke them."],
          ["Run for the rally point", "evac", { exposure: 2, cas: 1 }, "You ran and made the rally point with them behind you."],
        ] },
      ],
      end: { win: "You bring back the clearing, the schedule and the road.", mixed: "You bring back enough to be useful and not enough to be sure.", loss: "The recon is spotted and the squad runs for the treeline." },
    },
    {
      id: "forest-ambush-trap", t: "The stream crossing", terrain: "forest", kind: "ambush", phases: ["any"],
      d: "You have a chance to set an ambush on a forest track near {place}, and {foe} uses it every few days.",
      steps: [
        { t: "The site", d: "The track crosses a stream where the trees close in on both sides.", c: [
          ["Take the high bank on the far side", "flank", { intel: 1, exposure: -1 }, "The far bank gave you the first shot and a clean way out."],
          ["Set the squad along the near bank", "assault", { exposure: 1, cohesion: 1 }, "The near bank was close and hard to leave."],
          ["Put a team behind them on the track", "flank", { exposure: 1, intel: 1 }, "The team behind closed the road and the ambush worked."],
        ] },
        { t: "The wait", d: "You wait for hours, and the squad starts to whisper and shift.", c: [
          ["Keep them still and quiet", "stealth", { cohesion: 1, exposure: -1 }, "The squad went still and the forest went quiet."],
          ["Send a scout down the track", "recon", { intel: 2, exposure: 1 }, "The scout came back with word of a column."],
          ["Move to a better position while you wait", "flank", { exposure: 0, intel: 1, cas: 1 }, "You moved and the new position was better."],
        ] },
        { t: "The spring", d: "The column walks into the open, and one of them stops to look around.", c: [
          ["Open fire and close the road", "assault", { exposure: 1, cas: 1 }, "The ground filled with noise and it was over quickly."],
          ["Take the lead man alive", "assault", { exposure: 2, intel: 2, cohesion: 1 }, "You took him alive and he had a map."],
          ["Let the first half pass and hit the rest", "flank", { exposure: 0, intel: 1, cas: 1 }, "You hit the rear and the rest scattered."],
        ] },
      ],
      end: { win: "The ambush works and the road stays quiet for a week.", mixed: "The ambush works, but some of them get away and the road is watched.", loss: "The ambush is sprung early and the squad breaks contact." },
    },
    {
      id: "forest-withdrawal", t: "The long walk back", terrain: "forest", kind: "evac", phases: ["retreat"],
      d: "The order has come to pull back through the forest near {place}. {foe} is pressing the trail and the rear guard is yours.",
      steps: [
        { t: "The rear guard", d: "Two sections stay behind while the rest of the column moves.", c: [
          ["Leave a small team with a machine gun", "defend", { cohesion: 1, exposure: 1 }, "The team held the trail long enough for the column."],
          ["Set charges on the track", "support", { exposure: -1, cas: 1, intel: 1 }, "The charges brought the trees down across the track."],
          ["Keep the whole squad together and move fast", "evac", { exposure: 1, cohesion: -1 }, "You moved fast and the trail behind you stayed quiet."],
        ] },
        { t: "The stragglers", d: "A wounded man cannot keep up, and the column is already ahead.", c: [
          ["Carry him with the squad", "evac", { exposure: 1, cohesion: 2, cas: 1 }, "You carried him and the squad carried each other."],
          ["Leave him with a medic and a rifle", "support", { exposure: 0, cohesion: -1, cas: 1 }, "He stayed with the medic and told you to go."],
          ["Send two men back with him", "flank", { exposure: -1, cohesion: 1, intel: 1 }, "Two men went back and all three came out."],
        ] },
        { t: "The bridge", d: "The last bridge is narrow and the enemy is close behind.", c: [
          ["Cross and blow the bridge", "support", { exposure: 0, cas: 1, cohesion: 1 }, "The bridge went down behind the last man."],
          ["Hold the far bank while the column crosses", "defend", { exposure: 2, cas: 1, cohesion: 2 }, "You held the far bank and the column got across."],
          ["Cross and keep going, no time to blow it", "evac", { exposure: 2, cohesion: -1, intel: -1 }, "You crossed fast and left the bridge standing."],
        ] },
      ],
      end: { win: "The withdrawal is clean and the column is whole on the far side.", mixed: "The column gets out, but the rear guard pays for every metre.", loss: "The withdrawal turns into a rout and the forest takes the stragglers." },
    },
    {
      id: "sea-beach-landing", t: "From the water", terrain: "sea", kind: "amphibious", phases: ["offensive"],
      d: "The landing near {place} has to be made from the water, and {foe} has spent weeks on the beach.",
      steps: [
        { t: "The run in", d: "The boats go in at first light and the beach is still in shadow.", c: [
          ["Land on the flank away from the wire", "flank", { exposure: 0, intel: 1, cas: 1 }, "The flank was open and you were ashore before they fired."],
          ["Go straight at the centre", "assault", { exposure: 2, cas: 2 }, "The centre was mined and covered and you paid for it."],
          ["Hold the boats back and fire on the beach", "support", { exposure: -1, intel: 1, cas: 0 }, "The boats laid fire on the beach and the wire came apart."],
        ] },
        { t: "The seawall", d: "The seawall stops the advance and the tide is coming in behind you.", c: [
          ["Climb the wall at the gap", "assault", { exposure: 2, cas: 1, cohesion: 1 }, "You made the gap and the squad came over with you."],
          ["Blow a hole and push through", "support", { exposure: 1, cas: 1 }, "The hole opened and the beach went quiet for a moment."],
          ["Move along the wall to the low ground", "flank", { exposure: 0, intel: 1 }, "The low ground let you round the wall unseen."],
        ] },
        { t: "Inland", d: "The beach is taken, but the dunes are full of small positions and the boats are leaving.", c: [
          ["Clear the dunes before they dig in", "assault", { exposure: 1, cohesion: 1, cas: 1 }, "You cleared the dunes and the beachhead was yours."],
          ["Hold the beach and wait for the next wave", "defend", { exposure: -1, cohesion: 1 }, "You held the beach and the next wave landed behind you."],
          ["Push for the high ground beyond", "flank", { exposure: 1, intel: 1, cas: 1 }, "You took the high ground and the beach was safe."],
        ] },
      ],
      end: { win: "The beachhead holds and the landing goes in behind you.", mixed: "You are ashore, but the beach is still under fire at dusk.", loss: "The landing is thrown back into the water and the boats come in empty." },
    },
    {
      id: "sea-supply-run", t: "The night run", terrain: "sea", kind: "convoy", phases: ["any"],
      d: "A supply convoy has to run the coast near {place} at night, and {foe} owns the water between the islands.",
      steps: [
        { t: "The route", d: "The safe channel is long and the short one is watched.", c: [
          ["Take the long channel and lose the night", "defend", { exposure: -1, intel: 1, cas: 0 }, "The long channel was slow and nobody saw you."],
          ["Run the short channel at speed", "assault", { exposure: 2, cas: 1 }, "You ran the short channel and the wake gave you away."],
          ["Hug the coast and go quiet", "stealth", { exposure: -1, cohesion: -1, intel: 1 }, "You went quiet along the coast and the island passed close."],
        ] },
        { t: "The patrol boat", d: "A patrol boat appears ahead and turns toward the convoy.", c: [
          ["Turn away and let it pass", "stealth", { exposure: 0, intel: -1 }, "You turned away and it passed without a signal."],
          ["Close on it and board", "assault", { exposure: 2, cas: 1, intel: 1 }, "You boarded it and took the crew before they could call."],
          ["Signal it as a friendly", "negotiate", { exposure: 1, intel: 1 }, "The signal fooled them and they let you by."],
        ] },
        { t: "The harbour", d: "The harbour is dark and the berth is full of nets and small boats.", c: [
          ["Unload at the far pier and leave", "support", { exposure: 0, cohesion: 1, intel: 1 }, "The far pier was empty and the cargo went ashore."],
          ["Use the small boats to ferry it in", "flank", { exposure: 1, intel: 1 }, "The small boats made two trips and nobody noticed."],
          ["Unload fast at the main berth", "assault", { exposure: 2, cas: 1 }, "The main berth was quick and very loud."],
        ] },
      ],
      end: { win: "The convoy is unloaded and the boats are gone before dawn.", mixed: "Most of the cargo gets ashore and the rest goes to the bottom.", loss: "The convoy is caught in the channel and turned back." },
    },
    {
      id: "sea-rescue", t: "The bay at night", terrain: "sea", kind: "evac", phases: ["any"],
      d: "A boat went down off {place} and the crew is in the water, and {foe} is still firing on the bay.",
      steps: [
        { t: "The launch", d: "Your boat is small and the water is rough and the crew is somewhere in the dark.", c: [
          ["Go straight out into the bay", "assault", { exposure: 2, cas: 1, cohesion: 1 }, "You went out into the fire and the crew saw your light."],
          ["Work along the shore and sweep the water", "recon", { intel: 2, exposure: 1 }, "You swept the shore and found two of them on the rocks."],
          ["Wait for the firing to slacken", "defend", { exposure: -1, cohesion: -1, intel: 1 }, "You waited and the firing did slacken, a little."],
        ] },
        { t: "The water", d: "Two men are hanging on a hatch cover and a third is drifting away.", c: [
          ["Throw them a line and pull them in", "evac", { exposure: 1, cohesion: 2, cas: 1 }, "You pulled them in and the third man was next."],
          ["Turn the boat to block the fire", "support", { exposure: 2, cohesion: 1, cas: 2 }, "The boat took the fire and the men came aboard."],
          ["Send a swimmer with a line", "assault", { exposure: 2, cas: 2, cohesion: 1 }, "The swimmer reached the third man and brought him back."],
        ] },
        { t: "The way home", d: "The bay is lit by fires and the boat is full and low in the water.", c: [
          ["Run the bay at full speed", "assault", { exposure: 2, cas: 1 }, "You ran the bay and the boat came out still afloat."],
          ["Creep along the rocks and the spray", "stealth", { exposure: -1, intel: 1 }, "You crept along the rocks and the fire passed overhead."],
          ["Radio for a covering boat", "support", { exposure: -1, cohesion: 1, intel: 1 }, "The covering boat came and the fire went quiet."],
        ] },
      ],
      end: { win: "The crew is safe and the boat comes home full.", mixed: "You save most of the crew and lose one to the water.", loss: "The rescue boat is driven back and the bay stays empty." },
    },
    {
      id: "any-air-drop", t: "Out of the sky", terrain: "any", kind: "air", phases: ["offensive"],
      d: "The plan calls for a drop behind {foe} near {place}, and everything depends on the weather and the dark.",
      steps: [
        { t: "Before the drop", d: "The men are packed in the aircraft and nobody is talking.", c: [
          ["Check every man's kit twice", "support", { cohesion: 2, exposure: 0 }, "The check caught two loose straps and a missing weapon."],
          ["Go over the plan one more time", "recon", { intel: 2, cohesion: 1 }, "You went over the plan and the landing was clear in every head."],
          ["Let them sleep while they can", "defend", { cohesion: 1, exposure: -1 }, "Some of them slept and the rest stared at the floor."],
        ] },
        { t: "The drop", d: "The light goes green and the ground below is darker than it should be.", c: [
          ["Jump and steer for the field", "assault", { exposure: 2, cas: 1 }, "You steered for the field and landed in the right place."],
          ["Jump and get down fast", "stealth", { exposure: 1, cas: 1, cohesion: 1 }, "You hit the ground and rolled and the field stayed quiet."],
          ["Hold the last men and go out together", "support", { exposure: 0, cohesion: 2 }, "The last men went out together and landed close."],
        ] },
        { t: "On the ground", d: "The drop zone is scattered and the first men are already moving to the rally point.", c: [
          ["Rally the squad and move on the target", "assault", { exposure: 1, cohesion: 1, intel: 1 }, "The squad rallied and the target was close."],
          ["Search the field for the heavy kit", "support", { intel: 1, exposure: 1, cas: 1 }, "The heavy kit was found and the squad was whole."],
          ["Move quiet and count heads later", "stealth", { exposure: -1, cohesion: -1, intel: -1 }, "You moved quiet and found them one by one."],
        ] },
      ],
      end: { win: "The drop lands close enough and the target is taken before dawn.", mixed: "The drop scatters, but the squad still reaches the target late.", loss: "The drop is scattered across the fields and the attack never happens." },
    },
    {
      id: "any-night-patrol", t: "Between the lines", terrain: "any", kind: "patrol", phases: ["any"],
      d: "A night patrol goes out from the line near {place} to check the ground between the two sides.",
      steps: [
        { t: "Out of the line", d: "The trench is behind you and the ground ahead is full of old wire and new holes.", c: [
          ["Follow the old path and mark the holes", "recon", { intel: 2, exposure: 0 }, "The old path was safe and the holes were marked."],
          ["Take the open ground for speed", "assault", { exposure: 1, cas: 1 }, "The open ground was fast and a flare found you."],
          ["Go slow and listen", "stealth", { exposure: -1, intel: 1, cohesion: 1 }, "You went slow and heard them before they heard you."],
        ] },
        { t: "The listen post", d: "A hole in the ground gives you cover and a place to listen to the other side.", c: [
          ["Sit and listen for an hour", "recon", { intel: 2, exposure: -1 }, "An hour of listening told you where their guns were."],
          ["Push closer to their wire", "stealth", { exposure: 1, intel: 2, cas: 1 }, "You got close to the wire and counted the posts."],
          ["Send one man to the wire alone", "assault", { exposure: 2, cas: 2, intel: 1 }, "He came back with a piece of their wire and a bad cut."],
        ] },
        { t: "Back", d: "A flare goes up behind you and the ground is suddenly bright.", c: [
          ["Freeze and wait for the dark", "stealth", { exposure: -1, cohesion: 1 }, "You froze and the dark came back."],
          ["Run for the line", "evac", { exposure: 2, cas: 1 }, "You ran and made the line with the flares behind you."],
          ["Lie still and count their guns", "recon", { intel: 2, exposure: 1 }, "You counted the guns and crawled back."],
        ] },
      ],
      end: { win: "The patrol comes back with a map of their line and no shots fired.", mixed: "The patrol gets back with what it needs and the shakes.", loss: "The patrol is caught in the flare and driven back to the line." },
    },
    {
      id: "any-bridge-assault", t: "The bridge", terrain: "any", kind: "assault", phases: ["any"],
      d: "A bridge near {place} has to be taken intact, and {foe} has wired it and covered it from the far bank.",
      steps: [
        { t: "The approach", d: "The bridge is long and open and the far bank has two guns on it.", c: [
          ["Take the houses on the near bank first", "assault", { exposure: 1, cas: 1, cohesion: 1 }, "The houses fell and gave you a base of fire."],
          ["Send a team across the water below", "flank", { exposure: 1, intel: 1, cas: 1 }, "The team crossed below and came up behind the guns."],
          ["Lay smoke on the far bank", "support", { exposure: 0, intel: 1 }, "The smoke hid the bridge and the first rush."],
        ] },
        { t: "The bridge", d: "The first rush is halfway across when the far end opens up.", c: [
          ["Run the rest of the way", "assault", { exposure: 2, cas: 2, cohesion: 1 }, "You ran the rest and reached the far end alive."],
          ["Drop and return fire on the bridge", "defend", { exposure: 1, cas: 1 }, "You lay on the bridge and fired until the squad was up."],
          ["Pull back and try the water again", "flank", { exposure: 0, intel: 1, cas: 1 }, "You pulled back and the water route worked."],
        ] },
        { t: "The charges", d: "The bridge is wired and the charges are still live at the far end.", c: [
          ["Cut the wires yourself", "assault", { exposure: 2, cas: 1, cohesion: 2 }, "You cut the wires and the bridge stayed up."],
          ["Send the engineers forward", "support", { exposure: 1, cohesion: 1, intel: 1 }, "The engineers cut the wires and the bridge held."],
          ["Get everyone off and let it go", "evac", { exposure: -1, cohesion: -2, intel: 1 }, "You got off the bridge and it went up behind you."],
        ] },
      ],
      end: { win: "The bridge is yours and the armour can cross by noon.", mixed: "The bridge holds, but the far bank is still contested.", loss: "The bridge goes up and the crossing has to be made in boats." },
    },
    {
      id: "any-perimeter-defense", t: "The north side", terrain: "any", kind: "defense", phases: ["any"],
      d: "A supply dump near {place} is the target, and {foe} is probing the perimeter every night. Your squad holds the north side.",
      steps: [
        { t: "The ground", d: "The north side is open field with one road and a ditch that runs the length of it.", c: [
          ["Dig in along the ditch", "defend", { exposure: -1, cohesion: 2 }, "The ditch became a trench and the field had cover."],
          ["Put a listening post in the field", "recon", { intel: 2, exposure: 1, cas: 1 }, "The listening post heard them coming and called it in."],
          ["Wire the road and leave the field", "support", { exposure: 0, intel: 1 }, "The road was wired and the field was watched."],
        ] },
        { t: "The probe", d: "A small group comes across the field and stops at the wire.", c: [
          ["Hold fire and let them come closer", "stealth", { exposure: -1, intel: 2, cohesion: 1 }, "You held fire and they came close enough to count."],
          ["Open fire at the wire", "assault", { exposure: 1, cas: 1 }, "The wire lit up and the field went flat."],
          ["Send a team round the flank", "flank", { exposure: 1, intel: 1, cas: 1 }, "The team cut off their line back."],
        ] },
        { t: "The morning", d: "The field is quiet and the dump is still there, but the squad is worn out.", c: [
          ["Rotate the men and rest the squad", "support", { cohesion: 2, exposure: -1 }, "The rotation gave everyone a few hours of sleep."],
          ["Keep everyone up and improve the wire", "defend", { cohesion: -1, exposure: 1, intel: 1 }, "You improved the wire and the squad cursed you."],
          ["Send a patrol after them", "assault", { exposure: 1, cas: 1, intel: 1 }, "The patrol found their track and their camp."],
        ] },
      ],
      end: { win: "The dump holds and the north side is stronger than it was.", mixed: "The dump holds, but the probes are getting bolder.", loss: "The dump is hit at dawn and the north side falls back." },
    },
    {
      id: "any-wounded-recon", t: "Find the missing patrol", terrain: "any", kind: "recon", phases: ["any"],
      d: "A patrol has gone missing near {place}, and your squad has to find it before {foe} does.",
      steps: [
        { t: "The last known point", d: "The patrol was last seen at a farmhouse on the edge of the map.", c: [
          ["Search the farmhouse first", "recon", { intel: 2, exposure: 1 }, "The farmhouse told you which way they went."],
          ["Follow the tracks from the road", "recon", { intel: 1, exposure: 0, cas: 1 }, "The tracks led into the trees and then stopped."],
          ["Split the squad and cover more ground", "flank", { intel: 1, exposure: 1, cohesion: -1 }, "The split found them faster and left both groups thin."],
        ] },
        { t: "The trail", d: "You find a dropped helmet and broken branches where someone was dragged.", c: [
          ["Follow the broken branches", "recon", { intel: 2, exposure: 1 }, "The branches led to a ditch and a voice."],
          ["Call out and risk an answer", "negotiate", { exposure: 1, intel: 1, cas: 1 }, "A voice answered and it was one of theirs."],
          ["Move quiet and surround the ditch", "stealth", { exposure: -1, intel: 2 }, "You surrounded the ditch and found them alive."],
        ] },
        { t: "The ditch", d: "Two of the patrol are alive and one is too badly hurt to move.", c: [
          ["Carry them back to the line", "evac", { exposure: 2, cohesion: 2, cas: 1 }, "You carried them and the squad did not stop."],
          ["Treat them there and call for a stretcher", "support", { exposure: 0, cohesion: 1, intel: 1 }, "The stretcher came and the wounded went first."],
          ["Leave a man with them and go for help", "flank", { exposure: -1, cohesion: -1, cas: 1 }, "You left a man and brought help before dark."],
        ] },
      ],
      end: { win: "The patrol comes back whole and the squad learns what happened.", mixed: "You find them, but one does not make it back.", loss: "You find the patrol too late and the squad comes back quiet." },
    },
    {
      id: "any-convoy-relief", t: "The relief convoy", terrain: "any", kind: "convoy", phases: ["any"],
      d: "A forward position near {place} is low on everything, and the relief convoy has to get through {foe} country tonight.",
      steps: [
        { t: "The load", d: "The trucks are heavy with food, ammunition and mail, and the road is soft from rain.", c: [
          ["Lighten the trucks and leave the mail", "support", { cohesion: -1, exposure: 1, intel: 1 }, "The trucks moved faster and the men lost their letters."],
          ["Keep the load and take the long road", "defend", { exposure: -1, cohesion: 1, intel: -1 }, "The long road held and the trucks kept their load."],
          ["Send a scout car ahead", "recon", { intel: 2, exposure: 1 }, "The scout car found the soft bridge and the way around."],
        ] },
        { t: "The soft bridge", d: "A bridge has sagged under the rain and the heaviest truck will not cross it.", c: [
          ["Unload and carry the load across", "support", { exposure: 1, cohesion: 2 }, "The squad carried the load across and loaded it again."],
          ["Take the ford downstream", "flank", { exposure: 1, intel: 1, cas: 1 }, "The ford was deep and slow but it held."],
          ["Leave the heavy truck and go on", "assault", { exposure: -1, cohesion: -2, intel: 1 }, "You left the truck and its driver with the bridge."],
        ] },
        { t: "The last mile", d: "The position is close, and a flare goes up from the road ahead.", c: [
          ["Drive through the flare and unload fast", "assault", { exposure: 2, cas: 1, cohesion: 1 }, "You drove through and the position was unloaded by dawn."],
          ["Stop and wait for the flare to die", "stealth", { exposure: -1, cohesion: -1, intel: 1 }, "You waited and the road went dark again."],
          ["Send the men forward on foot with the load", "support", { exposure: 1, cohesion: 2, cas: 1 }, "The men carried the load the last mile on foot."],
        ] },
      ],
      end: { win: "The position is resupplied and the convoy turns back empty.", mixed: "Most of the load gets through and the rest stays on the road.", loss: "The convoy is stopped on the road and the position goes hungry." },
    },
    {
      id: "any-village-evac", t: "The village in the way", terrain: "any", kind: "evac", phases: ["any"],
      d: "A village near {place} is in the path of the fighting, and the people have to be moved before {foe} arrives.",
      steps: [
        { t: "The village", d: "The elders do not want to leave, and the young men do not want to be seen leaving.", c: [
          ["Talk to the elders first", "negotiate", { cohesion: 1, exposure: 0, intel: 1 }, "The elders listened and agreed to send the children."],
          ["Start moving the families now", "support", { exposure: 1, cohesion: 1, cas: 1 }, "The families moved and the village went quiet."],
          ["Wait for orders and hold the village", "defend", { exposure: -1, cohesion: -1, intel: 1 }, "You waited and the orders came late."],
        ] },
        { t: "The road out", d: "The road is narrow and the column of people is slow and scared.", c: [
          ["Walk at the front and lead them", "support", { exposure: 1, cohesion: 2 }, "You led them and the column kept moving."],
          ["Put men on the flanks and watch", "defend", { exposure: 0, intel: 1, cohesion: 1 }, "The flanks were watched and the column felt safer."],
          ["Send them ahead alone and hold the village", "assault", { exposure: -1, cohesion: -2, cas: 1 }, "They went ahead alone and you held the empty village."],
        ] },
        { t: "The rear", d: "A group is coming up behind you, and they are not soldiers.", c: [
          ["Turn and bring them in", "evac", { exposure: 2, cohesion: 2, cas: 1 }, "You turned and brought them in and the column grew."],
          ["Send two men back for them", "flank", { exposure: 1, cohesion: 1, intel: 1 }, "Two men went back and came in with the group."],
          ["Keep the column moving", "defend", { exposure: -1, cohesion: -1 }, "You kept the column moving and did not look back."],
        ] },
      ],
      end: { win: "The village is empty and the column is safe on the far road.", mixed: "Most of the village gets out and the rest close their doors.", loss: "The column is caught on the road and the village empties the hard way." },
    },
    {
      id: "any-static-siege", t: "The fortified farm", terrain: "any", kind: "siege", phases: ["any"],
      d: "A fortified farm near {place} blocks the road, and {foe} has turned it into a small fortress. You are ordered to take it.",
      steps: [
        { t: "The ring", d: "The farm has thick walls, a well and a clear field of fire on every side.", c: [
          ["Close the ring at night and wait", "stealth", { exposure: -1, cohesion: 1, intel: 1 }, "The ring closed in the dark and the farm woke surrounded."],
          ["Attack the gate before they expect it", "assault", { exposure: 2, cas: 2 }, "The gate held and the attack cost you."],
          ["Cut the well and the road first", "recon", { intel: 2, exposure: 0 }, "You cut the road and learned the well was inside."],
        ] },
        { t: "The days", d: "The farm is quiet and your squad is tired, and command wants it done.", c: [
          ["Keep the pressure on day and night", "assault", { cohesion: -2, exposure: 1, cas: 1 }, "You kept the pressure on and the squad wore thin."],
          ["Offer terms and a way out", "negotiate", { exposure: 0, intel: 1, cohesion: 1 }, "They asked for time and you gave it to them."],
          ["Bring up a gun and open the wall", "support", { exposure: 1, cas: 1, intel: 1 }, "The gun opened the wall and the end came closer."],
        ] },
        { t: "The wall", d: "A breach is open and the yard inside is empty and waiting.", c: [
          ["Go through the breach first", "assault", { exposure: 2, cas: 2, cohesion: 2 }, "You went through first and the yard was taken."],
          ["Send a small team through to look", "recon", { intel: 2, exposure: 1, cas: 1 }, "The team found the yard empty and the barn full."],
          ["Wait and call on them to surrender", "negotiate", { exposure: -1, cohesion: 1, intel: 1 }, "They came out of the barn with their hands up."],
        ] },
      ],
      end: { win: "The farm falls and the road is open again.", mixed: "The farm falls after a week, and the road opens late.", loss: "The siege is lifted and the farm is still theirs." },
    },
    {
      id: "arctic-ice-patrol", t: "Across the ice", terrain: "arctic", kind: "patrol", phases: ["any"],
      d: "A patrol crosses the ice near {place}, and the cold is a bigger enemy than {foe}.",
      steps: [
        { t: "The weather", d: "The wind picks up and the tracks behind you start to fill.", c: [
          ["Turn back before it gets worse", "evac", { exposure: 0, cohesion: 1, intel: -1 }, "You turned back and the weather closed behind you."],
          ["Push on and mark the route", "recon", { intel: 2, exposure: 1, cas: 1 }, "You pushed on and marked the route with stakes."],
          ["Dig in and wait it out", "defend", { exposure: -1, cohesion: 1 }, "You dug in and the wind passed over you."],
        ] },
        { t: "The lead man", d: "The lead man stops and points at a dark line on the ice ahead.", c: [
          ["Check the ice before you move", "recon", { intel: 2, exposure: 0, cas: 1 }, "The ice was thin and the route around was long."],
          ["Cross one at a time and rope up", "support", { cohesion: 2, exposure: 1, cas: 1 }, "You roped up and crossed one at a time."],
          ["Go round the long way", "flank", { exposure: 0, intel: 1, cas: 1 }, "The long way was slow and safe."],
        ] },
        { t: "The way home", d: "The light is going and the wind has turned, and the base is still hours away.", c: [
          ["Keep moving and do not stop", "assault", { exposure: 1, cohesion: 1, cas: 1 }, "You kept moving and the base lights came up."],
          ["Build a shelter and wait for dawn", "defend", { exposure: -1, cohesion: 1, cas: 1 }, "You built a shelter and the squad lived through the night."],
          ["Cut across the bay to save time", "flank", { exposure: 2, cas: 2 }, "The bay was faster and the ice complained the whole way."],
        ] },
      ],
      end: { win: "The patrol comes in cold but whole with the route marked.", mixed: "The patrol gets back late with frostbite and a good map.", loss: "The patrol is lost in the white and comes in by luck." },
    },
    {
      id: "arctic-whiteout-defense", t: "The whiteout", terrain: "arctic", kind: "defense", phases: ["any"],
      d: "A small station near {place} holds the only radio for a hundred miles, and {foe} wants it.",
      steps: [
        { t: "The station", d: "The station is a hut, a shed and a radio mast, and the wind is already rising.", c: [
          ["Put a gun on the shed roof", "defend", { exposure: -1, cohesion: 1, intel: 1 }, "The shed roof gave you a view of the whole approach."],
          ["Move the radio to the cellar", "support", { intel: 2, exposure: 0 }, "The radio went underground and stayed working."],
          ["Send a patrol out to find them first", "recon", { intel: 2, exposure: 1, cas: 1 }, "The patrol found their tracks and came back fast."],
        ] },
        { t: "The whiteout", d: "The wind hits and the world goes white, and the first shots come from nowhere.", c: [
          ["Hold fire and let them come close", "stealth", { exposure: -1, intel: 2, cohesion: 1 }, "You held fire and they walked into your line."],
          ["Fire into the white and hope", "assault", { exposure: 1, cas: 2, cohesion: -1 }, "You fired into the white and the white fired back."],
          ["Send a team round behind the shed", "flank", { exposure: 1, intel: 1, cas: 1 }, "The team came round the shed and caught them in the open."],
        ] },
        { t: "The morning", d: "The wind drops and the snow shows what happened in the night.", c: [
          ["Check the perimeter and the radio", "recon", { intel: 2, exposure: 0 }, "The radio worked and the perimeter held."],
          ["Send word while you can", "support", { exposure: -1, cohesion: 1, intel: 1 }, "The word went out and help was on its way."],
          ["Go out and chase them", "assault", { exposure: 2, cas: 2, intel: 1 }, "You chased them into the snow and came back without them."],
        ] },
      ],
      end: { win: "The station holds and the radio is still on the air.", mixed: "The station holds, but the shed is gone and so is the mast.", loss: "The station falls and the radio goes quiet." },
    },
  ],
  DILEMMAS: [
    {
      id: "civilians-in-the-way", t: "Civilians in the way", kind: "civilians",
      d: "A group of civilians is walking down the road toward your checkpoint near {place}. Your sergeant says one of them might be carrying a bomb, and the order is to shoot anyone who does not stop.",
      c: [
        ["Fire a warning burst and hold the checkpoint", { guilt: 1, honor: 0, cohesion: 0, happy: -2, inq: 0.15 }, "A warning burst turned them back, and you will never know whether you were right."],
        ["Order them to stop and search each one", { guilt: 0, honor: 1, cohesion: -1, happy: 0, inq: 0 }, "You searched them one by one with your heart in your mouth. Nothing was found."],
        ["Open fire as ordered", { guilt: 3, honor: -2, cohesion: 0, happy: -8, inq: 0.6 }, "Everyone stopped. Then there was shouting. It was a family."],
      ],
    },
    {
      id: "prisoner-in-the-cellar", t: "A prisoner in the cellar", kind: "prisoners",
      d: "Your squad has captured one of {foe}'s men. He knows where your friends were taken, and a corporal says there is a quick way to get it out of him.",
      c: [
        ["Hand him over to the interrogators", { guilt: 0, honor: 1, cohesion: -1, happy: 0, inq: 0 }, "He was taken away. You never found out what he said."],
        ["Let the corporal do it his way", { guilt: 3, honor: -3, cohesion: 1, happy: -6, inq: 0.5 }, "He talked. Nobody in the squad looked at anyone else afterwards."],
        ["Report the corporal to the lieutenant", { guilt: 0, honor: 2, cohesion: -2, happy: -2, inq: 0 }, "The lieutenant took it seriously. The corporal never forgave you."],
      ],
    },
    {
      id: "enemy-wounded", t: "The wounded enemy", kind: "mercy", d: "After the fight you find a badly wounded soldier from {foe} behind a wall. Your medic has two bandages left and a squad mate is bleeding too.",
      c: [
        ["Use one bandage for each of them", { guilt: 0, honor: 2, cohesion: 0, happy: 2, inq: 0 }, "You split what you had. Both of them lived.", "medal"],
        ["Save the bandages for your own men", { guilt: 1, honor: 0, cohesion: 1, happy: -2, inq: 0 }, "You walked away. He was dead before the stretcher arrived."],
        ["Take his weapon and leave him to the medics", { guilt: 0, honor: 0, cohesion: 0, happy: 0, inq: 0 }, "You did what the book says and nothing more."],
      ],
    },
    {
      id: "order-hold-fire", t: "Wait for the order", kind: "order",
      d: "Your orders are to hold fire until {foe} crosses the line, but a group is moving through the ruins near {place} and one of them is carrying something long.",
      c: [
        ["Hold fire and report it", { guilt: 0, honor: 1, cohesion: 0, happy: 0, inq: 0 }, "You held fire and the report went up the line."],
        ["Fire a warning shot over them", { guilt: 1, honor: 0, cohesion: 0, happy: -1, inq: 0.1 }, "They stopped, turned and disappeared."],
        ["Open fire before they cross", { guilt: 3, honor: -2, cohesion: 0, happy: -5, inq: 0.6 }, "They scattered. One of them did not get up."],
      ],
    },
    {
      id: "loot-the-dead", t: "The wedding ring", kind: "loot",
      d: "After the fight your squad is going through the packs of the men who were killed, and one of them is wearing a wedding ring.",
      c: [
        ["Turn the ring in with his papers", { guilt: 0, honor: 2, cohesion: 0, happy: 0, inq: 0 }, "The ring went with his papers and you hoped it reached someone."],
        ["Look away and let the squad take what they want", { guilt: 2, honor: -1, cohesion: 1, happy: -2, inq: 0.3 }, "The packs were emptied and nobody said a word."],
        ["Take the ring and send it home yourself", { guilt: 1, honor: 1, cohesion: 0, happy: 0, inq: 0.1 }, "You took the ring and wrote a letter you never sent."],
      ],
    },
    {
      id: "cover-up-the-shooting", t: "The report", kind: "cover-up",
      d: "A soldier in your squad shot a man who turned out to be a farmer, and the report has to be written before the day is out.",
      c: [
        ["Write what happened", { guilt: 0, honor: 2, cohesion: -2, happy: -2, inq: 0 }, "You wrote it straight and the squad went quiet around you."],
        ["Write it as a legitimate target", { guilt: 3, honor: -3, cohesion: 1, happy: -4, inq: 0.55 }, "The report was accepted and the farmer was a target on paper."],
        ["Leave the details vague and let others decide", { guilt: 2, honor: -1, cohesion: 0, happy: -1, inq: 0.3 }, "The report said less than it should and the question went away."],
      ],
    },
    {
      id: "comrade-breakdown", t: "The blanket", kind: "comrade",
      d: "One of your oldest friends has stopped eating and will not come out of his blanket. The sergeant says he is malingering.",
      c: [
        ["Cover for him and get him help", { guilt: 0, honor: 2, cohesion: 1, happy: 2, inq: 0 }, "You covered his duties and got the medic to see him."],
        ["Report him to the sergeant", { guilt: 1, honor: 0, cohesion: -1, happy: -2, inq: 0.1 }, "He was taken off the line and did not look at you."],
        ["Tell him to pull himself together", { guilt: 2, honor: 0, cohesion: 0, happy: -3, inq: 0.1 }, "He nodded and said nothing and stayed in the blanket."],
      ],
    },
    {
      id: "propaganda-photo", t: "The photograph", kind: "propaganda",
      d: "A photographer wants a picture of you and the squad for the papers near {place}, and he wants the wounded man in the front.",
      c: [
        ["Refuse the picture", { guilt: 0, honor: 1, cohesion: 0, happy: 0, inq: 0 }, "You refused and the photographer found someone else."],
        ["Let him take it but keep it honest", { guilt: 0, honor: 1, cohesion: 1, happy: 1, inq: 0 }, "The picture ran with a caption that did not lie."],
        ["Stage the picture and play the hero", { guilt: 2, honor: -2, cohesion: -1, happy: 2, inq: 0.2 }, "The picture ran big and the squad would not look at it."],
      ],
    },
    {
      id: "medical-triage", t: "Two at a time", kind: "medical",
      d: "The aid station near {place} is full, and the medic asks you to choose which two of the wounded get treated first.",
      c: [
        ["Choose the worst two", { guilt: 1, honor: 1, cohesion: 0, happy: -1, inq: 0 }, "You chose them and the others waited their turn."],
        ["Treat the ones who can return to the line", { guilt: 2, honor: 0, cohesion: 1, happy: -2, inq: 0.1 }, "The line got its men back and the others were made comfortable."],
        ["Refuse and make the medic decide", { guilt: 0, honor: 0, cohesion: -1, happy: -1, inq: 0 }, "You would not choose, and the medic chose alone."],
      ],
    },
    {
      id: "civilians-refugee-column", t: "The column on the road", kind: "civilians",
      d: "A column of refugees near {place} is blocking the road your unit needs, and {foe} is not far behind them.",
      c: [
        ["Move them aside gently and let them through after", { guilt: 0, honor: 1, cohesion: 0, happy: 0, inq: 0 }, "You made a gap and let the column pass in its own time."],
        ["Push them off the road by force", { guilt: 3, honor: -2, cohesion: 0, happy: -6, inq: 0.5 }, "They went into the fields and some did not get up again."],
        ["Turn your unit around and escort them", { guilt: 0, honor: 2, cohesion: 1, happy: 2, inq: 0 }, "You escorted them to the next village and arrived late.", "medal"],
      ],
    },
    {
      id: "prisoners-safe-passage", t: "Two who want to go home", kind: "prisoners",
      d: "Two prisoners from {foe} say they were forced into the army and ask to be let go near {place}.",
      c: [
        ["Send them back through the lines", { guilt: 0, honor: 1, cohesion: 0, happy: 0, inq: 0 }, "They walked back with their hands up and nobody fired."],
        ["Hand them to the intelligence officer", { guilt: 0, honor: 0, cohesion: 0, happy: 0, inq: 0 }, "They were taken away and you never learned what happened."],
        ["Let them go quietly without papers", { guilt: 2, honor: 1, cohesion: -1, happy: 1, inq: 0.3 }, "They vanished into the fields and you said nothing on the report."],
      ],
    },
    {
      id: "mercy-deserter", t: "The boy in the barn", kind: "mercy",
      d: "A young soldier from your own side is hiding in a barn near {place}. He says he cannot go back to the line.",
      c: [
        ["Talk him into returning", { guilt: 0, honor: 1, cohesion: 1, happy: 0, inq: 0 }, "You talked all night and he came back with you."],
        ["Report him and let the army decide", { guilt: 1, honor: 0, cohesion: 0, happy: -3, inq: 0.1 }, "He was taken away and the squad knew who told."],
        ["Give him food and point him at the road home", { guilt: 2, honor: 0, cohesion: -1, happy: 1, inq: 0.35 }, "He ran and you watched him go and said nothing."],
      ],
    },
    {
      id: "order-flatten-the-house", t: "The house with the family", kind: "order",
      d: "You are ordered to bring down a house near {place} where {foe} is believed to be hiding, but a family still lives in it.",
      c: [
        ["Ask for confirmation before firing", { guilt: 0, honor: 1, cohesion: 0, happy: 0, inq: 0 }, "The confirmation came late and the house was empty by then."],
        ["Fire and trust the information", { guilt: 3, honor: -2, cohesion: 0, happy: -6, inq: 0.6 }, "The house came down and the report called it a legitimate target."],
        ["Send a team in to clear it first", { guilt: 0, honor: 2, cohesion: 1, happy: 0, inq: 0 }, "The team cleared the house and found the family in the cellar.", "medal"],
      ],
    },
    {
      id: "loot-village-stores", t: "The empty village", kind: "loot",
      d: "Your squad finds a village near {place} abandoned, with a store full of food and the winter coming.",
      c: [
        ["Leave it for the people who will come back", { guilt: 0, honor: 2, cohesion: -1, happy: 0, inq: 0 }, "You left it and the squad ate its own rations."],
        ["Take what the squad needs and leave the rest", { guilt: 1, honor: 0, cohesion: 1, happy: 1, inq: 0.1 }, "You took a little and the squad stopped complaining."],
        ["Load everything and burn the rest", { guilt: 3, honor: -3, cohesion: 0, happy: -4, inq: 0.55 }, "The store went up and the smoke was seen for miles."],
      ],
    },
    {
      id: "cover-up-lost-weapon", t: "The missing rifle", kind: "cover-up",
      d: "A weapon has gone missing from the armoury near {place}, and the sergeant wants it written off as lost in action.",
      c: [
        ["Report it honestly", { guilt: 0, honor: 2, cohesion: -1, happy: 0, inq: 0 }, "The report went in and the inquiry was short."],
        ["Sign the sergeant's version", { guilt: 2, honor: -1, cohesion: 1, happy: 0, inq: 0.4 }, "The weapon was lost in action and the paperwork closed."],
        ["Look for the weapon first", { guilt: 0, honor: 1, cohesion: 1, happy: 0, inq: 0 }, "You found it under a bunk and the sergeant laughed."],
      ],
    },
    {
      id: "comrade-drunk-on-duty", t: "Drunk on sentry", kind: "comrade",
      d: "You find a man from your squad drunk on sentry duty near {place}. If you report him he will be court-martialled.",
      c: [
        ["Take his shift and say nothing", { guilt: 0, honor: 1, cohesion: 1, happy: 0, inq: 0 }, "You took the shift and he slept it off before dawn."],
        ["Report him to the sergeant", { guilt: 1, honor: 0, cohesion: -2, happy: -2, inq: 0 }, "He was court-martialled and the squad blamed you."],
        ["Cover for him but make him face the squad", { guilt: 0, honor: 1, cohesion: 1, happy: -1, inq: 0 }, "The squad dealt with him their own way and he never drank on duty again."],
      ],
    },
    {
      id: "medical-supply-choice", t: "The last crate", kind: "medical",
      d: "The medical supplies near {place} are down to the last crate, and two units need them before the next convoy.",
      c: [
        ["Split the crate evenly", { guilt: 0, honor: 1, cohesion: 1, happy: 0, inq: 0 }, "Both units got half and both units were short."],
        ["Give it to the unit that is fighting now", { guilt: 2, honor: 0, cohesion: 0, happy: -1, inq: 0.1 }, "The fighting unit was treated and the other waited."],
        ["Send it back to the rear hospital", { guilt: 1, honor: 1, cohesion: -1, happy: 0, inq: 0.1 }, "The hospital took it and the line went without."],
      ],
    },
  ],
  LEAVE: [
    {
      id: "leave-home", t: "Home on leave", d: "You get two weeks at home. Everything looks the same and none of it feels the same.",
      c: [
        ["Spend it with family and don't talk about it", { happy: 5, health: 1, strain: 2, money: 0, trauma: 2 }, "They did not ask and you did not say. It was nice, in a way."],
        ["Tell them how it really was", { happy: 1, health: 0, strain: -2, money: 0, trauma: -4 }, "You talked until 3 a.m. For the first time in months you slept."],
        ["Go out every night with old friends", { happy: 4, health: -3, strain: 3, money: -400, trauma: 1 }, "A lot of nights and a lot of noise, and none of it reached the part that mattered."],
      ],
    },
    {
      id: "leave-letter", t: "A letter from the squad", d: "A letter arrives from a man you served with. He is not doing well and does not say so.",
      c: [
        ["Call him that night", { happy: 2, health: 0, strain: 0, money: 0, trauma: -3 }, "You talked for two hours. You both felt better."],
        ["Write back, short and warm", { happy: 1, health: 0, strain: 0, money: 0, trauma: 0 }, "It was not much, but it was what you could do."],
        ["Put it in a drawer", { happy: -3, health: 0, strain: 0, money: 0, trauma: 3 }, "You told yourself you would answer later."],
      ],
    },
    {
      id: "leave-bill", t: "The bill came due", d: "While you were away a pipe burst at home and the repair bill is waiting on the table.",
      c: [
        ["Pay it and move on", { happy: -2, health: 0, strain: 1, money: -1200, trauma: 0 }, "It cost more than you wanted but it was done."],
        ["Fix it yourself over the weekend", { happy: 2, health: 1, strain: 0, money: -300, trauma: -1 }, "Working with your hands felt oddly good."],
        ["Ignore it and go back early", { happy: -4, health: 0, strain: 3, money: 0, trauma: 2 }, "You went back to the unit early. The pipe is still there."],
      ],
    },
    {
      id: "leave-wedding", t: "A date to set", d: "Your partner wants to set a date for the wedding while you are home, and you are not sure you will be back for it.",
      c: [
        ["Set the date and promise to be there", { happy: 4, health: 1, strain: -1, money: -500, trauma: -1 }, "You set the date and she smiled and you meant it."],
        ["Ask to wait until the tour is over", { happy: -2, health: 0, strain: 2, money: 0, trauma: 0 }, "She said she understood and did not."],
        ["Change the subject and go for a walk", { happy: -3, health: 0, strain: 3, money: 0, trauma: 1 }, "You walked to the shop and back and said nothing."],
      ],
    },
    {
      id: "leave-friends", t: "The old crowd", d: "Your old friends want a night out like the old days, and you are not the same man who used to go with them.",
      c: [
        ["Go out and be the old you for a night", { happy: 3, health: -2, strain: 1, money: -200, trauma: 0 }, "You laughed at the old jokes and felt like a stranger."],
        ["Stay in and talk properly", { happy: 2, health: 1, strain: 0, money: 0, trauma: -3 }, "You talked until late and it helped more than the bar."],
        ["Make an excuse and stay home", { happy: -2, health: 0, strain: 1, money: 0, trauma: 1 }, "You stayed in and the messages stopped after a while."],
      ],
    },
    {
      id: "leave-funeral", t: "A friend's funeral", d: "A friend from your old unit is being buried near your home town, and his family has asked you to say something.",
      c: [
        ["Go and speak at the funeral", { happy: -1, health: 0, strain: 0, money: -150, trauma: -2 }, "You spoke and the words came out right."],
        ["Go and stand at the back", { happy: -2, health: 0, strain: 0, money: -100, trauma: 0 }, "You stood at the back and left before the end."],
        ["Find an excuse not to go", { happy: -4, health: 0, strain: 1, money: 0, trauma: 4 }, "You did not go and thought about it every night."],
      ],
    },
    {
      id: "leave-money", t: "The bills", d: "The pay is late again and the bills at home are piling up while you are away.",
      c: [
        ["Borrow from a friend and cover the bills", { happy: -1, health: 0, strain: -1, money: 600, trauma: 0 }, "The bills were paid and you owed a friend."],
        ["Sell something you do not need", { happy: 0, health: 0, strain: 0, money: 400, trauma: 0 }, "You sold the old bike and the bills shrank."],
        ["Let it wait and hope for the pay", { happy: -3, health: 0, strain: 3, money: 0, trauma: 1 }, "The letters got worse and you stopped opening them."],
      ],
    },
    {
      id: "leave-promotion", t: "The offer", d: "Word comes that you are being considered for a promotion, and the new job would keep you further from the line.",
      c: [
        ["Take the promotion and the desk", { happy: 2, health: 1, strain: -1, money: 500, trauma: 0 }, "You took it and the squad called you lucky."],
        ["Turn it down and stay with the squad", { happy: 3, health: -1, strain: 0, money: 0, trauma: 0 }, "You stayed and the squad trusted you more for it."],
        ["Ask for time to decide", { happy: 0, health: 0, strain: 1, money: 0, trauma: 0 }, "You asked and the offer hung over the whole leave."],
      ],
    },
    {
      id: "leave-local-hero", t: "The town hero", d: "The local paper wants a story about you as the town's returning hero, and the truth is more complicated.",
      c: [
        ["Give the interview and keep it honest", { happy: 3, health: 0, strain: -1, money: 0, trauma: -1 }, "The story was quiet and true and people read it."],
        ["Play the hero they want", { happy: 4, health: 0, strain: 1, money: 200, trauma: 1 }, "They printed a hero and you did not recognise him."],
        ["Refuse the interview", { happy: -2, health: 0, strain: 0, money: 0, trauma: 0 }, "The paper found someone else and the town forgot."],
      ],
    },
    {
      id: "leave-empty-house", t: "The empty house", d: "You get home and the house is empty because your family is staying with relatives in another town.",
      c: [
        ["Take the trip and surprise them", { happy: 5, health: 0, strain: -1, money: -300, trauma: -2 }, "You knocked and the door opened and it was worth it."],
        ["Stay home and fix the house", { happy: 0, health: 1, strain: 0, money: -200, trauma: 0 }, "You fixed the gutters and the silence stayed."],
        ["Sit in the empty house and drink", { happy: -3, health: -3, strain: 1, money: -100, trauma: 3 }, "The house stayed empty and so did the days."],
      ],
    },
    {
      id: "leave-newborn", t: "The new nephew", d: "Your sister had a baby while you were away, and you meet your nephew for the first time on this leave.",
      c: [
        ["Spend the days with the baby", { happy: 5, health: 1, strain: -1, money: -100, trauma: -3 }, "You held him and forgot the line for a whole afternoon."],
        ["Help around the house instead", { happy: 2, health: 1, strain: 0, money: -50, trauma: -1 }, "You painted a room and fixed a door and felt useful."],
        ["Go back early and leave them to it", { happy: -3, health: 0, strain: 2, money: 0, trauma: 2 }, "You left early and the baby never knew you were there."],
      ],
    },
    {
      id: "leave-therapy", t: "The doctor's suggestion", d: "The doctor at the base suggests you talk to someone about the nights, and the leave is the only free time you have.",
      c: [
        ["Go and talk", { happy: 2, health: 2, strain: -1, money: 0, trauma: -4 }, "You talked for an hour and slept through the night."],
        ["Go once and never again", { happy: 0, health: 1, strain: 0, money: 0, trauma: -1 }, "You went once and it was not as bad as you feared."],
        ["Cancel and say you are fine", { happy: -1, health: -1, strain: 1, money: 0, trauma: 3 }, "You cancelled and told everyone you were fine."],
      ],
    },
    {
      id: "leave-debt", t: "The old debt", d: "A man from the old neighbourhood says you owe him money from before the war, and he is not asking nicely.",
      c: [
        ["Pay him what you can", { happy: -2, health: 0, strain: -1, money: -800, trauma: 0 }, "You paid him and he shook your hand and left."],
        ["Tell him to wait until the next pay", { happy: -1, health: 0, strain: 2, money: 0, trauma: 1 }, "He waited and the waiting had a price."],
        ["Stand your ground and refuse", { happy: -3, health: -1, strain: 3, money: 0, trauma: 2 }, "He left and the neighbourhood went quiet around you."],
      ],
    },
    {
      id: "leave-anniversary", t: "The anniversary", d: "It is your anniversary and your partner has planned a dinner, but you are called back a day early.",
      c: [
        ["Stay the extra day and take the trouble", { happy: 4, health: 0, strain: -1, money: -100, trauma: -1 }, "You stayed and the trouble was worth it."],
        ["Leave as ordered and call from the base", { happy: -2, health: 0, strain: 1, money: 0, trauma: 1 }, "You called and the dinner went cold on the table."],
        ["Take her with you as far as the station", { happy: 2, health: 0, strain: 0, money: -50, trauma: 0 }, "You had an hour at the station and it was enough."],
      ],
    },
    {
      id: "leave-clinic", t: "The old wound", d: "The wound from the last tour still aches and the leave is the only chance to have it looked at properly.",
      c: [
        ["Go to the clinic and follow the plan", { happy: 1, health: 3, strain: -1, money: -200, trauma: -1 }, "The clinic fixed what it could and the ache eased."],
        ["Rest and hope it passes", { happy: 0, health: 1, strain: 0, money: 0, trauma: 0 }, "You rested and it passed, mostly."],
        ["Ignore it and enjoy the leave", { happy: 3, health: -3, strain: 1, money: 0, trauma: 1 }, "You enjoyed the leave and paid for it later."],
      ],
    },
    {
      id: "leave-buddy-family", t: "Two streets away", d: "The family of a man who did not come back lives two streets away, and they have asked you to visit.",
      c: [
        ["Go and sit with them", { happy: 1, health: 0, strain: -1, money: 0, trauma: -2 }, "You sat with them and told them the good parts."],
        ["Send a letter instead", { happy: 0, health: 0, strain: 0, money: 0, trauma: 0 }, "You wrote and they wrote back and it was enough."],
        ["Avoid the street entirely", { happy: -3, health: 0, strain: 1, money: 0, trauma: 3 }, "You took the long way round all week."],
      ],
    },
  ],
};
