/*
 * [mod] Dragon Ball Z - eventos DENTRO de la pelea, ATAQUES y CONTRAGOLPES.
 *
 *   fe(titulo, texto, segundos, opciones, tardio, requisitos)
 *
 * texto/resultados pueden usar {foe} (nombre del rival).
 * opciones: [{ l: "boton", n:{skill:"id"}, k: costo_ki, p: probabilidad_0_1, c: color, ok:{...}, fail:{...} }]
 *   n.skill  la opcion solo aparece si tienes esa skill (y sube su maestria al usarla)
 *   k        ki que cuesta (la opcion se oculta si no alcanza)
 *   p        probabilidad de exito (si falla se aplica `fail`)
 * Resultado { t, foe, me, ki, skip, g, mastery, st }:
 *   t        texto que sale en el log de la pelea
 *   foe      % de vida del rival (negativo = dano; se escala por poder)
 *   me       % de TU vida (negativo = dano; se escala por poder del rival)
 *   ki       ki de la pelea (+/-)
 *   skip     1 = el rival no contraataca el proximo turno
 *   g        fraccion de tu poder que ganas (max 0.02)
 *   mastery  id de skill que ganas maestria (si la tienes)
 *   st       "bleed" | "dazed" | "weak" (estado SOLO en ti, nunca en el rival)
 * tardio: resultado si se acaba el tiempo sin elegir (siempre malo).
 * requisitos: { foe, race, skill, noSkill, minTurn, noForm, form, pl,
 *               tourney, raid, spar, minAge, maxAge, origin }
 */
