/* [mod] Luxury Living (luxury-living.js)
 * Activities > Luxury Living:
 *  - Nightlife & experiences (17), luxury travel (12), memberships (9), personal staff (11 + packages),
 *    collectibles (10 categories), status/rankings/profile, elite events (11) and social sharing.
 *  - Yearly rich-life costs: property tax, vehicle maintenance, yacht maintenance, aircraft operating costs,
 *    insurance, club memberships, staff salaries, security, vacation expenses and luxury shopping care.
 *  - Interconnections: owned properties host events; clubs introduce exclusive NPCs; NPCs invite you to
 *    private events; clothes/accessories help social situations; collections show in your luxury profile;
 *    businesses help fund the lifestyle; reputation unlocks experiences; age, era and country gate luxuries.
 *
 * State: state.luxLife (per life). NPC memory and ranking live in the save + localStorage "fl-lux-rank".
 * Exposed: window.FL_LUX_LIVING for debug and tests.
 */
(() => {
  "use strict";
  if (window.FL_LUX_LIVING) return;

  const money = (n) =>
    typeof usd === "function" ? usd(Math.round(Number(n) || 0)) : "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
  const fmt = (n) => Math.round(Number(n) || 0).toLocaleString("en-US");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ch = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const bk = () => (typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const yearNow = () => (state.birthYear || 2026) + (state.age || 0);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const rint = (a, b) => Math.floor(rnd(a, b + 1));
  const chance = (p) => Math.random() < p;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const snd = (n) => { try { if (typeof play === "function") play(n); } catch {} };
  const sayIt = (s) => { try { if (typeof say === "function") say(s); } catch {} };
  const refresh = () => { try { if (typeof renderStats === "function") renderStats(); } catch {} };
  const notify = (t, m, cb) => {
    try {
      if (typeof notice === "function") return notice(t, m, cb || null, true);
    } catch {}
    cb && cb();
  };
  const confirmAsk = (t, m, fn) => {
    try {
      if (typeof iosConfirm === "function") return iosConfirm(t, m, fn);
    } catch {}
    if (window.confirm(m)) fn();
  };

  // high-luxury countries (ISO codes used by COUNTRIES)
  const LUX_COUNTRIES = new Set(["us", "fr", "jp", "gb", "uk", "it", "es", "de", "ca", "au", "ae", "ch", "sg", "mc", "hk", "nl", "se", "no", "br", "mx", "in", "cn", "kr", "sa", "qa", "nz", "pt", "be", "at", "dk", "fi", "gr", "ie", "is", "lu", "kw", "bh", "za", "tr", "pl", "cz"]);
  const avail = (item) => {
    const y = yearNow();
    if (item.from && y < item.from) return `From ${item.from}`;
    if (item.countries && !item.countries.includes(state.country)) return "Not in your country";
    if (item.noOldEra && (state.era === "1800s" || y < 1900)) return "Not in this era";
    return "";
  };

  // ------------------------------------------------------------------ catalogs
  const NIGHT = [
    { id: "yacht-party", name: "Private yacht parties", icon: "emoji/1f30a.png", cost: 150000, happy: 5, prestige: 4, mem: "yacht", from: 1950, noOldEra: true },
    { id: "beach-club", name: "Exclusive beach clubs", icon: "emoji/1f3d6-fe0f.png", cost: 25000, happy: 2, prestige: 2, mem: "beach" },
    { id: "fine-dining", name: "Fine dining restaurants", icon: "emoji/1f37d-fe0f.png", cost: 1500, happy: 1, prestige: 1 },
    { id: "michelin", name: "Michelin-starred restaurants", icon: "emoji/1f31f.png", cost: 8000, happy: 2, prestige: 3, countries: [...LUX_COUNTRIES], from: 1900 },
    { id: "wine-tasting", name: "Private wine tastings", icon: "emoji/1f377.png", cost: 15000, happy: 2, prestige: 2 },
    { id: "spa-retreat", name: "Luxury spa retreats", icon: "emoji/1f9d8.png", cost: 20000, happy: 3, prestige: 1, from: 1950, noOldEra: true },
    { id: "golf-resort", name: "Golf resorts", icon: "emoji/1f3cc-fe0f.png", cost: 30000, happy: 2, prestige: 2, mem: "golf", countries: [...LUX_COUNTRIES], from: 1900 },
    { id: "ski-holiday", name: "Ski holidays", icon: "emoji/1f3d4-fe0f.png", cost: 45000, happy: 3, prestige: 2, countries: [...LUX_COUNTRIES], from: 1920, noOldEra: true },
    { id: "island-vacation", name: "Private island vacations", icon: "islands/island-01-modern-villa.png", cost: 120000, happy: 4, prestige: 4, countries: [...LUX_COUNTRIES], from: 1960, noOldEra: true },
    { id: "vip-concert", name: "VIP concert experiences", icon: "emoji/1f3b5.png", cost: 35000, happy: 3, prestige: 3, from: 1955, noOldEra: true },
    { id: "fashion-show", name: "Front-row fashion shows", icon: "emoji/1f457.png", cost: 40000, happy: 2, prestige: 4, countries: [...LUX_COUNTRIES], from: 1945, noOldEra: true },
    { id: "sporting-event", name: "Exclusive sporting events", icon: "emoji/1f3c6.png", cost: 50000, happy: 3, prestige: 3, from: 1900, noOldEra: true },
    { id: "celebrity-gala", name: "Celebrity galas", icon: "emoji/1f31f.png", cost: 75000, happy: 3, prestige: 5, countries: [...LUX_COUNTRIES], from: 1920, noOldEra: true },
    { id: "art-auction", name: "Art auctions", icon: "emoji/1f3a8.png", cost: 10000, happy: 1, prestige: 3, from: 1750 },
    { id: "charity-gala", name: "Charity galas", icon: "emoji/1f381.png", cost: 60000, happy: 3, prestige: 5, from: 1850 },
    { id: "luxury-cruise", name: "Luxury cruises", icon: "emoji/1f30a.png", cost: 90000, happy: 4, prestige: 3, from: 1900 },
    { id: "five-star-hotel", name: "Five-star hotel stays", icon: "emoji/1f3e0.png", cost: 12000, happy: 2, prestige: 2, from: 1900 },
  ];
  const TRAVEL = [
    { id: "first-class", name: "First-class flights", icon: "emoji/2708-fe0f.png", cost: 5000, happy: 1, prestige: 1, from: 1955, noOldEra: true },
    { id: "private-jet", name: "Private jet travel", icon: "emoji/2708-fe0f.png", cost: 80000, happy: 3, prestige: 4, mem: "aviation", from: 1960, noOldEra: true, countries: [...LUX_COUNTRIES] },
    { id: "five-star-hotel-travel", name: "Five-star hotels", icon: "emoji/1f3e0.png", cost: 12000, happy: 2, prestige: 2, from: 1900 },
    { id: "presidential-suite", name: "Presidential suites", icon: "emoji/1f3e0.png", cost: 35000, happy: 3, prestige: 3, mem: "hotel", from: 1930, noOldEra: true },
    { id: "private-villa", name: "Private villas", icon: "emoji/1f3e0.png", cost: 45000, happy: 3, prestige: 3, from: 1900 },
    { id: "luxury-resort", name: "Luxury resorts", icon: "emoji/1f3d6-fe0f.png", cost: 30000, happy: 3, prestige: 2, from: 1950, noOldEra: true },
    { id: "exclusive-destination", name: "Exclusive destinations", icon: "islands/island-01-modern-villa.png", cost: 60000, happy: 4, prestige: 4, countries: [...LUX_COUNTRIES], from: 1950, noOldEra: true },
    { id: "personalized-vacation", name: "Personalized vacations", icon: "emoji/1f4bc.png", cost: 75000, happy: 4, prestige: 3, from: 1980, noOldEra: true },
    { id: "private-tour", name: "Private tours", icon: "emoji/1f5fa-fe0f.png", cost: 40000, happy: 3, prestige: 2, from: 1900 },
    { id: "luxury-safari", name: "Luxury safaris", icon: "emoji/1f981.png", cost: 110000, happy: 4, prestige: 4, countries: [...LUX_COUNTRIES], from: 1900, noOldEra: true },
    { id: "world-cruise", name: "World cruises", icon: "emoji/1f30a.png", cost: 200000, happy: 5, prestige: 4, from: 1920 },
    { id: "multi-country", name: "Multi-country vacations", icon: "emoji/1f30a.png", cost: 150000, happy: 5, prestige: 4, from: 1950, noOldEra: true },
  ];
  const MEMBERSHIPS = [
    { key: "golf", name: "Private golf clubs", icon: "emoji/1f3cc-fe0f.png", join: 250000, yearly: 40000, status: 4, from: 1850 },
    { key: "yacht", name: "Yacht clubs", icon: "emoji/1f30a.png", join: 500000, yearly: 80000, status: 6, from: 1850 },
    { key: "country", name: "Country clubs", icon: "emoji/1f3e1.png", join: 300000, yearly: 50000, status: 5, from: 1880 },
    { key: "fitness", name: "Luxury fitness clubs", icon: "emoji/1f3cb-fe0f.png", join: 50000, yearly: 12000, status: 2, countries: [...LUX_COUNTRIES], from: 1980, noOldEra: true },
    { key: "social", name: "Exclusive social clubs", icon: "emoji/1f378.png", join: 400000, yearly: 60000, status: 6 },
    { key: "aviation", name: "Private aviation memberships", icon: "emoji/2708-fe0f.png", join: 1000000, yearly: 150000, status: 7, countries: [...LUX_COUNTRIES], from: 1965, noOldEra: true },
    { key: "hotel", name: "Premium hotel memberships", icon: "emoji/1f3e0.png", join: 150000, yearly: 30000, status: 3, from: 1950, noOldEra: true },
    { key: "casino", name: "VIP casino memberships", icon: "emoji/1f3b0.png", join: 600000, yearly: 100000, status: 6, countries: [...LUX_COUNTRIES], from: 1900 },
    { key: "beach", name: "Exclusive beach clubs", icon: "emoji/1f3d6-fe0f.png", join: 120000, yearly: 25000, status: 3, countries: [...LUX_COUNTRIES], from: 1920 },
  ];
  const STAFF_ROLES = [
    { id: "assistant", name: "Personal assistant", salary: 80000, happy: 1, status: 2 },
    { id: "chef", name: "Private chef", salary: 120000, happy: 2, status: 2 },
    { id: "housekeeper", name: "Housekeeper", salary: 45000, happy: 1, status: 1 },
    { id: "chauffeur", name: "Chauffeur", salary: 70000, happy: 1, status: 2, from: 1900 },
    { id: "gardener", name: "Gardener", salary: 40000, happy: 1, status: 1 },
    { id: "manager", name: "Property manager", salary: 95000, happy: 1, status: 2 },
    { id: "trainer", name: "Personal trainer", salary: 60000, happy: 2, status: 1, from: 1900 },
    { id: "stylist", name: "Personal stylist", salary: 90000, happy: 1, status: 3, from: 1900 },
    { id: "nanny", name: "Nanny", salary: 55000, happy: 1, status: 1 },
    { id: "household", name: "Household manager", salary: 130000, happy: 1, status: 3, from: 1900 },
    { id: "planner", name: "Event planner", salary: 110000, happy: 1, status: 3, from: 1900 },
  ];
  const STAFF_PACKAGES = [
    { id: "small", name: "Small Household", roles: ["housekeeper", "gardener", "chauffeur"], salary: 140000, status: 4, desc: "Housekeeper, gardener and chauffeur" },
    { id: "grand", name: "Grand Household", roles: ["assistant", "chef", "housekeeper", "chauffeur", "gardener", "manager", "trainer", "nanny"], salary: 480000, status: 10, desc: "Assistant, chef, housekeeper, chauffeur, gardener, manager, trainer and nanny" },
    { id: "full", name: "Full Estate Staff", roles: STAFF_ROLES.map((r) => r.id), salary: 716000, status: 16, desc: "All 11 staff roles with package discount" },
  ];
  const COLLECT_CATS = [
    { id: "watches", name: "Rare watches", icon: "emoji/231a.png", min: -2, max: 0.14, items: [["Patek Grand Complication", 420000], ["Rolex Vintage Chronograph", 180000], ["Audemars Royal Skeleton", 260000]] },
    { id: "art", name: "Fine art", icon: "emoji/1f3a8.png", min: -0.1, max: 0.22, items: [["Abstract in Crimson", 850000], ["Portrait of a Quiet Sea", 320000], ["Modernist City Dream", 540000]] },
    { id: "sculptures", name: "Sculptures", icon: "emoji/1f3db-fe0f.png", min: -0.08, max: 0.16, items: [["Bronze Dancer", 260000], ["Marble Silence", 390000], ["Glass Form No. 7", 150000]] },
    { id: "furniture", name: "Antique furniture", icon: "emoji/1fa91.png", min: -0.05, max: 0.12, items: [["Walnut Writing Desk (1830)", 95000], ["Gilded Armchair (1780)", 140000], ["Mahogany Dining Set (1900)", 110000]] },
    { id: "autos", name: "Rare automobiles", icon: "emoji/1f3ce-fe0f.png", min: -0.1, max: 0.25, items: [["1962 Grand Tourer", 1400000], ["1957 Roadster", 950000], ["1980 Rally Legend", 620000]] },
    { id: "jewelry", name: "Rare jewelry", icon: "emoji/1f48e.png", min: -0.05, max: 0.15, items: [["Sapphire Necklace", 380000], ["Emerald Ring", 290000], ["Diamond Parure", 850000]] },
    { id: "wine", name: "Collectible wines", icon: "emoji/1f377.png", min: -0.12, max: 0.18, items: [["Case of 1961 Bordeaux", 120000], ["Vintage Champagne Reserve", 48000], ["Rare Burgundy Cask", 210000]] },
    { id: "fashion", name: "Luxury fashion collections", icon: "emoji/1f457.png", min: -0.25, max: 0.08, items: [["Couture Evening Gown", 65000], ["Runway Leather Collection", 92000], ["Limited Handbag Set", 140000]] },
    { id: "artifacts", name: "Historical artifacts", icon: "emoji/1f3fa.png", min: -0.04, max: 0.3, items: [["Royal Seal", 310000], ["Ancient Bronze Coin Set", 170000], ["First Edition Atlas", 220000]] },
    { id: "limited", name: "Limited-edition items", icon: "emoji/1f6cd-fe0f.png", min: -0.15, max: 0.15, items: [["Signed Film Prop", 130000], ["Prototype Sports Watch", 210000], ["Numbered Art Print", 57000]] },
  ];
  const EVENTS = [
    { id: "mansion-party", name: "Mansion party", icon: "emoji/1f3f0.png", cost: 40000, happy: 3, status: 3, needsProperty: true },
    { id: "birthday-party", name: "Celebrity birthday party", icon: "emoji/1f389.png", cost: 25000, happy: 3, status: 3, from: 1950, noOldEra: true },
    { id: "exclusive-wedding", name: "Exclusive wedding", icon: "emoji/1f492.png", cost: 120000, happy: 4, status: 4 },
    { id: "charity-gala-event", name: "Charity gala", icon: "emoji/1f381.png", cost: 60000, happy: 3, status: 5 },
    { id: "red-carpet", name: "Red carpet event", icon: "emoji/1f3ac.png", cost: 30000, happy: 3, status: 4, from: 1920, noOldEra: true },
    { id: "fashion-week", name: "Fashion week invitation", icon: "emoji/1f457.png", cost: 35000, happy: 3, status: 5, countries: [...LUX_COUNTRIES], from: 1943, noOldEra: true },
    { id: "yacht-gathering", name: "Yacht gathering", icon: "emoji/1f30a.png", cost: 80000, happy: 4, status: 4, countries: [...LUX_COUNTRIES], from: 1950, noOldEra: true },
    { id: "private-dinner", name: "Private dinner", icon: "emoji/1f37d-fe0f.png", cost: 18000, happy: 2, status: 2 },
    { id: "award-ceremony", name: "Award ceremony", icon: "emoji/1f3c6.png", cost: 30000, happy: 3, status: 4, from: 1920, noOldEra: true },
    { id: "networking", name: "Business networking event", icon: "emoji/1f4bc.png", cost: 15000, happy: 1, status: 3, from: 1900 },
    { id: "nye", name: "New Year's Eve celebration", icon: "emoji/1f386.png", cost: 50000, happy: 4, status: 3 },
  ];
  const NPC_NAMES = ["Victoria Sterling", "Marcus Bell", "Elena Rossi", "Jonathan Ashcroft", "Sophia Laurent", "Daniel Kingsley", "Amara Okafor", "Lucas Vanderbilt", "Isabella Cruz", "Henry Windermere", "Nadia Petrova", "Oliver Hargrove", "Camila Devereux", "Julian Mercer", "Chloe Montague", "Rafael Almeida", "Emma Fairchild", "Theodore Crane"];
  const RANK_NPCS = [
    ["Victoria Sterling", 94], ["Marcus Bell", 88], ["Amara Okafor", 82], ["Jonathan Ashcroft", 77],
    ["Elena Rossi", 71], ["Daniel Kingsley", 66], ["Sophia Laurent", 61], ["Lucas Vanderbilt", 56],
    ["Isabella Cruz", 49], ["Henry Windermere", 42], ["Nadia Petrova", 35], ["Oliver Hargrove", 28],
  ];

  // ------------------------------------------------------------------ state
  const L = () => {
    const l = (state.luxLife ||= {});
    if (!l.memberships || typeof l.memberships !== "object") l.memberships = {};
    if (!l.staff || typeof l.staff !== "object") l.staff = { roles: {}, packages: {} };
    if (!l.staff.roles) l.staff.roles = {};
    if (!l.staff.packages) l.staff.packages = {};
    if (!Array.isArray(l.collectibles)) l.collectibles = [];
    if (!Array.isArray(l.moments)) l.moments = [];
    if (!l.npcs || typeof l.npcs !== "object") l.npcs = {};
    if (!Array.isArray(l.events)) l.events = [];
    if (!l.social || typeof l.social !== "object") l.social = { likes: 0, comments: 0, posts: 0, followers: 0 };
    if (l.uid == null) l.uid = 1;
    if (l.lastYear == null) l.lastYear = -1;
    if (l.vacationSpend == null) l.vacationSpend = 0;
    if (l.shoppingSpend == null) l.shoppingSpend = 0;
    return l;
  };
  const propList = () => (window.FL_LUX_PROPS ? FL_LUX_PROPS.S().owned : (state.luxProps && state.luxProps.owned) || []);
  const propValue = () => propList().reduce((t, o) => t + (window.FL_LUX_PROPS ? FL_LUX_PROPS.valueOf(o) : Number(o.value) || 0), 0);
  const activeRoles = () => {
    const l = L(), set = new Set(Object.keys(l.staff.roles).filter((k) => l.staff.roles[k]));
    STAFF_PACKAGES.forEach((p) => l.staff.packages[p.id] && p.roles.forEach((r) => set.add(r)));
    return set;
  };
  const hasMember = (key) => !!L().memberships[key];
  const looksBonus = () => {
    const acc = state.acc ? Object.values(state.acc).filter(Boolean).length : 0,
      looks = (state.stats && state.stats.Looks) || 50;
    return clamp(acc * 0.02 + (looks - 50) / 500, 0, 0.25);
  };
  const businessBoost = () => {
    const b = state.businesses || state.biz || state.business || [];
    const n = Array.isArray(b) ? b.length : Number(b && b.count) || 0;
    return clamp(n * 0.05, 0, 0.3);
  };
  const year = () => yearNow();

  // ------------------------------------------------------------------ status
  function status() {
    const l = L();
    const propVal = propValue(), colVal = l.collectibles.reduce((t, c) => t + (Number(c.value) || 0), 0);
    const roles = activeRoles(), staffCount = roles.size, memCount = Object.keys(l.memberships).length;
    const staffStatus = STAFF_ROLES.reduce((t, r) => t + (roles.has(r.id) ? r.status : 0), 0);
    const memStatus = MEMBERSHIPS.reduce((t, m) => t + (hasMember(m.key) ? m.status : 0), 0);
    const lifestyle = clamp(Math.round(propVal / 600000 + colVal / 300000 + staffCount * 3 + memCount * 4 + Math.min(30, l.moments.length * 2)), 0, 100);
    const social = clamp(Math.round(memStatus * 1.5 + staffStatus + Object.keys(l.npcs).length * 2 + Math.min(25, l.events.length * 2)), 0, 100);
    const recognition = clamp(Math.round(Math.min(45, l.social.posts * 3) + Math.log10((l.social.followers || 0) + 1) * 9 + Math.min(25, l.moments.length * 2)), 0, 100);
    const invites = Math.floor((social + recognition + lifestyle) / 45);
    const cars = (state.cars || []).length;
    const fleet = Array.isArray(state.eliteVehicles) ? state.eliteVehicles.length : 0;
    return {
      lifestyle, social, recognition, invites,
      propVal, colVal, cars, fleet,
      staffCount, memCount,
      elite: Object.keys(l.npcs).length,
      collection: Math.round(propVal + colVal + (state.cars || []).reduce((t, c) => t + (Number(c.price) || 0), 0)),
    };
  }
  function remember(name, delta, note) {
    const l = L();
    const n = (l.npcs[name] ||= { rel: 40, met: year(), last: year(), note: "" });
    n.rel = clamp((n.rel || 40) + delta, 0, 100);
    n.last = year();
    if (note) n.note = note;
    return n;
  }
  function applyFx(o) {
    const st = (state.stats ||= {});
    if (o.happy) st.Happiness = clamp((st.Happiness ?? 70) + o.happy, 0, 100);
    if (o.health) st.Health = clamp((st.Health ?? 100) + o.health, 0, 100);
    refresh();
  }
  function addMoment(type, text) {
    const l = L();
    l.moments.push({ id: "m" + l.uid++, type, text, year: year(), shared: 0 });
    if (l.moments.length > 60) l.moments.shift();
  }
  function meetFromClubs(count) {
    const l = L(), names = [];
    for (let i = 0; i < count; i++) {
      const nm = pick(NPC_NAMES);
      if (!names.includes(nm)) {
        names.push(nm);
        remember(nm, rint(4, 12), "Met through an exclusive club");
      }
    }
    return names;
  }

  // ------------------------------------------------------------------ costs
  function costs() {
    const l = L(), propVal = propValue(), colVal = l.collectibles.reduce((t, c) => t + (Number(c.value) || 0), 0);
    const carVal = (state.cars || []).reduce((t, c) => t + (Number(c.price) || 0), 0);
    const fleet = Array.isArray(state.eliteVehicles) ? state.eliteVehicles : [];
    const valOf = (v) => Number(v && (v.value || v.price)) || 0;
    const yachtVal = fleet.filter((v) => v && v.kind === "boats").reduce((t, v) => t + valOf(v), 0);
    const craftVal = fleet.filter((v) => v && (v.kind === "planes" || v.kind === "helicopters")).reduce((t, v) => t + valOf(v), 0);
    const staffPay = staffSalary();
    let memFee = 0;
    MEMBERSHIPS.forEach((m) => hasMember(m.key) && (memFee += m.yearly));
    const bizCut = businessBoost();
    const base = {
      "Property tax": Math.round(propVal * 0.01),
      "Vehicle maintenance": Math.round(carVal * 0.015),
      "Yacht maintenance": Math.round(yachtVal * 0.02),
      "Aircraft operating costs": Math.round(craftVal * 0.03),
      "Insurance": Math.round((propVal + colVal + carVal + yachtVal + craftVal) * 0.004),
      "Staff salaries": Math.round(staffPay),
      "Club memberships": Math.round(memFee),
      "Property maintenance (handled by properties)": 0,
      "Security expenses": 0,
      "Luxury shopping expenses": Math.round(colVal * 0.01 + l.shoppingSpend * 0.05),
      "Vacation expenses": Math.round(l.vacationSpend * 0.1),
    };
    let total = 0;
    Object.keys(base).forEach((k) => (total += base[k]));
    const bizFunding = Math.round(total * bizCut);
    total = Math.max(0, total - bizFunding);
    return { items: base, total, bizFunding };
  }
  function settleYear() {
    if (typeof state === "undefined" || !state || state.dead) return null;
    const l = L(), y = year();
    if (l.lastYear === y) return null;
    l.lastYear = y;
    // collectibles change value each year
    let dep = 0, app = 0;
    l.collectibles.forEach((c) => {
      const cat = COLLECT_CATS.find((x) => x.id === c.cat) || { min: -0.1, max: 0.1 };
      const pct = rnd(cat.min, cat.max);
      const old = Number(c.value) || 0;
      c.value = Math.max(100, Math.round(old * (1 + pct)));
      if (c.value > old) app += c.value - old;
      else dep += old - c.value;
    });
    const c = costs();
    if (c.total > 0) {
      state.money = (Number(state.money) || 0) - c.total;
      l.lastCosts = c;
      const parts = Object.keys(c.items).filter((k) => c.items[k] > 0).map((k) => `${k.toLowerCase()} -${money(c.items[k])}`);
      sayIt(`Rich life costs this year: ${parts.join(", ")}. Total ${money(c.total)}${c.bizFunding ? ` (businesses covered ${money(c.bizFunding)})` : ""}.`);
    }
    if (l.collectibles.length)
      sayIt(`My collectibles changed value: ${app ? `up ${money(app)}` : ""}${app && dep ? ", " : ""}${dep ? `down ${money(dep)}` : ""}.`);
    l.vacationSpend = 0;
    l.shoppingSpend = 0;
    refresh();
    return c;
  }
  function yearly() {
    if (typeof state === "undefined" || !state || state.dead) return;
    const y = year();
    settleYear();
    // yearly event invitation (from an NPC you know, a club, or a random elite contact)
    if (state.age >= 16) offerInvite(y);
  }
  function offerInvite(y) {
    const l = L();
    if (l.inviteYear === y) return;
    const st = status(), known = Object.keys(l.npcs);
    const pool = EVENTS.filter((e) => !avail(e) && (!e.needsProperty || propList().length > 0));
    if (!pool.length) return;
    const offers = pool.filter((e) => e.status <= Math.max(2, Math.floor(st.social / 18) + 1));
    const ev = pick(offers.length ? offers : pool);
    const host = known.length && chance(0.6) ? pick(known) : pick(NPC_NAMES);
    l.inviteYear = y;
    const req = ev.status > st.social ? Math.round(ev.status - st.social) : 0;
    if (typeof jCard !== "function") return;
    setTimeout(() => {
      try {
        if (typeof document !== "undefined" && document.querySelector && document.querySelector(".notice-wrap, .jm.open")) {
          // wait for the year cards to clear
          setTimeout(() => offerInvite(y), 1500);
          return;
        }
        jCard({
          tag: "Invitation",
          iconSrc: ev.icon,
          title: ev.name,
          close: () => {},
          lead: `${esc(host)} invited you to ${esc(ev.name)}. ${host in l.npcs ? "They remember you." : "A new face in your circle."}`,
          rows: [
            ["Entry", money(ev.cost)],
            ["Happiness", `+${ev.happy}`],
            ["Social status", `+${ev.status}`],
            ["Etiquette check", req ? `Needs ${req} more social status` : "You fit right in"],
          ],
          choices: [
            ["Attend", () => attendEvent(ev, host, true)],
            ["Decline", () => {
              remember(host, -4, `Declined ${ev.name}`);
              sayIt(`I declined ${host}'s invitation to ${ev.name}.`);
            }],
          ],
        });
      } catch (e) {
        console.warn("[lux-living] invite", e);
      }
    }, 1900);
  }

  // ------------------------------------------------------------------ social sharing
  function shareSocial(moment) {
    const l = L(), st = status();
    const accounts = Object.keys(state.social || {}).filter((k) => state.social[k] && !state.social[k].banned);
    if (!accounts.length) return notify("No social accounts", "Create a social account first (Assets > Social).");
    const dim = moment ? Math.pow(0.65, moment.shared || 0) : 1;
    let followers = 0, likes = 0, comments = 0, views = 0;
    const boost = 1 + st.lifestyle / 80 + st.recognition / 120 + looksBonus();
    accounts.forEach((k) => {
      const a = state.social[k];
      const reach = (300 + rnd(0, 1800)) * boost * dim;
      const nf = Math.round(reach * rnd(0.12, 0.32));
      const nv = Math.round(reach * rnd(6, 16));
      const nl = Math.round(nv * rnd(0.04, 0.09));
      const nc = Math.round(nl * rnd(0.04, 0.1));
      a.subs = (Number(a.subs) || 0) + nf;
      a.views = (Number(a.views) || 0) + nv;
      a.posts = (Number(a.posts) || 0) + 1;
      followers += nf; views += nv; likes += nl; comments += nc;
    });
    l.social.followers += followers; l.social.likes += likes; l.social.comments += comments; l.social.posts++;
    if (moment) moment.shared = (moment.shared || 0) + 1;
    applyFx({ happy: 1 });
    sayIt(`I posted ${moment ? moment.text : "my luxury life"} on ${accounts.length} network${accounts.length === 1 ? "" : "s"}. It got ${fmt(likes)} likes, ${fmt(comments)} comments and ${fmt(followers)} new followers.`);
    notify("Posted!", `Across ${accounts.length} social network${accounts.length === 1 ? "" : "s"}: ${fmt(views)} views, ${fmt(likes)} likes, ${fmt(comments)} comments and ${fmt(followers)} new followers.`);
    return { followers, likes, comments, views };
  }

  // ------------------------------------------------------------------ UI
  function openScreen(title, backFn, html) {
    if (typeof sList === "undefined" || typeof screen === "undefined") return;
    if (typeof sTitle !== "undefined") sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    if (typeof sBack !== "undefined") {
      sBack.innerHTML = bk();
      sBack.onclick = backFn;
    }
    sList.innerHTML = html;
    sList.scrollTop = 0;
    screen.classList.add("open");
  }
  const rowHTML = (kind, val, icon, title, sub, right) =>
    `<div class="row" data-ll="${kind}:${esc(val)}"><img src="${icon}" alt=""${/islands\//.test(icon) ? ' style="object-fit:contain"' : ""}><div class="t"><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</div>${right == null ? ch() : right}</div>`;
  let handlers = {};
  function bind() {
    if (typeof sList === "undefined") return;
    sList.querySelectorAll("[data-ll]").forEach((el) => {
      const raw = el.getAttribute("data-ll") || "",
        k = raw.slice(0, raw.indexOf(":")),
        v = raw.slice(raw.indexOf(":") + 1);
      el.onclick = () => {
        const fn = handlers[k];
        if (!fn) return;
        snd("choice");
        fn(v);
      };
    });
  }
  const statLine = (label, val) => `<div class="row" style="cursor:default"><img src="emoji/1f4ca.png" alt=""><div class="t"><b>${label}</b><span>${val}</span></div></div>`;

  function openHub() {
    const l = L(), s = status(), c = costs();
    openScreen(
      "LUXURY LIVING",
      () => {
        if (typeof openActivities === "function") openActivities();
        else if (typeof screen !== "undefined") screen.classList.remove("open");
      },
      '<div class="sec">Experiences</div>' +
        rowHTML("nav", "night", "emoji/1f37e.png", "Nightlife & Experiences", "Yacht parties, fine dining, galas, cruises and more") +
        rowHTML("nav", "travel", "emoji/2708-fe0f.png", "Luxury Travel", "Jets, suites, resorts, safaris and world cruises") +
        rowHTML("nav", "events", "emoji/1f389.png", "Events & Social Life", "Host events and parties at your properties") +
        rowHTML("nav", "share", "emoji/1f4f8.png", "Post Photos & Videos", `Likes ${fmt(l.social.likes)} · comments ${fmt(l.social.comments)} · followers ${fmt(l.social.followers)}`) +
        '<div class="sec">Memberships & Staff</div>' +
        rowHTML("nav", "members", "emoji/1f3cc-fe0f.png", "Luxury Memberships", `${s.memCount} active · unlock clubs and places`) +
        rowHTML("nav", "staff", "emoji/1f477.png", "Staff & Household", `${s.staffCount} staff · ${money(c.items["Staff salaries"])} a year`) +
        '<div class="sec">Wealth</div>' +
        rowHTML("nav", "collect", "emoji/1f3a8.png", "Collectibles & Assets", `${l.collectibles.length} owned · worth ${money(s.colVal)}`) +
        rowHTML("nav", "status", "emoji/1f31f.png", "Status, Profile & Rankings", `Lifestyle ${s.lifestyle} · Social ${s.social} · Recognition ${s.recognition}`) +
        `<div class="mm-foot" style="padding:10px 14px;text-align:left">Rich life costs next year: ${money(c.total)}${c.bizFunding ? ` (businesses cover ${money(c.bizFunding)})` : ""}. Costs include property tax, vehicle, yacht and aircraft upkeep, insurance, staff, clubs, security, shopping and vacations.</div>`,
    );
    handlers = {
      nav: (v) => {
        if (v === "night") openList("NIGHTLIFE & EXPERIENCES", NIGHT, doExperience, openHub);
        else if (v === "travel") openList("LUXURY TRAVEL", TRAVEL, doTravel, openHub);
        else if (v === "members") openMembers();
        else if (v === "staff") openStaff();
        else if (v === "collect") openCollect();
        else if (v === "status") openStatus();
        else if (v === "events") openEventHost();
        else if (v === "share") openShare();
      },
    };
    bind();
  }
  function openList(title, list, onPick, backFn, header) {
    const s = status();
    const html =
      (header ? `<div class="mm-foot" style="padding:8px 14px;text-align:left">${esc(header)}</div>` : "") +
      list
        .map((it) => {
          const block = avail(it);
          const disc = it.mem && hasMember(it.mem) ? 0.8 : 1,
            price = Math.round(it.cost * disc);
          const sub = block
            ? `${block}`
            : `${money(price)}${it.mem ? (hasMember(it.mem) ? " · member -20%" : ` · needs ${it.mem} membership`) : ""} · +${it.happy} happy${it.prestige ? ` · +${it.prestige} status` : ""}`;
          return `<div class="row${block ? " dis" : ""}" data-ll="pick:${esc(it.id)}"><img src="${it.icon}" alt=""${/islands\//.test(it.icon) ? ' style="object-fit:contain"' : ""}><div class="t"><b>${esc(it.name)}</b><span>${esc(sub)}</span></div>${ch()}</div>`;
        })
        .join("") +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">Etiquette bonus: ${Math.round(looksBonus() * 100)}% from your clothes, accessories and looks. Some luxuries need a membership, status or a certain era and country.</div>`;
    openScreen(title, backFn, html);
    handlers = {
      pick: (id) => {
        const it = list.find((x) => x.id === id);
        if (it && !avail(it)) onPick(it);
      },
    };
    bind();
  }
  function doExperience(it) {
    const l = L(), st = status();
    if (it.id === "celebrity-gala" && st.social < 25)
      return notify("Not invited", "Celebrity galas need a social status of at least 25.");
    if (it.id === "yacht-party" && !hasMember("yacht") && propList().length === 0)
      return notify("No yacht", "Join a yacht club or own a luxury property first.");
    const disc = it.mem && hasMember(it.mem) ? 0.8 : 1,
      cost = Math.round(it.cost * disc) - Math.round(it.cost * disc * looksBonus());
    const price = Math.max(0, cost);
    if ((Number(state.money) || 0) < price) return notify("Not enough money", `You need ${money(price)} for ${esc(it.name)}.`);
    state.money -= price;
    applyFx({ happy: it.happy });
    addMoment("experience", `My night at ${it.name}`);
    const known = it.mem && hasMember(it.mem) ? meetFromClubs(1) : [];
    sayIt(`I enjoyed ${it.name} for ${money(price)}.${known.length ? ` I met ${known[0]} there.` : ""}`);
    refresh();
    notify("Enjoyed!", `${esc(it.name)} was unforgettable.${known.length ? ` You met ${esc(known[0])}.` : ""}`);
    openList("NIGHTLIFE & EXPERIENCES", NIGHT, doExperience, openHub);
  }
  function doTravel(it) {
    const l = L();
    const disc = it.mem && hasMember(it.mem) ? 0.8 : 1,
      price = Math.max(0, Math.round(it.cost * disc * (1 - looksBonus())));
    if ((Number(state.money) || 0) < price) return notify("Not enough money", `You need ${money(price)} for ${esc(it.name)}.`);
    state.money -= price;
    l.vacationSpend += price;
    applyFx({ happy: it.happy });
    addMoment("travel", `My trip: ${it.name}`);
    const known = it.mem && hasMember(it.mem) ? meetFromClubs(1) : [];
    sayIt(`I booked ${it.name} for ${money(price)}.`);
    refresh();
    notify("Bon voyage!", `${esc(it.name)} booked.${known.length ? ` You met ${esc(known[0])} on the way.` : ""}`);
    openList("LUXURY TRAVEL", TRAVEL, doTravel, openHub);
  }
  function openMembers() {
    const l = L();
    const html =
      '<div class="sec">Luxury Memberships</div>' +
      MEMBERSHIPS.map((m) => {
        const block = avail(m), active = hasMember(m.key);
        const sub = active
          ? `Active · ${money(m.yearly)} a year · +${m.status} status`
          : block
            ? block
            : `${money(m.join)} to join · ${money(m.yearly)} a year · unlocks ${m.name.toLowerCase()}`;
        return `<div class="row${block ? " dis" : ""}" data-ll="mem:${m.key}"><img src="${m.icon}" alt=""><div class="t"><b>${esc(m.name)}${active ? " (member)" : ""}</b><span>${esc(sub)}</span></div>${active ? '<span style="margin-left:auto;font-size:12px;opacity:.7">Tap to cancel</span>' : ch()}</div>`;
      }).join("") +
      '<div class="mm-foot" style="padding:10px 14px;text-align:left">Memberships unlock experiences (20% off) and exclusive clubs, where you meet influential NPCs. Yearly fees are charged every year.</div>';
    openScreen("MEMBERSHIPS", openHub, html);
    handlers = {
      mem: (key) => {
        const m = MEMBERSHIPS.find((x) => x.key === key);
        if (!m || avail(m)) return;
        if (l.memberships[key]) {
          confirmAsk("Cancel Membership", `Cancel your ${m.name} membership? You lose its perks.`, () => {
            delete l.memberships[key];
            sayIt(`I cancelled my ${m.name} membership.`);
            openMembers();
          });
          return;
        }
        confirmAsk("Join Club", `Join ${m.name} for ${money(m.join)} and ${money(m.yearly)} a year?`, () => {
          if ((Number(state.money) || 0) < m.join) return notify("Not enough money", `You need ${money(m.join)} to join.`);
          state.money -= m.join;
          l.memberships[key] = { since: year() };
          const names = meetFromClubs(rint(1, 3));
          addMoment("membership", `I joined ${m.name}`);
          sayIt(`I joined ${m.name}.${names.length ? ` I met ${names.join(", ")} at the club.` : ""}`);
          refresh();
          notify("Welcome to the club", `You joined ${esc(m.name)}.${names.length ? ` You met ${esc(names.join(", "))}.` : ""}`);
          openMembers();
        });
      },
    };
    bind();
  }
  function staffSalary() {
    const l = L();
    let pay = 0;
    STAFF_ROLES.forEach((r) => {
      if (!l.staff.roles[r.id]) return;
      const covered = STAFF_PACKAGES.some((p) => l.staff.packages[p.id] && p.roles.includes(r.id));
      if (!covered) pay += r.salary;
    });
    STAFF_PACKAGES.forEach((p) => l.staff.packages[p.id] && (pay += p.salary));
    return pay;
  }
  function openStaff() {
    const l = L();
    const html =
      '<div class="sec">Staff Packages</div>' +
      STAFF_PACKAGES.map((p) => {
        const active = !!l.staff.packages[p.id];
        return `<div class="row" data-ll="pkg:${p.id}"><img src="emoji/1f3e0.png" alt=""><div class="t"><b>${esc(p.name)}${active ? " (hired)" : ""}</b><span>${esc(p.desc)} · ${money(p.salary)} a year</span></div>${active ? '<span style="margin-left:auto;font-size:12px;opacity:.7">Tap to end</span>' : ch()}</div>`;
      }).join("") +
      '<div class="sec">Hire Individually</div>' +
      STAFF_ROLES.map((r) => {
        const active = l.staff.roles[r.id] || STAFF_PACKAGES.some((p) => l.staff.packages[p.id] && p.roles.includes(r.id));
        const block = avail(r);
        return `<div class="row${block ? " dis" : ""}" data-ll="role:${r.id}"><img src="emoji/1f477.png" alt=""><div class="t"><b>${esc(r.name)}${active ? " (hired)" : ""}</b><span>${active ? `Working for you · ${money(r.salary)} a year` : block || `${money(r.salary)} a year · +${r.happy} happy · +${r.status} status`}</span></div>${active ? '<span style="margin-left:auto;font-size:12px;opacity:.7">Tap to dismiss</span>' : ch()}</div>`;
      }).join("") +
      '<div class="mm-foot" style="padding:10px 14px;text-align:left">Staff salaries are paid every year. A package covers its roles so you do not pay twice.</div>';
    openScreen("STAFF & HOUSEHOLD", openHub, html);
    handlers = {
      pkg: (id) => {
        const p = STAFF_PACKAGES.find((x) => x.id === id);
        if (!p) return;
        if (l.staff.packages[id]) {
          confirmAsk("End Package", `End the ${p.name} package?`, () => {
            delete l.staff.packages[id];
            openStaff();
          });
          return;
        }
        l.staff.packages[id] = true;
        sayIt(`I hired a ${p.name} staff package.`);
        notify("Staff hired", `${p.name} is now working for you.`);
        openStaff();
      },
      role: (id) => {
        const r = STAFF_ROLES.find((x) => x.id === id);
        if (!r || avail(r)) return;
        if (l.staff.roles[id]) {
          confirmAsk("Dismiss Staff", `Dismiss your ${r.name}?`, () => {
            delete l.staff.roles[id];
            openStaff();
          });
          return;
        }
        l.staff.roles[id] = true;
        sayIt(`I hired a ${r.name}.`);
        notify("Staff hired", `Your ${r.name} starts today.`);
        openStaff();
      },
    };
    bind();
  }
  function openCollect() {
    const l = L();
    const html =
      '<div class="sec">Collectibles Market</div>' +
      COLLECT_CATS.map((c) => {
        const own = l.collectibles.filter((x) => x.cat === c.id),
          val = own.reduce((t, x) => t + (Number(x.value) || 0), 0);
        return rowHTML("cat", c.id, c.icon, c.name, `${own.length} owned${val ? ` · worth ${money(val)}` : ""} · values change every year`);
      }).join("") +
      '<div class="mm-foot" style="padding:10px 14px;text-align:left">Some collectibles go up in value over the years and some lose value. Buying counts as luxury shopping; owned items can be shared on social media for likes and followers.</div>';
    openScreen("COLLECTIBLES", openHub, html);
    handlers = { cat: (id) => openCollectCat(id) };
    bind();
  }
  function openCollectCat(catId) {
    const cat = COLLECT_CATS.find((c) => c.id === catId), l = L();
    if (!cat) return openCollect();
    const html =
      `<div class="mm-foot" style="padding:8px 14px;text-align:left">${esc(cat.name)}: yearly change between ${Math.round(cat.min * 100)}% and +${Math.round(cat.max * 100)}%.</div>` +
      cat.items
        .map(([name, price], i) => {
          const id = `${cat.id}-${i}`,
            owned = l.collectibles.find((x) => x.itemId === id);
          return owned
            ? `<div class="row" data-ll="sell:${id}"><img src="${cat.icon}" alt=""><div class="t"><b>${esc(name)}</b><span>Owned · now worth ${money(owned.value)} · tap to sell</span></div></div>`
            : `<div class="row" data-ll="buy:${id}"><img src="${cat.icon}" alt=""><div class="t"><b>${esc(name)}</b><span>${money(price)} · tap to buy</span></div>${ch()}</div>`;
        })
        .join("");
    openScreen(cat.name.toUpperCase(), openCollect, html);
    handlers = {
      buy: (id) => {
        const i = +id.split("-")[1], [name, price] = cat.items[i];
        confirmAsk("Buy Collectible", `Buy ${name} for ${money(price)}?`, () => {
          if ((Number(state.money) || 0) < price) return notify("Not enough money", `You need ${money(price)}.`);
          state.money -= price;
          l.shoppingSpend += price;
          l.collectibles.push({ uid: l.uid++, cat: cat.id, itemId: id, name, buy: price, value: price, boughtYear: year() });
          addMoment("collectible", `My new ${name}`);
          sayIt(`I bought ${name} for ${money(price)}.`);
          refresh();
          notify("Collectible bought", `${esc(name)} is yours.`);
          openCollectCat(catId);
        });
      },
      sell: (id) => {
        const own = l.collectibles.find((x) => x.itemId === id);
        if (!own) return;
        confirmAsk("Sell Collectible", `Sell ${own.name} for ${money(own.value)}?`, () => {
          state.money = (Number(state.money) || 0) + Math.round(own.value);
          l.collectibles = l.collectibles.filter((x) => x !== own);
          sayIt(`I sold ${own.name} for ${money(own.value)}.`);
          refresh();
          notify("Sold", `You got ${money(own.value)} for ${esc(own.name)}.`);
          openCollectCat(catId);
        });
      },
    };
    bind();
  }
  function openShare() {
    const l = L(), s = status();
    const moments = l.moments.slice().reverse();
    const assets = [
      ...propList().map((p) => ({ kind: "property", text: `My property ${p.name}` })),
      ...l.collectibles.map((c) => ({ kind: "collectible", text: `My ${c.name}` })),
    ];
    let html = `<div class="mm-foot" style="padding:8px 14px;text-align:left">Posting raises likes, comments and followers on all your social networks. Higher lifestyle, status and clothes/accessories give a bigger boost.</div>`;
    if (assets.length) {
      html += '<div class="sec">Share an Asset</div>' + assets.map((a, i) => rowHTML("asset", i, "emoji/1f4f8.png", a.text, "Post a photo or video")).join("");
    }
    if (moments.length) {
      html += '<div class="sec">Share a Moment</div>' + moments.map((m, i) => rowHTML("moment", i, "emoji/1f4f8.png", m.text, `${m.year}${m.shared ? ` · shared ${m.shared}x` : ""}`)).join("");
    }
    if (!assets.length && !moments.length) html += '<div class="mm-foot" style="padding:10px 14px">Nothing to share yet. Enjoy an experience or buy a luxury asset first.</div>';
    openScreen("POST PHOTOS & VIDEOS", openHub, html);
    handlers = {
      asset: (i) => {
        const a = assets[+i];
        shareSocial(null);
        addMoment("post", a.text);
        openShare();
      },
      moment: (i) => {
        const m = moments[+i];
        if (!m) return;
        shareSocial(m);
        openShare();
      },
    };
    bind();
  }
  function openEventHost() {
    const l = L(), s = status();
    const html =
      `<div class="mm-foot" style="padding:8px 14px;text-align:left">Your status: Lifestyle ${s.lifestyle}, Social ${s.social}, Recognition ${s.recognition}. Hosting at one of your ${propList().length} propert${propList().length === 1 ? "y" : "ies"} costs 20% less.</div>` +
      EVENTS.map((e) => {
        const block = avail(e) || (e.needsProperty && !propList().length ? "Needs a luxury property" : e.status > s.social + 10 ? `Needs more social status (${e.status})` : "");
        const price = Math.round(e.cost * (propList().length ? 0.8 : 1));
        return `<div class="row${block ? " dis" : ""}" data-ll="host:${e.id}"><img src="${e.icon}" alt=""><div class="t"><b>${esc(e.name)}</b><span>${block ? esc(block) : `${money(price)} · +${e.happy} happy · +${e.status} status`}</span></div>${ch()}</div>`;
      }).join("") +
      '<div class="mm-foot" style="padding:10px 14px;text-align:left">Guests remember you. Hosting and attending events adds new NPCs, builds relationships and can open private invitations and business opportunities.</div>';
    openScreen("EVENTS & SOCIAL LIFE", openHub, html);
    handlers = { host: (id) => { const e = EVENTS.find((x) => x.id === id); if (e && !avail(e)) attendEvent(e, null, false); } };
    bind();
  }
  function attendEvent(ev, hostName, invited) {
    const l = L(), s = status();
    if (avail(ev)) return notify("Not available", avail(ev));
    if (ev.needsProperty && !propList().length) return notify("No property", "You need a luxury property to host this event.");
    if (ev.status > s.social + 10) return notify("Not yet", `This event needs more social status (${ev.status}).`);
    const disc = invited ? 1 : propList().length ? 0.8 : 1;
    const price = Math.round(ev.cost * disc * (1 - looksBonus() * 0.5));
    if ((Number(state.money) || 0) < price) return notify("Not enough money", `You need ${money(price)} for ${esc(ev.name)}.`);
    state.money -= price;
    applyFx({ happy: ev.happy });
    const l2 = L();
    const guests = [];
    const nGuest = invited ? rint(1, 3) : rint(2, 4);
    if (hostName) {
      remember(hostName, 8 + Math.round(looksBonus() * 20), `Invited me to ${ev.name}`);
      guests.push(hostName);
    }
    for (let i = 0; i < nGuest; i++) {
      const nm = pick(NPC_NAMES);
      if (!guests.includes(nm)) {
        guests.push(nm);
        remember(nm, rint(3, 10) + Math.round(looksBonus() * 10), `Met at ${ev.name}`);
      }
    }
    addMoment("event", `My ${ev.name}`);
    l.events.push({ id: ev.id, name: ev.name, year: year(), guests });
    if (l.events.length > 40) l.events.shift();
    // opportunities from guests
    let opp = "";
    const best = guests.map((g) => l.npcs[g]).filter(Boolean).sort((a, b) => b.rel - a.rel)[0];
    if (best && best.rel >= 55 && chance(0.45)) {
      if (chance(0.5)) {
        const tip = rint(10000, 120000);
        state.money += tip;
        opp = ` ${esc(guests[0] || "A guest")} shared a business tip that earned you ${money(tip)}.`;
      } else {
        const nm = pick(guests) || pick(NPC_NAMES);
        remember(nm, 6, `Invited me to a private event after ${ev.name}`);
        opp = ` ${esc(nm)} promised to invite you to a private event.`;
      }
    }
    sayIt(`I attended ${ev.name} for ${money(price)}${guests.length ? ` with ${guests.join(", ")}` : ""}.`);
    refresh();
    notify(invited ? "Great night!" : "Event hosted!", `You ${invited ? "attended" : "hosted"} ${esc(ev.name)}. Guests: ${esc(guests.join(", ") || "none")}.${opp}`, openHub);
    return guests;
  }
  function openStatus() {
    const l = L(), s = status();
    const npcs = Object.keys(l.npcs).map((k) => ({ name: k, ...l.npcs[k] })).sort((a, b) => b.rel - a.rel);
    const rank = [...RANK_NPCS.map(([name, score]) => ({ name, score, me: false })), { name: `${state.first || "You"} ${typeof SURNAME !== "undefined" ? SURNAME : ""}`.trim(), score: s.lifestyle, me: true }]
      .sort((a, b) => b.score - a.score);
    const myPlace = rank.findIndex((x) => x.me) + 1;
    const html =
      '<div class="sec">Wealth, Status & Prestige</div>' +
      statLine("Lifestyle Rating", `${s.lifestyle} / 100`) +
      statLine("Social Status", `${s.social} / 100`) +
      statLine("Public Recognition", `${s.recognition} / 100`) +
      statLine("Exclusive Invitations", `${s.invites} open · ${l.events.length} events attended or hosted`) +
      statLine("Elite Connections", `${s.elite} people · ${npcs.slice(0, 3).map((n) => n.name).join(", ") || "none yet"}`) +
      statLine("Luxury Collection", `${money(s.collection)} · ${propList().length} properties · ${s.cars} cars · ${s.fleet} elite vehicles · ${l.collectibles.length} collectibles`) +
      statLine("Your public profile", `${esc(state.first || "You")} ${esc(typeof SURNAME !== "undefined" ? SURNAME : "")} · properties, vehicles and collections shown to others`) +
      statLine("Luxury Lifestyle Ranking", `#${myPlace} of ${rank.length} · score ${s.lifestyle}`) +
      '<div class="sec">Luxury Rankings</div>' +
      rank.slice(0, 8).map((r, i) => `<div class="row" style="cursor:default"><img src="emoji/1f31f.png" alt=""><div class="t"><b>#${i + 1} ${esc(r.name)}${r.me ? " (you)" : ""}</b><span>Lifestyle score ${r.score}</span></div></div>`).join("") +
      '<div class="sec">People You Know</div>' +
      (npcs.length
        ? npcs.slice(0, 10).map((n) => `<div class="row" style="cursor:default"><img src="emoji/1f91d.png" alt=""><div class="t"><b>${esc(n.name)}</b><span>Relationship ${n.rel} · ${esc(n.note || "Met in high society")} (${n.last})</span></div></div>`).join("")
        : '<div class="mm-foot" style="padding:10px 14px;text-align:left">Meet people at clubs, events and galas.</div>') +
      '<div class="mm-foot" style="padding:10px 14px;text-align:left">Higher status and relationships unlock better events and private invitations. Age, era and country decide which luxuries exist for you.</div>';
    openScreen("STATUS & RANKINGS", openHub, html);
    handlers = {};
    bind();
    try {
      localStorage.setItem("fl-lux-rank", JSON.stringify({ score: Math.max(s.lifestyle, (JSON.parse(localStorage.getItem("fl-lux-rank") || "{}").score) || 0), at: Date.now() }));
    } catch {}
  }

  // ------------------------------------------------------------------ Activities row + yearly hook
  function ensureRow() {
    let el = document.getElementById("actLuxLiving");
    if (!el) {
      const l = L();
      const html = `<div class="row" id="actLuxLiving"><img src="emoji/1f37e.png" alt=""><div class="t"><b>Luxury Living</b><span>Nightlife, travel, clubs, staff and collectibles${l.events.length ? ` · ${l.events.length} events` : ""}</span></div>${ch()}</div>`;
      const all = [...sList.querySelectorAll(".sec")].find((x) => x.textContent.trim() === "All");
      if (all) all.insertAdjacentHTML("beforebegin", html);
      else sList.insertAdjacentHTML("beforeend", html);
      el = document.getElementById("actLuxLiving");
    }
    if (el)
      el.onclick = () => {
        if (typeof state !== "undefined" && state.dead) return;
        snd("choice");
        openHub();
      };
  }
  function hookActivities() {
    if (typeof window.openActivities !== "function") return false;
    const orig = window.openActivities;
    window.openActivities = function () {
      const r = orig.apply(this, arguments);
      try {
        if (typeof sTitle !== "undefined" && sTitle.textContent === "ACTIVITIES") ensureRow();
      } catch (e) {
        console.warn("[lux-living] activities", e);
      }
      return r;
    };
    return true;
  }
  function ensureAssetRow() {
    const l = L();
    const colVal = l.collectibles.reduce((t, c) => t + (Number(c.value) || 0), 0);
    const memCount = Object.keys(l.memberships).length;
    const label = l.collectibles.length || memCount || activeRoles().size
      ? `${l.collectibles.length} collectibles · ${memCount} memberships · ${activeRoles().size} staff · worth ${money(colVal)}`
      : "Collectibles, memberships and household staff";
    let el = document.getElementById("assetLuxCollect");
    if (!el) {
      const html = `<div class="row" id="assetLuxCollect"><img src="emoji/1f3a8.png" alt=""><div class="t"><b>Luxury Collection</b><span>${label}</span></div>${ch()}</div>`;
      const anchor = document.getElementById("assetLuxProps") || document.getElementById("propsRow") || document.getElementById("assetPay");
      if (anchor) anchor.insertAdjacentHTML("afterend", html);
      else if (typeof sList !== "undefined") sList.insertAdjacentHTML("afterbegin", html);
      el = document.getElementById("assetLuxCollect");
    }
    if (el) {
      const sp = el.querySelector(".t span");
      if (sp) sp.textContent = label;
      el.onclick = () => {
        if (typeof state !== "undefined" && state.dead) return;
        snd("choice");
        openCollect();
      };
    }
  }
  function hookAssets() {
    if (typeof window.openAssets !== "function" || window.openAssets.__luxLiving) return false;
    const orig = window.openAssets;
    const wrapped = function () {
      const r = orig.apply(this, arguments);
      try {
        if (typeof sTitle !== "undefined" && sTitle.textContent === "ASSETS") ensureAssetRow();
      } catch (e) {
        console.warn("[lux-living] assets", e);
      }
      return r;
    };
    wrapped.__luxLiving = true;
    window.openAssets = wrapped;
    return true;
  }
  function boot() {
    if (
      typeof state === "undefined" ||
      typeof openActivities !== "function" ||
      typeof sList === "undefined" ||
      typeof jCard !== "function" ||
      !document.getElementById("ageBtn")
    )
      return setTimeout(boot, 150);
    L();
    hookActivities();
    if (!hookAssets()) setTimeout(hookAssets, 200);
    document.getElementById("ageBtn").addEventListener("click", () =>
      setTimeout(() => {
        try {
          yearly();
        } catch (e) {
          console.warn("[lux-living] yearly", e);
        }
      }, 950),
    );
    console.log("[lux-living] loaded");
  }

  window.FL_LUX_LIVING = {
    NIGHT, TRAVEL, MEMBERSHIPS, STAFF_ROLES, STAFF_PACKAGES, COLLECT_CATS, EVENTS, NPC_NAMES, RANK_NPCS,
    open: openHub,
    S: L,
    status,
    costs,
    settle: settleYear,
    yearly,
    shareSocial,
    attendEvent,
    openHub,
    openMembers,
    openStaff,
    openCollect,
    openStatus,
    openShare,
    openEventHost,
    doExperience,
    doTravel,
    meetFromClubs,
    looksBonus,
    avail,
  };
  boot();
})();
