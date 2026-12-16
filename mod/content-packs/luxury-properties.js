/* [mod] Luxury Properties (luxury-properties.js)
 * Activities > Luxury Properties:
 *  - 11 luxury categories (mansions, penthouses, beachfront villas, private islands, luxury apartments,
 *    mountain estates, country estates, lake houses, historic mansions, ski chalets, luxury vacation homes),
 *    each with its own 2 sellers and 12+ properties.
 *  - Each in-game year every category picks at random up to 10 properties for sale. Sold ones do not
 *    come back that same year.
 *  - Every listing rolls included amenities (pools, cinema, gym, wine cellar, garage, game room,
 *    library, courts, guest house, security, smart home, interior design). Unincluded ones can be
 *    added later (value + 15%).
 *  - Multi-property ownership plans: Duo, Family, Global and Dynasty (setup fee, yearly management,
 *    rent bonus, 20% maintenance discount).
 *
 * State: state.luxProps (per life, saved with saveLife).
 * Exposed: window.FL_LUX_PROPS for debug and tests.
 */
(() => {
  "use strict";
  if (window.FL_LUX_PROPS) return;

  // ------------------------------------------------------------------ helpers
  const money = (n) =>
    typeof usd === "function" ? usd(Math.round(Number(n) || 0)) : "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const back = () => (typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;");
  const dots = () => (typeof DOTS !== "undefined" ? DOTS : "");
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
  const shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const yearNow = () => (state.birthYear || 2026) + (state.age || 0);

  // ------------------------------------------------------------------ amenity catalog
  const AMENITIES = [
    { id: "pool", name: "Swimming pool", value: 60000, p: 0.6, icon: "amenity/pool-01.png" },
    { id: "ipool", name: "Indoor pool", value: 180000, p: 0.35, years: 1, icon: "amenity/ipool-01.png" },
    { id: "infpool", name: "Infinity pool", value: 250000, p: 0.3, years: 2, icon: "amenity/infpool-01.png" },
    { id: "cinema", name: "Private cinema", value: 150000, p: 0.45, years: 1, icon: "amenity/cinema-01.png" },
    { id: "gym", name: "Home gym", value: 40000, p: 0.65, icon: "amenity/gym-01.png" },
    { id: "wine", name: "Wine cellar", value: 90000, p: 0.5, icon: "amenity/wine-01.png" },
    { id: "garage", name: "Private garage", value: 120000, p: 0.55, years: 1, icon: "amenity/garage-01.png" },
    { id: "game", name: "Game room", value: 55000, p: 0.5, icon: "amenity/game-01.png" },
    { id: "library", name: "Personal library", value: 70000, p: 0.45, icon: "amenity/library-01.png" },
    { id: "courts", name: "Tennis and basketball courts", value: 130000, p: 0.3, years: 1, exclude: ["apartments"], icon: "amenity/courts-01.png" },
    { id: "guest", name: "Guest house", value: 300000, p: 0.25, years: 2, exclude: ["apartments", "penthouses"], icon: "amenity/guest-01.png" },
    { id: "security", name: "Private security", value: 85000, p: 0.4, upkeep: 25000 },
    { id: "smart", name: "Smart home systems", value: 65000, p: 0.6 },
    { id: "design", name: "Interior design and renovations", value: 200000, p: 0.35, years: 1 },
  ];
  const AM_BY = {};
  AMENITIES.forEach((a) => (AM_BY[a.id] = a));
  const STYLES = ["Modern", "Classic", "Coastal", "Alpine", "Historic", "Minimalist"];

  // ------------------------------------------------------------------ category catalog
  const CATS = [
    {
      id: "mansions", name: "Mansions", icon: "luxury/mansions/mansions-01.png", boost: true,
      sellers: ["Ashcroft & Bell Luxury Estates", "Crownwood Private Office"],
      props: [
        ["Ashford Hall", 3500000], ["Bellmont Manor", 4200000], ["Crestwood Manor", 4800000],
        ["Ravenswood Hall", 5600000], ["Kingsbridge Manor", 6900000], ["Windermere Hall", 7600000],
        ["Oakhaven Hall", 8200000], ["Hawthorne Manor", 9300000], ["Sterling Hill Manor", 10500000],
        ["Silvergate Manor", 11200000], ["Sterling Hill Grand Manor", 12000000], ["Cumberland Hall", 13500000],
      ],
    },
    {
      id: "penthouses", name: "Penthouses", icon: "luxury/penthouses/penthouses-01.png",
      sellers: ["Skyline Private Brokerage", "The Meridian Group"],
      props: [
        ["Skyline Penthouse", 3200000], ["Aurora Tower Penthouse", 4500000], ["The Meridian", 5600000],
        ["The Crown Penthouse", 6800000], ["Park Avenue Penthouse", 8900000], ["Marina Heights Penthouse", 11500000],
        ["Skyline Crown Penthouse", 13000000], ["Obsidian Penthouse", 15000000], ["The Astoria", 17000000],
        ["Celestial Penthouse", 19500000], ["Victoria Heights Penthouse", 22000000], ["The Monarch Penthouse", 25000000],
      ],
    },
    {
      id: "beachfront", name: "Beachfront villas", icon: "luxury/beachfront/beachfront-01.png",
      sellers: ["Azure Coast Realty", "Palm Shore Estates"],
      props: [
        ["Coral Bay Villa", 4200000], ["Malibu Sands Villa", 5800000], ["Seabreeze Villa", 6600000],
        ["Azure Shore Villa", 7500000], ["Palm Cove Villa", 9400000], ["Palm Mirage Villa", 10800000],
        ["Sunset Reef Villa", 12000000], ["Ocean Pearl Villa", 13500000], ["Golden Dunes Villa", 15000000],
        ["Coral Sand Villa", 16500000], ["Paradise Point Villa", 18000000], ["White Sands Villa", 20000000],
      ],
    },
    {
      id: "islands", name: "Private islands", icon: "islands/island-01-modern-villa.png", boost: true,
      sellers: ["Archipelago Private Office", "Blue Horizon Island Brokers"],
      props: [
        ["Serenity Cay", 18000000], ["Coral Crown Island", 27000000], ["Palm Crown Cay", 35000000],
        ["Emerald Atoll", 42000000], ["Blue Lagoon Isle", 55000000], ["Sapphire Isle", 65000000],
        ["Diamond Reef Island", 75000000], ["Amber Lagoon Island", 88000000], ["Coral Pearl Atoll", 105000000],
        ["Golden Palm Cay", 120000000], ["Starfish Cay", 135000000], ["Monarch Atoll", 150000000],
      ],
    },
    {
      id: "apartments", name: "Luxury apartments", icon: "luxury/apartments/apartments-01.png",
      sellers: ["Wellington & Park Residential", "Astor City Living"],
      props: [
        ["The Wellington", 1200000], ["The Langford", 1450000], ["Parkview Residence", 1650000],
        ["The Kensington", 2200000], ["The Carlisle", 2550000], ["Sky Garden Apartment", 2900000],
        ["Park Crescent Residence", 3300000], ["The Marlowe", 3800000], ["The Belgrave", 4400000],
        ["Aurora Residences", 5100000], ["The Imperial", 5700000], ["The Grand Astor", 6400000],
        ["The Sovereign", 7200000], ["The Regent", 8000000],
      ],
    },
    {
      id: "mountain", name: "Mountain estates", icon: "emoji/1f3d4-fe0f.png",
      sellers: ["Eagle Ridge Mountain Properties", "Summit & Pine Realty"],
      props: [
        ["Eagle Ridge Estate", 3200000], ["Pinecrest Mountain Estate", 4600000], ["Rocky Ridge Estate", 5400000],
        ["Summit Pines Estate", 6500000], ["Timberline Estate", 7300000], ["Granite Peak Estate", 8800000],
        ["Alpine Meadow Estate", 10000000], ["Whispering Pines Ranch", 11200000], ["Eagle Crest Ranch", 12800000],
        ["Highland Summit Estate", 14000000], ["Silver Summit Estate", 16000000], ["Pine Valley Estate", 18500000],
      ],
    },
    {
      id: "country", name: "Country estates", icon: "luxury/country/country-01.png", boost: true,
      sellers: ["Foxhollow Country Estates", "Kingsley Rural Properties"],
      props: [
        ["Meadowbrook Estate", 4000000], ["Willow Creek Estate", 5500000], ["Clover Hill Estate", 6300000],
        ["Foxhollow Hall", 7200000], ["Birchwood Manor", 8400000], ["Ashdown Park Estate", 9800000],
        ["Fairview Hall", 11000000], ["Kingsley Country Estate", 13500000], ["Belvedere Country House", 14600000],
        ["Silver Birch Manor", 16800000], ["Rosewood Park Estate", 18200000], ["Grand Elm Estate", 20000000],
        ["Hampton Vale Estate", 22000000],
      ],
    },
    {
      id: "lakes", name: "Lake houses", icon: "luxury/lakes/lakes-01.png",
      sellers: ["Stillwater Lakeside Realty", "Northshore Retreats"],
      props: [
        ["Mirror Lake House", 1600000], ["Pine Lake House", 2000000], ["Willow Lake House", 2400000],
        ["Lakeside Haven", 2900000], ["Stillwater Lodge", 3500000], ["Bluewater Lodge", 4100000],
        ["Crystal Bay House", 4800000], ["Sunset Lake House", 5500000], ["Northshore Lake House", 6200000],
        ["Reflection Lake House", 7400000], ["Eagle Lake Retreat", 9000000], ["Grand Lake Retreat", 11000000],
      ],
    },
    {
      id: "historic", name: "Historic mansions", icon: "luxury/historic/historic-01.png", boost: true,
      sellers: ["Heritage House & Manor", "Gilded Age Estates"],
      props: [
        ["The Rosewood House (1870)", 6500000], ["Hawthorne Historic Hall (1835)", 8000000],
        ["Gilded Oaks Mansion (1895)", 9000000], ["Ashcroft Heritage Manor (1850)", 11000000],
        ["Pemberton Hall (1860)", 12500000], ["Kingswood House (1815)", 14000000],
        ["The Grand Belvedere (1912)", 16000000], ["Belvoir Grand House (1750)", 18500000],
        ["Wellington Castle House (1840)", 21000000], ["Rothschild Hall (1730)", 24500000],
        ["The Royal Ashcombe (1790)", 28000000], ["Windsor Heritage Manor (1700)", 32000000],
        ["Winchester Grand Manor (1780)", 35000000],
      ],
    },
    {
      id: "chalets", name: "Ski chalets", icon: "emoji/1f3d4-fe0f.png",
      sellers: ["Alpine Peak Chalets", "Powder & Summit Realty"],
      props: [
        ["Powder Peak Chalet", 2100000], ["Frostpeak Chalet", 2600000], ["Alpine View Chalet", 3200000],
        ["Pinewood Ski Lodge", 3800000], ["Snowfall Lodge", 4500000], ["Summit View Chalet", 5200000],
        ["White Summit Chalet", 6000000], ["Snow Ridge Chalet", 7100000], ["Glacier Ridge Chalet", 8200000],
        ["Crystal Peak Chalet", 9500000], ["Grand Alpine Chalet", 12000000], ["Royal Alpine Chalet", 14000000],
      ],
    },
    {
      id: "vacation", name: "Luxury vacation homes", icon: "luxury/vacation/vacation-01.png",
      sellers: ["Sunset Escapes Realty", "Tropic Palms Vacation Homes"],
      props: [
        ["Palm Coast Retreat", 1800000], ["Sunset Cove House", 2200000], ["Desert Rose Villa", 2600000],
        ["Island Breeze Villa", 3000000], ["Tropic Breeze House", 3600000], ["Azure Bay Retreat", 4200000],
        ["Sunset Harbor Home", 5000000], ["Sunset Palms Villa", 6000000], ["Coral Springs Getaway", 7200000],
        ["Paradise Shores Home", 8500000], ["Royal Palms Retreat", 10000000], ["Golden Bay Retreat", 12000000],
      ],
    },
  ].map((c) => ({ ...c, props: c.props.map(([name, price], i) => ({ pid: `${c.id}-${i}`, name, price })) }));
  const CAT_BY = {};
  CATS.forEach((c) => (CAT_BY[c.id] = c));

  // New transparent art cut from the grid sheets (NO TOCAR - ASSETS).
  const ISLAND_IMAGES = [
    "island-01-modern-villa", "island-02-spanish-villa", "island-03-tiki-huts", "island-04-manor-house",
    "island-05-farm-water-tower", "island-06-jungle-cabin", "island-07-lighthouse", "island-08-pool-house",
    "island-09-windmill-farm", "island-10-cliff-house", "island-11-village-shop", "island-12-golf-course",
  ];
  const PROP_IMAGES = {
    mansions: ["luxury/mansions/mansions", 12],
    historic: ["luxury/historic/historic", 24],
    country: ["luxury/country/country", 24],
    penthouses: ["luxury/penthouses/penthouses", 24],
    beachfront: ["luxury/beachfront/beachfront", 12],
    vacation: ["luxury/vacation/vacation", 12],
    lakes: ["luxury/lakes/lakes", 12],
    apartments: ["luxury/apartments/apartments", 24],
  };
  const AM_IMG_COUNT = { pool: 4, ipool: 4, infpool: 4, cinema: 12, gym: 12, wine: 12, garage: 16, game: 12, library: 12, courts: 12, guest: 12 };
  const pad2 = (n) => String(n).padStart(2, "0");
  const propImage = (catId, pid) => {
    const raw = String(pid == null ? "" : pid);
    const idx = Number(raw.split("-").pop()) || 0;
    if (catId === "islands") return `islands/${ISLAND_IMAGES[idx % ISLAND_IMAGES.length]}.png`;
    const m = PROP_IMAGES[catId];
    if (!m) return null;
    const n = CAT_BY[catId] ? CAT_BY[catId].props.length : 12;
    const k = Math.round((idx * (m[1] - 1)) / Math.max(1, n - 1)) % m[1];
    return `${m[0]}-${pad2(k + 1)}.png`;
  };
  const amImage = (id, uid) => {
    const n = AM_IMG_COUNT[id];
    if (!n) return null;
    return `amenity/${id}-${pad2((Math.abs(Number(uid) || 0) % n) + 1)}.png`;
  };
  const planImage = (key) => {
    const i = Math.max(0, PLAN_ORDER.indexOf(key));
    return `luxury/multiproperty/multiproperty-${pad2((i * 6) % 24 + 1)}.png`;
  };

  // ------------------------------------------------------------------ multi-property plans
  const PLANS = {
    duo: { key: "duo", name: "Duo Plan", limit: 2, setup: 0, yearly: 30000, rent: 0.1, sellers: ["Sterling Portfolio Management"] },
    family: { key: "family", name: "Family Portfolio", limit: 4, setup: 150000, yearly: 70000, rent: 0.15, sellers: ["Sterling Portfolio Management", "Dynasty Estate Group"] },
    global: { key: "global", name: "Global Portfolio", limit: 8, setup: 600000, yearly: 180000, rent: 0.2, sellers: ["Sterling Portfolio Management", "Dynasty Estate Group"] },
    dynasty: { key: "dynasty", name: "Dynasty Portfolio", limit: Infinity, setup: 2500000, yearly: 400000, rent: 0.25, sellers: ["Dynasty Estate Group"] },
  };
  const PLAN_ORDER = ["duo", "family", "global", "dynasty"];

  // ------------------------------------------------------------------ state
  const S = () => {
    const s = (state.luxProps ||= {});
    if (!Array.isArray(s.owned)) s.owned = [];
    s.owned = s.owned.filter((o) => o && typeof o === "object");
    s.owned.forEach((o) => {
      if (!Array.isArray(o.am)) o.am = [];
      if (!Array.isArray(o.projects)) o.projects = [];
      if (!Array.isArray(o.residents)) o.residents = [];
    });
    if (!s.listings || typeof s.listings !== "object") s.listings = {};
    if (s.year == null) s.year = -1;
    if (s.plan === undefined) s.plan = null;
    if (s.uid == null) s.uid = 1;
    return s;
  };
  const valueOf = (o) => {
    if (o && Number.isFinite(o.value)) return o.value;
    const base = Number(o.base) || 0;
    return base + (o.am || []).reduce((t, id) => t + ((AM_BY[id] && AM_BY[id].value) || 0), 0);
  };
  const ownedByCat = (catId) => S().owned.filter((o) => o.cat === catId);

  // ------------------------------------------------------------------ listings / yearly rotation
  function listingFor(cat, p) {
    const boost = cat.boost ? 1.1 : 1;
    const pool = AMENITIES.filter((a) => !(a.exclude || []).includes(cat.id));
    let am = pool.filter((a) => Math.random() < Math.min(0.95, a.p * boost)).map((a) => a.id);
    am = shuffle(am).slice(0, 8);
    const price = p.price + am.reduce((t, id) => t + ((AM_BY[id] && AM_BY[id].value) || 0), 0);
    const seller = cat.sellers[Math.floor(Math.random() * cat.sellers.length)];
    return { pid: p.pid, cat: cat.id, name: p.name, base: p.price, seller, am, price, sold: false };
  }
  function roll(force) {
    const s = S(), y = yearNow();
    if (!force && s.year === y && Object.keys(s.listings).length === CATS.length) return false;
    s.year = y;
    CATS.forEach((cat) => {
      const picks = shuffle(cat.props.slice()).slice(0, 10);
      s.listings[cat.id] = picks.map((p) => listingFor(cat, p));
    });
    return true;
  }
  const listingsOf = (catId) => {
    roll(false);
    const l = S().listings[catId];
    return Array.isArray(l) ? l : [];
  };
  const availableCount = () => {
    roll(false);
    const s = S();
    return CATS.reduce((t, c) => t + (s.listings[c.id] || []).filter((l) => !l.sold).length, 0);
  };

  // ------------------------------------------------------------------ yearly money (rent, upkeep, security, plan)
  function settle() {
    const s = S(),
      plan = s.plan && PLANS[s.plan] ? PLANS[s.plan] : null;
    let rent = 0, maint = 0, sec = 0, designFree = 0;
    s.owned.forEach((o, i) => {
      const covered = plan && i < plan.limit,
        v = valueOf(o),
        cut = covered ? 0.8 : 1,
        bonus = covered ? 1 + plan.rent : 1;
      maint += Math.round(v * 0.01 * cut);
      if (o.rent) rent += Math.round(v * 0.06 * bonus);
      if ((o.am || []).includes("security") && o.secOn !== false) sec += (AM_BY.security.upkeep || 25000);
    });
    const fee = plan ? plan.yearly : 0,
      net = rent - maint - sec - fee;
    if (s.owned.length) {
      state.money = (Number(state.money) || 0) + net;
      const parts = [];
      if (rent) parts.push(`rent +${money(rent)}`);
      if (maint) parts.push(`upkeep -${money(maint)}`);
      if (sec) parts.push(`security -${money(sec)}`);
      if (fee) parts.push(`plan -${money(fee)}`);
      sayIt(`My properties this year: ${parts.join(", ")}. Net ${net >= 0 ? "+" : "-"}${money(Math.abs(net)).replace(/^-/, "")}.`);
      refresh();
    }
    return { rent, maint, sec, fee, net };
  }
  function yearly() {
    if (typeof state === "undefined" || !state || state.dead) return;
    const s = S(), y = yearNow();
    if (s.year !== y) roll(true);
    s.owned.forEach((o) => {
      try {
        completeProjects(o);
      } catch (e) {
        console.warn("[lux-props] construction", e);
      }
    });
    if (s.owned.length) settle();
    s.lastSettle = y;
  }

  // ------------------------------------------------------------------ UI helpers
  function openScreen(title, backFn, html) {
    if (typeof sList === "undefined" || typeof screen === "undefined") return;
    if (typeof sTitle !== "undefined") sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    if (typeof sBack !== "undefined") {
      sBack.innerHTML = back();
      sBack.onclick = backFn;
    }
    sList.innerHTML = html;
    sList.scrollTop = 0;
    screen.classList.add("open");
  }
  const row = (kind, val, icon, title, sub, right) =>
    `<div class="row" data-lp="${kind}:${esc(val)}"><img src="${icon}" alt=""${/^(islands|luxury|amenity)\//.test(icon) ? ' style="object-fit:contain"' : ""}><div class="t"><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</div>${right == null ? chev() : right}</div>`;
  let byKind = {};
  function bindRows() {
    if (typeof sList === "undefined") return;
    sList.querySelectorAll("[data-lp]").forEach((el) => {
      const raw = el.getAttribute("data-lp") || "",
        k = raw.slice(0, raw.indexOf(":")),
        v = raw.slice(raw.indexOf(":") + 1);
      el.onclick = () => {
        const fn = byKind[k];
        if (!fn) return;
        snd("choice");
        fn(v);
      };
    });
  }

  // ------------------------------------------------------------------ screens
  function openHub() {
    const s = S();
    roll(false);
    const plan = s.plan && PLANS[s.plan] ? PLANS[s.plan] : null,
      total = s.owned.reduce((t, o) => t + valueOf(o), 0),
      avail = availableCount();
    openScreen(
      "LUXURY PROPERTIES",
      () => {
        if (typeof openActivities === "function") openActivities();
        else screen.classList.remove("open");
      },
      row("nav", "buy", "emoji/1f3e0.png", "Properties for sale", `${avail} for sale this year · max 10 per category`) +
        '<div class="sec">My Portfolio</div>' +
        row("nav", "mine", "menu/shopping-bags.png", "My Properties", `${s.owned.length} owned · worth ${money(total)}`) +
        row("nav", "plans", "luxury/multiproperty/multiproperty-01.png", "Ownership Plans", plan ? `${plan.name} active` : "None active") +
        '<div class="mm-foot" style="padding:10px 14px;text-align:left">Every year each category picks up to 10 properties at random. Sold ones do not come back that same year. Houses can come with amenities included, and missing ones can be added later.</div>',
    );
    byKind = {
      nav: (v) => (v === "buy" ? openCategories() : v === "mine" ? openMine() : openPlans()),
    };
    bindRows();
  }
  const iconFor = (catId) => (CAT_BY[catId] ? CAT_BY[catId].icon : "emoji/1f3e0.png");
  function openCategories() {
    roll(false);
    const s = S();
    const html =
      '<div class="sec">Categories</div>' +
      CATS.map((c) => {
        const list = s.listings[c.id] || [],
          left = list.filter((l) => !l.sold).length,
          own = ownedByCat(c.id).length;
        return row("cat", c.id, c.icon, c.name, `${left} for sale this year · ${c.sellers.join(" / ")}${own ? ` · ${own} owned` : ""}`);
      }).join("") +
      '<div class="mm-foot" style="padding:10px 14px;text-align:left">Each category has its own sellers. Up to 10 properties per category are for sale each year, picked at random.</div>';
    openScreen("PROPERTIES FOR SALE", openHub, html);
    byKind = { cat: (id) => openCat(id) };
    bindRows();
  }
  function openCat(catId) {
    const cat = CAT_BY[catId];
    if (!cat) return openCategories();
    const list = listingsOf(catId),
      left = list.filter((l) => !l.sold);
    const html =
      `<div class="sec">${esc(cat.name)}</div>` +
      `<div class="mm-foot" style="padding:4px 14px 8px;text-align:left">Sellers: ${esc(cat.sellers.join(" · "))}. ${left.length} of ${list.length} listings left this year.</div>` +
      (left.length
        ? left
            .map((l) =>
              row(
                "list",
                l.pid,
                propImage(cat.id, l.pid) || cat.icon,
                l.name,
                `${l.seller} · ${money(l.price)}${(l.am || []).length ? ` · ${l.am.length} included` : ""}`,
              ),
            )
            .join("")
        : '<div class="mm-foot" style="padding:10px 14px">All listings for this category are sold this year. Come back next year.</div>');
    openScreen(cat.name.toUpperCase(), openCategories, html);
    byKind = {
      list: (pid) => {
        const l = list.find((x) => x.pid === pid);
        if (l) buyCard(l, cat);
      },
    };
    bindRows();
  }
  function amenityNames(am) {
    return (am || []).map((id) => (AM_BY[id] ? AM_BY[id].name : id));
  }
  function buyCard(l, cat) {
    if (typeof jCard !== "function") return;
    const am = l.am || [],
      sec = am.includes("security") ? 25000 : 0;
    jCard({
      tag: cat.name,
      iconSrc: propImage(cat.id, l.pid) || cat.icon,
      title: l.name,
      close: () => openCat(cat.id),
      lead: `Seller: ${esc(l.seller)}. Price in 2026 dollars.`,
      rows: [
        ["Base price", money(l.base)],
        ["Included amenities", am.length ? money(l.price - l.base) : "None"],
        ["Total price", money(l.price)],
        ["Yearly upkeep", `${money(Math.round(l.price * 0.01))} + security ${money(sec)}`],
        ["Can rent for", money(Math.round(l.price * 0.06)) + " a year"],
        ...(am.length ? [["Included", amenityNames(am).join(", ")]] : []),
      ],
      choices: [
        [
          `Buy it — ${money(l.price)}`,
          () => {
            doBuy(l, cat);
            openCat(cat.id);
          },
        ],
        ["Not today", () => openCat(cat.id)],
      ],
    });
  }
  function doBuy(l, cat) {
    if (state.age < 18) return notify("Too young", "You must be 18 to buy a luxury property.");
    if (l.sold) return notify("Sold", "That property is already sold this year.");
    if ((Number(state.money) || 0) < l.price)
      return notify("Not enough money", `You need ${money(l.price)} to buy ${esc(l.name)}.`);
    state.money = (Number(state.money) || 0) - l.price;
    const s = S();
    s.owned.push({
      uid: s.uid++,
      pid: l.pid,
      cat: l.cat,
      name: l.name,
      base: l.base,
      value: l.price,
      am: l.am.slice(),
      seller: l.seller,
      rent: false,
      secOn: true,
      style: null,
      boughtYear: yearNow(),
    });
    l.sold = true;
    sayIt(`I bought ${l.name} for ${money(l.price)}.`);
    refresh();
    notify("Property bought", `${esc(l.name)} is yours. See it in My Properties.`);
  }

  // ------------------------------------------------------------------ my properties
  function openMine() {
    const s = S();
    const html = s.owned.length
      ? '<div class="sec">My Properties</div>' +
        s.owned
          .map((o) => {
            const cat = CAT_BY[o.cat],
              inc = (o.am || []).length,
              building = (o.projects || []).length,
              tags = `${o.rent ? "Rented out" : "Private use"}${o.seller ? ` · ${o.seller}` : ""} · ${inc} amenities${building ? ` · ${building} building` : ""}`;
            return row("own", o.uid, (cat && propImage(o.cat, o.pid)) || (cat ? cat.icon : "emoji/1f3e0.png"), o.name, `${money(valueOf(o))} · ${tags}`);
          })
          .join("")
      : '<div class="sec">My Properties</div><div class="mm-foot" style="padding:10px 14px;text-align:left">You do not own any luxury property yet. Open Properties for sale.</div>';
    openScreen("MY PROPERTIES", openHub, html);
    byKind = { own: (uid) => openOwned(+uid) };
    bindRows();
  }
  const isLuxHome = (o) => S().homeUid === o.uid;
  function openOwned(uid) {
    const s = S(),
      o = s.owned.find((x) => x.uid === uid);
    if (!o) return openMine();
    const cat = CAT_BY[o.cat],
      am = o.am || [],
      projects = o.projects || [],
      residents = o.residents || [],
      v = valueOf(o),
      plan = s.plan && PLANS[s.plan] ? PLANS[s.plan] : null,
      idx = s.owned.indexOf(o),
      covered = plan && idx < plan.limit,
      upkeep = Math.round(v * (0.01 * (covered ? 0.8 : 1))) + (am.includes("security") && o.secOn !== false ? 25000 : 0),
      rent = Math.round(v * 0.06 * (covered ? 1 + plan.rent : 1)),
      renoCost = Math.round(v * 0.05);
    let html =
      `<div class="row" style="cursor:default"><img src="${(cat && propImage(o.cat, o.pid)) || (cat ? cat.icon : "emoji/1f3e0.png")}" alt=""${cat && /^(islands|luxury|amenity)\//.test(propImage(o.cat, o.pid) || cat.icon) ? ' style="object-fit:contain"' : ""}><div class="t"><b>${esc(o.name)}</b><span>${cat ? esc(cat.name) : "Luxury property"} · ${esc(o.seller || "")}</span></div></div>` +
      '<div class="sec">Details</div>' +
      `<div class="row" style="cursor:default"><img src="emoji/1f4b0.png" alt=""><div class="t"><b>Value: ${money(v)}</b><span>Yearly upkeep ${money(upkeep)}${o.rent ? ` · rent ${money(rent)} a year` : ""} · sells for ${money(Math.round(v * 0.8))}</span></div></div>` +
      (residents.length
        ? `<div class="row" style="cursor:default"><img src="emoji/1f465.png" alt=""><div class="t"><b>Residents</b><span>${esc(residents.join(", "))}</span></div></div>`
        : "") +
      '<div class="sec">Activities</div>' +
      row("party", "party", "ghost/party.png", "Party", `Throw a party · ${o.parties || 0} so far`) +
      row("reno", "reno", "ghost/renovate.png", "Renovate", `Improve the property for ${money(renoCost)}`) +
      row("home", "home", "emoji/1f3e0.png", isLuxHome(o) ? "You live here" : "Live here", isLuxHome(o) ? "This property is your home" : "Make this property your home") +
      row("invite", "invite", "emoji/1f465.png", "Ask someone to move in", residents.length ? `Living here: ${residents.join(", ")}` : "Family and friends") +
      row("amen", "amen", "amenity/amenities.png", "Amenities", `${am.length} installed${projects.length ? ` · ${projects.length} under construction` : ""}`) +
      (am.includes("design") ? row("style", "style", "emoji/1f3a8.png", "Interior style", o.style || "Choose a style") : "") +
      '<div class="sec">Actions</div>' +
      (o.rent
        ? row("rent", "off", "emoji/1f6ab.png", "Stop renting this property", `Lose the yearly rent of ${money(rent)}`)
        : row("rent", "on", "emoji/1f4b5.png", "Rent out this property", `Earn about ${money(rent)} a year when not in use`)) +
      row("sell", "sell", "menu/trash.png", "Sell this property", `Get ${money(Math.round(v * 0.8))} back (80% of value)`) +
      '<div class="mm-foot" style="padding:10px 14px;text-align:left">Amenities have their own tab. Some take 1 or 2 years to build. Upkeep is 1% of value a year (20% less with an ownership plan that covers this home).</div>';
    openScreen(o.name.toUpperCase().slice(0, 28), openMine, html);
    byKind = {
      party: () => houseParty(o),
      reno: () => renovateLux(o),
      home: () => liveHere(o),
      invite: () => inviteToLux(o),
      amen: () => openAmenities(o),
      rent: (v) => {
        o.rent = v === "on";
        openOwned(o.uid);
      },
      sell: () =>
        confirmAsk("Sell Property", `Sell ${o.name} for ${money(Math.round(valueOf(o) * 0.8))}? This can't be undone.`, () => sell(o)),
      style: () => {
        const i = STYLES.indexOf(o.style),
          next = STYLES[(i + 1) % STYLES.length];
        o.style = next;
        openOwned(o.uid);
      },
    };
    bindRows();
  }
  function openAmenities(o) {
    const am = o.am || [],
      projects = o.projects || [],
      list = AMENITIES.filter((a) => !(a.exclude || []).includes(o.cat)),
      installed = list.filter((a) => am.includes(a.id)),
      available = list.filter((a) => !am.includes(a.id) && !projects.some((p) => p.id === a.id));
    const installedHtml = installed.length
      ? installed
          .map((a) => {
            if (a.id === "security")
              return row("sec", "sec", "emoji/1f512.png", a.name, `${o.secOn !== false ? "On" : "Off"} · ${money(a.upkeep)} a year`);
            return `<div class="row" style="cursor:default"><img src="${amImage(a.id, o.uid) || "emoji/2705.png"}" alt=""${amImage(a.id, o.uid) ? ' style="object-fit:contain"' : ""}><div class="t"><b>${esc(a.name)}</b><span>Installed · ${money(a.value)}</span></div></div>`;
          })
          .join("")
      : '<div class="mm-foot" style="padding:10px 14px;text-align:left">No amenities installed yet.</div>';
    const projectsHtml = projects.length
      ? '<div class="sec">Under construction</div>' +
        projects
          .map((p) => {
            const doneYear = Number(p.doneYear) || yearNow();
            const left = Math.max(0, doneYear - yearNow());
            return `<div class="row" style="cursor:default"><img src="${amImage(p.id, o.uid) || "emoji/1f527.png"}" alt=""${amImage(p.id, o.uid) ? ' style="object-fit:contain"' : ""}><div class="t"><b>${esc(p.name)}</b><span>Ready in ${doneYear}${left ? ` (${left} year${left === 1 ? "" : "s"})` : " (this year)"}</span></div></div>`;
          })
          .join("")
      : "";
    const availableHtml = available.length
      ? available
          .map((a) => {
            const cost = Math.round(a.value * 1.15);
            const time = a.years ? `${a.years} year${a.years === 1 ? "" : "s"}` : "Ready now";
            return row("reno", a.id, amImage(a.id, o.uid) || "emoji/1f527.png", `Add ${a.name}`, `${money(cost)} · ${time}`);
          })
          .join("")
      : '<div class="mm-foot" style="padding:10px 14px;text-align:left">All amenities are installed or under construction.</div>';
    openScreen(
      "AMENITIES",
      () => openOwned(o.uid),
      '<div class="sec">Installed</div>' +
        installedHtml +
        projectsHtml +
        '<div class="sec">Available</div>' +
        availableHtml +
        '<div class="mm-foot" style="padding:10px 14px;text-align:left">Some amenities take 1 or 2 years to build. You pay now; they add value when they are ready.</div>',
    );
    byKind = {
      reno: (id) => renovate(o, AM_BY[id]),
      sec: () => {
        o.secOn = o.secOn === false;
        openAmenities(o);
      },
    };
    bindRows();
  }
  function houseParty(o) {
    if (state.age < 16) return notify("Too young", "You're too young to throw a house party.", null, true);
    if (o.partyAt === state.age) return notify("Party", `You already threw a party at ${o.name} this year.`, null, true);
    const cost = Math.round(5000 + valueOf(o) * 0.002);
    if ((Number(state.money) || 0) < cost)
      return notify("Not enough money", `You need ${money(cost)} to throw a party at ${o.name}.`, null, true);
    state.money = (Number(state.money) || 0) - cost;
    o.partyAt = state.age;
    o.parties = (o.parties || 0) + 1;
    const guests = 12 + Math.floor(Math.random() * 30) + Math.floor(valueOf(o) / 1e6);
    if (Math.random() < 0.8) {
      try {
        if (typeof window.fx === "function") window.fx({ Happiness: 4 + Math.floor(Math.random() * 7) }, "");
      } catch {}
      if (Array.isArray(state.friends))
        state.friends.forEach((f) => {
          if (f && !f.dead) f.rel = Math.min(100, (Number(f.rel) || 0) + 1 + Math.floor(Math.random() * 4));
        });
      sayIt(`I threw a party at ${o.name}. ${guests} people came!`);
      notify("Party", `${guests} people came to ${o.name} and had a great time.`, () => openOwned(o.uid), true);
    } else {
      try {
        if (typeof window.fx === "function") window.fx({ Happiness: -2 }, "");
      } catch {}
      sayIt(`I threw a party at ${o.name}, but hardly anyone came.`);
      notify("Party pooper", `You threw a party at ${o.name}, but hardly anyone showed up.`, () => openOwned(o.uid), true);
    }
  }
  function renovateLux(o) {
    const v = valueOf(o),
      cost = Math.round(v * 0.05);
    if ((Number(state.money) || 0) < cost)
      return notify("Not enough money", `You need ${money(cost)} to renovate ${o.name}.`, null, true);
    state.money = (Number(state.money) || 0) - cost;
    o.value = v + Math.round(v * 0.1);
    o.renos = (o.renos || 0) + 1;
    sayIt(`I renovated ${o.name} for ${money(cost)}.`);
    refresh();
    notify("Renovated", `${o.name} is now worth ${money(valueOf(o))}.`, () => openOwned(o.uid), true);
  }
  function liveHere(o) {
    S().homeUid = o.uid;
    if (Array.isArray(state.props)) state.props.forEach((p) => (p.home = false));
    state.homeless = null;
    sayIt(`I moved into ${o.name}.`);
    notify("Welcome home", `You live at ${o.name} now.`, () => openOwned(o.uid), true);
  }
  function inviteToLux(o) {
    const friends = (Array.isArray(state.friends) ? state.friends : []).filter((f) => f && !f.dead && f.name);
    if (!friends.length) return notify("No one to invite", "Make friends first.", null, true);
    const f = friends.slice().sort((a, b) => (Number(b.rel) || 0) - (Number(a.rel) || 0))[0];
    if (!Array.isArray(o.residents)) o.residents = [];
    if (o.residents.includes(f.name))
      return notify("Already here", `${f.name} already lives here.`, () => openOwned(o.uid), true);
    if ((Number(f.rel) || 0) < 40)
      return notify("They said no", `${f.name} would rather stay where they are.`, () => openOwned(o.uid), true);
    o.residents.push(f.name);
    sayIt(`${f.name} moved into ${o.name}.`);
    notify("They said yes", `${f.name} is moving in with you.`, () => openOwned(o.uid), true);
  }
  function completeProjects(o) {
    if (!Array.isArray(o.projects)) o.projects = [];
    const done = o.projects.filter((p) => yearNow() >= (Number(p.doneYear) || 0));
    if (!done.length) return;
    const before = valueOf(o);
    let added = 0;
    o.am = o.am || [];
    done.forEach((p) => {
      if (!o.am.includes(p.id)) {
        o.am.push(p.id);
        added += (AM_BY[p.id] && AM_BY[p.id].value) || 0;
        if (p.id === "design" && !o.style) o.style = STYLES[0];
      }
    });
    o.value = before + added;
    o.projects = (o.projects || []).filter((p) => !done.includes(p));
    const names = done.map((p) => p.name).join(", ");
    sayIt(`Construction finished at ${o.name}: ${names}.`);
    notify("Construction complete", `${names} ${done.length === 1 ? "is" : "are"} ready at ${o.name}.`, null, true);
  }
  function renovate(o, a) {
    if (!a) return;
    if (!Array.isArray(o.am)) o.am = [];
    if (!Array.isArray(o.projects)) o.projects = [];
    if (o.am.includes(a.id)) return;
    if (o.projects.some((p) => p.id === a.id)) return;
    const cost = Math.round(a.value * 1.15);
    if ((Number(state.money) || 0) < cost)
      return notify("Not enough money", `You need ${money(cost)} for ${esc(a.name)}.`, null, true);
    state.money = (Number(state.money) || 0) - cost;
    const before = valueOf(o);
    const years = Number(a.years) || 0;
    if (years > 0) {
      o.projects = o.projects || [];
      o.projects.push({ id: a.id, name: a.name, cost, startYear: yearNow(), doneYear: yearNow() + years });
      sayIt(`I started building ${a.name} at ${o.name}. It will be ready in ${years} year${years === 1 ? "" : "s"}.`);
      refresh();
      notify("Construction started", `${a.name} will be ready in ${years} year${years === 1 ? "" : "s"}.`, () => openAmenities(o), true);
    } else {
      o.am = o.am || [];
      o.am.push(a.id);
      o.value = before + a.value;
      if (a.id === "design" && !o.style) o.style = STYLES[0];
      sayIt(`I added ${a.name} to ${o.name} for ${money(cost)}.`);
      refresh();
      notify("Renovation done", `${a.name} is now part of ${o.name}.`, () => openAmenities(o), true);
    }
  }
  function sell(o) {
    const s = S(),
      back = Math.round(valueOf(o) * 0.8);
    state.money = (Number(state.money) || 0) + back;
    if (s.homeUid === o.uid) s.homeUid = null;
    s.owned = s.owned.filter((x) => x !== o);
    sayIt(`I sold ${o.name} for ${money(back)}.`);
    refresh();
    notify("Property sold", `You got ${money(back)} for ${esc(o.name)}.`);
    openMine();
  }

  // ------------------------------------------------------------------ plans
  function openPlans() {
    const s = S(),
      cur = s.plan && PLANS[s.plan] ? PLANS[s.plan] : null;
    const html =
      `<div class="sec">Ownership Plans</div>` +
      (cur ? row("cancel", "cancel", "emoji/1f6ab.png", "Cancel current plan", `${cur.name} · no refund`) : "") +
      PLAN_ORDER.map((k) => {
        const p = PLANS[k],
          active = s.plan === k;
        const perks = `${p.limit === Infinity ? "Unlimited" : p.limit} properties · ${money(p.yearly)} a year · +${Math.round(p.rent * 100)}% rent · 20% less upkeep${active ? " · ACTIVE" : ""}`;
        return row("plan", k, planImage(k), p.name, `${perks} · setup ${p.setup ? money(p.setup) : "Free"} · ${p.sellers.join(" / ")}`);
      }).join("") +
      '<div class="mm-foot" style="padding:10px 14px;text-align:left">A plan covers its number of properties. Its maintenance discount and rent bonus apply to the homes it covers. Properties beyond the plan limit pay normal upkeep.</div>';
    openScreen("OWNERSHIP PLANS", openHub, html);
    byKind = {
      plan: (k) => {
        const p = PLANS[k];
        if (!p || s.plan === k) return;
        confirmAsk("Ownership Plan", `Activate ${p.name}? Setup costs ${money(p.setup)} once, then ${money(p.yearly)} a year.`, () => {
          if ((Number(state.money) || 0) < p.setup)
            return notify("Not enough money", `You need ${money(p.setup)} for the setup fee.`);
          state.money = (Number(state.money) || 0) - p.setup;
          s.plan = k;
          sayIt(`I joined the ${p.name}.`);
          refresh();
          notify("Plan active", `${p.name} is now managing your luxury properties.`);
          openPlans();
        });
      },
      cancel: () =>
        confirmAsk("Cancel Plan", "Cancel your ownership plan? There is no refund of the setup fee.", () => {
          s.plan = null;
          openPlans();
        }),
    };
    bindRows();
  }

  // ------------------------------------------------------------------ Activities row + yearly hook
  function ensureRow() {
    const s = S();
    roll(false);
    const avail = availableCount();
    let rowEl = document.getElementById("actLuxProps");
    if (!rowEl) {
      const html =
        `<div class="row" id="actLuxProps"><img src="islands/island-01-modern-villa.png" alt="" style="object-fit:contain"><div class="t"><b>Luxury Properties</b><span>${avail} for sale this year · ${s.owned.length} owned</span></div>${chev()}</div>`;
      const all = [...sList.querySelectorAll(".sec")].find((x) => x.textContent.trim() === "All");
      if (all) all.insertAdjacentHTML("beforebegin", html);
      else sList.insertAdjacentHTML("beforeend", html);
      rowEl = document.getElementById("actLuxProps");
    }
    if (rowEl)
      rowEl.onclick = () => {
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
        console.warn("[lux-props] activities", e);
      }
      return r;
    };
    return true;
  }
  function ensureAssetRow() {
    const s = S();
    const total = s.owned.reduce((t, o) => t + valueOf(o), 0);
    const label = s.owned.length ? `${s.owned.length} owned · worth ${money(total)}` : "Buy villas, penthouses, islands and more";
    let el = document.getElementById("assetLuxProps");
    if (!el) {
      const html = `<div class="row" id="assetLuxProps"><img src="islands/island-01-modern-villa.png" alt="" style="object-fit:contain"><div class="t"><b>Luxury Properties</b><span>${label}</span></div>${chev()}</div>`;
      const anchor = document.getElementById("propsRow") || document.getElementById("assetPay");
      if (anchor) anchor.insertAdjacentHTML("afterend", html);
      else if (typeof sList !== "undefined") sList.insertAdjacentHTML("afterbegin", html);
      el = document.getElementById("assetLuxProps");
    }
    if (el) {
      const sp = el.querySelector(".t span");
      if (sp) sp.textContent = label;
      el.onclick = () => {
        if (typeof state !== "undefined" && state.dead) return;
        snd("choice");
        if (s.owned.length) openMine();
        else openHub();
      };
    }
  }
  function hookAssets() {
    if (typeof window.openAssets !== "function" || window.openAssets.__luxProps) return false;
    const orig = window.openAssets;
    const wrapped = function () {
      const r = orig.apply(this, arguments);
      try {
        if (typeof sTitle !== "undefined" && sTitle.textContent === "ASSETS") ensureAssetRow();
      } catch (e) {
        console.warn("[lux-props] assets", e);
      }
      return r;
    };
    wrapped.__luxProps = true;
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
    S();
    hookActivities();
    if (!hookAssets()) setTimeout(hookAssets, 200);
    document.getElementById("ageBtn").addEventListener("click", () =>
      setTimeout(() => {
        try {
          yearly();
        } catch (e) {
          console.warn("[lux-props] yearly", e);
        }
      }, 900),
    );
    console.log("[lux-props] loaded");
  }

  window.FL_LUX_PROPS = {
    open: openHub,
    CATS,
    CAT_BY,
    AMENITIES,
    AM_BY,
    propImage,
    amImage,
    planImage,
    PLANS,
    STYLES,
    S,
    roll,
    yearly,
    settle,
    doBuy,
    renovate,
    sell,
    openHub,
    openCategories,
    openCat,
    openMine,
    openOwned,
    openAmenities,
    houseParty,
    renovateLux,
    liveHere,
    inviteToLux,
    completeProjects,
    isLuxHome,
    openPlans,
    availableCount,
    valueOf,
    yearNow,
  };
  boot();
})();
