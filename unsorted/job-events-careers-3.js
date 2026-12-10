/* Job events written for one profession, part 3 (job-events-careers-3.js): travel, animation, trades and small business,
 * grocery, cleaning, logging, film and design studios, fashion, call center, trucking, architecture, jewelry retail.
 * Needs job-events-adult-1.js (FL_JOBEV.addCareer). Titles must exist in JOB_DATA (checked by dev/job_events_adult_test.js). */
(() => {
  "use strict";
  const J = window.FL_JOBEV;
  if (!J || !J.addCareer) return console.warn("[job-events-careers-3] job-events-adult-1.js is missing");

  // ================================================================== TRAVEL AGENCY
  J.addCareer(["Agency Operator", "Travel Agent", "Travel Associate", "Tour Guide"], [
    {
      t: "Missed Connection", s: "airplane-taking-off", p: "cust",
      d: "A family at {emp} misses their connection because the first flight left late, and {first} is in tears at the counter.",
      c: [
        ["Rebook them on the next flight at agency cost", { w: 8, m: -320, h: -1 }, "I rebooked a stranded family at {emp} and ate the fare difference."],
        ["Offer a refund and a voucher", { w: -2, m: -60, h: 2 }, "I refunded a missed connection and gave a voucher at {emp}."],
        ["Point them to the airline desk", { w: -7, h: -3 }, "I sent a stranded family to the airline desk at {emp}."],
      ],
    },
    {
      t: "Too Cheap to Be True", s: "suitcase",
      d: "A supplier offers {emp} a resort package at half the normal rate, with unusually high commission.",
      c: [
        ["Book it and hope the resort is real", { m: 900, w: 4, s: -1 }, "I sold a suspiciously cheap resort package at {emp}.", 0.5, { w: -12, m: -400, h: -3 }, "I sold a cheap resort package and the hotel did not exist."],
        ["Call the resort to verify first", { s: 2, w: 3, h: 1 }, "I verified a suspicious resort package before selling it at {emp}."],
        ["Turn the offer down", { w: -2, h: 2 }, "I turned down a too-good supplier offer at {emp}."],
      ],
    },
    {
      t: "Tour That Won't End", s: "map", p: "cust",
      d: "Your walking tour is already running late and {first} insists the group see one more church before dinner.",
      c: [
        ["Add the stop and skip dinner", { w: 6, he: -2, h: -2, m: 80 }, "I extended a tour past its end time at {emp}."],
        ["Stick to the itinerary", { w: 3, h: 1 }, "I stuck to the tour itinerary despite pressure at {emp}."],
        ["Offer a private tour tomorrow instead", { w: 4, m: 120, h: 1 }, "I offered a paid private tour to a demanding group at {emp}."],
      ],
    },
    {
      t: "Passport Problem", s: "golden-passport", p: "cust",
      d: "{first} booked a two-week trip through {emp} and mentions at the counter that the passport expires in three weeks.",
      c: [
        ["Check the entry rules before saying anything", { s: 2, w: 5 }, "I checked passport rules for a client at {emp}."],
        ["Warn them and help with the rush renewal", { w: 6, m: 40, h: 2 }, "I helped a client rush a passport renewal at {emp}."],
        ["Say nothing, it is not your problem", { w: -5, h: -2 }, "I stayed quiet about an expiring passport at {emp}.", 0.6, { w: -12, h: -5 }, "I stayed quiet about an expiring passport and the client was denied boarding."],
      ],
    },
    {
      t: "Loyalty Discount", s: "beach", p: "cust",
      d: "{first} has booked every trip through {emp} for a decade and now asks for a discount you are not allowed to give.",
      c: [
        ["Give it from your own commission", { m: -220, w: 4, h: 2 }, "I paid a loyal client's discount out of my commission at {emp}."],
        ["Explain the policy honestly", { w: 3, h: -1 }, "I explained a no-discount policy to a loyal client at {emp}."],
        ["Book it and claim a lower rate later", { m: 150, w: -4 }, "I fudged a rate for a loyal client at {emp}."],
      ],
    },
    {
      t: "Overbooked Hotel", s: "hotel", p: "cust",
      d: "The hotel for tonight's group is overbooked, and {first} refuses to pay for the upgrade they are being moved to.",
      c: [
        ["Cover the upgrade", { m: -280, w: 6, h: 1 }, "I covered a hotel upgrade for an overbooked group at {emp}."],
        ["Find a cheaper hotel across town", { w: 4, he: -1, m: -60 }, "I moved a group to a cheaper hotel across town."],
        ["Let them sort it out at the desk", { w: -6, h: -2 }, "I left an overbooked group to sort it out alone."],
      ],
    },
  ]);

  // ================================================================== ANIMATION STUDIO
  J.addCareer(["Animator", "Jr. Animator", "Sr. Animator"], [
    {
      t: "Line Test Notes", s: "clapboard",
      d: "The director watches the line test and wants three seconds of your scene redone overnight.",
      c: [
        ["Stay and redo it", { w: 9, he: -4, h: -3 }, "I redid three seconds of animation overnight at {emp}."],
        ["Ask for the notes in writing and do it tomorrow", { w: 2, h: 2 }, "I asked for animation notes in writing at {emp}."],
        ["Argue the timing is correct", { w: -3, s: 1, h: 1 }, "I argued with a director about animation timing at {emp}."],
      ],
    },
    {
      t: "Dropped Frame", s: "film-frames",
      d: "A frame pops out of the sequence in the final render at {emp}, and the delivery is due in the morning.",
      c: [
        ["Re-render the whole shot", { w: 7, he: -3, h: -2 }, "I re-rendered a whole shot to fix a dropped frame at {emp}."],
        ["Patch it with a single frame", { w: 4, s: 1 }, "I patched a dropped frame by hand at {emp}."],
        ["Send it and note it in the email", { w: -3, h: 1 }, "I sent an animation with a dropped frame and flagged it."],
      ],
    },
    {
      t: "Style Match", s: "palette", p: "cw",
      d: "You are asked to match a senior artist's style for a new episode, and {first} is not happy about someone copying their work.",
      c: [
        ["Match it closely and keep quiet", { w: 6, h: -2, r: -2 }, "I matched a senior artist's style for an episode at {emp}."],
        ["Talk to {first} first", { w: 3, r: 4, h: 2 }, "I cleared a style match with a senior artist at {emp}."],
        ["Develop your own look instead", { w: -2, s: 2, h: 2 }, "I used my own style on an episode at {emp}."],
      ],
    },
    {
      t: "Crunch Week", s: "imac",
      d: "The studio at {emp} is three days behind and everyone is expected to work late all week.",
      c: [
        ["Work every night", { w: 8, he: -5, h: -4, m: 150 }, "I worked late every night during crunch week at {emp}."],
        ["Leave on time and let it slip", { w: -5, h: 3 }, "I left on time during crunch week at {emp}."],
        ["Ask for a schedule change", { w: 3, s: 1, h: 1 }, "I asked for a realistic schedule during crunch at {emp}.", 0.6, { w: -5, h: -2 }, "I asked for a schedule change and got a lecture."],
      ],
    },
    {
      t: "Reference Trip", s: "camera",
      d: "The studio offers to send you to a wildlife park for reference sketches, but the trip is on your own weekend.",
      c: [
        ["Go and sketch all weekend", { s: 3, w: 5, he: -3, h: -2 }, "I spent a weekend sketching wildlife for a project at {emp}."],
        ["Go for one day only", { s: 1, w: 3, h: 1 }, "I gave up one weekend day for reference sketches at {emp}."],
        ["Say no and use old footage", { w: -2, h: 2 }, "I passed on a weekend reference trip for {emp}."],
      ],
    },
    {
      t: "Student Reel", s: "film-frames", p: "cust",
      d: "A student emails {emp} asking you to review their demo reel, and the message says they found your name in the credits.",
      c: [
        ["Review it properly and send notes", { h: 3, w: -1, s: 1 }, "I gave detailed notes on a student's animation reel."],
        ["Send a short polite reply", { h: 1 }, "I sent a student a short reply about their animation reel."],
        ["Ignore it", { h: -1, w: 1 }, "I ignored a student's request for animation feedback."],
      ],
    },
  ]);

  // ================================================================== AUTO MECHANIC
  J.addCareer(["Apprentice Auto Mechanic", "Auto Mechanic"], [
    {
      t: "Mystery Noise", s: "car-side", p: "cust",
      d: "A customer swears their car rattles over bumps, but you have driven it twice and heard nothing. {first} wants it fixed today.",
      c: [
        ["Keep it another day and road test again", { w: 5, s: 1, m: -20 }, "I kept a car overnight to chase a rattle at {emp}."],
        ["Replace the likely worn bushings", { w: 6, m: 180 }, "I replaced likely worn bushings to fix a rattle at {emp}.", 0.6, { w: -6, h: -2 }, "I replaced bushings and the rattle was still there."],
        ["Tell them you cannot find anything", { w: -3, h: 1 }, "I told a customer I could not find their rattle at {emp}."],
      ],
    },
    {
      t: "Brake Job Upsell", s: "wrench",
      d: "The service writer at {emp} wants you to tell a customer their brakes are unsafe when the pads still have half their life.",
      c: [
        ["Refuse and write the real measurement", { w: -3, h: 3, s: 1 }, "I refused to exaggerate brake wear at {emp}."],
        ["Do what the writer asks", { w: 4, m: 250, h: -4 }, "I sold a brake job a customer did not need at {emp}."],
        ["Show the customer the pads yourself", { w: 2, h: 2 }, "I showed a customer their real brake pads at {emp}."],
      ],
    },
    {
      t: "Customer's Own Parts", s: "tools", p: "cust",
      d: "{first} brings their own discount brake rotors and asks you to install them, but the parts do not fit the calipers.",
      c: [
        ["Make them fit and hope", { w: 2, he: -2, m: 90 }, "I forced ill-fitting customer parts onto a car at {emp}."],
        ["Refuse the parts and quote your own", { w: 4, h: 1, m: 150 }, "I refused to install bad customer parts at {emp}."],
        ["Send them to another shop", { w: -1, h: 1 }, "I sent a customer with wrong parts to another shop."],
      ],
    },
    {
      t: "Stuck Bolt", s: "golden-wrench",
      d: "A rusted suspension bolt snaps flush with the frame on a car that is already on the lift at {emp}.",
      c: [
        ["Drill it out and tap new threads", { w: 7, he: -2, h: -1 }, "I drilled out a snapped suspension bolt at {emp}."],
        ["Tell the customer the job just got bigger", { w: 4, m: 90, h: -1 }, "I quoted extra labor for a snapped bolt at {emp}."],
        ["Weld a nut on and try again", { w: 3, s: 1 }, "I welded a nut onto a snapped bolt at {emp}."],
      ],
    },
    {
      t: "Weekend Side Job", s: "car-robot", p: "cw",
      d: "{first} asks to use the shop at {emp} on Saturday to do cash work on the side.",
      c: [
        ["Say yes and split the cash", { m: 300, w: -2, r: 3, h: 1 }, "I did a cash side job in the shop at {emp}."],
        ["Say no, the owner checks the cameras", { w: 2, r: -2, h: 2 }, "I turned down an after-hours side job at {emp}."],
        ["Say yes but keep your hands clean", { m: 100, r: 1, w: -1 }, "I let a coworker use the shop for side work."],
      ],
    },
    {
      t: "First Solo Brake Job", s: "car-blue",
      d: "Your mentor is off sick and you are alone with a brake job you have only watched before at {emp}.",
      c: [
        ["Do it and double-check the torque", { w: 6, s: 2, he: -1 }, "I did my first solo brake job at {emp}."],
        ["Call your mentor for every step", { w: 3, s: 1, h: 1 }, "I called my mentor through my first brake job at {emp}."],
        ["Tell the customer it will have to wait", { w: -4, h: 2 }, "I postponed a brake job I was not ready for at {emp}."],
      ],
    },
  ]);

  // ================================================================== BAKER
  J.addCareer(["Apprentice Baker", "Baker"], [
    {
      t: "Flat Dough", s: "bread",
      d: "The overnight dough at {emp} never rose, and the morning bread order is due in two hours.",
      c: [
        ["Bake it anyway and hope", { w: -4, h: -1 }, "I baked dough that never rose at {emp}."],
        ["Rush a new batch with extra yeast", { w: 6, he: -3, s: 1 }, "I rushed a new dough batch before opening at {emp}."],
        ["Call the owner and cut the order", { w: -1, h: 1, m: -60 }, "I cut a bread order after a failed dough at {emp}."],
      ],
    },
    {
      t: "Wedding Cupcakes", s: "birthday-cake",
      d: "Two hundred cupcakes for a wedding are iced in the wrong shade, and the bride is due at {emp} in an hour.",
      c: [
        ["Re-ice every one", { w: 8, he: -3, h: -2 }, "I re-iced two hundred wedding cupcakes at {emp}."],
        ["Serve them and apologize", { w: -5, h: -2, m: -120 }, "I served wrongly colored wedding cupcakes at {emp}."],
        ["Offer a discount and a free cake", { w: 2, m: -180, h: 1 }, "I gave a wedding discount after a cupcake color mistake at {emp}."],
      ],
    },
    {
      t: "Hot Spot", s: "pie",
      d: "The oven at {emp} is running hot on the top rack and a tray of pies is already dark at the edges.",
      c: [
        ["Turn the tray and drop the heat", { w: 4, s: 1 }, "I saved a tray of pies from a hot oven spot at {emp}."],
        ["Trash the batch and start over", { w: 2, h: -1, m: -40 }, "I threw out scorched pies and baked a new batch at {emp}."],
        ["Trim the burnt edges and sell them", { w: -3, m: 30 }, "I trimmed burnt pies and sold them at {emp}."],
      ],
    },
    {
      t: "Flour Shortage", s: "wheat",
      d: "The flour delivery is two days late and {emp} is down to the last bag before a weekend rush.",
      c: [
        ["Buy retail bags at the store", { m: -120, w: 5, h: 1 }, "I bought retail flour to keep the bakery running at {emp}."],
        ["Cut the menu to what you can make", { w: 2, h: 2 }, "I cut the bakery menu during a flour shortage at {emp}."],
        ["Use the old bag from the back", { w: -2, he: -4 }, "I used old flour from the back room at {emp}."],
      ],
    },
    {
      t: "Apprentice Mistake", s: "croissant", p: "cw",
      d: "{first} doubled the salt in the croissant dough, and the owner will be looking for someone to blame.",
      c: [
        ["Take the blame with them", { w: -3, h: 1, r: 4 }, "I took shared blame for a salty croissant batch at {emp}."],
        ["Let the apprentice own it", { w: 2, r: -3, h: -1 }, "I let an apprentice own a baking mistake at {emp}."],
        ["Fix what you can and say nothing", { w: 2, s: 1 }, "I quietly fixed a salty croissant batch at {emp}."],
      ],
    },
    {
      t: "Day-Old Bread", s: "bread",
      d: "The owner at {emp} wants yesterday's bread put back on the shelf at full price instead of being marked down.",
      c: [
        ["Mark it down anyway", { w: -2, h: 2 }, "I marked down day-old bread against orders at {emp}."],
        ["Do as the owner says", { w: 2, h: -2 }, "I sold day-old bread at full price at {emp}."],
        ["Turn it into croutons and sell those", { w: 4, s: 2, m: 60 }, "I turned day-old bread into croutons at {emp}."],
      ],
    },
  ]);

  // ================================================================== BLACKSMITH
  J.addCareer(["Apprentice Blacksmith", "Blacksmith"], [
    {
      t: "Cracked Blade", s: "dagger", p: "cust",
      d: "A custom knife cracks during the quench, and {first} has already paid half the price for a wedding gift.",
      c: [
        ["Start over at your own cost", { w: 6, he: -2, m: -150, h: -1 }, "I reforged a knife that cracked in the quench at {emp}."],
        ["Deliver it with a wrapped handle and no mention", { w: -2, m: 200, h: -2 }, "I hid a hairline crack in a custom knife at {emp}."],
        ["Refund the deposit and apologize", { w: -3, h: 2, m: -80 }, "I refunded a cracked knife commission at {emp}."],
      ],
    },
    {
      t: "Coal Shortage", s: "fire",
      d: "The coal supplier at {emp} is late, and three orders are promised for the weekend market.",
      c: [
        ["Burn charcoal and scrap wood", { w: 3, he: -3, s: 1 }, "I forged on charcoal during a coal shortage at {emp}."],
        ["Push the orders back a week", { w: -2, h: 2 }, "I pushed forge orders back during a coal shortage."],
        ["Buy coal at retail price", { m: -140, w: 4, h: 1 }, "I paid retail for coal to keep the forge running at {emp}."],
      ],
    },
    {
      t: "Thrown Shoe", s: "pet-horse1a", p: "cust",
      d: "{first} arrives at {emp} with a lame horse that threw a shoe the day before a show.",
      c: [
        ["Shoe it tonight after hours", { w: 6, he: -2, m: 180, h: -1 }, "I shod a lame horse after hours at {emp}."],
        ["Do it in the morning and risk the show", { w: 2, h: 2 }, "I scheduled a horse shoeing for the morning at {emp}."],
        ["Send them to another farrier", { w: -2, r: -2, h: 1 }, "I sent a lame horse to another farrier."],
      ],
    },
    {
      t: "Apprentice Burn", s: "hammer", p: "cw",
      d: "{first} grabs a hot bar with a bare hand and the skin is already blistering. There is no first aid kit in the shop.",
      c: [
        ["Drive them to the clinic yourself", { w: -2, he: -1, r: 4, h: 1 }, "I drove an apprentice with a forge burn to the clinic."],
        ["Wrap it and keep working", { w: 3, he: -6, h: -3 }, "I wrapped a forge burn and kept working at {emp}."],
        ["Close the shop and buy a first aid kit", { w: -3, m: -40, h: 3, r: 2 }, "I closed the forge to buy a first aid kit at {emp}."],
      ],
    },
    {
      t: "Cheap Steel", s: "golden-wrench", p: "cust",
      d: "{first} brings a cheap steel billet and wants a replica of a sword they saw in a film, for a third of the usual price.",
      c: [
        ["Take it and warn them about the steel", { m: 120, w: 2, h: 1 }, "I forged a sword from a customer's cheap steel at {emp}."],
        ["Quote the proper price or refuse", { w: 3, h: 1 }, "I refused to forge a sword from bad steel at {emp}."],
        ["Use their steel for a wall hanger", { m: 180, w: 1, s: -1 }, "I made a decorative sword from cheap steel at {emp}."],
      ],
    },
    {
      t: "Fair Demonstration", s: "fire-eater",
      d: "You are booked to do a forging demo at the county fair, and the safety inspector wants the coal fire behind a barrier you do not own.",
      c: [
        ["Build the barrier overnight", { w: 5, he: -3, m: -90 }, "I built a fire barrier for a forge demo at {emp}."],
        ["Run a cold demo with finished pieces", { w: 2, h: 2, m: -40 }, "I switched to a cold forging demo at the county fair."],
        ["Argue that you have done it for years", { w: -3, h: -1 }, "I argued with a safety inspector at a forge demo.", 0.5, { w: -8, h: -3, m: -100 }, "I argued with a safety inspector and my demo was shut down."],
      ],
    },
  ]);

  // ================================================================== ELECTRICIAN
  J.addCareer(["Apprentice Electrician", "Electrician"], [
    {
      t: "Live Panel", s: "electric-plug",
      d: "The breaker panel at {emp} is mislabeled, and the main switch does not kill the circuit you need to work on.",
      c: [
        ["Kill the main and work in the dark", { w: 6, he: -2, h: -1 }, "I killed the main breaker to work safely at {emp}."],
        ["Work it live like the old-timers", { w: 5, he: -5 }, "I worked a live circuit at {emp}.", 0.55, { he: -14, h: -8, w: -4 }, "I worked a live circuit and got a bad shock."],
        ["Tell the owner the panel needs replacing", { w: 4, m: 120, s: 1 }, "I told a homeowner their panel needed replacing at {emp}."],
      ],
    },
    {
      t: "Skipped Inspection", s: "warning", p: "cw",
      d: "{first} wants the drywall hung before the rough-in inspection, saying the inspector never looks in the walls anyway.",
      c: [
        ["Refuse and call the inspector", { w: 3, h: 2, r: -2 }, "I refused to cover wiring before inspection at {emp}."],
        ["Go along with the crew", { w: 4, r: 2, h: -2 }, "I let a crew close walls before inspection at {emp}.", 0.5, { w: -12, m: -600, h: -4 }, "A wall was closed before inspection and had to be opened again."],
        ["Compromise and photograph the work", { w: 5, s: 1 }, "I photographed wiring before the walls closed at {emp}."],
      ],
    },
    {
      t: "Knob and Tube", s: "house-old",
      d: "An old house at {emp} still runs on knob-and-tube wiring, and the owner wants one new outlet added, nothing more.",
      c: [
        ["Add the outlet and note the risk", { m: 140, w: 4, h: -1 }, "I added an outlet to knob-and-tube wiring at {emp}."],
        ["Quote a full rewire", { w: 2, m: 300, h: 2 }, "I quoted a full rewire for an old house at {emp}."],
        ["Refuse the job entirely", { w: -3, h: 2 }, "I refused to touch knob-and-tube wiring at {emp}."],
      ],
    },
    {
      t: "Midnight Call", s: "light-bulb", p: "cust",
      d: "{first} calls {emp} at midnight: the water heater is sparking and the whole house smells like burning.",
      c: [
        ["Go out on an emergency call", { w: 7, he: -3, m: 260, h: -2 }, "I took a midnight emergency electrical call at {emp}."],
        ["Talk them through killing the breaker", { w: 4, s: 1, h: 1 }, "I talked a panicked homeowner through a breaker at midnight."],
        ["Tell them to call the fire department", { w: 1, h: 2 }, "I sent a midnight electrical emergency to the fire department."],
      ],
    },
    {
      t: "Crossed Wires", s: "battery", p: "cw",
      d: "{first} wired a junction box backwards, and the homeowner's lights flicker every time the furnace starts.",
      c: [
        ["Fix it quietly before the owner notices", { w: 4, r: 3, h: -1 }, "I quietly fixed an apprentice's crossed wires at {emp}."],
        ["Report it to the foreman", { w: 2, r: -4, h: 1 }, "I reported an apprentice's wiring mistake at {emp}."],
        ["Blame the furnace installer", { w: -3, h: -2 }, "I blamed another trade for bad wiring at {emp}."],
      ],
    },
    {
      t: "Quote Too Low", s: "clipboard",
      d: "A job you quoted at {emp} took twice as long because the walls were full of old conduit nobody mentioned.",
      c: [
        ["Eat the loss and finish", { w: 3, m: -400, h: 2 }, "I finished an underpriced electrical job at {emp}."],
        ["Ask the homeowner for more money", { w: 2, m: 200, h: -2 }, "I asked for more money mid-job at {emp}."],
        ["Leave it unfinished and walk", { w: -9, m: -100, h: -2 }, "I walked off an underpriced electrical job at {emp}."],
      ],
    },
  ]);

  // ================================================================== LANDSCAPER
  J.addCareer(["Apprentice Landscaper", "Landscaper"], [
    {
      t: "Rain Week", s: "cloud-rain",
      d: "It has rained for eight days and every lawn on the {emp} route is a foot high, with clients calling twice a day.",
      c: [
        ["Work through the mud and catch up", { w: 7, he: -3, h: -2, m: 200 }, "I mowed through the mud to catch up after rain at {emp}."],
        ["Cut each lawn high and skip edges", { w: 3, h: 2 }, "I did quick high cuts to catch up after rain at {emp}."],
        ["Tell clients it will take a week", { w: -2, h: 2 }, "I told clients the schedule would slip after rain at {emp}."],
      ],
    },
    {
      t: "Cut Sprinkler Line", s: "seedling",
      d: "Your edger slices a buried sprinkler line in a client's prize lawn, and water is pooling around the foundation.",
      c: [
        ["Repair it yourself and say nothing", { w: 2, m: -80, h: -1 }, "I repaired a sprinkler line I cut at {emp}."],
        ["Tell the client and pay for a plumber", { w: 5, m: -220, h: 2 }, "I told a client I cut their sprinkler line at {emp}."],
        ["Blame the installer and move on", { w: -4, h: -2 }, "I blamed a sprinkler installer for a line I cut."],
      ],
    },
    {
      t: "Prize Rose", s: "rose", p: "cust",
      d: "{first} asks you to trim a hedge right beside a prize rose that is the only thing they care about in the garden.",
      c: [
        ["Trim carefully and take your time", { w: 4, he: -1 }, "I trimmed around a client's prize rose at {emp}."],
        ["Ask them to move the rose first", { w: 3, h: 1 }, "I asked a client to move a prize rose before trimming."],
        ["Trim fast and hope", { w: 2, h: -2 }, "I trimmed fast beside a prize rose at {emp}.", 0.5, { w: -8, h: -4, m: -100 }, "I cut a client's prize rose down to the stump."],
      ],
    },
    {
      t: "Heat Wave", s: "sun",
      d: "It is a hundred degrees and the crew at {emp} still has four lawns to finish before dark.",
      c: [
        ["Push the crew through it", { w: 6, he: -5, h: -3 }, "I pushed a crew through a heat wave at {emp}."],
        ["Take breaks and finish tomorrow", { w: -2, he: 2, h: 3 }, "I gave the crew shade breaks during a heat wave at {emp}."],
        ["Send the crew home and mow solo", { w: 4, he: -6, h: 1 }, "I sent the crew home and mowed alone in the heat at {emp}."],
      ],
    },
    {
      t: "Neighbor's Leaves", s: "tree-rounded", p: "cust",
      d: "A client at {emp} points at the leaves blowing in from next door and says they are on your clock.",
      c: [
        ["Rake them and charge the extra time", { w: 3, m: 90, h: 1 }, "I raked a neighbor's leaves and charged for it at {emp}."],
        ["Rake them for free", { w: 1, h: 3, m: -20 }, "I raked a client's neighbor's leaves for free at {emp}."],
        ["Explain it is not part of the contract", { w: 1, h: -1 }, "I refused to rake a neighbor's leaves at {emp}."],
      ],
    },
    {
      t: "Cheaper Bid", s: "grasshopper", p: "cust",
      d: "{first} says a kid with a push mower will do the same lawn for half what {emp} charges.",
      c: [
        ["Match the price to keep them", { w: 2, m: -120, h: 1 }, "I matched a lowball lawn price to keep a client at {emp}."],
        ["Explain what the price includes", { w: 4, s: 1 }, "I explained my lawn service price to a client at {emp}."],
        ["Wish them luck and drop the client", { w: -4, h: 2 }, "I dropped a client who wanted a cheaper lawn price."],
      ],
    },
  ]);

  // ================================================================== PLUMBER
  J.addCareer(["Apprentice Plumber", "Plumber"], [
    {
      t: "Burst Pipe at Two", s: "toilet", p: "cust",
      d: "{first} calls {emp} at two in the morning with water pouring through the kitchen ceiling.",
      c: [
        ["Go out and stop the leak", { w: 8, he: -4, m: 300, h: -2 }, "I fixed a burst pipe at two in the morning for {emp}."],
        ["Talk them through the shutoff valve", { w: 4, s: 1, h: 1 }, "I talked a homeowner through a shutoff valve at two in the morning."],
        ["Tell them to wait for morning", { w: -7, h: -3 }, "I told a flooded homeowner to wait until morning."],
      ],
    },
    {
      t: "Leak Behind the Wall", s: "wrench",
      d: "A small leak at {emp} is coming from behind a tiled wall, and the repair means tearing out more than the customer expected.",
      c: [
        ["Open the wall and fix it properly", { w: 7, m: 250, h: -1 }, "I opened a tiled wall to fix a hidden leak at {emp}."],
        ["Patch it from the outside with sealant", { w: 2, m: 90, h: -1 }, "I patched a hidden leak with sealant at {emp}.", 0.6, { w: -9, m: -350, h: -3 }, "My patch failed and the wall had to come out anyway."],
        ["Walk away from the job", { w: -4, h: 2 }, "I walked away from a hidden leak repair at {emp}."],
      ],
    },
    {
      t: "Hoarder's Kitchen", s: "sponge", p: "cust",
      d: "{first} leads you to a kitchen sink that has not been cleared in years, and the smell is already in your throat.",
      c: [
        ["Clear it yourself and charge extra", { w: 5, he: -4, m: 180, h: -3 }, "I cleared a hoarder's kitchen sink at {emp}."],
        ["Ask them to clear it before you start", { w: 1, h: 2 }, "I asked a customer to clear a sink before plumbing work."],
        ["Refuse the job", { w: -3, h: 2 }, "I refused a plumbing job in a hoarded kitchen."],
      ],
    },
    {
      t: "Wrong Valve", s: "toolbox",
      d: "The supply house gave {emp} the wrong valve, and the water is shut off for a family with two small kids.",
      c: [
        ["Drive across town for the right part", { w: 6, he: -2, m: -40, h: 1 }, "I drove across town for the right valve at {emp}."],
        ["Make the wrong valve fit", { w: 2, he: -2 }, "I forced the wrong valve into a water line at {emp}.", 0.55, { w: -8, m: -300, h: -4 }, "The wrong valve blew out and flooded a kitchen."],
        ["Leave the water off overnight", { w: -5, h: -2 }, "I left a family without water overnight at {emp}."],
      ],
    },
    {
      t: "Apprentice Flood", s: "tools", p: "cw",
      d: "{first} forgets to tighten a fitting and water sprays across a finished bathroom at {emp}.",
      c: [
        ["Shut it off and dry everything fast", { w: 5, r: 2, h: -1 }, "I shut off and dried a bathroom after an apprentice flood at {emp}."],
        ["Let them take the blame with the owner", { w: -1, r: -4, h: 1 }, "I let an apprentice take blame for a flood at {emp}."],
        ["Hide it and hope the paint dries", { w: -3, h: -2 }, "I hid water damage from an apprentice's mistake at {emp}."],
      ],
    },
    {
      t: "Free Fix", s: "handshake", p: "cust",
      d: "{first}, an elderly neighbor, has a leaking faucet and no money, and you are already behind on paying work.",
      c: [
        ["Fix it free after hours", { h: 4, m: -40, he: -2 }, "I fixed an elderly neighbor's faucet for free."],
        ["Charge cost of parts only", { h: 3, m: 20 }, "I charged an elderly neighbor only for parts on a faucet."],
        ["Give them a card and move on", { w: 1, h: -2 }, "I handed a card to a neighbor who could not pay."],
      ],
    },
  ]);

  // ================================================================== WEDDING PLANNER
  J.addCareer(["Jr. Wedding Planner", "Wedding Planner"], [
    {
      t: "Rain Plan", s: "cloud-rain",
      d: "The forecast flips to thunderstorms three hours before an outdoor wedding at {emp}.",
      c: [
        ["Move everything into the barn", { w: 8, he: -3, h: -2, m: -200 }, "I moved an outdoor wedding under cover hours before rain at {emp}."],
        ["Hand out umbrellas and go ahead", { w: 3, h: 1, m: -80 }, "I handed out umbrellas and kept a wedding outdoors at {emp}."],
        ["Delay the ceremony and hope", { w: -4, h: -2 }, "I delayed a wedding ceremony for rain at {emp}.", 0.5, { w: -9, m: -300, h: -4 }, "I delayed a wedding for rain and the guests were soaked."],
      ],
    },
    {
      t: "Caterer Cancels", s: "bride", p: "cust",
      d: "The caterer cancels forty-eight hours before the wedding, and the bride at {emp} is holding your arm too tightly to breathe.",
      c: [
        ["Call every caterer you know", { w: 8, he: -4, h: -2, m: -400 }, "I found a last-minute caterer forty-eight hours before a wedding at {emp}."],
        ["Organize a potluck with the family", { w: 4, h: 1, m: -100 }, "I organized a family potluck after a wedding caterer cancelled."],
        ["Tell the bride the truth and step back", { w: -4, h: 1 }, "I told a bride her caterer cancelled at {emp}."],
      ],
    },
    {
      t: "Seating Chart War", s: "clipboard", p: "cust",
      d: "Two families at {emp} refuse to sit near each other, and the seating chart has already been reprinted twice.",
      c: [
        ["Split the room down the middle", { w: 5, s: 1, h: -1 }, "I split a wedding room between two feuding families at {emp}."],
        ["Put them at the same table and hope", { w: 2, h: -2 }, "I seated two feuding families together at {emp}.", 0.5, { w: -7, h: -4, m: -150 }, "Two feuding families nearly fought at a wedding I planned."],
        ["Let the bride decide", { w: 1, h: 2 }, "I let a bride settle a seating feud at {emp}."],
      ],
    },
    {
      t: "Budget Cut", s: "dollar-bill", p: "cust",
      d: "Two weeks before the wedding, {first} wants to cut the budget by a third after the deposits are already paid.",
      c: [
        ["Cut the flowers and band", { w: 4, m: 300, h: 1 }, "I cut flowers and the band from a wedding budget at {emp}."],
        ["Find cheaper vendors quietly", { w: 5, s: 1, m: 200 }, "I quietly replaced wedding vendors to cut a budget at {emp}."],
        ["Tell them the deposits are gone", { w: 2, h: -1 }, "I told a couple their wedding deposits were nonrefundable."],
      ],
    },
    {
      t: "Vendor Kickback", s: "envelope-down",
      d: "A photographer offers you cash for every wedding you steer to them through {emp}.",
      c: [
        ["Take the envelope", { m: 500, w: 2, h: -2 }, "I took a kickback from a wedding photographer."],
        ["Refuse and keep booking on merit", { w: 3, h: 3, m: -50 }, "I refused a wedding vendor kickback at {emp}."],
        ["Report it to the owner", { w: 4, r: -3, h: 2 }, "I reported a photographer's kickback offer at {emp}."],
      ],
    },
    {
      t: "Late Groom", s: "clock", p: "cust",
      d: "The groom is forty minutes late, two hundred guests are seated, and {first} is asking you to start without him.",
      c: [
        ["Stall the guests with music and drinks", { w: 5, s: 1, m: -80 }, "I stalled two hundred wedding guests for a late groom at {emp}."],
        ["Start the ceremony without him", { w: -2, h: -2 }, "I started a wedding ceremony without the groom at {emp}."],
        ["Send someone to find him", { w: 3, he: -1 }, "I sent a runner to find a late groom at {emp}."],
      ],
    },
  ]);

  // ================================================================== BILL COLLECTOR / COLLECTIONS
  J.addCareer(["Bill Collector", "Collections Specialist"], [
    {
      t: "Hard Luck Story", s: "telephone-black", p: "cust",
      d: "{first} owes six hundred dollars and explains, in detail, that they lost their job and their mother is in the hospital.",
      c: [
        ["Set up a payment plan with no interest", { w: 3, h: 3, m: 120 }, "I set up a payment plan for a debtor with hard luck at {emp}."],
        ["Push for the full amount today", { w: 6, h: -4, m: 350 }, "I pushed a debtor for the full amount at {emp}."],
        ["Note the account and call back next month", { w: -2, h: 2 }, "I gave a struggling debtor another month at {emp}."],
      ],
    },
    {
      t: "Wrong Number", s: "telephone-black", p: "cust",
      d: "You have called the same number four times this week, and {first} insists they have never heard of the person you are looking for.",
      c: [
        ["Apologize and remove the number", { w: -1, h: 2, s: 1 }, "I removed a wrong number from a collections list at {emp}."],
        ["Keep calling, they might be lying", { w: 3, h: -3 }, "I kept calling a possible wrong number at {emp}."],
        ["Ask a manager to verify the account", { w: 2, s: 1 }, "I had a manager verify a collections account at {emp}."],
      ],
    },
    {
      t: "Quota Pressure", s: "chart-down",
      d: "Your manager at {emp} posts a board with everyone's collected dollars and tells the bottom three they are replaceable.",
      c: [
        ["Turn up the pressure on every call", { w: 7, h: -6, m: 250 }, "I turned up the pressure on debt calls to hit quota at {emp}."],
        ["Ignore the board and work at your pace", { w: -4, h: 3 }, "I ignored a collections quota board at {emp}."],
        ["Report the manager to HR", { w: -2, h: 2, r: -3 }, "I reported a collections manager's quota threats at {emp}."],
      ],
    },
    {
      t: "Partial Payment", s: "ledger", p: "cust",
      d: "{first} offers half the balance in cash today if you agree to close the account as settled.",
      c: [
        ["Take the deal and close it", { w: 5, m: 300, h: 1 }, "I settled a debt for half in cash at {emp}."],
        ["Take the cash but keep the balance open", { m: 300, w: 2, h: -3 }, "I took a partial payment and left a debt open at {emp}."],
        ["Refuse anything less than the full amount", { w: -3, h: -1 }, "I refused a partial debt settlement at {emp}."],
      ],
    },
    {
      t: "Skip Trace", s: "magnifier",
      d: "An account at {emp} has gone cold, and the only lead is an old address where a neighbor might still know something.",
      c: [
        ["Drive out and knock on doors", { w: 6, he: -2, s: 1 }, "I knocked on doors to trace a debtor for {emp}."],
        ["Use public records only", { w: 3, s: 1, h: 1 }, "I traced a debtor through public records for {emp}."],
        ["Write the account off", { w: -2, h: 2 }, "I wrote off an untraceable debt at {emp}."],
      ],
    },
    {
      t: "Charge-Off List", s: "file-cabinet",
      d: "The company is writing off a batch of accounts at {emp}, and your manager says the ones you save are your bonus.",
      c: [
        ["Call the whole list on your own time", { w: 6, he: -3, m: 400, h: -2 }, "I called a charge-off list on my own time at {emp}."],
        ["Work the list during normal hours", { w: 4, m: 200 }, "I worked a charge-off list during work hours at {emp}."],
        ["Let the accounts go", { w: -3, h: 2 }, "I let a batch of debts be written off at {emp}."],
      ],
    },
  ]);

  // ================================================================== CAT BEHAVIOR CONSULTANT
  J.addCareer(["Cat Behavior Consultant"], [
    {
      t: "Spraying After the Baby", s: "cat", p: "cust",
      d: "A family's cat has started spraying the nursery wall since the baby came home, and {first} is talking about giving the cat away.",
      c: [
        ["Set up a slow reintroduction plan", { w: 7, s: 2, h: 1 }, "I built a reintroduction plan for a cat and a new baby at {emp}."],
        ["Suggest a plug-in pheromone and hope", { w: 3, m: -30 }, "I recommended a pheromone plug-in for a spraying cat at {emp}."],
        ["Tell them rehoming is reasonable", { w: -3, h: -1 }, "I told a family rehoming their cat was reasonable at {emp}."],
      ],
    },
    {
      t: "Declaw Request", s: "couch", p: "cust",
      d: "{first} wants their cat declawed because it keeps shredding a new sofa, and asks if you can recommend a vet.",
      c: [
        ["Refuse and offer scratching posts instead", { w: 4, h: 3, m: -40 }, "I refused a declaw request and set up scratching posts at {emp}."],
        ["Give them the vet's number", { w: 2, m: 60, h: -3 }, "I referred a client to a vet for declawing at {emp}."],
        ["Stay neutral and explain both sides", { w: 1, s: 1 }, "I explained declawing risks neutrally to a client."],
      ],
    },
    {
      t: "Two Cats, One House", s: "cat-hearts", p: "cust",
      d: "A client at {emp} has two cats that fight every night, and {first} has not slept properly in a month.",
      c: [
        ["Design a full territory plan", { w: 7, s: 2, he: -1 }, "I designed a territory plan for two fighting cats at {emp}."],
        ["Recommend separate rooms for a month", { w: 4, h: 1 }, "I recommended separate rooms for two fighting cats at {emp}."],
        ["Say they may never get along", { w: -2, h: 1 }, "I told a client their cats might never get along."],
      ],
    },
    {
      t: "Bed Peeing", s: "cat", p: "cust",
      d: "{first} sends photos of the mattress: the cat has been urinating on the bed only when they are away overnight.",
      c: [
        ["Look for a medical cause first", { w: 5, s: 2 }, "I sent a bed-peeing cat to the vet before behavior work at {emp}."],
        ["Set up a camera and a litter routine", { w: 4, s: 1, m: -60 }, "I built a litter routine for a bed-peeing cat at {emp}."],
        ["Recommend a new mattress protector", { w: -2, h: 1 }, "I recommended a mattress protector for a cat at {emp}."],
      ],
    },
    {
      t: "Owner Won't Listen", s: "clipboard", p: "cust",
      d: "You told {first} to stop free-feeding and play with the cat daily. Two weeks later nothing has changed and the cat is worse.",
      c: [
        ["Walk them through it again patiently", { w: 3, h: 2, he: -1 }, "I walked a client through a cat plan again at {emp}."],
        ["Say plainly that they are the problem", { w: 2, h: -2, r: -3 }, "I told a client their own habits were making their cat worse."],
        ["Drop the client", { w: -3, h: 2 }, "I dropped a client who would not follow a cat plan."],
      ],
    },
    {
      t: "Feral Kitten", s: "pet-cat1a", p: "cust",
      d: "A client at {emp} has trapped a feral kitten and wants it turned into a lap cat in two weeks.",
      c: [
        ["Set realistic expectations and start slowly", { w: 5, s: 2, h: 1 }, "I set a slow taming plan for a feral kitten at {emp}."],
        ["Promise progress and take the fee", { m: 150, w: 2, h: -2 }, "I promised quick progress with a feral kitten at {emp}."],
        ["Suggest a barn home instead", { w: 2, h: 2 }, "I suggested a barn home for a feral kitten at {emp}."],
      ],
    },
  ]);

  // ================================================================== CONSTRUCTION WORKER
  J.addCareer(["Construction Worker"], [
    {
      t: "Rain on the Pour", s: "cloud-rain",
      d: "The concrete truck is on its way and a dark wall of rain is crossing the site at {emp}.",
      c: [
        ["Pour and tarp it fast", { w: 7, he: -3, h: -1, m: 120 }, "I poured concrete ahead of rain at {emp}."],
        ["Send the truck back and reschedule", { w: -4, m: -200, h: 2 }, "I sent a concrete truck back for rain at {emp}."],
        ["Pour half and cover the rest", { w: 3, s: 1 }, "I poured half a slab before rain at {emp}."],
      ],
    },
    {
      t: "Uninspected Framing", s: "safety-vest",
      d: "The framing at {emp} has not been inspected yet, but the drywall crew is already loading the elevator.",
      c: [
        ["Stop the drywall crew", { w: 2, h: 2, r: -2 }, "I stopped a drywall crew before framing inspection at {emp}."],
        ["Let them start while you call the inspector", { w: 4, s: 1, h: -1 }, "I called an inspector while drywall started at {emp}."],
        ["Stay out of it", { w: 2, h: -2 }, "I stayed out of an inspection dispute at {emp}.", 0.5, { w: -10, m: -500, h: -3 }, "Uninspected framing at my site had to be torn out."],
      ],
    },
    {
      t: "Wobbly Scaffold", s: "crane",
      d: "The scaffold at {emp} shifts when anyone climbs the third level, and the foreman says it has always done that.",
      c: [
        ["Refuse to climb until it is braced", { w: 1, h: 3, r: -2 }, "I refused to work on an unsafe scaffold at {emp}."],
        ["Brace it yourself with spare lumber", { w: 5, he: -2, s: 1 }, "I braced a wobbly scaffold myself at {emp}."],
        ["Climb it carefully like everyone else", { w: 4, he: -3 }, "I climbed a wobbly scaffold at {emp}.", 0.6, { he: -14, h: -6, w: -4 }, "I fell from a wobbly scaffold at work."],
      ],
    },
    {
      t: "Deadline Bonus", s: "roadwork",
      d: "The builder promises a bonus if the roof is closed in by Friday, which means twelve-hour days for the rest of the week.",
      c: [
        ["Work the long days", { w: 8, he: -5, h: -3, m: 400 }, "I worked twelve-hour days to hit a construction deadline at {emp}."],
        ["Keep normal hours and miss it", { w: -4, h: 2 }, "I kept normal hours and missed a construction deadline at {emp}."],
        ["Split the difference with the crew", { w: 4, he: -2, m: 200 }, "I split overtime with a construction crew at {emp}."],
      ],
    },
    {
      t: "Buddy Falls", s: "hammer", p: "cw",
      d: "{first} falls off a ladder at {emp} and lands badly on an ankle. No one is wearing a harness today.",
      c: [
        ["Call an ambulance and report it", { w: 1, he: -1, h: -2, r: 4 }, "I called an ambulance for a coworker who fell at {emp}."],
        ["Drive them to the clinic off the books", { w: 2, h: -1, r: 2, he: -1 }, "I drove an injured coworker to a clinic off the books."],
        ["Help them up and keep working", { w: 4, he: -6, h: -3, r: -2 }, "I helped an injured coworker up and kept working at {emp}."],
      ],
    },
    {
      t: "Leftover Copper", s: "toolbox", p: "cw",
      d: "At the end of a job, {first} loads leftover copper pipe into their truck and says nobody will miss it.",
      c: [
        ["Tell them to put it back", { w: 1, h: 2, r: -2 }, "I made a coworker put back leftover copper pipe at {emp}."],
        ["Help load it and take a cut", { m: 200, w: -3, h: -2, r: 3 }, "I took a cut of leftover copper from a job at {emp}."],
        ["Look the other way", { r: 1, h: -1 }, "I looked the other way while copper left a site at {emp}."],
      ],
    },
  ]);

  // ================================================================== MARINE BIOLOGIST
  J.addCareer(["Marine Biologist"], [
    {
      t: "Pod and a Squall", s: "outdoor-dolphin",
      d: "A dolphin pod appears off {emp} just as the weather radio warns of a squall, and your tagging window is closing.",
      c: [
        ["Stay and tag the pod", { w: 8, he: -4, h: -2, s: 1 }, "I tagged dolphins ahead of a squall at {emp}."],
        ["Turn back and lose the samples", { w: -3, h: 3 }, "I turned back from a dolphin pod ahead of a squall at {emp}."],
        ["Follow the pod from a distance", { w: 3, h: 1 }, "I followed a dolphin pod at a safe distance from a squall."],
      ],
    },
    {
      t: "Fuel Budget Gone", s: "chart-down",
      d: "The grant that pays for the {emp} research boat runs out in two weeks, and the season has barely started.",
      c: [
        ["Apply for emergency funding", { w: 4, s: 2, he: -2 }, "I wrote an emergency grant for boat fuel at {emp}."],
        ["Borrow space on a fishing boat", { w: 3, h: 1, he: -2 }, "I hitched a ride on a fishing boat for research at {emp}."],
        ["Cut the season short", { w: -2, h: 2 }, "I cut a research season short when funding ran out at {emp}."],
      ],
    },
    {
      t: "Beached Whale", s: "outdoor-humpback-whale", p: "cust",
      d: "A whale strands on the beach near {emp}, and a crowd is already climbing on it for photos while {first} demands you do something.",
      c: [
        ["Push the crowd back and start triage", { w: 7, he: -2, h: -1 }, "I cleared a crowd off a stranded whale at {emp}."],
        ["Call the stranding network and wait", { w: 4, s: 1 }, "I called the stranding network for a beached whale at {emp}."],
        ["Take samples before it dies", { w: 3, s: 2, h: -3 }, "I took samples from a stranded whale at {emp}."],
      ],
    },
    {
      t: "Samples Compromised", s: "microscope",
      d: "The freezer at {emp} failed overnight and three months of water samples are warm and useless.",
      c: [
        ["Tell your supervisor right away", { w: -1, h: 2, s: 1 }, "I reported a freezer failure that ruined samples at {emp}."],
        ["Try to salvage what you can", { w: 3, s: 2, he: -1 }, "I salvaged what I could from a failed sample freezer at {emp}."],
        ["Quietly start sampling again", { w: -3, h: -1 }, "I quietly restarted sampling after a freezer failure at {emp}.", 0.5, { w: -8, h: -4 }, "My supervisor found out samples were lost and I had hidden it."],
      ],
    },
    {
      t: "Tour Boat Harassment", s: "boat", p: "cust",
      d: "A tour boat near {emp} is chasing a pod at full speed, and {first} on the loudspeaker says the dolphins love it.",
      c: [
        ["Record it and report the boat", { w: 4, s: 2, h: 1 }, "I recorded a tour boat harassing dolphins at {emp}."],
        ["Confront the captain on the radio", { w: 3, h: 2, r: -2 }, "I confronted a tour boat captain over dolphins by radio."],
        ["Keep working and avoid the conflict", { w: 1, h: -2 }, "I avoided a confrontation with a tour boat at {emp}."],
      ],
    },
    {
      t: "Grant Report", s: "clipboard",
      d: "The annual report for {emp} is due tomorrow and half your field notes are still in a wet notebook.",
      c: [
        ["Stay late and type it all", { w: 7, he: -3, h: -2 }, "I stayed late to finish a research report at {emp}."],
        ["Submit what is solid and flag the gaps", { w: 4, s: 1, h: 1 }, "I submitted a partial research report with gaps noted at {emp}."],
        ["Ask for an extension", { w: -1, h: 2 }, "I asked for an extension on a research report at {emp}."],
      ],
    },
  ]);

  // ================================================================== PAINTER (HOUSES)
  J.addCareer(["Painter"], [
    {
      t: "Wrong Shade", s: "palette", p: "cust",
      d: "The living room at {emp} is painted two shades lighter than the sample {first} approved, and the furniture is already back in.",
      c: [
        ["Repaint it at your cost", { w: 6, m: -280, he: -2, h: -1 }, "I repainted a living room that came out wrong at {emp}."],
        ["Blame the paint store and split the cost", { w: 2, m: -120, h: 1 }, "I split a repaint cost with a client after a color mix-up."],
        ["Say it will darken as it dries", { w: -5, h: -2 }, "I told a client a wrong paint color would darken as it dried."],
      ],
    },
    {
      t: "Rain on Fresh Paint", s: "cloud-rain",
      d: "You finish the exterior at {emp} and the first drops hit before the paint has set.",
      c: [
        ["Stay and cover what you can", { w: 5, he: -2, h: -1, m: -80 }, "I covered fresh exterior paint before rain at {emp}."],
        ["Come back and fix it after the storm", { w: 4, m: -120 }, "I came back to fix rain damage on exterior paint at {emp}."],
        ["Hope the client does not notice", { w: -6, h: -2 }, "I left rain-damaged exterior paint at {emp}."],
      ],
    },
    {
      t: "Lead Paint", s: "house-old", p: "cust",
      d: "{first} wants the peeling trim on a hundred-year-old house scraped and painted, and the test kit turns positive for lead.",
      c: [
        ["Stop and explain the proper process", { w: 4, s: 2, h: 2, m: -100 }, "I stopped a lead paint job to explain safe removal at {emp}."],
        ["Wet scrape it and wear a mask", { w: 5, he: -4, m: 200 }, "I wet scraped lead paint at {emp}."],
        ["Walk away from the job", { w: -3, h: 2 }, "I walked away from a lead paint job at {emp}."],
      ],
    },
    {
      t: "Trim Lines", s: "broom", p: "cust",
      d: "{first} walks the room with a finger on the trim and finds a wobble in your cut line behind a curtain.",
      c: [
        ["Fix it and thank them for catching it", { w: 5, h: 2, m: -40 }, "I fixed a wobbly paint line a client found at {emp}."],
        ["Explain that behind a curtain it will never show", { w: 2, h: -1 }, "I argued a paint line behind a curtain did not matter at {emp}."],
        ["Offer a small discount", { w: 3, m: -80, h: 1 }, "I gave a discount for a rough paint line at {emp}."],
      ],
    },
    {
      t: "Final Payment", s: "dollar-bill", p: "cust",
      d: "The job at {emp} is done and {first} keeps finding reasons not to hand over the last payment.",
      c: [
        ["Keep asking politely every week", { w: 3, h: -2, m: 300 }, "I chased a final painting payment for weeks at {emp}."],
        ["Take the client to small claims", { w: 2, h: -1, m: 250, s: 1 }, "I filed small claims over a painting bill at {emp}."],
        ["Write it off and move on", { w: -5, h: 2, m: -300 }, "I wrote off an unpaid painting bill at {emp}."],
      ],
    },
    {
      t: "Fumes in the House", s: "face-sick", p: "cw",
      d: "{first} did not open the windows while spraying lacquer, and the homeowner comes home dizzy with a headache.",
      c: [
        ["Open everything and call a doctor", { w: 2, h: 2, r: 2, he: -1 }, "I aired out a house and called a doctor after paint fumes."],
        ["Tell them it will pass and finish spraying", { w: 3, he: -6, h: -4 }, "I kept spraying lacquer in a house full of fumes at {emp}."],
        ["Blame the homeowner for coming home early", { w: -3, r: -3, h: -1 }, "I blamed a homeowner for walking into paint fumes at {emp}."],
      ],
    },
  ]);

  // ================================================================== PSYCHIC / MEDIUM / TAROT
  J.addCareer(["Psychic", "Spiritual Medium", "Tarot Specialist"], [
    {
      t: "Grieving Widow", s: "candle", p: "cust",
      d: "{first} comes to {emp} every week to hear from a husband who died last spring, and the money is running out.",
      c: [
        ["Gently suggest grief counseling", { h: 3, w: -2, m: -60 }, "I suggested grief counseling to a widow who came to {emp} weekly."],
        ["Keep the weekly readings going", { m: 240, w: 3, h: -3 }, "I kept taking money for weekly readings with a grieving widow."],
        ["Refuse payment and do one last reading", { h: 4, m: -120, w: 1 }, "I did a last free reading for a grieving widow at {emp}."],
      ],
    },
    {
      t: "The Prediction Backfires", s: "crystal-ball", p: "cust",
      d: "A client at {emp} quit their job after you said a new opportunity was coming, and now {first} wants their money back.",
      c: [
        ["Refund the reading and apologize", { m: -150, h: 2, w: -1 }, "I refunded a client who quit a job over a reading at {emp}."],
        ["Explain the reading was guidance, not a promise", { w: 2, h: -1 }, "I explained a reading was guidance to an angry client at {emp}."],
        ["Offer a free follow-up reading", { w: 3, m: -30, h: 1 }, "I offered a free follow-up reading to an upset client at {emp}."],
      ],
    },
    {
      t: "Skeptic at the Party", s: "deck-of-tarot-cards", p: "cust",
      d: "You are doing readings at a party when {first} sits down, arms crossed, and announces to the room that this is all fake.",
      c: [
        ["Read them anyway and stay warm", { w: 5, h: 1, s: 1 }, "I read tarot for a loud skeptic at a party."],
        ["Turn it into a joke for the room", { w: 4, h: 2, m: 60 }, "I joked my way through a skeptic's tarot reading at a party."],
        ["Refuse to read for them", { w: -3, h: -1 }, "I refused to read tarot for a skeptic at a party."],
      ],
    },
    {
      t: "A Bad Card", s: "moon-crescent", p: "cust",
      d: "The cards at {emp} come up in a pattern you read as serious illness, and {first} is already anxious about a biopsy.",
      c: [
        ["Soften it and focus on what they can control", { h: 3, w: 2 }, "I softened a frightening tarot reading for an anxious client at {emp}."],
        ["Tell them exactly what you see", { h: -3, w: 3, s: 1 }, "I gave a client a blunt tarot reading about illness at {emp}."],
        ["End the reading and suggest a doctor", { h: 2, m: -80, w: 1 }, "I ended a tarot reading and sent a client to a doctor."],
      ],
    },
    {
      t: "Paid Cleansing", s: "dollar-bill", p: "cust",
      d: "{first} believes their house is cursed and asks for a cleansing ritual, with a fee you could raise as high as you like.",
      c: [
        ["Charge the normal rate", { m: 150, w: 3, h: 2 }, "I did a house cleansing for a client at my normal rate."],
        ["Charge what their fear will bear", { m: 700, w: 5, h: -5 }, "I charged a frightened client a large fee for a house cleansing."],
        ["Refuse the job entirely", { w: -4, h: 3, m: -120 }, "I refused to perform a paid house cleansing at {emp}."],
      ],
    },
    {
      t: "Regular's Secret", s: "eye", p: "cust",
      d: "A longtime client at {emp} confesses, between readings, that they did something illegal years ago and asks if the spirits forgive them.",
      c: [
        ["Listen and keep it confidential", { h: 2, w: 3, r: 3 }, "A regular client confessed a crime to me during a reading at {emp}."],
        ["Tell them to turn themselves in", { w: 2, h: -2, r: -2 }, "I told a client at {emp} to turn themselves in for an old crime."],
        ["End the sessions and lose the client", { m: -250, h: 2 }, "I ended sessions with a client who confessed a crime."],
      ],
    },
  ]);

  // ================================================================== SECURITY GUARD
  J.addCareer(["Security Guard"], [
    {
      t: "Van in the Lot", s: "flashlight",
      d: "An unmarked van has been idling behind {emp} for an hour with its lights off, and your radio has no signal in the stairwell.",
      c: [
        ["Walk up and ask what they are doing", { w: 5, he: -2, h: -1 }, "I approached a suspicious idling van at {emp}."],
        ["Write down the plate and call it in", { w: 4, s: 2 }, "I logged a suspicious van's plate for {emp}."],
        ["Stay at your post and watch", { w: -2, h: 1 }, "I watched a suspicious van from a distance at {emp}."],
      ],
    },
    {
      t: "Manager's Friend", s: "lock-closed", p: "cust",
      d: "{first} is a manager's friend with no badge who insists you let them in after hours to pick something up.",
      c: [
        ["Call the manager to confirm", { w: 4, h: 1, r: -2 }, "I called a manager to confirm a badgeless visitor at {emp}."],
        ["Let them in on their word", { w: -2, h: -1 }, "I let a manager's friend into {emp} without a badge.", 0.5, { w: -9, h: -3 }, "A badgeless visitor I admitted stole from {emp}."],
        ["Refuse and take the complaint", { w: 5, h: 2, r: -3 }, "I refused entry to a manager's friend without a badge at {emp}."],
      ],
    },
    {
      t: "Man in the Stairwell", s: "warning", p: "cust",
      d: "You find {first} sleeping in the stairwell of {emp} on a freezing night, with all their belongings in two bags.",
      c: [
        ["Let them stay until morning and say nothing", { h: 3, w: -2 }, "I let a homeless man sleep in the stairwell of {emp}."],
        ["Escort them out per policy", { w: 4, h: -3 }, "I escorted a homeless man out of {emp} per policy."],
        ["Call a shelter and buy them a coffee", { h: 4, m: -20, w: 1 }, "I called a shelter for a homeless man at {emp}."],
      ],
    },
    {
      t: "Skipped Rounds", s: "clock", p: "cw",
      d: "{first} has been clocking the rounds without walking them, and asks you to say the checks were done.",
      c: [
        ["Refuse and log your own rounds", { w: 3, r: -3, h: 1 }, "I refused to cover skipped security rounds at {emp}."],
        ["Cover for them this once", { r: 3, w: -3, h: -1 }, "I covered for a guard who skipped rounds at {emp}."],
        ["Report it to the supervisor", { w: 5, r: -6, h: 1 }, "I reported a guard who skipped rounds at {emp}."],
      ],
    },
    {
      t: "Drunk Executive", s: "whiskey-bottle", p: "cust",
      d: "An executive at {emp} comes back drunk at one in the morning and demands you open the garage and say nothing.",
      c: [
        ["Call them a cab and keep the keys", { w: 3, h: 3, r: -2 }, "I took a drunk executive's keys and called a cab at {emp}."],
        ["Open the garage like they asked", { w: 2, h: -2, r: 2 }, "I let a drunk executive drive home from {emp}.", 0.5, { w: -8, h: -3 }, "A drunk executive I let drive crashed a company car."],
        ["Document it and report it in the morning", { w: 5, h: 1, r: -4 }, "I documented a drunk executive incident at {emp}."],
      ],
    },
    {
      t: "Dead Camera", s: "Surveillance-Cameras",
      d: "The camera over the loading dock at {emp} has been out for three weeks and nobody has ordered a replacement.",
      c: [
        ["Keep reporting it in writing", { w: 4, s: 1, h: 1 }, "I kept reporting a dead loading dock camera at {emp}."],
        ["Move your patrol to cover the gap", { w: 5, he: -2 }, "I changed my patrol route to cover a dead camera at {emp}."],
        ["Let it be, it is not your job", { w: -3, h: 1 }, "I ignored a dead security camera at {emp}."],
      ],
    },
  ]);

  // ================================================================== SIGN HOLDER / BRAND AMBASSADOR
  J.addCareer(["Sign Holder", "Brand Ambassador"], [
    {
      t: "Wind Gust", s: "blank-sign",
      d: "A gust rips the sign out of your hands at {emp} and sends it spinning into the road.",
      c: [
        ["Chase it into traffic", { w: 4, he: -3, h: -1 }, "I chased a sign into traffic at {emp}."],
        ["Let it go and report it lost", { w: -3, h: 2 }, "I reported a lost sign after a gust at {emp}."],
        ["Weight it down and keep going", { w: 3, s: 1 }, "I weighted down a sign and kept working at {emp}."],
      ],
    },
    {
      t: "Move Along", s: "billboard", p: "cust",
      d: "{first} in a security uniform tells you the corner outside {emp} is private property and you have to move.",
      c: [
        ["Move to the next corner", { w: 2, h: 1 }, "I moved my sign spot after a security guard complained at {emp}."],
        ["Stand your ground politely", { w: 4, h: -1, r: -2 }, "I argued with a guard over my sign corner at {emp}."],
        ["Call your manager to sort it out", { w: 3, s: 1 }, "I called my manager about a sign spot dispute at {emp}."],
      ],
    },
    {
      t: "Out of Samples", s: "gift-shop-bag",
      d: "You run out of samples two hours into a four-hour promo at {emp}, and people keep walking up with their hands out.",
      c: [
        ["Keep pitching without samples", { w: 5, h: -2 }, "I kept pitching with no samples left at {emp}."],
        ["Run back to the office for more", { w: 2, he: -2, m: -20 }, "I ran back for more samples during a promo at {emp}."],
        ["Pack up early", { w: -4, h: 2 }, "I packed up a promo early when samples ran out at {emp}."],
      ],
    },
    {
      t: "Rude Comments", s: "megaphone", p: "cust",
      d: "A group of teenagers at {emp} spends ten minutes mocking your outfit and asking if you are paid to look ridiculous.",
      c: [
        ["Laugh it off and keep pitching", { w: 4, h: 1 }, "I laughed off teenagers mocking me during a promo at {emp}."],
        ["Fire back with a joke", { w: 3, h: 2, r: -1 }, "I traded jokes with teenagers mocking my promo at {emp}."],
        ["Call your manager and take a break", { w: -1, h: 1 }, "I took a break after being mocked during a promo at {emp}."],
      ],
    },
    {
      t: "Rival Promoter", s: "sign-dollar", p: "cw",
      d: "Another company's promoter sets up on your corner at {emp}, and {first} starts shouting over your pitch.",
      c: [
        ["Out-shout them", { w: 5, he: -2, r: -2 }, "I out-shouted a rival promoter on my corner at {emp}."],
        ["Split the corner and stay civil", { w: 2, h: 2, r: 2 }, "I split a promo corner with a rival promoter."],
        ["Report them to the venue", { w: 3, r: -3, h: 1 }, "I reported a rival promoter to the venue at {emp}."],
      ],
    },
    {
      t: "Photo Request", s: "camera", p: "cust",
      d: "{first} wants a photo with you in your costume for their social page, right in the middle of the lunch rush.",
      c: [
        ["Pose quickly and get back to work", { w: 3, h: 1 }, "I posed for a quick photo during a promo at {emp}."],
        ["Say no, you are working", { w: 1, h: -1 }, "I turned down a photo request during a promo at {emp}."],
        ["Turn it into a promo moment", { w: 5, s: 1 }, "I turned a photo request into a promo at {emp}."],
      ],
    },
  ]);

  // ================================================================== CAMP COUNSELOR
  J.addCareer(["Camp Counselor"], [
    {
      t: "Homesick at Lights Out", s: "tent", p: "cust",
      d: "A nine-year-old at {emp} cannot stop crying after lights out and asks to call home for the third night in a row.",
      c: [
        ["Sit with them until they sleep", { h: 3, he: -2, w: 3 }, "I sat with a homesick camper until they fell asleep at {emp}."],
        ["Let them call home", { h: 2, w: 1, r: 2 }, "I let a homesick camper call home at {emp}."],
        ["Tell them to be tough", { w: 2, h: -3 }, "I told a homesick camper to be tough at {emp}."],
      ],
    },
    {
      t: "Canoe Flip", s: "canoe",
      d: "A canoe flips in the middle of the lake at {emp}, and the kid in it cannot swim well.",
      c: [
        ["Swim out and get them", { w: 9, he: -4, h: -2 }, "I swam out to a flipped canoe at {emp}."],
        ["Throw the ring and talk them in", { w: 6, s: 1 }, "I threw a rescue ring to a kid in a flipped canoe at {emp}."],
        ["Send the lifeguard and count heads", { w: 3, h: 1 }, "I called the lifeguard for a flipped canoe at {emp}."],
      ],
    },
    {
      t: "Poison Ivy Everywhere", s: "mosquito", p: "cw",
      d: "Half the cabin at {emp} comes back from a hike covered in poison ivy, and {first} says it is not that bad.",
      c: [
        ["Wash everyone down and call the nurse", { w: 6, he: -1, h: 1 }, "I washed down a cabin covered in poison ivy at {emp}."],
        ["Hand out calamine and keep the schedule", { w: 3, he: -2 }, "I handed out calamine after a poison ivy hike at {emp}."],
        ["Wait to see if it spreads", { w: -2, he: -3 }, "I waited on a poison ivy rash at {emp}."],
      ],
    },
    {
      t: "Campfire Story", s: "Bonfire-pit", p: "cust",
      d: "Your ghost story works too well and a kid at {emp} is shaking so hard they cannot walk back to the cabin alone.",
      c: [
        ["Walk them back and admit the story was fake", { h: 4, w: 1 }, "I walked a scared camper back and told them the ghost story was fake."],
        ["Make the whole group walk back together", { w: 4, h: 2 }, "I walked the whole campfire group back together at {emp}."],
        ["Tell them it was all true", { h: -3, w: 1 }, "I kept a scary campfire story going at {emp}."],
      ],
    },
    {
      t: "Bunk Fight", s: "face-mad",
      d: "Two campers at {emp} start swinging over a stolen flashlight, and one of them is the director's nephew.",
      c: [
        ["Separate them and report it fairly", { w: 6, h: 1, r: -2 }, "I broke up a bunk fight and reported it fairly at {emp}."],
        ["Punish only the other kid", { w: -2, h: -2, r: 3 }, "I punished one camper and protected the director's nephew at {emp}."],
        ["Make them work it out alone", { w: -1, h: 1 }, "I made two fighting campers work it out alone at {emp}."],
      ],
    },
    {
      t: "Rainy Day Chaos", s: "cloud-rain",
      d: "Rain cancels every outdoor activity at {emp}, and thirty campers are stuck in one rec hall with nothing to do.",
      c: [
        ["Invent a tournament on the spot", { w: 6, he: -2, h: 1 }, "I invented a rec hall tournament on a rainy day at {emp}."],
        ["Put on a film and hand out cards", { w: 3, h: 2 }, "I put on a film for campers stuck inside at {emp}."],
        ["Let them run wild and watch", { w: -4, h: -2 }, "I let campers run wild in a rec hall at {emp}."],
      ],
    },
  ]);

  // ================================================================== BUTCHER
  J.addCareer(["Apprentice Butcher", "Butcher"], [
    {
      t: "Grinder Jam", s: "steak",
      d: "The grinder at {emp} jams in the middle of the lunch rush, and there are twenty pounds of trim waiting.",
      c: [
        ["Take it apart and clear it fast", { w: 7, he: -2, h: -1 }, "I cleared a jammed meat grinder during lunch rush at {emp}."],
        ["Switch to pre-ground from the cooler", { w: 3, m: -80 }, "I switched to pre-ground meat when the grinder jammed at {emp}."],
        ["Tell customers the wait will be long", { w: -3, h: 1 }, "I told customers the grinder was down at {emp}."],
      ],
    },
    {
      t: "Wrong Cut", s: "knife", p: "cust",
      d: "{first} ordered a bone-in roast and you already trimmed and tied a boneless one.",
      c: [
        ["Cut a new one and eat the loss", { w: 4, m: -60, h: 1 }, "I cut a new roast after a wrong cut order at {emp}."],
        ["Sell them the boneless at the same price", { w: 2, m: -20, h: 1 }, "I sold a boneless roast at the bone-in price at {emp}."],
        ["Explain the mix-up and let them decide", { w: 3, h: 1 }, "I explained a wrong cut to a customer at {emp}."],
      ],
    },
    {
      t: "Inspector in the Back", s: "clipboard",
      d: "A health inspector walks into the back of {emp} unannounced while the block and the saw are still warm from cleaning.",
      c: [
        ["Show them everything and take notes", { w: 4, s: 1, h: -1 }, "I walked a health inspector through the back of {emp}."],
        ["Stall them up front while you clean", { w: -2, h: -1 }, "I stalled an inspector while cleaning the back of {emp}.", 0.5, { w: -12, m: -400, h: -3 }, "An inspector caught me stalling and wrote up {emp}."],
        ["Own the mess and ask what to fix", { w: 2, s: 2, h: 1 }, "I asked an inspector what to fix at {emp}."],
      ],
    },
    {
      t: "Whole Hog Order", s: "pig", p: "cust",
      d: "{first} wants a whole hog broken down for a family party tomorrow, and the only one left is still hanging.",
      c: [
        ["Stay late and break it down", { w: 8, he: -4, h: -2, m: 250 }, "I broke down a whole hog after hours at {emp}."],
        ["Sell them the cuts you already have", { w: 3, m: 150, h: 1 }, "I sold a customer pre-cut meat instead of a whole hog at {emp}."],
        ["Tell them to come back next week", { w: -2, h: 1 }, "I told a customer a whole hog order would take a week at {emp}."],
      ],
    },
    {
      t: "Gray Meat", s: "trash-can",
      d: "The owner at {emp} points at meat that has gone gray at the edges and says to trim it and put it in the display.",
      c: [
        ["Refuse and throw it out", { w: -3, h: 3, s: 1 }, "I refused to sell gray meat at {emp}."],
        ["Trim it and sell it cheap", { w: 2, m: 90, he: -3 }, "I trimmed gray meat and sold it cheap at {emp}."],
        ["Mark it for sausage only", { w: 3, s: 1, m: 40 }, "I turned gray meat into sausage at {emp}."],
      ],
    },
    {
      t: "Apprentice Cut", s: "blood", p: "cw",
      d: "{first} slices a finger on the band saw and blood is dripping onto the cutting block.",
      c: [
        ["Stop everything, clean and bandage", { w: 5, he: -1, h: 1, r: 2 }, "I stopped the block to clean and bandage a cut at {emp}."],
        ["Wrap it and finish the order first", { w: 4, he: -3, h: -2 }, "I wrapped an apprentice's cut and finished an order at {emp}."],
        ["Send them home and take over the saw", { w: 3, r: 3, he: -1 }, "I sent an injured apprentice home and took over the saw at {emp}."],
      ],
    },
  ]);

  // ================================================================== GROCER
  J.addCareer(["Apprentice Grocer", "Grocer"], [
    {
      t: "Soft Pallet", s: "apple",
      d: "A pallet of apples at {emp} arrives soft and bruised, and the supplier will not take it back.",
      c: [
        ["Sort out the good ones and mark them down", { w: 5, m: -120, h: 1 }, "I sorted and marked down a soft pallet of apples at {emp}."],
        ["Send it back anyway and argue", { w: 2, h: -1, m: -200 }, "I argued with a supplier over a bad apple pallet at {emp}."],
        ["Sell them as seconds at full price", { w: -3, h: -2, m: 100 }, "I sold bruised apples at full price at {emp}."],
      ],
    },
    {
      t: "Chain Across the Street", s: "chart-down",
      d: "A chain supermarket opens across the street from {emp} and undercuts every price in your window.",
      c: [
        ["Cut prices on the basics", { w: 5, m: -400, h: 1 }, "I cut grocery prices to compete with a new chain store."],
        ["Push local produce and service", { w: 4, s: 1 }, "I pushed local produce to compete with a chain at {emp}."],
        ["Wait and see what happens", { w: -5, h: 1 }, "I waited out a new chain store opening near {emp}."],
      ],
    },
    {
      t: "Cooler Running Warm", s: "clipboard",
      d: "The dairy cooler at {emp} is running four degrees warm on the morning of an inspection.",
      c: [
        ["Move everything to the backup cooler", { w: 6, he: -2, h: -1 }, "I moved dairy to a backup cooler before inspection at {emp}."],
        ["Turn the thermostat down and hope", { w: 1, h: -1 }, "I turned down a warm dairy cooler before inspection at {emp}.", 0.5, { w: -8, m: -250, h: -3 }, "A warm cooler failed inspection and dairy had to be dumped."],
        ["Call a repair tech immediately", { w: 4, m: -120, h: 1 }, "I called a repair tech for a warm cooler at {emp}."],
      ],
    },
    {
      t: "Haggling Over Oranges", s: "dollar-bill", p: "cust",
      d: "{first} spends five minutes arguing that the oranges at {emp} should be cheaper because one is bruised.",
      c: [
        ["Give them the discount to end it", { w: 1, h: 1, m: -5 }, "I gave a haggling customer a discount at {emp}."],
        ["Hold the price and show the sign", { w: 3, h: -1 }, "I held the price for a haggling customer at {emp}."],
        ["Swap the bruised one for a good one", { w: 3, h: 2 }, "I swapped a bruised orange for a good one at {emp}."],
      ],
    },
    {
      t: "Late Produce Truck", s: "truck-green",
      d: "The produce truck is six hours late, the shelves at {emp} are bare, and customers keep asking for lettuce.",
      c: [
        ["Call every supplier you know", { w: 5, he: -1, s: 1 }, "I called around for produce when a truck ran late at {emp}."],
        ["Fill the gap with what you have", { w: 3, h: 1 }, "I rearranged displays to hide empty shelves at {emp}."],
        ["Close the produce section early", { w: -2, m: -100, h: 2 }, "I closed a produce section when a truck ran late at {emp}."],
      ],
    },
    {
      t: "Daily Apple", s: "banana", p: "cust",
      d: "A homeless man takes one piece of fruit from {emp} every morning and the owner has told you to stop him.",
      c: [
        ["Look the other way", { h: 3, w: -2 }, "I let a homeless man take fruit from {emp} every morning."],
        ["Confront him per the owner's orders", { w: 3, h: -3 }, "I confronted a homeless man taking fruit from {emp}."],
        ["Pay for it out of your own pocket", { h: 4, m: -30 }, "I paid for a homeless man's fruit at {emp}."],
      ],
    },
  ]);

  // ================================================================== CHIMNEY SWEEP
  J.addCareer(["Apprentice Chimney Sweep", "Chimney Sweep"], [
    {
      t: "Nest in the Flue", s: "bird-nest",
      d: "A client at {emp} has a bird's nest packed into the chimney above the damper, and the birds are still using it.",
      c: [
        ["Remove it and fit a cap", { w: 6, s: 1, m: 120, h: -1 }, "I removed a bird nest and fitted a chimney cap at {emp}."],
        ["Wait until the birds leave", { w: -2, h: 2 }, "I delayed a chimney job for nesting birds at {emp}."],
        ["Sweep around it", { w: 1, h: -1 }, "I swept a chimney around a bird nest at {emp}.", 0.5, { w: -7, h: -3 }, "A nest I left in a chimney caught fire."],
      ],
    },
    {
      t: "Soot on Cream Carpet", s: "broom", p: "cust",
      d: "A bag of soot splits at the top of the stairs and dusts a cream carpet at {emp}, and {first} is watching from the doorway.",
      c: [
        ["Clean it yourself until it is gone", { w: 4, he: -2, h: 1, m: -60 }, "I cleaned soot out of a cream carpet at {emp}."],
        ["Offer to pay a professional cleaner", { w: 5, m: -180, h: 2 }, "I paid for carpet cleaning after a soot spill at {emp}."],
        ["Blame the carpet and leave", { w: -6, h: -2 }, "I blamed a carpet for a soot spill at {emp}."],
      ],
    },
    {
      t: "Cracked Liner", s: "fire",
      d: "You find a cracked clay liner inside a chimney at {emp}, and the homeowner wants a fire that night.",
      c: [
        ["Condemn the chimney until it is relined", { w: 3, h: 3, m: -60 }, "I condemned a cracked chimney liner at {emp}."],
        ["Patch it and let them burn", { w: 2, m: 100, h: -2 }, "I patched a cracked chimney liner and let the owner burn.", 0.5, { w: -12, h: -5, m: -400 }, "A patched chimney liner failed and started a house fire."],
        ["Quote a full reline on the spot", { w: 4, m: 200, s: 1 }, "I quoted a chimney reline for a cracked liner at {emp}."],
      ],
    },
    {
      t: "Brush Stuck", s: "house-old",
      d: "Your brush jams halfway up a narrow flue at {emp} and the rods will not turn either way.",
      c: [
        ["Work it loose slowly from below", { w: 5, s: 1, he: -1 }, "I worked a stuck chimney brush loose at {emp}."],
        ["Pull hard and risk the rods", { w: 2, he: -2 }, "I yanked a stuck chimney brush out at {emp}."],
        ["Tell the owner the flue needs rebuilding", { w: 1, h: 1, m: 80 }, "I told a homeowner a narrow flue needed rebuilding at {emp}."],
      ],
    },
    {
      t: "Heavy Creosote", s: "fire-pit",
      d: "The flue at {emp} is coated in a quarter inch of glossy creosote, the kind that turns a chimney into a torch.",
      c: [
        ["Sweep it three times and treat it", { w: 7, he: -3, h: -1, m: 150 }, "I swept heavy creosote three times at {emp}."],
        ["Do one pass and warn the owner", { w: 3, h: 2 }, "I did one pass on heavy creosote and warned the owner at {emp}."],
        ["Refuse to sweep until it is chemically treated", { w: 2, s: 2, h: 1 }, "I refused to sweep heavy creosote until it was treated."],
      ],
    },
    {
      t: "Eight Fireplaces", s: "Throne-room",
      d: "A mansion at {emp} has eight fireplaces and the owner wants them all swept before a dinner party tomorrow.",
      c: [
        ["Take the job and work all night", { w: 8, he: -5, m: 500, h: -2 }, "I swept eight mansion fireplaces overnight at {emp}."],
        ["Quote double and bring help", { w: 5, m: 400, s: 1 }, "I quoted double and brought help for eight fireplaces at {emp}."],
        ["Do four now and four next week", { w: 3, h: 2, m: 250 }, "I split eight fireplace sweeps across two visits at {emp}."],
      ],
    },
  ]);

  // ================================================================== HOUSEKEEPER / WINDOW CLEANER
  J.addCareer(["Housekeeper", "Window Cleaner"], [
    {
      t: "White Glove Test", s: "sponge", p: "cust",
      d: "{first} runs a finger along the top of a door frame, looks at it, and holds it up for you to see.",
      c: [
        ["Redo the whole room properly", { w: 6, he: -2, h: -1 }, "I redid a room after a white glove inspection at {emp}."],
        ["Clean the frame and move on", { w: 3, h: 1 }, "I cleaned a door frame and moved on at {emp}."],
        ["Tell them the schedule does not allow it", { w: -3, h: 1 }, "I told a client a deep clean was not in the schedule at {emp}."],
      ],
    },
    {
      t: "Broken Vase", s: "vase", p: "cust",
      d: "Your vacuum cord catches a vase on a side table and it shatters on the floor of a house you clean at {emp}.",
      c: [
        ["Tell the owner and offer to replace it", { w: 3, h: 2, m: -200 }, "I broke a client's vase and offered to replace it at {emp}."],
        ["Glue it back and put it where it was", { w: -2, h: -2 }, "I glued a broken vase back together at {emp}.", 0.5, { w: -7, h: -4, m: -250 }, "A client found the vase I broke and glued back."],
        ["Say the cat did it", { w: -4, h: -1 }, "I blamed a cat for a vase I broke at {emp}."],
      ],
    },
    {
      t: "Dog Accident", s: "pet-dog1a",
      d: "The family dog has had an accident on the only rug in the living room at {emp}, and it has already soaked in.",
      c: [
        ["Treat it properly and take your time", { w: 5, he: -2, h: 1 }, "I treated a dog stain on a rug at {emp}."],
        ["Vacuum over it and spray something", { w: 1, h: -1 }, "I sprayed over a dog stain at {emp}.", 0.5, { w: -6, h: -2 }, "A dog stain I sprayed over started to smell in the heat."],
        ["Tell the owner it needs a carpet cleaner", { w: 2, h: 2 }, "I told a client their rug needed a professional cleaner at {emp}."],
      ],
    },
    {
      t: "Third Floor Windows", s: "house-garden",
      d: "The windows at {emp} are three stories up and the only ladder on the van is too short for the top floor.",
      c: [
        ["Hire a longer ladder and finish", { w: 5, m: -150, s: 1 }, "I rented a longer ladder for third floor windows at {emp}."],
        ["Lean out and reach what you can", { w: 2, he: -3 }, "I leaned out to reach high windows at {emp}.", 0.55, { he: -12, h: -6, m: -200 }, "I fell reaching for a third floor window at work."],
        ["Skip the top floor and explain", { w: -2, h: 2 }, "I skipped third floor windows and explained why at {emp}."],
      ],
    },
    {
      t: "Cash on the Nightstand", s: "case-money", p: "cust",
      d: "There is four hundred dollars in cash on a nightstand at {emp}, and the client's teenager is the only one home.",
      c: [
        ["Leave it untouched and mention it later", { w: 3, h: 2 }, "I left cash untouched on a nightstand at {emp} and mentioned it."],
        ["Count it and photograph it", { w: 3, s: 1, r: -1 }, "I photographed cash left out at {emp} to protect myself."],
        ["Take a twenty for the trouble", { m: 20, w: -3, h: -2 }, "I took cash from a nightstand at {emp}.", 0.5, { w: -9, m: -200, h: -4 }, "A client caught me taking cash from a nightstand."],
      ],
    },
    {
      t: "Skipped Bathroom", s: "broom", p: "cw",
      d: "{first} skipped the upstairs bathroom at {emp} and the client will blame whichever cleaner is still there when they get home.",
      c: [
        ["Clean it yourself before they notice", { w: 4, he: -1, h: 1, r: 1 }, "I cleaned a bathroom a coworker skipped at {emp}."],
        ["Tell the client who skipped it", { w: 2, r: -4, h: 1 }, "I told a client a coworker skipped their bathroom at {emp}."],
        ["Leave it for the morning shift", { w: -2, h: 1 }, "I left a skipped bathroom for the next shift at {emp}."],
      ],
    },
  ]);

  // ================================================================== STREET SWEEPER
  J.addCareer(["Street Sweeper"], [
    {
      t: "Cars on the Route", s: "street3",
      d: "Six cars are parked along the curb on sweeping day at {emp}, and the ticket window already closed yesterday.",
      c: [
        ["Sweep around them and come back", { w: 4, h: 1 }, "I swept around parked cars and doubled back at {emp}."],
        ["Skip the block and log it", { w: -2, h: 2 }, "I skipped a blocked street and logged it at {emp}."],
        ["Lay on the horn until they move", { w: 3, h: -2, r: -2 }, "I honked until drivers moved off my sweep route at {emp}."],
      ],
    },
    {
      t: "Brush Motor Seized", s: "tractor",
      d: "The brush motor on your sweeper at {emp} seizes with two hours of route left and no backup truck.",
      c: [
        ["Shut it down and file for a repair", { w: 2, h: 2 }, "I shut down a broken street sweeper at {emp} and filed for repair."],
        ["Keep driving with the water spray only", { w: 3, he: -2 }, "I finished a route with water spray after the brush seized at {emp}."],
        ["Try to free the brush by hand", { w: 5, he: -4 }, "I tried to free a seized sweeper brush by hand at {emp}.", 0.45, { he: -12, h: -6 }, "I cut my hand trying to free a seized sweeper brush."],
      ],
    },
    {
      t: "Something in the Gutter", s: "outdoor-raccoon",
      d: "There is a dead animal in the gutter on your route through {emp}, and the smell is already reaching the sidewalk.",
      c: [
        ["Report it and mark the spot", { w: 3, h: 1 }, "I reported roadkill on my route at {emp}."],
        ["Shovel it up yourself", { w: 5, he: -3, h: -1 }, "I shoveled a dead animal out of a gutter at {emp}."],
        ["Sweep past it and let the next shift deal", { w: -3, h: -2 }, "I swept past roadkill in a gutter at {emp}."],
      ],
    },
    {
      t: "Four in the Morning", s: "alarm-clock",
      d: "You start your route at four in the morning and a homeowner at {emp} comes out in a robe to complain about the noise.",
      c: [
        ["Apologize and move to the next block", { w: 2, h: 2 }, "I moved to the next block after a noise complaint at {emp}."],
        ["Explain the schedule and keep sweeping", { w: 3, h: -1 }, "I explained my sweeping schedule to an angry homeowner at {emp}."],
        ["Turn off the beeper until you pass", { w: 1, he: -1, h: 1 }, "I turned off the sweeper beeper past a sleeping street at {emp}."],
      ],
    },
    {
      t: "Festival Leftovers", s: "party-popper",
      d: "The street at {emp} is covered in food, cups and confetti after a weekend festival, and the parade is at noon.",
      c: [
        ["Run the route twice and skip breaks", { w: 7, he: -4, h: -2 }, "I swept a festival street twice before a parade at {emp}."],
        ["Ask for a second truck and crew", { w: 4, s: 1, h: 1 }, "I asked for a second sweeper after a festival at {emp}."],
        ["Sweep the parade route only", { w: 2, h: 1, r: -2 }, "I swept only the parade route after a festival at {emp}."],
      ],
    },
    {
      t: "Needles in the Pile", s: "biohazard",
      d: "The pile you just swept at {emp} contains used needles, and the disposal bag tears as you lift it.",
      c: [
        ["Stop and call the hazmat crew", { w: 4, he: -1, h: 1 }, "I called hazmat for needles swept up at {emp}."],
        ["Use the grabber and double bag it", { w: 5, he: -2 }, "I double bagged needles from a street pile at {emp}."],
        ["Kick the pile to the curb and move on", { w: -3, he: -3, h: -1 }, "I kicked a pile of needles aside at {emp}."],
      ],
    },
  ]);


  // ================================================================== LUMBERJACK
  J.addCareer(["Apprentice Lumberjack", "Lumberjack"], [
    {
      t: "Leaning Pine", s: "tree-pine",
      d: "A pine at {emp} leans hard toward the pickup truck, and the faller is already notching it.",
      c: [
        ["Stop the cut and rope it first", { w: 6, he: -2, h: 1 }, "I roped a leaning pine before it was cut at {emp}."],
        ["Let it fall and move the truck fast", { w: 4, he: -3 }, "I moved a truck out from under a falling pine at {emp}.", 0.6, { w: -6, m: -600, h: -3 }, "A leaning pine I let fall crushed the company truck."],
        ["Walk away from the tree", { w: -3, h: 2 }, "I refused to cut a dangerously leaning pine at {emp}."],
      ],
    },
    {
      t: "Chainsaw Kickback", s: "axe",
      d: "The saw kicks back into your thigh at {emp}, and the cut is deep enough to see through your chaps.",
      c: [
        ["Radio for help and sit down", { w: 1, he: -4, h: -2 }, "I radioed for help after a chainsaw kickback at {emp}."],
        ["Walk to the truck and drive yourself", { w: 2, he: -6, h: -1 }, "I drove myself to a clinic after a chainsaw cut at {emp}."],
        ["Wrap it and finish the tree", { w: 4, he: -10, h: -4 }, "I wrapped a chainsaw cut and finished a tree at {emp}."],
      ],
    },
    {
      t: "Storm Salvage", s: "tornado",
      d: "A storm flattened a stand of valuable timber near {emp}, and the landowner wants it cut before it cracks and stains.",
      c: [
        ["Work dawn to dark all week", { w: 8, he: -5, m: 600, h: -2 }, "I cut storm-felled timber dawn to dark at {emp}."],
        ["Bring in a second crew", { w: 5, m: 250, s: 1 }, "I brought in a second crew for storm salvage at {emp}."],
        ["Take only the best logs", { w: 3, m: 300, h: 1 }, "I took only the best storm logs at {emp}."],
      ],
    },
    {
      t: "Quota Push", s: "wood",
      d: "The foreman at {emp} raises the daily quota again and says anyone who cannot keep up can find another crew.",
      c: [
        ["Push the crew to hit it", { w: 7, he: -4, h: -3, m: 200 }, "I pushed my crew to hit a raised logging quota at {emp}."],
        ["Cut safely and miss the number", { w: -3, h: 3 }, "I kept a safe pace and missed a logging quota at {emp}."],
        ["Talk to the foreman with the crew", { w: 2, s: 1, h: 2, r: 2 }, "I talked to a foreman about an unsafe logging quota at {emp}."],
      ],
    },
    {
      t: "Partner No-Show", s: "tools", p: "cw",
      d: "{first} does not show up at {emp}, and a two-man saw job cannot be done alone safely.",
      c: [
        ["Work it alone slowly", { w: 3, he: -5, h: -2 }, "I worked a two-man logging job alone at {emp}."],
        ["Wait for someone to come out", { w: -3, h: 3 }, "I waited for a partner before cutting at {emp}."],
        ["Call the boss and cover another site", { w: 2, m: -40 }, "I called the boss and moved to another site at {emp}."],
      ],
    },
    {
      t: "Property Line", s: "sign-x", p: "cust",
      d: "{first} comes out of the woods waving a deed, saying the tree you just dropped was on their land.",
      c: [
        ["Stop and check the survey", { w: 2, s: 2, h: 2, m: -150 }, "I stopped logging to check a property line dispute at {emp}."],
        ["Finish the cut and argue later", { w: 4, m: -400, h: -2 }, "I finished cutting timber during a property line dispute.", 0.5, { m: -800, w: -6, h: -3 }, "I cut timber on the wrong property and the owner sued."],
        ["Offer to pay for the tree", { w: 3, m: -250, h: 1 }, "I paid a landowner for a tree cut on their side."],
      ],
    },
  ]);

  // ================================================================== MAKEUP ARTIST
  J.addCareer(["Apprentice Makeup Artist"], [
    {
      t: "Allergic Reaction", s: "lipstick", p: "cust",
      d: "The lead actor's skin breaks out in red welts ten minutes before a shoot, right after you used a new foundation on {first}.",
      c: [
        ["Wipe it off and call the medic", { w: 5, he: -1, h: 1 }, "I wiped off a foundation that caused a reaction on set.", 0.75, { w: 2 }, "I removed a foundation that caused a skin reaction on set."],
        ["Cover it with more makeup", { w: 2, h: -2, he: -2 }, "I covered an allergic reaction with more makeup on set."],
        ["Blame the actor's skin", { w: -4, r: -3, h: -1 }, "I blamed an actor's skin for a makeup reaction on set."],
      ],
    },
    {
      t: "Twelve Faces", s: "kylie-jenner-makeup-brush",
      d: "You have twelve models to make up back to back at {emp} and the show starts in ninety minutes.",
      c: [
        ["Simplify every look and move fast", { w: 6, he: -3, h: -1 }, "I simplified twelve looks to make a show on time at {emp}."],
        ["Do six properly and send the rest out bare", { w: 2, h: 1, r: -2 }, "I did six full faces and sent the rest out bare at {emp}."],
        ["Call another artist in", { w: 4, m: -150, s: 1 }, "I called another makeup artist for a show at {emp}."],
      ],
    },
    {
      t: "Rain and Eyeliner", s: "cloud-rain",
      d: "An outdoor shoot at {emp} turns drizzly, and the makeup you spent an hour on is starting to run.",
      c: [
        ["Switch to waterproof products", { w: 5, s: 1, m: -40 }, "I switched to waterproof makeup in the rain at {emp}."],
        ["Hold an umbrella over the actor yourself", { w: 4, he: -2 }, "I held an umbrella over an actor to save makeup at {emp}."],
        ["Let it run and fix it between takes", { w: -2, h: 1 }, "I let rain run through makeup between takes at {emp}."],
      ],
    },
    {
      t: "Lead's Demand", s: "mirror", p: "cust",
      d: "{first} wants a heavier look than the director approved, and says you will be blamed either way.",
      c: [
        ["Do what the actor wants", { w: 2, r: 3, h: -1 }, "I gave an actor the heavier makeup they demanded on set."],
        ["Do what the director approved", { w: 4, r: -3, s: 1 }, "I kept the director-approved makeup on an actor at {emp}."],
        ["Ask the director to decide in person", { w: 3, h: 2 }, "I asked a director to settle a makeup dispute with an actor."],
      ],
    },
    {
      t: "Kit Stolen", s: "beauty-bag",
      d: "Your makeup kit disappears from the set at {emp} between takes, and the next scene starts in an hour.",
      c: [
        ["Report it and borrow from the cast", { w: 3, s: 1, h: -1 }, "I reported a stolen makeup kit and borrowed supplies at {emp}."],
        ["Run to the store and buy replacements", { w: 5, m: -220, he: -2 }, "I replaced a stolen makeup kit out of my own pocket."],
        ["Cancel the scene", { w: -5, h: 1 }, "I cancelled a scene when my makeup kit was stolen at {emp}."],
      ],
    },
    {
      t: "Unpaid Overtime", s: "clock", p: "cw",
      d: "The crew is three hours into overtime at {emp}, and {first} says the makeup team should stay because everyone else is.",
      c: [
        ["Stay and match the crew", { w: 5, he: -3, h: -2, m: 90 }, "I stayed three hours of unpaid overtime on a shoot at {emp}."],
        ["Leave at wrap and invoice the hours", { w: 2, m: 150, r: -2 }, "I left at wrap and invoiced overtime on a shoot at {emp}."],
        ["Stay but speak to the producer", { w: 3, h: 1, r: -1 }, "I spoke to a producer about unpaid makeup overtime at {emp}."],
      ],
    },
  ]);

  // ================================================================== ASSISTANT SET DESIGNER
  J.addCareer(["Assistant Set Designer"], [
    {
      t: "Half-Built Room", s: "dollar-bill",
      d: "The build budget at {emp} is cut in half and the main set is still missing its back wall.",
      c: [
        ["Redesign around what is built", { w: 5, s: 2, h: 1 }, "I redesigned a set around a halved build budget at {emp}."],
        ["Push the producer for more money", { w: 3, h: -1, r: -2 }, "I pushed a producer for more set budget at {emp}."],
        ["Leave the wall out and light around it", { w: 3, s: 1 }, "I left a set wall out and lit around the gap at {emp}."],
      ],
    },
    {
      t: "Paint Dries Wrong", s: "palette",
      d: "The paint you mixed at {emp} dries a completely different color under the stage lights.",
      c: [
        ["Repaint overnight", { w: 6, he: -3, h: -1 }, "I repainted a set overnight after a color shift at {emp}."],
        ["Change the lighting instead", { w: 4, s: 1 }, "I changed set lighting to fix a paint color at {emp}."],
        ["Leave it and hope nobody notices", { w: -4, h: 1 }, "I left a set painted the wrong color at {emp}."],
      ],
    },
    {
      t: "Fire Marshal", s: "fire-truck",
      d: "The fire marshal walks the stage at {emp} and says the staircase on your set is too narrow for the exit it serves.",
      c: [
        ["Rebuild the stairs wider", { w: 5, he: -2, m: -200, h: -1 }, "I rebuilt a set staircase to satisfy a fire marshal at {emp}."],
        ["Add a hidden exit instead", { w: 4, s: 1, m: -80 }, "I added a hidden exit to a set for the fire marshal at {emp}."],
        ["Argue that it is only a set", { w: -5, h: -1 }, "I argued with a fire marshal about a set staircase at {emp}."],
      ],
    },
    {
      t: "Star's Chair", s: "chair", p: "cust",
      d: "{first} wants their chair moved two feet, which puts it directly in the sightline of the main camera at {emp}.",
      c: [
        ["Move it and adjust the shot", { w: 2, h: 2, r: 2 }, "I moved an actor's chair and adjusted the shot at {emp}."],
        ["Refuse and explain the sightline", { w: 4, r: -2 }, "I refused to move an actor's chair into the sightline at {emp}."],
        ["Move it and say nothing to camera", { w: -2, h: 1 }, "I moved an actor's chair and ruined a camera sightline at {emp}."],
      ],
    },
    {
      t: "Furniture Late", s: "truck-blue",
      d: "The rental truck with the period furniture is stuck in traffic and the first scene at {emp} needs the sofa.",
      c: [
        ["Dress the set with whatever is in the shop", { w: 4, s: 1 }, "I dressed a set with shop furniture when a truck was late at {emp}."],
        ["Shoot the scene without the sofa", { w: 2, h: 1, r: -2 }, "I shot around missing furniture when a truck was late at {emp}."],
        ["Delay the scene until the truck arrives", { w: -3, m: -300, h: 1 }, "I delayed a shoot until a furniture truck arrived at {emp}."],
      ],
    },
    {
      t: "Strike Night", s: "hammer", p: "cw",
      d: "Strike night at {emp} runs past midnight, and {first} starts loading reusable props into their own car.",
      c: [
        ["Tell them to put it back", { w: 2, r: -2, h: 1 }, "I made a crew member put back props they took at strike."],
        ["Help them load and take a piece", { m: 120, w: -2, r: 2, h: -1 }, "I took a prop home from a strike at {emp}."],
        ["Ignore it, you are tired", { h: 1, w: -1 }, "I ignored props disappearing at a set strike."],
      ],
    },
  ]);

  // ================================================================== MOONSHINER
  J.addCareer(["Apprentice Moonshiner", "Moonshiner"], [
    {
      t: "Lights on the Ridge", s: "flashlight", p: "cw",
      d: "Headlights appear on the ridge above the still at {emp}, and {first} says to kill the fire and run.",
      c: [
        ["Kill the fire and hide the barrels", { w: 6, he: -2, h: -1 }, "I killed a still fire and hid barrels from headlights at {emp}."],
        ["Stand and talk your way out", { w: 2, h: 1, r: -2 }, "I talked my way out when headlights hit a still at {emp}.", 0.5, { m: -800, w: -10, h: -4 }, "I was caught at a still and everything was seized."],
        ["Leave everything and run", { w: -3, m: -200, h: 1 }, "I abandoned a still and ran from headlights at {emp}."],
      ],
    },
    {
      t: "Sour Mash", s: "jar-of-slime",
      d: "The mash at {emp} has soured and the whole batch smells like vinegar instead of corn.",
      c: [
        ["Dump it and start fresh", { w: 3, m: -150, h: 1 }, "I dumped a soured mash and started over at {emp}."],
        ["Run it anyway and cut it with sugar", { w: 2, m: 100, h: -2 }, "I ran a soured mash and cut it with sugar at {emp}."],
        ["Sell it as vinegar", { w: 2, s: 1, m: 40 }, "I sold a soured mash batch as vinegar at {emp}."],
      ],
    },
    {
      t: "Still Leak", s: "alembic",
      d: "Vapor is hissing out of the copper joint on the still at {emp}, and the whole shed smells like fuel.",
      c: [
        ["Shut it down and re-solder the joint", { w: 7, he: -2, h: -1 }, "I shut down a leaking still and re-soldered it at {emp}."],
        ["Wrap it with cloth and keep running", { w: 3, he: -4 }, "I wrapped a leaking still joint and kept running at {emp}.", 0.45, { he: -14, h: -6, m: -200 }, "A leaking still ignited and burned the shed."],
        ["Move the whole operation outside", { w: 2, h: 2 }, "I moved a leaking still outside at {emp}."],
      ],
    },
    {
      t: "Buyer Wants Volume", s: "whiskey-bottle", p: "cust",
      d: "{first} wants a hundred gallons by Friday and waves enough cash to pay off the whole season.",
      c: [
        ["Take the order and run day and night", { w: 7, he: -5, m: 1200, h: -2 }, "I ran a still day and night for a big order at {emp}."],
        ["Take half the order", { w: 4, m: 600, h: 1 }, "I took half of a large moonshine order at {emp}."],
        ["Refuse, it is too much attention", { w: 1, h: 2, m: -50 }, "I refused a huge moonshine order at {emp}."],
      ],
    },
    {
      t: "Dry Woods", s: "fire",
      d: "It has not rained in a month and the still fire at {emp} is throwing sparks into dry pine needles.",
      c: [
        ["Clear a wide ring around the fire", { w: 6, he: -3, h: 1 }, "I cleared a fire ring around a still in dry woods at {emp}."],
        ["Keep it small and watch the wind", { w: 3, h: -1 }, "I ran a small still fire and watched the wind at {emp}."],
        ["Shut down until it rains", { w: -4, m: -100, h: 3 }, "I shut a still down until the woods got rain at {emp}."],
      ],
    },
    {
      t: "Family Recipe", s: "distillery-barrel", p: "cust",
      d: "Your cousin at {emp} wants to sell your grandfather's recipe to a distillery for a flat fee.",
      c: [
        ["Sell it and split the money", { m: 800, h: -3, r: 3 }, "I sold my grandfather's moonshine recipe at {emp}."],
        ["Refuse and keep it in the family", { h: 2, r: -3 }, "I kept a family moonshine recipe out of a deal at {emp}."],
        ["Sell a version with one ingredient changed", { m: 400, h: 1, s: 1 }, "I sold an altered family moonshine recipe at {emp}."],
      ],
    },
  ]);

  // ================================================================== GRAPHIC DESIGNER
  J.addCareer(["Graphic Designer", "Jr. Graphic Designer", "Sr. Graphic Designer"], [
    {
      t: "Tenth Revision", s: "palette", p: "cust",
      d: "{first} sends back the logo with a note that says make it pop, but keep everything exactly the same.",
      c: [
        ["Do another round and bill for it", { w: 5, m: 150, h: -2 }, "I billed a client for a tenth logo revision at {emp}."],
        ["Do it for free to keep the client", { w: 3, m: -60, h: 1 }, "I did a tenth logo revision for free at {emp}."],
        ["Ask them to pick one direction", { w: 4, s: 1, h: 1 }, "I asked a client to pick one logo direction at {emp}."],
      ],
    },
    {
      t: "Colors Came Out Wrong", s: "image-file",
      d: "The brochures arrive from the printer and the brand blue is a muddy green, and the event is tomorrow.",
      c: [
        ["Pay for a rush reprint", { w: 5, m: -350, h: -1 }, "I paid for a rush brochure reprint after a color shift at {emp}."],
        ["Deliver them and explain", { w: -3, m: -100, h: 1 }, "I delivered misprinted brochures and explained at {emp}."],
        ["Make the printer eat the cost", { w: 4, s: 1, r: -2 }, "I made a printer redo brochures at their cost for {emp}."],
      ],
    },
    {
      t: "Contest Spec Work", s: "dollar-bill", p: "cust",
      d: "{first} wants three full concepts for a new brand before any contract, promising the job to the best one.",
      c: [
        ["Do the concepts and hope", { w: 3, he: -3, h: -1 }, "I made three free logo concepts for a contest at {emp}.", 0.5, { m: -50, h: -3 }, "I did free logo concepts and lost the contest."],
        ["Send a paid discovery proposal", { w: 4, s: 2, m: 100 }, "I sent a paid proposal instead of free design work at {emp}."],
        ["Turn the project down", { w: -2, h: 2 }, "I turned down spec design work for {emp}."],
      ],
    },
    {
      t: "Unlicensed Font", s: "text-file",
      d: "You notice the font in a client's approved campaign at {emp} is a paid typeface nobody bought.",
      c: [
        ["Swap the font before print", { w: 4, s: 2, he: -1 }, "I swapped an unlicensed font before print at {emp}."],
        ["Tell the client to buy a license", { w: 3, m: 60, h: 1 }, "I told a client to buy a font license at {emp}."],
        ["Ignore it, it is their risk", { w: -3, h: 1 }, "I ignored an unlicensed font in a campaign at {emp}.", 0.5, { m: -500, w: -6, h: -3 }, "A client was fined for a font I let through at {emp}."],
      ],
    },
    {
      t: "Poster by Morning", s: "megaphone",
      d: "The venue at {emp} needs a poster by morning and the person who was supposed to design it has vanished.",
      c: [
        ["Stay and design it overnight", { w: 7, he: -4, h: -2, m: 180 }, "I designed a poster overnight for a venue at {emp}."],
        ["Use an old template and change the text", { w: 3, s: 1, h: 1 }, "I adapted an old poster template overnight at {emp}."],
        ["Say it cannot be done", { w: -4, h: 2 }, "I told a venue a poster could not be done overnight at {emp}."],
      ],
    },
    {
      t: "Portfolio Piece", s: "camera",
      d: "You want to put a project at {emp} in your portfolio, but the contract says the work stays private.",
      c: [
        ["Ask for written permission", { w: 3, h: 2, s: 1 }, "I asked a client for portfolio permission at {emp}."],
        ["Post it quietly and hope", { m: 0, w: 2, h: 1 }, "I posted private client work in my portfolio at {emp}.", 0.5, { w: -8, m: -300, h: -3 }, "A client found their private work in my portfolio."],
        ["Respect the contract", { w: 1, h: 2 }, "I kept client work out of my portfolio at {emp}."],
      ],
    },
  ]);

  // ================================================================== APPRENTICE PAINTER (FINE ART)
  J.addCareer(["Apprentice Painter"], [
    {
      t: "Warped Canvas", s: "palette",
      d: "The canvas you stretched at {emp} has warped overnight, and the gallery deadline is in three days.",
      c: [
        ["Restretch and start over", { w: 6, he: -3, h: -1 }, "I restretched a warped canvas before a gallery deadline at {emp}."],
        ["Paint over the warp and hope", { w: 2, h: 1 }, "I painted over a warped canvas at {emp}."],
        ["Ask the gallery for more time", { w: -2, h: 2 }, "I asked a gallery for more time at {emp}."],
      ],
    },
    {
      t: "Five Pieces, Three Weeks", s: "Art-400",
      d: "The gallery at {emp} wants five finished pieces in three weeks for a group show.",
      c: [
        ["Paint every night after work", { w: 7, he: -4, h: -2 }, "I painted five pieces in three weeks for a show at {emp}."],
        ["Submit three strong pieces", { w: 3, s: 1, h: 2 }, "I submitted three strong pieces instead of five at {emp}."],
        ["Paint fast and loose and accept the result", { w: 4, s: 1, h: 1 }, "I painted fast and loose for a gallery deadline at {emp}."],
      ],
    },
    {
      t: "Copy This Painting", s: "painting-sunset", p: "cust",
      d: "{first} loves a famous painting and offers good money for a copy to hang over the sofa.",
      c: [
        ["Paint the copy and sign it as a study", { m: 350, w: 2, h: 1 }, "I painted a signed study of a famous work at {emp}."],
        ["Refuse, it is not your work", { w: 1, h: 2, m: -60 }, "I refused to copy a famous painting at {emp}."],
        ["Paint it and pass it off as an original", { m: 800, w: 3, h: -5 }, "I passed off a copy painting as an original at {emp}."],
      ],
    },
    {
      t: "Cheap Paints", s: "man-artist",
      d: "The studio at {emp} buys the cheapest paint available and the colors shift as they dry.",
      c: [
        ["Buy your own paint", { m: -120, w: 5, s: 1 }, "I bought my own paint to finish a piece at {emp}."],
        ["Learn to work with what is there", { w: 4, s: 2 }, "I adapted my technique to cheap paint at {emp}."],
        ["Complain to the studio", { w: 1, h: 1, r: -2 }, "I complained about cheap studio paint at {emp}."],
      ],
    },
    {
      t: "Critique Too Sharp", s: "face-lying", p: "cw",
      d: "{first} looks at your piece for a long time and then says the composition has no center.",
      c: [
        ["Take the note and rework it", { w: 5, s: 2, h: -1 }, "I reworked a painting after a harsh critique at {emp}."],
        ["Defend the work", { w: 2, h: 2, r: -2 }, "I defended my painting in a studio critique at {emp}."],
        ["Say nothing and ignore the note", { w: -2, h: 1 }, "I ignored a harsh critique of my painting at {emp}."],
      ],
    },
    {
      t: "Lobby Art Offer", s: "dollar-bill", p: "cust",
      d: "A hotel offers {emp} steady money to paint lobby art, on the condition that your name stays off it.",
      c: [
        ["Take the deal for the money", { m: 700, w: 2, h: -3 }, "I painted unsigned lobby art for a hotel at {emp}."],
        ["Negotiate to keep your name on it", { m: 400, w: 4, s: 1, h: 2 }, "I negotiated credit for hotel lobby art at {emp}."],
        ["Refuse the offer", { w: -1, h: 2 }, "I turned down ghost-painting for a hotel at {emp}."],
      ],
    },
  ]);

  // ================================================================== INTERIOR DESIGNER
  J.addCareer(["Interior Designer"], [
    {
      t: "Sofa Won't Fit", s: "couch", p: "cust",
      d: "The custom sofa arrives at {emp} and will not fit through the client's front door or the window.",
      c: [
        ["Take out a window and hoist it", { w: 5, he: -3, m: -200 }, "I hoisted a sofa through a window at {emp}."],
        ["Return it and order a smaller one", { w: 3, m: -150, h: 1 }, "I returned a sofa that would not fit at {emp}."],
        ["Leave it in the garage and hope", { w: -4, h: -1 }, "I left a sofa in a garage because it would not fit at {emp}."],
      ],
    },
    {
      t: "Client Changes Everything", s: "painting-sky", p: "cust",
      d: "{first} approves the design, then repaints the walls and moves the furniture the week after installation.",
      c: [
        ["Redo it and charge for the change", { w: 4, m: 300, h: -1 }, "I redid an interior after a client changed everything at {emp}."],
        ["Redo it as a favor", { w: 2, m: -100, h: 2 }, "I redid an interior for free after a client changed their mind."],
        ["Walk away from the client", { w: -3, h: 2 }, "I walked away from a client who undid my design at {emp}."],
      ],
    },
    {
      t: "Tile Over Budget", s: "chart-down",
      d: "The imported tile at {emp} costs twice what the client approved, and the installer is already on site.",
      c: [
        ["Absorb the difference", { w: 3, m: -500, h: 1 }, "I absorbed an over-budget tile cost at {emp}."],
        ["Show the client cheaper options fast", { w: 5, s: 1 }, "I found cheaper tile options mid-install at {emp}."],
        ["Install it and invoice the extra", { w: 2, m: 200, h: -3 }, "I installed over-budget tile and invoiced the client."],
      ],
    },
    {
      t: "Wrong Installation", s: "hammer", p: "cw",
      d: "{first} installed the cabinetry six inches off the plan, and the countertop template is already cut.",
      c: [
        ["Make them redo it", { w: 4, m: -150, r: -3, h: 1 }, "I made a contractor redo cabinetry installed wrong at {emp}."],
        ["Redesign around the mistake", { w: 4, s: 2 }, "I redesigned a kitchen around misplaced cabinets at {emp}."],
        ["Blame the template and move on", { w: -3, h: -1 }, "I blamed a countertop template for bad cabinetry at {emp}."],
      ],
    },
    {
      t: "Twelve Week Sofa", s: "calendar-flip", p: "cust",
      d: "{first} wants a custom sofa in four weeks, and the maker quotes twelve.",
      c: [
        ["Offer a ready-made alternative", { w: 4, h: 1 }, "I offered a ready-made sofa instead of a twelve week order at {emp}."],
        ["Promise the four weeks and hope", { w: 2, h: -1 }, "I promised a sofa in four weeks that takes twelve at {emp}.", 0.5, { w: -8, h: -4, m: -300 }, "A sofa I promised in four weeks arrived three months late."],
        ["Tell them the real timeline", { w: 3, h: 2 }, "I told a client a custom sofa would take twelve weeks at {emp}."],
      ],
    },
    {
      t: "Color at Night", s: "light-bulb",
      d: "The color you chose for a bedroom at {emp} looks perfect in daylight and pink under the client's lamps.",
      c: [
        ["Repaint with a warmer neutral", { w: 5, m: -180, h: 1 }, "I repainted a bedroom that looked pink at night at {emp}."],
        ["Change the lamps", { w: 4, s: 2 }, "I changed bedroom lamps to fix a wall color at {emp}."],
        ["Tell the client it is the mood", { w: -2, h: 1 }, "I told a client a pink wall was a deliberate mood at {emp}."],
      ],
    },
  ]);

  // ================================================================== SCULPTOR
  J.addCareer(["Sculptor"], [
    {
      t: "Flaw in the Marble", s: "Sculpture-garden",
      d: "A deep vein in the marble block at {emp} opens right where the face should be.",
      c: [
        ["Change the composition to use the vein", { w: 6, s: 2, h: 1 }, "I redesigned a marble sculpture around a flaw at {emp}."],
        ["Order a new block", { w: 3, m: -500, h: -1 }, "I ordered a new marble block after a flaw at {emp}."],
        ["Carve through it and hope", { w: 2, h: -1 }, "I carved through a flawed marble block at {emp}.", 0.5, { w: -8, h: -3 }, "A marble block cracked apart while I carved it."],
      ],
    },
    {
      t: "Not My Face", s: "vase", p: "cust",
      d: "{first} looks at the portrait bust you spent a month on and says it does not look like them at all.",
      c: [
        ["Rework the face", { w: 5, he: -2, h: 1 }, "I reworked a portrait bust a client rejected at {emp}."],
        ["Explain the artistic interpretation", { w: 2, h: 2 }, "I defended the interpretation of a portrait bust at {emp}."],
        ["Refund part of the commission", { w: -2, m: -300, h: 1 }, "I refunded part of a portrait bust commission at {emp}."],
      ],
    },
    {
      t: "Kiln Crack", s: "pottery-studio",
      d: "You open the kiln at {emp} and the large piece you needed for a show has split down the middle.",
      c: [
        ["Rebuild it in a week", { w: 6, he: -4, h: -2 }, "I rebuilt a cracked kiln piece in a week for a show at {emp}."],
        ["Show the broken piece as it is", { w: 4, s: 1, h: 1 }, "I showed a cracked piece as part of a show at {emp}."],
        ["Withdraw from the show", { w: -5, h: 2 }, "I withdrew from a show when a piece cracked at {emp}."],
      ],
    },
    {
      t: "Four Hundred Pounds", s: "crane",
      d: "The finished piece at {emp} weighs four hundred pounds and has to go up a narrow stair to the gallery.",
      c: [
        ["Rig it through the window", { w: 6, he: -3, m: -250 }, "I rigged a four hundred pound sculpture through a window at {emp}."],
        ["Hire a professional rigging crew", { w: 4, m: -400, h: 1 }, "I hired riggers to move a heavy sculpture at {emp}."],
        ["Cut it into pieces and reassemble", { w: 3, s: 1, h: -2 }, "I cut a heavy sculpture apart to move it at {emp}."],
      ],
    },
    {
      t: "Gallery Wants Half", s: "dollar-bill", p: "cust",
      d: "The gallery selling your work at {emp} wants fifty percent of the price and a say in what you make next.",
      c: [
        ["Take the deal", { w: 3, m: 600, h: 1 }, "I accepted a fifty percent gallery cut for my sculpture at {emp}."],
        ["Negotiate a lower cut", { w: 4, s: 1, m: 400, h: -1 }, "I negotiated a lower gallery cut for my sculpture at {emp}."],
        ["Sell from the studio instead", { w: -2, h: 2 }, "I turned down a gallery deal to sell sculpture myself at {emp}."],
      ],
    },
    {
      t: "City Committee", s: "cityscape",
      d: "The city picks your proposal for a public sculpture at {emp}, then the committee asks for six changes before approval.",
      c: [
        ["Make the changes and get paid", { w: 5, m: 800, h: -3 }, "I made six committee changes to a public sculpture at {emp}."],
        ["Hold the original design", { w: 3, s: 1, h: 2 }, "I defended my original public sculpture design at {emp}."],
        ["Walk away from the commission", { w: -4, h: 2, m: -200 }, "I walked away from a public sculpture commission at {emp}."],
      ],
    },
  ]);

  // ================================================================== SET DESIGNER
  J.addCareer(["Set Designer"], [
    {
      t: "Set Too Big", s: "theatre-logo",
      d: "Your set for {emp} is built, and it does not fit through the stage door.",
      c: [
        ["Cut it down and repaint", { w: 6, he: -3, m: -200 }, "I cut down a set that would not fit a stage door at {emp}."],
        ["Build it in pieces on stage", { w: 5, s: 1, m: -150 }, "I rebuilt a set in pieces on stage at {emp}."],
        ["Blame the theatre and delay", { w: -4, h: 1 }, "I blamed a theatre for a set that did not fit at {emp}."],
      ],
    },
    {
      t: "Rotating Walls", s: "clapboard", p: "cust",
      d: "{first}, the director, wants walls that spin during the scene change, with half the budget already spent.",
      c: [
        ["Build a simple swivel wall", { w: 5, s: 1, m: -150 }, "I built a swivel wall for a director at {emp}."],
        ["Talk the director into a blackout change", { w: 4, h: 1, r: -1 }, "I talked a director into a blackout set change at {emp}."],
        ["Say it is impossible with the budget", { w: 1, h: 2, r: -2 }, "I told a director a spinning set was impossible at {emp}."],
      ],
    },
    {
      t: "Flammable Fabric", s: "fire",
      d: "The curtains on your set at {emp} are not fireproof, and preview is tomorrow night.",
      c: [
        ["Spray everything with retardant", { w: 5, m: -80, h: 1 }, "I fireproofed set curtains before a preview at {emp}."],
        ["Swap to treated fabric", { w: 4, m: -200 }, "I swapped set curtains for treated fabric at {emp}."],
        ["Leave it, it is only a set", { w: -5, h: -2 }, "I left untreated curtains on a set at {emp}.", 0.4, { w: -12, h: -5, m: -500 }, "Untreated set curtains caught fire during a preview."],
      ],
    },
    {
      t: "Truck at Dawn", s: "truck-blue",
      d: "The scenery truck is late, load-in starts at dawn, and the crew at {emp} is standing around on the clock.",
      c: [
        ["Send the crew home and unload alone", { w: 4, he: -5 }, "I sent a crew home and unloaded a set alone at dawn."],
        ["Pay them to wait", { w: 3, m: -300, r: 2 }, "I paid a crew to wait for a late scenery truck at {emp}."],
        ["Cancel the load-in", { w: -5, h: 1 }, "I cancelled a load-in when the scenery truck was late."],
      ],
    },
    {
      t: "Wrong Paint", s: "palette", p: "cw",
      d: "{first} paints the back wall bright green instead of the gray you specified, and the lighting designer is due in an hour.",
      c: [
        ["Repaint it together fast", { w: 5, he: -2, r: 2 }, "I repainted a wrong set wall with a crew member at {emp}."],
        ["Keep it and change the lighting", { w: 3, s: 1 }, "I kept a wrong set color and changed the lighting at {emp}."],
        ["Report it to the production manager", { w: 2, r: -3 }, "I reported a crew member's wrong paint color at {emp}."],
      ],
    },
    {
      t: "Props for Free", s: "chair", p: "cust",
      d: "A local business offers {emp} free furniture for the set if their logo is visible in the background.",
      c: [
        ["Take the free furniture", { w: 3, m: 150, s: -1 }, "I dressed a set with free sponsor furniture at {emp}."],
        ["Decline and keep the period look", { w: 2, h: 2, m: -100 }, "I refused sponsor furniture to keep a set period accurate at {emp}."],
        ["Hide the logo with a book", { w: 4, s: 1, m: 100 }, "I took sponsor furniture and hid the logo on set at {emp}."],
      ],
    },
  ]);

  // ================================================================== TAILOR
  J.addCareer(["Apprentice Tailor", "Tailor"], [
    {
      t: "Wedding Suit", s: "suit", p: "cust",
      d: "The groom's suit at {emp} is still too tight across the back, and the wedding is Saturday.",
      c: [
        ["Let out every seam you can", { w: 7, he: -2 }, "I let out a tight wedding suit before Saturday at {emp}."],
        ["Tell him to lose weight by Saturday", { w: -5, h: -2 }, "I told a groom to lose weight to fit his suit at {emp}."],
        ["Rebuild the back panel overnight", { w: 6, he: -4, m: 120 }, "I rebuilt a suit back panel overnight at {emp}."],
      ],
    },
    {
      t: "Cut Silk Short", s: "spool",
      d: "You cut an expensive silk panel at {emp} an inch short and there is no more of the fabric in the shop.",
      c: [
        ["Order more silk at your cost", { w: 4, m: -250, h: -1 }, "I reordered silk after cutting a panel short at {emp}."],
        ["Piece it with a hidden seam", { w: 3, s: 1 }, "I hid a seam after cutting silk short at {emp}."],
        ["Tell the client and offer a discount", { w: 2, m: -120, h: 2 }, "I told a client I cut their silk short at {emp}."],
      ],
    },
    {
      t: "Bride Wants More", s: "dress", p: "cust",
      d: "Three fittings in, {first} wants the neckline lowered again with two days left at {emp}.",
      c: [
        ["Do it and skip sleep", { w: 6, he: -3, h: -1, m: 100 }, "I altered a wedding dress again two days before the wedding."],
        ["Refuse, the dress will not hold", { w: 3, h: 2, r: -2 }, "I refused another wedding dress alteration at {emp}."],
        ["Charge a rush fee and do it", { w: 5, m: 200, h: 1 }, "I charged a rush fee for a last-minute dress change at {emp}."],
      ],
    },
    {
      t: "Eight Hems by Morning", s: "scissors",
      d: "A hotel at {emp} sends eight pairs of uniform trousers that all need the same hem by morning.",
      c: [
        ["Sew all night", { w: 6, he: -4, h: -2, m: 180 }, "I hemmed eight uniform trousers overnight at {emp}."],
        ["Do a quick machine hem", { w: 4, s: 1, h: 1 }, "I machine hemmed eight trousers overnight at {emp}."],
        ["Send them back and lose the account", { w: -6, h: 2 }, "I sent back a hotel's uniform order unfinished at {emp}."],
      ],
    },
    {
      t: "Fragile Fabric", s: "thread", p: "cust",
      d: "{first} brings their own antique fabric for a jacket, and it starts to tear at the first pin.",
      c: [
        ["Hand sew it with backing", { w: 6, he: -2, s: 1 }, "I hand sewed fragile antique fabric for a jacket at {emp}."],
        ["Refuse the fabric", { w: -2, h: 2 }, "I refused to cut fragile antique fabric at {emp}."],
        ["Starch it and sew fast", { w: 2, h: -1 }, "I starched fragile fabric to sew it at {emp}.", 0.5, { w: -7, h: -2, m: -200 }, "Antique fabric tore apart while I sewed a jacket."],
      ],
    },
    {
      t: "Wrong Inseam", s: "clipboard", p: "cw",
      d: "{first} wrote down a customer's inseam wrong, and you have already cut the trousers at {emp}.",
      c: [
        ["Fix it with cuffs", { w: 4, s: 1, h: 1 }, "I fixed trousers with cuffs after a wrong inseam at {emp}."],
        ["Tell the customer it is their measurement", { w: -3, r: -2, h: -1 }, "I blamed a customer for a wrong trouser measurement."],
        ["Replace the trousers at your cost", { w: 2, m: -180, h: 2 }, "I replaced trousers after a measurement error at {emp}."],
      ],
    },
  ]);

  // ================================================================== FASHION DESIGNER
  J.addCareer(["Fashion Designer", "Jr. Fashion Designer"], [
    {
      t: "Five Days to the Show", s: "model-evening-dress-red",
      d: "The runway show at {emp} is in five days and four of the samples are still only pinned on the forms.",
      c: [
        ["Sew through the night all week", { w: 8, he: -5, h: -2 }, "I sewed through the night before a runway show at {emp}."],
        ["Cut the lineup to the finished looks", { w: 3, h: 2, s: 1 }, "I cut a runway lineup to the finished looks at {emp}."],
        ["Bring in a sample maker", { w: 5, m: -400, h: 1 }, "I hired a sample maker before a runway show at {emp}."],
      ],
    },
    {
      t: "Mill Shortage", s: "hanger",
      d: "The mill delivers twenty yards less than ordered, and it is the only fabric that matches the collection at {emp}.",
      c: [
        ["Redesign the affected pieces", { w: 5, s: 2, h: -1 }, "I redesigned pieces around a fabric shortage at {emp}."],
        ["Pay rush shipping on more fabric", { w: 4, m: -400 }, "I rush ordered fabric for a collection at {emp}."],
        ["Use a slightly different fabric", { w: 2, s: 1, h: 1 }, "I swapped fabric after a mill shortage at {emp}."],
      ],
    },
    {
      t: "Buyer Wants Cheaper", s: "dollar-bill", p: "cust",
      d: "A department store buyer at {emp} likes the line but wants the wholesale price cut by a third.",
      c: [
        ["Cut the price and the quality", { w: 4, m: 500, h: -2 }, "I cut a wholesale fashion price by a third at {emp}."],
        ["Hold the price and walk", { w: 2, h: 2, m: -100 }, "I held my wholesale fashion price and lost a buyer at {emp}."],
        ["Offer a smaller capsule line", { w: 5, m: 300, s: 1 }, "I offered a smaller capsule line to a buyer at {emp}."],
      ],
    },
    {
      t: "Designs Copied", s: "Fasion-301",
      d: "A larger label has copied three pieces from the last collection and is selling them in {emp}'s market.",
      c: [
        ["Talk to a lawyer", { w: 3, s: 2, m: -200, h: -1 }, "I talked to a lawyer about copied fashion designs at {emp}."],
        ["Push a new collection fast", { w: 4, he: -3, h: 1 }, "I rushed a new collection after designs were copied at {emp}."],
        ["Call them out publicly", { w: 2, h: -2, m: 100 }, "I called out a label that copied my designs at {emp}."],
      ],
    },
    {
      t: "Sample Won't Fit", s: "model-heels-red", p: "cust",
      d: "The model booked for the show cannot fit into the sample size, and {first} is embarrassed on the fitting stand.",
      c: [
        ["Rebuild the sample for her", { w: 5, he: -2, h: 2 }, "I rebuilt a runway sample to fit a model at {emp}."],
        ["Book a different model", { w: 2, r: -3, h: -1 }, "I replaced a model who could not fit a sample at {emp}."],
        ["Send her out in something else", { w: 3, s: 1 }, "I put a model in another look when a sample did not fit at {emp}."],
      ],
    },
    {
      t: "Press Preview", s: "press-conference",
      d: "Journalists arrive at {emp} in an hour and one look on the rack is still missing half its buttons.",
      c: [
        ["Finish it by hand in the room", { w: 6, he: -3 }, "I finished a look by hand before a press preview at {emp}."],
        ["Pull the look from the rack", { w: -1, h: 1 }, "I pulled an unfinished look from a press preview at {emp}."],
        ["Pin it and keep the model still", { w: 3, s: 1 }, "I pinned an unfinished look for a press preview at {emp}."],
      ],
    },
  ]);

  // ================================================================== TELEMARKETER
  J.addCareer(["Apprentice Telemarketer", "Telemarketer"], [
    {
      t: "Screaming on the Line", s: "telephone-black", p: "cust",
      d: "{first} picks up, hears your pitch, and starts shouting that you people call every single night.",
      c: [
        ["Apologize and take them off the list", { w: 2, h: 2, s: 1 }, "I removed an angry customer from a call list at {emp}."],
        ["Stay calm and finish the script", { w: 4, h: -2 }, "I finished a sales script with a screaming customer at {emp}."],
        ["Hang up and mark it as a sale attempt", { w: -2, h: 1 }, "I hung up on a screaming telemarketing call at {emp}."],
      ],
    },
    {
      t: "Outdated List", s: "list-arrow-white",
      d: "Half the numbers on the call sheet at {emp} belong to people on the do-not-call list.",
      c: [
        ["Stop calling and tell your supervisor", { w: 2, h: 2, s: 1 }, "I reported a do-not-call list problem at {emp}."],
        ["Call anyway, it is their problem", { w: 3, h: -2 }, "I called numbers on a do-not-call list at {emp}.", 0.5, { w: -9, m: -500, h: -4 }, "The company was fined for calls I made from a bad list."],
        ["Scrub the list yourself", { w: 4, s: 2, he: -1 }, "I scrubbed a call list myself at {emp}."],
      ],
    },
    {
      t: "New Script", s: "memo",
      d: "The new script at {emp} tells you to say the offer is free when it actually signs people up for a monthly charge.",
      c: [
        ["Refuse to read it", { w: -3, h: 3, s: 1 }, "I refused to read a misleading sales script at {emp}."],
        ["Read it word for word", { w: 5, m: 200, h: -5 }, "I read a misleading sales script at {emp}."],
        ["Add a line about the monthly charge", { w: 3, h: 2, s: 1 }, "I added a monthly charge warning to a sales script at {emp}."],
      ],
    },
    {
      t: "Two Hundred Calls", s: "chart-up",
      d: "Your board at {emp} says you have made one hundred and ten calls today, and the quota is two hundred.",
      c: [
        ["Dial faster and skip notes", { w: 6, h: -3, m: 150 }, "I rushed two hundred calls to hit a telemarketing quota at {emp}."],
        ["Take quality calls and miss the number", { w: -4, h: 2, m: -50 }, "I took fewer, better calls and missed quota at {emp}."],
        ["Fake a few call logs", { w: 3, h: -3 }, "I faked call logs to hit a telemarketing quota at {emp}.", 0.5, { w: -10, m: -300, h: -4 }, "My manager caught me faking telemarketing call logs."],
      ],
    },
    {
      t: "Lonely Widower", s: "telephone-black", p: "cust",
      d: "{first} keeps you on the phone for forty minutes, not because he wants the product, but because nobody else called today.",
      c: [
        ["Listen to him for a while", { h: 4, w: -3, he: -1 }, "I listened to a lonely widower on a sales call at {emp}."],
        ["Steer back to the script", { w: 4, h: -2 }, "I steered a lonely widower back to the sales script at {emp}."],
        ["Politely end the call", { w: 2, h: -1 }, "I ended a long personal call from a lonely customer at {emp}."],
      ],
    },
    {
      t: "Dialer Down", s: "gear",
      d: "The autodialer at {emp} crashes on the busiest day of the month, and the supervisor wants manual dialing.",
      c: [
        ["Dial by hand all day", { w: 5, he: -3, m: 100 }, "I dialed by hand when the autodialer crashed at {emp}."],
        ["Fix the dialer yourself", { w: 4, s: 2 }, "I fixed an autodialer crash at {emp}."],
        ["Take the downtime and go home early", { w: -4, h: 2 }, "I went home early when the dialer crashed at {emp}."],
      ],
    },
  ]);

  // ================================================================== TRUCKER
  J.addCareer(["Apprentice Trucker", "Trucker"], [
    {
      t: "Dock Won't Unload", s: "truck-blue",
      d: "The warehouse at {emp} will not open the dock for six hours, and your driving hours are nearly gone.",
      c: [
        ["Wait and break the hours rule to finish", { w: 5, m: 200, he: -4, h: -2 }, "I waited six hours at a dock and pushed my driving hours at {emp}."],
        ["Park and take the required rest", { w: -2, h: 3 }, "I parked for required rest when a dock was late at {emp}."],
        ["Call dispatch to rebook the delivery", { w: 3, s: 1 }, "I called dispatch when a dock would not unload at {emp}."],
      ],
    },
    {
      t: "Snow on the Pass", s: "cloud-snow",
      d: "Snow is closing the mountain pass at {emp}, and the only other route adds four hours through the night.",
      c: [
        ["Chain up and cross the pass", { w: 6, he: -4, h: -2, m: 150 }, "I chained up and crossed a snowy pass at {emp}."],
        ["Take the long route overnight", { w: 4, he: -3, m: 60 }, "I took a four hour detour around a snowy pass at {emp}."],
        ["Stop and wait out the storm", { w: -5, h: 3 }, "I stopped and waited out a snowstorm on a delivery at {emp}."],
      ],
    },
    {
      t: "Fudge the Logbook", s: "notebook", p: "cw",
      d: "Dispatch at {emp} says the load has to arrive by morning and suggests you log the break you did not take.",
      c: [
        ["Log the break you actually need", { w: -2, h: 3, r: -2 }, "I refused to falsify my driving log for {emp}."],
        ["Do what dispatch says", { w: 4, m: 120, he: -2 }, "I falsified my driving log to make a delivery at {emp}.", 0.5, { w: -10, m: -800, h: -5 }, "I falsified my log and got caught at a weigh station."],
        ["Stop for a legal break and arrive late", { w: 2, h: 2, m: -60 }, "I took a legal break and arrived late for {emp}."],
      ],
    },
    {
      t: "Overweight at the Scale", s: "balance-scale",
      d: "The weigh station pulls you in and your trailer is two thousand pounds over the limit at {emp}.",
      c: [
        ["Shift the load and reweigh", { w: 5, he: -3 }, "I shifted an overweight load to pass a scale at {emp}."],
        ["Pay the fine and drive on", { w: 2, m: -350, h: -1 }, "I paid a fine for an overweight truck at {emp}."],
        ["Argue with the inspector", { w: -4, h: -1 }, "I argued with an inspector over an overweight load at {emp}."],
      ],
    },
    {
      t: "Blowout at Night", s: "truck-red",
      d: "A front tire blows at seventy miles an hour on a dark stretch of highway near {emp}.",
      c: [
        ["Ease off and get to the shoulder", { w: 5, he: -2, h: -1 }, "I held a truck steady after a blowout at {emp}."],
        ["Brake hard and hope", { w: 2, he: -4 }, "I braked hard after a tire blowout at {emp}.", 0.6, { he: -10, h: -5, w: -4 }, "I braked hard on a blowout and the truck jackknifed."],
        ["Call emergency services and stop", { w: 3, s: 1, h: 1 }, "I called emergency services after a truck blowout at {emp}."],
      ],
    },
    {
      t: "Tight Blindside", s: "truck-gray", p: "cw",
      d: "The only open dock space at {emp} requires a blindside back between two parked trailers, and {first} offers to guide you.",
      c: [
        ["Let {first} guide you in slowly", { w: 6, he: -2 }, "I backed a trailer into a tight dock with a spotter at {emp}."],
        ["Do it alone and trust the mirrors", { w: 4, he: -3 }, "I backed into a tight dock alone at {emp}.", 0.5, { w: -8, m: -600, h: -3 }, "I hit a parked trailer backing into a tight dock."],
        ["Wait for a better spot", { w: -2, h: 2 }, "I waited for an easier dock spot at {emp}."],
      ],
    },
  ]);

  // ================================================================== ARCHITECT
  J.addCareer(["Architect"], [
    {
      t: "Stairs Too Narrow", s: "clipboard",
      d: "The permit reviewer says the main stair at {emp} is six inches too narrow, and the drawings were approved last month.",
      c: [
        ["Redraw and resubmit", { w: 6, s: 2, he: -3 }, "I redrew a stair to meet code at {emp}."],
        ["Ask the client for a variance", { w: 3, m: -150, h: 1 }, "I filed for a stair width variance at {emp}."],
        ["Tell the builder to frame it anyway", { w: -5, h: -1 }, "I told a builder to frame narrower stairs at {emp}."],
      ],
    },
    {
      t: "One More Wing", s: "house", p: "cust",
      d: "{first} adds a whole wing to the plan halfway through construction and expects it for the original fee.",
      c: [
        ["Design it and charge accordingly", { w: 5, m: 500, h: -1 }, "I designed an added wing at {emp} and charged a new fee."],
        ["Design it for the original fee", { w: 3, he: -3, h: 1 }, "I designed an added house wing without extra fees at {emp}."],
        ["Refuse the change", { w: -2, h: 2, r: -2 }, "I refused a mid-project wing at {emp}."],
      ],
    },
    {
      t: "Skipped Beam", s: "hammer", p: "cw",
      d: "You visit the site at {emp} and find {first} has removed a load-bearing beam to open up the kitchen.",
      c: [
        ["Stop work and call the engineer", { w: 5, s: 1, h: 1 }, "I stopped construction after a bearing beam was removed at {emp}."],
        ["Design a quick fix", { w: 4, m: 120 }, "I designed a quick fix for a removed beam at {emp}."],
        ["Say nothing, it is not your trade", { w: -6, h: -3 }, "I stayed quiet after a bearing beam was cut at {emp}.", 0.4, { w: -12, h: -6, m: -600 }, "A building I designed sagged after a beam was removed."],
      ],
    },
    {
      t: "Permit Limbo", s: "file-cabinet",
      d: "The building permit for {emp} has been sitting in review for three months with no explanation.",
      c: [
        ["Walk the plans in person", { w: 5, he: -2, s: 1 }, "I walked a delayed permit through the office by hand."],
        ["Keep calling and emailing", { w: 3, h: 1 }, "I kept calling about a delayed building permit at {emp}."],
        ["Redesign to match a faster path", { w: 2, s: 2, h: -1 }, "I redesigned a project to get a faster permit at {emp}."],
      ],
    },
    {
      t: "Leak in the Roof", s: "cloud-rain", p: "cust",
      d: "A roof you designed at {emp} leaks in the first storm, and {first} calls you personally.",
      c: [
        ["Go look and fix it properly", { w: 6, he: -1, m: -150, h: -1 }, "I inspected and fixed a roof leak I designed at {emp}."],
        ["Point to the contractor's flashing", { w: 1, r: -2, h: 1 }, "I blamed a contractor's flashing for a roof leak at {emp}."],
        ["Send the roofer and deny responsibility", { w: -4, h: -2 }, "I denied responsibility for a roof leak at {emp}."],
      ],
    },
    {
      t: "Design Competition", s: "trophy-bronze",
      d: "A city competition invites {emp} to design an entire block, with six weeks of unpaid work for the winner.",
      c: [
        ["Enter and pour everything into it", { w: 6, he: -4, h: -2 }, "I entered an unpaid architecture competition for {emp}.", 0.5, { w: 2, s: 2 }, "I entered a design competition and did not win."],
        ["Enter with a smaller previous project", { w: 3, s: 1, h: 1 }, "I entered a design competition with existing work at {emp}."],
        ["Skip it and bill real clients", { w: -1, m: 300, h: 2 }, "I skipped a design competition to work on paid projects at {emp}."],
      ],
    },
  ]);

  // ================================================================== JEWELRY STORE
  J.addCareer(["Assistant Manager", "Sales Associate"], [
    {
      t: "Switched Price Tag", s: "diamond", p: "cust",
      d: "You see a couple at {emp} swap the tag on a diamond ring with one from a cheaper tray.",
      c: [
        ["Stop them politely", { w: 5, h: 1, r: -2 }, "I stopped a couple switching a price tag at {emp}."],
        ["Call the manager and the police", { w: 4, h: -1, r: -3 }, "I called police on a couple switching price tags at {emp}."],
        ["Let it go, it is not worth the scene", { w: -5, h: 1, m: -300 }, "I let a couple walk out with a switched price tag at {emp}."],
      ],
    },
    {
      t: "Opal in the Cleaner", s: "jewelry-gift-box",
      d: "The ultrasonic cleaner at {emp} damages a customer's opal, and the repair slip says clean only, no liability.",
      c: [
        ["Offer to replace the stone", { w: 5, m: -400, h: 2 }, "I offered to replace an opal damaged in a cleaner at {emp}."],
        ["Point to the repair slip", { w: 2, h: -2, r: -2 }, "I pointed to a repair slip after damaging an opal at {emp}."],
        ["Send it to a specialist and split the cost", { w: 4, m: -200, h: 1 }, "I split the cost of an opal repair at {emp}."],
      ],
    },
    {
      t: "Nervous Proposal", s: "ring-white-blue", p: "cust",
      d: "{first} has been circling the engagement rings for an hour, sweating, and asks you what he should buy.",
      c: [
        ["Help him choose within his budget", { w: 5, m: 200, h: 2 }, "I helped a nervous man choose an engagement ring at {emp}."],
        ["Upsell the biggest stone", { w: 6, m: 500, h: -2 }, "I upsold a nervous man on an engagement ring at {emp}."],
        ["Tell him to bring his partner in", { w: 2, h: 3, m: -50 }, "I told a nervous man to bring his partner ring shopping at {emp}."],
      ],
    },
    {
      t: "Missing Ring", s: "ledger",
      d: "The morning count at {emp} comes up one gold ring short, and everyone who closed last night is a suspect.",
      c: [
        ["Recount and check the cameras", { w: 5, s: 1, h: 1 }, "I recounted inventory and checked cameras at {emp}."],
        ["Accuse the newest employee", { w: 1, h: -2, r: -3 }, "I accused a new employee of stealing a ring at {emp}."],
        ["Report it and let management handle it", { w: 3, h: 2 }, "I reported a missing ring to management at {emp}."],
      ],
    },
    {
      t: "Pressure Financing", s: "dollar-bill", p: "cust",
      d: "Your manager wants you to push a high-interest payment plan on an elderly customer who clearly does not understand it.",
      c: [
        ["Explain the interest clearly", { w: 3, h: 3, m: -100 }, "I explained high-interest financing plainly to an elderly customer at {emp}."],
        ["Push the plan as instructed", { w: 5, m: 300, h: -4 }, "I pushed a high-interest jewelry plan on an elderly customer."],
        ["Suggest a cheaper piece instead", { w: 2, m: 100, h: 2 }, "I steered an elderly customer to a cheaper piece at {emp}."],
      ],
    },
    {
      t: "Smash and Grab", s: "hand-fist",
      d: "Two men with a hammer smash the display case at {emp}, and the nearest alarm button is behind the counter where you are standing.",
      c: [
        ["Hit the alarm and get down", { w: 5, he: -2, h: -2 }, "I hit the alarm during a jewelry store smash and grab at {emp}."],
        ["Try to stop them", { w: 2, he: -6, h: -3 }, "I tried to stop a jewelry store robbery at {emp}."],
        ["Stand still and let them take it", { w: -3, h: 1 }, "I stood still during a jewelry store robbery at {emp}."],
      ],
    },
  ]);

})();
