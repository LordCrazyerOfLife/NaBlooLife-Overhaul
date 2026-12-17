/* [mod] Crime Extras for NaBlooLife (local mod).
 *
 * Turns on the four Crime rows the base game lists but never finished:
 *  - Trespassing:     urban exploring, pools, rooftops, a military base, the zoo after hours.
 *  - Street Racing:   needs a car. Four tiers of opponents, stakes, crashes, police chases.
 *  - Illegal Betting: underground fights, street dice, backroom poker, a bookie. A loan shark if you run dry.
 *  - Train Robbery:   pick the cargo, the approach and the crew. Scouting helps. The feds do not forget.
 *
 * State: state.crimeX (JSON only). API: FL_CRIMEX.trespass() / race() / bet() / train() / state().
 */
(() => {
  "use strict";
  if (window.FL_CRIMEX) return;

  const rnd = Math.random;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const ch = (p) => rnd() < p;
  const ifx = () => (typeof window.inflFx === "function" ? window.inflFx() : 1);
  const price = (n) => Math.max(1, Math.round((typeof localPrice === "function" ? localPrice(n) : n) * ifx()));
  const money = (n) => (typeof usd === "function" ? usd(Math.round(n)) : "$" + Math.round(n).toLocaleString("en-US"));
  const warn = (w, e) => console.warn("[crime-extra] " + w, e);
  const sayIt = (s) => {
    try {
      typeof say === "function" && say(s);
    } catch {}
  };
  const stat = (k, d) => {
    if (state.stats) state.stats[k] = cl((Number(state.stats[k]) || 0) + d);
  };
  const render = () => {
    try {
      renderStats();
    } catch {}
  };
  const cash = () => Number(state.money) || 0;
  const addMoney = (n) => {
    state.money = Math.max(0, cash() + n);
    render();
  };
  const note = (title, text, cb) => notice(title, text, cb || null, true);
  const card = (o) => {
    try {
      jCard({ tag: FL_I18N.L("SETUP_AND_CRIME"), ...o });
    } catch (e) {
      warn("card", e);
    }
  };
  const sfx = (g) => window.FL_SND && FL_SND.result(g);
  const caught = (charge, text) => {
    sfx(false);
    state.record = (state.record || 0) + 1;
    note(FL_I18N.L("WAR_AND_BUSTED"), text, () => {
      try {
        arrest(charge);
      } catch (e) {
        warn("arrest", e);
      }
    });
  };
  const X = () => {
    const x = (state.crimeX ||= {});
    x.bet ||= { won: 0, lost: 0, debt: 0 };
    x.race ||= { wins: 0, losses: 0, crashes: 0 };
    x.rail ||= { jobs: 0, loot: 0, scout: -9, heat: 0 };
    x.year ??= -1;
    return x;
  };
  const back = () => {
    try {
      typeof openCrime === "function" && openCrime();
    } catch {}
  };
  const snd = (n) => {
    try {
      typeof play === "function" && play(n);
    } catch {}
  };

  // charges the base game does not know
  const addCharges = () => {
    try {
      const add = {
        "illegal gambling": [1, 3],
        "street racing": [1, 4],
        "reckless driving": [1, 3],
        "criminal trespass": [1, 2],
        "trespassing on a military base": [2, 8],
        "evading police": [2, 6],
        "train robbery": [6, 16],
        "assaulting a rail guard": [8, 20],
      };
      Object.keys(add).forEach((k) => {
        if (!CHARGES[k]) CHARGES[k] = add[k];
      });
    } catch (e) {
      warn("charges", e);
    }
  };

  // ------------------------------------------------------------------ trespassing
  const SPOTS = [
    { id: "urbex", t: L("CRIME_EXTRA_ABANDONED_FACTORY"), d: L("CRIME_EXTRA_URBAN_EXPLORING_RUSTY_STAIRS_GRAFFITI"), risk: 0.12 },
    { id: "pool", t: L("CRIME_EXTRA_A_RICH_NEIGHBOR_S_POOL"), d: L("CRIME_EXTRA_MIDNIGHT_SWIM_IN_A_POOL"), risk: 0.28 },
    { id: "roof", t: L("CRIME_EXTRA_A_SKYSCRAPER_ROOFTOP"), d: L("CRIME_EXTRA_THE_CITY_FROM_THE_EDGE"), risk: 0.2 },
    { id: "zoo", t: L("CRIME_EXTRA_THE_ZOO_AFTER_HOURS"), d: L("CRIME_EXTRA_CLIMB_THE_FENCE_AND_MEET"), risk: 0.3 },
    { id: "base", t: L("CRIME_EXTRA_A_MILITARY_BASE"), d: L("CRIME_EXTRA_FENCES_FLOODLIGHTS_ARMED_GUARDS_THE"), risk: 0.55 },
  ];
  function trespass() {
    snd("choice");
    const x = X();
    card({
      iconSrc: "crime/trespass.png",
      title: FL_I18N.L("CRIME_AND_TRESPASSING"),
      lead: L("CRIME_EXTRA_PICK_A_PLACE_YOU_ARE"),
      rows: [[L("CRIME_EXTRA_TIMES_CAUGHT"), String(x.trespassCaught || 0)]],
      choices: [
        ...SPOTS.map((s) => [s.t, () => goTrespass(s)]),
        [L("CRIME_AND_BACK_OUT"), () => back()],
      ],
    });
  }
  function goTrespass(s) {
    const x = X();
    const risk = s.risk - (state.stats && state.stats.Smarts > 70 ? 0.05 : 0);
    if (ch(risk)) {
      x.trespassCaught = (x.trespassCaught || 0) + 1;
      const base = s.id === "base";
      return caught(base ? L("CRIME_EXTRA_TRESPASSING_ON_A_MILITARY_BASE") : s.id === "urbex" || s.id === "pool" ? "trespassing" : L("CRIME_EXTRA_CRIMINAL_TRESPASS"), base ? L("CRIME_EXTRA_FLOODLIGHTS_DOGS_AND_A_VERY") : L("CRIME_EXTRA_SOMEONE_SAW_YOU_AND_CALLED"));
    }
    const roll = rnd();
    if (s.id === "urbex") {
      if (roll < 0.1) {
        stat(FL_I18N.L("KID_EVENTS_HEALTH"), -ri(5, 15));
        sayIt(L("CRIME_EXTRA_I_FELL_THROUGH_A_ROTTEN"));
        return note(L("CRIME_EXTRA_ROTTEN_FLOOR"), L("CRIME_EXTRA_A_BOARD_GIVES_WAY_AND"), back);
      }
      if (roll < 0.4) {
        const g = price(ri(60, 900));
        addMoney(g);
        stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), ri(3, 6));
        sayIt(L("CRIME_EXTRA_I_FOUND_SOMETHING_WORTH_SELLING"));
        return note(L("CRIME_EXTRA_SCRAP_AND_A_SURPRISE"), L("CRIME_EXTRA_YOU_COME_OUT_WITH_COPPER", { MONEY: money(g) }), back);
      }
      stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), ri(4, 8));
      sayIt(L("CRIME_EXTRA_I_EXPLORED_AN_ABANDONED_FACTORY"));
      return note(L("CRIME_EXTRA_GHOST_TOWN"), L("CRIME_EXTRA_YOU_WALK_THROUGH_DECADES_OF"), back);
    }
    if (s.id === "pool") {
      stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), ri(6, 10));
      sayIt(L("CRIME_EXTRA_I_BROKE_INTO_A_RICH"));
      return note(L("CRIME_EXTRA_MIDNIGHT_SWIM"), L("CRIME_EXTRA_THE_WATER_IS_PERFECT_AND"), back);
    }
    if (s.id === "roof") {
      if (roll < 0.06) {
        stat(FL_I18N.L("KID_EVENTS_HEALTH"), -ri(20, 45));
        sayIt(L("CRIME_EXTRA_I_SLIPPED_ON_A_ROOFTOP"));
        return note(FL_I18N.L("CRIME_EXTRA_SLIPPED"), L("CRIME_EXTRA_YOUR_FOOT_SLIDES_ON_THE"), back);
      }
      stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), ri(8, 13));
      sayIt(L("CRIME_EXTRA_I_SNUCK_ONTO_A_SKYSCRAPER"));
      return note(L("CRIME_EXTRA_TOP_OF_THE_WORLD"), L("CRIME_EXTRA_YOU_WATCH_THE_SUN_COME"), back);
    }
    if (s.id === "zoo") {
      if (roll < 0.12) {
        stat(FL_I18N.L("KID_EVENTS_HEALTH"), -ri(8, 20));
        sayIt(L("CRIME_EXTRA_I_GOT_BITTEN_AFTER_SNEAKING"));
        return note(L("SERIAL_KILLER_TOO_CLOSE"), L("CRIME_EXTRA_YOU_REACH_OVER_THE_RAIL"), back);
      }
      stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), ri(8, 12));
      sayIt(L("CRIME_EXTRA_I_SNUCK_INTO_THE_ZOO"));
      return note(L("CRIME_EXTRA_AFTER_HOURS"), L("CRIME_EXTRA_THE_ZOO_IS_SILENT_AND"), back);
    }
    if (roll < 0.25) {
      stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), ri(12, 18));
      sayIt(L("CRIME_EXTRA_I_WALKED_AROUND_A_MILITARY"));
      return note(L("CRIME_EXTRA_YOU_SAW_IT"), L("CRIME_EXTRA_YOU_SLIP_BETWEEN_TWO_HANGARS"), back);
    }
    stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), ri(5, 9));
    sayIt(L("CRIME_EXTRA_I_SNUCK_ONTO_A_MILITARY"));
    note(L("CRIME_EXTRA_NOBODY_NOTICED"), L("CRIME_EXTRA_YOUR_HEART_IS_TRYING_TO"), back);
  }

  // ------------------------------------------------------------------ street racing
  const TIERS = [
    { t: L("CRIME_EXTRA_ROOKIE_RACE"), stake: 600, tough: 0 },
    { t: L("CRIME_EXTRA_LOCAL_CREW"), stake: 4000, tough: 1 },
    { t: L("CRIME_EXTRA_PRO_CIRCUIT"), stake: 20000, tough: 2 },
    { t: L("CRIME_EXTRA_KING_OF_THE_STREET"), stake: 90000, tough: 3 },
  ];
  const bestCar = () => (Array.isArray(state.cars) ? state.cars.slice().sort((a, b) => (b.cond || 0) - (a.cond || 0))[0] : null);
  const carName = (c) => `${c.make || ""} ${c.model || ""}`.trim() || L("CRIME_EXTRA_YOUR_CAR");
  const carPower = (c) => {
    let tn = "";
    try {
      tn = String((CAR_TYPE_NAME && CAR_TYPE_NAME[c.type]) || c.type || "");
    } catch {}
    const fast = /sport|super|muscle|race|coupe|hyper/i.test(tn) ? 0.28 : /sedan|hatch|compact/i.test(tn) ? 0.1 : /truck|van|suv/i.test(tn) ? 0.04 : 0.1;
    return cl((c.cond || 50) / 100, 0.1, 1) * 0.5 + fast;
  };
  function race() {
    snd("choice");
    const c = bestCar();
    if (state.age < 16) return note(L("JOBS_AND_TOO_YOUNG_2"), L("CRIME_EXTRA_YOU_CAN_T_ENTER_A"), back);
    if (!c) return note(L("CRIME_EXTRA_NO_CAR"), L("CRIME_EXTRA_YOU_NEED_A_CAR_TO"), back);
    card({
      iconSrc: "crime/streetrace.png",
      title: L("CRIME_AND_STREET_RACING"),
      lead: L("CRIME_EXTRA_MIDNIGHT_AN_EMPTY_INDUSTRIAL_ROAD", { CAR_NAME: carName(c), ROUND: Math.round(c.cond || 0) }),
      rows: [[FL_I18N.L("FAMILY_TREE_RECORD"), L("CRIME_EXTRA_WINS_LOSSES", { WINS: X().race.wins, LOSSES: X().race.losses })]],
      choices: [
        ...TIERS.map((t) => [FL_I18N.L("CRIME_EXTRA_STAKE", { T: t.t, MONEY: money(price(t.stake)) }), () => goRace(t, c)]),
        [L("CRIME_AND_BACK_OUT"), () => back()],
      ],
    });
  }
  function goRace(t, c) {
    const x = X();
    const stake = price(t.stake);
    if (cash() < stake) return note(L("MY_JOB_NOT_ENOUGH_MONEY"), L("CRIME_EXTRA_THEY_WANT_ON_THE_TABLE", { MONEY: money(stake) }), race);
    const p = cl(0.28 + carPower(c) * 0.55 - t.tough * 0.07, 0.1, 0.82);
    addMoney(-stake);
    const finish = () => {
      if (ch(p)) {
        sfx(true);
        x.race.wins++;
        addMoney(stake * 2);
        stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), ri(6, 12));
        sayIt(L("CRIME_EXTRA_I_WON_A_STREET_RACE", { CAR_NAME: carName(c), MONEY: money(stake) }));
        note(L("CRIME_EXTRA_YOU_WON"), L("CRIME_EXTRA_YOU_CROSS_THE_LINE_FIRST", { MONEY: money(stake * 2) }), back);
      } else {
        sfx(false);
        x.race.losses++;
        stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), -ri(1, 4));
        sayIt(L("CRIME_EXTRA_I_LOST_A_STREET_RACE"));
        note(L("CRIME_EXTRA_YOU_LOST"), L("CRIME_EXTRA_TAILLIGHTS_IN_FRONT_OF_YOU", { MONEY: money(stake) }), back);
      }
    };
    const r = rnd();
    if (r < 0.11) {
      sfx(false);
      x.race.crashes++;
      c.cond = Math.max(1, (c.cond || 50) - ri(15, 45));
      stat(FL_I18N.L("KID_EVENTS_HEALTH"), -ri(8, 30));
      sayIt(L("CRIME_EXTRA_I_CRASHED_MY_CAR_IN"));
      return note(FL_I18N.L("CRIME_AND_CRASH"), L("CRIME_EXTRA_YOU_LOSE_THE_BACK_END", { CAR_NAME: carName(c), MONEY: money(stake) }), back);
    }
    if (r < 0.27) {
      return card({
        iconSrc: "crime/police-car.png",
        title: FL_I18N.L("CRIME_EXTRA_SIRENS"),
        lead: L("CRIME_EXTRA_BLUE_LIGHTS_COME_AROUND_THE"),
        choices: [
          [L("CRIME_EXTRA_PULL_OVER_AND_TAKE_IT"), () => {
            addMoney(stake);
            caught(ch(0.5) ? L("CRIME_EXTRA_STREET_RACING") : L("POLICE_EVENTS_RECKLESS_DRIVING"), L("CRIME_EXTRA_YOU_PULL_OVER_HANDS_ON"));
          }],
          [L("MILEV_DELTA_FLOOR_IT"), () => {
            if (ch(0.5 + carPower(c) * 0.3)) {
              stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), ri(6, 10));
              sayIt(L("CRIME_EXTRA_I_OUTRAN_THE_POLICE_AFTER"));
              return note(FL_I18N.L("SOCIAL_ACCOUNTS_GONE"), L("CRIME_EXTRA_YOU_TAKE_THREE_TURNS_ON"), back);
            }
            c.cond = Math.max(1, (c.cond || 50) - ri(5, 20));
            caught(L("CRIME_EXTRA_EVADING_POLICE"), L("CRIME_EXTRA_THEY_BOX_YOU_IN_ON"));
          }],
        ],
      });
    }
    finish();
  }

  // ------------------------------------------------------------------ illegal betting
  const GAMES = [
    { t: L("CRIME_EXTRA_UNDERGROUND_FIGHT_NIGHT"), p: 0.42, m: 2.2 },
    { t: L("CRIME_EXTRA_STREET_DICE"), p: 0.46, m: 2 },
    { t: L("CRIME_EXTRA_BACKROOM_POKER"), p: 0.28, m: 3.2 },
    { t: L("CRIME_EXTRA_THE_BOOKIE_LONGSHOT"), p: 0.12, m: 7 },
  ];
  function bet() {
    snd("choice");
    const x = X();
    if (state.age < 16) return note(L("JOBS_AND_TOO_YOUNG_2"), L("CRIME_EXTRA_NO_UNDERGROUND_RING_WILL_TAKE"), back);
    card({
      iconSrc: "crime/betting.png",
      title: L("CRIME_AND_ILLEGAL_BETTING"),
      lead: L("CRIME_EXTRA_NO_LICENSES_NO_LIMITS_AND"),
      rows: [[FL_I18N.L("SERIAL_KILLER_WON"), money(x.bet.won)], [FL_I18N.L("MINING_AND_LOST"), money(x.bet.lost)], [L("CRIME_EXTRA_OWED_TO_THE_SHARK"), money(x.bet.debt)]],
      choices: [
        ...GAMES.map((g) => [g.t, () => stakes(g)]),
        [x.bet.debt > 0 ? L("CRIME_EXTRA_PAY_BACK_THE_SHARK", { MONEY: money(Math.min(x.bet.debt, cash())) }) : L("CRIME_EXTRA_BORROW_FROM_A_LOAN_SHARK", { MONEY: money(price(3000)) }), () => shark()],
        [L("MILEV_GREENBERETS_WALK_AWAY"), () => back()],
      ],
    });
  }
  function shark() {
    const x = X();
    if (x.bet.debt > 0) {
      const pay = Math.min(x.bet.debt, cash());
      if (pay <= 0) return note(L("MONEY_AND_NO_MONEY"), L("CRIME_EXTRA_YOU_HAVE_NOTHING_TO_PAY"), bet);
      addMoney(-pay);
      x.bet.debt -= pay;
      return note(FL_I18N.L("CRIME_EXTRA_PAYMENT"), x.bet.debt > 0 ? L("CRIME_EXTRA_YOU_HAND_OVER_YOU_STILL", { MONEY: money(pay), MONEY_2: money(x.bet.debt) }) : L("CRIME_EXTRA_YOU_ARE_CLEAN_WITH_THE"), bet);
    }
    const n = price(3000);
    addMoney(n);
    x.bet.debt = Math.round(n * 1.1);
    note(FL_I18N.L("TIMBER_METALS_LOAN"), L("CRIME_EXTRA_A_MAN_WITH_A_THIN", { MONEY: money(n) }), bet);
  }
  function stakes(g) {
    const m = cash();
    const opts = [0.05, 0.2, 0.5].map((f) => Math.max(price(100), Math.round((m * f) / 10) * 10)).filter((v, i, a) => a.indexOf(v) === i);
    card({
      iconSrc: "crime/betting.png",
      title: g.t,
      lead: L("CRIME_EXTRA_PAYS_X_IF_YOU_WIN", { M: g.m, MONEY: money(m) }),
      choices: [...opts.map((v) => [FL_I18N.L("CASINO_GAMES_BET", { MONEY: money(v) }), () => play2(g, v)]), [FL_I18N.L("WAR_AND_BACK"), () => bet()]],
    });
  }
  function play2(g, v) {
    const x = X();
    if (cash() < v) return note(L("MY_JOB_NOT_ENOUGH_MONEY"), L("CRIME_EXTRA_YOU_CAN_T_COVER_THAT"), bet);
    if (ch(0.07)) {
      addMoney(-v);
      x.bet.lost += v;
      return caught(L("CRIME_EXTRA_ILLEGAL_GAMBLING"), L("CRIME_EXTRA_THE_RING_GETS_RAIDED_MID"));
    }
    addMoney(-v);
    const rigged = ch(0.08);
    if (!rigged && ch(g.p)) {
      sfx(true);
      const w = Math.round(v * g.m);
      addMoney(w);
      x.bet.won += w - v;
      stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), ri(5, 10));
      sayIt(L("CRIME_EXTRA_I_WON_IN_AN_UNDERGROUND", { MONEY: money(w - v) }));
      note(L("CRIME_EXTRA_YOU_WIN"), L("CRIME_EXTRA_ON_THE_TABLE_ALL_YOURS", { T: g.t, MONEY: money(w) }), bet);
    } else {
      sfx(false);
      x.bet.lost += v;
      stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), -ri(2, 6));
      sayIt(L("CRIME_EXTRA_I_LOST_IN_AN_UNDERGROUND", { MONEY: money(v) }));
      note(rigged ? FL_I18N.L("CRIME_EXTRA_RIGGED") : L("CRIME_EXTRA_YOU_LOSE"), rigged ? L("CRIME_EXTRA_THE_GAME_WAS_FIXED_FROM") : L("CRIME_EXTRA_GONE_LIGHTER", { T: g.t, MONEY: money(v) }), bet);
    }
  }

  // ------------------------------------------------------------------ train robbery
  const CARGO = [
    { t: L("CRIME_EXTRA_FREIGHT_CARS_ELECTRONICS"), base: 0.42, lo: 150000, hi: 600000 },
    { t: L("CRIME_EXTRA_ARMORED_CASH_CAR"), base: 0.28, lo: 500000, hi: 2000000 },
    { t: L("CRIME_EXTRA_GOLD_BULLION_SHIPMENT"), base: 0.18, lo: 1500000, hi: 6000000 },
  ];
  const HOW = [
    { t: L("CRIME_EXTRA_HOP_ABOARD_AT_A_SLOW"), mod: 0.03 },
    { t: L("CRIME_EXTRA_BLOCK_THE_TRACKS_AND_BOARD"), mod: -0.05 },
    { t: L("CRIME_EXTRA_DROP_FROM_A_BRIDGE_ONTO"), mod: 0.06, hurt: 0.2 },
  ];
  function train() {
    snd("choice");
    const x = X();
    if (state.age < 16) return note(L("JOBS_AND_TOO_YOUNG_2"), L("CRIME_EXTRA_YOU_CAN_T_PULL_OFF"), back);
    const scouted = x.rail.scout === state.age;
    card({
      iconSrc: "crime/locomotive.png",
      title: L("CRIME_AND_TRAIN_ROBBERY"),
      lead: L("CRIME_EXTRA_A_CARGO_TRAIN_IS_PASSING"),
      rows: [[L("CRIME_EXTRA_JOBS_PULLED"), String(x.rail.jobs)], [L("CRIME_EXTRA_SCOUTED_THIS_YEAR"), scouted ? L("CRIME_EXTRA_YES_ODDS") : L("WAR_AND_NO")]],
      choices: [
        [scouted ? L("CRIME_EXTRA_ALREADY_SCOUTED_THIS_YEAR") : L("CRIME_EXTRA_SCOUT_THE_LINE_FIRST_SAFE"), () => {
          if (!scouted) {
            x.rail.scout = state.age;
            stat(FL_I18N.L("LIFE_EVENTS_SMARTS"), 1);
            note(FL_I18N.L("CRIME_EXTRA_SCOUTED"), L("CRIME_EXTRA_YOU_TIME_THE_SCHEDULE_FIND"), train);
          } else train();
        }],
        ...CARGO.map((c) => [c.t, () => how(c)]),
        [L("CRIME_AND_BACK_OUT"), () => back()],
      ],
    });
  }
  function how(c) {
    const x = X();
    card({
      iconSrc: "crime/locomotive.png",
      title: c.t,
      lead: L("CRIME_EXTRA_HOW_DO_YOU_GET_ON"),
      choices: [
        ...HOW.map((h) => [h.t, () => crew(c, h)]),
        [FL_I18N.L("WAR_AND_BACK"), () => train()],
      ],
    });
  }
  function crew(c, h) {
    card({
      iconSrc: "crime/locomotive.png",
      title: FL_I18N.L("DRUGS_CREW"),
      lead: L("CRIME_EXTRA_SOLO_MEANS_YOU_KEEP_IT"),
      choices: [
        [L("KID_EVENTS_GO_ALONE"), () => run(c, h, false)],
        [L("CRIME_EXTRA_BRING_A_CREW_ODDS_25"), () => run(c, h, true)],
        [FL_I18N.L("WAR_AND_BACK"), () => how(c)],
      ],
    });
  }
  function run(c, h, crewOn) {
    const x = X();
    const scouted = x.rail.scout === state.age;
    const p = cl(c.base + h.mod + (crewOn ? 0.14 : 0) + (scouted ? 0.12 : 0) + ((state.stats && state.stats.Smarts) || 50) / 1000, 0.05, 0.8);
    if (h.hurt && ch(h.hurt)) {
      stat(FL_I18N.L("KID_EVENTS_HEALTH"), -ri(15, 40));
      sayIt(L("CRIME_EXTRA_I_BROKE_BONES_JUMPING_ONTO"));
      return note(L("CRIME_EXTRA_BAD_LANDING"), L("CRIME_EXTRA_THE_JUMP_GOES_WRONG_YOU"), back);
    }
    if (ch(p)) {
      sfx(true);
      let g = ri(c.lo, c.hi);
      g = price(g);
      if (crewOn) g = Math.round(g * 0.75);
      addMoney(g);
      x.rail.jobs++;
      x.rail.loot += g;
      x.rail.heat = ch(0.5) ? 2 : 1;
      stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), ri(8, 15));
      sayIt(L("CRIME_EXTRA_I_ROBBED_A_TRAIN_AND", { MONEY: money(g) }));
      if (!crewOn || !ch(0.12)) return note(L("CRIME_EXTRA_CLEAN_GETAWAY"), L("CRIME_EXTRA_YOU_CLEAR_THE_CARS_BEFORE", { MONEY: money(g) }), back);
      return note(L("CRIME_EXTRA_CLEAN_GETAWAY"), L("CRIME_EXTRA_IN_THE_BAG_BUT_SOMEONE", { MONEY: money(g) }), () => (x.rail.heat = 3, back()));
    }
    if (ch(0.3)) {
      stat(FL_I18N.L("KID_EVENTS_HEALTH"), -ri(20, 45));
      const g = price(Math.round(ri(c.lo, c.hi) * 0.3));
      addMoney(g);
      sayIt(L("CRIME_EXTRA_I_GOT_SHOT_DURING_A"));
      return note(FL_I18N.L("BASKETBALL_SHOT"), L("CRIME_EXTRA_THE_GUARDS_OPEN_FIRE_YOU", { MONEY: money(g) }), () => caught(L("CRIME_EXTRA_ASSAULTING_A_RAIL_GUARD"), L("CRIME_EXTRA_HOSPITAL_THEN_HANDCUFFS_THE_COPS")));
    }
    caught(L("MARKET_HORSES_TRAIN_ROBBERY"), L("CRIME_EXTRA_THE_GUARDS_WERE_READY_A"));
  }

  // ------------------------------------------------------------------ yearly: shark, feds
  function yearly() {
    if (!state || state.dead) return;
    const x = X();
    if (x.year === state.age) return;
    x.year = state.age;
    if (x.bet.debt > 0) {
      x.bet.debt = Math.round(x.bet.debt * 1.35);
      if (cash() >= x.bet.debt) {
        addMoney(-x.bet.debt);
        x.bet.debt = 0;
        setTimeout(() => note(L("CRIME_EXTRA_THE_SHARK_COLLECTED"), L("CRIME_EXTRA_TWO_MEN_PICKED_UP_WHAT")), 600);
      } else if (x.bet.debt > price(1500)) {
        stat(FL_I18N.L("KID_EVENTS_HEALTH"), -ri(8, 20));
        stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), -ri(6, 12));
        sayIt(L("CRIME_EXTRA_LOAN_SHARKS_BEAT_ME_UP"));
        setTimeout(() => note(L("CRIME_EXTRA_THE_SHARK_S_MEN"), L("CRIME_EXTRA_YOU_OWE_THEY_BREAK_TWO", { MONEY: money(x.bet.debt) })), 600);
      }
    }
    if (x.rail.heat > 0) {
      x.rail.heat--;
      if (ch(0.18) && !state.prison) setTimeout(() => caught(L("MARKET_HORSES_TRAIN_ROBBERY"), L("CRIME_EXTRA_FEDERAL_AGENTS_TRACE_THE_LOOT")), 800);
    }
  }

  // ------------------------------------------------------------------ hooks
  function boot() {
    if (typeof state === "undefined" || typeof jCard !== "function" || typeof notice !== "function" || typeof openCrime !== "function" || typeof crimeEvent !== "function" || typeof arrest !== "function" || typeof CRIMES_OFF === "undefined" || typeof sList === "undefined" || !document.getElementById("ageBtn")) return setTimeout(boot, 80);
    addCharges();
    try {
      CRIMES_OFF.delete("train");
    } catch (e) {
      warn("train", e);
    }
    const origEvent = crimeEvent;
    window.crimeEvent = function (t) {
      try {
        const k = t && t[0];
        if (k === "train") return train();
        if (k === "betting") return bet();
        if (k === "trespass") return trespass();
        if (k === "streetrace") return race();
      } catch (e) {
        warn("event", e);
      }
      return origEvent.apply(this, arguments);
    };
    const origCrime = openCrime;
    window.openCrime = function () {
      const r = origCrime.apply(this, arguments);
      try {
        [["betting", bet], ["trespass", trespass], ["streetrace", race]].forEach(([k, fn]) => {
          const el = sList.querySelector(`[data-cr="${k}"]`);
          if (el && !el.classList.contains("dis")) el.onclick = () => (snd("choice"), fn());
        });
      } catch (e) {
        warn("rows", e);
      }
      return r;
    };
    document.getElementById("ageBtn").addEventListener("click", () =>
      setTimeout(() => {
        try {
          yearly();
        } catch (e) {
          warn("year", e);
        }
      }, 700),
    );
    console.log("[crime-extra] loaded");
  }

  window.FL_CRIMEX = { trespass, race, bet, train, state: X, yearly };
  boot();
})();
