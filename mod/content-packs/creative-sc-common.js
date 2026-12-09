(() => {
  "use strict";
  const R = (window.FL_CREATIVE_SC = window.FL_CREATIVE_SC || {});
  const W = (t, f) => ({ t, fx: f || {} });
  const add = (k, a) => ((R[k] = R[k] || []).push(...a));

  add("com_scandal", [
    { t: "Cheating Rumor Mill", l: "A gossip page claims {artist} was seen with somebody who isn't your partner. The clip already has 400k views.", min: 15, o: [
      ["Post a blunt denial with receipts", 0.55, W("The timestamps swallow the story and your partner calms down. The public moves on.", { rep: 3, fame: 1, news: "You shut the cheating rumors down" }), W("One screenshot is blurry and people decide you edited it. The story doubles down.", { rep: -4, stress: 4 })],
      ["Say nothing and let it burn out", 0.45, W("The rumor starves in four days. Your partner is hurt you never said a word, but it dies.", { rep: 1, stress: 2 }), W("The silence reads as guilt. Two deals go quiet and nobody explains why.", { money: -800, rep: -3, stress: 5 })],
      ["Take the long interview and tell everything", 0.7, W("You tell the whole thing plainly and the cheating angle evaporates by the weekend.", { fame: 3, rep: 2, hype: 3, news: "The interview that buried the rumor" }), W("You give one detail too many about your partner and THAT becomes the headline.", { rep: -2, stress: 4, news: "Interview creates a new problem" })]
    ] },
    { t: "Plagiarism Accusations", l: "A small account says your latest release copies {rival} note for note. The side-by-side clip is on every timeline.", min: 13, o: [
      ["Release the stems and project files", 0.6, W("The files prove the track was built months earlier. The accuser deletes and apologizes.", { rep: 4, fame: 2, news: "Stems clear your name" }), W("One timestamp is older than it should be and people chew on it for a week.", { rep: -3, stress: 4 })],
      ["Ignore it and keep posting", 0.4, W("The drama starves without a reply. Most people never even hear about it.", { rep: 1, stress: 1 }), W("A curator quietly pulls your track from a big playlist while everyone watches.", { money: -400, rep: -4, stress: 3 })],
      ["Offer {rival} a collab to kill it", 0.65, W("{rival} accepts and the announcement drowns out every accusation.", { fame: 4, hype: 4, rep: 1, news: "The collab nobody saw coming" }), W("{rival} publicly calls it a bribe and turns it down. That clip goes wider than the rumor.", { rep: -5, stress: 5, news: "{rival} rejects your offer" })]
    ] },
    { t: "Old Post Resurfaces", l: "Somebody dug up something you posted at 15. It reads ugly now and the screenshot is everywhere.", min: 14, o: [
      ["Address it head-on in a video", 0.6, W("You own it without a single excuse and the talk shifts to how people can change.", { rep: 3, fame: 2, hype: 2 }), W("Your hands shake through the whole thing and the apology becomes the meme.", { rep: -3, hype: -2, stress: 4 })],
      ["Delete everything and go quiet", 0.35, W("The archive gets wiped and the screenshot stops circulating after a week.", { rep: 1, stress: 2 }), W("People screenshot the deletion too. Now it looks like you had worse things buried.", { rep: -4, stress: 4, news: "Account scrubbed after old post leaks" })],
      ["Donate quietly and say nothing", 0.5, W("The donation lands without a press release and the story fades into background noise.", { rep: 2, money: -600 }), W("People call it a payoff instead of an apology. It becomes its own headline.", { rep: -2, money: -600, stress: 3 }), { cost: 600 }]
    ] },
    { t: "Public Fight With A Peer", l: "A petty exchange with {rival} turns into subtweets, then screenshots. The whole timeline is waiting on your next move.", min: 15, o: [
      ["Call {rival} and end it offline", 0.65, W("You post one line saying it's handled and both fanbases find something else to do.", { rep: 3, stress: -1 }), W("The call goes badly and {rival} live-tweets the entire thing in real time.", { rep: -3, stress: 4, news: "{rival} live-tweets your phone call" })],
      ["Drop a response track tonight", 0.5, W("The response is genuinely good. It charts for a week and the beef becomes free promotion.", { fame: 5, hype: 5, rep: -1, news: "The track that broke the timeline" }), W("The track sounds rushed and even your own people say it missed.", { fame: -2, rep: -3, stress: 3 })],
      ["Pay a mediator to handle it", 0.75, W("The mediator gets both sides to sign a truce and nobody loses face publicly.", { rep: 1, money: -1200, stress: -2 }), W("The mediator leaks the negotiations and now you look like you paid to win an argument.", { rep: -2, money: -1200, stress: 3, news: "Leaked truce talks" }), { cost: 1200 }]
    ] },
    { t: "Your Debts Go Public", l: "A court filing listing what you owe ends up online. The caption says you're broke and hiding it.", min: 18, o: [
      ["Clear the debt and post the receipt", 0.6, W("The cleared balance shuts everyone up. You look disciplined instead of desperate.", { rep: 3, money: -3000, stress: -2, news: "Debt cleared in full" }), W("Paying it that fast empties the account, and the receipt shows exactly how thin things were.", { money: -3000, rep: 1, stress: 4 }), { cost: 3000 }],
      ["Explain the whole situation honestly", 0.7, W("The thread is calm and specific. People appreciate that you didn't perform your way out.", { rep: 4, fame: 1, stress: -2 }), W("Half the replies become a lecture about your spending and one line gets quoted everywhere.", { rep: -2, stress: 4 })],
      ["Say nothing and keep working", 0.45, W("Nobody outside the timeline cares and a new release pushes the story out of sight.", { stress: 1 }), W("A partner cites financial risk and pulls a deal you were counting on.", { money: -800, rep: -3, stress: 3 })]
    ] },
    { t: "A Fake Drug Rumor", l: "An anonymous page says you were carried out of a club. You weren't even in that city that night.", min: 15, o: [
      ["Post location history and go live", 0.6, W("The livestream puts you 900 miles away. The page deletes the post and apologizes.", { rep: 3, fame: 2, news: "Location proof ends the club rumor" }), W("People say the stream looked staged, and the rumor mutates into something uglier.", { rep: -3, stress: 5 })],
      ["Let the lawyer send a letter", 0.65, W("The page folds the second a legal letter lands. Cheap and quiet.", { rep: 2, money: -700, stress: 1 }), W("The letter gets posted online and gets read as proof you're hiding something.", { rep: -3, money: -700, stress: 4, news: "Legal letter goes viral" }), { cost: 700 }],
      ["Make a joke about it on stage", 0.5, W("The joke kills and the clip of it gets more views than the rumor ever did.", { fame: 4, hype: 3, stress: -1 }), W("The joke lands as mocking addiction and a recovery group calls you out by name.", { rep: -4, stress: 3, news: "Joke about addiction sparks backlash" })]
    ] },
    { t: "The Internet Wants You Cancelled", l: "A thread with 30k quote-posts lists everything wrong with you. Three brands are sitting in the comments.", min: 16, o: [
      ["Full public apology and step back", 0.55, W("The pause actually works. Two weeks later the internet finds a new target.", { rep: 2, fame: -2, stress: -2 }), W("The step back reads as an admission and a whole run of dates gets cancelled.", { money: -2500, fame: -4, stress: 4 })],
      ["Double down and fight the thread", 0.4, W("Your people rally hard and the thread loses steam against the counter-posts.", { fame: 3, hype: 5, rep: -1 }), W("You quote the wrong account and the pile-on doubles in size overnight.", { rep: -5, fame: -3, stress: 6, news: "The pile-on gets bigger" })],
      ["Hire a crisis team and rebuild quiet", 0.75, W("The team gets the thread buried and sets up proper interviews for next month.", { rep: 2, money: -1800, stress: -3 }), W("Their plan leaks and reads like a manual on manipulation. It makes everything worse.", { rep: -3, money: -1800, stress: 4 }), { cost: 1800 }]
    ] }
  ]);

  add("com_press", [
    { t: "The Interview Turns Hostile", l: "Halfway through a sit-down the host asks about the one thing you said you wouldn't discuss. Cameras keep rolling.", min: 14, o: [
      ["Answer it fully and honestly", 0.6, W("The answer is uncomfortable but real, and the clip earns you respect instead of laughs.", { rep: 3, fame: 2 }), W("You say too much and one sentence becomes the headline for a month.", { rep: -3, stress: 4, news: "The quote everyone is repeating" })],
      ["Redirect back to the project", 0.5, W("You stay friendly and the interview ends up being about the release.", { hype: 3, rep: 1 }), W("The host calls out the dodge on air. That moment is the only clip that travels.", { rep: -2, hype: -2, stress: 3 })],
      ["Walk out mid-question", 0.4, W("The exit is dramatic enough to trend, and a chunk of the internet loves it.", { fame: 3, hype: 4, rep: -2 }), W("The host releases the unaired tape and it makes you look worse than the question did.", { rep: -4, stress: 5, news: "Unaired tape gets released" })]
    ] },
    { t: "They Want A Documentary", l: "A production company offers a full documentary on your rise. They want final cut and they're not splitting it.", min: 16, o: [
      ["Sign for the money and the reach", 0.55, W("The doc pulls big numbers and drags a whole new audience to your work.", { fame: 5, fol: 1200, money: 4000 }), W("They cut you into a villain for drama and you can't change a single frame.", { rep: -4, fame: 2, stress: 5, news: "Documentary paints a darker picture" })],
      ["Negotiate final cut or walk", 0.45, W("They hand you approval rights and the film lands exactly how you pictured it.", { rep: 3, fame: 3 }), W("They walk and make the doc with somebody else. Your version never happens.", { fame: -2, money: -300 })],
      ["Let them film but stay guarded", 0.65, W("You keep your distance and the crew still finds a genuinely warm angle.", { fame: 2, rep: 2 }), W("The distance reads cold on screen and viewers decide you're hollow.", { rep: -3, fame: -1, stress: 3 })]
    ] },
    { t: "A Journalist Won't Stop Digging", l: "The same reporter has called six times this week and is now knocking on your old neighbors' doors.", min: 17, o: [
      ["Give them one controlled interview", 0.6, W("The reporter gets their story and stops digging. Nothing else comes out of the woodwork.", { rep: 2, stress: -2 }), W("They use your quotes as a door into the exact parts you wanted buried.", { rep: -3, stress: 5, news: "The reporter gets what they wanted" })],
      ["Get the lawyer involved", 0.5, W("The letters slow them down and the story loses its momentum.", { rep: 1, money: -600, stress: 1 }), W("The reporter writes about the legal threats instead, and that's the bigger story.", { rep: -3, money: -600, stress: 4 }), { cost: 600 }],
      ["Leak something else to distract", 0.45, W("The other story swallows the news cycle and the reporter loses the thread.", { hype: 3, rep: -2 }), W("People trace the leak back to your team and the reporter comes out looking like the hero.", { rep: -4, stress: 5, news: "Leak traced back to your team" })]
    ] },
    { t: "Magazine Cover Offer", l: "A major magazine wants you on the cover. The catch is a confessional interview to go with the shoot.", min: 16, o: [
      ["Take the cover and tell the real story", 0.65, W("The issue sells fast and the honesty makes you look bigger than the photos.", { fame: 4, rep: 3, fol: 900, news: "Cover story lands" }), W("The confession gets cut into a clickbait line and your team spends a week cleaning it up.", { fame: 2, rep: -2, stress: 4 })],
      ["Take the cover and keep it shallow", 0.7, W("Glossy, safe, and it still moves copies. A total win on optics.", { fame: 3, hype: 3 }), W("Readers call it empty and the issue is forgotten within a day.", { fame: 1, rep: -1 })],
      ["Turn it down for creative control", 0.45, W("Word gets out that you refused and it reads as integrity. Another outlet offers better terms.", { rep: 4, fame: 1 }), W("The editor takes it personally and you lose that outlet for good.", { rep: -2, hype: -2, money: -200 })]
    ] },
    { t: "The Biggest Podcast Calls", l: "The biggest podcast in the culture wants you for a two-hour episode. They're known for pushing guests into corners.", min: 17, o: [
      ["Go on and let them push", 0.55, W("You hold your own through every hard question and the episode breaks their record.", { fame: 5, hype: 5, fol: 1500, news: "Record-breaking episode" }), W("They corner you on something old and two hours get edited down to one bad minute.", { fame: 2, rep: -4, stress: 5 })],
      ["Go on with topics cleared first", 0.7, W("The host respects the lines and the episode still feels loose and funny.", { fame: 3, hype: 3, rep: 1 }), W("The host mentions the off-limits list on air and now the list is the story.", { rep: -3, hype: -2, stress: 4, news: "Off-limits list exposed" })],
      ["Skip it and do a smaller show", 0.65, W("The smaller show goes deep instead of viral, and the real fans love every minute.", { rep: 3, fol: 400 }), W("The big host takes a shot at you on their next episode and their audience follows.", { fame: -2, rep: -2, hype: -3 })]
    ] },
    { t: "Leak Your Own Rumor", l: "Your team floats planting a story to build noise before the release. Nobody would ever know it started with you.", min: 17, o: [
      ["Plant a fake romance rumor", 0.5, W("The internet eats it up and your numbers triple before the drop.", { fame: 4, hype: 6, rep: -1, news: "New romance rumor" }), W("Fans find the burner account and the whole plan is public in twelve hours.", { rep: -5, hype: -4, stress: 5, news: "Burner account exposed" })],
      ["Plant a fake feud instead", 0.45, W("The fake feud gets both fanbases arguing and the release arrives with real attention.", { hype: 5, fame: 2, rep: -2 }), W("{rival} responds for real and the fake feud turns into an actual problem.", { rep: -3, stress: 4, news: "Fake feud turns real" })],
      ["Don't plant anything", 0.75, W("The release stands on its own and the numbers hold steady without a single lie.", { rep: 2, fame: 1 }), W("The drop arrives with zero noise and gets buried under bigger news.", { hype: -3, fame: -1 })]
    ] }
  ]);

  add("com_team", [
    { t: "The Team Is Too Thin", l: "Deals are slipping because nobody is answering emails. You can afford exactly one proper hire this month.", min: 17, o: [
      ["Hire a manager", 0.6, W("The new manager lands two meetings in the first week and one becomes real money.", { money: -900, fame: 1, rep: 1 }), W("They talk big and deliver nothing. You're out a retainer and still answering your own mail.", { money: -900, stress: 3 }), { cost: 900 }],
      ["Hire a lawyer first", 0.7, W("The lawyer reads the paperwork nobody had checked and pulls you out of a bad clause.", { rep: 2, money: -700, stress: -2 }), W("The lawyer bills for every email and there's still nobody handling press.", { money: -700, stress: 2 }), { cost: 700 }],
      ["Hire a publicist", 0.55, W("Three placements in two weeks and your name is suddenly in rooms it never was.", { fame: 3, hype: 3, money: -800 }), W("They pitch you to the wrong outlets and a newsletter mocks you by name.", { rep: -2, money: -800, stress: 3 }), { cost: 800 }]
    ] },
    { t: "Your Manager Is Skimming", l: "The numbers don't add up on three deals. Every explanation leads back to the manager you brought in last year.", min: 18, if: (C) => !!(C.team && C.team.manager), o: [
      ["Confront them privately with the books", 0.6, W("They admit it and sign over the missing cut. No public mess, no lawyers.", { money: 2500, rep: 2 }), W("They deny it, clean out what they can and vanish before you react.", { money: -1500, stress: 5, rep: -2 })],
      ["Fire them loudly and publicly", 0.5, W("The public firing warns everyone else and your people love the transparency.", { rep: 3, fame: 2, hype: 3 }), W("They go on a podcast and tell stories about you for a full hour.", { rep: -4, stress: 4, news: "Fired manager tells all" })],
      ["Say nothing and move the accounts", 0.55, W("You redirect everything without a scene and they leave once the money dries up.", { rep: 1, stress: 2 }), W("They notice, take the contact list and half your relationships with it.", { money: -1200, rep: -2, stress: 4 })]
    ] },
    { t: "The Lawyer Bills Like A Landlord", l: "The invoice runs four pages and includes calls you never had. Your lawyer says that's completely standard.", min: 18, if: (C) => !!(C.team && C.team.lawyer), o: [
      ["Audit every line and push back", 0.65, W("Half the invoice disappears and the lawyer becomes a lot more careful with your file.", { money: -400, rep: 1, stress: -1 }), W("The audit eats two weeks and they start billing you for the audit itself.", { money: -400, stress: 3 }), { cost: 400 }],
      ["Pay it and keep the relationship", 0.7, W("They remember the loyalty and get you out of a real mess three months later.", { money: -1400, rep: 2 }), W("They read the quiet payment as permission and next month is worse.", { money: -1400, stress: 4 }), { cost: 1400 }],
      ["Find a cheaper lawyer", 0.45, W("The new one is sharp and half the price, and the old one never calls again.", { money: -200, rep: 1 }), W("The cheap lawyer misses a deadline and the delay costs you far more than a retainer.", { money: -200, rep: -3, stress: 5 }), { cost: 200 }]
    ] },
    { t: "The Publicist's Bad Call", l: "Your publicist sent a statement that apologizes for something you never did. It's already out and being quoted.", min: 17, if: (C) => !!(C.team && C.team.pr), o: [
      ["Issue a correction immediately", 0.7, W("The correction is clean and fast, and most people only ever see the second version.", { rep: 2, stress: -1 }), W("The correction gets picked apart line by line and makes the first statement look worse.", { rep: -3, stress: 4 })],
      ["Let the publicist clean it up", 0.5, W("They fix it behind the scenes and the whole thing is gone by morning.", { rep: 1, stress: 1 }), W("They fix it wrong, twice, and now it's a running joke on every timeline.", { rep: -4, stress: 5, news: "Statement gets worse with every fix" })],
      ["Fire them on the spot", 0.55, W("The message is clear and the next publicist is twice as careful with every word.", { rep: 2, money: -500 }), W("They leave with your media list and every outlet suddenly goes quiet on you.", { rep: -2, hype: -3, money: -500, stress: 3 }), { cost: 500 }]
    ] },
    { t: "Your Right Hand Walks", l: "The person who has shaped every release with you just quit by text. The next project starts in nine days.", min: 17, o: [
      ["Match their offer and keep them", 0.6, W("They stay and the next project lands sharper than anything you've made.", { rep: 2, hype: 2, money: -1500 }), W("They stay for the money and the work goes cold. Both of you know it.", { money: -1500, stress: 3, hype: -2 }), { cost: 1500 }],
      ["Wish them well and rebuild", 0.45, W("The new person brings a completely different angle and it revives your whole sound.", { fame: 3, rep: 2, hype: 3 }), W("Nine days isn't enough. The project slips and the people paying for it are not happy.", { money: -2000, rep: -2, stress: 4 })],
      ["Guilt them into staying for free", 0.4, W("They stay out of loyalty and the project gets finished, awkwardly but finished.", { hype: 1, stress: 2 }), W("They post the texts. Everyone sees exactly how you talk to people who help you.", { rep: -5, stress: 5, news: "Private texts leaked" })]
    ] },
    { t: "Someone On The Team Is Leaking", l: "A detail only four people knew is now on a gossip page, word for word, with the timestamp attached.", min: 18, o: [
      ["Gather everyone and confront the room", 0.55, W("One person cracks in the meeting and the leaks stop that same day.", { rep: 1, stress: -1 }), W("Nobody confesses and the room turns on you for the accusation.", { rep: -2, stress: 4 })],
      ["Feed each person a different secret", 0.7, W("The trap works. You know exactly who it is and let them go without a scene.", { rep: 2, stress: -2 }), W("The trap is obvious, the leaker leaks the trap, and the team feels spied on.", { rep: -3, stress: 5, news: "The fake secrets everyone is talking about" })],
      ["Tighten access and say nothing", 0.6, W("Locking down the circle does the job and the leaks simply dry up.", { rep: 1, stress: 1 }), W("The leaker still has plenty left to sell and your silence gives them months.", { rep: -3, money: -800, stress: 4 })]
    ] },
    { t: "Letting Go Of Someone Loyal", l: "You can't carry the whole team anymore. The one who stayed from day one is the one you'd have to cut.", min: 18, o: [
      ["Let them go with real severance", 0.75, W("They leave with respect and still defend you in rooms you're not in.", { rep: 3, money: -2000, stress: 2 }), W("The severance clears your account and the team you kept resents what it cost.", { money: -2000, rep: 1, stress: 4 }), { cost: 2000 }],
      ["Cut them with nothing and keep the cash", 0.35, W("The cash stays put and the rest of the team works harder out of pure fear.", { money: 1500, rep: -2, stress: 2 }), W("They tell the story to everyone. Loyalty stops being something people feel for you.", { rep: -5, money: 1500, stress: 5, news: "The exit nobody forgot" })],
      ["Keep them and cut your own pay", 0.6, W("The gesture tightens everything. People notice you took the hit first.", { rep: 4, money: -1500, stress: 3 }), W("You burn your own savings and the team can still tell the money is gone.", { money: -1500, stress: 5, rep: 1 }), { cost: 1500 }]
    ] }
  ]);

  add("com_legal", [
    { t: "Sued Over A Contract", l: "{label} says you broke an exclusivity clause and their lawyers want everything you made this year.", min: 17, o: [
      ["Fight it in court", 0.45, W("The clause is vague and the judge sides with you. The whole industry notices.", { rep: 5, money: 3000, news: "Court rules in your favor" }), W("The case drags a year, eats your savings and ends in a settlement anyway.", { money: -4000, stress: 6, rep: -2 })],
      ["Settle quietly and move on", 0.7, W("The settlement is smaller than anyone expected and the whole thing disappears.", { money: -2000, stress: -1 }), W("The settlement leaks and everybody reads it as an admission.", { money: -2000, rep: -3, stress: 4, news: "The settlement nobody was supposed to see" }), { cost: 2000 }],
      ["Offer them a cut of future work", 0.6, W("They take the deal and suddenly their people are on your side in every room.", { rep: 2, hype: 2, money: -500 }), W("They take the cut and then drag it out anyway to squeeze more.", { money: -500, rep: -1, stress: 4 }), { cost: 500 }]
    ] },
    { t: "The Tax Bill Is Bigger Than You Thought", l: "Your accountant stays calm about numbers that make you want to lie down. It's due in three weeks.", min: 18, o: [
      ["Pay it all at once", 0.75, W("It hurts, but the balance clears and next year starts with a clean slate.", { money: -3500, stress: -3, rep: 1 }), W("Paying it empties the account and you turn down two opportunities you needed.", { money: -3500, stress: 4, hype: -2 }), { cost: 3500 }],
      ["Set up a payment plan", 0.65, W("The plan gets approved and the monthly hit is easy enough to carry.", { money: -800, stress: -1 }), W("You fall behind in a slow month and the penalties stack on top of the plan.", { money: -800, stress: 4 }), { cost: 800 }],
      ["Delay it and hope", 0.3, W("Nothing happens for a year and the cash stays in your account a little longer.", { stress: 2 }), W("The notice arrives with interest and a penalty that doubles what you owed.", { money: -5000, stress: 6, news: "Tax trouble goes public" })]
    ] },
    { t: "You're Being Audited", l: "The audit covers two messy years. Your books are half spreadsheet, half notebook, half vibes.", min: 18, o: [
      ["Hire a proper accountant", 0.75, W("They find deductions nobody claimed, and the audit closes clean.", { money: -1200, stress: -3, rep: 1 }), W("They find real problems and the audit widens to the year before.", { money: -1200, stress: 5 }), { cost: 1200 }],
      ["Handle it yourself and keep it cheap", 0.4, W("You get through it on late nights and coffee, with no extra fees.", { stress: 4, rep: 1 }), W("One missing document turns into a penalty and another year under review.", { money: -3000, stress: 6 })],
      ["Volunteer everything and be honest", 0.6, W("The auditors respect the transparency and the penalty stays small.", { money: -600, rep: 2, stress: 1 }), W("Honesty exposes a bigger gap than anyone knew and it lands hard.", { money: -600, stress: 5 }), { cost: 600 }]
    ] },
    { t: "A Fan Goes Too Far", l: "Someone found your building and left gifts at the door three times this week. They say they just want to be close to you.", min: 18, o: [
      ["File for a restraining order", 0.7, W("The order goes through and the visits stop. You sleep for the first time in a week.", { stress: -5, rep: 1, money: -500, flag: { restrainingOrder: true } }), W("The filing leaks and their corner of the internet decides you overreacted.", { rep: -3, money: -500, stress: 4, news: "Restraining order debated online" }), { cost: 500 }],
      ["Move somewhere with real security", 0.6, W("The new place is quiet and the daily fear just stops.", { money: -2500, stress: -4, rep: 1, flag: { movedForSafety: true } }), W("The move gets photographed and the same person finds the new place within a month.", { money: -2500, stress: 5 }), { cost: 2500 }],
      ["Talk to them once, calmly", 0.3, W("They apologize and back off after the conversation. It actually works.", { stress: -2, rep: 2 }), W("The conversation becomes their proof that the two of you have a real connection.", { stress: 7, rep: -1, news: "Fan claims a personal connection" })]
    ] },
    { t: "The Hidden Clause", l: "Buried on page nine is a line that gives {label} a slice of everything you do for the next decade.", min: 17, o: [
      ["Refuse to sign until it's gone", 0.55, W("They remove it without much of a fight and the deal is better than before.", { rep: 3, money: 1000 }), W("They pull the offer and hand it to somebody who never read page nine.", { hype: -3, rep: -1, stress: 3 })],
      ["Sign now and fight it later", 0.4, W("You get in the door and renegotiate the clause a year later with real leverage.", { fame: 2, hype: 2, rep: -1 }), W("The clause holds and for ten years a slice of everything goes straight to them.", { money: -3000, rep: -2, stress: 4 })],
      ["Take the paperwork to a journalist", 0.65, W("The story makes them look predatory and they drop the clause to save face.", { rep: 4, fame: 2, news: "Predatory contract exposed" }), W("They deny everything and now your name is permanently attached to a public fight.", { rep: -3, stress: 4 })]
    ] },
    { t: "Defamation Trial", l: "An outlet wrote that you stole money from a collaborator. It's false, and their lawyers are not blinking.", min: 18, o: [
      ["Take it all the way to trial", 0.5, W("You win and the payout is public. Every outlet gets careful with your name after that.", { money: 4000, rep: 5, news: "You win the defamation case" }), W("You lose on a technicality and pay their legal fees on top of your own.", { money: -5000, rep: -3, stress: 6 })],
      ["Force a public retraction", 0.7, W("The retraction runs at the top of their site and the story dies where it stands.", { rep: 3, money: -900, stress: -2 }), W("The retraction gets buried at the bottom and most people never see a word of it.", { rep: 1, money: -900, stress: 2 }), { cost: 900 }],
      ["Drop it and focus on work", 0.45, W("The story fades because you never gave it a second act.", { stress: 1, rep: 1 }), W("The claim sits online as fact and shows up every time anyone searches your name.", { rep: -4, hype: -2, stress: 3 })]
    ] }
  ]);

  add("com_money", [
    { t: "The Investment Collapses", l: "The app your team put a third of the money into just froze withdrawals. Everyone is calling you at once.", min: 18, o: [
      ["Pull out whatever is left", 0.65, W("You get a fraction back before the freeze locks completely. Painful but survivable.", { money: -2000, stress: 2 }), W("The withdrawal triggers a fee and you still lose most of it.", { money: -3500, stress: 4 })],
      ["Ride it out and wait", 0.35, W("The app unfreezes months later and returns most of the money.", { money: -500, stress: 3 }), W("The app is gone by spring and every cent with it.", { money: -4000, stress: 6, news: "The app that took everyone's money" })],
      ["Get loud online and warn people", 0.5, W("Your posts help thousands of people and a lawyer offers to take the case for free.", { rep: 3, fame: 2, money: -2000 }), W("The company names you in their own lawsuit and the stress eats the whole summer.", { money: -3000, rep: -1, stress: 5 })]
    ] },
    { t: "They Offer You An Advance", l: "{label} will front you real money today. The catch is you owe it back out of everything you earn next.", min: 17, o: [
      ["Take the full advance", 0.55, W("The money buys a year of freedom and the work it pays for returns it twice over.", { money: 5000, fame: 2, hype: 2, flag: { advanceTaken: true } }), W("You spend it fast and spend two years paying back a debt you never see coming.", { money: -2000, stress: 5, rep: -1, flag: { advanceTaken: true } })],
      ["Take half and stay independent", 0.7, W("Half is enough to work comfortably and you keep more of everything you earn.", { money: 2500, rep: 2, stress: -1 }), W("Half doesn't cover the plan and you end up borrowing from friends anyway.", { money: 2500, stress: 4, rep: -1 })],
      ["Refuse and fund it yourself", 0.45, W("You keep every cent of ownership and the project is entirely yours.", { rep: 4, fame: 1, money: -1500 }), W("Self-funding runs dry halfway through and the project stalls for a year.", { money: -1500, hype: -4, stress: 4 }), { cost: 1500 }]
    ] },
    { t: "Family Wants A Loan", l: "A cousin you barely talk to wants money for a business. Word travels fast and now two more relatives are asking.", min: 18, o: [
      ["Give it and call it a gift", 0.6, W("They're grateful and the family stops treating you like a bank.", { rep: 2, money: -2000, stress: -1 }), W("The money is gone in a month and the others now expect the exact same thing.", { money: -2000, stress: 4 }), { cost: 2000 }],
      ["Offer help instead of cash", 0.65, W("You connect them with a real opportunity and the family respects the line you drew.", { rep: 3, stress: -2 }), W("They hear it as a no and tell the whole story at the next family dinner.", { rep: -2, stress: 4 })],
      ["Say no to everyone", 0.4, W("The boundary holds and people stop asking.", { stress: 1 }), W("The story of how you got rich and forgot your family follows you everywhere.", { rep: -4, stress: 5 })]
    ] },
    { t: "The Perfect Investment Pitch", l: "A guy in a private group chat says he can double your money in 60 days. Three people you know swear it's real.", min: 18, o: [
      ["Put in a big chunk", 0.3, W("The first payout lands right on time and the rest follows. Even you can't believe it.", { money: 8000, stress: 2 }), W("The group chat vanishes overnight and the account is empty.", { money: -5000, stress: 7, news: "Big names caught in investment scheme" })],
      ["Put in a small test amount", 0.55, W("The small amount pays out and you walk away satisfied.", { money: 800, stress: 1 }), W("You lose the small amount and learn the lesson cheap.", { money: -600, stress: 2 })],
      ["Report him to the authorities", 0.7, W("The investigation catches him before he disappears and your name stays out of it.", { rep: 4, fame: 1, news: "Investigation shuts down the scheme" }), W("The report goes nowhere and he keeps operating for years.", { rep: 1, stress: 2 })]
    ] },
    { t: "Something Expensive Catches Your Eye", l: "The car costs more than your entire first year. It would look incredible in every photo you take for a decade.", min: 18, o: [
      ["Buy it outright", 0.6, W("You drive it off the lot and the photos are worth every cent.", { fame: 3, hype: 4, money: -6000, rep: -1 }), W("Insurance and upkeep turn the best purchase of your life into a monthly problem.", { money: -6000, stress: 5, rep: -2 }), { cost: 6000 }],
      ["Lease it for the summer", 0.7, W("You get the look, the photos and none of the long-term cost.", { fame: 2, hype: 3, money: -1500 }), W("The return process is a nightmare and the final inspection finds every little scratch.", { money: -1500, stress: 3 }), { cost: 1500 }],
      ["Skip it and invest the money", 0.6, W("The investment grows quietly and the satisfaction lasts longer than any car.", { money: 2500, rep: 2, stress: -1 }), W("The investment slips and you spend a year thinking about the car you didn't buy.", { money: -800, stress: 3 })]
    ] },
    { t: "The Account Is Basically Empty", l: "Rent, the team and the studio are all due next week. There's enough in the account for exactly one of them.", min: 18, o: [
      ["Ask your community for support", 0.55, W("They show up in a way that genuinely shocks you and cover half the month.", { money: 1200, fol: 300, rep: 2 }), W("The ask gets screenshotted as begging and the outlets run with it.", { money: 300, rep: -4, stress: 5, news: "The awkward crowdfund" })],
      ["Take a fast, embarrassing gig", 0.7, W("The gig pays enough to cover everything and nobody has to know what it was.", { money: 2000, stress: 2, rep: -1 }), W("The gig gets photographed and it's the only thing anyone talks about for a week.", { money: 2000, rep: -3, stress: 4 })],
      ["Sell the gear you love", 0.5, W("The gear sells fast and the month is covered without anyone knowing.", { money: 1800, stress: 3, hype: -2 }), W("You sell too cheap and realize you can't work the same way without it.", { money: 1200, stress: 4, hype: -3 })]
    ] }
  ]);

  add("com_relationship", [
    { t: "Your Partner Wants The Spotlight", l: "They keep asking to be in the videos, the photos, the shows. You're not sure if they want you or the version of you with followers.", min: 18, o: [
      ["Put them in everything", 0.55, W("You two become a package and the audience loves the whole thing.", { fame: 4, fol: 700, hype: 4 }), W("They take over the story, and when it ends your numbers go with them.", { fame: -3, stress: 5, rep: -1 })],
      ["Keep the line clean", 0.65, W("The boundary holds and the relationship survives outside the timeline.", { stress: -3, rep: 2 }), W("They take it as rejection and it hangs between you for months.", { stress: 4, rep: 1 })],
      ["Ask them straight what they want", 0.7, W("The conversation is hard and honest, and you both come out knowing each other better.", { rep: 1, stress: -2 }), W("The answer is exactly what you were afraid of and the silence afterward is brutal.", { stress: 6 })]
    ] },
    { t: "Your Friend Is Using Your Name", l: "Somebody you grew up with is getting into rooms by dropping your name and asking for money. You found out from a stranger.", min: 18, o: [
      ["Confront them directly", 0.6, W("They apologize and stop. The friendship survives because you were straight with them.", { rep: 2, stress: -1 }), W("They call you arrogant for one conversation and post about it.", { rep: -3, stress: 4 })],
      ["Cut them off completely", 0.5, W("The cut is clean and everyone around you knows exactly where the line is.", { rep: 1, stress: 2 }), W("They tell everyone the story of how fame changed you, and it lands.", { rep: -4, stress: 4 })],
      ["Give them a real job on the team", 0.55, W("With an actual role they settle down and turn out to be good at it.", { rep: 2, money: -900, stress: -1 }), W("They treat the job like a free pass and cost you a real client.", { money: -900, rep: -2, stress: 4 }), { cost: 900 }]
    ] },
    { t: "Dinner With The Family", l: "Half the table is proud of you. The other half says you've changed and won't look at you.", min: 16, o: [
      ["Talk about it with everyone there", 0.55, W("It gets emotional and messy, but the room ends up honest for once.", { rep: 2, fame: 1, stress: -2 }), W("The argument restarts twice and the dinner ends with somebody walking out.", { stress: 5, rep: -1 })],
      ["Leave early and avoid the fight", 0.6, W("You keep the night calm and leave the tension in the other room.", { stress: 1 }), W("They take the exit as proof of everything they said about you.", { stress: 4, rep: -1 })],
      ["Pick up the bill and say nothing", 0.7, W("The gesture says something the words couldn't and the mood finally softens.", { rep: 2, money: -400, stress: -3 }), W("The gesture gets read as paying for silence and makes the resentment louder.", { money: -400, stress: 4 }), { cost: 400 }]
    ] },
    { t: "The Ex Comes Back Around", l: "They used to call your dream childish. Now there's a long message and they're following everyone on your team.", min: 18, o: [
      ["Hear them out in person", 0.45, W("The conversation gives you closure you didn't know you needed.", { stress: -4, rep: 1 }), W("They come back into your life and leave again, but this time there are screenshots.", { stress: 6, rep: -2, news: "Old flame spotted together" })],
      ["Block and stay focused", 0.7, W("You close that door and the project becomes the best thing you've made.", { hype: 3, rep: 1, stress: -2 }), W("They reach out through a mutual friend and the message digs at you for weeks.", { stress: 4 })],
      ["Turn it into work", 0.55, W("You write all of it down and it becomes the most honest thing you've released.", { fame: 3, hype: 4, rep: 2 }), W("It's too obviously about them and their people come after you online.", { rep: -3, stress: 4, hype: -1 })]
    ] },
    { t: "The Fan Who Became A Friend", l: "Somebody who has been there since the beginning now messages you daily. It's nice. It's also getting to be a lot.", min: 16, o: [
      ["Keep the friendship and set limits", 0.65, W("They respect the limits and turn out to be a genuinely good friend.", { rep: 2, fol: 200, stress: -2 }), W("They take the limits personally and publicly announce their disappointment.", { rep: -2, stress: 4 })],
      ["Bring them onto the team properly", 0.5, W("Given a real role, they become one of the most reliable people around.", { rep: 2, hype: 2, money: -500 }), W("Money changes the friendship and it ends badly in front of an audience.", { rep: -3, money: -500, stress: 4 }), { cost: 500 }],
      ["Pull back without explaining", 0.45, W("The distance settles things and they drift back into being a normal fan.", { rep: 1, stress: 1 }), W("They post about being ignored by you and the crowd picks a side.", { rep: -4, stress: 4 })]
    ] }
  ]);

  add("com_health", [
    { t: "The Anxiety Gets Loud", l: "You're shaking before every post now. The phone feels like it's watching you back.", min: 16, o: [
      ["Get professional help", 0.75, W("Therapy gives you tools that actually work and the noise in your head quiets down.", { stress: -6, rep: 2, money: -700 }), W("The first therapist isn't the right fit and finding the next one takes months.", { money: -700, stress: 2 }), { cost: 700 }],
      ["Push through it", 0.35, W("You keep working and the shaking stops by itself after a few weeks.", { hype: 2, stress: 2 }), W("You burn out in public and somebody films it.", { stress: 8, fame: -2, rep: -1, news: "The moment you couldn't hide it" })],
      ["Tell the audience what's happening", 0.6, W("The honesty connects and thousands of people write back saying they feel it too.", { rep: 4, fame: 2, fol: 600, stress: -2 }), W("The post becomes a headline about your decline and the brands get nervous.", { rep: -2, hype: -3, stress: 4 })]
    ] },
    { t: "You Haven't Slept Properly In Weeks", l: "Studio sessions run until 5am and the ideas are great. Your body is very much not fine.", min: 16, o: [
      ["Take a full week off everything", 0.7, W("The week resets your sleep and you come back sharper than before.", { stress: -6, hype: -2, rep: 1 }), W("The week off turns into spiraling about falling behind and you sleep even worse.", { stress: 5, hype: -2 })],
      ["Get a short-term prescription", 0.5, W("You sleep and the urgency comes back into the work for a month.", { hype: 2, stress: -2, money: -300 }), W("You start needing them to sleep and the dose creeps up month by month.", { money: -300, stress: 6, rep: -1 }), { cost: 300 }],
      ["Trade sleep for one last push", 0.4, W("The project you finish becomes your best work and the numbers prove it.", { fame: 4, hype: 5, money: 800 }), W("You fall asleep in a meeting and the client never comes back.", { rep: -3, money: -800, stress: 7 })]
    ] },
    { t: "Your Body Gives Out", l: "The wrist pain from months of work is constant now, and the next run of dates is already sold out.", min: 16, o: [
      ["Cancel dates and heal properly", 0.65, W("You heal fully and come back at a level you couldn't have reached before.", { stress: -5, rep: 2, money: -1500 }), W("The cancellations cost more than expected and a promoter complains publicly.", { money: -2500, rep: -2, stress: 4 })],
      ["Push through with tape and painkillers", 0.4, W("Every date happens and the footage coming out of it is incredible.", { fame: 3, hype: 4, stress: 3 }), W("The injury gets worse and what should have been six weeks becomes eight months.", { stress: 7, money: -3000, fame: -2 })],
      ["Pay for a top specialist fast", 0.6, W("They catch it early and the recovery is half as long as anyone predicted.", { money: -2000, stress: -2, rep: 1 }), W("The specialist is booked out and the whole thing costs more than quoted.", { money: -2000, stress: 4 }), { cost: 2000 }]
    ] },
    { t: "The Industry Calls Therapy Weak", l: "Somebody on a panel calls people who go to therapy unstable. You've been going for a year.", min: 17, o: [
      ["Call it out publicly", 0.55, W("The room turns on the panel and you come out of it with more respect, not less.", { rep: 5, fame: 2, hype: 3 }), W("You get attacked as overreacting and the conversation turns ugly.", { rep: -3, stress: 5 })],
      ["Say it quietly in an interview", 0.7, W("One sentence in a magazine means more than a thread and it lands softly.", { rep: 3, fol: 300 }), W("The quote gets pulled out of context and becomes a headline about you.", { rep: -2, stress: 3 })],
      ["Say nothing and keep going", 0.6, W("You protect your own peace and the noise passes.", { stress: -2, rep: 1 }), W("The silence sits badly with you and follows you all the way home.", { stress: 4 })]
    ] },
    { t: "The Room Says Yes To Everything", l: "The room is full, the bottle is open and somebody keeps putting something stronger on the table. Everyone is watching to see if you take it.", min: 18, o: [
      ["Take it and keep the night going", 0.4, W("The night becomes a story and the work you make at sunrise is genuinely something.", { fame: 2, hype: 5, stress: 3 }), W("You lose the entire next week and miss a paid opportunity.", { money: -1200, stress: 6, rep: -3, hype: -2 })],
      ["Take it but leave early", 0.55, W("You get the night without the aftermath and walk out before 2am.", { hype: 2, stress: 1, rep: 1 }), W("Leaving early gets photographed and the story becomes that you couldn't handle it.", { rep: -2, stress: 3 })],
      ["Stick to what you came with", 0.75, W("You wake up clear-headed and the person who offered respects you more for it.", { rep: 3, stress: -2, hype: 1 }), W("The room reads it as judging them and the night goes cold.", { rep: -1, stress: 2 })]
    ] }
  ]);

})();
