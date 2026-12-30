/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.
*/
/* [mod] Boxing Career (boxing-career.js): full customizable boxer career with playable fights.
 * Create a boxer (nickname, stance, boxing style, block style, fighter style, height, reach, weight,
 * muscle), train with heavy bag / combo dummy / double end bag / skipping rope / taking shots, manage
 * weight and muscle, climb 20 ranked spots in the real weight divisions, challenge for the title,
 * defend it, earn money and fame, upgrade coaches, optionally hire a manager and watch the gym change
 * with your career. Fights use arrow keys / touch buttons and J K L U punches with stamina and combos.
 * State: state.boxing (JSON only). Old state.fighter (unsorted/fighter.js) is kept untouched.
 * API: window.FL_BOXING
 */
(() => {
  "use strict";
  if (window.FL_BOXING) return;

  const E = (code) => `emoji/${code}.png`;
  const cleanNick = (s) => {
    let t = String(s == null ? "" : s).replace(/\$\{[^}]*\}/g, "").replace(/\s+/g, " ").trim().slice(0, 20);
    return t || "Kid";
  };
  const ICON = E("1f94a");
  const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const rnd = () => Math.random();
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const chance = (p) => rnd() < p;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const money = (n) => (typeof usd === "function" ? usd(Math.round(n)) : "$" + Math.round(n).toLocaleString("en-US"));
  const price = (n) => (!n ? 0 : typeof localPrice === "function" ? localPrice(n) : n);
  const sayIt = (s) => { try { if (typeof say === "function") say(s); } catch (e) {} };
  const render = () => { try { if (typeof renderStats === "function") renderStats(); } catch (e) {} };
  const save = () => { try { if (typeof saveLife === "function") saveLife(); } catch (e) {} };
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const dots = () => (typeof DOTS !== "undefined" ? DOTS : "");
  const warn = (w, e) => { try { console.warn("[boxing] " + w, e); } catch (err) {} };
  const fullName = (b) => `${b.first || state.first || "Boxer"}${b.nick ? ` "${b.nick}"` : ""} ${b.last || (typeof SURNAME !== "undefined" ? SURNAME : "")}`.trim();

  // ------------------------------------------------------------------ data
  const STANCES = {
    orthodox: {
      name: "Orthodox", pros: ["+5% jab and cross damage", "+3% punch accuracy"], cons: ["-5% uppercut damage"],
      mods: { jab: 1.05, cross: 1.05, uppercut: 0.95, acc: 1.03 },
    },
    southpaw: {
      name: "Southpaw", pros: ["+12% cross damage", "+4% counter damage", "+4% dodge"], cons: ["-6% jab damage", "-2% accuracy"],
      mods: { cross: 1.12, jab: 0.94, counter: 1.04, dodge: 0.04, acc: 0.98 },
    },
    switch: {
      name: "Switch", pros: ["+8% dodge", "+5% movement speed", "+4% stamina recovery"], cons: ["-6% punch accuracy", "-4% damage"],
      mods: { dodge: 0.08, move: 1.05, regen: 1.04, acc: 0.94, dmg: 0.96 },
    },
  };
  const BOXING_STYLES = {
    outboxer: {
      name: "Out-boxer", pros: ["+12% speed", "+10% defense", "+10 cm effective range"], cons: ["-8% damage", "-5% chin", "-6% stamina"],
      mods: { speed: 1.12, defense: 1.10, chin: 0.95, stamina: 0.94, dmg: 0.92, range: 10 },
    },
    swarmer: {
      name: "Swarmer", pros: ["+10% speed", "+15% stamina", "-5 cm needed range"], cons: ["-12% defense", "-3% chin", "+8% stamina cost per punch"],
      mods: { speed: 1.10, stamina: 1.15, defense: 0.88, chin: 0.97, dmg: 1.02, range: -5, stamCost: 1.08 },
    },
    slugger: {
      name: "Slugger", pros: ["+22% damage", "+8% chin"], cons: ["-15% speed", "-15% defense", "-7% stamina"],
      mods: { dmg: 1.22, speed: 0.85, defense: 0.85, chin: 1.08, stamina: 0.93 },
    },
    boxerpuncher: {
      name: "Boxer-puncher", pros: ["+6% damage", "+4% speed", "+4% defense", "+3% chin", "+3% stamina"], cons: ["No big weakness, but no specialist edge"],
      mods: { dmg: 1.06, speed: 1.04, defense: 1.04, chin: 1.03, stamina: 1.03 },
    },
  };
  const BLOCK_STYLES = {
    highguard: {
      name: "High guard", pros: ["-25% hook damage taken", "-22% uppercut damage taken", "+12% defense"], cons: ["-10% counter damage", "No extra evasion"],
      mods: { hookTaken: 0.75, uppercutTaken: 0.78, defense: 1.12, counter: 0.90, dodge: 0 },
    },
    philly: {
      name: "Philly shell", pros: ["+15% cross damage", "+25% counter damage"], cons: ["-18% hook damage", "+18% hook damage taken", "-2% defense"],
      mods: { cross: 1.15, counter: 1.25, hook: 0.82, hookTaken: 1.18, defense: 0.98 },
    },
    peekaboo: {
      name: "Peek-a-boo", pros: ["+6% evade", "+8% defense", "-20% uppercut damage taken", "-10% hook damage taken"], cons: ["-10% stamina recovery"],
      mods: { dodge: 0.06, defense: 1.08, uppercutTaken: 0.80, hookTaken: 0.90, regen: 0.90 },
    },
    crossarm: {
      name: "Cross-arm", pros: ["+5% defense", "+5% uppercut damage", "-10% chin damage taken", "+2% hook damage"], cons: ["-5% speed", "-5% stamina recovery"],
      mods: { defense: 1.05, uppercut: 1.05, hook: 1.02, chinTaken: 0.90, speed: 0.95, regen: 0.95 },
    },
  };
  const FIGHTER_STYLES = {
    aggressive: {
      name: "Aggressive", pros: ["+12% damage", "+5% speed", "+3% punch accuracy"], cons: ["+15% stamina cost", "-8% defense", "-10% counter damage"],
      mods: { dmg: 1.12, speed: 1.05, acc: 1.03, defense: 0.92, counter: 0.90, stamCost: 1.15 },
    },
    counter: {
      name: "Counter puncher", pros: ["+25% counter damage", "+6% defense", "+3% stamina recovery"], cons: ["-2% damage", "-2% accuracy", "Opponent gets less pressure"],
      mods: { counter: 1.25, defense: 1.06, dmg: 0.98, acc: 0.98, regen: 1.03, stamina: 1.04 },
    },
    defensive: {
      name: "Defensive", pros: ["+8% evade", "+10% defense", "+15% stamina recovery"], cons: ["-12% damage", "-8% punch speed"],
      mods: { dodge: 0.08, defense: 1.10, regen: 1.15, dmg: 0.88, speed: 0.92 },
    },
    showman: {
      name: "Showman", pros: ["+20% fame from fights", "+3% damage", "+5% crowd appeal"], cons: ["-10% defense", "-7% chin", "-5% accuracy"],
      mods: { dmg: 1.03, defense: 0.90, chin: 0.93, acc: 0.95, fame: 1.20 },
    },
  };
  // Real weight divisions, lowest to heavyweight. maxKg = upper limit of the class.
  const DIVISIONS = [
    { id: "straw", name: "Strawweight", maxKg: 47.6 },
    { id: "fly", name: "Flyweight", maxKg: 50.8 },
    { id: "superfly", name: "Super Flyweight", maxKg: 52.2 },
    { id: "bantam", name: "Bantamweight", maxKg: 53.5 },
    { id: "superbantam", name: "Super Bantamweight", maxKg: 55.3 },
    { id: "feather", name: "Featherweight", maxKg: 57.2 },
    { id: "superfeather", name: "Super Featherweight", maxKg: 58.9 },
    { id: "light", name: "Lightweight", maxKg: 61.2 },
    { id: "superlight", name: "Super Lightweight", maxKg: 63.5 },
    { id: "welter", name: "Welterweight", maxKg: 66.7 },
    { id: "superwelter", name: "Super Welterweight", maxKg: 69.9 },
    { id: "middle", name: "Middleweight", maxKg: 72.6 },
    { id: "supermiddle", name: "Super Middleweight", maxKg: 76.2 },
    { id: "lightheavy", name: "Light Heavyweight", maxKg: 79.4 },
    { id: "cruiser", name: "Cruiserweight", maxKg: 90.7 },
    { id: "heavy", name: "Heavyweight", maxKg: 999 },
  ];
  const PUNCHES = {
    jab: { name: "Jab", key: "J", dmg: 6, cost: 6, ms: 210, acc: 0.90, min: 25, max: 95, high: true },
    cross: { name: "Cross", key: "K", dmg: 11, cost: 10, ms: 290, acc: 0.81, min: 20, max: 88, high: true },
    hook: { name: "Hook", key: "L", dmg: 14, cost: 14, ms: 360, acc: 0.73, min: 8, max: 62, high: true },
    uppercut: { name: "Uppercut", key: "U", dmg: 18, cost: 18, ms: 450, acc: 0.63, min: 4, max: 46, high: false },
  };
  const TRAIN = [
    { id: "bag", name: "Heavy Bag", icon: E("1f94a"), desc: "Pound the bag: +Damage, +Chin", gain: { dmg: [2, 4], chin: [0, 1] } },
    { id: "dummy", name: "Combo Dummy", icon: E("1f938"), desc: "Fast combinations: +Speed, +Damage", gain: { speed: [2, 4], dmg: [0, 1] } },
    { id: "double", name: "Double End Bag", icon: E("1f4aa"), desc: "Timing and head movement: +Speed, +Defense", gain: { speed: [1, 2], defense: [2, 3] } },
    { id: "rope", name: "Skipping Rope", icon: E("1f9e2"), desc: "Footwork and gas tank: +Stamina", gain: { stamina: [3, 5] } },
    { id: "shots", name: "Taking Shots", icon: E("1f6e1-fe0f"), desc: "Body and chin conditioning: +Chin, +Defense", gain: { chin: [2, 4], defense: [1, 2] } },
    { id: "eat", name: "Eat to Gain Weight", icon: E("1f957"), desc: "Calorie surplus: +1.0 kg weight, moves you up a division if needed", special: "eat" },
    { id: "treadmill", name: "Treadmill", icon: E("1f3c3"), desc: "Burn weight: -0.8 kg weight", special: "treadmill" },
    { id: "weights", name: "Weights", icon: E("1f3cb-fe0f"), desc: "Build muscle: +Muscle, +Damage, +Chin", special: "weights" },
    { id: "rowing", name: "Rowing", icon: E("1f3ca"), desc: "Lean out: -Muscle, +Stamina", special: "rowing" },
  ];
  const COACHES = [
    { id: 0, name: "No coach (train alone)", cost: 0, mult: 1.0 },
    { id: 1, name: "Local coach", cost: 600, mult: 1.18 },
    { id: 2, name: "Pro coach", cost: 3000, mult: 1.42 },
    { id: 3, name: "Elite coach", cost: 12000, mult: 1.75 },
  ];
  const GYMS = [
    { name: "Garage Gym", icon: E("1f3e0"), desc: "A heavy bag, a mirror and a dream.", cls: "g0" },
    { name: "Local Boxing Club", icon: E("1f3e2"), desc: "Sweat, worn gloves and old fight posters.", cls: "g1" },
    { name: "Sparring Gym", icon: E("1f94a"), desc: "Real sparring partners and a proper ring.", cls: "g2" },
    { name: "Elite Boxing Academy", icon: E("1f3c6"), desc: "Sports science, cameras and world-class coaches.", cls: "g3" },
    { name: "Championship Mega Gym", icon: E("1f451"), desc: "Your name is on the wall. Champions train here.", cls: "g4" },
  ];
  const FIRST = ["Mike", "Tyson", "Floyd", "Manny", "Oscar", "Canelo", "Deontay", "Anthony", "Vasyl", "Naoya", "Inoue", "Gervonta", "Shakur", "Terence", "Errol", "Katie", "Claressa", "Savannah", "Amanda", "Mikaela"];
  const LAST = ["Cruz", "King", "Thunder", "Rivera", "Carter", "Banks", "Monroe", "Diaz", "Hayes", "Vega", "Bishop", "Slater", "Knox", "Price", "Mason", "Fury", "Wilder", "Steel", "Reyes", "Nolan"];
  const NICK = ["Iron", "Lights Out", "The Hammer", "Sugar", "El Toro", "Bad Intentions", "The Ghost", "Thunder", "The Surgeon", "Mayhem", "Pretty Boy", "The Tank", "Cold Blood", "The Truth"];

  // ------------------------------------------------------------------ state
  function fresh() {
    return {
      v: 1, on: false, nickname: "", stance: "orthodox", style: "boxerpuncher", block: "highguard", fighterStyle: "counter",
      measure: { heightCm: 175, reachCm: 175, weightKg: 70, muscle: 50 },
      stats: { dmg: 30, speed: 30, defense: 30, chin: 30, stamina: 30 },
      div: "light", rank: 20, champ: false, titleWins: 0, defenses: 0,
      rec: { w: 0, l: 0, d: 0, ko: 0 }, earn: 0, history: [],
      yr: { age: -1, sessions: 0, rerolls: 0, fought: false, specialDone: false },
      coach: 0, coachPaidAge: -1, manager: null, managerPool: null,
      pool: {}, offer: null, lastFight: null, gymTier: 0,
    };
  }
  const B = () => {
    if (!state.boxing || typeof state.boxing !== "object") state.boxing = fresh();
    const b = state.boxing;
    if (b.v !== 1) { const f = fresh(); Object.keys(f).forEach((k) => { if (b[k] == null) b[k] = f[k]; }); b.v = 1; }
    for (const k of ["measure", "stats", "rec", "yr"]) if (!b[k] || typeof b[k] !== "object") b[k] = fresh()[k];
    if (!Array.isArray(b.history)) b.history = [];
    if (!b.pool || typeof b.pool !== "object") b.pool = {};
    if (typeof b.rank !== "number") b.rank = 20;
    // [fix] repair saves that stored the literal ${esc(loc.nickname)} text as the nickname.
    if (b.nickname && /\$\{/.test(String(b.nickname))) b.nickname = cleanNick(b.nickname) || (state && state.first) || "Kid";
    if (typeof b.nickname !== "string") b.nickname = cleanNick(b.nickname);
    return b;
  };
  const on = () => !!(state && state.boxing && state.boxing.on);

  // ------------------------------------------------------------------ fame, gym, division
  function fame() { try { return (state.art && state.art.fameOn && Number(state.art.fame)) || 0; } catch (e) { return 0; } }
  function addFame(n) {
    if (!n) return;
    try {
      if (!state.art) state.art = { fame: 0, fans: 0, fameOn: false };
      state.art.fameOn = true;
      state.art.fame = clamp((Number(state.art.fame) || 0) + n, 0, 100);
      state.art.fans = (Number(state.art.fans) || 0) + Math.max(0, Math.round(n * 800));
    } catch (e) { warn("fame", e); }
  }
  function divisionFor(weightKg) {
    const w = Number(weightKg) || 70;
    for (const d of DIVISIONS) if (w <= d.maxKg) return d;
    return DIVISIONS[DIVISIONS.length - 1];
  }
  const divById = (id) => DIVISIONS.find((d) => d.id === id) || DIVISIONS.find((d) => d.id === "light");
  function gymInfo(b = B()) {
    const sc = ((Number(state.money) || 0) / 250000) + (fame() / 15) + (b.champ ? 4 : (21 - (b.rank || 20)) / 5);
    const tier = sc >= 12 ? 4 : sc >= 7 ? 3 : sc >= 3 ? 2 : sc >= 1 ? 1 : 0;
    b.gymTier = tier;
    return { tier, ...GYMS[tier], score: sc };
  }

  // ------------------------------------------------------------------ measurements and derived stats
  function defaultsFromBody() {
    let h = 175, r = 175, w = 70;
    try {
      const cur = window.FL_BODY && typeof FL_BODY.now === "function" ? FL_BODY.now() : null;
      if (cur) { h = Math.round(cur.h) || h; w = Math.round(cur.w * 10) / 10 || w; r = Math.round(cur.s) || h; }
    } catch (e) {}
    return { heightCm: clamp(h, 140, 215), reachCm: clamp(r, 140, 225), weightKg: clamp(w, 40, 180), muscle: 50 };
  }
  function deriveStats(measure, stanceKey, styleKey, blockKey, fighterKey) {
    const st = STANCES[stanceKey] || STANCES.orthodox, bs = BOXING_STYLES[styleKey] || BOXING_STYLES.boxerpuncher,
      bl = BLOCK_STYLES[blockKey] || BLOCK_STYLES.highguard, fs = FIGHTER_STYLES[fighterKey] || FIGHTER_STYLES.counter;
    const m = measure || defaultsFromBody();
    const h = (m.heightCm - 178) / 10, r = (m.reachCm - 178) / 10, w = (m.weightKg - 72) / 10, mus = (m.muscle - 50) / 10;
    const out = {
      dmg: 30 * (bs.dmg || 1) * (bl.dmg || 1) * (fs.dmg || 1) + w * 1.5 + mus * 1.4 + r * 0.4,
      speed: 30 * (bs.speed || 1) * (bl.speed || 1) * (fs.speed || 1) - w * 0.8 - h * 0.5 - mus * 0.15,
      defense: 30 * (bs.defense || 1) * (bl.defense || 1) * (fs.defense || 1) + h * 0.7 + r * 0.5 - w * 0.3,
      chin: 30 * (bs.chin || 1) * (bl.chin || 1) * (fs.chin || 1) + w * 1.2 + mus * 0.8 - h * 0.3,
      stamina: 30 * (bs.stamina || 1) * (bl.stamina || 1) * (fs.stamina || 1) + mus * 0.3 - w * 0.6 - Math.abs(h) * 0.3,
    };
    for (const k of Object.keys(out)) out[k] = Math.round(clamp(out[k], 5, 99));
    return out;
  }
  function overall(b = B()) {
    const s = b.stats || {};
    return Math.round(clamp((Number(s.dmg) + Number(s.speed) + Number(s.defense) + Number(s.chin) + Number(s.stamina)) / 5, 1, 99));
  }
  function weightAdd(b, kg) {
    const oldDiv = b.div;
    b.measure.weightKg = Math.round(clamp(Number(b.measure.weightKg || 70) + kg, 40, 180) * 10) / 10;
    // keep the base body weight in sync when body genes are present
    try { if (state.body && typeof state.body === "object") state.body.dw = (Number(state.body.dw) || 0) + kg; } catch (e) {}
    b.div = divisionFor(b.measure.weightKg).id;
    if (b.div !== oldDiv) {
      b.offer = null;
      if (b.champ) { b.champ = false; b.titleWins = Math.max(0, b.titleWins - 1); }
      b.rank = 20;
    }
    return b.div !== oldDiv;
  }

  // ------------------------------------------------------------------ ladder / opponents
  const npcName = (g) => `${pick(g === "f" ? ["Katie", "Claressa", "Savannah", "Mikaela", "Amanda", "Natasha", "Chantelle", "Mikaela", "Rachael", "Hannah"] : FIRST)} ${pick(LAST)}`;
  function makeOpponent(divId, rank, champion = false) {
    const div = divById(divId);
    const idx = DIVISIONS.indexOf(div);
    const lo = idx === 0 ? 43 : DIVISIONS[idx - 1].maxKg + 0.5;
    const hi = div.id === "heavy" ? Math.max(93, lo + 24) : div.maxKg;
    const weightKg = Math.round((lo + rnd() * Math.max(0.1, hi - lo)) * 10) / 10;
    const ovrBase = champion ? ri(84, 93) : Math.round(clamp(45 + (20 - rank) * 1.75 + ri(-4, 4), 38, 92));
    const sk = {
      dmg: clamp(ovrBase + ri(-7, 7), 20, 98), speed: clamp(ovrBase + ri(-7, 7), 20, 98),
      defense: clamp(ovrBase + ri(-7, 7), 20, 98), chin: clamp(ovrBase + ri(-7, 7), 20, 98),
      stamina: clamp(ovrBase + ri(-7, 7), 20, 98),
    };
    const ovr = Math.round((sk.dmg + sk.speed + sk.defense + sk.chin + sk.stamina) / 5);
    const styleKeys = Object.keys(BOXING_STYLES), blockKeys = Object.keys(BLOCK_STYLES), fighterKeys = Object.keys(FIGHTER_STYLES);
    const wins = champion ? ri(24, 38) : Math.max(1, ri(3, 24) + Math.floor((20 - rank) / 2));
    const losses = champion ? ri(0, 3) : ri(0, Math.max(1, Math.floor((rank + 3) / 4)));
    return {
      first: npcName(state.gender === "f" ? "f" : "m").split(" ")[0], last: pick(LAST), nick: pick(NICK),
      g: state.gender === "f" ? "f" : "m", div: divId, rank: champion ? 0 : rank, champion,
      weightKg, heightCm: ri(162, 200), reachCm: ri(165, 208),
      style: pick(styleKeys), block: pick(blockKeys), fighterStyle: pick(fighterKeys),
      ovr, sk, rec: { w: wins, l: losses, d: chance(0.12) ? 1 : 0, ko: Math.max(0, Math.round(wins * 0.45)) },
    };
  }
  function ensurePool(divId) {
    const b = B();
    if (!b.pool[divId]) {
      const ranks = [];
      for (let r = 1; r <= 20; r++) ranks.push(makeOpponent(divId, r, false));
      b.pool[divId] = { champ: makeOpponent(divId, 0, true), ranks };
    }
    return b.pool[divId];
  }
  function rankLabel(b = B()) { return b.champ ? "Champion" : `#${b.rank}`; }
  const oppStyleName = (o) => `${BOXING_STYLES[o.style] ? BOXING_STYLES[o.style].name : "Boxer"} · ${FIGHTER_STYLES[o.fighterStyle] ? FIGHTER_STYLES[o.fighterStyle].name : "Counter puncher"}`;

  function resetYear(b = B()) {
    if (b.yr.age === state.age) return;
    b.yr = { age: state.age, sessions: 0, rerolls: 0, fought: false, specialDone: false };
    b.offer = null;
  }
  function makeOffer(force = false) {
    const b = B();
    if (!b.on) return null;
    resetYear(b);
    if (b.yr.fought || b.yr.specialDone) return null;
    if (b.offer && b.offer.age === state.age && !force) return b.offer;
    const pool = ensurePool(b.div);
    let opp, title = false, kind = "ranked";
    if (b.champ) {
      kind = "defense"; title = true;
      opp = pool.ranks[ri(0, Math.min(3, pool.ranks.length - 1))] || makeOpponent(b.div, 1);
    } else if (b.rank <= 1) {
      kind = "title"; title = true; opp = pool.champ;
    } else {
      // ranked fight: an opponent around the next spots
      const target = Math.max(1, b.rank - ri(1, 2));
      opp = pool.ranks[target - 1] || pool.ranks[0];
    }
    b.offer = { age: state.age, oppId: opp.first + "|" + opp.last + "|" + opp.rank, opp, title, kind, rerollsLeft: b.yr.rerolls === 0 ? 3 : Math.max(0, 3 - b.yr.rerolls), rerolled: false };
    if (b.yr.rerolls === 0) b.yr.rerolls = 0;
    return b.offer;
  }
  function rerollOffer() {
    const b = B();
    resetYear(b);
    const offer = b.offer && b.offer.age === state.age ? b.offer : makeOffer();
    if (!offer) return { ok: false, reason: "No fight offer right now." };
    const used = b.yr.rerolls || 0;
    if (used >= 3) return { ok: false, reason: "You already changed opponent 3 times this year." };
    b.yr.rerolls = used + 1;
    const newOffer = makeOffer(true);
    if (newOffer) newOffer.rerollsLeft = Math.max(0, 3 - b.yr.rerolls);
    return { ok: true, offer: newOffer, left: Math.max(0, 3 - b.yr.rerolls) };
  }
  function purseFor(b, offer) {
    const div = divById(b.div);
    const idx = DIVISIONS.indexOf(div);
    const base = 800 + idx * 120 + (20 - Math.min(20, b.rank || 20)) * 220 + fame() * 160;
    let purse = offer.title ? base * 6 + 15000 : base;
    if (b.champ) purse = Math.max(purse, base * 4 + 8000);
    if (b.manager) purse = Math.round(purse * (1.15 + (b.manager.q || 0.5) * 0.2));
    return Math.round(price(purse));
  }

  // ------------------------------------------------------------------ training / coaches / weight
  function resetSessions(b = B()) { resetYear(b); }
  function coachOf(b = B()) { return COACHES.find((c) => c.id === Number(b.coach)) || COACHES[0]; }
  function hireCoach(id) {
    const b = B();
    const c = COACHES.find((x) => x.id === Number(id));
    if (!c) return { ok: false };
    if (c.id === 0) { b.coach = 0; return { ok: true, coach: c }; }
    const fee = Math.round(price(c.cost));
    if ((Number(state.money) || 0) < fee) return { ok: false, reason: "Not enough money for that coach." };
    state.money -= fee;
    b.coach = c.id; b.coachPaidAge = state.age;
    render(); save();
    return { ok: true, coach: c, paid: fee };
  }
  function applyStatGain(b, gains, mult) {
    const rows = [];
    for (const k of Object.keys(gains || {})) {
      const [lo, hi] = gains[k];
      const add = Math.max(0, Math.round(ri(lo, hi) * mult));
      if (!add) continue;
      const before = b.stats[k] || 0;
      b.stats[k] = clamp(before + add, 5, 99);
      if (b.stats[k] !== before) rows.push([k[0].toUpperCase() + k.slice(1), `+${b.stats[k] - before}`]);
    }
    return rows;
  }
  function train(id) {
    const b = B();
    if (!b.on) return { ok: false, reason: "Start a boxing career first." };
    resetYear(b);
    const t = TRAIN.find((x) => x.id === id);
    if (!t) return { ok: false, reason: "Unknown exercise." };
    const maxSessions = 10;
    if ((b.yr.sessions || 0) >= maxSessions) {
      notice("Rest", "You already did 10 training sessions this year. Your body needs rest.", null, !0);
      return { ok: false, reason: "No sessions left this year." };
    }
    b.yr.sessions++;
    const rows = [];
    const c = coachOf(b);
    const mult = c.mult;
    if (t.special === "eat") {
      const up = weightAdd(b, 1.0);
      rows.push(["Weight", `${b.measure.weightKg} kg`]);
      if (up) rows.push(["Division", divById(b.div).name]);
      // eating also adds a bit of mass strength
      b.stats.dmg = clamp(b.stats.dmg + 1, 5, 99);
      rows.push(["Damage", "+1"]);
    } else if (t.special === "treadmill") {
      weightAdd(b, -0.8);
      b.stats.stamina = clamp(b.stats.stamina + 1, 5, 99);
      rows.push(["Weight", `${b.measure.weightKg} kg`], ["Stamina", "+1"]);
    } else if (t.special === "weights") {
      b.measure.muscle = clamp((b.measure.muscle || 50) + 2, 0, 100);
      const d = Math.max(1, Math.round(1.2 * mult)), ch = Math.max(0, Math.round(0.6 * mult));
      b.stats.dmg = clamp(b.stats.dmg + d, 5, 99); b.stats.chin = clamp(b.stats.chin + ch, 5, 99);
      rows.push(["Muscle", String(b.measure.muscle)], ["Damage", `+${d}`]);
      if (ch) rows.push(["Chin", `+${ch}`]);
    } else if (t.special === "rowing") {
      b.measure.muscle = clamp((b.measure.muscle || 50) - 2, 0, 100);
      const s = Math.max(1, Math.round(1.2 * mult));
      b.stats.stamina = clamp(b.stats.stamina + s, 5, 99);
      rows.push(["Muscle", String(b.measure.muscle)], ["Stamina", `+${s}`]);
    } else {
      rows.push(...applyStatGain(b, t.gain, mult));
    }
    if (!rows.length) rows.push(["Training", "No change"]);
    render(); save();
    return { ok: true, id: t.id, rows, coach: c.name, sessionsLeft: maxSessions - b.yr.sessions };
  }
  function managerCandidates() {
    const b = B();
    if (b.managerPool && b.managerPool.length) return b.managerPool;
    b.managerPool = [0, 1, 2].map(() => {
      const q = ri(35, 90) / 100;
      return { name: `${pick(FIRST)} ${pick(LAST)}`, q, cut: Math.round((0.08 + q * 0.14) * 100) / 100, note: pick(["Connected promoter", "Sharp with money", "Old-school manager", "Media dealmaker"]) };
    });
    return b.managerPool;
  }
  function hireManager(i) {
    const b = B();
    const pool = managerCandidates();
    const m = pool[Number(i) || 0];
    if (!m) return { ok: false };
    b.manager = { ...m, since: state.age };
    return { ok: true, manager: b.manager };
  }
  function fireManager() { const b = B(); const m = b.manager; b.manager = null; return { ok: true, removed: m }; }

  // ------------------------------------------------------------------ fight engine (pure + UI)
  function fighterRuntime(stats, opts = {}) {
    const maxStam = 80 + (Number(stats.stamina) || 30) * 0.4;
    return {
      stats: { dmg: clamp(stats.dmg || 30, 5, 99), speed: clamp(stats.speed || 30, 5, 99), defense: clamp(stats.defense || 30, 5, 99), chin: clamp(stats.chin || 30, 5, 99), stamina: clamp(stats.stamina || 30, 5, 99) },
      hp: 100, maxHp: 100, stam: maxStam, maxStam,
      combo: 0, lastAttackAt: -99999, cooldownUntil: 0, moveUntil: 0,
      dodgeUntil: 0, dodgeDir: null, nextActionAt: opts.nextActionAt || 1600,
      pendingPunch: null, windupUntil: 0, windupStart: 0, lastPunch: null, aiMoveDir: null, aiMoveUntil: 0,
      style: opts.style || "boxerpuncher", block: opts.block || "highguard", fighterStyle: opts.fighterStyle || "counter", stance: opts.stance || "orthodox",
      reach: Number(opts.reach) || 175, landed: 0, thrown: 0, damageDealt: 0, damageTaken: 0,
    };
  }
  function fighterMods(stance, style, block, fighterStyle) {
    const s = STANCES[stance] || STANCES.orthodox, bs = BOXING_STYLES[style] || BOXING_STYLES.boxerpuncher,
      bl = BLOCK_STYLES[block] || BLOCK_STYLES.highguard, fs = FIGHTER_STYLES[fighterStyle] || FIGHTER_STYLES.counter;
    const out = {
      jab: (s.mods.jab || 1) * (bs.mods.jab || 1) * (bl.mods.jab || 1) * (fs.mods.jab || 1),
      cross: (s.mods.cross || 1) * (bs.mods.cross || 1) * (bl.mods.cross || 1) * (fs.mods.cross || 1),
      hook: (s.mods.hook || 1) * (bs.mods.hook || 1) * (bl.mods.hook || 1) * (fs.mods.hook || 1),
      uppercut: (s.mods.uppercut || 1) * (bs.mods.uppercut || 1) * (bl.mods.uppercut || 1) * (fs.mods.uppercut || 1),
      acc: (s.mods.acc || 1) * (bs.mods.acc || 1) * (bl.mods.acc || 1) * (fs.mods.acc || 1),
      dodge: clamp((s.mods.dodge || 0) + (bs.mods.dodge || 0) + (bl.mods.dodge || 0) + (fs.mods.dodge || 0), 0, 0.4),
      move: (s.mods.move || 1) * (bs.mods.move || 1) * (fs.mods.move || 1),
      regen: (s.mods.regen || 1) * (bs.mods.regen || 1) * (bl.mods.regen || 1) * (fs.mods.regen || 1),
      counter: (s.mods.counter || 1) * (bl.mods.counter || 1) * (fs.mods.counter || 1),
      stamCost: (bs.mods.stamCost || 1) * (fs.mods.stamCost || 1),
      dmg: (s.mods.dmg || 1) * (bs.mods.dmg || 1) * (fs.mods.dmg || 1),
      range: (bs.mods.range || 0),
      hookTaken: (bl.mods.hookTaken || 1), crossTaken: (bl.mods.crossTaken || 1), uppercutTaken: (bl.mods.uppercutTaken || 1),
      chinTaken: (bl.mods.chinTaken || 1), fame: (fs.mods.fame || 1), defense: (bl.mods.defense || 1),
    };
    return out;
  }
  function createFight(opp, opts = {}) {
    const b = B();
    const me = fighterRuntime(b.stats, { stance: b.stance, style: b.style, block: b.block, fighterStyle: b.fighterStyle, reach: b.measure.reachCm, nextActionAt: 99999 });
    me.mods = fighterMods(b.stance, b.style, b.block, b.fighterStyle);
    const them = fighterRuntime(opp.sk, { stance: "orthodox", style: opp.style, block: opp.block, fighterStyle: opp.fighterStyle, reach: opp.reachCm, nextActionAt: 1800 });
    them.mods = fighterMods("orthodox", opp.style, opp.block, opp.fighterStyle);
    them.name = `${opp.first} ${opp.last}`;
    const rounds = opts.rounds || (opts.title ? 4 : 3);
    const roundMs = opts.roundMs || (opts.title ? 25000 : 20000);
    return {
      id: Date.now() + ri(0, 9999), t: 0, round: 1, rounds, roundMs, totalMs: rounds * roundMs,
      dist: 55, over: false, result: null, log: [], player: me, opponent: them,
      opp, title: !!opts.title, kind: opts.kind || (opts.title ? "Title Fight" : "Ranked Fight"),
      _resolved: false,
    };
  }
  function pushLog(f, text) { f.log.push(String(text)); if (f.log.length > 5) f.log.shift(); }
  function lowStamina(rt) { return rt.stam < rt.maxStam * 0.3; }
  function recover(rt, dt, mods) {
    const slow = rt.combo > 0 && f_t(rt) < 1100;
    if (!slow) rt.combo = 0;
    if (!slow) rt.stam = Math.min(rt.maxStam, rt.stam + (6 + (rt.stats.stamina || 30) / 14) * ((mods && mods.regen) || 1) * dt / 1000);
    // combo also slowly decays when not attacking
    if (slow) rt.combo = Math.max(0, rt.combo - dt / 2500);
  }
  function f_t(rt) { return rt._fightT || 0; }
  function setT(f) { f.player._fightT = f.t; f.opponent._fightT = f.t; }
  function endFight(f, winner, method, round, detail) {
    if (f.over) return;
    f.over = true;
    f.result = { winner, method, round: round || f.round, detail: detail || "", hpMe: Math.max(0, Math.round(f.player.hp)), hpOpp: Math.max(0, Math.round(f.opponent.hp)) };
    pushLog(f, `${winner === "me" ? "You win" : winner === "opp" ? `${f.opponent.name} wins` : "Draw"} · ${method}`);
  }
  function doPunch(att, def, f, punch, isPlayer, mods, rng = rnd) {
    const P = PUNCHES[punch];
    if (!P) return { ok: false, reason: "unknown punch" };
    const now = f.t;
    if (att.cooldownUntil > now) return { ok: false, reason: "cooldown" };
    if (att.stam <= 1) return { ok: false, reason: "exhausted" };
    const cost = P.cost * (1 + att.combo * 0.22) * (mods.stamCost || 1);
    att.stam = Math.max(0, att.stam - cost);
    att.combo++;
    att.lastAttackAt = now;
    att.lastPunch = punch;
    att.thrown++;
    const tired = lowStamina(att);
    const speedFactor = clamp(1.2 - (att.stats.speed || 30) / 160, 0.55, 1.2) * (tired ? 1.45 : 1) * ((mods.speed || 1) < 1 ? 1 / mods.speed : 1);
    att.cooldownUntil = now + P.ms * speedFactor;
    att.moveCooldownUntil = now + 160;
    // range check
    const effReach = 170 + ((att.reach || 175) - 175) + (mods.range || 0);
    const distEff = f.dist - (effReach - 170) * 0.55;
    if (distEff < P.min - 10 || distEff > P.max + 12) return { ok: true, hit: false, miss: true, reason: "range", punch };
    const acc = P.acc * (0.72 + (att.stats.speed || 30) / 300) * (mods.acc || 1) * (tired ? 0.72 : 1);
    const defBonus = 0.65 + (def.stats.defense || 30) / 250;
    let hitChance = clamp(acc / defBonus, 0.12, 0.96);
    if (def.dodgeUntil > now) hitChance *= 0.5;
    if (rng() > hitChance) {
      if (def.dodgeUntil > now) pushLog(f, isPlayer ? `${f.opponent.name} dodges` : "You dodge");
      return { ok: true, hit: false, miss: true, reason: "miss", punch };
    }
    const pm = mods[punch] || 1;
    const counterBonus = def.lastAttackAt > 0 && now - def.lastAttackAt < 350 ? (mods.counter || 1) : 1;
    const lowDmg = tired ? 0.62 : 1;
    let dmg = P.dmg * (0.7 + (att.stats.dmg || 30) / 100) * pm * (mods.dmg || 1) * lowDmg * counterBonus * (0.86 + rng() * 0.28);
    dmg *= 1 - (def.stats.defense || 30) / 300;
    dmg *= 1 - (def.stats.chin || 30) / 420;
    const takenKey = punch === "hook" ? "hookTaken" : punch === "cross" ? "crossTaken" : punch === "uppercut" ? "uppercutTaken" : "jabTaken";
    dmg *= (def.mods[takenKey] || 1) * (def.mods.chinTaken || 1);
    dmg = Math.max(1, Math.round(dmg));
    def.hp = Math.max(0, def.hp - dmg);
    att.landed++;
    att.damageDealt += dmg;
    def.damageTaken += dmg;
    pushLog(f, `${isPlayer ? "You" : f.opponent.name} land${isPlayer ? "" : "s"} a ${P.name.toLowerCase()} for ${dmg}`);
    if (def.hp <= 0) {
      const method = dmg >= 14 || P.dmg >= 14 ? "KO" : "TKO";
      endFight(f, isPlayer ? "me" : "opp", method, f.round);
    }
    return { ok: true, hit: true, dmg, punch, ko: def.hp <= 0, target: isPlayer ? "opp" : "me" };
  }
  function playerPunch(f, punch, opts = {}) {
    if (!f || f.over) return { ok: false, reason: "over" };
    const p = f.player;
    if (f.t < p.cooldownUntil) return { ok: false, reason: "cooldown" };
    const rng = opts.rng || rnd;
    return doPunch(p, f.opponent, f, punch, true, p.mods, rng);
  }
  function moveFighter(f, dir) {
    if (!f || f.over) return { ok: false, reason: "over" };
    if (f.t < (f.player.moveCooldownUntil || 0)) return { ok: false, reason: "cooldown" };
    const p = f.player;
    const d = String(dir || "").toLowerCase();
    p.moveCooldownUntil = f.t + 150 / ((p.mods && p.mods.move) || 1);
    if (d === "left" || d === "in") { f.dist = Math.max(5, f.dist - 12); return { ok: true, dist: f.dist }; }
    if (d === "right" || d === "out") { f.dist = Math.min(100, f.dist + 12); return { ok: true, dist: f.dist }; }
    if (d === "up" || d === "down") {
      p.dodgeDir = d; p.dodgeUntil = f.t + 720;
      p.stam = Math.max(0, p.stam - 2);
      p.lastAttackAt = f.t; // dodging keeps the combo clock from resetting too soon
      return { ok: true, dodge: d };
    }
    return { ok: false, reason: "direction" };
  }
  function chooseOppPunch(f, o) {
    const st = o.style || "boxerpuncher";
    const close = f.dist < 48, far = f.dist > 70;
    const pool = st === "outboxer" ? (far ? ["jab", "cross", "jab"] : ["jab", "cross"])
      : st === "swarmer" ? (close ? ["hook", "uppercut", "hook", "cross"] : ["jab", "cross"])
        : st === "slugger" ? (close ? ["hook", "uppercut", "cross"] : ["jab", "cross", "hook"])
        : ["jab", "cross", "hook", "uppercut"];
    return pick(pool);
  }
  function opponentSpeedFactor(o) {
    return clamp(0.75 + (o.stats.speed || 30) / 260, 0.75, 1.15);
  }
  function opponentAct(f, rng = rnd) {
    const o = f.opponent;
    if (f.over || o.pendingPunch || f.t < o.nextActionAt) return null;
    const tired = lowStamina(o);
    const style = o.style || "boxerpuncher";
    const desired = style === "outboxer" ? 74 : style === "swarmer" ? 30 : style === "slugger" ? 42 : 52;
    const spd = opponentSpeedFactor(o) * (tired ? 0.72 : 1);
    // Footwork: the opponent steps in/out to reach its preferred range and keeps
    // shuffling between punches so it feels alive instead of standing still.
    const stepIn = f.dist > desired + 8;
    const stepOut = f.dist < desired - 8 && style !== "swarmer";
    if (stepIn || stepOut) {
      const step = 6 + Math.round(rng() * 4);
      f.dist = clamp(f.dist + (stepIn ? -step : step), 5, 100);
      o.aiMoveDir = stepIn ? "in" : "out";
      o.aiMoveUntil = f.t + 380;
      o.nextActionAt = f.t + ri(520, 760) / spd;
      return { move: stepIn ? "in" : "out" };
    }
    if (rng() < 0.4) {
      const dir = rng() < 0.5 ? -4 : 4;
      f.dist = clamp(f.dist + dir, 5, 100);
      o.aiMoveDir = dir < 0 ? "in" : "out";
      o.aiMoveUntil = f.t + 320;
      o.nextActionAt = f.t + ri(480, 700) / spd;
      return { move: o.aiMoveDir };
    }
    // Telegraph the punch: the glove winds up for a visible moment before the hit.
    const punch = chooseOppPunch(f, o);
    const baseWindup = { jab: 560, cross: 650, hook: 740, uppercut: 840 }[punch] || 650;
    const windup = Math.round(clamp(baseWindup / spd, 460, 950));
    o.pendingPunch = punch;
    o.windupStart = f.t;
    o.windupUntil = f.t + windup;
    o.nextActionAt = o.windupUntil;
    return { windup: punch, windupUntil: o.windupUntil };
  }
  function tickFight(f, dt, rng = rnd) {
    if (!f || f.over) return { over: true, result: f && f.result };
    const ms = Math.max(0, Math.min(2000, Number(dt) || 0));
    f.t += ms; setT(f);
    recover(f.player, ms, f.player.mods);
    recover(f.opponent, ms, f.opponent.mods);
    // opponent AI
    let events = [];
    const o = f.opponent;
    if (!f.over && o.pendingPunch && f.t >= o.windupUntil) {
      const punch = o.pendingPunch;
      o.pendingPunch = null; o.windupUntil = 0;
      const res = doPunch(o, f.player, f, punch, false, o.mods, rng);
      const tired = lowStamina(o);
      const spd = opponentSpeedFactor(o) * (tired ? 0.72 : 1);
      o.nextActionAt = f.t + ri(950, 1500) / spd;
      if (res) events.push(res);
    }
    if (!f.over && !o.pendingPunch) {
      const ev = opponentAct(f, rng);
      if (ev) events.push(ev);
    }
    if (!f.over) {
      const r = Math.min(f.rounds, Math.floor(f.t / f.roundMs) + 1);
      f.round = r;
      if (f.t >= f.totalMs) {
        const mine = f.player.hp, theirs = f.opponent.hp;
        if (Math.abs(mine - theirs) <= 2) endFight(f, "draw", "Decision", f.rounds, `${Math.round(mine)}-${Math.round(theirs)}`);
        else endFight(f, mine > theirs ? "me" : "opp", "Decision", f.rounds, `${Math.round(Math.min(mine, theirs))}-${Math.round(Math.max(mine, theirs))}`);
      }
    }
    return { over: f.over, result: f.result, events };
  }
  function simulateFight(f, seconds, rng = rnd, stepMs = 100) {
    let left = Math.round((seconds * 1000) / stepMs);
    while (left-- > 0 && !f.over) tickFight(f, stepMs, rng);
    return f.result;
  }
  function resolveFight(f) {
    if (!f || !f.result) return null;
    if (f._resolved) return f._saved;
    f._resolved = true;
    const b = B();
    resetYear(b);
    const res = f.result, opp = f.opp;
    const won = res.winner === "me", draw = res.winner === "draw", lost = res.winner === "opp";
    let purse = 0, fameGain = 0, titleWon = false, titleLost = false, rankBefore = b.rank;
    if (won) {
      b.rec.w++; if (res.method === "KO" || res.method === "TKO") b.rec.ko++;
      if (f.title) {
        if (b.champ && f.kind === "defense") { b.defenses++; purse = purseFor(b, { title: true, kind: "defense" }); purse = Math.round(purse * 1.2); fameGain = ri(4, 8); }
        else if (b.rank <= 1) { b.champ = true; b.rank = 0; b.titleWins++; titleWon = true; purse = purseFor(b, { title: true }); purse = Math.round(purse * 1.5); fameGain = ri(8, 14); }
      } else {
        // ranked fight: win moves up two places (from #2 to #1)
        b.rank = Math.max(1, b.rank - 2);
        purse = purseFor(b, f); fameGain = ri(2, 5);
      }
    } else if (lost) {
      b.rec.l++;
      if (b.champ) { b.champ = false; b.rank = 1; titleLost = true; purse = Math.round(purseFor(b, f) * 0.5); }
      else { b.rank = Math.min(20, b.rank + 1); purse = Math.round(purseFor(b, f) * 0.4); }
      fameGain = 0;
    } else {
      b.rec.d++; purse = Math.round(purseFor(b, f) * 0.5);
    }
    if (f.kind === "title" && !b.champ && won && b.rank === 0) b.rank = 0;
    b.yr.fought = true; b.yr.specialDone = true; b.offer = null;
    if (b.manager && purse > 0) {
      const cut = Math.round(purse * b.manager.cut);
      const net = purse - cut;
      state.money = (Number(state.money) || 0) + net;
      b._managerCut = cut;
      purse = net;
    } else if (purse > 0) state.money = (Number(state.money) || 0) + purse;
    b.earn = (Number(b.earn) || 0) + purse;
    if (fameGain) addFame(Math.round(fameGain * ((f.player.mods && f.player.mods.fame) || 1)));
    const fightRow = {
      age: state.age, opp: `${opp.first} ${opp.last}`, oppOvr: opp.ovr, res: won ? "W" : lost ? "L" : "D", how: res.method,
      round: res.round, title: !!f.title, kind: f.kind, purse, rankBefore, rankAfter: b.rank, champ: b.champ,
    };
    b.history.push(fightRow); if (b.history.length > 80) b.history.shift();
    b.lastFight = fightRow;
    try { state.stats.Health = clamp((state.stats.Health || 80) - ri(0, 4)); } catch (e) {}
    render(); save();
    const out = { won, draw, lost, titleWon, titleLost, purse, fameGain, rankBefore, rankAfter: b.rank, champ: b.champ, rec: { ...b.rec }, row: fightRow };
    f._saved = out;
    return out;
  }

  // ------------------------------------------------------------------ UI
  function injectCSS() {
    if (document.getElementById("bxCss")) return;
    const st = document.createElement("style");
    st.id = "bxCss";
    st.textContent = `
      .bx-gym{border-radius:12px;padding:12px;margin:8px 0;color:#fff;border:1px solid rgba(255,255,255,.18)}
      .bx-gym b{display:block;font-size:15px}.bx-gym span{font-size:11px;opacity:.9}
      .bx-gym.g0{background:linear-gradient(135deg,#4b5563,#1f2937)} .bx-gym.g1{background:linear-gradient(135deg,#7c2d12,#c2410c)}
      .bx-gym.g2{background:linear-gradient(135deg,#1e3a8a,#2563eb)} .bx-gym.g3{background:linear-gradient(135deg,#581c87,#9333ea)}
      .bx-gym.g4{background:linear-gradient(135deg,#78350f,#f59e0b,#b45309);box-shadow:0 0 16px rgba(245,158,11,.5)}
      .bx-ring{position:relative;background:radial-gradient(circle at 50% 35%,#334155,#0f172a);border-radius:12px;padding:10px;color:#fff;margin:8px 0}
      .bx-fight{display:flex;flex-direction:column;gap:6px;width:100%;max-width:720px;margin:0 auto;padding:8px 8px calc(8px + env(safe-area-inset-bottom,0px));box-sizing:border-box;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation;overscroll-behavior:contain}
      .bx-fight *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
      .bx-fight .jm-tag{margin-top:4px;text-align:center}
      .bx-fight h4{margin:0 0 4px;font-size:16px;display:flex;align-items:center;gap:8px;justify-content:center;text-align:center;line-height:1.15}
      .bx-fight h4 img{width:22px;height:22px;flex:0 0 auto}
      .bx-fighters{display:flex;justify-content:space-between;gap:8px}.bx-f{flex:1;min-width:0}
      .bx-f b{font-size:12px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .bx-bar{height:8px;border-radius:5px;background:rgba(255,255,255,.18);overflow:hidden;margin:3px 0}
      .bx-bar u{display:block;height:100%;background:#22c55e;text-decoration:none;transition:width .15s}
      .bx-bar.st u{background:#f59e0b}.bx-bar.opp u{background:#ef4444}
      .bx-rowval{color:#666;font-size:11px}
      .uf-ring.bx-ring-uf{position:relative;width:100%;max-width:720px;height:clamp(180px,32vh,300px);min-height:170px;aspect-ratio:auto;margin:2px auto;background:radial-gradient(ellipse at 50% 62%,#f1e4c6 0 60%,#cdb58d 61% 100%);border:6px solid #e5e5e5;border-radius:12px;box-shadow:inset 0 0 0 3px #b71c1c,inset 0 0 0 8px #f8f8f8,inset 0 0 0 11px #1e3a8a,0 8px 20px rgba(0,0,0,.4);overflow:hidden;flex:0 0 auto}
      .bx-ring-uf .uf-body{animation:ufBob .42s ease-in-out infinite alternate;transform-origin:50% 100%}
      .bx-ring-uf .uf-f{width:26%;min-width:84px;max-width:140px;transition:left .18s ease-out,top .12s ease-out;will-change:left,top}
      .bx-ring-uf .uf-g{width:42%;bottom:-12%;transition:transform .1s ease-out}
      .bx-ring-uf .uf-f.bx-hit{filter:brightness(1.5) saturate(1.25)}
      .bx-opp.bx-windup .uf-body{animation:none;transform:translateY(-4px) rotate(-4deg) scale(1.04);filter:drop-shadow(0 0 8px #f87171)}
      .bx-opp.bx-windup .uf-g.l{transform:translate(-28%,-38%) scale(1.32) rotate(24deg)}
      .bx-opp.bx-windup .uf-g.r{transform:translate(-28%,-38%) scale(1.32) rotate(-24deg)}
      .bx-ring-uf .uf-f.bx-step .uf-body{animation:bxStep .18s ease-out}
      .bx-warn{position:absolute;top:8px;left:50%;transform:translateX(-50%);z-index:8;pointer-events:none;display:none;flex-direction:column;align-items:center;gap:3px;width:88%;max-width:420px}
      .bx-warn.on{display:flex}
      .bx-warn b{background:rgba(127,29,29,.94);color:#fff;border:1px solid #fca5a5;border-radius:999px;padding:4px 11px;font-size:11px;font-weight:900;letter-spacing:.3px;text-shadow:0 1px 0 #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;box-shadow:0 4px 12px rgba(0,0,0,.35)}
      .bx-warn i{display:block;height:5px;width:100%;background:rgba(0,0,0,.35);border-radius:4px;overflow:hidden}
      .bx-warn i u{display:block;height:100%;width:100%;background:#f87171;text-decoration:none}
      .bx-dmg-layer{position:absolute;inset:0;pointer-events:none;z-index:7}
      .bx-dmg{position:absolute;font-weight:900;font-size:22px;color:#ffde59;text-shadow:0 2px 0 #000,0 0 8px #000;animation:bxDmgUp .7s ease-out forwards}
      .bx-dmg.taken{color:#ff5a5a}
      @keyframes bxDmgUp{0%{opacity:1;transform:translate(-50%,-50%) scale(.8)}100%{opacity:0;transform:translate(-50%,-160%) scale(1.25)}}
      @keyframes bxStep{0%{transform:translateY(0) scale(1)}50%{transform:translateY(-5px) scale(1.02)}100%{transform:translateY(0) scale(1)}}
      .bx-clock{display:flex;justify-content:space-between;align-items:center;font-weight:900;font-size:16px;letter-spacing:.5px;background:#111827;color:#fff;border-radius:10px;padding:6px 12px;margin:0}
      .bx-clock #bxRound{color:#ffde59}.bx-clock #bxTime{color:#7dd3fc}
      .bx-hp{display:flex;justify-content:space-between;gap:10px;width:100%;max-width:720px}.bx-hp-side{width:48%!important;flex:1;min-width:0}.bx-name{display:block;font-size:13px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .bx-lab{display:block;font-size:9px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;color:#555;margin-top:3px}
      .bx-hp .uf-bar{height:13px;border-radius:7px}.bx-hp .bx-st{height:9px;border-radius:5px;margin-top:2px}
      .bx-st{height:9px;background:#e4e4e4;border-radius:5px;margin-top:2px;overflow:hidden}
      .bx-st u{display:block;height:100%;width:100%;background:#f59e0b;text-decoration:none;transition:width .12s}
      .bx-meta{display:flex;justify-content:space-between;gap:8px;font-size:11px;font-weight:700;opacity:.9;padding:0 2px}
      .bx-log{font-size:11.5px;line-height:1.35;min-height:32px;max-height:36px;overflow:hidden;background:#111827;color:#e5e7eb;border-radius:8px;padding:6px 9px;margin:0;text-overflow:ellipsis}
      .bx-pads{display:flex;align-items:stretch;justify-content:space-between;gap:10px;margin-top:2px}
      .bx-dpad{display:grid;grid-template-columns:repeat(3,minmax(44px,58px));grid-template-rows:repeat(2,minmax(48px,56px));grid-template-areas:". up ." "left down right";gap:6px;flex:0 0 auto}
      .bx-dpad .d-up{grid-area:up}.bx-dpad .d-left{grid-area:left}.bx-dpad .d-down{grid-area:down}.bx-dpad .d-right{grid-area:right}
      .bx-dpad button,.bx-punch button{border:0;border-radius:14px;color:#fff;font-weight:900;font-size:13px;padding:4px;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.35);touch-action:none;user-select:none;-webkit-user-select:none;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1;transition:transform .06s,box-shadow .06s,filter .06s}
      .bx-dpad button:active,.bx-punch button:active,.bx-dpad button.bx-down,.bx-punch button.bx-down{transform:translateY(2px) scale(.97);box-shadow:0 1px 0 rgba(0,0,0,.35);filter:brightness(1.15)}
      .bx-dpad button b,.bx-punch button b{font-size:18px;line-height:1}.bx-dpad button small,.bx-punch button small{font-weight:700;font-size:9px;opacity:.85;margin-top:2px}
      .bx-dpad button{background:#334155}.bx-dpad .d-up,.bx-dpad .d-down{background:#475569}
      .bx-dpad button:disabled,.bx-punch button:disabled{opacity:.45}
      .bx-punch{display:grid;grid-template-columns:1fr 1fr;gap:7px;flex:1;min-width:0}
      .bx-punch button{min-height:52px;font-size:13px}
      .bx-punch button[data-bx-punch="jab"]{background:#0ea5e9}
      .bx-punch button[data-bx-punch="cross"]{background:#16a34a}
      .bx-punch button[data-bx-punch="hook"]{background:#f59e0b}
      .bx-punch button[data-bx-punch="uppercut"]{background:#dc2626}
      .bx-fight-foot{display:flex;justify-content:center;margin-top:2px}
      #bxForfeit{background:#374151;border:0;border-radius:999px;color:#e5e7eb;font-weight:800;font-size:11px;padding:6px 16px;min-height:32px;cursor:pointer;touch-action:manipulation}
      .bx-result{max-width:520px;margin:0 auto}
      .bx-result table.nt{width:100%;border-collapse:collapse}.bx-result table.nt td{padding:7px 6px;border-bottom:1px solid #e5e7eb;font-size:14px}
      @media (max-width:420px){
        .bx-fight{padding:6px 6px calc(8px + env(safe-area-inset-bottom,0px));gap:5px}
        .bx-fight h4{font-size:14px}
        .bx-clock{font-size:15px;padding:5px 10px}
        .uf-ring.bx-ring-uf{height:clamp(150px,30vh,230px);min-height:140px;border-width:4px;box-shadow:inset 0 0 0 2px #b71c1c,inset 0 0 0 6px #f8f8f8,inset 0 0 0 8px #1e3a8a,0 6px 14px rgba(0,0,0,.4)}
        .bx-dpad{grid-template-columns:repeat(3,minmax(42px,1fr));grid-template-rows:repeat(2,56px);gap:5px}
        .bx-punch{gap:6px}.bx-punch button{min-height:58px;font-size:12px}.bx-punch button b{font-size:16px}
        .bx-dpad button{min-height:56px;font-size:11px}.bx-dpad button b{font-size:17px}
        .bx-log{font-size:11px;min-height:30px;max-height:32px}
        .bx-warn b{font-size:10px;padding:3px 9px}
      }
      @media (max-width:340px){
        .bx-dpad{grid-template-columns:repeat(3,40px)}
        .bx-punch button{min-height:54px}
      }
    `;
    document.head.appendChild(st);
  }
  const row = (id, icon, title, sub, dis) => `<div class="row${dis ? " dis" : ""}" id="${id}"><img src="${icon}" alt=""><div class="t"><b>${title}</b><span>${sub || ""}</span></div>${dis ? "" : dots()}</div>`;
  function screenOpen(title, back) {
    if (typeof sList === "undefined") return false;
    try { typeof syncProfile === "function" && syncProfile(); } catch (e) {}
    if (title) sTitle.textContent = title;
    sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹";
    sBack.onclick = back || open;
    screen.classList.add("open");
    sList.scrollTop = 0;
    return true;
  }
  const click = (id, fn) => { const el = document.getElementById(id); if (el && !el.classList.contains("dis")) el.onclick = () => { try { play("choice"); } catch (e) {} fn(); }; };

  function open() {
    if (!on() && B().retired) return retiredScreen();
    if (!on()) return setup();
    const b = B();
    resetYear(b);
    ensurePool(b.div);
    gymInfo(b);
    injectCSS();
    if (!screenOpen("BOXING", () => { try { closeBoxing(); } catch (e) {} })) return;
    const gym = GYM_GYM(b);
    const off = makeOffer();
    const offSub = b.yr.fought ? "You already fought this year. Rest and train." : off ? (off.kind === "defense" ? "Title defense offered — accept or change opponent" : off.kind === "title" ? "Title fight offered vs the champion" : `Ranked fight offered vs #${off.opp.rank} ${off.opp.first} ${off.opp.last}`) : "Next fight";
    sList.innerHTML =
      `<div class="sec">${esc(b.nickname || state.first || "Boxer")} · ${esc(fullName(b))}</div>` +
      `<div class="bx-gym ${gym.cls}"><b>${gym.icon ? `<img src="${gym.icon}" style="width:16px;height:16px;vertical-align:-2px" alt=""> ` : ""}${esc(gym.name)}</b><span>${esc(gym.desc)}</span></div>` +
      row("bxProfile", ICON, `${esc(b.nickname || "Boxer")} · ${divById(b.div).name}`, `${rankLabel(b)} · ${b.rec.w}-${b.rec.l}${b.rec.d ? "-" + b.rec.d : ""} (${b.rec.ko} KO) · OVR ${overall(b)} · ${money(b.earn)} earned`) +
      `<div class="sec">Fight</div>` +
      row("bxNext", E("1f94a"), "Next Fight", offSub, !!b.yr.fought) +
      row("bxTrain", E("1f3cb-fe0f"), "Train", `${10 - (b.yr.sessions || 0)} sessions left this year · ${coachOf(b).name}`, false) +
      row("bxRank", E("2b50"), "Rankings & Division", `${divById(b.div).name} · ${rankLabel(b)} · ${b.champ ? b.defenses + " defense(s)" : "Climb to #1 for a title shot"}`, false) +
      row("bxHist", E("1f4dc"), "Fight History", `${b.history.length} fight${b.history.length === 1 ? "" : "s"}`, false) +
      `<div class="sec">Team & Money</div>` +
      row("bxCoach", E("1f3c5"), "Coach", `${coachOf(b).name}${coachOf(b).cost ? " · " + money(price(coachOf(b).cost)) + "/yr · x" + coachOf(b).mult : " · free"}`, false) +
      row("bxManager", E("1f91d"), "Manager", b.manager ? `${esc(b.manager.name)} · ${Math.round(b.manager.cut * 100)}% cut` : "Optional: gets better purses for a cut", false) +
      row("bxWeight", E("2696-fe0f"), "Weight & Division", `${b.measure.weightKg} kg · ${divById(b.div).name} · muscle ${b.measure.muscle}/100 · reach ${b.measure.reachCm} cm`, false) +
      `<div class="sec">Career</div>` +
      row("bxMeasure", E("1f4ca"), "Boxer Profile", `Stance ${STANCES[b.stance].name} · ${BOXING_STYLES[b.style].name} · ${BLOCK_STYLES[b.block].name} · ${FIGHTER_STYLES[b.fighterStyle].name}`, false) +
      row("bxRetire", E("1f6d1"), "Retire", "End your career but keep your record, earnings and fame", false) +
      row("bxBack", E("1f4cb"), "Go back", "Occupation", false);
    click("bxProfile", () => profileCard());
    click("bxNext", openNextFight);
    click("bxTrain", trainScreen);
    click("bxRank", rankScreen);
    click("bxHist", historyScreen);
    click("bxCoach", coachScreen);
    click("bxManager", managerScreen);
    click("bxWeight", weightScreen);
    click("bxMeasure", setupPreviewCard);
    click("bxRetire", () => {
      retire();
      if (typeof notice === "function") notice("Retired", "You retired from boxing. Your record, earnings and fame are kept. You can start a comeback.", () => open(), !1);
    });
    click("bxBack", () => { closeBoxing(); });
  }
  function GYM_GYM(b) { return gymInfo(b); }
  function closeBoxing() {
    // [fix] Go back and < must return to Occupation, not the striking sports list.
    try { if (typeof openOccupation === "function") return openOccupation(); } catch (e) {}
    try { screen.classList.remove("open"); } catch (e) {}
  }

  // setup flow
  let build = null;
  function setup() {
    if (!build) build = { nickname: cleanNick((state.first || "Kid") + (pick(["", " " + pick(NICK)]))), stance: null, style: null, block: null, fighterStyle: null, measure: defaultsFromBody() };
    const loc = build;
    jCard({
      tag: "Boxing", iconSrc: ICON, title: "Create Your Boxer", close: !0,
      lead: `Build your fighter. Every choice has a real advantage and a real cost.<br><br><b>Nickname</b><br><input id="bxNick" maxlength="20" value="${esc(loc.nickname)}" style="width:100%;padding:9px 11px;border-radius:9px;border:1px solid #ccc;font-size:14px">`,
      choices: [["Next: Stance", () => { const el = document.getElementById("bxNick"); loc.nickname = cleanNick((el && el.value) || loc.nickname); chooseStance(); }], ["Cancel", () => { screen.classList.remove("open"); }]],
    });
  }
  function optionsCard(title, lead, map, key, next) {
    const choices = Object.keys(map).map((k) => [`${map[k].name} — + ${map[k].pros.join("; + ")}; − ${map[k].cons.join("; − ")}`, () => { build[key] = k; next(); }]);
    choices.push(["Back", () => setupStepBack(key)]);
    jCard({
      tag: "Boxing", iconSrc: ICON, title,
      lead: `${lead}<br><br>${Object.keys(map).map((k) => `<b>${esc(map[k].name)}</b><br><span style="color:#2b7a2b">Pros: ${esc(map[k].pros.join(", "))}</span><br><span style="color:#a33">Cons: ${esc(map[k].cons.join(", "))}</span>`).join("<br><br>")}`,
      choices,
    });
  }
  function setupStepBack(key) {
    if (key === "stance") setup();
    else if (key === "style") chooseStance();
    else if (key === "block") chooseStyle();
    else if (key === "fighterStyle") chooseBlock();
    else chooseFighterStyle();
  }
  function chooseStance() { optionsCard("Pick Your Stance", "Stance changes your punches and accuracy. Read the pros and cons before choosing.", STANCES, "stance", chooseStyle); }
  function chooseStyle() { optionsCard("Pick Your Boxing Style", "Your boxing style sets your base strengths. Read the pros and cons before choosing.", BOXING_STYLES, "style", chooseBlock); }
  function chooseBlock() { optionsCard("Pick Your Block Style", "Your guard changes damage taken and your counter attack.", BLOCK_STYLES, "block", chooseFighterStyle); }
  function chooseFighterStyle() { optionsCard("Pick Your Fighter Style", "Your fighter style changes how you fight every round.", FIGHTER_STYLES, "fighterStyle", chooseMeasure); }
  function chooseMeasure() {
    const m = build.measure;
    jCard({
      tag: "Boxing", iconSrc: E("1f4cf"), title: "Height, Reach, Weight & Muscle",
      lead: `Set your body. These numbers change your stats.<br><br><label class="hr-lab">Height (cm, 140–215)</label><input id="bxH" type="number" value="${m.heightCm}" style="width:100%;padding:8px"><label class="hr-lab">Reach (cm, 140–225)</label><input id="bxR" type="number" value="${m.reachCm}" style="width:100%;padding:8px"><label class="hr-lab">Weight (kg, 40–180)</label><input id="bxW" type="number" step="0.1" value="${m.weightKg}" style="width:100%;padding:8px"><label class="hr-lab">Muscle (0–100)</label><input id="bxM" type="number" value="${m.muscle}" style="width:100%;padding:8px"><div style="font-size:11px;color:#666;margin-top:6px">Taller: +defense; shorter: +speed. Longer reach: +defense and reach. More weight: +damage and chin, −speed and stamina. More muscle: +damage and chin.</div>`,
      choices: [["Preview My Stats", () => {
        build.measure = {
          heightCm: clamp(Number((document.getElementById("bxH") || {}).value) || m.heightCm, 140, 215),
          reachCm: clamp(Number((document.getElementById("bxR") || {}).value) || m.reachCm, 140, 225),
          weightKg: Math.round(clamp(Number((document.getElementById("bxW") || {}).value) || m.weightKg, 40, 180) * 10) / 10,
          muscle: clamp(Number((document.getElementById("bxM") || {}).value) || m.muscle, 0, 100),
        };
        previewBuildCard();
      }], ["Back", chooseBlock]],
    });
  }
  function previewBuildCard() {
    const s = deriveStats(build.measure, build.stance, build.style, build.block, build.fighterStyle);
    const div = divisionFor(build.measure.weightKg);
    jCard({
      tag: "Boxing", iconSrc: ICON, title: `${esc(build.nickname)} — Ready to Sign?`,
      lead: `Stance: <b>${STANCES[build.stance].name}</b> · Style: <b>${BOXING_STYLES[build.style].name}</b><br>Block: <b>${BLOCK_STYLES[build.block].name}</b> · Fighter: <b>${FIGHTER_STYLES[build.fighterStyle].name}</b><br>Division: <b>${div.name}</b> (${build.measure.weightKg} kg) · ${build.measure.heightCm} cm · reach ${build.measure.reachCm} cm · muscle ${build.measure.muscle}`,
      rows: [["Damage", String(s.dmg)], ["Speed", String(s.speed)], ["Defense", String(s.defense)], ["Chin", String(s.chin)], ["Stamina", String(s.stamina)], ["Overall", String(Math.round((s.dmg + s.speed + s.defense + s.chin + s.stamina) / 5))]],
      choices: [["Start Boxing Career", () => { startCareer(build); build = null; }], ["Change Measurements", chooseMeasure], ["Back", chooseFighterStyle]],
    });
  }
  function startCareer(cfg) {
    const b = fresh();
    Object.assign(b, {
      on: true, nickname: cleanNick(cfg.nickname), stance: cfg.stance, style: cfg.style, block: cfg.block, fighterStyle: cfg.fighterStyle,
      measure: { ...cfg.measure }, stats: deriveStats(cfg.measure, cfg.stance, cfg.style, cfg.block, cfg.fighterStyle),
    });
    b.div = divisionFor(b.measure.weightKg).id;
    b.yr = { age: state.age, sessions: 0, rerolls: 0, fought: false, specialDone: false };
    b.pool = {};
    state.boxing = b;
    ensurePool(b.div);
    try { if (state.body && typeof state.body === "object") { state.body.dw = (Number(state.body.dw) || 0) + (b.measure.weightKg - defaultsFromBody().weightKg); } } catch (e) {}
    sayIt(`I started my boxing career as ${b.nickname} in the ${divisionFor(b.measure.weightKg).name} division.`);
    render(); save();
    jCard({ tag: "Boxing", iconSrc: ICON, title: "Welcome to the Fight Game", lead: `You start ranked <b>#20</b> in the ${divById(b.div).name} division. Win your yearly ranked fight to move up two places. Reach #1 for a title shot, then defend the belt.`, rows: [["Ranking", "#20"], ["Division", divById(b.div).name], ["Coach", "No coach (training alone is free)"]], choices: [["Enter the Gym", open]] });
  }
  function setupPreviewCard() {
    const b = B();
    jCard({
      tag: "Boxing", iconSrc: ICON, title: `${esc(b.nickname)} — Boxer Profile`,
      lead: `Stance: ${STANCES[b.stance].name}<br>Style: ${BOXING_STYLES[b.style].name}<br>Block: ${BLOCK_STYLES[b.block].name}<br>Fighter: ${FIGHTER_STYLES[b.fighterStyle].name}<br>Body: ${b.measure.heightCm} cm · reach ${b.measure.reachCm} cm · ${b.measure.weightKg} kg · muscle ${b.measure.muscle}`,
      rows: [["Damage", String(b.stats.dmg)], ["Speed", String(b.stats.speed)], ["Defense", String(b.stats.defense)], ["Chin", String(b.stats.chin)], ["Stamina", String(b.stats.stamina)], ["Overall", String(overall(b))], ["Record", `${b.rec.w}-${b.rec.l}-${b.rec.d}`], ["Ranking", rankLabel(b)]],
      choices: [["Close", open]],
    });
  }
  function profileCard() { setupPreviewCard(); }
  function retire() {
    const b = B();
    if (!b.on) return { ok: false };
    b.retired = true; b.on = false; b.retiredAge = state.age; b.retiredFromRank = b.rank; b.retiredFromChamp = !!b.champ;
    b.offer = null;
    sayIt(`I retired from boxing with a record of ${b.rec.w}-${b.rec.l}${b.rec.d ? "-" + b.rec.d : ""} and ${money(b.earn)} earned.`);
    render(); save();
    return { ok: true };
  }
  function retiredScreen() {
    const b = B(); injectCSS();
    if (!screenOpen("BOXING — RETIRED", closeBoxing)) return;
    const yrs = Math.max(0, (state.age || 0) - (b.retiredAge ?? state.age));
    sList.innerHTML =
      `<div class="sec">Retired at age ${b.retiredAge ?? state.age} · away for ${yrs} year${yrs === 1 ? "" : "s"}</div>` +
      row("bxProfRet", ICON, `${esc(b.nickname || "Boxer")} · ${divById(b.div).name}`, `${b.rec.w}-${b.rec.l}${b.rec.d ? "-" + b.rec.d : ""} (${b.rec.ko} KO) · ${money(b.earn)} earned · OVR ${overall(b)}`, true) +
      row("bxComeBack", E("1f94a"), "Start a Comeback", "Return to boxing keeping record, earnings and fame. Age lowers stats and you start lower in the rankings.", false) +
      row("bxBackRet", E("1f4cb"), "Go back", "Occupation", false);
    click("bxComeBack", () => { const r = comeback(); if (r && r.ok) open(); });
    click("bxBackRet", closeBoxing);
  }
  function comeback() {
    const b = B();
    if (!b.retired) return { ok: false };
    const away = Math.max(0, (state.age || 0) - (b.retiredAge ?? state.age));
    const agePen = Math.max(0, (state.age || 0) - 28);
    const pen = Math.min(35, away * 2 + agePen);
    if (pen > 0) {
      ["dmg", "speed", "defense", "chin", "stamina"].forEach((k) => { b.stats[k] = clamp(Math.round((b.stats[k] || 30) - pen * (k === "speed" || k === "stamina" ? 0.8 : 0.45)), 5, 99); });
    }
    b.rank = Math.min(20, Math.max(12, (b.retiredFromRank || 20) + 5 + Math.floor(away / 2)));
    b.champ = false; b.titleWins = b.titleWins || 0; b.defenses = 0;
    b.on = true; b.retired = false; b.comebacks = (b.comebacks || 0) + 1;
    b.yr = { age: state.age, sessions: 0, rerolls: 0, fought: false, specialDone: false };
    b.offer = null; b.pool = {};
    sayIt(`I came back to boxing as ${b.nickname} at age ${state.age}, starting at #${b.rank}. Age penalty: -${pen} to skills.`);
    render(); save();
    return { ok: true, rank: b.rank, penalty: pen };
  }

  // train screen
  function trainScreen() {
    const b = B(); resetYear(b); injectCSS();
    if (!screenOpen("TRAINING", open)) return;
    const c = coachOf(b);
    sList.innerHTML =
      `<div class="sec">${esc(b.nickname)} · ${10 - (b.yr.sessions || 0)} sessions left</div>` +
      row("bxCoach2", E("1f3c5"), `Coach: ${esc(c.name)}`, c.cost ? `${money(price(c.cost))}/yr · gains x${c.mult}` : "Training alone is free", false) +
      `<div class="sec">Exercises</div>` +
      TRAIN.map((t) => row("bxTr_" + t.id, t.icon, t.name, t.desc, false)).join("") +
      row("bxBack2", E("1f4cb"), "Back", "Boxing hub", false);
    TRAIN.forEach((t) => click("bxTr_" + t.id, () => {
      const r = train(t.id);
      if (!r.ok) return;
      jCard({ tag: "Boxing", iconSrc: t.icon, title: t.name, lead: `Coach: ${esc(r.coach)}. Sessions left this year: ${r.sessionsLeft}.`, rows: r.rows, choices: [["Continue", trainScreen]] });
    }));
    click("bxCoach2", coachScreen);
    click("bxBack2", open);
  }
  function coachScreen() {
    const b = B(); injectCSS();
    if (!screenOpen("COACHES", open)) return;
    sList.innerHTML = `<div class="sec">Solo training is free. Coaches cost according to their level.</div>` +
      COACHES.map((c) => row("bxCh_" + c.id, c.id ? E("1f3c5") : E("1f6ab"), c.name, `${c.id ? money(price(c.cost)) + "/yr" : "Free"} · training gains x${c.mult}${Number(b.coach) === c.id ? " · current" : ""}`, Number(b.coach) === c.id)).join("") +
      row("bxBack3", E("1f4cb"), "Back", "Boxing hub", false);
    COACHES.forEach((c) => click("bxCh_" + c.id, () => {
      const r = hireCoach(c.id);
      if (!r.ok) { notice("Coach", r.reason || "Not possible.", null, !0); return; }
      sayIt(c.id ? `I hired ${c.name}.` : "I train alone for free.");
      coachScreen();
    }));
    click("bxBack3", open);
  }
  function weightScreen() {
    const b = B(); resetYear(b); injectCSS();
    if (!screenOpen("WEIGHT & DIVISION", open)) return;
    sList.innerHTML = `<div class="sec">Body</div>` +
      row("bxWInfo", E("2696-fe0f"), `${b.measure.weightKg} kg · ${divById(b.div).name}`, `${b.measure.heightCm} cm · reach ${b.measure.reachCm} cm · muscle ${b.measure.muscle}/100`, true) +
      `<div class="sec">Training sessions (${10 - (b.yr.sessions || 0)} left)</div>` +
      TRAIN.filter((t) => t.special).map((t) => row("bxW_" + t.id, t.icon, t.name, t.desc, false)).join("") +
      row("bxBack4", E("1f4cb"), "Back", "Boxing hub", false);
    TRAIN.filter((t) => t.special).forEach((t) => click("bxW_" + t.id, () => { const r = train(t.id); if (r.ok) jCard({ tag: "Boxing", iconSrc: t.icon, title: t.name, lead: "Your body changes. Weight changes can move you to a new division.", rows: r.rows, choices: [["Continue", weightScreen]] }); }));
    click("bxBack4", open);
  }
  function managerScreen() {
    const b = B(); injectCSS();
    if (!screenOpen("MANAGER", open)) return;
    if (b.manager) {
      const m = b.manager;
      sList.innerHTML = `<div class="sec">Your manager</div>` + row("bxMgrInfo", E("1f91d"), m.name, `${m.note} · takes ${Math.round(m.cut * 100)}% of your purse · purse multiplier x${(1.15 + m.q * 0.2).toFixed(2)}`, true) +
        row("bxFire", E("1f6ab"), "Fire Manager", "Go back to handling your own money", false) + row("bxBack5", E("1f4cb"), "Back", "Boxing hub", false);
      click("bxFire", () => { fireManager(); managerScreen(); });
    } else {
      const pool = managerCandidates();
      sList.innerHTML = `<div class="sec">Optional manager: better purses for a cut</div>` +
        pool.map((m, i) => row("bxMgr_" + i, E("1f91d"), m.name, `${m.note} · ${Math.round(m.cut * 100)}% cut · purse x${(1.15 + m.q * 0.2).toFixed(2)}`, false)).join("") +
        row("bxBack5", E("1f4cb"), "Back", "Boxing hub", false);
      pool.forEach((m, i) => click("bxMgr_" + i, () => { const r = hireManager(i); if (r.ok) { sayIt(`${m.name} is now my manager.`); managerScreen(); } }));
    }
    click("bxBack5", open);
  }
  function rankScreen() {
    const b = B(); injectCSS();
    if (!screenOpen("RANKINGS", open)) return;
    const pool = ensurePool(b.div);
    let rows = `<div class="sec">${divById(b.div).name} · You: ${rankLabel(b)}</div>`;
    if (b.champ) rows += row("bxMe", E("1f3c6"), `${esc(fullName(b))} (You) · Champion`, `${overall(b)} OVR · ${b.rec.w}-${b.rec.l}-${b.rec.d} · ${b.defenses} defense(s)`, true);
    rows += row("bxChamp", E("1f451"), `${pool.champ.first} "${pool.champ.nick}" ${pool.champ.last}`, `Champion · ${pool.champ.ovr} OVR · ${pool.champ.rec.w}-${pool.champ.rec.l}-${pool.champ.rec.d} · ${oppStyleName(pool.champ)}`, true);
    rows += pool.ranks.map((o, i) => {
      const r = i + 1;
      const me = !b.champ && r === b.rank;
      return row("bxRank" + r, me ? ICON : E("1f3c5"), `${r}. ${me ? `${esc(fullName(b))} (You)` : `${o.first} "${o.nick}" ${o.last}`}`, `${me ? "" : o.ovr + " OVR · "}${me ? overall(b) + " OVR · " : ""}${o.rec.w}-${o.rec.l}-${o.rec.d} · ${oppStyleName(o)}`, true);
    }).join("");
    rows += row("bxBack6", E("1f4cb"), "Back", "Boxing hub", false);
    sList.innerHTML = rows;
    click("bxBack6", open);
  }
  function historyScreen() {
    const b = B(); injectCSS();
    if (!screenOpen("FIGHT HISTORY", open)) return;
    const rows = b.history.length ? [...b.history].reverse().map((h, i) => row("bxH" + i, h.res === "W" ? E("1f3c6") : h.res === "L" ? E("1f622") : E("2696-fe0f"), `${h.res === "W" ? "Win" : h.res === "L" ? "Loss" : "Draw"} vs ${esc(h.opp)}${h.title ? " · Title" : ""}`, `${h.how}${h.round ? " · round " + h.round : ""} · age ${h.age} · #${h.rankBefore} → ${h.champ ? "Champion" : "#" + h.rankAfter} · ${money(h.purse)}`, true)).join("") : `<div class="row"><div class="t"><span>No fights yet</span></div></div>`;
    sList.innerHTML = `<div class="sec">${b.rec.w}-${b.rec.l}${b.rec.d ? "-" + b.rec.d : ""} · ${b.rec.ko} KO</div>` + rows + row("bxBack7", E("1f4cb"), "Back", "Boxing hub", false);
    click("bxBack7", open);
  }

  // opponent offer / fight launch
  function openNextFight() {
    const b = B(); resetYear(b);
    if (b.yr.fought) { notice("Done for the year", "You already had your fight this year. Train and come back next year.", open, !0); return; }
    const off = makeOffer();
    if (!off) return;
    const o = off.opp;
    const title = off.kind === "title" || off.kind === "defense";
    jCard({
      tag: "Boxing", iconSrc: title ? E("1f3c6") : E("1f94a"), title: title ? (off.kind === "defense" ? "Title Defense" : "Title Fight") : "Fight Offer", close: !0,
      lead: `${off.kind === "defense" ? "A challenger wants your belt." : off.kind === "title" ? "You are #1. The champion is waiting." : `You are #${b.rank}. A win moves you up two places.`}${b.manager ? `<br><br>Manager ${esc(b.manager.name)} negotiated the purse.` : ""}`,
      rows: [
        ["Opponent", `${o.first} "${o.nick}" ${o.last}`], ["Ranking", o.champion ? "Champion" : "#" + o.rank],
        ["OVR", String(o.ovr)], ["Style", oppStyleName(o)], ["Record", `${o.rec.w}-${o.rec.l}${o.rec.d ? "-" + o.rec.d : ""} (${o.rec.ko} KO)`],
        ["Weight", `${o.weightKg} kg`], ["Reach", `${o.reachCm} cm`], ["Height", `${o.heightCm} cm`],
        ["Purse", money(purseFor(b, off))], ["Rounds", title ? 4 : 3],
      ],
      choices: [
        ["Accept the fight", () => { beginFightWithOffer(off); }, "dark"],
        [`Change opponent (${3 - (b.yr.rerolls || 0)} left this year)`, () => {
          const r = rerollOffer();
          if (!r.ok) { notice("Change opponent", r.reason, null, !0); return; }
          openNextFight();
        }],
        ["Not now", open],
      ],
    });
  }
  function beginFightWithOffer(off) {
    const b = B();
    const opp = off.opp;
    sayIt(`I am fighting ${opp.first} ${opp.last}${off.kind === "title" || off.kind === "defense" ? " for the title" : ""}.`);
    const fight = createFight(opp, { title: off.kind === "title" || off.kind === "defense", kind: off.kind, rounds: off.kind === "title" || off.kind === "defense" ? 4 : 3 });
    b.lastFight = { age: state.age, opp: `${opp.first} ${opp.last}`, inProgress: true };
    runFightUI(fight);
  }

  // playable fight UI
  let uiFight = null;
  function runFightUI(fight) {
    injectCSS();
    if (uiFight) stopFightUI();
    uiFight = { fight, timer: null, key: null, finished: false, heldMove: null, lastTick: 0 };
    const wrap = evWrap, evEl = ev;
    evWrap.classList.add("open");
    evEl.style.overflow = "auto";
    evEl.style.overscrollBehavior = "contain";
    const pNick = esc(B().nickname || "Boxer");
    const oName = esc(fight.opponent.name);
    evEl.innerHTML = `<div class="uf-flash" id="bxFlash"></div><div class="jcw bx-fight" id="bxFightWrap">
      <div class="jm-tag">${fight.title ? "Title Fight" : "Fight Night"}</div>
      <h4><img src="fight/icon.png" alt=""><span id="bxFightTitle">${esc(fight.playerName || (state.first || ""))} vs ${oName}</span></h4>
      <div class="bx-clock"><span id="bxRound">ROUND 1/${fight.rounds}</span><span id="bxTime"></span></div>
      <div class="uf-ring bx-ring-uf" id="bxRing">
        <div class="bx-dmg-layer" id="bxDmgLayer"></div>
        <div class="bx-warn" id="bxWarn" aria-live="polite"></div>
        <div class="uf-f bx-me" id="bxMe" data-f="0"><div class="uf-body"><i id="bxFaceMe"></i><img class="uf-g l" src="fight/glove-red-left.png" alt=""><img class="uf-g r" src="fight/glove-red-right.png" alt=""></div></div>
        <div class="uf-f bx-opp" id="bxOpp" data-f="1"><div class="uf-body"><i id="bxFaceOpp"></i><img class="uf-g l" src="fight/glove-blue-left.png" alt=""><img class="uf-g r" src="fight/glove-blue-right.png" alt=""></div></div>
      </div>
      <div class="uf-hp bx-hp">
        <div class="bx-hp-side"><b class="bx-name">You · ${pNick}</b><span class="bx-lab">Health</span><div class="uf-bar"><u id="bxHpMe" style="width:100%"></u></div><span class="bx-lab">Stamina</span><div class="bx-st"><u id="bxStMe" style="width:100%"></u></div></div>
        <div class="bx-hp-side"><b class="bx-name">${oName}</b><span class="bx-lab">Health</span><div class="uf-bar"><u id="bxHpOpp" style="width:100%"></u></div><span class="bx-lab">Stamina</span><div class="bx-st"><u id="bxStOpp" style="width:100%"></u></div></div>
      </div>
      <div class="bx-meta"><span id="bxDist">Distance ${Math.round(fight.dist)}</span><span id="bxCombo">Combo 0</span></div>
      <div class="bx-log" id="bxLog">Move in/out, dodge with ▲ / ▼. Watch the red warning and strike when the opening appears.</div>
      <div class="bx-pads">
        <div class="bx-dpad">
          <button type="button" class="d-up" data-bx-move="up" aria-label="Dodge up"><b>▲</b><small>Dodge</small></button>
          <button type="button" class="d-left" data-bx-move="left" aria-label="Move in"><b>◀</b><small>In</small></button>
          <button type="button" class="d-down" data-bx-move="down" aria-label="Dodge down"><b>▼</b><small>Dodge</small></button>
          <button type="button" class="d-right" data-bx-move="right" aria-label="Move out"><b>▶</b><small>Out</small></button>
        </div>
        <div class="bx-punch">
          <button type="button" data-bx-punch="jab"><b>Jab</b><small>J</small></button>
          <button type="button" data-bx-punch="cross"><b>Cross</b><small>K</small></button>
          <button type="button" data-bx-punch="hook"><b>Hook</b><small>L</small></button>
          <button type="button" data-bx-punch="uppercut"><b>Uppercut</b><small>U</small></button>
        </div>
      </div>
      <div class="bx-fight-foot"><button type="button" id="bxForfeit">Forfeit fight</button></div>
    </div>`;
    const byId = (id) => document.getElementById(id);
    const vp = { px: 0.5, py: 0.5, ox: 0.5, oy: 0.5, prevMe: fight.player.hp, prevOpp: fight.opponent.hp, kbMe: 0, kbOpp: 0, prevDist: fight.dist, warnKey: "" };
    const placeFighters = () => {
      const meEl = byId("bxMe"), opEl = byId("bxOpp");
      if (!meEl || !opEl) return;
      const d = Math.max(0, Math.min(170, fight.dist || 55));
      const sep = 0.08 + (d / 170) * 0.28;
      vp.px = 0.5 - sep - vp.kbMe; vp.ox = 0.5 + sep + vp.kbOpp;
      meEl.style.left = (vp.px * 100) + "%"; meEl.style.top = (vp.py * 100) + "%"; meEl.style.transform = "translate(-50%,-50%)";
      opEl.style.left = (vp.ox * 100) + "%"; opEl.style.top = (vp.oy * 100) + "%"; opEl.style.transform = "translate(-50%,-50%)";
    };
    const dmgFloat = (who, amount) => {
      const layer = byId("bxDmgLayer"); if (!layer) return;
      const sp = document.createElement("span");
      sp.className = "bx-dmg" + (who === "me" ? " taken" : "");
      sp.textContent = "-" + Math.max(1, Math.round(amount));
      sp.style.left = ((who === "me" ? vp.px : vp.ox) * 100) + "%";
      sp.style.top = ((who === "me" ? vp.py : vp.oy) * 100 - 8) + "%";
      layer.appendChild(sp);
      setTimeout(() => { try { sp.remove(); } catch (e) {} }, 750);
    };
    const flash = () => { const fl = byId("bxFlash"); if (!fl) return; fl.classList.remove("on"); fl.offsetWidth; fl.classList.add("on"); };
    const hitMark = (el) => {
      if (!el) return;
      el.classList.add("bx-hit");
      setTimeout(() => { try { el.classList.remove("bx-hit"); } catch (e) {} }, 150);
    };
    const stepMark = (el) => {
      if (!el) return;
      el.classList.remove("bx-step"); el.offsetWidth; el.classList.add("bx-step");
      setTimeout(() => { try { el.classList.remove("bx-step"); } catch (e) {} }, 190);
    };
    const gloveTimers = {};
    const swing = (who, punch) => {
      const el = byId(who === "me" ? "bxMe" : "bxOpp");
      if (!el) return;
      const isLeft = punch === "jab" || punch === "hook";
      const glove = el.querySelector(isLeft ? ".uf-g.l" : ".uf-g.r") || el.querySelector(".uf-g");
      if (glove) {
        glove.style.transform = "translate(" + (who === "me" ? "120%" : "-120%") + ",-18%) scale(1.18)";
        if (gloveTimers[who]) clearTimeout(gloveTimers[who]);
        gloveTimers[who] = setTimeout(() => { glove.style.transform = ""; gloveTimers[who] = null; }, 150);
      }
    };
    const command = (kind, val) => {
      if (!uiFight || uiFight.finished) return;
      let r;
      if (kind === "move") {
        r = moveFighter(fight, val);
        if (r && r.ok) {
          if (val === "up") vp.py = Math.max(0.25, vp.py - 0.06);
          if (val === "down") vp.py = Math.min(0.75, vp.py + 0.06);
          placeFighters();
        }
      } else {
        r = playerPunch(fight, val);
        if (r && r.ok && r.reason !== "cooldown") swing("me", val);
      }
      if (r && r.hit) { flash(); vp.kbOpp = Math.min(0.14, vp.kbOpp + 0.055); if (r.dmg) dmgFloat("opp", r.dmg); placeFighters(); }
      renderFightBars();
      return r;
    };
    const bindBtn = (btn, kind, val, repeatable) => {
      const release = () => {
        btn.classList.remove("bx-down");
        btn._bxDownAt = Date.now();
        if (uiFight && uiFight.heldMove && uiFight.heldMove.btn === btn) uiFight.heldMove = null;
      };
      const fire = (e) => {
        if (e && e.preventDefault) e.preventDefault();
        btn._bxDownAt = Date.now();
        btn.classList.add("bx-down");
        command(kind, val);
        if (repeatable && uiFight) uiFight.heldMove = { btn, kind, val };
      };
      if (window.PointerEvent) {
        btn.addEventListener("pointerdown", (e) => { try { if (btn.setPointerCapture) btn.setPointerCapture(e.pointerId); } catch (err) {} fire(e); });
        btn.addEventListener("pointerup", release);
        btn.addEventListener("pointercancel", release);
        btn.addEventListener("pointerleave", release);
      } else {
        btn.addEventListener("touchstart", (e) => { fire(e); }, { passive: false });
        btn.addEventListener("touchend", release);
        btn.addEventListener("mousedown", fire);
        btn.addEventListener("mouseup", release);
        btn.addEventListener("mouseleave", release);
      }
      btn.addEventListener("click", (e) => {
        if (btn._bxDownAt && Date.now() - btn._bxDownAt < 500) { if (e && e.preventDefault) e.preventDefault(); return; }
        command(kind, val);
      });
      btn.addEventListener("contextmenu", (e) => { if (e && e.preventDefault) e.preventDefault(); });
    };
    evEl.querySelectorAll("[data-bx-move]").forEach((btn) => {
      const val = btn.getAttribute("data-bx-move");
      bindBtn(btn, "move", val, val === "left" || val === "right");
    });
    evEl.querySelectorAll("[data-bx-punch]").forEach((btn) => bindBtn(btn, "punch", btn.getAttribute("data-bx-punch"), false));
    byId("bxForfeit").onclick = () => {
      if (!uiFight || uiFight.finished) return;
      endFight(fight, "opp", "Forfeit", fight.round);
      finishFightUI();
    };
    uiFight.key = (e) => {
      if (!uiFight || uiFight.finished) return;
      const k = e.key;
      const map = { ArrowUp: ["move", "up"], ArrowDown: ["move", "down"], ArrowLeft: ["move", "left"], ArrowRight: ["move", "right"],
        j: ["punch", "jab"], J: ["punch", "jab"], k: ["punch", "cross"], K: ["punch", "cross"], l: ["punch", "hook"], L: ["punch", "hook"], u: ["punch", "uppercut"], U: ["punch", "uppercut"],
        "1": ["punch", "jab"], "2": ["punch", "cross"], "3": ["punch", "hook"], "4": ["punch", "uppercut"] };
      if (!map[k]) return;
      if (e.preventDefault) e.preventDefault();
      command(map[k][0], map[k][1]);
    };
    document.addEventListener("keydown", uiFight.key);
    function renderFightBars() {
      if (!uiFight || uiFight.finished) return;
      const hpMe = byId("bxHpMe"), stMe = byId("bxStMe"), hpOpp = byId("bxHpOpp"), stOpp = byId("bxStOpp");
      if (!hpMe) return;
      const pm = clamp((fight.player.hp / fight.player.maxHp) * 100, 0, 100);
      const po = clamp((fight.opponent.hp / fight.opponent.maxHp) * 100, 0, 100);
      hpMe.style.width = pm + "%";
      hpMe.style.background = pm > 50 ? "#2fa03b" : pm > 25 ? "#f5841f" : "#d0312d";
      hpOpp.style.width = po + "%";
      hpOpp.style.background = po > 50 ? "#2fa03b" : po > 25 ? "#f5841f" : "#d0312d";
      stMe.style.width = clamp((fight.player.stam / fight.player.maxStam) * 100, 0, 100) + "%";
      stOpp.style.width = clamp((fight.opponent.stam / fight.opponent.maxStam) * 100, 0, 100) + "%";
      const rEl = byId("bxRound"), tEl = byId("bxTime"), dEl = byId("bxDist"), cEl = byId("bxCombo"), lEl = byId("bxLog");
      if (rEl) rEl.textContent = `ROUND ${fight.round}/${fight.rounds}`;
      if (tEl) tEl.textContent = `${Math.max(0, Math.ceil((fight.totalMs - fight.t) / 1000))}s`;
      if (dEl) dEl.textContent = `Distance ${Math.round(fight.dist)}`;
      if (cEl) cEl.textContent = `Combo ${fight.player.combo}`;
      if (lEl) lEl.textContent = fight.log.slice(-2).join(" · ") || "Fight!";
      const o = fight.opponent;
      const warn = byId("bxWarn"), oppEl = byId("bxOpp"), meEl = byId("bxMe");
      if (o.pendingPunch && o.windupUntil > fight.t) {
        const P = PUNCHES[o.pendingPunch] || { name: "Punch" };
        const key = o.pendingPunch + ":" + Math.round(o.windupUntil);
        if (vp.warnKey !== key) {
          vp.warnKey = key;
          if (warn) {
            warn.innerHTML = `<b>⚠ ${esc(P.name.toUpperCase())} incoming · tap ▲/▼ to dodge or ▶ to step out</b><i><u id="bxWarnBar"></u></i>`;
            warn.classList.add("on");
          }
          if (oppEl) oppEl.classList.add("bx-windup");
        }
        const bar = byId("bxWarnBar");
        if (bar) {
          const total = Math.max(1, o.windupUntil - (o.windupStart || 0));
          bar.style.width = clamp(((o.windupUntil - fight.t) / total) * 100, 0, 100) + "%";
        }
      } else if (vp.warnKey) {
        vp.warnKey = "";
        if (warn) { warn.classList.remove("on"); warn.innerHTML = ""; }
        if (oppEl) oppEl.classList.remove("bx-windup");
      }
      if (Math.abs(fight.dist - vp.prevDist) > 0.4) {
        stepMark(oppEl);
        vp.prevDist = fight.dist;
      }
      if (fight.opponent.hp < vp.prevOpp) {
        const d = vp.prevOpp - fight.opponent.hp;
        flash(); vp.kbOpp = Math.min(0.16, vp.kbOpp + 0.05); dmgFloat("opp", d); hitMark(oppEl);
      }
      if (fight.player.hp < vp.prevMe) {
        const d = vp.prevMe - fight.player.hp;
        hitMark(meEl);
        swing("opp", o.lastPunch || "cross");
        vp.py = Math.min(0.8, vp.py + 0.03); vp.kbMe = Math.min(0.14, vp.kbMe + 0.05); flash(); dmgFloat("me", d);
      }
      vp.prevMe = fight.player.hp; vp.prevOpp = fight.opponent.hp;
      vp.kbOpp *= 0.72; vp.kbMe *= 0.72; if (vp.kbOpp < 0.002) vp.kbOpp = 0; if (vp.kbMe < 0.002) vp.kbMe = 0;
      placeFighters();
    }
    try {
      const fMe = byId("bxFaceMe"), fOp = byId("bxFaceOpp");
      if (fMe && typeof npcFace === "function") fMe.replaceWith(npcFace(state.look || fight.player.look, state.g || "m", state.age || 25, "happy", "face"));
      if (fOp && typeof npcFace === "function") fOp.replaceWith(npcFace(fight.opp.look || (fight.opponent && fight.opponent.look), fight.opp.g || "m", fight.opp.age || 26, "happy", "face"));
    } catch (e) {}
    renderFightBars();
    const step = () => {
      if (!uiFight || uiFight.finished) return;
      const now = Date.now();
      const dt = uiFight.lastTick ? Math.max(16, Math.min(120, now - uiFight.lastTick)) : 50;
      uiFight.lastTick = now;
      if (uiFight.heldMove && !fight.over && fight.t >= (fight.player.moveCooldownUntil || 0)) command("move", uiFight.heldMove.val);
      const out = tickFight(fight, dt);
      if (out && out.events) {
        out.events.forEach((evt) => {
          if (evt && evt.punch) swing("opp", evt.punch);
        });
      }
      renderFightBars();
      if (fight.over) finishFightUI();
    };
    uiFight.timer = setInterval(step, 50);
    uiFight.command = command;
    uiFight.fight = fight;
    window.__BX_UI = uiFight;
  }
  function stopFightUI() {
    if (!uiFight) return;
    if (uiFight.timer) { clearInterval(uiFight.timer); uiFight.timer = null; }
    if (uiFight.key) { document.removeEventListener("keydown", uiFight.key); uiFight.key = null; }
    uiFight.heldMove = null;
  }
  function finishFightUI() {
    if (!uiFight || uiFight.finished) return;
    uiFight.finished = true;
    stopFightUI();
    const f = uiFight.fight;
    const out = resolveFight(f);
    const r = f.result;
    const title = out.won ? (out.titleWon ? "New Champion!" : "Victory!") : out.draw ? "Draw" : out.titleLost ? "Title Lost" : "Defeat";
    const winner = out.won ? `${esc(f.opp.first)} ${esc(f.opp.last)} was beaten` : out.draw ? `You fought to a draw with ${esc(f.opp.first)} ${esc(f.opp.last)}` : `${esc(f.opp.first)} ${esc(f.opp.last)} wins`;
    const rankTxt = out.champ ? `Champion (from ${out.rankBefore ? "#" + out.rankBefore : "#1"})` : `#${out.rankBefore || "--"} → #${out.rankAfter}`;
    // [fix] show the result directly inside the fight overlay with a Continue button.
    // Before, jCard waited for evWrap to close while the fight timer was already stopped, so the screen froze.
    ev.style.overflow = "auto";
    ev.innerHTML = `<div class="jcw bx-result" id="bxResult">
      <div class="jm-tag">Boxing</div>
      <h4><img src="${out.won ? E("1f3c6") : E("1f622")}" alt=""><span>${esc(title)}</span></h4>
      <div class="lead"><b>${winner}</b> by ${esc(r.method)}${r.round ? ` in round ${r.round}` : ""}.${out.titleWon ? "<br><br>You are the new champion!" : out.titleLost ? "<br><br>You lost your belt." : ""}</div>
      <table class="nt"><tbody>
        <tr><td><b>Winner</b></td><td>${out.won ? "You" : out.draw ? "Draw" : esc(`${f.opp.first} ${f.opp.last}`)}</td></tr>
        <tr><td><b>Method</b></td><td>${esc(r.method)}</td></tr>
        <tr><td><b>Round</b></td><td>${r.round || "-"}</td></tr>
        <tr><td><b>Purse</b></td><td>${money(out.purse)}</td></tr>
        <tr><td><b>Fame</b></td><td>+${out.fameGain}</td></tr>
        <tr><td><b>Ranking</b></td><td>${rankTxt}</td></tr>
        <tr><td><b>Record</b></td><td>${out.rec.w}-${out.rec.l}${out.rec.d ? "-" + out.rec.d : ""} (${out.rec.ko} KO)</td></tr>
      </tbody></table>
      <button class="jm-apply ev-btn" id="bxResultContinue" style="margin-top:10px">Continue</button>
    </div>`;
    const btn = document.getElementById("bxResultContinue");
    if (btn) btn.onclick = () => { uiFight = null; window.__BX_UI = null; try { evWrap.classList.remove("open"); } catch (e) {} open(); };
  }

  // ------------------------------------------------------------------ yearly tick
  function yearTick() {
    if (typeof state === "undefined" || !state.boxing || !state.boxing.on || state.dead) return;
    const b = B();
    if (state.prison) { b.offer = null; return; }
    resetYear(b);
    const c = coachOf(b);
    if (c.cost && b.coachPaidAge !== state.age) {
      const fee = Math.round(price(c.cost));
      if ((Number(state.money) || 0) >= fee) {
        state.money -= fee; b.coachPaidAge = state.age;
        sayIt(`I paid ${c.name} ${money(fee)} for this year.`);
      } else {
        b.coach = 0; b.coachPaidAge = state.age;
        notice("Coach left", `You could not afford ${c.name}, so you are back to training alone.`, null, !0);
      }
    }
    // weight/muscle drift from age? keep simple, refresh division and gym
    b.div = divisionFor(b.measure.weightKg).id;
    gymInfo(b);
    render(); save();
  }

  // ------------------------------------------------------------------ hook into Fighter/Combat Sports + jobline
  function installUI(tries = 0) {
    if (typeof window.FIGHTER !== "object" || typeof window.FIGHTER.open !== "function" || typeof window.openSpecialCareers !== "function") {
      if (tries < 120) return setTimeout(() => installUI(tries + 1), 150);
      return;
    }
    if (installUI.done) return;
    installUI.done = true;
    const orig = window.FIGHTER.open;
    window.FIGHTER.open = function () {
      const out = orig.apply(this, arguments);
      try {
        const boxingRow = sList.querySelector('[data-fi="boxing"]');
        if (boxingRow) {
          const b = sTitle.querySelector ? null : null;
          boxingRow.innerHTML = `<img src="${ICON}" alt=""><div class="t"><b>Boxing Career</b><span>Custom boxer · playable fights · real divisions · #20 to champion</span></div>${chev()}`;
          boxingRow.onclick = () => { try { play("choice"); } catch (e) {} open(); };
        }
        // also add a direct Boxing row on the Fighter screen for old saves and new players
        if (!document.querySelector("[data-fi='boxing-career']") && sList) {
          const target = sList.querySelector('[data-fi="boxing"]') || sList.querySelector('[data-fi="mma"]');
          const html = `<div class="row" data-fi="boxing-career"><img src="${ICON}" alt=""><div class="t"><b>Boxing Career</b><span>Start or continue your customizable boxing career</span></div>${chev()}</div>`;
          if (target) target.insertAdjacentHTML("afterend", html); else sList.insertAdjacentHTML("beforeend", html);
          const el = sList.querySelector("[data-fi='boxing-career']");
          if (el) el.onclick = () => { try { play("choice"); } catch (e) {} open(); };
        }
      } catch (e) { warn("menu", e); }
      return out;
    };
    const origSpecial = window.openSpecialCareers;
    window.openSpecialCareers = function () {
      const out = origSpecial.apply(this, arguments);
      try {
        const fighter = sList.querySelector('[data-pack="fighter"]');
        if (fighter) fighter.onclick = () => { try { play("choice"); } catch (e) {} window.FIGHTER.open(); };
        const combat = sList.querySelector("#spCombat");
        if (combat) {
          // keep Combat Sports row, but add a direct Boxing row below it
          if (!document.getElementById("spBoxingCareer")) {
            const html = `<div class="row sp-pack" id="spBoxingCareer"><img src="${ICON}" alt=""><div class="t"><b>Boxing</b><span>${on() ? `${esc(divisionFor(B().measure.weightKg).name)} · ${rankLabel(B())} · ${B().rec.w}-${B().rec.l}` : "Build a boxer and fight playable bouts"}</span></div>${chev()}</div>`;
            combat.insertAdjacentHTML("afterend", html);
            document.getElementById("spBoxingCareer").onclick = () => { try { play("choice"); } catch (e) {} open(); };
          }
        }
      } catch (e) { warn("special", e); }
      return out;
    };
    document.getElementById("ageBtn")?.addEventListener("click", () => setTimeout(() => { try { yearTick(); } catch (e) { warn("year", e); } }, 1100));
    console.log("[boxing-career] loaded");
  }

  window.FL_JOBLINE = window.FL_JOBLINE || [];
  window.FL_JOBLINE.push(function () {
    try {
      if (state.boxing && state.boxing.on && !state.job) return [ICON, `Boxer · ${B().nickname || "Boxer"}`];
    } catch (e) {}
    return null;
  });

  window.FL_BOXING = {
    state: B, fresh, on, derive: deriveStats, divisionFor, divisions: DIVISIONS, overall, gymInfo, fame,
    open, setup, start: startCareer, openSetup: () => setup(), openHub: () => open(),
    STANCES, BOXING_STYLES, BLOCK_STYLES, FIGHTER_STYLES, PUNCHES, TRAIN, COACHES,
    train, hireCoach, coachOf, managerCandidates, hireManager, fireManager, weightAdd, resetYear,
    makeOpponent, ensurePool, makeOffer, rerollOffer, openNextFight, acceptOffer: beginFightWithOffer,
    purseFor, trainScreen, coachScreen, weightScreen, managerScreen, rankScreen, historyScreen, profileCard, retire, comeback, retiredScreen,
    tick: yearTick, resolveFight,
    fight: { create: createFight, move: moveFighter, punch: playerPunch, tick: tickFight, simulate: simulateFight, opponentAct, endFight, reset: () => { try { stopFightUI(); } catch (e) {} uiFight = null; }, ui: () => uiFight, runUI: runFightUI, finishUI: finishFightUI, stopUI: stopFightUI },
    _ui: () => uiFight,
  };
  installUI();
  if (typeof document !== "undefined" && document.getElementById("ageBtn")) { /* booted */ }
})();
