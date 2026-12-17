/* [mod] Special Life: Illegal Street Racer, Judge y Artist para NaBlooLife.
 *
 * Se carga desde modloader.js y se engancha a Occupation -> Special Careers.
 * No modifica game.html: usa state (JSON por vida), jCard/notice y los coches
 * que el jugador ya compró. Las obras de arte se guardan en localStorage.
 */
(() => {
  "use strict";

  if (window.FL_SPECIAL_LIFE || window.__FL_SPECIAL_LOADING) return;
  window.__FL_SPECIAL_LOADING = true;

  const ICON = {
    race: "emoji/1f3ce-fe0f.png",
    judge: "emoji/2696-fe0f.png",
    art: "emoji/1f3a8.png",
    car: "emoji/1f697.png",
    heat: "emoji/1f46e.png",
    money: "emoji/1f4b0.png",
    gavel: "emoji/1f528.png",
    paint: "emoji/1f58d-fe0f.png",
  };
  const ART_KEY = "fl-art-gallery-v1";
  const rnd = Math.random;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const esc = (s) =>
    String(s ?? "").replace(/[&<>\"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '\"': "&quot;", "'": "&#39;" })[c]);
  const ip = (n) => Math.round(n * (typeof window.inflFx === "function" ? window.inflFx() : 1));
  const money = (n) =>
    typeof usd === "function" ? usd(Math.round(n)) : "$" + Math.round(n).toLocaleString("en-US");
  const back = (fn) => (typeof fn === "function" ? fn : () => window.openSpecialCareers());
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const backIcon = () => (typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;");
  const row = (id, icon, title, sub, dis, tail) =>
    `<div class="row${dis ? " dis" : ""}" id="${id}"><img src="${icon}" alt=""><div class="t"><b>${esc(title)}</b><span>${esc(sub)}</span></div>${dis ? "" : tail === undefined ? chev() : tail}</div>`;
  const section = (t) => `<div class="sec">${esc(t)}</div>`;
  const tap = (id, fn) => {
    const el = document.getElementById(id);
    if (el && !el.classList.contains("dis"))
      el.onclick = () => {
        if (typeof play === "function") play("choice");
        fn();
      };
  };
  const openScreen = (title, fn) => {
    if (typeof screen === "undefined" || typeof sList === "undefined" || typeof sTitle === "undefined") return false;
    if (state.prison) {
      if (typeof notice === "function") notice(L("CRIME_AND_NOT_AVAILABLE"), L("VAMPIRE_YOU_CAN_T_DO_THAT"), null, true);
      return false;
    }
    screen.classList.add("open");
    sTitle.textContent = String(title).toUpperCase();
    sSub.style.display = "none";
    sBack.innerHTML = backIcon();
    sBack.onclick = back(fn);
    sList.scrollTop = 0;
    return true;
  };
  const setJob = (job) => {
    state.job = {
      ...(job || {}),
      kind: "special",
      yrs: Number(state.job && state.job.yrs) || 0,
      perf: Number(job && job.perf) || 50,
    };
    if (typeof renderStats === "function") renderStats();
  };
  const clearJob = (flag) => {
    if (state.job && state.job[flag]) state.job = null;
    if (typeof renderStats === "function") renderStats();
  };

  // ------------------------------------------------------------------ coches
  const carName = (c) => `${c.make || ""} ${c.model || ""}`.trim() || L("SPECIAL_LIFE_UNKNOWN_CAR");
  const carImg = (c) =>
    c && c.sprite ? `cars/${c.sprite}.png` : `cars/${(c && c.type) || "coupe"}-${(c && c.color) || "black"}.png`;
  const carValue = (c) => Math.max(0, Number(c.price) || Number(c.base) || 0);
  const carScore = (c) => {
    if (!c) return 0;
    const v = carValue(c);
    const cond = Number(c.cond);
    return clamp(
      0.12 +
        Math.min(0.58, v / 4500000) +
        (Number.isFinite(cond) ? cond / 420 : 0.2) +
        (/exotic|super|hyper/i.test(String(c.cls || "")) ? 0.14 : 0),
      0.08,
      0.96,
    );
  };

  const EXOTICS = [
    { make: FL_I18N.L("SPIRITS_AND_APEX"), model: FL_I18N.L("SPECIAL_LIFE_PREDATOR"), type: "coupe", color: "black", price: 1450000, sprite: "lux-valkor-tempest", cls: FL_I18N.L("PETS_PLUS_EXOTIC") },
    { make: FL_I18N.L("SPECIAL_LIFE_NIGHTFALL"), model: "GT", type: "coupe", color: "black", price: 2100000, sprite: "lux-corsaire-nocturne-oro", cls: FL_I18N.L("PETS_PLUS_EXOTIC") },
    { make: FL_I18N.L("FAMILY_TREE_VELVET"), model: FL_I18N.L("MARKET_HORSES_THUNDER"), type: "coupe", color: "red", price: 2850000, sprite: "lux-ventura-scorpione", cls: FL_I18N.L("PETS_PLUS_EXOTIC") },
    { make: FL_I18N.L("SPECIAL_LIFE_ASTER"), model: FL_I18N.L("MARKET_HORSES_COMET"), type: "coupe", color: "blue", price: 980000, sprite: "lux-aeris-zephyr", cls: FL_I18N.L("PETS_PLUS_EXOTIC") },
    { make: FL_I18N.L("SPECIAL_LIFE_ONYX"), model: FL_I18N.L("SPECIAL_LIFE_WRAITH"), type: "coupe", color: "purple", price: 3300000, sprite: "lux-valkor-eclipse", cls: FL_I18N.L("PETS_PLUS_EXOTIC") },
    { make: FL_I18N.L("SPECIAL_LIFE_SOLARIS"), model: FL_I18N.L("SPECIAL_LIFE_FULMINE"), type: "coupe", color: "orange", price: 1750000, sprite: "lux-ventura-fulmine", cls: FL_I18N.L("PETS_PLUS_EXOTIC") },
  ];

  // ------------------------------------------------------------------ racing
  const RANKS = [
    { n: L("SPECIAL_LIFE_STREET_ROOKIE"), pay: 0, wins: 0 },
    { n: L("SPECIAL_LIFE_MIDNIGHT_RACER"), pay: 8000, wins: 3 },
    { n: L("SPECIAL_LIFE_HIGHWAY_MENACE"), pay: 24000, wins: 8 },
    { n: L("SPECIAL_LIFE_NATIONAL_OUTLAW"), pay: 65000, wins: 15 },
    { n: L("SPECIAL_LIFE_ROAD_LEGEND"), pay: 150000, wins: 25 },
  ];
  const R = () => {
    const r = (state.racing ||= {
      active: false,
      rank: 0,
      heat: 0,
      rep: 0,
      wins: 0,
      losses: 0,
      earned: 0,
      raceYear: -1,
      layYear: -1,
      auctionYear: -1,
      auction: [],
      car: null,
      national: false,
      caught: 0,
      lastAge: -1,
    });
    if (!Array.isArray(r.auction)) r.auction = [];
    return r;
  };
  const racingCar = () => {
    const r = R();
    const cars = state.cars || [];
    return Number.isInteger(r.car) && cars[r.car] ? cars[r.car] : null;
  };
  const policeChance = (r = R()) => clamp(0.09 + r.heat / 125 + (r.national ? 0.22 : 0) + (r.rank >= 3 ? 0.05 : 0), 0.09, 0.9);
  const raceSub = () => {
    const r = R();
    if (!r.active) return L("SPECIAL_LIFE_RACE_BOUGHT_CARS_ON_THE");
    return FL_I18N.L("SPECIAL_LIFE_HEAT", { N: RANKS[r.rank].n, HEAT: r.heat, L: r.national ? FL_I18N.L("SPECIAL_LIFE_WANTED_NATIONWIDE_2") : "" });
  };

  function openRacing() {
    if (state.age < 18)
      return typeof notice === "function" && notice(L("JOBS_AND_TOO_YOUNG_2"), L("SPECIAL_LIFE_YOU_MUST_BE_18_TO"), null, true);
    const r = R();
    if (!r.active) return racingIntro();
    if (!openScreen(L("CAREER_DOCK_ILLEGAL_STREET_RACER"), openSpecialCareers)) return;
    const car = racingCar();
    const canRace = r.raceYear !== state.age;
    const canLay = r.layYear !== state.age;
    sList.innerHTML =
      section(FL_I18N.L("JOBS_AND_CAREER_2")) +
      row("rcStat", ICON.race, RANKS[r.rank].n, L("SPECIAL_LIFE_WINS_LOSSES_REP", { WINS: r.wins, LOSSES: r.losses, REP: r.rep }), true, "") +
      row("rcHeat", ICON.heat, r.national ? L("SPECIAL_LIFE_WANTED_NATIONWIDE") : L("ARMS_EVENTS_POLICE_HEAT"), L("SPECIAL_LIFE_HEAT_POLICE_RISK_A_YEAR", { HEAT: r.heat, ROUND: Math.round(policeChance(r) * 100) }), true, "") +
      section(L("TIMBER_METALS_THIS_YEAR")) +
      row("rcRace", ICON.race, canRace ? FL_I18N.L("KID_EVENTS_RACE") : L("SPECIAL_LIFE_ALREADY_RACED_THIS_YEAR"), canRace ? L("SPECIAL_LIFE_TAKE_A_CAR_TO_THE") : L("SPECIAL_LIFE_COME_BACK_NEXT_YEAR"), !canRace) +
      row("rcCar", car ? carImg(car) : ICON.car, car ? carName(car) : L("DRIFT_CHOOSE_A_CAR"), car ? L("SPECIAL_LIFE_CONDITION_CLASS", { ROUND: Math.round(car.cond), CLS: car.cls || FL_I18N.L("SPEND_EVENTS_STREET") }) : L("SPECIAL_LIFE_YOU_NEED_A_CAR_FOR"), false) +
      row("rcAuction", ICON.money, L("SPECIAL_LIFE_UNDERGROUND_AUCTION"), L("SPECIAL_LIFE_EXOTIC_CARS_THAT_NEVER_TOUCH"), false) +
      row("rcLay", ICON.heat, canLay ? L("COUNTERFEIT_LAY_LOW") : L("SPECIAL_LIFE_ALREADY_LAID_LOW"), canLay ? L("SPECIAL_LIFE_COOL_THE_HEAT_DOWN") : L("SPECIAL_LIFE_COME_BACK_NEXT_YEAR"), !canLay) +
      section(FL_I18N.L("KID_EVENTS_DANGER")) +
      row("rcQuit", ICON.heat, L("SPECIAL_LIFE_LEAVE_THE_CIRCUIT"), L("SPECIAL_LIFE_WALK_AWAY_FROM_THE_RACING"), false, "");
    tap("rcRace", raceEvent);
    tap("rcCar", chooseRaceCar);
    tap("rcAuction", openAuction);
    tap("rcLay", layLow);
    tap("rcQuit", quitRacing);
  }

  function racingIntro() {
    if (!openScreen(L("CAREER_DOCK_ILLEGAL_STREET_RACER"), openSpecialCareers)) return;
    const r = R();
    const cars = state.cars || [];
    sList.innerHTML =
      `<div class="row"><img src="${ICON.race}" alt=""><div class="t"><b>${FL_I18N.L("CAREER_DOCK_ILLEGAL_STREET_RACER")}</b><span>${FL_I18N.L("SPECIAL_LIFE_RUN_THE_UNDERGROUND_CIRCUIT_THE")}</span></div></div>` +
      `<div class="sec">${FL_I18N.L("SPECIAL_LIFE_WHAT_YOU_NEED")}</div>` +
      row("rcStart", ICON.car, cars.length ? L("SPECIAL_LIFE_START_RACING") : L("SPECIAL_LIFE_FIND_A_CAR_FIRST"), cars.length ? L("JDMMODS_CAR_IN_YOUR_GARAGE", { LENGTH: cars.length, VALUE: cars.length === 1 ? "" : "s" }) : L("SPECIAL_LIFE_BUY_A_CAR_OR_VISIT"), !cars.length) +
      row("rcAuctionIntro", ICON.money, L("SPECIAL_LIFE_UNDERGROUND_AUCTION"), L("SPECIAL_LIFE_EXOTIC_CARS_NO_PAPERWORK_NO"), false) +
      `<div class="sec">${FL_I18N.L("SPECIAL_LIFE_THE_RULES")}</div><div class="row"><img src="${ICON.heat}" alt=""><div class="t"><b>${FL_I18N.L("SPECIAL_LIFE_HEAT_IS_EVERYTHING")}</b><span>${FL_I18N.L("SPECIAL_LIFE_WIN_CRASH_AND_RUN_FROM")}</span></div></div>`;
    tap("rcStart", startRacing);
    tap("rcAuctionIntro", openAuction);
    if (r.active) openRacing();
  }

  function startRacing() {
    if (window.FL_CAREERS && !window.FL_CAREERS.canStart(L("CAREER_DOCK_ILLEGAL_STREET_RACER"))) return;
    const r = R();
    if (!(state.cars || []).length)
      return typeof notice === "function" && notice(L("CRIME_EXTRA_NO_CAR"), L("SPECIAL_LIFE_YOU_NEED_A_CAR_BEFORE"), openAuction, true);
    r.active = true;
    r.lastAge = state.age;
    if (!Number.isInteger(r.car) || !state.cars[r.car]) r.car = 0;
    setJob({ t: RANKS[r.rank].n, c: FL_I18N.L("DRIFT_MOTORSPORT"), emp: L("SPECIAL_LIFE_UNDERGROUND_CIRCUIT"), pay: ip(RANKS[r.rank].pay), icon: ICON.race, racing: true, perf: clamp(40 + r.rep / 4, 0, 100) });
    if (typeof say === "function") say(L("SPECIAL_LIFE_I_JOINED_THE_ILLEGAL_STREET"));
    openRacing();
  }

  function chooseRaceCar() {
    if (!openScreen(L("SPECIAL_LIFE_CHOOSE_A_CAR"), openRacing)) return;
    const cars = state.cars || [];
    if (!cars.length) {
      sList.innerHTML = section(FL_I18N.L("HOUSING_CARS_GARAGE")) + row("rcAuctionEmpty", ICON.money, L("SPECIAL_LIFE_NO_CARS"), L("SPECIAL_LIFE_THE_UNDERGROUND_AUCTION_HAS_EXOTICS"), false);
      tap("rcAuctionEmpty", openAuction);
      return;
    }
    sList.innerHTML =
      section(L("SPECIAL_LIFE_YOUR_GARAGE")) +
      cars
        .map(
          (c, i) =>
            `<div class="row" data-rcar="${i}"><img src="${carImg(c)}" alt=""><div class="t"><b>${esc(carName(c))}</b><span>${esc(c.cls || FL_I18N.L("SPEND_EVENTS_STREET"))} · ${money(carValue(c))}${c.stolen ? " · Stolen" : ""}</span></div>${chev()}</div>`,
        )
        .join("");
    sList.querySelectorAll("[data-rcar]").forEach((el) => {
      el.onclick = () => {
        if (typeof play === "function") play("choice");
        R().car = Number(el.dataset.rcar);
        openRacing();
      };
    });
  }

  function raceEvent() {
    const r = R();
    const c = racingCar();
    if (!c) return typeof notice === "function" && notice(L("CRIME_EXTRA_NO_CAR"), L("SPECIAL_LIFE_CHOOSE_A_CAR_FROM_YOUR"), chooseRaceCar, true);
    if (r.raceYear === state.age) return;
    r.raceYear = state.age;
    const chanceToWin = clamp(0.2 + carScore(c) * 0.55 + r.rank * 0.035 + r.rep / 900, 0.15, 0.88);
    const win = rnd() < chanceToWin;
    const purse = Math.round(ri(1800, 9000) * (1 + r.rank * 0.75) * (0.7 + carValue(c) / 900000));
    if (win) {
      r.wins++;
      r.rep = clamp(r.rep + ri(7, 14), 0, 999);
      r.heat = clamp(r.heat + ri(5, 11), 0, 100);
      r.earned += purse;
      state.money += purse;
      if (typeof renderStats === "function") renderStats();
      if (typeof say === "function") say(L("SPECIAL_LIFE_I_WON_AN_ILLEGAL_STREET", { CAR_NAME: carName(c), MONEY: money(purse) }));
      if (typeof notice === "function")
        notice(FL_I18N.L("LIFE_AND_WINNER"), `${FL_I18N.L("SPECIAL_LIFE_YOU_TOOK_THE_MONEY_AND", { MONEY: money(purse) })}<br><br>${FL_I18N.L("SPECIAL_LIFE_HEAT_IS_NOW", { HEAT: r.heat })}`, maybePolice, true);
    } else {
      r.losses++;
      r.heat = clamp(r.heat + ri(3, 8), 0, 100);
      c.cond = clamp((Number(c.cond) || 100) - ri(8, 24), 1, 100);
      if (typeof say === "function") say(L("SPECIAL_LIFE_I_LOST_AN_ILLEGAL_STREET", { CAR_NAME: carName(c) }));
      if (typeof notice === "function")
        notice(L("SPECIAL_LIFE_LOST_THE_RUN"), `${FL_I18N.L("SPECIAL_LIFE_YOU_FINISHED_BEHIND_THE_PACK")}<br><br>${FL_I18N.L("SPECIAL_LIFE_HEAT_IS_NOW", { HEAT: r.heat })}`, maybePolice, true);
    }
    updateRacingRank(true);
  }

  function updateRacingRank(show) {
    const r = R();
    let next = r.rank;
    while (next + 1 < RANKS.length && r.wins >= RANKS[next + 1].wins) next++;
    if (next !== r.rank) {
      r.rank = next;
      if (state.job && state.job.racing) {
        state.job.t = RANKS[next].n;
        state.job.pay = ip(RANKS[next].pay);
      }
      if (show && typeof notice === "function")
        notice(FL_I18N.L("SPECIAL_LIFE_PROMOTED"), L("SPECIAL_LIFE_YOU_ARE_NOW_A", { N: RANKS[next].n }), null, true);
    }
    r.national = r.heat >= 65 || r.wins >= 12 || r.rep >= 90;
    if (state.job && state.job.racing) state.job.perf = clamp(40 + r.rep / 4, 0, 100);
  }

  function layLow() {
    const r = R();
    if (r.layYear === state.age) return;
    r.layYear = state.age;
    const before = r.heat;
    r.heat = clamp(r.heat - ri(18, 34), 0, 100);
    updateRacingRank(false);
    if (typeof notice === "function")
      notice(L("CRIME_AND_LAYING_LOW"), L("SPECIAL_LIFE_YOU_KEPT_THE_CAR_IN", { BEFORE: before, HEAT: r.heat }), openRacing, true);
  }

  function quitRacing() {
    const r = R();
    r.active = false;
    clearJob("racing");
    if (typeof say === "function") say(L("SPECIAL_LIFE_I_WALKED_AWAY_FROM_ILLEGAL"));
    openSpecialCareers();
  }

  function maybePolice() {
    const r = R();
    if (!r.active || state.dead || state.prison) return;
    if (rnd() >= policeChance(r)) return;
    setTimeout(policeStop, 350);
  }

  function policeStop() {
    const r = R();
    if (!r.active || state.dead || state.prison) return;
    const c = racingCar();
    const heat = r.heat;
    if (typeof jCard !== "function") return;
    jCard({
      tag: L("CRIME_AND_STREET_RACING"),
      iconSrc: ICON.heat,
      title: heat >= 65 ? L("SPECIAL_LIFE_NATIONAL_ROADBLOCK") : L("SPECIAL_LIFE_POLICE_ROADBLOCK"),
      lead: L("SPECIAL_LIFE_A_LINE_OF_CRUISERS_CUTS", { VALUE: heat >= 65 ? L("SPECIAL_LIFE_YOUR_FACE_IS_ON_EVERY") : L("SPECIAL_LIFE_THEY_ARE_LOOKING_FOR_A") }),
      rows: [
        [FL_I18N.L("ARTTHEFT_HEAT"), `${heat}%`],
        [FL_I18N.L("SPEND_EVENTS_CAR"), c ? carName(c) : L("CRIME_AND_ON_FOOT")],
        [FL_I18N.L("INVEST_RISK"), L("SPECIAL_LIFE_THIS_YEAR", { ROUND: Math.round(policeChance(r) * 100) })],
      ],
      choices: [
        [
          L("MILEV_DELTA_FLOOR_IT"),
          () => {
            const chance = clamp(0.3 + carScore(c) * 0.55, 0.25, 0.9);
            if (rnd() < chance) {
              r.heat = clamp(r.heat + 14, 0, 100);
              updateRacingRank(false);
              if (typeof notice === "function") notice(FL_I18N.L("SOCIAL_ACCOUNTS_GONE"), L("SPECIAL_LIFE_YOU_LOST_THEM_BETWEEN_THE"), openRacing, true);
            } else {
              r.caught++;
              screen.classList.remove("open");
              if (typeof say === "function") say(L("SPECIAL_LIFE_THE_POLICE_CAUGHT_ME_STREET"));
              setTimeout(() => typeof arrest === "function" && arrest(L("SPECIAL_LIFE_ILLEGAL_STREET_RACING"), [1, 4]), 80);
            }
          },
        ],
        [
          L("DRIFT_TRACK_PULL_OVER"),
          () => {
            const fine = Math.min(75000, 900 + heat * 260 + r.rank * 1800);
            state.money = Math.max(0, state.money - fine);
            r.heat = clamp(r.heat - 26, 0, 100);
            updateRacingRank(false);
            if (typeof renderStats === "function") renderStats();
            if (typeof notice === "function")
              notice(FL_I18N.L("SPECIAL_LIFE_IMPOUNDED"), `${FL_I18N.L("SPECIAL_LIFE_YOU_PAID_IN_FINES_AND", { MONEY: money(fine) })}<br><br>${FL_I18N.L("SPECIAL_LIFE_HEAT_2", { HEAT: r.heat })}`, openRacing, true);
          },
        ],
        [
          L("SPECIAL_LIFE_BRIBE_THE_COP"),
          () => {
            const bribe = 3500 * (r.rank + 1);
            if (state.money < bribe)
              return typeof notice === "function" && notice(L("MONEY_AND_NO_CASH"), L("SPECIAL_LIFE_YOU_NEED_FOR_THAT_BRIBE", { MONEY: money(bribe) }), null, true);
            state.money -= bribe;
            if (rnd() < clamp(0.62 - r.heat / 500, 0.2, 0.75)) {
              r.heat = clamp(r.heat - 22, 0, 100);
              updateRacingRank(false);
              if (typeof renderStats === "function") renderStats();
              if (typeof notice === "function") notice(FL_I18N.L("ACCOUNT_SECURITY_PAID"), `${FL_I18N.L("SPECIAL_LIFE_THE_ENVELOPE_DISAPPEARED_SO_DID")}<br><br>${FL_I18N.L("SPECIAL_LIFE_YOU_PAID", { MONEY: money(bribe) })}`, openRacing, true);
            } else {
              if (typeof say === "function") say(L("SPECIAL_LIFE_I_TRIED_TO_BRIBE_A"));
              screen.classList.remove("open");
              setTimeout(() => typeof arrest === "function" && arrest(L("SPECIAL_LIFE_BRIBERY_AND_ILLEGAL_STREET_RACING"), [2, 6]), 80);
            }
          },
        ],
        [
          FL_I18N.L("TIMBER_METALS_SURRENDER"),
          () => {
            screen.classList.remove("open");
            if (typeof say === "function") say(L("SPECIAL_LIFE_I_SURRENDERED_AT_A_POLICE"));
            setTimeout(() => typeof arrest === "function" && arrest(L("SPECIAL_LIFE_ILLEGAL_STREET_RACING"), [1, 3]), 80);
          },
        ],
      ],
    });
  }

  function auctionStock() {
    const r = R();
    if (r.auctionYear !== state.age || !r.auction.length) {
      r.auction = [...EXOTICS].sort(() => rnd() - 0.5).slice(0, 3);
      r.auctionYear = state.age;
    }
    return r.auction;
  }

  function openAuction() {
    if (state.age < 18) return typeof notice === "function" && notice(L("JOBS_AND_TOO_YOUNG_2"), L("SPECIAL_LIFE_THE_AUCTION_DOESN_T_SELL"), null, true);
    if (!openScreen(L("SPECIAL_LIFE_UNDERGROUND_AUCTION_2"), R().active ? openRacing : racingIntro)) return;
    const stock = auctionStock();
    sList.innerHTML =
      section(L("SPECIAL_LIFE_NO_PAPERWORK")) +
      `<div class="row"><img src="${ICON.money}" alt=""><div class="t"><b>${FL_I18N.L("SPECIAL_LIFE_EXOTICS_ONLY")}</b><span>${FL_I18N.L("SPECIAL_LIFE_THESE_CARS_ARE_NOT_SOLD")}</span></div></div>` +
      section(L("SPECIAL_LIFE_ON_THE_BLOCK")) +
      stock
        .map(
          (c, i) =>
            `<div class="row" data-exotic="${i}"><img src="${carImg(c)}" alt=""><div class="t"><b>${esc(carName(c))}</b><span>${money(c.price)} · ${esc(c.cls)}</span></div>${chev()}</div>`,
        )
        .join("");
    sList.querySelectorAll("[data-exotic]").forEach((el) => {
      el.onclick = () => {
        const c = stock[Number(el.dataset.exotic)];
        buyExotic(c);
      };
    });
  }

  function buyExotic(def) {
    if (!def) return;
    if (state.money < def.price)
      return typeof notice === "function" && notice(L("JOBS_AND_NOT_ENOUGH"), L("SPECIAL_LIFE_YOU_NEED_FOR_THE", { MONEY: money(def.price), CAR_NAME: carName(def) }), null, true);
    state.money -= def.price;
    const car = {
      ...def,
      base: def.price,
      price: def.price,
      age: 0,
      cond: 100,
      expense: Math.max(25, Math.round(def.price * 0.00002)),
      isNew: true,
      racing: true,
    };
    (state.cars ||= []).push(car);
    R().car = state.cars.length - 1;
    if (typeof renderStats === "function") renderStats();
    if (typeof say === "function") say(L("SPECIAL_LIFE_I_BOUGHT_A_AT_AN", { CAR_NAME: carName(car) }));
    if (typeof notice === "function")
      notice(L("SPECIAL_LIFE_KEYS_IN_HAND"), L("SPECIAL_LIFE_THE_IS_YOURS_IT_WILL", { CAR_NAME: carName(car) }), R().active ? openRacing : racingIntro, true);
  }

  // ------------------------------------------------------------------ judge
  const JUDGE_RANKS = [
    { n: L("SPECIAL_LIFE_MUNICIPAL_JUDGE"), pay: 90000, cases: 0 },
    { n: L("SPECIAL_LIFE_STATE_JUDGE"), pay: 145000, cases: 5 },
    { n: L("SPECIAL_LIFE_FEDERAL_JUDGE"), pay: 225000, cases: 15 },
    { n: L("SPECIAL_LIFE_SUPREME_COURT_JUSTICE"), pay: 320000, cases: 30 },
  ];
  const CHARGES = [L("CRIME_AND_ARMED_ROBBERY"), "fraud", "murder", L("CRIME_AND_DRUG_TRAFFICKING"), "assault", "embezzlement", "kidnapping", "arson"];
  const FIRST = [FL_I18N.L("SIM_SWAPPING_MARCUS"), FL_I18N.L("MAFIA_ELENA"), FL_I18N.L("SPECIAL_LIFE_DARIUS"), FL_I18N.L("MAFIA_SOFIA"), FL_I18N.L("GANG_VICTOR"), FL_I18N.L("LAW_CAREER_AMARA"), FL_I18N.L("LAWYERS_JULIAN"), FL_I18N.L("MAFIA_NADIA"), FL_I18N.L("22B_NIGHTLIFE_FELIX"), FL_I18N.L("MAFIA_ROSA")];
  const LAST = [FL_I18N.L("SALON_SURGERY_VALE"), FL_I18N.L("GANG_ORTIZ"), FL_I18N.L("SIM_SWAPPING_BENNETT"), FL_I18N.L("LAW_CAREER_KAUR"), FL_I18N.L("DIRECTOR_DATA_MERCER"), FL_I18N.L("CHURCH_REYES"), FL_I18N.L("HEALTH_AND_SATO"), FL_I18N.L("LANDLORD_NOVAK"), FL_I18N.L("CHURCH_BISHOP"), FL_I18N.L("CHURCH_SILVA")];
  const EVIDENCE = [
    { k: "video", n: L("SPECIAL_LIFE_SECURITY_VIDEO"), icon: "emoji/1f3a5.png" },
    { k: "text", n: L("SPECIAL_LIFE_PHONE_MESSAGES"), icon: "emoji/1f4ac.png" },
    { k: "news", n: L("SPECIAL_LIFE_NEWS_REPORTS"), icon: "emoji/1f4f0.png" },
    { k: "witness", n: L("SPECIAL_LIFE_WITNESS_STATEMENT"), icon: "emoji/1f9d1.png" },
  ];
  const J = () => {
    const j = (state.judge ||= {
      active: false,
      rank: 0,
      approval: 60,
      corruption: 0,
      cases: 0,
      correct: 0,
      wrong: 0,
      bribes: 0,
      earned: 0,
      caseYear: -1,
      case: null,
      lastAge: -1,
    });
    if (!j.case || typeof j.case !== "object") j.case = null;
    return j;
  };

  function newCase() {
    const j = J();
    const guilty = rnd() < 0.55;
    const evidence = EVIDENCE.map((e, i) => ({
      ...e,
      found: false,
      lean: clamp((guilty ? 1 : -1) * ri(0, 2) + ri(-1, 1) + (i === 0 && guilty ? 1 : 0), -3, 3),
    }));
    j.case = {
      first: pick(FIRST),
      last: pick(LAST),
      charge: pick(CHARGES),
      guilty,
      evidence,
      actions: 3,
      done: false,
      bribed: false,
      bribe: 0,
      score: 0,
      sentence: null,
      year: state.age,
    };
    j.caseYear = state.age;
    return j.case;
  }

  function caseName(c) {
    return `${c.first} ${c.last}`;
  }

  function openJudge() {
    if (state.age < 25)
      return typeof notice === "function" && notice(L("JOBS_AND_TOO_YOUNG_2"), L("SPECIAL_LIFE_YOU_NEED_TO_BE_AT"), null, true);
    const j = J();
    if (!j.active) return judgeIntro();
    if (!openScreen(FL_I18N.L("JOBS_JUDGE"), openSpecialCareers)) return;
    if (!j.case || j.case.year !== state.age) newCase();
    const c = j.case;
    const evFound = c.evidence.filter((e) => e.found).length;
    sList.innerHTML =
      section(L("SPECIAL_LIFE_THE_COURT")) +
      row("jdStat", ICON.judge, JUDGE_RANKS[j.rank].n, L("SPECIAL_LIFE_APPROVAL_INTEGRITY", { APPROVAL: j.approval, VALUE: 100 - j.corruption }), true, "") +
      section(L("SPECIAL_LIFE_THIS_YEAR_S_CASE")) +
      row("jdCase", ICON.gavel, L("SPECIAL_LIFE_THE_PEOPLE_V", { CASE_NAME: caseName(c) }), c.done ? L("SPECIAL_LIFE_CASE_CLOSED_NEW_CASE_NEXT") : L("SPECIAL_LIFE_4_EVIDENCE_REVIEWED", { CHARGE: c.charge, EV_FOUND: evFound }), false) +
      row("jdBribe", ICON.money, c.bribed ? L("CRIME_AND_BRIBE_ACCEPTED") : L("SPECIAL_LIFE_TAKE_A_BRIBE"), c.bribed ? L("SPECIAL_LIFE_ALREADY_IN_YOUR_POCKET", { MONEY: money(c.bribe) }) : L("SPECIAL_LIFE_MONEY_NOW_A_VERDICT_LATER"), c.done || c.bribed, "") +
      section(FL_I18N.L("JOBS_AND_CAREER_2")) +
      row("jdQuit", ICON.judge, L("SPECIAL_LIFE_RESIGN_FROM_THE_BENCH"), L("SPECIAL_LIFE_LEAVE_THE_JUDGE_CAREER"), false, "");
    tap("jdCase", () => openCase());
    tap("jdBribe", takeBribe);
    tap("jdQuit", quitJudge);
  }

  function judgeIntro() {
    if (!openScreen(FL_I18N.L("JOBS_JUDGE"), openSpecialCareers)) return;
    const j = J();
    sList.innerHTML =
      `<div class="row"><img src="${ICON.judge}" alt=""><div class="t"><b>${FL_I18N.L("JOBS_JUDGE")}</b><span>${FL_I18N.L("SPECIAL_LIFE_HEAR_ONE_CASE_A_YEAR")}</span></div></div>` +
      `<div class="sec">${FL_I18N.L("CHURCH_REQUIREMENTS")}</div>` +
      row("jdStart", ICON.judge, state.stats.Smarts >= 55 ? L("LAW_CAREER_TAKE_THE_BENCH") : L("SPECIAL_LIFE_YOU_NEED_MORE_SMARTS"), state.stats.Smarts >= 55 ? L("SPECIAL_LIFE_SMARTS_AGE_25", { ROUND: Math.round(state.stats.Smarts) }) : L("SPECIAL_LIFE_STUDY_AND_COME_BACK_WHEN"), state.stats.Smarts < 55) +
      `<div class="sec">${FL_I18N.L("SPECIAL_LIFE_THE_JOB")}</div><div class="row"><img src="${ICON.money}" alt=""><div class="t"><b>${FL_I18N.L("SPECIAL_LIFE_EVIDENCE_AND_SENTENCES")}</b><span>${FL_I18N.L("SPECIAL_LIFE_VIDEO_MESSAGES_NEWS_AND_WITNESSES")}</span></div></div>`;
    tap("jdStart", startJudge);
    if (j.active) openJudge();
  }

  function startJudge() {
    if (state.age < 25) return;
    if (state.stats.Smarts < 55)
      return typeof notice === "function" && notice(L("RELATIONSHIPS_AND_NOT_READY"), L("SPECIAL_LIFE_YOU_NEED_AT_LEAST_55"), null, true);
    if (window.FL_CAREERS && !window.FL_CAREERS.canStart(FL_I18N.L("JOBS_JUDGE"))) return;
    const j = J();
    j.active = true;
    j.lastAge = state.age;
    newCase();
    setJob({ t: JUDGE_RANKS[j.rank].n, c: FL_I18N.L("HOUSING_CARS_LEGAL"), emp: L("SPECIAL_LIFE_THE_COURT"), pay: ip(JUDGE_RANKS[j.rank].pay), icon: ICON.judge, judge: true, perf: j.approval });
    if (typeof say === "function") say(L("SPECIAL_LIFE_I_BECAME_A_JUDGE"));
    openJudge();
  }

  function openCase() {
    const j = J();
    if (!j.case || j.case.year !== state.age) {
      newCase();
    }
    const c = j.case;
    if (c.done) return openJudge();
    if (!openScreen(L("SPECIAL_LIFE_THE_PEOPLE_V", { CASE_NAME: caseName(c) }), openJudge)) return;
    sList.innerHTML =
      `<div class="row"><img src="${ICON.gavel}" alt=""><div class="t"><b>${esc(caseName(c))}</b><span>${FL_I18N.L("SPECIAL_LIFE_CHARGED_WITH", { ESC: esc(c.charge) })}</span></div></div>` +
      section(FL_I18N.L("MAFIA_EVIDENCE")) +
      c.evidence
        .map((e, i) =>
          row(
            `jdEv_${e.k}`,
            e.found ? e.icon : "emoji/2753.png",
            e.n,
            e.found ? FL_I18N.L("SPECIAL_LIFE_REVIEWED") : L("SPECIAL_LIFE_INVESTIGATE_ACTION_LEFT", { ACTIONS: c.actions, VALUE: c.actions === 1 ? "" : "s" }),
            e.found || c.actions <= 0,
            "",
          ),
        )
        .join("") +
      section(FL_I18N.L("SERIAL_KILLER_VERDICT")) +
      row("jdVerdict", ICON.judge, L("SPECIAL_LIFE_REACH_A_VERDICT"), c.actions > 0 ? L("SPECIAL_LIFE_YOU_CAN_STILL_INVESTIGATE") : L("SPECIAL_LIFE_NO_ACTIONS_LEFT"), false);
    c.evidence.forEach((e) => tap(`jdEv_${e.k}`, () => investigate(e.k)));
    tap("jdVerdict", verdictCard);
  }

  function investigate(kind) {
    const j = J();
    const c = j.case;
    const e = c && c.evidence.find((x) => x.k === kind);
    if (!e || e.found || c.done) return;
    if (c.actions <= 0)
      return typeof notice === "function" && notice(L("SPECIAL_LIFE_NO_ACTIONS_LEFT"), L("SPECIAL_LIFE_YOU_HAVE_ALREADY_USED_YOUR"), openCase, true);
    c.actions--;
    const success = rnd() < clamp(0.58 + (Number(state.stats.Smarts) || 50) / 220, 0.45, 0.9);
    let text;
    if (success) {
      e.found = true;
      c.score += e.lean;
      text =
        kind === "video"
          ? L("SPECIAL_LIFE_THE_FOOTAGE_IS_GRAINY_BUT", { CASE_NAME: caseName(c) })
          : kind === "text"
            ? L("SPECIAL_LIFE_THE_MESSAGES_ARE_DAMNING_IN")
            : kind === "news"
              ? L("SPECIAL_LIFE_THE_NEWS_COVERAGE_HAS_DETAILS")
              : L("SPECIAL_LIFE_THE_WITNESS_IS_NERVOUS_BUT");
    } else {
      text = L("SPECIAL_LIFE_YOU_SPENT_THE_AFTERNOON_CHASING");
    }
    if (typeof jCard === "function")
      jCard({
        tag: FL_I18N.L("JOBS_JUDGE"),
        iconSrc: e.icon,
        title: e.n,
        lead: text,
        rows: [
          [FL_I18N.L("LAUNDERING_CASE"), caseName(c)],
          [L("SPECIAL_LIFE_EVIDENCE_REVIEWED"), `${c.evidence.filter((x) => x.found).length}/4`],
          [L("SPECIAL_LIFE_ACTIONS_LEFT"), String(c.actions)],
        ],
        choices: [[L("SPECIAL_LIFE_BACK_TO_THE_CASE"), openCase]],
      });
  }

  function verdictCard() {
    const c = J().case;
    if (!c || c.done) return;
    if (typeof jCard !== "function") return;
    jCard({
      tag: FL_I18N.L("JOBS_JUDGE"),
      iconSrc: ICON.judge,
      title: L("SPECIAL_LIFE_THE_PEOPLE_V", { CASE_NAME: caseName(c) }),
      lead: L("SPECIAL_LIFE_THE_COURT_IS_WAITING_YOU", { LENGTH: c.evidence.filter((e) => e.found).length }),
      rows: [
        [FL_I18N.L("ARTTHEFT_CHARGE"), c.charge],
        [FL_I18N.L("SPECIAL_LIFE_DEFENDANT"), caseName(c)],
        [FL_I18N.L("CRIME_AND_BRIBE"), c.bribed ? money(c.bribe) : FL_I18N.L("JOBS_NONE")],
      ],
      choices: [
        [FL_I18N.L("CRIME_AND_GUILTY"), sentenceCard],
        [L("TIMBER_METALS_NOT_GUILTY"), () => resolveCase(false, null)],
        [L("ACCOUNT_MARKET_NOT_YET"), openCase],
      ],
    });
  }

  function sentenceCard() {
    const c = J().case;
    if (!c || c.done) return;
    jCard({
      tag: FL_I18N.L("JOBS_JUDGE"),
      iconSrc: ICON.gavel,
      title: L("SPECIAL_LIFE_CHOOSE_THE_SENTENCE"),
      lead: L("SPECIAL_LIFE_YOU_ARE_ABOUT_TO_SENTENCE", { CASE_NAME: caseName(c), CHARGE: c.charge }),
      choices: [
        [L("SPECIAL_LIFE_A_FINE"), () => resolveCase(true, L("SPECIAL_LIFE_A_HEAVY_FINE"))],
        [FL_I18N.L("SPECIAL_LIFE_PROBATION"), () => resolveCase(true, "probation")],
        ["5 years", () => resolveCase(true, "5 years")],
        ["15 years", () => resolveCase(true, "15 years")],
        [FL_I18N.L("SALON_SURGERY_LIFE"), () => resolveCase(true, L("SPECIAL_LIFE_LIFE_IN_PRISON"))],
      ],
    });
  }

  function resolveCase(guiltyVerdict, sentence) {
    const j = J();
    const c = j.case;
    if (!c || c.done) return;
    c.done = true;
    c.sentence = sentence;
    const correct = guiltyVerdict === c.guilty;
    j.cases++;
    if (correct) {
      j.correct++;
      j.approval = clamp(j.approval + 7, 0, 100);
    } else {
      j.wrong++;
      j.approval = clamp(j.approval - 13, 0, 100);
    }
    if (guiltyVerdict) j.convictions = (j.convictions || 0) + 1;
    if (c.bribed && guiltyVerdict) j.corruption = clamp(j.corruption + 12, 0, 100);
    if (c.bribed && !guiltyVerdict) j.corruption = clamp(j.corruption + 5, 0, 100);
    if (state.job && state.job.judge) state.job.perf = j.approval;
    updateJudgeRank();
    const outcome = correct
      ? guiltyVerdict
        ? L("SPECIAL_LIFE_THE_EVIDENCE_HOLDS_UP_IS", { CASE_NAME: caseName(c), SENTENCE: sentence })
        : L("SPECIAL_LIFE_THE_EVIDENCE_WAS_THIN_WALKS", { CASE_NAME: caseName(c) })
      : guiltyVerdict
        ? L("SPECIAL_LIFE_THE_APPEALS_COURT_WILL_REMEMBER", { CASE_NAME: caseName(c) })
        : L("SPECIAL_LIFE_THE_PUBLIC_WANTED_A_CONVICTION", { CASE_NAME: caseName(c) });
    if (typeof say === "function") say(L("SPECIAL_LIFE_IN_COURT_I", { VALUE: guiltyVerdict ? L("SPECIAL_LIFE_SENTENCED_TO", { CASE_NAME: caseName(c), SENTENCE: sentence }) : `acquitted ${caseName(c)}` }));
    if (typeof notice === "function") notice(FL_I18N.L("SERIAL_KILLER_VERDICT"), outcome, openJudge, true);
    // Una condena injusta o una traición a un soborno puede traer represalias.
    const revenge = !correct && guiltyVerdict ? 0.12 + (sentence === "life in prison" ? 0.1 : 0) : c.bribed && guiltyVerdict ? 0.1 : 0;
    if (revenge && rnd() < revenge) {
      setTimeout(
        () =>
          typeof notice === "function" &&
          notice(
            L("SPECIAL_LIFE_A_THREAT"),
            L("SPECIAL_LIFE_SOMEONE_CONNECTED_TO_IS_WAITING", { CASE_NAME: caseName(c) }),
            () => setTimeout(() => typeof die === "function" && die(L("SPECIAL_LIFE_BEING_KILLED_BY_SOMEONE_CONNECTED", { CASE_NAME: caseName(c) })), 300),
            true,
          ),
        500,
      );
    }
  }

  function takeBribe() {
    const j = J();
    const c = j.case;
    if (!c || c.done || c.bribed) return;
    const amount = ri(4000, 18000) * (j.rank + 1);
    j.corruption = clamp(j.corruption + 15, 0, 100);
    j.bribes++;
    c.bribed = true;
    c.bribe = amount;
    state.money += amount;
    if (typeof renderStats === "function") renderStats();
    if (typeof say === "function") say(L("SPECIAL_LIFE_I_TOOK_A_BRIBE_FROM", { MONEY: money(amount), CASE_NAME: caseName(c) }));
    if (typeof notice === "function")
      notice(FL_I18N.L("CRIME_AND_BRIBE"), `${FL_I18N.L("SPECIAL_LIFE_YOU_TOOK_EXPECTS_A_NOT", { MONEY: money(amount), CASE_NAME: caseName(c) })}<br><br>${FL_I18N.L("SPECIAL_LIFE_INTEGRITY_IS_NOW", { VALUE: 100 - j.corruption })}`, openJudge, true);
  }

  function updateJudgeRank() {
    const j = J();
    let rank = j.rank;
    while (rank + 1 < JUDGE_RANKS.length && j.cases >= JUDGE_RANKS[rank + 1].cases) rank++;
    if (rank !== j.rank) {
      j.rank = rank;
      if (state.job && state.job.judge) {
        state.job.t = JUDGE_RANKS[rank].n;
        state.job.pay = ip(JUDGE_RANKS[rank].pay);
      }
      if (typeof notice === "function")
        notice(FL_I18N.L("SPECIAL_LIFE_PROMOTED"), L("SPECIAL_LIFE_YOU_ARE_NOW_A", { N: JUDGE_RANKS[rank].n }), null, true);
    }
  }

  function quitJudge() {
    const j = J();
    j.active = false;
    clearJob("judge");
    if (typeof say === "function") say(L("SPECIAL_LIFE_I_RESIGNED_FROM_THE_BENCH"));
    openSpecialCareers();
  }

  // ------------------------------------------------------------------ artist
  const BUYERS = [
    { k: "working", n: L("SPECIAL_LIFE_WORKING_CLASS_BUYER"), mult: 0.45, icon: "emoji/1f527.png" },
    { k: "middle", n: L("SPECIAL_LIFE_MIDDLE_CLASS_BUYER"), mult: 1, icon: "emoji/1f3e0.png" },
    { k: "wealthy", n: L("SPECIAL_LIFE_WEALTHY_COLLECTOR"), mult: 2.2, icon: "emoji/1f3e6.png" },
    { k: "elite", n: L("SPECIAL_LIFE_PRIVATE_MUSEUM"), mult: 4.5, icon: "emoji/1f3db-fe0f.png" },
  ];
  const A = () => {
    const a = (state.artCareer ||= {
      active: false,
      fame: 0,
      sold: 0,
      earnings: 0,
      painted: 0,
      lastAge: -1,
    });
    return a;
  };

  function readGallery() {
    try {
      const raw = localStorage.getItem(ART_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list.filter((p) => p && p.data && p.title) : [];
    } catch {
      return [];
    }
  }
  function writeGallery(list) {
    try {
      localStorage.setItem(ART_KEY, JSON.stringify(list));
      return true;
    } catch {
      if (typeof notice === "function") notice(L("SPECIAL_LIFE_STORAGE_FULL"), L("SPECIAL_LIFE_THE_BROWSER_COULD_NOT_SAVE"), null, true);
      return false;
    }
  }

  function openArtist() {
    if (state.age < 16)
      return typeof notice === "function" && notice(L("JOBS_AND_TOO_YOUNG_2"), L("SPECIAL_LIFE_YOU_CAN_START_SELLING_ART"), null, true);
    const a = A();
    if (!a.active) return artistIntro();
    if (!openScreen(FL_I18N.L("ARTTHEFT_ARTIST"), openSpecialCareers)) return;
    const gallery = readGallery();
    sList.innerHTML =
      section(FL_I18N.L("JOBS_STUDIO")) +
      row("arStat", ICON.art, L("SPECIAL_LIFE_INDEPENDENT_ARTIST"), L("SPECIAL_LIFE_FAME_SOLD_EARNED", { FAME: a.fame, SOLD: a.sold, MONEY: money(a.earnings) }), true, "") +
      section(FL_I18N.L("WAR_AND_WORK")) +
      row("arPaint", ICON.paint, L("SPECIAL_LIFE_PAINT_A_NEW_PIECE"), L("SPECIAL_LIFE_OPEN_THE_CANVAS_AND_SAVE"), false) +
      row("arGallery", ICON.art, L("SPECIAL_LIFE_MY_GALLERY"), L("SPECIAL_LIFE_PIECE_SAVED_ON_THIS_DEVICE", { LENGTH: gallery.length, VALUE: gallery.length === 1 ? "" : "s" }), gallery.length === 0) +
      section(FL_I18N.L("JOBS_AND_CAREER_2")) +
      row("arQuit", ICON.art, L("SPECIAL_LIFE_QUIT_THE_ART_CAREER"), L("SPECIAL_LIFE_KEEP_THE_PIECES_ALREADY_IN"), false, "");
    tap("arPaint", () => paintStudio());
    tap("arGallery", () => openGallery());
    tap("arQuit", quitArtist);
  }

  function artistIntro() {
    if (!openScreen(FL_I18N.L("ARTTHEFT_ARTIST"), openSpecialCareers)) return;
    const a = A();
    sList.innerHTML =
      `<div class="row"><img src="${ICON.art}" alt=""><div class="t"><b>${FL_I18N.L("ARTTHEFT_ARTIST")}</b><span>${FL_I18N.L("SPECIAL_LIFE_PAINT_REAL_PIECES_ON_A")}</span></div></div>` +
      section(FL_I18N.L("CHURCH_REQUIREMENTS")) +
      row("arStart", ICON.art, L("SPECIAL_LIFE_START_PAINTING"), L("SPECIAL_LIFE_AGE_16_NO_DEGREE_REQUIRED"), false) +
      `<div class="sec">${FL_I18N.L("DRIFT_HOW_IT_WORKS")}</div><div class="row"><img src="${ICON.paint}" alt=""><div class="t"><b>${FL_I18N.L("SPECIAL_LIFE_YOUR_HAND_YOUR_GALLERY")}</b><span>${FL_I18N.L("SPECIAL_LIFE_EVERY_PIECE_IS_SAVED_IN")}</span></div></div>`;
    tap("arStart", startArtist);
    if (a.active) openArtist();
  }

  function startArtist() {
    if (state.age < 16) return;
    if (window.FL_CAREERS && !window.FL_CAREERS.canStart(FL_I18N.L("ARTTHEFT_ARTIST"))) return;
    const a = A();
    a.active = true;
    a.lastAge = state.age;
    setJob({ t: FL_I18N.L("ARTTHEFT_ARTIST"), c: FL_I18N.L("KID_EVENTS_ART"), emp: FL_I18N.L("PETS_PLUS_INDEPENDENT"), pay: 0, icon: ICON.art, artist: true, perf: clamp(35 + a.fame / 2, 0, 100) });
    if (typeof say === "function") say(L("SPECIAL_LIFE_I_STARTED_SELLING_MY_OWN"));
    openArtist();
  }

  function installArtCss() {
    if (document.getElementById("flArtCss")) return;
    const st = document.createElement("style");
    st.id = "flArtCss";
    st.textContent =
      ".fl-art-wrap{max-width:620px;margin:0 auto}.fl-art-canvas{display:block;width:100%;max-width:560px;height:auto;margin:8px auto;border:2px solid #b9c3cf;border-radius:8px;background:#fff;touch-action:none;cursor:crosshair}.fl-art-tools{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;margin:8px 0}.fl-art-sw{width:26px;height:26px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #8a95a3;cursor:pointer}.fl-art-sw.on{box-shadow:0 0 0 3px #1a6fd1}.fl-art-range{width:130px}.fl-art-title{width:100%;padding:9px 11px;border:1px solid #c8d1dc;border-radius:10px;font:inherit;color:#24313f}.fl-art-btn{width:auto;margin:4px 5px 0 0;padding:7px 12px;font-size:14px}.fl-art-note{text-align:center;font-size:13px;color:#66717f;margin:4px 0 8px}";
    document.head.append(st);
  }

  function paintStudio() {
    installArtCss();
    if (typeof ev === "undefined" || typeof evWrap === "undefined") return;
    ev.classList.remove("death18");
    ev.style.overflow = "visible";
    ev.innerHTML =
      `<div class="jcw fl-art-wrap"><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("ARTTHEFT_ARTIST")}</div>` +
      `<h4><img src="${ICON.paint}" alt=""><span>${FL_I18N.L("JOBS_STUDIO")}</span></h4>` +
      `<div class="lead">${FL_I18N.L("SPECIAL_LIFE_DRAW_SOMETHING_IT_WILL_BE")}</div>` +
      `<canvas id="flArtCanvas" class="fl-art-canvas" width="640" height="480"></canvas>` +
      `<div class="fl-art-tools" id="flArtTools">` +
      ["#1f2933", "#e2401f", "#f2b705", "#2e9e5b", "#1a6fd1", "#8e44ad", "#d96a9a", "#ffffff"]
        .map((c, i) => `<button class="fl-art-sw${i === 0 ? " on" : ""}" data-c="${c}" style="background:${c}" aria-label="Color ${c}"></button>`)
        .join("") +
      `<label style="font-size:13px">${FL_I18N.L("HOUSING_CARS_SIZE_2")} <input id="flArtSize" class="fl-art-range" type="range" min="2" max="28" value="8"></label>` +
      `<button class="jm-apply ev-btn gy fl-art-btn" id="flArtErase">${FL_I18N.L("SPECIAL_LIFE_ERASER")}</button>` +
      `<button class="jm-apply ev-btn gy fl-art-btn" id="flArtClear">${FL_I18N.L("ERA_ACTIVITIES_CLEAR")}</button>` +
      `</div>` +
      `<label class="hr-lab">${FL_I18N.L("RENTALS_TITLE")}</label><input id="flArtTitle" class="fl-art-title" maxlength="48" placeholder="Untitled" autocomplete="off">` +
      `<div class="fl-art-note" id="flArtNote">${FL_I18N.L("SPECIAL_LIFE_CANVAS_640_480_SAVED_LOCALLY")}</div>` +
      `<button class="jm-apply ev-btn" id="flArtSave">${FL_I18N.L("SPECIAL_LIFE_SAVE_TO_GALLERY")}</button>` +
      `<button class="jm-apply ev-btn gy" id="flArtClose">${FL_I18N.L("SERIAL_KILLER_CLOSE")}</button></div>`;
    evWrap.classList.add("open");
    const canvas = document.getElementById("flArtCanvas");
    const ctx = canvas.getContext("2d");
    let color = "#1f2933";
    let size = 8;
    let drawing = false;
    let painted = 0;
    const colors = new Set();
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width) * canvas.width,
        y: ((e.clientY - r.top) / r.height) * canvas.height,
      };
    };
    const dot = (p) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, size / 2, 0, Math.PI * 2);
      ctx.fill();
    };
    canvas.onpointerdown = (e) => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      drawing = true;
      const p = pos(e);
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = size;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      dot(p);
      painted++;
      if (color !== "#ffffff") colors.add(color);
    };
    canvas.onpointermove = (e) => {
      if (!drawing) return;
      const p = pos(e);
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      painted++;
      if (color !== "#ffffff") colors.add(color);
    };
    const stop = () => {
      drawing = false;
    };
    canvas.onpointerup = stop;
    canvas.onpointercancel = stop;
    canvas.onpointerleave = stop;
    ev.querySelectorAll("[data-c]").forEach((b) => {
      b.onclick = () => {
        color = b.dataset.c;
        ev.querySelectorAll("[data-c]").forEach((x) => x.classList.toggle("on", x === b));
      };
    });
    document.getElementById("flArtSize").oninput = (e) => (size = Number(e.target.value) || 8);
    document.getElementById("flArtErase").onclick = () => {
      color = "#ffffff";
      ev.querySelectorAll("[data-c]").forEach((x) => x.classList.remove("on"));
    };
    document.getElementById("flArtClear").onclick = () => {
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      painted = 0;
      colors.clear();
    };
    document.getElementById("flArtClose").onclick = () => {
      evWrap.classList.remove("open");
      ev.style.overflow = "";
    };
    document.getElementById("flArtSave").onclick = () => {
      if (painted < 12)
        return typeof notice === "function" && notice(L("SPECIAL_LIFE_BLANK_CANVAS"), L("SPECIAL_LIFE_DRAW_A_LITTLE_MORE_BEFORE"), null, true);
      const title = (document.getElementById("flArtTitle").value || FL_I18N.L("SPECIAL_LIFE_UNTITLED")).trim().slice(0, 48) || FL_I18N.L("SPECIAL_LIFE_UNTITLED");
      const quality = clamp(Math.round(26 + painted / 26 + colors.size * 5 + rnd() * 15 + (Number(state.stats.Smarts) || 50) / 9), 20, 99);
      const piece = {
        id: Date.now(),
        title,
        artist: `${state.first || FL_I18N.L("JOBS_AND_YOU")} ${state.last || ""}`.trim(),
        data: canvas.toDataURL("image/jpeg", 0.7),
        quality,
        year: state.birthYear + state.age,
        age: state.age,
      };
      const gallery = readGallery();
      if (gallery.length >= 12)
        return typeof notice === "function" && notice(L("SPECIAL_LIFE_GALLERY_FULL"), L("SPECIAL_LIFE_YOU_CAN_KEEP_UP_TO"), openGallery, true);
      if (!writeGallery([piece, ...gallery])) return;
      A().painted++;
      evWrap.classList.remove("open");
      ev.style.overflow = "";
      if (typeof say === "function") say(FL_I18N.L("SPECIAL_LIFE_I_PAINTED_99", { TITLE: title, QUALITY: quality }));
      if (typeof notice === "function") notice(FL_I18N.L("BANKING_AND_SAVED"), L("SPECIAL_LIFE_IS_IN_YOUR_GALLERY_QUALITY", { TITLE: title, QUALITY: quality }), openArtist, true);
    };
  }

  function openGallery() {
    if (!openScreen(L("SPECIAL_LIFE_MY_GALLERY_2"), openArtist)) return;
    const gallery = readGallery();
    if (!gallery.length) {
      sList.innerHTML = section(FL_I18N.L("SPECIAL_LIFE_GALLERY")) + row("arNoArt", ICON.art, L("SPECIAL_LIFE_NO_PIECES_YET"), L("SPECIAL_LIFE_PAINT_SOMETHING_IN_THE_STUDIO"), false);
      tap("arNoArt", paintStudio);
      return;
    }
    sList.innerHTML =
      section(L("SPECIAL_LIFE_SAVED_ON_THIS_DEVICE")) +
      gallery
        .map(
          (p, i) =>
            `<div class="row" data-art="${i}"><img src="${p.data}" alt="" style="width:56px;height:42px;object-fit:cover;border-radius:6px"><div class="t"><b>${esc(p.title)}</b><span>${FL_I18N.L("SPECIAL_LIFE_QUALITY_99", { QUALITY: p.quality, ESC: esc(p.artist || "") })}</span></div>${chev()}</div>`,
        )
        .join("");
    sList.querySelectorAll("[data-art]").forEach((el) => {
      el.onclick = () => {
        const p = gallery[Number(el.dataset.art)];
        if (p) sellArt(p);
      };
    });
  }

  function sellArt(piece) {
    const a = A();
    if (!piece) return;
    const base = Math.max(75, Math.round(piece.quality * 95 * (1 + a.fame / 55) * (0.78 + rnd() * 0.55)));
    const offers = BUYERS.map((b) => ({ ...b, price: Math.max(40, Math.round(base * b.mult * (0.9 + rnd() * 0.2))) }));
    if (typeof jCard !== "function") return;
    jCard({
      tag: FL_I18N.L("ARTTHEFT_ARTIST"),
      iconSrc: piece.data,
      title: piece.title,
      lead: L("SPECIAL_LIFE_IS_ON_THE_TABLE_FOUR", { TITLE: piece.title }),
      rows: [
        [FL_I18N.L("HOUSING_CARS_QUALITY"), `${piece.quality}/99`],
        [FL_I18N.L("SETUP_AND_FAME"), String(a.fame)],
        [FL_I18N.L("ARTTHEFT_ARTIST"), piece.artist || FL_I18N.L("JOBS_AND_YOU")],
      ],
      choices: [
        ...offers.map((o) => [
          `${o.n} · ${money(o.price)}`,
          () => {
            const gallery = readGallery();
            const idx = gallery.findIndex((x) => x.id === piece.id);
            if (idx < 0) return openGallery();
            const paid = o.price;
            gallery.splice(idx, 1);
            if (!writeGallery(gallery)) return;
            state.money += paid;
            a.sold++;
            a.earnings += paid;
            a.fame = clamp(a.fame + 1 + Math.round(piece.quality / 30), 0, 100);
            if (typeof renderStats === "function") renderStats();
            if (typeof say === "function") say(L("SPECIAL_LIFE_I_SOLD_TO_A_FOR", { TITLE: piece.title, TO_LOWER_CASE: o.n.toLowerCase(), MONEY: money(paid) }));
            if (typeof notice === "function")
              notice(FL_I18N.L("ACCOUNT_SECURITY_SOLD_2"), `${FL_I18N.L("SPECIAL_LIFE_THE_PAID_FOR", { TO_LOWER_CASE: o.n.toLowerCase(), MONEY: money(paid), TITLE: piece.title })}<br><br>${FL_I18N.L("SPECIAL_LIFE_FAME", { FAME: a.fame })}`, openArtist, true);
          },
        ]),
        [L("FAMILY_EVENTS_KEEP_IT"), () => openGallery()],
      ],
    });
  }

  function quitArtist() {
    A().active = false;
    clearJob("artist");
    if (typeof say === "function") say(L("SPECIAL_LIFE_I_STEPPED_AWAY_FROM_MY"));
    openSpecialCareers();
  }

  // ------------------------------------------------------------------ año
  function yearTick() {
    if (state.dead) return;
    const r = R();
    const j = J();
    const a = A();
    if (r.active) {
      if (r.lastAge !== state.age) {
        r.lastAge = state.age;
        if (state.job && state.job.racing) state.job.yrs = (state.job.yrs || 0) + 1;
        r.earned += ip(RANKS[r.rank].pay);
        if (ip(RANKS[r.rank].pay)) {
          state.money += ip(RANKS[r.rank].pay);
          if (typeof renderStats === "function") renderStats();
        }
        updateRacingRank(true);
        if (rnd() < policeChance(r)) setTimeout(policeStop, 500);
      }
    }
    if (j.active) {
      if (j.lastAge !== state.age) {
        j.lastAge = state.age;
        if (state.job && state.job.judge) state.job.yrs = (state.job.yrs || 0) + 1;
        j.earned += ip(JUDGE_RANKS[j.rank].pay);
        state.money += ip(JUDGE_RANKS[j.rank].pay);
        if (typeof renderStats === "function") renderStats();
        if (j.corruption > 0 && rnd() < clamp(j.corruption / 320, 0, 0.35)) {
          j.active = false;
          clearJob("judge");
          setTimeout(
            () =>
              typeof notice === "function" &&
              notice(FL_I18N.L("SPECIAL_LIFE_DISBARRED"), L("SPECIAL_LIFE_A_INVESTIGATION_FOUND_MONEY_AND"), () => {
                if (typeof arrest === "function") arrest(L("SPECIAL_LIFE_JUDICIAL_CORRUPTION"), [2, 8]);
              }, true),
            600,
          );
        } else if (!j.case || j.case.done) {
          newCase();
        }
      }
    }
    if (a.active && a.lastAge !== state.age) {
      a.lastAge = state.age;
      if (state.job && state.job.artist) state.job.yrs = (state.job.yrs || 0) + 1;
      a.fame = clamp(a.fame + (a.painted > 0 ? 1 : 0) - 1, 0, 100);
      if (state.job && state.job.artist) state.job.perf = clamp(35 + a.fame / 2, 0, 100);
    }
  }

  // ------------------------------------------------------------------ menú
  function decorateSpecialCareers() {
    if (typeof window.openSpecialCareers !== "function") return;
    const orig = window.openSpecialCareers;
    if (orig.__flSpecialWrapped) return;
    const wrapped = function () {
      const result = orig.apply(this, arguments);
      try {
        if (sList.querySelector("#spRacer, #spJudge, #spArtist, #spFootball")) return result;
        const cards =
          row("spRacer", ICON.race, L("CAREER_DOCK_ILLEGAL_STREET_RACER"), raceSub(), state.age < 18) +
          row("spJudge", ICON.judge, FL_I18N.L("JOBS_JUDGE"), state.age < 25 ? L("SPECIAL_LIFE_AGE_25_SMARTS", { ROUND: Math.round(state.stats.Smarts || 0) }) : L("SPECIAL_LIFE_HEAR_CASES_WEIGH_EVIDENCE_AND"), state.age < 25) +
          row("spArtist", ICON.art, FL_I18N.L("ARTTHEFT_ARTIST"), state.age < 16 ? L("SPECIAL_LIFE_AGE_16") : L("SPECIAL_LIFE_PAINT_REAL_PIECES_AND_SELL"), state.age < 16);
        const first = sList.querySelector(".sp-pack");
        first ? first.insertAdjacentHTML("beforebegin", cards) : sList.insertAdjacentHTML("beforeend", cards);
        tap("spRacer", openRacing);
        tap("spJudge", openJudge);
        tap("spArtist", openArtist);
      } catch (e) {
        console.warn("[special-life] menu", e);
      }
      return result;
    };
    wrapped.__flSpecialWrapped = true;
    window.openSpecialCareers = wrapped;
  }

  // ---------------------------------------------------------------- una sola carrera
  function careerNames(except) {
    const out = [];
    if (state.racing && state.racing.active) out.push(L("CAREER_DOCK_ILLEGAL_STREET_RACER"));
    if (state.judge && state.judge.active) out.push(FL_I18N.L("JOBS_JUDGE"));
    if (state.art && state.art.active) out.push(FL_I18N.L("ARTTHEFT_ARTIST"));
    if (state.futbol && state.futbol.active && !state.futbol.retired) out.push(FL_I18N.L("CAREER_DOCK_FOOTBALLER"));
    if (state.gangLife && state.gangLife.member) out.push(L("CAREER_DOCK_GANG_MEMBER"));
    if (state.drift && state.drift.active) out.push(L("CAREER_DOCK_DRIFT_BOY"));
    if (state.job && state.job.acting) out.push(FL_I18N.L("JOBS_ACTOR"));
    if (state.job && state.job.fighter) out.push(FL_I18N.L("JOBS_AND_FIGHTER"));
    if (state.job && state.job.politician) out.push(FL_I18N.L("JOBS_POLITICIAN"));
    if (state.job && state.job.athlete) out.push(L("JOBS_AND_PRO_ATHLETE"));
    return out.filter((n) => n !== except);
  }
  window.FL_CAREERS = {
    list: () => careerNames(),
    canStart(name) {
      const busy = careerNames(name);
      if (!busy.length) return true;
      if (typeof notice === "function")
        notice(
          L("CAREER_DOCK_ONE_CAREER_AT_A_TIME"),
          L("SPECIAL_LIFE_YOU_ARE_ALREADY_A_QUIT", { BUSY: busy[0] }),
          null,
          true,
        );
      return false;
    },
  };

  // "Your Job" opens the same menu the career has in Special Careers.
  const origJobScreen = window.openJobScreen;
  if (typeof origJobScreen === "function") {
    window.openJobScreen = function () {
      if (state.job && state.job.racing) return openRacing();
      if (state.job && state.job.judge) return openJudge();
      if (state.job && state.job.artist) return openArtist();
      return origJobScreen.apply(this, arguments);
    };
  }

  // Police heat meter, right below Fame.
  const origRenderStats = window.renderStats;
  if (typeof origRenderStats === "function") {
    window.renderStats = function () {
      const out = origRenderStats.apply(this, arguments);
      try {
        if (state.racing && state.racing.active) {
          const st = document.getElementById("stats");
          if (st && !st.querySelector("#flHeatRow")) {
            const h = clamp(Math.round(state.racing.heat || 0), 0, 100);
            st.insertAdjacentHTML(
              "beforeend",
              `<div class="stat-l" id="flHeatRow">${FL_I18N.L("SPECIAL_LIFE_POLICE_HEAT")}<span class="e"><img src="emoji/1f46e.png" alt="" style="width:24px;height:24px;vertical-align:middle"></span></div>` +
                `<div class="bar"><div class="bi"><div class="fill ${h >= 65 ? "crit" : h >= 35 ? "low" : ""}" style="width:${h}%"><span class="fin${h >= 75 ? " hi" : ""}">${h}%</span></div></div><span class="pct${h >= 75 ? " in" : ""}">${h}%</span></div>`,
            );
          }
        }
      } catch (e) {
        console.warn("[special-life] heat meter", e);
      }
      return out;
    };
  }

  function boot() {
    if (
      typeof state === "undefined" ||
      typeof sList === "undefined" ||
      typeof screen === "undefined" ||
      typeof openSpecialCareers !== "function" ||
      !document.getElementById("ageBtn")
    )
      return setTimeout(boot, 80);
    decorateSpecialCareers();
    R().lastAge = R().lastAge < 0 ? state.age : R().lastAge;
    J().lastAge = J().lastAge < 0 ? state.age : J().lastAge;
    A().lastAge = A().lastAge < 0 ? state.age : A().lastAge;
    document.getElementById("ageBtn").addEventListener("click", () => setTimeout(yearTick, 90));
    window.FL_SPECIAL_LIFE = {
      racing: R,
      judge: J,
      art: A,
      openRacing,
      openJudge,
      openArtist,
      gallery: readGallery,
    };
    window.__FL_SPECIAL_LOADING = false;
  }

  boot();
})();
