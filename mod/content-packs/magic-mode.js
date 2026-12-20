/* [mod] Magic Mode for NaBlooLife (magic-mode.js) — based on BitLife's Magic Mode update (Nov 16, 2026).
 *
 * A magic layer on top of a normal life:
 *  - 32 spells (tiers 1-3) cast on every person you know: family, friends, lovers, spouse,
 *    boss and coworkers. Each spell changes your relationship and leaves a mark on the target;
 *    the mark plays out the next year (they find out, snap out of it, turn back...).
 *  - Potions: a familiar forages ingredients once a year, you bond with it, and you brew 15
 *    recipes in three tiers. Drink it yourself or test it on someone else.
 *  - Covens: 3 Good and 3 Evil covens. Joining is open to fresh-start witches. Every year
 *    there is a trial: pass for standing and power, fail and you may be expelled (you can
 *    join again later, fresh-start witches welcome).
 *  - Ranks: Normie -> Adept (100 power) -> Supreme (300 power). Rank sets casts per year
 *    and which spell and potion tiers you can use.
 *  - Legacy: when you die, your Tome (recipes, power, ingredients, familiar) passes to your
 *    eldest child (18+). A new life with the same family name inherits it.
 *
 * Entry: Occupation > Special Careers > Magic Mode (wraps openSpecialCareers).
 * State: state.magic (plain JSON, travels with the save).
 * API: window.FL_MAGIC = { open, state, tick, castSpell, brewPotion, adoptFamiliar, forage,
 *        bondFamiliar, joinCoven, leaveCoven, people, rankOf, RANKS, SPELLS, POTIONS,
 *        INGREDIENTS, COVENS }.
 */
