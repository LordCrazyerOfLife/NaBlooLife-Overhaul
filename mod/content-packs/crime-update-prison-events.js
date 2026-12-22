/* Crime Update: prison expansion events (16). */
(() => {
  "use strict";
  const E = (window.FL_CRIME_PRISON_EVENTS ||= []);
  const ev = (id, tone, t, d, choices, cond) => E.push({ id, tone, t, d, choices, cond: cond || null });
  const c = (l, ...outs) => ({ l, outs: outs.map(([p, fx, text]) => ({ p, fx: fx || {}, text })) });

  ev("pe01", "negative", "A shakedown before dawn",
    "Guards pull every bunk apart while the block stands in the corridor in its underwear.",
    [
      c("Keep your mouth shut and stand still", [0.7, { respect: 1 }, "They found nothing in your cell and moved on."], [0.3, { contraband: { cigs: -2 }, respect: -1, evidence: 2 }, "They found a pack under your mattress and wrote you up."]),
      c("Trade a favor with the guard", [0.55, { favors: -1, respect: 2 }, "A cigarette changed hands and your bunk was left alone."], [0.45, { cigs: -2, evidence: 3, injury: 1 }, "The guard took the cigarette and searched the cell anyway."]),
      c("Hide the stash in the cellmate's bunk", [0.6, { contraband: { cigs: -1 }, respect: -1 }, "The stash survived but your cellmate knows what you did."], [0.4, { respect: -5, injury: 2, evidence: 3 }, "The cellmate saw you and the whole block heard about it."]),
    ]);
  ev("pe02", "neutral", "A new guard on the block",
    "The new guard has been watching you since the shift started. He stops at your cell door and reads the name tag.",
    [
      c("Offer a cigarette", [0.6, { favor: 2, cigs: -1, respect: 1 }, "He took it, nodded and moved along."], [0.4, { evidence: 2, attention: 1 }, "He wrote your name in a little book instead."]),
      c("Say nothing", [0.65, { respect: 1 }, "He looked at the cell, then at the line, then walked on."], [0.35, { injury: 1, evidence: 2 }, "He decided you were trouble and came back at count."]),
      c("Ask him for a favor", [0.45, { favors: 1, cigs: 1 }, "He said he would see what he could do."], [0.55, { respect: -2, attention: 2 }, "He laughed and told the other guards."]),
    ]);
  ev("pe03", "positive", "A package in the laundry",
    "A laundry bag comes back from the truck with something hard sewn into the hem.",
    [
      c("Cut it open where it is", [0.6, { contraband: { phone: 1, cigs: 2 }, respect: 2 }, "A phone and two packs of cigarettes fell into your hands."], [0.4, { evidence: 3, injury: 1 }, "The guard saw the seam and tore the bag open."]),
      c("Take the bag to your cell first", [0.7, { contraband: { phone: 1, cigs: 2 } }, "You opened it behind a closed door and hid the rest."], [0.3, { contraband: { phone: 1 }, evidence: 2, attention: 1 }, "You got the phone but the cigarettes were found missing."]),
      c("Leave it for someone else", [0.65, { favors: 2, respect: 1 }, "The bag belonged to a man who now owes you."], [0.35, { respect: -1 }, "The wrong person found it and kept his mouth shut."]),
    ]);
  ev("pe04", "negative", "A fight in the yard",
    "A man from another block walks up and says you have been talking to the wrong people.",
    [
      c("Stand your ground", [0.55, { respect: 4, injury: 2, attention: 1 }, "You took a punch and landed two. The yard saw who stood."], [0.45, { respect: -2, injury: 4, health: -6 }, "His friends joined in before the guards pulled everyone apart."]),
      c("Talk your way out", [0.6, { respect: 1, favors: 1 }, "You calmed it down before the guards noticed."], [0.4, { respect: -3, injury: 1 }, "The block called it cowardice."]),
      c("Have your crew step in", [0.65, { respect: 3, power: 3 }, "Your crew surrounded him and the matter ended quickly."], [0.35, { respect: -2, injury: 3, evidence: 2 }, "It turned into a block fight and the guards locked everyone down."]),
    ]);
  ev("pe05", "positive", "The old veteran talks",
    "Your cellmate has been inside longer than anyone on the block. Tonight he draws a map on the back of a letter.",
    [
      c("Listen to him", [0.7, { tunnel: 1, respect: 1 }, "There is a soft spot behind the laundry wall, he says."], [0.3, { evidence: 1, respect: 1 }, "The map is old and much of it is wrong."]),
      c("Ask what he wants for it", [0.65, { favors: -1, tunnel: 1, cigs: -1 }, "He wants cigarettes and someone to write a letter for him."], [0.35, { tunnel: 0, favors: -1 }, "He changed his mind before he finished the map."]),
      c("Keep it to yourself and say nothing", [0.6, { respect: 1 }, "You nodded and filed it away for later."], [0.4, { evidence: 1 }, "He noticed you did not seem interested and stopped talking."]),
    ]);
  ev("pe06", "negative", "Bad food and a bad stomach",
    "The kitchen served something that did not sit well. By lights out half the block is bent over a bucket.",
    [
      c("Go to the infirmary", [0.65, { illness: -1, respect: -1 }, "The doctor gave you something bitter and told you to drink water."], [0.35, { illness: 2, health: -4 }, "The infirmary was full and you waited outside all night."]),
      c("Ride it out in your cell", [0.55, { illness: 1, respect: 1 }, "You spent two bad days in the cell but nobody saw you weak."], [0.45, { illness: 2, health: -6, respect: -1 }, "It got worse before it got better."]),
      c("Buy medicine from the block dealer", [0.6, { cigs: -2, illness: -1, favors: 1 }, "The pills worked and the dealer remembers your name."], [0.4, { illness: 2, health: -4, evidence: 2 }, "The pills were fake and a guard saw the exchange."]),
    ]);
  ev("pe07", "negative", "The warden's new rule",
    "A notice goes up on the block board: the warden has changed the rules of the prison again.",
    [
      c("Read it and adjust", [0.75, { evidence: -1 }, "You knew what was coming before the loudspeaker finished."], [0.25, { evidence: 1 }, "The notice was full of words that meant nothing to anyone."]),
      c("Organize a complaint with the block", [0.55, { respect: 3, favors: 1, attention: 1 }, "The block signed a paper and the warden met a delegation."], [0.45, { respect: -1, injury: 1 }, "The guards picked out the loudest names first."]),
      c("Use the confusion for a quick trade", [0.6, { cigs: 2, favors: 1, evidence: 1 }, "Everyone was reading the notice while you moved cigarettes."], [0.4, { cigs: -1, evidence: 2 }, "A guard saw the trade while everyone else was reading."]),
    ]);
  ev("pe08", "neutral", "A message from the outside",
    "A visitor leaves a message at the desk: someone on the outside wants to know how you are holding up.",
    [
      c("Send a message back", [0.65, { favors: 1, attention: 1 }, "You sent the words you knew would not be read as a betrayal."], [0.35, { evidence: 2, attention: 2 }, "The message was read before it left the prison."]),
      c("Ask for money", [0.6, { favors: 1, cigs: 1 }, "Money came through the visitor's account and bought cigarettes."], [0.4, { attention: 2, evidence: 1 }, "The request looked like desperation to the wrong people."]),
      c("Tell them not to come back", [0.7, { evidence: -1, respect: 1 }, "You kept the outside away from the inside."], [0.3, { favors: -1 }, "They took the message as a warning and stayed away."]),
    ]);
  ev("pe09", "negative", "The guard with a grudge",
    "The guard who has had it in for you stops at your cell door and says tonight is going to be a long night.",
    [
      c("Keep your head down", [0.6, { respect: 1, injury: 1 }, "He looked for a reason and did not find one."], [0.4, { injury: 3, health: -4, respect: -1 }, "He found a reason in the way you looked at him."]),
      c("Bribe him through the cellmate", [0.55, { cigs: -2, favors: -1, injury: 0 }, "The money reached him and the night stayed quiet."], [0.45, { injury: 2, evidence: 2, cigs: -2 }, "He took the cigarettes and still made your night hard."]),
      c("File a complaint with the warden", [0.5, { respect: 2, attention: 1 }, "The complaint was noted and the guard was moved to another block."], [0.5, { respect: -2, injury: 2, evidence: 2 }, "The complaint reached the guard before it reached the warden."]),
    ]);
  ev("pe10", "positive", "A power shift on the block",
    "The crew that ran the phones is losing its grip. People are watching to see which way the block turns.",
    [
      c("Take the phones yourself", [0.55, { power: 8, respect: 4, cigs: 3, injury: 2 }, "You put two men on the phone room and the block paid in cigarettes."], [0.45, { injury: 3, respect: -2, evidence: 2 }, "The old crew pushed back and you ended up in the infirmary."]),
      c("Back the old crew", [0.6, { favors: 2, respect: 2 }, "They remembered who stood with them when things were shaky."], [0.4, { power: -1, respect: -1 }, "They lost anyway and your name was on the wrong list."]),
      c("Stay out of it", [0.65, { respect: 1 }, "You watched from your cell and kept your stash hidden."], [0.35, { respect: -1, favors: -1 }, "The winning side remembered who did not help."]),
    ]);
  ev("pe11", "positive", "A trader with cigarettes",
    "A man in the next block has a carton of cigarettes and needs something only you can get.",
    [
      c("Make the trade", [0.65, { cigs: 3, favors: 1 }, "The trade was clean and both sides were happy."], [0.35, { cigs: -1, evidence: 2 }, "A guard walked in mid-trade and took the carton."]),
      c("Drive a harder bargain", [0.55, { cigs: 4, respect: 1, favors: -1 }, "He paid more than he wanted to."], [0.45, { favors: -1, respect: -1 }, "He walked away and told people you were greedy."]),
      c("Do it as a favor", [0.6, { favors: 2, respect: 1 }, "You gave him the better end and now he owes you."], [0.4, { cigs: 0 }, "He took the favor and did not seem to notice it."]),
    ]);
  ev("pe12", "negative", "The tunnel floods",
    "Rain for three days has turned the lower wall damp. Your hiding place is wet and the floor is soft.",
    [
      c("Move everything tonight", [0.65, { contraband: { tools: -1 }, evidence: -1, tunnel: 0 }, "You moved the tools to a dry spot before the guards noticed."], [0.35, { contraband: { tools: -1 }, evidence: 3, injury: 1 }, "The floor collapsed under your hand while you were moving it."]),
      c("Leave it and hope it dries", [0.5, { tunnel: 1 }, "The water went down by morning and the tools were still hidden."], [0.5, { evidence: 2, respect: -1 }, "A guard saw the wet patch and started asking questions."]),
      c("Use the flooding as an excuse for a transfer", [0.55, { attention_: 0, respect: 1, favors: -1 }, "The block was moved while repairs were done."], [0.45, { respect: -1, evidence: 2 }, "The transfer did not happen and the guards searched during the chaos."]),
    ]);
  ev("pe13", "positive", "A letter from the other side",
    "A letter arrives with no return address. Inside is a name, a date and a promise of help.",
    [
      c("Trust the letter", [0.6, { favors: 2, rescue: 1 }, "Someone outside is keeping track of you."], [0.4, { evidence: 2, attention: 1 }, "The letter was a test. The guards opened it first."]),
      c("Ignore it", [0.7, { evidence: -1, respect: 1 }, "You burned the letter and kept your plans to yourself."], [0.3, { favors: -1 }, "The writer heard nothing and stopped trying."]),
      c("Use it to plan a way out", [0.55, { tunnel: 1, favors: 1 }, "The letter gave you a date to work toward."], [0.45, { evidence: 3, attention: 2 }, "A guard found the letter folded in your mattress."]),
    ]);
  ev("pe14", "negative", "A snitch in the laundry",
    "Someone has been telling the guards which cells hide contraband. Your name is on the list.",
    [
      c("Find the snitch before count", [0.55, { respect: 3, injury: 2, evidence: -1 }, "The block found him first and the laundry went quiet."], [0.45, { respect: -1, evidence: 3, injury: 2 }, "You accused the wrong man and the block turned on you."]),
      c("Move your stash and say nothing", [0.65, { evidence: -2, respect: 1 }, "Your cell came up clean and the snitch had nothing to show."], [0.35, { evidence: 3, contraband: { cigs: -2 } }, "The guards searched before you finished moving it."]),
      c("Bribe the snitch to change the story", [0.6, { cigs: -2, favors: -1, evidence: -2 }, "The story changed and the list disappeared."], [0.4, { evidence: 3, attention: 1 }, "He took the cigarettes and went straight to the guards."]),
    ]);
  ev("pe15", "neutral", "The phone line opens",
    "The block phone is free for a few minutes between shifts. Someone from your organization is waiting to hear from you.",
    [
      c("Call and give orders", [0.65, { power: 3, favors: 1, attention: 1 }, "The crew outside is still working the way you left it."], [0.35, { evidence: 3, attention: 3 }, "The line was tapped and the call became part of a file."]),
      c("Call and say nothing important", [0.7, { favors: 1, attention: -1 }, "You heard a friendly voice and kept the business out of it."], [0.3, { attention: 1 }, "The call was cut off before it finished."]),
      c("Skip the call and stay quiet", [0.65, { evidence: -1, respect: 1 }, "You let the outside run itself for another month."], [0.35, { favors: -1, respect: -1 }, "The crew thought you had forgotten them."]),
    ]);
  ev("pe16", "positive", "A guard who is tired",
    "The night guard has been asleep on his chair for an hour. The corridor is quiet and the keys are on the desk.",
    [
      c("Copy the keys", [0.55, { tunnel: 1, contraband: { tools: 1 }, evidence: 1 }, "A bar of soap and thirty seconds gave you a copy."], [0.45, { respect: -1, evidence: 3, injury: 1 }, "He woke up while you were reaching for the desk."]),
      c("Leave it and go back to bed", [0.7, { evidence: -1 }, "You slept and the keys stayed on the desk."], [0.3, { respect: -1 }, "Another inmate saw you look at the keys and found them first."]),
      c("Wake him and tell him the block is quiet", [0.65, { favors: 1, respect: 2 }, "He was grateful and remembered it later."], [0.35, { attention: 2 }, "The warden heard a guard was asleep and blamed the block."]),
    ]);
})();
