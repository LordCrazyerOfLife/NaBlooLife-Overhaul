/*
 * [mod] Dragon Ball Z - eventos de VIDA (infancia, ninez, adolescencia, consecuencias de raids).
 *
 *   ev(categoria, titulo, texto, efectos, requisitos)
 *
 * Efectos: g, flat, ki, hp, kiMax, ball, skill, mastery.
 * Requisitos: pl, race, form, noForm, hasForm, master, balls, skill, noSkill,
 *             minAge, maxAge (edad inclusive), origin (string o lista), beaten (jefe ya derrotado).
 *
 * Origenes: saiyan [elite, lowclass, exile, scout], human [dojo, capsule, farm, city],
 *           namek [elder, warrior, keeper, healer], frost [royal, soldier, scientist, outcast].
 */
(() => {
  "use strict";
  const E = window.FL_DBZ_EVENTS || (window.FL_DBZ_EVENTS = []);
  const ev = (cat, title, text, fx, need) => E.push({ i: E.length, cat, title, text, fx: fx || {}, need: need || null });

  // ------------------------------------------------------------------ infancia (0-5) (30)
  ev("Life", "First Steps, First Fall", "I took two steps, hit the floor, and decided I liked the noise.", { flat: 2, hp: -0.01 }, { maxAge: 5 });
  ev("Life", "The Tail Gave Me Away", "My tail knocked over a bowl and the whole room laughed at me.", { flat: 3 }, { maxAge: 5, race: "saiyan" });
  ev("Life", "I Cried and the Lamp Exploded", "I screamed for milk and the lamp above my crib burst.", { ki: 0.05, flat: 2 }, { maxAge: 5 });
  ev("Life", "Watching My Parents Spar", "I sat on a blanket while my parents traded blows and shook the house.", { flat: 3, g: 0.02 }, { maxAge: 5 });
  ev("Combat", "Tiny Fist, Big Thud", "I punched the table leg and it snapped. Everyone went quiet.", { flat: 4 }, { maxAge: 5 });
  ev("World", "The Night the Sky Burned", "From my window I saw a red streak cross the sky and something fall.", { hp: -0.02, flat: 2 }, { maxAge: 5 });
  ev("Life", "Held by a Giant", "A huge hand lifted me and I laughed instead of crying.", { flat: 2, hp: 0.02 }, { maxAge: 5 });
  ev("Life", "My First Word Was a Name", "I pointed at the sky and said a name nobody had taught me.", { flat: 2 }, { maxAge: 5 });
  ev("Life", "Scared of the Full Moon", "The moon got big and I screamed until someone covered the window.", { flat: 1, hp: -0.01 }, { maxAge: 5, race: "saiyan" });
  ev("Training", "Crawling Toward the Blast", "I crawled toward the crater instead of away from it.", { g: 0.02, flat: 3 }, { maxAge: 5 });
  ev("Life", "A Lullaby in a War Zone", "Someone sang over the explosions until I fell asleep.", { hp: 0.02, flat: 2 }, { maxAge: 5 });
  ev("Life", "Broke a Toy, Broke a Wall", "I threw a wooden toy and the wall lost.", { flat: 3 }, { maxAge: 5 });
  ev("Life", "The Healer's Hands on Me", "I remember warm hands, green light, and no pain after.", { hp: 0.03, flat: 2 }, { maxAge: 5, origin: "healer" });
  ev("Life", "Noble Cradle", "My crib was carved from off-world wood and guarded by two soldiers.", { flat: 2, g: 0.02 }, { maxAge: 5, origin: "elite" });
  ev("Life", "Dirt Floor First Steps", "I learned to walk on packed dirt while a siren sang outside.", { flat: 3 }, { maxAge: 5, origin: "lowclass" });
  ev("Life", "A Robot Rocked My Cradle", "One of my father's machines hummed me to sleep every night.", { flat: 2, ki: 0.02 }, { maxAge: 5, origin: "capsule" });
  ev("Life", "The Lab's Cold Light", "My first memory is a white ceiling and a machine reading my pulse.", { flat: 2, g: 0.02 }, { maxAge: 5, origin: "scientist" });
  ev("Life", "Grandmother's Last Whisper", "She pressed her forehead to mine and I felt something stay behind.", { g: 0.03, flat: 3 }, { maxAge: 5, origin: "elder" });
  ev("Training", "The Dojo Floor Taught Me", "I fell on the mat so many times the wood knew my name.", { flat: 4 }, { maxAge: 5, origin: "dojo" });
  ev("Life", "One Long Howl", "Wolves answered my crying, so I kept going.", { flat: 3 }, { maxAge: 5, origin: "exile" });
  ev("World", "The Sky Was My Ceiling", "I fell asleep in a cockpit while my parents argued about coordinates.", { flat: 2, ki: 0.02 }, { maxAge: 5, origin: "scout" });
  ev("World", "Names Carved in Stone", "I traced the names on the temple wall before I could read them.", { flat: 2, g: 0.02 }, { maxAge: 5, origin: "keeper" });
  ev("Life", "Royal Blood, Small Hands", "Servants bowed while I broke a cup just to hear them flinch.", { flat: 2 }, { maxAge: 5, origin: "royal" });
  ev("Life", "Barracks Lullaby", "A whole squad sang off-key while I chewed on a ration bar.", { flat: 3 }, { maxAge: 5, origin: "soldier" });
  ev("Life", "Nobody's Child", "I learned early that crying got me nothing but a colder room.", { hp: 0.02, flat: 2 }, { maxAge: 5, origin: "outcast" });
  ev("Life", "City Noise Instead of Stars", "I slept through traffic, alarms, and a fight next door.", { flat: 2, ki: 0.02 }, { maxAge: 5, origin: "city" });
  ev("Training", "Warrior's Blood in a Baby", "I grabbed a wooden blade before I could hold a spoon.", { flat: 4 }, { maxAge: 5, origin: "warrior" });
  ev("Combat", "The First Scar", "I fell on a broken kettle and wore the mark for years.", { hp: -0.02, flat: 3 }, { maxAge: 5 });
  ev("Combat", "I Bit the Doctor", "The medic tried to check my teeth and lost a finger for it.", { flat: 3 }, { maxAge: 5 });
  ev("Training", "A Spark in the Bath", "The water bubbled around me and nobody believed my mother.", { ki: 0.04, flat: 2 }, { maxAge: 5 });

  // ------------------------------------------------------------------ ninez (6-12) (45)
  ev("Life", "First Day at the Village School", "I sat in the back and counted the strong kids before the bell rang.", { flat: 5 }, { minAge: 6, maxAge: 12 });
  ev("Combat", "The Playground Champion", "I won every fight behind the school until the teachers banned them.", { flat: 6, hp: -0.01 }, { minAge: 6, maxAge: 12 });
  ev("Combat", "A Rival I Couldn't Beat", "He knocked me down twelve times and I got up twelve times.", { flat: 5, hp: -0.02 }, { minAge: 6, maxAge: 12 });
  ev("Training", "Secret Training Behind the Shed", "Every night I did push-ups where nobody could see me fail.", { g: 0.03, flat: 6 }, { minAge: 6, maxAge: 12 });
  ev("Master", "My First Master", "An old man watched me punch a tree and said I had the wrong shoulders.", { g: 0.04, flat: 5 }, { minAge: 6, maxAge: 12 });
  ev("Master", "The Master's First Lesson Was a Chore", "I swept his yard for a month before he taught me a single stance.", { flat: 4, ki: 0.05 }, { minAge: 6, maxAge: 12 });
  ev("World", "I Watched Adults Fight for Real", "Two grown fighters wrecked the market square and I studied every move.", { flat: 4, g: 0.02 }, { minAge: 6, maxAge: 12 });
  ev("World", "The Dojo Held Its Tournament", "The kids' bracket was mine to lose and I almost did.", { flat: 8, g: 0.03 }, { minAge: 6, maxAge: 12, origin: "dojo" });
  ev("Life", "Weird Pet, Sharp Teeth", "A stray with too many legs followed me home and stayed.", { flat: 3, hp: 0.02 }, { minAge: 6, maxAge: 12 });
  ev("Combat", "The Kid Who Was Stronger Than Me", "He was two years younger and hit like a truck.", { flat: 6 }, { minAge: 6, maxAge: 12 });
  ev("World", "Sent Away at Six", "They put me in a pod and pointed at a dot on a map.", { g: 0.03, flat: 5 }, { minAge: 6, maxAge: 12, origin: "lowclass" });
  ev("Life", "The Capsule My Father Built", "He gave me a tiny capsule car and told me not to crash it. I crashed it.", { flat: 6, ki: 0.05 }, { minAge: 6, maxAge: 12, origin: "capsule" });
  ev("Training", "Chores Before Punches", "I carried feed, fixed fences, and lifted more than any kid should.", { flat: 6, hp: -0.01 }, { minAge: 6, maxAge: 12, origin: "farm" });
  ev("Life", "Stray Dog, Stray Kid", "A dog and I shared a warm grate for a whole winter.", { flat: 5, hp: 0.02 }, { minAge: 6, maxAge: 12, origin: "city" });
  ev("World", "The Old Man's Story", "He told me about the first sky he ever saw and I never forgot it.", { g: 0.03, flat: 4 }, { minAge: 6, maxAge: 12, origin: "elder" });
  ev("Combat", "Wooden Sword, Real Bruises", "My cousins used real sticks and called it practice.", { flat: 8, hp: -0.02 }, { minAge: 6, maxAge: 12, origin: "warrior" });
  ev("World", "The Orb in the Temple", "I dusted the same orb every morning and felt it hum at me.", { ki: 0.06, flat: 4 }, { minAge: 6, maxAge: 12, origin: "keeper" });
  ev("Life", "I Set My First Bone", "My brother's arm was bent wrong and my hands knew what to do.", { hp: 0.04, flat: 3 }, { minAge: 6, maxAge: 12, origin: "healer" });
  ev("Training", "The Prince Watched Me Train", "He said nothing, but he stayed until I finished.", { g: 0.04, flat: 5 }, { minAge: 6, maxAge: 12, origin: "elite" });
  ev("World", "A Name in the Sky", "My parents named a star after me and I looked for it every night.", { ki: 0.04, flat: 4 }, { minAge: 6, maxAge: 12, origin: "scout" });
  ev("Life", "The Silence Between Stars", "There was no one to talk to for a year, so I talked to myself.", { g: 0.03, hp: 0.01 }, { minAge: 6, maxAge: 12, origin: "exile" });
  ev("Training", "The Soldier's Boots Fit Me", "They handed me boots two sizes too big and said I would grow.", { flat: 7, hp: -0.01 }, { minAge: 6, maxAge: 12, origin: "soldier" });
  ev("World", "The Lab Door Was Always Locked", "I pressed my ear to it and heard something breathing inside.", { g: 0.03, ki: 0.04 }, { minAge: 6, maxAge: 12, origin: "scientist" });
  ev("Life", "Nobody Came to My Birthday", "I set the table anyway and ate the cake alone.", { hp: 0.02, g: 0.02 }, { minAge: 6, maxAge: 12, origin: "outcast" });
  ev("Combat", "A Cousin's Knife", "He pulled a blade at dinner and my family told me to sit down.", { flat: 6, hp: -0.02 }, { minAge: 6, maxAge: 12, origin: "royal" });
  ev("Training", "I Learned to Read a Fight", "Instead of watching the fists, I watched the feet.", { g: 0.03, ki: 0.05 }, { minAge: 6, maxAge: 12 });
  ev("Life", "Catching Fish With My Hands", "I stood in the river for four hours and caught one.", { flat: 4, hp: 0.02 }, { minAge: 6, maxAge: 12 });
  ev("Life", "The Boy Who Sold Me a Lie", "He promised a shortcut to power and took my allowance.", { flat: 3, hp: -0.01 }, { minAge: 6, maxAge: 12 });
  ev("Training", "First Time I Felt Ki", "It was warm, small, and mine. I kept my hands cupped all night.", { ki: 0.06, flat: 3 }, { minAge: 6, maxAge: 12 });
  ev("Training", "Bruised Knees, Big Dreams", "I ran the hill every morning until my legs stopped arguing.", { flat: 7, hp: -0.02 }, { minAge: 6, maxAge: 12 });
  ev("Life", "A Letter From My Father", "Three lines, one order, and no name at the bottom.", { g: 0.03, flat: 4 }, { minAge: 6, maxAge: 12 });
  ev("Combat", "The Bully With a Blade", "He cut me once, so I took the blade and cut the handle instead.", { flat: 6, hp: -0.03 }, { minAge: 6, maxAge: 12 });
  ev("Life", "I Broke a Promise", "I said I would wait for him, and then I left with the others.", { hp: -0.01, g: 0.02 }, { minAge: 6, maxAge: 12 });
  ev("Life", "The Night I Slept Outside", "My back still remembers that cold ground.", { hp: -0.02, flat: 3 }, { minAge: 6, maxAge: 12 });
  ev("Life", "A Girl Who Could Throw a Rock", "She hit a bird at fifty paces and I went home quiet.", { flat: 4, g: 0.02 }, { minAge: 6, maxAge: 12 });
  ev("World", "The Arena Behind the Market", "I snuck in every week to watch the amateurs bleed.", { flat: 5, hp: -0.01 }, { minAge: 6, maxAge: 12 });
  ev("Training", "My Hands Started Glowing", "I sneezed and a green light shot out of my palm.", { ki: 0.06, flat: 4 }, { minAge: 6, maxAge: 12 });
  ev("Training", "Learning to Take a Hit", "The trick was breathing out right before the impact.", { hp: 0.03, flat: 6 }, { minAge: 6, maxAge: 12 });
  ev("Master", "The Old Soldier's Advice", "He said the winner is the one still standing after the clever ones quit.", { g: 0.03, flat: 5 }, { minAge: 6, maxAge: 12 });
  ev("Life", "I Ran Away for One Night", "I made it to the next town and turned around at sunrise.", { hp: -0.02, flat: 4 }, { minAge: 6, maxAge: 12 });
  ev("Combat", "The Strongest Kid in Town", "Everyone started calling me that and I started believing it.", { flat: 9, g: 0.02 }, { minAge: 6, maxAge: 12 });
  ev("Master", "The Teacher Who Hit Back", "He let me win once, then showed me how wrong I was.", { flat: 6, hp: -0.02 }, { minAge: 6, maxAge: 12 });
  ev("Life", "A Dog Bigger Than Me", "It knocked me down and licked my face, and I stopped being scared.", { hp: 0.02, flat: 4 }, { minAge: 6, maxAge: 12 });
  ev("Training", "Ten Thousand Stances", "My master counted every one out loud, including the bad ones.", { g: 0.03, flat: 6 }, { minAge: 6, maxAge: 12 });
  ev("World", "The Village Kids Chanted My Name", "They followed me down the road expecting something. I gave them a show.", { g: 0.04, flat: 5 }, { minAge: 6, maxAge: 12 });

  // ------------------------------------------------------------------ adolescencia (13-17) (45)
  ev("Combat", "My First Real Fight", "No rules, no referee, and a man twice my size.", { g: 0.05, flat: 20, hp: -0.03 }, { minAge: 13, maxAge: 17 });
  ev("World", "The Local Tournament", "The bracket was small, but the whole town came to watch.", { g: 0.06, flat: 25 }, { minAge: 13, maxAge: 17 });
  ev("Combat", "The Rival Who Passed Me", "Six months ago I was better. Today he put me on the floor.", { g: 0.05, flat: 18, hp: -0.02 }, { minAge: 13, maxAge: 17 });
  ev("Life", "My Family Decided My Life", "They wrote the plan, set the date, and never asked me once.", { g: 0.04, hp: -0.01 }, { minAge: 13, maxAge: 17 });
  ev("Master", "The Mentor Said No", "He looked at me for a long time and closed the door.", { g: 0.03, flat: 10, hp: -0.02 }, { minAge: 13, maxAge: 17 });
  ev("World", "Rumors of an Invader", "A trader said a ship had crossed the border and nobody was laughing.", { g: 0.04, flat: 12 }, { minAge: 13, maxAge: 17 });
  ev("Life", "First Love, First Stupid Fight", "She said I loved training more, and she was right.", { hp: 0.02, flat: 8 }, { minAge: 13, maxAge: 17 });
  ev("Combat", "Something Answered Inside Me", "For one hot second I felt a door open and then slam shut again.", { g: 0.06, ki: 0.1, flat: 15 }, { minAge: 13, maxAge: 17 });
  ev("Life", "We Moved Before Dawn", "I left a town asleep and never saw any of them again.", { g: 0.03, flat: 10 }, { minAge: 13, maxAge: 17 });
  ev("World", "A Black Eye and a Trophy", "I won the match and lost the argument about the black eye.", { g: 0.05, flat: 22 }, { minAge: 13, maxAge: 17 });
  ev("World", "The Crowd Knew My Name", "They chanted it before the announcer even spoke.", { g: 0.06, flat: 25 }, { minAge: 13, maxAge: 17 });
  ev("Combat", "Everyone Watched Me Lose", "I heard the polite silence, and it was worse than booing.", { g: 0.05, flat: 14, hp: -0.03 }, { minAge: 13, maxAge: 17 });
  ev("Combat", "The Strongest Teenager Alive", "At least in this village. I still let it go to my head.", { g: 0.07, flat: 30 }, { minAge: 13, maxAge: 17 });
  ev("Combat", "I Fought a Grown Man", "He hit like a wall and I learned what a real guard was.", { g: 0.06, flat: 24, hp: -0.04 }, { minAge: 13, maxAge: 17 });
  ev("Combat", "Something Gold in My Chest", "My hair lifted by itself and the air got heavy. Then it stopped.", { g: 0.06, ki: 0.12, flat: 12 }, { minAge: 13, maxAge: 17 });
  ev("Life", "Anger I Couldn't Put Down", "I punched a wall that did nothing to me, and my knuckles blamed the wall.", { g: 0.05, hp: -0.02 }, { minAge: 13, maxAge: 17 });
  ev("Life", "My Mother Cried at the Door", "She didn't stop me. She just kept crying.", { hp: 0.02, g: 0.03 }, { minAge: 13, maxAge: 17 });
  ev("World", "The Tournament Final", "Two of us, one ring, and nobody in the stands breathing.", { g: 0.07, flat: 35 }, { minAge: 13, maxAge: 17 });
  ev("Master", "A Master Watched From the Shadows", "He left a note on the bench: the gate opens at dawn.", { g: 0.05, flat: 15 }, { minAge: 13, maxAge: 17 });
  ev("Life", "I Left Home With One Bag", "I packed light because I planned to come back someone else.", { g: 0.04, flat: 12 }, { minAge: 13, maxAge: 17 });
  ev("World", "The Boy From the Next Town", "He walked in with torn shoes and beat our best fighter.", { flat: 10, g: 0.04 }, { minAge: 13, maxAge: 17 });
  ev("Life", "Rival, Then Friend", "We traded punches for a year and dinner for the next ten.", { g: 0.05, flat: 18 }, { minAge: 13, maxAge: 17 });
  ev("Life", "A Bet I Couldn't Win", "The whole market watched me try to lift what he lifted.", { hp: -0.03, g: 0.04, flat: 10 }, { minAge: 13, maxAge: 17 });
  ev("Training", "The Wound That Taught Me", "The scar aches before rain and reminds me where my guard was.", { hp: 0.04, flat: 18 }, { minAge: 13, maxAge: 17 });
  ev("Training", "Sparring Under the Moon", "We fought until our ki gave out and then we fought tired.", { g: 0.05, ki: 0.1, flat: 15 }, { minAge: 13, maxAge: 17 });
  ev("Life", "A City Kid in the Woods", "I got lost for a day and found out the forest doesn't care who your father is.", { g: 0.04, flat: 14 }, { minAge: 13, maxAge: 17, origin: "city" });
  ev("World", "The Invader's Shadow on the Wall", "The broadcast cut out mid-sentence and the streets went quiet.", { g: 0.04, flat: 10, hp: -0.01 }, { minAge: 13, maxAge: 17 });
  ev("Life", "I Didn't Look Back", "I heard my name behind me and kept walking.", { g: 0.05, flat: 16 }, { minAge: 13, maxAge: 17 });
  ev("Life", "The Family Heirloom", "A cracked bracer bought with someone's last coin.", { g: 0.04, flat: 12, hp: 0.01 }, { minAge: 13, maxAge: 17 });
  ev("Training", "I Trained Until the Sun Came Up", "I lost track of the hours and found the sunrise.", { g: 0.06, flat: 25, hp: -0.02 }, { minAge: 13, maxAge: 17 });
  ev("Life", "She Beat Me Fair and Square", "I was faster. She was smarter. The end.", { g: 0.04, flat: 12 }, { minAge: 13, maxAge: 17 });
  ev("Life", "The Letter I Never Sent", "I wrote it three times and burned all three.", { hp: 0.02, g: 0.03 }, { minAge: 13, maxAge: 17 });
  ev("World", "The Arena's Ruined Ring", "I broke the platform on a single jump and the crew was not happy.", { g: 0.06, flat: 28, hp: -0.03 }, { minAge: 13, maxAge: 17 });
  ev("Master", "A Voice Told Me to Get Stronger", "It was my own voice, older, and it sounded disappointed.", { g: 0.05, flat: 18 }, { minAge: 13, maxAge: 17 });
  ev("Life", "The Boy Who Called Me a Monster", "I didn't hit him. I didn't get close enough to a mirror.", { g: 0.03, flat: 8, hp: -0.02 }, { minAge: 13, maxAge: 17 });
  ev("Training", "I Broke the Training Dummy", "The wood snapped in half and my hands didn't even hurt.", { g: 0.05, flat: 20 }, { minAge: 13, maxAge: 17 });
  ev("Master", "The Master's Last Test", "He told me to stop. I didn't. Then I understood.", { g: 0.06, flat: 22, hp: -0.03 }, { minAge: 13, maxAge: 17 });
  ev("World", "Rumors of the Red Ribbon Army", "Crates with stamped labels started appearing in the market.", { g: 0.04, flat: 12 }, { minAge: 13, maxAge: 17 });
  ev("Life", "A Deal With a Bad Man", "He offered me strength and a place on the payroll. I took the strength.", { g: 0.07, flat: 20, hp: -0.02 }, { minAge: 13, maxAge: 17 });
  ev("Life", "The Night I Left the Village", "My feet knew the road before my head agreed.", { g: 0.04, flat: 12 }, { minAge: 13, maxAge: 17 });
  ev("Life", "I Fled My Own Reflection", "I saw what I looked like when I fought, and I walked away from it.", { g: 0.05, hp: -0.02 }, { minAge: 13, maxAge: 17 });
  ev("Combat", "The Price of Winning", "I won and spent the night shaking in a bath.", { g: 0.04, flat: 10, hp: -0.04 }, { minAge: 13, maxAge: 17 });
  ev("Life", "A Gift From an Enemy", "He left a clean pair of gloves on the fence and never said why.", { g: 0.05, flat: 15 }, { minAge: 13, maxAge: 17 });
  ev("Combat", "That Weird Pressure Again", "The air pushed down on me, my vision sharpened, then everything went normal.", { g: 0.06, ki: 0.12 }, { minAge: 13, maxAge: 17 });
  ev("Life", "The Last Night Before the Road", "I told nobody I was leaving and told everyone goodbye anyway.", { g: 0.03, flat: 10, hp: 0.02 }, { minAge: 13, maxAge: 17 });

  // ------------------------------------------------------------------ consecuencias de raids (30) (minAge 18 + jefe derrotado)
  ev("Life", "The Farm Went Quiet That Night", "After Raditz, his scouts withdrew and the fields stopped shaking.", { g: 0.05, flat: 30 }, { minAge: 18, beaten: "raditz" });
  ev("Life", "A Witness Bought Me Dinner", "A farmer who saw the whole thing paid for my meal and left before I could say no.", { hp: 0.05, g: 0.04 }, { minAge: 18, beaten: "raditz" });
  ev("Life", "The Kid With the Scouter Toy", "He wore a pair of lenses on his ear and counted my power out loud.", { g: 0.05, flat: 25 }, { minAge: 18, beaten: "raditz" });
  ev("Combat", "Raditz's Crew Came Looking", "Two of his old squad members wanted answers and they wanted them with fists.", { g: 0.06, hp: -0.05 }, { minAge: 18, beaten: "raditz" });
  ev("World", "Rebuilding the Crater", "I helped haul stone for a town that still flinched when I flew overhead.", { g: 0.05, flat: 30, hp: -0.02 }, { minAge: 18, beaten: "nappa" });
  ev("World", "They Named a Street After Me", "I asked them not to. The sign went up anyway.", { hp: 0.05, g: 0.05 }, { minAge: 18, beaten: "nappa" });
  ev("World", "A Soldier Kept His Armor", "He survived Nappa and handed me a piece of the shell as a thank-you.", { g: 0.05, flat: 25 }, { minAge: 18, beaten: "nappa" });
  ev("Life", "My Hands Still Shake", "One loud noise at dinner and the table was on its side before I noticed.", { g: 0.06, hp: -0.04 }, { minAge: 18, beaten: "nappa" });
  ev("Combat", "The Prince Left Alive", "He spat blood, promised a rematch, and flew off under his own power.", { g: 0.08, flat: 40 }, { minAge: 18, beaten: "vegeta" });
  ev("Life", "A Feast in My Honor", "They made me sit at the head of a table I didn't want to lead.", { hp: 0.05, g: 0.04 }, { minAge: 18, beaten: "vegeta" });
  ev("World", "The Word Spreads Fast", "Within a week, three cities knew my name and two of them wanted favors.", { g: 0.06, flat: 30 }, { minAge: 18, beaten: "vegeta" });
  ev("Combat", "He Will Come Back Stronger", "I know what a Saiyan does with a loss, so I trained like he was already here.", { g: 0.07, flat: 35, hp: -0.03 }, { minAge: 18, beaten: "vegeta" });
  ev("World", "The Ship's Log Named Me", "The Ginyu Force's records listed me as a threat in three separate columns.", { g: 0.06, flat: 35 }, { minAge: 18, beaten: "ginyu" });
  ev("Combat", "Five Bodies, One Grudge", "The old captain found a new body and still remembered my face.", { g: 0.07, hp: -0.04 }, { minAge: 18, beaten: "ginyu" });
  ev("Life", "A Bar on Planet Ledger", "Someone bought me a drink on a world I had never set foot on.", { hp: 0.05, g: 0.05 }, { minAge: 18, beaten: "ginyu" });
  ev("Combat", "The Squad's Last Survivor", "He is the only one left and he has been training with that in mind.", { g: 0.07, flat: 35, hp: -0.03 }, { minAge: 18, beaten: "ginyu" });
  ev("World", "The Planet That Started Breathing", "Frieza's grip let go and a whole world took its first real breath in years.", { g: 0.06, flat: 35 }, { minAge: 18, beaten: "frieza" });
  ev("World", "Songs About the Day He Fell", "They sing about it on three planets and get the details wrong.", { hp: 0.06, g: 0.04 }, { minAge: 18, beaten: "frieza" });
  ev("Combat", "Loyalists Still Wear His Crest", "They fight in the dark because their army died with him.", { g: 0.07, hp: -0.05 }, { minAge: 18, beaten: "frieza" });
  ev("Life", "A Child Draws Me in the Sky", "The drawing has six fingers and a very smug face. I keep it.", { g: 0.05, flat: 25, hp: 0.03 }, { minAge: 18, beaten: "frieza" });
  ev("World", "The Lab Under the Mountain", "Gero's old reactors are dead and the locals finally moved back in.", { g: 0.06, flat: 30 }, { minAge: 18, beaten: "gero" });
  ev("Combat", "A Scientist Wants My Blood", "He insists it is for research and he insists a little too hard.", { g: 0.07, hp: -0.04 }, { minAge: 18, beaten: "gero" });
  ev("Training", "The Machine Graveyard", "I tore up the old drones for parts and ended up training on the wreckage.", { g: 0.06, flat: 25, hp: -0.02 }, { minAge: 18, beaten: "gero" });
  ev("World", "The Arena Where It Ended", "They built a park on the crater and named it something cheerful.", { g: 0.07, flat: 40 }, { minAge: 18, beaten: "cell" });
  ev("World", "The Whole World Was Watching", "A camera crew found me before I had finished washing the arena dust off.", { g: 0.08, flat: 45 }, { minAge: 18, beaten: "cell" });
  ev("Combat", "Something Green Still Moves", "A cell fragment twitched under a rock and I made sure it stopped.", { g: 0.08, hp: -0.05 }, { minAge: 18, beaten: "cell" });
  ev("Life", "A Reporter Never Slept Again", "She covered the fight and still hears it when the street is too quiet.", { hp: 0.05, g: 0.04 }, { minAge: 18, beaten: "cell" });
  ev("World", "The Sky Went Pink and Stopped", "Buu turned a city into candy and everyone still wants to talk about it.", { g: 0.08, flat: 45 }, { minAge: 18, beaten: "buu" });
  ev("Life", "The Survivors Counted Themselves", "A few hundred people met in a field and counted out loud. I was number nine.", { hp: 0.06, g: 0.05 }, { minAge: 18, beaten: "buu" });
  ev("Combat", "It Remembered Me", "Whatever Buu was, some part of it looked straight at me before it ended.", { g: 0.09, flat: 50, hp: -0.04 }, { minAge: 18, beaten: "buu" });

  // ------------------------------------------------------------------ origen (20)
  ev("Life", "Bloodline Test", "The elders checked my power against theirs and wrote down the number.", { g: 0.05, flat: 15 }, { minAge: 6, origin: "elite" });
  ev("Life", "The Crest on My Armor", "It was carved for someone taller and bigger, but it was mine.", { g: 0.05, flat: 12 }, { minAge: 6, origin: "elite" });
  ev("World", "A Planet With My Name", "The target world on my pod's screen had a label in my family's handwriting.", { g: 0.05, flat: 18 }, { minAge: 6, origin: "lowclass" });
  ev("World", "Sent to Conquer Before I Could Read", "I got the mission before the alphabet.", { g: 0.06, flat: 20, hp: -0.02 }, { minAge: 6, origin: "lowclass" });
  ev("Life", "The Language of Wolves", "I learned to listen before I learned to talk to people.", { g: 0.05, flat: 15 }, { minAge: 6, origin: "exile" });
  ev("World", "My Parents' Old Route Map", "There was a planet circled twice and a note that said visit someday.", { g: 0.04, flat: 12, ki: 0.05 }, { minAge: 6, origin: "scout" });
  ev("World", "The Dojo's Broken Sign", "Someone knocked the sign down and the whole street waited to see what I would do.", { g: 0.05, flat: 18, hp: -0.01 }, { minAge: 6, origin: "dojo" });
  ev("Training", "Fighting for the Family Name", "I put the family name on my back before I put gloves on.", { g: 0.06, flat: 20 }, { minAge: 6, origin: "dojo" });
  ev("Training", "My Father's Prototype", "A gravity dial, a bad weld, and a promise to fix it later.", { g: 0.05, flat: 15, ki: 0.06 }, { minAge: 6, origin: "capsule" });
  ev("Life", "Harvest Season, Hard Hands", "The whole village worked until sundown and I lifted twice my share.", { g: 0.04, flat: 12, hp: 0.02 }, { minAge: 6, origin: "farm" });
  ev("Life", "Street Lights, Street Rules", "You learn who to avoid on the corners and who to thank.", { g: 0.05, flat: 15 }, { minAge: 6, origin: "city" });
  ev("World", "The Elder's Memory", "She said my face was proof that the old blood was still alive.", { g: 0.05, flat: 12, ki: 0.05 }, { minAge: 6, origin: "elder" });
  ev("Combat", "My Clan's War Cry", "The cry was old and my voice gave it a new shape.", { g: 0.06, flat: 20 }, { minAge: 6, origin: "warrior" });
  ev("World", "The Charge I Guard", "I was told to look after it and not to ask what it wanted.", { g: 0.05, flat: 12, ki: 0.08 }, { minAge: 6, origin: "keeper" });
  ev("Training", "A Guardian's Oath", "I said the words with my hand on stone and I meant all of them.", { g: 0.06, flat: 18 }, { minAge: 6, origin: "keeper" });
  ev("Life", "Nothing Dies Under My Hands", "I brought a bird back with green light and cried about it.", { hp: 0.06, g: 0.04 }, { minAge: 6, origin: "healer" });
  ev("Life", "The Court Bows Badly", "They bow low to my face and laugh at my back.", { g: 0.05, flat: 15 }, { minAge: 6, origin: "royal" });
  ev("Combat", "One Name in a Long List", "They replaced the list every season and kept my name on it.", { g: 0.05, flat: 18 }, { minAge: 6, origin: "soldier" });
  ev("World", "The Experiment Was Me", "The clipboard said my name and three other words I didn't understand.", { g: 0.06, flat: 15, hp: -0.02 }, { minAge: 6, origin: "scientist" });
  ev("Life", "The Door That Stays Shut", "I still look for a home and still find a closed door.", { g: 0.05, flat: 12, hp: 0.02 }, { minAge: 6, origin: "outcast" });
})();
