/* [pack] Hotel & Resort Empire (hotel-empire.js)
 * Hotel management & chain expansion on top of Land & Development (building) and Business Empire (entry point).
 * Entry: Activities > Business (wrapped openBusiness) -> Hotel & Resort Empire. Yearly tick on age up.
 * Integration: a finished Land & Development hospitality building can be connected as the property of a hotel
 * (p.hotelOp = hotel id; Land & Development stops charging its generic rent/tax on it so income is counted once).
 * State: state.hotel = { co, hotels[], market[], rivals[], lastYear, log, awardsLog, ... }.
 * Art: building designs and trophies are PNGs in unsorted/hotel/ (sliced from "NO TOCAR - ASSETS"); people use the game faces (npcFace).
 * Debug: FL_HOTEL.open(), FL_HOTEL.tick(true), FL_HOTEL.state().
 */
(() => {
  "use strict";
  if (window.FL_HOTEL) return;
  console.log("[hotel-empire] file ok");

  // ------------------------------------------------------------------ helpers
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ico = (code) => "emoji/" + code + ".png";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const round = (n) => Math.round(Number(n) || 0);
  const rnd = Math.random;
  const chance = (p) => rnd() < p;
  const pick = (a) => a[Math.floor(rnd() * a.length) % a.length];
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < String(s).length; i++) h = Math.imul(h ^ String(s).charCodeAt(i), 16777619) >>> 0; return h >>> 0; };
  const rng = (seed) => { let s = (seed >>> 0) || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0), s / 4294967296); };
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const backIco = () => (typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;");
  const money = (n) => {
    n = Number(n) || 0;
    const a = Math.abs(n), s = a >= 1e9 ? (a / 1e9).toFixed(2) + "B" : a >= 1e6 ? (a / 1e6).toFixed(1) + "M" : a >= 1e4 ? Math.round(a / 1e3) + "K" : Math.round(a).toLocaleString("en-US");
    return (n < 0 ? "-$" : "$") + s;
  };
  const cash = (n) => { try { if (typeof usd === "function") return usd(round(n)); } catch {} return "$" + round(n).toLocaleString("en-US"); };
  const yearNow = () => { try { if (typeof bizYear === "function") return bizYear(); } catch {} const y = (Number(state.birthYear) || 1990) + (Number(state.age) || 0); return y; };
  const oldEra = () => { try { return typeof isOldEra === "function" && isOldEra(); } catch { return false; } };
  const refresh = () => { try { renderStats(); } catch {} };
  const bankOf = () => { try { if (typeof bankTotal === "function") return bankTotal(); } catch {} return Number(state.money) || 0; };
  const spend = (n) => {
    n = round(n);
    if (n <= 0) return true;
    if (bankOf() < n) return false;
    let left = n;
    const c = Math.min(Math.max(0, Number(state.money) || 0), left);
    state.money -= c; left -= c;
    for (const a of state.bankAccts || []) { if (left <= 0) break; const t = Math.min(a.bal || 0, left); a.bal -= t; left -= t; }
    refresh();
    return true;
  };
  const earn = (n) => { state.money = (Number(state.money) || 0) + round(n); refresh(); };
  const sayIt = (s) => { try { say(s); } catch {} };
  const note = (t, m, cb) => { try { if (typeof notice === "function") return notice(t, m, cb || null, true); } catch {} cb && cb(); };
  const later = (fn, ms) => (typeof queuePopup === "function" ? queuePopup(() => { try { fn(); } catch (e) { console.warn("[hotel-empire]", e); } }) : setTimeout(() => { try { fn(); } catch (e) { console.warn("[hotel-empire]", e); } }, ms || 60));

  // ------------------------------------------------------------------ catalogs
  const TYPES = {
    budget: { name: "Budget Hotel", icon: "1f3db-fe0f", rateMult: 0.62, staffPerRoom: 0.11, avgWage: 34000, satOffset: -8, upkeep: 1900, slots: 3, buildCost: 3.2e6, fitout: 5000, w: { leisure: 0.45, business: 0.35, family: 0.2 }, mix: { standard: 0.82, deluxe: 0.15, suite: 0.03, presidential: 0, villas: 0 }, desc: "Low prices, many rooms, high turnover." },
    boutique: { name: "Boutique Hotel", icon: "1f48e", rateMult: 1.28, staffPerRoom: 0.3, avgWage: 48000, satOffset: 6, upkeep: 4200, slots: 4, buildCost: 6.5e6, fitout: 20000, w: { leisure: 0.7, business: 0.3, family: 0 }, mix: { standard: 0, deluxe: 0.62, suite: 0.25, presidential: 0.07, villas: 0.06 }, desc: "Small, exclusive and full of character." },
    business: { name: "Business Hotel", icon: "1f4bc", rateMult: 1.1, staffPerRoom: 0.16, avgWage: 44000, satOffset: 2, upkeep: 3600, slots: 4, buildCost: 7.5e6, fitout: 14000, w: { leisure: 0.2, business: 0.8, family: 0 }, mix: { standard: 0.62, deluxe: 0.28, suite: 0.08, presidential: 0.02, villas: 0 }, desc: "City centre, meeting rooms and corporate guests." },
    luxury: { name: "Luxury Resort", icon: "1f3d6-fe0f", rateMult: 1.05, staffPerRoom: 0.34, avgWage: 56000, satOffset: 8, upkeep: 7800, slots: 7, buildCost: 14e6, fitout: 38000, w: { leisure: 0.8, business: 0.2, family: 0 }, mix: { standard: 0, deluxe: 0.5, suite: 0.27, presidential: 0.11, villas: 0.12 }, desc: "Villas, spas and premium service." },
    family: { name: "Family Resort", icon: "1f30a", rateMult: 0.95, staffPerRoom: 0.19, avgWage: 38000, satOffset: 4, upkeep: 3100, slots: 5, buildCost: 9e6, fitout: 15000, w: { leisure: 0.2, business: 0, family: 0.8 }, mix: { standard: 0.62, deluxe: 0.3, suite: 0.06, presidential: 0, villas: 0.02 }, desc: "Pools, kids clubs and entertainment." },
  };
  const TYPE_KEYS = Object.keys(TYPES);
  const ROOM_KEYS = ["standard", "deluxe", "suite", "presidential", "villas"];
  const ROOM_LABEL = { standard: "Standard", deluxe: "Deluxe", suite: "Suite", presidential: "Presidential Suite", villas: "Villas" };
  const ROOM_ICON = { standard: "1f6cf-fe0f", deluxe: "1f6cf-fe0f", suite: "1f6cf-fe0f", presidential: "2728", villas: "1f3e0" };
  const ROOM_BASE = { standard: 75, deluxe: 130, suite: 260, presidential: 600, villas: 950 };
  const ROOM_COST = { standard: 55e3, deluxe: 115e3, suite: 240e3, presidential: 480e3, villas: 700e3 };
  const ROOM_ADD = { standard: 20, deluxe: 10, suite: 5, presidential: 2, villas: 2 };
  const SERVICES = {
    restaurant: { name: "Restaurants & bars", icon: "1f37d-fe0f", cost: 280e3, rev: 0.07, desc: "Dining rooms, breakfast and room service" },
    pool: { name: "Swimming pools", icon: "1f3ca", cost: 90e3, rev: 0.01, desc: "Outdoor pool and sun deck" },
    spa: { name: "Spa & wellness", icon: "1f486", cost: 380e3, rev: 0.04, desc: "Spa, massages and beauty treatments" },
    gym: { name: "Fitness centre", icon: "1f3cb-fe0f", cost: 110e3, rev: 0.01, desc: "Gym and personal trainers" },
    beach: { name: "Private beach", icon: "1f30a", cost: 240e3, rev: 0.02, desc: "Beach club, loungers and water sports" },
    events: { name: "Event & meeting rooms", icon: "1f3ad", cost: 320e3, rev: 0.06, desc: "Conference halls, weddings and banquets" },
    kids: { name: "Kids club", icon: "1f9f8", cost: 150e3, rev: 0.01, desc: "Kids club, playground and animation" },
    transport: { name: "Airport transfer", icon: "1f68c", cost: 180e3, rev: 0.015, desc: "Shuttle and private chauffeur service" },
  };
  const SERVICE_KEYS = Object.keys(SERVICES);
  const STAFFING = {
    lean: { name: "Lean", wage: 0.8, q: 0.42, sat: -5, desc: "Fewer employees, lower wages, poorer service" },
    standard: { name: "Standard", wage: 1, q: 0.72, sat: 0, desc: "Normal staffing levels" },
    premium: { name: "Premium", wage: 1.38, q: 1, sat: 4, desc: "Qualified staff, higher wages, better service" },
  };
  const PRICE_TIERS = {
    low: { name: "Budget rates", rate: 0.8, occ: 1.11, sat: 2, desc: "Fills rooms, earns less per room" },
    market: { name: "Standard rates", rate: 1, occ: 1, sat: 0, desc: "Balanced price" },
    premium: { name: "Premium rates", rate: 1.26, occ: 0.88, sat: -6, desc: "More per room, fewer bookings" },
  };
  const MARKETING = [
    { name: "None", rate: 0, demand: 0, rep: 0 },
    { name: "Basic", rate: 0.01, demand: 0.02, rep: 0.4 },
    { name: "Strong", rate: 0.022, demand: 0.045, rep: 0.9 },
    { name: "Premium", rate: 0.04, demand: 0.07, rep: 1.5 },
  ];
  const IDENTITIES = [
    ["luxury", "Luxury & lifestyle", "1f48e", "Luxury hotels feel natural here"],
    ["business", "Business & city", "1f4bc", "Business hotels feel natural here"],
    ["family", "Family & fun", "1f46a", "Family resorts feel natural here"],
    ["budget", "Budget & value", "1f4b0", "Budget hotels feel natural here"],
    ["boutique", "Boutique & design", "1f3a8", "Boutique hotels feel natural here"],
    ["mixed", "Mixed portfolio", "1f5fa-fe0f", "Works for every kind of hotel"],
  ];
  const LOGOS = ["1f3db-fe0f", "1f3d6-fe0f", "1f30a", "1f31f", "1f48e", "1f3c6", "1f3a8", "2728", "1f510", "1f5fa-fe0f"];
  const COLORS = [["gold", "#c9a227"], ["navy", "#1f3a5f"], ["teal", "#0f7c7b"], ["maroon", "#6d1f2c"], ["emerald", "#14603c"], ["violet", "#5b3a8e"], ["charcoal", "#333333"], ["sky", "#2a7fbe"]];
  const CITIES = [ // name, country, region, rate, cost, leisure, business, family, coastal, seasonal
    ["New York", "United States", "North America", 1.65, 1.5, 1.15, 1.35, 0.8, 0, 0], ["Miami", "United States", "North America", 1.15, 1.05, 1.2, 1.0, 1.05, 1, 1],
    ["Los Angeles", "United States", "North America", 1.25, 1.2, 1.15, 1.1, 1.0, 1, 0], ["Las Vegas", "United States", "North America", 1.05, 1.0, 1.3, 1.0, 0.95, 0, 0],
    ["Orlando", "United States", "North America", 0.95, 0.95, 1.1, 0.7, 1.35, 0, 1], ["Chicago", "United States", "North America", 1.2, 1.15, 0.95, 1.2, 0.85, 0, 0],
    ["Boston", "United States", "North America", 1.25, 1.2, 0.95, 1.25, 0.9, 1, 1], ["San Francisco", "United States", "North America", 1.4, 1.35, 1.1, 1.2, 0.85, 1, 0],
    ["Toronto", "Canada", "North America", 1.1, 1.05, 1.0, 1.1, 1.0, 0, 0], ["Mexico City", "Mexico", "North America", 0.8, 0.8, 1.0, 1.1, 1.0, 0, 0],
    ["Cancun", "Mexico", "Caribbean", 0.95, 0.9, 1.3, 0.6, 1.15, 1, 1], ["Punta Cana", "Dominican Republic", "Caribbean", 0.9, 0.85, 1.3, 0.5, 1.1, 1, 1],
    ["San Juan", "Puerto Rico", "Caribbean", 0.95, 0.9, 1.2, 0.85, 1.0, 1, 1], ["Rio de Janeiro", "Brazil", "South America", 0.85, 0.85, 1.25, 0.9, 1.0, 1, 1],
    ["Buenos Aires", "Argentina", "South America", 0.75, 0.75, 1.05, 1.0, 0.95, 0, 0], ["London", "United Kingdom", "Europe", 1.6, 1.5, 1.1, 1.3, 0.85, 0, 0],
    ["Paris", "France", "Europe", 1.5, 1.45, 1.25, 1.15, 0.9, 0, 0], ["Madrid", "Spain", "Europe", 1.05, 1.0, 1.1, 1.05, 0.95, 0, 0],
    ["Barcelona", "Spain", "Europe", 1.15, 1.05, 1.25, 1.0, 1.0, 1, 1], ["Rome", "Italy", "Europe", 1.2, 1.15, 1.3, 1.0, 0.95, 0, 0],
    ["Venice", "Italy", "Europe", 1.35, 1.25, 1.35, 0.8, 0.9, 1, 1], ["Lisbon", "Portugal", "Europe", 0.95, 0.9, 1.15, 0.95, 1.0, 1, 1],
    ["Amsterdam", "Netherlands", "Europe", 1.3, 1.2, 1.15, 1.15, 0.9, 0, 0], ["Berlin", "Germany", "Europe", 1.05, 1.0, 1.05, 1.1, 0.95, 0, 0],
    ["Vienna", "Austria", "Europe", 1.15, 1.1, 1.15, 1.0, 0.95, 0, 0], ["Athens", "Greece", "Europe", 0.95, 0.9, 1.2, 0.85, 0.95, 1, 1],
    ["Santorini", "Greece", "Europe", 1.25, 1.0, 1.4, 0.5, 0.9, 1, 1], ["Istanbul", "Turkey", "Europe", 0.85, 0.85, 1.1, 1.0, 0.95, 1, 0],
    ["Dubai", "United Arab Emirates", "Middle East", 1.35, 1.25, 1.15, 1.3, 1.0, 1, 1], ["Marrakech", "Morocco", "Africa", 0.9, 0.85, 1.25, 0.7, 1.0, 0, 1],
    ["Cape Town", "South Africa", "Africa", 0.85, 0.85, 1.25, 0.9, 1.0, 1, 1], ["Cairo", "Egypt", "Africa", 0.7, 0.75, 1.0, 0.95, 0.95, 0, 0],
    ["Maldives", "Maldives", "Asia", 1.5, 1.1, 1.4, 0.4, 1.05, 1, 1], ["Tokyo", "Japan", "Asia", 1.3, 1.3, 1.15, 1.3, 0.95, 0, 0],
    ["Singapore", "Singapore", "Asia", 1.3, 1.25, 1.1, 1.3, 1.0, 1, 0], ["Bangkok", "Thailand", "Asia", 0.8, 0.8, 1.15, 1.0, 1.0, 0, 1],
    ["Phuket", "Thailand", "Asia", 0.9, 0.85, 1.3, 0.6, 1.1, 1, 1], ["Bali", "Indonesia", "Asia", 0.95, 0.85, 1.35, 0.65, 1.05, 1, 1],
    ["Hong Kong", "Hong Kong", "Asia", 1.35, 1.35, 1.05, 1.3, 0.9, 1, 0], ["Sydney", "Australia", "Oceania", 1.2, 1.15, 1.15, 1.1, 1.0, 1, 1],
  ].map(([city, country, region, rate, cost, leisure, business, family, coastal, seasonal]) => ({ city, country, region, rate, cost, leisure, business, family, coastal, seasonal }));
  const CITY_BY = new Map(CITIES.map((c) => [c.city, c]));
  const cityOf = (name) => CITY_BY.get(name) || CITIES[0];
  const RIVAL_NAMES = ["Meridian Hospitality", "Solstice Resorts", "Crown & Anchor Hotels", "Azure Collection", "Voyager Inns", "Palm Crown Group", "Nordic Grand", "Regalia Stays", "Blue Horizon Hotels", "Casa Noble"];
  const RIVAL_STRATS = ["Price leader", "Luxury focus", "Business & city", "Family resorts", "Boutique & design", "Global expansion", "Franchise machine"];
  const RIVAL_LOGOS = ["1f3db-fe0f", "1f3d6-fe0f", "1f5fa-fe0f", "1f30a", "1f31f", "1f48e", "1f3c6", "1f3a8", "1f46a", "1f4bc", "1f3c1", "1f3e2"];
  const RIVAL_STRAT_DESC = {
    "Price leader": "Wins on low rates and big volume. Fills rooms before anyone else.",
    "Luxury focus": "Chases five-star guests, villas and premium suites.",
    "Business & city": "Centres on city-centre hotels and corporate accounts.",
    "Family resorts": "Big pools, kids clubs and all-inclusive holiday parks.",
    "Boutique & design": "Small, stylish properties with strong reviews.",
    "Global expansion": "Opens hotels in new cities every year.",
    "Franchise machine": "Grows fast through franchising and management deals.",
  };
  const HOTEL_PRE = ["The Palm", "Grand Aurora", "Casa del Mar", "Royal Orchid", "Azure Bay", "The Regency", "Crown Harbor", "Villa Serena", "The Metropolitan", "Ocean Pearl", "Golden Dune", "Emerald Bay", "The Lighthouse", "Coral Sands", "Silver Palm"];
  const HOTEL_SUF = { budget: ["Inn", "Express", "Stay", "Rooms"], boutique: ["House", "Atelier", "Boutique", "Maison"], business: ["Tower", "Business", "Centre", "Plaza"], luxury: ["Resort", "Palace", "Grand Resort", "Retreat"], family: ["Family Resort", "Holiday Park", "Splash Resort", "Beach Club"] };
  const AWARD_DEFS = {
    five_star: "Five-Star Hotel Rating", hotel_of_year: "Hotel of the Year", best_luxury: "Best Luxury Resort", best_boutique: "World's Best Boutique Hotel",
    best_family: "Best Family Resort", leading_brand: "World's Leading Hotel Brand",
  };
  const EXECS = {
    coo: { name: "Chief Operating Officer", icon: "1f9d1", salary: 220e3, signing: 160e3, desc: "+4 guest satisfaction, +2% occupancy", sat: 4, occ: 0.02 },
    cfo: { name: "Chief Financial Officer", icon: "1f4b0", salary: 240e3, signing: 170e3, desc: "Lower loan interest, -2% operating costs", rateCut: 0.015, costCut: 0.02 },
    cbo: { name: "Chief Brand Officer", icon: "1f3a8", salary: 210e3, signing: 150e3, desc: "+2 reputation a year, +2% demand", rep: 2, demand: 0.02 },
    cdo: { name: "Chief Development Officer", icon: "1f3d7-fe0f", salary: 230e3, signing: 160e3, desc: "-10% building, renovation and conversion costs", buildCut: 0.1 },
  };
  const EXEC_KEYS = Object.keys(EXECS);
  const EXEC_NAMES = ["J. Anderson", "L. Martinez", "S. Okafor", "E. Chen", "M. Bianchi", "R. Haddad", "A. Lindqvist", "D. Moreau"];
  const LISTING_OWNERS = ["Halcyon Estates", "Marina Trust", "Northstar Holdings", "Casa Verde Group", "Mr. R. Calloway", "Sunbelt Realty", "Ms. C. Almeida", "Bayside Partners", "Dr. P. Nakamura", "Mrs. E. Whitmore"];
  const DESIGN_COUNT = 24; // 24 building designs per category (two sprite sheets of 12) in unsorted/hotel/
  const AWARD_ART = { five_star: "premio-09", hotel_of_year: "premio-01", best_luxury: "premio-03", best_boutique: "premio-05", best_family: "premio-07", leading_brand: "premio-11" };
  const artSrc = (type, n) => "hotel/" + (TYPES[type] ? type : "budget") + "-" + String(clamp(round(n) || 1, 1, DESIGN_COUNT)).padStart(2, "0") + ".png";
  const awardArt = (key) => "hotel/" + (AWARD_ART[key] || "premio-01") + ".png";
  const myName = () => [state.first, state.last].filter(Boolean).join(" ") || "You";

  // ------------------------------------------------------------------ state
  function H() {
    if (!state.hotel || typeof state.hotel !== "object") state.hotel = {};
    const h = state.hotel;
    h.co ||= null;
    h.hotels ||= [];
    h.market ||= [];
    h.rivals ||= [];
    h.log ||= [];
    h.lastYear ??= 0;
    h.mktYear ??= -1;
    h.nextId ??= 1;
    h.seed ??= hash((state.country || "") + "|" + (state.city || "") + "|" + (state.lifeId || "") + "|hotel");
    if (!h.rivals.length) h.rivals = genRivalsFor(h.seed);
    h.rivals.forEach(fillRival);
    if (h.co && h.co.execs) h.co.execs.forEach(fillExec);
    h.hotels.forEach(fillHotel);
    h.market.forEach(fillListing);
    return h;
  }
  const nid = (pre) => pre + "-" + (H().nextId++);
  const logLine = (text) => {
    const h = H();
    h.log.unshift({ year: yearNow(), text });
    if (h.log.length > 60) h.log.length = 60;
    try { if (window.FL_JUICE2 && typeof FL_JUICE2.addNews === "function") FL_JUICE2.addNews(text); } catch {}
  };
  const enabled = () => !state.dead && state.age >= 18 && !oldEra() && yearNow() >= 1970;

  // ------------------------------------------------------------------ faces: every person uses the real game face (npcFace), like family and the player
  const LOOK_FALLBACK = {
    skins: ["#f6d3b3", "#eebd94", "#d9a274", "#b97c50", "#8a5a3a", "#5e3d27"],
    eyes: ["#6b4226", "#4a2c17", "#3f7fbf", "#4f8a4b", "#8a6a3a", "#5b6b7a"],
    hairs: ["#2a201b", "#5b3a22", "#8a5a2c", "#d8b26a", "#a8471f", "#c9c9c9", "#1f1f1f"],
  };
  function newLook(g, age) {
    try { if (typeof randomLook === "function") return randomLook(g, age); } catch {}
    const r = rng(hash("htlook|" + g + "|" + age + "|" + rnd()));
    const pa = (a) => a[Math.floor(r() * a.length) % a.length];
    return { skin: pa(LOOK_FALLBACK.skins), eyes: pa(LOOK_FALLBACK.eyes), hair: pa(LOOK_FALLBACK.hairs), seed: Math.floor(r() * 1000), beard: g === "m" && age >= 18 && r() < 0.5 ? 1 + Math.floor(r() * 13) : 0 };
  }
  function fillExec(e) {
    if (!e || typeof e !== "object") return e;
    if (!e.look) {
      const seed = hash("exec|" + (e.role || "") + "|" + (e.name || ""));
      if (!e.gender) e.gender = seed % 2 ? "f" : "m";
      if (!e.age) e.age = 34 + ((seed >>> 4) % 26);
      e.look = newLook(e.gender, e.age);
    }
    return e;
  }
  function fillHotel(h) {
    if (!h || typeof h !== "object") return h;
    if (h.art == null || !(Number(h.art) >= 1)) h.art = 1 + (hash(String(h.name || h.id || "hotel")) % DESIGN_COUNT);
    h.art = clamp(round(h.art) || 1, 1, DESIGN_COUNT);
    if (!h.gmLook) {
      const seed = hash("gm|" + (h.gm || "") + "|" + (h.id || ""));
      h.gmGender = seed % 2 ? "f" : "m";
      h.gmAge = 36 + ((seed >>> 4) % 26);
      h.gmLook = newLook(h.gmGender, h.gmAge);
    }
    return h;
  }
  function fillListing(l) {
    if (!l || typeof l !== "object") return l;
    if (l.art == null || !(Number(l.art) >= 1)) l.art = 1 + (hash(String(l.name || l.id || "listing")) % DESIGN_COUNT);
    l.art = clamp(round(l.art) || 1, 1, DESIGN_COUNT);
    if (l.ownerKind == null) {
      const own = String(l.owner || "");
      l.ownerKind = /^(mr\.|mrs\.|ms\.|dr\.|miss\s)/i.test(own) ? "person" : "company";
    }
    if (l.ownerKind === "person" && !l.ownerLook) {
      const own = String(l.owner || "");
      const seed = hash("owner|" + own + "|" + (l.id || ""));
      l.ownerGender = /^(mrs\.|ms\.|miss\s)/i.test(own) ? "f" : /^mr\./i.test(own) ? "m" : seed % 2 ? "f" : "m";
      l.ownerAge = 38 + ((seed >>> 4) % 26);
      l.ownerLook = newLook(l.ownerGender, l.ownerAge);
    }
    return l;
  }
  // each rival gets a CEO with a real face, a logo and a small profile; old saves are filled on load
  function fillRival(r) {
    if (!r || typeof r !== "object") return r;
    const seed = hash(String(r.name || r.id || "rival"));
    if (!r.face) {
      const words = String(r.name || "").replace(/&/g, " ").split(/\s+/).filter((w) => w && !/^(the|of|and)$/i.test(w));
      r.face = words.slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "HR";
    }
    if (!r.logo) r.logo = RIVAL_LOGOS[seed % RIVAL_LOGOS.length];
    if (!r.color) { const col = COLORS[(seed >>> 4) % COLORS.length]; r.colorName = col[0]; r.color = col[1]; }
    if (!r.ceo) r.ceo = EXEC_NAMES[(seed >>> 8) % EXEC_NAMES.length];
    if (!r.founded) r.founded = yearNow() - (8 + ((seed >>> 12) % 55));
    if (!r.bio) r.bio = RIVAL_STRAT_DESC[r.strategy] || RIVAL_STRAT_DESC["Global expansion"];
    if (!r.ceoLook) {
      if (!r.ceoGender) r.ceoGender = (seed >>> 2) % 2 ? "m" : "f";
      if (!r.ceoAge) r.ceoAge = 36 + ((seed >>> 6) % 28);
      r.ceoLook = newLook(r.ceoGender, r.ceoAge);
    }
    return r;
  }
  function genRivalsFor(seed) {
    const r = rng((seed ^ 0x9e3779b9) >>> 0);
    const pool = RIVAL_NAMES.slice(), out = [];
    const all = CITIES.map((c) => c.city);
    for (let i = 0; i < 6 && pool.length; i++) {
      const name = pool.splice(Math.floor(r() * pool.length), 1)[0];
      const rep = 38 + Math.floor(r() * 45), hotels = 3 + Math.floor(r() * 28);
      const markets = [];
      for (let k = 0; k < 2 + Math.floor(r() * 3); k++) { const c = all[Math.floor(r() * all.length)]; if (!markets.includes(c)) markets.push(c); }
      out.push(fillRival({ id: "r" + (i + 1), name, rep, hotels, value: Math.round(hotels * (6e6 + rep * 140000)), strategy: RIVAL_STRATS[Math.floor(r() * RIVAL_STRATS.length)], markets }));
    }
    return out;
  }
  const genRivals = () => genRivalsFor(H().seed);

  // ------------------------------------------------------------------ modifiers (event effects)
  const addMod = (list, k, v, yOf, years) => { list.push({ k, v, y: yOf + 1, to: yOf + (years || 1) }); if (list.length > 24) list.splice(0, list.length - 24); };
  const sumMod = (list, k, y) => { let s = 0; if (list) for (const m of list) if (m.k === k && y >= m.y && y <= (m.to || m.y)) s += m.v; return s; };
  const pruneMods = (list, y) => { if (list) for (let i = list.length - 1; i >= 0; i--) if ((list[i].to || list[i].y) < y) list.splice(i, 1); };

  // ------------------------------------------------------------------ hotel model
  const typeOf = (t) => TYPES[t] || TYPES.budget;
  const hasExec = (role) => !!(H().co && H().co.execs && H().co.execs.some((e) => e.role === role));
  const totalRooms = (h) => ROOM_KEYS.reduce((a, k) => a + (Number(h.mix && h.mix[k]) || 0), 0);
  const serviceLevels = (h) => SERVICE_KEYS.reduce((a, k) => a + (Number(h.services && h.services[k]) || 0), 0);
  const staffCount = (h) => Math.max(4, round(totalRooms(h) * typeOf(h.type).staffPerRoom));
  const rivalsIn = (city) => H().rivals.reduce((a, r) => a + ((r.markets && r.markets.includes(city)) ? 1 : 0), 0);
  const propOf = (h) => {
    if (!h.propertyId) return null;
    try { const d = window.FL_LANDDEV && FL_LANDDEV.data && FL_LANDDEV.data(); const p = d && d.projects && d.projects.find((x) => x.id === h.propertyId); return p && p.done ? p : null; } catch { return null; }
  };
  const assetValue = (h) => { const p = propOf(h); return p ? Math.round(p.value) : Math.round(h.buildingValue || 0); };
  const seasonFor = (h, y) => {
    const loc = cityOf(h.city);
    const r = rng(hash((h.id || h.name) + "|season|" + y))();
    return loc.seasonal ? 0.8 + r * 0.42 : 0.94 + r * 0.12;
  };
  const seasonLabel = (f) => (f >= 1.06 ? "High season" : f <= 0.9 ? "Low season" : "Shoulder season");
  const identityMatch = (h) => { const co = H().co; return co && co.identity === h.type ? true : false; };

  function adrOf(h, satV) {
    const total = totalRooms(h) || 1;
    let w = 0;
    for (const k of ROOM_KEYS) w += (Number(h.mix[k]) || 0) * ROOM_BASE[k];
    const t = typeOf(h.type), loc = cityOf(h.city), pt = PRICE_TIERS[h.price] || PRICE_TIERS.market;
    const satF = 0.9 + clamp(satV, 0, 100) / 500;
    return Math.round((w / total) * t.rateMult * loc.rate * pt.rate * satF);
  }
  function calcSat(h, y, season) {
    const t = typeOf(h.type), co = H().co, total = totalRooms(h) || 1;
    const stdShare = (Number(h.mix.standard) || 0) / total;
    const roomQ = 0.52 + 0.48 * (1 - stdShare);
    const st = STAFFING[h.staffing] || STAFFING.standard;
    const staffQ = clamp(st.q * (hasExec("coo") ? 1.06 : 1), 0, 1);
    const svcQ = Math.min(1, serviceLevels(h) / t.slots);
    const condQ = clamp(h.condition, 0, 100) / 100;
    const base = 100 * (0.34 * svcQ + 0.3 * staffQ + 0.2 * condQ + 0.16 * roomQ);
    const pt = PRICE_TIERS[h.price] || PRICE_TIERS.market;
    let sat = base + t.satOffset + st.sat + pt.sat + (identityMatch(h) ? 2 : 0) + (hasExec("coo") ? 4 : 0);
    if (co) sat += (co.rep - 50) * 0.06;
    sat += sumMod(h.mods, "sat", y) + sumMod(co && co.mods, "sat", y);
    if (season < 0.86) sat -= 3;
    return clamp(round(sat), 15, 99);
  }
  function calcOcc(h, y, sat, season) {
    const t = typeOf(h.type), loc = cityOf(h.city), co = H().co;
    const wsum = t.w.leisure + t.w.business + t.w.family || 1;
    const demand = (t.w.leisure * loc.leisure + t.w.business * loc.business + t.w.family * loc.family) / wsum;
    const pt = PRICE_TIERS[h.price] || PRICE_TIERS.market;
    let occ = 0.6 * demand * pt.occ;
    occ *= 0.7 + sat / 100 * 0.45;
    occ *= 1 + 0.025 * serviceLevels(h);
    occ *= 0.94 + ((co ? co.rep : 50) / 100) * 0.14;
    occ *= 1 + (hasExec("coo") ? 0.02 : 0) + (hasExec("cbo") ? 0.02 : 0);
    let idB = 0;
    if (co && co.identity === "mixed") idB = 0.01;
    else if (identityMatch(h)) idB = 0.02;
    occ *= 1 + idB + sumMod(h.mods, "demand", y) + sumMod(co && co.mods, "demand", y);
    occ *= season;
    occ *= 1 - 0.035 * Math.min(3, rivalsIn(h.city));
    return clamp(occ, 0.18, 0.97);
  }
  function starsOf(sat, h) {
    const svcQ = Math.min(1, serviceLevels(h) / typeOf(h.type).slots);
    const score = sat * 0.7 + svcQ * 100 * 0.2 + clamp(h.condition, 15, 100) * 0.1;
    return score >= 91 ? 5 : score >= 79 ? 4.5 : score >= 68 ? 4 : score >= 57 ? 3.5 : score >= 48 ? 3 : score >= 38 ? 2.5 : score >= 28 ? 2 : 1;
  }
  const starStr = (n) => { const f = Math.round(n), o = 5 - f; return "&#9733;".repeat(Math.max(0, f)) + "<span style=\"opacity:.3\">" + "&#9733;".repeat(Math.max(0, o)) + "</span>"; };

  // full yearly model for one hotel (pure calculation, no side effects)
  function statsOf(h, y, opt) {
    y = y ?? yearNow();
    const loc = cityOf(h.city), t = typeOf(h.type), co = H().co;
    const season = seasonFor(h, y);
    const sat = calcSat(h, y, season);
    const occ = calcOcc(h, y, sat, season);
    const adr = adrOf(h, sat);
    const rooms = totalRooms(h);
    const anc = SERVICE_KEYS.reduce((a, k) => a + (Number(h.services && h.services[k]) || 0) * SERVICES[k].rev, 0);
    const rev = Math.round(rooms * occ * adr * 365 * (1 + anc));
    const st = STAFFING[h.staffing] || STAFFING.standard;
    const staffCost = Math.round(staffCount(h) * t.avgWage * loc.cost * st.wage * 1.25);
    const serviceCost = Math.round(SERVICE_KEYS.reduce((a, k) => a + (Number(h.services && h.services[k]) || 0) * SERVICES[k].cost * loc.cost, 0));
    const upkeep = Math.round(rooms * t.upkeep * loc.cost * (0.7 + clamp(h.condition, 0, 100) / 300) * (1 + (Number(h.age) || 0) / 80));
    const cogs = Math.round(rev * 0.1);
    const prop = propOf(h);
    let propertyCost = 0;
    if (prop) propertyCost = Math.round(prop.value * 0.025 * (1 + (Number(prop.age) || 0) / 100));
    else if (h.propertyId) propertyCost = Math.round((h.buildingValue || 0) * 0.08); // the property was sold: the hotel now leases it
    else propertyCost = Math.round((h.buildingValue || 0) * 0.025 * (1 + (Number(h.age) || 0) / 100));
    const mk = MARKETING[clamp(Number(co && co.marketing) || 0, 0, 3)];
    const marketing = Math.round(rev * mk.rate);
    let exp = staffCost + serviceCost + upkeep + cogs + propertyCost + marketing;
    if (hasExec("cfo")) exp = Math.round(exp * (1 - EXECS.cfo.costCut));
    const profit = rev - exp;
    const investor = prop ? clamp(Number(prop.investor) || 0, 0, 0.9) : clamp(Number(h.investor) || 0, 0, 0.9);
    const opValue = profit > 0 ? Math.round(profit * 9) : Math.round(rev * 0.35);
    return { season, sat, occ, adr, rooms, rev, exp, profit, staffCost, serviceCost, upkeep, cogs, propertyCost, marketing, stars: starsOf(sat, h), investor, opValue, seasonName: seasonLabel(season) };
  }
  const employeesOf = (h) => staffCount(h);
  const hotelValue = (h, y) => statsOf(h, y).opValue;
  const divisionHotels = (brandId) => H().hotels.filter((x) => (x.brandId || "") === brandId);

  function companyValue(y) {
    const h = H();
    let v = 0;
    for (const x of h.hotels) { const s = statsOf(x, y); v += s.opValue * (1 - s.investor) + assetValue(x); }
    for (const f of h.co ? h.co.franchises || [] : []) v += f.units * 250e3;
    if (h.co) v += Math.round(h.co.rep * 400e3);
    v -= loansTotal();
    return Math.round(v);
  }
  const loansTotal = () => { const co = H().co; return co && co.loans ? co.loans.reduce((a, l) => a + Math.max(0, Number(l.balance) || 0), 0) : 0; };
  const franchiseIncome = () => { const co = H().co; return co && co.franchises ? co.franchises.reduce((a, f) => a + f.units * 55000, 0) : 0; };
  const execSalaries = () => { const co = H().co; return co && co.execs ? co.execs.reduce((a, e) => a + e.salary, 0) : 0; };

  // ------------------------------------------------------------------ company
  function foundCompany(name, identity, logo, color) {
    const h = H();
    if (h.co) return h.co;
    const nm = String(name || "").trim().slice(0, 34) || "Grand Horizon Hotels";
    const id = IDENTITIES.find((x) => x[0] === identity) || IDENTITIES[5];
    if (!spend(75000)) { note("Not enough money", "Founding the company costs " + cash(75000) + "."); return null; }
    const y = yearNow();
    h.co = {
      name: nm, logo: logo || "1f3db-fe0f", colorName: "gold", color: "#c9a227", identity: id[0], identityLabel: id[1],
      founded: y, rep: 50, marketing: 1, brands: [{ id: "b1", name: nm, type: id[0], since: y }],
      franchises: [], execs: [], loans: [], awards: [], mods: [], events: [], lastReport: null,
    };
    logLine("Founded " + nm + ".");
    sayIt("I founded my hotel company, " + nm + ".");
    return h.co;
  }
  const brandOf = (co, id) => (co && co.brands ? co.brands.find((b) => b.id === id) || co.brands[0] : null);

  // ------------------------------------------------------------------ hotels: creation, market, connect, build
  function makeHotel(o) {
    o = o || {};
    const type = TYPES[o.type] ? o.type : "budget";
    const city = CITY_BY.has(o.city) ? o.city : "Miami";
    const loc = cityOf(city);
    const total = clamp(round(o.rooms || 60), 8, 900);
    const mix = {};
    for (const k of ROOM_KEYS) mix[k] = Math.round(total * typeOf(type).mix[k]);
    // make sure the room counts add up to the requested total
    let drift = total - ROOM_KEYS.reduce((a, k) => a + mix[k], 0);
    mix[typeOf(type).mix.standard > 0 ? "standard" : "deluxe"] += drift;
    const h = H();
    return fillHotel({
      id: o.id || nid("h"), name: o.name || pick(HOTEL_PRE) + " " + pick(HOTEL_SUF[type]), brandId: o.brandId || (h.co ? h.co.brands[0].id : "b1"),
      type, city, country: loc.country, region: loc.region, mix, art: o.art != null ? o.art : null,
      services: Object.assign({ restaurant: 0, pool: 0, spa: 0, gym: 0, beach: 0, events: 0, kids: 0, transport: 0 }, o.services || {}),
      staffing: o.staffing || "standard", price: o.price || "market", condition: clamp(round(o.condition ?? 82), 10, 100),
      age: round(o.age || 0), since: round(o.since || yearNow()), propertyId: o.propertyId || null, buildingValue: round(o.buildingValue || 0),
      investor: Number(o.investor) || 0, gm: o.gm || pick(EXEC_NAMES), gmGender: o.gmGender || null, gmAge: o.gmAge || null, gmLook: o.gmLook || null,
      occupancy: 0, satisfaction: 0, stars: 0, last: null, mods: [], events: [],
    });
  }

  function listingHotel(y, r) {
    const loc = CITIES[Math.floor(r() * CITIES.length)];
    const type = TYPE_KEYS[Math.floor(r() * TYPE_KEYS.length)];
    const rooms = Math.round((type === "boutique" ? 24 + r() * 46 : type === "luxury" ? 90 + r() * 150 : 60 + r() * 160));
    const prof = r();
    const condition = Math.round(30 + r() * 65), age = Math.round(r() * 35);
    const name = pick(HOTEL_PRE) + " " + pick(HOTEL_SUF[type]);
    const h = makeHotel({
      name, type, city: loc.city, rooms, condition, age, investor: 0, art: 1 + Math.floor(r() * DESIGN_COUNT),
      buildingValue: Math.round(rooms * typeOf(type).fitout * 4.2 * loc.cost * (1 - age * 0.01)),
      services: { restaurant: Math.min(2, Math.floor(r() * 3)), pool: Math.floor(r() * 2), spa: Math.floor(r() * 3), gym: Math.floor(r() * 2), beach: loc.coastal ? Math.floor(r() * 2) : 0, events: Math.floor(r() * 2), kids: type === "family" ? 1 + Math.floor(r() * 2) : Math.floor(r() * 2), transport: Math.floor(r() * 2) },
      staffing: condition < 50 ? "lean" : "standard", price: prof < 0.25 ? "premium" : prof > 0.85 ? "low" : "market",
      since: y - age,
    });
    h.mods = [];
    const y0 = y - 1;
    const s = statsOf(h, y0);
    const problems = [];
    if (condition < 55) problems.push("Needs renovation (" + condition + "/100 condition)");
    if (s.sat < 62) problems.push("Poor guest reviews (" + s.sat + "/100)");
    if (s.profit < 0) problems.push("Losing money (" + money(s.profit) + " a year)");
    if (!problems.length) problems.push("Healthy business");
    const mult = clamp(0.72 + r() * 0.6 - (s.profit < 0 ? 0.08 : 0), 0.6, 1.35);
    const asking = Math.max(400e3, Math.round((s.opValue * (s.profit > 0 ? 1 : 0) + assetValue(h)) * mult));
    h.id = nid("l");
    return fillListing(Object.assign(h, { listed: true, asking, owner: pick(LISTING_OWNERS), motivation: clamp(0.25 + r() * 0.65 - (s.profit < 0 ? 0 : 0.1), 0.15, 0.9), problems, listedYear: y, investigated: false, headline: s, hiddenDebt: s.profit < 0 ? Math.round(asking * 0.08) : 0 }));
  }

  function refreshMarket(y, force) {
    const h = H();
    y = y ?? yearNow();
    if (h.mktYear === y && !force) return h.market;
    const r = rng(hash(h.seed + "|mkt|" + y));
    const keep = h.market.filter((l) => l.listedYear === y - 1 && r() < 0.45);
    const want = 5 + Math.floor(r() * 3);
    while (keep.length < want) keep.push(listingHotel(y, r));
    h.market = keep.slice(0, 8);
    h.mktYear = y;
    return h.market;
  }

  function buyListing(id, price) {
    const h = H(), i = h.market.findIndex((l) => l.id === id);
    if (i < 0) return { ok: false, msg: "Listing not found" };
    if (!h.co) return { ok: false, msg: "Found your hotel company first" };
    const l = h.market[i], cost = Math.round(price ?? l.asking);
    if (!spend(cost)) return { ok: false, msg: "Not enough money" };
    const hotel = makeHotel({ name: l.name, type: l.type, city: l.city, rooms: totalRooms(l), condition: l.condition, age: l.age, since: l.since, buildingValue: l.buildingValue, services: l.services, staffing: l.staffing, price: l.price, gm: l.gm, gmGender: l.gmGender, gmAge: l.gmAge, gmLook: l.gmLook, art: l.art, investor: 0 });
    hotel.mix = Object.assign({}, l.mix);
    hotel.mods = [];
    hotel.last = null;
    h.hotels.push(hotel);
    h.market.splice(i, 1);
    logLine("Bought " + hotel.name + " in " + hotel.city + " for " + money(cost) + ".");
    sayIt("I bought " + hotel.name + " in " + hotel.city + ".");
    return { ok: true, hotel, cost };
  }
  function listingChance(l, off) {
    return clamp(l.motivation + (l.investigated ? 0.12 : 0) + (l.headline.profit < 0 ? 0.1 : 0) - off * 0.022, 0.04, 0.95);
  }
  function offerListing(id, pct) {
    const l = H().market.find((x) => x.id === id);
    if (!l) return { ok: false, msg: "Listing not found" };
    if (!H().co) return { ok: false, msg: "Found your hotel company first" };
    const off = clamp(Math.round(pct), 0, 40), price = Math.round(l.asking * (1 - off / 100));
    if (rnd() < listingChance(l, off)) return buyListing(id, price);
    return { ok: false, msg: "The owner rejected " + money(price) + "." };
  }
  function investigateListing(id) {
    const l = H().market.find((x) => x.id === id);
    if (!l) return false;
    if (l.investigated) return true;
    if (!spend(25000)) { note("Not enough money", "The audit costs " + cash(25000) + "."); return false; }
    l.investigated = true;
    l.headline = statsOf(l, yearNow() - 1);
    return true;
  }

  // Land & Development link: which finished hospitality projects can become hotels
  const LD_MAP = { hotel: ["budget", "business"], boutique: ["boutique"], resort: ["luxury"], beach: ["luxury", "family"], vacation: ["family"] };
  const ldProjects = () => { try { const d = window.FL_LANDDEV && FL_LANDDEV.data && FL_LANDDEV.data(); return d && d.projects ? d.projects : []; } catch { return []; } };
  const connectable = () => ldProjects().filter((p) => p.done && LD_MAP[p.type] && !p.hotelOp && !H().hotels.some((x) => x.propertyId === p.id));
  const buildCut = () => (hasExec("cdo") ? 1 - EXECS.cdo.buildCut : 1);
  const designFee = (type) => round((typeOf(type).buildCost) * 0.04 * buildCut());
  function buildQuote(type, city, art) {
    const loc = cityOf(city);
    const rooms = type === "boutique" ? 34 : type === "luxury" ? 140 : 120;
    const scale = rooms / ({ budget: 144, boutique: 34, business: 134, luxury: 186, family: 152 }[type] || 120);
    const cost = round(typeOf(type).buildCost * scale * (0.55 + loc.cost * 0.45) * buildCut());
    const design = clamp(round(art ?? buildArt[type] ?? 1) || 1, 1, DESIGN_COUNT);
    const fee = design > 12 ? designFee(type) : 0;
    return { rooms, cost, fee, total: cost + fee, design, loc };
  }
  function connectProject(projectId, type) {
    const h = H();
    if (!h.co) return { ok: false, msg: "Found your hotel company first" };
    const p = ldProjects().find((x) => x.id === projectId);
    if (!p || !p.done) return { ok: false, msg: "Building not found" };
    const allowed = LD_MAP[p.type] || [];
    const ty = allowed.includes(type) ? type : allowed[0];
    if (!ty) return { ok: false, msg: "That building is not a hotel type" };
    const rooms = clamp(round(p.units * ({ budget: 1.5, boutique: 0.5, business: 1.1, luxury: 1.0, family: 1.3 }[ty] || 1)), 10, 700);
    const cost = Math.round(rooms * typeOf(ty).fitout * buildCut());
    if (!spend(cost)) return { ok: false, msg: "Not enough money for the fit-out (" + cash(cost) + ")" };
    const hotel = makeHotel({ name: p.name || pick(HOTEL_PRE) + " " + pick(HOTEL_SUF[ty]), type: ty, city: state.city && CITY_BY.has(state.city) ? state.city : "Miami", rooms, propertyId: p.id, buildingValue: Math.round(p.value || 0), condition: Math.round(60 + (p.quality === "luxury" ? 25 : p.quality === "premium" ? 15 : 5)), since: p.finished || yearNow(), investor: Number(p.investor) || 0 });
    p.hotelOp = hotel.id;
    h.hotels.push(hotel);
    logLine("Connected " + hotel.name + " to the hotel company.");
    sayIt("I opened " + hotel.name + " in my new hotel company.");
    return { ok: true, hotel, cost };
  }
  function buildHotel(o) {
    // standalone construction (also the fallback when Land & Development is not loaded): buys the building outright
    o = o || {};
    const h = H();
    if (!h.co) return { ok: false, msg: "Found your hotel company first" };
    const type = TYPES[o.type] ? o.type : "budget";
    const city = CITY_BY.has(o.city) ? o.city : "Miami";
    const loc = cityOf(city);
    const y = yearNow();
    const rooms = clamp(round(o.rooms || (type === "boutique" ? 34 : type === "luxury" ? 140 : 120)), 8, 600);
    const scale = rooms / ({ budget: 144, boutique: 34, business: 134, luxury: 186, family: 152 }[type] || 120);
    const cost = Math.round(typeOf(type).buildCost * scale * (0.55 + loc.cost * 0.45) * buildCut());
    const design = clamp(round(o.art ?? buildArt[type] ?? 1) || 1, 1, DESIGN_COUNT);
    const fee = design > 12 ? designFee(type) : 0;
    const total = cost + fee;
    if (!spend(total)) return { ok: false, msg: "Not enough money (" + cash(total) + " needed)" };
    const hotel = makeHotel({ type, city, rooms, art: design, condition: 92, buildingValue: Math.round(cost * 1.05), since: y, name: o.name || pick(HOTEL_PRE) + " " + pick(HOTEL_SUF[type]) });
    h.hotels.push(hotel);
    logLine("Built " + hotel.name + " in " + hotel.city + (fee ? " with signature design " + design : "") + " for " + money(total) + ".");
    sayIt("I built " + hotel.name + " in " + hotel.city + ".");
    return { ok: true, hotel, cost: total, fee, design };
  }
  // ------------------------------------------------------------------ hotel actions
  function setPrice(hotel, tier) {
    if (!PRICE_TIERS[tier]) return { ok: false, msg: "Unknown rate" };
    hotel.price = tier;
    logLine(hotel.name + ": rates set to " + PRICE_TIERS[tier].name + ".");
    return { ok: true };
  }
  function addService(hotel, key) {
    if (!SERVICES[key]) return { ok: false, msg: "Unknown service" };
    const t = typeOf(hotel.type);
    if (serviceLevels(hotel) >= t.slots) return { ok: false, msg: "This category cannot add more services" };
    if ((hotel.services[key] || 0) >= 3) return { ok: false, msg: "Already at the top level" };
    const cost = round(SERVICES[key].cost * cityOf(hotel.city).cost * buildCut());
    if (!spend(cost)) return { ok: false, msg: "Not enough money (" + cash(cost) + " needed)" };
    hotel.services[key] = (hotel.services[key] || 0) + 1;
    logLine(hotel.name + ": added " + SERVICES[key].name + " (level " + hotel.services[key] + ").");
    return { ok: true, cost };
  }
  function removeService(hotel, key) {
    if (!hotel.services[key]) return { ok: false, msg: "Not offered" };
    hotel.services[key]--;
    return { ok: true };
  }
  function setStaffing(hotel, level) {
    if (!STAFFING[level]) return { ok: false, msg: "Unknown staffing level" };
    hotel.staffing = level;
    logLine(hotel.name + ": staffing set to " + STAFFING[level].name + ".");
    return { ok: true };
  }
  function expandRooms(hotel, tier) {
    if (!ROOM_ADD[tier]) return { ok: false, msg: "Unknown room type" };
    const n = ROOM_ADD[tier];
    const cost = round(n * ROOM_COST[tier] * cityOf(hotel.city).cost * buildCut());
    if (!spend(cost)) return { ok: false, msg: "Not enough money (" + cash(cost) + " needed)" };
    hotel.mix[tier] = (Number(hotel.mix[tier]) || 0) + n;
    if (tier !== "standard") hotel.condition = clamp(hotel.condition + 1, 0, 100);
    logLine(hotel.name + ": built " + n + " more " + ROOM_LABEL[tier] + " rooms.");
    return { ok: true, cost };
  }
  function renovate(hotel) {
    const cost = round((assetValue(hotel) || totalRooms(hotel) * 80000) * 0.1 * buildCut());
    if (!spend(cost)) return { ok: false, msg: "Not enough money (" + cash(cost) + " needed)" };
    hotel.condition = 95;
    addMod(hotel.mods, "sat", 4, yearNow(), 1);
    logLine(hotel.name + " was renovated for " + money(cost) + ".");
    sayIt("I renovated " + hotel.name + ".");
    return { ok: true, cost };
  }
  function changeType(hotel, type) {
    if (!TYPES[type] || type === hotel.type) return { ok: false, msg: "Already that category" };
    const cost = round(totalRooms(hotel) * TYPES[type].fitout * 2.2 * cityOf(hotel.city).cost * buildCut());
    if (!spend(cost)) return { ok: false, msg: "Not enough money (" + cash(cost) + " needed)" };
    const total = totalRooms(hotel), mix = {};
    for (const k of ROOM_KEYS) mix[k] = Math.round(total * TYPES[type].mix[k]);
    mix[TYPES[type].mix.standard > 0 ? "standard" : "deluxe"] += total - ROOM_KEYS.reduce((a, k) => a + mix[k], 0);
    hotel.mix = mix;
    hotel.type = type;
    hotel.condition = clamp(hotel.condition + 3, 0, 100);
    logLine(hotel.name + " became a " + TYPES[type].name + ".");
    return { ok: true, cost };
  }
  function moveBrand(hotel, brandId) {
    const co = H().co;
    if (!co || !co.brands.some((b) => b.id === brandId)) return { ok: false, msg: "Brand not found" };
    hotel.brandId = brandId;
    return { ok: true };
  }
  function sellHotel(hotel, withBuilding) {
    const hotels = H().hotels, i = hotels.indexOf(hotel);
    if (i < 0) return { ok: false, total: 0 };
    const st = statsOf(hotel, yearNow());
    let total = Math.round(st.opValue * 0.92 * (1 - st.investor));
    if (withBuilding) {
      const p = propOf(hotel);
      if (p) {
        try { const d = window.FL_LANDDEV.data(); const pi = d.projects.indexOf(p); if (pi >= 0) d.projects.splice(pi, 1); for (const l of d.loans || []) if (l.property && l.property.id === p.id) l.balance = 0; } catch {}
        total += Math.round(p.value * 0.94);
      } else total += Math.round((hotel.buildingValue || 0) * 0.94);
    } else if (hotel.propertyId) {
      try { const p = propOf(hotel); if (p) delete p.hotelOp; } catch {}
    }
    hotels.splice(i, 1);
    earn(total);
    logLine((withBuilding ? "Sold " : "Sold the operation of ") + hotel.name + " for " + money(total) + ".");
    return { ok: true, total };
  }
  function addBrand(name, type) {
    const co = H().co;
    if (!co) return { ok: false, msg: "Found your hotel company first" };
    if (!spend(40000)) return { ok: false, msg: "Not enough money (" + cash(40000) + " needed)" };
    const b = { id: nid("b"), name: String(name || "").trim().slice(0, 30) || "New Brand", type: TYPES[type] ? type : "mixed", since: yearNow() };
    co.brands.push(b);
    logLine("Created the brand " + b.name + ".");
    return { ok: true, brand: b };
  }
  function sellDivision(brandId) {
    const co = H().co;
    if (!co) return { ok: false, msg: "No company" };
    const b = co.brands.find((x) => x.id === brandId);
    if (!b) return { ok: false, msg: "Brand not found" };
    if (co.brands.length <= 1 || co.brands[0].id === brandId) return { ok: false, msg: "You cannot sell your main brand" };
    let total = 0, n = 0;
    for (const hotel of H().hotels.filter((x) => (x.brandId || "") === brandId).slice()) { const r = sellHotel(hotel, true); if (r.ok) { total += r.total; n++; } }
    co.brands = co.brands.filter((x) => x.id !== brandId);
    co.franchises = (co.franchises || []).filter((f) => f.brandId !== brandId);
    logLine("Sold the " + b.name + " division (" + n + " hotels) for " + money(total) + ".");
    sayIt("I sold my " + b.name + " division.");
    return { ok: true, total, n };
  }
  function renameCompany(name) {
    const co = H().co;
    if (!co) return { ok: false };
    co.name = String(name || "").trim().slice(0, 34) || co.name;
    if (co.brands[0]) co.brands[0].name = co.name;
    return { ok: true };
  }
  function setIdentity(k) { const co = H().co; const id = IDENTITIES.find((x) => x[0] === k); if (!co || !id) return { ok: false }; co.identity = id[0]; co.identityLabel = id[1]; return { ok: true }; }
  function setLogo(k) { const co = H().co; if (!co || !LOGOS.includes(k)) return { ok: false }; co.logo = k; return { ok: true }; }
  function setColor(name) { const co = H().co; const c = COLORS.find((x) => x[0] === name); if (!co || !c) return { ok: false }; co.colorName = c[0]; co.color = c[1]; return { ok: true }; }
  function setMarketing(n) { const co = H().co; if (!co) return { ok: false }; co.marketing = clamp(round(n), 0, 3); return { ok: true }; }

  function hireExec(role) {
    const co = H().co, def = EXECS[role];
    if (!co || !def) return { ok: false };
    if (hasExec(role)) return { ok: false, msg: "Already on the team" };
    if (!co.execs) co.execs = [];
    if (!spend(def.signing)) return { ok: false, msg: "Not enough money (" + cash(def.signing) + " signing bonus needed)" };
    co.execs.push(fillExec({ role, salary: def.salary, name: pick(EXEC_NAMES), since: yearNow(), gender: rnd() < 0.5 ? "f" : "m", age: ri(34, 58) }));
    logLine("Hired a " + def.name + ".");
    return { ok: true };
  }
  function fireExec(role) {
    const co = H().co;
    if (!co || !co.execs) return { ok: false };
    co.execs = co.execs.filter((e) => e.role !== role);
    return { ok: true };
  }
  function launchFranchise(brandId) {
    const co = H().co;
    if (!co) return { ok: false, msg: "Found your hotel company first" };
    const b = brandOf(co, brandId);
    if (!b) return { ok: false, msg: "Brand not found" };
    if (co.franchises.some((f) => f.brandId === b.id)) return { ok: false, msg: b.name + " already has a franchise program" };
    if (!spend(300000)) return { ok: false, msg: "Not enough money (" + cash(300000) + " needed)" };
    co.franchises.push({ id: nid("f"), brandId: b.id, name: b.name + " Franchise", units: 2, since: yearNow() });
    logLine("Launched " + b.name + " Franchise with 2 units.");
    return { ok: true };
  }
  function rivalChance(r, off) {
    const co = H().co, rep = co ? (Number(co.rep) || 0) : 50;
    return clamp(0.62 + (rep - 50) / 300 - off * 0.024, 0.04, 0.94);
  }
  function offerRival(idx, pct) {
    const hd = H(), r = hd.rivals[+idx];
    if (!r) return { ok: false, msg: "Rival not found" };
    if (!hd.co) return { ok: false, msg: "Found your hotel company first" };
    const off = clamp(Math.round(pct), 0, 30);
    const asking = Math.round(r.value * 0.95);
    const price = Math.round(asking * (1 - off / 100));
    if (rnd() < rivalChance(r, off)) return buyRival(+idx, price);
    return { ok: false, msg: "The chain refused " + money(price) + "." };
  }
  function buyRival(idx, priceArg) {
    const hd = H(), r = hd.rivals[idx];
    if (!hd.co) return { ok: false, msg: "Found your hotel company first" };
    if (!r) return { ok: false, msg: "Rival not found" };
    const price = Math.round(Number.isFinite(priceArg) ? priceArg : r.value * 0.95);
    if (!spend(price)) return { ok: false, msg: "Not enough money (" + cash(price) + " needed)" };
    const n = clamp(Math.min(3, r.hotels), 1, 3);
    let added = 0;
    for (let i = 0; i < n; i++) {
      const city = r.markets[i % Math.max(1, r.markets.length)] || pick(CITIES).city;
      if (!CITY_BY.has(city)) continue;
      const type = TYPE_KEYS[(hash(r.id + i) + i) % TYPE_KEYS.length];
      const rooms = type === "boutique" ? 36 : type === "luxury" ? 150 : 120;
      const cost = typeOf(type).buildCost * 0.55;
      const hotel = makeHotel({ type, city, rooms, condition: 78 + (i % 3) * 6, buildingValue: Math.round(cost * (0.9 + 0.06 * i)), since: yearNow() - 8 - i * 3 });
      hd.hotels.push(hotel);
      added++;
    }
    const gain = Math.max(0, r.hotels - added);
    if (gain) hd.co.rep = clamp(hd.co.rep + Math.min(4, gain), 5, 100);
    hd.rivals.splice(idx, 1);
    logLine("Bought " + r.name + " for " + money(price) + ".");
    sayIt("I bought the hotel chain " + r.name + ".");
    return { ok: true, added, cost: price };
  }
  function takeLoan(amount) {
    const co = H().co;
    if (!co) return { ok: false, msg: "Found your hotel company first" };
    const max = Math.max(0, Math.min(50e6, Math.round(companyValue() * 0.5)));
    const n = round(amount);
    if (!(n > 0)) return { ok: false, msg: "Invalid amount" };
    if (n > max) return { ok: false, msg: "The bank can lend up to " + money(max) + "" };
    let rate = 0.065 + (co.rep < 40 ? 0.015 : 0);
    if (hasExec("cfo")) rate -= EXECS.cfo.rateCut;
    rate = clamp(rate, 0.025, 0.12);
    if (!co.loans) co.loans = [];
    co.loans.push({ id: nid("loan"), name: "Hotel loan", principal: n, balance: n, rate, year: yearNow() });
    earn(n);
    logLine("Took a hotel loan of " + money(n) + " at " + (rate * 100).toFixed(1) + "%.");
    return { ok: true, loan: co.loans[co.loans.length - 1] };
  }
  function repayLoan(id, amount) {
    const co = H().co;
    if (!co || !co.loans) return { ok: false };
    const l = co.loans.find((x) => x.id === id);
    if (!l) return { ok: false, msg: "Loan not found" };
    const pay = Math.min(l.balance, round(amount || l.balance));
    if (!(pay > 0)) return { ok: false };
    if (!spend(pay)) return { ok: false, msg: "Not enough money" };
    l.balance -= pay;
    if (l.balance <= 1) co.loans = co.loans.filter((x) => x !== l);
    logLine("Repaid " + money(pay) + " of the hotel loan.");
    return { ok: true, paid: pay };
  }

  // ------------------------------------------------------------------ awards
  function lastWinner(key, y) {
    const co = H().co;
    if (!co || !co.awards) return null;
    const a = co.awards.find((x) => x.year === y - 1 && x.key === key);
    return a ? a.hotelId : null;
  }
  function giveAward(key, hotel, y, repGain, demand) {
    const co = H().co;
    if (!co) return;
    if (hotel && lastWinner(key, y) === hotel.id) return;
    co.awards.unshift({ year: y, key, name: AWARD_DEFS[key], hotelId: hotel ? hotel.id : null, hotelName: hotel ? hotel.name : co.name });
    if (co.awards.length > 40) co.awards.length = 40;
    co.rep = clamp(co.rep + repGain, 5, 100);
    if (hotel && demand) addMod(hotel.mods, "demand", demand, y, 1);
    logLine("Won " + AWARD_DEFS[key] + (hotel ? " with " + hotel.name : "") + ".");
  }
  function yearlyAwards(y) {
    const co = H().co, hotels = H().hotels.filter((x) => x.last);
    if (!co || !hotels.length) return [];
    const won = [];
    const best = (list) => list.slice().sort((a, b) => (b.last.profit - a.last.profit))[0];
    const byK = (key) => hotels.filter((x) => x.type === key);
    // five stars
    const fives = hotels.filter((x) => x.last.stars >= 5);
    if (fives.length) { const w = best(fives); giveAward("five_star", w, y, 1, 0.03); won.push("five_star:" + w.id); }
    // hotel of the year
    const hoy = hotels.filter((x) => x.last.sat >= 88 && x.last.stars >= 4.5);
    if (hoy.length) { const w = best(hoy); giveAward("hotel_of_year", w, y, 6, 0.1); won.push("hotel_of_year:" + w.id); }
    const lux = byK("luxury").filter((x) => x.last.sat >= 85 && x.last.stars >= 4.5);
    if (lux.length) { const w = best(lux); giveAward("best_luxury", w, y, 5, 0.06); won.push("best_luxury:" + w.id); }
    const bout = byK("boutique").filter((x) => x.last.sat >= 85 && x.last.stars >= 4.5);
    if (bout.length) { const w = best(bout); giveAward("best_boutique", w, y, 5, 0.06); won.push("best_boutique:" + w.id); }
    const fam = byK("family").filter((x) => x.last.sat >= 85 && x.last.stars >= 4.5);
    if (fam.length) { const w = best(fam); giveAward("best_family", w, y, 5, 0.06); won.push("best_family:" + w.id); }
    if (co.rep >= 78 && hotels.length >= 5) { giveAward("leading_brand", null, y, 8, 0); for (const x of hotels) addMod(x.mods, "demand", 0.04, y, 1); won.push("leading_brand"); }
    return won;
  }

  // ------------------------------------------------------------------ yearly events
  const EVENTS = [
    {
      id: "influencer",
      fit: () => { const hd = H(); return hd.hotels.filter((x) => x.last && x.last.sat >= 62).sort((a, b) => b.last.sat - a.last.sat)[0] || null; },
      card: (hot, y) => ({
        tag: "Hotel & Resort Empire", iconSrc: ico("1f4e3"), title: "The influencer wants a free stay",
        lead: "A travel influencer with a big following wants to stay at " + hot.name + ", " + hot.city + ", for free.",
        rows: [["Hotel", hot.name], ["Guest satisfaction", hot.last.sat + "/100"], ["Average room rate", cash(hot.last.adr)]],
        choices: [
          ["Host them free", () => { spend(hot.last.adr * 3); addMod(hot.mods, "demand", 0.18, y, 1); H().co.rep = clamp(H().co.rep + 2, 5, 100); logLine("Hosted an influencer at " + hot.name + "."); }],
          ["Charge the normal rate", () => { addMod(hot.mods, "demand", 0.06, y, 1); H().co.rep = clamp(H().co.rep + 1, 5, 100); logLine("An influencer paid for a stay at " + hot.name + "."); }],
          ["Decline", () => {}],
        ],
      }),
    },
    {
      id: "corporate",
      fit: () => { const hd = H(); return hd.hotels.filter((x) => x.last && x.last.rooms >= 60).sort((a, b) => (b.type === "business" ? 1 : 0) - (a.type === "business" ? 1 : 0))[0] || null; },
      card: (hot, y) => ({
        tag: "Hotel & Resort Empire", iconSrc: ico("1f4bc"), title: "A congress wants 80 rooms",
        lead: "A business group wants 80 rooms at " + hot.name + " for a four-day congress.",
        rows: [["Rooms requested", "80"], ["Average room rate", cash(hot.last.adr)], ["Estimated booking", cash(hot.last.adr * 80 * 4)]],
        choices: [
          ["Accept the group", () => { earn(hot.last.adr * 80 * 4); addMod(hot.mods, "demand", 0.05, y, 1); logLine("Hosted a congress at " + hot.name + "."); }],
          ["Ask 10% more", () => { if (chance(0.45)) { earn(round(hot.last.adr * 80 * 4 * 1.1)); H().co.rep = clamp(H().co.rep + 1, 5, 100); logLine("Signed the congress at " + hot.name + " for 10% more."); } else note("They said no", "The group chose another hotel."); }],
          ["Decline", () => {}],
        ],
      }),
    },
    {
      id: "pricewar",
      fit: () => H().hotels.filter((x) => x.last && rivalsIn(x.city) > 0)[0] || null,
      card: (hot) => ({
        tag: "Hotel & Resort Empire", iconSrc: ico("1f525"), title: "Price war in " + hot.city,
        lead: "A rival chain opened next to " + hot.name + " and cut its rates.",
        rows: [["Your hotel", hot.name], ["Occupancy", Math.round(hot.last.occ * 100) + "%"], ["Rivals in the city", String(rivalsIn(hot.city))]],
        choices: [
          ["Match their prices", () => { addMod(hot.mods, "demand", 0.08, y, 1); H().co.rep = clamp(H().co.rep - 1, 5, 100); logLine("Price war matched at " + hot.name + "."); }],
          ["Improve service instead", () => { if (spend(250000)) { addMod(hot.mods, "sat", 5, y, 1); addMod(hot.mods, "demand", 0.05, y, 1); logLine("Answered the price war with better service at " + hot.name + "."); } else note("Not enough money", "The service upgrade costs " + cash(250000) + "."); }],
          ["Hold the line", () => {}],
        ],
      }),
    },
    {
      id: "complaints",
      fit: () => { const hd = H(); return hd.hotels.filter((x) => x.last && (x.last.sat <= 70 || x.last.occ < 0.5))[0] || null; },
      card: (hot, y) => ({
        tag: "Hotel & Resort Empire", iconSrc: ico("26a0-fe0f"), title: "Guests complain about the service",
        lead: "Reviews at " + hot.name + " are getting worse.",
        rows: [["Guest satisfaction", hot.last.sat + "/100"], ["Staffing", STAFFING[hot.staffing].name], ["Condition", hot.condition + "/100"]],
        choices: [
          ["Invest in training", () => { if (spend(150000)) { addMod(hot.mods, "sat", 6, y, 1); logLine("Paid for staff training at " + hot.name + "."); } else note("Not enough money", "Training costs " + cash(150000) + "."); }],
          ["Discount the rooms", () => { addMod(hot.mods, "demand", 0.08, y, 1); addMod(hot.mods, "sat", -1, y, 1); logLine("Cut rates at " + hot.name + " to answer complaints."); }],
          ["Ignore it", () => { H().co.rep = clamp(H().co.rep - 3, 5, 100); addMod(hot.mods, "sat", -4, y, 1); }],
        ],
      }),
    },
    {
      id: "private",
      fit: () => { const hd = H(); return hd.hotels.filter((x) => x.last)[0] || null; },
      card: (hot, y) => ({
        tag: "Hotel & Resort Empire", iconSrc: ico("1f3ad"), title: "A private event wants your venue",
        lead: "A company wants to rent the facilities of " + hot.name + " for a private event.",
        rows: [["Hotel", hot.name], ["Estimate", cash(hot.last.adr * 40)]],
        choices: [
          ["Accept the booking", () => { earn(hot.last.adr * 40); addMod(hot.mods, "sat", 2, y, 1); logLine("Hosted a private event at " + hot.name + "."); }],
          ["Offer a premium package", () => { earn(round(hot.last.adr * 70)); addMod(hot.mods, "sat", -1, y, 1); logLine("Hosted a premium private event at " + hot.name + "."); }],
          ["Decline", () => {}],
        ],
      }),
    },
    {
      id: "losing",
      fit: () => H().hotels.filter((x) => x.last && x.last.profit < 0)[0] || null,
      card: (hot) => ({
        tag: "Hotel & Resort Empire", iconSrc: ico("1f4c9"), title: hot.name + " is losing money",
        lead: "You need to decide what to do with " + hot.name + ".",
        rows: [["Annual result", money(hot.last.profit)], ["Occupancy", Math.round(hot.last.occ * 100) + "%"], ["Condition", hot.condition + "/100"]],
        choices: [
          ["Renovate it", () => { const r = renovate(hot); if (!r.ok) note("Not enough money", r.msg); }],
          ["Change its category", () => { const alt = TYPE_KEYS.filter((k) => k !== hot.type)[0]; const t = alt === "budget" ? "business" : "boutique"; const r = changeType(hot, t); if (!r.ok) note("Cannot convert", r.msg); }],
          ["Sell it", () => { const r = sellHotel(hot, true); note("Sold", hot.name + " was sold for " + money(r.total) + "."); }],
          ["Keep going", () => {}],
        ],
      }),
    },
    {
      id: "celebrity",
      fit: () => H().hotels.filter((x) => x.last && x.type === "luxury" && (x.mix.villas || 0) > 0)[0] || null,
      card: (hot, y) => ({
        tag: "Hotel & Resort Empire", iconSrc: ico("2728"), title: "A celebrity wants a private villa",
        lead: "A celebrity wants to book a private villa at " + hot.name + " for a holiday.",
        rows: [["Villas", String(hot.mix.villas || 0)], ["Average room rate", cash(hot.last.adr)]],
        choices: [
          ["Accept the booking", () => { earn(hot.last.adr * 7); H().co.rep = clamp(H().co.rep + 2, 5, 100); addMod(hot.mods, "demand", 0.06, y, 1); logLine("Hosted a celebrity at " + hot.name + "."); }],
          ["Offer a private floor discount", () => { earn(round(hot.last.adr * 5)); addMod(hot.mods, "demand", 0.1, y, 1); addMod(hot.mods, "sat", 2, y, 1); }],
          ["Decline", () => {}],
        ],
      }),
    },
    {
      id: "magazine",
      fit: () => { const co = H().co; return co && co.rep >= 55 ? co : null; },
      card: (co, y) => ({
        tag: "Hotel & Resort Empire", iconSrc: ico("1f4c5"), title: "A travel magazine offers a ranking feature",
        lead: "An international magazine offers " + co.name + " a place in its hotel ranking.",
        rows: [["Company reputation", Math.round(co.rep) + "/100"], ["Hotels", String(H().hotels.length)]],
        choices: [
          ["Pay for the feature", () => { if (spend(250000)) { co.rep = clamp(co.rep + 5, 5, 100); addMod(co.mods, "demand", 0.06, y, 1); logLine("Paid for a magazine feature."); } else note("Not enough money", "The feature costs " + cash(250000) + "."); }],
          ["Invite an inspection", () => { const hd = H().hotels.filter((x) => x.last); const avg = hd.length ? hd.reduce((a, x) => a + x.last.sat, 0) / hd.length : 0; if (avg >= 78) { co.rep = clamp(co.rep + 4, 5, 100); logLine("Passed the magazine inspection."); } else { co.rep = clamp(co.rep - 2, 5, 100); logLine("The magazine inspection went badly."); } }],
          ["Decline", () => {}],
        ],
      }),
    },
  ];
  function fireEvent(def, target, quiet) {
    const y = yearNow(), co = H().co;
    if (!def || !target) return null;
    const card = def.card(target, y);
    if (quiet || typeof jCard !== "function") return card;
    try { jCard(Object.assign({ close: null }, card)); } catch (e) { console.warn("[hotel-empire] event card", e); }
    return card;
  }
  function maybeEvent(y) {
    const elig = EVENTS.filter((d) => { try { return !!d.fit(); } catch { return false; } });
    if (!elig.length || !chance(0.7)) return null;
    const def = pick(elig), target = def.fit();
    if (H().co) H().co.events.unshift({ year: y, id: def.id, target: target && target.name ? target.name : "company" });
    if (H().co && H().co.events.length > 30) H().co.events.length = 30;
    return def;
  }

  // ------------------------------------------------------------------ yearly tick
  let eventsOn = true;
  function tick(force) {
    if (!enabled()) return;
    const hd = H(), y = yearNow();
    if (hd.lastYear === y && !force) return;
    hd.lastYear = y;
    if (!hd.rivals.length) hd.rivals = genRivals();
    refreshMarket(y);
    const co = hd.co;
    // rivals grow, enter markets and buy listings before you can
    for (const r of hd.rivals) {
      r.hotels = Math.max(1, r.hotels + (chance(0.55) ? ri(1, 2) : -1));
      r.value = Math.round(r.hotels * (6e6 + r.rep * 140000));
      if (hd.hotels.length && chance(0.25)) {
        const c = pick(hd.hotels).city;
        if (!r.markets.includes(c)) { r.markets.push(c); logLine(r.name + " opened hotels in " + c + "."); }
      }
      if (hd.market.length && chance(0.25)) {
        const l = pick(hd.market);
        hd.market = hd.market.filter((x) => x !== l);
        logLine(r.name + " bought " + l.name + " in " + l.city + ".");
      }
    }
    if (!co) return;
    pruneMods(co.mods, y);
    let rev = 0, exp = 0, profit = 0, paid = 0, occSum = 0, satSum = 0;
    for (const hot of hd.hotels) {
      pruneMods(hot.mods, y);
      const s = statsOf(hot, y);
      hot.occupancy = s.occ; hot.satisfaction = s.sat; hot.stars = s.stars;
      hot.last = { year: y, rev: s.rev, exp: s.exp, profit: s.profit, occ: s.occ, sat: s.sat, adr: s.adr, stars: s.stars, season: s.seasonName, seasonF: s.season };
      hot.events = hot.events || [];
      if (hot.events.length > 20) hot.events.length = 20;
      rev += s.rev; exp += s.exp; profit += s.profit;
      paid += Math.round(s.profit * (1 - s.investor));
      occSum += s.occ; satSum += s.sat;
      const prop = propOf(hot);
      if (prop) prop.hotelOp = hot.id;
      hot.condition = clamp(round(hot.condition - (2 + (Number(hot.age) || 0) / 25)), 15, 100);
      hot.age = (Number(hot.age) || 0) + 1;
    }
    // franchises grow slowly; bad reputation slows them
    for (const f of co.franchises || []) {
      const grow = co.rep >= 55 ? ri(0, 2) : ri(0, 1);
      f.units = Math.min(60, f.units + grow);
    }
    const frIn = franchiseIncome();
    const execs = execSalaries();
    let loanPaid = 0;
    for (const l of co.loans || []) {
      if (l.balance <= 0) continue;
      const due = Math.round(l.balance * l.rate + l.balance / 10);
      if ((Number(state.money) || 0) >= due) { loanPaid += due; l.balance = Math.max(0, l.balance - due); } else { l.balance += Math.round(due * 0.4); logLine("Missed a hotel loan payment: " + money(due) + " added to the debt."); }
    }
    co.loans = (co.loans || []).filter((l) => l.balance > 1);
    const net = paid + frIn - execs - loanPaid;
    state.money = (Number(state.money) || 0) + net;
    refresh();
    const nHot = hd.hotels.length;
    const avgOcc = nHot ? occSum / nHot : 0, avgSat = nHot ? satSum / nHot : 60;
    const mk = MARKETING[clamp(Number(co.marketing) || 0, 0, 3)];
    co.rep = clamp(co.rep + (avgSat - 62) / 8 + mk.rep + (hasExec("cbo") ? EXECS.cbo.rep : 0), 5, 100);
    const awards = nHot ? yearlyAwards(y) : [];
    co.lastReport = { year: y, rev, exp, profit, paid, execs, franchise: frIn, loans: loanPaid, net, occ: avgOcc, sat: avgSat, hotels: nHot, awards, events: [] };
    if (nHot) logLine("Hotels: " + money(rev) + " revenue, " + money(profit) + " operating profit, " + money(net) + " to my account this year.");
    let def = null;
    if (eventsOn && nHot) { def = maybeEvent(y); if (def && co.events[0]) def.lastTargetName = co.events[0].target; }
    if (nHot) {
      const msg = "Revenue " + money(rev) + " · expenses " + money(exp) + " · operating profit " + money(profit) + (frIn ? " · franchises " + money(frIn) : "") + (execs ? " · executives -" + money(execs) : "") + (loanPaid ? " · loans -" + money(loanPaid) : "") + ". Net to your account: " + money(net) + "." + (co.rep >= 60 ? " Reputation " + Math.round(co.rep) + "/100." : "");
      note("Hotel & Resort Empire", msg);
    }
    if (def) {
      const target = def.fit();
      if (target) later(() => fireEvent(def, target, false));
    }
    return co.lastReport;
  }

  // ------------------------------------------------------------------ UI helpers
  const TABS = [["overview", "Overview", "1f4ca"], ["hotels", "My Hotels", "1f3db-fe0f"], ["ops", "Operations", "1f510"], ["brand", "Brand", "1f3a8"], ["expand", "Expansion", "1f680"], ["fin", "Finances", "1f4b8"]];
  let curTab = "overview", buildCity = null, fromCareer = false;
  const buildArt = { budget: 1, boutique: 1, business: 1, family: 1, luxury: 1 }; // chosen building design per category
  const goBusiness = () => { try { if (typeof openBusiness === "function") return openBusiness(); } catch {} try { screen.classList.remove("open"); } catch {} };
  const goCareer = () => { try { if (typeof openOccupation === "function") return openOccupation(); } catch {} goBusiness(); };
  const backFromHub = () => (fromCareer ? goCareer() : goBusiness());
  function openScreen(title, backFn, html) {
    if (typeof sList === "undefined" || typeof screen === "undefined") return false;
    try {
      if (typeof sTitle !== "undefined") sTitle.textContent = title;
      if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
      if (typeof sBack !== "undefined") { sBack.innerHTML = backIco(); sBack.onclick = backFn; }
      sList.innerHTML = html;
      sList.scrollTop = 0;
      screen.classList.add("open");
    } catch (e) { console.warn("[hotel-empire] screen", e); return false; }
    return true;
  }
  const rowA = (act, code, title, sub, id, x) => `<div class="row" data-ha="${act}"${id ? ` data-hi="${esc(id)}"` : ""}${x ? ` data-hx="${esc(x)}"` : ""}><img src="${ico(code)}" alt=""><div class="t"><b>${esc(title)}</b><span>${sub || ""}</span></div>${chev()}</div>`;
  const infoRow = (code, title, sub) => `<div class="row sm" style="cursor:default"><img src="${ico(code)}" alt=""><div class="t"><b style="font-weight:600">${esc(title)}</b><span>${sub || ""}</span></div></div>`;
  const sec = (t) => `<div class="sec">${t}</div>`;
  const foot = (t) => `<div class="mm-foot" style="padding:10px 14px;text-align:left">${t}</div>`;
  const tabsHTML = (active) => `<div class="ht-tabs" role="tablist">` + TABS.map(([k, n, ic]) => `<button type="button" role="tab" aria-selected="${k === active ? "true" : "false"}" class="ht-tab${k === active ? " on" : ""}" data-ha="tab:${k}"><img src="${ico(ic)}" alt=""><span>${esc(n)}</span></button>`).join("") + `</div>`;
  // theme-aware styles: tabs and rival faces follow the active phone theme (light, dark, gold, luxury, alt themes)
  const CSS = `
.ht-tabs{display:flex;gap:2px;padding:0 8px;overflow-x:auto;scrollbar-width:none;border-bottom:1px solid rgba(120,130,145,.35)}
.ht-tabs::-webkit-scrollbar{display:none}
.ht-tabs button{flex:1 0 auto;display:flex;align-items:center;justify-content:center;gap:5px;min-height:44px;padding:8px 10px 7px;margin:0;border:0;border-bottom:3px solid transparent;background:transparent;color:#075493;font:inherit;font-size:12.5px;font-weight:800;line-height:1.1;white-space:nowrap;cursor:pointer;touch-action:manipulation}
.ht-tabs button img{width:16px;height:16px;margin:0;flex:none}
.ht-tabs button.on{color:#00569d;border-bottom-color:#00569d;background:rgba(7,84,147,.08)}
.phone.dark .ht-tabs{border-bottom-color:#3b3f46}
.phone.dark .ht-tabs button{color:#cfd3d8}
.phone.dark .ht-tabs button.on{color:#27c3d1;border-bottom-color:#27c3d1;background:rgba(39,195,209,.1)}
.phone.gold .ht-tabs{border-bottom-color:#d9c38a}
.phone.gold .ht-tabs button{color:#6b4a1a}
.phone.gold .ht-tabs button.on{color:#8a5a12;border-bottom-color:#b7914a;background:rgba(183,145,74,.12)}
.phone.luxury .ht-tabs{border-bottom-color:#3a3220}
.phone.luxury .ht-tabs button{color:#d6c9a4}
.phone.luxury .ht-tabs button.on{color:#d4af37;border-bottom-color:#d4af37;background:rgba(212,175,55,.08)}
.phone.theme-alt .ht-tabs{border-bottom-color:var(--t-line)}
.phone.theme-alt .ht-tabs button{color:var(--t-text)}
.phone.theme-alt .ht-tabs button.on{color:var(--t-pri);border-bottom-color:var(--t-pri);background:transparent}
.row canvas.face.ht-face-lg{width:58px;height:58px;margin-right:14px}
.row i.face[data-hface]{display:inline-block;width:38px;height:38px;flex:none;margin-right:15px;border-radius:50%;background:rgba(127,140,155,.2)}
.row i.face[data-hface].ht-face-lg{width:58px;height:58px;margin-right:14px}
.row img.ht-thumb{width:76px;height:48px;flex:none;margin-right:12px;object-fit:contain;background:rgba(127,140,155,.12);border-radius:8px;padding:2px;box-sizing:border-box}
.row img.ht-trophy{width:44px;height:44px;flex:none;margin-right:12px;object-fit:contain}
.ht-hero{display:block;margin:6px 10px 10px;padding:4px 6px;border-radius:14px;background:linear-gradient(180deg,#eef3f8,#dde6ef);border:1px solid rgba(120,130,145,.3)}
.ht-hero img{display:block;width:100%;height:auto;max-height:190px;object-fit:contain}
.phone.dark .ht-hero{background:linear-gradient(180deg,#232830,#171a1f);border-color:#3b3f46}
.phone.gold .ht-hero{background:linear-gradient(180deg,#fbf4df,#efe2c0);border-color:#d9c38a}
.phone.luxury .ht-hero{background:linear-gradient(180deg,#1f1b12,#14110b);border-color:#3a3220}
.phone.theme-alt .ht-hero{background:var(--t-sec);border-color:var(--t-line)}
.jcw .ht-hero{margin:2px 0 8px;max-width:280px;margin-left:auto;margin-right:auto}
`;
  function ensureCSS() {
    try {
      if (document.getElementById("flHotelCss")) return;
      const st = document.createElement("style");
      st.id = "flHotelCss";
      st.textContent = CSS;
      document.head.appendChild(st);
    } catch (e) { console.warn("[hotel-empire] css", e); }
  }
  ensureCSS();
  // a face slot is an <i class="face" data-hface="kind:id">; paintFaces() swaps it for the real game face (npcFace canvas)
  const faceTag = (key, cls) => `<i class="face${cls ? " " + cls : ""}" data-hface="${esc(key)}"></i>`;
  const artImg = (type, n, cls) => `<img class="${cls || "ht-thumb"}" src="${artSrc(type, n)}" alt="">`;
  const rivalRow = (r, idx) => `<div class="row" data-ha="rival" data-hi="${idx}">${faceTag("rival:" + r.id)}<div class="t"><b>${esc(r.name)}</b><span>CEO ${esc(r.ceo)} · Rep ${Math.round(r.rep)} · ${r.hotels} hotels · ${money(r.value)} · ${esc(r.strategy)}</span></div>${chev()}</div>`;
  function personFor(key) {
    key = String(key || "");
    if (key === "me") return { look: state.look, g: typeof PG === "function" ? PG() : state.gender || "m", age: Number(state.age) || 25, mood: "happy" };
    if (key.indexOf("rival:") === 0) {
      const r = H().rivals.find((x) => x.id === key.slice(6));
      if (!r) return null;
      fillRival(r);
      return { look: r.ceoLook, g: r.ceoGender, age: r.ceoAge, mood: "happy" };
    }
    if (key.indexOf("exec:") === 0) {
      const co = H().co, role = key.slice(5);
      const e = co && co.execs ? co.execs.find((x) => x.role === role) : null;
      if (!e) return null;
      fillExec(e);
      return { look: e.look, g: e.gender, age: e.age, mood: "happy" };
    }
    if (key.indexOf("gm:") === 0) {
      const h = hotelById(key.slice(3));
      if (!h) return null;
      fillHotel(h);
      return { look: h.gmLook, g: h.gmGender, age: h.gmAge, mood: "happy" };
    }
    if (key.indexOf("owner:") === 0) {
      const l = H().market.find((x) => x.id === key.slice(6));
      if (!l) return null;
      fillListing(l);
      return l.ownerLook ? { look: l.ownerLook, g: l.ownerGender, age: l.ownerAge, mood: "happy" } : null;
    }
    return null;
  }
  function paintFaces() {
    try {
      if (typeof sList === "undefined" || !sList || typeof sList.querySelectorAll !== "function") return;
      const slots = sList.querySelectorAll("i.face[data-hface]");
      if (!slots.length) return;
      const can = typeof npcFace === "function";
      slots.forEach((el) => {
        const p = can ? personFor(el.getAttribute("data-hface")) : null;
        if (!p || !p.look) { el.remove(); return; }
        try {
          const extra = (el.getAttribute("class") || "").split(/\s+/).filter((c) => c && c !== "face").join(" ");
          const cv = npcFace(p.look, p.g, p.age, p.mood || "happy", extra ? "face " + extra : "face");
          el.replaceWith(cv);
        } catch (e) { el.remove(); }
      });
    } catch (e) { /* faces are optional */ }
  }
  function bindUI() {
    try {
      if (typeof sList === "undefined" || !sList || typeof sList.querySelectorAll !== "function") return;
      sList.querySelectorAll("[data-ha]").forEach((el) => {
        el.onclick = () => { try { if (typeof play === "function") play("choice"); } catch {} onUI(el.getAttribute("data-ha"), el.getAttribute("data-hi"), el.getAttribute("data-hx")); };
      });
      paintFaces();
    } catch (e) { console.warn("[hotel-empire] bind", e); }
  }
  function promptText(title, value, onOk) {
    try {
      const w = document.createElement("div");
      w.className = "ios-wrap";
      w.innerHTML = `<div class="ios-box"><h4>${esc(title)}</h4><input type="text" maxlength="34" value="${esc(value || "")}" autocomplete="off"><button data-y="1">Save</button><button data-y="0"><b>Cancel</b></button></div>`;
      const inp = w.querySelector("input");
      w.querySelectorAll("button").forEach((b) => {
        b.onclick = () => { const ok = b.dataset.y === "1", v = ok ? inp.value.trim() : ""; w.remove(); if (ok) onOk(v); };
      });
      const host = document.querySelector(".phone") || document.body;
      host.appendChild(w);
      setTimeout(() => { try { inp.focus(); inp.select(); } catch {} }, 60);
    } catch (e) { console.warn("[hotel-empire] prompt", e); }
  }
  const jc = (o) => { try { if (typeof jCard === "function") return jCard(Object.assign({ close: null }, o)); } catch (e) { console.warn("[hotel-empire] card", e); } };

  function promptFound() {
    promptText("Hotel company name", "Grand Horizon Hotels", (v) => {
      jc({
        tag: "Hotel & Resort Empire", iconSrc: ico("1f510"), title: "Choose your identity",
        lead: "How should " + esc(v || "your company") + " be known? The identity gives a small bonus to matching hotels and costs " + cash(75000) + " to set up.",
        choices: IDENTITIES.map(([k, n]) => [n, () => { const co = foundCompany(v, k); if (co) { note("Company founded", co.name + " is ready. Buy a hotel or build one to start."); render("overview"); } else note("Not enough money", "Founding the company costs " + cash(75000) + "."); }]),
      });
    });
  }

  // ------------------------------------------------------------------ hub (6 tabs)
  function render(tab) {
    const id = TABS.some((t) => t[0] === tab) ? tab : curTab;
    curTab = id;
    const hd = H();
    let body = "";
    if (!enabled()) {
      body = sec("Hotel & Resort Empire") + infoRow("1f3db-fe0f", "Closed for this life", "Hotel & Resort Empire opens at 18, from 1970 on.");
    } else {
      if (id === "overview") body = bodyOverview();
      else if (id === "hotels") body = bodyHotels();
      else if (id === "ops") body = bodyOps();
      else if (id === "brand") body = bodyBrand();
      else if (id === "expand") body = bodyExpand();
      else if (id === "fin") body = bodyFin();
      body = tabsHTML(id) + body;
    }
    openScreen("HOTEL & RESORT EMPIRE", backFromHub, body);
    bindUI();
    return body;
  }

  // ------------------------------------------------------------------ dispatcher
  function onUI(act, id, x) {
    if (!act) return;
    if (act.indexOf("tab:") === 0) return render(act.slice(4));
    if (act.indexOf("l:") === 0) return screenListing(act.slice(2));
    if (act.indexOf("hy:") === 0) { const a2 = act.slice(3); if (a2 === "open") { fromCareer = false; return render(curTab || "overview"); } if (a2 === "market") { fromCareer = false; return screenMarket(); } if (a2 === "found") { fromCareer = false; return promptFound(); } }
    const go = (t) => { render(t); };
    switch (act) {
      case "found": return promptFound();
      case "market": return screenMarket();
      case "hotel": return screenHotel(id);
      case "price": return cardPrice(id);
      case "staff": return cardStaff(id);
      case "services": return screenServices(id);
      case "rooms": return screenRooms(id);
      case "reno": return cardReno(id);
      case "type": return cardType(id);
      case "brand": return cardBrand(id);
      case "sell": return cardSell(id);
      case "svc": { const r = addService(hotelById(id), x); if (!r.ok) note("Cannot add", r.msg); return screenServices(id); }
      case "svcr": { removeService(hotelById(id), x); return screenServices(id); }
      case "expand": { const r = expandRooms(hotelById(id), x); if (!r.ok) note("Not enough money", r.msg); return screenRooms(id); }
      case "invest": { if (investigateListing(id)) return screenListing(id); return; }
      case "offer": return cardOffer(id);
      case "offx": { const [lid, pct] = String(x).split("|"); const r = offerListing(lid, +pct); if (r.ok) { note("Offer accepted", "You bought " + r.hotel.name + " for " + money(r.cost) + "."); return screenHotel(r.hotel.id); } note("Offer rejected", r.msg || "The owner said no."); return screenListing(lid); }
      case "buy": { const r = buyListing(id); if (r.ok) { note("Bought", r.hotel.name + " is yours for " + money(r.cost) + "."); return screenHotel(r.hotel.id); } note("Cannot buy", r.msg); return screenListing(id); }
      case "connect": return screenConnect();
      case "cproj": return cardConnect(id);
      case "cpty": return doConnect(x);
      case "build": return screenBuild();
      case "citypick": return screenCityPick();
      case "cityset": buildCity = id; return screenBuild();
      case "btype": return cardBuild(id || x);
      case "design": { const h = hotelById(id); return h ? screenDesigns(h.type, h.id) : render("hotels"); }
      case "pickart": { const t = TYPES[id] ? id : "budget"; buildArt[t] = clamp(round(x) || 1, 1, DESIGN_COUNT); return cardBuild(t); }
      case "hotart": {
        const h = hotelById(id);
        if (!h) return render("hotels");
        const n = clamp(round(x) || 1, 1, DESIGN_COUNT);
        if (n === (h.art || 1)) return screenHotel(h.id);
        const fee = n > 12 ? designFee(h.type) : 0;
        if (!spend(fee)) { note("Not enough money", "The redesign costs " + cash(fee) + "."); return screenHotel(h.id); }
        h.art = n;
        logLine(h.name + " changed to building design #" + n + ".");
        return screenHotel(h.id);
      }
      case "rivals": return screenRivals();
      case "rival": return screenRival(id);
      case "buyrcard": return cardRival(id);
      case "buyrival": { const r = buyRival(+id); if (r.ok) { note("Chain acquired", "You added " + r.added + " hotels for " + money(r.cost) + "."); return render("hotels"); } note("Cannot buy", r.msg); return screenRival(id); }
      case "offrival": { const [ri, pct] = String(x).split("|"); const r = offerRival(+ri, +pct); if (r.ok) { note("Chain acquired", "You added " + r.added + " hotels for " + money(r.cost) + "."); return render("hotels"); } note("Offer rejected", r.msg || "The chain said no."); return screenRival(ri); }
      case "franchise": return screenFranchise();
      case "launchfr": { const r = launchFranchise(id); if (!r.ok) note("Cannot launch", r.msg); return screenFranchise(); }
      case "execs": return screenExecs();
      case "hire": { const r = hireExec(id); if (!r.ok) note("Cannot hire", r.msg); return screenExecs(); }
      case "fire": { fireExec(id); return screenExecs(); }
      case "rename": return promptText("Company name", H().co ? H().co.name : "", (v) => { renameCompany(v); render("brand"); });
      case "logo": return cardLogo();
      case "logox": { setLogo(id); return cardLogo(); }
      case "color": return cardColor();
      case "colorx": { setColor(id); return cardColor(); }
      case "identity": return cardIdentity();
      case "idxx": { setIdentity(id); H().co.brands[0].type = id; return cardIdentity(); }
      case "mk": { const co = H().co; if (co) setMarketing(((Number(co.marketing) || 0) + 1) % 4); return render(curTab === "ops" ? "ops" : curTab); }
      case "mkx": { setMarketing(+id); return render(curTab); }
      case "addbrand": return promptText("New brand name", "", (v) => { jc({ tag: "Hotel & Resort Empire", iconSrc: ico("1f3a8"), title: "Brand position", lead: "Pick the category " + esc(v || "New Brand") + " will focus on. Creating a brand costs " + cash(40000) + ".", choices: TYPE_KEYS.map((k) => [TYPES[k].name, () => { const r = addBrand(v, k); if (!r.ok) note("Cannot create brand", r.msg); render("brand"); }]) }); });
      case "sellbrand": return cardSellBrand(id);
      case "doxsell": { const r = sellDivision(id); if (!r.ok) note("Cannot sell", r.msg); else note("Division sold", r.n + " hotels for " + money(r.total) + "."); return render("brand"); }
      case "loan": return cardLoan();
      case "loanx": { const r = takeLoan(+id); if (!r.ok) note("Loan refused", r.msg); else note("Loan approved", money(r.loan.principal) + " at " + (r.loan.rate * 100).toFixed(1) + "%."); return render("fin"); }
      case "repay": return cardRepay(id);
      case "repayall": { const r = repayLoan(id, 0); if (!r.ok) note("Cannot repay", r.msg || ""); return render("fin"); }
      case "repaypct": { const [lid, pct] = String(x).split("|"); const co = H().co; const l = co && co.loans ? co.loans.find((z) => z.id === lid) : null; if (l) { const r = repayLoan(lid, Math.round(l.balance * (+pct / 100))); if (!r.ok) note("Cannot repay", r.msg || ""); } return render("fin"); }
      default: return go(curTab);
    }
  }
  const hotelById = (id) => H().hotels.find((h) => h.id === id) || null;
  function doConnect(x) {
    const [pid, ty] = String(x).split("|");
    const r = connectProject(pid, ty);
    if (r.ok) { note("Hotel open", r.hotel.name + " is connected to your company."); return screenHotel(r.hotel.id); }
    note("Cannot connect", r.msg || "");
    return screenConnect();
  }

  // ------------------------------------------------------------------ tab bodies
  function noCompany() {
    return sec("Hotel & Resort Empire") + rowA("found", "1f510", "Found your hotel company", "Name, logo and identity · " + cash(75000)) + rowA("market", "1f4b0", "Hotels for sale", "Browse hotels on the market") + foot("Found your company first, then buy or build hotels.");
  }
  function bodyOverview() {
    const hd = H(), co = hd.co, y = yearNow();
    if (!co) {
      let b = noCompany() + sec("The market");
      refreshMarket(y);
      for (const l of hd.market.slice(0, 3)) b += `<div class="row" data-ha="l:${esc(l.id)}">${artImg(l.type, l.art)}<div class="t"><b>${esc(l.name + " · " + l.city)}</b><span>${esc(l.problem || (l.problems && l.problems[0]))} · asking ${money(l.asking)}</span></div>${chev()}</div>`;
      b += sec("Rival chains");
      hd.rivals.slice(0, 4).forEach((r, i) => { b += rivalRow(r, i); });
      return b;
    }
    const rep = co.lastReport;
    let rooms = 0;
    for (const x of hd.hotels) rooms += totalRooms(x);
    let b = sec("My company");
    b += `<div class="row" style="cursor:default"><img src="${ico(co.logo)}" alt=""><div class="t"><b style="color:${co.color}">${esc(co.name)}</b><span>${esc(co.identityLabel || "")} · founded ${co.founded} · rep ${Math.round(co.rep)}/100</span></div></div>`;
    b += `<div class="row" style="cursor:default">${faceTag("me")}<div class="t"><b>${esc(myName())} · Founder</b><span>Owner of ${esc(co.name)} · age ${state.age} · in charge since ${co.founded}</span></div></div>`;
    b += infoRow("1f4b8", "Company value " + money(companyValue(y)), hd.hotels.length + " hotel" + (hd.hotels.length === 1 ? "" : "s") + " · " + rooms + " rooms · debt " + money(loansTotal()));
    if (rep) b += infoRow("1f4ca", rep.year + " results", "Revenue " + money(rep.rev) + " · expenses " + money(rep.exp) + " · operating profit " + money(rep.profit) + (rep.franchise ? " · franchises " + money(rep.franchise) : "") + " · net " + money(rep.net));
    if (rep && rep.awards && rep.awards.length) b += infoRow("1f3c6", "Awards this year", rep.awards.map((a) => AWARD_DEFS[a.split(":")[0]] || a).join(", "));
    b += sec("Divisions");
    for (const br of co.brands) {
      const list = hd.hotels.filter((x) => (x.brandId || co.brands[0].id) === br.id);
      let p = 0;
      for (const x of list) p += x.last ? x.last.profit : 0;
      b += infoRow(br.type === "mixed" ? "1f5fa-fe0f" : TYPES[br.type] ? TYPES[br.type].icon : "1f3db-fe0f", br.name, list.length + " propert" + (list.length === 1 ? "y" : "ies") + " · " + money(p) + " profit a year" + (co.franchises.some((f) => f.brandId === br.id) ? " · franchise" : ""));
    }
    b += sec("Awards");
    if (!co.awards.length) b += infoRow("1f3c6", "No awards yet", "Win Hotel of the Year, Five-Star Rating and more with top-rated hotels.");
    else for (const a of co.awards.slice(0, 6)) b += `<div class="row sm" style="cursor:default"><img class="ht-trophy" src="${awardArt(a.key)}" alt=""><div class="t"><b style="font-weight:600">${esc(a.name)}</b><span>${a.year} · ${esc(a.hotelName)}</span></div></div>`;
    b += sec("Rivals");
    hd.rivals.forEach((r, i) => { b += rivalRow(r, i); });
    b += foot("Operations run once a year when you age up. Revenue and costs of a connected building are counted here, not twice in Land & Development.");
    return b;
  }
  function bodyHotels() {
    const hd = H(), co = hd.co;
    if (!co) return noCompany();
    let b = sec("My hotels");
    if (!hd.hotels.length) b += infoRow("1f3db-fe0f", "No hotels yet", "Buy one on the market, connect a building from Land & Development or build a new one.") + rowA("market", "1f4b0", "Hotels for sale", hd.market.length + " on the market") + rowA("connect", "1f3d7-fe0f", "Connect a finished building", connectable().length + " hospitality buildings ready") + rowA("build", "1f680", "Build a new hotel", "Choose a city and a category");
    for (const h of hd.hotels) {
      const s = statsOf(h, yearNow());
      b += `<div class="row" data-ha="hotel" data-hi="${esc(h.id)}">${artImg(h.type, h.art)}<div class="t"><b>${esc(h.name + " · " + h.city)}</b><span>${h.last ? "Occ " + Math.round(h.last.occ * 100) + "% · " + starStr(h.last.stars) + " · profit " + money(h.last.profit) + " a year" : esc(TYPES[h.type].name) + " · Occ " + Math.round(s.occ * 100) + "% · " + starStr(s.stars) + " · profit " + money(s.profit) + " a year"}</span></div>${chev()}</div>`;
    }
    if (hd.hotels.length) b += sec("Grow") + rowA("market", "1f4b0", "Hotels for sale", hd.market.length + " on the market") + rowA("connect", "1f3d7-fe0f", "Connect a finished building", connectable().length + " ready") + rowA("build", "1f680", "Build a new hotel", "Choose a city and a category");
    b += foot("Tap a hotel to manage rooms, services, staff, rates and pricing.");
    return b;
  }
  function bodyOps() {
    const hd = H(), co = hd.co;
    if (!co) return noCompany();
    let b = sec("Operations");
    if (!hd.hotels.length) b += infoRow("1f3db-fe0f", "No hotels to operate", "Buy or build a hotel first.");
    for (const h of hd.hotels) {
      const s = statsOf(h, yearNow());
      b += `<div class="row" data-ha="hotel" data-hi="${esc(h.id)}">${artImg(h.type, h.art)}<div class="t"><b>${esc(h.name)}</b><span>Satisfaction ${s.sat}/100 · ${starStr(s.stars)} · ${esc(STAFFING[h.staffing].name)} staff · ${esc(PRICE_TIERS[h.price].name)}</span></div>${chev()}</div>`;
    }
    b += sec("Marketing");
    b += rowA("mk", "1f4e3", "Marketing: " + MARKETING[clamp(Number(co.marketing) || 0, 0, 3)].name, "Costs " + Math.round(MARKETING[clamp(Number(co.marketing) || 0, 0, 3)].rate * 100) + "% of revenue · boosts demand and reputation · tap to change");
    b += sec("Executives");
    for (const e of co.execs || []) b += `<div class="row sm" style="cursor:default">${faceTag("exec:" + e.role)}<div class="t"><b style="font-weight:600">${esc(EXECS[e.role].name + " · " + e.name)}</b><span>${esc(EXECS[e.role].desc)} · salary ${money(e.salary)} a year</span></div></div>`;
    b += rowA("execs", "1f9d1", "Manage executives", (co.execs || []).length + " of " + EXEC_KEYS.length + " positions filled");
    b += foot("Open a hotel to set room rates, hire more staff or add services.");
    return b;
  }

  // ------------------------------------------------------------------ hotel screens and cards
  function screenHotel(id) {
    const hot = hotelById(id);
    if (!hot) return render("hotels");
    const t = typeOf(hot.type), s = statsOf(hot, yearNow()), loc = cityOf(hot.city);
    const br = brandOf(H().co, hot.brandId);
    let b = sec(hot.name);
    b += `<div class="ht-hero"><img src="${artSrc(hot.type, hot.art)}" alt=""></div>`;
    b += `<div class="row" style="cursor:default"><img src="${ico(t.icon)}" alt=""><div class="t"><b>${esc(hot.name)}</b><span>Operating · ${esc(hot.city)}, ${esc(loc.country)} · founded ${hot.since} · design #${hot.art}</span></div></div>`;
    b += infoRow("1f4ca", Math.round(s.occ * 100) + "% occupancy", "Guest satisfaction " + s.sat + "/100 · average room rate " + cash(s.adr) + " · " + starStr(s.stars));
    b += sec("Management");
    b += `<div class="row" style="cursor:default">${faceTag("gm:" + hot.id)}<div class="t"><b>General manager: ${esc(hot.gm)}</b><span>Employees ${employeesOf(hot)} · rooms ${s.rooms} · brand ${br ? esc(br.name) : "-"}</span></div></div>`;
    b += infoRow("1f4b0", "Annual revenue " + money(s.rev), "Expenses " + money(s.exp) + " · operating profit " + money(s.profit) + (s.investor ? " · investor share " + Math.round(s.investor * 100) + "%" : ""));
    b += infoRow("1f4c5", s.seasonName, "Season factor " + s.season.toFixed(2) + " · condition " + hot.condition + "/100 · price tier " + PRICE_TIERS[hot.price].name);
    b += infoRow("1f510", TYPES[hot.type].name, t.desc);
    b += sec("Rooms");
    for (const k of ROOM_KEYS) if ((hot.mix[k] || 0) > 0) b += infoRow(ROOM_ICON[k], ROOM_LABEL[k] + ": " + hot.mix[k], "Base rate " + cash(Math.round(ROOM_BASE[k] * t.rateMult * loc.rate)));
    b += sec("Services");
    const svcOn = SERVICE_KEYS.filter((k) => (hot.services[k] || 0) > 0);
    if (!svcOn.length) b += infoRow("1f6ce-fe0f", "No services yet", "Add restaurants, pools or a spa to raise satisfaction and revenue.");
    else for (const k of svcOn) b += infoRow(SERVICES[k].icon, SERVICES[k].name + " · level " + hot.services[k], SERVICES[k].desc);
    b += sec("Manage");
    b += rowA("price", "1f4b8", "Room rates: " + PRICE_TIERS[hot.price].name, PRICE_TIERS[hot.price].desc, hot.id);
    b += rowA("staff", "1f9d1", "Staffing: " + STAFFING[hot.staffing].name, STAFFING[hot.staffing].desc, hot.id);
    b += rowA("services", "1f6ce-fe0f", "Services & quality", "Add or remove restaurants, spa, pools, events...", hot.id);
    b += rowA("rooms", "1f6cf-fe0f", "Expand rooms", "Build more rooms by type", hot.id);
    b += rowA("reno", "1f3d7-fe0f", "Renovate", "Raise condition and guest satisfaction", hot.id);
    b += rowA("type", "2728", "Change category", "Rebrand the hotel as another category", hot.id);
    b += rowA("design", "1f3a8", "Building design #" + (hot.art || 1), "Change the facade of this hotel (standard designs are free)", hot.id);
    b += rowA("brand", "1f3a8", "Brand: " + (br ? br.name : "-"), "Move this hotel to another brand", hot.id);
    b += rowA("sell", "1f4b0", "Sell this hotel", "Operation value " + money(s.opValue) + " · building " + money(assetValue(hot)), hot.id);
    b += rowA("tab:hotels", "1f3db-fe0f", "Back to my hotels", "");
    b += foot("Events and yearly results use these numbers. Renovation resets condition to 95.");
    openScreen(hot.name, () => render("hotels"), b);
    bindUI();
    return b;
  }
  function screenServices(id) {
    const hot = hotelById(id);
    if (!hot) return render("hotels");
    const t = typeOf(hot.type), loc = cityOf(hot.city);
    let b = sec("Services at " + hot.name) + infoRow("1f6ce-fe0f", "Service levels " + serviceLevels(hot) + "/" + t.slots, "Each service has 3 levels. Each level adds revenue and satisfaction.");
    for (const k of SERVICE_KEYS) {
      const lv = hot.services[k] || 0, cost = round(SERVICES[k].cost * loc.cost * buildCut());
      const can = lv < 3 && serviceLevels(hot) < t.slots;
      b += `<div class="row" data-ha="svc" data-hi="${hot.id}" data-hx="${k}"><img src="${ico(SERVICES[k].icon)}" alt=""><div class="t"><b>${esc(SERVICES[k].name)} · level ${lv}/3</b><span>${SERVICES[k].desc} · next level ${money(cost)} a year</span></div>${can ? chev() : ""}</div>`;
      if (lv > 0) b += `<div class="row sm" data-ha="svcr" data-hi="${hot.id}" data-hx="${k}"><img src="${ico("1f6ce-fe0f")}" alt=""><div class="t"><b style="font-weight:600">Remove one level of ${esc(SERVICES[k].name)}</b><span>No refund</span></div></div>`;
    }
    b += rowA("staff", "1f9d1", "Staffing: " + STAFFING[hot.staffing].name, STAFFING[hot.staffing].desc, hot.id);
    b += rowA("price", "1f4b8", "Room rates: " + PRICE_TIERS[hot.price].name, PRICE_TIERS[hot.price].desc, hot.id);
    b += rowA("hotel", "1f3db-fe0f", "Back to " + hot.name, "", hot.id);
    openScreen("SERVICES & QUALITY", () => screenHotel(hot.id), b);
    bindUI();
    return b;
  }
  function screenRooms(id) {
    const hot = hotelById(id);
    if (!hot) return render("hotels");
    const loc = cityOf(hot.city);
    let b = sec("Rooms at " + hot.name) + infoRow("1f6cf-fe0f", totalRooms(hot) + " rooms", "Average room rate " + cash(statsOf(hot, yearNow()).adr));
    for (const k of ROOM_KEYS) {
      const n = ROOM_ADD[k], cost = round(n * ROOM_COST[k] * loc.cost * buildCut());
      b += rowA("expand", ROOM_ICON[k], ROOM_LABEL[k] + ": " + (hot.mix[k] || 0) + " rooms", "Add " + n + " rooms for " + money(cost), hot.id, k);
    }
    b += rowA("hotel", "1f3db-fe0f", "Back to " + hot.name, "", hot.id);
    openScreen("ROOMS", () => screenHotel(hot.id), b);
    bindUI();
    return b;
  }
  function cardPrice(id) { const h = hotelById(id); if (!h) return; jc({ tag: "Rates", iconSrc: ico("1f4b8"), title: h.name + " · room rates", lead: "Charge less to fill rooms, or more to earn per room.", rows: [["Current", PRICE_TIERS[h.price].name], ["Average room rate", cash(statsOf(h, yearNow()).adr)], ["Occupancy", Math.round(statsOf(h, yearNow()).occ * 100) + "%"]], choices: ["low", "market", "premium"].map((k) => [PRICE_TIERS[k].name + " · " + PRICE_TIERS[k].desc, () => { setPrice(h, k); screenHotel(h.id); }]).concat([["Cancel", () => screenHotel(h.id)]]) }); }
  function cardStaff(id) { const h = hotelById(id); if (!h) return; jc({ tag: "Staff", iconSrc: ico("1f9d1"), title: h.name + " · staffing", lead: "Qualified staff cost more but improve guest satisfaction.", rows: [["Employees", String(employeesOf(h))], ["Current", STAFFING[h.staffing].name], ["Satisfaction", statsOf(h, yearNow()).sat + "/100"]], choices: ["lean", "standard", "premium"].map((k) => [STAFFING[k].name + " · " + STAFFING[k].desc, () => { setStaffing(h, k); screenHotel(h.id); }]).concat([["Cancel", () => screenHotel(h.id)]]) }); }
  function cardReno(id) { const h = hotelById(id); if (!h) return; const cost = round((assetValue(h) || totalRooms(h) * 80000) * 0.1 * buildCut()); jc({ tag: "Renovation", iconSrc: ico("1f3d7-fe0f"), title: "Renovate " + h.name, lead: "A full renovation resets the condition to 95 and lifts guest satisfaction.", rows: [["Condition", h.condition + "/100"], ["Cost", cash(cost)]], choices: [["Renovate for " + money(cost), () => { const r = renovate(h); if (!r.ok) note("Not enough money", r.msg); screenHotel(h.id); }], ["Cancel", () => screenHotel(h.id)]] }); }
  function cardType(id) { const h = hotelById(id); if (!h) return; const loc = cityOf(h.city); jc({ tag: "Category", iconSrc: ico("2728"), title: "Change category of " + h.name, lead: "Changing category reshuffles the rooms and changes rates, costs and guest type.", rows: [["Current", typeOf(h.type).name], ["Rooms", String(totalRooms(h))]], choices: TYPE_KEYS.filter((k) => k !== h.type).map((k) => [TYPES[k].name + " · " + money(round(totalRooms(h) * TYPES[k].fitout * 2.2 * loc.cost * buildCut())), () => { const r = changeType(h, k); if (!r.ok) note("Cannot convert", r.msg); screenHotel(h.id); }]).concat([["Cancel", () => screenHotel(h.id)]]) }); }

  function cardBrand(id) { const h = hotelById(id), co = H().co; if (!h || !co) return; jc({ tag: "Brand", iconSrc: ico("1f3a8"), title: h.name + " · brand", lead: "Move the hotel to another brand or division.", rows: [["Current", brandOf(co, h.brandId).name]], choices: co.brands.map((br) => [br.name, () => { moveBrand(h, br.id); screenHotel(h.id); }]).concat([["Cancel", () => screenHotel(h.id)]]) }); }
  function cardSell(id) { const h = hotelById(id); if (!h) return; const s = statsOf(h, yearNow()), p = propOf(h); const opOnly = Math.round(s.opValue * 0.92 * (1 - s.investor)), both = opOnly + Math.round((p ? p.value : h.buildingValue || 0) * 0.94); jc({ tag: "Sale", iconSrc: ico("1f4b0"), title: "Sell " + h.name, lead: "Sell only the hotel operation (you keep the building) or the hotel with its property.", rows: [["Operation value", money(s.opValue)], ["Building", money(p ? p.value : h.buildingValue || 0)], ["Sell operation only", money(opOnly)], ["Sell hotel + building", money(both)]], choices: [["Sell hotel + building · " + money(both), () => { const r = sellHotel(h, true); note("Sold", h.name + " was sold for " + money(r.total) + "."); render("hotels"); }], ["Sell operation only · " + money(opOnly), () => { const r = sellHotel(h, false); note("Sold", h.name + " operation was sold for " + money(r.total) + "."); render("hotels"); }], ["Cancel", () => screenHotel(h.id)]] }); }
  function cardOffer(id) {
    const l = H().market.find((x) => x.id === id); if (!l) return;
    const ownerTxt = "The owner is " + (l.motivation > 0.6 ? "ready to sell" : l.motivation > 0.35 ? "open to offers" : "holding out for a good price") + "" + (l.investigated ? ". Your audit gives you leverage." : ". Investigating the accounts would help your case.");
    if (window.FL_HAGGLE && typeof FL_HAGGLE.open === "function") {
      FL_HAGGLE.open({
        tag: "Offer", iconSrc: ico("1f4b0"), title: "Offer for " + l.name,
        lead: ownerTxt + " Slide to pick your discount. A bigger discount is harder to accept.",
        rows: [["Asking price", money(l.asking)], ["Owner", l.owner || "Private owner"]],
        asking: l.asking, maxOff: 40, startOff: 10, money,
        chance: (off) => listingChance(l, off),
        onDeal: (price, off) => onUI("offx", id, id + "|" + off),
        onCancel: () => screenListing(id),
      });
      return;
    }
    jc({ tag: "Offer", iconSrc: ico("1f4b0"), title: "Offer for " + l.name, lead: ownerTxt, rows: [["Asking price", money(l.asking)], ["Your offer", money(l.asking * 0.9)]], choices: [["Offer 5% less · " + money(l.asking * 0.95), () => onUI("offx", id, id + "|5")], ["Offer 10% less · " + money(l.asking * 0.9), () => onUI("offx", id, id + "|10")], ["Offer 20% less · " + money(l.asking * 0.8), () => onUI("offx", id, id + "|20")], ["Cancel", () => screenListing(id)]] });
  }
  function cardConnect(id) { const p = ldProjects().find((x) => x.id === id); if (!p) return screenConnect(); const types = (LD_MAP[p.type] || []).map((k) => TYPES[k].name); jc({ tag: "Land & Development", iconSrc: ico("1f3d7-fe0f"), title: "Connect " + p.name, lead: "Convert your finished building into a running hotel. You pay for the fit-out; Land & Development stops charging its generic rent on it.", rows: [["Building", p.name + " (" + p.group + ")"], ["Value", money(p.value)], ["Units", String(p.units)]], choices: types.map((name, i) => ["Open as " + name, () => onUI("cpty", null, id + "|" + LD_MAP[p.type][i])]).concat([["Cancel", () => screenConnect()]]) }); }
  function cardBuild(type) {
    const city = buildCity && CITY_BY.has(buildCity) ? buildCity : (state.city && CITY_BY.has(state.city) ? state.city : "Miami");
    if (!TYPES[type]) return screenBuild();
    const q = buildQuote(type, city, buildArt[type]);
    const loc = q.loc;
    const rows = [["City", city + ", " + loc.country], ["Design", "#" + q.design + (q.design > 12 ? " · Signature" : " · Standard")], ["Rooms", String(q.rooms)], ["Construction", cash(q.cost)]];
    if (q.fee) rows.push(["Architect fee", cash(q.fee)]);
    rows.push(["Total", cash(q.total)], ["Location demand", "Leisure " + loc.leisure + " · Business " + loc.business + " · Family " + loc.family]);
    jc({
      tag: "Construction", iconSrc: ico(TYPES[type].icon), title: TYPES[type].name + " in " + city,
      lead: `<div class="ht-hero"><img src="${artSrc(type, q.design)}" alt=""></div>${esc(TYPES[type].desc)}`,
      rows,
      choices: [
        ["Build for " + money(q.total), () => { const r = buildHotel({ type, city, art: q.design }); if (!r.ok) { note("Cannot build", r.msg); return screenBuild(); } note("Hotel built", r.hotel.name + " opened in " + city + "."); screenHotel(r.hotel.id); }],
        ["Change design", () => screenDesigns(type)],
        ["Back", () => screenBuild()],
      ],
    });
  }
  function cardRival(idx) {
    const hd = H(), r = hd.rivals[+idx];
    if (!r) return screenRivals();
    fillRival(r);
    const price = Math.round(r.value * 0.95);
    const rows = [["CEO", r.ceo || "-"], ["Hotels", String(r.hotels)], ["Reputation", Math.round(r.rep) + "/100"], ["Markets", (r.markets || []).join(", ")]];
    if (window.FL_HAGGLE && typeof FL_HAGGLE.open === "function") {
      FL_HAGGLE.open({
        tag: "Acquisition", iconSrc: ico(r.logo || "1f91d"), title: "Buy " + r.name,
        lead: (r.bio ? r.bio + " " : "") + "Take over the chain: you get up to 3 of its hotels, its reputation and its markets. Slide to negotiate the price.",
        rows: rows.concat([["Asking price", cash(price)]]),
        asking: price, maxOff: 30, startOff: 10, money,
        chance: (off) => rivalChance(r, off),
        onDeal: (offerPrice, off) => onUI("offrival", String(idx), idx + "|" + off),
        onCancel: () => screenRival(idx),
      });
      return;
    }
    jc({
      tag: "Acquisition", iconSrc: ico(r.logo || "1f91d"), title: "Buy " + r.name,
      lead: (r.bio ? r.bio + " " : "") + "Take over the chain: you get up to 3 of its hotels, its reputation and its markets.",
      rows: rows.concat([["Price", cash(price)]]),
      choices: [["Buy for " + money(price), () => onUI("buyrival", String(idx))], ["Cancel", () => screenRival(idx)]],
    });
  }
  function cardSellBrand(id) { const co = H().co; if (!co) return; const br = brandOf(co, id); const list = H().hotels.filter((x) => (x.brandId || co.brands[0].id) === id); let val = 0; for (const x of list) { const s = statsOf(x, yearNow()); val += Math.round(s.opValue * 0.92 * (1 - s.investor) + assetValue(x) * 0.94); } jc({ tag: "Divest", iconSrc: ico("1f4b0"), title: "Sell " + br.name + "?", lead: "Sell the whole division: its hotels and their buildings. The rest of the company stays.", rows: [["Hotels in the division", String(list.length)], ["Estimated proceeds", money(val)]], choices: [["Sell division", () => onUI("doxsell", id)], ["Cancel", () => render("brand")]] }); }
  function cardLoan() { const co = H().co; if (!co) return; const max = Math.max(0, Math.min(50e6, Math.round(companyValue() * 0.5))); const opts = [1e6, 5e6, 10e6, 25e6].filter((n) => n <= max); if (!opts.length && max > 100000) opts.push(Math.round(max / 10000) * 10000); jc({ tag: "Financing", iconSrc: ico("1f4b8"), title: "Hotel loan", lead: "The bank lends up to " + money(max) + " (half the company value). Interest is paid every year and 10% of the principal.", rows: [["Company value", money(companyValue())], ["Debt now", money(loansTotal())], ["Reputation", Math.round(co.rep) + "/100"]], choices: opts.map((n) => ["Borrow " + money(n), () => onUI("loanx", String(n))]).concat([["Cancel", () => render("fin")]]) }); }
  function cardRepay(id) { const co = H().co; const l = co && co.loans ? co.loans.find((z) => z.id === id) : null; if (!l) return render("fin"); jc({ tag: "Financing", iconSrc: ico("1f4b8"), title: "Repay the hotel loan", lead: "Pay off part or all of the debt.", rows: [["Balance", money(l.balance)], ["Interest rate", (l.rate * 100).toFixed(1) + "%"]], choices: [["Pay 25% · " + money(l.balance * 0.25), () => onUI("repaypct", id, id + "|25")], ["Pay 50% · " + money(l.balance * 0.5), () => onUI("repaypct", id, id + "|50")], ["Pay it all · " + money(l.balance), () => onUI("repayall", id)], ["Cancel", () => render("fin")]] }); }
  function cardLogo() { const co = H().co; if (!co) return; jc({ tag: "Brand", iconSrc: ico("1f3db-fe0f"), title: "Company logo", lead: "Pick the symbol of your hotel company.", choices: LOGOS.map((k) => [(k === co.logo ? "✓ " : "") + k, () => onUI("logox", k)]).concat([["Back", () => render("brand")]]) }); }
  function cardColor() { const co = H().co; if (!co) return; jc({ tag: "Brand", iconSrc: ico("1f3a8"), title: "Brand colour", lead: "Pick the identity colour of the company.", choices: COLORS.map(([k, hex]) => [(k === co.colorName ? "✓ " : "") + k + " (" + hex + ")", () => onUI("colorx", k)]).concat([["Back", () => render("brand")]]) }); }
  function cardIdentity() { const co = H().co; if (!co) return; jc({ tag: "Brand", iconSrc: ico("1f5fa-fe0f"), title: "Company identity", lead: "The identity gives a small bonus to matching hotels. It also sets the focus of your main brand.", choices: IDENTITIES.map(([k, n, ic, d]) => [(k === co.identity ? "✓ " : "") + n + " · " + d, () => onUI("idxx", k)]).concat([["Back", () => render("brand")]]) }); }

  // ------------------------------------------------------------------ market / expansion screens
  function screenMarket() {
    const hd = H();
    refreshMarket();
    let b = sec("Hotels for sale") + infoRow("1f4b0", hd.market.length + " listings", "Hotels with different prices, locations, reputations and problems. Investigate the accounts and negotiate.");
    if (!hd.co) b += rowA("found", "1f510", "Found your hotel company first", "Needed to buy a hotel · " + cash(75000));
    for (const l of hd.market) {
      const probs = l.problems && l.problems[0] ? l.problems[0] : "";
      b += `<div class="row" data-ha="l:${esc(l.id)}">${artImg(l.type, l.art)}<div class="t"><b>${esc(l.name + " · " + l.city)}</b><span>${esc(TYPES[l.type].name)} · ${esc(probs)} · asking ${money(l.asking)}</span></div>${chev()}</div>`;
    }
    b += rowA("tab:expand", "1f680", "Back to expansion", "");
    openScreen("HOTELS FOR SALE", () => render("expand"), b);
    bindUI();
    return b;
  }
  function screenListing(id) {
    const l = H().market.find((x) => x.id === id);
    if (!l) return screenMarket();
    const t = typeOf(l.type), loc = cityOf(l.city), s = statsOf(l, yearNow() - 1);
    let b = sec(l.name) + `<div class="ht-hero"><img src="${artSrc(l.type, l.art)}" alt=""></div>`;
    b += `<div class="row" style="cursor:default"><img src="${ico(t.icon)}" alt=""><div class="t"><b>${esc(l.name)}</b><span>${esc(TYPES[l.type].name)} · ${esc(l.city)}, ${esc(loc.country)} · design #${l.art}</span></div></div>`;
    if (l.ownerKind === "person") b += `<div class="row" style="cursor:default">${faceTag("owner:" + l.id)}<div class="t"><b>Owner: ${esc(l.owner)}</b><span>Selling the hotel · asking ${money(l.asking)}</span></div></div>`;
    else b += infoRow("1f464", "Owner: " + l.owner, "Company seller · asking " + money(l.asking));
    b += infoRow("1f4b0", "Asking price " + money(l.asking), l.investigated ? "Accounts audited" : "The owner's numbers are not verified");
    b += infoRow("1f6cf-fe0f", totalRooms(l) + " rooms", "Condition " + (l.investigated ? l.condition + "/100" : "unknown") + " · age " + l.age + " years");
    if (l.investigated) {
      b += sec("Audited accounts (last year)");
      b += infoRow("1f4ca", "Occupancy " + Math.round(s.occ * 100) + "% · satisfaction " + s.sat + "/100", "Average room rate " + cash(s.adr) + " · " + starStr(s.stars));
      b += infoRow("1f4b8", "Revenue " + money(s.rev) + " · profit " + money(s.profit), "Expenses " + money(s.exp) + (l.hiddenDebt ? " · hidden debt " + money(l.hiddenDebt) : ""));
      b += sec("Problems");
      for (const p of l.problems) b += infoRow("26a0-fe0f", p, "");
    } else {
      b += infoRow("26a0-fe0f", "Problems: " + (l.problems.slice(0, 2).join("; ") || "unknown"), "Investigate the accounts for the real numbers and hidden debts (" + cash(25000) + ")");
    }
    b += sec("Actions");
    if (!l.investigated) b += rowA("invest", "1f50d", "Investigate accounts", cash(25000) + " · reveals condition, real profit and hidden debts", l.id);
    b += rowA("offer", "1f91d", "Make an offer", "Negotiate below the asking price", l.id);
    b += rowA("buy", "1f4b0", "Buy at asking price", money(l.asking), l.id);
    b += rowA("market", "1f4b0", "Back to listings", "");
    openScreen("HOTEL FOR SALE", () => screenMarket(), b);
    bindUI();
    return b;
  }
  function screenConnect() {
    const list = connectable();
    let b = sec("Connect a finished building") + infoRow("1f3d7-fe0f", "Hotels built with Land & Development", "Finished hotel, boutique, resort, beach resort or vacation complex buildings. The fit-out is paid once; Land & Development stops charging generic rent on them.");
    if (!H().co) b += rowA("found", "1f510", "Found your hotel company first", "Needed to operate hotels · " + cash(75000));
    if (!window.FL_LANDDEV) b += infoRow("1f680", "Land & Development is not active", "Build a new hotel from Expansion > Build a new hotel instead.");
    else if (!list.length) b += infoRow("1f3db-fe0f", "No finished hospitality buildings", "Build a hotel, boutique hotel, resort, beach resort or vacation complex in Land & Development first.") + rowA("build", "1f680", "Build a new hotel directly", "Or use Land & Development from Occupation > Special Careers");
    for (const p of list) b += rowA("cproj", TYPES[(LD_MAP[p.type] || ["hotel"])[0]].icon, p.name, "Value " + money(p.value) + " · " + p.units + " units · " + esc(p.district || ""), p.id);
    b += rowA("tab:expand", "1f680", "Back to expansion", "");
    openScreen("CONNECT A BUILDING", () => render("expand"), b);
    bindUI();
    return b;
  }
  function screenBuild() {
    const city = buildCity && CITY_BY.has(buildCity) ? buildCity : (state.city && CITY_BY.has(state.city) ? state.city : "Miami");
    const loc = cityOf(city);
    let b = sec("Build a new hotel") + rowA("citypick", "1f5fa-fe0f", "City: " + city + ", " + loc.country, "Leisure " + loc.leisure + " · Business " + loc.business + " · Family " + loc.family + " · rate index " + loc.rate + " · cost index " + loc.cost + " · tap to change city");
    if (!H().co) b += rowA("found", "1f510", "Found your hotel company first", "Needed to operate hotels · " + cash(75000));
    if (window.FL_LANDDEV) b += foot("You can also build through Land & Development (buy land, get permits, build) and then connect the finished building in Expansion > Connect a finished building.");
    for (const k of TYPE_KEYS) {
      const q = buildQuote(k, city, buildArt[k]);
      b += `<div class="row" data-ha="btype" data-hx="${k}">${artImg(k, q.design)}<div class="t"><b>${esc(TYPES[k].name)} · design #${q.design}${q.fee ? " (Signature)" : ""}</b><span>${esc(TYPES[k].desc)} · ${q.rooms} rooms · ${money(q.total)}</span></div>${chev()}</div>`;
    }
    b += rowA("tab:expand", "1f680", "Back to expansion", "");
    openScreen("BUILD A NEW HOTEL", () => render("expand"), b);
    bindUI();
    return b;
  }
  // building design shop: 24 designs per category; designs 13-24 are signature designs with an architect fee
  function screenDesigns(type, hotelId) {
    const k = TYPES[type] ? type : "budget", t = TYPES[k];
    const hot = hotelId ? hotelById(hotelId) : null;
    let b = sec(hot ? "Building design for " + hot.name : "Designs for " + t.name);
    b += infoRow("1f3a8", "Pick a building design", "Designs 1-12 are standard and free. Designs 13-24 are signature designs and cost an architect fee of " + money(designFee(k)) + ".");
    for (let n = 1; n <= DESIGN_COUNT; n++) {
      const cur = hot ? (hot.art || 1) === n : (buildArt[k] || 1) === n;
      const fee = n > 12 ? designFee(k) : 0;
      b += hot
        ? `<div class="row" data-ha="hotart" data-hi="${esc(hot.id)}" data-hx="${n}">${artImg(k, n)}<div class="t"><b>${cur ? "✓ " : ""}Design ${n} · ${n > 12 ? "Signature" : "Standard"}</b><span>${fee ? "Architect fee " + money(fee) : "Included · no extra fee"}</span></div>${chev()}</div>`
        : `<div class="row" data-ha="pickart" data-hi="${k}" data-hx="${n}">${artImg(k, n)}<div class="t"><b>${cur ? "✓ " : ""}Design ${n} · ${n > 12 ? "Signature" : "Standard"}</b><span>${fee ? "Architect fee " + money(fee) : "Included · no extra fee"}</span></div>${chev()}</div>`;
    }
    if (hot) b += rowA("hotel", t.icon, "Back to " + hot.name, "", hot.id);
    else b += rowA("btype", t.icon, "Back to " + t.name, "Continue to build", null, k);
    openScreen(hot ? "BUILDING DESIGN" : "DESIGNS · " + t.name.toUpperCase(), () => (hot ? screenHotel(hot.id) : cardBuild(k)), b);
    bindUI();
    return b;
  }
  function screenCityPick() {
    let b = sec("Choose a city");
    const list = CITIES.slice().sort((a, b2) => a.region.localeCompare(b2.region) || a.city.localeCompare(b2.city));
    for (const c of list) b += rowA("cityset", "1f5fa-fe0f", c.city + ", " + c.country, c.region + " · leisure " + c.leisure + " · business " + c.business + " · family " + c.family + " · rate " + c.rate + " · cost " + c.cost, c.city);
    b += rowA("build", "1f680", "Back to build", "");
    openScreen("CHOOSE A CITY", () => screenBuild(), b);
    bindUI();
    return b;
  }
  function screenRivals() {
    const hd = H();
    hd.rivals.forEach(fillRival);
    let b = sec("Rival chains") + infoRow("1f3c6", hd.rivals.length + " chains", "Rivals grow every year, open hotels in your cities, buy listings before you and start price wars. Tap a chain to see its profile.");
    for (let i = 0; i < hd.rivals.length; i++) b += rivalRow(hd.rivals[i], i);
    if (!hd.rivals.length) b += infoRow("1f4dd", "No rival chains left", "You bought them all.");
    b += rowA("tab:expand", "1f680", "Back to expansion", "");
    openScreen("RIVAL CHAINS", () => render("expand"), b);
    bindUI();
    return b;
  }
  function screenRival(idx) {
    const hd = H(), r = hd.rivals[+idx];
    if (!r) return screenRivals();
    fillRival(r);
    const hq = cityOf((r.markets && r.markets[0]) || "");
    const price = Math.round(r.value * 0.95);
    const mine = [...new Set(hd.hotels.map((x) => x.city))];
    const shared = mine.filter((c) => (r.markets || []).includes(c));
    const news = hd.log.filter((l) => String(l.text).includes(r.name)).slice(0, 4);
    const rtype = /luxury/i.test(r.strategy) || /global/i.test(r.strategy) ? "luxury" : /boutique/i.test(r.strategy) ? "boutique" : /family/i.test(r.strategy) ? "family" : /business/i.test(r.strategy) || /franchise/i.test(r.strategy) ? "business" : "budget";
    const rart = 1 + (hash(String(r.id || r.name) + "|art") % DESIGN_COUNT);
    let b = sec("Rival chain");
    b += `<div class="ht-hero"><img src="${artSrc(rtype, rart)}" alt=""></div>`;
    b += `<div class="row" style="cursor:default;height:auto;min-height:80px;padding-top:8px;padding-bottom:8px">${faceTag("rival:" + r.id, "ht-face-lg")}<div class="t"><b style="white-space:normal">${esc(r.name)}</b><span>CEO ${esc(r.ceo || "Unknown")} · ${esc(r.strategy)} · HQ ${esc(hq.city)} · founded ${r.founded}</span></div></div>`;
    b += sec("Chain profile");
    b += infoRow(r.logo, "Led by " + (r.ceo || "Unknown"), r.bio || "");
    b += infoRow("1f4ca", "Reputation " + Math.round(r.rep) + "/100", "A strong reputation wins guests and makes a rival harder to buy");
    b += infoRow("1f3db-fe0f", r.hotels + " hotel" + (r.hotels === 1 ? "" : "s"), "Estimated chain value " + money(r.value));
    b += infoRow("1f5fa-fe0f", "Markets: " + ((r.markets || []).join(", ") || "-"), "Cities where the chain operates");
    b += sec("Against you");
    if (!hd.co) b += infoRow("1f510", "You do not have a hotel company yet", "Found one to compete with " + esc(r.name) + ".");
    else if (shared.length) b += infoRow("1f525", "Competes in " + shared.join(", "), "A rival in your city cuts your occupancy by up to 10.5%.");
    else b += infoRow("1f6ce-fe0f", "No shared cities yet", "It has not opened in your cities yet.");
    if (news.length) { b += sec("In the news"); for (const l of news) b += infoRow("1f4dd", l.text, String(l.year)); }
    b += sec("Acquisition");
    b += rowA("buyrcard", "1f91d", "Offer to buy the chain", "Price " + money(price) + " · you get up to 3 of its hotels", String(idx));
    b += rowA("rivals", "1f680", "Back to competitors", "");
    openScreen((r.name || "RIVAL").toUpperCase(), () => screenRivals(), b);
    bindUI();
    return b;
  }

  function screenFranchise() {
    const co = H().co;
    if (!co) return noCompany();
    let b = sec("Franchising") + infoRow("1f3c1", "Franchise income " + money(franchiseIncome()) + " a year", "Each unit pays a royalty and the brand grows. Units grow faster with reputation above 55.");
    for (const f of co.franchises || []) b += infoRow("1f3c6", f.name, f.units + " franchise units · royal" + "ty " + money(f.units * 55000) + " a year · since " + f.since);
    b += sec("Launch a franchise");
    if (!(co.franchises || []).length) b += infoRow("1f4dd", "No franchise program yet", "Launch a franchise for a brand (" + cash(300000) + " setup).");
    for (const br of co.brands) {
      const has = (co.franchises || []).some((f) => f.brandId === br.id);
      b += rowA("launchfr", has ? "1f3c6" : "1f3c1", br.name + (has ? " · franchise active" : " · launch franchise"), has ? "Already running" : cash(300000) + " setup · 2 units to start", has ? null : br.id);
    }
    b += rowA("tab:expand", "1f680", "Back to expansion", "");
    openScreen("FRANCHISING", () => render("expand"), b);
    bindUI();
    return b;
  }
  function screenExecs() {
    const co = H().co;
    if (!co) return noCompany();
    let b = sec("Executives") + infoRow("1f9d1", "Salaries " + money(execSalaries()) + " a year", "Executives give company-wide bonuses. Each position has a signing bonus and a yearly salary.");
    for (const k of EXEC_KEYS) {
      const e = EXECS[k], hired = (co.execs || []).find((z) => z.role === k);
      if (hired) b += `<div class="row" data-ha="fire" data-hi="${k}">${faceTag("exec:" + k)}<div class="t"><b>${esc(e.name + " · " + hired.name)}</b><span>${esc(e.desc)} · salary ${money(hired.salary)} a year · tap to let them go</span></div>${chev()}</div>`;
      else b += rowA("hire", e.icon, e.name, e.desc + " · signing " + money(e.signing) + " · salary " + money(e.salary) + " a year", k);
    }
    b += rowA("tab:expand", "1f680", "Back to expansion", "");
    openScreen("EXECUTIVES", () => render("expand"), b);
    bindUI();
    return b;
  }
  function bodyBrand() {
    const co = H().co;
    if (!co) return noCompany();
    const hd = H();
    let b = sec("Brand & identity") + `<div class="row" style="cursor:default"><img src="${ico(co.logo)}" alt=""><div class="t"><b style="color:${co.color}">${esc(co.name)}</b><span>${esc(co.identityLabel)} · founded ${co.founded} · rep ${Math.round(co.rep)}/100</span></div></div>`;
    b += rowA("rename", "1f4dd", "Company name", esc(co.name));
    b += rowA("logo", "1f3db-fe0f", "Logo", "Choose a logo from the built-in icons");
    b += rowA("color", "1f3a8", "Identity colour", esc(co.colorName));
    b += rowA("identity", "1f5fa-fe0f", "Identity", esc(co.identityLabel) + " · bonus for matching hotels");
    b += rowA("mk", "1f4e3", "Marketing: " + MARKETING[clamp(Number(co.marketing) || 0, 0, 3)].name, "Costs " + Math.round(MARKETING[clamp(Number(co.marketing) || 0, 0, 3)].rate * 100) + "% of revenue · boosts demand and reputation");
    b += sec("Brands & divisions");
    co.brands.forEach((br, i) => {
      const list = hd.hotels.filter((x) => (x.brandId || co.brands[0].id) === br.id);
      let p = 0;
      for (const x of list) p += x.last ? x.last.profit : 0;
      const isMain = i === 0;
      b += infoRow(br.type === "mixed" ? "1f5fa-fe0f" : TYPES[br.type] ? TYPES[br.type].icon : "1f3db-fe0f", br.name + (isMain ? " · main brand" : ""), list.length + " propert" + (list.length === 1 ? "y" : "ies") + " · " + money(p) + " profit a year · " + (br.type === "mixed" ? "Mixed portfolio" : TYPES[br.type] ? TYPES[br.type].name : br.type));
      if (!isMain) b += rowA("sellbrand", "1f4b0", "Sell " + br.name, list.length + " hotels · sell the whole division", br.id);
    });
    b += rowA("addbrand", "1f3a8", "Create a new brand", cash(40000) + " · a new division under the same company");
    b += foot("Each hotel belongs to one brand. Move a hotel to another brand from the hotel screen.");
    return b;
  }
  function bodyExpand() {
    const hd = H();
    let b = sec("Expansion") + rowA("market", "1f4b0", "Hotels for sale", hd.market.length + " listings · investigate and negotiate");
    b += rowA("connect", "1f3d7-fe0f", "Connect a finished building", connectable().length + " hospitality buildings ready (Land & Development)");
    b += rowA("build", "1f680", "Build a new hotel", "Open a new branch in any city");
    b += rowA("rivals", "1f91d", "Competitors", hd.rivals.length + " chains · buy a rival chain or check its markets");
    b += rowA("franchise", "1f3c1", "Franchising", (hd.co && hd.co.franchises ? hd.co.franchises.length : 0) + " programs · royalties and new units");
    b += rowA("execs", "1f9d1", "Executives", (hd.co && hd.co.execs ? hd.co.execs.length : 0) + " of " + EXEC_KEYS.length + " hired");
    b += foot("Expansion grows the chain: new cities, new brands, rival acquisitions and franchises.");
    return b;
  }
  function bodyFin() {
    const hd = H(), co = hd.co;
    if (!co) return noCompany();
    const y = yearNow(), rep = co.lastReport;
    let b = sec("Finances") + infoRow("1f4b8", "Company value " + money(companyValue(y)), "Hotels + buildings + franchises + brand - debt");
    if (rep) {
      b += sec(rep.year + " report");
      b += infoRow("1f4ca", "Revenue " + money(rep.rev) + " · expenses " + money(rep.exp), "Operating profit " + money(rep.profit) + " · occupancy " + Math.round(rep.occ * 100) + "% · satisfaction " + Math.round(rep.sat) + "/100");
      b += infoRow("1f4b0", "Net to your account " + money(rep.net), (rep.franchise ? "Franchises +" + money(rep.franchise) + " · " : "") + "Executives -" + money(rep.execs) + (rep.loans ? " · loans -" + money(rep.loans) : ""));
    }
    b += sec("Hotels");
    if (!hd.hotels.length) b += infoRow("1f3db-fe0f", "No hotels", "");
    for (const h of hd.hotels) {
      const s = statsOf(h, y);
      b += infoRow(TYPES[h.type].icon, h.name + " · " + h.city, "Revenue " + money(s.rev) + " · profit " + money(s.profit) + " · value " + money(s.opValue + assetValue(h)));
    }
    b += sec("Debt");
    const loans = co.loans || [];
    if (!loans.length) b += infoRow("1f4b8", "No hotel debt", "Loans use up to half the company value as collateral.");
    for (const l of loans) b += rowA("repay", "1f4b8", l.name + " · " + money(l.balance), "Rate " + (l.rate * 100).toFixed(1) + "% · taken in " + l.year + " · tap to repay", l.id);
    b += rowA("loan", "1f4b8", "Take a hotel loan", "Borrow against the company value");
    b += sec("Divisions");
    for (const br of co.brands) {
      const list = hd.hotels.filter((x) => (x.brandId || co.brands[0].id) === br.id);
      let p = 0;
      for (const x of list) p += x.last ? x.last.profit : 0;
      b += infoRow("1f4ca", br.name, list.length + " hotels · " + money(p) + " profit a year" + (br.id === co.brands[0].id ? " · main brand" : ""));
    }
    b += foot("Sell a division from Brand; sell a single hotel from its hotel screen.");
    return b;
  }

  // ------------------------------------------------------------------ Business menu integration + boot + export
  function inject() {
    try {
      if (!enabled() || typeof sTitle === "undefined" || !sTitle || typeof sList === "undefined" || !sList) return;
      if (!/BUSINESS/i.test(sTitle.textContent || "")) return;
      if (document.getElementById("flHotelRow")) return;
      const hd = H(), co = hd.co;
      refreshMarket();
      const val = co ? companyValue(yearNow()) : 0;
      const html = `<div class="sec" id="flHotelRow">Hotel & Resort Empire</div>` +
        rowA("hy:open", "1f3db-fe0f", "Hotel & Resort Empire", co ? hd.hotels.length + " hotel" + (hd.hotels.length === 1 ? "" : "s") + " · value " + money(val) + " · rep " + Math.round(co.rep) + "/100" : "Buy, build and run hotels, resorts and a global hotel brand") +
        rowA("hy:market", "1f4b0", "Hotels for sale", hd.market.length + " listings · negotiate with owners") +
        rowA("hy:found", "1f510", "Found a hotel company", "Name, logo and identity · " + cash(75000));
      sList.insertAdjacentHTML("afterbegin", html);
      sList.querySelectorAll("[data-ha^='hy:']").forEach((el) => {
        el.onclick = () => { try { if (typeof play === "function") play("choice"); } catch {} onUI(el.getAttribute("data-ha")); };
      });
    } catch (e) { console.warn("[hotel-empire] inject", e); }
  }
  // ------------------------------------------------------------------ separate Special Career entry (Occupation > Special Careers)
  function openFromCareer() {
    fromCareer = true;
    try { if (typeof play === "function") play("choice"); } catch {}
    render("overview");
  }
  function spRowHtml() {
    const hd = H(), co = hd.co;
    const sub = co ? hd.hotels.length + " hotel" + (hd.hotels.length === 1 ? "" : "s") + " · " + esc(co.name) : "Found a hotel chain, buy or build hotels, run resorts";
    return `<div class="row sp-pack" id="flHotelSp"><img src="${ico("1f3db-fe0f")}" alt=""><div class="t"><b>Hotel &amp; Resort Empire</b><span>${sub}</span></div>${chev()}</div>`;
  }
  function wireSpRow() {
    const row = document.getElementById("flHotelSp");
    if (row) row.onclick = openFromCareer;
  }
  function injectSpecial() {
    if (typeof sList === "undefined" || !sList || oldEra() || document.getElementById("flHotelSp")) return;
    const first = sList.querySelector(".sp-pack");
    if (first) first.insertAdjacentHTML("beforebegin", spRowHtml());
    else sList.insertAdjacentHTML("beforeend", spRowHtml());
    wireSpRow();
  }
  function injectOccupation() {
    if (typeof sList === "undefined" || !sList || oldEra() || document.getElementById("flHotelSp")) return false;
    const nodes = sList.children || [];
    for (const secEl of nodes) {
      const txt = (secEl.textContent || "").trim();
      if (/^(special careers|special)$/i.test(txt)) {
        secEl.insertAdjacentHTML("afterend", spRowHtml());
        wireSpRow();
        return true;
      }
    }
    return false;
  }
  function injectAnywhere() {
    if (typeof sList === "undefined" || !sList || oldEra() || document.getElementById("flHotelSp")) return;
    const title = String((typeof sTitle !== "undefined" && sTitle && sTitle.textContent) || "");
    if (!/OCCUPATION|SPECIAL CAREERS/i.test(title)) return;
    if (injectOccupation()) return;
    const first = sList.querySelector(".sp-pack");
    if (first) first.insertAdjacentHTML("beforebegin", spRowHtml());
    else sList.insertAdjacentHTML("beforeend", spRowHtml());
    wireSpRow();
  }
  function keepSpRow() {
    try {
      if (typeof sList === "undefined" || !sList || oldEra()) return;
      const title = String((typeof sTitle !== "undefined" && sTitle && sTitle.textContent) || "");
      if (!/OCCUPATION|SPECIAL CAREERS/i.test(title)) return;
      if (!document.getElementById("flHotelSp")) injectAnywhere();
    } catch {}
  }
  function boot() {
    if (typeof state === "undefined" || typeof openBusiness !== "function" || typeof jCard !== "function" || !document.getElementById("ageBtn") || typeof sList === "undefined") return setTimeout(boot, 150);
    if (window.__flHotelHooked) return;
    window.__flHotelHooked = true;
    const orig = window.openBusiness;
    window.openBusiness = function () {
      const r = orig.apply(this, arguments);
      try { inject(); } catch (e) { console.warn("[hotel-empire] inject", e); }
      return r;
    };
    // Occupation > Special Careers: its own row, like Land & Development
    const origSp = window.openSpecialCareers;
    if (typeof origSp === "function")
      window.openSpecialCareers = function () {
        const r = origSp.apply(this, arguments);
        try { injectSpecial(); } catch (e) { console.warn("[hotel-empire] special careers", e); }
        return r;
      };
    const origOcc = window.openOccupation;
    if (typeof origOcc === "function")
      window.openOccupation = function () {
        const r = origOcc.apply(this, arguments);
        // occupation-merge moves the special rows after this call; add the row after that
        setTimeout(() => { try { injectOccupation(); } catch (e) { console.warn("[hotel-empire] occupation", e); } }, 0);
        return r;
      };
    try {
      if (typeof MutationObserver === "function" && sList) {
        let t = 0;
        new MutationObserver(() => {
          clearTimeout(t);
          t = setTimeout(() => { try { injectAnywhere(); } catch {} }, 0);
        }).observe(sList, { childList: true });
      }
    } catch {}
    try { setInterval(keepSpRow, 1200); } catch {}
    document.getElementById("ageBtn").addEventListener("click", () =>
      setTimeout(() => { try { tick(); } catch (e) { console.warn("[hotel-empire] tick", e); } }, 1500)
    );
    console.log("[hotel-empire] loaded");
  }

  window.FL_HOTEL = {
    open: () => { fromCareer = false; return render("overview"); }, openFromCareer, hub: render, tick: (f) => tick(f), state: H, inject, injectSpecial, injectOccupation,
    TYPES, TYPE_KEYS, SERVICES, SERVICE_KEYS, STAFFING, PRICE_TIERS, MARKETING, IDENTITIES, CITIES, EXECS, EVENTS, AWARD_DEFS,
    foundCompany, makeHotel, listingHotel, refreshMarket, buyListing, offerListing, listingChance, investigateListing,
    connectProject, connectable, buildHotel, ldProjects,
    setPrice, addService, removeService, setStaffing, expandRooms, renovate, changeType, moveBrand,
    sellHotel, addBrand, sellDivision, renameCompany, setIdentity, setLogo, setColor, setMarketing,
    hireExec, fireExec, launchFranchise, buyRival, offerRival, rivalChance, takeLoan, repayLoan,
    statsOf, adrOf, calcSat, calcOcc, totalRooms, companyValue, yearlyAwards, fireEvent, maybeEvent,
    setEvents: (v) => { eventsOn = !!v; }, eventsOn: () => eventsOn,
    screenHotel, screenServices, screenRooms, screenMarket, screenListing, screenConnect, screenBuild, screenCityPick, screenDesigns, screenRivals, screenRival, screenFranchise, screenExecs,
    onUI, ui: onUI, rowA, infoRow, rivalRow, faceTag, personFor, paintFaces, fillRival, fillExec, fillHotel, fillListing, tabsHTML,
    artSrc, awardArt, designFee, buildQuote, buildArt: () => Object.assign({}, buildArt), DESIGN_COUNT, AWARD_ART,
  };
  boot();
})();
