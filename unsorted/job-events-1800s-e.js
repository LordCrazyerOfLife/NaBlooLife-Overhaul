/* Job events for early 20th century media, transport, and tech jobs (roughly 1900-1979).
 * Key: "1800s:<job title>" (see dev/job_events_1800s_test.js for the full title list).
 * Event shape: { t, s (image in jobev/, no .png), d, p? "cw"|"cust", c: [[label, fx, logLine, chance?, failFx?, failLog?], ...] }
 * fx keys: h he s l m w r hit fire. r only with p. chance needs failFx+failLog.
 * Placeholders: {emp} {first} {him} {his} {His} {himself} {He} {he} (non-emp only with p). */
(() => {
  "use strict";
  const JE = (window.JOB_EVENTS ||= {});
  const put = (title, list) => {
    const k = "1800s:" + title;
    const have = (JE[k] ||= []);
    const known = new Set(have.map((e) => e.t));
    for (const e of list) if (!known.has(e.t)) have.push(e);
  };

  put("Movie Projectionist", [
    {
      t: "Nitrate Reel Catches Fire", s: "fire",
      d: "A nitrate reel flares up in the booth at {emp}, and smoke starts curling under the door.",
      c: [
        ["Drop the fire shutter and kill the lamp", { w: 6, h: 2, s: 2 }, "I dropped the shutter and saved the booth when a nitrate reel caught fire at {emp}.", 0.55, { he: -8, h: -4, w: -2 }, "The burning nitrate bit my hands before the shutter dropped at {emp}."],
        ["Drag the reel out before it spreads", { he: -6, w: 4, h: 1 }, "I dragged a burning reel out of the booth at {emp}.", 0.45, { he: -10, h: -6, fire: 1 }, "A burning nitrate reel scorched me badly in the booth at {emp}."],
        ["Shout for the manager and clear the aisle", { h: -2, r: -1, w: -1 }, "I froze and shouted for help while a reel burned at {emp}."],
      ],
    },
    {
      t: "Broken Splice Mid-Show", s: "gear",
      d: "The film snaps mid-show at {emp} and the crowd starts stomping and whistling in the dark.",
      c: [
        ["Patch the splice fast and roll again", { w: 5, h: 2, s: 2 }, "I patched a snapped reel fast and got the picture rolling again at {emp}.", 0.6, { h: -3, r: -1 }, "My rushed splice popped twice and the crowd jeered at {emp}."],
        ["Run a short cartoon while you fix it clean", { w: 2, h: 3, r: 1 }, "I ran a cartoon while I fixed a broken splice at {emp}."],
        ["Blame the print and refund the row", { m: -15, h: -1, r: 1 }, "I blamed the print and refunded a row after a break at {emp}."],
      ],
    },
    {
      t: "Sound Reel Out of Sync", s: "radio", 
      d: "On a new talkie at {emp}, the sound disc drifts and the actors' mouths stop matching the words.",
      c: [
        ["Re-thread and resync by ear", { w: 4, s: 3, h: 1 }, "I resynced a drifting talkie by ear at {emp}.", 0.55, { h: -3, w: -2 }, "I couldn't catch the sync and the talkie played crooked at {emp}."],
        ["Slow the projector a touch to catch up", { w: 2, s: 1, h: -1 }, "I nudged the projector speed to chase the sound at {emp}."],
        ["Stop the show and reset both machines", { h: -2, r: -1, m: -10 }, "I stopped a talkie cold to reset the machines at {emp}."],
      ],
    },
    {
      t: "Manager Wants a Double Bill", s: "ticket",
      d: "The manager at {emp} wants you to run a double bill with no break and no extra pay.",
      c: [
        ["Take the extra reels and prove you can handle it", { w: 6, s: 2, r: 2 }, "I ran a double bill without a break at {emp} and kept it smooth."],
        ["Agree, but demand overtime on the books", { m: 18, w: 3, h: -1 }, "I ran the double bill at {emp} but got overtime put on the books.", 0.5, { w: 2, h: -2 }, "I asked for overtime at {emp} and got told to be grateful for the job."],
        ["Refuse and keep the schedule sane", { h: 2, r: -1, w: -2 }, "I refused a no-pay double bill at {emp}."],
      ],
    },
    {
      t: "Censor Demands a Cut", s: "warning",
      d: "A local censor shows up at {emp} and orders you to cut a scene before the next screening.",
      c: [
        ["Snip the frame and save the run", { w: 2, h: -1, r: 1 }, "I cut a scene on a censor's order at {emp} to save the run."],
        ["Hide the reel and run it uncut", { h: 2, r: -2, w: 1 }, "I ran the uncut reel at {emp} behind the censor's back.", 0.4, { r: -4, m: -20 }, "The censor caught the uncut reel at {emp} and fined the house."],
        ["Call the owner to fight it out", { w: -1, r: 1, h: 1 }, "I called the owner to handle a censor at {emp} instead of cutting it myself."],
      ],
    },
    {
      t: "Carbon Arc Sputters", s: "light-bulb",
      d: "The carbon arc lamp sputters during a packed matinee at {emp} and the picture starts dimming.",
      c: [
        ["Trim the carbons live and keep it bright", { w: 5, s: 3, h: -1 }, "I trimmed the carbons live and kept the picture bright at {emp}.", 0.6, { he: -5, h: -2 }, "A hot carbon sparked and burned my wrist at {emp}."],
        ["Switch to the backup lamp", { w: 3, h: 1, r: 1 }, "I switched to the backup lamp before the picture died at {emp}."],
        ["Lower the house lights and stall", { h: -2, r: -2, w: -1 }, "The picture went dim at {emp} while I fumbled with the arc."],
      ],
    },
  ]);

  put("Film Actor", [
    {
      t: "Silent to Talkie Audition", s: "camera",
      d: "A director at {emp} is casting a talkie and wants to hear if your voice matches your face.",
      c: [
        ["Go for it and trust your voice", { h: 3, r: 3, s: 2 }, "I nailed a talkie audition at {emp} and surprised the director.", 0.5, { h: -4, r: -2 }, "My voice cracked in a talkie audition at {emp} and the room went cold."],
        ["Take a quick voice lesson before reading", { m: -25, s: 3, h: 1 }, "I paid for a voice lesson before a talkie audition at {emp}."],
        ["Stick to silent parts for now", { w: -2, h: -1, r: 1 }, "I passed on a talkie audition at {emp} and stayed with silent work."],
      ],
    },
    {
      t: "Studio Contract Clause", s: "newspaper",
      d: "The studio at {emp} offers a contract, but it locks you in for seven years with morals clauses.",
      c: [
        ["Sign it and take the steady work", { m: 120, w: 2, h: -2 }, "I signed a seven-year studio contract at {emp} for the steady paycheck."],
        ["Negotiate for a shorter term", { r: 2, s: 2, h: 1 }, "I pushed back on a studio contract at {emp} and asked for a shorter term.", 0.45, { r: -2, h: -2 }, "The studio at {emp} laughed off my contract demands."],
        ["Walk away and stay freelance", { h: 3, m: -30, w: -2 }, "I walked away from a locking studio contract at {emp}."],
      ],
    },
    {
      t: "Dangerous Stunt Call", s: "warning",
      d: "The director at {emp} wants you to do a rooftop jump yourself because the stunt man didn't show.",
      c: [
        ["Do the jump and sell the shot", { r: 4, m: 60, h: 2 }, "I did my own rooftop stunt at {emp} and the shot was perfect.", 0.45, { he: -10, h: -6 }, "I landed wrong on a rooftop stunt at {emp} and limped off set."],
        ["Demand a stunt double or a pad", { w: 2, h: 1, r: -1 }, "I refused a bare rooftop jump at {emp} until they brought a pad."],
        ["Fake it with a camera trick", { s: 2, w: 1, h: 1 }, "I sold the rooftop jump at {emp} with a camera trick instead."],
      ],
    },
    {
      t: "Gossip Column Rumor", s: "newspaper",
      d: "A gossip columnist at {emp} threatens to print a rumor about you unless you give an exclusive.",
      c: [
        ["Give the exclusive and steer the story", { r: 2, h: -1, m: 30 }, "I fed a gossip columnist at {emp} an exclusive to steer the story."],
        ["Deny it and keep your mouth shut", { h: 2, r: -1 }, "I stonewalled a gossip columnist at {emp} and kept my private life mine.", 0.5, { r: -3, h: -3 }, "The gossip column at {emp} ran the rumor anyway and it stuck."],
        ["Tip a friendlier reporter first", { s: 2, r: 2, m: -10 }, "I tipped a friendlier reporter at {emp} before the gossip hit."],
      ],
    },
    {
      t: "Typecast as the Villain", s: "admission-ticket",
      d: "Casting at {emp} keeps calling you back, but only to play the same sneering villain.",
      c: [
        ["Take the villain roles and own them", { m: 80, w: 2, r: 1 }, "I leaned into villain roles at {emp} and kept the checks coming."],
        ["Turn it down and hold out for a lead", { h: 2, m: -40, w: -2 }, "I turned down another villain bit at {emp} to hold out for a lead.", 0.45, { m: -60, h: -3 }, "Holding out for a lead at {emp} just left me unpaid."],
        ["Play it, but pitch a twist to the director", { s: 3, r: 2, h: 1 }, "I took the villain role at {emp} but pitched a twist that made it mine."],
      ],
    },
    {
      t: "Fan Mob After Premiere", s: "star",
      d: "After a premiere at {emp}, a crowd crushes around you and someone grabs at your coat.",
      c: [
        ["Work the crowd and sign autographs", { r: 4, h: 2, w: 2 }, "I worked the premiere crowd at {emp} and signed until my hand cramped."],
        ["Slip out the back with security", { h: 1, r: -1, w: -1 }, "I slipped out the back of the premiere at {emp} to avoid the crush."],
        ["Pull a friend from the crowd to safety", { h: 4, r: 2, m: -10 }, "I pulled a fan out of the crush at a premiere at {emp}.", 0.6, { he: -4, h: -1 }, "The crowd at {emp} knocked me around while I tried to help."],
      ],
    },
  ]);

  put("Soda Jerk", [
    {
      t: "Rush at the Fountain", s: "coffee",
      d: "The lunch bell hits and the counter at {emp} fills with orders for floats, phosphates, and egg creams.",
      c: [
        ["Work the taps in order and keep smiling", { w: 5, h: 2, s: 1 }, "I worked a fountain rush at {emp} without losing an order."],
        ["Bark orders back and move faster", { w: 4, h: -2, m: 8 }, "I barked through a fountain rush at {emp} and kept the line moving.", 0.5, { r: -2, h: -2 }, "I snapped at a customer during the rush at {emp}."],
        ["Lean on the new kid to run the ice", { w: 2, s: 2, r: 1 }, "I coached the new kid through a fountain rush at {emp}."],
      ],
    },
    {
      t: "Syrup Barrel Runs Dry", s: "can",
      d: "The chocolate syrup runs dry at {emp} right as a kid orders a malt for his date.",
      c: [
        ["Mix a quick substitute from cocoa", { s: 3, w: 2, h: 1 }, "I mixed a cocoa substitute on the fly at {emp}.", 0.5, { h: -2, r: -1 }, "My cocoa substitute at {emp} tasted awful and the kid complained."],
        ["Offer a cherry phosphate instead", { h: 2, r: 1, w: 1 }, "I talked the kid into a cherry phosphate at {emp}."],
        ["Run to the back and crack a new barrel", { he: -2, w: 3, h: -1 }, "I hauled a new syrup barrel out mid-rush at {emp}."],
      ],
    },
    {
      t: "Prohibition Tip-Off", s: "whiskey", p: "cust",
      d: "{first} slips you cash at {emp} and asks for a little something extra in {his} soda.",
      c: [
        ["Pour the shot and pocket the tip", { m: 20, h: -1, r: -1 }, "I slipped something extra into {first}'s soda at {emp} and pocketed the tip.", 0.35, { m: -30, r: -3 }, "A plainclothes cop caught the spiked soda I made for {first} at {emp}."],
        ["Play dumb and keep it clean", { h: 2, r: 2, w: 1 }, "I played dumb at {emp} and kept {first}'s soda clean."],
        ["Warn {him} the cops have been sniffing around", { h: 1, r: 1, s: 1 }, "I warned {first} at {emp} the cops were sniffing around."],
      ],
    },
    {
      t: "Sticky Soda Spill", s: "broom",
      d: "A tray of sodas crashes to the floor at {emp}, and the lunch crowd is still coming in.",
      c: [
        ["Mop it fast and keep the counter open", { w: 4, h: 1, he: -1 }, "I mopped a soda spill fast and kept the counter open at {emp}."],
        ["Make the bus boy handle it", { w: 1, r: -1, h: -1 }, "I made the bus boy mop a spill at {emp} while I kept pouring."],
        ["Turn it into a laugh and comp a drink", { h: 3, r: 2, m: -3 }, "I laughed off a spill at {emp} and comped a drink."],
      ],
    },
    {
      t: "Fountain Prank", s: "circus-tent",
      d: "Some kids at {emp} dare you to make the wildest sundae on the menu for a bet.",
      c: [
        ["Build the monster sundae and ham it up", { h: 3, r: 2, m: 6 }, "I built a monster sundae at {emp} and the whole counter cheered."],
        ["Stick to the menu and keep it moving", { w: 2, h: -1, r: 1 }, "I stuck to the menu at {emp} instead of playing along."],
        ["Make it, but charge them double", { m: 12, w: 1, h: -1 }, "I made a wild sundae at {emp} and charged double for the show.", 0.45, { r: -2, h: -2 }, "The kids at {emp} balked at the price and made a scene."],
      ],
    },
    {
      t: "New Ice Cream Freezer", s: "battery",
      d: "The new electric freezer at {emp} is acting up, and the ice cream is going soft.",
      c: [
        ["Tinker with the motor and save the stock", { s: 3, w: 3, m: 10 }, "I tinkered with the freezer motor at {emp} and saved the ice cream.", 0.5, { m: -12, h: -2 }, "The freezer died at {emp} and I lost a tub of ice cream."],
        ["Pack the tubs in ice and keep selling", { w: 2, h: 1, he: -2 }, "I packed the ice cream in ice at {emp} and kept selling."],
        ["Close the freezer menu early", { m: -8, h: -1, w: -1 }, "I shut down the ice cream menu early at {emp}."],
      ],
    },
  ]);

  put("Radio Operator", [
    {
      t: "Distress Signal on the Wire", s: "radio",
      d: "A faint distress call crackles through the set at {emp} under heavy static.",
      c: [
        ["Stay on the key and relay the position", { w: 6, h: 4, r: 3 }, "I stayed on the key and relayed a distress call at {emp}."],
        ["Wake the supervisor before answering", { w: 1, r: -1, h: -1 }, "I woke the supervisor before answering a distress call at {emp}."],
        ["Log it and keep scanning", { w: -2, h: -3, r: -2 }, "I logged a weak distress call at {emp} and kept scanning."],
      ],
    },
    {
      t: "Storm Static Floods the Band", s: "tornado",
      d: "A night storm buries every signal at {emp} in static while traffic is backing up.",
      c: [
        ["Tune the coil by hand and ride it out", { s: 3, w: 4, h: 1 }, "I tuned through storm static by hand at {emp} and held the line.", 0.55, { w: -2, h: -2 }, "The storm static at {emp} swallowed the signal anyway."],
        ["Switch to a backup frequency", { w: 2, s: 2, r: 1 }, "I moved traffic to a backup frequency during a storm at {emp}."],
        ["Shut down and protect the rig", { w: -3, h: 1, r: -1 }, "I shut the rig down during a storm at {emp} to protect it."],
      ],
    },
    {
      t: "Military Traffic Comes Through", s: "warning",
      d: "During a tense night shift at {emp}, a priority military message comes through in fragments.",
      c: [
        ["Copy every fragment and confirm twice", { w: 5, s: 2, r: 3 }, "I copied a fragmented military message cleanly at {emp}."],
        ["Push it up the chain unread", { w: 1, r: -1, h: -1 }, "I passed a military message up the chain at {emp} without reading it."],
        ["Ask for a repeat and risk the delay", { w: 2, h: -1, s: 1 }, "I asked for a repeat on a military message at {emp} and lost time."],
      ],
    },
    {
      t: "Tubes Burning Hot", s: "fire",
      d: "The transmitter tubes at {emp} are glowing too hot and the room smells like burnt dust.",
      c: [
        ["Power down and swap the tubes", { w: 3, s: 2, h: 1 }, "I powered down and swapped hot tubes at {emp} before they blew."],
        ["Run it a little longer to clear the queue", { w: 4, m: 10, r: -1 }, "I ran hot tubes at {emp} to clear the queue.", 0.45, { m: -20, w: -3 }, "A tube popped at {emp} and took the rig down."],
        ["Open the cabinet and vent it", { he: -2, w: 2, s: 1 }, "I vented an overheating rig at {emp} and kept it alive."],
      ],
    },
    {
      t: "Amateur Jamming the Frequency", s: "megaphone",
      d: "An amateur operator keeps stepping on your frequency at {emp} while you're trying to work.",
      c: [
        ["Out-key him and hold the channel", { w: 3, s: 2, h: -1 }, "I held the channel at {emp} against an amateur jamming the frequency."],
        ["Report his call sign to the inspector", { r: 2, w: 1, h: 1 }, "I logged and reported an amateur jamming my frequency at {emp}."],
        ["Slide to a quieter band", { w: -1, h: 2, s: 1 }, "I slid to a quieter band at {emp} to dodge an amateur."],
      ],
    },
    {
      t: "Long Night on the Key", s: "zzz",
      d: "It's hour ten of a graveyard shift at {emp} and your fingers are starting to miss dots.",
      c: [
        ["Brew coffee and push through", { w: 4, he: -3, h: -1 }, "I pushed through a graveyard shift at {emp} on burnt coffee."],
        ["Slow down and send cleaner copy", { w: 2, s: 1, r: 1 }, "I slowed my key work at {emp} to keep the copy clean."],
        ["Catnap between bursts and risk a miss", { h: 2, he: 2, w: -2 }, "I catnapped between bursts at {emp} on the graveyard shift.", 0.4, { r: -3, w: -2 }, "I missed a call while catnapping on shift at {emp}."],
      ],
    },
  ]);


  put("Assembly Line Worker", [
    {
      t: "The Line Speeds Up", s: "factory",
      d: "The foreman at {emp} cranks the belt faster and the bolts start sliding past your station.",
      c: [
        ["Dig in and keep pace", { w: 5, he: -4, s: 1 }, "I kept pace when the line sped up at {emp}.", 0.55, { he: -7, w: -2 }, "The sped-up line at {emp} chewed me up and I fell behind."],
        ["Call for a slowdown before parts pile up", { w: 1, r: 1, h: -1 }, "I called for a slowdown on the line at {emp}.", 0.45, { r: -2, w: -1 }, "The foreman at {emp} ignored my slowdown call and marked me slow."],
        ["Trade spots with a steadier hand", { s: 1, h: 1, w: 2 }, "I swapped stations at {emp} to keep the work flowing."],
      ],
    },
    {
      t: "Finger Near the Press", s: "warning",
      d: "A stamping press jams at {emp} with your glove caught close to the die.",
      c: [
        ["Kill the switch and free it safely", { w: 4, h: 2, s: 2 }, "I killed the press and freed a jam safely at {emp}."],
        ["Yank it free before the line backs up", { w: 3, h: -1, r: 1 }, "I yanked a jam free fast at {emp}.", 0.4, { he: -10, h: -5 }, "The press bit my hand when I yanked at a jam at {emp}."],
        ["Call maintenance and wait", { w: -2, h: 1, r: -1 }, "I waited for maintenance on a jammed press at {emp}."],
      ],
    },
    {
      t: "Five Dollar Day Rumor", s: "money-bag",
      d: "Word spreads through {emp} that management may double pay for men who keep the pace and stay sober.",
      c: [
        ["Sign the pledge and chase the raise", { m: 25, w: 3, h: -1 }, "I signed the pledge at {emp} to chase the five-dollar day."],
        ["Laugh it off as a speed-up trick", { h: 1, r: 1, w: -1 }, "I called the five-dollar day a speed-up trick at {emp}."],
        ["Ask the older hands what the catch is", { s: 2, h: 1, r: 1 }, "I asked the older hands at {emp} what the catch was on the raise."],
      ],
    },
    {
      t: "Foreman's Stopwatch", s: "alarm-clock",
      d: "A time-study man stands behind you at {emp} with a stopwatch, timing every bolt you turn.",
      c: [
        ["Keep your rhythm and ignore him", { w: 4, s: 1, h: -1 }, "I kept my rhythm under a stopwatch at {emp}."],
        ["Show him a cleaner, safer motion", { s: 3, r: 2, w: 2 }, "I showed the time-study man a safer motion at {emp}.", 0.5, { r: -1, w: -1 }, "My better motion at {emp} just looked slower on the watch."],
        ["Slow down on purpose to spite him", { h: 2, w: -3, r: -2 }, "I slowed down on purpose under the stopwatch at {emp}."],
      ],
    },
    {
      t: "Bad Part in the Batch", s: "clipboard",
      d: "You spot a bad part sliding down the line at {emp} that will ruin every car behind it.",
      c: [
        ["Flag it and stop the batch", { w: 3, r: 2, h: 1 }, "I flagged a bad part at {emp} before it ruined the batch."],
        ["Fix it on the fly without stopping", { s: 3, w: 4, h: -1 }, "I fixed a bad part on the fly at {emp}.", 0.45, { w: -2, r: -2 }, "My on-the-fly fix at {emp} missed and the bad part got through."],
        ["Let quality control catch it down the line", { w: -1, h: -2, r: -1 }, "I let a bad part slide past me at {emp}."],
      ],
    },
    {
      t: "Walkout Whistle", s: "megaphone",
      d: "A union man at {emp} blows a whistle and tells your row to walk out over the pace.",
      c: [
        ["Walk out with the row", { h: 2, r: 2, w: -4 }, "I walked out with my row at {emp} over the pace."],
        ["Stay at your station and keep earning", { m: 15, w: 3, r: -2 }, "I stayed on the line at {emp} while others walked out."],
        ["Talk the foreman into a break", { s: 2, r: 2, h: 1 }, "I talked the foreman into a break at {emp} and cooled the walkout.", 0.45, { r: -2, w: -1 }, "The foreman shut me down at {emp} and the row walked anyway."],
      ],
    },
  ]);


  put("Aviator", [
    {
      t: "Engine Coughs Over a Field", s: "airplane",
      d: "Your engine coughs over open country on a mail run for {emp}, and the gauges start to dip.",
      c: [
        ["Nurse the throttle and look for a field", { s: 4, w: 4, h: -1 }, "I nursed a coughing engine and set it down safe on a run for {emp}.", 0.5, { he: -9, h: -5 }, "The engine quit on me and I hit a rough field flying for {emp}."],
        ["Turn back to the strip now", { w: 1, h: 1, r: -1 }, "I turned back early on a mail run for {emp}."],
        ["Push through and trust the motor", { w: 5, r: 3, h: -2 }, "I pushed a sick engine through to finish a run for {emp}.", 0.4, { he: -12, h: -6, w: -3 }, "I pushed a sick engine too far flying for {emp} and came down hard."],
      ],
    },
    {
      t: "Barnstorming Crowd Dare", s: "circus-tent",
      d: "A fair crowd at {emp} chants for a low pass and a stunt turn over the field.",
      c: [
        ["Give them a clean low pass", { r: 3, h: 3, m: 40 }, "I gave the crowd a clean low pass flying for {emp}."],
        ["Try the tight turn they want", { r: 5, m: 80, h: 2 }, "I pulled a tight turn for the crowd at {emp} and they roared.", 0.45, { he: -10, r: -3 }, "A tight turn at {emp} went ugly and I scraped the field."],
        ["Keep it safe and boring", { w: 2, h: -1, r: -1 }, "I kept the flight safe and boring at {emp} despite the crowd."],
      ],
    },
    {
      t: "Fog Swallows the Strip", s: "cloud",
      d: "Fog rolls over the landing strip at {emp} just as you're coming in low on fuel.",
      c: [
        ["Circle and wait for a break", { s: 2, w: 2, h: -2 }, "I circled in fog at {emp} until I found a break.", 0.5, { w: -2, h: -3 }, "I circled too long in fog at {emp} and landed rough."],
        ["Drop in by compass and gut", { s: 4, w: 4, r: 2 }, "I brought it in through fog by compass at {emp}.", 0.45, { he: -11, h: -6 }, "I misjudged the fog at {emp} and bent the undercarriage."],
        ["Divert to the next field", { w: 1, h: 1, m: -20 }, "I diverted to another field in fog instead of risking {emp}."],
      ],
    },
    {
      t: "Airmail Sack Is Heavy", s: "box",
      d: "The airmail sack for {emp} is overweight, but the station chief wants it all on this run.",
      c: [
        ["Take it all and fly heavy", { m: 60, w: 4, h: -1 }, "I flew an overweight mail sack for {emp} and made the run.", 0.45, { he: -7, w: -2 }, "The heavy load at {emp} made takeoff ugly and rattled me."],
        ["Leave a sack behind for safety", { h: 2, r: 1, m: -15 }, "I left mail behind at {emp} rather than fly overloaded."],
        ["Split the load and plan a second hop", { w: 2, s: 2, m: -10 }, "I split the mail load at {emp} and planned a second hop."],
      ],
    },
    {
      t: "Wing Fabric Tears", s: "toolbox",
      d: "You find a tear in the wing fabric before a run for {emp}, and the weather window is closing.",
      c: [
        ["Patch it properly and lose the window", { s: 3, w: 2, m: -20 }, "I patched wing fabric properly at {emp} and missed the window."],
        ["Dope and tape it fast", { w: 4, s: 2, r: 1 }, "I doped and taped a torn wing fast at {emp}.", 0.4, { he: -8, h: -4 }, "My quick wing patch at {emp} peeled in the air and shook me bad."],
        ["Scrub the flight", { h: 1, r: -1, w: -2 }, "I scrubbed a flight at {emp} over torn wing fabric."],
      ],
    },
    {
      t: "Mechanic's Bad Feeling", s: "wrench",
      d: "Your mechanic at {emp} says the motor doesn't sound right, but the contract pays on delivery.",
      c: [
        ["Ground the plane and listen", { h: 2, s: 1, m: -30 }, "I grounded the plane at {emp} and listened to my mechanic."],
        ["Take off and keep it gentle", { w: 3, m: 50, h: -1 }, "I flew gently on a doubtful motor for {emp} and delivered.", 0.5, { he: -9, m: -20 }, "The doubtful motor at {emp} forced a rough landing short of the field."],
        ["Swap planes with another pilot", { s: 2, r: 1, w: 1 }, "I swapped planes at {emp} after the mechanic raised a flag."],
      ],
    },
  ]);

  put("Truck Driver", [
    {
      t: "Blown Tire on a Dirt Road", s: "gear",
      d: "A tire blows on a dirt haul for {emp}, and the load is due before dark.",
      c: [
        ["Change it yourself and roll on", { w: 4, he: -3, s: 1 }, "I changed a blown tire on a dirt road for {emp} and kept rolling."],
        ["Limp to the next service stop", { w: 1, h: -1, r: -1 }, "I limped a blown tire to the next stop on a run for {emp}.", 0.45, { m: -20, w: -2 }, "Limping the tire for {emp} chewed the rim and cost me cash."],
        ["Unload some weight and lighten the axle", { w: 2, s: 2, m: -10 }, "I unloaded weight at {emp} to save the axle after a blowout."],
      ],
    },
    {
      t: "Weigh Station Ahead", s: "warning",
      d: "You roll toward a weigh station on a run for {emp} knowing the truck is a bit over.",
      c: [
        ["Take the back roads around it", { s: 2, w: 2, h: -1 }, "I took the back roads around a weigh station for {emp}.", 0.45, { m: -25, r: -2 }, "I got caught dodging a weigh station on a run for {emp}."],
        ["Roll through and talk straight", { h: 2, r: 1, w: 1 }, "I rolled through the weigh station honest for {emp}.", 0.5, { m: -20, h: -2 }, "The weigh station at {emp} fined me for an overweight load."],
        ["Dump a little fuel and lighten up", { m: -10, s: 1, w: 1 }, "I dumped a bit of fuel to clear a weigh station for {emp}."],
      ],
    },
    {
      t: "Night Run on Route 66", s: "full-moon",
      d: "A long night haul for {emp} has your eyes burning somewhere past midnight on Route 66.",
      c: [
        ["Pull over and nap twenty minutes", { h: 2, he: 2, w: -2 }, "I pulled over for a nap on a night haul for {emp}."],
        ["Chew coffee beans and push through", { w: 4, he: -4, m: 15 }, "I pushed through a Route 66 night run for {emp} on coffee beans.", 0.45, { he: -8, w: -3 }, "I nodded off on a night haul for {emp} and scared myself awake."],
        ["Swap the wheel with your rider", { s: 1, w: 2, h: 1 }, "I swapped the wheel on a night run for {emp} and made it in."],
      ],
    },
    {
      t: "Hijackers at the Diner", s: "police-car",
      d: "Two men at a diner eye your loaded truck for {emp} and ask too many questions about the route.",
      c: [
        ["Leave now and change your route", { s: 2, w: 2, h: -1 }, "I changed my route for {emp} after some shady questions at a diner."],
        ["Call the sheriff from the pay phone", { w: 1, r: 2, h: 1 }, "I called the sheriff on two shady men while hauling for {emp}."],
        ["Play it cool and park in the light", { s: 1, h: 1, w: 1 }, "I parked in the light and played it cool on a haul for {emp}.", 0.4, { m: -30, h: -4 }, "My truck got rifled while I was inside on a run for {emp}."],
      ],
    },
    {
      t: "Broken Axle in the Rain", s: "cloud",
      d: "The axle groans and gives on a muddy road, stranding your load for {emp} in the rain.",
      c: [
        ["Crawl under and rig a temp fix", { s: 3, w: 4, he: -4 }, "I rigged a temp axle fix in the rain for {emp}.", 0.5, { he: -7, w: -2 }, "My temp axle fix for {emp} failed and I got soaked for nothing."],
        ["Hitch a tow to the next town", { m: -25, w: 1, r: 1 }, "I hitched a tow to the next town on a run for {emp}."],
        ["Guard the load and wait for daylight", { w: -2, h: 1, r: 1 }, "I guarded the stranded load for {emp} all night in the rain."],
      ],
    },
    {
      t: "Dock Boss Wants a Kickback", s: "coin",
      d: "The dock boss at {emp} hints your load will unload faster if a few dollars fall off the truck.",
      c: [
        ["Pay it and get unloaded", { m: -10, w: 2, h: -2 }, "I slipped the dock boss at {emp} a few dollars to unload fast."],
        ["Refuse and wait your turn", { h: 2, r: 1, w: -2 }, "I refused a dock kickback at {emp} and waited my turn."],
        ["Report him to the dispatcher", { r: 2, h: 1, w: -1 }, "I reported a dock kickback at {emp} to the dispatcher.", 0.45, { r: -2, w: -2 }, "Reporting the dock boss at {emp} just got me slow-walked."],
      ],
    },
  ]);

  put("Gas Station Attendant", [
    {
      t: "Oil Check Up-sell", s: "oil",
      d: "A driver rolls into {emp} with a knocking engine and asks if it is just low on oil.",
      c: [
        ["Check it honest and show the dipstick", { h: 2, r: 2, w: 2 }, "I showed a driver the dipstick at {emp} and gave it to him straight."],
        ["Sell a full service and top everything", { m: 18, w: 3, h: -1 }, "I sold a full service at {emp} and topped everything off."],
        ["Just add oil and wave him through", { w: 1, h: 1, m: 5 }, "I added oil quick at {emp} and waved the driver through."],
      ],
    },
    {
      t: "Ration Stamp Confusion", s: "ticket",
      d: "During wartime rationing at {emp}, a driver hands you the wrong stamps and begs for fuel anyway.",
      c: [
        ["Turn him away by the book", { r: 2, w: 1, h: -1 }, "I turned a driver away at {emp} over bad ration stamps."],
        ["Fill a small can and look the other way", { h: 2, m: 8, r: -1 }, "I slipped a driver a small can of fuel at {emp} without the right stamps.", 0.35, { m: -25, r: -3 }, "A ration inspector caught my side deal at {emp}."],
        ["Call the owner to decide", { w: -1, r: 1, h: 1 }, "I called the owner at {emp} to handle a ration stamp mess."],
      ],
    },
    {
      t: "Flat on the Driveway", s: "gear",
      d: "A family pulls into {emp} with a flat tire and a crying kid in the back seat.",
      c: [
        ["Change the tire fast and calm them down", { w: 4, h: 3, r: 2 }, "I changed a family's tire fast at {emp} and calmed them down."],
        ["Patch it cheap and get them moving", { m: 10, w: 2, s: 1 }, "I patched a tire cheap at {emp} and got the family moving."],
        ["Point them to the garage down the road", { w: -1, h: -1, r: -1 }, "I sent a family with a flat down the road from {emp}."],
      ],
    },
    {
      t: "Pump Runs Dry", s: "oil",
      d: "The pump at {emp} sputters dry while a line of cars is still waiting.",
      c: [
        ["Switch to the reserve tank", { w: 3, s: 2, h: 1 }, "I switched {emp} to the reserve tank and kept the line moving."],
        ["Cap the pump and take names for later", { r: 1, h: 1, w: -1 }, "I capped the dry pump at {emp} and took names for later."],
        ["Push premium from the other island", { m: 15, w: 2, h: -1 }, "I pushed premium fuel at {emp} when the regular pump ran dry.", 0.45, { r: -2, h: -2 }, "Drivers got mad at {emp} when I tried to upsell them on premium."],
      ],
    },
    {
      t: "Grease Fire by the Bay", s: "fire",
      d: "A grease pan flares up near the service bay at {emp}.",
      c: [
        ["Smother it with sand", { w: 4, h: 2, s: 2 }, "I smothered a grease fire with sand at {emp}.", 0.5, { he: -6, h: -3 }, "I burned my arm putting out a grease fire at {emp}."],
        ["Grab the extinguisher and blast it", { w: 3, s: 2, r: 1 }, "I put out a grease fire at {emp} with the extinguisher."],
        ["Back off and call the fire brigade", { w: -2, h: -1, r: -1 }, "I backed off and called the fire brigade on a grease fire at {emp}."],
      ],
    },
    {
      t: "Road Map Argument", s: "map",
      d: "Two travelers at {emp} argue over the route west and want you to settle it.",
      c: [
        ["Mark the best route on their map", { h: 2, r: 2, s: 1 }, "I marked the best route west for travelers at {emp}."],
        ["Sell them a new road map and a snack", { m: 12, w: 1, h: 1 }, "I sold travelers a map and snacks at {emp}."],
        ["Shrug and get back to the pump", { w: 1, h: -1, r: -1 }, "I shrugged off a route argument at {emp} and went back to work."],
      ],
    },
  ]);

  put("Bus Driver", [
    {
      t: "Segregated Seating Order", s: "bus",
      d: "On your route at {emp}, a rider refuses to move seats and the whole bus goes tense.",
      c: [
        ["Follow company rules and force the move", { w: 2, h: -3, r: 1 }, "I enforced the seating rule on my bus at {emp} and hated the feeling."],
        ["Stall and call the dispatcher", { w: -1, r: 1, h: -1 }, "I stalled the bus at {emp} and called the dispatcher over a seating dispute."],
        ["Keep driving and refuse to make it worse", { h: 2, r: -2, w: 1 }, "I kept driving at {emp} instead of escalating a seating dispute.", 0.45, { r: -3, w: -2 }, "My choice on the seating dispute at {emp} got reported up the line."],
      ],
    },
    {
      t: "Missed Fare in the Mirror", s: "coin",
      d: "You spot a rider slipping out the back door at {emp} without dropping the fare.",
      c: [
        ["Chase it down at the next stop", { w: 2, h: -1, r: 1 }, "I chased down a missed fare at the next stop at {emp}.", 0.5, { h: -2, w: -1 }, "The fare dodger at {emp} laughed in my face and walked off."],
        ["Let it go and keep the schedule", { w: 1, h: 1, m: -2 }, "I let a missed fare go at {emp} to keep the schedule."],
        ["Call it in and log it", { w: 1, r: 2, h: -1 }, "I logged a missed fare at {emp} by the book."],
      ],
    },
    {
      t: "Breakdown on the Route", s: "wrench",
      d: "Your bus coughs and dies on a hill at {emp} with a full load of passengers.",
      c: [
        ["Check the engine and try a quick fix", { s: 3, w: 3, h: 1 }, "I coaxed a broken bus back to life on a hill at {emp}.", 0.5, { w: -2, h: -2 }, "I couldn't get the bus running at {emp} and we sat on the hill."],
        ["Radio for a relief bus", { w: -1, r: 1, h: 1 }, "I called for a relief bus at {emp} and kept the riders calm."],
        ["Herd everyone off and walk them to the next stop", { h: 2, w: -2, r: 1 }, "I walked my riders to the next stop after a breakdown at {emp}."],
      ],
    },
    {
      t: "Drunk Rider at the Back", s: "warning",
      d: "A drunk rider at the back of your bus at {emp} is bothering people and won't sit down.",
      c: [
        ["Pull over and order him off", { w: 2, h: 1, r: 1 }, "I pulled over at {emp} and threw a drunk rider off the bus.", 0.45, { he: -6, h: -3 }, "The drunk rider swung at me when I put him off at {emp}."],
        ["Keep rolling and ignore it till the depot", { h: -2, w: 1, r: -1 }, "I ignored a drunk rider at {emp} until the depot."],
        ["Ask a sober passenger to help calm him down", { s: 2, h: 2, w: 1 }, "I got a sober passenger to help calm a drunk rider at {emp}."],
      ],
    },
    {
      t: "Tight Schedule on a Rainy Night", s: "cloud",
      d: "Rain is pounding the windshield on your {emp} route and dispatch still wants you on time.",
      c: [
        ["Slow down and arrive late but safe", { h: 2, s: 1, w: -1 }, "I drove slow in the rain at {emp} and brought everyone in safe."],
        ["Push the pace and make the stops", { w: 4, m: 10, h: -2 }, "I pushed through rain at {emp} and hit every stop on time.", 0.4, { he: -7, w: -3 }, "I slid the bus on wet pavement at {emp} and rattled the whole load."],
        ["Skip a low stop and make up time", { w: 2, r: -2, m: 5 }, "I skipped a low stop in the rain at {emp} to catch the schedule."],
      ],
    },
    {
      t: "Kid Left a Lunch Pail", s: "suitcase",
      d: "At the end of the line at {emp} you find a kid's lunch pail on a seat with a name tag.",
      c: [
        ["Drive it back on your own time", { h: 3, r: 2, m: -3 }, "I drove a lost lunch pail back to a kid on my own time at {emp}."],
        ["Turn it in to the depot lost and found", { w: 1, r: 1, h: 1 }, "I turned a lost lunch pail in at the {emp} depot."],
        ["Leave it for the cleaner", { w: -1, h: -2, r: -1 }, "I left a kid's lunch pail on the bus at {emp} for someone else."],
      ],
    },
  ]);

  put("Construction Foreman", [
    {
      t: "Steel Beam Swinging Wide", s: "warning",
      d: "A crane swings a steel beam too wide over the crew at {emp} and nobody on the ground can hear you.",
      c: [
        ["Blow the whistle and clear the zone", { w: 5, h: 2, r: 2 }, "I cleared the zone under a swinging beam at {emp} before anyone got hit."],
        ["Run in and pull the nearest man out", { h: 4, he: -4, w: 2 }, "I ran in and pulled a man clear of a swinging beam at {emp}.", 0.45, { he: -9, h: -4 }, "The beam clipped me while I pulled a man clear at {emp}."],
        ["Signal the crane operator to hold", { s: 2, w: 3, h: 1 }, "I signaled the crane to hold at {emp} and settled the crew down."],
      ],
    },
    {
      t: "Concrete Pour Going Wrong", s: "can",
      d: "The concrete pour at {emp} is setting too fast in the heat and the crew is panicking.",
      c: [
        ["Add water and push the crew harder", { w: 4, s: 2, h: -1 }, "I pushed the crew through a fast-setting pour at {emp}.", 0.45, { m: -80, w: -3 }, "The rushed pour at {emp} cured bad and we had to chip it out."],
        ["Stop the pour and save the forms", { m: -60, r: 2, h: 1 }, "I stopped a bad pour at {emp} before it ruined the forms."],
        ["Split the crew and work two sections", { s: 3, w: 3, r: 1 }, "I split the crew at {emp} and salvaged a fast-setting pour."],
      ],
    },
    {
      t: "Worker Shows Up Drunk", s: "whiskey",
      d: "One of your best riveters shows up drunk to the {emp} site on a tight day.",
      c: [
        ["Send him home without pay", { r: 2, w: -2, h: -1 }, "I sent a drunk riveter home from {emp}."],
        ["Put him on ground cleanup away from the edge", { w: 2, h: -1, r: -1 }, "I hid a drunk riveter on cleanup duty at {emp}.", 0.4, { he: -8, r: -3 }, "The drunk riveter got hurt on cleanup at {emp} and it came back on me."],
        ["Cover for him and keep him close", { h: 1, r: -2, w: 1 }, "I covered for a drunk riveter at {emp} to keep the job moving."],
      ],
    },
    {
      t: "Inspector Wants a Bribe", s: "coin",
      d: "A city inspector at {emp} hints the paperwork will go smoother for a cash envelope.",
      c: [
        ["Pay it and keep the build moving", { m: -120, w: 3, h: -2 }, "I greased an inspector at {emp} to keep the build moving."],
        ["Refuse and show him the books", { h: 3, r: 2, w: -1 }, "I refused a crooked inspector at {emp} and showed him the books.", 0.45, { m: -150, w: -3 }, "The inspector buried us in delays at {emp} after I refused him."],
        ["Stall him and call the owner", { s: 2, r: 1, w: -1 }, "I stalled an inspector at {emp} and let the owner handle it."],
      ],
    },
    {
      t: "No Safety Ropes", s: "wrench",
      d: "The crew at {emp} is working steel high up with no ropes because the shipment never came.",
      c: [
        ["Stop the high work until ropes arrive", { h: 2, r: 2, m: -80 }, "I shut down high work at {emp} until the ropes arrived."],
        ["Push on and keep eyes on every man", { w: 4, m: 60, h: -2 }, "I pushed high steel work at {emp} without ropes and watched every man.", 0.35, { he: -10, r: -3 }, "A man slipped on high steel at {emp} and I took the blame."],
        ["Rig a temporary line from chain", { s: 3, w: 2, h: 1 }, "I rigged a temporary line at {emp} so the crew could keep working."],
      ],
    },
    {
      t: "Rush Job Bonus", s: "money-bag",
      d: "The owner at {emp} offers a fat bonus if you bring the job in a week early.",
      c: [
        ["Take it and run double shifts", { m: 180, w: 5, he: -4 }, "I ran double shifts at {emp} and brought the job in early.", 0.5, { he: -7, h: -3 }, "Double shifts at {emp} burned my crew out and mistakes piled up."],
        ["Promise early, but protect the crew", { m: 80, w: 3, h: 1 }, "I pushed for an early finish at {emp} without breaking the crew."],
        ["Turn it down and keep the pace safe", { h: 2, r: 1, m: -20 }, "I turned down a rush bonus at {emp} to keep the pace safe."],
      ],
    },
  ]);


  put("Radio Announcer", [
    { t: "Dead Air Panic", s: "radio",
      d: "The record skips into silence at {emp} and the red ON AIR light is still glowing.",
      c: [
        ["Ad-lib a smooth patter till it recovers", { w: 5, r: 3, s: 2 }, "I ad-libbed through dead air at {emp} and nobody noticed."],
        ["Cue the next record fast", { w: 3, s: 1, h: -1 }, "I slammed the next record on at {emp} to kill the dead air.", 0.5, { h: -2, r: -2 }, "I cued the wrong record in a panic at {emp}."],
        ["Cut to station ID and reset", { w: 2, r: -1, h: 1 }, "I cut to station ID at {emp} and reset the booth."],
      ] },
    { t: "Sponsor Wants a Live Read", s: "megaphone",
      d: "A sponsor storms into {emp} and wants an extra live read slipped into your show right now.",
      c: [
        ["Weave it in smooth and charm the audience", { m: 60, w: 3, r: 2 }, "I wove a surprise live read into my show at {emp}."],
        ["Refuse without the program director", { r: 1, h: 1, m: -20 }, "I refused a surprise live read at {emp} without the director."],
        ["Read it, but make it a joke", { h: 2, r: 1, m: 20 }, "I turned a surprise live read at {emp} into a joke and sold it.", 0.45, { r: -2, m: -30 }, "The sponsor hated my jokey live read at {emp}."],
      ] },
    { t: "Wrong News Copy", s: "newspaper",
      d: "You realize mid-broadcast at {emp} that the news copy in your hand is yesterday's.",
      c: [
        ["Vamp while you shuffle the right pages", { s: 3, w: 3, h: 1 }, "I vamped on air at {emp} while I found the right copy."],
        ["Read it anyway and bluff", { w: 1, h: -2, r: -2 }, "I read yesterday's copy on air at {emp} and hoped nobody noticed.", 0.45, { r: -4, h: -3 }, "A listener called out the stale news I read at {emp}."],
        ["Cut to music and fix it", { w: 2, r: -1, h: 1 }, "I cut to music at {emp} and swapped in the right copy."],
      ] },
    { t: "Fan Mail Pile", s: "box",
      d: "A pile of fan mail lands at {emp} and the station wants you to answer it on air.",
      c: [
        ["Read the sweetest one and milk it", { r: 3, h: 3, w: 1 }, "I read fan mail on air at {emp} and the phones lit up."],
        ["Pick a hard question and answer it honestly", { h: 2, r: 2, s: 1 }, "I answered a hard fan letter honestly on air at {emp}."],
        ["Hand it off to the intern", { w: -1, r: -1, h: 1 }, "I handed the fan mail pile at {emp} to an intern."],
      ] },
    { t: "Coughing Fit Before Live Read", s: "coffee",
      d: "Seconds before a live read at {emp}, a coughing fit grabs you in the booth.",
      c: [
        ["Sip water and power through", { w: 4, he: -2, r: 1 }, "I powered through a coughing fit on air at {emp}."],
        ["Signal for a music fill", { w: 1, h: 1, r: -1 }, "I called for a music fill at {emp} to save the live read."],
        ["Step out and let the booth go silent", { h: -2, r: -2, w: -2 }, "I stepped out mid-show at {emp} and left dead air behind me."],
      ] },
    { t: "Politician Wants Soft Questions", s: "suitcase",
      d: "A politician visiting {emp} asks you to keep the interview friendly and skip the hard stuff.",
      c: [
        ["Ask the hard questions anyway", { h: 3, r: 3, m: -20 }, "I grilled a politician on air at {emp} and the audience loved it.", 0.45, { r: -2, m: -40 }, "The politician's office complained after my interview at {emp}."],
        ["Keep it friendly and keep the access", { m: 50, r: 1, h: -2 }, "I kept a politician interview soft at {emp} to keep the access."],
        ["Mix one hard one into a soft set", { s: 2, r: 2, h: 1 }, "I slipped one hard question into a friendly interview at {emp}."],
      ] },
  ]);

  put("Flight Attendant", [
    { t: "Nervous Flyer in Turbulence", s: "airplane",
      d: "A passenger grips the armrest white-knuckled during turbulence on a {emp} flight.",
      c: [
        ["Kneel down and talk them through it", { h: 3, r: 2, w: 2 }, "I calmed a nervous flyer through turbulence at {emp}."],
        ["Offer coffee and keep moving", { w: 2, h: 1, m: 5 }, "I kept service moving through turbulence at {emp}."],
        ["Ask the captain to make an announcement", { s: 1, w: 1, r: 1 }, "I asked the captain for a calming announcement at {emp}."],
      ] },
    { t: "Weight Check Before Boarding", s: "warning",
      d: "Before boarding at {emp}, a supervisor reminds you there's a scale in the crew room and the rules are strict.",
      c: [
        ["Skip lunch and make weight", { he: -4, w: 2, h: -2 }, "I skipped lunch to make weight at {emp}."],
        ["Argue the rule is degrading", { h: 2, r: -2, w: -1 }, "I pushed back on the weigh-in rule at {emp}.", 0.4, { r: -3, w: -2 }, "Pushing back on the weigh-in at {emp} got me written up."],
        ["Play along and keep your job", { s: 1, h: -1, w: 1 }, "I played the weigh-in game at {emp} and kept my job."],
      ] },
    { t: "Drunk Businessman", s: "whiskey",
      d: "A businessman on a {emp} flight keeps ordering doubles and getting louder.",
      c: [
        ["Cut him off politely", { w: 2, r: 2, h: 1 }, "I cut off a loud passenger on a {emp} flight."],
        ["Serve one last weak one to quiet him", { h: -1, w: 1, r: -1 }, "I served a weak last drink to quiet a passenger at {emp}.", 0.45, { r: -3, h: -2 }, "The drunk passenger got worse on my {emp} flight."],
        ["Move the nearby passengers instead", { s: 2, w: 2, h: 1 }, "I moved nearby passengers away from a drunk on a {emp} flight."],
      ] },
    { t: "Emergency Landing Drill", s: "warning",
      d: "The captain calls for a surprise cabin-readiness drill mid-flight at {emp}.",
      c: [
        ["Snap into procedure and lead the cabin", { w: 5, s: 2, r: 2 }, "I led the cabin through a surprise drill at {emp}."],
        ["Fumble for the manual but recover", { w: 1, s: 1, h: -1 }, "I fumbled a drill at {emp} but recovered."],
        ["Calm passengers first, checklist second", { h: 3, r: 1, w: 1 }, "I calmed passengers first during a drill at {emp}."],
      ] },
    { t: "Lost Wedding Ring", s: "ring",
      d: "A passenger realizes after landing at {emp} that her wedding ring is missing somewhere in the cabin.",
      c: [
        ["Crawl the aisle and find it", { h: 4, r: 2, w: 2 }, "I crawled the aisle at {emp} and found a passenger's lost ring."],
        ["Take her name and search after turnaround", { w: 1, r: 1, h: 1 }, "I logged a lost ring at {emp} and searched after turnaround."],
        ["Tell her to file with the desk", { w: -1, h: -2, r: -1 }, "I sent a passenger to the desk over a lost ring at {emp}."],
      ] },
    { t: "Captain's Coffee Spill", s: "coffee",
      d: "A pot of coffee sloshes across the galley at {emp} just as the captain calls for it.",
      c: [
        ["Mop it up and brew a fresh pot fast", { w: 3, h: 1, he: -1 }, "I cleaned a galley spill at {emp} and brewed a fresh pot fast."],
        ["Bring it anyway and apologize", { w: 1, h: -1, r: -1 }, "I brought a messy coffee service to the cockpit at {emp}.", 0.5, { r: -2, h: -1 }, "The captain snapped at me over the sloppy coffee at {emp}."],
        ["Laugh it off and make it a crew joke", { h: 2, r: 1, w: 1 }, "I turned a coffee spill at {emp} into a crew joke."],
      ] },
  ]);

  put("Airline Pilot", [
    { t: "Engine Trouble Over Water", s: "airplane",
      d: "An engine coughs on a {emp} flight over open water and the cabin goes quiet.",
      c: [
        ["Run the checklist and feather the prop", { w: 6, s: 4, r: 3 }, "I ran the checklist and brought a sick {emp} plane in safe.", 0.55, { he: -8, h: -4 }, "The rough landing after engine trouble at {emp} shook me up bad."],
        ["Divert to the nearest field", { w: 3, h: 1, m: -100 }, "I diverted a {emp} flight to the nearest field on one engine."],
        ["Push on and hope it holds", { w: 2, h: -2, r: -2 }, "I pushed a coughing engine on a {emp} flight and got lucky.", 0.4, { he: -12, r: -4 }, "Pushing the bad engine at {emp} turned into a hard emergency landing."],
      ] },
    { t: "Icing on the Wings", s: "snowflake",
      d: "Ice starts building on the wings of your {emp} aircraft in heavy cloud.",
      c: [
        ["Drop altitude and find warmer air", { s: 3, w: 4, h: 1 }, "I dropped altitude in icing at {emp} and found warmer air."],
        ["Climb above the weather", { s: 2, w: 3, h: -1 }, "I climbed above icing weather on a {emp} flight.", 0.45, { w: -3, h: -3 }, "Climbing through ice at {emp} made the controls mushy and scared everyone."],
        ["Hold course and trust the de-ice boots", { w: 2, r: 1, s: 1 }, "I held course through icing at {emp} and trusted the boots."],
      ] },
    { t: "VIP Passenger in the Cabin", s: "suitcase",
      d: "A famous politician boards your {emp} flight and the airline wants a perfect ride.",
      c: [
        ["Fly it by the book and smooth", { w: 4, r: 3, m: 80 }, "I flew a VIP {emp} flight smooth as glass."],
        ["Give a little extra cabin announcement charm", { h: 2, r: 2, w: 1 }, "I laid on the charm for a VIP flight at {emp}."],
        ["Treat it like any other flight", { w: 2, h: 1, r: -1 }, "I flew a VIP flight at {emp} like any other and ignored the fuss."],
      ] },
    { t: "Fog at the Destination", s: "cloud",
      d: "Your destination at {emp} is socked in with fog and fuel is getting tight.",
      c: [
        ["Hold in the stack and wait", { s: 2, w: 2, h: -1 }, "I held in the stack over fog at {emp} until it broke."],
        ["Divert to the alternate field", { w: 3, r: 1, m: -60 }, "I diverted a {emp} flight to the alternate in fog."],
        ["Shoot the approach on instruments", { s: 4, w: 5, r: 2 }, "I shot a fog approach on instruments at {emp} and got it down.", 0.45, { he: -10, h: -5 }, "The instrument approach in fog at {emp} went rough and rattled the plane."],
      ] },
    { t: "Co-Pilot Freezes Up", s: "warning",
      d: "On a rough approach at {emp}, your co-pilot freezes and stops calling out speeds.",
      c: [
        ["Take the controls and land it yourself", { w: 5, s: 3, r: 2 }, "I took the controls from a frozen co-pilot at {emp} and landed it."],
        ["Bark the checklist and snap him back", { w: 3, r: 1, h: -1 }, "I barked the checklist at {emp} and snapped my co-pilot back into it.", 0.5, { w: -2, h: -2 }, "My co-pilot stayed rattled at {emp} and the landing was sloppy."],
        ["Go around and reset the approach", { s: 2, w: 2, m: -40 }, "I went around at {emp} to reset after my co-pilot froze."],
      ] },
    { t: "Mechanical Delay Pressure", s: "toolbox",
      d: "Dispatch at {emp} wants you to take a jet with a minor hydraulic note to keep the schedule.",
      c: [
        ["Ground it until maintenance signs off", { h: 2, r: 2, m: -120 }, "I grounded a jet at {emp} over a hydraulic note."],
        ["Take it after a quick look yourself", { w: 3, s: 2, m: 80 }, "I checked a hydraulic note myself at {emp} and kept the schedule.", 0.4, { r: -4, w: -3 }, "The hydraulic issue at {emp} got worse in flight and dispatch was furious."],
        ["Demand a second mechanic", { s: 2, r: 1, w: 1 }, "I demanded a second mechanic at {emp} before taking the jet."],
      ] },
  ]);

  put("Television Repairman", [
    { t: "Tubes Blow on a House Call", s: "tv",
      d: "You open a TV at {emp} on a house call and two tubes are blown black.",
      c: [
        ["Replace them on the spot from your kit", { w: 4, m: 25, s: 2 }, "I swapped blown tubes on a house call at {emp} and the picture came back."],
        ["Take the chassis back to the shop", { w: 2, r: 1, m: 10 }, "I hauled a TV chassis back to the shop from {emp}."],
        ["Try a cheap fix and hope it holds", { m: 15, w: 1, h: -1 }, "I tried a cheap tube fix at {emp}.", 0.45, { r: -3, m: -15 }, "My cheap fix at {emp} failed the next day and the customer yelled."],
      ] },
    { t: "Antenna on the Roof", s: "satellite-dish",
      d: "A customer at {emp} wants the antenna adjusted during a windy afternoon.",
      c: [
        ["Climb up and dial it in", { w: 4, he: -3, s: 2 }, "I climbed the roof at {emp} and dialed in the antenna.", 0.5, { he: -8, h: -3 }, "I slipped on the roof at {emp} adjusting an antenna."],
        ["Tune it from the window with a helper", { s: 2, w: 2, h: 1 }, "I tuned the antenna at {emp} from the window with a helper."],
        ["Reschedule for calm weather", { h: 1, r: 1, m: -10 }, "I rescheduled an antenna job at {emp} for calmer weather."],
      ] },
    { t: "Kid Twisted Every Knob", s: "gear",
      d: "A family at {emp} says the TV is broken, but it looks like a kid just twisted every knob.",
      c: [
        ["Reset it and show them gently", { h: 3, r: 2, m: 10 }, "I reset a TV at {emp} and showed the family how to use it."],
        ["Charge the full service call anyway", { m: 25, h: -2, r: -1 }, "I charged a full service call at {emp} for a knob-twisting kid."],
        ["Sell them a knob guard and a lesson", { m: 20, s: 1, r: 1 }, "I sold a knob guard at {emp} and taught the family the basics."],
      ] },
    { t: "Shop Flooded With Sets", s: "box",
      d: "The bench at {emp} is buried in sets and customers keep calling for updates.",
      c: [
        ["Work late and clear the bench", { w: 5, m: 30, he: -3 }, "I worked late at {emp} and cleared the repair bench."],
        ["Triage by easiest fixes first", { s: 2, w: 3, r: 1 }, "I triaged the bench at {emp} and knocked out the easy fixes first."],
        ["Tell customers the truth about the wait", { h: 2, r: 1, m: -10 }, "I gave customers at {emp} honest wait times."],
      ] },
    { t: "Color TV Mystery", s: "tv",
      d: "A new color set at {emp} has a green face and nobody in the shop has seen one like it.",
      c: [
        ["Dig into the manual and learn it", { s: 4, w: 3, h: 1 }, "I learned a new color set on the fly at {emp} and fixed it."],
        ["Call the manufacturer rep", { r: 1, w: 1, s: 2 }, "I called the rep at {emp} to sort out a color TV problem."],
        ["Fudge the tint and send it home", { m: 20, h: -2, r: -2 }, "I fudged the tint on a color set at {emp}.", 0.45, { r: -3, m: -20 }, "The customer brought the green-faced TV back to {emp} angry."],
      ] },
    { t: "Cash Under the Table Offer", s: "money-bag",
      d: "A regular at {emp} offers cash under the table for a quick after-hours fix.",
      c: [
        ["Take the cash and fix it tonight", { m: 35, w: 2, h: -1 }, "I did an after-hours cash fix at {emp}.", 0.35, { r: -2, m: -15 }, "The after-hours fix at {emp} went sideways and cost me."],
        ["Decline and book a normal slot", { r: 1, h: 2, w: 1 }, "I declined an under-the-table fix at {emp} and booked it proper."],
        ["Do it cheap but on the books", { m: 15, r: 2, h: 1 }, "I gave a regular at {emp} a fair on-the-books deal."],
      ] },
  ]);

  put("Computer Programmer", [
    { t: "Punch Cards Spilled", s: "box",
      d: "A tray of punch cards hits the floor at {emp} and the whole sort is ruined.",
      c: [
        ["Stay late and re-sort the deck", { w: 5, he: -3, s: 1 }, "I stayed late at {emp} and re-sorted a spilled punch-card deck."],
        ["Ask the operators to re-punch from printout", { w: 2, r: 1, h: -1 }, "I had the operators re-punch a deck at {emp} from printout."],
        ["Run what you can and patch the gaps", { s: 2, w: 2, r: -1 }, "I patched around a spilled deck at {emp} and ran what I could.", 0.45, { r: -3, w: -2 }, "The patched run at {emp} blew up and wasted machine time."],
      ] },
    { t: "Mainframe Time Is Scarce", s: "keyboard",
      d: "You get one midnight slot on the {emp} mainframe and your compile still has bugs.",
      c: [
        ["Desk-check every line before the run", { s: 4, w: 4, h: -1 }, "I desk-checked my code at {emp} and nailed the midnight run."],
        ["Run it now and debug from the dump", { w: 3, s: 2, h: -1 }, "I ran buggy code at {emp} and debugged from the dump.", 0.5, { w: -2, r: -2 }, "The midnight run at {emp} failed and I lost the slot."],
        ["Trade slots with another team", { r: 1, h: 1, m: -20 }, "I traded mainframe slots at {emp} to buy more debug time."],
      ] },
    { t: "Mag Tape Snapped", s: "notebook",
      d: "A magnetic tape snaps in the drive at {emp} during a payroll run.",
      c: [
        ["Splice it carefully and remount", { s: 3, w: 4, r: 2 }, "I spliced a snapped tape at {emp} and saved the payroll run.", 0.5, { w: -2, r: -2 }, "My tape splice at {emp} failed and we reran the job."],
        ["Load the backup reel", { w: 2, r: 1, h: 1 }, "I loaded the backup reel at {emp} after a tape snap."],
        ["Call the vendor and halt the run", { w: -2, h: -1, r: -1 }, "I halted a payroll run at {emp} over a snapped tape."],
      ] },
    { t: "Boss Wants a Magic Report", s: "suitcase",
      d: "Management at {emp} wants a report the system was never built to produce, by morning.",
      c: [
        ["Hack together a one-off script", { w: 5, s: 3, m: 40 }, "I hacked together a one-off report at {emp} by morning."],
        ["Explain the limits and offer a simpler report", { h: 2, r: 2, s: 1 }, "I talked management at {emp} into a simpler report that actually worked."],
        ["Pad the numbers by hand", { m: 30, h: -3, r: -3 }, "I hand-padded a report at {emp}.", 0.4, { r: -5, m: -40 }, "The padded report at {emp} got caught in review."],
      ] },
    { t: "Core Memory Bug", s: "light-bulb",
      d: "A nasty bug at {emp} only shows up after the machine runs for an hour.",
      c: [
        ["Trace it with the console lights", { s: 5, w: 4, h: 1 }, "I traced a nasty memory bug at {emp} by the console lights."],
        ["Add print statements and rerun", { w: 3, s: 2, h: -1 }, "I hunted a bug at {emp} with print statements and reruns."],
        ["Reboot and pray it stays gone", { h: -1, r: -2, w: -1 }, "I rebooted around a bug at {emp} and hoped for the best.", 0.5, { r: -4, w: -3 }, "The bug came back in production at {emp}."],
      ] },
    { t: "New Language Demo", s: "rocket",
      d: "A colleague at {emp} wants to demo a new high-level language that could replace your assembly routines.",
      c: [
        ["Learn it and port a routine", { s: 4, h: 2, w: 2 }, "I learned a new language at {emp} and ported a routine."],
        ["Defend assembly and your turf", { r: 1, h: -1, w: 1 }, "I defended my assembly turf at {emp}."],
        ["Sit in on the demo and take notes", { s: 2, h: 1, r: 1 }, "I sat in on a language demo at {emp} and took notes."],
      ] },
  ]);

  put("Rocket Engineer", [
    { t: "Static Test Goes Wrong", s: "rocket",
      d: "A static fire test at {emp} shakes harder than expected and gauges spike red.",
      c: [
        ["Cut fuel and abort the test", { w: 5, s: 3, h: 1 }, "I aborted a bad static fire at {emp} before it tore loose."],
        ["Ride it out and capture the data", { s: 4, w: 3, r: 2 }, "I rode out a rough static test at {emp} and got the data.", 0.45, { m: -200, h: -4 }, "The test stand at {emp} took damage when I rode it out."],
        ["Throttle down slowly and stabilize", { s: 3, w: 4, r: 1 }, "I throttled down a rough static test at {emp} and stabilized it."],
      ] },
    { t: "Guidance Math Doesn't Close", s: "ledger",
      d: "The guidance numbers for a {emp} launch don't close and the window is hours away.",
      c: [
        ["Rework the whole trajectory by hand", { s: 5, w: 5, he: -3 }, "I reworked the trajectory at {emp} by hand before launch."],
        ["Use last mission's numbers with a tweak", { w: 2, r: -1, h: -1 }, "I tweaked last mission's numbers at {emp}.", 0.45, { r: -4, w: -3 }, "The tweaked guidance numbers at {emp} drifted in sim."],
        ["Call in another team to cross-check", { r: 1, s: 2, h: 1 }, "I called in another team at {emp} to cross-check the guidance math."],
      ] },
    { t: "Fuel Leak on the Pad", s: "warning",
      d: "A fuel smell rolls across the pad at {emp} minutes before a countdown hold lifts.",
      c: [
        ["Scrub and fix it now", { w: 4, r: 2, h: 1 }, "I scrubbed a {emp} countdown over a fuel leak and fixed it."],
        ["Patch it fast and keep the window", { w: 3, s: 2, m: 100 }, "I patched a pad leak at {emp} and kept the launch window.", 0.4, { m: -300, r: -4 }, "The quick patch at {emp} failed and the pad had to be cleared."],
        ["Send a tech in with a detector first", { s: 2, w: 2, h: 1 }, "I sent a tech in with a detector at {emp} before making the call."],
      ] },
    { t: "Rival Agency Beats You", s: "satellite",
      d: "A rival agency puts a satellite up first, and the mood at {emp} turns sour.",
      c: [
        ["Double down and rework the plan", { w: 5, s: 2, h: -1 }, "I doubled down after a rival launch beat {emp} to orbit."],
        ["Give the team a speech and a breather", { h: 3, r: 2, w: 1 }, "I rallied the team at {emp} after a rival beat us to orbit."],
        ["Pick apart their design for lessons", { s: 4, r: 1, h: 1 }, "I picked apart a rival design at {emp} and found lessons for us."],
      ] },
    { t: "Weight Over Budget", s: "toolbox",
      d: "The payload at {emp} is over weight budget and something has to come off.",
      c: [
        ["Strip your own instrument package", { h: -2, r: 2, w: 2 }, "I stripped my own instrument package at {emp} to make weight."],
        ["Argue for a bigger booster margin", { s: 2, r: 1, h: -1 }, "I argued for more booster margin at {emp}.", 0.45, { r: -2, w: -1 }, "My booster-margin pitch at {emp} got shot down."],
        ["Trim bolts and shave grams everywhere", { s: 3, w: 4, h: 1 }, "I shaved grams all over the vehicle at {emp} to make weight."],
      ] },
    { t: "Countdown Weather Hold", s: "cloud",
      d: "High winds force a countdown hold at {emp} while the whole control room watches the clock.",
      c: [
        ["Use the hold to recheck every system", { w: 4, s: 2, r: 1 }, "I used a weather hold at {emp} to recheck every system."],
        ["Push to launch in the gap", { w: 3, r: 2, h: -1 }, "I pushed for a launch in a weather gap at {emp}.", 0.45, { m: -250, r: -3 }, "The weather gap at {emp} closed and we scrubbed ugly."],
        ["Stand down and reset for tomorrow", { h: 1, r: 1, m: -80 }, "I stood down at {emp} and reset the launch for tomorrow."],
      ] },
  ]);

})();
