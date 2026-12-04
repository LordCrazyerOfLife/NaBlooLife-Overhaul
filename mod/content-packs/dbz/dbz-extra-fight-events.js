/*
 * [mod] Dragon Ball Z - eventos DENTRO de la pelea, extra (torneo, raid, sparring).
 *
 *   fe(titulo, texto, segundos, opciones, tardio, requisitos)
 *
 * texto/resultados pueden usar {foe} (nombre del rival).
 * opciones: [{ l: "boton", n:{skill:"id"}, k: costo_ki, p: probabilidad_0_1, c: color, ok:{...}, fail:{...} }]
 *   n.skill  la opcion solo aparece si tienes esa skill (y sube su maestria al usarla)
 *   k        ki que cuesta (la opcion se oculta si no alcanza)
 *   p        probabilidad de exito (si falla se aplica `fail`)
 * Resultado { t, foe, me, ki, skip, g, mastery }:
 *   t        texto que sale en el log de la pelea
 *   foe      % de vida del rival (negativo = dano; se escala por poder)
 *   me       % de TU vida (negativo = dano; se escala por poder del rival)
 *   ki       ki de la pelea (+/-)
 *   skip     1 = el rival no contraataca el proximo turno
 *   g        fraccion de tu poder que ganas (max 0.03)
 *   mastery  id de skill que ganas maestria (si la tienes)
 * tardio: resultado si se acaba el tiempo sin elegir.
 * requisitos: { foe:"id"|[ids], race, skill, noSkill, minTurn, noForm, form, pl,
 *               tourney, raid, spar, minAge, maxAge, origin }
 */
