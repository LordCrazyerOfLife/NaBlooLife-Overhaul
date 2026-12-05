/* Job events for adults, part 2 (job-events-adult-2.js): Law & Safety, Education, Food, Retail. Needs job-events-adult-1.js (FL_JOBEV). */
(() => {
  "use strict";
  const J = window.FL_JOBEV;
  if (!J) return console.warn("[job-events-adult-2] job-events-adult-1.js is missing");

  // ================================================================== LAW & SAFETY (law firm, police, fire, investigations)
  J.add("law", [
    {
      t: "Sleepless Case", s: "gavel",
      d: "A case at {emp} is eating your nights. You keep going over the facts again and again.",
      c: [
        ["Keep working through the night", { w: 9, s: 2, he: -4, h: -3 }, "I worked through the night on a hard case at {emp}."],
        ["Take a night off to clear your head", { h: 4, he: 2, w: -2 }, "I took a night off from a hard case at {emp}."],
        ["Ask a colleague for a fresh pair of eyes", { w: 5, r: 6 }, "I asked a colleague to look at my hard case at {emp}."],
      ],
    },
    {
      t: "Witness Won't Talk", s: "mic", p: "cust",
      d: "{first} saw something important but is too scared to say anything.",
      c: [
        ["Earn {his} trust slowly", { w: 8, s: 1 }, "I earned a scared witness's trust at {emp}.", 0.55, { w: -2, h: -3 }, "I tried to earn a scared witness's trust and got nowhere."],
        ["Push {him} hard", { w: 4, h: -2 }, "I pressed a scared witness for answers.", 0.4, { w: -8, h: -4 }, "I pushed a witness too hard and {he} shut down completely."],
        ["Look for another lead", { s: 1, w: 3 }, "I looked for another lead when a witness would not talk."],
      ],
    },
    {
      t: "Tempting Shortcut", s: "suitcase",
      d: "There is a quick way to close a case at {emp}, but it bends the rules.",
      c: [
        ["Do it by the book", { w: 6, h: -2, s: 1 }, "I did a case by the book at {emp} even though it was slower."],
        ["Take the shortcut", { w: 8, m: 150 }, "I took a shortcut on a case at {emp}.", 0.55, { w: -15, h: -8, m: -500 }, "I took a shortcut on a case and it blew up on me."],
        ["Ask your supervisor", { w: 4, r: 2 }, "I asked my supervisor if a shortcut was acceptable."],
      ],
    },
    {
      t: "Night Shift Callout", s: "siren",
      d: "You get a call at three in the morning: all hands are needed at {emp}.",
      c: [
        ["Go in right away", { w: 10, he: -3, m: 120 }, "I responded to a 3 a.m. callout at {emp}."],
        ["Show up an hour late", { w: -4, he: 1 }, "I turned up late to a night callout at {emp}."],
        ["Turn the phone off", { h: 3, w: -10 }, "I ignored a night callout from {emp}.", 0.3, { w: -18, h: -6, fire: 1 }, "I ignored a night callout and it cost me my job."],
      ],
    },
    {
      t: "Victim's Family", s: "candle", p: "cust",
      d: "{first} approaches you at {emp}, desperate for any update about a loved one's case.",
      c: [
        ["Share what you are allowed to", { h: 2, w: 5, s: 1 }, "I spoke to a victim's family at {emp} about their case."],
        ["Say you cannot discuss it", { w: 3, h: -2 }, "I told a victim's family I could not discuss the case."],
        ["Hug {him} and promise to try", { h: 5, w: -2 }, "I promised a victim's family I would do everything I could."],
      ],
    },
    {
      t: "Dangerous Call", s: "police-car",
      d: "You are sent to a situation at {emp} that is more dangerous than the briefing said.",
      c: [
        ["Go in carefully", { w: 9, he: -2 }, "I handled a dangerous call carefully at {emp}.", 0.7, { he: -14, hit: 1, h: -5 }, "I handled a dangerous call and got hurt."],
        ["Wait for backup", { w: 4 }, "I waited for backup on a dangerous call."],
        ["Rush in to be a hero", { w: 12, h: 3 }, "I rushed into a dangerous situation at {emp}.", 0.35, { he: -20, hit: 1, w: -8 }, "I rushed into danger and got hurt badly."],
      ],
    },
    {
      t: "Paperwork Mountain", s: "clipboard",
      d: "Your reports at {emp} pile up. Everything is overdue.",
      c: [
        ["Spend the weekend catching up", { w: 8, h: -4 }, "I spent a weekend catching up on reports at {emp}."],
        ["Ask a rookie for help", { w: 4, r: 4 }, "I got a rookie to help with my reports at {emp}."],
        ["Skim and sign", { h: 2, w: -3 }, "I rushed through my reports at {emp}.", 0.55, { w: -10 }, "I rushed my reports and a mistake got found."],
      ],
    },
    {
      t: "Training Exercise", s: "medal-military",
      d: "{emp} runs a tough training exercise and everybody is being watched.",
      c: [
        ["Give it everything", { he: -3, w: 8, h: 3 }, "I pushed myself hard in a training exercise at {emp}."],
        ["Help a struggling teammate", { r: 8, w: 4 }, "I helped a struggling teammate in a training exercise."],
        ["Pace yourself", { w: 2, he: -1 }, "I paced myself in a training exercise at {emp}."],
      ],
    },
  ]);

  // ================================================================== EDUCATION (school, university, library)
  J.add("education", [
    {
      t: "Difficult Parent", s: "envelope", p: "cust",
      d: "{first} storms into {emp}, furious about a grade, and demands to speak with you.",
      c: [
        ["Listen and explain calmly", { w: 7, h: -1, s: 1 }, "I calmly handled an angry parent at {emp}."],
        ["Refer {him} to the principal", { w: 2 }, "I sent an angry parent to the principal."],
        ["Argue back", { h: 3, w: -9 }, "I argued with an angry parent at {emp}.", 0.4, { w: -15, h: -6 }, "I argued with a parent and it ended with a complaint."],
      ],
    },
    {
      t: "Grading Pile", s: "pencil",
      d: "A mountain of assignments is waiting to be graded at {emp}.",
      c: [
        ["Grade all of them tonight", { w: 8, he: -2, h: -3 }, "I graded a huge pile of work tonight."],
        ["Grade a sample and give the rest checkmarks", { w: 2, h: 2 }, "I took a shortcut grading a huge pile of papers.", 0.65, { w: -8 }, "I took a shortcut grading and students complained."],
        ["Make it into a peer review", { s: 2, w: 5 }, "I turned grading into a peer review activity."],
      ],
    },
    {
      t: "Field Trip", s: "bus",
      d: "{emp} schedules a field trip and asks you to help supervise.",
      c: [
        ["Volunteer to lead it", { w: 7, he: -2, h: 3 }, "I led a field trip at {emp}."],
        ["Help out quietly", { w: 4, h: 2 }, "I helped supervise a field trip at {emp}."],
        ["Find a reason to skip it", { w: -5, h: 1 }, "I skipped a field trip at {emp}."],
      ],
    },
    {
      t: "Star Student", s: "trophy", p: "cust",
      d: "{first}, one of your best students, asks you for help applying for a big opportunity.",
      c: [
        ["Write a glowing recommendation", { h: 6, w: 4, s: 1 }, "I wrote a recommendation for a star student."],
        ["Give honest, balanced advice", { w: 5, s: 1 }, "I gave a star student honest advice."],
        ["Say you are too busy", { h: -3, w: -3 }, "I told a star student I was too busy to help."],
      ],
    },
    {
      t: "Budget Cuts", s: "chart-down",
      d: "{emp} announces budget cuts. Supplies are going to be tight.",
      c: [
        ["Pay for supplies yourself", { m: -150, h: 3, w: 5 }, "I bought supplies out of my own pocket at {emp}."],
        ["Start a donation drive", { w: 6, s: 1, h: 3 }, "I started a donation drive for supplies at {emp}.", 0.6, { h: -2 }, "I started a donation drive and almost nobody gave."],
        ["Make do with less", { w: 2, h: -2 }, "I made do with fewer supplies at {emp}."],
      ],
    },
    {
      t: "Classroom Clown", s: "clapboard", p: "cust",
      d: "{first} keeps cracking jokes and the whole room loses focus.",
      c: [
        ["Use humor to bring {him} in", { w: 6, h: 3 }, "I used humor to win over a class clown."],
        ["Send {him} to the hall", { w: 2, h: -1 }, "I sent a class clown out of the room."],
        ["Ignore it", { w: -4, h: -2 }, "I ignored a class clown and lost control of the room."],
      ],
    },
    {
      t: "Quiet Library", s: "books", p: "cust",
      d: "{first} is loudly talking on the phone in a quiet area of {emp}.",
      c: [
        ["Politely ask {him} to leave the call outside", { w: 5, h: 1 }, "I asked a loud patron to take a call outside."],
        ["Shush {him} dramatically", { h: 3, w: 1 }, "I shushed a loud patron at {emp}.", 0.6, { r: -4, w: -4 }, "I shushed a patron and it turned into an argument."],
        ["Let it slide", { w: -2, h: -1 }, "I let a loud patron disturb everyone at {emp}."],
      ],
    },
    {
      t: "Exam Season", s: "calendar",
      d: "Exam season is here and everybody at {emp} is stressed.",
      c: [
        ["Offer extra help sessions", { w: 8, he: -2, h: 2 }, "I ran extra help sessions during exam season."],
        ["Keep to your normal schedule", { w: 2 }, "I kept my normal schedule during exam season."],
        ["Take a few days off", { h: 3, w: -6 }, "I took days off during exam season at {emp}."],
      ],
    },
  ]);

  // ================================================================== FOOD (restaurants, cafes, bakeries, distilleries)
  J.add("food", [
    {
      t: "Dinner Rush", s: "pizza",
      d: "It is Friday night at {emp} and every table fills at once.",
      c: [
        ["Hustle and keep up", { w: 9, he: -2, m: 70 }, "I hustled through a dinner rush at {emp}."],
        ["Ask for backup", { w: 3, r: 4 }, "I asked for backup during a dinner rush."],
        ["Slow down and take it one order at a time", { h: 2, w: -3 }, "I took the dinner rush at {emp} slowly."],
      ],
    },
    {
      t: "Wrong Order", s: "receipt", p: "cust",
      d: "{first} says the order was wrong and demands to see the manager.",
      c: [
        ["Apologize and remake it", { w: 6, h: -1 }, "I fixed a customer's wrong order at {emp}."],
        ["Show the receipt", { w: 1, h: -2 }, "I showed a customer the receipt at {emp}.", 0.5, { w: -8, h: -4 }, "I argued with a customer about a receipt and lost."],
        ["Give {him} a free dessert", { w: 5, m: -15 }, "I gave an upset customer a free dessert at {emp}."],
      ],
    },
    {
      t: "Health Inspector", s: "clipboard",
      d: "A health inspector walks into {emp} unannounced.",
      c: [
        ["Show everything proudly", { w: 7, s: 1 }, "I passed a health inspection at {emp}.", 0.65, { w: -10, h: -5 }, "I failed a surprise health inspection at {emp}."],
        ["Quietly fix the problem areas", { w: 5, he: -1 }, "I fixed problems fast during a health inspection."],
        ["Stall to buy time", { h: 1, w: -3 }, "I stalled during a health inspection at {emp}."],
      ],
    },
    {
      t: "Kitchen Burn", s: "fire", p: "cw",
      d: "{first} knocks a hot pan and it nearly lands on your arm.",
      c: [
        ["Run it under cold water", { he: -2 }, "I treated a kitchen burn right away at {emp}."],
        ["Keep working", { he: -7, w: 4 }, "I kept working through a kitchen burn at {emp}."],
        ["Yell at {him}", { h: 2, r: -8 }, "I yelled at {first} after a kitchen accident."],
      ],
    },
    {
      t: "Secret Recipe", s: "knife",
      d: "The chef at {emp} lets you in on a secret recipe, but only if you keep it quiet.",
      c: [
        ["Keep it to yourself", { s: 3, w: 6, r: 4 }, "I kept a secret recipe at {emp}."],
        ["Write it down for later", { s: 2, h: 2 }, "I wrote down a secret recipe from {emp}.", 0.7, { w: -12, r: -10 }, "I got caught writing down the secret recipe at {emp}."],
        ["Tell a friend", { h: 3, w: -5 }, "I shared a secret recipe from {emp} with a friend."],
      ],
    },
    {
      t: "Customer Tip", s: "money-bag", p: "cust",
      d: "{first} leaves an unusually large tip with a note thanking you.",
      c: [
        ["Pocket it", { m: 120, h: 4 }, "A customer left me a huge tip at {emp}."],
        ["Share it with the team", { r: 10, h: 4, m: 30 }, "I shared a big tip with my team at {emp}."],
        ["Frame the note", { h: 6, m: 120 }, "I kept a thank-you note from a customer at {emp}."],
      ],
    },
    {
      t: "Menu Change", s: "chart-up",
      d: "{emp} wants to change the menu and asks for suggestions.",
      c: [
        ["Pitch a new dish", { w: 7, s: 2, h: 3 }, "I pitched a new dish for the menu at {emp}.", 0.55, { w: -2, h: -2 }, "I pitched a new dish at {emp} and it got shot down."],
        ["Vote for what already works", { w: 2 }, "I voted to keep the menu the same."],
        ["Stay out of it", { h: 1 }, "I stayed out of menu discussions at {emp}."],
      ],
    },
    {
      t: "Closing Alone", s: "key",
      d: "You are the last one at {emp} and it is past midnight. There is still a lot to clean.",
      c: [
        ["Clean everything properly", { w: 7, he: -2, h: -1 }, "I cleaned up everything alone at {emp}."],
        ["Do half and leave the rest", { w: -3, h: 3 }, "I left half the closing work for tomorrow at {emp}."],
        ["Put on music and make it fun", { h: 4, w: 3 }, "I put on music and cleaned up alone at {emp}."],
      ],
    },
  ]);

  // ================================================================== RETAIL (stores, dealers, small businesses)
  J.add("retail", [
    {
      t: "Shoplifter", s: "shopping-bags", p: "cust",
      d: "You notice {first} slipping something into a bag at {emp}.",
      c: [
        ["Call security", { w: 6, h: -1 }, "I reported a shoplifter at {emp}."],
        ["Confront {him} yourself", { w: 8, h: 2 }, "I confronted a shoplifter at {emp}.", 0.55, { he: -10, hit: 1, w: -3 }, "I confronted a shoplifter and got shoved."],
        ["Pretend not to see", { h: 1, w: -4 }, "I looked the other way when someone stole from {emp}."],
      ],
    },
    {
      t: "Black Friday", s: "cart",
      d: "Black Friday arrives. The doors at {emp} open and the crowd rushes in.",
      c: [
        ["Work the floor all day", { w: 9, he: -4, m: 120 }, "I worked a crazy Black Friday at {emp}."],
        ["Stay at the register", { w: 5, h: -1 }, "I stayed on the register all Black Friday."],
        ["Hide in the stockroom", { h: 3, w: -7 }, "I hid from the Black Friday crowd at {emp}."],
      ],
    },
    {
      t: "Return Without a Receipt", s: "receipt", p: "cust",
      d: "{first} wants to return something that is clearly used, and has no receipt.",
      c: [
        ["Politely refuse", { w: 4, h: -2 }, "I refused a return without a receipt at {emp}."],
        ["Give store credit", { w: 5, h: 1 }, "I gave store credit for a return at {emp}."],
        ["Accept it to avoid a scene", { w: -4, m: -40 }, "I accepted a bad return at {emp} just to avoid a scene."],
      ],
    },
    {
      t: "Sales Contest", s: "trophy-silver",
      d: "{emp} runs a sales contest. The winner gets a bonus.",
      c: [
        ["Go all out", { w: 8, he: -2, m: 200 }, "I pushed hard in a sales contest at {emp}.", 0.4, { h: -4, w: 2 }, "I pushed hard in a sales contest and didn't win."],
        ["Help coworkers instead", { r: 8, h: 3 }, "I helped coworkers instead of winning a sales contest."],
        ["Sit this one out", { w: -2, h: 1 }, "I sat out a sales contest at {emp}."],
      ],
    },
    {
      t: "Inventory Night", s: "box",
      d: "{emp} schedules an overnight inventory count.",
      c: [
        ["Count carefully", { w: 7, s: 1, he: -2 }, "I counted inventory overnight at {emp}."],
        ["Estimate the rest", { w: 1, h: 2 }, "I estimated part of the inventory count.", 0.6, { w: -9 }, "My inventory estimate was way off."],
        ["Bring snacks for everyone", { h: 3, r: 6, m: -20 }, "I brought snacks for inventory night at {emp}."],
      ],
    },
    {
      t: "Regular Customer", s: "handshake", p: "cust",
      d: "{first} comes in every week and always asks for you at {emp}.",
      c: [
        ["Chat and recommend things", { w: 6, h: 3, m: 40 }, "A regular customer asked for me at {emp}."],
        ["Keep it short", { w: 2 }, "I kept it short with a regular customer."],
        ["Offer a loyalty discount", { w: 5, m: -20, r: 3 }, "I gave a regular customer a loyalty discount at {emp}."],
      ],
    },
    {
      t: "Supplier Mix-Up", s: "truck-white",
      d: "A big delivery arrives at {emp} and it is the wrong order.",
      c: [
        ["Call the supplier and fix it", { w: 6, s: 1 }, "I fixed a supplier mix-up at {emp}."],
        ["Sell what you got", { w: 3, m: 60 }, "I sold the wrong order from a supplier at {emp}.", 0.55, { w: -7, m: -150 }, "I couldn't sell the wrong order and lost money."],
        ["Leave it for the manager", { w: -2, h: 1 }, "I left a supplier mix-up for the manager at {emp}."],
      ],
    },
    {
      t: "Angry Phone Call", s: "megaphone", p: "cust",
      d: "{first} calls {emp} furious about something you had nothing to do with.",
      c: [
        ["Stay calm and listen", { w: 6, s: 1 }, "I stayed calm with an angry caller at {emp}."],
        ["Transfer {him}", { w: -1, h: 1 }, "I transferred an angry caller at {emp}."],
        ["Hang up", { h: 3, w: -8 }, "I hung up on an angry caller at {emp}.", 0.4, { w: -16, h: -4, fire: 1 }, "I hung up on a caller and it got me fired."],
      ],
    },
  ]);
})();
