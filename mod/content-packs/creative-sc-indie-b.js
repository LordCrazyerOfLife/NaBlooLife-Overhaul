(() => {
  "use strict";
  const R = (window.FL_CREATIVE_SC = window.FL_CREATIVE_SC || {});
  const W = (t, f) => ({ t, fx: f || {} });
  const add = (k, a) => ((R[k] = R[k] || []).push(...a));

  add("ind_viral", [
    {
      t: "A clip of you performing in a {city} parking lot just blew up overnight. Your phone will not stop buzzing.",
      l: "You have forty new comments a minute. {artist}, what is the move?",
      min: 10,
      o: [
        ["Ride the wave and post a follow-up tonight", 0.6,
          W("You drop a raw second clip and it doubles. The algorithm loves you today.", { fame: 3, fol: 1200, hype: 4 }),
          W("The follow-up flops and the crowd moves on by morning.", { stress: 2, hype: -2 })],
        ["Say nothing and let it breathe", 0.8,
          W("Silence looks mysterious. The clip keeps climbing on its own.", { fol: 600, hype: 2 }),
          W("Without a follow-up the hype cools and the clip stalls.", { hype: -1, H: -2 })],
        ["Pay a bigger page to repost it", 0.5,
          W("The repost pushes it to a huge feed. New followers flood in.", { fol: 2000, fame: 2 }),
          W("The page takes your money and the post dies anyway.", { money: -80, stress: 1 }),
          { cost: 80 }]
      ]
    },
    {
      t: "A massive clip account used your track {song} in a video without asking. It is playing everywhere.",
      l: "Your song is trending under someone else's name. {artist}, what do you do?",
      o: [
        ["Comment that it is your song under the video", 0.7,
          W("The comment gets pinned and thousands follow you from it.", { fol: 900, fame: 2, rep: 1 }),
          W("People call you thirsty and bury the comment.", { rep: -2, stress: 2 })],
        ["File the claim quietly and collect", 0.6,
          W("The claim clears and the check is small but real. Respect.", { cash: 300, rep: 1 }),
          W("The claim gets disputed and drags on for months.", { stress: 3 })],
        ["Flip it into an official remix and push it", 0.5,
          W("Your remix version blows past the original. It is yours now.", { fame: 4, fol: 1500, skill: 1, money: -120 }),
          W("The remix gets buried and you look bitter about it.", { rep: -1, hype: -2, money: -120 }),
          { cost: 120 }]
      ]
    },
    {
      t: "A two-second clip of your voice is now a meme. People are remixing it in every video.",
      l: "It is spreading fast and nobody knows it is {artist} yet.",
      o: [
        ["Make your own meme version first", 0.7,
          W("Your version is the one that sticks. New fans find the real you.", { fol: 1100, hype: 3 }),
          W("The meme peaks without you and fades by the weekend.", { hype: -2, H: -1 })],
        ["Post your face next to it and claim it", 0.55,
          W("People love that you are in on the joke. Followers jump.", { fol: 800, fame: 1, rep: 1 }),
          W("It reads as desperate and the jokes turn on you.", { rep: -2, stress: 2 })],
        ["Ignore it and stay serious", 0.8,
          W("The meme dies quietly and your image stays intact.", { rep: 1 }),
          W("Fans think you are too good for the joke and cool off.", { H: -2, hype: -1 })]
      ]
    },
    {
      t: "For three weeks you were everywhere. Now the views drop a little more every day.",
      l: "The wave is ending, {artist}. How do you land it?",
      o: [
        ["Drop a whole project while they still care", 0.45,
          W("You flood the feed and the drop lands. You keep most of the crowd.", { fame: 3, fol: 2500, skill: 1, money: -200 }),
          W("You rush it and the project flops. Half the new fans leave.", { fol: -800, stress: 4, hype: -3, money: -200 }),
          { cost: 200 }],
        ["Take the small tour offer while it is hot", 0.65,
          W("You sell out tiny rooms and turn viewers into real fans.", { rep: 2, cash: 400, fame: 1 }),
          W("Half the rooms are empty and you eat the gas money.", { cash: -150, stress: 3 })],
        ["Log off and let the hype reset", 0.7,
          W("You vanish for a month. When you post again, they are waiting.", { hype: 2, H: 2 }),
          W("You go quiet too long and they forget your name.", { fol: -400, hype: -2 })]
      ]
    }
  ]);

  add("ind_hater", [
    {
      t: "A loud online personality with a huge following just made a whole clip clowning you.",
      l: "The clip is doing numbers and everybody is tagging {artist}.",
      o: [
        ["Fire back with a diss clip of your own", 0.5,
          W("Your clapback is sharper and it becomes the bigger clip.", { fame: 3, fol: 1200, hype: 4 }),
          W("They out-joke you and you look thin-skinned.", { rep: -2, stress: 4 })],
        ["Kill it with kindness on camera", 0.7,
          W("You laugh it off and shout them out. People respect the class.", { rep: 3, fame: 1 }),
          W("It reads fake and both sides mock the clip.", { rep: -1, H: -2 })],
        ["Pay to get the clip taken down", 0.6,
          W("The clip comes down and the noise dies fast.", { stress: -2 }),
          W("The takedown backfires and everyone reposts it harder.", { money: -150, rep: -2, stress: 3 }),
          { cost: 150 }]
      ]
    },
    {
      t: "You scroll and find a comment under your own video that cuts deep, with a thousand likes.",
      l: "It is sitting right at the top of your post. Everyone can see it.",
      o: [
        ["Reply publicly and hold your ground", 0.6,
          W("You answer calm and sharp. The likes flip to your side.", { rep: 2, fame: 1 }),
          W("You get dragged into a thread and it ruins your night.", { stress: 4, rep: -1 })],
        ["Block it and move on", 0.85,
          W("You block, close the app, and sleep fine.", { stress: -2, H: 2 }),
          W("You keep checking the thread anyway and it eats at you.", { stress: 2, H: -1 })],
        ["Turn the insult into a song hook", 0.55,
          W("You flip the insult into a hook and the crowd sings it back.", { fame: 2, skill: 1, hype: 3 }),
          W("You post it too fast and it sounds petty, not clever.", { rep: -2, stress: 2 })]
      ]
    },
    {
      t: "Someone made a fake account with your photo, posting your old clips as brand new.",
      l: "Fans keep sending you the copycat like it is breaking news.",
      o: [
        ["Report it and post a warning", 0.7,
          W("The account gets killed and fans appreciate the heads-up.", { rep: 1, fol: 200 }),
          W("The report stalls and they clone you again next week.", { stress: 2 })],
        ["Let it ride and enjoy the free promo", 0.4,
          W("The copycat keeps posting and accidentally drives fans to the real you.", { fol: 700, fame: 1 }),
          W("They start scamming your fans for money and it splashes on your name.", { rep: -3, stress: 3 })],
        ["Out-create them with better content", 0.6,
          W("You post so much heat the copycat cannot keep up.", { fol: 400, hype: 2, skill: 1 }),
          W("You burn two nights making clips and gain almost nothing.", { stress: 3, H: -2 })]
      ]
    },
    {
      t: "A respected local critic wrote a long review that tears your whole project apart.",
      l: "It is detailed, it is sharp, and it is already being quoted everywhere.",
      o: [
        ["Take the hit and thank them publicly", 0.7,
          W("You respond with grace and the scene respects you more.", { rep: 2, H: -1 }),
          W("It reads as sarcastic and people pile on.", { rep: -1, stress: 2 })],
        ["Write your own essay, line by line", 0.45,
          W("Your rebuttal is so detailed it becomes a talking point itself.", { fame: 2, rep: 1, hype: 2 }),
          W("You come off obsessed and give the review a second life.", { rep: -2, stress: 4 })],
        ["Book studio time and prove them wrong", 0.6,
          W("The next single is undeniable and the critic admits it.", { skill: 2, rep: 2, fame: 1, money: -100 }),
          W("The new single is average and quietly proves the point.", { skill: 1, rep: -1, money: -100 }),
          { cost: 100 }]
      ]
    }
  ]);

  add("ind_label", [
    {
      t: "{label} wants to sign you. The offer looks huge until you reach the small print.",
      l: "Big advance, but they own everything for years. What is the move?",
      min: 14,
      o: [
        ["Sign it tonight before they change their mind", 0.6,
          W("You take the advance and blow it on a studio. Doors open fast.", { cash: 2000, fame: 2, stress: 2 }),
          W("The fine print traps you in a deal you cannot leave.", { stress: 6, rep: -1, flag: { badDeal: true } })],
        ["Bring your own lawyer before you sign", 0.65,
          W("Your lawyer cuts the worst clauses. Smaller advance, real control.", { cash: 800, rep: 2, skill: 1 }),
          W("The lawyer fees pile up and the label walks away.", { money: -300, stress: 2 }),
          { cost: 300 }],
        ["Walk away and stay independent", 0.7,
          W("You keep every master and build it yourself. Slower, but yours.", { rep: 2, skill: 1, flag: { indie: true } }),
          W("The offer goes to {rival} and you watch them blow up.", { H: -3, fame: -1 })]
      ]
    },
    {
      t: "A distributor offers to put you on every platform, but they take a fat slice of every stream.",
      l: "You have been uploading by hand. This sounds easier. What do you do?",
      o: [
        ["Take the deal and reach every store", 0.65,
          W("Your music hits every platform and the streams tick up.", { fol: 600, cash: 200, fame: 1 }),
          W("The fees eat your first check and you barely notice the streams.", { cash: -50, stress: 1 })],
        ["Stay DIY and keep the full cut", 0.6,
          W("You keep every cent and learn the upload game inside out.", { cash: 250, skill: 2 }),
          W("You miss a release window and the drop lands wrong.", { rep: -1, stress: 3 })],
        ["Pay a one-time setup and run it yourself", 0.55,
          W("The setup pays off fast and you control the whole thing.", { cash: 400, skill: 1, rep: 1 }),
          W("The setup glitches and your release shows up broken.", { money: -100, stress: 2 }),
          { cost: 100 }]
      ]
    },
    {
      t: "{label} will give you a real recording budget, but they want your masters. Forever.",
      l: "Your whole catalog, signed over, in exchange for a big push.",
      min: 15,
      o: [
        ["Keep the masters and take a tiny budget", 0.7,
          W("You keep ownership and slowly build a catalog that is yours.", { rep: 2, skill: 1, flag: { ownsMasters: true } }),
          W("The tiny budget barely covers a single and you stall.", { H: -2, stress: 2 })],
        ["Trade the masters for the big push", 0.5,
          W("The push works and your name is everywhere for a year.", { fame: 4, fol: 3000, cash: 1500 }),
          W("They push you hard and own it all. You see pennies.", { rep: -1, cash: 200, stress: 4, flag: { lostMasters: true } })],
        ["Split it: keep half, license half", 0.6,
          W("A clever split keeps you paid and keeps them invested.", { cash: 700, rep: 2, skill: 1 }),
          W("Both sides fight over the paperwork and it drags on.", { stress: 4, cash: -100 })]
      ]
    },
    {
      t: "The A&R at {agency} who promised you the world went quiet three weeks ago.",
      l: "Your messages are on read. What now, {artist}?",
      o: [
        ["Keep sending new demos anyway", 0.55,
          W("They finally answer: one demo hooked them. Meeting next week.", { rep: 1, hype: 2, flag: { arMeeting: true } }),
          W("More silence. You start doubting the whole thing.", { stress: 3, H: -2 })],
        ["Move on and shop the demo elsewhere", 0.65,
          W("Another label bites and the ghost suddenly replies fast.", { cash: 400, rep: 1, fame: 1 }),
          W("Nobody else bites and you spent gas chasing labels.", { money: -40, stress: 2 }),
          { cost: 40 }],
        ["Ghost them back and go harder on your own", 0.75,
          W("You stop waiting and your self-released drop beats their offer.", { fol: 900, rep: 2, skill: 1 }),
          W("Without a label push the drop lands soft.", { H: -2, hype: -1 })]
      ]
    },
    {
      t: "You have a deal on the table and twenty-four hours to answer. {label} wants a decision.",
      l: "Negotiate, sign, or walk. The clock is running.",
      if: (C) => !!C.deal,
      o: [
        ["Push back and negotiate the split", (C) => (C.rep >= 3 ? 0.7 : 0.45),
          W("They flinch and give you a better cut. Worth the nerve.", { cash: 900, rep: 3 }),
          W("They pull the offer and move to the next artist.", { stress: 4, H: -3, flag: { dealDead: true } })],
        ["Sign it as-is", 0.7,
          W("You sign and the advance hits. Steady money, steady pressure.", { cash: 1200, stress: 2, fame: 1 }),
          W("The numbers were worse than you thought and you start in the hole.", { cash: 200, stress: 4, flag: { badDeal: true } })],
        ["Reject it and bet on yourself", 0.5,
          W("You walk and the freedom pays off. Your next drop is all yours.", { rep: 3, skill: 2, flag: { indie: true } }),
          W("The label blacklists you for a while and gigs dry up.", { fame: -2, stress: 3, H: -2 })]
      ]
    }
  ]);

  add("ind_merch", [
    {
      t: "A local printer can run your first batch of shirts for {brand}, but you pay upfront.",
      l: "You have a design and a price. What is the play?",
      o: [
        ["Print a big batch to save per-unit", 0.55,
          W("The shirts sell out at the show and the margin is fat.", { money: 350, cash: 200, hype: 2 }),
          W("Half the batch sits in your closet. You are stuck with boxes.", { money: -250, stress: 2 }),
          { cost: 250 }],
        ["Print a small batch and test it", 0.75,
          W("The small run sells out and you know what to print next.", { money: 120, fol: 100, rep: 1 }),
          W("The shirts look cheap and nobody buys.", { money: -80, H: -1 }),
          { cost: 80 }],
        ["Do print-on-demand, no upfront", 0.65,
          W("No upfront cost and slow but steady sales come in.", { money: 60, skill: 1 }),
          W("The printer mangles the colors and fans complain.", { rep: -1, H: -2 })]
      ]
    },
    {
      t: "Your merch supplier just said the order ships two weeks late, right before your show.",
      l: "The table will be empty if you do not fix this.",
      o: [
        ["Pay rush fees to a backup supplier", 0.6,
          W("The backup comes through and the shirts sell, covering the fee.", { cash: 200, rep: 1 }),
          W("The backup charges you and still shows up late.", { money: -150, stress: 3 }),
          { cost: 150 }],
        ["Open pre-orders and apologize", 0.7,
          W("Fans pre-order anyway and the wait becomes a joke between you.", { cash: 150, fol: 150, rep: 1 }),
          W("Some fans cancel and call you unprepared.", { rep: -1, H: -2 })],
        ["Hand-print a tiny run overnight", 0.5,
          W("You show up tired with rough shirts. Fans love the story.", { rep: 2, stress: 3, hype: 2, cash: 120 }),
          W("The prints smear and it looks worse than nothing.", { rep: -2, stress: 4 })]
      ]
    },
    {
      t: "Your new drop sold out in nine minutes. Everyone is asking for more.",
      l: "A sellout looks great, but there is real money on the table.",
      o: [
        ["Restock fast before the hype cools", 0.65,
          W("The restock sells too and you double up on the run.", { money: 400, cash: 300, hype: 2 }),
          W("You restock late and the second batch sits.", { money: -200, stress: 2 }),
          { cost: 200 }],
        ["Keep it limited and build the legend", 0.7,
          W("The sellout and the scarcity make you look untouchable.", { rep: 2, hype: 3, fame: 1 }),
          W("Fans who missed out feel snubbed and cool off.", { H: -1, fol: -100 })],
        ["Auction one rare piece instead", 0.55,
          W("One rare tee goes for silly money to a collector.", { money: 500, hype: 2 }),
          W("Nobody bids and it reads as a goofy money grab.", { rep: -1, H: -1 })]
      ]
    },
    {
      t: "Fake versions of your shirt are showing up online, cheaper than yours.",
      l: "They are stealing your design and cutting your sales.",
      o: [
        ["Hire a lawyer and send takedowns", 0.5,
          W("The takedowns land and the fakes disappear.", { rep: 1, stress: -1 }),
          W("The legal path costs more than the fakes ever did.", { money: -300, stress: 4 }),
          { cost: 300 }],
        ["Drop a better official version", 0.65,
          W("Your real one is so much better the fakes stop selling.", { money: 200, rep: 2, hype: 2 }),
          W("The fakes undercut you anyway and the math hurts.", { money: -100, stress: 2 }),
          { cost: 100 }],
        ["Call them out and make it a joke", 0.6,
          W("Your post roasting the fakes goes viral and drives real sales.", { fol: 600, money: 150, hype: 3 }),
          W("The joke flops and the fakes keep selling.", { H: -2, rep: -1 })]
      ]
    }
  ]);

  add("ind_beef", [
    {
      t: "{rival} just dropped a track throwing shots at you on the timeline.",
      l: "The whole scene is picking sides. Your move, {artist}.",
      o: [
        ["Drop a diss back tonight", 0.5,
          W("Your bar lands clean and the clip of it is everywhere.", { fame: 3, hype: 4, fol: 900 }),
          W("Your diss is weak and {rival} gets the last laugh.", { rep: -3, stress: 4 })],
        ["Reply with one calm line", 0.7,
          W("One dry line shows you are above it. People respect the cool.", { rep: 2, fame: 1 }),
          W("The quiet reply reads as scared and they keep poking.", { rep: -2, H: -2 })],
        ["Pay for a studio session to out-write them", 0.6,
          W("You out-write them badly and the scene crowns you.", { skill: 2, fame: 2, hype: 2 }),
          W("You spend the night and the track comes out mid.", { money: -100, stress: 3 }),
          { cost: 100 }]
      ]
    },
    {
      t: "{rival} answered your diss with a whole visual. Now the beef is bigger than both of you.",
      l: "Fans want blood. What do you do?",
      o: [
        ["Escalate with a harder track", 0.45,
          W("The harder track becomes your biggest moment yet.", { fame: 4, fol: 2000, hype: 5 }),
          W("It goes too far and people call you a bully.", { rep: -3, stress: 4 })],
        ["Take it offline and call {rival}", 0.7,
          W("You squash it on the phone and the scene respects the maturity.", { rep: 3, stress: -2 }),
          W("They record the call and leak it edited.", { rep: -2, stress: 5 })],
        ["Let the fans fight and stay quiet", 0.6,
          W("You say nothing and the beef burns itself out.", { rep: 1, H: 1 }),
          W("The silence makes you look like you lost.", { fame: -1, H: -2 })]
      ]
    },
    {
      t: "Your fans and {rival}'s fans are fighting in every comment section of your posts.",
      l: "It is getting ugly and people keep tagging you to pick a side.",
      o: [
        ["Post a video telling both sides to chill", 0.7,
          W("People listen and the beef cools down overnight.", { rep: 2, H: 2 }),
          W("Your own fans feel sold out and turn on you.", { fol: -500, H: -2 })],
        ["Lean in, the drama is free promo", 0.5,
          W("The flames push both your names to the top of the feed.", { fame: 3, fol: 1500, hype: 3 }),
          W("The drama gets nasty and the money people back away.", { rep: -3, cash: -200 })],
        ["Say nothing and post new music instead", 0.65,
          W("The music redirects the energy and the fighting fades.", { skill: 1, fame: 1, H: 1 }),
          W("The fans keep fighting and ignore the song.", { H: -2, hype: -1 })]
      ]
    },
    {
      t: "{rival} posts a photo with you and a caption saying it is over. You never talked about this.",
      l: "The scene is watching. Do you go along?",
      o: [
        ["Match the truce publicly", 0.75,
          W("A clean truce makes you both look grown and fans cheer.", { rep: 3, fame: 1, H: 2 }),
          W("Fans call it fake and dig up the old beef.", { rep: -1, stress: 2 })],
        ["Deny it and keep the tension going", 0.5,
          W("The denial keeps your name hot and the beef sells tickets.", { fame: 2, hype: 3, fol: 400 }),
          W("You look bitter for rejecting peace and lose goodwill.", { rep: -3, H: -2 })],
        ["Turn it into a joint track with {rival}", 0.55,
          W("The collab breaks out and doubles both your audiences.", { fame: 3, fol: 2500, cash: 300 }),
          W("The session is awkward and the song never releases.", { money: -80, stress: 3, H: -1 }),
          { cost: 80 }]
      ]
    }
  ]);

  add("ind_tour", [
    {
      t: "The van dies on the highway two hours outside {city}, smoke pouring out.",
      l: "Ticket money is already spent. What is the plan?",
      o: [
        ["Pay a mechanic whatever it takes", 0.65,
          W("The van limps to the venue and you make the show.", { rep: 2, stress: 2 }),
          W("The mechanic cannot fix it and you eat the cost.", { money: -200, stress: 5 }),
          { cost: 200 }],
        ["Hitch a ride and leave the gear", 0.5,
          W("You borrow a rig and play a scrappy set the crowd eats up.", { rep: 2, hype: 2, stress: 2 }),
          W("No rig, no show. You apologize to a full room.", { rep: -3, H: -3 })],
        ["Cancel and refund the show", 0.8,
          W("You cancel clean and refund everyone. Fans respect the honesty.", { rep: 1, H: -1 }),
          W("The refunds drain the little cash you had left.", { cash: -300, stress: 3 })]
      ]
    },
    {
      t: "You walk into the venue and there are eight people. Maybe nine.",
      l: "The promoter is pacing and your set is in twenty minutes.",
      o: [
        ["Play like it is sold out", 0.7,
          W("You go all out and the eight people become your loudest fans.", { rep: 2, fol: 150, skill: 1 }),
          W("You cannot fake the energy and it feels sad.", { H: -2, stress: 2 })],
        ["Turn it into an intimate hang", 0.65,
          W("You sit on the stage and talk. The room feels special.", { rep: 2, H: 2, fol: 80 }),
          W("The hang drags and people drift to the bar.", { rep: -1, H: -1 })],
        ["Cut the set and save your voice", 0.6,
          W("You rest your voice and the next date is stronger.", { He: 2, H: 1 }),
          W("The promoter is furious and will not book you again.", { rep: -2, H: -2 })]
      ]
    },
    {
      t: "A superfan offers to host the whole band at their place tonight and save you money.",
      l: "It is kind, it is free, and you have never met them in person.",
      o: [
        ["Accept the offer", 0.65,
          W("They are incredible hosts and you save a full night of pay.", { money: 120, fol: 100, H: 2 }),
          W("Their place is a mess and you barely sleep.", { stress: 3, He: -1 })],
        ["Politely decline and get a cheap motel", 0.8,
          W("You sleep safe and wake up rested.", { He: 1, stress: -1 }),
          W("The motel is gross but at least it is not awkward.", { money: -60, stress: 1 }),
          { cost: 60 }],
        ["Accept but stay on guard", 0.7,
          W("You keep it friendly and safe, and they respect the boundaries.", { H: 1, fol: 50 }),
          W("They get pushy about hanging out all night and it is tense.", { stress: 3, H: -1 })]
      ]
    },
    {
      t: "The promoter swears the money is coming Monday. It has been three Mondays.",
      l: "The room is sold out tonight and he is acting like nothing happened.",
      o: [
        ["Refuse to play until you get paid", 0.55,
          W("The promoter coughs up and you play to a happy room.", { cash: 400, rep: 2 }),
          W("The crowd blames you and the venue bans you.", { rep: -3, cash: -100, H: -2 })],
        ["Play the show and handle it after", 0.7,
          W("You play great and shame the promoter into paying.", { cash: 300, rep: 1, stress: 2 }),
          W("He disappears after the set and you never see a dime.", { stress: 4, H: -3 })],
        ["Take the door money yourself", 0.45,
          W("You grab what you are owed and he cannot say a thing.", { cash: 350, rep: 1, stress: 2 }),
          W("Security steps in and it turns into a scene.", { rep: -3, stress: 5 })]
      ]
    }
  ]);

  add("ind_burnout", [
    {
      t: "You have not slept more than four hours in a week and the music sounds like noise.",
      l: "Another all-nighter, or an actual break?",
      o: [
        ["Push through and finish the project", 0.45,
          W("You finish it and it is actually good. Barely.", { skill: 2, fame: 1, He: -2, stress: 4 }),
          W("You burn out hard and cannot look at the screen.", { He: -3, stress: 6, H: -3 })],
        ["Take a real week off", 0.75,
          W("A week off resets your head and the ideas come back.", { He: 2, H: 3, stress: -4 }),
          W("You rest but guilt eats the whole week.", { H: -1, stress: -1 })],
        ["Spend on a small cabin to unplug", 0.7,
          W("Two quiet days by the lake and you feel human again.", { He: 2, H: 4, stress: -5 }),
          W("You cannot relax anyway and wasted the money.", { money: -120, stress: 1 }),
          { cost: 120 }]
      ]
    },
    {
      t: "Your voice cracks mid-sentence. The tour starts in four days.",
      l: "The doctor says rest, the calendar says go.",
      o: [
        ["Cancel dates and heal", 0.8,
          W("You heal up right and come back stronger.", { He: 3, rep: 1, cash: -200 }),
          W("Fans who bought tickets are upset and the refunds sting.", { cash: -300, rep: -1, stress: 2 })],
        ["Push through on whispered sets", 0.4,
          W("You get through it and the raw voice sounds cool live.", { rep: 2, He: -2, fame: 1 }),
          W("Your voice tears on stage and you cannot finish the tour.", { He: -4, rep: -2, stress: 4 })],
        ["Pay a vocal coach for a crash fix", 0.6,
          W("The coach saves the dates and your voice holds.", { He: 1, skill: 1, rep: 1 }),
          W("The damage is worse than the coach can fix.", { money: -150, He: -3 }),
          { cost: 150 }]
      ]
    },
    {
      t: "A pipe burst and your studio is under two inches of water. The board, the mics, the laptop.",
      l: "Your {producer} is already on the phone. What do you do first?",
      o: [
        ["Save what you can right now", 0.65,
          W("You rescue the drive and the board. Everything else dries out.", { skill: 1, He: -1, stress: 2 }),
          W("The board is fried and the repairs cost a fortune.", { cash: -400, stress: 4 })],
        ["Call insurance and wait", 0.6,
          W("The claim clears and they cover most of the damage.", { cash: 300, stress: 1 }),
          W("The claim is denied on fine print and you are stuck.", { stress: 5, H: -3 })],
        ["Move to a friend's setup for a month", 0.7,
          W("Your friend's gear keeps you working and you split a track.", { skill: 2, H: 1 }),
          W("Working on someone else's gear slows everything down.", { stress: 3, skill: 1 })]
      ]
    },
    {
      t: "Someone took your laptop bag from the car. The only copy of your album was on it.",
      l: "Everything you made this year is gone.",
      o: [
        ["Offer cash for the drive back, no questions", 0.5,
          W("Someone returns the drive for the reward, files intact.", { H: 3 }),
          W("Nobody shows and the reward money is gone too.", { money: -200, stress: 5, H: -4 }),
          { cost: 200 }],
        ["Start over from memory", 0.55,
          W("You rebuild it leaner and the new version is sharper.", { skill: 3, stress: 3, rep: 1 }),
          W("The redo never hits the same and you scrap it.", { stress: 5, H: -3 })],
        ["Check the old cloud backup and salvage", 0.75,
          W("An old backup has half the album and you save the good parts.", { skill: 1, H: 1 }),
          W("The backup was corrupted and you are back to zero.", { H: -3, stress: 3 })]
      ]
    },
    {
      t: "An ex just uploaded a folder of your unfinished demos. Half the scene is sharing it.",
      l: "Raw takes, bad verses, all out in public.",
      o: [
        ["Release an official version first", 0.6,
          W("Your finished version outshines the leaks and the buzz helps.", { fame: 2, fol: 800, skill: 1 }),
          W("The leaks spread faster than your version and it is humiliating.", { rep: -2, H: -3 })],
        ["Threaten legal action publicly", 0.55,
          W("The uploads get pulled and the ex backs down.", { rep: 1, stress: 1 }),
          W("It turns into a messy public fight that follows you.", { rep: -2, stress: 4 })],
        ["Own it: say the demos were real and thank fans", 0.7,
          W("Fans love the honesty and the demos get a second life.", { rep: 2, fol: 400, H: 2 }),
          W("People roast the rough takes and you feel exposed.", { H: -2, rep: -1 })]
      ]
    }
  ]);

  add("ind_award", [
    {
      t: "The local music awards just nominated you for best new act.",
      l: "You are up against people with way bigger budgets.",
      o: [
        ["Campaign hard for votes", 0.6,
          W("Your campaign works and you win the category.", { fame: 3, rep: 2, fol: 1200 }),
          W("You campaign all month, lose, and burn out.", { money: -100, stress: 4, H: -2 }),
          { cost: 100 }],
        ["Show up and enjoy the night", 0.8,
          W("You network, meet people, and leave with real connections.", { rep: 2, hype: 1, H: 2 }),
          W("You sit at a table alone and the night drags.", { H: -1 })],
        ["Skip it and post new music instead", 0.7,
          W("The nom is still a flex and your drop gets the attention.", { fame: 1, fol: 300, skill: 1 }),
          W("People think you are salty for skipping and it becomes a story.", { rep: -1, H: -1 })]
      ]
    },
    {
      t: "You won. The mic is in your hand and the room is waiting.",
      l: "You did not write anything down.",
      o: [
        ["Thank everyone and keep it short", 0.8,
          W("A tight humble speech gets a real ovation.", { rep: 3, fame: 1, fol: 200 }),
          W("You blank on a name and it gets awkward for a second.", { rep: 1, H: -1 })],
        ["Use the mic to call out the industry", 0.45,
          W("Your speech becomes a viral moment and people rally behind you.", { fame: 4, fol: 3000, hype: 4 }),
          W("The room goes cold and you look ungrateful.", { rep: -3, H: -2 })],
        ["Shout out {rival} in the speech", 0.5,
          W("It reads as class and the moment gets clipped everywhere.", { rep: 2, fame: 2 }),
          W("Fans say you made it weird and the beef reignites.", { rep: -1, stress: 2 })]
      ]
    },
    {
      t: "They call {rival}'s name and your smile freezes on camera.",
      l: "The clip of you losing is already going around.",
      o: [
        ["Clap, smile, and congratulate them", 0.75,
          W("The gracious clip becomes the one people share.", { rep: 3, H: 1 }),
          W("Your face betrays you and the memes are brutal.", { rep: -1, H: -2 })],
        ["Post a salty joke about it", 0.5,
          W("The joke lands and people laugh with you, not at you.", { fame: 2, hype: 2 }),
          W("The joke flops and you look like a sore loser.", { rep: -3, H: -2 })],
        ["Skip the afterparty and hit the studio", 0.65,
          W("You turn the loss into fuel and make something great.", { skill: 2, rep: 1, stress: 2 }),
          W("You sit in the studio empty and just go home.", { H: -2, stress: 1 })]
      ]
    },
    {
      t: "One fan has been at every single show you have ever played, front row, same sign.",
      l: "Tonight they hand you a hand-written book of every setlist.",
      o: [
        ["Shout them out from the stage", 0.8,
          W("The crowd cheers and the fan cries. It is your best moment yet.", { H: 3, fol: 300, rep: 1 }),
          W("You cannot find them in the crowd and the moment passes.", { H: -1 })],
        ["Give them a private song after the show", 0.7,
          W("One song, one fan, and a bond nobody can take.", { H: 3, rep: 1, fol: 100 }),
          W("They get a little too attached and it gets weird.", { H: -1, stress: 2 })],
        ["Put them in your next video", 0.6,
          W("The video hits and the fan goes viral with you.", { fame: 2, fol: 1500, hype: 2 }),
          W("The video flops and they get mean comments.", { H: -2, rep: -1 })]
      ]
    }
  ]);
})();
