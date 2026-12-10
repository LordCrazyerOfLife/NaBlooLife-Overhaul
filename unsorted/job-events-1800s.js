/* Job events for 1800s / early-1900s careers. Added on top of the generic family events.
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

  // ── Shared historical workplace events (reused by similar jobs) ──
  const dockedWages = (s = "money-bag") => ({
    t: "Docked Wages", s,
    d: "The paymaster at {emp} docks your wages for a chipped tool and a late start.",
    c: [
      ["Argue the deduction", { w: 2, h: -2, m: 10 }, "I argued a wage deduction at {emp} and got a little back." , 0.45, { w: -4, h: -3 }, "I argued a wage deduction at {emp} and the foreman marked me down."],
      ["Swallow it and work on", { w: 3, h: -4, m: -5 }, "I swallowed a wage deduction at {emp} and kept working."],
      ["Keep your own tally", { s: 1, w: 2, h: -1 }, "I started keeping my own tally of wages at {emp}."],
    ],
  });

  const longDay = (s = "candle") => ({
    t: "Fourteen-Hour Day", s,
    d: "The work at {emp} runs from before dawn to after dark, and your body is giving out.",
    c: [
      ["Push through to the end", { w: 6, he: -4, h: -3, m: 8 }, "I pushed through a fourteen-hour day at {emp}."],
      ["Sneak a rest when you can", { he: 2, h: 2, w: -3 }, "I stole a few minutes of rest during a long day at {emp}."],
      ["Ask to leave at sundown", { w: -4, h: 1 }, "I asked to leave at sundown at {emp}.", 0.4, { w: -2, h: -4, m: -5 }, "I asked to leave early at {emp} and lost pay."],
    ],
  });

  const sundayOff = (s = "church") => ({
    t: "Sunday Rest", s,
    d: "Sunday is your only day off from {emp}, and the foreman hints there is extra pay for coming in.",
    c: [
      ["Take your Sunday rest", { h: 5, he: 2, r: 1 }, "I kept my Sunday rest instead of going in to {emp}."],
      ["Go in for the extra pay", { m: 12, w: 4, he: -3, h: -2 }, "I gave up my Sunday rest for extra pay at {emp}."],
      ["Go to service then drop by", { h: 2, m: 5, he: -1 }, "I went to service and then put in a little time at {emp}."],
    ],
  });


  // ── Batch 1: domestic / manual / outdoor ──
  put("Washerwoman", [
    longDay("broom"),
    dockedWages("money-bag"),
    {
      t: "Lye Burns", s: "broom",
      d: "The lye in the wash tub at {emp} bites your hands raw, but the piles of linen keep coming.",
      c: [
        ["Wrap your hands and keep scrubbing", { w: 5, he: -4, h: -2, m: 4 }, "I wrapped my raw hands and kept scrubbing laundry at {emp}."],
        ["Soak your hands and slow down", { he: 3, w: -2, h: 1 }, "I rested my lye-burned hands during a wash at {emp}."],
        ["Ask for gentler soap", { s: 1, w: 1 }, "I asked for gentler soap at {emp}.", 0.4, { w: -3, h: -2 }, "I asked for gentler soap at {emp} and was told to get on with it."],
      ],
    },
    {
      t: "Rich Client's Stain", s: "money-bag", p: "cust",
      d: "{first}, a gentry client, brings a ruined dress to {emp} and demands it spotless by morning.",
      c: [
        ["Promise it and work all night", { w: 8, he: -5, m: 15, h: -1 }, "I worked through the night to save {first}'s dress at {emp}."],
        ["Tell {him} it may not come out", { s: 2, w: 2 }, "I gave {first} an honest answer about a ruined dress at {emp}."],
        ["Charge extra for the rush", { m: 20, w: 2 }, "I charged {first} extra for a rush wash at {emp}.", 0.5, { m: -5, w: -3, h: -2 }, "{first} refused to pay extra and complained to my mistress at {emp}."],
      ],
    },
    {
      t: "Frozen Line", s: "broom",
      d: "The washing freezes stiff on the line outside {emp}, and the mistress wants it delivered today.",
      c: [
        ["Haul it inside and dry it by the fire", { w: 5, he: -2, m: 5 }, "I dried frozen laundry by the fire at {emp}."],
        ["Deliver it damp and explain", { w: -2, h: -1 }, "I delivered damp laundry from {emp} and took the blame."],
        ["Wait for the sun and risk the scolding", { h: 1, he: 1 }, "I waited out the freeze at {emp}.", 0.5, { w: -4, m: -5 }, "I waited out the freeze and the mistress docked my pay at {emp}."],
      ],
    },
    sundayOff("church"),
  ]);

  put("Chimney Sweep", [
    longDay("broom"),
    {
      t: "Stuck in the Flue", s: "broom",
      d: "A narrow flue at {emp} pinches tight around your shoulders while soot rains down.",
      c: [
        ["Wriggle through slowly", { he: -5, w: 6, h: -2 }, "I wriggled through a tight flue at {emp}." , 0.7, { he: -10, h: -6, w: -2 }, "I got stuck in a flue at {emp} and came out scraped raw."],
        ["Back out and use a brush", { w: 2, s: 1, m: -2 }, "I backed out of a tight flue and used a brush at {emp}."],
        ["Call for the master to pull you", { h: -2, w: -2 }, "I had to be pulled out of a flue at {emp}."],
      ],
    },
    {
      t: "Soot Cough", s: "candle",
      d: "You cannot stop coughing after a morning of soot at {emp}.",
      c: [
        ["Work through the cough", { w: 4, he: -6, h: -2 }, "I worked through a soot cough at {emp}."],
        ["Step outside for air", { he: 3, w: -2 }, "I stepped outside for air during a sweep at {emp}."],
        ["Tie a damp cloth over your mouth", { s: 2, he: 1, w: 2 }, "I tied a damp cloth over my mouth while sweeping at {emp}."],
      ],
    },
    {
      t: "Master's Beating", s: "broom", p: "cw",
      d: "The master sweep at {emp} raises his cane after you drop a sack of soot, and {first} watches.",
      c: [
        ["Take it and stay quiet", { he: -5, h: -6, w: 2 }, "I took a beating from the master sweep at {emp} and kept quiet."],
        ["Dodge and talk back", { w: -3, h: -2 }, "I talked back to the master sweep at {emp}.", 0.4, { he: -3, w: 2, s: 1 }, "I talked back to the master sweep at {emp} and he backed off."],
        ["Ask {first} to speak for you", { s: 1, h: 1 }, "I asked {first} to speak for me after a mistake at {emp}.", 0.5, { w: -4, h: -2 }, "{first} would not speak for me at {emp}."],
      ],
    },
    {
      t: "New Apprentice", s: "broom", p: "cw",
      d: "A small new boy arrives at {emp} to learn the trade, and {first} tells you to show {him} the ropes.",
      c: [
        ["Teach {him} the safe way", { w: 5, s: 2, h: 3 }, "I taught a new apprentice the safe way at {emp}."],
        ["Work {him} hard like you were worked", { w: 4, h: -2 }, "I worked a new apprentice hard at {emp}."],
        ["Slip {him} extra bread", { m: -2, h: 4, s: 1 }, "I slipped a new apprentice extra bread at {emp}."],
      ],
    },
    dockedWages("money-bag"),
  ]);

  put("Seamstress", [
    longDay("candle"),
    dockedWages("money-bag"),
    {
      t: "Needle Through Finger", s: "thread",
      d: "Your needle drives into your finger during a rush order at {emp}.",
      c: [
        ["Bind it and keep sewing", { w: 4, he: -3, h: -1, m: 3 }, "I bound my finger and kept sewing at {emp}."],
        ["Stop and clean the wound", { he: 2, w: -2 }, "I stopped to clean a needle wound at {emp}."],
        ["Pass the piece to another hand", { w: -3, s: 1 }, "I passed a rush order to another hand at {emp}."],
      ],
    },
    {
      t: "Gentry Fitting", s: "thread", p: "cust",
      d: "{first}, a wealthy patron, arrives at {emp} for a fitting and picks at every stitch.",
      c: [
        ["Smile and redo the seams", { w: 6, h: -2, m: 15 }, "I redid seams for a picky patron at {emp}."],
        ["Defend your work politely", { s: 2, w: 2 }, "I defended my stitching to {first} at {emp}.", 0.45, { w: -4, h: -2 }, "{first} took offense when I defended my work at {emp}."],
        ["Promise alterations for a fee", { m: 20, w: 3 }, "I charged {first} for alterations at {emp}."],
      ],
    },
    {
      t: "Piecework Pile", s: "thread",
      d: "A mountain of piecework waits at {emp} and you are paid only by the finished garment.",
      c: [
        ["Sew late into the night", { w: 7, m: 12, he: -4, h: -3 }, "I sewed late into the night for piecework at {emp}."],
        ["Pace yourself for tomorrow", { he: 2, h: 2, m: -3 }, "I paced my piecework at {emp} to save my eyes."],
        ["Take some work home", { m: 8, w: 3, he: -2 }, "I took piecework home from {emp}."],
      ],
    },
    sundayOff("church"),
  ]);

  put("Housemaid", [
    longDay("broom"),
    {
      t: "Broken China", s: "broom",
      d: "A plate slips from your hands at {emp} and shatters on the stone floor.",
      c: [
        ["Confess at once", { w: 2, s: 1, m: -5 }, "I confessed to breaking china at {emp}."],
        ["Hide the pieces in the bin", { h: -2, w: -1 }, "I hid broken china at {emp}.", 0.5, { w: -8, m: -10, h: -4 }, "The broken china was found and I was blamed at {emp}."],
        ["Blame the cat", { h: -1 }, "I blamed the cat for broken china at {emp}.", 0.35, { w: -6, h: -3 }, "Nobody believed the cat broke the china at {emp}."],
      ],
    },
    {
      t: "Master's Temper", s: "broom", p: "cust",
      d: "{first}, the master of the house, shouts at you in front of the other staff at {emp}.",
      c: [
        ["Take it in silence", { h: -5, w: 2 }, "I took a scolding in silence at {emp}."],
        ["Answer back politely", { s: 2, w: -1 }, "I answered {first} back politely at {emp}.", 0.4, { w: -8, h: -3 }, "{first} took my answer as insolence at {emp}."],
        ["Slip away and finish your chores", { h: -2, w: 3 }, "I slipped away and finished my chores at {emp}."],
      ],
    },
    {
      t: "Letter of Reference", s: "scroll", p: "cust",
      d: "{first} offers to write you a letter of reference if you stay on another year at {emp}.",
      c: [
        ["Accept and stay loyal", { w: 5, h: 2, s: 1 }, "I accepted {first}'s offer of a reference at {emp}."],
        ["Ask for it in writing now", { s: 2, w: 1 }, "I asked {first} for a reference in writing at {emp}."],
        ["Politely decline", { h: 1, w: -2 }, "I declined to promise another year at {emp}."],
      ],
    },
    {
      t: "Cold Attic Room", s: "candle",
      d: "Your attic room at {emp} leaks cold air and you can see your breath at night.",
      c: [
        ["Stuff rags in the cracks", { s: 1, he: 1, h: 1 }, "I stuffed rags in the cracks of my attic room at {emp}."],
        ["Ask for an extra blanket", { w: 1 }, "I asked for an extra blanket at {emp}.", 0.5, { h: 2, he: 2 }, "I was given an extra blanket at {emp}."],
        ["Sleep near the kitchen hearth", { he: 2, h: 2, w: -2 }, "I slept near the kitchen hearth at {emp}.", 0.4, { w: -5, h: -2 }, "I was caught sleeping by the kitchen hearth at {emp}."],
      ],
    },
    sundayOff("church"),
  ]);

  put("Farm Hand", [
    longDay("wheat"),
    {
      t: "Broken Plough", s: "hammer",
      d: "The plough snaps on a stone in the field at {emp} in the middle of planting.",
      c: [
        ["Mend it with wire and grit", { w: 6, s: 2, m: 5 }, "I mended a broken plough in the field at {emp}."],
        ["Walk it to the blacksmith", { w: 2, m: -3, he: -1 }, "I walked a broken plough to the blacksmith from {emp}."],
        ["Borrow a neighbour's plough", { s: 1, w: 1 }, "I borrowed a neighbour's plough for {emp}."],
      ],
    },
    {
      t: "Harvest Rush", s: "wheat",
      d: "Rain is coming and the harvest at {emp} is only half in.",
      c: [
        ["Work till you drop", { w: 8, he: -5, h: -2, m: 10 }, "I worked till I dropped to bring in the harvest at {emp}."],
        ["Call neighbours to help", { s: 2, w: 4, m: -5 }, "I called neighbours to help with the harvest at {emp}."],
        ["Cover what you can and hope", { w: 2, h: -1 }, "I covered what I could before the rain at {emp}.", 0.5, { m: -10, h: -4 }, "The rain ruined part of the harvest at {emp}."],
      ],
    },
    {
      t: "Kicked by a Horse", s: "wheat",
      d: "A draft horse lashes out in the yard at {emp} and catches your leg.",
      c: [
        ["Bind it and limp on", { w: 4, he: -7, h: -2 }, "I bound my leg and kept working after a horse kick at {emp}."],
        ["Rest and see the bonesetter", { he: 2, m: -8, w: -3 }, "I saw a bonesetter after a horse kick at {emp}."],
        ["Get help from another hand", { s: 1, w: 1, he: -3 }, "Another hand helped me after a horse kick at {emp}."],
      ],
    },
    dockedWages("money-bag"),
    sundayOff("church"),
  ]);


  // ── Batch 2: shepherd, stable hand, fisherman, servant, dock worker, soldier, carpenter, factory worker ──
  put("Shepherd", [
    longDay("wheat"),
    {
      t: "Wolf in the Fold", s: "dog",
      d: "Wolves circle the flock at {emp} in the small hours and the dogs are restless.",
      c: [
        ["Stand guard with the dogs", { w: 7, he: -3, h: -2 }, "I stood guard against wolves at {emp}.", 0.7, { w: 3, he: -8, h: -4 }, "I fought off wolves at {emp} and got hurt."],
        ["Light torches and shout", { w: 4, s: 1 }, "I scared wolves off with fire and noise at {emp}."],
        ["Move the flock closer to town", { w: 3, h: 1, he: -1 }, "I moved the flock closer to town at {emp}."],
      ],
    },
    {
      t: "Lost Lamb", s: "dog",
      d: "A lamb slips away from the flock at {emp} into rough country.",
      c: [
        ["Search until you find it", { w: 6, he: -2, m: 5, h: 2 }, "I searched rough country and found a lost lamb at {emp}."],
        ["Count it as lost", { w: -3, h: -2, m: -5 }, "I wrote off a lost lamb at {emp}."],
        ["Send the dog after it", { s: 2, w: 3 }, "I sent the dog after a lost lamb at {emp}.", 0.6, { m: 5, h: 2 }, "My dog brought back a lost lamb at {emp}."],
      ],
    },
    {
      t: "Shearing Day", s: "wheat",
      d: "Shearing day at {emp} means fast hands, sharp blades, and a long reckoning at dusk.",
      c: [
        ["Shear fast and clean", { w: 7, m: 10, he: -2 }, "I sheared fast and clean at {emp}."],
        ["Take care not to nick the sheep", { w: 4, s: 2, m: 5 }, "I sheared carefully at {emp}."],
        ["Hire a lad to help", { m: -4, w: 5, s: 1 }, "I hired a lad to help with shearing at {emp}."],
      ],
    },
    dockedWages("money-bag"),
    sundayOff("church"),
  ]);

  put("Stable Hand", [
    longDay("wheat"),
    {
      t: "Lame Horse", s: "wheat",
      d: "A prized carriage horse at {emp} comes up lame the morning a client is due.",
      c: [
        ["Poultice the hoof yourself", { w: 5, s: 2, h: 1 }, "I poulticed a lame horse at {emp}."],
        ["Fetch the farrier", { w: 2, m: -4 }, "I fetched the farrier for a lame horse at {emp}."],
        ["Hide the limp and hope", { w: -2, h: -1 }, "I tried to hide a horse's limp at {emp}.", 0.4, { w: -8, m: -10, h: -4 }, "The lame horse went down and I was blamed at {emp}."],
      ],
    },
    {
      t: "Mucked Stalls", s: "broom",
      d: "The stalls at {emp} are knee-deep and the smell turns your stomach.",
      c: [
        ["Muck them out properly", { w: 6, he: -3, h: -1 }, "I mucked the stalls out properly at {emp}."],
        ["Lay fresh straw over the worst", { w: 2, h: -1 }, "I cut corners mucking stalls at {emp}."],
        ["Make it a race with the other hands", { w: 5, h: 2, he: -2 }, "I made a race of mucking stalls at {emp}."],
      ],
    },
    {
      t: "Runaway Carriage", s: "wheat", p: "cust",
      d: "A horse bolts as {first} climbs into the carriage outside {emp}.",
      c: [
        ["Grab the bridle", { w: 7, he: -4, s: 1 }, "I grabbed the bridle of a bolting horse at {emp}.", 0.7, { h: 4, m: 10 }, "I stopped a runaway carriage at {emp} and {first} rewarded me."],
        ["Shout a warning and clear the way", { w: 2, h: -2 }, "I shouted a warning as a horse bolted at {emp}."],
        ["Chase on foot", { w: 4, he: -5 }, "I chased a runaway carriage on foot at {emp}.", 0.5, { w: -2, he: -6, h: -3 }, "I chased a runaway carriage and came back empty-handed at {emp}."],
      ],
    },
    dockedWages("money-bag"),
    {
      t: "Horse Thief at Night", s: "candle",
      d: "You hear a latch lift in the stables at {emp} after midnight.",
      c: [
        ["Raise the alarm", { w: 5, s: 1, h: -1 }, "I raised the alarm on a horse thief at {emp}."],
        ["Confront the thief", { w: 3, he: -2 }, "I confronted a horse thief at {emp}.", 0.45, { he: -12, h: -6, w: -3 }, "I confronted a horse thief at {emp} and got hurt."],
        ["Bar the door and wait", { s: 1, h: -2 }, "I barred the stable door and waited at {emp}."],
      ],
    },
  ]);

  put("Fisherman", [
    {
      t: "Torn Net", s: "fish",
      d: "Your net tears on a hidden rock while hauling in the catch at {emp}.",
      c: [
        ["Mend it on the spot", { w: 5, s: 2, m: 4 }, "I mended a torn net on the spot at {emp}."],
        ["Use the spare and mend later", { w: 3, m: 6 }, "I swapped to a spare net at {emp}."],
        ["Head in early", { w: -2, m: -8, h: -2 }, "I headed in early with a torn net at {emp}."],
      ],
    },
    {
      t: "Sudden Squall", s: "anchor",
      d: "A squall blows up fast and the sea turns mean around your boat at {emp}.",
      c: [
        ["Ride it out", { w: 7, he: -4, h: -2 }, "I rode out a squall at sea at {emp}.", 0.65, { m: 15, s: 2 }, "I rode out a squall and brought the catch home at {emp}."],
        ["Run for harbour", { w: 3, m: -5, h: 1 }, "I ran for harbour in a squall at {emp}."],
        ["Drop anchor and wait", { s: 2, he: -1 }, "I dropped anchor and waited out a squall at {emp}.", 0.6, { w: -2, m: -10 }, "The anchor dragged in the squall and I lost the catch at {emp}."],
      ],
    },
    {
      t: "Thin Catch", s: "fish",
      d: "The nets come up nearly empty after a long morning at {emp}.",
      c: [
        ["Sail farther out", { w: 6, he: -3 }, "I sailed farther out after a thin catch at {emp}.", 0.5, { m: 18, h: 3 }, "Sailing farther out paid off with a good catch at {emp}."],
        ["Sell what you have and cut losses", { m: 4, w: 1, h: -2 }, "I sold a thin catch and cut my losses at {emp}."],
        ["Mend gear and try at dawn", { s: 1, h: 1, m: -2 }, "I mended gear and saved my strength at {emp}."],
      ],
    },
    {
      t: "Rotten Wharf", s: "anchor",
      d: "A plank gives way under your boots on the wharf at {emp}.",
      c: [
        ["Grab the rope and haul up", { he: -4, w: 4, s: 1 }, "I hauled myself up from a rotten wharf at {emp}."],
        ["Call for a hand", { w: 1, h: -1 }, "I called for a hand after falling through the wharf at {emp}."],
        ["Limp home and dry off", { he: -6, w: -2, m: -3 }, "I limped home soaked after the wharf gave way at {emp}."],
      ],
    },
    {
      t: "Fish Market Haggle", s: "fish", p: "cust",
      d: "{first}, a fishmonger, offers a mean price for your best catch at {emp}.",
      c: [
        ["Haggle hard", { m: 10, w: 2, s: 1 }, "I haggled {first} up to a fair price at {emp}.", 0.5, { m: 2, h: -1 }, "{first} barely budged on the price at {emp}."],
        ["Take the price and move on", { m: 4, h: -1 }, "I took {first}'s low price and moved on at {emp}."],
        ["Sell to another buyer", { w: 2, m: 7 }, "I walked away from {first} and found another buyer at {emp}."],
      ],
    },
    sundayOff("church"),
  ]);

  put("Servant", [
    longDay("broom"),
    {
      t: "Silver Polishing", s: "broom",
      d: "The household at {emp} expects every piece of silver to shine before guests arrive tonight.",
      c: [
        ["Polish every piece", { w: 6, h: -2, m: 4 }, "I polished every piece of silver at {emp}."],
        ["Do the visible pieces first", { w: 3, s: 2 }, "I polished the visible silver first at {emp}."],
        ["Ask another servant to help", { s: 1, w: 2 }, "I asked another servant to help polish silver at {emp}."],
      ],
    },
    {
      t: "Eavesdropped Secret", s: "candle", p: "cust",
      d: "You overhear {first} whispering about a scandal while you serve at {emp}.",
      c: [
        ["Keep your head down", { w: 2, h: -1 }, "I kept my head down after overhearing a secret at {emp}."],
        ["Share it quietly below stairs", { h: 2, s: -1 }, "I shared a secret below stairs at {emp}.", 0.4, { w: -6, h: -3 }, "The gossip got back to {first} and I was blamed at {emp}."],
        ["Forget you heard it", { s: 1, h: 1 }, "I forgot what I overheard at {emp}."],
      ],
    },
    {
      t: "Livery Inspection", s: "broom", p: "cust",
      d: "{first} inspects your livery before an important dinner at {emp} and finds a stain.",
      c: [
        ["Apologise and change fast", { w: 3, h: -2 }, "I changed quickly after a livery inspection at {emp}."],
        ["Scrub the stain on the spot", { w: 5, he: -1, h: -1 }, "I scrubbed a stain out of my livery at {emp}."],
        ["Take the scolding in silence", { h: -4, w: 1 }, "I took a scolding over my livery at {emp}."],
      ],
    },
    dockedWages("money-bag"),
    sundayOff("church"),
  ]);

  // ── Batch 2: shepherd, stable hand, fisherman, servant(done), dock worker, soldier, carpenter, factory worker ──
  put("Shepherd", [
    longDay("wheat"),
    {
      t: "Wolf in the Fold", s: "dog",
      d: "Wolves circle the flock at {emp} in the small hours and the dogs are restless.",
      c: [
        ["Stand guard with the dogs", { w: 7, he: -3, h: -2 }, "I stood guard against wolves at {emp}.", 0.7, { w: 3, he: -8, h: -4 }, "I fought off wolves at {emp} and got hurt."],
        ["Light torches and shout", { w: 4, s: 1 }, "I scared wolves off with fire and noise at {emp}."],
        ["Move the flock closer to town", { w: 3, h: 1, he: -1 }, "I moved the flock closer to town at {emp}."],
      ],
    },
    {
      t: "Lost Lamb", s: "dog",
      d: "A lamb slips away from the flock at {emp} into rough country.",
      c: [
        ["Search until you find it", { w: 6, he: -2, m: 5, h: 2 }, "I searched rough country and found a lost lamb at {emp}."],
        ["Count it as lost", { w: -3, h: -2, m: -5 }, "I wrote off a lost lamb at {emp}."],
        ["Send the dog after it", { s: 2, w: 3 }, "I sent the dog after a lost lamb at {emp}.", 0.6, { m: 5, h: 2 }, "My dog brought back a lost lamb at {emp}."],
      ],
    },
    {
      t: "Shearing Day", s: "wheat",
      d: "Shearing day at {emp} means fast hands, sharp blades, and a long reckoning at dusk.",
      c: [
        ["Shear fast and clean", { w: 7, m: 10, he: -2 }, "I sheared fast and clean at {emp}."],
        ["Take care not to nick the sheep", { w: 4, s: 2, m: 5 }, "I sheared carefully at {emp}."],
        ["Hire a lad to help", { m: -4, w: 5, s: 1 }, "I hired a lad to help with shearing at {emp}."],
      ],
    },
    dockedWages("money-bag"),
    sundayOff("church"),
  ]);

  put("Stable Hand", [
    longDay("wheat"),
    {
      t: "Lame Horse", s: "wheat",
      d: "A prized carriage horse at {emp} comes up lame the morning a client is due.",
      c: [
        ["Poultice the hoof yourself", { w: 5, s: 2, h: 1 }, "I poulticed a lame horse at {emp}."],
        ["Fetch the farrier", { w: 2, m: -4 }, "I fetched the farrier for a lame horse at {emp}."],
        ["Hide the limp and hope", { w: -2, h: -1 }, "I tried to hide a horse's limp at {emp}.", 0.4, { w: -8, m: -10, h: -4 }, "The lame horse went down and I was blamed at {emp}."],
      ],
    },
    {
      t: "Mucked Stalls", s: "broom",
      d: "The stalls at {emp} are knee-deep and the smell turns your stomach.",
      c: [
        ["Muck them out properly", { w: 6, he: -3, h: -1 }, "I mucked the stalls out properly at {emp}."],
        ["Lay fresh straw over the worst", { w: 2, h: -1 }, "I cut corners mucking stalls at {emp}."],
        ["Make it a race with the other hands", { w: 5, h: 2, he: -2 }, "I made a race of mucking stalls at {emp}."],
      ],
    },
    {
      t: "Runaway Carriage", s: "wheat", p: "cust",
      d: "A horse bolts as {first} climbs into the carriage outside {emp}.",
      c: [
        ["Grab the bridle", { w: 7, he: -4, s: 1 }, "I grabbed the bridle of a bolting horse at {emp}.", 0.7, { h: 4, m: 10 }, "I stopped a runaway carriage at {emp} and {first} rewarded me."],
        ["Shout a warning and clear the way", { w: 2, h: -2 }, "I shouted a warning as a horse bolted at {emp}."],
        ["Chase on foot", { w: 4, he: -5 }, "I chased a runaway carriage on foot at {emp}.", 0.5, { w: -2, he: -6, h: -3 }, "I chased a runaway carriage and came back empty-handed at {emp}."],
      ],
    },
    dockedWages("money-bag"),
    {
      t: "Horse Thief at Night", s: "candle",
      d: "You hear a latch lift in the stables at {emp} after midnight.",
      c: [
        ["Raise the alarm", { w: 5, s: 1, h: -1 }, "I raised the alarm on a horse thief at {emp}."],
        ["Confront the thief", { w: 3, he: -2 }, "I confronted a horse thief at {emp}.", 0.45, { he: -12, h: -6, w: -3 }, "I confronted a horse thief at {emp} and got hurt."],
        ["Bar the door and wait", { s: 1, h: -2 }, "I barred the stable door and waited at {emp}."],
      ],
    },
  ]);

  put("Fisherman", [
    {
      t: "Torn Net", s: "fish",
      d: "Your net tears on a hidden rock while hauling in the catch at {emp}.",
      c: [
        ["Mend it on the spot", { w: 5, s: 2, m: 4 }, "I mended a torn net on the spot at {emp}."],
        ["Use the spare and mend later", { w: 3, m: 6 }, "I swapped to a spare net at {emp}."],
        ["Head in early", { w: -2, m: -8, h: -2 }, "I headed in early with a torn net at {emp}."],
      ],
    },
    {
      t: "Sudden Squall", s: "anchor",
      d: "A squall blows up fast and the sea turns mean around your boat at {emp}.",
      c: [
        ["Ride it out", { w: 7, he: -4, h: -2 }, "I rode out a squall at sea at {emp}.", 0.65, { m: 15, s: 2 }, "I rode out a squall and brought the catch home at {emp}."],
        ["Run for harbour", { w: 3, m: -5, h: 1 }, "I ran for harbour in a squall at {emp}."],
        ["Drop anchor and wait", { s: 2, he: -1 }, "I dropped anchor and waited out a squall at {emp}.", 0.6, { w: -2, m: -10 }, "The anchor dragged in the squall and I lost the catch at {emp}."],
      ],
    },
    {
      t: "Thin Catch", s: "fish",
      d: "The nets come up nearly empty after a long morning at {emp}.",
      c: [
        ["Sail farther out", { w: 6, he: -3 }, "I sailed farther out after a thin catch at {emp}.", 0.5, { m: 18, h: 3 }, "Sailing farther out paid off with a good catch at {emp}."],
        ["Sell what you have and cut losses", { m: 4, w: 1, h: -2 }, "I sold a thin catch and cut my losses at {emp}."],
        ["Mend gear and try at dawn", { s: 1, h: 1, m: -2 }, "I mended gear and saved my strength at {emp}."],
      ],
    },
    {
      t: "Rotten Wharf", s: "anchor",
      d: "A plank gives way under your boots on the wharf at {emp}.",
      c: [
        ["Grab the rope and haul up", { he: -4, w: 4, s: 1 }, "I hauled myself up from a rotten wharf at {emp}."],
        ["Call for a hand", { w: 1, h: -1 }, "I called for a hand after falling through the wharf at {emp}."],
        ["Limp home and dry off", { he: -6, w: -2, m: -3 }, "I limped home soaked after the wharf gave way at {emp}."],
      ],
    },
    {
      t: "Fish Market Haggle", s: "fish", p: "cust",
      d: "{first}, a fishmonger, offers a mean price for your best catch at {emp}.",
      c: [
        ["Haggle hard", { m: 10, w: 2, s: 1 }, "I haggled {first} up to a fair price at {emp}.", 0.5, { m: 2, h: -1 }, "{first} barely budged on the price at {emp}."],
        ["Take the price and move on", { m: 4, h: -1 }, "I took {first}'s low price and moved on at {emp}."],
        ["Sell to another buyer", { w: 2, m: 7 }, "I walked away from {first} and found another buyer at {emp}."],
      ],
    },
    sundayOff("church"),
  ]);

  put("Dock Worker", [
    longDay("anchor"),
    {
      t: "Crate on the Foot", s: "anchor",
      d: "A crate swings loose and slams down near your feet on the docks at {emp}.",
      c: [
        ["Jump clear and keep hauling", { w: 5, he: -2, h: -1 }, "I jumped clear of a falling crate at {emp}."],
        ["Stop the line and secure it", { w: 4, s: 2 }, "I stopped the line and secured a loose crate at {emp}."],
        ["Limp off and rest", { he: 1, w: -3, m: -4 }, "I limped off after a close call with a crate at {emp}."],
      ],
    },
    {
      t: "Paid in Scrip", s: "money-bag",
      d: "The foreman at {emp} offers part of your pay in company-store scrip instead of coin.",
      c: [
        ["Take the scrip, you need food", { m: 5, h: -3 }, "I took company scrip instead of coin at {emp}."],
        ["Demand coin", { w: 2, s: 1 }, "I demanded coin instead of scrip at {emp}.", 0.45, { m: 10, h: 2 }, "I pushed back and got paid in coin at {emp}."],
        ["Trade the scrip at a loss", { m: -3, h: -1 }, "I traded company scrip at a loss at {emp}."],
      ],
    },
    {
      t: "Strike on the Docks", s: "anchor", p: "cw",
      d: "Dockworkers at {emp} are talking strike over wages, and {first} asks where you stand.",
      c: [
        ["Join the strike", { h: 3, w: -2, m: -10 }, "I joined a dock strike at {emp}.", 0.5, { m: 20, w: 3, h: 4 }, "The dock strike at {emp} won better wages."],
        ["Keep working", { m: 12, w: 4, h: -3 }, "I kept working through a dock strike at {emp}."],
        ["Help organise quietly", { s: 2, h: 1 }, "I helped organise a dock strike quietly at {emp}."],
      ],
    },
    dockedWages("anchor"),
    {
      t: "Smuggled Cask", s: "anchor", p: "cw",
      d: "{first} tips you off to a cask that slipped off the manifest at {emp}.",
      c: [
        ["Report it to the foreman", { w: 4, s: 1, h: -1 }, "I reported a smuggled cask at {emp}."],
        ["Look the other way", { m: 10, h: -2 }, "I looked the other way on a smuggled cask at {emp}."],
        ["Take a cut to stay quiet", { m: 25, h: -4 }, "I took a cut to stay quiet about a smuggled cask at {emp}.", 0.35, { w: -10, m: -15, h: -6 }, "I got caught taking a cut on a smuggled cask at {emp}."],
      ],
    },
  ]);

  put("Soldier", [
    longDay("crossed-swords"),
    {
      t: "Forced March", s: "crossed-swords",
      d: "The column at {emp} marches before dawn with full kit and no rest.",
      c: [
        ["Keep pace no matter what", { w: 7, he: -5, h: -2 }, "I kept pace on a forced march at {emp}."],
        ["Help a stumbling comrade", { w: 4, s: 1, h: 2 }, "I helped a stumbling comrade on a forced march at {emp}."],
        ["Fall back and risk punishment", { he: 2, w: -5, h: -2 }, "I fell back on a forced march at {emp}."],
      ],
    },
    {
      t: "Ration Rot", s: "bread",
      d: "The rations at {emp} are sour and crawling, but there is nothing else.",
      c: [
        ["Eat what you can", { he: -4, w: 2, h: -2 }, "I ate rotten rations at {emp}."],
        ["Trade for something better", { m: -5, h: 1 }, "I traded for better rations at {emp}."],
        ["Report it to the quartermaster", { w: 1, s: 1 }, "I reported rotten rations at {emp}.", 0.4, { h: 2, he: 2 }, "The quartermaster replaced the rotten rations at {emp}."],
      ],
    },
    {
      t: "Dawn Sentry", s: "crossed-swords", p: "cw",
      d: "You share a freezing sentry post at {emp} with {first} before dawn.",
      c: [
        ["Stay sharp the whole watch", { w: 6, he: -2, s: 1 }, "I stayed sharp on sentry duty at {emp}."],
        ["Trade stories to stay awake", { h: 3, s: 2, w: 2 }, "I traded stories with {first} on sentry duty at {emp}."],
        ["Nod off for a moment", { he: 2, h: 1 }, "I nodded off on sentry duty at {emp}.", 0.35, { w: -10, h: -5 }, "I was caught nodding off on sentry duty at {emp}."],
      ],
    },
    {
      t: "Officer's Order", s: "crossed-swords", p: "cw",
      d: "An officer barks an order at {emp} that {first} mutters is pointless and cruel.",
      c: [
        ["Obey without a word", { w: 4, h: -3 }, "I obeyed a harsh order at {emp}."],
        ["Ask a careful question", { s: 2, w: 1 }, "I asked a careful question about an order at {emp}.", 0.4, { w: -5, h: -2 }, "My question about an order was taken as insolence at {emp}."],
        ["Quietly do it your own way", { s: 2, h: 1 }, "I handled an order my own way at {emp}.", 0.45, { w: -6, h: -3 }, "Doing an order my own way backfired at {emp}."],
      ],
    },
    sundayOff("church"),
  ]);

  put("Carpenter", [
    longDay("hammer"),
    {
      t: "Splintered Beam", s: "hammer",
      d: "A beam splits while you are fitting it at {emp}, wasting a day's work.",
      c: [
        ["Cut a new beam and start over", { w: 6, m: -5, he: -2 }, "I cut a new beam after a split at {emp}."],
        ["Sister it with a brace", { s: 3, w: 4, m: 4 }, "I braced a split beam and saved the job at {emp}."],
        ["Hide the crack with putty", { m: 6, h: -2 }, "I hid a cracked beam with putty at {emp}.", 0.35, { w: -8, m: -10, h: -4 }, "The hidden crack failed and I was blamed at {emp}."],
      ],
    },
    {
      t: "Apprentice's Cut", s: "hammer", p: "cw",
      d: "{first}, your apprentice, ruins an expensive plank with a bad cut at {emp}.",
      c: [
        ["Show {him} the right way", { w: 4, s: 2, h: 2 }, "I taught {first} the right cut at {emp}."],
        ["Dock {his} pay for the plank", { m: 3, w: 2, h: -2 }, "I docked {first}'s pay for a ruined plank at {emp}."],
        ["Fix it yourself in silence", { w: 5, he: -2, h: -1 }, "I fixed {first}'s bad cut myself at {emp}."],
      ],
    },
    {
      t: "Guild Inspection", s: "scroll",
      d: "The guild master comes by {emp} to inspect your joinery and your books.",
      c: [
        ["Show your best work", { w: 5, s: 2, h: 2 }, "I showed my best work to the guild master at {emp}."],
        ["Offer a small gift", { m: -10, h: 1 }, "I offered the guild master a gift at {emp}.", 0.5, { w: 3, s: 1 }, "The gift smoothed over the guild inspection at {emp}."],
        ["Argue for fairer dues", { s: 2, w: 1 }, "I argued for fairer dues at a guild inspection at {emp}.", 0.4, { w: -4, m: -8, h: -2 }, "The guild master took my complaint badly at {emp}."],
      ],
    },
    dockedWages("hammer"),
    sundayOff("church"),
  ]);

  put("Factory Worker", [
    longDay("factory"),
    {
      t: "Loom Caught", s: "factory",
      d: "A belt snags near your sleeve at the machines in {emp} with no guard in place.",
      c: [
        ["Kill the belt and clear it", { w: 5, s: 2, he: -1 }, "I killed the belt and cleared a snag at {emp}."],
        ["Yank your sleeve free fast", { he: -4, w: 2, h: -2 }, "I yanked my sleeve free from a machine at {emp}."],
        ["Call the foreman", { w: -1, h: -1 }, "I called the foreman over a machine snag at {emp}.", 0.4, { w: 2, s: 1 }, "The foreman shut the line down and fixed the snag at {emp}."],
      ],
    },
    {
      t: "Piecework Speed-Up", s: "factory",
      d: "The foreman at {emp} raises the piecework quota without raising the pay.",
      c: [
        ["Push yourself to meet it", { w: 7, he: -4, m: 6, h: -2 }, "I pushed myself to meet a higher quota at {emp}."],
        ["Keep your old pace", { w: 2, m: -4, h: 1 }, "I kept my old pace despite a speed-up at {emp}."],
        ["Rally the floor to resist", { s: 2, h: 2 }, "I rallied the floor against a speed-up at {emp}.", 0.45, { w: -6, m: -8 }, "Rallying against the speed-up got me marked at {emp}."],
      ],
    },
    {
      t: "Child on the Floor", s: "factory", p: "cw",
      d: "A child worker at {emp} can barely keep up, and {first} tells you to mind your own business.",
      c: [
        ["Cover some of {his} work", { w: 5, h: 2, he: -2 }, "I covered work for a child worker at {emp}."],
        ["Show {him} a safer way", { s: 2, h: 3, w: 2 }, "I showed a child worker a safer way at {emp}."],
        ["Keep your head down", { h: -3, w: 2 }, "I kept my head down about a child worker at {emp}."],
      ],
    },
    dockedWages("money-bag"),
    {
      t: "Mill Whistle at Dawn", s: "factory",
      d: "The mill whistle at {emp} drags you out before sunrise again after a short night.",
      c: [
        ["Get up and go", { w: 5, he: -3, h: -2, m: 5 }, "I dragged myself to the mill whistle at {emp}."],
        ["Sleep in and take the fine", { he: 3, h: 2, m: -6 }, "I slept in and took the fine at {emp}."],
        ["Rouse your housemates and go together", { w: 4, s: 1, h: 1 }, "I roused my housemates for the mill whistle at {emp}."],
      ],
    },
  ]);
  // ── Batch 3: lumberjack, baker, tavern keeper, coal miner, tailor, blacksmith, schoolteacher, constable ──
  put("Lumberjack", [
    longDay("axe"),
    {
      t: "Widowmaker Limb", s: "tree-pine",
      d: "A dead limb hangs loose above your cutting crew at {emp}.",
      c: [
        ["Rope it down before cutting", { w: 5, s: 2, he: -1 }, "I roped down a dead limb before cutting at {emp}."],
        ["Cut fast and stay clear", { w: 6, h: -1 }, "I cut fast under a widowmaker limb at {emp}.", 0.6, { he: -10, h: -5, w: -2 }, "A falling limb struck me at {emp}."],
        ["Move the crew to another tree", { w: 2, m: -5, s: 1 }, "I moved the crew away from a dangerous tree at {emp}."],
      ],
    },
    {
      t: "Saw Pinch", s: "axe",
      d: "The saw binds in a green trunk at {emp} and the foreman is shouting for timber.",
      c: [
        ["Wedge it and work it free", { w: 6, s: 2, m: 5 }, "I wedged a pinched saw free at {emp}."],
        ["Put your back into it", { w: 5, he: -4, h: -2 }, "I forced a pinched saw through at {emp}."],
        ["Call another pair to help", { s: 1, w: 2, m: -2 }, "I called another pair to free a saw at {emp}."],
      ],
    },
    {
      t: "River Log Jam", s: "tree-pine",
      d: "Logs jam on the river run from {emp} and the whole drive is backing up.",
      c: [
        ["Hop the logs and pry it loose", { w: 7, he: -4, m: 8 }, "I pried loose a river log jam at {emp}.", 0.65, { he: -12, h: -5, w: -3 }, "I slipped on the logs and got battered at {emp}."],
        ["Work it from the bank with a pike", { w: 4, s: 2, m: 4 }, "I worked a log jam loose from the bank at {emp}."],
        ["Wait for higher water", { w: -2, m: -6, h: -1 }, "I waited out a log jam at {emp} and lost time."],
      ],
    },
    dockedWages("money-bag"),
    sundayOff("church"),
  ]);

})();