(() => {
  "use strict";
  const E = window.FL_DBZ_FIGHT_EVENTS || (window.FL_DBZ_FIGHT_EVENTS = []);
  const fe = (title, text, secs, opts, late, need) => E.push({ i: E.length, title, text, secs, opts, late, need: need || null });

  // ------------------------------------------------------------------ sparring (35)
  fe("The Jab That Slipped Through", "{foe} snaps a jab at my nose and it's already halfway there.", 3, [
    { l: "Dodge", p: 0.65, ok: { t: "I leaned back and felt the wind on my cheek.", ki: 10 }, fail: { t: "It caught me clean on the nose.", me: -6, st: "dazed" } },
    { l: "Block", ok: { t: "I caught it on my forearm.", me: -2 } },
    { l: "Counter-strike", p: 0.5, ok: { t: "I slipped inside and popped him in the ribs.", foe: -9 }, fail: { t: "He beat me to the punch and rapped my knuckles.", me: -7 } },
  ], { t: "I blinked and his knuckle found my nose.", me: -8 }, { spar: true });

  fe("The Feint From Left", "{foe} shows his left and brings the right around my guard.", 3, [
    { l: "Dodge", p: 0.6, ok: { t: "I stepped out of the arc and let it miss.", ki: 10 }, fail: { t: "The right hand found my temple.", me: -6 } },
    { l: "Block", ok: { t: "I turned my shoulder and ate it there.", me: -3 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I read the feint and drove a palm into his chest.", foe: -10 }, fail: { t: "I bought the fake and he cashed it.", me: -8 } },
  ], { t: "I followed his hands and he followed through on my jaw.", me: -7 }, { spar: true });

  fe("Roshi's Sneaky Foot", "{foe} kicks at my shin while I'm bowing like a good student.", 3, [
    { l: "Step back", p: 0.6, ok: { t: "I saw the shoe coming and skipped out.", ki: 8 }, fail: { t: "He got me right on the shin.", me: -6 } },
    { l: "Block", ok: { t: "I took it on my guard and kept my bow.", snd: "block", me: -2 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I swept his standing leg before he landed.", foe: -8 }, fail: { t: "He kicked harder than he looked.", me: -6 } },
  ], { t: "I stayed polite and ate the kick.", me: -7, st: "weak" }, { spar: true, maxAge: 17 });

  fe("A Palm to the Shoulder", "{foe} drives an open palm into my shoulder to test my balance.", 4, [
    { l: "Dodge", p: 0.65, ok: { t: "I slid off the line and his palm hit air.", ki: 10 }, fail: { t: "I staggered a full step back.", me: -6 } },
    { l: "Block", ok: { t: "I tightened up and held the push.", me: -3 } },
    { l: "Counter-strike", p: 0.5, ok: { t: "I turned his push into a shot at his chin.", snd: "kiblast", foe: -9 }, fail: { t: "He shoved me off balance and followed.", me: -7 } },
  ], { t: "I stood there and he walked me backward.", me: -7 }, { spar: true });

  fe("The Elbow in the Ribs", "{foe} slips inside my guard and drives an elbow into my ribs.", 3, [
    { l: "Dodge", p: 0.6, ok: { t: "I turned my ribs away and it grazed me.", ki: 10 }, fail: { t: "The elbow landed solid.", me: -7 } },
    { l: "Block", ok: { t: "I blocked, but the point dug into a rib.", snd: "block", me: -4, st: "bleed" } },
    { l: "Counter-strike", p: 0.5, ok: { t: "I answered with an elbow of my own.", foe: -10 }, fail: { t: "He was closer than I thought.", me: -7 } },
  ], { t: "I folded over the hit and he stepped away.", me: -8, st: "bleed" }, { spar: true });

  fe("The Training Punch", "{foe} throws a straight right with just enough speed to embarrass me.", 3, [
    { l: "Block", ok: { t: "I got my forearm up in time.", me: -2 } },
    { l: "Dodge", p: 0.6, ok: { t: "I let it sail past my ear.", ki: 10 }, fail: { t: "He tagged me before I moved.", me: -6 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I crossed it with a hook to his body.", foe: -8 }, fail: { t: "Too slow. He tapped my chin.", me: -6 } },
  ], { t: "The punch landed and my feet forgot the drill.", me: -6 }, { spar: true, maxAge: 17 });

  fe("He Aims for the Knot", "{foe} keeps staring at the same spot on my cheek. Then he swings at it.", 4, [
    { l: "Dodge", p: 0.7, ok: { t: "I moved before he committed.", ki: 10 }, fail: { t: "He hit exactly where he was looking.", me: -6 } },
    { l: "Block", ok: { t: "I covered the spot and held.", me: -3 } },
    { l: "Counter-strike", p: 0.5, ok: { t: "I caught his wrist and punched over it.", foe: -9 }, fail: { t: "He changed the angle on me.", me: -7 } },
  ], { t: "The same spot got hit again.", me: -7 }, { spar: true });

  fe("The Knee I Didn't See", "{foe} hides a knee inside a slow, lazy punch.", 3, [
    { l: "Dodge", p: 0.5, ok: { t: "I jumped back and the knee missed by a hair.", ki: 10 }, fail: { t: "It came up under my guard.", snd: "block", me: -8, st: "weak" } },
    { l: "Block", ok: { t: "I put everything into the block.", snd: "block", me: -4 } },
    { l: "Counter-strike", p: 0.4, ok: { t: "I landed a short punch as he came up.", foe: -9 }, fail: { t: "He caught me with the knee again.", me: -9 } },
  ], { t: "That knee kept coming and I kept eating it.", me: -9, st: "weak" }, { spar: true });

  fe("The Slipstream Uppercut", "{foe} steps like he's retreating and then throws an uppercut from nowhere.", 4, [
    { l: "Dodge", p: 0.65, ok: { t: "I slipped under it and heard the air tear.", ki: 10 }, fail: { t: "It lifted me off my feet for a second.", me: -7 } },
    { l: "Block", ok: { t: "I closed my arms over my chin.", me: -3 } },
    { l: "Counter-strike", p: 0.5, ok: { t: "I came up under his elbow with a shot of my own.", snd: "kiblast", foe: -10 }, fail: { t: "My counter was a full beat late.", me: -7 } },
  ], { t: "I stood up into the uppercut.", me: -7 }, { spar: true });

  fe("A Tap That Wasn't a Tap", "{foe} calls it a light tap and swings like he means it.", 3, [
    { l: "Block", ok: { t: "I blocked what he called a tap.", snd: "block", me: -3 } },
    { l: "Dodge", p: 0.55, ok: { t: "I made him miss and grinned.", ki: 10 }, fail: { t: "That was not a tap.", me: -6 } },
    { l: "Counter-strike", p: 0.4, ok: { t: "I answered with a clean jab to his mouth.", foe: -8 }, fail: { t: "He laughed and punched me in the ear.", me: -6 } },
  ], { t: "I laughed at the wrong moment and got hit.", me: -7 }, { spar: true, maxAge: 17 });

  fe("The Low Kick", "{foe} kicks low, aiming right at my leading leg.", 3, [
    { l: "Block", ok: { t: "I checked it with my shin and stayed up.", me: -3 } },
    { l: "Hop over", p: 0.6, ok: { t: "I hopped over and poked him in the ribs.", foe: -7 }, fail: { t: "My leg wasn't quick enough.", me: -6 } },
    { l: "Counter-strike", p: 0.5, ok: { t: "I caught the kick and punched his thigh.", foe: -9 }, fail: { t: "The kick swept my support leg.", me: -7, st: "weak" } },
  ], { t: "My leg buckled and I went down one knee.", me: -8 }, { spar: true });

  fe("The Shoulder Check", "{foe} drops his shoulder and drives straight through my chest.", 4, [
    { l: "Dodge", p: 0.6, ok: { t: "I pivoted and he ran past empty air.", ki: 10 }, fail: { t: "He knocked the wind out of me.", snd: "ko", me: -7 } },
    { l: "Block", ok: { t: "I braced and slid back a step.", snd: "block", me: -4 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I turned his charge into a knee to the ribs.", foe: -8 }, fail: { t: "He drove me into the mat.", me: -7 } },
  ], { t: "He shouldered me over and stood there smiling.", me: -6 }, { spar: true });

  fe("Two Hands, One Feint", "{foe} raises both hands and fires with only one.", 3, [
    { l: "Block", ok: { t: "I guessed right and blocked the real one.", snd: "block", me: -3 } },
    { l: "Dodge", p: 0.6, ok: { t: "I got out before either hand moved.", ki: 10 }, fail: { t: "The other hand was the fast one.", me: -6 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I slipped the punch and hit him in the neck.", foe: -9 }, fail: { t: "He switched hands faster than I could.", me: -7 } },
  ], { t: "I followed the wrong hand and got hit.", me: -7 }, { spar: true, maxAge: 17 });

  fe("The Counter Drill", "{foe} throws a slow punch on purpose, waiting for my answer.", 3, [
    { l: "Block", ok: { t: "I blocked and waited for the next one.", me: -2 } },
    { l: "Counter-strike", p: 0.55, ok: { t: "I stepped in and beat him to his own shot.", snd: "kiblast", foe: -11 }, fail: { t: "He pulled it back and tapped my forehead.", me: -6 } },
    { l: "Read his ki", n: { skill: "ki_sense" }, p: 0.65, ok: { t: "I felt the punch before it left his shoulder.", skip: 1, mastery: "ki_sense", ki: 10 }, fail: { t: "I couldn't feel it in time.", me: -5, mastery: "ki_sense" } },
  ], { t: "The drill went past me while I thought about it.", me: -7 }, { spar: true });

  fe("The Sweep I Left Open", "{foe} sees my stance is too wide and sweeps at my ankle.", 3, [
    { l: "Block", ok: { t: "I pulled my foot back just in time.", me: -4 } },
    { l: "Jump", p: 0.6, ok: { t: "I hopped the sweep and landed on my toes.", ki: 10 }, fail: { t: "My ankle got clipped and I fell hard.", me: -7, st: "dazed" } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I swept his leg first and dropped him.", snd: "ko", foe: -9 }, fail: { t: "He swept mine out from under me.", me: -8 } },
  ], { t: "I sat down on the mat and he won the exchange.", me: -8 }, { spar: true });

  fe("The Weighted Gloves", "{foe} swings with heavy gloves and the air sounds like a truck.", 4, [
    { l: "Dodge", p: 0.55, ok: { t: "I let the heavy fist roll past my shoulder.", ki: 10 }, fail: { t: "The glove knocked me sideways.", snd: "ko", me: -7 } },
    { l: "Block", ok: { t: "I blocked it, but my arms went dead.", snd: "block", me: -3, st: "weak" } },
    { l: "Counter-strike", p: 0.4, ok: { t: "I got under the heavy arm and hit his liver.", foe: -8 }, fail: { t: "My hands were too slow for those gloves.", me: -8 } },
  ], { t: "The next heavy swing put me on the floor.", snd: "ko", me: -8 }, { spar: true });

  fe("Master's Hidden Hand", "{foe} talks my ear off and then punches from the quiet side.", 3, [
    { l: "Block", ok: { t: "I caught it with my guard half up.", snd: "block", me: -3 } },
    { l: "Dodge", p: 0.5, ok: { t: "I moved before the quiet hand came in.", ki: 10 }, fail: { t: "I was still listening when it hit.", me: -7 } },
    { l: "Counter-strike", p: 0.4, ok: { t: "I turned around and caught him with a backhand.", foe: -8 }, fail: { t: "He had another hand ready.", me: -8 } },
  ], { t: "He finished the sentence and I finished on my back.", me: -8, st: "dazed" }, { spar: true, maxAge: 17 });

  fe("The Combo Chain", "{foe} fires a left, a right, and then a knee in one breath.", 3, [
    { l: "Block", ok: { t: "I blocked the first two and ate some of the third.", snd: "block", me: -4 } },
    { l: "Dodge", p: 0.6, ok: { t: "I slipped the whole chain and heard him miss.", ki: 8 }, fail: { t: "The knee got through.", me: -7 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I cut the chain with a punch to his ribs.", foe: -10 }, fail: { t: "He chained one more than I counted.", me: -8 } },
  ], { t: "I ran out of blocks halfway through the combo.", snd: "block", me: -8 }, { spar: true });

  fe("The Bent-Wrist Trick", "{foe} bends his wrist like a broken wing and snaps a strange punch at me.", 4, [
    { l: "Dodge", p: 0.6, ok: { t: "The weird angle missed my head completely.", ki: 10 }, fail: { t: "That crooked punch stung.", me: -6 } },
    { l: "Block", ok: { t: "I kept my forearm across my face.", me: -3 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I grabbed the bent wrist and hit him with my other hand.", foe: -8 }, fail: { t: "He twisted free and poked my throat.", me: -7 } },
  ], { t: "I never learned that trick and he kept using it.", me: -7 }, { spar: true, maxAge: 17 });

  fe("The Jump-In", "{foe} jumps in with both fists high like a kid in a schoolyard.", 3, [
    { l: "Block", ok: { t: "I blocked the wild swing and stayed on my feet.", snd: "block", me: -3 } },
    { l: "Dodge", p: 0.65, ok: { t: "He flew right past me.", ki: 10 }, fail: { t: "One of those wild fists landed.", me: -6 } },
    { l: "Counter-strike", p: 0.5, ok: { t: "I punched him in the side as he came down.", foe: -10 }, fail: { t: "He headbutted me on the way in.", me: -7 } },
  ], { t: "I stood too close to the landing and got climbed.", me: -7 }, { spar: true });

  fe("The Headgear Grab", "{foe} grabs my headgear and pulls me into a punch.", 3, [
    { l: "Block", ok: { t: "I blocked through the pull.", snd: "block", me: -3 } },
    { l: "Dodge", p: 0.55, ok: { t: "I twisted out of the grip and left him holding cloth.", ki: 10 }, fail: { t: "He used the grip and hit me.", me: -6 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I smacked his arm away and drove a fist into his gut.", foe: -9 }, fail: { t: "He pulled me into another punch.", me: -7 } },
  ], { t: "He kept the grip and kept hitting me.", me: -7 }, { spar: true });

  fe("The Shadow Punch", "{foe} steps into my shadow and throws a punch I can barely see.", 4, [
    { l: "Dodge", p: 0.6, ok: { t: "I moved on instinct and it missed.", ki: 10 }, fail: { t: "It came out of the dark and caught my eye.", me: -6 } },
    { l: "Block", ok: { t: "I guarded my face and waited it out.", me: -3 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I punched at the shadow and hit him for real.", foe: -8 }, fail: { t: "I swung at nothing and he hit me.", me: -7 } },
  ], { t: "The shadow stayed over me until the punch landed.", me: -7 }, { spar: true, maxAge: 17 });

  fe("The Body Blow", "{foe} aims low and drives a fist deep into my stomach.", 3, [
    { l: "Dodge", p: 0.6, ok: { t: "I turned my body and the punch slid off.", ki: 10 }, fail: { t: "It folded me in half.", me: -7 } },
    { l: "Block", ok: { t: "I tightened my stomach, but something cracked.", me: -4, st: "bleed" } },
    { l: "Counter-strike", p: 0.5, ok: { t: "I punched down over his arm into his head.", foe: -10 }, fail: { t: "He got the body shot first.", snd: "kiblast", me: -8 } },
  ], { t: "I dropped my hands and he hit the same spot again.", snd: "ko", me: -9, st: "bleed" }, { spar: true });

  fe("The Step-In Knee", "{foe} closes distance behind a jab and lifts a knee.", 3, [
    { l: "Block", ok: { t: "I blocked the jab and turned the knee.", snd: "block", me: -3 } },
    { l: "Dodge", p: 0.55, ok: { t: "I stepped outside and let him hit the air.", ki: 10 }, fail: { t: "The knee caught me high.", me: -7 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I punched his hip as he stepped in.", foe: -9 }, fail: { t: "He made me pay for stepping in.", me: -7 } },
  ], { t: "He got the knee in and I lost the round.", me: -8 }, { spar: true });

  fe("The Laughing Uppercut", "{foe} is laughing at me while he winds up an uppercut.", 3, [
    { l: "Block", ok: { t: "I blocked it, but my teeth clicked.", snd: "block", me: -3 } },
    { l: "Dodge", p: 0.5, ok: { t: "I ducked and his fist went over my head.", ki: 10 }, fail: { t: "I looked up just in time to get hit.", me: -8, st: "dazed" } },
    { l: "Counter-strike", p: 0.4, ok: { t: "I punched him in the laughing mouth.", foe: -9 }, fail: { t: "He stopped laughing after I fell.", me: -8 } },
  ], { t: "I watched his fist come all the way up.", me: -8 }, { spar: true, maxAge: 17 });

  fe("The Cloth Around His Fist", "{foe} wraps his fist in cloth and swings at my face.", 4, [
    { l: "Dodge", p: 0.6, ok: { t: "I got my head off the line.", ki: 10 }, fail: { t: "The rough cloth scraped my cheek.", me: -6 } },
    { l: "Block", ok: { t: "I blocked it on my forearm and kept my eyes.", snd: "block", me: -3 } },
    { l: "Counter-strike", p: 0.5, ok: { t: "I caught the wrapped hand and hit him under the chin.", foe: -9 }, fail: { t: "The cloth cut my lip.", me: -7, st: "bleed" } },
  ], { t: "I ate the cloth fist and tasted blood.", me: -7 }, { spar: true });

  fe("The Second Wind Punch", "{foe} looks tired and then throws the fastest punch of the day.", 3, [
    { l: "Dodge", p: 0.65, ok: { t: "I moved before the speed showed up.", ki: 10 }, fail: { t: "That was not a tired punch.", me: -6 } },
    { l: "Block", ok: { t: "I covered up and let him punch the guard.", snd: "block", me: -3 } },
    { l: "Counter-strike", p: 0.5, ok: { t: "I stepped in and beat the second wind.", foe: -10 }, fail: { t: "He fooled me with the drooping shoulders.", me: -7 } },
  ], { t: "I believed the act and got hit clean.", me: -7 }, { spar: true });

  fe("The Elbow From Behind", "{foe} steps around me and throws an elbow from my blind side.", 3, [
    { l: "Block", ok: { t: "I turned just enough to catch it on my arm.", me: -4 } },
    { l: "Dodge", p: 0.55, ok: { t: "I spun away before the elbow arrived.", ki: 10 }, fail: { t: "It came from where I wasn't looking.", me: -7 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I turned into it and punched his ribs.", foe: -9 }, fail: { t: "He got behind me again.", me: -8 } },
  ], { t: "I never found the elbow until it hit.", me: -8 }, { spar: true });

  fe("The Point-Spar Snap", "{foe} jabs at my forehead to score a point, then jabs harder.", 3, [
    { l: "Block", ok: { t: "I blocked the point and kept my feet.", snd: "block", me: -2 } },
    { l: "Dodge", p: 0.6, ok: { t: "I made him miss both jabs.", ki: 10 }, fail: { t: "He scored twice on me.", me: -6 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I snapped a jab back before he could score.", foe: -8 }, fail: { t: "He snapped one onto my nose.", me: -6 } },
  ], { t: "The point went to him and so did the punch.", me: -7 }, { spar: true, maxAge: 17 });

  fe("The Guarded Rush", "{foe} rushes me with his guard high, looking for a cheap body shot.", 4, [
    { l: "Block", ok: { t: "I met the rush with a solid guard.", snd: "block", me: -4 } },
    { l: "Dodge", p: 0.6, ok: { t: "I sidestepped and he ran into the mat.", ki: 8 }, fail: { t: "He drove a fist into my stomach.", me: -7 } },
    { l: "Counter-strike", p: 0.5, ok: { t: "I stepped in and punched over his guard.", snd: "block", foe: -10 }, fail: { t: "His guard turned into a headbutt.", snd: "block", me: -8 } },
  ], { t: "The rush carried me across the mat.", me: -7 }, { spar: true });

  fe("The Crossover Slap", "{foe} crosses his arm over and slaps at my ear.", 3, [
    { l: "Dodge", p: 0.65, ok: { t: "I dropped my head and the slap hit air.", snd: "ko", ki: 10 }, fail: { t: "My ear rang for a second.", me: -6, st: "weak" } },
    { l: "Block", ok: { t: "I put my hand up and blocked the slap.", snd: "block", me: -3 } },
    { l: "Counter-strike", p: 0.5, ok: { t: "I hit his ribs while his arm was crossed.", foe: -9 }, fail: { t: "He slapped me again and grinned.", me: -7 } },
  ], { t: "I let the slap land and shook my head.", me: -7 }, { spar: true });

  fe("The Late Hook", "{foe} lets the hook go a half second after I relax.", 3, [
    { l: "Block", ok: { t: "I caught the late hook on my elbow.", me: -3 } },
    { l: "Dodge", p: 0.55, ok: { t: "I moved at the last instant.", ki: 10 }, fail: { t: "The late hook was right on time.", me: -7 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I punched straight down the middle of his hook.", foe: -9 }, fail: { t: "I started my counter too early.", me: -8 } },
  ], { t: "I relaxed and he hooked me.", me: -8 }, { spar: true });

  fe("The Kid's Straight Right", "{foe} is barely a kid, but his straight right is dead serious.", 3, [
    { l: "Block", ok: { t: "I blocked the kid's best shot.", snd: "block", me: -2 } },
    { l: "Dodge", p: 0.6, ok: { t: "I stepped around and let him punch the air.", ki: 10 }, fail: { t: "That kid hit harder than he looked.", me: -6 } },
    { l: "Counter-strike", p: 0.4, ok: { t: "I answered with one clean counter to his chest.", foe: -8 }, fail: { t: "He got me with the straight right.", me: -6, st: "dazed" } },
  ], { t: "I went easy and got knocked into the mat.", snd: "ko", me: -7 }, { spar: true, maxAge: 17 });

  fe("The Left Hook Drill", "{foe} repeats the same left hook until I get tired of it.", 4, [
    { l: "Block", ok: { t: "I blocked the hook and made him work.", snd: "block", me: -3 } },
    { l: "Dodge", p: 0.6, ok: { t: "I slipped under one more hook.", ki: 10 }, fail: { t: "The hook got through my guard.", snd: "block", me: -6 } },
    { l: "Counter-strike", p: 0.5, ok: { t: "I stopped the drill with a punch to his jaw.", foe: -9 }, fail: { t: "He landed the same hook again.", me: -7 } },
  ], { t: "I got stuck in the drill and ate the hook.", me: -7 }, { spar: true });

  fe("The Final Bell Punch", "{foe} throws one last punch as the bell is already ringing.", 3, [
    { l: "Block", ok: { t: "I blocked after the sound of the bell.", snd: "block", me: -3 } },
    { l: "Dodge", p: 0.5, ok: { t: "I saw it coming and walked away from it.", ki: 10 }, fail: { t: "It landed after the bell anyway.", snd: "bell", me: -8, st: "weak" } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I hit him back before the bell stopped.", snd: "bell", foe: -10, g: 0.01 }, fail: { t: "He got the last hit and I got the bruise.", me: -8 } },
  ], { t: "The bell rang and his fist did the talking.", snd: "bell", me: -8 }, { spar: true });

  // ------------------------------------------------------------------ torneo (35)
  fe("The Champion's First Feint", "{foe} opens the tournament with a feint that nearly takes my head off.", 3, [
    { l: "Dodge", p: 0.6, ok: { t: "I moved out of the champion's range.", ki: 10 }, fail: { t: "His fist grazed my cheek.", me: -6 } },
    { l: "Block", ok: { t: "I took the feint on my guard.", snd: "block", me: -3 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I punched under the feint and stole the opening.", foe: -10 }, fail: { t: "He read my counter and hit me first.", me: -8, st: "dazed" } },
  ], { t: "I opened the match with his fist in my face.", me: -8 }, { tourney: true });

  fe("The Belt-Level Chop", "{foe} chops at the belt line where my guard is lowest.", 3, [
    { l: "Block", ok: { t: "I dropped my elbow and caught the chop.", snd: "ko", me: -3 } },
    { l: "Dodge", p: 0.6, ok: { t: "I hopped back and let the chop cut air.", ki: 10 }, fail: { t: "It chopped right into my side.", me: -7 } },
    { l: "Counter-strike", p: 0.5, ok: { t: "I threw a straight right over his chop.", foe: -10 }, fail: { t: "The chop got inside first.", me: -7 } },
  ], { t: "He chopped the same spot until I dropped my arm.", snd: "ko", me: -8 }, { tourney: true });

  fe("The Turnbuckle Shot", "{foe} rushes at the turnbuckle and throws a shoulder into me.", 4, [
    { l: "Dodge", p: 0.6, ok: { t: "I moved and he hit the padded post instead.", ki: 10 }, fail: { t: "The shoulder drove me into the corner.", me: -8, st: "weak" } },
    { l: "Block", ok: { t: "I braced against the post and held.", snd: "block", me: -4 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I turned his rush into a punch to the ribs.", foe: -9 }, fail: { t: "He pinned me in the corner and hit me.", me: -8 } },
  ], { t: "I got stuck in the corner and took the shot.", snd: "kiblast", me: -8 }, { tourney: true });

  fe("The Opening Rushing Blast", "{foe} starts the match with a ki blast from across the ring.", 3, [
    { l: "Dodge", p: 0.65, ok: { t: "I slid sideways and the blast tore up the mat.", snd: "kiblast", ki: 10 }, fail: { t: "It hit me before I found my feet.", me: -8 } },
    { l: "Block", ok: { t: "I crossed my arms and took the burn.", me: -4 } },
    { l: "Kamehameha", n: { skill: "kamehameha" }, k: 40, p: 0.65, ok: { t: "My beam met his and pushed him back.", foe: -14, mastery: "kamehameha" }, fail: { t: "His blast shoved mine into my chest.", me: -8, mastery: "kamehameha" } },
  ], { t: "The opening blast knocked me off my feet.", snd: "kiblast", me: -9 }, { tourney: true });

  fe("The Crowd Roar Uppercut", "{foe} feeds on the crowd's roar and throws a huge uppercut.", 3, [
    { l: "Dodge", p: 0.55, ok: { t: "I slipped it and the crowd groaned for him.", snd: "jeer", ki: 10 }, fail: { t: "The uppercut lifted me clean off the mat.", me: -8 } },
    { l: "Block", ok: { t: "I got my arms up and rode the hit.", me: -4, st: "dazed" } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I punched through the roar into his jaw.", foe: -10 }, fail: { t: "He used the noise as cover.", me: -8 } },
  ], { t: "The crowd screamed and I went down.", me: -9 }, { tourney: true });

  fe("The Judge's Blind Side", "{foe} waits until the judge turns and swings at my neck.", 3, [
    { l: "Dodge", p: 0.6, ok: { t: "I saw it out of the corner of my eye.", ki: 10 }, fail: { t: "The judge saw nothing and neither did I.", me: -7 } },
    { l: "Block", ok: { t: "I blocked it before the judge looked back.", snd: "block", me: -3 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I hit him while the judge was still turned.", foe: -9 }, fail: { t: "He got a free shot in.", snd: "kiblast", me: -7 } },
  ], { t: "I missed the whole thing and so did the judge.", me: -7 }, { tourney: true });

  fe("The Ring-Roll Ambush", "{foe} rolls across the mat and comes up punching.", 4, [
    { l: "Dodge", p: 0.6, ok: { t: "I jumped back and he rolled past me.", ki: 10 }, fail: { t: "He came up under my guard.", snd: "block", me: -7, st: "dazed" } },
    { l: "Block", ok: { t: "I covered my face and waited for the roll to end.", me: -4 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I stomped down as he rolled in.", foe: -9 }, fail: { t: "He rolled through and punched my knee.", me: -8 } },
  ], { t: "He rolled up swinging and I stood there.", me: -8 }, { tourney: true });

  fe("The Glove Tape Trick", "{foe} picks at his glove tape, then snaps a punch with the taped hand.", 3, [
    { l: "Block", ok: { t: "I blocked the taped hand on my forearm.", snd: "block", me: -3 } },
    { l: "Dodge", p: 0.6, ok: { t: "I moved when his fingers twitched.", ki: 10 }, fail: { t: "The tape hid the whole punch.", me: -6 } },
    { l: "Counter-strike", p: 0.5, ok: { t: "I hit him before he finished with the tape.", foe: -10 }, fail: { t: "He ripped the tape off on my cheek.", me: -7 } },
  ], { t: "I watched his hands and got punched anyway.", me: -7 }, { tourney: true });

  fe("The Bell After the Bell", "{foe} swings through the bell because the referee hasn't stopped him.", 3, [
    { l: "Block", ok: { t: "I blocked it and pointed at the referee.", snd: "block", me: -3, st: "dazed" } },
    { l: "Dodge", p: 0.6, ok: { t: "I stepped out and let him swing at nothing.", ki: 10 }, fail: { t: "He landed one after the bell.", snd: "bell", me: -7 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I answered before the referee could step in.", foe: -9 }, fail: { t: "Both of us swung and only he connected.", me: -7 } },
  ], { t: "I waited for the referee and got hit.", me: -7 }, { tourney: true });

  fe("The Low Blow That Wasn't", "{foe} drops his hand like a low blow, then goes high.", 4, [
    { l: "Block", ok: { t: "I kept my hands high and blocked the real shot.", snd: "block", me: -3 } },
    { l: "Dodge", p: 0.65, ok: { t: "I didn't bite on the drop and it missed.", ki: 10 }, fail: { t: "I dropped my guard and he went high.", snd: "block", me: -7 } },
    { l: "Counter-strike", p: 0.5, ok: { t: "I punched him in the chest as he straightened.", foe: -10 }, fail: { t: "The fake got me good.", me: -7 } },
  ], { t: "I argued the call and he hit me again.", me: -7 }, { tourney: true });

  fe("The Hoop of Ki", "{foe} draws a ring of ki around his fist and swings through it.", 3, [
    { l: "Dodge", p: 0.55, ok: { t: "I ducked under the glowing arc.", ki: 10 }, fail: { t: "The ring of ki burned my shoulder.", me: -8 } },
    { l: "Block", ok: { t: "I blocked, but the ki bit into my arms.", snd: "block", me: -4 } },
    { l: "Solar Flare", n: { skill: "solar_flare" }, k: 20, p: 0.6, ok: { t: "My flare beat his ring and blinded him cold.", snd: "solarflare", skip: 1, mastery: "solar_flare" }, fail: { t: "His ring punched through my flare.", me: -7, mastery: "solar_flare", st: "dazed" } },
  ], { t: "I stood inside the ring of ki and got burned.", me: -8 }, { tourney: true });

  fe("The Spinning Heel", "{foe} spins and sends a heel kick at the side of my head.", 3, [
    { l: "Dodge", p: 0.6, ok: { t: "I ducked and heard the heel pass over me.", ki: 10 }, fail: { t: "The heel caught me beside the ear.", me: -7 } },
    { l: "Block", ok: { t: "I took the kick on both arms.", me: -4 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I punched his back leg mid-spin.", foe: -10 }, fail: { t: "I spun the wrong way and got kicked.", me: -8 } },
  ], { t: "The spin finished with my head ringing.", me: -8 }, { tourney: true });

  fe("The Camera Flash Jab", "{foe} times a jab with a camera flash from the stands.", 3, [
    { l: "Block", ok: { t: "I blocked blind and got lucky.", snd: "block", me: -4, st: "weak" } },
    { l: "Dodge", p: 0.5, ok: { t: "I moved before the flash hit my eyes.", ki: 10 }, fail: { t: "I saw nothing and felt the jab.", me: -7 } },
    { l: "Counter-strike", p: 0.4, ok: { t: "I punched at the flash and found his chin.", foe: -9 }, fail: { t: "The flash and the jab came together.", me: -8 } },
  ], { t: "I blinked at the lights and he punched.", me: -8 }, { tourney: true });

  fe("The Champion's Second Wind", "{foe} looks spent, then throws a blast with both hands.", 4, [
    { l: "Dodge", p: 0.55, ok: { t: "I rolled away as the blast hit the floor.", snd: "kiblast", ki: 10 }, fail: { t: "That second wind hit like the first round.", me: -8 } },
    { l: "Block", ok: { t: "I braced and let the blast burn my arms.", snd: "block", me: -4 } },
    { l: "Galick Gun", n: { skill: "galick" }, k: 50, p: 0.6, ok: { t: "My Galick Gun swallowed his blast.", snd: "galick", foe: -16 }, fail: { t: "His blast walked mine back into me.", me: -9, mastery: "galick" } },
  ], { t: "I thought he was done and got blasted.", snd: "kiblast", me: -9 }, { tourney: true });

  fe("The Clothesline From Nowhere", "{foe} runs past me and catches my neck with a clothesline.", 3, [
    { l: "Dodge", p: 0.6, ok: { t: "I dropped low and his arm missed my neck.", snd: "ko", ki: 10 }, fail: { t: "The clothesline snapped me to the mat.", me: -9, st: "dazed" } },
    { l: "Block", ok: { t: "I put my arm up and absorbed the swing.", me: -5 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I punched his ribs as his arm swung past.", foe: -10 }, fail: { t: "He caught me with the running arm.", me: -8 } },
  ], { t: "I stood tall and got knocked flat.", snd: "ko", me: -9 }, { tourney: true });

  fe("The Grab and the Knee", "{foe} grabs my head and pulls me into a knee.", 3, [
    { l: "Block", ok: { t: "I blocked on the way in and held my ground.", snd: "block", me: -4 } },
    { l: "Dodge", p: 0.55, ok: { t: "I slipped the grab before the knee came.", ki: 10 }, fail: { t: "He used the grab and drove the knee in.", me: -8 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I punched his ribs before the knee landed.", foe: -9 }, fail: { t: "He finished the grab and the knee.", me: -9 } },
  ], { t: "I let him grab me and paid for it.", me: -9 }, { tourney: true });

  fe("The Rope Rebound", "{foe} bounces off the ropes and comes back with a forearm.", 4, [
    { l: "Dodge", p: 0.6, ok: { t: "I stepped out and he hit the far rope.", ki: 10 }, fail: { t: "The forearm caught me coming off the ropes.", me: -8 } },
    { l: "Block", ok: { t: "I blocked the rebound with a step back.", snd: "block", me: -4 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I planted my foot and punched him off the rebound.", foe: -10 }, fail: { t: "I timed the rope wrong and ate the forearm.", me: -8 } },
  ], { t: "I misread the rebound and got hit.", me: -8 }, { tourney: true });

  fe("The Smiling Feint", "{foe} smiles at the crowd and then snaps a punch at my face.", 3, [
    { l: "Block", ok: { t: "I blocked the smile and the fist behind it.", snd: "teleport", me: -3 } },
    { l: "Dodge", p: 0.6, ok: { t: "I moved while he was still smiling.", ki: 10 }, fail: { t: "That smile was a warning I missed.", me: -6 } },
    { l: "Counter-strike", p: 0.5, ok: { t: "I wiped the smile off with a straight right.", foe: -10 }, fail: { t: "He hit me and kept smiling.", me: -7 } },
  ], { t: "I watched his smile and ate the punch.", me: -7 }, { tourney: true });

  fe("The Thrown Elbow", "{foe} throws his whole body behind a short elbow.", 3, [
    { l: "Dodge", p: 0.55, ok: { t: "I slipped around the elbow.", ki: 10 }, fail: { t: "All his weight landed on my shoulder.", me: -8, st: "weak" } },
    { l: "Block", ok: { t: "I blocked it, but the weight shook me.", snd: "block", me: -4 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I punched him in the side as he fell forward.", foe: -9 }, fail: { t: "He landed on top of me.", me: -8 } },
  ], { t: "I got thrown down with him on top.", me: -8 }, { tourney: true });

  fe("The Corner Pressure", "{foe} traps me in the corner and starts throwing combinations.", 4, [
    { l: "Block", ok: { t: "I covered up and made him punch the guard.", snd: "block", me: -5 } },
    { l: "Dodge", p: 0.5, ok: { t: "I slipped out along the ropes.", ki: 10 }, fail: { t: "The corner held me while he hit me.", me: -8 } },
    { l: "Counter-strike", p: 0.4, ok: { t: "I punched my way out of the corner.", foe: -9 }, fail: { t: "He pinned me harder.", me: -9 } },
  ], { t: "I stayed in the corner and took the whole combo.", me: -9 }, { tourney: true });

  fe("The Duke's Dirty Headbutt", "{foe} butts his head down into mine while the referee looks away.", 3, [
    { l: "Block", ok: { t: "I got my forearm between our heads.", me: -4, st: "dazed" } },
    { l: "Dodge", p: 0.55, ok: { t: "I pulled back before the head came down.", ki: 10 }, fail: { t: "His skull rang against mine.", me: -8 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I headbutted back and he staggered.", foe: -10 }, fail: { t: "He landed a cleaner headbutt.", me: -9 } },
  ], { t: "I got headbutted and saw stars.", me: -9 }, { tourney: true });

  fe("The Jump-Over Kick", "{foe} jumps over my guard and kicks down at my head.", 3, [
    { l: "Dodge", p: 0.6, ok: { t: "I moved and his boot hit only mat.", ki: 10 }, fail: { t: "The boot came down on my shoulder.", me: -7 } },
    { l: "Block", ok: { t: "I raised both arms over my head.", me: -4 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I caught his leg in the air and punched.", foe: -9 }, fail: { t: "He kicked me on the way down.", me: -8 } },
  ], { t: "He jumped clean over my guard and kicked me.", snd: "block", me: -8 }, { tourney: true });

  fe("The Ring Mat Slip", "{foe} slips on the mat, catches himself, and swings from the floor.", 4, [
    { l: "Block", ok: { t: "I blocked the wild swing from down low.", snd: "block", me: -3 } },
    { l: "Dodge", p: 0.6, ok: { t: "I stepped over his swing and kept my feet.", ki: 10 }, fail: { t: "He caught me around the ankles.", me: -7 } },
    { l: "Counter-strike", p: 0.5, ok: { t: "I punched down at him while he was low.", foe: -10 }, fail: { t: "I slipped too and he landed first.", me: -7 } },
  ], { t: "I fell for the slip and he got the better of me.", me: -7 }, { tourney: true });

  fe("The Announcer's Countdown", "{foe} charges while the announcer counts the seconds out loud.", 3, [
    { l: "Dodge", p: 0.6, ok: { t: "I moved before the count hit five.", ki: 10 }, fail: { t: "The charge landed on four.", me: -7 } },
    { l: "Block", ok: { t: "I held guard through the count.", snd: "block", me: -4 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I punched him mid-count and stole the rhythm.", foe: -10 }, fail: { t: "He beat the countdown to me.", me: -8 } },
  ], { t: "I listened to the count instead of his feet.", me: -8 }, { tourney: true });

  fe("The Finger Beam Warning", "{foe} points one finger at me and a thin beam screams out.", 3, [
    { l: "Dodge", p: 0.6, ok: { t: "I dropped under the finger beam.", snd: "kiblast", ki: 10 }, fail: { t: "It cut a line across my arm.", me: -8 } },
    { l: "Block", ok: { t: "I blocked it, but the beam burned through.", snd: "block", me: -5, st: "bleed" } },
    { l: "Instant Transmission", n: { skill: "instant" }, k: 30, p: 0.6, ok: { t: "I appeared behind him and punched before he turned.", snd: "teleport", foe: -12, skip: 1, mastery: "instant" }, fail: { t: "I appeared in the beam's path.", me: -8, mastery: "instant" } },
  ], { t: "I stared at the finger and took the beam.", snd: "kiblast", me: -9 }, { tourney: true });

  fe("The Last-Second Masenko", "{foe} throws a Masenko at the very end of the round.", 3, [
    { l: "Dodge", p: 0.55, ok: { t: "I dove aside as it lit up the ring.", ki: 10 }, fail: { t: "It caught me on the shoulder.", me: -8 } },
    { l: "Block", ok: { t: "I put everything into the block.", snd: "block", me: -5 } },
    { l: "Masenko", n: { skill: "masenko" }, k: 35, p: 0.6, ok: { t: "My Masenko answered his and pushed him out.", snd: "masenko", foe: -13, mastery: "masenko" }, fail: { t: "His Masenko won the clash.", snd: "masenko", me: -9, mastery: "masenko" } },
  ], { t: "The round ended with me in the blast.", snd: "kiblast", me: -9 }, { tourney: true });

  fe("The Overhead Chop", "{foe} raises both hands and brings them down like an axe.", 3, [
    { l: "Dodge", p: 0.6, ok: { t: "I stepped out and the chop split the mat.", ki: 10 }, fail: { t: "Both hands landed on my collarbone.", me: -8 } },
    { l: "Block", ok: { t: "I crossed my arms over my head.", me: -5 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I punched up under the raised arms.", foe: -10 }, fail: { t: "I got chopped down before my punch went.", me: -8 } },
  ], { t: "I looked up and the chop came down.", me: -9 }, { tourney: true });

  fe("The Featherweight Blur", "{foe} turns into a blur of tiny punches across my ribs.", 4, [
    { l: "Block", ok: { t: "I blocked most of the blur.", snd: "block", me: -4 } },
    { l: "Dodge", p: 0.55, ok: { t: "I backed away and the blur hit nothing.", ki: 10 }, fail: { t: "Fifty tiny punches landed before I could move.", me: -7 } },
    { l: "Counter-strike", p: 0.4, ok: { t: "I caught one of the blur's wrists and hit him.", foe: -9 }, fail: { t: "He blurred right past my counter.", me: -8 } },
  ], { t: "I followed the blur with my eyes and lost.", me: -8 }, { tourney: true });

  fe("The Punch Through the Glare", "{foe} stares into my eyes and throws a punch at the same time.", 3, [
    { l: "Dodge", p: 0.55, ok: { t: "I broke the stare and moved.", ki: 10 }, fail: { t: "His fist arrived before I looked away.", me: -7 } },
    { l: "Block", ok: { t: "I blocked without looking at his eyes.", snd: "block", me: -4, st: "dazed" } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I punched through the glare and made him blink.", foe: -10 }, fail: { t: "He won the stare and the punch.", me: -8 } },
  ], { t: "I locked eyes and got punched in the face.", me: -8 }, { tourney: true });

  fe("The Belt Throw", "{foe} yanks the belt off and whips it at my legs.", 3, [
    { l: "Block", ok: { t: "I kicked the belt away with my shin.", me: -3 } },
    { l: "Dodge", p: 0.6, ok: { t: "I hopped the belt and grabbed it myself.", ki: 10 }, fail: { t: "It wrapped around my ankles.", me: -7 } },
    { l: "Counter-strike", p: 0.5, ok: { t: "I pulled the belt and dragged him into a punch.", foe: -9 }, fail: { t: "He used the belt to pull me down.", me: -8 } },
  ], { t: "I got tangled in the belt and he kicked me.", me: -8 }, { tourney: true });

  fe("The Trapped Arm", "{foe} traps my arm under his and punches with the free hand.", 3, [
    { l: "Block", ok: { t: "I pulled my arm free just before the punch.", me: -4, st: "weak" } },
    { l: "Dodge", p: 0.55, ok: { t: "I twisted out and left him punching air.", ki: 10 }, fail: { t: "He kept my arm and hit me.", me: -8 } },
    { l: "Counter-strike", p: 0.4, ok: { t: "I broke the trap with a headbutt.", foe: -9 }, fail: { t: "I couldn't free my arm in time.", me: -9 } },
  ], { t: "He held my arm and punched me with the other.", me: -9 }, { tourney: true });

  fe("The Running Shoulder", "{foe} lowers his shoulder and runs straight through me.", 4, [
    { l: "Dodge", p: 0.6, ok: { t: "I sidestepped and he crashed into the ropes.", snd: "ko", ki: 10 }, fail: { t: "His shoulder knocked me backward.", snd: "ko", me: -8 } },
    { l: "Block", ok: { t: "I braced and slid with the hit.", snd: "block", me: -4 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I punched him in the kidney as he passed.", foe: -10 }, fail: { t: "He ran me over and kept going.", me: -9 } },
  ], { t: "I stood in front of a charging shoulder.", me: -9 }, { tourney: true });

  fe("The Final Round Blast", "{foe} gathers everything he has for one last blast.", 4, [
    { l: "Dodge", p: 0.55, ok: { t: "I rolled clear as the ring lit up.", ki: 10 }, fail: { t: "The final blast threw me out of the ring.", snd: "kiblast", me: -10 } },
    { l: "Block", ok: { t: "I blocked with everything I had.", snd: "block", me: -6 } },
    { l: "Spirit Bomb", n: { skill: "spirit_bomb" }, k: 100, p: 0.65, ok: { t: "The Spirit Bomb swallowed his final attack.", snd: "spiritbomb", foe: -20, g: 0.02, mastery: "spirit_bomb" }, fail: { t: "I couldn't hold the Bomb and it blew back.", me: -10, mastery: "spirit_bomb" } },
  ], { t: "I did nothing and his last blast ended it.", snd: "kiblast", me: -11 }, { tourney: true });

  fe("The Trophy Glance", "{foe} points at the trophy and punches the second I look.", 3, [
    { l: "Dodge", p: 0.6, ok: { t: "I kept my eyes on his hands instead.", ki: 10 }, fail: { t: "I looked at the trophy and got hit.", me: -7 } },
    { l: "Block", ok: { t: "I blocked the cheap shot.", snd: "block", me: -3 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I punched him while his arm was still pointing.", foe: -10 }, fail: { t: "He used the glance against me.", me: -8 } },
  ], { t: "I wanted the trophy more than the punch.", me: -8 }, { tourney: true });

  fe("The Victory-Lap Sucker Punch", "{foe} starts a victory lap and throws a punch backward at me.", 3, [
    { l: "Block", ok: { t: "I blocked the punch from behind his shoulder.", snd: "block", me: -3 } },
    { l: "Dodge", p: 0.6, ok: { t: "I ducked and he kept strutting.", ki: 10 }, fail: { t: "The sucker punch caught my jaw.", me: -7 } },
    { l: "Kienzan", n: { skill: "kienzan" }, k: 60, p: 0.6, ok: { t: "My disc cut off his victory lap.", foe: -14, mastery: "kienzan" }, fail: { t: "The disc missed and he punched me in the back.", me: -8, mastery: "kienzan" } },
  ], { t: "I watched him strut and ate the backward punch.", me: -8 }, { tourney: true });

  // ------------------------------------------------------------------ mixtos / raid (20)
  fe("The Beam Over the Crosswalk", "A boss fires a beam down the crosswalk with people still in it.", 3, [
    { l: "Dodge", p: 0.6, ok: { t: "I pulled the last kid back and the beam missed us.", ki: 10 }, fail: { t: "The beam clipped my shoulder.", snd: "kiblast", me: -8, st: "bleed" } },
    { l: "Block", ok: { t: "I stood in front of the crowd and took the hit.", me: -5 } },
    { l: "Death Beam", n: { skill: "death_beam" }, k: 45, p: 0.6, ok: { t: "I punched a hole through his beam with mine.", foe: -14, mastery: "death_beam" }, fail: { t: "His beam pushed mine into the street.", me: -9, mastery: "death_beam" } },
  ], { t: "I froze and the beam swept the crosswalk.", me: -10 }, { raid: true });

  fe("The Chunk of Roof", "A boss rips a chunk of roof loose and hurls it at the shelter line.", 4, [
    { l: "Dodge", p: 0.6, ok: { t: "I shoved the line aside and the roof hit empty street.", ki: 10 }, fail: { t: "A piece of roof caught my back.", me: -8 } },
    { l: "Block", ok: { t: "I held up my arms and kept the line moving.", me: -5 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I leapt off the rubble and punched his jaw.", snd: "boom", foe: -10 }, fail: { t: "The roof fragment knocked me down.", snd: "ko", me: -9 } },
  ], { t: "I stood still and the roof came down on me.", me: -10 }, { raid: true });

  fe("The Blast at the Playground", "An invader fires at the playground swings while kids are still running.", 3, [
    { l: "Dodge", p: 0.6, ok: { t: "I grabbed two kids and dropped under the blast.", snd: "kiblast", ki: 10 }, fail: { t: "The blast threw me over the swings.", snd: "kiblast", me: -8 } },
    { l: "Block", ok: { t: "I put my back to the blast and held.", snd: "kiblast", me: -5, st: "dazed" } },
    { l: "Counter-strike", p: 0.4, ok: { t: "I ran up his arm and punched his eye.", foe: -9 }, fail: { t: "He swatted me into the sandbox.", me: -9 } },
  ], { t: "I hesitated and the swings melted behind me.", me: -9 }, { raid: true });

  fe("The Invader's Sweep", "An invader sweeps a glowing arm across the street at knee height.", 3, [
    { l: "Dodge", p: 0.65, ok: { t: "I jumped the sweep and pulled a bystander back.", ki: 10 }, fail: { t: "The sweep took my legs out.", me: -8 } },
    { l: "Block", ok: { t: "I crossed my arms and slid with the hit.", me: -4 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I came down on the glowing arm with a punch.", foe: -10 }, fail: { t: "I landed wrong and he kicked me.", me: -8 } },
  ], { t: "I stood in the sweep and hit the pavement.", me: -9 }, { raid: true });

  fe("The Shield of Kids", "A boss aims a ki ball at a cluster of kids hiding behind a bus.", 3, [
    { l: "Dodge", p: 0.55, ok: { t: "I moved the bus in time and the ki ball missed them.", ki: 10 }, fail: { t: "I got burned pushing the last kid down.", me: -8 } },
    { l: "Block", ok: { t: "I threw up a barrier and took the hit on my arms.", me: -5, st: "weak" } },
    { l: "Sacred Water", n: { skill: "sacred_water" }, ok: { t: "I drank deep and my body held against the blast.", me: 5, mastery: "sacred_water" } },
  ], { t: "I looked at the kids and the ki ball got closer.", me: -9 }, { raid: true });

  fe("The Firewall in the Hall", "A boss fills the hallway with fire and starts walking through it.", 4, [
    { l: "Dodge", p: 0.6, ok: { t: "I slipped out a side door and let him burn the hall.", ki: 10 }, fail: { t: "The fire caught my sleeve.", me: -8 } },
    { l: "Block", ok: { t: "I folded my arms and pushed through the flames.", me: -5, st: "bleed" } },
    { l: "Counter-strike", p: 0.4, ok: { t: "I punched him in the throat inside his own fire.", foe: -9 }, fail: { t: "His fire pushed me back into the wall.", me: -9 } },
  ], { t: "I stood in the firewall and started cooking.", me: -10 }, { raid: true });

  fe("The Flying Debris", "The boss swipes a car and sends it flying toward the evacuation line.", 3, [
    { l: "Dodge", p: 0.6, ok: { t: "I broke the line and the car smashed into a wall.", ki: 10 }, fail: { t: "The car clipped my side.", me: -8 } },
    { l: "Block", ok: { t: "I put my shoulder into the car and stopped it.", me: -5 } },
    { l: "Kienzan", n: { skill: "kienzan" }, k: 60, p: 0.6, ok: { t: "My disc cut the car in half before it landed.", foe: -12, mastery: "kienzan" }, fail: { t: "The disc missed and the car got through.", me: -9, mastery: "kienzan" } },
  ], { t: "I watched the car fly and it hit us.", me: -10 }, { raid: true });

  fe("The Boss's Finger Beam", "The boss points at the evacuation truck and a beam starts to form.", 3, [
    { l: "Dodge", p: 0.6, ok: { t: "I tackled the driver aside as the beam hit the truck.", snd: "kiblast", ki: 10 }, fail: { t: "The beam grazed my ribs.", snd: "kiblast", me: -8 } },
    { l: "Block", ok: { t: "I stood in front of the truck and blocked.", snd: "block", me: -5, st: "dazed" } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I closed the distance and punched his hand down.", foe: -10 }, fail: { t: "The beam caught me full in the chest.", snd: "kiblast", me: -10 } },
  ], { t: "I waited too long and the truck went up.", me: -10 }, { raid: true });

  fe("The Alley Ambusher", "A rival drops out of a fire escape and punches toward my face.", 3, [
    { l: "Dodge", p: 0.6, ok: { t: "I stepped back and he hit the brick wall.", ki: 10 }, fail: { t: "His fist landed in the alley.", me: -7 } },
    { l: "Block", ok: { t: "I caught the punch on my forearm.", me: -3 } },
    { l: "Counter-strike", p: 0.5, ok: { t: "I punched him in the stomach before he landed.", foe: -10 }, fail: { t: "He got the first hit in the dark.", me: -8, st: "dazed" } },
  ], { t: "I looked up too late and ate the alley punch.", me: -8 }, null);

  fe("The Sprint-By Punch", "A rival sprints past me and throws a wild punch on the run.", 3, [
    { l: "Dodge", p: 0.65, ok: { t: "I ducked and he ran into a trash can.", ki: 10 }, fail: { t: "The punch caught my cheek.", me: -6 } },
    { l: "Block", ok: { t: "I blocked the running punch and held.", snd: "block", me: -3 } },
    { l: "Counter-strike", p: 0.5, ok: { t: "I grabbed his arm and spun him into a wall.", foe: -10 }, fail: { t: "He dragged me a step and hit me.", me: -7 } },
  ], { t: "I stood still and he punched me on the way past.", me: -7 }, null);

  fe("The Restaurant Window", "A rival shoves me toward a restaurant window and swings.", 3, [
    { l: "Dodge", p: 0.6, ok: { t: "I twisted away and his fist hit the glass.", ki: 10 }, fail: { t: "My back hit the window and then his fist did.", me: -8 } },
    { l: "Block", ok: { t: "I blocked with my back to the glass.", snd: "block", me: -4 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I turned the shove into a punch to his gut.", foe: -9 }, fail: { t: "He punched me into the storefront.", me: -8, st: "weak" } },
  ], { t: "I went through the window before I could answer.", me: -9 }, null);

  fe("The Rival in the Rain", "A rival comes out of the rain with a punch I can barely track.", 4, [
    { l: "Dodge", p: 0.55, ok: { t: "I slipped it and the rain hid my movement.", ki: 10 }, fail: { t: "The punch came out of the rain onto my jaw.", me: -7 } },
    { l: "Block", ok: { t: "I blocked and wiped the rain from my eyes.", snd: "block", me: -3 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I punched through the rain and hit his chest.", foe: -10 }, fail: { t: "He used the rain as a screen.", me: -8 } },
  ], { t: "I blinked through the rain and got hit.", me: -8 }, null);

  fe("The Bridge Uppercut", "A rival corners me on the bridge and throws an uppercut over the rail.", 3, [
    { l: "Dodge", p: 0.55, ok: { t: "I ducked and he nearly went over the rail himself.", ki: 10 }, fail: { t: "The uppercut sent me into the railing.", me: -9 } },
    { l: "Block", ok: { t: "I blocked and bent over the rail with the hit.", snd: "block", me: -4 } },
    { l: "Counter-strike", p: 0.4, ok: { t: "I punched him back over the rail.", foe: -10 }, fail: { t: "He lifted me up and I hit the rail.", me: -9, st: "bleed" } },
  ], { t: "I went over the rail and caught myself by his coat.", me: -10 }, null);

  fe("The Market Stall", "A rival flips a market stall and throws a crate at my head.", 3, [
    { l: "Dodge", p: 0.6, ok: { t: "I ducked and the crate smashed a fruit stand.", ki: 10 }, fail: { t: "The crate caught me on the shoulder.", me: -7 } },
    { l: "Block", ok: { t: "I took the crate on my arms and shoved it back.", me: -4 } },
    { l: "Counter-strike", p: 0.5, ok: { t: "I threw the crate back and hit him with a follow-up.", foe: -10 }, fail: { t: "He used the stall to trap me in.", me: -8 } },
  ], { t: "I stood in the stall and got buried in crates.", me: -8 }, null);

  fe("The Training Yard Sneak", "A rival slips into the training yard and swings while I'm stretching.", 3, [
    { l: "Dodge", p: 0.6, ok: { t: "I dropped into a roll and came up ready.", snd: "ko", ki: 10 }, fail: { t: "He caught me mid-stretch.", me: -7 } },
    { l: "Block", ok: { t: "I threw my arm up and blocked the sneak punch.", snd: "block", me: -3 } },
    { l: "Instant Transmission", n: { skill: "instant" }, k: 30, p: 0.6, ok: { t: "I appeared behind him and tapped his back.", snd: "teleport", foe: -9, skip: 1, mastery: "instant" }, fail: { t: "I appeared right where his fist was.", me: -8, mastery: "instant" } },
  ], { t: "I stayed stretched out and he hit me.", me: -7 }, null);

  fe("The Park Bench Jump", "A rival jumps off a park bench and comes down with both fists.", 3, [
    { l: "Dodge", p: 0.6, ok: { t: "I walked away from the bench and he hit the wood.", ki: 10 }, fail: { t: "Both fists came down on my shoulders.", me: -8 } },
    { l: "Block", ok: { t: "I blocked the landing on my forearms.", snd: "block", me: -4 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I caught him in the air with a body shot.", snd: "kiblast", foe: -10 }, fail: { t: "He landed on me and punched down.", me: -9 } },
  ], { t: "I waited under the bench jump and got flattened.", me: -9 }, null);

  fe("The Elevator Shaft", "A rival punches toward me from the elevator shaft below.", 3, [
    { l: "Dodge", p: 0.55, ok: { t: "I pulled back from the edge as his fist passed.", ki: 10 }, fail: { t: "His punch caught my ankle at the edge.", me: -8 } },
    { l: "Block", ok: { t: "I braced on the frame and blocked upward.", snd: "block", me: -4 } },
    { l: "Regeneration", n: { skill: "regen" }, ok: { t: "I let the hit land and knit myself back together.", me: 5, mastery: "regen" } },
  ], { t: "I leaned over the shaft and he hit me from below.", me: -9 }, null);

  fe("The Rooftop Dash", "A rival dashes across the rooftop and swings at my throat.", 4, [
    { l: "Dodge", p: 0.6, ok: { t: "I slid under the swing and he ran off the roof.", ki: 10 }, fail: { t: "His forearm caught my throat.", me: -8 } },
    { l: "Block", ok: { t: "I blocked the throat shot on my arm.", snd: "block", me: -4 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I punched him mid-dash and he skidded.", foe: -10 }, fail: { t: "I turned too late and he hit me.", me: -8 } },
  ], { t: "I stood on the rooftop and he dashed through me.", me: -9 }, null);

  fe("The Last Train Platform", "A rival throws a punch as the last train pulls into the platform.", 3, [
    { l: "Dodge", p: 0.6, ok: { t: "I stepped aside and he punched the train door.", ki: 10 }, fail: { t: "The punch landed next to the train.", me: -7 } },
    { l: "Block", ok: { t: "I blocked and kept the platform between us.", snd: "block", me: -3 } },
    { l: "Solar Flare", n: { skill: "solar_flare" }, k: 20, p: 0.6, ok: { t: "I flared the whole platform blind and boarded.", skip: 1, mastery: "solar_flare" }, fail: { t: "He punched through my flare on the platform.", me: -8, mastery: "solar_flare", st: "dazed" } },
  ], { t: "I watched the train and he punched me onto it.", me: -8 }, null);

  fe("The Moonlit Counter", "A rival throws a long shadow across the moon and swings into it.", 4, [
    { l: "Dodge", p: 0.6, ok: { t: "I stepped out of the shadow and let him miss.", ki: 10 }, fail: { t: "He hit me where the moonlight didn't reach.", me: -7 } },
    { l: "Block", ok: { t: "I blocked in the dark and kept my feet.", snd: "block", me: -3 } },
    { l: "Counter-strike", p: 0.45, ok: { t: "I punched out of the shadow and caught his jaw.", foe: -10 }, fail: { t: "He was faster in the dark.", me: -8 } },
  ], { t: "I stood in his shadow and he punched me out of it.", me: -8 }, null);
})();
