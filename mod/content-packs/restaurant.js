/* [mod] Restaurateur for NaBlooLife (restaurant.js).
 *
 * A BitLife-style restaurant expansion pack:
 *  - Cooking classes from age 10 (skill 0-100).
 *  - First venue at 18: café, bar or restaurant (no bars where alcohol is illegal).
 *  - Each venue has a cuisine (16), a 3-ingredient concept, a menu picked from the
 *    Recipe Book (levels 1-3), a chef, a front-of-house manager, a supplier contract
 *    (5 years, three tiers), amenities, expansions (2) and a rebrand.
 *  - Foodie trends change every 2 years and boost venues that match them.
 *  - Up to 5 venues. The 2nd to 5th cost more; the 5th (Destination Restaurant) needs
 *    every one of the first four to be worth $4,500,000.
 *  - Style bonuses at 3 and 5 venues of the same kind:
 *      cafés: +2 / +3 popularity · bars: 1.25x / 1.5x income
 *      restaurants: 1.1x +1 / 1.25x +2 popularity.
 *  - Awards: Michelin stars (restaurants, chef skill 100, max 3), Pinnacle Awards (bars),
 *    Golden Beans (cafés).
 *  - Yearly events: opening night, health inspector, food critic, supplier trouble,
 *    a viral dish, trend alert.
 *  - Inheritance: on death the eldest child (18+) takes over. Venues are lost in jail and
 *    sold when you move to another country.
 *
 * Art: every icon tries restaurant/<asset>.png first and falls back to an emoji PNG.
 * State: state.resto (plain JSON, travels with the save).
 * API: window.FL_REST = { open, state, tick, createVenue, incomeOf, qualityOf, ... }.
 */
