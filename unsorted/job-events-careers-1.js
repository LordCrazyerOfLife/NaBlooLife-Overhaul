/* Job events written for one profession, part 1 (job-events-careers-1.js): nurse, doctor, midwife, lawyer, judge, police, detective,
 * firefighter, teacher, chef, bartender, pilot, flight attendant. They are added on top of the family events from job-events-adult-*.js.
 * FL_JOBEV.addCareer([career titles], [events]). Titles must exist in JOB_DATA (checked by dev/job_events_adult_test.js). */
(() => {
  "use strict";
  const J = window.FL_JOBEV;
  if (!J || !J.addCareer) return console.warn("[job-events-careers-1] job-events-adult-1.js is missing");

  // ================================================================== NURSE
  J.addCareer(["Nurse", "Associate Nurse", "Clinical Nurse", "Clinical Nurse Specialist", "Advanced Clinician"], [
    {
      t: "Double Shift", s: "hospital",
      d: "Two nurses called in sick and the charge nurse asks you to cover a double shift at {emp}.",
      c: [
        ["Cover it", { w: 9, he: -5, h: -3, m: 220 }, "I worked a double shift as a nurse at {emp}."],
        ["Cover half of it", { w: 4, he: -2, m: 90 }, "I covered half of a double shift at {emp}."],
        ["Say no", { h: 3, w: -6 }, "I refused a double shift at {emp}."],
      ],
    },
    {
      t: "Night Alarm", s: "hospital", p: "cw",
      d: "At 3 a.m. a monitor starts beeping in a room you are responsible for. {first} says it is probably nothing.",
      c: [
        ["Check the patient right now", { w: 9, s: 1, he: -1 }, "I checked a beeping monitor right away and caught a problem at {emp}.", 0.7, { w: 2 }, "I checked a beeping monitor and it was a false alarm."],
        ["Trust {first} and wait", { w: -4, h: 1 }, "I waited on a beeping monitor at {emp}.", 0.6, { w: -14, h: -7 }, "I waited on a beeping monitor and it turned out to be serious."],
        ["Call the doctor", { w: 5, r: 2 }, "I called the doctor about a monitor alarm at {emp}."],
      ],
    },
    {
      t: "Hard Goodbye", s: "hospital", p: "cust",
      d: "A patient you cared for over many weeks passes away, and {first}, the family member, asks to talk to you.",
      c: [
        ["Sit with the family", { h: -3, w: 6, s: 1 }, "I sat with a family after a patient passed at {emp}."],
        ["Keep it short and professional", { w: 3, h: -1 }, "I kept it professional after a patient passed away."],
        ["Ask a colleague to take over", { h: 1, w: -3 }, "I asked a colleague to talk to a grieving family at {emp}."],
      ],
    },
    {
      t: "Short Staffed", s: "hospital",
      d: "Your ward at {emp} is running with half the nurses it needs.",
      c: [
        ["Skip your break to keep up", { w: 8, he: -4, h: -3 }, "I skipped my break to keep up on a short-staffed ward at {emp}."],
        ["Prioritize and push back on the schedule", { w: 5, s: 1 }, "I pushed back on an unsafe nursing schedule at {emp}.", 0.6, { w: -6, h: -3 }, "I pushed back on the schedule and my manager was annoyed."],
        ["Write it up for the union", { w: -2, h: 2, r: 3 }, "I filed a staffing complaint at {emp}."],
      ],
    },
    {
      t: "Needle Stick", s: "hospital",
      d: "A needle slips and pricks your glove during a procedure at {emp}.",
      c: [
        ["Report it and get tested", { he: -1, w: 4, s: 1 }, "I reported a needle stick and got tested at {emp}."],
        ["Wash up and say nothing", { h: 1, w: -4 }, "I did not report a needle stick at {emp}.", 0.75, { he: -12, h: -8 }, "I did not report a needle stick and I got sick."],
        ["Ask a coworker what to do", { s: 1, w: 2 }, "I asked a coworker what to do after a needle stick."],
      ],
    },
  ]);

  // ================================================================== DOCTOR / SURGEON
  J.addCareer(["Family Physician", "Brain Surgeon", "Plastic Surgeon"], [
    {
      t: "Difficult Diagnosis", s: "hospital",
      d: "A patient at {emp} has symptoms that do not fit any textbook case.",
      c: [
        ["Order more tests", { s: 2, w: 7, m: -30 }, "I ordered more tests for a hard diagnosis at {emp}.", 0.7, { w: -3, h: -3 }, "I ordered more tests and found nothing."],
        ["Consult a specialist", { s: 1, w: 5, r: 2 }, "I consulted a specialist about a hard diagnosis."],
        ["Go with your gut", { w: 8, h: 2 }, "I trusted my gut on a difficult diagnosis at {emp}.", 0.5, { w: -14, h: -6 }, "I trusted my gut on a diagnosis and I was wrong."],
      ],
    },
    {
      t: "Malpractice Letter", s: "hospital", p: "cust",
      d: "A lawyer sends {emp} a letter on behalf of {first}, who says something went wrong with their treatment.",
      c: [
        ["Review the case carefully", { s: 2, w: 5, h: -3 }, "I reviewed a malpractice complaint carefully at {emp}."],
        ["Meet with {first} to explain", { w: 6, h: -2, m: -200 }, "I met with a patient who threatened to sue at {emp}."],
        ["Leave it to the lawyers", { w: -2, h: -1 }, "I left a malpractice letter to the lawyers."],
      ],
    },
    {
      t: "Fully Booked", s: "hospital",
      d: "Your schedule at {emp} is overbooked and patients keep walking in.",
      c: [
        ["See everyone, quickly", { w: 5, he: -3, m: 180, h: -2 }, "I rushed through an overbooked day as a doctor at {emp}."],
        ["Limit it and refer the rest", { w: 4, h: 2 }, "I limited my patients and referred some at {emp}."],
        ["Hire a physician assistant", { m: -250, w: 6, h: 2 }, "I brought in help for an overbooked clinic at {emp}."],
      ],
    },
    {
      t: "Grateful Patient", s: "hospital", p: "cust",
      d: "{first}, who you treated months ago, comes back just to thank you.",
      c: [
        ["Chat and listen to the story", { h: 6, w: 4 }, "A patient came back to thank me at {emp}."],
        ["Politely wave and get back to work", { h: 2, w: 2 }, "I thanked a patient quickly and went back to work."],
        ["Ask {him} to leave a review", { w: 5, m: 40 }, "I asked a grateful patient to leave a review for {emp}."],
      ],
    },
    {
      t: "Conference Invitation", s: "hospital",
      d: "You are invited to present your work at a big medical conference.",
      c: [
        ["Prepare and present", { s: 3, w: 8, he: -2, h: 3 }, "I presented my work at a medical conference."],
        ["Send a colleague instead", { w: 1, r: 4 }, "I sent a colleague to a conference in my place."],
        ["Decline, you are too busy", { h: -1, w: -3 }, "I declined a medical conference invitation."],
      ],
    },
  ]);

  // ================================================================== MIDWIFE
  J.addCareer(["Midwife", "Apprentice Midwife"], [
    {
      t: "Birth at Dawn", s: "woman-doctor", p: "cust",
      d: "{first} goes into labor at dawn and you are the one on call at {emp}.",
      c: [
        ["Guide the whole birth", { w: 9, h: 5, he: -2 }, "I helped a baby come into the world at {emp}.", 0.8, { h: -6, w: -3 }, "A birth I attended had complications."],
        ["Call the doctor right away", { w: 5, s: 1 }, "I called the doctor for a birth at {emp}."],
        ["Calm the mother with breathing", { w: 6, h: 3 }, "I coached a mother through labor."],
      ],
    },
    {
      t: "Home Visit", s: "woman-doctor", p: "cust",
      d: "{first} asks you to check on {him} at home late at night.",
      c: [
        ["Go right now", { w: 6, he: -2, h: 2 }, "I made a late-night home visit as a midwife."],
        ["Talk on the phone", { w: 3 }, "I talked a patient through a worry on the phone."],
        ["Visit in the morning", { w: -2, h: 1 }, "I put a home visit off until morning."],
      ],
    },
    {
      t: "Nervous First-Timer", s: "woman-doctor", p: "cust",
      d: "{first}, a first-time mother, is terrified about what is coming.",
      c: [
        ["Walk through what to expect", { w: 6, s: 1, h: 3 }, "I calmed a nervous first-time mother."],
        ["Share a birth story", { h: 4, r: 4 }, "I shared a story to calm a nervous mother."],
        ["Give her a book", { w: 2 }, "I gave a nervous mother a book to read."],
      ],
    },
    {
      t: "Rough Night", s: "woman-doctor",
      d: "Three births happen in one night and you are alone at {emp}.",
      c: [
        ["Handle them one by one", { w: 9, he: -5, h: -2 }, "I handled three births in a night at {emp}."],
        ["Call in a colleague", { w: 4, r: 4 }, "I called a colleague for three births at {emp}."],
        ["Prioritize the riskiest", { w: 6, s: 2 }, "I prioritized the riskiest birth in a busy night."],
      ],
    },
  ]);

  // ================================================================== LAWYER
  J.addCareer(["Lawyer", "Law Clerk", "Junior Associate", "Associate", "Junior Partner", "Lobbyist", "Legal Secretary", "Legal Records Manager"], [
    {
      t: "Plea Deal", s: "balance-scale", p: "cust",
      d: "The prosecutor offers a plea deal to {first}, your client. It is not great, but a trial is a gamble.",
      c: [
        ["Recommend the deal", { w: 5, h: -1 }, "I recommended a plea deal to my client at {emp}."],
        ["Go to trial", { w: 9, he: -2 }, "I took a case to trial at {emp}.", 0.5, { w: -10, h: -6 }, "I took a case to trial and lost."],
        ["Push for a better offer", { w: 6, s: 1 }, "I pushed for a better plea deal.", 0.55, { w: -2 }, "I pushed for a better plea deal and the offer was withdrawn."],
      ],
    },
    {
      t: "Billable Hours", s: "balance-scale",
      d: "{emp} is pushing everyone to bill more hours this quarter.",
      c: [
        ["Work extra hours", { w: 8, he: -4, h: -3, m: 250 }, "I worked extra billable hours at {emp}."],
        ["Round up your hours a little", { m: 120 }, "I rounded my billable hours up at {emp}.", 0.65, { m: -400, w: -12, h: -6 }, "I got caught padding billable hours."],
        ["Keep a normal pace", { h: 3, w: -2 }, "I kept a normal pace on billable hours."],
      ],
    },
    {
      t: "Star Witness", s: "balance-scale", p: "cust",
      d: "{first}, a witness in your case, changes the story the night before the trial.",
      c: [
        ["Prepare {him} again", { w: 6, s: 1 }, "I re-prepared a witness the night before a trial."],
        ["Adjust your strategy", { s: 2, w: 7 }, "I changed my strategy after a witness changed their story."],
        ["Challenge {him} on the stand", { w: 9, h: 2 }, "I challenged a witness on the stand.", 0.5, { w: -9, h: -4 }, "I challenged a witness on the stand and it backfired."],
      ],
    },
    {
      t: "Pro Bono Case", s: "balance-scale", p: "cust",
      d: "{first} cannot afford a lawyer and asks if you would take the case for free.",
      c: [
        ["Take it", { h: 6, w: 3, m: -100 }, "I took a pro bono case at {emp}."],
        ["Refer {him} to legal aid", { w: 2, h: 1 }, "I referred someone to legal aid."],
        ["Say you can't", { h: -2, w: 1 }, "I turned down a pro bono case."],
      ],
    },
    {
      t: "Judge's Pet Peeve", s: "balance-scale",
      d: "You are in front of a judge who is known to hate lateness. You are stuck in traffic.",
      c: [
        ["Call ahead and run", { w: 4, he: -1 }, "I raced to court to avoid the judge's wrath."],
        ["Ask a colleague to cover", { w: 3, r: 3 }, "I asked a colleague to cover a hearing."],
        ["Arrive late and apologize", { w: -6, h: -2 }, "I was late to court and had to apologize."],
      ],
    },
  ]);

  // ================================================================== JUDGE
  J.addCareer(["Judge", "Associate Chief Justice", "Chief Justice"], [
    {
      t: "Hard Sentence", s: "balance-scale",
      d: "You must decide a sentence in a case where the law and your conscience disagree.",
      c: [
        ["Follow the letter of the law", { w: 6, h: -3 }, "I followed the law on a hard sentence."],
        ["Use your discretion for mercy", { w: 4, h: 3 }, "I showed mercy on a hard sentence.", 0.7, { w: -8, h: -2 }, "A lenient sentence I gave caused a public outcry."],
        ["Postpone to think", { s: 1, w: -1 }, "I postponed a hard sentencing to think."],
      ],
    },
    {
      t: "Pressure From Above", s: "balance-scale", p: "cw",
      d: "{first}, someone powerful, hints that a certain outcome in your next case would be appreciated.",
      c: [
        ["Report the attempt", { w: 7, h: 2, r: -6 }, "I reported an attempt to influence my ruling."],
        ["Ignore it and rule fairly", { w: 6, s: 1 }, "I ignored pressure and ruled fairly."],
        ["Recuse yourself", { w: 3, h: 1 }, "I recused myself from a pressured case."],
      ],
    },
    {
      t: "Courtroom Outburst", s: "balance-scale", p: "cust",
      d: "{first} shouts at the jury in the middle of a hearing.",
      c: [
        ["Hold {him} in contempt", { w: 6, h: 2 }, "I held someone in contempt of court."],
        ["Call a recess", { w: 3, s: 1 }, "I called a recess after an outburst in court."],
        ["Give a warning", { w: 4 }, "I warned someone after an outburst in court."],
      ],
    },
    {
      t: "Backlog", s: "balance-scale",
      d: "Your docket at {emp} is overflowing with delayed cases.",
      c: [
        ["Work weekends", { w: 8, he: -3, h: -3 }, "I worked weekends to clear my docket."],
        ["Push for more clerks", { w: 5, r: 4 }, "I asked for more clerks to handle my docket."],
        ["Prioritize urgent cases", { s: 2, w: 5 }, "I prioritized urgent cases on a crowded docket."],
      ],
    },
  ]);

  // ================================================================== POLICE
  J.addCareer(["Cadet (Police)", "Patrolman", "Trooper", "Corporal", "Sergeant", "Lieutenant", "Chief of Police", "Mall Cop"], [
    {
      t: "Traffic Stop", s: "police-car", p: "cust",
      d: "You pull over {first} for speeding. {He} is nervous and talking fast.",
      c: [
        ["Write the ticket", { w: 4, m: 20 }, "I wrote a speeding ticket during a traffic stop."],
        ["Give a warning", { h: 3, w: 2 }, "I let someone off with a warning."],
        ["Check for more", { w: 6, s: 1 }, "I noticed something wrong during a traffic stop.", 0.5, { w: -2 }, "I checked a driver thoroughly and found nothing."],
      ],
    },
    {
      t: "Domestic Call", s: "police-car", p: "cust",
      d: "You are sent to a loud argument at a house. {first} opens the door.",
      c: [
        ["Calm things down", { w: 6, h: -2, s: 1 }, "I calmed down a domestic argument."],
        ["Separate everybody", { w: 5, s: 1 }, "I separated people during a domestic call."],
        ["Call for backup", { w: 3 }, "I called for backup on a domestic call."],
      ],
    },
    {
      t: "Foot Chase", s: "police-car",
      d: "A suspect bolts from a store and you take off after him on foot.",
      c: [
        ["Chase all the way", { w: 8, he: -3 }, "I chased a suspect on foot.", 0.55, { he: -10, hit: 1, w: -3 }, "I chased a suspect and got hurt."],
        ["Radio and cut him off", { w: 6, s: 1 }, "I radioed for help during a foot chase."],
        ["Let him go", { w: -4, h: 1 }, "I let a suspect get away."],
      ],
    },
    {
      t: "Donut Joke", s: "police-car", p: "cw",
      d: "{first} won't stop making donut jokes about you at roll call.",
      c: [
        ["Laugh and make one back", { h: 4, r: 7 }, "I laughed along with the donut jokes at {emp}."],
        ["Ignore it", { w: 1 }, "I ignored the donut jokes at {emp}."],
        ["Bring a box of donuts", { h: 3, r: 5, m: -15 }, "I brought donuts to roll call at {emp}."],
      ],
    },
    {
      t: "Found Cash", s: "police-car",
      d: "During a search you find a bag of cash and nobody else saw it.",
      c: [
        ["Log it as evidence", { w: 8, h: -1 }, "I logged a bag of cash as evidence."],
        ["Pocket some", { m: 300 }, "I took some cash I found on the job.", 0.35, { m: -800, w: -20, fire: 1 }, "I was caught taking evidence money and lost my job."],
        ["Report it to the sergeant", { w: 6, r: 4 }, "I reported found cash to my sergeant."],
      ],
    },
  ]);

  // ================================================================== DETECTIVE
  J.addCareer(["Detective", "Jr. Detective"], [
    {
      t: "Cold Case", s: "magnifier",
      d: "You open a cold case file at {emp} and notice a detail everyone missed.",
      c: [
        ["Follow the new lead", { s: 2, w: 8, he: -1 }, "I reopened a cold case at {emp}.", 0.55, { w: -2, h: -3 }, "I reopened a cold case and the lead went nowhere."],
        ["Show it to your partner", { w: 5, r: 5 }, "I shared a cold-case detail with my partner."],
        ["Put it back", { w: -2 }, "I put a cold case back on the shelf."],
      ],
    },
    {
      t: "Interrogation", s: "magnifier", p: "cust",
      d: "{first} sits in the interview room, arms crossed, saying nothing.",
      c: [
        ["Play good cop", { w: 6, s: 1 }, "I got a suspect to open up with kindness.", 0.55, { w: -2 }, "I played good cop and the suspect stayed quiet."],
        ["Play hard", { w: 7 }, "I pressed a suspect hard during an interrogation.", 0.45, { w: -10, h: -3 }, "I pressed a suspect too hard and a lawyer complained."],
        ["Let the silence work", { s: 2, w: 5 }, "I used silence during an interrogation."],
      ],
    },
    {
      t: "Anonymous Tip", s: "magnifier",
      d: "An anonymous caller gives you an address in the middle of the night.",
      c: [
        ["Go alone", { w: 7, h: 2 }, "I followed an anonymous tip by myself.", 0.5, { he: -12, hit: 1 }, "I followed an anonymous tip alone and walked into a trap."],
        ["Take your partner", { w: 6, r: 4 }, "I followed an anonymous tip with my partner."],
        ["Request a unit", { w: 4, s: 1 }, "I requested a unit for an anonymous tip."],
      ],
    },
    {
      t: "Late-Night Whiteboard", s: "magnifier",
      d: "You are staring at the case board and the pieces will not fit.",
      c: [
        ["Pull an all-nighter", { s: 2, w: 8, he: -4 }, "I stayed up all night on a case board."],
        ["Go home and sleep", { he: 2, h: 2 }, "I slept on a stubborn case."],
        ["Explain it to a rookie", { s: 3, w: 4, r: 4 }, "I explained a case to a rookie and spotted the missing piece."],
      ],
    },
  ]);

  // ================================================================== FIREFIGHTER
  J.addCareer(["Firefighter", "Probationary Firefighter", "Fire Equipment Operator", "Lieutenant (Fire Department)", "Captain (Fire Department)", "Battalion Chief", "Assistant Chief", "Fire Chief"], [
    {
      t: "Structure Fire", s: "fire-truck",
      d: "The alarm rings and your crew rolls out to a house fire at {emp}.",
      c: [
        ["Go in for a search", { w: 10, he: -4, h: 4 }, "I fought a house fire with my crew.", 0.75, { he: -14, hit: 1, h: -4 }, "I got hurt fighting a house fire."],
        ["Work the hose from outside", { w: 6, he: -1 }, "I worked the hose on a house fire."],
        ["Support the ladder team", { w: 5, r: 4 }, "I supported the ladder team on a fire call."],
      ],
    },
    {
      t: "Cat in a Tree", s: "fire-truck", p: "cust",
      d: "{first} calls {emp} because a cat has been up a tree for two days.",
      c: [
        ["Climb up", { h: 4, w: 3 }, "I rescued a cat from a tree.", 0.7, { he: -6, h: -2 }, "I fell trying to rescue a cat from a tree."],
        ["Use the ladder truck", { w: 3, h: 2 }, "I used the ladder truck to get a cat out of a tree."],
        ["Tell {him} it will come down", { w: -3, h: -1 }, "I told someone a cat would come down by itself."],
      ],
    },
    {
      t: "Station Chores", s: "fire-truck", p: "cw",
      d: "It is your turn to cook dinner at the station and {first} has high expectations.",
      c: [
        ["Cook something great", { h: 5, r: 8, m: -20 }, "I cooked dinner for the crew at the firehouse."],
        ["Order pizza", { r: 2, m: -30 }, "I ordered pizza for the firehouse."],
        ["Swap the chore", { r: -3, h: 1 }, "I swapped a firehouse chore."],
      ],
    },
    {
      t: "Close Call", s: "fire-truck",
      d: "A floor gives way inside a burning building and you barely get out.",
      c: [
        ["Debrief with the crew", { s: 2, w: 5, r: 5 }, "I debriefed with my crew after a close call."],
        ["Shake it off and keep working", { w: 6, h: -4 }, "I shook off a close call at the fire."],
        ["Take a few days off", { he: 3, h: 3, w: -3 }, "I took time off after a close call."],
      ],
    },
    {
      t: "Training Burn", s: "fire-truck",
      d: "The department runs a live-fire training exercise at {emp}.",
      c: [
        ["Volunteer to go first", { w: 7, h: 2, he: -2 }, "I volunteered for a live-fire training exercise."],
        ["Coach the rookies", { w: 6, r: 6, s: 1 }, "I coached rookies in live-fire training."],
        ["Stay on the safety line", { w: 4 }, "I stayed on the safety line during training."],
      ],
    },
  ]);

  // ================================================================== TEACHER
  J.addCareer(["Teacher", "Tech Teacher", "Head Tech Teacher", "Assistant Principal", "Principal", "Superintendent", "Assistant Superintendent", "School Administrator", "School President"], [
    {
      t: "Pop Quiz Rebellion", s: "apple",
      d: "You announce a pop quiz and the whole class groans.",
      c: [
        ["Hold the quiz", { w: 5, s: 1, h: -1 }, "I gave a pop quiz and the class groaned."],
        ["Make it a game", { h: 4, w: 6 }, "I turned a pop quiz into a game."],
        ["Cancel it", { h: 3, w: -3 }, "I cancelled a pop quiz when the class begged."],
      ],
    },
    {
      t: "Lesson That Clicked", s: "apple", p: "cust",
      d: "{first} suddenly understands something that has confused {him} for weeks.",
      c: [
        ["Celebrate the moment", { h: 7, w: 5 }, "A student finally understood a lesson I taught."],
        ["Give {him} a harder challenge", { w: 6, s: 1 }, "I gave a student a harder challenge after a breakthrough."],
        ["Tell the parents", { w: 5, h: 4 }, "I told a student's parents about a breakthrough."],
      ],
    },
    {
      t: "Lesson Plan Night", s: "apple",
      d: "It is 11 p.m. and you still have tomorrow's lessons to write.",
      c: [
        ["Write it properly", { w: 7, he: -2, h: -2 }, "I stayed up writing lesson plans."],
        ["Use last year's plan", { h: 2, w: -3 }, "I reused an old lesson plan."],
        ["Borrow from a colleague", { w: 4, r: 4 }, "I borrowed a lesson plan from a colleague."],
      ],
    },
    {
      t: "Faculty Meeting", s: "apple", p: "cw",
      d: "A two-hour faculty meeting drags on, and {first} keeps asking questions.",
      c: [
        ["Stay focused", { w: 3, s: 1 }, "I stayed focused in a long faculty meeting."],
        ["Grade papers under the table", { w: 4, h: 1 }, "I graded papers during a faculty meeting.", 0.7, { w: -6, h: -2 }, "I got caught grading papers during a meeting."],
        ["Sneak out early", { h: 3, w: -5, r: -3 }, "I left a faculty meeting early."],
      ],
    },
    {
      t: "Student Gift", s: "apple", p: "cust",
      d: "{first} hands you a homemade card at the end of the year.",
      c: [
        ["Keep it forever", { h: 7 }, "A student gave me a homemade card I will keep forever."],
        ["Hang it on the wall", { h: 5, w: 2 }, "I hung up a student's card in my classroom."],
        ["Say thank you quietly", { h: 4 }, "I thanked a student for a homemade card."],
      ],
    },
  ]);

  // ================================================================== CHEF
  J.addCareer(["Chef", "Apprentice Chef", "Chef de Cuisine", "Executive Chef", "Chef Tournant", "Chef Garde Manger", "Dishwasher", "Busser"], [
    {
      t: "Michelin Rumor", s: "fried-egg",
      d: "A rumor says an inspector from a famous guide is eating at {emp} tonight.",
      c: [
        ["Perfect every plate", { w: 9, he: -2, h: -2 }, "I cooked like never before when a food inspector came to {emp}.", 0.5, { w: -3, h: -4 }, "I stressed over a rumored inspector and burned a dish."],
        ["Cook like normal", { w: 4, h: 2 }, "I cooked like normal despite an inspector rumor."],
        ["Tell the whole kitchen", { r: 6, w: 3 }, "I told the kitchen about an inspector rumor."],
      ],
    },
    {
      t: "Line Cook Meltdown", s: "fried-egg", p: "cw",
      d: "{first} loses it in the middle of service and throws a pan.",
      c: [
        ["Take over {his} station", { w: 8, r: 6, he: -2 }, "I took over a cook's station during a meltdown at {emp}."],
        ["Calm {him} down", { r: 8, w: 4 }, "I calmed down a coworker in the middle of service."],
        ["Tell the chef", { w: 3, r: -5 }, "I told the chef about a kitchen meltdown."],
      ],
    },
    {
      t: "Signature Dish", s: "fried-egg",
      d: "The owner asks you to create a signature dish for the new menu.",
      c: [
        ["Go bold and experimental", { s: 2, w: 8, h: 4 }, "I created a bold signature dish at {emp}.", 0.55, { w: -4, h: -3 }, "My experimental signature dish flopped."],
        ["Play it safe", { w: 4 }, "I made a safe signature dish for {emp}."],
        ["Ask the team for ideas", { r: 6, w: 5 }, "I asked my team for ideas for a signature dish."],
      ],
    },
    {
      t: "Health Code Surprise", s: "fried-egg",
      d: "A health inspector walks into your kitchen during a rush.",
      c: [
        ["Keep cooking, stay clean", { w: 7, s: 1 }, "I passed a health inspection mid-rush."],
        ["Hide the mess", { w: -2, h: 1 }, "I hid some mess from a health inspector.", 0.4, { w: -14, m: -300 }, "I got caught hiding a mess from a health inspector."],
        ["Stop service and clean", { w: 4, m: -120 }, "I paused service for a health inspection."],
      ],
    },
    {
      t: "Wrong Allergy Note", s: "fried-egg", p: "cust",
      d: "{first} says the dish had an ingredient {he} told you about, and {he} is not feeling well.",
      c: [
        ["Call the paramedics", { w: 5, h: -2 }, "I called for help when a customer had an allergic reaction."],
        ["Check the order slip", { w: 3, s: 1 }, "I checked the order slip after an allergy complaint."],
        ["Blame the server", { w: -6, r: -6 }, "I blamed the server after an allergy mix-up."],
      ],
    },
  ]);

  // ================================================================== BARTENDER / SOMMELIER
  J.addCareer(["Bartender", "Certified Sommelier", "Advanced Sommelier"], [
    {
      t: "Regular's Story", s: "cocktail-bar", p: "cust",
      d: "{first}, a regular, spends the night telling you about the worst week of {his} life.",
      c: [
        ["Listen all night", { h: 4, w: 6, m: 40 }, "I listened to a regular's problems at {emp}."],
        ["Pour something free", { m: -15, r: 5, h: 3 }, "I poured a regular a free drink."],
        ["Keep serving others", { w: 3 }, "I kept working while a regular vented."],
      ],
    },
    {
      t: "Fake ID", s: "cocktail-bar", p: "cust",
      d: "{first} hands you an ID that looks very suspicious at {emp}.",
      c: [
        ["Refuse service", { w: 6 }, "I refused service to someone with a fake ID."],
        ["Look closer with a flashlight", { s: 1, w: 5 }, "I examined an ID closely."],
        ["Let it go", { m: 20, w: -8 }, "I served someone with a suspicious ID.", 0.4, { w: -16, m: -400 }, "I served someone with a fake ID and got fined."],
      ],
    },
    {
      t: "Bar Fight", s: "cocktail-bar",
      d: "Two guys start swinging at each other in the middle of {emp}.",
      c: [
        ["Break it up", { w: 7, he: -4, h: 2 }, "I broke up a bar fight.", 0.6, { he: -10, hit: 1 }, "I got punched breaking up a bar fight."],
        ["Call security", { w: 5 }, "I called security on a bar fight."],
        ["Hide behind the bar", { h: 1, w: -6 }, "I hid during a bar fight at {emp}."],
      ],
    },
    {
      t: "Signature Cocktail", s: "wine",
      d: "Your boss at {emp} asks you to invent a new house cocktail.",
      c: [
        ["Experiment all night", { s: 2, w: 7, h: 3 }, "I invented a cocktail for {emp}.", 0.6, { w: -2, h: -2 }, "My new cocktail was a flop."],
        ["Twist a classic", { w: 5, s: 1 }, "I put a twist on a classic cocktail."],
        ["Ask customers to vote", { r: 4, w: 4 }, "I let customers vote on a new cocktail."],
      ],
    },
  ]);

  // ================================================================== PILOT
  J.addCareer(["Pilot", "Co-Pilot", "Pilot Trainee", "Chief Pilot"], [
    {
      t: "Turbulence", s: "man-pilot",
      d: "A storm shakes the plane hard and the cabin goes quiet.",
      c: [
        ["Calm the passengers on the speaker", { w: 7, h: 2 }, "I calmed passengers during turbulence."],
        ["Change altitude", { w: 8, s: 2 }, "I changed altitude to avoid turbulence."],
        ["Land at the nearest airport", { w: 4, h: -2 }, "I landed early because of turbulence."],
      ],
    },
    {
      t: "Check Ride", s: "man-pilot", p: "cw",
      d: "{first}, an evaluator, sits behind you for a surprise flight test.",
      c: [
        ["Fly by the book", { w: 8, s: 1 }, "I passed a surprise flight check.", 0.75, { w: -8, h: -4 }, "I failed a surprise flight check."],
        ["Show your best landing", { w: 6, h: 2 }, "I aimed for a perfect landing during a check ride."],
        ["Ask to re-do it", { w: 1, h: -1 }, "I asked to redo a check ride."],
      ],
    },
    {
      t: "Layover Boredom", s: "man-pilot",
      d: "You are stuck in a city overnight between flights.",
      c: [
        ["Explore the city", { h: 5, m: -60 }, "I explored a city during a layover."],
        ["Rest in the hotel", { he: 3, w: 3 }, "I rested on a layover."],
        ["Join the crew for dinner", { r: 7, h: 3, m: -40 }, "I had dinner with the crew on a layover."],
      ],
    },
    {
      t: "Medical Check", s: "man-pilot",
      d: "Your yearly flight medical is coming up and you are not feeling your best.",
      c: [
        ["Take it seriously and rest", { he: 3, w: 4 }, "I rested before my pilot medical."],
        ["Hide a small problem", { w: 2 }, "I hid a small health issue before my medical.", 0.5, { w: -14, h: -6 }, "My pilot medical caught a problem I tried to hide."],
        ["Tell the doctor everything", { w: 5, s: 1, h: -1 }, "I told the flight doctor everything."],
      ],
    },
  ]);

  // ================================================================== FLIGHT ATTENDANT
  J.addCareer(["Flight Attendant", "Jr. Flight Attendant", "Sr. Flight Attendant"], [
    {
      t: "Rowdy Passenger", s: "seat", p: "cust",
      d: "{first} refuses to put {his} phone away and gets louder with every warning.",
      c: [
        ["Stay calm and repeat", { w: 6, h: -1 }, "I stayed calm with a rowdy passenger."],
        ["Get the purser", { w: 4 }, "I called the purser on a rowdy passenger."],
        ["Offer a free drink", { w: 3, m: -10 }, "I offered a rowdy passenger a drink to calm down."],
      ],
    },
    {
      t: "Medical in the Aisle", s: "seat", p: "cust",
      d: "{first} feels faint and collapses in the middle of the flight.",
      c: [
        ["Use the first aid kit", { w: 9, s: 1, h: 3 }, "I helped a passenger who fainted in flight.", 0.8, { w: -2, h: -4 }, "I tried to help a fainting passenger but it was scary."],
        ["Ask for a doctor on board", { w: 6, r: 3 }, "I asked for a doctor on board."],
        ["Alert the captain", { w: 4 }, "I alerted the captain about a sick passenger."],
      ],
    },
    {
      t: "Jet Lag", s: "seat",
      d: "Your schedule has you flying across time zones again and you are exhausted.",
      c: [
        ["Power through", { w: 5, he: -4 }, "I powered through jet lag as a flight attendant."],
        ["Swap a flight", { he: 2, w: -2, r: -2 }, "I swapped a flight because of jet lag."],
        ["Plan sleep carefully", { he: 2, w: 4, s: 1 }, "I planned my sleep around my flights."],
      ],
    },
    {
      t: "Celebrity on Board", s: "seat", p: "cust",
      d: "{first}, a famous person, sits in first class and asks for you by name.",
      c: [
        ["Give top service", { w: 8, h: 4, m: 100 }, "I served a famous passenger."],
        ["Act professional and unimpressed", { w: 5 }, "I stayed professional with a celebrity passenger."],
        ["Ask for a photo", { h: 5, w: -4 }, "I asked a celebrity passenger for a photo."],
      ],
    },
  ]);
})();
