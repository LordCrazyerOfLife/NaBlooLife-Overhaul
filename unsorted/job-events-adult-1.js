/* Job events for adults, part 1 (job-events-adult-1.js): the registry + "general" events for every career + Office and Health.
 * Fills window.JOB_EVENTS[<career title>] (what careerEvents() in scripts/core/05 reads). The career-specific files the game asks for
 * (jobevents/<slug>.js) do not exist in this repo, so most careers had no events of their own.
 * Event: { t, d, s: image in jobev/ (no .png), p?: "cw" coworker | "cust" stranger, c: [[label, fx, log, chance?, failFx?, failLog?]] }
 * fx keys: h happiness, he health, s smarts, l looks, m money, w job performance, r relationship with that person, hit, fire.
 * Text may use {emp} {first} {him} {his} {He} {he}. Parts 2 and 3 add more families through FL_JOBEV.add. */
(() => {
  "use strict";
  if (window.FL_JOBEV) return;

  // category (JOB_DATA .c) -> family. Careers whose category is not listed only get the "general" events.
  const FAMILY_OF = {};
  const put = (fam, cats) => cats.forEach((c) => (FAMILY_OF[c] = fam));
  put("office", ["Corporate", "Bank", "Investment Bank", "Insurance Agency", "Real Estate", "Call Center", "Government", "Municipal", "Postal Service", "Architecture Firm", "Architectural Firm", "Engineering Firm"]);
  put("health", ["Hospital", "Medical Office", "Dental Office", "Pharmacy", "Veterinary Clinic", "Laboratory", "Deodorant Lab"]);
  put("law", ["Law Firm", "Police Department", "Fire Department", "Investigations"]);
  put("education", ["School", "University", "School District", "Library", "University District"]);
  put("food", ["Restaurant", "Pizzeria", "Coffee Shop", "Donut Shop", "Sandwich Shop", "Ice Cream Shop", "Distillery"]);
  put("retail", ["Retailer", "Retail", "Grocery Store", "Mall", "Car Dealer", "Jewelry Store", "Jeweler", "Flower Shop", "Small Business", "Bait Shop", "Car Wash"]);
  put("trades", ["Construction", "Auto Shop", "Logging Company", "Farm", "Fishery", "Trucking Company", "Moving Company", "Cleaning Service", "Pool", "Swimming Pool"]);
  put("creative", ["Film Studio", "Television", "Record Label", "Design Studio", "Animation Studio", "Newspaper", "Publisher", "Fashion House", "Museum", "Orchestra", "Studio", "Entertainment"]);
  put("hospitality", ["Hotel", "Casino", "Nightclub", "Arcade", "Circus", "Amusement Park", "Water Park", "Bowling Alley", "Movie Theater", "Golf Club", "Horse Track"]);
  put("personal", ["Salon", "Gym", "Dance Studio", "Modeling Agency"]);
  put("transport", ["Airline", "Airport", "Transit Authority", "Ride Sharing App"]);
  put("freelance", ["Freelance"]);

  const SETS = { general: [] };
  const CAREER_SETS = []; // { titles: [career titles], events } events written for one profession (job-events-careers-*.js)
  const add = (family, events) => {
    (SETS[family] ||= []).push(...events);
    register();
  };
  const addCareer = (titles, events) => {
    CAREER_SETS.push({ titles, events });
    register();
  };

  let done = false;
  function register() {
    const D = window.JOB_DATA;
    if (!D) return setTimeout(register, 100);
    const JE = (window.JOB_EVENTS ||= {});
    for (const kind of ["fulltime", "parttime", "freelance"]) {
      for (const j of D[kind] || []) {
        const fam = FAMILY_OF[j.c];
        const want = [...SETS.general, ...(fam && SETS[fam] ? SETS[fam] : [])];
        const have = (JE[j.t] ||= []);
        const known = new Set(have.map((e) => e.t));
        for (const e of want) if (!known.has(e.t)) have.push(e);
      }
    }
    for (const cs of CAREER_SETS)
      for (const t of cs.titles) {
        const have = (JE[t] ||= []);
        const known = new Set(have.map((e) => e.t));
        for (const e of cs.events) if (!known.has(e.t)) have.push(e);
      }
    done = true;
  }

  window.FL_JOBEV = { add, addCareer, FAMILY_OF, SETS, CAREER_SETS, _register: register, done: () => done };

  // ================================================================== GENERAL (any career)
  add("general", [
    {
      t: "Performance Review", s: "clipboard",
      d: "Your manager at {emp} schedules your yearly performance review.",
      c: [
        ["Prepare a list of your wins", { s: 1, w: 8 }, "I went into my review at {emp} with a list of my wins."],
        ["Ask for a raise", { w: 3, m: 400 }, "I asked for a raise at my review at {emp} and got a bump.", 0.45, { w: -6, h: -4 }, "I asked for a raise at my review and my manager shut it down."],
        ["Wing it", { h: 2, w: -3 }, "I walked into my review at {emp} without preparing."],
      ],
    },
    {
      t: "Rumors of Layoffs", s: "chart-down",
      d: "The break room at {emp} is buzzing: people say layoffs are coming.",
      c: [
        ["Work harder to stand out", { w: 9, he: -3, h: -2 }, "I put in extra effort when rumors of layoffs spread at {emp}."],
        ["Quietly update your resume", { s: 1, h: 2 }, "I updated my resume when layoff rumors went around {emp}."],
        ["Ignore the gossip", { h: 2 }, "I ignored the layoff rumors at {emp}.", 0.8, { w: -8, h: -6 }, "I ignored the layoff rumors, and my boss noticed I looked checked out."],
      ],
    },
    {
      t: "Birthday Cake", s: "bread", p: "cw",
      d: "{first} brings a cake to celebrate someone's birthday at {emp}. Everyone is crowding around the break room.",
      c: [
        ["Join the party", { h: 4, r: 8 }, "I joined a birthday party for a coworker at {emp}."],
        ["Take a slice and go back to work", { w: 3, r: 2 }, "I grabbed some cake and went back to work at {emp}."],
        ["Skip it, you are on a diet", { h: -1, he: 1 }, "I skipped the office birthday cake at {emp}."],
      ],
    },
    {
      t: "Stolen Lunch", s: "box", p: "cw",
      d: "Your lunch has disappeared from the fridge at {emp}. Again.",
      c: [
        ["Leave an angry note", { h: 2, r: -4 }, "I left an angry note about my stolen lunch at {emp}."],
        ["Put a fake 'laxative' label on your next lunch", { h: 4 }, "I labeled my lunch as a trap and it stopped disappearing at {emp}.", 0.6, { r: -10, w: -3 }, "My lunch trap backfired and coworkers thought I was strange."],
        ["Let it go", { h: -1, m: -8 }, "I let someone eat my lunch at {emp}."],
      ],
    },
    {
      t: "Long Commute", s: "car-gray",
      d: "The commute to {emp} has been awful lately. You are tired and late.",
      c: [
        ["Leave an hour earlier", { he: -2, w: 4 }, "I started leaving earlier for my commute to {emp}."],
        ["Ask to work from home sometimes", { h: 3, w: 4 }, "I asked to work from home some days at {emp} and they agreed.", 0.4, { w: -3 }, "I asked to work from home at {emp} and they said no."],
        ["Listen to audiobooks and deal with it", { s: 2, h: 1 }, "I started listening to audiobooks on my commute."],
      ],
    },
    {
      t: "Broken Coffee Machine", s: "coffee",
      d: "The coffee machine at {emp} is broken and the whole place is cranky.",
      c: [
        ["Bring your own coffee for everyone", { h: 3, m: -25, w: 3 }, "I brought coffee for everyone at {emp} when the machine broke."],
        ["Try to fix it", { s: 1, w: 4 }, "I fixed the coffee machine at {emp}!", 0.5, { h: -3, m: -15 }, "I broke the coffee machine at {emp} even more."],
        ["Take a coffee run alone", { h: 2, m: -8 }, "I snuck out for a coffee run during work at {emp}."],
      ],
    },
    {
      t: "Late Night Request", s: "clock", p: "cw",
      d: "Your boss asks you to stay late at {emp} to finish something that could probably wait until tomorrow.",
      c: [
        ["Stay and finish", { w: 9, he: -3, h: -3, m: 60 }, "I stayed late at {emp} to finish a task."],
        ["Offer to do it first thing in the morning", { w: 2, h: 2 }, "I offered to finish the task first thing in the morning at {emp}."],
        ["Say you have plans and leave", { h: 4, w: -7 }, "I left on time even though my boss wanted me to stay."],
      ],
    },
    {
      t: "Shared Credit", s: "trophy", p: "cw",
      d: "{first} takes credit in a meeting for work you did.",
      c: [
        ["Correct {him} right there", { w: 5, r: -12, h: 3 }, "I corrected {first} when {he} took credit for my work."],
        ["Tell your boss privately", { w: 6, r: -5 }, "I told my boss privately that I did the work {first} took credit for."],
        ["Swallow it", { h: -5, r: 2 }, "I let {first} take credit for my work at {emp}."],
      ],
    },
    {
      t: "Team Building Day", s: "balloon",
      d: "{emp} drags everyone to a team-building day with trust falls and awkward games.",
      c: [
        ["Throw yourself into it", { h: 5, w: 4 }, "I went all in during a team-building day at {emp}."],
        ["Fake an emergency", { w: -4, h: 1 }, "I faked an emergency to skip a team-building day.", 0.55, { w: -9, h: -3 }, "I faked an emergency to skip team building and everyone saw through it."],
        ["Take notes on who is useful", { s: 2, w: 3 }, "I used team-building day at {emp} to figure out who I could rely on."],
      ],
    },
    {
      t: "Job Offer from a Competitor", s: "envelope",
      d: "A recruiter from a competitor reaches out with an offer that pays more than {emp}.",
      c: [
        ["Use it to negotiate with {emp}", { w: 4, m: 700 }, "I used a competitor's offer to negotiate more pay at {emp}.", 0.5, { w: -8, h: -5 }, "I used a competitor's offer as leverage and my boss was offended."],
        ["Politely decline", { h: 2, w: 4 }, "I turned down a competitor's job offer."],
        ["Take a call and see the details", { s: 1, h: 2 }, "I took a call from a recruiter to see what the competitor offered."],
      ],
    },
    {
      t: "Mandatory Training", s: "books",
      d: "{emp} makes everyone complete a long, boring online training course.",
      c: [
        ["Actually pay attention", { s: 3, w: 3, h: -2 }, "I paid attention in a mandatory training at {emp} and learned something."],
        ["Click through as fast as possible", { h: 2, w: -1 }, "I clicked through a boring mandatory training at {emp}."],
        ["Do it on your phone while watching a show", { h: 3 }, "I watched a show during a mandatory training at {emp}.", 0.7, { w: -6 }, "I got caught watching a show during mandatory training."],
      ],
    },
    {
      t: "Secret Santa", s: "envelope-down", p: "cw",
      d: "{emp} runs a gift exchange and you drew {first}'s name.",
      c: [
        ["Buy something thoughtful", { m: -35, r: 10, h: 2 }, "I bought {first} a thoughtful gift in the office gift exchange."],
        ["Buy a joke gift", { m: -15, h: 3, r: 4 }, "I bought {first} a joke gift in the office exchange.", 0.7, { r: -8 }, "My joke gift for {first} was taken the wrong way."],
        ["Get the cheapest thing you can find", { m: -5, r: -4 }, "I bought {first} the cheapest gift in the office exchange."],
      ],
    },
  ]);

  // ================================================================== OFFICE
  add("office", [
    {
      t: "Reply-All Disaster", s: "envelope-down", p: "cw",
      d: "Someone at {emp} hits reply-all on a company-wide email with something embarrassing. The whole office is watching.",
      c: [
        ["Reply with a joke", { h: 4, r: 4 }, "I made a joke after a reply-all disaster at {emp}.", 0.55, { w: -6 }, "My joke about the reply-all disaster annoyed the higher-ups."],
        ["Stay out of it", { w: 2 }, "I stayed out of a reply-all disaster at {emp}."],
        ["Message {first} privately to check on {him}", { r: 10, h: 2 }, "I checked on {first} after the reply-all email."],
      ],
    },
    {
      t: "Budget Meeting", s: "chart-bar",
      d: "Your department's budget is being cut and your boss asks for ideas to save money.",
      c: [
        ["Present a detailed plan", { s: 3, w: 9 }, "I presented a plan to cut costs at {emp}."],
        ["Suggest cutting something unpopular", { w: 4, h: -3 }, "I suggested cutting a program at {emp} and made some people angry."],
        ["Stay quiet", { w: -2, h: 1 }, "I stayed quiet in a budget meeting at {emp}."],
      ],
    },
    {
      t: "Open Office Noise", s: "keyboard", p: "cw",
      d: "A coworker keeps talking loudly on speakerphone next to your desk.",
      c: [
        ["Ask {him} politely to take calls elsewhere", { w: 3, r: 2 }, "I asked a coworker to take calls elsewhere at {emp}.", 0.65, { r: -8 }, "I asked a coworker to keep it down and they got defensive."],
        ["Put on headphones", { h: 1, w: 2 }, "I put on headphones to drown out my loud coworker at {emp}."],
        ["Complain to HR", { w: -3, r: -12 }, "I complained to HR about a coworker's loud calls."],
      ],
    },
    {
      t: "Client Emergency", s: "siren",
      d: "A big client at {emp} is furious about a mistake and wants someone to fix it right now.",
      c: [
        ["Take the call yourself", { w: 10, h: -3 }, "I took an angry client's call myself at {emp} and calmed them down.", 0.6, { w: -10, h: -5 }, "I took an angry client's call and made it worse."],
        ["Pass it to your boss", { w: -3, h: 1 }, "I passed an angry client to my boss at {emp}."],
        ["Offer a discount to fix it fast", { w: 5, m: -100 }, "I offered an upset client a discount at {emp}."],
      ],
    },
    {
      t: "Promotion Rumor", s: "medal-first",
      d: "You hear that a senior role is opening at {emp}, and you could be a candidate.",
      c: [
        ["Tell your boss you want it", { w: 6, h: 2 }, "I told my boss at {emp} I wanted the senior role.", 0.5, { w: -4, h: -3 }, "I said I wanted the senior role and it got awkward."],
        ["Work quietly and wait", { w: 4 }, "I kept my head down hoping for a promotion at {emp}."],
        ["Take a course to boost your chances", { s: 3, m: -120, w: 3 }, "I paid for a course to help me get a promotion at {emp}."],
      ],
    },
    {
      t: "Printer Jam", s: "pen",
      d: "The printer jams five minutes before an important deadline.",
      c: [
        ["Rip it open and fix it", { s: 1, w: 5 }, "I fixed the printer at {emp} just in time.", 0.55, { w: -3, h: -3 }, "I made the printer at {emp} even more broken."],
        ["Run to another floor", { he: -1, w: 3 }, "I ran to another floor to print something important at {emp}."],
        ["Email the file and hope for the best", { w: -2, h: -2 }, "I emailed a file instead of printing it and hoped for the best."],
      ],
    },
    {
      t: "Office Romance", s: "rose", p: "cw",
      d: "{first} flirts with you at {emp} and keeps asking you to lunch.",
      c: [
        ["Go to lunch", { h: 4, r: 8 }, "I went to lunch with {first} from {emp}."],
        ["Keep it professional", { w: 3, r: -2 }, "I kept things professional with {first} at {emp}."],
        ["Tell {him} you are not interested", { h: -1, r: -5 }, "I told {first} I was not interested."],
      ],
    },
    {
      t: "Expense Report", s: "receipt",
      d: "You are filling out an expense report and realize you could easily pad it a little.",
      c: [
        ["Report it honestly", { w: 3, s: 1 }, "I turned in an honest expense report at {emp}."],
        ["Add a few small extras", { m: 80 }, "I padded an expense report a little at {emp}.", 0.7, { m: -300, w: -10, h: -5 }, "I got caught padding my expense report at {emp}."],
        ["Skip filing it", { m: -60, h: -2 }, "I never filed an expense report and lost money."],
      ],
    },
    {
      t: "Remote Meeting Mishap", s: "laptop", p: "cw",
      d: "During a video meeting at {emp}, you realize your camera and mic are on while {first} is talking.",
      c: [
        ["Act like nothing happened", { h: 2 }, "I pretended nothing happened after a video meeting mishap at {emp}."],
        ["Laugh it off", { h: 3, r: 4 }, "I laughed off an embarrassing video meeting moment."],
        ["Apologize to everybody", { w: 2, r: 3, h: -1 }, "I apologized after a video meeting mishap at {emp}."],
      ],
    },
    {
      t: "Mentor Offer", s: "handshake", p: "cw",
      d: "A senior colleague, {first}, offers to mentor you at {emp}.",
      c: [
        ["Accept happily", { s: 3, w: 8, r: 8 }, "I accepted a mentorship from {first} at {emp}."],
        ["Ask for specific advice only", { s: 2, w: 4 }, "I asked {first} for specific career advice at {emp}."],
        ["Politely say you are fine", { h: 1 }, "I turned down a mentorship offer from {first}."],
      ],
    },
  ]);

  // ================================================================== HEALTH
  add("health", [
    {
      t: "Rough Shift", s: "stethoscope",
      d: "It is a brutal shift at {emp}: short staff, long hours and everyone is stressed.",
      c: [
        ["Push through", { w: 9, he: -4, h: -3 }, "I pushed through a brutal shift at {emp}."],
        ["Ask a colleague for help", { w: 4, r: 4 }, "I asked a colleague for help during a rough shift at {emp}.", 0.7, { w: -2 }, "I asked for help on a rough shift and nobody was free."],
        ["Take a quick break and breathe", { he: 2, h: 3, w: -2 }, "I took a quick break during a rough shift at {emp}."],
      ],
    },
    {
      t: "Difficult Patient", s: "hospital", p: "cust",
      d: "{first} refuses to follow instructions and is yelling at the staff at {emp}.",
      c: [
        ["Stay calm and explain", { w: 7, s: 1 }, "I calmly handled a difficult patient at {emp}.", 0.65, { w: -3, h: -5 }, "I tried to calm a difficult patient and made no progress."],
        ["Call security", { w: 2, h: -1 }, "I called security on an aggressive patient at {emp}."],
        ["Raise your voice back", { h: 2, w: -8 }, "I snapped at a difficult patient at {emp}.", 0.5, { he: -8, h: -4, hit: 1 }, "I snapped at a patient and got pushed."],
      ],
    },
    {
      t: "Medical Error", s: "pill",
      d: "You notice a mistake in a chart that could hurt someone if it goes unnoticed.",
      c: [
        ["Report it immediately", { w: 8, s: 1, h: -2 }, "I caught a medical chart error at {emp} and reported it."],
        ["Fix it quietly", { w: 2, h: -3 }, "I fixed a chart mistake quietly at {emp}.", 0.6, { w: -10, h: -5 }, "I fixed a mistake quietly and it was treated as covering up."],
        ["Assume someone else will handle it", { w: -10, h: -8 }, "I ignored a medical chart error at {emp}."],
      ],
    },
    {
      t: "Flu Season", s: "syringe",
      d: "Flu season hits and {emp} is packed with sick people.",
      c: [
        ["Volunteer for extra hours", { w: 8, he: -5, m: 200 }, "I worked extra hours during flu season at {emp}."],
        ["Get the flu shot and keep to your shifts", { he: 2, w: 3 }, "I got a flu shot during flu season."],
        ["Call in sick", { w: -6, he: 1 }, "I called in sick during flu season.", 0.55, { w: -10, h: -3 }, "I called in sick at the worst time and my team was angry."],
      ],
    },
    {
      t: "Grateful Family", s: "bouquet", p: "cust",
      d: "{first} thanks you at {emp} for caring for a loved one and brings you a gift.",
      c: [
        ["Accept it graciously", { h: 7, w: 3 }, "A family thanked me for my care at {emp}."],
        ["Politely refuse because of the rules", { w: 4, h: 3 }, "I turned down a grateful family's gift because of the rules."],
        ["Share it with the team", { h: 4, r: 8, w: 2 }, "I shared a grateful family's gift with my coworkers at {emp}."],
      ],
    },
    {
      t: "Lab Results Mix-Up", s: "test-tube", p: "cw",
      d: "{first} thinks two samples got swapped at {emp}.",
      c: [
        ["Re-run both samples", { s: 2, w: 7, h: -2 }, "I re-ran two lab samples to be sure at {emp}."],
        ["Tell the supervisor", { w: 5, r: -2 }, "I told my supervisor about a possible lab mix-up."],
        ["Tell {first} to relax", { h: 1, w: -6 }, "I brushed off a possible lab sample mix-up.", 0.5, { w: -12, h: -6 }, "A lab sample mix-up got worse because I brushed it off."],
      ],
    },
    {
      t: "Emergency Call", s: "ambulance",
      d: "A sudden emergency comes in and you are the closest person who can help.",
      c: [
        ["Jump in and help", { w: 10, he: -2, h: 3 }, "I jumped in to help with an emergency at {emp}.", 0.75, { h: -8, w: -3 }, "I tried to help with an emergency but it ended badly."],
        ["Call the senior doctor first", { w: 4 }, "I called a senior doctor for an emergency at {emp}."],
        ["Freeze for a second", { h: -5, w: -5 }, "I froze for a moment during an emergency at {emp}."],
      ],
    },
    {
      t: "Pharmaceutical Rep", s: "suitcase", p: "cust",
      d: "A pushy rep named {first} offers you gifts at {emp} in exchange for recommending {his} product.",
      c: [
        ["Decline politely", { w: 5, s: 1 }, "I refused a gift from a pharma rep."],
        ["Take lunch and listen", { h: 3, m: 20 }, "I let a pharma rep buy me lunch and listened to the pitch."],
        ["Report the attempt", { w: 6, r: 0 }, "I reported a pharma rep who tried to influence me at {emp}."],
      ],
    },
    {
      t: "Late Night Paperwork", s: "clipboard",
      d: "A mountain of paperwork is waiting for you at {emp} and your shift is almost over.",
      c: [
        ["Finish it tonight", { w: 8, he: -3, h: -3 }, "I stayed late to finish paperwork at {emp}."],
        ["Do the most important parts", { w: 4 }, "I did the most important paperwork first at {emp}."],
        ["Leave it for tomorrow", { h: 3, w: -5 }, "I left a stack of paperwork for tomorrow at {emp}."],
      ],
    },
    {
      t: "Colleague Burnout", s: "chart-down", p: "cw",
      d: "{first} breaks down in the staff room at {emp}, completely burned out.",
      c: [
        ["Sit with {him} and listen", { h: 3, r: 12 }, "I listened to {first} when {he} was burned out at {emp}."],
        ["Cover {his} shift", { w: 6, he: -3, r: 8 }, "I covered a burned-out colleague's shift at {emp}."],
        ["Suggest {he} talk to HR", { r: 2, w: 2 }, "I suggested a burned-out coworker talk to HR."],
      ],
    },
    {
      t: "Training a New Hire", s: "lab-coat", p: "cw",
      d: "{first} just started at {emp} and your boss asks you to show {him} the ropes.",
      c: [
        ["Teach everything carefully", { s: 2, w: 6, r: 8 }, "I trained a new hire at {emp}."],
        ["Let {him} figure it out", { h: 1, w: -3, r: -3 }, "I let a new hire figure it out alone at {emp}."],
        ["Make a checklist for {him}", { s: 2, w: 5, r: 5 }, "I made a checklist for a new hire at {emp}."],
      ],
    },
  ]);
})();
