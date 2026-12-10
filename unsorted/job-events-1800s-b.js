/* Job events for 1800s / early-1900s careers (batch B).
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
  // ── B1: Baker, Tavern Keeper, Coal Miner, Tailor ──
  put("Baker", [
    {
      t: "Dawn Oven Watch", s: "candle",
      d: "At {emp} you must rise before the bells to stoke the oven and mind the bake through the long night watch.",
      c: [
        ["Rise early and mind every loaf", { w: 6, he: -3, h: -2, m: 8 }, "I rose before dawn to mind the ovens at {emp}."],
        ["Let the fire run uneven", { w: -2, he: 1, h: 1, m: -6 }, "I let the oven run uneven at {emp} and lost some loaves."],
        ["Hire a tired boy to help", { m: -5, w: 4, h: 1 }, "I paid a lad to help through the night at {emp}."],
      ],
    },
    {
      t: "Guild Price List", s: "envelope",      d: "The bakers' guild at {emp} sets the price of bread; a neighbor asks for cheaper loaves under the table.",
      c: [
        ["Honor the guild price", { s: 1, w: 2, m: 2 }, "I kept to the guild price list at {emp}."],
        ["Sell under the table quietly", { m: 10, w: -2, h: -1 }, "I sold cheaper loaves under the table at {emp}.", 0.45, { m: -8, w: -4, hit: 1 }, "I was caught selling under the guild price at {emp}."],
        ["Complain the list is too high", { s: -1, w: 1 }, "I complained the guild price list was unfair at {emp}.", 0.35, { w: -3, s: -2 }, "I grumbled about the guild list at {emp} and earned no sympathy."],
      ],
    },
    {
      t: "Flour Mite", s: "coin",
      d: "The flour at {emp} turns out to be crawling with mites; customers notice the bitter taste.",
      c: [
        ["Throw the batch out", { m: -12, w: 2, h: 1 }, "I threw out a mite-bitten batch at {emp}."],
        ["Sift hard and sell anyway", { m: 6, h: -2 }, "I tried to sell sifted mite flour at {emp}.", 0.4, { m: -10, h: -3, s: -2 }, "Customers at {emp} sent back bread made from bad flour."],
        ["Complain to the miller", { s: 1, m: -2 }, "I complained to the miller about bad flour for {emp}.", 0.5, { m: 4, s: 1 }, "The miller made good on a bad sack for {emp}."],
      ],
    },
    {
      t: "Apprentice’s Burn", s: "candle",
      d: "Your apprentice at {emp} pulls a tray too soon and scorches an arm on the iron peel.",
      c: [
        ["Pay for a surgeon’s poultice", { m: -8, h: 2, s: 1 }, "I paid for a poultice after my apprentice burned at {emp}."],
        ["Rub on kitchen lard and work", { he: -1, h: -2, w: 2 }, "I treated a burn with lard so the boy could work at {emp}."],
        ["Send him home unpaid", { m: 2, s: -2, h: -1 }, "I sent my burned apprentice home unpaid from {emp}."],
      ],
    },
    {
      t: "Master’s Tasting", s: "envelope",      d: "The master baker at {emp} tastes your loaf in front of customers and finds fault.",
      c: [
        ["Take the criticism and adjust", { w: 3, h: -1 }, "I took the master’s critique of my loaf at {emp}."],
        ["Say the oven was blamed", { w: -2, s: -1 }, "I blamed the oven after a poor tasting at {emp}.", 0.35, { w: -4, m: -4 }, "I blamed the oven at {emp} and lost standing."],
        ["Offer to pay for the wasted flour", { m: -6, s: 2 }, "I offered to pay for wasted flour after a bad loaf at {emp}."],
      ],
    },
    {
      t: "Sunday Bread Ration", s: "church",
      d: "A parish asks {emp} for cheap Sunday loaves; the guild will not look kindly on it.",
      c: [
        ["Donate a few loaves anyway", { m: -5, r: 2, s: 1 }, "I gave a few loaves to the parish from {emp}."],
        ["Refuse to risk the guild", { m: 1, r: -1 }, "I refused cheap Sunday loaves to avoid guild trouble at {emp}."],
        ["Bake extra after hours quietly", { w: 2, he: -2, m: -2, r: 1 }, "I baked extra loaves after hours for the parish near {emp}."],
      ],
    },
  ]);

  put("Tavern Keeper", [
    {
      t: "Rowdy Sailors", s: "whiskey-bottle",      d: "Sailors fresh from the docks crowd {emp}, smashing mugs and refusing to pay.",
      c: [
        ["Call the constable", { w: 2, m: -2 }, "I called the constable on rowdy sailors at {emp}.", 0.55, { w: -3, h: -2, hit: 1 }, "Rowdy sailors at {emp} turned on me before help came."],
        ["Pour them out and cut losses", { m: -10, h: -1 }, "I poured out rowdy sailors and took losses at {emp}."],
        ["Offer one more round to calm them", { m: 4, h: -2 }, "I bought calm with another round for sailors at {emp}.", 0.5, { m: -6, hit: 1 }, "Another round only made sailors worse at {emp}."],
      ],
    },
    {
      t: "Ale Judge", s: "envelope",
      d: "A magistrate at {emp} samples your ale and warns it is too weak for the parish.",
      c: [
        ["Brew a stronger batch", { m: -6, w: 2 }, "I brewed stronger ale to satisfy the magistrate at {emp}."],
        ["Argue custom favors your brew", { s: 1 }, "I argued for my usual ale before the magistrate at {emp}.", 0.4, { m: -8, s: -2 }, "The magistrate fined my ale at {emp}."],
        ["Water it less and hope", { m: 3, h: -1 }, "I cut the water and hoped at {emp}.", 0.45, { m: -10, s: -2 }, "The magistrate found out my ale was doctored at {emp}."],
      ],
    },
    {
      t: "Company Scrip", s: "coin",
      d: "A mine pays workers in scrip good only at {emp}; you must take it or lose their custom.",
      c: [
        ["Accept the scrip at a discount", { m: 6, w: 1 }, "I accepted mine scrip at a discount at {emp}."],
        ["Refuse scrip and lose trade", { m: -8, s: 1 }, "I refused company scrip and lost customers at {emp}."],
        ["Trade scrip back to the company", { m: 2, s: -1 }, "I traded scrip back to the company from {emp}."],
      ],
    },
    {
      t: "Cholera Scare", s: "candle",
      d: "Word spreads of cholera near {emp}; guests fear the water and the nights empty out.",
      c: [
        ["Boil all water and post notice", { m: -4, s: 2 }, "I boiled water and posted notices during a cholera scare at {emp}."],
        ["Say nothing and carry on", { m: 2, h: -3 }, "I carried on quietly through a cholera scare at {emp}.", 0.35, { m: -12, h: -4, s: -2 }, "Rumors of cholera hurt {emp} when I said nothing."],
        ["Close early to clean the pumps", { m: -6, w: 1, h: 1 }, "I closed early to clean pumps during a cholera scare at {emp}."],
      ],
    },
    {
      t: "Press Gang", s: "envelope",
      d: "Royal press gangs prowl near {emp}, asking after strong young men in your rooms.",
      c: [
        ["Warn the lads and hide them", { s: 2, m: -2 }, "I warned lads and hid them from press gangs near {emp}."],
        ["Give no answers to the gang", { w: 1 }, "I gave the press gang no answers near {emp}.", 0.4, { w: -3, m: -6, hit: 1 }, "The press gang roughened me up near {emp}."],
        ["Turn a blind eye for coin", { m: 12, s: -3 }, "I took coin to look away from press gangs near {emp}."],
      ],
    },
    {
      t: "Traveling Player", s: "candle",
      d: "A traveling player offers to draw a crowd to {emp} for a share of the takings.",
      c: [
        ["Share the takings fairly", { m: 8, h: 2 }, "I shared takings with a player who drew crowds to {emp}."],
        ["Pay a flat fee only", { m: 2, s: 1 }, "I paid a flat fee to a player at {emp}.", 0.4, { m: -2, h: -1 }, "The player said my flat fee was unfair at {emp}."],
        ["Refuse and keep the house", { m: 1, h: 1 }, "I refused a traveling player and kept the house at {emp}."],
      ],
    },
  ]);

  put("Coal Miner", [
    {
      t: "Firedamp Warning", s: "candle",
      d: "Down in {emp} the candle flame flickers blue; the old hands say firedamp is building.",
      c: [
        ["Call a halt and warn the gang", { w: 2, he: -3, h: -2 }, "I called a halt over firedamp at {emp}."],
        ["Work fast before it worsens", { w: 5, he: -4, h: -3, m: 6 }, "I pushed through a firedamp scare at {emp}.", 0.25, { he: -8, h: -6, hit: 1 }, "Firedamp flared up while I worked at {emp}."],
        ["Send a boy with a safety lamp", { m: -4, w: 1 }, "I sent for a safety lamp during a firedamp scare at {emp}."],
      ],
    },
    {
      t: "Cave-In Rumble", s: "pickaxe",
      d: "Timbers groan in {emp}; a section of roof sounds ready to fall.",
      c: [
        ["Shore the timbers yourself", { w: 4, he: -3, m: 2 }, "I shored timbers during a cave-in rumble at {emp}."],
        ["Evacuate the seam", { w: -2, m: -4 }, "I evacuated a seam after a cave-in rumble at {emp}.", 0.5, { m: 4, w: 2 }, "Evacuating early saved work after the roof settled at {emp}."],
        ["Bet it holds for one more shift", { w: 6, he: -4, m: 8 }, "I bet the roof would hold for one more shift at {emp}.", 0.3, { he: -10, h: -8, m: -20 }, "The roof gave way at {emp} and cost me dearly."],
      ],
    },
    {
      t: "Company Store Scrip", s: "coin",
      d: "At {emp} you are paid in scrip for the company store, where prices bite hard.",
      c: [
        ["Take scrip and buy bare needs", { m: 4, w: 2, h: -1 }, "I took company scrip and shopped the store at {emp}."],
        ["Walk miles to a cheaper shop", { he: -3, w: -2, m: 2 }, "I walked to a cheaper shop instead of the company store at {emp}."],
        ["Refuse scrip and argue pay", { s: 1, m: -6 }, "I refused scrip and argued for coin at {emp}.", 0.35, { m: -10, w: -4 }, "I refused scrip at {emp} and was sent away short."],
      ],
    },
    {
      t: "Trapper Boy", s: "candle",
      d: "A young trapper boy at {emp} is falling asleep at the ventilation door in the dark.",
      c: [
        ["Wake him and take his post awhile", { w: 2, he: -2, s: 1 }, "I covered for a sleepy trapper boy at {emp}."],
        ["Report him to the overman", { s: -1, w: 1 }, "I reported a sleepy trapper boy at {emp}.", 0.4, { s: -2, w: -2 }, "Reporting the trapper boy at {emp} made enemies of the crew."],
        ["Shake him awake and warn him", { w: 1, s: 1 }, "I warned a sleepy trapper boy at {emp}."],
      ],
    },
    {
      t: "Black Lung Cough", s: "candle",
      d: "Your cough at {emp} grows worse from the dust; the doctor says to leave the pits.",
      c: [
        ["See the doctor and rest a week", { m: -10, he: 3, h: 2, w: -4 }, "I saw a doctor and rested from dust at {emp}."],
        ["Chew tobacco and keep digging", { m: 4, h: -2, he: -2 }, "I chewed tobacco and kept digging through the dust at {emp}."],
        ["Ask for surface work", { w: -3, s: 1 }, "I asked for surface work because of dust at {emp}.", 0.4, { w: -4, m: -6 }, "I asked off the face at {emp} and lost pay."],
      ],
    },
    {
      t: "Strike Talk", s: "envelope",
      d: "Men at {emp} whisper of striking over weights and wages; the owner watches closely.",
      c: [
        ["Join the talk carefully", { s: 1, w: 1 }, "I spoke carefully with men talking strike at {emp}.", 0.35, { s: -2, w: -4, fire: 1 }, "I was marked for strike talk at {emp}."],
        ["Stay out of it", { s: -1, w: 2 }, "I stayed out of strike talk at {emp}."],
        ["Tell the overman what you heard", { m: 8, s: -3 }, "I told the overman about strike talk at {emp}.", 0.3, { s: -4, hit: 1 }, "The crew at {emp} learned I spoke to the overman."],
      ],
    },
  ]);

  put("Tailor", [
    {
      t: "Guild Apprentice Rules", s: "envelope",
      d: "The tailor’s guild at {emp} says you cannot take outside work without the master’s leave.",
      c: [
        ["Ask the master for leave", { s: 1, w: 1 }, "I asked the master for leave to take outside work at {emp}.", 0.5, { m: 6, s: 1 }, "The master allowed outside work for me at {emp}."],
        ["Take a secret job at night", { m: 8, he: -3, h: -2 }, "I took secret tailoring work at night away from {emp}.", 0.35, { m: -6, s: -3, fire: 1 }, "I was found doing secret work outside {emp}."],
        ["Obey the guild rule", { s: 2, w: 2 }, "I obeyed guild rules on outside work at {emp}."],
      ],
    },
    {
      t: "Fine Fabric Short", s: "coin",
      d: "The fine cloth ordered for a client at {emp} runs short before the coat is finished.",
      c: [
        ["Buy matching cloth at your cost", { m: -10, s: 2 }, "I bought matching cloth at my cost for a client at {emp}."],
        ["Piece it carefully from scraps", { w: 2, h: -1 }, "I pieced fine cloth from scraps for a client at {emp}.", 0.4, { s: -2, w: -2 }, "The piecing showed on the coat at {emp}."],
        ["Tell the client and renegotiate", { s: 1, m: 4 }, "I told the client about short cloth at {emp} and adjusted the price."],
      ],
    },
    {
      t: "Gentry Won’t Pay", s: "envelope",
      d: "A gentry customer at {emp} takes the finished suit and says payment will wait for better times.",
      c: [
        ["Wait politely for payment", { m: -4, h: -1 }, "I waited politely for a gentry payment at {emp}."],
        ["Send a written demand", { s: 1, m: 2 }, "I sent a written demand to a gentry client at {emp}.", 0.45, { m: 6, s: 1 }, "A written demand brought payment from a gentry client at {emp}."],
        ["Refuse future work from them", { s: -1, w: 1 }, "I refused future work from a slow-paying gentry at {emp}."],
      ],
    },
    {
      t: "Needle Through Finger", s: "candle",
      d: "Late at night at {emp} your needle slips and goes through your finger as you rush a seam.",
      c: [
        ["Bandage and keep sewing", { w: 2, he: -2, h: -2 }, "I bandaged a needle wound and kept sewing at {emp}."],
        ["Stop and clean the wound", { he: 2, h: 1, w: -3 }, "I stopped to clean a needle wound at {emp}."],
        ["Have the apprentice finish", { w: -2, m: -2 }, "I had an apprentice finish while I nursed a needle wound at {emp}."],
      ],
    },
    {
      t: "Fitting Gone Wrong", s: "envelope",
      d: "A customer at {emp} swears the coat fit in the shop but now claims it is all wrong.",
      c: [
        ["Alter it for free", { m: -4, w: 2, s: 1 }, "I altered a coat for free after a fitting dispute at {emp}."],
        ["Stand by the original fitting", { s: 1 }, "I stood by the original fitting at {emp}.", 0.4, { s: -2, m: -6 }, "The customer at {emp} refused to pay over the fitting."],
        ["Offer a small discount", { m: -2, s: 1 }, "I offered a discount to settle a fitting dispute at {emp}."],
      ],
    },
    {
      t: "New Sewing Machine", s: "coin",
      d: "A foot-powered sewing machine tempts you at {emp}, promising speed but costing dearly.",
      c: [
        ["Save and buy the machine", { m: -30, w: 4, he: 2 }, "I saved for a sewing machine to use at {emp}."],
        ["Stick to hand stitching", { w: -1, m: 2 }, "I kept hand stitching instead of buying a machine at {emp}."],
        ["Rent machine time by the day", { m: -6, w: 2 }, "I rented machine time for work at {emp}."],
      ],
    },
  ]);

  // ── B2: Blacksmith, Schoolteacher, Constable, Shopkeeper ──
  put("Blacksmith", [
    {
      t: "Hot Metal Split", s: "pickaxe",
      d: "A bar splits under the hammer at {emp}, spraying hot scale across the shop floor.",
      c: [
        ["Quench and reshape the stock", { w: 3, he: -2, m: -2 }, "I reshaped split stock at the forge at {emp}."],
        ["Scrap it and start over", { m: -8, w: 2 }, "I scrapped split metal and started over at {emp}."],
        ["Save pieces for smaller jobs", { m: 2, w: 1 }, "I saved split metal pieces for smaller jobs at {emp}."],
      ],
    },
    {
      t: "Horse Shoe Rush", s: "carnival-horse",
      d: "A farmer storms into {emp} needing four shoes before market day at dawn.",
      c: [
        ["Work through the night", { w: 6, he: -4, h: -3, m: 10 }, "I shoed a horse through the night at {emp}."],
        ["Refuse the impossible rush", { s: -1, w: 1 }, "I refused an impossible shoeing rush at {emp}."],
        ["Do two now and two at dawn", { m: 4, w: 2, h: -1 }, "I split a rushed shoeing job at {emp} across hours."],
      ],
    },
    {
      t: "Bellows Tear", s: "candle",
      d: "The bellows at {emp} tear leather; the fire weakens before a big order is done.",
      c: [
        ["Patch leather in a hurry", { w: 2, m: -3 }, "I patched the bellows in a hurry at {emp}.", 0.5, { w: -2, he: -2 }, "My bellows patch failed at {emp}."],
        ["Buy new bellows", { m: -20, w: 3 }, "I bought new bellows for {emp}."],
        ["Work the fire by hand", { he: -4, w: -2, h: -2 }, "I worked the forge by hand after a bellows tear at {emp}."],
      ],
    },
    {
      t: "Apprentice Strikes Wrong", s: "pickaxe",
      d: "Your apprentice at {emp} misses the chisel and rings the anvil edge, dulling tools.",
      c: [
        ["Teach him the stroke again", { w: 2, s: 1 }, "I retaught hammer strokes to my apprentice at {emp}."],
        ["Dock his pay for the damage", { m: 2, s: -2 }, "I docked my apprentice for tool damage at {emp}."],
        ["Grind the edge and say nothing", { w: 1, m: -2 }, "I quietly reground the anvil edge at {emp}."],
      ],
    },
    {
      t: "Iron Price Jump", s: "coin",
      d: "The price of bar iron rises sharply before your order at {emp}; customers expect old quotes.",
      c: [
        ["Honor old quotes and lose margin", { m: -10, s: 2 }, "I honored old iron quotes at {emp} at a loss."],
        ["Renegotiate prices now", { m: 6, s: -1 }, "I renegotiated iron prices with customers at {emp}.", 0.4, { m: -2, s: -2 }, "Customers balked at new iron prices at {emp}."],
        ["Delay orders until prices ease", { w: -2, m: -4 }, "I delayed orders waiting for iron prices to ease at {emp}."],
      ],
    },
    {
      t: "Village Lockout", s: "envelope",
      d: "A traveller begs you at {emp} to open a padlock they lost the key to at midnight.",
      c: [
        ["Pick it open for a fair fee", { m: 6, w: 2, h: -1 }, "I picked a lock at midnight for a traveller near {emp}."],
        ["Refuse and send them away", { s: -1, w: 1 }, "I refused to pick a lock at midnight near {emp}."],
        ["Break it and make a new one", { m: 8, w: 3 }, "I broke and replaced a lock for a traveller near {emp}."],
      ],
    },
  ]);

  put("Schoolteacher", [
    {
      t: "Chalk Shortage", s: "envelope",
      d: "The parish school near {emp} has almost no chalk left; lessons will suffer.",
      c: [
        ["Buy chalk from your own pay", { m: -4, s: 2 }, "I bought chalk for the school near {emp} from my own pay."],
        ["Teach from books and memory", { w: 2, h: -1 }, "I taught without chalk at the school near {emp}."],
        ["Write on slate for each pupil", { w: 3, he: -2 }, "I had pupils use slates because chalk was short near {emp}."],
      ],
    },
    {
      t: "Rowdy Class", s: "broom",
      d: "The older boys at {emp} refuse to settle and one throws a damp rag at the wall.",
      c: [
        ["Use the rod firmly", { w: 2, s: -1, h: -2 }, "I used the rod on rowdy boys at the school near {emp}."],
        ["Hold them after hours", { w: 3, h: -2 }, "I kept rowdy pupils after hours near {emp}."],
        ["Speak to their parents", { s: 1, w: 1 }, "I spoke to parents of rowdy pupils near {emp}.", 0.5, { s: 2, w: 2 }, "Parents backed me after rowdy pupils near {emp}."],
      ],
    },
    {
      t: "Inspector Visit", s: "envelope",
      d: "A school inspector arrives at {emp} without warning to test reading and sums.",
      c: [
        ["Drill the best readers aloud", { w: 3, he: -2 }, "I drilled pupils before the inspector near {emp}.", 0.5, { s: 2, m: 6 }, "The inspector praised the school near {emp}."],
        ["Teach honestly as you do", { s: 1, w: 2 }, "I taught as usual for the inspector near {emp}."],
        ["Blame poor attendance", { s: -1, w: -1 }, "I blamed attendance to the inspector near {emp}.", 0.4, { s: -2, m: -4 }, "The inspector scolded excuses at the school near {emp}."],
      ],
    },
    {
      t: "Cold Classroom", s: "candle",
      d: "The stove at {emp} smokes and gives little heat; children sit in coats and shiver.",
      c: [
        ["Send for coal on credit", { m: -6, h: 2 }, "I sent for coal on credit for the school near {emp}."],
        ["Shorten the day", { w: -2, h: 1, s: -1 }, "I shortened the school day because of cold near {emp}."],
        ["Take turns gathering kindling", { w: 2, he: -1 }, "We gathered kindling to heat the school near {emp}."],
      ],
    },
    {
      t: "Pupil’s Hunger", s: "broom",
      d: "A bright pupil at {emp} cannot focus because there was no food at home.",
      c: [
        ["Share your own bread", { m: -2, r: 2, h: 1 }, "I shared bread with a hungry pupil near {emp}."],
        ["Ask the parish for help", { s: 1, r: 1 }, "I asked the parish to help a hungry pupil near {emp}.", 0.5, { s: 2, r: 2 }, "The parish helped a hungry pupil near {emp}."],
        ["Keep lessons moving", { w: 2, h: -1 }, "I pushed lessons on despite a hungry pupil near {emp}."],
      ],
    },
    {
      t: "Wages Paid Late", s: "money-bag",
      d: "The parish pays your wages late again for teaching near {emp}; the landlord waits.",
      c: [
        ["Ask the clerk for a date", { s: 1 }, "I asked when wages would come for teaching near {emp}.", 0.5, { m: 10, s: 1 }, "The clerk promised and paid my back wages near {emp}."],
        ["Borrow from a shopkeeper", { m: -4, w: -1 }, "I borrowed against late wages near {emp}."],
        ["Cut meals until pay comes", { h: -3, he: -1 }, "I cut meals while waiting for wages near {emp}."],
      ],
    },
  ]);

  put("Constable", [
    {
      t: "Night Watch Drunk", s: "whiskey-bottle",      d: "A drunk staggers through {emp} swinging a bottle; the street is full of market folk.",
      c: [
        ["Escort him to the cells", { w: 3, h: -2 }, "I escorted a drunk to the cells in {emp}."],
        ["Confiscate the bottle and warn him", { w: 1, s: 1 }, "I took a drunk’s bottle and warned him in {emp}."],
        ["Let him sleep it off in the gutter", { w: -2, s: -1 }, "I left a drunk in the gutter in {emp}."],
      ],
    },
    {
      t: "Stolen Poultry", s: "envelope",
      d: "A farmer reports stolen hens taken in the night near {emp}; tracks lead to a lane.",
      c: [
        ["Follow the tracks at dawn", { w: 3, he: -2 }, "I followed tracks of stolen hens near {emp}.", 0.45, { m: 4, s: 2 }, "I recovered stolen hens near {emp}."],
        ["Take a report and do little", { w: -2, s: -1 }, "I filed a report on stolen hens near {emp} and did little more."],
        ["Question known poachers", { w: 2, s: 1 }, "I questioned poachers about stolen hens near {emp}.", 0.5, { m: 2, s: 1 }, "Questioning led to answers about stolen hens near {emp}."],
      ],
    },
    {
      t: "Magistrate’s Order", s: "envelope",
      d: "The magistrate orders you to break up a quiet meeting near {emp} he calls unlawful.",
      c: [
        ["Carry out the order", { s: 1, w: 2 }, "I broke up a meeting by order near {emp}."],
        ["Warn them to disperse first", { s: 1, w: 1 }, "I warned a meeting to disperse near {emp}.", 0.5, { s: 2, w: 2 }, "The meeting dispersed after my warning near {emp}."],
        ["Look the other way", { s: -2, w: -2 }, "I looked away from an unlawful meeting near {emp}.", 0.3, { fire: 1, m: -10 }, "I was punished for ignoring a magistrate’s order near {emp}."],
      ],
    },
    {
      t: "Dock Brawl", s: "pickaxe",
      d: "A fight breaks out on the docks by {emp} between rival gangs over cargo.",
      c: [
        ["Step in with your truncheon", { w: 4, hit: 1, h: -3 }, "I broke up a dock brawl by {emp} with my truncheon."],
        ["Call for reinforcements", { w: 2, s: 1 }, "I called reinforcements to a dock brawl by {emp}.", 0.55, { w: 3, s: 2 }, "Reinforcements helped end a dock brawl by {emp}."],
        ["Note names and retreat", { w: -2, s: -1 }, "I backed off from a dock brawl by {emp} to note names."],
      ],
    },
    {
      t: "Bribe Offered", s: "coin",
      d: "A shopkeeper near {emp} slips coin into your hand to ignore a broken curfew.",
      c: [
        ["Take the coin", { m: 10, s: -3 }, "I took a bribe to ignore curfew near {emp}.", 0.25, { m: -15, fire: 1, s: -4 }, "I was caught taking a bribe near {emp}."],
        ["Refuse and warn him", { s: 2, w: 1 }, "I refused a bribe and warned a shopkeeper near {emp}."],
        ["Confiscate coin as evidence", { m: 2, s: 2 }, "I seized coin offered as a bribe near {emp}."],
      ],
    },
    {
      t: "Highway Robbery Report", s: "racehorse1",
      d: "A traveller reports being robbed on the road to {emp} at pistol point hours ago.",
      c: [
        ["Ride out to search", { w: 4, he: -3, m: -2 }, "I rode out to search for highway robbers near {emp}."],
        ["Take the report carefully", { s: 1, w: 1 }, "I took a careful report of highway robbery near {emp}."],
        ["Say the roads are too wide", { s: -1, w: -2 }, "I said the roads were too wide to search near {emp}."],
      ],
    },
  ]);

  put("Shopkeeper", [
    {
      t: "Short Measure Scandal", s: "coin",
      d: "A customer at {emp} accuses you of short weight on sugar sold this morning.",
      c: [
        ["Reweigh in public", { s: 2, w: 1 }, "I reweighed sugar in public at {emp}.", 0.6, { s: 1, m: 2 }, "Public reweighing cleared me at {emp}."],
        ["Refund a little coin", { m: -4, s: 1 }, "I refunded a little over short weight at {emp}."],
        ["Blame the old scales", { s: -1, m: -2 }, "I blamed old scales for short weight at {emp}.", 0.35, { s: -2, fire: 1 }, "Blaming scales brought complaints to {emp}."],
      ],
    },
    {
      t: "Peddler at Door", s: "envelope",
      d: "A peddler offers cheap goods at the back door of {emp} that may be stolen.",
      c: [
        ["Turn the peddler away", { s: 1, w: 1 }, "I turned a peddler away from {emp}."],
        ["Buy cheap and resell", { m: 8, s: -2 }, "I bought cheap peddler goods to resell at {emp}.", 0.3, { m: -10, fire: 1 }, "Peddler goods at {emp} brought trouble."],
        ["Report the peddler", { s: 2, m: 1 }, "I reported a peddler near {emp}."],
      ],
    },
    {
      t: "Credit Ledger", s: "envelope",
      d: "Half the town owes you at {emp} and the wholesaler wants payment now.",
      c: [
        ["Call in debts firmly", { m: 6, s: -1 }, "I called in debts owed to {emp}.", 0.5, { m: 8, s: -2 }, "I collected some debts for {emp}."],
        ["Extend credit again", { m: -6, s: 2 }, "I extended credit to customers at {emp}."],
        ["Sell some stock cheap for cash", { m: 4, w: 1 }, "I sold stock cheap for cash at {emp}."],
      ],
    },
    {
      t: "Window Smashed", s: "broom",
      d: "Rival boys smash a window at {emp} after dark and run into the lanes.",
      c: [
        ["Board it and report to constable", { m: -6, s: 1 }, "I boarded a smashed window at {emp} and reported it."],
        ["Pay a glazier at once", { m: -10, w: 2 }, "I paid a glazier at once for {emp}."],
        ["Let it gape until market day", { m: 2, s: -2, h: -1 }, "I left a broken window at {emp} until market day."],
      ],
    },
    {
      t: "New Rival Shop", s: "coin",
      d: "A rival opens across the street from {emp} undercutting your prices.",
      c: [
        ["Cut your own prices", { m: -8, w: 2 }, "I cut prices to meet a rival near {emp}."],
        ["Improve service and display", { m: -4, s: 2 }, "I improved service at {emp} to face a rival."],
        ["Spread word of their poor goods", { s: -1, m: 2 }, "I spoke against a rival’s goods near {emp}.", 0.35, { s: -3, m: -4 }, "My talk against a rival backfired near {emp}."],
      ],
    },
    {
      t: "Counterfeit Coin", s: "coin",
      d: "A coin from the morning till at {emp} rings false when you bite it.",
      c: [
        ["Take the loss quietly", { m: -2, w: 1 }, "I took a counterfeit coin loss at {emp} quietly."],
        ["Ask regulars if they saw the payer", { s: 1 }, "I asked regulars about a false coin at {emp}.", 0.4, { s: 2, m: 1 }, "A regular identified who passed a false coin at {emp}."],
        ["Post a notice about bad coin", { s: 1, w: 1 }, "I posted a notice about counterfeit coin near {emp}."],
      ],
    },
  ]);

  // ── B3: Clerk, Priest, Doctor, Lawyer ──
  put("Clerk", [
    {
      t: "Ink Blot Ledger", s: "envelope",
      d: "A blot of ink at {emp} ruins a page of accounts that must be copied by hand.",
      c: [
        ["Copy the page again carefully", { w: 4, he: -2, h: -1 }, "I recopied a ruined ledger page at {emp}."],
        ["Try to scrape and salvage it", { w: 2, s: -1 }, "I tried to salvage a blotted ledger at {emp}.", 0.4, { w: -2, s: -2 }, "The salvaged ledger page was rejected at {emp}."],
        ["Ask a fellow clerk to help copy", { w: 2, s: 1 }, "I asked help copying a ruined ledger at {emp}."],
      ],
    },
    {
      t: "Missing Shipment Entry", s: "envelope",
      d: "A shipment record is missing at {emp}; the manager demands to know who filed it.",
      c: [
        ["Search the files yourself", { w: 4, he: -2 }, "I searched files for a missing shipment entry at {emp}.", 0.5, { w: 3, s: 1 }, "I found a missing shipment entry at {emp}."],
        ["Blame the last clerk on duty", { s: -2, w: 1 }, "I blamed the last clerk for a missing entry at {emp}.", 0.35, { s: -3, w: -2 }, "Blaming the last clerk backfired at {emp}."],
        ["Confess a filing error", { s: 1, w: -1 }, "I admitted a filing error at {emp}."],
      ],
    },
    {
      t: "Quill and Paper Cost", s: "coin",
      d: "Supplies run short at {emp}; you are told to economize on quills and paper.",
      c: [
        ["Cut your own quills from scraps", { w: 2, m: 1 }, "I cut quills from scraps to save at {emp}."],
        ["Buy supplies from your pay", { m: -4, s: 1 }, "I bought office supplies from my pay at {emp}."],
        ["Write smaller and reuse pages", { w: 2, h: -1 }, "I economized paper and writing at {emp}."],
      ],
    },
    {
      t: "Gentleman’s Errand", s: "envelope",
      d: "A partner at {emp} sends you on a personal errand during work hours.",
      c: [
        ["Do the errand quickly", { w: 1, h: -1 }, "I ran a personal errand for a partner at {emp}."],
        ["Refuse and return to ledgers", { s: -1, w: 2 }, "I refused a personal errand and kept ledgers at {emp}.", 0.4, { s: -2, w: -3 }, "Refusing the errand angered a partner at {emp}."],
        ["Ask for extra time off later", { s: 1, w: 1 }, "I bargained time off for running an errand at {emp}.", 0.5, { s: 2, h: 2 }, "I gained time off after an errand at {emp}."],
      ],
    },
    {
      t: "Ciphered Message", s: "envelope",
      d: "A coded letter arrives for {emp}; no one else can make sense of the marks.",
      c: [
        ["Work through the night decoding", { w: 5, he: -3, h: -2, m: 6 }, "I decoded a ciphered letter through the night at {emp}."],
        ["Ask a colleague for help", { w: 2, s: 1 }, "I asked a colleague to help decode a letter at {emp}."],
        ["Set it aside as unreadable", { w: -2, s: -1 }, "I set aside an unreadable coded letter at {emp}."],
      ],
    },
    {
      t: "Counting Room Heat", s: "candle",
      d: "The counting room at {emp} is stifling in summer and the lamps smoke all day.",
      c: [
        ["Open the windows and risk dust", { h: 2, w: 1 }, "I opened windows in the hot counting room at {emp}."],
        ["Work through the discomfort", { w: 4, he: -2, h: -2 }, "I worked through heat in the counting room at {emp}."],
        ["Ask to move to a cooler desk", { s: 1 }, "I asked to move from the hot counting room at {emp}.", 0.45, { s: 2, h: 2 }, "I was moved to a cooler desk at {emp}."],
      ],
    },
  ]);

  put("Priest", [
    {
      t: "Tithe Dispute", s: "envelope",
      d: "Parishioners at {emp} say the tithe is too heavy after a poor harvest.",
      c: [
        ["Insist on the usual tithe", { s: -1, r: 1 }, "I insisted on the usual tithe at {emp}."],
        ["Accept smaller offerings", { s: 2, m: -6, r: 1 }, "I accepted smaller tithes after a poor harvest near {emp}."],
        ["Offer prayers instead of coin", { r: 2, m: -2, s: 1 }, "I offered prayers in place of some tithe near {emp}."],
      ],
    },
    {
      t: "Sick Call at Night", s: "candle",
      d: "A runner comes at midnight from near {emp} asking you to tend the dying in the cold.",
      c: [
        ["Go out at once", { h: -2, he: -3, r: 2 }, "I answered a midnight sick call near {emp}."],
        ["Send word you will come at dawn", { r: -2, h: 1 }, "I delayed a midnight sick call until dawn near {emp}."],
        ["Ask a neighbor to fetch a lay helper", { r: 1, s: 1 }, "I sent help to a midnight sick call near {emp}."],
      ],
    },
    {
      t: "Rival Preacher", s: "envelope",
      d: "A traveling preacher draws crowds away from {emp} with loud promises.",
      c: [
        ["Preach more earnestly", { r: 2, w: 2, he: -2 }, "I preached earnestly against a rival near {emp}."],
        ["Invite him to debate", { s: 1, r: 1 }, "I invited a rival preacher to debate near {emp}.", 0.4, { s: 2, r: 2 }, "A debate drew respect near {emp}."],
        ["Warn parishioners from the pulpit", { r: 1, s: -2 }, "I warned parishioners about a rival preacher near {emp}."],
      ],
    },
    {
      t: "Roof Leak in the Church", s: "broom",
      d: "Rain soaks the pews at {emp}; the roof needs repair no one wants to pay for.",
      c: [
        ["Pledge your own small savings", { m: -8, r: 2, s: 1 }, "I pledged savings to fix the church roof near {emp}."],
        ["Organize a collection", { m: 4, w: 2, s: 1 }, "I organized a collection for the church roof near {emp}.", 0.5, { m: 6, s: 2 }, "A collection raised funds for the roof near {emp}."],
        ["Move services to a dry corner", { h: -1, s: -1 }, "I moved services from a leaky roof area near {emp}."],
      ],
    },
    {
      t: "Confession of Theft", s: "envelope",
      d: "In confession near {emp} someone admits stealing from a neighbor and asks what to do.",
      c: [
        ["Urge them to return it in secret", { r: 2, s: 1 }, "I urged secret restitution after a confession near {emp}."],
        ["Insist they face the neighbor", { r: 2, s: 1, h: -1 }, "I insisted on facing the wronged neighbor after a confession near {emp}."],
        ["Offer penance and say no more", { r: 1, s: -1 }, "I gave penance without restitution advice near {emp}."],
      ],
    },
    {
      t: "Smallpox in the Parish", s: "candle",
      d: "Smallpox spreads near {emp}; families beg for prayers and some fear your visits.",
      c: [
        ["Visit the sick despite fear", { r: 2, h: -2, he: -2 }, "I visited smallpox sick despite fear near {emp}."],
        ["Pray from the church steps", { r: 1, h: 1 }, "I prayed from a distance during smallpox near {emp}."],
        ["Organize burial prayers carefully", { r: 2, w: 2 }, "I organized careful burial prayers during smallpox near {emp}."],
      ],
    },
  ]);

  put("Doctor", [
    {
      t: "Cholera Patient", s: "candle",
      d: "A cholera patient arrives at your practice near {emp}; purging and fear fill the room.",
      c: [
        ["Treat with careful fluids and rest", { w: 4, h: -3, he: -2, m: 20 }, "I treated a cholera patient carefully near {emp}."],
        ["Use the usual harsh purges", { w: 3, h: -2, m: 15 }, "I used harsh purges on a cholera patient near {emp}.", 0.4, { h: -4, s: -1, m: 5 }, "Harsh treatment worsened a cholera case near {emp}."],
        ["Turn them away in panic", { s: -3, m: -5, r: -1 }, "I turned away a cholera patient near {emp}."],
      ],
    },
    {
      t: "Body Snatchers", s: "envelope",
      d: "Rumor says body snatchers eyed the graveyard near {emp}; families beg you to guard a corpse.",
      c: [
        ["Sit watch through the night", { w: 3, he: -3, h: -2, m: 10 }, "I kept watch against body snatchers near {emp}."],
        ["Advise a heavy stone over the grave", { m: -4, s: 1 }, "I advised a heavy stone to deter body snatchers near {emp}."],
        ["Dismiss the rumor", { s: -1, m: 2 }, "I dismissed body snatcher rumors near {emp}."],
      ],
    },
    {
      t: "Gentry Bill Unpaid", s: "coin",
      d: "A gentry family near {emp} owes you for months of visits and says times are hard.",
      c: [
        ["Send a firm written bill", { m: 4, s: 1 }, "I sent a firm bill to a gentry family near {emp}.", 0.45, { m: 30, s: 1 }, "A gentry family paid after my firm bill near {emp}."],
        ["Write off the debt", { m: -30, s: 1 }, "I wrote off a gentry debt near {emp}."],
        ["Accept goods in place of coin", { m: 10, s: 1, h: 1 }, "I took goods in place of coin from a gentry family near {emp}."],
      ],
    },
    {
      t: "Bleeding the Patient", s: "candle",
      d: "An elder insists on bleeding for a fever near {emp}; you doubt it will help.",
      c: [
        ["Refuse the bleeding", { s: -1, w: 2 }, "I refused to bleed a fever patient near {emp}.", 0.5, { s: 1, h: 1 }, "The patient improved without bleeding near {emp}."],
        ["Perform a careful bleeding", { w: 3, h: -2, m: 12 }, "I performed a careful bleeding near {emp}."],
        ["Suggest rest and broth instead", { s: 1, m: 6 }, "I suggested rest instead of bleeding near {emp}."],
      ],
    },
    {
      t: "Midwife Rivalry", s: "envelope",
      d: "A midwife near {emp} says you took a birth call that was hers by custom.",
      c: [
        ["Apologize and step back", { s: 2, m: -8 }, "I apologized to a midwife over a birth call near {emp}."],
        ["Argue you were called first", { s: -1, m: 10 }, "I argued I was called first to a birth near {emp}.", 0.4, { s: -2, m: 2 }, "The midwife dispute cost me standing near {emp}."],
        ["Share the fee and the work", { m: 4, s: 2 }, "I shared a birth call fee with a midwife near {emp}."],
      ],
    },
    {
      t: "Quack Competitor", s: "coin",
      d: "A quack sells miracle cures near {emp} and patients blame you when they fail.",
      c: [
        ["Publish a warning pamphlet", { w: 2, m: -6, s: 1 }, "I warned the public about a quack near {emp}."],
        ["Offer lower fees to compete", { m: -12, s: 2 }, "I lowered fees to compete with a quack near {emp}."],
        ["Ignore him and tend your cases", { w: 2, s: -1 }, "I ignored a quack and tended cases near {emp}."],
      ],
    },
  ]);

  put("Lawyer", [
    {
      t: "Debtor’s Plea", s: "envelope",
      d: "A debtor begs you near {emp} to delay a creditor’s suit for another month.",
      c: [
        ["File for a short delay", { m: 10, s: 1 }, "I filed for a delay in a creditor suit near {emp}.", 0.5, { m: 8, s: 1 }, "The court granted a short delay near {emp}."],
        ["Refuse and press the suit", { m: 20, s: -2 }, "I pressed a creditor suit without delay near {emp}."],
        ["Negotiate partial payment", { m: 6, s: 2 }, "I negotiated partial payment in a debtor case near {emp}."],
      ],
    },
    {
      t: "Missing Will", s: "envelope",
      d: "The will for an estate near {emp} cannot be found and heirs grow hostile.",
      c: [
        ["Search offices and archives", { w: 4, he: -2, m: 8 }, "I searched for a missing will near {emp}.", 0.45, { m: 30, s: 2 }, "I found a missing will near {emp}."],
        ["Argue for intestacy rules", { m: 15, s: -1 }, "I argued intestacy rules for a missing will near {emp}."],
        ["Suggest a family settlement", { s: 2, m: 5 }, "I suggested a family settlement over a missing will near {emp}."],
      ],
    },
    {
      t: "Bribe from Opponent", s: "coin",
      d: "Opposing counsel hints at coin if you stall a case at {emp}.",
      c: [
        ["Refuse outright", { s: 2, m: -6 }, "I refused a bribe to stall a case near {emp}."],
        ["Take the coin and stall", { m: 40, s: -4 }, "I took coin to stall a case near {emp}.", 0.2, { m: -60, fire: 1, s: -5 }, "I was exposed taking coin to stall a case near {emp}."],
        ["Report the overture", { s: 3, m: 4 }, "I reported a bribe overture in a case near {emp}."],
      ],
    },
    {
      t: "Client Lies on the Stand", s: "candle",
      d: "Your client whispers a false story before testimony in a case near {emp}.",
      c: [
        ["Withdraw from the case", { m: -15, s: 2 }, "I withdrew because my client lied before testimony near {emp}."],
        ["Coach them to soften it", { m: 10, s: -2 }, "I coached a client to soften false testimony near {emp}.", 0.35, { m: -20, s: -3 }, "The softening failed and hurt the case near {emp}."],
        ["Let them speak and argue law", { m: 8, w: 2 }, "I let a client testify and argued the law near {emp}.", 0.4, { m: -10, s: -2 }, "False testimony damaged the case near {emp}."],
      ],
    },
    {
      t: "Court Travel Delay", s: "racehorse2",
      d: "Heavy rain washes out the road to court from {emp}; your case is called today.",
      c: [
        ["Ride through the mud", { he: -3, h: -2, w: 2 }, "I rode through mud to reach court from near {emp}."],
        ["Send word of delay", { m: -4, s: -1 }, "I sent word of delay to court from near {emp}.", 0.6, { s: 1, m: 2 }, "The court accepted my delay notice from near {emp}."],
        ["Miss the hearing", { m: -20, s: -2 }, "I missed a court hearing because of washed roads near {emp}."],
      ],
    },
    {
      t: "Land Dispute Survey", s: "envelope",
      d: "A land dispute near {emp} turns on old markers; the surveyor is weeks away.",
      c: [
        ["Hire a local measurer now", { m: -10, w: 2 }, "I hired a local measurer for a land dispute near {emp}."],
        ["Use old parish records", { w: 3, s: 1 }, "I used parish records in a land dispute near {emp}.", 0.5, { m: 15, s: 2 }, "Old records settled a land dispute near {emp}."],
        ["Ask for a continuance", { m: -6, s: -1 }, "I asked for a continuance in a land dispute near {emp}."],
      ],
    },
  ]);

  // ── B4: Merchant, Banker, Cobbler, Printer ──
  put("Merchant", [
    {
      t: "Storm at Sea", s: "envelope",
      d: "Word reaches {emp} that a shipment is caught in a storm and may be lost.",
      c: [
        ["Insure the next cargo heavily", { m: -30, s: 1 }, "I insured cargo heavily after storm news reached {emp}."],
        ["Wait for word before acting", { w: 2, h: -1 }, "I waited for news of a storm-lost shipment near {emp}.", 0.5, { m: 80, s: 2 }, "The shipment survived the storm near {emp}."],
        ["Send a faster ship to check", { m: -40, w: 2 }, "I sent a fast ship to check on storm losses near {emp}."],
      ],
    },
    {
      t: "Port Tariff Rise", s: "coin",
      d: "Port fees jump at {emp}; your planned profit on goods shrinks overnight.",
      c: [
        ["Raise prices on customers", { m: 30, s: -2 }, "I raised prices after port fees rose near {emp}.", 0.45, { m: 10, s: -3 }, "Customers resisted price rises after tariffs near {emp}."],
        ["Absorb the tariff", { m: -40, s: 2 }, "I absorbed higher port tariffs near {emp}."],
        ["Seek another port", { w: 3, m: -10 }, "I sought another port after tariffs rose near {emp}.", 0.5, { m: 20, s: 1 }, "Another port gave better terms near {emp}."],
      ],
    },
    {
      t: "Damaged Goods", s: "broom",
      d: "Crates arrive at {emp} soaked and spoiled; the carrier blames rough handling.",
      c: [
        ["Claim against the carrier", { m: 20, w: 2 }, "I claimed against a carrier for damaged goods near {emp}.", 0.5, { m: 40, s: 1 }, "The carrier paid for damaged goods near {emp}."],
        ["Sell at a loss quickly", { m: -30, w: 1 }, "I sold damaged goods at a loss near {emp}."],
        ["Repair and repackage", { w: 4, he: -2, m: -10 }, "I repaired and repackaged damaged goods near {emp}."],
      ],
    },
    {
      t: "Telegraph News", s: "envelope",
      d: "Telegraph news reaches {emp}: prices crashed abroad and your cargo is late.",
      c: [
        ["Divert to another market", { w: 3, m: -15 }, "I diverted cargo after telegraph price news near {emp}.", 0.5, { m: 60, s: 1 }, "Diversion saved profits after telegraph news near {emp}."],
        ["Sell on arrival anyway", { m: -50, s: -1 }, "I sold at a loss after telegraph news near {emp}."],
        ["Hold in warehouse", { m: -10, w: 2 }, "I held goods in warehouse after telegraph news near {emp}."],
      ],
    },
    {
      t: "Trusted Clerk", s: "envelope",
      d: "A trusted clerk at {emp} asks to start a competing venture using your contacts.",
      c: [
        ["Back him as a partner", { m: -40, s: 2 }, "I took a clerk as partner in a venture from {emp}."],
        ["Refuse and bind his contract", { s: 1, w: 1 }, "I refused and tightened a clerk’s contract at {emp}."],
        ["Let him go but share advice", { s: 2, m: 5 }, "I let a clerk go with advice from {emp}."],
      ],
    },
    {
      t: "Foreign Buyer", s: "coin",
      d: "A foreign buyer at {emp} offers a large order but wants credit for six months.",
      c: [
        ["Grant credit carefully", { m: 60, s: 1 }, "I granted credit to a foreign buyer near {emp}.", 0.45, { m: 120, s: 2 }, "A foreign buyer paid after credit near {emp}."],
        ["Demand cash on delivery", { m: 20, s: -1 }, "I demanded cash from a foreign buyer near {emp}."],
        ["Split: half cash, half credit", { m: 30, s: 1 }, "I split terms with a foreign buyer near {emp}."],
      ],
    },
  ]);

  put("Banker", [
    {
      t: "Bank Run Rumor", s: "coin",
      d: "Rumors spread near {emp} that the bank is short; depositors gather at dawn.",
      c: [
        ["Pay out calmly to steady nerves", { m: -80, s: 2 }, "I paid depositors calmly during a bank run rumor near {emp}."],
        ["Call in loans to raise cash", { m: 20, s: -3 }, "I called in loans during a bank run rumor near {emp}."],
        ["Close early and post assurances", { s: 1, m: -20 }, "I closed early and posted assurances near {emp}.", 0.4, { s: -2, m: -40 }, "Closing early worsened panic near {emp}."],
      ],
    },
    {
      t: "Overdraft Request", s: "envelope",
      d: "A longtime client at {emp} asks to overdraw beyond their security.",
      c: [
        ["Grant a small overdraft", { m: 10, s: 2 }, "I granted a small overdraft to a client near {emp}.", 0.5, { m: -30, s: -1 }, "An overdraft went bad near {emp}."],
        ["Refuse firmly", { s: -1, m: 5 }, "I refused an overdraft to a client near {emp}."],
        ["Ask for more collateral", { m: 6, s: 1 }, "I asked for collateral before an overdraft near {emp}."],
      ],
    },
    {
      t: "Forged Note", s: "envelope",
      d: "A note presented at {emp} shows signs of forgery; the bearer looks nervous.",
      c: [
        ["Detain the bearer quietly", { w: 2, s: 2 }, "I quietly detained a bearer of a forged note near {emp}.", 0.5, { m: 15, s: 2 }, "A forged note case was handed to authorities near {emp}."],
        ["Refuse the note and let them go", { m: -10, s: 1 }, "I refused a forged note near {emp}."],
        ["Accept it and sort later", { m: -40, s: -3 }, "I accepted a forged note by mistake near {emp}."],
      ],
    },
    {
      t: "Railway Bond Pitch", s: "coin",
      d: "Promoters urge you at {emp} to back a new railway bond that may be risky.",
      c: [
        ["Back the bond cautiously", { m: -50, s: 1 }, "I backed a railway bond cautiously near {emp}.", 0.5, { m: 120, s: 2 }, "A railway bond paid off near {emp}."],
        ["Decline the bond", { m: 10, s: -1 }, "I declined a risky railway bond near {emp}."],
        ["Lend only to proven contractors", { m: 20, s: 1 }, "I lent only to proven railway contractors near {emp}."],
      ],
    },
    {
      t: "Clerk Skimming", s: "envelope",
      d: "You suspect a clerk at {emp} is taking small sums from the day’s deposits.",
      c: [
        ["Set a trap with marked coins", { w: 3, s: 2 }, "I set a trap for a skimming clerk near {emp}.", 0.5, { m: 8, s: 3 }, "I caught a skimming clerk near {emp}."],
        ["Confront the clerk directly", { s: 1, w: 2 }, "I confronted a suspected skimming clerk near {emp}.", 0.4, { m: -10, s: -1 }, "Confronting the clerk led to denied losses near {emp}."],
        ["Increase oversight quietly", { w: 2, m: -4 }, "I increased oversight after skimming suspicions near {emp}."],
      ],
    },
    {
      t: "Fire in the Records", s: "candle",
      d: "A small fire threatens ledgers at {emp}; smoke fills the back office.",
      c: [
        ["Save the ledgers first", { w: 4, he: -2, h: -2 }, "I saved ledgers from a fire near {emp}."],
        ["Call the bucket brigade", { w: 2, s: 1 }, "I called help to fight a fire near {emp}.", 0.6, { m: -20, s: 2 }, "The brigade saved much from a fire near {emp}."],
        ["Grab the cash box only", { m: 5, s: -2 }, "I grabbed only the cash box during a fire near {emp}."],
      ],
    },
  ]);

  put("Cobbler", [
    {
      t: "Worn Lasts", s: "broom",
      d: "Your wooden lasts at {emp} are worn smooth; boots come out the wrong shape.",
      c: [
        ["Carve new lasts by hand", { w: 4, he: -2, m: -6 }, "I carved new lasts for the shop near {emp}."],
        ["Keep using and patch fit", { w: 2, s: -1 }, "I patched poor fits from worn lasts near {emp}."],
        ["Buy a set from a turner", { m: -12, w: 1 }, "I bought new lasts from a turner near {emp}."],
      ],
    },
    {
      t: "Soles in Short Supply", s: "coin",
      d: "Good sole leather is scarce near {emp}; prices have doubled at the tanner.",
      c: [
        ["Pay the high price", { m: -10, w: 2 }, "I paid high prices for sole leather near {emp}."],
        ["Use thinner leather", { m: 2, s: -1, w: 1 }, "I used thinner sole leather near {emp}.", 0.4, { s: -2, m: -4 }, "Thin soles failed customers near {emp}."],
        ["Turn away resoling work", { m: -6, w: -1 }, "I turned away resoling work for lack of leather near {emp}."],
      ],
    },
    {
      t: "Apprentice Awl Prick", s: "candle",
      d: "Your apprentice at {emp} pricks deep with an awl and blood soils the leather.",
      c: [
        ["Treat the wound and wash the leather", { w: 2, m: -2 }, "I treated an awl prick and saved leather near {emp}."],
        ["Send him home and scrap the piece", { m: -4, s: -1 }, "I sent my apprentice home and scrapped leather near {emp}."],
        ["Tell him to work through it", { w: 2, s: -2, h: -2 }, "I made my apprentice work through an awl prick near {emp}."],
      ],
    },
    {
      t: "Rushed Wedding Boots", s: "envelope",
      d: "A customer needs wedding boots by morning from {emp} and offers extra coin.",
      c: [
        ["Work all night", { w: 5, he: -4, h: -3, m: 14 }, "I worked all night on wedding boots near {emp}."],
        ["Promise and deliver plain", { m: 4, s: -1 }, "I delivered plain boots for a rushed order near {emp}."],
        ["Refuse the rush", { s: 1, m: -6 }, "I refused a rushed wedding boot order near {emp}."],
      ],
    },
    {
      t: "Rain Ruined Stock", s: "broom",
      d: "A leak ruins finished shoes stacked near the door at {emp} after a storm.",
      c: [
        ["Dry and repair what you can", { w: 3, m: -4 }, "I repaired rain-damaged shoes near {emp}."],
        ["Sell them as seconds cheap", { m: 4, s: -2 }, "I sold rain-damaged shoes as seconds near {emp}."],
        ["Write off the loss", { m: -12, h: -1 }, "I wrote off rain-damaged shoes near {emp}."],
      ],
    },
    {
      t: "Factory Shoes", s: "coin",
      d: "Cheap factory shoes appear in town near {emp}, undercutting your handwork.",
      c: [
        ["Emphasize repairs and fit", { s: 2, w: 2 }, "I pushed repairs and fit against factory shoes near {emp}."],
        ["Lower your prices", { m: -8, w: 1 }, "I lowered prices against factory shoes near {emp}."],
        ["Learn to finish factory uppers", { m: -4, w: 3 }, "I took work finishing factory uppers near {emp}."],
      ],
    },
  ]);

  put("Printer", [
    {
      t: "Broken Press Screw", s: "pickaxe",
      d: "A screw cracks on the press at {emp} mid-run; the job is due by morning.",
      c: [
        ["Forge a temporary fix", { w: 4, he: -2, m: -4 }, "I forged a temporary press fix at {emp}."],
        ["Send for a new screw", { w: -2, m: -10 }, "I waited for a new press screw at {emp}.", 0.5, { s: 1, m: 6 }, "A rush screw arrived and saved the job at {emp}."],
        ["Hand-copy the rest", { w: 6, he: -3, h: -2 }, "I hand-copied pages after a press break at {emp}."],
      ],
    },
    {
      t: "Wrong Type Set", s: "envelope",
      d: "The type for a handbill at {emp} was set wrong; hundreds are already pulled.",
      c: [
        ["Reprint the whole run", { m: -12, w: 4 }, "I reprinted a handbill run after a type error at {emp}."],
        ["Paste corrections on each sheet", { w: 5, he: -2, s: -1 }, "I pasted corrections on misprinted handbills at {emp}."],
        ["Sell them as is with a note", { m: 4, s: -2 }, "I sold misprinted handbills with a note at {emp}."],
      ],
    },
    {
      t: "Censor’s Warning", s: "envelope",
      d: "A magistrate warns {emp} that your latest pamphlet skirts the law.",
      c: [
        ["Pull the pamphlet", { m: -8, s: 2 }, "I pulled a pamphlet after a censor warning at {emp}."],
        ["Print a toned-down edition", { w: 3, m: -4 }, "I printed a toned-down edition after warning at {emp}."],
        ["Print anyway under another name", { m: 10, s: -3 }, "I printed a pamphlet under another name at {emp}.", 0.3, { m: -20, fire: 1 }, "My secret press run was discovered at {emp}."],
      ],
    },
    {
      t: "Ink Shortage", s: "candle",
      d: "Ink runs low at {emp} before a long run; the supplier is days away.",
      c: [
        ["Mix a thin batch carefully", { w: 2, s: -1 }, "I mixed thin ink for a run at {emp}.", 0.4, { s: -2, m: -6 }, "Thin ink ruined pages at {emp}."],
        ["Borrow ink from another printer", { s: 1, m: -4 }, "I borrowed ink from another printer for {emp}."],
        ["Stop the run and wait", { w: -2, m: -4 }, "I stopped a print run waiting for ink at {emp}."],
      ],
    },
    {
      t: "Compositor’s Strike", s: "envelope",
      d: "Compositors walk out at {emp} over piece rates; a big job is promised tomorrow.",
      c: [
        ["Set type yourself through the night", { w: 6, he: -4, h: -3, m: 20 }, "I set type through the night during a walkout at {emp}."],
        ["Hire nonunion help", { m: -15, s: -2 }, "I hired nonunion help during a compositor walkout at {emp}."],
        ["Negotiate a small raise", { m: -10, s: 2 }, "I negotiated raises to end a compositor walkout at {emp}."],
      ],
    },
    {
      t: "Paper Damp", s: "broom",
      d: "Stored paper at {emp} went damp in the cellar and sticks together.",
      c: [
        ["Hang sheets to dry", { w: 4, he: -2 }, "I dried damp paper for printing at {emp}."],
        ["Run it anyway carefully", { w: 2, s: -1 }, "I tried to print on damp paper at {emp}.", 0.45, { s: -2, m: -8 }, "Damp paper spoiled a print run at {emp}."],
        ["Buy fresh paper at cost", { m: -12, w: 1 }, "I bought fresh paper after a damp cellar at {emp}."],
      ],
    },
  ]);

  // ── B5: Midwife, Farmer, Railway Worker, Sailor, Bounty Hunter, Cave Miner ──
  put("Midwife", [
    {
      t: "Midnight Birth Call", s: "candle",
      d: "A runner beats at your door near {emp} for a difficult birth in a snowbound cottage.",
      c: [
        ["Go at once through the snow", { w: 5, he: -4, h: -2, m: 8 }, "I walked through snow to a midnight birth near {emp}."],
        ["Wait until morning", { s: -2, m: -4 }, "I waited until morning for a birth call near {emp}."],
        ["Send word you will come with daylight", { s: -1, w: 1 }, "I promised daylight help for a midnight birth near {emp}.", 0.5, { s: 1, m: 4 }, "I arrived at dawn for a birth near {emp}."],
      ],
    },
    {
      t: "No Clean Linen", s: "broom",
      d: "The birthing room near {emp} lacks clean linen; the family offers only soiled rags.",
      c: [
        ["Use your own stored linen", { m: -4, s: 2 }, "I used my own linen for a birth near {emp}."],
        ["Wash rags quickly by the fire", { w: 3, he: -2, h: -1 }, "I washed rags by fire for a birth near {emp}."],
        ["Proceed as best you can", { w: 2, h: -2 }, "I proceeded without clean linen at a birth near {emp}.", 0.35, { h: -4, s: -2 }, "The birth went badly without clean linen near {emp}."],
      ],
    },
    {
      t: "Doctor Summoned", s: "envelope",
      d: "A husband near {emp} sends for a doctor against your judgment during a long labor.",
      c: [
        ["Step aside for the doctor", { s: -1, m: 2 }, "I stepped aside for a doctor at a birth near {emp}."],
        ["Insist you can finish", { s: 2, w: 3 }, "I insisted on finishing a birth against a doctor call near {emp}.", 0.45, { s: 3, m: 8 }, "I delivered safely after insisting near {emp}."],
        ["Work alongside the doctor", { s: 1, w: 2, m: 4 }, "I worked alongside a doctor at a birth near {emp}."],
      ],
    },
    {
      t: "Fee Refused", s: "coin",
      d: "After a hard birth near {emp} the family says they cannot pay your fee.",
      c: [
        ["Accept food or goods instead", { m: 2, s: 2, h: 1 }, "I accepted goods for a birth fee near {emp}."],
        ["Waive the fee this once", { m: -8, s: 2, r: 1 }, "I waived a birth fee for a poor family near {emp}."],
        ["Demand payment later", { m: 4, s: -1 }, "I demanded later payment for a birth near {emp}.", 0.4, { m: -6, s: -2 }, "The family never paid for the birth near {emp}."],
      ],
    },
    {
      t: "Herbal Shortage", s: "broom",
      d: "Your herbal stores run low near {emp} and the next birth may need them.",
      c: [
        ["Forage in the cold", { w: 3, he: -3, h: -2 }, "I foraged herbs in the cold near {emp}."],
        ["Buy from an apothecary", { m: -6, w: 1 }, "I bought herbs from an apothecary near {emp}."],
        ["Use simpler methods", { w: 1, s: -1 }, "I used simpler methods without herbs near {emp}."],
      ],
    },
    {
      t: "Gossip About a Birth", s: "envelope",
      d: "Neighbors whisper about complications at a birth you handled near {emp}.",
      c: [
        ["Speak plainly to the family", { s: 2, w: 2 }, "I spoke plainly to a family about birth gossip near {emp}."],
        ["Say nothing and carry on", { s: -1, w: 1 }, "I ignored gossip about a birth near {emp}."],
        ["Ask the priest to vouch for you", { r: 1, s: 2 }, "I asked the priest to vouch for me after birth gossip near {emp}.", 0.5, { s: 3, r: 1 }, "The priest eased gossip about a birth near {emp}."],
      ],
    },
  ]);

  put("Farmer", [
    {
      t: "Late Frost", s: "candle",
      d: "A late frost threatens the young shoots in your fields near {emp}.",
      c: [
        ["Light smudge fires overnight", { w: 4, he: -2, m: -6 }, "I lit smudge fires against frost near {emp}.", 0.5, { m: 20, s: 1 }, "Smudge fires saved crops from frost near {emp}."],
        ["Cover what you can by hand", { w: 5, he: -4, h: -2 }, "I covered crops by hand against frost near {emp}."],
        ["Do nothing and hope", { w: -1, h: 1 }, "I hoped frost would spare crops near {emp}.", 0.3, { m: -30, h: -2 }, "Frost damaged crops near {emp}."],
      ],
    },
    {
      t: "Threshing Accident", s: "pickaxe",
      d: "A hand slips near the thresher at {emp} and blood mixes with the grain.",
      c: [
        ["Stop and tend the wound", { w: -2, h: -2, s: 1 }, "I stopped threshing to tend a wound near {emp}."],
        ["Bind it quickly and go on", { w: 3, he: -2, h: -3 }, "I bound a wound quickly and threshed on near {emp}."],
        ["Send for help and rest the crew", { w: -3, s: 2 }, "I rested the crew after a threshing accident near {emp}."],
      ],
    },
    {
      t: "Tithe Collector", s: "envelope",
      d: "The tithe collector comes to {emp} claiming more than your barn shows.",
      c: [
        ["Show the true stores", { s: 1, w: 1 }, "I showed true stores to the tithe collector near {emp}.", 0.5, { m: 2, s: 1 }, "The collector accepted the true stores near {emp}."],
        ["Pay the disputed amount", { m: -8, s: -1 }, "I paid a disputed tithe near {emp}."],
        ["Argue before the parish", { s: 1, w: 2 }, "I argued a tithe before the parish near {emp}.", 0.4, { m: 4, s: 2 }, "The parish sided with me on tithe near {emp}."],
      ],
    },
    {
      t: "Railway Offer", s: "coin",
      d: "Railway men offer to buy a strip of your land near {emp} for a new line.",
      c: [
        ["Sell the strip", { m: 60, s: 1 }, "I sold land for a railway near {emp}."],
        ["Refuse to sell", { s: 2, m: -4 }, "I refused to sell land for a railway near {emp}."],
        ["Demand a higher price", { m: 30, s: 1 }, "I bargained a higher price for railway land near {emp}.", 0.5, { m: 90, s: 2 }, "The railway paid more for land near {emp}."],
      ],
    },
    {
      t: "Sick Livestock", s: "broom",
      d: "Cattle near {emp} sicken with a cough; neighbors fear it will spread.",
      c: [
        ["Isolate the sick animals", { m: -4, w: 3 }, "I isolated sick livestock near {emp}."],
        ["Sell them quickly cheap", { m: 6, s: -2 }, "I sold sick livestock cheap near {emp}.", 0.3, { s: -3, m: -10 }, "Sick livestock spread trouble after sale near {emp}."],
        ["Call the farrier", { m: -8, s: 1 }, "I called the farrier for sick livestock near {emp}."],
      ],
    },
    {
      t: "Harvest Help", s: "envelope",
      d: "Hands are short at harvest near {emp} and the grain will spoil in the field.",
      c: [
        ["Pay neighbors for a day", { m: -12, w: 4 }, "I paid neighbors for harvest help near {emp}."],
        ["Work day and night with family", { w: 6, he: -4, h: -3 }, "My family worked day and night at harvest near {emp}."],
        ["Let some field go uncut", { m: -20, h: -1 }, "I left some grain uncut at harvest near {emp}."],
      ],
    },
  ]);

  put("Railway Worker", [
    {
      t: "Loose Rail Bolt", s: "pickaxe",
      d: "You spot a loose bolt on the line near {emp} before the next passenger train.",
      c: [
        ["Fix it at once", { w: 4, he: -2, h: -2 }, "I fixed a loose rail bolt near {emp}."],
        ["Flag the train to slow", { w: 2, s: 2 }, "I flagged a train for a loose rail near {emp}.", 0.6, { s: 2, m: 6 }, "Slowing the train prevented trouble near {emp}."],
        ["Note it for the next crew", { s: -2, w: -1 }, "I left a loose rail note for the next crew near {emp}.", 0.25, { hit: 1, h: -4 }, "A loose rail caused danger near {emp}."],
      ],
    },
    {
      t: "Signal Misread", s: "envelope",
      d: "A signal at {emp} is hard to see in fog; a driver waits for your word.",
      c: [
        ["Walk up to confirm it", { w: 3, he: -2 }, "I walked to confirm a signal in fog near {emp}."],
        ["Wave them through carefully", { w: 1, s: -1 }, "I waved a train through foggy signals near {emp}.", 0.35, { hit: 1, s: -3 }, "A signal mistake caused alarm near {emp}."],
        ["Hold the train until clear", { s: 2, w: 2, m: -4 }, "I held a train for foggy signals near {emp}."],
      ],
    },
    {
      t: "Company Time Cut", s: "coin",
      d: "The company cuts hours at {emp} and pay drops with the schedule.",
      c: [
        ["Take extra odd jobs", { w: 4, he: -2, m: 4 }, "I took odd jobs after railway hours were cut near {emp}."],
        ["Protest with coworkers", { s: 1, w: 1 }, "I protested hour cuts with coworkers near {emp}.", 0.4, { s: 2, m: 2 }, "Protest brought a small adjustment near {emp}."],
        ["Tighten the household budget", { h: -2, m: 1 }, "I tightened my budget after railway pay cuts near {emp}."],
      ],
    },
    {
      t: "Coupling Pin Jam", s: "pickaxe",
      d: "A coupling pin jams in the cold at {emp} while cars must be moved now.",
      c: [
        ["Hammer it free carefully", { w: 4, he: -2, h: -2 }, "I freed a jammed coupling pin in the cold near {emp}."],
        ["Use more men to force it", { s: 1, w: 2 }, "I used extra hands to free a coupling pin near {emp}.", 0.5, { h: -3, w: 3 }, "Extra hands freed the pin near {emp}."],
        ["Wait for the pin to warm", { w: -2, m: -4 }, "I waited for a frozen coupling pin near {emp}."],
      ],
    },
    {
      t: "Passenger Fare Dispute", s: "envelope",
      d: "A passenger at {emp} insists their ticket is valid though the conductor disagrees.",
      c: [
        ["Side with the conductor", { s: 1, w: 1 }, "I sided with the conductor in a fare dispute near {emp}."],
        ["Let the passenger ride", { s: 2, m: -2 }, "I allowed a disputed passenger to ride near {emp}."],
        ["Fetch the station master", { w: 2, s: 1 }, "I fetched the station master for a fare dispute near {emp}."],
      ],
    },
    {
      t: "Night Shift Exhaustion", s: "candle",
      d: "A long night shift at {emp} leaves you nodding off beside the tracks.",
      c: [
        ["Drink strong tea and push on", { he: -2, w: 3 }, "I pushed through night shift exhaustion near {emp}."],
        ["Rest your eyes between tasks", { he: 2, h: 1, w: -2 }, "I rested between tasks on a night shift near {emp}."],
        ["Report unfit for duty", { w: -4, s: 1 }, "I reported unfit after night shift exhaustion near {emp}."],
      ],
    },
  ]);

  put("Sailor", [
    {
      t: "Press Gang Sighting", s: "envelope",
      d: "Word spreads in port near {emp} that press gangs are taking men from the quays.",
      c: [
        ["Stay aboard until sailing", { w: 2, h: -1 }, "I stayed aboard to avoid press gangs near {emp}."],
        ["Go ashore armed with mates", { w: 2, hit: 1, h: -2 }, "I went ashore with mates to dodge press gangs near {emp}."],
        ["Sign articles early", { w: 1, m: 4 }, "I signed articles early to avoid press gangs near {emp}."],
      ],
    },
    {
      t: "Scurvy Among Crew", s: "candle",
      d: "Gums bleed and legs ache on the voyage from {emp}; fresh fruit is long gone.",
      c: [
        ["Ration citrus carefully", { w: 2, h: 2 }, "I rationed citrus for scurvy on a voyage from {emp}."],
        ["Ask the captain to put in early", { s: 1, w: 1 }, "I asked to put in early for scurvy from {emp}.", 0.4, { s: 2, h: 2 }, "The captain put in early for scurvy from {emp}."],
        ["Say nothing and work on", { w: 3, h: -3, he: -2 }, "I worked through scurvy signs from {emp}."],
      ],
    },
    {
      t: "Shore Leave Brawl", s: "whiskey-bottle",      d: "In port near {emp} your mates brawl with locals over a insulted woman.",
      c: [
        ["Pull your mates away", { w: 2, h: -1 }, "I pulled mates away from a shore brawl near {emp}."],
        ["Join the fight", { w: 3, hit: 1, h: -3 }, "I joined a shore leave brawl near {emp}."],
        ["Find the shore patrol", { s: 1, w: 1 }, "I found shore patrol during a brawl near {emp}."],
      ],
    },
    {
      t: "Storm Damage", s: "pickaxe",
      d: "A storm batters the ship near {emp}; a spar cracks and sailcloth rips.",
      c: [
        ["Climb out in the storm to fix", { w: 5, he: -4, h: -4 }, "I climbed out in a storm to repair damage from {emp}."],
        ["Secure what you can below", { w: 2, h: 1 }, "I secured cargo during storm damage from {emp}."],
        ["Pray and wait it out", { r: 1, w: -2, h: -1 }, "I waited out storm damage from {emp}."],
      ],
    },
    {
      t: "Pay Shorted", s: "coin",
      d: "At settlement near {emp} the purser claims deductions you never agreed to.",
      c: [
        ["Argue before the captain", { s: 1, w: 2 }, "I argued pay deductions before the captain near {emp}.", 0.45, { m: 10, s: 1 }, "The captain restored some pay near {emp}."],
        ["Accept and sign off", { m: -8, s: -1 }, "I accepted shorted pay near {emp}."],
        ["Refuse to sign", { w: 1, m: -4 }, "I refused to sign shorted pay near {emp}.", 0.4, { m: 6, s: 1 }, "Refusal won back part of my pay near {emp}."],
      ],
    },
    {
      t: "Desertion Temptation", s: "carnival-horse",
      d: "In a lively port near {emp} a friend offers to hide you and find land work.",
      c: [
        ["Stay with the ship", { w: 2, s: 1, m: 4 }, "I stayed with the ship in port near {emp}."],
        ["Desert for land work", { m: 12, s: -3, fire: 1 }, "I deserted to take land work near {emp}.", 0.35, { m: -10, hit: 1 }, "I was caught after deserting near {emp}."],
        ["Take leave and return", { h: 2, m: -2 }, "I took leave and returned to the ship near {emp}.", 0.6, { h: 3, m: 2 }, "My shore leave ended well near {emp}."],
      ],
    },
  ]);

  put("Bounty Hunter", [
    {
      t: "False Tip", s: "envelope",
      d: "A tip sends you chasing a man near {emp} who turns out to be innocent.",
      c: [
        ["Apologize and pay his meal", { m: -4, s: 2 }, "I apologized to a wrong man chased near {emp}."],
        ["Threaten him to be sure", { s: -2, w: 2 }, "I threatened a man I wrongly chased near {emp}.", 0.3, { s: -3, fire: 1 }, "Threatening the wrong man brought trouble near {emp}."],
        ["Quietly leave town", { w: 1, h: -1 }, "I left town after a false tip near {emp}."],
      ],
    },
    {
      t: "Wounded Quarry", s: "candle",
      d: "You catch your quarry near {emp} with a bad leg wound; the reward may be reduced.",
      c: [
        ["Bind the wound and collect less", { m: 8, s: 2, w: 2 }, "I bound a quarry’s wound and collected reduced pay near {emp}."],
        ["Drag him in as is", { m: 14, s: -2, h: -2 }, "I dragged in a wounded quarry near {emp}."],
        ["Let him go for a promise", { m: -10, s: 1 }, "I let a wounded quarry go for a promise near {emp}.", 0.3, { m: 4, hit: 1 }, "The promise failed and trouble found me near {emp}."],
      ],
    },
    {
      t: "Sheriff’s Claim", s: "envelope",
      d: "The sheriff at {emp} says he had the warrant first and wants the reward split.",
      c: [
        ["Split the reward", { m: 6, s: 2 }, "I split a bounty reward with the sheriff near {emp}."],
        ["Show your papers firmly", { s: 1, w: 2 }, "I showed my warrant papers to the sheriff near {emp}.", 0.5, { m: 12, s: 1 }, "My papers won the full reward near {emp}."],
        ["Give it up to avoid trouble", { m: -8, s: -1 }, "I gave up a bounty claim to the sheriff near {emp}."],
      ],
    },
    {
      t: "Campfire Ambush", s: "whiskey-bottle",      d: "Friends of your quarry wait near {emp}; you smell cooking before you see them.",
      c: [
        ["Circle wide and approach at dawn", { w: 3, he: -2 }, "I circled an ambush camp near {emp}.", 0.6, { m: 10, s: 1 }, "I took the quarry by surprise near {emp}."],
        ["Ride in ready to shoot", { w: 4, hit: 1, h: -3 }, "I rode into an ambush ready near {emp}."],
        ["Withdraw and track another day", { w: -2, h: 1 }, "I withdrew from an ambush camp near {emp}."],
      ],
    },
    {
      t: "Sympathetic Town", s: "envelope",
      d: "The town near {emp} hides your quarry and glares at strangers asking questions.",
      c: [
        ["Offer coin for information", { m: -6, s: -1 }, "I offered coin for information in a hostile town near {emp}.", 0.4, { m: 8, s: 1 }, "Someone took coin and gave a lead near {emp}."],
        ["Watch the roads at night", { w: 4, he: -3, h: -2 }, "I watched roads at night in a hostile town near {emp}."],
        ["Leave and search elsewhere", { w: -1, m: -2 }, "I left a sympathetic town to search elsewhere near {emp}."],
      ],
    },
    {
      t: "Outlaw’s Family", s: "candle",
      d: "The quarry’s family near {emp} begs you not to take them; children cling to them.",
      c: [
        ["Take them anyway", { m: 12, s: -2, h: -2 }, "I took my quarry despite their family near {emp}."],
        ["Delay and warn them to flee", { m: -12, s: 2 }, "I warned a quarry’s family before leaving near {emp}.", 0.5, { s: 3, h: 1 }, "The family fled before I could return near {emp}."],
        ["Negotiate a surrender for less", { m: 6, s: 1 }, "I negotiated a surrender for reduced pay near {emp}."],
      ],
    },
  ]);

  put("Cave Miner", [
    {
      t: "Tunnel Flood", s: "candle",
      d: "Water pours into a tunnel at {emp} after heavy rain; pumps cannot keep up.",
      c: [
        ["Dig a drain channel", { w: 5, he: -4, h: -2 }, "I dug a drain channel during a tunnel flood at {emp}."],
        ["Abandon the tunnel", { w: -2, m: -10 }, "I abandoned a flooded tunnel at {emp}."],
        ["Work the pump in shifts", { w: 4, he: -3, m: 4 }, "I worked pumps in shifts during a flood at {emp}.", 0.5, { m: 8, w: 3 }, "Pump shifts saved a tunnel at {emp}."],
      ],
    },
    {
      t: "Weak Ceiling", s: "pickaxe",
      d: "The ceiling creaks in a vein at {emp}; timber is in short supply.",
      c: [
        ["Prop it with spare timber", { w: 3, m: -4 }, "I propped a weak ceiling with spare timber at {emp}."],
        ["Mine fast and leave", { w: 4, he: -3, m: 6 }, "I mined fast under a weak ceiling at {emp}.", 0.25, { hit: 1, h: -5, m: -15 }, "A ceiling gave way under me at {emp}."],
        ["Send word to the foreman", { s: 1, w: 1 }, "I reported a weak ceiling to the foreman at {emp}.", 0.6, { w: 2, s: 2 }, "Timber arrived for a weak ceiling at {emp}."],
      ],
    },
    {
      t: "Bad Air", s: "candle",
      d: "The air grows foul in a deep drift at {emp}; lamps burn low and heads ache.",
      c: [
        ["Dig for better ventilation", { w: 5, he: -4, h: -2 }, "I dug ventilation during bad air at {emp}."],
        ["Withdraw to fresh air", { w: -3, m: -6 }, "I withdrew from bad air at {emp}."],
        ["Work short shifts only", { w: -2, h: 1, m: -4 }, "I used short shifts in bad air at {emp}."],
      ],
    },
    {
      t: "Claim Jumped", s: "envelope",
      d: "Rivals are working your marked vein near {emp} while you were above ground.",
      c: [
        ["Confront them with markers", { w: 2, hit: 1, s: 1 }, "I confronted claim jumpers at {emp}.", 0.45, { m: 6, s: 2 }, "Markers proved my claim at {emp}."],
        ["File a complaint", { s: 2, w: 2 }, "I filed a complaint over a jumped claim at {emp}.", 0.5, { m: 10, s: 2 }, "The complaint restored my claim at {emp}."],
        ["Find another vein", { w: 3, m: -4 }, "I found another vein after a jumped claim at {emp}."],
      ],
    },
    {
      t: "Quartz Too Hard", s: "pickaxe",
      d: "The quartz at {emp} dulls picks fast and yields little color.",
      c: [
        ["Forge sharper edges nightly", { w: 4, he: -2, m: -4 }, "I sharpened picks nightly for hard quartz at {emp}."],
        ["Blast with care if allowed", { m: -8, w: 3 }, "I used careful blasting on hard quartz at {emp}.", 0.4, { m: 12, w: 4 }, "Careful blasting opened hard quartz at {emp}."],
        ["Move to softer ground", { w: 2, m: -6 }, "I moved from hard quartz ground at {emp}."],
      ],
    },
    {
      t: "Find of Color", s: "coin",
      d: "You strike a promising pocket in {emp}; partners argue how to divide it.",
      c: [
        ["Divide by the old agreement", { s: 2, m: 10 }, "I divided a find by agreement at {emp}."],
        ["Demand a larger share", { s: -2, m: 14 }, "I demanded a larger share of a find at {emp}.", 0.4, { s: -3, m: 4 }, "My share demand caused a split at {emp}."],
        ["Buy out a partner", { m: -20, s: 1 }, "I bought out a partner in a cave find at {emp}.", 0.5, { m: 30, s: 2 }, "Buying out paid off in a cave find at {emp}."],
      ],
    },
  ]);

})();
