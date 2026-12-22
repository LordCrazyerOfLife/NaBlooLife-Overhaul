/* Crime Update: shared events, part A (Police 12, Rivals 12). */
(() => {
  "use strict";
  const E = (window.FL_CRIME_EVENTS ||= []);
  const ev = (id, cat, tone, title, text, choices, cond) => E.push({ id, cat, tone, title, text, choices, cond: cond || null });
  const c = (label, ...outs) => ({ label, outcomes: outs.map(([p, fx, text]) => ({ p, fx: fx || {}, text })) });

  // ------------------------------------------------------------ Police (12)
  ev("pl01", "Police", "negative", "A patrol car slows down",
    "A patrol car slows beside you. The officer looks at your shoes, then at your face, then at your hands.",
    [
      c("Keep walking and nod", [0.7, { attention: 2, reputation: 0 }, "The car rolled on. Your face stayed in the officer's memory."], [0.3, { attention: 5, evidence: 2 }, "The car pulled over and the officer wrote down your name."]),
      c("Ask what this is about", [0.45, { attention: 3 }, "You spoke first. The officer let you go with a warning."], [0.55, { attention: 6, evidence: 2, wanted: 2 }, "The officer did not like the question and ran your ID."]),
      c("Slide a folded bill", [0.55, { attention: -5, money: -300 }, "The bill disappeared under a clipboard and the car moved on."], [0.45, { attention: 8, evidence: 4, wanted: 3 }, "The officer took the money, then took your name."]),
    ]);
  ev("pl02", "Police", "negative", "A knock before sunrise",
    "Someone knocks at your door before sunrise. Through the curtain you see two plain clothes detectives and a marked car at the curb.",
    [
      c("Talk through the door", [0.6, { attention: 3, evidence: 1 }, "You answered every question through the wood. They left after twenty minutes."], [0.4, { attention: 6, evidence: 3 }, "They stayed longer, took notes and asked where you were last night."]),
      c("Leave by the back window", [0.55, { attention: 5, evidence: 2, wanted: 1 }, "You were three streets away before they broke the door in."], [0.45, { attention: 9, evidence: 5, wanted: 4 }, "A neighbor saw you climb out and told the detectives everything."]),
      c("Come out with your hands empty", [0.7, { attention: -2, evidence: -1 }, "They searched you, found nothing and left a card."], [0.3, { attention: 4, evidence: 2, wanted: 2 }, "They took you downtown for six hours of questions."]),
    ]);
  ev("pl03", "Police", "neutral", "An envelope with no name",
    "A detective you have never met sits beside you at a diner counter and leaves a plain envelope under his coffee cup.",
    [
      c("Open it in the car", [0.65, { attention: -4, evidence: -2, money: -500 }, "It held a name, a date and a price. The deal was understood."], [0.35, { attention: 6, evidence: 3, wanted: 2 }, "It was a photograph of you from last week. The message was clear."]),
      c("Leave it on the counter", [0.5, { attention: 2 }, "You walked out. The detective did not follow."], [0.5, { attention: 5, evidence: 2 }, "He picked it up and wrote something in a small notebook."]),
      c("Pass it to a fixer", [0.7, { attention: -3, evidence: -2, money: -800, contacts: 1 }, "Your fixer made a call and the envelope became a favor owed."], [0.3, { attention: 4, evidence: 2 }, "The fixer said the detective was not for sale."]),
    ]);
  ev("pl04", "Police", "negative", "Stop and search",
    "Two officers block the pavement and tell you to put your hands on the wall. A third one watches the street.",
    [
      c("Stay calm and let them search", [0.7, { attention: 1 }, "They found nothing. One of them took your name."], [0.3, { attention: 5, evidence: 2, wanted: 2 }, "They held you for an hour and wrote a report."]),
      c("Make a joke", [0.4, { attention: 3 }, "One officer almost laughed. Almost."], [0.6, { attention: 7, evidence: 2, health: -4 }, "One officer made sure the cuffs were too tight."]),
      c("Run", [0.35, { attention: 6, wanted: 3 }, "You lost them in the market lanes."], [0.65, { attention: 10, evidence: 4, wanted: 6, health: -8 }, "They caught you two blocks away and charged you with resisting."]),
    ]);
  ev("pl05", "Police", "negative", "A witness statement",
    "A witness has come forward and picked your photograph out of a book of faces.",
    [
      c("Pay a visit to the witness", [0.55, { evidence: -5, attention: 4, rivalry: 2 }, "The witness withdrew the statement the next morning."], [0.45, { evidence: 3, attention: 8, wanted: 3, spare: true }, "The witness called the detectives from the bathroom and told them you came."]),
      c("Let the lawyer handle it", [0.6, { evidence: -2, money: -800 }, "Your lawyer filed a motion and the statement became a problem for the court."], [0.4, { evidence: 3, attention: 3 }, "The motion failed. The statement stayed in the file."]),
      c("Change the way you look", [0.7, { attention: -4, evidence: -2, wanted: -2 }, "A haircut, glasses and a different coat. The photograph did not match."], [0.3, { attention: 2, evidence: 1 }, "It helped a little. The witness still pointed at you."]),
    ]);
  ev("pl06", "Police", "negative", "Search warrant ready",
    "Word comes from the court: a search warrant is signed for your address and a unit is on the way.",
    [
      c("Clean the place in ten minutes", [0.65, { evidence: -6, attention: 2 }, "By the time the door came off its hinges, there was nothing to find."], [0.35, { evidence: 5, wanted: 3, money: -1000 }, "They found something you forgot in the back of a drawer."]),
      c("Meet them at the door", [0.5, { attention: 2, evidence: -1 }, "You watched them tear the rooms apart and left with empty bags."], [0.5, { evidence: 4, wanted: 2 }, "They found enough to keep the case open."]),
      c("Stay somewhere else", [0.55, { attention: 4, evidence: -3, wanted: 1 }, "They searched an empty flat and left a notice on the door."], [0.45, { attention: 6, evidence: 2, wanted: 3 }, "A neighbor told them where you were staying."]),
    ]);
  ev("pl07", "Police", "negative", "A wiretap you didn't expect",
    "A contact tells you the line you use for business has been flagged. Every call from now on may be recorded.",
    [
      c("Ditch every phone", [0.7, { evidence: -4, attention: -2, money: -300, contacts: -1 }, "New numbers, new handsets, old habits kept short."], [0.3, { evidence: 2, attention: 4 }, "Someone kept the old number on for one more week."]),
      c("Feed them false plans", [0.6, { evidence: -5, attention: 3, reputation: 2 }, "The police listened to a robbery that never happened."], [0.4, { evidence: 5, attention: 5, wanted: 2 }, "The false plans were too clean. They knew you knew."]),
      c("Keep talking like nothing happened", [0.4, { evidence: 2, attention: 2 }, "You gave nothing away by accident."], [0.6, { evidence: 7, wanted: 4, attention: 4 }, "One call was enough. They have your voice on tape."]),
    ]);
  ev("pl08", "Police", "neutral", "A crooked cop with a price",
    "A street cop pulls you into an alley, looks up and down and asks if you need a friend inside the precinct.",
    [
      c("Buy the friendship", [0.7, { attention: -6, evidence: -3, money: -1200, contacts: 1 }, "He became a useful name to call at the right hour."], [0.3, { attention: 5, evidence: 3, money: -1200 }, "He took the money and opened a file on you the same night."]),
      c("Tell him you'll think about it", [0.55, { attention: 1 }, "He gave you a number and walked away."], [0.45, { attention: 4 }, "He told his partner you were a difficult one."]),
      c("Walk away", [0.6, { attention: 2 }, "He watched you go without a word."], [0.4, { attention: 6, wanted: 2 }, "Your name showed up in the wrong report the next week."]),
    ]);
  ev("pl09", "Police", "negative", "The evidence room leaks",
    "A clerk from the courthouse is telling people that evidence from your case has gone missing.",
    [
      c("Find the clerk first", [0.6, { evidence: -5, attention: 2, money: -900 }, "The missing pieces stayed missing and the clerk got a new watch."], [0.4, { evidence: 3, attention: 5, wanted: 2 }, "The clerk recorded the conversation and handed it over."]),
      c("Have your lawyer demand a review", [0.65, { evidence: -3, wanted: -1, money: -700 }, "The chain of custody was broken and the case weakened."], [0.35, { evidence: 2, attention: 2 }, "The review found no fault and cost you a fee."]),
      c("Lay low and wait", [0.5, { attention: 1, evidence: -1 }, "The leak became old news in a week."], [0.5, { attention: 5, evidence: 3, wanted: 2 }, "The clerk sold the story to a reporter."]),
    ]);
  ev("pl10", "Police", "negative", "An informant in the crew",
    "Someone in your crew has been meeting a detective in a parked car on the north side.",
    [
      c("Find out who it is", [0.65, { evidence: -4, attention: 3, loyalty: 4, rivalry: 2 }, "You found the informant and sent them out of town with a warning."], [0.35, { evidence: 4, wanted: 3, loyalty: -6 }, "Your questions pushed the informant to run to the police with more names."]),
      c("Feed the crew false information", [0.6, { evidence: -3, attention: 1, loyalty: 2 }, "Three different lies went out and the police followed the wrong one."], [0.4, { evidence: 2, attention: 4 }, "The informant did not take the bait."]),
      c("Change every plan and wait", [0.55, { attention: 2, evidence: -2 }, "The crew went quiet until the heat died down."], [0.45, { attention: 5, evidence: 3, loyalty: -4 }, "The silence made everyone nervous and the informant used it."]),
    ]);
  ev("pl11", "Police", "negative", "Roadblock on the main road",
    "Blue lights across both lanes. Every car is being checked and every trunk opened.",
    [
      c("Turn off before the light", [0.65, { attention: 2 }, "You took the farm road and came out clean."], [0.35, { attention: 5, evidence: 2, wanted: 1 }, "A patrol car followed you down the farm road."]),
      c("Drive through slow and smile", [0.55, { attention: 1 }, "The officer looked at your papers, then waved you on."], [0.45, { attention: 5, evidence: 3 }, "They opened the trunk and found the smell of something wrong."]),
      c("Abandon the car", [0.6, { attention: 3, money: -700 }, "You walked to the next town and left the car to the police."], [0.4, { attention: 6, evidence: 3 }, "The car had fingerprints and a payment book inside."]),
    ]);
  ev("pl12", "Police", "neutral", "A detective who wants a deal",
    "A detective calls and says he can make a lot of your paperwork go away if you tell him about someone bigger.",
    [
      c("Hear him out", [0.55, { evidence: -3, loyalty: -3, attention: -1 }, "You gave him a name that mattered and kept the rest to yourself."], [0.45, { attention: 5, evidence: 3, loyalty: -6 }, "He asked for more than you were willing to give. The talk changed nothing."]),
      c("Give him a rival's name", [0.65, { rivalry: 4, evidence: -3, attention: -2 }, "He wrote it down and closed one file to open another."], [0.35, { rivalry: 6, attention: 4, wanted: 2, spare: true }, "The rival heard about the conversation before the detective did."]),
      c("Refuse and call your lawyer", [0.6, { attention: 2, evidence: -1, money: -600 }, "Your lawyer ended the call and filed the proper papers."], [0.4, { attention: 5, evidence: 2 }, "The detective took the refusal as a sign of something to prove."]),
    ]);

  // ------------------------------------------------------------ Rivals (12)
  ev("rv01", "Rivals", "negative", "A rival crew on your street",
    "A rival crew has started parking on your corner and telling your people to move along.",
    [
      c("Show up with your crew", [0.6, { rivalry: -5, reputation: 3, attention: 3 }, "They saw the numbers and found another corner to stand on."], [0.4, { rivalry: 6, health: -8, attention: 5 }, "A fight started and both sides left with bruises."]),
      c("Buy them a drink and talk", [0.55, { rivalry: -4, money: -200, loyalty: 1 }, "You worked out a line nobody crosses without a meeting."], [0.45, { rivalry: 3, reputation: -2 }, "They took the drink and laughed at the line."]),
      c("Call the police on them", [0.65, { rivalry: -3, attention: -1, reputation: -2 }, "The patrol car cleared the corner and nobody knew who called."], [0.35, { rivalry: 5, attention: 3, reputation: -3 }, "They figured out who called and told everyone."]),
    ]);
  ev("rv02", "Rivals", "negative", "A stolen chain of product",
    "A rival crew hit one of your runners and walked away with a bag of cash and product.",
    [
      c("Hit them back tonight", [0.55, { rivalry: -4, attention: 4, reputation: 4, health: -5 }, "You took back more than they stole and left the message at their door."], [0.45, { rivalry: 7, health: -10, attention: 6 }, "It was a trap. Two of your people ended up in the clinic."]),
      c("Put a price on the bag", [0.6, { rivalry: -2, money: -800, contacts: 1, reputation: 2 }, "Word went out and the bag came back through a third party."], [0.4, { rivalry: 4, money: -800, reputation: -1 }, "The bag was gone and so was your money."]),
      c("Swallow it and tighten your routes", [0.7, { rivalry: 1, loyalty: -1, attention: -1 }, "You changed every route and kept your people close."], [0.3, { rivalry: 4, reputation: -3, loyalty: -3 }, "The crew read it as weakness."]),
    ]);
  ev("rv03", "Rivals", "neutral", "A rival boss wants a sit-down",
    "A message comes through a bartender: a rival boss wants a sit-down, no guns, one man each.",
    [
      c("Go alone", [0.6, { rivalry: -6, reputation: 3, attention: 1 }, "You agreed on a border nobody crosses and both sides went home."], [0.4, { rivalry: 4, health: -6, reputation: -1 }, "It was not a sit-down. It was an ambush."]),
      c("Send a lieutenant", [0.55, { rivalry: -3, loyalty: 2 }, "Your lieutenant came back with a deal and no bruises."], [0.45, { rivalry: 2, loyalty: -2 }, "The meeting went badly and your lieutenant took the blame."]),
      c("Ignore the message", [0.5, { rivalry: 2 }, "The message was repeated with less patience."], [0.5, { rivalry: 5, attention: 2 }, "The boss took the silence as an insult."]),
    ]);
  ev("rv04", "Rivals", "negative", "A rival's cheap product",
    "A rival crew is selling cheap product in your area and pulling your customers away by the week.",
    [
      c("Cut your prices to match", [0.6, { money: -700, loyalty: 2, rivalry: 2 }, "Your people kept their customers and lost money doing it."], [0.4, { money: -900, reputation: -2 }, "The price war went on longer than you could pay for."]),
      c("Warn the corners about the quality", [0.65, { reputation: 3, rivalry: 3, attention: 1 }, "Word got around that the cheap product puts people in the hospital."], [0.35, { rivalry: 5, reputation: 1, attention: 3 }, "The warning turned into a shouting match in the street."]),
      c("Go to the supplier", [0.6, { contacts: 1, rivalry: -2, attention: -1 }, "You found out who was feeding them and slowed the supply."], [0.4, { rivalry: 3, money: -500 }, "The supplier took both of your money and sold to both of you."]),
    ]);
  ev("rv05", "Rivals", "negative", "A threat delivered in person",
    "Two men in clean jackets walk into your spot, look around and say your business days are over.",
    [
      c("Stand your ground", [0.55, { reputation: 4, rivalry: 3, health: -6 }, "They left with the message still in their throats."], [0.45, { reputation: -2, health: -12, rivalry: 4 }, "They had bricks in their hands and friends in the street."]),
      c("Get them to sit down", [0.6, { loyalty: 2, attention: -1 }, "You talked for an hour and learned who sent them."], [0.4, { rivalry: 3, reputation: -2 }, "The talk convinced them you could be moved."]),
      c("Pull out of the spot for now", [0.65, { rivalry: -2, money: -600, reputation: -1 }, "You gave ground to keep your people safe."], [0.35, { rivalry: 2, reputation: -4, loyalty: -2 }, "The street saw you leave and drew its own conclusion."]),
    ]);
  ev("rv06", "Rivals", "positive", "A rival leaves a door open",
    "One of your rival's men is angry about his cut and leaves a back door unlocked for a price.",
    [
      c("Pay him and walk in", [0.65, { money: 800, reputation: 2, rivalry: 3 }, "The raid was quiet and profitable."], [0.35, { attention: 4, evidence: 3, health: -5 }, "It was a setup and the door closed behind you."]),
      c("Use it to take their stash", [0.6, { money: 1600, reputation: 3, rivalry: -2, attention: 2 }, "Most of the stash went out the back with your people."], [0.4, { evidence: 4, attention: 5, money: -300 }, "A neighbor called the police while you were still inside."]),
      c("Tell the rival boss about him", [0.6, { rivalry: -4, reputation: 1, attention: -1 }, "The boss believed your story and took care of his own problem."], [0.4, { rivalry: 4, reputation: -2 }, "He thought the informant was you."]),
    ]);
  ev("rv07", "Rivals", "negative", "A load goes missing",
    "A load disappears between the handoff and the spot. Nobody knows where it went.",
    [
      c("Question everyone on the route", [0.6, { loyalty: -2, reputation: 2, attention: 1 }, "You found the driver who sold the load to a rival."], [0.4, { loyalty: -5, attention: 3, reputation: -1 }, "Your questions scared the wrong people and nobody talked."]),
      c("Assume the rival took it and hit them", [0.5, { rivalry: 5, attention: 4, health: -4 }, "The hit made you feel better. It did not bring the load back."], [0.5, { reputation: 3, rivalry: -3, attention: 3 }, "It was the rival, and they paid for it."]),
      c("Eat the loss and change the route", [0.7, { money: -700, loyalty: 1, rivalry: -1 }, "You kept the crew together and made sure it could not happen twice."], [0.3, { money: -900, reputation: -2 }, "Word got out that your loads were easy to take."]),
    ]);
  ev("rv08", "Rivals", "neutral", "A shared enemy",
    "A third crew is getting too big for everyone. Two different rivals hint that they want to work with you on it.",
    [
      c("Join the alliance", [0.6, { rivalry: -5, reputation: 3, loyalty: 1 }, "Three crews moved together and the big one lost its corner."], [0.4, { rivalry: 6, reputation: -1, attention: 3 }, "The alliance broke halfway through the job."]),
      c("Stay out and watch", [0.6, { attention: -2, rivalry: -1, reputation: 1 }, "You watched them fight it out and picked up what they dropped."], [0.4, { rivalry: 3, attention: 2 }, "They remembered who did not answer the call."]),
      c("Sell information to both sides", [0.55, { money: 1200, rivalry: 2, attention: 2 }, "Both sides paid for what they wanted to hear."], [0.45, { rivalry: 6, reputation: -3, attention: 4 }, "Both sides found out and neither one forgot."]),
    ]);
  ev("rv09", "Rivals", "negative", "A rival starts a rumor",
    "A rumor is going around that you are working with the police.",
    [
      c("Face the rumor in public", [0.6, { reputation: 3, loyalty: 2, rivalry: -2 }, "You stood on a crate in the market and the street believed you."], [0.4, { reputation: -2, loyalty: -3, rivalry: 3 }, "The words came out wrong and the rumor grew louder."]),
      c("Find who started it", [0.65, { reputation: 2, rivalry: -1, attention: 1 }, "A rival paid a barber to say it. The barber stopped talking."], [0.35, { loyalty: -2, attention: 3, rivalry: 2 }, "You accused the wrong man."]),
      c("Lay low until it passes", [0.55, { reputation: -1, attention: -2 }, "The rumor faded when the next rumor arrived."], [0.45, { reputation: -3, loyalty: -2, rivalry: 2 }, "The quiet looked like a confession."]),
    ]);
  ev("rv10", "Rivals", "positive", "A rival's driver wants out",
    "A driver from the other crew says he will bring his truck and his cargo to you if you can protect his family.",
    [
      c("Bring him in", [0.65, { money: 900, contacts: 1, loyalty: 2, rivalry: 4 }, "The truck arrived before dawn. So did his family."], [0.35, { rivalry: 5, attention: 4, health: -4 }, "The rival boss found out first and the driver was not so lucky."]),
      c("Take the truck, send him away", [0.6, { money: 1200, reputation: 1, rivalry: 2 }, "You took the cargo and gave him a bus ticket."], [0.4, { money: 500, attention: 4, rivalry: 3 }, "He talked and the whole exchange became a story."]),
      c("Tell him to stay put and wait", [0.55, { contacts: 2, attention: -1 }, "You kept a line open for later."], [0.45, { rivalry: 3, reputation: -1 }, "The rival noticed him looking at your side of the street."]),
    ]);
  ev("rv11", "Rivals", "negative", "A warning shot",
    "Someone puts two bullets through the front window of your place one night.",
    [
      c("Move the family first", [0.7, { attention: 2, loyalty: 2, reputation: -1 }, "Everyone slept somewhere else and nobody was hurt."], [0.3, { health: -8, attention: 4, reputation: -2 }, "One of the rounds found a wall next to someone you love."]),
      c("Set a trap for the next visit", [0.55, { rivalry: -3, attention: 3, reputation: 2, health: -4 }, "The next crew came back and walked into two of your people."], [0.45, { health: -10, attention: 5, rivalry: 4 }, "They came with more men than your trap expected."]),
      c("Call the police and report it", [0.6, { attention: -1, reputation: -1, evidence: 1 }, "A report was filed. Nothing came of it except a case number."], [0.4, { attention: 3, reputation: -2 }, "The police took the chance to look around your place."]),
    ]);
  ev("rv12", "Rivals", "neutral", "A seized shipment",
    "A rival's shipment has been seized by the police. The product is sitting in an evidence warehouse with one guard.",
    [
      c("Take it from the warehouse", [0.5, { money: 1400, evidence: 3, attention: 4 }, "You walked out with the product and the police added a bag to the theft report."], [0.5, { evidence: 6, attention: 6, wanted: 3, health: -4 }, "The warehouse had two guards and a camera."]),
      c("Tip off the rival where it is", [0.6, { rivalry: -4, reputation: 2, attention: -1 }, "They got their product back and owed you one."], [0.4, { rivalry: 2, reputation: -1, attention: 2 }, "They thought you were behind the seizure."]),
      c("Leave it for the courts", [0.65, { attention: -2, rivalry: 1 }, "You watched from a distance while the evidence went to court."], [0.35, { rivalry: 3, reputation: -1 }, "The rival lost everything and blamed the street."]),
    ]);
})();
