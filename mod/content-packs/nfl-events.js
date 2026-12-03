/* [mod] NFL Career events (nfl-events.js). Loaded before nfl.js. Defines window.FL_NFL_EV.
 * Shape (same as nba.js): { id, st:[stages], w, t, d(n), c:[[label, prob|null, fxWin, fxLose, textWin, textLose, fn?]], gate?(n), cd? }
 * Stages: hs | college | draft | pro.  prob=null means the choice always "wins".
 * fx keys: s:{arm:+2,...}  sk:+n (all relevant skills)  pot  fame  trust  hype  hap  hea  money  inj (weeks out)  fit  lead
 * fn(n, api) runs only when the choice wins; api = FL_NFL.api (changePos, nextHist, ...).
 */
(() => {
  "use strict";
  if (window.FL_NFL_EV) return;
  const EV = [
    // ---------------------------------------------------------------- high school
    { id: "hs-offer", st: ["hs"], w: 3, t: "The first offer", d: () => "A blue blood offers you a scholarship in your sophomore year. Your phone has not stopped buzzing.", c: [
      ["Commit now", null, { fame: 6, trust: 5, hype: 3 }, null, "You commit early. The coaches love the loyalty, but you capped what the 5-star recruiting services will say about you.", "", (n) => { n.cap4 = true; }],
      ["Wait for the big boys", 0.75, { hype: 10, fame: 4 }, { hype: -4, hap: -3 }, "Bigger programs get in line.", "The offer gets pulled and the phone goes quiet."],
    ] },
    { id: "hs-7on7", st: ["hs"], w: 3, t: "The 7-on-7 circuit", d: () => "A summer 7-on-7 circuit in Dallas invites you. Great exposure, lots of wide-open throwing, lots of hamstrings.", c: [
      ["Go", 0.85, { s: { cat: 3, cov: 3, acc: 2 }, fame: 3 }, { inj: 3, hap: -2 }, "You come home faster and with better hands.", "You tweak a hamstring in the heat."],
      ["Stay and train", null, { s: { iq: 3 }, hea: 2 }, null, "You grind film and stay healthy."],
    ] },
    { id: "hs-camp", st: ["hs"], w: 3, t: "Friday Night Lights camp", d: () => "300 prospects, one ball. Every coach in the state is on the sideline with a stopwatch.", c: [
      ["Show out", 0.65, { fame: 8, hype: 5 }, { fame: -2, hap: -2 }, "You win MVP of the camp. Your name is on every recruiting board.", "You press too much and have a quiet day."],
      ["Blend in", null, { trust: 4, s: { iq: 1 } }, null, "You do the drills and listen to the coaches."],
    ] },
    { id: "hs-switch", st: ["hs"], w: 2, t: "Coach wants you to switch positions", d: (n) => `Your coach says he sees you somewhere else. You are a ${n.pos} now.`, gate: (n) => n.age <= 17, c: [
      ["Switch", null, { trust: 5, hype: 2 }, null, "The coach moves you to the position the film says you should play.", "", (n, api) => api.changePos(n, api.bestAlt(n))],
      ["Refuse", null, { trust: -10, hap: 1 }, null, "You stay where you are. The coach is not thrilled."],
    ] },
    { id: "hs-transfer", st: ["hs"], w: 2, t: "The football factory", d: () => "A national power recruits you to transfer for your last two years.", c: [
      ["Transfer", null, { hype: 8, fame: 6, hap: -5 }, null, "Better competition and more cameras. You miss home.", "", (n) => { n.s_hs = "IMG-style academy"; }],
      ["Stay home", null, { hap: 6, fame: -2, trust: 4 }, null, "The whole town shows up on Friday nights."],
    ] },
    { id: "hs-grades", st: ["hs"], w: 3, t: "Eligibility scare", d: () => "A failed class threatens your season. The registrar wants to see a plan.", c: [
      ["Grind in the library", null, { hap: -2, hea: -2 }, null, "You lose a training block but the eligibility is safe.", "", (n) => { n.trainLeft = Math.max(0, n.trainLeft - 1); }],
      ["Risk it", 0.7, { hap: 2 }, { trust: -8, hype: -3 }, "You scrape by. Nobody noticed.", "You miss three games on the bench."],
    ] },
    { id: "hs-injury", st: ["hs"], w: 2, t: "Tweaked hamstring in the playoffs", d: () => "State semifinal. Your hamstring grabs on the first drive.", c: [
      ["Play through it", 0.78, { fame: 5, hype: 4, trust: 4 }, { inj: 6, s: { dura: -4 }, hype: -3 }, "You win the game on one leg.", "It tears. You are done for the playoffs."],
      ["Sit", null, { hype: -3, trust: -2 }, null, "The team loses without you. You watch from the sideline in a hoodie."],
    ] },
    { id: "hs-viral", st: ["hs"], w: 3, t: "The highlight tape", d: () => "Your hurdle over a safety goes viral on every platform. Your grades notice.", c: [
      ["Lean in", null, { fame: 12, hype: 6, s: { iq: -1 } }, null, "You do the interviews. Everybody knows your name by Tuesday."],
      ["Delete it", null, { s: { iq: 1 }, trust: 3 }, null, "You delete the account and get back to class."],
    ] },
    { id: "hs-family", st: ["hs"], w: 2, t: "Family wants you close", d: () => "The local school is 20 minutes away. Your family would see every game.", c: [
      ["Stay", null, { hap: 10, hype: -5 }, null, "Your grandmother is in the front row every Friday."],
      ["Leave", null, { hype: 8, hap: -6 }, null, "You pack up for a school with a better pipeline."],
    ] },
    { id: "hs-hazing", st: ["hs"], w: 2, t: "Senior hazing", d: () => "The upperclassmen want you to carry their pads to the locker room.", c: [
      ["Stand up", 0.55, { lead: 5, trust: -3 }, { lead: 2, trust: -10 }, "The seniors respect it. A few coaches too.", "It turns into a feud. The coach is not on your side."],
      ["Take it", null, { trust: 6, lead: -2 }, null, "You carry the pads. Everybody moves on."],
    ] },

    // ---------------------------------------------------------------- college
    { id: "co-redshirt", st: ["college"], w: 3, t: "Redshirt year", d: () => "The staff wants to sit you for a year. You would keep four years of eligibility and grow into your body.", gate: (n) => n.collegeYr <= 1 && !n.redshirted, c: [
      ["Redshirt", null, { pot: 6, hap: -3 }, null, "You practice with the scout team and add weight.", "", (n) => { n.redshirted = true; n.skipSeason = true; }],
      ["Play special teams", null, { fame: 4, pot: 2, s: { pwr: 1 } }, null, "You make tackles on kickoffs and learn the speed of the game."],
    ] },
    { id: "co-portal", st: ["college"], w: 3, t: "The portal call", d: () => "A top-10 program reaches out through a handler. It is technically tampering. It is also a better team.", gate: (n) => n.collegeYr >= 2, c: [
      ["Enter the portal", 0.7, { pres: 12, hype: 6, trust: -8 }, { pres: -4, trust: -10, hap: -4 }, "You land with a new team and a better offense.", "The new coach buries you on the depth chart."],
      ["Stay", null, { trust: 8, hap: 3 }, null, "You tell the staff you are staying. They remember."],
    ] },
    { id: "co-nil", st: ["college"], w: 3, t: "The booster's offer", d: () => "A booster slides a $400K envelope across the table. No paperwork.", c: [
      ["Take it", 0.8, { money: 400000, hap: 3 }, { money: 400000, fame: -10, hype: -8, trust: -15 }, "Nobody asks questions. Your bank account is much bigger.", "The NCAA opens an investigation. The program gets hit and you take the heat."],
      ["Decline", null, { trust: 5, hap: 1 }, null, "You tell him to go through the NIL collective. Clean hands."],
    ] },
    { id: "co-bowl", st: ["college"], w: 2, t: "Bowl game opt-out", d: () => "A meaningless December bowl, or protect your draft stock?", gate: (n) => n.collegeYr >= 3, c: [
      ["Skip it", null, { hype: 4, trust: -6 }, null, "Teammates call you soft. Your agent does not care."],
      ["Play", 0.88, { fame: 5, trust: 6, hype: 2 }, { inj: 14, hype: -4, s: { dura: -3 } }, "You win MVP of the bowl.", "You hurt your knee in the second quarter."],
    ] },
    { id: "co-heisman", st: ["college"], w: 1, t: "The Heisman campaign", d: () => "Your school wants a PR push. Billboards in Times Square are not cheap.", gate: (n) => n.ovr >= 78, c: [
      ["Go all in", 0.55, { fame: 15, hype: 8 }, { fame: 4, trust: -4 }, "Nobody talks about anything else for a month.", "The campaign backfires. Everyone calls you a campaigner."],
      ["Team first", null, { trust: 8, fame: 3 }, null, "You keep it about the team."],
    ] },
    { id: "co-cfp", st: ["college"], w: 2, t: "First round on the road", d: () => "5 vs 12, snow, a tiny campus stadium. The whole country is watching.", gate: (n) => n.pres >= 55, c: [
      ["Put the team on your back", 0.65, { fame: 8, hype: 6 }, { fame: -2, hype: -2, hap: -4 }, "You score four times in a blizzard.", "You force it and lose the game."],
      ["Game manager", 0.55, { trust: 4, hype: 2 }, { hype: -4 }, "You play clean and win.", "A boring offense loses a boring game."],
    ] },
    { id: "co-oc", st: ["college"], w: 2, t: "Your coordinator leaves", d: () => "He takes the NFL job. The new coach has a different system.", c: [
      ["Follow the system", null, { hap: -1 }, null, "Nothing changes. You adapt in a week."],
      ["Learn a new playbook", 0.55, { s: { iq: 5 }, fame: 2 }, { s: { iq: 2 }, hype: -3 }, "You learn the new scheme from the inside.", "It is a bad season. Nothing clicks."],
    ] },
    { id: "co-injury", st: ["college"], w: 2, t: "Torn labrum", d: () => "A shoulder injury on Saturday. The training staff says play through or shut it down.", c: [
      ["Play", 0.65, { hype: 3, trust: 5, s: { dura: -6 } }, { inj: 20, s: { dura: -8 }, hype: -4 }, "You play with it taped up.", "It gets worse. Surgery in January."],
      ["Surgery", null, { inj: 18, hype: -6, pot: 2 }, null, "You shut it down. The season is over but the shoulder is fixed."],
    ] },
    { id: "co-combine", st: ["college"], w: 1, t: "Combine invite", d: () => "Indianapolis in February. 330 prospects, cameras and a stopwatch.", gate: (n) => n.collegeYr >= 3, c: [
      ["Do every drill", 0.55, { hype: 12, fame: 6 }, { hype: -8, fame: -2 }, "You post numbers nobody expected.", "You pull up in the 40 and the memes arrive instantly."],
      ["Positional drills only", null, { hype: 1 }, null, "Safe. No buzz either way."],
    ] },
    { id: "co-proday", st: ["college"], w: 1, t: "The bad 40", d: () => "You ran a 4.72. Your agent is staring at the floor.", gate: (n) => n.collegeYr >= 3, c: [
      ["Redo it at Pro Day", 0.5, { hype: 8 }, { hype: -6, fame: -2 }, "You run a faster number on your home turf.", "It is slower. Of course it is."],
      ["Own it", null, { s: { iq: 3 }, fame: 3, trust: 3 }, null, "You tell the media the tape is the tape. They like the honesty."],
    ] },

    // ---------------------------------------------------------------- draft week
    { id: "dr-slide", st: ["draft"], w: 3, t: "Draft night slide", d: (n) => `You were mocked top 10, and now it is pick ${n.pickNo}. The green room is silent.`, gate: (n) => n.pickNo >= 15 && n.pickNo <= 45, c: [
      ["Wait it out", null, { s: { pwr: 3, lead: 2 }, hype: 0, hap: -3 }, null, "You land with a contender and a chip on your shoulder."],
      ["Have your agent force it", 0.5, { fame: 3, trust: -6 }, { fame: -4, trust: -10 }, "The team trades up for you.", "It does not work. The agent has to apologize to three GMs."],
    ] },
    { id: "dr-logjam", st: ["draft"], w: 3, t: "A starter is already there", d: () => "The team that drafted you already has a veteran starter at your position.", gate: (n) => n.pickNo <= 120, c: [
      ["Compete", 0.55, { trust: 5, s: { iq: 2 }, hap: 2 }, { trust: -2, hap: -2 }, "You win the camp battle.", "You sit behind him all year."],
      ["Demand a trade", 0.4, { fame: -2 }, { fame: -5, trust: -12 }, "The team trades you somewhere with a clear path.", "Nobody wants a rookie who asks for a trade.", (n, api) => api.moveTeam(n)],
    ] },
    { id: "dr-holdout", st: ["draft"], w: 2, t: "Rookie holdout", d: () => "Your agent says the offset language on the guarantees is not acceptable.", gate: (n) => n.pickNo <= 32, c: [
      ["Hold out", 0.5, { money: 0, trust: -10, s: { dura: 0 } }, { trust: -14, hype: -4 }, "You miss camp but get better guarantees.", "The team stands firm and you miss camp for nothing.", (n) => { if (n.contract) { n.contract.sal = Math.round(n.contract.sal * 1.08); n.contract.gross = Math.round((n.contract.gross || n.contract.sal) * 1.08); } }],
      ["Sign", null, { trust: 5 }, null, "You are in camp on time."],
    ] },
    { id: "dr-position", st: ["draft"], w: 2, t: "New staff, new position", d: () => "The new coaching staff sees you as a hybrid. Different role, different playbook.", c: [
      ["Accept", null, { trust: 4, s: { iq: 1 } }, null, "You learn a new position.", "", (n, api) => api.changePos(n, api.bestAlt(n))],
      ["Refuse", 0.5, { trust: 0 }, { trust: -12, hap: -3 }, "The staff backs down.", "The coach files it away. You will not forget it either."],
    ] },

    // ---------------------------------------------------------------- pro
    { id: "pro-agent", st: ["pro"], w: 3, t: "The agency pitch", d: () => "A bigger agency promises endorsement deals and a new contract.", c: [
      ["Switch", 0.55, { fame: 4, money: 250000 }, { fame: -3, hap: -3 }, "The new agent finds you a few commercials.", "The new agent is all talk and the old one is furious."],
      ["Stay", null, { trust: 6, hap: 2 }, null, "You stay put. The old agent works harder for you."],
    ] },
    { id: "pro-benched", st: ["pro"], w: 3, t: "Benched in the fourth", d: () => "The coach pulls you in the fourth quarter of a close game.", c: [
      ["Confront him", 0.5, { lead: 3, trust: 2 }, { lead: 1, trust: -10 }, "He respects it. You play the next drive.", "He does not. You get the cold shoulder all week."],
      ["Study the film", null, { s: { iq: 4 }, trust: 4 }, null, "You find the mistake on tape and fix it."],
    ] },
    { id: "pro-trash", st: ["pro"], w: 3, t: "Trash talk", d: () => "A rival calls you out on camera after the game. Everybody is waiting for your answer.", c: [
      ["Fire back", 0.75, { fame: 8, hype: 4 }, { fame: 3, money: -50000, trust: -4 }, "The clip goes viral. People like your swagger.", "You get fined for the language."],
      ["Say nothing", null, { s: { iq: 2, lead: 3 }, trust: 3 }, null, "You let your game do the talking."],
    ] },
    { id: "pro-charity", st: ["pro"], w: 3, t: "The hospital visit", d: () => "A children's hospital invites you for a Tuesday afternoon.", c: [
      ["Go", null, { fame: 4, hap: 6, trust: 2 }, null, "A kid in a wheelchair beats you at Madden. You remember that day for years."],
      ["Skip it", 0.6, { hea: 2, hap: 1 }, { fame: -5, trust: -3 }, "You use the day to rest.", "Someone posts that you were not there."],
    ] },
    { id: "pro-extension", st: ["pro"], w: 2, t: "Extension talks stall", d: () => "It is year 3 and the team is not budging on the extension.", gate: (n) => n.yrsPro >= 3 && n.contract && n.contract.rookie, c: [
      ["Public trade request", 0.45, { money: 0, fame: 4, trust: -8 }, { fame: -6, trust: -14, hap: -4 }, "The team takes it seriously and bumps your offer.", "The fan base turns on you.", (n) => { if (n.contract) n.contract.sal = Math.round(n.contract.sal * 1.1); }],
      ["Play it out", null, { trust: 4 }, null, "You play out the rookie deal and let the market decide."],
    ] },
    { id: "pro-trade", st: ["pro"], w: 2, t: "Trade rumors", d: () => "Your name is in every mock trade on every show.", gate: (n) => n.yrsPro >= 2, c: [
      ["Ask out", 0.65, { fame: 0, trust: -4 }, { trust: -10, hap: -3 }, "A new team, a new scheme, a clean slate.", "Nobody trades for you. Awkward.", (n, api) => api.moveTeam(n)],
      ["Recruit yourself to the city", null, { fame: 5, trust: 5 }, null, "You post a video of the city and the fans love it."],
    ] },
    { id: "pro-ankle", st: ["pro"], w: 3, t: "High ankle sprain, Week 12", d: () => "A high ankle sprain in the middle of a playoff push.", c: [
      ["Play through it", 0.6, { fame: 4, trust: 6, s: { elu: -3 } }, { inj: 8, s: { dura: -4 }, trust: 2 }, "You play four games at 75% and the team makes the playoffs.", "It gets worse and you are out for two months."],
      ["Sit four weeks", null, { inj: 4, hea: 2, trust: -2 }, null, "You heal up. The team goes 2-2 without you."],
    ] },
    { id: "pro-concussion", st: ["pro"], w: 2, t: "You do not remember the second quarter", d: () => "The independent spotter pulls you out after a hit. The protocol is not optional, but you are the only one who knows how you feel.", c: [
      ["Report every symptom", null, { inj: 3, s: { dura: 2 }, hap: 1, hea: 3 }, null, "You sit out 2-3 weeks. The team doctor says you did the right thing.", "", (n) => { n.concussions = (n.concussions || 0) + 1; }],
      ["Downplay it", 0.7, { trust: 3, hype: 2 }, { inj: 10, s: { dura: -15 }, hap: -8, hea: -8 }, "You pass the test. For now.", "A second hit a week later. You are out for months and the headaches are worse.", (n) => { n.concussions = (n.concussions || 0) + 1; }],
    ] },
    { id: "pro-podcast", st: ["pro"], w: 2, t: "The podcast clip", d: () => "A teammate's podcast criticizes the quarterback room. It is spreading.", c: [
      ["Respond publicly", 0.55, { fame: 5 }, { fame: 5, trust: -10, lead: -3 }, "The people on your side get louder.", "Now the locker room is split."],
      ["Handle it inside", null, { lead: 6, trust: 3 }, null, "A closed-door meeting and a handshake. Problem solved."],
    ] },
    { id: "pro-fight", st: ["pro"], w: 2, t: "Locker room fight", d: () => "Two veterans go at it in the middle of August.", c: [
      ["Break it up", 0.8, { lead: 8, trust: 3 }, { lead: 3, hea: -2, trust: -2 }, "They both back off. The coach nods at you.", "You get punched. At least they stopped."],
      ["Stay out", null, { lead: -2, trust: 0 }, null, "You watch. Nobody forgets who stepped in and who did not."],
    ] },
    { id: "pro-captain", st: ["pro"], w: 2, t: "The C", d: () => "The team votes on captains.", gate: (n) => n.yrsPro >= 3, c: [
      ["Campaign for it", 0.5, { lead: 7, trust: 6 }, { lead: -5, trust: -5 }, "You get the patch on your jersey.", "The vote goes to someone else and you look desperate."],
      ["Let it happen", 0.35, { lead: 4, trust: 3 }, { lead: 1 }, "Your teammates vote for you anyway.", "Not this year."],
    ] },
    { id: "pro-sbweek", st: ["pro"], w: 1, t: "Super Bowl week", d: () => "5,000 media members, your family in town and a hotel lobby full of sponsors.", gate: () => false, c: [
      ["Embrace it", 0.7, { fame: 10, money: 120000 }, { fame: 10, hap: -3 }, "Everyone in the country knows your name by Sunday.", "It is distracting. You will wonder about that for years."],
      ["Lock in", null, { s: { iq: 2 }, fame: -1 }, null, "You stay in the hotel and watch film."],
    ] },
    { id: "pro-holdout", st: ["pro"], w: 2, t: "Year 4 holdout", d: () => "You want the extension now, not in the spring.", gate: (n) => n.yrsPro >= 3 && n.contract && n.contract.yrs <= 2, c: [
      ["Hold out", 0.5, { trust: -12, money: 0 }, { trust: -15, fame: -5 }, "The team blinks and adds money.", "The team does not blink.", (n) => { if (n.contract) n.contract.sal = Math.round(n.contract.sal * 1.12); }],
      ["Report", null, { trust: 5, lead: 2 }, null, "You show up and play out the deal like a pro."],
    ] },
    { id: "pro-mentor", st: ["pro"], w: 2, t: "The rookie behind you", d: (n) => `The team drafts your replacement. He is a ${n.pos} with a big arm and a bigger agent.`, gate: (n) => n.yrsPro >= 3 && n.age >= 27, c: [
      ["Mentor him", null, { lead: 10, trust: 3, hap: 2 }, null, "He studies film with you. You will both be better for it."],
      ["Freeze him out", 0.65, { trust: 1, lead: -3 }, { lead: -8, trust: -8 }, "Your job is safe this year, but nobody likes it.", "The locker room notices. It backfires."],
    ] },
    { id: "pro-retire", st: ["pro"], w: 2, t: "The body says stop", d: () => "Twelve seasons, two surgeries and a family at home. The mornings are getting hard.", gate: (n) => n.yrsPro >= 10 && n.age >= 32, c: [
      ["One more year", 0.55, { fame: 3, lead: 3 }, { hea: -6, s: { dura: -10 }, hap: -4 }, "You win one more game that matters.", "Your body says no."],
      ["Retire", null, { hea: 6, hap: 4 }, null, "You walk away on your terms.", "", (n, api) => api.retireNow(n)],
    ] },
    { id: "pro-memory", st: ["pro"], w: 1, t: "The names you forget", d: () => "You are starting to lose words. Birthdays. The names of old teammates. The doctors say to get checked.", gate: (n) => (n.concussions || 0) >= 2 || n.yrsPro >= 9, c: [
      ["Get evaluated", null, { hea: 4, hap: -2, s: { dura: 2 } }, null, "The specialist is gentle and honest. You start a long-term care plan.", "", (n) => { n.cteScreen = true; }],
      ["Ignore it", 0.5, { hap: 1 }, { hea: -6, hap: -6 }, "It passes. For now.", "It gets worse. Your spouse is scared."],
    ] },
    { id: "pro-endorse", st: ["pro"], w: 2, t: "The cereal box", d: () => "A cereal company wants you on the box. The money is silly.", gate: (n) => n.fame >= 40, c: [
      ["Sign", null, { fame: 4, money: 300000 }, null, "Your face is on a million boxes."],
      ["Pass", null, { trust: 2, hap: 1 }, null, "You tell them you will not eat that."],
    ] },
    { id: "pro-media", st: ["pro"], w: 2, t: "The one question", d: () => "A reporter asks about your coach's play-calling at the podium. It is a trap.", c: [
      ["Back the coach", null, { trust: 6, lead: 2 }, null, "You say the right things."],
      ["Say what you think", 0.45, { fame: 7, lead: 2 }, { fame: 3, trust: -10 }, "It becomes a story. Fans love your honesty.", "The coach takes it personally."],
    ] },
    { id: "pro-rival", st: ["pro"], w: 2, t: "Hard Knocks", d: () => "A TV crew follows your team all August. Every mistake is edited into a 44-minute episode.", gate: (n) => n.yrsPro <= 4, c: [
      ["Lean into the cameras", 0.7, { fame: 8, hype: 3 }, { fame: 3, trust: -4 }, "You become a fan favorite on cable.", "They cut you looking lost. You go viral for the wrong reason."],
      ["Ignore the cameras", null, { s: { iq: 2 }, trust: 3 }, null, "You stay in your lane."],
    ] },
  ];
  window.FL_NFL_EV = EV;
})();
