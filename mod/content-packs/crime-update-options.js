/* Crime Update: faction option lists (Gang Bang, Cartel, Mafia, Police) and safe house upgrades. */
(() => {
  "use strict";
  if (window.FL_CRIME_OPTIONS) return;
  const O = [
    // ------------------------------------------------------------ Gang Bang
    { id: "gb_phone", path: "gang", name: "Buy burner phones", icon: "emoji/1f4f1.png", d: "A box of clean phones keeps the crew talking without leaving a trail.", cost: 500, fx: { contacts: 2 }, once: true },
    { id: "gb_recruit", path: "gang", name: "Recruit a corner soldier", icon: "emoji/1f465.png", d: "Put another body on the block and give the crew one more pair of hands.", cost: 2000, fx: { crew: 1, loyalty: 2 }, once: true },
    { id: "gb_guns", path: "gang", name: "Buy untraceable pistols", icon: "emoji/1f52b.png", d: "No serial numbers, no paper, no names.", cost: 3500, fx: { gear: 1 }, once: true },
    { id: "gb_payoff", path: "gang", name: "Pay off the neighborhood", icon: "emoji/1f4b5.png", d: "Money for the people who see everything and say nothing.", cost: 3000, fx: { attention: -8, evidence: -2 }, once: true },
    { id: "gb_block", path: "gang", name: "Spread money on the block", icon: "emoji/1f3b8.png", d: "A barbecue, some music and a few favors. The block remembers who feeds it.", cost: 1500, fx: { rep: 6, rivalry: -2 }, once: true },
    { id: "gb_bail", path: "gang", name: "Bail out a jailed soldier", icon: "emoji/1f512.png", d: "He kept his mouth shut inside, so you keep your word outside.", cost: 5000, fx: { loyalty: 8, rep: 2 }, once: true },
    { id: "gb_beef", path: "gang", name: "Settle a beef with a rival crew", icon: "emoji/1f91d.png", d: "A meeting, a bottle and a line nobody crosses.", cost: 2500, fx: { rivalry: -10 }, once: true },
    { id: "gb_laylow", path: "gang", name: "Lay low for a month", icon: "emoji/1f6cf-fe0f.png", d: "Stay off the corners and let the street forget your face for a while.", cost: 0, fx: { attention: -6, evidence: -8 }, once: true },
    { id: "gb_party", path: "gang", name: "Throw a block party", icon: "emoji/1f389.png", d: "Loud music, free food and a whole night where nobody thinks about the police.", cost: 6000, fx: { rep: 10, loyalty: 4, attention: 1 }, once: true },
    { id: "gb_lookout", path: "gang", name: "Set up a lookout network", icon: "emoji/1f440.png", d: "Kids on bicycles and old men on stoops become your eyes on every corner.", cost: 4000, fx: { contacts: 3, attention: -2 }, once: true },

    // ------------------------------------------------------------ My Cartel
    { id: "ct_scanner", path: "cartel", name: "Buy police scanners", icon: "emoji/1f4fb.png", d: "You hear the Guardia before the Guardia hears you.", cost: 1200, fx: { contacts: 2, attention: -2 }, once: true },
    { id: "ct_mules", path: "cartel", name: "Hire a mule crew", icon: "emoji/1f465.png", d: "More hands for the routes and more eyes on the road.", cost: 5000, fx: { crew: 1, loyalty: 2 }, once: true },
    { id: "ct_rifles", path: "cartel", name: "Buy military rifles", icon: "emoji/1f52b.png", d: "Old rifles from a depot that keeps bad records.", cost: 8000, fx: { gear: 1 }, once: true },
    { id: "ct_captain", path: "cartel", name: "Bribe a local captain", icon: "emoji/1f46e.png", d: "The captain decides which roads are open this month.", cost: 15000, fx: { attention: -12, evidence: -4 }, once: true },
    { id: "ct_rep", path: "cartel", name: "Grow your plaza reputation", icon: "emoji/1f451.png", d: "A few public gestures and a lot of quiet money.", cost: 4000, fx: { rep: 8, rivalry: 2 }, once: true },
    { id: "ct_bonus", path: "cartel", name: "Pay the crew bonuses", icon: "emoji/1f4b0.png", d: "Loyalty is cheaper when it is paid on time.", cost: 6000, fx: { loyalty: 10 }, once: true },
    { id: "ct_buyoff", path: "cartel", name: "Buy off a rival's man", icon: "emoji/1f91d.png", d: "Every crew has someone who thinks his boss pays too little.", cost: 10000, fx: { rivalry: -12, contacts: 1 }, once: true },
    { id: "ct_ranch", path: "cartel", name: "Lay low on the ranch", icon: "emoji/1f3e1.png", d: "Days by the water, no phones, no meetings, no visitors.", cost: 0, fx: { attention: -6, evidence: -10 }, once: true },
    { id: "ct_leak", path: "cartel", name: "Leak a rival shipment to the cops", icon: "emoji/1f4fb.png", d: "A phone call from a payphone and a rival's load is gone.", cost: 2000, fx: { rivalry: -8, rep: 4, contacts: 1 }, once: true },
    { id: "ct_offshore", path: "cartel", name: "Set up an offshore account", icon: "emoji/1f3e6.png", d: "Paper that makes money look like it came from somewhere else.", cost: 12000, fx: { evidence: -6, wanted: -3, contacts: 2 }, once: true },

    // ------------------------------------------------------------ Mafia
    { id: "mf_tab", path: "mafia", name: "Pay a capo's tab", icon: "emoji/1f37b.png", d: "A favor spent at the right dinner table is worth ten phone calls.", cost: 2000, fx: { contacts: 2 }, once: true },
    { id: "mf_connected", path: "mafia", name: "Bring in a connected guy", icon: "emoji/1f465.png", d: "He knows a guy who knows a guy, and now he knows you.", cost: 6000, fx: { crew: 1, contacts: 1 }, once: true },
    { id: "mf_pistols", path: "mafia", name: "Buy clean pistols", icon: "emoji/1f52b.png", d: "A pawnshop owner in the next county keeps them under the counter.", cost: 5000, fx: { gear: 1 }, once: true },
    { id: "mf_captain", path: "mafia", name: "Fix a precinct captain", icon: "emoji/1f46e.png", d: "The family has paid for his house. This month he pays it back.", cost: 18000, fx: { attention: -12, evidence: -6 }, once: true },
    { id: "mf_dinner", path: "mafia", name: "Host a dinner for the family", icon: "emoji/1f37d-fe0f.png", d: "Long table, good wine and a speech about loyalty nobody will forget.", cost: 8000, fx: { rep: 8, loyalty: 6 }, once: true },
    { id: "mf_legal", path: "mafia", name: "Cover a soldier's legal fees", icon: "emoji/1f3db-fe0f.png", d: "A good lawyer and a promise that his family is looked after.", cost: 9000, fx: { loyalty: 10, rep: 2 }, once: true },
    { id: "mf_peace", path: "mafia", name: "Make peace with a rival family", icon: "emoji/1f91d.png", d: "An old man from the commission agrees to sit in the middle.", cost: 7000, fx: { rivalry: -14 }, once: true },
    { id: "mf_quiet", path: "mafia", name: "Keep off the streets", icon: "emoji/1f3e1.png", d: "A quiet week at home with the curtains closed and the phone off the hook.", cost: 0, fx: { attention: -6, evidence: -8 }, once: true },
    { id: "mf_contract", path: "mafia", name: "Pass a contract to a crew", icon: "emoji/1f4c7.png", d: "Let someone else do the work and keep your own name out of it.", cost: 3000, fx: { contacts: 2, rep: 3, rivalry: 1 }, once: true },
    { id: "mf_shell", path: "mafia", name: "Move the books to a shell company", icon: "emoji/1f4bc.png", d: "Two sets of books, one address in a country that asks no questions.", cost: 15000, fx: { evidence: -10, wanted: -5 }, once: true },

    // ------------------------------------------------------------ Police options
    { id: "pl_patrol", path: "police", name: "Pay a patrolman to look away", icon: "emoji/1f4b5.png", d: "A small envelope for a man who spends his shift in a car.", cost: 1500, fx: { attention: -8, evidence: -2 }, once: true },
    { id: "pl_lawyer", path: "police", name: "Hire a defense attorney", icon: "emoji/1f3db-fe0f.png", d: "A lawyer who reads every report and finds the holes.", cost: 8000, fx: { evidence: -10, wanted: -5 }, once: true },
    { id: "pl_file", path: "police", name: "Lose a file at the precinct", icon: "emoji/1f4c1.png", d: "A clerk owes you a favor and the archive is only paper.", cost: 6000, fx: { evidence: -14, attention: -4 }, once: true },
    { id: "pl_detective", path: "police", name: "Bribe a detective", icon: "emoji/1f575-fe0f.png", d: "The man who decides which cases move gets a reason not to move yours.", cost: 15000, fx: { attention: -12, evidence: -8, wanted: -3 }, once: true },
    { id: "pl_laylow", path: "police", name: "Lay low with the curtains closed", icon: "emoji/1f6cf-fe0f.png", d: "No car, no phone, no street. A few weeks out of sight.", cost: 0, fx: { attention: -10, evidence: -4 }, once: true },
    { id: "pl_leak", path: "police", name: "Point the police at a rival", icon: "emoji/1f4e2.png", d: "A tip about a rival's stash buys you room to breathe.", cost: 1000, fx: { attention: -6, rivalry: -8, rep: 2 }, once: true },
    { id: "pl_informant", path: "police", name: "Hire a police informant", icon: "emoji/1f4f1.png", d: "Someone inside the station who calls you before he calls his boss.", cost: 4000, fx: { contacts: 2, attention: -3 }, once: true },
    { id: "pl_clean", path: "police", name: "Move money to a clean account", icon: "emoji/1f3e6.png", d: "A paper trail that leads somewhere else for a change.", cost: 5000, fx: { evidence: -6, wanted: -4 }, once: true },
    { id: "pl_look", path: "police", name: "Change your look and your plates", icon: "emoji/1f453.png", d: "Different hair, different glasses, different car on the road.", cost: 1200, fx: { attention: -10, evidence: -3, wanted: -2 }, once: true },
    { id: "pl_fixer", path: "police", name: "Put a fixer on retainer", icon: "emoji/1f91d.png", d: "A man who knows which calls to make and which palms to cross.", cost: 7000, fx: { contacts: 3, attention: -5, evidence: -3 }, once: true },
  ];
  const SAFE_UPGRADES = [
    { id: "door", name: "Reinforced steel door", icon: "emoji/1f6aa.png", d: "A door that takes a battering ram and a long time to open.", price: 6000, hide: 2 },
    { id: "panic", name: "Panic room and floor safe", icon: "emoji/1f512.png", d: "A room behind a bookcase and a safe under the concrete.", price: 12000, hide: 3, evidence: 1 },
    { id: "tunnel", name: "Escape tunnel", icon: "emoji/1f573-fe0f.png", d: "A way out under the street when the front door is not an option.", price: 25000, hide: 2, escape: true },
    { id: "cleaner", name: "Cleaner crew on call", icon: "emoji/1f9f9.png", d: "People who arrive after the police leave and make the place look lived in.", price: 15000, hide: 1, evidence: 2 },
    { id: "cameras", name: "Cut the street cameras", icon: "emoji/1f4f9.png", d: "A man with a ladder and a pair of cutters visits every few months.", price: 9000, hide: 1, attention: 1 },
    { id: "garage", name: "Hidden garage", icon: "emoji/1f697.png", d: "A car under a false floor and plates that do not match the paint.", price: 20000, hide: 2, attention: 1 },
    { id: "armory", name: "Basement armory", icon: "emoji/1f52b.png", d: "Locked racks, oiled steel and a door nobody else has a key to.", price: 18000, hide: 1, gear: 1 },
    { id: "offgrid", name: "Off-grid power and jammer", icon: "emoji/1f50c.png", d: "Your own power, your own signal and nothing that talks to the street.", price: 30000, hide: 4, evidence: 1, jam: true },
  ];
  window.FL_CRIME_OPTIONS = { options: O, safeUpgrades: SAFE_UPGRADES };
})();