(() => {
  "use strict";
  const E = window.FL_DBZ_FIGHT_EVENTS || (window.FL_DBZ_FIGHT_EVENTS = []);
  const fe = (title, text, secs, opts, late, need) => E.push({ i: E.length, title, text, secs, opts, late, need: need || null });

  // ------------------------------------------------------------------ torneo (30)
  fe("The Crowd Finds Its Voice", "The stands are packed and my name rolls around the ring.", 4, [
    { l: "Raise a hand to them", ok: { t: "The noise doubled. I felt bigger than my body.", ki: 15 } },
    { l: "Rush at the bell", p: 0.6, ok: { t: "I caught him before the bell stopped ringing.", snd: "bell", foe: -10 }, fail: { t: "He was ready and clipped my ear.", me: -7 } },
  ], { t: "I stood there while he opened on me.", me: -8 }, { tourney: true });

  fe("The Referee Counts", "I'm on one knee, my legs won't answer, and the referee's hand is coming down.", 3, [
    { l: "Push up slow", ok: { t: "I stood up at eight and the crowd screamed.", me: -3, ki: 5 } },
    { l: "Kip up fast", p: 0.55, ok: { t: "I flipped up and landed a kick on the way.", foe: -8 }, fail: { t: "My knee gave and I hit the mat again.", me: -9 } },
  ], { t: "The count reached ten. I stayed down.", me: -10 }, { tourney: true });

  fe("The Ring Cracks", "The floor under my feet splits and half the ring starts to sink.", 4, [
    { l: "Grab the rope", ok: { t: "I caught the rope and swung back to solid ground.", ki: 5 } },
    { l: "Use the tilt", p: 0.6, ok: { t: "I launched off the sinking half and hit him clean.", foe: -12 }, fail: { t: "I slid into the broken boards.", me: -8 } },
    { l: "Kamehameha the far side", n: { skill: "kamehameha" }, k: 35, p: 0.7, ok: { t: "The blast leveled the ring and caught him on the way.", foe: -14, mastery: "kamehameha" }, fail: { t: "I blew away my own footing.", me: -7, mastery: "kamehameha" } },
  ], { t: "The ring collapsed and we both fell out. He landed on top.", snd: "boom", me: -10 }, { tourney: true });

  fe("A Cheap Shot Off the Bell", "The round starts and he's already swinging at my jaw before the bell.", 3, [
    { l: "Block and complain", ok: { t: "I took it on my arms and the referee warned him.", me: -4 } },
    { l: "Return the favor", p: 0.65, ok: { t: "I hit him harder and the crowd approved.", foe: -9 }, fail: { t: "The referee saw me and took a point.", me: -5 } },
  ], { t: "His cheap shot landed square on my jaw.", snd: "kiblast", me: -9 }, { tourney: true });

  fe("The Rival's Slick Trick", "He's got something on his gloves and it stings every time he hits me.", 4, [
    { l: "Check my guard", ok: { t: "I wiped it off and fought careful.", me: -2, ki: 5 } },
    { l: "Call him out", p: 0.7, ok: { t: "The referee checked his gloves and made him change them.", foe: -4 }, fail: { t: "The referee shrugged and he hit me again.", me: -8 } },
    { l: "Scan the gloves", n: { skill: "scan" }, k: 5, ok: { t: "My scan caught the powder. The judges threw out the trick.", foe: -6, mastery: "scan" } },
  ], { t: "I took a full round of that stinging guard.", snd: "block", me: -10 }, { tourney: true });

  fe("The Final Round Bell", "We're both bleeding, I can't feel my arms, and neither of us will sit down.", 3, [
    { l: "Finish it now", p: 0.55, ok: { t: "I emptied everything into one rush and it landed.", foe: -16 }, fail: { t: "He read the rush and countered.", me: -11 } },
    { l: "Circle and breathe", ok: { t: "I circled, breathed, and made him come to me.", ki: 20 } },
  ], { t: "I hesitated at the bell and he stole the last exchange.", snd: "bell", me: -9 }, { tourney: true });

  fe("A Friend Across the Ring", "My training partner is on the other side and he's smiling.", 5, [
    { l: "Fight him seriously", p: 0.6, ok: { t: "We traded real hits and I came out ahead.", foe: -11 }, fail: { t: "He knew my habit and punished it.", me: -8 } },
    { l: "Play it kind", ok: { t: "We put on a good show and both stayed standing.", ki: 15 } },
  ], { t: "I hesitated because he was my friend, and he hit me.", me: -7 }, { tourney: true });

  fe("The Announcer Butchers My Name", "The microphone says something that is not my name.", 3, [
    { l: "Correct him", ok: { t: "I said my name into the mic and the crowd repeated it right.", ki: 10 } },
    { l: "Make him remember", p: 0.65, ok: { t: "I opened with a hit the announcer will never forget.", foe: -8 }, fail: { t: "I overreached and got dropped.", snd: "ko", me: -7 } },
  ], { t: "I stood there annoyed while the round started without me.", snd: "bell", me: -6 }, { tourney: true });

  fe("The Favorite's Entrance", "I watch the champion walk in and the whole building stands up.", 4, [
    { l: "Watch his walk", p: 0.6, ok: { t: "I found the hitch in his step and used it.", foe: -9 }, fail: { t: "He saw me staring and smiled.", me: -5 } },
    { l: "Stay loose", ok: { t: "I stretched and let the noise pass through me.", ki: 15 } },
  ], { t: "I let his entrance get in my head.", me: -7 }, { tourney: true });

  fe("My Master in the Front Row", "I see him in the front row, arms crossed, face saying nothing.", 4, [
    { l: "Show him the basics", ok: { t: "I kept my stance clean and he nodded once.", ki: 15 } },
    { l: "Show him something new", p: 0.55, ok: { t: "The new move landed and he leaned forward.", foe: -13 }, fail: { t: "The move was not ready.", me: -8 } },
  ], { t: "I spent the round watching him instead of the fight.", me: -8 }, { tourney: true });

  fe("The Kid in the Cheap Seats", "A kid with no shoes is screaming my name louder than anyone.", 4, [
    { l: "Fight for the cheap seats", p: 0.65, ok: { t: "I gave them a show and the whole section went wild.", foe: -10, g: 0.01 }, fail: { t: "I went for style and lost the exchange.", me: -7 } },
    { l: "Keep it technical", ok: { t: "I fought clean and the judges noticed.", ki: 12 } },
  ], { t: "I forgot the fight for a second.", me: -6 }, { tourney: true });

  fe("The Rope Breaks", "The top rope snaps and swings straight at my head.", 3, [
    { l: "Duck under it", ok: { t: "I ducked and it missed me.", ki: 5 } },
    { l: "Catch it and swing", p: 0.6, ok: { t: "I grabbed the rope and swung it into him.", foe: -10 }, fail: { t: "It whipped back into my ribs.", me: -8 } },
  ], { t: "The loose rope caught me across the neck.", me: -9 }, { tourney: true });

  fe("A Bet in the Stands", "I can hear money changing hands every time he lands a punch.", 4, [
    { l: "Ignore it", ok: { t: "I shut out the noise and found my rhythm.", ki: 10 } },
    { l: "Ruin their bet", p: 0.6, ok: { t: "I turned the round around and the betting section went quiet.", foe: -12 }, fail: { t: "I got greedy and paid for it.", me: -9 } },
  ], { t: "The noise got under my skin.", me: -6 }, { tourney: true });

  fe("The Referee Looked Away", "He's holding my wrist behind the referee's back.", 4, [
    { l: "Break the grip", ok: { t: "I peeled his fingers off and reset.", me: -2 } },
    { l: "Make him pay legally", p: 0.65, ok: { t: "I spun out and tagged him right in front of the ref.", foe: -11 }, fail: { t: "I pulled too hard and hurt my shoulder.", me: -8 } },
  ], { t: "He kept the grip and used it to throw me.", me: -8 }, { tourney: true });

  fe("The Tiebreaker", "The judges call it even. I get one more exchange to decide everything.", 3, [
    { l: "One clean shot", p: 0.65, ok: { t: "I found the opening and took it.", foe: -14 }, fail: { t: "I swung at air and he made me pay.", me: -9 } },
    { l: "Make him miss", ok: { t: "I made him miss three times and the judges scored it for me.", ki: 10 } },
  ], { t: "I froze and the judges gave him the round.", me: -7 }, { tourney: true });

  fe("The Opponent Who Won't Fall", "I've hit him with everything and he keeps standing up.", 4, [
    { l: "Keep hitting", p: 0.5, ok: { t: "One more hit and his legs finally quit.", foe: -13 }, fail: { t: "He caught my arm and threw me.", me: -10 } },
    { l: "Change targets", p: 0.7, ok: { t: "I switched to the legs and he dropped.", snd: "ko", foe: -11 }, fail: { t: "He was waiting low and kneed me.", me: -8 } },
    { l: "Buy time", ok: { t: "I circled and let him tire himself out.", ki: 15 } },
  ], { t: "I stood there and he headbutted me.", me: -9 }, { tourney: true });

  fe("The Crowd Turns on Me", "They were chanting my name five minutes ago. Now they're booing.", 4, [
    { l: "Give them a reason", p: 0.6, ok: { t: "I landed a beautiful combo and won them back.", foe: -12 }, fail: { t: "I forced it and got countered.", me: -9 } },
    { l: "Fight my own fight", ok: { t: "I stopped listening and fought at my own pace.", ki: 15 } },
  ], { t: "The booing got louder and so did my mistakes.", me: -8 }, { tourney: true });

  fe("One Arm Behind My Back", "My right arm is dead weight. I have to finish this with the other.", 5, [
    { l: "One-armed guard", ok: { t: "I tightened my guard and survived the round.", snd: "block", me: -5, ki: 10 } },
    { l: "All-in left hand", p: 0.5, ok: { t: "My left hand ended it in one shot.", snd: "kiblast", foe: -17 }, fail: { t: "I missed and he had a free target.", me: -12 } },
  ], { t: "He found the dead arm and worked it.", me: -11 }, { tourney: true });

  fe("The Tournament Sponsor", "A man in a suit wants me to lose politely for a bonus.", 4, [
    { l: "Refuse and fight", ok: { t: "I told him no and the crowd heard me.", ki: 10, g: 0.01 } },
    { l: "Take the money and win anyway", p: 0.55, ok: { t: "I took his envelope and won clean. He was furious.", foe: -10, g: 0.01 }, fail: { t: "The distraction cost me the round.", me: -9 } },
  ], { t: "I hesitated and he took the opening.", me: -7 }, { tourney: true });

  fe("A Fan Throws Something", "A bottle comes out of the crowd and lands near my feet.", 3, [
    { l: "Step around it", ok: { t: "I ignored it and kept my eyes on him.", ki: 8 } },
    { l: "Throw it back", p: 0.5, ok: { t: "I caught it and threw it at his head. Wild, but it worked.", foe: -8 }, fail: { t: "I looked away and got hit.", me: -9 } },
  ], { t: "I stared into the crowd and lost the round.", me: -7 }, { tourney: true });

  fe("The Rules Ban Ki", "The judges announce that blasts are banned, so my hands are all I have.", 4, [
    { l: "Fight with fists", ok: { t: "I adapted and found I liked the close range.", ki: 20 } },
    { l: "Use it anyway", p: 0.4, ok: { t: "The blast was small and fast. Nobody saw it.", snd: "kiblast", foe: -13 }, fail: { t: "Everyone saw it. The judges took a point.", me: -6 } },
    { l: "Pole work", n: { skill: "pole_strike" }, k: 15, p: 0.7, ok: { t: "The pole is not Ki, so the judges let it fly.", foe: -11, mastery: "pole_strike" }, fail: { t: "He grabbed the pole and pulled me in.", me: -7, mastery: "pole_strike" } },
  ], { t: "The rule rattled me and he scored clean.", me: -7 }, { tourney: true });

  fe("The Ring Is Lifted", "A giant Ki hand hoists the platform into the air, and I'm standing on it.", 4, [
    { l: "Balance and fight", p: 0.6, ok: { t: "I kept my feet and hit him while he wobbled.", foe: -12 }, fail: { t: "I lost my footing and slid.", me: -8 } },
    { l: "Fly off it", k: 10, ok: { t: "I stepped off the platform and hovered. Out of bounds, but safe.", ki: -5 } },
  ], { t: "The platform tilted and I fell out of bounds.", me: -8 }, { tourney: true });

  fe("The Final Ten Seconds", "Ten seconds on the clock and I know one hit decides this.", 3, [
    { l: "All-out attack", p: 0.55, ok: { t: "I hit him at the bell and the crowd erupted.", snd: "bell", foe: -15 }, fail: { t: "I left myself open at the worst time.", me: -11 } },
    { l: "Protect the lead", ok: { t: "I guarded and ran the clock out.", snd: "block", ki: 10 } },
  ], { t: "The clock ran out while I stood still.", me: -6 }, { tourney: true });

  fe("My Rival's Father Is Yelling", "His old man is at ringside telling him exactly how to break me.", 4, [
    { l: "Prove the old man wrong", p: 0.6, ok: { t: "I did the opposite of everything he called out.", foe: -11 }, fail: { t: "The advice was right and I paid.", me: -8 } },
    { l: "Ignore the corner", ok: { t: "I focused on the body in front of me.", ki: 12 } },
  ], { t: "I let the yelling get inside my head.", me: -7 }, { tourney: true });

  fe("The Trophy Is Right There", "The trophy is on a stand three steps away. He's between me and it.", 4, [
    { l: "Walk through him", p: 0.6, ok: { t: "I walked through his guard and touched the stand.", snd: "block", foe: -13 }, fail: { t: "He caught me reaching.", me: -9 } },
    { l: "Earn it slow", ok: { t: "I took my time and worked him down.", ki: 15 } },
  ], { t: "I stared at the trophy and he hit me from the side.", me: -8 }, { tourney: true });

  fe("The Announcer Calls a Rematch", "The judges want one more round. My body wants a hospital.", 5, [
    { l: "Accept the rematch", p: 0.6, ok: { t: "I fought one more round on will alone, and won.", foe: -12, g: 0.02 }, fail: { t: "My body quit before the round did.", me: -10 } },
    { l: "Ask for a break", ok: { t: "I got a minute and used every second of it.", me: 6, ki: 15 } },
  ], { t: "I stood there too tired to answer.", me: -7 }, { tourney: true });

  fe("A Rival Asks for Advice", "Between rounds, my opponent asks me how I keep standing.", 4, [
    { l: "Tell him the truth", ok: { t: "I told him and he nodded. Then he hit me harder.", me: -4, ki: 10 } },
    { l: "Say nothing", ok: { t: "I saved my breath and my secrets.", ki: 15 } },
  ], { t: "I wasted the break talking and he recovered first.", me: -6 }, { tourney: true });

  fe("The Ring Collapses", "The whole platform gives way and we drop together.", 3, [
    { l: "Land on my feet", p: 0.65, ok: { t: "I landed first and hit him on the way down.", foe: -11 }, fail: { t: "I landed on my back.", me: -9 } },
    { l: "Cushion with Ki", k: 20, ok: { t: "I softened the drop and stood up clean.", ki: -5 } },
  ], { t: "I hit the ground hard and the count started.", me: -11 }, { tourney: true });

  fe("I Can't Feel My Legs", "The last hit numbed everything below my waist.", 4, [
    { l: "Fight from the ground", p: 0.55, ok: { t: "I swept his legs from the floor and got up.", snd: "ko", foe: -10 }, fail: { t: "He circled and hit me where I couldn't move.", me: -11 } },
    { l: "Stall and recover", ok: { t: "I stalled until the feeling came back.", me: 7, ki: 10 } },
  ], { t: "I stayed down too long and the count ended it.", me: -12 }, { tourney: true });

  fe("The Last Exchange of the Final", "The final buzzer is close and we're both throwing everything.", 3, [
    { l: "Head-on clash", p: 0.55, ok: { t: "We clashed and I was the one still standing.", foe: -16 }, fail: { t: "The clash went his way.", me: -12 } },
    { l: "Masenko before the bell", n: { skill: "masenko" }, k: 30, p: 0.7, ok: { t: "The Masenko hit just before the bell.", snd: "masenko", foe: -15, mastery: "masenko" }, fail: { t: "I fired late and he slipped it.", me: -8, mastery: "masenko" } },
    { l: "Guard the judges' score", ok: { t: "I defended the last seconds and let the cards decide.", ki: 10 } },
  ], { t: "The buzzer caught me mid-windup.", me: -8 }, { tourney: true });

  // ------------------------------------------------------------------ raid (30)
  fe("The Sky Opens Over the City", "A shape cuts through the clouds and my ears pop before I even see it.", 4, [
    { l: "Get people inside", ok: { t: "I herded a whole street into a stairwell.", me: -3, ki: 5 } },
    { l: "Fly up and meet it", p: 0.6, ok: { t: "I met the shape in the air and made it bleed.", foe: -10 }, fail: { t: "It swatted me out of the sky.", me: -9 } },
  ], { t: "I stood in the street and watched it land.", me: -8 }, { raid: true });

  fe("A Building Leans Over the Street", "The tower is coming down right at me and there are people under it.", 4, [
    { l: "Evacuate first", ok: { t: "I cleared the block before it came down.", snd: "block", ki: 5 } },
    { l: "Hold the wall", p: 0.7, ok: { t: "I braced the wall and people ran under it.", snd: "block", me: -4 }, fail: { t: "The wall gave and dust swallowed me.", me: -10 } },
    { l: "Blast it into the river", p: 0.6, ok: { t: "The slab fell into the water instead of the street.", ki: -10 }, fail: { t: "Debris rained on the crowd.", snd: "boom", me: -8 } },
  ], { t: "The building came down while I stared at it.", snd: "boom", me: -9 }, { raid: true });

  fe("The Child in the Rubble", "A small hand is sticking out of the wall, and I can hear him crying.", 4, [
    { l: "Dig with my hands", ok: { t: "I pulled him out before the dust settled.", ki: 10, me: -3 } },
    { l: "Lift the slab with Ki", k: 20, p: 0.65, ok: { t: "I lifted the slab and he crawled free.", ki: 10 }, fail: { t: "The slab shifted and I caught it with my back.", me: -9 } },
  ], { t: "The dust settled and I heard nothing.", me: -8 }, { raid: true });

  fe("My Family's Street", "The fight is moving toward the street where I grew up.", 4, [
    { l: "Go to them", p: 0.6, ok: { t: "I got there first and moved them to the shelter.", me: -4 }, fail: { t: "I got there too late to stop the blast.", snd: "kiblast", me: -10 } },
    { l: "Trust the shelter", ok: { t: "I trusted the plan and kept fighting.", ki: 15 } },
  ], { t: "I couldn't choose and the street paid for it.", me: -9 }, { raid: true });

  fe("The Invader Makes His Offer", "{foe} offers to spare the city if I kneel.", 5, [
    { l: "Refuse out loud", ok: { t: "I said no where everyone could hear it.", g: 0.01, ki: 10 } },
    { l: "Answer with a blast", p: 0.5, ok: { t: "My blast hit him in the chest.", snd: "kiblast", foe: -12 }, fail: { t: "He caught the blast and threw it back.", snd: "kiblast", me: -11 } },
    { l: "Take the deal and lie", p: 0.6, ok: { t: "He believed me and dropped his guard.", snd: "block", foe: -8 }, fail: { t: "He knew I was lying.", me: -9 } },
  ], { t: "{foe} got bored of waiting.", me: -9 }, { raid: true, foe: "frieza" });

  fe("The Shelter Doors Are Jammed", "A hundred people are pushing at my back and the doors won't open.", 4, [
    { l: "Pry them open", p: 0.7, ok: { t: "The doors gave and the crowd poured in.", ki: 15 }, fail: { t: "My hands slipped and the doors held.", me: -5 } },
    { l: "Blast the hinges", k: 15, ok: { t: "I blew the hinges clean off.", ki: 10 } },
  ], { t: "The crowd panicked behind me.", me: -6 }, { raid: true });

  fe("A Bus Full of People", "A bus is stuck in the road and the fight is walking right at it. I'm all that's between them.", 4, [
    { l: "Lift it out", p: 0.65, ok: { t: "I carried the bus three blocks to safety.", snd: "block", ki: 20 }, fail: { t: "I dropped one end and the frame screamed.", snd: "ko", me: -8 } },
    { l: "Clear the road first", ok: { t: "I cleared a path and the driver floored it.", snd: "ko", ki: 8 } },
  ], { t: "The bus took the edge of the blast.", snd: "kiblast", me: -9 }, { raid: true });

  fe("The School Is Still Standing", "The kids are still inside the school and I'm the closest thing to a wall they have.", 4, [
    { l: "Guard the gate", ok: { t: "I stood at the gate and nothing got past.", me: -5, ki: 10 } },
    { l: "Chase the attackers", p: 0.6, ok: { t: "I caught them before they reached the playground.", foe: -10 }, fail: { t: "I left the gate and they slipped in.", me: -9 } },
  ], { t: "The wall came down on the yard.", me: -10 }, { raid: true });

  fe("Smoke Everywhere", "The street is black with smoke and I can't see the people inside it.", 3, [
    { l: "Sense the heartbeats", n: { skill: "ki_sense" }, k: 5, ok: { t: "I felt them through the smoke and followed.", ki: 10, mastery: "ki_sense" } },
    { l: "Blow the smoke away", k: 15, ok: { t: "One sweep of Ki cleared the whole street.", ki: 5 } },
    { l: "Crawl low", p: 0.7, ok: { t: "I crawled under and found two kids.", me: -3 }, fail: { t: "I got lost and came out coughing.", me: -6 } },
  ], { t: "I stood in the smoke and breathed it in.", me: -6 }, { raid: true });

  fe("A Man Won't Leave His Shop", "He's holding the counter and shouting at me about his family's shop.", 4, [
    { l: "Carry him out", p: 0.7, ok: { t: "He fought me the whole way and thanked me later.", me: -4 }, fail: { t: "He bit my arm and I dropped him in the doorway.", snd: "ko", me: -8 } },
    { l: "Grab his till too", ok: { t: "I carried the man and the money box. He cried.", ki: 8 } },
  ], { t: "The shop came down with him inside.", me: -9 }, { raid: true });

  fe("The Bridge Is Breaking", "The span is folding under my feet with cars still on it.", 4, [
    { l: "Hold it up", p: 0.6, ok: { t: "I held the span while the last car crossed.", ki: -20, g: 0.01 }, fail: { t: "The span folded and I went into the river.", me: -10 } },
    { l: "Reroute the traffic", ok: { t: "I waved the cars back and nobody went over.", snd: "kiblast", ki: 10 } },
  ], { t: "The bridge went down while I hovered above it.", me: -9 }, { raid: true });

  fe("The Enemy Lands in the Plaza", "{foe} drops into the plaza and the paving stones jump.", 4, [
    { l: "Hit him before he stands", p: 0.6, ok: { t: "I hit him mid-landing and he skidded.", foe: -11 }, fail: { t: "He caught my fist and squeezed.", me: -9 } },
    { l: "Get the plaza empty", ok: { t: "I shoved the last stragglers into an alley.", ki: 10 } },
    { l: "Ki blast from cover", k: 20, p: 0.7, ok: { t: "My blast caught him in the shoulder.", snd: "kiblast", foe: -9 }, fail: { t: "He spotted me and kicked rubble my way.", snd: "boom", me: -8 } },
  ], { t: "He stood up and started with the crowd.", me: -9 }, { raid: true, foe: "raditz" });

  fe("Someone Shouts My Name", "A voice calls me from a collapsed doorway.", 3, [
    { l: "Go toward the voice", p: 0.65, ok: { t: "I pulled a woman out from under a beam.", snd: "kiblast", me: -4, ki: 10 }, fail: { t: "The voice was bait and the blast found me.", snd: "kiblast", me: -9 } },
    { l: "Stay on the enemy", ok: { t: "I stayed on the attack and trusted the shelter.", foe: -6 } },
  ], { t: "I hesitated between the voice and the fight.", me: -7 }, { raid: true });

  fe("The Power Lines Come Down", "A severed cable is whipping sparks at me across the street.", 3, [
    { l: "Catch the cable", p: 0.65, ok: { t: "I caught it and grounded it away from the crowd.", ki: 10 }, fail: { t: "The current ran up my arm. It hurt more than expected.", me: -8 } },
    { l: "Cut the power at the source", ok: { t: "I tore the transformer loose and the street went dark and safe.", ki: 5 } },
  ], { t: "The cable caught a runner in the leg.", me: -7 }, { raid: true });

  fe("The Rooftop Is Crowded", "Thirty people are on a roof and the fire is climbing toward my feet.", 4, [
    { l: "Ferry them down", ok: { t: "I flew twelve people off that roof.", ki: 15, me: -3 } },
    { l: "Hold the roof with Ki", p: 0.6, ok: { t: "I held the whole roof together while they climbed down.", ki: -25 }, fail: { t: "The roof sagged and I caught the worst of it.", me: -10 } },
  ], { t: "The roof went before I could reach it.", me: -11 }, { raid: true });

  fe("The Hospital's Backup Power", "The lights are dying and I can hear the machines inside losing their rhythm.", 4, [
    { l: "Find the generator", p: 0.7, ok: { t: "I got the generator running and the lights came back.", ki: 10 }, fail: { t: "I couldn't find the breaker in the dark.", me: -4 } },
    { l: "Shield the ward", ok: { t: "I stood outside the ward and ate every stray blast.", snd: "kiblast", me: -6, ki: 5 } },
  ], { t: "The ward went dark behind me.", me: -8 }, { raid: true });

  fe("A Soldier Hands Me a Rifle", "A wounded soldier pushes his rifle into my hands.", 4, [
    { l: "Take it and cover the retreat", p: 0.6, ok: { t: "I fired the rifle and covered the retreat.", foe: -6 }, fail: { t: "The rifle was useless against him.", me: -7 } },
    { l: "Hand it back", ok: { t: "I gave it back and used my hands instead.", ki: 10 } },
  ], { t: "I stared at the rifle and the retreat stalled.", me: -7 }, { raid: true });

  fe("The Evacuation Route Is Blocked", "The only road out is buried, and I have a column of people behind me.", 4, [
    { l: "Bomb the rubble", k: 20, p: 0.7, ok: { t: "I blew a hole big enough for everyone.", ki: 10 }, fail: { t: "The blast brought more down.", snd: "kiblast", me: -9 } },
    { l: "Guide them over", ok: { t: "I carried the old ones over the debris one by one.", snd: "boom", ki: 8, me: -3 } },
  ], { t: "The column turned back and lost an hour.", me: -6 }, { raid: true });

  fe("The Invader Counts Down", "{foe} starts counting down from ten and smiling.", 3, [
    { l: "Attack before zero", p: 0.55, ok: { t: "I hit him at three and he lost the count.", foe: -14 }, fail: { t: "He finished the count and the blast went off.", snd: "kiblast", me: -12 } },
    { l: "Evacuate the blast zone", ok: { t: "I cleared the zone and let the count finish.", ki: 15 } },
  ], { t: "The count ended and I was still standing in the middle of it.", me: -13 }, { raid: true, foe: "cell" });

  fe("A Mother Can't Find Her Son", "She's grabbing my arm and screaming a name into the dust.", 4, [
    { l: "Search with Ki", n: { skill: "ki_sense" }, k: 10, ok: { t: "I found him under a van, breathing.", ki: 10, mastery: "ki_sense" } },
    { l: "Search with my hands", p: 0.7, ok: { t: "I tore through three rooms and found him.", me: -4 }, fail: { t: "I searched the wrong building.", snd: "boom", me: -6 } },
  ], { t: "I never found him.", me: -8 }, { raid: true });

  fe("The Dam Is Cracked", "A crack is spreading across the dam and I can see the houses down in the valley.", 4, [
    { l: "Patch it with Ki", p: 0.6, ok: { t: "I held the crack shut until the town got out.", ki: -25, g: 0.01 }, fail: { t: "The water took me off my feet.", me: -11 } },
    { l: "Warn the valley", ok: { t: "I flew the valley line shouting. Everyone ran uphill.", ki: 15 } },
  ], { t: "The crack widened while I decided.", me: -9 }, { raid: true });

  fe("The Crowd Pulls Me Back", "People are grabbing my arms, begging me not to go.", 4, [
    { l: "Shake them off", p: 0.65, ok: { t: "I broke free and got back into the fight.", foe: -7 }, fail: { t: "I hurt someone shoving free and froze.", me: -4 } },
    { l: "Stay and shield them", ok: { t: "I stayed and blocked the debris with my body.", snd: "boom", me: -6, ki: 5 } },
  ], { t: "I stood there with my arms full of people.", me: -7 }, { raid: true });

  fe("The Invader Laughs at the City", "{foe} is laughing at the burning skyline.", 4, [
    { l: "Make him stop", p: 0.5, ok: { t: "I hit him in the mouth and the laugh died.", foe: -13 }, fail: { t: "He hit me so hard the street cracked.", me: -12 } },
    { l: "Keep him talking", ok: { t: "I kept him talking while the last bus left.", ki: 15 } },
  ], { t: "The laugh went on and the street emptied badly.", me: -8 }, { raid: true, foe: "vegeta" });

  fe("A Kid Won't Stop Screaming", "A boy is sitting in the road with his hands over his ears, and he won't look at me.", 3, [
    { l: "Calm him down", ok: { t: "I put my hand on his head and he went quiet.", ki: 10 } },
    { l: "Carry him out", p: 0.7, ok: { t: "I ran him to the shelter with his hands over his ears.", me: -3 }, fail: { t: "The shockwave threw us both.", snd: "kiblast", me: -8 } },
  ], { t: "I left him there and the next blast reached us both.", snd: "kiblast", me: -8 }, { raid: true });

  fe("The Plaza Is a Crater", "The plaza is gone, the crater is full of broken stone, and I can hear people under it.", 4, [
    { l: "Dig for survivors", p: 0.65, ok: { t: "I pulled three people out of the crater.", snd: "boom", me: -5, ki: 10 }, fail: { t: "The edge collapsed on me.", snd: "boom", me: -9 } },
    { l: "Dig with one eye on the sky", ok: { t: "I dug with one eye up and stayed alive.", ki: 5 } },
  ], { t: "I stood at the edge and no one answered.", me: -8 }, { raid: true });

  fe("My Old Teacher Is in the Crowd", "My first teacher is stuck in the crowd near the fight.", 4, [
    { l: "Get him out personally", p: 0.6, ok: { t: "I grabbed him and got him clear.", me: -4 }, fail: { t: "He refused to move and I lost time.", me: -7 } },
    { l: "Trust the evacuation", ok: { t: "I let the wardens take him and kept fighting.", foe: -6 } },
  ], { t: "I couldn't look at him and fight at the same time.", me: -9 }, { raid: true });

  fe("The Last Helicopter", "One helicopter is loading the wounded and I'm the only one who can see the rotor through the smoke.", 4, [
    { l: "Fly it out myself", p: 0.55, ok: { t: "I carried the chopper out of the smoke.", ki: -20, me: -4 }, fail: { t: "The rotor clipped a building.", snd: "boom", me: -10 } },
    { l: "Clear the landing zone", ok: { t: "I cleared the roof so it could land.", ki: 10 } },
  ], { t: "The smoke swallowed the lights.", me: -9 }, { raid: true });

  fe("The Enemy Holds a Hostage", "{foe} lifts a woman by the coat and looks at me.", 5, [
    { l: "Trade myself", p: 0.5, ok: { t: "He let her go and I got a hit in.", foe: -10, me: -6 }, fail: { t: "He took the trade and hit me with both hands.", me: -13 } },
    { l: "Blast his arm", p: 0.45, ok: { t: "I hit the arm holding her.", foe: -8 }, fail: { t: "The blast grazed her shoulder.", snd: "kiblast", me: -9 } },
    { l: "Talk him down", ok: { t: "I kept him talking until she slipped free.", ki: 10 } },
  ], { t: "He got tired of me and threw her.", me: -13 }, { raid: true, foe: "ginyu" });

  fe("The Radio Still Works", "A cracked radio at my feet is still broadcasting the emergency channel.", 4, [
    { l: "Call every frequency", ok: { t: "I got the shelters on the air and told them where to go.", ki: 15 } },
    { l: "Broadcast a challenge", p: 0.6, ok: { t: "The invader answered me instead of the city.", foe: -7 }, fail: { t: "He answered by leveling the building with the antenna.", snd: "boom", me: -10 } },
  ], { t: "The radio died in my hand.", me: -6 }, { raid: true });

  fe("The Dust Settles", "The noise stops and I'm standing in dust and overturned cars.", 4, [
    { l: "Count the living", ok: { t: "I walked the street and counted. Most of them made it.", me: 5, ki: 10 } },
    { l: "Keep hunting", p: 0.65, ok: { t: "I found a straggler and ended it.", foe: -9 }, fail: { t: "It was a trap and it cost me.", me: -9 } },
  ], { t: "I stood in the dust too long.", me: -7 }, { raid: true });

  // ------------------------------------------------------------------ sparring (20)
  fe("A Partner Who Doesn't Hold Back", "My partner is not pulling his punches today.", 4, [
    { l: "Match his pace", p: 0.6, ok: { t: "I matched him and got the last hit.", foe: -8 }, fail: { t: "He outclassed me and dropped me.", snd: "ko", me: -7 } },
    { l: "Slow it down", ok: { t: "I slowed the pace and worked my technique.", ki: 15 } },
  ], { t: "I let him set the rhythm all round.", me: -6 }, { spar: true });

  fe("The Master Corrects My Stance", "He taps my back foot with a stick and says nothing.", 4, [
    { l: "Fix it", ok: { t: "I fixed my feet and my whole punch changed.", ki: 15, g: 0.01 } },
    { l: "Argue", p: 0.5, ok: { t: "I tried it my way and it worked once.", foe: -6 }, fail: { t: "He proved his point with my ribs.", me: -7 } },
  ], { t: "I ignored him and repeated the mistake.", me: -5 }, { spar: true });

  fe("I Dropped My Guard", "My hands came down for half a second and he saw it.", 3, [
    { l: "Reset fast", p: 0.65, ok: { t: "I snapped my guard back before the follow-up.", snd: "block", ki: 10 }, fail: { t: "He tagged me clean.", me: -8 } },
    { l: "Take it", ok: { t: "I ate it and learned the lesson.", me: -4 } },
  ], { t: "He hit me before I moved.", me: -8 }, { spar: true });

  fe("Sparring Blindfolded", "The master ties a cloth over my eyes and steps back.", 4, [
    { l: "Sense him", n: { skill: "ki_sense" }, ok: { t: "I read every step without seeing him.", foe: -6, mastery: "ki_sense" } },
    { l: "Peek", p: 0.5, ok: { t: "I peeked and got one free hit.", foe: -5 }, fail: { t: "He noticed and swept my legs.", me: -6 } },
  ], { t: "I swung at nothing until the cloth came off.", me: -6 }, { spar: true });

  fe("A Faster Partner", "He's faster than me and he knows it.", 4, [
    { l: "Catch him once", p: 0.5, ok: { t: "I timed one perfect counter.", foe: -8 }, fail: { t: "I swung at air all round.", me: -6 } },
    { l: "Work the angles", ok: { t: "I cut the ring in half and made him come to me.", ki: 15 } },
  ], { t: "I chased him until I was tired.", me: -6 }, { spar: true });

  fe("The Master Calls It Early", "He waves his hand and tells us to stop.", 4, [
    { l: "Stop", ok: { t: "I stopped and he explained what I had almost done.", ki: 15 } },
    { l: "One more", p: 0.55, ok: { t: "One more exchange and I found something.", foe: -7, g: 0.01 }, fail: { t: "I got careless and paid for it.", me: -7 } },
  ], { t: "I stood there confused and he hit me anyway.", me: -6 }, { spar: true });

  fe("One More Round", "We said last round twice already.", 3, [
    { l: "Go again", p: 0.6, ok: { t: "The extra round sharpened everything.", g: 0.01, ki: 10 }, fail: { t: "My legs quit before his did.", me: -6 } },
    { l: "Call it", ok: { t: "I called it and rested.", me: 4, ki: 15 } },
  ], { t: "We stood around until the light went.", me: -4 }, { spar: true });

  fe("Learning His Rhythm", "He throws the same three-hit combo at me every time.", 4, [
    { l: "Wait for the pattern", ok: { t: "I found the beat and started landing.", foe: -7, ki: 10 } },
    { l: "Break it", p: 0.55, ok: { t: "I broke his rhythm with a feint.", foe: -9 }, fail: { t: "He read the feint.", me: -6 } },
  ], { t: "I kept eating the same combo.", me: -6 }, { spar: true });

  fe("A Partner Half My Size", "The kid is half my height and twice as eager.", 3, [
    { l: "Keep it light", ok: { t: "I kept it light and he learned fast.", ki: 15 } },
    { l: "Toy with him", p: 0.5, ok: { t: "I played around and he never touched me.", ki: 10 }, fail: { t: "He caught me with a real hit and I staggered.", me: -6 } },
  ], { t: "He got bored and left the mat.", me: -4 }, { spar: true });

  fe("The Bet Over Lunch", "The loser buys lunch for the whole dojo, and I really hate losing lunch.", 3, [
    { l: "Win the bet", p: 0.55, ok: { t: "I won the bet and the lunch.", g: 0.01 }, fail: { t: "I lost the bet and my appetite.", me: -5 } },
    { l: "Split the bill", ok: { t: "We split the bill and trained more.", ki: 12 } },
  ], { t: "We argued about the rules until we forgot to spar.", me: -3 }, { spar: true });

  fe("I Hurt My Partner", "My elbow caught him wrong and he went down.", 4, [
    { l: "Check on him", ok: { t: "I stopped the round and helped him up.", ki: 12 } },
    { l: "Keep going", p: 0.55, ok: { t: "We kept going and he got payback.", foe: -6 }, fail: { t: "He was angrier than I thought.", me: -7 } },
  ], { t: "He got up alone and wouldn't look at me.", me: -4 }, { spar: true });

  fe("The Master's Demonstration", "He says he will show me the move once, slowly.", 4, [
    { l: "Watch and copy", ok: { t: "I copied the motion and it felt right.", g: 0.01, ki: 15 } },
    { l: "Try to block it", p: 0.45, ok: { t: "I blocked a fraction of it and learned plenty.", snd: "block", foe: -4, ki: 5 }, fail: { t: "The demonstration knocked me across the yard.", snd: "ko", me: -9 } },
  ], { t: "I watched and forgot it immediately.", me: -3 }, { spar: true });

  fe("Sparring on the Water", "We're standing on the lake surface and it ripples with every step.", 4, [
    { l: "Keep my footing", p: 0.65, ok: { t: "I held the surface and dodged the sweep.", ki: 12 }, fail: { t: "I fell in and he laughed.", me: -5 } },
    { l: "Blast the surface", k: 15, p: 0.6, ok: { t: "The blast threw water in his eyes.", snd: "kiblast", foe: -7 }, fail: { t: "We both got soaked and he hit me.", me: -6 } },
    { l: "Stay near the bank", ok: { t: "I stayed shallow and kept my balance.", ki: 8 } },
  ], { t: "I sank to my knees in the water.", me: -5 }, { spar: true });

  fe("Two on One", "Two of the older students want to test me together.", 4, [
    { l: "Split them", p: 0.5, ok: { t: "I split them apart and handled one at a time.", foe: -8 }, fail: { t: "They boxed me in and worked me over.", me: -8 } },
    { l: "Guard and wait", ok: { t: "I guarded and let them tire.", snd: "block", ki: 15 } },
  ], { t: "They caught me between them.", me: -8 }, { spar: true, maxAge: 17 });

  fe("My Partner Cheats", "He grabbed my shirt where the master can't see.", 3, [
    { l: "Call it", ok: { t: "I called him out and he stopped.", ki: 10 } },
    { l: "Cheat back", p: 0.55, ok: { t: "I cheated better and he never knew.", foe: -6 }, fail: { t: "He caught me and we both got in trouble.", me: -5 } },
  ], { t: "He kept the grip and threw me with it.", me: -6 }, { spar: true, maxAge: 17 });

  fe("The Low Stance Drill", "My legs are burning and he says hold it one more minute.", 4, [
    { l: "Hold it", p: 0.7, ok: { t: "I held until my legs shook, then longer.", g: 0.01, ki: 10 }, fail: { t: "I stood up early and had to restart.", me: -4 } },
    { l: "Rest and reset", ok: { t: "I rested and did it clean on the last try.", ki: 12 } },
  ], { t: "I collapsed and the whole line laughed.", snd: "boom", me: -4 }, { spar: true });

  fe("Practice Until Dark", "The sun is down and neither of us wants to be the one who tells the other to stop.", 3, [
    { l: "Keep going", p: 0.6, ok: { t: "I trained into the dark and found another gear.", g: 0.02, me: -3 }, fail: { t: "I pulled something in the cold.", me: -7 } },
    { l: "Stop at sunset", ok: { t: "I stopped and stretched. Nothing gained, nothing broken.", ki: 15 } },
  ], { t: "We stood in the dark doing nothing.", me: -3 }, { spar: true });

  fe("A Partner Who Talks Too Much", "He's explaining his technique to me while he throws it.", 3, [
    { l: "Answer him", p: 0.6, ok: { t: "I answered mid-combo and he shut up.", foe: -6 }, fail: { t: "Talking got me hit.", me: -6 } },
    { l: "Let him talk", ok: { t: "I let him talk and worked my basics.", ki: 12 } },
  ], { t: "I listened to him instead of his hands.", me: -5 }, { spar: true, maxAge: 17 });

  fe("The Last Rep", "One more set and my arms will not answer tomorrow.", 3, [
    { l: "Push through", p: 0.65, ok: { t: "The last rep went up and I felt stronger.", g: 0.02, me: -3 }, fail: { t: "The last rep beat me.", me: -6 } },
    { l: "Stop here", ok: { t: "I stopped at the rep that felt honest.", ki: 15 } },
  ], { t: "I sat on the bench and did nothing.", me: -3 }, { spar: true });

  fe("Sparring Over the Cliffs", "The master picked a training ground with a long drop on my left.", 4, [
    { l: "Stay off the edge", ok: { t: "I kept the fight away from the drop.", ki: 12 } },
    { l: "Push him to the edge", p: 0.55, ok: { t: "I drove him to the edge and he yielded.", foe: -8 }, fail: { t: "He reversed and I nearly went over.", me: -9 } },
  ], { t: "The wind pushed me toward the drop.", me: -7 }, { spar: true });
})();
