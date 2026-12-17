/* [mod] Zookeeper career for NaBlooLife (local mod).
 *
 * Occupation -> Special Careers -> Zookeeper. Volunteer -> Junior Keeper -> Zone Keeper (savanna, jungle,
 * aquarium, arctic, aviary) -> Head Keeper -> Zoo Director. It is a real job (state.job.zoo): the game pays
 * the salary, taxes it and raises it every year.
 *
 *  - Every animal has a name, species, happiness and health. Each year you get a few care actions (feed,
 *    clean, health checks, bond), shows (penguins, dolphins, birds) and breeding programs (a baby can go viral).
 *  - Events with decisions: an escape, a bite (dangerous animals pay more), a child in the gorilla enclosure,
 *    activists, a welfare inspection, an animal that dies, a donor gala, disease, a heat wave.
 *  - Dark side: sell a cub out the back door (trafficking), run a private big-cat collection (a "Tiger King" story
 *    with a FICTIONAL rival, no real people), and, as director, cut the budget while the animals pay for it.
 *  - Connections: exotic pets at home, fame when a baby goes viral, and your own safari park as a business.
 *
 * State: state.zoo (JSON only). API: FL_ZOO.open(), FL_ZOO.state(), FL_ZOO.tick(), FL_ZOO.eventNow(id).
 */
