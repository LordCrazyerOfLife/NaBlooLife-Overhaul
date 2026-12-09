(() => {
  "use strict";
  const R = (window.FL_CREATIVE_SC = window.FL_CREATIVE_SC || {});
  const W = (t, f) => ({ t, fx: f || {} });
  const add = (k, a) => ((R[k] = R[k] || []).push(...a));

  add("real_indie", [
    { t: "Studio With {star}", l: "You're in {city} cutting {song} with {star}. The room is tight, the engineer is ready, and the hook needs one last take.", o: [
      ["Keep the take simple and let {star} lead the vibe", 0.8, W("{star} nails the hook in one pass and gives you a clean shoutout.", { fame: 2, rep: 1, fol: 1200 }), W("The take feels flat and you both agree to scrap it.", { stress: 2 })],
      ["Push for a riskier vocal stack on the chorus", 0.5, W("The stacked chorus hits hard and the whole room knows it's the one.", { fame: 3, hype: 2, skill: 1 }), W("The chorus gets messy and you lose an hour fixing it.", { stress: 3, cash: -200 })],
      ["Take a break and rewrite your verse on the spot", 0.65, W("The new verse is sharper and {star} asks to keep it.", { rep: 2, skill: 1, fol: 800 }), W("You overthink the rewrite and the session drags past midnight.", { stress: 3, H: -1 })]
    ] },
    { t: "Verse Swap", l: "You and {star} are trading verses on {song}. {star}'s verse is fire, but it makes yours feel small.", o: [
      ["Ask {star} for notes and punch up your verse", 0.8, W("{star} gives you one killer line and your verse levels up.", { rep: 2, skill: 1, H: 2 }), W("The rewrite helps, but you still feel behind the beat.", { stress: 2 })],
      ["Keep your verse as-is and trust the contrast", 0.6, W("The contrast works and listeners call the balance perfect.", { rep: 1, fame: 1, fol: 900 }), W("Your verse gets buried in the comments after release.", { stress: 2, rep: -1 })],
      ["Ask to go back in and re-record with more energy", 0.55, W("The new take snaps and {star} nods through the whole playback.", { fame: 2, rep: 1, cash: 300 }), W("You force it and the engineer says the first take was better.", { stress: 3 })]
    ] },
    { t: "Label Wants a New Mix", l: "{label} hears {song} with {star} and wants a poppier mix before release. You think the raw version is better.", o: [
      ["Fight for the raw mix in a calm call", 0.55, W("{label} backs off and keeps your mix with minor tweaks.", { rep: 2, fame: 1, H: 2 }), W("{label} overrules you and the mix gets glossy anyway.", { stress: 3, rep: -1 })],
      ["Agree to the new mix but keep the drums yours", 0.75, W("The compromise lands and the song still sounds like you.", { rep: 1, cash: 800, hype: 1 }), W("The compromise muddies the song and nobody is happy.", { stress: 2 })],
      ["Release your version as a bonus cut later", 0.7, W("Fans love the raw cut and your taste gets respect.", { fame: 2, fol: 1500, rep: 1 }), W("The bonus cut drops too late and barely moves.", { stress: 1, cash: -100 })]
    ] },
    { t: "The Leak", l: "A rough version of {song} with {star} leaks online. The comments are moving fast.", o: [
      ["Own it publicly and tease the official drop", 0.8, W("You flip the leak into hype and {star} reposts your story.", { fame: 2, hype: 3, fol: 2000 }), W("The post helps, but the leaked version keeps spreading.", { stress: 2, rep: -1 })],
      ["Stay quiet and rush the official release", 0.6, W("The clean version lands fast and takes over the conversation.", { rep: 1, cash: 1200, fame: 1 }), W("The rush shows in the master and fans notice.", { stress: 3, rep: -1 })],
      ["Ask {label} to pull it down and lock files", 0.65, W("Most links come down and the rollout stays on track.", { rep: 1, stress: -1 }), W("The takedowns miss the big pages and look panicked.", { stress: 3, H: -2 })]
    ] },
    { t: "Video Shoot Day", l: "You're shooting the {song} video with {star} in {city}. The director wants one more setup before sunset.", o: [
      ["Do the extra setup and give it full energy", 0.75, W("The last shot is the best one and makes the final cut.", { fame: 2, rep: 1, camera: 1 }), W("You're exhausted and the extra take looks stiff.", { stress: 3 })],
      ["Pitch a simple rooftop shot with {star}", 0.6, W("The rooftop shot feels iconic and goes viral as a clip.", { fame: 3, fol: 1800, hype: 2 }), W("The rooftop is noisy and the audio is unusable.", { stress: 2, cash: -300 })],
      ["Wrap on time and protect everyone's schedule", 0.8, W("The crew appreciates it and {star} calls you a pro.", { rep: 2, H: 2, stress: -1 }), W("You miss a golden shot the director wanted.", { rep: -1, stress: 1 })]
    ] },
    { t: "Credit Split Talk", l: "After {song} is done, {star}'s team asks for a bigger writing split than you expected.", o: [
      ["Bring receipts and negotiate a fair split", 0.7, W("You keep a fair share and earn respect for being clear.", { rep: 2, cash: 1500, H: 1 }), W("The talk gets tense and the room goes cold.", { stress: 3, rep: -1 })],
      ["Accept the split to keep the relationship smooth", 0.8, W("{star} appreciates the goodwill and promises another collab.", { rep: 1, fame: 1, fol: 700 }), W("You sign away too much and regret it when the song pops.", { cash: -1000, stress: 2 })],
      ["Split the difference and lock it in writing", 0.85, W("A clean middle ground saves the song and the friendship.", { rep: 2, cash: 800, stress: -1 }), W("The paperwork takes all day and kills the vibe.", { stress: 2 })]
    ] },
    { t: "Tour Invite", l: "{star} offers you a guest slot on three tour dates to perform {song}. It's short notice and travel is on you.", o: [
      ["Say yes and figure out the travel fast", 0.65, W("The crowds go loud and your name spreads to new fans.", { fame: 3, fol: 2500, cash: -800 }), W("Travel chaos drains you and the set feels rushed.", { stress: 4, cash: -800, rep: -1 })],
      ["Take only the closest date and play it tight", 0.8, W("One sharp show beats three sloppy ones.", { rep: 2, fame: 1, cash: -200 }), W("You miss the bigger crowd in {city}.", { stress: 1, hype: -1 })],
      ["Pass this time and ask for a better slot later", 0.7, W("{star} respects the honesty and keeps you in mind.", { rep: 1, H: 2 }), W("The invite goes to someone else and the moment passes.", { stress: 2, fame: -1 })]
    ] },
    { t: "Online Collab Beef", l: "A random post claims {star} carried {song} and you did nothing. The comments are getting loud.", o: [
      ["Reply with humor and a behind-the-scenes clip", 0.8, W("The clip shuts it down and fans love the chemistry.", { fame: 2, fol: 1600, H: 2 }), W("The joke misses and the thread gets messier.", { stress: 2, rep: -1 })],
      ["Say nothing and let the music talk", 0.7, W("The noise fades and {star} likes your calm approach.", { rep: 1, stress: -2 }), W("Silence lets the rumor sit around too long.", { stress: 2, hype: -1 })],
      ["Post a calm breakdown of who did what on {song}", 0.75, W("People respect the facts and the story flips in your favor.", { rep: 2, fol: 900, skill: 1 }), W("It reads defensive and sparks another round of posts.", { stress: 3, rep: -1 })]
    ] }
  ]);

  add("real_prod", [
    { t: "Beat Selection", l: "You're in a session with {star} in {city}. You brought five beats, but {star} only wants to hear one more.", o: [
      ["Play the weirdest beat you brought", 0.5, W("{star} grins and locks in immediately. That's the one.", { rep: 2, fame: 2, ear: 1 }), W("It's too left-field and the room goes quiet.", { stress: 2, rep: -1 })],
      ["Play the cleanest, safest beat in the folder", 0.8, W("{star} vibes with it and starts writing right away.", { rep: 1, cash: 1200, hype: 1 }), W("It's solid but forgettable, and the session stalls.", { stress: 2 })],
      ["Ask {star} what mood they want, then build from scratch", 0.6, W("You cook something custom and {star} loves the fit.", { rep: 2, skill: 1, cash: 800 }), W("The quick build falls apart and you waste the slot.", { stress: 3, cash: -200 })]
    ] },
    { t: "Sample Clearance", l: "The beat {star} picked has a sample you never cleared. The song is too good to drop.", o: [
      ["Call the rights holder and negotiate a clean split", 0.7, W("You get clearance for a fair cut and the song moves forward.", { money: -800, rep: 2, stress: -1 }), W("The rights holder asks for too much and talks drag on.", { money: -200, stress: 3 })],
      ["Replay the sample yourself from scratch", 0.75, W("Your replay is clean and nobody can touch it.", { skill: 1, ear: 1, cash: 500 }), W("The replay loses the magic and {star} notices.", { stress: 2, rep: -1 })],
      ["Swap the sample for a royalty-free texture", 0.65, W("The new texture works and the deadline is safe.", { rep: 1, cash: 300, stress: -1 }), W("The beat loses its soul and the team wants the old one back.", { stress: 3 })]
    ] },
    { t: "Change My Drums", l: "{star} loves the melody but wants totally different drums on your beat. Your drums are the whole identity.", o: [
      ["Keep your drums and explain why they hit", 0.45, W("{star} trusts your ear and leaves them in.", { rep: 2, ear: 1, H: 2 }), W("{star} insists and the mood in the room turns stiff.", { stress: 3, rep: -1 })],
      ["Build new drums live while {star} watches", 0.7, W("The new drums slap harder and {star} starts recording.", { rep: 2, skill: 1, fame: 1 }), W("You rush the pattern and it never locks in.", { stress: 3 })],
      ["Make two versions and let the team pick tomorrow", 0.8, W("Both versions hit and your name gets passed around {label}.", { rep: 1, cash: 1000, hype: 1 }), W("Two versions split the room and no one decides.", { stress: 2 })]
    ] },
    { t: "Studio All-Nighter", l: "It's 3 a.m. in {city}. {star} wants one more record, but your ears are cooked.", o: [
      ["Push through and finish the record tonight", 0.55, W("The late-night record comes out raw and perfect.", { fame: 2, cash: 1500, stress: 3 }), W("You push too far and the mix is unusable by morning.", { stress: 4, H: -2 })],
      ["Save the session files and call it a night", 0.85, W("Fresh ears the next day turn it into a real keeper.", { rep: 2, skill: 1, stress: -2 }), W("{star} loses the vibe and moves to another producer.", { rep: -1, stress: 2 })],
      ["Print a rough bounce and let {star} record vocals only", 0.75, W("{star} catches the feeling and you fix the beat later.", { rep: 1, cash: 800, hype: 1 }), W("The rough bounce limits the vocal take.", { stress: 2 })]
    ] },
    { t: "Points on the Table", l: "The song with {star} is done. Now the team wants to talk producer points and credits before it leaves the room.", o: [
      ["Ask for your full points and backend in writing", 0.6, W("They agree to your terms and the paperwork is clean.", { rep: 2, cash: 2000, H: 2 }), W("They push back hard and offer a smaller flat fee.", { stress: 3, rep: -1 })],
      ["Take a smaller point cut for a bigger upfront fee", 0.8, W("You get paid now and keep the relationship solid.", { cash: 3000, rep: 1 }), W("The song blows up later and you feel the missed points.", { stress: 2, cash: 1000 })],
      ["Bring in a manager to handle the numbers", 0.7, W("Your manager locks a fair deal without killing the vibe.", { rep: 1, cash: 1800, money: -300 }), W("The manager slows everything down and annoys the team.", { money: -300, stress: 2 }), { cost: 300 }]
    ] },
    { t: "Another Producer Walks In", l: "Mid-session with {star}, a famous producer drops by {label}'s studio and starts giving notes on your beat.", o: [
      ["Stay cool and ask for one useful note", 0.75, W("You take the one good note and the beat gets better.", { rep: 2, skill: 1, H: 1 }), W("The note derails the session and confuses the sound.", { stress: 2 })],
      ["Defend your choices and keep control of the board", 0.55, W("{star} respects the backbone and tells everyone it's your record.", { rep: 3, fame: 1 }), W("You come off tense and the room gets awkward.", { stress: 3, rep: -1 })],
      ["Invite them to add one layer, but keep final say", 0.65, W("The extra layer adds shine and you still own the record.", { rep: 1, hype: 2, cash: 600 }), W("The extra layer clashes and you spend an hour undoing it.", { stress: 3 })]
    ] },
    { t: "Listening Party", l: "{label} throws a listening party in {city}. {star} plays your record and everyone is watching the room.", o: [
      ["Work the room and introduce yourself to everyone", 0.8, W("Three people ask for beats before the night ends.", { fame: 2, rep: 2, cash: 1000 }), W("You mingle hard but nobody follows up.", { stress: 2 })],
      ["Stay by {star} and let the record speak", 0.7, W("{star} gives you credit on the mic and the room claps.", { fame: 3, rep: 1, fol: 1200 }), W("You blend into the wall and miss the moment.", { stress: 1, hype: -1 })],
      ["Post a clean clip of the crowd reaction", 0.75, W("The clip hits online and your inbox fills up.", { fame: 2, fol: 2000, hype: 2 }), W("Bad audio ruins the clip and it goes nowhere.", { stress: 1 })]
    ] },
    { t: "Buyout Offer", l: "{star}'s team offers to buy your beat out for quick cash. No points, no backend, just a wire today.", o: [
      ["Turn down the buyout and keep your points", 0.55, W("The song grows and your points pay way more.", { rep: 2, cash: 2500, fame: 1 }), W("The song never drops and you made nothing today.", { stress: 3 })],
      ["Take the buyout and secure the bag now", 0.85, W("Fast money, no stress, and the session ends clean.", { cash: 4000, stress: -2 }), W("You get paid, then watch the song become a hit without you.", { cash: 4000, stress: 3, rep: -1 })],
      ["Counter with a smaller buyout plus a credit bonus", 0.65, W("They take the middle deal and you keep your name on it.", { cash: 2200, rep: 2, hype: 1 }), W("They walk away from the counter and shop another beat.", { stress: 2, rep: -1 })]
    ] }
  ]);

  add("real_model", [
    { t: "Wardrobe Malfunction", l: "Mid shoot with {star} for {brand}, a strap snaps on your outfit right before the key shot.", o: [
      ["Fix it fast with clips and keep the pose", 0.75, W("You save the shot and the stylist calls you a pro.", { rep: 2, camera: 1, stress: -1 }), W("The fix shows on camera and they have to reshoot.", { stress: 2 })],
      ["Ask for a quick wardrobe swap and reset", 0.8, W("The new look fits the set better and {star} hypes you up.", { rep: 1, looks: 1, H: 2 }), W("The swap eats time and the light changes.", { stress: 3 })],
      ["Turn it into a candid laugh and keep rolling", 0.6, W("The candid moment is gold and {brand} keeps it.", { fame: 2, fol: 1500, rep: 1 }), W("The team wanted polished, not playful.", { stress: 2, rep: -1 })]
    ] },
    { t: "Photographer Ego", l: "The photographer on your {brand} shoot with {star} keeps dismissing your ideas and barking orders.", o: [
      ["Stay professional and nail every direction", 0.85, W("Your calm focus wins the room and the shots are clean.", { rep: 2, camera: 1, stress: -1 }), W("You get the shots but leave drained.", { stress: 3 })],
      ["Suggest one shot idea with confidence", 0.55, W("The photographer tries it and it ends up in the campaign.", { rep: 2, fame: 1, camera: 1 }), W("He shuts it down in front of everyone.", { stress: 3, rep: -1 })],
      ["Let {star} steer the mood and follow their lead", 0.75, W("{star} smooths the room out and the set relaxes.", { rep: 1, H: 2, fol: 600 }), W("You fade into the background of the shoot.", { stress: 1, rep: -1 })]
    ] },
    { t: "{star} Is Late", l: "You're on set for a joint {brand} campaign in {city}. {star} is an hour late and the crew is waiting on you both.", o: [
      ["Use the time to test poses and lighting solo", 0.85, W("You dial in your angles and the first frames are perfect.", { skill: 1, camera: 1, rep: 1 }), W("You overdo it and feel stiff by the time they arrive.", { stress: 2 })],
      ["Chat up the crew and make the wait easy", 0.8, W("The crew loves you and asks for you on the next job.", { rep: 2, H: 2, stress: -1 }), W("Small talk can't fix the wasted hour.", { stress: 2 })],
      ["Shoot your solo frames now and split the day", 0.7, W("You lock your shots early and finish ahead of schedule.", { rep: 1, cash: 800, stress: -1 }), W("The campaign loses the together shots {brand} wanted.", { stress: 2, rep: -1 })]
    ] },
    { t: "Shared Cover", l: "{brand} wants you and {star} on the same cover. The editor asks who should stand front center.", o: [
      ["Offer center to {star} and own your side", 0.8, W("The shot looks balanced and {star} gives you real credit.", { rep: 2, fol: 1000, H: 2 }), W("You disappear a bit in the final crop.", { stress: 1, rep: -1 })],
      ["Ask for a side-by-side setup with equal space", 0.75, W("The editor loves the symmetry and both of you shine.", { rep: 2, fame: 1, camera: 1 }), W("The layout feels flat and gets reworked.", { stress: 2 })],
      ["Go for center with confidence", 0.45, W("You own the frame and the cover pops.", { fame: 3, rep: 1, fol: 1500 }), W("It reads pushy and the room gets tense.", { stress: 3, rep: -2 })]
    ] },
    { t: "Backstage Rivalry", l: "Backstage at a {brand} show, another model tries to stir drama between you and {star}.", o: [
      ["Keep it friendly with {star} and ignore the noise", 0.85, W("You and {star} laugh it off and the team notices the class.", { rep: 2, H: 2, stress: -1 }), W("The rumor still hangs around backstage.", { stress: 2 })],
      ["Pull {star} aside and clear the air directly", 0.75, W("A quick honest chat kills the drama instantly.", { rep: 2, H: 3, stress: -2 }), W("The timing is bad and it feels awkward.", { stress: 2 })],
      ["Clap back at the rumor in front of everyone", 0.35, W("You shut it down hard and nobody tries it again.", { rep: 1, stress: -1 }), W("It blows up into backstage mess and {brand} hates it.", { rep: -2, stress: 4, H: -2 })]
    ] },
    { t: "Runway Pairing", l: "The show director pairs you with {star} for the final walk. The timing has to be perfect.", o: [
      ["Practice the walk together twice before lights up", 0.85, W("The paired walk is smooth and the crowd loves it.", { rep: 2, walk: 1, fame: 1 }), W("You still miss half a step on the turn.", { stress: 2 })],
      ["Match {star}'s pace and keep your eyes forward", 0.75, W("Simple and clean. The photos look sharp.", { rep: 1, camera: 1, cash: 600 }), W("You play it too safe and look stiff.", { stress: 1, rep: -1 })],
      ["Add a small pose at the end for the cameras", 0.55, W("The pose lands and that frame goes everywhere.", { fame: 3, fol: 2000, hype: 2 }), W("The extra pose throws off the timing.", { stress: 3, rep: -1 })]
    ] },
    { t: "Exclusivity Clause", l: "{brand} offers you and {star} a joint campaign, but the contract blocks other deals for six months.", o: [
      ["Ask {agency} to negotiate a shorter exclusivity", 0.75, W("They cut it to two months and you keep the deal.", { rep: 2, cash: 2000, money: -200 }), W("The brand won't budge and talks stall.", { money: -200, stress: 2 }), { cost: 200 }],
      ["Take the deal as-is for the big payday", 0.7, W("The campaign pays well and puts your face everywhere.", { cash: 5000, fame: 2, rep: 1 }), W("You miss better offers while locked in.", { cash: 5000, stress: 2, rep: -1 })],
      ["Walk away and keep your options open", 0.6, W("A smaller {brand} books you next week with no lock-in.", { rep: 1, cash: 1200, H: 1 }), W("The smaller gigs don't come and you regret passing.", { stress: 3 })]
    ] },
    { t: "Viral Candid", l: "A candid behind-the-scenes clip of you and {star} laughing at the {brand} shoot blows up online.", o: [
      ["Repost it with a classy thank-you to {star}", 0.85, W("The repost doubles the reach and {brand} loves it.", { fame: 2, fol: 2500, rep: 1 }), W("It does fine, but the moment passes quickly.", { fol: 500, stress: 1 })],
      ["Use the moment to pitch yourself to {agency}", 0.7, W("{agency} sees the numbers and calls you in.", { rep: 2, cash: 1000, hype: 1 }), W("{agency} says come back with a full campaign, not a clip.", { stress: 2 })],
      ["Stay quiet and let {brand} control the story", 0.75, W("{brand} builds a clean rollout around the clip.", { rep: 1, cash: 800, stress: -1 }), W("The buzz fades before the campaign even drops.", { stress: 1, hype: -1 })]
    ] }
  ]);

  add("com_post", [
    { t: "The Clip You Almost Deleted", l: "You filmed 20 seconds on your phone in {city}. It's rough, but it feels honest. The post button is right there.", o: [
      ["Post it raw, no edits", 0.55, W("The rawness is the hook. People share it and quote you.", { fol: 900, fame: 1, hype: 2 }), W("It gets a few views and one weird comment.", { fol: 20, stress: 1 })],
      ["Spend an hour editing and adding captions", 0.7, W("The clean cut keeps people watching to the end.", { fol: 600, rep: 1 }), W("You polished the soul out of it. It lands flat.", { fol: 30, stress: 2 })],
      ["Hold it and post at peak hours tomorrow", 0.65, W("Timing helps. It climbs while everyone is online.", { fol: 700, hype: 1 }), W("Tomorrow another account posts something similar first.", { fol: 40 })],
    ] },
    { t: "A Trend You Don't Get", l: "Everybody is doing the same sound this week and your feed is flooded. You could join, twist it, or skip it.", o: [
      ["Join the trend straight", 0.6, W("You ride the wave and pick up a bunch of new faces.", { fol: 800, hype: 1 }), W("You look like the 400th version of the same video.", { fol: 25 })],
      ["Twist it with your own spin", 0.45, W("Your twist gets stitched by bigger accounts.", { fol: 1800, fame: 1, hype: 2 }), W("The spin confuses people and the comments are brutal.", { fol: -30, stress: 2 })],
      ["Skip it and post your own thing", 0.65, W("Standing apart earns a steady, loyal handful.", { fol: 500, rep: 1 }), W("Nobody notices. You feel the algorithm shrug.", { fol: 15 })],
    ] },
    { t: "A Stranger Comments", l: "Someone with 300k followers just commented under your last post: 'wait this is actually good'.", o: [
      ["Reply with a joke", 0.6, W("The joke trends in their replies. Their fans click your profile.", { fol: 1200, hype: 1 }), W("The joke doesn't land and their fans pile on.", { fol: -40, stress: 2 })],
      ["DM them a thank-you and a link", 0.5, W("They repost you to their story.", { fol: 2000, fame: 1 }), W("They leave you on seen and the DM looks desperate.", { stress: 2 })],
      ["Say nothing and keep posting", 0.7, W("Cool and steady. They keep watching and come back later.", { fol: 700, rep: 1 }), W("The moment passes and the comment is buried.", { fol: 10 })],
    ] },
    { t: "Live From The Couch", l: "You have an hour, a ring light and nothing planned. A live stream could go anywhere.", o: [
      ["Do a Q&A with your followers", 0.7, W("People ask good questions and stay for the whole hour.", { fol: 600, rep: 1 }), W("Eleven viewers, three of them bots.", { fol: 10, stress: 1 })],
      ["Play something unreleased", 0.5, W("The chat goes wild. Someone clips the best minute.", { fol: 1400, hype: 2, fame: 1 }), W("A bad take on the unreleased track leaks and you wince.", { fol: 20, hype: -1, stress: 2 })],
      ["Invite a friend to chat live", 0.65, W("Two audiences, one fun hour.", { fol: 900 }), W("Your friend cancels. Dead air and a very short live.", { fol: 5, stress: 1 })],
    ] },
    { t: "Old Photos Resurface", l: "A page posts an embarrassing photo of you from years back. It's getting shares.", o: [
      ["Laugh at yourself and repost it", 0.65, W("Self-roasting wins everyone over.", { fol: 1500, rep: 1 }), W("Some people think you're hiding behind jokes.", { fol: -20, stress: 2 })],
      ["Ask them to take it down", 0.45, W("They remove it politely and move on.", { stress: -1 }), W("They screenshot your message and make it worse.", { fol: -80, stress: 3 })],
      ["Ignore it", 0.55, W("A day later the internet moves on.", { stress: 0 }), W("It keeps spreading in group chats for a week.", { fol: -30, stress: 2 })],
    ] },
  ]);

  add("com_bots", [
    { t: "The Dashboard Looks Great", l: "The fake followers show up in minutes. The numbers are up, and now you have to decide what to do with them.", o: [
      ["Leave it and hope nobody checks", 0.45, W("Nobody checks. This time.", { fol: 1000 }), W("A watchdog account spots the pattern and posts a thread.", { fol: -400, fame: -1, rep: -2, stress: 3 })],
      ["Mix in real posts to bury the bots", 0.6, W("Real engagement blurs the line. Brands see the totals only.", { fol: 800, rep: 0 }), W("The ratio looks off and one brand quietly drops you.", { fol: -100, rep: -1 })],
      ["Delete the bots yourself", 0.75, W("You clean up before anyone sees. A little dent, a clean slate.", { fol: -100, rep: 1, stress: -1 }), W("The sudden drop looks like a story anyway.", { fol: -300, stress: 2 })],
    ] },
    { t: "A Brand Wants Numbers", l: "A small brand is looking at your profile. The bots helped, and they'll ask for screenshots of your analytics.", o: [
      ["Send the screenshots", 0.4, W("They don't dig deep and offer a test deal.", { money: 400, rep: 0 }), W("They ask for a live call with analytics and you freeze.", { rep: -2, stress: 3 })],
      ["Admit part of it is paid growth", 0.6, W("They respect the honesty and negotiate a smaller deal.", { money: 200, rep: 1 }), W("They walk and mention it to a friend.", { rep: -1, stress: 2 })],
      ["Dodge and share real DMs and comments instead", 0.65, W("Real fan messages convince them. Quiet win.", { money: 300, rep: 1 }), W("They want hard numbers and move on.", { stress: 1 })],
    ] },
    { t: "The Seller Wants More", l: "The guy who sold you the bots messages: 'second package, half price, only today'.", o: [
      ["Buy the second package", 0.35, W("Numbers double and nothing blows up.", { fol: 1500, money: -100 }), W("The platform wipes a huge block overnight and flags your account.", { fol: -1200, fame: -2, rep: -3, money: -100 })],
      ["Block the number", 0.9, W("Done and done. Spending money on bots stops here.", { rep: 1, stress: -2 }), W("He leaks your chat to a gossip page.", { rep: -1, stress: 3 })],
      ["Ask where he got the accounts", 0.5, W("He gets nervous and sends a refund to shut you up.", { money: 80, stress: 1 }), W("He sends your questions to the platform as 'proof you cheated'.", { rep: -2, stress: 3 })],
    ] },
  ]);
})();
