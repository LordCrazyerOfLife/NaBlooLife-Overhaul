/* Crime Update: prison expansion data (cellmates, hiding spots, guards, wardens, routes, routine). */
(() => {
  "use strict";
  if (window.FL_CRIME_PRISON_DATA) return;
  window.FL_CRIME_PRISON_DATA = {
    cellmates: [
      { id: "connected", name: "The connected one", d: "Knows every guard's price and gets cigarettes before anyone else.", effect: "cigs:2 contacts:1" },
      { id: "quiet", name: "The quiet one", d: "Says nothing, sees everything. Searches slide off the cell.", effect: "search:-0.08" },
      { id: "violent", name: "The violent one", d: "Has a reputation and a short temper. Nobody tests the cell.", effect: "injuryRisk:+0.04 respect:1" },
      { id: "rat", name: "The rat", d: "Friendly, talkative and always asking the wrong questions.", effect: "evidenceRisk:+0.05" },
      { id: "veteran", name: "The old veteran", d: "Twenty years inside. Knows where the walls are soft.", effect: "tunnel:+0.08 respect:1" },
      { id: "dealer", name: "The dealer", d: "Runs the cell block economy out of a shoebox.", effect: "favors:2 cigs:1" },
    ],
    hidingSpots: [
      { id: "mattress", name: "Hollow mattress", conceal: 0.2, price: 0, d: "A slit in the seam and a bit of stitching." },
      { id: "floor", name: "Loose floor tile", conceal: 0.35, price: 1, d: "A tile that lifts with a spoon and a little patience.", costCigs: 1 },
      { id: "vent", name: "Cell vent", conceal: 0.5, price: 2, d: "A grille held by two screws and a coat hanger.", costCigs: 2 },
      { id: "laundry", name: "Laundry chute", conceal: 0.65, price: 3, d: "A bag that moves with the dirty sheets every morning.", costCigs: 3 },
      { id: "wall", name: "Wall panel", conceal: 0.8, price: 5, d: "A panel behind the bunk that opens with a careful pull.", costCigs: 5 },
    ],
    guards: [
      { id: "corrupt", name: "Corrupt guard", search: 0.85, bribe: 0.75, bribeCost: 1, d: "Takes cigarettes and looks the other way." },
      { id: "strict", name: "Strict guard", search: 1.3, bribe: 0.15, bribeCost: 3, d: "Follows the rulebook to the letter and searches on schedule." },
      { id: "grudge", name: "Guard with a grudge", search: 1.25, bribe: 0.05, bribeCost: 5, d: "Has a personal reason to make your time hard." },
      { id: "decent", name: "By-the-book guard", search: 1.0, bribe: 0.35, bribeCost: 2, d: "Not cruel, not for sale, not asleep either." },
    ],
    wardenRules: [
      { id: "lockdown", name: "Lockdown", d: "Cells stay shut. Searches are rare, but visits and work are cut.", search: 0.6, contacts: -1, tunnel: 0.8 },
      { id: "shakedown", name: "Random shakedowns", d: "Guards tear cells apart looking for contraband.", search: 1.5, contacts: 0, tunnel: 1.1 },
      { id: "work", name: "Work release program", d: "Prisoners who behave get jobs outside the walls.", search: 0.8, contacts: 1, tunnel: 1.0 },
      { id: "phoneban", name: "Phone ban", d: "No calls and no phones. Letters are read before they leave.", search: 1.0, contacts: -1, tunnel: 1.0, wiretap: 1.3 },
      { id: "goodtime", name: "Good-time credits", d: "Clean behavior shaves months off a sentence.", search: 1.0, contacts: 0, tunnel: 1.0, goodtime: true },
      { id: "nocontact", name: "No-contact visits", d: "Visitors sit behind glass and every word is recorded.", search: 1.1, contacts: -1, tunnel: 1.0 },
      { id: "contraband", name: "War on contraband", d: "Extra dogs, extra gates and extra time in the hole.", search: 1.45, contacts: 0, tunnel: 1.2 },
      { id: "parole", name: "Early parole review", d: "The board is reviewing sentences early this year.", search: 1.0, contacts: 0, tunnel: 1.0, parole: true },
    ],
    contrabandRoutes: [
      { id: "visitor", name: "Visitor drop", d: "A visitor leaves a package in the bathroom bin. Simple and watched.", cost: 300, risk: 0.28, items: "cigs:3,phone:1" },
      { id: "guard", name: "Corrupt guard delivery", d: "A guard brings it in with the laundry and wants to be paid.", cost: 900, risk: 0.16, items: "cigs:4,blade:1,drugs:1" },
      { id: "kitchen", name: "Kitchen delivery", d: "A cook hides it in the food cart. The kitchen never stops moving.", cost: 400, risk: 0.22, items: "drugs:2,cigs:2" },
      { id: "laundry", name: "Laundry truck", d: "The truck leaves loaded and comes back with something extra.", cost: 500, risk: 0.24, items: "tools:1,cigs:2" },
      { id: "drone", name: "Drone drop over the yard", d: "A drone in the dark drops a package near the fence during the yard period.", cost: 1200, risk: 0.32, items: "phone:1,drugs:1,blade:1" },
    ],
    contrabandItems: {
      cigs: { name: "Cigarettes", icon: "emoji/1f6ac.png", d: "The currency of every cell block." },
      favors: { name: "Favors", icon: "emoji/1f91d.png", d: "Promises that can be called in when needed." },
      phone: { name: "Hidden phone", icon: "emoji/1f4f1.png", d: "A phone the guards have not found yet." },
      blade: { name: "Shiv", icon: "emoji/1f5e1-fe0f.png", d: "Protection in a cell block." },
      drugs: { name: "Pills", icon: "emoji/1f48a.png", d: "Sellable and risky if the dogs find them." },
      tools: { name: "Digging tools", icon: "emoji/26cf-fe0f.png", d: "A spoon ground to an edge and a rope of sheets." },
      papers: { name: "Forged release papers", icon: "emoji/1f4c4.png", d: "Documents that say you should not be here." },
    },
    routine: [
      { id: "workout", name: "Weight pile", icon: "emoji/1f3cb-fe0f.png", d: "Push iron in the yard until the bell rings.", fx: { health: 4, respect: 2, injury: 0.04 } },
      { id: "library", name: "Prison library", icon: "emoji/1f4da.png", d: "Read law books and anything that makes the years go faster.", fx: { smarts: 3, respect: 1, years: 0.03 } },
      { id: "chapel", name: "Chapel", icon: "emoji/26ea.png", d: "Quiet hour and a few kind words from the chaplain.", fx: { happiness: 4, respect: 1 } },
      { id: "trade", name: "Learn a trade", icon: "emoji/1f527.png", d: "Wiring, welding or cooking. Skills that pay after release.", fx: { smarts: 2, favors: 1, cigs: 1 } },
      { id: "hustle", name: "Cell block hustle", icon: "emoji/1f6ac.png", d: "Sell what you can and trade what you have.", fx: { cigs: 3, favors: 1, evidence: 0.02 } },
      { id: "infirmary", name: "Rest and recover", icon: "emoji/1f3e5.png", d: "Stay off the yard and let the body mend.", fx: { health: 6, injury: -1, illness: -1 } },
      { id: "study", name: "Legal research", icon: "emoji/1f4d1.png", d: "Go through the case file line by line for an appeal.", fx: { smarts: 2, appeal: 1, years: 0.04 } },
      { id: "crew", name: "Walk with the crew", icon: "emoji/1f465.png", d: "Show face on the yard and remind everyone whose side you are on.", fx: { respect: 3, power: 3, rivalry: 1 } },
    ],
    tunnelStages: [
      { id: 0, name: "Pick a spot", d: "Find a corner of the cell where the floor sounds hollow.", need: {}, risk: 0.05 },
      { id: 1, name: "Start digging", d: "A spoon, a scrap of metal and a lot of nights.", need: { tools: 1 }, risk: 0.12 },
      { id: 2, name: "Hide the dirt", d: "The dirt has to disappear into the yard or the food cart.", need: { tools: 1, spot: 2 }, risk: 0.16 },
      { id: 3, name: "Reinforce the walls", d: "Prop the shaft so it does not close on you.", need: { tools: 2, cigs: 4 }, risk: 0.2 },
      { id: 4, name: "Light and air", d: "A wire to the cell socket and a pipe in the dirt.", need: { tools: 2, phones: 1 }, risk: 0.22 },
      { id: 5, name: "Go through the wall", d: "One night, the last few feet and the fence beyond.", need: { tools: 3 }, risk: 0.35 },
    ],
    exitPaths: [
      { id: "parole", name: "Parole hearing", icon: "emoji/1f4cb.png", d: "Ask the board for a hearing and argue that you have changed." },
      { id: "appeal", name: "Appeal the sentence", icon: "emoji/1f3db-fe0f.png", d: "Take the case back to a higher court with a lawyer and a file." },
      { id: "escape", name: "Escape attempt", icon: "emoji/1f3c3.png", d: "The old-fashioned way: break out during a work detail or yard day." },
      { id: "tunnel", name: "Staged tunnel", icon: "emoji/1f573-fe0f.png", d: "Dig a tunnel over several years with tools, patience and good hiding spots." },
      { id: "rescue", name: "Armed rescue", icon: "emoji/1f693.png", d: "Your people outside hit the transport or the gate with guns and a driver." },
      { id: "judge", name: "Bought judge", icon: "emoji/1f4b5.png", d: "A judge with a price, a paper that moves and a door that opens." },
    ],
  };
})();
