/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
// Vampire expansion events — part C: blood curse events and cult events.
(() => {
  const E = (id, req, title, lead, opts) => ({ id, req, title, lead, opts });
  const ev = [];
  ev.push(
    // ------------------------------------------------------------------ Feeble Blood (3)
    E("fb01", "curse:Feeble Blood", "The Weak Blood", "Your cursed blood struggles to hold its power. Every trick takes more out of you than it should.", [
      ["Drink deeper to compensate", "You find a strong donor and drink more than usual. The weakness fades for a while.", "You drink too much and make a mess. People notice the pale figure and the blood.", { p: 0.62, s: { e: [8, 14], ha: 2 }, f: { n: [5, 9], ha: -3 } }],
      ["Hunt for rare blood", "You track down rare blood that compensates for your curse. It works, but costs a lot.", "The rare blood is a scam. You lose money and still feel weak.", { p: 0.58, s: { e: [12, 18], m: -500 }, f: { m: -500, ha: -3 } }],
      ["Rest and recover", "You take it easy for a few months. The weakness eases with rest.", "The weakness does not ease. You waste the year feeling drained.", { p: 0.65, s: { ha: 3, e: 4 }, f: { ha: -3, e: -3 } }],
    ]),
    E("fb02", "curse:Feeble Blood", "The Blood Dealer's Offer", "A blood dealer offers a tonic that can temporarily lift your curse's weakness. It is expensive.", [
      ["Buy the tonic", "The tonic works. For a few months your powers feel normal again.", "The tonic is fake. You waste a lot of money and feel just as weak.", { p: 0.6, s: { e: [10, 16], bl: 2, m: -700 }, f: { m: -700, ha: -3 } }],
      ["Make your own tonic", "You brew a tonic from old recipes. It is not perfect, but it helps.", "Your brew is poison and you spend a week in bed.", { p: 0.55, s: { e: [6, 12], m: -200 }, f: { m: -200, h: -7 } }],
      ["Refuse", "You keep your money. The weakness stays.", "The dealer finds another buyer and your weakness stays just as it is.", { p: 0.7, s: { ha: 1 }, f: { ha: -2 } }],
    ]),
    E("fb03", "curse:Feeble Blood", "The Blood Donor", "A healthy donor offers blood that might strengthen your weak bloodline. They want a favour in return.", [
      ["Accept the offer", "The donor's blood is strong and clean. You feel your weakness lift a little.", "The favour turns out to be dangerous. You end up in a fight with hunters.", { p: 0.6, s: { e: [12, 18], bl: 2 }, f: { h: -7, n: [5, 9] } }],
      ["Pay them instead", "You pay for the blood and avoid the favour. Clean deal.", "The donor takes the money and gives you blood that is barely worth drinking.", { p: 0.65, s: { e: [8, 14], m: -400 }, f: { m: -400, ha: -2 } }],
      ["Decline", "You keep to yourself. The weakness remains, but so does your pride.", "The donor is offended and tells other donors not to help you.", { p: 0.7, s: { ha: 1 }, f: { n: [2, 5] } }],
    ]),

    // ------------------------------------------------------------------ Cold-Blooded (3)
    E("cb01", "curse:Cold-Blooded", "The Cold Goodbye", "Your curse makes every relationship colder. A close friend says you have changed and stops calling.", [
      ["Reach out first", "You push past the cold and call them. They are surprised and happy. The friendship survives.", "Your call is stiff and distant. They hear it and stop calling for good.", { p: 0.6, s: { ha: 5, n: -2 }, f: { ha: -5 } }],
      ["Let them go", "You let the friendship fade. It is easier not to care.", "You find yourself alone more than ever. The loneliness bites.", { p: 0.68, s: { ha: -2, n: 1 }, f: { ha: -4 } }],
      ["Buy them a gift", "A surprise gift warms them up. They laugh and forgive your cold streak.", "They see the gift as guilt money and grow even more distant.", { p: 0.65, s: { m: -200, ha: 4 }, f: { m: -200, ha: -3 } }],
    ]),
    E("cb02", "curse:Cold-Blooded", "The Family Dinner", "Your family complains that you never hug them anymore. They feel like they have lost you.", [
      ["Force a hug", "It is awkward at first, but then it is warm. Your family is relieved.", "Your skin is so cold that your mother flinches. The moment becomes painful.", { p: 0.65, s: { ha: 5, n: -1 }, f: { ha: -4 } }],
      ["Explain your condition", "You tell them you have a condition that makes you cold and distant. They try to understand.", "They do not understand and think you are making excuses.", { p: 0.62, s: { ha: 3, n: -1 }, f: { ha: -4, n: 2 } }],
      ["Avoid the dinner", "You make an excuse and stay home. Easier than the hurt.", "Your family gives up inviting you. The silence is heavy.", { p: 0.65, s: { ha: -2 }, f: { ha: -5 } }],
    ]),
    E("cb03", "curse:Cold-Blooded", "The Warm Hands", "A kind stranger takes your hand and says you have the coldest hands they have ever felt.", [
      ["Tell a joke about it", "You laugh about poor circulation and the stranger laughs too. A nice human moment.", "The stranger pulls away quickly and avoids you for the rest of the night.", { p: 0.72, s: { ha: 4, n: -1 }, f: { ha: -2 } }],
      ["Warm your hands", "You buy gloves and a hot drink. The stranger finds it charming.", "The hot drink does nothing for your cold skin. The stranger notices and looks worried.", { p: 0.68, s: { ha: 3 }, f: { ha: -2, n: 1 } }],
      ["Pull away", "You hide your hands in your pockets and step back.", "The stranger thinks you are rude and tells their friends about the cold weirdo.", { p: 0.68, s: { ha: -1 }, f: { n: [2, 5] } }],
    ]),

    // ------------------------------------------------------------------ Bloodlust (3)
    E("bl01", "curse:Bloodlust", "The Burning Thirst", "Your Bloodlust curse is burning through your Essence faster than ever. You feel hungry all the time.", [
      ["Hunt twice as much", "You hunt harder than ever and keep your Essence full. The thirst is held back.", "You hunt recklessly and leave a trail of witnesses. The city starts to notice.", { p: 0.6, s: { e: [12, 18], ha: 2 }, f: { e: 4, n: [7, 12] } }],
      ["Buy blood from the black market", "You spend a fortune on bags of blood and keep the thirst at bay.", "The blood is old and spoiled. You waste the money and end up sick.", { p: 0.62, s: { e: [12, 20], m: -600 }, f: { m: -600, h: -5 } }],
      ["Endure it", "You grit your teeth and ignore the thirst. It hurts, but you do not draw attention.", "The thirst wins and you attack someone in public.", { p: 0.55, s: { ha: -2, n: -1 }, f: { n: [8, 13], ha: -4 } }],
    ]),
    E("bl02", "curse:Bloodlust", "The Blood Auction", "A black market auction is selling rare blood. You are tempted to spend everything you have.", [
      ["Bid on the best blood", "You win a crate of rare blood. You drink well for months.", "You get into a bidding war and pay far too much for blood you could have found anywhere.", { p: 0.6, s: { e: [18, 28], m: -800 }, f: { m: -1500, ha: -3 } }],
      ["Steal the blood", "You sneak into the auction house and steal a crate. The guards never see you.", "The auction house has silver traps. You escape with just one bottle.", { p: 0.58, s: { e: [16, 24], n: 3 }, f: { e: 5, h: -6, n: [4, 7] } }],
      ["Leave empty-handed", "You walk away from the auction. It is not worth the risk.", "Your thirst gets worse on the way home. You end up attacking a stranger.", { p: 0.7, s: { ha: 1 }, f: { n: [6, 10], ha: -3 } }],
    ]),
    E("bl03", "curse:Bloodlust", "The Blood Moon Feast", "Your Bloodlust is screaming at you during a blood moon. There is a feast nearby.", [
      ["Feast until full", "You drink until the burning stops for the first time in months. It is heavenly.", "You lose control and start a frenzy at the feast. People are hurt.", { p: 0.6, s: { e: [16, 24], ha: 4 }, f: { e: [10, 16], n: [7, 12], ha: -3 } }],
      ["Feed in moderation", "You take a bowl of blood and stop. Your control is stronger than the curse.", "One bowl is not enough. The thirst demands more and you give in.", { p: 0.58, s: { e: [8, 14], ha: 2 }, f: { e: [12, 18], n: [5, 9] } }],
      ["Skip the feast", "You stay away from the feast and try to sleep. The thirst scratches at your throat.", "You cannot stand it and raid the kitchen at midnight.", { p: 0.62, s: { ha: -2, e: -3 }, f: { e: 5, n: [5, 9], ha: -3 } }],
    ]),

    // ------------------------------------------------------------------ Marked Soul (3)
    E("ms01", "curse:Marked Soul", "The Hunter's Map", "A hunter has circled your neighbourhood on a map. Your soul is marked and they know exactly where you are.", [
      ["Move house", "You move to a new place across town. The hunters lose your trail.", "You move into a building that is also on their map. You packed for nothing.", { p: 0.65, s: { m: -400, n: -5 }, f: { m: -400, n: [3, 6] } }],
      ["Lay a false trail", "You plant clues leading to an abandoned building across town. The hunters waste weeks.", "The hunters see through the false trail and come back even more determined.", { p: 0.6, s: { n: -4, ha: 2 }, f: { n: [5, 9] } }],
      ["Stay and prepare", "You fortify your home and set traps. If hunters come, you will be ready.", "The hunters come in force and you barely escape out the back.", { p: 0.6, s: { n: -2, ha: 2, bl: 1 }, f: { h: -9, n: [5, 9] } }],
    ]),
    E("ms02", "curse:Marked Soul", "The Hunter's Informant", "Someone in your circle is feeding information to the hunters. Your mark makes it easy to find you.", [
      ["Find the informant", "You track down the informant and scare them so badly they leave town.", "You accuse the wrong person and the real informant escapes.", { p: 0.6, s: { n: -5, ha: 3 }, f: { n: [5, 9], ha: -3 } }],
      ["Feed the hunters false info", "You use the informant to send the hunters on a wild goose chase across the state.", "The hunters realize the info is false and double down on tracking you.", { p: 0.6, s: { n: -4, bl: 1 }, f: { n: [7, 12] } }],
      ["Cut ties and vanish", "You disappear from your old life for a few months. The hunters lose interest.", "The hunters catch up to you at your new hideout and a fight breaks out.", { p: 0.62, s: { n: -5, ha: -2 }, f: { h: -10, n: [5, 9] } }],
    ]),
    E("ms03", "curse:Marked Soul", "The Holy Trap", "Hunters have set up a holy trap at a crossroads you use every night. Your marked soul drew them here.", [
      ["Disarm it carefully", "You remove the trap with gloved hands. The hunters will have to try again.", "The trap releases a flash of holy light and burns your face.", { p: 0.58, s: { bl: 2, n: -3 }, f: { h: -8, n: [4, 8] } }],
      ["Spring it from a distance", "You throw a stone into the trap and watch it spark harmlessly. You take a different route.", "The stone rolls back toward you and triggers the trap at your feet.", { p: 0.65, s: { n: -2, ha: 2 }, f: { h: -7, n: [4, 8] } }],
      ["Walk through it", "You push through the holy trap with sheer will. Your cursed soul resists the light.", "The trap hurts more than you expected and you collapse on the other side.", { p: 0.5, s: { bl: 3, n: -2, ha: 3 }, f: { h: -11, n: [5, 9] } }],
    ]),

    // ------------------------------------------------------------------ Weak Thrall (3)
    E("wt01", "curse:Weak Thrall", "The Resistible Glare", "You try to hypnotize a stranger, but your Weak Thrall curse makes your eyes feel muddy and unfocused.", [
      ["Try harder", "You pour more Essence into the look and they finally go under. It leaves you tired.", "The stranger laughs and walks away, calling you a weirdo.", { p: 0.58, s: { e: -5, bl: 1 }, f: { n: [4, 8], ha: -2 } }],
      ["Use words instead", "You charm them with conversation rather than hypnosis. It works better than the stare.", "Your awkwardness makes them uncomfortable and they leave quickly.", { p: 0.65, s: { ha: 3, n: -1 }, f: { n: [3, 7] } }],
      ["Pick an easier target", "You find someone tired and weak-willed. The hypnosis works on them.", "Even the easy target shrugs off your hypnosis. You are having a bad night.", { p: 0.6, s: { e: [4, 8], bl: 1 }, f: { ha: -2, n: 2 } }],
    ]),
    E("wt02", "curse:Weak Thrall", "The Strong-Minded Monk", "You cross paths with a monk whose mind is like iron. Your curse cannot touch him, but he cannot see what you are either.", [
      ["Leave him be", "You walk past the monk without a word. He nods peacefully. No problem.", "He senses something dark and follows you for blocks, praying loudly.", { p: 0.72, s: { ha: 2 }, f: { n: [4, 7], ha: -2 } }],
      ["Try to hypnotize him anyway", "You pour everything into it and break through. The monk's eyes go blank. A powerful thrall.", "The monk's mind snaps back and slams your own mind. You get a blinding headache.", { p: 0.45, s: { bl: 3, ward: 1, e: -6 }, f: { h: -7, ha: -4 } }],
      ["Befriend him", "You talk to him about faith and the night. He is a kind man and you part as strange friends.", "He sees through your curiosity and quietly warns his monastery about a pale stranger.", { p: 0.62, s: { ha: 4, n: -2 }, f: { n: [3, 6] } }],
    ]),
    E("wt03", "curse:Weak Thrall", "The Failed Hypnotist", "You are forced to hypnotize someone in a hurry, but your Weak Thrall curse has other plans.", [
      ["Improvise a distraction", "A crash and a shout and the target runs the other way. No hypnosis needed.", "Your distraction draws more attention and a crowd surrounds you.", { p: 0.65, s: { n: -2, ha: 1 }, f: { n: [5, 9] } }],
      ["Use brute force", "You grab the target and drag them into the dark. Not subtle, but it works.", "The target screams and a passerby calls the police.", { p: 0.6, s: { e: [6, 10], n: 3 }, f: { n: [6, 10], h: -4 } }],
      ["Abandon the plan", "You slip away before anyone notices you were even there.", "The plan falls apart and the people involved remember the pale stranger who ran.", { p: 0.65, s: { ha: -1, n: -1 }, f: { n: [4, 8] } }],
    ]),

    // ------------------------------------------------------------------ Sunbound (3)
    E("su01", "curse:Sunbound", "The Curtain Gap", "The sun is streaming through a gap in your curtains. Your Sunbound curse makes your skin itch and smoke.", [
      ["Patch the gap", "You tape blackout fabric over the gap. The burning stops and you sleep in peace.", "The tape fails halfway through the day and you wake up with a red burn on your arm.", { p: 0.68, s: { ha: 3, bl: 1 }, f: { h: -6, ha: -2 } }],
      ["Move your coffin", "You drag your coffin to the darkest corner of the basement. Safe.", "You are too tired to move it and spend the day curled in pain.", { p: 0.62, s: { ha: 2 }, f: { h: -7, ha: -3 } }],
      ["Wait for sunset", "You hide under the blankets and wait for the sun to go down.", "The blanket slips and the sun finds your foot. It hurts all night.", { p: 0.65, s: { ha: 1 }, f: { h: -5, ha: -2 } }],
    ]),
    E("su02", "curse:Sunbound", "The Daytime Errand", "You have to be somewhere during the day, and your Sunbound curse makes it dangerous.", [
      ["Cover up completely", "Hood, gloves, sunglasses and a big umbrella. You make it there and back with only a little sting.", "The clouds break and the sun burns through your hood. You flee with smoking shoulders.", { p: 0.58, s: { ha: 2, n: 1 }, f: { h: -8, n: [3, 6] } }],
      ["Send someone else", "You pay a thrall or a friend to run the errand for you.", "The person you send gets it wrong and the whole plan falls apart.", { p: 0.68, s: { m: -150, ha: 3 }, f: { m: -150, ha: -2 } }],
      ["Go at night instead", "You wait for sunset and do the errand at night. No burning, just a bit late.", "The place closes at sunset and you miss your chance.", { p: 0.68, s: { ha: 2 }, f: { ha: -3, n: 1 } }],
    ]),
    E("su03", "curse:Sunbound", "The Sunrise Witness", "You are caught outside as the sun starts to rise. A stranger is watching you from a window.", [
      ["Dive into the sewer", "You jump into a sewer grate and disappear. The stranger thinks they imagined it.", "The grate is jammed and you have to run for cover in full view of the street.", { p: 0.6, s: { n: -2, ha: 1 }, f: { h: -7, n: [5, 9] } }],
      ["Ask the stranger for help", "You scream that you have a severe sun allergy. They let you in and you wait out the day.", "They take one look at your smoking skin and slam the window shut.", { p: 0.58, s: { ha: 4, n: -1 }, f: { h: -8, n: [3, 6] } }],
      ["Run for home", "You sprint the whole way and dive through your front door with seconds to spare.", "You do not make it. You collapse on your doorstep and crawl in with burns.", { p: 0.55, s: { ha: 2 }, f: { h: -10, ha: -3 } }],
    ]),

    // ------------------------------------------------------------------ Sanguine Addiction (3)
    E("sa01", "curse:Sanguine Addiction", "The Cravings", "Your Sanguine Addiction is acting up. You need blood now, and you do not care where it comes from.", [
      ["Hunt immediately", "You find a victim and drink deeply. The craving eases and you feel human again.", "You hunt recklessly and leave a mess. People notice.", { p: 0.65, s: { e: [12, 18], ha: 3 }, f: { e: 5, n: [6, 10], ha: -3 } }],
      ["Try to ignore it", "You clench your jaw and push through the craving. It takes all you have.", "The craving consumes you and you attack the nearest person.", { p: 0.55, s: { bl: 1, ha: -2 }, f: { n: [7, 12], ha: -4 } }],
      ["Find a blood bag", "You break into a clinic and steal a bag. The craving stops.", "The clinic has a guard and an alarm. You escape empty-handed.", { p: 0.6, s: { e: [10, 16], n: 3 }, f: { n: [6, 10], h: -4 } }],
    ]),
    E("sa02", "curse:Sanguine Addiction", "The Support Group", "You find a support group for people with unusual appetites. It seems almost too good to be true.", [
      ["Join the group", "You meet others like you and they share ways to cope. The addiction becomes manageable.", "The group is a hunter trap. You escape through a window.", { p: 0.58, s: { ha: 5, bl: 2, e: 6 }, f: { h: -9, n: [5, 9] } }],
      ["Observe from afar", "You watch the group from the shadows and learn their tricks without exposing yourself.", "Someone spots you watching and reports a stalker to the police.", { p: 0.68, s: { bl: 2, ha: 3 }, f: { n: [4, 8] } }],
      ["Skip it", "You do not need a group. You can handle this alone.", "The loneliness makes the cravings worse. You feed recklessly.", { p: 0.68, s: { ha: -1 }, f: { n: [5, 9], ha: -3 } }],
    ]),
    E("sa03", "curse:Sanguine Addiction", "The Dealer's Temptation", "A dealer offers a new blood substitute that claims to cure your addiction. It is suspiciously cheap.", [
      ["Try the substitute", "The substitute works. Your cravings dull for a while and you save money on hunting.", "The substitute is a drug that makes you sick and more addicted. You are in a bad way.", { p: 0.55, s: { ha: 4, e: 5, m: -150 }, f: { m: -150, h: -8, ha: -4 } }],
      ["Buy the recipe instead", "The dealer sells you the recipe instead of the product. You can make it yourself.", "The recipe is a fake. You waste money on ingredients that do nothing.", { p: 0.58, s: { m: -500, bl: 2, ha: 3 }, f: { m: -500, ha: -3 } }],
      ["Arrest the dealer", "You tip off the police and the dealer is arrested. Your competition is gone.", "The dealer is connected and sends someone after you.", { p: 0.6, s: { n: -3, ha: 2 }, f: { n: [5, 9], h: -4 } }],
    ]),

    // ------------------------------------------------------------------ Beast Within (3)
    E("bw01", "curse:Beast Within", "The Beast Stirs", "You growl at a waiter and your eyes flash red. The whole restaurant goes quiet.", [
      ["Apologize and leave", "You apologize and leave a big tip. The restaurant relaxes and forgets the pale man's growl.", "You apologize but your voice comes out as a snarl. A child starts crying.", { p: 0.68, s: { m: -100, ha: 2, n: 1 }, f: { n: [5, 9], ha: -3 } }],
      ["Blame a medical episode", "You pretend to have a seizure and the staff fuss over you. No one suspects the beast.", "Your act is unconvincing and a nurse in the crowd starts asking pointed questions.", { p: 0.65, s: { ha: 2, n: -1 }, f: { n: [4, 8] } }],
      ["Lean into it", "You growl louder and the whole place clears out. Free meal, ruined reputation.", "Someone calls the police and you have to flee before they arrive.", { p: 0.55, s: { e: [8, 14], n: 4 }, f: { n: [7, 12] } }],
    ]),
    E("bw02", "curse:Beast Within", "The Full Moon", "The full moon has your Beast Within pacing under your skin. You feel the change coming.", [
      ["Lock yourself in", "You lock yourself in the basement and ride out the night. It is hard, but no one is hurt.", "You break the lock in your rage and spend the night running wild in the woods.", { p: 0.6, s: { ha: 2, bl: 1 }, f: { h: -5, n: [6, 10] } }],
      ["Run with it", "You go into the woods and let the beast out. You wake up covered in leaves and feeling free.", "You wake up near a farm and the farmer is not happy. The police get a report of a wild animal.", { p: 0.58, s: { bl: 2, ha: 5, e: 5 }, f: { n: [6, 10], h: -4 } }],
      ["Channel it into a hunt", "You turn the beast's energy toward a hunt. It is violent, but focused.", "The beast takes over and you lose control of the hunt.", { p: 0.62, s: { e: [12, 18], bl: 2 }, f: { e: 4, n: [7, 12] } }],
    ]),
    E("bw03", "curse:Beast Within", "The Beast's Bargain", "The beast inside you offers a deal: let it out for one night and it will leave you in peace for a year.", [
      ["Accept the bargain", "You let the beast out for one night. It runs wild in the woods and leaves you in peace for a year.", "The beast takes more than one night. You lose two weeks and wake up with blood under your nails.", { p: 0.52, s: { bl: 3, ha: 4, e: 8 }, f: { n: [8, 13], h: -5, ha: -4 } }],
      ["Refuse the bargain", "You fight the beast down. It retreats, grumbling, and you keep control.", "The beast fights back and you black out for a few hours.", { p: 0.6, s: { ha: 3, bl: 2 }, f: { n: [6, 10], h: -4 } }],
      ["Try to tame it", "You spend months working with the beast. You start to understand each other.", "The beast does not want to be tamed. It lashes out and leaves you shaken.", { p: 0.5, s: { bl: 3, ward: 1, ha: 4 }, f: { ha: -5, n: [4, 8] } }],
    ]),

    // ------------------------------------------------------------------ Cult events (25)
    E("c01", "cult", "The Empty Chair", "One of your communards has not come out of their room in days. The other followers are whispering.", [
      ["Check on them", "You find them meditating in the dark, smiling. They come back to the group calm and devoted.", "You find them packing their bags. They leave the commune and take two followers with them.", { p: 0.65, s: { cl: 3, cf: 1 }, f: { cf: -2, cl: -3 } }],
      ["Announce a new rule", "You declare that quiet reflection is a sign of doubt. The followers fall in line.", "The followers think the rule is cruel and their loyalty drops.", { p: 0.6, s: { cl: 4, cf: 1 }, f: { cl: -5 } }],
      ["Ignore them", "You let them be. After a week they come back on their own, a little embarrassed.", "Their silence spreads. Two more followers stop attending ceremonies.", { p: 0.7, s: { cl: 1 }, f: { cl: -4, cf: -1 } }],
    ]),
    E("c02", "cult", "The Tithe Shortfall", "This year's tithes came in short. The commune has bills to pay and the followers say they are broke.", [
      ["Demand more from the Adepts", "The Adepts contribute extra and the commune stays afloat.", "The Adepts feel used and their loyalty drops sharply.", { p: 0.62, s: { m: [300, 900], cl: 1 }, f: { cl: -5, m: -100 } }],
      ["Cut expenses", "You cut back on food and candles. The commune is lean but stable.", "The followers complain about the poor conditions and some drift away.", { p: 0.65, s: { m: 200, cl: -1 }, f: { cf: -2, cl: -3 } }],
      ["Pay from your own pocket", "You cover the shortfall personally and the followers admire your sacrifice.", "You cover the shortfall and the followers expect it every year now.", { p: 0.7, s: { m: -400, cl: 5 }, f: { m: -400, cl: 2, cf: 1 } }],
    ]),
    E("c03", "cult", "The Local Newspaper", "A local reporter wants to write a story about your commune. The tone could go either way.", [
      ["Give them a glowing tour", "The story paints your commune as a peaceful community. New followers arrive within weeks.", "The reporter finds something strange during the tour and writes a critical piece.", { p: 0.62, s: { cf: [2, 5], cl: 2 }, f: { cf: -2, cl: -3 } }],
      ["Refuse and shut the gates", "You turn the reporter away. The commune stays private.", "The reporter writes a story saying the commune has something to hide.", { p: 0.65, s: { cl: 1 }, f: { cl: -2, cf: -1, m: -100 } }],
      ["Offer an exclusive interview", "You charm the reporter personally and the story is glowing. Your reputation grows.", "Your charm slips and you say something strange on the record.", { p: 0.6, s: { cf: [3, 6], cl: 3, m: [0, 300] }, f: { cf: -3, cl: -2 } }],
    ]),
    E("c04", "cult", "The Runaway Teen", "A teenager has run away from home and wants to join the commune. Their parents are looking for them.", [
      ["Take them in", "The teen becomes a devoted follower and their energy lifts the whole group.", "The parents find the commune and call the police. The commune faces a scandal.", { p: 0.55, s: { cf: 1, cl: 3 }, f: { cf: -1, cl: -4, m: -300 } }],
      ["Send them home", "You walk the teen home yourself. The parents are relieved and the commune's reputation grows.", "The teen is furious and tells everyone you rejected them.", { p: 0.7, s: { cl: 2, cf: 1 }, f: { cl: -2 } }],
      ["Let them stay one night", "The teen sleeps on a couch and goes home in the morning. A kindness, no strings.", "The teen refuses to leave and the parents threaten legal action.", { p: 0.62, s: { cl: 1 }, f: { cl: -3, m: -250 } }],
    ]),
    E("c05", "cult", "The Faith Healer", "A traveling faith healer visits your town and starts steering people away from your commune.", [
      ["Out-preaching him", "You hold a bigger, louder ceremony. The crowd stays with you.", "He out-preaches you and takes a chunk of your potential followers.", { p: 0.6, s: { cl: 3, cf: 2 }, f: { cf: -2, cl: -2 } }],
      ["Invite him to a debate", "You challenge him publicly. The debate draws a crowd and your followers are impressed.", "He wins the debate hands down and your followers start doubting you.", { p: 0.55, s: { cl: 4, cf: 2, m: 100 }, f: { cl: -4, cf: -1 } }],
      ["Ignore him", "You focus on your own commune. He leaves town after a few weeks.", "The faith healer's followers start harassing your commune.", { p: 0.68, s: { cl: 1 }, f: { cl: -3, cf: -1 } }],
    ]),
    E("c06", "cult", "The Broken Rule", "A communard broke a core doctrine and everyone saw it. The followers are waiting for your response.", [
      ["Punish them harshly", "The commune sees that the rules are real. Loyalty holds, but the punished follower is broken.", "The followers think the punishment is too cruel and some pack their bags.", { p: 0.6, s: { cl: 4, cf: 0 }, f: { cl: -5, cf: -2 } }],
      ["Forgive them", "You show mercy. The communard is grateful and the followers see a kind leader.", "The followers see your forgiveness as weakness and start breaking rules too.", { p: 0.62, s: { cl: 3, cm: 3 }, f: { cl: -3, cf: -1 } }],
      ["Make them an example through a lesson", "You turn the mistake into a ceremony about imperfection. The commune learns something.", "The ceremony goes poorly and the follower leaves in disgust.", { p: 0.58, s: { cl: 4, cf: 1 }, f: { cl: -3, cf: -1 } }],
    ]),
    E("c07", "cult", "The Rich Donor", "A wealthy widow wants to donate a large sum to the commune. She has questions about its beliefs.", [
      ["Answer her questions", "She is satisfied and donates generously. The commune's coffers swell.", "She does not like the answers and walks away with her money.", { p: 0.6, s: { m: [600, 2000], cf: 1 }, f: { cl: -1 } }],
      ["Offer her a special role", "She becomes a patron with a ceremonial title. She feels important and pays well.", "The other followers resent her special treatment.", { p: 0.62, s: { m: [800, 2500], cl: 1 }, f: { m: [300, 800], cl: -3 } }],
      ["Refuse the money", "You refuse the donation to keep the commune pure. Some followers respect it.", "The followers think you are foolish for turning down money.", { p: 0.68, s: { cl: 3 }, f: { cl: -3 } }],
    ]),
    E("c08", "cult", "The Hunger Strike", "Three followers are refusing to eat until you change a commune rule they hate.", [
      ["Let them starve", "The others see that defiance does not work. The strike ends after a few days.", "One of the strikers collapses and has to be rushed to hospital. The commune is shaken.", { p: 0.58, s: { cl: 3 }, f: { cl: -4, cf: -2, m: -200 } }],
      ["Negotiate", "You agree to change the rule. The strikers celebrate and the commune feels fairer.", "The rest of the commune thinks the strikers now run the place and challenges your authority.", { p: 0.65, s: { cl: 3, cf: 1 }, f: { cl: -3 } }],
      ["Expel them", "You throw the strikers out. The commune is smaller but unified.", "The strikers spread bad stories about the commune around town.", { p: 0.6, s: { cl: 2, cf: -3 }, f: { cf: -2, cl: -3 } }],
    ]),
    E("c09", "cult", "The Festival Invitation", "The town has invited your commune to participate in the annual festival. The public will see you.", [
      ["Join the festival", "Your followers put on a beautiful ceremony. New people join and donations roll in.", "Your followers clash with some locals and the festival ends in shouting.", { p: 0.6, s: { cf: [2, 5], cl: 2, m: [100, 500] }, f: { cf: -1, cl: -2, m: -100 } }],
      ["Refuse and hold your own festival", "Your private festival is exclusive and the followers love it.", "Your festival is small and some followers complain about missing the town event.", { p: 0.65, s: { cl: 4, cf: 1 }, f: { cl: -2, cf: -1 } }],
      ["Send a small group", "A few followers represent the commune politely. A low-risk compromise.", "The small group is overwhelmed by the crowd and returns shaken.", { p: 0.68, s: { cf: 1, cl: 1 }, f: { cl: -1 } }],
    ]),
    E("c10", "cult", "The Doubting Communard", "A long-time communard says they no longer believe in your vision. They want to leave and they want their belongings back.", [
      ["Let them leave in peace", "They leave quietly and the rest of the commune respects your calm.", "They leave and start telling outsiders stories about the commune.", { p: 0.65, s: { cl: 2, cf: -1 }, f: { cl: -2, cf: -2 } }],
      ["Try to bring them back", "You spend the night talking to them. They rediscover their faith and stay.", "They reject your words and leave angrier than before.", { p: 0.55, s: { cl: 4, cf: 0 }, f: { cf: -2, cl: -2 } }],
      ["Refuse to return their belongings", "You keep the commune's property. The other followers see a firm leader.", "The ex-member goes to the police and the commune gets a reputation for being controlling.", { p: 0.6, s: { m: [100, 400], cl: 2 }, f: { cf: -2, cl: -3, m: -300 } }],
    ]),
    E("c11", "cult", "The Miracle Claim", "A follower claims to have been healed at your ceremony. Word is spreading fast.", [
      ["Embrace the story", "The story grows and people come from far away. Your commune becomes famous.", "The story is exposed as false and the commune loses credibility.", { p: 0.6, s: { cf: [3, 6], cl: 2 }, f: { cf: -3, cl: -3 } }],
      ["Investigate the claim", "You find the truth and present it honestly. The commune becomes known for honesty.", "The investigation upsets the follower, who leaves the commune.", { p: 0.65, s: { cl: 3, cf: 1 }, f: { cl: -2, cf: -1 } }],
      ["Stay quiet", "You neither confirm nor deny it. The rumours continue but no one blames you.", "Rumours fill the silence and your followers start asking why you will not speak.", { p: 0.7, s: { cl: 0 }, f: { cl: -3, cf: -1 } }],
    ]),
    E("c12", "cult", "The Commune's Children", "Two followers have had a baby inside the commune. The other followers are excited but the parents are worried.", [
      ["Organize a welcoming ceremony", "The ceremony brings the commune together and the parents feel supported.", "The ceremony is too long and the baby cries through the whole thing.", { p: 0.68, s: { cl: 4, cf: 1 }, f: { cl: -1 } }],
      ["Ask the parents to contribute more", "The parents contribute extra money and the commune is stronger.", "The parents feel exploited and talk about leaving.", { p: 0.6, s: { m: [200, 600], cl: 1 }, f: { cl: -4, cf: -1 } }],
      ["Help with childcare", "You set up a small nursery and the whole commune joins in.", "The nursery is underfunded and the parents complain.", { p: 0.65, s: { cl: 3, cf: 1 }, f: { cl: -2 } }],
    ]),
    E("c13", "cult", "The Rival Commune", "A rival commune has opened nearby and is spreading rumors about yours.", [
      ["Challenge them to a public contest", "Your commune wins the contest and the townspeople flock to you.", "You lose the contest and the rival gains followers.", { p: 0.58, s: { cf: [3, 6], cl: 3 }, f: { cf: -3, cl: -2 } }],
      ["Offer a merger", "You propose combining the communes. Their leader agrees to be your second in command.", "They reject the offer and mock you publicly.", { p: 0.55, s: { cf: [4, 8], cl: 2 }, f: { cl: -2, cf: -1 } }],
      ["Sabotage them", "You send someone to spread rumors about the rival commune. Their followers leave.", "Your sabotage is traced back to your commune and the town turns against you.", { p: 0.55, s: { cf: [2, 5], cl: 1 }, f: { cf: -3, cl: -4, m: -200 } }],
    ]),
    E("c14", "cult", "The Radio Interview", "A local radio station wants to interview you live about the commune. Anything could happen.", [
      ["Do the interview", "You charm the listeners and tickets to your retreat are suddenly in demand.", "A listener calls in and traps you in an embarrassing contradiction.", { p: 0.6, s: { cf: [2, 5], m: [200, 600], cl: 2 }, f: { cf: -2, cl: -3 } }],
      ["Send a follower instead", "A follower gives a sincere interview and the audience loves their honesty.", "The follower says something bizarre on air and the host has to cut to a commercial.", { p: 0.62, s: { cf: [1, 4], cl: 2 }, f: { cf: -1, cl: -2 } }],
      ["Decline", "You stay off the air and keep the commune mysterious.", "The host spends the hour speculating wildly about your commune.", { p: 0.68, s: { cl: 1 }, f: { cl: -2 } }],
    ]),
    E("c15", "cult", "The Health Inspector", "A health inspector shows up at the commune. The old buildings are not up to code.", [
      ["Bribe the inspector", "The inspector writes a glowing report and the commune stays open.", "The inspector is honest and reports the bribe. The commune is under investigation.", { p: 0.58, s: { m: -300, cl: 2 }, f: { m: -300, cf: -2, cl: -3 } }],
      ["Do the repairs", "You spend money fixing the roofs and plumbing. The commune is safer and warmer.", "The repairs cost more than expected and the commune runs out of money.", { p: 0.65, s: { m: -500, cl: 3, cf: 1 }, f: { m: -700, cl: -1 } }],
      ["Delay the inspection", "You postpone the inspection with paperwork and the commune stays open for now.", "The inspector gets suspicious of the delays and returns with a warrant.", { p: 0.62, s: { cl: 1 }, f: { cl: -3, cf: -1, m: -300 } }],
    ]),
    E("c16", "cult", "The Pilgrimage Idea", "A follower suggests a pilgrimage to a sacred site in the mountains. It could deepen their faith or cost a fortune.", [
      ["Organize the pilgrimage", "The journey is hard but the followers come back closer than ever.", "The pilgrimage is a disaster. The bus breaks down and everyone blames you.", { p: 0.58, s: { cl: 5, cf: 2, m: -300 }, f: { m: -500, cl: -3 } }],
      ["Do a local pilgrimage", "You hold the pilgrimage in a nearby forest. It is cheap and beautiful.", "It rains the whole day and the followers come home muddy and grumpy.", { p: 0.65, s: { cl: 3, cf: 1, m: -100 }, f: { cl: -1 } }],
      ["Reject the idea", "You tell the follower to focus on the commune instead.", "The follower is disappointed and tells others you never listen.", { p: 0.68, s: { cl: 1 }, f: { cl: -2 } }],
    ]),
    E("c17", "cult", "The Apostate Returns", "A former follower who left years ago shows up wanting to come back. The current followers are suspicious of them.", [
      ["Welcome them back", "The apostate is grateful and works harder than anyone. Their return is a powerful symbol.", "The apostate steals from the commune and disappears in the night.", { p: 0.58, s: { cf: 1, cl: 4 }, f: { cf: -1, cl: -2, m: -300 } }],
      ["Make them prove their loyalty", "They complete a hard trial and earn their place back.", "They refuse the trial and leave again, spreading more rumors.", { p: 0.6, s: { cl: 3, cf: 1 }, f: { cl: -1 } }],
      ["Turn them away", "You refuse to let them back in. The commune stays stable and unified.", "The apostate tells the press you run a controlling group.", { p: 0.68, s: { cl: 2 }, f: { cl: -2, cf: -1 } }],
    ]),
    E("c18", "cult", "The Legal Notice", "A lawyer's letter arrives: a neighbour is suing the commune for noise and disruption.", [
      ["Settle out of court", "You pay the neighbour and they drop the suit. The commune returns to peace.", "The settlement costs more than you expected and the commune's budget is strained.", { p: 0.65, s: { m: -400, cl: 1 }, f: { m: -700, cl: -2 } }],
      ["Fight the lawsuit", "You win the case and the commune's reputation grows among the locals.", "You lose and have to pay damages and costs.", { p: 0.55, s: { cl: 3, cf: 1 }, f: { m: -800, cl: -2 } }],
      ["Invite the neighbour to a ceremony", "The neighbour is charmed and drops the suit, even joining a few events.", "The neighbour is not charmed and records the ceremony as evidence.", { p: 0.58, s: { cl: 2, cf: 1 }, f: { cl: -2, m: -300 } }],
    ]),
    E("c19", "cult", "The Secret Donor", "An anonymous donor leaves a box of cash on the commune's doorstep with a note: 'For the children of the light.'", [
      ["Accept the money", "The commune has a very good year thanks to the gift.", "The money is marked and the police trace it to a bank robbery.", { p: 0.68, s: { m: [600, 1800], cl: 2 }, f: { m: -200, cl: -2 } }],
      ["Try to find the donor", "You track the donor down to a wealthy recluse who becomes a loyal patron.", "The donor does not want to be found and stops donating.", { p: 0.58, s: { m: [400, 1200], cf: 1, cl: 2 }, f: { cl: -1 } }],
      ["Give it to charity", "The commune donates the cash to the poor. The town loves you for it.", "The commune needed that money and the followers are unhappy.", { p: 0.62, s: { cl: 4, cf: 2 }, f: { cl: -2, m: -100 } }],
    ]),
    E("c20", "cult", "The Chosen One", "A young follower claims to have had a vision naming them as your successor. The others are divided.", [
      ["Endorse the claim", "You name them as your apprentice. The followers are excited about the future.", "The other followers are angry and a split forms in the commune.", { p: 0.58, s: { cl: 3, cf: 1 }, f: { cl: -4, cf: -1 } }],
      ["Deny the claim", "You say there is only one leader. The commune stays unified under you.", "The young follower leaves with a small group of supporters.", { p: 0.65, s: { cl: 3 }, f: { cl: -2, cf: -1 } }],
      ["Test the claim", "You set them a hard task to prove their vision. They fail and the matter is closed.", "They succeed spectacularly and the followers start looking at them instead of you.", { p: 0.6, s: { cl: 2, cf: 0 }, f: { cl: -2, cf: 1 } }],
    ]),
    E("c21", "cult", "The Public Ceremony", "You are holding a big public ceremony. Someone has threatened to disrupt it.", [
      ["Increase security", "Your followers form a friendly barrier and the ceremony goes off without a hitch.", "The extra security scares away visitors and the ceremony is poorly attended.", { p: 0.65, s: { cl: 3, cf: 1, m: [100, 300] }, f: { cf: -1, cl: -1 } }],
      ["Change the location", "You move the ceremony to a private spot. The troublemakers cannot find you.", "The new location is smaller and less impressive.", { p: 0.62, s: { cl: 2, cf: 1 }, f: { cf: -1 } }],
      ["Ignore the threat", "You go ahead as planned and nothing happens. The followers admire your bravery.", "The disruptors show up and turn the ceremony into chaos.", { p: 0.58, s: { cl: 4, cf: 1 }, f: { cl: -3, cf: -2 } }],
    ]),
    E("c22", "cult", "The Fasting Miracle", "During a communal fast, a follower claims to have seen a light in the sky. The whole commune is buzzing.", [
      ["Declare it a sign", "The commune celebrates the sign and your followers' faith deepens.", "Skeptics in town call it a mass hallucination and mock your commune.", { p: 0.62, s: { cl: 5, cf: 2 }, f: { cl: -1, cf: -1 } }],
      ["Ask everyone to share their visions", "The sharing circle is moving and brings the commune closer together.", "The stories become wild and contradictory, and some followers start to doubt.", { p: 0.65, s: { cl: 3, cf: 1 }, f: { cl: -2 } }],
      ["End the fast early", "You end the fast to keep everyone healthy. The followers appreciate the care.", "Some followers feel the fast was supposed to last longer and are disappointed.", { p: 0.68, s: { cl: 2 }, f: { cl: -1 } }],
    ]),
    E("c23", "cult", "The Commune Wedding", "Two followers want to get married in the commune. Their families are coming and they are not believers.", [
      ["Host the wedding", "The wedding is beautiful and the families are moved. Some even start attending events.", "The families are uncomfortable with the commune's rituals and leave early.", { p: 0.6, s: { cf: [1, 4], cl: 3, m: [100, 300] }, f: { cl: -1, cf: -1 } }],
      ["Make it a believers-only ceremony", "The wedding is intimate and sacred. The couple are deeply grateful.", "The families are insulted at being excluded.", { p: 0.65, s: { cl: 4, cm: 3 }, f: { cl: -2, cf: -1 } }],
      ["Suggest a commune betrothal instead", "The couple adopts the commune's betrothal custom. The followers are delighted.", "The couple just wanted a normal wedding and feel pressured.", { p: 0.58, s: { cl: 3, cf: 1 }, f: { cl: -2, cm: -3 } }],
    ]),
    E("c24", "cult", "The Power Outage", "A storm has knocked out the power and water to the commune. The followers are cold and hungry.", [
      ["Rally everyone together", "You turn the blackout into a candlelit gathering. The commune feels strong and united.", "The cold and hunger cause arguments and some followers threaten to leave.", { p: 0.62, s: { cl: 4, cf: 1, m: -100 }, f: { cl: -3, cf: -1 } }],
      ["Buy generators and supplies", "You spend money on generators and food. The commune is comfortable again.", "The stores are sold out and you pay a fortune for a few supplies.", { p: 0.65, s: { m: -300, cl: 3 }, f: { m: -500, cl: 1 } }],
      ["Send followers home", "You tell the followers to stay with family until the power returns. A practical choice.", "Some followers never come back after returning home.", { p: 0.65, s: { cl: 1, cf: -1 }, f: { cf: -3, cl: -2 } }],
    ]),
    E("c25", "cult", "The Anniversary", "It is the anniversary of your commune's founding. The followers want a celebration to remember.", [
      ["Throw a grand celebration", "The celebration is unforgettable. Followers bring friends and the commune grows.", "The celebration is expensive and a small fire in the kitchen ruins the night.", { p: 0.62, s: { cf: [2, 5], cl: 3, m: -200 }, f: { m: -300, cl: -2 } }],
      ["Hold a quiet ceremony", "The quiet ceremony is moving and your followers feel appreciated.", "The followers expected more and seem a little disappointed.", { p: 0.68, s: { cl: 3 }, f: { cl: -1 } }],
      ["Announce a new vision", "You announce a bold new direction for the commune. The followers are energized.", "The vision is vague and the followers are confused about what it means.", { p: 0.58, s: { cl: 4, cf: 2 }, f: { cl: -2 } }],
    ]),
  );
  window.VAMPIRE_EVENTS = (window.VAMPIRE_EVENTS || []).concat(ev);
})();
