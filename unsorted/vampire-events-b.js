/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
// Vampire expansion events — part B: bloodline events and active power events.
(() => {
  const E = (id, req, title, lead, opts) => ({ id, req, title, lead, opts });
  const ev = [];
  ev.push(
    // ------------------------------------------------------------------ Strigoi (7)
    E("s01", "bl:strigoi", "The Strigoi Feast", "Your pack of Strigoi cousins drags you to a forest feast. The smell of fresh blood is overwhelming.", [
      ["Join the feast", "You drink until your vision swims. The pack accepts you as one of their own.", "You lose control and the feast turns into a massacre. People will notice the missing hikers.", { p: 0.7, s: { e: [16, 26], bl: 2, ha: 5 }, f: { e: [10, 18], n: [8, 14], h: -3 } }],
      ["Watch and learn", "You sit back and watch how the elders hunt. You learn a lot about patience and power.", "The pack thinks you are weak and mocks you. Your place in the pack suffers.", { p: 0.75, s: { bl: 2, n: -2 }, f: { ha: -4, n: 3 } }],
      ["Challenge the pack leader", "You beat the leader in a brutal fight. The pack looks at you with new respect.", "The leader breaks your arm and leaves you in the mud. You crawl home humiliated.", { p: 0.55, s: { bl: 3, ha: 5, n: -1 }, f: { h: -10, ha: -4 } }],
    ]),
    E("s02", "bl:strigoi", "The Rage Inside", "You feel the Strigoi rage rising over something small. A stranger bumped into you at the market.", [
      ["Walk away", "You breathe through the rage and keep walking. A small victory over the beast.", "The rage wins for a moment and you put a stranger through a market stall.", { p: 0.65, s: { ha: 3, bl: 1 }, f: { n: [6, 10], ha: -3, h: -2 } }],
      ["Let it out in a fight", "You pick a fight with a local tough guy and win. The rage settles and the crowd cheers.", "You pick the wrong fight. The guy has friends and they beat you bloody.", { p: 0.6, s: { e: [4, 8], ha: 4, bl: 1 }, f: { h: -8, n: [3, 6] } }],
      ["Channel it into the hunt", "You use the rage to hunt. Your prey never sees you coming.", "You hunt too recklessly and leave blood where everyone can see it.", { p: 0.7, s: { e: [12, 20], bl: 2 }, f: { e: [6, 10], n: [6, 10] } }],
    ]),
    E("s03", "bl:strigoi", "A Rival Strigoi", "Another Strigoi has been hunting in your territory and leaving the bodies where people can find them.", [
      ["Fight them for the territory", "You win the fight and make the rival leave the city. Your territory is yours.", "The rival is older and stronger. You escape with deep wounds and a new enemy.", { p: 0.55, s: { bl: 3, n: -3, ha: 4 }, f: { h: -11, n: [4, 8] } }],
      ["Share the territory", "You both hunt the city and cover for each other. A strange and violent partnership.", "The rival takes more than their share and leaves you with the scraps.", { p: 0.65, s: { e: [6, 12], ha: 2 }, f: { ha: -3, e: -3 } }],
      ["Report them to the Council", "The Council sends hunters after the rogue Strigoi. Your territory is safe again.", "The Council dislikes informers. Your reputation among other vampires drops.", { p: 0.6, s: { n: -4, ha: 3 }, f: { n: [4, 8], ha: -3 } }],
    ]),
    E("s04", "bl:strigoi", "The Blood Games", "The local Strigoi chapter is holding a fighting tournament. The prize is a jar of ancient blood.", [
      ["Enter the tournament", "You fight through every round and win. The ancient blood tastes like lightning.", "You lose in the second round to a monster of a vampire and wake up in a ditch.", { p: 0.55, s: { e: [20, 30], bl: 3, ha: 5 }, f: { h: -9, e: -4 } }],
      ["Bet on yourself", "You bet on another fighter and win a pile of money.", "Your fighter throws the match and you lose everything you bet.", { p: 0.6, s: { m: [500, 2000] }, f: { m: -600, ha: -3 } }],
      ["Skip the games", "You stay out of the violence. It is not your kind of fun.", "The winner drinks the ancient blood and becomes far stronger than you. He remembers who skipped.", { p: 0.7, s: { ha: 1 }, f: { n: 3, bl: -1 } }],
    ]),
    E("s05", "bl:strigoi", "The Mortal Pack", "A group of hunters has mistaken you for a lone vampire and is closing in. A Strigoi pack offers to help for a price.", [
      ["Accept the pack's help", "The pack ambushes the hunters and tears them apart. They only ask for a favour later.", "The pack's help is a trap. They wanted the hunters' attention on you so they could rob a bank.", { p: 0.65, s: { n: -6, bl: 2 }, f: { n: [6, 10], h: -4 } }],
      ["Lead the hunters into the pack", "You steer the hunters toward the pack's den. Let them fight each other.", "The hunters realize the trick and turn back to you, angrier than before.", { p: 0.6, s: { n: -4, ha: 3 }, f: { h: -8, n: [5, 9] } }],
      ["Handle them yourself", "You take the hunters on alone and win. The pack hears about it and respects you.", "There are too many of them. You escape bleeding and your pride is hurt.", { p: 0.5, s: { n: -5, bl: 2, ha: 4 }, f: { h: -10, n: [5, 9] } }],
    ]),
    E("s06", "bl:strigoi", "The Hunger Moon", "The old Strigoi believe that a vampire who feasts under the hunger moon gains great power. The moon rises tonight.", [
      ["Feast under the moon", "You hunt all night under the huge moon and drink more than ever. Something ancient wakes in your blood.", "The hunger moon drives you insane with appetite. You hunt until dawn and barely escape the sun.", { p: 0.6, s: { e: [20, 30], bl: 3 }, f: { e: [8, 14], n: [8, 13], h: -5 } }],
      ["Perform the old ritual", "You paint your face with blood and chant the old words. The pack's ancestors seem to approve.", "The ritual is nonsense and you look ridiculous. The other Strigoi laugh at you.", { p: 0.55, s: { bl: 3, ward: 1, ha: 3 }, f: { ha: -4, n: 2 } }],
      ["Stay inside", "You ignore the superstition and spend a quiet night indoors.", "The pack sees your absence as weakness and starts looking for a new leader.", { p: 0.75, s: { ha: 2 }, f: { n: [3, 7], ha: -2 } }],
    ]),
    E("s07", "bl:strigoi", "The Blood Debt", "A Strigoi you saved long ago calls in a blood debt. They need you to help them destroy a rival's nest.", [
      ["Honour the debt", "You help raid the nest. The rival is destroyed and your pack's territory doubles.", "The raid goes bad. You lose friends and gain nothing but scars.", { p: 0.6, s: { e: [12, 20], bl: 2, n: -2, ha: 4 }, f: { h: -10, n: [5, 9] } }],
      ["Refuse the debt", "You tell them you are done with old debts. They leave, disappointed.", "They call in the debt in front of the whole pack. Your honour is questioned.", { p: 0.7, s: { ha: 1 }, f: { n: [4, 8], ha: -3 } }],
      ["Negotiate a new price", "You get them to pay you for your help. Business over blood.", "The pack sees you as greedy and turns on you.", { p: 0.65, s: { m: [600, 2000], bl: 1 }, f: { n: [4, 8], ha: -3 } }],
    ]),

    // ------------------------------------------------------------------ Moroi (7)
    E("m01", "bl:moroi", "The Hidden Library", "You find a hidden library of vampire lore under the city. A Moroi scholar welcomes you in.", [
      ["Study the old books", "You spend weeks reading about the old magic. Your control over your powers sharpens.", "The books are cursed with a warding spell that gives you migraines for a month.", { p: 0.7, s: { bl: 3, ha: 3 }, f: { h: -5, ha: -3 } }],
      ["Borrow a book", "You slip one book into your coat and promise to return it. The scholar trusts you.", "The scholar catches you at the door and bans you from the library forever.", { p: 0.65, s: { bl: 2 }, f: { n: 2, ha: -2 } }],
      ["Ask for a teacher", "The scholar agrees to teach you. Your power grows under their patient guidance.", "The scholar is insulted by your request and says you are not worthy.", { p: 0.6, s: { bl: 3, ha: 5 }, f: { ha: -3 } }],
    ]),
    E("m02", "bl:moroi", "The Council Chamber", "You are invited to observe a Moroi council meeting. The politics are complicated and the snacks are rare blood.", [
      ["Make allies", "You charm two influential Moroi. They promise to support you in the future.", "You accidentally insult a powerful elder and he makes his dislike public.", { p: 0.65, s: { bl: 2, ha: 4, n: -2 }, f: { n: [4, 8], ha: -3 } }],
      ["Stay silent and observe", "You learn the names and schemes of every Moroi in the room. Valuable knowledge.", "The elders think you are a spy and have you watched.", { p: 0.7, s: { bl: 2, n: -1 }, f: { n: [4, 7], ha: -2 } }],
      ["Propose a bold plan", "The council is impressed with your ideas and gives you resources to make them real.", "The plan is laughed down and you leave humiliated.", { p: 0.55, s: { bl: 3, m: [300, 1200], ha: 4 }, f: { ha: -4, n: 2 } }],
    ]),
    E("m03", "bl:moroi", "The Blood Sorcery Trial", "The Moroi test their young in a blood sorcery trial. You must perform a spell before the elders.", [
      ["Attempt the grand spell", "The room fills with a crimson mist and the elders gasp in admiration. You pass with honours.", "The spell backfires and singes your eyebrows and the front row of elders.", { p: 0.55, s: { bl: 3, ha: 6, n: -2 }, f: { h: -7, ha: -4, n: 3 } }],
      ["Perform a simple illusion", "A clean, perfect illusion. It is not the grand spell, but it is well executed.", "Your simple spell goes wrong and you stand there with a floating, crooked teacup.", { p: 0.7, s: { bl: 2, ha: 3 }, f: { ha: -3 } }],
      ["Decline the trial", "You tell the elders you will not perform like a circus act. A bold move.", "The elders see your refusal as cowardice and mock you openly.", { p: 0.6, s: { ha: 2, bl: 1 }, f: { n: [3, 7], ha: -3 } }],
    ]),
    E("m04", "bl:moroi", "The Moroi Ball", "A masked ball for Moroi elites is being held in a mansion. The blood wine flows freely.", [
      ["Attend and network", "You charm half the room and leave with three invitations and two envelopes of cash.", "Your mask slips and a rival exposes you as low-born. The room laughs.", { p: 0.65, s: { m: [500, 1800], bl: 2, ha: 4 }, f: { n: [4, 8], ha: -3 } }],
      ["Feed on the guests", "A private room, a few drunk nobles and no memories left behind.", "One guest is a Hunter with a hidden blade. He cuts you before you leave.", { p: 0.6, s: { e: [14, 22], n: 2 }, f: { h: -8, n: [5, 9] } }],
      ["Steal the ledger", "The ball is a distraction. You slip into the study and take the Moroi financial ledger.", "The study is guarded by a blood-bound servant who raises the alarm.", { p: 0.6, s: { m: [1000, 3000], bl: 2, n: 4 }, f: { n: [6, 11], h: -4 } }],
    ]),
    E("m05", "bl:moroi", "A Scholar's Request", "A Moroi scholar asks for a sample of your blood for research. They promise it will help your bloodline.", [
      ["Give a small vial", "You hand over a few drops. The scholar gives you a potion that sharpens your powers.", "The scholar's experiment goes wrong and your blood is spilled on the floor. You feel weak for days.", { p: 0.7, s: { bl: 3, ha: 3 }, f: { e: -6, h: -4 } }],
      ["Trade for knowledge", "You swap blood for a lesson in Moroi sorcery. A fair trade.", "The scholar tracks you down later asking for more blood. He is persistent.", { p: 0.68, s: { bl: 3, e: -4, ha: 2 }, f: { ha: -3, h: -3 } }],
      ["Refuse", "You keep your blood to yourself. The scholar respects your caution.", "The scholar helps a rival instead. Your rival learns a trick that makes them stronger.", { p: 0.75, s: { ha: 1 }, f: { n: 3, bl: -1 } }],
    ]),
    E("m06", "bl:moroi", "The Astral Voyage", "A Moroi elder teaches you to project your mind onto the astral plane. Anything can happen there.", [
      ["Try the astral projection", "You drift above the city and see everything. You return with knowledge and power.", "You get lost in the astral plane and wake up three days later covered in sweat.", { p: 0.6, s: { bl: 3, ward: 1, ha: 4 }, f: { h: -8, ha: -4 } }],
      ["Explore the dreams of others", "You peek into the dreams of a powerful politician and learn his secrets.", "You enter the dream of a hunter and he senses your presence. He wakes up and starts hunting.", { p: 0.62, s: { m: [400, 1500], bl: 1, n: 2 }, f: { n: [6, 10], ha: -2 } }],
      ["Refuse the lesson", "You tell the elder you prefer solid ground. He shrugs.", "The elder thinks you lack imagination and stops offering lessons.", { p: 0.75, s: { ha: 1 }, f: { bl: 1, ha: -2 } }],
    ]),
    E("m07", "bl:moroi", "The Rival House", "A rival Moroi house is spreading lies about your bloodline. A war of words could become a real one.", [
      ["Spread better lies", "You start a rumour that the rival house is cursed. Their allies abandon them.", "Your lies are traced back to you. Now two houses hate you.", { p: 0.6, s: { bl: 2, ha: 3, n: -2 }, f: { n: [6, 10], ha: -3 } }],
      ["Challenge them to a duel of wits", "You outthink their champion in public. Their house is humiliated and loses status.", "Their champion is a master of riddles and you lose badly in front of everyone.", { p: 0.55, s: { bl: 3, ha: 5 }, f: { ha: -4, n: 3 } }],
      ["Offer a merger", "You propose an alliance. They accept because it is better than war.", "They see the offer as weakness and push harder.", { p: 0.6, s: { bl: 2, n: -3, ha: 2 }, f: { n: [5, 9], ha: -3 } }],
    ]),

    // ------------------------------------------------------------------ Dhampir (7)
    E("dh01", "bl:dhampir", "Sunrise Walk", "You wake up early and feel the sun on your skin without burning. Your dhampir blood lets you walk in the light for a little while.", [
      ["Take a morning walk", "You walk through the sunrise and feel alive for the first time in years. It is beautiful.", "The feeling fades faster than usual. You have to run home before the sun gets too strong.", { p: 0.72, s: { ha: 7, bl: 2 }, f: { h: -5, ha: -2 } }],
      ["Do something useful in daylight", "You use the morning to sort out errands nobody else can do. A small normal life.", "A neighbour sees you and asks why you are always so pale and never outside. Awkward.", { p: 0.7, s: { ha: 4, n: -2 }, f: { n: [3, 6], ha: -2 } }],
      ["Test your limits", "You stay out a little longer than safe. You learn exactly how much sun you can endure.", "You push too far and end up with second-degree burns on your hands.", { p: 0.6, s: { bl: 2, h: -2 }, f: { h: -8, ha: -3 } }],
    ]),
    E("dh02", "bl:dhampir", "The Half-Blood Bully", "A full vampire calls you a half-breed in front of others. The insult stings more than you want to admit.", [
      ["Fight back", "You lay the full vampire flat in a matter of seconds. Nobody insults you again.", "The full vampire is older and stronger. You end up on the ground.", { p: 0.58, s: { bl: 2, ha: 4, n: 4 }, f: { h: -8, ha: -4 } }],
      ["Laugh it off", "You laugh and walk away. Some of the younger vampires think you are weak, but others respect your calm.", "You bite your tongue and the anger stays with you for days.", { p: 0.72, s: { ha: 2, n: -1 }, f: { ha: -4 } }],
      ["Use your daylight edge", "You remind them that you can walk in the sun and they cannot. That shuts them up.", "They do not care about the sun and call you a half-blood again.", { p: 0.65, s: { ha: 3, bl: 1 }, f: { n: 2, ha: -2 } }],
    ]),
    E("dh03", "bl:dhampir", "The Hunter's Test", "A hunter group has captured a dhampir and is about to kill them. They are holding them in a barn.", [
      ["Rescue the dhampir", "You break into the barn and free them. They become a loyal ally and share their techniques with you.", "The barn is guarded better than you expected. You escape with wounds and the dhampir dies.", { p: 0.6, s: { bl: 2, ha: 5, e: -3 }, f: { h: -9, ha: -5, n: [4, 8] } }],
      ["Tip off the police", "The police raid the barn and the dhampir escapes in the chaos. They find you later and thank you.", "The hunters see you tip off the police and add you to their list.", { p: 0.68, s: { bl: 1, ha: 3, n: -2 }, f: { n: [5, 9] } }],
      ["Ignore it", "You walk away. Every dhampir makes their own luck.", "The dhampir dies and a hunter takes their fangs as a trophy. The sight haunts you.", { p: 0.72, s: { ha: -2 }, f: { ha: -4, n: 2 } }],
    ]),
    E("dh04", "bl:dhampir", "A Human Memory", "You remember your human family and the life you had before. It is a painful but important memory.", [
      ["Visit their graves", "You spend the night at the graves of your human family and leave flowers. A weight lifts from your chest.", "You find that one of them is still alive and remembers you. You are not sure what to do.", { p: 0.7, s: { ha: 6, bl: 2 }, f: { ha: -3, n: 2 } }],
      ["Write a letter to the past", "You write everything you never got to say and burn it under the moon. Catharsis.", "The wind catches the burning paper and sets a nearby bush on fire. You put it out but people notice.", { p: 0.72, s: { ha: 5, bl: 1 }, f: { n: [3, 6], ha: -2 } }],
      ["Push the memory away", "You lock the memories in a box in your mind. Some wounds should stay closed.", "The memories leak into your dreams and you wake up hungry and sad.", { p: 0.7, s: { ha: 1 }, f: { ha: -4, e: -2 } }],
    ]),
    E("dh05", "bl:dhampir", "The Day Job", "A dhampir-friendly group offers you a day job that respects your half-vampire nature. Good pay, daylight hours.", [
      ["Take the job", "You work with other strange people in the day. The money is good and you feel useful.", "The job turns out to be a front for a hunter group. You leave fast.", { p: 0.65, s: { m: [600, 2000], ha: 4, bl: 1 }, f: { h: -7, n: [5, 9] } }],
      ["Negotiate night shifts", "They are surprised but agree. You work alone at night and nobody watches your pale face.", "They refuse and tell other employers you are difficult. You lose the opportunity.", { p: 0.7, s: { m: [400, 1200], ha: 2 }, f: { n: 2, ha: -2 } }],
      ["Decline", "You stay with your night life. Day jobs are not for you.", "The job goes to a rival who uses it to learn about you and report back to the hunters.", { p: 0.72, s: { ha: 1 }, f: { n: [4, 8] } }],
    ]),
    E("dh06", "bl:dhampir", "The Dhampir Code", "An old dhampir offers to teach you the Code, a set of rules for those caught between human and vampire.", [
      ["Learn the Code", "The Code gives you clarity. You understand what you are and what you must protect.", "The old dhampir is a fraud and his Code is a list of bad advice. Some of it gets you hurt.", { p: 0.65, s: { bl: 3, ha: 4, ward: 1 }, f: { h: -5, n: [3, 6], bl: -1 } }],
      ["Write your own Code", "You decide your own rules. The act of putting them down makes you feel whole.", "Your Code is too strict and you find yourself doubting every choice you make.", { p: 0.68, s: { bl: 2, ha: 4 }, f: { ha: -3 } }],
      ["Ignore it", "You do not need rules from an old man. You make your own way.", "The old dhampir tells the others you are wild and dangerous. They avoid you.", { p: 0.7, s: { ha: 1 }, f: { n: [3, 6], ha: -2 } }],
    ]),
    E("dh07", "bl:dhampir", "The Sun Charm", "A witch offers to sell you a charm that lets a dhampir stay in the sun for a whole day.", [
      ["Buy the charm", "You test it the next morning. For one full day you walk in sunlight like any human. It is glorious.", "The charm is defective. You get one hour of sun and a nasty rash.", { p: 0.62, s: { ha: 8, bl: 2, m: -700 }, f: { m: -700, h: -6, ha: -2 } }],
      ["Try to make your own", "You spend weeks on a sun charm of your own. It is not perfect, but it works a little.", "The charm explodes in your hand and singes your fingers.", { p: 0.55, s: { bl: 2, ha: 4, m: -200 }, f: { m: -200, h: -5 } }],
      ["Refuse", "You do not need a crutch. Your dhampir blood is enough.", "The charm goes to a rival who uses it to gain an advantage over you.", { p: 0.75, s: { ha: 1, bl: 1 }, f: { n: [3, 6], bl: -1 } }],
    ]),

    // ------------------------------------------------------------------ Nosferatu (7)
    E("n01", "bl:nosferatu", "The Sewer Network", "You find a hidden city beneath the city: the Nosferatu tunnels. Every secret in town is whispered down here.", [
      ["Listen to the whispers", "You spend the night in the dark tunnels and learn the secrets of every powerful family in the city.", "The tunnels are full of old traps. You step into one and barely escape.", { p: 0.68, s: { bl: 2, m: [300, 1200], ha: 3 }, f: { h: -7, n: [4, 8] } }],
      ["Map the tunnels", "You spend months learning every shortcut. The city becomes your playground.", "You get lost in a collapsing tunnel and spend two days trapped in the dark.", { p: 0.65, s: { bl: 2, n: -2, ha: 3 }, f: { h: -8, ha: -4 } }],
      ["Report back to the Nosferatu", "The Nosferatu elders are pleased with your discovery. They grant you a safe house.", "The elders think you are spying on them and have you thrown out.", { p: 0.62, s: { bl: 2, ha: 4 }, f: { n: [4, 8], ha: -3 } }],
    ]),
    E("n02", "bl:nosferatu", "The Rat King", "A Nosferatu elder known as the Rat King demands a tribute from every vampire in the area. He controls the city's rats and shadows.", [
      ["Pay the tribute", "You pay a small fee in blood and money. The Rat King leaves you alone and shares some secrets.", "Your payment offends the Rat King. He sends rats to chew through your door and clothes.", { p: 0.7, s: { m: -300, bl: 2, n: -2 }, f: { m: -300, ha: -4, h: -3 } }],
      ["Refuse and fight", "You hunt down the Rat King's nest and kill him. The rats scatter and you claim his network.", "The Rat King is protected by hundreds of rats and a dozen loyal vampires. You escape with bites.", { p: 0.5, s: { bl: 3, n: -3, ha: 4 }, f: { h: -10, n: [4, 8] } }],
      ["Become his ally", "You bring him a gift and become his friend. He shares his spy network with you.", "He takes the gift and then mocks you for being soft. The other Nosferatu laugh.", { p: 0.6, s: { bl: 2, n: -4, ha: 3 }, f: { n: [3, 7], ha: -3 } }],
    ]),
    E("n03", "bl:nosferatu", "The Hidden Market", "A secret market for vampires operates in an abandoned warehouse. Everything is for sale if you know the password.", [
      ["Buy rare blood", "You buy a bottle of vintage blood from the market. It is thick and potent.", "The bottle you buy is fake and tastes like syrup. You feel cheated.", { p: 0.68, s: { e: [16, 24], m: -500 }, f: { m: -500, ha: -3 } }],
      ["Sell secrets", "You sell what you know about local hunters to the highest bidder. Good money.", "The secrets you sold turn out to be false and the buyer wants his money back.", { p: 0.6, s: { m: [600, 2000], n: 3 }, f: { n: [5, 9], ha: -2 } }],
      ["Steal from the stalls", "You lift a few valuable items while the dealer haggles with someone else.", "The dealer is a Nosferatu elder who sees everything. You are banned from the market.", { p: 0.58, s: { m: [400, 1000], bl: 1 }, f: { n: [6, 10], ha: -3 } }],
    ]),
    E("n04", "bl:nosferatu", "The Spy Job", "A Nosferatu spy asks for your help tailing a target. Someone is moving against the Nosferatu.", [
      ["Follow the target", "You trail the target for three nights and gather enough evidence to expose them.", "The target spots you and leads you into a trap. You escape with a lucky shot.", { p: 0.65, s: { bl: 2, n: -3, ha: 3 }, f: { h: -7, n: [4, 8] } }],
      ["Set a trap instead", "You plant false documents and watch the target fall into your trap.", "The target is smarter than you and finds the false documents. He turns the tables on you.", { p: 0.6, s: { bl: 2, m: [300, 900] }, f: { n: [5, 9], h: -3 } }],
      ["Tip off the target", "You warn the target anonymously for money. The betrayal pays well.", "The Nosferatu find out you warned the target. They put a price on your head.", { p: 0.62, s: { m: [500, 1500], n: 3, bl: 1 }, f: { n: [6, 10], ha: -3 } }],
    ]),
    E("n05", "bl:nosferatu", "The Mask of Shadows", "A Nosferatu elder offers to teach you to weave shadows around yourself. It could make you almost invisible.", [
      ["Learn the shadow mask", "You spend the year practicing in the dark. You can now slip out of sight when you need to.", "You practice too long and start losing your reflection and your memory of recent nights.", { p: 0.62, s: { bl: 3, fog: 1, n: -3 }, f: { ha: -4, h: -4 } }],
      ["Use it to hunt", "You hunt with the dark wrapped around you. Your prey never knows you are there.", "The shadow mask makes your presence feel cold and wrong. People notice the chill.", { p: 0.65, s: { e: [12, 20], bl: 2 }, f: { n: [5, 9], e: -3 } }],
      ["Refuse the lesson", "You tell the elder you are already hard enough to see. He laughs.", "The elder takes the lesson to another Nosferatu who starts using it against you.", { p: 0.72, s: { ha: 2 }, f: { n: [4, 8] } }],
    ]),
    E("n06", "bl:nosferatu", "The Sewer Ambush", "A group of hunters has found the entrance to the Nosferatu tunnels and is preparing to flood them.", [
      ["Ambush the hunters first", "You wait in the dark and take them out one by one. The tunnels are safe.", "The hunters have UV lamps and silver nets. You barely escape down a side tunnel.", { p: 0.58, s: { bl: 2, n: -4, ha: 3 }, f: { h: -9, n: [4, 8] } }],
      ["Warn the Nosferatu", "The Nosferatu evacuate the tunnels. They remember who warned them.", "The Nosferatu blame you for leading the hunters to the tunnels in the first place.", { p: 0.65, s: { bl: 2, ha: 4, n: -2 }, f: { n: [5, 9], ha: -3 } }],
      ["Let the hunters work", "You hide elsewhere and let the hunters flood the tunnels. The Nosferatu lose their base.", "The hunters find your trail and track you to your new hideout.", { p: 0.65, s: { n: -3, ha: 2 }, f: { n: [4, 8], h: -4 } }],
    ]),
    E("n07", "bl:nosferatu", "The Lonely Watcher", "You have spent years watching the city from the shadows. Tonight you see something that stirs an old feeling.", [
      ["Intervene in a crime", "You stop a mugging from the shadows. The victim never sees you. It feels good.", "You intervene and get stabbed for your trouble. The victim runs away screaming.", { p: 0.68, s: { ha: 5, bl: 2, n: -2 }, f: { h: -7, ha: -2 } }],
      ["Follow the criminal", "You follow the mugger to a safe house and find a whole network of criminals.", "The mugger is a hunter in disguise. He leads you toward a trap.", { p: 0.6, s: { bl: 2, n: -3, m: [200, 700] }, f: { h: -8, n: [5, 9] } }],
      ["Do nothing", "You watch from the dark and move on. The city is not yours to save.", "You recognize the victim as someone you know. The guilt follows you for months.", { p: 0.72, s: { ha: -1 }, f: { ha: -5 } }],
    ]),

    // ------------------------------------------------------------------ Dracul (7)
    E("dr01", "bl:dracul", "The Royal Court", "The Dracul hold a court for lesser vampires. You are invited to present yourself to the bloodline's elders.", [
      ["Attend with confidence", "You present yourself with dignity and the Dracul elders recognize your royal bloodline.", "You trip on the red carpet and spill blood wine on an elder's cloak. The court laughs.", { p: 0.65, s: { bl: 3, ha: 4, n: -2 }, f: { n: [3, 7], ha: -3 } }],
      ["Send a gift instead", "You send a beautiful antique gift and your respects. The elders note your diplomacy.", "Your gift is seen as a bribe and you are not invited back.", { p: 0.68, s: { bl: 2, n: -2, ha: 3 }, f: { n: [3, 6], ha: -3 } }],
      ["Challenge for a seat", "You challenge a lesser Dracul for a seat at court and win. You now have real influence.", "The seated Dracul is older and stronger. You are humiliated in front of the court.", { p: 0.5, s: { bl: 3, ha: 5, n: -3 }, f: { h: -8, ha: -5 } }],
    ]),
    E("dr02", "bl:dracul", "The Crown's Command", "A Dracul elder commands you to bring him the head of a rogue vampire who has been killing in his territory.", [
      ["Obey the command", "You track down the rogue and bring the elder what he asked for. He rewards you with gold and favour.", "The rogue is stronger than expected and nearly kills you.", { p: 0.58, s: { m: [800, 2500], bl: 2, n: -3 }, f: { h: -10, n: [5, 9] } }],
      ["Bring the rogue alive", "You bring the rogue alive for a trial. The elder is impressed with your cleverness.", "The rogue escapes on the way back and the elder blames you.", { p: 0.6, s: { bl: 3, n: -4, ha: 3 }, f: { n: [5, 9], ha: -3 } }],
      ["Refuse the command", "You tell the elder you are no one's lapdog. Risky, but the court respects the fire.", "The elder makes an example of you and has you beaten by his guards.", { p: 0.55, s: { bl: 2, ha: 3, n: 3 }, f: { h: -9, ha: -4 } }],
    ]),
    E("dr03", "bl:dracul", "The Throne Room", "You stand in the old Dracul throne room, where your ancestors ruled. The empty throne seems to call you.", [
      ["Sit on the throne", "You sit and feel the weight of centuries. Your bloodline surges with pride and power.", "The throne is cursed. You feel a cold weight on your shoulders that will not leave.", { p: 0.58, s: { bl: 3, e: [8, 14], ha: 5 }, f: { ha: -4, h: -4, n: 3 } }],
      ["Search the throne room", "Behind the throne you find a hidden compartment with an old relic.", "The throne room is booby-trapped. A blade swings from the ceiling and clips your shoulder.", { p: 0.65, s: { relic: 1, bl: 2, m: [200, 800] }, f: { h: -8 } }],
      ["Leave it untouched", "You bow to the empty throne and leave. Some things are better left alone.", "Another vampire claims the throne room and builds a power base there.", { p: 0.72, s: { ha: 3, bl: 1 }, f: { n: [4, 8], bl: -1 } }],
    ]),
    E("dr04", "bl:dracul", "The Progeny Revolt", "Some of your progeny are unhappy with your rule. They have been meeting in secret and talking about rebellion.", [
      ["Crush the revolt", "You remind your progeny who made them. The ringleader is destroyed and the rest fall in line.", "You crush the wrong vampire and the real rebel escapes with a group of followers.", { p: 0.6, s: { bl: 2, ha: 2, n: 3 }, f: { n: [5, 9], ha: -4 } }],
      ["Negotiate with the rebels", "You listen to their grievances and give them more freedom. They are loyal again, for now.", "The rebels take your leniency as weakness and demand more.", { p: 0.65, s: { bl: 2, ha: 4, n: -2 }, f: { n: [4, 8], ha: -3 } }],
      ["Ignore it", "You let them talk. Words are cheap.", "The rebels grow bolder and one of them tries to stake you in your sleep.", { p: 0.68, s: { ha: 1 }, f: { h: -9, n: [4, 8] } }],
    ]),
    E("dr05", "bl:dracul", "The Royal Hunt", "The Dracul organize a grand hunt through the forest. You are expected to lead the party.", [
      ["Lead the hunt", "You track and take down a huge stag and feast with the court under the moon. A great night.", "The hunt goes badly and the stag tramples a young Dracul. The court whispers about your leadership.", { p: 0.68, s: { e: [12, 20], bl: 2, ha: 5 }, f: { n: [4, 8], ha: -3 } }],
      ["Let another lead", "You let a younger Dracul lead and take a quiet role. It builds goodwill.", "The other leader does a poor job and blames you for not helping.", { p: 0.7, s: { n: -2, ha: 2, bl: 1 }, f: { n: [3, 7], ha: -2 } }],
      ["Turn the hunt on the hunters", "You hunt the hunters who have been tracking the Dracul. The court loves it.", "The hunters were ready for you. You return to court wounded and empty-handed.", { p: 0.55, s: { bl: 3, n: -5, ha: 4 }, f: { h: -9, n: [5, 9] } }],
    ]),
    E("dr06", "bl:dracul", "The Stolen Heir", "A rival has stolen a Dracul child to use as leverage. The elders ask you to get the child back.", [
      ["Rescue the child", "You slip into the rival's estate and bring the child home. The Dracul owe you a great favour.", "The rival's guards catch you. You escape but the child is moved somewhere else.", { p: 0.6, s: { bl: 3, ha: 5, n: -3 }, f: { h: -8, n: [5, 9] } }],
      ["Pay the ransom", "You negotiate the child's return with a bag of gold and blood. It costs a lot but works.", "The rival takes the ransom and keeps the child anyway. You are humiliated.", { p: 0.65, s: { m: -900, bl: 2, ha: 3 }, f: { m: -900, ha: -4, n: 3 } }],
      ["Send a message instead", "You burn the rival's estate to the ground and the child is returned in the chaos.", "The fire spreads too far and people die. The elders are not happy with the result.", { p: 0.55, s: { bl: 2, ha: 3, n: [2, 5] }, f: { n: [7, 12], ha: -4 } }],
    ]),
    E("dr07", "bl:dracul", "The Bloodline Festival", "The Dracul hold a festival to celebrate their bloodline. Every Dracul is expected to contribute.", [
      ["Donate blood to the festival", "You give blood for the feast and the court honours your generosity with a title.", "You give too much and spend the next month weak and pale.", { p: 0.65, s: { bl: 3, ha: 4, n: -2, e: -4 }, f: { e: -10, h: -4 } }],
      ["Organize the festival", "You plan the whole event. It is a success and the elders remember your name.", "The catering is a disaster and the blood wine runs out in an hour.", { p: 0.63, s: { bl: 3, m: [300, 900], ha: 4 }, f: { m: -400, n: 3, ha: -3 } }],
      ["Skip the festival", "You stay home. Too much pomp for you.", "The elders take your absence as an insult and your standing falls.", { p: 0.72, s: { ha: 1 }, f: { n: [4, 8], ha: -3 } }],
    ]),

    // ------------------------------------------------------------------ Malkavian (7)
    E("mk01", "bl:malkavian", "The Whispering Walls", "You hear voices in the walls again. They are telling you a secret about someone close to you.", [
      ["Listen to the voices", "The voices tell you something true. You act on it and gain an advantage over a rival.", "The voices are lying. You act on bad advice and make a fool of yourself.", { p: 0.58, s: { bl: 2, m: [200, 800], n: -2 }, f: { n: [4, 8], ha: -4 } }],
      ["Drown them out with music", "You put on headphones and block the voices. Silence is a relief.", "The voices get louder when you try to ignore them. You barely sleep.", { p: 0.68, s: { ha: 3 }, f: { ha: -4, h: -3 } }],
      ["Write down what they say", "You write every word. Some of it is nonsense, but a few lines are disturbingly accurate.", "You fill pages and pages with rambling words. You lose a whole night.", { p: 0.65, s: { bl: 2, ward: 1 }, f: { ha: -3 } }],
    ]),
    E("mk02", "bl:malkavian", "The Mad Prophet", "You are struck by a vision of a disaster that will hit the city. You have a day to warn someone.", [
      ["Warn the authorities", "You call the city with an anonymous tip. They evacuate the area just in time. Lives are saved.", "The authorities think you are a prank caller and ignore you. The disaster happens.", { p: 0.6, s: { ha: 8, bl: 2, n: -2 }, f: { ha: -5, n: 2 } }],
      ["Warn people yourself", "You run through the streets shouting. Some people listen and get away. You are a hero to those you saved.", "People think you are crazy and someone calls the police. You are held for a night.", { p: 0.62, s: { ha: 6, bl: 2, n: 2 }, f: { ha: -3, n: [3, 6] } }],
      ["Ignore the vision", "You decide it is just your broken mind talking. You stay home.", "The disaster happens. You survive, but you cannot stop thinking about the people you could have saved.", { p: 0.72, s: { ha: -2 }, f: { ha: -6 } }],
    ]),
    E("mk03", "bl:malkavian", "The Asylum", "You wake up in an old asylum with no memory of how you got there. The doors are locked from outside.", [
      ["Escape through the vents", "You crawl through the dust and out into the night. Free again, if a little confused.", "You take a wrong turn and end up in the basement with the old medical equipment. You spend hours finding a way out.", { p: 0.62, s: { bl: 2, ha: 2, n: -2 }, f: { h: -5, ha: -3, n: 3 } }],
      ["Hypnotize the orderly", "You catch an orderly's eye and he unlocks every door for you.", "The orderly is wearing earplugs for the noise. Your hypnosis fails.", { p: 0.65, s: { bl: 1, n: -2 }, f: { n: [4, 8], ha: -3 } }],
      ["Sit and wait", "You wait calmly until morning when the staff opens the doors for breakfast. You walk out.", "The staff decide you need 'treatment' and try to sedate you. You escape in a panic.", { p: 0.6, s: { ha: 2, bl: 1 }, f: { h: -6, n: [4, 8] } }],
    ]),
    E("mk04", "bl:malkavian", "The Broken Mirror", "You look into a mirror and see a version of yourself that is not yours. It is smiling and pointing at something behind you.", [
      ["Turn around", "You turn and find a hidden envelope with money and a note that says 'for the next time'.", "Nothing is there. When you look back, the mirror is normal and your reflection is gone again.", { p: 0.6, s: { m: [300, 1200], bl: 2, ward: 1 }, f: { ha: -4, h: -3 } }],
      ["Smash the mirror", "You break the mirror and the strange reflection disappears. The broken pieces show your true self.", "The mirror shards cut your hands and the wound will not close for days.", { p: 0.65, s: { bl: 2, ha: 3 }, f: { h: -7 } }],
      ["Talk to the reflection", "You ask the reflection what it wants. It whispers a secret about a rival.", "The reflection screams your name and the sound echoes in your head for weeks.", { p: 0.6, s: { bl: 3, n: -2 }, f: { ha: -5 } }],
    ]),
    E("mk05", "bl:malkavian", "The Voice of the City", "You can hear the city's thoughts tonight: a million whispers in your head. It is overwhelming.", [
      ["Find the source", "You follow the loudest whisper to a hidden speaker in an alley. You find a hunter's listening device and smash it.", "The whispers get louder and you collapse in the street. A stranger helps you home, worried.", { p: 0.6, s: { bl: 2, n: -3, hi: 1 }, f: { h: -6, ha: -4 } }],
      ["Use the whispers to hunt", "You can hear where people are hiding. You find an easy victim.", "The whispers make it impossible to focus and you walk right into a police patrol.", { p: 0.62, s: { e: [10, 18], bl: 1 }, f: { n: [5, 9], ha: -2 } }],
      ["Meditate and shut it out", "You focus on your breathing until the whispers become a hum. Peace, finally.", "You cannot quiet your mind. You spend the night curled in a corner.", { p: 0.63, s: { ha: 4, bl: 1 }, f: { ha: -4, h: -3 } }],
    ]),
    E("mk06", "bl:malkavian", "The Jester's Mask", "A Malkavian elder hands you a jester's mask and tells you to wear it during a meeting with other vampires. It is a test.", [
      ["Wear the mask", "You wear the mask with a straight face. Nobody laughs at the weird Malkavian tonight.", "You wear the mask and start laughing uncontrollably. The other vampires leave, disturbed.", { p: 0.62, s: { bl: 2, ha: 3, n: -2 }, f: { ha: -4, n: [4, 8] } }],
      ["Refuse the mask", "You refuse to wear it. The elder respects your stubbornness.", "The elder says you failed the test and spreads the word that you are dull.", { p: 0.65, s: { bl: 1, ha: 2 }, f: { n: [3, 6], ha: -2 } }],
      ["Modify the mask", "You paint the mask with strange symbols. The other vampires are fascinated and ask you about them.", "The symbols are actually a hunter's distress code. You realize too late.", { p: 0.58, s: { bl: 3, ha: 4 }, f: { n: [6, 10] } }],
    ]),
    E("mk07", "bl:malkavian", "The Moment of Clarity", "Your mind clears for a moment. You can see the truth of your existence and the nature of your curse.", [
      ["Write down the truth", "You write everything clearly while your mind is sharp. The notes give you a way to weaken your curse.", "The clarity fades before you can write it down. You feel the loss deeply.", { p: 0.62, s: { bl: 3, relic: 1, ha: 5 }, f: { ha: -5 } }],
      ["Forgive yourself", "For a moment you accept what you are. The self-hatred lifts from your chest.", "The clarity passes and you are left with the same confusion as before.", { p: 0.68, s: { ha: 7, bl: 2, ward: 1 }, f: { ha: -3 } }],
      ["Use it to plan", "You take the chance to figure out your next move. The plan is clear and smart.", "The moment is gone before you can finish the thought.", { p: 0.65, s: { bl: 2, m: [200, 800] }, f: { ha: -2, n: 1 } }],
    ]),

    // ------------------------------------------------------------------ Power: Blood Bond (6)
    E("b01", "pow:bond", "The Thrall's Gift", "A blood-bound human has left a gift on your doorstep: a box of your favourite things and a note saying thank you.", [
      ["Accept the gift", "The gift is thoughtful and the note is sweet. You feel a strange warmth toward your thrall.", "The gift is from a stalker who has been following you, not your thrall. It unsettles you.", { p: 0.72, s: { ha: 5, bl: 1 }, f: { ha: -4, n: 3 } }],
      ["Give something back", "You leave a gift for them as well. Their loyalty deepens.", "They take the gift as a sign you want more from them and show up at your house at midnight.", { p: 0.72, s: { ha: 4, bl: 1 }, f: { n: 3, ha: -2 } }],
      ["Ignore it", "You leave the box on the step. Only your thrall's blood matters to you.", "The thrall sees the untouched box and feels hurt. Their bond weakens.", { p: 0.7, s: { ha: -2 }, f: { ha: -3, n: 1 } }],
    ]),
    E("b02", "pow:bond", "The Thrall's Betrayal", "A blood-bound thrall has been seen talking to a local hunter. Their bond may not be as strong as you thought.", [
      ["Confront the thrall", "You remind them of the bond and they break down in fear and guilt. They will not betray you again.", "The thrall had already told the hunter everything. You walk into a trap and escape with wounds.", { p: 0.63, s: { bl: 2, ha: 2, n: 1 }, f: { h: -8, n: [5, 9] } }],
      ["Sever the bond", "You break the blood bond. The thrall collapses, free and terrified of you. No more risk.", "Severing the bond backfires and you lose a chunk of Essence.", { p: 0.65, s: { n: -3, ha: 2 }, f: { e: -8, h: -4 } }],
      ["Follow the thrall", "You follow them and see the hunter meeting. You learn the hunter's plan and turn it against them.", "The hunter was using the thrall as bait. You are caught in the middle of an ambush.", { p: 0.6, s: { bl: 3, n: -4, ha: 3 }, f: { h: -9, n: [5, 9] } }],
    ]),
    E("b03", "pow:bond", "A Bonded Family", "Two of your bonded thralls have fallen in love with each other. They are asking for your blessing.", [
      ["Give your blessing", "You bless them and they are overjoyed. They become even more loyal to you.", "They ask to be freed from the bond to live a normal life. The request stings.", { p: 0.68, s: { ha: 4, bl: 1 }, f: { ha: -3, n: 2 } }],
      ["Use them for a ritual", "You use their love to strengthen a blood ritual. The bond becomes stronger for both of them.", "The ritual is unstable and both thralls become ill and weak.", { p: 0.6, s: { bl: 3, e: [6, 10] }, f: { e: -6, ha: -3 } }],
      ["Refuse", "You tell them to focus on their duty to you. They are disappointed but obey.", "They decide to run away together. The bond pulls them back, but it is weaker now.", { p: 0.68, s: { ha: 1, n: 1 }, f: { n: [3, 6], ha: -2 } }],
    ]),
    E("b04", "pow:bond", "The Bond Breaker", "A rival vampire has learned to break blood bonds and is offering his services to your thralls.", [
      ["Remind the thralls of the bond", "You reassert your blood bond and the thralls remember their loyalty. The rival loses clients.", "The rival is better at bonds than you. Two of your thralls switch to him.", { p: 0.62, s: { bl: 2, n: -1, ha: 3 }, f: { e: -8, ha: -4, n: [3, 6] } }],
      ["Hunt the rival", "You find the rival and end his business permanently. Your thralls are safe.", "The rival is old and strong. You retreat after a short, bloody fight.", { p: 0.55, s: { bl: 3, n: 3, ha: 4 }, f: { h: -9, n: [4, 8] } }],
      ["Offer the rival a cut", "You pay the rival to leave your thralls alone. Everybody wins.", "The rival takes your money and then tries to bond your thralls to himself anyway.", { p: 0.65, s: { m: -500, ha: 2 }, f: { m: -500, e: -6, ha: -3 } }],
    ]),
    E("b05", "pow:bond", "The Thrall's Child", "A blood-bound thrall has a child who is starting to ask why their parent is always tired and pale.", [
      ["Help the family", "You pay for the child's school and medicine. The thrall's loyalty becomes unbreakable.", "You try to help and the family grows suspicious of your constant presence.", { p: 0.66, s: { m: -400, bl: 2, ha: 4 }, f: { n: [3, 6], ha: -2 } }],
      ["Bond the child too", "You consider bonding the child but stop yourself. Some lines should not be crossed.", "You accidentally bond the child. The thrall finds out and attacks you in a rage.", { p: 0.7, s: { ha: 2, bl: 1 }, f: { ha: -5, n: [4, 8], h: -4 } }],
      ["Release the thrall", "You release the thrall from the bond so they can be a parent. They thank you with tears.", "The lost bond leaves a hole in your power. You feel weaker for months.", { p: 0.65, s: { ha: 5, n: -2 }, f: { e: -7, ha: -3 } }],
    ]),
    E("b06", "pow:bond", "The Bonded Spy", "A bonded thrall works at the police station and has brought you a copy of the hunter task force's files.", [
      ["Read the files", "You learn the names and addresses of every hunter in the city. Knowledge is power.", "The files are a trap. The hunter task force is now watching your thrall and you.", { p: 0.62, s: { bl: 2, n: -5, ward: 1 }, f: { n: [6, 11], h: -3 } }],
      ["Destroy the files", "You burn the files and remove the evidence. The hunters have nothing.", "The original files are in another office. Your thrall is caught and arrested.", { p: 0.58, s: { n: -4, ha: 2 }, f: { n: [5, 9], ha: -3 } }],
      ["Use the files to blackmail a hunter", "You use the files to make a hunter work for you. A dangerous new asset.", "The hunter refuses to be blackmailed and comes after you with a crossbow.", { p: 0.58, s: { m: [500, 1500], n: -3, bl: 2 }, f: { h: -8, n: [5, 9] } }],
    ]),

    // ------------------------------------------------------------------ Power: Dominate (6)
    E("do01", "pow:dominate", "The Willing Servant", "A human you dominated is still following your orders weeks later, even without you. They bring you gifts and money.", [
      ["Keep them working", "They bring you a steady stream of money and gifts. A perfect little puppet.", "They break free of the domination and remember everything. They go straight to the police.", { p: 0.65, s: { m: [300, 1200], bl: 1 }, f: { n: [6, 11], ha: -3 } }],
      ["Release them", "You release them from the domination. They go home confused but free.", "They refuse to leave your side. They have nowhere else to go and beg to stay.", { p: 0.68, s: { ha: 3, n: -2 }, f: { ha: -2, n: 2 } }],
      ["Give them a bigger task", "You use them to infiltrate a hunter group. They bring back useful information.", "The task is too much for them and they break down. The domination fails publicly.", { p: 0.6, s: { bl: 2, n: -3 }, f: { n: [5, 9], ha: -3 } }],
    ]),
    E("do02", "pow:dominate", "The Dominate Backlash", "Someone you dominated has a stronger will than you expected and is fighting back against the domination.", [
      ["Push harder", "You pour more will into the domination and they finally submit. It leaves you tired.", "The backlash hits you hard. You lose focus and they escape.", { p: 0.58, s: { e: -5, bl: 2, n: -2 }, f: { e: -8, h: -5, n: [4, 8] } }],
      ["Let them go", "You release the human. They stumble away, dazed but free.", "They remember your face and report you to the local hunters.", { p: 0.68, s: { n: -1, ha: 1 }, f: { n: [5, 9] } }],
      ["Turn them instead", "If domination fails, turning works. They wake as one of your progeny.", "Their will is too strong for both domination and turning. You leave empty-handed.", { p: 0.55, s: { bl: 2, n: 3 }, f: { n: [5, 9], h: -4 } }],
    ]),
    E("do03", "pow:dominate", "The Bank Manager", "You dominated a bank manager. There is a vault full of cash and a guard who is not dominated.", [
      ["Order the manager to open the vault", "The manager opens the vault and you walk out with bags of cash. The guard never looks up.", "The manager triggers a silent alarm before you get to the vault. You escape with nothing.", { p: 0.6, s: { m: [1500, 5000], n: 6, bl: 2 }, f: { n: [8, 13], e: -3 } }],
      ["Order the manager to transfer money", "A quiet transfer from a dozen accounts. No guns, no alarms, no witnesses.", "The bank's fraud team flags the transfer and freezes the accounts.", { p: 0.58, s: { m: [800, 2500], n: 3, bl: 1 }, f: { n: [6, 10], ha: -3 } }],
      ["Walk away", "You decide it is too risky. The manager goes back to work with a headache.", "The manager remembers you and goes to the police with a description.", { p: 0.7, s: { n: -1, ha: 1 }, f: { n: [4, 8] } }],
    ]),
    E("do04", "pow:dominate", "The Dominate Lover", "You have been dominating someone you love to keep them close. They seem happy, but something feels wrong.", [
      ["Free them and apologize", "The domination lifts and you tell them the truth. Shocked and hurt, they leave. It is the right thing.", "They do not believe you and stay under the domination, smiling blankly. It haunts you.", { p: 0.6, s: { ha: 4, n: -3, bl: 1 }, f: { ha: -6 } }],
      ["Keep them close", "You convince yourself it is for their own good. They stay by your side.", "The domination slips for a moment and they see you clearly. They run.", { p: 0.6, s: { ha: 2, n: 2, e: -3 }, f: { ha: -4, n: [4, 8] } }],
      ["Rewrite their memory", "You wipe their memory of the domination and give them a happy story. They believe it.", "The memory wipe leaves gaps. They get headaches and start asking questions.", { p: 0.58, s: { n: -2, ha: 3 }, f: { ha: -3, n: [5, 9] } }],
    ]),
    E("do05", "pow:dominate", "The Dominate Trap", "A hunter has been dominated by a rival vampire and sent to kill you. The hunter is fighting the orders with everything they have.", [
      ["Break the rival's domination", "You focus your will and snap the hunter out of it. They collapse, grateful and terrified.", "The rival's domination is stronger than yours. The hunter nearly stakes you.", { p: 0.58, s: { bl: 3, n: 2, ha: 3 }, f: { h: -11, n: [5, 9] } }],
      ["Kill the hunter", "You end the threat quickly. One less hunter in the world.", "The hunter's friends find the body and declare war on you.", { p: 0.65, s: { n: 3, bl: 2, m: [200, 600] }, f: { n: [8, 13], ha: -3 } }],
      ["Run", "You escape through the rooftops and let the hunter wander off.", "The hunter follows you across town and attacks you on your own doorstep.", { p: 0.68, s: { n: -2, ha: 1 }, f: { h: -8, n: [4, 8] } }],
    ]),
    E("do06", "pow:dominate", "The Dominate Recipe", "A chef you dominated has been making you incredible meals. But you cannot taste them. You want something more.", [
      ["Order the chef to cook for your thralls", "Your thralls eat like kings. They are happy and loyal. A good use of power.", "The chef is insulted by the order and burns everything on purpose.", { p: 0.68, s: { ha: 4, bl: 1, n: -1 }, f: { ha: -2, n: 2 } }],
      ["Order the chef to poison a rival", "The rival eats the meal and dies. No one suspects a thing.", "The rival survives and traces the poison back to the chef, then to you.", { p: 0.58, s: { bl: 3, n: 3, ha: 3 }, f: { n: [7, 12], h: -4 } }],
      ["Let the chef go", "You release the chef from your control. They leave a thank-you note and a recipe.", "The chef tells everyone about the weird pale customer who controlled their mind.", { p: 0.7, s: { ha: 3, n: -2 }, f: { n: [4, 8], ha: -2 } }],
    ]),

    // ------------------------------------------------------------------ Power: Fog Form (6)
    E("f01", "pow:fog", "The Misty Alley", "You are cornered in an alley by men with guns. Your body starts to blur at the edges, ready to turn to mist.", [
      ["Turn to mist and escape", "Your body dissolves into fog and you drift between their fingers. They fire at nothing.", "The transformation is rough. You get shot in the shoulder before you completely dissolve.", { p: 0.65, s: { fog: 1, n: -2, bl: 1 }, f: { h: -8, n: [3, 6] } }],
      ["Turn to mist and attack", "You drift behind them and reform with a weapon in hand. They never see it coming.", "You reform too early and take a bullet to the stomach.", { p: 0.55, s: { e: [8, 14], n: 4, bl: 2 }, f: { h: -10, n: [4, 8] } }],
      ["Stay solid and fight", "You fight them off with bare hands. No need for tricks.", "There are too many guns. You barely get away.", { p: 0.52, s: { e: [4, 8], n: 2 }, f: { h: -9, n: [4, 8] } }],
    ]),
    E("f02", "pow:fog", "The Ghost in Lock-Up", "You have been arrested and locked in a holding cell. The bars are cold steel and the police are laughing outside.", [
      ["Turn to mist and slip out", "You turn to mist and flow through the bars. The police find an empty cell and a cold spot.", "The cell has a special seal meant for supernaturals. You cannot shift and the attempt leaves you winded.", { p: 0.58, s: { fog: 1, n: 3, bl: 2 }, f: { h: -5, n: [5, 9] } }],
      ["Wait for a lawyer", "You sit tight and call a lawyer. The charges do not stick.", "The police find blood in your belongings and the charges get a lot more serious.", { p: 0.63, s: { m: -500, n: -3 }, f: { n: [6, 10], ha: -3 } }],
      ["Hypnotize a guard", "You talk a guard into opening the door. A traffic stop, nothing more.", "The guard is wearing a body camera. Your eyes glow on video and the footage leaks.", { p: 0.6, s: { n: -2, e: -4 }, f: { n: [7, 12] } }],
    ]),
    E("f03", "pow:fog", "The Foggy Night", "A thick fog rolls into the city. Your powers hum in the damp air, and the night feels alive.", [
      ["Hunt in the fog", "You move unseen through the fog and find a victim who never hears you coming.", "You get lost in the fog and wander for hours. The hunger makes you clumsy and you get hurt.", { p: 0.68, s: { e: [12, 20], bl: 1 }, f: { h: -5, e: -3 } }],
      ["Practice your form", "You spend the night shifting in and out of mist. Your control over the form improves.", "You get stuck halfway between solid and mist for an hour. It is terrifying.", { p: 0.62, s: { bl: 3, fog: 1 }, f: { h: -4, ha: -4 } }],
      ["Play tricks on the town", "You drift through windows and whisper from the mist. The town thinks it is haunted.", "A hunter knows fog tricks and fires a flare into the mist. You flee, scorched.", { p: 0.65, s: { ha: 5, n: 2, bl: 1 }, f: { h: -7, n: [4, 8] } }],
    ]),
    E("f04", "pow:fog", "The Fog Lover", "You materialize in your partner's bedroom as a mist. They wake up and see a shape forming in the dark.", [
      ["Reveal yourself gently", "You materialize slowly and explain what you are. They are scared, then curious, then fascinated.", "They scream and run out of the house into the night.", { p: 0.58, s: { ha: 6, bl: 2, n: -2 }, f: { ha: -6, n: [4, 8] } }],
      ["Pull back into mist", "You vanish before they can focus and leave the window open. They think it was a dream.", "They tell their friends that a ghost visited them. The ghost-hunting crowd moves in.", { p: 0.65, s: { n: -1, ha: 1 }, f: { n: [4, 8] } }],
      ["Use the mist to cuddle", "You wrap around them as warm fog. They sleep better than ever, not knowing why.", "The mist is cold and they wake up shivering and scared.", { p: 0.68, s: { ha: 4, bl: 1 }, f: { ha: -3, n: 2 } }],
    ]),
    E("f05", "pow:fog", "The Fog Bank", "A strange fog bank rolls in from the sea. In the fog, you hear voices that sound like old friends.", [
      ["Enter the fog", "The voices lead you to an old shipwreck full of relics and lost treasure. A gift from the mist.", "The fog is a trap set by a rival vampire. He attacks you in the mist.", { p: 0.58, s: { relic: 1, m: [300, 1000], bl: 2 }, f: { h: -8, n: [4, 8] } }],
      ["Stay on the edge", "You watch the fog from the shore. When it clears, you check the beach for anything that washed up.", "The fog bank swallows your street and you end up lost in your own neighbourhood.", { p: 0.65, s: { m: [100, 400], ha: 2 }, f: { ha: -3, h: -2 } }],
      ["Send a thrall into the fog", "Your bonded thrall walks into the fog and comes back carrying a strange stone.", "Your thrall never comes back. The fog takes them.", { p: 0.55, s: { relic: 1, bl: 2 }, f: { ha: -5, e: -4 } }],
    ]),
    E("f06", "pow:fog", "The Fog Thief", "A rival vampire has learned to use fog form and has been robbing banks by flowing through the walls.", [
      ["Catch the thief", "You wait in the vault and catch the rival mid-shift. You take back the money and scare him off.", "The rival fills the vault with fog and you cannot see him. He escapes with the cash.", { p: 0.58, s: { m: [400, 1500], bl: 2, n: -3 }, f: { n: [5, 9], h: -4 } }],
      ["Join the thief", "You team up with the fog thief for a series of impossible robberies.", "The thief sells you out to the police at the first sign of trouble.", { p: 0.55, s: { m: [1000, 3000], n: 6, bl: 2 }, f: { n: [8, 13], ha: -3 } }],
      ["Tip off the bank", "You warn the bank to install fog-proof seals. They pay you a reward.", "The bank tells the police about the weird pale informant. They start watching you.", { p: 0.65, s: { m: [300, 900], n: -3 }, f: { n: [4, 8] } }],
    ]),

    // ------------------------------------------------------------------ Power: Blood Heal (6)
    E("he01", "pow:heal", "The Broken Bone", "You fell from a rooftop while hunting and broke your leg. You drag yourself into a dark doorway.", [
      ["Use Blood Heal", "Your leg knits together with a crackle. You stand up and walk home like nothing happened.", "The heal is imperfect and your leg heals crooked. It will hurt for weeks.", { p: 0.68, s: { ha: 3, bl: 1 }, f: { h: -6, ha: -3 } }],
      ["Crawl home and rest", "You drag yourself home and sleep for days. Your body heals on its own, slowly.", "A stray dog finds you in the doorway and bites your arm before you can crawl away.", { p: 0.62, s: { ha: -2, h: -3 }, f: { h: -7, ha: -3 } }],
      ["Call an ambulance", "The paramedics patch you up. They think you are a strange night owl with a bad fall.", "The paramedics see your wounds healing on their own and report you to a special unit.", { p: 0.6, s: { m: -400, ha: 2, n: 1 }, f: { n: [5, 9], ha: -3 } }],
    ]),
    E("he02", "pow:heal", "The Wounded Hunter", "You find a wounded hunter bleeding in an alley. They would kill you if they could stand.", [
      ["Heal them", "You heal their wounds. They wake up confused and cannot explain why you helped. They leave you alone for a while.", "They mistake your help for an attack and stab you with a silver knife.", { p: 0.6, s: { ha: 4, n: -3, bl: 1 }, f: { h: -8, n: [4, 8] } }],
      ["Finish them", "One less hunter. You take their weapons and leave.", "Their partner arrives and sees you standing over the body. You have to fight your way out.", { p: 0.6, s: { n: 3, bl: 2, m: [100, 500] }, f: { h: -9, n: [5, 9] } }],
      ["Leave them to bleed", "You walk away. The night will decide.", "They survive and tell everyone about the pale figure who watched them bleed.", { p: 0.7, s: { n: -1 }, f: { n: [4, 8], ha: -2 } }],
    ]),
    E("he03", "pow:heal", "The Sick Friend", "A close friend has fallen seriously ill. The doctors say there is nothing more they can do.", [
      ["Heal them with blood", "A few drops of your blood and their fever breaks. They recover completely.", "Your blood makes them worse. They end up in intensive care and you flee.", { p: 0.58, s: { ha: 7, n: -2, e: -8 }, f: { ha: -6, n: 2, h: -4 } }],
      ["Pay for experimental treatment", "You spend a fortune on private treatment. Your friend survives.", "The treatment does not work and your friend dies anyway. You are out of money and grieving.", { p: 0.55, s: { m: -2000, ha: 4 }, f: { m: -2000, ha: -6 } }],
      ["Stay with them", "You sit by their bed every night. It is not a cure, but they are not alone.", "You watch them fade and the helplessness breaks something in you.", { p: 0.65, s: { ha: 2, bl: 1 }, f: { ha: -5 } }],
    ]),
    E("he04", "pow:heal", "The Burning Hand", "You plunged your hand into holy water to grab an artifact. Now your hand is burned and smoking.", [
      ["Heal the hand", "You focus and the holy burns fade. The artifact is yours.", "The holy burn resists your blood heal. You have to wrap the hand and bear the pain.", { p: 0.62, s: { ha: 2, bl: 1 }, f: { h: -6, ha: -2 } }],
      ["Ignore the pain", "You grit your teeth and push through. The wound heals slowly on its own.", "The burn gets infected and you lose feeling in two fingers for a month.", { p: 0.65, s: { ha: 1, h: -2 }, f: { h: -7, ha: -3 } }],
      ["Use the artifact", "The artifact absorbs the holy burn and glows. It is a relic of great power.", "The artifact crumbles to dust and the burn spreads up your arm.", { p: 0.55, s: { relic: 1, bl: 2 }, f: { h: -9, ha: -3 } }],
    ]),
    E("he05", "pow:heal", "The Blood Heal Addiction", "You have been using Blood Heal more and more often. Your body has started to depend on it.", [
      ["Stop using it", "You force yourself to heal naturally. It is slow and painful, but you feel stronger for it.", "You try to stop but the next injury sends you straight back to the power.", { p: 0.58, s: { bl: 2, ha: 3 }, f: { e: -6, ha: -3 } }],
      ["Use it even more", "You flood your body with healing blood. You feel incredible and your injuries vanish instantly.", "Your body develops a ragged dependence. You need to feed more and more just to feel normal.", { p: 0.55, s: { ha: 4, h: 6, e: [-4, -2] }, f: { h: -7, n: 3, ha: -4 } }],
      ["Find a middle ground", "You limit yourself to one heal a year. It is a struggle but it works.", "Your discipline slips and you use the heal twice in a month.", { p: 0.62, s: { bl: 2, ha: 2 }, f: { e: -5, ha: -3 } }],
    ]),
    E("he06", "pow:heal", "The Healed Enemy", "You healed a dying vampire who tried to kill you. Now they owe you their life, and they hate it.", [
      ["Demand their loyalty", "They grit their teeth and swear loyalty. You have an ally, however bitter.", "They swear loyalty and then disappear in the night. A new enemy.", { p: 0.58, s: { bl: 2, ha: 3, n: -3 }, f: { n: [5, 9], ha: -2 } }],
      ["Let them go free", "You tell them the debt is paid. They stare at you, confused, and then vanish.", "They take your mercy as weakness and come back with friends.", { p: 0.62, s: { ha: 4, bl: 1 }, f: { h: -8, n: [4, 8] } }],
      ["Use them as a blood source", "A healed vampire owes you. You take a little blood every month.", "They would rather die than be your blood bag and attack you in a rage.", { p: 0.58, s: { e: [8, 14], bl: 1 }, f: { h: -8, n: [4, 8] } }],
    ]),

    // ------------------------------------------------------------------ Power: Blood Frenzy (6)
    E("fr01", "pow:frenzy", "The Frenzy's Wake", "You wake up from a blood frenzy with torn clothes, a missing hour, and blood on your hands.", [
      ["Clean up and hide evidence", "You scrub the blood and dump your clothes. You got away with it.", "A neighbour saw you stumbling home covered in blood. The police are asking questions.", { p: 0.65, s: { n: -2, bl: 1 }, f: { n: [6, 11], ha: -3 } }],
      ["Retrace your steps", "You follow your own trail and find a victim who is still alive. You get them help.", "Your trail leads to a hunter's house. You left evidence all over their garden.", { p: 0.62, s: { ha: 3, bl: 2, e: 4 }, f: { n: [7, 12] } }],
      ["Embrace the frenzy", "You laugh at the blood and go back out for more. The night belongs to the beast.", "You lose another hour and wake up in a place you do not recognize.", { p: 0.55, s: { e: [12, 20], ha: 4, n: 4 }, f: { h: -7, n: [6, 10] } }],
    ]),
    E("fr02", "pow:frenzy", "The Calm After", "The frenzy has worn off and you are left with a deep hunger and a grinding headache.", [
      ["Feed to recover", "You hunt and drink until the ache fades. The frenzy has made you stronger.", "You cannot find anyone to feed on and spend the night in pain.", { p: 0.65, s: { e: [10, 16], ha: 3 }, f: { e: -4, h: -4 } }],
      ["Sleep it off", "You crawl into your coffin and sleep until your head clears.", "Your sleep is full of red dreams and you wake up more tired than before.", { p: 0.68, s: { ha: 3 }, f: { ha: -4, h: -2 } }],
      ["Use the clarity", "The pain sharpens your senses. You use the edge to track down a hunter patrol.", "You are too weak to hunt hunters and they spot you first.", { p: 0.55, s: { bl: 2, n: -3, ha: 3 }, f: { h: -8, n: [4, 8] } }],
    ]),
    E("fr03", "pow:frenzy", "The Frenzy on the Job", "You feel a frenzy coming during a normal night out. Your hands are shaking.", [
      ["Leave the place", "You slip out the back door and let the frenzy take you in private.", "You cannot reach the door in time and the whole bar sees you lose control.", { p: 0.65, s: { n: -2, bl: 1 }, f: { n: [8, 13], ha: -3 } }],
      ["Fight through it", "You clamp down on your jaw and walk home shaking. No one is hurt.", "You bite the nearest stranger before you can stop yourself.", { p: 0.6, s: { bl: 2, ha: 2 }, f: { n: [6, 11], ha: -4 } }],
      ["Feed first", "You grab a quick meal and the frenzy fades to a hum. Practical.", "The meal is not enough and the frenzy gets worse.", { p: 0.65, s: { e: [8, 14], ha: 2 }, f: { n: [5, 9], h: -3 } }],
    ]),
    E("fr04", "pow:frenzy", "The Frenzy Champion", "Some vampires are holding a frenzied fighting contest. The winner gets a title and a lot of blood.", [
      ["Enter the contest", "You fight through the frenzy and win. They call you the Crimson Champion.", "The contest gets too real and you wake up in a ditch with broken ribs.", { p: 0.55, s: { e: [14, 22], bl: 3, ha: 5 }, f: { h: -10, ha: -3 } }],
      ["Bet on a fighter", "You bet on the favourite and win a nice pile of money.", "The favourite loses. Your money is gone.", { p: 0.6, s: { m: [400, 1500] }, f: { m: -500, ha: -3 } }],
      ["Watch from the crowd", "You watch the fights and learn how other vampires move when they frenzy.", "A fighter loses control and attacks the crowd. You have to fight to get out.", { p: 0.68, s: { bl: 2, ha: 2 }, f: { h: -6, n: [4, 8] } }],
    ]),
    E("fr05", "pow:frenzy", "The Frenzied Mistake", "You attacked someone during a frenzy who turned out to be a friend. They are alive but terrified of you.", [
      ["Apologize and explain", "You tell them the truth and promise it will never happen again. They are wary but stay.", "They do not believe you and tell everyone you are dangerous. Your reputation suffers.", { p: 0.6, s: { ha: 4, bl: 2, n: -2 }, f: { ha: -5, n: [5, 9] } }],
      ["Wipe their memory", "You erase the memory of the attack. They smile at you like nothing happened.", "The memory wipe is messy and they lose two weeks of memories. They know something is wrong.", { p: 0.62, s: { n: -2, ha: 2 }, f: { ha: -4, n: [4, 8] } }],
      ["Avoid them from now on", "You stay away. It hurts, but it is safer for them.", "They think you are avoiding them out of guilt and keep turning up at your door.", { p: 0.65, s: { ha: -2, n: 1 }, f: { ha: -3, n: [3, 6] } }],
    ]),
    E("fr06", "pow:frenzy", "The Controlled Frenzy", "You have been practicing controlling your frenzy. Tonight you manage to enter it while staying in control.", [
      ["Use the controlled fury", "You are a storm with eyes open. You fight a hunter patrol and win easily.", "Your control slips halfway through and you lose your memory of the rest of the night.", { p: 0.58, s: { bl: 3, n: -3, ha: 5 }, f: { h: -6, n: [6, 10] } }],
      ["Test your limits", "You hold the frenzy and walk through town calm as a still lake. Incredible control.", "You hold it too long and collapse in the street. When you wake up, your clothes are shredded.", { p: 0.6, s: { bl: 3, ha: 4 }, f: { h: -5, ha: -3 } }],
      ["Teach another vampire", "You teach another vampire your technique. They are grateful and become your ally.", "Your technique does not work for them. They blame you when their frenzy goes wrong.", { p: 0.62, s: { bl: 2, ha: 4, n: -2 }, f: { n: [4, 8], ha: -2 } }],
    ]),

    // ------------------------------------------------------------------ Power: Necromancy (6)
    E("ne01", "pow:necro", "The Restless Grave", "A ghost has been following you since your last Necromancy ritual. It wants something.", [
      ["Listen to the ghost", "The ghost asks you to deliver a message to its daughter. You do, and it leaves you in peace with a thank-you gift.", "The ghost's message is a curse. You speak it aloud and bad luck follows you.", { p: 0.62, s: { relic: 1, bl: 2, ha: 4 }, f: { ha: -4, h: -4, n: 2 } }],
      ["Banish the ghost", "You send the ghost away with a ritual. Silence returns to your home.", "The banishment fails and the ghost becomes angry and haunts you nightly.", { p: 0.62, s: { ha: 3, bl: 1 }, f: { ha: -5, h: -3 } }],
      ["Ignore it", "You try to ignore the ghost. It follows you everywhere.", "The ghost starts throwing things at your head while you sleep.", { p: 0.68, s: { ha: -1 }, f: { ha: -4, h: -3 } }],
    ]),
    E("ne02", "pow:necro", "The Death Market", "A necromancer is selling contacts with the dead at a night market. Some spirits know valuable secrets.", [
      ["Buy an audience with a spirit", "A long-dead banker tells you where he hid his money. You dig it up that night.", "The spirit is a trick and the necromancer runs off with your money.", { p: 0.6, s: { m: [600, 2200], bl: 2 }, f: { m: -600, ha: -3 } }],
      ["Ask about a rival", "The spirit tells you a weakness about a rival vampire. Useful.", "The spirit tells your rival you have been asking about them.", { p: 0.62, s: { bl: 3, n: -3 }, f: { n: [5, 9], ha: -2 } }],
      ["Leave the market", "You do not trust necromancers. You walk away.", "The necromancer curses you for ignoring him. You feel strange for weeks.", { p: 0.7, s: { ha: 1 }, f: { ha: -4, h: -3 } }],
    ]),
    E("ne03", "pow:necro", "The Ancient Spirit", "Your ritual summons a spirit so old it speaks a language that predates the city.", [
      ["Bind it to your service", "You bind the ancient spirit. It becomes a guardian in your home.", "The spirit breaks free and leaves a cold mark on your soul.", { p: 0.5, s: { ward: 1, bl: 3, ha: 4 }, f: { h: -8, ha: -4, n: 3 } }],
      ["Ask it for knowledge", "The spirit teaches you forgotten words of power. Your necromancy grows.", "The spirit refuses to speak and drifts away, leaving you frustrated.", { p: 0.58, s: { bl: 3, ward: 1 }, f: { ha: -2 } }],
      ["Release it", "You release the spirit back to the dark. It nods and fades.", "Another necromancer senses the spirit and steals it while you rest.", { p: 0.68, s: { ha: 3, bl: 1 }, f: { bl: -1, n: 3 } }],
    ]),
    E("ne04", "pow:necro", "The Ghost Hunter", "A hunter with a scarred face attacks you in an alley, using strange ghost-like powers.", [
      ["Use necromancy to fight him", "You call the dead to grab at his limbs. He panics and runs.", "His ghostly power counters yours. You escape with a deep cut.", { p: 0.58, s: { bl: 2, n: 2, ha: 3 }, f: { h: -9, n: [5, 9] } }],
      ["Fog form away", "You dissolve into mist and leave him swinging at air.", "He throws a glowing bottle into the mist. It burns and you barely reform.", { p: 0.62, s: { n: -2, fog: 1 }, f: { h: -7, n: [4, 8] } }],
      ["Talk him down", "You convince him you are not his enemy. He lowers his weapon, shaking.", "He does not believe you and fires a crossbow bolt at your chest.", { p: 0.48, s: { ha: 4, bl: 1 }, f: { h: -10, n: [5, 9] } }],
    ]),
    E("ne05", "pow:necro", "The Cemetery at Midnight", "You perform a necromancy ritual in the old cemetery. The grave you choose is not as empty as it should be.", [
      ["Dig anyway", "You dig and find a coffin with a vampire still inside. An old enemy, weakened by the earth. You steal its Essence.", "The coffin is empty but the grave is a hunter's trap. You escape with your coat torn.", { p: 0.58, s: { e: [16, 26], bl: 2, n: 3 }, f: { h: -7, n: [5, 9] } }],
      ["Seal the grave", "You perform a sealing ritual instead. The vampire inside goes back to sleep. You feel safer.", "The spell fails and the vampire wakes up angry at you.", { p: 0.62, s: { ha: 3, bl: 2 }, f: { h: -8, n: [4, 8] } }],
      ["Call the local hunters", "You tip off the hunters about the vampire in the grave and let them handle it.", "The hunters arrive before you leave and see you digging in the cemetery.", { p: 0.62, s: { n: -3, ha: 2 }, f: { n: [5, 9], h: -4 } }],
    ]),
    E("ne06", "pow:necro", "The Death Prophecy", "You ask the spirits about a friend's future. They tell you something terrible is about to happen to them.", [
      ["Warn your friend", "You warn your friend and they take precautions. The accident almost happens, but they survive.", "Your friend thinks you are crazy and gets angry with you. The accident happens anyway.", { p: 0.62, s: { ha: 6, bl: 2, n: -2 }, f: { ha: -4, n: 2 } }],
      ["Prevent it yourself", "You quietly sabotage the plan the spirits warned you about. Your friend never knows how close they came.", "You intervene in the wrong event and make things worse.", { p: 0.58, s: { ha: 4, bl: 2, e: -5 }, f: { ha: -5, h: -4 } }],
      ["Keep it to yourself", "You decide not to interfere with fate. It is a heavy choice.", "Your friend gets hurt and you cannot stop thinking it was your fault.", { p: 0.65, s: { ha: -2, bl: 1 }, f: { ha: -6 } }],
    ]),
  );
  window.VAMPIRE_EVENTS = (window.VAMPIRE_EVENTS || []).concat(ev);
})();
