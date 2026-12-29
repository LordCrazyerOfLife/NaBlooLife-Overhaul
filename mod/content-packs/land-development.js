/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.

Codigo propietario. Prohibida su copia, re-alojamiento, redistribucion o
reutilizacion total o parcial sin permiso escrito del autor.
*/
/* [mod] Land & Development (land-development.js): buy land, get permits, build, rent, sell.
 * Activities > Land & Development. Everything lives in state.ld (saved with the life):
 *   plots      land you own (bought from the yearly marketplace)
 *   projects   construction projects and finished buildings
 *   loans      land and construction loans, paid every year
 *   firms      NPC construction companies you can hire
 *   company    your own construction company (if you found one)
 *   holding    your property holding company (optional)
 *   execs      managers/executives on your payroll
 *   devs       NPC developers building the city
 *   district   land growth per district
 *   history    development log
 * Timeline: starts in 1970 and keeps going past 2026. Before 1970 the pack does nothing.
 * Debug: FL_LANDDEV.open(), FL_LANDDEV.listings(), FL_LANDDEV.data(), FL_LANDDEV.tick().
 */
(() => {
  "use strict";
  // own global: landlord.js already owns window.FL_LAND, so never use that name as the guard
  if (window.FL_LANDDEV) return;
  console.log("[land-development] file ok");

  // ------------------------------------------------------------------ small helpers
  const money = (n) =>
    typeof usd === "function" ? usd(Math.round(n)) : "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const dots = () => (typeof DOTS !== "undefined" ? DOTS : "");
  const back = () => (typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;");
  const ico = (code) => "emoji/" + code + ".png";
  const cityIco = (c, cc) => (window.FL_CITY_IMG && c ? FL_CITY_IMG.cityImg(c, cc) : ico("1f5fa-fe0f"));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const nm = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
  const round = (n) => Math.round(Number(n) || 0);
  const share = (n) => n.toLocaleString("en-US");

  const hash = (s) => {
    let h = 2166136261;
    for (let i = 0; i < String(s).length; i++) h = Math.imul(h ^ String(s).charCodeAt(i), 16777619) >>> 0;
    return h >>> 0;
  };
  const rng = (seed) => {
    let s = (seed >>> 0) || 1;
    return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0), s / 4294967296);
  };
  const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];
  const chance = (p) => Math.random() < p;

  const oldEra = () => {
    try {
      return typeof isOldEra === "function" && isOldEra();
    } catch {
      return false;
    }
  };
  const yearNow = () => {
    const y = (Number(state && state.birthYear) || 1970) + (Number(state && state.age) || 0);
    return Math.max(1970, y);
  };
  const priceLevel = () => {
    try {
      return (typeof PRICE_LVL !== "undefined" && PRICE_LVL[state.country]) || 1;
    } catch {
      return 1;
    }
  };
  // 1970 = 1. Land and building prices follow this curve, then the country price level.
  const CURVE = [
    [1970, 1],
    [1980, 2.2],
    [1990, 3.6],
    [2000, 5.2],
    [2010, 7.8],
    [2020, 10.6],
    [2026, 13.2],
  ];
  const eraMult = (y) => {
    for (let i = 1; i < CURVE.length; i++)
      if (y <= CURVE[i][0]) {
        const [y0, v0] = CURVE[i - 1],
          [y1, v1] = CURVE[i];
        return v0 + ((y - y0) / (y1 - y0)) * (v1 - v0);
      }
    return CURVE[CURVE.length - 1][1];
  };
  // mortgage / construction loan interest by year
  const RATE = [
    [1970, 0.085],
    [1980, 0.135],
    [1990, 0.1],
    [2000, 0.075],
    [2010, 0.05],
    [2020, 0.035],
    [2026, 0.055],
  ];
  const rateNow = () => {
    const y = yearNow();
    for (let i = 1; i < RATE.length; i++)
      if (y <= RATE[i][0]) {
        const [y0, v0] = RATE[i - 1],
          [y1, v1] = RATE[i];
        return v0 + ((y - y0) / (y1 - y0)) * (v1 - v0);
      }
    return RATE[RATE.length - 1][1];
  };

  // ------------------------------------------------------------------ catalogs
  const LAND = [
    ["residential", "Residential land", "residential", 55, "1f3e0"],
    ["commercial", "Commercial land", "commercial", 165, "1f3e2"],
    ["industrial", "Industrial land", "industrial", 52, "1f3d7-fe0f"],
    ["agricultural", "Agricultural land", "agricultural", 6, "1f33b"],
    ["hospitality", "Hospitality land", "hospitality", 230, "1f3d6-fe0f"],
    ["entertainment", "Entertainment land", "entertainment", 190, "1f3ad"],
    ["coastal", "Coastal land", "hospitality", 330, "1f30a"],
    ["mixed", "Mixed-use land", "mixed", 220, "1f3d8-fe0f"],
    ["rural", "Rural land", "agricultural", 3, "1f333"],
    ["luxury", "Luxury development land", "residential", 520, "1f3f0"],
  ].map(([id, name, zone, base, icon]) => ({ id, name, zone, base, icon: ico(icon) }));
  const LAND_BY = new Map(LAND.map((l) => [l.id, l]));

  const DISTRICTS = [
    ["Old Town", 0.85, 1],
    ["Riverside", 1.1, 1],
    ["Harbor District", 0.95, 1],
    ["Northgate", 1.2, 1],
    ["Westpark", 1.05, 1],
    ["The Heights", 1.4, 1],
    ["Eastfield", 0.9, 1],
    ["Sunset Hills", 1.3, 1],
    ["Industrial Row", 0.8, 0.8],
    ["Lakeside", 1.15, 1],
    ["Green Acres", 0.6, 0.9],
    ["Midtown", 1.25, 1],
  ];

  // id, name, group, zone, from, cost/m2 (1970 US$), value x cost, yield % of value, m2 per unit, icon, max floors
  const TYPES = [
    ["house", "House", "Residential", "residential", 1970, 42, 1.3, 5, 150, "1f3e0", 3],
    ["townhouse", "Townhouse", "Residential", "residential", 1970, 48, 1.25, 5.4, 110, "1f3d8-fe0f", 3],
    ["apartment", "Apartment building", "Residential", "residential", 1970, 52, 1.15, 6.2, 80, "1f3e2", 12],
    ["condo", "Condominium", "Residential", "residential", 1980, 62, 1.2, 6, 90, "1f3d7-fe0f", 20],
    ["mansion", "Luxury mansion", "Residential", "residential", 1970, 95, 1.45, 3.6, 400, "1f3f0", 3],
    ["penthouse", "Penthouse development", "Residential", "residential", 1995, 110, 1.5, 5.2, 250, "1f305", 25],
    ["complex", "Residential complex", "Residential", "residential", 1985, 48, 1.2, 6.4, 85, "1f3e1", 8],
    ["gated", "Gated community", "Residential", "residential", 1990, 58, 1.35, 5.6, 200, "1f3e1", 4],

    ["office", "Office building", "Commercial", "commercial", 1970, 70, 1.25, 8.2, 70, "1f3e2", 40],
    ["retail", "Retail store", "Commercial", "commercial", 1970, 55, 1.15, 8.5, 120, "1f3ea", 3],
    ["supermarket", "Supermarket", "Commercial", "commercial", 1975, 50, 1.1, 7.4, 900, "1f6d2", 2],
    ["restaurant", "Restaurant", "Commercial", "commercial", 1970, 85, 1.2, 9, 250, "1f37d-fe0f", 2],
    ["bizcenter", "Business center", "Commercial", "commercial", 1980, 78, 1.3, 8.4, 90, "1f3d7-fe0f", 25],
    ["mall", "Shopping mall", "Commercial", "commercial", 1975, 60, 1.35, 8.8, 700, "1f3f0", 4],
    ["hq", "Corporate headquarters", "Commercial", "commercial", 1985, 95, 1.4, 7.8, 65, "1f3e2", 45],
    ["commcomplex", "Commercial complex", "Commercial", "commercial", 1990, 72, 1.3, 8.6, 110, "1f3d7-fe0f", 15],

    ["cinema", "Cinema", "Entertainment", "entertainment", 1970, 80, 1.15, 9.5, 200, "1f3ac", 3],
    ["theater", "Theater", "Entertainment", "entertainment", 1970, 88, 1.15, 9, 300, "1f3ad", 3],
    ["lounge", "Lounge", "Entertainment", "entertainment", 1975, 90, 1.15, 10, 220, "1f378", 2],
    ["nightclub", "Nightclub", "Entertainment", "entertainment", 1975, 95, 1.2, 12, 300, "1f3b6", 3],
    ["musicvenue", "Music venue", "Entertainment", "entertainment", 1980, 85, 1.2, 10.5, 400, "1f3a4", 4],
    ["eventvenue", "Event venue", "Entertainment", "entertainment", 1985, 82, 1.2, 9.5, 500, "1f3ad", 4],
    ["arena", "Concert arena", "Entertainment", "entertainment", 1990, 105, 1.35, 9, 900, "1f3c6", 6],
    ["casino", "Casino", "Entertainment", "entertainment", 1978, 120, 1.3, 14, 350, "1f3b0", 6],

    ["hotel", "Hotel", "Hospitality", "hospitality", 1970, 90, 1.25, 10, 90, "1f3db-fe0f", 20],
    ["boutique", "Boutique hotel", "Hospitality", "hospitality", 1980, 110, 1.3, 9.5, 110, "1f3db-fe0f", 8],
    ["resort", "Luxury resort", "Hospitality", "hospitality", 1975, 120, 1.35, 10.5, 150, "1f3d6-fe0f", 6],
    ["beach", "Beach resort", "Hospitality", "hospitality", 1980, 130, 1.35, 11, 140, "1f3d6-fe0f", 5],
    ["vacation", "Vacation complex", "Hospitality", "hospitality", 1985, 100, 1.25, 9.5, 130, "1f3d5-fe0f", 5],
    ["club", "Private club", "Hospitality", "hospitality", 1970, 105, 1.2, 9, 400, "1f378", 3],

    ["warehouse", "Warehouse", "Industrial", "industrial", 1970, 32, 1.1, 9, 1200, "1f3d7-fe0f", 3],
    ["factory", "Factory", "Industrial", "industrial", 1970, 40, 1.15, 10, 1500, "1f3d7-fe0f", 3],
    ["manufacturing", "Manufacturing facility", "Industrial", "industrial", 1970, 45, 1.2, 10.5, 1600, "1f3d7-fe0f", 3],
    ["distribution", "Distribution center", "Industrial", "industrial", 1980, 36, 1.1, 9.5, 2000, "1f3d7-fe0f", 2],
    ["logistics", "Logistics facility", "Industrial", "industrial", 1990, 38, 1.1, 9.5, 2200, "1f69a", 2],

    ["farm", "Farm", "Agricultural", "agricultural", 1970, 6, 1.2, 8, 5000, "1f33b", 2],
    ["ranch", "Ranch", "Agricultural", "agricultural", 1970, 5, 1.2, 7, 8000, "1f402", 2],
    ["greenhouse", "Greenhouse", "Agricultural", "agricultural", 1975, 22, 1.15, 12, 1500, "1f966", 2],
    ["livestock", "Livestock facility", "Agricultural", "agricultural", 1970, 12, 1.15, 9, 4000, "1f402", 2],
    ["agstate", "Agricultural estate", "Agricultural", "agricultural", 1970, 9, 1.25, 8.5, 6000, "1f334", 2],

    ["gym", "Gym", "Sports", "commercial", 1975, 65, 1.1, 9, 250, "1f3cb-fe0f", 3],
    ["academy", "Sports academy", "Sports", "commercial", 1985, 70, 1.15, 8.5, 400, "1f3c5", 3],
    ["football", "Football facility", "Sports", "commercial", 1980, 55, 1.2, 8, 2000, "1f3c8", 3],
    ["basketball", "Basketball arena", "Sports", "commercial", 1985, 85, 1.25, 8.5, 1200, "1f3c0", 4],
    ["stadium", "Stadium", "Sports", "commercial", 1970, 110, 1.4, 9, 3500, "1f3c6", 5],
    ["motorsport", "Motorsport facility", "Sports", "commercial", 1970, 60, 1.3, 8, 6000, "1f3ce-fe0f", 2],
  ].map(([id, name, group, zone, from, cost, valueMult, yieldPct, unitArea, icon, floorsMax]) => ({
    id,
    name,
    group,
    zone,
    from,
    cost,
    valueMult,
    yield: yieldPct / 100,
    unitArea,
    icon: ico(icon),
    floorsMax,
  }));
  const TYPE_BY = new Map(TYPES.map((t) => [t.id, t]));
  const groupsList = () => [...new Set(TYPES.map((t) => t.group))];

  const STYLES = [
    ["modern", "Modern", 1970, 1],
    ["traditional", "Traditional", 1970, 0.95],
    ["brutalist", "Brutalist", 1970, 1.02],
    ["classic", "Classic", 1970, 1.05],
    ["colonial", "Colonial Revival", 1970, 1],
    ["mediterranean", "Mediterranean", 1975, 1.06],
    ["tropical", "Tropical", 1975, 1.04],
    ["artdeco", "Art Deco", 1980, 1.08],
    ["contemporary", "Contemporary", 1985, 1.1],
    ["minimalist", "Minimalist", 1990, 1.06],
    ["luxury", "Luxury", 1990, 1.3],
    ["industrial", "Industrial", 2000, 1.02],
  ].map(([id, name, from, mult]) => ({ id, name, from, mult }));
  const STYLE_BY = new Map(STYLES.map((s) => [s.id, s]));

  const QUALITY = {
    standard: { name: "Standard", mult: 1, rent: 1 },
    premium: { name: "Premium", mult: 1.35, rent: 1.25 },
    luxury: { name: "Luxury", mult: 1.8, rent: 1.6 },
  };
  const AMEN = {
    parking: { name: "Parking", cost: 0.04, value: 0.03, rent: 0.04, from: 1970 },
    pool: { name: "Swimming pool", cost: 0.05, value: 0.04, rent: 0.05, from: 1970 },
    garden: { name: "Gardens", cost: 0.02, value: 0.02, rent: 0.02, from: 1970 },
    security: { name: "Security facilities", cost: 0.03, value: 0.02, rent: 0.03, from: 1970 },
    elevator: { name: "Elevators", cost: 0.06, value: 0.05, rent: 0.03, from: 1970 },
    gym: { name: "Recreational spaces", cost: 0.05, value: 0.04, rent: 0.05, from: 1975 },
    smart: { name: "Smart building systems", cost: 0.08, value: 0.08, rent: 0.07, from: 2010 },
    green: { name: "Sustainable construction", cost: 0.07, value: 0.09, rent: 0.05, from: 2010 },
  };

  const ARCH = [
    { name: "Local architect", fee: 0.02, value: 0.01 },
    { name: "Renowned architect", fee: 0.06, value: 0.07 },
    { name: "Starchitect", fee: 0.12, value: 0.16 },
  ];
  const ENG = [
    { name: "Standard engineers", fee: 0.015, inspect: 0.04 },
    { name: "Specialist engineers", fee: 0.04, inspect: 0.14 },
  ];

  const FIRM_NAMES = ["Kessler Group", "Brennan & Sons", "Ortega Builders", "Halcyon Construction", "Vance Contracting", "Meridian Works", "Pioneer Structures", "Cobalt Build"];
  const DEV_NAMES = ["Aurelius Development", "Blackstone Estates", "Corbin Properties", "Delmar Group", "Ferro Holdings", "Grantham Partners", "Kingsley Estates", "Vantage Realty"];
  const EXEC_NAMES = ["M. Alvarez", "J. Whitfield", "R. Okafor", "L. Chen", "S. Marchetti", "D. Kowalski", "A. Beaumont", "P. Nwosu"];

  // ------------------------------------------------------------------ state
  function D() {
    if (!state.ld) state.ld = {};
    const d = state.ld;
    d.plots ||= [];
    d.projects ||= [];
    d.loans ||= [];
    d.firms ||= [];
    d.devs ||= [];
    d.execs ||= [];
    d.district ||= {};
    d.history ||= [];
    d.company ??= null;
    d.holding ??= null;
    d.home ??= null;
    d.investor ??= null;
    d.acquired ||= [];
    d.risk ||= [];
    d.rep ??= 60;
    d.mayorBlockUntil ??= 0;
    d.protestUntil ??= 0;
    d.seed ??= hash(`${state.country || ""}|${state.city || ""}|${state.lifeId || ""}`);
    d.lastYear ??= 0;
    d.nextId ??= 1;
    return d;
  }
  const newId = (pre) => `${pre}-${Date.now().toString(36)}-${(D().nextId++).toString(36)}`;
  const logLine = (text) => {
    const d = D();
    d.history.unshift({ year: yearNow(), text });
    if (d.history.length > 200) d.history.length = 200;
  };
  const pay = (n) => {
    if (state.money < n) return false;
    state.money -= n;
    try {
      renderStats();
    } catch {}
    return true;
  };
  const earn = (n) => {
    state.money += n;
    try {
      renderStats();
    } catch {}
  };
  const sayIt = (s) => {
    try {
      say(s);
    } catch {}
  };

  // ------------------------------------------------------------------ land market
  function districtsFor() {
    const d = D();
    if (!d.city || d.city.name !== (state.city || "") + "|" + (state.country || "")) {
      const r = rng(D().seed);
      const pool = DISTRICTS.slice();
      const list = [];
      const n = state.city ? 8 : 6;
      for (let i = 0; i < n && pool.length; i++) {
        const [name, g, infra] = pool.splice(Math.floor(r() * pool.length), 1)[0];
        list.push({ name, base: g, infra });
      }
      d.city = { name: (state.city || "") + "|" + (state.country || ""), list };
    }
    return d.city.list;
  }
  const growthOf = (name) => {
    const d = D();
    return d.district[name] || 1;
  };
  const ppmOf = (land, district, y, cond) => {
    const base = LAND_BY.get(land.cat || land.id) || LAND[0];
    const profile = districtsFor().find((x) => x.name === district);
    const g = growthOf(district) * (profile ? profile.base : 1);
    const c = 0.75 + clamp(Number(cond) || 70, 0, 100) / 400;
    return Math.max(1, Math.round(base.base * eraMult(y) * priceLevel() * g * c * 10) / 10);
  };
  function infraFor(y, r) {
    const out = [];
    if (r() < 0.92) out.push("Road access");
    if (r() < 0.88) out.push("Electricity");
    if (r() < 0.8) out.push("Water");
    if (y >= 1975 && r() < 0.65) out.push("Sewage");
    if (y >= 1985 && r() < 0.55) out.push("Public transport");
    if (y >= 2005 && r() < 0.5) out.push("Fibre internet");
    return out;
  }
  function listings() {
    const d = D();
    const y = yearNow();
    const r = rng(d.seed + y * 7919);
    const ds = districtsFor();
    const out = [];
    for (let i = 0; i < 12; i++) {
      const land = pick(r, LAND);
      const dist = pick(r, ds);
      let area;
      if (["rural", "agricultural", "industrial"].includes(land.id)) area = 2000 + Math.floor(r() * 48000);
      else if (["coastal", "luxury", "hospitality", "entertainment", "mixed"].includes(land.id)) area = 500 + Math.floor(r() * 8000);
      else area = 300 + Math.floor(r() * 9000);
      area = Math.round(area / 50) * 50;
      const w = Math.max(10, Math.round(Math.sqrt(area) * (0.7 + r() * 0.6)));
      const dep = Math.max(8, Math.round(area / w));
      const cond = 45 + Math.floor(r() * 56);
      const ppm = ppmOf(land, dist.name, y, cond);
      out.push({
        id: `l-${y}-${i}`,
        cat: land.id,
        zone: land.zone,
        city: state.city || "the city",
        country: state.country || "",
        district: dist.name,
        w,
        dep,
        area,
        cond,
        ppm,
        price: Math.round(area * ppm),
        infra: infraFor(y, r),
        year: y,
      });
    }
    const ownedIds = new Set(d.plots.map((p) => p.id));
    return out.filter((p) => !ownedIds.has(p.id));
  }
  const landValue = (plot) => Math.round(plot.area * ppmOf(plot, plot.district, yearNow(), plot.cond));
  const landName = (plot) => `${(LAND_BY.get(plot.cat) || LAND[0]).name} in ${plot.district}`;

  // ------------------------------------------------------------------ construction firms / NPCs
  function firms() {
    const d = D();
    if (d.firms.length) return d.firms;
    const r = rng(d.seed + 4241);
    d.firms = FIRM_NAMES.slice(0, 6).map((name, i) => ({
      id: "f" + i,
      name,
      rep: 45 + Math.floor(r() * 50),
      exp: 10 + Math.floor(r() * 35),
      price: 0.88 + r() * 0.38,
      speed: 1 + (r() < 0.3 ? 1 : 0) + (r() < 0.5 ? 1 : 0),
      capacity: 2 + Math.floor(r() * 4),
      reliability: 0.5 + r() * 0.45,
      built: Math.floor(r() * 60),
    }));
    return d.firms;
  }
  const firmById = (id) => firms().find((f) => f.id === id) || null;
  const jobsOf = (id) => D().projects.filter((p) => !p.done && p.firm === id).length;

  function devs() {
    const d = D();
    if (d.devs.length) return d.devs;
    const r = rng(d.seed + 991);
    d.devs = DEV_NAMES.slice(0, 5).map((name, i) => ({
      id: "d" + i,
      name,
      cash: Math.round((3e6 + r() * 2e7) * (1 + i * 0.2)),
      rep: 40 + Math.floor(r() * 50),
      land: Math.floor(r() * 3),
      built: Math.floor(r() * 8),
      focus: pick(r, ["residential", "commercial", "hospitality", "mixed", "industrial"]),
      district: pick(r, districtsFor()).name,
    }));
    return d.devs;
  }

  // ------------------------------------------------------------------ permits
  function permitNeed(plot) {
    const y = yearNow();
    const zone = plot.zone;
    const commercial = ["commercial", "entertainment", "hospitality", "mixed"].includes(zone);
    const cost = Math.round(
      Math.max(1500, landValue(plot) * (commercial ? 0.012 : 0.006) * (y >= 2000 ? 1.3 : 1)),
    );
    return {
      required: true,
      cost,
      years: y < 1980 ? 1 : y < 2000 ? 1 : 2,
      env: zone === "industrial" || zone === "hospitality" || zone === "entertainment",
      license: zone === "entertainment" || zone === "hospitality",
      commercial,
    };
  }
  function permitChance(plot) {
    const y = yearNow();
    if (y < nm(D().mayorBlockUntil) || y < nm(D().protestUntil)) return 0.05;
    let p = plot.zone === "industrial" ? 0.72 : 0.8;
    if (y >= 2000) p -= 0.12;
    if (y >= 2015) p -= 0.05;
    if (plot.cond < 50) p -= 0.05;
    if (plot.infra && plot.infra.length >= 4) p += 0.05;
    if (D().company) p += 0.05;
    return clamp(p, 0.35, 0.95);
  }

  // ------------------------------------------------------------------ estimate
  function est(plot, cfg) {
    const t = TYPE_BY.get(cfg.type);
    if (!t) return null;
    const y = yearNow();
    const gfa = Math.round((plot.area * cfg.coverage) / 100) * cfg.floors;
    const style = STYLE_BY.get(cfg.style) || STYLES[0];
    const qual = QUALITY[cfg.quality] || QUALITY.standard;
    let amenShare = 0,
      valueBonus = 0,
      rentBonus = 0;
    for (const k of Object.keys(cfg.amens || {}))
      if (cfg.amens[k] && AMEN[k] && y >= AMEN[k].from) {
        amenShare += AMEN[k].cost;
        valueBonus += AMEN[k].value;
        rentBonus += AMEN[k].rent;
      }
    const arch = ARCH[cfg.arch || 0] || ARCH[0];
    const eng = ENG[cfg.eng || 0] || ENG[0];
    const fees = arch.fee + eng.fee + (cfg.pm ? 0.03 : 0);
    const budget =
      Math.round(
        (gfa * t.cost * eraMult(y) * priceLevel() * style.mult * qual.mult * (1 + amenShare + fees)) / 1000,
      ) * 1000;
    const costPerM2 = Math.round(budget / Math.max(1, gfa));
    const value = Math.round(budget * t.valueMult * (1 + valueBonus + arch.value) * (0.85 + cfg.floors / 40));
    const units = Math.max(1, Math.floor(gfa / t.unitArea));
    return {
      gfa,
      budget,
      costPerM2,
      value,
      units,
      rentBonus,
      monthlyRent: Math.max(1, Math.round((value * t.yield) / Math.max(1, units) / 12)),
    };
  }

  // ------------------------------------------------------------------ screens
  function openScreen(title, backFn, html) {
    if (typeof sList === "undefined" || typeof screen === "undefined") return;
    sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    sBack.innerHTML = back();
    sBack.onclick = backFn;
    sList.innerHTML = html;
    sList.scrollTop = 0;
    screen.classList.add("open");
  }
  // the dashboard is entered from Occupation > Special Careers
  const dashboardBack = () => {
    try {
      if (typeof openSpecialCareers === "function") return openSpecialCareers();
    } catch {}
    return typeof openActivities === "function" ? openActivities() : screen.classList.remove("open");
  };

  const projectValue = (p) => (p.done ? Math.round(p.value) : Math.round(p.spent || 0));
  const buildingCount = () => D().projects.filter((p) => p.done).length;
  const openProjects = () => D().projects.filter((p) => !p.done);

  function totals() {
    const d = D();
    const land = d.plots.reduce((a, p) => a + landValue(p), 0);
    const built = d.projects.filter((p) => p.done).reduce((a, p) => a + projectValue(p), 0);
    const debt = d.loans.reduce((a, l) => a + Math.max(0, l.balance), 0);
    let income = 0,
      expenses = 0;
    for (const p of d.projects) {
      if (!p.done) continue;
      income += yearlyIncome(p);
      expenses += yearlyCost(p);
    }
    for (const p of d.plots) expenses += Math.round(landValue(p) * 0.005);
    return { land, built, debt, income, expenses, net: land + built - debt };
  }
  const annualLoanDue = () => D().loans.reduce((a, l) => a + loanPayment(l), 0);

  // ------------------------------------------------------------------ dashboard
  function open() {
    if (oldEra()) {
      try {
        notice("Land & Development", "Land development starts in 1970. This life is in an earlier era.", null, true);
      } catch {}
      return;
    }
    const d = D();
    districtsFor();
    firms();
    devs();
    const t = totals();
    const proj = openProjects().length;
    const perm = d.plots.filter((p) => p.permit && p.permit.status === "pending").length;
    const row = (k, icon, name, sub, badge) =>
      `<div class="row" data-ld="${k}"><img src="${icon}" alt=""><div class="t"><b>${name}</b><span>${sub}</span></div>${
        badge ? `<span style="margin-left:auto;font-size:12px;opacity:.75">${badge}</span>` : ""
      }${chev()}</div>`;
    const html =
      `<div class="row" style="cursor:default;background:rgba(255,255,255,.02)"><img src="${ico("1f4b0")}" alt=""><div class="t"><b>Net worth</b><span>Land ${money(t.land)} · Buildings ${money(t.built)} · Debt ${money(t.debt)}</span></div></div>` +
      `<div class="sec">Land</div>` +
      row("market", cityIco(state.city, state.country), "Land Marketplace", `${listings().length} plots for sale in ${esc(state.city || "the city")}`) +
      row("myland", ico("1f333"), "My Land", `${d.plots.length} plot${d.plots.length === 1 ? "" : "s"} · ${money(t.land)} value`) +
      `<div class="sec">Development</div>` +
      row("projects", ico("1f3d7-fe0f"), "Construction Projects", proj ? `${proj} under construction` : "Start a project on your land", proj ? String(proj) : "") +
      row("permits", ico("1f4dc"), "Building Permits", perm ? `${perm} waiting for approval` : "Apply and track permits", perm ? String(perm) : "") +
      row("contractors", ico("1f477"), "Contractors", d.company ? `Your own firm: ${esc(d.company.name)}` : `${firms().length} firms available`) +
      `<div class="sec">Real Estate</div>` +
      row("portfolio", ico("1f3e2"), "Property Portfolio", `${buildingCount()} building${buildingCount() === 1 ? "" : "s"} · ${money(t.built)}`) +
      row("rentals", ico("1f4b0"), "Rental Management", `${money(t.income)} a year in, ${money(t.expenses)} out`) +
      row("agri", ico("1f33b"), "Agricultural Properties", `${d.projects.filter((p) => p.done && p.group === "Agricultural").length} working`) +
      `<div class="sec">Companies & City</div>` +
      row("companies", ico("1f3e6"), "Real Estate Companies", d.holding ? esc(d.holding.name) : "Holding company, executives") +
      row("city", cityIco(state.city, state.country), "City Development", `${districtsFor().length} districts · land index ${growthOf(districtsFor()[0].name).toFixed(2)}`) +
      row("history", ico("1f4c5"), "Development History", `${d.history.length} entr${d.history.length === 1 ? "y" : "ies"}`) +
      row("fin", ico("1f4c8"), "Financial Performance", `Net ${money(t.income - t.expenses)} a year`) +
      `<div class="sec">Shady deals</div>` +
      row("risk", ico("1f575-fe0f"), "Risky Moves", `Public image ${Math.round(nm(d.rep))}/100 · ${d.risk.filter((x) => !x.done).length} consequence${d.risk.filter((x) => !x.done).length === 1 ? "" : "s"} pending`) +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">Land prices follow the city, the year and the district. Every loan is paid each year you age up.</div>`;
    openScreen("LAND & DEVELOPMENT", dashboardBack, html);
    const go = (k, fn) => {
      const el = sList.querySelector(`[data-ld="${k}"]`);
      if (el)
        el.onclick = () => {
          typeof play === "function" && play("choice");
          fn();
        };
    };
    go("market", market);
    go("myland", myLand);
    go("projects", projectsScreen);
    go("permits", permitsScreen);
    go("risk", riskMenu);
    go("contractors", contractors);
    go("portfolio", portfolio);
    go("rentals", rentalScreen);
    go("agri", agriScreen);
    go("companies", companiesScreen);
    go("city", cityScreen);
    go("history", historyScreen);
    go("fin", finScreen);
  }

  // ------------------------------------------------------------------ marketplace
  function market() {
    const list = listings();
    const y = yearNow();
    const html =
      `<div class="sec">For sale in ${esc(state.city || "the city")} · ${y}</div>` +
      (list.length
        ? list
            .map(
              (p) =>
                `<div class="row" data-ld-buy="${p.id}"><img src="${(LAND_BY.get(p.cat) || LAND[0]).icon}" alt=""><div class="t"><b>${esc(
                  (LAND_BY.get(p.cat) || LAND[0]).name,
                )} · ${esc(p.district)}</b><span>${share(p.area)} m² · ${money(p.ppm)}/m² · ${money(p.price)}</span></div>${chev()}</div>`,
            )
            .join("")
        : `<div class="mm-foot" style="padding:14px">Everything is sold for this year. Come back after you age up.</div>`) +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">Prices change every year with the city, the district and the economy.${y < 2000 ? " Listings come from newspaper ads and brokers." : " Listings are also online."}</div>`;
    openScreen("LAND MARKETPLACE", open, html);
    sList.querySelectorAll("[data-ld-buy]").forEach((el) => {
      el.onclick = () => {
        typeof play === "function" && play("choice");
        const p = listings().find((x) => x.id === el.dataset.ldBuy);
        if (!p) return market();
        listingCard(p);
      };
    });
  }

  function listingCard(p) {
    const land = LAND_BY.get(p.cat) || LAND[0];
    const down = Math.round(p.price * 0.2);
    const rate = rateNow();
    const loan = p.price - down;
    jCard({
      tag: "Land",
      iconSrc: land.icon,
      title: `${land.name} · ${p.district}`,
      close: market,
      lead: `${share(p.area)} m² of ${land.name.toLowerCase()} in ${p.district}, ${esc(p.city)}. Zoned ${p.zone}.`,
      rows: [
        ["Plot ID", p.id.toUpperCase()],
        ["Dimensions", `${p.w} m × ${p.dep} m`],
        ["Area", `${share(p.area)} m²`],
        ["Price", money(p.price)],
        ["Price per m²", money(p.ppm)],
        ["Zoning", p.zone.replace(/^\w/, (c) => c.toUpperCase())],
        ["Condition", `${p.cond}/100`],
        ["Infrastructure", p.infra.length ? p.infra.join(", ") : "None — you must connect it"],
        ["Cash purchase", money(p.price)],
        ["Mortgage", `${money(down)} down + ${money(Math.round((loan * rate) / (1 - Math.pow(1 + rate, -15))))} a year (15 years)`],
      ],
      choices: [
        [
          `Buy with cash — ${money(p.price)}`,
          () => buyLand(p, "cash"),
        ],
        [
          `Buy with a mortgage — ${money(down)} down`,
          () => buyLand(p, "loan"),
        ],
        ["Not this one", market],
      ],
    });
  }

  function buyLand(p, how) {
    if (state.age < 18) return notice("Too young", "You must be 18 to buy land in your name.", null, true);
    const d = D();
    if (d.plots.some((x) => x.id === p.id)) return notice("Already yours", "You own that plot.", market, true);
    if (how === "cash") {
      if (!pay(p.price)) return notice("Not enough", `You need ${money(p.price)} for this plot.`, null, false);
    } else {
      const down = Math.round(p.price * 0.2);
      if (!pay(down)) return notice("Not enough", `You need ${money(down)} for the down payment.`, null, false);
      const rate = rateNow();
      const years = 15;
      const balance = p.price - down;
      d.loans.push({
        id: newId("loan"),
        kind: "land",
        name: landName(p),
        principal: balance,
        balance,
        rate,
        years: years,
        yearsLeft: years,
        property: { kind: "plot", id: p.id },
      });
    }
    const plot = { ...p, bought: yearNow(), owner: "you", permit: null, price: p.price };
    d.plots.push(plot);
    sayIt(`I bought ${landName(p)} for ${money(p.price)}${how === "loan" ? " with a mortgage" : ""}.`);
    logLine(`Bought ${share(p.area)} m² in ${p.district} for ${money(p.price)}.`);
    market();
    notice(
      "Land is yours",
      `${landName(p)} is yours. Apply for a permit, then plan what to build.${how === "loan" ? " The mortgage is paid every year." : ""}`,
      null,
      true,
    );
  }

  // ------------------------------------------------------------------ my land
  function myLand() {
    const d = D();
    const html =
      `<div class="sec">Your land</div>` +
      (d.plots.length
        ? d.plots
            .map((p) => {
              const proj = d.projects.find((x) => x.plotId === p.id && !x.done);
              return `<div class="row" data-ld-plot="${p.id}"><img src="${(LAND_BY.get(p.cat) || LAND[0]).icon}" alt=""><div class="t"><b>${esc(
                landName(p),
              )}</b><span>${share(p.area)} m² · worth ${money(landValue(p))} · ${
                proj ? "under construction" : p.permit ? "permit: " + p.permit.status : "vacant"
              }</span></div>${chev()}</div>`;
            })
            .join("")
        : `<div class="mm-foot" style="padding:14px">No land yet. Buy a plot in the Land Marketplace.</div>`) +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">Land taxes are 0.5% of value a year. Vacant land still gains value as the city grows.</div>`;
    openScreen("MY LAND", open, html);
    sList.querySelectorAll("[data-ld-plot]").forEach((el) => {
      el.onclick = () => {
        typeof play === "function" && play("choice");
        const p = d.plots.find((x) => x.id === el.dataset.ldPlot);
        if (p) plotCard(p);
      };
    });
  }

  function plotCard(p) {
    const d = D();
    const need = permitNeed(p);
    const proj = d.projects.find((x) => x.plotId === p.id && !x.done);
    const permitText = p.permit
      ? p.permit.status === "pending"
        ? `Waiting (applied ${p.permit.year})`
        : p.permit.status === "approved"
          ? "Approved"
          : "Rejected"
      : need.required
        ? "Not applied"
        : "Not needed";
    jCard({
      tag: "My Land",
      iconSrc: (LAND_BY.get(p.cat) || LAND[0]).icon,
      title: landName(p),
      close: myLand,
      lead: `${share(p.w)} m × ${share(p.dep)} m. Bought in ${p.bought}. Zoned ${p.zone}.`,
      rows: [
        ["Area", `${share(p.area)} m²`],
        ["Bought for", money(p.price)],
        ["Value now", money(landValue(p))],
        ["Condition", `${p.cond}/100`],
        ["Infrastructure", p.infra.length ? p.infra.join(", ") : "None"],
        ["Permit", permitText],
        ["Project", proj ? `${proj.name} (${stageName(proj)})` : "None"],
      ],
      choices: [
        proj
          ? ["View the project", () => projectCard(proj)]
          : p.permit && p.permit.status === "approved"
            ? ["Plan a building", () => planScreen(p)]
            : [
                p.permit && p.permit.status === "pending" ? "Permit is with the city" : `Apply for a permit — ${money(need.cost)}`,
                () => applyPermit(p),
              ],
        ["Sell the land", () => sellLandCard(p)],
        ["Back", myLand],
      ],
    });
  }

  function applyPermit(p) {
    const need = permitNeed(p);
    if (p.permit && p.permit.status === "pending") return notice("Already waiting", "The city is still reviewing your permit.", null, true);
    if (!pay(need.cost)) return notice("Not enough", `A permit application costs ${money(need.cost)}.`, null, false);
    p.permit = { status: "pending", year: yearNow(), years: need.years, cost: need.cost, env: need.env, license: need.license };
    logLine(`Applied for a building permit on ${landName(p)} (${money(need.cost)}).`);
    notice(
      "Application filed",
      `The planning office has your application. It takes about ${need.years} year${need.years === 1 ? "" : "s"}${
        need.env ? ", plus an environmental review" : ""
      }. You will hear back when you age up.`,
      () => plotCard(p),
      true,
    );
  }

  function sellLandCard(p) {
    const value = Math.round(landValue(p) * 0.93);
    if (D().projects.some((x) => x.plotId === p.id && !x.done))
      return notice("Project running", "You cannot sell land with a project on it.", null, true);
    jCard({
      tag: "My Land",
      iconSrc: (LAND_BY.get(p.cat) || LAND[0]).icon,
      title: "Sell " + landName(p),
      close: myLand,
      lead: "A broker takes 7% of the sale. You keep the rest.",
      rows: [
        ["Value", money(landValue(p))],
        ["Broker fee", money(landValue(p) - value)],
        ["You receive", money(value)],
      ],
      choices: [
        [
          `Sell for ${money(value)}`,
          () => {
            const d = D();
            const i = d.plots.findIndex((x) => x.id === p.id);
            if (i >= 0) d.plots.splice(i, 1);
            for (const l of d.loans) if (l.property && l.property.kind === "plot" && l.property.id === p.id) l.balance = 0;
            earn(value);
            sayIt(`I sold my land in ${p.district} for ${money(value)}.`);
            logLine(`Sold ${share(p.area)} m² in ${p.district} for ${money(value)}.`);
            myLand();
            notice("Sold", `The land is gone and ${money(value)} is in your account.`, null, true);
          },
        ],
        ["Keep it", myLand],
      ],
    });
  }

  // ------------------------------------------------------------------ planning
  let planCfg = null;
  function planFor(p) {
    if (!planCfg || planCfg.plotId !== p.id)
      planCfg = { plotId: p.id, type: null, floors: 1, coverage: 40, style: "modern", quality: "standard", amens: {}, arch: 0, eng: 0, pm: false };
    if (!STYLE_BY.get(planCfg.style) || STYLE_BY.get(planCfg.style).from > yearNow()) planCfg.style = "modern";
    return planCfg;
  }
  function typeOk(t, p, y) {
    if (y < t.from) return false;
    if (p.zone === "mixed") return ["commercial", "residential", "entertainment", "hospitality", "commercial"].includes(t.zone);
    return t.zone === p.zone || p.zone === "mixed";
  }
  const casinoOk = () => {
    const banned = ["Saudi Arabia", "United Arab Emirates", "Qatar", "Kuwait", "Brunei", "Iran", "Pakistan"];
    return yearNow() >= 1978 && !banned.includes(state.country);
  };

  function planScreen(p) {
    const c = planFor(p);
    const t = c.type ? TYPE_BY.get(c.type) : null;
    const e = t ? est(p, c) : null;
    const groupRow = (g) => {
      const ok = TYPES.filter((x) => x.group === g && typeOk(x, p, yearNow()) && (x.id !== "casino" || casinoOk()));
      if (!ok.length) return "";
      return (
        `<div class="sec">${g}</div>` +
        ok
          .map(
            (x) =>
              `<div class="row${c.type === x.id ? " dis" : ""}" data-ld-type="${x.id}"><img src="${x.icon}" alt=""><div class="t"><b>${x.name}${x.from > 1970 ? ` <em>(from ${x.from})</em>` : ""}</b><span>${money(
                Math.round(x.cost * eraMult(yearNow()) * priceLevel()),
              )}/m² to build${c.type === x.id ? " · selected" : ""}</span></div>${c.type === x.id ? "" : chev()}</div>`,
          )
          .join("")
      );
    };
    const html =
      `<div class="row" style="cursor:default"><img src="${(LAND_BY.get(p.cat) || LAND[0]).icon}" alt=""><div class="t"><b>${esc(landName(p))}</b><span>${share(
        p.area,
      )} m² · zone ${p.zone} · permit ${p.permit ? p.permit.status : "?"}</span></div></div>` +
      groupsList().map(groupRow).join("") +
      (t
        ? `<div class="sec">Your plan</div>` +
          `<div class="row" data-ld-cfg="floors"><img src="${ico("1f3d7-fe0f")}" alt=""><div class="t"><b>Floors</b><span>${c.floors} (max ${t.floorsMax})</span></div>${chev()}</div>` +
          `<div class="row" data-ld-cfg="coverage"><img src="${ico("1f4d0")}" alt=""><div class="t"><b>Footprint</b><span>${c.coverage}% of the plot · ${share(Math.round((p.area * c.coverage) / 100))} m² per floor</span></div>${chev()}</div>` +
          `<div class="row" data-ld-cfg="style"><img src="${ico("1f3a8")}" alt=""><div class="t"><b>Architectural style</b><span>${STYLE_BY.get(c.style).name}</span></div>${chev()}</div>` +
          `<div class="row" data-ld-cfg="quality"><img src="${ico("2b50")}" alt=""><div class="t"><b>Interior quality</b><span>${QUALITY[c.quality].name}</span></div>${chev()}</div>` +
          `<div class="row" data-ld-cfg="amen"><img src="${ico("1f3cb-fe0f")}" alt=""><div class="t"><b>Extras</b><span>${Object.keys(c.amens).filter((k) => c.amens[k]).map((k) => AMEN[k].name).join(", ") || "None"}</span></div>${chev()}</div>` +
          `<div class="row" data-ld-cfg="arch"><img src="${ico("1f3a8")}" alt=""><div class="t"><b>Architect</b><span>${ARCH[c.arch || 0].name} · +${Math.round(ARCH[c.arch || 0].fee * 100)}% cost, +${Math.round(ARCH[c.arch || 0].value * 100)}% value</span></div>${chev()}</div>` +
          `<div class="row" data-ld-cfg="eng"><img src="${ico("1f4d0")}" alt=""><div class="t"><b>Engineers</b><span>${ENG[c.eng || 0].name} · inspections +${Math.round(ENG[c.eng || 0].inspect * 100)}%</span></div>${chev()}</div>` +
          `<div class="row" data-ld-cfg="pm"><img src="${ico("1f4bc")}" alt=""><div class="t"><b>Project manager</b><span>${c.pm ? "Hired · +1 stage a year" : "None"}</span></div>${chev()}</div>` +
          `<div class="row" data-ld-cfg="start"><img src="${ico("1f4b0")}" alt=""><div class="t"><b>Start the project</b><span>${money(e.budget)} · ${share(
            e.gfa,
          )} m² built · ${e.units} unit${e.units === 1 ? "" : "s"}</span></div>${dots()}</div>`
        : `<div class="mm-foot" style="padding:14px">Pick a building type for this plot. Zones limit what the city allows.</div>`) +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">Ten stages from planning to keys. Expect delays, material prices and contractor trouble.</div>`;
    openScreen("PLAN A BUILDING", () => plotCard(p), html);
    sList.querySelectorAll("[data-ld-type]").forEach((el) => {
      el.onclick = () => {
        if (el.classList.contains("dis")) return;
        typeof play === "function" && play("choice");
        const t2 = TYPE_BY.get(el.dataset.ldType);
        c.type = t2.id;
        c.floors = Math.min(c.floors || 1, t2.floorsMax);
        planCfg = c;
        planScreen(p);
      };
    });
    const cfg = (k, fn) => {
      const el = sList.querySelector(`[data-ld-cfg="${k}"]`);
      if (el)
        el.onclick = () => {
          typeof play === "function" && play("choice");
          fn();
        };
    };
    cfg("floors", () => {
      c.floors = c.floors >= t.floorsMax ? 1 : c.floors + 1;
      planScreen(p);
    });
    cfg("coverage", () => {
      const opts = [25, 40, 55, 70, 85];
      c.coverage = opts[(opts.indexOf(c.coverage) + 1) % opts.length];
      planScreen(p);
    });
    cfg("style", () => styleCard(p, c));
    cfg("quality", () => {
      const keys = Object.keys(QUALITY);
      c.quality = keys[(keys.indexOf(c.quality) + 1) % keys.length];
      planScreen(p);
    });
    cfg("amen", () => amenCard(p, c));
    cfg("arch", () => {
      c.arch = ((c.arch || 0) + 1) % ARCH.length;
      planScreen(p);
    });
    cfg("eng", () => {
      c.eng = ((c.eng || 0) + 1) % ENG.length;
      planScreen(p);
    });
    cfg("pm", () => {
      c.pm = !c.pm;
      planScreen(p);
    });
    cfg("start", () => startCard(p, c));
  }

  function styleCard(p, c) {
    const ok = STYLES.filter((s) => s.from <= yearNow());
    jCard({
      tag: "Design",
      iconSrc: ico("1f3a8"),
      title: "Architectural style",
      close: () => planScreen(p),
      lead: "The style changes the cost and the resale value. Some styles only exist from a certain year.",
      rows: ok.map((s) => [s.name, `cost ×${s.mult.toFixed(2)}`]),
      choices: ok.slice(0, 6).map((s) => [
        `${s.name}${s.id === c.style ? " · current" : ""}`,
        () => {
          c.style = s.id;
          planScreen(p);
        },
      ]),
    });
  }
  function amenCard(p, c) {
    const ok = Object.keys(AMEN).filter((k) => AMEN[k].from <= yearNow());
    jCard({
      tag: "Design",
      iconSrc: ico("1f3cb-fe0f"),
      title: "Extras",
      close: () => planScreen(p),
      lead: "Tap an extra to add or remove it. Each one adds cost and raises the value and the rent.",
      rows: ok.map((k) => [AMEN[k].name, `${c.amens[k] ? "Added" : "Not added"} · +${Math.round(AMEN[k].cost * 100)}% cost`]),
      choices: [
        ...ok.slice(0, 6).map((k) => [
          `${c.amens[k] ? "Remove" : "Add"} ${AMEN[k].name}`,
          () => {
            c.amens[k] = !c.amens[k];
            planScreen(p);
          },
        ]),
        ["Done", () => planScreen(p)],
      ],
    });
  }

  function startCard(p, c) {
    const t = TYPE_BY.get(c.type);
    const e = est(p, c);
    if (!t || !e) return planScreen(p);
    if (p.permit && p.permit.status !== "approved")
      return notice("Permit first", "The city must approve the permit before work starts.", () => plotCard(p), true);
    const down = Math.round(e.budget * 0.25);
    jCard({
      tag: "Project",
      iconSrc: t.icon,
      title: t.name,
      close: () => planScreen(p),
      lead: `${e.gfa} m² over ${c.floors} floor${c.floors === 1 ? "" : "s"} in ${p.district}. ${QUALITY[c.quality].name}, ${STYLE_BY.get(c.style).name}.`,
      rows: [
        ["Building type", `${t.name} (${t.group})`],
        ["Footprint", `${share(Math.round((p.area * c.coverage) / 100))} m² × ${c.floors} floors`],
        ["Budget", money(e.budget)],
        ["Cost per m²", money(e.costPerM2)],
        ["Units", String(e.units)],
        ["Expected value", money(e.value)],
        ["Rent per unit", `${money(e.monthlyRent)} a month`],
        ["Pay now", `${money(down)} (25% retainer)`],
        ["Construction loan", `${money(e.budget - down)} at ${(rateNow() * 100).toFixed(1)}%`],
      ],
      choices: [
        [
          `Start with cash — ${money(down)} now`,
          () => beginProject(p, c, e, "cash"),
        ],
        [
          `Start with a loan — ${money(down)} down`,
          () => beginProject(p, c, e, "loan"),
        ],
        ["Change the plan", () => planScreen(p)],
      ],
    });
  }

  function beginProject(p, c, e, how) {
    const d = D();
    if (oldEra()) return notice("Not available", "This era does not have this market.", null, true);
    if (state.age < 18) return notice("Too young", "You must be 18 to sign a construction contract.", null, true);
    if (!p.permit || p.permit.status !== "approved") return notice("Permit first", "The city has not approved the permit.", null, true);
    if (d.projects.some((x) => x.plotId === p.id && !x.done))
      return notice("Project running", "This plot already has a project.", null, true);
    const t = TYPE_BY.get(c.type);
    const inv = d.investor && !d.investor.busy ? d.investor : null;
    const downNeeded = Math.round(e.budget * 0.25 * (inv ? 1 - inv.cost : 1));
    if (!pay(downNeeded)) return notice("Not enough", `You need ${money(downNeeded)} now.`, null, false);
    const cfg = { ...c, amens: { ...c.amens } };
    const project = {
      id: newId("p"),
      plotId: p.id,
      name: t.name + " in " + p.district,
      type: t.id,
      group: t.group,
      district: p.district,
      floors: cfg.floors,
      coverage: cfg.coverage,
      style: cfg.style,
      quality: cfg.quality,
      amens: cfg.amens,
      arch: cfg.arch || 0,
      eng: cfg.eng || 0,
      pm: !!cfg.pm,
      investorShare: inv ? inv.cost : 0,
      investor: inv ? inv.share : 0,
      gfa: e.gfa,
      units: e.units,
      budget: e.budget,
      spent: downNeeded,
      value: e.value,
      monthlyRent: e.monthlyRent,
      stage: 0,
      firm: null,
      started: yearNow(),
      done: false,
      occupancy: 0.8,
      rentPolicy: "market",
      manager: false,
      age: 0,
      events: [],
    };
    d.projects.push(project);
    if (how === "loan")
      d.loans.push({
        id: newId("loan"),
        kind: "construction",
        name: `${t.name} in ${p.district}`,
        principal: e.budget - downNeeded,
        balance: 0,
        rate: rateNow(),
        years: 10,
        yearsLeft: 10,
        property: { kind: "project", id: project.id },
      });
    if (inv) inv.busy = true;
    planCfg = null;
    p.projectId = project.id;
    logLine(`Started ${project.name} — budget ${money(e.budget)}.`);
    sayIt(`I started building a ${t.name.toLowerCase()} in ${p.district}.`);
    projectsScreen();
    notice(
      "Groundbreaking",
      `The project is open. First pick a contractor, then the work starts. The permit is approved.`,
      () => projectCard(project),
      true,
    );
  }

  // ------------------------------------------------------------------ projects
  const STAGES = ["Planning", "Architectural design", "Permit approval", "Land preparation", "Foundation", "Structural construction", "Electrical and plumbing", "Interior finishing", "Final inspections", "Completed"];
  const STAGE_COST = [0.02, 0.05, 0.04, 0.06, 0.12, 0.25, 0.2, 0.18, 0.04, 0.04];
  const stageName = (p) => STAGES[p.done ? 9 : clamp(p.stage, 0, 9)];

  function projectsScreen() {
    const d = D();
    const list = d.projects;
    const html =
      `<div class="sec">Construction projects</div>` +
      (list.length
        ? list
            .map(
              (p) =>
                `<div class="row" data-ld-proj="${p.id}"><img src="${TYPE_BY.get(p.type).icon}" alt=""><div class="t"><b>${esc(p.name)}</b><span>${
                  p.done ? `Finished ${p.finished || ""} · worth ${money(p.value)}` : `${stageName(p)} · ${Math.round((p.stage / 9) * 100)}% built`
                }</span></div>${chev()}</div>`,
            )
            .join("")
        : `<div class="mm-foot" style="padding:14px">No projects yet. Buy land, get a permit and plan a building.</div>`) +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">Work moves every time you age up. The contractor, the year and bad luck decide how fast.</div>`;
    openScreen("CONSTRUCTION PROJECTS", open, html);
    sList.querySelectorAll("[data-ld-proj]").forEach((el) => {
      el.onclick = () => {
        typeof play === "function" && play("choice");
        const p = D().projects.find((x) => x.id === el.dataset.ldProj);
        if (p) projectCard(p);
      };
    });
  }

  function projectCard(p) {
    const d = D();
    const plot = d.plots.find((x) => x.id === p.plotId);
    const firm = p.firm ? firmById(p.firm) : null;
    const paid = d.loans.filter((l) => l.property && l.property.kind === "project" && l.property.id === p.id);
    const rows = [
      ["Type", `${TYPE_BY.get(p.type).name} (${p.group})`],
      ["District", p.district],
      ["Plot", plot ? `${share(plot.area)} m²` : "sold"],
      ["Floors", String(p.floors)],
      ["Floor area", `${share(p.gfa)} m²`],
      ["Style", STYLE_BY.get(p.style).name],
      ["Quality", QUALITY[p.quality].name],
      ["Budget", money(p.budget)],
      ["Spent", money(p.spent)],
      ["Stage", p.done ? "Completed" : `${stageName(p)} (${p.stage}/9)`],
      ["Contractor", firm ? `${firm.name} · rep ${firm.rep}` : "Not hired"],
      ["Started", String(p.started)],
    ];
    if (p.done) {
      rows.push(["Value", money(p.value)]);
      rows.push(["Rent per unit", `${money(p.monthlyRent)} a month`]);
      rows.push(["Occupancy", `${Math.round(p.occupancy * 100)}%`]);
      rows.push(["Yearly income", money(yearlyIncome(p))]);
      rows.push(["Yearly costs", money(yearlyCost(p))]);
      rows.push(["Rent policy", p.rentPolicy]);
      rows.push(["Manager", p.manager ? "Hired" : "None"]);
    }
    if (paid.length) rows.push(["Construction debt", money(paid.reduce((a, l) => a + l.balance, 0))]);
    const choices = [];
    if (!p.done) {
      if (!p.firm) choices.push(["Hire a contractor", () => contractors(p)]);
      choices.push(["Site report", () => reportCard(p)]);
      if (p.stage === 2 && (!plot || !plot.permit || plot.permit.status !== "approved"))
        choices.push(["Back to the permit", () => (plot ? plotCard(plot) : projectsScreen())]);
    } else {
      choices.push(["Rental management", () => rentCard(p)]);
      choices.push(["Sell the building", () => sellBuildingCard(p)]);
      choices.push(["Renovate", () => renovateCard(p)]);
      if (["House", "Luxury mansion", "Penthouse development", "Condominium", "Townhouse"].includes(TYPE_BY.get(p.type).name))
        choices.push([d.home === p.id ? "You live here" : "Move in", () => moveIn(p)]);
    }
    choices.push(["Back", projectsScreen]);
    jCard({
      tag: p.done ? "Building" : "Project",
      iconSrc: TYPE_BY.get(p.type).icon,
      title: p.name,
      close: projectsScreen,
      lead: p.done
        ? `Finished in ${p.finished || "recent years"}. It brings ${money(yearlyIncome(p))} a year before costs.`
        : `${stageName(p)}. ${p.firm ? `${firm.name} is on site.` : "No contractor hired yet."}`,
      rows,
      choices,
    });
  }

  function reportCard(p) {
    const ev = (p.events || []).slice(-6).map((x) => [`${x.year}`, x.text]);
    jCard({
      tag: "Site",
      iconSrc: ico("1f4cb"),
      title: "Site report",
      close: () => projectCard(p),
      lead: p.events && p.events.length ? "The last notes from the site office." : "Nothing has gone wrong yet. Give it time.",
      rows: ev.length ? ev : [["Status", stageName(p)]],
      choices: [["Back", () => projectCard(p)]],
    });
  }

  function moveIn(p) {
    const d = D();
    if (d.home === p.id) return notice("Already home", "You already live there.", () => projectCard(p), true);
    d.home = p.id;
    state.homeless = null;
    sayIt(`I moved into my ${TYPE_BY.get(p.type).name.toLowerCase()} in ${p.district}.`);
    logLine(`Moved into ${p.name}.`);
    notice("New address", `You live in ${p.name} now. You still pay its costs, but not its rent.`, () => projectCard(p), true);
  }

  // ------------------------------------------------------------------ contractors
  function contractors(forProject) {
    const d = D();
    const list = firms();
    const html =
      `<div class="sec">Construction companies</div>` +
      list
        .map((f) => {
          const busy = jobsOf(f.id);
          return `<div class="row" data-ld-firm="${f.id}"><img src="${ico("1f477")}" alt=""><div class="t"><b>${esc(f.name)}</b><span>Reputation ${f.rep}/100 · ${f.exp} years · ×${f.price.toFixed(2)} price · ${busy}/${f.capacity} jobs</span></div>${chev()}</div>`;
        })
        .join("") +
      (d.company
        ? `<div class="sec">Your company</div><div class="row" data-ld-firm="own"><img src="${ico("1f3e6")}" alt=""><div class="t"><b>${esc(d.company.name)}</b><span>Reputation ${d.company.rep}/100 · own jobs are 15% cheaper and faster</span></div>${chev()}</div>`
        : "") +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">Cheap firms save money and cost time. A firm with a full order book is slow.</div>`;
    openScreen(forProject ? "CHOOSE A CONTRACTOR" : "CONTRACTORS", () => (forProject ? projectCard(forProject) : open()), html);
    sList.querySelectorAll("[data-ld-firm]").forEach((el) => {
      el.onclick = () => {
        typeof play === "function" && play("choice");
        const id = el.dataset.ldFirm;
        if (id === "own") {
          if (forProject) return hire(forProject, "own");
          return companyScreen();
        }
        if (forProject) return firmCard(firmById(id), forProject);
        firmCard(firmById(id), null);
      };
    });
  }

  function firmCard(f, forProject) {
    if (!f) return contractors(forProject);
    const d = D();
    const busy = jobsOf(f.id);
    jCard({
      tag: "Contractor",
      iconSrc: ico("1f477"),
      title: f.name,
      close: () => contractors(forProject),
      lead: `${f.exp} years in business. ${f.built} projects finished. Reliability ${Math.round(f.reliability * 100)}%.`,
      rows: [
        ["Reputation", `${f.rep}/100`],
        ["Price factor", `×${f.price.toFixed(2)} of the estimate`],
        ["Speed", `${f.speed} stage${f.speed === 1 ? "" : "s"} a year`],
        ["Workforce", `${busy} of ${f.capacity} crews busy`],
        ["Reliability", `${Math.round(f.reliability * 100)}%`],
        ["Project history", `${f.built} builds`],
      ],
      choices: forProject
        ? [
            [
              `Sign with ${f.name}`,
              () => {
                const p = forProject;
                p.firm = f.id;
                p.budget = Math.round(p.budget * f.price);
                sayIt(`I hired ${f.name} for the project in ${p.district}.`);
                logLine(`Hired ${f.name} for ${p.name}.`);
                notice("Signed", `${f.name} starts work. The budget is now ${money(p.budget)}.`, () => projectCard(p), true);
              },
            ],
            ["Ask for a better price", () => negotiate(f, forProject)],
            ["Back", () => contractors(forProject)],
          ]
        : [["Back", () => contractors(null)]],
    });
  }

  function negotiate(f, forProject) {
    const p = forProject;
    const good = chance(0.4 + (D().company ? 0.1 : 0));
    if (good) f.price = Math.max(0.75, Math.round((f.price - 0.06) * 100) / 100);
    jCard({
      tag: "Contractor",
      iconSrc: ico("1f477"),
      title: good ? "They agreed" : "They refused",
      close: () => firmCard(f, p),
      lead: good
        ? `${f.name} cut their price. Now ×${f.price.toFixed(2)} of the estimate.`
        : `${f.name} says the price is the price. Their order book is full.`,
      rows: [["Price factor", `×${f.price.toFixed(2)}`]],
      choices: [["Back", () => firmCard(f, p)]],
    });
  }

  function hire(p, id) {
    if (id === "own") {
      p.firm = "own";
      sayIt(`My own company is building ${p.name}.`);
      notice("Crew on site", `${D().company.name} starts work. Own jobs are cheaper and faster.`, () => projectCard(p), true);
      return;
    }
    const f = firmById(id);
    if (f) firmCard(f, p);
  }

  // ------------------------------------------------------------------ permits screen
  function permitsScreen() {
    const d = D();
    const rows = d.plots.filter((p) => p.permit);
    const html =
      `<div class="sec">Permits</div>` +
      (rows.length
        ? rows
            .map(
              (p) =>
                `<div class="row" data-ld-perm="${p.id}"><img src="${ico("1f4dc")}" alt=""><div class="t"><b>${esc(landName(p))}</b><span>${p.permit.status} · applied ${p.permit.year} · ${money(
                  p.permit.cost,
                )}</span></div>${chev()}</div>`,
            )
            .join("")
        : `<div class="mm-foot" style="padding:14px">No permit applications. Open a plot in My Land to apply.</div>`) +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">The city decides when you age up. A rejected permit can be applied for again.</div>`;
    openScreen("BUILDING PERMITS", open, html);
    sList.querySelectorAll("[data-ld-perm]").forEach((el) => {
      el.onclick = () => {
        const p = d.plots.find((x) => x.id === el.dataset.ldPerm);
        if (p) plotCard(p);
      };
    });
  }

  // ------------------------------------------------------------------ portfolio / rentals
  const built = () => D().projects.filter((p) => p.done);

  function yearlyIncome(p) {
    if (p.hotelOp) return 0; // operated by Hotel & Resort Empire: income is counted there once
    const t = TYPE_BY.get(p.type);
    if (!t) return 0;
    if (p.group === "Agricultural") {
      const plot = D().plots.find((x) => x.id === p.plotId);
      const area = plot ? plot.area : p.gfa * 4;
      const crop = 0.85 + ((yearNow() % 7) / 7) * 0.5;
      return Math.round(p.value * t.yield * crop * (0.9 + p.occupancy * 0.2));
    }
    const rentB = 1 + (p.amenRent || 0);
    const policy = p.rentPolicy === "low" ? 1.12 : p.rentPolicy === "high" ? 1.35 : 1;
    return Math.round(p.value * t.yield * p.occupancy * rentB * policy * (1 - (p.investor || 0)));
  }
  function yearlyCost(p) {
    if (p.hotelOp) return 0; // operated by Hotel & Resort Empire: it pays the property costs itself
    const t = TYPE_BY.get(p.type) || { yield: 0.05 };
    const tax = p.value * 0.01 * (p.sub ? 0.75 : 1);
    const upkeep = p.value * (p.group === "Agricultural" ? 0.03 : 0.015) * (1 + p.age / 100);
    const manager = p.manager ? p.value * 0.005 : 0;
    return Math.round(tax + upkeep + manager);
  }
  const netOf = (p) => yearlyIncome(p) - yearlyCost(p);

  function portfolio() {
    const list = built();
    const t = totals();
    const html =
      `<div class="row" style="cursor:default"><img src="${ico("1f4c8")}" alt=""><div class="t"><b>Portfolio value ${money(t.built)}</b><span>${money(t.income)} income · ${money(t.expenses)} costs · debt ${money(t.debt)}</span></div></div>` +
      `<div class="sec">Buildings</div>` +
      (list.length
        ? list
            .map(
              (p) =>
                `<div class="row" data-ld-bld="${p.id}"><img src="${TYPE_BY.get(p.type).icon}" alt=""><div class="t"><b>${esc(p.name)}</b><span>${money(p.value)} · ${money(netOf(p))} net a year · ${Math.round(
                  p.occupancy * 100,
                )}% full</span></div>${chev()}</div>`,
            )
            .join("")
        : `<div class="mm-foot" style="padding:14px">No finished buildings yet.</div>`) +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">Property tax is 1% of value a year. Maintenance grows as the building gets older.</div>`;
    openScreen("PROPERTY PORTFOLIO", open, html);
    sList.querySelectorAll("[data-ld-bld]").forEach((el) => {
      el.onclick = () => {
        const p = D().projects.find((x) => x.id === el.dataset.ldBld);
        if (p) projectCard(p);
      };
    });
  }

  function rentalScreen() {
    const list = built();
    const html =
      `<div class="sec">Rent roll</div>` +
      (list.length
        ? list
            .map(
              (p) =>
                `<div class="row" data-ld-rent="${p.id}"><img src="${ico("1f4b0")}" alt=""><div class="t"><b>${esc(p.name)}</b><span>${p.units} unit${p.units === 1 ? "" : "s"} · ${p.rentPolicy} rent · ${Math.round(
                  p.occupancy * 100,
                )}% full · ${money(netOf(p))}/yr</span></div>${chev()}</div>`,
            )
            .join("")
        : `<div class="mm-foot" style="padding:14px">No finished buildings to rent.</div>`) +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">Low rent fills faster. High rent brings more per unit and empties the building. A manager lifts occupancy for 0.5% of value a year.</div>`;
    openScreen("RENTAL MANAGEMENT", open, html);
    sList.querySelectorAll("[data-ld-rent]").forEach((el) => {
      el.onclick = () => {
        const p = D().projects.find((x) => x.id === el.dataset.ldRent);
        if (p) rentCard(p);
      };
    });
  }

  function rentCard(p) {
    jCard({
      tag: "Rent",
      iconSrc: ico("1f4b0"),
      title: p.name,
      close: rentalScreen,
      lead: `${p.units} unit${p.units === 1 ? "" : "s"}. Set the rent, hire a manager or renovate.`,
      rows: [
        ["Units", String(p.units)],
        ["Monthly rent per unit", money(p.monthlyRent)],
        ["Occupancy", `${Math.round(p.occupancy * 100)}%`],
        ["Gross income", money(yearlyIncome(p))],
        ["Costs", money(yearlyCost(p))],
        ["Net", money(netOf(p))],
        ["Policy", p.rentPolicy],
        ["Manager", p.manager ? "Hired" : "None"],
      ],
      choices: [
        ["Low rent", () => setRent(p, "low")],
        ["Market rent", () => setRent(p, "market")],
        ["High rent", () => setRent(p, "high")],
        [p.manager ? "Fire the manager" : "Hire a manager", () => toggleManager(p)],
        ["Renovate", () => renovateCard(p)],
        ["Back", rentalScreen],
      ],
    });
  }
  function setRent(p, policy) {
    p.rentPolicy = policy;
    const adj = policy === "low" ? 0.1 : policy === "high" ? -0.12 : 0;
    p.occupancy = clamp(0.72 + adj + (p.manager ? 0.06 : 0) + (p.renovated ? 0.05 : 0), 0.4, 0.99);
    sayIt(`I set the rent in ${p.name} to ${policy} market.`);
    rentCard(p);
  }
  function toggleManager(p) {
    p.manager = !p.manager;
    p.occupancy = clamp(p.occupancy + (p.manager ? 0.06 : -0.06), 0.4, 0.99);
    sayIt(p.manager ? `I hired a property manager for ${p.name}.` : `I let the manager of ${p.name} go.`);
    rentCard(p);
  }
  function renovateCard(p) {
    const cost = Math.round(p.value * 0.12);
    jCard({
      tag: "Renovation",
      iconSrc: ico("1f528"),
      title: "Renovate " + p.name,
      close: () => rentCard(p),
      lead: "New finishes, new systems and a fresh survey. The building is worth more and fills faster.",
      rows: [
        ["Cost", money(cost)],
        ["Value", `${money(p.value)} → ${money(Math.round(p.value * 1.14))}`],
        ["Occupancy", `${Math.round(p.occupancy * 100)}% → ${Math.round(clamp(p.occupancy + 0.08, 0, 0.99) * 100)}%`],
      ],
      choices: [
        [
          `Renovate — ${money(cost)}`,
          () => {
            if (!pay(cost)) return notice("Not enough", `You need ${money(cost)}.`, null, false);
            p.value = Math.round(p.value * 1.14);
            p.occupancy = clamp(p.occupancy + 0.08, 0, 0.99);
            p.renovated = true;
            p.age = 0;
            logLine(`Renovated ${p.name} for ${money(cost)}.`);
            notice("Renovated", `${p.name} is fixed up. The value is ${money(p.value)} now.`, () => rentCard(p), true);
          },
        ],
        ["Not now", () => rentCard(p)],
      ],
    });
  }

  function sellBuildingCard(p) {
    const price = Math.round(p.value * 0.94);
    jCard({
      tag: "Sale",
      iconSrc: ico("1f3e2"),
      title: "Sell " + p.name,
      close: () => projectCard(p),
      lead: "A commercial broker takes 6%. The buyer pays the transfer tax.",
      rows: [
        ["Market value", money(p.value)],
        ["You receive", money(price)],
        ["Debt on it", money(D().loans.filter((l) => l.property && l.property.id === p.id).reduce((a, l) => a + l.balance, 0))],
      ],
      choices: [
        [
          `Sell for ${money(price)}`,
          () => {
            const d = D();
            const i = d.projects.indexOf(p);
            if (i >= 0) d.projects.splice(i, 1);
            for (const l of d.loans) if (l.property && l.property.kind === "project" && l.property.id === p.id) l.balance = 0;
            earn(price);
            if (d.home === p.id) d.home = null;
            sayIt(`I sold ${p.name} for ${money(price)}.`);
            logLine(`Sold ${p.name} for ${money(price)}.`);
            portfolio();
            notice("Sold", `${money(price)} is in your account.`, null, true);
          },
        ],
        ["Keep it", () => projectCard(p)],
      ],
    });
  }

  // ------------------------------------------------------------------ agriculture
  function agriScreen() {
    const list = built().filter((p) => p.group === "Agricultural");
    const html =
      `<div class="sec">Working land</div>` +
      (list.length
        ? list
            .map(
              (p) =>
                `<div class="row" data-ld-agri="${p.id}"><img src="${TYPE_BY.get(p.type).icon}" alt=""><div class="t"><b>${esc(p.name)}</b><span>${money(
                  yearlyIncome(p),
                )} gross · ${money(yearlyCost(p))} costs · crop year ${yearNow() % 7 + 1}/7</span></div>${chev()}</div>`,
            )
            .join("")
        : `<div class="mm-foot" style="padding:14px">No farms or ranches yet. Agricultural land is cheap and needs a permit.</div>`) +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">Farm income follows the crop cycle: good years and bad years. Greenhouses earn more and cost more to run.</div>`;
    openScreen("AGRICULTURAL PROPERTIES", open, html);
    sList.querySelectorAll("[data-ld-agri]").forEach((el) => {
      el.onclick = () => {
        const p = D().projects.find((x) => x.id === el.dataset.ldAgri);
        if (p) projectCard(p);
      };
    });
  }

  // ------------------------------------------------------------------ companies
  function companiesScreen() {
    const d = D();
    const html =
      `<div class="sec">Construction</div>` +
      (d.company
        ? `<div class="row" data-ld-co="company"><img src="${ico("1f3e6")}" alt=""><div class="t"><b>${esc(d.company.name)}</b><span>Reputation ${d.company.rep}/100 · staff ${d.company.staff} · founded ${d.company.founded}</span></div>${chev()}</div>`
        : `<div class="row" data-ld-co="found"><img src="${ico("1f477")}" alt=""><div class="t"><b>Found a construction company</b><span>${money(companyCost())} · build your own jobs cheaper</span></div>${chev()}</div>`) +
      `<div class="sec">Investors</div>` +
      `<div class="row" data-ld-co="investor"><img src="${ico("1f91d")}" alt=""><div class="t"><b>Investor partnership</b><span>${
        d.investor ? `${esc(d.investor.name)} · ${Math.round(d.investor.cost * 100)}% of the budget for ${Math.round(d.investor.share * 100)}% of the rent` : "A fund pays part of your next project"
      }</span></div>${chev()}</div>` +
      `<div class="sec">Holding company</div>` +
      (d.holding
        ? `<div class="row" data-ld-co="holding"><img src="${ico("1f3e2")}" alt=""><div class="t"><b>${esc(d.holding.name)}</b><span>${d.holding.subs.length} subsidiar${d.holding.subs.length === 1 ? "y" : "ies"} · 25% less property tax</span></div>${chev()}</div>`
        : `<div class="row" data-ld-co="holding"><img src="${ico("1f3e2")}" alt=""><div class="t"><b>Start a holding company</b><span>${money(holdingCost())} · group your buildings, cut property tax</span></div>${chev()}</div>`) +
      `<div class="sec">Executives</div>` +
      `<div class="row" data-ld-co="execs"><img src="${ico("1f4bc")}" alt=""><div class="t"><b>Portfolio executives</b><span>${d.execs.length} hired · each one runs 8 more buildings</span></div>${chev()}</div>` +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">A construction company wins outside work every year. Executives cost a salary and stop big portfolios from slipping.</div>`;
    openScreen("REAL ESTATE COMPANIES", open, html);
    const go = (k, fn) => {
      const el = sList.querySelector(`[data-ld-co="${k}"]`);
      if (el)
        el.onclick = () => {
          typeof play === "function" && play("choice");
          fn();
        };
    };
    go("company", companyScreen);
    go("found", foundCompany);
    go("holding", holdingScreen);
    go("execs", execsScreen);
    go("investor", investorScreen);
  }

  const companyCost = () => Math.round(180000 * eraMult(yearNow()) * priceLevel());
  const holdingCost = () => Math.round(60000 * eraMult(yearNow()) * priceLevel());
  const execSalary = () => Math.round(45000 * eraMult(yearNow()) * priceLevel());

  function companyScreen() {
    const d = D();
    if (!d.company) return companiesScreen();
    const c = d.company;
    const jobs = d.projects.filter((p) => !p.done && p.firm === "own").length;
    const income = companyIncome();
    jCard({
      tag: "Your company",
      iconSrc: ico("1f3e6"),
      title: c.name,
      close: companiesScreen,
      lead: `Founded in ${c.founded}. ${c.staff} people on the books. ${jobs} of your own jobs on site.`,
      rows: [
        ["Reputation", `${c.rep}/100`],
        ["Staff", String(c.staff)],
        ["Marketing", `${c.marketing}/5`],
        ["Outside contracts", `${money(income)} a year`],
        ["Payroll", money(companyCosts())],
        ["Profit", money(income - companyCosts())],
        ["Valuation", money(companyValue())],
      ],
      choices: [
        ["Hire staff", () => companyUpgrade("staff")],
        ["Run a marketing campaign", () => companyUpgrade("marketing")],
        ["Back", companiesScreen],
      ],
    });
  }
  const companyIncome = () => {
    const c = D().company;
    if (!c) return 0;
    const base = 90000 * eraMult(yearNow()) * priceLevel();
    return Math.round(base * (0.4 + c.rep / 100) * (0.6 + c.staff * 0.12) * (1 + c.marketing * 0.12));
  };
  const companyCosts = () => {
    const c = D().company;
    if (!c) return 0;
    return Math.round(c.staff * 38000 * eraMult(yearNow()) * priceLevel() * 0.55);
  };
  const companyValue = () => {
    const c = D().company;
    if (!c) return 0;
    return Math.round((companyIncome() - companyCosts()) * 6 + c.rep * 1000 * eraMult(yearNow()));
  };

  function foundCompany() {
    const d = D();
    if (state.age < 18) return notice("Too young", "You must be 18 to register a company.", null, true);
    if (d.company) return companyScreen();
    const cost = companyCost();
    jCard({
      tag: "New company",
      iconSrc: ico("1f3e6"),
      title: "Found a construction company",
      close: companiesScreen,
      lead: "A licence, an office, a foreman and two crews. Your own builds cost 15% less and go faster.",
      rows: [
        ["Registration", money(cost)],
        ["Starts with", "2 crews, reputation 40"],
        ["Salary bill", money(2 * 38000 * eraMult(yearNow()) * priceLevel() * 0.55) + " a year"],
      ],
      choices: [
        [
          `Register it — ${money(cost)}`,
          () => {
            if (!pay(cost)) return notice("Not enough", `You need ${money(cost)}.`, null, false);
            d.company = { name: "You Build", founded: yearNow(), rep: 40, staff: 2, marketing: 0 };
            sayIt("I founded my own construction company.");
            logLine("Founded a construction company.");
            notice("Company registered", "You Build is open. Your own projects are cheaper now.", () => companyScreen(), true);
          },
        ],
        ["Not now", companiesScreen],
      ],
    });
  }

  function companyUpgrade(kind) {
    const d = D();
    const c = d.company;
    if (!c) return companiesScreen();
    const y = yearNow();
    const cost = kind === "staff" ? Math.round(12000 * eraMult(y) * priceLevel()) : Math.round(18000 * eraMult(y) * priceLevel());
    if (!pay(cost)) return notice("Not enough", `You need ${money(cost)}.`, null, false);
    if (kind === "staff") {
      c.staff += 1;
      c.rep = clamp(c.rep + 2, 0, 100);
    } else {
      c.marketing = clamp(c.marketing + 1, 0, 5);
      c.rep = clamp(c.rep + 3, 0, 100);
    }
    sayIt(kind === "staff" ? "I hired another crew." : "I paid for a marketing campaign.");
    companyScreen();
  }

  function investorScreen() {
    const d = D();
    if (!d.investor)
      return jCard({
        tag: "Investors",
        iconSrc: ico("1f91d"),
        title: "Find an investor",
        close: companiesScreen,
        lead: "A property fund will pay 40% of your next project. In return it takes 35% of that building's rent, for good.",
        rows: [
          ["Fund pays", "40% of the budget"],
          ["Fund takes", "35% of the rent"],
          ["Advance fee", "None"],
        ],
        choices: [
          [
            "Sign the partnership",
            () => {
              d.investor = { name: pick(Math.random, DEV_NAMES), cost: 0.4, share: 0.35, busy: false };
              sayIt(`I signed an investor partnership with ${d.investor.name}.`);
              logLine(`Signed an investor partnership with ${d.investor.name}.`);
              investorScreen();
            },
          ],
          ["Not now", companiesScreen],
        ],
      });
    const inv = d.investor;
    jCard({
      tag: "Investors",
      iconSrc: ico("1f91d"),
      title: inv.name,
      close: companiesScreen,
      lead: inv.busy ? "The fund is in one of your projects now." : "The fund is ready to join your next project.",
      rows: [
        ["Fund pays", `${Math.round(inv.cost * 100)}% of the budget`],
        ["Fund takes", `${Math.round(inv.share * 100)}% of the rent`],
        ["Status", inv.busy ? "In a project" : "Waiting"],
      ],
      choices: [
        [
          "End the partnership",
          () => {
            if (inv.busy) return notice("Not now", "Wait until the project is finished.", null, true);
            d.investor = null;
            sayIt("I ended the investor partnership.");
            companiesScreen();
          },
        ],
        ["Back", companiesScreen],
      ],
    });
  }

  function holdingScreen() {
    const d = D();
    if (!d.holding) {
      const cost = holdingCost();
      return jCard({
        tag: "Holding company",
        iconSrc: ico("1f3e2"),
        title: "Start a holding company",
        close: companiesScreen,
        lead: "A holding company groups your buildings. Property tax drops by 25% on the buildings inside it.",
        rows: [["Setup", money(cost)], ["Benefit", "25% less property tax on grouped buildings"]],
        choices: [
          [
            `Create it — ${money(cost)}`,
            () => {
              if (!pay(cost)) return notice("Not enough", `You need ${money(cost)}.`, null, false);
              d.holding = { name: "Your Property Holdings", subs: [{ name: "Main portfolio", props: [] }] };
              sayIt("I set up a holding company for my properties.");
              logLine("Started a property holding company.");
              holdingScreen();
            },
          ],
          ["Not now", companiesScreen],
        ],
      });
    }
    const h = d.holding;
    const html =
      `<div class="sec">${esc(h.name)}</div>` +
      built()
        .map(
          (p) =>
            `<div class="row" data-ld-hold="${p.id}"><img src="${TYPE_BY.get(p.type).icon}" alt=""><div class="t"><b>${esc(p.name)}</b><span>${money(p.value)} · ${
              p.sub ? "in the holding" : "personal"
            }</span></div>${chev()}</div>`,
        )
        .join("") +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">Tap a building to move it in or out. Subsidiaries and executive teams are a later step; for now one portfolio is enough.</div>`;
    openScreen("HOLDING COMPANY", companiesScreen, html);
    sList.querySelectorAll("[data-ld-hold]").forEach((el) => {
      el.onclick = () => {
        const p = d.projects.find((x) => x.id === el.dataset.ldHold);
        if (!p) return;
        p.sub = !p.sub;
        h.subs[0].props = built().filter((x) => x.sub).map((x) => x.id);
        holdingScreen();
      };
    });
  }

  function execsScreen() {
    const d = D();
    const cost = execSalary();
    const html =
      `<div class="sec">Executives on your payroll</div>` +
      (d.execs.length
        ? d.execs
            .map(
              (x, i) =>
                `<div class="row" data-ld-ex="${i}"><img src="${ico("1f4bc")}" alt=""><div class="t"><b>${esc(x.name)}</b><span>${money(
                  x.salary,
                )} a year · runs ${d.execs.length * 8 + 8} buildings</span></div><span style="margin-left:auto;font-size:12px;opacity:.7">Let go</span></div>`,
            )
            .join("")
        : `<div class="mm-foot" style="padding:14px">No executives. Without them a big portfolio loses tenants.</div>`) +
      `<div class="row" data-ld-ex="new"><img src="${ico("1f4e2")}" alt=""><div class="t"><b>Hire an executive</b><span>${money(cost)} a year · 8 more buildings run properly</span></div>${dots()}</div>`;
    openScreen("EXECUTIVES", companiesScreen, html);
    sList.querySelectorAll("[data-ld-ex]").forEach((el) => {
      el.onclick = () => {
        const i = el.dataset.ldEx;
        if (i === "new") {
          if (d.execs.length >= 5) return notice("Enough", "Five executives is plenty.", null, true);
          d.execs.push({ name: pick(Math.random, EXEC_NAMES) + " " + (d.execs.length + 1), salary: cost });
          sayIt("I hired an executive to run my properties.");
          execsScreen();
        } else {
          d.execs.splice(+i, 1);
          execsScreen();
        }
      };
    });
  }

  // ------------------------------------------------------------------ city
  function cityScreen() {
    const d = D();
    const t = totals();
    const html =
      `<div class="row" style="cursor:default"><img src="${cityIco(state.city, state.country)}" alt=""><div class="t"><b>${esc(state.city || "The city")}, ${esc(state.country || "")}</b><span>Land index and developers at work · ${yearNow()}</span></div></div>` +
      `<div class="sec">Districts</div>` +
      districtsFor()
        .map((x) => {
          const g = growthOf(x.name);
          const mine = d.plots.filter((p) => p.district === x.name).length + built().filter((p) => p.district === x.name).length;
          return `<div class="row" style="cursor:default"><img src="${ico("1f5fa-fe0f")}" alt=""><div class="t"><b>${esc(x.name)}</b><span>Land index ${g.toFixed(2)} · ${
            mine ? `${mine} propert${mine === 1 ? "y" : "ies"} of yours` : "no holdings"
          }</span></div><span style="margin-left:auto;font-size:12px;opacity:.7">${mine ? "✓" : ""}</span></div>`;
        })
        .join("") +
      `<div class="sec">Developers</div>` +
      devs()
        .map(
          (x) =>
            `<div class="row" data-ld-dev="${x.id}"><img src="${ico("1f3e2")}" alt=""><div class="t"><b>${esc(x.name)}${
              d.acquired.some((a) => a.id === x.id) ? " · yours" : ""
            }</b><span>${x.land} plots · ${x.built} buildings · ${x.focus} · ${esc(x.district)}</span></div>${chev()}</div>`,
        )
        .join("") +
      (d.acquired.length
        ? `<div class="mm-foot" style="padding:10px 14px;text-align:left">Acquired developers bring ${money(
            d.acquired.reduce((a, x) => a + x.income, 0),
          )} a year.</div>`
        : "") +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">Developers buy land and build every year. Their projects lift land prices in their district. Net worth now ${money(t.net)}.</div>`;
    openScreen("CITY DEVELOPMENT", open, html);
    sList.querySelectorAll("[data-ld-dev]").forEach((el) => {
      el.onclick = () => {
        const v = devs().find((x) => x.id === el.dataset.ldDev);
        if (v) devCard(v);
      };
    });
  }

  function devCard(v) {
    const d = D();
    const owned = d.acquired.some((a) => a.id === v.id);
    const price = Math.round((v.cash * 0.6 + v.built * 250000 * eraMult(yearNow()) * priceLevel()) / 1000) * 1000;
    const income = Math.round(v.built * 18000 * eraMult(yearNow()) * priceLevel());
    jCard({
      tag: "Developer",
      iconSrc: ico("1f3e2"),
      title: v.name,
      close: cityScreen,
      lead: owned
        ? "This developer is part of your group. Their projects pay you every year."
        : "Buy the company and its portfolio. Their land, buildings and pipeline come with it.",
      rows: [
        ["Reputation", `${v.rep}/100`],
        ["Land bank", `${v.land} plots`],
        ["Buildings", String(v.built)],
        ["Focus", v.focus],
        ["Base", v.district],
        ["Cash", money(v.cash)],
        ...(owned ? [["Yearly income", money(income)]] : [["Purchase price", money(price)]]),
      ],
      choices: owned
        ? [["Back", cityScreen]]
        : [
            [
              `Acquire for ${money(price)}`,
              () => {
                if (state.age < 18) return notice("Too young", "You must be 18 to buy a company.", null, true);
                if (!pay(price)) return notice("Not enough", `You need ${money(price)}.`, null, false);
                d.acquired.push({ id: v.id, name: v.name, income, district: v.district });
                d.district[v.district] = clamp(growthOf(v.district) * 1.03, 0.35, 45);
                sayIt(`I acquired ${v.name}.`);
                logLine(`Acquired ${v.name} for ${money(price)}.`);
                cityScreen();
                notice("Acquired", `${v.name} is yours. It brings ${money(income)} a year.`, null, true);
              },
            ],
            ["Back", cityScreen],
          ],
    });
  }

  function historyScreen() {
    const d = D();
    const html =
      `<div class="sec">Your development history</div>` +
      (d.history.length
        ? d.history
            .slice(0, 60)
            .map((h) => `<div class="row" style="cursor:default"><img src="${ico("1f4c5")}" alt=""><div class="t"><b>${h.year}</b><span>${esc(h.text)}</span></div></div>`)
            .join("")
        : `<div class="mm-foot" style="padding:14px">Nothing yet. Your first purchase will show here.</div>`);
    openScreen("DEVELOPMENT HISTORY", open, html);
  }

  function finScreen() {
    const t = totals();
    const due = annualLoanDue();
    const html =
      `<div class="sec">This year</div>` +
      `<div class="row" style="cursor:default"><img src="${ico("1f4b0")}" alt=""><div class="t"><b>Income</b><span>${money(t.income)} from rents and farms</span></div></div>` +
      `<div class="row" style="cursor:default"><img src="${ico("1f4b5")}" alt=""><div class="t"><b>Costs</b><span>${money(t.expenses)} in tax and maintenance</span></div></div>` +
      `<div class="row" style="cursor:default"><img src="${ico("1f3e6")}" alt=""><div class="t"><b>Loan payments</b><span>${money(due)} a year</span></div></div>` +
      `<div class="sec">Balance sheet</div>` +
      `<div class="row" style="cursor:default"><img src="${ico("1f333")}" alt=""><div class="t"><b>Land</b><span>${money(t.land)}</span></div></div>` +
      `<div class="row" style="cursor:default"><img src="${ico("1f3e2")}" alt=""><div class="t"><b>Buildings</b><span>${money(t.built)}</span></div></div>` +
      `<div class="row" style="cursor:default"><img src="${ico("1f4c9")}" alt=""><div class="t"><b>Debt</b><span>${money(t.debt)}</span></div></div>` +
      `<div class="row" style="cursor:default"><img src="${ico("1f4b0")}" alt=""><div class="t"><b>Net worth</b><span>${money(t.net)} in land and buildings${
        D().company ? ` · company worth ${money(companyValue())}` : ""
      }</span></div></div>`;
    openScreen("FINANCIAL PERFORMANCE", open, html);
  }

  // ------------------------------------------------------------------ yearly
  function tick() {
    if (!state || state.dead) return;
    if (oldEra()) return;
    const d = D();
    const y = yearNow();
    if (d.lastYear === y) return;
    d.lastYear = y;
    districtsFor();
    firms();
    devs();

    // --- districts grow and some get a boom or a slump
    for (const x of districtsFor()) {
      const builtHere = built().filter((p) => p.district === x.name).length;
      const devHere = devs().filter((v) => v.district === x.name).length;
      let step = 0.006 + builtHere * 0.003 + devHere * 0.004;
      if (chance(0.1)) step += 0.03;
      if (chance(0.06)) step = -0.02;
      d.district[x.name] = clamp(growthOf(x.name) * (1 + step), 0.35, 45);
    }

    // --- permits
    for (const p of d.plots) {
      if (!p.permit || p.permit.status !== "pending") continue;
      const age = y - p.permit.year;
      if (age < (p.permit.years || 1)) continue;
      if (y < nm(d.mayorBlockUntil) || y < nm(d.protestUntil)) {
        p.permit.status = "rejected";
        logLine(`Permit rejected for ${landName(p)}: the city is blocking new projects.`);
        continue;
      }
      if (chance(permitChance(p))) {
        p.permit.status = "approved";
        logLine(`Permit approved for ${landName(p)}.`);
      } else {
        p.permit.status = "rejected";
        logLine(`Permit rejected for ${landName(p)}.`);
      }
    }

    // --- construction
    for (const p of d.projects) {
      if (p.done) continue;
      const plot = d.plots.find((x) => x.id === p.plotId);
      if (p.stage === 2 && (!plot || !plot.permit || plot.permit.status !== "approved")) continue;
      advance(p, plot);
    }

    // --- loans
    for (const l of d.loans) {
      if (l.balance <= 0) continue;
      const payment = loanPayment(l);
      if (state.money >= payment) {
        state.money -= payment;
        l.balance = Math.max(0, l.balance - payment);
        l.yearsLeft = Math.max(0, (l.yearsLeft || 1) - 1);
        if (l.balance <= 0) logLine(`Paid off the loan on ${l.name}.`);
      } else {
        defaultLoan(l);
      }
    }
    d.loans = d.loans.filter((l) => l.balance > 0.5);

    // --- buildings
    let income = 0,
      costs = 0;
    for (const p of built()) {
      p.age = (p.age || 0) + 1;
      const cap = 8 + d.execs.length * 8;
      const managed = p.manager || built().length <= cap;
      let occ = 0.7 + (managed ? 0.06 : -0.12) + (p.renovated ? 0.04 : 0);
      if (p.tenantHitUntil && y < p.tenantHitUntil) occ -= 0.25;
      occ += p.rentPolicy === "low" ? 0.1 : p.rentPolicy === "high" ? -0.12 : 0;
      occ += clamp((growthOf(p.district) - 1) * 0.4, -0.1, 0.12);
      p.occupancy = clamp(occ, 0.35, 0.99);
      income += yearlyIncome(p);
      costs += yearlyCost(p);
      if (p.group === "Agricultural" && chance(0.12)) {
        p.events ||= [];
        p.events.push({ year: y, text: `Poor weather cut the harvest at ${p.name}.` });
        p.agriHit = true;
      } else p.agriHit = false;
    }
    // no rent collected while you live in your own place
    if (d.home) {
      const home = built().find((p) => p.id === d.home);
      if (home) income -= yearlyIncome(home);
    }
    const company = d.company ? companyIncome() - companyCosts() : 0;
    const acquired = d.acquired.reduce((a, x) => a + x.income, 0);
    const payroll = d.execs.reduce((a, x) => a + x.salary, 0);
    const landTax = d.plots.reduce((a, p) => a + Math.round(landValue(p) * 0.005), 0);
    const net = income - costs + company + acquired - payroll - landTax;
    state.money += net;
    if (net !== 0) logLine(`${net >= 0 ? "Real estate earned" : "Real estate lost"} ${money(Math.abs(net))} this year.`);

    // --- risk consequences that come due
    for (const ev of d.risk || []) {
      if (ev.done || nm(ev.y) > y) continue;
      ev.done = true;
      const roll = Math.random();
      if (ev.k === "bribe") {
        const target = built().find((p) => {
          const plot = d.plots.find((x) => x.id === p.plotId);
          return plot && plot.permit && plot.permit.bribed;
        });
        if (roll < 0.18 && target) {
          target.value = Math.round(target.value * 0.82);
          target.occupancy = Math.min(target.occupancy || 0.7, 0.5);
          target.events ||= [];
          target.events.push({ year: y, text: "A balcony collapsed. The building lost value and tenants." });
          logLine(`A balcony collapsed at ${target.name}.`);
          try { notice("Balcony collapse", `A balcony collapsed at ${target.name}. Repairs and lawsuits cut its value.`, null, true); } catch {}
        } else if (roll < 0.36) {
          const fine = Math.round(Math.min(Math.max(0, state.money), 4000 * eraMult(y) * priceLevel()));
          if (fine > 0) state.money -= fine;
          d.rep = clamp(nm(d.rep) - 8, 0, 100);
          logLine(`The inspector talked. You paid ${money(fine)} and your name is in the file.`);
          try { notice("The inspector talked", `The inspector told the city about the expedited permits. Fine: ${money(fine)}.`, null, true); } catch {}
        }
      } else if (ev.k === "displace") {
        if (roll < 0.15) {
          d.protestUntil = Math.max(nm(d.protestUntil), y + 1);
          d.rep = clamp(nm(d.rep) - 5, 0, 100);
          logLine(`Protests broke out over the displaced neighbors. Permits are frozen for a year.`);
          try { notice("Protests", "Neighbors filled the street. The city froze your permits for a year.", null, true); } catch {}
        } else if (roll < 0.3) {
          const fine = Math.round(Math.min(Math.max(0, state.money), 8000 * eraMult(y) * priceLevel()));
          if (fine > 0) state.money -= fine;
          d.rep = clamp(nm(d.rep) - 6, 0, 100);
          logLine(`A lawsuit over the displaced neighbors cost ${money(fine)}.`);
          try { notice("Lawsuit", `Displaced families sued. You paid ${money(fine)} and your reputation took a hit.`, null, true); } catch {}
        } else if (roll < 0.45) {
          d.mayorBlockUntil = Math.max(nm(d.mayorBlockUntil), y + 2);
          d.rep = clamp(nm(d.rep) - 10, 0, 100);
          logLine(`A new mayor took office and froze your permits for two years.`);
          try { notice("New mayor", "The new mayor ran against developers like you. Your permits are blocked for two years.", null, true); } catch {}
        }
      } else if (ev.k === "cheap") {
        const p = d.projects.find((x) => x.id === ev.projectId);
        if (p) {
          if (roll < 0.15) {
            p.value = Math.round(p.value * 0.85);
            p.events ||= [];
            p.events.push({ year: y, text: "Cracks appeared in the structure. Value fell." });
            logLine(`Cracks appeared at ${p.name}. Value fell.`);
            try { notice("Cracks", `Cracks showed up at ${p.name}. Repairs and lower value cost you.`, null, true); } catch {}
          } else if (roll < 0.28) {
            p.tenantHitUntil = y + 2;
            p.events ||= [];
            p.events.push({ year: y, text: "Tenants left after reporting leaks and shoddy work." });
            logLine(`Tenants are leaving ${p.name} because of poor construction.`);
            try { notice("Tenants leave", `Tenants walked out of ${p.name}. Occupancy will suffer for two years.`, null, true); } catch {}
          } else if (roll < 0.4) {
            p.value = Math.round(p.value * 0.78);
            p.events ||= [];
            p.events.push({ year: y, text: "A hurricane damaged the cheap structure." });
            logLine(`A hurricane damaged ${p.name}.`);
            try { notice("Hurricane", `A hurricane tore through ${p.name}. The cheap materials did not hold.`, null, true); } catch {}
          }
        }
      }
    }
    if (d.risk.length > 30) d.risk = d.risk.slice(-30);

    // --- NPC developers
    for (const v of devs()) {
      v.cash = Math.round(v.cash * (1 + 0.04 + Math.random() * 0.05));
      if (chance(0.6)) {
        v.land += 1;
        v.cash -= Math.round(v.cash * 0.05);
      }
      if (chance(0.45)) {
        v.built += 1;
        v.rep = clamp(v.rep + 1, 0, 100);
        const dist = v.district;
        d.district[dist] = clamp(growthOf(dist) * 1.01, 0.35, 45);
        logLine(`${v.name} finished a ${v.focus} project in ${dist}.`);
      }
    }
    if (d.company) d.company.rep = clamp(d.company.rep + (chance(0.5) ? 1 : 0), 0, 100);
    try {
      renderStats();
    } catch {}
  }

  function loanPayment(l) {
    const bal = Math.max(0, l.balance || 0);
    if (l.kind === "construction") return Math.round(bal * l.rate + bal / 10);
    const n = Math.max(1, l.yearsLeft || l.years || 15);
    const i = l.rate || 0.08;
    return Math.round((bal * i) / Math.max(0.2, 1 - Math.pow(1 + i, -n)));
  }

  function defaultLoan(l) {
    const d = D();
    logLine(`Defaulted on the loan for ${l.name}.`);
    l.balance = 0;
    l.defaulted = true;
    if (l.property && l.property.kind === "plot") {
      const i = d.plots.findIndex((x) => x.id === l.property.id);
      if (i >= 0) d.plots.splice(i, 1);
    }
    if (l.property && l.property.kind === "project") {
      const i = d.projects.findIndex((x) => x.id === l.property.id);
      if (i >= 0) d.projects.splice(i, 1);
      if (d.home === l.property.id) d.home = null;
    }
    try {
      notice("Foreclosure", `You could not pay the loan on ${l.name}. The bank took it.`, null, true);
    } catch {}
  }

  function advance(p, plot) {
    const y = yearNow();
    const firm = p.firm === "own" ? null : firmById(p.firm);
    const own = p.firm === "own" && D().company;
    let speed = firm ? firm.speed : own ? 2 + (D().company.rep > 70 ? 1 : 0) : 1;
    if (p.pm) speed += 1;
    if (y < 1985) speed = Math.max(1, speed - 1);
    const baseCost = Math.round(p.budget * (STAGE_COST[clamp(p.stage, 0, 9)] || 0.05));
    const stageCost = Math.round(baseCost * (firm ? firm.price : own ? 0.85 : 1) * (1 - (p.investorShare || 0)));
    const loan = D().loans.find((l) => l.kind === "construction" && l.property && l.property.id === p.id);
    if (loan && loan.balance + stageCost <= loan.principal + 1) {
      // the construction loan pays this stage
      loan.balance += stageCost;
    } else if (state.money >= stageCost) {
      state.money -= stageCost;
    } else {
      p.paused = true;
      p.events ||= [];
      if (!p.events.some((x) => x.year === y && /paused/i.test(x.text))) {
        p.events.push({ year: y, text: "Work paused: there is no money for this stage." });
        logLine(`${p.name} is paused: no money for the next stage.`);
      }
      return;
    }
    p.spent += stageCost;
    p.paused = false;
    // trouble: overruns and delays
    if (firm && chance(1 - firm.reliability)) {
      const extra = Math.round(p.budget * (0.03 + Math.random() * 0.07));
      p.budget += extra;
      p.events ||= [];
      p.events.push({ year: y, text: `${firm.name} found extra work: ${money(extra)} more.` });
      logLine(`${firm.name} added ${money(extra)} to ${p.name}.`);
    }
    if (chance(y < 1990 ? 0.2 : 0.1)) {
      p.events ||= [];
      p.events.push({ year: y, text: "Materials went up and the crew lost a week." });
      speed = Math.max(1, speed - 1);
    }
    if (p.stage === 8 && !p.inspected) {
      p.inspected = true;
      const eng = ENG[p.eng || 0] || ENG[0];
      if (chance((y < 1990 ? 0.75 : 0.85) + eng.inspect)) {
        p.events ||= [];
        p.events.push({ year: y, text: "Final inspection passed." });
      } else {
        p.events ||= [];
        p.events.push({ year: y, text: "Inspection failed. The crew must redo the wiring." });
        p.budget += Math.round(p.budget * 0.02);
        speed = 0;
      }
    }
    const before = p.stage;
    p.stage = clamp(p.stage + speed, 0, 9);
    if (firm) firm.built += 1;
    if (p.stage !== before && p.stage === 9) finish(p);
    else if (p.stage !== before) logLine(`${p.name}: ${STAGES[p.stage]}.`);
    try {
      renderStats();
    } catch {}
  }

  function finish(p) {
    p.done = true;
    p.finished = yearNow();
    p.occupancy = 0.8;
    p.age = 0;
    p.amenRent = Object.keys(p.amens || {}).reduce((a, k) => a + (AMEN[k] ? AMEN[k].rent : 0), 0);
    if (D().investor) D().investor.busy = false;
    if (p.firm && p.firm !== "own") {
      const f = firmById(p.firm);
      if (f) f.rep = clamp(f.rep + 1, 0, 100);
    }
    logLine(`${p.name} was finished in ${p.finished}.`);
    try {
      say(`My ${TYPE_BY.get(p.type).name.toLowerCase()} in ${p.district} is finished.`);
      notice("Finished", `${p.name} is done. It is worth ${money(p.value)} and can earn rent now.`, null, true);
    } catch {}
  }

  // ------------------------------------------------------------------ risky moves
  function riskMenu() {
    const d = D();
    const pending = d.risk.filter((x) => !x.done).length;
    const rrow = (k, icon, name, sub) =>
      `<div class="row" data-ld-risk="${k}"><img src="${icon}" alt=""><div class="t"><b>${name}</b><span>${sub}</span></div>${chev()}</div>`;
    const html =
      `<div class="sec">Risky moves</div>` +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">Faster money, hidden risk. Every move you make comes back as a possible event when you age up.</div>` +
      rrow("bribe", ico("1f575-fe0f"), "Bribe the inspector", "Fast permit, hidden record · Events: a balcony collapses, the inspector talks") +
      rrow("displace", ico("1f4b0"), "Buy cheap and displace neighbors", "More profit, worse reputation · Events: protests, lawsuit, a new mayor blocks you") +
      rrow("cheap", ico("1f3d7-fe0f"), "Build with cheap materials", "Savings now, risk later · Events: cracks, tenants leave, hurricane") +
      `<div class="sec">Status</div>` +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">Public image ${Math.round(nm(d.rep))}/100 · Pending consequences: ${pending}</div>`;
    openScreen("RISKY MOVES", open, html);
    sList.querySelectorAll("[data-ld-risk]").forEach((el) => {
      el.onclick = () => {
        typeof play === "function" && play("choice");
        const k = el.dataset.ldRisk;
        if (k === "bribe") riskBribe();
        else if (k === "displace") riskDisplace();
        else if (k === "cheap") riskCheap();
      };
    });
  }

  function riskRows(kind) {
    const d = D();
    const y = yearNow();
    if (kind === "bribe") {
      const pending = d.plots.filter((p) => p.permit && p.permit.status === "pending");
      const cost = Math.max(1000, Math.round(3000 * eraMult(y) * priceLevel()));
      if (!pending.length) return notice("Nothing to rush", "File a permit application first. The inspector only speeds up paperwork already on his desk.", riskMenu, true);
      return jCard({
        tag: "Risky moves", iconSrc: ico("1f575-fe0f"), title: "Bribe the inspector",
        lead: "Slip the planning inspector some cash and your pending permits are approved now.",
        rows: [["Bribe", money(cost)], ["Permits rushed", String(pending.length)], ["Consequence", "Fast permit, hidden record"], ["Possible events", "A balcony collapses · The inspector talks"]],
        choices: [["Pay the bribe", () => {
          if (!pay(cost)) return notice("Not enough", `The bribe costs ${money(cost)}.`, riskMenu, true);
          for (const p of pending) {
            p.permit.status = "approved";
            p.permit.bribed = true;
            p.permit.year = y;
            logLine(`Permit approved early for ${landName(p)} after a payment to the inspector.`);
          }
          d.rep = clamp(nm(d.rep) - 4, 0, 100);
          d.risk.push({ k: "bribe", y: y + 1, done: false });
          notice("Permits rushed", "The inspector approved the paperwork. A hidden record stays behind: watch for a balcony collapse or the inspector talking.", riskMenu, true);
        }], ["Back", riskMenu]],
      });
    }
    if (kind === "displace") {
      if (state.age < 18) return notice("Too young", "You must be 18 to buy land in your name.", riskMenu, true);
      const list = listings().filter((l) => Math.round(l.price * 0.65) <= state.money).sort((a, b) => b.price - a.price);
      if (!list.length) return notice("Not enough", "No listing is affordable at the discount. Come back with more cash.", riskMenu, true);
      const p = list[0];
      const price = Math.round(p.price * 0.65);
      return jCard({
        tag: "Risky moves", iconSrc: ico("1f4b0"), title: "Buy cheap and displace neighbors",
        lead: "A hard-pressed owner sells below market. The neighbors who rent there will be pushed out.",
        rows: [["Plot", `${landName(p)} · ${share(p.area)} m²`], ["Market price", money(p.price)], ["Your price", money(price)], ["Consequence", "More profit, worse reputation"], ["Possible events", "Protests · Lawsuit · A new mayor blocks you"]],
        choices: [["Buy and displace", () => {
          if (!pay(price)) return notice("Not enough", `You need ${money(price)} for this plot.`, riskMenu, true);
          d.plots.push({ ...p, bought: y, owner: "you", permit: null, price, displaced: true });
          d.rep = clamp(nm(d.rep) - 12, 0, 100);
          d.risk.push({ k: "displace", y: y + 1, done: false });
          logLine(`Bought ${landName(p)} cheap after pushing out the neighbors (${money(price)}).`);
          notice("Bought cheap", `${landName(p)} is yours for ${money(price)}, well below market. The neighborhood will remember it. Watch for protests, a lawsuit or a new mayor.`, riskMenu, true);
        }], ["Back", riskMenu]],
      });
    }
    const open = d.projects.filter((p) => !p.done);
    if (!open.length) return notice("Nothing being built", "Have a project under construction to switch its materials.", riskMenu, true);
    return jCard({
      tag: "Risky moves", iconSrc: ico("1f3d7-fe0f"), title: "Build with cheap materials",
      lead: "Swap the good materials for the cheapest the supplier has. The budget drops now; the building remembers later.",
      rows: [["Consequence", "Savings now, risk later"], ["Possible events", "Cracks · Tenants leave · Hurricane"]],
      choices: open.map((p) => [`${p.name} · save ${money(Math.round(p.budget * 0.12))}`, () => {
        if (p.cheap) return notice("Already cheap", `${p.name} is already built with cheap materials.`, riskMenu, true);
        const save = Math.round(p.budget * 0.12);
        p.cheap = true;
        p.budget = Math.max(1000, p.budget - save);
        p.value = Math.round(p.value * 0.9);
        p.events ||= [];
        p.events.push({ year: y, text: `Switched to cheap materials and saved ${money(save)}.` });
        d.risk.push({ k: "cheap", y: y + 1, projectId: p.id, done: false });
        logLine(`Used cheap materials on ${p.name}, saving ${money(save)}.`);
        notice("Cheap materials", `${p.name} saved ${money(save)} on the budget. Final value is 10% lower. Watch for cracks, tenants leaving or a hurricane.`, riskMenu, true);
      }]).concat([["Back", riskMenu]]),
    });
  }
  const riskBribe = () => riskRows("bribe");
  const riskDisplace = () => riskRows("displace");
  const riskCheap = () => riskRows("cheap");

  // ------------------------------------------------------------------ menu entry (Occupation > Special Careers)
  function landRowHtml() {
    return `<div class="row sp-pack" id="flLandSp"><img src="${ico("1f3d7-fe0f")}" alt=""><div class="t"><b>Land &amp; Development</b><span>Buy land, build, rent, sell</span></div>${chev()}</div>`;
  }
  function wireLandRow() {
    const row = document.getElementById("flLandSp");
    if (row)
      row.onclick = () => {
        typeof play === "function" && play("choice");
        open();
      };
  }
  function injectSpecial() {
    if (typeof sList === "undefined" || oldEra() || document.getElementById("flLandSp")) return;
    const first = sList.querySelector(".sp-pack");
    if (first) first.insertAdjacentHTML("beforebegin", landRowHtml());
    else sList.insertAdjacentHTML("beforeend", landRowHtml());
    wireLandRow();
  }
  // last resort: put the row in the careers list wherever its header ended up
  function injectAnywhere() {
    if (typeof sList === "undefined" || oldEra() || document.getElementById("flLandSp")) return;
    const title = String((typeof sTitle !== "undefined" && sTitle.textContent) || "");
    if (!/OCCUPATION|SPECIAL CAREERS/i.test(title)) return;
    if (injectOccupation()) return;
    const first = sList.querySelector(".sp-pack");
    if (first) first.insertAdjacentHTML("beforebegin", landRowHtml());
    else sList.insertAdjacentHTML("beforeend", landRowHtml());
    wireLandRow();
  }
  // fallback: Special Careers is merged into Occupation, so look for its header there too
  function injectOccupation() {
    if (typeof sList === "undefined" || oldEra() || document.getElementById("flLandSp")) return false;
    const nodes = sList.children || [];
    for (const sec of nodes) {
      const txt = (sec.textContent || "").trim();
      // the header class can change between versions, so go by its text
      if (/^(special careers|special)$/i.test(txt)) {
        sec.insertAdjacentHTML("afterend", landRowHtml());
        wireLandRow();
        return true;
      }
    }
    return false;
  }
  // keeps the row alive even if another mod rebuilds the careers list
  function keepRow() {
    try {
      if (typeof sList === "undefined" || oldEra()) return;
      const title = String((typeof sTitle !== "undefined" && sTitle.textContent) || "");
      if (!/OCCUPATION|SPECIAL CAREERS/i.test(title)) return;
      if (!document.getElementById("flLandSp")) injectAnywhere();
    } catch {}
  }

  let bootTries = 0;
  function boot() {
    // only the bits the menu needs; everything else is used behind typeof guards
    const ready =
      typeof state !== "undefined" &&
      typeof sList !== "undefined" &&
      typeof document !== "undefined" &&
      typeof document.getElementById === "function" &&
      typeof document.createElement === "function" &&
      !!document.getElementById("ageBtn");
    if (!ready) {
      if (bootTries++ < 100) return setTimeout(boot, 200);
      console.warn("[land-development] game not ready, hooking anyway");
    }
    if (window.__flLandHooked) return;
    window.__flLandHooked = true;
    D();
    // the row lives in Occupation > Special Careers (merged into Occupation by occupation-merge)
    const origSpecial = window.openSpecialCareers;
    if (typeof origSpecial === "function")
      window.openSpecialCareers = function () {
        const r = origSpecial.apply(this, arguments);
        try {
          injectSpecial();
        } catch (e) {
          console.warn("[land-development] special careers", e);
        }
        return r;
      };
    const origOcc = window.openOccupation;
    if (typeof origOcc === "function")
      window.openOccupation = function () {
        const r = origOcc.apply(this, arguments);
        // occupation-merge moves the special rows after this call; add the row after that
        setTimeout(() => {
          try {
            injectOccupation();
          } catch (e) {
            console.warn("[land-development] occupation", e);
          }
        }, 0);
        return r;
      };

    // the careers list can be rebuilt by other mods, so keep an eye on it
    try {
      if (typeof MutationObserver === "function" && sList) {
        let timer = 0;
        new MutationObserver(() => {
          clearTimeout(timer);
          timer = setTimeout(() => {
            try {
              injectAnywhere();
            } catch (e) {
              console.warn("[land-development] menu watch", e);
            }
          }, 0);
        }).observe(sList, { childList: true });
      }
    } catch (e) {
      console.warn("[land-development] observer", e);
    }

    const btn = document.getElementById("ageBtn");
    if (btn) btn.addEventListener("click", () => setTimeout(() => {
      try {
        tick();
      } catch (e) {
        console.warn("[land-development] tick", e);
      }
    }, 0));
    try {
      setInterval(keepRow, 1200);
    } catch {}
    console.log("[land-development] loaded");
  }

  window.FL_LANDDEV = {
    open,
    market,
    myLand,
    projectsScreen,
    contractors,
    portfolio,
    rentalScreen,
    agriScreen,
    companiesScreen,
    cityScreen,
    historyScreen,
    finScreen,
    riskMenu,
    listings,
    data: D,
    totals,
    tick,
    types: TYPES,
    land: LAND,
    firms,
    est,
    yearNow,
  };
  // landlord.js may have taken FL_LAND already; only fill it in when it is free
  if (!window.FL_LAND) window.FL_LAND = window.FL_LANDDEV;
  boot();
})();
