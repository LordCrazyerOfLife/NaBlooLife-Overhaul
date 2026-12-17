/* [mod] Arcana data (magic-data.js): schools, spells, arcane jobs and the yearly event pool, as plain data.
 * Loaded before magic.js. It holds no logic beyond small `when` tests. All text is a localisation key (MAGIC_*),
 * see localisation/english/magic_l_english.yml. Effects (fx) are applied by magic.js:
 *   hap hea sma loo (stat change), money (USD, inflation-scaled), mana, strain, notice, skill (focus school),
 *   hex ("frail" | "whisper" | "luck"), mentor (1 = gain a mentor).
 */
(() => {
  "use strict";
  if (window.FL_MAGIC_DATA) return;

  const SCHOOLS = [
    { id: "ember", icon: "emoji/1f525.png" },
    { id: "tide", icon: "emoji/1f30a.png" },
    { id: "root", icon: "emoji/1f9ea.png" },
    { id: "veil", icon: "emoji/1f52e.png" },
    { id: "grave", icon: "emoji/1f47b.png" },
  ];

  // 30 spells, 6 per school (skill 5/20/35/50/65/80). basic = anyone may learn it, ult = only through the Tome once you are
  // an Archmage. A Potions Master learns only the basic spells. bad = illegal (raises Notice). money is a base USD gain.
  const SPELLS = [
    { id: "candle", school: "ember", lvl: 5, mana: 6, strain: 2, notice: 0, basic: 1, fx: { hap: 2 } },
    { id: "glow", school: "ember", lvl: 20, mana: 10, strain: 3, notice: 0, basic: 1, fx: { hea: 2, hap: 1 } },
    { id: "flashbolt", school: "ember", lvl: 35, mana: 16, strain: 5, notice: 10, fx: { hap: 3 } },
    { id: "forgefire", school: "ember", lvl: 50, mana: 22, strain: 7, notice: 2, fx: { money: 1500 } },
    { id: "cinder", school: "ember", lvl: 65, mana: 30, strain: 10, notice: 8, fx: { money: 3000 } },
    { id: "inferno", school: "ember", lvl: 80, mana: 40, strain: 14, notice: 30, ult: 1, bad: 1, fx: { money: 8000 } },
    { id: "soothe", school: "tide", lvl: 5, mana: 6, strain: 2, notice: 0, basic: 1, fx: { hea: 3 } },
    { id: "mend", school: "tide", lvl: 20, mana: 10, strain: 3, notice: 2, basic: 1, fx: { hea: 8 } },
    { id: "rainmaker", school: "tide", lvl: 35, mana: 16, strain: 5, notice: 4, fx: { money: 4000 } },
    { id: "cleanse", school: "tide", lvl: 50, mana: 22, strain: 7, notice: 2, fx: { hea: 4, unhex: 1 } },
    { id: "galeward", school: "tide", lvl: 65, mana: 30, strain: 10, notice: 3, fx: { hea: 6, hap: 3 } },
    { id: "tideward", school: "tide", lvl: 80, mana: 40, strain: 14, notice: 4, ult: 1, fx: { hea: 12, unhex: 1 } },
    { id: "sprout", school: "root", lvl: 5, mana: 6, strain: 2, notice: 0, basic: 1, fx: { money: 300 } },
    { id: "bloomcharm", school: "root", lvl: 20, mana: 10, strain: 3, notice: 1, basic: 1, fx: { loo: 5, hap: 2 } },
    { id: "thornwall", school: "root", lvl: 35, mana: 16, strain: 5, notice: 3, fx: { hap: 3 } },
    { id: "beastcalm", school: "root", lvl: 50, mana: 22, strain: 7, notice: 2, fx: { hap: 4, sma: 1 } },
    { id: "wildgrowth", school: "root", lvl: 65, mana: 30, strain: 10, notice: 5, fx: { money: 5000 } },
    { id: "heartwood", school: "root", lvl: 80, mana: 40, strain: 14, notice: 3, ult: 1, fx: { hea: 15 } },
    { id: "glamour", school: "veil", lvl: 5, mana: 6, strain: 2, notice: 1, basic: 1, fx: { loo: 4 } },
    { id: "whisper", school: "veil", lvl: 20, mana: 10, strain: 3, notice: 3, basic: 1, fx: { sma: 2, hap: 2 } },
    { id: "silvertongue", school: "veil", lvl: 35, mana: 16, strain: 5, notice: 10, fx: { money: 2500 } },
    { id: "fade", school: "veil", lvl: 50, mana: 22, strain: 7, notice: 15, bad: 1, fx: { money: 3500 } },
    { id: "dreamweave", school: "veil", lvl: 65, mana: 30, strain: 10, notice: 3, fx: { hap: 6 } },
    { id: "mindnudge", school: "veil", lvl: 80, mana: 40, strain: 14, notice: 35, ult: 1, bad: 1, fx: { money: 15000 } },
    { id: "seance", school: "grave", lvl: 5, mana: 6, strain: 2, notice: 1, basic: 1, fx: { hap: 2 } },
    { id: "omen", school: "grave", lvl: 20, mana: 10, strain: 3, notice: 2, basic: 1, fx: { sma: 3 } },
    { id: "hex", school: "grave", lvl: 35, mana: 16, strain: 5, notice: 20, bad: 1, fx: { hap: 3 } },
    { id: "spiritward", school: "grave", lvl: 50, mana: 22, strain: 7, notice: 3, fx: { hea: 5, hap: 3 } },
    { id: "soullantern", school: "grave", lvl: 65, mana: 30, strain: 10, notice: 3, fx: { sma: 4, hap: 4 } },
    { id: "bindfate", school: "grave", lvl: 80, mana: 40, strain: 14, notice: 25, ult: 1, bad: 1, fx: { money: 10000 } },
  ];

  // arcane side careers. need = skill in `school`. pay = base USD a year (scaled by rank and inflation).
  const JOBS = [
    { id: "healer", school: "tide", need: 20, pay: 22000, strain: 3 },
    { id: "apothecary", school: "root", need: 20, pay: 26000, strain: 2 },
    { id: "illusionist", school: "veil", need: 20, pay: 30000, strain: 3 },
    { id: "wardsmith", school: "ember", need: 30, pay: 38000, strain: 5 },
    { id: "medium", school: "grave", need: 25, pay: 28000, strain: 6 },
    { id: "warden", school: "ember", need: 25, pay: 45000, strain: 4, clean: 1 },
    { id: "professor", school: "root", need: 60, pay: 70000, strain: 3, smarts: 65 },
    { id: "courtmage", school: "veil", need: 85, pay: 150000, strain: 7 },
  ];

  const CIRCLES = [
    { id: "lantern", icon: "emoji/1f56f-fe0f.png", notice: 0 },
    { id: "court", icon: "emoji/1f52e.png", notice: 6 },
    { id: "wardens", icon: "emoji/1f4dc.png", notice: -8, clean: 1 },
  ];

  // yearly event pool. w = weight. a / b = the two choices: fx (applied), p/pfail (optional: chance a succeeds, else pfail).
  // duel / raid are special outcomes handled in magic.js. when(c, st) gets the magic record and state.
  const EVENTS = [
    { id: "mentor", w: 8, when: (c) => !c.mentor, a: { fx: { mentor: 1, skill: 3 } }, b: { fx: {} } },
    { id: "tome", w: 7, when: () => true, a: { fx: { skill: 4, strain: 8 } }, b: { fx: { money: 2500 } } },
    { id: "lantern", w: 6, when: () => true, a: { fx: { hap: 6, strain: -6 } }, b: { fx: {} } },
    { id: "ally", w: 5, when: (c) => c.lvl >= 30, a: { fx: { hap: 4, mana: 20, strain: -4 } }, b: { fx: {} } },
    { id: "scout", w: 5, when: (c) => c.lvl >= 25, a: { fx: { money: 5000, skill: 4 } }, b: { fx: {} } },
    { id: "potion", w: 6, when: (c) => (c.sk.root || 0) >= 15, a: { fx: { money: 4000, strain: 5 } }, b: { fx: { money: 2500, hap: 2 } } },
    { id: "rival", w: 7, when: (c) => c.lvl >= 15, a: { duel: 1 }, b: { fx: { hap: -2 } } },
    { id: "journalist", w: 5, when: (c) => c.notice >= 20, a: { fx: { notice: 15, money: 1500 } }, b: { fx: {} } },
    { id: "politics", w: 6, when: (c) => !!c.group, a: { fx: { skill: 2, notice: 5 } }, b: { fx: { hap: -1 } } },
    { id: "dream", w: 6, when: () => true, a: { fx: { skill: 1, hap: 2 } }, b: { fx: {} } },
    { id: "backfire", w: 9, when: (c) => c.lvl < 60, a: { fx: { hea: -4, strain: 6 } }, b: { fx: { hap: 1 } } },
    { id: "inspect", w: 6, when: (c) => c.notice >= 25, a: { fx: { notice: -8, money: -800 } }, b: { raid: 0.5, fx: { notice: -4 } } },
    { id: "cursedobj", w: 6, when: () => true, a: { fx: { hex: "luck", strain: 10 } }, b: { fx: { hap: 2 } } },
    { id: "hexrival", w: 5, when: (c) => c.lvl >= 15, a: { fx: { money: -1500 } }, b: { fx: { hex: "whisper" } } },
    { id: "blackmail", w: 4, when: (c) => c.notice >= 15, a: { fx: { money: -3000 } }, b: { fx: { notice: 12 } } },
    { id: "collapse", w: 4, when: (c) => c.strain >= 70, a: { fx: { hea: -3, strain: -25 } }, b: { fx: { hea: -12, strain: -5 } } },
  ];

  // familiars: a bonded companion with one passive bonus (applied in magic.js)
  const FAMILIARS = ["cat", "owl", "raven", "toad", "fox"];

  // 30 potion recipes. lvl = Rootlore skill needed to learn it. temp = the right heat (0 cool, 1 warm, 2 hot), h/r/p = herbs,
  // reagents and animal parts it uses. basic = anyone may learn it, ult = only through the Tome as an Archmage. A Spellcaster
  // learns only the basic recipes. sell = USD, fx = drinking effect, bad = illegal, animal = turns its target into an animal.
  const RECIPES = [
    { id: "heal", lvl: 5, temp: 1, h: 2, r: 0, p: 0, mana: 9, sell: 300, basic: 1, fx: { hea: 8 } },
    { id: "cheer", lvl: 6, temp: 0, h: 2, r: 0, p: 0, mana: 9, sell: 300, basic: 1, fx: { hap: 8 } },
    { id: "wit", lvl: 8, temp: 1, h: 2, r: 0, p: 0, mana: 10, sell: 400, basic: 1, fx: { sma: 3 } },
    { id: "glow", lvl: 10, temp: 0, h: 3, r: 0, p: 0, mana: 10, sell: 500, basic: 1, fx: { loo: 6 } },
    { id: "calm", lvl: 12, temp: 0, h: 2, r: 0, p: 0, mana: 11, sell: 500, basic: 1, fx: { strain: -20 } },
    { id: "vigor", lvl: 14, temp: 2, h: 3, r: 0, p: 0, mana: 11, sell: 700, basic: 1, fx: { hea: 10 } },
    { id: "sleep", lvl: 16, temp: 0, h: 2, r: 0, p: 0, mana: 12, sell: 600, basic: 1, fx: { hap: 5, strain: -10 } },
    { id: "salve", lvl: 18, temp: 1, h: 3, r: 0, p: 0, mana: 12, sell: 450, basic: 1, fx: { hea: 5 } },
    { id: "focus", lvl: 20, temp: 2, h: 2, r: 0, p: 0, mana: 13, sell: 650, basic: 1, fx: { sma: 2 } },
    { id: "sweet", lvl: 22, temp: 0, h: 2, r: 0, p: 0, mana: 13, sell: 400, basic: 1, fx: { hap: 5 } },
    { id: "luck", lvl: 25, temp: 1, h: 2, r: 2, p: 0, mana: 14, sell: 1200, fx: { money: 1500 } },
    { id: "love", lvl: 28, temp: 1, h: 3, r: 2, p: 0, mana: 15, sell: 5000, bad: 1, fx: { hap: 6, notice: 15 } },
    { id: "dream", lvl: 30, temp: 0, h: 2, r: 2, p: 0, mana: 15, sell: 1500, fx: { hap: 10, strain: -10 } },
    { id: "bright", lvl: 32, temp: 0, h: 2, r: 1, p: 0, mana: 16, sell: 900, fx: { loo: 4 } },
    { id: "ironhide", lvl: 34, temp: 2, h: 2, r: 2, p: 1, mana: 16, sell: 1400, fx: { hea: 12 } },
    { id: "sage", lvl: 36, temp: 1, h: 3, r: 2, p: 0, mana: 17, sell: 1300, fx: { sma: 4 } },
    { id: "joyroot", lvl: 38, temp: 1, h: 3, r: 2, p: 0, mana: 17, sell: 1500, fx: { hap: 12 } },
    { id: "swift", lvl: 40, temp: 2, h: 2, r: 1, p: 1, mana: 18, sell: 1100, fx: { hap: 4, hea: 6 } },
    { id: "frost", lvl: 42, temp: 0, h: 2, r: 2, p: 0, mana: 18, sell: 1300, fx: { strain: -30 } },
    { id: "ember", lvl: 44, temp: 2, h: 2, r: 2, p: 1, mana: 19, sell: 1500, fx: { hea: 10, hap: 4 } },
    { id: "moon", lvl: 46, temp: 0, h: 3, r: 1, p: 1, mana: 19, sell: 1400, fx: { strain: -15, hea: 6 } },
    { id: "bold", lvl: 48, temp: 2, h: 2, r: 1, p: 1, mana: 20, sell: 1200, fx: { hap: 6, sma: 1 } },
    { id: "antidote", lvl: 50, temp: 1, h: 2, r: 2, p: 2, mana: 20, sell: 2000, fx: { hea: 15 } },
    { id: "perfume", lvl: 52, temp: 1, h: 2, r: 1, p: 1, mana: 21, sell: 2200, fx: { loo: 7, hap: 3 } },
    { id: "beast", lvl: 55, temp: 2, h: 2, r: 2, p: 3, mana: 21, sell: 3000, bad: 1, animal: 1, fx: { notice: 10 } },
    { id: "longlife", lvl: 70, temp: 1, h: 3, r: 3, p: 2, mana: 25, sell: 6000, ult: 1, fx: { hea: 25 } },
    { id: "beauty", lvl: 72, temp: 0, h: 3, r: 3, p: 2, mana: 26, sell: 5500, ult: 1, fx: { loo: 15 } },
    { id: "genius", lvl: 75, temp: 2, h: 3, r: 3, p: 2, mana: 26, sell: 5500, ult: 1, fx: { sma: 10 } },
    { id: "fountain", lvl: 80, temp: 1, h: 3, r: 3, p: 3, mana: 28, sell: 9000, ult: 1, bad: 1, fx: { money: 20000, notice: 10 } },
    { id: "rebirth", lvl: 85, temp: 1, h: 4, r: 3, p: 3, mana: 29, sell: 8000, ult: 1, fx: { hea: 30, strain: -40 } },
  ];

  window.FL_MAGIC_DATA = { FAMILIARS, RECIPES, SCHOOLS, SPELLS, JOBS, CIRCLES, EVENTS };
})();
