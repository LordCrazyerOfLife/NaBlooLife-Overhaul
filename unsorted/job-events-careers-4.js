/* Job events written for one profession, part 4 (job-events-careers-4.js): airports, nightlife, transit, corporate offices,
 * fishery, retail, modeling, medical therapy, performance, fast food, courts, sanitation, church and restaurant work.
 * Needs job-events-adult-1.js (FL_JOBEV.addCareer). Titles must exist in JOB_DATA (checked by dev/job_events_adult_test.js). */
(() => {
  "use strict";
  const J = window.FL_JOBEV;
  if (!J || !J.addCareer) return console.warn("[job-events-careers-4] job-events-adult-1.js is missing");

  // ================================================================== BAGGAGE HANDLER
  J.addCareer(["Baggage Handler"], [
    {
      t: "Sixty Bags Too Many", s: "luggage",
      d: "The flight is weight restricted and the gate wants sixty bags left behind at {emp}.",
      c: [
        ["Pull the bags and tag them for later", { w: 5, he: -2, h: -1 }, "I pulled sixty bags off a weight-restricted flight at {emp}."],
        ["Load them and hope the numbers pass", { w: 3, h: -2 }, "I loaded extra bags on a restricted flight at {emp}.", 0.45, { w: -8, m: -500, h: -3 }, "A plane I overloaded had to return to the gate."],
        ["Radio the supervisor before touching anything", { w: 4, s: 1 }, "I radioed a supervisor about too many bags at {emp}."],
      ],
    },
    {
      t: "Guitar in the Chute", s: "guitar",
      d: "A hard guitar case is coming down the belt at {emp} with fragile stickers all over it and a soft spot in the chute lining.",
      c: [
        ["Stop the belt and carry it by hand", { w: 5, he: -2, h: 1 }, "I stopped a bag belt to carry a guitar case by hand at {emp}."],
        ["Let it ride and hope", { w: 2, he: -3 }, "I let a fragile guitar case ride the bag belt at {emp}."],
        ["Flag it for oversized handling", { w: 4, s: 1 }, "I flagged a guitar case for oversized handling at {emp}."],
      ],
    },
    {
      t: "Bag Never Arrived", s: "luggage", p: "cust",
      d: "A family at the carousel at {emp} is missing a bag with a child's medicine, and {first} is close to panic.",
      c: [
        ["Trace the tag and call the transfer desk", { w: 6, s: 1, h: 1 }, "I traced a lost bag with medicine for a family at {emp}."],
        ["Give them the claim form", { w: 1, h: -1 }, "I handed a family a claim form for a lost bag at {emp}."],
        ["Walk them to the transfer desk yourself", { w: 5, he: -1, h: 2 }, "I walked a family to the transfer desk for a lost bag at {emp}."],
      ],
    },
    {
      t: "Twenty for a Favor", s: "dollar-bill", p: "cust",
      d: "{first} slides you a twenty and asks you to make sure their bag is the first one on the plane.",
      c: [
        ["Take it and tag it priority", { m: 20, w: -2, h: 1 }, "I took cash to prioritize a passenger's bag at {emp}."],
        ["Hand it back and load normally", { w: 3, h: 2 }, "I refused cash to prioritize a bag at {emp}."],
        ["Report the offer to your lead", { w: 2, r: -2, h: 1 }, "I reported a passenger offering cash for bag priority at {emp}."],
      ],
    },
    {
      t: "Wheel Snaps", s: "luggage", p: "cust",
      d: "You lift a heavy suitcase off the belt and one wheel snaps clean off, right in front of {first}.",
      c: [
        ["Write a damage report and apologize", { w: 4, h: 2, m: -20 }, "I filed a damage report for a broken suitcase wheel at {emp}."],
        ["Put it on the carousel and keep moving", { w: -3, h: -1 }, "I loaded a suitcase with a broken wheel at {emp}."],
        ["Offer to pay for the repair yourself", { w: 2, h: 3, m: -80 }, "I paid for a suitcase wheel repair at {emp}."],
      ],
    },
    {
      t: "Crate Too Big", s: "box",
      d: "An oversized crate arrives at {emp} that will not fit the belt and has to go up the cargo door by hand.",
      c: [
        ["Get three people and lift it", { w: 6, he: -4 }, "I hand-loaded an oversized crate at {emp} with three people."],
        ["Refuse until there is a lift", { w: 1, h: 2, r: -2 }, "I refused to lift an oversized crate without equipment at {emp}."],
        ["Push it up the ramp slowly", { w: 4, he: -2 }, "I pushed an oversized crate up a ramp at {emp}.", 0.5, { he: -9, h: -4 }, "An oversized crate slipped and crushed my foot."],
      ],
    },
  ]);

  // ================================================================== BOUNCER / DOORMAN
  J.addCareer(["Bouncer", "Doorman"], [
    {
      t: "Obvious Fake", s: "check-id-sign", p: "cust",
      d: "The ID at {emp} says the kid is thirty, but the photo is a different person and {first} is already laughing.",
      c: [
        ["Turn them away at the rope", { w: 4, h: 1 }, "I turned away a fake ID at {emp}."],
        ["Let them in and take the risk", { w: -3, m: 20, h: -1 }, "I let a fake ID into {emp}.", 0.5, { w: -8, m: -400, h: -3 }, "A minor I let in was caught drinking at {emp}."],
        ["Hold the ID and call the manager", { w: 5, s: 1, r: -2 }, "I held a fake ID and called the manager at {emp}."],
      ],
    },
    {
      t: "Banned Face", s: "man-guard", p: "cust",
      d: "{first} was banned from {emp} last year for fighting and is back at the door with a group of friends.",
      c: [
        ["Remind them and refuse entry", { w: 5, h: 1, r: -2 }, "I refused entry to a banned regular at {emp}."],
        ["Let them in to avoid a scene", { w: -4, h: -1 }, "I let a banned man back into {emp}."],
        ["Call the police before they push in", { w: 3, h: -1, r: -3 }, "I called police on a banned guest at {emp}."],
      ],
    },
    {
      t: "Too Drunk to Enter", s: "cocktail-bar", p: "cust",
      d: "{first} can barely stand and insists they are fine, while their friends promise to watch them.",
      c: [
        ["Refuse entry and call them a cab", { w: 4, h: 3, r: -2 }, "I refused entry to a drunk guest and called a cab at {emp}."],
        ["Let them in with their friends", { w: 1, h: -2 }, "I let a very drunk guest into {emp}.", 0.5, { w: -6, h: -3, m: -200 }, "A drunk guest I admitted fell and hurt themselves at {emp}."],
        ["Sell them water and let them sit outside", { w: 2, h: 2 }, "I gave a drunk guest water and a seat outside {emp}."],
      ],
    },
    {
      t: "Cash to Skip the Line", s: "case-money", p: "cust",
      d: "The line at {emp} is around the block, and {first} offers fifty dollars to walk straight in.",
      c: [
        ["Take the cash and wave them through", { m: 50, w: -2, r: -3, h: 1 }, "I took cash to let a guest skip the line at {emp}."],
        ["Refuse and point to the back", { w: 2, h: 2 }, "I refused cash to skip the line at {emp}."],
        ["Offer a table service price instead", { m: 80, w: 3, s: 1 }, "I sold table service to a guest who wanted to skip the line at {emp}."],
      ],
    },
    {
      t: "Coat Check Wallet", s: "coat", p: "cust",
      d: "A guest at {emp} says their wallet is missing from a coat you took at the door.",
      c: [
        ["Check the coat and the rack with them", { w: 3, h: 1, s: 1 }, "I searched a coat rack with a guest missing a wallet at {emp}."],
        ["Say it was not there when you took it", { w: -2, r: -2, h: -1 }, "I denied a missing wallet from a checked coat at {emp}."],
        ["Offer to cover it if it does not turn up", { w: 4, h: 2, m: -100 }, "I offered to cover a wallet missing from a coat check at {emp}."],
      ],
    },
    {
      t: "Back Door Friends", s: "door", p: "cw",
      d: "{first} from the kitchen keeps letting friends in through the back door at {emp} without paying.",
      c: [
        ["Tell them to stop", { w: 4, r: -2, h: 1 }, "I told a coworker to stop letting friends in the back door at {emp}."],
        ["Let it slide, they are staff", { w: -3, r: 2, h: 1 }, "I let kitchen staff sneak friends into {emp}."],
        ["Report it to the manager", { w: 3, r: -4 }, "I reported back door free entry at {emp}."],
      ],
    },
  ]);

  // ================================================================== DISK JOCKEY
  J.addCareer(["Disk Jockey"], [
    {
      t: "Same Song Again", s: "headphones", p: "cust",
      d: "The same guest has requested the same song four times at {emp}, and the floor groans every time it starts.",
      c: [
        ["Play it and keep the guest happy", { w: 3, h: -1, m: 20 }, "I played a requested song a fourth time at {emp}."],
        ["Say you will play it later", { w: 2, h: 1 }, "I promised to play a request later at {emp}."],
        ["Tell them it is not happening", { w: 2, r: -3, h: -1 }, "I refused a fourth song request at {emp}."],
      ],
    },
    {
      t: "Dead Air", s: "laptop",
      d: "Your laptop freezes mid-set at {emp} and the dance floor stops moving while the screen spins.",
      c: [
        ["Switch to a backup player fast", { w: 7, he: -2 }, "I switched to a backup player when my laptop froze at {emp}."],
        ["Talk to the crowd while it reboots", { w: 4, h: 1 }, "I talked to the crowd while my laptop rebooted at {emp}."],
        ["Ask the venue for their house music", { w: -2, h: 1 }, "I put on house music when my laptop died at {emp}."],
      ],
    },
    {
      t: "Turn It Down", s: "speaker-off",
      d: "The venue manager at {emp} wants the volume down, and the crowd is chanting for it louder.",
      c: [
        ["Trim the volume a little", { w: 3, h: 1, r: -1 }, "I lowered the volume slightly at {emp}."],
        ["Keep it loud for the crowd", { w: 4, h: -1, r: -2 }, "I kept the music loud against a manager's request at {emp}."],
        ["Move the speakers away from the bar", { w: 5, s: 2 }, "I moved speakers to fix a volume complaint at {emp}."],
      ],
    },
    {
      t: "Drink on the Mixer", s: "cocktail-bar", p: "cust",
      d: "A drunk guest trips and a full drink lands across your mixer at {emp}, and the next track is already cued.",
      c: [
        ["Wipe it down and test every channel", { w: 5, he: -1 }, "I cleaned a drink off my mixer mid-set at {emp}."],
        ["Keep playing and hope nothing shorts", { w: 2, h: -2 }, "I kept playing after a drink spilled on my mixer at {emp}.", 0.5, { w: -8, m: -400, h: -3 }, "A spilled drink fried my mixer and the music stopped."],
        ["Hand the guest to security", { w: 3, r: -2, h: 1 }, "I had a drunk guest removed after they spilled on my gear at {emp}."],
      ],
    },
    {
      t: "Floor Won't Move", s: "music-genre-pop",
      d: "The crowd at {emp} stands around the edges and the manager wants you to play the obvious hits.",
      c: [
        ["Play the hits and get them dancing", { w: 6, h: -1, s: -1 }, "I switched to obvious hits when the floor at {emp} would not move."],
        ["Stick to your set and ride it out", { w: -3, h: 1, s: 1 }, "I stuck to my set when a crowd would not dance at {emp}."],
        ["Try one curveball track first", { w: 3, s: 1 }, "I tried a curveball track when the floor at {emp} stalled."],
      ],
    },
    {
      t: "Speeches Running Late", s: "clock", p: "cw",
      d: "The wedding speeches at {emp} are running forty minutes late, and {first} says to start dancing anyway.",
      c: [
        ["Start low and build under the speeches", { w: 5, s: 1 }, "I started quiet music under long wedding speeches at {emp}."],
        ["Wait for the speeches to end", { w: -1, h: 1 }, "I waited out long wedding speeches before playing at {emp}."],
        ["Cut the speeches short over the mic", { w: 3, r: -4, h: -1 }, "I cut wedding speeches short over the mic at {emp}."],
      ],
    },
  ]);

  // ================================================================== BUS DRIVER
  J.addCareer(["Bus Driver", "School Bus Driver"], [
    {
      t: "Detour and a Full Bus", s: "bus",
      d: "A bridge closes without warning, the detour adds twenty minutes, and your bus at {emp} is already full.",
      c: [
        ["Take the detour and keep everyone informed", { w: 5, h: 1, he: -1 }, "I took a detour with a full bus and kept riders informed at {emp}."],
        ["Skip two stops to make up time", { w: 2, h: -2, r: -2 }, "I skipped bus stops to make up time after a detour at {emp}."],
        ["Call dispatch and ask for a second bus", { w: 4, s: 1 }, "I called dispatch for a second bus during a detour at {emp}."],
      ],
    },
    {
      t: "Sick Child on the Route", s: "bus", p: "cust",
      d: "A child at {emp} throws up in the aisle, and {first} is too embarrassed to say where they live.",
      c: [
        ["Stop and clean up with what you have", { w: 4, he: -2, h: 1 }, "I stopped a school bus to clean up after a sick child at {emp}."],
        ["Radio the school and wait", { w: 3, h: 1, r: -1 }, "I radioed a school about a sick child on my route at {emp}."],
        ["Keep driving to the next stop", { w: -2, h: -2 }, "I kept driving with a sick child on my bus at {emp}."],
      ],
    },
    {
      t: "Rowdy Middle Schoolers", s: "bus-stop",
      d: "The back of the bus at {emp} is throwing paper and shouting, and the noise is making your head pound.",
      c: [
        ["Pull over and wait them out", { w: 4, h: 1 }, "I pulled a school bus over until rowdy kids settled at {emp}."],
        ["Threaten to write them up", { w: 3, h: -1 }, "I threatened write-ups for rowdy kids on my bus at {emp}."],
        ["Ignore it and drive", { w: -3, h: -2 }, "I ignored rowdy students on my bus at {emp}.", 0.5, { w: -7, h: -4 }, "Rowdy students on my bus turned into a fight."],
      ],
    },
    {
      t: "New Route Sign-Up", s: "clipboard", p: "cw",
      d: "The new schedule at {emp} is posted, and {first} wants to trade the route nobody wants.",
      c: [
        ["Trade and take the bad route", { w: 2, r: 3, h: -2, m: 40 }, "I traded bus routes with a coworker at {emp}."],
        ["Keep your route", { w: 3, r: -2, h: 1 }, "I kept my bus route in a schedule trade at {emp}."],
        ["Ask the union rep to look at it", { w: 2, s: 1, h: 1 }, "I asked a union rep about a bus route trade at {emp}."],
      ],
    },
    {
      t: "Snow Route", s: "cloud-snow",
      d: "The hill streets at {emp} are iced over and the regular route has three stops on the steepest grade.",
      c: [
        ["Run the snow route and skip the hill stops", { w: 4, h: 2, r: -2 }, "I ran a snow route and skipped icy hill stops at {emp}."],
        ["Chain up and try the hill", { w: 5, he: -3 }, "I chained up and drove a school bus up an icy hill at {emp}."],
        ["Cancel the route", { w: -4, h: 1 }, "I cancelled a bus route because of ice at {emp}."],
      ],
    },
    {
      t: "Wrong Bus", s: "bus-stop", p: "cust",
      d: "A kindergartner at {emp} has ended up on your bus, and {first} is not on the list of names you were given.",
      c: [
        ["Keep the child on board and radio base", { w: 6, h: 2 }, "I kept a lost kindergartner on the bus and radioed base at {emp}."],
        ["Let them off at the next stop", { w: -6, h: -3 }, "I let a lost kindergartner off at the wrong stop at {emp}."],
        ["Drive back to the school", { w: 5, he: -1 }, "I drove a lost kindergartner back to school at {emp}."],
      ],
    },
  ]);

  // ================================================================== ANALYSTS
  J.addCareer(["Business Analyst", "Jr. Business Analyst", "Sr. Business Analyst", "Financial Analyst", "Operations Analyst", "Policy Analyst"], [
    {
      t: "Numbers Won't Reconcile", s: "chart-down",
      d: "The quarterly figures at {emp} are off by four percent and nobody can find where the gap starts.",
      c: [
        ["Rebuild the model from the raw data", { w: 7, he: -3, s: 2 }, "I rebuilt a quarterly model to find a four percent gap at {emp}."],
        ["Plug the gap and explain it later", { w: 1, h: -2 }, "I plugged a quarterly gap at {emp} and explained it later."],
        ["Flag it to your manager", { w: 3, h: 2, s: 1 }, "I flagged a quarterly discrepancy to my manager at {emp}."],
      ],
    },
    {
      t: "Deck by Morning", s: "laptop",
      d: "Your manager at {emp} needs the strategy deck rebuilt for an eight a.m. meeting that was moved up a day.",
      c: [
        ["Stay and rebuild every slide", { w: 8, he: -4, h: -3 }, "I rebuilt a strategy deck overnight at {emp}."],
        ["Cut it to the key five slides", { w: 5, s: 1, h: 1 }, "I cut a strategy deck to five key slides overnight at {emp}."],
        ["Send the old deck with a new summary", { w: 1, h: 1 }, "I sent an old deck with a new summary to a meeting at {emp}."],
      ],
    },
    {
      t: "Unwanted Recommendation", s: "memo", p: "cw",
      d: "Your analysis says the new product line is losing money, but {first} has already promised it to the board.",
      c: [
        ["Present the real numbers", { w: 5, h: 2, r: -3 }, "I presented numbers that contradicted a director at {emp}."],
        ["Soften the conclusion", { w: 2, r: 2, h: -1 }, "I softened a negative recommendation for a director at {emp}."],
        ["Pull the analysis apart until it agrees", { w: -2, s: -2, h: -2 }, "I bent an analysis to support a director's plan at {emp}."],
      ],
    },
    {
      t: "Data Request Flood", s: "file-cabinet",
      d: "Three departments at {emp} all want custom reports by Friday, and each one calls theirs urgent.",
      c: [
        ["Ask each one to rank the request", { w: 5, s: 1, h: 1 }, "I asked three departments to rank data requests at {emp}."],
        ["Do all three badly and fast", { w: 3, he: -3, h: -2 }, "I rushed three custom reports in a week at {emp}."],
        ["Do the one from your boss first", { w: 4, h: -1, r: -2 }, "I prioritized my boss's report over other departments at {emp}."],
      ],
    },
    {
      t: "Intern's Spreadsheet", s: "chart-bar", p: "cw",
      d: "{first} built the spreadsheet behind your presentation, and you spot a formula that has been wrong for weeks.",
      c: [
        ["Fix it and thank them privately", { w: 5, r: 2, h: 1 }, "I fixed an intern's spreadsheet error before a presentation at {emp}."],
        ["Raise it in the meeting", { w: 2, r: -4, h: -1 }, "I raised an intern's spreadsheet error in a meeting at {emp}."],
        ["Present it as is", { w: -5, h: -1 }, "I presented numbers from a broken spreadsheet at {emp}.", 0.5, { w: -10, h: -4 }, "A broken spreadsheet I presented embarrassed the whole team."],
      ],
    },
    {
      t: "The Forecast Flips", s: "chart-up",
      d: "Your forecast at {emp} is suddenly the good news story of the month, though you know the assumptions are shaky.",
      c: [
        ["Add a clear caveat to every slide", { w: 3, s: 2, h: 2 }, "I added caveats to an optimistic forecast at {emp}."],
        ["Enjoy the attention", { w: 5, h: 1 }, "I let an optimistic forecast get plenty of attention at {emp}."],
        ["Rebuild it with worse assumptions", { w: 1, he: -2, s: 1 }, "I rebuilt a forecast with more cautious assumptions at {emp}."],
      ],
    },
  ]);

  // ================================================================== INTERNAL AUDITOR
  J.addCareer(["Internal Auditor", "Jr. Internal Auditor", "Sr. Internal Auditor"], [
    {
      t: "Receipts in a Drawer", s: "receipt",
      d: "A department at {emp} cannot produce receipts for six months of travel spending.",
      c: [
        ["Write up the finding", { w: 5, s: 1, h: -1 }, "I wrote up missing travel receipts at {emp}."],
        ["Give them a week to find the paperwork", { w: 2, h: 1, r: 2 }, "I gave a department a week to find travel receipts at {emp}."],
        ["Quietly accept a summary sheet", { w: -4, h: -1 }, "I accepted a summary sheet for missing receipts at {emp}."],
      ],
    },
    {
      t: "Manager's Expenses", s: "ledger", p: "cw",
      d: "You find a senior manager at {emp} expensing dinners that look a lot like personal meals.",
      c: [
        ["Report it up the chain", { w: 5, h: 2, r: -4 }, "I reported a senior manager's questionable expenses at {emp}."],
        ["Ask the manager directly", { w: 3, r: -2, h: 1 }, "I asked a manager about personal expenses at {emp}."],
        ["Exclude it from the sample", { w: -3, s: -2, h: -2 }, "I excluded a manager's expenses from an audit at {emp}."],
      ],
    },
    {
      t: "Sample Too Small", s: "clipboard",
      d: "You realize the sample size in your audit at {emp} was too small to support the conclusion you already drafted.",
      c: [
        ["Redo the sampling", { w: 5, he: -2, s: 2 }, "I redid an audit sample that was too small at {emp}."],
        ["Keep the conclusion with a note", { w: 2, s: 1, h: -1 }, "I kept an audit conclusion with a sampling caveat at {emp}."],
        ["Submit it and let it ride", { w: -4, h: -1 }, "I submitted an audit based on a weak sample at {emp}."],
      ],
    },
    {
      t: "Pushback from the Floor", s: "clipboard", p: "cw",
      d: "The department you are auditing at {emp} says you have never done their job and {first} makes sure everyone hears it.",
      c: [
        ["Shadow a shift to learn the work", { w: 5, he: -2, s: 2 }, "I shadowed a shift to understand an audit at {emp}."],
        ["Stick to the checklist", { w: 3, h: -1 }, "I kept to the audit checklist despite pushback at {emp}."],
        ["Get defensive and escalate", { w: -2, r: -3, h: -2 }, "I escalated a fight with the department I was auditing at {emp}."],
      ],
    },
    {
      t: "Anonymous Tip", s: "envelope-down",
      d: "An unsigned note on your desk at {emp} claims a warehouse manager is selling inventory on the side.",
      c: [
        ["Start a discreet review", { w: 5, s: 2, h: -1 }, "I started a discreet review after an anonymous tip at {emp}."],
        ["Hand it to your boss and step back", { w: 2, h: 2 }, "I handed an anonymous tip to my boss at {emp}."],
        ["Ignore it, no proof", { w: -3, h: 1 }, "I ignored an anonymous tip about stolen inventory at {emp}."],
      ],
    },
    {
      t: "Report Due Monday", s: "ledger",
      d: "The annual audit report for {emp} is due Monday and two sections are still full of blanks.",
      c: [
        ["Work the weekend", { w: 7, he: -4, h: -2 }, "I worked a weekend to finish an audit report at {emp}."],
        ["Submit the sections that are done", { w: 3, h: 2 }, "I submitted the finished sections of an audit report at {emp}."],
        ["Ask for a two week extension", { w: -1, h: 2 }, "I asked for an extension on an audit report at {emp}."],
      ],
    },
  ]);

  // ================================================================== EXECUTIVES
  J.addCareer(["First Vice President", "Senior Vice President", "Vice President", "Managing Director", "President", "General Manager", "Regional Manager"], [
    {
      t: "Board Wants Cuts", s: "office-building",
      d: "The board tells you to cut ten percent from {emp} before the next earnings call.",
      c: [
        ["Cut staff and take the hit", { w: 6, h: -5, m: 200 }, "I cut staff to hit a ten percent target at {emp}."],
        ["Freeze hiring and cut travel", { w: 4, h: 2, m: 100 }, "I froze hiring and travel to hit a budget target at {emp}."],
        ["Push back on the number", { w: 2, h: 1, s: 1 }, "I pushed back on a board's ten percent cut at {emp}."],
      ],
    },
    {
      t: "The Layoff List", s: "man-suit",
      d: "The list of names for the reduction at {emp} lands on your desk, and one of them has worked there longer than you.",
      c: [
        ["Follow the list exactly", { w: 5, h: -4 }, "I signed off on a layoff list at {emp}."],
        ["Protect the longest-serving name", { w: 2, h: 2, r: 2 }, "I removed a long-serving employee from a layoff list at {emp}."],
        ["Ask HR to find alternatives", { w: 3, h: 1 }, "I asked HR for alternatives to a layoff list at {emp}."],
      ],
    },
    {
      t: "Takeover Rumor", s: "press-conference",
      d: "A rival is quietly buying shares of {emp}, and the rumors are already moving through the office.",
      c: [
        ["Prepare the team for a fight", { w: 6, he: -3, h: -1 }, "I prepared {emp} for a hostile takeover fight."],
        ["Open quiet talks with the rival", { w: 4, m: 300, h: 1 }, "I opened quiet takeover talks for {emp}."],
        ["Say nothing until it is official", { w: -2, h: 2 }, "I stayed silent on takeover rumors at {emp}."],
      ],
    },
    {
      t: "Quarterly Miss", s: "chart-down",
      d: "The quarter at {emp} came in under plan, and the earnings call is in three days.",
      c: [
        ["Own the miss on the call", { w: 5, h: -2, s: 1 }, "I owned a quarterly miss on an earnings call at {emp}."],
        ["Blame the market and the weather", { w: 3, h: -3 }, "I blamed the market for a quarterly miss at {emp}."],
        ["Pull savings forward to close the gap", { w: 6, m: -200, h: -1 }, "I pulled savings forward to close a quarterly gap at {emp}."],
      ],
    },
    {
      t: "Two Successors", s: "handshake", p: "cw",
      d: "Two of your directors at {emp} are both ready for your job, and {first} asks you to pick a side.",
      c: [
        ["Name one and tell the other honestly", { w: 5, h: -2, r: -2 }, "I picked one of two successors at {emp}."],
        ["Keep both in play another year", { w: 3, h: 1, r: -1 }, "I kept two successors competing at {emp}."],
        ["Tell them to sort it out themselves", { w: -3, h: 2 }, "I refused to pick between two successors at {emp}."],
      ],
    },
    {
      t: "Leak in the Press", s: "newspaper-front",
      d: "A private strategy memo from {emp} appears in the press, and the wording could only have come from your floor.",
      c: [
        ["Run an internal investigation", { w: 5, h: -3, s: 1 }, "I investigated a leaked memo at {emp}."],
        ["Get ahead of it with a statement", { w: 4, h: 1 }, "I released a statement after a memo leaked from {emp}."],
        ["Tighten access and say nothing", { w: 1, h: 1, r: -2 }, "I tightened access after a leak at {emp}."],
      ],
    },
    {
      t: "Plant Visit", s: "factory",
      d: "You are visiting a plant at {emp} where the line has been missing targets for six months.",
      c: [
        ["Walk the floor and ask questions", { w: 6, he: -2, s: 2 }, "I walked a struggling plant floor at {emp}."],
        ["Hold a meeting with management only", { w: 2, h: 1 }, "I met plant management only during a visit to {emp}."],
        ["Announce a restructuring on the spot", { w: 4, h: -3 }, "I announced a restructuring during a plant visit at {emp}."],
      ],
    },
    {
      t: "Golden Parachute", s: "vault", p: "cw",
      d: "Your contract at {emp} guarantees a large payout if you are pushed out, and {first} asks if you really plan to use it.",
      c: [
        ["Keep the clause and say so", { w: 3, h: 1, r: -2 }, "I kept a golden parachute clause at {emp}."],
        ["Give it up to stay credible", { w: 4, h: 2, m: -100 }, "I gave up a golden parachute to stay at {emp}."],
        ["Renegotiate for a bigger one", { w: 2, m: 200, r: -3 }, "I renegotiated a bigger exit package at {emp}."],
      ],
    },
  ]);

  // ================================================================== PR / COMMUNICATIONS
  J.addCareer(["Communications Director", "Public Relations Manager", "PR Assistant"], [
    {
      t: "Crisis at Seven", s: "press-conference",
      d: "A product failure at {emp} is on the morning news and reporters are already calling your desk.",
      c: [
        ["Put out a short honest statement", { w: 6, h: 1, s: 1 }, "I released a short honest statement during a crisis at {emp}."],
        ["Say no comment until the facts are in", { w: -2, h: 1 }, "I said no comment during a product crisis at {emp}."],
        ["Blame a supplier in the first statement", { w: 2, h: -3, r: -2 }, "I blamed a supplier in a crisis statement for {emp}."],
      ],
    },
    {
      t: "Reporter with a Source", s: "newspaper-front", p: "cust",
      d: "{first}, a reporter, says they have an internal email from {emp} and offers you a chance to respond before it runs.",
      c: [
        ["Ask to see the email first", { w: 4, s: 2 }, "I asked a reporter to see an internal email before publication."],
        ["Give a careful on-record comment", { w: 5, h: -1 }, "I gave an on-record comment about a leaked email at {emp}."],
        ["Hang up and hope it dies", { w: -5, h: -1 }, "I hung up on a reporter with a leaked email from {emp}."],
      ],
    },
    {
      t: "Award Dinner Speech", s: "mic",
      d: "The CEO at {emp} has to give a speech at an award dinner in two hours, and the draft is four pages of numbers.",
      c: [
        ["Rewrite it into a real speech", { w: 7, he: -2 }, "I rewrote a CEO's award dinner speech at {emp}."],
        ["Cut it to the highlights only", { w: 5, s: 1 }, "I cut a CEO's award speech to highlights at {emp}."],
        ["Leave it, the CEO likes numbers", { w: -2, h: 1 }, "I left a numbers-heavy CEO speech alone at {emp}."],
      ],
    },
    {
      t: "Photo Op Fails", s: "camera",
      d: "The charity photo op at {emp} goes wrong when the CEO refuses to wear the apron and the cameras are already rolling.",
      c: [
        ["Talk the CEO into it quietly", { w: 5, h: 1, r: -1 }, "I talked a CEO into wearing an apron for a photo op at {emp}."],
        ["Move the cameras to the volunteers", { w: 6, s: 2 }, "I moved cameras to volunteers after a failed CEO photo op at {emp}."],
        ["Cancel the press call", { w: -4, h: 1 }, "I cancelled a press call after a failed photo op at {emp}."],
      ],
    },
    {
      t: "Intern's Draft", s: "chat-bubble", p: "cw",
      d: "{first} wrote a press release that calls a recall a product refresh, and it is already queued to go out.",
      c: [
        ["Kill it and rewrite before it sends", { w: 6, r: 1, he: -1 }, "I killed a misleading press release before it sent at {emp}."],
        ["Let it go and correct it later", { w: -4, h: -1 }, "I let a misleading press release go out at {emp}."],
        ["Teach the intern how to fix it", { w: 4, r: 3, s: 1 }, "I taught an intern to fix a misleading press release at {emp}."],
      ],
    },
    {
      t: "Cover Story Offer", s: "newspaper-front", p: "cust",
      d: "A magazine offers {emp} a cover story, but only if you give them access to the CEO's private calendar.",
      c: [
        ["Give limited access and set rules", { w: 5, s: 1, h: -1 }, "I negotiated limited access for a magazine cover story at {emp}."],
        ["Give them everything for the coverage", { w: 4, h: -2, r: -3 }, "I gave a magazine full access for a cover story at {emp}."],
        ["Decline the story", { w: -1, h: 2 }, "I declined a magazine cover story for {emp}."],
      ],
    },
  ]);

  // ================================================================== TRANSLATORS
  J.addCareer(["Translator", "Jr. Translator", "Sr. Translator"], [
    {
      t: "Word With No Equal", s: "translation",
      d: "A contract clause at {emp} has a legal term that has no exact equivalent in the target language.",
      c: [
        ["Translate it with a footnote", { w: 6, s: 2, h: -1 }, "I translated a legal term with a footnote at {emp}."],
        ["Pick the closest term and move on", { w: 3, h: 1 }, "I used the closest legal term in a translation at {emp}."],
        ["Ask the client to define it", { w: 5, s: 1, r: -1 }, "I asked a client to define a legal term before translating."],
      ],
    },
    {
      t: "Three Hundred Pages", s: "book",
      d: "A publisher at {emp} needs three hundred pages translated in two weeks, and the rate is already agreed.",
      c: [
        ["Take it and work every night", { w: 8, he: -5, h: -2, m: 600 }, "I translated three hundred pages in two weeks at {emp}."],
        ["Ask for a longer deadline", { w: 2, h: 2 }, "I asked for more time on a three hundred page translation at {emp}."],
        ["Bring in a second translator", { w: 4, s: 1, m: 300 }, "I split a large translation with a second translator at {emp}."],
      ],
    },
    {
      t: "Speaker Goes Off Script", s: "mic", p: "cw",
      d: "The speaker at {emp} abandons the prepared text and starts telling a long story with three names and a joke.",
      c: [
        ["Keep up in real time as best you can", { w: 5, he: -2, s: 1 }, "I interpreted a speaker who went off script at {emp}."],
        ["Wait and summarize each part", { w: 4, h: 1 }, "I summarized a rambling speech in translation at {emp}."],
        ["Signal the speaker to slow down", { w: 3, r: -2 }, "I signaled a speaker to slow down during interpretation at {emp}."],
      ],
    },
    {
      t: "The Bidding Mistake", s: "scroll",
      d: "You translated a bid document for {emp} and a decimal point moved, which changes the price by a hundred thousand.",
      c: [
        ["Tell the client immediately", { w: 2, h: 3, s: 1 }, "I reported a decimal error in a translated bid at {emp}."],
        ["Fix it quietly before submission", { w: 5, h: -1 }, "I quietly fixed a decimal error in a bid translation at {emp}."],
        ["Wait to see if anyone notices", { w: -6, h: -2 }, "I waited after a decimal error in a bid translation.", 0.5, { w: -12, m: -800, h: -5 }, "A decimal error I hid cost a client a hundred thousand."],
      ],
    },
    {
      t: "Local Joke Fails", s: "flag-fr",
      d: "The slogan you localized for {emp} was funny in the original language and is mildly rude in the new one.",
      c: [
        ["Flag it and propose a new line", { w: 6, s: 2, h: 1 }, "I flagged a slogan that turned rude in translation at {emp}."],
        ["Keep it literal", { w: 1, h: -1 }, "I kept a slogan literal despite a rude translation at {emp}."],
        ["Change it without telling the client", { w: -3, h: 1 }, "I changed a slogan in translation without telling the client."],
      ],
    },
    {
      t: "Medical Interpreter Call", s: "stethoscope", p: "cust",
      d: "You are interpreting for a patient at {emp} and {first} asks you to leave out the diagnosis so the family will not worry.",
      c: [
        ["Interpret everything as said", { w: 5, h: 1, s: 1 }, "I interpreted a full diagnosis for a patient at {emp}."],
        ["Follow the family's request", { w: -3, h: -1 }, "I left out part of a diagnosis at a family's request."],
        ["Ask the doctor to explain it to the family", { w: 4, h: 2 }, "I asked a doctor to explain a diagnosis to the family at {emp}."],
      ],
    },
  ]);

  // ================================================================== MOBILE DEV / IT SUPPORT / PRODUCT TESTER
  J.addCareer(["Mobile App Developer", "Technical Support Specialist", "IT Support", "Product Tester"], [
    {
      t: "Crash on Launch Day", s: "iphone-arrow",
      d: "The app you built at {emp} crashes on older phones the morning it goes live.",
      c: [
        ["Push a hotfix within the hour", { w: 8, he: -4, h: -2 }, "I pushed a hotfix after a launch day crash at {emp}."],
        ["Roll back to the old build", { w: 3, h: 2, s: 1 }, "I rolled back an app after a launch day crash at {emp}."],
        ["Tell users to update their phones", { w: -5, h: -2 }, "I blamed old phones for an app crash at {emp}."],
      ],
    },
    {
      t: "Bug Report by Voicemail", s: "telephone-black", p: "cust",
      d: "{first} leaves a five minute voicemail describing a bug in a way nobody on the team can reproduce.",
      c: [
        ["Call back and walk through it", { w: 5, he: -1, h: 1 }, "I called back a user to reproduce a bug at {emp}."],
        ["Close it as cannot reproduce", { w: -3, h: 1 }, "I closed a vague bug report at {emp}."],
        ["Add logging and ask them to try again", { w: 6, s: 2 }, "I added logging to catch a bug reported by phone at {emp}."],
      ],
    },
    {
      t: "Testing the Launch Build", s: "joystick",
      d: "You are testing the release build at {emp} and find a save file corruption bug two days before launch.",
      c: [
        ["Block the release and report it", { w: 6, h: 2, r: -3 }, "I blocked a release over a save corruption bug at {emp}."],
        ["Log it and let the team decide", { w: 3, h: 1 }, "I logged a save corruption bug before launch at {emp}."],
        ["Stay quiet, it is rare", { w: -6, h: -2 }, "I stayed quiet about a save corruption bug at {emp}.", 0.4, { w: -12, m: -500, h: -5 }, "A corruption bug I ignored ruined players' saves at launch."],
      ],
    },
    {
      t: "Password Reset Line", s: "keyboard",
      d: "Your whole shift at {emp} is password resets, and the tenth caller of the hour is furious before you say a word.",
      c: [
        ["Stay patient and walk them through it", { w: 5, h: 2, he: -1 }, "I stayed patient through a day of password resets at {emp}."],
        ["Read the script and move on", { w: 3, h: -1 }, "I read the password reset script at {emp}."],
        ["Transfer them to someone else", { w: -1, h: 1, r: -2 }, "I transferred a furious password reset caller at {emp}."],
      ],
    },
    {
      t: "Server Room Alarm", s: "mainframe",
      d: "The server room at {emp} is running hot at two in the morning and the alarm is going to your phone.",
      c: [
        ["Drive in and check it", { w: 7, he: -3, m: 100 }, "I drove in at two in the morning for a hot server room at {emp}."],
        ["Remote in and shut down what you can", { w: 4, s: 2, h: 1 }, "I remotely shut down servers after overheating at {emp}."],
        ["Wait until morning", { w: -5, h: 2 }, "I waited until morning to deal with a server room alarm at {emp}."],
      ],
    },
    {
      t: "Sprint Scope Creep", s: "laptop", p: "cw",
      d: "{first} keeps adding small features to the sprint at {emp}, and the release date has not moved.",
      c: [
        ["Say no and protect the scope", { w: 4, h: 1, r: -2 }, "I refused extra features in a sprint at {emp}."],
        ["Take the features and crunch", { w: 6, he: -4, h: -3 }, "I took extra sprint work and crunched at {emp}."],
        ["Move the release date", { w: 3, s: 1, h: 1 }, "I moved a release date after scope creep at {emp}."],
      ],
    },
  ]);

  // ================================================================== FACTORY / JANITOR / INSPECTOR
  J.addCareer(["Factory Worker", "Janitor", "Inspector"], [
    {
      t: "Line Speed-Up", s: "factory",
      d: "Management at {emp} speeds up the line again, and the woman next to you is already working through her break.",
      c: [
        ["Keep the pace and skip breaks too", { w: 6, he: -4, h: -3 }, "I kept a faster factory line pace and skipped breaks at {emp}."],
        ["Slow down to a safe pace", { w: -3, h: 2, r: -1 }, "I slowed a factory line to a safe pace at {emp}."],
        ["Ask for a relief worker", { w: 3, s: 1, h: 1 }, "I asked for a relief worker on a sped-up line at {emp}."],
      ],
    },
    {
      t: "Bad Batch", s: "gear",
      d: "You spot a batch at {emp} with a defect that will pass the eye test but fail in use.",
      c: [
        ["Stop the line and report it", { w: 6, h: 2, r: -2 }, "I stopped a factory line over a defective batch at {emp}."],
        ["Tag it and keep running", { w: 3, s: 1 }, "I tagged a defective batch and kept the line running at {emp}."],
        ["Let it ship", { w: -6, h: -2 }, "I let a defective batch ship from {emp}.", 0.4, { w: -12, m: -600, h: -4 }, "A defective batch I passed was recalled from {emp}."],
      ],
    },
    {
      t: "Graveyard Shift Spill", s: "broom",
      d: "A chemical drum tips over on the graveyard shift at {emp} and the only other person on the floor has gone to lunch.",
      c: [
        ["Read the label and contain it", { w: 5, he: -3, s: 2 }, "I contained a chemical spill on the night shift at {emp}."],
        ["Hose it into the drain", { w: 1, he: -6, h: -2 }, "I hosed a chemical spill into a drain at {emp}."],
        ["Evacuate and call the safety line", { w: 3, h: 2 }, "I evacuated a floor after a chemical spill at {emp}."],
      ],
    },
    {
      t: "Rusted Guardrail", s: "safety-vest",
      d: "The guardrail around the conveyor at {emp} is rusted through where the bolts meet the floor.",
      c: [
        ["Write it up and refuse to work there", { w: 3, h: 2 }, "I wrote up a rusted conveyor guardrail at {emp}."],
        ["Bolt a patch over it", { w: 4, he: -2 }, "I bolted a patch over a rusted guardrail at {emp}."],
        ["Keep working, it has held so far", { w: 2, he: -3 }, "I kept working beside a rusted guardrail at {emp}.", 0.5, { he: -12, h: -6, w: -3 }, "A rusted guardrail gave way and I fell at work."],
      ],
    },
    {
      t: "Inspector's Bad Day", s: "clipboard", p: "cw",
      d: "An inspector at {emp} is writing up every tiny thing today, and {first} asks you to keep your mouth shut about the real problems.",
      c: [
        ["Tell the inspector the truth", { w: 5, h: 2, r: -4 }, "I told an inspector the truth about problems at {emp}."],
        ["Keep quiet and hope it passes", { w: -3, h: -2 }, "I stayed quiet during a tough inspection at {emp}."],
        ["Fix what can be fixed while they walk", { w: 4, s: 1, he: -2 }, "I fixed problems during an inspection at {emp}."],
      ],
    },
    {
      t: "Overtime or Else", s: "clock",
      d: "Your supervisor at {emp} says anyone who refuses Saturday overtime will be first on the next layoff list.",
      c: [
        ["Work every Saturday", { w: 6, he: -4, h: -3, m: 400 }, "I worked Saturdays under a layoff threat at {emp}."],
        ["Refuse and take the risk", { w: -4, h: 3 }, "I refused forced Saturday overtime at {emp}."],
        ["Ask the union steward about it", { w: 2, s: 1, h: 2, r: -2 }, "I asked a union steward about forced overtime at {emp}."],
      ],
    },
  ]);

  // ================================================================== FRONT DESK / ADMIN
  J.addCareer(["Receptionist", "Secretary", "Office Assistant", "Hotel Front Desk Clerk"], [
    {
      t: "No Room at Check-In", s: "office-building", p: "cust",
      d: "{first} arrives at {emp} with a reservation that the system says does not exist, and the hotel is full.",
      c: [
        ["Find them a room at a partner hotel", { w: 5, m: -150, h: 2 }, "I moved a guest to a partner hotel when {emp} was full."],
        ["Offer a refund and an apology", { w: -2, h: 1 }, "I refunded a guest with a lost reservation at {emp}."],
        ["Say the system is right and turn them away", { w: -6, h: -3 }, "I turned away a guest with a lost reservation at {emp}."],
      ],
    },
    {
      t: "Angry Visitor", s: "telephone-black", p: "cust",
      d: "{first} has been waiting in the lobby at {emp} for forty minutes and starts shouting at you about it.",
      c: [
        ["Stay calm and find out what they need", { w: 5, h: 1, he: -1 }, "I calmed an angry visitor waiting in a lobby at {emp}."],
        ["Call security", { w: 3, h: -1, r: -3 }, "I called security on an angry visitor at {emp}."],
        ["Shout back", { w: -5, h: -3 }, "I shouted back at an angry visitor at {emp}."],
      ],
    },
    {
      t: "Double Booked Meeting", s: "calendar-flip",
      d: "Two directors at {emp} have the same conference room at ten, and both are already walking down the hall.",
      c: [
        ["Move the smaller meeting to a side room", { w: 4, s: 1, h: 1 }, "I moved a double booked meeting at {emp}."],
        ["Tell them to share the room", { w: -2, h: -1 }, "I told two directors to share a meeting room at {emp}."],
        ["Let them fight it out", { w: -4, h: -2 }, "I let two directors fight over a meeting room at {emp}."],
      ],
    },
    {
      t: "Package Signed For", s: "box", p: "cw",
      d: "A courier at {emp} leaves a package with {first} at the front desk, and by afternoon nobody can find it.",
      c: [
        ["Search every desk and log it", { w: 4, s: 1 }, "I searched a whole office for a missing package at {emp}."],
        ["Tell the courier it never arrived", { w: -3, h: -1 }, "I told a courier a package never arrived at {emp}."],
        ["Offer to replace what was inside", { w: 2, h: 2, m: -80 }, "I offered to replace a lost office package at {emp}."],
      ],
    },
    {
      t: "Executive's Coffee Order", s: "coffee-togo", p: "cw",
      d: "{first} wants you to walk across the street for a very specific coffee order in the middle of a busy morning.",
      c: [
        ["Go, but make them wait for the phones", { w: 2, h: 1, r: 2 }, "I fetched coffee for an executive during a busy morning at {emp}."],
        ["Say you cannot leave the desk", { w: 3, h: -1, r: -2 }, "I refused to leave the front desk for a coffee run at {emp}."],
        ["Order it and pay with petty cash", { w: 4, m: -10 }, "I ordered an executive's coffee to the office at {emp}."],
      ],
    },
    {
      t: "Guest's Secret", s: "key", p: "cust",
      d: "{first}, a guest at {emp}, asks you not to tell anyone they checked in, then leaves without explaining.",
      c: [
        ["Keep it private like any guest", { w: 3, h: 1 }, "I kept a guest's check-in private at {emp}."],
        ["Tell your manager quietly", { w: 4, s: 1, h: 1, r: -1 }, "I quietly told a manager about a secretive guest at {emp}."],
        ["Tell the front desk crew for a laugh", { w: -5, h: -2, r: -3 }, "I told coworkers about a secretive hotel guest at {emp}."],
      ],
    },
  ]);

  // ================================================================== BOOKKEEPER
  J.addCareer(["Bookkeeper"], [
    {
      t: "The Books Don't Balance", s: "ledger",
      d: "The books at {emp} are off by two hundred dollars and have been for three months.",
      c: [
        ["Go line by line until you find it", { w: 6, he: -2, s: 2 }, "I found a two hundred dollar bookkeeping error at {emp}."],
        ["Post it to a miscellaneous account", { w: 1, h: 1 }, "I posted a bookkeeping gap to a miscellaneous account at {emp}."],
        ["Leave it for the accountant to find", { w: -3, h: 2 }, "I left a bookkeeping gap for the accountant at {emp}."],
      ],
    },
    {
      t: "Client's Cash Payments", s: "receipt", p: "cust",
      d: "{first} asks you to leave some cash sales off the books at {emp} to keep the tax bill down.",
      c: [
        ["Refuse and explain the risk", { w: 2, h: 3, r: -2 }, "I refused to leave cash sales off the books at {emp}."],
        ["Do it because they sign your check", { w: 3, h: -4 }, "I hid cash sales for a client at {emp}.", 0.5, { w: -10, m: -800, h: -5 }, "A client's hidden cash sales were caught in an audit and I was blamed."],
        ["Suggest a legal deduction instead", { w: 4, s: 2, h: 1 }, "I found a legal deduction for a client at {emp}."],
      ],
    },
    {
      t: "Late Invoices", s: "dollar-bill",
      d: "A stack of invoices at {emp} has never been sent, and three clients are now sixty days overdue.",
      c: [
        ["Send them all today with a note", { w: 5, s: 1, h: -1 }, "I sent a stack of overdue invoices at {emp}."],
        ["Call each client personally", { w: 4, h: 1, m: 300 }, "I called three overdue clients for {emp}."],
        ["Write them off", { w: -4, h: 2, m: -400 }, "I wrote off overdue invoices at {emp}."],
      ],
    },
    {
      t: "Audit Visit", s: "file-cabinet",
      d: "The tax office is auditing {emp} in a week and the filing cabinet is missing a whole quarter.",
      c: [
        ["Rebuild the quarter from bank records", { w: 8, he: -4, s: 2 }, "I rebuilt a missing quarter of records before an audit at {emp}."],
        ["Tell the owner the truth now", { w: 3, h: 2 }, "I told an owner a quarter of records was missing before an audit."],
        ["Hope they do not ask for it", { w: -5, h: -2 }, "I hoped an auditor would not ask for missing records at {emp}."],
      ],
    },
    {
      t: "Software Worth It", s: "ledger",
      d: "The owner of {emp} wants to keep doing payroll by hand even though the business has doubled.",
      c: [
        ["Set up proper software", { m: -250, w: 6, he: -2, s: 2 }, "I set up bookkeeping software for a growing business at {emp}."],
        ["Keep doing it by hand", { w: 2, he: -3, h: -1 }, "I kept a doubling business on handwritten payroll at {emp}."],
        ["Hire a part-time clerk", { m: -400, w: 5, h: 2 }, "I hired a part-time clerk for a growing business at {emp}."],
      ],
    },
    {
      t: "Found the Error", s: "pen",
      d: "You discover a two thousand dollar error at {emp} that is in the client's favor, and nobody else knows.",
      c: [
        ["Tell the client and correct it", { w: 4, h: 3, m: -100 }, "I corrected a two thousand dollar error in a client's favor at {emp}."],
        ["Leave it, it is their accountant's job", { w: -2, h: 1 }, "I left an error in a client's favor at {emp}."],
        ["Mention it next quarter", { w: 1, h: 1 }, "I put off telling a client about a two thousand dollar error at {emp}."],
      ],
    },
  ]);

  // ================================================================== RESIDENT ASSISTANT
  J.addCareer(["Resident Assistant"], [
    {
      t: "Two in the Morning Fire Alarm", s: "alarm-clock",
      d: "The dorm fire alarm at {emp} goes off at two in the morning, and it is raining and cold outside.",
      c: [
        ["Get everyone out and count heads", { w: 7, he: -3, h: -2 }, "I evacuated a dorm during a two a.m. fire alarm at {emp}."],
        ["Check if it is a false alarm first", { w: -2, h: -1 }, "I checked a fire alarm before evacuating a dorm at {emp}."],
        ["Call the fire department and wait", { w: 4, s: 1, h: 1 }, "I called the fire department for a dorm alarm at {emp}."],
      ],
    },
    {
      t: "Roommate War", s: "users", p: "cust",
      d: "Two roommates at {emp} demand a room change because one of them has not slept in three weeks.",
      c: [
        ["Mediate a written agreement", { w: 5, h: 2, he: -1 }, "I mediated a roommate dispute in a dorm at {emp}."],
        ["Move one of them out", { w: 3, h: 1, r: -2 }, "I moved a student out of a dorm room at {emp}."],
        ["Tell them to deal with it", { w: -4, h: -2 }, "I refused to help two feuding roommates at {emp}."],
      ],
    },
    {
      t: "Drunk Freshman", s: "pill", p: "cust",
      d: "You find a freshman at {emp} passed out in the bathroom, and their friends are begging you not to call an ambulance.",
      c: [
        ["Call the ambulance anyway", { w: 5, h: 2, r: -2 }, "I called an ambulance for a passed out freshman at {emp}."],
        ["Put them to bed and watch them", { w: -3, he: -4, h: -2 }, "I put a very drunk freshman to bed instead of calling for help at {emp}.", 0.5, { he: -12, h: -6, w: -6 }, "A drunk freshman I did not send to hospital got much worse."],
        ["Call their resident director", { w: 4, s: 1, h: 1 }, "I called a resident director about a drunk freshman at {emp}."],
      ],
    },
    {
      t: "Bathroom Flood", s: "toilet",
      d: "A toilet on your floor at {emp} overflows at midnight and water is running under three doors.",
      c: [
        ["Shut the water off and mop", { w: 6, he: -3, h: -1 }, "I shut off and mopped a dorm bathroom flood at {emp}."],
        ["Call maintenance and wait", { w: 2, h: 1 }, "I called maintenance for a flooding dorm bathroom at {emp}."],
        ["Knock on doors and warn everyone", { w: 4, h: 2 }, "I warned a dorm floor about a bathroom flood at {emp}."],
      ],
    },
    {
      t: "Quiet Hours Party", s: "music-genre-rap", p: "cw",
      d: "{first} on your floor is throwing a party during finals week and says you were cool about it last semester.",
      c: [
        ["Shut it down and write it up", { w: 4, h: -1, r: -3 }, "I shut down a finals week dorm party at {emp}."],
        ["Ask them to keep it quiet", { w: 2, h: 2, r: 1 }, "I asked a dorm party to keep it quiet during finals at {emp}."],
        ["Let it run until the RA above complains", { w: -5, h: 1 }, "I let a finals week dorm party run at {emp}."],
      ],
    },
    {
      t: "Broken Elevator", s: "warning",
      d: "The elevator at {emp} is broken, and a student on crutches lives on the fifth floor.",
      c: [
        ["Carry their things up for them", { w: 3, he: -3, h: 3 }, "I carried a student's things up five floors at {emp}."],
        ["Push housing for a ground floor room", { w: 5, s: 1, h: 2 }, "I pushed housing for a ground floor room at {emp}."],
        ["Tell them to use the stairs", { w: -3, h: -2 }, "I told a student on crutches to use the stairs at {emp}."],
      ],
    },
  ]);

  // ================================================================== SOCIAL MEDIA MANAGER
  J.addCareer(["Social Media Manager"], [
    {
      t: "Post Goes Wrong", s: "social-twitter",
      d: "A joke scheduled for {emp} goes live the same morning as a serious company announcement.",
      c: [
        ["Delete it and post an apology", { w: 4, h: 1, s: 1 }, "I deleted and apologized for a badly timed post at {emp}."],
        ["Leave it and hope it reads as a joke", { w: -4, h: -2 }, "I left a badly timed company joke online at {emp}."],
        ["Turn it into a serious follow-up", { w: 5, s: 2, h: 1 }, "I followed a badly timed post with a serious message at {emp}."],
      ],
    },
    {
      t: "Influencer Deal", s: "social-instagram", p: "cust",
      d: "{first}, an influencer, will promote {emp} for a fee, but their last three sponsors all had scandals.",
      c: [
        ["Sign them anyway", { m: -300, w: 5, h: -2 }, "I signed a risky influencer for {emp}.", 0.5, { w: -9, m: -500, h: -4 }, "The influencer I signed for {emp} caused a scandal."],
        ["Do a background check first", { w: 4, s: 2, m: -50 }, "I background checked an influencer before a deal at {emp}."],
        ["Pass and grow the account organically", { w: 2, h: 2, s: 1 }, "I passed on an influencer deal for {emp}."],
      ],
    },
    {
      t: "Comment Storm", s: "chat-bubble",
      d: "A product complaint at {emp} turns into hundreds of angry comments overnight.",
      c: [
        ["Reply to as many as you can personally", { w: 5, he: -3, h: 1 }, "I replied to angry comments overnight for {emp}."],
        ["Post one calm statement", { w: 4, s: 1, h: 2 }, "I posted one calm statement after a comment storm at {emp}."],
        ["Turn off comments", { w: -3, h: 2 }, "I turned off comments during a storm at {emp}."],
      ],
    },
    {
      t: "Unpaid Photo Shoot", s: "camera", p: "cw",
      d: "{first} wants you to model for a photo shoot at {emp} because the budget has no room for anyone else.",
      c: [
        ["Do it, it is your own company", { w: 4, he: -2, h: 1 }, "I modeled for {emp}'s photo shoot to save the budget."],
        ["Find a student photographer", { w: 4, s: 1, m: -80 }, "I found a student photographer for {emp}."],
        ["Refuse, it is not your job", { w: -1, h: 2, r: -2 }, "I refused to model for a company shoot at {emp}."],
      ],
    },
    {
      t: "Follower Numbers", s: "chart-up",
      d: "The boss at {emp} asks why the follower count dropped this week and wants daily reports until it recovers.",
      c: [
        ["Explain the algorithm honestly", { w: 4, s: 2, h: 1 }, "I explained follower drops to a boss at {emp}."],
        ["Buy followers to show a quick jump", { m: -200, w: 2, h: -3 }, "I bought followers for {emp}.", 0.5, { w: -8, h: -4 }, "Bought followers got {emp} flagged and the account restricted."],
        ["Post more and work the weekend", { w: 5, he: -3, h: -2 }, "I worked the weekend to lift follower numbers at {emp}."],
      ],
    },
    {
      t: "Old Post Resurfaces", s: "social-facebook",
      d: "A ten-year-old post from the CEO at {emp} resurfaces and people are screenshotting it everywhere.",
      c: [
        ["Draft a sincere response with the CEO", { w: 6, s: 1, h: 1 }, "I drafted a sincere response to an old CEO post at {emp}."],
        ["Ignore it until it blows over", { w: -3, h: 1 }, "I ignored an old CEO post resurfacing at {emp}."],
        ["Delete every old post", { w: 2, h: -2 }, "I deleted old company posts after one resurfaced at {emp}."],
      ],
    },
  ]);

  // ================================================================== FISHERY
  J.addCareer(["Captain (Fishery)", "Crab Fisherman", "Deck Boss (Fishery)", "Deck Hand (Fishery)", "Engineer (Fishery)", "Fisherman", "Greenhorn (Fishery)"], [
    {
      t: "Storm and a Short Quota", s: "boat", p: "cw",
      d: "A squall line is coming and the season quota is not filled, and {first} wants one more string of pots.",
      c: [
        ["Haul the last string", { w: 8, he: -6, h: -3, m: 800 }, "I hauled the last crab pots ahead of a storm at {emp}."],
        ["Head in before the squall", { w: -4, h: 3, m: -300 }, "I cut a fishing trip short for a storm at {emp}."],
        ["Send two hands out and wait in the lee", { w: 4, he: -3, m: 400 }, "I sent two hands to finish pots before a storm at {emp}."],
      ],
    },
    {
      t: "Man Overboard", s: "anchor",
      d: "A greenhorn slips on the wet deck at {emp} and goes into water that is only a few degrees above freezing.",
      c: [
        ["Throw the ring and haul him in", { w: 9, he: -3, h: -2 }, "I hauled a greenhorn out of freezing water at {emp}."],
        ["Turn the boat and circle back", { w: 5, he: -2, s: 1 }, "I turned a fishing boat around for a man overboard at {emp}."],
        ["Radio the coast guard and keep hauling", { w: -4, h: -3 }, "I radioed the coast guard and kept hauling pots at {emp}."],
      ],
    },
    {
      t: "Engine Dies in Rough Water", s: "gear", p: "cw",
      d: "The main engine at {emp} coughs and dies with a following sea pushing the boat toward the rocks, and {first} is already below.",
      c: [
        ["Go below and help fix it", { w: 8, he: -4 }, "I fixed a dead engine in rough water at {emp}."],
        ["Drop anchor and call for a tow", { w: 3, m: -500, h: 1 }, "I anchored and called for a tow when an engine died at {emp}."],
        ["Steer with the auxiliary and ride it out", { w: 5, s: 1, he: -2 }, "I steered a fishing boat on auxiliary power at {emp}."],
      ],
    },
    {
      t: "Buyer Cuts the Price", s: "fish-yellow", p: "cust",
      d: "The buyer at the dock cuts the price per pound by a third after the boat is already loaded at {emp}.",
      c: [
        ["Take the price and unload", { w: 1, m: 400, h: -1 }, "I accepted a cut price for a loaded fishing boat at {emp}."],
        ["Call other buyers before unloading", { w: 4, s: 1, m: 700 }, "I called other buyers when mine cut the price at {emp}."],
        ["Turn back out and find another dock", { w: -3, he: -2, m: 200 }, "I left a dock after a price cut at {emp}."],
      ],
    },
    {
      t: "Greenhorn Can't Work", s: "face-green", p: "cw",
      d: "{first}, a greenhorn, is seasick on the first day and the deck boss wants him off the boat at the next port.",
      c: [
        ["Keep him busy and let him adjust", { w: 3, h: 1, r: 3 }, "I kept a seasick greenhorn working his first day at {emp}."],
        ["Put him off at the next port", { w: 4, r: -3, h: -1 }, "I put a seasick greenhorn off at the next port."],
        ["Let him rest and take his watch", { w: 2, he: -2, r: 2 }, "I covered a seasick greenhorn's watch at {emp}."],
      ],
    },
    {
      t: "Crew Wants a Bigger Cut", s: "dollar-bill", p: "cw",
      d: "The crew at {emp} says their share is too small for the season and {first} speaks for all of them.",
      c: [
        ["Give them a bigger crew share", { m: -400, w: 4, r: 4, h: 1 }, "I raised crew shares on a fishing boat at {emp}."],
        ["Hold the share and explain the costs", { w: 3, r: -2 }, "I held crew shares and explained boat costs at {emp}."],
        ["Threaten to replace them next trip", { w: 2, r: -4, h: -1 }, "I threatened to replace a fishing crew at {emp}."],
      ],
    },
    {
      t: "Tangled Prop", s: "outdoor-crab",
      d: "A crab pot line wraps around the prop at {emp} in deep water, and the engine stalls every time it turns.",
      c: [
        ["Dive and cut it free", { w: 7, he: -5, h: -2 }, "I dove to cut a crab pot line off a prop at {emp}."],
        ["Cut the line from the surface with a hook", { w: 4, he: -2, s: 1 }, "I cut a tangled crab line with a hook at {emp}."],
        ["Limp back in on one engine", { w: -2, m: -150, h: 1 }, "I limped a fishing boat back on one engine at {emp}."],
      ],
    },
    {
      t: "Season Ends Early", s: "clipboard",
      d: "The season closes at midnight and {emp} is one last haul short of paying the crew.",
      c: [
        ["Haul through the night", { w: 7, he: -5, m: 600, h: -2 }, "I hauled pots through the last night of the season at {emp}."],
        ["Respect the closure and dock", { w: 3, h: 3, m: -200 }, "I docked at the season closure instead of one last haul."],
        ["Haul one set past the line and hide it", { w: 2, m: 400, h: -3 }, "I hauled a set past the season closure at {emp}.", 0.4, { w: -12, m: -900, h: -5 }, "I was caught fishing past the season closure."],
      ],
    },
  ]);

  // ================================================================== FISH MONGER
  J.addCareer(["Fish Monger"], [
    {
      t: "Eyes Cloudy", s: "outdoor-salmon",
      d: "The salmon at {emp} has gone dull and soft, and the morning rush is starting.",
      c: [
        ["Pull it from the case", { w: 3, h: 2, m: -80 }, "I pulled dull salmon from the case at {emp}."],
        ["Sell it cheap as a special", { w: 1, m: 90, he: -1 }, "I sold older salmon as a special at {emp}."],
        ["Rinse it and put it back out", { w: -3, he: -4, h: -1 }, "I put dull salmon back out at {emp}.", 0.5, { w: -7, m: -250, h: -3 }, "A customer got sick from old salmon I put back out."],
      ],
    },
    {
      t: "Live Crab Escape", s: "crab",
      d: "A crate of live crab tips over behind the counter at {emp} and they are moving fast.",
      c: [
        ["Grab them all before they reach the drain", { w: 5, he: -2, h: -1 }, "I caught live crabs loose in a fish market at {emp}."],
        ["Laugh and leave a couple", { w: -2, h: 1 }, "I left escaped crabs loose in a fish market at {emp}."],
        ["Call the whole staff to corral them", { w: 4, he: -1 }, "I got the staff to corral live crabs at {emp}."],
      ],
    },
    {
      t: "Customer Wants It Boned", s: "knife", p: "cust",
      d: "{first} wants a whole fish boned and filleted at {emp} during the busiest ten minutes of the day.",
      c: [
        ["Do it properly and let the line wait", { w: 4, h: 1, r: -1 }, "I fully boned a fish during a rush at {emp}."],
        ["Do it fast and lose some meat", { w: 3, m: -20 }, "I rushed a fish fillet during the morning rush at {emp}."],
        ["Tell them to come back later", { w: -2, h: 1 }, "I told a customer to come back for a boned fish at {emp}."],
      ],
    },
    {
      t: "Display Looks Thin", s: "outdoor-flounder",
      d: "The flounder display at {emp} is half empty and the owner wants it filled with ice and a few fish at the front.",
      c: [
        ["Let it look full on the surface", { w: 3, m: 100, h: -1 }, "I dressed a thin flounder display at {emp}."],
        ["Buy more fish from a rival", { w: 2, m: -150, h: 2 }, "I bought extra fish to fill a display at {emp}."],
        ["Leave the display honestly thin", { w: -3, h: 2 }, "I left a fish display honestly thin at {emp}."],
      ],
    },
    {
      t: "Restaurant Order at Five", s: "food-tray", p: "cw",
      d: "A restaurant calls at closing time at {emp} and {first} answers, then promises thirty pounds of fillets by six.",
      c: [
        ["Stay and cut the order", { w: 6, he: -3, m: 300, r: 2 }, "I stayed late to cut a restaurant fish order at {emp}."],
        ["Tell the restaurant it is too late", { w: -1, h: 2, r: -2 }, "I turned down a late restaurant fish order at {emp}."],
        ["Give them what is already cut", { w: 3, r: 1 }, "I sold a restaurant pre-cut fish at {emp}."],
      ],
    },
    {
      t: "Smell Complaint", s: "nose", p: "cust",
      d: "{first} complains that the whole shop at {emp} smells like low tide and threatens to leave a bad review.",
      c: [
        ["Clean the drains and bins now", { w: 5, he: -2, h: 2 }, "I cleaned drains and bins after a smell complaint at {emp}."],
        ["Spray something and offer a discount", { w: 2, m: -20, h: 1 }, "I sprayed and discounted after a smell complaint at {emp}."],
        ["Tell them that is how a fish market smells", { w: -3, h: -1 }, "I told a customer fish markets are supposed to smell at {emp}."],
      ],
    },
  ]);


  // ================================================================== RETAILER
  J.addCareer(["Cashier", "Retail Salesperson", "Department Store Associate", "Boutique Associate"], [
    {
      t: "Coupon Doesn't Scan", s: "receipt", p: "cust",
      d: "The coupon {first} hands you at {emp} expired yesterday, and the line behind them is getting loud.",
      c: [
        ["Honor it and move the line", { w: 3, h: 2, m: -15 }, "I honored an expired coupon at {emp} to keep a line moving."],
        ["Call a manager to decide", { w: 2, s: 1, h: 1 }, "I called a manager about an expired coupon at {emp}."],
        ["Refuse and explain the date", { w: 1, h: -1, r: -2 }, "I refused an expired coupon at {emp}."],
      ],
    },
    {
      t: "No Receipt Return", s: "shopping-bags", p: "cust",
      d: "{first} wants to return a jacket at {emp} with no receipt and no tags.",
      c: [
        ["Check the cameras and policy", { w: 4, s: 1 }, "I checked policy for a receiptless return at {emp}."],
        ["Take it back for store credit", { w: 2, h: 2, m: -40 }, "I gave store credit for a receiptless return at {emp}."],
        ["Refuse the return", { w: 1, h: -1, r: -3 }, "I refused a return without a receipt at {emp}."],
      ],
    },
    {
      t: "Dressing Room Count", s: "hanger",
      d: "At closing, the dressing room at {emp} has fourteen garments and only eleven hangers account for them.",
      c: [
        ["Search the store before closing", { w: 4, he: -1 }, "I searched a store for missing dressing room items at {emp}."],
        ["Write off the difference", { w: -2, m: -60 }, "I wrote off missing dressing room items at {emp}."],
        ["Blame the last associate on shift", { w: -3, r: -4 }, "I blamed a coworker for missing dressing room items at {emp}."],
      ],
    },
    {
      t: "Shopkeeper's Holiday Rush", s: "shopping-bags",
      d: "The holiday sale at {emp} has one cashier scheduled, and you are that cashier.",
      c: [
        ["Call for backup and keep scanning", { w: 6, he: -3, h: -1 }, "I ran a holiday sale alone until backup arrived at {emp}."],
        ["Open a second register yourself", { w: 4, s: 1 }, "I opened a second register during a holiday rush at {emp}."],
        ["Let the line build and take breaks", { w: -5, h: 2 }, "I let a holiday line build at {emp}."],
      ],
    },
    {
      t: "Style Advice", s: "dress", p: "cust",
      d: "{first} asks whether a dress looks good on them, and it clearly does not fit right.",
      c: [
        ["Tell them gently and find another", { w: 3, h: 2 }, "I gave honest style advice to a customer at {emp}."],
        ["Say it looks great", { w: 2, m: 60, h: -1 }, "I told a customer a dress looked great at {emp}."],
        ["Ask a coworker to help them", { w: 1, h: 1, r: -1 }, "I passed a style question to a coworker at {emp}."],
      ],
    },
    {
      t: "Shoplifter at the Door", s: "shopping-bags",
      d: "A man at {emp} walks out with a jacket still on the hanger, and the alarm does not go off.",
      c: [
        ["Follow and ask him to come back", { w: 4, he: -2, h: -1 }, "I followed a shoplifter out of {emp}."],
        ["Note it and tell the manager", { w: 3, s: 1, h: 1 }, "I reported a shoplifter at {emp}."],
        ["Let him go, it is not worth it", { w: -2, h: 2 }, "I let a shoplifter walk out of {emp}."],
      ],
    },
  ]);

  // ================================================================== MODELING AGENCY
  J.addCareer(["Catalog Model", "Foot Model", "Hand Model", "Lingerie Model", "Model", "Runway Model", "Superstar Model"], [
    {
      t: "Fitting Room Pinch", s: "model-heels-red",
      d: "The sample for tomorrow's shoot at {emp} is two sizes too small, and the client wants you to make it work.",
      c: [
        ["Squeeze into it for the shoot", { w: 5, he: -4, h: -2 }, "I squeezed into an undersized sample for a shoot at {emp}."],
        ["Tell the client it will not fit", { w: 1, h: 2, s: 1 }, "I told a client a sample was too small for a shoot at {emp}."],
        ["Suggest a different look", { w: 4, s: 1, h: 1 }, "I suggested another look when a sample did not fit at {emp}."],
      ],
    },
    {
      t: "Hand Double Needed", s: "manicure",
      d: "A hand cream ad at {emp} needs six hours of close shots, and your cuticles are already cracked.",
      c: [
        ["Take the booking and treat your hands", { w: 4, he: -1, m: 200 }, "I took a six hour hand modeling booking at {emp}."],
        ["Turn it down and heal", { w: -1, h: 2, m: -100 }, "I turned down a hand modeling booking to heal at {emp}."],
        ["Cover the cracks with makeup", { w: 3, m: 200, h: -1 }, "I covered cracked cuticles for a hand ad at {emp}."],
      ],
    },
    {
      t: "Runway Shoes Too Small", s: "highheels", p: "cw",
      d: "The shoes booked for the show at {emp} are a size and a half too small, and {first} says every model walks in them.",
      c: [
        ["Walk the runway anyway", { w: 6, he: -4, h: -2 }, "I walked a runway in shoes too small for me at {emp}."],
        ["Refuse and take the flat option", { w: -2, h: 2 }, "I refused to walk a runway in undersized shoes at {emp}."],
        ["Stuff the toes and go", { w: 4, he: -2 }, "I stuffed the toes and walked a runway at {emp}."],
      ],
    },
    {
      t: "Shoot Runs Long", s: "camera",
      d: "The catalog shoot at {emp} runs four hours past the agreed time, and the rate was for a half day.",
      c: [
        ["Stay and bill the overtime", { w: 5, m: 300, he: -2 }, "I stayed four hours past a catalog booking and billed it at {emp}."],
        ["Leave at the agreed time", { w: -2, h: 2, r: -2 }, "I left a catalog shoot at the agreed time."],
        ["Stay for free to keep the client", { w: 2, h: -1, m: -50 }, "I stayed late on a catalog shoot for free at {emp}."],
      ],
    },
    {
      t: "Lingerie Booking", s: "model-black-swan-cocktail-dress", p: "cust",
      d: "{first} offers a lingerie catalog at {emp} that pays well but asks for shots you are not comfortable with.",
      c: [
        ["Take it with clear limits", { w: 4, m: 400, h: -1 }, "I took a lingerie booking with clear limits at {emp}."],
        ["Turn the booking down", { w: -2, h: 3, m: -350 }, "I turned down a lingerie booking at {emp}."],
        ["Say yes to everything", { w: 3, m: 600, h: -4 }, "I accepted every request on a lingerie shoot at {emp}."],
      ],
    },
    {
      t: "Photo Used Without Permission", s: "image-file",
      d: "A test photo you shot for {emp} shows up in a store window campaign, and nobody paid you for it.",
      c: [
        ["Send an invoice and a lawyer's letter", { w: 4, m: 500, h: 1 }, "I invoiced and threatened a lawyer over a stolen photo from {emp}."],
        ["Ask the photographer to fix it", { w: 2, h: 1 }, "I asked a photographer to fix an unlicensed use of my photo."],
        ["Let it go, it is good exposure", { w: 1, h: -2, m: -100 }, "I let a brand use my photo without paying for it."],
      ],
    },
    {
      t: "Foot Casting", s: "foot", p: "cust",
      d: "A foot modeling casting at {emp} wants to know if you will pose barefoot for a shoe brand, and {first} is very direct about it.",
      c: [
        ["Go to the casting and see", { w: 3, m: 100, h: 1 }, "I attended a foot modeling casting at {emp}."],
        ["Ask for the terms in writing first", { w: 4, s: 2, m: 150 }, "I asked for written terms before a foot modeling casting at {emp}."],
        ["Decide it is not for you", { w: -1, h: 2 }, "I turned down a foot modeling casting at {emp}."],
      ],
    },
    {
      t: "The Big Break", s: "photography-darkroom", p: "cw",
      d: "{first} says a major designer wants you at a show at {emp}, but it means canceling a paid catalog shoot the same day.",
      c: [
        ["Cancel the catalog and take the show", { w: 6, m: -400, h: -1, r: 2 }, "I canceled a catalog shoot for a designer show at {emp}.", 0.55, { w: 2, m: -400 }, "I canceled paid work for a show and did not get picked."],
        ["Keep the paid booking", { w: 2, m: 300, h: 2 }, "I kept a paid catalog booking over a fashion show at {emp}."],
        ["Ask the catalog to move a day", { w: 4, s: 1, m: 150 }, "I asked a catalog shoot to move for a fashion show at {emp}."],
      ],
    },
  ]);

  // ================================================================== CHIROPRACTOR
  J.addCareer(["Chiropractor", "Jr. Chiropractor"], [
    {
      t: "First Adjustment", s: "man-massage",
      d: "A nervous patient at {emp} has never been adjusted and flinches when you touch their neck.",
      c: [
        ["Explain every step before doing it", { w: 5, h: 2, he: -1 }, "I explained a first adjustment to a nervous patient at {emp}."],
        ["Do it quickly and get it over with", { w: 3, h: -1 }, "I did a quick first adjustment at {emp}."],
        ["Reschedule for a longer visit", { w: -1, h: 2 }, "I rescheduled a nervous patient's first adjustment at {emp}."],
      ],
    },
    {
      t: "Patient Wants Weekly Forever", s: "man-massage", p: "cust",
      d: "{first} feels better and wants to book weekly visits for a year, though they no longer have symptoms.",
      c: [
        ["Recommend a maintenance schedule", { w: 3, m: 400, h: 1 }, "I set up maintenance visits for a recovered patient at {emp}."],
        ["Tell them to come back if it hurts", { w: 2, h: 3, m: -200 }, "I told a recovered patient to come back only if needed."],
        ["Book the year and take the money", { m: 800, w: 2, h: -3 }, "I booked a year of unnecessary visits at {emp}."],
      ],
    },
    {
      t: "X-Ray Surprise", s: "microscope",
      d: "An X-ray at {emp} shows something that looks like a fracture, and the patient is waiting for their adjustment.",
      c: [
        ["Stop and send them for a scan", { w: 6, h: 3, s: 1 }, "I sent a patient for a scan after a suspicious X-ray at {emp}."],
        ["Adjust carefully anyway", { w: -2, he: -4, h: -2 }, "I adjusted a patient with a suspicious X-ray at {emp}.", 0.5, { he: -10, h: -5, w: -8 }, "I adjusted a patient with a fracture and made it worse."],
        ["Refer them to a doctor without a word", { w: 2, h: 1 }, "I referred a patient to a doctor after an X-ray at {emp}."],
      ],
    },
    {
      t: "Insurance Denial", s: "file-cabinet",
      d: "The insurer rejects a claim at {emp} for a treatment that clearly helped the patient.",
      c: [
        ["Appeal it with the notes", { w: 5, he: -2, s: 1 }, "I appealed a rejected chiropractic claim at {emp}."],
        ["Bill the patient instead", { w: 2, m: 150, h: -2 }, "I billed a patient after an insurance denial at {emp}."],
        ["Waive the fee", { w: -1, m: -120, h: 3 }, "I waived a fee after an insurance denial at {emp}."],
      ],
    },
    {
      t: "Adjustment Gone Wrong", s: "pill", p: "cust",
      d: "A patient at {emp} leaves sore and calls back an hour later saying the pain is worse than before.",
      c: [
        ["See them again today at no charge", { w: 4, h: 2, m: -60 }, "I saw a sore patient again for free at {emp}."],
        ["Tell them soreness is normal", { w: 1, h: -1 }, "I told a sore patient the reaction was normal at {emp}."],
        ["Send them to a doctor", { w: 3, s: 1, h: 1 }, "I sent a sore patient to a doctor at {emp}."],
      ],
    },
    {
      t: "Marketing Promise", s: "billboard",
      d: "The clinic owner at {emp} wants ads promising to cure back pain in three visits.",
      c: [
        ["Refuse to make that promise", { w: 2, h: 3, r: -2 }, "I refused to promise a three visit back pain cure at {emp}."],
        ["Write the ads as asked", { w: 4, m: 200, h: -3 }, "I wrote ads promising a quick back pain cure at {emp}."],
        ["Compromise with honest wording", { w: 3, s: 1, h: 1 }, "I wrote honest chiropractic ads at {emp}."],
      ],
    },
  ]);

  // ================================================================== PHYSICAL THERAPIST
  J.addCareer(["Jr. Physical Therapist", "Physical Therapist"], [
    {
      t: "Plateau", s: "man-lifting-weights", p: "cust",
      d: "{first} has stopped improving after six weeks of therapy at {emp} and is losing hope.",
      c: [
        ["Change the whole program", { w: 6, s: 2, he: -1 }, "I rebuilt a therapy program after a plateau at {emp}."],
        ["Keep going and reassure them", { w: 2, h: 2 }, "I reassured a patient stuck on a therapy plateau at {emp}."],
        ["Discharge them early", { w: -3, h: -2 }, "I discharged a patient early after a therapy plateau at {emp}."],
      ],
    },
    {
      t: "Insurance Limit", s: "clipboard",
      d: "The insurer at {emp} will only pay for eight more visits, and the patient needs at least twenty.",
      c: [
        ["Fight for more visits", { w: 5, he: -2, s: 1 }, "I fought an insurer for more therapy visits at {emp}."],
        ["Teach a home program instead", { w: 4, h: 2, s: 1 }, "I built a home therapy program when visits ran out at {emp}."],
        ["Discharge with a handout", { w: -2, h: -1 }, "I discharged a patient with a handout when insurance ran out."],
      ],
    },
    {
      t: "Patient Pushes Too Hard", s: "running-shoe", p: "cust",
      d: "{first} ignores the plan and runs a race on a healing knee, then comes in barely able to walk.",
      c: [
        ["Be honest about the setback", { w: 4, h: 1, r: -2 }, "I told a patient their race caused a knee setback at {emp}."],
        ["Say nothing and rebuild slowly", { w: 3, h: 2 }, "I quietly rebuilt a patient's knee after a race setback at {emp}."],
        ["Refuse to keep treating them", { w: -3, r: -4, h: -1 }, "I refused to keep treating a patient who ignored the plan at {emp}."],
      ],
    },
    {
      t: "Two Patients at Once", s: "wheelchair",
      d: "The clinic at {emp} books two patients for every slot, and both need hands-on work right now.",
      c: [
        ["Rush between them", { w: 4, he: -3, h: -1 }, "I rushed between two therapy patients at {emp}."],
        ["Give one a machine program", { w: 2, h: 1 }, "I put one patient on a machine program at {emp}."],
        ["Ask the front desk to space them out", { w: 5, s: 1, r: -1 }, "I asked the front desk to space out therapy bookings at {emp}."],
      ],
    },
    {
      t: "Setback After Fall", s: "health-food-logo", p: "cust",
      d: "An elderly patient at {emp} fell at home and lost the progress of two months.",
      c: [
        ["Restart from basics and call family", { w: 5, he: -1, h: 1 }, "I restarted therapy from basics after a patient fall at {emp}."],
        ["Push them harder to catch up", { w: 3, he: -4, h: -2 }, "I pushed an elderly patient hard after a fall setback at {emp}."],
        ["Refer them to a different clinic", { w: -2, h: 1 }, "I referred an elderly patient elsewhere after a fall at {emp}."],
      ],
    },
    {
      t: "Athlete Wants to Play", s: "sports-medal", p: "cust",
      d: "A high school athlete at {emp} begs to be cleared for a game, and the ligament is not ready.",
      c: [
        ["Refuse clearance", { w: 4, h: 2, r: -3 }, "I refused to clear an athlete early from therapy at {emp}."],
        ["Clear them with a brace", { w: 3, he: -3 }, "I cleared an athlete early with a brace at {emp}.", 0.5, { he: -10, h: -4, w: -6 }, "An athlete I cleared early tore the ligament again."],
        ["Let the coach decide", { w: -4, h: -2 }, "I let a coach decide an athlete's return at {emp}."],
      ],
    },
  ]);

  // ================================================================== DANCE STUDIO
  J.addCareer(["Choreographer", "Dance Instructor"], [
    {
      t: "Show in Three Weeks", s: "ballet-shoes",
      d: "The recital at {emp} is in three weeks and half the group still does not know the second routine.",
      c: [
        ["Add extra rehearsals", { w: 6, he: -3, h: -1 }, "I added rehearsals before a recital at {emp}."],
        ["Simplify the routine", { w: 4, s: 1, h: 2 }, "I simplified a recital routine at {emp}."],
        ["Cut the weakest dancers", { w: 2, h: -3, r: -3 }, "I cut dancers from a recital at {emp}."],
      ],
    },
    {
      t: "Sprained Ankle", s: "running-shoe", p: "cust",
      d: "{first} sprains an ankle at {emp} two days before a competition and begs to dance anyway.",
      c: [
        ["Sit them out and tape it", { w: 3, h: 2 }, "I sat out an injured dancer before a competition at {emp}."],
        ["Let them dance with tape", { w: 4, he: -2 }, "I let an injured dancer compete with tape at {emp}."],
        ["Send them to a doctor first", { w: 4, s: 1, h: 1 }, "I sent an injured dancer to a doctor at {emp}."],
      ],
    },
    {
      t: "Parent Complaint", s: "clipboard", p: "cust",
      d: "{first} says their child should have the solo at {emp}, and that the other girl only got it because her mother helps at the desk.",
      c: [
        ["Explain the casting honestly", { w: 4, h: 1 }, "I explained a dance casting decision to a parent at {emp}."],
        ["Give their child a second solo", { w: 2, h: 1, r: -2 }, "I gave a second solo to a complaining parent's child at {emp}."],
        ["Refuse to discuss it", { w: 1, h: -1, r: -3 }, "I refused to discuss casting with a dance parent at {emp}."],
      ],
    },
    {
      t: "Music Rights", s: "musical-note",
      d: "The studio at {emp} has been using popular songs in recitals without paying for rights, and someone complained.",
      c: [
        ["License the music properly", { m: -200, w: 4, s: 2 }, "I licensed recital music properly at {emp}."],
        ["Switch to royalty free tracks", { w: 3, s: 1, h: 1 }, "I switched a dance recital to royalty free music at {emp}."],
        ["Keep the songs and hope", { w: -2, h: -2 }, "I kept unlicensed songs in a recital at {emp}.", 0.5, { m: -500, w: -7, h: -4 }, "A studio was fined for unlicensed recital music."],
      ],
    },
    {
      t: "Mixed Levels", s: "woman-dancing",
      d: "One class at {emp} has complete beginners and two students who have danced for years, and everyone is frustrated.",
      c: [
        ["Split the class into groups", { w: 6, s: 1, h: 1 }, "I split a mixed level dance class at {emp}."],
        ["Teach to the middle", { w: 2, h: 1 }, "I taught a mixed level dance class to the middle at {emp}."],
        ["Push the beginners to catch up", { w: 3, he: -2, h: -2 }, "I pushed beginners to keep up in a mixed dance class at {emp}."],
      ],
    },
    {
      t: "Choreography Stolen", s: "video-file",
      d: "A rival studio at {emp} performs choreography you created almost move for move.",
      c: [
        ["Confront the other director", { w: 3, h: 1, r: -3 }, "I confronted a rival studio over copied choreography at {emp}."],
        ["Post the original with dates", { w: 4, s: 1, h: 1 }, "I posted proof of my original choreography at {emp}."],
        ["Choreograph something new and move on", { w: 4, s: 2, h: 2 }, "I choreographed a new piece after my work was copied at {emp}."],
      ],
    },
  ]);

  // ================================================================== CIRCUS
  J.addCareer(["Circus Performer", "Clown"], [
    {
      t: "Net Check", s: "circus-tent",
      d: "The safety net at {emp} has a frayed section, and the show starts in ninety minutes.",
      c: [
        ["Refuse to go up until it is fixed", { w: 4, h: 3, r: -2 }, "I refused to perform until a frayed circus net was fixed at {emp}."],
        ["Patch it and perform", { w: 3, he: -3 }, "I patched a frayed circus net and performed at {emp}."],
        ["Skip the high act tonight", { w: -2, h: 2 }, "I cut a high act after a net check failed at {emp}."],
      ],
    },
    {
      t: "Scared Kid in the Front Row", s: "face-clown", p: "cust",
      d: "A child in the front row at {emp} starts screaming when you come near, and the parents are laughing.",
      c: [
        ["Back off and wave from a distance", { w: 3, h: 2 }, "I backed off from a scared child in the front row at {emp}."],
        ["Keep the bit going for the crowd", { w: 5, h: -2 }, "I kept a clown bit going while a child screamed at {emp}."],
        ["Bring the parents into the act", { w: 4, h: 1 }, "I brought parents into a clown act at {emp}."],
      ],
    },
    {
      t: "Juggling Drop", s: "juggler",
      d: "You drop three clubs in a row at {emp}, and the crowd goes quiet in the worst way.",
      c: [
        ["Turn it into a joke and restart", { w: 5, h: 1 }, "I turned dropped juggling clubs into a joke at {emp}."],
        ["Do the safe routine", { w: 3, s: 1 }, "I switched to a safe juggling routine after drops at {emp}."],
        ["Walk off and send the next act", { w: -4, h: -2 }, "I walked off after dropping juggling clubs at {emp}."],
      ],
    },
    {
      t: "Animals Off Limits", s: "tiger", p: "cw",
      d: "An inspector at {emp} says the animal act needs new paperwork, and {first} wants to perform anyway.",
      c: [
        ["Cancel the animal act", { w: 2, h: 3, r: -2 }, "I cancelled an animal act over missing paperwork at {emp}."],
        ["Perform it and stall the inspector", { w: 4, h: -3 }, "I performed an animal act while stalling an inspector at {emp}.", 0.5, { w: -10, m: -800, h: -5 }, "An animal act I ran without papers got the circus shut down."],
        ["Help sort the paperwork fast", { w: 4, s: 2, he: -1 }, "I rushed animal act paperwork for an inspector at {emp}."],
      ],
    },
    {
      t: "Clown Makeup Allergy", s: "face-mask", p: "cw",
      d: "{first} breaks out in a rash under the clown makeup an hour before the show.",
      c: [
        ["Share your own makeup", { w: 3, r: 2, h: 1 }, "I shared my clown makeup with a reacting performer at {emp}."],
        ["Send them out without makeup", { w: 2, h: -1 }, "I sent a clown out without makeup after a rash at {emp}."],
        ["Call in a replacement", { w: 4, r: -2, h: 1 }, "I called a replacement clown before a show at {emp}."],
      ],
    },
    {
      t: "Trapeze Partner Doubts", s: "man-cartwheel", p: "cw",
      d: "{first} says they do not trust the new catcher and wants to change the routine hours before the show.",
      c: [
        ["Agree and simplify the routine", { w: 4, h: 2, r: 2 }, "I simplified a trapeze routine over trust concerns at {emp}."],
        ["Insist on the planned routine", { w: 5, he: -4 }, "I insisted on a planned trapeze routine at {emp}."],
        ["Find a different catcher", { w: 3, r: -2, h: 1 }, "I found a different catcher before a trapeze show at {emp}."],
      ],
    },
  ]);

  // ================================================================== COLLEGE DEAN
  J.addCareer(["College Dean"], [
    {
      t: "Department Wants Money", s: "golden-diploma",
      d: "Three department heads at {emp} want the same limited budget, and each has a donor waiting.",
      c: [
        ["Fund the one with the donor", { w: 5, m: 200, r: -3 }, "I gave a college budget to the department with a donor at {emp}."],
        ["Split it three ways", { w: 3, h: 1 }, "I split a college budget three ways at {emp}."],
        ["Delay the decision a semester", { w: -2, h: 2 }, "I delayed a college budget decision a semester at {emp}."],
      ],
    },
    {
      t: "Professor's Scandal", s: "newspaper-front",
      d: "A tenured professor at {emp} is accused of misconduct, and the story is already on campus.",
      c: [
        ["Start a formal review immediately", { w: 6, h: 2, r: -2 }, "I started a review of a professor misconduct claim at {emp}."],
        ["Quietly move them out of teaching", { w: -3, h: -2 }, "I quietly moved a professor out of teaching after a scandal at {emp}."],
        ["Wait for the accuser to come forward", { w: -5, h: -1 }, "I waited for an accuser after a professor misconduct rumor at {emp}."],
      ],
    },
    {
      t: "Enrollment Drop", s: "chart-down",
      d: "Enrollment at {emp} is down twelve percent and the provost wants a plan by Friday.",
      c: [
        ["Cut programs nobody takes", { w: 5, h: -3, m: 200 }, "I cut low enrollment programs at {emp}."],
        ["Add night and online sections", { w: 5, s: 1, h: 1 }, "I added night and online sections to boost enrollment at {emp}."],
        ["Wait for the cycle to turn", { w: -5, h: 2 }, "I waited out an enrollment drop at {emp}."],
      ],
    },
    {
      t: "Donor's Plaque", s: "vault", p: "cust",
      d: "{first} will fund a new building at {emp} if the plaque carries their name, but the faculty refuses.",
      c: [
        ["Take the money and give the plaque", { w: 5, m: 500, r: -4 }, "I accepted a donor plaque for a new building at {emp}."],
        ["Negotiate a different recognition", { w: 4, m: 300, h: 2 }, "I negotiated donor recognition for a building at {emp}."],
        ["Decline the donation", { w: -3, m: -200, h: 2 }, "I declined a building donation over a plaque at {emp}."],
      ],
    },
    {
      t: "Commencement Speaker", s: "grad-cap",
      d: "The graduation speaker at {emp} backs out two weeks before commencement, and the seats are already printed.",
      c: [
        ["Call every alumni contact you have", { w: 6, he: -2 }, "I found a last-minute commencement speaker at {emp}."],
        ["Give the speech yourself", { w: 3, s: 1, h: 1 }, "I gave a commencement speech myself at {emp}."],
        ["Hold the ceremony without a speaker", { w: -4, h: 1 }, "I held commencement without a speaker at {emp}."],
      ],
    },
    {
      t: "Faculty Vote", s: "clipboard", p: "cw",
      d: "{first} pushes a curriculum change through a faculty vote while half the department is away at a conference.",
      c: [
        ["Void the vote and redo it", { w: 4, h: 2, r: -3 }, "I voided a curriculum vote held with half a department absent."],
        ["Accept the vote and move on", { w: 2, r: 2, h: -1 }, "I accepted a contested curriculum vote at {emp}."],
        ["Send it back to committee", { w: 3, s: 1, h: 1 }, "I sent a curriculum vote back to committee at {emp}."],
      ],
    },
  ]);

  // ================================================================== UNIVERSITY ADMISSIONS / TOURS / GRADING
  J.addCareer(["Admissions Assistant", "Campus Tour Guide", "Grader"], [
    {
      t: "Waitlisted Caller", s: "envelope-down", p: "cust",
      d: "{first} calls {emp} in tears because they are on the waitlist and their family has already told everyone.",
      c: [
        ["Explain the waitlist honestly", { w: 3, h: 1 }, "I explained a waitlist decision to a crying applicant at {emp}."],
        ["Promise to push their file", { w: 2, h: 2, s: -1 }, "I promised an applicant I would push their waitlist file at {emp}."],
        ["Transfer them to admissions counseling", { w: 3, s: 1 }, "I transferred a waitlisted applicant to counseling at {emp}."],
      ],
    },
    {
      t: "Rain on the Tour", s: "cloud-rain",
      d: "A campus tour at {emp} starts in five minutes, and it is pouring with no indoor route planned.",
      c: [
        ["Run an indoor tour from memory", { w: 5, s: 1, he: -2 }, "I ran an indoor campus tour in the rain at {emp}."],
        ["Offer umbrellas and keep the route", { w: 3, h: 1 }, "I handed out umbrellas on a rainy campus tour at {emp}."],
        ["Cancel and reschedule", { w: -3, h: 2 }, "I cancelled a campus tour for rain at {emp}."],
      ],
    },
    {
      t: "Stack of Essays", s: "clipboard",
      d: "Two hundred essays at {emp} are due back Monday, and the rubric leaves a lot of room for feelings.",
      c: [
        ["Grade every one carefully", { w: 6, he: -4, h: -2 }, "I carefully graded two hundred essays at {emp}."],
        ["Grade fast with the rubric only", { w: 4, s: 1, h: 1 }, "I graded a stack of essays strictly by rubric at {emp}."],
        ["Skim and give everyone a B", { w: -3, s: -2, h: 1 }, "I skimmed two hundred essays and gave everyone a B at {emp}."],
      ],
    },
    {
      t: "Parent on the Tour", s: "user", p: "cust",
      d: "A parent on the tour at {emp} keeps interrupting with questions about rankings and job placement that you cannot answer.",
      c: [
        ["Answer what you know and admit the rest", { w: 4, h: 2 }, "I answered a parent's campus tour questions honestly at {emp}."],
        ["Make the numbers sound better", { w: 3, h: -1, s: -1 }, "I exaggerated job placement numbers on a campus tour at {emp}."],
        ["Ask them to hold questions for the end", { w: 2, h: 1, r: -1 }, "I asked a parent to hold questions during a campus tour at {emp}."],
      ],
    },
    {
      t: "Graded the Wrong Essay", s: "pencil",
      d: "You realize the grade you entered at {emp} belongs to a different student, and the portal closed an hour ago.",
      c: [
        ["Report it and file a correction", { w: 5, s: 1, h: 1 }, "I reported a switched essay grade at {emp}."],
        ["Fix it quietly in the system", { w: 2, h: -1 }, "I quietly fixed a switched essay grade at {emp}."],
        ["Leave it and hope nobody checks", { w: -6, h: -2 }, "I left a switched essay grade in the system at {emp}."],
      ],
    },
    {
      t: "Tour Group of One", s: "map",
      d: "Only one student shows up for the campus tour at {emp}, and they look like they would rather be anywhere else.",
      c: [
        ["Give the full tour anyway", { w: 3, he: -2, h: 1 }, "I gave a full campus tour to one student at {emp}."],
        ["Ask what they actually want to see", { w: 4, s: 1, h: 2 }, "I asked a single tour guest what they wanted to see at {emp}."],
        ["Cut it short", { w: -1, h: 1 }, "I cut a tour short for a single student at {emp}."],
      ],
    },
  ]);

  // ================================================================== FAST FOOD
  J.addCareer(["Crew Member (Fast Food)", "Fast Food Worker", "General Manager (Fast Food)", "Restaurant Manager (Fast Food)", "Shift Manager (Fast Food)", "Crew Member"], [
    {
      t: "Fryer Dies at Noon", s: "french-fry",
      d: "The fryer at {emp} shuts down during the lunch rush with a basket of fries half done.",
      c: [
        ["Move everything to the second fryer", { w: 6, he: -3 }, "I kept a fast food line moving when a fryer died at {emp}."],
        ["Tell customers the wait is twenty minutes", { w: -2, h: 1 }, "I told customers fries would take twenty minutes at {emp}."],
        ["Serve them half cooked", { w: -4, h: -2 }, "I served half cooked fries at {emp}.", 0.5, { w: -7, m: -100, h: -3 }, "A customer complained about raw fries and got a refund at {emp}."],
      ],
    },
    {
      t: "Two No-Shows", s: "clipboard",
      d: "Two crew members call out at {emp}, and the dinner rush starts in an hour.",
      c: [
        ["Call everyone on the list", { w: 6, he: -2, h: -1 }, "I called every backup worker before a dinner rush at {emp}."],
        ["Run the shift two people short", { w: 4, he: -4, h: -3 }, "I ran a fast food shift two people short at {emp}."],
        ["Close the dining room", { w: -3, m: -150, h: 1 }, "I closed a fast food dining room when staff did not show at {emp}."],
      ],
    },
    {
      t: "Wrong Order Line", s: "cheeseburger", p: "cust",
      d: "{first} at {emp} says their burger is wrong for the second time, and the line behind them is booing.",
      c: [
        ["Remake it and add a free item", { w: 4, m: -8, h: 2 }, "I remade a wrong fast food order and added a free item at {emp}."],
        ["Remake it fast with no extras", { w: 4, h: 1 }, "I remade a wrong fast food order at {emp}."],
        ["Explain they ordered it that way", { w: -2, h: -2 }, "I argued with a customer about a wrong order at {emp}."],
      ],
    },
    {
      t: "Teenager's First Shift", s: "cheeseburger", p: "cw",
      d: "{first} is sixteen, on their first shift at {emp}, and already burning themselves on the grill.",
      c: [
        ["Slow down and train them properly", { w: 3, h: 2, he: -1, r: 3 }, "I slowed a shift to train a new teenage worker at {emp}."],
        ["Keep them on the register", { w: 4, r: 1 }, "I moved a new teenage worker to the register at {emp}."],
        ["Let them figure it out", { w: -2, h: -2, r: -2 }, "I let a new teenage worker figure out the grill alone at {emp}."],
      ],
    },
    {
      t: "Health Inspection Morning", s: "clipboard",
      d: "The health inspector arrives at {emp} while the shake machine is apart on the counter.",
      c: [
        ["Be honest and show the repair log", { w: 4, s: 2, h: 1 }, "I showed a repair log to a health inspector at {emp}."],
        ["Stall and hide the parts", { w: -2, h: -1 }, "I hid shake machine parts from an inspector at {emp}.", 0.5, { w: -10, m: -300, h: -3 }, "An inspector caught me hiding equipment at {emp}."],
        ["Close the machine and take the write-up", { w: 2, h: 2, m: -100 }, "I shut down a broken shake machine for an inspection at {emp}."],
      ],
    },
    {
      t: "Manager Wants Numbers", s: "chart-down",
      d: "The owner at {emp} wants drive-thru times under two minutes, and the timer screen is already red.",
      c: [
        ["Push the crew to speed up", { w: 6, he: -3, h: -2 }, "I pushed a drive-thru crew to cut times at {emp}."],
        ["Add a second order taker", { w: 4, s: 1, m: -60 }, "I added a second order taker to fix drive-thru times at {emp}."],
        ["Ignore the timer and focus on orders", { w: -3, h: 1 }, "I ignored a red drive-thru timer at {emp}."],
      ],
    },
    {
      t: "Free Meal Request", s: "takeout-box", p: "cw",
      d: "{first} asks you to ring up a plain water so they can take a full meal home without paying for it.",
      c: [
        ["Say no, it is your job", { w: 2, r: -2, h: 1 }, "I refused to ring up a fake water for a free meal at {emp}."],
        ["Do it, everyone does", { w: -2, r: 3, h: 1 }, "I rang up a fake water for a coworker's free meal at {emp}."],
        ["Offer them the employee discount", { w: 3, r: 1, m: -5 }, "I gave a coworker the employee discount instead of a free meal."],
      ],
    },
    {
      t: "Promotion Offer", s: "badge-Jacked-Rabbits", p: "cw",
      d: "The district manager at {emp} offers you the shift manager job, but {first} has been waiting two years for it.",
      c: [
        ["Take the promotion", { w: 6, m: 100, r: -4, h: -1 }, "I took a shift manager promotion over a waiting coworker at {emp}."],
        ["Tell the district manager to pick {first}", { w: 2, r: 4, h: 2, m: -50 }, "I recommended a coworker for a shift manager job at {emp}."],
        ["Ask for a shared trial period", { w: 4, s: 1, r: 1 }, "I asked for a trial period before taking a manager job at {emp}."],
      ],
    },
  ]);

})();
