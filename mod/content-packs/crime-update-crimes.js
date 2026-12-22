/* Crime Update: organized crime jobs for Gang Bang, My Cartel and Mafia.
 * Keeps existing careers authoritative and reads their rank, crew, guns, heat and respect.
 * Exposes window.FL_CRIME_CRIMES.
 */
(() => {
  "use strict";
  if (window.FL_CRIME_CRIMES) return;

  // Each crime gets its own during-crime pool built from its own target and place.
  function duringPool(c) {
    const t = c.target || "the mark";
    const p = c.place || "the place";
    const path = c.path;
    const cop = path === "cartel" ? "the Guardia" : path === "mafia" ? "a patrol car" : "a squad car";
    const rival = path === "mafia" ? "a rival family's man" : path === "cartel" ? "a rival plaza's lookout" : "a rival crew's lookout";
    return [
      {
        t: "Unexpected company",
        d: `Halfway through ${t}, ${cop} rolls slow past ${p}. A spotlight sweeps the wall.`,
        c: [
          { l: "Stay still until it passes", b: 0.02, k: -0.02, h: 0, r: `Everyone froze. The car turned the corner and the job went on.` },
          { l: "Push through now", b: 0.05, k: 0.06, h: 3, r: `You moved fast. It worked, but someone got a good look at the car.` },
          { l: "Send someone to talk to them", b: -0.02, k: -0.05, h: 1, r: `Your talker bought you a minute. It cost a little time and a little cash.`, cash: -250 },
        ],
      },
      {
        t: "A door that wasn't in the plan",
        d: `The way into ${t} is blocked by a steel door and a fresh padlock. ${p} has changed since the last look.`,
        c: [
          { l: "Force it", b: 0.04, k: 0.04, h: 2, r: `The lock gave with a loud crack. The noise carried farther than you wanted.` },
          { l: "Find another way in", b: -0.03, k: -0.04, h: 0, r: `You took the long way around. Slower, quieter, harder on the crew.` },
          { l: "Call a contact for a key", b: 0.05, k: -0.03, h: 1, r: `A contact came through with a key. Nothing is free, but it worked.`, cash: -400 },
        ],
      },
      {
        t: "Nerves in the crew",
        d: `One of your people is breathing too hard and looking at the exit while ${t} is still going down.`,
        c: [
          { l: "Calm them down", b: 0.02, k: -0.03, h: 0, r: `You kept the crew steady and the job moved on.` },
          { l: "Tell them to wait outside", b: -0.04, k: -0.02, h: 0, r: `You lost a pair of hands but kept the rest of the crew focused.` },
          { l: "Promise a bigger cut", b: 0.04, k: 0.03, h: 0, r: `The promise kept them in line. It will cost extra when the split comes.`, cash: -600 },
        ],
      },
      {
        t: "A witness",
        d: `Someone is watching from across the street while you work on ${t}. ${rival} could be on their phone by now.`,
        c: [
          { l: "Spook them off", b: 0.02, k: -0.02, h: 1, r: `One look from your crew sent the witness walking fast.` },
          { l: "Spare them and keep going", b: -0.02, k: 0.05, h: 2, r: `You left them alone. They will remember your face.`, spare: true },
          { l: "Grab them until it's done", b: 0.05, k: 0.07, h: 4, r: `You held them in a back room until the van was loaded. That is a kidnapping charge waiting to happen.` },
        ],
      },
    ];
  }

  const raw = [
    // ------------------------------------------------------------ Gang Bang (12)
    { id: "gb01", path: "gang", name: "Corner shakedown", icon: "emoji/1f6b2.png", d: "Walk the block and remind every shop that the block belongs to the crew.", target: "the corner shops", place: "the block", rank: 0, members: 2, gear: 0, contacts: 0, reward: [400, 900], risk: 0.13, charge: "extortion", years: [1, 3], heat: 3, rep: 2 },
    { id: "gb02", path: "gang", name: "Stash house hit", icon: "emoji/1f3e0.png", d: "Kick in the door of a rival stash house and take what is inside.", target: "a rival stash house", place: "the east side", rank: 0, members: 2, gear: 1, contacts: 0, reward: [1500, 3000], risk: 0.2, charge: "burglary", years: [1, 5], heat: 4, rep: 3 },
    { id: "gb03", path: "gang", name: "Chop shop special", icon: "emoji/1f697.png", d: "Boost a clean car and deliver it to the chop shop before sunrise.", target: "a parked car", place: "the dealership row", rank: 0, members: 2, gear: 0, contacts: 1, reward: [2500, 5200], risk: 0.19, charge: "grand theft auto", years: [2, 6], heat: 4, rep: 3 },
    { id: "gb04", path: "gang", name: "Debt collection", icon: "emoji/1f4b5.png", d: "Collect an overdue loan from a man who stopped answering his phone.", target: "a deadbeat debtor", place: "his own living room", rank: 1, members: 3, gear: 1, contacts: 1, reward: [3000, 6500], risk: 0.24, charge: "extortion", years: [1, 5], heat: 5, rep: 4 },
    { id: "gb05", path: "gang", name: "Armed corner takeover", icon: "emoji/1f52b.png", d: "Run another crew off its corner with pistols showing.", target: "a rival corner", place: "the south corner", rank: 1, members: 3, gear: 2, contacts: 1, reward: [5000, 11000], risk: 0.31, charge: "robbery", years: [2, 8], heat: 7, rep: 5 },
    { id: "gb06", path: "gang", name: "Delivery truck hijack", icon: "emoji/1f69a.png", d: "Box in a delivery truck at the loading dock and drive it away.", target: "a loaded delivery truck", place: "the warehouse dock", rank: 1, members: 3, gear: 2, contacts: 1, reward: [7000, 15000], risk: 0.29, charge: "robbery", years: [2, 8], heat: 7, rep: 5 },
    { id: "gb07", path: "gang", name: "Pawn shop shakedown", icon: "emoji/1f3e5.png", d: "Hit a pawn shop after closing and clean the safe in the back.", target: "a pawn shop", place: "the old market", rank: 2, members: 4, gear: 2, contacts: 2, reward: [10000, 22000], risk: 0.33, charge: "robbery", years: [2, 8], heat: 8, rep: 6 },
    { id: "gb08", path: "gang", name: "Rival stash raid", icon: "emoji/1f4e6.png", d: "Hit the stash of the crew that has been moving on your territory.", target: "a rival crew's stash", place: "under the old garage", rank: 2, members: 4, gear: 3, contacts: 2, reward: [15000, 32000], risk: 0.37, charge: "burglary", years: [1, 5], heat: 9, rep: 7 },
    { id: "gb09", path: "gang", name: "Dealership job", icon: "emoji/1f3e2.png", d: "Lift a row of cars from a dealership lot and move them out of state.", target: "a luxury dealership lot", place: "the highway dealership", rank: 2, members: 5, gear: 2, contacts: 2, reward: [22000, 45000], risk: 0.35, charge: "grand theft auto", years: [2, 6], heat: 9, rep: 7 },
    { id: "gb10", path: "gang", name: "Armored van ambush", icon: "emoji/1f691.png", d: "Ram the armored van at a red light and blow the rear door before the guards call it in.", target: "an armored cash van", place: "the viaduct", rank: 3, members: 5, gear: 4, contacts: 3, reward: [45000, 90000], risk: 0.43, charge: "robbery", years: [2, 8], heat: 12, rep: 9 },
    { id: "gb11", path: "gang", name: "Grab a rival lieutenant", icon: "emoji/1f6cd-fe0f.png", d: "Take a rival crew's lieutenant off the street and hold him until his people pay.", target: "a rival lieutenant", place: "the strip club parking lot", rank: 3, members: 5, gear: 3, contacts: 3, reward: [40000, 85000], risk: 0.45, charge: "kidnapping", years: [8, 25], heat: 14, rep: 10 },
    { id: "gb12", path: "gang", name: "Crew bank score", icon: "emoji/1f3e6.png", d: "The whole crew in masks, a bank branch on a quiet morning and a driver who knows the alleys.", target: "a bank branch", place: "the west district", rank: 4, members: 6, gear: 5, contacts: 4, reward: [120000, 260000], risk: 0.5, charge: "bank robbery", years: [5, 15], heat: 18, rep: 14 },

    // ------------------------------------------------------------ My Cartel (12)
    { id: "ct01", path: "cartel", name: "Open a new corner", icon: "emoji/1f6b2.png", d: "Put a runner on a corner nobody controls yet and take the first night's take.", target: "an empty corner", place: "the market street", rank: 0, members: 2, gear: 0, contacts: 1, reward: [800, 2000], risk: 0.15, charge: "drug dealing", years: [2, 10], heat: 3, rep: 3 },
    { id: "ct02", path: "cartel", name: "Stash run across town", icon: "emoji/1f4e6.png", d: "Move product from the safe flat to the stash house without stopping for anyone.", target: "a load of product", place: "the ring road", rank: 0, members: 2, gear: 1, contacts: 1, reward: [2500, 6000], risk: 0.19, charge: "drug dealing", years: [2, 10], heat: 4, rep: 3 },
    { id: "ct03", path: "cartel", name: "Corner lookout night", icon: "emoji/1f440.png", d: "Run a corner all night and collect the cash before the morning shift.", target: "a corner crew", place: "the plaza", rank: 0, members: 2, gear: 1, contacts: 0, reward: [1200, 3200], risk: 0.17, charge: "drug dealing", years: [2, 10], heat: 4, rep: 3 },
    { id: "ct04", path: "cartel", name: "Clinic precursor theft", icon: "emoji/1f3e5.png", d: "A clinic keeps the chemicals you need in a back room with one sleepy guard.", target: "a clinic back room", place: "the provincial clinic", rank: 1, members: 3, gear: 1, contacts: 1, reward: [6000, 13000], risk: 0.23, charge: "burglary", years: [1, 5], heat: 5, rep: 4 },
    { id: "ct05", path: "cartel", name: "Take a rival patch", icon: "emoji/1f5fa-fe0f.png", d: "Run a rival's dealers off a patch and move your own people onto it.", target: "a rival patch", place: "the bus terminal", rank: 1, members: 3, gear: 2, contacts: 2, reward: [9000, 19000], risk: 0.29, charge: "extortion", years: [1, 5], heat: 7, rep: 5 },
    { id: "ct06", path: "cartel", name: "Receive a boat drop", icon: "emoji/1f6a4.png", d: "Meet a fast boat at the cove and unload it in under ten minutes.", target: "a boat drop", place: "the cove", rank: 1, members: 3, gear: 2, contacts: 1, reward: [12000, 26000], risk: 0.31, charge: "drug dealing", years: [2, 10], heat: 7, rep: 5 },
    { id: "ct07", path: "cartel", name: "Rob a rival courier", icon: "emoji/1f3ce-fe0f.png", d: "A rival's courier drives the same road every week with a heavy trunk.", target: "a rival courier", place: "the mountain road", rank: 2, members: 4, gear: 3, contacts: 2, reward: [20000, 42000], risk: 0.35, charge: "robbery", years: [2, 8], heat: 9, rep: 7 },
    { id: "ct08", path: "cartel", name: "Tunnel transfer", icon: "emoji/1f6b0.png", d: "Move a load through the border tunnel before the tunnel crew closes the hatches.", target: "a tunnel load", place: "the border tunnel", rank: 2, members: 4, gear: 2, contacts: 3, reward: [30000, 65000], risk: 0.37, charge: "drug dealing", years: [2, 10], heat: 10, rep: 8 },
    { id: "ct09", path: "cartel", name: "Ambush a rival convoy", icon: "emoji/1f697.png", d: "Stop a rival plaza boss's convoy on a narrow bridge and take the cargo.", target: "a rival boss's convoy", place: "the river bridge", rank: 3, members: 5, gear: 4, contacts: 3, reward: [55000, 120000], risk: 0.44, charge: "attempted murder", years: [6, 18], heat: 13, rep: 10 },
    { id: "ct10", path: "cartel", name: "Port shipment hijack", icon: "emoji/1f6a2.png", d: "A container full of product is sitting at the port with a crooked manifest.", target: "a port container", place: "the container yard", rank: 3, members: 5, gear: 3, contacts: 4, reward: [70000, 150000], risk: 0.43, charge: "robbery", years: [2, 8], heat: 13, rep: 10 },
    { id: "ct11", path: "cartel", name: "Break a rival fleet", icon: "emoji/1f6a2.png", d: "Take a rival's boats and the men who run them, and put your flag on the fleet.", target: "a rival smuggling fleet", place: "the marina", rank: 4, members: 6, gear: 4, contacts: 4, reward: [120000, 250000], risk: 0.49, charge: "racketeering", years: [5, 20], heat: 17, rep: 13 },
    { id: "ct12", path: "cartel", name: "Plaza takeover", icon: "emoji/1f451.png", d: "One night to take the plaza, the corners and the road in and out.", target: "the whole plaza", place: "the plaza", rank: 4, members: 7, gear: 5, contacts: 5, reward: [180000, 400000], risk: 0.53, charge: "racketeering", years: [5, 20], heat: 20, rep: 16 },

    // ------------------------------------------------------------ Mafia (12)
    { id: "mf01", path: "mafia", name: "Neighborhood shakedown", icon: "emoji/1f3ea.png", d: "Visit the shops on your block and explain how the arrangement works.", target: "the neighborhood shops", place: "the old block", rank: 0, members: 2, gear: 0, contacts: 1, reward: [600, 1500], risk: 0.13, charge: "extortion", years: [1, 5], heat: 3, rep: 2 },
    { id: "mf02", path: "mafia", name: "Backroom card game", icon: "emoji/1f0cf.png", d: "A private card game in the back of a social club with a cash box on the table.", target: "a backroom card game", place: "the social club", rank: 0, members: 2, gear: 1, contacts: 1, reward: [3000, 7000], risk: 0.21, charge: "robbery", years: [2, 8], heat: 5, rep: 3 },
    { id: "mf03", path: "mafia", name: "Turnpike truck hijack", icon: "emoji/1f69b.png", d: "Run a truck off the turnpike at a rest stop and take the trailer to a quiet lot.", target: "a turnpike truck", place: "the turnpike rest stop", rank: 0, members: 3, gear: 1, contacts: 1, reward: [4000, 9000], risk: 0.23, charge: "robbery", years: [2, 8], heat: 5, rep: 4 },
    { id: "mf04", path: "mafia", name: "Union local squeeze", icon: "emoji/1f3d7-fe0f.png", d: "A union local has a strike fund and a business agent who likes expensive dinners.", target: "a union local", place: "the union hall", rank: 1, members: 3, gear: 1, contacts: 2, reward: [7000, 16000], risk: 0.25, charge: "extortion", years: [1, 5], heat: 6, rep: 4 },
    { id: "mf05", path: "mafia", name: "Collect a bad loan", icon: "emoji/1f4b0.png", d: "Walk into a debtor's office with two men and a clear message.", target: "a reluctant debtor", place: "his office", rank: 1, members: 3, gear: 2, contacts: 1, reward: [5000, 12000], risk: 0.24, charge: "extortion", years: [1, 5], heat: 5, rep: 4 },
    { id: "mf06", path: "mafia", name: "Torch a rival warehouse", icon: "emoji/1f525.png", d: "A rival family's warehouse burns at night with nobody inside.", target: "a rival warehouse", place: "the industrial docks", rank: 1, members: 3, gear: 2, contacts: 2, reward: [8000, 18000], risk: 0.29, charge: "arson", years: [2, 10], heat: 8, rep: 5 },
    { id: "mf07", path: "mafia", name: "Cigarette truck job", icon: "emoji/1f6ac.png", d: "Hijack a truck full of untaxed cigarettes and move it through the family's routes.", target: "a cigarette truck", place: "the service road", rank: 2, members: 4, gear: 2, contacts: 2, reward: [15000, 35000], risk: 0.31, charge: "robbery", years: [2, 8], heat: 8, rep: 6 },
    { id: "mf08", path: "mafia", name: "Jeweler backroom job", icon: "emoji/1f48e.png", d: "The jeweler keeps the good pieces in a safe behind the showroom.", target: "a jeweler's backroom safe", place: "the diamond district", rank: 2, members: 4, gear: 3, contacts: 2, reward: [22000, 48000], risk: 0.35, charge: "robbery", years: [2, 8], heat: 9, rep: 7 },
    { id: "mf09", path: "mafia", name: "Waterfront takeover", icon: "emoji/1f6a2.png", d: "Put the family's men on the docks and charge every crate that moves.", target: "the waterfront docks", place: "the harbor", rank: 3, members: 5, gear: 3, contacts: 3, reward: [40000, 85000], risk: 0.41, charge: "racketeering", years: [5, 20], heat: 12, rep: 9 },
    { id: "mf10", path: "mafia", name: "Casino count room", icon: "emoji/1f3b0.png", d: "The count room runs on Sundays with one guard and a supervisor who owes the family.", target: "a casino count room", place: "the strip", rank: 3, members: 5, gear: 3, contacts: 3, reward: [50000, 110000], risk: 0.43, charge: "robbery", years: [2, 8], heat: 13, rep: 10 },
    { id: "mf11", path: "mafia", name: "Ambush a rival underboss", icon: "emoji/1f3ce-fe0f.png", d: "Catch a rival underboss alone at his club and settle it before his men arrive.", target: "a rival underboss", place: "his club", rank: 4, members: 5, gear: 4, contacts: 3, reward: [90000, 180000], risk: 0.47, charge: "attempted murder", years: [6, 18], heat: 15, rep: 12 },
    { id: "mf12", path: "mafia", name: "Commission contract", icon: "emoji/1f4c7.png", d: "The commission wants a rival family's consigliere gone and has put the contract on the table.", target: "a rival consigliere", place: "his townhouse", rank: 4, members: 6, gear: 5, contacts: 4, reward: [150000, 320000], risk: 0.52, charge: "arranging a contract killing", years: [12, 30], heat: 20, rep: 15 },
  ];

  raw.forEach((c) => {
    c.chargeYears = Array.isArray(c.years) ? c.years : [1, 5];
    c.during = duringPool(c);
    c.req = { rank: c.rank, members: c.members, gear: c.gear, contacts: c.contacts };
    delete c.target;
    delete c.place;
    delete c.rank;
    delete c.members;
    delete c.gear;
    delete c.contacts;
  });

  window.FL_CRIME_CRIMES = raw;
})();
