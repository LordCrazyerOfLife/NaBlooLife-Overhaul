/* [mod] Track & Field career events (track-events.js). Loaded before track.js. Defines window.FL_TRACK_EV.
 * Shape (same as nba.js / nfl-events.js): { id, st:[hs|college|pro], w, t, d(n), c:[[label, prob|null, fxWin, fxLose, textWin, textLose, fn?]], gate?(n) }
 * fx keys: s:{spd:+2,...}  sk:+n (all skills)  pot  fame  trust (coach)  hype  hap  hea  money  inj (fraction of next season missed, 0-1)  fn(n, api)
 */
(() => {
  "use strict";
  if (window.FL_TRACK_EV) return;
  const EV = [
    // ------------------------------------------------------------ high school
    { id: "hs-record", st: ["hs"], w: 3, t: "The school record", d: () => "Your coach points at the old school record on the wall. It has stood for 23 years. Regionals are on Saturday.", c: [
      ["Go for it", 0.45, { fame: 8, hype: 6, hap: 4 }, { inj: 0.15, hap: -2 }, "You smash it. The whole school is in the stands.", "You press and tweak something."],
      ["Race smart, let it come", null, { s: { men: 2 }, trust: 3 }, null, "You run controlled and win comfortably. The record can wait."],
    ] },
    { id: "hs-coach", st: ["hs"], w: 3, t: "Coach wants a different event", d: (n) => `Your coach thinks you would be better in something other than the ${n.evName || "event"} you run now.`, c: [
      ["Try it", 0.6, { s: { tec: 3 }, trust: 4 }, { trust: -2, hap: -2 }, "You pick up the new event faster than anyone expected.", "It feels awkward and you lose a month."],
      ["Stay in your lane", null, { trust: -5, s: { men: 1 } }, null, "You politely say no. Coach is not thrilled."],
    ] },
    { id: "hs-camp", st: ["hs"], w: 3, t: "The summer camp", d: () => "A famous coach runs a two-week camp for the best juniors in the state. It costs a lot of money, and a lot of mileage.", c: [
      ["Go", 0.8, { s: { tec: 3, end: 2 }, fame: 3 }, { inj: 0.12, hap: -1 }, "You come back faster and wiser.", "You overdo the mileage and pick up shin splints."],
      ["Work a summer job", null, { money: 1500, hap: 1 }, null, "You save some cash and stay healthy."],
    ] },
    { id: "hs-state", st: ["hs"], w: 2, t: "Cramps at State", d: () => "Heat of the day, a long wait, and your stomach is in knots before the biggest race of your life.", c: [
      ["Eat a banana, warm up slowly", 0.65, { fame: 4, s: { men: 2 } }, { hap: -3 }, "You settle and run great.", "You are flat for the whole race."],
      ["Skip the warm-up, save energy", 0.4, { fame: 5 }, { hap: -4, trust: -2 }, "It works somehow.", "You go out cold and you pay for it."],
    ] },
    { id: "hs-offer", st: ["hs"], w: 2, t: "The scholarship letter", d: () => "A big track program sends you a letter with a handwritten note from the head coach.", c: [
      ["Take the visit", null, { hype: 8, fame: 3 }, null, "You get a tour and a very good look at the program."],
      ["Wait for better offers", 0.5, { hype: 10 }, { hype: -4 }, "Bigger programs notice and call.", "The offer disappears and so does the attention."],
    ] },
    { id: "hs-train", st: ["hs"], w: 3, t: "Early morning training", d: () => "A teammate invites you to a 5:30 am session on the track before school every day.", c: [
      ["Join", 0.75, { s: { end: 2, spd: 1 }, hap: -2 }, { hea: -3, hap: -4 }, "You get fitter fast.", "You burn out and sleep through class."],
      ["Keep a normal schedule", null, { hap: 3, s: { men: 1 } }, null, "You stay fresh and balanced."],
    ] },
    { id: "hs-viral", st: ["hs"], w: 2, t: "The viral finish", d: () => "A clip of your last-lap kick is going viral. Thousands of comments, and a few of them are nasty.", c: [
      ["Reply and enjoy it", null, { fame: 8, hype: 5, hap: 2 }, null, "You get a wave of new followers."],
      ["Log off and train", null, { s: { men: 2 }, trust: 3 }, null, "You protect your focus."],
    ] },
    { id: "hs-grades", st: ["hs"], w: 2, t: "Eligibility", d: () => "A failing grade puts your eligibility in danger a week before the meet.", c: [
      ["Tutoring all week", null, { hap: -2, trust: 3 }, null, "You pass the retake. Barely."],
      ["Hope it works out", 0.5, { hap: 2 }, { hype: -5, trust: -6 }, "Somebody finds a way.", "You miss the meet and the coach is furious."],
    ] },

    // ------------------------------------------------------------ college
    { id: "co-redshirt", st: ["college"], w: 2, t: "Redshirt?", d: () => "The coaches want you to sit out this year to build a base and extend your eligibility.", gate: (n) => n.collegeYr <= 1, c: [
      ["Redshirt", null, { pot: 4, s: { end: 2, str: 2 } }, null, "A year of strong training without the racing.", "", (n) => { n.skipSeason = true; }],
      ["Compete now", null, { fame: 3, hype: 2 }, null, "You jump right into the lineup."],
    ] },
    { id: "co-nil", st: ["college"], w: 3, t: "NIL deal", d: () => "A local car dealership wants you in a commercial. NIL money is legal now.", c: [
      ["Do the deal", null, { money: 8000, fame: 3 }, null, "Easy money and a few autographs."],
      ["Hold out for a bigger brand", 0.4, { money: 40000, fame: 6 }, { money: 0 }, "A shoe brand steps up with a real deal.", "Nobody else calls."],
    ] },
    { id: "co-transfer", st: ["college"], w: 2, t: "The transfer portal", d: () => "A top program with a famous sprint coach slid into your DMs.", gate: (n) => n.collegeYr >= 2, c: [
      ["Transfer", 0.65, { s: { tec: 3 }, hype: 6, trust: -6 }, { trust: -10, hap: -4 }, "A better coach, a better group.", "The new place does not fit you."],
      ["Stay", null, { trust: 7, hap: 3 }, null, "You stay loyal. Your coach remembers it."],
    ] },
    { id: "co-hamstring", st: ["college"], w: 3, t: "Tight hamstring", d: () => "Conference championships next week. Your hamstring has been tight for days.", c: [
      ["Run through it", 0.55, { fame: 4, trust: 4 }, { inj: 0.45, s: { dura: -3 } }, "It holds together and you place.", "It pops. Season over."],
      ["Shut it down", null, { hea: 2, trust: -2 }, null, "You miss the meet and heal up."],
    ] },
    { id: "co-grind", st: ["college"], w: 3, t: "Academic grind", d: () => "Midterms hit the same week as the biggest invitational of the spring.", c: [
      ["Study, skip the meet", null, { hap: -1, s: { men: 1 } }, null, "You ace the exams."],
      ["Go to the meet, cram on the bus", 0.55, { fame: 3, hype: 3 }, { hap: -4 }, "You pull off both.", "You flunk the test and run flat."],
    ] },
    { id: "co-relay", st: ["college"], w: 2, t: "Anchor leg", d: () => "The relay team lost its anchor to an injury. They want you to take the last leg in a close race.", c: [
      ["Take the baton", 0.55, { fame: 6, trust: 5 }, { fame: -2, hap: -3 }, "You catch two teams on the straight.", "You get passed at the line."],
      ["Say no, focus on your event", null, { trust: -4, s: { men: 1 } }, null, "You protect your legs. Your teammates remember."],
    ] },
    { id: "co-doping", st: ["college"], w: 1, t: "The 'supplement'", d: () => "A teammate hands you a tub of powder. 'Everyone takes it. Perfectly legal.' You check the label and half the ingredients are blank.", c: [
      ["Pass", null, { trust: 3, hap: 1 }, null, "You stay clean."],
      ["Try a scoop", 0.3, { s: { spd: 1 }, hap: 1 }, { hype: -15, trust: -15, hap: -10, fame: -10 }, "Nothing happens. You never take it again.", "A random test flags it. You are suspended and the school is furious."],
    ] },

    // ------------------------------------------------------------ pro
    { id: "pro-agent", st: ["pro"], w: 3, t: "A new agent", d: () => "A famous agency wants to represent you. They promise bigger deals, appearance fees and a spot in the Diamond League.", c: [
      ["Sign with them", 0.6, { fame: 5, money: 60000 }, { fame: -3, hap: -3 }, "Meet directors suddenly return your calls.", "They get you nothing and take their cut."],
      ["Stay with your agent", null, { trust: 3, hap: 2 }, null, "You stay loyal."],
    ] },
    { id: "pro-altitude", st: ["pro"], w: 3, t: "Altitude camp", d: () => "Three weeks in the mountains before the championships. Thin air, great results, big cost.", c: [
      ["Go", 0.7, { s: { end: 3, spd: 1 }, hap: -2 }, { hea: -3, hap: -3 }, "You come back strong.", "You get sick and lose two weeks."],
      ["Train at home", null, { hap: 2 }, null, "You skip the cost and the risk."],
    ] },
    { id: "pro-doping", st: ["pro"], w: 2, t: "The doping test", d: () => "The anti-doping agents knock on your door at 6 am. Last week you took a supplement from a teammate.", c: [
      ["Declare it and get a lawyer", 0.7, { trust: 4, hap: -2, money: -8000 }, { fame: -15, hype: -15, hap: -8, money: -30000 }, "The lab clears you. The whole thing is a footnote.", "You get a six-month suspension. Sponsors call their lawyers."],
      ["Say nothing and give the sample", 0.5, { hap: 0 }, { fame: -25, hype: -25, hap: -12, money: -50000 }, "It was clean. Phew.", "The sample comes back positive. It is on the news."],
    ] },
    { id: "pro-trash", st: ["pro"], w: 3, t: "Trash talk", d: (n) => `${n.rival ? n.rival.name : "A rival"} says on camera that you are 'a good athlete on a good day, not a champion'.`, c: [
      ["Fire back", 0.6, { fame: 8, hype: 4 }, { fame: -3, trust: -4 }, "It trends all week and the next meet sells out.", "The clip comes back to haunt you."],
      ["Let your legs do the talking", null, { s: { men: 2 }, trust: 3 }, null, "You stay quiet. You run angry."],
    ] },
    { id: "pro-sponsor", st: ["pro"], w: 3, t: "Sponsor clash", d: () => "Your shoe company wants you to wear a prototype in the race. You have not tested it.", c: [
      ["Wear it", 0.6, { money: 25000, fame: 3 }, { inj: 0.1, hap: -3 }, "You love them and PR does too.", "Blisters and a bad race."],
      ["Wear your old pair", null, { trust: -2, money: -5000 }, null, "The sponsor is unhappy. You know your shoes."],
    ] },
    { id: "pro-coach", st: ["pro"], w: 2, t: "Change coach?", d: () => "A famous coach offers to take you on. Your current coach discovered you in high school.", c: [
      ["Switch", 0.6, { s: { tec: 3, spd: 1 }, fame: 3, trust: -8 }, { s: { tec: -2 }, hap: -4 }, "The new system suits you.", "Nothing clicks and you lose a year."],
      ["Stay loyal", null, { trust: 8, hap: 3 }, null, "You stay with the person who believed in you first."],
    ] },
    { id: "pro-injury", st: ["pro"], w: 3, t: "A nagging Achilles", d: () => "Your Achilles has been sore for weeks. The team doctor says rest. The Worlds trials are close.", c: [
      ["Run through it", 0.5, { fame: 4, trust: 4 }, { inj: 0.7, s: { dura: -5, spd: -2 } }, "You get through the season.", "It tears. Surgery and a long road back."],
      ["Rest 6 weeks", null, { hea: 3, hap: -1 }, null, "You heal up."],
    ] },
    { id: "pro-charity", st: ["pro"], w: 2, t: "Hometown track", d: () => "Your old high school needs money to resurface its track. A letter from the principal is on your desk.", c: [
      ["Fund it", null, { money: -50000, fame: 8, hap: 7 }, null, "They name the track after you."],
      ["Send a signed shirt", null, { fame: 1, hap: 1 }, null, "A small gesture. They appreciate it."],
    ] },
    { id: "pro-media", st: ["pro"], w: 2, t: "Documentary crew", d: () => "A streaming crew wants to follow you for a year. All access: training, breakdowns, your family.", c: [
      ["Say yes", 0.7, { fame: 12, hype: 5, money: 40000 }, { fame: 2, hap: -5 }, "It becomes a hit and your name explodes.", "They cut you as the villain."],
      ["Say no", null, { s: { men: 2 }, hap: 1 }, null, "You keep your focus."],
    ] },
    { id: "pro-wall", st: ["pro"], w: 2, t: "Training partner", d: () => "A talented teenager joins your training group. He is quicker than you were at his age.", gate: (n) => n.proYears >= 4, c: [
      ["Mentor him", null, { fame: 4, trust: 5, hap: 3 }, null, "He drags you to a new level in practice."],
      ["Keep to yourself", null, { s: { men: 1 } }, null, "You do your thing."],
    ] },
    { id: "pro-prize", st: ["pro"], w: 2, t: "Appearance fee", d: () => "A meet director offers you a big fee to run an off-year invitational right before your season starts.", c: [
      ["Take it", 0.65, { money: 35000, fame: 2 }, { inj: 0.12, money: 35000 }, "Easy money and a good tune-up.", "You get hurt in a warm-up race."],
      ["Decline", null, { trust: 2 }, null, "You protect the season."],
    ] },
    { id: "pro-retire", st: ["pro"], w: 2, t: "One more season?", d: () => "The times are slowing. Friends are talking about life after sport.", gate: (n) => n.proYears >= 10 && n.age >= 32, c: [
      ["One more season", 0.5, { fame: 3 }, { hea: -5, hap: -4, s: { dura: -3 } }, "You win one more medal.", "Your body says no."],
      ["Retire now", null, { hea: 4, hap: 3 }, null, "You walk away on your terms.", "", (n, api) => api.retireNow(n)],
    ] },
    { id: "pro-lawsuit", st: ["pro"], w: 1, t: "Prize money dispute", d: () => "A meet organizer pays you less than the contract said. Their lawyer says there was a clause.", gate: (n) => n.proYears >= 2, c: [
      ["Sue", 0.45, { money: 60000, fame: 2 }, { money: -20000, hap: -4 }, "You win the case and the money.", "You lose and pay legal fees."],
      ["Let it go", null, { hap: 1 }, null, "You have races to run."],
    ] },
    { id: "pro-protest", st: ["pro"], w: 1, t: "The podium moment", d: () => "On the podium, you think about a cause you care about. The rules say no political messages.", gate: (n) => n.fame >= 40, c: [
      ["Make the gesture", 0.5, { fame: 10, hype: 5, hap: 4 }, { fame: -4, money: -15000, hap: -2 }, "People remember it for decades.", "You get fined and lose a sponsor."],
      ["Stay quiet", null, { trust: 2 }, null, "You keep it to yourself."],
    ] },
  ];
  window.FL_TRACK_EV = EV;
})();
