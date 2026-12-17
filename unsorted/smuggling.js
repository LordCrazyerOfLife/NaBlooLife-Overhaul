/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = (e) => `emoji/${e}.png`,
    t = "crime/smuggle.png",
    o = (e) => usd(Math.round(e)),
    a = () => {
      const e = (state.smuggling ||= {
        alias: "",
        skill: 0,
        heat: 0,
        tier: 0,
        vehicles: ["trunk"],
        gear: [],
        jobs: null,
        year: null,
        bribed: -1,
        runs: 0,
        moved: 0,
        earned: 0,
        lowYear: -1,
        shipYear: -1,
        worst: "smuggling",
      });
      if (e.goods) {
        for (const t of i) e.goods[t.k] > 0 && (state.money += e.goods[t.k] * t.buy);
        delete e.goods, delete e.sold, delete e.prices;
      }
      return (e.year && e.year.age === state.age) || (e.year = { age: state.age, profit: 0, done: 0 }), e;
    };
  (CHARGES.smuggling = [1, 8]),
    (CHARGES["arms trafficking"] = [5, 25]),
    (CHARGES["trafficking stolen antiquities"] = [2, 10]);
  const s = (e, t = 0.8, o = 1, a = 0, s = 0) =>
    setTimeout(() => {
      const a = new Audio(`sounds/${e}`);
      (a.volume = t),
        (a.playbackRate = o),
        (a.preservesPitch = !1),
        a.play().catch(() => {}),
        s &&
          setTimeout(
            () => {
              const e = setInterval(() => {
                (a.volume = Math.max(0, a.volume - t / 6)), a.volume || (clearInterval(e), a.pause());
              }, 50);
            },
            Math.max(0, 1e3 * s - 300),
          );
    }, a);
  let r = null;
  const n = () => {
      if (r) {
        const e = r;
        r = null;
        const t = setInterval(() => {
          (e.volume = Math.max(0, e.volume - 0.05)), e.volume || (clearInterval(t), e.pause());
        }, 40);
      }
    },
    i = [
      {
        k: "cigs",
        n: FL_I18N.L("SMUGGLING_CIGARETTE_CARTONS"),
        unit: "carton",
        ico: e("1f6ac"),
        buy: 25,
        sell: 70,
        size: 1,
        det: 0.25,
        tier: 0,
        order: 160,
        charge: "smuggling",
        d: FL_I18N.L("SMUGGLING_TAX_FREE_CARTONS_CHEAP_EASY"),
      },
      {
        k: "liquor",
        n: FL_I18N.L("SMUGGLING_BOOTLEG_LIQUOR"),
        unit: "case",
        ico: e("1f943"),
        buy: 50,
        sell: 150,
        size: 2,
        det: 0.3,
        tier: 0,
        order: 80,
        charge: "smuggling",
        d: FL_I18N.L("SMUGGLING_UNTAXED_WHISKEY_AND_VODKA_BY"),
      },
      {
        k: "fireworks",
        n: FL_I18N.L("SMUGGLING_ILLEGAL_FIREWORKS"),
        unit: "crate",
        ico: e("1f386"),
        buy: 45,
        sell: 120,
        size: 2,
        det: 0.45,
        tier: 1,
        order: 55,
        charge: "smuggling",
        d: FL_I18N.L("SMUGGLING_BANNED_HIGH_POWER_FIREWORKS_SNIFFER"),
      },
      {
        k: "phones",
        n: FL_I18N.L("SMUGGLING_TAX_FREE_PHONES"),
        unit: "phone",
        ico: e("1f4f1"),
        buy: 420,
        sell: 640,
        size: 1,
        det: 0.3,
        tier: 1,
        order: 45,
        charge: "smuggling",
        d: FL_I18N.L("SMUGGLING_BRAND_NEW_PHONES_BROUGHT_IN"),
      },
      {
        k: "cigars",
        n: FL_I18N.L("SMUGGLING_CUBAN_CIGARS"),
        unit: "box",
        ico: e("1f6ac"),
        buy: 140,
        sell: 360,
        size: 1,
        det: 0.2,
        tier: 2,
        order: 90,
        via: ["sea", "port", "air"],
        charge: "smuggling",
        d: FL_I18N.L("SMUGGLING_HAND_ROLLED_CIGARS_FROM_HAVANA"),
      },
      {
        k: "gold",
        n: FL_I18N.L("SMUGGLING_GOLD_COINS"),
        unit: "coin",
        ico: e("1fa99"),
        buy: 2100,
        sell: 2650,
        size: 0.1,
        det: 0.15,
        tier: 2,
        order: 50,
        charge: "smuggling",
        d: FL_I18N.L("SMUGGLING_UNDECLARED_GOLD_TINY_HEAVY_AND"),
      },
      {
        k: "guns",
        n: FL_I18N.L("SMUGGLING_ILLEGAL_FIREARMS"),
        unit: "gun",
        ico: e("1f52b"),
        buy: 700,
        sell: 2600,
        size: 2,
        det: 0.55,
        tier: 3,
        order: 70,
        via: ["sea", "port", "air"],
        charge: FL_I18N.L("SMUGGLING_ARMS_TRAFFICKING"),
        d: FL_I18N.L("SMUGGLING_UNTRACEABLE_GUNS_FROM_OVERSEAS_HUGE"),
      },
      {
        k: "antiques",
        n: FL_I18N.L("SMUGGLING_LOOTED_ANTIQUITIES"),
        unit: "piece",
        ico: e("1f3fa"),
        buy: 5e3,
        sell: 16e3,
        size: 3,
        det: 0.3,
        tier: 3,
        order: 16,
        via: ["port", "air"],
        charge: FL_I18N.L("SMUGGLING_TRAFFICKING_STOLEN_ANTIQUITIES"),
        d: FL_I18N.L("SMUGGLING_ANCIENT_STATUES_DUG_UP_FROM"),
      },
    ],
    c = [
      { n: FL_I18N.L("SMUGGLING_LOCAL_SUPPLIER") },
      { n: FL_I18N.L("SMUGGLING_DOCKSIDE_WHOLESALER"), cost: 3e3, find: 0.6 },
      { n: FL_I18N.L("SMUGGLING_OVERSEAS_CONNECTION"), cost: 2e4, find: 0.4 },
      { n: FL_I18N.L("SMUGGLING_BLACK_MARKET_BROKER"), cost: 8e4, find: 0.2 },
    ],
    l = {
      cigs: [FL_I18N.L("SMUGGLING_A_CORNER_STORE_OWNER"), FL_I18N.L("SMUGGLING_A_BAR_ON_THE_STRIP"), FL_I18N.L("SMUGGLING_A_TRUCK_STOP")],
      liquor: [FL_I18N.L("SMUGGLING_A_NIGHTCLUB"), FL_I18N.L("SMUGGLING_A_WEDDING_PLANNER"), FL_I18N.L("SMUGGLING_A_BAR_ON_THE_STRIP")],
      fireworks: [FL_I18N.L("SMUGGLING_A_PARTY_CREW"), FL_I18N.L("SMUGGLING_A_ROADSIDE_STAND")],
      phones: [FL_I18N.L("SMUGGLING_A_PHONE_REPAIR_SHOP"), FL_I18N.L("SMUGGLING_AN_ONLINE_RESELLER")],
      cigars: [FL_I18N.L("SMUGGLING_A_CIGAR_LOUNGE"), FL_I18N.L("SMUGGLING_A_RICH_COLLECTOR")],
      gold: [FL_I18N.L("SMUGGLING_A_JEWELER"), FL_I18N.L("SMUGGLING_A_PAWN_SHOP_OWNER")],
      guns: [FL_I18N.L("SMUGGLING_A_STREET_GANG"), FL_I18N.L("SMUGGLING_A_MILITIA")],
      antiques: [FL_I18N.L("SMUGGLING_A_PRIVATE_COLLECTOR"), FL_I18N.L("SMUGGLING_AN_AUCTION_HOUSE_INSIDER")],
    },
    d = [
      {
        k: "trunk",
        n: FL_I18N.L("SMUGGLING_YOUR_CAR_S_TRUNK"),
        ico: e("1f697"),
        cost: 0,
        cap: 25,
        stop: 0.14,
        find: 0.9,
        run: 0.3,
        trip: 40,
        route: "road",
        d: FL_I18N.L("SMUGGLING_JUST_YOUR_OWN_CAR_WHATEVER"),
      },
      {
        k: "sedan",
        n: FL_I18N.L("SMUGGLING_SEDAN_WITH_HIDDEN_COMPARTMENT"),
        ico: "cars/sedan-black.png",
        cost: 6e3,
        cap: 50,
        stop: 0.1,
        find: 0.45,
        run: 0.35,
        trip: 60,
        route: "road",
        d: FL_I18N.L("SMUGGLING_A_WELDED_COMPARTMENT_BEHIND_THE"),
      },
      {
        k: "van",
        n: FL_I18N.L("SMUGGLING_VAN_WITH_FALSE_FLOOR"),
        ico: e("1f690"),
        cost: 25e3,
        cap: 80,
        stop: 0.12,
        find: 0.5,
        run: 0.25,
        trip: 150,
        route: "road",
        d: FL_I18N.L("SMUGGLING_A_DELIVERY_VAN_WITH_A"),
      },
      {
        k: "truck",
        n: FL_I18N.L("SMUGGLING_BOX_TRUCK_WITH_FALSE_WALL"),
        ico: e("1f69a"),
        cost: 6e4,
        cap: 300,
        stop: 0.14,
        find: 0.55,
        run: 0.1,
        trip: 400,
        route: "road",
        d: FL_I18N.L("SMUGGLING_A_MOVING_TRUCK_WITH_A"),
      },
      {
        k: "boat",
        n: FL_I18N.L("SMUGGLING_GO_FAST_SPEEDBOAT"),
        ico: e("1f6a4"),
        cost: 14e4,
        cap: 150,
        stop: 0.1,
        find: 0.85,
        run: 0.6,
        trip: 800,
        route: "sea",
        d: FL_I18N.L("SMUGGLING_THREE_HUGE_ENGINES_NOTHING_ON"),
      },
      {
        k: "ship",
        n: FL_I18N.L("SMUGGLING_SHIPPING_CONTAINER"),
        ico: e("1f6f3-fe0f"),
        cost: 3e5,
        cap: 2e3,
        stop: 0.07,
        find: 0.6,
        run: 0,
        trip: 6e3,
        route: "port",
        yearly: !0,
        d: FL_I18N.L("SMUGGLING_YOUR_OWN_CONTAINER_ON_A"),
      },
      {
        k: "plane",
        n: FL_I18N.L("SMUGGLING_PRIVATE_PLANE"),
        ico: e("1f6e9-fe0f"),
        cost: 45e4,
        cap: 500,
        stop: 0.03,
        find: 0.45,
        run: 0,
        trip: 9e3,
        route: "air",
        d: FL_I18N.L("SMUGGLING_FLIES_LOW_UNDER_THE_RADAR"),
      },
    ],
    u = { road: FL_I18N.L("SMUGGLING_BY_ROAD"), sea: FL_I18N.L("SMUGGLING_BY_SEA"), port: FL_I18N.L("SMUGGLING_BY_CARGO_SHIP"), air: FL_I18N.L("SMUGGLING_BY_AIR") },
    h = {
      road: [
        [FL_I18N.L("SMUGGLING_LOADING_UP"), 0],
        [FL_I18N.L("SMUGGLING_DRIVING_TO_THE_BORDER"), 0],
        [FL_I18N.L("SMUGGLING_BORDER_CHECKPOINT"), 1, FL_I18N.L("SMUGGLING_A_BORDER_AGENT_WAVES_YOU"), "radio-ping.mp3"],
        [
          FL_I18N.L("SMUGGLING_HIGHWAY_PATROL"),
          0.5,
          FL_I18N.L("SMUGGLING_BLUE_LIGHTS_FLASH_IN_YOUR"),
          "siren.mp3",
        ],
        [FL_I18N.L("SMUGGLING_ARRIVING_AT_THE_DROP"), 0],
      ],
      sea: [
        [FL_I18N.L("SMUGGLING_LOADING_AT_A_QUIET_COVE"), 0],
        [FL_I18N.L("SMUGGLING_RUNNING_DARK_ACROSS_THE_WATER"), 0],
        [
          FL_I18N.L("SMUGGLING_COAST_GUARD_PATROL"),
          1,
          FL_I18N.L("SMUGGLING_A_COAST_GUARD_CUTTER_SWEEPS"),
          "helicopter.mp3",
        ],
        [
          FL_I18N.L("SMUGGLING_LANDING_ON_THE_BEACH"),
          0.3,
          FL_I18N.L("SMUGGLING_FLASHLIGHTS_ON_THE_BEACH_SOMEONE"),
          "radio-ping.mp3",
        ],
      ],
      port: [
        [FL_I18N.L("SMUGGLING_PACKING_THE_CONTAINER"), 0],
        [FL_I18N.L("SMUGGLING_CROSSING_THE_OCEAN"), 0],
        [FL_I18N.L("SMUGGLING_CUSTOMS_X_RAY_SCAN"), 1, FL_I18N.L("SMUGGLING_YOUR_CONTAINER_GETS_PULLED_ASIDE"), "lock-beep.mp3"],
        [
          FL_I18N.L("SMUGGLING_UNLOADING_AT_THE_PORT"),
          0.3,
          FL_I18N.L("SMUGGLING_A_CUSTOMS_OFFICER_WITH_A"),
          "a16_sndBark.wav",
        ],
      ],
      air: [
        [FL_I18N.L("SMUGGLING_FUELING_UP_AT_THE_AIRSTRIP"), 0],
        [FL_I18N.L("SMUGGLING_FLYING_LOW_UNDER_THE_RADAR"), 0],
        [FL_I18N.L("SMUGGLING_RADAR_SWEEP"), 1, FL_I18N.L("SMUGGLING_AN_AIR_FORCE_JET_PULLS"), "helicopter.mp3"],
        [
          FL_I18N.L("SMUGGLING_LANDING_ON_A_DIRT_STRIP"),
          0.3,
          FL_I18N.L("SMUGGLING_HEADLIGHTS_AT_THE_END_OF"),
          "siren.mp3",
        ],
      ],
    },
    g = {
      road: ["car-engine.mp3", 1],
      sea: ["boat-motor.mp3", 1.15],
      port: ["boat-motor.mp3", 0.55],
      air: ["plane-engine.mp3", 1],
    },
    p = (e, t = 0.4) =>
      ((e, t = 0.5, o = 1) => {
        n(),
          (r = new Audio(`sounds/${e}`)),
          (r.loop = !0),
          (r.volume = t),
          (r.playbackRate = o),
          (r.preservesPitch = !1),
          r.play().catch(() => {});
      })(g[e.route][0], t, g[e.route][1]),
    f = {
      road: ["car-ignition.mp3", 2.2],
      sea: ["boat-motor.mp3", 1.5],
      port: ["ship-creak.mp3", 3],
      air: ["plane-engine.mp3", 2],
    },
    m = { road: "car-door.mp3", sea: "drop-thud.mp3", port: "drop-thud.mp3", air: "car-door.mp3" },
    y = [
      {
        k: "scanner",
        n: FL_I18N.L("SMUGGLING_POLICE_SCANNER"),
        ico: "jobev/fax.png",
        cost: 1200,
        d: FL_I18N.L("SMUGGLING_LISTEN_IN_ON_PATROLS_AND"),
      },
      {
        k: "papers",
        n: FL_I18N.L("SMUGGLING_FORGED_MANIFESTS"),
        ico: e("1f4dc"),
        cost: 5e3,
        d: FL_I18N.L("SMUGGLING_PAPERWORK_THAT_SAYS_YOUR_CARGO"),
      },
      {
        k: "scent",
        n: FL_I18N.L("SMUGGLING_SCENT_MASKING_KIT"),
        ico: e("1f9ea"),
        cost: 3e3,
        d: FL_I18N.L("SMUGGLING_VACUUM_SEALING_AND_CHEMICAL_SPRAYS"),
      },
      {
        k: "gps",
        n: FL_I18N.L("SMUGGLING_ENCRYPTED_GPS"),
        ico: e("1f5fa-fe0f"),
        cost: 15e3,
        d: FL_I18N.L("SMUGGLING_SPOOFS_YOUR_BOAT_OR_PLANE"),
      },
    ],
    b = 25e3,
    w = (e, t) =>
      `${t.toLocaleString()} ${e.n.toLowerCase().endsWith(e.unit + "s") ? e.n.toLowerCase() : `${e.unit}${1 === t ? "" : "s"} of ${e.n.toLowerCase()}`}`,
    k = (e) => ("trunk" === e.k ? FL_I18N.L("SMUGGLING_YOUR_CAR_S_TRUNK_2") : `your ${e.n.toLowerCase()}`),
    v = (e) => i.find((t) => t.k === e),
    $ = (e) => a().gear.includes(e),
    S = (e) => a().vehicles.includes(e),
    C = (e) => {
      const t = a();
      t.heat = clamp(t.heat + e);
    };
  function L(e, t) {
    const o = a();
    let s = e.stop * t * (1 + o.heat / 100);
    return (
      $("scanner") && "road" === e.route && (s *= 0.75),
      !$("gps") || ("sea" !== e.route && "air" !== e.route) || (s *= 0.7),
      o.bribed !== state.age || ("road" !== e.route && "port" !== e.route) || (s *= 0.5),
      clamp(s, 0.005, 0.9)
    );
  }
  function T(e, t) {
    let o = e.find * (0.5 + t.det) * (1 - a().skill / 300);
    return $("papers") && (o *= 0.7), $("scent") && (o *= 0.8), clamp(o, 0.03, 0.95);
  }
  const j = (e, t) => (1 - h[e.route].reduce((t, o) => t * (1 - (o[1] ? L(e, o[1]) : 0)), 1)) * T(e, t),
    A = (e) =>
      e < 0.08 ? [FL_I18N.L("COUNTERFEIT_LOW_RISK"), "#2fa03b"] : e < 0.2 ? [FL_I18N.L("COUNTERFEIT_MEDIUM_RISK"), "#f5841f"] : [FL_I18N.L("COUNTERFEIT_HIGH_RISK"), "#b3261e"],
    x = (e, t) =>
      t.tier >= 3
        ? FL_I18N.L("CRIME_AND_PRISON")
        : e.n * t.buy < 5e3
          ? FL_I18N.L("SMUGGLING_GOODS_SEIZED_AND_A_FINE")
          : e.n * t.buy < 25e3
            ? FL_I18N.L("SMUGGLING_USUALLY_A_FINE_SOMETIMES_PRISON")
            : FL_I18N.L("SMUGGLING_PRISON_UNLESS_YOU_CAN_BRIBE"),
    M = (e, t, o) => (!t.via || t.via.includes(e.route)) && Math.floor(e.cap / t.size) >= o,
    G = (e) => d.filter((t) => S(t.k) && M(t, v(e.g), e.n) && !(t.yearly && a().shipYear === state.age)),
    Y = (e) => d.find((t) => !S(t.k) && M(t, v(e.g), e.n)),
    I = (e, t) => e.n * v(e.g).buy + t.trip;
  function B() {
    const e = a();
    if (e.jobs && e.jobs.age === state.age) return e.jobs.list;
    const t = i.filter((t) => t.tier <= e.tier),
      o = [],
      s = 6 + 2 * e.tier;
    for (let e = 0; e < s; e++) {
      const a = (() => {
          let e = Math.random() * t.reduce((e, t) => e + 1 + t.tier, 0);
          for (const o of t) if ((e -= 1 + o.tier) < 0) return o;
          return t[0];
        })(),
        s = d.filter((e) => S(e.k) && (!a.via || a.via.includes(e.route))),
        r =
          ((!s.length || chance(0.2)) && d.find((e) => !S(e.k) && (!a.via || a.via.includes(e.route)))) ||
          any(s);
      if (!r) continue;
      const n = Math.floor(r.cap / a.size),
        i = clamp(
          Math.round(n * (0.5 + 0.5 * Math.random())),
          1,
          Math.round(a.order * (0.5 + 0.5 * Math.random())),
        );
      o.push({
        id: e,
        g: a.k,
        n: i,
        price: Math.round(a.sell * (0.85 + 0.35 * Math.random())),
        buyer: any(l[a.k]),
        status: "open",
      });
    }
    return (e.jobs = { age: state.age, list: o }), o;
  }
  const P = [
    FL_I18N.L("SMUGGLING_THE_GHOST"),
    FL_I18N.L("JOBS_CAPTAIN"),
    FL_I18N.L("SMUGGLING_THE_MULE"),
    FL_I18N.L("SMUGGLING_BORDER_FOX"),
    FL_I18N.L("SMUGGLING_TIDEWATER"),
    FL_I18N.L("SMUGGLING_THE_COURIER"),
    FL_I18N.L("SMUGGLING_NIGHT_RUNNER"),
    FL_I18N.L("SMUGGLING_THE_FERRYMAN"),
    FL_I18N.L("SMUGGLING_CONTRABAND_KING"),
    FL_I18N.L("22B_NIGHTLIFE_SMOKEY"),
    FL_I18N.L("SMUGGLING_THE_PHANTOM"),
    FL_I18N.L("SMUGGLING_CUSTOMS_NIGHTMARE"),
  ];
  function F() {
    const t = a(),
      r = a().lowYear === state.age,
      l = B(),
      d = l.filter((e) => "open" === e.status).length;
    "function" == typeof syncProfile && syncProfile(),
      (sTitle.textContent = FL_I18N.L("SMUGGLING_SMUGGLING")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => openCrime());
    const g = (e, t, o, a, s) =>
        `<div class="row${s ? " dis" : ""}" data-sm="${e}"><img src="${t}"><div class="t"><b>${o}</b><span>${a}</span></div>${s ? "" : DOTS}</div>`,
      m = t.bribed === state.age,
      y = t.tier >= c.length - 1;
    (sList.innerHTML =
      `<div class="row" data-sm="you"><img src="${e("1f451")}"><div class="t"><b>${FL_I18N.L("COUNTERFEIT_YOU", { ALIAS: t.alias })}</b><div class="cf-meta"><span>${FL_I18N.L("COUNTERFEIT_SKILL", { SKILL: t.skill })}</span><em>${FL_I18N.L("COUNTERFEIT_HEAT", { HEAT: t.heat })}</em></div><span class="sm-line">${FL_I18N.L("SMUGGLING_THIS_YEAR_FROM_JOB", { VALUE: t.year.profit < 0 ? `<strong class="cf-no">lost ${o(-t.year.profit)}</strong>` : `<strong class="sm-money">${o(t.year.profit)}</strong> profit`, DONE: t.year.done, VALUE_2: 1 === t.year.done ? "" : "s" })}</span></div>${DOTS}</div><div class="sec">${r ? FL_I18N.L("SMUGGLING_LAYING_LOW_THIS_YEAR") : FL_I18N.L("SMUGGLING_JOBS_THIS_YEAR_OPEN", { D: d })}</div>` +
      (r
        ? g("lowinfo", e("1f576-fe0f"), FL_I18N.L("SMUGGLING_NO_JOBS_WHILE_YOU_LAY"), FL_I18N.L("SMUGGLING_NEW_JOBS_COME_IN_NEXT"), !0)
        : l.map(q).join("")) +
      `<div class="sec">${FL_I18N.L("SMUGGLING_GROW_YOUR_RING")}</div>` +
      g("garage", e("1f69a"), FL_I18N.L("SMUGGLING_VEHICLES_GEAR"), FL_I18N.L("SMUGGLING_BIGGER_VEHICLES_TAKE_BIGGER_JOBS")) +
      g(
        "supplier",
        e("1f91d"),
        y ? FL_I18N.L("SMUGGLING_SUPPLIER", { N: c[t.tier].n }) : FL_I18N.L("SMUGGLING_FIND_A_BETTER_SUPPLIER"),
        y
          ? FL_I18N.L("SMUGGLING_YOU_CAN_BUY_ANYTHING")
          : FL_I18N.L("SMUGGLING_UNLOCKS", { N: c[t.tier + 1].n, JOIN: i
              .filter((e) => e.tier === t.tier + 1)
              .map((e) => e.n.toLowerCase())
              .join(" and ") }),
        y,
      ) +
      g(
        "bribe",
        e("1f4b5"),
        FL_I18N.L("SMUGGLING_BRIBE_A_CUSTOMS_OFFICER"),
        m
          ? FL_I18N.L("SMUGGLING_SOMEONE_INSIDE_IS_LOOKING_THE")
          : FL_I18N.L("SMUGGLING_HALF_AS_MANY_INSPECTIONS_THIS", { O: o(b) }),
        m,
      ) +
      `<div class="sec">${FL_I18N.L("WEB_AND_OTHER")}</div>` +
      g("help", e("1f4a1"), FL_I18N.L("SMUGGLING_HOW_SMUGGLING_WORKS"), FL_I18N.L("SMUGGLING_WHERE_THE_MONEY_COMES_FROM")) +
      g(
        "low",
        e("1f576-fe0f"),
        FL_I18N.L("COUNTERFEIT_LAY_LOW"),
        r ? FL_I18N.L("COUNTERFEIT_YOU_RE_LAYING_LOW_THIS") : FL_I18N.L("SMUGGLING_SKIP_THIS_YEAR_S_JOBS"),
        r,
      ) +
      g("quit", "jobev/flag-white.png", FL_I18N.L("KID_EVENTS_GIVE_UP"), FL_I18N.L("SMUGGLING_SHUT_DOWN_YOUR_SMUGGLING_RING")) +
      g("rename", "jobev/disguise-mask.png", FL_I18N.L("COUNTERFEIT_RENAME"), FL_I18N.L("COUNTERFEIT_CHOOSE_YOUR_ALIAS"))),
      (sList.scrollTop = 0);
    const S = { you: z, garage: D, supplier: W, bribe: J, help: E, low: K, quit: _, rename: X };
    sList.querySelectorAll("[data-sm]").forEach(
      (e) =>
        (e.onclick = () => {
          e.classList.contains("dis") || (play("choice"), S[e.dataset.sm]());
        }),
    ),
      sList.querySelectorAll("[data-job]").forEach(
        (t) =>
          (t.onclick = () => {
            play("choice"),
              (function (t) {
                a();
                const r = v(t.g),
                  i = t.n * t.price,
                  c = G(t).sort((e, t) => j(e, r) - j(t, r)),
                  l = !c.length && Y(t),
                  d = [
                    [FL_I18N.L("SMUGGLING_BUYER"), t.buyer],
                    [FL_I18N.L("SMUGGLING_ORDER"), w(r, t.n)],
                    [FL_I18N.L("SMUGGLING_BUYER_PAYS"), o(i)],
                    [FL_I18N.L("SMUGGLING_GOODS_COST_YOU"), o(t.n * r.buy)],
                    [FL_I18N.L("SMUGGLING_IF_CAUGHT"), x(t, r)],
                  ];
                if (!c.length)
                  return jCard({
                    tag: FL_I18N.L("GAME_HTML_JOB"),
                    iconSrc: r.ico,
                    title: r.n,
                    close: H,
                    lead: `${r.d}<br><br><strong class="cf-no">${l ? FL_I18N.L("SMUGGLING_THIS_JOB_NEEDS_A_YOU", { TO_LOWER_CASE: l.n.toLowerCase(), U: u[l.route] }) : FL_I18N.L("SMUGGLING_NOTHING_YOU_OWN_CAN_CARRY")}</strong>`,
                    rows: d,
                    choices: l ? [[FL_I18N.L("SMUGGLING_GO_TO_VEHICLES_GEAR"), D]] : [],
                  });
                jCard({
                  tag: FL_I18N.L("GAME_HTML_JOB"),
                  iconSrc: r.ico,
                  title: r.n,
                  close: H,
                  lead: `${r.d}<br><br>${FL_I18N.L("SMUGGLING_PICK_HOW_YOU_LL_MOVE")}`,
                  rows: d,
                  choices: c.map((c) => {
                    const [l] = A(j(c, r)),
                      d = i - I(t, c);
                    return [
                      FL_I18N.L("SMUGGLING_PROFIT", { N: c.n, TO_LOWER_CASE: l.toLowerCase(), O: o(d) }),
                      () =>
                        (function (t, r) {
                          const i = a(),
                            c = v(t.g),
                            l = I(t, r);
                          if (state.money < l)
                            return N(
                              FL_I18N.L("COUNTERFEIT_NOT_ENOUGH_MONEY"),
                              FL_I18N.L("SMUGGLING_YOU_NEED_UP_FRONT_FOR", { O: o(l), O_2: o(state.money) }),
                              e("1f4b8"),
                            );
                          (state.money -= l),
                            renderStats(),
                            s("coins-change.mp3", 0.6),
                            r.yearly && (i.shipYear = state.age);
                          !(function (t, r, i, c) {
                            const l = h[i.route],
                              d = t.n,
                              [u, g] = f[i.route];
                            s(u, 0.6, 1, 0, g),
                              setTimeout(() => evWrap.classList.contains("open") && p(i), 1200),
                              jCard({
                                tag: FL_I18N.L("SMUGGLING_SHIPMENT"),
                                iconSrc: i.ico,
                                title: FL_I18N.L("SMUGGLING_ON_THE_MOVE"),
                                lead: FL_I18N.L("SMUGGLING_FOR_IN", { W: w(r, d), TO_LOWER_CASE: t.buyer.toLowerCase(), K: k(i) }),
                                choices: [[FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"), () => {}]],
                              });
                            const m = ev.querySelector(".jcw"),
                              y = ev.querySelector('[data-c="0"]');
                            y.classList.add("cf-hide"),
                              (y.onclick = null),
                              y.insertAdjacentHTML(
                                "beforebegin",
                                `<div class="sm-map"><i class="sm-track"></i>${l.map((e, t) => `<i class="sm-dot${e[1] ? " cp" : ""}" style="left:${(t / (l.length - 1)) * 100}%"></i>`).join("")}\n      <img class="sm-veh${"air" === i.route ? "" : " flip"}" src="${i.ico}" alt=""></div><div class="cf-cap">${l[0][0]}...</div>`,
                              );
                            const b = m.querySelector(".sm-veh"),
                              v = m.querySelector(".cf-cap");
                            let S = 0;
                            const j = () => {
                              if (!evWrap.classList.contains("open")) return n();
                              const [u, h, g, f] = l[S];
                              return (
                                (b.style.left = (S / (l.length - 1)) * 100 + "%"),
                                (v.textContent = `${u}...`),
                                h && chance(L(i, h))
                                  ? (n(),
                                    s(f, 0.5, 1, 300, 2.5),
                                    void setTimeout(
                                      () =>
                                        (function (t, r, n, i, c) {
                                          a();
                                          const l = t.n * r.buy;
                                          if ((C(rint(1, 3)), s("heartbeat.mp3", 0.6), !chance(T(n, r))))
                                            return (
                                              say(
                                                FL_I18N.L("SMUGGLING_I_GOT_SEARCHED_AT_A"),
                                              ),
                                              jCard({
                                                tag: FL_I18N.L("SMUGGLING_SHIPMENT"),
                                                iconSrc: n.ico,
                                                title: FL_I18N.L("SMUGGLING_SEARCHED"),
                                                lead: `${c}<br><br>${FL_I18N.L("SMUGGLING_THEY_POKE_AROUND_FOR_A")}`,
                                                choices: [
                                                  [
                                                    FL_I18N.L("MILEV_RANGERS_KEEP_GOING"),
                                                    () => {
                                                      p(n), setTimeout(() => V(t, r, n, i, t.n), 1600);
                                                    },
                                                  ],
                                                ],
                                              })
                                            );
                                          s(
                                            "fireworks" === r.k || $("scent")
                                              ? "a16_sndBark.wav"
                                              : "lock-beep.mp3",
                                            0.7,
                                            1,
                                            200,
                                          );
                                          const d = Math.round(Math.max(500, 0.3 * l)),
                                            u = [
                                              [FL_I18N.L("SMUGGLING_OFFER_A_BRIBE", { O: o(d) }), () => O(t, r, n, i, "bribe", d)],
                                            ];
                                          n.run &&
                                            u.push([
                                              "sea" === n.route ? FL_I18N.L("SMUGGLING_GUN_THE_ENGINES") : FL_I18N.L("MILEV_DELTA_FLOOR_IT"),
                                              () => O(t, r, n, i, "run"),
                                            ]);
                                          u.push([FL_I18N.L("SMUGGLING_GIVE_UP_QUIETLY"), () => O(t, r, n, i, "quiet")]),
                                            jCard({
                                              tag: FL_I18N.L("SMUGGLING_SHIPMENT"),
                                              iconSrc: e("1f46e"),
                                              title: FL_I18N.L("SMUGGLING_THEY_FOUND_IT"),
                                              lead: `${c}<br><br>${any([FL_I18N.L("SMUGGLING_A_SEARCH_TURNS_UP_THE"), FL_I18N.L("SMUGGLING_THE_DOG_SITS_RIGHT_NEXT"), FL_I18N.L("SMUGGLING_THEY_PULL_BACK_A_PANEL"), FL_I18N.L("SMUGGLING_THE_SCAN_SHOWS_EXACTLY_WHAT")])}`,
                                              choices: u,
                                            });
                                        })(t, r, i, c, g),
                                      1400,
                                    ))
                                  : ++S < l.length
                                    ? setTimeout(j, h ? 1700 : 1300)
                                    : void setTimeout(() => V(t, r, i, c, d), 1300)
                              );
                            };
                            setTimeout(j, 900);
                          })(t, c, r, l);
                        })(t, c),
                    ];
                  }),
                });
              })(B()[+t.dataset.job]);
          }),
      ),
      screen.classList.add("open");
  }
  function q(e, t) {
    const a = v(e.g),
      s = e.n * e.price;
    if ("open" !== e.status)
      return `<div class="row cf-item dis"><img src="${a.ico}"><div class="t"><b>${w(a, e.n)}</b><span>${"done" === e.status ? FL_I18N.L("SMUGGLING_DELIVERED_MADE", { O: o(e.made) }) : FL_I18N.L("SMUGGLING_LOST_TO_THE_AUTHORITIES")}</span></div></div>`;
    const r = G(e).sort((e, t) => j(e, a) - j(t, a))[0];
    let n;
    if (r) {
      const [t, i] = A(j(r, a));
      n = `<strong class="sm-money">${FL_I18N.L("SMUGGLING_PROFIT_2", { O: o(s - I(e, r)) })}</strong> · <strong class="cf-risk" style="color:${i}">${t}</strong>`;
    } else {
      const t = Y(e);
      n = `<strong class="cf-no">${FL_I18N.L("SMUGGLING_NEEDS", { VALUE: t ? `a ${t.n.toLowerCase().replace("your car's ", "")}` : FL_I18N.L("SMUGGLING_A_BIGGER_VEHICLE") })}</strong>`;
    }
    return `<div class="row cf-item" data-job="${t}"><img src="${a.ico}"><div class="t"><b>${w(a, e.n)}</b><span class="sm-line">${FL_I18N.L("SMUGGLING_PAYS", { BUYER: e.buyer, O: o(s) })}</span><span class="sm-line">${n}</span></div>${DOTS}</div>`;
  }
  const H = () => F(),
    N = (e, o, a = t) => jCard({ tag: FL_I18N.L("CRIME_AND_SMUGGLING"), iconSrc: a, title: e, lead: o, ok: H });
  function z() {
    const t = a();
    jCard({
      tag: FL_I18N.L("CRIME_AND_SMUGGLING"),
      iconSrc: e("1f451"),
      title: `"${t.alias}"`,
      close: H,
      rows: [
        [FL_I18N.L("SMUGGLING_SUPPLIER_2"), c[t.tier].n],
        [FL_I18N.L("HOUSING_CARS_VEHICLES"), t.vehicles.map((e) => d.find((t) => t.k === e).n).join(", ")],
        [FL_I18N.L("SMUGGLING_JOBS_DONE"), t.runs],
        [FL_I18N.L("SMUGGLING_PROFIT_THIS_YEAR"), o(t.year.profit)],
        [FL_I18N.L("SMUGGLING_PROFIT_ALL_TIME"), o(t.earned)],
      ],
      bars: [
        [FL_I18N.L("SPIRITS_AND_SKILL"), t.skill],
        [FL_I18N.L("ARTTHEFT_HEAT"), t.heat, "#b3261e"],
      ],
    });
  }
  function E() {
    jCard({
      tag: FL_I18N.L("CRIME_AND_SMUGGLING"),
      iconSrc: e("1f4a1"),
      title: FL_I18N.L("SMUGGLING_HOW_SMUGGLING_WORKS_2"),
      close: H,
      lead: `<b>${FL_I18N.L("SMUGGLING_1_TAKE_A_JOB")}</b> ${FL_I18N.L("SMUGGLING_EVERY_YEAR_BUYERS_POST_ORDERS")}<br><br><b>${FL_I18N.L("SMUGGLING_2_BUY_AND_LOAD")}</b> ${FL_I18N.L("SMUGGLING_YOU_PAY_YOUR_SUPPLIER_FOR")}<br><br><b>${FL_I18N.L("SMUGGLING_3_MAKE_THE_RUN")}</b> Checkpoints might stop you. If they find the goods, you can bribe, run or give up. Small loads of everyday goods usually just get seized with a fine; guns and antiquities mean prison.<br><br><b>${FL_I18N.L("SMUGGLING_4_GET_PAID")}</b> ${FL_I18N.L("SMUGGLING_DELIVER_AND_THE_BUYER_PAYS")}<br><br><b>${FL_I18N.L("SMUGGLING_GROW")}</b> ${FL_I18N.L("SMUGGLING_BETTER_SUPPLIERS_UNLOCK_GOODS_THAT")}`,
    });
  }
  function O(t, r, i, c, l, d = 0) {
    const u = a(),
      h = t.n * r.buy,
      g = r.tier >= 3;
    if ("bribe" === l)
      return state.money < d
        ? R(t, r, FL_I18N.L("SMUGGLING_YOU_DON_T_HAVE_THE"))
        : ((state.money -= d),
          renderStats(),
          chance(clamp((g ? 0.55 : 0.7) - u.heat / 250 + (u.bribed === state.age ? 0.15 : 0), 0.1, 0.9))
            ? (s("coins-change.mp3", 0.6),
              say(FL_I18N.L("SMUGGLING_I_BRIBED_MY_WAY_PAST")),
              jCard({
                tag: FL_I18N.L("SMUGGLING_SHIPMENT"),
                iconSrc: e("1f4b5"),
                title: FL_I18N.L("SMUGGLING_BRIBE_TAKEN"),
                lead: FL_I18N.L("SMUGGLING_THE_OFFICER_POCKETS_THE_AND", { O: o(d) }),
                choices: [
                  [
                    FL_I18N.L("MILEV_RANGERS_KEEP_GOING"),
                    () => {
                      p(i), setTimeout(() => V(t, r, i, c + d, t.n), 1600);
                    },
                  ],
                ],
              }))
            : R(t, r, FL_I18N.L("SMUGGLING_THE_OFFICER_TAKES_YOUR_THEN", { O: o(d) })));
    if ("run" === l)
      return (
        s("siren.mp3", 0.4, 1, 0, 3),
        p(i, 0.7),
        chance(clamp(i.run - u.heat / 300, 0.05, 0.9))
          ? (C(15),
            say(FL_I18N.L("SMUGGLING_I_OUTRAN_THE_AUTHORITIES_WITH")),
            setTimeout(
              () =>
                V(
                  t,
                  r,
                  i,
                  c,
                  Math.round(0.6 * t.n),
                  FL_I18N.L("SMUGGLING_YOU_LOSE_THEM_BUT_YOU"),
                ),
              2200,
            ))
          : (n(), R(t, r, FL_I18N.L("SMUGGLING_THEY_BOX_YOU_IN_IT")))
      );
    if (!g && (h < 5e3 || (h < 25e3 && chance(0.75)))) {
      const a = Math.round(0.5 * h + 500);
      return (
        (state.money = Math.max(0, state.money - a)),
        renderStats(),
        C(3),
        (t.status = "lost"),
        (u.year.profit -= c + a),
        say(FL_I18N.L("SMUGGLING_CUSTOMS_SEIZED_MY_SMUGGLED_AND", { TO_LOWER_CASE: r.n.toLowerCase(), O: o(a) })),
        jCard({
          tag: FL_I18N.L("SMUGGLING_SHIPMENT"),
          iconSrc: e("1f46e"),
          title: FL_I18N.L("SMUGGLING_SEIZED_AND_FINED"),
          lead: FL_I18N.L("SMUGGLING_THEY_SEIZE_THE_AND_WRITE", { W: w(r, t.n), O: o(a) }),
          rows: [
            [FL_I18N.L("SMUGGLING_GOODS_AND_TRIP"), `-${o(c)}`],
            [FL_I18N.L("ERA_ACTIVITIES_FINE"), `-${o(a)}`],
            [FL_I18N.L("SMUGGLING_THIS_JOB"), `<strong class="cf-no">-${o(c + a)}</strong>`],
          ],
          ok: H,
        })
      );
    }
    R(t, r, FL_I18N.L("SMUGGLING_THEY_CUFF_YOU_ON_THE"));
  }
  function R(t, o, a) {
    n(),
      s("siren.mp3", 0.35),
      setTimeout(() => crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS")), 400),
      C(20),
      (t.status = "lost"),
      say(FL_I18N.L("SMUGGLING_I_WAS_CAUGHT_SMUGGLING", { TO_LOWER_CASE: o.n.toLowerCase() })),
      jCard({
        tag: FL_I18N.L("SMUGGLING_SHIPMENT"),
        iconSrc: e("1f46e"),
        title: FL_I18N.L("POOR_FAMILY_ARRESTED"),
        lead: FL_I18N.L("SMUGGLING_THEY_SEIZE_THE", { A: a, W: w(o, t.n) }),
        choices: [
          [
            FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"),
            () => {
              screen.classList.remove("open"), busted(o.charge);
            },
          ],
        ],
      });
  }
  function V(t, r, i, c, l, d = "") {
    const u = a(),
      h = l * t.price;
    if ((n(), r.tier >= 3 && chance(0.015 * (1 + u.heat / 60))))
      return (
        C(25),
        (t.status = "lost"),
        s("siren.mp3", 0.35),
        setTimeout(() => crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS")), 400),
        say(FL_I18N.L("SMUGGLING_THE_BUYER_FOR_MY_WAS", { TO_LOWER_CASE: r.n.toLowerCase() })),
        jCard({
          tag: FL_I18N.L("SMUGGLING_SHIPMENT"),
          iconSrc: e("1f46e"),
          title: FL_I18N.L("COUNTERFEIT_IT_S_A_STING"),
          lead: FL_I18N.L("SMUGGLING_FLASHES_A_BADGE_THE_YOU", { BUYER: t.buyer, W: w(r, l) }),
          choices: [
            [
              FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"),
              () => {
                screen.classList.remove("open"), busted(r.charge);
              },
            ],
          ],
        })
      );
    const g = h - c;
    var p;
    (state.money += h),
      renderStats(),
      (t.status = "done"),
      (t.made = g),
      u.runs++,
      (u.earned += g),
      (u.moved += h),
      (u.year.profit += g),
      u.year.done++,
      (u.skill = clamp(u.skill + rint(1, 3))),
      (p = t.n * r.buy),
      chance(0.2 + p / 5e3) && C(1 + Math.floor(p / 25e3)),
      C(Math.ceil(h / 8e4) - 1),
      r.tier >= 3 && (u.worst = r.charge),
      s(m[i.route], 0.7),
      s("paper-shuffle.mp3", 0.5, 1, 500, 1.6),
      setTimeout(chaChing, 900),
      say(FL_I18N.L("SMUGGLING_I_SMUGGLED_TO_AND_MADE", { W: w(r, l), TO_LOWER_CASE: t.buyer.toLowerCase(), O: o(g) })),
      jCard({
        tag: FL_I18N.L("SMUGGLING_SHIPMENT"),
        iconSrc: i.ico,
        title: FL_I18N.L("SMUGGLING_DELIVERED"),
        lead: FL_I18N.L("SMUGGLING_COUNTS_THE_GOODS_AND_PAYS", { VALUE: d ? d + " " : "", BUYER: t.buyer }),
        rows: [
          [FL_I18N.L("SMUGGLING_BUYER_PAID"), o(h)],
          [FL_I18N.L("SMUGGLING_GOODS_AND_TRIP"), `-${o(c)}`],
          [FL_I18N.L("INVEST_PROFIT"), `<strong class="${g >= 0 ? "sm-money" : "cf-no"}">${o(g)}</strong>`],
        ],
        ok: H,
      });
  }
  function D() {
    "function" == typeof syncProfile && syncProfile(),
      (sTitle.textContent = FL_I18N.L("SMUGGLING_VEHICLES_GEAR_2")),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = H);
    const e = [...d, ...y],
      t = (t) => {
        const a = d.includes(t) ? S(t.k) : $(t.k),
          s = d.includes(t);
        return `<div class="row cf-item" data-gi="${e.indexOf(t)}"><img src="${t.ico}"><div class="t"><b>${t.n}</b><span class="sal">${a ? "" : o(t.cost)}</span><span>${a ? `<strong class="cf-own">${FL_I18N.L("COUNTERFEIT_YOU_OWN_THIS")}</strong>` : s ? FL_I18N.L("SMUGGLING_CARRIES", { TO_LOCALE_STRING: t.cap.toLocaleString(), U: u[t.route] }) : t.d.split(".")[0]}</span></div>${DOTS}</div>`;
      };
    (sList.innerHTML =
      `<div class="sec">${FL_I18N.L("HOUSING_CARS_VEHICLES")}</div>` +
      d.map(t).join("") +
      `<div class="sec">${FL_I18N.L("ERA_ACTIVITIES_GEAR")}</div>` +
      y.map(t).join("")),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-gi]").forEach(
        (t) =>
          (t.onclick = () => {
            play("choice"), U(e[+t.dataset.gi]);
          }),
      ),
      screen.classList.add("open");
  }
  function U(t) {
    const r = d.includes(t),
      n = r ? S(t.k) : $(t.k),
      i = [[FL_I18N.L("HOUSING_CARS_PRICE"), t.cost ? o(t.cost) : FL_I18N.L("ACCOUNT_MARKET_FREE")]];
    r &&
      i.push(
        [FL_I18N.L("SMUGGLING_CARRIES_2"), FL_I18N.L("SMUGGLING_UNITS_OF_SPACE", { TO_LOCALE_STRING: t.cap.toLocaleString() })],
        [
          FL_I18N.L("TIMBER_METALS_ROUTE"),
          {
            road: FL_I18N.L("SMUGGLING_ROAD_THROUGH_THE_BORDER"),
            sea: FL_I18N.L("SMUGGLING_SEA_PAST_THE_COAST_GUARD"),
            port: FL_I18N.L("SMUGGLING_CARGO_SHIP_THROUGH_CUSTOMS"),
            air: FL_I18N.L("SMUGGLING_AIR_UNDER_THE_RADAR"),
          }[t.route],
        ],
        [FL_I18N.L("SMUGGLING_GETS_STOPPED"), t.stop <= 0.05 ? FL_I18N.L("SMUGGLING_ALMOST_NEVER") : t.stop <= 0.1 ? FL_I18N.L("SMUGGLING_RARELY") : FL_I18N.L("SMUGGLING_SOMETIMES")],
        [FL_I18N.L("SMUGGLING_SEARCH_FINDS_IT"), t.find <= 0.5 ? FL_I18N.L("SMUGGLING_RARELY") : t.find <= 0.7 ? FL_I18N.L("SMUGGLING_OFTEN") : FL_I18N.L("SMUGGLING_ALMOST_ALWAYS")],
        [FL_I18N.L("SMUGGLING_CAN_OUTRUN_COPS"), t.run ? (t.run >= 0.5 ? FL_I18N.L("SMUGGLING_USUALLY") : FL_I18N.L("SMUGGLING_SOMETIMES")) : FL_I18N.L("WAR_AND_NO")],
        [FL_I18N.L("SMUGGLING_COST_PER_TRIP"), o(t.trip)],
      ),
      jCard({
        tag: FL_I18N.L("SMUGGLING_VEHICLES_GEAR_3"),
        iconSrc: t.ico,
        title: t.n,
        close: D,
        lead: t.d + (n ? `<br><br><strong class="cf-own">${FL_I18N.L("SMUGGLING_YOU_OWN_THIS")}</strong>` : ""),
        rows: i,
        choices: n
          ? []
          : [
              [
                FL_I18N.L("SMUGGLING_BUY_IT", { O: o(t.cost) }),
                () => {
                  if (state.money < t.cost)
                    return jCard({
                      tag: FL_I18N.L("SMUGGLING_VEHICLES_GEAR_3"),
                      iconSrc: e("1f4b8"),
                      title: FL_I18N.L("COUNTERFEIT_NOT_ENOUGH_MONEY"),
                      lead: FL_I18N.L("SMUGGLING_THAT_COSTS_YOU_ONLY_HAVE", { O: o(t.cost), O_2: o(state.money) }),
                      ok: () => U(t),
                    });
                  (state.money -= t.cost),
                    renderStats(),
                    (r ? a().vehicles : a().gear).push(t.k),
                    s("a16_sndLuxuryPurchaseAsset.wav", 0.7),
                    say(FL_I18N.L("SMUGGLING_I_BOUGHT_A_FOR_MY", { TO_LOWER_CASE: t.n.toLowerCase() })),
                    jCard({
                      tag: FL_I18N.L("SMUGGLING_VEHICLES_GEAR_3"),
                      iconSrc: t.ico,
                      title: FL_I18N.L("COUNTERFEIT_PURCHASED"),
                      lead: FL_I18N.L("SMUGGLING_THE_IS_YOURS", { TO_LOWER_CASE: t.n.toLowerCase(), VALUE: r ? " Next year's jobs will be sized for it." : "" }),
                      ok: D,
                    });
                },
              ],
            ],
      }),
      ev
        .querySelector(".jcw h4")
        .insertAdjacentHTML("afterend", `<div class="cf-spr"><img src="${t.ico}" alt=""></div>`);
  }
  function W() {
    const t = a(),
      s = c[t.tier + 1];
    jCard({
      tag: FL_I18N.L("SMUGGLING_FIND_A_SUPPLIER"),
      iconSrc: e("1f91d"),
      title: s.n,
      close: H,
      lead: FL_I18N.L("SMUGGLING_ASKING_AROUND_FOR_A_COSTS", { TO_LOWER_CASE: s.n.toLowerCase(), O: o(s.cost), JOIN: i
        .filter((e) => e.tier === t.tier + 1)
        .map((e) => e.n.toLowerCase())
        .join(" and ") }),
      choices: [
        [
          FL_I18N.L("SMUGGLING_ASK_AROUND", { O: o(s.cost) }),
          () =>
            state.money < s.cost
              ? N(FL_I18N.L("COUNTERFEIT_NOT_ENOUGH_MONEY"), FL_I18N.L("SMUGGLING_YOU_NEED_TO_START_ASKING", { O: o(s.cost) }), e("1f4b8"))
              : ((state.money -= s.cost),
                renderStats(),
                chance(0.1)
                  ? (C(15),
                    say(FL_I18N.L("SMUGGLING_SOMEONE_I_ASKED_ABOUT_SMUGGLING")),
                    N(
                      FL_I18N.L("MAFIA_INFORMANT"),
                      FL_I18N.L("SMUGGLING_ONE_OF_THE_PEOPLE_YOU"),
                      e("1f46e"),
                    ))
                  : chance(s.find)
                    ? (t.tier++,
                      say(FL_I18N.L("SMUGGLING_I_GOT_CONNECTED_WITH_A", { TO_LOWER_CASE: s.n.toLowerCase() })),
                      void N(
                        FL_I18N.L("SMUGGLING_NEW_SUPPLIER"),
                        FL_I18N.L("SMUGGLING_YOU_RE_IN_WITH_A", { TO_LOWER_CASE: s.n.toLowerCase(), JOIN: i
                          .filter((e) => e.tier === t.tier)
                          .map((e) => e.n.toLowerCase())
                          .join(" and ") }),
                        e("1f91d"),
                      ))
                    : N(
                        FL_I18N.L("COUNTERFEIT_NO_LUCK"),
                        FL_I18N.L("SMUGGLING_NOBODY_WOULD_INTRODUCE_YOU_TO", { TO_LOWER_CASE: s.n.toLowerCase() }),
                        e("1f91d"),
                      )),
        ],
      ],
    });
  }
  function J() {
    jCard({
      tag: FL_I18N.L("CRIME_AND_SMUGGLING"),
      iconSrc: e("1f4b5"),
      title: FL_I18N.L("SMUGGLING_BRIBE_A_CUSTOMS_OFFICER_2"),
      close: H,
      lead: FL_I18N.L("SMUGGLING_FOR_AN_OFFICER_AT_THE", { O: o(b) }),
      choices: [
        [
          FL_I18N.L("SMUGGLING_PAY", { O: o(b) }),
          () => {
            if (state.money < b) return N(FL_I18N.L("COUNTERFEIT_NOT_ENOUGH_MONEY"), FL_I18N.L("SMUGGLING_THE_OFFICER_WANTS", { O: o(b) }), e("1f4b8"));
            (state.money -= b), renderStats();
            const t = a();
            if (chance(0.08))
              return (
                C(25),
                say(FL_I18N.L("SMUGGLING_THE_CUSTOMS_OFFICER_I_TRIED")),
                N(
                  FL_I18N.L("WAR_AND_REPORTED"),
                  FL_I18N.L("SMUGGLING_THE_OFFICER_TOOK_YOUR_MONEY"),
                  e("1f46e"),
                )
              );
            (t.bribed = state.age),
              s("coins-change.mp3", 0.6),
              say(FL_I18N.L("SMUGGLING_I_BRIBED_A_CUSTOMS_OFFICER")),
              N(
                FL_I18N.L("WAR_AND_DEAL"),
                FL_I18N.L("SMUGGLING_THE_OFFICER_POCKETS_THE_ENVELOPE"),
                e("1f4b5"),
              );
          },
        ],
      ],
    });
  }
  function K() {
    const t = a();
    (t.lowYear = state.age),
      (t.heat = Math.max(0, t.heat - rint(10, 20))),
      say(FL_I18N.L("SMUGGLING_I_DECIDED_TO_LAY_LOW")),
      N(
        FL_I18N.L("COUNTERFEIT_LAYING_LOW"),
        FL_I18N.L("SMUGGLING_YOU_TURN_DOWN_EVERY_JOB"),
        e("1f576-fe0f"),
      );
  }
  function _() {
    jCard({
      tag: FL_I18N.L("CRIME_AND_SMUGGLING"),
      iconSrc: "jobev/flag-white.png",
      title: FL_I18N.L("COUNTERFEIT_GIVE_UP"),
      close: H,
      lead: FL_I18N.L("SMUGGLING_YOU_LL_SELL_OFF_YOUR"),
      choices: [
        [
          FL_I18N.L("MILEV_GENERAL_SHUT_IT_DOWN"),
          () => {
            const e = a().heat;
            (state.smuggling = null),
              (a().heat = e),
              say(FL_I18N.L("SMUGGLING_I_GOT_OUT_OF_THE")),
              screen.classList.remove("open"),
              notice(FL_I18N.L("COUNTERFEIT_OUT_OF_THE_GAME"), FL_I18N.L("SMUGGLING_YOU_BURN_THE_CONTACTS_LIST"), null, !0);
          },
        ],
        [FL_I18N.L("SOCIAL_ACCOUNTS_NEVER_MIND"), H],
      ],
    });
  }
  function X() {
    const e = P.filter((e) => e !== a().alias)
      .sort(() => Math.random() - 0.5)
      .slice(0, 4);
    jCard({
      tag: FL_I18N.L("CRIME_AND_SMUGGLING"),
      iconSrc: "jobev/disguise-mask.png",
      title: FL_I18N.L("COUNTERFEIT_RENAME"),
      close: H,
      lead: FL_I18N.L("SMUGGLING_WHAT_SHOULD_THE_DOCKS_CALL"),
      choices: e.map((e) => [
        e,
        () => {
          (a().alias = e), H();
        },
      ]),
    });
  }
  document.head.insertAdjacentHTML(
    "beforeend",
    "<style>\n    .sm-map{position:relative;height:46px;margin:14px 22px 4px}\n    .sm-track{position:absolute;left:0;right:0;top:30px;height:4px;border-radius:2px;background:repeating-linear-gradient(90deg,#9aa5b4 0 8px,transparent 8px 14px)}\n    .sm-dot{position:absolute;top:26px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:#2fa03b;border:2px solid #fff;box-shadow:0 0 0 1px #0002}\n    .sm-dot.cp{background:#b3261e}\n    .sm-veh{position:absolute;top:0;left:0;width:30px;height:30px;margin-left:-15px;transition:left 1.2s ease-in-out;filter:drop-shadow(0 2px 2px #0004);object-fit:contain}\n    .sm-veh.flip{transform:scaleX(-1)}\n    .sm-money{color:#2fa03b;font-weight:800;font-size:inherit;display:inline}\n    .sm-line{display:block}\n  </style>",
  ),
    document.getElementById("ageBtn").addEventListener("click", () => {
      const t = state.smuggling;
      if (!t || state.dead) return;
      if (((t.jobs = null), state.prison)) return;
      const o = t.lowYear === state.age - 1;
      (t.heat = Math.max(0, t.heat - rint(o ? 15 : 6, o ? 30 : 12))),
        t.heat < 60 ||
          !chance((t.heat - 50) / 120) ||
          setTimeout(() => {
            (t.heat = 30),
              say(FL_I18N.L("SMUGGLING_FEDERAL_AGENTS_ARRESTED_ME_AFTER")),
              s("siren.mp3", 0.35),
              crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS")),
              jCard({
                tag: FL_I18N.L("CRIME_AND_SMUGGLING"),
                iconSrc: e("1f46e"),
                title: FL_I18N.L("SMUGGLING_FEDERAL_INVESTIGATION"),
                lead: FL_I18N.L("SMUGGLING_MONTHS_OF_WIRETAPS_AND_SURVEILLANCE"),
                choices: [
                  [
                    FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"),
                    () => {
                      screen.classList.remove("open"), busted(t.worst || "smuggling");
                    },
                  ],
                ],
              });
          }, 900);
    }),
    (window.SMUGGLING = {
      open: function () {
        return state.age < 16
          ? notice(FL_I18N.L("CRIME_AND_SMUGGLING"), FL_I18N.L("SMUGGLING_YOU_RE_TOO_YOUNG_TO"), null, !0)
          : a().alias
            ? void F()
            : (function () {
                const e = P.slice()
                  .sort(() => Math.random() - 0.5)
                  .slice(0, 3);
                jCard({
                  tag: FL_I18N.L("SETUP_AND_CRIME"),
                  iconSrc: t,
                  title: FL_I18N.L("CRIME_AND_SMUGGLING"),
                  close: !0,
                  lead: `${FL_I18N.L("SMUGGLING_BUYERS_ACROSS_THE_BORDER_PAY")}<br><br>${FL_I18N.L("SMUGGLING_PICK_THE_NAME_YOU_LL")}`,
                  choices: e.map((e) => [
                    e,
                    () => {
                      (a().alias = e), say(FL_I18N.L("SMUGGLING_I_GOT_INTO_SMUGGLING_PEOPLE", { E: e })), F();
                    },
                  ]),
                });
              })();
      },
    });
})();
