/*
 * [mod] Dragon Ball Z - eventos DENTRO de la pelea (con cuenta atras).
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
 * requisitos: { foe:"id"|[ids], race, skill, noSkill, minTurn, noForm, form, pl }
 */
(() => {
  "use strict";
  const E = [];
  const fe = (title, text, secs, opts, late, need) => E.push({ i: E.length, title, text, secs, opts, late, need: need || null });

  fe("Incoming Blast", "{foe} fires a big ki blast straight at me!", 4, [
    { l: "Dodge", p: 0.7, ok: { t: "I slid out of the way at the last second.", ki: 10 }, fail: { t: "Too slow. It clipped me.", me: -9 } },
    { l: "Block with both arms", ok: { t: "I took it on my guard.", snd: "block", me: -5 } },
    { l: "Kamehameha it back", n: { skill: "kamehameha" }, k: 40, p: 0.65, ok: { t: "Beam against beam. Mine won.", foe: -16, mastery: "kamehameha" }, fail: { t: "The beams clashed and I got blown back.", me: -8 } },
  ], { t: "I froze and the blast hit me in the chest.", snd: "kiblast", me: -13 });

  fe("The Opening", "{foe} drops his guard for a second. This is my moment.", 3, [
    { l: "Hit him hard", p: 0.75, ok: { t: "A clean shot to the ribs.", snd: "hit", foe: -14 }, fail: { t: "It was a bait. He punished me.", me: -8 } },
    { l: "Play it safe", ok: { t: "I took the breather and charged a bit.", ki: 20 } },
  ], { t: "The moment passed. {foe} recovered.", foe: 4 });

  fe("Blinding Light", "The sun flares behind {foe}. I can't see a thing!", 4, [
    { l: "Cover my eyes", ok: { t: "I lost sight of him for a moment, but nothing hit me.", ki: -5 } },
    { l: "Throw a Solar Flare", n: { skill: "solar_flare" }, k: 20, ok: { t: "I answered with my own flash and he went blind.", skip: 1, mastery: "solar_flare" } },
    { l: "Sense his ki", n: { skill: "ki_sense" }, ok: { t: "I don't need eyes. I felt him coming.", foe: -12, mastery: "ki_sense" } },
  ], { t: "I stood there blinded and ate a hit.", snd: "solarflare", me: -10 });

  fe("Rock Throw", "{foe} rips up a huge rock and hurls it at me.", 4, [
    { l: "Blast it", k: 20, p: 0.8, ok: { t: "The rock exploded into gravel.", snd: "boom", ki: 0 }, fail: { t: "The fragments still hit me.", me: -6 } },
    { l: "Jump over it", p: 0.6, ok: { t: "I jumped it and kicked him from above.", foe: -8 }, fail: { t: "It clipped my leg.", me: -7 } },
    { l: "Instant Transmission", n: { skill: "instant" }, k: 30, ok: { t: "I vanished and showed up behind him.", snd: "teleport", foe: -15, mastery: "instant" } },
  ], { t: "The rock hit me full on.", me: -12 });

  fe("A Brief Truce", "{foe} laughs and offers a fighter's pause. It could be a trick.", 5, [
    { l: "Accept and breathe", p: 0.5, ok: { t: "We both caught our breath. I came out better.", ki: 30, me: 8 }, fail: { t: "It was a trick! He hit me while I breathed.", me: -12 } },
    { l: "Attack anyway", ok: { t: "I didn't buy it and struck first.", foe: -9 } },
  ], { t: "{foe} got bored and attacked.", me: -6 });

  fe("Ground Shakes", "The ground splits open under my feet.", 3, [
    { l: "Fly up", k: 10, ok: { t: "I took off before it split.", ki: 0 } },
    { l: "Stay and keep fighting", p: 0.5, ok: { t: "I kept my balance and landed a hit.", foe: -10 }, fail: { t: "I fell in and bruised myself.", me: -9 } },
  ], { t: "I fell into the crack.", me: -10 });

  // --- SKILL EVENTS (kamehameha) ---
  fe("Kamehameha Wave Charge", "{foe} is charging a blast. I cup my hands at my side.", 4, [
    { l: "Kamehameha!", n: { skill: "kamehameha" }, k: 40, p: 0.7, ok: { t: "My Kamehameha crashed through his blast!", snd: "kamehameha", foe: -20, mastery: "kamehameha" }, fail: { t: "My beam was weak. I got pushed back.", me: -8, mastery: "kamehameha" } },
    { l: "Dodge to the side", p: 0.75, ok: { t: "I slipped away and saved my ki.", ki: 5 }, fail: { t: "The blast grazed my shoulder.", snd: "kiblast", me: -7 } },
    { l: "Guard up", ok: { t: "I blocked it, but my arms hurt.", snd: "block", me: -4 } },
  ], { t: "His blast caught me charging.", snd: "kiblast", me: -11 }, { skill: "kamehameha" });

  fe("Beam Struggle", "{foe} and I lock beams in the middle of the arena!", 4, [
    { l: "Push harder", p: 0.55, ok: { t: "I screamed and overpowered him!", foe: -18, ki: -10 }, fail: { t: "His beam overwhelmed mine.", snd: "kiblast", me: -10 } },
    { l: "Kamehameha burst", n: { skill: "kamehameha" }, k: 40, p: 0.7, ok: { t: "I poured everything into the wave and won!", foe: -22, mastery: "kamehameha" }, fail: { t: "I ran out of push and got hit.", me: -9, mastery: "kamehameha" } },
    { l: "Let go and dodge", ok: { t: "I cut the beam and jumped away.", ki: -5 } },
  ], { t: "The beam struggle exploded in my face.", snd: "boom", me: -12 }, { skill: "kamehameha" });

  fe("Kamehameha Setup", "I see a clear line to {foe}. Time to charge the wave.", 5, [
    { l: "Full power Kamehameha", n: { skill: "kamehameha" }, k: 40, p: 0.75, ok: { t: "A perfect blue wave slammed into him!", snd: "kiblast", foe: -19, mastery: "kamehameha" }, fail: { t: "He dodged and I wasted my ki.", ki: -10, mastery: "kamehameha" } },
    { l: "Quick punch instead", p: 0.7, ok: { t: "I rushed in and landed a clean hit.", foe: -10 }, fail: { t: "He read me and countered.", me: -7 } },
    { l: "Keep charging ki", ok: { t: "I held back and gathered energy.", ki: 20 } },
  ], { t: "{foe} closed in while I hesitated.", me: -7 });

  fe("Blue Wave Echo", "My ki surges. A Kamehameha could end this exchange.", 4, [
    { l: "Fire Kamehameha", n: { skill: "kamehameha" }, k: 40, p: 0.65, ok: { t: "The wave hit dead on!", foe: -17, mastery: "kamehameha" }, fail: { t: "He slapped the beam aside.", me: -6, mastery: "kamehameha" } },
    { l: "Rush him", p: 0.6, ok: { t: "I closed the gap and landed a combo.", foe: -11 }, fail: { t: "He caught me mid-rush.", me: -8 } },
  ], { t: "I lost the opening and took a hit.", me: -8 });

  // --- SKILL EVENTS (masenko) ---
  fe("Masenko Opening", "{foe} is wide open above me. I can aim from below.", 4, [
    { l: "Masenko!", n: { skill: "masenko" }, k: 35, p: 0.7, ok: { t: "The yellow blast nailed him from below!", foe: -17, mastery: "masenko" }, fail: { t: "He rolled away and my Masenko missed.", ki: -5, mastery: "masenko" } },
    { l: "Jump and kick", p: 0.65, ok: { t: "I kicked him out of the air.", foe: -11 }, fail: { t: "He blocked my kick.", snd: "block", me: -6 } },
    { l: "Wait for him", ok: { t: "I stayed calm and watched his move.", ki: 10 } },
  ], { t: "{foe} dove down and punched me.", me: -9 }, { skill: "masenko" });

  fe("Double Hand Blast", "I put both hands over my head. This is my Masenko moment.", 4, [
    { l: "Unleash Masenko", n: { skill: "masenko" }, k: 35, p: 0.75, ok: { t: "Masenko! The blast sent him flying.", snd: "masenko", foe: -18, mastery: "masenko" }, fail: { t: "He rushed me before I could fire.", me: -9, mastery: "masenko" } },
    { l: "Throw debris instead", p: 0.6, ok: { t: "I hurled rocks to distract him.", foe: -6 }, fail: { t: "The rocks did nothing.", me: -5 } },
  ], { t: "I charged too long and got smacked.", me: -10 }, { skill: "masenko" });

  fe("Masenko Counter Chance", "{foe} fires a small ki shot. I can answer with a Masenko.", 3, [
    { l: "Masenko counter", n: { skill: "masenko" }, k: 35, p: 0.7, ok: { t: "My Masenko swallowed his shot and hit him!", snd: "masenko", foe: -16, mastery: "masenko" }, fail: { t: "My timing was off and I took the hit.", me: -8, mastery: "masenko" } },
    { l: "Dodge it", p: 0.8, ok: { t: "I dodged cleanly.", ki: 5 }, fail: { t: "It scraped my side.", me: -5 } },
    { l: "Block", ok: { t: "I blocked, but it stung.", snd: "block", me: -3 } },
  ], { t: "The shot hit me square.", snd: "kiblast", me: -9 });

  // --- SKILL EVENTS (galick) ---
  fe("Galick Gun Standoff", "{foe} stares me down. Purple energy builds in my palms.", 4, [
    { l: "Galick Gun!", n: { skill: "galick" }, k: 50, p: 0.7, ok: { t: "My Galick Gun blasted him across the field!", snd: "galick", foe: -21, mastery: "galick" }, fail: { t: "The blast missed and I drained myself.", ki: -15, mastery: "galick" } },
    { l: "Close in fast", p: 0.6, ok: { t: "I rushed him before he could react.", foe: -12 }, fail: { t: "He caught me with a knee.", me: -8 } },
    { l: "Hold my ground", ok: { t: "I braced and waited for his move.", ki: 10 } },
  ], { t: "{foe} took the opening and struck.", me: -10 }, { skill: "galick" });

  fe("Purple Flash", "I feel the Galick Gun burning in my hands. Now or never.", 3, [
    { l: "Fire Galick Gun", n: { skill: "galick" }, k: 50, p: 0.65, ok: { t: "Purple light swallowed him!", foe: -20, mastery: "galick" }, fail: { t: "He dodged and I was left open.", me: -9, mastery: "galick" } },
    { l: "Save ki and punch", p: 0.7, ok: { t: "A sharp punch landed clean.", foe: -9 }, fail: { t: "My punch was too slow.", me: -6 } },
  ], { t: "The moment slipped away.", me: -7 }, { skill: "galick" });

  fe("Galick Pressure", "{foe} is backing away. I can press him with a Galick Gun.", 4, [
    { l: "Galick Gun blast", n: { skill: "galick" }, k: 50, p: 0.75, ok: { t: "The purple beam hammered him into the ground!", foe: -19, mastery: "galick" }, fail: { t: "He flew above the beam.", ki: -10, mastery: "galick" } },
    { l: "Chase and strike", p: 0.65, ok: { t: "I chased him down and landed a hit.", foe: -10 }, fail: { t: "He turned and blasted me.", snd: "kiblast", me: -8 } },
    { l: "Breathe", ok: { t: "I took a breath and recovered focus.", ki: 15 } },
  ], { t: "{foe} recovered his stance.", foe: 3 });

  // --- SKILL EVENTS (death_beam) ---
  fe("Death Beam Finger", "I lock eyes with {foe}. One finger is enough.", 3, [
    { l: "Death Beam", n: { skill: "death_beam" }, k: 45, p: 0.7, ok: { t: "My Death Beam pierced right through his guard!", snd: "deathbeam", foe: -20, mastery: "death_beam" }, fail: { t: "He dodged the thin beam by an inch.", ki: -5, mastery: "death_beam" } },
    { l: "Rush in", p: 0.6, ok: { t: "I got in close and hit him hard.", foe: -11 }, fail: { t: "He caught my arm.", me: -7 } },
    { l: "Stay back", ok: { t: "I kept distance and watched him.", ki: 10 } },
  ], { t: "{foe} took advantage of my pause.", me: -8 }, { skill: "death_beam" });

  fe("Piercing Shot", "{foe} is standing still for a split second. Perfect target.", 4, [
    { l: "Fire Death Beam", n: { skill: "death_beam" }, k: 45, p: 0.75, ok: { t: "The beam punched through his shoulder!", foe: -18, mastery: "death_beam" }, fail: { t: "He moved and I hit dirt.", mastery: "death_beam" } },
    { l: "Throw a ki ball", k: 15, p: 0.7, ok: { t: "The ki ball exploded near him.", snd: "boom", foe: -9 }, fail: { t: "He swatted it away.", me: -4 } },
    { l: "Do nothing", ok: { t: "I saved my ki for later.", ki: 10 } },
  ], { t: "He moved and I lost the shot.", snd: "kiblast", me: -6 });

  fe("Death Beam Duel", "{foe} fires a quick blast. I can pierce through it.", 3, [
    { l: "Death Beam through it", n: { skill: "death_beam" }, k: 45, p: 0.65, ok: { t: "My Death Beam cut through and hit him!", snd: "deathbeam", foe: -19, mastery: "death_beam" }, fail: { t: "His blast swallowed my beam.", me: -9, mastery: "death_beam" } },
    { l: "Dodge and counter", p: 0.6, ok: { t: "I dodged and landed a kick.", foe: -10 }, fail: { t: "I dodged into his follow-up.", me: -8 } },
  ], { t: "The blast hit me while I aimed.", snd: "kiblast", me: -10 });

  // --- SKILL EVENTS (kienzan) ---
  fe("Destructo Disc Chance", "{foe} is moving in a straight line. I can cut him off.", 4, [
    { l: "Throw Kienzan", n: { skill: "kienzan" }, k: 60, p: 0.55, ok: { t: "The disc grazed him hard! He screamed.", foe: -22, mastery: "kienzan" }, fail: { t: "The disc missed and I wasted a lot of ki.", ki: -10, mastery: "kienzan" } },
    { l: "Fire a normal blast", k: 20, p: 0.7, ok: { t: "A simple blast knocked him back.", snd: "kiblast", foe: -10 }, fail: { t: "He dodged the blast.", me: -5 } },
    { l: "Keep distance", ok: { t: "I backed off and reset.", ki: 10 } },
  ], { t: "{foe} rushed me while I hesitated.", me: -9 }, { skill: "kienzan" });

  fe("Spinning Disc Trap", "I can shape a Kienzan and guide it around his guard.", 5, [
    { l: "Kienzan!", n: { skill: "kienzan" }, k: 60, p: 0.6, ok: { t: "The spinning disc sliced past his guard!", snd: "kienzan", foe: -21, mastery: "kienzan" }, fail: { t: "He jumped over it and I was drained.", ki: -15, mastery: "kienzan" } },
    { l: "Fake and punch", p: 0.65, ok: { t: "The fake worked. I landed a punch.", foe: -9 }, fail: { t: "He saw through it.", me: -7 } },
    { l: "Charge ki", ok: { t: "I gathered ki instead.", snd: "kicharge", ki: 20 } },
  ], { t: "I overthought it and got hit.", me: -8 }, { skill: "kienzan" });

  fe("Kienzan Risk", "A Kienzan could hurt him bad, but it's risky.", 4, [
    { l: "Go for Kienzan", n: { skill: "kienzan" }, k: 60, p: 0.5, ok: { t: "It connected! That cut was nasty.", foe: -22, mastery: "kienzan" }, fail: { t: "He dodged and I felt the ki drain.", ki: -10, mastery: "kienzan" } },
    { l: "Play safe", ok: { t: "I kept my guard up and waited.", ki: 5 } },
  ], { t: "{foe} pressed the attack.", me: -7 });

  // --- SKILL EVENTS (spirit_bomb) ---
  fe("Spirit Bomb Moment", "I have a tiny window to ask the earth for energy.", 6, [
    { l: "Spirit Bomb!", n: { skill: "spirit_bomb" }, k: 100, p: 0.6, ok: { t: "The Spirit Bomb crashed down on him!", snd: "spiritbomb", foe: -22, mastery: "spirit_bomb" }, fail: { t: "He interrupted me and I lost the energy.", me: -10, mastery: "spirit_bomb" } },
    { l: "Abort and dodge", p: 0.75, ok: { t: "I dropped it and dodged cleanly.", ki: 5 }, fail: { t: "I was too slow to cancel.", me: -8 } },
    { l: "Block the hit", ok: { t: "I guarded through his attack.", snd: "block", me: -5 } },
  ], { t: "He blasted me while I reached for energy.", snd: "kiblast", me: -13 }, { skill: "spirit_bomb" });

  fe("Gathering Energy", "{foe} is distracted. I can gather energy for a Spirit Bomb.", 5, [
    { l: "Raise the Spirit Bomb", n: { skill: "spirit_bomb" }, k: 100, p: 0.55, ok: { t: "I threw the Spirit Bomb with all my heart!", snd: "spiritbomb", foe: -22, mastery: "spirit_bomb" }, fail: { t: "The bomb fizzled and he hammered me.", me: -11, mastery: "spirit_bomb" } },
    { l: "Take a small charge", ok: { t: "I absorbed a bit of energy safely.", ki: 25 } },
    { l: "Rush him", p: 0.6, ok: { t: "I rushed in for a quick hit.", foe: -9 }, fail: { t: "He caught me mid-run.", me: -7 } },
  ], { t: "The distraction ended and I got punched.", me: -8 });

  fe("Desperate Spirit Bomb", "I'm hurting, but the world can lend me power.", 6, [
    { l: "Trust the Spirit Bomb", n: { skill: "spirit_bomb" }, k: 100, p: 0.65, ok: { t: "Everyone's energy hit him like a mountain!", foe: -22, skip: 1, mastery: "spirit_bomb" }, fail: { t: "I couldn't hold it. It exploded near me.", snd: "boom", me: -12, mastery: "spirit_bomb" } },
    { l: "Fight normally", ok: { t: "I stayed grounded and kept fighting.", ki: 10 } },
  ], { t: "{foe} didn't wait for my prayer.", me: -10 }, { skill: "spirit_bomb" });

  // --- SKILL EVENTS (pole_strike) ---
  fe("Power Pole Reach", "{foe} thinks he's safe at range. My pole says otherwise.", 4, [
    { l: "Extend the pole!", n: { skill: "pole_strike" }, k: 20, p: 0.75, ok: { t: "The Power Pole smacked him right in the face!", foe: -14, mastery: "pole_strike" }, fail: { t: "He caught the pole and yanked me.", me: -7, mastery: "pole_strike" } },
    { l: "Throw a ki blast", k: 15, p: 0.65, ok: { t: "My blast forced him back.", snd: "kiblast", foe: -8 }, fail: { t: "He dodged my blast.", me: -4 } },
    { l: "Wait", ok: { t: "I kept my distance and breathed.", ki: 10 } },
  ], { t: "He closed the gap and hit me.", me: -8 }, { skill: "pole_strike" });

  fe("Pole Vault Kick", "{foe} rushes low. I can plant the pole and flip over him.", 3, [
    { l: "Pole strike flip", n: { skill: "pole_strike" }, k: 20, p: 0.7, ok: { t: "I flipped over and cracked him with the pole!", foe: -13, mastery: "pole_strike" }, fail: { t: "My landing was sloppy and he punched me.", me: -8, mastery: "pole_strike" } },
    { l: "Jump back", p: 0.7, ok: { t: "I jumped clear of his rush.", ki: 5 }, fail: { t: "He clipped my leg.", me: -6 } },
  ], { t: "His rush knocked me down.", snd: "ko", me: -9 }, { skill: "pole_strike" });

  fe("Red Pole Spin", "I spin the Power Pole, keeping {foe} at bay.", 4, [
    { l: "Strike with the pole", n: { skill: "pole_strike" }, k: 20, p: 0.8, ok: { t: "A clean pole hit to the gut!", foe: -12, mastery: "pole_strike" }, fail: { t: "He grabbed the pole mid-spin.", me: -7, mastery: "pole_strike" } },
    { l: "Go for a kick", p: 0.65, ok: { t: "My kick slipped through his guard.", snd: "block", foe: -9 }, fail: { t: "He blocked and countered.", snd: "block", me: -6 } },
    { l: "Back off", ok: { t: "I made space and calmed my breathing.", ki: 10 } },
  ], { t: "{foe} found an opening in my spin.", me: -7 });

  // --- SKILL EVENTS (solar_flare) ---
  fe("Solar Flare Escape", "{foe} has me cornered. I need a blinding escape.", 3, [
    { l: "Solar Flare!", n: { skill: "solar_flare" }, k: 20, ok: { t: "Solar Flare! He screamed and covered his eyes.", snd: "solarflare", skip: 1, mastery: "solar_flare" } },
    { l: "Push through", p: 0.45, ok: { t: "I forced my way out and hit him.", foe: -10 }, fail: { t: "He slammed me into the wall.", snd: "ko", me: -11 } },
    { l: "Guard and endure", ok: { t: "I blocked most of it.", snd: "block", me: -4 } },
  ], { t: "He pounded me in the corner.", me: -10 }, { skill: "solar_flare" });

  fe("Blinding Counter", "{foe} is charging right at me, eyes wide open.", 3, [
    { l: "Solar Flare now", n: { skill: "solar_flare" }, k: 20, ok: { t: "A bright flash stopped him cold.", skip: 1, mastery: "solar_flare" } },
    { l: "Meet him head on", p: 0.55, ok: { t: "I met his charge with a strong punch.", foe: -12 }, fail: { t: "His charge bowled me over.", me: -10 } },
  ], { t: "I got run over by his charge.", me: -9 }, { skill: "solar_flare" });

  fe("Sunburst Opening", "The light is perfect. I can flash {foe} and strike.", 4, [
    { l: "Solar Flare", n: { skill: "solar_flare" }, k: 20, ok: { t: "The flash blinded him. Free hit!", snd: "solarflare", foe: -8, skip: 1, mastery: "solar_flare" } },
    { l: "Quick combo", p: 0.65, ok: { t: "I landed a fast combo.", foe: -10 }, fail: { t: "He blocked my combo.", snd: "block", me: -5 } },
    { l: "Charge ki", ok: { t: "I used the moment to charge.", ki: 20 } },
  ], { t: "The moment passed and he kicked me.", me: -7 });

  fe("Desperate Flash", "{foe} is about to unleash a huge attack. I need to stop him.", 3, [
    { l: "Use Solar Flare", n: { skill: "solar_flare" }, k: 20, ok: { t: "I flashed him and ruined his attack!", skip: 1, mastery: "solar_flare" } },
    { l: "Try to interrupt", p: 0.4, ok: { t: "I punched him mid-charge!", foe: -14 }, fail: { t: "I was too late. The attack landed.", me: -13 } },
    { l: "Brace for impact", ok: { t: "I guarded, but it still hurt.", snd: "block", me: -6 } },
  ], { t: "His big attack smashed into me.", me: -12 });

  // --- SKILL EVENTS (instant) ---
  fe("Instant Transmission Dodge", "{foe} throws a fast punch. I can teleport out.", 3, [
    { l: "Instant Transmission", n: { skill: "instant" }, k: 30, ok: { t: "I vanished and appeared behind him!", snd: "teleport", foe: -13, mastery: "instant" } },
    { l: "Duck under it", p: 0.65, ok: { t: "I ducked and hit his ribs.", foe: -9 }, fail: { t: "I ducked too late.", me: -8 } },
    { l: "Block", ok: { t: "I blocked the punch.", snd: "block", me: -3 } },
  ], { t: "The punch landed clean on my jaw.", me: -10 }, { skill: "instant" });

  fe("Teleport Behind", "{foe} lost track of my ki for a second.", 4, [
    { l: "Instant Transmission strike", n: { skill: "instant" }, k: 30, p: 0.75, ok: { t: "I teleported behind him and smashed him down!", snd: "teleport", foe: -16, mastery: "instant" }, fail: { t: "I appeared in the wrong spot and got hit.", me: -8, mastery: "instant" } },
    { l: "Rush in normally", p: 0.6, ok: { t: "I ran in and landed a hit.", foe: -9 }, fail: { t: "He saw me coming.", me: -7 } },
    { l: "Wait", ok: { t: "I kept calm and watched.", ki: 10 } },
  ], { t: "He found me again and attacked.", me: -7 });

  fe("Instant Escape", "I'm trapped under {foe}'s barrage. I need out.", 3, [
    { l: "Teleport away", n: { skill: "instant" }, k: 30, ok: { t: "I used Instant Transmission and escaped.", snd: "teleport", ki: 10, mastery: "instant" } },
    { l: "Power through", p: 0.45, ok: { t: "I broke through his barrage!", foe: -11 }, fail: { t: "The barrage crushed me.", me: -12 } },
    { l: "Cover up", ok: { t: "I covered up and took the hits.", me: -5 } },
  ], { t: "The barrage kept pounding me.", me: -11 }, { skill: "instant" });

  // --- SKILL EVENTS (ki_sense) ---
  fe("Reading Ki", "I close my eyes and feel {foe}'s energy moving around me.", 4, [
    { l: "Sense and strike", n: { skill: "ki_sense" }, ok: { t: "I read his ki and landed a perfect counter.", foe: -13, mastery: "ki_sense" } },
    { l: "Swing blindly", p: 0.45, ok: { t: "Lucky hit! I caught him.", foe: -10 }, fail: { t: "I swung at nothing and got hit.", me: -8 } },
    { l: "Keep guarding", ok: { t: "I stayed on guard until I could see.", snd: "block", me: -2 } },
  ], { t: "He hit me while my eyes were closed.", me: -8 }, { skill: "ki_sense" });

  fe("Hidden Ki Spike", "I feel a huge ki spike behind me. Something's coming.", 3, [
    { l: "Dodge by ki sense", n: { skill: "ki_sense" }, ok: { t: "I felt it coming and dodged perfectly.", foe: -8, mastery: "ki_sense" } },
    { l: "Turn and block", ok: { t: "I turned in time to block, barely.", snd: "block", me: -4 } },
    { l: "Jump away", p: 0.6, ok: { t: "I jumped clear of the attack.", ki: 5 }, fail: { t: "I jumped right into it.", me: -9 } },
  ], { t: "The attack hit me in the back.", me: -11 }, { skill: "ki_sense" });

  fe("Ki Sense Tracking", "{foe} vanished behind the rocks. I need to track him.", 4, [
    { l: "Track his ki", n: { skill: "ki_sense" }, ok: { t: "I found him by his ki and struck first.", foe: -12, skip: 1, mastery: "ki_sense" } },
    { l: "Blast the rocks", k: 20, p: 0.55, ok: { t: "My blast flushed him out!", snd: "kiblast", foe: -9 }, fail: { t: "I wasted ki on empty rocks.", ki: -5 } },
    { l: "Wait quietly", ok: { t: "I waited. He came out on his own.", ki: 10 } },
  ], { t: "He ambushed me from behind the rocks.", me: -10 }, { skill: "ki_sense" });

  // --- SKILL EVENTS (scan) ---
  fe("Scouter Moment", "{foe}'s power is shifting. I need to read it fast.", 4, [
    { l: "Scan him", n: { skill: "scan" }, ok: { t: "I scanned his power and found a weak spot.", foe: -11, mastery: "scan" } },
    { l: "Attack blindly", p: 0.5, ok: { t: "A lucky shot landed.", snd: "kiblast", foe: -10 }, fail: { t: "I hit his strongest guard.", snd: "block", me: -7 } },
    { l: "Hold back", ok: { t: "I observed him carefully.", ki: 10 } },
  ], { t: "He attacked while I was thinking.", me: -7 }, { skill: "scan" });

  fe("Power Level Read", "I try to measure how much {foe} has left in the tank.", 4, [
    { l: "Use scan", n: { skill: "scan" }, ok: { t: "The scan showed his drop. I pressed hard.", foe: -13, mastery: "scan" } },
    { l: "Test with a jab", p: 0.7, ok: { t: "My jab told me enough. He flinched.", foe: -8 }, fail: { t: "He didn't flinch at all.", me: -5 } },
    { l: "Save energy", ok: { t: "I rested and watched.", ki: 15 } },
  ], { t: "I got distracted reading him.", me: -6 }, { skill: "scan" });

  fe("Scan Weak Point", "There's something off about {foe}'s stance.", 3, [
    { l: "Scan for weakness", n: { skill: "scan" }, ok: { t: "I found the weak point and struck it.", foe: -14, mastery: "scan" } },
    { l: "Go for the legs", p: 0.6, ok: { t: "I swept his legs.", foe: -9 }, fail: { t: "He jumped over my sweep.", me: -7 } },
  ], { t: "He corrected his stance and hit me.", me: -8 }, { skill: "scan" });

  // --- SKILL EVENTS (sacred_water) ---
  fe("Sacred Water Sip", "I have a moment. The sacred water could sharpen me.", 5, [
    { l: "Drink sacred water", n: { skill: "sacred_water" }, ok: { t: "The sacred water cleared my mind and body.", me: 8, ki: 20, mastery: "sacred_water" } },
    { l: "Attack instead", p: 0.65, ok: { t: "I went on offense and landed a hit.", foe: -10 }, fail: { t: "He blocked and countered.", snd: "block", me: -7 } },
    { l: "Catch my breath", ok: { t: "I breathed slowly and recovered a bit.", ki: 15 } },
  ], { t: "{foe} didn't let me rest.", me: -6 }, { skill: "sacred_water" });

  fe("Mystic Drop", "My body is screaming, but I feel the sacred water in my pack.", 4, [
    { l: "Use sacred water", n: { skill: "sacred_water" }, ok: { t: "Warm power flowed through me. I'm back!", me: 10, ki: 15, mastery: "sacred_water" } },
    { l: "Push through pain", p: 0.5, ok: { t: "I fought through it and hit hard.", foe: -11 }, fail: { t: "The pain slowed me down.", me: -9 } },
    { l: "Guard carefully", ok: { t: "I played defense to survive.", me: -2 } },
  ], { t: "The pain cost me an opening.", me: -8 }, { skill: "sacred_water" });

  fe("Sacred Water Flash", "A quick sip could turn this fight around.", 3, [
    { l: "Sip sacred water", n: { skill: "sacred_water" }, ok: { t: "One sip and my ki surged!", ki: 30, mastery: "sacred_water" } },
    { l: "Throw a punch", p: 0.7, ok: { t: "I landed a quick punch.", foe: -8 }, fail: { t: "He dodged easily.", me: -5 } },
  ], { t: "I fumbled the moment.", me: -5 }, { skill: "sacred_water" });

  // --- SKILL EVENTS (regen) ---
  fe("Regeneration Breath", "I slow down and let my body knit itself back together.", 5, [
    { l: "Focus regen", n: { skill: "regen" }, ok: { t: "I felt my body recover mid-fight.", me: 9, mastery: "regen" } },
    { l: "Stay aggressive", p: 0.6, ok: { t: "I ignored the pain and hit him.", foe: -10 }, fail: { t: "I pushed too hard and got hurt.", me: -8 } },
    { l: "Keep distance", ok: { t: "I backed away to breathe.", ki: 10 } },
  ], { t: "{foe} punished my slow movement.", me: -7 }, { skill: "regen" });

  fe("Healing Surge", "My wounds tingle. I can push my regeneration now.", 4, [
    { l: "Trigger regen", n: { skill: "regen" }, ok: { t: "My body healed while I blocked.", me: 10, mastery: "regen" } },
    { l: "Counterattack", p: 0.55, ok: { t: "I countered through the pain.", foe: -12 }, fail: { t: "The pain made me sloppy.", me: -9 } },
    { l: "Guard", ok: { t: "I guarded and waited.", me: -2 } },
  ], { t: "He hit me before I could recover.", me: -9 }, { skill: "regen" });

  fe("Regrow and Strike", "I can feel myself healing. Time to use it.", 4, [
    { l: "Regen and rush", n: { skill: "regen" }, ok: { t: "I healed up and rushed him!", me: 7, foe: -8, mastery: "regen" } },
    { l: "Play safe", ok: { t: "I took the safe route and recovered.", me: 4 } },
  ], { t: "I hesitated and took a hit.", me: -7 }, { skill: "regen" });

  fe("Kamehameha Focus", "I plant my feet and feel the blue energy building.", 5, [
    { l: "Release Kamehameha", n: { skill: "kamehameha" }, k: 40, p: 0.75, ok: { t: "A clean Kamehameha blasted {foe} away!", snd: "kamehameha", foe: -18, mastery: "kamehameha" }, fail: { t: "I lost focus and the beam fizzled.", ki: -10, mastery: "kamehameha" } },
    { l: "Fire smaller blasts", k: 15, p: 0.7, ok: { t: "Small blasts kept him busy.", snd: "kiblast", foe: -8 }, fail: { t: "He dodged my small blasts.", me: -5 } },
    { l: "Save ki", ok: { t: "I held the energy in.", ki: 15 } },
  ], { t: "{foe} rushed me while I charged.", me: -9 }, { skill: "kamehameha" });

  fe("Masenko Burst", "I raise my hands above my head. Masenko time.", 4, [
    { l: "Masenko!", n: { skill: "masenko" }, k: 35, p: 0.7, ok: { t: "My Masenko exploded right on target!", snd: "masenko", foe: -17, mastery: "masenko" }, fail: { t: "{foe} dodged and I wasted ki.", ki: -5, mastery: "masenko" } },
    { l: "Dodge and punch", p: 0.65, ok: { t: "I dodged in and punched hard.", foe: -10 }, fail: { t: "He caught me coming in.", me: -7 } },
  ], { t: "I got hit while raising my hands.", me: -8 }, { skill: "masenko" });

  fe("Galick Pride", "Purple ki swirls in my hands. I won't miss this.", 4, [
    { l: "Galick Gun", n: { skill: "galick" }, k: 50, p: 0.7, ok: { t: "The Galick Gun landed with brutal force!", snd: "galick", foe: -20, mastery: "galick" }, fail: { t: "The beam missed and I was open.", me: -8, mastery: "galick" } },
    { l: "Close combat", p: 0.6, ok: { t: "I went in close and landed a combo.", foe: -11 }, fail: { t: "He outboxed me up close.", me: -8 } },
    { l: "Power up", ok: { t: "I powered up and glared at him.", snd: "kicharge", ki: 20 } },
  ], { t: "{foe} interrupted my charge.", me: -9 }, { skill: "galick" });

  fe("Death Beam Precision", "I narrow my eyes. One precise shot can change this.", 3, [
    { l: "Death Beam", n: { skill: "death_beam" }, k: 45, p: 0.7, ok: { t: "The Death Beam punched through clean!", snd: "deathbeam", foe: -19, mastery: "death_beam" }, fail: { t: "He twitched aside and I missed.", mastery: "death_beam" } },
    { l: "Quick blast", k: 15, p: 0.7, ok: { t: "A quick blast hit his side.", snd: "kiblast", foe: -8 }, fail: { t: "He blocked the blast.", snd: "block", me: -4 } },
    { l: "Wait", ok: { t: "I waited for a better angle.", ki: 10 } },
  ], { t: "He closed in while I aimed.", me: -8 }, { skill: "death_beam" });

  fe("Kienzan Edge", "I form a spinning disc of ki above my hand.", 4, [
    { l: "Throw Kienzan", n: { skill: "kienzan" }, k: 60, p: 0.55, ok: { t: "The Kienzan sliced the air and hit him!", snd: "kienzan", foe: -21, mastery: "kienzan" }, fail: { t: "He ducked under the disc.", ki: -10, mastery: "kienzan" } },
    { l: "Rush attack", p: 0.65, ok: { t: "I rushed in and landed a punch.", foe: -10 }, fail: { t: "He countered my rush.", me: -7 } },
    { l: "Hold back", ok: { t: "I kept the disc ready but didn't throw.", ki: 5 } },
  ], { t: "{foe} hit me while I shaped the disc.", me: -9 }, { skill: "kienzan" });

  fe("Spirit Bomb Plea", "I raise my hands to the sky. Lend me your energy!", 6, [
    { l: "Throw Spirit Bomb", n: { skill: "spirit_bomb" }, k: 100, p: 0.6, ok: { t: "The Spirit Bomb landed with holy force!", snd: "spiritbomb", foe: -22, mastery: "spirit_bomb" }, fail: { t: "The energy scattered and I got hit.", me: -11, mastery: "spirit_bomb" } },
    { l: "Abort and block", ok: { t: "I dropped it and guarded.", snd: "block", me: -4 } },
  ], { t: "{foe} slammed me while I charged.", snd: "ko", me: -12 }, { skill: "spirit_bomb" });

  fe("Pole Strike Sweep", "I swing the Power Pole low at {foe}'s legs.", 3, [
    { l: "Sweep with pole", n: { skill: "pole_strike" }, k: 20, p: 0.75, ok: { t: "The pole sweep knocked him down!", snd: "ko", foe: -13, skip: 1, mastery: "pole_strike" }, fail: { t: "He jumped over the pole.", me: -6, mastery: "pole_strike" } },
    { l: "Kick instead", p: 0.65, ok: { t: "A quick kick landed.", foe: -8 }, fail: { t: "He blocked my kick.", snd: "block", me: -5 } },
  ], { t: "He stepped on the pole and punched me.", me: -8 }, { skill: "pole_strike" });

  fe("Solar Flare Blindside", "I can blind {foe} and turn this around.", 3, [
    { l: "Solar Flare", n: { skill: "solar_flare" }, k: 20, ok: { t: "Blinding flash! {foe} can't see!", snd: "solarflare", skip: 1, mastery: "solar_flare" } },
    { l: "Punch through", p: 0.55, ok: { t: "I punched through his guard.", snd: "block", foe: -11 }, fail: { t: "He caught my fist.", me: -8 } },
    { l: "Back away", ok: { t: "I backed away to reset.", ki: 10 } },
  ], { t: "{foe} attacked while I hesitated.", me: -9 }, { skill: "solar_flare" });

  fe("Instant Transmission Feint", "I lock onto {foe}'s ki. I can be anywhere in a blink.", 4, [
    { l: "Teleport and strike", n: { skill: "instant" }, k: 30, p: 0.75, ok: { t: "I appeared behind him and struck!", snd: "teleport", foe: -15, mastery: "instant" }, fail: { t: "My aim was off and I got clipped.", me: -7, mastery: "instant" } },
    { l: "Fake him out", p: 0.6, ok: { t: "The fake worked and I landed a hit.", foe: -9 }, fail: { t: "He didn't buy the fake.", me: -6 } },
    { l: "Charge", ok: { t: "I charged ki instead of teleporting.", ki: 20 } },
  ], { t: "I lost his ki signature and got hit.", me: -8 }, { skill: "instant" });

  fe("Ki Sense Read", "I quiet my mind and read {foe}'s next move.", 4, [
    { l: "Read and counter", n: { skill: "ki_sense" }, ok: { t: "I felt his attack coming and countered!", foe: -13, mastery: "ki_sense" } },
    { l: "Guess left", p: 0.5, ok: { t: "Lucky guess! I dodged right.", foe: -7 }, fail: { t: "Wrong way. He nailed me.", me: -9 } },
    { l: "Block", ok: { t: "I blocked safely.", snd: "block", me: -3 } },
  ], { t: "He hit me while I was sensing.", me: -8 }, { skill: "ki_sense" });

  fe("Scan Battle Data", "I scan {foe} for a pattern in his attacks.", 4, [
    { l: "Scan and exploit", n: { skill: "scan" }, ok: { t: "The scan exposed his pattern. I hit hard!", foe: -13, mastery: "scan" } },
    { l: "Attack now", p: 0.6, ok: { t: "I attacked without waiting for data.", foe: -9 }, fail: { t: "He read me first.", me: -7 } },
  ], { t: "I stared too long at the data.", me: -7 }, { skill: "scan" });

  fe("Sacred Water Resolve", "A drop of sacred water can clear my head.", 4, [
    { l: "Drink it", n: { skill: "sacred_water" }, ok: { t: "Sacred water surged through me!", me: 7, ki: 20, mastery: "sacred_water" } },
    { l: "Keep fighting", p: 0.6, ok: { t: "I fought on without it.", foe: -10 }, fail: { t: "I was too worn out.", me: -8 } },
    { l: "Guard", ok: { t: "I guarded and caught my breath.", snd: "block", me: -2 } },
  ], { t: "{foe} didn't give me time.", me: -7 }, { skill: "sacred_water" });

  fe("Regen Focus", "I focus on my breathing and let my body heal.", 5, [
    { l: "Regenerate", n: { skill: "regen" }, ok: { t: "My body knitted itself back together.", me: 9, mastery: "regen" } },
    { l: "Attack through pain", p: 0.55, ok: { t: "I ignored the pain and hit him!", foe: -12 }, fail: { t: "Pain slowed me down.", me: -9 } },
  ], { t: "{foe} took the free hit.", me: -8 }, { skill: "regen" });

  fe("Death Beam Snap", "I snap my finger up for a quick Death Beam.", 3, [
    { l: "Fire Death Beam", n: { skill: "death_beam" }, k: 45, p: 0.7, ok: { t: "The quick Death Beam nailed him!", snd: "deathbeam", foe: -18, mastery: "death_beam" }, fail: { t: "He dodged the snap shot.", ki: -5, mastery: "death_beam" } },
    { l: "Punch instead", p: 0.65, ok: { t: "A quick punch landed.", foe: -9 }, fail: { t: "He blocked it.", snd: "block", me: -6 } },
  ], { t: "I was too slow on the trigger.", me: -8 }, { skill: "death_beam" });

  fe("Pole Strike Counter", "{foe} lunges in. The Power Pole is ready.", 3, [
    { l: "Counter with pole", n: { skill: "pole_strike" }, k: 20, p: 0.75, ok: { t: "I jabbed the pole right into his chest!", foe: -13, mastery: "pole_strike" }, fail: { t: "He slapped the pole aside.", me: -7, mastery: "pole_strike" } },
    { l: "Sidestep", ok: { t: "I sidestepped and reset.", ki: 5 } },
  ], { t: "His lunge connected.", me: -9 }, { skill: "pole_strike" });

  // --- MORE SKILL NEED EVENTS ---
  fe("Kamehameha Last Push", "I have one clean shot. I put everything into the Kamehameha.", 4, [
    { l: "Kamehameha!", n: { skill: "kamehameha" }, k: 40, p: 0.7, ok: { t: "My full-power Kamehameha rocked him!", snd: "kamehameha", foe: -20, mastery: "kamehameha" }, fail: { t: "It drained me and missed.", ki: -10, me: -4, mastery: "kamehameha" } },
    { l: "Save energy", ok: { t: "I held back and breathed.", ki: 15 } },
  ], { t: "{foe} punished my hesitation.", me: -9 }, { skill: "kamehameha" });

  fe("Masenko High Angle", "I jump high and aim a Masenko down at {foe}.", 4, [
    { l: "Fire Masenko", n: { skill: "masenko" }, k: 35, p: 0.7, ok: { t: "The Masenko rained down on him!", snd: "masenko", foe: -17, mastery: "masenko" }, fail: { t: "He rolled away from the blast.", ki: -5, mastery: "masenko" } },
    { l: "Dive kick", p: 0.6, ok: { t: "My dive kick landed!", foe: -11 }, fail: { t: "He caught my leg.", me: -8 } },
  ], { t: "He blasted me out of the air.", snd: "kiblast", me: -10 }, { skill: "masenko" });

  fe("Galick Cannon", "I charge a Galick Gun point blank. Risky, but strong.", 3, [
    { l: "Point blank Galick Gun", n: { skill: "galick" }, k: 50, p: 0.65, ok: { t: "Point blank Galick Gun! Massive hit!", snd: "galick", foe: -21, mastery: "galick" }, fail: { t: "He headbutted me before I fired.", me: -11, mastery: "galick" } },
    { l: "Back off", ok: { t: "I backed off and reset my stance.", ki: 10 } },
  ], { t: "Too close. He punched me hard.", me: -10 }, { skill: "galick" });

  fe("Kienzan Snipe", "{foe} is distracted. I quietly form a Kienzan.", 4, [
    { l: "Throw Kienzan", n: { skill: "kienzan" }, k: 60, p: 0.6, ok: { t: "The silent Kienzan cut deep!", snd: "kienzan", foe: -21, mastery: "kienzan" }, fail: { t: "He sensed it and dodged.", ki: -10, mastery: "kienzan" } },
    { l: "Throw a rock", ok: { t: "I threw a rock to keep him distracted.", foe: -2 } },
  ], { t: "He noticed me and attacked.", me: -8 }, { skill: "kienzan" });

  fe("Spirit Bomb Sky", "The sky opens up. I can feel energy all around me.", 6, [
    { l: "Gather Spirit Bomb", n: { skill: "spirit_bomb" }, k: 100, p: 0.6, ok: { t: "A huge Spirit Bomb crushed him!", snd: "spiritbomb", foe: -22, mastery: "spirit_bomb" }, fail: { t: "I lost control and took the backlash.", me: -12, mastery: "spirit_bomb" } },
    { l: "Take only a little", ok: { t: "I took a small boost of energy.", ki: 20 } },
  ], { t: "{foe} blasted me while I looked up.", snd: "kiblast", me: -10 }, { skill: "spirit_bomb" });

  fe("Instant Transmission Mixup", "I can teleport around {foe} and confuse him.", 4, [
    { l: "Teleport mixup", n: { skill: "instant" }, k: 30, p: 0.7, ok: { t: "I blinked around him and landed three hits!", foe: -15, mastery: "instant" }, fail: { t: "He predicted my last teleport.", snd: "teleport", me: -8, mastery: "instant" } },
    { l: "Simple rush", p: 0.65, ok: { t: "A straight rush caught him off guard.", snd: "block", foe: -9 }, fail: { t: "He sidestepped me.", me: -6 } },
  ], { t: "I telegraphed my move and got hit.", me: -8 }, { skill: "instant" });

  fe("Ki Sense Ambush", "I feel {foe} circling behind me. I keep calm.", 3, [
    { l: "Counter by ki", n: { skill: "ki_sense" }, ok: { t: "I sensed him perfectly and countered!", foe: -12, mastery: "ki_sense" } },
    { l: "Turn and swing", p: 0.45, ok: { t: "I got lucky and clipped him.", foe: -8 }, fail: { t: "I swung at nothing.", me: -8 } },
  ], { t: "He got me from behind.", me: -10 }, { skill: "ki_sense" });

  fe("Scan Battle Read", "I scan {foe}'s movements for one clear weakness.", 4, [
    { l: "Scan weakness", n: { skill: "scan" }, ok: { t: "Scan complete. I hit the weak spot!", foe: -12, mastery: "scan" } },
    { l: "Rush in", p: 0.6, ok: { t: "I rushed in and landed a hit.", foe: -9 }, fail: { t: "He caught me rushing.", me: -7 } },
    { l: "Wait", ok: { t: "I waited and watched.", ki: 10 } },
  ], { t: "He attacked while I scanned.", me: -7 }, { skill: "scan" });

  fe("Sacred Water Breath", "I take a breath and reach for the sacred water.", 4, [
    { l: "Drink sacred water", n: { skill: "sacred_water" }, ok: { t: "The sacred water refreshed me completely.", me: 8, ki: 15, mastery: "sacred_water" } },
    { l: "Fight on", ok: { t: "I fought through without it.", foe: -5 } },
  ], { t: "{foe} interrupted my moment.", me: -6 }, { skill: "sacred_water" });

  fe("Regen Pulse", "I feel my cells working. I can heal right now.", 4, [
    { l: "Heal up", n: { skill: "regen" }, ok: { t: "My body regenerated mid-fight!", me: 9, mastery: "regen" } },
    { l: "Counterattack", p: 0.55, ok: { t: "I used the moment to counter.", foe: -11 }, fail: { t: "I was too slow and got hit.", me: -9 } },
  ], { t: "{foe} didn't let me heal.", me: -8 }, { skill: "regen" });

  fe("Death Beam Finisher", "{foe} is stumbling. One Death Beam could end this exchange.", 3, [
    { l: "Death Beam", n: { skill: "death_beam" }, k: 45, p: 0.75, ok: { t: "The Death Beam hit the stumbling target!", snd: "deathbeam", foe: -20, mastery: "death_beam" }, fail: { t: "He recovered just in time.", mastery: "death_beam" } },
    { l: "Safe punch", ok: { t: "I went for a safe punch.", foe: -7 } },
  ], { t: "He recovered and hit me.", me: -8 }, { skill: "death_beam" });

  // --- MORE BOSS EVENTS ---
  fe("Raditz Hair Grab", "Raditz grabs me by the hair and laughs.", 3, [
    { l: "Bite his arm", p: 0.6, ok: { t: "I bit him and he let go!", foe: -8 }, fail: { t: "He slammed me into the ground.", snd: "ko", me: -11 } },
    { l: "Ki burst", k: 15, p: 0.7, ok: { t: "The ki burst forced him back.", foe: -10 }, fail: { t: "He tanked it and threw me.", me: -9 } },
    { l: "Take the hit", ok: { t: "I guarded as he tossed me.", snd: "block", me: -5 } },
  ], { t: "He threw me hard into a rock.", me: -12 }, { foe: "raditz" });

  fe("Nappa Armor Break", "Nappa's armor is cracked. I can exploit that.", 4, [
    { l: "Aim for the crack", p: 0.7, ok: { t: "I hit the cracked armor dead on!", foe: -15 }, fail: { t: "He turned and the hit glanced off.", me: -7 } },
    { l: "Galick Gun", n: { skill: "galick" }, k: 50, p: 0.7, ok: { t: "Galick Gun right into the crack!", snd: "galick", foe: -19, mastery: "galick" }, fail: { t: "He blocked it with his arm.", me: -6 } },
    { l: "Wait", ok: { t: "I waited for a better shot.", snd: "kiblast", ki: 10 } },
  ], { t: "He covered the crack and punched me.", me: -8 }, { foe: "nappa" });

  fe("Vegeta Final Flash Fake", "Vegeta fakes a big blast, then rushes me low.", 3, [
    { l: "Read the fake", p: 0.6, ok: { t: "I saw through it and countered!", foe: -13 }, fail: { t: "The fake got me. He hit low.", me: -10 } },
    { l: "Jump up", p: 0.65, ok: { t: "I jumped over his rush.", foe: -7 }, fail: { t: "He clipped me mid-jump.", me: -8 } },
    { l: "Block low", ok: { t: "I blocked low, but it still hurt.", snd: "block", me: -4 } },
  ], { t: "The fake worked perfectly. He hit me hard.", me: -11 }, { foe: "vegeta" });

  fe("Cell Junior Feint", "Cell pretends to call for backup, then attacks himself.", 4, [
    { l: "Don't fall for it", p: 0.65, ok: { t: "I stayed focused and hit him first!", foe: -13 }, fail: { t: "The feint worked and he got me.", me: -9 } },
    { l: "Scan him", n: { skill: "scan" }, ok: { t: "My scan told me it was a bluff. I struck!", foe: -11, mastery: "scan" } },
    { l: "Guard", ok: { t: "I guarded just in case.", snd: "block", me: -3 } },
  ], { t: "I looked around and he punched me.", me: -8 }, { foe: "cell" });

  fe("Buu Play Time", "Buu giggles and bounces around like this is a game.", 4, [
    { l: "Hit him while he plays", p: 0.65, ok: { t: "I caught him mid-bounce!", foe: -13 }, fail: { t: "He bounced away and kicked me.", me: -8 } },
    { l: "Stay serious", ok: { t: "I kept my guard up.", snd: "block", ki: 10 } },
    { l: "Kamehameha", n: { skill: "kamehameha" }, k: 40, p: 0.7, ok: { t: "Kamehameha caught him mid-giggle!", snd: "kamehameha", foe: -17, mastery: "kamehameha" }, fail: { t: "He stretched around the beam.", me: -6 } },
  ], { t: "He headbutted me while giggling.", me: -9 }, { foe: "buu" });

  fe("Ginyu Milky Cannon", "Ginyu cups his hands and fires his Milky Cannon!", 4, [
    { l: "Dodge sideways", p: 0.6, ok: { t: "I dodged the Milky Cannon!", ki: 5 }, fail: { t: "The Milky Cannon blasted me!", snd: "kiblast", me: -12 } },
    { l: "Block it", ok: { t: "I blocked, but it pushed me back.", snd: "block", me: -6 } },
    { l: "Death Beam through", n: { skill: "death_beam" }, k: 45, p: 0.55, ok: { t: "My Death Beam pierced his Milky Cannon!", snd: "deathbeam", foe: -16, mastery: "death_beam" }, fail: { t: "His blast overpowered mine.", me: -10 } },
  ], { t: "Milky Cannon hit me square in the chest.", me: -13 }, { foe: "ginyu" });

  fe("Frieza Planet Smash", "Frieza slams the ground and the whole area shakes apart.", 4, [
    { l: "Fly above it", k: 10, ok: { t: "I flew above the destruction.", ki: 0 } },
    { l: "Ride the debris", p: 0.55, ok: { t: "I rode the debris and kicked him!", snd: "boom", foe: -12 }, fail: { t: "Debris slammed into me.", snd: "boom", me: -10 } },
    { l: "Guard", ok: { t: "I guarded through the quake.", snd: "block", me: -5 } },
  ], { t: "The ground collapse hurt me badly.", snd: "boom", me: -11 }, { foe: "frieza" });

  fe("Frieza Final Beam", "Final form Frieza points a finger, smiling coldly.", 3, [
    { l: "Dodge!", p: 0.55, ok: { t: "I dodged his finger beam!", ki: 5 }, fail: { t: "The beam drilled into me!", snd: "kiblast", me: -13 } },
    { l: "Instant Transmission", n: { skill: "instant" }, k: 30, ok: { t: "I teleported behind him before he fired!", snd: "teleport", foe: -13, mastery: "instant" } },
    { l: "Block", ok: { t: "I blocked, but it burned through.", snd: "block", me: -7 } },
  ], { t: "Frieza's beam hit me clean.", snd: "kiblast", me: -13 }, { foe: "frieza-final" });

  fe("Gero Energy Trap", "Gero hides behind a barrier and waits to absorb my blast.", 4, [
    { l: "Don't use ki", ok: { t: "I went physical and denied him ki.", foe: -6 } },
    { l: "Trick shot", p: 0.6, ok: { t: "I bounced a blast off a rock and hit him!", snd: "kiblast", foe: -13 }, fail: { t: "He absorbed my trick shot.", snd: "kiblast", ki: -15, foe: 3 } },
    { l: "Pole strike", n: { skill: "pole_strike" }, k: 20, p: 0.75, ok: { t: "The pole hit him before he could absorb!", foe: -12, mastery: "pole_strike" }, fail: { t: "He grabbed the pole.", me: -6 } },
  ], { t: "He waited me out and zapped me.", me: -8 }, { foe: "gero" });

  fe("Buu Split", "Buu splits into pieces and surrounds me!", 4, [
    { l: "Spin attack", p: 0.55, ok: { t: "I spun and hit all the pieces!", foe: -14 }, fail: { t: "They all piled on me.", me: -11 } },
    { l: "Big blast", k: 25, p: 0.65, ok: { t: "One big blast scattered his pieces!", snd: "kiblast", foe: -13 }, fail: { t: "The pieces reformed too fast.", me: -7 } },
    { l: "Solar Flare", n: { skill: "solar_flare" }, k: 20, ok: { t: "The flash confused his pieces!", skip: 1, mastery: "solar_flare" } },
  ], { t: "The pieces dogpiled me.", me: -12 }, { foe: "buu" });

  // --- BOSS EVENTS (raditz) ---
  fe("Double Sunday!", "Raditz locks his fingers. Two purple beams are coming!", 3, [
    { l: "Dodge fast", p: 0.55, ok: { t: "I barely dodged the Double Sunday!", ki: 10 }, fail: { t: "The Double Sunday blasted me!", snd: "kiblast", me: -13 } },
    { l: "Block it", ok: { t: "I blocked, but it burned my arms.", snd: "block", me: -7 } },
    { l: "Kamehameha back", n: { skill: "kamehameha" }, k: 40, p: 0.6, ok: { t: "My Kamehameha pushed through his beams!", snd: "kamehameha", foe: -16, mastery: "kamehameha" }, fail: { t: "His Double Sunday won the clash.", me: -10 } },
  ], { t: "Double Sunday hit me dead on.", me: -14 }, { foe: "raditz" });

  fe("Raditz Taunt", "Raditz laughs. 'Is this the best Earth has?'", 4, [
    { l: "Shut him up", p: 0.65, ok: { t: "I punched that smirk off his face.", foe: -12 }, fail: { t: "He caught my punch and laughed harder.", me: -8 } },
    { l: "Stay calm", ok: { t: "I ignored him and saved my energy.", ki: 15 } },
  ], { t: "His taunt got in my head.", me: -5 }, { foe: "raditz" });

  fe("Raditz Grabs Me", "Raditz grabs me by the armor. His grip is crushing!", 3, [
    { l: "Headbutt him", p: 0.6, ok: { t: "My headbutt made him let go!", foe: -10 }, fail: { t: "He squeezed harder before throwing me.", me: -11 } },
    { l: "Blast at point blank", k: 20, p: 0.7, ok: { t: "The blast forced him to release me.", snd: "kiblast", foe: -11 }, fail: { t: "The blast was too weak.", snd: "kiblast", me: -8 } },
    { l: "Solar Flare", n: { skill: "solar_flare" }, k: 20, ok: { t: "The flash made him drop me!", skip: 1, mastery: "solar_flare" } },
  ], { t: "He threw me into the ground.", me: -12 }, { foe: "raditz" });

  fe("Raditz Scout Reading", "Raditz checks his scouter. 'Your power level is rising?!'", 4, [
    { l: "Rush him", p: 0.7, ok: { t: "I hit him before he could react.", foe: -13 }, fail: { t: "He was ready and kicked me away.", me: -7 } },
    { l: "Power up more", ok: { t: "I let my ki rise. He looked nervous.", ki: 25, foe: -2 } },
  ], { t: "He smirked and fired a blast.", snd: "kiblast", me: -8 }, { foe: "raditz" });

  // --- BOSS EVENTS (nappa) ---
  fe("Nappa Rampage", "Nappa charges like a wild beast, smashing everything!", 4, [
    { l: "Sidestep and counter", p: 0.6, ok: { t: "I dodged his charge and hit his back.", foe: -14 }, fail: { t: "He ran right through me.", me: -12 } },
    { l: "Meet him head on", p: 0.45, ok: { t: "I stopped him cold with a heavy punch!", foe: -16 }, fail: { t: "Bad idea. He flattened me.", me: -14 } },
    { l: "Blast his feet", k: 15, p: 0.75, ok: { t: "He tripped over the blast!", snd: "kiblast", foe: -9, skip: 1 }, fail: { t: "He jumped over it.", me: -6 } },
  ], { t: "Nappa's charge crushed me.", me: -13 }, { foe: "nappa" });

  fe("Nappa Mouth Blast", "Nappa opens his mouth. A huge blast is building!", 3, [
    { l: "Dodge to the side", p: 0.6, ok: { t: "I dodged the mouth blast just in time!", ki: 5 }, fail: { t: "The blast caught my side.", snd: "kiblast", me: -12 } },
    { l: "Kienzan through it", n: { skill: "kienzan" }, k: 60, p: 0.5, ok: { t: "My Kienzan cut through his blast!", snd: "kienzan", foe: -18, mastery: "kienzan" }, fail: { t: "The blast swallowed my disc.", me: -10 } },
    { l: "Raise guard", ok: { t: "I guarded, but the blast was heavy.", snd: "block", me: -7 } },
  ], { t: "The mouth blast hit me full force.", snd: "kiblast", me: -14 }, { foe: "nappa" });

  fe("Nappa Ground Smash", "Nappa raises two fingers. He's going to blow up the ground!", 4, [
    { l: "Fly up fast", k: 10, ok: { t: "I flew up before the ground exploded.", snd: "boom", ki: 0 } },
    { l: "Grab him", p: 0.5, ok: { t: "I grabbed his arm and messed up the attack!", foe: -12, skip: 1 }, fail: { t: "He shook me off and the blast hit us both.", snd: "kiblast", me: -10, foe: -4 } },
  ], { t: "The ground exploded under me.", snd: "boom", me: -13 }, { foe: "nappa" });

  fe("Nappa Laughs", "Nappa underestimates me. He's not even guarding.", 3, [
    { l: "Full power strike", p: 0.7, ok: { t: "I hammered his unguarded face!", snd: "block", foe: -15 }, fail: { t: "He tanked it like nothing.", me: -6 } },
    { l: "Galick Gun", n: { skill: "galick" }, k: 50, p: 0.75, ok: { t: "The Galick Gun caught him off guard!", snd: "galick", foe: -18, mastery: "galick" }, fail: { t: "He saw it coming and swatted it.", me: -7 } },
    { l: "Charge ki", ok: { t: "I used his arrogance to charge up.", ki: 20 } },
  ], { t: "He noticed me and punched.", me: -7 }, { foe: "nappa" });

  // --- BOSS EVENTS (vegeta) ---
  fe("Vegeta's Pride", "Vegeta smirks. 'A low-class fighter can't touch me.'", 4, [
    { l: "Prove him wrong", p: 0.6, ok: { t: "I smashed his pride with a clean hit!", foe: -14 }, fail: { t: "He made me eat those words.", me: -10 } },
    { l: "Stay focused", ok: { t: "I ignored the trash talk and breathed.", ki: 15 } },
    { l: "Death Beam surprise", n: { skill: "death_beam" }, k: 45, p: 0.65, ok: { t: "My Death Beam caught his arrogant face!", snd: "deathbeam", foe: -16, mastery: "death_beam" }, fail: { t: "He dodged and laughed.", me: -5 } },
  ], { t: "He punished my hesitation.", me: -8 }, { foe: "vegeta" });

  fe("Galick Gun!", "Vegeta cups his hands. 'GALICK GUN... FIRE!'", 3, [
    { l: "Dodge!", p: 0.55, ok: { t: "I barely escaped the purple blast!", ki: 5 }, fail: { t: "The Galick Gun tore through me!", snd: "galick", me: -14 } },
    { l: "Kamehameha clash", n: { skill: "kamehameha" }, k: 40, p: 0.55, ok: { t: "My Kamehameha pushed his Galick Gun back!", snd: "kamehameha", foe: -18, mastery: "kamehameha" }, fail: { t: "His Galick Gun overpowered me.", snd: "galick", me: -12 } },
    { l: "Block with all I have", ok: { t: "I blocked, but it wrecked my arms.", snd: "block", me: -8 } },
  ], { t: "Galick Gun hit me head on.", snd: "galick", me: -14 }, { foe: "vegeta" });

  fe("Vegeta's Dirty Trick", "Vegeta throws dirt in my eyes and rushes in!", 3, [
    { l: "Sense his ki", n: { skill: "ki_sense" }, ok: { t: "I sensed him through the dirt and countered!", foe: -13, mastery: "ki_sense" } },
    { l: "Swing wildly", p: 0.4, ok: { t: "A wild swing actually connected!", foe: -11 }, fail: { t: "I hit air and he hit me.", me: -11 } },
    { l: "Jump back", ok: { t: "I jumped back, but he grazed me.", me: -4 } },
  ], { t: "He cheap-shotted me while I was blind.", snd: "kiblast", me: -12 }, { foe: "vegeta" });

  fe("Saiyan Prince Fury", "Vegeta's aura explodes. He's done playing around.", 4, [
    { l: "Match his power", p: 0.5, ok: { t: "I met his fury with my own!", foe: -15, ki: -10 }, fail: { t: "His power was too much.", me: -12 } },
    { l: "Use Solar Flare", n: { skill: "solar_flare" }, k: 20, ok: { t: "The flash bought me a precious second!", skip: 1, mastery: "solar_flare" } },
    { l: "Defend and wait", ok: { t: "I weathered his rage carefully.", me: -5 } },
  ], { t: "Vegeta's fury slammed into me.", snd: "ko", me: -11 }, { foe: "vegeta" });

  // --- BOSS EVENTS (ginyu) ---
  fe("Ginyu Pose", "Ginyu stops to strike a ridiculous pose. He's wide open!", 4, [
    { l: "Attack during pose", p: 0.75, ok: { t: "I punched him mid-pose!", foe: -14 }, fail: { t: "It was a trap! He countered fast.", me: -9 } },
    { l: "Charge a big attack", ok: { t: "I used the pose time to charge ki.", snd: "kicharge", ki: 25 } },
    { l: "Masenko!", n: { skill: "masenko" }, k: 35, p: 0.8, ok: { t: "Masenko hit him right in the pose!", snd: "masenko", foe: -16, mastery: "masenko" }, fail: { t: "He dodged, still posing somehow.", me: -4 } },
  ], { t: "He finished posing and kicked me.", me: -7 }, { foe: "ginyu" });

  fe("Body Change!", "Ginyu yells 'CHANGE NOW!' and a strange beam shoots out!", 3, [
    { l: "Dodge the beam!", p: 0.55, ok: { t: "I dodged the Body Change beam!", foe: -8 }, fail: { t: "It grazed me! I felt weird.", me: -10, ki: -15 } },
    { l: "Throw something in the way", p: 0.65, ok: { t: "I threw a rock in the beam's path!", snd: "kiblast", skip: 1 }, fail: { t: "The rock wasn't enough.", me: -9 } },
    { l: "Instant Transmission", n: { skill: "instant" }, k: 30, ok: { t: "I teleported out of the beam's path!", snd: "teleport", mastery: "instant" } },
  ], { t: "The weird beam hit me. I feel awful.", snd: "kiblast", me: -12, ki: -20 }, { foe: "ginyu" });

  fe("Ginyu Force Style", "Ginyu uses weird Ginyu Force fighting moves.", 4, [
    { l: "Fight weird back", p: 0.55, ok: { t: "My weird style confused him too!", foe: -12 }, fail: { t: "His moves were actually effective.", me: -9 } },
    { l: "Keep it simple", ok: { t: "I stuck to basics and stayed safe.", me: -2 } },
    { l: "Scan his pattern", n: { skill: "scan" }, ok: { t: "I scanned his moves and found the pattern.", foe: -11, mastery: "scan" } },
  ], { t: "His weird combo caught me off guard.", snd: "block", me: -8 }, { foe: "ginyu" });

  fe("Ginyu Power Up", "Ginyu screams and his purple aura flares up.", 4, [
    { l: "Attack now", p: 0.6, ok: { t: "I hit him before his power peaked!", foe: -13 }, fail: { t: "He powered up and swatted me away.", me: -10 } },
    { l: "Power up too", ok: { t: "I raised my ki to match him.", ki: 20 } },
  ], { t: "His powered-up punch hit hard.", me: -11 }, { foe: "ginyu" });

  // --- BOSS EVENTS (frieza) ---
  fe("Frieza's Death Beam", "Frieza points one finger at me with a cruel smile.", 3, [
    { l: "Dodge it!", p: 0.6, ok: { t: "I dodged the Death Beam by inches!", ki: 5 }, fail: { t: "The Death Beam pierced my shoulder!", snd: "deathbeam", me: -13 } },
    { l: "Death Beam clash", n: { skill: "death_beam" }, k: 45, p: 0.55, ok: { t: "My Death Beam met his and pushed through!", snd: "deathbeam", foe: -17, mastery: "death_beam" }, fail: { t: "His beam was faster and stronger.", me: -11 } },
    { l: "Block", ok: { t: "I blocked, but it drilled into my guard.", snd: "block", me: -6 } },
  ], { t: "Frieza's Death Beam hit me clean.", snd: "deathbeam", me: -13 }, { foe: "frieza" });

  fe("Frieza's Tail Whip", "Frieza's tail snaps toward me like a whip!", 3, [
    { l: "Catch the tail", p: 0.45, ok: { t: "I caught his tail and slammed him!", snd: "ko", foe: -14 }, fail: { t: "The tail wrapped around me and threw me.", me: -11 } },
    { l: "Jump over it", p: 0.7, ok: { t: "I jumped the tail and kicked his face.", foe: -10 }, fail: { t: "The tail clipped my ankle.", me: -8 } },
    { l: "Guard", ok: { t: "I blocked the tail, but it hurt.", snd: "block", me: -5 } },
  ], { t: "His tail smacked me across the field.", me: -10 }, { foe: "frieza" });

  fe("Frieza's Arrogance", "Frieza laughs. 'You monkeys never learn.'", 4, [
    { l: "Make him pay", p: 0.6, ok: { t: "I hit him hard for that insult!", foe: -13 }, fail: { t: "He punished my anger easily.", me: -9 } },
    { l: "Stay cold", ok: { t: "I kept my cool and focused my ki.", snd: "kicharge", ki: 20 } },
    { l: "Kamehameha", n: { skill: "kamehameha" }, k: 40, p: 0.65, ok: { t: "My Kamehameha wiped the smile off him!", snd: "kamehameha", foe: -16, mastery: "kamehameha" }, fail: { t: "He deflected it like it was nothing.", me: -6 } },
  ], { t: "He blasted me while I listened to him talk.", snd: "kiblast", me: -8 }, { foe: "frieza" });

  fe("Death Ball Rising", "Frieza lifts one finger. A dark ball of energy grows above him.", 4, [
    { l: "Attack before it's ready", p: 0.55, ok: { t: "I disrupted the Death Ball early!", foe: -15, skip: 1 }, fail: { t: "He kicked me away and kept charging.", me: -11 } },
    { l: "Instant Transmission behind", n: { skill: "instant" }, k: 30, ok: { t: "I teleported behind him and interrupted it!", snd: "teleport", foe: -12, mastery: "instant" } },
    { l: "Brace for it", ok: { t: "I braced myself. The impact was rough.", snd: "block", me: -7 } },
  ], { t: "The Death Ball exploded near me.", snd: "boom", me: -13 }, { foe: "frieza" });

  // --- BOSS EVENTS (frieza-final) ---
  fe("Final Form Rush", "Frieza in his final form vanishes and appears in front of me!", 3, [
    { l: "Block fast", ok: { t: "I blocked, but his speed was insane.", snd: "block", me: -7 } },
    { l: "Counter punch", p: 0.45, ok: { t: "I caught him with a miracle counter!", foe: -15 }, fail: { t: "He was too fast. I got wrecked.", me: -13 } },
    { l: "Instant Transmission", n: { skill: "instant" }, k: 30, ok: { t: "I teleported away at the last second!", snd: "teleport", mastery: "instant" } },
  ], { t: "He punched me before I could blink.", me: -14 }, { foe: "frieza-final" });

  fe("Frieza's Death Beam Barrage", "Frieza fires Death Beams from all his fingers!", 4, [
    { l: "Zigzag dodge", p: 0.5, ok: { t: "I weaved through the barrage!", ki: 10 }, fail: { t: "Three beams hit me!", snd: "kiblast", me: -13 } },
    { l: "Solar Flare", n: { skill: "solar_flare" }, k: 20, ok: { t: "The flash messed up his aim!", skip: 1, mastery: "solar_flare" } },
    { l: "Hide behind debris", ok: { t: "Debris shielded me, but some got through.", snd: "boom", me: -5 } },
  ], { t: "The barrage stitched across my body.", me: -14 }, { foe: "frieza-final" });

  fe("Planet Death Ball", "Frieza raises a massive Death Ball. The whole ground shakes.", 4, [
    { l: "Push it back", p: 0.4, ok: { t: "I pushed the Death Ball back! Unbelievable!", foe: -20, ki: -20 }, fail: { t: "It was too heavy. I got crushed.", me: -14 } },
    { l: "Kamehameha clash", n: { skill: "kamehameha" }, k: 40, p: 0.5, ok: { t: "My Kamehameha held the Death Ball back!", snd: "kamehameha", foe: -16, mastery: "kamehameha" }, fail: { t: "The Death Ball swallowed my beam.", me: -13 } },
    { l: "Dodge and survive", ok: { t: "I dodged the worst of it.", me: -6 } },
  ], { t: "The Death Ball blast threw me like a ragdoll.", snd: "kiblast", me: -14 }, { foe: "frieza-final" });

  fe("Frieza 100 Percent", "Frieza bulks up. 'I'll use 100% of my power!'", 4, [
    { l: "Hit him while he powers up", p: 0.6, ok: { t: "I landed hits while he was busy flexing!", foe: -14 }, fail: { t: "He finished powering up and smashed me.", me: -12 } },
    { l: "Charge my own ki", ok: { t: "I charged up too. This is it.", ki: 30 } },
  ], { t: "His powered-up punch sent me flying.", snd: "ko", me: -12 }, { foe: "frieza-final" });

  // --- BOSS EVENTS (gero) ---
  fe("Gero Ki Absorb", "Gero reaches out with his palm. He wants my ki!", 3, [
    { l: "Slap his hand away", p: 0.65, ok: { t: "I knocked his hand away before he drained me.", snd: "ko", foe: -9 }, fail: { t: "He grabbed my wrist and drained ki.", me: -6, ki: -25 } },
    { l: "Hit him hard", p: 0.6, ok: { t: "I punched him in the face!", foe: -12 }, fail: { t: "He absorbed the impact and my ki.", ki: -20, me: -4 } },
    { l: "Jump back", ok: { t: "I got away, but he smiled.", ki: -5 } },
  ], { t: "He touched me and drained my ki.", ki: -30, me: -5 }, { foe: "gero" });

  fe("Android Trick", "Gero fires eye lasers from behind a rock!", 3, [
    { l: "Dodge the lasers", p: 0.7, ok: { t: "I dodged the eye lasers cleanly.", ki: 5 }, fail: { t: "The lasers burned my arm.", me: -9 } },
    { l: "Destroy the rock", k: 15, p: 0.75, ok: { t: "I blew up his cover!", foe: -10 }, fail: { t: "The rock exploded, but he was gone.", snd: "boom", me: -4 } },
    { l: "Sense his ki", n: { skill: "ki_sense" }, ok: { t: "Wait... no ki. I read his movement instead.", foe: -8, mastery: "ki_sense" } },
  ], { t: "The eye lasers caught me off guard.", snd: "block", me: -10 }, { foe: "gero" });

  fe("Gero's Lab Trap", "Gero lures me near a broken lab machine. It could explode.", 4, [
    { l: "Kick him into it", p: 0.6, ok: { t: "I kicked Gero into the machine. Boom!", foe: -16 }, fail: { t: "He dodged and I got hit by sparks.", me: -8 } },
    { l: "Fight away from it", ok: { t: "I pulled the fight to open ground.", ki: 10 } },
  ], { t: "The machine sparked and shocked me.", me: -9 }, { foe: "gero" });

  fe("Gero Stalls", "Gero is stalling for time. He keeps backing away.", 4, [
    { l: "Chase him down", p: 0.65, ok: { t: "I caught him and landed a combo.", foe: -13 }, fail: { t: "He led me into a trap.", me: -10 } },
    { l: "Kienzan", n: { skill: "kienzan" }, k: 60, p: 0.55, ok: { t: "The Kienzan clipped him as he ran!", foe: -17, mastery: "kienzan" }, fail: { t: "He dodged and I wasted ki.", ki: -10 } },
    { l: "Let him run", ok: { t: "I let him go and recovered my breath.", ki: 20 } },
  ], { t: "He got away and came back with a cheap shot.", snd: "kiblast", me: -8 }, { foe: "gero" });

  // --- BOSS EVENTS (cell) ---
  fe("Cell Regenerates", "Cell smiles as his arm grows back. 'You can't kill me.'", 4, [
    { l: "Blast him again", k: 25, p: 0.6, ok: { t: "I blasted the regenerating spot hard!", snd: "kiblast", foe: -14 }, fail: { t: "He regenerated through it.", foe: 4, me: -5 } },
    { l: "Go for the head", p: 0.5, ok: { t: "A heavy hit to the head stunned him!", foe: -15, skip: 1 }, fail: { t: "He blocked and countered.", snd: "block", me: -9 } },
    { l: "Charge ki", ok: { t: "I charged ki while he healed.", ki: 20, foe: 3 } },
  ], { t: "He fully regenerated and smirked.", foe: 6 }, { foe: "cell" });

  fe("Cell's Kamehameha", "Cell copies the stance perfectly. 'Kame... hame...'", 3, [
    { l: "Dodge!", p: 0.55, ok: { t: "I dodged Cell's Kamehameha!", ki: 5 }, fail: { t: "Cell's Kamehameha blasted me!", snd: "kamehameha", me: -13 } },
    { l: "Kamehameha clash", n: { skill: "kamehameha" }, k: 40, p: 0.6, ok: { t: "My Kamehameha beat his copy!", snd: "kamehameha", foe: -17, mastery: "kamehameha" }, fail: { t: "His beam was terrifyingly strong.", me: -11 } },
    { l: "Block", ok: { t: "I blocked, but it hurt bad.", snd: "block", me: -7 } },
  ], { t: "The Kamehameha hit me dead center.", snd: "kamehameha", me: -14 }, { foe: "cell" });

  fe("Cell's Tail", "Cell's tail stabs toward me, trying to absorb me!", 3, [
    { l: "Cut the distance", p: 0.55, ok: { t: "I dodged the tail and punched his gut!", foe: -13 }, fail: { t: "The tail grazed me and drained energy.", me: -8, ki: -20 } },
    { l: "Kienzan the tail", n: { skill: "kienzan" }, k: 60, p: 0.6, ok: { t: "My Kienzan nearly clipped his tail! He panicked.", snd: "kienzan", foe: -15, skip: 1, mastery: "kienzan" }, fail: { t: "He pulled the tail back in time.", ki: -10 } },
    { l: "Jump back", ok: { t: "I got away from the tail.", me: -2 } },
  ], { t: "The tail stabbed my arm. I feel weak.", me: -9, ki: -20 }, { foe: "cell" });

  fe("Perfect Cell Games", "Cell bows mockingly. 'Let me show you perfection.'", 4, [
    { l: "Attack his ego", p: 0.6, ok: { t: "I hit him mid-bow. Not so perfect!", foe: -13 }, fail: { t: "He vanished and kicked me from behind.", snd: "teleport", me: -10 } },
    { l: "Stay calm", ok: { t: "I didn't fall for it and kept my guard.", snd: "block", ki: 15 } },
    { l: "Spirit Bomb", n: { skill: "spirit_bomb" }, k: 100, p: 0.55, ok: { t: "The Spirit Bomb hit Cell hard!", snd: "spiritbomb", foe: -22, mastery: "spirit_bomb" }, fail: { t: "Cell laughed and knocked me down.", snd: "ko", me: -12 } },
  ], { t: "He appeared behind me and elbowed me.", snd: "teleport", me: -9 }, { foe: "cell" });

  // --- BOSS EVENTS (buu) ---
  fe("Buu Stretches", "Buu stretches his arm across the whole arena at me!", 3, [
    { l: "Dodge the stretch", p: 0.65, ok: { t: "I ducked under his stretchy arm!", foe: -8 }, fail: { t: "His arm wrapped around me and slammed me.", snd: "ko", me: -11 } },
    { l: "Blast the arm", k: 20, p: 0.7, ok: { t: "I blasted his arm back!", snd: "kiblast", foe: -10 }, fail: { t: "He absorbed the blast and kept coming.", snd: "kiblast", me: -8 } },
    { l: "Kienzan slice", n: { skill: "kienzan" }, k: 60, p: 0.6, ok: { t: "I sliced through his stretchy arm!", snd: "kienzan", foe: -15, mastery: "kienzan" }, fail: { t: "He pulled back before the disc hit.", ki: -10 } },
  ], { t: "His stretchy punch hit me from nowhere.", me: -10 }, { foe: "buu" });

  fe("Buu Candy Beam", "Buu points his antenna. 'I'll turn you into chocolate!'", 4, [
    { l: "Dodge the beam", p: 0.55, ok: { t: "I dodged the candy beam!", ki: 5 }, fail: { t: "It grazed me. My arm feels weird!", me: -10, ki: -10 } },
    { l: "Solar Flare", n: { skill: "solar_flare" }, k: 20, ok: { t: "The flash ruined his candy beam aim!", skip: 1, mastery: "solar_flare" } },
    { l: "Rush him", p: 0.6, ok: { t: "I rushed in and punched him hard!", foe: -12 }, fail: { t: "He almost turned me into candy!", me: -11 } },
  ], { t: "The candy beam grazed me. That was close.", snd: "kiblast", me: -9, ki: -10 }, { foe: "buu" });

  fe("Buu Regenerates", "I blew a hole in Buu, but he's laughing and healing!", 4, [
    { l: "Keep blasting", k: 25, p: 0.55, ok: { t: "I blasted him faster than he could heal!", snd: "kiblast", foe: -14 }, fail: { t: "He healed right through my blasts.", snd: "kiblast", foe: 4 } },
    { l: "Charge a big move", ok: { t: "I charged ki while he regenerated.", ki: 25, foe: 5 } },
    { l: "Spirit Bomb", n: { skill: "spirit_bomb" }, k: 100, p: 0.6, ok: { t: "The Spirit Bomb tore through his healing!", snd: "spiritbomb", foe: -21, mastery: "spirit_bomb" }, fail: { t: "He regenerated and laughed at me.", me: -9, foe: 3 } },
  ], { t: "Buu fully healed and kicked me.", me: -8, foe: 6 }, { foe: "buu" });

  fe("Buu's Angry Scream", "Buu gets angry and screams. The ground cracks around us!", 3, [
    { l: "Stand my ground", p: 0.5, ok: { t: "I stood firm and punched through his scream!", foe: -13 }, fail: { t: "The shockwave knocked me down.", snd: "ko", me: -11 } },
    { l: "Guard up", ok: { t: "I guarded through the shockwave.", snd: "block", me: -5 } },
    { l: "Instant escape", n: { skill: "instant" }, k: 30, ok: { t: "I teleported above the shockwave!", snd: "teleport", foe: -7, mastery: "instant" } },
  ], { t: "The scream shockwave blasted me away.", snd: "kiblast", me: -12 }, { foe: "buu" });

  // --- RACE EVENTS (saiyan) ---
  fe("Saiyan Pride Surge", "My Saiyan blood boils. I refuse to fall here.", 4, [
    { l: "Power through", p: 0.55, ok: { t: "My Saiyan pride fueled a brutal hit!", foe: -15, ki: -5 }, fail: { t: "I got reckless and took a hit.", me: -10 } },
    { l: "Calm my rage", ok: { t: "I controlled my pride and focused.", ki: 15 } },
  ], { t: "My anger made me sloppy.", me: -8 }, { race: "saiyan" });

  fe("Zenkai Spark", "Pain flashes through me, but my Saiyan body feels stronger.", 4, [
    { l: "Push the limit", p: 0.6, ok: { t: "The pain turned into power!", foe: -14, g: 0.01 }, fail: { t: "I pushed too far and collapsed a bit.", snd: "boom", me: -10 } },
    { l: "Recover carefully", ok: { t: "I steadied myself and breathed.", me: 5, ki: 10 } },
  ], { t: "I lost the spark and got hit.", me: -7 }, { race: "saiyan" });

  fe("Saiyan Instinct", "A wild Saiyan instinct tells me where {foe} will strike.", 3, [
    { l: "Trust the instinct", p: 0.7, ok: { t: "My instinct was right! Clean counter.", foe: -13 }, fail: { t: "Wrong read. He got me.", me: -9 } },
    { l: "Fight by the book", ok: { t: "I stayed technical and safe.", me: -2 } },
  ], { t: "I hesitated and lost the read.", me: -7 }, { race: "saiyan" });

  fe("Tail Balance", "I use my Saiyan tail to balance and spin into an attack.", 4, [
    { l: "Tail spin strike", p: 0.65, ok: { t: "The tail spin caught him off guard!", snd: "block", foe: -12 }, fail: { t: "He grabbed my tail! Bad move.", me: -11 } },
    { l: "Normal kick", p: 0.7, ok: { t: "A solid kick landed.", foe: -9 }, fail: { t: "He blocked my kick.", snd: "block", me: -5 } },
    { l: "Back off", ok: { t: "I kept my distance.", ki: 10 } },
  ], { t: "{foe} used my pause to attack.", me: -7 }, { race: "saiyan" });

  fe("Saiyan Battle Hunger", "The fight makes me grin. I want more.", 3, [
    { l: "Go all in", p: 0.5, ok: { t: "I went wild and smashed him!", foe: -16, ki: -10 }, fail: { t: "Too wild. He punished me.", me: -11 } },
    { l: "Control the hunger", ok: { t: "I smiled, but kept control.", ki: 15 } },
  ], { t: "I got caught daydreaming about battle.", me: -8 }, { race: "saiyan" });

  // --- RACE EVENTS (human) ---
  fe("Human Ingenuity", "I'm not the strongest, but I can outsmart {foe}.", 4, [
    { l: "Use a trick", p: 0.65, ok: { t: "My trick worked! He fell for it.", foe: -13 }, fail: { t: "He saw right through my trick.", me: -8 } },
    { l: "Play safe", ok: { t: "I stayed smart and guarded.", snd: "block", ki: 10 } },
    { l: "Solar Flare trick", n: { skill: "solar_flare" }, k: 20, ok: { t: "A classic human trick! Solar Flare!", snd: "solarflare", skip: 1, mastery: "solar_flare" } },
  ], { t: "I overthought it and got hit.", me: -7 }, { race: "human" });

  fe("Desperate Human Spirit", "I'm human. I don't give up. Not ever.", 4, [
    { l: "Push past limits", p: 0.55, ok: { t: "My spirit exploded into a strong hit!", snd: "boom", foe: -14, me: -2 }, fail: { t: "My body couldn't keep up.", me: -10 } },
    { l: "Fight smart", ok: { t: "I fought carefully and saved energy.", ki: 15 } },
  ], { t: "My doubt cost me a hit.", me: -8 }, { race: "human" });

  fe("Human Combo Plan", "I see a combo pattern. Three hits, then dodge.", 3, [
    { l: "Execute the plan", p: 0.7, ok: { t: "The combo landed perfectly!", foe: -12 }, fail: { t: "I messed up the second hit.", me: -8 } },
    { l: "Just punch once", ok: { t: "A simple punch kept me safe.", foe: -5 } },
  ], { t: "I froze mid-plan and got hit.", me: -7 }, { race: "human" });

  fe("Earthling Grit", "Blood in my mouth, but I'm still standing.", 4, [
    { l: "Spit and fight", p: 0.6, ok: { t: "I fought back with pure grit!", foe: -11 }, fail: { t: "I was too hurt to hit hard.", me: -9 } },
    { l: "Take a breath", ok: { t: "I breathed and steadied my hands.", me: 4, ki: 10 } },
  ], { t: "{foe} took advantage of my pain.", me: -9 }, { race: "human" });

  fe("Human Tool Use", "I spot a loose metal bar on the ground.", 4, [
    { l: "Throw it as a distraction", p: 0.75, ok: { t: "The bar distracted him. I landed a hit!", foe: -10 }, fail: { t: "He didn't care about the bar.", me: -6 } },
    { l: "Ignore it", ok: { t: "I stayed focused on the fight.", ki: 10 } },
  ], { t: "I looked at the bar too long.", me: -7 }, { race: "human" });

  // --- RACE EVENTS (namek) ---
  fe("Namekian Stretch", "I stretch my arm far to catch {foe} off guard.", 4, [
    { l: "Stretch punch", p: 0.7, ok: { t: "My stretched arm smacked him!", foe: -13 }, fail: { t: "He dodged my long arm.", me: -6 } },
    { l: "Pull back and guard", ok: { t: "I pulled back and defended.", me: -2 } },
  ], { t: "He grabbed my stretched arm and yanked.", me: -9 }, { race: "namek" });

  fe("Namekian Regeneration", "My Namekian body can heal. I focus for a second.", 5, [
    { l: "Regenerate now", ok: { t: "My wounds closed up a bit.", me: 8, ki: -5 } },
    { l: "Attack while healing", p: 0.5, ok: { t: "I healed and hit him at the same time!", me: 4, foe: -10 }, fail: { t: "Trying both got me hurt.", me: -9 } },
  ], { t: "{foe} interrupted my focus.", me: -7 }, { race: "namek" });

  fe("Namekian Hearing", "I hear {foe}'s muscles tense. He's about to move.", 3, [
    { l: "Counter early", p: 0.7, ok: { t: "I read the sound and countered perfectly!", foe: -12 }, fail: { t: "I misread it and got hit.", me: -8 } },
    { l: "Block", ok: { t: "I blocked the incoming hit.", snd: "block", me: -3 } },
  ], { t: "He moved before I could react.", me: -8 }, { race: "namek" });

  fe("Namekian Focus", "I calm my mind like the Namekian elders taught me.", 4, [
    { l: "Meditate mid-fight", p: 0.55, ok: { t: "My calm mind found an opening!", foe: -11, ki: 15 }, fail: { t: "Meditating in a fight was dumb.", me: -10 } },
    { l: "Stay alert", ok: { t: "I stayed alert and steady.", ki: 10 } },
  ], { t: "My calm broke when he punched me.", me: -8 }, { race: "namek" });

  fe("Namekian Arm Grab", "I stretch both arms to grab {foe} and hold him.", 4, [
    { l: "Grab and slam", p: 0.6, ok: { t: "I grabbed him and slammed him down!", snd: "ko", foe: -14 }, fail: { t: "He was too strong and broke free.", me: -8 } },
    { l: "Grab and blast", k: 20, p: 0.65, ok: { t: "I held him and blasted him point blank!", snd: "kiblast", foe: -15 }, fail: { t: "He broke free before the blast.", snd: "kiblast", me: -7 } },
    { l: "Don't risk it", ok: { t: "I kept my arms normal and guarded.", snd: "block", me: -2 } },
  ], { t: "He rushed in while I reached out.", me: -8 }, { race: "namek" });

  // --- RACE EVENTS (frost) ---
  fe("Frost Arrogance", "I look down at {foe}. This should be easy.", 4, [
    { l: "Crush him", p: 0.6, ok: { t: "I showed him true Frost Demon power!", foe: -15 }, fail: { t: "My arrogance left me open.", me: -10 } },
    { l: "Toy with him", ok: { t: "I held back and saved energy.", ki: 15 } },
  ], { t: "{foe} hit me while I was acting superior.", me: -8 }, { race: "frost" });

  fe("Tail Strike", "My tail snaps toward {foe} like a whip.", 3, [
    { l: "Tail whip attack", p: 0.7, ok: { t: "My tail cracked him hard!", foe: -13 }, fail: { t: "He caught my tail!", me: -9 } },
    { l: "Tail guard", ok: { t: "I used my tail to block his attack.", snd: "block", me: -3 } },
  ], { t: "I missed the timing and got hit.", me: -7 }, { race: "frost" });

  fe("Frost Transformation Tease", "I let a bit of my true power leak out. {foe} looks scared.", 4, [
    { l: "Press the fear", p: 0.65, ok: { t: "My power scared him into a mistake!", foe: -14 }, fail: { t: "He fought through the fear and hit me.", me: -9 } },
    { l: "Hold back power", ok: { t: "I kept my real power hidden.", ki: 20 } },
  ], { t: "The moment passed. {foe} steadied himself.", foe: 3 }, { race: "frost" });

  fe("Cold Blooded Counter", "I stay cold and wait for {foe} to make a mistake.", 4, [
    { l: "Wait for the opening", p: 0.7, ok: { t: "He slipped up. I made him pay.", foe: -14 }, fail: { t: "No opening came and he hit me.", me: -8 } },
    { l: "Attack now", p: 0.6, ok: { t: "A quick strike landed.", foe: -9 }, fail: { t: "He read my attack.", me: -7 } },
  ], { t: "My cold patience cost me.", me: -7 }, { race: "frost" });

  fe("Frost Demon Fury", "Enough games. I unleash a burst of Frost Demon rage.", 3, [
    { l: "Unleash fury", p: 0.55, ok: { t: "My fury crushed him!", foe: -16, ki: -10 }, fail: { t: "I burned ki and got countered.", me: -11, ki: -10 } },
    { l: "Stay elegant", ok: { t: "I kept my composure and guarded.", snd: "block", me: -2 } },
  ], { t: "{foe} struck while I was fuming.", me: -9 }, { race: "frost" });

  // --- GENERIC EVENTS ---
  fe("Ki Clash", "Our ki blasts collide in the middle, sparks flying everywhere.", 4, [
    { l: "Push harder", p: 0.55, ok: { t: "I overpowered the clash!", foe: -14, ki: -10 }, fail: { t: "The clash blew up in my face.", me: -10 } },
    { l: "Dodge the explosion", p: 0.7, ok: { t: "I dodged the blast wave.", ki: 5 }, fail: { t: "The explosion caught me.", snd: "boom", me: -8 } },
    { l: "Hold steady", ok: { t: "I held my ground and took the shock.", me: -4 } },
  ], { t: "The explosion knocked me back.", snd: "boom", me: -9 });

  fe("Dust Cloud", "A huge dust cloud covers the battlefield. I can't see {foe}.", 4, [
    { l: "Sense him out", n: { skill: "ki_sense" }, ok: { t: "I sensed him through the dust and struck.", foe: -12, mastery: "ki_sense" } },
    { l: "Blast the dust away", k: 15, p: 0.7, ok: { t: "My blast cleared the dust and hit him!", snd: "kiblast", foe: -10 }, fail: { t: "I cleared dust but missed him.", me: -4 } },
    { l: "Stand still and listen", ok: { t: "I waited carefully. Nothing happened.", ki: 5 } },
  ], { t: "{foe} hit me from inside the dust.", me: -9 });

  fe("Flying Debris", "Chunks of rock fly everywhere from the last blast.", 3, [
    { l: "Deflect them", p: 0.7, ok: { t: "I deflected the rocks back at {foe}.", foe: -9 }, fail: { t: "A rock smacked me in the face.", me: -7 } },
    { l: "Use them as cover", ok: { t: "I hid behind the debris for a moment.", snd: "boom", ki: 10 } },
  ], { t: "A rock hit me in the side.", me: -8 });

  fe("Crowd Cheering", "People are watching from far away. They're cheering my name!", 4, [
    { l: "Get fired up", p: 0.65, ok: { t: "The cheers pumped me up! Big hit!", foe: -13, ki: 10 }, fail: { t: "I got cocky and slipped up.", me: -8 } },
    { l: "Stay focused", ok: { t: "I nodded and kept my focus.", ki: 10 } },
  ], { t: "I waved to the crowd and got hit.", snd: "kiblast", me: -7 });

  fe("Sudden Rain", "Rain starts pouring, making the ground slippery.", 4, [
    { l: "Use the slip", p: 0.6, ok: { t: "I slid under {foe} and kicked him up!", foe: -12 }, fail: { t: "I slipped and fell instead.", me: -9 } },
    { l: "Fly above ground", k: 10, ok: { t: "I flew up where the rain didn't matter.", ki: 0 } },
    { l: "Fight carefully", ok: { t: "I moved carefully on the wet ground.", me: -2 } },
  ], { t: "I slipped at the worst time.", me: -8 });

  fe("Ki Overload", "My ki is surging out of control for a moment.", 3, [
    { l: "Release it as a blast", k: 20, p: 0.65, ok: { t: "I turned the overload into a blast!", snd: "kiblast", foe: -14 }, fail: { t: "The blast went wild and missed.", me: -5 } },
    { l: "Calm it down", ok: { t: "I calmed my ki and stabilized.", ki: 15 } },
  ], { t: "The ki burst hurt my own body.", me: -8, ki: -10 });

  fe("Cliff Edge", "{foe} backs me toward a cliff edge. One wrong step and I'm done.", 3, [
    { l: "Flip over him", p: 0.55, ok: { t: "I flipped over {foe} and swapped places!", foe: -10 }, fail: { t: "I slipped near the edge.", me: -11 } },
    { l: "Instant Transmission", n: { skill: "instant" }, k: 30, ok: { t: "I teleported to safe ground!", snd: "teleport", mastery: "instant" } },
    { l: "Stand firm", ok: { t: "I held my ground and guarded.", snd: "block", me: -4 } },
  ], { t: "{foe} pushed me off the edge. I barely climbed back.", me: -12 });

  fe("Power Struggle", "{foe} grabs my hands. We're locked in a raw strength test.", 4, [
    { l: "Push harder", p: 0.55, ok: { t: "I overpowered him and headbutted him!", foe: -13 }, fail: { t: "He was stronger and threw me down.", me: -10 } },
    { l: "Ki burst", k: 15, p: 0.7, ok: { t: "A ki burst broke the lock!", foe: -10 }, fail: { t: "My burst wasn't enough.", me: -6 } },
    { l: "Kick his knee", ok: { t: "A cheap kick freed me.", foe: -5 } },
  ], { t: "He won the struggle and slammed me.", snd: "ko", me: -11 });

  fe("Afterimage Trick", "{foe} moves so fast I see afterimages everywhere.", 4, [
    { l: "Track the real one", n: { skill: "ki_sense" }, ok: { t: "I found the real {foe} by his ki!", foe: -12, mastery: "ki_sense" } },
    { l: "Attack all of them", k: 20, p: 0.45, ok: { t: "I got lucky and hit the real one!", foe: -14 }, fail: { t: "I hit nothing but air.", me: -7, ki: -5 } },
    { l: "Wait for him", ok: { t: "I waited until the afterimages faded.", ki: 10 } },
  ], { t: "The real {foe} hit me from the side.", me: -10 });

  fe("Crater Trap", "I land in a crater. {foe} is above me with the high ground.", 4, [
    { l: "Fly up fast", k: 10, ok: { t: "I flew out of the crater.", snd: "boom", ki: 0 } },
    { l: "Blast from below", k: 20, p: 0.65, ok: { t: "My blast from below caught him!", snd: "kiblast", foe: -12 }, fail: { t: "He dodged and blasted me down.", snd: "kiblast", me: -9 } },
    { l: "Climb out", ok: { t: "I climbed out slowly, taking a small hit.", me: -4 } },
  ], { t: "{foe} blasted me while I was in the crater.", snd: "boom", me: -11 });

  fe("Old Wound", "An old wound flares up mid-fight. Sharp pain!", 3, [
    { l: "Fight through it", p: 0.55, ok: { t: "I ignored the pain and landed a hit!", foe: -11 }, fail: { t: "The pain made me flinch.", me: -10 } },
    { l: "Regenerate", n: { skill: "regen" }, ok: { t: "I regenerated the wound quickly.", me: 8, mastery: "regen" } },
    { l: "Guard up", ok: { t: "I protected myself while the pain passed.", me: -3 } },
  ], { t: "The pain doubled me over.", me: -9 });

  fe("Nearby Explosion", "A ki blast hits the ground nearby and throws dirt everywhere.", 3, [
    { l: "Use the smoke", p: 0.65, ok: { t: "I used the smoke to sneak in a hit.", foe: -11 }, fail: { t: "He saw me through the smoke.", me: -8 } },
    { l: "Jump clear", p: 0.75, ok: { t: "I jumped to clear ground safely.", ki: 5 }, fail: { t: "The shockwave knocked me around.", snd: "ko", me: -7 } },
    { l: "Brace", ok: { t: "I braced through the explosion.", snd: "boom", me: -4 } },
  ], { t: "The explosion threw me into a rock.", snd: "boom", me: -10 });

  fe("Ally Shout", "A friend yells from far away: 'Behind you!'", 3, [
    { l: "Trust and dodge", p: 0.7, ok: { t: "I dodged just in time! Thanks, friend!", foe: -7 }, fail: { t: "I dodged the wrong way.", me: -9 } },
    { l: "Scan the area", n: { skill: "scan" }, ok: { t: "I scanned fast and caught {foe} sneaking up.", foe: -11, mastery: "scan" } },
    { l: "Spin and block", ok: { t: "I turned and blocked the attack.", snd: "block", me: -4 } },
  ], { t: "I was too slow. {foe} hit me from behind.", me: -11 });

  fe("Broken Ground", "The ground beneath us is crumbling into a pit.", 4, [
    { l: "Jump to solid ground", p: 0.7, ok: { t: "I made it to solid ground.", ki: 5 }, fail: { t: "I slipped on the crumbling edge.", me: -8 } },
    { l: "Fly up", k: 10, ok: { t: "I flew above the crumbling ground.", snd: "boom", ki: 0 } },
    { l: "Push {foe} off balance", p: 0.5, ok: { t: "I shoved him while the ground broke!", foe: -12 }, fail: { t: "We both stumbled badly.", me: -9 } },
  ], { t: "The ground gave out under me.", me: -10 });

  fe("Final Exchange", "{foe} and I both charge at the same time. One hit decides this moment.", 3, [
    { l: "All-out punch", p: 0.55, ok: { t: "My punch landed first! Huge hit!", foe: -16 }, fail: { t: "His punch landed first.", me: -12 } },
    { l: "Dodge and counter", p: 0.65, ok: { t: "I dodged his charge and countered.", foe: -12 }, fail: { t: "I dodged into his elbow.", me: -9 } },
    { l: "Guard", ok: { t: "We clashed and I guarded through it.", snd: "block", me: -5 } },
  ], { t: "We collided and I came out worse.", me: -10 });

  window.FL_DBZ_FIGHT_EVENTS = E;
})();
