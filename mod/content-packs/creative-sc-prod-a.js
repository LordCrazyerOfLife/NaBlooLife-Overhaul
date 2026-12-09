(() => {
  "use strict";
  const R = (window.FL_CREATIVE_SC = window.FL_CREATIVE_SC || {});
  const W = (t, f) => ({ t, fx: f || {} });
  const add = (k, a) => ((R[k] = R[k] || []).push(...a));

  add("pro_beats", [
    { t: "Crate Digger's Gold", l: "You dug a dusty breakbeat out of a crate at the flea market. It is perfect, and somebody definitely owns it.", min: 15, o: [
      ["Sample it raw and drop it tonight", 0.4, W("The record is too obscure to trace and the groove is filthy. The upload flies.", { fame: 2, hype: 3, skill: 1 }), W("A rights bot catches it in three days. Takedown, a bill, and a dead link.", { cash: -600, rep: -2, stress: 2, news: "Takedown Notice Hits Your Page" })],
      ["Replay the break with a session drummer", 0.85, W("Live drums, zero paperwork. The break knocks harder than the original.", { money: -250, skill: 2, rep: 1 }), W("He shows up late and plays it stiff. Money gone, vibe gone.", { money: -250, stress: 3 }), { cost: 250 }],
      ["Leave it in the crate and build your own drums", 0.6, W("You program something meaner from scratch and it is all yours.", { skill: 2, rep: 1 }), W("Nothing you program hits like that record does. You keep thinking about it.", { stress: 2 })]
    ] },
    { t: "Patch Hunt At 3AM", l: "Two hours deep in your synth and every patch sounds like the same preset with extra reverb.", min: 14, o: [
      ["Buy a preset pack from {producer}", 0.8, W("His pack has one pad that fixes the whole beat. Worth every dollar.", { money: -60, skill: 1 }), W("The pack is three hundred presets of the same supersaw. You bought noise.", { money: -60, stress: 2 }), { cost: 60 }],
      ["Build the patch from a raw sine wave", 0.45, W("You twist one knob and the whole room changes. That is your sound now.", { skill: 2, ear: 1 }), W("Three hours on one sound and it still sounds like a test tone.", { stress: 3 })],
      ["Use the boring stock keys and write a better melody", 0.7, W("Plain keys, killer melody. Nobody is checking the presets anyway.", { skill: 1, ear: 1, hype: 1 }), W("The melody is solid but the sound is so plain it hurts.", { stress: 1 })]
    ] },
    { t: "Real Strings, One Mic", l: "The beat is begging for live strings. You got one mic, a bedroom, and a cousin who plays guitar decent.", min: 15, o: [
      ["Book a session player from {city}", 0.9, W("She lays down four bars that make the whole beat sound expensive.", { money: -200, skill: 2, rep: 1 }), W("She cancels an hour before. You drive home with nothing.", { money: -200, stress: 3 }), { cost: 200 }],
      ["Record your cousin on the one mic", 0.5, W("Rough, warm, and real. The dirt sells the feeling.", { skill: 1, hype: 1 }), W("The take is out of tune and the noise floor eats it alive.", { stress: 2 })],
      ["Skip live and grab a string loop", 0.65, W("The loop sits perfect and nobody can tell. Fast beat, fast money.", { skill: 1, money: 100 }), W("You hear that same loop on three other beats this week. Dead.", { rep: -1, stress: 1 })]
    ] },
    { t: "Blue Screen At 2AM", l: "Your laptop dies mid-arrangement. Nothing saved since dinner and the artist wants it tomorrow.", min: 14, o: [
      ["Pay the shop for data recovery", 0.8, W("They pull the project file back and you only lose one take.", { money: -350, stress: -2 }), W("The drive is fried. They hand you a dead laptop and a bill.", { money: -350, stress: 4 }), { cost: 350 }],
      ["Rebuild from the rough export you sent the artist", 0.55, W("You rebuild it cleaner and the artist never notices the difference.", { skill: 1, stress: 2 }), W("The export was a voice memo. You can hear the TV in the background.", { stress: 3, H: -2 })],
      ["Borrow {producer}'s laptop and finish the vibe tonight", 0.7, W("He drives over a laptop and a speaker. You two finish it at dawn.", { fame: 1, rep: 1, stress: 2 }), W("His plugins are all missing. The beat sounds like a different song.", { stress: 3 })]
    ] },
    { t: "The Loop That Sings", l: "Eight bars in and your loop already sounds like a hit. Something about that guitar line.", min: 14, o: [
      ["Send a snippet to the {label} A&R tonight", 0.45, W("He replies in ten minutes asking for the full beat. Real interest.", { fame: 2, rep: 1, hype: 3 }), W("Seen at 2AM, silence after. You gave away your best idea for free.", { stress: 2, hype: -1 })],
      ["Build it into a full arrangement before anyone hears it", 0.8, W("Two hours later you have a finished record with an intro that kills.", { skill: 2, hype: 2 }), W("You over-build it and lose the spark from those first eight bars.", { stress: 2 })],
      ["Sell the loop to another producer and move on", 0.65, W("Quick flip, clean money. He turns it into something huge.", { money: 300, rep: 1 }), W("He sits on it for a year and it never comes out. Waste.", { money: 300, rep: -1 })]
    ] },
    { t: "The Sound Of Right Now", l: "Every record on your feed uses the same drum sound. You could copy it in ten minutes.", min: 14, o: [
      ["Copy the sound exactly and ride the wave", 0.55, W("The algorithm loves it. Two artists want that exact bounce.", { fame: 1, fol: 600, hype: 3 }), W("By the time you finish, the wave is over. You sound like last month.", { stress: 2, hype: -1 })],
      ["Take the trend and flip it into your own thing", 0.75, W("Familiar enough to hit, weird enough to stand out. That is your lane.", { skill: 2, rep: 2, ear: 1 }), W("The flip confuses everybody. Too weird for the wave, too trendy for your fans.", { rep: -1, stress: 1 })],
      ["Ignore it and make the opposite", 0.5, W("Nobody is doing what you are doing. A small crowd goes crazy for it.", { rep: 2, fol: 200 }), W("You drop a beat nobody asked for and it dies at forty plays.", { stress: 2, hype: -1 })]
    ] },
    { t: "Empty Project Syndrome", l: "Third day in a row. You open your DAW, stare at the grid, and close it.", min: 13, o: [
      ["Make a drums-only beat and stop judging it", 0.7, W("Three drum loops later one hits. You build the whole beat off it.", { skill: 1, stress: -2 }), W("Six drum loops, all lifeless. You close the laptop angrier.", { stress: 2 })],
      ["Go outside and record the city for textures", 0.6, W("Church bells, a truck, a train. That texture locks the beat together.", { skill: 1, ear: 1, hype: 1 }), W("Two hours of wind and traffic noise. Nothing usable.", { stress: 2 })],
      ["Pay {producer} to cook with you all night", 0.8, W("He brings two ideas and you two finish three beats by sunrise.", { money: -180, skill: 2, rep: 1 }), W("He spends the night on his phone and you do all the work.", { money: -180, stress: 3 }), { cost: 180 }]
    ] }
  ]);
  add("pro_sell", [
    { t: "New Prices, Dead Store", l: "You raised your prices last week. Views are up, sales are dead, and rent is close.", min: 16, o: [
      ["Hold the price and wait for the right buyer", 0.6, W("Ten days later a serious artist pays full without haggling.", { money: 450, rep: 1 }), W("A whole month with zero sales. That price tag is a joke now.", { stress: 4 })],
      ["Cut back to the old price and go for volume", 0.75, W("Orders stack up again and one young artist keeps coming back.", { money: 220, fol: 200 }), W("Same broke buyers, same small money. Nothing moved.", { money: 110, stress: 1 })],
      ["Turn it into a 3-for-2 pack so the raise feels small", 0.65, W("The pack sells out in a weekend and one buyer goes monthly.", { money: 600, cash: 200, rep: 1 }), W("Everybody buys the pack once and vanishes. Cheap beats, cheap loyalty.", { money: 280, stress: 1 })]
    ] },
    { t: "Nine Leases, One Beat", l: "Your best beat is leased nine times. One artist just found it on eight other pages.", min: 16, o: [
      ["Walk him through the lease rules and keep selling", 0.7, W("He calms down, drops his song, and it does numbers on his page.", { money: 120, rep: 1 }), W("He screenshots your prices and calls it a scam. The comments turn on you.", { rep: -2, fol: -120, stress: 2 })],
      ["Pull it from the store and offer him the exclusive", 0.55, W("He takes the exclusive and builds his whole rollout around it.", { money: 650, fame: 1, hype: 2 }), W("He says forget it and scraps his song. Those leases go quiet.", { stress: 2, hype: -2 })],
      ["Let him keep the lease and gift him the next beat", 0.8, W("Goodwill buys loyalty. He starts bringing his whole crew to you.", { rep: 1, fol: 150, hype: 1 }), W("He takes the free beat and never mentions your name again.", { stress: 1 })]
    ] },
    { t: "Exclusive Money, Lease Budget", l: "A hungry artist wants your best beat locked down exclusive. He has lease money and a lot of talk.", min: 16, o: [
      ["Sell him the lease and put the limits in writing", 0.8, W("Clean deal, no drama, and he raps his ass off on it.", { money: 90, rep: 1 }), W("He ignores the limits and presses physicals anyway. Headache.", { rep: -1, stress: 2 })],
      ["Hold the beat for the full exclusive price", (C) => (C.rep >= 1 ? 0.55 : 0.35), W("Two weeks later a label act pays the full exclusive price in one transfer.", { money: 900, rep: 2 }), W("He moves on, the beat sits, and the hype around him dies too.", { stress: 2, hype: -1 })],
      ["Give him the exclusive cheap for credit and a feature", 0.6, W("You are on the credits and his verse opens every show with your tag.", { fame: 2, rep: 2, money: 150 }), W("He blows up without you and the credit gets buried in the video notes.", { fame: -1, stress: 3 })]
    ] },
    { t: "Cold Pitch To The Camp", l: "A rising artist from {city} is dropping a tape and his manager's email is right there on the page.", o: [
      ["Send one beat and one line, keep it short", 0.5, W("He replies from his phone: send three more. You are in the conversation.", { fame: 1, fol: 200, hype: 2 }), W("No reply, no read receipt. Your beat sits in a full inbox.", { stress: 2 })],
      ["Build a custom pack with his name tagged in it", 0.7, W("The manager plays it in the car with him and he picks two beats.", { fame: 2, money: 400, rep: 1 }), W("Two days of work, and the manager says it is not their sound.", { stress: 3 })],
      ["Pay {producer} to hand it to the manager in person", 0.75, W("He walks it straight into the room and the manager calls you that night.", { money: -200, fame: 2, hype: 3 }), W("The manager says thanks and you never hear a thing again.", { money: -200, stress: 2 }), { cost: 200 }]
    ] },
    { t: "The Lowball", l: "A kid with four thousand followers offers forty percent of your price and swears he will bring his whole hood.", o: [
      ["Hold your price and wish him luck", 0.65, W("He comes back two weeks later at full price. No hard feelings.", { money: 200, rep: 1 }), W("He posts about greedy producers. The comments pile on.", { rep: -1, fol: -80 })],
      ["Take the lowball to lock in a new client", 0.5, W("He actually delivers. Three more sales and a shout on his page.", { money: 80, fol: 250 }), W("He leaks it on every app and pays nothing more. Lesson learned.", { money: 80, rep: -1 })],
      ["Counter with a bulk deal at full price per beat", 0.7, W("He buys three instead of one. You both win on paper.", { money: 450, rep: 1 }), W("He says you are doing too much and disappears.", { stress: 1 })]
    ] },
    { t: "The Chargeback", l: "You delivered the files. An hour later the payment gets reversed and the buyer blocks you.", min: 16, o: [
      ["Open a dispute with the payment platform", 0.7, W("You send the delivery logs and win the case. Money comes back.", { money: 250, rep: 1 }), W("They side with the buyer. You got robbed and the platform charged you for it.", { stress: 3 })],
      ["Watermark everything and eat the loss", 0.85, W("You rebuild the store with watermarked previews. No more free files.", { skill: 1, rep: 1 }), W("You lose the sale and the beat still ends up on his page.", { hype: -1, stress: 2 })],
      ["Call him out publicly with the receipts", 0.4, W("The scene sees the proof and other producers back you up.", { rep: 2, fol: 300, hype: 2 }), W("It turns into a week of back and forth. You look petty in the end.", { rep: -2, stress: 4 })]
    ] },
    { t: "Blowing Up Without You", l: "Your beat is running up numbers under somebody else's video and your tag got cut out.", min: 15, o: [
      ["Comment the link and claim your credit", 0.45, W("The creator pins your comment and shouts you out on the next post.", { fame: 1, fol: 500, rep: 1 }), W("He deletes the comment and turns off replies. Fans think you are clout chasing.", { rep: -1, stress: 2 })],
      ["DM him politely and ask for a tag", 0.75, W("He adds your handle to the caption and sends you a few hundred followers.", { fol: 300, hype: 1 }), W("Left on read. The video keeps climbing with no name on it.", { hype: -1, stress: 1 })],
      ["File a claim through the platform", 0.6, W("They pull the audio and he pays to license it properly. Clean money.", { money: 350, rep: 1 }), W("The claim gets rejected and the video lives on without you.", { stress: 3 })]
    ] }
  ]);
  add("pro_session", [
    { t: "No Show, Paid Room", l: "The room is booked and paid for four hours. The artist is not answering his phone.", min: 16, o: [
      ["Bill him for the room and send the invoice", 0.6, W("He pays, apologizes, and shows up early next time.", { money: 150, rep: 1 }), W("He blocks you. You ate the room and he tells people you are a shark.", { stress: 3, rep: -1 })],
      ["Use the four hours for yourself", 0.8, W("You finish two beats and one of them is a problem. Nothing wasted.", { skill: 2, hype: 1 }), W("You scroll for three hours and make one loop. Nothing.", { stress: 2 })],
      ["Call another artist and fill the slot", 0.7, W("He runs over in twenty minutes and cuts the best verse of the month.", { fame: 1, rep: 1, money: 200 }), W("He brings three friends and the session turns into a hangout.", { stress: 2 })]
    ] },
    { t: "Change It All", l: "The artist wants to cut the drums, slow it down, and add a guitar. Basically a different song.", o: [
      ["Revert to the version he loved two hours ago", 0.55, W("He hears it again and remembers why he came. We are back.", { rep: 1, skill: 1 }), W("He is done with it now. Everything sounds wrong to him.", { stress: 3 })],
      ["Do every change he asks for", 0.45, W("The new direction is strange, but it actually sounds like him.", { skill: 1, fame: 1 }), W("The beat loses everything that made it work. He blames you.", { rep: -1, stress: 3 })],
      ["Make two versions and let him choose", 0.8, W("He picks the hybrid and the room goes quiet on the first play.", { skill: 2, rep: 1, hype: 1 }), W("He wants a third version and the night is gone.", { stress: 3 })]
    ] },
    { t: "Let Him Cook?", l: "He is going somewhere weird in the booth. Not where you pictured it, but there is something there.", o: [
      ["Let him run, don't say a word", 0.65, W("Take twelve is the one. He found something you never would have built.", { skill: 2, hype: 2 }), W("Two hours of mumbling and one messy take. The night is gone.", { stress: 2 })],
      ["Direct him line by line", 0.55, W("He hits every pocket you asked for and the vocal is tight.", { rep: 1, skill: 1 }), W("He tenses up and sounds like a robot reading your notes.", { stress: 2, H: -2 })],
      ["Remix his idea into the beat under him", 0.6, W("You flip his melody into the beat and it becomes the hook.", { skill: 2, ear: 2, hype: 2 }), W("The beat fights his vocal and the whole take is unusable.", { stress: 2 })]
    ] },
    { t: "The Crew Knows Better", l: "His boys in the corner keep saying the beat is trash. He is starting to believe them.", o: [
      ["Play the version they haven't heard yet", 0.7, W("The room flips. Now they are all nodding like they made it.", { rep: 1, hype: 2 }), W("They shrug and go back to their phones. He wants a new beat.", { stress: 2 })],
      ["Ask him directly if he feels it", 0.8, W("He tells the truth: he loves it, he is just nervous. You keep it.", { rep: 2, H: 2 }), W("He admits he is not sure and the night gets strange.", { stress: 2 })],
      ["Kill the beat and pull out the next one", 0.5, W("The next one is harder and they all jump on it instantly.", { skill: 1, fame: 1 }), W("They hate that one too. Nothing is landing tonight.", { stress: 3, hype: -1 })]
    ] },
    { t: "4AM Take", l: "It is 4AM. He wants one more take. You are cooked and the room is booked till six.", min: 16, o: [
      ["Run it all night, sleep tomorrow", 0.55, W("Take thirty is the one. His voice is scratchy and it sounds perfect.", { skill: 2, fame: 1, stress: 3 }), W("His voice goes and the take is unusable. Hours wasted.", { stress: 4, H: -3 })],
      ["Wrap it and pay for one extra hour tomorrow", 0.8, W("Fresh voices, clean take in twenty minutes. Smart move.", { money: -80, rep: 1 }), W("He doesn't show tomorrow and the extra hour burns.", { money: -80, stress: 2 }), { cost: 80 }],
      ["Send him home and keep the beat for another artist", 0.6, W("He sleeps on it and calls back begging for the beat. Leverage.", { rep: 2, hype: 1 }), W("He takes it personal and posts about fake producers.", { rep: -2, fol: -100 })]
    ] },
    { t: "Better Than You Thought", l: "The artist you almost didn't book just sang something that made the whole room stop.", o: [
      ["Keep rolling and get three songs out of him", 0.65, W("Three keepers in one night. You schedule the whole project.", { skill: 1, money: 500, rep: 2 }), W("He burns out after the first song and leaves early.", { stress: 2 })],
      ["Stop and send the voice memo to {label} right now", 0.5, W("They reply in an hour: who is this? You are in business.", { fame: 2, rep: 2, money: 300 }), W("They pass, and now the artist thinks you are using him.", { rep: -1, stress: 2 })],
      ["Stay quiet, mix it clean, let him own the moment", 0.8, W("He hears the mix and trusts you with everything after this.", { rep: 2, H: 2, hype: 1 }), W("He thinks the mix is flat and takes it somewhere else.", { stress: 2 })]
    ] },
    { t: "The Engineer With Opinions", l: "An engineer from a bigger studio drops by and starts touching your mix without asking.", min: 15, o: [
      ["Let him mix the session and watch", 0.7, W("He fixes the low end in ten minutes. You just learned a real trick.", { skill: 2, ear: 1, gear: 1 }), W("He buries your drums under his chain and the artist loves his version.", { rep: -1, stress: 3 })],
      ["Split the session: he takes vocals, you keep the beat", 0.8, W("Clean division, clean result. You two plan a session next month.", { rep: 1, skill: 1, money: 100 }), W("You two argue about one clap for an hour and get nothing done.", { stress: 3 })],
      ["Take back the desk and finish it yourself", 0.55, W("You push the mix over the line and the artist notices you held the room.", { rep: 2, skill: 1 }), W("You over-cook it and now it sounds worse than his version.", { rep: -1, stress: 2 })]
    ] }
  ]);
  add("pro_network", [
    { t: "Camp Night", l: "A writing camp is running downtown. Five rooms, no invitation with your name on it.", min: 16, o: [
      ["Walk in and join the biggest room", 0.45, W("You drop a beat mid-session and the room keeps it. You are in.", { fame: 2, rep: 2, hype: 2 }), W("The room goes cold and the door guy walks you out.", { rep: -2, stress: 3 })],
      ["Find the quiet room and work with the unknown writer", 0.75, W("Two hours later you have the best song of the camp. People notice.", { skill: 2, rep: 1, fol: 200 }), W("He is not ready and the room eats your whole night.", { stress: 2 })],
      ["Stay home and send beats to the camp email", 0.6, W("They pick one and pay the sync rate without a single meeting.", { money: 400, rep: 1 }), W("No answer. You watched the camp happen on other people's stories.", { hype: -1, stress: 1 })]
    ] },
    { t: "One Way To {city}", l: "Your whole scene is tapped. {city} has the rooms, the money and the artists.", min: 17, o: [
      ["Spend your savings on two weeks there", 0.55, W("Two weeks, four sessions, one manager who actually answers now.", { money: -800, fame: 2, rep: 2 }), W("Two weeks of couch surfing and one weak session. Savings gone.", { money: -800, stress: 4 }), { cost: 800 }],
      ["Stay local and grind online", 0.7, W("You build a real following without leaving the block. Steady.", { fol: 600, rep: 1, ear: 1 }), W("You plateau hard. Same people, same room, same beats.", { stress: 2 })],
      ["Drive up for one day and one meeting", 0.65, W("He hears two beats and books you for a session next month.", { money: -120, rep: 1, hype: 2 }), W("Traffic eats the day and the meeting gets pushed twice.", { money: -120, stress: 4 }), { cost: 120 }]
    ] },
    { t: "Dinner With The A&R", l: "An A&R from {agency} invites you to dinner. He has not heard one beat yet.", min: 16, o: [
      ["Talk numbers and ask what they need right now", 0.65, W("He opens a brief for a new project and asks for three beats by Monday.", { cash: 800, rep: 1 }), W("He thinks you are pushing too hard and keeps it short.", { rep: -1, stress: 2 })],
      ["Listen, be cool, don't pitch", 0.8, W("He remembers you as the easy one and calls you first next month.", { rep: 2, fame: 1 }), W("Polite and forgettable. He never calls.", { stress: 1 })],
      ["Play him the beat off your phone at the table", 0.5, W("He leans in, asks you to send it, and follows up that week.", { fame: 1, rep: 1, hype: 2 }), W("The table goes awkward. He says he will check it and doesn't.", { rep: -1, stress: 2 })]
    ] },
    { t: "DM To A Big One", l: "The artist you have been studying all year just opened his DMs. Your thumb is hovering.", min: 14, o: [
      ["Send one line and one beat", 0.4, W("He replies with a flame and a date. You are suddenly in the room.", { fame: 3, rep: 2, hype: 3 }), W("No reply, and the message sits there forever. Seen at least.", { stress: 2 })],
      ["Send a custom pack built around his last project", 0.6, W("He plays it on stream and gives your page a shout.", { fame: 2, fol: 800, hype: 2 }), W("He says it sounds like his old stuff, and he is past that.", { stress: 3 })],
      ["Get a friend of a friend to hand it to his engineer", 0.7, W("The engineer loads it up, he hears it, and the hook stays in his head.", { fame: 1, rep: 1, hype: 2 }), W("Your friend never passes it on. The favor dies in the chat.", { stress: 1 })]
    ] },
    { t: "Nobody Knows Your Name", l: "You walk into a listening party and not one person turns around.", min: 17, o: [
      ["Pass out a beat link to everybody in reach", 0.5, W("Two of them actually play it and one books you for a session.", { fol: 200, rep: 1, money: 150 }), W("Everyone takes the card, nobody opens it. You look thirsty.", { rep: -1, stress: 2 })],
      ["Find one person and have a real conversation", 0.8, W("One good talk beats twenty cards. She runs the whole roster.", { rep: 2, fame: 1, hype: 1 }), W("He is drunk and forgets your name by the door.", { stress: 1 })],
      ["Post the night and leave early", 0.35, W("The clip gets shared in a producer group and a big name DMs you.", { fol: 400, fame: 1 }), W("You look like a tourist in your own scene. The clip flops.", { rep: -1, stress: 1 })]
    ] },
    { t: "The Mentor Wants A Cut", l: "{producer} offers to put you under his wing. His price: twenty percent of everything you make for a year.", min: 16, o: [
      ["Take the deal, learn everything", 0.75, W("He walks you into rooms you could not reach alone. Worth the cut.", { money: -500, skill: 2, fame: 2, rep: 2 }), W("He takes his cut and gives you a group chat and no real work.", { money: -500, stress: 4 }), { cost: 500 }],
      ["Counter with ten percent on one project", 0.6, W("He respects the push and takes the smaller cut. Cleaner deal.", { money: -200, rep: 2, skill: 1 }), W("He laughs and moves on to the next kid in line.", { money: -200, rep: -1, stress: 2 }), { cost: 200 }],
      ["Thank him and stay independent", 0.7, W("You keep your beats and build slower, but everything is yours.", { rep: 1, skill: 1, fol: 150 }), W("Six months later the kid he picked is in every room and you are not.", { stress: 3, hype: -1 })]
    ] }
  ]);
  add("pro_split", [
    { t: "Who Made The Drums", l: "The song is out. The credits say written by him and produced by somebody else. Your drum pattern is all over it.", min: 16, o: [
      ["Email him and the label asking for a correction", 0.6, W("They fix the credits on the next update and send an apology.", { rep: 2, cash: 200 }), W("Two weeks of silence, then a lawyer letter telling you to drop it.", { stress: 4, rep: -1 })],
      ["Post the project file with the timestamp", 0.45, W("The proof is undeniable. The scene backs you and the credits get fixed.", { rep: 3, fol: 400, hype: 2 }), W("It turns into a public war he wins with a bigger audience.", { rep: -2, stress: 4 })],
      ["Leave it and use it as leverage on the next placement", 0.7, W("He owes you one and puts you on a record that actually pays.", { money: 600, rep: 1 }), W("He never calls again and the credit stays wrong forever.", { stress: 2 })]
    ] },
    { t: "Paid In Clout", l: "A name bigger than yours wants your beat. He says the exposure is payment enough.", min: 16, o: [
      ["Give it for the placement and take the public credit", 0.55, W("It does millions and your page fills with new buyers.", { fame: 3, fol: 2000, rep: 2 }), W("The song flops, your name is tiny in the notes, and you got nothing.", { fame: -1, stress: 3 })],
      ["Hold the beat until there is a number on paper", (C) => (C.rep >= 2 ? 0.6 : 0.4), W("His manager folds and sends a real offer with a real number.", { money: 900, rep: 2 }), W("He moves to another producer and the beat stays in your folder.", { stress: 2, hype: -1 })],
      ["Trade it for a feature on his next single", 0.45, W("The feature lands and his fans stream your page all week.", { fame: 2, fol: 1500, hype: 2 }), W("The feature never drops and your beat is already out with his name on it.", { stress: 3, rep: -1 })]
    ] },
    { t: "Papers On The Table", l: "A small label slides a six-page deal across the table and tells you it is standard.", min: 18, o: [
      ["Sign it tonight, it is a step up", 0.45, W("The advance clears and the deal actually is standard. Lucky.", { money: 1200, cash: 500, rep: 1 }), W("Buried on page four: they own everything for ten years.", { stress: 5, rep: -1 })],
      ["Take it home and read every line", 0.85, W("You catch a clause that takes your publishing and they remove it.", { rep: 2, cash: 300 }), W("They pull the offer while you read. Another producer signs instead.", { stress: 3 })],
      ["Pay a lawyer to look at it first", 0.9, W("She rewrites two pages and the deal triples in your favor.", { money: -400, cash: 800, rep: 2 }), W("The lawyer finds nothing wrong and takes your money anyway.", { money: -400, stress: 2 }), { cost: 400 }]
    ] },
    { t: "Ask For Points", l: "You produced the record. They offer a flat fee and no backend. The song sounds like a hit.", o: [
      ["Take the flat fee and walk", 0.8, W("Money in hand, no risk. It pays rent this month.", { money: 700, stress: -2 }), W("The song blows up and you watch the splits from the sideline.", { stress: 3, hype: -1 })],
      ["Ask for two points on the backend", 0.55, W("They agree. The record does numbers and the points turn into real money.", { cash: 1500, rep: 2 }), W("They refuse and the offer gets pulled off the table entirely.", { stress: 3 })],
      ["Ask for one point plus a credit on the artwork", 0.75, W("Small ask, easy yes. Your name is on every upload.", { cash: 600, fame: 1, rep: 2 }), W("They say the artwork was already approved. Point only.", { cash: 300, stress: 1 })]
    ] },
    { t: "The Ghost In The Room", l: "A writer wants cash for the hook, no credit, no paper. The artist doesn't even know he exists.", min: 16, o: [
      ["Pay him under the table and keep it quiet", 0.5, W("The hook is a monster and the record is clean on paper.", { money: -300, hype: 3 }), W("He comes back six months later demanding more or he talks to the artist.", { money: -300, stress: 4 }), { cost: 300 }],
      ["Insist on a split sheet with his name on it", 0.8, W("He signs, everyone is clean, and the artist respects you for it.", { rep: 2, skill: 1 }), W("He refuses and takes the hook to a bigger room.", { stress: 2 })],
      ["Tell the artist about the arrangement", 0.65, W("The artist wants to pay him direct. You look professional.", { rep: 2, money: 100 }), W("The artist gets uncomfortable and kills the song.", { stress: 2 })]
    ] },
    { t: "Handshake Or Contract", l: "A manager hands you a deal written on a napkin. A lawyer costs money and takes two weeks.", min: 17, o: [
      ["Hire the lawyer and do it right", 0.85, W("The contract holds and she spots a fee that would have eaten your cut.", { money: -350, rep: 2, cash: 400 }), W("Lawyer fees, two weeks lost, and the manager moves on.", { money: -350, stress: 3 }), { cost: 350 }],
      ["Take the napkin deal and trust the vibe", 0.6, W("It works out and the manager becomes a real ally.", { money: 500, rep: 1 }), W("He owes you six months of splits and says the napkin was a draft.", { stress: 4, rep: -1 })],
      ["Use a free template contract and send it back", 0.7, W("He signs it and the terms are actually fair.", { money: 250, rep: 1 }), W("He says you are doing too much and cancels the meeting.", { stress: 2 })]
    ] }
  ]);
})();
