/* Job events for the industrial and early-modern trades (roughly 1880-1960).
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

  put("Streetcar Conductor", [
    {
      t: "A Dime Short", s: "coin", p: "cust",
      d: "{first} climbs aboard at {emp} a dime short of the fare, and the whole car is watching.",
      c: [
        ["Wave the difference and keep the car moving", { m: -3, h: 2, w: 1 }, "I waved {first} aboard a dime short on my car at {emp}."],
        ["Put {him} off at the next corner", { h: -2, r: 1, w: 2 }, "I put {first} off the car at the next corner for short fare.", 0.5, { r: -2, h: -4 }, "{first} made a scene at {emp} and the company heard about it."],
        ["Write it up as a company loss", { w: 3, h: -1, r: -1 }, "I wrote {first}'s short fare up as a company loss at {emp}.", 0.4, { w: -2, h: -3 }, "My fare book was checked at {emp} and the missing dime came out of my pay."],
      ],
    },
    {
      t: "The Horse Goes Down", s: "carnival-horse",
      d: "Halfway down the line at {emp} the old mare drops in the traces and will not get up.",
      c: [
        ["Help the driver get her on her feet", { he: -5, w: 2, h: 2 }, "I helped haul a downed streetcar horse onto her feet at {emp}.", 0.6, { he: -8, h: -4, w: -2 }, "The downed horse at {emp} kicked me before she came up."],
        ["Flag a spare car and keep the fares coming", { w: 5, h: -2, r: -1 }, "I flagged a spare car at {emp} and kept the fares coming."],
        ["Walk the passengers to the next stop", { w: -3, h: 3, r: 2 }, "I walked a full car of passengers to the next stop at {emp}."],
      ],
    },
    {
      t: "Sleet on the Pole", s: "snowflake",
      d: "The trolley pole jumps the wire in the sleet, and the car at {emp} sits dark with thirty impatient passengers.",
      c: [
        ["Climb up and set the pole yourself", { he: -6, w: 4, s: 2 }, "I climbed up and set the trolley pole in the sleet at {emp}.", 0.5, { he: -9, h: -5 }, "I slipped off the car roof setting a pole in the sleet at {emp}."],
        ["Wait for the line crew to come out", { w: -5, h: 3 }, "I waited with a dead car at {emp} until the line crew came."],
        ["Walk the car back to the last switch", { w: 1, he: -2, s: 1 }, "I walked the car back to the last switch at {emp} to pick up the wire."],
      ],
    },
    {
      t: "Packed to the Steps", s: "tram",
      d: "The car at {emp} is packed to the steps and men are hanging off the running board.",
      c: [
        ["Refuse to take on another soul", { h: 3, r: 2, w: 1 }, "I refused to load another passenger on an overloaded car at {emp}."],
        ["Pack them in and take the fares", { m: 8, w: 3, h: -3 }, "I packed the car past its steps and took every fare at {emp}.", 0.4, { h: -6, r: -2 }, "The overloaded car at {emp} lurched hard and I was blamed for it."],
        ["Run express past the side stops", { w: 2, r: -1, h: 1 }, "I ran the overloaded car express past the side stops at {emp}."],
      ],
    },
    {
      t: "The Men Walk Out", s: "raised-fist",
      d: "The motormen at {emp} walk out for shorter hours, and the company wants your car running by noon.",
      c: [
        ["Stay out with the men", { r: 3, w: -5, h: 3 }, "I stayed out with the striking car men at {emp}."],
        ["Keep the car running through it", { m: 12, w: 5, h: -3, r: -2 }, "I kept a car running through the strike at {emp}.", 0.4, { hit: -6, w: -2, r: -3 }, "I ran a car through the strike at {emp} and took a brick through the window for it."],
        ["Report sick and stay off the rails", { h: 2, r: -1, w: -1 }, "I reported sick and stayed off the car during the strike at {emp}."],
      ],
    },
    {
      t: "Four Minutes Late", s: "alarm-clock",
      d: "You are four minutes late turning the car at {emp}, and the inspector is on the corner with his watch open.",
      c: [
        ["Run the car hot to catch up", { w: 4, he: -3, h: -1 }, "I ran the car hot to make up time at {emp}.", 0.45, { he: -6, r: -2, m: -5 }, "I ran the car hot at {emp} and jolted a standing passenger off his feet."],
        ["Take the mark on your record", { m: -8, w: -2, h: 2 }, "I took a late mark on my record at {emp} rather than race the schedule."],
        ["Blame the traffic and argue it out", { s: 1, r: 1 }, "I argued the traffic delay with the inspector at {emp}.", 0.5, { m: -5, r: -3 }, "The inspector at {emp} did not care about the traffic and marked me down."],
      ],
    },
  ]);

  put("Electrician", [
    {
      t: "Live Wire on the Floor", s: "thunderbolt",
      d: "A live wire swings loose beside your hand at {emp}, and the smell of singed hair fills the room.",
      c: [
        ["Shut the main first, then go back", { w: -2, h: 3, s: 1 }, "I shut the main before going back to a live wire at {emp}."],
        ["Knock it clear with a dry broom handle", { s: 2, he: -2, w: 3 }, "I knocked a live wire clear with a broom handle at {emp}.", 0.6, { he: -8, h: -4 }, "The broom handle went wet and the wire at {emp} threw me into the wall."],
        ["Grab it before it hits the floor", { he: -8, h: -5, m: 8 }, "I grabbed a live wire at {emp} and got thrown across the room.", 0.35, { he: -10, h: -10 }, "The live wire at {emp} put me on my back for a week."],
      ],
    },
    {
      t: "Alternating or Direct", s: "plasma-ball",
      d: "A householder at {emp} wants his new house wired, and the two companies are at war over alternating and direct current.",
      c: [
        ["Wire it for alternating current", { s: 3, w: 4, m: 16 }, "I wired a house at {emp} for alternating current.", 0.55, { m: -14, r: -3 }, "The alternating current job at {emp} was condemned by the direct current men."],
        ["Stay with direct current and the old company", { m: 6, w: 1, l: 1 }, "I kept a house at {emp} wired for direct current."],
        ["Wire for both and let the owner choose", { s: 2, w: 2, he: -3 }, "I wired a house at {emp} for both currents and worked double."],
      ],
    },
    {
      t: "Fire in the Fuse Box", s: "fire",
      d: "A fuse box at {emp} spits flame up the wallpaper and the family is running for water.",
      c: [
        ["Kill the power and smother it", { s: 2, h: 2, w: 2 }, "I killed the power and smothered a fuse box fire at {emp}."],
        ["Drop the main and let the house go dark", { w: -2, h: 3 }, "I dropped the main and left a burning house dark at {emp} until the fire was out."],
        ["Cut the service wires with your pliers", { he: -3, w: 4, s: 1 }, "I cut the service wires to stop a fuse box fire at {emp}."],
      ],
    },
    {
      t: "Two in the Morning", s: "light-bulb", p: "cust",
      d: "{first} telephones at two in the morning: the lights in the big house have failed and the dinner guests are still at the table.",
      c: [
        ["Dress and go at once", { w: 5, he: -4, m: 12, r: 2 }, "I went out at two in the morning to fix {first}'s lights."],
        ["Tell {him} it can wait for daylight", { h: 4, r: -2, w: -2 }, "I told {first} the lights could wait until morning."],
        ["Send a boy with a lantern and go after breakfast", { m: 5, w: 1, r: -1 }, "I sent a boy ahead to {first}'s house and went after breakfast."],
      ],
    },
    {
      t: "The Contractor's Shortcut", s: "battery",
      d: "The contractor at {emp} wants the wires run bare through the joists with no porcelain tubes, and he pays by the day.",
      c: [
        ["Refuse the shortcut", { r: 3, w: -3, h: 2 }, "I refused to run wiring without tubes at {emp}."],
        ["Do it his way and note it on the bill", { m: 20, w: 4, r: -2 }, "I ran wiring without tubes at {emp} and noted it on the bill.", 0.4, { m: -10, r: -4, h: -3 }, "The untubed wiring at {emp} scorched a joist and my name was on the bill."],
        ["Buy the tubes out of your own wages", { m: -12, w: 2, s: 1 }, "I bought the porcelain tubes myself to do {emp} right."],
      ],
    },
    {
      t: "The Apprentice's Screwdriver", s: "electric-plug", p: "cw",
      d: "{first}, the new apprentice at {emp}, has crossed two wires in a live panel and is standing there holding a screwdriver.",
      c: [
        ["Pull {him} back and finish the panel yourself", { he: -2, w: 3, h: 2, r: 1 }, "I pulled {first} away from a live panel at {emp} and finished the job myself."],
        ["Talk {him} through it from across the room", { s: 3, w: 2 }, "I talked {first} through a live panel at {emp} from across the room.", 0.55, { he: -5, w: -2 }, "I talked {first} through a live panel at {emp} and it went wrong anyway."],
        ["Send {him} home and report the crossed wires", { w: -2, r: 1, h: 1 }, "I sent {first} home from {emp} and reported the crossed wires."],
      ],
    },
  ]);

  put("Lineman", [
    {
      t: "The Pole Gives", s: "rescue-helmet",
      d: "The pole at {emp} shifts in soft ground while you are thirty feet up with both spikes set.",
      c: [
        ["Ride it down and roll clear", { he: -4, w: 2, s: 2 }, "I rode a leaning pole down at {emp} and rolled clear.", 0.6, { he: -9, h: -6 }, "The pole at {emp} went over with me still on it."],
        ["Kick free and catch the brace arm", { s: 3, he: -2 }, "I kicked free of a shifting pole at {emp} and caught the brace arm.", 0.5, { he: -10, h: -8 }, "I missed the brace arm when the pole at {emp} shifted."],
        ["Hug the pole and shout for the ground man", { h: -2, w: -2, he: -2 }, "I hugged a leaning pole at {emp} until the ground man braced it."],
      ],
    },
    {
      t: "Six Spans Down", s: "cloud-thunder",
      d: "The storm takes down six spans outside {emp}, and the company wants the line live again before dark.",
      c: [
        ["Climb in the wind and splice it", { m: 18, he: -6, w: 5, s: 2 }, "I climbed in the wind after the storm and spliced the line at {emp}.", 0.5, { he: -10, h: -6, m: 8 }, "The wind took me off a wet pole at {emp} and I finished the splice sitting down."],
        ["Wait for the wind to drop", { w: -4, h: 4, he: 2 }, "I waited out the wind before splicing the line at {emp}."],
        ["Patch only the houses that called in", { w: 2, m: 6, r: -1 }, "I patched only the called-in houses after the storm at {emp}."],
      ],
    },
    {
      t: "The Line That Was Not Dead", s: "street-light",
      d: "The wire at {emp} is supposed to be dead, but your tester glows when you touch the lead.",
      c: [
        ["Trust the tester and ground the line", { w: -2, h: 4, s: 2 }, "I grounded a line the company swore was dead at {emp}."],
        ["Trust the office and take the tap", { he: -9, h: -5, w: 4 }, "I took a tap off a line the office called dead at {emp}.", 0.3, { he: -10, h: -10, m: -5 }, "A line the office called dead at {emp} put me in bed for a week."],
        ["Refuse until it is opened at the switch", { r: 2, w: -3, h: 2 }, "I refused to work a line until it was opened at the switch at {emp}."],
      ],
    },
    {
      t: "The Tool Bag", s: "warning", p: "cw",
      d: "{first} on the ground crew at {emp} sends a tool bag up before you have belted off.",
      c: [
        ["Catch it and belt off after", { he: -3, w: 2, h: -1 }, "I caught a tool bag one handed on a pole at {emp}.", 0.6, { he: -7, h: -4 }, "A tool bag from {first} caught me in the shoulder on a pole at {emp}."],
        ["Let it fall and dress {him} down", { h: -2, r: 1, w: 1 }, "I let a tool bag fall and dressed down {first} from the pole at {emp}."],
        ["Come down and teach {him} the proper knot", { w: -2, he: 2, r: 1, s: 2 }, "I came down to teach {first} the proper way to send up a bag at {emp}."],
      ],
    },
    {
      t: "A Man Hanging", s: "ambulance",
      d: "A lineman hangs limp from his belt at {emp}, and the wire he touched is still live.",
      c: [
        ["Go up after him anyway", { he: -6, w: 5, r: 3, s: 2 }, "I went up a live pole at {emp} to cut down a hanging lineman.", 0.5, { he: -10, hit: -5 }, "I went up after a hanging man at {emp} and the same wire took me too."],
        ["Cut the power first, then climb", { w: -2, h: 3, r: 2 }, "I cut the power before climbing to a hurt lineman at {emp}."],
        ["Send for the doctor and wait below", { h: 2, r: -2, w: -1 }, "I sent for the doctor and waited below while a man hung at {emp}."],
      ],
    },
    {
      t: "Frozen Crossarm", s: "snowflake",
      d: "Your gloves are soaked through and the ice on the crossarm at {emp} will not let go of the wire.",
      c: [
        ["Work on with bare fingers", { w: 4, he: -6, m: 6 }, "I worked a frozen line at {emp} with bare fingers."],
        ["Warm up in the truck and lose the light", { he: 3, w: -3 }, "I warmed up in the truck and lost the daylight at {emp}."],
        ["Wrap the wire in your shirt and pull", { he: -2, s: 2, w: 1 }, "I wrapped an iced wire in my shirt and pulled it free at {emp}."],
      ],
    },
  ]);

  put("Steelworker", [
    {
      t: "The Tap", s: "fire",
      d: "The open hearth at {emp} is tapped, and the heat rolls off the ladle hard enough to curl your cap.",
      c: [
        ["Stay on the ladle and keep the pour steady", { w: 6, he: -5, m: 8 }, "I held the pour steady on a tapped hearth at {emp}."],
        ["Step back to the water barrel", { he: 3, w: -4, h: 1 }, "I stepped back to the water barrel during a tap at {emp}."],
        ["Swap places with a man who has twenty years", { r: 1, w: -2, he: 2 }, "I swapped places with an old hand during a tap at {emp}."],
      ],
    },
    {
      t: "Second Twelve-Hour Turn", s: "clock",
      d: "It is the second twelve-hour turn in a row at {emp}, and the whistle for the next heat has already blown.",
      c: [
        ["Take the turn and the overtime", { m: 14, w: 5, he: -6, h: -2 }, "I took a second twelve-hour turn for the overtime at {emp}."],
        ["Ask the boss for a relief man", { r: -1, w: -2, h: 2 }, "I asked for a relief man on a double turn at {emp}.", 0.4, { w: -4, h: -4 }, "I asked for relief on a double turn at {emp} and was told to keep up or go home."],
        ["Work slow and let the heat wait", { he: 2, w: -4, m: -4 }, "I worked slow and let a heat wait on a double turn at {emp}."],
      ],
    },
    {
      t: "The Walkout", s: "raised-fist",
      d: "The men at {emp} vote to strike for the eight-hour day and union recognition, and the company is already hiring guards.",
      c: [
        ["Walk out with the men", { r: 3, w: -6, h: 2 }, "I walked out with the men at {emp} for the eight-hour day."],
        ["Stay in and keep the furnace hot", { m: 15, w: 4, r: -3 }, "I stayed in and kept the furnace hot through the strike at {emp}.", 0.4, { hit: -7, r: -4 }, "I stayed in through the strike at {emp} and got a rock across the shoulder at the gate."],
        ["Take the union's side but keep your badge", { s: 2, r: 1, w: -1 }, "I took the union's side quietly and kept my badge at {emp}."],
      ],
    },
    {
      t: "Molten Spill", s: "blood",
      d: "A ladle tips at {emp} and a sheet of molten metal runs across the floor toward the men.",
      c: [
        ["Shout and shove the nearest man clear", { r: 3, he: -4, w: 2 }, "I shoved a man clear of a molten spill at {emp}.", 0.6, { he: -8, hit: -4 }, "I got a boot full of molten spill dragging a man clear at {emp}."],
        ["Run for the sand box", { he: -2, s: 2, w: 1 }, "I ran for the sand box while a spill crossed the floor at {emp}."],
        ["Break for the door and let it run", { h: -3, he: 2, r: -2 }, "I broke for the door and let a spill run across {emp}."],
      ],
    },
    {
      t: "Paid in Scrip", s: "receipt",
      d: "Payday at {emp} comes in company scrip again, good only at the company store where the prices are high.",
      c: [
        ["Take the scrip and buy on credit", { m: -12, w: 2, h: -1 }, "I took my pay in scrip and bought on credit at {emp}."],
        ["Demand coin and risk the foreman's temper", { m: 10, r: 1, w: -3 }, "I demanded coin for my pay at {emp}.", 0.45, { m: -5, w: -4, r: -2 }, "I demanded coin at {emp} and the foreman found work for me in the worst corner of the mill."],
        ["Trade the scrip at a discount for cash", { m: -20, w: 1, s: 1 }, "I sold my scrip at a discount to get real money at {emp}."],
      ],
    },
    {
      t: "The Rolls Jam", s: "gear",
      d: "The rolls at {emp} jam and the millwright is two hours away, and every minute down comes off the crew's bonus.",
      c: [
        ["Try to free it with a bar", { s: 3, w: 4, he: -3 }, "I tried to free a jammed roll with a bar at {emp}.", 0.5, { he: -8, hit: -4 }, "The bar kicked back off a jammed roll at {emp} and caught my ribs."],
        ["Shut the mill down and wait", { w: -5, h: 3, m: -5 }, "I shut the mill down and waited for the millwright at {emp}."],
        ["Climb in and clear it by hand", { m: 12, he: -5, w: 3 }, "I climbed into the rolls and cleared the jam by hand at {emp}.", 0.45, { he: -10, hit: -5, w: -3 }, "The rolls at {emp} took my glove and a strip of my forearm."],
      ],
    },
  ]);
  put("Plumber", [
    {
      t: "A Pipe Frozen Solid", s: "snowflake",
      d: "The pipe at {emp} is frozen in the wall, and the lady of the house wants water before her guests arrive.",
      c: [
        ["Thaw it with a torch through the wall", { w: 2, he: -3, m: 8 }, "I thawed a frozen pipe with a torch at {emp}.", 0.55, { m: -10, h: -3 }, "I thawed a frozen pipe at {emp} and scorched the lath behind the plaster."],
        ["Open the wall and replace the run", { m: 20, w: 3, he: -2 }, "I opened a wall and replaced a frozen run of pipe at {emp}."],
        ["Wait for a thaw and lend them buckets", { w: -2, h: 2, r: 1 }, "I left buckets and waited for the thaw at {emp}."],
      ],
    },
    {
      t: "Lead in the Supply", s: "drop",
      d: "The service line at {emp} is lead from the street main, and the children in the house have been sick all winter.",
      c: [
        ["Tell the owner the lead must come out", { r: 2, w: -1, h: 2 }, "I told the owner at {emp} that the lead service line had to come out."],
        ["Replace it with lead pipe and say nothing", { m: 12, w: 3, h: -2 }, "I replaced a lead service line with more lead at {emp}.", 0.5, { m: -15, r: -2 }, "The lead line I put in at {emp} came back on me when the family got sicker."],
        ["Fit a filter and take the money", { m: 6, w: 1, s: 1 }, "I fitted a filter on a lead service line at {emp}."],
      ],
    },
    {
      t: "The Marble Bathroom", s: "bathtub", p: "cust",
      d: "{first} wants a bathroom fitted in marble before a dinner party, and the pipes must go through a finished ceiling.",
      c: [
        ["Work overnight and cut the ceiling", { m: 22, he: -5, w: 4 }, "I worked overnight cutting a finished ceiling for {first}'s bathroom."],
        ["Tell {him} the ceiling has to come down", { r: 2, h: 2, m: 5 }, "I told {first} the ceiling had to come down before the pipes went in."],
        ["Run the pipes outside and box them in", { m: 12, w: 2, s: 1 }, "I ran {first}'s bathroom pipes outside and boxed them in."],
      ],
    },
    {
      t: "The Sewer Comes Back", s: "toilet",
      d: "The cellar drain at {emp} backs up into the scullery, and the smell has the whole household on the front step.",
      c: [
        ["Go down and rod it out", { w: 5, he: -4, m: 10 }, "I went down and rodded out a backed-up cellar drain at {emp}."],
        ["Wait for the city gang", { w: -4, h: 2, r: -1 }, "I waited for the city gang before touching the drain at {emp}."],
        ["Charge for a full new drain run", { m: 18, w: 2, r: -2 }, "I sold a full new drain run at {emp} instead of a rodding.", 0.5, { m: -8, r: -3 }, "The new drain I sold at {emp} was one the owner did not need and he said so around town."],
      ],
    },
    {
      t: "Tools Gone", s: "toolbox",
      d: "Someone has walked off with your pipe dies and your good wrench from the job at {emp}.",
      c: [
        ["Replace them out of your own pocket", { m: -18, w: 2, s: 2 }, "I replaced my stolen tools out of my own pocket at {emp}."],
        ["Borrow from the boss and owe him", { m: 6, w: -2, h: 1 }, "I borrowed tools from the boss and owed him a favor at {emp}."],
        ["Work the day with borrowed hand tools", { w: -4, he: -2, s: 1 }, "I worked a full day with borrowed hand tools at {emp}."],
      ],
    },
    {
      t: "Gas in the Cellar", s: "warning",
      d: "A gas fitting at {emp} is leaking, and the whole cellar smells like a match about to be struck.",
      c: [
        ["Get everyone out and shut the meter", { r: 3, h: 2, w: 1 }, "I cleared the house and shut the meter on a gas leak at {emp}."],
        ["Find the joint and tighten it fast", { s: 3, w: 4, he: -3 }, "I found and tightened a leaking gas joint at {emp}.", 0.5, { he: -7, hit: -5 }, "The leaking gas joint at {emp} caught when I put my lamp down."],
        ["Blame the last man and walk away", { h: 1, r: -2, w: -1 }, "I blamed the last man for the gas leak at {emp} and walked away."],
      ],
    },
  ]);

  put("Nurse", [
    {
      t: "The Flu Ward", s: "face-mask",
      d: "The influenza ward at {emp} has more patients than beds, and the nurse on the night shift has not come in.",
      c: [
        ["Tie on a mask and take the shift", { w: 5, he: -6, r: 3 }, "I tied on a mask and took an extra influenza shift at {emp}.", 0.4, { he: -9, h: -5 }, "The influenza ward at {emp} put me in a bed of my own."],
        ["Send word that the ward needs a doctor", { h: 2, w: -2, r: 1 }, "I sent word that the influenza ward at {emp} needed a doctor."],
        ["Take only the patients you can save", { s: 2, h: -2, w: 2 }, "I sorted the influenza ward at {emp} by who could still be saved."],
      ],
    },
    {
      t: "New Boys Off the Train", s: "ambulance",
      d: "A train of wounded men arrives at {emp} at night, and the surgeon is still at the other hospital.",
      c: [
        ["Start dressing wounds yourself", { w: 4, he: -3, s: 3, r: 2 }, "I started dressing wounds before the surgeon reached {emp}.", 0.6, { w: -3, h: -3 }, "I dressed wounds before the surgeon came at {emp} and was told to stay in my place."],
        ["Hold the worst ones for the surgeon", { h: 2, r: -1, w: -2 }, "I held the worst cases for the surgeon at {emp}."],
        ["Send the walking cases on to the depot", { w: 2, h: 1, r: 1 }, "I sent the walking wounded on to the depot from {emp}."],
      ],
    },
    {
      t: "Twenty Hours Awake", s: "zzz",
      d: "You have been on your feet at {emp} since before dawn, and the night tray of medicines still has to be given.",
      c: [
        ["Stay and finish the round", { w: 4, he: -5, h: -1 }, "I finished a medicine round after twenty hours awake at {emp}.", 0.45, { he: -8, h: -4 }, "I finished the round half asleep at {emp} and had to check every dose twice."],
        ["Hand the tray to the night girl and sleep", { he: 4, r: -1, w: -2 }, "I handed the night tray to the night girl and slept at {emp}."],
        ["Drink coffee and take the next ward too", { m: 8, he: -6, w: 3 }, "I took a second ward on coffee after twenty hours at {emp}."],
      ],
    },
    {
      t: "The Doctor Is Wrong", s: "stethoscope",
      d: "The doctor at {emp} orders a dose you know is too strong for a child, and he is already at the door.",
      c: [
        ["Say it in front of the family", { r: 2, h: 2, w: -3 }, "I spoke up in front of the family about a dose at {emp}."],
        ["Halve the dose and say nothing", { s: 3, r: -1, h: 1 }, "I halved a dose I thought too strong and said nothing at {emp}.", 0.4, { r: -3, w: -3 }, "The doctor found the dose cut at {emp} and had me spoken to."],
        ["Wait and ask him outside the room", { w: 1, h: 1, r: 1 }, "I asked the doctor outside the room about a dose at {emp}."],
      ],
    },
    {
      t: "Private Duty", s: "money-bag", p: "cust",
      d: "{first} wants a nurse in the house for a month, and the family pays better than the hospital ever will.",
      c: [
        ["Take the private case", { m: 45, w: 2, he: -2, r: 1 }, "I took a private nursing case in {first}'s house."],
        ["Stay with the hospital ward", { m: -20, r: 2, h: 2 }, "I turned down {first}'s private case and stayed on the ward."],
        ["Take it and send your wages back to the ward", { m: 20, r: 3, he: -3 }, "I took {first}'s case and sent part of my wages back to the ward."],
      ],
    },
    {
      t: "The Laudanum Bottle", s: "prescription-bottle",
      d: "The laudanum at {emp} would quiet the screaming man in the last bed, and the rules say no without the doctor.",
      c: [
        ["Give it and quiet him", { h: 1, s: 2, w: -2 }, "I gave laudanum without the doctor's word at {emp}.", 0.45, { r: -3, h: -3 }, "The laudanum I gave at {emp} was written up as my doing and not the doctor's."],
        ["Sit with him until the doctor comes", { he: -4, r: 2, h: 2 }, "I sat with a screaming man until the doctor came at {emp}."],
        ["Ask the family to hold him down", { w: 1, h: 1 }, "I asked the family to hold a man down while I waited for word at {emp}."],
      ],
    },
  ]);

  put("Photographer", [
    {
      t: "Flash Powder", s: "bang",
      d: "You pour the flash powder for a society portrait at {emp}, and the tray is closer to your face than you like.",
      c: [
        ["Light it and take the plate", { w: 4, s: 2, he: -4 }, "I lit the flash powder for a portrait at {emp}.", 0.55, { he: -8, h: -4 }, "The flash at {emp} went off in my face and I saw spots for an hour."],
        ["Move the tray further and use more powder", { s: 3, m: 4, he: -2 }, "I moved the flash tray back and used more powder at {emp}."],
        ["Ask for the north light and skip the flash", { he: 3, w: -2, m: -6 }, "I talked a sitter at {emp} into a long north light exposure instead of flash."],
      ],
    },
    {
      t: "The Plate Cracks", s: "camera",
      d: "The plate from the morning sitting at {emp} has a hairline crack across the sitter's face.",
      c: [
        ["Retouch the print by hand", { s: 3, w: 3, he: -2 }, "I retouched a cracked plate by hand at {emp}."],
        ["Call the sitter back and shoot again", { m: -8, w: 2, r: 2 }, "I called a sitter back for a second sitting at {emp} at my own cost."],
        ["Sell the print as it is", { m: 6, r: -2, h: -1 }, "I sold a cracked plate print at {emp} and hoped nobody looked close.", 0.5, { m: -12, r: -3 }, "The cracked portrait I sold at {emp} came back with the sitter's brother and a bad temper."],
      ],
    },
    {
      t: "The Child Will Not Sit", s: "camera-no-flash", p: "cust",
      d: "{first} has brought a child to {emp} for a portrait, and the child has been screaming for twenty minutes.",
      c: [
        ["Wait the child out with a toy and a long exposure", { w: 3, he: -3, r: 2 }, "I waited out a screaming child for a portrait at {emp}."],
        ["Shoot the child asleep in {his} mother's arms", { s: 3, m: 4, w: 1 }, "I shot {first}'s child asleep in his mother's arms at {emp}."],
        ["Charge for the wasted plates and send them home", { m: 5, r: -2, h: -1 }, "I charged {first} for wasted plates at {emp} and sent the family home."],
      ],
    },
    {
      t: "Fog in the Darkroom", s: "photography-darkroom",
      d: "Every plate out of the darkroom at {emp} comes up fogged, and a wedding order is due Friday.",
      c: [
        ["Buy fresh chemicals out of your own money", { m: -15, s: 2, r: 2 }, "I bought fresh chemicals out of my own money to save a wedding order at {emp}."],
        ["Print them soft and hope the family likes them", { m: 8, r: -2, w: -1 }, "I printed fogged plates soft and hoped the family at {emp} would not notice.", 0.5, { m: -20, r: -3 }, "The family at {emp} saw the fogged wedding prints and refused to pay."],
        ["Tell the client the truth and re-shoot", { w: -3, r: 3, h: 2 }, "I told a wedding client at {emp} the truth and shot the day again."],
      ],
    },
    {
      t: "The Wedding Fee", s: "money-bag", p: "cust",
      d: "{first} wants the whole wedding covered, albums for both families, and the price named before the church.",
      c: [
        ["Name a high price and hold it", { m: 120, w: 3, r: -1 }, "I named a high price for {first}'s wedding and held to it.", 0.45, { m: -20, r: -2 }, "{first} walked out on my price and took the wedding to another studio."],
        ["Take a lower fee for the introductions", { m: 35, r: 3, w: 1 }, "I took a lower fee from {first} for the wedding and the introductions."],
        ["Offer a cut rate for the prints alone", { m: 55, w: 2, s: 1 }, "I sold {first} prints only at a cut rate from {emp}."],
      ],
    },
    {
      t: "The Roll Film Rival", s: "film-frames",
      d: "A man at {emp} has a little box camera that takes a hundred pictures on a roll, and the sitters are starting to ask for it.",
      c: [
        ["Learn the roll film outfit and sell it", { s: 3, m: 25, w: 3 }, "I learned the roll film outfit and sold it at {emp}."],
        ["Stay with plates and the slow portrait trade", { m: -10, r: 2, h: 2 }, "I stayed with plate cameras and the slow portrait trade at {emp}."],
        ["Keep plates for portraits, rolls for the street", { s: 2, m: 15, w: 2 }, "I kept plates for portraits and a roll outfit for the street at {emp}."],
      ],
    },
  ]);

  put("Newspaper Reporter", [
    {
      t: "The Deadline Bell", s: "clock",
      d: "The city editor at {emp} wants eight hundred words on a fire, and the presses roll in forty minutes.",
      c: [
        ["Write it fast from the telephone", { w: 4, m: 15, s: 2 }, "I wrote eight hundred words on a fire against the deadline at {emp}.", 0.5, { m: -20, w: -3 }, "I wrote the fire story too fast for {emp} and the names were wrong."],
        ["Go to the fire and file late", { w: 2, r: 2, m: -10 }, "I went to the fire and filed late to {emp}."],
        ["Take the office copy and rewrite it", { m: 8, h: -3, r: -1 }, "I rewrote the office copy on a fire for {emp} and made the deadline."],
      ],
    },
    {
      t: "Better Than the Truth", s: "newspaper-front",
      d: "The owner at {emp} wants the murder dressed up with a weeping widow and a scandal the facts do not support.",
      c: [
        ["Write the story the facts allow", { r: 3, w: -2, h: 2 }, "I wrote only what the facts allowed for {emp}.", 0.45, { w: -4, r: -1 }, "I wrote the plain facts for {emp} and the owner cut my column to a paragraph."],
        ["Give him the weeping widow", { m: 30, w: 4, h: -3, r: -2 }, "I gave {emp} the weeping widow and the scandal it wanted."],
        ["Write it straight but hand him a second, softer version", { s: 2, w: 1, m: 10 }, "I handed {emp} a straight story and a softer second version."],
      ],
    },
    {
      t: "The Source Won't Talk", s: "magnifier",
      d: "The clerk at the courthouse who knows about the graft at {emp} will not say a word on the record.",
      c: [
        ["Promise to keep him out of print", { r: 2, w: 1, s: 2 }, "I promised a courthouse clerk at {emp} that he would stay out of print."],
        ["Push him until he gives you a name", { w: 3, m: 10, h: -2 }, "I pushed a clerk at {emp} until he gave me a name.", 0.5, { r: -3, w: -2 }, "I pushed too hard at {emp} and the clerk went to the district attorney instead."],
        ["Find a second source and leave him alone", { w: -2, r: 3, m: 5 }, "I found a second source and left the courthouse clerk at {emp} alone."],
      ],
    },
    {
      t: "The Police Blotter", s: "policeman",
      d: "The sergeant at the station house hands you the blotter at {emp}, and one name on it belongs to a friend of the owner.",
      c: [
        ["Print the name like any other", { r: 3, w: 2, m: -10 }, "I printed the owner's friend's name in the blotter at {emp}."],
        ["Leave the name out", { m: 15, r: -3, h: -2 }, "I left a name out of the blotter at {emp}."],
        ["Hold it a day and check the charge", { s: 2, w: 1, m: 5 }, "I held a blotter name a day to check the charge at {emp}."],
      ],
    },
    {
      t: "A Threat of Libel", s: "gavel", p: "cust",
      d: "{first} sends a lawyer to {emp} with a letter: print one more word about {him} and the paper goes to court.",
      c: [
        ["Stand by the story and your notes", { r: 3, w: 2, m: -25 }, "I stood by my story when {first} threatened the paper with court."],
        ["Print a small retraction and keep your job", { m: 20, h: -3, r: -2 }, "I printed a small retraction for {first} and kept my desk at {emp}."],
        ["Take the letter to the editor and let him decide", { w: 1, h: 1, m: 5 }, "I took {first}'s libel letter to the editor at {emp} and let him carry it."],
      ],
    },
    {
      t: "Scoop by Telephone", s: "telephone",
      d: "A tip comes down the telephone at {emp}: the governor is going to pardon the man everybody wants hanged.",
      c: [
        ["Call every other paper to confirm it", { s: 2, w: 2, m: 20 }, "I worked the telephone to confirm a pardon story for {emp}."],
        ["Write it on one source and beat the town", { m: 40, w: 4, r: -1 }, "I wrote a pardon story on one source and beat the town for {emp}.", 0.45, { m: -35, r: -4 }, "The pardon story I wrote on one source at {emp} was false and the paper paid for it."],
        ["Sit on it until the governor's office calls back", { h: 2, m: -5, r: 1 }, "I sat on a pardon tip until the governor's office called back at {emp}."],
      ],
    },
  ]);

  put("Accountant", [
    {
      t: "The Books Don't Balance", s: "ledger",
      d: "The ledgers at {emp} are eleven dollars apart and the partner wants the books closed tonight.",
      c: [
        ["Go back through every entry until it shows", { w: 4, he: -4, r: 2 }, "I went back through every entry until the books at {emp} balanced.", 0.75, { he: -3, w: -2 }, "I sat up half the night over eleven dollars at {emp} and found nothing."],
        ["Post the difference to a suspense account", { m: 5, w: 3, s: 2 }, "I posted an eleven dollar difference to a suspense account at {emp}."],
        ["Tell the partner the books are wrong", { r: 2, w: -3, m: -10 }, "I told the partner at {emp} that the books were wrong and would not close."],
      ],
    },
    {
      t: "The Auditor Calls", s: "balance-scale",
      d: "An auditor is coming to {emp} on Monday, and half the firm's receipts have never been entered in the journal.",
      c: [
        ["Work the weekend and enter them all", { m: 40, he: -5, w: 4 }, "I worked the weekend entering receipts before the auditor came to {emp}."],
        ["Reconstruct the receipts from the bank stubs", { s: 3, m: 25, w: 2 }, "I rebuilt the receipt book from bank stubs before the audit at {emp}.", 0.5, { m: -50, r: -3 }, "The receipts I rebuilt for {emp} did not satisfy the auditor and the firm paid a fine."],
        ["Let the auditor find it and take the blame", { m: -60, h: -3, r: -2 }, "I let the auditor find the missing receipts at {emp} and took the blame."],
      ],
    },
    {
      t: "A Second Set of Books", s: "index-cards", p: "cust",
      d: "{first} wants a second set of books kept for the tax man, and pays well for the discretion.",
      c: [
        ["Keep the second set", { m: 150, w: 4, r: -3 }, "I kept a second set of books for {first}.", 0.4, { m: -150, r: -4, h: -4 }, "The second set of books I kept for {first} was found and it cost me the fine."],
        ["Refuse and offer to clean up the real books", { m: 30, r: 3, h: 2 }, "I refused {first}'s second set of books and offered to straighten the real ones."],
        ["Keep one honest set and lose the client", { m: -60, r: 2, h: 2 }, "I kept one honest set of books and lost {first} as a client."],
      ],
    },
    {
      t: "Tax Season", s: "calendar",
      d: "It is the middle of March and every client at {emp} wants his return done before the fifteenth.",
      c: [
        ["Take every return and work the nights", { m: 200, he: -6, w: 5 }, "I took every return at {emp} and worked the nights before the fifteenth.", 0.6, { m: -60, h: -4 }, "I took too many returns at {emp} and one went in late with a penalty."],
        ["Turn away the latecomers", { m: 60, w: -3, h: 2 }, "I turned away the latecomers at {emp} and kept the work clean."],
        ["Rush the easy ones and farm out the hard ones", { m: 110, w: 2, s: 2 }, "I rushed the easy returns and farmed out the hard ones at {emp}."],
      ],
    },
    {
      t: "The Missing Deposit", s: "bank",
      d: "A deposit of two hundred dollars at {emp} never reached the bank, and the clerk who carried it has vanished.",
      c: [
        ["Report it to the police at once", { r: 3, m: -40, w: 1 }, "I reported a missing deposit at {emp} to the police at once."],
        ["Cover it from the firm's cash and say nothing", { m: -60, r: 1, s: 2 }, "I covered a missing deposit at {emp} from the firm's cash and said nothing.", 0.45, { m: -100, r: -3 }, "The missing deposit I covered at {emp} turned up in the audit anyway."],
        ["Trace the clerk yourself before you report it", { w: 3, s: 2, he: -2 }, "I traced a missing deposit clerk myself before reporting it at {emp}.", 0.55, { m: -50, w: -2 }, "I chased a missing clerk all over town and lost the deposit for good at {emp}."],
      ],
    },
    {
      t: "The Panic of the Market", s: "chart-down",
      d: "The market has broken and the clients at {emp} are calling every ten minutes about money that is no longer there.",
      c: [
        ["Tell every client the plain truth", { r: 3, w: 2, m: -80 }, "I told every client at {emp} the plain truth about the crash."],
        ["Sell what can be sold and steady the rest", { m: 30, w: 3, s: 2 }, "I sold what could be sold and steadied the rest of the accounts at {emp}."],
        ["Put the calls off until the worst is over", { h: 2, m: -50, r: -2 }, "I put off the client calls at {emp} until the worst of the panic passed."],
      ],
    },
  ]);
  put("Insurance Salesman", [
    {
      t: "Cold at the Door", s: "door", p: "cust",
      d: "{first} opens the door at {emp} two inches wide and says the family has never needed insurance and never will.",
      c: [
        ["Stand in the cold and keep talking", { w: 3, m: 25, he: -3 }, "I stood in the cold at {first}'s door until the policy was signed."],
        ["Leave a card and try the next house", { w: 1, m: -5, h: 1 }, "I left a card with {first} and moved on down the street."],
        ["Ask about the children and the mortgage", { s: 2, m: 40, w: 2 }, "I asked {first} about the children and the mortgage and sold a policy.", 0.5, { m: -15, r: -2 }, "{first} took offense at my questions and shut the door in my face."],
      ],
    },
    {
      t: "The Claim Comes In", s: "file-cabinet", p: "cust",
      d: "{first} has lost a husband and a house in one month, and the claim at {emp} has to go through your hands.",
      c: [
        ["Push it through the office fast", { r: 3, m: -20, w: 2 }, "I pushed {first}'s claim through the office at {emp} ahead of the queue."],
        ["Follow the rules and let it take six weeks", { m: 30, h: -3, r: -2 }, "I let {first}'s claim take six weeks through the rules at {emp}."],
        ["Pay part of it out of your own commission", { m: -60, r: 3, h: 3 }, "I paid part of {first}'s claim out of my own commission."],
      ],
    },
    {
      t: "The Premium Lapses", s: "receipt", p: "cust",
      d: "{first} is three weeks behind on a policy at {emp}, and the company wants it cancelled before the man gets sick.",
      c: [
        ["Pay the premium yourself and keep it alive", { m: -40, r: 3, h: 2 }, "I paid {first}'s premium myself to keep the policy alive."],
        ["Cancel it as the company says", { m: 25, w: 2, r: -2 }, "I cancelled {first}'s lapsed policy as the company ordered."],
        ["Give {him} a month and carry it on your own books", { m: -20, s: 2, w: 1 }, "I gave {first} a month and carried the policy on my own books.", 0.45, { m: -80, r: -2 }, "{first} got sick inside the month I carried and the company refused the claim."],
      ],
    },
    {
      t: "The Morning After the Fire", s: "fire",
      d: "A block has burned down across town and every family on it is standing in the street with nothing.",
      c: [
        ["Find your policyholders and start the claims", { m: 60, r: 3, w: 2 }, "I found my policyholders after a fire and started their claims at once."],
        ["Work the crowd for new policies", { m: 180, r: -3, w: 3 }, "I worked the crowd after a fire and sold new policies at {emp}.", 0.4, { m: -40, r: -4 }, "I sold policies to people who had just lost everything and the town heard about it."],
        ["Help carry what can be saved and sell tomorrow", { h: 3, r: 2, m: -10 }, "I helped carry what could be saved from a fire and sold nothing that day."],
      ],
    },
    {
      t: "The Debit Route", s: "coin",
      d: "The industrial policies at {emp} pay out in pennies collected at the door every week, and your route is four hundred doors long.",
      c: [
        ["Walk the whole route and collect the pennies", { w: 3, m: 35, he: -4 }, "I walked a four hundred door debit route for {emp} and collected the pennies."],
        ["Skip the houses that pay late", { m: 15, w: -2, r: -1 }, "I skipped the late paying houses on my debit route at {emp}."],
        ["Pay the missing pennies and keep the route clean", { m: -50, w: 3, r: 2 }, "I paid the missing pennies out of my own pocket to keep my route clean at {emp}."],
      ],
    },
    {
      t: "The Widow's Handshake", s: "handshake", p: "cust",
      d: "{first} takes the claim cheque at {emp} and asks whether the company would have paid if the policy had been cancelled last month.",
      c: [
        ["Tell {him} the truth about the lapse", { h: 2, r: 3, m: -20 }, "I told {first} the truth about the lapsed policy at {emp}."],
        ["Say the company always pays", { m: 40, r: -3, w: 2 }, "I told {first} the company always paid and took the commission."],
        ["Answer plainly and offer to look at {his} other policies", { m: 50, r: 2, w: 1 }, "I answered {first} plainly and looked over his other policies at {emp}."],
      ],
    },
  ]);

  put("Elevator Operator", [
    {
      t: "Between the Floors", s: "warning",
      d: "The car at {emp} stops half a floor short with six passengers inside and the gate will not open.",
      c: [
        ["Work the hand wheel and bring it level", { s: 3, w: 3, he: -2 }, "I worked the hand wheel and brought the car level at {emp}.", 0.55, { he: -6, h: -4, r: -2 }, "The hand wheel slipped at {emp} and the car dropped a foot with everyone aboard."],
        ["Keep them calm and ring for the building engineer", { h: 3, w: -2, r: 1 }, "I kept six passengers calm between floors at {emp} until the engineer came."],
        ["Open the gate and let them climb out", { r: 2, w: 2, he: -3 }, "I opened the gate between floors at {emp} and helped the passengers climb out.", 0.4, { r: -3, h: -4 }, "A passenger caught a coat in the gate climbing out between floors at {emp}."],
      ],
    },
    {
      t: "The Gate Will Not Close", s: "door",
      d: "The folding gate at {emp} sticks halfway, and the lunch crowd is piling up in the lobby.",
      c: [
        ["Hold the car and work the gate by hand", { w: 3, he: -2, h: -1 }, "I worked a stuck folding gate by hand at {emp} through the lunch hour."],
        ["Run the car with the gate half open", { m: 8, w: 4, r: -2 }, "I ran the car with a half closed gate at {emp} to keep the crowd moving.", 0.45, { r: -4, w: -3 }, "A manager saw the gate open on a moving car at {emp} and wrote me up."],
        ["Shut the car down and call the mechanic", { w: -3, h: 2, r: 1 }, "I shut the car down at {emp} and called the mechanic for a stuck gate."],
      ],
    },
    {
      t: "The Boss Wants the Car", s: "office-building", p: "cust",
      d: "{first} on the top floor rings twice for the car while a full load of clerks waits on the ground floor.",
      c: [
        ["Take the car up empty for {him}", { m: 10, w: 2, r: -2 }, "I ran the car up empty for {first} and left a lobby full of clerks."],
        ["Load the clerks first and take {him} on the way down", { r: 3, w: 1, h: 1 }, "I loaded the clerks first and picked up {first} on the way down."],
        ["Send the other car for {him}", { w: 1, s: 2, h: 1 }, "I sent the other car up for {first} and kept my load at {emp}.", 0.5, { r: -2, w: -2 }, "The other car was out of service and {first} waited ten minutes for me."],
      ],
    },
    {
      t: "A Passenger in a Hurry", s: "up-arrow", p: "cust",
      d: "{first} shoves into the car at {emp} before the gate is closed, saying {he} has a train to catch.",
      c: [
        ["Hold the car and shut the gate properly", { h: 2, r: 2, w: 1 }, "I held the car at {emp} until the gate was properly shut with {first} inside."],
        ["Take {him} up fast with the gate open", { w: 3, m: 5, r: -2 }, "I took {first} up fast with the gate open at {emp}.", 0.45, { hit: -6, r: -3 }, "{first} stumbled at an open gate on my car at {emp} and the company heard about it."],
        ["Tell {him} to wait for the next car", { w: -1, h: 1, r: 1 }, "I told {first} to wait for the next car at {emp} and shut the gate on time."],
      ],
    },
    {
      t: "Frayed Cable", s: "chains",
      d: "The hoist cable at {emp} is fraying wire by wire, and the inspector is not due for another month.",
      c: [
        ["Report it and refuse to run the car", { r: 3, w: -2, h: 3 }, "I reported a frayed cable at {emp} and refused to run the car."],
        ["Keep running it and grease the sheave", { m: 10, w: 2, h: -2 }, "I kept a car with a frayed cable running at {emp}.", 0.4, { hit: -8, r: -4, h: -4 }, "The frayed cable at {emp} let go with a car full of people and I was on the handle."],
        ["Tell the tenants quietly to take the stairs", { h: 2, w: -1, r: 1 }, "I warned the tenants at {emp} to take the stairs while the cable was bad."],
      ],
    },
    {
      t: "The Push-Button Car", s: "gear",
      d: "The company has fitted a push-button car at {emp} that runs itself, and the man from the office is watching how you take it.",
      c: [
        ["Learn the buttons and mind the doors", { s: 3, w: 3, m: 10 }, "I learned the push-button car at {emp} and minded the doors."],
        ["Let the machine run and keep the passengers calm", { h: 2, w: 1, m: -10 }, "I let the automatic car at {emp} run and kept the passengers calm."],
        ["Ask about the door job at the new building", { w: 1, r: 1, m: -5 }, "I asked about a door job at the new building before the automatic car at {emp} took my place."],
      ],
    },
  ]);

  put("Milkman", [
    {
      t: "Sour Bottles", s: "bucket-of-milk",
      d: "The milk in the wagon at {emp} has turned in the heat, and half the route has already been served.",
      c: [
        ["Take back the sour bottles and make it good", { m: -25, r: 3, w: 1 }, "I took back the sour milk on my route at {emp} and made it good."],
        ["Serve it and hope nobody tastes it", { m: 5, r: -3, h: -2 }, "I served milk I knew had turned on the route at {emp}.", 0.5, { m: -40, r: -4 }, "A whole street at {emp} poured my sour milk out and the dairy heard it."],
        ["Ice the cans and sell it cheap as cream for baking", { m: 8, s: 2, w: 1 }, "I iced the turned milk and sold it cheap for baking on my route at {emp}."],
      ],
    },
    {
      t: "Snow on the Route", s: "snowflake",
      d: "Eight inches of snow at {emp} and the horse can barely pull the wagon up the hill.",
      c: [
        ["Walk the route with a hand carrier", { w: 4, he: -5, m: 8 }, "I walked my milk route with a hand carrier through the snow at {emp}."],
        ["Cut the route short and come back tomorrow", { w: -3, h: 2, r: -1 }, "I cut my milk route short in the snow at {emp} and came back the next day."],
        ["Hire a boy with a sled for the hill", { m: -10, w: 2, s: 1 }, "I hired a boy with a sled to get the milk up the hill at {emp}."],
      ],
    },
    {
      t: "The Horse Knows the Way", s: "cart",
      d: "The old mare at {emp} has learned to stop at every house before you reach for the reins, and today she has stopped at the wrong door.",
      c: [
        ["Let her lead and follow with the bottles", { s: 3, w: 2, h: 2 }, "I let the old mare lead my route at {emp} and followed with the bottles."],
        ["Rein her in and take the street in order", { w: 3, he: -2, m: 4 }, "I reined the mare in and took my milk route in order at {emp}."],
        ["Sell what she carried to the wrong house", { m: 6, r: -1, w: 1 }, "I sold the milk at the wrong door my mare picked at {emp}.", 0.5, { m: -8, r: -2 }, "The milk the mare carried to the wrong door at {emp} had to be taken back and replaced."],
      ],
    },
    {
      t: "The Dog at Number Nine", s: "dog",
      d: "The dog at number nine has got loose again at {emp}, and the bottles for that house are in your hands.",
      c: [
        ["Set the bottles down and take the long way round", { h: 2, w: -2 }, "I set the bottles down and walked round the dog at number nine on the {emp} route."],
        ["Stand your ground and speak to it", { s: 3, w: 3, he: -3 }, "I stood my ground with the dog at number nine on the {emp} route.", 0.55, { he: -7, h: -4 }, "The dog at number nine on the {emp} route got my trouser leg."],
        ["Tell the family the dog has to be tied", { r: 2, w: 1, h: 1 }, "I told the family at number nine on the {emp} route to tie up their dog."],
      ],
    },
    {
      t: "The Unpaid Book", s: "receipt", p: "cust",
      d: "{first} is two months into the book at {emp} and says the money will come next week like it did last week.",
      c: [
        ["Carry the debt another week", { m: -20, r: 2, h: 1 }, "I carried {first}'s milk debt another week on the {emp} route."],
        ["Cut off the delivery until it is paid", { m: 20, w: 2, r: -2 }, "I cut off {first}'s delivery at {emp} until the book was paid."],
        ["Take it up with the dairy and keep delivering", { m: -10, s: 2, h: 2 }, "I took {first}'s unpaid book up with the dairy and kept the milk going."],
      ],
    },
    {
      t: "Pennies in a Hard Winter", s: "coin",
      d: "Half the street at {emp} cannot pay this week, and the dairy wants its money by Saturday either way.",
      c: [
        ["Carry the whole street and settle Saturday yourself", { m: -40, r: 3, h: 2 }, "I carried the whole street at {emp} and settled with the dairy on Saturday."],
        ["Collect what is there and explain the rest", { m: -10, w: 2, s: 1 }, "I collected what was there at {emp} and explained the rest to the dairy."],
        ["Drop the route to the paying houses only", { m: 15, w: 3, r: -3 }, "I dropped my milk route at {emp} down to the paying houses only."],
      ],
    },
  ]);

  put("Iceman", [
    {
      t: "The Ice Runs Short", s: "ice",
      d: "The ice house at {emp} is down to the last of the winter crop, and the summer is not half over.",
      c: [
        ["Serve the regular customers first", { w: 2, m: 20, r: 2 }, "I served my regular customers first when the ice ran short at {emp}."],
        ["Raise the price and sell to whoever pays", { m: 45, w: 3, r: -3 }, "I raised my ice price at {emp} and sold to whoever would pay."],
        ["Tell the route the truth and ration the blocks", { m: -5, h: 2, r: 3 }, "I told my route the truth and rationed the ice blocks at {emp}."],
      ],
    },
    {
      t: "The Third Floor Walk-Up", s: "house-old",
      d: "The icebox at {emp} is three flights up a narrow stair, and the block weighs fifty pounds on your shoulder.",
      c: [
        ["Carry it up on your shoulder as always", { w: 4, he: -5, m: 8 }, "I carried a fifty pound block up three flights at {emp}.", 0.6, { he: -8, h: -5 }, "A fifty pound block came down the stair with me at {emp}."],
        ["Ask the family to send a man down", { w: -2, m: -5, h: 1 }, "I asked the family at {emp} to send a man down for the ice block."],
        ["Cut the block smaller and make two trips", { he: -2, w: 2, s: 1 }, "I cut the block small and made two trips up the stairs at {emp}."],
      ],
    },
    {
      t: "The Load Melts", s: "sun",
      d: "The wagon at {emp} has been standing in the sun an hour while the shopkeeper argues, and the ice is going fast.",
      c: [
        ["Deliver what is left and take the loss", { m: -30, w: 2, h: 1 }, "I delivered what was left of a melting load at {emp} and took the loss."],
        ["Sell the meltwater price to the next street", { m: 12, r: -2, w: 1 }, "I sold the last of a melting load cheap on the next street at {emp}."],
        ["Cover the wagon and lose the shopkeeper", { m: -15, r: 2, s: 2 }, "I covered the wagon at {emp} and left the arguing shopkeeper behind."],
      ],
    },
    {
      t: "The Electric Icebox", s: "electric-plug",
      d: "A house at {emp} has put in an electric refrigerator, and the woman there says she will not need the ice wagon again.",
      c: [
        ["Learn the refrigerator trade and sell the machines", { s: 3, m: 50, w: 3 }, "I learned the refrigerator trade when a house at {emp} gave up ice."],
        ["Stay with ice and pick up the houses they leave", { h: 2, m: 15, r: 2 }, "I stayed with ice and picked up the houses the electric box turned away at {emp}."],
        ["Ask to keep the old account anyway", { w: 1, m: 10, r: 1 }, "I asked a house at {emp} to keep the ice account along with the new machine."],
      ],
    },
    {
      t: "Tongs and Blocks", s: "worker-male",
      d: "The ice house at {emp} has a new man on the platform who cannot swing the tongs straight, and the blocks are sliding.",
      c: [
        ["Show him the grip before somebody loses a foot", { w: -1, s: 3, r: 2 }, "I showed the new man at {emp} the proper tong grip before a block fell."],
        ["Work the platform yourself and let him watch", { w: 3, he: -4, m: 5 }, "I worked the ice platform myself at {emp} while the new man watched."],
        ["Report him to the foreman", { r: 1, w: 1, h: -1 }, "I reported the new platform man at {emp} and kept my hands clear.", 0.5, { r: -2, w: -2 }, "The new man I reported at {emp} turned out to be the foreman's nephew."],
      ],
    },
    {
      t: "The Extra Block", s: "money-bag", p: "cust",
      d: "{first} has a party tonight and wants two blocks where one has always been, and offers to pay you direct.",
      c: [
        ["Take the money and short the next house", { m: 15, r: -2, w: 2 }, "I took {first}'s money for an extra block and shorted the next house at {emp}."],
        ["Sell the extra from your own allowance", { m: 5, r: 2, h: 1 }, "I sold {first} an extra block out of my own allowance at {emp}."],
        ["Tell {him} the route is already counted", { h: 2, r: 1, m: -5 }, "I told {first} the ice on the {emp} route was already counted and could not spare a block."],
      ],
    },
  ]);
  put("Hotel Bellhop", [
    {
      t: "The Big Tip", s: "money-bag", p: "cust",
      d: "{first} in the corner suite has a trunk, three cases and a hat box, and a coin already turning in his fingers.",
      c: [
        ["Take the trunk alone and earn the coin", { m: 12, he: -4, w: 3 }, "I hauled {first}'s trunk alone up to the corner suite to earn the tip."],
        ["Call a second boy and split the tip", { m: 5, w: 1, h: 2 }, "I called a second boy for {first}'s luggage and split the tip."],
        ["Carry the small cases and mention the trunk is heavy", { m: 8, s: 2, r: -1 }, "I carried {first}'s small cases last and let him hear the trunk was heavy."],
      ],
    },
    {
      t: "The Wrong Bag", s: "luggage",
      d: "You have taken the wrong bag up to room six at {emp}, and a man is downstairs shouting about his missing valise.",
      c: [
        ["Run both bags down and sort it out", { w: 4, he: -3, h: 1 }, "I ran both bags down and sorted out the mix-up at {emp}.", 0.65, { w: -2, r: -2 }, "I mixed up two bags at {emp} and both guests were shouting by the time I got there."],
        ["Say nothing and let the day clerk take it", { h: 1, r: -2, w: -2 }, "I let the day clerk take the blame for a mixed bag at {emp}."],
        ["Search the room before you report it", { s: 2, w: 2, r: 1 }, "I searched room six at {emp} before reporting the wrong bag."],
      ],
    },
    {
      t: "Five Flights, No Elevator", s: "hotel",
      d: "The elevator at {emp} is out and a commercial traveller on the fifth floor wants his sample cases up before noon.",
      c: [
        ["Make the trips and keep the tips coming", { w: 4, he: -5, m: 10 }, "I made five flights of stairs with sample cases at {emp} and kept the tips coming."],
        ["Ask the traveller to come down for them", { w: -2, m: -6, h: 1 }, "I asked the traveller at {emp} to come down for his own cases."],
        ["Take two cases and let the rest wait", { he: -2, m: 4, r: -1 }, "I took two of the traveller's cases up at {emp} and let the rest wait."],
      ],
    },
    {
      t: "A Message for Room Twelve", s: "face-shh", p: "cust",
      d: "{first} presses a note into your hand at {emp} and asks that it reach room twelve without the desk seeing it.",
      c: [
        ["Take it up and say nothing", { w: 2, m: 5, r: -1 }, "I took {first}'s note up to room twelve at {emp} without the desk seeing it."],
        ["Hand it to the desk clerk as the rules say", { r: 3, h: 2, m: -5 }, "I handed {first}'s note to the desk clerk as the rules said at {emp}."],
        ["Ask {him} who it is for before you carry it", { s: 2, h: 1, w: 1 }, "I asked {first} who the note at {emp} was for before carrying it up."],
      ],
    },
    {
      t: "A Case of Whiskey", s: "whiskey-bottle", p: "cust",
      d: "{first} has a case of bottles in a laundry hamper at {emp} and wants it up the service stairs at midnight.",
      c: [
        ["Carry it up and take the money", { m: 25, r: -2, w: 2 }, "I carried {first}'s hamper of bottles up the service stairs at {emp}.", 0.45, { m: -40, r: -3, h: -3 }, "The house detective caught me with {first}'s hamper on the service stairs at {emp}."],
        ["Tell {him} the service stairs are watched", { h: 2, r: 1, m: -5 }, "I warned {first} that the service stairs at {emp} were watched and left the hamper."],
        ["Take it to the freight entrance and lose the tip", { w: 1, r: 2, m: -2 }, "I took {first}'s hamper to the freight entrance at {emp} and lost the tip."],
      ],
    },
    {
      t: "The Head Porter's Pocket", s: "receipt",
      d: "The head porter at {emp} takes a cut of every tip in the house and calls it the staff fund.",
      c: [
        ["Pay the cut and keep your place", { m: -10, h: 1, w: 1 }, "I paid the head porter's cut of my tips at {emp} and kept my place."],
        ["Keep your tips in your shoe", { m: 8, w: 2, r: -2 }, "I kept my tips in my shoe at {emp} and shorted the head porter.", 0.4, { m: -15, w: -3, h: -3 }, "The head porter at {emp} found my tips in my shoe and put me on the worst floor."],
        ["Get the other boys to say no together", { r: 3, w: 2, h: 2 }, "I got the other boys at {emp} to refuse the head porter's cut together.", 0.5, { m: -8, r: -1 }, "The boys at {emp} would not hold together about the head porter's cut."],
      ],
    },
  ]);

  put("Auto Mechanic", [
    {
      t: "The Crank Kicks Back", s: "bone",
      d: "The engine at {emp} kicks back on the crank and your wrist takes the handle before you can let go.",
      c: [
        ["Wrap it and finish the car", { w: 4, he: -6, m: 10 }, "I wrapped my kicked wrist and finished the car at {emp}.", 0.6, { he: -9, h: -5 }, "The crank at {emp} caught my wrist again and I finished the day one handed."],
        ["Stop and have the wrist looked at", { he: 4, w: -3, m: -5 }, "I stopped and had my crank-kicked wrist looked at before going back to {emp}."],
        ["Set the spark later and try it again", { s: 3, w: 2, he: -2 }, "I set the spark later and got the car at {emp} started without a kick."],
      ],
    },
    {
      t: "Roadside Call", s: "car-black", p: "cust",
      d: "{first} has broken down six miles out of town and wants you to come out with the tools and a spare tyre.",
      c: [
        ["Hitch up and go out", { m: 25, he: -4, w: 3 }, "I hitched up and drove six miles out to {first}'s broken-down car."],
        ["Tell {him} to leave it and walk in", { m: -10, r: -2, h: 2 }, "I told {first} to leave the car and walk in to town."],
        ["Send the boy with the tow and stay in the shop", { m: 15, w: 2, s: 1 }, "I sent the boy out with the tow for {first} and stayed at the bench."],
      ],
    },
    {
      t: "The Magnet Trouble", s: "electric-plug",
      d: "A car at {emp} will not fire and the owner swears it is the carburettor, but you suspect the magneto.",
      c: [
        ["Strip the magneto and check the points", { s: 3, w: 3, m: 15 }, "I stripped the magneto on a car at {emp} and found the trouble."],
        ["Do the carburettor as the owner asks", { m: 20, w: 2, r: -1 }, "I did the carburettor the owner wanted at {emp} and left the magneto alone.", 0.5, { r: -3, m: -10 }, "The car with the carburettor job came back to {emp} with the same miss."],
        ["Charge him to go through the whole ignition", { m: 30, w: 1, s: 2 }, "I went through the whole ignition on a car at {emp} and charged for it."],
      ],
    },
    {
      t: "Parts Never Come", s: "wrench",
      d: "The part ordered for the car at {emp} is three weeks out, and the owner telephones twice a day.",
      c: [
        ["Make the part yourself on the bench", { s: 3, w: 4, m: 10, he: -3 }, "I made the missing part myself on the bench for the car at {emp}.", 0.55, { m: -15, he: -4 }, "The part I made at {emp} did not hold and the car came back on a rope."],
        ["Fit a used part and tell the owner", { m: 10, w: 1, r: -1 }, "I fitted a used part in the car at {emp} and told the owner."],
        ["Keep the car and keep waiting", { m: -5, h: 2, r: 1 }, "I kept the car at {emp} and waited on the part."],
      ],
    },
    {
      t: "The Rattle Nobody Can Find", s: "gear", p: "cust",
      d: "{first} says the car rattles over every bump, and you can find nothing loose in the works.",
      c: [
        ["Take the car out and drive it yourself", { s: 2, w: 3, m: 10 }, "I drove {first}'s car over the worst road in town to find the rattle.", 0.5, { m: -10, he: -3 }, "I drove {first}'s car hard to find a rattle and put a new one in it."],
        ["Replace the shackle bushes and hope", { m: 20, w: 1, r: -1 }, "I replaced the shackle bushes on {first}'s car and hoped the rattle would go."],
        ["Tell {him} the car is sound", { h: 2, r: -2, m: -5 }, "I told {first} his car was sound and the rattle was the road."],
      ],
    },
    {
      t: "The Customer Won't Pay", s: "receipt", p: "cust",
      d: "{first} has the car back and says the bill at {emp} is twice what was quoted.",
      c: [
        ["Hold the bill and show every hour", { w: 3, m: 15, r: 1 }, "I held {first} to the bill at {emp} and showed every hour on the card."],
        ["Knock off the difference and keep the trade", { m: -20, r: 2, h: 1 }, "I knocked the difference off {first}'s bill at {emp} and kept the trade."],
        ["Keep the car keys until the bill is paid", { m: 25, w: 2, r: -3 }, "I kept the keys of {first}'s car until the bill at {emp} was paid.", 0.45, { m: -30, r: -3 }, "{first} called the police about the keys and I had to give them up unpaid."],
      ],
    },
  ]);

  put("Chauffeur", [
    {
      t: "The Boss's Dinner", s: "top-hat", p: "cust",
      d: "{first} keeps you waiting outside the club at {emp} until two in the morning, and the car is cold.",
      c: [
        ["Wait with the engine running and the heater on", { w: 3, m: 10, he: -3 }, "I waited with the engine running outside {first}'s club until two in the morning."],
        ["Shut the engine down and wait in the cold", { he: -2, m: -5, w: 1 }, "I shut the engine down and waited in the cold outside {first}'s club."],
        ["Go round the block to keep warm", { h: 1, w: 1, m: -3 }, "I kept the car moving round the block while {first} sat in the club.", 0.4, { r: -2, w: -2 }, "{first} came out twice while I was round the block and did not like waiting."],
      ],
    },
    {
      t: "Sleet on the Road", s: "cloud-snow",
      d: "The road out of {emp} is sheet ice and the man in the back wants to be at the station in twenty minutes.",
      c: [
        ["Drive fast and trust the chains", { w: 4, m: 15, he: -3 }, "I drove fast on an icy road out of {emp} with the chains biting.", 0.5, { hit: -8, r: -3, m: -15 }, "I put the car in a ditch on the ice outside {emp} and missed the train."],
        ["Drive slow and miss the train", { h: 2, m: -10, r: 1 }, "I drove slow on the ice out of {emp} and missed the train."],
        ["Take the long road through the valley", { s: 2, w: 2, m: 5 }, "I took the long valley road out of {emp} to keep off the ice."],
      ],
    },
    {
      t: "Two Hours at the Curb", s: "alarm-clock",
      d: "You have been at the curb outside {emp} since seven, and the family is still inside dressing for the theatre.",
      c: [
        ["Hold the car at the door and say nothing", { w: 2, h: 1, m: 5 }, "I held the car at the door of {emp} and said nothing about the two hours."],
        ["Send word in that the theatre starts at eight", { w: 1, s: 2, m: -2 }, "I sent word in to {emp} that the theatre started at eight."],
        ["Let the engine idle and read the paper", { he: 2, w: -2, h: 1 }, "I let the engine idle at {emp} and read the paper while the family dressed."],
      ],
    },
    {
      t: "A Tip to Speed", s: "car-black", p: "cust",
      d: "{first} slips you money at {emp} and says there is another payment if the car is at the dock before the ship sails.",
      c: [
        ["Take the money and make time", { m: 30, w: 4, r: -2 }, "I took {first}'s money and made time through the streets to the dock.", 0.45, { hit: -7, r: -3, m: -10 }, "I ran a cart off the road making time for {first} and the police were called."],
        ["Take the money and drive as always", { m: 15, h: 1, r: 1 }, "I took {first}'s money and drove no faster than I always did.", 0.4, { m: -10, r: -1 }, "{first} wanted his money back when the ship sailed without him."],
        ["Refuse the money and say the car goes one speed", { r: 3, h: 2, m: -5 }, "I refused {first}'s money and said the car went one speed."],
      ],
    },
    {
      t: "The Car Won't Start", s: "gear",
      d: "The car will not turn over in the yard at {emp}, and the family is already on the step in their coats.",
      c: [
        ["Get under it and find the fault", { s: 3, he: -3, w: 3 }, "I got under the car in the yard at {emp} and found the fault.", 0.6, { w: -2, r: -2, he: -3 }, "I could not find the fault on the car at {emp} and the family took a cab."],
        ["Send for a cab and take the blame", { r: -2, h: 1, w: -1 }, "I sent for a cab and took the blame for the dead car at {emp}."],
        ["Roll it down the hill and pop the clutch", { s: 2, w: 2, he: -2 }, "I rolled the car down the hill at {emp} and popped the clutch to start it.", 0.5, { r: -3, h: -3 }, "The car at {emp} rolled into the gate post before it caught."],
      ],
    },
    {
      t: "The Man in the Back Seat", s: "car-side", p: "cust",
      d: "{first}, a guest of the family, asks to be driven to an address across town and asks you to keep it from the household.",
      c: [
        ["Drive {him} and keep it quiet", { m: 20, w: 2, r: -1 }, "I drove {first} across town and kept it from the household."],
        ["Tell {him} you report every trip", { r: 3, h: 2, m: -5 }, "I told {first} I reported every trip to the household."],
        ["Drive {him} and tell the housekeeper after", { w: 1, h: 1, m: 10 }, "I drove {first} across town and told the housekeeper afterwards.", 0.5, { r: -3, w: -2 }, "{first} found out I told the housekeeper and I lost the family's trust."],
      ],
    },
  ]);
})();