(() => {
  "use strict";
  if (window.FL_ZOO) return;

  // ------------------------------------------------------------------ helpers
  const rnd = Math.random;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const ch = (p) => rnd() < p;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ifx = () => (typeof window.inflFx === "function" ? window.inflFx() : 1);
  const price = (n) => Math.max(1, Math.round((typeof localPrice === "function" ? localPrice(n) : n) * ifx()));
  const money = (n) => (typeof usd === "function" ? usd(Math.round(n)) : "$" + Math.round(n).toLocaleString("en-US"));
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const snd = (n) => {
    try {
      typeof play === "function" && play(n);
    } catch {}
  };
  const warn = (w, e) => console.warn("[zoo] " + w, e);
  const sayIt = (s) => {
    try {
      typeof say === "function" && say(s);
    } catch {}
  };
  const stat = (k, d) => {
    if (!state.stats) return;
    state.stats[k] = cl((Number(state.stats[k]) || 0) + d);
  };
  const render = () => {
    try {
      renderStats();
    } catch {}
  };
  const addMoney = (n) => {
    state.money = Math.max(0, (Number(state.money) || 0) + n);
    render();
  };
  const era1800 = () => {
    try {
      return typeof isOldEra === "function" && isOldEra();
    } catch {
      return false;
    }
  };
  const card = (o) => {
    const run = () => {
      try {
        jCard({ tag: FL_I18N.L("HOUSING_CARS_ZOO"), ...o });
      } catch (e) {
        warn("card", e);
      }
    };
    typeof queuePopup === "function" ? queuePopup(run) : setTimeout(run, 300);
  };
  const now = (o) => {
    try {
      jCard({ tag: FL_I18N.L("HOUSING_CARS_ZOO"), ...o });
    } catch (e) {
      warn("now", e);
    }
  };
  const note = (title, text, cb) => notice(title, text, cb || null, true);

  // ------------------------------------------------------------------ data
  const ZONES = {
    savanna: { n: FL_I18N.L("ZOO_SAVANNA"), hex: "1f981" },
    jungle: { n: FL_I18N.L("ZOO_JUNGLE"), hex: "1f98d" },
    aquarium: { n: FL_I18N.L("KID_EVENTS_AQUARIUM"), hex: "1f9ad" },
    arctic: { n: FL_I18N.L("ZOO_ARCTIC"), hex: "1f43b" },
    aviary: { n: FL_I18N.L("ZOO_AVIARY"), hex: "1f989" },
    forest: { n: FL_I18N.L("AVATAR_AND_FOREST"), hex: "1f43b" },
    reptiles: { n: L("ZOO_REPTILE_HOUSE"), hex: "1f40d" },
  };
  // hex = emoji file in the game's assets (null = none). Species whose id is in CUSTOM use zoo/<id>.png
  // (cut from the animal grids with _art-src/split_grid.py).
  const CUSTOM = new Set(["lion", "elephant", "giraffe", "zebra", "rhino", "hippo", "cheetah", "hyena", "gorilla", "tiger", "polarbear", "penguin", "seal", "walrus", "arcticwolf", "arcticfox", "reindeer", "snowleopard", "brownbear", "blackbear", "panda", "sunbear", "slothbear", "spectacledbear", "grizzly", "kodiak", "cinnamonbear", "russetbear", "americanbear", "bananapython", "blackrat", "bluekrait", "forestcobra", "greensnake", "milksnake", "snake", "cobra", "coralsnake", "rattlesnake", "greenpython", "hornedviper", "dolphin", "shark", "parrot", "flamingo", "monkey", "kangaroo", "owl", "lizard"]);
  const SP = {
    lion: { n: FL_I18N.L("PETS_LION"), z: "savanna", d: 3, hex: "1f981", v: 45000, viral: 0.15 },
    zebra: { n: FL_I18N.L("PETS_ZEBRA"), z: "savanna", d: 1, hex: "1f993", v: 12000, viral: 0.1 },
    giraffe: { n: FL_I18N.L("ZOO_GIRAFFE"), z: "savanna", d: 1, hex: null, v: 30000, viral: 0.2 },
    elephant: { n: FL_I18N.L("ZOO_ELEPHANT"), z: "savanna", d: 2, hex: null, v: 90000, viral: 0.3, life: 40 },
    rhino: { n: FL_I18N.L("ZOO_RHINOCEROS"), z: "savanna", d: 2, hex: null, v: 70000, viral: 0.25, life: 35 },
    hippo: { n: FL_I18N.L("ZOO_HIPPOPOTAMUS"), z: "savanna", d: 3, hex: null, v: 50000, viral: 0.2, life: 35 },
    cheetah: { n: FL_I18N.L("MENUS_AND_CHEETAH"), z: "savanna", d: 2, hex: null, v: 55000, viral: 0.3 },
    hyena: { n: L("ZOO_SPOTTED_HYENA"), z: "savanna", d: 2, hex: null, v: 8000, viral: 0.1 },
    kangaroo: { n: FL_I18N.L("VAMPIRE_KANGAROO"), z: "savanna", d: 1, hex: "1f998", v: 9000, viral: 0.15 },
    gorilla: { n: FL_I18N.L("PETS_GORILLA"), z: "jungle", d: 3, hex: "1f98d", v: 80000, viral: 0.25, life: 35 },
    monkey: { n: FL_I18N.L("ZOO_MONKEY"), z: "jungle", d: 1, hex: "1f412", v: 6000, viral: 0.15, pet: true },
    tiger: { n: FL_I18N.L("ZOO_TIGER"), z: "jungle", d: 3, hex: null, v: 70000, viral: 0.3 },
    seal: { n: FL_I18N.L("ZOO_SEAL"), z: "aquarium", d: 0, hex: "1f9ad", v: 15000, viral: 0.2, show: true },
    dolphin: { n: FL_I18N.L("ZOO_DOLPHIN"), z: "aquarium", d: 0, hex: null, v: 60000, viral: 0.25, show: true, life: 30 },
    shark: { n: FL_I18N.L("ZOO_SHARK"), z: "aquarium", d: 3, hex: "1f988", v: 20000, viral: 0.05 },
    penguin: { n: FL_I18N.L("VAMPIRE_PENGUIN"), z: "arctic", d: 0, hex: null, v: 8000, viral: 0.35, show: true },
    polarbear: { n: L("ZOO_POLAR_BEAR"), z: "arctic", d: 3, hex: "1f43b", v: 60000, viral: 0.35 },
    walrus: { n: FL_I18N.L("ZOO_WALRUS"), z: "arctic", d: 2, hex: null, v: 35000, viral: 0.3 },
    arcticwolf: { n: L("ZOO_ARCTIC_WOLF"), z: "arctic", d: 2, hex: null, v: 22000, viral: 0.2 },
    arcticfox: { n: L("ZOO_ARCTIC_FOX"), z: "arctic", d: 0, hex: null, v: 7000, viral: 0.35 },
    reindeer: { n: FL_I18N.L("MENUS_AND_REINDEER"), z: "arctic", d: 0, hex: null, v: 6000, viral: 0.15 },
    snowleopard: { n: L("ZOO_SNOW_LEOPARD"), z: "arctic", d: 2, hex: null, v: 85000, viral: 0.35 },
    parrot: { n: FL_I18N.L("PETS_MACAW"), z: "aviary", d: 0, hex: null, v: 3000, viral: 0.1, show: true, pet: true },
    owl: { n: FL_I18N.L("FERTILITY_AND_OWL"), z: "aviary", d: 0, hex: "1f989", v: 1500, viral: 0.1, show: true, pet: true },
    flamingo: { n: FL_I18N.L("ZOO_FLAMINGO"), z: "aviary", d: 0, hex: null, v: 2500, viral: 0.1 },
    panda: { n: L("ZOO_GIANT_PANDA"), z: "forest", d: 1, hex: "1f43c", v: 250000, viral: 0.6 },
    brownbear: { n: L("ZOO_BROWN_BEAR"), z: "forest", d: 3, hex: "1f43b", v: 25000, viral: 0.2 },
    blackbear: { n: L("ZOO_BLACK_BEAR"), z: "forest", d: 2, hex: "1f43b", v: 15000, viral: 0.2 },
    sunbear: { n: L("ZOO_SUN_BEAR"), z: "forest", d: 2, hex: "1f43b", v: 30000, viral: 0.3 },
    slothbear: { n: L("ZOO_SLOTH_BEAR"), z: "forest", d: 2, hex: "1f43b", v: 28000, viral: 0.2 },
    spectacledbear: { n: L("ZOO_SPECTACLED_BEAR"), z: "forest", d: 2, hex: "1f43b", v: 45000, viral: 0.3 },
    snake: { n: L("ZOO_BALL_PYTHON"), z: "reptiles", d: 1, hex: "1f40d", v: 2500, viral: 0.05, pet: true },
    cobra: { n: L("ZOO_KING_COBRA"), z: "reptiles", d: 3, hex: "1f40d", v: 6000, viral: 0.1 },
    coralsnake: { n: L("ZOO_CORAL_SNAKE"), z: "reptiles", d: 2, hex: "1f40d", v: 800, viral: 0.05 },
    rattlesnake: { n: FL_I18N.L("ERA_ACTIVITIES_RATTLESNAKE"), z: "reptiles", d: 2, hex: "1f40d", v: 1500, viral: 0.05 },
    greenpython: { n: L("ZOO_GREEN_TREE_PYTHON"), z: "reptiles", d: 1, hex: "1f40d", v: 5000, viral: 0.1, pet: true },
    hornedviper: { n: L("ZOO_HORNED_VIPER"), z: "reptiles", d: 2, hex: "1f40d", v: 1200, viral: 0.05 },
    grizzly: { n: L("ZOO_GRIZZLY_BEAR"), z: "forest", d: 3, hex: null, v: 30000, viral: 0.2, file: "bear-grey" },
    kodiak: { n: L("ZOO_KODIAK_BEAR"), z: "forest", d: 3, hex: null, v: 42000, viral: 0.3, file: "bear-kodiak" },
    cinnamonbear: { n: L("ZOO_CINNAMON_BEAR"), z: "forest", d: 2, hex: null, v: 18000, viral: 0.25, file: "bear-cinnamon" },
    russetbear: { n: L("ZOO_RUSSET_BEAR"), z: "forest", d: 2, hex: null, v: 20000, viral: 0.2, file: "bear-russet" },
    americanbear: { n: L("ZOO_AMERICAN_BEAR"), z: "forest", d: 2, hex: null, v: 16000, viral: 0.2, file: "bear-american" },
    bananapython: { n: L("ZOO_BANANA_BALL_PYTHON"), z: "reptiles", d: 1, hex: null, v: 4500, viral: 0.1, pet: true, file: "snake-banana" },
    blackrat: { n: L("ZOO_BLACK_RAT_SNAKE"), z: "reptiles", d: 1, hex: null, v: 900, viral: 0.05, pet: true, file: "snake-black" },
    bluekrait: { n: L("ZOO_BLUE_KRAIT"), z: "reptiles", d: 3, hex: null, v: 2800, viral: 0.1, file: "snake-blue-krait" },
    forestcobra: { n: L("ZOO_FOREST_COBRA"), z: "reptiles", d: 3, hex: null, v: 5000, viral: 0.1, file: "snake-forest-cobra" },
    greensnake: { n: L("ZOO_GREEN_SNAKE"), z: "reptiles", d: 0, hex: null, v: 600, viral: 0.05, pet: true, file: "snake-green" },
    milksnake: { n: L("ZOO_MILK_SNAKE"), z: "reptiles", d: 1, hex: null, v: 1100, viral: 0.05, pet: true, file: "snake-milk" },
    lizard: { n: FL_I18N.L("ZOO_IGUANA"), z: "reptiles", d: 1, hex: "1f98e", v: 2000, viral: 0.05, pet: true },
  };
  const bySpZone = (zn) => Object.keys(SP).filter((k) => SP[k].z === zn);
  const iconUrl = (sp) => (CUSTOM.has(sp) ? `zoo/${(SP[sp] && SP[sp].file) || sp}.png` : SP[sp] && SP[sp].hex ? `emoji/${SP[sp].hex}.png` : "emoji/1f43e.png");
  const NAMES = [FL_I18N.L("22B_NIGHTLIFE_NALA"), FL_I18N.L("ZOO_KIBO"), FL_I18N.L("ZOO_ZURI"), FL_I18N.L("22B_NIGHTLIFE_MILO"), FL_I18N.L("22B_NIGHTLIFE_PIP"), FL_I18N.L("22B_NIGHTLIFE_BRUNO"), FL_I18N.L("22B_NIGHTLIFE_LUNA"), FL_I18N.L("22B_NIGHTLIFE_ROCKY"), FL_I18N.L("ACCOUNT_MARKET_COCO"), FL_I18N.L("LAW_CAREER_MAYA"), FL_I18N.L("ZOO_TANGO"), FL_I18N.L("ZOO_OSCAR"), FL_I18N.L("MARKET_HORSES_DAISY"), FL_I18N.L("22B_NIGHTLIFE_ZIGGY"), FL_I18N.L("ACCOUNT_MARKET_ATLAS"), FL_I18N.L("ACCOUNT_MARKET_ECHO"), FL_I18N.L("BUSINESSES_AND_WILLOW"), FL_I18N.L("22B_NIGHTLIFE_BANDIT"), FL_I18N.L("MARKET_HORSES_PEPPER"), FL_I18N.L("ZOO_JUNO"), FL_I18N.L("22B_NIGHTLIFE_SASHA"), FL_I18N.L("ZOO_TUCK"), FL_I18N.L("ZOO_MANGO"), FL_I18N.L("JEWELRY_PEARL"), FL_I18N.L("ZOO_REMY"), FL_I18N.L("CRIME_AND_BISCUIT"), FL_I18N.L("FAMILY_TREE_CLOVER"), FL_I18N.L("SPECIAL_LIFE_ONYX"), FL_I18N.L("MAFIA_FIONA"), FL_I18N.L("HOUSING_CARS_GUS")];
  const RANKS = [
    { t: FL_I18N.L("MILEV_GREENBERETS_VOLUNTEER"), pay: 0 },
    { t: L("ZOO_JUNIOR_KEEPER"), pay: 28000, yrs: 1, perf: 50 },
    { t: L("ZOO_ZONE_KEEPER"), pay: 42000, yrs: 2, perf: 60 },
    { t: L("ZOO_HEAD_KEEPER"), pay: 62000, yrs: 3, perf: 68 },
    { t: L("ZOO_ZOO_DIRECTOR"), pay: 95000, yrs: 4, perf: 75, age: 28 },
  ];

  // ------------------------------------------------------------------ state
  const Z = () => {
    if (!state.zoo || typeof state.zoo !== "object") state.zoo = {};
    const z = state.zoo;
    if (z.on == null) z.on = false;
    if (z.rank == null) z.rank = 0;
    if (!Array.isArray(z.animals)) z.animals = [];
    if (!Array.isArray(z.home)) z.home = [];
    if (!z.breeding || typeof z.breeding !== "object") z.breeding = {};
    if (z.yrs == null) z.yrs = 0;
    if (z.perf == null) z.perf = 55;
    if (z.rep == null) z.rep = 40;
    if (z.fame == null) z.fame = 0;
    if (z.heat == null) z.heat = 0;
    if (z.care == null) z.care = 0;
    if (z.left == null) z.left = 4;
    if (z.seq == null) z.seq = 0;
    if (!z.budget) z.budget = "normal";
    if (z.last == null) z.last = -1;
    if (!z.ev) z.ev = {};
    if (z.traffic == null) z.traffic = 0;
    return z;
  };
  const scopeZones = () => (Z().rank >= 3 ? Object.keys(ZONES) : [Z().zone || "savanna"]);
  const mine = () => Z().animals.filter((a) => scopeZones().includes(SP[a.sp].z));
  const avg = (arr, k) => (arr.length ? arr.reduce((s, a) => s + a[k], 0) / arr.length : 60);
  const spName = (a) => SP[a.sp].n.toLowerCase();

  function uniqueName() {
    const used = new Set(Z().animals.map((a) => a.name));
    const free = NAMES.filter((n) => !used.has(n));
    return free.length ? pick(free) : pick(NAMES) + ri(2, 9);
  }
  function mkAnimal(sp, baby) {
    const z = Z();
    return { id: ++z.seq, name: uniqueName(), sp, hap: ri(55, 85), hea: ri(62, 92), age: baby ? 0 : ri(2, 9), baby: !!baby, sick: false, bond: 0 };
  }
  function seedZoo() {
    const z = Z();
    z.animals = [];
    Object.keys(ZONES).forEach((zn) => {
      const list = bySpZone(zn).sort(() => rnd() - 0.5).slice(0, 3);
      list.forEach((sp, i) => {
        z.animals.push(mkAnimal(sp, false));
        if (i === 0 || ch(0.5)) z.animals.push(mkAnimal(sp, false));
      });
    });
  }

  // ------------------------------------------------------------------ job
  function dangerBonus() {
    return mine().some((a) => SP[a.sp].d >= 3) ? 1.15 : 1;
  }
  function syncJob(promoted) {
    const z = Z();
    if (!z.on) return;
    const r = RANKS[z.rank];
    const prev = state.job && state.job.zoo ? state.job : null;
    const pay = promoted || !prev ? (r.pay ? Math.round(price(r.pay) * dangerBonus()) : 0) : prev.pay;
    state.job = { t: r.t, c: FL_I18N.L("HOUSING_CARS_ZOO"), emp: z.name || L("ZOO_CITY_ZOO"), pay, icon: iconUrl("lion"), zoo: true, perf: z.perf, yrs: z.yrs };
    render();
  }
  function endJob(why) {
    const z = Z();
    z.on = false;
    if (state.job && state.job.zoo) state.job = null;
    z.ended = why;
    render();
  }

  // ------------------------------------------------------------------ yearly tick
  function ownerTick() {
    if (era1800() || state.dead) return;
    const z = Z();
    if (!z.biz || state.prison) return;
    const ev = [];
    bizYear(ev);
    ev.forEach((f) => {
      try {
        f();
      } catch (e) {
        warn("owner", e);
      }
    });
  }
  function tick() {
    if (era1800()) return;
    const z = Z();
    if (state.dead) return;
    if (!z.on) return ownerTick();
    if (z.last === state.age) return;
    z.last = state.age;
    if (state.prison) return;
    z.yrs++;
    const care = z.care;
    const careLevel = care >= 6 ? "good" : care >= 3 ? "ok" : "poor";
    const scope = scopeZones();
    const ev = [];
    // animals
    z.animals.forEach((a) => {
      const own = scope.includes(SP[a.sp].z);
      let dh = own ? (careLevel === "good" ? 4 : careLevel === "ok" ? 0 : -7) : ri(-3, 2);
      let dl = own ? (careLevel === "good" ? 3 : careLevel === "ok" ? 0 : -5) : ri(-3, 2);
      if (z.rank === 4 || (z.biz && !own)) {
        const b = z.budget === "cut" ? [-ri(5, 9), -ri(4, 8)] : z.budget === "good" ? [ri(2, 4), ri(2, 4)] : [0, 0];
        dh += b[0];
        dl += b[1];
      }
      a.hap = cl(a.hap + dh);
      a.hea = cl(a.hea + dl);
      a.age++;
      if (a.age >= 2) a.baby = false;
      if (a.hea < 50 && ch(0.2)) a.sick = true;
      if (a.sick && ch(0.35)) a.hea = cl(a.hea - ri(6, 14));
    });
    // breeding programs resolve
    for (const sp of Object.keys(z.breeding)) {
      if (z.breeding[sp] >= state.age) continue;
      delete z.breeding[sp];
      const pair = z.animals.filter((a) => a.sp === sp && !a.baby);
      const happy = avg(pair, "hap");
      if (pair.length >= 2 && ch(cl(0.35 + happy / 160, 0.3, 0.85))) {
        const baby = mkAnimal(sp, true);
        z.animals.push(baby);
        ev.push(() => birth(baby));
      } else ev.push(() => card({ iconSrc: iconUrl(sp), title: L("ZOO_NO_BABY_THIS_YEAR"), lead: L("ZOO_THE_PAIR_DID_NOT_CONCEIVE", { TO_LOWER_CASE: SP[sp].n.toLowerCase() }), ok: () => {} }));
    }
    // deaths
    z.animals.filter((a) => a.hea <= 3 || (a.age >= (SP[a.sp].life || 18) && ch(0.35))).forEach((a) => ev.push(() => animalDies(a)));
    // reputation, performance
    const ah = avg(mine(), "hap");
    const ahe = avg(mine(), "hea");
    z.perf = cl(z.perf + (careLevel === "good" ? 6 : careLevel === "ok" ? 1 : -9) + Math.round((ah + ahe - 120) / 20));
    z.rep = cl(z.rep + (careLevel === "good" ? 3 : careLevel === "poor" ? -4 : 0) + Math.round((avg(z.animals, "hap") - 60) / 15));
    z.fame = Math.max(0, z.fame - 4);
    z.heat = Math.max(0, z.heat - 5);
    z.care = 0;
    z.left = z.rank >= 3 ? 5 : 4;
    stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), careLevel === "good" ? 1 : careLevel === "poor" ? -2 : 0);
    // rank-specific money
    if (z.rank === 4) {
      const prof = Math.round(price(40000) * (z.rep / 50) * (z.budget === "cut" ? 1.9 : z.budget === "good" ? 0.4 : 1));
      addMoney(prof);
      if (z.budget === "cut") z.rep = cl(z.rep - 2);
    }
    bizYear(ev);
    privYear(ev);
    homeYear(ev);
    // firing, promotion
    if (z.perf < 20 && z.rank > 0) {
      sayIt(L("ZOO_I_WAS_LET_GO_FROM"));
      endJob("fired");
      card({ iconSrc: iconUrl("lion"), title: L("DRIFT_LET_GO"), lead: L("ZOO_THE_ZOO_LET_YOU_GO"), ok: () => {} });
      return;
    }
    syncJob(false);
    const nxt = RANKS[z.rank + 1];
    if (nxt && z.yrs - (z.rankYr || 0) >= nxt.yrs && z.perf >= nxt.perf && (!nxt.age || state.age >= nxt.age)) ev.unshift(() => promotion());
    // random events (1-2)
    const n = ch(0.55) ? 1 : 0;
    for (let i = 0; i < n + (ch(0.2) ? 1 : 0); i++) {
      const e = pickEvent();
      if (e) ev.push(e);
    }
    ev.forEach((f) => {
      try {
        f();
      } catch (e) {
        warn("event", e);
      }
    });
    if (z.rank === 4 && z.budget === "cut" && ch(0.3)) setTimeout(() => EVENTS.activists.run(), 200);
  }

  function promotion() {
    const z = Z();
    const nxt = RANKS[z.rank + 1];
    if (!nxt) return;
    const go = (zone) => {
      z.rank++;
      z.rankYr = z.yrs;
      if (zone) z.zone = zone;
      z.perf = Math.max(z.perf, 55);
      syncJob(true);
      sayIt(L("ZOO_I_WAS_PROMOTED_TO_AT", { T: RANKS[z.rank].t }));
      snd("achievement");
      note(FL_I18N.L("MY_JOB_PROMOTED"), L("ZOO_YOU_ARE_NOW", { T: RANKS[z.rank].t, VALUE: z.rank === 4 ? FL_I18N.L("ZOO_YOU_RUN_THE_ZOO_BUDGET") : "" }));
    };
    const choices = nxt.t === "Zone Keeper" ? Object.keys(ZONES).map((k) => [L("ZOO_TAKE_THE", { N: ZONES[k].n }), () => go(k)]) : [[L("ZOO_ACCEPT_THE_PROMOTION"), () => go(null)]];
    choices.push([L("ACCOUNT_MARKET_NOT_YET"), () => {}]);
    card({ iconSrc: iconUrl("lion"), title: FL_I18N.L("ZOO_PROMOTION", { T: nxt.t }), lead: L("ZOO_YOUR_WORK_HAS_BEEN_NOTICED", { T: nxt.t, VALUE: nxt.t === "Zone Keeper" ? L("ZOO_PICK_THE_ZONE_YOU_WILL") : "." }), rows: [[L("LAW_CAREER_NEW_SALARY"), money(Math.round(price(nxt.pay)))]], choices });
  }

  // ------------------------------------------------------------------ births, deaths
  function birth(a) {
    const z = Z();
    const sp = SP[a.sp];
    const viral = ch(sp.viral);
    if (viral) {
      z.fame = cl(z.fame + ri(15, 30));
      z.rep = cl(z.rep + ri(6, 12));
      const bonus = price(ri(4000, 20000));
      addMoney(bonus);
      sayIt(L("ZOO_A_BABY_NAMED_WAS_BORN", { TO_LOWER_CASE: sp.n.toLowerCase(), NAME: a.name }));
    } else sayIt(L("ZOO_A_BABY_NAMED_WAS_BORN_2", { TO_LOWER_CASE: sp.n.toLowerCase(), NAME: a.name }));
    stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), 6);
    card({
      iconSrc: iconUrl(a.sp),
      title: viral ? L("ZOO_WENT_VIRAL", { NAME: a.name }) : L("ZOO_A_BABY_IS_BORN"),
      lead: viral ? L("ZOO_A_BABY_WAS_BORN_AT", { TO_LOWER_CASE: sp.n.toLowerCase(), NAME: a.name }) : L("ZOO_A_BABY_NAMED_WAS_BORN_3", { TO_LOWER_CASE: sp.n.toLowerCase(), NAME: a.name }),
      rows: viral ? [[FL_I18N.L("SETUP_AND_FAME"), `+ (now ${Math.round(Z().fame)}%)`], [L("ZOO_ZOO_REPUTATION"), `${Math.round(Z().rep)}%`]] : [],
      ok: () => {},
    });
  }
  function animalDies(a) {
    const z = Z();
    z.animals = z.animals.filter((x) => x !== a);
    stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), -6);
    sayIt(L("ZOO_THE_DIED", { NAME: a.name, SP_NAME: spName(a) }));
    card({
      iconSrc: iconUrl(a.sp),
      title: L("ZOO_HAS_DIED", { NAME: a.name }),
      lead: L("ZOO_THE_YOU_LOOKED_AFTER_HAS", { NAME: a.name, SP_NAME: spName(a), VALUE: a.sick ? FL_I18N.L("ZOO_AFTER_A_LONG_ILLNESS") : a.age >= (SP[a.sp].life || 18) ? FL_I18N.L("ZOO_OF_OLD_AGE_2") : "" }),
      choices: [
        [L("ZOO_HOLD_A_SMALL_MEMORIAL_FOR"), () => {
          stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), 3);
          z.rep = cl(z.rep + 2);
        }],
        [L("COWORKER_EVENTS_KEEP_WORKING"), () => {}],
      ],
    });
  }

  // ------------------------------------------------------------------ events
  const hasDanger = (d) => Z().animals.some((a) => SP[a.sp].d >= d);
  const EVENTS = {
    escape: {
      w: () => (Z().animals.length ? 3 : 0),
      run: () => {
        const a = pick(Z().animals);
        const d = SP[a.sp].d;
        card({
          iconSrc: iconUrl(a.sp),
          title: L("ZOO_IS_LOOSE", { NAME: a.name }),
          lead: L("ZOO_SOMEONE_LEFT_A_GATE_UNLATCHED", { NAME: a.name, SP_NAME: spName(a) }),
          choices: [
            [L("ZOO_TRACK_IT_DOWN_AND_SEDATE"), () => {
              if (ch(cl(0.82 - d * 0.14, 0.3, 0.9))) {
                Z().perf = cl(Z().perf + 5);
                stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), 3);
                note(FL_I18N.L("MY_JOB_CAUGHT"), L("ZOO_YOU_GET_CLOSE_DART_AND", { NAME: a.name }));
              } else {
                stat(FL_I18N.L("KID_EVENTS_HEALTH"), -ri(8, 20));
                a.hap = cl(a.hap - 12);
                Z().rep = cl(Z().rep - 4);
                note(L("JEWEL_ROBBERY_IT_WENT_WRONG"), L("ZOO_PANICKED_YOU_WERE_HURT_AND", { NAME: a.name }));
              }
            }],
            [L("ZOO_CALL_THE_RESPONSE_TEAM_AND"), () => {
              Z().rep = cl(Z().rep - 1);
              if (ch(0.92)) note(FL_I18N.L("BIZEMPIRE_CONTAINED"), L("ZOO_THE_RESPONSE_TEAM_ARRIVES_WITHIN"));
              else {
                a.hea = cl(a.hea - 10);
                note(FL_I18N.L("DRIFT_MESSY"), L("ZOO_IT_TAKES_HOURS_AND_THE"));
              }
            }],
            [L("ZOO_LURE_IT_BACK_WITH_FOOD"), () => {
              if (ch(d <= 1 ? 0.85 : 0.3)) {
                a.hap = cl(a.hap + 4);
                note(L("NBA_IT_WORKED"), L("ZOO_FOLLOWS_THE_FOOD_BUCKET_BACK", { NAME: a.name }));
              } else {
                stat(FL_I18N.L("KID_EVENTS_HEALTH"), -ri(6, 16));
                Z().rep = cl(Z().rep - 3);
                note(L("CRIME_AND_BAD_IDEA"), L("ZOO_WAS_NOT_INTERESTED_IN_FOOD", { NAME: a.name }));
              }
            }],
          ],
        });
      },
    },
    bite: {
      w: () => (mine().some((a) => SP[a.sp].d >= 1) ? 2 : 0),
      run: () => {
        const a = pick(mine().filter((x) => SP[x.sp].d >= 1));
        card({
          iconSrc: iconUrl(a.sp),
          title: FL_I18N.L("ZOO_BITTEN"),
          lead: L("ZOO_YOU_MOVED_A_LITTLE_TOO", { NAME: a.name, SP_NAME: spName(a) }),
          choices: [
            [L("ZOO_REPORT_IT_AND_GET_TREATED"), () => {
              stat(FL_I18N.L("KID_EVENTS_HEALTH"), -ri(4, 10 + SP[a.sp].d * 6));
              Z().perf = cl(Z().perf + 1);
              note(FL_I18N.L("ZOO_TREATED"), L("ZOO_CLEANED_STITCHED_AND_A_SHOT"));
            }],
            [L("ZOO_HIDE_IT_AND_KEEP_WORKING"), () => {
              if (ch(0.3)) {
                stat(FL_I18N.L("KID_EVENTS_HEALTH"), -ri(14, 28));
                note(FL_I18N.L("ZOO_INFECTED"), L("ZOO_THE_WOUND_GOT_INFECTED_YOU"));
              } else stat(FL_I18N.L("KID_EVENTS_HEALTH"), -ri(3, 8));
            }],
          ],
        });
      },
    },
    kid: {
      w: () => (Z().animals.some((a) => a.sp === "gorilla") && Z().rank >= 1 ? 2 : 0),
      run: () => {
        const g = Z().animals.find((a) => a.sp === "gorilla");
        card({
          iconSrc: iconUrl("gorilla"),
          title: L("ZOO_A_CHILD_IN_THE_ENCLOSURE"),
          lead: L("ZOO_A_LITTLE_BOY_SLIPPED_THROUGH", { NAME: g.name, ROUND: Math.round(g.age) }),
          choices: [
            [L("ZOO_GO_IN_AND_GET_THE"), () => {
              if (ch(0.55)) {
                stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), 6);
                Z().fame = cl(Z().fame + 18);
                Z().rep = cl(Z().rep + 6);
                note(L("ZOO_YOU_GOT_HIM_OUT"), L("ZOO_YOU_TALK_DOWN_AND_CARRY", { NAME: g.name }));
              } else {
                stat(FL_I18N.L("KID_EVENTS_HEALTH"), -ri(25, 45));
                Z().rep = cl(Z().rep - 5);
                note(FL_I18N.L("ZOO_HURT"), L("ZOO_REACTED_TO_THE_CHAOS_YOU", { NAME: g.name }));
              }
            }],
            [L("ZOO_CALL_THE_SEDATION_TEAM"), () => {
              if (ch(0.62)) {
                g.hap = cl(g.hap - 10);
                Z().rep = cl(Z().rep + 3);
                note(FL_I18N.L("ZOO_SEDATED"), L("ZOO_THE_TEAM_DARTS_AND_THE", { NAME: g.name }));
              } else {
                Z().rep = cl(Z().rep - 5);
                stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), -4);
                note(L("ZOO_TOO_SLOW"), L("ZOO_THE_DART_TAKES_TOO_LONG", { NAME: g.name }));
              }
            }],
            [L("ZOO_ORDER_THE_GORILLA_SHOT"), () => {
              Z().animals = Z().animals.filter((x) => x !== g);
              stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), -10);
              Z().rep = cl(Z().rep - ri(8, 18));
              Z().fame = cl(Z().fame + 20);
              sayIt(L("ZOO_WAS_SHOT_TO_SAVE_A", { NAME: g.name }));
              note(L("ZOO_A_DECISION_YOU_CANNOT_TAKE"), L("ZOO_WAS_KILLED_THE_BOY_IS", { NAME: g.name }));
            }],
          ],
        });
      },
    },
    activists: {
      w: () => (Z().rep < 70 || hasDanger(3) ? 2 : 0),
      run: () => {
        card({
          iconSrc: "emoji/1f4e3.png",
          title: L("ZOO_PROTEST_AT_THE_GATE"),
          lead: L("ZOO_ANIMAL_RIGHTS_ACTIVISTS_ARE_BLOCKING"),
          choices: [
            [L("ZOO_MEET_THEM_AND_HEAR_THEM"), () => {
              Z().rep = cl(Z().rep + 3);
              Z().animals.forEach((a) => (a.hap = cl(a.hap + 2)));
              note(L("ZOO_A_BETTER_ENCLOSURE"), L("ZOO_YOU_LISTEN_A_FEW_COMPLAINTS"));
            }],
            [L("ZOO_CALL_SECURITY_TO_CLEAR_THEM"), () => {
              Z().rep = cl(Z().rep - 6);
              Z().fame = cl(Z().fame + 4);
              note(L("ZOO_IT_BACKFIRED"), L("ZOO_THE_CLIP_OF_SECURITY_DRAGGING"));
            }],
            [L("BANK_HEIST_IGNORE_IT_AND_KEEP_WORKING"), () => {
              Z().rep = cl(Z().rep - 2);
            }],
          ],
        });
      },
    },
    inspection: {
      w: () => 2,
      run: () => {
        const z = Z();
        const score = (avg(z.animals, "hap") + avg(z.animals, "hea")) / 2 - (z.budget === "cut" ? 15 : 0) + (z.perf - 50) / 4;
        const pass = score >= 58;
        if (pass) {
          z.rep = cl(z.rep + 6);
          z.perf = cl(z.perf + 3);
        } else {
          z.rep = cl(z.rep - 10);
          addMoney(-Math.min(Number(state.money) || 0, price(20000)));
        }
        card({
          iconSrc: "emoji/1f4cb.png",
          title: L("ZOO_ANIMAL_WELFARE_INSPECTION"),
          lead: pass ? L("ZOO_STATE_INSPECTORS_WALKED_THROUGH_EVERY") : L("ZOO_INSPECTORS_FOUND_UNDERFED_ANIMALS_DIRTY"),
          rows: [[FL_I18N.L("BASKETBALL_RESULT"), pass ? FL_I18N.L("ACCOUNT_MARKET_PASSED") : FL_I18N.L("HOUSING_CARS_FAILED")], [L("ZOO_AVERAGE_WELFARE"), `${Math.round(score)}%`]],
          ok: () => {
            if (!pass && z.rank === 4 && ch(0.35)) {
              sayIt(L("ZOO_I_WAS_FIRED_AS_ZOO"));
              endJob("fired");
              note(FL_I18N.L("CHURCH_DISMISSED"), L("ZOO_THE_BOARD_HOLDS_YOU_RESPONSIBLE"));
            }
          },
        });
      },
    },
    disease: {
      w: () => (Z().animals.some((a) => a.sick) ? 2 : 1),
      run: () => {
        const z = Z();
        card({
          iconSrc: "emoji/1f9f9.png",
          title: L("ZOO_AN_OUTBREAK"),
          lead: L("ZOO_A_RESPIRATORY_ILLNESS_IS_MOVING"),
          choices: [
            [L("ZOO_QUARANTINE_AND_TEST_EVERYONE"), () => {
              z.animals.forEach((a) => {
                if (a.sick && ch(0.7)) {
                  a.sick = false;
                  a.hea = cl(a.hea + 12);
                }
              });
              z.rep = cl(z.rep - 2);
              z.perf = cl(z.perf + 3);
              note(FL_I18N.L("BIZEMPIRE_CONTAINED"), L("ZOO_CLOSING_THE_SECTION_COSTS_VISITORS"));
            }],
            [L("ZOO_KEEP_IT_QUIET_AND_KEEP"), () => {
              z.animals.forEach((a) => (a.hea = cl(a.hea - ri(4, 12))));
              z.perf = cl(z.perf - 4);
              note(L("ZOO_IT_SPREADS"), L("ZOO_THE_ILLNESS_SPREADS_THROUGH_THE"));
            }],
          ],
        });
      },
    },
    heat: {
      w: () => 1,
      run: () => {
        card({
          iconSrc: "emoji/1f4a8.png",
          title: L("ZOO_HEAT_WAVE"),
          lead: L("ZOO_RECORD_HEAT_THE_ARCTIC_ENCLOSURE"),
          choices: [
            [L("ZOO_RUN_EXTRA_SHIFTS_AND_COOLING"), () => {
              Z().animals.forEach((a) => (a.hea = cl(a.hea - 1)));
              stat(FL_I18N.L("KID_EVENTS_HEALTH"), -2);
              Z().perf = cl(Z().perf + 3);
              note(L("ZOO_YOU_GOT_THEM_THROUGH"), L("ZOO_LONG_DAYS_BUT_NOBODY_WAS"));
            }],
            [L("MILEV_GREENBERETS_WAIT_IT_OUT"), () => {
              Z().animals.forEach((a) => (a.hea = cl(a.hea - ri(3, 9))));
              note(FL_I18N.L("ZOO_ROUGH"), L("ZOO_SEVERAL_ANIMALS_SUFFERED_IN_THE"));
            }],
          ],
        });
      },
    },
    gala: {
      w: () => (Z().rank >= 3 ? 2 : 0),
      run: () => {
        card({
          iconSrc: "emoji/1f4b0.png",
          title: L("ZOO_DONOR_GALA"),
          lead: L("ZOO_THE_ZOO_IS_HOSTING_ITS"),
          choices: [
            [L("ZOO_TALK_ABOUT_THE_ANIMALS_AND"), () => {
              addMoney(price(ri(8000, 30000)));
              Z().rep = cl(Z().rep + 4);
              note(L("ZOO_A_GREAT_NIGHT"), L("ZOO_YOUR_HONESTY_MOVES_THE_ROOM"));
            }],
            [L("ZOO_TALK_ABOUT_THE_NUMBERS"), () => {
              addMoney(price(ri(2000, 12000)));
              note(L("ZOO_POLITE_APPLAUSE"), L("ZOO_THE_NUMBERS_ARE_FINE_THE"));
            }],
          ],
        });
      },
    },
    media: {
      w: () => (Z().fame >= 30 ? 3 : 0),
      run: () => {
        card({
          iconSrc: "emoji/1f4f9.png",
          title: L("ZOO_INTERVIEW_REQUEST"),
          lead: L("ZOO_A_MORNING_SHOW_WANTS_YOU"),
          choices: [
            [L("ACCOUNT_SECURITY_DO_THE_INTERVIEW"), () => {
              Z().fame = cl(Z().fame + 8);
              Z().rep = cl(Z().rep + 4);
              addMoney(price(ri(2500, 9000)));
              note(L("ZOO_YOU_NAILED_IT"), L("ZOO_CHARMING_AND_HONEST_TICKET_SALES"));
            }],
            [FL_I18N.L("MILEV_GREENBERETS_PASS"), () => {}],
          ],
        });
      },
    },
    offer: {
      w: () => (Z().rank >= 1 && state.age >= 18 && Z().animals.some((a) => a.age <= 2) ? 1.5 : 0),
      run: () => {
        const a = pick(Z().animals.filter((x) => x.age <= 2));
        const p = price(Math.round(SP[a.sp].v * 0.55));
        card({
          iconSrc: iconUrl(a.sp),
          title: L("ZOO_AN_OFFER_BY_THE_BACK"),
          lead: L("ZOO_A_MAN_YOU_DO_NOT", { MONEY: money(p), NAME: a.name, SP_NAME: spName(a) }),
          choices: [
            [L("FIGHTER_TURN_HIM_DOWN"), () => {
              stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), 2);
              note(L("ACCOUNT_SECURITY_WALKED_AWAY"), L("ZOO_HE_LEAVES_A_CARD_YOU"));
            }],
            [L("ZOO_TAKE_THE_CASH"), () => sellAnimal(a)],
            [L("MILEV_GENERAL_REPORT_HIM"), () => {
              Z().rep = cl(Z().rep + 3);
              Z().heat = Math.max(0, Z().heat - 5);
              note(FL_I18N.L("WAR_AND_REPORTED"), L("ZOO_WILDLIFE_OFFICERS_THANK_YOU_AND"));
            }],
          ],
        });
      },
    },
  };
  function pickEvent() {
    const z = Z();
    const pool = Object.keys(EVENTS).map((k) => ({ k, w: z.ev[k] != null && state.age - z.ev[k] < 2 ? 0 : EVENTS[k].w() })).filter((x) => x.w > 0);
    if (!pool.length) return null;
    let r = rnd() * pool.reduce((s, x) => s + x.w, 0);
    let ch0 = pool[0].k;
    for (const x of pool) {
      r -= x.w;
      if (r <= 0) {
        ch0 = x.k;
        break;
      }
    }
    z.ev[ch0] = state.age;
    return () => EVENTS[ch0].run();
  }

  // ------------------------------------------------------------------ dark side
  function busted(kind, crime, range) {
    const z = Z();
    sayIt(L("ZOO_I_WAS_CAUGHT", { KIND: kind }));
    endJob("busted");
    z.heat = 0;
    note(FL_I18N.L("WAR_AND_BUSTED"), L("ZOO_WILDLIFE_INVESTIGATORS_TRACED_IT_BACK"), () => {
      if (typeof arrest === "function") arrest(crime, range);
    });
  }
  function sellAnimal(a) {
    const z = Z();
    const p = price(Math.round(SP[a.sp].v * 0.55));
    z.animals = z.animals.filter((x) => x !== a);
    addMoney(p);
    z.heat = cl(z.heat + ri(18, 30));
    z.traffic++;
    stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), -ri(2, 6));
    sayIt(L("ZOO_I_SOLD_A_YOUNG_OUT", { SP_NAME: spName(a) }));
    if (ch(0.12 + z.heat / 300)) return busted(L("ZOO_TRAFFICKING_WILDLIFE"), L("ZOO_WILDLIFE_TRAFFICKING"), [2, 6]);
    note(FL_I18N.L("MAFIA_DONE"), L("ZOO_IN_AN_ENVELOPE_AND_GOES", { MONEY: money(p), NAME: a.name }));
    syncJob(false);
  }
  function openDark() {
    const z = Z();
    if (!z.on || z.rank < 1 || state.age < 18) return note(L("LIFE1900_NOT_FOR_YOU"), L("ZOO_YOU_ARE_NOT_IN_A"));
    const cubs = z.animals.filter((a) => a.age <= 2);
    const choices = cubs.slice(0, 4).map((a) => [FL_I18N.L("ZOO_SELL", { NAME: a.name, N: SP[a.sp].n, MONEY: money(price(Math.round(SP[a.sp].v * 0.55))) }), () => sellAnimal(a)]);
    if (!z.priv && (Number(state.money) || 0) >= price(75000)) choices.push([L("ZOO_START_A_PRIVATE_BIG_CAT", { MONEY: money(price(75000)) }), () => startPriv()]);
    if (z.priv) choices.push([L("ZOO_BUY_ANOTHER_CUB_FOR", { NAME: z.priv.name, MONEY: money(price(30000)) }), () => buyCub()]);
    choices.push([FL_I18N.L("WAR_AND_BACK"), () => openHub()]);
    now({
      iconSrc: "emoji/1f43e.png",
      title: L("ZOO_THE_OTHER_SIDE_OF_THE"),
      lead: L("ZOO_THERE_IS_MONEY_IN_ANIMALS"),
      rows: [[FL_I18N.L("ARTTHEFT_HEAT"), `${Math.round(z.heat)}%`], [L("ZOO_ANIMALS_SOLD"), String(z.traffic)], ...(z.priv ? [[z.priv.name, L("ZOO_BIG_CATS", { CATS: z.priv.cats })]] : [])],
      bars: [[FL_I18N.L("ARTTHEFT_HEAT"), Math.max(3, z.heat), z.heat >= 60 ? "#b3261e" : "#f5841f"]],
      choices,
    });
  }
  function startPriv() {
    const z = Z();
    addMoney(-price(75000));
    z.priv = { name: L("ZOO_WILD_ACRES"), cats: 2, rep: 20, feud: 0, years: 0 };
    z.heat = cl(z.heat + 15);
    sayIt(L("ZOO_I_STARTED_A_PRIVATE_BIG"));
    note(L("ZOO_WILD_ACRES"), L("ZOO_TWO_CUBS_A_CHAIN_LINK"));
  }
  function buyCub() {
    const z = Z();
    if ((Number(state.money) || 0) < price(30000)) return note(L("MY_JOB_NOT_ENOUGH_MONEY"), L("ZOO_A_CUB_COSTS", { MONEY: money(price(30000)) }));
    addMoney(-price(30000));
    z.priv.cats++;
    z.heat = cl(z.heat + 8);
    stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), 3);
    note(L("ZOO_ANOTHER_ONE"), L("ZOO_IT_HAS_YOUR_ATTENTION_FOR"));
  }
  function privYear(ev) {
    const z = Z();
    const p = z.priv;
    if (!p) return;
    p.years++;
    p.rep = cl(p.rep + ri(-2, 6));
    addMoney(Math.round(price(8000) * p.cats * (p.rep / 40)) - price(5000) * p.cats);
    z.heat = cl(z.heat + 6 + p.cats);
    stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), p.cats >= 3 ? 2 : 0);
    if (p.years >= 1 && ch(0.35)) ev.push(() => privFeud());
    if (p.years >= 2 && ch(0.2)) ev.push(() => crew());
    if (z.heat >= 75 || (p.cats >= 4 && ch(0.25))) ev.push(() => privBust());
  }
  function privFeud() {
    const z = Z();
    z.priv.feud++;
    card({
      iconSrc: "emoji/1f4e3.png",
      title: L("ZOO_BRENDA_HALE_IS_COMING_FOR"),
      lead: L("ZOO_BRENDA_HALE_WHO_RUNS_A"),
      choices: [
        [L("ZOO_HIT_BACK_IN_A_VIRAL"), () => {
          z.fame = cl(z.fame + 15);
          z.heat = cl(z.heat + 12);
          z.priv.rep = cl(z.priv.rep + 6);
          note(L("ZOO_EVERYBODY_WATCHED"), L("ZOO_THE_VIDEO_EXPLODES_VISITORS_TRIPLE"));
        }],
        [L("ZOO_SETTLE_QUIETLY"), () => {
          addMoney(-Math.min(Number(state.money) || 0, price(25000)));
          z.heat = Math.max(0, z.heat - 6);
          note(FL_I18N.L("SERIAL_KILLER_SETTLED"), L("ZOO_IT_COSTS_YOU_AND_IT"));
        }],
        [L("MILEV_RAIDERS_IGNORE_HER"), () => {
          z.priv.rep = cl(z.priv.rep - 6);
          z.heat = cl(z.heat + 6);
        }],
      ],
    });
  }
  function crew() {
    const z = Z();
    card({
      iconSrc: "emoji/1f4f9.png",
      title: L("DRIFT_A_DOCUMENTARY_CREW"),
      lead: L("ZOO_A_PRODUCTION_COMPANY_WANTS_TO"),
      choices: [
        [L("FIGHTER_SIGN_THE_DEAL"), () => {
          z.fame = cl(z.fame + 30);
          addMoney(price(60000));
          z.heat = cl(z.heat + 25);
          z.priv.rep = cl(z.priv.rep + 12);
          note(L("ZOO_YOU_ARE_FAMOUS"), L("ZOO_THE_SERIES_IS_A_HIT"));
        }],
        [L("KID_EVENTS_SAY_NO_2"), () => {}],
      ],
    });
  }
  function privBust() {
    const z = Z();
    const p = z.priv;
    z.priv = null;
    z.heat = 0;
    sayIt(L("ZOO_WILDLIFE_AGENTS_RAIDED_MY_PRIVATE"));
    note(L("ZOO_THE_RAID"), L("ZOO_WILDLIFE_AGENTS_ARRIVE_AT_DAWN", { CATS: p.cats }), () => {
      if (z.on && z.rank > 0) endJob("busted");
      if (typeof arrest === "function") arrest(L("ZOO_ILLEGAL_EXOTIC_ANIMAL_OWNERSHIP"), [3, 9]);
    });
  }

  // ------------------------------------------------------------------ your own zoo (Assets -> Zoo)
  const CAP = 8; // animals per enclosure
  const STAFF = { low: [L("ZOO_SKELETON_CREW"), 0.7, -3], normal: [L("ZOO_NORMAL_STAFF"), 1, 2], high: [L("ZOO_WELL_STAFFED"), 1.6, 5] };
  const TICKET = { cheap: [L("ZOO_CHEAP_TICKETS"), 0.6, 1.3], normal: [L("ZOO_NORMAL_TICKETS"), 1, 1], premium: [L("ZOO_PREMIUM_TICKETS"), 1.5, 0.7] };
  const gentle = (d) => (d >= 3 ? "dangerous" : d === 2 ? "risky" : d === 1 ? "calm" : "gentle");
  function biz() {
    const z = Z();
    const b = z.biz;
    if (!b) return null;
    if (!b.zones || typeof b.zones !== "object") {
      b.zones = { savanna: 1 };
      b.animals.forEach((a) => (b.zones[SP[a.sp].z] = 1));
    }
    if (!b.ticket) b.ticket = "normal";
    if (!b.staff || !STAFF[b.staff]) b.staff = "normal";
    if (b.ads == null) b.ads = 0;
    if (b.yrs == null) b.yrs = 0;
    if (b.last == null) b.last = state.age;
    if (!b.breed) b.breed = {};
    b.animals.forEach((a) => {
      if (a.bond == null) a.bond = 0;
    });
    return b;
  }
  const bizAnimal = (sp, baby) => {
    const z = Z();
    const b = z.biz;
    const used = new Set(b.animals.map((a) => a.name));
    const free = NAMES.filter((n) => !used.has(n));
    return { id: ++z.seq, name: free.length ? pick(free) : pick(NAMES) + ri(2, 9), sp, hap: ri(65, 90), hea: ri(70, 95), age: baby ? 0 : ri(2, 6), baby: !!baby, sick: false, bond: 0 };
  };
  const bizCost = () => price(450000);
  const zoneCost = () => price(120000);
  const buyPrice = (sp) => price(Math.round(SP[sp].v * 0.55));
  const sellPrice = (a) => Math.round(price(Math.round(SP[a.sp].v * 0.4)) * (0.6 + (a.hap + a.hea) / 400));
  function bizYear(ev) {
    const z = Z();
    const b = biz();
    if (!b || b.last === state.age) return;
    b.last = state.age;
    b.yrs++;
    const st = STAFF[b.staff];
    const tk = TICKET[b.ticket];
    const zones = Object.keys(b.zones).length;
    // animals: decent by default, better with staff and vet
    b.animals.forEach((a) => {
      a.hap = cl(a.hap + st[2] + ri(-2, 3) + (a.bond > 0 ? 1 : 0));
      a.hea = cl(a.hea + st[2] + ri(-2, 2) + (b.vet ? 3 : 0));
      a.age++;
      if (a.age >= 2) a.baby = false;
      if (a.hea < 45 && ch(0.2)) a.sick = true;
      if (a.sick) {
        a.hea = cl(a.hea - ri(2, 7));
        if (b.vet || ch(0.5)) a.sick = false;
      }
      a.bond = 0;
    });
    // breeding
    const bySp = {};
    b.animals.forEach((a) => !a.baby && (bySp[a.sp] = (bySp[a.sp] || 0) + 1));
    Object.keys(bySp).forEach((sp) => {
      if (bySp[sp] < 2 || b.animals.length >= zones * CAP) return;
      const pair = b.animals.filter((a) => a.sp === sp && !a.baby);
      const p = (b.breed[sp] ? 0.45 : 0.1) + avg(pair, "hap") / 500;
      if (b.breed[sp]) delete b.breed[sp];
      if (!ch(p)) return;
      const baby = bizAnimal(sp, true);
      b.animals.push(baby);
      const viral = ch(SP[sp].viral);
      if (viral) {
        z.fame = cl(z.fame + ri(10, 25));
        b.rep = cl(b.rep + ri(6, 12));
        addMoney(price(ri(8000, 30000)));
      }
      stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), 4);
      sayIt(L("ZOO_A_BABY_NAMED_WAS_BORN_4", { TO_LOWER_CASE: SP[sp].n.toLowerCase(), NAME: baby.name, VALUE: viral ? FL_I18N.L("ZOO_AND_WENT_VIRAL") : "" }));
      ev.push(() => card({ iconSrc: iconUrl(sp), title: viral ? L("ZOO_WENT_VIRAL", { NAME: baby.name }) : L("ZOO_A_BABY_IS_BORN"), lead: viral ? L("ZOO_A_BABY_WAS_BORN_AT_2", { TO_LOWER_CASE: SP[sp].n.toLowerCase(), NAME: baby.name, NAME_2: b.name }) : L("ZOO_A_BABY_NAMED_WAS_BORN_5", { TO_LOWER_CASE: SP[sp].n.toLowerCase(), NAME: baby.name, NAME_2: b.name }), ok: () => {} }));
    });
    // old age / neglect
    b.animals.filter((a) => a.hea <= 3 || (a.age >= (SP[a.sp].life || 18) && ch(0.3))).forEach((a) => {
      b.animals = b.animals.filter((x) => x !== a);
      stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), -3);
      ev.push(() => card({ iconSrc: iconUrl(a.sp), title: L("ZOO_HAS_DIED", { NAME: a.name }), lead: L("ZOO_THE_DIED_THE_KEEPERS_SAY", { NAME: a.name, SP_NAME: spName(a), VALUE: a.sick ? L("ZOO_AFTER_AN_ILLNESS") : L("ZOO_OF_OLD_AGE") }), ok: () => {} }));
    });
    // money
    const show = b.animals.filter((a) => SP[a.sp].show).length;
    const appeal = (avg(b.animals, "hap") + avg(b.animals, "hea")) / 2;
    const visitors = Math.round((600 + b.rep * 60) * (1 + zones * 0.18) * (1 + b.ads * 0.2) * tk[2] * (0.7 + appeal / 200) * (1 + Math.min(show, 4) * 0.04) * Math.min(2, 0.5 + b.animals.length / 10));
    const gross = Math.round(visitors * price(14) * tk[1]);
    const cost = Math.round(price(22000) * st[1] + b.animals.length * price(1400) + zones * price(6000) + (b.vet ? price(15000) : 0) + b.ads * price(8000));
    const net = gross - cost;
    b.last$ = net;
    addMoney(net);
    b.rep = cl(b.rep + (b.staff === "high" ? 3 : b.staff === "low" ? -3 : 1) + (b.ads ? 2 : 0) + Math.round((appeal - 60) / 15) + (b.ticket === "cheap" ? 2 : b.ticket === "premium" ? -2 : 0) + ri(-1, 2));
    b.ads = 0;
    z.fame = Math.max(0, z.fame - 3);
    if (net > 0) stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), 1);
    ev.push(() => card({ iconSrc: iconUrl(b.animals[0] ? b.animals[0].sp : "lion"), title: L("ZOO_YEAR_REPORT", { NAME: b.name }), lead: L("ZOO_VISITORS_CAME_THIS_YEAR", { TO_LOCALE_STRING: visitors.toLocaleString("en-US") }), rows: [[FL_I18N.L("ZOO_INCOME"), money(gross)], [FL_I18N.L("ZOO_COSTS"), money(cost)], [net >= 0 ? FL_I18N.L("INVEST_PROFIT") : FL_I18N.L("INVEST_LOSS"), money(Math.abs(net))], [FL_I18N.L("CRIME_AND_REPUTATION"), `${Math.round(b.rep)}%`]], ok: () => {} }));
    // events
    const r = rnd();
    if (r < 0.14 && b.animals.some((a) => SP[a.sp].d >= 2)) {
      const a = pick(b.animals.filter((x) => SP[x.sp].d >= 2));
      ev.push(() => card({
        iconSrc: iconUrl(a.sp), title: L("ZOO_GOT_OUT", { NAME: a.name }), lead: L("ZOO_THE_SLIPPED_OUT_OF_ITS", { NAME: a.name, SP_NAME: spName(a), NAME_2: b.name }),
        choices: [
          [L("ZOO_CALL_THE_KEEPERS", { MONEY: money(price(4000)) }), () => { addMoney(-price(4000)); b.rep = cl(b.rep + 1); note(FL_I18N.L("BIZEMPIRE_CONTAINED"), L("ZOO_THE_KEEPERS_SEDATE_AND_BRING", { NAME: a.name })); }],
          [L("ZOO_GO_IN_YOURSELF"), () => { if (ch(0.6)) { stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), 4); b.rep = cl(b.rep + 4); sayIt(L("ZOO_I_CAUGHT_AN_ESCAPED_MYSELF", { SP_NAME: spName(a) })); note(L("LANDLORD_YOU_DID_IT"), L("ZOO_YOU_CALM_AND_WALK_IT", { NAME: a.name })); } else { stat(FL_I18N.L("KID_EVENTS_HEALTH"), -ri(8, 18)); b.rep = cl(b.rep - 5); note(L("ZOO_IT_BIT_YOU"), L("ZOO_MAULED_YOUR_ARM_BEFORE_THE", { NAME: a.name })); } }],
        ],
      }));
    } else if (r < 0.26) {
      ev.push(() => {
        const ok = b.staff !== "low" && avg(b.animals, "hea") >= 55;
        if (ok) { b.rep = cl(b.rep + 3); note(L("ZOO_INSPECTION_PASSED"), L("ZOO_AN_ANIMAL_WELFARE_INSPECTOR_GOES", { NAME: b.name })); }
        else { const fine = price(ri(15000, 40000)); addMoney(-fine); b.rep = cl(b.rep - 6); note(L("ZOO_INSPECTION_FAILED"), L("ZOO_THE_INSPECTOR_FOUND_UNDERFED_ANIMALS", { MONEY: money(fine) })); }
      });
    } else if (r < 0.36) {
      ev.push(() => card({ iconSrc: "emoji/1f4b0.png", title: L("ZOO_A_SPONSOR_CALLS"), lead: L("ZOO_A_BEVERAGE_COMPANY_WANTS_ITS", { NAME: b.name }), choices: [[L("MILEV_GREENBERETS_TAKE_THE_MONEY"), () => { addMoney(price(ri(20000, 70000))); b.rep = cl(b.rep - 1); }], [L("ZOO_DECLINE_KEEP_IT_WILD"), () => { b.rep = cl(b.rep + 2); }]] }));
    } else if (r < 0.44) {
      ev.push(() => card({ iconSrc: "emoji/1f4e3.png", title: L("ZOO_ACTIVISTS_AT_THE_GATE"), lead: L("ZOO_A_GROUP_IS_PROTESTING_THE"), choices: [[L("ZOO_INVITE_THEM_IN_FOR_A"), () => { b.rep = cl(b.rep + (avg(b.animals, "hap") >= 60 ? 4 : -4)); }], [L("KID_EVENTS_IGNORE_THEM"), () => { b.rep = cl(b.rep - 2); }]] }));
    }
    if (b.rep < 8) {
      z.biz = null;
      ev.push(() => note(L("ZOO_ZOO_CLOSED"), L("ZOO_VISITORS_STOPPED_COMING_THE_BANK", { NAME: b.name })));
    }
  }
  function bizHead(b) {
    const zones = Object.keys(b.zones).length;
    return `<div class="row" style="flex-direction:column;align-items:stretch;height:auto;padding:10px 14px"><b>${esc(b.name)}</b>${bar(FL_I18N.L("CRIME_AND_REPUTATION"), b.rep, col(b.rep))}${b.animals.length ? bar(L("ZOO_ANIMAL_HAPPINESS"), avg(b.animals, "hap"), col(avg(b.animals, "hap"))) + bar(L("ZOO_ANIMAL_HEALTH"), avg(b.animals, "hea"), col(avg(b.animals, "hea"))) : ""}<span style="font-size:12px;opacity:.75">${FL_I18N.L("ZOO_ANIMALS_ENCLOSURE_ROOM_FOR", { LENGTH: b.animals.length, ZONES: zones, VALUE: zones === 1 ? "" : "s", VALUE_2: zones * CAP, STAFF: STAFF[b.staff][0], TICKET: TICKET[b.ticket][0], VALUE_3: b.last$ != null ? FL_I18N.L("ZOO_LAST_YEAR", { VALUE: b.last$ >= 0 ? "+" : "-", MONEY: money(Math.abs(b.last$)) }) : "" })}</span></div>`;
  }
  function openBiz() {
    const z = Z();
    const b = biz();
    if (!b) {
      const cost = bizCost();
      return now({
        iconSrc: iconUrl("lion"),
        title: L("VIP_OPEN_YOUR_OWN_ZOO"),
        lead: L("ZOO_BUY_THE_LAND_BUILD_ENCLOSURES"),
        rows: [[L("ZOO_COST_LAND_SAVANNA_ENCLOSURE"), money(cost)], [L("ADOPTION_YOUR_MONEY"), money(state.money)]],
        choices: [
          [L("ZOO_BUY_THE_LAND_AND_OPEN", { MONEY: money(cost) }), () => {
            if (state.age < 18) return note(L("JOBS_AND_TOO_YOUNG_2"), L("ZOO_YOU_NEED_TO_BE_18"));
            if ((Number(state.money) || 0) < cost) return note(L("MY_JOB_NOT_ENOUGH_MONEY"), L("ZOO_THE_ZOO_COSTS", { MONEY: money(cost) }));
            addMoney(-cost);
            z.biz = { name: FL_I18N.L("ZOO_ZOO", { LAST: state.last || "My" }), rep: 35, staff: "normal", ticket: "normal", ads: 0, yrs: 0, last: state.age, zones: { savanna: 1 }, breed: {}, animals: [] };
            sayIt(L("ZOO_I_OPENED_MY_OWN_ZOO"));
            snd("achievement");
            note(L("BIZEMPIRE_OPEN_FOR_BUSINESS"), L("ZOO_THE_GATES_OPEN_NEXT_SEASON"), () => openBiz());
          }],
          [L("SPEND_EVENTS_NOT_NOW"), () => {}],
        ],
      });
    }
    if (!openScreen("ZOO", () => (typeof openAssets === "function" ? openAssets() : screen.classList.remove("open")))) return;
    let h = bizHead(b);
    h += `<div class="sec">${FL_I18N.L("ZOO_ANIMALS")}</div>`;
    h += row("buy", iconUrl("giraffe"), L("ZOO_BUY_ANIMALS"), L("ZOO_SPECIES_OF_ENCLOSURES_BUILT", { LENGTH: Object.keys(SP).length, LENGTH_2: Object.keys(b.zones).length, LENGTH_3: Object.keys(ZONES).length }));
    h += row("list", iconUrl(b.animals[0] ? b.animals[0].sp : "lion"), L("ZOO_YOUR_ANIMALS"), L("ZOO_IN_THE_ZOO_CARE_BREED", { LENGTH: b.animals.length }));
    h += `<div class="sec">${FL_I18N.L("ZOO_RUNNING_THE_ZOO")}</div>`;
    h += row("staff", "emoji/1f9d1-200d-1f33e.png", FL_I18N.L("WARD_STAFF"), L("ZOO_TAP_TO_CHANGE", { STAFF: STAFF[b.staff][0] }));
    h += row("ticket", "emoji/1f3ab.png", L("ZOO_TICKET_PRICE"), L("ZOO_TAP_TO_CHANGE_2", { TICKET: TICKET[b.ticket][0] }));
    h += row("ads", "emoji/1f4e3.png", FL_I18N.L("HOUSING_CARS_ADVERTISING"), b.ads ? L("ZOO_CAMPAIGN_RUNNING_THIS_YEAR") : L("ZOO_CAMPAIGN_FOR_MORE_VISITORS_THIS", { MONEY: money(price(8000)) }));
    h += row("vet", "emoji/1fa7a.png", L("ZOO_VET_CLINIC"), b.vet ? L("ZOO_BUILT_ANIMALS_RECOVER_FASTER") : L("ZOO_BUILD_ONE_FOR", { MONEY: money(price(60000)) }));
    h += row("name", "emoji/270f-fe0f.png", L("ZOO_RENAME_THE_ZOO"), esc(b.name));
    h += row("close", "emoji/1f6aa.png", L("ZOO_SELL_THE_ZOO"), L("ZOO_FOR_LAND_AND_ANIMALS", { MONEY: money(Math.round(bizCost() * 0.5 + b.animals.reduce((s, a) => s + sellPrice(a), 0))) }));
    sList.innerHTML = h;
    sList.querySelectorAll("[data-z]").forEach((el) => {
      el.onclick = () => {
        snd("choice");
        const k = el.dataset.z;
        if (k === "buy") return openBuy();
        if (k === "list") return openBizAnimals();
        if (k === "staff") { b.staff = b.staff === "normal" ? "high" : b.staff === "high" ? "low" : "normal"; return openBiz(); }
        if (k === "ticket") { b.ticket = b.ticket === "normal" ? "premium" : b.ticket === "premium" ? "cheap" : "normal"; return openBiz(); }
        if (k === "ads") {
          if (b.ads) return;
          if ((Number(state.money) || 0) < price(8000)) return note(L("MY_JOB_NOT_ENOUGH_MONEY"), L("ZOO_A_CAMPAIGN_COSTS", { MONEY: money(price(8000)) }));
          addMoney(-price(8000));
          b.ads = 1;
          return openBiz();
        }
        if (k === "vet") {
          if (b.vet) return;
          if ((Number(state.money) || 0) < price(60000)) return note(L("MY_JOB_NOT_ENOUGH_MONEY"), L("ZOO_THE_CLINIC_COSTS", { MONEY: money(price(60000)) }));
          addMoney(-price(60000));
          b.vet = true;
          return openBiz();
        }
        if (k === "name") {
          const nn = typeof prompt === "function" ? prompt(L("ZOO_NAME_YOUR_ZOO"), b.name) : null;
          if (nn && nn.trim()) b.name = nn.trim().slice(0, 28);
          return openBiz();
        }
        if (k === "close") {
          const val = Math.round(bizCost() * 0.5 + b.animals.reduce((s, a) => s + sellPrice(a), 0));
          return now({ iconSrc: iconUrl("lion"), title: L("ZOO_SELL_THE_ZOO_2"), lead: L("ZOO_A_BUYER_OFFERS_FOR_THE", { MONEY: money(val) }), choices: [[FL_I18N.L("HOUSING_CARS_SELL"), () => { addMoney(val); z.biz = null; sayIt(L("ZOO_I_SOLD_MY_ZOO")); screen.classList.remove("open"); }], [L("FAMILY_EVENTS_KEEP_IT"), () => openBiz()]] });
        }
      };
    });
  }
  function openBuy() {
    const b = biz();
    if (!b || !openScreen(L("ZOO_BUY_ANIMALS_2"), () => openBiz())) return;
    let h = "";
    Object.keys(ZONES).forEach((zn) => {
      const built = !!b.zones[zn];
      const n = b.animals.filter((a) => SP[a.sp].z === zn).length;
      h += `<div class="sec">${esc(ZONES[zn].n)}${built ? ` · ${n}/${CAP}` : ""}</div>`;
      if (!built) {
        h += `<div class="row" data-build="${zn}"><img src="${iconUrl(bySpZone(zn)[0])}" alt="" style="object-fit:contain"><div class="t"><b>${FL_I18N.L("ZOO_BUILD_THE_ENCLOSURE", { ESC: esc(ZONES[zn].n.toLowerCase()) })}</b><span>${FL_I18N.L("ZOO_ROOM_FOR_ANIMALS", { MONEY: money(zoneCost()), CAP: CAP })}</span></div>${chev()}</div>`;
        return;
      }
      bySpZone(zn).forEach((k) => {
        h += `<div class="row" data-buy="${k}"><img src="${iconUrl(k)}" alt="" style="object-fit:contain"><div class="t"><b>${esc(SP[k].n)}</b><span>${money(buyPrice(k))} · ${gentle(SP[k].d)}${SP[k].show ? FL_I18N.L("ZOO_DOES_SHOWS") : ""}${SP[k].viral >= 0.3 ? FL_I18N.L("ZOO_GOES_VIRAL") : ""}</span></div>${chev()}</div>`;
      });
    });
    sList.innerHTML = h;
    sList.querySelectorAll("[data-build]").forEach((el) => (el.onclick = () => {
      if ((Number(state.money) || 0) < zoneCost()) return note(L("MY_JOB_NOT_ENOUGH_MONEY"), L("ZOO_AN_ENCLOSURE_COSTS", { MONEY: money(zoneCost()) }));
      addMoney(-zoneCost());
      b.zones[el.dataset.build] = 1;
      snd("choice");
      openBuy();
    }));
    sList.querySelectorAll("[data-buy]").forEach((el) => (el.onclick = () => {
      const k = el.dataset.buy;
      const zn = SP[k].z;
      const n = b.animals.filter((a) => SP[a.sp].z === zn).length;
      const p = buyPrice(k);
      if (n >= CAP) return note(L("ZOO_ENCLOSURE_FULL"), L("ZOO_THE_IS_FULL_SELL_AN", { TO_LOWER_CASE: ZONES[zn].n.toLowerCase() }));
      if ((Number(state.money) || 0) < p) return note(L("MY_JOB_NOT_ENOUGH_MONEY"), FL_I18N.L("ZOO_A_COSTS", { TO_LOWER_CASE: SP[k].n.toLowerCase(), MONEY: money(p) }));
      addMoney(-p);
      const a = bizAnimal(k, false);
      b.animals.push(a);
      snd("choice");
      sayIt(L("ZOO_I_BOUGHT_A_NAMED_FOR", { TO_LOWER_CASE: SP[k].n.toLowerCase(), NAME: a.name }));
      note(L("ZOO_NEW_ARRIVAL"), L("ZOO_THE_JOINS", { NAME: a.name, TO_LOWER_CASE: SP[k].n.toLowerCase(), NAME_2: b.name }), () => openBuy());
    }));
  }
  function openBizAnimals() {
    const b = biz();
    if (!b || !openScreen(L("ZOO_YOUR_ANIMALS_2"), () => openBiz())) return;
    const list = b.animals.slice().sort((x, y) => SP[x.sp].z.localeCompare(SP[y.sp].z) || x.name.localeCompare(y.name));
    sList.innerHTML = `<div class="sec">${FL_I18N.L("ZOO_ANIMALS_2", { LENGTH: list.length })}</div>` + (list.length ? list.map((a) => `<div class="row" data-a="${a.id}"><img src="${iconUrl(a.sp)}" alt="" style="object-fit:contain"><div class="t"><b>${esc(a.name)}${a.baby ? " (baby)" : ""}${a.sick ? " · sick" : ""}</b><span>${esc(SP[a.sp].n)} · ${esc(ZONES[SP[a.sp].z].n)}</span>${bar(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), a.hap, col(a.hap))}${bar(FL_I18N.L("KID_EVENTS_HEALTH"), a.hea, col(a.hea))}</div></div>`).join("") : `<div class="mm-foot" style="padding:12px 14px">${FL_I18N.L("ZOO_NO_ANIMALS_YET_BUY_SOME")}</div>`);
    sList.querySelectorAll("[data-a]").forEach((el) => (el.onclick = () => {
      const a = b.animals.find((x) => x.id === +el.dataset.a);
      if (!a) return;
      const pair = b.animals.filter((x) => x.sp === a.sp && !x.baby).length >= 2;
      now({
        iconSrc: iconUrl(a.sp),
        title: FL_I18N.L("ZOO_THE", { NAME: a.name, SP_NAME: spName(a) }),
        lead: L("ZOO_ANIMAL_YEAR_OLD", { VALUE: gentle(SP[a.sp].d)[0].toUpperCase() + gentle(SP[a.sp].d).slice(1), AGE: a.age, VALUE_2: a.age === 1 ? "" : "s", VALUE_3: a.sick ? FL_I18N.L("ZOO_IT_LOOKS_SICK") : "" }),
        rows: [[FL_I18N.L("LIFE_EVENTS_HAPPINESS"), `${Math.round(a.hap)}%`], [FL_I18N.L("KID_EVENTS_HEALTH"), `${Math.round(a.hea)}%`], [FL_I18N.L("TIMBER_METALS_WORTH"), money(sellPrice(a))]],
        choices: [
          [L("ZOO_SPEND_TIME_WITH_IT"), () => { if (a.bond) return note(L("ZOO_ALREADY_TODAY"), L("ZOO_YOU_ALREADY_SPENT_TIME_WITH", { NAME: a.name }), () => openBizAnimals()); a.bond = 1; a.hap = cl(a.hap + 12); stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), 2); note(L("RELATIONSHIPS_AND_QUALITY_TIME"), L("ZOO_LOVES_THE_ATTENTION", { NAME: a.name }), () => openBizAnimals()); }],
          [L("ZOO_VET_CHECKUP", { MONEY: money(price(1500)) }), () => { if ((Number(state.money) || 0) < price(1500)) return note(L("MY_JOB_NOT_ENOUGH_MONEY"), L("ZOO_YOU_CAN_T_AFFORD_THE")); addMoney(-price(1500)); a.hea = cl(a.hea + 25); a.sick = false; note(FL_I18N.L("MENUS_AND_CHECKED"), L("ZOO_IS_ON_THE_MEND", { NAME: a.name }), () => openBizAnimals()); }],
          pair ? [b.breed[a.sp] ? L("ZOO_BREEDING_PROGRAM_RUNNING") : L("ZOO_BREEDING_PROGRAM", { MONEY: money(price(5000)) }), () => { if (b.breed[a.sp]) return openBizAnimals(); if ((Number(state.money) || 0) < price(5000)) return note(L("MY_JOB_NOT_ENOUGH_MONEY"), L("ZOO_THE_PROGRAM_COSTS_MORE_THAN")); addMoney(-price(5000)); b.breed[a.sp] = 1; note(L("ZOO_PROGRAM_STARTED"), L("ZOO_IF_THE_S_ARE_HAPPY", { SP_NAME: spName(a) }), () => openBizAnimals()); }] : [L("ZOO_NEEDS_A_SECOND_ADULT_FOR"), () => openBizAnimals()],
          [FL_I18N.L("ZOO_SELL_2", { MONEY: money(sellPrice(a)) }), () => { addMoney(sellPrice(a)); b.animals = b.animals.filter((x) => x !== a); openBizAnimals(); }],
          [FL_I18N.L("WAR_AND_BACK"), () => openBizAnimals()],
        ],
      });
    }));
  }

  // ------------------------------------------------------------------ exotic pets at home
  function homeYear(ev) {
    const z = Z();
    z.home.forEach((p) => {
      p.hap = cl(p.hap + ri(-3, 3));
      stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), p.hap >= 55 ? 2 : -1);
      if (ch(0.05)) {
        stat(FL_I18N.L("KID_EVENTS_HEALTH"), -ri(3, 10));
        ev.push(() => note(L("ZOO_A_BITE_AT_HOME"), L("ZOO_YOUR_BIT_YOU_IT_IS", { NAME: p.name, TO_LOWER_CASE: SP[p.sp].n.toLowerCase() })));
      } else if (ch(0.04)) {
        ev.push(() => note(FL_I18N.L("MARKET_HORSES_ESCAPED"), L("ZOO_GOT_OUT_AND_THE_NEIGHBORS", { NAME: p.name })));
      }
    });
  }
  function openHome() {
    const z = Z();
    const list = Object.keys(SP).filter((k) => SP[k].pet);
    const disc = z.rank >= 2 ? 0.7 : 1;
    const rows = z.home.map((p) => [p.name, FL_I18N.L("ZOO_HAPPINESS", { N: SP[p.sp].n, ROUND: Math.round(p.hap) })]);
    now({
      iconSrc: iconUrl("monkey"),
      title: L("ZOO_EXOTIC_PETS_AT_HOME"),
      lead: L("ZOO_WORKING_HERE_MEANS_YOU_KNOW"),
      rows: rows.length ? rows : [[FL_I18N.L("RELATIONSHIPS_AND_PETS"), L("BANKING_AND_NONE_YET")]],
      choices: [
        ...list.map((k) => [FL_I18N.L("ZOO_GET_A", { TO_LOWER_CASE: SP[k].n.toLowerCase(), MONEY: money(Math.round(price(Math.round(SP[k].v * 0.5)) * disc)) }), () => {
          const p = Math.round(price(Math.round(SP[k].v * 0.5)) * disc);
          if ((Number(state.money) || 0) < p) return note(L("MY_JOB_NOT_ENOUGH_MONEY"), L("DRIFT_IT_COSTS", { MONEY: money(p) }), () => openHome());
          addMoney(-p);
          const name = uniqueName();
          z.home.push({ sp: k, name, hap: ri(55, 80), since: state.age });
          stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), 6);
          sayIt(L("ZOO_I_BROUGHT_HOME_A_PET", { TO_LOWER_CASE: SP[k].n.toLowerCase(), NAME: name }));
          note(L("ZOO_A_NEW_PET"), L("ZOO_THE_MOVES_IN", { NAME: name, TO_LOWER_CASE: SP[k].n.toLowerCase() }), () => openHome());
        }]),
        [FL_I18N.L("WAR_AND_BACK"), () => openHub()],
      ],
    });
  }

  // ------------------------------------------------------------------ care rounds (a few actions a year)
  function useAct() {
    const z = Z();
    if (z.left <= 0) {
      now({ iconSrc: iconUrl("lion"), title: L("ZOO_OUT_OF_HOURS"), lead: L("ZOO_YOU_HAVE_USED_ALL_YOUR"), ok: () => openHub() });
      return false;
    }
    z.left--;
    return true;
  }
  const done = (title, lead) => now({ iconSrc: iconUrl("lion"), title, lead, ok: () => openHub() });
  function pickAnimal(title, cb) {
    const list = mine().slice().sort((a, b) => a.hea + a.hap - (b.hea + b.hap)).slice(0, 6);
    if (!list.length) return done(L("ZOO_NO_ANIMALS"), L("ZOO_YOU_DO_NOT_HAVE_ANY"));
    now({
      iconSrc: iconUrl(list[0].sp),
      title,
      lead: L("ZOO_WHO_NEEDS_YOU_MOST_THE"),
      choices: [...list.map((a) => [FL_I18N.L("ZOO_HEALTH", { NAME: a.name, N: SP[a.sp].n, ROUND: Math.round(a.hea), VALUE: a.sick ? " · sick" : "" }), () => cb(a)]), [FL_I18N.L("WAR_AND_BACK"), () => openCare()]],
    });
  }
  function openCare() {
    const z = Z();
    now({
      iconSrc: iconUrl("lion"),
      title: L("ZOO_CARE_ROUNDS"),
      lead: L("ZOO_HOURS_LEFT_THIS_YEAR_EACH", { LEFT: z.left, JOIN: scopeZones().map((k) => ZONES[k].n).join(", ") }),
      rows: [[L("ZOO_HOURS_LEFT"), String(z.left)], [L("ZOO_CARE_THIS_YEAR"), String(z.care)]],
      choices: [
        [L("ZOO_FEED_AND_ENRICH"), () => {
          if (!useAct()) return;
          mine().forEach((a) => ((a.hap = cl(a.hap + ri(5, 10))), (a.hea = cl(a.hea + ri(1, 4)))));
          z.care += 2;
          done(L("ZOO_FED_AND_ENRICHED"), L("ZOO_FRESH_FOOD_NEW_TOYS_AND"));
        }],
        [L("ZOO_CLEAN_THE_ENCLOSURES"), () => {
          if (!useAct()) return;
          mine().forEach((a) => ((a.hea = cl(a.hea + ri(6, 10))), (a.hap = cl(a.hap + 2))));
          z.care += 2;
          done(FL_I18N.L("MAFIA_SPOTLESS"), L("ZOO_DIRTY_WORK_AND_IT_SHOWS"));
        }],
        [L("ZOO_HEALTH_CHECK"), () => pickAnimal(L("ZOO_HEALTH_CHECK"), (a) => {
          if (!useAct()) return;
          z.care += 1.5;
          if (a.sick) {
            if (ch(0.85)) {
              a.sick = false;
              a.hea = cl(a.hea + 15);
              done(FL_I18N.L("ZOO_TREATED_2", { NAME: a.name }), L("ZOO_THE_VET_FOUND_AN_INFECTION", { NAME: a.name }));
            } else {
              a.hea = cl(a.hea + 4);
              done(L("ZOO_IS_STRUGGLING", { NAME: a.name }), L("ZOO_THE_TREATMENT_DID_NOT_TAKE", { NAME: a.name }));
            }
          } else {
            a.hea = cl(a.hea + 3);
            done(L("ZOO_CHECKS_OUT", { NAME: a.name }), L("ZOO_IS_HEALTHY_A_CLEAN_BILL", { NAME: a.name }));
          }
        })],
        [L("ZOO_SPEND_TIME_WITH_AN_ANIMAL"), () => pickAnimal(L("ZOO_BOND_WITH_AN_ANIMAL"), (a) => {
          if (!useAct()) return;
          z.care += 1;
          a.hap = cl(a.hap + 12);
          a.bond++;
          if (ch(SP[a.sp].d * 0.06)) {
            stat(FL_I18N.L("KID_EVENTS_HEALTH"), -ri(5, 18));
            return done(L("ZOO_BIT_YOU", { NAME: a.name }), L("ZOO_MOSTLY_AFFECTIONATE_UNTIL_IT_WAS", { NAME: a.name, SP_NAME: spName(a) }));
          }
          done(L("ZOO_TRUSTS_YOU", { NAME: a.name }), L("ZOO_A_QUIET_HOUR_WITH_THE", { NAME: a.name }));
        })],
        [L("ZOO_RUN_A_SHOW"), () => runShow()],
        [L("ZOO_BREEDING_PROGRAM_2"), () => openBreed()],
        [FL_I18N.L("WAR_AND_BACK"), () => openHub()],
      ],
    });
  }
  function runShow() {
    const z = Z();
    const stars = z.animals.filter((a) => SP[a.sp].show && (z.rank >= 3 || scopeZones().includes(SP[a.sp].z)));
    if (!stars.length) return done(L("ZOO_NO_SHOW_ANIMALS"), L("ZOO_YOU_HAVE_NO_PENGUINS_DOLPHINS"));
    if (!useAct()) return;
    const hap = avg(stars, "hap");
    const ok = ch(cl(0.35 + hap / 130, 0.3, 0.92));
    z.care += 1;
    if (ok) {
      z.rep = cl(z.rep + ri(2, 5));
      addMoney(price(ri(800, 3500)));
      if (ch(0.07)) {
        z.fame = cl(z.fame + 12);
        sayIt(L("ZOO_A_CLIP_OF_MY_ANIMAL"));
        return done(L("ZOO_IT_WENT_VIRAL"), L("ZOO_THE_AUDIENCE_LOVED_IT_AND"));
      }
      done(L("ZOO_A_GREAT_SHOW"), L("ZOO_STANDING_ROOM_ONLY_THE_KIDS"));
    } else {
      stars.forEach((a) => (a.hap = cl(a.hap - 4)));
      z.rep = cl(z.rep - 2);
      done(L("ZOO_A_ROUGH_SHOW"), L("ZOO_THE_ANIMALS_WERE_OFF_TODAY"));
    }
  }
  function openBreed() {
    const z = Z();
    const sps = {};
    z.animals.filter((a) => !a.baby && (z.rank >= 3 || scopeZones().includes(SP[a.sp].z))).forEach((a) => (sps[a.sp] = (sps[a.sp] || 0) + 1));
    const ready = Object.keys(sps).filter((k) => sps[k] >= 2 && !z.breeding[k]);
    if (!ready.length) return done(L("ZOO_BREEDING_PROGRAM_2"), L("ZOO_YOU_NEED_AT_LEAST_TWO"));
    now({
      iconSrc: iconUrl(ready[0]),
      title: L("ZOO_BREEDING_PROGRAM_2"),
      lead: L("ZOO_PAIR_TWO_ANIMALS_AND_MANAGE"),
      choices: [
        ...ready.map((k) => [L("ZOO_VIRAL_CHANCE", { N: SP[k].n, ROUND: Math.round(SP[k].viral * 100) }), () => {
          if (!useAct()) return;
          z.breeding[k] = state.age;
          z.care += 1.5;
          done(L("ZOO_PROGRAM_STARTED"), L("ZOO_THE_PAIR_IS_IN_THE", { TO_LOWER_CASE: SP[k].n.toLowerCase() }));
        }]),
        [FL_I18N.L("WAR_AND_BACK"), () => openCare()],
      ],
    });
  }

  // ------------------------------------------------------------------ screens
  const barOld = (label, v, color) => `<div style="margin:3px 0"><span style="font-size:12px;opacity:.8">${esc(label)} ${Math.round(v)}%</span><i style="display:block;height:7px;border-radius:4px;background:#0002;overflow:hidden;margin-top:2px"><u style="display:block;height:100%;width:${Math.max(3, v)}%;background:${color}"></u></i></div>`;
  const bar = (label, v, color, hint) => (window.FL_BARS ? FL_BARS.html(label, v, color, hint) : barOld(label, v, color));
  const col = (v) => (v >= 60 ? "#2fa03b" : v >= 35 ? "#f5841f" : "#b3261e");
  const openScreen = (title, back) => {
    if (typeof screen === "undefined" || typeof sList === "undefined") return false;
    sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
    sBack.onclick = back;
    screen.classList.add("open");
    sList.scrollTop = 0;
    return true;
  };
  const row = (id, ic, t, s) => `<div class="row" data-z="${id}"><img src="${ic}" alt="" style="object-fit:contain"><div class="t"><b>${esc(t)}</b><span>${s}</span></div>${chev()}</div>`;

  function startCareer() {
    const z = Z();
    if (state.age < 16) return note(L("JOBS_AND_TOO_YOUNG_2"), L("ZOO_YOU_NEED_TO_BE_AT"));
    if (state.prison) return note(L("ADOPTION_NOT_POSSIBLE"), L("ZOO_YOU_CANNOT_WORK_AT_A"));
    if (state.job && !state.job.zoo) return note(L("ZOO_YOU_ALREADY_HAVE_A_JOB"), L("ZOO_QUIT_YOUR_CURRENT_JOB_FIRST"));
    if (z.fired && !z.on) z.fired = false;
    z.on = true;
    z.rank = 0;
    z.yrs = 0;
    z.rankYr = 0;
    z.perf = 55;
    z.name = `${state.city || FL_I18N.L("MENUS_AND_CITY")} Zoo`;
    z.zone = pick(Object.keys(ZONES));
    z.left = 4;
    z.care = 0;
    z.last = state.age;
    if (!z.animals.length) seedZoo();
    syncJob(true);
    sayIt(L("ZOO_I_STARTED_VOLUNTEERING_AT", { NAME: z.name }));
    now({ iconSrc: iconUrl("lion"), title: L("ZOO_WELCOME_TO_THE_ZOO"), lead: L("ZOO_YOU_START_AS_A_VOLUNTEER", { NAME: z.name, N: ZONES[z.zone].n }), ok: () => openHub() });
  }

  function openHub() {
    const z = Z();
    if (!z.on) {
      if (!openScreen(FL_I18N.L("ZOO_ZOOKEEPER"), () => typeof openSpecialCareers === "function" && openSpecialCareers())) return;
      sList.innerHTML = `<div class="sec">${FL_I18N.L("MOD_REGISTRY_ZOOKEEPER")}</div>` + row("start", iconUrl("lion"), L("ZOO_START_AT_THE_ZOO"), L("ZOO_BEGIN_AS_A_VOLUNTEER_16")) + `<div class="mm-foot" style="padding:10px 14px;text-align:left">${FL_I18N.L("ZOO_VOLUNTEER_JUNIOR_KEEPER_ZONE_KEEPER")}</div>`;
      sList.querySelector('[data-z="start"]').onclick = startCareer;
      return;
    }
    snd("choice");
    openScreen(FL_I18N.L("ZOO_ZOOKEEPER"), () => typeof openSpecialCareers === "function" && openSpecialCareers());
    const r = RANKS[z.rank];
    const nxt = RANKS[z.rank + 1];
    const my = mine();
    let h = `<div class="sec">${esc(z.name)}</div><div class="row" style="flex-direction:column;align-items:stretch;height:auto;padding:10px 14px"><b>${esc(r.t)}${z.rank >= 2 && z.rank < 3 ? ` · ${ZONES[z.zone].n}` : ""}</b>` + bar(FL_I18N.L("JOBS_AND_PERFORMANCE"), z.perf, col(z.perf)) + bar(L("ZOO_ZOO_REPUTATION"), z.rep, col(z.rep)) + (z.fame > 0 ? bar(FL_I18N.L("SETUP_AND_FAME"), z.fame, "#6b2f8f") : "") + (z.heat > 0 ? bar(FL_I18N.L("ARTTHEFT_HEAT"), z.heat, z.heat >= 60 ? "#b3261e" : "#f5841f") : "") + `<span style="font-size:12px;opacity:.75">${FL_I18N.L("ZOO_YEAR_AT_THE_ZOO_CARE", { YRS: z.yrs, VALUE: z.yrs === 1 ? "" : "s", LEFT: z.left })}</span></div>`;
    h += `<div class="sec">${FL_I18N.L("WAR_AND_WORK")}</div>`;
    h += row("care", iconUrl("zebra"), L("ZOO_CARE_ROUNDS"), L("ZOO_HOURS_LEFT_THIS_YEAR_FEED", { LEFT: z.left }));
    h += row("animals", iconUrl(my[0] ? my[0].sp : "lion"), FL_I18N.L("ZOO_ANIMALS"), L("ZOO_IN_YOUR_SECTION_IN_THE", { LENGTH: my.length, LENGTH_2: z.animals.length }));
    if (z.rank === 4) h += row("budget", "emoji/1f4b0.png", FL_I18N.L("ACTING_BUDGET"), FL_I18N.L("ZOO_CURRENTLY", { L: z.budget === "cut" ? L("ZOO_CUT_MORE_PROFIT_ANIMALS_SUFFER") : z.budget === "good" ? L("ZOO_GENEROUS_ANIMALS_THRIVE") : FL_I18N.L("AVATAR_AND_NORMAL") }));
    h += row("career", iconUrl("lion"), FL_I18N.L("JOBS_AND_CAREER_2"), nxt ? L("ZOO_NEXT_YEARS_PERFORMANCE", { T: nxt.t, YRS: nxt.yrs, PERF: nxt.perf }) : L("ZOO_YOU_RUN_THE_ZOO"));
    h += `<div class="sec">${FL_I18N.L("ZOO_BEYOND_THE_JOB")}</div>`;
    h += row("home", iconUrl("monkey"), L("ZOO_EXOTIC_PETS_AT_HOME"), z.home.length ? L("ZOO_AT_HOME", { LENGTH: z.home.length }) : L("ZOO_BRING_A_PET_HOME"));
    h += row("biz", iconUrl("giraffe"), z.biz ? z.biz.name : L("ZOO_YOUR_OWN_ZOO"), z.biz ? L("ZOO_ANIMALS_REPUTATION", { LENGTH: z.biz.animals.length, ROUND: Math.round(z.biz.rep) }) : L("ZOO_OPEN_ONE_FOR", { MONEY: money(price(450000)) }));
    if (z.rank >= 1 && state.age >= 18) h += row("dark", "emoji/1f43e.png", L("ZOO_EXOTIC_CONTACTS"), z.priv ? L("ZOO_BIG_CATS_2", { NAME: z.priv.name, CATS: z.priv.cats }) : L("ZOO_WHERE_THE_REAL_MONEY_IS"));
    sList.innerHTML = h;
    sList.querySelectorAll("[data-z]").forEach((el) => {
      const k = el.dataset.z;
      el.onclick = () => {
        snd("choice");
        if (k === "care") return openCare();
        if (k === "animals") return openAnimals();
        if (k === "budget") return openBudget();
        if (k === "career") return openCareer();
        if (k === "home") return openHome();
        if (k === "biz") return openBiz();
        if (k === "dark") return openDark();
      };
    });
  }
  function openAnimals() {
    const z = Z();
    openScreen(FL_I18N.L("ZOO_ANIMALS_3"), () => openHub());
    const list = z.animals.slice().sort((a, b) => Number(scopeZones().includes(SP[b.sp].z)) - Number(scopeZones().includes(SP[a.sp].z)) || a.name.localeCompare(b.name));
    sList.innerHTML = `<div class="sec">${FL_I18N.L("ZOO_ANIMALS_2", { LENGTH: z.animals.length })}</div>` + list.map((a) => `<div class="row" data-a="${a.id}"><img src="${iconUrl(a.sp)}" alt="" style="object-fit:contain"><div class="t"><b>${esc(a.name)}${a.baby ? " (baby)" : ""}${a.sick ? " · sick" : ""}</b><span>${esc(SP[a.sp].n)} · ${esc(ZONES[SP[a.sp].z].n)}${scopeZones().includes(SP[a.sp].z) ? " · yours" : ""}</span>${bar(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), a.hap, col(a.hap))}${bar(FL_I18N.L("KID_EVENTS_HEALTH"), a.hea, col(a.hea))}</div></div>`).join("");
  }
  function openBudget() {
    const z = Z();
    const set = (b) => {
      z.budget = b;
      openHub();
    };
    now({
      iconSrc: "emoji/1f4b0.png",
      title: L("ZOO_ZOO_BUDGET"),
      lead: L("ZOO_THE_BOARD_REWARDS_PROFIT_THE"),
      rows: [[FL_I18N.L("SCHOOL_AND_CURRENT"), z.budget === "cut" ? FL_I18N.L("TIMBER_METALS_CUT") : z.budget === "good" ? FL_I18N.L("RELATIONSHIPS_AND_GENEROUS") : FL_I18N.L("AVATAR_AND_NORMAL")]],
      choices: [[L("ZOO_GENEROUS_ANIMALS_THRIVE_SMALL_BONUS"), () => set("good")], [FL_I18N.L("AVATAR_AND_NORMAL"), () => set("normal")], [L("ZOO_CUT_THE_BUDGET_BIG_BONUS"), () => set("cut")], [FL_I18N.L("WAR_AND_BACK"), () => openHub()]],
    });
  }
  function openCareer() {
    const z = Z();
    const nxt = RANKS[z.rank + 1];
    now({
      iconSrc: iconUrl("lion"),
      title: FL_I18N.L("JOBS_AND_CAREER_2"),
      lead: nxt ? L("ZOO_NEXT_STEP_YOU_NEED_YEARS", { T: nxt.t, YRS: nxt.yrs, PERF: nxt.perf, VALUE: nxt.age ? FL_I18N.L("ZOO_MINIMUM_AGE", { AGE: nxt.age }) : "" }) : L("ZOO_YOU_ARE_THE_DIRECTOR_THERE"),
      rows: [[FL_I18N.L("WAR_AND_RANK"), RANKS[z.rank].t], [L("ZOO_YEARS_IN_ROLE"), String(z.yrs - (z.rankYr || 0))], [FL_I18N.L("JOBS_AND_PERFORMANCE"), `${Math.round(z.perf)}%`]],
      choices: [
        [FL_I18N.L("WAR_AND_RESIGN"), () => now({ iconSrc: iconUrl("lion"), title: L("ZOO_RESIGN"), lead: L("ZOO_YOU_WALK_AWAY_FROM_THE"), choices: [[L("ZOO_YES_RESIGN"), () => {
          sayIt(L("ZOO_I_RESIGNED_FROM_THE_ZOO"));
          endJob("resigned");
          screen.classList.remove("open");
        }], [L("SOCIAL_ACCOUNTS_NEVER_MIND"), () => openHub()]] })],
        [FL_I18N.L("WAR_AND_BACK"), () => openHub()],
      ],
    });
  }

  // ------------------------------------------------------------------ hooks
  function boot() {
    if (typeof state === "undefined" || typeof jCard !== "function" || typeof notice !== "function" || typeof sList === "undefined" || typeof openSpecialCareers !== "function" || !document.getElementById("ageBtn")) return setTimeout(boot, 80);
    const orig = openSpecialCareers;
    window.openSpecialCareers = function () {
      const r = orig.apply(this, arguments);
      try {
        const z = state.zoo && state.zoo.on ? state.zoo : null;
        const sub = z ? `${RANKS[z.rank].t} · ${z.name}` : L("ZOO_FEED_HEAL_AND_RUN_A");
        const html = `<div class="row sp-pack" id="spZoo"><img src="${iconUrl("lion")}" alt=""><div class="t"><b>${FL_I18N.L("MOD_REGISTRY_ZOOKEEPER")}</b><span>${esc(sub)}</span></div>${chev()}</div>`;
        const first = sList.querySelector(".sp-pack");
        first ? first.insertAdjacentHTML("beforebegin", html) : sList.insertAdjacentHTML("beforeend", html);
        document.getElementById("spZoo").onclick = () => (snd("choice"), openHub());
      } catch (e) {
        warn("menu", e);
      }
      return r;
    };
    // Assets -> Zoo (the base game shows it as "coming soon")
    const origAssets = window.openAssets;
    if (typeof origAssets === "function")
      window.openAssets = function () {
        const r = origAssets.apply(this, arguments);
        try {
          let el = sList.querySelector('[data-soon="Zoo"]');
          if (!el) {
            const anchor = sList.querySelector("#assetPay") || sList.querySelector("#assetBank");
            if (anchor) {
              anchor.insertAdjacentHTML("afterend", `<div class="row" data-soon="Zoo"><img src="${iconUrl("lion")}" alt=""><div class="t"><b>${FL_I18N.L("HOUSING_CARS_ZOO")}</b><span>${Z().biz ? esc(Z().biz.name) : L("HOUSING_CARS_PURCHASE_A_ZOO")}</span></div>${chev()}</div>`);
              el = sList.querySelector('[data-soon="Zoo"]');
            }
          }
          if (el) {
            const im = el.querySelector("img");
            if (im) im.src = iconUrl("lion");
            const seal = el.querySelector(".seal");
            if (seal) seal.remove();
            const sp = el.querySelector(".t span");
            if (sp) sp.textContent = Z().biz ? Z().biz.name : L("HOUSING_CARS_PURCHASE_A_ZOO");
            el.onclick = () => (snd("choice"), openBiz());
          }
        } catch (e) {
          warn("assets", e);
        }
        return r;
      };
    const origJob = window.openJobScreen;
    if (typeof origJob === "function")
      window.openJobScreen = function () {
        if (state.job && state.job.zoo) return openHub();
        return origJob.apply(this, arguments);
      };
    document.getElementById("ageBtn").addEventListener("click", () =>
      setTimeout(() => {
        try {
          tick();
        } catch (e) {
          warn("tick", e);
        }
      }, 500),
    );
    console.log("[zoo] loaded");
  }
  window.FL_ZOO = {
    open: () => openHub(),
    state: () => Z(),
    tick,
    start: startCareer,
    eventNow: (id) => (EVENTS[id] ? EVENTS[id].run() : null),
    custom: CUSTOM,
    openZoo: () => openBiz(),
    SP,
  };
  boot();
})();
