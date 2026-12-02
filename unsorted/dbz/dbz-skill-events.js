(() => {
  "use strict";
  const E = window.FL_DBZ_EVENTS || (window.FL_DBZ_EVENTS = []);
  const ev = (cat, title, text, fx, need) => E.push({ i: E.length, cat, title, text, fx: fx || {}, need: need || null });

  // ------------------------------------------------------------------ kamehameha (8)
  ev("Skill", "Turtle Wave Awakening", "I cupped my hands at my side and felt a blue glow answer for the first time.", { skill: "kamehameha", ki: -0.1 }, { noSkill: "kamehameha", pl: 10 });
  ev("Skill", "Wobbly Kamehameha", "My first real Kamehameha flew sideways and blew up a boulder, not the target.", { g: 0.03, ki: -0.1 }, { skill: "kamehameha" });
  ev("Skill", "Beachside Wave Practice", "I fired Kamehameha after Kamehameha at the waves until my palms stopped shaking.", { g: 0.04, mastery: "kamehameha" }, { skill: "kamehameha" });
  ev("Skill", "Kamehameha in a Bar Brawl", "A drunk thug swung at me, so I answered with a small Kamehameha that sent him through the door.", { g: 0.05, ki: -0.15 }, { skill: "kamehameha" });
  ev("Skill", "Wave Against Bandits", "I lined up three bandits and one Kamehameha washed the whole road clean.", { g: 0.06, mastery: "kamehameha" }, { skill: "kamehameha" });
  ev("Skill", "Focused Kamehameha", "I learned to hold the charge longer, making the beam tighter and heavier.", { g: 0.07, mastery: "kamehameha", kiMax: 2 }, { skill: "kamehameha", pl: 5000 });
  ev("Skill", "Feet-Planted Kamehameha", "I stopped sliding back when I fired it; the ground cracked, but I stood firm.", { g: 0.08, flat: 80 }, { skill: "kamehameha", pl: 50000 });
  ev("Skill", "Perfected Kamehameha", "The wave came out clean, silent, and straight, like my hands always knew the shape.", { g: 0.1, mastery: "kamehameha", kiMax: 4 }, { skill: "kamehameha", pl: 500000 });

  // ------------------------------------------------------------------ sacred_water (8)
  ev("Skill", "Korin's Bitter Sip", "Korin handed me the sacred water, and the bitterness hit harder than any punch.", { skill: "sacred_water", hp: 0.1 }, { noSkill: "sacred_water", pl: 180 });
  ev("Skill", "Aftertaste of Sacred Water", "Hours later I still tasted the sacred water, but my body felt lighter.", { hp: 0.08, g: 0.02 }, { skill: "sacred_water" });
  ev("Skill", "Sacred Water Recovery", "I took a careful sip after training and felt the bruises quiet down.", { hp: 0.12, mastery: "sacred_water" }, { skill: "sacred_water" });
  ev("Skill", "Sharing the Sacred Water", "I guarded my last drop of sacred water, then used it when my ribs screamed.", { hp: 0.1, g: 0.03 }, { skill: "sacred_water" });
  ev("Skill", "Sacred Water in the Heat of Battle", "Between blows I found a breath, remembered Korin's lesson, and my body bounced back.", { hp: 0.15, mastery: "sacred_water" }, { skill: "sacred_water" });
  ev("Skill", "Deep Sacred Water Trance", "I meditated on the sacred water's pain and turned it into endurance.", { hp: 0.18, g: 0.05, kiMax: 2 }, { skill: "sacred_water", pl: 2000 });
  ev("Skill", "Sacred Water Resilience", "Even a dirty hit couldn't keep me down; my body remembered the tower's trial.", { hp: 0.2, mastery: "sacred_water", g: 0.04 }, { skill: "sacred_water", pl: 20000 });
  ev("Skill", "Sacred Water Mastery", "The sacred water's lesson became part of me, and my heart beat steady through the pain.", { hp: 0.2, g: 0.08, mastery: "sacred_water" }, { skill: "sacred_water", pl: 200000 });

  // ------------------------------------------------------------------ ki_sense (8)
  ev("Skill", "First Ki Flicker", "I closed my eyes and felt a tiny spark far away, like a candle in fog.", { skill: "ki_sense", ki: 0.1 }, { noSkill: "ki_sense", pl: 260 });
  ev("Skill", "Sensing a Weak Aura", "I picked out a small Ki signature behind a wall before the bandit jumped me.", { g: 0.03, ki: 0.05 }, { skill: "ki_sense" });
  ev("Skill", "Reading the Room's Ki", "In a crowded bar, I could tell who wanted trouble before they moved.", { g: 0.04, mastery: "ki_sense" }, { skill: "ki_sense" });
  ev("Skill", "Ki Sense in the Dark", "With my eyes shut, I dodged a punch just by feeling the shift in the air.", { g: 0.05, hp: 0.03 }, { skill: "ki_sense" });
  ev("Skill", "Tracking a Fading Aura", "I followed a faint Ki trail through the woods and found my target hiding.", { g: 0.04, mastery: "ki_sense", ki: 0.05 }, { skill: "ki_sense" });
  ev("Skill", "Sharpened Ki Sense", "The auras around me stopped being noise and became clear shapes.", { g: 0.06, mastery: "ki_sense", kiMax: 3 }, { skill: "ki_sense", pl: 5000 });
  ev("Skill", "Ki Sense Under Pressure", "Even while getting battered, I could read every hostile aura around me.", { g: 0.07, hp: 0.05, mastery: "ki_sense" }, { skill: "ki_sense", pl: 50000 });
  ev("Skill", "Aura Vision Mastery", "I could feel every Ki in the valley, calm and sharp like a map in my head.", { g: 0.09, mastery: "ki_sense", kiMax: 5 }, { skill: "ki_sense", pl: 500000 });

  // ------------------------------------------------------------------ masenko (8)
  ev("Skill", "Yellow Flash Breakthrough", "Training alone, I pushed my palms forward and a yellow blast burst out.", { skill: "masenko", ki: -0.1 }, { noSkill: "masenko", pl: 100, race: ["namek", "saiyan"] });
  ev("Skill", "Crooked Masenko", "My Masenko veered off and carved a scar into the hillside.", { g: 0.03, ki: -0.1 }, { skill: "masenko" });
  ev("Skill", "Masenko Drill Reps", "I practiced the Masenko stance over and over until the charge felt natural.", { g: 0.04, mastery: "masenko" }, { skill: "masenko" });
  ev("Skill", "Masenko at Close Range", "A bandit rushed me and I blasted him point blank with a Masenko.", { g: 0.05, ki: -0.12 }, { skill: "masenko" });
  ev("Skill", "Masenko Through the Dust", "I fired through smoke and still hit the target by trusting my aim.", { g: 0.06, mastery: "masenko" }, { skill: "masenko" });
  ev("Skill", "Twin-Hand Masenko", "I stabilized both wrists and the beam came out twice as clean.", { g: 0.07, mastery: "masenko", flat: 60 }, { skill: "masenko", pl: 8000 });
  ev("Skill", "Masenko Barrage Training", "I fired quick Masenko bursts one after another without losing form.", { g: 0.08, kiMax: 3, mastery: "masenko" }, { skill: "masenko", pl: 80000 });
  ev("Skill", "Masenko Mastery", "My Masenko roared out with no wasted motion, bright and deadly.", { g: 0.1, mastery: "masenko", kiMax: 4 }, { skill: "masenko", pl: 800000 });

  // ------------------------------------------------------------------ solar_flare (8)
  ev("Skill", "Blinding Spark", "I threw my hands to my forehead and a white flash lit up the whole field.", { skill: "solar_flare", ki: -0.05 }, { noSkill: "solar_flare", pl: 1500 });
  ev("Skill", "Sloppy Solar Flare", "I flashed too early and blinded myself as much as the other guy.", { g: 0.02, hp: -0.05 }, { skill: "solar_flare" });
  ev("Skill", "Solar Flare Timing", "I practiced popping the flash at the exact moment before impact.", { g: 0.04, mastery: "solar_flare" }, { skill: "solar_flare" });
  ev("Skill", "Solar Flare Escape", "Surrounded by bandits, I dropped a Solar Flare and vanished into the light.", { g: 0.03, ki: -0.08 }, { skill: "solar_flare" });
  ev("Skill", "Solar Flare Counter", "I blinded a charging fighter mid-swing and made him eat the dirt.", { g: 0.05, mastery: "solar_flare" }, { skill: "solar_flare" });
  ev("Skill", "Controlled Solar Flare", "I learned to keep the flash tight so I could still see through it.", { g: 0.06, mastery: "solar_flare", kiMax: 2 }, { skill: "solar_flare", pl: 20000 });
  ev("Skill", "Solar Flare Feint", "I faked a charge, flashed, and landed a clean hit while they covered their eyes.", { g: 0.07, mastery: "solar_flare" }, { skill: "solar_flare", pl: 200000 });
  ev("Skill", "Solar Flare Mastery", "My flash became instant and precise, a heartbeat of light I could weaponize.", { g: 0.09, mastery: "solar_flare", kiMax: 3 }, { skill: "solar_flare", pl: 2000000 });

  // ------------------------------------------------------------------ instant (8)
  ev("Skill", "First Vanishing Step", "I locked onto a distant Ki and, for a blink, I wasn't where I started.", { skill: "instant", ki: -0.15 }, { noSkill: "instant", pl: 3000000 });
  ev("Skill", "Instant Transmission Misfire", "I tried to teleport and landed in a lake, coughing and furious.", { hp: -0.08, g: 0.02 }, { skill: "instant" });
  ev("Skill", "Short-Hop Transmission", "I practiced blinking across the training field, one short jump at a time.", { g: 0.04, mastery: "instant", ki: -0.05 }, { skill: "instant" });
  ev("Skill", "Instant Transmission Dodge", "A fist came at my face and I popped behind the attacker on instinct.", { g: 0.05, mastery: "instant" }, { skill: "instant" });
  ev("Skill", "Teleporting Past Bandits", "I blinked between three bandits, tapping each one before they understood.", { g: 0.06, ki: -0.1 }, { skill: "instant" });
  ev("Skill", "Long-Range Instant Transmission", "I reached for a Ki miles away and arrived without falling on my face.", { g: 0.07, mastery: "instant", kiMax: 4 }, { skill: "instant", pl: 10000000 });
  ev("Skill", "Instant Transmission Assault", "I chained two teleports in one exchange and hit from an impossible angle.", { g: 0.08, mastery: "instant", flat: 120 }, { skill: "instant", pl: 100000000 });
  ev("Skill", "Instant Transmission Mastery", "Distance stopped mattering; if I could feel it, I could be there.", { g: 0.1, mastery: "instant", kiMax: 6 }, { skill: "instant", pl: 1000000000 });

  // ------------------------------------------------------------------ kienzan (8)
  ev("Skill", "Edge of the Disc", "I flattened my Ki into a spinning disc that hummed like a blade.", { skill: "kienzan", ki: -0.15 }, { noSkill: "kienzan", pl: 20000000 });
  ev("Skill", "Wobbly Kienzan Throw", "My first Kienzan wobbled in the air, but it still sliced a tree clean.", { g: 0.03, ki: -0.1 }, { skill: "kienzan" });
  ev("Skill", "Kienzan Edge Control", "I learned to keep the disc stable so it wouldn't curve back at me.", { g: 0.04, mastery: "kienzan" }, { skill: "kienzan" });
  ev("Skill", "Kienzan in a Scramble", "A bandit ducked my punch, so I threw a low Kienzan that forced him to leap.", { g: 0.05, ki: -0.12 }, { skill: "kienzan" });
  ev("Skill", "Quiet Kienzan Practice", "I spent hours shaping silent discs until they spun perfectly flat.", { g: 0.05, mastery: "kienzan", kiMax: 2 }, { skill: "kienzan" });
  ev("Skill", "Double Kienzan", "I formed two discs at once and kept both of them under control.", { g: 0.07, mastery: "kienzan", ki: -0.1 }, { skill: "kienzan", pl: 80000000 });
  ev("Skill", "Homing Kienzan Feint", "I guided the disc's path with tiny Ki nudges, making it hard to read.", { g: 0.08, mastery: "kienzan", flat: 100 }, { skill: "kienzan", pl: 300000000 });
  ev("Skill", "Kienzan Mastery", "My disc cut through the air like it had a mind of its own.", { g: 0.1, mastery: "kienzan", kiMax: 5 }, { skill: "kienzan", pl: 1000000000 });

  // ------------------------------------------------------------------ galick (8)
  ev("Skill", "Saiyan Pride Blast", "I pulled my hands back and let a purple beam erupt with pure Saiyan pride.", { skill: "galick", ki: -0.12 }, { noSkill: "galick", pl: 6000, race: "saiyan" });
  ev("Skill", "Wild Galick Gun", "My Galick Gun blasted a crater wider than I meant, but the power was real.", { g: 0.03, ki: -0.1 }, { skill: "galick" });
  ev("Skill", "Galick Gun Stance Work", "I drilled the stance until the purple charge gathered without leaking.", { g: 0.04, mastery: "galick" }, { skill: "galick" });
  ev("Skill", "Galick Gun in a Dust-Up", "A tough fighter laughed at me, then ate a Galick Gun to the chest.", { g: 0.06, ki: -0.12 }, { skill: "galick" });
  ev("Skill", "Galick Gun Pressure Drill", "I learned to fire the beam while taking hits, keeping my aim steady.", { g: 0.05, mastery: "galick", hp: -0.05 }, { skill: "galick" });
  ev("Skill", "Condensed Galick Gun", "I compressed the purple blast until it punched harder than before.", { g: 0.07, mastery: "galick", flat: 90 }, { skill: "galick", pl: 50000 });
  ev("Skill", "Galick Gun Surge", "The beam came out roaring, and I felt my Saiyan blood answer it.", { g: 0.08, mastery: "galick", kiMax: 3 }, { skill: "galick", pl: 500000 });
  ev("Skill", "Galick Gun Mastery", "My Galick Gun hit like a royal decree, clean and overwhelming.", { g: 0.1, mastery: "galick", kiMax: 5 }, { skill: "galick", pl: 5000000 });

  // ------------------------------------------------------------------ death_beam (8)
  ev("Skill", "Cold Finger Beam", "I pointed one finger and a thin needle of Ki shot out before I smiled.", { skill: "death_beam", ki: -0.1 }, { noSkill: "death_beam", pl: 150000, race: "frost" });
  ev("Skill", "Shaky Death Beam", "My Death Beam grazed the target, but the speed of it surprised even me.", { g: 0.03, ki: -0.08 }, { skill: "death_beam" });
  ev("Skill", "Death Beam Precision Drill", "I practiced firing at pebbles until my finger stopped trembling.", { g: 0.04, mastery: "death_beam" }, { skill: "death_beam" });
  ev("Skill", "Death Beam Warning Shot", "A bandit froze when my Death Beam punched a hole in the wall beside his head.", { g: 0.05, ki: -0.1 }, { skill: "death_beam" });
  ev("Skill", "Death Beam Quick Draw", "I learned to fire the beam without a tell, just a finger and a flash.", { g: 0.06, mastery: "death_beam" }, { skill: "death_beam" });
  ev("Skill", "Piercing Death Beam", "I tightened the beam until it drilled through stone like paper.", { g: 0.07, mastery: "death_beam", flat: 120 }, { skill: "death_beam", pl: 1000000 });
  ev("Skill", "Death Beam Barrage", "I fired a streak of thin beams, each one sharper than the last.", { g: 0.08, mastery: "death_beam", kiMax: 3 }, { skill: "death_beam", pl: 10000000 });
  ev("Skill", "Death Beam Mastery", "My Death Beam became a silent line of ruin, fast and exact.", { g: 0.1, mastery: "death_beam", kiMax: 5 }, { skill: "death_beam", pl: 100000000 });

  // ------------------------------------------------------------------ regen (8)
  ev("Skill", "First Regrowth", "I focused through the pain and felt torn flesh knit itself back together.", { skill: "regen", hp: 0.15 }, { noSkill: "regen", pl: 100, race: "namek" });
  ev("Skill", "Itchy Regeneration", "My arm healed up mid-fight, itching like crazy while the skin closed.", { hp: 0.1, g: 0.02 }, { skill: "regen" });
  ev("Skill", "Regeneration Breathing", "I learned to stay calm while regenerating, wasting less Ki in the process.", { hp: 0.12, mastery: "regen", ki: 0.05 }, { skill: "regen" });
  ev("Skill", "Regeneration in a Brawl", "A bandit broke my hand, and he went pale when I grew it right back.", { hp: 0.15, g: 0.03 }, { skill: "regen" });
  ev("Skill", "Fast Tissue Regrowth", "I pushed my regeneration harder and the wound closed before the blood dried.", { hp: 0.18, mastery: "regen" }, { skill: "regen" });
  ev("Skill", "Battle Regeneration", "I took a nasty hit, regenerated, and came back angrier than before.", { hp: 0.2, g: 0.06, mastery: "regen" }, { skill: "regen", pl: 5000 });
  ev("Skill", "Efficient Regeneration", "I could heal deep damage now without draining myself dry.", { hp: 0.2, mastery: "regen", kiMax: 3 }, { skill: "regen", pl: 50000 });
  ev("Skill", "Regeneration Mastery", "My body rebuilt itself with eerie calm, like damage was just a suggestion.", { hp: 0.25, g: 0.08, mastery: "regen" }, { skill: "regen", pl: 500000 });

  // ------------------------------------------------------------------ spirit_bomb (8)
  ev("Skill", "Borrowed Spark of Life", "I raised my hands and felt tiny bits of energy answer from all around me.", { skill: "spirit_bomb", ki: -0.2 }, { noSkill: "spirit_bomb", pl: 100000000 });
  ev("Skill", "Flickering Spirit Bomb", "My Spirit Bomb sputtered in my palms, but I kept it together long enough to throw.", { g: 0.03, ki: -0.15 }, { skill: "spirit_bomb" });
  ev("Skill", "Gathering Energy Slowly", "I stood still and learned to ask for energy without forcing it.", { g: 0.04, mastery: "spirit_bomb", ki: 0.05 }, { skill: "spirit_bomb" });
  ev("Skill", "Spirit Bomb Under Fire", "Taking hits while charging the Spirit Bomb taught me ugly patience.", { g: 0.05, hp: -0.08, mastery: "spirit_bomb" }, { skill: "spirit_bomb" });
  ev("Skill", "Spirit Bomb in the Wild", "I drew energy from trees, wind, and earth, and the orb grew heavy in my hands.", { g: 0.06, ki: -0.1, mastery: "spirit_bomb" }, { skill: "spirit_bomb" });
  ev("Skill", "Steady Spirit Bomb", "I held the orb above my head without shaking, feeling the world breathe with me.", { g: 0.07, mastery: "spirit_bomb", kiMax: 4 }, { skill: "spirit_bomb", pl: 500000000 });
  ev("Skill", "Massive Spirit Bomb", "The sphere swelled brighter, fed by everything living nearby.", { g: 0.09, mastery: "spirit_bomb", flat: 150 }, { skill: "spirit_bomb", pl: 2000000000 });
  ev("Skill", "Spirit Bomb Mastery", "I gathered the world's energy like it trusted me, and the orb felt alive.", { g: 0.1, mastery: "spirit_bomb", kiMax: 6 }, { skill: "spirit_bomb", pl: 10000000000 });

  // ------------------------------------------------------------------ scan (8, no learn event)
  ev("Skill", "Scouter Scan Calibration", "I tweaked my scouter lens until the numbers stopped jumping around.", { g: 0.02, ki: 0.05 }, { skill: "scan" });
  ev("Skill", "Quick Enemy Scan", "I scanned a thug before he moved and knew exactly how hard to hit.", { g: 0.03, mastery: "scan" }, { skill: "scan" });
  ev("Skill", "Scan Through the Dust", "Even in a cloud of dirt, my scouter picked out the strongest aura.", { g: 0.04, ki: 0.03 }, { skill: "scan" });
  ev("Skill", "Scan During a Bar Fight", "I read power levels in the chaos and dodged the one guy who mattered.", { g: 0.05, mastery: "scan" }, { skill: "scan" });
  ev("Skill", "Advanced Scouter Reading", "I learned to read fluctuations, not just the big number on the lens.", { g: 0.06, mastery: "scan", kiMax: 2 }, { skill: "scan", pl: 5000 });
  ev("Skill", "Scan Weak Point Insight", "My scouter caught a dip in the enemy's Ki right before I struck.", { g: 0.07, flat: 60, mastery: "scan" }, { skill: "scan", pl: 50000 });
  ev("Skill", "Perfect Scan Timing", "I scanned, moved, and hit in one clean rhythm.", { g: 0.08, mastery: "scan", ki: 0.05 }, { skill: "scan", pl: 500000 });
  ev("Skill", "Scouter Overread", "I pushed the scouter too hard and it sparked, but I got the read I needed.", { g: 0.04, hp: -0.05 }, { skill: "scan" });

  // ------------------------------------------------------------------ pole_strike (8, no learn event)
  ev("Skill", "Power Pole Warmup", "I spun the Power Pole around my shoulders until the grip felt natural again.", { g: 0.02, hp: 0.03 }, { skill: "pole_strike" });
  ev("Skill", "Pole Strike in a Skirmish", "I cracked a bandit across the ribs with the Power Pole and kept moving.", { g: 0.04, mastery: "pole_strike" }, { skill: "pole_strike" });
  ev("Skill", "Extend and Smack", "I called the pole to extend mid-swing and clipped a target way out of reach.", { g: 0.05, ki: -0.03 }, { skill: "pole_strike" });
  ev("Skill", "Pole Strike Footwork", "I learned to step in with the pole, not just swing it wildly.", { g: 0.04, mastery: "pole_strike" }, { skill: "pole_strike" });
  ev("Skill", "Power Pole Vault Hit", "I vaulted over a thug and came down with a clean pole strike.", { g: 0.06, mastery: "pole_strike", hp: 0.02 }, { skill: "pole_strike", pl: 2000 });
  ev("Skill", "Pole Strike Pressure", "I kept a crowd back with quick pole jabs, never letting them close in.", { g: 0.07, flat: 50, mastery: "pole_strike" }, { skill: "pole_strike", pl: 20000 });
  ev("Skill", "Power Pole Mastery", "The pole moved like part of my arms, fast, long, and precise.", { g: 0.08, mastery: "pole_strike", kiMax: 2 }, { skill: "pole_strike", pl: 200000 });
  ev("Skill", "Pole Strike Reckoning", "I overextended the pole and strained my shoulder, but the hit landed hard.", { g: 0.05, hp: -0.06 }, { skill: "pole_strike" });

  // ------------------------------------------------------------------ mixed / consequences (14)
  ev("Skill", "Kamehameha After Solar Flare", "I blinded him with a flash, then finished it with a point-blank Kamehameha.", { g: 0.07, ki: -0.15 }, { skill: "solar_flare" });
  ev("Skill", "Masenko Teleport Combo", "I blinked behind the target and let a Masenko loose before he turned.", { g: 0.08, ki: -0.12 }, { skill: "instant" });
  ev("Skill", "Ki Sense and Kienzan", "I felt his aura shift and threw a Kienzan right where he was about to be.", { g: 0.07, mastery: "kienzan" }, { skill: "ki_sense" });
  ev("Skill", "Galick Gun Finisher", "I softened him up with a pole strike, then ended it with a Galick Gun.", { g: 0.08, ki: -0.12 }, { skill: "pole_strike" });
  ev("Skill", "Death Beam From the Blind Spot", "I used Solar Flare glare to hide the angle of my Death Beam.", { g: 0.08, ki: -0.1 }, { skill: "death_beam" });
  ev("Skill", "Regeneration After Spirit Bomb", "Charging the Spirit Bomb left me open, but my regeneration kept me in the fight.", { hp: 0.15, ki: -0.2 }, { skill: "spirit_bomb" });
  ev("Skill", "Scouter-Guided Kamehameha", "My scouter read his movement and my Kamehameha landed dead center.", { g: 0.06, mastery: "kamehameha" }, { skill: "scan" });
  ev("Skill", "Sacred Water and Regeneration", "Between sacred water and regeneration, my body refused to stay broken.", { hp: 0.2, g: 0.04 }, { skill: "regen" });
  ev("Skill", "Too Much Ki Burn", "I spammed my techniques until my tank ran dry and my knees buckled.", { ki: -0.5, hp: -0.05 }, { skill: "kamehameha" });
  ev("Skill", "Copied Technique Trouble", "A rival watched my moves all fight and threw my own technique back at me.", { hp: -0.1, g: 0.03 }, { skill: "galick" });
  ev("Skill", "Kid Wants a Lesson", "A kid begged me to teach him my move, so I spent the afternoon showing the basics.", { g: 0.02, ki: 0.05 }, { skill: "masenko" });
  ev("Skill", "Tournament Skill Showcase", "I used my signature technique in a tournament match and the crowd lost it.", { g: 0.06, flat: 100 }, { skill: "kamehameha", pl: 1000 });
  ev("Skill", "Overcharged Beam Fatigue", "I poured too much into one blast and felt my Ki veins ache afterward.", { ki: -0.5, g: 0.04 }, { skill: "kienzan" });
  ev("Skill", "Instant Transmission Rescue", "I blinked in, grabbed a hurt fighter, and blinked out before the blast landed.", { hp: 0.05, ki: -0.15, mastery: "instant" }, { skill: "instant" });
})();