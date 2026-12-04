/*
 * [mod] Dragon Ball Z - eventos aleatorios.
 *
 * 315 eventos repartidos en siete familias. Cada uno es una linea:
 *
 *   ev(categoria, titulo, texto, efectos, requisitos)
 *
 * Efectos (todos opcionales):
 *   g        fraccion del poder de pelea que ganas (negativo = pierdes)
 *   flat     poder plano que ganas
 *   ki       fraccion del ki maximo que recuperas o gastas
 *   hp       fraccion de la vida que ganas o pierdes
 *   kiMax    ki maximo que sube
 *   ball     esferas del dragon que consigues
 *   unlock   id de transformacion que despiertas (solo de tu raza)
 *   formOff  pierdes la transformacion activa
 *   train    sesiones gratis con tu maestro actual
 *
 * Requisitos:
 *   pl       poder total minimo
 *   race     raza (string o lista)
 *   form     transformacion activa exacta
 *   noForm   solo sin transformacion
 *   hasForm  transformacion ya desbloqueada
 *   master   maestro terminado (roshi, korin, kami)
 *   balls    esferas minimas
 *
 * El motor los filtra, evita repetir y aplica el resultado (dbz-mode.js).
 */
(() => {
  "use strict";
  const E = [];
  const ev = (cat, title, text, fx, need) => E.push({ i: E.length, cat, title, text, fx: fx || {}, need: need || null });

  // ------------------------------------------------------------- entrenamiento (55)
  ev("Training", "Gravity x10", "I set the machine to ten times Earth's gravity. Every step weighed as much as a house.", { g: 0.09, hp: 0.15 });
  ev("Training", "The Rock Belt", "I carried rocks on my back all day, like in the old days with Master Roshi.", { g: 0.06, hp: 0.1 });
  ev("Training", "Sunrise Sprint", "I ran until the sun came up and the air burned my lungs.", { g: 0.05, hp: 0.12 });
  ev("Training", "A Hundred Thousand Punches in the Air", "I repeated the same combo until my arms stopped hurting.", { g: 0.07 });
  ev("Training", "Meditation Under the Waterfall", "I sat under the freezing water until the noise of the world disappeared.", { g: 0.04, ki: 0.5, kiMax: 4 });
  ev("Training", "The Abandoned Temple", "I found a ruined temple and trained alone between the columns.", { g: 0.06, flat: 30 });
  ev("Training", "Filling Up on Ki", "I spent the afternoon filling up on Ki from my gut, without moving a finger.", { ki: 0.7, kiMax: 6 });
  ev("Training", "Breath Control", "I learned to breathe through Ki, not through my lungs.", { ki: 0.6, kiMax: 5 });
  ev("Training", "The 3,000-Meter Pit", "I went down and up the pit a thousand times carrying rocks. By the end I couldn't feel my legs.", { g: 0.08, hp: -0.18, flat: 20 });
  ev("Training", "Sparring With My Shadow", "I fought my own reflection in the lake until night fell.", { g: 0.05, hp: 0.08 });
  ev("Training", "The Mountain of Echoes", "I let out a Kiai so loud the mountain threw it back three times.", { g: 0.05, ki: 0.3 });
  ev("Training", "Leaping Over Lava", "I crossed the crater hopping from rock to rock. One slip and I wouldn't be telling this.", { g: 0.07, hp: -0.12 });
  ev("Training", "Desert Endurance", "I walked three days without water, carrying my own weight.", { g: 0.06, hp: 0.2, ki: 0.2 });
  ev("Training", "The Hundred-Year Wall", "I hit the same wall until I cracked it.", { g: 0.07, flat: 40 }, { pl: 400 });
  ev("Training", "Sleeping Underwater", "I learned to sleep with Ki holding my breath for me.", { kiMax: 8, hp: 0.18 });
  ev("Training", "The 500 km Walk", "I went to the other side of the continent and back without a vehicle.", { g: 0.06, hp: 0.12 });
  ev("Training", "The Time Room", "I walked into the room where a year is a day. I came out different.", { g: 0.14, hp: -0.1 }, { pl: 1000000 });
  ev("Training", "Carrying Someone on Your Back", "I carried a sleeping warrior for ten hours of trail.", { g: 0.05, flat: 25 });
  ev("Training", "Punches to Stone", "I split stones with the edge of my hand until my knuckles bled.", { g: 0.05, flat: 20 });
  ev("Training", "The 100-Meter Tree", "I climbed up and down the tallest tree in the forest without touching a branch.", { g: 0.04, hp: 0.1 });
  ev("Training", "Race Against the Train", "I beat the freight train by two cars. The engineer didn't believe it.", { g: 0.05 });
  ev("Training", "The Frozen River", "I trained barefoot on the ice to get my body used to pain.", { g: 0.04, ki: 0.25, hp: -0.08 });
  ev("Training", "Climbing the Tower", "I climbed a hundred-story tower hanging off the ledges.", { g: 0.06, hp: 0.1 });
  ev("Training", "Training at Night", "The silence of the night lets me hear my own Ki.", { g: 0.05, ki: 0.4 });
  ev("Training", "The Old Dojo", "An empty dojo, a sandbag and four walls. That's enough.", { g: 0.06, flat: 15 });
  ev("Training", "Kicks Only", "I tied my hands behind my back and fought with my legs only.", { g: 0.06 });
  ev("Training", "Silent Meditation", "Not one thought in six hours. Just Ki spinning.", { ki: 0.8, kiMax: 5 });
  ev("Training", "The Sandbag", "I hit the bag until it tore, then put up another one.", { g: 0.04, flat: 12 });
  ev("Training", "A Hundred Push-Ups an Hour", "An absurd routine I ran twelve times in a row.", { g: 0.06, hp: 0.15 });
  ev("Training", "Weight on the Ankles", "I strapped lead to my ankles and didn't take it off for a week.", { g: 0.07, hp: -0.05 });
  ev("Training", "The Bamboo Forest", "I dodged stalks falling from above at full speed.", { g: 0.05, hp: 0.1 });
  ev("Training", "The Cliff Jump", "I jumped from cliff to cliff until I reached the other side of the valley.", { g: 0.06 });
  ev("Training", "Precision Training", "I threw stones at a coin a hundred meters away and didn't miss twice in a row.", { g: 0.05, ki: 0.2 });
  ev("Training", "Breaking Bricks", "I broke a stack of bricks with my forehead. Don't try it.", { g: 0.04, hp: -0.1, flat: 18 });
  ev("Training", "The Giant Fish Pond", "I swam among fish the size of a boat.", { g: 0.05, hp: 0.12 });
  ev("Training", "Training in the Rain", "The storm was no excuse. Neither was the mud.", { g: 0.06, hp: 0.05 });
  ev("Training", "Running With a Cow on My Shoulders", "Master Roshi would've laughed. The cow didn't.", { g: 0.06, flat: 20 });
  ev("Training", "The 100-Lap Circuit", "A hundred laps around the village. On lap 87 I lost count and started over.", { g: 0.07, hp: 0.1 });
  ev("Training", "Learning to Dodge", "I didn't land a single punch: I just dodged for three hours.", { g: 0.05, hp: 0.15 });
  ev("Training", "Catching an Arrow", "The archer shot a hundred times. I caught ninety-nine.", { g: 0.05, ki: 0.25 });
  ev("Training", "Silence Training", "A month without talking, just breathing and moving.", { kiMax: 10, ki: 0.6 }, { pl: 300 });
  ev("Training", "Four Hours of Sleep", "My body got used to resting less and putting out more.", { g: 0.04, hp: -0.1, kiMax: 6 });
  ev("Training", "Training Blindfolded", "With no sight, Ki becomes your eyes.", { g: 0.06, ki: 0.3 }, { pl: 800 });
  ev("Training", "The Monk's Routine", "Sweep, carry water, cook and train. All with the same weight on me.", { g: 0.05, flat: 25 });
  ev("Training", "Punching the Water", "The waterfall mocked me. In the end I landed one punch.", { g: 0.05, ki: 0.2 });
  ev("Training", "The Rope Bridge", "I crossed the abyss a hundred times carrying stones.", { g: 0.06, hp: -0.06 });
  ev("Training", "The 1,000 Jumps", "A thousand jumps nonstop. At 900 the world went blurry.", { g: 0.05, hp: 0.12 });
  ev("Training", "Meditating on One Leg", "Four hours on one foot, with a stone in each hand.", { ki: 0.5, kiMax: 7, hp: 0.1 });
  ev("Training", "Ki in the Palm", "I spun a sphere of Ki between my hands until it stopped burning.", { ki: 0.35, g: 0.04 });
  ev("Training", "Pushing the Train", "The train braked. I didn't.", { g: 0.08, hp: -0.15, flat: 30 });
  ev("Training", "The Iron Glove", "I put on iron gloves and hit the same spot until it caved in.", { g: 0.06, flat: 22 });
  ev("Training", "Toughing It Out", "I ate a hit from a guy three levels above me without going down.", { g: 0.05, hp: 0.2 }, { pl: 2000 });
  ev("Training", "Wrapping Yourself in Ki", "I learned to wrap myself in Ki like armor.", { kiMax: 12, ki: 0.4 }, { pl: 5000 });
  ev("Training", "The 100-Round Fight", "A hundred rounds against my own master. I lost ninety-nine.", { g: 0.08, hp: -0.2 }, { pl: 10000 });
  ev("Training", "The Body's Limit", "I wanted to find out where my limit is and passed out before I did.", { g: 0.1, hp: -0.35 }, { pl: 50000 });

  // ----------------------------------------------------------------- maestros (45)
  ev("Master", "Roshi Gets Up Early", "The old man woke me before the sun. He said sleeping is for the weak, then went back to bed himself.", { g: 0.05, hp: 0.1 }, { master: "roshi" });
  ev("Master", "Master Roshi's Milk", "I delivered milk all over the island, running and without breaking a single bottle.", { g: 0.06, flat: 15 }, { master: "roshi" });
  ev("Master", "The Hundred-Ton Rock", "Roshi asked me to move a rock even he couldn't move.", { g: 0.05, hp: 0.15 }, { master: "roshi" });
  ev("Master", "The Perfect Kamehameha", "I repeated it a thousand times until the wave came out without shouting the name.", { g: 0.07, ki: 0.4 }, { master: "roshi" });
  ev("Master", "Roshi Charges Rent", "Training was free. Renting the island wasn't.", { flat: -10, hp: -0.05 }, { master: "roshi" });
  ev("Master", "The Turtle's Secret", "Roshi confessed to me that his strength comes from never stopping training.", { g: 0.04, kiMax: 6 });
  ev("Master", "The Sacred Water", "Korin gave me the sacred water and threw me off the tower so I'd feel it.", { g: 0.09, hp: 0.2 }, { master: "korin" });
  ev("Master", "Korin's Bell", "I rang the bell without the cat noticing. It took me three days.", { g: 0.05, hp: 0.1 }, { master: "korin" });
  ev("Master", "Korin Fell Asleep", "The cat dozed off midway through training. I kept going alone.", { g: 0.03, ki: 0.3 });
  ev("Master", "The Cat and Patience", "Korin made me stand for a whole day, in silence.", { ki: 0.5, kiMax: 5 }, { master: "korin" });
  ev("Master", "Kami and the Three Years", "Kami shut me in the temple for three years. I came out with a different body.", { g: 0.15, hp: -0.1 }, { master: "kami" });
  ev("Master", "Kami's Past", "Kami showed me the planet burning so I'd understand the weight of power.", { g: 0.06, ki: 0.3 }, { master: "kami" });
  ev("Master", "The Floating Temple", "I climbed to the temple under my own power. That staircase doesn't forgive.", { g: 0.05, hp: 0.1 });
  ev("Master", "Popo Is Watching You", "The black genie stared at me without saying a word. I felt he knew everything about me.", { g: 0.02, ki: 0.4 }, { pl: 1000 });
  ev("Master", "Popo's Broom", "Sweeping the floating temple with that broom is the toughest training there is.", { g: 0.05, hp: 0.15 }, { pl: 2000 });
  ev("Master", "Popo's Test", "Popo threw me a rock that weighed more than a house.", { g: 0.06, hp: -0.1 }, { pl: 3000 });
  ev("Master", "Tien Shinhan Shows Up", "The three-eyed guy came looking for me to measure his strength. I lost, but I learned.", { g: 0.06, hp: 0.1 }, { pl: 8000 });
  ev("Master", "Yamcha Trains With Me", "Yamcha showed up with the wolf and a bag of food. We trained until night.", { g: 0.04, flat: 40 });
  ev("Master", "Krillin Doesn't Give Up", "The bald guy threw a Destructo Disc at my face and laughed.", { g: 0.05, hp: 0.12 }, { pl: 1500 });
  ev("Master", "Piccolo Is Watching You", "The Namekian watched me train and at the end corrected my stance without a word.", { g: 0.07, ki: 0.2 }, { pl: 3000 });
  ev("Master", "Gohan and Calm", "Gohan taught me that power is for protecting, not for showing off.", { g: 0.05, kiMax: 8 }, { pl: 5000 });
  ev("Master", "Vegeta and His Insults", "The prince humiliated me in front of everyone, then made me redo the whole routine.", { g: 0.08, hp: -0.15 }, { pl: 18000 });
  ev("Master", "The Wandering Master", "An old wanderer fixed my kick and went on his way.", { g: 0.05, flat: 45 });
  ev("Master", "The Mountain Dojo", "I climbed to a hidden dojo where those who don't want fame train.", { g: 0.06, hp: 0.1 }, { pl: 1000 });
  ev("Master", "The Old Man With the Staff", "He tapped my shoulder with the staff and left my arm asleep. Good lesson.", { g: 0.04, hp: -0.05 });
  ev("Master", "The Blind Master", "He couldn't see, but he dodged every punch I threw without moving an inch.", { g: 0.06, ki: 0.3 }, { pl: 700 });
  ev("Master", "The Northern Master", "An old woman taught me to fight with my body relaxed.", { g: 0.05, hp: 0.1 });
  ev("Master", "The Monk Who Doesn't Talk", "We trained for a week without saying a word. At the end he kicked my ass.", { g: 0.06, hp: 0.05 });
  ev("Master", "The Retired Fighter", "An old guy who quit fighting showed me a technique nobody uses anymore.", { g: 0.07, flat: 40 }, { pl: 2000 });
  ev("Master", "The Drunk Master", "He kept talking nonsense until he dropped me on the floor without ever setting down his glass.", { g: 0.04, hp: -0.08 });
  ev("Master", "The Student Who Beats You", "My student beat me in sparring. My pride took a hit, but my heart was glad.", { g: 0.05, kiMax: 5 });
  ev("Master", "Teaching a Kid", "I taught him the bow and the basic punch. His family paid me in food.", { g: 0.03, flat: 15, hp: 0.15 });
  ev("Master", "The Master's Test", "He made me show everything I'd learned in front of the other students.", { g: 0.07, ki: 0.2 }, { pl: 500 });
  ev("Master", "The Patience Test", "He made me spend the night in the garden without sleeping, just listening to the wind.", { kiMax: 8, ki: 0.5 });
  ev("Master", "The Master Leaves", "One day I found the dojo empty and a note: keep going alone.", { g: 0.04, hp: -0.05 });
  ev("Master", "The Master Returns", "He came back the next year, said I'd leveled up, but I was still a rookie.", { g: 0.06, hp: 0.1 });
  ev("Master", "The Master's Secret", "He confessed that his greatest technique was born from losing someone.", { g: 0.05, kiMax: 9 }, { pl: 3000 });
  ev("Master", "The Sick Master", "I took care of him for a week. He taught me more from bed than on his feet.", { g: 0.03, hp: 0.2 });
  ev("Master", "The Last Piece of Advice", "Before he left he told me: you don't shout Ki, you listen to it.", { ki: 0.7, kiMax: 10 }, { pl: 10000 });
  ev("Master", "The Master's Letter", "An envelope with one line: never stop charging your Ki.", { ki: 0.5, g: 0.03 });
  ev("Master", "The Ki Master", "He made me feel the Ki of every leaf in the forest. I couldn't sleep from the shock.", { kiMax: 12, ki: 0.3 }, { pl: 5000 });
  ev("Master", "The Master's Meditation", "We meditated together for twelve hours. At the end he smacked me on the forehead.", { ki: 0.6, kiMax: 8 });
  ev("Master", "The Master's Farewell", "He shook my hand, walked off, and never looked back.", { g: 0.05, hp: 0.1 });
  ev("Master", "The Crane Master", "A rival from the Crane school challenged me to a training duel.", { g: 0.06, hp: -0.1 }, { pl: 1200 });
  ev("Master", "The Master Who Charges", "He made me sign a contract. The technique was good, the fine print worse.", { g: 0.04, flat: -15 });

  // -------------------------------------------------------- transformaciones (40)
  ev("Transformation", "The Tail Grows", "My tail came back again. I look at it like it's a weapon.", { g: 0.04 }, { race: "saiyan", noForm: 1 });
  ev("Transformation", "The Full Moon", "The full moon is calling me. My tail buzzes on its own and my body starts stretching.", { g: 0.05, ki: 0.3 }, { race: "saiyan" });
  ev("Transformation", "Ozaru Control", "I managed to think like a human with a beast's body. For a while, but I did it.", { g: 0.06, hp: 0.15 }, { hasForm: "ozaru" });
  ev("Transformation", "Rage in the Fight", "Seeing my friend go down lit something in me I didn't know I had.", { g: 0.07, ki: 0.4 }, { race: "saiyan", pl: 5000 });
  ev("Transformation", "Hair Stands Up", "I felt my hair stand up on its own and the air around me get heavy.", { ki: 0.3, g: 0.03 }, { race: "saiyan" });
  ev("Transformation", "The Lightning in My Back", "A bolt of lightning shot up my spine and my power went through the roof.", { g: 0.08, hp: -0.15 }, { hasForm: "ssj2" });
  ev("Transformation", "The Voice of Kaio-shin", "A voice in my head told me my power hasn't awakened yet.", { kiMax: 8, ki: 0.4 }, { pl: 1000000 });
  ev("Transformation", "The Golden Aura", "For one second my aura turned gold. It lasted a blink.", { g: 0.04, ki: 0.25 }, { hasForm: "ssj" });
  ev("Transformation", "The Blue Aura", "Divine Ki dyed my aura blue and the ground cracked.", { g: 0.06 }, { pl: 100000000 });
  ev("Transformation", "The Green Aura", "The Namekian aura lit up green and the earth answered.", { g: 0.05, ki: 0.3 }, { race: "namek" });
  ev("Transformation", "The Failed Fusion", "I tried to fuse with a wounded fighter and we both ended up on the ground.", { hp: -0.2, g: 0.03 }, { race: "namek" });
  ev("Transformation", "The Body Stretches", "My arms stretched out without warning and I broke a wall.", { g: 0.05, hp: -0.05 }, { race: "frost" });
  ev("Transformation", "Skin Turns White", "My second form came out on its own when the fight got ugly.", { g: 0.06, ki: 0.2 }, { hasForm: "form2" });
  ev("Transformation", "The Final Form", "I looked in the mirror and didn't recognize the monster staring back.", { g: 0.09, hp: -0.1 }, { race: "frost", pl: 500000 });
  ev("Transformation", "Kaioken in the Wrist", "Kaio-sama taught me the shout and my body went up in flames.", { g: 0.05, hp: -0.1 }, { race: "human" });
  ev("Transformation", "The Body Screams", "Kaioken multiplied my strength and tore a couple of muscles.", { g: 0.08, hp: -0.25 }, { hasForm: "kaioken" });
  ev("Transformation", "The Limit of Kaioken", "I cranked the multiplier until my skin turned red.", { g: 0.1, hp: -0.3 }, { hasForm: "kaioken-x10" });
  ev("Transformation", "The Transformation Fades", "I couldn't hold the Ki and went back to base form in the middle of the fight.", { g: 0.02, formOff: 1 }, { form: "ssj" });
  ev("Transformation", "I Can't Hold It", "The form slipped out of my hands like sand.", { hp: -0.1, formOff: 1 }, { form: "ssj2" });
  ev("Transformation", "The Ki Runs Out", "I burned all my Ki holding the form and was left shaking.", { ki: -0.5, formOff: 1 }, { form: "ssj3" });
  ev("Transformation", "The Hidden Power", "The old man said I've got a sleeping power even I don't know about.", { kiMax: 10, ki: 0.3 }, { pl: 50000 });
  ev("Transformation", "The Awakening", "In the middle of the silence I felt something inside me open an eye.", { g: 0.07, ki: 0.4 }, { pl: 300000 });
  ev("Transformation", "The Mark on My Forehead", "A mark showed up on my forehead that wasn't there before.", { g: 0.05, kiMax: 9 }, { pl: 2000000 });
  ev("Transformation", "The God Inside", "I touched a power that isn't from this world. It scared me and I liked it.", { g: 0.08 }, { pl: 10000000 });
  ev("Transformation", "The Failed Transformation", "I shouted, clenched my fists, and nothing happened. Maybe next time.", { hp: -0.05, ki: -0.2 });
  ev("Transformation", "The Mirror", "I looked into the lake and the reflection had different-colored hair.", { g: 0.03, ki: 0.2 });
  ev("Transformation", "The Golden Shadow", "A golden shadow followed me all day. It was my own Ki.", { kiMax: 8, g: 0.03 }, { pl: 100000 });
  ev("Transformation", "The Transformation Dream", "I dreamed the sky split open and I held it up with one hand.", { ki: 0.5, g: 0.03 });
  ev("Transformation", "The Roar", "I roared and the town's windows rattled.", { g: 0.04, hp: 0.1 });
  ev("Transformation", "The Ground Shakes", "Every step I took opened a crack. I had to learn to tread lightly.", { g: 0.05 }, { pl: 10000 });
  ev("Transformation", "The Sky Darkens", "The sky went black when I let out my Ki. The birds left.", { g: 0.06, ki: 0.3 }, { pl: 500000 });
  ev("Transformation", "The Rain Stops", "The water never touched me. My Ki evaporated it first.", { g: 0.05, kiMax: 7 }, { pl: 20000 });
  ev("Transformation", "The Ki Rises on Its Own", "Without doing anything, my Ki started rising. My body was getting ready.", { ki: 0.5, g: 0.03 }, { pl: 3000 });
  ev("Transformation", "Meditating on the Form", "I learned not to shout when I transform. Silence is scarier.", { kiMax: 10, ki: 0.4 }, { hasForm: "ssj" });
  ev("Transformation", "Aura Control", "I can shut off my aura whenever I want. I couldn't before.", { kiMax: 8, ki: 0.3 }, { hasForm: "ssj" });
  ev("Transformation", "The Second Heart", "I felt a second heartbeat in my chest. It was the Ki.", { hp: 0.2, kiMax: 9 }, { pl: 30000 });
  ev("Transformation", "The Body Changes", "My body got taller and heavier overnight.", { g: 0.05, hp: 0.15 }, { pl: 1000 });
  ev("Transformation", "The Voice Changes", "When I talk with my Ki on, my voice sounds like thunder.", { g: 0.03, ki: 0.2 });
  ev("Transformation", "The Definitive Transformation", "I got it: the final form isn't the strongest one, it's the one you control.", { g: 0.09, kiMax: 15 }, { pl: 50000000 });
  ev("Transformation", "The Aura Won't Turn Off", "I fell asleep with my aura on and woke up in a crater.", { g: 0.04, hp: -0.1 });

  // --------------------------------------------------------------- combate (50)
  ev("Combat", "A Low-Class Saiyan", "A fighter in armor challenged me to see if I was worth it.", { g: 0.06, hp: -0.1, flat: 20 }, { pl: 300 });
  ev("Combat", "Nappa Wants a Fight", "The big bald guy threw a rock at me from the sky without saying a word.", { g: 0.08, hp: -0.2 }, { pl: 2000 });
  ev("Combat", "A Frieza Soldier", "A soldier from the tyrant's army tried to tax my village.", { g: 0.06, hp: -0.1 }, { pl: 1000 });
  ev("Combat", "Saibaman", "A green seed fell from the sky and grew into a monster.", { g: 0.05, hp: -0.1 }, { pl: 1200 });
  ev("Combat", "A Wounded Namekian", "I healed him and he repaid me with a sparring punch.", { g: 0.05, hp: 0.15 }, { pl: 2000 });
  ev("Combat", "A Rusty Android", "I found an old robot in the junkyard and it was still fighting.", { g: 0.06 }, { pl: 1500 });
  ev("Combat", "A Space Mercenary", "He came to collect a debt that wasn't mine.", { g: 0.07, hp: -0.15 }, { pl: 4000 });
  ev("Combat", "A Boxer", "He challenged me at the bar for looking at him funny.", { g: 0.03, hp: 0.1, flat: 15 });
  ev("Combat", "A Martial Arts Master", "A black belt wanted to measure up against me.", { g: 0.04, hp: 0.1 });
  ev("Combat", "The Tournament Champion", "I signed up for the village tournament and the champion was waiting for me in the final.", { g: 0.06, hp: -0.1 }, { pl: 800 });
  ev("Combat", "A Thief with a Knife", "He tried to rob my wallet. I gave his knife back bent.", { g: 0.02, flat: 8 });
  ev("Combat", "A Crooked Cop", "He asked me for money on the road and I showed him my Ki.", { g: 0.02, flat: 10 });
  ev("Combat", "The Bar Owner", "He said if I didn't pay the tab he'd beat me out the door.", { g: 0.02, hp: -0.05 });
  ev("Combat", "A Drunk Guy", "He threw a bottle at me. I dodged and he fell over on his own.", { g: 0.02, flat: 5 });
  ev("Combat", "Some Thugs", "Three guys blocked my path in the alley.", { g: 0.03, hp: -0.08 });
  ev("Combat", "A Bounty Hunter", "He mistook me for his prey and shot first.", { g: 0.05, hp: -0.1 });
  ev("Combat", "A Four-Armed Alien", "He fought with all four hands at once. Tough.", { g: 0.06, hp: -0.12 }, { pl: 3000 });
  ev("Combat", "A Space Warrior", "He stepped out of a ship looking for a worthy rival.", { g: 0.07, hp: -0.15 }, { pl: 6000 });
  ev("Combat", "A Henchman of Raditz", "He came to avenge his captain. He didn't know he was already dead.", { g: 0.05, hp: -0.08 }, { pl: 800 });
  ev("Combat", "A Red Army Soldier", "He tried to haul the townspeople away in a truck.", { g: 0.04, hp: -0.05 }, { pl: 500 });
  ev("Combat", "A Giant Robot", "The Red Army sent a three-story machine.", { g: 0.06, hp: -0.15 }, { pl: 2000 });
  ev("Combat", "A Dinosaur", "He mistook me for dinner. I corrected his diet.", { g: 0.04, hp: -0.1 }, { pl: 200 });
  ev("Combat", "A Giant Wolf", "He saved his pack from a hunter and attacked me instead.", { g: 0.03, hp: -0.05 }, { pl: 150 });
  ev("Combat", "A Three-Meter Bear", "He stood on two legs right in front of my house.", { g: 0.03, hp: -0.05 }, { pl: 100 });
  ev("Combat", "A Shark", "I went into the ocean to fight a shark. No idea why.", { g: 0.03, hp: -0.1 });
  ev("Combat", "A Giant Octopus", "It dragged me to the bottom. Ki saved me.", { g: 0.04, hp: -0.1 });
  ev("Combat", "A Motorcycle Gang", "They wanted my vehicle. They ended up walking.", { g: 0.03, hp: -0.05 });
  ev("Combat", "A Street Champion", "He fought dirty with a crowd watching.", { g: 0.04, hp: -0.08 });
  ev("Combat", "A Retired Boxer", "He taught me strength without technique is just noise.", { g: 0.04, hp: 0.15 });
  ev("Combat", "A Ninja", "He appeared out of nowhere and vanished when I dodged.", { g: 0.05, hp: -0.05 });
  ev("Combat", "A Samurai", "His sword cut the air. I cut the Ki.", { g: 0.06, hp: -0.1 }, { pl: 1000 });
  ev("Combat", "A Masked Wrestler", "A town show that got serious real fast.", { g: 0.04, hp: 0.1 });
  ev("Combat", "A Swordsman", "He came looking for me because they said I was the strongest in the region.", { g: 0.05, hp: -0.05 });
  ev("Combat", "An Archer", "He shot at me from a rooftop. I caught the arrow and he left.", { g: 0.03, ki: 0.3 });
  ev("Combat", "A Sniper", "I felt his Ki before he pulled the trigger.", { g: 0.04, ki: 0.3 });
  ev("Combat", "A Madman with a Bazooka", "He fired into the crowd. I stopped the missile with my hand.", { g: 0.04, hp: -0.08 });
  ev("Combat", "An Armed Junkie", "I disarmed him without hurting him. His mom thanked me.", { g: 0.02, hp: 0.1 });
  ev("Combat", "Twin Brothers", "They fought in sync like one person.", { g: 0.05, hp: -0.1 });
  ev("Combat", "A Vengeful Father", "He blamed me for something I didn't do and came with a bat.", { g: 0.03, hp: 0.05 });
  ev("Combat", "The Rival's Son", "An old enemy's son came to settle the debt.", { g: 0.06, hp: -0.1 }, { pl: 5000 });
  ev("Combat", "A Former Student of Roshi", "He thought he was the new Master Roshi. He was missing the sea.", { g: 0.05 }, { pl: 700 });
  ev("Combat", "A Crane Student", "The rival school sent its best student to humiliate me.", { g: 0.05, hp: -0.08 }, { pl: 1200 });
  ev("Combat", "A Disciple of Tao Pai Pai", "The assassin left students behind. One came looking for me.", { g: 0.07, hp: -0.15 }, { pl: 4000 });
  ev("Combat", "A Hitman", "Someone paid to get rid of me.", { g: 0.06, hp: -0.2 }, { pl: 3000 });
  ev("Combat", "A Mutant", "An experiment that escaped from the lab.", { g: 0.06, hp: -0.1 }, { pl: 2500 });
  ev("Combat", "A Clone", "I saw myself standing there. He fought just like me.", { g: 0.07, hp: -0.15 }, { pl: 8000 });
  ev("Combat", "A Test Android", "The lab sent a prototype to test me.", { g: 0.07, hp: -0.1 }, { pl: 10000 });
  ev("Combat", "A Red Ribbon Soldier", "There were still some left in the mountains.", { g: 0.05, hp: -0.05 }, { pl: 1000 });
  ev("Combat", "A Namek Survivor", "He came looking for allies against Frieza and tested me.", { g: 0.06, hp: 0.1 }, { pl: 6000 });
  ev("Combat", "A Warrior from the Other World", "A dead guy who escaped hell to fight the living.", { g: 0.08, hp: -0.15 }, { pl: 20000 });

  // ------------------------------------------------------------- esferas (30)
  ev("Dragon balls", "Orb in the River", "The orange glow moved under the water. I jumped in fully dressed.", { ball: 1 });
  ev("Dragon balls", "Orb in the Desert", "I found it buried next to a dead cactus.", { ball: 1 });
  ev("Dragon balls", "Orb at the Bottom of the Sea", "I dove to the bottom holding my breath with Ki.", { ball: 1, ki: -0.3 }, { pl: 500 });
  ev("Dragon balls", "Orb in a Nest", "A bird was using it as an egg. I swapped it for a rock.", { ball: 1 });
  ev("Dragon balls", "Orb at the Market", "A vendor was using it as a paperweight, clueless.", { ball: 1, flat: -10 });
  ev("Dragon balls", "Orb in a Volcano", "The heat peeled the skin off my arms, but I got out with it.", { ball: 1, hp: -0.15 }, { pl: 2000 });
  ev("Dragon balls", "Orb in the Trash", "Among bags and flies, an orange glow.", { ball: 1, hp: -0.03 });
  ev("Dragon balls", "Orb in the Snow", "I spotted it from the air, reflecting off the ice.", { ball: 1 });
  ev("Dragon balls", "Orb in the Cave", "Behind some bats. They weren't bats.", { ball: 1, hp: -0.08 });
  ev("Dragon balls", "Orb on the Train", "A passenger dropped it. I returned it and he gave it to me.", { ball: 1 });
  ev("Dragon balls", "Bought Orb", "I paid for it without saying what it was for. The seller didn't ask.", { ball: 1, flat: -20 });
  ev("Dragon balls", "Stolen Orb", "I took it from a crew that wanted to sell the world.", { ball: 1, hp: -0.1 }, { pl: 800 });
  ev("Dragon balls", "Borrowed Orb", "An old man lent it to me on one condition: give it back at the end.", { ball: 1 });
  ev("Dragon balls", "Lost Orb", "I had it in my pocket and it vanished. Found it three days later.", { ball: 1 });
  ev("Dragon balls", "Glowing Orb", "It started glowing on its own and trembling like a heart.", { ball: 1, ki: 0.2 });
  ev("Dragon balls", "Orb from the Sky", "It hit the yard with a whistle. I didn't ask where it came from.", { ball: 1, hp: -0.05 });
  ev("Dragon balls", "Orb in a Temple", "The monks guarded it without knowing what it was.", { ball: 1, hp: -0.05 });
  ev("Dragon balls", "Orb in a Museum", "They had it in a display case like a relic.", { ball: 1 });
  ev("Dragon balls", "Orb in a Fish Tank", "The fish gave it weird looks. So did I.", { ball: 1 });
  ev("Dragon balls", "Orb in a Hat", "A drunk was wearing it as a hat decoration.", { ball: 1 });
  ev("Dragon balls", "Orb in a Cake", "Someone baked it into a wedding cake. The wedding was ruined.", { ball: 1, hp: -0.03 });
  ev("Dragon balls", "Orb with an Old Man", "He said he'd been guarding it since before I was born.", { ball: 1, kiMax: 4 });
  ev("Dragon balls", "Orb with a Kid", "He wouldn't let go until I bought him an ice cream.", { ball: 1, flat: -5 });
  ev("Dragon balls", "Orb with a Fisherman", "He found it in the stomach of a huge fish.", { ball: 1 });
  ev("Dragon balls", "Orb with a Drunk", "He traded it for a bottle. Good deal for both of us.", { ball: 1, flat: -5 });
  ev("Dragon balls", "Orb with a Diver", "He pulled it out of the reef and sold it to me cheap.", { ball: 1, flat: -15 });
  ev("Dragon balls", "Orb in the Rival's Pocket", "I took it off a thug while he was asleep.", { ball: 1, hp: -0.05 });
  ev("Dragon balls", "Orb from a Collector", "He had seven in a display case. I left him five.", { ball: 1, hp: -0.1 }, { pl: 1500 });
  ev("Dragon balls", "Runaway Orb", "It rolled down the hill and I lost sight of it. Came back the next day.", { ball: 1, hp: -0.03 });
  ev("Dragon balls", "Orb That Breaks", "It dropped. It didn't break, but the scare cost me years off my life.", { hp: -0.05 });

  // ---------------------------------------------------------------- mundo (50)
  ev("World", "The Planet Namek", "I arrived on a planet with a green sky and three suns.", { g: 0.04, hp: 0.1 }, { pl: 10000 });
  ev("World", "Frieza's Ship", "I boarded a huge, empty ship. The walls were humming.", { g: 0.05, hp: -0.1 }, { pl: 50000 });
  ev("World", "Kami's Palace", "The temple floats above the clouds, and from up there everything looks small.", { kiMax: 6, ki: 0.3 });
  ev("World", "The Snake Way", "The road to Kaio-sama's palace is a million kilometers long.", { g: 0.06, hp: -0.1 }, { pl: 5000 });
  ev("World", "Kaio-sama's Planet", "A planet the size of a house with ten times the gravity.", { g: 0.07, kiMax: 8 }, { pl: 5000 });
  ev("World", "The Other World", "I crossed over to the Other World and they let me train for a while.", { g: 0.06 }, { pl: 20000 });
  ev("World", "Korin's Tower", "The tallest tower in the world. You can see everything from the top.", { g: 0.03, hp: 0.1 });
  ev("World", "The Southern Village", "A quiet village where nobody knows how to fight.", { hp: 0.15, flat: 10 });
  ev("World", "The Eastern City", "Too many people, too much noise, too much smoke.", { g: 0.02 });
  ev("World", "The Desert of the Dead", "A place where the wind sounds like people crying.", { hp: -0.05, ki: 0.2 }, { pl: 1000 });
  ev("World", "Master Roshi's Island", "A tiny island with a pink house and one palm tree.", { hp: 0.2 });
  ev("World", "The Dragon's Cave", "A cave that glows in the dark.", { kiMax: 5, ball: 1 }, { pl: 2000 });
  ev("World", "The Forest of Screams", "The trees repeat everything you say. It drove me crazy for an hour.", { hp: -0.05, ki: 0.3 });
  ev("World", "The Sacred Mountain", "The elders say a god sleeps there.", { g: 0.04, kiMax: 6 }, { pl: 3000 });
  ev("World", "The Sea of Clouds", "I flew above the clouds until I lost my bearings.", { ki: 0.3, hp: 0.1 }, { pl: 1000 });
  ev("World", "The Ruined City", "Someone destroyed this city years ago. It still smells like smoke.", { hp: -0.05, g: 0.03 });
  ev("World", "The Giant Crater", "A crater kilometers wide. Someone fought here and lost.", { g: 0.04, hp: -0.08 }, { pl: 5000 });
  ev("World", "The Lava River", "I swam across. Don't recommend the experience.", { g: 0.05, hp: -0.2 }, { pl: 3000 });
  ev("World", "The Meteorite Plain", "A rain of rocks fell and one grazed me.", { g: 0.04, hp: -0.1 });
  ev("World", "The Ghost Town", "Nobody was left, just clothes thrown in the streets.", { hp: -0.05, ki: 0.2 });
  ev("World", "The Lighthouse at the End of the World", "A lighthouse that guides ships and lost warriors.", { hp: 0.15, kiMax: 4 });
  ev("World", "The Town Fair", "Ate everything and broke the strength tester.", { hp: 0.2, flat: 10 });
  ev("World", "The Warriors' Bar", "A bar full of scarred guys. Nobody gave me a second look.", { g: 0.02, hp: 0.05 });
  ev("World", "The Artifact Auction", "They were selling weird stuff. One of them was pulsing.", { flat: -20, kiMax: 6 });
  ev("World", "The Abandoned Lab", "Machines, tubes, and a half-finished body.", { g: 0.05, hp: -0.1 }, { pl: 8000 });
  ev("World", "The Crashed Ship", "Found a ship with an engine that still works.", { g: 0.04, kiMax: 5 });
  ev("World", "The Martial Arts Stadium", "The place where they decide who's the strongest in the world.", { g: 0.04, hp: 0.1 });
  ev("World", "The Sky-Blue Waterfall", "They say anyone who bathes there gets younger. I came out wet. That's it.", { hp: 0.2 });
  ev("World", "The Northern Monastery", "The monks train in silence and don't take visitors.", { kiMax: 7, ki: 0.4 });
  ev("World", "The Abyssal Pit", "Went down with a rope. There was no bottom.", { hp: -0.15, ki: 0.2 }, { pl: 4000 });
  ev("World", "The Ship Graveyard", "Thousands of broken ships. One still has a warrior inside.", { g: 0.04, hp: -0.05 });
  ev("World", "The Observatory", "The sky from here looks like a star map.", { kiMax: 6 });
  ev("World", "The Crystal Mine", "Crystals that store ki. Broke one and got hit with a surge of energy.", { ki: 0.5, hp: -0.1 });
  ev("World", "The Red Desert", "Red sand as far as the eye can see. Nobody lives here.", { g: 0.03, hp: -0.05 });
  ev("World", "Monster Island", "Giant animals. They all wanted a fight.", { g: 0.05, hp: -0.1 }, { pl: 2000 });
  ev("World", "The World Tree", "A tree so big its root crosses the whole continent.", { kiMax: 9, ki: 0.4 }, { pl: 10000 });
  ev("World", "The Fountain of Youth", "An old man told me it was on another planet. He fell for the trap.", { hp: 0.15 });
  ev("World", "The Arena of the Gods", "A place where the gods leave their echoes.", { g: 0.05, kiMax: 10 }, { pl: 100000 });
  ev("World", "The Kaio Palace", "Five empty thrones and a silence that weighs.", { g: 0.04, ki: 0.3 }, { pl: 1000000 });
  ev("World", "The Hakaishin Planet", "The air here burns and the ground is alive.", { g: 0.05, hp: -0.2 }, { pl: 1000000000 });
  ev("World", "The Time Dimension", "A place where time runs backward.", { g: 0.05, kiMax: 10 }, { pl: 2000000 });
  ev("World", "The Tournament of the Other World", "The dead fight too, just to pass the time.", { g: 0.06, hp: -0.1 }, { pl: 300000 });
  ev("World", "The Hermit's Cave", "A guy who hasn't seen anyone in twenty years.", { kiMax: 8, hp: 0.1 });
  ev("World", "The Fishing Village", "They gave me food and a place to sleep.", { hp: 0.25, flat: 5 });
  ev("World", "The Floating Market", "Little ships selling stuff from a hundred planets.", { flat: -10, kiMax: 4 });
  ev("World", "The Burned Forest", "After a fight, everything turned black.", { hp: -0.05, g: 0.02 });
  ev("World", "The Temple Ruins", "A temple with drawings of warriors with tails.", { g: 0.04, ki: 0.2 }, { pl: 1500 });
  ev("World", "The Gate of Hell", "It opened for a second and I felt a huge ki on the other side.", { hp: -0.1, g: 0.03 }, { pl: 50000 });
  ev("World", "The Empty Planet", "A lifeless planet. Just me and the wind.", { kiMax: 6, hp: 0.1 });
  ev("World", "The Three-Colored Moon", "From here the moon looks blue, red, and green.", { kiMax: 5, g: 0.02 });

  // ----------------------------------------------------------------- vida (45)
  ev("Life", "A Normal Day", "Nothing happened. Worked, ate, slept. Sometimes you train too.", { hp: 0.15 });
  ev("Life", "The Harvest", "Helped a family bring in the harvest and they paid me in food.", { hp: 0.2, flat: 5 });
  ev("Life", "The Noisy Neighbor", "Blasted music all night. I threw a pebble with soft ki.", { hp: -0.03, g: 0.01 });
  ev("Life", "The Town Fair", "Got on the roller coaster and screamed like a kid.", { hp: 0.15 });
  ev("Life", "The First Kiss", "Someone kissed me at the town party. I didn't know what to do.", { hp: 0.2, ki: 0.1 });
  ev("Life", "A New Friend", "A guy from town invited me to go fishing and we talked until night.", { hp: 0.2 });
  ev("Life", "The Bar Tab", "Ran out of money and washed dishes all night.", { hp: -0.05, flat: -5 });
  ev("Life", "The Stray Dog", "Fed him and he stuck around. Now he trains with me.", { hp: 0.15, g: 0.01 });
  ev("Life", "The New House", "Bought a small place with a yard to train in.", { flat: -30, hp: 0.1 });
  ev("Life", "Farm Work", "Hauling bales all day is training without you noticing.", { g: 0.03, hp: 0.1 });
  ev("Life", "The School Exam", "Went back to school for a while. Barely passed.", { hp: 0.1 });
  ev("Life", "The Cockfight", "Bet and won. I'll lose another day.", { flat: 8 });
  ev("Life", "The Drunk Uncle", "My uncle showed up at the house to tell warrior stories.", { hp: 0.1 });
  ev("Life", "The Saint's Party", "Danced until my feet hurt.", { hp: 0.2 });
  ev("Life", "The First Paycheck", "Worked a month as a waiter and bought new clothes.", { flat: 15, hp: 0.1 });
  ev("Life", "The Family Visit", "Went to see my mom. She fed me and scolded me for fighting.", { hp: 0.25 });
  ev("Life", "The New Neighbor", "A mysterious guy moved in next door. Never comes out during the day.", { hp: 0.05 });
  ev("Life", "The Storm", "The roof blew off. Spent the night fixing it.", { hp: -0.1, flat: -10 });
  ev("Life", "The Market", "Went shopping and ended up carrying everyone's bags.", { hp: 0.1, flat: -5 });
  ev("Life", "The Town Race", "Won the annual race without transforming. Almost.", { g: 0.02, hp: 0.15 });
  ev("Life", "The Loan", "A friend asked me for money. I gave it to him and he never came back.", { flat: -15 });
  ev("Life", "The Birthday", "Turned another year older with people I love.", { hp: 0.25 });
  ev("Life", "The Neighborhood Fight", "Two neighbors were fighting over a wall. I broke it up.", { hp: -0.03, g: 0.02 });
  ev("Life", "The First Flight", "Learned to fly for a bit. Landed in a tree.", { hp: -0.05, ki: 0.2 }, { pl: 1000 });
  ev("Life", "The Village Master", "The old man in town taught me to fix engines.", { flat: 10, hp: 0.05 });
  ev("Life", "The Nap", "Slept in the yard with the sun on my face. Didn't do anything else.", { hp: 0.3 });
  ev("Life", "Someone Else's Fight", "Saw two warriors fight and just watched from a distance.", { g: 0.01, ki: 0.1 });
  ev("Life", "The Moving Job", "Carried furniture for twelve hours. Didn't even get a thanks.", { g: 0.03, flat: 12 });
  ev("Life", "The Town Wedding", "Danced, ate, and cried with the bride.", { hp: 0.25 });
  ev("Life", "The Hospital", "Helped carry the injured after an accident.", { hp: 0.1, flat: 5 });
  ev("Life", "The Beggar", "Gave him my lunch. He blessed me and I felt something weird in my ki.", { hp: 0.1, kiMax: 4 });
  ev("Life", "The Letter", "Got a letter with no sender and one word: train.", { g: 0.02, ki: 0.2 });
  ev("Life", "The Boss", "Yelled at me for being late. I held back the urge to choke him.", { hp: -0.03 });
  ev("Life", "The Ice Cream Shop", "Ate five ice creams. Walked home.", { hp: 0.15 });
  ev("Life", "The Soccer Match", "Played goalie and saved everything.", { hp: 0.15, flat: 3 });
  ev("Life", "The Dog Fight", "Broke up a dog fight and got bitten.", { hp: -0.08 });
  ev("Life", "The Weird Dream", "Dreamed I was a god. Woke up and I was still me.", { ki: 0.2 });
  ev("Life", "The Town Kid", "Asked me to teach him how to fight. I taught him how to greet.", { hp: 0.15, g: 0.01 });
  ev("Life", "The Lottery", "Won a small prize. Didn't cover squat.", { flat: 20 });
  ev("Life", "The Sleepless Night", "Couldn't sleep from overthinking. Trained at dawn.", { ki: 0.2, g: 0.02 });
  ev("Life", "The Friend Who Left", "Left town without saying goodbye. Left me a note.", { hp: 0.05, g: 0.02 });
  ev("Life", "The Legacy", "An old warrior left me his training gear.", { hp: 0.1, g: 0.02 });
  ev("Life", "My Mom's Cooking", "Ate until I couldn't move and slept like a baby.", { hp: 0.3 });
  ev("Life", "The First Student", "A kid from town asked to train with me.", { g: 0.02, hp: 0.15 });
  ev("Life", "The Last Fight of the Year", "Closed out the year with a street fight. Not my finest moment.", { g: 0.03, hp: -0.1 });

  window.FL_DBZ_EVENTS = E;
})();
