/* Job events written for one profession, part 5 (job-events-careers-5.js): courts, sanitation, ride share, church,
 * restaurants, funeral work, teaching, art modeling, racing, insurance, jewelry, architecture, postal, entertainment,
 * law, religious life, photography, academia, real estate, trading, music, water parks, odd jobs, writing, libraries,
 * gyms, retail, arcades, malls, moving, hotels, pools, labs, flowers, schools, bikes, coffee, cinemas, golf, papers,
 * donuts, car washes, ice cream, farms, deodorant labs, sandwich shops and freelance work.
 * Needs job-events-adult-1.js (FL_JOBEV.addCareer). Titles must exist in JOB_DATA (checked by dev/job_events_adult_test.js). */
(() => {
  "use strict";
  const J = window.FL_JOBEV;
  if (!J || !J.addCareer) return console.warn("[job-events-careers-5] job-events-adult-1.js is missing");

  // ================================================================== JUDGES
  J.addCareer(["District Court Judge", "Magistrate", "Magistrate Court Judge"], [
    {
      t: "Bail Set at Four", s: "Gavel",
      d: "The last bail hearing of the day at {emp} is a kid with no record and a public defender who barely looked at the file.",
      c: [
        ["Set a low bail and note the clean record", { w: 5, h: 2, s: 1 }, "I set low bail for a first-time defendant at {emp}."],
        ["Hold him without bail", { w: 3, h: -3, r: -2 }, "I held a first-time defendant without bail at {emp}."],
        ["Push the hearing to tomorrow", { w: -2, h: 1 }, "I pushed the last bail hearing to tomorrow at {emp}."],
      ],
    },
    {
      t: "Family in the Front Row", s: "woman-judge", p: "cust",
      d: "The victim's family at {emp} stares at you through the whole hearing, and {first} mouths something you cannot hear.",
      c: [
        ["Acknowledge them and stay neutral", { w: 4, h: 2, s: 1 }, "I acknowledged a victim's family and stayed neutral at {emp}."],
        ["Address them from the bench", { w: 2, h: 1, r: -2 }, "I addressed a victim's family from the bench at {emp}."],
        ["Keep your eyes on the file", { w: -3, h: -1 }, "I ignored a victim's family during a hearing at {emp}."],
      ],
    },
    {
      t: "Docket Runs Past Six", s: "balance-scale",
      d: "The docket at {emp} is forty cases deep and the court reporter has already worked through her lunch.",
      c: [
        ["Hear every case tonight", { w: 6, he: -4, h: -1 }, "I heard a forty case docket past closing at {emp}."],
        ["Push the small cases to next week", { w: 3, s: 1, h: -1 }, "I pushed minor cases to next week at {emp}."],
        ["Cut the docket short at five", { w: -4, h: 2 }, "I cut a long docket short at {emp}."],
      ],
    },
    {
      t: "Public Defender Asks for Time", s: "clipboard", p: "cw",
      d: "{first} says the defense has new evidence and asks to delay the trial you cleared your whole week for.",
      c: [
        ["Grant a short delay", { w: 3, h: 2, r: 1 }, "I granted a short trial delay for new evidence at {emp}."],
        ["Deny it and keep the date", { w: 5, r: -3, h: -1 }, "I denied a trial delay at {emp}."],
        ["Grant it and fill the week with motions", { w: 4, s: 1 }, "I granted a delay and heard motions instead at {emp}."],
      ],
    },
    {
      t: "Case in the Morning Paper", s: "newspaper-front",
      d: "A ruling you made at {emp} is on the front page, and the headline makes it sound much simpler than it was.",
      c: [
        ["Let the record speak for itself", { w: 4, h: 2, s: 1 }, "I let the record speak after a ruling made the paper at {emp}."],
        ["Give one short written explanation", { w: 5, h: 1 }, "I wrote a short explanation of a front page ruling at {emp}."],
        ["Call the editor and complain", { w: -4, h: -2, r: -2 }, "I called an editor to complain about a court story at {emp}."],
      ],
    },
    {
      t: "Sentencing a Teenager", s: "jail-card", p: "cust",
      d: "A seventeen-year-old at {emp} is waiting for sentence, and {first}, their mother, asks you to give them one more chance.",
      c: [
        ["Order supervision instead of jail", { w: 3, h: 3, r: -1 }, "I sentenced a teenager to supervision instead of jail at {emp}."],
        ["Give the standard sentence", { w: 4, h: -2, r: 1 }, "I gave a teenager the standard sentence at {emp}."],
        ["Delay sentencing for a report", { w: 2, s: 1, h: 1 }, "I delayed sentencing a teenager for a report at {emp}."],
      ],
    },
  ]);

  // ================================================================== SANITATION
  J.addCareer(["Waste Collector", "Porta Potty Pumper", "Roadkill Remover"], [
    {
      t: "Bin Full of Needles", s: "biohazard",
      d: "A can at {emp} tips over at the curb and loose needles spill across the sidewalk.",
      c: [
        ["Stop and use the sharps kit", { w: 5, he: -2, s: 1 }, "I used a sharps kit on spilled needles at {emp}."],
        ["Shovel it all into the truck", { w: 2, he: -5 }, "I shoveled loose needles into a truck at {emp}.", 0.45, { he: -10, h: -4 }, "A loose needle stuck me on a route at {emp}."],
        ["Call the city for a hazmat pickup", { w: 4, h: 1 }, "I called the city for a hazmat pickup at {emp}."],
      ],
    },
    {
      t: "Hydraulic Arm Stuck", s: "gear",
      d: "The lifting arm on the truck at {emp} jams halfway up with a full bin hanging over the cab.",
      c: [
        ["Shut down and lock it out", { w: 4, h: 2 }, "I shut down a jammed truck arm at {emp}."],
        ["Cycle it until it drops", { w: 3, he: -3 }, "I cycled a jammed truck arm until it dropped at {emp}.", 0.5, { he: -9, h: -3 }, "A jammed truck arm dropped a bin on the cab at {emp}."],
        ["Radio for the mechanic", { w: 3, s: 1, h: 1 }, "I radioed a mechanic for a stuck truck arm at {emp}."],
      ],
    },
    {
      t: "Pump Hose Clogs", s: "toilet",
      d: "The hose at {emp} clogs halfway through a job at a summer festival with a line of people waiting.",
      c: [
        ["Pull the hose and clear it by hand", { w: 4, he: -4 }, "I cleared a clogged pump hose by hand at {emp}."],
        ["Flush it and try again", { w: 3, h: -1 }, "I flushed a clogged pump hose at {emp}."],
        ["Tell the festival it is out of service", { w: -3, h: 1 }, "I put a festival toilet out of service at {emp}."],
      ],
    },
    {
      t: "Deer on the Shoulder", s: "deer",
      d: "A deer is down in the fast lane at {emp} and cars are swerving at highway speed.",
      c: [
        ["Set flares before you touch anything", { w: 6, h: 2, s: 1 }, "I set flares before clearing a deer at {emp}."],
        ["Drag it off the road fast", { w: 3, he: -3, h: -1 }, "I dragged a deer off a highway at {emp}."],
        ["Call highway patrol and wait", { w: 4, h: 1 }, "I called highway patrol about a deer on the road at {emp}."],
      ],
    },
    {
      t: "Resident Won't Pay", s: "trash-can", p: "cust",
      d: "{first} at {emp} has not paid for pickup in four months and stands in the driveway while you empty the can.",
      c: [
        ["Tag the can and leave it", { w: 4, h: 1, r: -2 }, "I tagged an unpaid can and left it at {emp}."],
        ["Empty it and sort the bill later", { w: 2, h: 2 }, "I emptied an unpaid can and sorted the bill later at {emp}."],
        ["Argue about it on the driveway", { w: -4, h: -2 }, "I argued with a resident about an unpaid bill at {emp}."],
      ],
    },
    {
      t: "Heat Wave Route", s: "sun",
      d: "It is the hottest day of the year at {emp} and the route has twice the usual stops.",
      c: [
        ["Take breaks and finish late", { w: 2, h: 3, he: -2 }, "I took heat breaks and finished a route late at {emp}."],
        ["Push straight through", { w: 6, he: -6, h: -3 }, "I pushed through a whole route in a heat wave at {emp}."],
        ["Ask dispatch for a second truck", { w: 4, s: 1, h: 1 }, "I asked dispatch for a second truck in a heat wave at {emp}."],
      ],
    },
  ]);

  // ================================================================== RIDE SHARE DRIVER
  J.addCareer(["Driver"], [
    {
      t: "Detour for a Tip", s: "taxi", p: "cust",
      d: "{first} wants to swing by a store on the way home and promises a good tip at {emp}.",
      c: [
        ["Make the stop", { m: 15, w: 3, h: 1 }, "I made an extra stop for a rider's tip at {emp}."],
        ["Say no, the route is set", { w: 2, h: -1, r: -1 }, "I refused an extra stop on a ride at {emp}."],
        ["End the trip and let them rebook", { w: -2, m: -8, h: 1 }, "I ended a trip early over an extra stop at {emp}."],
      ],
    },
    {
      t: "Something Spilled in the Back", s: "car-gray", p: "cust",
      d: "A rider at {emp} gets out and leaves a milkshake melting into the back seat.",
      c: [
        ["Report it for a cleaning fee", { w: 4, m: 40, h: -1 }, "I reported a spill to get a cleaning fee at {emp}."],
        ["Clean it yourself and move on", { w: 2, he: -1, h: 2 }, "I cleaned a back seat spill myself at {emp}."],
        ["Keep driving with the mess", { w: 3, h: -2 }, "I kept driving with a messy back seat at {emp}."],
      ],
    },
    {
      t: "Surge Price Argument", s: "chart-up", p: "cust",
      d: "The fare at {emp} is triple the usual because of the surge, and {first} refuses to get out until it drops.",
      c: [
        ["Explain the surge and stay firm", { w: 3, h: 1, r: -2 }, "I explained surge pricing to a rider at {emp}."],
        ["Cancel the trip for free", { w: -2, h: 2 }, "I cancelled a surge trip for free at {emp}."],
        ["Call support to sort it out", { w: 2, s: 1, h: 1 }, "I called support about a surge fare at {emp}."],
      ],
    },
    {
      t: "Wrong House at Midnight", s: "map", p: "cust",
      d: "The pin at {emp} lands in an empty lot, and {first} keeps saying it is just a little further.",
      c: [
        ["Drive until you find the address", { w: 3, he: -2, m: 10, h: 1 }, "I drove around until I found a rider's address at {emp}."],
        ["Drop them at the pin", { w: 1, h: -2, r: -2 }, "I dropped a rider at the wrong pin at {emp}."],
        ["Ask them to walk me through it", { w: 4, s: 1, h: 1 }, "I asked a rider to guide me to their address at {emp}."],
      ],
    },
    {
      t: "Rider Can Barely Sit Up", s: "cocktail-bar", p: "cust",
      d: "{first} gets in at {emp} slurring and says the address three times without it matching.",
      c: [
        ["Refuse the ride and call a cab", { w: 3, h: 2, r: -1 }, "I refused a very drunk rider and called a cab at {emp}."],
        ["Take them home carefully", { w: 4, h: 1 }, "I drove a very drunk rider home slowly at {emp}.", 0.45, { w: -5, h: -3 }, "A drunk rider I drove got sick in my car at {emp}."],
        ["Leave them at the curb", { w: -4, h: -2 }, "I left a drunk rider at the curb at {emp}."],
      ],
    },
    {
      t: "Rating Fell Overnight", s: "star",
      d: "Your rating at {emp} dropped below the cut-off and the app is warning about deactivation.",
      c: [
        ["Clean the car and improve the basics", { w: 5, he: -2, s: 1 }, "I cleaned my car to fix a slipping rating at {emp}."],
        ["Ask riders for five stars", { w: 2, h: -1 }, "I asked riders for five stars at {emp}."],
        ["Ignore it and keep driving", { w: -3, h: 1 }, "I ignored a deactivation warning at {emp}."],
      ],
    },
  ]);

  // ================================================================== CHURCH
  J.addCareer(["Exorcist", "Priest", "Deacon"], [
    {
      t: "Confession You Can't Repeat", s: "church", p: "cust",
      d: "{first} confesses something at {emp} that would get a third person hurt if you stay quiet.",
      c: [
        ["Keep the seal and push them to report it", { w: 4, h: 2, s: 1 }, "I kept a confession sealed and pushed for a report at {emp}."],
        ["Break the seal to warn the family", { w: -2, h: 1, r: -4 }, "I broke the seal of a confession at {emp}."],
        ["Tell them to bring the person in", { w: 3, s: 1, h: 1 }, "I told a penitent to bring the person in at {emp}."],
      ],
    },
    {
      t: "Wedding Already Late", s: "ring", p: "cw",
      d: "The bride is forty minutes late at {emp} and {first} wants to start the ceremony without her.",
      c: [
        ["Wait and keep the guests calm", { w: 3, h: 2 }, "I kept guests calm while a bride ran late at {emp}."],
        ["Start the service anyway", { w: -2, r: -3, h: -1 }, "I started a wedding without the bride at {emp}."],
        ["Send someone to check on her", { w: 4, s: 1, h: 1 }, "I sent someone to check on a late bride at {emp}."],
      ],
    },
    {
      t: "Funeral With No Words", s: "funeral-urn",
      d: "Nobody at {emp} is willing to speak at the funeral, and the family keeps looking at you.",
      c: [
        ["Give the eulogy yourself", { w: 4, h: 2, he: -1 }, "I gave a eulogy when nobody else would at {emp}."],
        ["Invite the room to share memories", { w: 5, s: 1, h: 2 }, "I invited a room to share memories at {emp}."],
        ["Keep the service short", { w: 2, h: 1 }, "I kept a silent funeral short at {emp}."],
      ],
    },
    {
      t: "Parishioner Wants Cash", s: "dollar-bill", p: "cust",
      d: "{first} asks for money from the parish fund at {emp} for a bill they will not explain.",
      c: [
        ["Ask what it is for first", { w: 4, s: 1, h: 1 }, "I asked a parishioner what parish money was for at {emp}."],
        ["Give it quietly", { w: 2, m: -100, h: 2 }, "I gave parish money quietly to a parishioner at {emp}."],
        ["Refuse and offer the food bank", { w: 3, h: 1, r: -1 }, "I refused cash and offered the food bank at {emp}."],
      ],
    },
    {
      t: "Midnight Sick Call", s: "hospital", p: "cust",
      d: "The phone at {emp} rings at midnight: a hospital says {first} is dying and asking for you.",
      c: [
        ["Go now", { w: 4, he: -3, h: 2 }, "I went to a hospital at midnight for a dying parishioner."],
        ["Pray on the phone instead", { w: 2, h: 1 }, "I prayed on the phone with a dying parishioner at {emp}."],
        ["Send the deacon and stay", { w: 1, r: -2, h: 1 }, "I sent a deacon to a dying parishioner at {emp}."],
      ],
    },
    {
      t: "Sermon Runs Long", s: "mic",
      d: "Your sermon at {emp} goes twenty minutes past the end of the service, and the back rows are standing up.",
      c: [
        ["Wrap it up right there", { w: 4, s: 1, h: 2 }, "I wrapped up an overlong sermon at {emp}."],
        ["Finish the point you were making", { w: 2, h: 1 }, "I finished a long sermon at {emp}."],
        ["Cut to the closing blessing", { w: 3, h: 2 }, "I cut a long sermon to the closing blessing at {emp}."],
      ],
    },
  ]);

  // ================================================================== RESTAURANT KITCHEN
  J.addCareer(["Line Cook", "Short Order Cook", "Saucier", "Junior Sous Chef", "Sous Chef", "Restaurant Worker"], [
    {
      t: "Ticket Printer Won't Stop", s: "receipt",
      d: "The printer at {emp} keeps spitting tickets and the rail is now three feet deep.",
      c: [
        ["Cook in the order that makes sense", { w: 6, he: -4 }, "I sorted a deep rail of tickets by cooking order at {emp}."],
        ["Cook whatever is fastest", { w: 3, h: -2 }, "I cooked whatever was fastest to clear a rail at {emp}."],
        ["Ask the floor to slow orders", { w: 4, s: 1, r: -1 }, "I asked the floor to slow orders at {emp}."],
      ],
    },
    {
      t: "Sauce Breaks", s: "pan-of-food",
      d: "The sauce at {emp} splits ten minutes before service and there is no cream left to fix it.",
      c: [
        ["Rebuild it from the stock", { w: 5, he: -2, s: 1 }, "I rebuilt a broken sauce from stock at {emp}."],
        ["Serve it anyway", { w: -4, h: -2 }, "I served a split sauce at {emp}."],
        ["Change the special", { w: 4, s: 1, h: 1 }, "I changed a special when a sauce broke at {emp}."],
      ],
    },
    {
      t: "Walk-In Door Left Open", s: "door",
      d: "Someone left the walk-in at {emp} open overnight and the temperature is already in the danger zone.",
      c: [
        ["Check every item and toss what is warm", { w: 4, h: 3, m: -200 }, "I tossed warm food after a walk-in was left open at {emp}."],
        ["Chill it fast and hope", { w: 2, he: -3, h: -2 }, "I quick-chilled food from an open walk-in at {emp}."],
        ["Blame the closing crew", { w: -3, r: -3, h: -1 }, "I blamed the closing crew for an open walk-in at {emp}."],
      ],
    },
    {
      t: "New Cook on the Grill", s: "man-cook", p: "cw",
      d: "{first} is on the grill for the first time at {emp} and is burning every second steak.",
      c: [
        ["Jump on the grill beside them", { w: 6, he: -3, r: 3 }, "I jumped on the grill beside a new cook at {emp}."],
        ["Move them to prep", { w: 4, r: 1, h: 1 }, "I moved a new cook to prep mid-service at {emp}."],
        ["Let them learn the hard way", { w: -4, h: -2, r: -2 }, "I let a new cook burn steaks on the grill at {emp}."],
      ],
    },
    {
      t: "Sent Back Twice", s: "steak", p: "cust",
      d: "A steak at {emp} comes back twice, and {first} says it is still not what they ordered.",
      c: [
        ["Cook a new one yourself", { w: 4, m: -30, h: 2 }, "I cooked a fresh steak after two send-backs at {emp}."],
        ["Explain the temperature scale", { w: 2, h: -1 }, "I explained steak temperatures to a customer at {emp}."],
        ["Offer a different dish", { w: 3, h: 2, m: -20 }, "I offered a different dish after two send-backs at {emp}."],
      ],
    },
    {
      t: "Prep List Not Done", s: "clipboard",
      d: "The morning prep list at {emp} was never finished, and dinner service starts in an hour.",
      c: [
        ["Prep everything fast", { w: 6, he: -4, h: -2 }, "I rushed a full prep list before dinner at {emp}."],
        ["Cut the menu down", { w: 3, s: 1, r: -2 }, "I cut a menu down for missing prep at {emp}."],
        ["Ask the morning crew to stay", { w: 4, r: -3 }, "I asked a morning crew to stay and finish prep at {emp}."],
      ],
    },
  ]);

  // ================================================================== RESTAURANT FLOOR
  J.addCareer(["Host", "Server", "Head Waiter", "Food Runner", "Expeditor"], [
    {
      t: "Table Not Ready", s: "chair", p: "cust",
      d: "{first} has a reservation at {emp} but the table is still full of the last party's plates.",
      c: [
        ["Seat them at the bar with a drink", { w: 4, m: -8, h: 2 }, "I seated a waiting party at the bar with a drink at {emp}."],
        ["Reset the table fast", { w: 4, he: -2, h: 1 }, "I reset a table fast for a reservation at {emp}."],
        ["Ask them to wait in the doorway", { w: -3, h: -2 }, "I left a reservation waiting in the doorway at {emp}."],
      ],
    },
    {
      t: "Wrong Table's Food", s: "food-tray", p: "cust",
      d: "You set a plate in front of {first} at {emp} and realize it belongs to the table behind them.",
      c: [
        ["Apologize and take it back", { w: 3, h: 2 }, "I took back a misdelivered plate at {emp}."],
        ["Let them keep it, comp the dish", { w: 1, m: -20, h: 1 }, "I let a customer keep a misdelivered dish at {emp}."],
        ["Say nothing and deliver the right food", { w: -2, h: -1 }, "I said nothing about a misdelivered plate at {emp}."],
      ],
    },
    {
      t: "Regular Won't Sit Anywhere Else", s: "wine", p: "cust",
      d: "{first} has sat at the same corner table at {emp} for years and it is already taken.",
      c: [
        ["Find the closest table and comp dessert", { w: 3, m: -15, h: 2 }, "I comped dessert for a regular's lost table at {emp}."],
        ["Ask the other party to move", { w: -2, r: -2, h: 1 }, "I asked a party to move for a regular at {emp}."],
        ["Tell them the table is taken", { w: 1, h: -1 }, "I told a regular their table was taken at {emp}."],
      ],
    },
    {
      t: "Party of Fourteen Walks In", s: "users",
      d: "Fourteen people with no reservation walk into {emp} on a Friday night and the kitchen is already behind.",
      c: [
        ["Seat them and warn the kitchen", { w: 6, he: -3, r: 1 }, "I seated a walk-in party of fourteen at {emp}."],
        ["Split them across two tables", { w: 4, s: 1, h: 1 }, "I split a party of fourteen across tables at {emp}."],
        ["Turn them away", { w: -3, h: 1 }, "I turned away a party of fourteen at {emp}."],
      ],
    },
    {
      t: "Tip Split Fight", s: "dollar-bill", p: "cw",
      d: "The tip pool at {emp} comes out uneven, and {first} says you stole their table's tips.",
      c: [
        ["Show the whole pool sheet", { w: 4, s: 1, h: 1 }, "I showed the tip pool sheet to settle a fight at {emp}."],
        ["Give them the difference", { w: 2, m: -40, h: 2 }, "I paid a coworker the difference in a tip dispute at {emp}."],
        ["Tell them to take it to the manager", { w: 1, r: -3, h: -1 }, "I sent a tip dispute to the manager at {emp}."],
      ],
    },
    {
      t: "Allergy Question", s: "pill", p: "cust",
      d: "{first} at {emp} says they are allergic to nuts and asks if the special is safe, and nobody knows.",
      c: [
        ["Go ask the chef directly", { w: 5, s: 1, h: 2 }, "I checked a nut allergy with the chef at {emp}."],
        ["Say it is probably fine", { w: -6, h: -3 }, "I guessed on a nut allergy at {emp}.", 0.4, { w: -10, m: -500, h: -5 }, "A customer I guessed for had an allergic reaction at {emp}."],
        ["Suggest a dish you know is safe", { w: 4, h: 2 }, "I suggested a safe dish for a nut allergy at {emp}."],
      ],
    },
  ]);

  // ================================================================== BAR / SOMMELIER
  J.addCareer(["Jr. Bartender", "Sr. Bartender", "Introductory Sommelier", "Master Sommelier"], [
    {
      t: "Corked Bottle", s: "wine-bottle", p: "cust",
      d: "{first} at {emp} orders an expensive bottle and it smells like wet cardboard when you open it.",
      c: [
        ["Take it back and open another", { w: 4, m: -40, h: 2 }, "I replaced a corked bottle for a guest at {emp}."],
        ["Say it is supposed to smell that way", { w: 1, h: -3 }, "I told a guest a corked wine was normal at {emp}."],
        ["Let them taste and decide", { w: 3, s: 1, h: 1 }, "I let a guest taste a suspect bottle at {emp}."],
      ],
    },
    {
      t: "Last Call Argument", s: "beer-mugs", p: "cust",
      d: "{first} at {emp} has had four drinks and wants one more after last call.",
      c: [
        ["Refuse and offer water", { w: 3, h: 2, r: -1 }, "I refused a last drink and offered water at {emp}."],
        ["Pour it quietly", { w: 2, m: 12, h: -2 }, "I poured an extra drink after last call at {emp}."],
        ["Call the manager over", { w: 2, r: -2, h: 1 }, "I called a manager over a last call argument at {emp}."],
      ],
    },
    {
      t: "Cocktail Comes Back", s: "cocktail-bar", p: "cust",
      d: "{first} sends back a cocktail at {emp} saying it tastes nothing like the one they had last week.",
      c: [
        ["Remake it to the spec sheet", { w: 4, h: 2 }, "I remade a cocktail to spec after a send-back at {emp}."],
        ["Ask what they remember about it", { w: 5, s: 1, h: 1 }, "I asked a guest to describe a cocktail they remembered at {emp}."],
        ["Say the recipe has not changed", { w: 1, h: -2 }, "I told a guest a cocktail recipe had not changed at {emp}."],
      ],
    },
    {
      t: "New Bartender Overpours", s: "beer", p: "cw",
      d: "{first} is pouring doubles into singles at {emp}, and the register cannot explain the gap.",
      c: [
        ["Show them the pour count", { w: 4, r: 2, h: 1 }, "I taught a new bartender the pour count at {emp}."],
        ["Cover the gap from the tip jar", { w: 2, r: 1, m: -50 }, "I covered an overpour gap from the tip jar at {emp}."],
        ["Report it to the bar manager", { w: 2, r: -3 }, "I reported overpouring to the bar manager at {emp}."],
      ],
    },
    {
      t: "Tasting for a Table", s: "wine", p: "cust",
      d: "A table at {emp} wants a sommelier tasting across six wines, and the dining room is packed.",
      c: [
        ["Give them the full tasting", { w: 5, he: -2, m: 80 }, "I ran a six wine tasting during a packed service at {emp}."],
        ["Shorten it to three pours", { w: 3, s: 1, h: 1 }, "I shortened a wine tasting to three pours at {emp}."],
        ["Hand them the wine list instead", { w: -2, h: 1 }, "I handed a wine list over instead of a tasting at {emp}."],
      ],
    },
    {
      t: "Register Short at Close", s: "case-money",
      d: "The register at {emp} is eighty dollars short at close and you were on it most of the night.",
      c: [
        ["Count everything again slowly", { w: 5, he: -1, s: 1 }, "I recounted a short register at {emp} until I found it."],
        ["Put in the difference yourself", { w: 2, m: -80, h: 2 }, "I covered a short register from my own pocket at {emp}."],
        ["Write it off and go home", { w: -3, h: 1 }, "I wrote off a short register at {emp}."],
      ],
    },
  ]);

  // ================================================================== CAFETERIA / BEVERAGE CART
  J.addCareer(["Cafeteria Worker", "Beverage Cart Attendant"], [
    {
      t: "Tray Line Runs Out", s: "food-tray",
      d: "The hot line at {emp} runs out of the main dish with two hundred students still coming through.",
      c: [
        ["Stretch it with a second side", { w: 5, s: 1, h: 1 }, "I stretched a cafeteria dish with a second side at {emp}."],
        ["Tell them it is gone", { w: -2, h: 1 }, "I told a lunch line the main dish was gone at {emp}."],
        ["Send for more from the back", { w: 4, he: -2, h: 1 }, "I sent for more food during a cafeteria rush at {emp}."],
      ],
    },
    {
      t: "Free Food for a Friend", s: "salad", p: "cust",
      d: "{first} at {emp} slides their tray past the register with the main dish hidden under a napkin.",
      c: [
        ["Charge them for it", { w: 3, r: -2, h: 1 }, "I charged a student for hidden food at {emp}."],
        ["Let it go this once", { w: -2, h: 2 }, "I let a student slide with hidden food at {emp}."],
        ["Report it to the lunch supervisor", { w: 2, r: -3 }, "I reported a student hiding food at {emp}."],
      ],
    },
    {
      t: "Cart Tips on the Hill", s: "golf-ball",
      d: "The beverage cart at {emp} takes a turn too fast on a wet slope and everything starts sliding.",
      c: [
        ["Jump off and steady the cart", { w: 4, he: -3, h: -1 }, "I steadied a tipping beverage cart at {emp}."],
        ["Let it spill and restock", { w: -3, m: -60 }, "I let a beverage cart spill on a hill at {emp}."],
        ["Radio the clubhouse for a tow", { w: 3, s: 1, h: 1 }, "I radioed for a tow after a cart tipped at {emp}."],
      ],
    },
    {
      t: "Ice Machine Dies", s: "drink",
      d: "The ice machine at {emp} quits on the hottest afternoon of the month and the coolers are already low.",
      c: [
        ["Buy bagged ice from the store", { w: 4, m: -60, h: 2 }, "I bought bagged ice when a machine died at {emp}."],
        ["Serve drinks warmer", { w: -2, h: -1 }, "I served warm drinks while an ice machine was down at {emp}."],
        ["Call maintenance and limit sales", { w: 2, s: 1, h: 1 }, "I called maintenance and limited sales at {emp}."],
      ],
    },
    {
      t: "Allergy in the Lunchroom", s: "pill", p: "cust",
      d: "A student at {emp} starts swelling after lunch and their friends point at the tray you served.",
      c: [
        ["Call the nurse and read the tray", { w: 6, h: 2, s: 1 }, "I called a nurse and checked a lunch tray at {emp}."],
        ["Say it was not your station", { w: -5, h: -3 }, "I denied my station when a student had a reaction at {emp}."],
        ["Walk the student to the office", { w: 5, he: -1, h: 2 }, "I walked a reacting student to the office at {emp}."],
      ],
    },
    {
      t: "Member Wants It Free", s: "golf-flag", p: "cust",
      d: "{first}, a club member at {emp}, says the drinks are included in their membership and refuses to pay.",
      c: [
        ["Check with the clubhouse", { w: 3, s: 1, h: 1 }, "I checked a member's drink tab with the clubhouse at {emp}."],
        ["Comp it and log it", { w: 2, m: -25, h: 1 }, "I comped a member's drinks and logged it at {emp}."],
        ["Insist on payment", { w: 1, h: -2, r: -2 }, "I insisted a club member pay for drinks at {emp}."],
      ],
    },
  ]);

  // ================================================================== FUNERAL DIRECTOR / MORTICIAN
  J.addCareer(["Funeral Director", "Mortician"], [
    {
      t: "Wrong Name on the Card", s: "coffin",
      d: "The memorial cards at {emp} came back from the printer with the wrong name on every one.",
      c: [
        ["Stand at the door and correct it quietly", { w: 4, h: 2 }, "I corrected wrong memorial cards at the door of {emp}."],
        ["Hand them out anyway", { w: -2, r: -3, h: -1 }, "I handed out memorial cards with the wrong name at {emp}."],
        ["Print new ones overnight", { w: 5, he: -3, m: -80 }, "I reprinted memorial cards overnight at {emp}."],
      ],
    },
    {
      t: "Family Argues Over Ashes", s: "funeral-urn", p: "cust",
      d: "Two siblings at {emp} start arguing over who keeps the ashes, and they are getting loud in the chapel.",
      c: [
        ["Take them to a private room", { w: 4, h: 2 }, "I moved an arguing family to a private room at {emp}."],
        ["Suggest dividing them", { w: 2, h: 1, r: -1 }, "I suggested dividing ashes between siblings at {emp}."],
        ["Let them settle it", { w: -3, h: -2 }, "I let siblings argue over ashes at {emp}."],
      ],
    },
    {
      t: "Body Arrives Late", s: "hearse-black",
      d: "The body at {emp} is an hour late and the family is already seated in the chapel.",
      c: [
        ["Delay the service and explain", { w: 3, h: 2 }, "I delayed a funeral when the body arrived late at {emp}."],
        ["Start without the body", { w: -4, h: -2, r: -2 }, "I started a funeral before the body arrived at {emp}."],
        ["Call the transport and stall", { w: 4, s: 1, h: 1 }, "I called transport and stalled a service at {emp}."],
      ],
    },
    {
      t: "Casket Scratched", s: "coffin",
      d: "A casket at {emp} arrives with a deep scratch down the side that will face the aisle.",
      c: [
        ["Repair and touch it up", { w: 4, he: -3, s: 1 }, "I repaired a scratched casket before a service at {emp}."],
        ["Turn it so the scratch faces the wall", { w: 2, h: 1 }, "I turned a scratched casket away from the aisle at {emp}."],
        ["Tell the family and order another", { w: 3, h: 2, m: -120 }, "I told a family a casket was scratched and replaced it at {emp}."],
      ],
    },
    {
      t: "Price Talk at the Wrong Time", s: "dollar-bill", p: "cust",
      d: "{first} wants to discuss the full cost of the funeral while standing beside the open casket at {emp}.",
      c: [
        ["Move them to the office gently", { w: 4, h: 2 }, "I moved a cost discussion to the office at {emp}."],
        ["Quote the price there", { w: 2, h: -1 }, "I quoted a funeral price beside a casket at {emp}."],
        ["Offer to talk tomorrow", { w: 3, h: 2, m: -40 }, "I offered to discuss funeral costs the next day at {emp}."],
      ],
    },
    {
      t: "Restoration Doesn't Look Right", s: "mirror",
      d: "The family at {emp} wants an open casket, but your restoration work is not close enough.",
      c: [
        ["Work on it until it is right", { w: 5, he: -4, s: 1 }, "I kept working on a restoration until it looked right at {emp}."],
        ["Suggest a closed casket", { w: 3, h: 2, r: -1 }, "I suggested a closed casket at {emp}."],
        ["Let them see it as it is", { w: -3, h: -2 }, "I let a family see an unfinished restoration at {emp}."],
      ],
    },
  ]);

  // ================================================================== MOURNERS
  J.addCareer(["Professional Mourner", "Silent Mourner", "Mourning Specialist"], [
    {
      t: "Too Loud at the Service", s: "coffin",
      d: "Your wailing at {emp} is drowning out the priest, and the front row keeps turning around.",
      c: [
        ["Quiet down to a whisper", { w: 3, h: 2 }, "I quieted my wailing during a service at {emp}."],
        ["Keep the family's requested intensity", { w: 2, r: -2, h: -1 }, "I kept wailing loudly during a service at {emp}."],
        ["Step outside until the eulogy ends", { w: 4, s: 1, h: 2 }, "I stepped out during a eulogy at {emp}."],
      ],
    },
    {
      t: "Family Wants More Tears", s: "face-crying", p: "cust",
      d: "{first} at {emp} says the mourners are not emotional enough and asks for a louder performance.",
      c: [
        ["Give them what they paid for", { w: 4, m: 40, h: -1 }, "I gave a louder mourning performance at {emp}."],
        ["Explain that grief is not a show", { w: 2, h: 2, r: -2 }, "I told a family grief is not a performance at {emp}."],
        ["Add another mourner", { w: 3, s: 1, m: -50 }, "I brought in another mourner for a service at {emp}."],
      ],
    },
    {
      t: "Same Family Again", s: "funeral-urn", p: "cust",
      d: "You show up at {emp} and realize {first} hired you for their father's funeral last spring too.",
      c: [
        ["Do the job and say nothing", { w: 3, h: 1 }, "I mourned for a family I had served before at {emp}."],
        ["Offer your condolences privately", { w: 4, h: 2 }, "I offered private condolences to a repeat family at {emp}."],
        ["Ask if they need something else", { w: 4, s: 1, h: 2 }, "I asked a grieving family if they needed more at {emp}."],
      ],
    },
    {
      t: "Photographer in the Way", s: "camera",
      d: "A photographer at {emp} keeps stepping into the aisle and blocking the family from the graveside.",
      c: [
        ["Ask them to move behind the row", { w: 3, h: 1, r: -1 }, "I asked a photographer to move at a graveside service."],
        ["Block them with your body", { w: 2, h: 1, r: -2 }, "I blocked a photographer during a graveside service."],
        ["Tell the family to handle it", { w: -2, h: -1 }, "I told a family to handle a photographer at a funeral."],
      ],
    },
    {
      t: "No One Else Came", s: "church",
      d: "Only you and the funeral director are at {emp} for a service, and the deceased has no family left.",
      c: [
        ["Stay for the whole service", { w: 3, h: 3 }, "I stayed through a funeral with no other mourners at {emp}."],
        ["Say a few words yourself", { w: 4, h: 3, s: 1 }, "I said a few words at a funeral with no family at {emp}."],
        ["Leave after the reading", { w: -2, h: -1 }, "I left early from a funeral with no family at {emp}."],
      ],
    },
    {
      t: "Payment Is Late", s: "dollar-bill", p: "cw",
      d: "The funeral home at {emp} has not paid you for three services, and {first} keeps promising next week.",
      c: [
        ["Ask for a payment plan in writing", { w: 4, s: 1, h: 1 }, "I asked a funeral home for a written payment plan at {emp}."],
        ["Keep working and wait", { w: 2, h: -1, m: -50 }, "I kept mourning for an unpaid funeral home at {emp}."],
        ["Refuse the next service", { w: 3, r: -3, h: 1 }, "I refused a service over unpaid work at {emp}."],
      ],
    },
  ]);

  // ================================================================== TEACHERS
  J.addCareer(["History Teacher", "School Teacher"], [
    {
      t: "Lesson Plan Falls Flat", s: "book",
      d: "Half the class at {emp} is asleep ten minutes into the lesson, and the other half is on their phones.",
      c: [
        ["Throw out the plan and ask questions", { w: 5, s: 1, h: 1 }, "I ditched a flat lesson plan for questions at {emp}."],
        ["Push through the material", { w: 2, h: -1 }, "I pushed through a flat lesson at {emp}."],
        ["Show a film instead", { w: -2, h: 2 }, "I put on a film when a lesson fell flat at {emp}."],
      ],
    },
    {
      t: "Parent Demands a Better Grade", s: "clipboard", p: "cust",
      d: "{first} at {emp} says their child deserves a B and that the essay was better than you scored it.",
      c: [
        ["Walk through the rubric together", { w: 4, h: 2 }, "I walked a parent through a grading rubric at {emp}."],
        ["Bump the grade to end it", { w: 1, h: -2, r: -2 }, "I bumped a grade to end a parent complaint at {emp}."],
        ["Offer a rewrite for partial credit", { w: 4, s: 1, h: 1 }, "I offered a rewrite for partial credit at {emp}."],
      ],
    },
    {
      t: "Substitute Never Showed", s: "elementary-school",
      d: "No substitute arrived at {emp}, and thirty students are in the hall with nobody in charge.",
      c: [
        ["Take the class on your prep period", { w: 6, he: -3, h: 1 }, "I covered a class on my prep period at {emp}."],
        ["Send them to the library", { w: 2, s: 1, h: 1 }, "I sent an unsupervised class to the library at {emp}."],
        ["Report it and wait for admin", { w: -2, h: -1 }, "I reported an unsupervised class and waited at {emp}."],
      ],
    },
    {
      t: "Kid Sleeps Every Day", s: "bed-person", p: "cust",
      d: "{first} falls asleep at {emp} every morning and has stopped turning in work.",
      c: [
        ["Ask them what is happening at home", { w: 5, h: 3 }, "I asked a student why they kept falling asleep at {emp}."],
        ["Send them to the nurse", { w: 3, s: 1, h: 1 }, "I sent a sleeping student to the nurse at {emp}."],
        ["Write them up for sleeping", { w: -4, h: -3 }, "I wrote up a student for sleeping in class at {emp}."],
      ],
    },
    {
      t: "Field Trip Money Missing", s: "bus",
      d: "The field trip envelope at {emp} is forty dollars short the morning of the trip.",
      c: [
        ["Count it with a second teacher", { w: 5, s: 2, h: 1 }, "I counted a short trip envelope with a second teacher at {emp}."],
        ["Cover it from your own pocket", { w: 2, m: -40, h: 2 }, "I covered a short field trip envelope at {emp}."],
        ["Cancel the trip", { w: -4, h: -1 }, "I cancelled a field trip over missing money at {emp}."],
      ],
    },
    {
      t: "Principal Wants Scores Up", s: "chart-up",
      d: "The principal at {emp} wants test scores up by spring and suggests cutting the subjects that do not count.",
      c: [
        ["Teach the whole curriculum anyway", { w: 2, h: 2, s: 1 }, "I kept the full curriculum despite test pressure at {emp}."],
        ["Add test prep two days a week", { w: 5, h: 1 }, "I added two test prep days a week at {emp}."],
        ["Cut the arts and focus on the test", { w: 4, h: -3 }, "I cut non-tested subjects to raise scores at {emp}."],
      ],
    },
  ]);

  // ================================================================== NUDE ART MODEL
  J.addCareer(["Nude Art Model"], [
    {
      t: "Heating Fails in the Studio", s: "man-artist",
      d: "The heat at {emp} goes out mid-session and the studio is close to freezing.",
      c: [
        ["Keep the pose and push through", { w: 4, he: -4, h: -2 }, "I held a pose in an unheated studio at {emp}."],
        ["Ask for a break and a robe", { w: 3, h: 2 }, "I asked for a robe break in a cold studio at {emp}."],
        ["End the session early", { w: -3, h: 2 }, "I ended a session early when the heat failed at {emp}."],
      ],
    },
    {
      t: "Student Won't Stop Staring", s: "eye", p: "cust",
      d: "One student in the class at {emp} has stopped drawing and is just staring, and it is making you uncomfortable.",
      c: [
        ["Say it out loud to the instructor", { w: 4, h: 3, r: -2 }, "I told an instructor a student was staring at {emp}."],
        ["Cover up until the break", { w: 2, h: 2 }, "I covered up until a break when a student stared at {emp}."],
        ["Ignore it and hold the pose", { w: 1, h: -2 }, "I ignored a staring student at {emp}."],
      ],
    },
    {
      t: "Pose Lasts Too Long", s: "palette",
      d: "The instructor at {emp} forgets the time and the pose runs twenty minutes past the plan.",
      c: [
        ["Hold it and mention it after", { w: 4, he: -4, h: -1 }, "I held a long pose past the plan at {emp}."],
        ["Break the pose to stretch", { w: 2, h: 2 }, "I broke a long pose to stretch at {emp}."],
        ["Call out the time", { w: 3, s: 1, h: 1 }, "I called out the time during a long pose at {emp}."],
      ],
    },
    {
      t: "Photographer Wants More", s: "camera", p: "cust",
      d: "{first} at {emp} asks for poses that were not in the agreement and offers extra cash.",
      c: [
        ["Stick to the signed agreement", { w: 4, h: 3, r: -1 }, "I stuck to a signed modeling agreement at {emp}."],
        ["Take the extra cash", { w: 2, m: 150, h: -3 }, "I accepted extra poses for cash at {emp}."],
        ["Ask for it in writing first", { w: 4, s: 2, h: 1 }, "I asked for new poses in writing at {emp}."],
      ],
    },
    {
      t: "Someone Recognizes You", s: "selfie-studio", p: "cust",
      d: "A student at {emp} suddenly says they know you from somewhere and starts whispering to the person next to them.",
      c: [
        ["Finish the session professionally", { w: 4, h: 2 }, "I finished a session after being recognized at {emp}."],
        ["Ask the instructor to step in", { w: 3, h: 2, r: -1 }, "I asked an instructor to step in after being recognized at {emp}."],
        ["Leave before the session ends", { w: -3, h: 1 }, "I left a session early after being recognized at {emp}."],
      ],
    },
    {
      t: "Rate Went Down", s: "painting-sky",
      d: "The studio at {emp} cuts the hourly rate for next term and says everyone else agreed.",
      c: [
        ["Negotiate a higher rate", { w: 4, r: 1, m: 40 }, "I negotiated a higher modeling rate at {emp}."],
        ["Accept the cut and keep the work", { w: 2, m: -20, h: 1 }, "I accepted a lower modeling rate at {emp}."],
        ["Find another studio", { w: 3, m: 30, r: -2 }, "I moved to another studio after a rate cut at {emp}."],
      ],
    },
  ]);

  // ================================================================== HORSE JOCKEY
  J.addCareer(["Horse Jockey"], [
    {
      t: "Weight Cut Before the Race", s: "balance-scale",
      d: "Your mount at {emp} carries a weight that means you have to drop three pounds by Friday.",
      c: [
        ["Cut safely and pace it", { w: 3, he: -4, h: 1 }, "I cut weight safely before a race at {emp}."],
        ["Skip meals all week", { w: 5, he: -8, h: -3 }, "I starved myself to make race weight at {emp}."],
        ["Withdraw from the ride", { w: -2, h: 2 }, "I withdrew from a ride over race weight at {emp}."],
      ],
    },
    {
      t: "Horse Won't Load", s: "racehorse1",
      d: "Your horse at {emp} refuses the starting gate and the stewards are already looking at the clock.",
      c: [
        ["Calm the horse and try again", { w: 5, he: -2, s: 1 }, "I calmed a horse that refused the gate at {emp}."],
        ["Force it in with the handlers", { w: 2, he: -4, h: -1 }, "I forced a horse into the gate at {emp}."],
        ["Scratch the ride", { w: -4, h: 2 }, "I scratched a ride when the horse would not load at {emp}."],
      ],
    },
    {
      t: "Favored Horse Pulled", s: "racing-track-circuit-1", p: "cw",
      d: "The trainer at {emp} pulls the favored horse from your race and puts you on the backup.",
      c: [
        ["Ride the backup like it is the favorite", { w: 5, s: 1, h: 1 }, "I rode a backup horse like a favorite at {emp}."],
        ["Argue with the trainer", { w: -3, r: -3, h: -1 }, "I argued with a trainer over a mount at {emp}."],
        ["Ask another stable for a ride", { w: 3, r: -1, m: 50 }, "I found another ride after being pulled at {emp}."],
      ],
    },
    {
      t: "Fall on the Final Turn", s: "ambulance",
      d: "You come off your horse at {emp} on the last turn and land hard in the dirt.",
      c: [
        ["Get up and walk it off", { w: 3, he: -4, h: -2 }, "I got up after a fall on the final turn at {emp}."],
        ["Stay down and wait for the medic", { w: 2, he: -1, h: 2 }, "I waited for a medic after a race fall at {emp}."],
        ["Try to remount and finish", { w: 1, he: -6, h: -3 }, "I tried to remount after a fall at {emp}."],
      ],
    },
    {
      t: "Owner Wants the Whip", s: "bull", p: "cust",
      d: "{first}, the owner, tells you at {emp} to use the whip harder down the stretch, past what you think is fair.",
      c: [
        ["Ride within the rules", { w: 4, h: 2, r: -2 }, "I rode within whip rules against an owner's request at {emp}."],
        ["Do what the owner wants", { w: 3, h: -3, r: -3 }, "I used the whip harder for an owner at {emp}."],
        ["Report the request to the stewards", { w: 2, s: 1, h: 2, r: -4 }, "I reported an owner's whip request at {emp}."],
      ],
    },
    {
      t: "Bad Draw, Bad Lane", s: "carnival-horse",
      d: "You draw the outside post at {emp} on a track where nobody has won from there all season.",
      c: [
        ["Push hard for the rail early", { w: 6, he: -3 }, "I pushed for the rail from an outside post at {emp}."],
        ["Save the horse for the stretch", { w: 3, s: 1, h: 1 }, "I saved a horse for the stretch from a bad post at {emp}."],
        ["Accept the loss and protect the horse", { w: -1, h: 2 }, "I protected my horse from a bad post draw at {emp}."],
      ],
    },
  ]);

  // ================================================================== INSURANCE AGENT
  J.addCareer(["Insurance Agent"], [
    {
      t: "Claim Looks Wrong", s: "file-cabinet", p: "cust",
      d: "{first} describes a fender bender at {emp} that does not match the photos in the file.",
      c: [
        ["Verify every detail before paying", { w: 5, s: 2 }, "I verified a suspicious claim before paying it at {emp}."],
        ["Pay it and move on", { w: 2, m: -100, h: -1 }, "I paid a suspicious claim at {emp}."],
        ["Flag it to the fraud team", { w: 3, r: -3, h: 2 }, "I flagged a suspicious claim to fraud at {emp}."],
      ],
    },
    {
      t: "Client Wants Too Little", s: "house", p: "cust",
      d: "{first} wants the lowest policy on a house that floods every spring, and says the bank will not check.",
      c: [
        ["Explain the flood risk clearly", { w: 4, h: 3 }, "I explained flood risk to a client at {emp}."],
        ["Sell the cheap policy", { w: 2, m: 80, h: -2 }, "I sold a cheap policy despite flood risk at {emp}."],
        ["Offer a cheaper flood rider", { w: 5, s: 1, m: 40 }, "I found a cheaper flood rider for a client at {emp}."],
      ],
    },
    {
      t: "Policy Canceled by Mistake", s: "memo",
      d: "A clerical error at {emp} canceled a family's coverage, and they only found out at the hospital.",
      c: [
        ["Reinstate it backdated", { w: 5, h: 3, s: 1 }, "I backdated a wrongly canceled policy at {emp}."],
        ["Follow the system and apologize", { w: -2, h: -1 }, "I followed the system on a canceled policy at {emp}."],
        ["Escalate to your manager", { w: 4, h: 1 }, "I escalated a wrongly canceled policy at {emp}."],
      ],
    },
    {
      t: "Storm Claims Everywhere", s: "cloud-thunder",
      d: "A storm at {emp} dumps two hundred claims on your desk and the company wants them closed in a week.",
      c: [
        ["Process them carefully in order", { w: 6, he: -4, h: 1 }, "I worked through a storm of insurance claims at {emp}."],
        ["Auto-approve the small ones", { w: 5, m: -200, h: -1 }, "I auto-approved small storm claims at {emp}."],
        ["Ask for more staff", { w: 4, s: 1, h: 2 }, "I asked for more staff on storm claims at {emp}."],
      ],
    },
    {
      t: "Commission Cut", s: "chart-down",
      d: "The company at {emp} changes the commission structure and cuts your pay without warning.",
      c: [
        ["Renegotiate with your manager", { w: 4, r: -1, m: 100 }, "I renegotiated my insurance commission at {emp}."],
        ["Take it and sell harder", { w: 5, he: -3, m: 200 }, "I sold harder after a commission cut at {emp}."],
        ["Start looking at other agencies", { w: 2, s: 1, h: 1 }, "I started looking elsewhere after a pay cut at {emp}."],
      ],
    },
    {
      t: "Friend Wants a Favor", s: "handshake", p: "cust",
      d: "{first}, an old friend, asks you at {emp} to hide a recent accident on their application.",
      c: [
        ["Refuse and explain the fraud risk", { w: 2, r: -2, h: 3 }, "I refused to hide an accident on an application at {emp}."],
        ["Do it for the friendship", { w: 2, m: 60, h: -4 }, "I hid an accident on a friend's application at {emp}.", 0.5, { w: -9, m: -700, h: -5 }, "A policy I falsified for a friend was caught in an audit."],
        ["Help them file it honestly", { w: 5, s: 1, h: 2 }, "I helped a friend file an honest insurance application at {emp}."],
      ],
    },
  ]);

  // ================================================================== JEWELER
  J.addCareer(["Jeweler"], [
    {
      t: "Stone Doesn't Match the Paper", s: "diamond-black",
      d: "A customer's diamond at {emp} comes back from grading a color off from the certificate.",
      c: [
        ["Tell the customer and redo the paperwork", { w: 3, h: 3, m: -100 }, "I told a customer their diamond grading did not match at {emp}."],
        ["Keep the old certificate", { w: -4, h: -3 }, "I kept an outdated diamond certificate at {emp}."],
        ["Question the grading lab first", { w: 4, s: 1, h: 1 }, "I questioned a grading lab over a diamond at {emp}."],
      ],
    },
    {
      t: "Ring Resize by Friday", s: "gold-ring", p: "cust",
      d: "{first} needs a ring resized at {emp} for a proposal on Friday, and the bench is already full.",
      c: [
        ["Stay late and finish it", { w: 5, he: -2, m: 60, h: 1 }, "I stayed late to resize a ring for a proposal at {emp}."],
        ["Promise Friday and hope", { w: 2, h: -1 }, "I promised a Friday ring resize at {emp}.", 0.45, { w: -7, h: -3, m: -100 }, "A ring I promised for Friday was not ready at {emp}."],
        ["Offer a loaner ring", { w: 4, s: 1, h: 2 }, "I offered a loaner ring while resizing at {emp}."],
      ],
    },
    {
      t: "Stone Falls Out", s: "ring-white-blue", p: "cust",
      d: "A setting you repaired at {emp} comes back a week later with the stone missing and {first} furious.",
      c: [
        ["Replace the stone at your cost", { w: 3, h: 3, m: -250 }, "I replaced a stone that fell out after my repair at {emp}."],
        ["Blame how the customer wore it", { w: -5, h: -3, r: -3 }, "I blamed a customer for a stone that fell out at {emp}."],
        ["Check the setting and offer a fix", { w: 4, s: 1, h: 1 }, "I checked a setting after a lost stone at {emp}."],
      ],
    },
    {
      t: "Haggling Over Gold", s: "encrusted-necklace-blue", p: "cust",
      d: "{first} at {emp} wants thirty percent off a gold necklace because a store across town has a sale.",
      c: [
        ["Offer a smaller discount", { w: 3, m: 60, h: 1 }, "I gave a small discount on a gold necklace at {emp}."],
        ["Hold the price", { w: 2, h: 1, r: -2 }, "I held the price on a gold necklace at {emp}."],
        ["Match the other store", { w: 4, m: 30, h: 2 }, "I matched a rival store's price at {emp}."],
      ],
    },
    {
      t: "Bench Mistake", s: "magnifier",
      d: "You nick the band while setting a stone at {emp}, and the customer is due to pick it up in an hour.",
      c: [
        ["Polish it out properly", { w: 4, he: -2, s: 1 }, "I polished out a bench nick before a pickup at {emp}."],
        ["Tell the customer and discount", { w: 3, h: 2, m: -60 }, "I told a customer about a bench nick and discounted at {emp}."],
        ["Hand it over and hope", { w: -3, h: -2 }, "I handed over a nicked ring at {emp}."],
      ],
    },
    {
      t: "Appraisal Conflict", s: "balance-scale",
      d: "Your appraisal at {emp} comes in far below what the customer paid, and they want you to change it.",
      c: [
        ["Stand by the appraisal", { w: 3, h: 2, s: 1 }, "I stood by a low jewelry appraisal at {emp}."],
        ["Raise the number a little", { w: 2, m: 50, h: -2 }, "I raised an appraisal to please a customer at {emp}."],
        ["Explain what drives the value", { w: 5, h: 2 }, "I explained jewelry value to a disappointed customer at {emp}."],
      ],
    },
  ]);

  // ================================================================== JR. ARCHITECT
  J.addCareer(["Jr. Architect"], [
    {
      t: "Code Violation in the Plan", s: "clipboard",
      d: "You spot a stairwell in your drawings at {emp} that does not meet fire code, and it is already out for review.",
      c: [
        ["Flag it and redraw today", { w: 6, he: -3, s: 2 }, "I redrew a stairwell that failed fire code at {emp}."],
        ["Let the reviewer catch it", { w: -5, h: -2 }, "I let a code violation go to review at {emp}."],
        ["Ask a senior architect quietly", { w: 4, r: 1, h: 1 }, "I asked a senior architect about a code issue at {emp}."],
      ],
    },
    {
      t: "Senior Changes Everything", s: "pencil", p: "cw",
      d: "{first} redraws your whole floor plan at {emp} the night before a client meeting.",
      c: [
        ["Learn from the changes", { w: 4, r: 2, s: 1 }, "I studied a senior architect's redesign at {emp}."],
        ["Ask them to walk you through it", { w: 5, r: 1, h: 1 }, "I asked a senior to explain a redesign at {emp}."],
        ["Push back on the changes", { w: 2, r: -3, h: -1 }, "I pushed back on a senior's redesign at {emp}."],
      ],
    },
    {
      t: "Client Wants It Cheaper", s: "cityscape", p: "cust",
      d: "{first} at {emp} cuts the budget by a fifth and still wants the same square footage.",
      c: [
        ["Redesign with cheaper materials", { w: 5, s: 1, h: 1 }, "I redesigned a building on a cut budget at {emp}."],
        ["Explain what has to go", { w: 4, h: 2 }, "I explained what a budget cut would cost at {emp}."],
        ["Say yes and worry later", { w: -3, h: -1 }, "I agreed to a cut budget without changes at {emp}."],
      ],
    },
    {
      t: "Permit Rejected", s: "memo",
      d: "The city rejects the permit for {emp} over a setback rule nobody mentioned in the brief.",
      c: [
        ["Revise the plan to fit", { w: 5, he: -2, s: 1 }, "I revised a plan after a permit rejection at {emp}."],
        ["Appeal the rejection", { w: 3, s: 1, h: 1 }, "I appealed a permit rejection at {emp}."],
        ["Tell the client the project is delayed", { w: -2, h: 2 }, "I told a client a permit rejection delayed work at {emp}."],
      ],
    },
    {
      t: "Site Visit in the Rain", s: "cloud-rain",
      d: "The site visit at {emp} happens in pouring rain, and the contractor wants answers on the spot.",
      c: [
        ["Walk the site and take notes", { w: 4, he: -2, s: 1 }, "I walked a rainy construction site at {emp}."],
        ["Take photos from the truck", { w: 2, h: 1 }, "I took photos from the truck on a rainy site at {emp}."],
        ["Reschedule the visit", { w: -2, h: 2 }, "I rescheduled a site visit for rain at {emp}."],
      ],
    },
    {
      t: "Model Breaks Before Review", s: "clamp",
      d: "The scale model for {emp} collapses in the case an hour before the review.",
      c: [
        ["Glue it back together fast", { w: 5, he: -2 }, "I rebuilt a broken scale model before a review at {emp}."],
        ["Present the drawings instead", { w: 3, s: 1, h: 1 }, "I presented drawings when a model broke at {emp}."],
        ["Ask for a new review date", { w: -3, h: 1 }, "I asked for a new review when a model broke at {emp}."],
      ],
    },
  ]);

  // ================================================================== POSTAL
  J.addCareer(["Jr. Mail Carrier", "Mail Carrier", "Sr. Mail Carrier"], [
    {
      t: "Dog Loose on the Route", s: "dog",
      d: "A gate is open at {emp} and a dog is already between you and the mailbox.",
      c: [
        ["Skip the house and note it", { w: 4, h: 2 }, "I skipped a house with a loose dog on my route at {emp}."],
        ["Try to make friends with it", { w: 2, he: -5 }, "I tried to calm a loose dog on my route at {emp}.", 0.5, { he: -9, h: -3 }, "A loose dog bit me on my mail route at {emp}."],
        ["Call the owner from the truck", { w: 3, s: 1, h: 1 }, "I called a dog owner from my truck at {emp}."],
      ],
    },
    {
      t: "Package Left in the Rain", s: "box", p: "cust",
      d: "{first} says the parcel you left at {emp} sat in the rain all day and the box fell apart.",
      c: [
        ["File a damage claim for them", { w: 4, h: 2 }, "I filed a damage claim for a rainy package at {emp}."],
        ["Say the porch was covered", { w: -3, h: -2, r: -2 }, "I blamed a porch for a rain soaked package at {emp}."],
        ["Use the plastic bag next time", { w: 3, s: 1, h: 1 }, "I started bagging packages at a rainy stop at {emp}."],
      ],
    },
    {
      t: "No Name, No Number", s: "mailbox",
      d: "A letter at {emp} has a street but no name or number, and the handwriting is fading.",
      c: [
        ["Ask the neighbors", { w: 4, he: -1, h: 1 }, "I asked neighbors about a badly addressed letter at {emp}."],
        ["Return it to sender", { w: 2, s: 1 }, "I returned a badly addressed letter to sender at {emp}."],
        ["Guess the house and deliver it", { w: -2, h: -1 }, "I guessed a house for a badly addressed letter at {emp}."],
      ],
    },
    {
      t: "Route Runs Long", s: "truck-white",
      d: "The route at {emp} is an hour behind and the truck is nearly out of fuel.",
      c: [
        ["Call dispatch and finish late", { w: 4, he: -2, h: 1 }, "I called dispatch and finished a late mail route at {emp}."],
        ["Skip the last street", { w: -3, h: -1 }, "I skipped the last street on a late mail route at {emp}."],
        ["Fuel up on your own card", { w: 3, m: -40, h: 2 }, "I paid for fuel to finish a mail route at {emp}."],
      ],
    },
    {
      t: "Signature Nobody Home", s: "open-mailbox", p: "cust",
      d: "A certified letter at {emp} needs a signature and {first} is not home, but the slip is the last one you have.",
      c: [
        ["Try the neighbors for a signature", { w: 3, h: 1, r: -1 }, "I asked neighbors about a certified letter at {emp}."],
        ["Take it back to the office", { w: 2, h: 1 }, "I took a certified letter back to the office from {emp}."],
        ["Leave it in the box unsigned", { w: -4, h: -2 }, "I left a certified letter unsigned at {emp}."],
      ],
    },
    {
      t: "Snow Bank Blocks the Box", s: "cloud-snow",
      d: "A plow at {emp} has buried a whole row of mailboxes under snow and the street is barely passable.",
      c: [
        ["Dig out each box by hand", { w: 5, he: -4, h: 1 }, "I dug out snowed-in mailboxes on my route at {emp}."],
        ["Report the street to the city", { w: 4, s: 1, h: 1 }, "I reported a snowed-in mail street to the city at {emp}."],
        ["Skip the street today", { w: -2, h: 1 }, "I skipped a snowed-in street on my mail route at {emp}."],
      ],
    },
  ]);

  // ================================================================== MAGICIAN / PUPPETEER
  J.addCareer(["Magician", "Puppeteer"], [
    {
      t: "The Trick Fails", s: "top-hat",
      d: "Your big trick at {emp} fails in front of a full crowd and the prop rolls across the floor.",
      c: [
        ["Turn it into a joke and restart", { w: 5, h: 1 }, "I turned a failed magic trick into a joke at {emp}."],
        ["Move straight to the next trick", { w: 3, s: 1 }, "I moved past a failed trick at {emp}."],
        ["End the show early", { w: -5, h: -2 }, "I ended a magic show early after a failed trick at {emp}."],
      ],
    },
    {
      t: "Kid Grabs the Prop", s: "magician", p: "cust",
      d: "A kid in the front row at {emp} grabs the vanishing box and opens it in front of everyone.",
      c: [
        ["Make the kid part of the act", { w: 5, h: 2 }, "I made a kid part of a magic act at {emp}."],
        ["Take it back gently", { w: 3, h: 1 }, "I took a prop back from a kid at {emp}."],
        ["Scold the parents", { w: -3, h: -2, r: -2 }, "I scolded parents during a magic show at {emp}."],
      ],
    },
    {
      t: "Puppet String Snaps", s: "puppeteer",
      d: "The main string on your puppet snaps at {emp} and the arm drops in the middle of the story.",
      c: [
        ["Improvise a broken arm joke", { w: 4, h: 1 }, "I improvised a joke when a puppet string snapped at {emp}."],
        ["Fix it behind the stage", { w: 3, he: -1, s: 1 }, "I fixed a snapped puppet string mid-show at {emp}."],
        ["Switch to the backup puppet", { w: 4, s: 1, h: 1 }, "I switched to a backup puppet at {emp}."],
      ],
    },
    {
      t: "Volunteer Ruins the Bit", s: "hand-waving", p: "cust",
      d: "{first} comes up on stage at {emp} and does the exact opposite of what the trick needs.",
      c: [
        ["Roll with the volunteer", { w: 5, h: 2 }, "I rolled with a difficult volunteer at {emp}."],
        ["Politely swap them out", { w: 3, h: 1 }, "I swapped out a volunteer during a show at {emp}."],
        ["Abandon the bit", { w: -2, h: -1 }, "I abandoned a trick when a volunteer ruined it at {emp}."],
      ],
    },
    {
      t: "Birthday Party Pays Late", s: "birthday-cake", p: "cw",
      d: "{first} booked you for a birthday at {emp} and keeps saying the check is in the mail.",
      c: [
        ["Ask for payment on the day", { w: 4, m: 80, s: 1 }, "I asked for payment on the day at a party at {emp}."],
        ["Let it slide another week", { w: 1, h: -1, m: -60 }, "I let a late party payment slide at {emp}."],
        ["Refuse the next booking", { w: 2, r: -2, h: 1 }, "I refused a booking over late payment at {emp}."],
      ],
    },
    {
      t: "The Secret Gets Out", s: "question-mark",
      d: "Someone in the crowd at {emp} explains how your signature trick works, loudly.",
      c: [
        ["Confess and show a harder version", { w: 5, s: 1, h: 1 }, "I showed a harder trick after mine was explained at {emp}."],
        ["Deny it and move on", { w: 2, h: -1 }, "I denied a trick explanation and moved on at {emp}."],
        ["Make the explainer the volunteer", { w: 4, h: 1 }, "I made a heckler part of the act at {emp}."],
      ],
    },
  ]);

  // ================================================================== LAW FIRM
  J.addCareer(["Paralegal", "Partner"], [
    {
      t: "Discovery Deadline", s: "file-cabinet",
      d: "Ten thousand pages of discovery at {emp} are due at the courthouse by nine tomorrow morning.",
      c: [
        ["Stay all night and finish", { w: 7, he: -5, h: -2 }, "I stayed all night to finish discovery at {emp}."],
        ["Ask for a short extension", { w: 2, h: 2 }, "I asked for an extension on discovery at {emp}."],
        ["Send what is ready and flag the rest", { w: 3, s: 1 }, "I sent partial discovery and flagged the rest at {emp}."],
      ],
    },
    {
      t: "Client Wants to Lie", s: "memo", p: "cust",
      d: "{first} at {emp} wants to change their story before a deposition and asks if that is a problem.",
      c: [
        ["Tell them it is perjury", { w: 4, h: 3, r: -2 }, "I warned a client that changing their story is perjury at {emp}."],
        ["Write down what they say now", { w: 3, s: 1 }, "I wrote down a client's new story before a deposition at {emp}."],
        ["Look the other way", { w: -5, h: -3 }, "I looked the other way when a client wanted to lie at {emp}."],
      ],
    },
    {
      t: "Work Dumped at Five", s: "clock", p: "cw",
      d: "{first} drops a forty page brief on your desk at {emp} at five and says it is needed by morning.",
      c: [
        ["Stay and get it done", { w: 6, he: -4, h: -1 }, "I stayed late to finish a brief dumped at five at {emp}."],
        ["Say you cannot take it tonight", { w: 2, r: -2, h: 2 }, "I refused a last minute brief at {emp}."],
        ["Ask for help from another paralegal", { w: 4, s: 1, r: 1 }, "I split a late brief with another paralegal at {emp}."],
      ],
    },
    {
      t: "Missing Exhibit", s: "Gavel",
      d: "Exhibit C is missing from the trial binder at {emp} and it is your only proof of the key date.",
      c: [
        ["Search every file room", { w: 6, he: -2, s: 1 }, "I searched the file room for a missing exhibit at {emp}."],
        ["Reconstruct it from emails", { w: 5, s: 2, h: 1 }, "I rebuilt a missing exhibit from emails at {emp}."],
        ["Tell the partner it is gone", { w: -4, h: -2, r: -1 }, "I told a partner an exhibit was missing at {emp}."],
      ],
    },
    {
      t: "Billing Hours Questioned", s: "ledger", p: "cw",
      d: "{first} notices you billed sixteen hours on a day with only eight hours of meetings.",
      c: [
        ["Correct the time sheet", { w: 4, s: 2, h: 1 }, "I corrected an inflated time sheet at {emp}."],
        ["Explain the extra work", { w: 3, h: 1 }, "I explained extra billing hours at {emp}."],
        ["Leave it and hope", { w: -5, h: -3 }, "I left inflated billing hours on a sheet at {emp}."],
      ],
    },
    {
      t: "Confidential File Left Out", s: "envelope",
      d: "A confidential client file is sitting open on the copier at {emp} where the whole floor can see it.",
      c: [
        ["Grab it and log the incident", { w: 4, s: 2, h: 1 }, "I secured a confidential file left on a copier at {emp}."],
        ["Close it and put it back", { w: 2, h: 1 }, "I closed a confidential file left on a copier at {emp}."],
        ["Tell the whole office to be careful", { w: -2, h: 1 }, "I warned the office about a confidential file at {emp}."],
      ],
    },
  ]);

  // ================================================================== MONK
  J.addCareer(["Monk"], [
    {
      t: "Silence Broken at Vespers", s: "prayer-beads",
      d: "A phone rings in the chapel at {emp} during vespers and every head turns to you.",
      c: [
        ["Apologize and silence it", { w: 3, h: 2 }, "I silenced a ringing phone during vespers at {emp}."],
        ["Ignore it and keep praying", { w: 2, h: -1 }, "I ignored a ringing phone during vespers at {emp}."],
        ["Leave the chapel to answer", { w: -2, h: 1 }, "I left vespers to answer a phone at {emp}."],
      ],
    },
    {
      t: "Kitchen Duty Assigned", s: "bread", p: "cw",
      d: "The abbot at {emp} puts you on kitchen duty for a month, and {first} says it is because you talked back.",
      c: [
        ["Accept it without complaint", { w: 3, h: 2, r: 2 }, "I accepted kitchen duty without complaint at {emp}."],
        ["Ask the abbot why", { w: 2, r: -1, h: 1 }, "I asked an abbot why I got kitchen duty at {emp}."],
        ["Trade the duty with a brother", { w: 2, r: 2, h: -1 }, "I traded kitchen duty with a brother at {emp}."],
      ],
    },
    {
      t: "Visitor Asks Too Much", s: "church", p: "cust",
      d: "{first} visits {emp} and asks you to explain every rule of the order, then questions all of them.",
      c: [
        ["Answer patiently", { w: 4, h: 2 }, "I answered a visitor's questions about my order at {emp}."],
        ["Invite them to sit in silence", { w: 5, s: 1, h: 1 }, "I invited a questioning visitor to sit in silence at {emp}."],
        ["Cut the visit short", { w: -2, h: 1 }, "I cut a visitor's questions short at {emp}."],
      ],
    },
    {
      t: "Brew Batch Goes Wrong", s: "beer-keg",
      d: "The batch you are brewing at {emp} turns sour, and the abbey sells it to keep the lights on.",
      c: [
        ["Dump it and start over", { w: 2, m: -200, h: 2 }, "I dumped a sour abbey brew batch at {emp}."],
        ["Sell it cheap as a specialty", { w: 4, m: 150, h: -2 }, "I sold a sour brew batch cheaply at {emp}."],
        ["Ask the brothers to pray over it", { w: 3, h: 1, s: 1 }, "I asked the brothers to bless a sour brew at {emp}."],
      ],
    },
    {
      t: "Vow of Poverty Tested", s: "bag-money", p: "cust",
      d: "A donor at {emp} offers you a large personal gift that would be yours to keep, not the abbey's.",
      c: [
        ["Refuse and send it to the abbey", { w: 3, h: 3, m: 200 }, "I sent a personal gift to the abbey at {emp}."],
        ["Keep it quietly", { w: -4, h: -3, m: 300 }, "I kept a personal gift against my vow at {emp}."],
        ["Ask the abbot to decide", { w: 4, s: 1, h: 1 }, "I asked an abbot about a personal gift at {emp}."],
      ],
    },
    {
      t: "Brother Leaves the Order", s: "door",
      d: "A brother at {emp} tells you he is leaving the order after twenty years, and asks you not to tell anyone yet.",
      c: [
        ["Keep his confidence", { w: 3, h: 2 }, "I kept a brother's plan to leave the order secret at {emp}."],
        ["Encourage him to talk to the abbot", { w: 4, s: 1, h: 1 }, "I encouraged a brother to talk to the abbot at {emp}."],
        ["Tell the abbot right away", { w: 2, r: -4, h: 1 }, "I told an abbot a brother was leaving at {emp}."],
      ],
    },
  ]);

  // ================================================================== NUN
  J.addCareer(["Nun"], [
    {
      t: "Student Confesses Something Big", s: "school", p: "cust",
      d: "{first} at {emp} tells you they are in serious trouble and begs you not to tell the principal.",
      c: [
        ["Listen and help them tell the truth", { w: 4, h: 3 }, "I helped a student tell the truth about trouble at {emp}."],
        ["Promise silence", { w: 2, h: 1, r: -2 }, "I promised a student silence about their trouble at {emp}."],
        ["Report it to the principal", { w: 3, h: 1, r: -2 }, "I reported a student's trouble to the principal at {emp}."],
      ],
    },
    {
      t: "Mother Superior Disagrees", s: "latin-cross", p: "cw",
      d: "{first} overrules the way you run the school at {emp} in front of the other sisters.",
      c: [
        ["Accept it and ask to talk after", { w: 3, r: 1, h: 2 }, "I accepted a superior's correction and asked to talk at {emp}."],
        ["Defend your decision there", { w: 2, r: -2, h: -1 }, "I defended my school decision in front of others at {emp}."],
        ["Change the plan quietly", { w: 1, r: -1, h: 1 }, "I quietly changed a school plan after a correction at {emp}."],
      ],
    },
    {
      t: "Donation With Strings", s: "bag-money", p: "cust",
      d: "{first} offers {emp} a big donation but wants the school to drop its music program.",
      c: [
        ["Refuse the donation", { w: 2, m: -300, h: 3 }, "I refused a donation that would cut music at {emp}."],
        ["Take it and cut the program", { w: 4, m: 500, h: -3 }, "I accepted money to cut a music program at {emp}."],
        ["Negotiate a smaller gift", { w: 4, m: 200, s: 1, h: 1 }, "I negotiated a smaller donation with fewer strings at {emp}."],
      ],
    },
    {
      t: "Sick Parishioner at Midnight", s: "hospital",
      d: "A call comes to {emp} at midnight that an old parishioner is asking for you at the hospital.",
      c: [
        ["Go right away", { w: 4, he: -3, h: 2 }, "I went to a hospital at midnight for a parishioner."],
        ["Pray and go at dawn", { w: 2, h: 1 }, "I prayed and went at dawn to a sick parishioner at {emp}."],
        ["Send another sister", { w: 1, r: -1, h: 1 }, "I sent another sister to a sick parishioner at {emp}."],
      ],
    },
    {
      t: "Convent Roof Leaks", s: "house-old",
      d: "The roof at {emp} starts leaking over the dormitory in the middle of a storm.",
      c: [
        ["Climb up and patch it", { w: 4, he: -4, h: 1 }, "I patched a leaking convent roof during a storm at {emp}."],
        ["Move the beds and use buckets", { w: 3, he: -2, h: 2 }, "I moved beds away from a leaking roof at {emp}."],
        ["Call a roofer and wait", { w: 2, m: -150, h: 1 }, "I called a roofer for a leaking convent roof at {emp}."],
      ],
    },
    {
      t: "Obedience Stretched", s: "prayer-beads",
      d: "You are told at {emp} to take a post you do not want, in a town far from the students you know.",
      c: [
        ["Accept the assignment", { w: 3, h: 2, r: 1 }, "I accepted a difficult posting at {emp}."],
        ["Ask for a meeting first", { w: 3, s: 1, h: 1 }, "I asked for a meeting about a difficult posting at {emp}."],
        ["Refuse the assignment", { w: -3, r: -3, h: 2 }, "I refused a posting assigned to me at {emp}."],
      ],
    },
  ]);

  // ================================================================== PHOTOGRAPHER
  J.addCareer(["Photographer"], [
    {
      t: "Bride Wants Every Shot Redone", s: "bride", p: "cust",
      d: "{first} at {emp} says the wedding photos look nothing like the ones on your website.",
      c: [
        ["Reprocess the whole set", { w: 5, he: -3, h: 2 }, "I reprocessed a whole wedding set for a bride at {emp}."],
        ["Explain the style and lighting", { w: 3, h: 1 }, "I explained wedding photo style to a bride at {emp}."],
        ["Offer a partial refund", { w: 2, m: -200, h: 2 }, "I offered a partial refund on wedding photos at {emp}."],
      ],
    },
    {
      t: "Memory Card Corrupted", s: "image-file",
      d: "The card from a shoot at {emp} will not open, and there is no second copy.",
      c: [
        ["Send it to data recovery", { w: 3, m: -250, h: 1 }, "I sent a corrupted photo card to recovery at {emp}."],
        ["Tell the client immediately", { w: 2, h: 3, m: -100 }, "I told a client a photo card was corrupted at {emp}."],
        ["Pretend the shoot did not happen", { w: -5, h: -3, r: -2 }, "I hid a corrupted photo card from a client at {emp}."],
      ],
    },
    {
      t: "Golden Hour Disappears", s: "cloud-rain",
      d: "Clouds roll in at {emp} five minutes before the shoot, and the client paid for golden hour.",
      c: [
        ["Shoot in the overcast light", { w: 5, s: 1, h: 1 }, "I shot portraits in overcast light at {emp}."],
        ["Reschedule for another evening", { w: -1, h: 2 }, "I rescheduled a golden hour shoot at {emp}."],
        ["Fake the light in editing", { w: 4, he: -2, s: 1 }, "I edited golden hour light into photos at {emp}."],
      ],
    },
    {
      t: "Client Wants Free Extras", s: "camera", p: "cust",
      d: "{first} asks at {emp} for fifty extra edits for free because the shoot ran a few minutes short.",
      c: [
        ["Quote a price for extras", { w: 4, m: 80, h: 1 }, "I quoted a price for extra photo edits at {emp}."],
        ["Throw in ten free edits", { w: 3, m: 20, h: 2 }, "I threw in free edits for a client at {emp}."],
        ["Refuse the extra work", { w: 1, r: -2, h: 1 }, "I refused free extra edits at {emp}."],
      ],
    },
    {
      t: "Guest in Every Frame", s: "party-popper", p: "cust",
      d: "A wedding guest at {emp} keeps stepping in front of your lens and waving at the camera.",
      c: [
        ["Ask them to step aside kindly", { w: 3, h: 2 }, "I asked a wedding guest to step out of frame at {emp}."],
        ["Shoot around them", { w: 4, he: -1, s: 1 }, "I shot around an in-the-way guest at {emp}."],
        ["Tell the couple to handle it", { w: -2, h: -1 }, "I asked a couple to handle an in-the-way guest at {emp}."],
      ],
    },
    {
      t: "Flash Dies at the Vows", s: "flashlight",
      d: "Your flash dies at {emp} right as the vows begin and the church is dim.",
      c: [
        ["Push the ISO and keep shooting", { w: 5, s: 2, he: -1 }, "I pushed ISO when my flash died at a wedding at {emp}."],
        ["Borrow a flash from a guest", { w: 3, h: 1, r: -1 }, "I borrowed a flash from a guest at {emp}."],
        ["Stop and change batteries", { w: 2, h: 1 }, "I stopped to change flash batteries during vows at {emp}."],
      ],
    },
  ]);

  // ================================================================== PROFESSOR
  J.addCareer(["Professor"], [
    {
      t: "Plagiarism in the Final", s: "pencil",
      d: "Two final papers at {emp} share whole paragraphs, and both students are graduating this term.",
      c: [
        ["Report both to the board", { w: 4, h: 2, r: -3 }, "I reported two plagiarized finals at {emp}."],
        ["Fail only the obvious one", { w: 2, h: -1 }, "I failed one of two plagiarized papers at {emp}."],
        ["Give them a rewrite", { w: 3, h: 1 }, "I offered rewrites after plagiarism at {emp}."],
      ],
    },
    {
      t: "Student Begs for a Pass", s: "face-pleading", p: "cust",
      d: "{first} is one point short at {emp} and their scholarship depends on the grade.",
      c: [
        ["Offer an extra credit paper", { w: 4, s: 1, h: 2 }, "I offered extra credit to a student one point short at {emp}."],
        ["Hold the grade", { w: 2, h: 1, r: -2 }, "I held a failing grade for a scholarship student at {emp}."],
        ["Round it up", { w: 1, h: 2, s: -1 }, "I rounded up a grade for a scholarship student at {emp}."],
      ],
    },
    {
      t: "Grant Deadline", s: "chart-up",
      d: "A grant proposal at {emp} is due Friday and the preliminary data is not finished.",
      c: [
        ["Work through the night", { w: 7, he: -5, h: -2 }, "I worked nights to finish a grant proposal at {emp}."],
        ["Submit what is solid", { w: 3, s: 1, h: 1 }, "I submitted partial data in a grant proposal at {emp}."],
        ["Skip this cycle", { w: -3, h: 2 }, "I skipped a grant cycle at {emp}."],
      ],
    },
    {
      t: "Lecture Hall Half Empty", s: "panoramic-reading-room",
      d: "Half the class at {emp} has stopped coming, and the ones who show up look at their laptops.",
      c: [
        ["Change the format to discussion", { w: 5, s: 1, h: 1 }, "I changed a lecture to discussion to fill seats at {emp}."],
        ["Add attendance quizzes", { w: 4, h: -1 }, "I added attendance quizzes at {emp}."],
        ["Keep lecturing as planned", { w: -2, h: 1 }, "I kept lecturing to a half empty hall at {emp}."],
      ],
    },
    {
      t: "Coauthor Takes Credit", s: "book", p: "cw",
      d: "{first} presents your shared research at {emp} and never mentions your name.",
      c: [
        ["Raise it privately", { w: 4, r: 1, h: 1 }, "I raised a credit issue with a coauthor at {emp}."],
        ["Confront them at the talk", { w: 2, r: -4, h: -1 }, "I confronted a coauthor at a talk at {emp}."],
        ["Let it go and publish alone next time", { w: 2, h: 2, s: 1 }, "I moved on after a coauthor took credit at {emp}."],
      ],
    },
    {
      t: "Office Hours Nobody Comes", s: "clock",
      d: "You sit at {emp} for two hours of office hours and not one student shows up.",
      c: [
        ["Use the time to grade", { w: 4, he: -1, s: 1 }, "I graded during empty office hours at {emp}."],
        ["Email the class to invite them", { w: 4, s: 1, h: 2 }, "I emailed a class to invite them to office hours at {emp}."],
        ["Cancel office hours", { w: -1, h: 2 }, "I cancelled empty office hours at {emp}."],
      ],
    },
  ]);

  // ================================================================== REAL ESTATE AGENT
  J.addCareer(["Real Estate Agent"], [
    {
      t: "Lowball Offer Twice", s: "for-rent-sign", p: "cust",
      d: "{first} offers twenty percent under asking at {emp} for the second time on a house they clearly love.",
      c: [
        ["Counter with a fair number", { w: 4, m: 200, h: 1 }, "I countered a lowball offer at {emp}."],
        ["Push the seller to accept", { w: 3, m: 400, h: -1 }, "I pushed a seller to take a low offer at {emp}."],
        ["Tell the buyer to look elsewhere", { w: -1, r: -2, h: 1 }, "I told a lowball buyer to look elsewhere at {emp}."],
      ],
    },
    {
      t: "House Fails Inspection", s: "house",
      d: "The inspection at {emp} finds a foundation crack that could kill the deal.",
      c: [
        ["Tell both sides right away", { w: 4, h: 2 }, "I disclosed a foundation crack to both sides at {emp}."],
        ["Get a repair quote before anyone panics", { w: 5, s: 1, h: 1 }, "I got a repair quote for a house at {emp}."],
        ["Hurry the deal before the report lands", { w: 2, m: 300, h: -3 }, "I rushed a deal before an inspection report at {emp}."],
      ],
    },
    {
      t: "Open House Sabotage", s: "house-garden",
      d: "Someone at {emp} leaves a sink running and opens every closet before your open house.",
      c: [
        ["Fix it and reset the house", { w: 5, he: -2 }, "I fixed up a house after sabotage at {emp}."],
        ["Cancel the open house", { w: -2, h: 2 }, "I cancelled an open house after sabotage at {emp}."],
        ["Ask the neighbors who did it", { w: 3, s: 1, h: 1 }, "I asked neighbors about sabotage at an open house at {emp}."],
      ],
    },
    {
      t: "Seller Hides a Problem", s: "warning", p: "cust",
      d: "{first}, the seller, asks you at {emp} not to mention the basement flooding to buyers.",
      c: [
        ["Refuse and disclose it", { w: 2, h: 3, r: -2 }, "I refused to hide basement flooding at {emp}."],
        ["Stay quiet like they asked", { w: 3, m: 300, h: -4 }, "I stayed quiet about basement flooding at {emp}."],
        ["Suggest a pre-inspection", { w: 4, s: 1, h: 2 }, "I suggested a pre-inspection for a flooded basement at {emp}."],
      ],
    },
    {
      t: "Commission Split Fight", s: "dollar-bill", p: "cw",
      d: "{first} claims half the commission at {emp} on a sale you brought in yourself.",
      c: [
        ["Show the paperwork", { w: 4, s: 1, h: 1 }, "I used paperwork to settle a commission split at {emp}."],
        ["Split it to keep the peace", { w: 2, m: -200, h: 2 }, "I split a commission to keep the peace at {emp}."],
        ["Take it to the broker", { w: 3, r: -2 }, "I took a commission dispute to the broker at {emp}."],
      ],
    },
    {
      t: "Deal Falls Apart at Closing", s: "handshake",
      d: "The buyer's loan at {emp} is denied the morning of closing, and the truck is already packed.",
      c: [
        ["Call every lender you know", { w: 6, he: -3, m: 100 }, "I called lenders when a closing loan fell through at {emp}."],
        ["Help them find a rental", { w: 4, h: 2, m: -100 }, "I helped a buyer find a rental after a failed closing at {emp}."],
        ["Walk away and keep the deposit", { w: 2, m: 200, h: -3 }, "I walked away from a failed closing at {emp}."],
      ],
    },
  ]);

  // ================================================================== STOCKBROKER
  J.addCareer(["Stockbroker"], [
    {
      t: "All In on One Stock", s: "stock-general-green", p: "cust",
      d: "{first} wants their whole retirement at {emp} in one company they saw on the news.",
      c: [
        ["Refuse and build a spread", { w: 4, h: 3 }, "I refused to put a retirement in one stock at {emp}."],
        ["Do what the client asks", { w: 2, m: 200, h: -3 }, "I put a client's retirement in one stock at {emp}."],
        ["Compromise with a partial position", { w: 4, s: 1, m: 100 }, "I built a partial position for a client at {emp}."],
      ],
    },
    {
      t: "Market Drops at Open", s: "chart-down",
      d: "The market at {emp} opens down six percent and the phone lines are all lit.",
      c: [
        ["Call your biggest clients first", { w: 6, he: -3, h: 1 }, "I called big clients during a market drop at {emp}."],
        ["Send one calm update to everyone", { w: 5, s: 1, h: 2 }, "I sent a calm market update to clients at {emp}."],
        ["Wait for the floor to stabilize", { w: -2, h: 2 }, "I waited out a market drop before calling clients at {emp}."],
      ],
    },
    {
      t: "Insider Tip Offered", s: "secret-agent-spy-gadgets", p: "cust",
      d: "{first} at {emp} tells you a merger is coming and suggests you buy before it is public.",
      c: [
        ["Refuse and report it", { w: 2, s: 2, h: 3, r: -3 }, "I reported an insider tip offered at {emp}."],
        ["Buy quietly", { w: 3, m: 800, h: -4 }, "I traded on an insider tip at {emp}.", 0.5, { w: -10, m: -1500, h: -5 }, "An insider trade I made was caught by regulators."],
        ["Tell them to stop talking", { w: 3, h: 1 }, "I told a client to stop talking about an insider tip at {emp}."],
      ],
    },
    {
      t: "Bonus Depends on the Quarter", s: "stack-money",
      d: "Your bonus at {emp} comes down to the last week of the quarter, and one big client is wavering.",
      c: [
        ["Win the client back honestly", { w: 6, m: 300, h: 1 }, "I won back a big client before quarter end at {emp}."],
        ["Churn the account for fees", { w: 4, m: 500, h: -3 }, "I churned an account for fees at {emp}."],
        ["Accept a smaller bonus", { w: -2, h: 3 }, "I accepted a smaller bonus at {emp}."],
      ],
    },
    {
      t: "Client Panics and Sells Low", s: "falling-leaf", p: "cust",
      d: "{first} wants out of everything at {emp} at the bottom of a dip.",
      c: [
        ["Talk them off the ledge", { w: 5, h: 2 }, "I talked a panicking client out of selling low at {emp}."],
        ["Process the sell order", { w: 3, m: 100, h: -1 }, "I processed a panic sell order at {emp}."],
        ["Sell half to calm them", { w: 4, s: 1, h: 2 }, "I sold half a portfolio to calm a client at {emp}."],
      ],
    },
    {
      t: "Compliance Asks About Trades", s: "magnifier",
      d: "Compliance at {emp} flags three trades from your desk and wants the emails behind them.",
      c: [
        ["Hand over everything", { w: 3, s: 2, h: 2 }, "I handed all trade emails to compliance at {emp}."],
        ["Delete the sketchy ones", { w: -5, h: -3 }, "I deleted emails before a compliance review at {emp}.", 0.5, { w: -10, m: -800, h: -5 }, "Deleted emails came back in a compliance review at {emp}."],
        ["Ask a lawyer before replying", { w: 3, s: 1, h: 1 }, "I asked a lawyer before replying to compliance at {emp}."],
      ],
    },
  ]);

  // ================================================================== VIOLIN PLAYER
  J.addCareer(["Violin Player"], [
    {
      t: "String Snaps Mid-Show", s: "violin-maple",
      d: "A string snaps at {emp} during the second movement and the whole section can hear it.",
      c: [
        ["Swap the string during the rest", { w: 5, s: 1, he: -1 }, "I swapped a snapped violin string during a rest at {emp}."],
        ["Play the rest on three strings", { w: 4, he: -2 }, "I finished a movement on three strings at {emp}."],
        ["Sit out until the break", { w: -3, h: 1 }, "I sat out after a string snapped at {emp}."],
      ],
    },
    {
      t: "Concertmaster Wants Faster", s: "musical-score", p: "cw",
      d: "{first} at {emp} pushes the tempo faster than the conductor's beat, and the section is splitting.",
      c: [
        ["Follow the conductor", { w: 4, h: 2, r: -2 }, "I followed the conductor over a concertmaster at {emp}."],
        ["Match the concertmaster", { w: 3, r: 2, h: -1 }, "I matched a concertmaster's faster tempo at {emp}."],
        ["Raise it at the break", { w: 4, s: 1, r: 1 }, "I raised a tempo problem at the break at {emp}."],
      ],
    },
    {
      t: "Audition for First Chair", s: "violin-black",
      d: "The first chair audition at {emp} is next week, and the excerpt list is brutal.",
      c: [
        ["Practice every spare hour", { w: 6, he: -4, h: -1 }, "I practiced every spare hour for a first chair audition at {emp}."],
        ["Audition with your strengths", { w: 4, s: 1, h: 1 }, "I auditioned with my strengths for first chair at {emp}."],
        ["Skip the audition", { w: -2, h: 2 }, "I skipped a first chair audition at {emp}."],
      ],
    },
    {
      t: "Student Won't Practice", s: "musical-note", p: "cust",
      d: "{first} shows up at {emp} having not touched the violin all week, again.",
      c: [
        ["Make practice a game", { w: 4, s: 1, h: 2 }, "I made violin practice a game for a student at {emp}."],
        ["Talk to the parents", { w: 3, h: 1 }, "I talked to parents about a student who would not practice at {emp}."],
        ["Drop the student", { w: -2, r: -2, h: 1 }, "I dropped a student who would not practice at {emp}."],
      ],
    },
    {
      t: "Instrument Left in the Cold", s: "cloud-snow",
      d: "Your violin sits in a cold car at {emp} for hours and the tuning pegs will not hold.",
      c: [
        ["Let it warm slowly in the case", { w: 3, h: 2, s: 1 }, "I warmed a cold violin slowly before a show at {emp}."],
        ["Tune it fast and play", { w: 2, he: -2 }, "I tuned a cold violin quickly at {emp}.", 0.5, { he: -6, m: -400, h: -3 }, "A cold violin cracked when I tuned it fast at {emp}."],
        ["Borrow a backup instrument", { w: 4, m: -100, h: 1 }, "I borrowed a backup violin after a cold night at {emp}."],
      ],
    },
    {
      t: "Orchestra Budget Cut", s: "chart-down",
      d: "The orchestra at {emp} cuts two positions, and everyone is waiting to hear who is out.",
      c: [
        ["Accept a pay cut to save a job", { w: 4, h: 2, m: -150 }, "I took a pay cut to save a job at {emp}."],
        ["Wait and hope for the best", { w: 2, h: -1 }, "I waited through an orchestra budget cut at {emp}."],
        ["Look for teaching work", { w: 3, s: 1, m: 100 }, "I looked for teaching work after a budget cut at {emp}."],
      ],
    },
  ]);

  // ================================================================== WATER SLIDE TESTER
  J.addCareer(["Water Slide Tester"], [
    {
      t: "Slide Too Fast at the End", s: "water-slide",
      d: "The new slide at {emp} dumps riders out faster than the landing pool can handle.",
      c: [
        ["Close it and report the speed", { w: 5, h: 2, s: 1 }, "I closed a too-fast water slide and reported it at {emp}."],
        ["Test it a few more times", { w: 4, he: -2 }, "I tested a fast water slide again at {emp}."],
        ["Add mats and keep it open", { w: 2, he: -3, h: -1 }, "I added mats to a fast water slide at {emp}."],
      ],
    },
    {
      t: "Kid Too Short for the Slide", s: "slide", p: "cust",
      d: "{first} is a head under the height sign at {emp} and their parents are already at the top.",
      c: [
        ["Stop them at the stairs", { w: 4, h: 3, r: -1 }, "I stopped an undersized kid at a water slide at {emp}."],
        ["Let them ride with a parent", { w: 2, h: 1 }, "I let an undersized kid ride with a parent at {emp}."],
        ["Let them go and watch closely", { w: -3, h: -2 }, "I let an undersized kid on a slide at {emp}."],
      ],
    },
    {
      t: "Water Pump Fails", s: "gear",
      d: "The main pump at {emp} dies and the slides are running dry at the top.",
      c: [
        ["Shut the slides down", { w: 3, h: 2 }, "I shut down slides when a pump failed at {emp}."],
        ["Run the small pumps only", { w: 4, s: 1, h: 1 }, "I ran slides on backup pumps at {emp}."],
        ["Keep everyone riding and hope", { w: -4, h: -2 }, "I kept slides running on a dead pump at {emp}."],
      ],
    },
    {
      t: "Rider Stuck Midway", s: "warning", p: "cust",
      d: "A rider at {emp} stops halfway down the slide and cannot get moving again.",
      c: [
        ["Shut the slide and help them down", { w: 5, h: 2 }, "I shut a slide and helped a stuck rider down at {emp}."],
        ["Send water to push them", { w: 3, s: 1 }, "I sent water to move a stuck rider at {emp}."],
        ["Tell them to scoot down", { w: 2, h: 1 }, "I told a stuck rider to scoot down at {emp}."],
      ],
    },
    {
      t: "Heat Wave Crowd", s: "sun",
      d: "It is a hundred degrees at {emp} and the line for the slide is an hour long in the sun.",
      c: [
        ["Open the shade and water stations", { w: 5, s: 1, h: 2 }, "I opened shade and water stations in a heat wave at {emp}."],
        ["Push riders through faster", { w: 4, he: -3, h: -1 }, "I pushed riders through faster in a heat wave at {emp}."],
        ["Cap the line and turn people away", { w: -2, h: 1 }, "I capped a water slide line in a heat wave at {emp}."],
      ],
    },
    {
      t: "Report Says Close It", s: "clipboard",
      d: "Your safety report at {emp} says the slide needs a weld repair, and the owner wants it open for the weekend.",
      c: [
        ["Hold the line and keep it closed", { w: 3, h: 3, r: -3 }, "I kept a slide closed over a needed weld at {emp}."],
        ["Open it for the weekend", { w: 5, m: 300, h: -4 }, "I opened a slide against a safety report at {emp}.", 0.5, { w: -12, m: -1200, h: -5, he: -4 }, "A slide I opened with a bad weld failed and hurt a rider."],
        ["Call the welding inspector first", { w: 4, s: 2, h: 2 }, "I called an inspector about a slide weld at {emp}."],
      ],
    },
  ]);

  // ================================================================== WORM PICKER
  J.addCareer(["Worm Picker"], [
    {
      t: "Rain Brings the Worms", s: "cloud-rain",
      d: "It rains all night at {emp} and the ground is perfect for worms, but the bait shop wants them by noon.",
      c: [
        ["Pick from dawn until noon", { w: 6, he: -4, m: 80 }, "I picked worms from dawn to noon after rain at {emp}."],
        ["Pick a smaller load", { w: 2, h: 2, m: 40 }, "I picked a smaller worm load after rain at {emp}."],
        ["Ask a friend to help", { w: 4, r: 2, m: 50 }, "I got a friend to help pick worms at {emp}."],
      ],
    },
    {
      t: "Bait Shop Cuts the Price", s: "fishing-pole", p: "cust",
      d: "{first} at {emp} says worms are worth half what they were last week.",
      c: [
        ["Hold out for the old price", { w: 3, m: 40, r: -2 }, "I held out for a better worm price at {emp}."],
        ["Take the cut and sell", { w: 2, m: 30, h: 1 }, "I sold worms at a cut price at {emp}."],
        ["Call another bait shop", { w: 4, s: 1, m: 60 }, "I called another bait shop about worm prices at {emp}."],
      ],
    },
    {
      t: "Back Gives Out", s: "man-worker",
      d: "Your back seizes at {emp} halfway through a can and the bucket is only half full.",
      c: [
        ["Stretch and finish slowly", { w: 3, he: -4, h: -1 }, "I stretched and finished a worm bucket slowly at {emp}."],
        ["Stop and rest for the day", { w: -2, h: 3 }, "I stopped picking worms early with a bad back at {emp}."],
        ["Switch to a kneeler", { w: 4, he: -2, m: -30 }, "I switched to a kneeler after back pain at {emp}."],
      ],
    },
    {
      t: "Competitor on Your Patch", s: "outdoor-rubber-boot", p: "cw",
      d: "{first} is picking on the same wet field you have worked at {emp} for years.",
      c: [
        ["Share the patch and split the load", { w: 3, h: 2, r: 2 }, "I shared a worm patch with another picker at {emp}."],
        ["Move to a quieter field", { w: 4, s: 1 }, "I moved to another field when a rival arrived at {emp}."],
        ["Tell them to leave", { w: 2, r: -3, h: -1 }, "I told a rival worm picker to leave at {emp}."],
      ],
    },
    {
      t: "Can't Fill the Order", s: "worm",
      d: "A shop at {emp} orders a thousand worms for a tournament, and the dry weather has them deep.",
      c: [
        ["Dig deeper and longer", { w: 6, he: -5, m: 120 }, "I dug deep to fill a big worm order at {emp}."],
        ["Deliver what you have", { w: 2, m: 40, h: 1 }, "I delivered a short worm order at {emp}."],
        ["Find another picker to fill it", { w: 3, s: 1, m: 60 }, "I found another picker to fill a worm order at {emp}."],
      ],
    },
    {
      t: "Sun Dries the Ground", s: "sun",
      d: "A dry week at {emp} means the worms are a foot down and the work is twice as hard.",
      c: [
        ["Soak the ground first", { w: 4, he: -2, m: -20 }, "I soaked a field to bring worms up at {emp}."],
        ["Wait for rain", { w: -3, h: 2 }, "I waited for rain instead of picking worms at {emp}."],
        ["Pick a shaded creek bank", { w: 3, s: 1, h: 1 }, "I picked worms on a shaded creek bank at {emp}."],
      ],
    },
  ]);

  // ================================================================== WRITER
  J.addCareer(["Writer"], [
    {
      t: "Blank Page, Due Friday", s: "notebook",
      d: "The manuscript at {emp} is due Friday and you have eight thousand words that go nowhere.",
      c: [
        ["Cut the eight thousand and restart", { w: 4, h: 2, s: 1 }, "I cut eight thousand bad words and restarted at {emp}."],
        ["Write through the night", { w: 6, he: -4, h: -2 }, "I wrote through the night to hit a deadline at {emp}."],
        ["Ask the editor for a week", { w: 2, h: 2 }, "I asked an editor for more time at {emp}."],
      ],
    },
    {
      t: "Editor Cuts the Best Scene", s: "scissors", p: "cw",
      d: "{first} wants the scene you love cut from the book at {emp}, and the reason is a good one.",
      c: [
        ["Cut it and trust the edit", { w: 5, s: 1, h: 1 }, "I cut my favorite scene on an editor's advice at {emp}."],
        ["Fight to keep it", { w: 2, r: -2, h: -1 }, "I fought to keep a scene in my book at {emp}."],
        ["Rewrite it shorter", { w: 5, s: 2, h: 2 }, "I rewrote a favorite scene shorter at {emp}."],
      ],
    },
    {
      t: "Advance Runs Out", s: "bankruptcy",
      d: "The advance from {emp} is gone and the next book is only half drafted.",
      c: [
        ["Take a day job and write nights", { w: 4, he: -3, m: 200, h: 1 }, "I took a day job and wrote at night after an advance ran out."],
        ["Write faster and cheaper", { w: 4, h: -2, m: 100 }, "I wrote faster to stretch a thin advance at {emp}."],
        ["Ask for another advance", { w: 2, m: 300, r: -2 }, "I asked for another book advance at {emp}."],
      ],
    },
    {
      t: "Plagiarism Accusation", s: "text-file",
      d: "Someone online says your book at {emp} copies another one, and the posts are spreading.",
      c: [
        ["Post your drafts and timelines", { w: 4, s: 1, h: 2 }, "I posted my drafts to answer a plagiarism claim at {emp}."],
        ["Ignore the accusations", { w: -3, h: 1 }, "I ignored a plagiarism accusation about my book at {emp}."],
        ["Ask the publisher's lawyer to respond", { w: 3, s: 2, h: 1 }, "I asked a publisher's lawyer about a plagiarism claim at {emp}."],
      ],
    },
    {
      t: "Publisher Wants a Sequel", s: "book", p: "cust",
      d: "{first} at {emp} offers a contract for a sequel, but you ended the story on purpose.",
      c: [
        ["Take the contract and find a new angle", { w: 5, m: 500, h: 1 }, "I signed for a sequel and found a new angle at {emp}."],
        ["Decline and keep the ending", { w: 2, h: 3, m: -200 }, "I declined a sequel to protect my ending at {emp}."],
        ["Write a prequel instead", { w: 4, s: 1, m: 300 }, "I pitched a prequel instead of a sequel at {emp}."],
      ],
    },
    {
      t: "Signing, Nobody Shows", s: "books",
      d: "You sit at {emp} for two hours at a book signing and only the store cat comes by.",
      c: [
        ["Read a chapter to the staff", { w: 3, s: 1, h: 2 }, "I read to bookstore staff when nobody came to a signing at {emp}."],
        ["Sign stock and leave early", { w: 2, h: 1 }, "I signed stock and left a quiet book signing at {emp}."],
        ["Walk the store and hand out flyers", { w: 4, he: -1, h: 1 }, "I handed out flyers at my own book signing at {emp}."],
      ],
    },
  ]);

  // ================================================================== LIBRARY
  J.addCareer(["Clerk", "Library Assistant"], [
    {
      t: "Overdue for Ten Years", s: "book", p: "cust",
      d: "{first} returns a book at {emp} that was due in 1998 and wants the fine waived.",
      c: [
        ["Waive it and welcome them back", { w: 4, h: 3 }, "I waived a ten year overdue fine at {emp}."],
        ["Charge the capped fine", { w: 3, m: 10, h: -1 }, "I charged the capped fine on a 1998 book at {emp}."],
        ["Ask the manager to decide", { w: 3, s: 1, h: 1 }, "I asked a manager about a 1998 overdue book at {emp}."],
      ],
    },
    {
      t: "Kid Hiding in the Stacks", s: "panoramic-reading-room", p: "cust",
      d: "A child at {emp} is hiding between the shelves after closing and will not come out.",
      c: [
        ["Sit nearby and talk gently", { w: 5, h: 3 }, "I coaxed a hiding child out of the stacks at {emp}."],
        ["Call their parents", { w: 4, s: 1, h: 1 }, "I called parents about a child hiding in the library at {emp}."],
        ["Call security", { w: 2, r: -1, h: 1 }, "I called security about a child hiding at {emp}."],
      ],
    },
    {
      t: "Book Sale Chaos", s: "books",
      d: "The book sale at {emp} starts in ten minutes and every box is still sealed.",
      c: [
        ["Open and sort everything fast", { w: 6, he: -3 }, "I opened and sorted boxes before a book sale at {emp}."],
        ["Start late and sort as you go", { w: 2, h: 1 }, "I started a book sale late and sorted as I went at {emp}."],
        ["Ask for volunteers", { w: 4, s: 1, r: 1 }, "I got volunteers to sort books before a sale at {emp}."],
      ],
    },
    {
      t: "Computer Lab Full", s: "imac",
      d: "Every computer at {emp} is taken and a line of people needs to print job applications.",
      c: [
        ["Set a fifteen minute limit", { w: 5, s: 1, h: 1 }, "I set a time limit on library computers at {emp}."],
        ["Print the applications yourself", { w: 4, he: -2, h: 2 }, "I printed job applications for people at {emp}."],
        ["Tell them to come back later", { w: -3, h: 1 }, "I told people to come back later for computers at {emp}."],
      ],
    },
    {
      t: "Request to Ban a Book", s: "newspaper", p: "cust",
      d: "{first} at {emp} wants a book removed from the shelves because they say it is inappropriate.",
      c: [
        ["Explain the review process", { w: 4, s: 1, h: 2 }, "I explained a book review process to a patron at {emp}."],
        ["Pull the book to avoid a fight", { w: -3, h: -2, r: -3 }, "I pulled a challenged book at {emp}."],
        ["Hand it to the library director", { w: 3, h: 1 }, "I handed a book challenge to the director at {emp}."],
      ],
    },
    {
      t: "Shelving Cart Left Out", s: "books",
      d: "A cart of unshelved books at {emp} has been sitting in the aisle for two days and someone keeps knocking it over.",
      c: [
        ["Shelve every one properly", { w: 5, he: -2, s: 1 }, "I shelved a forgotten cart of books at {emp}."],
        ["Move it behind the desk", { w: 2, h: 1 }, "I moved a shelving cart out of an aisle at {emp}."],
        ["Leave it for the next shift", { w: -2, h: 1 }, "I left a cart of books for the next shift at {emp}."],
      ],
    },
  ]);

  // ================================================================== FITNESS INSTRUCTOR
  J.addCareer(["Fitness Instructor"], [
    {
      t: "Class Too Full", s: "gym",
      d: "Forty people at {emp} squeeze into a room built for twenty and the fire code is not happy.",
      c: [
        ["Cap the class and turn people away", { w: 3, h: 2, r: -2 }, "I capped an overfull fitness class at {emp}."],
        ["Run it anyway and watch the room", { w: 5, he: -3, h: -1 }, "I taught an overfull class at {emp}."],
        ["Add a second class after", { w: 5, he: -3, s: 1 }, "I added a second class for overflow at {emp}."],
      ],
    },
    {
      t: "Member Ignores Form", s: "man-lifting-weights", p: "cust",
      d: "{first} at {emp} keeps deadlifting with a rounded back and waves you off when you correct them.",
      c: [
        ["Stop the set and demonstrate", { w: 4, h: 3, r: -1 }, "I stopped a member to fix their deadlift form at {emp}."],
        ["Let them lift their way", { w: 1, h: -2 }, "I let a member lift with bad form at {emp}."],
        ["Give them a lighter program", { w: 4, s: 1, h: 2 }, "I gave a member a safer lifting program at {emp}."],
      ],
    },
    {
      t: "Music Dies in Spin Class", s: "speaker-off",
      d: "The sound system at {emp} dies ten minutes into a full spin class.",
      c: [
        ["Keep the class going with your voice", { w: 5, he: -3, h: 1 }, "I coached a spin class without music at {emp}."],
        ["Use a phone and a small speaker", { w: 4, s: 1, h: 1 }, "I used a phone speaker to finish a spin class at {emp}."],
        ["End class early", { w: -4, h: 2 }, "I ended a spin class early when the music died at {emp}."],
      ],
    },
    {
      t: "New Year Crowd", s: "calendar-flip",
      d: "The first week of January at {emp} brings triple the usual sign-ups and half of them will quit by March.",
      c: [
        ["Give every new member a plan", { w: 6, he: -3, h: 2 }, "I built plans for a New Year crowd at {emp}."],
        ["Run bigger, simpler classes", { w: 5, s: 1, h: 1 }, "I ran bigger classes for New Year sign-ups at {emp}."],
        ["Push the expensive packages", { w: 4, m: 300, h: -1 }, "I sold expensive packages to New Year members at {emp}."],
      ],
    },
    {
      t: "Injury in the Back Row", s: "ambulance", p: "cust",
      d: "{first} at {emp} goes down holding a knee in the middle of a jump sequence.",
      c: [
        ["Stop class and treat the knee", { w: 5, h: 2 }, "I stopped a fitness class to treat a knee injury at {emp}."],
        ["Tell them to walk it off", { w: -5, h: -3 }, "I told an injured member to walk it off at {emp}."],
        ["Call for the gym medic", { w: 4, s: 1, h: 2 }, "I called a gym medic for an injured member at {emp}."],
      ],
    },
    {
      t: "Client Wants a Free Session", s: "dollar-bill", p: "cust",
      d: "{first} at {emp} says the last session did not count because they were tired and wants a free one.",
      c: [
        ["Offer a discounted session", { w: 3, m: 20, h: 1 }, "I offered a discounted training session at {emp}."],
        ["Hold the policy", { w: 2, h: 1, r: -2 }, "I held the session policy for a client at {emp}."],
        ["Give one free session", { w: 4, m: -40, h: 2 }, "I gave a client one free session at {emp}."],
      ],
    },
  ]);

  // ================================================================== GYM RECEPTION
  J.addCareer(["Gym Receptionist", "Yoga Receptionist"], [
    {
      t: "Membership Cancellation", s: "memo", p: "cust",
      d: "{first} at {emp} wants to cancel but the contract has four months left.",
      c: [
        ["Explain the contract clearly", { w: 4, h: 2 }, "I explained a gym contract to a canceling member at {emp}."],
        ["Offer to pause the membership", { w: 5, m: 40, h: 2 }, "I offered to pause a gym membership at {emp}."],
        ["Let them cancel anyway", { w: 2, m: -100, h: 1 }, "I cancelled a gym membership early at {emp}."],
      ],
    },
    {
      t: "Yoga Class Double Booked", s: "calendar-flip",
      d: "Two instructors at {emp} both show up for the six o'clock yoga class and the room only fits one.",
      c: [
        ["Ask one to teach the next hour", { w: 4, s: 1, h: 1 }, "I moved one of two double booked yoga classes at {emp}."],
        ["Combine both classes", { w: 2, h: -1 }, "I combined two yoga classes in one room at {emp}."],
        ["Cancel one class and apologize", { w: -2, h: 2 }, "I cancelled a double booked yoga class at {emp}."],
      ],
    },
    {
      t: "Card Declined at the Desk", s: "credit-card", p: "cust",
      d: "{first} at {emp} tries three cards for a membership and all of them decline.",
      c: [
        ["Offer a payment plan", { w: 4, s: 1, h: 2 }, "I offered a payment plan after declined cards at {emp}."],
        ["Let them pay next week", { w: 1, m: -60, h: 1 }, "I let a member pay next week at {emp}."],
        ["Turn them away", { w: -3, h: -2 }, "I turned away a member with declined cards at {emp}."],
      ],
    },
    {
      t: "Locker Key Missing", s: "key",
      d: "A locker key at {emp} is missing from the board and the member says their wallet is inside.",
      c: [
        ["Call the manager to open it", { w: 4, s: 1, h: 1 }, "I called a manager to open a locked locker at {emp}."],
        ["Find the master key yourself", { w: 3, he: -1, h: 2 }, "I found the master key for a locker at {emp}."],
        ["Tell them to come back tomorrow", { w: -2, h: -1 }, "I told a member to come back for a locked locker at {emp}."],
      ],
    },
    {
      t: "Instructor Runs Late", s: "clock", p: "cw",
      d: "{first} is twenty minutes late for a class at {emp} and the students are waiting on their mats.",
      c: [
        ["Stall with a warm-up", { w: 4, s: 1, h: 1 }, "I led a warm-up while an instructor ran late at {emp}."],
        ["Call the instructor", { w: 3, r: -1, h: 1 }, "I called a late instructor at {emp}."],
        ["Cancel the class", { w: -3, h: 1 }, "I cancelled a class when the instructor ran late at {emp}."],
      ],
    },
    {
      t: "Guest Sneaks Into a Class", s: "meditation-loft", p: "cust",
      d: "{first} walks past the desk at {emp} into a paid class without checking in.",
      c: [
        ["Ask them to check in", { w: 3, h: 1 }, "I asked a guest to check in for a class at {emp}."],
        ["Let it slide this time", { w: -1, h: 2 }, "I let a guest into a class without checking in at {emp}."],
        ["Sell them a drop-in pass", { w: 4, m: 20, s: 1 }, "I sold a drop-in pass to a walk-in at {emp}."],
      ],
    },
  ]);

  // ================================================================== MYSTERY SHOPPER
  J.addCareer(["Mystery Shopper"], [
    {
      t: "Report Must Be Brutal", s: "clipboard",
      d: "The store you shopped at {emp} had a terrible visit, and the employee who failed was clearly new.",
      c: [
        ["Write exactly what happened", { w: 4, s: 2, h: 1 }, "I wrote an honest mystery shop report at {emp}."],
        ["Soften it for the new employee", { w: 2, h: 2, s: -1 }, "I softened a mystery shop report at {emp}."],
        ["Leave out the worst part", { w: -3, s: -2, h: 1 }, "I left the worst part out of a mystery shop report at {emp}."],
      ],
    },
    {
      t: "Employee Recognizes You", s: "disguise-mask", p: "cust",
      d: "{first} at {emp} says they have seen you shop here before and asks if you are a secret shopper.",
      c: [
        ["Stay in character", { w: 3, h: 1 }, "I stayed in character when a clerk guessed I was a shopper at {emp}."],
        ["Admit it and end the visit", { w: -2, h: 2 }, "I admitted I was a mystery shopper at {emp}."],
        ["Change the story and keep going", { w: 4, s: 1 }, "I changed my story and kept shopping at {emp}."],
      ],
    },
    {
      t: "Free Meal, Real Opinion", s: "salad", p: "cust",
      d: "The restaurant at {emp} comps your meal after a mistake, and now you have to score them fairly.",
      c: [
        ["Score the whole visit honestly", { w: 4, s: 2, h: 1 }, "I scored a comped mystery shop visit honestly at {emp}."],
        ["Score higher because it was free", { w: 1, s: -2, h: 1 }, "I scored a free mystery shop meal higher at {emp}."],
        ["Note the comp as a positive", { w: 5, s: 1, h: 2 }, "I noted a comped meal as a positive at {emp}."],
      ],
    },
    {
      t: "Store Fails the Test", s: "check-mark",
      d: "The shop at {emp} fails three basic checks, and the report could get the whole staff retrained.",
      c: [
        ["Submit the failing report", { w: 3, s: 2, h: -1 }, "I submitted a failing mystery shop report at {emp}."],
        ["Warn the manager first", { w: -2, r: 2, h: 1 }, "I warned a manager before submitting a failing report at {emp}."],
        ["Give them a break on one check", { w: 1, s: -1, h: 2 }, "I gave a store a break on one mystery shop check at {emp}."],
      ],
    },
    {
      t: "Manager Offers a Bribe", s: "bag-money", p: "cust",
      d: "{first} at {emp} figures out what you are doing and offers gift cards for a good score.",
      c: [
        ["Refuse and report the offer", { w: 3, s: 2, h: 3, r: -2 }, "I reported a bribe offered to a mystery shopper at {emp}."],
        ["Take the cards", { w: 2, m: 80, h: -4 }, "I took gift cards for a good mystery shop score at {emp}.", 0.5, { w: -9, m: -400, h: -4 }, "A bribe I took as a mystery shopper got me blacklisted."],
        ["Say nothing and keep shopping", { w: 2, s: 1 }, "I ignored a bribe offer as a mystery shopper at {emp}."],
      ],
    },
    {
      t: "Report Due Same Night", s: "laptop",
      d: "You have four shops at {emp} today and every report is due before midnight.",
      c: [
        ["Write all four carefully", { w: 6, he: -4 }, "I wrote four mystery shop reports in one night at {emp}."],
        ["Submit quick notes and fix later", { w: 3, s: -1, h: 1 }, "I sent quick mystery shop notes and fixed them later at {emp}."],
        ["Ask for one extension", { w: 2, h: 2 }, "I asked for a mystery shop report extension at {emp}."],
      ],
    },
  ]);

  // ================================================================== GROCERY BAGGER / STOCKER
  J.addCareer(["Grocery Bagger", "Grocery Store Stocker"], [
    {
      t: "Eggs Crushed in the Bag", s: "egg-question-mark", p: "cust",
      d: "{first} at {emp} gets home and finds the eggs you bagged are cracked and leaking.",
      c: [
        ["Replace them and apologize", { w: 4, m: -5, h: 2 }, "I replaced crushed eggs for a customer at {emp}."],
        ["Blame the cart ride home", { w: -3, h: -2, r: -2 }, "I blamed a customer for crushed eggs at {emp}."],
        ["Refund the eggs", { w: 2, m: -4, h: 1 }, "I refunded crushed eggs at {emp}."],
      ],
    },
    {
      t: "Only One Lane Open", s: "shopping-bags",
      d: "The line at {emp} wraps around the aisles with one cashier and you are bagging alone.",
      c: [
        ["Bag faster and keep the line moving", { w: 6, he: -3, h: -1 }, "I bagged fast through a long line at {emp}."],
        ["Call for another cashier", { w: 3, s: 1, h: 2 }, "I called for another cashier at {emp}."],
        ["Let the line build", { w: -4, h: 1 }, "I let a long grocery line build at {emp}."],
      ],
    },
    {
      t: "Pallet Blocking the Aisle", s: "box",
      d: "A delivery pallet at {emp} sits right in the middle of the aisle during the busiest hour.",
      c: [
        ["Move it to the back first", { w: 4, he: -3 }, "I moved a blocking pallet out of an aisle at {emp}."],
        ["Work around it", { w: 2, h: 1 }, "I stocked around a blocking pallet at {emp}."],
        ["Ask the driver to move it", { w: 3, r: -1, h: 1 }, "I asked a driver to move a blocking pallet at {emp}."],
      ],
    },
    {
      t: "Expired Milk on the Shelf", s: "milk",
      d: "You find expired milk at {emp} still on the shelf with tomorrow's date printed wrong.",
      c: [
        ["Pull every carton and check", { w: 4, s: 2, h: 1 }, "I pulled expired milk from a shelf at {emp}."],
        ["Pull the obvious ones", { w: 2, h: 1 }, "I pulled the obvious expired milk at {emp}."],
        ["Leave it for the morning crew", { w: -4, h: -2 }, "I left expired milk on a shelf at {emp}."],
      ],
    },
    {
      t: "Customer Wants It Carried Out", s: "shopping-bags", p: "cust",
      d: "{first} at {emp} has six bags and asks you to walk them all the way to their car.",
      c: [
        ["Walk them out", { w: 3, he: -1, h: 2 }, "I carried groceries to a customer's car at {emp}."],
        ["Say you cannot leave the register", { w: 2, h: -1, r: -1 }, "I refused to leave the register to carry bags at {emp}."],
        ["Get a cart for them", { w: 4, s: 1, h: 1 }, "I got a cart for a customer with six bags at {emp}."],
      ],
    },
    {
      t: "Overnight Restock Short", s: "clock",
      d: "Two stockers call out at {emp} and four aisles need to be filled before the store opens.",
      c: [
        ["Stock every aisle yourself", { w: 7, he: -5, h: -2 }, "I restocked four aisles alone overnight at {emp}."],
        ["Fill only the empty shelves", { w: 4, s: 1, h: 1 }, "I filled only the empty shelves overnight at {emp}."],
        ["Leave it for the day crew", { w: -3, h: 1 }, "I left overnight restocking for the day crew at {emp}."],
      ],
    },
  ]);

  // ================================================================== VIDEO GAME TESTER
  J.addCareer(["Video Game Tester"], [
    {
      t: "Bug That Ruins Saves", s: "video-game",
      d: "You find a bug at {emp} that corrupts save files an hour into the game, and launch is Friday.",
      c: [
        ["Block the launch and report it", { w: 6, h: 2, r: -3 }, "I blocked a launch over a save bug at {emp}."],
        ["Log it and let the leads decide", { w: 3, s: 1, h: 1 }, "I logged a save corruption bug at {emp}."],
        ["Stay quiet, it is rare", { w: -5, h: -3 }, "I stayed quiet about a save bug at {emp}."],
      ],
    },
    {
      t: "Crunch Before Launch", s: "joystick",
      d: "The studio at {emp} asks for twelve hour days until launch, and the pay does not change.",
      c: [
        ["Crunch and finish the pass", { w: 6, he: -5, h: -3 }, "I crunched twelve hour days before a launch at {emp}."],
        ["Work normal hours and prioritize", { w: 3, h: 2, r: -1 }, "I kept normal hours during launch crunch at {emp}."],
        ["Ask for overtime pay", { w: 4, s: 1, m: 200, r: -2 }, "I asked for overtime during launch crunch at {emp}."],
      ],
    },
    {
      t: "Tester Replaced by Automation", s: "robot-box",
      d: "The studio at {emp} rolls out an automated test suite and half the QA team is being moved out.",
      c: [
        ["Learn the automation tools", { w: 5, s: 2, h: 1 }, "I learned automation tools to keep my QA job at {emp}."],
        ["Apply to another team", { w: 4, s: 1, h: 1 }, "I applied to another team during QA cuts at {emp}."],
        ["Wait and hope", { w: -3, h: 1 }, "I waited through QA automation cuts at {emp}."],
      ],
    },
    {
      t: "Build Crashes Every Hour", s: "mainframe",
      d: "The build at {emp} crashes every hour, and the dev team says it is your machine's fault.",
      c: [
        ["Reproduce it on three machines", { w: 5, s: 2, he: -1 }, "I reproduced a crash on three machines at {emp}."],
        ["Send the crash logs", { w: 4, s: 1 }, "I sent crash logs to the dev team at {emp}."],
        ["Accept it is your machine", { w: -2, s: -1, h: 1 }, "I accepted blame for build crashes at {emp}."],
      ],
    },
    {
      t: "Lead Won't Believe the Bug", s: "space-invader", p: "cw",
      d: "{first} at {emp} says the bug you found is impossible and closes the ticket.",
      c: [
        ["Record footage of the bug", { w: 5, s: 2, h: 1 }, "I recorded footage of a bug a lead dismissed at {emp}."],
        ["Reopen it with steps", { w: 3, r: -1, h: 1 }, "I reopened a dismissed bug with steps at {emp}."],
        ["Drop it and move on", { w: -3, h: 1 }, "I dropped a bug a lead dismissed at {emp}."],
      ],
    },
    {
      t: "Spoiler Under NDA", s: "lock-closed", p: "cw",
      d: "{first} keeps pushing you at {emp} to describe the ending of the unannounced game you are testing.",
      c: [
        ["Refuse, the NDA is real", { w: 3, h: 2 }, "I refused to spoil a game under NDA at {emp}."],
        ["Hint at it vaguely", { w: 2, r: -2, h: 1 }, "I hinted at a game ending under NDA at {emp}."],
        ["Tell them everything", { w: -5, h: -3, r: -3 }, "I spoiled an unannounced game at {emp}."],
      ],
    },
  ]);

  // ================================================================== VENUE ATTENDANTS
  J.addCareer(["Arcade Assistant", "Laser Tag Assistant", "Amusement Park Attendant", "Bowling Alley Attendant"], [
    {
      t: "Machine Eats the Tokens", s: "slot-machine", p: "cust",
      d: "{first} at {emp} put ten dollars in a machine that swallowed the tokens and never started.",
      c: [
        ["Open it and refund the tokens", { w: 4, h: 2 }, "I refunded tokens from a broken machine at {emp}."],
        ["Say the machine is out of order", { w: -2, h: -1, r: -2 }, "I blamed a machine for eaten tokens at {emp}."],
        ["Give them free game credits", { w: 3, m: -5, h: 2 }, "I gave free game credits after a machine ate tokens at {emp}."],
      ],
    },
    {
      t: "Laser Vest Won't Charge", s: "ray-gun",
      d: "Four vests at {emp} are dead and a birthday group is already in the briefing room.",
      c: [
        ["Split the group into two rounds", { w: 4, s: 1, h: 1 }, "I split a laser tag group over dead vests at {emp}."],
        ["Run the game with fewer vests", { w: 3, he: -1, h: 1 }, "I ran laser tag with fewer vests at {emp}."],
        ["Cancel the session", { w: -4, m: -60, h: -1 }, "I cancelled a laser tag session at {emp}."],
      ],
    },
    {
      t: "Kid Sick on the Ride", s: "rollercoaster", p: "cust",
      d: "A kid at {emp} throws up on the ride and it is dripping down the seat in front of the next group.",
      c: [
        ["Stop the ride and clean it", { w: 5, he: -2, h: 2 }, "I stopped a ride to clean up after a sick kid at {emp}."],
        ["Wipe it fast and keep running", { w: 2, h: -2 }, "I wiped a sick seat and kept a ride running at {emp}."],
        ["Call the cleaning crew", { w: 3, s: 1, h: 1 }, "I called a cleaning crew for a sick ride at {emp}."],
      ],
    },
    {
      t: "Lane Stuck Mid-Game", s: "bowling",
      d: "The pinsetter at {emp} jams on lane six and the league players are yelling.",
      c: [
        ["Fix it yourself with the manual", { w: 5, he: -3, s: 1 }, "I fixed a jammed pinsetter at {emp}."],
        ["Move the league to another lane", { w: 4, s: 1, h: 1 }, "I moved a league to another lane at {emp}."],
        ["Refund the game and close the lane", { w: -3, m: -40, h: 1 }, "I closed a broken bowling lane at {emp}."],
      ],
    },
    {
      t: "Lost Child in the Arcade", s: "family", p: "cust",
      d: "A small kid at {emp} is crying by the claw machine and cannot find their parents.",
      c: [
        ["Stay with them and call for parents", { w: 6, h: 3 }, "I stayed with a lost child and called for their parents at {emp}."],
        ["Walk them to the front desk", { w: 5, he: -1, h: 2 }, "I walked a lost child to the front desk at {emp}."],
        ["Keep working and let them cry", { w: -6, h: -3 }, "I left a lost child crying at {emp}."],
      ],
    },
    {
      t: "Ticket Printer Out", s: "ticket",
      d: "The ticket printer at {emp} dies with a line of kids waiting to cash in their points.",
      c: [
        ["Write tickets by hand", { w: 4, he: -2, h: 1 }, "I wrote prize tickets by hand at {emp}."],
        ["Give a fixed prize to everyone", { w: 3, m: -20, h: 2 }, "I gave fixed prizes when a printer died at {emp}."],
        ["Tell them to come back tomorrow", { w: -4, h: -2 }, "I sent kids home without prizes at {emp}."],
      ],
    },
  ]);

  // ================================================================== MALL KIOSK / SANTA
  J.addCareer(["Mall Kiosk Worker", "Mall Santa"], [
    {
      t: "Dead Mall, Dead Sales", s: "for-rent-sign",
      d: "The mall at {emp} is half empty and you have sold two phone cases all day.",
      c: [
        ["Demo every product to passersby", { w: 5, he: -3, m: 40 }, "I demoed products to shoppers at a dead mall at {emp}."],
        ["Cut prices to move stock", { w: 3, m: 30, h: 1 }, "I cut kiosk prices at a quiet mall at {emp}."],
        ["Sit and wait for customers", { w: -3, h: 1 }, "I sat and waited for customers at a dead mall at {emp}."],
      ],
    },
    {
      t: "Kiosk Neighbor Complains", s: "megaphone", p: "cw",
      d: "{first} from the kiosk next door at {emp} says your sales pitch is too loud.",
      c: [
        ["Lower your voice", { w: 3, h: 1 }, "I lowered my voice after a kiosk complaint at {emp}."],
        ["Keep pitching the same way", { w: 2, r: -2, h: -1 }, "I kept my loud kiosk pitch at {emp}."],
        ["Split the aisle with them", { w: 4, s: 1, r: 2 }, "I split the aisle with a neighboring kiosk at {emp}."],
      ],
    },
    {
      t: "Phone Case Demo Fails", s: "iphone",
      d: "Your drop test at {emp} cracks the screen protector in front of a small crowd.",
      c: [
        ["Laugh and do a second test", { w: 4, h: 1 }, "I redid a failed drop test at a mall kiosk at {emp}."],
        ["Swap in a fresh protector", { w: 3, s: 1, h: 1 }, "I swapped in a new screen protector at {emp}."],
        ["Stop the demos", { w: -3, h: 1 }, "I stopped kiosk demos after a failed drop test at {emp}."],
      ],
    },
    {
      t: "Security Wants You Moved", s: "man-guard", p: "cw",
      d: "{first} from mall security at {emp} says your kiosk is blocking the fire lane.",
      c: [
        ["Move it back a few feet", { w: 3, h: 2 }, "I moved a kiosk out of a fire lane at {emp}."],
        ["Argue that it has always been there", { w: -2, r: -3, h: -1 }, "I argued with security about a kiosk at {emp}."],
        ["Ask the mall office for a new spot", { w: 4, s: 1, h: 1 }, "I asked the mall office for a new kiosk spot at {emp}."],
      ],
    },
    {
      t: "Kid Asks for the Impossible", s: "santa", p: "cust",
      d: "{first} at {emp} climbs onto your lap and asks for something no store could ever sell.",
      c: [
        ["Promise to try your best", { w: 3, h: 2 }, "I promised a kid on Santa's lap to try my best at {emp}."],
        ["Tell them it does not exist", { w: 1, h: -2 }, "I told a kid their gift did not exist at {emp}."],
        ["Suggest something close", { w: 4, s: 1, h: 2 }, "I suggested a close alternative to a kid at {emp}."],
      ],
    },
    {
      t: "Parent Wants a Photo Redo", s: "camera", p: "cust",
      d: "{first} says the photo at {emp} is blurry and wants the whole line to wait for a redo.",
      c: [
        ["Retake it and keep moving", { w: 3, h: 2 }, "I retook a Santa photo for a parent at {emp}."],
        ["Say the photo is fine", { w: 1, h: -2, r: -2 }, "I refused a Santa photo retake at {emp}."],
        ["Offer a free second print", { w: 4, m: -8, h: 2 }, "I offered a free print after a blurry Santa photo at {emp}."],
      ],
    },
  ]);

  // ================================================================== MOVER
  J.addCareer(["Mover"], [
    {
      t: "Piano Won't Fit", s: "piano",
      d: "The piano at {emp} will not make the turn into the stairwell, and the customer will not leave it outside.",
      c: [
        ["Take the window out and hoist it", { w: 5, he: -4, m: 100, h: 1 }, "I hoisted a piano through a window at {emp}."],
        ["Tell the customer it will not fit", { w: 2, h: 1 }, "I told a customer a piano could not fit at {emp}."],
        ["Try the back stairs", { w: 4, he: -3 }, "I tried the back stairs for a piano at {emp}."],
      ],
    },
    {
      t: "Boxes Full of Rocks", s: "box", p: "cust",
      d: "{first} labeled a box at {emp} as 'books' and it turns out to be full of garden stones.",
      c: [
        ["Lift it with two people", { w: 4, he: -2 }, "I lifted a box of hidden stones with two people at {emp}."],
        ["Tell the customer it needs repacking", { w: 3, h: 2 }, "I asked a customer to repack a box of stones at {emp}."],
        ["Leave the box on the truck", { w: -3, h: -1 }, "I left a too-heavy box on the truck at {emp}."],
      ],
    },
    {
      t: "Stairs and a Third Floor", s: "house",
      d: "The elevator at {emp} is too small and the new place is on the third floor with a narrow stair.",
      c: [
        ["Carry everything up by hand", { w: 6, he: -5, h: -1 }, "I carried a whole move up three floors by hand at {emp}."],
        ["Use a stair dolly and take breaks", { w: 5, he: -2, s: 1 }, "I used a stair dolly for a three floor move at {emp}."],
        ["Ask for more movers", { w: 4, s: 1, h: 2 }, "I asked for more movers on a third floor job at {emp}."],
      ],
    },
    {
      t: "Something Breaks in the Truck", s: "vase",
      d: "A vase falls over in the truck at {emp} and shatters against the wheel well.",
      c: [
        ["Tell the customer and file a claim", { w: 3, h: 2, m: -80 }, "I reported a broken vase after a move at {emp}."],
        ["Hide the pieces and move on", { w: -5, h: -3, r: -3 }, "I hid a broken vase after a move at {emp}."],
        ["Offer to pay for the repair", { w: 2, m: -100, h: 2 }, "I offered to pay for a broken vase at {emp}."],
      ],
    },
    {
      t: "Crew Wants to Quit at Noon", s: "truck-white", p: "cw",
      d: "The heat at {emp} has the crew ready to walk, and the truck is only half unloaded.",
      c: [
        ["Promise overtime and water", { w: 6, m: 120, he: -3, r: 3 }, "I promised overtime and water to keep a crew on a move at {emp}."],
        ["Finish the truck yourself", { w: 5, he: -6, r: -1 }, "I finished a move myself after a crew walked at {emp}."],
        ["Let them leave and reschedule", { w: -4, h: 1 }, "I rescheduled a move after a crew quit at {emp}."],
      ],
    },
    {
      t: "Elevator Out, Sofa Up", s: "couch",
      d: "The building elevator at {emp} is out and the sofa has to go to the fifth floor.",
      c: [
        ["Carry it up the stairwell", { w: 5, he: -5 }, "I carried a sofa up five floors at {emp}."],
        ["Hoist it over a balcony", { w: 3, he: -3, h: -1 }, "I helped hoist a sofa over a balcony at {emp}."],
        ["Reschedule the delivery", { w: -3, h: 1 }, "I rescheduled a sofa delivery over a broken elevator at {emp}."],
      ],
    },
  ]);

  // ================================================================== HOTEL
  J.addCareer(["Valet", "Usher", "Bellhop", "Pool Towel Attendant"], [
    {
      t: "Car Returns With a Scratch", s: "car-red", p: "cust",
      d: "{first} at {emp} points at a scratch on their car that nobody wrote down at drop-off.",
      c: [
        ["Check the lot cameras", { w: 4, s: 2, h: 1 }, "I checked lot cameras for a car scratch at {emp}."],
        ["Offer to cover the repair", { w: 2, m: -150, h: 2 }, "I offered to cover a car scratch at {emp}."],
        ["Say it was already there", { w: -4, h: -2, r: -2 }, "I denied a car scratch at {emp}."],
      ],
    },
    {
      t: "Bags to the Wrong Room", s: "luggage", p: "cust",
      d: "{first} at {emp} calls down to say the bags in their room belong to someone else.",
      c: [
        ["Retrieve and deliver them fast", { w: 4, he: -2, h: 2 }, "I swapped misdelivered bags at {emp}."],
        ["Ask housekeeping where they went", { w: 3, s: 1 }, "I asked housekeeping about swapped bags at {emp}."],
        ["Let the guests sort it out", { w: -3, h: -1 }, "I let guests sort out swapped bags at {emp}."],
      ],
    },
    {
      t: "All Towels Gone", s: "beach",
      d: "The towel rack at {emp} is empty by noon and guests are already complaining at the pool.",
      c: [
        ["Run a fresh load through the dryer", { w: 5, he: -3 }, "I ran towels through the dryer during a pool rush at {emp}."],
        ["Set a one towel per guest rule", { w: 3, h: 1, r: -1 }, "I set a towel limit at a hotel pool at {emp}."],
        ["Tell guests to bring their own", { w: -3, h: -2 }, "I told hotel guests to bring their own towels at {emp}."],
      ],
    },
    {
      t: "Valet Ticket Mix-Up", s: "key",
      d: "Two guests at {emp} hand you identical valet tickets and both insist the red car is theirs.",
      c: [
        ["Check both IDs and the plate", { w: 5, s: 2, h: 1 }, "I checked IDs and plates on a valet mix-up at {emp}."],
        ["Bring both cars around", { w: 3, he: -2, h: 1 }, "I brought both cars around in a valet mix-up at {emp}."],
        ["Ask the manager to settle it", { w: 3, h: 1 }, "I asked a manager about a valet ticket mix-up at {emp}."],
      ],
    },
    {
      t: "Late Checkout Request", s: "clock", p: "cust",
      d: "{first} at {emp} wants a four o'clock checkout and housekeeping needs the room by noon.",
      c: [
        ["Give them until two", { w: 3, h: 2 }, "I gave a guest a late checkout at {emp}."],
        ["Say no, the room is booked", { w: 1, h: -1, r: -1 }, "I refused a late checkout at {emp}."],
        ["Move their things to a day room", { w: 4, s: 1, h: 2 }, "I moved a guest to a day room at {emp}."],
      ],
    },
    {
      t: "Wedding Guest Won't Sit", s: "chair", p: "cust",
      d: "{first} at {emp} refuses their assigned seat because it is at the back, and the ceremony starts in three minutes.",
      c: [
        ["Find them a closer seat", { w: 4, s: 1, h: 2 }, "I found a closer seat for a wedding guest at {emp}."],
        ["Explain the seating plan", { w: 2, h: 1, r: -1 }, "I explained a wedding seating plan at {emp}."],
        ["Let them stand in the back", { w: -2, h: -1 }, "I let a wedding guest stand in the back at {emp}."],
      ],
    },
  ]);

  // ================================================================== POOL
  J.addCareer(["Swim Instructor", "Lifeguard", "Pool Cleaner"], [
    {
      t: "Won't Put His Face In", s: "man-swimming", p: "cust",
      d: "{first} at {emp} cries every time the water touches his chin and the parents are watching from the chairs.",
      c: [
        ["Play a face-splash game", { w: 4, h: 2 }, "I used a game to get a scared kid's face wet at {emp}."],
        ["Keep working on floats only", { w: 3, s: 1, h: 1 }, "I worked on floats with a scared swimmer at {emp}."],
        ["Tell the parents he is not ready", { w: 1, h: -1 }, "I told parents a scared kid was not ready for swim class at {emp}."],
      ],
    },
    {
      t: "Someone Goes Under", s: "ambulance",
      d: "A swimmer at {emp} slips below the surface in the deep end and nobody else has noticed.",
      c: [
        ["Blow the whistle and dive in", { w: 8, he: -4, h: 2 }, "I dove in to pull a swimmer from the deep end at {emp}."],
        ["Shout for the guard on the stand", { w: 5, s: 1, h: 1 }, "I shouted for a guard when a swimmer went under at {emp}."],
        ["Wait to be sure it is real", { w: -6, h: -4 }, "I waited before moving on a swimmer under water at {emp}."],
      ],
    },
    {
      t: "Chemicals Way Off", s: "balance-scale",
      d: "The test kit at {emp} shows the chlorine is far too high and the pool opens in twenty minutes.",
      c: [
        ["Dilute and retest before opening", { w: 5, he: -2, s: 2 }, "I fixed chlorine levels before opening a pool at {emp}."],
        ["Open and watch for irritation", { w: -3, h: -2 }, "I opened a pool with high chlorine at {emp}."],
        ["Delay opening by an hour", { w: 2, h: 2, r: -1 }, "I delayed pool opening over chemicals at {emp}."],
      ],
    },
    {
      t: "Party Breaks Every Rule", s: "tropical-drink", p: "cust",
      d: "A birthday party at {emp} keeps bringing glass bottles and running on the wet deck.",
      c: [
        ["Shut the party down until it is safe", { w: 4, h: 2, r: -2 }, "I paused a pool party over safety rules at {emp}."],
        ["Give one warning and watch closely", { w: 2, h: 1 }, "I gave a pool party one warning at {emp}."],
        ["Let them have fun", { w: -3, h: -3 }, "I let a pool party break safety rules at {emp}."],
      ],
    },
    {
      t: "Filter Clogs Before Opening", s: "wrench",
      d: "The filter at {emp} clogs the morning of a swim meet and the water is turning cloudy.",
      c: [
        ["Strip and clean the filter fast", { w: 6, he: -4, s: 1 }, "I cleaned a clogged pool filter before a meet at {emp}."],
        ["Backwash and hope", { w: 3, s: 1 }, "I backwashed a cloudy pool before a meet at {emp}."],
        ["Postpone the meet", { w: -3, h: 1 }, "I postponed a swim meet over a clogged filter at {emp}."],
      ],
    },
    {
      t: "Parent Skips the Fee", s: "dollar-bill", p: "cust",
      d: "{first} at {emp} slips in with three kids and never pays the entry fee.",
      c: [
        ["Ask for the fee politely", { w: 3, h: 1 }, "I asked a parent to pay a pool entry fee at {emp}."],
        ["Let it go this once", { w: -1, h: 2 }, "I let a family into a pool without paying at {emp}."],
        ["Offer a family rate", { w: 4, m: 15, s: 1 }, "I offered a pool family rate at {emp}."],
      ],
    },
  ]);

  // ================================================================== LAB
  J.addCareer(["Research Assistant", "Lab Assistant"], [
    {
      t: "Sample Contaminated", s: "petri",
      d: "A week of samples at {emp} shows contamination and the experiment has to start over.",
      c: [
        ["Toss it and restart properly", { w: 4, he: -3, s: 1 }, "I restarted a contaminated experiment at {emp}."],
        ["Run it anyway and note it", { w: 2, s: -2, h: -1 }, "I ran a contaminated sample set at {emp}."],
        ["Find the source of the contamination", { w: 5, s: 2 }, "I traced contamination in a lab at {emp}."],
      ],
    },
    {
      t: "Grant Runs Out Mid-Study", s: "chart-down",
      d: "The grant funding your study at {emp} ends in a month and the trial is only half done.",
      c: [
        ["Apply for a bridge grant", { w: 5, s: 1, h: 1 }, "I applied for a bridge grant to finish a study at {emp}."],
        ["Scale the study down", { w: 3, s: 1, h: 1 }, "I scaled down a study when funding ran out at {emp}."],
        ["Stop the study and publish partial", { w: 2, s: 1, h: -1 }, "I published partial results when a grant ran out at {emp}."],
      ],
    },
    {
      t: "Machine Dies Overnight", s: "microscope",
      d: "The analyzer at {emp} dies overnight with a full plate inside it.",
      c: [
        ["Call the service tech now", { w: 4, m: -200, h: 2 }, "I called a service tech for a dead lab machine at {emp}."],
        ["Try to repair it yourself", { w: 3, he: -1, s: 1 }, "I tried to repair a lab machine myself at {emp}."],
        ["Save what you can and rerun", { w: 4, he: -2, s: 1 }, "I reran a plate after a lab machine died at {emp}."],
      ],
    },
    {
      t: "Numbers Should Fit", s: "test-tube", p: "cw",
      d: "{first}, the lead researcher, wants the data at {emp} to show a trend that is not there.",
      c: [
        ["Refuse to alter the data", { w: 3, h: 3, r: -3 }, "I refused to alter lab data for a lead researcher at {emp}."],
        ["Drop the awkward outliers", { w: 2, r: 1, s: -2 }, "I dropped inconvenient outliers from lab data at {emp}."],
        ["Suggest a better experiment", { w: 5, s: 1, h: 1 }, "I suggested a better experiment instead of fudging data at {emp}."],
      ],
    },
    {
      t: "Spill in the Fume Hood", s: "biohazard",
      d: "A beaker tips over in the hood at {emp} and the liquid is fizzing against the glass.",
      c: [
        ["Follow the spill protocol", { w: 5, h: 2, s: 1 }, "I followed spill protocol in a lab fume hood at {emp}."],
        ["Wipe it up fast", { w: 2, he: -5, h: -1 }, "I wiped a fizzing spill in a lab at {emp}.", 0.45, { he: -10, h: -4 }, "A lab spill I wiped up burned my hands at {emp}."],
        ["Evacuate and call safety", { w: 4, h: 1 }, "I evacuated a lab over a fizzing spill at {emp}."],
      ],
    },
    {
      t: "Results Contradict the Paper", s: "memo",
      d: "Your latest results at {emp} contradict a paper the lab already published.",
      c: [
        ["Report it to the lead honestly", { w: 4, h: 3, s: 1 }, "I reported results that contradicted a lab paper at {emp}."],
        ["Rerun until it agrees", { w: 3, s: -1, h: -1 }, "I reran an experiment until it agreed with a paper at {emp}."],
        ["Set it aside and move on", { w: -2, s: -2, h: 1 }, "I set aside results that contradicted a lab paper at {emp}."],
      ],
    },
  ]);

  // ================================================================== FLOWER SHOP
  J.addCareer(["Flower Shop Assistant"], [
    {
      t: "Wedding Order Wrong Color", s: "bouquet", p: "cust",
      d: "The wedding bouquets at {emp} came out cream instead of white, and the wedding is tomorrow.",
      c: [
        ["Recolor and rewrap what you have", { w: 5, he: -3 }, "I recolored wedding bouquets the night before at {emp}."],
        ["Call the bride and explain", { w: 3, h: 2, m: -60 }, "I called a bride about the wrong bouquet color at {emp}."],
        ["Deliver them as they are", { w: -4, h: -2 }, "I delivered wedding bouquets in the wrong color at {emp}."],
      ],
    },
    {
      t: "Valentine's Rush", s: "rose",
      d: "It is the day before Valentine's at {emp} and the rose order is three times what you expected.",
      c: [
        ["Work the night and finish", { w: 7, he: -5, h: -1 }, "I worked all night on Valentine's roses at {emp}."],
        ["Limit each order to a dozen", { w: 4, s: 1, h: 1 }, "I limited Valentine's rose orders to a dozen at {emp}."],
        ["Buy more roses at retail", { w: 3, m: -150, h: 2 }, "I bought extra roses at retail for Valentine's at {emp}."],
      ],
    },
    {
      t: "Delivery Van Late", s: "truck-white",
      d: "The delivery van at {emp} is two hours late and a funeral arrangement has to be there by noon.",
      c: [
        ["Deliver it in your own car", { w: 4, he: -2, m: 20, h: 2 }, "I delivered a funeral arrangement in my own car at {emp}."],
        ["Call the customer and apologize", { w: 2, h: 1, r: -1 }, "I called about a late funeral arrangement at {emp}."],
        ["Rush a courier", { w: 3, m: -60, s: 1 }, "I rushed a courier for a funeral arrangement at {emp}."],
      ],
    },
    {
      t: "Wilted on Arrival", s: "wilted-rose",
      d: "A wholesale box at {emp} arrives with half the roses already wilting.",
      c: [
        ["Trim and revive what you can", { w: 5, he: -2 }, "I revived wilted roses from a wholesale box at {emp}."],
        ["Call the wholesaler for credit", { w: 4, s: 2, h: 1 }, "I got credit for wilted roses at {emp}."],
        ["Mix them into cheaper bouquets", { w: 2, m: 40, h: -2 }, "I mixed wilted roses into cheap bouquets at {emp}."],
      ],
    },
    {
      t: "Customer Wants a Refund", s: "dollar-bill", p: "cust",
      d: "{first} at {emp} says the flowers died in two days and wants all their money back.",
      c: [
        ["Explain care and replace them", { w: 4, m: -40, h: 2 }, "I replaced flowers that died early at {emp}."],
        ["Give a full refund", { w: 2, m: -80, h: 1 }, "I refunded flowers that died early at {emp}."],
        ["Blame how they cared for them", { w: -3, h: -2, r: -2 }, "I blamed a customer for dying flowers at {emp}."],
      ],
    },
    {
      t: "Wreath Mix-Up", s: "ribbon",
      d: "Two funeral wreaths at {emp} have the wrong family names on the ribbons.",
      c: [
        ["Fix both before pickup", { w: 5, he: -2, s: 1 }, "I fixed mixed-up funeral wreath ribbons at {emp}."],
        ["Call both families", { w: 3, h: 2 }, "I called two families about mixed-up wreaths at {emp}."],
        ["Hope nobody notices", { w: -5, h: -3 }, "I sent out wreaths with mixed-up names at {emp}."],
      ],
    },
  ]);

  // ================================================================== TEACHER'S AIDE
  J.addCareer(["Teacher's Aide"], [
    {
      t: "Kid Needs One-on-One", s: "pencil", p: "cust",
      d: "{first} at {emp} cannot read the worksheet and the teacher is busy with the rest of the class.",
      c: [
        ["Sit with them and read it aloud", { w: 5, h: 3 }, "I sat with a struggling student at {emp}."],
        ["Send them to the reading corner", { w: 2, h: 1 }, "I sent a struggling student to a reading corner at {emp}."],
        ["Tell them to try on their own", { w: -3, h: -2 }, "I told a struggling student to try alone at {emp}."],
      ],
    },
    {
      t: "Teacher Leaves No Plans", s: "clipboard", p: "cw",
      d: "{first} is out sick at {emp} and there are no lesson plans on the desk.",
      c: [
        ["Run the class from yesterday's work", { w: 5, s: 1, h: 1 }, "I ran a class without lesson plans at {emp}."],
        ["Call the office for a sub", { w: 3, h: 1 }, "I called the office for a sub at {emp}."],
        ["Put on a video", { w: -2, h: 2 }, "I put on a video when a teacher left no plans at {emp}."],
      ],
    },
    {
      t: "Supplies Have Run Out", s: "crayon",
      d: "There are no pencils left at {emp} and the class has a writing test in an hour.",
      c: [
        ["Buy pencils from your own money", { w: 2, m: -20, h: 3 }, "I bought pencils for a class out of my own money at {emp}."],
        ["Ask other classrooms for extras", { w: 4, s: 1, h: 1 }, "I borrowed pencils from other classrooms at {emp}."],
        ["Tell the class to share", { w: 1, h: -1 }, "I told a class to share pencils at {emp}."],
      ],
    },
    {
      t: "Parent Wants Special Treatment", s: "memo", p: "cust",
      d: "{first} at {emp} wants their child moved to the front and given extra time on every test.",
      c: [
        ["Explain what the school allows", { w: 3, h: 2 }, "I explained school rules to a demanding parent at {emp}."],
        ["Ask the teacher to decide", { w: 3, s: 1, r: -1 }, "I passed a parent request to a teacher at {emp}."],
        ["Promise it without asking", { w: 2, h: -2, r: -2 }, "I promised a parent special treatment at {emp}."],
      ],
    },
    {
      t: "Playground Fight", s: "elementary-school",
      d: "Two kids at {emp} start swinging at each other by the swings and a crowd forms.",
      c: [
        ["Step in and separate them", { w: 4, he: -2, h: 2 }, "I separated two fighting kids at {emp}."],
        ["Call for another adult", { w: 4, s: 1, h: 1 }, "I called another adult to a playground fight at {emp}."],
        ["Let them tire out", { w: -5, h: -3 }, "I let a playground fight run at {emp}."],
      ],
    },
    {
      t: "Report Cards Due", s: "list-arrow-white",
      d: "Forty report cards at {emp} need comments by the end of the day and the teacher has only done ten.",
      c: [
        ["Write the rest yourself", { w: 6, he: -4 }, "I wrote report card comments for a whole class at {emp}."],
        ["Use short standard comments", { w: 4, s: 1, h: 1 }, "I used standard report card comments at {emp}."],
        ["Ask for one more day", { w: 2, h: 2 }, "I asked for another day on report cards at {emp}."],
      ],
    },
  ]);

  // ================================================================== BIKE SHOP MECHANIC
  J.addCareer(["Bike Shop Mechanic"], [
    {
      t: "Repair Queue Piled Up", s: "tools",
      d: "Six bikes at {emp} are promised for this weekend, and only one is on the stand.",
      c: [
        ["Work late on the queue", { w: 6, he: -4, h: -1 }, "I worked late to clear a bike repair queue at {emp}."],
        ["Triage the easy ones first", { w: 4, s: 1, h: 1 }, "I triaged a bike repair queue at {emp}."],
        ["Call customers and push pickups", { w: 3, h: 2 }, "I called customers to push bike pickups at {emp}."],
      ],
    },
    {
      t: "Customer Wants It Free", s: "bicycle", p: "cust",
      d: "{first} at {emp} says the brake adjustment you did last week should be free, again.",
      c: [
        ["Do it free to keep them", { w: 3, h: 2 }, "I did a free brake adjustment for a regular at {emp}."],
        ["Charge the standard rate", { w: 2, m: 30, h: -1, r: -2 }, "I charged a regular for a brake adjustment at {emp}."],
        ["Show them how to adjust it", { w: 5, s: 1, h: 2 }, "I taught a customer to adjust their brakes at {emp}."],
      ],
    },
    {
      t: "Wheel Won't True", s: "wrench",
      d: "A wheel at {emp} will not true no matter how you tension it, and the customer wants it today.",
      c: [
        ["Replace the rim", { w: 4, m: 80, h: 1 }, "I replaced a wheel rim that would not true at {emp}."],
        ["Tell them it needs a new wheel", { w: 3, h: 1 }, "I told a customer their wheel needed replacing at {emp}."],
        ["Get it close enough to ride", { w: 2, s: -1, h: -1 }, "I trued a wheel just close enough at {emp}."],
      ],
    },
    {
      t: "Part Ordered Wrong", s: "box",
      d: "The derailleur at {emp} arrived in the wrong size and the customer's ride is tomorrow.",
      c: [
        ["Call every shop in town", { w: 5, he: -2, m: 20 }, "I found the right derailleur at another shop at {emp}."],
        ["Patch the old one for the ride", { w: 3, s: 1, h: 1 }, "I patched an old derailleur for a ride at {emp}."],
        ["Tell the customer it will be late", { w: -2, h: 1 }, "I told a customer a bike part would be late at {emp}."],
      ],
    },
    {
      t: "Kid's Bike Needs It Today", s: "bicycle", p: "cust",
      d: "{first} brings in a kid's bike at {emp} with a bent wheel and no money for the repair.",
      c: [
        ["Fix it for free", { w: 3, m: -15, h: 3 }, "I fixed a kid's bike for free at {emp}."],
        ["Charge parts only", { w: 4, m: 10, h: 2 }, "I charged a kid parts only for a bike repair at {emp}."],
        ["Say you cannot help", { w: -3, h: -2 }, "I sent a kid away with a broken bike at {emp}."],
      ],
    },
    {
      t: "Owner Wants Cheap Parts", s: "golden-wrench", p: "cw",
      d: "{first}, the shop owner, wants to use discount parts at {emp} on a customer's expensive bike.",
      c: [
        ["Insist on the right parts", { w: 3, h: 2, r: -2 }, "I insisted on proper bike parts at {emp}."],
        ["Use the cheap parts", { w: 4, m: 40, h: -3 }, "I used cheap parts on an expensive bike at {emp}."],
        ["Tell the customer what is happening", { w: 2, h: 3, r: -3 }, "I told a customer about cheap bike parts at {emp}."],
      ],
    },
  ]);

  // ================================================================== BARISTA
  J.addCareer(["Barista"], [
    {
      t: "Steamer Dies Mid-Rush", s: "coffee",
      d: "The milk steamer at {emp} dies with a line out the door and every drink has milk.",
      c: [
        ["Switch to the backup pitcher and hot milk", { w: 6, he: -3 }, "I kept drinks coming when a steamer died at {emp}."],
        ["Offer drip coffee only", { w: 3, s: 1, h: 1 }, "I offered drip coffee only when a steamer died at {emp}."],
        ["Close the line", { w: -4, m: -60, h: 1 }, "I closed a coffee line when a steamer died at {emp}."],
      ],
    },
    {
      t: "Regular's Order Wrong", s: "coffee-togo", p: "cust",
      d: "{first} at {emp} takes one sip and says this is not the drink they get every morning.",
      c: [
        ["Remake it and ask what changed", { w: 4, h: 2 }, "I remade a regular's coffee and asked what changed at {emp}."],
        ["Remake it without a word", { w: 3, h: 1 }, "I remade a regular's coffee at {emp}."],
        ["Say it is the same recipe", { w: -2, h: -2 }, "I argued with a regular about their coffee order at {emp}."],
      ],
    },
    {
      t: "Rush Before the Train", s: "clock",
      d: "The train station crowd at {emp} hits all at once and everyone says they have three minutes.",
      c: [
        ["Take the simplest orders first", { w: 6, he: -3 }, "I ran a rush before a train at {emp}."],
        ["Call out order times honestly", { w: 3, h: 2 }, "I called out honest wait times in a coffee rush at {emp}."],
        ["Let the line sort itself", { w: -3, h: -1 }, "I let a coffee line sort itself before a train at {emp}."],
      ],
    },
    {
      t: "Wants a Free Remake", s: "croissant", p: "cust",
      d: "{first} at {emp} ate half the pastry and now wants a fresh one for free.",
      c: [
        ["Give them a new one", { w: 3, m: -4, h: 2 }, "I gave a free pastry remake at {emp}."],
        ["Offer half off instead", { w: 3, m: 2, h: 1 }, "I offered half off a pastry remake at {emp}."],
        ["Refuse the remake", { w: 1, h: -2, r: -2 }, "I refused a free pastry remake at {emp}."],
      ],
    },
    {
      t: "New Hire Can't Foam", s: "milk", p: "cw",
      d: "{first}, new at {emp}, is scalding every pitcher of milk and the drinks are coming back.",
      c: [
        ["Show them the foam technique", { w: 5, r: 2, h: 1 }, "I taught a new barista to foam milk at {emp}."],
        ["Move them to the register", { w: 4, r: 1 }, "I moved a struggling new barista to the register at {emp}."],
        ["Let them keep practicing", { w: -3, r: -2, h: -1 }, "I let a new barista scald milk at {emp}."],
      ],
    },
    {
      t: "Owner Cuts Hours", s: "chart-down",
      d: "The owner at {emp} cuts everyone's hours and says tips will make up the difference.",
      c: [
        ["Ask for a set schedule", { w: 4, r: -1, h: 1 }, "I asked for a set schedule after hour cuts at {emp}."],
        ["Pick up shifts at another shop", { w: 3, s: 1, m: 100 }, "I picked up shifts at another coffee shop after cuts at {emp}."],
        ["Accept it and hope", { w: -2, h: 1 }, "I accepted cut hours at {emp}."],
      ],
    },
  ]);

  // ================================================================== CONCESSIONS
  J.addCareer(["Concessions Attendant"], [
    {
      t: "Popcorn Machine Jams", s: "popcorn",
      d: "The popcorn machine at {emp} jams with a full kettle, and the smell of burning kernels fills the lobby.",
      c: [
        ["Shut it down and clear the kettle", { w: 5, he: -2, s: 1 }, "I cleared a jammed popcorn kettle at {emp}."],
        ["Sell what is already popped", { w: 3, h: 1 }, "I sold ready popcorn when a machine jammed at {emp}."],
        ["Tell the line there is no popcorn", { w: -3, h: 1 }, "I told a line there was no popcorn at {emp}."],
      ],
    },
    {
      t: "Intermission Line", s: "clock",
      d: "Intermission at {emp} brings fifty people to one register in ten minutes.",
      c: [
        ["Take cash only to move faster", { w: 5, he: -2, h: 1 }, "I took cash only during an intermission rush at {emp}."],
        ["Prep orders in batches", { w: 6, s: 1 }, "I batched snacks during an intermission rush at {emp}."],
        ["Let the line wait", { w: -4, h: 1 }, "I let an intermission line wait at {emp}."],
      ],
    },
    {
      t: "Candy Box Empty", s: "candy",
      d: "The candy display at {emp} is empty in the middle of a sold out show.",
      c: [
        ["Restock from the back fast", { w: 5, he: -2 }, "I restocked candy during a sold out show at {emp}."],
        ["Sell the remaining boxes only", { w: 3, h: 1 }, "I sold only remaining candy boxes at {emp}."],
        ["Offer popcorn as a substitute", { w: 2, m: -10, h: 2 }, "I offered popcorn when candy ran out at {emp}."],
      ],
    },
    {
      t: "Extra Butter Complaint", s: "popcorn", p: "cust",
      d: "{first} at {emp} says there is not nearly enough butter and wants the whole tub replaced.",
      c: [
        ["Add more butter on top", { w: 3, h: 2 }, "I added butter to a customer's popcorn at {emp}."],
        ["Replace the whole tub", { w: 2, m: -6, h: 2 }, "I replaced a whole popcorn tub at {emp}."],
        ["Explain the butter policy", { w: 1, h: -1, r: -2 }, "I explained a butter policy to a customer at {emp}."],
      ],
    },
    {
      t: "Register Short at Close", s: "case-money",
      d: "The register at {emp} is twenty dollars over at close, and the manager wants it explained.",
      c: [
        ["Recount and check every receipt", { w: 5, s: 1, h: 1 }, "I recounted an over register at {emp}."],
        ["Log it as a miscount", { w: 2, s: -1, h: 1 }, "I logged an over register as a miscount at {emp}."],
        ["Pocket the extra", { w: -6, h: -4, r: -3 }, "I pocketed extra cash from a register at {emp}."],
      ],
    },
    {
      t: "Movie Started, Nobody Served", s: "film-projector",
      d: "The film at {emp} starts in five minutes and the last ten customers are still waiting on food.",
      c: [
        ["Hand out what is ready", { w: 5, h: 1 }, "I handed out ready food before a movie at {emp}."],
        ["Give refunds and let them go", { w: 2, m: -40, h: 2 }, "I refunded food orders before a movie at {emp}."],
        ["Make them wait for the order", { w: -3, h: -1 }, "I made customers wait for food as a movie started at {emp}."],
      ],
    },
  ]);

  // ================================================================== GOLF SHOP
  J.addCareer(["Golf Shop Assistant"], [
    {
      t: "Tee Time Double Booked", s: "golf-flag", p: "cust",
      d: "Two foursomes at {emp} have the same tee time and both are already at the first hole.",
      c: [
        ["Send the second group off the back nine", { w: 4, s: 1, h: 1 }, "I moved a double booked tee time at {emp}."],
        ["Ask one group to wait", { w: 3, h: 1 }, "I asked a golf group to wait at {emp}."],
        ["Let them argue it out", { w: -3, h: -1 }, "I let two golf groups argue a tee time at {emp}."],
      ],
    },
    {
      t: "Member Wants a Free Cart", s: "golf-ball", p: "cust",
      d: "{first} at {emp} says the cart should be included and refuses to pay the fee.",
      c: [
        ["Check their membership terms", { w: 3, s: 1, h: 1 }, "I checked a member's cart fee terms at {emp}."],
        ["Waive the fee", { w: 2, m: -10, h: 2 }, "I waived a golf cart fee at {emp}."],
        ["Insist on the fee", { w: 2, m: 10, h: -1, r: -1 }, "I insisted on a golf cart fee at {emp}."],
      ],
    },
    {
      t: "Clubs Missing From the Rack", s: "golf-course",
      d: "A full set of clubs at {emp} has one iron missing after a rental comes back.",
      c: [
        ["Call the last group", { w: 4, s: 1, h: 1 }, "I called the last group about a missing golf club at {emp}."],
        ["Charge the renter", { w: 3, m: 40, h: -2, r: -2 }, "I charged a renter for a missing club at {emp}."],
        ["Write it off and replace it", { w: 2, m: -60, h: 2 }, "I wrote off a missing golf club at {emp}."],
      ],
    },
    {
      t: "Rain Cancels the Tournament", s: "cloud-rain",
      d: "A downpour at {emp} floods the greens and the club wants to know who gets refunds.",
      c: [
        ["Offer full refunds", { w: 3, m: -200, h: 2 }, "I offered refunds when rain canceled a tournament at {emp}."],
        ["Reschedule everyone", { w: 5, s: 1, h: 1 }, "I rescheduled a rained out golf tournament at {emp}."],
        ["Keep the entry fees", { w: -3, m: 200, h: -3 }, "I kept entry fees after a rained out golf tournament at {emp}."],
      ],
    },
    {
      t: "Pro Wants a Special Order", s: "trophy", p: "cw",
      d: "{first}, the club pro, wants a custom set ordered at {emp} overnight for a member.",
      c: [
        ["Order it and eat the shipping", { w: 4, m: -40, h: 1 }, "I rush ordered custom golf clubs at {emp}."],
        ["Explain it will take a week", { w: 3, h: 2 }, "I explained custom golf club timing to a pro at {emp}."],
        ["Promise overnight without checking", { w: 2, h: -2 }, "I promised overnight custom golf clubs at {emp}."],
      ],
    },
    {
      t: "Shop Inventory Off", s: "clipboard",
      d: "The golf shop at {emp} is missing a whole box of gloves at inventory and the staff is counting again.",
      c: [
        ["Count every shelf and bag", { w: 5, he: -2, s: 1 }, "I recounted golf shop inventory to find missing gloves at {emp}."],
        ["Check the returns bin", { w: 4, s: 1, h: 1 }, "I found missing gloves in a returns bin at {emp}."],
        ["Mark it as shrinkage", { w: -2, s: -1, h: 1 }, "I marked missing golf gloves as shrinkage at {emp}."],
      ],
    },
  ]);

  // ================================================================== NEWSPAPER DELIVERY
  J.addCareer(["Newspaper Delivery Person"], [
    {
      t: "Route Before Dawn", s: "newspaper",
      d: "The load at {emp} is late and the route has to be done before people wake up.",
      c: [
        ["Run the route fast", { w: 6, he: -3 }, "I ran a newspaper route before dawn at {emp}."],
        ["Skip the least likely subscribers", { w: 2, h: -1, r: -2 }, "I skipped a few houses on a late paper route at {emp}."],
        ["Call the depot for a second driver", { w: 4, s: 1, h: 1 }, "I called the depot for a second paper driver at {emp}."],
      ],
    },
    {
      t: "Driveway Gate Locked", s: "lock-closed",
      d: "A gated driveway at {emp} is locked and the subscriber expects the paper at the door.",
      c: [
        ["Leave it at the gate with a note", { w: 3, h: 1 }, "I left a paper at a locked gate with a note at {emp}."],
        ["Climb the fence", { w: 2, he: -2, h: -1 }, "I climbed a fence to deliver a paper at {emp}."],
        ["Skip the house", { w: -2, h: -1 }, "I skipped a locked house on my paper route at {emp}."],
      ],
    },
    {
      t: "Papers Wet From Rain", s: "cloud-rain",
      d: "Rain soaks the papers at {emp} before you even start and they tear as you bag them.",
      c: [
        ["Bag every paper carefully", { w: 5, he: -3 }, "I bagged wet newspapers before a rainy route at {emp}."],
        ["Deliver them wet", { w: -3, h: -1 }, "I delivered wet newspapers at {emp}."],
        ["Ask for a replacement load", { w: 3, s: 1, h: 1 }, "I asked for a dry newspaper load at {emp}."],
      ],
    },
    {
      t: "Tip Envelope Skipped", s: "envelope", p: "cust",
      d: "{first} leaves a tip envelope at {emp} but you missed their house three days running.",
      c: [
        ["Deliver the missed papers with an apology", { w: 4, h: 2 }, "I delivered missed papers with an apology at {emp}."],
        ["Leave the envelope and move on", { w: 2, h: 1 }, "I left a tip envelope at a missed house at {emp}."],
        ["Ask for the tip anyway", { w: -3, h: -2 }, "I asked for a tip after missing a paper route at {emp}."],
      ],
    },
    {
      t: "Car Dies Mid-Route", s: "car-gray",
      d: "Your car at {emp} dies with half a route still in the trunk and dawn coming fast.",
      c: [
        ["Finish the route on foot", { w: 5, he: -6 }, "I finished a paper route on foot after my car died at {emp}."],
        ["Call a friend to drive", { w: 4, r: 2, m: -20 }, "I called a friend to finish a paper route at {emp}."],
        ["Abandon the rest", { w: -4, h: 1 }, "I abandoned half a paper route after my car died at {emp}."],
      ],
    },
    {
      t: "Subscriber Cancels", s: "newspaper-front", p: "cust",
      d: "{first} at {emp} cancels after thirty years and says the paper is not what it was.",
      c: [
        ["Ask what changed", { w: 3, h: 2 }, "I asked a long time subscriber what changed at {emp}."],
        ["Offer a free month", { w: 2, m: -15, h: 2 }, "I offered a free month to a canceling subscriber at {emp}."],
        ["Just close the account", { w: 1, h: -1 }, "I closed a canceled newspaper account at {emp}."],
      ],
    },
  ]);

  // ================================================================== DONUT MAKER
  J.addCareer(["Donut Maker"], [
    {
      t: "Fryer Oil Is Old", s: "doughnut",
      d: "The fryer oil at {emp} has gone dark and the donuts are coming out tasting burnt.",
      c: [
        ["Change the oil before opening", { w: 4, m: -60, h: 2 }, "I changed old fryer oil before opening at {emp}."],
        ["Fry through it one more day", { w: 3, h: -2 }, "I fried donuts in old oil at {emp}."],
        ["Cut the menu to yeast rings", { w: 2, s: 1, h: 1 }, "I cut a donut menu when the oil went bad at {emp}."],
      ],
    },
    {
      t: "Glaze Runs Out", s: "shortcake",
      d: "The glaze at {emp} runs out halfway through the morning batch and the shelves are half empty.",
      c: [
        ["Mix a fresh batch fast", { w: 5, he: -2 }, "I mixed fresh donut glaze during a morning rush at {emp}."],
        ["Switch to sugar donuts", { w: 4, s: 1, h: 1 }, "I switched to sugar donuts when glaze ran out at {emp}."],
        ["Sell only what is glazed", { w: -2, h: 1 }, "I sold only glazed donuts at {emp}."],
      ],
    },
    {
      t: "Morning Rush, One Oven", s: "clock",
      d: "The six a.m. crowd at {emp} hits while the second oven is still cold.",
      c: [
        ["Run small batches back to back", { w: 6, he: -3 }, "I ran small donut batches through a rush at {emp}."],
        ["Turn on the second oven fast", { w: 4, s: 1, h: 1 }, "I rushed a second oven online during a rush at {emp}."],
        ["Let the line wait", { w: -3, h: 1 }, "I let a donut line wait at {emp}."],
      ],
    },
    {
      t: "Custom Dozen Order", s: "doughnut", p: "cust",
      d: "{first} at {emp} wants a custom dozen with no two donuts alike and the shop is full.",
      c: [
        ["Build the custom dozen", { w: 4, he: -2, m: 25, h: 1 }, "I built a custom donut dozen during a rush at {emp}."],
        ["Offer a mixed dozen instead", { w: 3, s: 1, h: 2 }, "I offered a mixed donut dozen at {emp}."],
        ["Say no custom orders right now", { w: -2, h: -1 }, "I refused a custom donut order at {emp}."],
      ],
    },
    {
      t: "Owner Wants Day-Old Sold", s: "doughnut", p: "cw",
      d: "{first}, the owner, wants yesterday's donuts at {emp} mixed in with the fresh ones.",
      c: [
        ["Refuse and mark them down", { w: 3, h: 3, r: -2 }, "I refused to mix day-old donuts with fresh at {emp}."],
        ["Mix them in", { w: 4, m: 40, h: -3 }, "I mixed day-old donuts into fresh trays at {emp}."],
        ["Put them in a discount box", { w: 4, s: 1, h: 2 }, "I put day-old donuts in a discount box at {emp}."],
      ],
    },
    {
      t: "Flour Delivery Short", s: "wheat",
      d: "The flour delivery at {emp} comes in twenty pounds short the night before a big order.",
      c: [
        ["Buy flour from the store", { w: 4, m: -40, h: 1 }, "I bought flour at retail to cover a short delivery at {emp}."],
        ["Call another bakery", { w: 4, s: 1, r: 1 }, "I borrowed flour from another bakery at {emp}."],
        ["Cut the order in half", { w: -3, h: 1 }, "I cut a big donut order in half over a flour shortage at {emp}."],
      ],
    },
  ]);

  // ================================================================== CAR WASH
  J.addCareer(["Car Wash Attendant"], [
    {
      t: "Scratch After the Wash", s: "car-red", p: "cust",
      d: "{first} at {emp} says the wash left a long scratch down the door.",
      c: [
        ["Check the cameras before answering", { w: 4, s: 2, h: 1 }, "I checked cameras for a car wash scratch at {emp}."],
        ["Offer a free detail", { w: 2, m: -40, h: 2 }, "I offered a free detail after a car wash scratch at {emp}."],
        ["Deny it was the wash", { w: -4, h: -2, r: -2 }, "I denied a car wash caused a scratch at {emp}."],
      ],
    },
    {
      t: "Brushes Jam", s: "gear",
      d: "The brushes at {emp} jam against a car and the emergency stop is behind you.",
      c: [
        ["Hit the stop and free the car", { w: 6, h: 2, he: -3 }, "I hit the stop and freed a car from jammed brushes at {emp}."],
        ["Back the car out slowly", { w: 3, he: -2 }, "I backed a car out of jammed wash brushes at {emp}."],
        ["Wait for a mechanic", { w: 2, h: 1 }, "I waited for a mechanic on a jammed car wash at {emp}."],
      ],
    },
    {
      t: "Free Detail Request", s: "sponge", p: "cust",
      d: "{first} at {emp} wants the interior detailed for free because the vacuum did not get one corner.",
      c: [
        ["Vacuum the corner again", { w: 4, h: 2 }, "I revacuumed a corner for a car wash customer at {emp}."],
        ["Offer a discount on a detail", { w: 3, m: 20, h: 1 }, "I offered a discount on a car detail at {emp}."],
        ["Say the wash is done", { w: -2, h: -1, r: -1 }, "I refused a free car detail at {emp}."],
      ],
    },
    {
      t: "Line Out to the Street", s: "car-front",
      d: "The line at {emp} backs up into traffic and the city is going to hear about it.",
      c: [
        ["Wave cars onto the side lot", { w: 5, s: 1, h: 1 }, "I moved a car wash line off the street at {emp}."],
        ["Speed up the tunnel", { w: 4, he: -3 }, "I sped up a wash tunnel to clear a street line at {emp}."],
        ["Close the entrance for a while", { w: -3, h: 1 }, "I closed a car wash entrance to clear traffic at {emp}."],
      ],
    },
    {
      t: "Water Bill Warning", s: "warning",
      d: "The owner at {emp} shows you a water bill that doubled and wants the wash to use less.",
      c: [
        ["Adjust the nozzles and cycle the tunnel", { w: 5, s: 2 }, "I cut water use at a car wash at {emp}."],
        ["Wash fewer cars per hour", { w: 2, h: 1 }, "I washed fewer cars to cut water use at {emp}."],
        ["Keep washing at full pressure", { w: -2, s: -1, h: 1 }, "I kept full pressure washing despite a water bill at {emp}."],
      ],
    },
    {
      t: "Rainy Day, No Customers", s: "cloud-rain",
      d: "It rains all day at {emp} and nobody wants a car wash.",
      c: [
        ["Clean the equipment while it is slow", { w: 4, s: 1, h: 1 }, "I cleaned car wash equipment on a rainy day at {emp}."],
        ["Offer a rain-check special", { w: 4, m: 20, s: 1 }, "I ran a rain day car wash special at {emp}."],
        ["Stand around and wait", { w: -2, h: 1 }, "I stood around during a rainy day at {emp}."],
      ],
    },
  ]);

  // ================================================================== ICE CREAM SCOOPER
  J.addCareer(["Ice Cream Scooper"], [
    {
      t: "Freezer Dies Overnight", s: "ice-cream",
      d: "The freezer at {emp} dies overnight and the tubs are starting to soften.",
      c: [
        ["Move the stock and check every tub", { w: 5, he: -3, h: 1 }, "I saved ice cream stock after a freezer died at {emp}."],
        ["Sell the soft tubs as milkshakes", { w: 4, m: 30, s: 1 }, "I sold soft tubs as milkshakes after a freezer died at {emp}."],
        ["Keep serving and hope", { w: -3, h: -2 }, "I kept serving melting ice cream at {emp}.", 0.5, { w: -6, m: -80, h: -3 }, "A customer got sick from melting ice cream at {emp}."],
      ],
    },
    {
      t: "Kid Wants Four Scoops", s: "lollipop", p: "cust",
      d: "{first} at {emp} orders four scoops and their parent is not around to pay for it.",
      c: [
        ["Make it a small two scoop cup", { w: 3, h: 2 }, "I made a kid a smaller ice cream order at {emp}."],
        ["Serve the four scoops", { w: 3, m: 10, h: 1 }, "I served four scoops to a kid at {emp}."],
        ["Wait for the parent", { w: 2, h: 1 }, "I waited for a parent before serving a kid at {emp}."],
      ],
    },
    {
      t: "Sprinkles Everywhere", s: "candy-bar",
      d: "A full jar of sprinkles at {emp} tips over the counter and into the floor drain.",
      c: [
        ["Sweep and wipe before the rush", { w: 3, he: -1, h: 1 }, "I cleaned a sprinkle spill before a rush at {emp}."],
        ["Leave it for closing", { w: -2, h: 1 }, "I left a sprinkle spill for closing at {emp}."],
        ["Move the jar away for good", { w: 4, s: 1, h: 2 }, "I moved a sprinkle jar away from the counter at {emp}."],
      ],
    },
    {
      t: "Customer Says It's Melted", s: "sun", p: "cust",
      d: "{first} at {emp} brings back a cone that is already dripping and says she just bought it.",
      c: [
        ["Remake it right away", { w: 3, m: -3, h: 2 }, "I remade a melted ice cream cone at {emp}."],
        ["Explain the heat and offer a cup", { w: 4, s: 1, h: 2 }, "I put a melted cone in a cup at {emp}."],
        ["Refuse the remake", { w: 1, h: -2, r: -2 }, "I refused to remake a melted ice cream cone at {emp}."],
      ],
    },
    {
      t: "Cone Shortage", s: "ice-cream",
      d: "There are no cones left at {emp} in the middle of a summer Saturday.",
      c: [
        ["Run to the store for cones", { w: 4, he: -2, m: -15 }, "I ran to a store for ice cream cones at {emp}."],
        ["Sell cups only", { w: 3, s: 1, h: 1 }, "I sold cups only when cones ran out at {emp}."],
        ["Close early", { w: -4, m: -60, h: 1 }, "I closed an ice cream shop early over a cone shortage at {emp}."],
      ],
    },
    {
      t: "Line Around the Block", s: "users",
      d: "A heat wave at {emp} brings a line around the block and there is one scooper on shift.",
      c: [
        ["Take orders from the line", { w: 6, he: -4 }, "I took ice cream orders down a long line at {emp}."],
        ["Call in a second scooper", { w: 4, s: 1, h: 1 }, "I called in a second scooper during a heat wave at {emp}."],
        ["Cap the line and turn people away", { w: -2, h: 1 }, "I capped an ice cream line in a heat wave at {emp}."],
      ],
    },
  ]);

  // ================================================================== FARM
  J.addCareer(["Barnyard Sperm Extractor", "Chicken Sexer"], [
    {
      t: "Bull Won't Cooperate", s: "bull",
      d: "The bull at {emp} refuses the collection chute and the breeding schedule is falling behind.",
      c: [
        ["Slow down and calm him", { w: 4, he: -2, h: 1 }, "I calmed a bull that refused a collection chute at {emp}."],
        ["Force him into the chute", { w: 2, he: -4, h: -1 }, "I forced a bull into a collection chute at {emp}.", 0.4, { he: -9, h: -4 }, "A bull I forced into the chute kicked me at {emp}."],
        ["Call the vet for advice", { w: 3, s: 1, h: 2 }, "I called a vet about a difficult bull at {emp}."],
      ],
    },
    {
      t: "Collection Gear Fails", s: "gear",
      d: "The collection equipment at {emp} loses pressure halfway through the morning.",
      c: [
        ["Strip and reset the pump", { w: 5, he: -2, s: 1 }, "I reset a collection pump at {emp}."],
        ["Stop until it is repaired", { w: -2, h: 2 }, "I stopped collections until a pump was fixed at {emp}."],
        ["Use the manual backup", { w: 4, s: 1, h: 1 }, "I used a manual backup for collections at {emp}."],
      ],
    },
    {
      t: "Chicks All Look Alike", s: "chicken",
      d: "Five hundred chicks at {emp} need sorting by sex and your eyes give out after an hour.",
      c: [
        ["Take breaks and keep going", { w: 5, he: -4, h: -1 }, "I sorted five hundred chicks with breaks at {emp}."],
        ["Train a second sorter", { w: 4, r: 2, s: 1 }, "I trained a second chick sorter at {emp}."],
        ["Rush and guess the rest", { w: 2, s: -2, h: -1 }, "I rushed the last chicks without checking at {emp}."],
      ],
    },
    {
      t: "Farmer Doubts Accuracy", s: "clipboard", p: "cw",
      d: "{first} at {emp} says your sorting is wrong and wants the whole batch redone.",
      c: [
        ["Redo a sample to prove it", { w: 4, s: 2, h: 1 }, "I redid a sample to prove a chick sort at {emp}."],
        ["Redo the whole batch", { w: 3, he: -5, h: 1 }, "I resorted a whole chick batch at {emp}."],
        ["Argue that the count is right", { w: -2, r: -3, h: -1 }, "I argued about a chick sort count at {emp}."],
      ],
    },
    {
      t: "Hygiene Inspection", s: "biohazard",
      d: "An inspector at {emp} finds the collection area is not clean enough and wants it fixed today.",
      c: [
        ["Deep clean the whole area", { w: 5, he: -4, h: 2 }, "I deep cleaned a collection area for an inspection at {emp}."],
        ["Fix the worst spots only", { w: 2, h: 1 }, "I fixed the worst spots before an inspection at {emp}."],
        ["Blame the last shift", { w: -3, r: -3, h: -1 }, "I blamed another shift for hygiene problems at {emp}."],
      ],
    },
    {
      t: "Spring Rush", s: "seedling",
      d: "Spring at {emp} means every farmer wants chicks and collections on the same week.",
      c: [
        ["Work extra days", { w: 6, he: -5, m: 200 }, "I worked extra days through a spring farm rush at {emp}."],
        ["Prioritize the biggest orders", { w: 4, s: 1, h: 1 }, "I prioritized big orders in a spring farm rush at {emp}."],
        ["Turn small orders away", { w: -2, r: -2, h: 1 }, "I turned away small orders in a spring rush at {emp}."],
      ],
    },
  ]);

  // ================================================================== ARMPIT SNIFFER
  J.addCareer(["Armpit Sniffer"], [
    {
      t: "Sample Twenty Is the Worst", s: "lotion",
      d: "Panel sample twenty at {emp} is so strong your eyes water and the lab wants a second opinion.",
      c: [
        ["Score it honestly", { w: 4, s: 1, h: 1 }, "I scored a strong deodorant sample honestly at {emp}."],
        ["Ask a coworker to confirm", { w: 3, s: 1, h: 2 }, "I asked a coworker to confirm a strong sample at {emp}."],
        ["Pass it to avoid the smell", { w: -3, s: -2, h: 1 }, "I passed a strong sample without scoring it at {emp}."],
      ],
    },
    {
      t: "Volunteer Walks Out", s: "door", p: "cust",
      d: "{first}, a test volunteer, gets offended by the samples at {emp} and leaves mid-panel.",
      c: [
        ["Apologize and reschedule them", { w: 3, h: 2 }, "I rescheduled a test volunteer who walked out at {emp}."],
        ["Find a replacement volunteer", { w: 4, s: 1, h: 1 }, "I found a replacement volunteer at {emp}."],
        ["Continue with a smaller panel", { w: 2, s: 1 }, "I continued with a smaller deodorant panel at {emp}."],
      ],
    },
    {
      t: "Nose Blind by Noon", s: "nose",
      d: "You stop being able to smell anything by noon at {emp} and the scores are becoming useless.",
      c: [
        ["Reset with coffee beans", { w: 4, s: 1, h: 1 }, "I reset my nose with coffee beans at {emp}."],
        ["Push through the afternoon", { w: 2, s: -2, h: -1 }, "I pushed through nose blindness at {emp}."],
        ["Ask to rotate tasks", { w: 4, s: 1, h: 2 }, "I asked to rotate tasks after nose blindness at {emp}."],
      ],
    },
    {
      t: "HR Wants Discretion", s: "memo", p: "cw",
      d: "{first} from HR at {emp} says stop telling people at parties what your job is.",
      c: [
        ["Keep it vague in public", { w: 3, h: 2 }, "I kept my deodorant lab job vague in public at {emp}."],
        ["Keep joking about it anyway", { w: 2, r: -2, h: 1 }, "I kept joking about my deodorant lab job at {emp}."],
        ["Ask HR what is allowed", { w: 3, s: 1, h: 1 }, "I asked HR what I could say about my lab job at {emp}."],
      ],
    },
    {
      t: "New Formula Smells Wrong", s: "test-tube",
      d: "The new formula at {emp} smells like nothing at first and then like a wet dog ten minutes later.",
      c: [
        ["Flag it to the formulator", { w: 5, s: 2, h: 1 }, "I flagged a deodorant formula that smelled wrong at {emp}."],
        ["Score it low and move on", { w: 3, s: 1 }, "I scored a bad deodorant formula low at {emp}."],
        ["Say it is fine", { w: -3, s: -2, h: 1 }, "I passed a bad deodorant formula at {emp}."],
      ],
    },
    {
      t: "Panel Wants a Fifth Sample", s: "clipboard",
      d: "The panel at {emp} asks you to score a fifth sample after your nose is already done for the day.",
      c: [
        ["Score it with a break first", { w: 4, s: 1, h: 1 }, "I took a break before a fifth deodorant sample at {emp}."],
        ["Refuse the extra sample", { w: 2, r: -1, h: 2 }, "I refused a fifth sample at {emp}."],
        ["Score it quickly and badly", { w: 1, s: -2, h: -1 }, "I rushed a fifth deodorant sample at {emp}."],
      ],
    },
  ]);

  // ================================================================== SANDWICH / PIZZA
  J.addCareer(["Sandwich Maker", "Pizza Maker"], [
    {
      t: "Oven Runs Cold", s: "pizza",
      d: "The pizza oven at {emp} is running two hundred degrees low and a party order is due.",
      c: [
        ["Run it longer and watch every pie", { w: 5, he: -2, s: 1 }, "I ran pizzas longer in a cold oven at {emp}."],
        ["Use the top deck only", { w: 3, s: 1, h: 1 }, "I used only the top oven deck at {emp}."],
        ["Call the party and delay", { w: -3, h: 1 }, "I delayed a pizza party order over a cold oven at {emp}."],
      ],
    },
    {
      t: "No Onion, Then Onion", s: "sandwich", p: "cust",
      d: "{first} at {emp} orders no onion, sends it back for onion, then sends it back again for no onion.",
      c: [
        ["Make it fresh again patiently", { w: 3, h: 2 }, "I remade a sandwich twice for one customer at {emp}."],
        ["Explain the order back to them", { w: 2, h: 1 }, "I repeated a sandwich order back to a customer at {emp}."],
        ["Tell them to order something else", { w: -2, h: -2 }, "I told a customer to order something else at {emp}."],
      ],
    },
    {
      t: "Dough Won't Rise", s: "bread",
      d: "The dough at {emp} never rises and the lunch rush needs thirty bases.",
      c: [
        ["Use a warm proof and speed it up", { w: 5, s: 1 }, "I sped up dough proofing before a lunch rush at {emp}."],
        ["Buy ready bases from a bakery", { w: 4, m: -60, h: 1 }, "I bought ready pizza bases at {emp}."],
        ["Offer sandwiches only today", { w: 3, s: 1, h: 1 }, "I switched to sandwiches when dough failed at {emp}."],
      ],
    },
    {
      t: "Forty Subs for an Office", s: "takeout-box", p: "cust",
      d: "{first} at {emp} orders forty sandwiches for an office lunch in one hour.",
      c: [
        ["Build an assembly line", { w: 6, he: -4, m: 80 }, "I built forty sandwiches in an hour at {emp}."],
        ["Offer a smaller party tray", { w: 3, s: 1, h: 1 }, "I offered a party tray instead of forty subs at {emp}."],
        ["Refuse the order", { w: -3, h: 1 }, "I refused a forty sandwich order at {emp}."],
      ],
    },
    {
      t: "Toppings Run Out at Noon", s: "cheese",
      d: "The cheese and peppers are gone at {emp} and the lunch crowd is still coming.",
      c: [
        ["Send someone to the store", { w: 4, he: -2, m: -40 }, "I sent someone for cheese during a lunch rush at {emp}."],
        ["Offer what is left", { w: 3, s: 1, h: 1 }, "I offered remaining sandwich toppings at {emp}."],
        ["Close the line early", { w: -3, h: 1 }, "I closed a sandwich line early over missing toppings at {emp}."],
      ],
    },
    {
      t: "Delivery Guy Is Late", s: "scooter", p: "cw",
      d: "{first} is late with the next delivery at {emp} and the front case is empty.",
      c: [
        ["Call them and hold the line", { w: 4, s: 1, h: 1 }, "I called a late delivery driver at {emp}."],
        ["Borrow stock from next door", { w: 3, r: 1, m: -20 }, "I borrowed stock from a neighbor when a delivery was late at {emp}."],
        ["Sell only what is in the case", { w: 2, h: 1 }, "I sold only case stock when a delivery was late at {emp}."],
      ],
    },
  ]);

  // ================================================================== FREELANCE
  J.addCareer(["Handyman", "Tutor", "Lawn Mower", "Babysitter", "Dog Walker", "Pet Sitter", "Caretaker"], [
    {
      t: "Fix It Right the First Time", s: "toolbox",
      d: "A job at {emp} is supposed to be a quick leak fix, and behind the wall the pipe is rotten.",
      c: [
        ["Fix the whole pipe and explain the cost", { w: 5, he: -2, m: 120, h: 2 }, "I fixed a rotten pipe behind a wall at {emp}."],
        ["Patch it and come back later", { w: 3, m: 40, h: -1 }, "I patched a rotten pipe for now at {emp}."],
        ["Tell them it needs a real plumber", { w: 2, h: 2, m: -40 }, "I sent a rotten pipe job to a plumber at {emp}."],
      ],
    },
    {
      t: "Tutor Cancels an Hour Out", s: "notebook", p: "cust",
      d: "{first} cancels a tutoring session at {emp} an hour before, again, but still expects to pay nothing.",
      c: [
        ["Charge the late cancel fee", { w: 4, m: 40, r: -2 }, "I charged a late tutoring cancellation fee at {emp}."],
        ["Let it slide and reschedule", { w: 2, h: 2 }, "I rescheduled a late canceled tutoring session at {emp}."],
        ["Drop them as a client", { w: 3, r: -3, h: 1 }, "I dropped a tutoring client who kept canceling at {emp}."],
      ],
    },
    {
      t: "Lawn Mower Won't Start", s: "tractor",
      d: "The mower at {emp} will not start and three lawns are booked before noon.",
      c: [
        ["Clean the carburetor fast", { w: 5, he: -2, s: 1 }, "I cleaned a mower carburetor before three lawns at {emp}."],
        ["Borrow a neighbor's mower", { w: 3, r: 1, m: -20 }, "I borrowed a mower to finish a route at {emp}."],
        ["Reschedule the lawns", { w: -2, h: 1 }, "I rescheduled three lawns when a mower died at {emp}."],
      ],
    },
    {
      t: "Kid Won't Sleep", s: "teddy", p: "cust",
      d: "{first} at {emp} refuses to go to bed and the parents said bedtime is not negotiable.",
      c: [
        ["Read until they calm down", { w: 4, he: -2, h: 2 }, "I read a child to sleep at {emp}."],
        ["Let them stay up a little", { w: -2, h: 1 }, "I let a child stay up past bedtime at {emp}."],
        ["Call the parents for advice", { w: 3, s: 1, h: 1 }, "I called parents about a bedtime struggle at {emp}."],
      ],
    },
    {
      t: "Dog Pulls Free", s: "dog",
      d: "A big dog at {emp} slips its collar and bolts toward the road.",
      c: [
        ["Sprint after it and call its name", { w: 5, he: -4 }, "I chased down a runaway dog at {emp}."],
        ["Follow at a distance with treats", { w: 4, s: 1, h: 1 }, "I coaxed a runaway dog back with treats at {emp}."],
        ["Call the owner and wait", { w: -4, h: -2 }, "I called an owner and waited while a dog ran loose at {emp}."],
      ],
    },
    {
      t: "Cat Hides for Two Days", s: "cat", p: "cust",
      d: "{first}'s cat at {emp} has not come out from under the bed in two days of pet sitting.",
      c: [
        ["Sit quietly in the room until it comes out", { w: 4, s: 1, h: 2 }, "I sat quietly until a hiding cat came out at {emp}."],
        ["Call the owner for advice", { w: 3, h: 1 }, "I called an owner about a hiding cat at {emp}."],
        ["Leave food and check back", { w: 2, h: 1 }, "I left food for a hiding cat at {emp}."],
      ],
    },
    {
      t: "Payment Never Sent", s: "dollar-bill", p: "cust",
      d: "{first} at {emp} still owes you for two weeks of work and keeps saying the transfer is coming.",
      c: [
        ["Ask for the payment in writing", { w: 3, m: 80, s: 1 }, "I asked for overdue freelance payment in writing at {emp}."],
        ["Stop work until they pay", { w: 2, r: -2, h: 2 }, "I stopped freelance work until payment arrived at {emp}."],
        ["Keep working and wait", { w: 1, m: -40, h: -1 }, "I kept working while a client delayed payment at {emp}."],
      ],
    },
  ]);

})();
