/* Job events for adults, part 3 (job-events-adult-3.js): Trades, Creative, Hospitality, Personal, Transport, Freelance. Needs job-events-adult-1.js (FL_JOBEV). */
(() => {
  "use strict";
  const J = window.FL_JOBEV;
  if (!J) return console.warn("[job-events-adult-3] job-events-adult-1.js is missing");

  // ================================================================== TRADES (construction, auto shop, farm, fishery, trucking, cleaning...)
  J.add("trades", [
    {
      t: "Bad Weather", s: "oil-drum",
      d: "A storm rolls in while you are mid-job at {emp}. Work is supposed to continue.",
      c: [
        ["Work through it", { w: 8, he: -5, m: 80 }, "I worked through a storm at {emp}.", 0.7, { he: -12, w: -3, hit: 1 }, "I worked through a storm and got hurt."],
        ["Pack up early", { h: 3, w: -3 }, "I packed up early because of the storm at {emp}."],
        ["Cover the equipment first", { w: 5, s: 1 }, "I covered the equipment before the storm hit at {emp}."],
      ],
    },
    {
      t: "Broken Equipment", s: "wrench",
      d: "A key tool breaks at {emp} and the whole crew is stuck.",
      c: [
        ["Fix it on the spot", { s: 2, w: 8 }, "I fixed broken equipment at {emp}.", 0.55, { he: -6, w: -3, m: -80 }, "I tried to fix broken equipment and hurt myself."],
        ["Rent a replacement", { m: -150, w: 4 }, "I rented replacement equipment at {emp}."],
        ["Take a long break", { h: 3, w: -5 }, "I took a long break while equipment was broken at {emp}."],
      ],
    },
    {
      t: "Heavy Lifting", s: "toolbox", p: "cw",
      d: "{first} asks you to help move something extremely heavy.",
      c: [
        ["Lift it with {him}", { w: 6, he: -4, r: 6 }, "I helped {first} lift something heavy at {emp}.", 0.75, { he: -15, hit: 1 }, "I hurt my back lifting something heavy."],
        ["Suggest using a machine", { s: 1, w: 5 }, "I suggested a machine for a heavy lift at {emp}."],
        ["Say you hurt your back", { h: 1, r: -5, w: -3 }, "I avoided heavy lifting at {emp}."],
      ],
    },
    {
      t: "Safety Check", s: "safety-vest",
      d: "A safety inspector arrives at {emp} and wants to see everything up to code.",
      c: [
        ["Show everything proudly", { w: 8, s: 1 }, "I passed a safety inspection at {emp}.", 0.65, { w: -10, h: -3, m: -100 }, "I failed a safety inspection at {emp}."],
        ["Fix issues as you go", { w: 5, he: -1 }, "I fixed safety issues during an inspection."],
        ["Hide the problems", { h: 2, w: -5 }, "I hid problems during a safety inspection at {emp}.", 0.4, { w: -18, m: -400 }, "I got caught hiding problems during a safety inspection."],
      ],
    },
    {
      t: "Early Start", s: "clock",
      d: "Your crew at {emp} needs to start before sunrise to meet a deadline.",
      c: [
        ["Be the first one there", { w: 8, he: -2, h: -1 }, "I started before sunrise at {emp} to meet a deadline."],
        ["Bring coffee for everyone", { r: 6, w: 3, m: -20 }, "I brought coffee for the early crew at {emp}."],
        ["Show up late", { h: 2, w: -7 }, "I showed up late to an early start at {emp}."],
      ],
    },
    {
      t: "Cheap Client", s: "dollar-bill", p: "cust",
      d: "{first} wants a big job done at {emp} but refuses to pay the full price.",
      c: [
        ["Stand your ground", { w: 5, m: 60 }, "I stood my ground with a cheap client at {emp}.", 0.5, { w: -3, h: -3 }, "I refused a cheap client's price and lost the job."],
        ["Meet in the middle", { m: 30, w: 3 }, "I met a client halfway on price at {emp}."],
        ["Do it for less", { m: -50, h: -2, w: 2 }, "I took a job for less than it was worth at {emp}."],
      ],
    },
    {
      t: "Snake in the Truck", s: "truck-orange",
      d: "You open the truck at {emp} and find a snake curled up in the seat.",
      c: [
        ["Call animal control", { w: 3, h: 1 }, "I called animal control about a snake in the truck at {emp}."],
        ["Move it yourself", { h: 4, w: 4 }, "I moved a snake out of the truck myself.", 0.6, { he: -8, hit: 1, h: -4 }, "I tried to move a snake and got bitten."],
        ["Take another truck", { w: -2, h: 1 }, "I took another truck instead of dealing with a snake."],
      ],
    },
    {
      t: "Learning a Skill", s: "hammer", p: "cw",
      d: "{first} offers to teach you a new trick of the trade at {emp}.",
      c: [
        ["Learn it now", { s: 3, w: 7, r: 6 }, "I learned a new skill from {first} at {emp}."],
        ["Take notes for later", { s: 2, w: 4 }, "I took notes on a new skill at {emp}."],
        ["Say you already know it", { h: 1, w: -3, r: -3 }, "I turned down a chance to learn a new skill at {emp}."],
      ],
    },
  ]);

  // ================================================================== CREATIVE (film, TV, music, design, news, fashion, museum)
  J.add("creative", [
    {
      t: "Creative Block", s: "pencil",
      d: "You stare at a blank screen at {emp} and nothing comes.",
      c: [
        ["Take a walk", { h: 3, he: 1, w: -2 }, "I took a walk to beat creative block at {emp}."],
        ["Force yourself to keep going", { w: 5, he: -2, h: -2 }, "I forced myself through a creative block at {emp}."],
        ["Copy something that works", { w: 4 }, "I borrowed an idea when I was stuck at {emp}.", 0.5, { w: -10, h: -4 }, "I borrowed an idea and got called out for it."],
      ],
    },
    {
      t: "Harsh Critique", s: "megaphone", p: "cw",
      d: "{first} tears your latest work apart in front of everyone at {emp}.",
      c: [
        ["Take notes and improve", { s: 2, w: 7, h: -2 }, "I took harsh feedback on my work at {emp} and improved it."],
        ["Defend your work", { w: 2, r: -5, h: 2 }, "I defended my work against criticism at {emp}."],
        ["Storm out", { h: 3, w: -8, r: -6 }, "I stormed out of a critique at {emp}."],
      ],
    },
    {
      t: "Viral Moment", s: "film-frames",
      d: "Something you made at {emp} suddenly starts blowing up online.",
      c: [
        ["Ride the wave", { h: 6, w: 8, m: 300 }, "Something I made at {emp} went viral."],
        ["Stay humble", { h: 3, w: 4, s: 1 }, "Something I made went viral and I kept my head down."],
        ["Ask for a raise", { w: 3, m: 500 }, "I asked for a raise after going viral at {emp}.", 0.45, { h: -3 }, "I asked for a raise after going viral and they said no."],
      ],
    },
    {
      t: "Deadline Crunch", s: "calendar-flip",
      d: "A big deadline hits {emp} and everyone is living on caffeine.",
      c: [
        ["Pull an all-nighter", { w: 10, he: -5, h: -3 }, "I pulled an all-nighter to meet a deadline at {emp}."],
        ["Ask for an extension", { w: 3 }, "I asked for a deadline extension at {emp}.", 0.55, { w: -7 }, "I asked for an extension and my boss said no."],
        ["Deliver something smaller", { w: 4, h: 1 }, "I delivered a smaller version to meet a deadline at {emp}."],
      ],
    },
    {
      t: "Big Client Pitch", s: "suitcase",
      d: "You are asked to join a pitch to a major client for {emp}.",
      c: [
        ["Lead the pitch", { w: 9, s: 2, h: 2 }, "I led a big pitch for {emp}.", 0.5, { w: -6, h: -5 }, "I led a pitch and the client passed."],
        ["Support from the back", { w: 5 }, "I supported a big pitch for {emp}."],
        ["Stay out of it", { h: 1, w: -2 }, "I stayed out of a big client pitch."],
      ],
    },
    {
      t: "Plagiarism Rumor", s: "newspaper", p: "cw",
      d: "{first} claims one of your pieces at {emp} looks suspiciously similar to someone else's.",
      c: [
        ["Show your drafts", { w: 6, s: 1 }, "I proved my work at {emp} was original."],
        ["Laugh it off", { h: 2, w: -2 }, "I laughed off a plagiarism rumor at {emp}."],
        ["Confront {first}", { h: 3, r: -10 }, "I confronted {first} about a rumor at {emp}."],
      ],
    },
    {
      t: "Fan Letter", s: "envelope", p: "cust",
      d: "{first} sends you a heartfelt message about how your work at {emp} changed {his} life.",
      c: [
        ["Write back", { h: 6, r: 4 }, "I wrote back to a fan."],
        ["Share it with the team", { h: 4, r: 6, w: 3 }, "I shared a fan letter with my team at {emp}."],
        ["Save it for a bad day", { h: 4 }, "I saved a fan letter for a bad day."],
      ],
    },
    {
      t: "Equipment Failure", s: "camera",
      d: "Your gear dies right before an important shoot, performance or recording at {emp}.",
      c: [
        ["Improvise with what you have", { w: 7, s: 2 }, "I improvised when my gear died at {emp}.", 0.55, { w: -8, h: -4 }, "I improvised when my gear died and it flopped."],
        ["Borrow gear from a coworker", { w: 4, r: 4 }, "I borrowed gear from a coworker at {emp}."],
        ["Buy new gear right now", { m: -400, w: 5 }, "I bought new gear on the spot for work at {emp}."],
      ],
    },
  ]);

  // ================================================================== HOSPITALITY (hotels, casinos, clubs, parks, theaters)
  J.add("hospitality", [
    {
      t: "Rude Guest", s: "bellhop", p: "cust",
      d: "{first} is rude to everyone at {emp} and demands to see a manager.",
      c: [
        ["Keep smiling", { w: 6, h: -2 }, "I stayed polite with a rude guest at {emp}."],
        ["Get a manager", { w: 2 }, "I called a manager for a rude guest at {emp}."],
        ["Snap back", { h: 3, w: -9 }, "I snapped at a rude guest at {emp}.", 0.4, { w: -16, fire: 1 }, "I snapped at a guest and it cost me my job."],
      ],
    },
    {
      t: "Lost Wallet", s: "money-bag", p: "cust",
      d: "You find a wallet full of cash at {emp}. There is an ID inside.",
      c: [
        ["Return it", { h: 5, w: 5 }, "I returned a lost wallet at {emp}."],
        ["Turn it in to lost and found", { w: 4, h: 2 }, "I turned in a lost wallet at {emp}."],
        ["Keep the cash", { m: 200, h: -3 }, "I kept money from a lost wallet.", 0.6, { m: -400, w: -15, h: -6 }, "I got caught keeping money from a lost wallet."],
      ],
    },
    {
      t: "Packed Weekend", s: "ticket",
      d: "A holiday weekend sends crowds to {emp}. You are scheduled for every shift.",
      c: [
        ["Work them all", { w: 9, he: -5, m: 180 }, "I worked every shift of a packed weekend at {emp}."],
        ["Swap one shift", { w: 2, h: 2, r: -2 }, "I swapped a shift during a packed weekend at {emp}."],
        ["Call in sick", { h: 3, w: -8 }, "I called in sick on a packed weekend at {emp}."],
      ],
    },
    {
      t: "VIP Guest", s: "pendant-yellow", p: "cust",
      d: "{first}, a very famous guest, arrives at {emp} and requests you personally.",
      c: [
        ["Give your best service", { w: 8, m: 250, h: 4 }, "I served a famous guest at {emp}."],
        ["Ask for a selfie", { h: 5, w: -2 }, "I asked a famous guest for a selfie.", 0.6, { w: -9 }, "I asked a famous guest for a selfie and got scolded."],
        ["Act cool and not impressed", { h: 2, w: 3 }, "I acted cool around a famous guest at {emp}."],
      ],
    },
    {
      t: "Equipment Breakdown", s: "wrench",
      d: "A major ride, machine or system breaks down at {emp} during peak hours.",
      c: [
        ["Handle the crowd calmly", { w: 8, s: 1 }, "I handled a breakdown at {emp} calmly."],
        ["Call maintenance right away", { w: 5 }, "I called maintenance for a breakdown at {emp}."],
        ["Pretend nothing happened", { h: 1, w: -6 }, "I ignored a breakdown at {emp}.", 0.4, { w: -14, h: -4 }, "I ignored a breakdown at {emp} and it got worse."],
      ],
    },
    {
      t: "Drunk Customer", s: "beer-mugs", p: "cust",
      d: "{first} has had way too much to drink at {emp} and is getting loud.",
      c: [
        ["Cut {him} off politely", { w: 6, h: -1 }, "I cut off a drunk customer at {emp}."],
        ["Call security", { w: 4 }, "I called security on a drunk customer."],
        ["Keep serving", { m: 40, w: -9 }, "I kept serving a drunk customer at {emp}.", 0.4, { w: -15, h: -5 }, "I kept serving a drunk customer and it blew up."],
      ],
    },
    {
      t: "Lost Child", s: "balloon", p: "cust",
      d: "{first} asks for help at {emp}: {his} child wandered off.",
      c: [
        ["Search right away", { w: 8, h: 4 }, "I helped find a lost child at {emp}."],
        ["Call security", { w: 5 }, "I called security about a lost child at {emp}."],
        ["Tell {him} to check the lost and found", { w: -5, h: -3 }, "I brushed off a parent looking for a child at {emp}."],
      ],
    },
    {
      t: "Employee Party", s: "mirror-ball",
      d: "{emp} throws an after-hours party for the staff.",
      c: [
        ["Dance all night", { h: 6, r: 6, he: -1 }, "I partied with my coworkers at {emp}."],
        ["Show up for an hour", { h: 2, r: 3 }, "I showed up for a bit at the staff party at {emp}."],
        ["Skip it", { w: -1, h: -1 }, "I skipped the staff party at {emp}."],
      ],
    },
  ]);

  // ================================================================== PERSONAL (salons, gyms, dance, modeling)
  J.add("personal", [
    {
      t: "Picky Client", s: "mirror", p: "cust",
      d: "{first} keeps changing what {he} wants and is never satisfied.",
      c: [
        ["Keep adjusting patiently", { w: 6, h: -2 }, "I patiently redid my work for a picky client at {emp}."],
        ["Offer a refund", { m: -60, w: 3 }, "I offered a picky client a refund at {emp}."],
        ["Tell {him} to go elsewhere", { h: 3, w: -8 }, "I told a picky client to go elsewhere.", 0.4, { w: -15, h: -3 }, "I told a client to go elsewhere and it reached my boss."],
      ],
    },
    {
      t: "Packed Schedule", s: "calendar",
      d: "Your schedule at {emp} is completely full for the next two weeks.",
      c: [
        ["Take every client", { w: 8, he: -3, m: 200 }, "I took every client for two weeks at {emp}."],
        ["Block off time to rest", { he: 2, h: 3, w: -1 }, "I protected some rest time at {emp}."],
        ["Raise your prices", { m: 150, w: 4 }, "I raised my prices when demand was high at {emp}.", 0.55, { w: -5 }, "I raised prices and lost some regulars."],
      ],
    },
    {
      t: "Social Media Post", s: "camera", p: "cust",
      d: "{first} posts a glowing review of you and tags {emp}.",
      c: [
        ["Share it", { w: 6, h: 4, m: 80 }, "A client posted a glowing review of me at {emp}."],
        ["Thank {him} personally", { r: 6, h: 3 }, "I thanked a client for a great review."],
        ["Ask for more reviews", { w: 5, m: 100 }, "I asked clients for more reviews at {emp}.", 0.65, { r: -4 }, "I asked for reviews and it came off pushy."],
      ],
    },
    {
      t: "Injury Scare", s: "tooth",
      d: "You tweak something during a long day on the job at {emp}.",
      c: [
        ["Rest right away", { he: 3, w: -3 }, "I rested after a small injury at {emp}."],
        ["Push through", { w: 5, he: -6 }, "I pushed through an injury at {emp}.", 0.5, { he: -12, w: -4 }, "I pushed through an injury and made it worse."],
        ["See a doctor", { he: 2, m: -120 }, "I saw a doctor after an injury at {emp}."],
      ],
    },
    {
      t: "Trend Wave", s: "chart-up",
      d: "A new trend explodes and everyone is asking for it at {emp}.",
      c: [
        ["Learn it fast", { s: 2, w: 7, h: 2 }, "I learned a new trend quickly at {emp}."],
        ["Stick with what you know", { w: 2 }, "I stuck with what I know instead of following a trend."],
        ["Take a paid workshop", { m: -250, s: 3, w: 6 }, "I took a paid workshop to learn a new trend."],
      ],
    },
    {
      t: "Client Confides", s: "cat-hearts", p: "cust",
      d: "{first} starts telling you about a really rough personal situation during an appointment at {emp}.",
      c: [
        ["Listen sympathetically", { h: 4, w: 4, r: 6 }, "I listened to a client's problems at {emp}."],
        ["Give advice", { s: 1, w: 3 }, "I gave a client advice at {emp}."],
        ["Keep it professional", { w: 2 }, "I kept things professional with a client at {emp}."],
      ],
    },
    {
      t: "Rival Business", s: "crossed-swords",
      d: "A competing place opens right across the street from {emp}.",
      c: [
        ["Run a special promotion", { w: 7, m: -80, h: 2 }, "I helped run a promotion at {emp} against a new rival."],
        ["Ignore them", { w: 1 }, "I ignored a new rival across from {emp}."],
        ["Visit them and check them out", { s: 2, w: 3 }, "I scouted a new rival across from {emp}."],
      ],
    },
  ]);

  // ================================================================== TRANSPORT (airlines, airports, transit, ride apps)
  J.add("transport", [
    {
      t: "Delayed Flight", s: "airplane", p: "cust",
      d: "A delay at {emp} has stranded hundreds of people, and {first} is blaming you personally.",
      c: [
        ["Apologize and rebook", { w: 7, h: -2 }, "I helped stranded passengers at {emp}."],
        ["Explain it's not your fault", { w: 2, h: 1 }, "I explained a delay to an angry passenger.", 0.5, { w: -6, h: -4 }, "I tried to explain a delay and made the passenger angrier."],
        ["Call a supervisor", { w: 3 }, "I called a supervisor for an angry passenger at {emp}."],
      ],
    },
    {
      t: "Weather Delay", s: "airplane-taking-off",
      d: "Bad weather shuts everything down at {emp}.",
      c: [
        ["Work extra to sort out the mess", { w: 9, he: -3, m: 150 }, "I worked extra hours sorting out a weather delay at {emp}."],
        ["Stick to your assigned tasks", { w: 3 }, "I stuck to my tasks during a weather delay."],
        ["Take a long break", { h: 3, w: -5 }, "I took a long break during a weather delay at {emp}."],
      ],
    },
    {
      t: "Lost Luggage", s: "luggage", p: "cust",
      d: "{first} claims {his} bag was lost and is furious.",
      c: [
        ["Track it down", { w: 7, s: 1 }, "I tracked down a lost bag at {emp}.", 0.7, { w: -3, h: -3 }, "I couldn't find a lost bag at {emp}."],
        ["File a claim", { w: 3 }, "I filed a claim for a lost bag at {emp}."],
        ["Offer a voucher", { w: 4, m: -30 }, "I offered a voucher for a lost bag at {emp}."],
      ],
    },
    {
      t: "Long Shift", s: "clock",
      d: "Your shift at {emp} stretches way longer than planned.",
      c: [
        ["Stay sharp and finish", { w: 8, he: -4, m: 100 }, "I worked a very long shift at {emp}."],
        ["Take micro-breaks", { w: 4, he: -1 }, "I took micro-breaks during a long shift."],
        ["Leave when your shift ends", { h: 3, w: -6 }, "I left when my shift ended even though they needed me."],
      ],
    },
    {
      t: "Rude Passenger", s: "taxi", p: "cust",
      d: "{first} is rude and demanding during the trip with {emp}.",
      c: [
        ["Stay polite", { w: 6, h: -1 }, "I stayed polite with a rude passenger at {emp}."],
        ["Stop and ask {him} to leave", { h: 2, w: -3 }, "I asked a rude passenger to leave."],
        ["Give {him} the worst route", { h: 4, w: -8 }, "I took a rude passenger the long way.", 0.5, { w: -14 }, "A rude passenger complained about me."],
      ],
    },
    {
      t: "Safety Alert", s: "siren",
      d: "A warning light comes on and you have a decision to make at {emp}.",
      c: [
        ["Stop and report it", { w: 8, h: -1 }, "I reported a safety alert at {emp}."],
        ["Fix it quickly yourself", { w: 5, s: 1 }, "I fixed a safety alert myself at {emp}.", 0.65, { w: -10, h: -4 }, "I tried to fix a safety alert myself and it was a mistake."],
        ["Ignore it", { w: -6, h: 1 }, "I ignored a safety alert at {emp}.", 0.3, { w: -18, he: -10, h: -8 }, "I ignored a safety alert and paid for it."],
      ],
    },
    {
      t: "Good Review", s: "medal-first", p: "cust",
      d: "{first} writes in about how helpful you were at {emp}.",
      c: [
        ["Show it to your boss", { w: 8, h: 4 }, "A passenger praised me to my boss at {emp}."],
        ["Keep it for yourself", { h: 5, w: 3 }, "I kept a compliment from a passenger."],
        ["Share it with the team", { r: 8, h: 4 }, "I shared praise with my team at {emp}."],
      ],
    },
  ]);

  // ================================================================== FREELANCE
  J.add("freelance", [
    {
      t: "Late Payment", s: "dollar-bill", p: "cust",
      d: "{first} is two months late paying you for finished work.",
      c: [
        ["Send a firm reminder", { m: 100, w: 3 }, "I sent a firm reminder to a late-paying client.", 0.6, { h: -4 }, "I sent a firm reminder and the client ghosted."],
        ["Threaten legal action", { m: 250, h: -2, w: -2 }, "I threatened legal action over a late payment.", 0.5, { h: -5, m: -80 }, "I threatened legal action and it went nowhere."],
        ["Write it off", { h: -4, m: -100 }, "I wrote off a late payment."],
      ],
    },
    {
      t: "Dream Client", s: "handshake", p: "cust",
      d: "{first} offers you a big contract with steady pay.",
      c: [
        ["Accept right away", { m: 500, w: 6, h: 4 }, "I signed a big contract with a new client."],
        ["Negotiate the terms", { m: 700, w: 4, s: 1 }, "I negotiated a better contract with a client.", 0.55, { m: 300 }, "I negotiated and had to take less than I hoped."],
        ["Decline to keep your freedom", { h: 2 }, "I turned down a big contract to keep my freedom."],
      ],
    },
    {
      t: "Scope Creep", s: "clipboard", p: "cust",
      d: "{first} keeps adding work to the project without paying more.",
      c: [
        ["Charge for the extras", { m: 150, w: 4 }, "I charged a client for extra work.", 0.6, { w: -4, h: -3 }, "I charged for extras and the client pushed back."],
        ["Do it for free just this once", { h: -3, w: 3 }, "I did extra work for free for a client."],
        ["Set clear limits", { s: 1, w: 5 }, "I set clear limits on a project."],
      ],
    },
    {
      t: "Slow Month", s: "chart-down",
      d: "No new clients come in. You are watching your income dry up.",
      c: [
        ["Hustle for new work", { w: 5, m: 100, he: -2 }, "I hustled for new work during a slow month.", 0.55, { h: -4 }, "I hustled for new work and got nowhere."],
        ["Take a part-time gig", { m: 150, h: -2 }, "I took a part-time gig during a slow month."],
        ["Take time to upskill", { s: 3, w: 4 }, "I used a slow month to learn something new."],
      ],
    },
    {
      t: "Working in Pajamas", s: "laptop",
      d: "You realize it is 3 p.m. and you have not left the house.",
      c: [
        ["Go outside and take a walk", { he: 3, h: 3 }, "I took a walk after a day indoors working."],
        ["Keep the streak going", { w: 4, h: -2 }, "I worked in pajamas all day."],
        ["Go to a cafe to work", { h: 3, m: -10, w: 3 }, "I took my work to a cafe."],
      ],
    },
    {
      t: "Referral", s: "envelope-down", p: "cw",
      d: "{first}, an old contact, refers you to a new client.",
      c: [
        ["Send a thank-you gift", { m: -30, r: 8, w: 4 }, "I thanked someone who referred me a client."],
        ["Land the job", { m: 300, w: 6 }, "I landed a job through a referral."],
        ["Pass it to a friend", { r: 8, h: 3 }, "I passed a referral to a friend."],
      ],
    },
    {
      t: "Tax Season", s: "chart-bar",
      d: "Tax season arrives and your records are a mess.",
      c: [
        ["Hire an accountant", { m: -300, h: 2, s: 1 }, "I hired an accountant for tax season."],
        ["Do it yourself", { s: 2, h: -3 }, "I did my own taxes as a freelancer.", 0.6, { m: -250, h: -4 }, "I made a mistake on my taxes."],
        ["Procrastinate", { h: 2 }, "I put off my taxes.", 0.3, { m: -400, h: -6 }, "I put off my taxes and got a penalty."],
      ],
    },
    {
      t: "Burnout Warning", s: "clock",
      d: "You have been working nonstop and feel completely drained.",
      c: [
        ["Take a week off", { he: 4, h: 5, m: -100 }, "I took a week off to recover from burnout."],
        ["Keep going", { w: 5, he: -5, h: -4 }, "I kept working through burnout."],
        ["Cut down your client list", { h: 3, m: -150, he: 2 }, "I cut down my client list to avoid burnout."],
      ],
    },
  ]);
})();
