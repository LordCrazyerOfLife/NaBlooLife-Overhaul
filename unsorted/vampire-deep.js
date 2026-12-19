/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
// Vampire deep systems: progeny orders, haven, blood types, hunter factions, sects,
// torpor/memory, vampire economy, shapeshifting, extra curses, powers and blood rituals.
(() => {
  const C = window.VAMPIRE_CORE;
  const X = window.VAMPIRE_EXP;
  if (!C || !X) return;
  const { e, I, B, x, n, F, a, o, r, s, l, c, D, m, d, k } = C;
  const active = () => C.t();
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const money = (v) => (typeof usd === "function" ? usd(v) : "$" + Math.round(v));
  const playSnd = (name) => {
    try {
      play(name);
    } catch {}
  };
  const sayDone = (txt) => {
    try {
      say(txt);
    } catch {}
  };
  const refreshStats = () => {
    try {
      renderStats();
    } catch {}
  };
  const notify = (title, text, ess) => {
    refreshStats();
    try {
      notice(title, text, null, true, ess ? D(e().essence) : "");
    } catch {}
  };
  const DOTS_HTML = typeof DOTS !== "undefined" ? DOTS : typeof CHEV !== "undefined" ? CHEV : "";
  const BACK_HTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "";
  const listEl = () => document.getElementById("sList") || (typeof sList !== "undefined" ? sList : null);
  const ageOf = (p) => (p && p.ageOffset != null ? state.age + p.ageOffset : p && p.off != null ? state.age + p.off : p && typeof p.age === "number" ? p.age : 30);
  const nameOf = (p) => `${(p && p.first) || "Someone"} ${(p && p.last) || ""}`.trim();
  const pr = (p) => s((p && p.g) || "m");
  const openVampMenu = () => {
    try {
      window.VAMPIRE.openVampire();
    } catch {}
  };
  const prep = (title, back) => {
    const t = typeof sTitle !== "undefined" ? sTitle : document.getElementById("sTitle");
    const sb = typeof sBack !== "undefined" ? sBack : document.getElementById("sBack");
    const list = listEl();
    if (t) t.textContent = title;
    try {
      if (typeof sSub !== "undefined" && sSub) sSub.style.display = "none";
    } catch {}
    if (sb) {
      sb.innerHTML = BACK_HTML;
      sb.onclick = back;
    }
    try {
      screen.classList.add("open");
    } catch {}
    return list;
  };
  const uniq = (arr) => [...new Set(arr)];

  // ================================================================ extra curses
  const DEEP_CURSES = {
    "Silver Burn": "silver weapons tear your flesh — you lose 10% chance in hunter fights",
    "Iron Weakness": "cold iron saps you — you lose 6% Essence every year you spend in prison",
    "Threshold Bound": "you cannot enter a home uninvited — hunting gives 15% less Essence",
    Mirrorless: "humans cannot hold your face in memory — human relationships fade faster",
    "Counting Madness": "you must count everything — each year there is a 12% chance you lose the year to obsession",
    "Moon Frenzy": "the full moon pulls at your blood — each year there is a 12% chance you gain Notoriety",
    "Rotting Touch": "your touch sickens the living — humans you feed on grow to hate you faster",
    "Hunter's Mark": "every hunter organisation learns about you 35% faster",
  };
  try {
    Object.assign(C.d, DEEP_CURSES);
  } catch {}
  const hasCurse = (v, name) => v && !v.lord && !v.curseBroken && v.curse === name;

  // ================================================================ blood types
  const BLOOD = {
    "O+": { rarity: "Common", mult: 1.0, price: 300, weight: 36, pref: ["dhampir"], desc: "The common blood. Nobody turns it down." },
    "A+": { rarity: "Common", mult: 1.0, price: 300, weight: 32, pref: ["moroi"], desc: "Calm and steady. Moroi blood-sorcerers savour it." },
    "B+": { rarity: "Uncommon", mult: 1.1, price: 550, weight: 10, pref: ["nosferatu"], desc: "Sharp and wild. The hidden ones love it." },
    "O-": { rarity: "Rare", mult: 1.35, price: 1100, weight: 7, pref: ["strigoi", "dhampir"], desc: "Universal donor blood. Every predator wants it." },
    "A-": { rarity: "Rare", mult: 1.25, price: 950, weight: 6, pref: ["moroi", "malkavian"], desc: "Thin, clean, and prized by seers." },
    "B-": { rarity: "Rare", mult: 1.3, price: 1000, weight: 4, pref: ["nosferatu"], desc: "Rare and bitter. It sharpens the senses." },
    "AB+": { rarity: "Very Rare", mult: 1.5, price: 1900, weight: 3, pref: ["dracul", "malkavian"], desc: "The blood of kings. Rare and intoxicating." },
    "AB-": { rarity: "Very Rare", mult: 1.6, price: 2200, weight: 2, pref: ["dracul"], desc: "The rarest blood on Earth. A single bag is a treasure." },
  };
  const BLOOD_IDS = Object.keys(BLOOD);
  const BLOOD_TOTAL_W = BLOOD_IDS.reduce((n2, id) => n2 + BLOOD[id].weight, 0);
  function randomBloodType() {
    let roll = Math.random() * BLOOD_TOTAL_W;
    for (const id of BLOOD_IDS) {
      roll -= BLOOD[id].weight;
      if (roll <= 0) return id;
    }
    return "O+";
  }
  function qualityOfHealth(hp) {
    const v = typeof hp === "number" ? hp : 70;
    return clamp(1 + Math.floor(v / 20), 1, 5);
  }
  let bagSeq = 0;
  function makeBag(type, q, source) {
    return { id: `bag${state.age}_${++bagSeq}_${Math.random().toString(36).slice(2, 6)}`, type: BLOOD[type] ? type : randomBloodType(), q: clamp(q || rint(1, 5), 1, 5), src: source || "unknown" };
  }
  const bagCap = (v) => 4 + (v.deep.haven.lab || 0) * 3 + (v.bloodline === "dracul" ? 2 : 0);

  // ================================================================ powers (trees)
  const DEEP_POWERS = {
    shadowsight: { id: "shadowsight", name: "Night Sight", icon: "emoji/1f441-fe0f.png", cost: 10, cd: 2, desc: "Your eyes open to the dark. Passive: +3% flee and +2% hunter fights per level. Active: scout for blood and hunter movements." },
    beastcommand: { id: "beastcommand", name: "Beast Command", icon: "emoji/1f43a.png", cost: 12, cd: 2, desc: "Animals obey. Active: send beasts to fetch a blood bag or harass hunters." },
    shadowstep: { id: "shadowstep", name: "Shadow Step", icon: "emoji/1f4a8.png", cost: 12, cd: 2, desc: "Step through darkness. Active: slip out of danger, drop Notoriety and hide from hunter heat." },
    bloodcraft: { id: "bloodcraft", name: "Crimson Craft", icon: a("blood"), cost: 10, cd: 1, desc: "You refine blood like a sommelier. Passive: powers cost 3% less Essence per level and bags give +8% more Essence per level. Active: convert a bag into a finer one." },
    dreadaura: { id: "dreadaura", name: "Dread Aura", icon: "emoji/1f480.png", cost: 14, cd: 3, desc: "Mortals flinch. Active: terrify a crowd, raising fear and lowering hunter pressure." },
    soulthirst: { id: "soulthirst", name: "Soul Thirst", icon: a("fangs"), cost: 14, cd: 2, desc: "You drink more than blood. Passive: +8% Essence from hunting per level. Active: devour a bag to heal and gain Essence." },
  };
  const DEEP_POWER_IDS = Object.keys(DEEP_POWERS);
  const dpCost = (p, lv) => Math.max(4, p.cost - (lv - 1) * 2);
  const dpCd = (p, v) => Math.max(1, p.cd - (v.bloodline === "moroi" ? 1 : 0));

  // ================================================================ haven
  const HAVEN_TIERS = [
    { name: "Basement Lair", cost: 25000, defend: 8, desc: "A dry cellar under a dead landlord's building." },
    { name: "Old Mansion", cost: 150000, defend: 18, desc: "A gothic mansion with shutters that never open." },
    { name: "Vampire Castle", cost: 1500000, defend: 35, desc: "A fortress on the hill that eats the curious." },
  ];
  const HAVEN_UP = {
    coffer: { name: "Blood Coffer", cost: 18000, desc: "A hidden vault. Each level pays passive money every year." },
    lab: { name: "Blood Laboratory", cost: 26000, desc: "Each level adds 3 bag slots and collects 1 fresh bag per year." },
    cells: { name: "Holding Cells", cost: 22000, desc: "Each level lets you keep 2 prisoners for feeding and sacrifices." },
    defenses: { name: "Defenses", cost: 30000, desc: "Traps, wards and reinforced doors. Each level adds 12 defense against raids." },
  };
  const GHOUL_NAMES = { m: ["Renfield", "Igor", "Marlow", "Crispin", "Dorian", "Silas", "Bram", "Gideon"], f: ["Mina", "Lucy", "Lavinia", "Nadia", "Sable", "Carmen", "Elsa", "Ivy"] };
  const GHOUL_SURNAMES = ["Harker", "Croft", "Moor", "Vance", "Keller", "Black", "Ward", "Frost", "Marsh", "Dunn"];
  function makeGhoul(spy) {
    const g = Math.random() < 0.5 ? "m" : "f";
    return {
      id: `gh${state.age}_${Math.random().toString(36).slice(2, 6)}`,
      first: any(GHOUL_NAMES[g]),
      last: any(GHOUL_SURNAMES),
      g,
      loyalty: rint(45, 75),
      role: spy ? "infiltrator" : "guard",
      spy: !!spy,
      found: false,
      since: state.age,
    };
  }

  // ================================================================ hunter factions
  const HUNTER_ORGS = {
    vanhelsing: { id: "vanhelsing", name: "Van Helsing Institute", icon: a("crossbow"), aggression: 1.0, desc: "Old money and older grudges. They hunt with silver and scripture.", leaders: { m: ["Abraham", "Gabriel", "Mortimer"], f: ["Evelyn", "Hanna", "Clara"] } },
    inquisition: { id: "inquisition", name: "Order of the Inquisition", icon: "emoji/26ea.png", aggression: 0.85, desc: "The Church's iron fist. They bless water, burn nests and keep archives.", leaders: { m: ["Tomas", "Ignacio", "Matteo"], f: ["Isabel", "Letizia", "Rosa"] } },
    taskforce: { id: "taskforce", name: "Special Police Task Force", icon: "emoji/1f693.png", aggression: 0.75, desc: "A government unit that treats vampires as a public safety problem.", leaders: { m: ["Grant", "Derek", "Owen"], f: ["Maya", "Sharon", "Dana"] } },
  };
  const ORG_IDS = Object.keys(HUNTER_ORGS);
  const LEADER_SURNAMES = ["Van Helsing", "Kruger", "Moretti", "Cross", "Sloane", "Valdez", "Morris", "Duval", "Brandt", "Falk"];
  function makeLeader(org) {
    const g = Math.random() < 0.5 ? "m" : "f";
    return { first: any(HUNTER_ORGS[org].leaders[g]), last: any(LEADER_SURNAMES), g, power: rint(35, 80), age: rint(35, 65) };
  }

  // ================================================================ sects
  const SECTS = {
    camarilla: {
      id: "camarilla",
      name: "The Crimson Court",
      style: "Camarilla",
      icon: a("council"),
      desc: "The old aristocracy of the night. They keep the Masquerade, hold Elysium and punish anyone who breaks the silence.",
      bonus: "Elysium court, rank titles and protection from the Camarilla's enemies. Your Masquerade matters most here.",
    },
    sabbat: {
      id: "sabbat",
      name: "The Sabbath",
      style: "Sabbat",
      icon: a("fangs"),
      desc: "The sword of the night. They revel in the beast, reject the Masquerade and wage open war on the hunters and the Court.",
      bonus: "+15% Essence from hunting and +10% in sect wars. Hunters heat rises faster.",
    },
    anarch: {
      id: "anarch",
      name: "The Free Blood",
      style: "Anarch",
      icon: "emoji/1f525.png",
      desc: "Young vampires who refuse both thrones. They trade favours, protect each other and hate being told what to do.",
      bonus: "+20% passive money from businesses and cheaper truces with hunters, but no court protection.",
    },
  };
  const SECT_IDS = Object.keys(SECTS);
  const SECT_RANKS = [
    [0, "Outsider"],
    [10, "Neonate"],
    [25, "Ancilla"],
    [50, "Elder"],
    [85, "Primogen"],
    [130, "Prince"],
  ];
  const sectRank = (st) => {
    let title = "Outsider";
    for (const [need, name] of SECT_RANKS) if ((st || 0) >= need) title = name;
    return title;
  };
  const nextSectRank = (st) => {
    for (const [need, name] of SECT_RANKS) if ((st || 0) < need) return `${need - (st || 0)} standing to ${name}`;
    return "The night itself bows to you";
  };

  // ================================================================ businesses
  const BIZ = {
    nightclub: { id: "nightclub", name: "Nightclub", icon: "emoji/1f3b6.png", baseCost: 90000, income: 14000, heat: 2, desc: "A club that never closes. The VIP room has a very private menu." },
    funeral: { id: "funeral", name: "Funeral Home", icon: "emoji/26b0-fe0f.png", baseCost: 60000, income: 10000, heat: 1, desc: "Fresh arrivals, quiet parking and no questions." },
    bloodbank: { id: "bloodbank", name: "Illegal Blood Bank", icon: a("blood"), baseCost: 220000, income: 34000, heat: 5, desc: "A private bank for buyers who pay cash and never ask about donors." },
    trafficking: { id: "trafficking", name: "Blood Trafficking Ring", icon: a("coffin"), baseCost: 380000, income: 62000, heat: 9, desc: "Trucks cross borders full of cold bags. The money is enormous and so is the risk." },
  };
  const BIZ_IDS = Object.keys(BIZ);

  // ================================================================ shapeshifting
  const SHIFTS = {
    bat: { id: "bat", name: "Bat Form", icon: a("bat"), desc: "Fly over the city, scout and escape. +35% flee from hunters.", cost: 5 },
    wolf: { id: "wolf", name: "Wolf Form", icon: "emoji/1f43a.png", desc: "Track and hunt. +25% Essence from hunting and +20% hunter fights.", cost: 6 },
    mist: { id: "mist", name: "Mist Form", icon: "emoji/1f4a8.png", desc: "Slip through cracks, avoid damage and vanish. +35% flee and safer raids.", cost: 5 },
  };
  const SHIFT_IDS = Object.keys(SHIFTS);

  // ================================================================ rituals
  const RITUALS = {
    sacrifice: { id: "sacrifice", name: "Sacrifice to the Night", icon: a("fangs"), desc: "Kill a prisoner in the cells. Gain Essence, bloodline XP and Notoriety.", needPrisoner: true },
    communion: { id: "communion", name: "Blood Communion", icon: a("blood"), desc: "Drink 2 stored bags in a ritual circle. Gain Essence and ease addiction.", bags: 2 },
    invocation: { id: "invocation", name: "Invocation of Shadows", icon: "emoji/1f52e.png", desc: "Spend 20% Essence and 1 bag to ask the dark for a boon.", essence: 20, bags: 1 },
    century: { id: "century", name: "Rite of the Stolen Century", icon: "emoji/23f3.png", desc: "Spend 25% Essence to restore memory and calm the mind.", essence: 25 },
    feast: { id: "feast", name: "Blood Feast", icon: a("coffin-progeny"), desc: "Consume 3 stored bags in one dark celebration. Huge Essence gain.", bags: 3 },
  };
  const RITUAL_IDS = Object.keys(RITUALS);

  // ================================================================ state repair
  function ensureDeep(v) {
    if (!v || typeof v !== "object") return null;
    const d2 = (v.deep = v.deep && typeof v.deep === "object" ? v.deep : {});
    d2.blood = d2.blood && typeof d2.blood === "object" ? d2.blood : {};
    if (!Array.isArray(d2.blood.bags)) d2.blood.bags = [];
    d2.blood.addiction = d2.blood.addiction && typeof d2.blood.addiction === "object" ? d2.blood.addiction : { type: null, level: 0, last: -99 };
    if (typeof d2.blood.addiction.level !== "number") d2.blood.addiction.level = 0;
    d2.haven = d2.haven && typeof d2.haven === "object" ? d2.haven : {};
    if (typeof d2.haven.owned !== "boolean") d2.haven.owned = false;
    if (typeof d2.haven.tier !== "number") d2.haven.tier = 0;
    d2.haven.upgrades = d2.haven.upgrades && typeof d2.haven.upgrades === "object" ? d2.haven.upgrades : {};
    for (const k2 of Object.keys(HAVEN_UP)) d2.haven.upgrades[k2] = clamp(Number(d2.haven.upgrades[k2]) || 0, 0, 3);
    d2.haven.tier = clamp(Number(d2.haven.tier) || 0, 0, HAVEN_TIERS.length);
    if (!Array.isArray(d2.haven.ghouls)) d2.haven.ghouls = [];
    if (!Array.isArray(d2.haven.prisoners)) d2.haven.prisoners = [];
    d2.hunters = d2.hunters && typeof d2.hunters === "object" ? d2.hunters : {};
    d2.hunters.orgs = d2.hunters.orgs && typeof d2.hunters.orgs === "object" ? d2.hunters.orgs : {};
    for (const id of ORG_IDS) {
      const org = (d2.hunters.orgs[id] = d2.hunters.orgs[id] && typeof d2.hunters.orgs[id] === "object" ? d2.hunters.orgs[id] : {});
      if (typeof org.heat !== "number" || !Number.isFinite(org.heat)) org.heat = 0;
      if (typeof org.truce !== "number" || !Number.isFinite(org.truce)) org.truce = 0;
      if (!org.leader) org.leader = makeLeader(id);
      if (typeof org.leader.power !== "number") org.leader.power = 50;
    }
    d2.sect = d2.sect && typeof d2.sect === "object" ? d2.sect : {};
    if (!SECTS[d2.sect.id]) d2.sect.id = null;
    if (typeof d2.sect.standing !== "number" || !Number.isFinite(d2.sect.standing)) d2.sect.standing = 0;
    if (typeof d2.sect.masq !== "number" || !Number.isFinite(d2.sect.masq)) d2.sect.masq = 100;
    d2.sect.masq = clamp(d2.sect.masq, 0, 100);
    if (d2.sect.war === undefined) d2.sect.war = null;
    if (!Array.isArray(d2.sect.moles)) d2.sect.moles = [];
    d2.dark = d2.dark && typeof d2.dark === "object" ? d2.dark : {};
    if (d2.dark.torpor === undefined) d2.dark.torpor = null;
    if (typeof d2.dark.memory !== "number" || !Number.isFinite(d2.dark.memory)) d2.dark.memory = 100;
    d2.dark.memory = clamp(d2.dark.memory, 0, 100);
    if (!Array.isArray(d2.dark.rivals)) d2.dark.rivals = [];
    d2.biz = d2.biz && typeof d2.biz === "object" ? d2.biz : {};
    for (const id of BIZ_IDS) {
      const b = (d2.biz[id] = d2.biz[id] && typeof d2.biz[id] === "object" ? d2.biz[id] : { lv: 0 });
      if (typeof b.lv !== "number") b.lv = 0;
      b.lv = clamp(b.lv, 0, 5);
    }
    if (!d2.shift || !SHIFTS[d2.shift.type]) d2.shift = null;
    d2.powers = d2.powers && typeof d2.powers === "object" ? d2.powers : {};
    for (const id of DEEP_POWER_IDS) {
      const p = d2.powers[id];
      if (p && typeof p === "object") {
        p.lv = clamp(Number(p.lv) || 0, 0, 5);
        if (typeof p.last !== "number") p.last = -99;
      }
    }
    d2.rites = d2.rites && typeof d2.rites === "object" ? d2.rites : {};
    for (const p of v.progeny || []) {
      if (!p || typeof p !== "object") continue;
      if (typeof p.loyalty !== "number") p.loyalty = clamp(typeof p.rel === "number" ? p.rel : 55, 0, 100);
      if (typeof p.xp !== "number") p.xp = 0;
      if (!p.order) p.order = "idle";
      if (typeof p.dead !== "boolean") p.dead = !!p.dead;
      if (!p.bloodline) p.bloodline = v.bloodline;
      if (typeof p.turned !== "number") p.turned = state.age - Math.max(0, ageOf(p) - 20);
    }
    return d2;
  }
  const deepOf = () => {
    try {
      const v = X.ensureVamp ? X.ensureVamp() : e();
      return v && active() ? ensureDeep(v) : null;
    } catch {
      return null;
    }
  };
  const PR_RANKS = [
    [0, "Fledgling"],
    [5, "Adept"],
    [12, "Elder Spawn"],
    [25, "Ancient"],
    [45, "Blood Saint"],
  ];
  const prRank = (xp) => {
    let t = "Fledgling";
    for (const [need, name] of PR_RANKS) if ((xp || 0) >= need) t = name;
    return t;
  };
  const prNext = (xp) => {
    for (const [need, name] of PR_RANKS) if ((xp || 0) < need) return `${need - (xp || 0)} XP to ${name}`;
    return "Blood Saint — nothing left to teach";
  };
  const progAge = ageOf;

  // ================================================================ menu injection
  function injectDeep(list) {
    if (!active() || !list || list.querySelector("[data-vdeep]")) return;
    const v = e();
    if (!v) return;
    const d2 = ensureDeep(v);
    const progAlive = v.progeny.filter((p) => !p.dead).length;
    const havenTxt = d2.haven.owned ? HAVEN_TIERS[Math.max(0, d2.haven.tier - 1)].name : "No haven yet";
    const blood = d2.blood.bags.length;
    const sectTxt = d2.sect.id ? `${SECTS[d2.sect.id].name} · ${sectRank(d2.sect.standing)}` : "Unbound";
    const torpTxt = d2.dark.torpor ? `Torpor (${d2.dark.torpor.turns} yr left)` : `Memory ${Math.round(d2.dark.memory)}%`;
    const bizCount = BIZ_IDS.filter((id) => d2.biz[id] && d2.biz[id].lv > 0).length;
    const shiftTxt = d2.shift ? SHIFTS[d2.shift.type].name : "Human guise";
    const row = (key, icon, title, sub) => `<div class="row" data-vdeep="${key}"><img src="${icon}"><div class="t"><b>${title}</b><span>${sub}</span></div>${DOTS_HTML}</div>`;
    const html =
      `<div class="sec">Blood &amp; Power</div>` +
      row("prog", a("coffin-progeny"), `Progeny Orders <em>(${progAlive}/${C.VM("progenyCap", 50)})</em>`, "Give orders, train, convert with a bloodline") +
      row("haven", a("castle"), `Haven <em>(${havenTxt})</em>`, "Upgrades, ghouls, cells and defenses against raids") +
      row("blood", a("blood"), `Blood Types <em>(${blood}/${bagCap(v)} bags)</em>`, "O/A/B/AB, quality, preferences and addiction") +
      row("hunters", a("crossbow"), "Hunter Factions", `Heat: ${ORG_IDS.map((id) => `${HUNTER_ORGS[id].name.split(" ")[0]} ${Math.round(d2.hunters.orgs[id].heat)}`).join(" · ")}`) +
      row("sect", a("council"), `Sect &amp; Elysium <em>(${sectTxt})</em>`, `Masquerade ${Math.round(d2.sect.masq)}%${d2.sect.war ? " · Sect war!" : ""}`) +
      row("dark", "emoji/1f319.png", `Torpor &amp; Memory <em>(${torpTxt})</em>`, "Long sleep, lost memories and rivals") +
      row("biz", "emoji/1f4b0.png", `Vampire Businesses <em>(${bizCount}/4)</em>`, "Nightclub, funeral home, blood bank and trafficking") +
      row("shift", "emoji/1f43a.png", `Shapeshifting <em>(${shiftTxt})</em>`, "Bat, wolf and mist forms with real actions") +
      row("ritual", "emoji/1f52e.png", "Blood Rituals", "Sacrifices, invocations and dark rites") +
      row("powers", a("fangs"), `Forbidden Powers <em>(${DEEP_POWER_IDS.filter((id) => d2.powers[id] && d2.powers[id].lv > 0).length}/${DEEP_POWER_IDS.length})</em>`, "New powers with their own upgrade trees");
    list.insertAdjacentHTML("beforeend", html);
    list.querySelectorAll("[data-vdeep]").forEach((el) => {
      el.onclick = () => {
        playSnd("choice");
        const key = el.getAttribute("data-vdeep");
        if (key === "prog") openProgeny();
        else if (key === "haven") openHaven();
        else if (key === "blood") openBlood();
        else if (key === "hunters") openHunters();
        else if (key === "sect") openSect();
        else if (key === "dark") openDark();
        else if (key === "biz") openBiz();
        else if (key === "shift") openShift();
        else if (key === "ritual") openRituals();
        else if (key === "powers") openDeepPowers();
      };
    });
  }

  // ================================================================ PROGENY
  function openProgeny() {
    const v = e();
    const d2 = deepOf();
    if (!v || !d2) return;
    const list = prep("PROGENY ORDERS", openVampMenu);
    if (!list) return;
    const alive = v.progeny.filter((p) => !p.dead);
    const dead = v.progeny.filter((p) => p.dead);
    const orderLabel = { idle: "Idle", hunt: "Hunting", spy: "Spying", protect: "Protecting haven", train: "Training" };
    list.innerHTML =
      `<div class="row" data-pconv="1"><img src="${a("fangs")}"><div class="t"><b>Turn a human <em>(12% Essence)</em></b><span>Choose a human and choose which bloodline they inherit</span></div>${DOTS_HTML}</div>` +
      `<div class="sec">Living Progeny (${alive.length})</div>` +
      (alive.length
        ? alive
            .map((p) => {
              const idx = v.progeny.indexOf(p);
              const loyalty = Math.round(p.loyalty);
              const warn = loyalty < 25 ? " · <b>BETRAYAL RISK</b>" : loyalty < 45 ? " · restless" : "";
              return `<div class="row sm" data-pgdeep="${idx}"><i class="vfc" data-i="${idx}"></i><div class="t"><b>${nameOf(p)} <em>(${Math.round(progAge(p))}, ${X.BLOODLINES[p.bloodline] ? X.BLOODLINES[p.bloodline].name : "Strigoi"} · ${prRank(p.xp)})</em></b><span>${orderLabel[p.order] || "Idle"} · Loyalty ${loyalty}%${warn}</span></div>${DOTS_HTML}</div>`;
            })
            .join("")
        : `<div class="row dis"><img src="${a("coffin-progeny")}"><div class="t"><b>No living progeny</b><span>Turn a human to start your bloodline</span></div></div>`) +
      (dead.length ? `<div class="sec">Lost Progeny (${dead.length})</div>` + dead.slice(-6).map((p) => `<div class="row sm dis"><img src="${a("coffin-progeny")}"><div class="t"><b>${nameOf(p)} <em>(${p.deathCause || "gone"})</em></b><span>${p.deathYear ? `Year ${p.deathYear}` : ""}</span></div></div>`).join("") : "");
    list.querySelectorAll("i.vfc").forEach((el) => {
      const p = v.progeny[+el.dataset.i];
      if (p) el.replaceWith(k(p, p.loyalty < 30 ? "sad" : "happy"));
    });
    list.querySelector("[data-pconv]").onclick = () => {
      playSnd("choice");
      openConvertPicker();
    };
    list.querySelectorAll("[data-pgdeep]").forEach((el) => {
      el.onclick = () => {
        playSnd("choice");
        openProgenyDetail(+el.getAttribute("data-pgdeep"));
      };
    });
    list.scrollTop = 0;
  }

  function openConvertPicker() {
    const list = prep("TURN A HUMAN", openProgeny);
    if (!list) return;
    const people = X.targets(true);
    if (!people.length) {
      list.innerHTML = `<div class="sec">No humans available</div><div class="row sm dis"><img src="${a("fangs")}"><div class="t"><b>No one to turn</b><span>Make friends, lovers or family first.</span></div></div>`;
      return;
    }
    list.innerHTML = `<div class="sec">Choose a human</div>` + people.map((t, i) => `<div class="row sm" data-cv="${i}"><img src="${a("fangs")}"><div class="t"><b>${nameOf(t.p)} <em>(${ageOf(t.p)}, ${t.kind})</em></b><span>Human · ${t.p.job || "unknown"}</span></div>${DOTS_HTML}</div>`).join("");
    list.querySelectorAll("[data-cv]").forEach((el) => {
      el.onclick = () => {
        playSnd("choice");
        const t = people[+el.getAttribute("data-cv")];
        if (t) openBloodlineChoice(t.p, ageOf(t.p));
      };
    });
    list.scrollTop = 0;
  }

  function openBloodlineChoice(target, age) {
    const v = e();
    if (!v || !target) return;
    const choices = [
      [`Inherit your bloodline (${C.L(12)}% Essence)`, () => convertTarget(target, v.bloodline, false, age)],
    ];
    for (const id of X.BL_IDS) {
      if (id === v.bloodline) continue;
      choices.push([`Force ${X.BLOODLINES[id].name} (${C.L(16)}% Essence)`, () => convertTarget(target, id, true, age)]);
    }
    F({
      person: { name: nameOf(target), look: target.look, g: target.g, age, mood: "happy" },
      iconSrc: a("fangs"),
      title: "Choose Bloodline",
      close: () => openProgeny(),
      lead: `You are about to turn <b>${nameOf(target)}</b>. Choose which bloodline will flow in ${pr(target).his} veins.<br><br>Inheriting your own bloodline is safer. Forcing another is harder and angers the old blood.`,
      rows: [
        ["Your Bloodline", X.BLOODLINES[v.bloodline] ? X.BLOODLINES[v.bloodline].name : "Unknown"],
        ["Target Age", age],
      ],
      choices,
    });
  }

  function convertTarget(target, bloodlineId, forced, age) {
    const v = e();
    const d2 = deepOf();
    if (!v || !d2 || !target) return false;
    if (age != null && age < 18) {
      notify("Too young", `${nameOf(target)} is too young to be turned.`);
      return false;
    }
    if (v.progeny.filter((p) => !p.dead).length >= C.VM("progenyCap", 50)) {
      notify("Bloodline full", "You cannot control more progeny.");
      return false;
    }
    const cost = forced ? 16 : 12;
    if (!I(cost, `turn ${nameOf(target)}`)) return false;
    const odds = clamp((forced ? 0.5 : 0.68) + (v.bloodline === "dracul" ? 0.08 : 0) - ((target.health != null ? target.health : 60) < 30 ? 0.12 : 0), 0.15, 0.95);
    if (!chance(odds)) {
      C.x(forced ? 5 : 3);
      if (typeof target.rel === "number") target.rel = Math.max(0, target.rel - rint(8, 16));
      sayDone(`${nameOf(target)} rejected the bite and fled.`);
      notify("The blood didn't take", `${nameOf(target)} thrashed free and ran, bleeding and screaming. <b>Notoriety +, relationship damaged.</b>`, true);
      openProgeny();
      return false;
    }
    target.look = { ...(target.look || {}), vamp: true };
    target.vampire = true;
    if (target.health != null) target.health = 100;
    const prog = {
      first: target.first,
      last: target.last,
      g: target.g,
      off: age - state.age,
      look: { ...(target.look || {}), vamp: true },
      rel: rint(40, 70),
      loyalty: rint(50, 70),
      xp: 0,
      order: "idle",
      turned: state.age,
      curse: v.curse,
      power: any(Object.keys(m)),
      form: any(C.u),
      bloodline: X.BLOODLINES[bloodlineId] ? bloodlineId : v.bloodline,
      sex: target.sex || "Straight",
      looks: target.looks || rint(40, 90),
      smarts: target.smarts || rint(40, 90),
      health: 100,
      job: "Vampire",
      vampNpc: true,
      dead: false,
    };
    v.progeny.push(prog);
    v.converted = (v.converted || 0) + 1;
    try {
      C.Z("convert", target);
    } catch {}
    C.x(forced ? rint(4, 7) : rint(2, 5));
    playSnd("vConvert");
    const bl = X.BLOODLINES[prog.bloodline] || X.BLOODLINES.strigoi;
    sayDone(`I turned ${nameOf(target)} into a ${bl.name} vampire.`);
    notify("New progeny", `${nameOf(target)} dies in your arms and wakes with red eyes. ${pr(target).He} is now a <b>${bl.name}</b> vampire in your progeny.`, true);
    openProgeny();
    return true;
  }

  function setProgenyOrder(p, order) {
    if (!p || p.dead) return false;
    if (p.orderYear === state.age) {
      notify("Already ordered", `${p.first} already has an order this year.`);
      return false;
    }
    p.order = order;
    p.orderYear = state.age;
    const labels = { idle: "stand down", hunt: "hunt for blood", spy: "watch the hunters", protect: "guard the haven", train: "train in the dark" };
    sayDone(`I ordered my progeny ${p.first} to ${labels[order] || order}.`);
    notify("Order given", `${p.first} nods and disappears into the night to ${labels[order] || order}.`, true);
    return true;
  }

  function trainProgeny(p) {
    if (!p || p.dead) return false;
    if (p.trainYear === state.age) {
      notify("Already trained", `You already trained ${p.first} this year.`);
      return false;
    }
    if (!I(4, "train a progeny")) return false;
    const gain = rint(2, 4) + (p.order === "train" ? 2 : 0);
    const before = prRank(p.xp);
    p.xp = (p.xp || 0) + gain;
    p.trainYear = state.age;
    p.loyalty = clamp(p.loyalty + rint(2, 6), 0, 100);
    const after = prRank(p.xp);
    playSnd("vContribute");
    sayDone(`I trained my progeny ${p.first} in the old ways.`);
    notify("Training", `${p.first} learned to kill faster and hide better. <b>+${gain} XP</b>.${before !== after ? `<br><br>Rank up: <b>${after}</b>!` : ""}`, true);
    return true;
  }

  function openProgenyDetail(idx) {
    const v = e();
    const p = v && v.progeny[idx];
    if (!p) return;
    const bl = X.BLOODLINES[p.bloodline] || X.BLOODLINES.strigoi;
    const choices = [
      ["Order: Hunt", () => {
        if (setProgenyOrder(p, "hunt")) openProgenyDetail(idx);
      }],
      ["Order: Spy on hunters", () => {
        if (setProgenyOrder(p, "spy")) openProgenyDetail(idx);
      }],
      ["Order: Protect the haven", () => {
        if (setProgenyOrder(p, "protect")) openProgenyDetail(idx);
      }],
      ["Order: Train", () => {
        if (setProgenyOrder(p, "train")) openProgenyDetail(idx);
      }],
      ["Order: Stand down", () => {
        if (setProgenyOrder(p, "idle")) openProgenyDetail(idx);
      }],
      ["Train them now (4% Essence)", () => {
        if (trainProgeny(p)) openProgenyDetail(idx);
      }],
      ["Give your blood (2% Essence, once a year)", () => {
        if (p.fedYear === state.age) return notify("Already fed", `${p.first} already drank from you this year.`);
        if (!I(2, `feed ${p.first}`)) return;
        p.fedYear = state.age;
        p.loyalty = clamp(p.loyalty + rint(6, 12), 0, 100);
        p.rel = n(p.rel + rint(3, 8));
        sayDone(`I gave my blood to my progeny ${p.first}.`);
        notify("Blood given", `${p.first} drinks from your wrist. Loyalty rises.`, true);
        openProgenyDetail(idx);
      }],
      ["Sever the bond", () => {
        p.dead = false;
        v.progeny.splice(idx, 1);
        sayDone(`I severed my connection with ${nameOf(p)}.`);
        notify("Severed", `You cut ${nameOf(p)} loose. ${pr(p).He} is no longer your progeny.`);
        openProgeny();
      }],
    ];
    F({
      person: { name: nameOf(p), look: p.look, g: p.g, age: Math.round(progAge(p)), mood: p.loyalty < 30 ? "sad" : "happy" },
      iconSrc: a("coffin-progeny"),
      title: "Progeny Orders",
      close: () => openProgeny(),
      lead: `${nameOf(p)} is a <b>${bl.name}</b> vampire and your progeny.<br><br>Rank <b>${prRank(p.xp)}</b> — ${prNext(p.xp)}.`,
      rows: [
        ["Age", Math.round(progAge(p))],
        ["Bloodline", bl.name],
        ["Bloodline Rank", prRank(p.xp)],
        ["Order", p.order],
        ["Turned", state.age - p.turned + " years ago"],
      ],
      bars: [
        ["Loyalty", p.loyalty],
        ["XP", clamp((p.xp % 10) * 10, 3, 100)],
      ],
      choices,
    });
  }

  function tickProgeny(v, d2) {
    const alive = v.progeny.filter((p) => !p.dead);
    if (!alive.length) return;
    let essenceGain = 0;
    let intel = 0;
    for (const p of alive) {
      ensureDeep(v);
      const age = progAge(p);
      // age / blood exhaustion deaths
      const ageRisk = age > 90 ? (age - 90) * 0.0035 : 0;
      if (age > 60 && chance(ageRisk)) {
        p.dead = true;
        p.deathCause = "the blood gave out";
        p.deathYear = state.age;
        sayDone(`My progeny ${nameOf(p)} died of old age — the blood finally wore out.`);
        continue;
      }
      // order results
      if (p.order === "hunt") {
        p.xp += rint(1, 3);
        const deathRisk = 0.07 + (p.health < 40 ? 0.05 : 0);
        if (chance(deathRisk)) {
          p.dead = true;
          p.deathCause = "killed on a hunt";
          p.deathYear = state.age;
          sayDone(`My progeny ${nameOf(p)} was killed by hunters while hunting.`);
          C.x(2);
          continue;
        }
        essenceGain += rint(3, 7);
        p.loyalty = clamp(p.loyalty + rint(0, 3), 0, 100);
      } else if (p.order === "spy") {
        p.xp += rint(1, 2);
        intel += rint(2, 6);
        p.loyalty = clamp(p.loyalty + rint(0, 2), 0, 100);
      } else if (p.order === "protect") {
        p.xp += rint(0, 1);
        p.loyalty = clamp(p.loyalty + rint(1, 3), 0, 100);
      } else if (p.order === "train") {
        p.xp += rint(2, 4);
        p.loyalty = clamp(p.loyalty + rint(0, 2), 0, 100);
      } else {
        // idle: neglected, loyalty drifts down slowly
        p.loyalty = clamp(p.loyalty - rint(0, 2), 0, 100);
      }
      // yearly blood upkeep: they feed themselves, but low standing sickens them
      p.loyalty = clamp(p.loyalty - rint(0, 1), 0, 100);
      p.rel = n(clamp((p.rel || 50) + (p.loyalty > 60 ? rint(0, 2) : -rint(0, 2)), 0, 100));
      // jealousy: if progeny surpasses you
      if ((p.xp || 0) > (v.blXp || 0) + 10 && p.loyalty < 50 && chance(0.18)) {
        progenyRivalry(v, d2, p);
      }
      // betrayal
      if (p.loyalty < 25 && chance(0.22)) {
        if (chance(0.5)) {
          // denounce
          p.dead = true;
          p.deathCause = "betrayed you and vanished";
          p.deathYear = state.age;
          C.x(rint(8, 16));
          for (const id of ORG_IDS) d2.hunters.orgs[id].heat += rint(6, 14);
          sayDone(`My progeny ${nameOf(p)} denounced me to the hunters and vanished.`);
          notify("Betrayal", `<b>${nameOf(p)}</b> sold you out. Hunter heat rises and Notoriety climbs.`, true);
        } else {
          // found own sect
          p.dead = true;
          p.deathCause = "founded a rival sect";
          p.deathYear = state.age;
          d2.dark.rivals.push({ name: `${p.first}'s ${any(["Cult", "Coven", "Court", "Order"])}`, founder: nameOf(p), age: state.age, power: rint(20, 50) });
          sayDone(`My progeny ${nameOf(p)} left me and founded their own sect.`);
          notify("Rival sect", `<b>${nameOf(p)}</b> has rejected your blood and founded a rival sect. It will grow and plot against you.`, true);
        }
      }
    }
    if (essenceGain > 0) {
      B(essenceGain);
      sayDone(`My progeny brought me ${essenceGain}% Essence from their hunts this year.`);
    }
    if (intel > 0) {
      const targets2 = ORG_IDS.filter((id) => d2.hunters.orgs[id].heat > 5);
      for (const id of targets2) d2.hunters.orgs[id].heat = Math.max(0, d2.hunters.orgs[id].heat - Math.ceil(intel / Math.max(1, targets2.length)));
      sayDone(`My progeny spies reported on the hunters and cooled their hunt.`);
    }
  }

  function progenyRivalry(v, d2, p) {
    if (chance(0.5)) {
      // steals money and followers
      const loss = Math.min(state.money > 0 ? state.money : 0, 500 * rint(3, 20));
      state.money -= loss;
      p.loyalty = clamp(p.loyalty - rint(5, 15), 0, 100);
      sayDone(`My progeny ${nameOf(p)} challenged my authority and stole ${money(loss)}.`);
      notify("Progeny rivalry", `<b>${nameOf(p)}</b> is growing stronger than you. ${pr(p).He} challenged you openly and took ${money(loss)}.`, true);
    } else {
      d2.dark.rivals.push({ name: `${p.first}'s ${any(["Cult", "Coven", "Court"])}`, founder: nameOf(p), age: state.age, power: rint(15, 40) });
      sayDone(`My progeny ${nameOf(p)} surpassed me and split off to build a following.`);
      notify("Progeny surpasses you", `<b>${nameOf(p)}</b> has outgrown your shadow. ${pr(p).He} left to build a rival faction.`, true);
    }
  }

  // ================================================================ HAVEN
  const havenDefense = (v, d2) => {
    const h = d2.haven;
    if (!h.owned) return 0;
    const tier = HAVEN_TIERS[Math.max(0, h.tier - 1)];
    let def = tier ? tier.defend : 0;
    def += (h.upgrades.defenses || 0) * 12;
    for (const g of h.ghouls) if (!g.spy && g.role === "guard") def += Math.round((g.loyalty || 50) / 12);
    def += v.progeny.filter((p) => !p.dead && p.order === "protect").length * 6;
    if (d2.shift && d2.shift.type === "mist") def += 12;
    return def;
  };

  function openHaven() {
    const v = e();
    const d2 = deepOf();
    if (!v || !d2) return;
    const h = d2.haven;
    const list = prep("HAVEN", openVampMenu);
    if (!list) return;
    if (!h.owned) {
      list.innerHTML =
        `<div class="row sm dis"><img src="${a("castle")}"><div class="t"><b>No haven</b><span>A haven shields you from hunters, stores blood and earns money while you sleep.</span></div></div><div class="sec">Buy a Haven</div>` +
        HAVEN_TIERS.map(
          (t, i) => `<div class="row" data-hbuy="${i}"><img src="${a("castle")}"><div class="t"><b>${t.name} <em>(${money(t.cost)})</em></b><span>${t.desc} · Defense ${t.defend}</span></div>${DOTS_HTML}</div>`,
        ).join("");
      list.querySelectorAll("[data-hbuy]").forEach((el) => {
        el.onclick = () => {
          playSnd("choice");
          const i = +el.getAttribute("data-hbuy");
          const t = HAVEN_TIERS[i];
          if (state.money < t.cost) return notify("Not enough money", `You need ${money(t.cost)} for the ${t.name}.`);
          state.money -= t.cost;
          h.owned = true;
          h.tier = i + 1;
          playSnd("vProperty");
          sayDone(`I bought ${t.name} as my haven.`);
          notify("Haven secured", `You move your coffin into <b>${t.name}</b>. You now have a base of operations.`, true);
          openHaven();
        };
      });
      list.scrollTop = 0;
      return;
    }
    const tier = HAVEN_TIERS[Math.max(0, h.tier - 1)];
    const next = HAVEN_TIERS[h.tier];
    const cellCap = (h.upgrades.cells || 0) * 2;
    const ghoulCap = 2 + h.tier * 2;
    const upRow = (key) => {
      const up = HAVEN_UP[key];
      const lv = h.upgrades[key] || 0;
      const cost = up.cost * (lv + 1);
      const maxed = lv >= 3;
      return `<div class="row" data-hup="${key}"><img src="${a("castle")}"><div class="t"><b>${up.name} <em>· Lv ${lv}/3${maxed ? " · MAX" : ` · ${money(cost)}`}</em></b><span>${up.desc}</span></div>${DOTS_HTML}</div>`;
    };
    list.innerHTML =
      `<div class="row sm dis"><img src="${a("castle")}"><div class="t"><b>${tier.name}</b><span>Defense ${havenDefense(v, d2)} · Ghouls ${h.ghouls.length}/${ghoulCap} · Prisoners ${h.prisoners.length}/${cellCap}</span></div></div>` +
      (next ? `<div class="sec">Upgrade Haven</div><div class="row" data-hnext="1"><img src="${a("castle")}"><div class="t"><b>Upgrade to ${next.name} <em>(${money(next.cost)})</em></b><span>${next.desc} · Defense ${next.defend}</span></div>${DOTS_HTML}</div>` : "") +
      `<div class="sec">Upgrades</div>` +
      Object.keys(HAVEN_UP).map(upRow).join("") +
      `<div class="sec">Ghouls &amp; Cells</div>` +
      `<div class="row" data-hact="ghoul"><img src="${a("familiar")}"><div class="t"><b>Recruit a Ghoul <em>(${money(2500)})</em></b><span>Human servants. Feed them Essence every year or their loyalty rots. Some may be spies.</span></div>${DOTS_HTML}</div>` +
      `<div class="row" data-hact="feed"><img src="${a("blood")}"><div class="t"><b>Feed the Ghouls</b><span>Spend 1 stored bag (or 4% Essence) to raise ghoul loyalty</span></div>${DOTS_HTML}</div>` +
      `<div class="row" data-hact="capture"><img src="${a("fangs")}"><div class="t"><b>Capture a Prisoner <em>(2% Essence)</em></b><span>Keep a victim in the cells for feeding and rituals</span></div>${DOTS_HTML}</div>` +
      (h.ghouls.length ? `<div class="sec">Your Ghouls</div>` + h.ghouls.map((g, i) => `<div class="row sm" data-gh="${i}"><img src="${g.spy && g.found ? a("crossbow") : a("familiar")}"><div class="t"><b>${nameOf(g)} <em>(${g.role}${g.spy && g.found ? " · EXPOSED SPY" : ""})</em></b><span>Loyalty ${Math.round(g.loyalty)}%</span></div>${DOTS_HTML}</div>`).join("") : "") +
      (h.prisoners.length ? `<div class="sec">Prisoners</div>` + h.prisoners.map((p, i) => `<div class="row sm"><img src="${a("fangs")}"><div class="t"><b>${p.name} <em>(${p.type} blood)</em></b><span>Health ${Math.round(p.health)}% · captured year ${p.since}</span></div></div>`).join("") : "");
    const bind = (sel, fn) => list.querySelectorAll(sel).forEach((el) => (el.onclick = () => { playSnd("choice"); fn(el); }));
    bind("[data-hnext]", () => {
      const nxt = HAVEN_TIERS[h.tier];
      if (!nxt) return;
      if (state.money < nxt.cost) return notify("Not enough money", `You need ${money(nxt.cost)} for the ${nxt.name}.`);
      state.money -= nxt.cost;
      h.tier += 1;
      playSnd("vProperty");
      sayDone(`I upgraded my haven to ${nxt.name}.`);
      notify("Haven upgraded", `Your haven is now a <b>${nxt.name}</b>. Defense rises to ${havenDefense(v, d2)}.`, true);
      openHaven();
    });
    bind("[data-hup]", (el) => {
      const key = el.getAttribute("data-hup");
      const up = HAVEN_UP[key];
      const lv = h.upgrades[key] || 0;
      if (lv >= 3) return notify("Maxed", `${up.name} is already at level 3.`);
      const cost = up.cost * (lv + 1);
      if (state.money < cost) return notify("Not enough money", `You need ${money(cost)} for ${up.name} Lv ${lv + 1}.`);
      state.money -= cost;
      h.upgrades[key] = lv + 1;
      playSnd("vProperty");
      sayDone(`I improved my haven's ${up.name} to level ${lv + 1}.`);
      notify("Haven upgraded", `<b>${up.name}</b> is now level <b>${lv + 1}</b>.`, true);
      openHaven();
    });
    bind("[data-hact]", (el) => {
      const act = el.getAttribute("data-hact");
      if (act === "ghoul") {
        if (h.ghouls.length >= ghoulCap) return notify("No room", "Your haven cannot house more ghouls. Upgrade the haven.");
        if (state.money < 2500) return notify("Not enough money", "A ghoul costs $2,500 to recruit.");
        state.money -= 2500;
        const spy = chance(0.12 + (d2.hunters.orgs.taskforce.heat > 40 ? 0.12 : 0));
        const g = makeGhoul(spy);
        h.ghouls.push(g);
        sayDone(`I recruited ${nameOf(g)} as a ghoul.`);
        notify("New ghoul", `${nameOf(g)} swears to serve you. Some ghouls sell secrets, so watch them closely.`, true);
        openHaven();
      } else if (act === "feed") {
        if (!h.ghouls.length) return notify("No ghouls", "You have no ghouls to feed.");
        let used = false;
        if (d2.blood.bags.length) {
          d2.blood.bags.pop();
          used = true;
        } else if (!I(4, "feed your ghouls")) return;
        for (const g of h.ghouls) g.loyalty = clamp((g.loyalty || 50) + rint(5, 12), 0, 100);
        sayDone("I fed my ghouls blood and reminded them who owns them.");
        notify("Ghouls fed", "Your ghouls drink and their loyalty rises. They will guard the haven better this year.", true);
        openHaven();
      } else if (act === "capture") {
        if (h.prisoners.length >= cellCap) return notify("Cells full", "Build or upgrade Holding Cells to keep more prisoners.");
        if (!I(2, "capture a prisoner")) return;
        const g = Math.random() < 0.5 ? "m" : "f";
        const vict = v2(randomBloodType());
        h.prisoners.push({ name: nameOf(vict), g: vict.g, health: 85, type: randomBloodType(), since: state.age });
        C.x(rint(2, 5));
        sayDone(`I captured ${nameOf(vict)} and locked them in my cells.`);
        notify("Prisoner taken", `${nameOf(vict)} is chained in your cells. Feed on them or use them in a ritual.`, true);
        openHaven();
      }
    });
    bind("[data-gh]", (el) => {
      const g = h.ghouls[+el.getAttribute("data-gh")];
      if (!g) return;
      F({
        person: { name: nameOf(g), look: g.look, g: g.g, age: ageOf(g), mood: g.loyalty < 35 ? "sad" : "happy" },
        iconSrc: a("familiar"),
        title: "Ghoul",
        close: () => openHaven(),
        lead: `${nameOf(g)} serves you in the haven. ${g.spy && g.found ? "<b>This ghoul is a hunter spy!</b>" : "Keep the ghoul fed and loyal."}`,
        rows: [
          ["Role", g.role],
          ["Loyalty", Math.round(g.loyalty) + "%"],
          ["Served since", state.age - g.since + " years"],
        ],
        choices: [
          ["Reward with blood (1 bag)", () => {
            if (!d2.blood.bags.length) return notify("No bags", "You have no stored blood.");
            d2.blood.bags.pop();
            g.loyalty = clamp(g.loyalty + rint(10, 20), 0, 100);
            sayDone(`I rewarded ${nameOf(g)} with a bag of blood.`);
            notify("Rewarded", `${nameOf(g)} is devoted to you now.`, true);
            openHaven();
          }],
          ["Dismiss the ghoul", () => {
            h.ghouls.splice(h.ghouls.indexOf(g), 1);
            sayDone(`I dismissed my ghoul ${nameOf(g)}.`);
            notify("Dismissed", `${nameOf(g)} leaves the haven.`);
            openHaven();
          }],
        ],
      });
    });
    list.scrollTop = 0;
  }

  // small victim helper for prisoners/ghouls when not using C.v
  function v2(type) {
    const g = Math.random() < 0.5 ? "m" : "f";
    const first = any(g === "m" ? ["John", "Marco", "Liam", "Victor", "Sam", "Owen"] : ["Anna", "Sofia", "Clara", "Mia", "Elena", "Ruth"]);
    const last = any(["Smith", "Cruz", "Mason", "Frey", "Moreau", "Bates", "Holt", "Reed"]);
    return { first, last, g, age: rint(20, 60), job: any(["Barista", "Nurse", "Driver", "Clerk", "Student", "Teacher"]), sex: "Straight", bloodType: type || randomBloodType() };
  }

  function raidHaven(orgId, strengthOverride) {
    const v = deepOf() ? e() : null;
    const d2 = deepOf();
    if (!v || !d2) return null;
    const h = d2.haven;
    if (!h.owned) return null;
    const org = d2.hunters.orgs[orgId] || d2.hunters.orgs.vanhelsing;
    const def = havenDefense(v, d2);
    const orgId2 = orgId && HUNTER_ORGS[orgId] ? orgId : "vanhelsing";
    const strength = strengthOverride != null ? strengthOverride : Math.round(rint(12, 24) + (org.heat || 0) / 10 + (v.notoriety || 0) / 12 + HUNTER_ORGS[orgId2].aggression * 8);
    const outcome = { defended: def >= strength, strength, defense: def, orgId: orgId || "vanhelsing" };
    if (def >= strength) {
      C.x(-rint(5, 12));
      org.heat = Math.max(0, org.heat - rint(8, 16));
      const loot = 200 * rint(5, 30);
      state.money += loot;
      playSnd("vKill");
      sayDone(`My haven's defenses repelled a hunter raid from ${HUNTER_ORGS[orgId || "vanhelsing"].name}.`);
      notify("Raid repelled", `The hunters broke against your defenses. You even salvaged <b>${money(loot)}</b> from their gear.<br><br>Hunter heat drops and Notoriety falls.`, true);
      outcome.result = "repelled";
    } else {
      const cashLoss = Math.min(state.money > 0 ? state.money : 0, 400 * rint(5, 40));
      state.money -= cashLoss;
      const bagsLost = Math.min(d2.blood.bags.length, rint(1, 3));
      if (bagsLost) d2.blood.bags.splice(0, bagsLost);
      if (h.prisoners.length && chance(0.5)) h.prisoners.shift();
      if (chance(0.35) && h.upgrades.defenses > 0) h.upgrades.defenses -= 1;
      state.stats.Health = Math.max(0, (state.stats.Health || 100) - rint(15, 30));
      B(-rint(8, 18));
      org.heat = Math.max(0, org.heat - rint(4, 10));
      outcome.result = "breached";
      outcome.cashLoss = cashLoss;
      outcome.bagsLost = bagsLost;
      sayDone(`Hunters from ${HUNTER_ORGS[orgId || "vanhelsing"].name} broke into my haven.`);
      notify("Haven raided", `The hunters smashed through your defenses. You lost <b>${money(cashLoss)}</b>, ${bagsLost} blood bag(s) and some health before you drove them off.<br><br>Raise your defenses and lower your heat.`, true);
    }
    return outcome;
  }

  function tickHaven(v, d2) {
    const h = d2.haven;
    if (!h.owned) return;
    // upgrades income and blood
    const coffer = h.upgrades.coffer || 0;
    if (coffer > 0) {
      state.money += [0, 4000, 12000, 30000][coffer] || 0;
    }
    const lab = h.upgrades.lab || 0;
    if (lab > 0 && d2.blood.bags.length < bagCap(v)) {
      const count = Math.min(lab, bagCap(v) - d2.blood.bags.length);
      for (let i = 0; i < count; i++) d2.blood.bags.push(makeBag(randomBloodType(), rint(1, 4), "laboratory"));
    }
    // ghoul upkeep and loyalty
    for (const g of h.ghouls) {
      if (d2.blood.bags.length > 0 && (g.loyalty || 50) < 45) {
        d2.blood.bags.pop();
        g.loyalty = clamp(g.loyalty + rint(3, 8), 0, 100);
      } else {
        g.loyalty = clamp((g.loyalty || 50) - rint(1, 5), 0, 100);
      }
      if (g.loyalty < 15 && chance(0.25)) {
        if (g.spy || chance(0.5)) {
          for (const id of ORG_IDS) d2.hunters.orgs[id].heat += rint(5, 10);
          sayDone(`My disloyal ghoul ${nameOf(g)} sold my haven's location to hunters.`);
        } else {
          sayDone(`My ghoul ${nameOf(g)} ran away from the haven.`);
        }
        h.ghouls.splice(h.ghouls.indexOf(g), 1);
      }
    }
    // raid from a single org
    const raidScore = (v.notoriety || 0) / 140 + (d2.sect.masq < 40 ? 0.2 : 0);
    let hot = ORG_IDS.map((id) => ({ id, heat: d2.hunters.orgs[id].heat || 0, truce: d2.hunters.orgs[id].truce || 0 }))
      .filter((o2) => o2.truce <= state.age && o2.heat >= 15)
      .sort((a2, b2) => b2.heat - a2.heat);
    if (hot.length && chance(clamp(raidScore + hot[0].heat / 400, 0.03, 0.6))) {
      // mist form may allow escape
      if (d2.shift && d2.shift.type === "mist" && chance(0.45)) {
        C.x(-rint(4, 9));
        sayDone("I dissolved into mist before the hunters could pin me in my haven.");
      } else {
        raidHaven(hot[0].id);
      }
    }
  }

  // ================================================================ BLOOD
  function feedOnBag(bag) {
    const v = e();
    const d2 = deepOf();
    if (!v || !d2 || !bag) return 0;
    const idx = d2.blood.bags.indexOf(bag);
    if (idx < 0) return 0;
    const info = BLOOD[bag.type] || BLOOD["O+"];
    const pref = info.pref.includes(v.bloodline) ? 1.25 : 1;
    const craft = d2.powers.bloodcraft && d2.powers.bloodcraft.lv ? 1 + 0.08 * d2.powers.bloodcraft.lv : 1;
    const add = d2.blood.addiction;
    const matchAdd = add.type === bag.type && add.level > 0 ? 1 + 0.1 * add.level : 1;
    const gain = Math.max(1, Math.round(rint(7, 13) * info.mult * (0.75 + bag.q * 0.1) * pref * craft * matchAdd));
    d2.blood.bags.splice(idx, 1);
    B(gain);
    // addiction update
    if (add.type === bag.type) {
      add.last = state.age;
      add.level = clamp(add.level + 1, 0, 3);
    } else if (add.level > 0) {
      add.level = Math.max(0, add.level - 1);
      if (add.level === 0) add.type = null;
    } else if (chance(0.25)) {
      add.type = bag.type;
      add.level = 1;
      add.last = state.age;
    }
    return gain;
  }

  function buyBag(type, q, cost) {
    const d2 = deepOf();
    const v = e();
    if (!d2 || !v) return null;
    if (d2.blood.bags.length >= bagCap(v)) {
      notify("Storage full", "Your blood storage is full. Drink some or upgrade the Blood Laboratory.");
      return null;
    }
    const info = BLOOD[type];
    const price = cost != null ? cost : Math.round(info.price * (0.7 + (q || 3) * 0.15) * 1.15);
    if (state.money < price) {
      notify("Not enough money", `You need ${money(price)} for that bag.`);
      return null;
    }
    state.money -= price;
    const bag = makeBag(type, q || rint(2, 5), "bought");
    d2.blood.bags.push(bag);
    return bag;
  }

  function openBlood() {
    const v = e();
    const d2 = deepOf();
    if (!v || !d2) return;
    const list = prep("BLOOD", openVampMenu);
    if (!list) return;
    const add = d2.blood.addiction;
    const bonusTxt = BLOOD_IDS.map((id) => (BLOOD[id].pref.includes(v.bloodline) ? id : null)).filter(Boolean).join(", ") || "none";
    const bl = X.BLOODLINES[v.bloodline];
    list.innerHTML =
      `<div class="row sm dis"><img src="${a("blood")}"><div class="t"><b>Blood Type &amp; Quality</b><span>Your bloodline (${bl ? bl.name : "?"}) prefers: <b>${bonusTxt}</b>. Bags: ${d2.blood.bags.length}/${bagCap(v)}.</span></div></div>` +
      `<div class="row sm dis"><img src="${a("fangs")}"><div class="t"><b>Addiction: ${add.type ? `${add.type} (level ${add.level}/3)` : "None"}</b><span>${add.type ? `Drink a ${add.type} bag each year or lose Essence.` : "Drink the same type often and you may become addicted."}</span></div></div>` +
      `<div class="sec">Your Bags</div>` +
      (d2.blood.bags.length
        ? d2.blood.bags
            .map((bag, i) => {
              const info = BLOOD[bag.type];
              const pref = info.pref.includes(v.bloodline) ? " · <b>preferred</b>" : "";
              return `<div class="row sm" data-bag="${i}"><img src="${a("blood")}"><div class="t"><b>${bag.type} <em>· ${info.rarity} · Quality ${bag.q}/5${pref}</em></b><span>Drink for Essence, or sell for ${money(Math.round(info.price * (0.5 + bag.q * 0.1)))}</span></div>${DOTS_HTML}</div>`;
            })
            .join("")
        : `<div class="row dis"><img src="${a("blood")}"><div class="t"><b>No blood stored</b><span>Buy bags, build a Blood Laboratory or take some from a blood trade.</span></div></div>`) +
      `<div class="sec">Acquire Blood</div>` +
      `<div class="row" data-bact="buy"><img src="emoji/1f6d2.png"><div class="t"><b>Black Market Blood Run <em>(${money(900)})</em></b><span>Get a random bag of random quality</span></div>${DOTS_HTML}</div>` +
      BLOOD_IDS.filter((id) => BLOOD[id].rarity === "Rare" || BLOOD[id].rarity === "Very Rare")
        .map((id) => `<div class="row" data-btype="${id}"><img src="${a("blood")}"><div class="t"><b>Buy ${id} <em>· ${BLOOD[id].rarity} · ~${money(Math.round(BLOOD[id].price * 1.2))}</em></b><span>${BLOOD[id].desc}</span></div>${DOTS_HTML}</div>`)
        .join("");
    list.querySelectorAll("[data-bag]").forEach((el) => {
      el.onclick = () => {
        playSnd("choice");
        const bag = d2.blood.bags[+el.getAttribute("data-bag")];
        if (bag) openBag(bag);
      };
    });
    list.querySelector("[data-bact]").onclick = () => {
      playSnd("choice");
      if (state.money < 900) return notify("Not enough money", "A black market run costs $900.");
      state.money -= 900;
      if (d2.blood.bags.length >= bagCap(v)) return notify("Storage full", "Your storage is full.");
      const bag = makeBag(randomBloodType(), rint(1, 5), "black market");
      d2.blood.bags.push(bag);
      playSnd("vBat");
      sayDone(`I bought a bag of ${bag.type} blood on the black market.`);
      notify("Blood acquired", `The dealer slides a cold bag into your hands: <b>${bag.type}</b>, quality <b>${bag.q}/5</b>.`);
      openBlood();
    };
    list.querySelectorAll("[data-btype]").forEach((el) => {
      el.onclick = () => {
        playSnd("choice");
        const id = el.getAttribute("data-btype");
        const bag = buyBag(id, rint(2, 5));
        if (bag) {
          sayDone(`I bought a bag of ${id} blood.`);
          notify("Rare blood", `You bought <b>${id}</b> blood, quality ${bag.q}/5.`);
          openBlood();
        }
      };
    });
    list.scrollTop = 0;
  }

  function openBag(bag) {
    const v = e();
    const info = BLOOD[bag.type] || BLOOD["O+"];
    const sale = Math.round(info.price * (0.5 + bag.q * 0.1));
    const pref = info.pref.includes(v.bloodline);
    F({
      iconSrc: a("blood"),
      title: `${bag.type} Blood`,
      close: () => openBlood(),
      lead: `<b>${info.rarity}</b> blood, quality <b>${bag.q}/5</b>.<br><br>${info.desc}${pref ? "<br><br><b>Your bloodline prefers this type.</b>" : ""}`,
      rows: [
        ["Type", bag.type],
        ["Rarity", info.rarity],
        ["Quality", `${bag.q}/5`],
        ["Source", bag.src || "unknown"],
      ],
      choices: [
        ["Drink it", () => {
          const gain = feedOnBag(bag);
          playSnd("vBat");
          sayDone(`I drank a bag of ${bag.type} blood.`);
          notify("Feeding", `The ${bag.type} blood floods your veins. <b>Essence +${gain}%</b>.`, true);
          openBlood();
        }],
        [`Sell it for ${money(sale)}`, () => {
          const idx = d2BagIdx(bag);
          if (idx >= 0) d2Deep().bags.splice(idx, 1);
          state.money += sale;
          sayDone(`I sold a bag of ${bag.type} blood for ${money(sale)}.`);
          notify("Sold", `You sold the ${bag.type} bag for <b>${money(sale)}</b>.`);
          openBlood();
        }],
      ],
    });
  }
  const d2Deep = () => deepOf().blood;
  const d2BagIdx = (bag) => deepOf().blood.bags.indexOf(bag);

  function tickBlood(v, d2) {
    const add = d2.blood.addiction;
    if (add.type && add.level > 0 && add.last !== state.age) {
      // addicted and did not drink this year
      const dmg = 3 + add.level * 3;
      add.withdraw = (add.withdraw || 0) + 1;
      if (add.withdraw >= 2) {
        B(-dmg);
        state.stats.Health = Math.max(0, (state.stats.Health || 100) - rint(2, 6) * add.level);
        sayDone(`I craved ${add.type} blood all year and it gnawed at me.`);
      }
    } else if (add.type && add.last === state.age) {
      add.withdraw = 0;
    }
    if (!add.type && chance(0.04)) {
      add.type = randomBloodType();
      add.level = 1;
      add.last = -99;
      sayDone(`I have started to crave ${add.type} blood.`);
    }
  }

  // ================================================================ HUNTERS
  function openHunters() {
    const v = e();
    const d2 = deepOf();
    if (!v || !d2) return;
    const list = prep("HUNTER FACTIONS", openVampMenu);
    if (!list) return;
    list.innerHTML =
      `<div class="row sm dis"><img src="${a("crossbow")}"><div class="t"><b>Hunter Organisations</b><span>Heat rises with Notoriety and Masquerade breaches. High heat brings raids. Bribe for truces or send spies.</span></div></div>` +
      ORG_IDS.map((id) => {
        const org = d2.hunters.orgs[id];
        const o2 = HUNTER_ORGS[id];
        const leader = `${org.leader.first} ${org.leader.last}`;
        const truce = org.truce > state.age ? ` · <b>Truce (${org.truce - state.age} yr)</b>` : "";
        return `<div class="row" data-org="${id}"><img src="${o2.icon}"><div class="t"><b>${o2.name} <em>· Heat ${Math.round(org.heat)}${truce}</em></b><span>Leader: ${leader} · Power ${Math.round(org.leader.power)}</span></div>${DOTS_HTML}</div>`;
      }).join("") +
      `<div class="sec">Counter-espionage</div>` +
      `<div class="row" data-hact="sweep"><img src="emoji/1f50e.png"><div class="t"><b>Sweep for Infiltrators <em>(6% Essence)</em></b><span>Expose spies among your ghouls and moles in your sect</span></div>${DOTS_HTML}</div>` +
      `<div class="row" data-hact="cleanup"><img src="emoji/1f9f9.png"><div class="t"><b>Clean Up Witnesses <em>(${money(2000)})</em></b><span>Lower hunter heat worldwide and raise the Masquerade</span></div>${DOTS_HTML}</div>`;
    list.querySelectorAll("[data-org]").forEach((el) => {
      el.onclick = () => {
        playSnd("choice");
        openHuntersOrg(el.getAttribute("data-org"));
      };
    });
    list.querySelector('[data-hact="sweep"]').onclick = () => {
      playSnd("choice");
      sweepInfiltrators();
    };
    list.querySelector('[data-hact="cleanup"]').onclick = () => {
      playSnd("choice");
      if (state.money < 2000) return notify("Not enough money", "Cleaning up witnesses costs $2,000.");
      state.money -= 2000;
      for (const id of ORG_IDS) d2.hunters.orgs[id].heat = Math.max(0, d2.hunters.orgs[id].heat - rint(5, 10));
      d2.sect.masq = clamp(d2.sect.masq + rint(4, 9), 0, 100);
      sayDone("I paid to clean up witnesses and bury the rumours.");
      notify("Witnesses silenced", "Bribes, threats and a few missing memories. <b>Hunter heat falls and the Masquerade holds.</b>");
      openHunters();
    };
    list.scrollTop = 0;
  }

  function sweepInfiltrators() {
    const v = e();
    const d2 = deepOf();
    if (!v || !d2) return 0;
    if (!I(6, "sweep for infiltrators")) return 0;
    let found = 0;
    for (const g of d2.haven.ghouls) {
      if (g.spy && !g.found && chance(0.55)) {
        g.found = true;
        found++;
      }
    }
    if (d2.sect.moles && d2.sect.moles.length && chance(0.5)) {
      const mole = d2.sect.moles.shift();
      found += 1;
      d2.sect.standing += rint(3, 8);
      sayDone(`I unmasked a hunter mole in my sect: ${mole.name}.`);
    }
    if (!found) {
      sayDone("I swept my haven and sect for infiltrators and found nothing.");
      notify("Sweep complete", "No spies turned up this year. The hunters may be getting better.");
      openHunters();
      return 0;
    }
    notify("Infiltrators found", `Your sweep exposed <b>${found}</b> infiltrator(s). Check your ghouls, dismiss them and collect the hunter heat you can.`, false);
    openHunters();
    return found;
  }

  function openHuntersOrg(id) {
    const v = e();
    const d2 = deepOf();
    const org = d2 && d2.hunters.orgs[id];
    const info = HUNTER_ORGS[id];
    if (!org || !info) return;
    const leader = org.leader;
    const truce = org.truce > state.age;
    const bribeCost = Math.round((4000 + org.heat * 400) * (d2.sect.id === "anarch" ? 0.8 : 1));
    F({
      iconSrc: info.icon,
      title: info.name,
      close: () => openHunters(),
      lead: `${info.desc}<br><br>Leader: <b>${leader.first} ${leader.last}</b>, age ${leader.age}, power ${Math.round(leader.power)}.<br><br>Heat: <b>${Math.round(org.heat)}</b>${truce ? ` · Truce for ${org.truce - state.age} more year(s)` : ""}.`,
      bars: [["Heat", clamp(org.heat, 3, 100)], ["Your Notoriety", v.notoriety, r]],
      rows: [
        ["Leader", `${leader.first} ${leader.last}`],
        ["Leader Power", Math.round(leader.power)],
        ["Truce", truce ? `${org.truce - state.age} year(s)` : "None"],
      ],
      choices: [
        [`Pay for a truce (${money(bribeCost)})`, () => {
          if (truce) return notify("Truce active", `${info.name} already has a truce with you.`);
          if (state.money < bribeCost) return notify("Not enough money", `The truce costs ${money(bribeCost)}.`);
          state.money -= bribeCost;
          org.truce = state.age + rint(2, 5);
          org.heat = Math.max(0, org.heat - rint(15, 30));
          try {
            C.Z("drain", { counted: {} });
          } catch {}
          sayDone(`I bribed ${info.name} for a truce.`);
          notify("Truce bought", `${info.name} will leave you alone for <b>${org.truce - state.age} year(s)</b>. Their heat drops.`, true);
          openHuntersOrg(id);
        }],
        ["Send spies after the leader (5% Essence)", () => {
          if (!I(5, "spy on hunter leaders")) return;
          const odds = clamp(0.5 + (v.essence || 0) / 300 + (d2.powers.shadowsight && d2.powers.shadowsight.lv ? 0.08 * d2.powers.shadowsight.lv : 0), 0.15, 0.92);
          if (chance(odds)) {
            org.heat = Math.max(0, org.heat - rint(8, 16));
            d2.sect.masq = clamp(d2.sect.masq + rint(2, 5), 0, 100);
            sayDone(`My spies uncovered ${info.name}'s patrol routes and gave me the upper hand.`);
            notify("Intel gathered", `You know where ${info.name} hunts next. <b>Heat drops.</b>`, true);
          } else {
            org.heat += rint(5, 10);
            sayDone(`My spies were caught trying to follow ${info.name}'s leader.`);
            notify("Spies caught", `${info.name} caught your spies and doubled their patrols. <b>Heat rises.</b>`, true);
          }
          openHuntersOrg(id);
        }],
        ["Try to assassinate the leader (20% Essence)", () => {
          if (!I(20, "assassinate a hunter leader")) return;
          const odds = clamp(0.25 + (v.essence || 0) / 400 + (d2.powers.dreadaura && d2.powers.dreadaura.lv ? 0.05 * d2.powers.dreadaura.lv : 0) - leader.power / 300, 0.08, 0.85);
          if (chance(odds)) {
            org.leader = makeLeader(id);
            org.leader.power = clamp(leader.power - rint(5, 15), 25, 90);
            org.heat += rint(10, 20);
            C.x(rint(4, 9));
            playSnd("vKill");
            sayDone(`I killed ${leader.first} ${leader.last} of ${info.name}.`);
            notify("Hunter leader slain", `${info.name}'s leader is dead. A successor takes over, weaker and angrier. <b>Heat and Notoriety rise.</b>`, true);
          } else {
            org.heat += rint(10, 18);
            state.stats.Health = Math.max(0, (state.stats.Health || 100) - rint(10, 24));
            sayDone(`My attempt on ${info.name}'s leader failed.`);
            notify("Assassination failed", `The leader was ready for you. You barely escaped. <b>Heat rises, Health drops.</b>`, true);
          }
          openHuntersOrg(id);
        }],
      ],
    });
  }

  function tickHunters(v, d2) {
    const mark = hasCurse(v, "Hunter's Mark") ? 1.35 : 1;
    const baseHeat = ((v.notoriety || 0) / 45 + (100 - d2.sect.masq) / 20) * mark;
    for (const id of ORG_IDS) {
      const org = d2.hunters.orgs[id];
      if (org.truce > state.age) {
        org.heat = Math.max(0, org.heat - rint(2, 6));
      } else {
        org.heat = clamp(org.heat + baseHeat * HUNTER_ORGS[id].aggression * 0.5 + rint(-1, 2), 0, 100);
      }
      // occasional mole in sect
      if (d2.sect.id && d2.sect.moles.length < 2 && org.heat > 35 && chance(0.1)) {
        d2.sect.moles.push({ org: id, name: `${any(HUNTER_ORGS[id].leaders.m)} ${any(LEADER_SURNAMES)}` });
      }
      // leader grows stronger over time
      if (chance(0.1)) org.leader.power = clamp(org.leader.power + rint(1, 4), 20, 95);
    }
  }

  // ================================================================ SECTS & ELYSIUM
  function joinSect(id) {
    const v = e();
    const d2 = deepOf();
    if (!v || !d2 || !SECTS[id]) return false;
    if (d2.sect.id) {
      notify("Already bound", "You already belong to a sect. Leave it first.");
      return false;
    }
    if (id === "camarilla" && !v.lord && (v.essence || 0) < 30) {
      notify("Too weak", "The Crimson Court demands you reach 30% Essence before you petition.");
      return false;
    }
    d2.sect.id = id;
    d2.sect.joined = state.age;
    d2.sect.standing = rint(5, 12);
    playSnd("vLifted");
    sayDone(`I joined ${SECTS[id].name}.`);
    notify("Sect joined", `You are now a member of <b>${SECTS[id].name}</b>.<br><br>${SECTS[id].bonus}`, true);
    openSect();
    return true;
  }

  function leaveSect() {
    const v = e();
    const d2 = deepOf();
    if (!v || !d2 || !d2.sect.id) return false;
    const old = SECTS[d2.sect.id].name;
    d2.sect.id = null;
    d2.sect.standing = 0;
    d2.sect.joined = null;
    C.x(4);
    sayDone(`I left ${old}.`);
    notify("Sect abandoned", `You cut ties with ${old}. Former allies will remember that. <b>Notoriety +4.</b>`, true);
    openSect();
    return true;
  }

  function elysiumTurn(mode) {
    const v = e();
    const d2 = deepOf();
    if (!v || !d2 || !d2.sect.id) return null;
    if (d2.rites.elysium === state.age) {
      notify("Not again", "You already attended Elysium this year.");
      return null;
    }
    d2.rites.elysium = state.age;
    const sect = SECTS[d2.sect.id];
    const roll = Math.random();
    let result = { mode, gained: 0, text: "" };
    if (mode === "attend") {
      // court politics
      if (roll < 0.6) {
        const gain = rint(4, 10);
        d2.sect.standing += gain;
        result.gained = gain;
        result.text = `You move through the Elysium salon, trading favours and rumours. The elders notice you. <b>Standing +${gain}.</b>`;
      } else if (roll < 0.85) {
        d2.sect.masq = clamp(d2.sect.masq + rint(2, 6), 0, 100);
        result.text = `You defend the Masquerade in open court. The room approves. <b>Masquerade +.</b>`;
      } else {
        const loss = rint(3, 8);
        d2.sect.standing = Math.max(0, d2.sect.standing - loss);
        result.gained = -loss;
        result.text = `A rival mocks you in front of the court and you leave humiliated. <b>Standing −${loss}.</b>`;
      }
    } else if (mode === "donate") {
      const cost = 5000;
      if (state.money < cost) {
        notify("Not enough money", `A court donation costs ${money(cost)}.`);
        return null;
      }
      state.money -= cost;
      const gain = rint(8, 16);
      d2.sect.standing += gain;
      result.gained = gain;
      result.text = `You donate ${money(cost)} to the sect's coffers. Your name is spoken with new respect. <b>Standing +${gain}.</b>`;
    } else if (mode === "enforce") {
      if (!I(8, "enforce the Masquerade")) return null;
      const gain = rint(8, 15);
      d2.sect.masq = clamp(d2.sect.masq + gain, 0, 100);
      C.x(-rint(1, 3));
      result.text = `You hunt down a breach in the Masquerade and silence the witnesses. <b>Masquerade +${gain}%.</b>`;
    }
    sayDone(`I attended ${sect.name}'s Elysium (${mode}).`);
    notify("Elysium", result.text, true);
    openSect();
    return result;
  }

  function openSect() {
    const v = e();
    const d2 = deepOf();
    if (!v || !d2) return;
    const list = prep("SECT & ELYSIUM", openVampMenu);
    if (!list) return;
    const st = d2.sect;
    if (!st.id) {
      list.innerHTML =
        `<div class="row sm dis"><img src="${a("council")}"><div class="t"><b>No Sect</b><span>Join a sect for court politics, protection and wars. Or stay free.</span></div></div><div class="sec">Join a Sect</div>` +
        SECT_IDS.map((id) => `<div class="row" data-join="${id}"><img src="${SECTS[id].icon}"><div class="t"><b>${SECTS[id].name} <em>· ${SECTS[id].style}</em></b><span>${SECTS[id].desc}</span></div>${DOTS_HTML}</div>`).join("");
      list.querySelectorAll("[data-join]").forEach((el) => {
        el.onclick = () => {
          playSnd("choice");
          joinSect(el.getAttribute("data-join"));
        };
      });
      list.scrollTop = 0;
      return;
    }
    const sect = SECTS[st.id];
    const rank = sectRank(st.standing);
    const war = st.war;
    list.innerHTML =
      `<div class="row sm dis"><img src="${sect.icon}"><div class="t"><b>${sect.name} <em>· ${rank}</em></b><span>Standing ${Math.round(st.standing)} · ${nextSectRank(st.standing)}</span></div></div>` +
      `<div class="row sm dis"><img src="${a("seal")}"><div class="t"><b>Masquerade <em>· ${Math.round(st.masq)}%</em></b><span>Keep the secret of the night. Below 40% the sect and hunters react.</span></div></div>` +
      (war ? `<div class="row" data-sact="war"><img src="${a("fangs")}"><div class="t"><b>Sect War: ${war.enemy}</b><span>${war.years} year(s) of war left. Join the war effort for standing and loot.</span></div>${DOTS_HTML}</div>` : "") +
      `<div class="sec">Elysium &amp; Court</div>` +
      `<div class="row" data-sact="attend"><img src="${a("council")}"><div class="t"><b>Attend Elysium</b><span>Court politics: trade favours, gain standing, defend the Masquerade (once a year)</span></div>${DOTS_HTML}</div>` +
      `<div class="row" data-sact="donate"><img src="emoji/1f4b0.png"><div class="t"><b>Donate to the Sect <em>(${money(5000)})</em></b><span>Buy respect at court</span></div>${DOTS_HTML}</div>` +
      `<div class="row" data-sact="enforce"><img src="${a("crossbow")}"><div class="t"><b>Enforce the Masquerade <em>(8% Essence)</em></b><span>Clean up breaches and raise the Masquerade</span></div>${DOTS_HTML}</div>` +
      `<div class="row" data-sact="spy"><img src="emoji/1f50e.png"><div class="t"><b>Counter-intelligence <em>(4% Essence)</em></b><span>Look for hunter moles inside the sect</span></div>${DOTS_HTML}</div>` +
      `<div class="sec">Rivals &amp; Rivals' Sects</div>` +
      (d2.dark.rivals.length ? d2.dark.rivals.map((rv) => `<div class="row sm dis"><img src="${a("fangs")}"><div class="t"><b>${rv.name} <em>· power ${Math.round(rv.power)}</em></b><span>Founded by ${rv.founder} in year ${rv.age}</span></div></div>`).join("") : `<div class="row sm dis"><img src="${a("coffin-progeny")}"><div class="t"><b>No rival sects</b><span>Betrayed progeny may found their own sect</span></div></div>`) +
      `<div class="sec">Membership</div>` +
      `<div class="row" data-sact="leave"><img src="emoji/1f6aa.png"><div class="t"><b>Leave the sect</b><span>Cut ties and lose your standing</span></div>${DOTS_HTML}</div>`;
    list.querySelectorAll("[data-sact]").forEach((el) => {
      el.onclick = () => {
        playSnd("choice");
        const act = el.getAttribute("data-sact");
        if (act === "attend") elysiumTurn("attend");
        else if (act === "donate") elysiumTurn("donate");
        else if (act === "enforce") elysiumTurn("enforce");
        else if (act === "leave") leaveSect();
        else if (act === "war") fightSectWar();
        else if (act === "spy") {
          if (!I(4, "sweep the sect for moles")) return;
          if (d2.sect.moles.length && chance(0.6)) {
            const mole = d2.sect.moles.shift();
            d2.sect.standing += rint(3, 8);
            sayDone(`I exposed a hunter mole in my sect: ${mole.name}.`);
            notify("Mole exposed", `${mole.name} was feeding information to the ${HUNTER_ORGS[mole.org].name}. <b>Standing rises.</b>`, true);
          } else {
            sayDone("I searched the sect for moles and found nothing.");
            notify("No moles found", "The sect appears clean this year.");
          }
          openSect();
        }
      };
    });
    list.scrollTop = 0;
  }

  function fightSectWar() {
    const v = e();
    const d2 = deepOf();
    if (!v || !d2 || !d2.sect.war) return null;
    if (d2.rites.war === state.age) {
      notify("Already fought", "You already fought in the sect war this year.");
      return null;
    }
    d2.rites.war = state.age;
    const war = d2.sect.war;
    const bonus = (d2.sect.id === "sabbat" ? 0.1 : 0) + (d2.powers.dreadaura && d2.powers.dreadaura.lv ? 0.05 * d2.powers.dreadaura.lv : 0) + (d2.shift && d2.shift.type === "wolf" ? 0.1 : 0);
    const odds = clamp(0.45 + (v.essence || 0) / 300 + bonus, 0.15, 0.9);
    const win = chance(odds);
    let res;
    if (win) {
      const gain = rint(8, 16);
      d2.sect.standing += gain;
      const loot = 300 * rint(5, 25);
      state.money += loot;
      war.years = Math.max(0, war.years - 1);
      if (war.years <= 0) d2.sect.war = null;
      C.x(rint(2, 5));
      sayDone(`I fought in the sect war against ${war.enemy} and won.`);
      notify("Victory in the war", `You break the enemy line. <b>Standing +${gain}</b> and <b>${money(loot)}</b> in spoils.`, true);
      res = { win: true, gain, loot };
    } else {
      d2.sect.standing = Math.max(0, d2.sect.standing - rint(4, 10));
      B(-rint(8, 16));
      state.stats.Health = Math.max(0, (state.stats.Health || 100) - rint(10, 22));
      war.years = Math.max(0, war.years - 1);
      if (war.years <= 0) d2.sect.war = null;
      sayDone(`I fought in the sect war against ${war.enemy} and was wounded.`);
      notify("Defeat in the war", `The enemy pushes you back. <b>Standing and Essence fall, Health drops.</b>`, true);
      res = { win: false };
    }
    openSect();
    return res;
  }

  function tickSect(v, d2) {
    const st = d2.sect;
    // Masquerade slowly decays with Notoriety
    const decay = (v.notoriety || 0) / 250 + (st.id === "sabbat" ? 0.03 : 0.01);
    st.masq = clamp(st.masq - decay + (st.id === "camarilla" ? 0.02 : 0), 0, 100);
    if (st.masq < 40) {
      if (st.id === "camarilla") {
        st.standing = Math.max(0, st.standing - rint(2, 6));
        if (st.masq < 20) {
          for (const id of ORG_IDS) d2.hunters.orgs[id].heat += rint(3, 8);
          sayDone("The Masquerade is breaking. The Court and the hunters are closing in.");
        }
      }
    }
    // sect wars
    if (st.id && !st.war && chance(0.1)) {
      const enemies = SECT_IDS.filter((id) => id !== st.id);
      const enemy = SECTS[any(enemies)];
      st.war = { enemy: enemy.name, years: rint(2, 4), enemyId: enemy.id };
      sayDone(`My sect is at war with ${enemy.name}!`);
    }
    if (st.war) {
      st.war.years -= 1;
      if (st.war.years <= 0) {
        sayDone(`The sect war with ${st.war.enemy} has ended.`);
        st.war = null;
      }
    }
    // passive sect effects
    if (st.id === "anarch" && st.standing > 0) {
      // cheaper truce applied in cost; small court freedom
    }
    // rival sects grow
    for (const rv of d2.dark.rivals) {
      rv.power = clamp((rv.power || 20) + rint(1, 5), 0, 100);
      if (rv.power > 70 && chance(0.12)) {
        C.x(rint(3, 7));
        sayDone(`The rival sect ${rv.name} is spreading rumours about me.`);
      }
    }
  }

  // ================================================================ DARK: torpor / memory
  function enterTorpor(years) {
    const v = e();
    const d2 = deepOf();
    if (!v || !d2) return null;
    if (d2.dark.torpor) return d2.dark.torpor;
    const turns = years != null ? years : rint(5, 20);
    d2.dark.torpor = { started: state.age, turns, untilAge: state.age + turns, changed: false };
    playSnd("vContribute");
    sayDone(`I fell into torpor. I will wake in ${turns} years.`);
    notify("Torpor", `Your body stops. You seal yourself in your haven and fall into a deep sleep.<br><br>You will wake in <b>${turns} year(s)</b> — if nothing finds you first.`, true);
    return d2.dark.torpor;
  }

  function wakeFromTorpor() {
    const v = e();
    const d2 = deepOf();
    if (!v || !d2 || !d2.dark.torpor) return null;
    const t = d2.dark.torpor;
    const slept = t.turns === 0 ? 0 : Math.max(1, t.untilAge - t.started);
    d2.dark.torpor = null;
    // world changed
    C.x(-rint(10, 25));
    d2.sect.masq = clamp(d2.sect.masq + rint(5, 15), 0, 100);
    for (const id of ORG_IDS) d2.hunters.orgs[id].heat = Math.max(0, d2.hunters.orgs[id].heat - rint(5, 15));
    d2.dark.memory = clamp(d2.dark.memory - rint(5, 15), 0, 100);
    let changed = 0;
    for (const p of [...(state.friends || []), ...(state.family || [])]) {
      if (!p || p.dead) continue;
      if (chance(Math.min(0.6, slept * 0.03))) {
        p.dead = true;
        changed++;
      } else if (typeof p.rel === "number") {
        p.rel = Math.max(0, p.rel - rint(5, 20));
      }
    }
    B(rint(10, 25));
    playSnd("vEncounter");
    sayDone(`I woke from torpor after ${slept} years to a changed world.`);
    notify(
      "Awakening",
      `You claw your way out of torpor after <b>${slept} year(s)</b>. The city has moved on — faces are gone, allies have aged or died, and your enemies have forgotten your name.<br><br>${changed ? `<b>${changed} people you knew are dead.</b><br>` : ""}Notoriety and hunter heat have faded. Your memory is thinner.`,
      true,
    );
    return { slept, changed };
  }

  function openDark() {
    const v = e();
    const d2 = deepOf();
    if (!v || !d2) return;
    const list = prep("TORPOR & MEMORY", openVampMenu);
    if (!list) return;
    const t = d2.dark.torpor;
    const mem = Math.round(d2.dark.memory);
    list.innerHTML =
      `<div class="row sm dis"><img src="emoji/1f319.png"><div class="t"><b>Memory <em>· ${mem}%</em></b><span>Centuries wear the mind thin. Low memory loses skills, relationships and power levels.</span></div></div>` +
      (t
        ? `<div class="row sm dis"><img src="${a("coffin")}"><div class="t"><b>Torpor <em>· ${t.turns} year(s) left</em></b><span>You sleep until year ${t.untilAge}. Only time will wake you.</span></div></div>`
        : `<div class="row" data-dact="torpor"><img src="${a("coffin")}"><div class="t"><b>Enter Torpor</b><span>Sleep for years to escape hunters and debt. The world will change while you sleep (needs low Essence or free will)</span></div>${DOTS_HTML}</div>`) +
      `<div class="row" data-dact="recall"><img src="emoji/1f4dc.png"><div class="t"><b>Recall Your Memories</b><span>Spend quiet nights remembering who you were (once a year, restores memory)</span></div>${DOTS_HTML}</div>` +
      `<div class="row" data-dact="huntersleep"><img src="${a("crossbow")}"><div class="t"><b>Hide from Hunters</b><span>Lay low and lower every hunter organisation's heat (once a year)</span></div>${DOTS_HTML}</div>` +
      (d2.dark.rivals.length
        ? `<div class="sec">Rival Sects</div>` + d2.dark.rivals.map((rv, i) => `<div class="row sm" data-rival="${i}"><img src="${a("fangs")}"><div class="t"><b>${rv.name} <em>· power ${Math.round(rv.power)}</em></b><span>Founded by ${rv.founder}</span></div>${DOTS_HTML}</div>`).join("")
        : "");
    list.querySelectorAll("[data-dact]").forEach((el) => {
      el.onclick = () => {
        playSnd("choice");
        const act = el.getAttribute("data-dact");
        if (act === "torpor") {
          if (d2.rites.torpor === state.age) return notify("Not yet", "You cannot enter torpor twice in one year.");
          d2.rites.torpor = state.age;
          enterTorpor();
          openDark();
        } else if (act === "recall") {
          if (d2.rites.recall === state.age) return notify("Not again", "You already spent this year remembering.");
          d2.rites.recall = state.age;
          if (!I(3, "recall your memories")) return;
          const gain = rint(6, 12);
          d2.dark.memory = clamp(d2.dark.memory + gain, 0, 100);
          sayDone("I spent the year remembering who I was.");
          notify("Memories recalled", `You write down the faces and places before they fade. <b>Memory +${gain}%</b>.`, true);
          openDark();
        } else if (act === "huntersleep") {
          if (d2.rites.huntersleep === state.age) return notify("Not again", "You already lay low this year.");
          d2.rites.huntersleep = state.age;
          for (const id of ORG_IDS) d2.hunters.orgs[id].heat = Math.max(0, d2.hunters.orgs[id].heat - rint(8, 16));
          C.x(-rint(3, 7));
          sayDone("I lay low for a year to throw hunters off my scent.");
          notify("Lay low", "The hunter organisations lose your trail. <b>Heat falls and Notoriety drops.</b>");
          openDark();
        }
      };
    });
    list.querySelectorAll("[data-rival]").forEach((el) => {
      el.onclick = () => {
        playSnd("choice");
        const i = +el.getAttribute("data-rival");
        const rv = d2.dark.rivals[i];
        if (!rv) return;
        F({
          iconSrc: a("fangs"),
          title: rv.name,
          close: () => openDark(),
          lead: `A rival sect founded by <b>${rv.founder}</b>. Power ${Math.round(rv.power)}.`,
          choices: [
            ["Crush the rival sect (10% Essence)", () => {
              if (!I(10, "crush a rival sect")) return;
              const odds = clamp(0.35 + (v.essence || 0) / 350 + (v.lord ? 0.15 : 0), 0.1, 0.9);
              if (chance(odds)) {
                d2.dark.rivals.splice(i, 1);
                d2.sect.standing += rint(5, 12);
                C.x(-rint(2, 5));
                sayDone(`I crushed the rival sect ${rv.name}.`);
                notify("Rival crushed", `${rv.name} is broken and scattered. <b>Standing rises.</b>`, true);
              } else {
                B(-rint(6, 12));
                C.x(rint(3, 6));
                sayDone(`I tried to crush ${rv.name} and failed.`);
                notify("Failed", `${rv.name} fought back and mocked you publicly. <b>Essence down, Notoriety up.</b>`, true);
              }
              openDark();
            }],
          ],
        });
      };
    });
    list.scrollTop = 0;
  }

  function tickDark(v, d2) {
    const dark = d2.dark;
    // torpor handling
    if (dark.torpor) {
      dark.torpor.turns -= 1;
      if (dark.torpor.turns <= 0) wakeFromTorpor();
      else {
        // sleeping: no event this year, slight essence recovery
        B(rint(1, 3));
      }
      return; // skip other dark effects while asleep
    }
    // forced torpor when starving
    if ((v.essence || 0) <= 0 && state.stats.Health < 40 && !dark.torpor && chance(0.5)) {
      enterTorpor(rint(3, 10));
      return;
    }
    // memory decay with centuries
    const yearsVamp = state.age - (v.since || state.age);
    if (yearsVamp > 150) {
      const decay = 0.5 + (yearsVamp - 150) / 400;
      if (chance(clamp(decay, 0, 0.8))) {
        dark.memory = clamp(dark.memory - rint(1, 4), 0, 100);
      }
    }
    if (dark.memory < 40 && chance(0.2)) {
      const learned = X.POWER_IDS.filter((id) => v.powers[id] && v.powers[id].lv > 1);
      if (learned.length) {
        const id = any(learned);
        v.powers[id].lv -= 1;
        sayDone(`My memory failed and I forgot how to use ${X.POWERS[id].name} at full strength.`);
      }
      for (const p of (state.friends || []).slice(0, 12)) {
        if (p && typeof p.rel === "number") p.rel = Math.max(0, p.rel - rint(3, 10));
      }
      sayDone("The centuries blur together and old faces slip away.");
    }
    if (dark.memory < 15 && chance(0.15)) {
      dark.memory = clamp(dark.memory + rint(1, 5), 0, 100);
    }
  }

  // ================================================================ ECONOMY
  function openBiz() {
    const v = e();
    const d2 = deepOf();
    if (!v || !d2) return;
    const list = prep("VAMPIRE BUSINESSES", openVampMenu);
    if (!list) return;
    let income = 0;
    let heat = 0;
    for (const id of BIZ_IDS) {
      const b = d2.biz[id];
      income += b.lv * BIZ[id].income;
      heat += b.lv * BIZ[id].heat;
    }
    list.innerHTML =
      `<div class="row sm dis"><img src="emoji/1f4b0.png"><div class="t"><b>Passive income: ${money(income)}/yr</b><span>Money comes in every year, even while you sleep in torpor. Risk heat: ${Math.round(heat)}.</span></div></div>` +
      `<div class="sec">Businesses</div>` +
      BIZ_IDS.map((id) => {
        const b = d2.biz[id];
        const info = BIZ[id];
        const stateTxt = b.lv === 0 ? `Buy for ${money(info.baseCost)}` : `Lv ${b.lv} · +${money(info.income * b.lv)}/yr${b.lv < 5 ? ` · Upgrade ${money(info.baseCost * (b.lv + 1))}` : " · MAX"}`;
        return `<div class="row" data-biz="${id}"><img src="${info.icon}"><div class="t"><b>${info.name} <em>(${stateTxt})</em></b><span>${info.desc}</span></div>${DOTS_HTML}</div>`;
      }).join("");
    list.querySelectorAll("[data-biz]").forEach((el) => {
      el.onclick = () => {
        playSnd("choice");
        const id = el.getAttribute("data-biz");
        const b = d2.biz[id];
        const info = BIZ[id];
        if (b.lv === 0) {
          if (state.money < info.baseCost) return notify("Not enough money", `You need ${money(info.baseCost)} to buy the ${info.name}.`);
          state.money -= info.baseCost;
          b.lv = 1;
          playSnd("vProperty");
          sayDone(`I bought a ${info.name}.`);
          notify("Business bought", `You own a <b>${info.name}</b>. It will bring in <b>${money(info.income)}</b> every year.`, true);
          openBiz();
        } else if (b.lv >= 5) {
          notify("Maxed out", `${info.name} is already at level 5.`);
        } else {
          const cost = info.baseCost * (b.lv + 1);
          if (state.money < cost) return notify("Not enough money", `Upgrading ${info.name} costs ${money(cost)}.`);
          state.money -= cost;
          b.lv += 1;
          playSnd("vProperty");
          sayDone(`I upgraded my ${info.name} to level ${b.lv}.`);
          notify("Business upgraded", `<b>${info.name}</b> is now level <b>${b.lv}</b>. Income rises to ${money(info.income * b.lv)}/yr.`, true);
          openBiz();
        }
      };
    });
    list.scrollTop = 0;
  }

  function tickBiz(v, d2) {
    let income = 0;
    let heat = 0;
    for (const id of BIZ_IDS) {
      const b = d2.biz[id];
      if (!b || b.lv <= 0) continue;
      const mult = d2.sect.id === "anarch" ? 1.2 : 1;
      income += Math.round(BIZ[id].income * b.lv * mult);
      heat += BIZ[id].heat * b.lv;
      if (b.lv > 0 && d2.sect.masq < 100 && chance(0.05 * b.lv)) {
        d2.sect.masq = clamp(d2.sect.masq - rint(1, 3), 0, 100);
      }
    }
    if (income > 0) {
      state.money += income;
      sayDone(`My vampire businesses brought in ${money(income)} this year.`);
    }
    if (heat > 0) {
      // risk of a business scandal raising hunter heat
      if (chance(clamp(heat / 200, 0, 0.35))) {
        for (const id of ORG_IDS) d2.hunters.orgs[id].heat += rint(2, 6);
        sayDone("A police raid on one of my businesses drew hunter attention.");
      }
    }
  }

  // ================================================================ SHAPESHIFTING
  function shiftForm(type) {
    const v = e();
    const d2 = deepOf();
    if (!v || !d2 || !SHIFTS[type]) return false;
    if (d2.shift && d2.shift.type === type) {
      // revert
      d2.shift = null;
      sayDone("I returned to my human guise.");
      notify("Human guise", "You fold your beast back inside your skin.");
      return true;
    }
    if (d2.rites.shift === state.age) {
      notify("Not yet", "You already shapeshifted this year.");
      return false;
    }
    const info = SHIFTS[type];
    if (!I(info.cost, `shapeshift into a ${type}`)) return false;
    d2.rites.shift = state.age;
    d2.shift = { type, since: state.age };
    playSnd("vBat");
    sayDone(`I took the form of a ${type}.`);
    notify("Shapeshift", `<b>${info.name}</b>: ${info.desc}`, true);
    return true;
  }

  function shiftAction(action) {
    const v = e();
    const d2 = deepOf();
    if (!v || !d2) return null;
    if (!d2.shift) {
      notify("No form", "Shapeshift first.");
      return null;
    }
    const type = d2.shift.type;
    const key = `sh_${type}_${action}`;
    if (d2.rites[key] === state.age) {
      notify("Not again", "You already did that this year.");
      return null;
    }
    d2.rites[key] = state.age;
    if (action === "scout") {
      if (type === "bat") {
        // fly: find blood bag
        if (d2.blood.bags.length < bagCap(v)) {
          const bag = makeBag(randomBloodType(), rint(2, 5), "stolen while flying");
          d2.blood.bags.push(bag);
          for (const id of ORG_IDS) d2.hunters.orgs[id].heat = Math.max(0, d2.hunters.orgs[id].heat - rint(1, 4));
          sayDone("I flew over the city as a bat and slipped a blood bag out of a clinic window.");
          notify("Bat flight", `You found <b>${bag.type}</b> blood, quality ${bag.q}/5, and scouted the hunters' routes.`, true);
          return bag;
        }
        C.x(-rint(2, 5));
        sayDone("I circled the city all night as a bat and learned the hunters' patrols.");
        notify("Bat flight", "You mapped the hunters' routes. <b>Notoriety falls.</b>", true);
        return "scout";
      }
      if (type === "wolf") {
        const gain = rint(6, 12);
        B(gain);
        d2.sect.masq = clamp(d2.sect.masq - rint(0, 2), 0, 100);
        sayDone("I tracked prey through the forest as a wolf.");
        notify("Wolf hunt", `You run down a deer and feed under the pines. <b>Essence +${gain}%.</b>`, true);
        return gain;
      }
      if (type === "mist") {
        // slip into a blood bank / safe
        C.x(-rint(3, 7));
        if (d2.blood.bags.length < bagCap(v)) {
          const bag = makeBag(randomBloodType(), rint(1, 5), "slid through keyholes");
          d2.blood.bags.push(bag);
          sayDone("I seeped under the blood bank door as mist.");
          notify("Mist theft", `You drift through the vents and take <b>${bag.type}</b> blood. No one saw a thing.`, true);
          return bag;
        }
        state.money += 400 * rint(2, 8);
        sayDone("I slipped into a locked office as mist and found cash.");
        notify("Mist theft", "You drifted through the keyhole and emptied a drawer.", true);
        return "theft";
      }
    }
    if (action === "escape") {
      for (const id of ORG_IDS) d2.hunters.orgs[id].heat = Math.max(0, d2.hunters.orgs[id].heat - rint(6, 14));
      C.x(-rint(5, 12));
      if (type === "bat") {
        sayDone("I scattered into a cloud of bats and escaped every hunter in the city.");
      } else if (type === "wolf") {
        sayDone("I bolted into the alleys as a wolf and outran every hunter.");
      } else {
        sayDone("I turned to mist and let the hunters swing at empty air.");
      }
      notify("Escaped", `You vanished in ${type} form. <b>Hunter heat and Notoriety drop.</b>`, true);
      return "escape";
    }
    if (action === "hunt") {
      const gain = Math.round(rint(8, 14) * (type === "wolf" ? 1.25 : 1) * (d2.sect.id === "sabbat" ? 1.15 : 1));
      B(gain);
      C.x(rint(1, 4));
      sayDone(`I hunted in ${type} form and drank deep.`);
      notify("Hunt", `You catch a victim in ${type} form. <b>Essence +${gain}%.</b>`, true);
      return gain;
    }
    return null;
  }

  function openShift() {
    const v = e();
    const d2 = deepOf();
    if (!v || !d2) return;
    const list = prep("SHAPESHIFTING", openVampMenu);
    if (!list) return;
    const cur = d2.shift;
    list.innerHTML =
      `<div class="row sm dis"><img src="emoji/1f43a.png"><div class="t"><b>Current Form: ${cur ? SHIFTS[cur.type].name : "Human guise"}</b><span>Each form gives real bonuses, and each has its own yearly actions. Changing form costs Essence and once a year.</span></div></div>` +
      `<div class="sec">Forms</div>` +
      SHIFT_IDS.map((id) => {
        const info = SHIFTS[id];
        return `<div class="row" data-sh="${id}"><img src="${info.icon}"><div class="t"><b>${info.name}${cur && cur.type === id ? " <em>· Active</em>" : ""} <em>· ${info.cost}% Essence</em></b><span>${info.desc}</span></div>${DOTS_HTML}</div>`;
      }).join("") +
      (cur
        ? `<div class="sec">${SHIFTS[cur.type].name} Actions</div>` +
          `<div class="row" data-sha="scout"><img src="${SHIFTS[cur.type].icon}"><div class="t"><b>${cur.type === "bat" ? "Fly and scout" : cur.type === "wolf" ? "Track prey" : "Slip through keyholes"}</b><span>${cur.type === "bat" ? "Find blood and map hunter routes" : cur.type === "wolf" ? "Hunt in the wild for Essence" : "Steal blood or money from locked places"}</span></div>${DOTS_HTML}</div>` +
          `<div class="row" data-sha="hunt"><img src="${a("fangs")}"><div class="t"><b>Hunt in ${cur.type} form</b><span>Feed as a beast and gain Essence</span></div>${DOTS_HTML}</div>` +
          `<div class="row" data-sha="escape"><img src="${a("crossbow")}"><div class="t"><b>Escape the hunters</b><span>Drop heat and Notoriety by vanishing</span></div>${DOTS_HTML}</div>`
        : "");
    list.querySelectorAll("[data-sh]").forEach((el) => {
      el.onclick = () => {
        playSnd("choice");
        shiftForm(el.getAttribute("data-sh"));
        openShift();
      };
    });
    list.querySelectorAll("[data-sha]").forEach((el) => {
      el.onclick = () => {
        playSnd("choice");
        shiftAction(el.getAttribute("data-sha"));
        openShift();
      };
    });
    list.scrollTop = 0;
  }

  // ================================================================ RITUALS
  function performRitual(id) {
    const v = e();
    const d2 = deepOf();
    const r = RITUALS[id];
    if (!v || !d2 || !r) return false;
    if (d2.rites["rit_" + id] === state.age) {
      notify("Already done", "You already performed this ritual this year.");
      return false;
    }
    const h = d2.haven;
    if (r.needPrisoner) {
      if (!h.prisoners.length) {
        notify("No prisoner", "You need a prisoner in your haven's cells for this ritual.");
        return false;
      }
      const victim = h.prisoners.shift();
      d2.rites["rit_" + id] = state.age;
      const gain = rint(18, 34);
      B(gain);
      v.blXp = (v.blXp || 0) + rint(2, 5);
      C.x(rint(4, 9));
      playSnd("vKill");
      sayDone(`I sacrificed ${victim.name} to the night.`);
      notify("Sacrifice accepted", `The night drinks ${victim.name}'s last breath. <b>Essence +${gain}%</b>, bloodline XP rises, Notoriety +.`, true);
      return true;
    }
    if (r.bags) {
      if (d2.blood.bags.length < r.bags) {
        notify("Not enough blood", `This ritual needs ${r.bags} stored blood bag(s).`);
        return false;
      }
      d2.blood.bags.splice(0, r.bags);
    }
    if (r.essence && !I(r.essence, `perform ${r.name}`)) return false;
    d2.rites["rit_" + id] = state.age;
    if (id === "communion") {
      const gain = rint(16, 28);
      B(gain);
      if (d2.blood.addiction.level > 0) d2.blood.addiction.level -= 1;
      playSnd("vContribute");
      sayDone("I drank the Blood Communion with my progeny.");
      notify("Blood Communion", `The circle holds. <b>Essence +${gain}%</b> and your blood addiction eases.`, true);
      return true;
    }
    if (id === "invocation") {
      const roll = Math.random();
      playSnd("vEncounter");
      if (roll < 0.3) {
        v.ward = Math.min(3, (v.ward || 0) + 1);
        sayDone("I invoked the shadows and they promised to warn me of death.");
        notify("Boon: Death Ward", "The dark spirits grant you a <b>Death Ward</b> — death misses you once.", true);
      } else if (roll < 0.55) {
        const gain = 200 * rint(5, 30);
        state.money += gain;
        sayDone("I invoked the shadows and they brought me hidden gold.");
        notify("Boon: Hidden gold", `Cold hands push a chest of <b>${money(gain)}</b> at your feet.`, true);
      } else if (roll < 0.8) {
        d2.sect.masq = clamp(d2.sect.masq + rint(8, 15), 0, 100);
        for (const id2 of ORG_IDS) d2.hunters.orgs[id2].heat = Math.max(0, d2.hunters.orgs[id2].heat - rint(4, 10));
        sayDone("I invoked the shadows and they hid my trail.");
        notify("Boon: Hidden trail", "<b>Masquerade rises</b> and hunter heat falls.", true);
      } else {
        state.stats.Health = Math.max(0, (state.stats.Health || 100) - rint(8, 16));
        C.x(rint(4, 8));
        sayDone("I invoked the shadows and something answered that I did not expect.");
        notify("The dark answers", "Something ancient pushes back. <b>Health drops, Notoriety rises.</b>", true);
      }
      return true;
    }
    if (id === "century") {
      const gain = rint(12, 22);
      d2.dark.memory = clamp(d2.dark.memory + gain, 0, 100);
      C.x(-rint(1, 4));
      playSnd("vLifted");
      sayDone("I performed the Rite of the Stolen Century and held on to my memories.");
      notify("Rite complete", `The centuries settle back into place. <b>Memory +${gain}%</b>.`, true);
      return true;
    }
    if (id === "feast") {
      const gain = rint(30, 50);
      B(gain);
      if (chance(0.3)) C.x(rint(3, 7));
      playSnd("vContribute");
      sayDone("My progeny and I held a Blood Feast.");
      notify("Blood Feast", `Laughter, red cups, and the beast satisfied. <b>Essence +${gain}%.</b>`, true);
      return true;
    }
    return false;
  }

  function openRituals() {
    const v = e();
    const d2 = deepOf();
    if (!v || !d2) return;
    const list = prep("BLOOD RITUALS", openVampMenu);
    if (!list) return;
    const h = d2.haven;
    list.innerHTML =
      `<div class="row sm dis"><img src="emoji/1f52e.png"><div class="t"><b>Blood Rituals</b><span>Blood bags: ${d2.blood.bags.length} · Prisoners: ${h.prisoners.length} · Each ritual once a year.</span></div></div><div class="sec">Rites</div>` +
      RITUAL_IDS.map((id) => {
        const r = RITUALS[id];
        const done = d2.rites["rit_" + id] === state.age;
        return `<div class="row${done ? " dis" : ""}" data-rit="${id}"><img src="${r.icon}"><div class="t"><b>${r.name}${done ? " <em>· Done this year</em>" : ""}</b><span>${r.desc}</span></div>${DOTS_HTML}</div>`;
      }).join("");
    list.querySelectorAll("[data-rit]").forEach((el) => {
      el.onclick = () => {
        if (el.classList.contains("dis")) return;
        playSnd("choice");
        performRitual(el.getAttribute("data-rit"));
        openRituals();
      };
    });
    list.scrollTop = 0;
  }

  // ================================================================ FORBIDDEN POWERS
  function learnDeepPower(id) {
    const v = e();
    const d2 = deepOf();
    const p = DEEP_POWERS[id];
    if (!v || !d2 || !p) return false;
    const st = d2.powers[id];
    if (st && st.lv >= 1) return false;
    if (!I(10, `learn ${p.name}`)) return false;
    d2.powers[id] = { lv: 1, last: -99 };
    playSnd("vEncounter");
    sayDone(`I learned the forbidden power ${p.name}.`);
    notify("New power", `You can now use <b>${p.name}</b>.<br><br>${p.desc}`, true);
    return true;
  }

  function upgradeDeepPower(id) {
    const v = e();
    const d2 = deepOf();
    const p = DEEP_POWERS[id];
    if (!v || !d2 || !p) return false;
    const st = d2.powers[id];
    if (!st || st.lv < 1) return false;
    if (st.lv >= 5) return false;
    const cost = 10 + st.lv * 10;
    if (!I(cost, `upgrade ${p.name}`)) return false;
    st.lv += 1;
    v.blXp = (v.blXp || 0) + 1;
    playSnd("vContribute");
    sayDone(`I mastered ${p.name} to level ${st.lv}.`);
    notify("Power upgraded", `<b>${p.name}</b> is now level <b>${st.lv}</b>.`, true);
    return true;
  }

  function useDeepPower(id) {
    const v = e();
    const d2 = deepOf();
    const p = DEEP_POWERS[id];
    if (!v || !d2 || !p) return false;
    const st = d2.powers[id];
    if (!st || st.lv < 1) {
      notify("Locked", "Learn this power first.");
      return false;
    }
    if (state.age - (st.last || -99) < dpCd(p, v)) {
      notify("Not ready", `${p.name} is still recovering.`);
      return false;
    }
    if (!I(dpCost(p, st.lv), `use ${p.name}`)) return false;
    st.last = state.age;
    v.blXp = (v.blXp || 0) + 1;
    const lv = st.lv;
    playSnd("vHypno");
    if (id === "shadowsight") {
      const heatDrop = rint(4, 8) + lv;
      for (const oid of ORG_IDS) d2.hunters.orgs[oid].heat = Math.max(0, d2.hunters.orgs[oid].heat - heatDrop);
      if (d2.blood.bags.length < bagCap(v)) d2.blood.bags.push(makeBag(randomBloodType(), rint(2, 5), "found in the dark"));
      sayDone("I opened my night sight and read the darkness.");
      notify("Night Sight", `You spot a hidden blood bag and every hunter hiding in the shadows. <b>Hunter heat −${heatDrop}.</b>`, true);
      return true;
    }
    if (id === "beastcommand") {
      if (chance(0.55 + lv * 0.06)) {
        const bag = d2.blood.bags.length < bagCap(v) ? makeBag(randomBloodType(), rint(2, 5), "fetched by beasts") : null;
        if (bag) d2.blood.bags.push(bag);
        for (const oid of ORG_IDS) d2.hunters.orgs[oid].heat = Math.max(0, d2.hunters.orgs[oid].heat - rint(3, 7));
        sayDone("I commanded the beasts of the night to fetch and harass.");
        notify("Beast Command", `Rats and crows obey. ${bag ? `They bring you a <b>${bag.type}</b> blood bag.` : "They harry the hunters."}`, true);
      } else {
        C.x(rint(1, 4));
        sayDone("The beasts ignored my command and made a mess in public.");
        notify("Beasts disobey", "The animals scatter noisily and people notice. <b>Notoriety up.</b>", true);
      }
      return true;
    }
    if (id === "shadowstep") {
      const drop = rint(6, 12) + lv * 2;
      C.x(-drop);
      for (const oid of ORG_IDS) d2.hunters.orgs[oid].heat = Math.max(0, d2.hunters.orgs[oid].heat - rint(4, 8));
      sayDone("I stepped through the shadows and vanished.");
      notify("Shadow Step", `You slip between dark corners. <b>Notoriety −${drop}%</b> and hunter heat falls.`, true);
      return true;
    }
    if (id === "bloodcraft") {
      if (!d2.blood.bags.length) {
        notify("No bags", "You need a stored blood bag to refine.");
        return false;
      }
      const bag = d2.blood.bags[d2.blood.bags.length - 1];
      if (bag.q < 5) {
        bag.q += 1;
        sayDone("I refined a bag of blood with my Crimson Craft.");
        notify("Blood refined", `The ${bag.type} bag is now quality <b>${bag.q}/5</b>.`, true);
      } else {
        const bonus = makeBag(bag.type, 5, "refined");
        if (d2.blood.bags.length < bagCap(v)) d2.blood.bags.push(bonus);
        sayDone("I split a perfect bag into two.");
        notify("Blood refined", "You stretch the perfect bag into another.", true);
      }
      return true;
    }
    if (id === "dreadaura") {
      C.x(-rint(4, 9));
      for (const oid of ORG_IDS) d2.hunters.orgs[oid].heat = Math.max(0, d2.hunters.orgs[oid].heat - rint(2, 6));
      d2.sect.standing += rint(2, 5);
      sayDone("I let my dread aura loose over the city.");
      notify("Dread Aura", `Mortals cross the street to avoid you. <b>Notoriety falls</b>, sect standing rises.`, true);
      return true;
    }
    if (id === "soulthirst") {
      if (!d2.blood.bags.length) {
        notify("No bags", "You need a blood bag to devour.");
        return false;
      }
      const bag = d2.blood.bags.pop();
      const gain = Math.round(rint(12, 22) * (BLOOD[bag.type] ? BLOOD[bag.type].mult : 1));
      B(gain);
      state.stats.Health = 100;
      sayDone("I devoured a bag of blood and healed my wounds.");
      notify("Soul Thirst", `You drink the bag down to the last drop. <b>Essence +${gain}%</b>, Health 100%.`, true);
      return true;
    }
    return true;
  }

  function openDeepPowers() {
    const v = e();
    const d2 = deepOf();
    if (!v || !d2) return;
    const list = prep("FORBIDDEN POWERS", openVampMenu);
    if (!list) return;
    list.innerHTML =
      `<div class="row sm dis"><img src="${a("fangs")}"><div class="t"><b>Forbidden Powers</b><span>New powers with upgrade trees. Learn with 10% Essence, master them to level 5.</span></div></div><div class="sec">Powers</div>` +
      DEEP_POWER_IDS.map((id) => {
        const p = DEEP_POWERS[id];
        const st = d2.powers[id];
        const lv = st ? st.lv : 0;
        const cd = dpCd(p, v);
        const ready = lv > 0 && state.age - (st.last || -99) >= cd;
        const status = lv < 1 ? "Locked · 10% Essence to learn" : `Lv ${lv}/5 · ${dpCost(p, lv)}% Essence · ${ready ? "Ready" : `Recovers in ${Math.max(1, cd - (state.age - st.last))} year(s)`}`;
        return `<div class="row" data-dp="${id}"><img src="${p.icon}"><div class="t"><b>${p.name}${lv > 0 ? ` <em>· Lv ${lv}/5</em>` : ""}</b><span>${status}</span></div>${DOTS_HTML}</div>`;
      }).join("");
    list.querySelectorAll("[data-dp]").forEach((el) => {
      el.onclick = () => {
        playSnd("choice");
        openDeepPowerDetail(el.getAttribute("data-dp"));
      };
    });
    list.scrollTop = 0;
  }

  function openDeepPowerDetail(id) {
    const v = e();
    const d2 = deepOf();
    const p = DEEP_POWERS[id];
    if (!v || !d2 || !p) return;
    const st = d2.powers[id];
    const lv = st ? st.lv : 0;
    const choices = [];
    if (lv < 1) {
      choices.push(["Learn this power (10% Essence)", () => {
        if (learnDeepPower(id)) {
          openDeepPowers();
          openDeepPowerDetail(id);
        }
      }]);
    } else {
      const ready = state.age - (st.last || -99) >= dpCd(p, v);
      choices.push([ready ? `Use (${dpCost(p, lv)}% Essence)` : `Recovering (${Math.max(1, dpCd(p, v) - (state.age - st.last))} year(s))`, () => {
        if (!ready) return notify("Not ready", `${p.name} needs time to recover.`);
        if (useDeepPower(id)) openDeepPowers();
      }]);
      if (lv < 5) {
        const upCost = 10 + lv * 10;
        choices.push([`Upgrade to Lv ${lv + 1} (${upCost}% Essence)`, () => {
          if (upgradeDeepPower(id)) openDeepPowers();
        }]);
      }
    }
    F({
      iconSrc: p.icon,
      title: p.name,
      close: () => openDeepPowers(),
      lead: `${p.desc}<br><br>Cooldown: ${dpCd(p, v)} year(s). Higher levels lower the cost and raise the effect.`,
      rows: [
        ["Level", lv ? `${lv}/5` : "Not learned"],
        ["Essence Cost", lv ? `${dpCost(p, lv)}%` : "10% to learn"],
        ["Cooldown", `${dpCd(p, v)} year(s)`],
      ],
      choices,
    });
  }

  // ================================================================ mods wrapping
  function wrapMods() {
    const mods = (window.VAMP_MODS = window.VAMP_MODS || {});
    const wrap = (name, fn) => {
      const prev = mods[name];
      const orig = typeof prev === "function" ? prev : (arg) => arg;
      mods[name] = function (arg) {
        let base;
        try {
          base = orig.call(this, arg);
        } catch {
          base = arg;
        }
        try {
          return fn(base, arg);
        } catch {
          return base;
        }
      };
    };
    const deep = () => {
      try {
        const v = e();
        return v && active() ? ensureDeep(v) : null;
      } catch {
        return null;
      }
    };
    wrap("huntEss", (base) => {
      const d2 = deep();
      const v = e();
      if (!d2) return base;
      let m = 1;
      if (d2.shift && d2.shift.type === "wolf") m *= 1.25;
      if (d2.sect.id === "sabbat") m *= 1.15;
      if (hasCurse(v, "Threshold Bound")) m *= 0.85;
      const pw = d2.powers.soulthirst;
      if (pw && pw.lv) m *= 1 + 0.08 * pw.lv;
      return Math.round((Number(base) || 0) * m);
    });
    wrap("fleeBonus", (base) => {
      const d2 = deep();
      if (!d2) return base;
      let b = Number(base) || 0;
      if (d2.shift && (d2.shift.type === "bat" || d2.shift.type === "mist")) b += 0.35;
      const pw = d2.powers.shadowsight;
      if (pw && pw.lv) b += 0.03 * pw.lv;
      return b;
    });
    wrap("huntFight", (base) => {
      const d2 = deep();
      const v = e();
      if (!d2) return base;
      let b = Number(base) || 0;
      if (d2.shift && d2.shift.type === "wolf") b += 0.2;
      if (hasCurse(v, "Silver Burn")) b -= 0.1;
      const pw = d2.powers.shadowsight;
      if (pw && pw.lv) b += 0.02 * pw.lv;
      return b;
    });
    wrap("costMul", (base) => {
      const d2 = deep();
      if (!d2) return base;
      let m = Number(base) || 1;
      const pw = d2.powers.bloodcraft;
      if (pw && pw.lv) m *= 1 - 0.03 * pw.lv;
      return Math.max(0.4, m);
    });
    wrap("notMul", (base) => {
      const d2 = deep();
      if (!d2) return base;
      let m = Number(base) || 1;
      if (d2.sect.id === "sabbat") m *= 1.1;
      if (d2.shift && d2.shift.type === "mist") m *= 0.85;
      return m;
    });
    wrap("deathChanceMul", (base) => {
      const d2 = deep();
      if (!d2) return base;
      return d2.shift && d2.shift.type === "mist" ? (Number(base) || 0) * 0.75 : base;
    });
  }
  wrapMods();

  // ================================================================ yearly tick
  function tickDeep() {
    if (!active() || state.dead) return;
    const v = e();
    if (!v) return;
    const d2 = ensureDeep(v);
    if (!d2) return;
    // torpor check first: while asleep, economy and haven still run, events don't
    const sleeping = !!d2.dark.torpor;
    tickDark(v, d2);
    if (d2.dark.torpor) {
      // still asleep (or just entered): businesses keep paying and haven runs
      tickBiz(v, d2);
      return;
    }
    if (!sleeping) {
      // extra curse effects
      if (hasCurse(v, "Iron Weakness") && state.prison) {
        B(-6);
        sayDone("The iron bars of the prison sap my cursed blood.");
      }
      if (hasCurse(v, "Counting Madness") && chance(0.12)) {
        state.stats.Happiness = Math.max(0, (state.stats.Happiness || 70) - rint(5, 12));
        sayDone("I spent the whole year counting every crack in the walls.");
      }
      if (hasCurse(v, "Moon Frenzy") && chance(0.12)) {
        C.x(rint(4, 9));
        sayDone("The full moon drove me into a frenzy in public.");
      }
      if (hasCurse(v, "Mirrorless")) {
        for (const p of [...(state.friends || []), ...(state.lovers || [])]) {
          if (p && typeof p.rel === "number") p.rel = Math.max(0, p.rel - rint(1, 4));
        }
      }
      if (hasCurse(v, "Rotting Touch")) {
        // handled roughly: relationships decay
        for (const p of (state.friends || []).slice(0, 8)) {
          if (p && typeof p.rel === "number" && chance(0.3)) p.rel = Math.max(0, p.rel - rint(2, 5));
        }
      }
      if (hasCurse(v, "Nightside Hunger")) {
        const rare = d2.blood.bags.findIndex((b) => BLOOD[b.type] && (BLOOD[b.type].rarity === "Rare" || BLOOD[b.type].rarity === "Very Rare"));
        if (rare >= 0) d2.blood.bags.splice(rare, 1);
        else {
          B(-rint(4, 8));
          sayDone("My cursed blood craved a rare vintage that I did not have.");
        }
      }
      tickProgeny(v, d2);
      tickBlood(v, d2);
      tickHunters(v, d2);
      tickSect(v, d2);
      tickHaven(v, d2);
      tickBiz(v, d2);
      // active shapeshift fades after a year
      if (d2.shift && state.age - d2.shift.since >= 1 && chance(0.5)) {
        d2.shift = null;
        sayDone("My shapeshift faded and I returned to my human guise.");
      }
      // clear yearly rite locks slowly by year-dependent checks (keys store year; no cleanup needed)
    }
  }

  // ================================================================ hook menu + year
  try {
    const prevInject = X.inject;
    X.inject = function (list) {
      prevInject.apply(this, arguments);
      try {
        injectDeep(list);
      } catch (err) {
        console.warn("[vampire-deep] inject", err);
      }
    };
    window.VAMPIRE_EXP.inject = X.inject;
  } catch (err) {
    console.warn("[vampire-deep] inject hook", err);
  }
  try {
    if (typeof ageBtnEl !== "undefined" && ageBtnEl) ageBtnEl.addEventListener("click", tickDeep);
  } catch (err) {
    console.warn("[vampire-deep] tick hook", err);
  }

  window.VAMPIRE_DEEP = {
    ensureDeep,
    injectDeep,
    tickDeep,
    openProgeny,
    openProgenyDetail,
    openConvertPicker,
    convertTarget,
    setProgenyOrder,
    trainProgeny,
    openHaven,
    raidHaven,
    havenDefense,
    openBlood,
    feedOnBag,
    buyBag,
    makeBag,
    randomBloodType,
    openHunters,
    sweepInfiltrators,
    openSect,
    joinSect,
    leaveSect,
    elysiumTurn,
    fightSectWar,
    openDark,
    enterTorpor,
    wakeFromTorpor,
    openBiz,
    openShift,
    shiftForm,
    shiftAction,
    openRituals,
    performRitual,
    openDeepPowers,
    learnDeepPower,
    upgradeDeepPower,
    useDeepPower,
    BLOOD,
    BLOOD_IDS,
    DEEP_CURSES,
    DEEP_POWERS,
    DEEP_POWER_IDS,
    HAVEN_TIERS,
    HAVEN_UP,
    HUNTER_ORGS,
    ORG_IDS,
    SECTS,
    SECT_IDS,
    SHIFTS,
    SHIFT_IDS,
    RITUALS,
    RITUAL_IDS,
    BIZ,
    BIZ_IDS,
    prRank,
    sectRank,
  };
})();
