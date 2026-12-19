/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
// Vampire expansion events — part A: nightly life, human relationships, hunters and vampire heirs.
(() => {
  const E = (id, req, title, lead, opts) => ({ id, req, title, lead, opts });
  const ev = [];
  ev.push(
    // ------------------------------------------------------------------ day (45)
    E("d01", "day", "Blood Moon Rising", "A red moon hangs over the city and the whole night feels hungry. Other vampires are said to gather at the old bell tower.<br><br>What will you do?", [
      ["Join the gathering", "You stand among a hundred silent figures under the red moon. Old vampires share blood and secrets with you. You leave stronger.", "The gathering turns into a feeding frenzy and you barely escape with your dignity. The city notices the blood.", { p: 0.7, s: { e: [10, 18], bl: 1, ha: 5 }, f: { e: [2, 6], n: [5, 10] } }],
      ["Hunt alone under the moon", "The red light sharpens your senses. You find an easy victim and drink your fill without a witness.", "Everyone is staying indoors tonight. You come home hungry and restless.", { p: 0.75, s: { e: [14, 22], n: 2 }, f: { e: -3, ha: -4 } }],
      ["Stay in your coffin", "You sleep through the blood moon. Safe, quiet, and a little boring.", "You wake to find someone has left a dead rat and a warning sign on your coffin. Someone knows where you sleep.", { p: 0.85, s: { ha: 3, n: -3 }, f: { n: [6, 10], h: -4 } }],
    ]),
    E("d02", "day", "A Child's Autograph", "A kid in a vampire cape runs up to you and asks if you are a real vampire. Their parent is watching from a few steps away.", [
      ["Play along", "You sign their cape and bow dramatically. The kid is delighted and the parent laughs. No harm done.", "You bow a little too far and your fake fangs fall out in front of everyone. The kid screams and the parent takes a photo.", { p: 0.8, s: { ha: 4, n: -1 }, f: { n: [3, 6], ha: -2 } }],
      ["Hiss at them", "The kid shrieks with joy. It is clearly a game to them. Their parent pulls them away quickly.", "The child bursts into tears and adults turn to stare at the pale stranger who scared a kid.", { p: 0.6, s: { ha: 2, n: 2 }, f: { n: [5, 9], ha: -3 } }],
      ["Walk away coldly", "You vanish into the crowd. The kid tells everyone a real vampire ignored them.", "The parent recognizes you from a news report and calls the police. You leave before they arrive.", { p: 0.85, s: { n: -2 }, f: { n: [4, 8] } }],
    ]),
    E("d03", "day", "Coffin Dreams", "You dream of your own funeral while resting in your coffin. The faces in the dream seem to be trying to tell you something.", [
      ["Write down the dream", "You sketch the faces in your journal. The notes sharpen your memory and your control.", "You wake with a splitting headache and a sense that something is wrong. It lingers.", { p: 0.75, s: { ha: 4, bl: 1 }, f: { h: -5, ha: -3 } }],
      ["Ignore it and rest", "You force yourself back to sleep. Dreams are just dreams.", "You oversleep and wake to a phone full of missed calls and a worried friend at the door.", { p: 0.8, s: { ha: 2 }, f: { ha: -4, n: 2 } }],
      ["Take it as a warning", "You move your coffin to a new hiding spot. The feeling of being watched fades.", "You drag your coffin to a worse hiding spot and bark your shin on it twice. The dream remains.", { p: 0.7, s: { n: -3, fog: 1 }, f: { h: -4 } }],
    ]),
    E("d04", "day", "A Stray Cat Follows You", "A black cat with a torn ear has been following you for three nights. It sits outside every door you use.", [
      ["Feed it a drop of blood", "The cat laps at your fingertip and purrs. It seems to understand you now.", "The cat scratches you and bolts. The wound stings more than it should.", { p: 0.65, s: { ha: 5, bl: 1 }, f: { h: -5 } }],
      ["Leave it food", "You buy a can of fish. The cat finally stops following and just waits outside your home like a tiny guard.", "Another stray eats the food. The black cat keeps following and yowls every night.", { p: 0.8, s: { ha: 3, n: -1 }, f: { ha: -3 } }],
      ["Chase it off", "You scatter the cat and it does not come back.", "The cat returns with friends. There are seven cats outside your door now and the neighbours complain.", { p: 0.7, s: { ha: -1 }, f: { n: 3, ha: -2 } }],
    ]),
    E("d05", "day", "An Elder's Warning", "A very old vampire corners you in a dark alley. There are rumours that the Council has been watching you.", [
      ["Listen carefully", "The elder warns you to keep your kills clean and your name quiet. Good advice is worth its weight in blood.", "The elder's story goes on for hours and ends with a threat. You leave with a headache and a bad feeling.", { p: 0.8, s: { bl: 2, n: -2 }, f: { ha: -4, h: -3 } }],
      ["Offer a drop of blood for more", "You share blood with the elder. Visions of old nights and old enemies flow into you.", "The elder takes more than you offered and leaves you weak and shaking.", { p: 0.65, s: { bl: 3, e: [4, 8] }, f: { e: -8, h: -4 } }],
      ["Brush the elder off", "You walk away. The elder calls after you that pride is a fine thing to die in.", "The elder is offended and tells the Council you are a problem. Word spreads fast.", { p: 0.6, s: { n: 1, ha: 2 }, f: { n: [6, 12] } }],
    ]),
    E("d06", "day", "Broken Blood Truck", "A blood bank delivery truck has broken down on a quiet road. The driver is on the phone, unaware of you.", [
      ["Drain a few bags", "You slip into the back and take what you need. The driver never notices.", "The driver returns early and sees you with a bag in your mouth. You leave with nothing but a witness.", { p: 0.7, s: { e: [12, 20], n: 2 }, f: { e: -2, n: [6, 10] } }],
      ["Rob the whole truck", "You take every bag and vanish into the night. It will feed you for a long time.", "A passing patrol car spots the open doors and you. You flee empty-handed with sirens behind you.", { p: 0.5, s: { e: [20, 30], n: [8, 12] }, f: { n: [10, 16], h: -5 } }],
      ["Help the driver", "You help push the truck off the road and fix the tire. The driver gives you a warm thank you and a soda.", "You push the truck into a ditch by accident. The driver is furious and gives a description of you to the police.", { p: 0.75, s: { ha: 4, n: -2 }, f: { n: [5, 9], ha: -3 } }],
    ]),
    E("d07", "day", "A Reporter Snoops", "A young reporter has been asking your neighbours about the pale stranger who only comes out at night.", [
      ["Scare them off", "You appear behind the reporter and breathe on their neck. They leave town the next morning.", "The reporter films the whole thing. Their video gets thousands of views.", { p: 0.65, s: { n: -4 }, f: { n: [8, 14] } }],
      ["Give a friendly quote", "You laugh off the rumours and tell a great story about a rare skin condition. The article is harmless and flattering.", "Your quote is filled with odd details about drinking and the reporter starts looking closer.", { p: 0.75, s: { n: -3, ha: 3 }, f: { n: [4, 8] } }],
      ["Hypnotize them", "One look into your eyes and the reporter forgets the whole story. They leave with a sudden interest in sports.", "The reporter wears mirrored sunglasses and your hypnosis bounces off. They write about a creepy encounter.", { p: 0.6, s: { n: -5, e: -4 }, f: { n: [6, 11] } }],
    ]),
    E("d08", "day", "A Cross on Your Door", "Someone has nailed a wooden cross to your front door. It looks hand-carved and very new.", [
      ["Tear it down", "You rip the cross off and throw it in the river. The splinters nick your palm.", "The neighbours watch you tear down a cross and stare. Someone starts a rumour about a cult.", { p: 0.8, s: { ha: 2, h: -2 }, f: { n: [5, 9] } }],
      ["Leave it there", "You use the back door. The cross keeps the nosy neighbours away for now.", "The cross makes you queasy every time you pass it. You lose sleep over who left it.", { p: 0.75, s: { n: -2 }, f: { ha: -5, h: -3 } }],
      ["Set a trap for whoever left it", "You wait in the dark. A nervous teenager comes back to check on the cross. One flash of your eyes sends them running.", "You wait all night and nobody comes. Meanwhile the cross stays and so does the strange pressure in your chest.", { p: 0.65, s: { n: -3, ha: 3 }, f: { ha: -3, h: -4 } }],
    ]),
    E("d09", "day", "A Thief in the Night", "A confused burglar breaks into your house and comes face to face with you standing in the dark.", [
      ["Let them run", "The burglar runs so fast they leave their bag behind. It has a few hundred dollars in it.", "The burglar screams and keeps screaming until a neighbour calls the police.", { p: 0.7, s: { m: [150, 600], ha: 2 }, f: { n: [5, 9] } }],
      ["Feed on them", "Free meal. The burglar wakes up in an alley with no memory and no wallet.", "The burglar is surprisingly strong and fights back with a screwdriver. You escape with a nasty wound.", { p: 0.65, s: { e: [8, 16] }, f: { h: -8, n: 3 } }],
      ["Offer them a deal", "You pay the burglar for their silence and a tip about easy houses. A strange alliance begins.", "The burglar sells your secret to a tabloid. Now everyone knows about the pale man who never leaves his house.", { p: 0.7, s: { m: [200, 800], n: -2 }, f: { n: [7, 12] } }],
    ]),
    E("d10", "day", "The Street Preacher", "A street preacher on the corner has been shouting that the dead walk among us. Tonight he is pointing straight at you.", [
      ["Argue with him", "You turn the crowd against the preacher with a few clever jokes. They laugh him off the corner.", "You lose the argument and the crowd starts looking at your teeth and your pale skin.", { p: 0.65, s: { ha: 4, n: -2 }, f: { n: [5, 9] } }],
      ["Ignore him", "You walk past with your collar up. The crowd ignores the crazy man as usual.", "A dozen people film the preacher following you down the street, screaming about vampires.", { p: 0.75, s: { ha: 1 }, f: { n: [4, 8] } }],
      ["Feed him a false lead", "You tell him you know a vampire a few blocks over. He takes his crusade somewhere else. Problem gone.", "The preacher realizes you lied. He becomes convinced you are the devil and starts a small following dedicated to exposing you.", { p: 0.7, s: { n: -3 }, f: { n: [7, 11], ha: -4 } }],
    ]),
    E("d11", "day", "A Dying Man's Offer", "A terminally ill man in a hospital knows what you are. He offers his blood willingly in exchange for a favour.", [
      ["Accept his offer", "He feels heard and useful for the first time in months. You drink gently and listen to his stories.", "His family walks in halfway through. You leave through the window with a lot of screaming behind you.", { p: 0.7, s: { e: [14, 22], ha: 4 }, f: { e: [4, 8], n: [8, 13] } }],
      ["Heal him instead", "You spend Essence to soothe his pain. He sleeps peacefully for the first time in weeks.", "Your blood makes him worse. You leave before the monitors start screaming.", { p: 0.6, s: { ha: 8, e: -6, n: -2 }, f: { e: -6, ha: -5 } }],
      ["Turn him down", "You leave him with a promise that his last days will be quiet. He nods and closes his eyes.", "He is angry and scared, and tells the night nurse about the pale man who visited.", { p: 0.8, s: { ha: 2, n: -1 }, f: { n: 4 } }],
    ]),
    E("d12", "day", "Rave in an Abandoned Church", "A rave is thumping inside an old church. The pulsing lights and sweat smell like a buffet.", [
      ["Feed in the crowd", "The bass masks the screams and everyone is too high to notice. You drink well and vanish.", "The police shut the party early and check everyone's ID. You slip away but your face is on camera.", { p: 0.7, s: { e: [12, 20], n: 3 }, f: { e: 2, n: [5, 9] } }],
      ["Find a private dancer", "You charm someone into the back room and drink slowly. They remember it as a wild night.", "Their jealous friend walks in and throws a punch. You leave with a black eye and their friend shouting.", { p: 0.65, s: { e: [10, 16], ha: 4 }, f: { e: 2, h: -6 } }],
      ["Take the DJ booth", "You mix an unforgettable set. The whole crowd loves you and the night ends with free drinks and phone numbers.", "You send the whole party into a weird trance and people start chanting your name. Great, now you are a cult leader.", { p: 0.7, s: { m: [200, 900], ha: 5, n: 2 }, f: { n: [5, 8], ha: -2 } }],
    ]),
    E("d13", "day", "Vampire Movie Set", "A film crew is shooting a vampire movie in your city. The fake fangs and fake blood are everywhere.", [
      ["Get hired as an extra", "You play a background vampire. Nobody questions why you look so convincing.", "The director loves your look and wants to cast you as the lead, putting your face on every poster in the country.", { p: 0.75, s: { m: [400, 1500], n: 2 }, f: { m: [400, 1500], n: [8, 14] } }],
      ["Steal from the prop truck", "You lift the blood props and some equipment. Easy money.", "Security catches you with a blood bag in your mouth and calls the police.", { p: 0.7, s: { m: [300, 1000], n: 2 }, f: { n: [7, 12] } }],
      ["Spook the lead actor", "You whisper a few true vampire facts to the lead actor. They go pale and refuse to shoot. The day is delayed and you are amused.", "The lead actor is a real martial artist and decks you before you finish your sentence.", { p: 0.65, s: { ha: 5, n: -1 }, f: { h: -7, ha: -2 } }],
    ]),
    E("d14", "day", "A Starving Vampire", "A young vampire is curled in a doorway, too weak to hunt. They beg you for a sip of Essence.", [
      ["Share your blood", "You offer your wrist. The young vampire drinks and looks at you with awe. You have made a friend in the night.", "The young vampire loses control and takes too much. You both end up weak.", { p: 0.7, s: { bl: 2, ha: 4, e: [-6, -3] }, f: { e: -10, h: -5 } }],
      ["Teach them to hunt", "You find a victim together. The young vampire learns well and shows you a good spot for hunting in return.", "The young vampire panics and gets you both chased through the streets.", { p: 0.65, s: { bl: 3, e: 6 }, f: { n: [4, 8], h: -4 } }],
      ["Send them away", "You point them to a shelter. Not your problem.", "The young vampire gets desperate and attacks someone in public. The news blames vampires in general.", { p: 0.75, s: { n: -1 }, f: { n: [4, 9], ha: -3 } }],
    ]),
    E("d15", "day", "The Witch's Reading", "A witch with silver eyes offers to read your future. She does not flinch at your fangs.", [
      ["Pay for a reading", "She lays the cards. One is your death. Another is a way to avoid it. She gives you a charm that feels warm.", "The cards show nothing but static. She refunds you with a worried look.", { p: 0.65, s: { ward: 1, bl: 1, m: -200 }, f: { m: -200, ha: -2 } }],
      ["Ask about your curse", "She tells you where to find a relic that weakens your curse.", "She laughs and says your curse is your own fault. She also says you owe her money.", { p: 0.6, s: { relic: 1, m: -300 }, f: { m: -300, ha: -3 } }],
      ["Threaten her", "You bare your fangs. She just smiles and shows you her own. She is older than you.", "She throws salt in your face and banishes you from her shop with a chant.", { p: 0.5, s: { bl: 2, ha: 1 }, f: { h: -8, ha: -4 } }],
    ]),
    E("d16", "day", "Police Raid", "Police are kicking in doors down your street. Someone tipped them off about a strange house.", [
      ["Hide in the cellar", "You fold yourself into the crawlspace and wait. The police search and find nothing.", "They find a blood bag in your fridge. You escape through a window but they take your DNA.", { p: 0.75, s: { n: -2, ha: -2 }, f: { n: [7, 12], h: -3 } }],
      ["Walk out calm and pale", "You greet the police politely and show them your perfectly normal home. They apologize and leave.", "Your pale skin and red eyes make them nervous. They ask for ID and questions and you barely talk your way out.", { p: 0.65, s: { n: 1 }, f: { n: [5, 9] } }],
      ["Bribe the detective", "The detective takes your money and calls off the search.", "The detective is undercover. You just tried to bribe a federal agent.", { p: 0.6, s: { m: -500, n: -3 }, f: { n: [10, 16], m: -500 } }],
    ]),
    E("d17", "day", "An Old Diary", "An antique shop has a diary from a 17th-century vampire. The owner does not know what it is.", [
      ["Buy it", "The diary teaches you forgotten blood tricks. You feel your bloodline grow stronger.", "The diary is written in gibberish and most of its pages crumble. You wasted good money.", { p: 0.7, s: { bl: 3, m: -400 }, f: { m: -400, ha: -2 } }],
      ["Steal it", "You slip the diary into your coat and walk out. Easy.", "The shop owner is watching the cameras. She catches you at the door and makes a scene.", { p: 0.65, s: { bl: 3 }, f: { n: [5, 9], ha: -3 } }],
      ["Ignore it", "You leave it for someone else. Probably fake anyway.", "Another vampire buys it and uses the tricks inside against you a few months later.", { p: 0.75, s: { ha: 1 }, f: { n: 3, bl: -1 } }],
    ]),
    E("d18", "day", "The Blood Smugglers", "A smuggling ring offers you a crate of rare blood for a price. The crate smells incredible.", [
      ["Buy the crate", "The blood is thick and sweet, like nothing you have tasted in decades.", "The crate was cut with animal blood and something spoiled. You feel sick for days.", { p: 0.7, s: { e: [16, 26], m: -800 }, f: { m: -800, h: -8 } }],
      ["Steal the crate", "You lift the crate and vanish. The smugglers are left shouting at shadows.", "The smugglers are armed and ready. You escape with a few wounds and a smaller take.", { p: 0.55, s: { e: [18, 28], n: 4 }, f: { e: 6, h: -9, n: [4, 8] } }],
      ["Tip off the police", "The smugglers get arrested and you get a quiet reward from the health inspector.", "The smugglers find out who tipped them off and send a message that makes you bar your door.", { p: 0.75, s: { m: [300, 900], n: -2 }, f: { n: [6, 10], ha: -4 } }],
    ]),
    E("d19", "day", "Total Eclipse", "The sun disappears for a few minutes in the middle of the day. It is the first time in years you can stand in daylight.", [
      ["Step outside and feel it", "The eclipse washes over you like a blessing. For a few minutes you are almost human again.", "The clouds break early and the sun hits you like a slap. You dive back inside with smoking skin.", { p: 0.65, s: { ha: 10, bl: 1 }, f: { h: -9, ha: -3 } }],
      ["Use the cover to move", "You cross town with your hood down. For once nobody looks at you twice.", "You misjudge the time and the sun catches you on an open road. You find shelter just in time.", { p: 0.7, s: { n: -4, ha: 4 }, f: { h: -7 } }],
      ["Stay inside and watch", "You watch the darkness from your window and feel the old fear fade a little.", "You get so distracted that you miss a chance to hunt and end the day hungry.", { p: 0.8, s: { ha: 5 }, f: { ha: -3, e: -3 } }],
    ]),
    E("d20", "day", "Blackout", "The power grid fails and the whole city sinks into darkness. For a vampire, this is paradise.", [
      ["Hunt freely", "With no streetlights and no cameras, the whole city is your hunting ground.", "In the confusion a stolen car nearly runs you over and a mob chases you for looking suspicious.", { p: 0.75, s: { e: [14, 24], n: 2 }, f: { e: 5, h: -7, n: [4, 7] } }],
      ["Loot the pharmacy", "You grab blood supplies and medical bags while the alarms are dead.", "A security guard with a flashlight catches you in the aisle.", { p: 0.7, s: { e: [10, 18], m: [150, 700] }, f: { n: [6, 10], h: -4 } }],
      ["Stay home and light candles", "You spend a quiet night in the dark. Sometimes peace is enough.", "A neighbour knocks to ask for a candle and sees your coffin. They leave very quickly.", { p: 0.8, s: { ha: 5, n: -1 }, f: { n: [4, 7] } }],
    ]),
    E("d21", "day", "A Hunter's Funeral", "A vampire hunter you never met has died. Other hunters are gathering for the funeral in a small chapel.", [
      ["Spy on the funeral", "You watch from the bell tower and learn the faces of the local hunters. Good information.", "A hunter with a crossbow spots your silhouette and fires. The bolt grazes your shoulder.", { p: 0.7, s: { bl: 2, n: -2 }, f: { h: -8, n: [3, 6] } }],
      ["Attend in disguise", "You sit in the back and listen. One old hunter mentions where they keep their records.", "Someone recognizes you from a sketch. You barely make it out the back door.", { p: 0.6, s: { bl: 2, m: [100, 500] }, f: { n: [7, 12], h: -5 } }],
      ["Leave flowers", "You leave a single black rose at the coffin. The hunters do not know what to make of it.", "The flowers have a camera hidden in them. The hunters now know your face.", { p: 0.8, s: { n: -2, ha: 2 }, f: { n: [6, 10] } }],
    ]),
    E("d22", "day", "Carnival Fortune Teller", "A carnival fortune teller calls you over. Her crystal ball is full of actual smoke.", [
      ["Sit for a reading", "She tells you that a dark figure is following you and gives you a salt charm. You feel safer.", "She tells you your future in such detail that it makes you nauseous. You leave her a big tip just to stop.", { p: 0.7, s: { ward: 1, ha: 3, m: -100 }, f: { m: -100, ha: -4 } }],
      ["Steal her crystal ball", "You palm the crystal ball and walk away. It hums with real power.", "She screams that you are a thief and a whole carnival of carnies chases you.", { p: 0.65, s: { relic: 1 }, f: { n: [4, 8], ha: -2 } }],
      ["Test her with a trick", "You ask her what you are. She whispers 'lonely'. You both laugh.", "She screams and throws her crystal ball at you. It breaks and everyone stares.", { p: 0.75, s: { ha: 4 }, f: { n: [3, 6], ha: -2 } }],
    ]),
    E("d23", "day", "Rare Blood Donor", "A blood bank is looking for a donor with a rare type. The reward is a private meeting with the donor.", [
      ["Charm the donor", "You meet the donor at a café and drink from them later. Their blood is rich and strange.", "The donor's bodyguards are watching. You leave empty-handed and embarrassed.", { p: 0.65, s: { e: [18, 28], ha: 4 }, f: { e: 2, n: [5, 9] } }],
      ["Break into the blood bank", "The rare blood is right there in the fridge. Easy.", "The blood bank has new cameras and a guard dog. You flee with torn clothes and nothing to show.", { p: 0.6, s: { e: [20, 30], n: 5 }, f: { h: -6, n: [7, 12] } }],
      ["Donate your own blood for the reward", "The nurse is amazed by your blood. You get the reward and a reputation as a generous weirdo.", "The lab runs your blood and the results are impossible. They call a specialist, and you leave fast.", { p: 0.7, s: { m: [300, 1000], ha: 3, n: 1 }, f: { n: [6, 10], ha: -3 } }],
    ]),
    E("d24", "day", "The Vampire Fan Club", "A small group of goths has started a fan club for the mysterious pale figure of the city. They have t-shirts.", [
      ["Encourage them", "You show up at their meeting and drink a 'blood' cocktail. They are thrilled and buy you dinner.", "One of them posts everything online. Your face trends by morning.", { p: 0.7, s: { ha: 6, m: [50, 300], n: 3 }, f: { n: [6, 11] } }],
      ["Use them as alibis", "Two members happily swear you were at their party all night. A perfect alibi for anything.", "Their stories do not match and the police begin to wonder why everyone knows you.", { p: 0.75, s: { n: -4, bl: 1 }, f: { n: [5, 9] } }],
      ["Ignore them", "They get bored eventually and move on to a band.", "They dress as you for Halloween and one of them gets hurt trying to 'feed'. People blame you.", { p: 0.8, s: { ha: 1 }, f: { n: [4, 8], ha: -2 } }],
    ]),
    E("d25", "day", "The Night Flower", "A strange pale flower has bloomed in your garden overnight. It only opens in the dark.", [
      ["Pluck it", "The petals taste like old blood. You feel your power deepen.", "The thorns are poisonous. Your fingers swell and your health drops.", { p: 0.65, s: { e: [8, 14], bl: 2 }, f: { h: -7, ha: -2 } }],
      ["Study it", "You sketch the flower and learn something about the old blood magic in the soil.", "The flower withers as you watch, taking a strange warmth with it.", { p: 0.75, s: { bl: 2, ha: 3 }, f: { ha: -3 } }],
      ["Leave it be", "It blooms every night and makes your home feel alive again.", "A neighbour rips the flower out and tells everyone a strange weed is growing at your place.", { p: 0.8, s: { ha: 3 }, f: { n: 2, ha: -2 } }],
    ]),
    E("d26", "day", "The Criminal Boss", "A local crime boss wants to hire you as a 'problem solver'. He knows what you are.", [
      ["Take the job", "You solve his problem quietly and he pays very well. " + "" + "A useful ally in the daylight world.", "The job is a setup. The cops raid the meeting and you barely escape.", { p: 0.65, s: { m: [600, 2500], n: 3 }, f: { n: [8, 14], h: -5 } }],
      ["Refuse politely", "You decline with a smile. The boss respects it and leaves you alone.", "The boss takes the refusal as an insult and puts a price on your head.", { p: 0.75, s: { ha: 1 }, f: { n: [5, 9], h: -3 } }],
      ["Threaten him", "You lift him by the collar, smile, and he wets himself. Word spreads that you are not to be touched.", "You underestimate him. He has bodyguards with UV lamps and you retreat wiping smoke off your coat.", { p: 0.6, s: { n: [2, 5], ha: 3 }, f: { h: -8, n: [4, 8] } }],
    ]),
    E("d27", "day", "Midnight Wedding", "A couple is getting married at midnight in a park. The bride is pale and the groom looks nervous.", [
      ["Crash the wedding", "You pose as a mysterious guest and dance all night. The couple loves you and you drink two guests.", "The bride's mother recognizes you from somewhere and calls the police.", { p: 0.7, s: { e: [8, 14], ha: 5, n: [0, 2] }, f: { n: [6, 10] } }],
      ["Spy from the trees", "You watch from the dark. It is a good reminder of what you lost.", "A security guard spots you and hurls a flashlight at your head.", { p: 0.8, s: { ha: 2 }, f: { h: -4 } }],
      ["Bless the couple quietly", "You leave a gift at the altar. The couple finds it later and think it is from a secret admirer.", "The gift is a bottle of red wine that is clearly not wine. The police test it and start asking questions.", { p: 0.7, s: { ha: 4, n: -1 }, f: { n: [4, 8] } }],
    ]),
    E("d28", "day", "Museum Gala", "A museum is holding a midnight gala. An ancient blood artifact is on display.", [
      ["Steal the artifact", "You lift the artifact from under the nose of three guards. It is warm to the touch and old.", "The alarms trip and you have to fight your way out through a kitchen.", { p: 0.6, s: { relic: 1, bl: 2, n: 4 }, f: { n: [8, 13], h: -5 } }],
      ["Admire it", "You drink champagne with rich donors and listen to the curator talk about the piece for hours.", "The curator is an occultist and recognizes your aura. He follows you out with a silver letter opener.", { p: 0.75, s: { bl: 1, ha: 4, m: [0, 500] }, f: { h: -5, n: [2, 5] } }],
      ["Feed on the donors", "A private room, a few rich guests and a night they will think was a dream.", "A donor's bodyguard is a retired soldier and he breaks a vase over your head.", { p: 0.65, s: { e: [14, 22], m: [100, 600] }, f: { h: -8, n: [4, 8] } }],
    ]),
    E("d29", "day", "Cemetery Flood", "A storm has flooded the old cemetery. Coffins and bones are washing into the streets.", [
      ["Loot the crypts", "You walk among the floating coffins and lift jewelry and old coins from the dead.", "A collapsed crypt wall traps your leg. You spend hours digging yourself out.", { p: 0.65, s: { m: [300, 1400], n: 3 }, f: { h: -8, ha: -3 } }],
      ["Help the living repair the wall", "You spend the night stacking sandbags with locals. They think you are a night-shift worker.", "You are swept off your feet by a wave of muddy water and wake up coughing in a ditch.", { p: 0.75, s: { ha: 5, n: -3 }, f: { h: -5 } }],
      ["Invite other vampires to hunt", "A dozen vampires descend on the chaos. The flood brings easy prey and you share the spoils.", "The hunt draws far too much attention. The police arrive and you are forced to flee with nothing.", { p: 0.6, s: { e: [14, 22], bl: 1, n: 4 }, f: { n: [8, 12] } }],
    ]),
    E("d30", "day", "A Teen Wants to Be Turned", "A teenager with dark makeup begs you to turn them into a vampire. They say they have nothing left to lose.", [
      ["Turn them", "You give in. The teen disappears into the night, laughing and free. You have a new, reckless progeny.", "The turn goes badly and the teen dies in your arms. You bury them in the woods with a heavy heart.", { p: 0.55, s: { bl: 2, n: 5, ha: -2 }, f: { ha: -8, n: 4 } }],
      ["Refuse and talk sense", "You sit the teen down and tell them the truth about the hunger. They listen. Maybe they will be okay.", "They accuse you of lying and run to a rival vampire who turns them out of spite.", { p: 0.75, s: { ha: 4, n: -2 }, f: { n: [5, 9], ha: -3 } }],
      ["Erase their memory", "A touch and a look. The teen forgets the whole conversation and goes home to bed.", "The teen films the whole conversation and posts it online. 'Real vampire offers to turn me' goes viral.", { p: 0.65, s: { n: -2, e: -3 }, f: { n: [8, 13] } }],
    ]),
    E("d31", "day", "A Gift from a Rival", "A rival vampire has sent you a gift box. Inside is a heart in a jar and a note that says 'Welcome to the city'.", [
      ["Send a gift back", "You send a heart-shaped box of chocolates and a bottle of fake blood. The rivalry becomes a strange game.", "Your gift is a real pig's heart and the delivery boy faints. The police confiscate everything.", { p: 0.7, s: { ha: 5, n: -1 }, f: { n: [5, 9] } }],
      ["Throw the heart away", "You dump the jar in the river. The message is clear: you will not play.", "Someone sees you with a bloody jar by the river and reports you to the police.", { p: 0.75, s: { n: -2 }, f: { n: [6, 10] } }],
      ["Find the rival", "You track the rival down and confront them. You end up sharing a bottle of blood and a truce.", "The rival is older and stronger. They beat you and leave you in a dumpster with a warning.", { p: 0.6, s: { bl: 2, n: -3 }, f: { h: -8, n: [4, 7] } }],
    ]),
    E("d32", "day", "A Dog That Knows", "Every night a dog on your street barks at your window. Its owner is starting to ask questions.", [
      ["Befriend the dog", "A few treats and the dog is your best friend. It stops barking and starts guarding your door.", "The dog bites your hand and the owner calls animal control and describes you to them.", { p: 0.7, s: { ha: 4, n: -1 }, f: { h: -5, n: [3, 6] } }],
      ["Feed on the owner", "A quick bite and a memory wipe. The owner sleeps deeply and the dog goes quiet.", "The dog attacks you mid-bite. You flee with a torn sleeve and a witness.", { p: 0.65, s: { e: [8, 14], n: -1 }, f: { h: -6, n: [5, 9] } }],
      ["Move your coffin to another room", "You move to the back room and the barking stops.", "The dog keeps barking anyway and the neighbours complain about the strange pale man who never goes out.", { p: 0.75, s: { ha: 2 }, f: { n: [4, 7], ha: -2 } }],
    ]),
    E("d33", "day", "Invitation to a Blood Ritual", "A small cult in black robes invites you to their midnight ritual. They think you are a god.", [
      ["Go along with it", "You stand at the altar and accept their offerings. They give you money and a willing throat.", "The cult is actually a hunter trap. You fight your way out with the taste of ash in your mouth.", { p: 0.6, s: { e: [12, 20], m: [200, 900], ha: 4 }, f: { h: -9, n: [5, 9] } }],
      ["Recruit them for yourself", "A few of the cult members are so impressed they join your side. New allies in the dark.", "They are offended that you are not their god and throw you out of the meeting.", { p: 0.65, s: { bl: 2, ha: 3, n: 2 }, f: { n: [3, 6] } }],
      ["Ignore the invitation", "You leave the letter in the trash. The cult finds another god.", "The cult gets angry about being ignored and spreads stories about you in the city.", { p: 0.8, s: { ha: 1 }, f: { n: [4, 8] } }],
    ]),
    E("d34", "day", "Hospital Charity Gala", "The city hospital is holding a charity gala. Rich donors, free champagne and a blood bank in the basement.", [
      ["Donate and socialize", "You write a check and charm the room. A doctor invites you to a private tour of the blood bank.", "You accidentally forget to eat all day and nearly faint in front of the cameras.", { p: 0.75, s: { m: -300, ha: 5, n: -2 }, f: { h: -4, ha: -2 } }],
      ["Sneak into the blood bank", "You find the basement and take a few bags for the road. The door lock is old and easy.", "An orderly walks in on you. You hypnotize him but he drops his coffee and everybody hears the crash.", { p: 0.65, s: { e: [12, 20], n: 3 }, f: { n: [6, 10], e: 2 } }],
      ["Bid on the auction", "You win a painting with an old vampire crest hidden in the corner.", "You get into a bidding war with a hunter and overpay by thousands.", { p: 0.65, s: { relic: 1, bl: 2, m: -700 }, f: { m: -1200, n: [3, 6] } }],
    ]),
    E("d35", "day", "An Unmarked Letter", "An envelope with no return address is waiting in your mailbox. Inside is a single line: 'I know what you did in 1893.'", [
      ["Investigate the sender", "You trace the letter to an old bookshop. The owner is a vampire historian who just wants to talk.", "You find the sender and they are a hunter with a crossbow and friends.", { p: 0.65, s: { bl: 2, n: -2, ha: 3 }, f: { h: -8, n: [4, 8] } }],
      ["Burn the letter", "You burn it in the sink. Problem solved.", "Another letter arrives the next day, this time with a photo of your home.", { p: 0.7, s: { ha: 2 }, f: { ha: -4, n: 3 } }],
      ["Write back", "You write a polite letter asking to meet. The reply is a time and place and a promise of no trouble.", "Your reply ends up in the hands of a tabloid reporter who publishes the whole exchange.", { p: 0.65, s: { bl: 1, n: 1 }, f: { n: [6, 11] } }],
    ]),
    E("d36", "day", "Night Train Delay", "The last night train is stopped for hours. You share a carriage with a group of tired strangers.", [
      ["Feed quietly", "You follow a sleepy passenger to the bathroom and back. Nobody notices a thing.", "A conductor walks in mid-feed. You escape onto the tracks with the taste of rust in your mouth.", { p: 0.68, s: { e: [10, 16], n: 2 }, f: { h: -5, n: [6, 10] } }],
      ["Talk the night away", "You spend the night swapping stories with a lonely traveller. No feeding, just company.", "One traveller is a hunter and he watches your every move. You leave at the first stop.", { p: 0.75, s: { ha: 5 }, f: { n: [2, 5], ha: -2 } }],
      ["Hypnotize the whole carriage", "A few whispers and everyone is asleep. You take what you need and leave them with sweet dreams.", "Your hypnosis is too strong and one passenger wakes screaming that a vampire ate his dreams.", { p: 0.6, s: { e: [14, 22], n: -2 }, f: { n: [6, 10], e: -4 } }],
    ]),
    E("d37", "day", "A Sailor's Tale", "An old sailor in a dockside bar swears he saw a vampire in the fog years ago. He is telling the story to anyone who listens.", [
      ["Listen and ask questions", "The sailor leads you to a hidden cave where an old vampire left a chest. Inside are relics and old notes.", "The sailor is a retired hunter and his story is bait. Two friends jump you outside the bar.", { p: 0.65, s: { relic: 1, bl: 2 }, f: { h: -8, n: [4, 8] } }],
      ["Buy him a drink", "You pay for his whiskey and he tells you everything he knows about the old vampire.", "The sailor drinks too much and tries to stake you with a broken chair leg. You leave with a few bruises.", { p: 0.75, s: { bl: 2, ha: 2 }, f: { h: -4 } }],
      ["Discredit him", "You laugh and tell the whole bar he is a drunk. Everyone goes back to their beer.", "The bartender is a hunter and he sees you silencing witnesses. He follows you home.", { p: 0.7, s: { n: -2 }, f: { n: [4, 8], h: -4 } }],
    ]),
    E("d38", "day", "A Mirror Breaks", "A mirror cracks as you walk past it. In the shards, your reflection is missing, but the room behind you is not.", [
      ["Cover the mirror", "You drape a sheet over the mirror and move on. Some things are better left alone.", "The mirror keeps cracking and every shard shows something different. You end up throwing it out.", { p: 0.75, s: { ha: 2 }, f: { ha: -4 } }],
      ["Collect the shards", "You keep a shard of the mirror. It shows the truth about the people around you, a useful thing for a vampire.", "The shard cuts you and the wound does not heal. You feel a cold fear settle in your chest.", { p: 0.6, s: { relic: 1, bl: 2 }, f: { h: -7, ha: -3 } }],
      ["Laugh it off", "You tell yourself mirrors are overrated and go on with your night.", "You keep catching a missing reflection in shop windows and car doors. It unnerves you more than you admit.", { p: 0.8, s: { ha: 1 }, f: { ha: -4 } }],
    ]),
    E("d39", "day", "A Hunter Dies by Another Hand", "A rival vampire has killed a local hunter and left the body where everyone can see it. The hunters are looking for revenge.", [
      ["Use the chaos to hunt", "While the hunters gather around the body, you take an easy meal on the other side of town.", "A hunter mistakes you for the killer and shoots you with a silver-tipped bolt.", { p: 0.65, s: { e: [12, 20], n: -2 }, f: { h: -10, n: [5, 9] } }],
      ["Mourn publicly", "You attend the vigil and sign the guest book. The hunters see a fellow human mourner.", "One hunter is a psychic and recognizes your nature. He follows you when you leave.", { p: 0.7, s: { n: -4, ha: 2 }, f: { n: [5, 9], h: -3 } }],
      ["Hunt the hunters", "You track down the hunter patrol and take them out one by one. Dark, brutal, effective.", "There are more hunters than you expected. You escape but not without scars.", { p: 0.55, s: { n: [4, 7], bl: 2, m: [100, 500] }, f: { h: -11, n: [4, 8] } }],
    ]),
    E("d40", "day", "The Lonely Widow", "A widow invites you into her home for tea. She has not spoken to anyone in weeks.", [
      ["Accept the invitation", "You sit with her for hours and listen to stories about her husband. She is so happy to have company.", "You lose track of time and the sun starts to rise. You flee through the back door with your coat smoking.", { p: 0.75, s: { ha: 6, n: -2 }, f: { h: -7, ha: -2 } }],
      ["Feed carefully", "She feels faint and thinks it is her medication. You leave her sleeping and at peace.", "She wakes up and sees your fangs. She screams and faints and her neighbours rush over.", { p: 0.65, s: { e: [8, 14] }, f: { n: [6, 10], ha: -3 } }],
      ["Polite refusal", "You tell her you have a cold and cannot stay. She waves from the window.", "She is lonely and follows you out, asking where you live. You have to lose her in the alleys.", { p: 0.8, s: { ha: 1 }, f: { n: [2, 5], ha: -2 } }],
    ]),
    E("d41", "day", "Rock Band Mascot", "A local rock band wants you to be their live-show vampire mascot. They pay in cash and free drinks.", [
      ["Accept", "You stand in the fog machine and look terrifying. The band becomes famous for the pale man who never breaks character.", "During the show you get carried away and bite a fan on stage. The band is horrified and the crowd films everything.", { p: 0.7, s: { m: [400, 1400], ha: 5, n: 2 }, f: { n: [8, 13], e: [4, 8] } }],
      ["Refuse", "You tell them you are busy being a real vampire. They laugh and find another mascot.", "The band keeps asking around and tells people about the creepy guy who turned them down. Word spreads.", { p: 0.8, s: { ha: 2 }, f: { n: [3, 6] } }],
      ["Take over the show", "You improvise a theatrical blood ritual on stage. The crowd goes wild.", "You accidentally knock over a pyrotechnic and the stage catches fire. You escape with singed hair.", { p: 0.65, s: { m: [600, 2000], ha: 6, n: 3 }, f: { h: -6, n: [5, 9] } }],
    ]),
    E("d42", "day", "A Lost Tourist", "A tourist with a dead phone asks you for directions at 2 a.m. They are clearly lost and a little drunk.", [
      ["Walk them home", "You walk the tourist all the way to their hotel. They tip you generously and tell you that you are a lifesaver.", "You take the wrong turn and end up in a bad neighbourhood where a gang eyes your new friend.", { p: 0.75, s: { m: [50, 250], ha: 4, n: -2 }, f: { n: [4, 7], h: -4 } }],
      ["Feed and forget", "You lead them to a quiet alley and drink lightly. They wake up thinking they fainted from the drinks.", "A taxi rounds the corner as you feed. You drop the tourist and run, leaving a witness on the ground.", { p: 0.65, s: { e: [10, 16] }, f: { n: [7, 11] } }],
      ["Point them the wrong way", "You send them in the wrong direction for a laugh. Not your problem.", "They wander into a hunter bar and tell everyone about the pale local who gave them directions. The hunters come looking.", { p: 0.75, s: { ha: 3 }, f: { n: [5, 9] } }],
    ]),
    E("d43", "day", "The Cemetery Caretaker", "The old caretaker of the city cemetery knows exactly what you are. She has known for years and never told anyone.", [
      ["Talk to her", "She tells you the history of every vampire buried in her cemetery. She gives you a key to the old crypts.", "She demands payment for her silence. Every month, it seems, the price goes up.", { p: 0.65, s: { bl: 3, n: -2 }, f: { m: -400, ha: -3 } }],
      ["Ask for a favour", "She lets you use the chapel during the day. A safe place to rest when things get bad.", "She refuses, saying the dead deserve their rest. She warns you to stay away from the graves.", { p: 0.6, s: { ward: 1, ha: 4 }, f: { ha: -2 } }],
      ["Feed on her", "One quick bite and she will sleep for days. Nobody will know.", "She has been guarding this cemetery for forty years. She is prepared for you. Silver, salt and a shotgun.", { p: 0.5, s: { e: [8, 14], n: 2 }, f: { h: -9, n: [5, 9] } }],
    ]),
    E("d44", "day", "A Scientist's Offer", "A private scientist offers to pay you to study your blood. He promises discretion and a lot of money.", [
      ["Accept", "You give a few vials and get paid well. The tests reveal interesting things about your Essence.", "The scientist's lab is raided and your blood samples end up in a police evidence locker.", { p: 0.7, s: { m: [800, 3000], bl: 1 }, f: { n: [6, 10], ha: -3 } }],
      ["Kidnap the scientist", "You make sure he never studies anything again. His notes are yours.", "The scientist is well protected and his bodyguard shoots you in the leg before you escape.", { p: 0.55, s: { bl: 2, n: 4 }, f: { h: -9, n: [5, 8] } }],
      ["Refuse", "You tell him to find another specimen. He is disappointed but respectful.", "He is stubborn and follows you for weeks, collecting photos and samples. You finally lose him in a river.", { p: 0.8, s: { ha: 1 }, f: { ha: -4, n: [3, 6] } }],
    ]),
    E("d45", "day", "A Year Without Reflection", "You catch your reflection in a shop window — or rather, you do not. A kid is staring at the empty glass where you should be.", [
      ["Distract the kid", "You point at a bright dog and the kid forgets all about the window.", "The kid bursts into tears and starts telling everyone about the man with no reflection.", { p: 0.75, s: { ha: 2, n: -1 }, f: { n: [4, 8], ha: -3 } }],
      ["Break the window", "You smash the glass and everyone in the street turns to look at the chaos instead.", "The shop owner calls the police and you have to run three blocks to get away.", { p: 0.65, s: { n: -1, ha: 2 }, f: { n: [6, 10] } }],
      ["Embrace the mystery", "You turn the moment into a magic trick and the kid laughs. For a second you are just a weird street performer.", "You overact and the growing crowd starts asking why you are so pale and cold.", { p: 0.7, s: { ha: 5, m: [10, 80] }, f: { n: [4, 8] } }],
    ]),

    // ------------------------------------------------------------------ NPC (16)
    E("p01", "npc", "A Friend Gets Suspicious", "A close friend has noticed you never eat, never go out in the sun, and have not aged a day in years. They ask you point blank.", [
      ["Tell them a half-truth", "You tell them about your rare condition and your nocturnal life. They accept it, mostly.", "They do not believe you and start warning your other friends that something is wrong with you.", { p: 0.7, s: { ha: 4, n: -2 }, f: { ha: -5, n: 4 } }],
      ["Hypnotize them to forget", "One long look and their questions drift away. They smile and change the subject to football.", "They have already told their flatmate about their suspicions before you get there.", { p: 0.65, s: { n: -3, e: -4 }, f: { n: [5, 9], ha: -3 } }],
      ["Distract them with a gift", "A thoughtful gift and some time together and they drop the subject for now.", "They see the gift as a bribe and get even more suspicious.", { p: 0.7, s: { m: -150, ha: 4 }, f: { n: 3, ha: -3 } }],
    ]),
    E("p02", "npc", "A Lover Notices Your Fangs", "Your partner traces your teeth with a fingertip and asks why they are so sharp.", [
      ["Say it is a dental condition", "You laugh it off with a story about a childhood accident. They believe you and kiss you.", "They google 'sharp canine teeth pale skin night person' and get exactly what you expect.", { p: 0.72, s: { ha: 5 }, f: { ha: -4, n: 3 } }],
      ["Show them who you are", "You tell them the truth. They are shocked, then fascinated. They choose to stay.", "They run out of the house barefoot and block your number. You are left alone in the dark.", { p: 0.55, s: { ha: 8, bl: 1, n: -2 }, f: { ha: -9, n: 5 } }],
      ["Feed a little", "You take a sip while kissing them. They think they got dizzy from the wine.", "They taste blood in their mouth and push you away in horror.", { p: 0.65, s: { e: [5, 9], ha: 3 }, f: { ha: -6, n: [3, 6] } }],
    ]),
    E("p03", "npc", "Family Dinner With Garlic", "Your family has invited you to dinner and every dish is loaded with garlic. They watch to see if the old stories are true.", [
      ["Eat it anyway", "You chew slowly and smile through the burn. The garlic stings, but your family relaxes.", "The garlic makes your eyes water and you have to excuse yourself to the bathroom for a long time.", { p: 0.7, s: { ha: 5, h: -2 }, f: { h: -5, ha: -3 } }],
      ["Fake a garlic allergy", "You sneeze dramatically and blame a cold. The family feels bad and orders pizza instead.", "Your sister does not believe the allergy and makes a big deal about how weird you are being.", { p: 0.75, s: { ha: 3 }, f: { n: 2, ha: -3 } }],
      ["Leave early", "You claim a work emergency and slip out with a plate for later.", "Your mother gets upset and spends the next month asking what is wrong with you.", { p: 0.75, s: { ha: -2, n: -1 }, f: { ha: -5, n: 2 } }],
    ]),
    E("p04", "npc", "A Child Draws You", "A niece or nephew shows you a drawing. Everyone in the family has a red mouth, so it looks like they are all eating spaghetti.", [
      ["Praise the drawing", "You tell them it is a fantastic picture and hang it on your fridge. They beam with pride.", "You stare at the red mouths too long and start to sweat. The kid notices and asks if you are okay.", { p: 0.8, s: { ha: 5, n: -1 }, f: { ha: -2, n: 2 } }],
      ["Ask why they drew it", "The kid says they saw you drinking a red drink in the kitchen from a special bag. You tell a story about beet juice.", "The kid says they saw you with blood on your mouth. The adults in the room go very quiet.", { p: 0.7, s: { ha: 2, n: -2 }, f: { n: [5, 9], ha: -3 } }],
      ["Hide the drawing", "You slip it into your pocket and forget about it.", "A relative finds the drawing and asks you why the child is scared of you.", { p: 0.75, s: { ha: 1 }, f: { ha: -4 } }],
    ]),
    E("p05", "npc", "A Friend Offers Their Blood", "A friend is feeling down and says, half-joking, that you can drink from them if it makes them matter.", [
      ["Take them up on it", "You drink a little and thank them warmly. They seem oddly proud of helping.", "You get carried away and they end up weak and frightened. They avoid you for months.", { p: 0.6, s: { e: [12, 18], ha: 4, bl: 1 }, f: { e: [16, 24], ha: -6, n: [4, 8] } }],
      ["Refuse gently", "You tell them they matter without getting bitten. You both end up laughing.", "They take the refusal as rejection and pull away from you.", { p: 0.75, s: { ha: 4, n: -1 }, f: { ha: -4 } }],
      ["Distract them with food", "You order a huge pizza and talk about their problems instead.", "They notice you never touch the pizza and ask what you actually eat.", { p: 0.75, s: { ha: 3, n: -1 }, f: { ha: -2, n: 2 } }],
    ]),
    E("p06", "npc", "A Friend Asks for Money", "A friend is in debt and asks to borrow a large amount of money. They promise to pay it back.", [
      ["Give them the money", "They cry with relief and pay you back faster than expected. You have a loyal friend.", "They take the money and vanish for a year. You hear they spent it on a bad business.", { p: 0.6, s: { m: -500, ha: 5 }, f: { m: -500, ha: -5 } }],
      ["Offer a job instead", "You get them a job and they earn the money themselves. They respect you for it.", "They are offended that you did not just give them the cash and stop calling.", { p: 0.7, s: { ha: 4, n: -1 }, f: { ha: -3 } }],
      ["Refuse", "You say you cannot help. It is awkward, but honest.", "They tell everyone you are rich and cold. Your reputation among your friends takes a hit.", { p: 0.75, s: { ha: -1, n: 1 }, f: { ha: -3, n: 2 } }],
    ]),
    E("p07", "npc", "A Lover's Blood Test", "Your partner comes home with a strange look. Their doctor found something odd in their blood after a night with you.", [
      ["Tell them to see a specialist", "The specialist cannot explain it. Your partner decides it was a lab error and moves on.", "The specialist reports it to a research clinic and your partner becomes a case study.", { p: 0.7, s: { ha: 2, n: 1 }, f: { n: [5, 9], ha: -3 } }],
      ["Hypnotize the doctor", "You visit the clinic and erase the file from the doctor's memory and the computer.", "The doctor has a partner who copies the file. Now two people know.", { p: 0.65, s: { n: -2, e: -4 }, f: { n: [6, 11] } }],
      ["Break up to protect them", "You leave a note in the night and disappear from their life. It hurts, but they are safer.", "They follow you, demand answers, and become obsessed with finding out what you are.", { p: 0.65, s: { ha: -4, n: -2 }, f: { ha: -5, n: [4, 7] } }],
    ]),
    E("p08", "npc", "A Friend Wants to Visit at Noon", "A friend keeps calling to drop by in the middle of the day. They are on their way right now.", [
      ["Pretend you are not home", "You hide in the basement and let the phone ring. They leave a note and go away.", "They see your shadow through the curtain and send you a confused message.", { p: 0.75, s: { n: -1 }, f: { ha: -3, n: 2 } }],
      ["Meet them at the door in thick clothes", "Hoodie, gloves, sunglasses. They joke about your style and hand over the housewarming gift.", "The sun hits your face through the doorway and you hiss. They stare at you in shock.", { p: 0.7, s: { ha: 3 }, f: { n: [4, 8], h: -4 } }],
      ["Invite them in when the sun sets", "You call them back and ask them to come after dark. They do, and you have a nice night.", "They are suspicious about the weird timing but come anyway. The visit is tense.", { p: 0.75, s: { ha: 3, n: -1 }, f: { ha: -2, n: 2 } }],
    ]),
    E("p09", "npc", "A Family Member Sees Your Vial", "A relative finds a small vial of blood in your fridge. They hold it up and ask what it is.", [
      ["Say it is a health supplement", "You explain it is an iron supplement from a clinic. They put it back, satisfied.", "They take it to a clinic to have it tested and the results come back human.", { p: 0.7, s: { n: -2, ha: 2 }, f: { n: [6, 11] } }],
      ["Take it and leave", "You grab the vial and walk out, saying it is private. They are left hurt and curious.", "They call the rest of the family and soon everyone wants to know why you keep blood in the fridge.", { p: 0.7, s: { n: 1, ha: -2 }, f: { ha: -4, n: [3, 6] } }],
      ["Laugh and say tomato juice", "The dark joke lands and they laugh too. The vial goes back with a label that says tomatoes.", "They do not buy it and start watching you at family events.", { p: 0.75, s: { ha: 3 }, f: { ha: -2, n: 3 } }],
    ]),
    E("p10", "npc", "A Friend Is Attacked", "You find a friend being attacked by muggers in the street. They are shouting for help.", [
      ["Save them", "You step in with unnatural strength and strength the muggers off. Your friend is amazed but grateful.", "One mugger has a knife and catches your arm. You save your friend but the wound will not close at once.", { p: 0.7, s: { ha: 6, n: -2, e: -3 }, f: { ha: 2, h: -6 } }],
      ["Feed on them afterwards", "You rescue your friend and then take a sip while they are in shock. They never even know.", "Your friend sees your fangs in the streetlight and screams louder than they did at the muggers.", { p: 0.6, s: { e: [8, 14], ha: 3 }, f: { ha: -5, n: [5, 9] } }],
      ["Call the police and hide", "You phone it in and watch from the shadows. The muggers run and your friend is safe.", "The muggers take your friend's bag before the police arrive. They are upset you did nothing.", { p: 0.75, s: { n: -2, ha: 1 }, f: { ha: -4, n: 2 } }],
    ]),
    E("p11", "npc", "The Friend With a Crucifix", "A friend has started wearing a large crucifix and tells you their grandmother gave it to them for protection.", [
      ["Ignore it", "You keep your distance from the necklace and they never notice you flinch. The visit is fine.", "Their hand brushes your face with the cross and it burns like a hot iron. You stumble back with a cry.", { p: 0.75, s: { ha: 1 }, f: { h: -6, n: 2 } }],
      ["Ask them to take it off", "You tell them it makes you uncomfortable. They laugh and take it off. Problem solved.", "They ask why you are so afraid of a little cross. You do not have a good answer.", { p: 0.7, s: { ha: 2, n: -1 }, f: { ha: -2, n: 3 } }],
      ["Give them a gift to replace it", "You buy them a nice silver pendant. They wear that instead and the crucifix goes in a drawer.", "They wear both. Now there are two symbols on their chest and they notice you staring at both.", { p: 0.65, s: { m: -200, ha: 3 }, f: { ha: -2, n: 3 } }],
    ]),
    E("p12", "npc", "A Friend's Nosy Partner", "Your friend's partner is a true-crime fan and has started asking very specific questions about disappearances in your area.", [
      ["Feed them false clues", "You wave them toward an unrelated case and they lose interest in you completely.", "They are smarter than they look and notice you steering them away. Now they suspect you more.", { p: 0.65, s: { n: -3 }, f: { n: [5, 9] } }],
      ["Befriend them", "You become the charming friend who never leaves, and they lose all suspicion. You even get free dinners.", "You try too hard and they tell your friend you are acting strange around them.", { p: 0.72, s: { ha: 3, n: -2 }, f: { ha: -3, n: 3 } }],
      ["Scare them with a warning", "You tell them to mind their own business in a voice that makes their hair stand up. They drop it.", "They take your warning straight to a forum of true-crime sleuths, who start a thread on you.", { p: 0.6, s: { n: -4, ha: 2 }, f: { n: [7, 12] } }],
    ]),
    E("p13", "npc", "A Lover's Birthday", "It is your partner's birthday. They want a surprise party with all their friends. The party starts at noon.", [
      ["Throw the party at night", "You convince them to change the time with a surprise in the evening. They love the party and you get to be there.", "They are upset that you refuse to attend a daytime birthday and start asking what is really going on.", { p: 0.75, s: { ha: 5, n: -1 }, f: { ha: -4, n: 3 } }],
      ["Attend with special gear", "You buy UV-protective clothes and a huge hat. Their friends think it is a funny bit. You survive the afternoon.", "Your hat blows off and your face blisters under the sky. You spend the party in the bathroom.", { p: 0.65, s: { ha: 3, h: -2 }, f: { h: -7, ha: -3 } }],
      ["Send a gift and skip", "You send a beautiful gift with a touching note. They forgive you, mostly.", "They are very upset that you are not there and spend the whole party complaining about you.", { p: 0.7, s: { m: -200, ha: 1 }, f: { ha: -5, n: 2 } }],
    ]),
    E("p14", "npc", "A Friend Digs Up Your Past", "A friend is doing a family tree project and says they found a photo of your great-grandfather. It is clearly a photo of you.", [
      ["Claim you have one of those faces", "You laugh and say the whole family looks the same. They squint at the photo and shrug.", "They compare the photo to a modern one and notice the faces are identical. They are spooked.", { p: 0.7, s: { n: -2, ha: 2 }, f: { n: [5, 9], ha: -3 } }],
      ["Have the photo destroyed", "A little 'accident' and the photo is gone. The past is where it belongs.", "They have copies and a backup online. Now they are sure someone is hiding something.", { p: 0.6, s: { n: -3 }, f: { n: [6, 10] } }],
      ["Tell them a family legend", "You spin a wild story about an ancestor who never aged. Everyone laughs and the photo becomes a party trick.", "The story sticks and a creepy relative starts asking about the family curse.", { p: 0.72, s: { ha: 4, n: 1 }, f: { n: 3, ha: -2 } }],
    ]),
    E("p15", "npc", "A Friend in Hospital", "A close friend is in hospital after a car crash. Visiting hours are during the day.", [
      ["Sneak in at night", "You use your connections to visit after dark. Your friend is overjoyed and the nurses think you are a night doctor.", "A night nurse catches you and calls security. You leave without seeing your friend.", { p: 0.7, s: { ha: 6, n: -2 }, f: { n: [4, 8], ha: -3 } }],
      ["Send money and flowers", "You send a huge bouquet and pay off some of their medical bills. They call you crying with gratitude.", "The flowers you choose are lilies and their family thinks it is a funeral joke.", { p: 0.75, s: { m: -600, ha: 4 }, f: { m: -600, ha: -2 } }],
      ["Hypnotize a nurse for a day visit", "The nurse suddenly tells you visiting hours are flexible just for you. You spend an hour by the bed.", "The hypnosis wears off and the nurse reports a pale man who came in and tried to bite the patient.", { p: 0.65, s: { ha: 5, e: -4 }, f: { n: [6, 10] } }],
    ]),
    E("p16", "npc", "A Friend's Confession", "A friend confesses they think they are being followed by something dark. They say they have seen red eyes outside their window.", [
      ["Protect them", "You spend a few nights watching their house and scare off whatever is lingering there. They feel safe again.", "You find a rival vampire stalking them. A fight in the dark leaves you both wounded.", { p: 0.7, s: { ha: 5, bl: 1, n: -2 }, f: { h: -7, n: [4, 7] } }],
      ["Feed on them while they sleep", "You visit in the night and take a sip. They sleep deeply and forget their fears.", "They wake up with fangs at their throat and a face full of horror.", { p: 0.6, s: { e: [8, 14], ha: 1 }, f: { ha: -6, n: [6, 10] } }],
      ["Tell them it is nothing", "You reassure them that it is just stress and a bad neighbour. They agree and try to relax.", "They stop trusting you because you dismissed their fear, and they turn to a hunter forum for help.", { p: 0.7, s: { ha: 1 }, f: { n: [5, 9], ha: -3 } }],
    ]),

    // ------------------------------------------------------------------ Hunter (12)
    E("hu01", "hunter", "The Hunter's Notebook", "A hunter dropped a notebook in the street. It has a list of suspected vampires, including a rough sketch of your face.", [
      ["Steal the notebook", "You take the notebook and learn the names and patterns of the local hunters. Knowledge is power.", "The hunter sees you grab it and fires a crossbow bolt at your back.", { p: 0.65, s: { n: -4, bl: 2 }, f: { h: -9, n: [4, 8] } }],
      ["Replace it with a fake", "You swap the notebook for a fake full of wrong addresses. The hunters waste months chasing shadows.", "Your fake has spelling errors that do not match the hunter's style. He knows someone is onto him.", { p: 0.6, s: { n: -5, ha: 3 }, f: { n: [5, 9] } }],
      ["Leave it alone", "You leave the notebook where it is and walk on. Not worth the risk.", "The hunter gets his notebook back with your sketch and starts asking about you around town.", { p: 0.75, s: { ha: 1 }, f: { n: [4, 7] } }],
    ]),
    E("hu02", "hunter", "A Hunter's Invitation", "A hunter sends you a formal invitation to a 'negotiation' at an old warehouse at midnight.", [
      ["Go alone", "You walk into the warehouse. The hunter is alone too, and wants a truce. You split the city between you.", "The warehouse is a trap. Three hunters with crossbows and a net wait in the dark.", { p: 0.55, s: { n: -5, bl: 2, ha: 3 }, f: { h: -11, n: [5, 9] } }],
      ["Send a decoy", "You send a newly turned vampire in your place. The hunters waste their time and reveal their numbers.", "Your decoy loses control and attacks them, and the hunters trace the attack back to you.", { p: 0.6, s: { n: -3, bl: 1 }, f: { n: [6, 10], ha: -3 } }],
      ["Ignore the invitation", "You stay home. The hunter waits all night and leaves furious.", "The hunter takes the insult personally and declares open season on you.", { p: 0.75, s: { ha: 2, n: 1 }, f: { n: [5, 9] } }],
    ]),
    E("hu03", "hunter", "Hunter's Silver Trap", "Someone has lined your regular shortcut with silver wire. It is glinting in the moonlight.", [
      ["Disarm the trap", "You carefully unwind the silver wire and take it for yourself. A useful weapon.", "The wire slices into your hand and the silver burns. You lose blood and time.", { p: 0.65, s: { bl: 2, ha: 2 }, f: { h: -9, n: 3 } }],
      ["Find another route", "You take the long way home and nothing happens. Safe and boring.", "The long way takes you past a hunter checkpoint. You talk your way through with a fake story.", { p: 0.75, s: { n: -1 }, f: { n: [4, 7], ha: -2 } }],
      ["Leave a surprise for the hunter", "You set a snare of your own and wait. The hunter trips it and runs away screaming.", "The hunter's friend was watching you from the roof. He now knows where you walk every night.", { p: 0.6, s: { n: -3, ha: 4 }, f: { n: [6, 10], h: -3 } }],
    ]),
    E("hu04", "hunter", "The Hunter's Family", "You discover a hunter has a family. They know what he does for a living and they are afraid for him.", [
      ["Leave them alone", "You walk away. Taking them would make you the monster they say you are.", "The hunter's wife sees you watching the house and reports a pale stalker to the police.", { p: 0.75, s: { ha: 3, n: -2 }, f: { n: [5, 9] } }],
      ["Use them as leverage", "You leave a letter with the hunter: stop hunting or his family gets a visit. He backs off.", "The hunter goes to the police and gets protective custody for his family. Now everyone is watching you.", { p: 0.6, s: { n: -6 }, f: { n: [6, 11] } }],
      ["Warn them about another hunter", "You leave an anonymous note about a dangerous rival hunter. The family moves away and the hunter follows. Problem solved.", "The note is traced to you. The hunter swears revenge.", { p: 0.65, s: { n: -3, ha: 2 }, f: { n: [6, 10] } }],
    ]),
    E("hu05", "hunter", "A Traitor in the Hunter Camp", "A hunter wants to sell out his friends for money. He offers you the location of their safe house.", [
      ["Buy the information", "You get the safe house’s location and pass it to a rival who destroys it for you.", "The traitor is a double agent. You walk into a trap and barely escape with your life.", { p: 0.55, s: { n: -6, m: -500, ha: 2 }, f: { h: -11, n: [6, 10] } }],
      ["Turn the traitor into a thrall", "You bite him and make him your eyes inside the hunter camp. Perfect.", "He is not so easy to control. He alerts the others and they burn your drinks and salt your doors.", { p: 0.58, s: { n: -4, bl: 2, ward: 1 }, f: { h: -8, n: [7, 12] } }],
      ["Refuse the deal", "You tell him you do not work with rats. He runs back to his friends.", "He tells his friends that you refused, which makes them even more determined to kill you.", { p: 0.75, s: { ha: 2 }, f: { n: [4, 8] } }],
    ]),
    E("hu06", "hunter", "The Hunter's Challenge", "A hunter has painted a challenge on your door: a date, a time, and a place.", [
      ["Accept the duel", "You meet him at the old quarry. It is a hard fight, but you are faster and he goes down.", "The hunter is a master with a crossbow. You escape with a bolt through your shoulder.", { p: 0.55, s: { n: -6, bl: 2, ha: 4, m: [100, 400] }, f: { h: -12, n: [5, 9] } }],
      ["Set an ambush instead", "You bring friends. The duel becomes a rout and the hunter flees the city.", "The hunter expected the ambush. He brought UV lamps and garlic smoke.", { p: 0.6, s: { n: -5, bl: 1 }, f: { h: -9, n: [5, 9] } }],
      ["Call in a favour with a rival", "A rival vampire owes you a favour. He takes the duel and the hunter never bothers you again.", "The rival loses and tells the hunter everything about you to save his own skin.", { p: 0.65, s: { n: -4, ha: 2 }, f: { n: [5, 10], h: -4 } }],
    ]),
    E("hu07", "hunter", "A Hunter at Your Day Job", "A hunter has taken a job at your workplace. They watch everyone and ask a lot of questions.", [
      ["Get them fired", "A few planted mistakes and the hunter is out on the street with no job and no cover.", "Your plan backfires and your boss fires you instead.", { p: 0.6, s: { n: -5 }, f: { n: 3, ha: -4 } }],
      ["Befriend them", "You become the hunter's friendly coworker. He never suspects you, and you learn about his patrols.", "He notices your pale skin and your refusal to join him for lunch. He starts following you home at night.", { p: 0.7, s: { bl: 1, n: -3 }, f: { n: [5, 9] } }],
      ["Quit the job", "You leave the job quietly. The hunter stays but you are no longer in his line of sight.", "The hunter follows you to your new job. He is nothing if not persistent.", { p: 0.75, s: { n: -2, m: -200 }, f: { n: [4, 8] } }],
    ]),
    E("hu08", "hunter", "The Hunter's Holy Water", "Someone throws a bottle of holy water at you in an alley. It burns, but you spot the hunter running.", [
      ["Give chase", "You catch the hunter in the next street. You leave him for the police with a story he can never tell.", "The hunter leads you into a trap with three more armed men.", { p: 0.55, s: { n: -4, bl: 1 }, f: { h: -9, n: [5, 9] } }],
      ["Let them go", "You heal your burns and let the hunter vanish. It is not worth the risk tonight.", "The hunter gets away and tells everyone exactly where you were and what you look like.", { p: 0.75, s: { h: -4, n: [2, 5] }, f: { n: [5, 9] } }],
      ["Switch to animal form", "You turn into a bat and vanish into the rooftops. The hunter is left staring at an empty alley.", "Your transformation is slow and the hunter gets one more bottle off before you fly away.", { p: 0.65, s: { n: -2, ha: 2 }, f: { h: -6, n: [3, 6] } }],
    ]),
    E("hu09", "hunter", "A Hunter's Funeral in Your Name", "The hunters have held a funeral for a hunter they believe you killed. They are planning a purge of the vampire district.", [
      ["Warn the vampires", "You spread the word to every vampire in the city. The purge fails before it starts.", "Some of the vampires you warned decide you are dangerous and try to hand you over to the hunters.", { p: 0.65, s: { n: -4, bl: 2, ha: 3 }, f: { n: [5, 9], h: -4 } }],
      ["Flee the city for a while", "You leave for a few weeks. When you return, the purge is over and the pressure is off.", "The hunters notice you left and decide you are hiding. Now they are looking for you everywhere.", { p: 0.7, s: { n: -5, ha: 2 }, f: { n: [6, 10] } }],
      ["Bluff them with a letter", "You send a letter claiming to know the hunters' families. The purge is called off.", "The hunters investigate the letter and find your fingerprints on the paper.", { p: 0.6, s: { n: -5, ha: 4 }, f: { n: [7, 12] } }],
    ]),
    E("hu10", "hunter", "The Hunter's Milestone", "A veteran hunter is retiring and giving a speech at a public bar. This is a rare chance to see the whole local network.", [
      ["Crash the party", "You slip in among the crowd and listen to every name and plan. Then you leave a few threats in the bathroom.", "A hunter recognizes you from a sketch. The party turns into a brawl.", { p: 0.6, s: { n: -4, bl: 2 }, f: { h: -8, n: [5, 9] } }],
      ["Bribe the bartender", "The bartender tells you everything you need to know about the hunters' habits.", "The bartender is the hunter's son. You barely get out before he raises the alarm.", { p: 0.68, s: { n: -4, m: -300 }, f: { n: [6, 10], h: -5 } }],
      ["Leave a message on his car", "You smear a message on the hunter's windshield: 'I was here'. He is spooked and retires early.", "The message sets the hunters on edge and they double their patrols.", { p: 0.65, s: { n: -2, ha: 4 }, f: { n: [4, 8] } }],
    ]),
    E("hu11", "hunter", "A Hunter Uses a Drone", "A drone with a camera has been hovering outside your windows at night. The hunter is learning your routine.", [
      ["Shoot it down", "A well-aimed throw knocks the drone into a river. The hunter is blind again.", "The drone records you destroying it and the hunter posts the clip online.", { p: 0.65, s: { n: -3 }, f: { n: [6, 10] } }],
      ["Hack its feed", "You get a tech-savvy friend to hack the feed and send the hunter false data. He watches an empty street for weeks.", "The feed is encrypted and your friend is tracked by the hunter's group.", { p: 0.6, s: { n: -4, ha: 3 }, f: { n: [5, 9] } }],
      ["Move during the day", "You leave your hiding place in the day using the sewers. The drone never finds you.", "The sewers are flooded and you get stuck for hours. You emerge exhausted and filthy.", { p: 0.7, s: { n: -3, ha: -2, h: -3 }, f: { h: -6, ha: -4 } }],
    ]),
    E("hu12", "hunter", "The Hunter Offers a Truce", "A hunter visits your home unarmed. They want a truce: you do not kill in their district and they do not hunt you.", [
      ["Accept the truce", "You shake on it. For the first time in years, you can hunt without looking over your shoulder.", "The truce is a trick to find where you live. Two days later the house is raided.", { p: 0.65, s: { n: -8, ha: 4, bl: 1 }, f: { n: [6, 11], h: -5 } }],
      ["Demand a price", "You make them pay for your cooperation. A steady income and a blind eye from the police.", "The hunter refuses and leaves, offended. The truce talks are over.", { p: 0.6, s: { n: -5, m: [500, 1500] }, f: { n: [4, 8], ha: -2 } }],
      ["Refuse and attack", "You do not negotiate with hunters. You send a message that will be remembered.", "The hunter is faster than expected and escapes with your face on their camera.", { p: 0.5, s: { n: 3, bl: 2, ha: 3 }, f: { h: -8, n: [5, 9] } }],
    ]),

    // ------------------------------------------------------------------ Baby / Heir (10)
    E("bb01", "baby", "The Vampire Baby Bites", "Your vampire baby has grown fast and just bit their babysitter. The sitter thinks it is a phase. It is not.", [
      ["Pay the babysitter hush money", "You hand over a generous bonus and a made-up story about teething. The sitter never mentions it again.", "The sitter tells other parents and your quiet reputation starts to crack.", { p: 0.75, s: { m: -300, n: -1 }, f: { n: [4, 8], ha: -2 } }],
      ["Teach the baby control", "You spend the night teaching your child to hunt animals and hold back the hunger. They learn.", "Your child loses control during the lesson and leaves a mess you have to clean up.", { p: 0.65, s: { ha: 5, bl: 2 }, f: { h: -5, n: 3 } }],
      ["Get rid of the babysitter", "You hypnotize the sitter and send them far away. Problem solved, more or less.", "The sitter's family reports them missing and the police come asking questions.", { p: 0.6, s: { n: -3, e: -4 }, f: { n: [6, 10] } }],
    ]),
    E("bb02", "baby", "First Words", "Your vampire baby's first word was 'blood'. Your family is visiting and they heard it too.", [
      ["Laugh it off", "You say you have been watching too many vampire movies. Everyone laughs and moves on.", "Your relative repeats the story to the whole extended family and now everyone thinks your kid is weird.", { p: 0.75, s: { ha: 3 }, f: { ha: -2, n: 2 } }],
      ["Blame a horror movie", "You put on a cartoon and say the kid is copying a character. The moment passes.", "Your kid repeats the word at Sunday dinner and points at your glass of red wine.", { p: 0.7, s: { ha: 2, n: -1 }, f: { n: [4, 7], ha: -3 } }],
      ["Distract with toys", "A shiny toy and the baby forgets everything. Crisis averted.", "The baby throws the toy across the room with unnatural strength and it cracks a window.", { p: 0.75, s: { ha: 2 }, f: { n: [3, 6], ha: -2 } }],
    ]),
    E("bb03", "baby", "The Night School", "You are looking for a school for your vampire child. They cannot attend daytime classes without standing out.", [
      ["Homeschool at night", "You teach your child yourself in the dark hours. They learn fast and stay safe.", "Your child is lonely and bored. You see them staring at the daytime children from the window.", { p: 0.72, s: { ha: 4, bl: 1 }, f: { ha: -4 } }],
      ["Find a night school", "A small school for nocturnal kids accepts your child. You finally relax.", "The night school is run by hunters posing as teachers. You pull your child out fast.", { p: 0.6, s: { ha: 6, n: -2 }, f: { ha: -5, n: [5, 9] } }],
      ["Hire a private tutor", "A kind tutor with a night schedule comes to your home. Your child adores them.", "The tutor sees the fangs and runs out screaming.", { p: 0.65, s: { m: -500, ha: 4 }, f: { n: [4, 8], ha: -3 } }],
    ]),
    E("bb04", "baby", "The Baby's Blood Bank", "Your vampire baby is growing faster than expected and needs more blood than you can provide.", [
      ["Rob a blood bank for the family", "You bring home a crate of bags. Your child is calm and healthy for months.", "The robbery makes the news and hunters start watching the city's blood banks.", { p: 0.6, s: { e: [8, 14], ha: 3 }, f: { n: [7, 12], ha: -2 } }],
      ["Hunt animals together", "You take your child into the woods. They learn to feed on animals and come home with a full belly.", "Your child refuses to drink animal blood and throws a tantrum that a neighbour hears.", { p: 0.65, s: { ha: 4, bl: 1 }, f: { ha: -3, n: [3, 6] } }],
      ["Ask your familiar for help", "A loyal familiar keeps the fridge stocked. You sleep better at night.", "Your familiar is scared of the baby and asks to leave.", { p: 0.65, s: { ha: 3, e: [4, 8] }, f: { ha: -3, n: 2 } }],
    ]),
    E("bb05", "baby", "A Teacher Calls Home", "Your child's teacher calls to say your child is brilliant, pale, and told the class they are a vampire.", [
      ["Deny everything", "You spin a story about an overactive imagination and a love of Halloween. The teacher laughs it off.", "The teacher starts paying very close attention to your family. Then she calls social services.", { p: 0.7, s: { n: -2, ha: 2 }, f: { n: [5, 9], ha: -2 } }],
      ["Lean into the joke", "You tell the teacher the whole family is in a theatre troupe. Your child becomes the class mascot.", "The teacher asks you to bring your child to a child psychologist. Now there is a file on your family.", { p: 0.7, s: { ha: 3, n: -1 }, f: { n: [3, 7], ha: -2 } }],
      ["Hypnotize the teacher", "One look and the teacher forgets the whole conversation. Your child is safe for now.", "The teacher has a cold and a blocked nose. Your hypnosis fails and she gives you a strange look.", { p: 0.6, s: { n: -3, e: -4 }, f: { n: [5, 9] } }],
    ]),
    E("bb06", "baby", "The Sleepless Year", "Your vampire baby never sleeps at night and cries whenever the sun comes up. You are exhausted and at the end of your rope.", [
      ["Rotate shifts with a helper", "You hire a night nanny who does not ask questions. You finally get some rest.", "The nanny tells her friends about the strange baby who refuses milk and screams at sunlight.", { p: 0.7, s: { m: -400, ha: 6 }, f: { n: [4, 8], ha: -3 } }],
      ["Move to a darker house", "You find a basement flat with no windows. Your baby sleeps through the day and you sleep at night.", "The flat is damp and expensive and you are still tired all the time.", { p: 0.65, s: { m: -900, ha: 4, h: 3 }, f: { m: -900, ha: -3 } }],
      ["Use a bit of your blood to calm them", "A drop of your blood and the baby sleeps like a stone. You feel a strange bond deepen.", "You give too much. Your baby sleeps for two days and you panic the whole time.", { p: 0.65, s: { ha: 4, bl: 2 }, f: { h: -4, ha: -5 } }],
    ]),
    E("bb07", "baby", "The Heir's First Hunt", "Your vampire child is finally old enough for their first hunt. They are excited and nervous.", [
      ["Take them hunting", "You teach your child to hunt carefully and cleanly. They are a natural. You feel proud.", "Your child gets carried away and kills a witness. You spend the night cleaning up.", { p: 0.65, s: { ha: 6, bl: 2, e: [4, 8] }, f: { n: [5, 9], ha: -3 } }],
      ["Start with animals", "You take your child to the woods and teach patience. It is a good first lesson.", "Your child is disappointed and says you are treating them like a baby.", { p: 0.72, s: { ha: 4, bl: 1 }, f: { ha: -2 } }],
      ["Let them hunt alone", "Your child comes home with a story and a successful first hunt. The bloodline is strong.", "Your child comes home empty-handed, shaken, and angry at you.", { p: 0.6, s: { ha: 5, bl: 2 }, f: { ha: -4, h: -2 } }],
    ]),
    E("bb08", "baby", "The Rival Heir", "Another vampire wants to marry into your family to unite your bloodlines. They are offering a lot of money.", [
      ["Accept the alliance", "The union brings resources and protection. Your child has a powerful ally, even if it is an arranged thing.", "The rival's family is only after your bloodline. They start trying to control your child.", { p: 0.6, s: { m: [1000, 3000], bl: 2, n: -2 }, f: { ha: -4, n: [4, 8] } }],
      ["Refuse the offer", "You tell the rival to find another bloodline. The offer is withdrawn.", "The rival takes the insult to the Council and spreads rumours about your family.", { p: 0.7, s: { ha: 2, n: -1 }, f: { n: [4, 8] } }],
      ["Use the offer as bait", "You pretend to agree and learn the rival's plans. Then you back out at the last moment.", "The rival sees the game and swears revenge on your bloodline.", { p: 0.62, s: { bl: 2, n: -3, m: [300, 900] }, f: { n: [6, 10], ha: -3 } }],
    ]),
    E("bb09", "baby", "The Baby's Powers Awaken", "Your vampire child's powers are awakening early. They just made all the lights explode in the house.", [
      ["Guide their power", "You sit with your child and teach them to control the surge. The lights stop exploding and they smile.", "Your child loses control and the whole house goes dark. The neighbours call the power company.", { p: 0.65, s: { ha: 5, bl: 2, ward: 1 }, f: { n: [4, 8], h: -3 } }],
      ["Suppress it with a charm", "You find an old charm that dampens the power and keeps your child safe for a while.", "The charm is fake and the power gets stronger. Your child is scared and so are you.", { p: 0.65, s: { m: -300, ha: 3 }, f: { n: [4, 8], ha: -3 } }],
      ["Let them burn it out", "You let the power run wild until it settles. The house is a mess but your child is calm and stronger.", "The power attracts a hunter who sensed the surge from across town.", { p: 0.55, s: { bl: 3, ha: 2, h: -4 }, f: { n: [6, 11], h: -5 } }],
    ]),
    E("bb10", "baby", "The Heir Asks the Truth", "Your vampire child asks you a hard question: why are they different from the other children?", [
      ["Tell them the truth", "You tell them everything, gently. They listen, then hug you. Your bond is stronger than ever.", "They are too young for the truth. They cry and lock themselves in their room.", { p: 0.7, s: { ha: 6, bl: 2 }, f: { ha: -4 } }],
      ["Make up a story", "You tell them they are a special night child with a big destiny. They accept it, for now.", "They see through the story and trust you a little less.", { p: 0.72, s: { ha: 3 }, f: { ha: -3, n: 1 } }],
      ["Show them your real face", "You let your fangs show gently. They look at you with wonder instead of fear.", "They scream and run to the neighbour's house.", { p: 0.55, s: { ha: 5, bl: 2 }, f: { n: [5, 9], ha: -4 } }],
    ]),
  );
  window.VAMPIRE_EVENTS = (window.VAMPIRE_EVENTS || []).concat(ev);
})();
