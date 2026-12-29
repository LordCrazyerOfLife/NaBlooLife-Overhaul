/* [mod] Horse Farm for NaBlooLife (horse-farm.js).
 *
 * Assets -> Horse Farm, and Occupation -> Special Careers -> Horse Trainer.
 * Buy a farm in three levels (Stables, Training Track, Clinic), buy or breed foals,
 * train them under an annual plan, hire a trainer and a jockey, and race on a calendar
 * of five levels plus a three-leg Triple Crown. You can also work as a horse trainer
 * for NPC owners: annual fee plus a share of the prizes, a reputation that attracts
 * better clients, and contracts that end when results are bad.
 *
 * State: state.horse (plain JSON, per life). Nothing here touches game.html or the
 * existing state.horses / state.horseMarket used by the base Horse Market.
 * No animal cruelty and no on-screen horse death: a career-ending injury is retirement
 * and paddock care, never an explicit death.
 *
 * API: window.FL_HORSE = { LINES, BREEDS, RACES, TRAINERS, JOCKEYS, EVENTS, PLANS,
 *   FARM_LEVELS, register(kind, obj), ...actions }. Extensible through register().
 */
(() => {
  "use strict";
  if (window.FL_HORSE) return;

  // ------------------------------------------------------------------ helpers
  const rnd = Math.random;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const ch = (p) => rnd() < p;
  const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) / 0.58;
  const nm = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
  const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, Math.round(nm(v, a))));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const snd = (n) => { try { typeof play === "function" && play(n); } catch (e) {} };
  const sayIt = (s) => { try { typeof say === "function" && say(s); } catch (e) {} };
  const render = () => { try { typeof renderStats === "function" && renderStats(); } catch (e) {} };
  const warn = (w, e) => { try { console.warn("[horse] " + w, e); } catch (x) {} };
  const note = (t, m, cb) => { try { typeof notice === "function" && notice(t, m, cb || null, true); } catch (e) { warn("notice", e); } };
  const card = (o) => { try { if (typeof jCard === "function") jCard({ tag: "Horse Farm", iconSrc: ICON, ...o }); } catch (e) { warn("card", e); } };
  const money = (n) => (typeof usd === "function" ? usd(Math.round(nm(n))) : "$" + Math.round(nm(n)).toLocaleString("en-US"));
  const yearOf = () => Math.round(nm(state.birthYear, 2000) + nm(state.age));
  const ord = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
  const ICON = "pets/horse3c.png";
  const RACE_ICON = "emoji/1f3c7.png";

  // ------------------------------------------------------------------ data
  const LINES = [
    { id: "boreal", name: "Boreal", speed: 76, stamina: 58, temperament: 66, size: 70, prestige: 8, desc: "A northern line of big, honest stayers." },
    { id: "sahara", name: "Sahara", speed: 64, stamina: 82, temperament: 60, size: 78, prestige: 7, desc: "Desert blood: tough, patient and almost impossible to empty." },
    { id: "meteor", name: "Meteor", speed: 86, stamina: 48, temperament: 52, size: 56, prestige: 9, desc: "Pure early speed, brilliant and a little hot." },
    { id: "velvet", name: "Velvet", speed: 68, stamina: 66, temperament: 84, size: 62, prestige: 8, desc: "Calm and balanced, the kind you can put a child on." },
    { id: "ember", name: "Ember", speed: 80, stamina: 62, temperament: 46, size: 64, prestige: 8, desc: "Sharp, fierce and fast. Needs a rider who understands her." },
    { id: "copper", name: "Copper", speed: 58, stamina: 88, temperament: 74, size: 82, prestige: 6, desc: "A working line built for distance and hard ground." },
    { id: "silver", name: "Silver", speed: 72, stamina: 72, temperament: 70, size: 68, prestige: 7, desc: "The all-rounder: no holes, no drama." },
    { id: "midnight", name: "Midnight", speed: 74, stamina: 64, temperament: 58, size: 66, prestige: 9, desc: "A rare dark coat and a family that has won everywhere." },
  ];

  const TRAINERS = [
    { id: "mara", name: "Mara Velez", level: 1, salary: 6000, bonus: 2, desc: "Patient with young horses. Cheap and reliable." },
    { id: "tomas", name: "Tomas Reyes", level: 2, salary: 20000, bonus: 4, desc: "A classic racetrack conditioner. Sharp with form." },
    { id: "ingrid", name: "Ingrid Solberg", level: 3, salary: 55000, bonus: 7, desc: "Champion trainer. Every client wants her, so she costs like it." },
  ];

  const JOCKEYS = [
    { name: "Ana Ruiz", level: 1, sign: 0, cut: 0.1, bonus: 1, desc: "Apprentice with light hands." },
    { name: "Kofi Mensah", level: 2, sign: 8000, cut: 0.15, bonus: 3, desc: "Experienced journeyman, good in a fight." },
    { name: "Lena Park", level: 3, sign: 30000, cut: 0.22, bonus: 6, desc: "A champion rider in the big races." },
  ];

  const FARM_LEVELS = [
    { level: 1, name: "Stables", cost: 75000, upkeep: 8000, capacity: 3, train: 0, vet: 0.08, desc: "A barn, a paddock and room for three horses." },
    { level: 2, name: "Training Track", cost: 200000, upkeep: 20000, capacity: 6, train: 3, vet: 0.16, desc: "Your own track, a gallop and a bigger barn." },
    { level: 3, name: "Clinic", cost: 500000, upkeep: 45000, capacity: 10, train: 6, vet: 0.26, desc: "A vet clinic on site. The best care a racehorse can get." },
  ];

  const PLANS = [
    { id: "speed", name: "Speed work", desc: "Sharpen early speed. More speed, less rest.", spd: [3, 6], sta: [0, 1], form: [-2, 1], health: [-1, 0], inj: 1.15 },
    { id: "stamina", name: "Stamina work", desc: "Long gallops for the staying races.", spd: [0, 1], sta: [3, 6], form: [-2, 1], health: [-1, 0], inj: 1.05 },
    { id: "rest", name: "Rest and turnout", desc: "Recover form and health. No stat gains.", spd: [-1, 0], sta: [-1, 0], form: [10, 18], health: [3, 7], inj: 0.35 },
    { id: "mixed", name: "Mixed plan", desc: "A bit of everything, carefully managed.", spd: [1, 3], sta: [1, 3], form: [1, 4], health: [0, 2], inj: 0.8 },
  ];

  const RACES = [
    { id: "maiden-sprint", name: "Maiden Sprint", level: "Maiden", tier: 1, dist: "sprint", furlongs: 6, field: 8, purse: 12000, fee: 400 },
    { id: "maiden-mile", name: "Maiden Mile", level: "Maiden", tier: 1, dist: "mile", furlongs: 8, field: 8, purse: 14000, fee: 450 },
    { id: "allowance-sprint", name: "Allowance Sprint", level: "Allowance", tier: 2, dist: "sprint", furlongs: 7, field: 9, purse: 35000, fee: 1200 },
    { id: "allowance-stayers", name: "Allowance Stayers", level: "Allowance", tier: 2, dist: "long", furlongs: 11, field: 9, purse: 40000, fee: 1400 },
    { id: "stakes-mile", name: "Autumn Stakes", level: "Stakes", tier: 3, dist: "mile", furlongs: 9, field: 10, purse: 90000, fee: 3000 },
    { id: "stakes-classic", name: "Classic Stakes", level: "Stakes", tier: 3, dist: "long", furlongs: 12, field: 10, purse: 100000, fee: 3200 },
    { id: "g3-sprint", name: "Grade 3 Sprint", level: "Grade 3", tier: 4, dist: "sprint", furlongs: 6, field: 10, purse: 220000, fee: 7000 },
    { id: "g3-distance", name: "Grade 3 Distance", level: "Grade 3", tier: 4, dist: "long", furlongs: 11, field: 10, purse: 240000, fee: 7500 },
    { id: "g1-mile", name: "Grade 1 Mile", level: "Grade 1", tier: 5, dist: "mile", furlongs: 10, field: 12, purse: 600000, fee: 18000 },
    { id: "g1-stayers", name: "Grade 1 Stayers", level: "Grade 1", tier: 5, dist: "long", furlongs: 12, field: 12, purse: 650000, fee: 19000 },
    { id: "crown-derby", name: "Crown Derby", level: "Triple Crown", tier: 5, dist: "mile", furlongs: 10, field: 12, purse: 1200000, fee: 25000 },
    { id: "crown-stakes", name: "Crown Stakes", level: "Triple Crown", tier: 5, dist: "long", furlongs: 12, field: 12, purse: 1200000, fee: 25000 },
    { id: "crown-classic", name: "Crown Classic", level: "Triple Crown", tier: 5, dist: "long", furlongs: 14, field: 12, purse: 1500000, fee: 25000 },
  ];

  const LEVELS = ["Maiden", "Allowance", "Stakes", "Grade 3", "Grade 1", "Triple Crown"];
  const TIER_BASE = { Maiden: 46, Allowance: 55, Stakes: 64, "Grade 3": 74, "Grade 1": 84, "Triple Crown": 88 };
  const PRIZE_PCT = [0.5, 0.2, 0.12, 0.08, 0.05, 0.03];
  const STRATEGIES = [
    { id: "front", name: "Front-runner", desc: "Go to the lead and dare them to catch you." },
    { id: "stalker", name: "Stalker", desc: "Sit just off the pace and strike on the turn." },
    { id: "closer", name: "Closer", desc: "Drop back early and fly home in the stretch." },
  ];
  const TACTICS = [
    { id: "push", name: "Push early", desc: "Use more energy now, risk the finish." },
    { id: "patient", name: "Ride patiently", desc: "Keep something in reserve." },
    { id: "save", name: "Save for the stretch", desc: "Give away ground now for a late run." },
  ];

  const NAME_A = ["Storm", "Silver", "Golden", "Midnight", "Boreal", "Sahara", "Ember", "Lucky", "Royal", "Wild", "Northern", "Dust", "Comet", "Copper", "Velvet", "Thunder", "River", "Crown", "Maple", "Sable"];
  const NAME_B = ["Dancer", "Arrow", "Belle", "Rider", "Star", "Wind", "Comet", "Duke", "Rose", "Bolt", "Lady", "King", "Spirit", "Dream", "Flash", "Honor", "Pride", "Song", "Ghost", "Blaze"];
  const OWNER_FIRST = ["Alicia", "Bert", "Camila", "Dmitri", "Esther", "Farid", "Grace", "Hector", "Ines", "Jonas", "Keiko", "Luis", "Maeve", "Nabil", "Olga", "Pablo", "Ruth", "Samir", "Tessa", "Victor"];
  const OWNER_LAST = ["Bennett", "Castillo", "Duarte", "Fischer", "Gill", "Haddad", "Ito", "Jensen", "Kaur", "Lombardi", "Moreau", "Nakamura", "Okafor", "Petrov", "Quinn", "Ramos", "Silva", "Tan", "Vargas", "Whitfield"];

  // ------------------------------------------------------------------ state
  function ensure() {
    if (!state.horse || typeof state.horse !== "object" || Array.isArray(state.horse)) {
      state.horse = {};
    }
    const h = state.horse;
    if (!Array.isArray(h.horses)) h.horses = [];
    if (!h.farm || typeof h.farm !== "object") h.farm = null;
    if (!h.trainer || typeof h.trainer !== "object") h.trainer = null;
    if (!h.jockey || typeof h.jockey !== "object") h.jockey = null;
    if (!h.career || typeof h.career !== "object") h.career = null;
    if (!Array.isArray(h.offers)) h.offers = [];
    if (!Array.isArray(h.log)) h.log = [];
    if (!h.market || typeof h.market !== "object") h.market = null;
    if (!h.eventYears || typeof h.eventYears !== "object") h.eventYears = {};
    if (!Number.isFinite(Number(h.nextId)) || Number(h.nextId) < 1) h.nextId = 1;
    if (!Number.isFinite(Number(h.year))) h.year = 0;
    if (!Number.isFinite(Number(h.fame))) h.fame = 0;
    if (!Number.isFinite(Number(h.tickAge))) h.tickAge = -1;
    if (!Number.isFinite(Number(h.arrears))) h.arrears = 0;
    if (!Number.isFinite(Number(h.capMod))) h.capMod = 0;
    if (!Number.isFinite(Number(h.studBonus))) h.studBonus = 0;
    if (!Number.isFinite(Number(h.invite))) h.invite = 0;
    if (!Number.isFinite(Number(h.banYear))) h.banYear = 0;
    if (!Number.isFinite(Number(h.vetRetainer))) h.vetRetainer = 0;
    if (!Number.isFinite(Number(h.trackDamage))) h.trackDamage = 0;
    if (!Array.isArray(h.risk)) h.risk = [];
    state.money = Math.round(nm(state.money));
    if (!h.career) h.career = null;
    return h;
  }

  const findHorse = (id) => ensure().horses.find((x) => x && x.id === id) || null;
  const ownHorses = () => ensure().horses.filter((x) => x && x.owner !== "client");
  const clientHorses = () => ensure().horses.filter((x) => x && x.owner === "client");
  const lineOf = (id) => LINES.find((x) => x.id === id) || LINES[0];
  const planOf = (id) => PLANS.find((x) => x.id === id) || PLANS[3];
  const strategyOf = (id) => STRATEGIES.find((x) => x.id === id) || STRATEGIES[1];
  const tacticOf = (id) => TACTICS.find((x) => x.id === id) || TACTICS[1];
  const farmLevel = () => { const h = ensure(); return h.farm ? (FARM_LEVELS[h.farm.level - 1] || FARM_LEVELS[0]) : null; };
  const capacity = () => { const f = farmLevel(); return f ? Math.max(1, f.capacity + nm(ensure().capMod)) : 0; };
  const stableCount = () => ensure().horses.filter((x) => !x.retired).length;
  const moneyIn = (n) => { const amt = Math.round(nm(n)); const add = window.hardInc ? Math.round(window.hardInc(amt)) : amt; state.money = Math.round(nm(state.money) + add); render(); return add; };
  const pay = (n) => { const amt = Math.max(0, Math.round(nm(n))); const have = Math.max(0, Math.round(nm(state.money))); if (have < amt) return false; state.money = Math.max(0, have - amt); render(); return true; };
  const fail = (msg) => { ensure().lastError = String(msg || "That did not work."); return null; };
  const truncName = (s, fallback) => {
    const clean = String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, 24);
    return clean || fallback || "Unnamed";
  };
  const horseName = () => pick(NAME_A) + " " + pick(NAME_B);
  const ownerName = () => pick(OWNER_FIRST) + " " + pick(OWNER_LAST);
  const clientName = () => pick(OWNER_FIRST) + " " + pick(OWNER_LAST);

  // ------------------------------------------------------------------ horses
  function horseValue(horse) {
    if (!horse) return 0;
    const avg = (nm(horse.spd, 40) + nm(horse.sta, 40) + nm(horse.tmp, 40) + nm(horse.health, 70)) / 4;
    const age = nm(horse.age);
    const ageMul = age <= 2 ? 0.85 : age <= 8 ? 1.1 : 0.5;
    const perf = 1 + Math.max(0, nm(horse.wins)) * 0.12 + Math.min(1.5, Math.max(0, nm(horse.earnings)) / 100000);
    const prestige = lineOf(horse.sire).prestige + lineOf(horse.dam).prestige;
    return Math.max(1000, Math.round(avg * 320 * ageMul * perf + prestige * 400));
  }

  function mkHorse(o = {}) {
    const S = ensure();
    const sire = lineOf(o.sire || pick(LINES).id);
    const dam = lineOf(o.dam || pick(LINES).id);
    const q = nm(o.quality, 55);
    const base = (a, b) => Math.round((nm(a) + nm(b)) / 2);
    const age = clamp(nm(o.age, 0), 0, 20);
    const horse = {
      id: "hf" + (S.nextId++),
      name: truncName(o.name || horseName(), horseName()),
      sex: o.sex === "f" ? "f" : "m",
      age,
      sire: sire.id,
      dam: dam.id,
      size: clamp(nm(o.size, base(sire.size, dam.size) + gauss() * 8 + (q - 55) * 0.25)),
      spd: clamp(nm(o.spd, base(sire.speed, dam.speed) + gauss() * 8 + (q - 55) * 0.35)),
      sta: clamp(nm(o.sta, base(sire.stamina, dam.stamina) + gauss() * 8 + (q - 55) * 0.35)),
      tmp: clamp(nm(o.tmp, base(sire.temperament, dam.temperament) + gauss() * 8)),
      health: clamp(nm(o.health, 74 + gauss() * 8 + (q - 55) * 0.2)),
      form: clamp(nm(o.form, 56 + gauss() * 8)),
      retired: !!o.retired,
      retiredYear: null,
      injury: 0,
      out: 0,
      starts: 0,
      wins: 0,
      places: 0,
      earnings: 0,
      plan: "mixed",
      owner: o.owner === "client" ? "client" : "player",
      contract: o.contract || null,
      entered: {},
      history: [],
      born: yearOf() - age,
      storedYear: yearOf(),
    };
    horse.price = horseValue(horse);
    return horse;
  }

  function createHorse(o) { return mkHorse(o || {}); }

  function addHorse(horse, opts = {}) {
    const S = ensure();
    if (!horse || typeof horse !== "object") return fail("No horse to add.");
    if (!opts.ignoreCapacity && stableCount() >= capacity()) return fail("Your barn is full. Upgrade the farm or sell a horse.");
    if (!horse.id) horse.id = "hf" + (S.nextId++);
    if (!horse.entered || typeof horse.entered !== "object") horse.entered = {};
    if (!Array.isArray(horse.history)) horse.history = [];
    horse.owner = opts.owner || horse.owner || "player";
    horse.price = horseValue(horse);
    S.horses.push(horse);
    return horse;
  }

  function market() {
    const S = ensure();
    if (!S.market || !Array.isArray(S.market.list) || S.market.year !== yearOf()) {
      S.market = { year: yearOf(), list: [mkHorse({ age: ri(0, 2) }), mkHorse({ age: ri(0, 2) }), mkHorse({ age: ri(0, 2) })] };
      for (const horse of S.market.list) horse.price = Math.round(horseValue(horse) * (0.9 + rnd() * 0.45));
    }
    return S.market.list;
  }

  function buyFarm(priceArg) {
    const S = ensure();
    if (S.farm) return fail("You already own a horse farm.");
    const lvl = FARM_LEVELS[0];
    const cost = Number.isFinite(priceArg) ? Math.round(priceArg) : lvl.cost;
    if (!pay(cost)) return fail("You need " + money(cost) + " to buy the farm.");
    S.farm = { level: 1, purchased: yearOf(), name: "Horse Farm" };
    S.arrears = 0;
    sayIt("I bought a horse farm: stables, a paddock and room for three horses.");
    S.log.push({ year: yearOf(), t: "Bought the horse farm." });
    return S.farm;
  }

  function upgradeFarm() {
    const S = ensure();
    if (!S.farm) return fail("Buy a horse farm first.");
    const cur = nm(S.farm.level, 1);
    if (cur >= FARM_LEVELS.length) return fail("Your farm is already at the highest level.");
    const next = FARM_LEVELS[cur];
    if (!pay(next.cost)) return fail("You need " + money(next.cost) + " for the " + next.name + ".");
    S.farm.level = cur + 1;
    sayIt("I upgraded the farm: " + next.name + ".");
    S.log.push({ year: yearOf(), t: "Farm upgraded to " + next.name + "." });
    return true;
  }

  function farmValue() {
    const S = ensure();
    if (!S.farm) return 0;
    let total = 0;
    for (let i = 0; i < nm(S.farm.level, 1); i++) total += FARM_LEVELS[i].cost;
    return Math.round(total * 0.8);
  }

  function buyHorse(o = {}) {
    const S = ensure();
    if (!S.farm) return fail("Buy a horse farm first.");
    if (stableCount() >= capacity()) return fail("Your barn is full. Upgrade the farm or sell a horse.");
    let horse = o && o.horse ? o.horse : null;
    if (!horse && (o.age != null || o.sex || o.quality != null)) horse = mkHorse(o);
    if (!horse) {
      const list = market();
      horse = list[0] || mkHorse({ age: ri(0, 2) });
    }
    const price = Math.max(0, Math.round(nm(o.price, nm(horse.price, horseValue(horse)))));
    if (!pay(price)) return fail("You need " + money(price) + " for that horse.");
    if (!horse.id) horse.id = "hf" + (S.nextId++);
    horse.owner = "player";
    horse.price = horseValue(horse);
    S.horses.push(horse);
    sayIt("I bought " + horse.name + " for " + money(price) + ".");
    S.log.push({ year: yearOf(), t: "Bought " + horse.name + " for " + money(price) + "." });
    return horse;
  }

  function buyFoal(index) {
    const S = ensure();
    const list = market();
    const horse = list[nm(index, 0)];
    if (!horse) return fail("That foal is gone.");
    const bought = buyHorse({ horse });
    if (bought) {
      const i = list.indexOf(horse);
      if (i >= 0) list.splice(i, 1);
      S.lastError = "";
    }
    return bought;
  }

  function sellHorse(id, price) {
    const S = ensure();
    const horse = findHorse(id);
    if (!horse) return fail("Horse not found.");
    if (horse.owner === "client") return fail("That horse belongs to a client. You cannot sell it.");
    const value = Math.max(500, Math.round(nm(price, horseValue(horse) * (0.85 + rnd() * 0.2))));
    const i = S.horses.indexOf(horse);
    if (i >= 0) S.horses.splice(i, 1);
    moneyIn(value);
    sayIt("I sold " + horse.name + " for " + money(value) + ".");
    S.log.push({ year: yearOf(), t: "Sold " + horse.name + " for " + money(value) + "." });
    return value;
  }

  function renameHorse(id, name) {
    const horse = findHorse(id);
    if (!horse) return fail("Horse not found.");
    horse.name = truncName(name, horse.name);
    return horse.name;
  }

  function setPlan(id, planId) {
    const horse = findHorse(id);
    if (!horse) return fail("Horse not found.");
    horse.plan = planOf(planId).id;
    return horse.plan;
  }

  function trainerBonus() {
    const S = ensure();
    let bonus = farmLevel() ? nm(farmLevel().train) : 0;
    if (S.trainer) bonus += nm(S.trainer.bonus) + 1;
    if (S.career && S.career.active) bonus += 1 + Math.floor(nm(S.career.rep, 0) / 25);
    return bonus;
  }

  function vetReduction() {
    const S = ensure();
    let r = farmLevel() ? nm(farmLevel().vet) : 0;
    if (S.vetRetainer && S.vetRetainer > yearOf()) r += 0.08;
    return r;
  }

  function injure(horse, severity) {
    if (!horse || horse.retired) return;
    const sev = Math.max(1, Math.min(3, Math.round(nm(severity, 1))));
    horse.injury = Math.max(nm(horse.injury), sev);
    horse.out = Math.max(nm(horse.out), sev === 1 ? 1 : sev === 2 ? 2 : 3);
    horse.form = clamp(horse.form - sev * 10);
    horse.health = clamp(horse.health - sev * 8);
    if (sev >= 3) {
      horse.retired = true;
      horse.retiredYear = yearOf();
      horse.injury = 3;
      horse.out = 0;
      sayIt(horse.name + " suffered a career-ending injury. He will live out his days in the paddock with the best care.");
    } else {
      sayIt(horse.name + " picked up a " + (sev === 1 ? "minor" : "moderate") + " injury and needs time off.");
    }
  }

  function trainHorse(horse) {
    if (!horse || horse.retired || nm(horse.out) > 0) return;
    if (nm(horse.age) < 2 || nm(horse.age) > 9) return;
    const plan = planOf(horse.plan);
    const growth = nm(horse.age) <= 4 ? 1.15 : nm(horse.age) >= 8 ? 0.45 : 1;
    const bonus = trainerBonus();
    const sGain = Math.round(ri(plan.spd[0], plan.spd[1]) * growth + bonus / 4);
    const tGain = Math.round(ri(plan.sta[0], plan.sta[1]) * growth + bonus / 4);
    horse.spd = clamp(horse.spd + (plan.id === "speed" || plan.id === "mixed" ? sGain : Math.round(sGain * 0.25)));
    horse.sta = clamp(horse.sta + (plan.id === "stamina" || plan.id === "mixed" ? tGain : Math.round(tGain * 0.25)));
    horse.form = clamp(horse.form + ri(plan.form[0], plan.form[1]) - (nm(horse.age) >= 8 ? 2 : 0));
    horse.health = clamp(horse.health + ri(plan.health[0], plan.health[1]) + (farmLevel() && farmLevel().level >= 3 ? 1 : 0));
    let risk = 0.1 * nm(plan.inj, 1) - vetReduction();
    if (nm(horse.tmp) > 72) risk -= 0.02;
    if (nm(horse.age) >= 8) risk += 0.02;
    risk = Math.max(0.01, risk);
    if (ch(risk)) {
      const sev = nm(horse.health) < 50 && ch(0.1) ? 3 : ch(0.25) ? 2 : 1;
      injure(horse, sev);
    }
  }

  // ------------------------------------------------------------------ yearly
  function upkeep() {
    const S = ensure();
    if (!S.farm) return { cost: 0, paid: 0, short: 0 };
    const lvl = farmLevel();
    let cost = nm(lvl.upkeep) + (S.trainer ? nm(S.trainer.salary) : 0);
    for (const horse of S.horses) cost += horse.retired ? 1200 : 700;
    cost = Math.round(cost);
    const have = Math.max(0, Math.round(nm(state.money)));
    const paid = Math.min(have, cost);
    state.money = Math.max(0, have - paid);
    render();
    const short = Math.max(0, cost - paid);
    if (short > 0) {
      S.arrears = nm(S.arrears) + 1;
      for (const horse of S.horses) {
        horse.form = clamp(horse.form - 2);
        horse.health = clamp(horse.health - 2);
      }
      sayIt("I was short on the farm bills. The horses lost a little condition.");
      if (S.arrears >= 2) distressSale();
      if (S.arrears >= 3) loseFarm();
    } else {
      S.arrears = 0;
    }
    return { cost, paid, short };
  }

  function distressSale() {
    const S = ensure();
    const pool = ownHorses().filter((x) => !x.retired);
    const horse = pool.sort((a, b) => horseValue(a) - horseValue(b))[0];
    if (horse) {
      sellHorse(horse.id, Math.round(horseValue(horse) * 0.65));
      sayIt("To cover the arrears I had to sell " + horse.name + ".");
    }
  }

  function loseFarm() {
    const S = ensure();
    for (const horse of ownHorses().slice()) sellHorse(horse.id, Math.round(horseValue(horse) * 0.5));
    for (const horse of clientHorses().slice()) {
      const i = S.horses.indexOf(horse);
      if (i >= 0) S.horses.splice(i, 1);
    }
    S.farm = null;
    S.trainer = null;
    S.jockey = null;
    S.arrears = 0;
    S.capMod = 0;
    if (S.career) {
      S.career.active = false;
      S.career.paused = true;
    }
    sayIt("I lost the farm to the bank. The horses went to new homes.");
    S.log.push({ year: yearOf(), t: "Lost the horse farm." });
  }

  function tick(force) {
    const S = ensure();
    if (!force && S.tickAge === state.age) return false;
    S.tickAge = state.age;
    S.year = nm(S.year) + 1;
    const yr = yearOf();
    S.lastError = "";
    for (const horse of S.horses) horse.entered = {};
    for (const horse of S.horses.slice()) {
      horse.age = clamp(nm(horse.age, 0) + 1, 0, 30);
      if (nm(horse.out) > 0) {
        horse.out = Math.max(0, nm(horse.out) - 1);
        horse.health = clamp(horse.health + (farmLevel() && farmLevel().level >= 3 ? 3 : 1));
        if (nm(horse.out) === 0 && nm(horse.injury) < 3) horse.injury = 0;
      } else if (!horse.retired) {
        trainHorse(horse);
      }
      if (!horse.retired && nm(horse.age) >= 10) {
        horse.retired = true;
        horse.retiredYear = yr;
        horse.injury = 0;
        horse.out = 0;
        sayIt(horse.name + " has retired from racing. The farm will take care of him.");
      }
      horse.spd = clamp(horse.spd);
      horse.sta = clamp(horse.sta);
      horse.tmp = clamp(horse.tmp);
      horse.health = clamp(horse.health);
      horse.form = clamp(horse.form);
      horse.price = horseValue(horse);
    }
    upkeep();
    careerYear();
    riskYearly();
    yearEvents();
    state.money = Math.round(nm(state.money));
    return true;
  }

  // ------------------------------------------------------------------ racing
  function distWeights(dist) {
    if (dist === "sprint") return { spd: 0.78, sta: 0.22 };
    if (dist === "long") return { spd: 0.32, sta: 0.68 };
    return { spd: 0.55, sta: 0.45 };
  }

  function raceBlock(horse, rc, opts) {
    if (!horse) return "Horse not found.";
    if (!rc) return "Race not found.";
    if (ensure().banYear === yearOf()) return "You are suspended from racing this year.";
    if (horse.retired) return horse.name + " is retired. No more races, only care.";
    if (nm(horse.age) < 3) return horse.name + " is still a foal. Wait until age 3.";
    if (nm(horse.age) > 9) return horse.name + " is too old to race.";
    if ((nm(horse.out) > 0 || nm(horse.injury) > 0) && !(opts && opts.ignoreInjury)) return horse.name + " is injured and needs rest or the vet.";
    if (nm(horse.health) < 10) return horse.name + " is not healthy enough to race.";
    if (nm(horse.form) < 5) return horse.name + " is out of form. Give him a rest year first.";
    if (horse.entered && horse.entered[rc.id] === yearOf()) return horse.name + " already ran this race this year.";
    return "";
  }

  function jockeyBonus() {
    const S = ensure();
    if (!S.jockey) return -1;
    const j = JOCKEYS.find((x) => x.level === nm(S.jockey.level)) || JOCKEYS[0];
    return nm(j.bonus);
  }

  function jockeyCut() {
    const S = ensure();
    if (!S.jockey) return 0.12;
    const j = JOCKEYS.find((x) => x.level === nm(S.jockey.level)) || JOCKEYS[0];
    return nm(j.cut, 0.12);
  }

  function makeRival(rc) {
    const base = nm(TIER_BASE[rc.level], 60);
    const dist = rc.dist;
    const spd = clamp(base + gauss() * 8 + (dist === "sprint" ? 4 : dist === "long" ? -2 : 0), 20, 99);
    const sta = clamp(base + gauss() * 8 + (dist === "long" ? 4 : dist === "sprint" ? -2 : 0), 20, 99);
    return {
      name: pick(NAME_A) + " " + pick(NAME_B),
      spd,
      sta,
      tmp: ri(38, 86),
      health: ri(84, 100),
      form: ri(48, 94),
      size: ri(40, 85),
      strategy: pick(["front", "stalker", "closer"]),
      tactic: pick(["push", "patient", "patient", "save"]),
      me: false,
    };
  }

  function phaseScores(runner, rc) {
    const w = distWeights(rc.dist);
    const strat = runner.me ? runner.strategy : runner.strategy;
    const tactic = runner.me ? runner.tactic : runner.tactic;
    const fit = nm(runner.spd) * w.spd + nm(runner.sta) * w.sta + nm(runner.tmp) * 0.08 + nm(runner.form) * 0.1 + nm(runner.health) * 0.08;
    let start = 0, mid = 0, finish = 0;
    if (strat === "front") { start += 5; mid -= 1; finish -= 4; }
    else if (strat === "closer") { start -= 5; mid += 1; finish += 6; }
    else { start += 1; mid += 3; finish += 1; }
    if (rc.dist === "sprint") {
      if (strat === "front") { start += 4; finish -= 2; }
      if (strat === "closer") { start -= 3; finish -= 2; }
    } else if (rc.dist === "mile") {
      if (strat === "stalker") { mid += 3; finish += 1; }
    } else if (rc.dist === "long") {
      if (strat === "closer") { finish += 5; }
      if (strat === "front") { finish -= 4; }
    }
    if (tactic === "push") { start += 4; mid -= 1; finish -= 5; }
    else if (tactic === "save") { start -= 2; finish += 5; }
    const drain = tactic === "push" ? 1.3 : tactic === "save" ? 0.8 : 1;
    if (strat === "front") finish -= (100 - nm(runner.sta)) * 0.08 * drain;
    if (strat === "closer") finish += (nm(runner.sta) - 50) * 0.03;
    if (nm(runner.tmp) < 45) start -= 2;
    let fitness = 0;
    if (runner.me) fitness = trainerBonus() * 0.35 + jockeyBonus();
    const p0 = fit * 0.36 + start + fitness * 0.35 + gauss() * 3;
    const p1 = fit * 0.34 + mid + fitness * 0.3 + gauss() * 3;
    const p2 = fit * 0.3 + finish + fitness * 0.35 + gauss() * 4;
    return [p0, p1, p2];
  }

  function simRace(horse, rc, strategyId, tacticId) {
    const strategy = strategyOf(strategyId).id;
    const tactic = tacticOf(tacticId).id;
    const field = Math.max(4, Math.round(nm(rc.field, 8)));
    const me = { ...horse, name: horse.name, me: true, strategy, tactic };
    const runners = [me];
    for (let i = 1; i < field; i++) runners.push(makeRival(rc));
    for (const runner of runners) runner.phases = phaseScores(runner, rc);
    const totals = runners.map((r) => r.phases[0] + r.phases[1] + r.phases[2]);
    const sorted = runners.map((r, i) => ({ r, total: totals[i] })).sort((a, b) => b.total - a.total);
    const place = sorted.findIndex((x) => x.r.me) + 1;
    const logs = [];
    const labels = ["After the break", "On the turn", "In the stretch"];
    const cumulative = new Array(runners.length).fill(0);
    for (let p = 0; p < 3; p++) {
      for (let i = 0; i < runners.length; i++) cumulative[i] += runners[i].phases[p];
      const order = runners.map((r, i) => ({ me: r.me, score: cumulative[i] })).sort((a, b) => b.score - a.score);
      const pos = order.findIndex((x) => x.me) + 1;
      logs.push(labels[p] + ": " + ord(pos) + " of " + runners.length + ".");
    }
    return {
      place,
      field: runners.length,
      phases: logs,
      winner: sorted[0].r.name,
      strategy,
      tactic,
    };
  }

  function prizeFor(rc, place) {
    if (place < 1 || place > PRIZE_PCT.length) return 0;
    return Math.max(0, Math.round(nm(rc.purse) * PRIZE_PCT[place - 1]));
  }

  function race(raceId, horseId, strategyId, tacticId, opts = {}) {
    const S = ensure();
    const rc = RACES.find((x) => x.id === raceId);
    const horse = findHorse(horseId);
    if (!rc) return { error: "Race not found." };
    if (!horse) return { error: "Horse not found." };
    const blocked = raceBlock(horse, rc, opts);
    if (blocked) return { error: blocked };
    const strategy = strategyOf(strategyId).id;
    const tactic = tacticOf(tacticId).id;
    const noFee = !!opts.noFee || horse.owner === "client";
    if (!noFee && !pay(rc.fee)) return { error: "You need " + money(rc.fee) + " for the entry fee." };
    const sim = simRace(horse, rc, strategy, tactic);
    let prize = prizeFor(rc, sim.place);
    if (!opts.client && S.invite === yearOf()) prize = Math.round(prize * 1.5);
    const cut = jockeyCut();
    let earned = Math.round(prize * (1 - cut));
    if (horse.owner === "client" && horse.contract) earned = Math.round(earned * Math.max(0, Math.min(1, nm(horse.contract.share, 0.15))));
    if (earned > 0) moneyIn(earned);
    horse.starts = nm(horse.starts) + 1;
    horse.earnings = Math.max(0, nm(horse.earnings) + prize);
    if (sim.place === 1) horse.wins = nm(horse.wins) + 1;
    if (sim.place <= 3) horse.places = nm(horse.places) + 1;
    horse.form = clamp(horse.form - (8 + ri(0, 8)));
    horse.health = clamp(horse.health - ri(0, 3));
    horse.entered[rc.id] = yearOf();
    horse.history.push({ year: yearOf(), race: rc.name, place: sim.place, field: sim.field, prize, earned });
    if (horse.owner === "player") S.fame = clamp(S.fame + (sim.place === 1 ? rc.tier * 2 : sim.place <= 3 ? rc.tier : 0));
    if (horse.owner === "client" && horse.contract && S.career && S.career.active) {
      const c = S.career;
      const ct = horse.contract;
      c.starts = nm(c.starts) + 1;
      if (sim.place === 1) c.wins = nm(c.wins) + 1;
      if (sim.place <= 3) c.top3 = nm(c.top3) + 1;
      const good = sim.place <= 3;
      c.rep = clamp(nm(c.rep, 20) + (sim.place === 1 ? 3 : good ? 1 : sim.place > Math.ceil(sim.field / 2) ? -2 : -1), 1, 100);
      ct.results = nm(ct.results) + 1;
      ct.top3 = nm(ct.top3) + (good ? 1 : 0);
      ct.patience = clamp(nm(ct.patience, 2) + (good ? 1 : -1), -3, 8);
    }
    let injury = 0;
    let risk = 0.045 + (nm(horse.health) < 50 ? 0.06 : 0) + rc.tier * 0.006 - vetReduction();
    if (opts && opts.ignoreInjury) risk += 0.3;
    if (ch(Math.max(0.01, risk))) {
      injury = (opts && opts.ignoreInjury && ch(0.55)) || (nm(horse.health) < 50 && ch(0.1)) ? 3 : ch(0.25) ? 2 : 1;
      injure(horse, injury);
    }
    horse.price = horseValue(horse);
    S.lastError = "";
    S.log.push({ year: yearOf(), t: horse.name + " finished " + ord(sim.place) + " in the " + rc.name + "." });
    return { ok: true, horse, race: rc, place: sim.place, field: sim.field, phases: sim.phases, winner: sim.winner, strategy, tactic, prize, earned, injury };
  }

  // ------------------------------------------------------------------ staff
  function hireTrainer(level) {
    const S = ensure();
    if (!S.farm) return fail("Buy a horse farm first.");
    const found = TRAINERS.find((x) => x.level === nm(level)) || TRAINERS.find((x) => x.id === level);
    if (!found) return fail("That trainer is not available.");
    S.trainer = { id: found.id, name: found.name, level: found.level, salary: found.salary, bonus: found.bonus };
    sayIt("I hired " + found.name + " as my trainer.");
    return S.trainer;
  }

  function fireTrainer() {
    const S = ensure();
    if (!S.trainer) return fail("You have no trainer to fire.");
    S.trainer = null;
    return true;
  }

  function hireJockey(level) {
    const S = ensure();
    const found = JOCKEYS.find((x) => x.level === nm(level)) || JOCKEYS.find((x) => x.name === level);
    if (!found) return fail("That jockey is not available.");
    if (!pay(found.sign)) return fail("You need " + money(found.sign) + " to sign " + found.name + ".");
    S.jockey = { name: found.name, level: found.level, cut: found.cut, bonus: found.bonus };
    sayIt("I signed jockey " + found.name + ".");
    return S.jockey;
  }

  function fireJockey() {
    const S = ensure();
    if (!S.jockey) return fail("You have no jockey under contract.");
    S.jockey = null;
    return true;
  }

  // ------------------------------------------------------------------ breeding
  function breed(sireId, damId, name) {
    const S = ensure();
    if (!S.farm) return fail("Buy a horse farm first.");
    const sire = findHorse(sireId);
    const dam = findHorse(damId);
    if (!sire || !dam) return fail("Pick two horses.");
    if (sire.sex === dam.sex) return fail("You need one stallion and one mare.");
    if (nm(sire.age) < 3 || nm(dam.age) < 3) return fail("Both parents must be at least 3.");
    if (sire.retired || dam.retired) return fail("Retired horses cannot breed.");
    if (nm(sire.out) > 0 || nm(dam.out) > 0) return fail("Both parents must be healthy.");
    if (sire.owner === "client" || dam.owner === "client") return fail("Client horses cannot be used for breeding.");
    if (stableCount() >= capacity()) return fail("Your barn is full. Upgrade the farm or sell a horse.");
    const fee = 5000;
    if (!pay(fee)) return fail("You need " + money(fee) + " for the breeding fee.");
    const spd = Math.round((nm(sire.spd) + nm(dam.spd)) / 2) + ri(-4, 6) + Math.round(nm(S.studBonus) * 0.4);
    const sta = Math.round((nm(sire.sta) + nm(dam.sta)) / 2) + ri(-4, 6) + Math.round(nm(S.studBonus) * 0.4);
    const tmp = Math.round((nm(sire.tmp) + nm(dam.tmp)) / 2) + ri(-6, 6);
    const foal = mkHorse({
      name: name || horseName(),
      sex: ch(0.5) ? "m" : "f",
      age: 0,
      sire: sire.sire,
      dam: dam.dam,
      spd,
      sta,
      tmp,
      size: Math.round((nm(sire.size) + nm(dam.size)) / 2) + ri(-8, 8),
      health: Math.round((nm(sire.health) + nm(dam.health)) / 2) + ri(-5, 5),
      form: 55,
      quality: 55,
    });
    S.horses.push(foal);
    S.studBonus = 0;
    sayIt("A foal was born at the farm. I named him " + foal.name + ".");
    S.log.push({ year: yearOf(), t: "Bred " + sire.name + " and " + dam.name + ": " + foal.name + "." });
    return foal;
  }

  // ------------------------------------------------------------------ trainer career
  function patchCareers() {
    const C = window.FL_CAREERS;
    if (!C || C.__horse) return;
    const orig = C.canStart;
    C.canStart = function (name) {
      const S = ensure();
      if (String(name || "").toLowerCase() !== "horse trainer" && S.career && S.career.active) {
        note("One career at a time", "You are already a Horse Trainer. Quit that career before starting a new one.");
        return false;
      }
      return typeof orig === "function" ? orig.apply(this, arguments) : true;
    };
    C.__horse = true;
  }

  function maxClients(rep) {
    return Math.max(1, Math.min(5, 1 + Math.floor(nm(rep, 20) / 25)));
  }

  function makeOffer() {
    const S = ensure();
    const rep = S.career ? nm(S.career.rep, 20) : 20;
    const quality = clamp(35 + rep * 0.55 + gauss() * 8, 30, 95);
    const horse = mkHorse({ quality, age: ri(3, 7), owner: "client" });
    const ct = {
      owner: clientName(),
      fee: Math.round((2000 + quality * 180) * (0.8 + rnd() * 0.5)),
      share: Math.round((0.1 + rep / 500) * 100) / 100,
      years: ri(1, 3),
      patience: ri(2, 4),
      results: 0,
      top3: 0,
      expectation: quality,
    };
    horse.contract = ct;
    return horse;
  }

  function ensureOffers() {
    const S = ensure();
    const c = S.career;
    if (!c || !c.active) return [];
    if (!Array.isArray(c.offers)) c.offers = [];
    const open = maxClients(c.rep) - clientHorses().length;
    if (open <= 0) { c.offers = []; return c.offers; }
    if (c.offers.length === 0) {
      const n = Math.min(2, open);
      for (let i = 0; i < n; i++) if (stableCount() < capacity()) c.offers.push(makeOffer());
    }
    return c.offers;
  }

  function signOffer(index) {
    const S = ensure();
    const c = S.career;
    if (!c || !c.active) return fail("You are not working as a horse trainer.");
    if (!Array.isArray(c.offers)) c.offers = [];
    const horse = c.offers[nm(index, 0)];
    if (!horse) return fail("That offer is no longer available.");
    if (stableCount() >= capacity()) return fail("Your barn is full. Upgrade the farm or let a client go.");
    c.offers.splice(nm(index, 0), 1);
    horse.owner = "client";
    S.horses.push(horse);
    c.signed = nm(c.signed) + 1;
    sayIt("I signed a training contract for " + horse.name + " with " + horse.contract.owner + ".");
    return horse;
  }

  function fireClient(id) {
    const S = ensure();
    const horse = findHorse(id);
    if (!horse || horse.owner !== "client") return fail("That is not a client horse.");
    const i = S.horses.indexOf(horse);
    if (i >= 0) S.horses.splice(i, 1);
    if (S.career) {
      S.career.lost = nm(S.career.lost) + 1;
      S.career.rep = clamp(nm(S.career.rep, 20) - 3, 1, 100);
    }
    return true;
  }

  function startTrainer() {
    const S = ensure();
    patchCareers();
    if (S.career && S.career.active) return fail("You are already working as a horse trainer.");
    if (!S.farm) return fail("You need a horse farm before you can train clients.");
    if (nm(state.age) < 18) return fail("You must be 18 to work as a horse trainer.");
    if (S.career && S.career.fired && nm(S.career.firedYear) === yearOf()) return fail("Your training license is suspended until next year.");
    if (window.FL_CAREERS && typeof window.FL_CAREERS.canStart === "function" && !window.FL_CAREERS.canStart("Horse Trainer")) return fail("Finish your current career first.");
    const rep = S.career && Number.isFinite(Number(S.career.rep)) ? clamp(S.career.rep, 1, 100) : 20;
    S.career = { active: true, rep, starts: 0, wins: 0, top3: 0, signed: 0, lost: 0, offers: [], fired: false, firedYear: 0, feeIncome: 0 };
    ensureOffers();
    sayIt("I started working as a horse trainer for owners.");
    S.log.push({ year: yearOf(), t: "Started the horse trainer career." });
    return S.career;
  }

  function quitCareer() {
    const S = ensure();
    const c = S.career;
    if (!c || !c.active) return fail("You are not working as a horse trainer.");
    for (const horse of clientHorses().slice()) {
      const i = S.horses.indexOf(horse);
      if (i >= 0) S.horses.splice(i, 1);
    }
    c.active = false;
    c.offers = [];
    sayIt("I quit the training career and sent the client horses home.");
    return true;
  }

  function bestRaceFor(horse) {
    const avg = (nm(horse.spd) + nm(horse.sta)) / 2;
    const tier = avg < 52 ? 1 : avg < 62 ? 2 : avg < 72 ? 3 : avg < 82 ? 4 : 5;
    const level = ["Maiden", "Allowance", "Stakes", "Grade 3", "Grade 1"][tier - 1];
    const pool = RACES.filter((x) => x.level === level);
    return pool.length ? pick(pool) : RACES[0];
  }

  function strategyFor(horse, rc) {
    if (rc.dist === "sprint") return nm(horse.spd) >= nm(horse.sta) ? "front" : "stalker";
    if (rc.dist === "long") return nm(horse.sta) > nm(horse.spd) ? "closer" : "stalker";
    return "stalker";
  }

  function careerYear() {
    const S = ensure();
    const c = S.career;
    if (!c || !c.active) return;
    if (!S.farm) {
      c.active = false;
      c.paused = true;
      sayIt("Without a farm I could not keep training clients.");
      return;
    }
    let fees = 0;
    for (const horse of clientHorses().slice()) {
      const ct = horse.contract || {};
      fees += nm(ct.fee);
      if (horse.retired) {
        const i = S.horses.indexOf(horse);
        if (i >= 0) S.horses.splice(i, 1);
        c.lost = nm(c.lost) + 1;
        c.rep = clamp(nm(c.rep, 20) - 2, 1, 100);
        continue;
      }
      const rc = bestRaceFor(horse);
      if (!raceBlock(horse, rc)) {
        const res = race(rc.id, horse.id, strategyFor(horse, rc), "patient", { noFee: true, client: true });
        if (!res || res.error) { /* the year still passes */ }
      }
      ct.years = Math.max(0, nm(ct.years) - 1);
      const rate = nm(ct.results) > 0 ? nm(ct.top3) / nm(ct.results) : 0;
      if (nm(ct.years) <= 0 || nm(ct.patience) <= 0) {
        if (nm(ct.patience) > 0 && rate >= 0.34) {
          ct.years = ri(1, 2);
          ct.patience = Math.max(1, nm(ct.patience));
          sayIt(ct.owner + " renewed the contract for " + horse.name + ".");
        } else {
          const i = S.horses.indexOf(horse);
          if (i >= 0) S.horses.splice(i, 1);
          c.lost = nm(c.lost) + 1;
          c.rep = clamp(nm(c.rep, 20) - 2, 1, 100);
          sayIt(ct.owner + " ended the contract for " + horse.name + " after a poor season.");
        }
      }
    }
    if (fees > 0) {
      moneyIn(fees);
      c.feeIncome = nm(c.feeIncome) + Math.round(fees);
    }
    c.offers = [];
    ensureOffers();
    if (nm(c.rep) <= 5 || nm(c.lost) >= 4) {
      c.active = false;
      c.fired = true;
      c.firedYear = yearOf();
      c.rep = clamp(nm(c.rep, 20) - 5, 1, 100);
      c.offers = [];
      sayIt("The owners' association suspended my training license after a run of bad results.");
    }
  }

  // ------------------------------------------------------------------ yearly events
  const EVENTS = [
    {
      id: "promising-foal", weight: 3,
      when: (S) => !!S.farm && stableCount() < capacity(),
      run: (S) => {
        const foal = mkHorse({ quality: ri(60, 80), age: ri(0, 1) });
        const price = Math.round(horseValue(foal) * 1.2);
        card({
          title: "A promising foal",
          lead: "A local breeder brings a well-bred foal to the farm. " + foal.name + " has the look of a runner.",
          rows: [["Line", lineOf(foal.sire).name + " x " + lineOf(foal.dam).name], ["Price", money(price)], ["Speed / Stamina", foal.spd + " / " + foal.sta]],
          choices: [
            ["Buy the foal", () => {
              if (!pay(price)) return note("Not enough money", "You need " + money(price) + " for the foal.");
              if (!addHorse(foal)) return;
              note("New foal", foal.name + " joined the farm.", () => openFarm());
            }],
            ["Pass", () => {}, "gray"],
          ],
        });
      },
    },
    {
      id: "purchase-offer", weight: 3,
      when: (S) => ownHorses().some((x) => !x.retired),
      run: (S) => {
        const pool = ownHorses().filter((x) => !x.retired);
        const horse = pick(pool);
        if (!horse) return;
        const offer = Math.round(horseValue(horse) * (1.3 + rnd() * 0.6));
        card({
          title: "An offer for " + horse.name,
          lead: "A bloodstock agent wants " + horse.name + " for a stable overseas. The money would rebuild the whole farm.",
          rows: [["Offer", money(offer)], ["Horse value", money(horseValue(horse))]],
          choices: [
            ["Sell " + horse.name, () => {
              const got = sellHorse(horse.id, offer);
              if (got) note("Sold", horse.name + " left the farm for " + money(got) + ".", () => openFarm());
            }],
            ["Refuse", () => { S.fame = clamp(S.fame + 1); }, "gray"],
          ],
        });
      },
    },
    {
      id: "lame-horse", weight: 3,
      when: (S) => ownHorses().some((x) => !x.retired && nm(x.out) === 0),
      run: (S) => {
        const pool = ownHorses().filter((x) => !x.retired && nm(x.out) === 0);
        const horse = pick(pool);
        if (!horse) return;
        injure(horse, 1);
        card({
          title: horse.name + " pulls up lame",
          lead: "The groom found " + horse.name + " stiff in the barn this morning. Nothing dramatic, but he needs care.",
          rows: [["Health", horse.health + "%"], ["Form", horse.form]],
          choices: [
            ["Call the vet", () => {
              if (!pay(6000)) return note("Not enough money", "The vet needs " + money(6000) + ".");
              horse.out = 0;
              horse.injury = 0;
              horse.health = clamp(horse.health + 8);
              note("Vet visit", horse.name + " is sound again and back in light work.", () => openFarm());
            }],
            ["Rest him for the year", () => { horse.out = Math.max(1, nm(horse.out)); horse.form = clamp(horse.form - 6); }, "gray"],
            ["Retire him to the paddock", () => {
              horse.retired = true;
              horse.retiredYear = yearOf();
              horse.out = 0;
              horse.injury = 0;
              note("Retired", horse.name + " will live out his days in the paddock.", () => openFarm());
            }, "gray"],
          ],
        });
      },
    },
    {
      id: "drought", weight: 2,
      when: (S) => !!S.farm && S.horses.length > 0,
      run: (S) => {
        card({
          title: "A dry summer",
          lead: "The wells are low and feed prices jumped. The horses need water and good hay, and both cost money.",
          rows: [["Feed and water", money(8000)]],
          choices: [
            ["Pay for feed and water", () => {
              if (!pay(8000)) return note("Not enough money", "You cannot cover the feed this year.");
              note("The farm holds", "The horses stayed in condition through the dry spell.");
            }],
            ["Ration what you have", () => {
              for (const horse of S.horses) { horse.form = clamp(horse.form - 5); horse.health = clamp(horse.health - 3); }
              note("A hard summer", "The horses lost condition. No one went hungry, but it was close.");
            }, "gray"],
          ],
        });
      },
    },
    {
      id: "bribe", weight: 2,
      when: (S) => !!S.farm && ownHorses().some((x) => !x.retired),
      run: (S) => {
        card({
          title: "An envelope under the table",
          lead: "A rival owner wants you to hold your best horse back in the next big race. He says everyone does it. The envelope is thick.",
          rows: [["The envelope", money(5000)]],
          choices: [
            ["Take the money", () => {
              moneyIn(5000);
              if (S.career) S.career.rep = clamp(nm(S.career.rep, 20) - 10, 1, 100);
              S.fame = clamp(S.fame - 6);
              S.banYear = yearOf() + 1;
              note("A bad decision", "The money is in your pocket. The stewards are asking questions, and you are suspended for a year.", () => openFarm());
            }, "gray"],
            ["Refuse", () => {
              if (S.career) S.career.rep = clamp(nm(S.career.rep, 20) + 2, 1, 100);
              S.fame = clamp(S.fame + 2);
              note("Refused", "You hand the envelope back. Your name stays clean.");
            }],
            ["Report him to the stewards", () => {
              moneyIn(2000);
              if (S.career) S.career.rep = clamp(nm(S.career.rep, 20) + 4, 1, 100);
              S.fame = clamp(S.fame + 3);
              note("Reported", "The stewards thank you. The rival is fined and your barn is above suspicion.");
            }],
          ],
        });
      },
    },
    {
      id: "media", weight: 2,
      when: (S) => !!S.farm && S.horses.length > 0,
      run: (S) => {
        card({
          title: "A reporter at the gate",
          lead: "A racing writer wants a story about the small farm making noise on the circuit. Cameras, questions, the works.",
          choices: [
            ["Give the interview", () => {
              S.fame = clamp(S.fame + 4);
              for (const horse of S.horses) horse.form = clamp(horse.form - 1);
              note("In the papers", "The story runs on the front page of the racing section. The horses are a little distracted.");
            }],
            ["Keep the barn quiet", () => {}, "gray"],
          ],
        });
      },
    },
    {
      id: "sponsor", weight: 2,
      when: (S) => !!S.farm,
      run: (S) => {
        card({
          title: "A feed company calls",
          lead: "A feed brand wants its name on your barn. A small check now, and a good word for the farm.",
          rows: [["Sponsorship", money(12000)]],
          choices: [
            ["Sign the deal", () => {
              moneyIn(12000);
              S.fame = clamp(S.fame + 2);
              note("Sponsored", "The feed company is now on the barn door. The check cleared.");
            }],
            ["Not interested", () => {}, "gray"],
          ],
        });
      },
    },
    {
      id: "vet-retainer", weight: 2,
      when: (S) => !!S.farm,
      run: (S) => {
        card({
          title: "A mobile vet offer",
          lead: "A travelling vet offers a three-year retainer. He will be at the farm every month and answer at any hour.",
          rows: [["Retainer", money(6000)], ["Benefit", "Fewer injuries for three years"]],
          choices: [
            ["Pay the retainer", () => {
              if (!pay(6000)) return note("Not enough money", "The retainer costs " + money(6000) + ".");
              S.vetRetainer = yearOf() + 3;
              note("Vet on call", "The vet is on retainer. The whole barn is in better hands.");
            }],
            ["Pass", () => {}, "gray"],
          ],
        });
      },
    },
    {
      id: "jockey-offer", weight: 1,
      when: (S) => !!S.farm,
      run: (S) => {
        const rider = JOCKEYS[2];
        card({
          title: "A champion jockey is free",
          lead: rider.name + " has lost her main stable and is looking for rides. She would sign with you without the usual fee.",
          rows: [["Rider", rider.name], ["Prize share", Math.round(rider.cut * 100) + "%"], ["Bonus", "+" + rider.bonus]],
          choices: [
            ["Sign her", () => {
              S.jockey = { name: rider.name, level: rider.level, cut: rider.cut, bonus: rider.bonus };
              note("Top rider", rider.name + " will ride for the farm.");
            }],
            ["Stay with the current rider", () => {}, "gray"],
          ],
        });
      },
    },
    {
      id: "land-offer", weight: 1,
      when: (S) => !!S.farm,
      run: (S) => {
        card({
          title: "The neighbour wants land",
          lead: "The farm next door offers good money for a strip of your paddock. You would lose room for one horse.",
          rows: [["Offer", money(80000)], ["Barn space", "-1 horse"]],
          choices: [
            ["Sell the land", () => {
              moneyIn(80000);
              S.capMod = nm(S.capMod) - 1;
              note("Land sold", "The paddock is smaller, but the bank account is bigger.");
            }],
            ["Keep the land", () => {}, "gray"],
          ],
        });
      },
    },
    {
      id: "storm", weight: 2,
      when: (S) => !!S.farm,
      run: (S) => {
        card({
          title: "A storm hits the farm",
          lead: "Wind tore the rail on the training track and flooded the lower paddock. The horses are safe, but the repair bill is real.",
          rows: [["Repairs", money(12000)]],
          choices: [
            ["Repair everything", () => {
              if (!pay(12000)) return note("Not enough money", "The repairs cost " + money(12000) + ".");
              note("Repaired", "The track is back in shape and the paddock drained.");
            }],
            ["Patch it for now", () => {
              S.trackDamage = yearOf() + 1;
              for (const horse of S.horses) horse.form = clamp(horse.form - 4);
              note("Patched up", "Training will be rough until the track is fixed properly.");
            }, "gray"],
          ],
        });
      },
    },
    {
      id: "auction-foal", weight: 2,
      when: (S) => !!S.farm && stableCount() < capacity(),
      run: (S) => {
        card({
          title: "The back lot at the auction",
          lead: "A skinny foal with unknown breeding is going cheap. The catalogue is blank, but the walk is athletic.",
          rows: [["Price", money(7000)]],
          choices: [
            ["Take a chance", () => {
              if (!pay(7000)) return note("Not enough money", "The foal costs " + money(7000) + ".");
              const foal = mkHorse({ quality: ri(40, 88), age: ri(0, 2) });
              if (!addHorse(foal)) return;
              note("A gamble", foal.name + " is home. Time will tell what you bought.", () => openFarm());
            }],
            ["Walk away", () => {}, "gray"],
          ],
        });
      },
    },
    {
      id: "retired-champion", weight: 1,
      when: (S) => !!S.farm,
      run: (S) => {
        card({
          title: "Breeding rights to a champion",
          lead: "The owner of a retired champion offers one covering for your best mare. The bloodline could change the farm.",
          rows: [["Stud fee", money(15000)], ["Benefit", "Better foals from your next breeding"]],
          choices: [
            ["Buy the covering", () => {
              if (!pay(15000)) return note("Not enough money", "The stud fee is " + money(15000) + ".");
              S.studBonus = nm(S.studBonus) + 8;
              note("Champion blood", "The covering is booked. Your next foal will carry champion blood.");
            }],
            ["Pass", () => {}, "gray"],
          ],
        });
      },
    },
    {
      id: "groom-scandal", weight: 1,
      when: (S) => !!S.farm,
      run: (S) => {
        card({
          title: "Trouble in the barn",
          lead: "A groom has been selling feed on the side. The horses are fine, but the barn's reputation is not.",
          choices: [
            ["Fire him and settle it", () => {
              if (!pay(3000)) return note("Not enough money", "The settlement costs " + money(3000) + ".");
              if (S.career) S.career.rep = clamp(nm(S.career.rep, 20) + 1, 1, 100);
              note("Handled", "The groom is gone and the matter is closed.");
            }],
            ["Ignore it", () => {
              if (S.career) S.career.rep = clamp(nm(S.career.rep, 20) - 3, 1, 100);
              note("Word gets around", "Owners hear about the barn's problems.");
            }, "gray"],
          ],
        });
      },
    },
    {
      id: "tax-audit", weight: 1,
      when: (S) => !!S.farm,
      run: (S) => {
        const amount = Math.max(10000, Math.round(farmValue() * 0.05));
        card({
          title: "A tax audit",
          lead: "The revenue office wants to look at the farm's books. Your accountant says it can be settled quietly.",
          rows: [["Settlement", money(amount)]],
          choices: [
            ["Settle the bill", () => {
              if (!pay(amount)) return note("Not enough money", "The settlement is " + money(amount) + ".");
              if (S.career) S.career.rep = clamp(nm(S.career.rep, 20) + 1, 1, 100);
              note("Audit closed", "The books are clean and the auditor moves on.");
            }],
            ["Fight it", () => {
              if (S.career) S.career.rep = clamp(nm(S.career.rep, 20) - 4, 1, 100);
              note("A long audit", "The audit drags on and the local paper picks it up.");
            }, "gray"],
          ],
        });
      },
    },
    {
      id: "community-day", weight: 1,
      when: (S) => !!S.farm,
      run: (S) => {
        card({
          title: "Open day at the farm",
          lead: "The town asks to bring schoolchildren to see the horses. A small entry fee and a lot of goodwill.",
          choices: [
            ["Open the gates", () => {
              moneyIn(3000);
              S.fame = clamp(S.fame + 3);
              note("Open day", "The kids loved the horses. The farm made a few friends and a little money.");
            }],
            ["Keep it private", () => {}, "gray"],
          ],
        });
      },
    },
    {
      id: "developer-offer", weight: 1,
      when: (S) => !!S.farm && S.horses.length === 0,
      run: (S) => {
        if (S.horses.length > 0) return;
        const offer = Math.round(farmValue() * 2);
        card({
          title: "A developer wants the land",
          lead: "A developer offers twice what the farm is worth. The barn would become houses. The horses are already gone.",
          rows: [["Offer", money(offer)]],
          choices: [
            ["Sell the farm", () => {
              moneyIn(offer);
              S.farm = null;
              S.trainer = null;
              S.jockey = null;
              S.capMod = 0;
              if (S.career) S.career.active = false;
              note("Sold", "The farm is gone. You walk away with the money.", () => openAssetsSafe());
            }],
            ["Refuse", () => {}, "gray"],
          ],
        });
      },
    },
    {
      id: "race-invite", weight: 1,
      when: (S) => !!S.farm && ownHorses().some((x) => !x.retired),
      run: (S) => {
        card({
          title: "An invitation overseas",
          lead: "A foreign track invites the farm to a rich invitational next year. Travel and shipping are on you.",
          rows: [["Travel and shipping", money(15000)], ["Bonus", "+50% purse on your next race"]],
          choices: [
            ["Accept the invitation", () => {
              if (!pay(15000)) return note("Not enough money", "The trip costs " + money(15000) + ".");
              S.invite = yearOf() + 1;
              note("Going abroad", "The invitation is accepted. Next year's big race pays more.");
            }],
            ["Decline", () => {}, "gray"],
          ],
        });
      },
    },
    {
      id: "sick-foal", weight: 2,
      when: (S) => ownHorses().some((x) => nm(x.age) <= 2 && !x.retired),
      run: (S) => {
        const pool = ownHorses().filter((x) => nm(x.age) <= 2 && !x.retired);
        const foal = pick(pool);
        if (!foal) return;
        card({
          title: foal.name + " has a fever",
          lead: "The youngest horse is warm and off his feed. The vet can be here tonight.",
          rows: [["Vet bill", money(4000)]],
          choices: [
            ["Call the vet", () => {
              if (!pay(4000)) return note("Not enough money", "The vet bill is " + money(4000) + ".");
              foal.health = clamp(foal.health + 8);
              foal.injury = 0;
              foal.out = 0;
              note("On the mend", foal.name + " is drinking again and the fever broke.");
            }],
            ["Rest and watch him", () => {
              foal.out = Math.max(1, nm(foal.out));
              foal.form = clamp(foal.form - 4);
              note("A long night", foal.name + " fought it off, but he lost a little condition.");
            }, "gray"],
          ],
        });
      },
    },
    {
      id: "rival-sabotage", weight: 1,
      when: (S) => !!S.farm && S.horses.length > 0,
      run: (S) => {
        card({
          title: "The gate was left open",
          lead: "Someone opened the paddock gate in the night. The horses are safe, but you know who did it.",
          choices: [
            ["Catch him and report it", () => {
              if (S.career) S.career.rep = clamp(nm(S.career.rep, 20) + 2, 1, 100);
              S.fame = clamp(S.fame + 1);
              note("Caught", "The culprit is banned from the track. The farm looks after its own.");
            }],
            ["Let it go", () => {
              for (const horse of S.horses) horse.form = clamp(horse.form - 3);
              note("Let it go", "The horses are unsettled and training suffers.");
            }, "gray"],
          ],
        });
      },
    },
  ];

  function fireEvent(id, force) {
    const S = ensure();
    const ev = EVENTS.find((x) => x.id === id);
    if (!ev || typeof ev.run !== "function") return { ok: false, skipped: true };
    if (!force && ev.when && !ev.when(S)) return { ok: false, skipped: true };
    try {
      ev.run(S);
      S.eventYears[ev.id] = yearOf();
      return { ok: true, id: ev.id };
    } catch (e) {
      warn("event " + ev.id, e);
      return { ok: false, error: String(e && e.message ? e.message : e) };
    }
  }

  function yearEvents() {
    const S = ensure();
    if (!S.farm) return;
    const yr = yearOf();
    let candidates = EVENTS.filter((ev) => {
      if (!ev || typeof ev.run !== "function") return false;
      if (ev.when && !ev.when(S)) return false;
      const last = S.eventYears[ev.id];
      return last == null || yr - nm(last) >= 2;
    });
    if (!candidates.length) return;
    let count = ch(0.5) ? 1 : 0;
    if (count && ch(0.1)) count = 2;
    while (count-- > 0 && candidates.length) {
      const total = candidates.reduce((s, ev) => s + Math.max(1, nm(ev.weight, 1)), 0);
      let roll = rnd() * total;
      let chosen = candidates[0];
      for (const ev of candidates) {
        roll -= Math.max(1, nm(ev.weight, 1));
        if (roll <= 0) { chosen = ev; break; }
      }
      fireEvent(chosen.id, false);
      candidates = candidates.filter((ev) => ev !== chosen);
    }
  }

  // ------------------------------------------------------------------ screens
  function openAssetsSafe() {
    if (typeof openAssets === "function") {
      try { openAssets(); return; } catch (e) { warn("openAssets", e); }
    }
    if (typeof screen !== "undefined" && screen && screen.classList) screen.classList.remove("open");
  }

  function backSpecial() {
    if (typeof openSpecialCareers === "function") {
      try { openSpecialCareers(); return; } catch (e) { warn("openSpecialCareers", e); }
    }
    openAssetsSafe();
  }

  function openScreen(title, back) {
    if (typeof sList === "undefined" || !sList || typeof screen === "undefined" || !screen) return false;
    if (typeof sTitle !== "undefined" && sTitle) sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    if (typeof sBack !== "undefined" && sBack) {
      sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
      sBack.onclick = back;
    }
    if (screen.classList) screen.classList.add("open");
    if (sList) sList.scrollTop = 0;
    return true;
  }

  const row = (id, ic, title, sub) => `<div class="row" data-hf="${esc(id)}"><img src="${ic}" alt="" style="object-fit:contain"><div class="t"><b>${esc(title)}</b><span>${esc(sub)}</span></div>${chev()}</div>`;

  function wire(map) {
    if (typeof sList === "undefined" || !sList || !sList.querySelectorAll) return;
    sList.querySelectorAll("[data-hf]").forEach((el) => {
      el.onclick = () => {
        snd("choice");
        const fn = map[el.dataset ? el.dataset.hf : el.getAttribute("data-hf")];
        if (fn) fn();
      };
    });
  }

  const err = () => ensure().lastError || "That did not work.";
  const sexName = (horse) => (horse.sex === "f" ? "Filly" : "Colt");
  const injuryName = (n) => (n >= 3 ? "career-ending" : n === 2 ? "moderate" : "minor");

  function horseStatus(horse) {
    if (!horse) return "";
    if (horse.retired) return "Retired · paddock care";
    if (nm(horse.out) > 0) return injuryName(nm(horse.injury)) + " injury · out " + horse.out + " year" + (horse.out === 1 ? "" : "s");
    return sexName(horse) + " · " + horse.age + " yrs · Spd " + horse.spd + " / Sta " + horse.sta + " · Form " + horse.form;
  }

  function openBuyFarm() {
    if (!openScreen("HORSE FARM", openAssetsSafe)) return;
    const lvl = FARM_LEVELS[0];
    sList.innerHTML =
      '<div class="sec">Buy a horse farm</div>' +
      `<div class="row"><img src="${ICON}" alt="" style="object-fit:contain"><div class="t"><b>Horse Farm</b><span>Stables, paddock and room for three horses</span></div></div>` +
      `<div class="row"><div class="t"><b>Price</b><span>${money(lvl.cost)}</span></div></div>` +
      row("buy", ICON, "Buy the farm", money(lvl.cost) + " · yearly upkeep " + money(lvl.upkeep)) +
      `<div class="sec">What you can do</div>` +
      `<div class="row"><div class="t"><b>Buy or breed foals</b><span>Speed, stamina and temperament come from the bloodline.</span></div></div>` +
      `<div class="row"><div class="t"><b>Train and race</b><span>Five levels plus the Triple Crown, with a jockey and a plan.</span></div></div>` +
      `<div class="row"><div class="t"><b>Work as a trainer</b><span>Train horses for owners and take a share of the prizes.</span></div></div>`;
    wire({
      buy: () => {
        if (window.FL_HAGGLE && typeof FL_HAGGLE.open === "function") {
          const chance = (off) => Math.max(0.04, Math.min(0.92, 0.66 - off * 0.022));
          FL_HAGGLE.open({
            tag: "Horse farm", iconSrc: ICON, title: "Buy the farm",
            lead: "Stables, paddock and room for three horses. Slide to negotiate the price.",
            rows: [["Asking price", money(lvl.cost)], ["Yearly upkeep", money(lvl.upkeep)]],
            asking: lvl.cost, maxOff: 30, startOff: 8, money,
            chance: (off) => chance(off),
            onDeal: (offerPrice, off) => {
              if (Math.random() >= chance(off)) return note("Offer rejected", "The seller rejected " + money(offerPrice) + ".", () => openBuyFarm());
              const f = buyFarm(offerPrice);
              if (f) note("Horse farm", "The papers are signed. The stables are yours for " + money(offerPrice) + ".", () => openFarm());
              else note("Horse farm", err());
            },
            onCancel: () => openBuyFarm(),
          });
          return;
        }
        const f = buyFarm();
        if (f) note("Horse farm", "The papers are signed. The stables are yours.", () => openFarm());
        else note("Horse farm", err());
      },
    });
  }

  function openFarm() {
    const S = ensure();
    if (!S.farm) return openBuyFarm();
    if (!openScreen("HORSE FARM", openAssetsSafe)) return;
    const f = farmLevel();
    let html = `<div class="sec">${esc(f.name)}</div>`;
    html += `<div class="row"><img src="${ICON}" alt="" style="object-fit:contain"><div class="t"><b>Horse Farm · ${esc(f.name)}</b><span>${S.horses.length}/${capacity()} horses · upkeep ${money(f.upkeep)} a year${S.trainer ? " · trainer " + esc(S.trainer.name) : ""}${nm(S.fame) > 0 ? " · fame " + clamp(S.fame) : ""}</span></div></div>`;
    html += `<div class="sec">Horses</div>`;
    if (!S.horses.length) html += `<div class="row"><div class="t"><b>No horses yet</b><span>Buy a foal or breed two horses.</span></div></div>`;
    for (const horse of S.horses) {
      html += `<div class="row" data-hf="horse:${esc(horse.id)}"><img src="${ICON}" alt="" style="object-fit:contain"><div class="t"><b>${esc(horse.name)}${horse.owner === "client" ? " <em>(client)</em>" : ""}</b><span>${esc(horseStatus(horse))}</span></div>${chev()}</div>`;
    }
    html += `<div class="sec">Farm</div>`;
    html += row("buy", "pets/horse2c.png", "Buy a foal", "The market refreshes every year");
    if (ownHorses().length >= 2) html += row("breed", "pets/horse1c.png", "Breeding", "Breed a stallion and a mare");
    html += row("races", RACE_ICON, "Race calendar", "Maiden to Grade 1 and the Triple Crown");
    html += row("staff", "emoji/1f454.png", "Trainer", S.trainer ? esc(S.trainer.name) + " · " + money(S.trainer.salary) + " a year" : "Hire a trainer for a bigger training bonus");
    html += row("jockey", "emoji/1f3c7.png", "Jockey", S.jockey ? esc(S.jockey.name) + " · " + Math.round(nm(S.jockey.cut) * 100) + "% of prizes" : "Sign a rider for race day");
    html += row("upgrades", "emoji/1f3d7-fe0f.png", "Farm upgrades", "Next: " + (nm(S.farm.level) < FARM_LEVELS.length ? FARM_LEVELS[nm(S.farm.level)].name + " · " + money(FARM_LEVELS[nm(S.farm.level)].cost) : "fully built"));
    html += row("career", "emoji/1f4bc.png", "Trainer career", S.career && S.career.active ? "Reputation " + Math.round(nm(S.career.rep)) + " · " + clientHorses().length + " clients" : "Train horses for owners");
    html += row("risk", "emoji/1f575-fe0f.png", "Risky moves", `Injured racer, closed line, jockey change · ${S.risk.filter((x) => !x.done).length} pending`);
    sList.innerHTML = html;
    const map = {
      buy: openBuy, breed: () => openBreed(), races: () => openRaces(), staff: openStaff, jockey: openJockey,
      upgrades: openUpgrades, career: openCareer, risk: riskMenu,
    };
    for (const horse of S.horses) map["horse:" + horse.id] = () => openHorse(horse.id);
    wire(map);
  }

  function openBuy() {
    const list = market();
    if (!openScreen("FOAL MARKET", () => openFarm())) return;
    let html = '<div class="sec">Foals for sale</div>';
    if (!list.length) html += `<div class="row"><div class="t"><b>Sold out</b><span>Come back next year.</span></div></div>`;
    list.forEach((horse, i) => {
      html += `<div class="row" data-hf="buy:${i}"><img src="${ICON}" alt="" style="object-fit:contain"><div class="t"><b>${esc(horse.name)} <em>(${money(horse.price)})</em></b><span>${sexName(horse)} · ${horse.age} yrs · ${lineOf(horse.sire).name} x ${lineOf(horse.dam).name} · Spd ${horse.spd} / Sta ${horse.sta}</span></div>${chev()}</div>`;
    });
    sList.innerHTML = html;
    const map = {};
    list.forEach((horse, i) => {
      map["buy:" + i] = () => {
        const got = buyFoal(i);
        if (got) note("New horse", got.name + " joined the farm.", () => openBuy());
        else note("Foal market", err());
      };
    });
    wire(map);
  }

  function openHorse(id) {
    const S = ensure();
    const horse = findHorse(id);
    if (!horse) return openFarm();
    if (!openScreen(horse.name.toUpperCase(), () => openFarm())) return;
    const ct = horse.contract;
    let html = `<div class="sec">Horse</div>`;
    html += `<div class="row"><img src="${ICON}" alt="" style="object-fit:contain"><div class="t"><b>${esc(horse.name)}</b><span>${esc(horseStatus(horse))} · ${esc(lineOf(horse.sire).name)} x ${esc(lineOf(horse.dam).name)}</span></div></div>`;
    html += `<div class="row"><div class="t"><b>Name</b><span>24 characters max</span><input id="hfName" maxlength="24" value="${esc(horse.name)}" style="width:100%;box-sizing:border-box"></div><button id="hfRename" class="jm-apply ev-btn hr-green">Rename</button></div>`;
    html += `<div class="sec">Stats</div>`;
    for (const [label, value] of [["Speed", horse.spd], ["Stamina", horse.sta], ["Temperament", horse.tmp], ["Health", horse.health], ["Form", horse.form]]) {
      html += `<div class="row"><div class="t"><b>${label}</b><span>${value}</span></div></div>`;
    }
    html += `<div class="sec">Race record</div>`;
    html += `<div class="row"><div class="t"><b>${horse.starts} starts · ${horse.wins} wins · ${horse.places} top-three</b><span>Career earnings ${money(horse.earnings)}</span></div></div>`;
    html += `<div class="row"><div class="t"><b>Training plan</b><span>${esc(planOf(horse.plan).name)}</span></div></div>`;
    if (ct) html += `<div class="row"><div class="t"><b>Client: ${esc(ct.owner)}</b><span>Fee ${money(ct.fee)} a year · ${Math.round(nm(ct.share) * 100)}% of prizes · ${ct.years} year(s) left</span></div></div>`;
    html += `<div class="sec">Actions</div>`;
    if (!horse.retired && nm(horse.out) === 0) html += row("plan", "emoji/1f4cb.png", "Training plan", planOf(horse.plan).name);
    if (!horse.retired && nm(horse.age) >= 3 && nm(horse.age) <= 9) html += row("race", RACE_ICON, "Enter a race", "Pick a race and a strategy");
    if (nm(horse.out) > 0 || nm(horse.health) < 70) html += row("vet", "emoji/1fa7a.png", "Vet care", "Clear the injury and restore health");
    if (!horse.retired && nm(horse.age) >= 3) html += row("breed", "pets/horse1c.png", "Breeding", "Use this horse as a parent");
    if (horse.owner !== "client") html += row("sell", "emoji/1f4b0.png", "Sell horse", "Value " + money(horseValue(horse)));
    if (horse.owner === "client") html += row("fireclient", "emoji/1f6aa.png", "End the contract", "Send the client horse home");
    sList.innerHTML = html;
    const map = {
      plan: () => openPlan(horse.id),
      race: () => openRaces(horse.id),
      vet: () => {
        if (!pay(6000)) return note("Vet care", "You need " + money(6000) + " for the vet.");
        horse.out = 0;
        horse.injury = 0;
        horse.health = clamp(horse.health + 8);
        note("Vet care", horse.name + " is sound again.", () => openHorse(horse.id));
      },
      breed: () => openBreed(),
      sell: () => {
        card({ tag: "Sale", title: "Sell " + horse.name + "?", lead: "The buyer will pay " + money(horseValue(horse) * 0.95) + " and the horse leaves the farm.", choices: [["Sell", () => { const got = sellHorse(horse.id); if (got) { note("Sold", horse.name + " left the farm for " + money(got) + ".", () => openFarm()); } else note("Sale", err()); }], ["Keep", () => {}, "gray"]] });
      },
      fireclient: () => {
        fireClient(horse.id);
        note("Contract ended", horse.name + " went back to the owner.", () => openCareer());
      },
    };
    wire(map);
    const input = sList.querySelector ? sList.querySelector("#hfName") : null;
    const btn = sList.querySelector ? sList.querySelector("#hfRename") : null;
    if (btn) btn.onclick = () => {
      renameHorse(horse.id, input ? input.value : horse.name);
      openHorse(horse.id);
    };
  }

  function openPlan(id) {
    const horse = findHorse(id);
    if (!horse) return openFarm();
    card({
      tag: "Training",
      title: "Training plan for " + horse.name,
      lead: "The plan runs for a full year. Speed and stamina build slowly; rest recovers form and health.",
      rows: [["Age", horse.age + " yrs"], ["Form", horse.form], ["Health", horse.health]],
      choices: PLANS.map((plan) => [plan.name, () => {
        setPlan(horse.id, plan.id);
        note("Training plan", horse.name + " will follow the " + plan.name + " plan this year.", () => openHorse(horse.id));
      }]),
    });
  }

  function openBreed() {
    const S = ensure();
    if (!S.farm) return openBuyFarm();
    if (!openScreen("BREEDING", () => openFarm())) return;
    const stallions = ownHorses().filter((x) => x.sex === "m" && !x.retired && nm(x.age) >= 3 && nm(x.out) === 0);
    const mares = ownHorses().filter((x) => x.sex === "f" && !x.retired && nm(x.age) >= 3 && nm(x.out) === 0);
    let html = '<div class="sec">Breeding</div>';
    if (!stallions.length || !mares.length) {
      html += `<div class="row"><div class="t"><b>You need a stallion and a mare</b><span>Both must be at least 3 and healthy.</span></div></div>`;
    } else {
      let n = 0;
      for (const sire of stallions) {
        for (const dam of mares) {
          if (n++ >= 10) break;
          const quality = Math.round((sire.spd + sire.sta + dam.spd + dam.sta) / 4);
          html += `<div class="row" data-hf="pair:${esc(sire.id)}:${esc(dam.id)}"><img src="${ICON}" alt="" style="object-fit:contain"><div class="t"><b>${esc(sire.name)} x ${esc(dam.name)}</b><span>${money(5000)} · expected quality ${quality} · ${esc(lineOf(sire.sire).name)} / ${esc(lineOf(dam.dam).name)}</span></div>${chev()}</div>`;
        }
      }
    }
    sList.innerHTML = html;
    const map = {};
    for (const sire of stallions) {
      for (const dam of mares) {
        map["pair:" + sire.id + ":" + dam.id] = () => {
          const foal = breed(sire.id, dam.id);
          if (foal) note("New foal", foal.name + " was born at the farm.", () => openFarm());
          else note("Breeding", err());
        };
      }
    }
    wire(map);
  }

  function openUpgrades() {
    const S = ensure();
    if (!S.farm) return openBuyFarm();
    if (!openScreen("FARM UPGRADES", () => openFarm())) return;
    const cur = nm(S.farm.level);
    const next = cur < FARM_LEVELS.length ? FARM_LEVELS[cur] : null;
    let html = `<div class="sec">Current farm</div>`;
    html += `<div class="row"><div class="t"><b>${esc(farmLevel().name)}</b><span>${farmLevel().desc} · capacity ${capacity()} · upkeep ${money(farmLevel().upkeep)} · value ${money(farmValue())}</span></div></div>`;
    if (next) {
      html += `<div class="sec">Next level</div>`;
      html += `<div class="row"><div class="t"><b>${esc(next.name)}</b><span>${esc(next.desc)}</span></div></div>`;
      html += row("upgrade", "emoji/1f3d7-fe0f.png", "Build " + next.name, money(next.cost) + " · capacity " + next.capacity + " · training +" + next.train);
    } else {
      html += `<div class="row"><div class="t"><b>Fully built</b><span>The best farm in the county.</span></div></div>`;
    }
    sList.innerHTML = html;
    wire({
      upgrade: () => {
        if (upgradeFarm()) { note("Farm upgraded", next.name + " is ready.", () => openUpgrades()); }
        else note("Farm upgrade", err());
      },
    });
  }

  function openStaff() {
    const S = ensure();
    if (!S.farm) return openBuyFarm();
    if (!openScreen("TRAINER", () => openFarm())) return;
    let html = `<div class="sec">Your trainer</div>`;
    html += S.trainer
      ? `<div class="row"><div class="t"><b>${esc(S.trainer.name)}</b><span>Level ${S.trainer.level} · +${S.trainer.bonus} training · ${money(S.trainer.salary)} a year</span></div></div>` + row("fire", "emoji/1f6aa.png", "Fire the trainer", "Save the salary")
      : `<div class="row"><div class="t"><b>No trainer hired</b></div></div>`;
    html += `<div class="sec">Available trainers</div>`;
    for (const tr of TRAINERS) {
      html += row("hire:" + tr.id, "emoji/1f454.png", tr.name, "Level " + tr.level + " · +" + tr.bonus + " training · " + money(tr.salary) + " a year · " + tr.desc);
    }
    sList.innerHTML = html;
    const map = {
      fire: () => { fireTrainer(); openStaff(); },
    };
    for (const tr of TRAINERS) map["hire:" + tr.id] = () => {
      if (hireTrainer(tr.level)) note("Trainer hired", tr.name + " runs the training now.", () => openStaff());
      else note("Trainer", err());
    };
    wire(map);
  }

  function openJockey() {
    const S = ensure();
    if (!S.farm) return openBuyFarm();
    if (!openScreen("JOCKEY", () => openFarm())) return;
    let html = `<div class="sec">Your jockey</div>`;
    html += S.jockey
      ? `<div class="row"><div class="t"><b>${esc(S.jockey.name)}</b><span>Level ${S.jockey.level} · ${Math.round(nm(S.jockey.cut) * 100)}% of prizes · +${S.jockey.bonus} on race day</span></div></div>` + row("fire", "emoji/1f6aa.png", "Release the jockey", "No more prize share")
      : `<div class="row"><div class="t"><b>Stable rider</b><span>The farm's own rider takes the ride. No bonus, 12% of prizes.</span></div></div>`;
    html += `<div class="sec">Available jockeys</div>`;
    for (const j of JOCKEYS) {
      html += row("sign:" + j.level, RACE_ICON, j.name, "Level " + j.level + " · signing " + money(j.sign) + " · " + Math.round(j.cut * 100) + "% of prizes · +" + j.bonus);
    }
    sList.innerHTML = html;
    const map = {
      fire: () => { fireJockey(); openJockey(); },
    };
    for (const j of JOCKEYS) map["sign:" + j.level] = () => {
      if (hireJockey(j.level)) note("Jockey signed", j.name + " rides for the farm now.", () => openJockey());
      else note("Jockey", err());
    };
    wire(map);
  }

  function openRaces(horseId) {
    if (!ensure().farm) return openBuyFarm();
    if (!openScreen("RACE CALENDAR", () => openFarm())) return;
    const levels = [...new Set(RACES.map((r) => r.level))];
    let html = "";
    for (const level of levels) {
      html += `<div class="sec">${esc(level)}</div>`;
      for (const rc of RACES.filter((r) => r.level === level)) {
        html += `<div class="row" data-hf="race:${esc(rc.id)}"><img src="${RACE_ICON}" alt="" style="object-fit:contain"><div class="t"><b>${esc(rc.name)}</b><span>${esc(rc.dist)} · ${rc.furlongs} furlongs · purse ${money(rc.purse)} · entry ${money(rc.fee)}</span></div>${chev()}</div>`;
      }
    }
    if (!html) html = `<div class="row"><div class="t"><b>No races this year</b><span>Check back next season.</span></div></div>`;
    sList.innerHTML = html;
    const map = {};
    for (const rc of RACES) map["race:" + rc.id] = () => {
      if (horseId) {
        const horse = findHorse(horseId);
        if (!horse) return openFarm();
        const blocked = raceBlock(horse, rc);
        if (blocked) return note("Can't race", blocked);
        return openStrategy(rc, horse);
      }
      openRaceEntries(rc);
    };
    wire(map);
  }

  function openRaceEntries(rc) {
    if (!openScreen(rc.name.toUpperCase(), () => openRaces())) return;
    const S = ensure();
    const pool = S.horses.filter((horse) => horse.owner === "player" || (S.career && S.career.active));
    let html = `<div class="sec">${esc(rc.level)} · ${esc(rc.dist)} · ${rc.furlongs} furlongs</div>`;
    html += `<div class="row"><div class="t"><b>Purse ${money(rc.purse)}</b><span>Entry ${money(rc.fee)} · ${rc.field} runners · winner takes ${money(prizeFor(rc, 1))}</span></div></div>`;
    if (!pool.length) html += `<div class="row"><div class="t"><b>No horses</b><span>Buy a horse first.</span></div></div>`;
    for (const horse of pool) {
      const blocked = raceBlock(horse, rc);
      html += `<div class="row" data-hf="enter:${esc(horse.id)}"><img src="${ICON}" alt="" style="object-fit:contain"><div class="t"><b>${esc(horse.name)}${horse.owner === "client" ? " <em>(client)</em>" : ""}</b><span>${esc(blocked || horseStatus(horse))}</span></div>${chev()}</div>`;
    }
    sList.innerHTML = html;
    const map = {};
    for (const horse of pool) map["enter:" + horse.id] = () => {
      const blocked = raceBlock(horse, rc);
      if (blocked) return note("Can't race", blocked);
      openStrategy(rc, horse);
    };
    wire(map);
  }

  function openStrategy(rc, horse) {
    card({
      tag: "Race plan",
      title: rc.name + ": pick a strategy",
      lead: horse.name + " is in the paddock. The trip is " + rc.dist + " (" + rc.furlongs + " furlongs). The field has " + rc.field + " runners.",
      rows: [["Speed", horse.spd], ["Stamina", horse.sta], ["Temperament", horse.tmp], ["Form", horse.form]],
      choices: STRATEGIES.map((st) => [st.name, () => openTactic(rc, horse, st.id)]),
    });
  }

  function openTactic(rc, horse, strategyId) {
    card({
      tag: "Race plan",
      title: "How hard do you push?",
      lead: strategyOf(strategyId).name + " it is. Now the ride: the jockey wants to know how much to ask for early.",
      choices: TACTICS.map((tac) => [tac.name, () => doRace(rc, horse, strategyId, tac.id)]),
    });
  }

  function doRace(rc, horse, strategyId, tacticId, opts) {
    const res = race(rc.id, horse.id, strategyId, tacticId, Object.assign({ noFee: horse.owner === "client" }, opts || {}));
    if (!res || res.error) return note("Can't race", (res && res.error) || "The race could not be run.");
    showRaceResult(res);
  }

  function showRaceResult(res) {
    const horse = res.horse;
    const win = res.place === 1;
    card({
      tag: "Race result",
      iconSrc: win ? "emoji/1f3c6.png" : RACE_ICON,
      title: res.race.name + " · " + ord(res.place) + " of " + res.field,
      lead: res.phases.join("<br>") + (res.injury ? "<br><br>" + horse.name + " picked up a " + injuryName(res.injury) + " injury." : ""),
      rows: [["Finish", ord(res.place) + " of " + res.field], ["Winner", res.winner], ["Purse", money(res.prize)], ["Your share", money(res.earned)], ["Form", horse.form], ["Health", horse.health]],
      bars: [["Form", horse.form], ["Health", horse.health]],
      ok: () => openRaces(horse.owner === "player" ? horse.id : null),
    });
  }

  // ------------------------------------------------------------------ risky moves
  function riskQueue() {
    const S = ensure();
    if (!Array.isArray(S.risk)) S.risk = [];
    return S.risk;
  }
  function riskCard(o) {
    const show = () => card(o);
    if (typeof queuePopup === "function") queuePopup(show);
    else show();
  }
  function riskMenu() {
    const S = ensure();
    if (!openScreen("RISKY MOVES", () => openFarm())) return;
    const pending = riskQueue().filter((x) => !x.done).length;
    let html = `<div class="sec">Risky moves</div>`;
    html += row("raceInj", RACE_ICON, "Race an injured horse", "Possible prize, serious injury · Events: forced retirement, owner takes the horses");
    html += row("line", "pets/horse1c.png", "Breed a closed line", "More talent, fragile health · Events: star foal, sickly foal");
    html += row("jockey", "emoji/1f3c7.png", "Change jockey", "May improve or hurt trust · Events: your old jockey beats you on another horse");
    html += `<div class="sec">Status</div><div class="row"><div class="t"><b>${pending} pending consequence${pending === 1 ? "" : "s"}</b><span>Jockey: ${esc(S.jockey ? S.jockey.name : "stable rider")} · Horses: ${S.horses.length}/${capacity()}</span></div></div>`;
    sList.innerHTML = html;
    wire({ raceInj: riskRaceInjured, line: riskClosedLine, jockey: riskJockey });
  }
  function riskRaceInjured() {
    const S = ensure();
    const hurt = ownHorses().filter((h) => !h.retired && (nm(h.out) > 0 || nm(h.injury) > 0) && nm(h.age) >= 3 && nm(h.age) <= 9);
    if (!hurt.length) return note("No injured racer", "You need an injured horse aged 3 to 9. Bring one back to the farm with an injury and try again.", () => riskMenu());
    const choices = hurt.map((horse) => {
      const rc = bestRaceFor(horse);
      return [`${horse.name} in the ${rc.name}`, () => {
        card({
          tag: "Risky moves", title: "Race an injured horse", iconSrc: RACE_ICON,
          lead: `${horse.name} is not sound (${injuryName(nm(horse.injury))} injury). Racing him could win the purse or make it much worse.`,
          rows: [["Race", rc.name], ["Purse", money(rc.purse)], ["Consequence", "Possible prize, serious injury"], ["Possible events", "Forced retirement · Owner takes the horses"]],
          choices: [["Race him anyway", () => {
            const st = strategyFor(horse, rc);
            const before = riskQueue().length;
            doRace(rc, horse, st, "patient", { ignoreInjury: true });
            riskQueue().push({ k: "injured", y: yearOf() + 1, done: false, horseId: horse.id });
            void before;
          }], ["Back", () => riskMenu()]],
        });
      }];
    });
    choices.push(["Back", () => riskMenu()]);
    card({ tag: "Risky moves", title: "Race an injured horse", lead: "Pick the horse to send out hurt. A client horse can also be risked.", choices });
  }
  function riskClosedLine() {
    const S = ensure();
    const own = ownHorses().filter((h) => !h.retired && nm(h.age) >= 3 && nm(h.out) === 0);
    const sire = own.find((h) => h.sex === "m");
    const dam = own.find((h) => h.sex === "f");
    if (!sire || !dam) return note("Need two horses", "A closed line needs a healthy stallion and mare aged 3 or older, both owned by you.", () => riskMenu());
    if (stableCount() >= capacity()) return note("Barn is full", "Upgrade the farm or sell a horse before breeding.", () => riskMenu());
    card({
      tag: "Risky moves", title: "Breed a closed line", iconSrc: "pets/horse1c.png",
      lead: `Keep the blood inside ${sire.name} and ${dam.name}. The foal gets more talent and fragile health. Breeding fee ${money(5000)}.`,
      rows: [["Sire", sire.name], ["Dam", dam.name], ["Consequence", "More talent, fragile health"], ["Possible events", "Star foal · Sickly foal"]],
      choices: [["Breed them", () => {
        const foal = breed(sire.id, dam.id);
        if (!foal) return note("Breeding", err(), () => riskMenu());
        foal.lineClosed = true;
        foal.spd = clamp(foal.spd + 8);
        foal.sta = clamp(foal.sta + 8);
        foal.tmp = clamp(foal.tmp + 3);
        foal.health = clamp(foal.health - 18);
        foal.price = horseValue(foal);
        riskQueue().push({ k: "line", y: yearOf() + 1, done: false, horseId: foal.id });
        note("Closed line", `${foal.name} was born with more talent and fragile health. Watch for a star or a sickly foal.`, () => openFarm());
      }], ["Back", () => riskMenu()]],
    });
  }
  function riskJockey() {
    const S = ensure();
    if (!S.jockey) return note("No jockey", "Sign a jockey first. Changing riders means replacing the one under contract.", () => openJockey());
    const old = { name: S.jockey.name, level: S.jockey.level };
    const list = JOCKEYS.filter((j) => j.name !== old.name);
    card({
      tag: "Risky moves", title: "Change jockey", iconSrc: RACE_ICON,
      lead: `Replace ${old.name}. A new rider can improve the yard or hurt the trust in the barn.`,
      rows: [["Current jockey", old.name], ["Consequence", "May improve or hurt trust"], ["Possible events", "Your old jockey beats you on another horse"]],
      choices: list.map((j) => [`${j.name} · sign ${money(j.sign)}`, () => {
        if (stableCount() > capacity()) return;
        if (!hireJockey(j.level)) return note("Jockey", err(), () => riskMenu());
        riskQueue().push({ k: "jockey", y: yearOf() + 1, done: false, oldName: old.name });
        note("Jockey changed", `${j.name} takes the rides. ${old.name} is looking for work now.`, () => openFarm());
      }]).concat([["Back", () => riskMenu()]]),
    });
  }
  function riskYearly() {
    const S = ensure();
    const list = riskQueue();
    for (const ev of list) {
      if (ev.done || nm(ev.y) > yearOf()) continue;
      ev.done = true;
      if (ev.k === "injured") {
        const horse = findHorse(ev.horseId);
        const roll = rnd();
        if (roll < 0.22 && horse && !horse.retired) {
          horse.retired = true;
          horse.retiredYear = yearOf();
          horse.injury = 0;
          horse.out = 0;
          S.log.push({ year: yearOf(), t: horse.name + " was forced to retire after racing hurt." });
          riskCard({ title: "Forced retirement", lead: `${horse.name} broke down after racing hurt. The vet says the career is over; he stays in the paddock.`, choices: [["Understood", () => {}, "gray"]] });
        } else if (roll < 0.44) {
          const owner = horse && horse.contract ? horse.contract.owner : null;
          const pool = clientHorses().filter((x) => !owner || (x.contract && x.contract.owner === owner));
          if (pool.length) {
            for (const x of pool) {
              const i = S.horses.indexOf(x);
              if (i >= 0) S.horses.splice(i, 1);
            }
            if (S.career && S.career.active) S.career.rep = clamp(nm(S.career.rep, 20) - 6, 1, 100);
            S.log.push({ year: yearOf(), t: (owner || "An owner") + " took their horses back after the injured runner." });
            riskCard({ title: "The owner takes the horses", lead: `${owner || "An owner"} pulled ${pool.length} client horse${pool.length === 1 ? "" : "s"} from the farm. Racing hurt cost you the contract.`, choices: [["Understood", () => {}, "gray"]] });
          }
        }
      } else if (ev.k === "line") {
        const foal = findHorse(ev.horseId);
        if (!foal) continue;
        if (rnd() < 0.5) {
          foal.spd = clamp(foal.spd + 6);
          foal.sta = clamp(foal.sta + 6);
          foal.tmp = clamp(foal.tmp + 4);
          foal.price = horseValue(foal);
          S.fame = clamp(nm(S.fame) + 3);
          S.log.push({ year: yearOf(), t: foal.name + " is the star of the closed line." });
          riskCard({ title: "Star foal", lead: `${foal.name} is the star of the closed line. The talent is real and the farm is talking about him.`, choices: [["Understood", () => {}, "gray"]] });
        } else {
          foal.health = clamp(foal.health - 15);
          foal.form = clamp(foal.form - 8);
          foal.price = horseValue(foal);
          S.log.push({ year: yearOf(), t: foal.name + " is a sickly foal from the closed line." });
          riskCard({ title: "Sickly foal", lead: `${foal.name} came out of the closed line with weak health. The vet bills are yours and the foal needs care.`, choices: [["Understood", () => {}, "gray"]] });
        }
      } else if (ev.k === "jockey" && rnd() < 0.35) {
        const old = ev.oldName || "Your old jockey";
        S.fame = clamp(nm(S.fame) - 2);
        if (S.career && S.career.active) S.career.rep = clamp(nm(S.career.rep, 20) - 4, 1, 100);
        S.log.push({ year: yearOf(), t: old + " beat the farm on another horse." });
        riskCard({ title: "Your old jockey beats you", lead: `${old} rode for another stable and beat your runner on race day. The crowd noticed.`, choices: [["Understood", () => {}, "gray"]] });
      } else if (ev.k === "jockey") {
        const horse = ownHorses().find((h) => !h.retired && nm(h.out) === 0);
        if (horse) horse.form = clamp(horse.form + 4);
      }
    }
    if (S.risk.length > 30) S.risk = S.risk.slice(-30);
  }

  function openCareer() {
    const S = ensure();
    patchCareers();
    if (!S.farm) {
      card({
        title: "Horse Trainer",
        lead: "You need a farm with at least stables before owners will send you horses.",
        choices: [["Buy a horse farm", () => openBuyFarm()], ["Back", backSpecial, "gray"]],
      });
      return;
    }
    const c = S.career;
    if (!c || !c.active) {
      const suspended = c && c.fired && nm(c.firedYear) === yearOf();
      card({
        tag: "Career",
        title: "Horse Trainer",
        lead: suspended
          ? "Your training license is suspended for the rest of the year after a run of bad results."
          : "Train horses for owners. You keep an annual fee and a share of every prize, and your reputation decides who comes to the farm.",
        rows: [["Farm", farmLevel().name], ["Reputation", c ? Math.round(nm(c.rep, 20)) : 20], ["Clients", clientHorses().length + " of " + maxClients(c ? c.rep : 20)]],
        choices: [["Start the career", () => { const out = startTrainer(); if (out) { note("Horse Trainer", "You are open for business.", () => openCareer()); } else note("Horse Trainer", err()); }], ["Back", backSpecial, "gray"]],
      });
      return;
    }
    if (!openScreen("HORSE TRAINER", backSpecial)) return;
    ensureOffers();
    const offers = Array.isArray(c.offers) ? c.offers : [];
    const clients = clientHorses();
    let html = `<div class="sec">Your stable</div>`;
    html += `<div class="row"><div class="t"><b>Reputation ${Math.round(nm(c.rep))} / 100</b><span>${c.starts} starts · ${c.wins} wins · ${c.top3} top-three · fees ${money(c.feeIncome)}</span></div></div>`;
    html += `<div class="row"><div class="t"><b>${clients.length} client${clients.length === 1 ? "" : "s"} of ${maxClients(c.rep)}</b><span>Better results bring better owners.</span></div></div>`;
    html += `<div class="sec">Clients</div>`;
    if (!clients.length) html += `<div class="row"><div class="t"><b>No clients yet</b><span>Accept an offer below.</span></div></div>`;
    for (const horse of clients) {
      const ct = horse.contract || {};
      html += `<div class="row" data-hf="client:${esc(horse.id)}"><img src="${ICON}" alt="" style="object-fit:contain"><div class="t"><b>${esc(horse.name)} · ${esc(ct.owner || "Owner")}</b><span>${esc(horseStatus(horse))} · fee ${money(ct.fee)} · ${Math.round(nm(ct.share) * 100)}% share · ${ct.years} year(s)</span></div>${chev()}</div>`;
    }
    html += `<div class="sec">Offers</div>`;
    if (!offers.length) html += `<div class="row"><div class="t"><b>No offers right now</b><span>Train your clients well and the phone will ring.</span></div></div>`;
    offers.forEach((horse, i) => {
      const ct = horse.contract || {};
      html += `<div class="row" data-hf="offer:${i}"><img src="${RACE_ICON}" alt="" style="object-fit:contain"><div class="t"><b>${esc(horse.name)} · ${esc(ct.owner)}</b><span>Quality ${Math.round((horse.spd + horse.sta) / 2)} · fee ${money(ct.fee)} · ${Math.round(nm(ct.share) * 100)}% of prizes · ${ct.years} year(s)</span></div>${chev()}</div>`;
    });
    html += `<div class="sec">Career</div>`;
    html += row("find", "emoji/1f4de.png", "Look for clients", "Ask around the track for new owners");
    html += row("farm", ICON, "Back to the farm", "Manage your own horses");
    html += row("quit", "emoji/1f6aa.png", "Quit the trainer career", "Send the client horses home");
    sList.innerHTML = html;
    const map = {
      find: () => { c.offers = []; ensureOffers(); note("Clients", c.offers.length ? "New owners are asking about the farm." : "No new offers right now.", () => openCareer()); },
      farm: openFarm,
      quit: () => card({ tag: "Career", title: "Quit the trainer career?", lead: "The client horses go back to their owners. Your reputation stays on record.", choices: [["Quit", () => { quitCareer(); openCareer(); }], ["Stay", () => {}, "gray"]] }),
    };
    clients.forEach((horse) => { map["client:" + horse.id] = () => openHorse(horse.id); });
    offers.forEach((horse, i) => {
      map["offer:" + i] = () => {
        const got = signOffer(i);
        if (got) note("Client signed", got.name + " is now in training at the farm.", () => openCareer());
        else note("Client offer", err());
      };
    });
    wire(map);
  }

  // ------------------------------------------------------------------ menu hooks
  function hookAssets() {
    if (typeof sList === "undefined" || !sList) return;
    if (typeof sTitle !== "undefined" && sTitle && sTitle.textContent !== "ASSETS") return;
    if (sList.querySelector && sList.querySelector("#hfFarmRow")) return;
    const S = ensure();
    const sub = S.farm
      ? farmLevel().name + " · " + S.horses.length + " horses · " + (S.career && S.career.active ? "trainer rep " + Math.round(nm(S.career.rep)) : "upkeep " + money(farmLevel().upkeep))
      : "Buy a farm, breed and race horses";
    const html = `<div class="row" id="hfFarmRow"><img src="${ICON}" alt="" style="object-fit:contain"><div class="t"><b>Horse Farm</b><span>${esc(sub)}</span></div>${chev()}</div>`;
    const anchor = sList.querySelector ? sList.querySelector("#assetBank") || sList.querySelector("#assetPay") : null;
    if (anchor && anchor.insertAdjacentHTML) anchor.insertAdjacentHTML("afterend", html);
    else if (sList.insertAdjacentHTML) sList.insertAdjacentHTML("afterbegin", '<div class="sec">Horse Farm</div>' + html);
    const el = (typeof document !== "undefined" && document.getElementById ? document.getElementById("hfFarmRow") : null) || (sList.querySelector ? sList.querySelector("#hfFarmRow") : null);
    if (el) el.onclick = () => { snd("choice"); openFarm(); };
  }

  function hookSpecial() {
    if (typeof sList === "undefined" || !sList) return;
    if (sList.querySelector && sList.querySelector("#hfTrainerRow")) return;
    const S = ensure();
    const sub = S.career && S.career.active
      ? "Reputation " + Math.round(nm(S.career.rep)) + " · " + clientHorses().length + " clients"
      : S.farm
        ? "Train horses for owners and take a share of the prizes"
        : "Buy a farm, train racehorses or work as a trainer";
    const html = `<div class="row sp-pack" id="hfTrainerRow"><img src="${RACE_ICON}" alt="" style="object-fit:contain"><div class="t"><b>Horse Trainer</b><span>${esc(sub)}</span></div>${chev()}</div>`;
    const first = sList.querySelector ? sList.querySelector(".sp-pack") : null;
    if (first && first.insertAdjacentHTML) first.insertAdjacentHTML("beforebegin", html);
    else if (sList.insertAdjacentHTML) sList.insertAdjacentHTML("beforeend", html);
    const el = (typeof document !== "undefined" && document.getElementById ? document.getElementById("hfTrainerRow") : null) || (sList.querySelector ? sList.querySelector("#hfTrainerRow") : null);
    if (el) el.onclick = () => { snd("choice"); openCareer(); };
  }

  // ------------------------------------------------------------------ extension
  function register(kind, obj) {
    const k = String(kind || "").toLowerCase();
    if (!obj || typeof obj !== "object") return false;
    if (/^(line|lines|breed|breeds)$/.test(k)) {
      if (!obj.id || !obj.name) return false;
      if (LINES.some((x) => x.id === obj.id)) return false;
      LINES.push(obj);
      return true;
    }
    if (/^(race|races)$/.test(k)) {
      if (!obj.id || !obj.name || !obj.level || !obj.dist) return false;
      if (RACES.some((x) => x.id === obj.id)) return false;
      RACES.push(obj);
      return true;
    }
    if (/^(trainer|trainers)$/.test(k)) {
      if (!obj.id || !obj.name) return false;
      if (TRAINERS.some((x) => x.id === obj.id)) return false;
      TRAINERS.push(obj);
      return true;
    }
    if (/^(jockey|jockeys)$/.test(k)) {
      if (!obj.name) return false;
      JOCKEYS.push(obj);
      return true;
    }
    if (/^(event|events)$/.test(k)) {
      if (!obj.id || typeof obj.run !== "function") return false;
      if (EVENTS.some((x) => x.id === obj.id)) return false;
      EVENTS.push(obj);
      return true;
    }
    return false;
  }

  // ------------------------------------------------------------------ boot
  function boot() {
    if (typeof state === "undefined" || typeof document === "undefined" || !document.getElementById) return setTimeout(boot, 120);
    if (typeof sList === "undefined" || !sList) return setTimeout(boot, 120);
    if (typeof jCard !== "function" || typeof notice !== "function") return setTimeout(boot, 120);
    if (!document.getElementById("ageBtn")) return setTimeout(boot, 120);
    ensure();
    patchCareers();
    const origAssets = window.openAssets;
    if (typeof origAssets === "function" && !origAssets.__horse) {
      const wrappedAssets = function () {
        const r = origAssets.apply(this, arguments);
        try { hookAssets(); } catch (e) { warn("assets hook", e); }
        return r;
      };
      wrappedAssets.__horse = true;
      window.openAssets = wrappedAssets;
    }
    const origSpecial = window.openSpecialCareers;
    if (typeof origSpecial === "function" && !origSpecial.__horse) {
      const wrappedSpecial = function () {
        const r = origSpecial.apply(this, arguments);
        try { hookSpecial(); } catch (e) { warn("special hook", e); }
        return r;
      };
      wrappedSpecial.__horse = true;
      window.openSpecialCareers = wrappedSpecial;
      try { openSpecialCareers = wrappedSpecial; } catch (e) {}
    }
    const ageBtn = document.getElementById("ageBtn");
    if (ageBtn && ageBtn.addEventListener) {
      ageBtn.addEventListener("click", () => setTimeout(() => {
        try { tick(); } catch (e) { warn("year tick", e); }
      }, 900));
    }
    setTimeout(patchCareers, 500);
    try { console.log("[horse] loaded"); } catch (e) {}
  }

  window.FL_JOBLINE = window.FL_JOBLINE || [];
  window.FL_JOBLINE.push(function () {
    try {
      if (state.horse && state.horse.career && state.horse.career.active) return ["pets/horse3c.png", "Horse Trainer"];
    } catch {}
    return null;
  });
  window.FL_HORSE = {
    version: 1,
    LINES,
    BREEDS: LINES,
    RACES,
    TRAINERS,
    JOCKEYS,
    EVENTS,
    PLANS,
    FARM_LEVELS,
    STRATEGIES,
    TACTICS,
    LEVELS,
    register,
    ensure,
    state: ensure,
    farm: farmLevel,
    capacity,
    stableCount,
    horses: () => ensure().horses,
    ownHorses,
    clientHorses,
    createHorse,
    addHorse,
    market,
    buyFarm,
    upgradeFarm,
    farmValue,
    buyHorse,
    buyFoal,
    sellHorse,
    renameHorse,
    setPlan,
    breed,
    tick,
    hireTrainer,
    fireTrainer,
    hireJockey,
    fireJockey,
    riskMenu,
    race,
    simRace,
    prizeFor,
    horseValue,
    raceBlock,
    calendar: () => RACES,
    startTrainer,
    quitCareer,
    signOffer,
    fireClient,
    ensureOffers,
    careerYear,
    bestRaceFor,
    fireEvent,
    eventNow: (id) => fireEvent(id, true),
    yearEvents,
    open: () => (ensure().farm ? openFarm() : openBuyFarm()),
    openFarm,
    openCareer,
    openRaces,
    openHorse,
    openAssets: hookAssets,
    openSpecial: hookSpecial,
  };

  boot();
})();