(() => {
  "use strict";
  if (window.FL_MAGIC) return;

  // ------------------------------------------------------------------ helpers
  const rnd = Math.random;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, Math.round(Number(v) || 0)));
  const ch = (p) => rnd() < p;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const money = (n) => (typeof usd === "function" ? usd(Math.round(Number(n) || 0)) : "$" + Math.round(Number(n) || 0).toLocaleString("en-US"));
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const snd = (n) => { try { typeof play === "function" && play(n); } catch {} };
  const warn = (w, e) => { try { console.warn("[magic] " + w, e); } catch {} };
  const sayIt = (s) => { try { typeof say === "function" && say(s); } catch {} };
  const render = () => { try { typeof renderStats === "function" && renderStats(); } catch {} };
  const note = (t, m, cb) => { try { typeof notice === "function" && notice(t, m, cb || null, true); } catch (e) { warn("notice", e); } };
  const card = (o) => {
    try {
      if (typeof jCard === "function") jCard({ tag: "Magic Mode", iconSrc: "emoji/1fa84.png", ...o });
    } catch (e) {
      warn("card", e);
    }
  };
  const yearNow = () => Math.round((Number(state.birthYear) || 2000) + (Number(state.age) || 0));
  const LEGACY_KEY = "fl-magic-tome";
  const ICON = "magic/wand.png";
  const ico = (art, hex) => `<img src="${art}" alt="" style="object-fit:contain" onerror="this.onerror=null;this.src='emoji/${hex}.png'">`;
  const icoE = (hex, art) => (art ? ico(art, hex) : `<img src="emoji/${hex}.png" alt="" style="object-fit:contain">`);
  const sec = (t) => `<div class="sec">${esc(t)}</div>`;

  // ------------------------------------------------------------------ data
  const RANKS = [
    { id: "normie", name: "Normie", at: 0, casts: 2, desc: "Every life starts as a Normie." },
    { id: "adept", name: "Adept", at: 100, casts: 3, desc: "Tier 2 spells and potions unlocked." },
    { id: "supreme", name: "Supreme", at: 300, casts: 4, desc: "Tier 3 spells and potions unlocked. The top rank." },
  ];

  const SPELLS = [
    // tier 1 — Normie
    { id: "spark", name: "Spark Fingers", tier: 1, fx: "boon", hex: "2728", desc: "Little sparks dance on your fingertips. A party trick." },
    { id: "badhair", name: "Bad Hair Hex", tier: 1, fx: "jinx", hex: "1f9f9", desc: "The target wakes up with a hairstyle they cannot fix." },
    { id: "snore", name: "Snore Curse", tier: 1, fx: "jinx", hex: "1f319", desc: "Every night, the target snores loud enough to wake the street." },
    { id: "tongue", name: "Tongue Tied", tier: 1, fx: "jinx", hex: "1f4d6", desc: "The target stumbles over every sentence for a week." },
    { id: "butter", name: "Butterfingers", tier: 1, fx: "jinx", hex: "1f9ea", desc: "The target drops everything they pick up." },
    { id: "wallet", name: "Wallet Drip", tier: 1, fx: "curse", hex: "1f4b0", desc: "Small bills keep slipping out of the target's wallet." },
    { id: "mirror", name: "Mirror Vanity", tier: 1, fx: "charm", hex: "2728", desc: "The target cannot stop looking at their reflection." },
    { id: "lovenote", name: "Love Note Whisper", tier: 1, fx: "charm", hex: "1f4d6", desc: "A sweet whisper from nowhere makes the target blush." },
    { id: "luckpenny", name: "Lucky Penny", tier: 1, fx: "boon", hex: "2b50", desc: "The target finds money and good luck all week." },
    { id: "hiccups", name: "Hiccup Hex", tier: 1, fx: "jinx", hex: "1f4a5", desc: "The target hiccups whenever they try to speak." },
    // tier 2 — Adept
    { id: "heartseeker", name: "Heartseeker Charm", tier: 2, fx: "charm", hex: "2728", desc: "The target falls for you, hard." },
    { id: "malady", name: "Malady Malediction", tier: 2, fx: "malady", hex: "1f9ea", desc: "A miserable cold lands on the target." },
    { id: "junkie", name: "Junkie Jinx", tier: 2, fx: "jinx", hex: "1f525", desc: "The target gets hooked on a bad habit." },
    { id: "croak", name: "Croak Hex", tier: 2, fx: "frog", hex: "1f438", desc: "The target turns into something smaller and greener for a while." },
    { id: "dreamwalk", name: "Dream Walk", tier: 2, fx: "dream", hex: "1f319", desc: "You walk through the target's dreams." },
    { id: "truth", name: "Truth Teller", tier: 2, fx: "truth", hex: "1f4d6", desc: "The target cannot tell a lie while the spell lasts." },
    { id: "veil", name: "Shadow Veil", tier: 2, fx: "veil", hex: "1f319", desc: "The target cannot be noticed for a day." },
    { id: "fortune", name: "Fortune Flip", tier: 2, fx: "boon", hex: "2b50", desc: "The target's luck flips upside down." },
    { id: "glamour", name: "Glamour Veil", tier: 2, fx: "charm", hex: "2728", desc: "The target looks stunning for a month." },
    { id: "calm", name: "Ward of Calm", tier: 2, fx: "boon", hex: "1f56f-fe0f", desc: "A soft ward keeps the target calm." },
    { id: "appetite", name: "Appetite Blessing", tier: 2, fx: "boon", hex: "1f372", desc: "Everything the target cooks tastes amazing." },
    { id: "coldfeet", name: "Cold Feet", tier: 2, fx: "jinx", hex: "1f32a-fe0f", desc: "The target always backs out at the last second." },
    // tier 3 — Supreme
    { id: "obliteration", name: "Obliteration Curse", tier: 3, fx: "curse", hex: "1f4a5", desc: "The dark one. The target's plans crumble to dust." },
    { id: "youth", name: "Youth Siphon", tier: 3, fx: "curse", hex: "1f56f-fe0f", desc: "You take a little of the target's years for yourself." },
    { id: "lightning", name: "Lightning Finger", tier: 3, fx: "curse", hex: "26a1", desc: "A bolt from your fingertip. Very loud, very illegal." },
    { id: "timeskip", name: "Time Skip", tier: 3, fx: "boon", hex: "1f319", desc: "A day jumps forward for the target." },
    { id: "ledger", name: "Soul Ledger", tier: 3, fx: "curse", hex: "1f4d6", desc: "Every favour the target owes you comes due at once." },
    { id: "storm", name: "Storm Call", tier: 3, fx: "curse", hex: "1f32a-fe0f", desc: "A small storm follows the target for a week." },
    { id: "crown", name: "Crown of Command", tier: 3, fx: "charm", hex: "1f451", desc: "The target obeys one reasonable request." },
    { id: "second", name: "Second Chance", tier: 3, fx: "boon", hex: "2728", desc: "A mistake is undone before it happens." },
    { id: "flame", name: "Flame Circle", tier: 3, fx: "curse", hex: "1f525", desc: "A ring of fire keeps the target away from you." },
    { id: "ward", name: "Unbreakable Ward", tier: 3, fx: "boon", hex: "1f56f-fe0f", desc: "Nothing can touch you or the target for a year." },
  ];
  const SPELL = (id) => SPELLS.find((s) => s.id === id) || null;

  const INGREDIENTS = [
    { id: "moonpetal", name: "Moonpetal", tier: 1, hex: "1f319" },
    { id: "emberroot", name: "Emberroot", tier: 1, hex: "1f525" },
    { id: "dewdrop", name: "Dewdrop", tier: 1, hex: "1f30a" },
    { id: "feather", name: "Owl Feather", tier: 1, hex: "1f989" },
    { id: "glowcap", name: "Glowcap", tier: 1, hex: "1f4a1" },
    { id: "honeycomb", name: "Honeycomb", tier: 1, hex: "1f41d" },
    { id: "beetle", name: "Beetle Shell", tier: 1, hex: "1f41b" },
    { id: "apple", name: "Wild Apple", tier: 1, hex: "1f34e" },
    { id: "starshard", name: "Star Shard", tier: 2, hex: "2b50" },
    { id: "stormglass", name: "Stormglass", tier: 2, hex: "1f32a-fe0f" },
    { id: "dreamleaf", name: "Dreamleaf", tier: 2, hex: "1f342" },
    { id: "thundersalt", name: "Thunder Salt", tier: 2, hex: "26a1" },
    { id: "sparkpowder", name: "Spark Powder", tier: 2, hex: "1f4a5" },
    { id: "phoenixash", name: "Phoenix Ash", tier: 3, hex: "1f525" },
    { id: "eclipsebloom", name: "Eclipse Bloom", tier: 3, hex: "1f319" },
    { id: "mindstone", name: "Mindstone", tier: 3, hex: "1f9e0" },
    { id: "wraithmist", name: "Wraith Mist", tier: 3, hex: "1f4a5" },
  ];
  const ING = (id) => INGREDIENTS.find((i) => i.id === id) || { id, name: id, tier: 1, hex: "2728" };

  // fx: power/surge/heal/shield work on you; the rest can go on a target or on yourself.
  const POTIONS = [
    { id: "clarity", name: "Clarity Tonic", tier: 1, fx: "power", pw: 6, hex: "1f9ea", ing: ["dewdrop", "moonpetal"], desc: "A clear head and a small boost to power." },
    { id: "cheer", name: "Warm Cheer", tier: 1, fx: "boon", hex: "1f372", ing: ["emberroot", "honeycomb"], desc: "A warm feeling that makes anyone friendlier." },
    { id: "glow", name: "Glow Brew", tier: 1, fx: "charm", hex: "2728", ing: ["glowcap", "honeycomb"], desc: "The drinker glows a little brighter to everyone." },
    { id: "luckdrop", name: "Luck Drop", tier: 1, fx: "boon", hex: "2b50", ing: ["dewdrop", "beetle"], desc: "A drop of luck on the tongue." },
    { id: "float", name: "Feather Float", tier: 1, fx: "boon", hex: "1f989", ing: ["feather", "dewdrop"], desc: "The drinker feels light and worry-free." },
    { id: "dreamwalk", name: "Dreamwalk Draught", tier: 2, fx: "dream", hex: "1f319", ing: ["dreamleaf", "moonpetal"], desc: "The drinker has vivid dreams about you." },
    { id: "stormbottle", name: "Storm in a Bottle", tier: 2, fx: "curse", hex: "1f32a-fe0f", ing: ["stormglass", "thundersalt"], desc: "A tiny storm that ruins the drinker's day." },
    { id: "starlight", name: "Starlight Serum", tier: 2, fx: "power", pw: 14, hex: "2b50", ing: ["starshard", "glowcap"], desc: "A strong boost to your power." },
    { id: "forget", name: "Fog of Forgetting", tier: 2, fx: "forget", hex: "1f4a5", ing: ["dreamleaf", "dewdrop"], desc: "The drinker forgets the last fight you had." },
    { id: "truth", name: "Honeyed Truth", tier: 2, fx: "truth", hex: "1f41d", ing: ["honeycomb", "starshard"], desc: "The drinker cannot lie while it lasts." },
    { id: "phoenix", name: "Phoenix Draught", tier: 3, fx: "heal", hex: "1f525", ing: ["phoenixash", "emberroot"], desc: "Warmth runs through your body: health and power." },
    { id: "eclipse", name: "Eclipse Elixir", tier: 3, fx: "shield", hex: "1f319", ing: ["eclipsebloom", "dewdrop"], desc: "No backlash from your magic for a year." },
    { id: "mindstone", name: "Mindstone Brew", tier: 3, fx: "power", pw: 26, hex: "1f9e0", ing: ["mindstone", "starshard"], desc: "A huge boost to your power." },
    { id: "wraithveil", name: "Wraith Veil", tier: 3, fx: "veil", hex: "1f4a5", ing: ["wraithmist", "feather"], desc: "The drinker can slip away unnoticed." },
    { id: "ashencrown", name: "Ashen Crown", tier: 3, fx: "surge", pw: 40, hex: "1f451", ing: ["phoenixash", "mindstone"], desc: "A surge of raw magic. The strongest brew in the Tome." },
  ];
  const POTION = (id) => POTIONS.find((p) => p.id === id) || null;

  const COVENS = [
    { id: "hearthlight", name: "The Hearthlight Circle", side: "good", hex: "1f56f-fe0f", desc: "Keepers of warm hearths and second chances. They test your kindness." },
    { id: "silverdawn", name: "Order of the Silver Dawn", side: "good", hex: "2b50", desc: "Wardens who protect the sleeping town from rogue magic." },
    { id: "verdant", name: "Sisters of the Verdant Path", side: "good", hex: "1f342", desc: "Herbalists and healers. They test your patience and your hands." },
    { id: "nightthorn", name: "The Nightthorn Pact", side: "evil", hex: "1f319", desc: "They deal in secrets and debts. They test your nerve." },
    { id: "redcandle", name: "Cult of the Red Candle", side: "evil", hex: "1f525", desc: "Ambitious and loud. They test your appetite for power." },
    { id: "hollowcrown", name: "The Hollow Crown", side: "evil", hex: "1f451", desc: "Old money and older curses. They test your cruelty and your manners." },
  ];
  const COVEN = (id) => COVENS.find((c) => c.id === id) || null;

  // Yearly coven trials. The "pass" choice is marked for each side.
  const TRIALS = {
    good: [
      { title: "Coven trial: the stranger", lead: "A stranger at the coven gate has lost her way and her coin. The circle watches what you do.", choices: [["Walk her home and share your bread", true], ["Point down the road and shut the gate", false], ["Ask her to pay for the help", false]] },
      { title: "Coven trial: the spilled secret", lead: "You overhear a witch's secret that could save a friend trouble. The circle asks what you heard.", choices: [["Keep it to yourself and help quietly", true], ["Trade the secret for a favour", false], ["Tell everyone at the next meeting", false]] },
      { title: "Coven trial: the sick garden", lead: "The coven's herb garden is wilting. It will take the whole night to save it.", choices: [["Stay up and tend every plant", true], ["Say a spell and go to bed", false], ["Let someone else do it", false]] },
      { title: "Coven trial: the rival witch", lead: "A rival witch insults your circle in front of the town.", choices: [["Answer with calm and let it go", true], ["Curse her on the spot", false], ["Spread a rumour about her", false]] },
    ],
    evil: [
      { title: "Coven trial: the begging hand", lead: "A debtor begs the coven for one more month. Everyone looks at you.", choices: [["Demand double or take the collateral", true], ["Give him the month, no strings", false], ["Ask the circle to decide", false]] },
      { title: "Coven trial: the stolen page", lead: "A page from a rival's Tome is on the table. You are asked to make it useful.", choices: [["Use it to humiliate the rival", true], ["Burn it and say nothing", false], ["Return it and fake a favour", false]] },
      { title: "Coven trial: the red candle", lead: "The circle lights a candle for your ambition. It asks for proof.", choices: [["Take what you want from a rival's plan", true], ["Wait for permission from the elder", false], ["Give your share away", false]] },
      { title: "Coven trial: the frightened apprentice", lead: "A young witch has broken a rule and is hiding it.", choices: [["Use the secret to hold her leash", true], ["Comfort her and hide the mistake", false], ["Report her and take her place", false]] },
    ],
  };

  const FAMILIARS = [
    { id: "cat", name: "Cat", hex: "1f408", desc: "Sharp eyes and sharper opinions. Finds ingredients in low places." },
    { id: "owl", name: "Owl", hex: "1f989", desc: "Night flyer. Brings rare herbs from the old woods." },
    { id: "toad", name: "Toad", hex: "1f438", desc: "Slow and unbothered. Knows every damp corner in town." },
  ];
  const FAM_NAMES = ["Miso", "Nox", "Pip", "Sable", "Tofu", "Wick", "Luna", "Bramble", "Onyx", "Pumpkin", "Hazel", "Ember"];

  // ------------------------------------------------------------------ state
  const R = () => {
    if (!state.magic || typeof state.magic !== "object" || Array.isArray(state.magic)) state.magic = {};
    const r = state.magic;
    if (!Number.isFinite(Number(r.power))) r.power = 0;
    if (!r.ingredients || typeof r.ingredients !== "object" || Array.isArray(r.ingredients)) r.ingredients = {};
    if (!r.potions || typeof r.potions !== "object" || Array.isArray(r.potions)) r.potions = {};
    if (!Array.isArray(r.castLog)) r.castLog = [];
    if (!Number.isFinite(Number(r.castsLeft))) r.castsLeft = maxCasts(r);
    if (!Number.isFinite(Number(r.lastAge))) r.lastAge = -1;
    if (!Number.isFinite(Number(r.lastForageYear))) r.lastForageYear = 0;
    if (!Number.isFinite(Number(r.lastBondYear))) r.lastBondYear = 0;
    if (!Number.isFinite(Number(r.shieldYear))) r.shieldYear = 0;
    if (!Number.isFinite(Number(r.expelledYear))) r.expelledYear = 0;
    if (typeof r.expelledId !== "string") r.expelledId = "";
    if (!r.familiar || typeof r.familiar !== "object") r.familiar = null;
    if (!r.coven || typeof r.coven !== "object") r.coven = null;
    if (!r.known || typeof r.known !== "object" || Array.isArray(r.known)) r.known = {};
    r.power = Math.max(0, Number(r.power) || 0);
    return r;
  };
  const rankIdx = () => (R().power >= 300 ? 2 : R().power >= 100 ? 1 : 0);
  const rankOf = () => RANKS[rankIdx()];
  function maxCasts(r) {
    const R0 = r || R();
    return RANKS[rankOffset(R0.power)].casts + (R0.familiar && Number(R0.familiar.bond) >= 70 ? 1 : 0) + (R0.coven ? 1 : 0);
  }
  const rankOffset = (power) => (power >= 300 ? 2 : power >= 100 ? 1 : 0);

  let lastError = "";
  const fail = (msg) => { lastError = String(msg || "That did not work."); return null; };
  const err = () => lastError || "That did not work.";

  function addIngredient(id, n) {
    const r = R();
    r.ingredients[id] = Math.max(0, (Number(r.ingredients[id]) || 0) + (Number(n) || 0));
    if (r.ingredients[id] <= 0) delete r.ingredients[id];
  }
  function invCount() {
    const r = R();
    return Object.keys(r.ingredients).reduce((s, k) => s + (Number(r.ingredients[k]) || 0), 0);
  }
  function invList() {
    const r = R();
    return Object.keys(r.ingredients).filter((k) => Number(r.ingredients[k]) > 0).map((k) => ING(k).name + " x" + r.ingredients[k]);
  }

  // ------------------------------------------------------------------ people (targets)
  const KIND_LABEL = { mother: "Mother", father: "Father", sibling: "Sibling", child: "Child", grandparent: "Grandparent", auntuncle: "Aunt/Uncle", cousin: "Cousin", niece: "Niece/Nephew", stepmother: "Stepmother", stepfather: "Stepfather", stepsibling: "Stepsibling" };
  function people() {
    const out = [];
    const add = (key, ref, kind) => {
      if (!ref || ref.dead) return;
      const nm = `${ref.first || ""} ${ref.last || ""}`.trim() || ref.name || "";
      if (!nm) return;
      out.push({ key, ref, name: nm, kind });
    };
    (Array.isArray(state.family) ? state.family : []).forEach((p, i) => add("fam:" + i, p, KIND_LABEL[p && p.kind] || (p && p.kind ? String(p.kind) : "Family")));
    (Array.isArray(state.friends) ? state.friends : []).forEach((p, i) => add("friend:" + i, p, "Friend"));
    (Array.isArray(state.lovers) ? state.lovers : []).forEach((p, i) => { if (p !== state.spouse) add("lover:" + i, p, "Lover"); });
    if (state.spouse && !state.spouse.dead) add("spouse", state.spouse, "Spouse");
    if (state.job && state.job.boss && state.job.boss !== state.spouse) add("boss", state.job.boss, "Boss");
    if (state.job && Array.isArray(state.job.coworkers)) state.job.coworkers.forEach((p, i) => { if (p !== state.spouse && p !== state.job.boss) add("cw:" + i, p, "Coworker"); });
    return out.slice(0, 60);
  }
  function resolve(key) {
    if (!key) return null;
    const parts = String(key).split(":");
    const k = parts[0];
    const i = Number(parts[1]);
    if (k === "fam") return (state.family || [])[i] || null;
    if (k === "friend") return (state.friends || [])[i] || null;
    if (k === "lover") return (state.lovers || [])[i] || null;
    if (k === "spouse") return state.spouse || null;
    if (k === "boss") return (state.job && state.job.boss) || null;
    if (k === "cw") return (state.job && state.job.coworkers ? state.job.coworkers[i] : null) || null;
    return null;
  }

  // ------------------------------------------------------------------ effect helpers
  const REL_DELTA = { charm: 20, curse: -25, malady: -10, jinx: -12, frog: -18, boon: 12, dream: 5, truth: 0, veil: 5 };
  function backlashChance(fx) {
    const r = R();
    if (!["curse", "jinx", "malady", "frog"].includes(fx)) return 0;
    if (Number(r.shieldYear) >= yearNow()) return 0;
    let p = 0.14;
    const cv = r.coven ? COVEN(r.coven.id) : null;
    if (cv) p += cv.side === "evil" ? 0.08 : -0.05;
    if (r.familiar && Number(r.familiar.bond) >= 70) p -= 0.05;
    return Math.max(0.02, p);
  }
  function applyMark(target, spell, fx, label, yr) {
    if (!target) return;
    const delta = REL_DELTA[fx] || 0;
    if (Number.isFinite(Number(target.rel))) target.rel = cl(Number(target.rel) + delta);
    target.magic = { spell: spell, name: label, fx, year: yr };
    if (!Array.isArray(target.magicLog)) target.magicLog = [];
    target.magicLog.push({ spell, name: label, year: yr });
    if (target.magicLog.length > 8) target.magicLog.shift();
  }
  function addPower(n) {
    const r = R();
    const before = rankIdx();
    r.power = Math.max(0, Number(r.power) + Math.round(Number(n) || 0));
    if (rankIdx() > before) {
      const rk = rankOf();
      sayIt(`I reached a new rank: ${rk.name}.`);
      note("New rank: " + rk.name, `${rk.desc} You can now cast ${rk.casts} spells a year and use tier ${rankIdx() + 1} magic.`);
    }
    r.castsLeft = Math.max(Number(r.castsLeft) || 0, 0);
    return r.power;
  }

  // ------------------------------------------------------------------ spells
  function castSpell(spellId, targetKey, opts) {
    opts = opts || {};
    const r = R();
    const sp = SPELL(spellId);
    if (!sp) return fail("Unknown spell.");
    const rk = rankIdx();
    if (sp.tier > rk + 1) return fail(`You need the ${RANKS[sp.tier - 1].name} rank for ${sp.name}.`);
    if (!opts.free && Number(r.castsLeft) <= 0) return fail("You have no casts left this year. Age up to recover.");
    const hostile = ["curse", "jinx", "malady", "frog"].includes(sp.fx);
    const target = targetKey ? resolve(targetKey) : null;
    if (hostile && !target) return fail("Pick a person for this spell.");
    if (targetKey && !target) return fail("That person is not around anymore.");
    const yr = yearNow();
    const nm = target ? `${target.first || "This person"}` : "yourself";

    applyMark(target, sp.id, sp.fx, sp.name, yr);
    if (sp.id === "heartseeker" && target) target.crushYear = yr;
    if (sp.id === "youth" && target && state.stats) { state.stats.Looks = cl((Number(state.stats.Looks) || 0) + 3); }
    if (sp.id === "ward") r.shieldYear = yr + 1;

    let gain = 3 + sp.tier * 2 + (r.coven ? 1 : 0);
    r.power += gain;
    if (!opts.free) r.castsLeft = Math.max(0, Number(r.castsLeft) - 1);
    r.castLog.push({ spell: sp.id, name: sp.name, target: target ? `${target.first || ""} ${target.last || ""}`.trim() : "yourself", year: yr, fx: sp.fx });
    if (r.castLog.length > 60) r.castLog.shift();

    let text = `${sp.name} cast on ${nm}.`;
    if (target) {
      const d = REL_DELTA[sp.fx] || 0;
      text += d ? ` Relationship ${d > 0 ? "+" : ""}${d}.` : "";
    } else {
      text += ` Power +${gain}.`;
    }
    let backfired = false;
    if (!opts.free && ch(backlashChance(sp.fx))) {
      backfired = true;
      const dmg = ri(4, 12);
      if (state.stats) state.stats.Health = cl((Number(state.stats.Health) || 0) - dmg);
      text += ` The spell kicked back: health -${dmg}.`;
    }
    render();
    return { ok: true, spell: sp.id, target: targetKey || null, power: r.power, gain, backfired, text };
  }

  // ------------------------------------------------------------------ familiar
  function adoptFamiliar(speciesId) {
    const r = R();
    const sp = FAMILIARS.find((f) => f.id === speciesId) || FAMILIARS[0];
    r.familiar = { species: sp.id, name: pick(FAM_NAMES), bond: 20, since: yearNow() };
    sayIt(`A ${sp.name.toLowerCase()} named ${r.familiar.name} bonded with me as my familiar.`);
    return r.familiar;
  }
  function forage(opts) {
    opts = opts || {};
    const r = R();
    if (!r.familiar) return fail("You do not have a familiar yet.");
    const yr = yearNow();
    if (!opts.free && Number(r.lastForageYear) === yr) return fail("Your familiar already foraged this year. Age up to send it again.");
    r.lastForageYear = yr;
    const bond = Number(r.familiar.bond) || 0;
    const rk = rankIdx();
    let count = 2 + Math.floor(bond / 35) + rk + (bond >= 70 ? 1 : 0);
    const maxTier = Math.min(3, rk + 1);
    const got = [];
    for (let i = 0; i < count; i++) {
      let tier = 1 + ri(0, maxTier - 1);
      if (ch(0.18) && tier < 3) tier += 1; // lucky find from deeper in the woods
      const pool = INGREDIENTS.filter((x) => x.tier === tier);
      const ing = pick(pool.length ? pool : INGREDIENTS.filter((x) => x.tier === 1));
      addIngredient(ing.id, 1);
      got.push(ing.name);
    }
    r.familiar.bond = cl(bond + 1);
    return { ok: true, got, bond: r.familiar.bond };
  }
  function bondFamiliar(opts) {
    opts = opts || {};
    const r = R();
    if (!r.familiar) return fail("You do not have a familiar yet.");
    const yr = yearNow();
    if (!opts.free && Number(r.lastBondYear) === yr) return fail("You already spent time with your familiar this year.");
    r.lastBondYear = yr;
    const gain = ri(6, 12);
    r.familiar.bond = cl((Number(r.familiar.bond) || 0) + gain);
    return { ok: true, gain, bond: r.familiar.bond };
  }

  // ------------------------------------------------------------------ potions
  function hasIngredients(recipe) {
    const r = R();
    return recipe.ing.every((id) => (Number(r.ingredients[id]) || 0) >= 1);
  }
  function missingIngredients(recipe) {
    const r = R();
    return recipe.ing.filter((id) => (Number(r.ingredients[id]) || 0) < 1).map((id) => ING(id).name);
  }
  function potionUnlocked(p) {
    return p.tier <= rankIdx() + 1;
  }
  // targetKey empty = drink it yourself
  function brewPotion(potionId, targetKey, opts) {
    opts = opts || {};
    const r = R();
    const p = POTION(potionId);
    if (!p) return fail("Unknown potion.");
    if (!potionUnlocked(p)) return fail(`You need the ${RANKS[p.tier - 1].name} rank to brew ${p.name}.`);
    if (!opts.free) {
      if (!hasIngredients(p)) return fail("Missing ingredients: " + missingIngredients(p).join(", ") + ".");
      p.ing.forEach((id) => addIngredient(id, -1));
    }
    const target = targetKey ? resolve(targetKey) : null;
    if (targetKey && !target) return fail("That person is not around anymore.");
    const yr = yearNow();
    const self = !target;
    let gain = 0;
    let relDelta = 0;
    let text = "";
    r.potions[p.id] = true;
    r.known[p.id] = true;
    if (p.fx === "power" || p.fx === "surge") {
      gain = Number(p.pw) || 6;
      text = `${p.name}: power +${gain}.`;
    } else if (p.fx === "heal") {
      gain = 8;
      if (state.stats) state.stats.Health = cl((Number(state.stats.Health) || 0) + 15);
      text = `${p.name}: health +15, power +${gain}.`;
    } else if (p.fx === "shield") {
      gain = 6;
      r.shieldYear = yr + 1;
      text = `${p.name}: no backlash from your magic for a year.`;
    } else {
      gain = 2 + p.tier * 2;
      const fxMap = { boon: "boon", charm: "charm", curse: "curse", dream: "dream", truth: "truth", forget: "boon", veil: "veil" };
      const fx = fxMap[p.fx] || "boon";
      relDelta = p.fx === "forget" ? 20 : p.fx === "curse" ? -20 : REL_DELTA[fx] || 6;
      const who = target ? `${target.first || "the target"}` : "you";
      if (target) {
        const fxForRel = p.fx === "forget" ? "boon" : fx;
        const before = fxForRel === "boon" && p.fx === "forget" ? 8 : 0;
        if (before && Number.isFinite(Number(target.rel))) target.rel = cl(Number(target.rel) + before);
        applyMark(target, "potion:" + p.id, fxForRel, p.name, yr);
      }
      text = `${p.name} tested on ${who}.` + (target && relDelta ? ` Relationship ${relDelta > 0 ? "+" : ""}${relDelta}.` : "") + (self ? ` Power +${gain}.` : "");
    }
    r.power += gain;
    r.castLog.push({ spell: "potion:" + p.id, name: p.name, target: target ? `${target.first || ""} ${target.last || ""}`.trim() : "yourself", year: yr, fx: p.fx });
    if (r.castLog.length > 60) r.castLog.shift();
    // curse in a bottle can kick back too
    let backfired = false;
    if (!opts.free && p.fx === "curse" && ch(backlashChance("curse"))) {
      backfired = true;
      const dmg = ri(3, 10);
      if (state.stats) state.stats.Health = cl((Number(state.stats.Health) || 0) - dmg);
      text += ` It splashed back: health -${dmg}.`;
    }
    render();
    return { ok: true, potion: p.id, target: targetKey || null, power: r.power, gain, backfired, text };
  }

  // ------------------------------------------------------------------ covens
  function joinCoven(covenId) {
    const r = R();
    const cv = COVEN(covenId);
    if (!cv) return fail("Unknown coven.");
    if ((Number(state.age) || 0) < 10) return fail("Magic wakes at age 10. Come back then.");
    if (r.coven) return fail("You already belong to a coven. Leave it first.");
    const yr = yearNow();
    if (r.expelledId === cv.id && yr - Number(r.expelledYear) < 2) return fail(`${cv.name} expelled you recently. They will not take you back yet; another coven will.`);
    r.coven = { id: cv.id, standing: 50, joinedYear: yr, trials: 0, passed: 0 };
    r.expelledId = r.expelledId === cv.id ? "" : r.expelledId;
    sayIt(`I joined ${cv.name}.`);
    return r.coven;
  }
  function leaveCoven() {
    const r = R();
    if (!r.coven) return fail("You are not in a coven.");
    const cv = COVEN(r.coven.id);
    r.coven = null;
    sayIt(`I left ${cv ? cv.name : "my coven"}.`);
    return true;
  }
  function resolveTrial(pass) {
    const r = R();
    if (!r.coven) return fail("You are not in a coven.");
    const cv = COVEN(r.coven.id);
    r.coven.trials = (Number(r.coven.trials) || 0) + 1;
    if (pass) {
      r.coven.passed = (Number(r.coven.passed) || 0) + 1;
      r.coven.standing = cl((Number(r.coven.standing) || 50) + ri(10, 20));
      const gain = ri(8, 15);
      addPower(gain);
      sayIt(`I passed the trial of ${cv.name}. Standing ${r.coven.standing}, power +${gain}.`);
      return { ok: true, passed: true, standing: r.coven.standing, gain, expelled: false };
    }
    r.coven.standing = cl((Number(r.coven.standing) || 50) - ri(12, 22));
    r.power += 2;
    if (Number(r.coven.standing) < 15) {
      r.expelledId = cv.id;
      r.expelledYear = yearNow();
      r.coven = null;
      sayIt(`The trial went badly. ${cv.name} expelled me.`);
      return { ok: true, passed: false, expelled: true, standing: 0 };
    }
    sayIt(`I failed the trial of ${cv.name}. Standing ${r.coven.standing}.`);
    return { ok: true, passed: false, expelled: false, standing: r.coven.standing };
  }
  function trialFor(cv) {
    const list = TRIALS[cv.side] || TRIALS.good;
    return list[Math.floor(Math.random() * list.length)];
  }

  // ------------------------------------------------------------------ legacy (the Tome)
  function myLast() {
    try {
      if (state.last) return String(state.last);
      if (state.lastName) return String(state.lastName);
      if (state.surname) return String(state.surname);
      const fam = Array.isArray(state.family) ? state.family : [];
      const p = fam.find((e) => e && (e.kind === "mother" || e.kind === "father") && e.last);
      if (p) return String(p.last);
      if (Array.isArray(state.parents) && state.parents[0] && state.parents[0].last) return String(state.parents[0].last);
    } catch {}
    return "";
  }
  function readLegacy() {
    try {
      const raw = localStorage.getItem(LEGACY_KEY);
      if (!raw) return null;
      const o = JSON.parse(raw);
      return o && o.tome ? o : null;
    } catch { return null; }
  }
  function writeLegacy(o) {
    try { localStorage.setItem(LEGACY_KEY, JSON.stringify(o)); } catch {}
  }
  function clearLegacy() {
    try { localStorage.removeItem(LEGACY_KEY); } catch {}
  }
  function handleDeath() {
    const r = R();
    const hasMagic = Number(r.power) > 0 || r.castLog.length > 0;
    if (!hasMagic) return;
    if (r._tomeSaved) return;
    const fam = Array.isArray(state.family) ? state.family : [];
    const kids = fam
      .filter((e) => e && e.kind === "child")
      .map((e) => ({ e, age: e.age != null ? Number(e.age) : (Number(state.age) || 0) + (Number(e.ageOffset) || 0) }))
      .filter((k) => k.age >= 18)
      .sort((a, b) => b.age - a.age);
    if (!kids.length) return;
    const heir = kids[0].e;
    r._tomeSaved = true;
    writeLegacy({
      heir: `${heir.first || "Your child"} ${heir.last || ""}`.trim(),
      last: heir.last || "",
      year: yearNow(),
      country: state.country || "",
      tome: {
        power: Math.round(Number(r.power) * 0.6),
        potions: Object.keys(r.potions),
        ingredients: JSON.parse(JSON.stringify(r.ingredients || {})),
        familiar: r.familiar ? { species: r.familiar.species, name: r.familiar.name } : null,
      },
    });
    sayIt(`${heir.first || "My eldest child"} inherits my Tome and my magic.`);
  }
  function checkLegacy() {
    const r = R();
    const l = readLegacy();
    if (!l) return false;
    const yr = yearNow();
    if (yr <= Number(l.year) || (Number(state.age) || 0) < 10) return false;
    if (yr - Number(l.year) > 45) { clearLegacy(); return false; }
    if (Number(r.power) >= 50) return false; // this life already has its own magic
    const mine = myLast();
    const match = mine && l.last ? mine.toLowerCase() === String(l.last).toLowerCase() : l.country === state.country;
    if (!match) return false;
    const t = l.tome || {};
    r.power = Math.max(Number(r.power) || 0, Number(t.power) || 0);
    for (const id of Array.isArray(t.potions) ? t.potions : []) r.potions[id] = true;
    if (t.ingredients && typeof t.ingredients === "object") for (const k of Object.keys(t.ingredients)) addIngredient(k, Number(t.ingredients[k]) || 0);
    if (t.familiar && !r.familiar) {
      const sp = FAMILIARS.find((f) => f.id === t.familiar.species);
      r.familiar = { species: sp ? sp.id : "cat", name: t.familiar.name || pick(FAM_NAMES), bond: 20, since: yr };
    }
    r.castsLeft = maxCasts(r);
    clearLegacy();
    note("The Tome found you", `${l.heir || "An heir"} left a Tome behind, and its magic passed to you. Power ${r.power}${r.familiar ? ", with " + r.familiar.name + " back at your side" : ""}.`);
    return true;
  }

  // ------------------------------------------------------------------ yearly tick
  function tick() {
    const r = R();
    if (typeof state === "undefined" || !state) return { events: [] };
    if (state.dead) { handleDeath(); return { dead: true, events: [] }; }
    if (r.lastAge === state.age) return { events: [] };
    r.lastAge = state.age;
    checkLegacy();
    const yr = yearNow();
    const age = Number(state.age) || 0;
    r.castsLeft = maxCasts(r);
    const events = [];

    // 1) what happened after the spells and potions on the people you know
    const affected = people().filter((p) => p.ref.magic && Number(p.ref.magic.year) < yr);
    if (affected.length) {
      const rows = [];
      let lead = "";
      for (const p of affected) {
        const m = p.ref.magic;
        const t = p.ref;
        t.magic = null;
        let line = "";
        let d = 0;
        if (m.fx === "charm") {
          if (ch(0.5)) { d = 5; line = `${p.name} is still under the charm and keeps finding reasons to see you.`; }
          else { d = -12; line = `${p.name} snapped out of the charm and is embarrassed about it.`; }
        } else if (m.fx === "curse") {
          if (ch(0.45)) { d = -15; line = `${p.name} found out you cursed them. It got ugly.`; }
          else line = `${p.name} is having a terrible week and has no idea why.`;
        } else if (m.fx === "malady") {
          if (ch(0.5)) { d = -6; line = `${p.name} is sick in bed and blames you.`; }
          else line = `${p.name} shook off the cold, grumpy but healthy.`;
        } else if (m.fx === "frog") {
          if (ch(0.5)) { d = -15; line = `${p.name} turned back to normal, furious, and remembers your face.`; }
          else line = `${p.name} is still a little greener than usual.`;
        } else if (m.fx === "jinx") {
          if (ch(0.5)) { d = -10; line = `${p.name} traced the bad luck back to you.`; }
          else line = `${p.name} is still tripping over their own feet.`;
        } else if (m.fx === "boon") {
          if (ch(0.6)) { d = 8; line = `${p.name} is grateful and in a great mood.`; }
          else line = `${p.name} never noticed the magic, but had a good week.`;
        } else if (m.fx === "dream") {
          d = 4; line = `${p.name} had strange, vivid dreams about you.`;
        } else if (m.fx === "truth") {
          line = `${p.name} spent the week telling the truth and is exhausted.`;
        } else if (m.fx === "veil") {
          line = `${p.name} does not remember much of the day they were hidden.`;
        } else {
          line = `${p.name} felt something odd and moved on.`;
        }
        if (d && Number.isFinite(Number(t.rel))) { t.rel = cl(Number(t.rel) + d); line += ` Relationship ${d > 0 ? "+" : ""}${d}.`; }
        rows.push([p.name + " (" + p.kind + ")", line]);
        if (!lead) lead = line;
      }
      events.push({ title: "Magic catches up", lead: affected.length === 1 ? lead : `${affected.length} people are living with your magic. Here is how it played out.`, rows: rows.slice(0, 6) });
    }

    // 2) coven trial every year
    if (r.coven && COVEN(r.coven.id) && age >= 10) {
      const cv = COVEN(r.coven.id);
      const tr = trialFor(cv);
      const choices = tr.choices.map((c) => [c[0], () => {
        const res = resolveTrial(!!c[1]);
        if (res && res.ok) {
          if (res.expelled) note("Expelled", `${cv.name} expelled you. Another coven will take a fresh-start witch; you can also try again in two years.`);
          else if (res.passed) note("Trial passed", `Standing ${res.standing}/100. Power +${res.gain}.`);
          else note("Trial failed", `Standing ${res.standing}/100. One more bad trial and you are out.`);
          render();
        }
      }]);
      events.push({ title: tr.title, lead: `${tr.lead} (${cv.name}, ${cv.side === "good" ? "Good" : "Evil"} coven · standing ${r.coven.standing}/100)`, choices });
    }

    // 3) small yearly event if nothing else happened
    if (!events.length && ch(0.35) && (r.familiar || r.coven)) {
      if (r.familiar && ch(0.5)) {
        events.push({ title: r.familiar.name + " the " + (FAMILIARS.find((f) => f.id === r.familiar.species) || FAMILIARS[0]).name, lead: `${r.familiar.name} knocked a jar off the shelf while chasing a moth, then looked proud of it.`, rows: [["Familiar", r.familiar.name], ["Bond", r.familiar.bond + "/100"]] });
      } else if (r.coven && COVEN(r.coven.id)) {
        const cv = COVEN(r.coven.id);
        events.push({ title: "A quiet note from " + cv.name, lead: `The coven sends a short letter: keep practicing, keep your head down, and do not embarrass us.`, rows: [["Coven", cv.name], ["Standing", r.coven.standing + "/100"]] });
      }
    }

    for (const e of events) card({ ...e, ok: e.choices ? undefined : true });
    return { events };
  }

  // ------------------------------------------------------------------ screens
  const openScreen = (title, back) => {
    if (typeof screen === "undefined" || typeof sList === "undefined" || !screen || !sList) return false;
    if (typeof sTitle !== "undefined" && sTitle) sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    if (typeof sBack !== "undefined" && sBack) {
      sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
      sBack.onclick = back;
    }
    if (screen.classList) screen.classList.add("open");
    if (sList) sList.scrollTop = 0;
    return true;
  };
  const row = (id, iconHtml, title, sub, dis) => `<div class="row${dis ? " dis" : ""}" data-m="${esc(id)}">${iconHtml}<div class="t"><b>${esc(title)}</b><span>${esc(sub)}</span></div>${dis ? "" : chev()}</div>`;
  const plainRow = (title, sub, iconHtml) => `<div class="row">${iconHtml || ""}<div class="t"><b>${esc(title)}</b><span>${esc(sub)}</span></div></div>`;
  const wire = (map) => {
    if (typeof sList === "undefined" || !sList || !sList.querySelectorAll) return;
    sList.querySelectorAll("[data-m]").forEach((el) => {
      if (el.classList && el.classList.contains("dis")) return;
      el.onclick = () => {
        snd("choice");
        const key = el.dataset ? el.dataset.m : el.getAttribute("data-m");
        const f = typeof map === "function" ? map(key) : map[key];
        if (f) f(key);
      };
    });
  };
  const backMain = () => {
    if (typeof openMainMenu === "function") { try { openMainMenu(); return; } catch {} }
    if (typeof screen !== "undefined" && screen && screen.classList) screen.classList.remove("open");
  };

  // ------------------------------------------------------------------ hub
  function openHub() {
    if (typeof state === "undefined" || !state) return;
    const r = R();
    checkLegacy();
    if (!openScreen("MAGIC MODE", backMain)) return;
    snd("choice");
    const rk = rankOf();
    const next = RANKS[rankIdx() + 1];
    const cv = r.coven ? COVEN(r.coven.id) : null;
    const fam = r.familiar ? `${r.familiar.name} · bond ${r.familiar.bond}/100` : "none";
    let h = plainRow(`${rk.name} · ${r.power} power`, `${r.castsLeft}/${maxCasts(r)} casts left this year${next ? ` · next rank ${next.name} at ${next.at}` : " · top rank"}${cv ? ` · ${cv.name} (${cv.standing}/100)` : ""}`, ico(ICON, "1fa84"));
    h += sec("Magic");
    h += row("cast", ico("magic/wand.png", "1fa84"), "Cast a spell", `${SPELLS.filter((s) => s.tier <= rankIdx() + 1).length}/${SPELLS.length} spells available · ${r.castsLeft} cast${r.castsLeft === 1 ? "" : "s"} left this year`);
    h += row("brew", ico("magic/potion.png", "1f9ea"), "Brew a potion", `${POTIONS.filter(potionUnlocked).length}/${POTIONS.length} recipes · ${invCount()} ingredient${invCount() === 1 ? "" : "s"} in the bag`);
    h += row("familiar", ico("magic/familiar.png", "1f408"), "Your familiar", fam + (r.familiar ? (Number(r.lastForageYear) === yearNow() ? " · foraged this year" : " · can forage") : " · adopt one"));
    h += row("coven", ico("magic/coven.png", "1f56f-fe0f"), "Your coven", cv ? `${cv.name} · ${cv.side === "good" ? "Good" : "Evil"} · standing ${cv.standing}/100 · ${r.coven.passed}/${r.coven.trials} trials passed` : r.expelledId ? `Expelled from ${(COVEN(r.expelledId) || {}).name || "a coven"} · fresh-start witches welcome` : "No coven yet · pick a Good or Evil circle");
    h += row("tome", ico("magic/tome.png", "1f4d6"), "Your Tome", `${r.castLog.length} spell${r.castLog.length === 1 ? "" : "s"} cast · ${Object.keys(r.potions).length} potion${Object.keys(r.potions).length === 1 ? "" : "s"} brewed · passes to your heir`);
    sList.innerHTML = h;
    wire({ cast: () => openSpellList(), brew: () => openBrewList(), familiar: () => openFamiliar(), coven: () => openCoven(), tome: () => openTome() });
  }

  // ---- spells
  function openSpellList() {
    if (!openScreen("CAST A SPELL", openHub)) return;
    const r = R();
    const rk = rankIdx();
    let h = plainRow("Pick a spell", `Rank ${rankOf().name} · ${r.castsLeft} cast${r.castsLeft === 1 ? "" : "s"} left this year. Higher tiers need a higher rank.`, ico(ICON, "1fa84"));
    for (let tier = 1; tier <= 3; tier++) {
      h += sec("Tier " + tier + " · " + RANKS[tier - 1].name + (tier > rk + 1 ? " (locked)" : ""));
      for (const sp of SPELLS.filter((s) => s.tier === tier)) {
        h += row("sp:" + sp.id, icoE(sp.hex), sp.name, sp.tier > rk + 1 ? `Needs ${RANKS[tier - 1].name} rank · ${sp.desc}` : sp.desc, sp.tier > rk + 1);
      }
    }
    sList.innerHTML = h;
    const map = {};
    for (const sp of SPELLS) if (sp.tier <= rk + 1) map["sp:" + sp.id] = () => openSpellTarget(sp.id);
    wire(map);
  }
  function openSpellTarget(spellId) {
    const sp = SPELL(spellId);
    if (!sp) return openSpellList();
    if (!openScreen(sp.name.toUpperCase(), openSpellList)) return;
    let h = plainRow(sp.name, sp.desc, icoE(sp.hex));
    h += sec("Who is the target?");
    h += row("self", icoE(sp.fx === "boon" || sp.fx === "charm" ? "2728" : "1fa84"), "Yourself", "Use it on yourself");
    const list = people();
    if (!list.length) h += plainRow("Nobody around", "You do not know anyone yet.");
    for (const p of list) h += row("t:" + p.key, icoE(p.ref.g === "f" ? "1f469" : "1f468", null), `${p.name}`, `${p.kind} · relationship ${Math.round(Number(p.ref.rel) || 0)}/100${p.ref.magic ? " · " + p.ref.magic.name : ""}`);
    sList.innerHTML = h;
    const map = { self: () => { const res = castSpell(sp.id, null); note(sp.name, res ? res.text : err(), openHub); } };
    for (const p of list) map["t:" + p.key] = () => { const res = castSpell(sp.id, p.key); note(sp.name, res ? res.text : err(), openHub); };
    wire(map);
  }

  // ---- potions
  function openBrewList() {
    if (!openScreen("BREW A POTION", openHub)) return;
    const r = R();
    const rk = rankIdx();
    let h = plainRow("Your bag", invCount() ? invList().join(" · ") : "No ingredients. Send your familiar to forage.", ico("magic/potion.png", "1f9ea"));
    h += plainRow("Familiar", r.familiar ? `${r.familiar.name} · bond ${r.familiar.bond}/100${Number(r.lastForageYear) === yearNow() ? " · foraged this year" : " · can forage from Your familiar"}` : "No familiar yet. Adopt one in Your familiar.", ico("magic/familiar.png", "1f408"));
    for (let tier = 1; tier <= 3; tier++) {
      h += sec("Tier " + tier + " · " + RANKS[tier - 1].name + (tier > rk + 1 ? " (locked)" : ""));
      for (const p of POTIONS.filter((x) => x.tier === tier)) {
        const locked = p.tier > rk + 1;
        const missing = missingIngredients(p);
        const sub = locked ? `Needs ${RANKS[tier - 1].name} rank · ${p.desc}` : `${p.ing.map((i) => ING(i).name).join(" + ")}${missing.length ? " · missing: " + missing.join(", ") : " · ready to brew"}`;
        h += row("p:" + p.id, icoE(p.hex), p.name, sub, locked || missing.length > 0);
      }
    }
    sList.innerHTML = h;
    const map = {};
    for (const p of POTIONS) if (potionUnlocked(p) && hasIngredients(p)) map["p:" + p.id] = () => openPotionTarget(p.id);
    wire(map);
  }
  function openPotionTarget(potionId) {
    const p = POTION(potionId);
    if (!p) return openBrewList();
    if (!openScreen(p.name.toUpperCase(), openBrewList)) return;
    const selfOnly = ["power", "surge", "heal", "shield"].includes(p.fx);
    let h = plainRow(p.name, p.desc, icoE(p.hex));
    h += sec(selfOnly ? "Drink it yourself" : "Who tests it?");
    if (selfOnly) h += row("self", icoE("1f9ea"), "Drink it yourself", `Power +${p.pw || (p.fx === "heal" ? 8 : p.fx === "shield" ? 6 : 4)}`);
    else {
      h += row("self", icoE("1f9ea"), "Drink it yourself", "Reckless, but it usually works out");
      const list = people();
      for (const q of list) h += row("t:" + q.key, icoE(q.ref.g === "f" ? "1f469" : "1f468", null), q.name, `${q.kind} · relationship ${Math.round(Number(q.ref.rel) || 0)}/100`);
    }
    sList.innerHTML = h;
    const map = { self: () => { const res = brewPotion(p.id, null); note(p.name, res ? res.text : err(), openHub); } };
    if (!selfOnly) for (const q of people()) map["t:" + q.key] = () => { const res = brewPotion(p.id, q.key); note(p.name, res ? res.text : err(), openHub); };
    wire(map);
  }

  // ---- familiar
  function openFamiliar() {
    const r = R();
    if (!openScreen("YOUR FAMILIAR", openHub)) return;
    if (!r.familiar) {
      let h = plainRow("No familiar yet", "Pick a companion. It forages ingredients for your potions and grows closer to you every year.", ico("magic/familiar.png", "1f408"));
      h += sec("Adopt a familiar");
      for (const f of FAMILIARS) h += row("adopt:" + f.id, icoE(f.hex), f.name, f.desc);
      sList.innerHTML = h;
      const map = {};
      for (const f of FAMILIARS) map["adopt:" + f.id] = () => { adoptFamiliar(f.id); openFamiliar(); };
      wire(map);
      return;
    }
    const f = r.familiar;
    const sp = FAMILIARS.find((x) => x.id === f.species) || FAMILIARS[0];
    const yr = yearNow();
    let h = plainRow(`${f.name} the ${sp.name}`, `Bond ${f.bond}/100 · with you since ${f.since} · higher bond brings more ingredients and more casts`, icoE(sp.hex));
    h += sec("What you can do");
    h += row("forage", icoE("1f343", null), "Send to forage", Number(r.lastForageYear) === yr ? "Already foraged this year" : "Once a year · brings ingredients (better with higher bond and rank)", Number(r.lastForageYear) === yr);
    h += row("bond", icoE("2728"), "Spend time together", Number(r.lastBondYear) === yr ? "Already done this year" : "Once a year · bond +6 to +12", Number(r.lastBondYear) === yr);
    h += sec("Ingredients");
    h += plainRow(invCount() ? invList().join(" · ") : "Empty bag", invCount() + " ingredient" + (invCount() === 1 ? "" : "s"), ico("magic/potion.png", "1f9ea"));
    sList.innerHTML = h;
    wire({
      forage: () => { const res = forage(); note("Foraging", res ? `${f.name} came back with: ${res.got.join(", ")}. Bond ${res.bond}/100.` : err(), openFamiliar); },
      bond: () => { const res = bondFamiliar(); note("Familiar", res ? `You spent the afternoon with ${f.name}. Bond +${res.gain} (now ${res.bond}/100).` : err(), openFamiliar); },
    });
  }

  // ---- coven
  function openCoven() {
    const r = R();
    if (!openScreen("COVEN", openHub)) return;
    if (r.coven) {
      const cv = COVEN(r.coven.id);
      let h = plainRow(cv.name, `${cv.side === "good" ? "Good" : "Evil"} coven · standing ${r.coven.standing}/100 · joined ${r.coven.joinedYear} · ${r.coven.passed}/${r.coven.trials} trials passed`, icoE(cv.hex));
      h += plainRow("How it works", "Every year the coven sets a trial. Pass to gain standing and power. Fail and you lose standing; below 15 they expel you. Expelled witches can join another coven, or try again after two years.", ico("magic/tome.png", "1f4d6"));
      h += sec("Coven");
      h += row("leave", icoE("1f6ab"), "Leave the coven", "You keep your magic and your Tome");
      sList.innerHTML = h;
      wire({ leave: () => card({ title: "Leave " + cv.name + "?", lead: "You keep everything you learned. The coven will remember it.", choices: [["Leave", () => { leaveCoven(); openCoven(); }], ["Stay", () => {}]] }) });
      return;
    }
    let h = plainRow("No coven", "Pick a side. The coven sets a trial every year; pass it to climb toward Supreme.", ico("magic/coven.png", "1f56f-fe0f"));
    if (r.expelledId && COVEN(r.expelledId)) h += plainRow("Expelled from " + COVEN(r.expelledId).name, `Fresh-start witches welcome in any other coven. ${COVEN(r.expelledId).name} will take you back after two years.`, icoE(COVEN(r.expelledId).hex));
    if ((Number(state.age) || 0) < 10) h += plainRow("Too young", "Magic wakes at age 10.");
    for (const side of ["good", "evil"]) {
      h += sec((side === "good" ? "Good" : "Evil") + " covens");
      for (const cv of COVENS.filter((c) => c.side === side)) {
        const blocked = (Number(state.age) || 0) < 10 || (r.expelledId === cv.id && yearNow() - Number(r.expelledYear) < 2);
        const sub = blocked && r.expelledId === cv.id ? "Expelled recently · try again in two years" : cv.desc;
        h += row("join:" + cv.id, icoE(cv.hex, "magic/coven.png"), cv.name, sub, blocked);
      }
    }
    sList.innerHTML = h;
    const map = {};
    for (const cv of COVENS) map["join:" + cv.id] = () => { const c = joinCoven(cv.id); note("Coven", c ? `You joined ${cv.name}. Your first trial comes next year.` : err(), openCoven); };
    wire(map);
  }

  // ---- tome
  function openTome() {
    const r = R();
    if (!openScreen("YOUR TOME", openHub)) return;
    const rk = rankOf();
    let h = plainRow("The Tome", `${rk.name} · ${r.power} power · ${maxCasts(r)} casts a year · reveals itself to your heir when you die`, ico("magic/tome.png", "1f4d6"));
    h += sec("Progress");
    for (const k of RANKS) h += plainRow(k.name, `${r.power >= k.at ? "Reached" : "At " + k.at + " power"} · ${k.casts} casts a year · tier ${RANKS.indexOf(k) + 1} magic · ${k.desc}`, icoE(r.power >= k.at ? "2b50" : "1f319"));
    h += sec("Recipes brewed (" + Object.keys(r.potions).length + "/" + POTIONS.length + ")");
    const known = POTIONS.filter((p) => r.potions[p.id]);
    if (!known.length) h += plainRow("None yet", "Brew a potion to write it in the Tome.");
    for (const p of known) h += plainRow(p.name, p.desc, icoE(p.hex));
    h += sec("Recent magic");
    const log = r.castLog.slice(-10).reverse();
    if (!log.length) h += plainRow("Nothing yet", "Cast a spell or brew a potion.");
    for (const e of log) h += plainRow(e.name, `on ${e.target} · ${e.year}`, icoE("1fa84"));
    sList.innerHTML = h;
  }

  // ------------------------------------------------------------------ hooks
  function hookSpecialCareers() {
    const draw = () => {
      try {
        if (!sList || !sList.querySelector) return;
        if (sList.querySelector('[data-pack="magic"]')) return;
        const r = R();
        const sub = r.power > 0 || r.familiar || r.coven
          ? `${rankOf().name} · ${r.power} power${r.coven ? " · " + ((COVEN(r.coven.id) || {}).name || "") : ""} · tap to open`
          : "Learn spells, brew potions, adopt a familiar and join a coven. Magic wakes at 10";
        const html = `<div class="row sp-pack" data-pack="magic">${icoE("1f52e")}<div class="t"><b>Magic Mode</b><span>${esc(sub)}</span></div>${chev()}</div>`;
        const anchor = sList.querySelector('[data-pack="restaurant"]') || sList.querySelector(".sp-pack");
        if (anchor && anchor.insertAdjacentHTML) anchor.insertAdjacentHTML("beforebegin", html);
        else if (sList.insertAdjacentHTML) sList.insertAdjacentHTML("beforeend", html);
        const el = sList.querySelector('[data-pack="magic"]');
        if (el) el.onclick = () => { snd("choice"); openHub(); };
      } catch (e) {
        warn("menu", e);
      }
    };
    const orig = window.openSpecialCareers;
    if (typeof orig === "function" && !orig.__mmPack) {
      const wrapped = function () {
        const out = orig.apply(this, arguments);
        draw();
        return out;
      };
      wrapped.__mmPack = true;
      window.openSpecialCareers = wrapped;
      try { openSpecialCareers = wrapped; } catch {}
    }
    if (typeof sList !== "undefined" && sList && sList.querySelector && !sList.__mmObs && typeof MutationObserver !== "undefined") {
      try {
        sList.__mmObs = true;
        new MutationObserver(() => {
          if (typeof sTitle !== "undefined" && sTitle && /Special Career/i.test(sTitle.textContent || "")) draw();
        }).observe(sList, { childList: true });
      } catch {}
    }
  }
  function boot() {
    if (typeof state === "undefined" || typeof jCard !== "function" || typeof notice !== "function" || typeof sList === "undefined" || typeof openSpecialCareers !== "function" || !document.getElementById("ageBtn")) return setTimeout(boot, 80);
    hookSpecialCareers();
    const ageBtn = document.getElementById("ageBtn");
    if (ageBtn && !ageBtn.__magicHook) {
      ageBtn.__magicHook = true;
      ageBtn.addEventListener("click", () =>
        setTimeout(() => {
          try { tick(); } catch (e) { warn("tick", e); }
        }, 700),
      );
    }
    console.log("[magic] loaded · " + SPELLS.length + " spells · " + POTIONS.length + " potions · " + COVENS.length + " covens");
  }

  window.FL_MAGIC = {
    open: openHub,
    state: R,
    tick,
    castSpell,
    brewPotion,
    adoptFamiliar,
    forage,
    bondFamiliar,
    joinCoven,
    leaveCoven,
    resolveTrial,
    people,
    resolve,
    rankOf,
    rankIdx,
    maxCasts,
    RANKS,
    SPELLS,
    POTIONS,
    INGREDIENTS,
    COVENS,
    handleDeath,
    checkLegacy,
  };
  boot();
})();
