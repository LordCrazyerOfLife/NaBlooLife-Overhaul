/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.

Codigo propietario. Prohibida su copia, re-alojamiento, redistribucion o
reutilizacion total o parcial sin permiso escrito del autor.
*/
/* [mod] Off-Road: catalogo de vehiculos y escenarios de la salida.
 * Los precios siguen el espiritu de BitLife (ATV desde $600 hasta unos $10,000; camionetas y buggies mas caros).
 * Cada escenario: { id, icon, title, lead, choices: [[label, effects, result]] }
 * effects = { H (Happiness), He (Health), Sm (Smarts), L (Looks), $ (dinero), dmg (daño al vehiculo), inj (herida) }
 */
(() => {
  "use strict";
  if (window.FL_OFFROAD_DATA) return;

  const img = (id) => "offroad/" + id + ".png";

  const VEHICLES = [
    // ---- ATVs (lo barato del catalogo, como en BitLife)
    { id: "atv-01-red", name: "Trail ATV 250", tag: "ATV", price: 600, seats: 1, speed: "35 mph", img: img("atv-01-red"), desc: "A little red quad that has been through more mud than you have." },
    { id: "atv-02-green", name: "Mud Quad 400", tag: "ATV", price: 1200, seats: 1, speed: "40 mph", img: img("atv-02-green"), desc: "Olive green, knobby tires, and a seat that has seen better days." },
    { id: "atv-03-blue", name: "Trail ATV 450", tag: "ATV", price: 3500, seats: 1, speed: "45 mph", img: img("atv-03-blue"), desc: "A blue 450 with a winch on the front. The first real off-roader for most people." },
    { id: "atv-04-red", name: "Sport Quad 700", tag: "ATV", price: 6500, seats: 1, speed: "55 mph", img: img("atv-04-red"), desc: "Fast for a quad, and loud enough to scare the deer before you see them." },
    { id: "dirtbike-01-red", name: "Dirt Bike 450", tag: "Dirt bike", price: 2500, seats: 1, speed: "60 mph", img: img("dirtbike-01-red"), desc: "Two wheels, one gear too tall, and a trail that keeps going up." },
    { id: "snowmobile-01-black", name: "Trail Snowmobile", tag: "Snowmobile", price: 8000, seats: 1, speed: "50 mph", img: img("snowmobile-01-black"), desc: "Black and yellow. Useless in summer, unbeatable on a frozen ridge." },
    // ---- Side-by-sides
    { id: "buggy-03-military-olive", name: "Military Side-by-Side", tag: "Side-by-side", price: 8000, seats: 4, speed: "45 mph", img: img("buggy-03-military-olive"), desc: "Olive drab, four seats and a roll cage. It looks like it has been drafted." },
    { id: "buggy-07-commander-tan", name: "Commander 1000", tag: "Side-by-side", price: 10000, seats: 4, speed: "55 mph", img: img("buggy-07-commander-tan"), desc: "Tan, practical, and the family favourite for a reason." },
    { id: "buggy-01-x3-tan", name: "X3 Trail 900", tag: "Side-by-side", price: 12000, seats: 4, speed: "60 mph", img: img("buggy-01-x3-tan"), desc: "A tan trail buggy with a roof and room for the people who scream." },
    { id: "buggy-05-x3-tan", name: "X3 Turbo", tag: "Side-by-side", price: 13000, seats: 4, speed: "65 mph", img: img("buggy-05-x3-tan"), desc: "Turbo, long travel suspension, and a warning sticker nobody reads." },
    { id: "buggy-08-x3-red", name: "X3 Turbo R", tag: "Side-by-side", price: 14000, seats: 4, speed: "70 mph", img: img("buggy-08-x3-red"), desc: "Red, angry and very fast over whoops. Bring a helmet." },
    { id: "buggy-02-rzr-blue", name: "RZR Pro R", tag: "Side-by-side", price: 15000, seats: 2, speed: "80 mph", img: img("buggy-02-rzr-blue"), desc: "Two seats, blue plastics, and enough power to get you into trouble quickly." },
    { id: "buggy-06-rzr-blue", name: "RZR Turbo S", tag: "Side-by-side", price: 16000, seats: 2, speed: "80 mph", img: img("buggy-06-rzr-blue"), desc: "The blue one with the long-travel kit. The desert loves it and your spine does not." },
    { id: "buggy-09-yellow", name: "X3 Rally", tag: "Side-by-side", price: 18000, seats: 2, speed: "85 mph", img: img("buggy-09-yellow"), desc: "Yellow, winged and built to jump. The neighbours will hear you leave." },
    { id: "buggy-04-x3-red", name: "X3 Rock Crawler", tag: "Side-by-side", price: 13000, seats: 4, speed: "45 mph", img: img("buggy-04-x3-red"), desc: "Red, locked, and geared for rocks instead of speed." },
    // ---- Classic trucks and 4x4s
    { id: "classic-01-ford-blue", name: "Classic Blue Pickup", tag: "Classic", price: 4500, seats: 3, speed: "70 mph", img: img("classic-01-ford-blue"), desc: "A 1970s pickup in two-tone blue. Rust is part of the paint job." },
    { id: "classic-02-ford-white", name: "Classic White Pickup", tag: "Classic", price: 6000, seats: 3, speed: "70 mph", img: img("classic-02-ford-white"), desc: "White, square and simple. You can fix it with a hammer and a manual." },
    { id: "classic-03-defender-olive", name: "Defender 90", tag: "Classic", price: 12000, seats: 4, speed: "75 mph", img: img("classic-03-defender-olive"), desc: "Olive green, aluminium panels, and a heater that works when it wants to." },
    { id: "classic-04-defender-white", name: "Defender 110", tag: "Classic", price: 15000, seats: 5, speed: "75 mph", img: img("classic-04-defender-white"), desc: "The long one. Slow, unstoppable, and worth more every year." },
    { id: "military-01-tan", name: "Military 4x4", tag: "4x4", price: 15000, seats: 4, speed: "65 mph", img: img("military-01-tan"), desc: "Surplus tan steel with a spare on the back. Nobody argues with it." },
    // ---- 4x4 SUVs
    { id: "4x4-01-jeep-olive", name: "Wrangler Sport", tag: "4x4", price: 16000, seats: 4, speed: "80 mph", img: img("4x4-01-jeep-olive"), desc: "Olive, two doors, and a roof you can take off in five minutes." },
    { id: "suv-03-wrangler-olive", name: "Wrangler Rubicon", tag: "4x4", price: 18000, seats: 4, speed: "80 mph", img: img("suv-03-wrangler-olive"), desc: "Lockers, sway bar disconnect and a badge that means something on a trail." },
    { id: "suv-04-wrangler-green", name: "Wrangler 392", tag: "4x4", price: 19000, seats: 4, speed: "90 mph", img: img("suv-04-wrangler-green"), desc: "A V8 in a box. Everything about it is unnecessary and that is the point." },
    { id: "truck-04-bronco-white", name: "Bronco Badlands", tag: "4x4", price: 24000, seats: 4, speed: "85 mph", img: img("truck-04-bronco-white"), desc: "White, boxy and built to take the roof off and the doors too." },
    { id: "suv-02-cruiser-sand", name: "Land Cruiser 76", tag: "4x4", price: 30000, seats: 5, speed: "85 mph", img: img("suv-02-cruiser-sand"), desc: "Sand coloured and indestructible. The vehicle of every desert road." },
    { id: "4x4-03-cruiser-sand", name: "Land Cruiser 300", tag: "4x4", price: 38000, seats: 7, speed: "90 mph", img: img("4x4-03-cruiser-sand"), desc: "The new one: leather inside, dust proof outside." },
    { id: "suv-01-gwagon-black", name: "G 550 Black", tag: "4x4", price: 45000, seats: 5, speed: "100 mph", img: img("suv-01-gwagon-black"), desc: "Black, square and expensive. Three lockers and a very loud door." },
    { id: "4x4-04-gwagon-charcoal", name: "G 63 AMG", tag: "4x4", price: 52000, seats: 5, speed: "110 mph", img: img("4x4-04-gwagon-charcoal"), desc: "Charcoal, 577 hp, and a badge that says you do not need a trail." },
    // ---- Pickups
    { id: "pickup-01-ranger-gray", name: "Ranger XLT", tag: "Pickup", price: 12000, seats: 5, speed: "85 mph", img: img("pickup-01-ranger-gray"), desc: "Gray, sensible and small enough to fit on the tight trails." },
    { id: "pickup-03-f150-sand", name: "F-150 Tremor", tag: "Pickup", price: 22000, seats: 5, speed: "90 mph", img: img("pickup-03-f150-sand"), desc: "Sand coloured with a lifted kit and a bed full of camping gear." },
    { id: "pickup-02-trx-black", name: "Ram TRX", tag: "Pickup", price: 40000, seats: 5, speed: "110 mph", img: img("pickup-02-trx-black"), desc: "A supercharged pickup that drinks fuel like it is paid to." },
    { id: "pickup-05-ram-black", name: "Ram 1500 Rebel", tag: "Pickup", price: 42000, seats: 5, speed: "100 mph", img: img("pickup-05-ram-black"), desc: "Black, tall and ready for rocks, with a winch on the front." },
    { id: "4x4-02-raptor-black", name: "F-150 Raptor", tag: "Pickup", price: 45000, seats: 5, speed: "110 mph", img: img("4x4-02-raptor-black"), desc: "Black, wide and built to fly over sand at a speed nobody needs." },
    { id: "truck-03-trx-black", name: "Raptor R", tag: "Pickup", price: 46000, seats: 5, speed: "115 mph", img: img("truck-03-trx-black"), desc: "The supercharged one. It sounds like a storm coming down the valley." },
    { id: "truck-02-raptor-white", name: "F-150 Raptor White", tag: "Pickup", price: 48000, seats: 5, speed: "110 mph", img: img("truck-02-raptor-white"), desc: "Same truck, white, with a light bar on the roof." },
    { id: "truck-01-defender-olive", name: "Defender 130", tag: "4x4", price: 25000, seats: 8, speed: "85 mph", img: img("truck-01-defender-olive"), desc: "Olive, long, and able to carry the whole family plus the dog." },
    { id: "pickup-04-raptor-red", name: "Raptor R 5.2", tag: "Pickup", price: 55000, seats: 5, speed: "115 mph", img: img("pickup-04-raptor-red"), desc: "Red over black, the loudest thing in the catalogue." },
  ];

  const SCENARIOS = [
    {
      id: "mud",
      icon: "emoji/1f4a6.png",
      title: "The trail ends in a mud hole",
      lead: "The ruts are deep and the water is the colour of coffee. Somebody has already been through it. Somebody has also sunk in it.",
      choices: [
        ["Floor it", { H: 4, dmg: 6, $: -0 }, "You hit it fast, the tires dig in, and you come out the other side laughing with mud on the windscreen."],
        ["Take the long way around", { H: 1, dmg: 1 }, "Two extra miles of trees. Boring, and your vehicle is still clean."],
        ["Walk it first", { Sm: 2, H: 2, dmg: 2 }, "You find the shallow line with a stick and drive through it like you planned it."],
      ],
    },
    {
      id: "river",
      icon: "emoji/1f30a.png",
      title: "There is a river in the way",
      lead: "The crossing looks ankle deep from here. It always does.",
      choices: [
        ["Cross it", { H: 5, He: -2, dmg: 8 }, "The water comes up to the doors. The engine coughs once and keeps going. You feel unstoppable."],
        ["Find a bridge", { H: 1, dmg: 0, $: 40 }, "You take a detour and pay a toll to a man with a rope. Less heroic, less wet."],
        ["Turn back", { H: -2, dmg: 0 }, "You turn around. The river wins this one."],
      ],
    },
    {
      id: "hill",
      icon: "emoji/1f3d4-fe0f.png",
      title: "A wall of a hill",
      lead: "Loose rock, a 35 degree slope, and a rut that wants to pull you sideways.",
      choices: [
        ["Climb it slowly", { H: 4, dmg: 4, Sm: 1 }, "Low range, steady throttle. The tires slip, catch, and you make it to the top."],
        ["Charge at it", { H: 2, He: -3, dmg: 14 }, "You hit it at speed. The front end lifts, comes down hard, and the skid plate takes the hit."],
        ["Winch up", { H: 1, dmg: 1, $: -60 }, "Slow, loud and safe. The winch earns its price."],
      ],
    },
    {
      id: "flat",
      icon: "emoji/1f6de.png",
      title: "Flat tire",
      lead: "You hear it before you feel it: that flapping sound. The spare is under the truck, covered in mud.",
      choices: [
        ["Change it yourself", { He: -2, Sm: 1, H: 2, dmg: 1 }, "Twenty minutes on your knees in the dirt. The spare holds."],
        ["Call a trail service", { H: 1, $: -350 }, "A guy in a beat-up truck arrives in an hour with a compressor and a better jack."],
        ["Drive on the rim to the road", { H: -3, dmg: 16, $: -400 }, "The wheel is ruined by the time you reach pavement, but you got there."],
      ],
    },
    {
      id: "axle",
      icon: "emoji/1f527.png",
      title: "Something snapped",
      lead: "A hard clunk from underneath, then a wheel that is no longer doing its share of the work.",
      choices: [
        ["Fix it on the trail", { Sm: 2, He: -3, H: 2, $: -250, dmg: 4 }, "You improvise with a strap and a lot of swearing. It holds long enough to get home."],
        ["Tow it out", { H: -2, $: -900, dmg: 2 }, "A tow truck drags you back to the road while everyone on the trail watches."],
      ],
    },
    {
      id: "lost",
      icon: "emoji/1f319.png",
      title: "The trail disappears at dusk",
      lead: "The markers stopped a mile back. The GPS says you are standing in the middle of nowhere, which is technically true.",
      choices: [
        ["Follow the compass out", { Sm: 2, H: 3, dmg: 3 }, "You trust the compass and the sun, and an hour later you hit the main road."],
        ["Wait for daylight", { H: -3, He: -3, dmg: 0 }, "A cold night in the cab, but a safe one. The sunrise shows the trail ten feet away."],
        ["Keep driving in the dark", { H: -6, He: -2, dmg: 18 }, "You find the trail again by hitting it. The bumper finds a tree too."],
      ],
    },
    {
      id: "injury",
      icon: "emoji/1f915.png",
      title: "Your passenger is hurt",
      lead: "The door came down on a hand when the trail tilted. It is swelling fast and the nearest town is an hour away.",
      choices: [
        ["Rush to the clinic", { H: -2, He: -3, $: -700, dmg: 5 }, "The doctor says it is a bad sprain, not a break. You drive home carefully, in silence."],
        ["Splint it and continue", { H: -5, He: -6 }, "You do your best with a first aid kit. The hand looks worse by the evening."],
      ],
    },
    {
      id: "mudslide",
      icon: "emoji/1f327-fe0f.png",
      title: "The storm turns the trail to soup",
      lead: "The rain has been going for an hour. Ahead, half the hillside is now on the trail.",
      choices: [
        ["Winch through the slide", { H: 3, He: -2, dmg: 9, $: -50 }, "It takes forty minutes and the anchor tree loses some bark. You get through."],
        ["Turn back before it gets worse", { H: -2, dmg: 4 }, "You give up on the summit. The trail behind you is already worse than it was."],
        ["Climb the bank around it", { H: 2, He: -1, dmg: 15 }, "The bank is steeper than it looks. You make it, with a new scratch down the side."],
      ],
    },
    {
      id: "sand",
      icon: "emoji/1f3d6-fe0f.png",
      title: "You buried it in sand",
      lead: "The back tires are dug in to the axles. Every try makes it worse.",
      choices: [
        ["Air down the tires", { Sm: 2, H: 3, dmg: 1 }, "Fifteen PSI, gentle throttle, and it walks out on its own."],
        ["Dig it out", { He: -4, H: 2, dmg: 3 }, "You dig for an hour with a shovel you brought for exactly this."],
        ["Ask the next group for a pull", { H: 1, $: -80 }, "A family in an old Defender tugs you out and refuses the money twice before taking it."],
      ],
    },
    {
      id: "bear",
      icon: "emoji/1f43b.png",
      title: "A bear is standing on the trail",
      lead: "It is not a small bear. It looks at you the way you look at a traffic jam.",
      choices: [
        ["Back away slowly", { Sm: 2, H: 2, dmg: 1 }, "You reverse a hundred yards without taking your eyes off it. It never moves."],
        ["Honk and wait", { H: -1, dmg: 2 }, "It takes its time leaving, then walks past the hood. You can hear it breathing."],
        ["Get out for a photo", { H: 3, He: -8, dmg: 0 }, "You get the photo. It also gets a very good look at you before you get back in."],
      ],
    },
    {
      id: "ranger",
      icon: "emoji/1f46e.png",
      title: "A ranger says this trail is closed",
      lead: "There is no sign, he says. There is also, he says, a fine.",
      choices: [
        ["Apologise and leave", { H: -2, $: -150 }, "You pay the fine and take the boring road. He writes something in a notebook."],
        ["Argue about the sign", { H: 2, $: -350 }, "He has heard it before. The fine goes up, but he does not call anyone."],
        ["Turn around before he finishes the sentence", { H: 1, dmg: 0 }, "You are already gone. He shouts something friendly-ish after you."],
      ],
    },
    {
      id: "campers",
      icon: "emoji/1f3d5-fe0f.png",
      title: "A camper's truck will not start",
      lead: "Two people, one dead battery, and a jump lead that is too short to reach anything.",
      choices: [
        ["Give them a jump", { H: 5, dmg: 2 }, "It starts on the first try. They give you a cold beer and directions to a waterfall."],
        ["Tow them to the road", { H: 4, dmg: 5, $: 40 }, "An hour of slow pulling, but they insist on paying for the fuel."],
        ["Wave and keep going", { H: -3, dmg: 0 }, "You look back once in the mirror. They are still standing there."],
      ],
    },
    {
      id: "mine",
      icon: "emoji/1f6aa.png",
      title: "An old mine shaft",
      lead: "A wooden door, half rotten, with a sign that has faded to nothing. Something metal is glinting inside.",
      choices: [
        ["Take a look inside", { H: 4, He: -2, Sm: 1, $: 180 }, "You find an old brass lamp and a hand drill. Nothing valuable, but a good story."],
        ["Take the photo and go", { H: 3, dmg: 0 }, "You get a shot of the door framed by the pines. It becomes your phone wallpaper."],
        ["Stay out", { H: 0, Sm: 1 }, "You have seen enough films to know how this goes."],
      ],
    },
    {
      id: "cliff",
      icon: "emoji/1f3d4-fe0f.png",
      title: "The perfect photo spot",
      lead: "A flat ledge above a valley, with the light doing exactly the right thing.",
      choices: [
        ["Park close to the edge", { H: 4, He: -1, dmg: 0 }, "The photo is incredible. Your hands are still shaking on the way back."],
        ["Walk to the edge instead", { H: 3, dmg: 0 }, "You leave the vehicle on solid ground, which is the whole point of owning it."],
        ["Skip it", { H: 0 }, "The light changes anyway."],
      ],
    },
    {
      id: "heat",
      icon: "emoji/1f525.png",
      title: "The temperature gauge is climbing",
      lead: "The needle is in the red. The trail is uphill and there is nowhere to pull over.",
      choices: [
        ["Stop and let it cool", { H: -1, dmg: 3 }, "Fifteen minutes parked in the sun, watching the needle drop very slowly."],
        ["Push on to the top", { H: -3, dmg: 18, $: -600 }, "You make the summit and the head gasket does not. The repair bill makes you sit down."],
        ["Turn the heater on full", { Sm: 1, He: -2, dmg: 2 }, "It works, technically. You are cooked in a different way."],
      ],
    },
    {
      id: "storm",
      icon: "emoji/1f327-fe0f.png",
      title: "The forecast was wrong",
      lead: "Hail, then rain, then a wind that pushes the vehicle sideways on the ridge.",
      choices: [
        ["Find shelter and wait", { H: -2, He: -2, dmg: 2 }, "You sit under a rock overhang for two hours with the engine off. It passes."],
        ["Drive out fast", { H: 2, He: -4, dmg: 12 }, "You make it down in half the time it took to go up. The tires leave the ground twice."],
      ],
    },
    {
      id: "race",
      icon: "emoji/1f3c1.png",
      title: "Some locals want to race",
      lead: "Two buggies, a flag made from a shirt, and a straight that is mostly rocks.",
      choices: [
        ["Race them", { H: 6, He: -2, dmg: 14 }, "You lose by three lengths and gain a friend who knows every trail in the county."],
        ["Race, but sensibly", { H: 3, dmg: 5 }, "You take the clean line and finish second. Both vehicles survive."],
        ["Decline", { H: -1 }, "They call you something unfriendly and drive off."],
      ],
    },
    {
      id: "snake",
      icon: "emoji/1f40d.png",
      title: "Something is in the wheel well",
      lead: "A coil of brown scales, sitting in the shade of your tire, refusing to move.",
      choices: [
        ["Poke it out with a stick", { H: 2, He: -3 }, "It strikes at the stick, misses, and disappears into the grass."],
        ["Drive off slowly", { H: -2, dmg: 4 }, "You feel every bump for the next mile. So does the snake, probably."],
        ["Wait it out", { H: 1, Sm: 1 }, "Twenty minutes later it is gone. You check under the vehicle three more times."],
      ],
    },
    {
      id: "drone",
      icon: "emoji/1f4f7.png",
      title: "A drone is following you",
      lead: "It has been behind you for a mile, filming your line through the rocks.",
      choices: [
        ["Show off for the camera", { H: 4, dmg: 6 }, "You take the jump fast. The clip ends up on a channel with 400,000 subscribers."],
        ["Ignore it", { H: 1, dmg: 1 }, "You keep your normal pace. It gets bored and leaves."],
        ["Find the operator", { H: 2, Sm: 1 }, "A teenager with a controller and a lot of apologies. He sends you the footage."],
      ],
    },
    {
      id: "fence",
      icon: "emoji/1f6a7.png",
      title: "You took out a fence",
      lead: "The trail bent left. You went straight. There is a rancher on a horse, and he does not look surprised.",
      choices: [
        ["Pay for the damage", { H: 1, $: -450, dmg: 3 }, "He takes the money, helps you fix the post, and points you to the real trail."],
        ["Offer to fix it yourself", { H: 3, He: -2, dmg: 2, $: -80 }, "Two hours with wire and a post driver. He brings lemonade halfway through."],
        ["Leave before he gets there", { H: -4, dmg: 4 }, "You drive off. His plate is in your mirror for a long time."],
      ],
    },
    {
      id: "crash",
      icon: "emoji/1f4a5.png",
      title: "Another rider is down",
      lead: "A quad is on its side in the ravine. The rider is sitting up, holding an arm that should not bend that way.",
      choices: [
        ["Call for help and stay", { H: 5, He: -1, $: -0 }, "You keep them talking until the rescue crew arrives. They will remember your name."],
        ["Get them to your vehicle", { H: 4, He: -3, dmg: 4 }, "The ride out is slow and painful for everyone. The hospital says you did the right thing."],
        ["Ride on to get signal", { H: 2, He: -1, dmg: 6 }, "You find a ridge with one bar and call it in. It takes forty minutes to get back."],
      ],
    },
    {
      id: "sunset",
      icon: "emoji/1f305.png",
      title: "Sunset on the ridge",
      lead: "The valley goes orange, then pink, then almost purple. Nobody else is up here.",
      choices: [
        ["Sit on the roof and watch it", { H: 6 }, "You stay until the first stars. This is why you bought the thing."],
        ["Start the drive down", { H: 3, dmg: 1 }, "You take the descent slowly in the dark, headlights on the rocks, and get home safe."],
      ],
    },
    {
      id: "washboard",
      icon: "emoji/1f6b6.png",
      title: "Ten miles of washboard",
      lead: "The road shakes every bolt in the vehicle. Your teeth are involved.",
      choices: [
        ["Speed up", { H: 2, dmg: 9 }, "Counter-intuitively, it is smoother at 40 mph. Something in the suspension disagrees anyway."],
        ["Crawl through it", { H: -1, He: -1, dmg: 3 }, "It takes an hour. Nothing breaks, including your patience, barely."],
      ],
    },
    {
      id: "buyer",
      icon: "emoji/1f4b0.png",
      title: "Someone wants to buy it",
      lead: "A man at the trailhead offers you cash on the spot for your vehicle. More than you paid, he says.",
      choices: [
        ["Sell it right there", { H: -2, $: 1500 }, "You count the money twice, hand over the keys, and ride home with a friend."],
        ["Not for sale", { H: 2 }, "He writes a number on a card. You keep the card."],
      ],
    },
    {
      id: "viewpoint",
      icon: "emoji/1f5fa-fe0f.png",
      title: "A viewpoint nobody mentions",
      lead: "Two ruts lead off the main trail toward the edge of a plateau. There is no sign.",
      choices: [
        ["Follow them", { H: 5, dmg: 3 }, "The plateau opens onto a lake you did not know existed. You stay for an hour."],
        ["Stay on the main trail", { H: 1, dmg: 0 }, "You have a schedule. The photo on your phone later looks like everyone else's."],
      ],
    },
  ];

  window.FL_OFFROAD_DATA = { VEHICLES, SCENARIOS };
})();
