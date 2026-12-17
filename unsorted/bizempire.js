/* [base] Business Empire for NaBlooLife.
 *
 * Activities -> Business gets a "Business Empire" section on top (modern era, 18+). It is a second layer next to the
 * old era businesses: real chains and local shops that grow from one store to a global company.
 *
 *  - Buy an existing business (local shop or a franchise) by MAKING AN OFFER: asking price, haggling rounds, due
 *    diligence that reveals hidden problems, a seller that can walk away, a bank loan, or found your own from zero.
 *  - Growth stages: Local -> Regional -> National -> Global, opening locations, products picked from the art catalogs
 *    (clothes, sneakers, food), marketing, rivals, mergers and acquisitions.
 *  - People: operations / marketing / finance managers. Money: loans, investors, IPO and share trading, dividends.
 *  - Yearly events (lawsuits, recalls, price wars, hacks, union, buyout offers for YOUR company, ...).
 *
 * State: state.empire = { cos[], market[], rivals{}, eco, tickAge, nid }.
 * Art: ropa2/ sneakers+clothes stores, tenis/ ropa/ comida/ catalogs (names.json in each), comida-business/,
 * gyms/, heladerias/, concesionarios-business/, tiendas/, joyeria/.
 * Debug: FL_EMP.open(), FL_EMP.tick(), FL_EMP.state(), FL_EMP.EVENTS.
 */
