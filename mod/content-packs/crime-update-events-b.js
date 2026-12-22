/* Crime Update: shared events, part B (Organization 13, Luck 13). */
(() => {
  "use strict";
  const E = (window.FL_CRIME_EVENTS ||= []);
  const ev = (id, cat, tone, title, text, choices, cond) => E.push({ id, cat, tone, title, text, choices, cond: cond || null });
  const c = (label, ...outs) => ({ label, outcomes: outs.map(([p, fx, text]) => ({ p, fx: fx || {}, text })) });

  // ------------------------------------------------------------ Organization (13)
  ev("or01", "Organization", "positive", "A good week",
    "The books look better than they have in months. There is extra money in the box and the crew knows it.",
    [
      c("Pay bonuses", [0.75, { money: -600, loyalty: 8, reputation: 1 }, "The crew walked taller and the word was that you pay well."], [0.25, { money: -600, loyalty: 4 }, "The bonuses were smaller than the crew hoped."]),
      c("Put it back into the business", [0.65, { money: 800, contacts: 1, attention: 1 }, "The money bought new phones, new routes and new ears."], [0.35, { attention: 3, evidence: 1 }, "One of the new deals brought attention from the wrong people."]),
      c("Keep it quiet", [0.7, { money: 700, loyalty: -2, evidence: -1 }, "The cash went into the wall and nobody asked questions."], [0.3, { loyalty: -4, reputation: -1 }, "The crew noticed the extra money leaving and not coming back."]),
    ]);
  ev("or02", "Organization", "negative", "A crew member is short",
    "The count is short again. One of your people has been taking a little from every job.",
    [
      c("Confront them alone", [0.6, { loyalty: 2, reputation: 2, money: 300 }, "They gave back what was left and swore it would not happen again."], [0.4, { loyalty: -4, reputation: -2, attention: 2 }, "The argument spilled into the street and people saw it."]),
      c("Take it out of their cut", [0.7, { money: 200, loyalty: -1 }, "The debt was settled in the books and the crew moved on."], [0.3, { loyalty: -3, reputation: -1 }, "The crew thought the punishment was too light."]),
      c("Let them go", [0.65, { loyalty: 1, contacts: -1 }, "They left with their tools and their silence."], [0.35, { loyalty: -3, evidence: 2, attention: 2 }, "They left and talked to someone on the way out."]),
    ]);
  ev("or03", "Organization", "neutral", "A new recruit",
    "A young guy from the block keeps showing up where the crew works, asking for a chance.",
    [
      c("Give him a small job", [0.6, { loyalty: 2, contacts: 1, reputation: 1, attention: 1 }, "He did the job and did not talk about it."], [0.4, { attention: 3, evidence: 2, loyalty: -1 }, "He talked about it, to the wrong person."]),
      c("Send him home", [0.65, { reputation: -1 }, "He went home and came back the next week."], [0.35, { reputation: -2, rivalry: 1 }, "He went to a rival crew instead and told them what he saw."]),
      c("Test his nerve first", [0.6, { loyalty: 1, reputation: 2 }, "He passed the test and the crew accepted him."], [0.4, { health: -4, attention: 2 }, "The test got loud and somebody called the police."]),
    ]);
  ev("or04", "Organization", "negative", "An old debt comes due",
    "A week before the job, an old supplier shows up saying you still owe money from a deal you thought was closed.",
    [
      c("Pay what he asks", [0.65, { money: -700, loyalty: 1, contacts: 1 }, "The supplier left satisfied and the crew respected the decision."], [0.35, { money: -700, reputation: -1 }, "He took the money and told everyone how easy you were."]),
      c("Negotiate a smaller sum", [0.55, { money: -300, contacts: 1 }, "You settled for a fraction and kept the relationship."], [0.45, { attention: 2, rivalry: 2, money: -300 }, "He agreed, then went looking for someone to back his claim."]),
      c("Refuse to pay", [0.5, { reputation: 2, rivalry: 3, health: -4 }, "You stood your ground. He left with a warning."], [0.5, { rivalry: 4, attention: 3, money: -500 }, "He made trouble in the street and you paid to make it stop."]),
    ]);
  ev("or05", "Organization", "positive", "A gift from a friend",
    "A friend in another crew sends over a crate as a gesture. No note, no request, just the crate.",
    [
      c("Accept it and send thanks", [0.7, { contacts: 1, loyalty: 2, reputation: 1 }, "The friendship got stronger and the favor was noted."], [0.3, { contacts: 1, attention: 2 }, "The crate was being watched. Your man on the street saw the tail."]),
      c("Ask what they want in return", [0.65, { contacts: 2, attention: 1 }, "They laughed and said they would call when they needed something."], [0.35, { rivalry: 2, reputation: -1 }, "The question offended them."]),
      c("Refuse politely", [0.6, { reputation: 1, loyalty: 1 }, "You sent it back with a bottle and kept the peace."], [0.4, { contacts: -1, reputation: -1 }, "They took the refusal as an insult."]),
    ]);
  ev("or06", "Organization", "negative", "A leak inside the crew",
    "A plan only three people knew about is being talked about in bars across town.",
    [
      c("Question the three quietly", [0.6, { loyalty: 2, evidence: -2, attention: 1 }, "You found the talker and moved them out of the planning."], [0.4, { loyalty: -3, attention: 3, evidence: 2 }, "The three started guarding their words around you."]),
      c("Cancel the job", [0.7, { attention: -1, money: -300 }, "The plan died and whoever was talking lost their leverage."], [0.3, { reputation: -2, rivalry: 2 }, "The cancelling made people think you were losing your nerve."]),
      c("Change the plan and watch", [0.65, { loyalty: 1, evidence: -2, reputation: 2 }, "You fed one version to each man and saw which version reached the street."], [0.35, { attention: 2, evidence: 2 }, "Nobody talked, so the leak stayed a mystery."]),
    ]);
  ev("or07", "Organization", "neutral", "A sit-down over territory",
    "Your crew and a neighboring crew are stepping on each other's corners. A sit-down is called.",
    [
      c("Claim the block you hold", [0.6, { reputation: 3, rivalry: 2, attention: 1 }, "They accepted the line and moved their people off it."], [0.4, { rivalry: 4, reputation: -1, health: -4 }, "The meeting ended with chairs turned over."]),
      c("Offer a split", [0.65, { rivalry: -3, loyalty: 1, attention: -1 }, "Both crews took half and worked it without trouble."], [0.35, { reputation: -2, rivalry: 2, money: -300 }, "Your crew thought you gave away too much."]),
      c("Send someone else to talk", [0.55, { attention: -1, loyalty: -1 }, "Your representative held the line and came back with a deal."], [0.45, { reputation: -2, rivalry: 2 }, "They took your absence as an insult."]),
    ]);
  ev("or08", "Organization", "positive", "A favor called in",
    "Someone you helped a long time ago calls to say they are good for a favor.",
    [
      c("Use it for a clean contact", [0.7, { contacts: 2, evidence: -1 }, "The favor became a name that opens doors."], [0.3, { contacts: 1, attention: 1 }, "The contact was useful but noisy."]),
      c("Ask for cash", [0.75, { money: 900, reputation: -1 }, "Money changed hands and the favor was done."], [0.25, { money: 400, reputation: -2 }, "They paid less than expected and seemed relieved."]),
      c("Save it for later", [0.65, { loyalty: 1, reputation: 1 }, "The favor stayed on the shelf, ready when needed."], [0.35, { contacts: 1 }, "They were not sure they could keep it open forever."]),
    ]);
  ev("or09", "Organization", "negative", "The police visit a family member",
    "Detectives went to your mother's house asking questions about you. She is shaken.",
    [
      c("Go and see her", [0.65, { loyalty: 3, reputation: 1, attention: 2 }, "You calmed her down and told her as little as you could."], [0.35, { attention: 5, evidence: 2, health: -4 }, "A patrol car followed you all the way there and back."]),
      c("Send a lawyer and stay away", [0.6, { money: -500, attention: -1, loyalty: 1 }, "The lawyer answered every question and nobody was bothered again."], [0.4, { attention: 3, loyalty: -2 }, "She felt abandoned and the detectives came back."]),
      c("Move her to a safer place", [0.7, { money: -800, attention: 1, loyalty: 3 }, "She is somewhere quiet now, with a phone that only you have the number for."], [0.3, { attention: 4, evidence: 2, loyalty: 1 }, "The move was noticed and the new address was not as quiet as hoped."]),
    ]);
  ev("or10", "Organization", "neutral", "A new lieutenant in the crew",
    "One of your people is asking to run a crew of their own.",
    [
      c("Give them a crew", [0.65, { loyalty: 4, contacts: 1, attention: 1 }, "They took the job seriously and their crew produced."], [0.35, { loyalty: -2, evidence: 2, attention: 2 }, "They made a mess in their first week."]),
      c("Keep them where they are", [0.6, { reputation: -1, loyalty: -2 }, "They stayed where they were, but not happily."], [0.4, { attention: 1, loyalty: -1 }, "They took the answer quietly and started looking around."]),
      c("Give them a test first", [0.6, { reputation: 2, loyalty: 2 }, "They passed and earned the job."], [0.4, { loyalty: -1, attention: 2 }, "The test got out of hand and cost you a favor."]),
    ]);
  ev("or11", "Organization", "positive", "A rival's man wants to jump",
    "A soldier from another organization says he is tired of his boss and wants to join you.",
    [
      c("Take him in", [0.6, { contacts: 1, loyalty: 2, rivalry: 4 }, "He brought his experience and a list of names."], [0.4, { evidence: 3, attention: 3, rivalry: 3 }, "He was still reporting to his old boss the whole time."]),
      c("Use him for information only", [0.7, { contacts: 2, evidence: -1, attention: 1 }, "He told you what you needed to know without wearing your colors."], [0.3, { rivalry: 2, attention: 2 }, "His old boss noticed the conversations."]),
      c("Turn him down", [0.65, { loyalty: 1, reputation: 1 }, "He went back home and kept his mouth shut."], [0.35, { rivalry: 2, reputation: -1 }, "He went back home and told his boss you had spoken."]),
    ]);
  ev("or12", "Organization", "negative", "A raid on your base",
    "Someone tipped the police about the place where you keep your cash and your equipment.",
    [
      c("Get everything out first", [0.65, { money: -300, evidence: -2, attention: 2 }, "The place was empty when the police came through the door."], [0.35, { evidence: 5, attention: 5, wanted: 2 }, "They found a weapon and a notebook."]),
      c("Move the base across town", [0.6, { money: -700, attention: -1, evidence: -1, contacts: 1 }, "New locks, new roof, new faces around it."], [0.4, { attention: 4, evidence: 3, money: -700 }, "The new place was watched before you ever got the keys."]),
      c("Leave the bait and watch", [0.55, { evidence: -2, attention: 1, contacts: 2 }, "You watched who came to the police and found the leak."], [0.45, { attention: 4, evidence: 3 }, "The trap was too obvious and the police searched somewhere else."]),
    ]);
  ev("or13", "Organization", "positive", "A seat at the table",
    "For the first time, the older bosses invite you to sit at the table instead of standing outside the door.",
    [
      c("Speak plainly and claim your place", [0.65, { reputation: 5, contacts: 2, loyalty: 2 }, "They listened. The door opened a little wider."], [0.35, { rivalry: 3, reputation: -2, attention: 2 }, "One of the older bosses did not like your tone."]),
      c("Listen and say little", [0.7, { reputation: 2, contacts: 1, evidence: -1 }, "You learned more than you gave away."], [0.3, { reputation: -1, rivalry: 1 }, "They read the silence as nothing to offer."]),
      c("Bring a gift for the table", [0.7, { money: -900, reputation: 4, contacts: 2 }, "The gesture was noted and remembered."], [0.3, { money: -900, reputation: 1 }, "The gift was taken and nothing more was said."]),
    ]);

  // ------------------------------------------------------------ Luck (13)
  ev("lk01", "Luck", "positive", "A bag on the street",
    "A leather bag lies open on the pavement with a wallet and a phone inside. No one is looking.",
    [
      c("Take it and walk", [0.7, { money: 500, attention: 1 }, "You were around the corner before the owner came back."], [0.3, { money: 300, attention: 3, evidence: 1 }, "The owner came back and saw your face."]),
      c("Hand it to the police", [0.65, { attention: -2, reputation: 1 }, "The officer at the desk thanked you and wrote your name in a book."], [0.35, { attention: 2, reputation: 1 }, "The officer ran your name before he thanked you."]),
      c("Leave it where it is", [0.7, { reputation: 0, evidence: -1 }, "You walked past and kept your hands clean."], [0.3, { attention: 1 }, "Someone watched you look at the bag and then walk away."]),
    ]);
  ev("lk02", "Luck", "positive", "A winning ticket",
    "A scratch ticket in your coat pocket pays out more than you expected.",
    [
      c("Cash it quickly", [0.7, { money: 700, attention: 1 }, "The clerk paid it out and you were gone before he counted twice."], [0.3, { money: 400, attention: 2 }, "The clerk took a copy of your ID for the payout log."]),
      c("Give it to a friend to cash", [0.65, { money: 500, loyalty: 1, contacts: 1 }, "Your friend cashed it and kept their mouth shut."], [0.35, { money: 0, loyalty: -1 }, "Your friend cashed it and kept the money."]),
      c("Frame the ticket", [0.6, { money: -50, reputation: 1 }, "You kept it as a reminder that the year was on your side."], [0.4, { money: -50, reputation: -1 }, "It looked small on the wall."]),
    ]);
  ev("lk03", "Luck", "negative", "A flat tire at the wrong time",
    "A tire goes flat on a dark road while the car is carrying something that should not be found.",
    [
      c("Change it fast", [0.6, { health: -2, attention: 2 }, "The spare held and you were moving again in ten minutes."], [0.4, { attention: 4, evidence: 2, health: -4 }, "A patrol car stopped to ask if you needed help."]),
      c("Call a contact for a truck", [0.65, { money: -200, attention: -1, contacts: 1 }, "The truck came, the car was towed and nothing was found."], [0.35, { money: -300, attention: 3, evidence: 2 }, "The contact took his time and the road got busy."]),
      c("Leave the car and walk", [0.6, { attention: 1, money: -300 }, "You walked to the next town and left the car to the dark."], [0.4, { attention: 5, evidence: 3 }, "The car was found before morning with your prints on the wheel."]),
    ]);
  ev("lk04", "Luck", "positive", "A street tip",
    "A kid on a bicycle says a rival crew left a truck unguarded behind the old bakery.",
    [
      c("Check it out yourself", [0.65, { money: 600, attention: 1 }, "The truck was real and nobody was around."], [0.35, { attention: 4, health: -5 }, "It was a trap set by the rival crew."]),
      c("Pay the kid for more details", [0.7, { money: 900, contacts: 1, money2: 0 }, "The details were good and the tip paid for itself."], [0.3, { money: -100 }, "The kid took the money and made up the rest."]),
      c("Sell the tip to a rival", [0.6, { money: 300, rivalry: 2 }, "Someone else did the work and paid you for the address."], [0.4, { rivalry: 4, reputation: -2 }, "The tip came back to you in the worst way."]),
    ]);
  ev("lk05", "Luck", "neutral", "A stranger with an offer",
    "A man with an expensive coat and a quiet voice says he has work for someone who can keep their mouth shut.",
    [
      c("Listen to the offer", [0.6, { contacts: 1, money: 600, attention: 1 }, "The work was small and the pay was clean."], [0.4, { attention: 4, evidence: 2 }, "The offer was a test by someone looking for a snitch."]),
      c("Ask for half up front", [0.65, { money: 500, contacts: 1 }, "He paid and said he liked people who understood business."], [0.35, { reputation: -1, rivalry: 2 }, "He paid, then told people you were greedy."]),
      c("Walk away", [0.65, { evidence: -1 }, "You kept your hands out of whatever it was."], [0.35, { attention: 2 }, "He knew your name already, which was the worrying part."]),
    ]);
  ev("lk06", "Luck", "negative", "A bad batch",
    "Some of the product moving through your hands makes people sick, and the word is spreading fast.",
    [
      c("Pull every unit", [0.65, { money: -600, reputation: 2, attention: 1 }, "You took the loss and kept your name out of the hospital talk."], [0.35, { money: -700, reputation: -2 }, "Some units had already moved before you pulled them."]),
      c("Blame the supplier in public", [0.55, { reputation: 2, rivalry: 2, contacts: -1 }, "The supplier took the blame and you kept the corner."], [0.45, { loyalty: -2, reputation: -1, attention: 3 }, "The supplier denied it and the street picked a side."]),
      c("Hire a doctor to look at the stock", [0.6, { money: -300, evidence: 1, reputation: 1 }, "The doctor found the cut and you fixed the next batch."], [0.4, { money: -300, evidence: 2, attention: 2 }, "The doctor asked too many questions and wrote some down."]),
    ]);
  ev("lk07", "Luck", "positive", "A forgotten stash",
    "While moving furniture you find a box hidden behind a wall panel: old cash, a watch and a notebook.",
    [
      c("Keep the cash, sell the watch", [0.7, { money: 800, attention: 1 }, "The watch found a buyer who did not ask where it came from."], [0.3, { money: 300, attention: 3 }, "The watch was reported stolen years ago."]),
      c("Read the notebook first", [0.6, { contacts: 2, evidence: -1, money: 300 }, "It had names, dates and a map of old routes still worth something."], [0.4, { attention: 2, evidence: 2 }, "The notebook belonged to someone who is still alive."]),
      c("Leave it where it is", [0.7, { evidence: -1 }, "Some things are better left inside the wall."], [0.3, { money: 100, attention: 1 }, "You took the loose bills and left the rest."]),
    ]);
  ev("lk08", "Luck", "negative", "A camera on the corner",
    "A new camera has appeared on the pole across from your usual meeting spot.",
    [
      c("Find the box it feeds", [0.6, { evidence: -3, attention: 1 }, "A brick through the right window and the camera went dark."], [0.4, { attention: 4, evidence: 2, wanted: 1 }, "The camera was monitored and someone came to look at the damage."]),
      c("Change the meeting spot", [0.7, { attention: -2, evidence: -1, contacts: -1 }, "The crews moved two streets over and business went on."], [0.3, { attention: 2, rivalry: 2 }, "The new spot belonged to someone else."]),
      c("Wear a hood and carry on", [0.55, { evidence: -1, attention: 1 }, "The camera watched a shadow."], [0.45, { evidence: 4, attention: 4, wanted: 2 }, "The camera had a clear view of the car and the plate."]),
    ]);
  ev("lk09", "Luck", "positive", "A favor from a shopkeeper",
    "The owner of the corner store says you once helped her son and she has not forgotten.",
    [
      c("Ask for a favor", [0.65, { contacts: 1, attention: -1, reputation: 1 }, "She let you use the back room whenever you needed it."], [0.35, { contacts: 1, attention: 1 }, "The back room had a window with a view of your business."]),
      c("Pay her instead", [0.7, { money: -100, reputation: 2 }, "You paid for your goods and she told the block about it."], [0.3, { money: -100, reputation: 1 }, "She accepted the money but seemed disappointed."]),
      c("Say you'll call it even", [0.65, { reputation: -1, contacts: -1 }, "You did not ask for anything, and the favor stayed unsaid."], [0.35, { reputation: 1 }, "She nodded and went back to her counter."]),
    ]);
  ev("lk10", "Luck", "negative", "A radio scanner goes quiet",
    "The police scanner at your spot goes silent, and then the same two letters keep coming through the static.",
    [
      c("Shut everything down for a day", [0.7, { attention: -2, evidence: -1, money: -200 }, "You gave the day away and the static never turned into a knock."], [0.3, { money: -300, attention: 1 }, "The quiet day cost more than expected."]),
      c("Switch to the old channel", [0.55, { evidence: 2, attention: 3 }, "The old channel still works, mostly."], [0.45, { evidence: 4, attention: 4, wanted: 2 }, "They were waiting on the old channel."]),
      c("Keep working and listen", [0.5, { attention: 2, evidence: 1, money: 300 }, "You got the job done and nobody came."], [0.5, { attention: 5, evidence: 3, wanted: 2 }, "The static turned out to be a unit moving in on your spot."]),
    ]);
  ev("lk11", "Luck", "neutral", "A new face in town",
    "A man with no history in the city starts asking about local crews in every bar on the strip.",
    [
      c("Buy him a drink and listen", [0.65, { contacts: 1, attention: 1, evidence: -1 }, "He was a buyer looking for a route, not a cop."], [0.35, { attention: 3, evidence: 2 }, "He wrote down everything you said."]),
      c("Have him followed", [0.6, { contacts: 2, evidence: -1, attention: 1 }, "He went to a hotel, made a call and checked out."], [0.4, { attention: 3, evidence: 2, attention2: 0 }, "Your man lost him in the old quarter."]),
      c("Leave him alone", [0.7, { attention: -1 }, "You stayed away and watched the bars do the talking."], [0.3, { attention: 2, rivalry: 2 }, "He chose a rival crew instead."]),
    ]);
  ev("lk12", "Luck", "positive", "A clean shipment",
    "The last load came through without a single thing going wrong. No stops, no questions, no loose ends.",
    [
      c("Expand the route", [0.6, { money: 800, attention: 2, contacts: 1 }, "A good route with a little more product moving through it."], [0.4, { attention: 4, evidence: 2, money: 800 }, "More product caught someone's attention."]),
      c("Sell the route to another crew", [0.65, { money: 1200, rivalry: 1 }, "You sold the map and stayed out of the next run."], [0.35, { money: 700, rivalry: 3 }, "The route went bad and they blamed the map you sold."]),
      c("Keep it as it is", [0.7, { money: 400, attention: -1, evidence: -1 }, "Small and quiet. It kept working for a long time."], [0.3, { money: 200, rivalry: 1 }, "A rival figured it out and started watching the road."]),
    ]);
  ev("lk13", "Luck", "negative", "A storm on the road",
    "A storm washes out the back road and leaves your crew stuck on a bridge with a deadline running out.",
    [
      c("Wait it out", [0.6, { attention: 2, health: -2 }, "The water went down before morning and the load stayed dry."], [0.4, { attention: 5, evidence: 2, health: -4 }, "The wait put you in the path of a patrol route."]),
      c("Take the long way around", [0.65, { money: -300, attention: -1, health: -2 }, "Three extra hours and a tired crew, but the job got done."], [0.35, { health: -5, money: -300, attention: 2 }, "A tire blew on the detour and the crew slept in the rain."]),
      c("Push through the water", [0.5, { attention: 3, health: -6, money: 300 }, "The engine held and you made the handoff on time."], [0.5, { attention: 5, evidence: 2, health: -8, money: -400 }, "The truck stalled in the middle of the crossing."]),
    ]);
})();
