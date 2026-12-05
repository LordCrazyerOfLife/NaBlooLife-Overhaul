/* Job events written for one profession, part 2 (job-events-careers-2.js): office and money, engineering and science, animals and health,
 * media and music, personal services, trades, culture, investigation, casino. Needs job-events-adult-1.js (FL_JOBEV.addCareer). */
(() => {
  "use strict";
  const J = window.FL_JOBEV;
  if (!J || !J.addCareer) return console.warn("[job-events-careers-2] job-events-adult-1.js is missing");

  // ================================================================== ACCOUNTANT
  J.addCareer(["Accountant"], [
    {
      t: "Tax Deadline Crunch", s: "dollar-bill",
      d: "It is the last week before the tax deadline and clients keep dumping boxes of receipts on your desk.",
      c: [
        ["Work through the weekend", { w: 9, he: -4, h: -3, m: 200 }, "I worked all weekend before the tax deadline at {emp}."],
        ["Triage the simplest returns first", { w: 6, s: 2 }, "I triaged returns during tax crunch at {emp}."],
        ["Ask for extensions for the messy ones", { w: 4, h: 2 }, "I filed extensions for messy returns at {emp}."],
      ],
    },
    {
      t: "Creative Bookkeeping Offer", s: "dollar-bill", p: "cust",
      d: "{first}, a client, hints that you could 'adjust' a few numbers and it would be worth your while.",
      c: [
        ["Refuse and document it", { w: 7, h: 2, s: 1 }, "I refused to cook the books for a client."],
        ["Take the money and adjust it", { m: 600 }, "I cooked the books for a client.", 0.4, { m: -900, w: -20, fire: 1 }, "I got caught cooking the books and lost my job."],
        ["Report it to your manager", { w: 6, r: 2 }, "I reported a shady client to my manager at {emp}."],
      ],
    },
    {
      t: "Audit Notice", s: "dollar-bill", p: "cust",
      d: "{first} gets an audit notice and brings every document {he} owns to {emp}.",
      c: [
        ["Sort it all methodically", { w: 8, s: 2, he: -2 }, "I helped a client through an audit."],
        ["Bill extra for the rush", { m: 250, w: 3 }, "I billed extra for audit work."],
        ["Refer {him} to a specialist", { w: 2 }, "I referred a client to an audit specialist."],
      ],
    },
    {
      t: "Spreadsheet Error", s: "dollar-bill",
      d: "You find a formula mistake that has thrown off a whole month of reports.",
      c: [
        ["Tell your boss right away", { w: 7, h: -2 }, "I admitted a spreadsheet error at {emp}."],
        ["Fix it quietly", { w: 2, h: -2 }, "I quietly fixed a spreadsheet error.", 0.55, { w: -10, h: -4 }, "I hid a spreadsheet error and it was found later."],
        ["Add a check so it never happens again", { s: 2, w: 6 }, "I added a check to prevent spreadsheet errors."],
      ],
    },
  ]);

  // ================================================================== PROGRAMMER / DBA
  J.addCareer(["Computer Programmer", "Database Administrator"], [
    {
      t: "Production Bug", s: "laptop", p: "cw",
      d: "It is Friday at 5 p.m. and {first} pings you: the live system is broken.",
      c: [
        ["Fix it tonight", { w: 9, s: 2, he: -3, h: -3 }, "I fixed a production bug on a Friday night at {emp}."],
        ["Roll back to the last version", { w: 6, s: 1 }, "I rolled back a broken release at {emp}."],
        ["Say it can wait until Monday", { h: 3, w: -8 }, "I left a production bug until Monday.", 0.4, { w: -15, h: -5 }, "I left a production bug and the clients were furious."],
      ],
    },
    {
      t: "Legacy Code", s: "laptop",
      d: "You are handed a 15-year-old codebase with no documentation and no tests.",
      c: [
        ["Read it all and write docs", { s: 3, w: 6, h: -2 }, "I documented a legacy codebase at {emp}."],
        ["Rewrite it from scratch", { w: 7, s: 2, he: -3 }, "I rewrote a legacy system at {emp}.", 0.45, { w: -8, h: -5 }, "I tried to rewrite a legacy system and it took forever."],
        ["Change as little as possible", { w: 3, h: 2 }, "I carefully patched a legacy codebase."],
      ],
    },
    {
      t: "Stack Overflow Moment", s: "laptop",
      d: "You have been stuck on a bug for three days and just found the answer in a ten-year-old forum post.",
      c: [
        ["Write a thank-you reply", { h: 5, s: 1 }, "I solved a bug thanks to an old forum post."],
        ["Add it to the team wiki", { s: 2, w: 5, r: 4 }, "I wrote the bug fix up in the team wiki."],
        ["Pretend you knew it", { h: 3, w: 2 }, "I took the credit for a bug fix I found online."],
      ],
    },
    {
      t: "Data Loss Scare", s: "imac",
      d: "A bad command wipes a table. Backups are supposed to exist.",
      c: [
        ["Restore from backup", { w: 8, s: 1, h: -2 }, "I restored a database after a data loss scare."],
        ["Admit it and ask for help", { w: 4, r: 4 }, "I asked for help after deleting data."],
        ["Try to recreate it yourself", { w: 2, he: -2 }, "I tried to recreate lost data by hand.", 0.4, { w: -12, h: -6 }, "I tried to recreate lost data and made it worse."],
      ],
    },
  ]);

  // ================================================================== BANKER / FINANCIAL ADVISOR
  J.addCareer(["Banker", "Jr. Banker", "Sr. Banker", "Financial Advisor", "Jr. Financial Advisor", "Sr. Financial Advisor"], [
    {
      t: "Market Crash Call", s: "bank", p: "cust",
      d: "The market drops hard overnight and {first} calls panicking, wanting to sell everything.",
      c: [
        ["Talk {him} out of selling", { w: 7, s: 1, h: -1 }, "I talked a client out of panic selling."],
        ["Do what {he} asks", { w: 2 }, "I sold for a panicking client.", 0.5, { w: -8, h: -3 }, "I sold for a panicking client and the market rebounded."],
        ["Explain the long term plan", { w: 6, s: 2 }, "I explained the long-term plan to a nervous client."],
      ],
    },
    {
      t: "Loan Decision", s: "bank", p: "cust",
      d: "{first} asks for a loan that is a little too risky for the numbers.",
      c: [
        ["Approve it", { w: 3, m: 100 }, "I approved a risky loan at {emp}.", 0.5, { w: -12, h: -4 }, "A risky loan I approved went bad."],
        ["Deny it politely", { w: 5, h: -1 }, "I denied a risky loan."],
        ["Offer a smaller one", { w: 6, s: 1 }, "I offered a smaller loan to a risky applicant."],
      ],
    },
    {
      t: "Hot Tip", s: "dollar-bill", p: "cw",
      d: "{first} whispers a stock tip that could be a gold mine or insider information.",
      c: [
        ["Ignore it", { w: 5, s: 1 }, "I ignored a suspicious stock tip."],
        ["Buy a little", { m: 200 }, "I bought into a hot stock tip.", 0.45, { m: -500, w: -10 }, "A hot stock tip I followed lost money."],
        ["Report it to compliance", { w: 8, r: -6 }, "I reported a suspicious stock tip to compliance."],
      ],
    },
    {
      t: "Branch Robbery Drill", s: "bank",
      d: "The bank at {emp} runs a surprise security drill with a fake robbery.",
      c: [
        ["Follow the protocol exactly", { w: 7, s: 1 }, "I followed protocol in a bank robbery drill."],
        ["Panic a little", { h: -2, w: -3 }, "I panicked in a bank robbery drill."],
        ["Act like a hero", { w: 3, h: 3 }, "I played hero in a bank drill.", 0.5, { w: -10 }, "I broke protocol in a bank drill."],
      ],
    },
  ]);

  // ================================================================== EXECUTIVES
  J.addCareer(["Chief Executive Officer (CEO)", "Executive", "Executive Vice President", "Assistant Vice President"], [
    {
      t: "Board Showdown", s: "man-suit", p: "cw",
      d: "{first} on the board challenges your strategy in front of everyone.",
      c: [
        ["Present your numbers", { w: 9, s: 2, h: 2 }, "I defended my strategy to the board at {emp}.", 0.65, { w: -8, h: -4 }, "I defended my strategy and the board was not convinced."],
        ["Compromise with {him}", { w: 5, r: 5 }, "I found a compromise with a board member."],
        ["Push back hard", { w: 6, h: 3, r: -6 }, "I pushed back hard against a board member."],
      ],
    },
    {
      t: "Golf Course Deal", s: "man-suit",
      d: "A big client invites you for a round of golf to 'talk business'.",
      c: [
        ["Go and charm them", { w: 7, m: 300, h: 3 }, "I closed a deal on the golf course."],
        ["Send your second", { w: 2 }, "I sent my second to a golf meeting."],
        ["Skip golf and do a call", { w: 4 }, "I did a call instead of a golf round."],
      ],
    },
    {
      t: "Leaked Memo", s: "telephone",
      d: "A private memo from {emp} leaks to the press.",
      c: [
        ["Own it publicly", { w: 7, h: -3, s: 1 }, "I owned a leaked memo publicly at {emp}."],
        ["Launch an internal hunt", { w: 4, r: -6 }, "I launched an internal hunt for a leaker."],
        ["Say nothing and wait", { w: -2, h: 1 }, "I stayed silent after a leaked memo."],
      ],
    },
    {
      t: "Layoff Decision", s: "chart-down",
      d: "{emp} needs to cut costs and you must decide who stays.",
      c: [
        ["Cut deep and fast", { w: 6, h: -5, m: 400 }, "I made hard layoff decisions at {emp}."],
        ["Take a pay cut instead", { h: 4, r: 8, m: -500 }, "I took a pay cut instead of layoffs."],
        ["Restructure carefully", { w: 7, s: 2 }, "I restructured instead of firing people."],
      ],
    },
  ]);

  // ================================================================== ENGINEERS
  J.addCareer(["Engineer I", "Engineer II", "Engineer III", "Engineering Manager", "Assistant Engineering Manager", "Director of Engineering", "Vice President of Engineering"], [
    {
      t: "Failed Prototype", s: "alembic",
      d: "The prototype you spent months on fails its first test.",
      c: [
        ["Dig into the data", { s: 3, w: 7, he: -2 }, "I analyzed why a prototype failed at {emp}."],
        ["Start over with a new design", { w: 5, s: 2, h: -2 }, "I started over after a failed prototype."],
        ["Ask a senior for help", { r: 4, w: 4, s: 1 }, "I asked a senior engineer for help after a failed prototype."],
      ],
    },
    {
      t: "Safety Concern", s: "alembic", p: "cw",
      d: "You notice that {first}'s design might be unsafe, but the deadline is tomorrow.",
      c: [
        ["Raise it immediately", { w: 8, r: -4, h: 2 }, "I raised a safety concern at {emp}."],
        ["Test it quietly first", { s: 2, w: 5 }, "I tested a design quietly before raising a concern."],
        ["Assume it is fine", { h: 1, w: -6 }, "I stayed quiet about a safety concern.", 0.5, { w: -18, h: -8 }, "A design flaw I ignored caused a failure."],
      ],
    },
    {
      t: "Patent Idea", s: "alembic",
      d: "You come up with something that could be patented. {emp} would own it by default.",
      c: [
        ["Pitch it to the company", { w: 6, m: 250, h: 3 }, "I pitched a patent idea to {emp}."],
        ["Negotiate your share first", { w: 4, m: 500 }, "I negotiated a share for a patent idea.", 0.5, { w: -6 }, "I pushed for a patent share and it got awkward."],
        ["Keep it to yourself", { s: 1, h: 1 }, "I kept a patent idea to myself."],
      ],
    },
    {
      t: "Site Visit", s: "alembic",
      d: "You visit a site in the pouring rain to inspect something your team built.",
      c: [
        ["Inspect everything carefully", { w: 7, s: 1, he: -2 }, "I inspected a site in the rain."],
        ["Look at the key parts only", { w: 4 }, "I did a quick site inspection."],
        ["Send a junior", { w: -3, r: 2 }, "I sent a junior to a site visit."],
      ],
    },
  ]);

  // ================================================================== SCIENTISTS
  J.addCareer(["Chemical Engineer", "Environmental Scientist", "Forensic Scientist", "Microbiologist", "Biotechnologist", "Sr. Biotechnologist", "Jr. Biotechnologist"], [
    {
      t: "Unexpected Result", s: "man-scientist",
      d: "Your experiment gives a result nobody predicted.",
      c: [
        ["Repeat it three times", { s: 3, w: 7, he: -1 }, "I repeated an unexpected experiment result at {emp}."],
        ["Write it up now", { w: 6, h: 3 }, "I wrote up an unexpected result at {emp}.", 0.55, { w: -7, h: -4 }, "I rushed to publish a result that did not hold up."],
        ["Tell your supervisor first", { w: 5, r: 4 }, "I told my supervisor about an unexpected result."],
      ],
    },
    {
      t: "Lab Spill", s: "man-scientist", p: "cw",
      d: "{first} knocks over a beaker and something starts to smoke.",
      c: [
        ["Follow the spill protocol", { w: 7, s: 1 }, "I handled a lab spill by the book."],
        ["Evacuate the lab", { w: 4, h: 1 }, "I evacuated the lab after a spill."],
        ["Wipe it with paper towels", { w: -2, he: -3 }, "I wiped up a spill the wrong way.", 0.5, { he: -12, w: -10 }, "I cleaned a chemical spill wrong and got hurt."],
      ],
    },
    {
      t: "Grant Deadline", s: "man-scientist",
      d: "A grant application is due tomorrow and the results section is half empty.",
      c: [
        ["Pull an all-nighter", { w: 8, he: -4, m: 200 }, "I wrote a grant application overnight."],
        ["Ask a colleague to co-write", { r: 5, w: 5 }, "I asked a colleague to help with a grant."],
        ["Skip this round", { h: 2, w: -4 }, "I skipped a grant deadline."],
      ],
    },
    {
      t: "Peer Review", s: "man-scientist",
      d: "A reviewer rips your paper apart in a rude report.",
      c: [
        ["Address every point", { s: 3, w: 6 }, "I answered a harsh peer review point by point."],
        ["Argue back politely", { w: 4, h: 2 }, "I replied to a harsh reviewer."],
        ["Submit to another journal", { w: 2, s: 1 }, "I sent my paper to another journal after a bad review."],
      ],
    },
  ]);

  // ================================================================== VETERINARIAN / GROOMER
  J.addCareer(["Veterinarian", "Jr. Veterinarian", "Sr. Veterinarian", "Pet Groomer", "Apprentice Pet Groomer"], [
    {
      t: "Scared Dog", s: "dog", p: "cust",
      d: "{first}'s dog is terrified and tries to bite when you get close.",
      c: [
        ["Go slowly with treats", { w: 7, s: 1 }, "I calmed a scared dog with treats at {emp}."],
        ["Use a muzzle", { w: 4, he: -1 }, "I used a muzzle on a scared dog."],
        ["Call a colleague", { w: 3, r: 3 }, "I asked a colleague to help with a scared dog."],
      ],
    },
    {
      t: "Midnight Emergency", s: "dog", p: "cust",
      d: "{first} rushes in at midnight with a hurt pet.",
      c: [
        ["Stay and treat it", { w: 9, he: -3, h: 4, m: 100 }, "I treated an emergency pet at midnight at {emp}.", 0.75, { h: -8, w: -2 }, "An emergency pet I treated did not make it."],
        ["Stabilize and refer", { w: 5, s: 1 }, "I stabilized an emergency pet and referred it."],
        ["Tell {him} to come in the morning", { w: -6, h: -2 }, "I turned away a midnight emergency."],
      ],
    },
    {
      t: "Pet Gift", s: "dog", p: "cust",
      d: "{first} brings you homemade treats as a thank you for helping a pet.",
      c: [
        ["Accept happily", { h: 5, w: 2 }, "A pet owner thanked me with a gift."],
        ["Share with the clinic", { h: 3, r: 6 }, "I shared a gift with the clinic."],
        ["Post a photo of the pet", { h: 3, w: 3 }, "I posted a happy pet photo from {emp}."],
      ],
    },
    {
      t: "Owner Won't Listen", s: "dog", p: "cust",
      d: "{first} ignores your advice about a pet's diet.",
      c: [
        ["Explain it again, calmly", { w: 5, s: 1 }, "I explained a pet's diet again to a stubborn owner."],
        ["Write instructions down", { w: 4, s: 1 }, "I wrote down care instructions for a pet owner."],
        ["Give up", { h: 1, w: -3 }, "I gave up on a stubborn pet owner."],
      ],
    },
  ]);

  // ================================================================== DENTIST / HYGIENIST / PHARMACIST
  J.addCareer(["Dentist", "Dental Hygienist"], [
    {
      t: "Dental Phobia", s: "tooth", p: "cust",
      d: "{first} grips the chair and begs you not to touch {his} teeth.",
      c: [
        ["Go slowly, explaining each step", { w: 7, h: 2 }, "I calmed a patient who feared the dentist."],
        ["Offer sedation", { w: 5, m: 60 }, "I offered sedation to a nervous patient."],
        ["Reschedule", { w: -2 }, "I rescheduled a patient who feared the dentist."],
      ],
    },
    {
      t: "Candy Habit", s: "tooth", p: "cust",
      d: "{first} still eats candy every day and has a mouth full of cavities.",
      c: [
        ["Give a firm lecture", { w: 4, h: -1 }, "I lectured a patient about candy."],
        ["Show an X-ray", { w: 5, s: 1 }, "I showed a patient their X-ray to scare them."],
        ["Fix it and say nothing", { w: 3, m: 80 }, "I fixed a patient's cavities without a lecture."],
      ],
    },
    {
      t: "Wisdom Tooth", s: "tooth", p: "cust",
      d: "{first} needs a tough wisdom tooth taken out.",
      c: [
        ["Take it out carefully", { w: 8, s: 1, he: -1 }, "I removed a tricky wisdom tooth.", 0.75, { w: -6, h: -3 }, "A wisdom tooth removal went wrong."],
        ["Send to a surgeon", { w: 3 }, "I referred a wisdom tooth to a surgeon."],
        ["Try a new technique", { s: 2, w: 6 }, "I tried a new technique on a wisdom tooth.", 0.5, { w: -8 }, "A new technique on a wisdom tooth did not work."],
      ],
    },
  ]);
  J.addCareer(["Pharmacist", "Jr. Pharmacist", "Sr. Pharmacist"], [
    {
      t: "Illegible Prescription", s: "pill", p: "cust",
      d: "{first} hands you a prescription that nobody can read.",
      c: [
        ["Call the doctor", { w: 7, s: 1 }, "I called a doctor about an illegible prescription."],
        ["Guess carefully", { w: -4 }, "I guessed an illegible prescription.", 0.3, { w: -18, h: -8 }, "I guessed a prescription wrong."],
        ["Ask the patient what they take", { w: 5, s: 1 }, "I asked a patient about their medicine."],
      ],
    },
    {
      t: "Drug Seeker", s: "pill", p: "cust",
      d: "{first} asks for a strong medicine and the story does not add up.",
      c: [
        ["Refuse and flag it", { w: 7, h: -1 }, "I refused a suspicious prescription."],
        ["Call the doctor to check", { w: 6, s: 1 }, "I checked a suspicious prescription with a doctor."],
        ["Fill it", { m: 40, w: -8 }, "I filled a suspicious prescription.", 0.4, { w: -18, h: -6 }, "A suspicious prescription I filled got me in trouble."],
      ],
    },
    {
      t: "Flu Rush", s: "pill",
      d: "The line of sick customers at {emp} goes out the door.",
      c: [
        ["Work fast and stay accurate", { w: 8, he: -3 }, "I worked a flu rush at the pharmacy."],
        ["Call in extra help", { w: 4, r: 4 }, "I called in help during a flu rush."],
        ["Close early", { w: -6, h: 3 }, "I closed the pharmacy early during a rush."],
      ],
    },
  ]);

  // ================================================================== MEDIA: REPORTER / EDITOR / ACTOR / MUSIC
  J.addCareer(["Reporter", "Editor", "Jr. Editor", "Sr. Editor", "Apprentice Photographer"], [
    {
      t: "Breaking Story", s: "newspaper",
      d: "You get a tip about a big story and another paper is chasing it too.",
      c: [
        ["Drop everything and chase it", { w: 9, he: -3, h: 3 }, "I chased a breaking story at {emp}.", 0.6, { w: -4, h: -3 }, "I chased a story and another paper beat me to it."],
        ["Verify first, publish later", { w: 6, s: 2 }, "I verified a story before publishing."],
        ["Publish fast", { w: 7, h: 2 }, "I published a story first.", 0.45, { w: -14, h: -6 }, "I published a story too fast and it had errors."],
      ],
    },
    {
      t: "Source Pressure", s: "newspaper", p: "cust",
      d: "{first}, your source, asks you to keep {his} name out of the story. Your editor wants it in.",
      c: [
        ["Protect the source", { w: 5, h: 3, r: -3 }, "I protected a source at {emp}."],
        ["Give the editor the name", { w: 3, h: -5 }, "I gave up a source's name."],
        ["Find another source", { s: 2, w: 6 }, "I found another source for a story."],
      ],
    },
    {
      t: "Correction Notice", s: "newspaper",
      d: "A reader points out a mistake in your piece.",
      c: [
        ["Print a correction", { w: 6, h: -2 }, "I printed a correction at {emp}."],
        ["Fix it online quietly", { w: 2 }, "I fixed an error quietly online."],
        ["Defend the piece", { h: 2, w: -4 }, "I defended a piece with a mistake."],
      ],
    },
  ]);
  J.addCareer(["Actor", "Voiceover Actor", "Cameraman", "Stuntman", "Dancer"], [
    {
      t: "Audition Day", s: "clapboard",
      d: "You finally get an audition for a role you really want.",
      c: [
        ["Over-prepare", { w: 7, s: 1, he: -2 }, "I over-prepared for an audition."],
        ["Improvise", { w: 5, h: 3 }, "I improvised in an audition.", 0.5, { w: -5, h: -4 }, "I improvised in an audition and blanked."],
        ["Bring a friend for support", { h: 3, r: 4 }, "I brought a friend to an audition."],
      ],
    },
    {
      t: "Diva Co-Star", s: "clapboard", p: "cw",
      d: "{first}, a co-star, throws a tantrum and delays shooting for hours.",
      c: [
        ["Keep your cool and wait", { w: 5, h: -1 }, "I waited out a co-star's tantrum on set."],
        ["Talk to {him}", { r: 6, w: 4 }, "I talked down a difficult co-star."],
        ["Complain to the director", { w: 2, r: -6 }, "I complained about a co-star to the director."],
      ],
    },
    {
      t: "Stunt Gone Wrong", s: "man-cartwheel",
      d: "A stunt does not go as planned and you take a hard fall.",
      c: [
        ["Get up and do another take", { w: 8, he: -6, h: 2 }, "I did another take after a hard fall on set."],
        ["See the medic", { he: -2, w: 3 }, "I saw the medic after a stunt."],
        ["Demand better safety", { w: 4, r: -3, s: 1 }, "I demanded better stunt safety on set."],
      ],
    },
    {
      t: "Fan on Set", s: "movie-camera", p: "cust",
      d: "{first}, a fan, sneaks onto the set and asks for a photo.",
      c: [
        ["Take the photo", { h: 5, w: 2 }, "I took a photo with a fan who snuck onto the set."],
        ["Call security", { w: 3 }, "I had security remove a fan from the set."],
        ["Sign something and walk away", { h: 3 }, "I signed something for a fan."],
      ],
    },
  ]);
  J.addCareer(["Singer", "Lead Singer", "Lounge Singer", "Background Vocalist", "Music Composer", "Apprentice Music Composer", "Triangle Player"], [
    {
      t: "Sold-Out Show", s: "man-singer",
      d: "Your show at {emp} sells out, and the crowd is bigger than ever.",
      c: [
        ["Give it everything", { h: 7, w: 7, he: -2, m: 150 }, "I played a sold-out show."],
        ["Stick to the setlist", { w: 5 }, "I stuck to the setlist at a sold-out show."],
        ["Add a surprise song", { h: 5, w: 6 }, "I added a surprise song to a sold-out show.", 0.6, { w: -3, h: -3 }, "My surprise song at a sold-out show fell flat."],
      ],
    },
    {
      t: "Voice Trouble", s: "man-singer",
      d: "Your voice cracks the day before a big show.",
      c: [
        ["Rest and drink tea", { he: 2, w: 4 }, "I rested my voice before a show."],
        ["Push through", { w: 5, he: -4 }, "I sang through voice trouble.", 0.5, { w: -10, he: -6 }, "I pushed my voice too hard and lost it."],
        ["Cancel the show", { h: -2, w: -6, m: -200 }, "I cancelled a show because of my voice."],
      ],
    },
    {
      t: "Writer's Block", s: "musical-note",
      d: "You have been trying to finish a song for weeks.",
      c: [
        ["Go out and find inspiration", { h: 4, s: 1 }, "I went out looking for inspiration for a song."],
        ["Collaborate with someone", { r: 5, w: 5 }, "I collaborated on a song."],
        ["Drop it and start something else", { w: 3 }, "I dropped a stuck song and started another."],
      ],
    },
    {
      t: "Label Pressure", s: "musical-note", p: "cw",
      d: "{first} from the label wants you to make something more 'commercial'.",
      c: [
        ["Compromise", { w: 4, m: 250 }, "I made a more commercial song for the label."],
        ["Stay true to your sound", { h: 4, w: 3, m: -100 }, "I refused to change my sound for the label."],
        ["Go independent", { s: 1, w: 5, m: -300 }, "I considered going independent."],
      ],
    },
  ]);

  // ================================================================== PERSONAL SERVICES
  J.addCareer(["Hairdresser", "Apprentice Hairdresser", "Makeup Artist", "Nail Technician", "Apprentice Nail Technician", "Massage Therapist"], [
    {
      t: "Bad Dye Job", s: "scissors", p: "cust",
      d: "{first}'s hair color does not look like the photo {he} brought in, and {he} is unhappy.",
      c: [
        ["Fix it for free", { m: -50, w: 6, h: 2 }, "I fixed a bad dye job for free at {emp}."],
        ["Explain how it works", { w: 3, s: 1 }, "I explained a dye job to an unhappy client."],
        ["Blame the lighting", { w: -5, h: 1 }, "I blamed the lighting for a bad dye job."],
      ],
    },
    {
      t: "Wedding Party", s: "lipstick", p: "cust",
      d: "{first} books you for a wedding party of twelve people.",
      c: [
        ["Take it and bring an assistant", { m: 350, w: 6, he: -2 }, "I did the hair or makeup for a wedding party."],
        ["Do it all yourself", { m: 450, w: 7, he: -4 }, "I did a whole wedding party alone."],
        ["Decline", { h: 2, w: -3 }, "I turned down a wedding party booking."],
      ],
    },
    {
      t: "Gossip Chair", s: "scissors", p: "cust",
      d: "{first} is telling you juicy gossip about people you know.",
      c: [
        ["Listen and nod", { h: 4, w: 3 }, "I listened to gossip at {emp}."],
        ["Change the subject", { w: 4 }, "I stayed out of the gossip at {emp}."],
        ["Spread it later", { h: 2, r: -6 }, "I spread some gossip I heard at {emp}."],
      ],
    },
  ]);
  J.addCareer(["Personal Trainer"], [
    {
      t: "January Rush", s: "man-lifting-weights", p: "cust",
      d: "It is January and {first} wants a huge transformation in two weeks.",
      c: [
        ["Set a realistic plan", { w: 7, s: 1 }, "I set a realistic plan for a January client."],
        ["Promise fast results", { m: 100, w: 2 }, "I promised fast results to a January client.", 0.4, { w: -8 }, "A client complained because I promised too much."],
        ["Refer {him} to a nutritionist", { w: 4, r: 3 }, "I referred a client to a nutritionist."],
      ],
    },
    {
      t: "Client Injury", s: "man-lifting-weights", p: "cust",
      d: "{first} tweaks something during a session.",
      c: [
        ["Stop and check", { w: 6, s: 1 }, "I stopped a session when a client got hurt."],
        ["Keep going lighter", { w: 2 }, "I kept a session going lighter.", 0.5, { w: -10, h: -4 }, "A client got hurt on a session."],
        ["Suggest a doctor", { w: 5 }, "I sent a hurt client to a doctor."],
      ],
    },
    {
      t: "Transformation Photo", s: "man-lifting-weights", p: "cust",
      d: "{first} shows you an amazing before-and-after photo.",
      c: [
        ["Share it on social media", { w: 6, m: 120, h: 3 }, "I shared a client's transformation photo."],
        ["Celebrate together", { h: 6, w: 4 }, "I celebrated a client's transformation."],
        ["Ask for a review", { w: 4, m: 60 }, "I asked a happy client for a review."],
      ],
    },
  ]);

  // ================================================================== TRADES
  J.addCareer(["Farmer", "Beekeeper"], [
    {
      t: "Drought Season", s: "tractor",
      d: "It has not rained in weeks and the crops are suffering.",
      c: [
        ["Pay for irrigation", { m: -300, w: 6 }, "I paid for irrigation during a drought."],
        ["Pray for rain", { h: 2 }, "I waited for rain during a drought.", 0.4, { w: -10, m: -300, h: -4 }, "The drought killed part of my crop."],
        ["Plant something tougher", { s: 2, w: 5 }, "I switched to a tougher crop in a drought."],
      ],
    },
    {
      t: "Market Day", s: "tractor",
      d: "It is market day and you have more produce than you can carry.",
      c: [
        ["Haggle for the best price", { m: 200, w: 4 }, "I haggled well at market day."],
        ["Sell it cheap and fast", { m: 100, h: 1 }, "I sold produce fast on market day."],
        ["Donate the leftovers", { h: 5, r: 4 }, "I donated leftover produce."],
      ],
    },
    {
      t: "Pest Trouble", s: "bee",
      d: "Something is eating through your crops or hives.",
      c: [
        ["Treat it carefully", { w: 6, s: 1, m: -80 }, "I treated a pest problem on the farm."],
        ["Use strong chemicals", { w: 3, he: -2 }, "I used strong chemicals on a pest problem.", 0.5, { w: -8, h: -4 }, "Strong chemicals hurt my own crops."],
        ["Ask a neighbor", { r: 5, s: 1 }, "I asked a neighbor how to handle pests."],
      ],
    },
  ]);
  J.addCareer(["Carpenter", "Mechanical Engineer"], [
    {
      t: "Measure Twice", s: "hammer",
      d: "You are about to make a big cut and something feels off.",
      c: [
        ["Measure again", { w: 6, s: 1 }, "I measured again before a big cut."],
        ["Cut it", { w: 3 }, "I made a big cut without checking.", 0.5, { m: -150, w: -8, h: -3 }, "I ruined an expensive piece of material."],
        ["Ask a coworker", { r: 4, w: 4 }, "I asked a coworker to check a measurement."],
      ],
    },
    {
      t: "Picky Customer", s: "hammer", p: "cust",
      d: "{first} keeps changing what {he} wants while you are already building it.",
      c: [
        ["Charge for the changes", { m: 150, w: 4 }, "I charged a customer for changes."],
        ["Do it for free", { m: -80, h: -2, w: 3 }, "I did free changes for a picky customer."],
        ["Walk away from the job", { h: 2, w: -6 }, "I walked away from a picky customer."],
      ],
    },
    {
      t: "Sawdust Day", s: "hammer",
      d: "You build something you are really proud of.",
      c: [
        ["Post it online", { h: 5, w: 4, m: 60 }, "I posted a piece I was proud of."],
        ["Give it to someone", { h: 6, r: 6 }, "I gave a piece I built to someone."],
        ["Keep it for your home", { h: 4 }, "I kept a piece I built for my home."],
      ],
    },
  ]);

  // ================================================================== MUSEUM / LIBRARY
  J.addCareer(["Archaeologist", "Jr. Archaeologist", "Sr. Archaeologist"], [
    {
      t: "Dig Discovery", s: "bone",
      d: "Your trowel hits something unusual in the dirt.",
      c: [
        ["Dig carefully", { s: 3, w: 8, h: 4 }, "I found something amazing at a dig."],
        ["Call the team", { r: 6, w: 5 }, "I called the team over after finding something at a dig."],
        ["Photograph everything first", { s: 2, w: 6 }, "I documented a find at a dig."],
      ],
    },
    {
      t: "Looters", s: "bone",
      d: "You find signs that someone has been digging at night at your site.",
      c: [
        ["Report it", { w: 6 }, "I reported looters at a dig site."],
        ["Stay up and watch", { w: 7, he: -3 }, "I watched a site for looters.", 0.5, { he: -10, hit: 1 }, "I surprised looters and got hurt."],
        ["Hire a guard", { m: -150, w: 4 }, "I hired a guard for a dig site."],
      ],
    },
    {
      t: "Funding Gap", s: "bone",
      d: "The grant for your excavation is running out.",
      c: [
        ["Write a new proposal", { s: 2, w: 6 }, "I wrote a grant proposal for a dig."],
        ["Fundraise from donors", { w: 5, r: 4 }, "I fundraised for a dig."],
        ["Scale the dig down", { w: 2, h: -2 }, "I scaled a dig down because of funding."],
      ],
    },
  ]);
  J.addCareer(["Curator", "Assistant Curator", "Museum Worker", "Art Gallery Worker", "Exhibit Associate", "Art Handler"], [
    {
      t: "Opening Night", s: "man-artist",
      d: "A new exhibit opens tonight at {emp} and everything is finally ready.",
      c: [
        ["Greet every guest", { h: 5, w: 6, r: 4 }, "I hosted an exhibit opening at {emp}."],
        ["Stay in the background", { w: 4 }, "I worked behind the scenes at an opening."],
        ["Give a speech", { w: 6, h: 3, s: 1 }, "I gave a speech at an exhibit opening.", 0.6, { h: -4, w: -2 }, "My opening speech went badly."],
      ],
    },
    {
      t: "Suspicious Donation", s: "man-artist", p: "cust",
      d: "{first} offers to donate a valuable piece, but the story of where it came from is vague.",
      c: [
        ["Do the research first", { s: 2, w: 7 }, "I researched a suspicious donation at {emp}."],
        ["Accept it", { w: 3, h: 2 }, "I accepted a suspicious donation.", 0.4, { w: -14, h: -4 }, "A donation I accepted turned out to be stolen."],
        ["Decline politely", { w: 4 }, "I declined a suspicious donation."],
      ],
    },
    {
      t: "Visitor Touch", s: "man-artist", p: "cust",
      d: "{first} touches a painting and sets off the alarm.",
      c: [
        ["Calm everyone down", { w: 5 }, "I calmed a crowd after an alarm at {emp}."],
        ["Escort {him} out", { w: 4 }, "I escorted a visitor out of {emp}."],
        ["Give a lecture on art", { h: 3, w: 3 }, "I gave a visitor a lesson about art."],
      ],
    },
  ]);
  J.addCareer(["Librarian", "Sr. Librarian", "Library Aide", "Library Clerk"], [
    {
      t: "Overdue Book", s: "books", p: "cust",
      d: "{first} returns a book that is fifteen years overdue.",
      c: [
        ["Forgive the fine", { h: 5, w: 3 }, "I forgave a fifteen-year-old library fine."],
        ["Charge the maximum", { m: 20, w: 1, h: -1 }, "I charged an enormous library fine."],
        ["Chat about the book", { h: 4, r: 4 }, "I chatted with someone about an overdue book."],
      ],
    },
    {
      t: "Storytime", s: "books",
      d: "You are asked to run storytime for the kids at {emp}.",
      c: [
        ["Do all the voices", { h: 6, w: 6 }, "I ran a storytime with all the voices."],
        ["Read it plainly", { w: 3 }, "I read a plain storytime at {emp}."],
        ["Ask a volunteer", { w: -1, r: 3 }, "I asked a volunteer to run storytime."],
      ],
    },
    {
      t: "Banned Book Request", s: "books", p: "cust",
      d: "{first} demands that a certain book be removed from the shelves.",
      c: [
        ["Defend the shelf", { w: 6, s: 1, h: 2 }, "I defended a book on the library shelf."],
        ["Offer an alternative", { w: 4 }, "I offered an alternative to a complaint."],
        ["Move it to the back", { w: -3, h: -2 }, "I hid a book after a complaint."],
      ],
    },
  ]);

  // ================================================================== INVESTIGATION
  J.addCareer(["Private Investigator", "Jr. Private Investigator", "Forensic Investigator", "Crime Scene Technician"], [
    {
      t: "Stakeout", s: "magnifier",
      d: "You sit in a cold car outside a house for eight hours.",
      c: [
        ["Stay focused", { w: 7, he: -2 }, "I did a long stakeout."],
        ["Rotate with a partner", { w: 5, r: 4 }, "I shared a stakeout with a partner."],
        ["Snack and scroll", { h: 3, w: -3 }, "I got distracted during a stakeout.", 0.5, { w: -10 }, "I missed my target during a stakeout."],
      ],
    },
    {
      t: "Unfaithful Spouse", s: "magnifier", p: "cust",
      d: "{first} hires you to find out if {his} partner is cheating. You find out the answer.",
      c: [
        ["Tell {him} the truth", { w: 6, h: -3 }, "I told a client the truth about their partner."],
        ["Soften the story", { w: 3, h: -1 }, "I softened the truth for a client."],
        ["Charge extra for the photos", { m: 200, w: 3 }, "I charged extra for photos in a case."],
      ],
    },
    {
      t: "Contaminated Scene", s: "magnifier", p: "cw",
      d: "{first} walks through your crime scene without gloves.",
      c: [
        ["Document it and report", { w: 7, s: 1 }, "I reported a contaminated crime scene."],
        ["Fix what you can", { w: 4 }, "I did what I could to fix a contaminated scene."],
        ["Yell at {him}", { h: 2, r: -8 }, "I yelled at a coworker who contaminated a scene."],
      ],
    },
    {
      t: "Trace Evidence", s: "magnifier",
      d: "A tiny fiber is the only lead in a case.",
      c: [
        ["Test it thoroughly", { s: 3, w: 8 }, "I tested a tiny fiber that cracked a case."],
        ["Send it to the lab", { w: 4 }, "I sent a fiber to the lab."],
        ["Look for something bigger", { w: 1 }, "I overlooked a tiny fiber."],
      ],
    },
  ]);

  // ================================================================== CASINO
  J.addCareer(["Casino Worker"], [
    {
      t: "Big Winner", s: "slot-machine", p: "cust",
      d: "{first} hits a huge jackpot and starts screaming.",
      c: [
        ["Congratulate {him}", { h: 4, w: 4, m: 80 }, "A customer hit a jackpot at {emp}."],
        ["Call the manager", { w: 5 }, "I called the manager for a jackpot."],
        ["Ask for a tip", { m: 120, w: -3 }, "I asked for a tip after a big jackpot.", 0.5, { w: -8 }, "I asked for a tip and got in trouble."],
      ],
    },
    {
      t: "Card Counter", s: "slot-machine", p: "cust",
      d: "You suspect {first} at the blackjack table of counting cards.",
      c: [
        ["Alert security quietly", { w: 7 }, "I spotted a card counter at {emp}."],
        ["Shuffle more often", { w: 5, s: 1 }, "I shuffled early to stop a card counter."],
        ["Let {him} play", { w: -4, h: 1 }, "I let a suspected card counter play."],
      ],
    },
    {
      t: "Desperate Gambler", s: "slot-machine", p: "cust",
      d: "{first} has lost everything and asks you for a loan.",
      c: [
        ["Say no kindly", { w: 4, h: -2 }, "I turned down a desperate gambler."],
        ["Suggest a help line", { w: 5, h: 2 }, "I pointed a gambler to a help line."],
        ["Lend {him} some money", { m: 40, h: 3 }, "A gambler I lent money to paid me back with interest.", 0.4, { m: -100, h: -3 }, "I lent money to a gambler and never saw it again."],
      ],
    },
  ]);
})();