(() => {
  "use strict";
  if (window.FL_EMP) return;

  const rnd = Math.random;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const warn = (w, e) => console.warn("[bizempire] " + w, e);
  const usdf = (n) => {
    try {
      return usd(n);
    } catch {
      return "$" + Math.round(n).toLocaleString("en-US");
    }
  };
  const money = (n) => {
    const a = Math.abs(n);
    const s = a >= 1e9 ? (a / 1e9).toFixed(2) + "B" : a >= 1e6 ? (a / 1e6).toFixed(2) + "M" : a >= 1e4 ? Math.round(a / 1e3) + "K" : Math.round(a).toLocaleString("en-US");
    return (n < 0 ? "-$" : "$") + s;
  };
  const rN = (n) => {
    const m = Math.pow(10, Math.max(1, String(Math.round(Math.abs(n))).length - 3));
    return Math.round(n / m) * m;
  };
  const K = () => {
    try {
      return typeof inflFx === "function" ? inflFx(1.03) : 1;
    } catch {
      return 1;
    }
  };
  const yearNow = () => {
    try {
      return bizYear();
    } catch {
      return 2026;
    }
  };

  // ------------------------------------------------------------------ data
  const BRANDS = {
    mcdonalds: "McDonald's", "burger-king": L("BIZEMPIRE_BURGER_KING"), "taco-bell": L("BIZEMPIRE_TACO_BELL"), dominos: "Domino's", starbucks: FL_I18N.L("BIZEMPIRE_STARBUCKS"), kfc: "KFC", wendys: "Wendy's",
    subway: FL_I18N.L("FIGHT_EVENTS_SUBWAY"), dunkin: "Dunkin'", toyota: FL_I18N.L("CARS_TOYOTA"), bmw: "BMW", "mercedes-benz": "Mercedes-Benz", lamborghini: FL_I18N.L("CARS_LAMBORGHINI"), ferrari: FL_I18N.L("CARS_FERRARI"),
    porsche: FL_I18N.L("CARS_PORSCHE"), audi: FL_I18N.L("CARS_AUDI"), chevrolet: FL_I18N.L("CARS_CHEVROLET"), ford: FL_I18N.L("CARS_FORD"), nissan: FL_I18N.L("CARS_NISSAN"), hyundai: FL_I18N.L("CARS_HYUNDAI"), adidas: "adidas", gucci: FL_I18N.L("BIZEMPIRE_GUCCI"), "jordan-jumpman": FL_I18N.L("MY_JOB_JORDAN"),
  };
  const brandOf = (path) => {
    const f = path.split("/")[1] || "";
    return Object.keys(BRANDS).find((b) => f.startsWith(b)) || null;
  };
  const title = (s) => s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const prettyIcon = (path) => {
    const b = brandOf(path);
    if (b) return BRANDS[b];
    return title((path.split("/")[1] || "").replace(/-(ice-cream-shop|restaurant|store|shop|gym|dealership|jewelry-store|coffee-shop|sandwich-shop|donuts-shop|retail-store|showroom|pizza-restaurant|chicken-restaurant|grill-restaurant)$/, ""));
  };
  const mk = (dir, files) => files.map((f) => `${dir}/${f}`);
  // startup = cost of one location (2026 dollars), rev = yearly revenue of one location, margin = operating margin
  const CATS = {
    clothing: { name: L("BIZEMPIRE_CLOTHING_STORE"), noun: FL_I18N.L("BIZEMPIRE_APPAREL"), staff: L("BIZEMPIRE_SALES_STAFF"), startup: 180e3, rev: 520e3, margin: 0.17, mult: 5, perLoc: 7, wage: 32e3, catalog: "ropa", icons: mk("ropa2", ["hanger-clothing-store", "crown-clothing-store", "t-shirt-clothing-store", "red-hanger-clothing-store", "dress-boutique-store", "x-logo-clothing-store", "denim-jeans-store", "pink-bow-boutique", "skateboard-clothing-store", "gucci-store"]), blurb: L("BIZEMPIRE_TEES_HOODIES_JERSEYS_AND_STREETWEAR") },
    sneaker: { name: L("BIZEMPIRE_SNEAKER_STORE"), noun: FL_I18N.L("BIZEMPIRE_KICKS"), staff: L("BIZEMPIRE_SALES_STAFF"), startup: 220e3, rev: 760e3, margin: 0.16, mult: 5, perLoc: 6, wage: 33e3, catalog: "tenis", icons: mk("ropa2", ["sneaker-store", "adidas-store"]), blurb: L("BIZEMPIRE_JORDANS_DUNKS_AND_YEEZYS_HYPE") },
    food: { name: L("JOBS_FAST_FOOD"), noun: FL_I18N.L("BIZEMPIRE_GRILL"), staff: L("BIZEMPIRE_COOKS_AND_CASHIERS"), startup: 350e3, rev: 1.1e6, margin: 0.1, mult: 6, perLoc: 16, wage: 27e3, catalog: "comida", icons: mk("comida-business", ["mcdonalds-restaurant", "burger-king-restaurant", "taco-bell-restaurant", "dominos-pizza-restaurant", "starbucks-coffee-shop", "kfc-restaurant", "pepper-logo-grill-restaurant", "rooster-chicken-restaurant", "wendys-restaurant", "red-roof-pizza-restaurant", "subway-sandwich-shop", "dunkin-donuts-shop"]), blurb: L("BIZEMPIRE_BURGERS_TACOS_PIZZA_AND_FRIES") },
    icecream: { name: L("JOBS_ICE_CREAM_SHOP"), noun: FL_I18N.L("BIZEMPIRE_CREAMERY"), staff: "scoopers", startup: 90e3, rev: 320e3, margin: 0.2, mult: 4.5, perLoc: 6, wage: 25e3, catalog: null, icons: mk("heladerias", ["pink-soft-serve-ice-cream-shop", "pink-scoop-ice-cream-shop", "cream-cone-ice-cream-shop", "maroon-scoop-ice-cream-shop", "sundae-cherry-ice-cream-shop", "pink-double-scoop-ice-cream-shop", "italian-tricolor-gelato-shop", "neon-ice-cream-shop", "giant-cone-sprinkles-ice-cream-shop", "round-sign-ice-cream-shop", "blue-cherry-ice-cream-shop", "stone-chocolate-scoop-ice-cream-shop"]), blurb: L("BIZEMPIRE_CHEAP_TO_OPEN_GREAT_SUMMERS") },
    gym: { name: FL_I18N.L("JOBS_GYM"), noun: FL_I18N.L("RELATIONSHIPS_AND_FITNESS"), staff: "trainers", startup: 400e3, rev: 900e3, margin: 0.22, mult: 5.5, perLoc: 10, wage: 34e3, catalog: null, icons: mk("gyms", ["dumbbell-logo-gym-red", "g-letter-gym", "muscle-flex-gym", "neon-dumbbell-gym", "24-7-gym", "dumbbell-logo-gym-stone", "yellow-f-logo-gym", "muscle-silhouette-gym", "crown-gym", "jordan-jumpman-gym", "gym-wordmark", "hexagon-dumbbell-gym"]), blurb: L("BIZEMPIRE_MEMBERSHIPS_CLASSES_AND_A_LOT") },
    dealer: { name: L("MILEV_GREENBERETS_CAR_DEALERSHIP"), noun: FL_I18N.L("HOUSING_CARS_MOTORS"), staff: "salespeople", startup: 3.5e6, rev: 24e6, margin: 0.035, mult: 7, perLoc: 40, wage: 52e3, catalog: null, icons: mk("concesionarios-business", ["toyota-dealership", "bmw-dealership", "mercedes-benz-dealership", "lamborghini-dealership", "ferrari-dealership", "porsche-dealership", "audi-dealership", "red-slash-car-dealership", "chevrolet-dealership", "ford-dealership", "nissan-dealership", "hyundai-dealership"]).concat(mk("tiendas", ["car-showroom-glass-front", "blue-awning-car-showroom"])), blurb: L("BIZEMPIRE_HUGE_REVENUE_THIN_MARGINS_LOTS") },
    jewelry: { name: L("JOBS_JEWELRY_STORE"), noun: FL_I18N.L("HOUSING_CARS_JEWELERS"), staff: "jewelers", startup: 600e3, rev: 1.6e6, margin: 0.25, mult: 6, perLoc: 6, wage: 45e3, catalog: null, icons: mk("joyeria", ["diamond-jewelry-store-cream", "crown-jewelry-store-marble", "gold-ring-jewelry-store", "diamond-jewelry-store-black", "gold-g-jewelry-store", "diamond-jewelry-store-awning", "gold-rings-jewelry-store", "gold-crown-jewelry-store", "diamond-jewelry-store-dark", "arched-diamond-jewelry-store", "gold-leopard-jewelry-store", "gold-diamond-jewelry-store"]), blurb: L("BIZEMPIRE_RARE_SALES_FAT_MARGINS_A") },
    retail: { name: L("BIZEMPIRE_RETAIL_CONVENIENCE"), noun: FL_I18N.L("ACCOUNT_MARKET_MARKET"), staff: "clerks", startup: 250e3, rev: 900e3, margin: 0.07, mult: 5, perLoc: 7, wage: 28e3, catalog: null, icons: mk("tiendas", ["convenience-store-red-roof", "gas-station-convenience-store", "red-cross-pharmacy", "blue-awning-retail-store", "blue-sign-retail-store", "red-awning-retail-store", "blue-stripe-retail-store", "red-facade-retail-store", "purple-neon-retail-store", "wood-neon-retail-store"]), blurb: L("BIZEMPIRE_CONVENIENCE_STORES_PHARMACIES_AND_GAS") },
  };
  const FOUND_BAN = /^(adidas|gucci)/; // a franchise-only storefront cannot be used when you found your own brand
  const isBrandIcon = (p) => !!brandOf(p);
  const STAGES = [FL_I18N.L("INVEST_LOCAL"), FL_I18N.L("BIZEMPIRE_REGIONAL"), FL_I18N.L("BIZEMPIRE_NATIONAL"), FL_I18N.L("BIZEMPIRE_GLOBAL")];
  const STAGE_MAX = [3, 15, 60, 500];
  const STAGE_MUL = [1, 1.12, 1.25, 1.45];
  const CITIES = [FL_I18N.L("INVEST_MIAMI"), L("FAMILY_TREE_LOS_ANGELES"), FL_I18N.L("INVEST_HOUSTON"), FL_I18N.L("INVEST_CHICAGO"), FL_I18N.L("CARTEL_ATLANTA"), FL_I18N.L("INVEST_DALLAS"), FL_I18N.L("INVEST_PHOENIX"), FL_I18N.L("INVEST_SEATTLE"), FL_I18N.L("INVEST_DENVER"), FL_I18N.L("JOBS_AND_BOSTON"), FL_I18N.L("JOBS_AND_BROOKLYN"), L("LIFE_AND_LAS_VEGAS"), L("BIZEMPIRE_SAN_JUAN"), FL_I18N.L("BIZEMPIRE_TORONTO"), L("FAMILY_TREE_MEXICO_CITY"), FL_I18N.L("LIFE_AND_MADRID"), FL_I18N.L("MARKET_HORSES_LONDON")];
  const PRE = [FL_I18N.L("CHURCH_URBAN"), FL_I18N.L("JOBS_AND_PRIME"), FL_I18N.L("JOBS_AND_GOLDEN"), FL_I18N.L("BIZEMPIRE_METRO"), FL_I18N.L("AVATAR_AND_ROYAL"), FL_I18N.L("MARKET_HORSES_IRON"), L("BIZEMPIRE_BLUE_MOON"), FL_I18N.L("AVATAR_AND_SUNSET"), FL_I18N.L("SPIRITS_AND_APEX"), FL_I18N.L("ACCOUNT_MARKET_NOVA"), FL_I18N.L("JOBS_AND_MAPLE"), FL_I18N.L("AVATAR_AND_HARBOR"), FL_I18N.L("FAMILY_TREE_CROWN"), FL_I18N.L("INVEST_ROCKET"), FL_I18N.L("KID_EVENTS_LUCKY")];
  const NOUN = {
    clothing: [FL_I18N.L("EMAIL_POOL_THREADS"), FL_I18N.L("BIZEMPIRE_APPAREL"), FL_I18N.L("JEWELRY_WEAR"), FL_I18N.L("BIZEMPIRE_FITS")], sneaker: [FL_I18N.L("BIZEMPIRE_KICKS"), FL_I18N.L("BIZEMPIRE_SOLES"), FL_I18N.L("MONEY_AND_SNEAKERS"), FL_I18N.L("BIZEMPIRE_DRIP")], food: [FL_I18N.L("BIZEMPIRE_GRILL"), L("BIZEMPIRE_BURGER_CO"), FL_I18N.L("BIZEMPIRE_WRAPS"), FL_I18N.L("BIZEMPIRE_CRISPY")],
    icecream: [FL_I18N.L("BIZEMPIRE_CREAMERY"), FL_I18N.L("BIZEMPIRE_SCOOPS"), FL_I18N.L("BIZEMPIRE_CONES"), FL_I18N.L("BIZEMPIRE_GELATO")], gym: [FL_I18N.L("RELATIONSHIPS_AND_FITNESS"), L("BIZEMPIRE_IRON_GYM"), L("BIZEMPIRE_BARBELL_CLUB"), FL_I18N.L("BIZEMPIRE_ATHLETICS")], dealer: [FL_I18N.L("HOUSING_CARS_MOTORS"), L("BIZEMPIRE_AUTO_GROUP"), FL_I18N.L("MENUS_AND_CARS"), FL_I18N.L("BIZEMPIRE_AUTOS")],
    jewelry: [FL_I18N.L("HOUSING_CARS_JEWELERS"), FL_I18N.L("MUSICIAN_DIAMONDS"), L("BIZEMPIRE_GOLD_CO"), FL_I18N.L("BIZEMPIRE_GEMS")], retail: [FL_I18N.L("ACCOUNT_MARKET_MARKET"), FL_I18N.L("BIZEMPIRE_MART"), L("BIZEMPIRE_CORNER_STORE"), FL_I18N.L("BIZEMPIRE_EXPRESS")],
  };

  // ------------------------------------------------------------------ catalogs (products)
  const CATALOG = {}; // dir -> [{file,label,price}]
  const hashN = (s) => {
    let h = 7;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h;
  };
  function priceOf(dir, label) {
    const l = label.toLowerCase();
    const j = hashN(l) % 100;
    if (dir === "tenis") return /jordan|yeezy|travis|off-white/.test(l) ? 190 + j * 1.5 : 100 + j * 0.9;
    if (dir === "comida") return +(3 + (j / 100) * (/bucket|combo|box|whole|stacked/.test(l) ? 12 : 7)).toFixed(2);
    if (/chain|necklace/.test(l)) return 350 + j * 6;
    if (/pendant|crown|belt|bracelet/.test(l)) return 250 + j * 5;
    if (/puffer/.test(l)) return 200 + j;
    if (/jacket|hoodie/.test(l)) return 85 + j * 0.8;
    if (/jersey/.test(l)) return 90 + j * 0.6;
    if (/polo/.test(l)) return 65 + j * 0.4;
    if (/jeans|pants|cargo/.test(l)) return 70 + j * 0.5;
    if (/sunglass/.test(l)) return 80 + j * 0.8;
    if (/cap|beanie|mask|bandana/.test(l)) return 15 + j * 0.3;
    if (/short/.test(l)) return 45 + j * 0.3;
    return 28 + j * 0.3;
  }
  async function loadCatalogs() {
    for (const dir of ["ropa", "tenis", "comida"]) {
      try {
        const r = await fetch(`${dir}/names.json`);
        const list = await r.json();
        CATALOG[dir] = list.map((e) => ({ file: e.file.replace(/\.png$/, ""), label: e.label || title(e.file.replace(/\.png$/, "")), price: Math.round(priceOf(dir, e.label || e.file) * 100) / 100 }));
      } catch (e) {
        warn("catalog " + dir, e);
      }
    }
  }
  const prodOf = (dir, file) => (CATALOG[dir] || []).find((p) => p.file === file);

  // ------------------------------------------------------------------ state and money
  const E = () => {
    if (!state.empire || typeof state.empire !== "object") state.empire = {};
    const e = state.empire;
    e.cos ||= [];
    e.market ||= [];
    e.rivals ||= {};
    e.eco ??= 1;
    e.tickAge ??= -1;
    e.mktYear ??= -1;
    e.nid ??= 1;
    return e;
  };
  const enabled = () => !state.dead && state.era !== "1800s" && state.age >= 18 && yearNow() >= 1990;
  const bank = () => (typeof bankTotal === "function" ? bankTotal() : Number(state.money) || 0);
  const refresh = () => {
    try {
      renderStats();
    } catch {}
  };
  const spend = (n) => {
    n = Math.round(n);
    if (n <= 0) return true;
    if (bank() < n) return false;
    let left = n;
    const cash = Math.min(Number(state.money) || 0, left);
    state.money -= cash;
    left -= cash;
    for (const a of state.bankAccts || []) {
      if (left <= 0) break;
      const t = Math.min(a.bal || 0, left);
      a.bal -= t;
      left -= t;
    }
    refresh();
    return true;
  };
  const earn = (n) => {
    state.money = (Number(state.money) || 0) + Math.round(n);
    refresh();
  };
  const note = (t, m, cb) => notice(t, m, cb || null, true);
  const logLine = (s) => {
    try {
      say(s);
    } catch {}
  };
  const heat = (d) => {
    try {
      if (window.FL_RICH) {
        const r = FL_RICH.state();
        r.heat = cl((r.heat || 0) + d);
      }
    } catch {}
  };
  // company money first, then your own
  const payCo = (c, n) => {
    n = Math.round(n);
    if (n <= 0) return true;
    if (c.cash + bank() < n) return false;
    const fromCo = Math.max(0, Math.min(c.cash, n));
    c.cash -= fromCo;
    if (n - fromCo > 0) spend(n - fromCo);
    return true;
  };
  const coFunds = (c) => c.cash + bank();

  // ------------------------------------------------------------------ company maths
  const C_ = (c) => CATS[c.cat];
  const maxLocs = (c) => STAGE_MAX[c.stage];
  const locCost = (c) => rN(C_(c).startup * K() * (0.85 + c.locs * 0.004));
  const salary = (lvl) => rN(70e3 * K() * (1 + lvl * 0.9));
  const avgHype = (c) => (c.stock.length ? c.stock.reduce((s, f) => s + (c.hype[f] ?? 60), 0) / c.stock.length : 50);
  const pressure = (cat) => {
    const r = E().rivals[cat] || [];
    return r.length ? r.reduce((s, x) => s + x.strength, 0) / r.length / 100 : 0.4;
  };
  const estProfit = (c) => C_(c).rev * K() * Math.pow(c.locs, 0.94) * (0.55 + (c.rep / 100) * 0.75) * STAGE_MUL[c.stage] * C_(c).margin * 0.65;
  const profitAvg = (c) => (c.hist.length ? c.hist.slice(-2).reduce((s, h) => s + h.profit, 0) / Math.min(2, c.hist.length) : estProfit(c));
  const mult = (c) => C_(c).mult * (0.75 + c.rep / 200) * (1 + c.stage * 0.12);
  const value = (c) => Math.max(0, Math.max(0, profitAvg(c)) * mult(c) + (c.locs * C_(c).startup * K() * 0.25) + c.cash - c.debt);
  const myValue = (c) => value(c) * c.own;
  const sharePrice = (c) => (c.pub ? value(c) / c.shares : 0);
  const cname = (c) => esc(c.name);
  const img = (p) => `${p}.png`;
  const tot = () => E().cos.reduce((s, c) => s + myValue(c), 0);

  function makeCo(o) {
    const E_ = E();
    const c = {
      id: E_.nid++, cat: o.cat, icon: o.icon, name: o.name, city: o.city || pick(CITIES), franchise: !!o.franchise, locs: o.locs || 1, stage: 0, rep: o.rep ?? 35,
      cash: 0, debt: o.debt || 0, own: 1, pub: false, shares: 1e6, mgr: { ops: 0, mkt: 0, fin: 0 }, mkt: 1, pay: 0.5, stock: [], hype: {}, founded: yearNow(), hist: [], union: false, neg: 0, note: o.note || "",
    };
    if (c.locs > STAGE_MAX[0]) c.stage = c.locs > STAGE_MAX[1] ? 2 : 1;
    const dir = CATS[c.cat].catalog;
    if (dir && CATALOG[dir]) {
      const pool = CATALOG[dir].slice().sort(() => rnd() - 0.5).slice(0, 3);
      c.stock = pool.map((p) => p.file);
      pool.forEach((p) => (c.hype[p.file] = ri(40, 80)));
    }
    return c;
  }

  // ------------------------------------------------------------------ rivals
  function rivalsFor(cat) {
    const E_ = E();
    const arr = (E_.rivals[cat] ||= []);
    while (arr.length < 3) arr.push({ name: `${pick(PRE)} ${pick(NOUN[cat])}`, strength: ri(35, 75), locs: ri(3, 40) });
    return arr;
  }

  // ------------------------------------------------------------------ market (businesses for sale)
  function makeListing() {
    const cat = pick(Object.keys(CATS));
    const C = CATS[cat];
    const icon = pick(C.icons);
    const brand = isBrandIcon(icon);
    const k = K();
    const franchise = brand;
    const locs = franchise ? 1 : rnd() < 0.7 ? 1 : ri(2, 8);
    const city = pick(CITIES);
    const rev = C.rev * k * Math.pow(locs, 0.94) * (0.7 + rnd() * 0.6);
    const real = rev * C.margin * (0.55 + rnd() * 0.8);
    const issues = [];
    if (!franchise) {
      if (rnd() < 0.22) issues.push({ k: "lawsuit", cost: rN(C.startup * k * (0.3 + rnd() * 0.5)), txt: L("BIZEMPIRE_A_PENDING_LAWSUIT") });
      if (rnd() < 0.2) issues.push({ k: "debt", cost: rN(C.startup * k * locs * (0.2 + rnd() * 0.5)), txt: L("BIZEMPIRE_HIDDEN_DEBTS") });
      if (rnd() < 0.25) issues.push({ k: "decline", cost: 0, txt: L("BIZEMPIRE_SALES_HAVE_BEEN_DECLINING") });
    }
    const claimed = issues.length ? real * (1.2 + rnd() * 0.25) : real * (0.94 + rnd() * 0.14);
    const ask = franchise ? rN(C.startup * k * (1.15 + rnd() * 0.35)) : rN(real * C.mult * (0.9 + rnd() * 0.4) + locs * C.startup * k * 0.2);
    return {
      id: E().nid++, cat, icon, franchise, name: franchise ? FL_I18N.L("BIZEMPIRE_FRANCHISE", { BRANDS: BRANDS[brandOf(icon)] }) : `${city} ${pick(NOUN[cat])}`, city, locs, rev, real, claimed, issues, ask,
      motive: rnd(), rounds: 0, dd: false, age: 0,
    };
  }
  function refreshMarket() {
    const E_ = E();
    const y = yearNow();
    if (E_.mktYear === y && E_.market.length) return;
    E_.mktYear = y;
    E_.market = E_.market.filter((l) => rnd() < 0.55 && l.age < 3);
    E_.market.forEach((l) => l.age++);
    while (E_.market.length < 9) E_.market.push(makeListing());
  }
  const reserve = (l) => l.ask * (0.72 + 0.22 * (1 - l.motive));

  // ------------------------------------------------------------------ UI helpers
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const row = (data, ic, t, s) =>
    `<div class="row" ${data}>${ic ? `<img src="${ic}" alt="" style="object-fit:contain">` : ""}<div class="t"><b>${t}</b><span>${s}</span></div>${chev()}</div>`;
  const openScreen = (ttl, back, html) => {
    sTitle.textContent = ttl;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
    sBack.onclick = back;
    sList.innerHTML = html;
    sList.scrollTop = 0;
    screen.classList.add("open");
  };
  const card = (o) => {
    try {
      jCard({ tag: L("BIZEMPIRE_BUSINESS_EMPIRE"), ...o });
    } catch (e) {
      warn("card", e);
    }
  };
  const ccard = (c, o) => card({ iconSrc: img(c.icon), ...o, rows: [[FL_I18N.L("SOCIAL_ACCOUNTS_COMPANY"), cname(c)], ...(o.rows || [])] });
  const noFunds = (back) => note(L("MY_JOB_NOT_ENOUGH_MONEY"), L("LANDLORD_YOU_CANNOT_COVER_THAT_RIGHT"), back);
  const goBiz = () => (typeof openBusiness === "function" ? openBusiness() : screen.classList.remove("open"));

  // ------------------------------------------------------------------ builders: the game's own rows, sections and bars
  const logoRow = (data, ic, t, s_) => `<div class="row" ${data}><img src="${ic}" alt="" style="width:54px;height:38px;object-fit:contain"><div class="t"><b>${t}</b><span>${s_}</span></div>${chev()}</div>`;
  const eSec = (t) => `<div class="sec">${t}</div>`;
  const infoRow = (t, s_) => `<div class="row sm" style="cursor:default"><div class="t"><b style="font-weight:600">${t}</b><span>${s_}</span></div></div>`;
  const barsRow = (list) =>
    `<div class="row" style="flex-direction:column;align-items:stretch;height:auto;padding:8px 14px;cursor:default">${list
      .map(([l, v, hint]) => (window.FL_BARS ? FL_BARS.html(l, v, null, hint) : `<div style="margin:4px 0"><b>${l}</b> ${Math.round(v)}% ${hint || ""}</div>`))
      .join("")}</div>`;
  const injectCss = () => {};

  // ------------------------------------------------------------------ screens: overview
  function openEmpire() {
    const E_ = E();
    const cos = E_.cos;
    const prof = cos.reduce((s_, c) => s_ + (c.last ? c.last.profit * c.own : 0), 0);
    const locs = cos.reduce((s_, c) => s_ + c.locs, 0);
    let h = eSec(FL_I18N.L("BIZEMPIRE_EMPIRE"));
    h += infoRow(L("BIZEMPIRE_COMPAN_YOUR_STAKE", { LENGTH: cos.length, VALUE: cos.length === 1 ? "y" : "ies", MONEY: money(tot()) }), L("BIZEMPIRE_LOCATION_LAST_YEAR_S_PROFIT", { LOCS: locs, VALUE: locs === 1 ? "" : "s", MONEY: money(prof) }));
    h += eSec(L("BIZEMPIRE_YOUR_COMPANIES"));
    if (!cos.length) h += `<div class="row" style="cursor:default"><div class="t"><b>${FL_I18N.L("BIZEMPIRE_NO_COMPANIES_YET")}</b><span>${FL_I18N.L("BIZEMPIRE_BUY_A_BUSINESS_ON_THE")}</span></div></div>`;
    cos.forEach((c, i) => {
      h += logoRow(`data-co="${i}"`, img(c.icon), cname(c), FL_I18N.L("BIZEMPIRE_LOCATION", { STAGES: STAGES[c.stage], LOCS: c.locs, VALUE: c.locs === 1 ? "" : "s", VALUE_2: c.last ? `profit ${money(c.last.profit)}` : L("BIZEMPIRE_JUST_OPENED"), VALUE_3: c.pub ? " · public" : "", VALUE_4: c.franchise ? " · franchise" : "" }));
    });
    h += eSec(FL_I18N.L("DRUGS_GROW"));
    h += row(`data-go="market"`, "freelife/apple/1f4b0.png", L("BIZEMPIRE_BUSINESSES_FOR_SALE"), L("BIZEMPIRE_LISTINGS_MAKE_AN_OFFER", { LENGTH: E_.market.length }));
    h += row(`data-go="found"`, "freelife/apple/1f3d7-fe0f.png", L("BIZEMPIRE_START_A_COMPANY"), L("BIZEMPIRE_OPEN_YOUR_FIRST_LOCATION_FROM"));
    openScreen(L("BIZEMPIRE_BUSINESS_EMPIRE_2"), goBiz, h);
    sList.querySelectorAll("[data-co]").forEach((el) => (el.onclick = () => openCo(cos[+el.dataset.co])));
    sList.querySelectorAll("[data-go]").forEach((el) => (el.onclick = () => (el.dataset.go === "market" ? openMarket() : openFound())));
  }

  // ------------------------------------------------------------------ market and offers
  function openMarket() {
    refreshMarket();
    const E_ = E();
    let h = eSec(L("BIZEMPIRE_FOR_SALE"));
    E_.market.forEach((l, i) => (h += logoRow(`data-l="${i}"`, img(l.icon), esc(l.name), FL_I18N.L("BIZEMPIRE_LOCATION_2", { L: l.franchise ? L("BIZEMPIRE_FRANCHISE_FEE") : FL_I18N.L("BIZEMPIRE_ASKING"), MONEY: money(l.ask), LOCS: l.locs, VALUE: l.locs === 1 ? "" : "s", ESC: esc(l.city) }))));
    if (!E_.market.length) h += `<div class="row" style="cursor:default"><div class="t"><b>${FL_I18N.L("BIZEMPIRE_NOTHING_ON_THE_MARKET")}</b><span>${FL_I18N.L("BIZEMPIRE_COME_BACK_NEXT_YEAR")}</span></div></div>`;
    openScreen(L("BIZEMPIRE_FOR_SALE_2"), openEmpire, h);
    sList.querySelectorAll("[data-l]").forEach((el) => (el.onclick = () => listingCard(E_.market[+el.dataset.l])));
  }
  const mood = (l) => (l.motive > 0.66 ? L("BIZEMPIRE_EAGER_TO_SELL") : l.motive > 0.33 ? L("BIZEMPIRE_OPEN_TO_OFFERS") : L("BIZEMPIRE_IN_NO_HURRY"));

  function listingCard(l) {
    if (!l || !E().market.includes(l)) return openMarket();
    const C = CATS[l.cat];
    const rows = [
      [FL_I18N.L("MINING_AND_TYPE"), C.name],
      [FL_I18N.L("MENUS_AND_CITY"), esc(l.city)],
      [FL_I18N.L("BIZEMPIRE_LOCATIONS"), String(l.locs)],
      [L("BIZEMPIRE_YEARLY_PROFIT"), `${money(l.dd ? l.real : l.claimed)}${l.dd ? " (verified)" : " (claimed)"}`],
      [FL_I18N.L("BIZEMPIRE_ASKING"), usdf(l.ask)],
      [FL_I18N.L("BIZEMPIRE_SELLER"), l.rounds ? mood(l) : FL_I18N.L("JOBS_AND_UNKNOWN")],
    ];
    if (l.franchise) rows.splice(3, 0, [FL_I18N.L("TIMBER_METALS_ROYALTY"), L("BIZEMPIRE_6_OF_REVENUE")]);
    if (l.dd) rows.push([FL_I18N.L("BIZEMPIRE_PROBLEMS"), l.issues.length ? l.issues.map((i) => i.txt).join(", ") : L("BIZEMPIRE_NONE_FOUND")]);
    const choices = [[L("BIZEMPIRE_MAKE_AN_OFFER"), () => offerCard(l)]];
    if (!l.dd && !l.franchise) choices.push([L("BIZEMPIRE_DUE_DILIGENCE", { MONEY: money(l.ask * 0.015) }), () => diligence(l), "gray"]);
    choices.push([FL_I18N.L("WAR_AND_BACK"), openMarket, "gray"]);
    card({ iconSrc: img(l.icon), title: esc(l.name), lead: l.franchise ? L("BIZEMPIRE_A_FRANCHISE_UNIT_THE_BRAND") : L("BIZEMPIRE_A_IN_THE_OWNER_SAYS", { TO_LOWER_CASE: C.name.toLowerCase(), ESC: esc(l.city) }), rows, choices });
  }
  function diligence(l) {
    const fee = Math.round(l.ask * 0.015);
    if (!spend(fee)) return noFunds(() => listingCard(l));
    l.dd = true;
    note(L("BIZEMPIRE_BOOKS_REVIEWED"), l.issues.length ? L("BIZEMPIRE_THE_ACCOUNTANTS_FOUND_PROBLEMS_REAL", { JOIN: l.issues.map((i) => i.txt.toLowerCase()).join(", "), MONEY: money(l.real) }) : L("BIZEMPIRE_EVERYTHING_CHECKS_OUT_REAL_YEARLY", { MONEY: money(l.real) }), () => listingCard(l));
  }

  function offerCard(l, counter) {
    const mk_ = (f) => ({ pct: f, amt: rN(l.ask * f) });
    const opts = [1, 0.9, 0.8, 0.7].map(mk_);
    const choices = [];
    if (counter) choices.push([FL_I18N.L("BIZEMPIRE_ACCEPT", { USDF: usdf(counter) }), () => financeCard(l, counter)]);
    opts.forEach((o) => choices.push([FL_I18N.L("BIZEMPIRE_OFFER", { USDF: usdf(o.amt), ROUND: Math.round(o.pct * 100) }), () => decide(l, o.amt)]));
    choices.push([L("MILEV_GREENBERETS_WALK_AWAY"), () => listingCard(l), "gray"]);
    card({
      iconSrc: img(l.icon),
      title: L("BIZEMPIRE_MAKE_AN_OFFER"),
      lead: counter ? L("BIZEMPIRE_THE_SELLER_COUNTERS_AT", { USDF: usdf(counter) }) : l.rounds ? L("BIZEMPIRE_ROUND_OF_3_THE_SELLER", { VALUE: l.rounds + 1 }) : L("BIZEMPIRE_LOWBALL_TOO_HARD_AND_THE"),
      rows: [[FL_I18N.L("BIZEMPIRE_ASKING"), usdf(l.ask)], [FL_I18N.L("JOBS_BANK"), usdf(bank())]],
      choices,
    });
  }
  function decide(l, amt) {
    const res = reserve(l);
    if (l.franchise) {
      // franchises have a fixed fee, a small discount at most
      if (amt >= l.ask * 0.95) return financeCard(l, Math.round(amt));
      return note(L("BIZEMPIRE_CORPORATE_SAYS_NO"), L("BIZEMPIRE_THE_FRANCHISOR_DOES_NOT_NEGOTIATE"), () => listingCard(l));
    }
    if (amt >= res) return financeCard(l, amt);
    l.rounds++;
    if (amt >= res * 0.9 && l.rounds < 3) return note(FL_I18N.L("ACCOUNT_SECURITY_COUNTEROFFER"), L("BIZEMPIRE_THE_SELLER_MEETS_YOU_HALFWAY"), () => offerCard(l, rN((amt + res * 1.04) / 2)));
    if (l.rounds >= 3 || rnd() < 0.25) {
      E().market = E().market.filter((x) => x !== l);
      return note(L("BIZEMPIRE_THE_SELLER_WALKED"), L("BIZEMPIRE_TOO_MANY_LOW_OFFERS_THEY"), openMarket);
    }
    l.motive = cl(l.motive - 0.1, 0, 1);
    note(FL_I18N.L("LIFE_EVENTS_REJECTED"), L("BIZEMPIRE_THE_SELLER_SAYS_THAT_IS"), () => offerCard(l));
  }
  function financeCard(l, price) {
    const loan = Math.round(price * 0.5);
    const buy = (withLoan) => {
      const cashNeeded = withLoan ? price - loan : price;
      if (!spend(cashNeeded)) return noFunds(() => financeCard(l, price));
      let hidden = 0;
      let debt = withLoan ? loan : 0;
      let rep = ri(40, 65);
      const issues = l.issues.slice();
      issues.forEach((i) => {
        if (i.k === "debt") debt += i.cost;
        if (i.k === "decline") rep -= 15;
      });
      const lawsuit = issues.find((i) => i.k === "lawsuit");
      if (lawsuit) hidden = lawsuit.cost;
      const co = makeCo({ cat: l.cat, icon: l.icon, name: l.franchise ? `${BRANDS[brandOf(l.icon)]} (${l.city})` : l.name, city: l.city, locs: l.locs, franchise: l.franchise, rep: cl(rep, 15, 95), debt });
      E().cos.push(co);
      E().market = E().market.filter((x) => x !== l);
      logLine(L("BIZEMPIRE_I_BOUGHT_FOR", { NAME: l.name, USDF: usdf(price) }));
      const bits = [];
      if (!l.dd && issues.length) bits.push(issues.map((i) => i.txt).join(", ") + FL_I18N.L("BIZEMPIRE_TURNED_UP_AFTER_THE_DEAL"));
      if (hidden) {
        const pay = hidden;
        const ok = payCo(co, pay);
        if (!ok) co.debt += pay;
        bits.push(L("BIZEMPIRE_THE_LAWSUIT_COST", { USDF: usdf(pay) }));
      }
      note(L("BIZEMPIRE_IT_S_YOURS"), L("BIZEMPIRE_YOU_OWN", { NAME: l.name, JOIN: bits.join(" ") }), () => openCo(co));
    };
    card({
      iconSrc: img(l.icon),
      title: L("BIZEMPIRE_DEAL_AGREED"),
      lead: L("BIZEMPIRE_FOR_HOW_DO_YOU_PAY", { ESC: esc(l.name), USDF: usdf(price) }),
      rows: [[FL_I18N.L("HOUSING_CARS_PRICE"), usdf(price)], [FL_I18N.L("JOBS_BANK"), usdf(bank())], [L("BIZEMPIRE_BANK_LOAN_50"), `${usdf(loan)} at 8%`]],
      choices: [[L("BIZEMPIRE_PAY_IN_CASH"), () => buy(false)], [L("BIZEMPIRE_FINANCE_HALF_WITH_A_LOAN"), () => buy(true)], [L("CRIME_AND_BACK_OUT"), () => listingCard(l), "gray"]],
    });
  }

  // ------------------------------------------------------------------ found a company
  function openFound() {
    let h = eSec(L("BIZEMPIRE_PICK_AN_INDUSTRY"));
    Object.entries(CATS).forEach(([id, C]) => (h += logoRow(`data-c="${id}"`, img(C.icons.find((x) => !isBrandIcon(x)) || C.icons[0]), C.name, L("BIZEMPIRE_TO_OPEN", { MONEY: money(C.startup * K()), ESC: esc(C.blurb) }))));
    openScreen(L("BIZEMPIRE_START_A_COMPANY_2"), openEmpire, h);
    sList.querySelectorAll("[data-c]").forEach((el) => (el.onclick = () => openFoundIcons(el.dataset.c)));
  }
  function openFoundIcons(cat) {
    const C = CATS[cat];
    const icons = C.icons.filter((i) => !isBrandIcon(i));
    let h = eSec(L("BIZEMPIRE_CHOOSE_YOUR_STOREFRONT", { NAME: C.name }));
    icons.forEach((p, i) => (h += logoRow(`data-i="${i}"`, img(p), prettyIcon(p), L("BIZEMPIRE_TO_OPEN_2", { MONEY: money(C.startup * K()) }))));
    openScreen(C.name.toUpperCase(), openFound, h);
    sList.querySelectorAll("[data-i]").forEach((el) => (el.onclick = () => foundConfirm(cat, icons[+el.dataset.i])));
  }
  function foundConfirm(cat, icon) {
    const C = CATS[cat];
    const cost = rN(C.startup * K());
    let sn = "My";
    try {
      sn = typeof SURNAME === "string" && SURNAME ? SURNAME : "My";
    } catch {}
    const name = `${sn} ${pick(NOUN[cat])}`;
    card({
      iconSrc: img(icon),
      title: name,
      lead: L("BIZEMPIRE_OPEN_YOUR_FIRST", { TO_LOWER_CASE: C.name.toLowerCase(), BLURB: C.blurb }),
      rows: [[L("BIZEMPIRE_STARTUP_COST"), usdf(cost)], [FL_I18N.L("JOBS_BANK"), usdf(bank())], [FL_I18N.L("MINING_AND_WORKERS"), `~${C.perLoc} ${C.staff}`]],
      choices: [
        [
          L("MAFIA_OPEN_IT"),
          () => {
            if (E().cos.length >= 8) return note(L("BIZEMPIRE_TOO_MANY_COMPANIES"), L("BIZEMPIRE_YOU_CAN_ONLY_RUN_EIGHT"), openEmpire);
            if (!spend(cost)) return noFunds(() => foundConfirm(cat, icon));
            const co = makeCo({ cat, icon, name, rep: 28 });
            E().cos.push(co);
            logLine(L("BIZEMPIRE_I_OPENED_A_NEW", { NAME: name, TO_LOWER_CASE: C.name.toLowerCase() }));
            note(L("BIZEMPIRE_OPEN_FOR_BUSINESS"), L("BIZEMPIRE_OPENS_ITS_DOORS_EXPECT_A", { NAME: name }), () => openCo(co));
          },
        ],
        [FL_I18N.L("MILEV_RANGERS_CANCEL"), openFoundIcons.bind(null, cat), "gray"],
      ],
    });
  }

  // ------------------------------------------------------------------ company screens
  const MKT = [FL_I18N.L("JOBS_NONE"), FL_I18N.L("MY_JOB_LOW"), FL_I18N.L("MY_JOB_HIGH")];
  const PAY = [[L("BIZEMPIRE_REINVEST_EVERYTHING"), 0], [L("BIZEMPIRE_PAY_50_AS_DIVIDENDS"), 0.5], [L("BIZEMPIRE_PAY_EVERYTHING_OUT"), 1]];
  function openCo(c) {
    if (!E().cos.includes(c)) return openEmpire();
    const C = C_(c);
    let h = eSec(`${cname(c)} · ${esc(c.city)}`);
    h += infoRow(L("BIZEMPIRE_VALUE_YOU_OWN", { MONEY: money(value(c)), ROUND: Math.round(c.own * 100), MONEY_2: money(myValue(c)) }), L("BIZEMPIRE_LOCATIONS_CASH_DEBT", { STAGES: STAGES[c.stage], LOCS: c.locs, MAX_LOCS: maxLocs(c), MONEY: money(c.cash), MONEY_2: money(c.debt), VALUE: c.pub ? ` · share ${usdf(sharePrice(c))}` : "", VALUE_2: c.franchise ? " · franchise" : "", VALUE_3: c.union ? " · union" : "" }));
    h += barsRow([[FL_I18N.L("CRIME_AND_REPUTATION"), c.rep, ""], [FL_I18N.L("BIZEMPIRE_LOCATIONS"), (c.locs / maxLocs(c)) * 100, `${c.locs}/${maxLocs(c)}`]]);
    if (c.last) h += infoRow(L("BIZEMPIRE_LAST_YEAR_REVENUE_PROFIT", { MONEY: money(c.last.rev), MONEY_2: money(c.last.profit) }), L("BIZEMPIRE_YEAR_OF_HISTORY", { LENGTH: c.hist.length, VALUE: c.hist.length === 1 ? "" : "s" }));
    h += `<div class="sec">${FL_I18N.L("DRUGS_GROW")}</div>`;
    h += row(`data-a="expand"`, "freelife/apple/1f3d7-fe0f.png", FL_I18N.L("BUSINESSES_AND_EXPAND"), c.stage < 3 ? L("BIZEMPIRE_OPEN_LOCATIONS_OR_GO", { STAGES: STAGES[c.stage], STAGES_2: STAGES[c.stage + 1] }) : L("BIZEMPIRE_OPEN_MORE_LOCATIONS_WORLDWIDE"));
    if (C.catalog && CATALOG[C.catalog]) h += row(`data-a="prod"`, prodOf(C.catalog, c.stock[0]) ? `${C.catalog}/${c.stock[0]}.png` : "", FL_I18N.L("BIZEMPIRE_PRODUCTS"), L("BIZEMPIRE_ON_THE_SHELVES_HYPE", { LENGTH: c.stock.length, VALUE: 3 + c.stage * 2, ROUND: Math.round(avgHype(c)) }));
    h += row(`data-a="mkt"`, "freelife/apple/1f4e3.png", FL_I18N.L("BIZEMPIRE_MARKETING", { MKT: MKT[c.mkt] }), L("BIZEMPIRE_TAP_TO_CHANGE_THE_YEARLY"));
    h += row(`data-a="rivals"`, "freelife/apple/2694-fe0f.png", L("BIZEMPIRE_COMPETITION_AND_ACQUISITIONS"), L("BIZEMPIRE_RIVAL_CHAINS_PRESSURE", { LENGTH: rivalsFor(c.cat).length, ROUND: Math.round(pressure(c.cat) * 100) }));
    h += `<div class="sec">${FL_I18N.L("LIFE_AND_RUN_IT")}</div>`;
    h += row(`data-a="mgr"`, "freelife/apple/1f454.png", FL_I18N.L("BUSINESSES_AND_MANAGEMENT"), L("BIZEMPIRE_OPS_MARKETING_FINANCE", { OPS: c.mgr.ops, MKT: c.mgr.mkt, FIN: c.mgr.fin }));
    h += row(`data-a="fin"`, "freelife/apple/1f4b5.png", FL_I18N.L("RELATIONSHIPS_AND_FINANCE"), c.pub ? L("BIZEMPIRE_LOANS_BUYBACKS_AND_YOUR_SHARES") : L("BIZEMPIRE_LOANS_INVESTORS_CASH_IPO"));
    h += row(`data-a="pay"`, "freelife/apple/1f4b8.png", FL_I18N.L("BIZEMPIRE_PAYOUT", { FIND: PAY.find((p) => p[1] === c.pay)[0] }), L("BIZEMPIRE_TAP_TO_CHANGE_THE_DIVIDEND"));
    h += row(`data-a="sell"`, "freelife/apple/1f4b0.png", L("BIZEMPIRE_SELL_THE_COMPANY"), L("BIZEMPIRE_ASK_THE_MARKET_FOR_OFFERS"));
    openScreen(cname(c).toUpperCase().slice(0, 24), openEmpire, h);
    sList.querySelectorAll("[data-a]").forEach((el) => {
      el.onclick = () => {
        const a = el.dataset.a;
        if (a === "expand") expandCard(c);
        else if (a === "prod") openProducts(c);
        else if (a === "mkt") {
          c.mkt = (c.mkt + 1) % 3;
          openCo(c);
        } else if (a === "rivals") openRivals(c);
        else if (a === "mgr") openMgr(c);
        else if (a === "fin") openFin(c);
        else if (a === "pay") {
          const i = PAY.findIndex((p) => p[1] === c.pay);
          c.pay = PAY[(i + 1) % PAY.length][1];
          openCo(c);
        } else if (a === "sell") sellCard(c);
      };
    });
  }

  // ---- expansion
  function stageUpCost(c) {
    return rN(C_(c).startup * K() * [8, 30, 100][c.stage]);
  }
  function stageReq(c) {
    return [[4, 0], [15, 50], [50, 65]][c.stage];
  }
  function expandCard(c) {
    const lc = locCost(c);
    const room = maxLocs(c) - c.locs;
    const choices = [];
    [1, 5, 10].forEach((n) => {
      if (room >= n) choices.push([L("BIZEMPIRE_OPEN_LOCATION", { N: n, VALUE: n > 1 ? "s" : "", MONEY: money(lc * n) }), () => openLocs(c, n)]);
    });
    if (c.stage < 3) {
      const [rl, rr] = stageReq(c);
      choices.push([`Go ${STAGES[c.stage + 1]} (${money(stageUpCost(c))})`, () => stageUp(c)]);
    }
    choices.push([FL_I18N.L("WAR_AND_BACK"), () => openCo(c), "gray"]);
    const req = c.stage < 3 ? stageReq(c) : null;
    ccard(c, {
      title: FL_I18N.L("BUSINESSES_AND_EXPAND"),
      lead: room <= 0 ? L("BIZEMPIRE_YOU_ARE_AT_THE_LIMIT", { TO_LOWER_CASE: STAGES[c.stage].toLowerCase() }) : L("BIZEMPIRE_MORE_LOCATIONS_MEAN_MORE_REVENUE"),
      rows: [[FL_I18N.L("BIZEMPIRE_LOCATIONS"), `${c.locs}/${maxLocs(c)}`], [L("BIZEMPIRE_COST_PER_LOCATION"), usdf(lc)], [FL_I18N.L("MONEY_AND_AVAILABLE"), usdf(coFunds(c))], ...(req ? [[L("BIZEMPIRE_TO_GO", { STAGES: STAGES[c.stage + 1] }), FL_I18N.L("BIZEMPIRE_LOCATIONS_2", { REQ: req[0], VALUE: req[1] ? `, reputation ${req[1]}+` : "" })]] : [])],
      choices,
    });
  }
  function openLocs(c, n) {
    const cost = locCost(c) * n;
    if (!payCo(c, cost)) return noFunds(() => expandCard(c));
    c.locs += n;
    c.rep = cl(c.rep - n * 0.4);
    logLine(L("BIZEMPIRE_OPENED_NEW_LOCATION", { NAME: c.name, N: n, VALUE: n > 1 ? "s" : "" }));
    note(FL_I18N.L("BIZEMPIRE_EXPANDED"), L("BIZEMPIRE_NEW_LOCATION_OPEN_NOW_HAS", { N: n, VALUE: n > 1 ? "s" : "", NAME: c.name, LOCS: c.locs }), () => expandCard(c));
  }
  function stageUp(c) {
    const [rl, rr] = stageReq(c);
    if (c.locs < rl || c.rep < rr) return note(L("RELATIONSHIPS_AND_NOT_READY"), L("BIZEMPIRE_TO_GO_YOU_NEED_LOCATIONS", { STAGES: STAGES[c.stage + 1], RL: rl, VALUE: rr ? FL_I18N.L("BIZEMPIRE_AND_REPUTATION", { RR: rr }) : "" }), () => expandCard(c));
    if (c.franchise && c.stage >= 1) return note(L("BIZEMPIRE_FRANCHISE_LIMIT"), L("BIZEMPIRE_A_FRANCHISEE_CANNOT_BECOME_A"), () => expandCard(c));
    const cost = stageUpCost(c);
    if (!payCo(c, cost)) return noFunds(() => expandCard(c));
    c.stage++;
    c.rep = cl(c.rep + 6);
    logLine(L("BIZEMPIRE_BECAME_A_COMPANY", { NAME: c.name, TO_LOWER_CASE: STAGES[c.stage].toLowerCase() }));
    note(FL_I18N.L("BIZEMPIRE_COMPANY", { STAGES: STAGES[c.stage] }), L("BIZEMPIRE_GOES_YOU_CAN_NOW_RUN", { NAME: c.name, TO_LOWER_CASE: STAGES[c.stage].toLowerCase(), MAX_LOCS: maxLocs(c) }), () => openCo(c));
  }

  // ---- products
  function openProducts(c) {
    const dir = C_(c).catalog;
    const list = CATALOG[dir] || [];
    const slots = 3 + c.stage * 2;
    let h = `<div class="sec">${FL_I18N.L("BIZEMPIRE_ON_THE_SHELVES", { LENGTH: c.stock.length, SLOTS: slots })}</div>`;
    c.stock.forEach((f) => {
      const p = prodOf(dir, f);
      if (p) h += row(`data-s="${f}"`, `${dir}/${f}.png`, esc(p.label), L("BIZEMPIRE_HYPE_TAP_TO_REMOVE", { USDF: usdf(p.price), ROUND: Math.round(c.hype[f] ?? 60) }));
    });
    if (!c.stock.length) h += `<div class="row" style="cursor:default"><div class="t"><b>${FL_I18N.L("BIZEMPIRE_EMPTY_SHELVES")}</b><span>${FL_I18N.L("BIZEMPIRE_STOCK_SOMETHING_BELOW")}</span></div></div>`;
    h += `<div class="sec">${FL_I18N.L("BIZEMPIRE_CATALOG")}</div>`;
    list.filter((p) => !c.stock.includes(p.file)).forEach((p) => (h += row(`data-p="${p.file}"`, `${dir}/${p.file}.png`, esc(p.label), L("BIZEMPIRE_STOCK_COST", { USDF: usdf(p.price), MONEY: money(p.price * 35 * Math.sqrt(c.locs)) }))));
    openScreen(FL_I18N.L("BIZEMPIRE_PRODUCTS_2"), () => openCo(c), h);
    sList.querySelectorAll("[data-s]").forEach((el) => (el.onclick = () => {
      c.stock = c.stock.filter((f) => f !== el.dataset.s);
      openProducts(c);
    }));
    sList.querySelectorAll("[data-p]").forEach((el) => (el.onclick = () => {
      if (c.stock.length >= slots) return note(L("BIZEMPIRE_SHELVES_ARE_FULL"), L("BIZEMPIRE_REMOVE_SOMETHING_FIRST_OR_GO", { STAGES: STAGES[Math.min(3, c.stage + 1)] }), () => openProducts(c));
      const p = prodOf(dir, el.dataset.p);
      const cost = p.price * 35 * Math.sqrt(c.locs);
      if (!payCo(c, cost)) return noFunds(() => openProducts(c));
      c.stock.push(p.file);
      c.hype[p.file] = ri(45, 85);
      openProducts(c);
    }));
  }

  // ---- rivals and M&A
  function openRivals(c) {
    const rs = rivalsFor(c.cat);
    let h = `<div class="sec">${FL_I18N.L("BIZEMPIRE_RIVAL_CHAINS")}</div>`;
    rs.forEach((r, i) => (h += row(`data-r="${i}"`, "", esc(r.name), L("BIZEMPIRE_LOCATIONS_STRENGTH_BUY_FOR", { LOCS: r.locs, ROUND: Math.round(r.strength), MONEY: money(rivalPrice(c, r)) }))));
    openScreen(FL_I18N.L("BIZEMPIRE_COMPETITION"), () => openCo(c), h);
    sList.querySelectorAll("[data-r]").forEach((el) => (el.onclick = () => acquireCard(c, rs[+el.dataset.r])));
  }
  const rivalPrice = (c, r) => rN(r.locs * C_(c).startup * K() * (0.8 + r.strength / 100));
  function acquireCard(c, r) {
    const price = rivalPrice(c, r);
    const add = Math.round(r.locs * 0.85);
    const others = rivalsFor(c.cat).filter((x) => x !== r).reduce((s, x) => s + x.locs, 0);
    const share = (c.locs + add) / (c.locs + add + others);
    ccard(c, {
      title: FL_I18N.L("BIZEMPIRE_ACQUIRE", { ESC: esc(r.name) }),
      lead: c.stage < 1 ? L("BIZEMPIRE_ONLY_A_REGIONAL_COMPANY_OR") : L("BIZEMPIRE_BUYING_A_COMPETITOR_ADDS_ITS"),
      rows: [[FL_I18N.L("HOUSING_CARS_PRICE"), usdf(price)], [L("BIZEMPIRE_LOCATIONS_GAINED"), `~${add}`], [L("BIZEMPIRE_MARKET_SHARE_AFTER"), `${Math.round(share * 100)}%`], [FL_I18N.L("MONEY_AND_AVAILABLE"), usdf(coFunds(c))]],
      choices: [
        [
          L("DRUGS_MAKE_THE_OFFER"),
          () => {
            if (c.stage < 1) return note(L("BIZEMPIRE_TOO_SMALL"), L("BIZEMPIRE_GROW_TO_A_REGIONAL_COMPANY"), () => openRivals(c));
            if (c.locs + add > maxLocs(c)) return note(L("BIZEMPIRE_OVER_YOUR_LIMIT"), L("BIZEMPIRE_YOU_WOULD_EXCEED_THE_LOCATIONS", { MAX_LOCS: maxLocs(c), TO_LOWER_CASE: STAGES[c.stage].toLowerCase() }), () => openRivals(c));
            if (coFunds(c) < price) return noFunds(() => openRivals(c));
            if (share > 0.5 && rnd() < 0.55) {
              payCo(c, Math.round(price * 0.08));
              return note(FL_I18N.L("ACCOUNT_SECURITY_BLOCKED"), L("BIZEMPIRE_ANTITRUST_REGULATORS_BLOCKED_THE_MERGER"), () => openRivals(c));
            }
            if (rnd() < 0.2) return note(L("BIZEMPIRE_THEY_SAID_NO"), L("BIZEMPIRE_S_BOARD_REFUSED_THE_OFFER", { NAME: r.name }), () => openRivals(c));
            payCo(c, price);
            c.locs += add;
            c.rep = cl(c.rep + 4);
            const rs = rivalsFor(c.cat);
            rs[rs.indexOf(r)] = { name: `${pick(PRE)} ${pick(NOUN[c.cat])}`, strength: ri(30, 60), locs: ri(2, 12) };
            logLine(FL_I18N.L("BIZEMPIRE_ACQUIRED", { NAME: c.name, NAME_2: r.name }));
            note(FL_I18N.L("ROYALTY_AND_ACQUIRED"), L("BIZEMPIRE_IS_NOW_PART_OF_LOCATIONS", { NAME: r.name, NAME_2: c.name, ADD: add }), () => openRivals(c));
          },
        ],
        [FL_I18N.L("WAR_AND_BACK"), () => openRivals(c), "gray"],
      ],
    });
  }

  // ---- management
  function openMgr(c) {
    const R = [["ops", FL_I18N.L("BIZEMPIRE_OPERATIONS"), L("BIZEMPIRE_CUTS_COSTS_1_2_MARGIN")], ["mkt", FL_I18N.L("SCHOOL_AND_MARKETING"), L("BIZEMPIRE_BOOSTS_REPUTATION_AND_SALES")], ["fin", FL_I18N.L("RELATIONSHIPS_AND_FINANCE"), L("BIZEMPIRE_LOWER_INTEREST_AND_TAXES_STOPS")]];
    let h = `<div class="sec">${FL_I18N.L("BIZEMPIRE_EXECUTIVES")}</div>`;
    R.forEach(([k, n, d]) => (h += row(`data-m="${k}"`, "", FL_I18N.L("BIZEMPIRE_LEVEL", { N: n, MGR: c.mgr[k] }), `${d} · ${c.mgr[k] ? L("BIZEMPIRE_PAID_YR", { MONEY: money(salary(c.mgr[k])) }) : "vacant"}`)));
    openScreen(FL_I18N.L("BIZEMPIRE_MANAGEMENT"), () => openCo(c), h);
    sList.querySelectorAll("[data-m]").forEach((el) => (el.onclick = () => mgrCard(c, el.dataset.m)));
  }
  function mgrCard(c, k) {
    const lvl = c.mgr[k];
    const nm = { ops: FL_I18N.L("BIZEMPIRE_OPERATIONS"), mkt: FL_I18N.L("SCHOOL_AND_MARKETING"), fin: FL_I18N.L("RELATIONSHIPS_AND_FINANCE") }[k];
    const fee = Math.round(salary(lvl + 1) * 0.5);
    const choices = [];
    if (lvl < 3)
      choices.push([L("BIZEMPIRE_DIRECTOR_FEE_YR", { VALUE: lvl ? L("BIZEMPIRE_HIRE_A_BETTER") : L("BIZEMPIRE_HIRE_A"), TO_LOWER_CASE: nm.toLowerCase(), MONEY: money(fee), MONEY_2: money(salary(lvl + 1)) }), () => {
        if (!payCo(c, fee)) return noFunds(() => mgrCard(c, k));
        c.mgr[k] = lvl + 1;
        logLine(L("BIZEMPIRE_HIRED_A_DIRECTOR", { NAME: c.name, TO_LOWER_CASE: nm.toLowerCase() }));
        note(FL_I18N.L("CRIME_AND_HIRED"), L("BIZEMPIRE_YOUR_NEW_DIRECTOR_STARTS_MONDAY", { TO_LOWER_CASE: nm.toLowerCase() }), () => openMgr(c));
      }]);
    if (lvl > 0) choices.push([L("ACTING_FIRE_THEM"), () => ((c.mgr[k] = 0), note(FL_I18N.L("WAR_AND_FIRED"), L("BIZEMPIRE_THEY_CLEAR_OUT_THEIR_DESK"), () => openMgr(c))), "gray"]);
    choices.push([FL_I18N.L("WAR_AND_BACK"), () => openMgr(c), "gray"]);
    ccard(c, { title: FL_I18N.L("BIZEMPIRE_DIRECTOR", { NM: nm }), lead: lvl ? L("BIZEMPIRE_GOOD_PEOPLE_LEAVE_WHEN_A") : L("BIZEMPIRE_THE_SEAT_IS_EMPTY"), rows: [[FL_I18N.L("DEATH_AND_LEVEL"), String(lvl)], [FL_I18N.L("JOBS_AND_SALARY_2"), lvl ? `${usdf(salary(lvl))}/yr` : "-"]], choices });
  }

  // ---- finance
  function maxDebt(c) {
    return rN(Math.max(C_(c).startup * K() * 2, Math.max(0, profitAvg(c)) * 4));
  }
  function openFin(c) {
    const my = value(c) * c.own;
    let h = `<div class="sec">${FL_I18N.L("RELATIONSHIPS_AND_FINANCE")}</div>`;
    h += `<div class="row sm" style="cursor:default"><div class="t"><b style="font-weight:600">${FL_I18N.L("BIZEMPIRE_CASH_DEBT_STAKE", { MONEY: money(c.cash), MONEY_2: money(c.debt), ROUND: Math.round(c.own * 100) })}</b><span>${FL_I18N.L("BIZEMPIRE_COMPANY_VALUE", { MONEY: money(value(c)), VALUE: c.pub ? ` · share ${usdf(sharePrice(c))}` : "" })}</span></div></div>`;
    h += row(`data-f="loan"`, "", L("BIZEMPIRE_BORROW_FROM_THE_BANK"), L("BIZEMPIRE_UP_TO_MORE_AT_8", { MONEY: money(Math.max(0, maxDebt(c) - c.debt)) }));
    if (c.debt > 0) h += row(`data-f="repay"`, "", L("BIZEMPIRE_REPAY_DEBT"), FL_I18N.L("BIZEMPIRE_OWED", { MONEY: money(c.debt) }));
    h += row(`data-f="wd"`, "", L("BIZEMPIRE_TAKE_CASH_OUT"), L("BIZEMPIRE_IN_THE_COMPANY", { MONEY: money(c.cash) }));
    h += row(`data-f="inj"`, "", L("BIZEMPIRE_PUT_YOUR_OWN_MONEY_IN"), FL_I18N.L("BIZEMPIRE_BANK", { MONEY: money(bank()) }));
    if (!c.pub) {
      h += row(`data-f="inv"`, "", L("BIZEMPIRE_SELL_A_STAKE_TO_INVESTORS"), L("BIZEMPIRE_10_30_FOR_CASH_YOU"));
      h += row(`data-f="ipo"`, "", L("BIZEMPIRE_GO_PUBLIC_IPO"), c.stage >= 2 && c.locs >= 15 ? L("BIZEMPIRE_SELL_25_ON_THE_STOCK") : L("BIZEMPIRE_NEEDS_A_NATIONAL_COMPANY_WITH"));
    } else {
      h += row(`data-f="sellsh"`, "", L("BIZEMPIRE_SELL_SHARES"), L("BIZEMPIRE_YOUR_STAKE_IS_WORTH", { MONEY: money(my) }));
      h += row(`data-f="buysh"`, "", L("BIZEMPIRE_BUY_BACK_SHARES"), L("BIZEMPIRE_PER_SHARE", { USDF: usdf(sharePrice(c)) }));
    }
    openScreen(FL_I18N.L("BIZEMPIRE_FINANCE"), () => openCo(c), h);
    sList.querySelectorAll("[data-f]").forEach((el) => (el.onclick = () => finAct(c, el.dataset.f)));
  }
  function finAct(c, a) {
    const back = () => openFin(c);
    if (a === "loan") {
      const room = Math.max(0, maxDebt(c) - c.debt);
      const opts = [0.25, 0.5, 1].map((f) => rN(room * f)).filter((v) => v > 0);
      return ccard(c, { title: L("BIZEMPIRE_BANK_LOAN"), lead: L("BIZEMPIRE_8_INTEREST_A_YEAR_PAID"), rows: [[FL_I18N.L("MONEY_AND_AVAILABLE"), usdf(room)]], choices: [...opts.map((v) => [FL_I18N.L("BIZEMPIRE_BORROW", { USDF: usdf(v) }), () => ((c.debt += v), (c.cash += v), note(FL_I18N.L("LANDLORD_APPROVED"), L("BIZEMPIRE_LANDS_IN_THE_COMPANY_ACCOUNT", { USDF: usdf(v) }), back))]), [FL_I18N.L("WAR_AND_BACK"), back, "gray"]] });
    }
    if (a === "repay") {
      const v = Math.min(c.debt, coFunds(c));
      return ccard(c, { title: L("BIZEMPIRE_REPAY_DEBT"), rows: [[FL_I18N.L("BIZEMPIRE_OWED_2"), usdf(c.debt)]], choices: [[FL_I18N.L("BIZEMPIRE_REPAY", { USDF: usdf(v) }), () => (payCo(c, v) && (c.debt -= v), note(FL_I18N.L("ACCOUNT_SECURITY_PAID"), L("BIZEMPIRE_LESS_INTEREST_EVERY_YEAR"), back))], [FL_I18N.L("WAR_AND_BACK"), back, "gray"]] });
    }
    if (a === "wd") {
      const v = Math.round(c.cash * c.own);
      return ccard(c, { title: L("BIZEMPIRE_TAKE_CASH_OUT"), lead: L("BIZEMPIRE_YOU_CAN_ONLY_TAKE_YOUR"), rows: [[L("BIZEMPIRE_YOUR_SHARE_OF_THE_CASH"), usdf(v)]], choices: [[FL_I18N.L("BIZEMPIRE_TAKE", { USDF: usdf(v) }), () => (v > 0 && ((c.cash -= v / c.own), earn(v)), note(FL_I18N.L("MAFIA_DONE"), L("BIZEMPIRE_THE_MONEY_HITS_YOUR_ACCOUNT"), back))], [FL_I18N.L("WAR_AND_BACK"), back, "gray"]] });
    }
    if (a === "inj") {
      const opts = [0.1, 0.25, 0.5].map((f) => rN(bank() * f)).filter((v) => v > 0);
      return ccard(c, { title: L("BIZEMPIRE_INJECT_CASH"), rows: [[FL_I18N.L("JOBS_BANK"), usdf(bank())]], choices: [...opts.map((v) => [L("BIZEMPIRE_PUT_IN", { USDF: usdf(v) }), () => (spend(v) && (c.cash += v), note(FL_I18N.L("MAFIA_DONE"), L("BIZEMPIRE_THE_COMPANY_HAS_MORE_TO"), back))]), [FL_I18N.L("WAR_AND_BACK"), back, "gray"]] });
    }
    if (a === "inv") {
      const v = value(c);
      const ch = [0.1, 0.2, 0.3].filter((p) => c.own - p >= 0.5).map((p) => [L("BIZEMPIRE_SELL_FOR", { VALUE: p * 100, MONEY: money(v * p * 0.9) }), () => ((c.own -= p), (c.cash += v * p * 0.9), logLine(L("BIZEMPIRE_I_SOLD_OF_TO_INVESTORS", { VALUE: p * 100, NAME: c.name })), note(FL_I18N.L("BIZEMPIRE_FUNDED"), L("BIZEMPIRE_INVESTORS_PUT_INTO_THE_COMPANY", { MONEY: money(v * p * 0.9) }), back))]);
      return ccard(c, { title: FL_I18N.L("BIZEMPIRE_INVESTORS"), lead: ch.length ? L("BIZEMPIRE_THEY_PAY_A_LITTLE_UNDER") : L("BIZEMPIRE_YOU_CANNOT_GIVE_UP_CONTROL"), rows: [[FL_I18N.L("BIZEMPIRE_VALUATION"), usdf(v)], [L("BIZEMPIRE_YOUR_STAKE"), `${Math.round(c.own * 100)}%`]], choices: [...ch, [FL_I18N.L("WAR_AND_BACK"), back, "gray"]] });
    }
    if (a === "ipo") {
      if (c.stage < 2 || c.locs < 15) return note(L("RELATIONSHIPS_AND_NOT_READY"), L("BIZEMPIRE_UNDERWRITERS_WANT_A_NATIONAL_COMPANY"), back);
      const v = value(c);
      return ccard(c, {
        title: L("BIZEMPIRE_INITIAL_PUBLIC_OFFERING"),
        lead: L("BIZEMPIRE_THE_COMPANY_LISTS_ON_THE"),
        rows: [[FL_I18N.L("BIZEMPIRE_VALUATION"), usdf(v)], [FL_I18N.L("INVEST_PROCEEDS"), usdf(v * 0.25 * 0.94)], [L("BIZEMPIRE_YOUR_STAKE_AFTER"), `${Math.round(c.own * 75)}%`]],
        choices: [[L("MILEV_SEALS_RING_THE_BELL"), () => ((c.pub = true), (c.cash += v * 0.25 * 0.94), (c.own *= 0.75), (c.rep = cl(c.rep + 8)), logLine(L("BIZEMPIRE_WENT_PUBLIC", { NAME: c.name })), note(L("BIZEMPIRE_WE_ARE_PUBLIC"), L("BIZEMPIRE_OPENS_AT_A_SHARE", { NAME: c.name, USDF: usdf(sharePrice(c)) }), () => openCo(c)))], [FL_I18N.L("WAR_AND_BACK"), back, "gray"]],
      });
    }
    if (a === "sellsh" || a === "buysh") {
      const sp = sharePrice(c);
      const sell = a === "sellsh";
      const ch = [0.05, 0.1, 0.2].map((p) => {
        const amt = sp * c.shares * p;
        return [`${sell ? FL_I18N.L("HOUSING_CARS_SELL") : FL_I18N.L("22B_NIGHTLIFE_BUY")} ${p * 100}% (${money(amt)})`, () => {
          if (sell && c.own - p < 0.2) return note(L("SERIAL_KILLER_TOO_MUCH"), L("BIZEMPIRE_SELLING_THAT_MUCH_WOULD_END"), back);
          if (!sell && (c.own + p > 1 || !spend(amt))) return note(FL_I18N.L("BIZEMPIRE_CANNOT"), L("BIZEMPIRE_NOT_ENOUGH_MONEY_OR_THERE"), back);
          if (sell) earn(amt);
          c.own += sell ? -p : p;
          note(FL_I18N.L("MAFIA_DONE"), L("BIZEMPIRE_AT_A_SHARE", { VALUE: sell ? FL_I18N.L("ACCOUNT_SECURITY_SOLD_2") : FL_I18N.L("MARKET_HORSES_BOUGHT"), USDF: usdf(sp) }), back);
        }];
      });
      return ccard(c, { title: sell ? L("BIZEMPIRE_SELL_SHARES") : L("BIZEMPIRE_BUY_BACK_SHARES"), rows: [[L("BIZEMPIRE_SHARE_PRICE"), usdf(sp)], [L("BIZEMPIRE_YOUR_STAKE"), `${Math.round(c.own * 100)}%`]], choices: [...ch, [FL_I18N.L("WAR_AND_BACK"), back, "gray"]] });
    }
  }

  // ---- selling
  function sellCard(c) {
    const v = value(c);
    const bids = [0.88, 1.02, 1.22].map((f) => rN(v * f * (0.95 + rnd() * 0.1)));
    const buyers = [L("BIZEMPIRE_A_REGIONAL_CHAIN"), L("BIZEMPIRE_A_PRIVATE_EQUITY_FIRM"), "a competitor"];
    const sellFor = (b) => () => {
      earn(b * c.own);
      E().cos = E().cos.filter((x) => x !== c);
      logLine(L("BIZEMPIRE_I_SOLD_FOR", { NAME: c.name, USDF: usdf(b * c.own) }));
      note(FL_I18N.L("ACCOUNT_SECURITY_SOLD_2"), L("BIZEMPIRE_IS_NO_LONGER_YOURS_YOU", { NAME: c.name, USDF: usdf(b * c.own) }), openEmpire);
    };
    ccard(c, {
      title: L("BIZEMPIRE_OFFERS_FOR_THE_COMPANY"),
      lead: L("BIZEMPIRE_THREE_BUYERS_MADE_BIDS_ON", { ROUND: Math.round(c.own * 100) }),
      rows: [[L("ARTTHEFT_ESTIMATED_VALUE"), usdf(v)], [L("BIZEMPIRE_YOUR_STAKE"), `${Math.round(c.own * 100)}%`]],
      choices: [...bids.map((b, i) => [L("BIZEMPIRE_YOU_GET", { BUYERS: buyers[i], USDF: usdf(b), USDF_2: usdf(b * c.own) }), sellFor(b)]), [L("FAMILY_EVENTS_KEEP_IT"), () => openCo(c), "gray"]],
    });
  }

  // ------------------------------------------------------------------ events
  const m_ = (c, x) => rN(x * K() * Math.max(1, Math.pow(c.locs, 0.6)));
  const EVENTS = [
    {
      id: "viral", w: (c) => (c.stock.length ? 1 : 0.2),
      run: (c) => {
        const f = c.stock.length ? pick(c.stock) : null;
        if (f) c.hype[f] = 100;
        const cost = m_(c, 25e3);
        ccard(c, { title: L("SOCIAL_ACCOUNTS_GOING_VIRAL"), lead: f ? L("BIZEMPIRE_A_VIDEO_OF_YOUR_IS", { ESC: esc((prodOf(C_(c).catalog, f) || {}).label || "product") }) : L("BIZEMPIRE_A_VIDEO_ABOUT_YOUR_BRAND"), rows: [[L("BIZEMPIRE_BOOST_CAMPAIGN"), usdf(cost)]], choices: [[L("BIZEMPIRE_RIDE_THE_WAVE"), () => (payCo(c, cost) ? ((c.rep = cl(c.rep + 10)), note(FL_I18N.L("BIZEMPIRE_MASSIVE"), L("BIZEMPIRE_SALES_SPIKE_AND_THE_BRAND"))) : noFunds())], [L("BIZEMPIRE_LET_IT_RUN"), () => ((c.rep = cl(c.rep + 3)), note(L("BIZEMPIRE_FREE_EXPOSURE"), L("BIZEMPIRE_IT_HELPS_A_BIT")))]] });
      },
    },
    {
      id: "recall", w: (c) => (c.cat === "food" || c.cat === "clothing" ? 0.9 : 0.15),
      run: (c) => {
        const cost = m_(c, 60e3);
        ccard(c, { title: L("BIZEMPIRE_PRODUCT_RECALL"), lead: L("BIZEMPIRE_A_BATCH_HAS_A_SAFETY"), rows: [[L("BIZEMPIRE_RECALL_COST"), usdf(cost)]], choices: [[L("BIZEMPIRE_RECALL_EVERYTHING"), () => (payCo(c, cost) || (c.debt += cost), (c.rep = cl(c.rep - 3)), note(FL_I18N.L("LANDLORD_HANDLED"), L("BIZEMPIRE_PEOPLE_RESPECT_A_FAST_RECALL")))], [L("BIZEMPIRE_QUIETLY_IGNORE_IT"), () => (rnd() < 0.5 ? ((c.rep = cl(c.rep - 18)), payCo(c, m_(c, 250e3)) || (c.debt += m_(c, 250e3)), note(L("BIZEMPIRE_IT_BLEW_UP"), L("BIZEMPIRE_PEOPLE_GOT_HURT_LAWSUITS_AND"))) : note(FL_I18N.L("KID_EVENTS_LUCKY"), L("BIZEMPIRE_NOBODY_NOTICED_THIS_TIME")))]] });
      },
    },
    {
      id: "union", w: (c) => (c.union || c.locs < 5 ? 0.1 : 0.8),
      run: (c) => {
        ccard(c, { title: L("BIZEMPIRE_UNION_DRIVE"), lead: L("BIZEMPIRE_YOUR_WORKERS_WANT_TO_UNIONIZE"), choices: [[L("BIZEMPIRE_RECOGNIZE_THE_UNION"), () => ((c.union = true), (c.rep = cl(c.rep + 5)), note(FL_I18N.L("FIGHTER_SIGNED"), L("BIZEMPIRE_MARGINS_SHRINK_A_BIT_MORALE")))], [L("MILEV_PARARESCUE_FIGHT_IT"), () => (rnd() < 0.6 ? note(FL_I18N.L("BIZEMPIRE_DEFEATED"), L("BIZEMPIRE_THE_DRIVE_COLLAPSES")) : (payCo(c, m_(c, 90e3)) || (c.debt += m_(c, 90e3)), (c.rep = cl(c.rep - 8)), note(FL_I18N.L("LIFE1900_STRIKE"), L("BIZEMPIRE_A_STRIKE_HITS_SALES_AND"))))]] });
      },
    },
    {
      id: "lawsuit", w: () => 1,
      run: (c) => {
        const s = m_(c, 40e3);
        ccard(c, { title: FL_I18N.L("TIMBER_METALS_LAWSUIT"), lead: L("BIZEMPIRE_A_CUSTOMER_SAYS_ONE_OF"), rows: [[FL_I18N.L("LANDLORD_SETTLEMENT"), usdf(s)]], choices: [[FL_I18N.L("LANDLORD_SETTLE"), () => (payCo(c, s) || (c.debt += s), note(FL_I18N.L("SERIAL_KILLER_SETTLED"), L("BIZEMPIRE_QUIETLY_DONE")))], [L("MILEV_PARARESCUE_FIGHT_IT"), () => (rnd() < 0.45 ? note(FL_I18N.L("SERIAL_KILLER_WON"), L("BIZEMPIRE_THE_COURT_DISMISSES_IT")) : (payCo(c, s * 3.5) || (c.debt += s * 3.5), (c.rep = cl(c.rep - 6)), note(FL_I18N.L("MINING_AND_LOST"), L("BIZEMPIRE_YOU_PAY_FAR_MORE_THAN"))))]] });
      },
    },
    {
      id: "hack", w: (c) => (c.mgr.fin ? 0.3 : 0.7),
      run: (c) => {
        const s = m_(c, 90e3);
        ccard(c, { title: L("ACCOUNT_SECURITY_DATA_BREACH"), lead: L("BIZEMPIRE_HACKERS_GOT_YOUR_CUSTOMERS_DATA"), rows: [[L("BIZEMPIRE_RESPONSE_COST"), usdf(s)]], choices: [[L("BIZEMPIRE_HIRE_A_SECURITY_FIRM"), () => (payCo(c, s) || (c.debt += s), (c.rep = cl(c.rep - 3)), note(FL_I18N.L("BIZEMPIRE_CONTAINED"), L("BIZEMPIRE_IT_COULD_HAVE_BEEN_WORSE")))], [L("MILEV_RANGERS_SAY_NOTHING"), () => ((c.rep = cl(c.rep - 14)), note(FL_I18N.L("BIZEMPIRE_LEAKED"), L("BIZEMPIRE_IT_COMES_OUT_ANYWAY_AND")))]] });
      },
    },
    {
      id: "scandal", w: () => 0.5,
      run: (c) => {
        ccard(c, { title: FL_I18N.L("BIZEMPIRE_SCANDAL"), lead: L("BIZEMPIRE_A_PHOTO_OF_YOU_AT", { CNAME: cname(c) }), choices: [[FL_I18N.L("FIGHT_EVENTS_APOLOGIZE"), () => (payCo(c, m_(c, 30e3)), (c.rep = cl(c.rep - 3)), note(FL_I18N.L("FAMILY_DRAMA_FORGIVEN"), L("BIZEMPIRE_THE_INTERNET_MOVES_ON_IN")))], [L("PARENT_EVENTS_DENY_EVERYTHING"), () => (rnd() < 0.5 ? note(L("BIZEMPIRE_BLOWN_OVER"), L("BIZEMPIRE_NOBODY_CARES_FOR_LONG")) : ((c.rep = cl(c.rep - 15)), note(FL_I18N.L("WAR_AND_BACKFIRED"), L("BIZEMPIRE_THE_DENIAL_BECOMES_THE_STORY"))))]] });
      },
    },
    {
      id: "supplier", w: () => 1,
      run: (c) => {
        const x = m_(c, 50e3);
        ccard(c, { title: L("BIZEMPIRE_SUPPLIER_PRICE_HIKE"), lead: L("BIZEMPIRE_YOUR_MAIN_SUPPLIER_RAISES_PRICES"), rows: [[L("BIZEMPIRE_EXTRA_COST"), usdf(x)]], choices: [[FL_I18N.L("MILEV_RANGERS_ACCEPT"), () => (payCo(c, x) || (c.debt += x), note(FL_I18N.L("SALON_SURGERY_ACCEPTED"), L("BIZEMPIRE_MARGINS_TAKE_A_HIT")))], [L("BIZEMPIRE_SWITCH_SUPPLIERS"), () => (payCo(c, m_(c, 70e3)) ? (rnd() < 0.7 ? (c.mgr.ops < 3 && (c.rep = cl(c.rep + 2)), note(FL_I18N.L("BIZEMPIRE_CHEAPER"), L("BIZEMPIRE_THE_NEW_SUPPLIER_IS_BETTER"))) : note(FL_I18N.L("DEATH_AND_MESS"), L("BIZEMPIRE_THE_NEW_SUPPLIER_HAS_DELAYS"))) : noFunds())]] });
      },
    },
    {
      id: "celeb", w: () => 0.7,
      run: (c) => {
        const x = m_(c, 120e3);
        ccard(c, { title: L("BIZEMPIRE_CELEBRITY_ENDORSEMENT"), lead: L("BIZEMPIRE_A_FAMOUS_NAME_WANTS_TO"), rows: [[FL_I18N.L("WAR_AND_DEAL"), usdf(x)]], choices: [[L("MILEV_DELTA_SIGN_THEM"), () => (payCo(c, x) ? (c.stock.forEach((f) => (c.hype[f] = cl((c.hype[f] ?? 60) + 12))), (c.rep = cl(c.rep + 10)), note(FL_I18N.L("FIGHTER_SIGNED"), L("BIZEMPIRE_THE_ADS_GO_LIVE_NEXT"))) : noFunds())], [FL_I18N.L("MILEV_GREENBERETS_PASS"), () => {}, "gray"]] });
      },
    },
    {
      id: "inspect", w: (c) => (["food", "icecream", "gym", "retail"].includes(c.cat) ? 1 : 0.2),
      run: (c) => {
        const x = m_(c, 25e3);
        ccard(c, { title: L("BIZEMPIRE_HEALTH_INSPECTION"), lead: L("BIZEMPIRE_INSPECTORS_FOUND_VIOLATIONS"), rows: [[L("LANDLORD_FIX_COST"), usdf(x)]], choices: [[L("BIZEMPIRE_FIX_EVERYTHING"), () => (payCo(c, x) || (c.debt += x), note(FL_I18N.L("LANDLORD_COMPLIANT"), L("BIZEMPIRE_YOU_PASS_THE_RE_INSPECTION")))], [L("BIZEMPIRE_SLIP_THEM_A_BRIBE"), () => (heat(6), rnd() < 0.6 ? note(FL_I18N.L("BIZEMPIRE_OVERLOOKED"), L("BIZEMPIRE_THE_REPORT_DISAPPEARS")) : (payCo(c, x * 3) || (c.debt += x * 3), (c.rep = cl(c.rep - 10)), note(FL_I18N.L("MY_JOB_CAUGHT"), L("BIZEMPIRE_THE_BRIBE_IS_REPORTED_FINES"))))]] });
      },
    },
    {
      id: "robbery", w: (c) => (c.cat === "jewelry" ? 1.5 : 0.5),
      run: (c) => {
        const x = m_(c, c.cat === "jewelry" ? 220e3 : 30e3);
        ccard(c, { title: FL_I18N.L("JEWEL_ROBBERY_ROBBERY"), lead: L("BIZEMPIRE_THIEVES_HIT_ONE_OF_YOUR"), rows: [[FL_I18N.L("MINING_AND_LOSSES"), usdf(x)]], choices: [[L("BIZEMPIRE_ABSORB_THE_LOSS"), () => (payCo(c, x) || (c.debt += x), note(FL_I18N.L("MAFIA_DONE"), L("BIZEMPIRE_POLICE_ARE_LOOKING")))], [L("BIZEMPIRE_UPGRADE_SECURITY"), () => (payCo(c, x + m_(c, 40e3)) || (c.debt += x), (c.rep = cl(c.rep + 2)), note(FL_I18N.L("BIZEMPIRE_SAFER"), L("BIZEMPIRE_CAMERAS_AND_GUARDS_EVERYWHERE")))]] });
      },
    },
    {
      id: "poach", w: (c) => (c.mgr.ops + c.mgr.mkt + c.mgr.fin > 0 ? 0.9 : 0),
      run: (c) => {
        const k = pick(["ops", "mkt", "fin"].filter((x) => c.mgr[x] > 0));
        const nm = { ops: "operations", mkt: "marketing", fin: "finance" }[k];
        const x = salary(c.mgr[k]) * 0.5;
        ccard(c, { title: FL_I18N.L("BIZEMPIRE_POACHED"), lead: L("BIZEMPIRE_A_RIVAL_IS_TRYING_TO", { NM: nm }), rows: [[FL_I18N.L("ACCOUNT_SECURITY_COUNTEROFFER"), FL_I18N.L("BIZEMPIRE_BONUS", { USDF: usdf(x) })]], choices: [[FL_I18N.L("BIZEMPIRE_COUNTER"), () => (payCo(c, x) ? note(FL_I18N.L("BIZEMPIRE_STAYS"), L("BIZEMPIRE_THEY_STAY_AND_STAY_LOYAL")) : noFunds())], [L("CARTEL_LET_THEM_GO"), () => ((c.mgr[k] = Math.max(0, c.mgr[k] - 1)), note(FL_I18N.L("SOCIAL_ACCOUNTS_GONE"), L("BIZEMPIRE_TIME_TO_HIRE_SOMEONE")))]] });
      },
    },
    {
      id: "audit", w: (c) => (c.mgr.fin ? 0.3 : 0.9),
      run: (c) => {
        const x = m_(c, 60e3);
        ccard(c, { title: L("BIZEMPIRE_TAX_AUDIT"), lead: L("BIZEMPIRE_THE_TAX_AUTHORITY_WANTS_A"), rows: [[L("BIZEMPIRE_BACK_TAXES"), usdf(x)]], choices: [[L("LANDLORD_PAY_AND_MOVE_ON"), () => (payCo(c, x) || (c.debt += x), note(FL_I18N.L("ACCOUNT_SECURITY_PAID"), L("BIZEMPIRE_BORING_BUT_SAFE")))], [L("BIZEMPIRE_HIRE_LAWYERS_30K"), () => (payCo(c, m_(c, 30e3)), rnd() < 0.5 ? note(FL_I18N.L("MINING_AND_CLEARED"), L("BIZEMPIRE_THE_LAWYERS_WIN")) : (payCo(c, x) || (c.debt += x), note(FL_I18N.L("MINING_AND_LOST"), L("BIZEMPIRE_YOU_PAY_BOTH"))))]] });
      },
    },
    {
      id: "pricewar", w: (c) => 0.4 + pressure(c.cat),
      run: (c) => {
        const x = m_(c, 80e3);
        ccard(c, { title: L("BIZEMPIRE_PRICE_WAR"), lead: L("BIZEMPIRE_A_RIVAL_SLASHES_PRICES_ACROSS"), choices: [[L("BIZEMPIRE_MATCH_THEM", { USDF: usdf(x) }), () => (payCo(c, x) || (c.debt += x), (c.rep = cl(c.rep + 2)), note(FL_I18N.L("BIZEMPIRE_MATCHED"), L("BIZEMPIRE_MARGINS_HURT_CUSTOMERS_STAY")))], [L("BIZEMPIRE_HOLD_YOUR_PRICES"), () => ((c.rep = cl(c.rep - 5)), payCo(c, x / 2), note(L("BIZEMPIRE_LOST_CUSTOMERS"), L("BIZEMPIRE_SOME_LEAVE_FOR_THE_CHEAPER")))]] });
      },
    },
    {
      id: "partner", w: (c) => (c.locs < maxLocs(c) ? 0.8 : 0),
      run: (c) => {
        const x = Math.round(locCost(c) * 0.5);
        ccard(c, { title: L("BIZEMPIRE_A_MAYOR_S_OFFER"), lead: L("BIZEMPIRE_A_CITY_OFFERS_A_CHEAP"), rows: [[L("BIZEMPIRE_HALF_PRICE"), usdf(x)]], choices: [[L("BIZEMPIRE_OPEN_THERE"), () => (payCo(c, x) ? ((c.locs += 1), note(L("BIZEMPIRE_NEW_LOCATION"), L("BIZEMPIRE_IT_OPENS_NEXT_QUARTER"))) : noFunds())], [FL_I18N.L("MILEV_GREENBERETS_PASS"), () => {}, "gray"]] });
      },
    },
    {
      id: "angel", w: (c) => (!c.pub && c.own >= 0.7 ? 0.7 : 0),
      run: (c) => {
        const v = value(c);
        const x = Math.round(v * 0.1 * 1.1);
        ccard(c, { title: L("BIZEMPIRE_INVESTOR_INTEREST"), lead: L("BIZEMPIRE_AN_ANGEL_INVESTOR_OFFERS_A"), rows: [[FL_I18N.L("WAR_AND_OFFER"), FL_I18N.L("BIZEMPIRE_FOR_10", { USDF: usdf(x) })]], choices: [[FL_I18N.L("MILEV_RANGERS_ACCEPT"), () => ((c.own -= 0.1), (c.cash += x), note(FL_I18N.L("BIZEMPIRE_FUNDED"), L("BIZEMPIRE_THE_MONEY_GOES_INTO_THE")))], [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), () => {}, "gray"]] });
      },
    },
    {
      id: "buyout", w: (c) => (value(c) > 5 * C_(c).startup * K() ? 0.9 : 0.2),
      run: (c) => {
        const v = value(c);
        const b = rN(v * (1.1 + rnd() * 0.5));
        ccard(c, { title: L("BIZEMPIRE_BUYOUT_OFFER"), lead: L("BIZEMPIRE_WANTS_TO_BUY", { PICK: pick([L("BIZEMPIRE_A_PRIVATE_EQUITY_FUND"), L("BIZEMPIRE_A_LARGER_CHAIN"), L("BIZEMPIRE_A_FOREIGN_INVESTOR")]), CNAME: cname(c) }), rows: [[FL_I18N.L("WAR_AND_OFFER"), usdf(b)], [L("CARTEL_YOUR_SHARE"), usdf(b * c.own)]], choices: [[FL_I18N.L("HOUSING_CARS_SELL"), () => (earn(b * c.own), (E().cos = E().cos.filter((x) => x !== c)), logLine(L("BIZEMPIRE_I_SOLD_FOR", { NAME: c.name, USDF: usdf(b * c.own) })), note(FL_I18N.L("ACCOUNT_SECURITY_SOLD_2"), L("BIZEMPIRE_YOU_POCKET", { USDF: usdf(b * c.own) })))], [L("BIZEMPIRE_COUNTER_AT_25_MORE"), () => (rnd() < 0.4 ? (earn(b * 1.25 * c.own), (E().cos = E().cos.filter((x) => x !== c)), note(L("BIZEMPIRE_THEY_AGREED"), L("BIZEMPIRE_SOLD_FOR", { USDF: usdf(b * 1.25 * c.own) }))) : note(L("BIZEMPIRE_THEY_WALKED"), L("BIZEMPIRE_THE_BUYER_WITHDREW")))], [FL_I18N.L("MILEV_GENERAL_REFUSE"), () => {}, "gray"]] });
      },
    },
    {
      id: "award", w: () => 0.6,
      run: (c) => {
        c.rep = cl(c.rep + 6);
        ccard(c, { title: L("BIZEMPIRE_BEST_OF_THE_YEAR"), lead: L("BIZEMPIRE_WINS_A_LOCAL_BUSINESS_AWARD", { CNAME: cname(c) }), choices: [[FL_I18N.L("FIRST_DATE_NICE"), () => {}]] });
      },
    },
    {
      id: "embezzle", w: (c) => (c.mgr.fin || c.locs < 3 ? 0 : 0.7),
      run: (c) => {
        const x = m_(c, 60e3);
        ccard(c, { title: L("BIZEMPIRE_MISSING_MONEY"), lead: L("BIZEMPIRE_AN_ACCOUNTANT_HAS_BEEN_SKIMMING"), rows: [[FL_I18N.L("SERIAL_KILLER_MISSING"), usdf(x)]], choices: [[L("MILEV_GENERAL_REPORT_IT"), () => (heat(-1), (c.cash = Math.max(0, c.cash - x)), note(FL_I18N.L("WAR_AND_REPORTED"), L("BIZEMPIRE_POLICE_TAKE_OVER")))], [L("BIZEMPIRE_HIRE_A_FINANCE_DIRECTOR"), () => ((c.mgr.fin = 1), (c.cash = Math.max(0, c.cash - x)), note(FL_I18N.L("CRIME_AND_HIRED"), L("BIZEMPIRE_NEVER_AGAIN")))]] });
      },
    },
    {
      id: "copycat", w: (c) => (c.stock.length ? 0.6 : 0),
      run: (c) => {
        const f = pick(c.stock);
        const x = m_(c, 30e3);
        ccard(c, { title: FL_I18N.L("BIZEMPIRE_COPYCATS"), lead: L("BIZEMPIRE_A_KNOCKOFF_CHAIN_IS_SELLING"), choices: [[L("BIZEMPIRE_SUE_THEM", { USDF: usdf(x) }), () => (payCo(c, x), rnd() < 0.55 ? note(FL_I18N.L("SERIAL_KILLER_WON"), L("BIZEMPIRE_THEY_PULL_IT_OFF_THE")) : ((c.hype[f] = cl((c.hype[f] ?? 60) - 20)), note(FL_I18N.L("MINING_AND_LOST"), L("BIZEMPIRE_THE_CASE_DRAGS_ON"))))], [FL_I18N.L("BIZEMPIRE_IGNORE"), () => ((c.hype[f] = cl((c.hype[f] ?? 60) - 10)), note(L("BIZEMPIRE_HYPE_FADES"), L("BIZEMPIRE_PEOPLE_GET_TIRED_OF_IT")))]] });
      },
    },
    {
      id: "activist", w: (c) => (c.pub && c.own < 0.5 ? 1.5 : 0),
      run: (c) => {
        ccard(c, { title: L("BIZEMPIRE_ACTIVIST_INVESTOR"), lead: L("BIZEMPIRE_A_HEDGE_FUND_BOUGHT_A"), choices: [[L("BIZEMPIRE_GIVE_IN"), () => (payCo(c, 0), (c.mgr.ops = Math.min(3, c.mgr.ops + 1)), (c.rep = cl(c.rep - 4)), note(FL_I18N.L("SERIAL_KILLER_SETTLED"), L("BIZEMPIRE_THEY_CLAIM_A_WIN")))], [L("BIZEMPIRE_FIGHT_FOR_CONTROL"), () => (rnd() < 0.5 ? note(L("WAR_AND_HELD_THE_LINE"), L("BIZEMPIRE_SHAREHOLDERS_BACK_YOU")) : ((c.own = Math.max(0.2, c.own - 0.1)), note(L("BIZEMPIRE_THEY_WON_SEATS"), L("BIZEMPIRE_YOU_LOSE_SOME_CONTROL"))))]] });
      },
    },
  ];

  function pickEvent(c) {
    const opts = EVENTS.map((e) => ({ e, w: e.w(c) })).filter((o) => o.w > 0);
    const t = opts.reduce((s, o) => s + o.w, 0);
    if (!t) return null;
    let x = rnd() * t;
    for (const o of opts) {
      x -= o.w;
      if (x <= 0) return o.e;
    }
    return opts[0].e;
  }

  // ------------------------------------------------------------------ yearly tick
  const queue = [];
  let running = false;
  const later = (fn) => {
    queue.push(fn);
    pump();
  };
  function pump() {
    if (running) return;
    running = true;
    const step = () => {
      const fn = queue.shift();
      if (!fn) {
        running = false;
        return;
      }
      const go = () => {
        try {
          fn();
        } catch (e) {
          warn("queue", e);
        }
        setTimeout(step, 900);
      };
      typeof whenClear === "function" ? whenClear(go) : go();
    };
    setTimeout(step, 700);
  }

  function yearCo(c, out) {
    const C = C_(c);
    const k = K();
    const E_ = E();
    for (const f of c.stock) c.hype[f] = cl((c.hype[f] ?? 60) + ri(-14, 12), 10, 100);
    const prod = C.catalog && CATALOG[C.catalog] ? 0.82 + 0.5 * Math.min(1, c.stock.length / 3) * (avgHype(c) / 100) : 1;
    const comp = 1 - pressure(c.cat) * 0.22 + c.mgr.mkt * 0.025 + [0, 0.02, 0.05][c.mkt];
    const rev = C.rev * k * Math.pow(c.locs, 0.94) * (0.55 + (c.rep / 100) * 0.75) * STAGE_MUL[c.stage] * prod * comp * E_.eco * (0.92 + rnd() * 0.2);
    const margin = C.margin + c.mgr.ops * 0.012 - (c.franchise ? 0.06 : 0) - (c.union ? 0.012 : 0);
    const opProfit = rev * margin;
    const marketing = rev * [0, 0.02, 0.05][c.mkt];
    const wages = (c.mgr.ops ? salary(c.mgr.ops) : 0) + (c.mgr.mkt ? salary(c.mgr.mkt) : 0) + (c.mgr.fin ? salary(c.mgr.fin) : 0);
    const interest = c.debt * 0.08 * (1 - c.mgr.fin * 0.1);
    const pre = opProfit - marketing - wages - interest;
    const tax = pre > 0 ? pre * (0.21 - c.mgr.fin * 0.015) : 0;
    const profit = pre - tax;
    c.cash += profit;
    if (c.cash < 0) {
      c.debt += -c.cash;
      c.cash = 0;
    }
    c.rep = cl(c.rep + [-2, 1, 3][c.mkt] + c.mgr.mkt + (profit > 0 ? 1 : -2) + ri(-2, 2));
    c.neg = profit < 0 ? c.neg + 1 : 0;
    // dividends
    let div = 0;
    if (c.pay > 0 && profit > 0) {
      const total = Math.min(c.cash, profit * c.pay);
      c.cash -= total;
      div = total * c.own;
      earn(div);
    }
    c.hist.push({ y: yearNow(), rev, profit });
    if (c.hist.length > 15) c.hist.shift();
    c.last = { rev, profit };
    out.rev += rev * c.own;
    out.profit += profit * c.own;
    out.div += div;
    // managers leave
    ["ops", "mkt", "fin"].forEach((m) => {
      if (c.mgr[m] && rnd() < 0.05) c.mgr[m] = 0;
    });
    // bankruptcy
    if (c.neg >= 3 && c.debt > value(c) * 0.5 + 1 && c.cash <= 0) {
      E_.cos = E_.cos.filter((x) => x !== c);
      logLine(L("BIZEMPIRE_WENT_BANKRUPT", { NAME: c.name }));
      later(() => note(FL_I18N.L("BIZEMPIRE_BANKRUPTCY"), L("BIZEMPIRE_COULD_NOT_PAY_ITS_DEBTS", { NAME: c.name })));
      return;
    }
    if (rnd() < 0.6) {
      const e = pickEvent(c);
      e && later(() => e.run(c));
    }
  }

  function tick(force) {
    if (!enabled()) return;
    const E_ = E();
    if (E_.tickAge === state.age && !force) return;
    E_.tickAge = state.age;
    // economy and rivals
    E_.eco = rnd() < 0.06 ? 0.82 + rnd() * 0.06 : cl(E_.eco * 0.4 + 0.6 + (rnd() - 0.5) * 0.12, 0.8, 1.1);
    Object.keys(CATS).forEach((cat) => {
      rivalsFor(cat).forEach((r, i, arr) => {
        r.strength = cl(r.strength + ri(-8, 8), 5, 95);
        r.locs = Math.max(1, Math.round(r.locs * (0.95 + rnd() * 0.15)));
        if (r.strength < 12) arr[i] = { name: `${pick(PRE)} ${pick(NOUN[cat])}`, strength: ri(30, 55), locs: ri(2, 10) };
      });
    });
    refreshMarket();
    const out = { rev: 0, profit: 0, div: 0 };
    for (const c of E_.cos.slice()) {
      try {
        yearCo(c, out);
      } catch (e) {
        warn("yearCo", e);
      }
    }
    if (E_.cos.length) {
      logLine(L("BIZEMPIRE_MY_COMPANIES_MADE_THIS_YEAR", { MONEY: money(out.profit), VALUE: out.div ? FL_I18N.L("BIZEMPIRE_AND_PAID_ME_IN_DIVIDENDS", { MONEY: money(out.div) }) : "" }));
      later(() => note(L("BIZEMPIRE_BUSINESS_EMPIRE"), L("BIZEMPIRE_YOUR_SHARE_OF_THE_PROFIT", { MONEY: money(out.profit), MONEY_2: money(out.div), MONEY_3: money(tot()), VALUE: E_.eco < 0.9 ? FL_I18N.L("BIZEMPIRE_THE_ECONOMY_IS_IN_A") : "" })));
    }
  }

  // ------------------------------------------------------------------ boot
  function inject() {
    if (!enabled() || sTitle.textContent !== "BUSINESS" || document.getElementById("flEmpRow")) return;
    const E_ = E();
    const n = E_.cos.length;
    const html =
      `<div class="sec" id="flEmpRow">${FL_I18N.L("BIZEMPIRE_BUSINESS_EMPIRE")}</div>` +
      row(`data-emp="open"`, "freelife/apple/1f3e2.png", L("BIZEMPIRE_YOUR_EMPIRE"), n ? L("BIZEMPIRE_COMPAN_STAKE", { N: n, VALUE: n === 1 ? "y" : "ies", MONEY: money(tot()) }) : L("BIZEMPIRE_CHAINS_FRANCHISES_AND_SHOPS_START")) +
      row(`data-emp="market"`, "freelife/apple/1f4b0.png", L("BIZEMPIRE_BUSINESSES_FOR_SALE"), L("BIZEMPIRE_MAKE_AN_OFFER_ON_A")) +
      row(`data-emp="found"`, "freelife/apple/1f3d7-fe0f.png", L("BIZEMPIRE_START_A_COMPANY"), L("BIZEMPIRE_CLOTHING_SNEAKERS_FOOD_GYMS_DEALERSHIPS"));
    sList.insertAdjacentHTML("afterbegin", html);
    sList.querySelectorAll("[data-emp]").forEach((el) => {
      el.onclick = () => {
        try {
          play("choice");
        } catch {}
        refreshMarket();
        const a = el.dataset.emp;
        a === "open" ? openEmpire() : a === "market" ? openMarket() : openFound();
      };
    });
  }
  function boot() {
    if (typeof state === "undefined" || typeof openBusiness !== "function" || typeof jCard !== "function" || !document.getElementById("ageBtn") || typeof sList === "undefined") return setTimeout(boot, 150);
    const orig = window.openBusiness;
    window.openBusiness = function () {
      const r = orig.apply(this, arguments);
      try {
        inject();
      } catch (e) {
        warn("inject", e);
      }
      return r;
    };
    document.getElementById("ageBtn").addEventListener("click", () =>
      setTimeout(() => {
        try {
          tick();
        } catch (e) {
          warn("tick", e);
        }
      }, 1300),
    );
    // Occupation -> Special Careers -> "Business" job pack used to say "not available": open the empire instead
    const origSpecial = window.openSpecialCareers;
    if (typeof origSpecial === "function")
      window.openSpecialCareers = function () {
        const r = origSpecial.apply(this, arguments);
        try {
          const el = sList.querySelector('[data-pack="business"]');
          if (el) {
            el.classList.remove("dis");
            el.onclick = () => {
              try {
                play("choice");
              } catch {}
              if (!enabled()) return note(L("ACCOUNT_MARKET_NOT_YET"), L("BIZEMPIRE_BUSINESS_EMPIRE_OPENS_AT_18"));
              refreshMarket();
              openEmpire();
              sBack.onclick = () => (typeof openSpecialCareers === "function" ? openSpecialCareers() : screen.classList.remove("open"));
            };
          }
        } catch (e) {
          warn("special", e);
        }
        return r;
      };
    loadCatalogs();
    console.log("[bizempire] loaded");
  }

  window.FL_EMP = { open: openEmpire, tick: () => tick(true), state: E, EVENTS, CATS, CATALOG, makeCo, makeListing, value, myValue, yearCo };
  boot();
})();