(() => {
  "use strict";
  if (window.FL_REST) return;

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
  const warn = (w, e) => { try { console.warn("[restaurant] " + w, e); } catch {} };
  const sayIt = (s) => { try { typeof say === "function" && say(s); } catch {} };
  const render = () => { try { typeof renderStats === "function" && renderStats(); } catch {} };
  const note = (t, m, cb) => { try { typeof notice === "function" && notice(t, m, cb || null, true); } catch (e) { warn("notice", e); } };
  const card = (o) => {
    try {
      if (typeof jCard === "function") jCard({ tag: "Restaurateur", iconSrc: "emoji/1f373.png", ...o });
    } catch (e) {
      warn("card", e);
    }
  };
  const yearNow = () => Math.round((Number(state.birthYear) || 2000) + (Number(state.age) || 0));
  const D = () => window.FL_REST_DATA;
  const TYPES = () => D().TYPES;
  const AMEN = (id) => D().AMENITIES.find((a) => a.id === id) || null;
  const SUP = (id) => D().SUPPLIERS.find((s) => s.id === id) || D().SUPPLIERS[1];
  const CU = (id) => D().CUISINES.find((c) => c.id === id) || D().CUISINES[0];
  const ICO = "restaurant/restaurateur.png";
  const LEGACY_KEY = "fl-rest-heir";

  // icon: try the pack asset, fall back to the game's emoji PNG
  const ico = (art, hex, fb) => `<img src="${art}" alt="" style="object-fit:contain" onerror="this.onerror=null;this.src='emoji/${fb || hex}.png'">`;
  const icoCU = (c) => ico(c.art, c.hex, c.emojiFallback || "1f37d-fe0f");
  const icoT = (t) => ico(t.art, t.hex, "1f37d-fe0f");
  // venue art: local-<type>.png, then -2 / -3 after each expansion
  const venueArt = (v) => {
    const T = TYPES()[v.type] || TYPES().restaurant;
    const lvl = Math.max(0, Math.min(2, Number(v.expansions) || 0));
    return lvl ? T.art.replace(/\.png$/, "-" + (lvl + 1) + ".png") : T.art;
  };
  // chef portrait from the 12 chef icons (stable by name)
  const chefArt = (name) => {
    const s = String(name || "");
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return "restaurant/chef-" + ((h % 12) + 1) + ".png";
  };

  // ------------------------------------------------------------------ state
  const R = () => {
    if (!state.resto || typeof state.resto !== "object" || Array.isArray(state.resto)) state.resto = {};
    const r = state.resto;
    if (!Array.isArray(r.venues)) r.venues = [];
    if (!Number.isFinite(Number(r.skill))) r.skill = 0;
    if (!Number.isFinite(Number(r.recipeLevel)) || r.recipeLevel < 1 || r.recipeLevel > 3) r.recipeLevel = 1;
    if (!Number.isFinite(Number(r.trendIdx))) r.trendIdx = 0;
    if (!Number.isFinite(Number(r.trendYear))) r.trendYear = yearNow();
    if (!Number.isFinite(Number(r.nextId)) || r.nextId < 1) r.nextId = 1;
    if (!Number.isFinite(Number(r.lastAge))) r.lastAge = -1;
    if (!Number.isFinite(Number(r.lastClassYear))) r.lastClassYear = 0;
    if (!r.country) r.country = state.country || "";
    if (!Number.isFinite(Number(r.nextAwardYear))) r.nextAwardYear = 0;
    r.skill = cl(r.skill);
    return r;
  };

  const pay = (n) => {
    const amt = Math.max(0, Math.round(Number(n) || 0));
    if ((Number(state.money) || 0) < amt) return false;
    state.money = (Number(state.money) || 0) - amt;
    render();
    return true;
  };
  const earn = (n) => {
    state.money = (Number(state.money) || 0) + Math.round(Number(n) || 0);
    render();
  };
  let lastError = "";
  const fail = (msg) => { lastError = String(msg || "That did not work."); return null; };
  const err = () => lastError || "That did not work.";

  // ------------------------------------------------------------------ dishes
  const _flat = {};
  const CAT_PRICE = { starter: 9, main: 21, dessert: 10, drink: 8 };
  function dishesOf(cid) {
    if (_flat[cid]) return _flat[cid];
    const c = CU(cid);
    const out = [];
    [["starter", "s"], ["main", "m"], ["dessert", "d"], ["drink", "b"]].forEach(([cat, k]) => {
      const arr = c.dishes[k] || [];
      arr.forEach((name, i) => {
        const tier = arr.length <= 2 ? 3 : i < arr.length * 0.4 ? 1 : i < arr.length * 0.75 ? 2 : 3;
        out.push({ name, cat, tier, price: Math.round(CAT_PRICE[cat] * (0.8 + tier * 0.35) * 10) / 10 });
      });
    });
    return (_flat[cid] = out);
  }
  const unlockCount = (lvl) => [0, 8, 16, 999][cl(lvl, 1, 3)];
  const unlocked = (cid) => dishesOf(cid).slice(0, unlockCount(R().recipeLevel));
  const capOf = () => D().RECIPE_CAP[cl(R().recipeLevel, 1, 3)];
  const dishOf = (cid, name) => dishesOf(cid).find((d) => d.name === name) || null;
  // Dish icons cut from the NO TOCAR - ASSETS sheets (restaurant/dish-<cuisine>-NN.png).
  const DISH_ART = {
    it: { "Spaghetti Carbonara": 1, "Margherita Pizza": 2, "Ravioli di Ricotta": 3, "Penne all'Arrabbiata": 4, "Lasagna alla Bolognese": 5, "Risotto ai Funghi": 6, "Tiramisu": 7, "Tagliatelle al Ragu": 8, "Gnocchi al Pesto": 9, "Caprese Salad": 10, "Espresso": 11, "Cannoli": 12 },
    ar: { "Beef Empanadas": 1, "Asado Ribeye": 2, "Choripán": 3, "Mate": 4, "Milanesa Napolitana": 5, "Panqueques con Dulce de Leche": 6, "Alfajores": 7, "Provoleta": 8, "Bife de Chorizo": 9, "Facturas": 10, "Locro": 11, "Dulce de Leche Flan": 12 },
    fr: { "Madeleines": 1, "Croque Monsieur": 2, "Gougères": 3, "Profiteroles": 4, "Crème Brûlée": 5, "French Onion Soup": 6, "Quiche Lorraine": 7, "Éclair au Chocolat": 8, "Tarte Tatin": 9, "Ratatouille": 10, "Chocolate Mousse": 11, "Bordeaux Glass": 12 },
    gr: { "Pork Gyros": 1, "Greek Salad": 2, "Chicken Souvlaki": 3, "Moussaka": 4, "Tzatziki & Pita": 5, "Saganaki": 6, "Dolmades": 8, "Spanakopita": 9, "Lamb Kleftiko": 11 },
    ma: { "Chicken Tagine": 1, "Couscous Royale": 2, "Mint Tea": 3, "Pastilla": 4, "Harira Soup": 5, "Merguez Sausage": 6, "Msemen": 7, "Zaalouk": 8, "Moroccan Carrot Salad": 9, "Chebakia": 10, "Amlou Dip": 11, "Tanjia": 12 },
    th: { "Pad Thai": 1, "Tom Yum Soup": 2, "Green Curry": 3, "Chicken Satay": 4, "Mango Sticky Rice": 5, "Thai Iced Tea": 6, "Papaya Salad": 7, "Massaman Curry": 8, "Fresh Spring Rolls": 9, "Pineapple Fried Rice": 10, "Basil Chicken": 11, "Khao Soi": 12 },
    tr: { "Iskender Kebab": 1, "Lahmacun": 2, "Pide with Cheese": 3, "Turkish Tea": 4, "Baklava": 5, "Manti": 6, "Adana Kebab": 7, "Turkish Coffee": 8, "Lentil Soup": 10, "Künefe": 11, "Hummus & Pita": 12 },
    vn: { "Beef Pho": 1, "Bánh Mì": 2, "Gỏi Cuốn": 3, "Bun Cha": 4, "Cơm Tấm": 5, "Bánh Xèo": 6, "Vietnamese Iced Coffee": 7, "Cao Lầu": 8, "Bun Bo Hue": 9, "Chả Giò": 10, "Chè Ba Màu": 11, "Bánh Flan": 12 },
  };
  const dishArt = (cid, name) => {
    const m = DISH_ART[cid];
    const n = m && m[name];
    return n ? `restaurant/dish-${cid}-${String(n).padStart(2, "0")}.png` : null;
  };

  // ------------------------------------------------------------------ trends
  const trendNow = () => D().TRENDS[((R().trendIdx % D().TRENDS.length) + D().TRENDS.length) % D().TRENDS.length];
  const trendMatches = (v, tr) => {
    if (!tr) return false;
    return tr.cu === v.cuisine || tr.type === v.type || (tr.ing && v.concept.includes(tr.ing));
  };
  const trendText = (tr) => {
    const bits = [];
    if (tr.cu) bits.push(CU(tr.cu).name + " cuisine");
    if (tr.type) bits.push(TYPES()[tr.type].plural);
    if (tr.ing) bits.push(tr.ing + " on the concept");
    return bits.join(" · ");
  };

  // ------------------------------------------------------------------ venues
  const venues = () => R().venues;
  const venueOf = (id) => venues().find((v) => v.id === id) || null;
  const typeCount = (type) => venues().filter((v) => v.type === type).length;
  function styleInc(v) {
    const n = typeCount(v.type);
    if (v.type === "bar") return n >= 5 ? 1.5 : n >= 3 ? 1.25 : 1;
    if (v.type === "restaurant") return n >= 5 ? 1.25 : n >= 3 ? 1.1 : 1;
    return 1;
  }
  function stylePop(v) {
    const n = typeCount(v.type);
    if (v.type === "cafe") return n >= 5 ? 3 : n >= 3 ? 2 : 0;
    if (v.type === "restaurant") return n >= 5 ? 2 : n >= 3 ? 1 : 0;
    return 0;
  }
  function styleNote(type) {
    const n = typeCount(type);
    const bonus = D().TYPES[type].bonusText;
    return n >= 5 ? "5 " + D().TYPES[type].plural + " bonus active · " + bonus : n >= 3 ? "3 " + D().TYPES[type].plural + " bonus active · " + bonus : bonus;
  }
  const chefSalary = (c) => Math.round(3000 + cl(c.skill) * 180);
  const mgrSalary = (m) => Math.round(2000 + cl(m.service) * 140);
  const menuMult = (v) => {
    const menu = v.menu.map((n) => dishOf(v.cuisine, n)).filter(Boolean);
    const avgT = menu.length ? menu.reduce((s, d) => s + d.tier, 0) / menu.length : 0;
    return 0.75 + Math.min(menu.length, capOf()) * 0.028 + avgT * 0.05;
  };
  function qualityOf(v) {
    const r = R();
    const chefSkill = v.chef ? cl(v.chef.skill) : 0;
    const cook = Math.max(chefSkill, cl(r.skill) * 0.8);
    let q = 18 + cook * 0.45 + cl(r.recipeLevel) * 6;
    for (const id of v.amenities) { const a = AMEN(id); if (a) q += a.qual; }
    if (v.supplier) q += SUP(v.supplier.tier).qual;
    if (v.concept.length >= 3) q += 5;
    const menu = v.menu.map((n) => dishOf(v.cuisine, n)).filter(Boolean);
    if (menu.length) q += (menu.reduce((s, d) => s + d.tier, 0) / menu.length) * 5;
    q += Math.min(3, Number(v.rebrands) || 0) * 2;
    if (v.manager) q += cl(v.manager.service) * 0.08;
    if (v.hygiene < 50) q -= (50 - v.hygiene) * 0.3;
    return cl(q);
  }
  function incomeOf(v) {
    const T = TYPES()[v.type] || TYPES().restaurant;
    const tr = trendNow();
    const match = trendMatches(v, tr) ? 1.22 : 0.94;
    let inc = 0, upkeep = 0, amPop = 0;
    for (const id of v.amenities) { const a = AMEN(id); if (a) { inc += a.inc; upkeep += a.upkeep; amPop += a.pop; } }
    const rev = T.base * (0.35 + cl(v.popularity) / 100) * (0.5 + cl(v.quality) / 100) * menuMult(v) * (1 + (Number(v.expansions) || 0) * 0.45) * (1 + inc) * styleInc(v) * match;
    const chefSal = v.chef ? chefSalary(v.chef) : 0;
    const mgrSal = v.manager ? mgrSalary(v.manager) : 0;
    const supCost = v.supplier ? SUP(v.supplier.tier).cost : 0;
    const rent = rev * 0.1;
    const cost = Math.round(chefSal + mgrSal + supCost + upkeep + rent);
    const rv = Math.round(rev);
    return { rev: rv, cost, net: rv - cost, match, menuLen: v.menu.length, amPop };
  }
  const venueValue = (v) => Math.max(Math.round(Number(v.invested) || 0), Math.round((Number(v.invested) || 0) + (Number(v.totalIncome) || 0) * 2));
  const nextOpenCost = (type) => (venues().length === 0 ? TYPES()[type].cost : D().OPEN_COSTS[venues().length]);
  const destinationReady = () => venues().length === 4 && venues().every((v) => Number(v.value) >= D().DESTINATION_VALUE);
  const barBlocked = () => D().NO_BAR.includes(state.country);
  function venueName(extra) {
    const N = D().NAMES;
    return pick(N.placeA) + " " + pick(N.placeB) + (extra ? " " + extra : "");
  }
  function venueTypeLabel(v) {
    const T = TYPES()[v.type] || TYPES().restaurant;
    return T.name;
  }
  function awardStars(v) {
    let s = "";
    if (v.stars) s += " " + "★".repeat(v.stars);
    if (v.pinnacle) s += " 🏆";
    if (v.bean) s += " ☕";
    return s;
  }

  // create a venue (called from the flow or the API). Returns the venue or null.
  function createVenue(type, cuisine, concept, opts) {
    opts = opts || {};
    const r = R();
    const T = TYPES()[type];
    if (!T) return fail("Unknown venue type.");
    if ((Number(state.age) || 0) < 18) return fail("You must be at least 18 to open your first venue.");
    if (venues().length >= D().MAX_VENUES) return fail("You already own 5 venues. That is the maximum.");
    if (type === "bar" && barBlocked()) return fail("Alcohol is illegal in this country: you cannot open a bar here.");
    let cost = nextOpenCost(type);
    if (venues().length === 4) {
      if (!destinationReady()) return fail(`The 5th venue (Destination Restaurant) needs every one of your first 4 venues to be worth ${money(D().DESTINATION_VALUE)}.`);
      cost = D().OPEN_COSTS[4];
    }
    const c = CU(cuisine);
    if (!Array.isArray(concept) || concept.length < 3) return fail("Pick 3 ingredients for your concept.");
    const unique = [];
    for (const x of concept) if (c.ingredients.includes(x) && !unique.includes(x)) unique.push(x);
    if (unique.length < 3) unique.push(...c.ingredients.filter((x) => !unique.includes(x)).slice(0, 3 - unique.length));
    if (!opts.free && !pay(cost)) return fail("Not enough money to open this venue (" + money(cost) + ").");
    const v = {
      id: "rv" + r.nextId++,
      name: venueName(venues().length === 4 ? "Destination" : null),
      type,
      cuisine: c.id,
      concept: unique.slice(0, 3),
      menu: [],
      expansions: 0,
      amenities: [],
      chef: null,
      manager: null,
      supplier: null,
      popularity: 18,
      hygiene: 70,
      quality: 0,
      value: cost,
      stars: 0,
      pinnacle: false,
      bean: false,
      openedYear: yearNow(),
      lastIncome: 0,
      totalIncome: 0,
      invested: cost,
      rebrands: 0,
    };
    const cap = capOf();
    v.menu = unlocked(c.id).slice(0, Math.min(cap, unlocked(c.id).length)).map((d) => d.name);
    v.popularity = cl(28 + r.skill * 0.15);
    v.quality = qualityOf(v);
    v.value = Math.max(cost, v.invested);
    r.venues.push(v);
    sayIt(`I opened ${v.name}, a ${T.name.toLowerCase()} serving ${c.name} food.`);
    if (!opts.silent) {
      card({
        title: "Opening night",
        lead: `The doors of ${v.name} are open. The first guests walk in, and the whole street can smell the ${c.name} kitchen.`,
        rows: [["Venue", `${T.name} · ${c.name}`], ["Concept", v.concept.join(" · ")], ["Menu", `${v.menu.length} dishes`], ["Starting popularity", Math.round(v.popularity)]],
        choices: [
          ["Run a launch promo (" + money(2000) + ")", () => {
            if (pay(2000)) { v.invested += 2000; v.popularity = cl(v.popularity + 10); sayIt("The opening promo packed the place."); } else sayIt("I could not afford the promo.");
            v.value = venueValue(v);
          }],
          ["Open quietly and save money", () => { v.popularity = cl(v.popularity + 3); }],
        ],
      });
    }
    return v;
  }

  function sellVenue(id, quiet) {
    const r = R();
    const v = venueOf(id);
    if (!v) return fail("Venue not found.");
    const amount = Math.round(venueValue(v) * 0.85);
    earn(amount);
    r.venues = r.venues.filter((x) => x.id !== id);
    if (!quiet) note("Venue sold", `${v.name} was sold for ${money(amount)}.`, () => openHub());
    return amount;
  }

  // ------------------------------------------------------------------ yearly tick
  let _legacyChecked = -1;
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
      return o && Array.isArray(o.venues) && o.venues.length ? o : null;
    } catch { return null; }
  }
  function writeLegacy(o) {
    try { localStorage.setItem(LEGACY_KEY, JSON.stringify(o)); } catch {}
  }
  function clearLegacy() {
    try { localStorage.removeItem(LEGACY_KEY); } catch {}
  }
  function checkLegacy() {
    const r = R();
    const l = readLegacy();
    if (!l) return false;
    if (r.venues.length) return false;
    if (r.lastAge === state.age && _legacyChecked === state.age) return false;
    const yr = yearNow();
    if (yr <= Number(l.year) || (Number(state.age) || 0) < 18) return false;
    if (yr - Number(l.year) > 45) { clearLegacy(); return false; }
    const mine = myLast();
    const match = mine && l.last ? mine.toLowerCase() === String(l.last).toLowerCase() : l.country === state.country;
    if (!match) return false;
    _legacyChecked = state.age;
    r.venues = l.venues.map((v) => ({ ...v, id: "rv" + r.nextId++ }));
    clearLegacy();
    note("Family legacy", `${l.heir || "Your eldest child"} kept the family restaurants going. As the heir you take over ${r.venues.length} venue${r.venues.length === 1 ? "" : "s"}.`);
    return true;
  }
  function handleDeath() {
    const r = R();
    if (!r.venues.length) return;
    const fam = Array.isArray(state.family) ? state.family : [];
    const kids = fam
      .filter((e) => e && e.kind === "child")
      .map((e) => ({ e, age: e.age != null ? Number(e.age) : (Number(state.age) || 0) + (Number(e.ageOffset) || 0) }))
      .filter((k) => k.age >= 18)
      .sort((a, b) => b.age - a.age);
    if (kids.length) {
      const heir = kids[0].e;
      writeLegacy({ heir: `${heir.first || "Your child"} ${heir.last || ""}`.trim(), last: heir.last || "", year: yearNow(), country: state.country || "", venues: JSON.parse(JSON.stringify(r.venues)) });
      sayIt(`${heir.first || "My eldest child"} takes over the family restaurants.`);
    } else {
      sayIt("Without an heir old enough, the restaurants are sold off.");
    }
    r.venues = [];
  }
  function seizeAll() {
    const r = R();
    if (!r.venues.length) return;
    const n = r.venues.length;
    r.venues = [];
    note("Restaurants seized", `While you are in jail, your ${n} venue${n === 1 ? "" : "s"} ${n === 1 ? "is" : "are"} taken over and lost.`);
  }
  function sellAllForMove() {
    const r = R();
    if (!r.venues.length) return;
    let total = 0;
    for (const v of r.venues) total += Math.round(venueValue(v) * 0.8);
    earn(total);
    const n = r.venues.length;
    r.venues = [];
    note("Moved abroad", `You left the country, so your ${n} venue${n === 1 ? " was" : "s were"} sold for ${money(total)}.`);
  }

  function tick() {
    const r = R();
    if (typeof state === "undefined" || !state) return { net: 0, events: [] };
    if (state.dead) { handleDeath(); return { net: 0, events: [], dead: true }; }
    if (state.prison) { seizeAll(); return { net: 0, events: [], seized: true }; }
    if (r.country && r.country !== state.country) { sellAllForMove(); r.country = state.country || ""; }
    if (r.lastAge === state.age) { checkLegacy(); return { net: 0, events: [] }; }
    r.lastAge = state.age;
    checkLegacy();
    const yr = yearNow();
    const age = Number(state.age) || 0;
    const out = { net: 0, events: [] };
    if (r.venues.length === 0) return out;

    // --- trend changes every 2 years
    let trendChanged = false;
    if (yr >= r.trendYear + 2) {
      r.trendIdx = (Number(r.trendIdx) || 0) + 1;
      r.trendYear = yr;
      trendChanged = true;
    }
    const tr = trendNow();

    // --- each venue
    let inspectorDone = false;
    for (const v of r.venues) {
      const inc = incomeOf(v);
      earn(inc.net);
      out.net += inc.net;
      v.lastIncome = inc.net;
      v.totalIncome = (Number(v.totalIncome) || 0) + Math.max(0, inc.net);

      // supplier contract (5 years)
      if (v.supplier) {
        v.supplier.yearsLeft = Math.max(0, (Number(v.supplier.yearsLeft) || 0) - 1);
      }

      // popularity follows quality, amenities, manager, expansion, trend and a chef
      const amPop = v.amenities.reduce((s, id) => { const a = AMEN(id); return a ? s + a.pop : s; }, 0);
      const target = cl(28 + v.quality * 0.35 + amPop + (v.manager ? v.manager.service * 0.18 : 0) + (v.chef ? 5 : -15) + (Number(v.expansions) || 0) * 6 + (inc.match > 1 ? 8 : -2));
      v.popularity = cl(v.popularity + Math.round((target - v.popularity) * 0.3) + stylePop(v));

      // hygiene drifts
      const supQ = v.supplier ? SUP(v.supplier.tier).qual : -4;
      v.hygiene = cl(v.hygiene + ri(-5, 3) + (Number(v.expansions) || 0) * 2 + Math.round(supQ * 0.4) + (v.manager ? 2 : 0));

      v.quality = qualityOf(v);
      v.value = venueValue(v);

      // events
      const inspChance = v.hygiene < 55 ? 0.4 : 0.14;
      if (!inspectorDone && ch(inspChance)) {
        inspectorDone = true;
        out.events.push(inspectorEvent(v));
      } else if (v.supplier && v.supplier.yearsLeft === 0) {
        v.supplier.yearsLeft = D().SUPPLIER_YEARS;
        out.events.push(supplierRenewEvent(v));
      } else if (ch(0.22) && v.popularity >= 35) {
        out.events.push(criticEvent(v));
      } else if (ch(0.1) && v.popularity >= 55) {
        v.popularity = cl(v.popularity + 6);
        out.events.push({ title: "A dish went viral", lead: `A short video of the ${pick(dishesOf(v.cuisine)).name} at ${v.name} is everywhere. New faces are lining up at the door.`, rows: [["Venue", v.name], ["Popularity", "+6"]] });
      }
    }

    // --- awards
    for (const v of r.venues) {
      if (v.type === "restaurant") {
        const eligible = v.stars < 3 && v.chef && Number(v.chef.skill) >= 100 && v.quality >= 82 && v.popularity >= 70;
        if (eligible) {
          v.stars += 1;
          v.popularity = cl(v.popularity + 8);
          out.events.push({ title: v.stars === 3 ? "Three Michelin stars!" : "Michelin star awarded", lead: `${v.name} earned ${v.stars === 3 ? "its third Michelin star. It is now one of the best restaurants in the world." : v.stars === 2 ? "a second Michelin star." : "its first Michelin star."}`, rows: [["Restaurant", v.name], ["Stars", "★".repeat(v.stars)], ["Chef", v.chef.name]] });
        } else if (v.stars > 0 && v.quality < 60 && ch(0.35)) {
          v.stars -= 1;
          out.events.push({ title: "Michelin star lost", lead: `${v.name} lost a star. The guide says the kitchen has slipped.`, rows: [["Restaurant", v.name], ["Stars", v.stars ? "★".repeat(v.stars) : "none"]] });
        }
      } else if (v.type === "bar" && !v.pinnacle && v.popularity >= 85 && v.quality >= 75) {
        v.pinnacle = true;
        out.events.push({ title: "Pinnacle Award", lead: `${v.name} won a Pinnacle Award, the top prize for bars. The line tonight wraps around the block.`, rows: [["Bar", v.name], ["Award", D().AWARDS.pinnacle]] });
      } else if (v.type === "cafe" && !v.bean && v.popularity >= 85 && v.quality >= 75) {
        v.bean = true;
        out.events.push({ title: "Golden Bean", lead: `${v.name} won a Golden Bean, the award for the best café of the year.`, rows: [["Café", v.name], ["Award", D().AWARDS.bean]] });
      }
    }

    // --- trend alert goes first, then the rest of the events, then a summary if nothing happened
    if (trendChanged) {
      card({ title: "Foodie trend alert", lead: `Foodies are moving on: the new trend is ${tr.name}. ${trendText(tr)}. Venues that fit the trend get more guests; the rest lose a few.`, rows: [["Trend", tr.name], ["Fits", trendText(tr)]], ok: true });
    }
    for (const e of out.events) card({ ...e, ok: e.choices ? undefined : true, choices: e.choices || undefined });
    if (!trendChanged && !out.events.length) {
      note("Restaurateur", `Your venues made ${money(out.net)} this year.`, null);
    }
    return out;
  }

  function inspectorEvent(v) {
    const good = v.hygiene >= 60;
    if (good) {
      v.popularity = cl(v.popularity + 4);
      v.hygiene = cl(v.hygiene + 3);
      return { title: "Health inspection passed", lead: `The inspector checked ${v.name} and gave it an A. The report is now on the wall by the door.`, rows: [["Venue", v.name], ["Grade", "A"], ["Popularity", "+4"]] };
    }
    const fine = Math.round(1500 + (60 - v.hygiene) * 180);
    state.money = (Number(state.money) || 0) - fine;
    render();
    v.popularity = cl(v.popularity - 6);
    return {
      title: "Health inspection failed",
      lead: `The inspector found problems at ${v.name} and wrote a fine. The kitchen needs a deep clean.`,
      rows: [["Venue", v.name], ["Fine", money(fine)], ["Hygiene", v.hygiene + "/100"]],
      choices: [
        ["Pay a cleaning crew (" + money(2500) + ")", () => { if (pay(2500)) { v.hygiene = cl(v.hygiene + 25); sayIt("The kitchen is spotless again."); } else sayIt("I could not pay the cleaning crew."); }],
        ["Clean it yourself", () => { v.hygiene = cl(v.hygiene + 12); v.popularity = cl(v.popularity - 2); }],
      ],
    };
  }
  function supplierRenewEvent(v) {
    const s = SUP(v.supplier.tier);
    return {
      title: "Supplier contract ended",
      lead: `The 5-year contract with ${s.name} for ${v.name} is over. Time to renew or change supplier.`,
      rows: [["Venue", v.name], ["Supplier", s.name], ["Yearly cost", money(s.cost)]],
      choices: [["Renew with " + s.name, () => { v.supplier.yearsLeft = D().SUPPLIER_YEARS; }], ["Sort it out from the venue screen", () => {}]],
    };
  }
  function criticEvent(v) {
    const jitter = ri(-2, 2);
    const score = Math.max(1, Math.min(5, Math.round((v.quality + jitter) / 20)));
    const up = score >= 4 ? 6 : score === 3 ? 1 : -4;
    v.popularity = cl(v.popularity + up);
    return { title: "Food critic review", lead: `A food critic ate at ${v.name} and published a review with ${score} out of 5.`, rows: [["Venue", v.name], ["Rating", score + " / 5"], ["Popularity", (up >= 0 ? "+" : "") + up]] };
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
  const row = (id, iconHtml, title, sub, dis) => `<div class="row${dis ? " dis" : ""}" data-r="${esc(id)}">${iconHtml}<div class="t"><b>${esc(title)}</b><span>${esc(sub)}</span></div>${dis ? "" : chev()}</div>`;
  const plainRow = (title, sub, iconHtml) => `<div class="row">${iconHtml || ""}<div class="t"><b>${esc(title)}</b><span>${esc(sub)}</span></div></div>`;
  const sec = (t) => `<div class="sec">${esc(t)}</div>`;
  const wire = (map) => {
    if (typeof sList === "undefined" || !sList || !sList.querySelectorAll) return;
    sList.querySelectorAll("[data-r]").forEach((el) => {
      if (el.classList && el.classList.contains("dis")) return;
      el.onclick = () => {
        snd("choice");
        const key = el.dataset ? el.dataset.r : el.getAttribute("data-r");
        const f = typeof map === "function" ? map(key) : map[key];
        if (f) f(key);
      };
    });
  };
  const backHub = () => openHub();
  const backSpecial = () => {
    if (typeof openSpecialCareers === "function") { try { openSpecialCareers(); return; } catch {} }
    if (typeof screen !== "undefined" && screen && screen.classList) screen.classList.remove("open");
  };

  // ------------------------------------------------------------------ hub
  function openHub() {
    if (typeof state === "undefined" || !state) return;
    const r = R();
    checkLegacy();
    if (!openScreen("RESTAURATEUR", backSpecial)) return;
    snd("choice");
    const n = venues().length;
    const stars = venues().reduce((s, v) => s + (Number(v.stars) || 0), 0);
    const lastTotal = venues().reduce((s, v) => s + (Number(v.lastIncome) || 0), 0);
    let h = plainRow("Restaurateur", `${n}/${D().MAX_VENUES} venues · cooking skill ${r.skill}/100 · ${stars} Michelin star${stars === 1 ? "" : "s"}${n ? " · last year " + money(lastTotal) : ""}`, ico(ICO, "1f373"));
    h += sec("Kitchen");
    h += row("classes", ico("restaurant/cocina-abierta.png", "1f373", "1f9d1-200d-1f373"), "Cooking classes", (Number(state.age) || 0) < 10 ? "Available from age 10" : r.skill >= 100 ? "Skill 100 — master chef" : `${money(D().CLASS_COST)} a class · once a year · skill ${r.skill}/100`, (Number(state.age) || 0) < 10);
    h += row("recipe", ico("restaurant/receta.png", "1f4d6"), "Recipe Book", `Level ${r.recipeLevel}/3 · ${Math.min(dishesOf("it").length, unlockCount(r.recipeLevel))}+ dishes per cuisine · ${capOf()} dishes on a menu`);
    h += row("trend", ico("restaurant/tendencia.png", "1f4c8"), "Foodie trend", `${trendNow().name} · ${trendText(trendNow())}`);
    h += sec("Your venues");
    if (!n) h += plainRow("No venues yet", (Number(state.age) || 0) < 18 ? "You can open your first café, bar or restaurant at 18." : "Open your first café, bar or restaurant.");
    for (const v of venues()) {
      const T = TYPES()[v.type] || TYPES().restaurant;
      h += row("venue:" + v.id, ico(venueArt(v), T.hex, "1f37d-fe0f"), v.name + awardStars(v), `${T.name} · ${CU(v.cuisine).name} · popularity ${v.popularity} · ${money(v.lastIncome)} last year`);
    }
    const canOpen = (Number(state.age) || 0) >= 18 && n < D().MAX_VENUES;
    let newSub;
    if (n >= D().MAX_VENUES) newSub = "You own the maximum of 5 venues";
    else if ((Number(state.age) || 0) < 18) newSub = "From age 18";
    else if (n === 4) newSub = destinationReady() ? `Destination Restaurant · ${money(D().OPEN_COSTS[4])}` : `Needs every one of your 4 venues to be worth ${money(D().DESTINATION_VALUE)}`;
    else newSub = `Café ${money(TYPES().cafe.cost)} · Bar ${money(TYPES().bar.cost)} · Restaurant ${money(TYPES().restaurant.cost)}`;
    h += row("new", ico("restaurant/restaurateur.png", "1f373"), "Open a new venue", newSub, !canOpen || (n === 4 && !destinationReady()));
    h += sec("Recognition");
    const pinn = venues().filter((v) => v.pinnacle).length;
    const beans = venues().filter((v) => v.bean).length;
    h += row("awards", ico("restaurant/michelin-1.png", "2b50", "1f3c6"), "Awards", `${stars} Michelin star${stars === 1 ? "" : "s"} · ${pinn} Pinnacle Award${pinn === 1 ? "" : "s"} · ${beans} Golden Bean${beans === 1 ? "" : "s"}`);
    sList.innerHTML = h;
    const map = {
      classes: openClasses,
      recipe: () => openRecipe(null),
      trend: openTrend,
      new: openTypePick,
      awards: openAwards,
    };
    for (const v of venues()) map["venue:" + v.id] = () => openVenue(v.id);
    wire(map);
  }

  // ------------------------------------------------------------------ cooking classes
  function openClasses() {
    const r = R();
    const yr = yearNow();
    if ((Number(state.age) || 0) < 10) return note("Too young", "Cooking classes start at age 10.");
    if (r.skill >= 100) return note("Master chef", "Your cooking skill is already 100.");
    if (r.lastClassYear === yr) return note("Cooking classes", "You already took a class this year. Come back next year.");
    if (!pay(D().CLASS_COST)) return note("Cooking classes", `You need ${money(D().CLASS_COST)} for a class.`);
    r.lastClassYear = yr;
    const gain = ri(4, 8);
    r.skill = cl(r.skill + gain);
    sayIt(`I took a cooking class and my skill went up to ${r.skill}.`);
    note("Cooking classes", `You learned new techniques. Cooking skill +${gain} (now ${r.skill}/100).`, () => openHub());
  }

  // ------------------------------------------------------------------ recipe book
  function recipeUpgrade() {
    const r = R();
    if (r.recipeLevel >= 3) return fail("Your Recipe Book is already at level 3.");
    const next = r.recipeLevel + 1;
    const cost = D().RECIPE_COST[next - 1];
    const needSkill = next === 2 ? 30 : 60;
    if (r.skill < needSkill) return fail(`You need cooking skill ${needSkill} for Recipe Book level ${next}.`);
    if (!pay(cost)) return fail(`You need ${money(cost)} to upgrade the Recipe Book.`);
    r.recipeLevel = next;
    for (const v of venues()) v.quality = qualityOf(v);
    sayIt(`I upgraded the Recipe Book to level ${next}.`);
    return next;
  }
  function openRecipe(id) {
    const r = R();
    const v = id ? venueOf(id) : null;
    if (!openScreen("RECIPE BOOK", v ? () => openVenue(v.id) : backHub)) return;
    let h = plainRow(`Recipe Book · Level ${r.recipeLevel}/3`, `${unlockCount(r.recipeLevel) >= 999 ? "Every dish" : unlockCount(r.recipeLevel) + " dishes"} per cuisine unlocked · up to ${capOf()} dishes on a menu`, ico("restaurant/receta.png", "1f4d6"));
    h += sec("Levels");
    for (let lvl = 1; lvl <= 3; lvl++) {
      const cost = lvl === 1 ? 0 : D().RECIPE_COST[lvl - 1];
      const need = lvl === 1 ? 0 : lvl === 2 ? 30 : 60;
      const sub = lvl <= r.recipeLevel ? `Unlocked · ${lvl === 3 ? "all dishes" : unlockCount(lvl) + " dishes"} · ${D().RECIPE_CAP[lvl]} per menu` : `${lvl === 3 ? "All dishes" : unlockCount(lvl) + " dishes"} · ${D().RECIPE_CAP[lvl]} per menu · ${money(cost)} · cooking skill ${need}`;
      h += plainRow("Level " + lvl, sub, ico("restaurant/receta.png", "1f4d6"));
    }
    if (r.recipeLevel < 3) {
      const next = r.recipeLevel + 1;
      h += row("upgrade", ico("restaurant/receta.png", "1f4d6"), `Upgrade to level ${next}`, `${money(D().RECIPE_COST[next - 1])} · needs cooking skill ${next === 2 ? 30 : 60} (you have ${r.skill})`);
    }
    sList.innerHTML = h;
    wire({ upgrade: () => { const n = recipeUpgrade(); note("Recipe Book", n ? `The Recipe Book is now level ${n}. More dishes are unlocked.` : err(), () => openRecipe(id)); } });
  }

  // ------------------------------------------------------------------ trends
  function openTrend() {
    if (!openScreen("FOODIE TRENDS", backHub)) return;
    const r = R();
    const yr = yearNow();
    let h = plainRow("Current trend: " + trendNow().name, `${trendText(trendNow())} · changes in ${Math.max(1, r.trendYear + 2 - yr)} year(s)`, ico("restaurant/tendencia.png", "1f4c8"));
    h += sec("All trends");
    for (const tr of D().TRENDS) h += plainRow(tr.name, trendText(tr), ico("restaurant/tendencia.png", "1f4c8"));
    sList.innerHTML = h;
  }

  // ------------------------------------------------------------------ awards
  function openAwards() {
    if (!openScreen("AWARDS", backHub)) return;
    const stars = venues().reduce((s, v) => s + (Number(v.stars) || 0), 0);
    let h = plainRow("Michelin Guide", `${stars} star${stars === 1 ? "" : "s"} · restaurants need a chef at skill 100, quality 82+ and popularity 70+`, ico("restaurant/michelin-1.png", "2b50"));
    for (const v of venues().filter((x) => x.type === "restaurant")) h += plainRow(v.name, `Stars: ${v.stars ? "★".repeat(v.stars) : "none"} · chef ${v.chef ? v.chef.name + " (" + v.chef.skill + ")" : "none"}`, ico("restaurant/michelin-1.png", "2b50"));
    h += plainRow("Pinnacle Awards", "Best bars · popularity 85+ and quality 75+", ico("restaurant/premio-cumbre.png", "1f3c6"));
    for (const v of venues().filter((x) => x.type === "bar")) h += plainRow(v.name, v.pinnacle ? "Pinnacle Award won" : `Not yet · popularity ${v.popularity}, quality ${v.quality}`, ico("restaurant/premio-cumbre.png", "1f37a"));
    h += plainRow("Golden Beans", "Best cafés · popularity 85+ and quality 75+", ico("restaurant/granos-oro.png", "1f37c"));
    for (const v of venues().filter((x) => x.type === "cafe")) h += plainRow(v.name, v.bean ? "Golden Bean won" : `Not yet · popularity ${v.popularity}, quality ${v.quality}`, ico("restaurant/granos-oro.png", "2615"));
    sList.innerHTML = h;
  }

  // ------------------------------------------------------------------ open a venue flow
  let draft = null;
  function openTypePick() {
    const r = R();
    const n = venues().length;
    if ((Number(state.age) || 0) < 18) return note("Too young", "You must be at least 18 to open your first venue.");
    if (n >= D().MAX_VENUES) return note("Enough venues", "You already own 5 venues, the maximum.");
    if (n === 4 && !destinationReady()) return note("Destination Restaurant", `Every one of your first four venues must be worth at least ${money(D().DESTINATION_VALUE)} before you open the 5th.`);
    if (!openScreen(n === 4 ? "DESTINATION RESTAURANT" : "NEW VENUE", backHub)) return;
    let h = sec(n === 0 ? "Pick what to open" : `Venue ${n + 1} of ${D().MAX_VENUES} · pick a type`);
    if (n === 4) h += plainRow("Destination Restaurant", "The last one. Every one of your first four venues is worth the requirement.", ico("restaurant/restaurante-destino.png", "1f31f", "1f3c6"));
    for (const key of ["cafe", "bar", "restaurant"]) {
      const T = TYPES()[key];
      const dis = key === "bar" && barBlocked();
      const cost = nextOpenCost(key);
      const sub = dis ? "Alcohol is illegal in this country" : `${money(cost)} · base ${money(T.base)} a year · ${T.bonusText}`;
      h += row("type:" + key, icoT(T), T.name, sub, dis);
    }
    sList.innerHTML = h;
    wire({ "type:cafe": () => startDraft("cafe"), "type:bar": () => startDraft("bar"), "type:restaurant": () => startDraft("restaurant") });
  }
  function startDraft(type) {
    draft = { type, cuisine: null, concept: [] };
    openCuisinePick();
  }
  function openCuisinePick() {
    if (!draft) return openTypePick();
    if (!openScreen("PICK A CUISINE", openTypePick)) return;
    let h = sec(`${TYPES()[draft.type].name} · 16 cuisines · 433 dishes`);
    for (const c of D().CUISINES) {
      const n = dishesOf(c.id).length;
      h += row("cu:" + c.id, icoCU(c), c.name, `${n} dishes · ${c.ingredients.slice(0, 4).join(", ")}...`);
    }
    sList.innerHTML = h;
    const map = {};
    for (const c of D().CUISINES) map["cu:" + c.id] = () => { draft.cuisine = c.id; draft.concept = []; openConceptPick(); };
    wire(map);
  }
  function openConceptPick() {
    if (!draft || !draft.cuisine) return openTypePick();
    const c = CU(draft.cuisine);
    if (!openScreen("3-INGREDIENT CONCEPT", openCuisinePick)) return;
    const sel = draft.concept;
    let h = plainRow(`${c.name} · pick 3 ingredients`, `${sel.length}/3 picked · venues whose concept is on the foodie trend get more guests`, icoCU(c));
    h += sec("Ingredients");
    for (const ing of c.ingredients) {
      const on = sel.includes(ing);
      h += `<div class="row" data-r="ing:${esc(ing)}">${ico("restaurant/ingrediente.png", "1f95c", "1f37d-fe0f")}<div class="t"><b>${on ? "✓ " : ""}${esc(ing)}</b><span>${on ? "On your concept · tap to remove" : "Tap to add"}</span></div></div>`;
    }
    if (sel.length === 3) h += row("go", ico("restaurant/restaurateur.png", "1f373"), `Open the ${TYPES()[draft.type].name}`, `${money(nextOpenCost(draft.type))} · ${c.name} · ${sel.join(" · ")}`);
    sList.innerHTML = h;
    const map = {};
    for (const ing of c.ingredients) {
      map["ing:" + ing] = () => {
        const i = draft.concept.indexOf(ing);
        if (i >= 0) draft.concept.splice(i, 1);
        else if (draft.concept.length < 3) draft.concept.push(ing);
        else note("Concept", "You already picked 3 ingredients. Tap one to remove it first.");
        openConceptPick();
      };
    }
    map.go = () => {
      const v = createVenue(draft.type, draft.cuisine, draft.concept.slice());
      if (!v) return note("Could not open", err());
      draft = null;
      openVenue(v.id);
    };
    wire(map);
  }

  // ------------------------------------------------------------------ venue screen
  function openVenue(id) {
    const v = venueOf(id);
    if (!v) return openHub();
    if (!openScreen(v.name.toUpperCase(), backHub)) return;
    const T = TYPES()[v.type] || TYPES().restaurant;
    const c = CU(v.cuisine);
    const inc = incomeOf(v);
    let h = `<div class="row"><img src="${venueArt(v)}" alt="" style="object-fit:contain" onerror="this.onerror=null;this.src='emoji/1f37d-fe0f.png'"><div class="t"><b>${esc(v.name)}${awardStars(v)}</b><span>${esc(T.name)} · ${esc(c.name)} · concept: ${esc(v.concept.join(" · "))}</span></div></div>`;
    h += plainRow("Popularity", `${v.popularity}/100${trendMatches(v, trendNow()) ? " · on trend" : " · off trend"}`, ico("restaurant/tendencia.png", "1f4c8"));
    h += plainRow("Quality", `${v.quality}/100 · ${cl(v.hygiene)} hygiene`, ico("restaurant/plato.png", "1f37d-fe0f"));
    h += plainRow("Last year", `${money(v.lastIncome)} net · ${money(inc.rev)} sales − ${money(inc.cost)} costs`, ico("restaurant/restaurateur.png", "1f4b0"));
    h += plainRow("Value", `${money(venueValue(v))}${v.type === "restaurant" || venueValue(v) < D().DESTINATION_VALUE ? "" : ""} · invested ${money(v.invested)}`, ico("restaurant/restaurante-destino.png", "1f3e0"));
    if (typeCount(v.type) >= 3) h += plainRow("Style bonus", styleNote(v.type), ico("restaurant/restaurateur.png", "1f31f"));
    h += sec("Kitchen & menu");
    h += row("menu", ico("restaurant/receta.png", "1f374"), "Menu", `${v.menu.length}/${capOf()} dishes · tap to change the dishes`);
    h += row("chef", ico(v.chef ? chefArt(v.chef.name) : "restaurant/chef.png", "1f9d1-200d-1f373", "1f454"), "Chef", v.chef ? `${v.chef.name} · skill ${v.chef.skill}/100 · ${money(chefSalary(v.chef))} a year` : "No chef hired · quality is low");
    h += row("manager", ico("restaurant/encargado.png", "1f454"), "Front-of-house manager", v.manager ? `${v.manager.name} · service ${v.manager.service}/100 · ${money(mgrSalary(v.manager))} a year` : "No manager · service and popularity suffer");
    h += row("suppliers", ico("restaurant/proveedor.png", "1f4e6"), "Suppliers", v.supplier ? `${SUP(v.supplier.tier).name} · contract ${v.supplier.yearsLeft} year${v.supplier.yearsLeft === 1 ? "" : "s"} left · ${money(SUP(v.supplier.tier).cost)} a year` : "No supplier contract · sign for 5 years");
    h += row("amenities", ico("restaurant/terraza.png", "1f3b2", "1f37d-fe0f"), "Amenities", `${v.amenities.length}/${D().AMENITIES.length} added · billiards, terrace, karaoke, neon...`);
    h += sec("Growth");
    const maxed = (Number(v.expansions) || 0) >= D().MAX_EXPANSIONS;
    h += row("expand", ico("restaurant/terraza.png", "1f3d7-fe0f", "1f3e0"), "Expand", maxed ? "Fully expanded" : `${D().EXPAND_NAMES[v.expansions]} · ${money(D().EXPAND_COST[v.expansions])}`, maxed);
    h += row("rebrand", ico("restaurant/rebrand.png", "2728", "1f525"), "Rebrand", `${money(D().REBRAND_COST)} · new name and a fresh push (+popularity)`);
    h += row("sell", ico("restaurant/restaurante-destino.png", "1f4b0", "1f3e0"), "Sell this venue", `Sell for ${money(Math.round(venueValue(v) * 0.85))}`);
    sList.innerHTML = h;
    wire({
      menu: () => openMenu(v.id),
      chef: () => openChef(v.id),
      manager: () => openManager(v.id),
      suppliers: () => openSuppliers(v.id),
      amenities: () => openAmenities(v.id),
      expand: () => buyExpansion(v.id),
      rebrand: () => rebrandVenue(v.id),
      sell: () => card({
        title: "Sell " + v.name + "?",
        lead: `You will get ${money(Math.round(venueValue(v) * 0.85))}. The venue is gone for good.`,
        choices: [["Sell it", () => sellVenue(v.id)], ["Keep it", () => {}]],
      }),
    });
  }

  // ---- menu
  function openMenu(id) {
    const v = venueOf(id);
    if (!v) return openVenue(id);
    if (!openScreen("MENU · " + v.name.toUpperCase(), () => openVenue(v.id))) return;
    const all = dishesOf(v.cuisine);
    const cap = capOf();
    let h = plainRow("Menu", `${v.menu.length}/${cap} dishes · Recipe Book level ${R().recipeLevel} · ${unlocked(v.cuisine).length} unlocked`, ico("restaurant/receta.png", "1f374"));
    h += row("auto", ico("restaurant/receta.png", "1f374"), "Auto-fill the best dishes", `Fills the menu up to ${cap} dishes with the highest-tier unlocked dishes`);
    h += sec("Dishes · " + CU(v.cuisine).name);
    all.forEach((d, i) => {
      const locked = i >= unlockCount(R().recipeLevel);
      const on = v.menu.includes(d.name);
      const catName = { starter: "Starter", main: "Main", dessert: "Dessert", drink: "Drink" }[d.cat];
      const sub = locked ? `Locked · Recipe Book level ${i < 16 ? 2 : 3}` : on ? `On the menu · ${catName} · tier ${d.tier} · ${money(d.price)}` : `Tap to add · ${catName} · tier ${d.tier} · ${money(d.price)}`;
      h += `<div class="row${locked ? " dis" : ""}" data-r="dish:${i}">${ico(dishArt(v.cuisine, d.name) || "restaurant/plato.png", "1f37d-fe0f", "1f35c")}<div class="t"><b>${on ? "✓ " : ""}${esc(d.name)}</b><span>${esc(sub)}</span></div></div>`;
    });
    sList.innerHTML = h;
    const map = {
      auto: () => {
        const best = unlocked(v.cuisine).slice().sort((a, b) => b.tier - a.tier || b.price - a.price).slice(0, cap);
        v.menu = best.map((d) => d.name);
        v.quality = qualityOf(v);
        note("Menu", "The menu was filled with your best unlocked dishes.", () => openMenu(v.id));
      },
    };
    all.forEach((d, i) => {
      if (i >= unlockCount(R().recipeLevel)) return;
      map["dish:" + i] = () => {
        const at = v.menu.indexOf(d.name);
        if (at >= 0) v.menu.splice(at, 1);
        else if (v.menu.length >= cap) return note("Menu full", `Your Recipe Book level only allows ${cap} dishes on the menu. Upgrade the Recipe Book or remove one.`);
        else v.menu.push(d.name);
        v.quality = qualityOf(v);
        openMenu(v.id);
      };
    });
    wire(map);
  }

  // ---- staff
  const pickName = () => pick(D().NAMES.first) + " " + pick(D().NAMES.last);
  let candCache = {};
  function candidates(kind) {
    const key = kind + ":" + yearNow();
    if (candCache[key]) return candCache[key];
    const out = [];
    for (let i = 0; i < 3; i++) {
      const lvl = i === 0 ? ri(20, 45) : i === 1 ? ri(45, 72) : ri(72, 96);
      out.push(kind === "chef" ? { name: pickName(), skill: lvl } : { name: pickName(), service: lvl });
    }
    return (candCache[key] = out);
  }
  function openChef(id) {
    const v = venueOf(id);
    if (!v) return openVenue(id);
    if (!openScreen("CHEF · " + v.name.toUpperCase(), () => openVenue(v.id))) return;
    let h = "";
    if (v.chef) {
      h += plainRow(v.chef.name, `Skill ${v.chef.skill}/100 · salary ${money(chefSalary(v.chef))} a year`, ico(chefArt(v.chef.name), "1f9d1-200d-1f373", "1f454"));
      h += sec("Chef");
      h += row("train", ico(chefArt(v.chef.name), "1f9d1-200d-1f373", "1f454"), "Train with a master chef", `${money(5000)} · chef skill +3 to +7 (max 100)`);
      h += row("school", ico("restaurant/receta.png", "1f4d6", "1f9d1-200d-1f373"), "Culinary academy", `${money(25000)} · chef skill +8 to +15 (max 100)`);
      h += row("fire", ico(chefArt(v.chef.name), "1f6ab"), "Fire the chef", "No severance · you will need a new chef");
    } else {
      h += plainRow("No chef yet", "Hire a chef to raise quality. A chef at skill 100 can earn Michelin stars.", ico("restaurant/chef.png", "1f9d1-200d-1f373", "1f454"));
      h += sec("Candidates this year");
      candidates("chef").forEach((cand, i) => {
        h += row("hire:" + i, ico(chefArt(cand.name), "1f9d1-200d-1f373", "1f454"), cand.name, `Skill ${cand.skill}/100 · salary ${money(chefSalary(cand))} a year`);
      });
    }
    sList.innerHTML = h;
    const map = {};
    if (v.chef) {
      map.train = () => {
        if (!pay(5000)) return note("Chef", "Not enough money.");
        v.chef.skill = cl(v.chef.skill + ri(3, 7));
        v.quality = qualityOf(v);
        note("Chef", `${v.chef.name} trained hard. Skill is now ${v.chef.skill}/100.`, () => openChef(v.id));
      };
      map.school = () => {
        if (!pay(25000)) return note("Chef", "Not enough money.");
        v.chef.skill = cl(v.chef.skill + ri(8, 15));
        v.quality = qualityOf(v);
        note("Chef", `${v.chef.name} finished culinary academy. Skill is now ${v.chef.skill}/100.`, () => openChef(v.id));
      };
      map.fire = () => {
        v.chef = null;
        v.quality = qualityOf(v);
        note("Chef", "The chef was let go.", () => openChef(v.id));
      };
    } else {
      candidates("chef").forEach((cand, i) => {
        map["hire:" + i] = () => {
          v.chef = { name: cand.name, skill: cl(cand.skill) };
          v.quality = qualityOf(v);
          sayIt(`I hired ${cand.name} as chef at ${v.name}.`);
          note("Chef hired", `${cand.name} starts in the kitchen at ${money(chefSalary(v.chef))} a year.`, () => openChef(v.id));
        };
      });
    }
    wire(map);
  }
  function openManager(id) {
    const v = venueOf(id);
    if (!v) return openVenue(id);
    if (!openScreen("MANAGER · " + v.name.toUpperCase(), () => openVenue(v.id))) return;
    let h = "";
    if (v.manager) {
      h += plainRow(v.manager.name, `Service ${v.manager.service}/100 · salary ${money(mgrSalary(v.manager))} a year`, ico("restaurant/encargado.png", "1f454"));
      h += sec("Manager");
      h += row("train", ico("restaurant/encargado.png", "1f454"), "Service training", `${money(4000)} · service +3 to +7 (max 100)`);
      h += row("fire", ico("restaurant/encargado.png", "1f6ab"), "Fire the manager", "No severance · service and popularity will suffer");
    } else {
      h += plainRow("No manager yet", "A front-of-house manager raises popularity, hygiene and service.", ico("restaurant/encargado.png", "1f454"));
      h += sec("Candidates this year");
      candidates("mgr").forEach((cand, i) => {
        h += row("hire:" + i, ico("restaurant/encargado.png", "1f454"), cand.name, `Service ${cand.service}/100 · salary ${money(mgrSalary(cand))} a year`);
      });
    }
    sList.innerHTML = h;
    const map = {};
    if (v.manager) {
      map.train = () => {
        if (!pay(4000)) return note("Manager", "Not enough money.");
        v.manager.service = cl(v.manager.service + ri(3, 7));
        v.quality = qualityOf(v);
        note("Manager", `${v.manager.name} finished training. Service is now ${v.manager.service}/100.`, () => openManager(v.id));
      };
      map.fire = () => {
        v.manager = null;
        v.popularity = cl(v.popularity - 8);
        v.quality = qualityOf(v);
        note("Manager", "The manager was let go.", () => openManager(v.id));
      };
    } else {
      candidates("mgr").forEach((cand, i) => {
        map["hire:" + i] = () => {
          v.manager = { name: cand.name, service: cl(cand.service) };
          v.quality = qualityOf(v);
          sayIt(`I hired ${cand.name} to run the room at ${v.name}.`);
          note("Manager hired", `${cand.name} starts at ${money(mgrSalary(v.manager))} a year.`, () => openManager(v.id));
        };
      });
    }
    wire(map);
  }

  // ---- suppliers
  function openSuppliers(id) {
    const v = venueOf(id);
    if (!v) return openVenue(id);
    if (!openScreen("SUPPLIERS · " + v.name.toUpperCase(), () => openVenue(v.id))) return;
    let h = plainRow("Suppliers", `Contracts last ${D().SUPPLIER_YEARS} years. Better suppliers cost more and raise quality.`, ico("restaurant/proveedor.png", "1f4e6"));
    h += sec("Choose a supplier");
    for (const s of D().SUPPLIERS) {
      const cur = v.supplier && v.supplier.tier === s.id;
      const sub = cur ? `Current · ${v.supplier.yearsLeft} year${v.supplier.yearsLeft === 1 ? "" : "s"} left · ${money(s.cost)} a year · quality ${s.qual >= 0 ? "+" : ""}${s.qual}` : `${money(s.cost)} a year · quality ${s.qual >= 0 ? "+" : ""}${s.qual} · ${s.desc}`;
      h += row("sup:" + s.id, ico("restaurant/proveedor.png", "1f4e6"), (cur ? "✓ " : "") + s.name, sub);
    }
    sList.innerHTML = h;
    const map = {};
    for (const s of D().SUPPLIERS) {
      map["sup:" + s.id] = () => {
        if (v.supplier && v.supplier.tier === s.id && v.supplier.yearsLeft > 0) return note("Suppliers", `You already have a contract with ${s.name}.`);
        v.supplier = { tier: s.id, yearsLeft: D().SUPPLIER_YEARS };
        v.quality = qualityOf(v);
        sayIt(`I signed a ${D().SUPPLIER_YEARS}-year supplier contract with ${s.name}.`);
        note("Suppliers", `${s.name} will supply ${v.name} for the next ${D().SUPPLIER_YEARS} years.`, () => openSuppliers(v.id));
      };
    }
    wire(map);
  }

  // ---- amenities
  function openAmenities(id) {
    const v = venueOf(id);
    if (!v) return openVenue(id);
    if (!openScreen("AMENITIES · " + v.name.toUpperCase(), () => openVenue(v.id))) return;
    let h = plainRow("Amenities", `Each one adds popularity, income or quality, and has a yearly upkeep.`, ico("restaurant/terraza.png", "1f3b2", "1f37d-fe0f"));
    h += sec("Amenities");
    for (const a of D().AMENITIES) {
      const own = v.amenities.includes(a.id);
      const sub = own ? `Owned · upkeep ${money(a.upkeep)} a year · tap to remove (50% refund)` : `${money(a.cost)} · upkeep ${money(a.upkeep)} a year · +${a.pop} popularity, +${Math.round(a.inc * 100)}% income${a.qual ? ", +" + a.qual + " quality" : ""}`;
      h += row("am:" + a.id, ico(a.art, a.hex, "1f37d-fe0f"), (own ? "✓ " : "") + a.name, sub);
    }
    sList.innerHTML = h;
    const map = {};
    for (const a of D().AMENITIES) {
      map["am:" + a.id] = () => {
        const at = v.amenities.indexOf(a.id);
        if (at >= 0) {
          v.amenities.splice(at, 1);
          const refund = Math.round(a.cost * 0.5);
          earn(refund);
          v.invested = Math.max(0, v.invested - a.cost);
          v.quality = qualityOf(v);
          note("Amenity removed", `${a.name} was removed and sold for ${money(refund)}.`, () => openAmenities(v.id));
        } else {
          if (!pay(a.cost)) return note("Amenities", `You need ${money(a.cost)} to add ${a.name}.`);
          v.amenities.push(a.id);
          v.invested += a.cost;
          v.quality = qualityOf(v);
          note("Amenity added", `${a.name} is now part of ${v.name}.`, () => openAmenities(v.id));
        }
      };
    }
    wire(map);
  }

  // ---- expand
  function buyExpansion(id) {
    const v = venueOf(id);
    if (!v) return openVenue(id);
    const lvl = Number(v.expansions) || 0;
    if (lvl >= D().MAX_EXPANSIONS) return note("Expanded", "This venue is already fully expanded.");
    const cost = D().EXPAND_COST[lvl];
    if (!pay(cost)) return note("Expand", `You need ${money(cost)} to expand ${v.name}.`);
    v.expansions = lvl + 1;
    v.invested += cost;
    v.popularity = cl(v.popularity + 6);
    v.quality = qualityOf(v);
    sayIt(`I expanded ${v.name}: ${D().EXPAND_NAMES[lvl]}.`);
    note("Expanded", `${D().EXPAND_NAMES[lvl]} is open. More seats, more guests.`, () => openVenue(v.id));
  }
  function rebrandVenue(id) {
    const v = venueOf(id);
    if (!v) return openVenue(id);
    if (!pay(D().REBRAND_COST)) return note("Rebrand", `You need ${money(D().REBRAND_COST)} to rebrand ${v.name}.`);
    const old = v.name;
    v.name = venueName();
    v.rebrands = (Number(v.rebrands) || 0) + 1;
    v.invested += D().REBRAND_COST;
    v.popularity = cl(v.popularity + 8);
    v.quality = qualityOf(v);
    v.value = venueValue(v);
    sayIt(`I rebranded ${old} as ${v.name}.`);
    note("Rebranded", `${old} is now ${v.name}. The fresh look brought new guests.`, () => openVenue(v.id));
  }

  // ------------------------------------------------------------------ menu hooks
  function hookSpecialCareers() {
    const draw = () => {
      try {
        if (!sList.querySelector || !sList.querySelector) return;
        if (sList.querySelector('[data-pack="restaurant"]')) return;
        const r = R();
        const n = r.venues.length;
        const sub = n ? `${n} venue${n === 1 ? "" : "s"} · ${r.venues.reduce((s, v) => s + (Number(v.stars) || 0), 0)} Michelin star${r.venues.reduce((s, v) => s + (Number(v.stars) || 0), 0) === 1 ? "" : "s"} · tap to manage` : "Run cafés, bars and restaurants: cooking classes from 10, 16 cuisines, 433 dishes, chefs, awards and heirs";
        const html = `<div class="row sp-pack" data-pack="restaurant">${ico(ICO, "1f373")}<div class="t"><b>Restaurateur</b><span>${esc(sub)}</span></div>${chev()}</div>`;
        const anchor = sList.querySelector('[data-pack="fighter"]') || sList.querySelector(".sp-pack");
        if (anchor && anchor.insertAdjacentHTML) anchor.insertAdjacentHTML("beforebegin", html);
        else if (sList.insertAdjacentHTML) sList.insertAdjacentHTML("beforeend", html);
        const el = sList.querySelector('[data-pack="restaurant"]');
        if (el) el.onclick = () => { snd("choice"); openHub(); };
      } catch (e) {
        warn("menu", e);
      }
    };
    const orig = window.openSpecialCareers;
    if (typeof orig === "function" && !orig.__restPack) {
      const wrapped = function () {
        const out = orig.apply(this, arguments);
        draw();
        return out;
      };
      wrapped.__restPack = true;
      window.openSpecialCareers = wrapped;
      try { openSpecialCareers = wrapped; } catch {}
    }
    if (typeof sList !== "undefined" && sList && sList.querySelector && !sList.__restObs && typeof MutationObserver !== "undefined") {
      try {
        sList.__restObs = true;
        const obs = new MutationObserver(() => {
          if (typeof sTitle !== "undefined" && sTitle && /Special Career/i.test(sTitle.textContent || "")) draw();
        });
        obs.observe(sList, { childList: true });
      } catch {}
    }
  }

  function boot() {
    if (typeof state === "undefined" || typeof jCard !== "function" || typeof notice !== "function" || typeof sList === "undefined" || typeof openSpecialCareers !== "function" || !document.getElementById("ageBtn") || !window.FL_REST_DATA) return setTimeout(boot, 80);
    hookSpecialCareers();
    const ageBtn = document.getElementById("ageBtn");
    if (ageBtn && !ageBtn.__restHook) {
      ageBtn.__restHook = true;
      ageBtn.addEventListener("click", () =>
        setTimeout(() => {
          try { tick(); } catch (e) { warn("tick", e); }
        }, 700),
      );
    }
    console.log("[restaurant] loaded · " + D().CUISINES.length + " cuisines · " + D().DISH_COUNT + " dishes");
  }

  window.FL_REST = {
    open: openHub,
    state: R,
    tick,
    createVenue,
    sellVenue,
    openVenue,
    incomeOf,
    qualityOf,
    venueValue,
    trendNow,
    trendMatches,
    dishesOf,
    unlocked,
    styleInc,
    stylePop,
    recipeUpgrade,
    buyExpansion,
    rebrandVenue,
    checkLegacy,
    handleDeath,
    data: () => window.FL_REST_DATA,
  };
  boot();
})();
