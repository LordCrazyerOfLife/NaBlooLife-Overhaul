/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = (e) => `mafia/${e}.png`,
    t = (e) => `crime/${e}.png`;
  (SND.mfJoin = new Audio("sounds/a16_sndJoiningCartelFeedback.wav")),
    (SND.mfShake = new Audio("sounds/a16_sndSuccessfulShakedown.wav")),
    (SND.mfCock = new Audio("sounds/a16_sndGunCock.wav")),
    (SND.mfShot = new Audio("sounds/a16_sndGunshot.wav")),
    (SND.mfWar = new Audio("sounds/a16_sndGangWar.wav")),
    (SND.mfCops = new Audio("sounds/a16_sndCops.wav")),
    Object.assign(CHARGES, { extortion: [1, 5], racketeering: [5, 20], assault: CHARGES.assault || [1, 6] });
  const a = {
      ie: {
        t: FL_I18N.L("MAFIA_IRISH_MOB"),
        ico: "mafia-ie",
        boss: [FL_I18N.L("MAFIA_CHAIRMAN"), FL_I18N.L("MAFIA_CHAIRWOMAN")],
        capo: FL_I18N.L("JOBS_CAPTAIN"),
        join: FL_I18N.L("MAFIA_JOIN_THE_IRISH_MOB"),
        lang: "ie",
      },
      mx: {
        t: FL_I18N.L("MAFIA_LATIN_MAFIA"),
        ico: "mafia-mx",
        boss: [FL_I18N.L("MAFIA_GODFATHER"), FL_I18N.L("MAFIA_GODMOTHER")],
        capo: FL_I18N.L("JOBS_CAPTAIN"),
        join: FL_I18N.L("MAFIA_JOIN_THE_LATIN_MAFIA"),
        lang: "mx",
      },
      it: {
        t: FL_I18N.L("JOBS_MAFIA"),
        ico: "mafia-it",
        boss: [FL_I18N.L("MAFIA_GODFATHER"), FL_I18N.L("MAFIA_GODMOTHER")],
        capo: FL_I18N.L("MAFIA_CAPOREGIME"),
        join: FL_I18N.L("MAFIA_JOIN_THE_MAFIA"),
        lang: "it",
      },
      sicily: {
        t: FL_I18N.L("MAFIA_SICILIAN_MAFIA"),
        ico: "mafia-sicily",
        boss: [FL_I18N.L("MAFIA_GODFATHER"), FL_I18N.L("MAFIA_GODMOTHER")],
        capo: FL_I18N.L("MAFIA_CAPOREGIME"),
        join: FL_I18N.L("MAFIA_JOIN_THE_SICILIAN_MAFIA"),
        lang: "it",
      },
      ru: {
        t: FL_I18N.L("MAFIA_RUSSIAN_MAFIA"),
        ico: "mafia-ru",
        boss: [FL_I18N.L("MAFIA_CZAR"), FL_I18N.L("MAFIA_CZARINA")],
        capo: FL_I18N.L("JOBS_CAPTAIN"),
        join: FL_I18N.L("MAFIA_JOIN_THE_RUSSIAN_MAFIA"),
        lang: "ru",
      },
      cn: {
        t: FL_I18N.L("MAFIA_TRIAD"),
        ico: "mafia-cn",
        boss: [FL_I18N.L("MAFIA_CHAIRMAN"), FL_I18N.L("MAFIA_CHAIRWOMAN")],
        capo: FL_I18N.L("JOBS_CAPTAIN"),
        join: FL_I18N.L("MAFIA_JOIN_THE_TRIAD"),
        lang: "cn",
      },
      jp: {
        t: FL_I18N.L("MAFIA_YAKUZA"),
        ico: "mafia-jp",
        boss: [FL_I18N.L("MAFIA_CHAIRMAN"), FL_I18N.L("MAFIA_CHAIRWOMAN")],
        capo: FL_I18N.L("JOBS_CAPTAIN"),
        join: FL_I18N.L("MAFIA_JOIN_THE_YAKUZA"),
        lang: "jp",
      },
    },
    n = {
      it: [
        [
          FL_I18N.L("MAFIA_TOMMASO"),
          FL_I18N.L("MAFIA_GINO"),
          FL_I18N.L("MAFIA_GREGORIO"),
          FL_I18N.L("MAFIA_FILIPPO"),
          FL_I18N.L("MAFIA_DINO"),
          FL_I18N.L("CHURCH_LUIGI"),
          FL_I18N.L("CHURCH_GIUSEPPE"),
          FL_I18N.L("MAFIA_ABRAMO"),
          FL_I18N.L("MAFIA_SALVATORE"),
          FL_I18N.L("MAFIA_VITO"),
          FL_I18N.L("MAFIA_CARMINE"),
          FL_I18N.L("CHURCH_PAOLO"),
          FL_I18N.L("CARS_ENZO"),
          FL_I18N.L("HOUSING_CARS_ROCCO"),
          FL_I18N.L("SPIRITS_AND_SAL"),
          FL_I18N.L("CHURCH_MATTEO"),
          FL_I18N.L("MAFIA_NICO"),
          FL_I18N.L("MAFIA_FRANCO"),
        ],
        [FL_I18N.L("BUSINESSES_AND_ANNA"), FL_I18N.L("MAFIA_ANGELICA"), FL_I18N.L("MAFIA_NADIA"), FL_I18N.L("MAFIA_LUCIA"), FL_I18N.L("MAFIA_CARMELA"), FL_I18N.L("MAFIA_ROSA"), FL_I18N.L("MAFIA_GIANNA"), FL_I18N.L("MAFIA_TERESA"), FL_I18N.L("MAFIA_SOFIA"), FL_I18N.L("MAFIA_MARISA")],
        [
          FL_I18N.L("MAFIA_CASIRAGHI"),
          FL_I18N.L("MAFIA_LI_FONTI"),
          FL_I18N.L("MAFIA_BALOTELLI"),
          FL_I18N.L("MAFIA_NERI"),
          FL_I18N.L("MAFIA_MAMELI"),
          FL_I18N.L("CHURCH_RICCI"),
          FL_I18N.L("MAFIA_BOCCHI"),
          FL_I18N.L("MAFIA_FALLACI"),
          FL_I18N.L("MAFIA_ALTERA"),
          FL_I18N.L("MAFIA_OFFREDI"),
          FL_I18N.L("MAFIA_VITALE"),
          FL_I18N.L("CHURCH_ANGELO"),
          FL_I18N.L("MAFIA_AMARONE"),
          FL_I18N.L("MAFIA_LOMBARDI"),
          FL_I18N.L("MAFIA_ESPOSITO"),
          FL_I18N.L("MAFIA_RUSSO"),
          FL_I18N.L("MAFIA_MORETTI"),
          FL_I18N.L("MAFIA_CARUSO"),
          FL_I18N.L("MAFIA_SORRENTINO"),
          FL_I18N.L("MAFIA_MARCHETTI"),
        ],
      ],
      ie: [
        [
          FL_I18N.L("CHURCH_SEAN"),
          FL_I18N.L("MAFIA_LIAM"),
          FL_I18N.L("MAFIA_DECLAN"),
          FL_I18N.L("MAFIA_PADDY"),
          FL_I18N.L("MAFIA_FINN"),
          FL_I18N.L("MAFIA_CONOR"),
          FL_I18N.L("MAFIA_BRENDAN"),
          FL_I18N.L("BUSINESSES_AND_MICHAEL"),
          FL_I18N.L("MAFIA_DERMOT"),
          FL_I18N.L("MAFIA_KIERAN"),
          FL_I18N.L("MAFIA_RONAN"),
          FL_I18N.L("MAFIA_EAMON"),
        ],
        [FL_I18N.L("MAFIA_SIOBHAN"), FL_I18N.L("MAFIA_MAEVE"), FL_I18N.L("MAFIA_AOIFE"), FL_I18N.L("MAFIA_NIAMH"), FL_I18N.L("MAFIA_ROISIN"), FL_I18N.L("BUSINESSES_AND_BRIDGET"), FL_I18N.L("MAFIA_ORLA"), FL_I18N.L("MAFIA_FIONA")],
        [
          "O'Malley",
          FL_I18N.L("MAFIA_FLANAGAN"),
          FL_I18N.L("BUSINESSES_AND_DOYLE"),
          FL_I18N.L("BUSINESSES_AND_BYRNE"),
          "McCarthy",
          FL_I18N.L("MAFIA_KELLEHER"),
          FL_I18N.L("MAFIA_DONNELLY"),
          FL_I18N.L("MAFIA_BRENNAN"),
          FL_I18N.L("MAFIA_QUINN"),
          FL_I18N.L("MAFIA_GALLAGHER"),
          FL_I18N.L("MAFIA_CALLAHAN"),
          FL_I18N.L("MAFIA_DUFFY"),
          FL_I18N.L("MAFIA_ROONEY"),
          FL_I18N.L("MAFIA_KEANE"),
        ],
      ],
      mx: [
        [
          FL_I18N.L("CHURCH_ALEJANDRO"),
          FL_I18N.L("CHURCH_MIGUEL"),
          FL_I18N.L("CHURCH_RAFAEL"),
          FL_I18N.L("CHURCH_JAVIER"),
          FL_I18N.L("MAFIA_DIEGO"),
          FL_I18N.L("MAFIA_MATEO"),
          FL_I18N.L("MAFIA_SANTIAGO"),
          FL_I18N.L("MAFIA_EMILIO"),
          FL_I18N.L("MAFIA_HECTOR"),
          FL_I18N.L("MAFIA_RAMON"),
          FL_I18N.L("CHURCH_LUIS"),
          FL_I18N.L("MAFIA_ESTEBAN"),
        ],
        [FL_I18N.L("MAFIA_PALMA"), FL_I18N.L("MAFIA_LUCIA"), FL_I18N.L("MAFIA_VALERIA"), FL_I18N.L("MAFIA_XIMENA"), FL_I18N.L("MAFIA_CAMILA"), FL_I18N.L("MAFIA_ROSA"), FL_I18N.L("MAFIA_ELENA"), FL_I18N.L("MAFIA_MARISOL")],
        [
          FL_I18N.L("CHURCH_ORTEGA"),
          FL_I18N.L("MAFIA_MEZA"),
          FL_I18N.L("CHURCH_SALAZAR"),
          FL_I18N.L("MAFIA_CARDENAS"),
          FL_I18N.L("MAFIA_ROJAS"),
          FL_I18N.L("MAFIA_VILLALOBOS"),
          FL_I18N.L("MAFIA_FUENTES"),
          FL_I18N.L("MAFIA_IBARRA"),
          FL_I18N.L("MAFIA_JASS"),
          FL_I18N.L("MAFIA_NAVARRO"),
          FL_I18N.L("MAFIA_DELGADO"),
          FL_I18N.L("CHURCH_MORALES"),
          FL_I18N.L("MAFIA_CASTRO"),
          FL_I18N.L("MAFIA_VEGA"),
        ],
      ],
      ru: [
        [
          FL_I18N.L("MAFIA_DMITRI"),
          FL_I18N.L("MAFIA_IVAN"),
          FL_I18N.L("MAFIA_SERGEI"),
          FL_I18N.L("MAFIA_NIKOLAI"),
          FL_I18N.L("MAFIA_ALEXEI"),
          FL_I18N.L("MAFIA_VIKTOR"),
          FL_I18N.L("MAFIA_YURI"),
          FL_I18N.L("MAFIA_BORIS"),
          FL_I18N.L("MAFIA_MIKHAIL"),
          FL_I18N.L("MAFIA_OLEG"),
          FL_I18N.L("MAFIA_PAVEL"),
          FL_I18N.L("MAFIA_ANATOLY"),
        ],
        [FL_I18N.L("MAFIA_NATASHA"), FL_I18N.L("MAFIA_OLGA"), FL_I18N.L("MAFIA_SVETLANA"), FL_I18N.L("MAFIA_IRINA"), FL_I18N.L("MAFIA_TATIANA"), FL_I18N.L("MAFIA_KATYA"), FL_I18N.L("MAFIA_ANYA"), FL_I18N.L("MAFIA_LUDMILA")],
        [
          FL_I18N.L("MAFIA_WACKIMOV"),
          FL_I18N.L("MAFIA_VOLKOV"),
          FL_I18N.L("MAFIA_SOKOLOV"),
          FL_I18N.L("MAFIA_MOROZOV"),
          FL_I18N.L("MAFIA_KOZLOV"),
          FL_I18N.L("MAFIA_PETROV"),
          FL_I18N.L("MAFIA_BELOV"),
          FL_I18N.L("MAFIA_ORLOV"),
          FL_I18N.L("MAFIA_ZAITSEV"),
          FL_I18N.L("MAFIA_POPOV"),
          FL_I18N.L("MAFIA_LEBEDEV"),
          FL_I18N.L("MAFIA_NOVIKOV"),
        ],
      ],
      cn: [
        [FL_I18N.L("MAFIA_WEI"), FL_I18N.L("WEB_AND_JUN"), FL_I18N.L("MAFIA_HAO"), FL_I18N.L("MAFIA_MING"), FL_I18N.L("MAFIA_KAI"), "Bo", FL_I18N.L("MAFIA_CHEN"), FL_I18N.L("MAFIA_LEI"), FL_I18N.L("MAFIA_TAO"), FL_I18N.L("MAFIA_FENG"), FL_I18N.L("MAFIA_JIAN"), FL_I18N.L("MAFIA_LONG")],
        [FL_I18N.L("MAFIA_MEI"), FL_I18N.L("MAFIA_LING"), FL_I18N.L("MAFIA_XIU"), FL_I18N.L("MAFIA_LAN"), FL_I18N.L("MAFIA_HUA"), FL_I18N.L("MAFIA_YAN"), FL_I18N.L("MAFIA_JING"), FL_I18N.L("MAFIA_FANG")],
        [FL_I18N.L("MAFIA_WONG"), FL_I18N.L("MAFIA_CHAN"), FL_I18N.L("MAFIA_LAU"), FL_I18N.L("MAFIA_CHEUNG"), FL_I18N.L("MAFIA_LEUNG"), "Ho", FL_I18N.L("MAFIA_TANG"), FL_I18N.L("MAFIA_LAM"), "Ng", FL_I18N.L("MAFIA_YIP"), FL_I18N.L("MAFIA_KWOK"), FL_I18N.L("MAFIA_TSE")],
      ],
      jp: [
        [
          FL_I18N.L("MAFIA_KENJI"),
          FL_I18N.L("MAFIA_HIROSHI"),
          FL_I18N.L("MAFIA_TAKESHI"),
          FL_I18N.L("MAFIA_RYO"),
          FL_I18N.L("MAFIA_DAISUKE"),
          FL_I18N.L("MAFIA_KAZUO"),
          FL_I18N.L("MAFIA_SATOSHI"),
          FL_I18N.L("MAFIA_SHINJI"),
          FL_I18N.L("MAFIA_MAKOTO"),
          FL_I18N.L("MAFIA_TETSUYA"),
          FL_I18N.L("MAFIA_JIRO"),
          FL_I18N.L("MAFIA_HARUTO"),
        ],
        [FL_I18N.L("MAFIA_YUKI"), FL_I18N.L("MAFIA_AKEMI"), FL_I18N.L("MAFIA_KEIKO"), FL_I18N.L("MAFIA_NAOMI"), FL_I18N.L("MAFIA_SAKURA"), FL_I18N.L("MAFIA_RIN"), FL_I18N.L("MAFIA_HANA"), FL_I18N.L("MAFIA_EMI")],
        [
          FL_I18N.L("MAFIA_YAMAMOTO"),
          FL_I18N.L("MAFIA_KOBAYASHI"),
          FL_I18N.L("MAFIA_MATSUDA"),
          FL_I18N.L("MAFIA_KURODA"),
          FL_I18N.L("MAFIA_ISHIKAWA"),
          FL_I18N.L("MAFIA_MORI"),
          FL_I18N.L("MAFIA_FUJITA"),
          FL_I18N.L("MAFIA_OKADA"),
          FL_I18N.L("MAFIA_TAKAHASHI"),
          FL_I18N.L("CHURCH_NAKAMURA"),
          FL_I18N.L("MAFIA_SAITO"),
          FL_I18N.L("MAFIA_ENDO"),
        ],
      ],
    },
    o = [
      FL_I18N.L("MAFIA_FOREFINGERS"),
      "Pigeon-Toes",
      FL_I18N.L("MAFIA_PORKS"),
      FL_I18N.L("MAFIA_GASPIPE"),
      FL_I18N.L("ACCOUNT_MARKET_EGGS"),
      FL_I18N.L("CRIME_AND_KNUCKLES"),
      FL_I18N.L("MAFIA_TWO_TIMES"),
      FL_I18N.L("MAFIA_MEATBALL"),
      FL_I18N.L("MAFIA_CANNOLI"),
      FL_I18N.L("CRIME_AND_BONES"),
      FL_I18N.L("MAFIA_SMILES"),
      FL_I18N.L("MARKET_HORSES_LEFTY"),
      FL_I18N.L("MAFIA_CHIN"),
      FL_I18N.L("MAFIA_SIDEBURNS"),
      FL_I18N.L("MAFIA_BISCOTTI"),
      FL_I18N.L("MAFIA_RAVIOLI"),
      FL_I18N.L("MAFIA_SLICK"),
      FL_I18N.L("AVATAR_AND_TINY"),
      FL_I18N.L("ACCOUNT_MARKET_PEACHES"),
      FL_I18N.L("MAFIA_NOODLES"),
      FL_I18N.L("MONEY_AND_SUNGLASSES"),
      FL_I18N.L("MAFIA_TIC_TAC"),
      FL_I18N.L("MAFIA_PINKY"),
      FL_I18N.L("MAFIA_SPAGHETTI"),
      FL_I18N.L("MAFIA_TOOTHPICK"),
      FL_I18N.L("MAFIA_ZITI"),
    ],
    i = [
      FL_I18N.L("MAFIA_THE_CHEEK"),
      FL_I18N.L("MAFIA_THE_TICKLER"),
      FL_I18N.L("MAFIA_THE_BULL"),
      FL_I18N.L("MAFIA_THE_HOOK"),
      FL_I18N.L("MAFIA_THE_BUTCHER"),
      FL_I18N.L("MAFIA_THE_WEASEL"),
      FL_I18N.L("MAFIA_THE_SNAKE"),
      FL_I18N.L("MAFIA_THE_GHOST"),
      FL_I18N.L("MAFIA_THE_NOSE"),
      FL_I18N.L("MAFIA_THE_SHARK"),
      FL_I18N.L("MAFIA_THE_CHIN"),
      FL_I18N.L("MAFIA_THE_ACCOUNTANT"),
      FL_I18N.L("MAFIA_THE_BARBER"),
      FL_I18N.L("MAFIA_THE_PLUMBER"),
      FL_I18N.L("MAFIA_THE_PRIEST"),
      FL_I18N.L("MAFIA_THE_DUCK"),
      FL_I18N.L("MAFIA_THE_HAMMER"),
      FL_I18N.L("MAFIA_THE_MULE"),
      FL_I18N.L("MAFIA_THE_BAKER"),
      FL_I18N.L("MAFIA_THE_CLAM"),
    ],
    r = [
      FL_I18N.L("MAFIA_CASCARA_BLANCA"),
      FL_I18N.L("MAFIA_LITTLE_NICKY"),
      FL_I18N.L("MAFIA_FAT_TONY"),
      FL_I18N.L("MAFIA_SWEET_PEA"),
      FL_I18N.L("MARKET_HORSES_MAD_DOG"),
      FL_I18N.L("AVATAR_AND_ICEMAN"),
      FL_I18N.L("KID_EVENTS_LUCKY"),
      FL_I18N.L("MAFIA_SCARFACE"),
      FL_I18N.L("MAFIA_SONNY"),
      FL_I18N.L("MAFIA_BUGSY"),
      FL_I18N.L("MAFIA_SUGAR"),
      FL_I18N.L("MAFIA_FINGERS"),
    ],
    s = (e, t, a) => {
      const n = Math.random();
      return n < 0.38
        ? `${e} ${any(o)}`
        : n < 0.62
          ? `${e} ${any(i)}`
          : n < 0.72 && a
            ? FL_I18N.L("MAFIA_BIG", { E: e })
            : n < 0.86
              ? `${e} "${any(r)}" ${t}`
              : `${e} ${c(any(i))} ${t}`;
    },
    c = (e) => e.replace(/^the/, "The"),
    l = (e, t, n) => {
      const o = new Set((e.members || []).filter((e) => e.alive && e.nick).map((e) => e.nick));
      let i = s(t, n, "it" === a[e.syn].lang);
      for (let r = 0; r < 20 && o.has(i); r++) i = s(t, n, "it" === a[e.syn].lang);
      return i;
    },
    u = ["rank1", "rank2", "rank3", "rank3", "rank5"],
    d = [0.1, 0.1, 0.25, 0.5, 0.75],
    h = (e, t, n) => {
      const o = a[n];
      return [FL_I18N.L("JOBS_ASSOCIATE"), FL_I18N.L("AVATAR_AND_SOLDIER"), o.capo, FL_I18N.L("MAFIA_UNDERBOSS"), o.boss["f" === t ? 1 : 0]][e];
    },
    m = () => state.mafia,
    f = () => {
      const e = m();
      return !(!(e && e.active && state.job && state.job.mafia) || state.dead);
    },
    y = (e = m()) => FL_I18N.L("MAFIA_FAMILY", { FAM: e.fam }),
    p = (e = m()) => FL_I18N.L("MAFIA_FAMILY_2", { FAM: e.fam }),
    g = (e) => Math.max(0, Math.min(100, Math.round(e))),
    $ = () => h(m().rank, PG(), m().syn),
    b = "#b3261e",
    k = (e, t, a) =>
      `<div class="rel">${e} <i><u style="width:${t > 0 ? Math.max(t, 2) + "%" : "2px"};background:${t > 0 ? a || barCol(t) : "#555"}"></u></i></div>`,
    w = (e) => e.age + (state.age - e.at),
    v = (e) => e.nick || `${e.first} ${e.last}`,
    S = (e) => ("f" === e.g ? FL_I18N.L("LIFE_EVENTS_SHE") : "He"),
    T = (e) => ("f" === e.g ? "she" : "he"),
    C = (e) => ("f" === e.g ? "her" : "him"),
    I = (e) => ("f" === e.g ? "her" : "his");
  function A(e, t, o, i) {
    const [r, s, c] = n[a[e.syn].lang],
      u = chance(t >= 1 ? 0.12 : 0.2) ? "f" : "m",
      d = rint(o, i),
      h = new Set((e.members || []).filter((e) => e.alive).flatMap((e) => [e.first, v(e)]));
    let m = any("f" === u ? s : r);
    for (let e = 0; e < 20 && h.has(m); e++) m = any("f" === u ? s : r);
    const f = chance(0.3) ? e.fam : any(c),
      y = {
        id: e.seq++,
        first: m,
        last: f,
        g: u,
        age: d,
        at: state.age,
        look: randomLook(u, d),
        rel: rint(15, 70),
        rank: t,
        rat: chance(0.07),
        alive: !0,
      };
    return (t >= 1 || chance(0.35)) && (y.nick = l(e, m, f)), y;
  }
  const M = () => m().members.filter((e) => e.alive),
    j = () => M().find((e) => 4 === e.rank),
    Y = () => {
      const e = m();
      return (
        M()
          .filter((t) => t.rank > e.rank)
          .sort((e, t) => e.rank - t.rank)[0] || j()
      );
    },
    L = (e) => M().filter((t) => t.rank === e).length + (m().rank === e || m().pendingPromo === e ? 1 : 0),
    x = [99, 99, 3, 1, 1],
    E = [
      FL_I18N.L("MAFIA_GAY_BAR"),
      FL_I18N.L("MAFIA_BARBER_SHOP"),
      FL_I18N.L("MAFIA_LAUNDROMAT"),
      FL_I18N.L("JOBS_PIZZERIA"),
      FL_I18N.L("HOUSING_CARS_BAKERY"),
      FL_I18N.L("22B_NIGHTLIFE_NAIL_SALON"),
      FL_I18N.L("JOBS_CAR_WASH"),
      FL_I18N.L("MAFIA_DELI"),
      FL_I18N.L("MAFIA_PAWN_SHOP"),
      FL_I18N.L("MAFIA_FLORIST"),
      FL_I18N.L("MAFIA_DRY_CLEANER"),
      FL_I18N.L("MAFIA_BODEGA"),
      FL_I18N.L("MILEV_SEALS_TATTOO_PARLOR"),
      FL_I18N.L("MAFIA_SUSHI_BAR"),
      FL_I18N.L("JOBS_GYM"),
      FL_I18N.L("JOBS_JEWELRY_STORE"),
      FL_I18N.L("MAFIA_LIQUOR_STORE"),
      FL_I18N.L("MAFIA_DINER"),
      FL_I18N.L("JOBS_AND_BUTCHER_SHOP"),
      FL_I18N.L("JOBS_NIGHTCLUB"),
      FL_I18N.L("TIMBER_METALS_HARDWARE_STORE_2"),
      FL_I18N.L("JOBS_BOWLING_ALLEY"),
    ],
    H = [
      FL_I18N.L("FERTILITY_AND_WILD"),
      FL_I18N.L("JOBS_AND_GOLDEN"),
      FL_I18N.L("KID_EVENTS_LUCKY"),
      FL_I18N.L("JOBS_AND_HAPPY"),
      FL_I18N.L("AVATAR_AND_ROYAL"),
      FL_I18N.L("JOBS_AND_SUNNY"),
      FL_I18N.L("FERTILITY_AND_LITTLE"),
      FL_I18N.L("CRIME_AND_BIG"),
      FL_I18N.L("FERTILITY_AND_OLD"),
      FL_I18N.L("JOBS_AND_BLUE"),
      FL_I18N.L("MARKET_HORSES_RED"),
      FL_I18N.L("AVATAR_AND_SILVER"),
      FL_I18N.L("CRIME_AND_CRAZY"),
      FL_I18N.L("MAFIA_SWEET"),
      FL_I18N.L("MAFIA_DOWNTOWN"),
      FL_I18N.L("AVATAR_AND_CLASSIC"),
    ];
  function N() {
    const e = chance(0.5) ? "m" : "f",
      t = rint(25, 75),
      a = any(E);
    return {
      name: chance(0.5)
        ? `${any(H)} ${(() => {
            const e = window.CITIES && CITIES[state.country];
            return state.city || (e && e.length ? any(e) : COUNTRIES[state.country][1]);
          })()}`
        : chance(0.5)
          ? `${any(LAST)}'s`
          : `${any(H)} ${any(LAST)}`,
      type: a,
      owner: { first: uname(e), last: any(LAST), g: e, age: t, at: state.age, look: randomLook(e, t) },
      fear: rint(10, 60),
      grit: rint(10, 90),
      last: -1,
    };
  }
  const R = () => {
    const e = m();
    return (e.biz && e.biz.length) || (e.biz = Array.from({ length: 8 }, N)), e.biz;
  };
  function B(e) {
    if (state.dead) return;
    const t = e.you
      ? `<div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${state.first} ${SURNAME}</span><span class="kind">${FL_I18N.L("JOBS_AND_YOU")}</span></div>`
      : e.person
        ? `<div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${e.person.name}</span><span class="kind">${e.tag || FL_I18N.L("SETUP_AND_CRIME")}</span></div>`
        : `<div class="jm-tag" style="margin-top:12px">${e.tag || FL_I18N.L("SETUP_AND_CRIME")}</div>`;
    var a;
    ev.innerHTML = `<div class="jcw">${e.close ? `<div class="jm-x" id="mfX" style="left:-14px;top:-14px">${X_RED}</div>` : ""}${t}\n      <h4><img src="${e.icon}" alt=""><span>${e.title}</span></h4>\n      ${e.lead ? `<div class="lead">${e.lead}</div>` : ""}\n      ${e.rows && e.rows.length ? `<table class="jc${e.leftRows ? " jc-left" : ""}"><tbody>${e.rows.map(([e, t]) => `<tr><td><b>${e}:</b> ${t}</td></tr>`).join("")}</tbody></table>` : ""}\n      ${e.bars && e.bars.length ? ((a = e.bars), `<div class="ev-bars">${a.map(([e, t, a]) => `<b>${e}</b><i><u style="width:${Math.max(t, 3)}%;background:${a || barCol(t)}"></u></i>`).join("")}</div>`) : ""}\n      ${e.html || ""}\n      ${(e.choices || []).map((e, t) => `<button class="jm-apply ev-btn" data-c="${t}">${e[0]}</button>`).join("")}\n      ${e.ok ? '<button class="jm-apply ev-btn hr-green" data-c="ok">OK</button>' : ""}\n      ${e.surprise ? `<div class="ev-surprise"><img src="emoji/1f3b2.png"><span>${FL_I18N.L("RELATIONSHIPS_AND_SURPRISE_ME")}</span></div>` : ""}</div>`;
    const n = ev.querySelector("canvas.ev-av");
    n && e.you
      ? n.getContext("2d").drawImage(document.querySelector(".phone > .profile canvas.avatar"), 0, 0)
      : n &&
        e.person &&
        n.replaceWith(npcFace(e.person.look, e.person.g, e.person.age, e.person.mood || "happy", "ev-av")),
      ev.classList.remove("death18"),
      (ev.style.overflow = e.close ? "visible" : "");
    const o = () => {
        evWrap.classList.remove("open"), (ev.style.overflow = "");
      },
      i = (t) => {
        o(), ("ok" === t ? e.ok : e.choices[t][1])();
      };
    ev.querySelectorAll("[data-c]").forEach(
      (e) => (e.onclick = () => i("ok" === e.dataset.c ? "ok" : +e.dataset.c)),
    );
    const r = ev.querySelector(".ev-surprise");
    r && (r.onclick = () => i(rint(0, e.choices.length - 1))),
      e.close &&
        (document.getElementById("mfX").onclick = () => {
          play("dismiss"), o(), "function" == typeof e.close && e.close();
        }),
      e.mount && e.mount(ev, o),
      evWrap.classList.add("open");
  }
  const P = (e) => ({ name: v(e), look: e.look, g: e.g, age: w(e), mood: e.rel < 25 ? "angry" : "happy" }),
    F = (e, t, a) => {
      a && say(a), screen.classList.remove("open"), renderStats(), notice(e, t, null, !0);
    },
    W = (e, t, a) =>
      `<label class="hr-lab">${t}</label><div class="hr-sel"><select id="${e}">${a.map((e, t) => `<option value="${t}">${e}</option>`).join("")}</select></div>`,
    q = (e) => +document.getElementById(e).value,
    D = window.openSpecialCareers;
  function G() {
    syncProfile(),
      (sTitle.textContent = FL_I18N.L("MAFIA_MAFIA")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = window.openSpecialCareers),
      (sList.innerHTML = ["ie", "mx", "it" === state.country ? "sicily" : "it", "ru", "cn", "jp"]
        .map(
          (t) =>
            `<div class="row" data-syn="${t}"><img src="${e(a[t].ico)}" style="object-fit:contain"><div class="t"><b>${a[t].t}</b><span>${a[t].join}</span></div>${DOTS}</div>`,
        )
        .join("")),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-syn]").forEach(
        (t) =>
          (t.onclick = () =>
            (function (t) {
              if (state.age < 18)
                return notice(
                  FL_I18N.L("JOBS_AND_TOO_YOUNG_2"),
                  FL_I18N.L("MAFIA_YOU_MUST_BE_AT_LEAST"),
                  null,
                  !0,
                );
              if (state.prison) return notice(FL_I18N.L("SPEND_EVENTS_NOT_NOW"), FL_I18N.L("MAFIA_YOU_CAN_T_JOIN_A"), null, !0);
              if (f()) return notice(FL_I18N.L("ACCOUNT_MARKET_ALREADY_A_MEMBER"), FL_I18N.L("MAFIA_YOU_RE_ALREADY_A_MEMBER", { P: p() }), null, !0);
              const o = m();
              if (o && o.witsec)
                return notice(
                  FL_I18N.L("MAFIA_WITNESS_PROTECTION"),
                  FL_I18N.L("MAFIA_NO_SYNDICATE_WILL_TOUCH_SOMEONE"),
                  null,
                  !0,
                );
              const i =
                state.mfApp && state.mfApp[t] && state.mfApp[t].age === state.age ? state.mfApp[t] : null;
              if (i && i.tried)
                return notice(
                  FL_I18N.L("MAFIA_NOT_THIS_YEAR"),
                  FL_I18N.L("MAFIA_THE_FAMILY_ALREADY_TURNED_YOU", { FAM: i.fam }),
                  null,
                  !0,
                );
              const r = i ? i.fam : any(n[a[t].lang][2]),
                s = i ? i.noto : rint(35, 95);
              ((state.mfApp ||= {})[t] = { age: state.age, fam: r, noto: s }),
                B({
                  tag: FL_I18N.L("SETUP_AND_CRIME"),
                  icon: e(a[t].ico),
                  title: FL_I18N.L("MAFIA_FAMILY_3", { R: r }),
                  close: !0,
                  lead: FL_I18N.L("MAFIA_THE_FAMILY_IS_LOOKING_FOR", { R: r }),
                  rows: [
                    [FL_I18N.L("MAFIA_SYNDICATE"), FL_I18N.L("MAFIA_FAMILY_3", { R: r })],
                    [FL_I18N.L("MAFIA_MOB"), a[t].t],
                  ],
                  bars: [[FL_I18N.L("CRIME_AND_NOTORIETY"), s, b]],
                  html:
                    W(
                      "mfMeth",
                      FL_I18N.L("CRIME_AND_PICK_YOUR_METHOD"),
                      O.map((e) => e[0]),
                    ) + `<button class="jm-apply ev-btn" id="mfTry">${FL_I18N.L("MAFIA_TRY_TO_JOIN_THEM")}</button>`,
                  mount: (e, a) => {
                    e.querySelector("#mfTry").onclick = () => {
                      const e = q("mfMeth");
                      a(),
                        (state.mfApp[t].tried = !0),
                        screen.classList.remove("open"),
                        (function (e, t, a) {
                          const [n, o] = O[a],
                            i = state.record || 0,
                            r = Math.min(
                              0.85,
                              0.22 + Math.min(0.3, 0.05 * i) + o + (state.stats.Looks > 70 ? 0.03 : 0),
                            ),
                            s = Math.random();
                          if (
                            (say(
                              a
                                ? FL_I18N.L("MAFIA_I_OFFERED_TO_SO_THEY", { REPLACE: n
                                    .replace(/^Offer to /, "")
                                    .replace(/\btheir\b/, `the ${t} family's`)
                                    .replace(/\bthem\b/, `the ${t} family`) })
                                : FL_I18N.L("MAFIA_I_ASKED_THE_FAMILY_IF", { T: t }),
                            ),
                            s < r)
                          )
                            return J(e, t);
                          if (s < r + 0.14)
                            return (
                              say(FL_I18N.L("MAFIA_THE_FAMILY_PUT_ME_ON", { T: t })),
                              notice(
                                FL_I18N.L("MAFIA_TRIAL_PERIOD"),
                                FL_I18N.L("MAFIA_THE_FAMILY_PUT_YOU_ON", { T: t }),
                                () => {
                                  chance(0.6)
                                    ? J(e, t)
                                    : (say(FL_I18N.L("MAFIA_THE_FAMILY_DECIDED_I_WASN", { T: t })),
                                      notice(
                                        FL_I18N.L("LIFE_EVENTS_REJECTED"),
                                        FL_I18N.L("MAFIA_THE_FAMILY_DECIDED_YOU_AREN", { T: t }),
                                      ));
                                },
                                !0,
                              )
                            );
                          if (s < r + 0.26 && !a) {
                            const e = rint(10, 30);
                            return (
                              (state.stats.Health = clamp(state.stats.Health - e)),
                              (state.stats.Happiness = clamp(state.stats.Happiness - 10)),
                              hurt(),
                              renderStats(),
                              say(FL_I18N.L("MAFIA_THE_FAMILY_BEAT_ME_UP", { T: t })),
                              notice(
                                FL_I18N.L("RELATIONSHIPS_AND_OUCH"),
                                FL_I18N.L("MAFIA_THE_FAMILY_DIDN_T_APPRECIATE", { T: t }),
                                null,
                                !0,
                              )
                            );
                          }
                          say(FL_I18N.L("MAFIA_THE_FAMILY_REJECTED_ME", { T: t })),
                            notice(
                              FL_I18N.L("LIFE_EVENTS_REJECTED"),
                              FL_I18N.L("MAFIA_THE_FAMILY_ISN_T_INTERESTED", { T: t }),
                              null,
                              !0,
                            );
                        })(t, r, e);
                    };
                  },
                });
            })(t.dataset.syn)),
      ),
      screen.classList.add("open");
  }
  window.openSpecialCareers = function () {
    const e = D.apply(this, arguments),
      t = sList.querySelector('[data-pack="mafia"]');
    return (
      t &&
        (t.classList.remove("dis"),
        t.querySelectorAll(".dots,.chev").forEach((e) => e.remove()),
        t.insertAdjacentHTML("beforeend", CHEV),
        (t.onclick = () => {
          play("choice"), G();
        })),
      e
    );
  };
  const O = [
    [FL_I18N.L("KID_EVENTS_ASK_NICELY"), 0],
    [FL_I18N.L("MAFIA_OFFER_TO_RELAY_MESSAGES"), 0.04],
    [FL_I18N.L("MAFIA_OFFER_TO_WASH_THEIR_CARS"), 0.03],
    [FL_I18N.L("MAFIA_OFFER_TO_CHAUFFEUR_THEM"), 0.05],
    [FL_I18N.L("MAFIA_OFFER_TO_TEND_THEIR_GARDEN"), 0.02],
    [FL_I18N.L("MAFIA_OFFER_TO_WAIT_TABLES_AT"), 0.04],
    [FL_I18N.L("MAFIA_OFFER_TO_BE_THEIR_ALIBI"), 0.07],
  ];
  function J(t, n) {
    const o = () => {
      !(function (e) {
        e.members = [A(e, 4, 56, 80), A(e, 3, 44, 66)];
        for (let t = rint(2, 3); t; t--) e.members.push(A(e, 2, 36, 62));
        for (let t = rint(4, 6); t; t--) e.members.push(A(e, 1, 24, 55));
        for (let t = rint(3, 5); t; t--) e.members.push(A(e, 0, 19, 40));
        !e.members.some((e) => e.rat) && chance(0.35) && (any(e.members.filter((e) => e.rank < 4)).rat = !0);
      })(
        (state.mafia = {
          active: !0,
          syn: t,
          fam: n,
          rank: 0,
          joined: state.age,
          rankSince: state.age,
          standing: rint(20, 35),
          notoriety: Math.min(40, 4 * (state.record || 0)),
          oath: !1,
          seq: 1,
          members: [],
          yearIncome: 0,
          life: 0,
          skim: 0,
          ci: null,
          nick: (m() && m().nick) || null,
          done: 0,
          refused: 0,
          heat: 0,
          did: {},
        }),
      ),
        R(),
        z(),
        (SND.mfJoin.currentTime = 0),
        play("mfJoin"),
        say(FL_I18N.L("MAFIA_I_JOINED_THE_FAMILY_AS", { N: n, T: a[t].t }));
      const o = j();
      B({
        tag: h(4, o.g, t),
        person: P(o),
        icon: e(a[t].ico),
        title: FL_I18N.L("ACCOUNT_MARKET_WELCOME_2"),
        lead: `${FL_I18N.L("MAFIA_HAS_WELCOMED_YOU_INTO_THE", { V: v(o), N: n })}<br><br>${FL_I18N.L("MAFIA_MAKE_THE_FAMILY_MONEY_KEEP")}`,
        ok: () => {},
      });
    };
    if (state.job && !state.job.mafia) {
      const e = state.job;
      return iosConfirm(
        FL_I18N.L("JOBS_AND_CONFIRM"),
        FL_I18N.L("MAFIA_JOINING_THE_FAMILY_MEANS_LEAVING", { N: n, T: e.t }),
        () => {
          say(FL_I18N.L("MAFIA_I_QUIT_MY_JOB_AS", { T: e.t, EMP: e.emp })), (state.job = null), o();
        },
      );
    }
    o();
  }
  function z() {
    const t = m(),
      n = `${a[t.syn].t} ${$()}`,
      o = state.job && state.job.mafia ? state.job : null;
    ((window.JOB_EVENTS ||= {})[n] ||= []),
      (state.job = {
        t: n,
        c: FL_I18N.L("JOBS_MAFIA"),
        emp: y(),
        pay: 0,
        icon: e(u[t.rank]),
        mafia: !0,
        perf: t.standing,
        yrs: o ? o.yrs : 0,
        tenure: o ? o.tenure : 0,
        worked: !1,
        asked: !1,
      }),
      renderAvatar(),
      renderStats();
  }
  if ("undefined" != typeof LIFE_G && LIFE_G.boss) {
    const e = LIFE_G.boss;
    LIFE_G.boss = () => (state.job && state.job.mafia ? null : e());
  }
  function K() {
    const t = m();
    if (!f()) return openOccupation();
    syncProfile(),
      (sTitle.textContent = "JOB"),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = openOccupation);
    const n = (e, t, a, n, o = DOTS, i) =>
        `<div class="row${i ? " dis" : ""}" data-mf="${e}"><img src="${t}" style="object-fit:contain"><div class="t"><b>${a}</b>${n}</div>${i ? "" : o}</div>`,
      o = Math.round(M().reduce((e, t) => e + t.rel, 0) / Math.max(1, M().length));
    (sList.innerHTML =
      (t.ci ? n("ci", e("rat"), FL_I18N.L("MAFIA_CONFIDENTIAL_INFORMANT"), k(FL_I18N.L("MAFIA_EVIDENCE"), t.ci.ev, "#2fa03b")) : "") +
      n("rank", e(u[t.rank]), $(), k(FL_I18N.L("CRIME_AND_NOTORIETY"), t.notoriety, b)) +
      n(
        "fam",
        e(a[t.syn].ico),
        `${y()} <span class="mf-type">(${a[t.syn].t})</span>`,
        k(FL_I18N.L("MAFIA_STANDING"), t.standing),
      ) +
      `<div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
      n("family", e("family"), FL_I18N.L("KID_EVENTS_FAMILY"), k(FL_I18N.L("WAR_AND_RELATIONSHIP"), o), CHEV) +
      n("crime", e("crime"), FL_I18N.L("SETUP_AND_CRIME"), `<span>${FL_I18N.L("MAFIA_GENERATE_INCOME_FOR_THE_FAMILY")}</span>`, CHEV) +
      n("inform", e("rat"), FL_I18N.L("MAFIA_INFORMANT"), `<span>${FL_I18N.L("MAFIA_BECOME_A_CONFIDENTIAL_INFORMANT")}</span>`, DOTS, !!t.ci) +
      n("leave", e("leave"), FL_I18N.L("MILEV_SEALS_LEAVE"), `<span>${FL_I18N.L("MAFIA_STOP_REPORTING_TO_THE_FAMILY")}</span>`) +
      n("promo", e("promotion"), FL_I18N.L("MY_JOB_PROMOTION"), `<span>${FL_I18N.L("MAFIA_ASK_FOR_A_PROMOTION")}</span>`) +
      n("work", e("work"), FL_I18N.L("WAR_AND_WORK_HARDER"), `<span>${FL_I18N.L("WAR_AND_PUT_IN_SOME_EXTRA_EFFORT")}</span>`)),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-mf]").forEach(
        (t) =>
          (t.onclick = () => {
            const n = t.dataset.mf;
            if (!t.classList.contains("dis")) {
              if ("ci" === n)
                return (function () {
                  const t = m(),
                    a = t.ci,
                    n = Math.max(0, a.until - state.age);
                  B({
                    you: !0,
                    icon: e("rat"),
                    title: FL_I18N.L("MAFIA_CONFIDENTIAL_INFORMANT"),
                    close: !0,
                    rows: [
                      [FL_I18N.L("MAFIA_TARGET"), y()],
                      [FL_I18N.L("MAFIA_TIME_REMAINING"), FL_I18N.L("MAFIA_YEAR", { N: n, VALUE: 1 === n ? "" : "s" })],
                      [FL_I18N.L("MAFIA_PENDING_CHARGES"), a.J ? capFirst(a.J.crime) : FL_I18N.L("JOBS_NONE")],
                    ],
                    bars: [[FL_I18N.L("MAFIA_EVIDENCE"), a.ev]],
                  });
                })();
              if ("rank" === n)
                return (function () {
                  const t = m();
                  B({
                    you: !0,
                    icon: e(u[t.rank]),
                    title: $(),
                    close: !0,
                    rows: [
                      [FL_I18N.L("MAFIA_SYNDICATE"), `${y()} (${a[t.syn].t})`],
                      [FL_I18N.L("WAR_AND_RANK"), $()],
                      [FL_I18N.L("MAFIA_YEARS_IN_SYNDICATE"), state.age - t.joined],
                      [FL_I18N.L("MAFIA_CONTRIBUTED_THIS_YEAR"), usd(t.yearIncome)],
                      [FL_I18N.L("MAFIA_YOUR_CUT"), `${Math.round(100 * d[t.rank])}%`],
                      [FL_I18N.L("MAFIA_MADE_MEMBER"), t.oath ? FL_I18N.L("WAR_AND_YES") : FL_I18N.L("WAR_AND_NO")],
                    ],
                    bars: [
                      [FL_I18N.L("CRIME_AND_NOTORIETY"), t.notoriety, b],
                      [FL_I18N.L("MAFIA_STANDING"), t.standing],
                    ],
                  });
                })();
              if ("fam" === n)
                return (function () {
                  const t = m(),
                    n = j(),
                    o = M().length + 1;
                  B({
                    tag: n ? h(4, n.g, t.syn) : FL_I18N.L("SETUP_AND_CRIME"),
                    person: n ? P(n) : null,
                    icon: e(a[t.syn].ico),
                    title: y(),
                    close: !0,
                    rows: [
                      [FL_I18N.L("MAFIA_MOB"), a[t.syn].t],
                      [FL_I18N.L("MAFIA_LEADER"), n ? v(n) : FL_I18N.L("MAFIA_VACANT")],
                      [FL_I18N.L("WEB_AND_MEMBERS"), o],
                      [FL_I18N.L("MAFIA_LIFETIME_CONTRIBUTION"), usd(t.life)],
                    ],
                    bars: [[FL_I18N.L("MAFIA_YOUR_STANDING"), t.standing]],
                  });
                })();
              if ("family" === n) return U();
              if ("crime" === n)
                return (
                  (sTitle.textContent = FL_I18N.L("CRIME_AND_CRIME")),
                  (sBack.onclick = K),
                  (sList.innerHTML = ae
                    .filter(([e]) => !("1800s" === state.era && "gta" === e))
                    .map(
                      ([e, t, a, n]) =>
                        `<div class="row" data-mc="${e}"><img src="${t}" style="object-fit:contain"><div class="t"><b>${a}</b><span>${n}</span></div>${DOTS}</div>`,
                    )
                    .join("")),
                  (sList.scrollTop = 0),
                  void sList
                    .querySelectorAll("[data-mc]")
                    .forEach(
                      (e) =>
                        (e.onclick = () =>
                          ({
                            bank: re,
                            burglary: se,
                            extort: fe,
                            gta: ce,
                            pickpocket: ue,
                            porch: de,
                            shoplift: he,
                            train: me,
                          })[e.dataset.mc]()),
                    )
                );
              if ("inform" !== n)
                return "leave" === n
                  ? (function () {
                      const e = m();
                      iosConfirm(
                        FL_I18N.L("JOBS_AND_CONFIRM"),
                        e.oath
                          ? FL_I18N.L("MAFIA_YOU_TOOK_AN_OATH_TO", { P: p() })
                          : FL_I18N.L("MAFIA_ARE_YOU_SURE_YOU_WANT", { P: p() }),
                        () => {
                          screen.classList.remove("open");
                          const t = e.oath ? chance(0.35) : chance(0.85);
                          return (
                            Te(FL_I18N.L("MAFIA_I_STOPPED_REPORTING_TO_THE", { P: p() })),
                            t
                              ? notice(
                                  FL_I18N.L("MAFIA_OUT"),
                                  FL_I18N.L("MAFIA_YOU_STOPPED_REPORTING_TO_THE", { P: p(), VALUE: e.oath ? " They let you walk away... for now." : "" }),
                                  null,
                                  !0,
                                )
                              : ((e.hunted = state.age),
                                chance(0.35)
                                  ? queuePopup(Ke)
                                  : void notice(
                                      FL_I18N.L("MINING_AND_MARKED"),
                                      FL_I18N.L("MAFIA_YOU_WALKED_AWAY_FROM_THE", { P: p() }),
                                      null,
                                      !0,
                                    ))
                          );
                        },
                      );
                    })()
                  : "promo" === n
                    ? (function () {
                        const e = m(),
                          t = Y();
                        if (4 === e.rank) return F(FL_I18N.L("MY_JOB_PROMOTION"), FL_I18N.L("MAFIA_YOU_RE_ALREADY_THE_OF", { VALUE: $(), P: p() }));
                        if (e.did.ask === state.age)
                          return F(FL_I18N.L("MY_JOB_PROMOTION"), FL_I18N.L("MAFIA_YOU_ALREADY_ASKED_FOR_A"));
                        if (((e.did.ask = state.age), screen.classList.remove("open"), 0 === e.rank))
                          return e.standing >= 55 && state.age - e.joined >= 1
                            ? we()
                            : (say(
                                FL_I18N.L("MAFIA_I_ASKED_FOR_A_PROMOTION"),
                              ),
                              notice(
                                FL_I18N.L("ACCOUNT_MARKET_NOT_YET"),
                                FL_I18N.L("MAFIA_TOLD_YOU_TO_PROVE_YOURSELF", { V: t ? v(t) : FL_I18N.L("MAFIA_YOUR_SUPERIOR"), P: p() }),
                                null,
                                !0,
                              ));
                        const a = e.rank + 1,
                          n = L(a) < x[a],
                          o = ke();
                        if (n && o >= 65 && chance(o / 150)) return Se(a);
                        if (e.standing < 30 && chance(0.3))
                          return (
                            (state.stats.Health = clamp(state.stats.Health - rint(10, 25))),
                            hurt(),
                            renderStats(),
                            say(FL_I18N.L("MAFIA_I_ASKED_FOR_A_PROMOTION_2")),
                            notice(
                              FL_I18N.L("MAFIA_KNOW_YOUR_PLACE"),
                              FL_I18N.L("MAFIA_DIDN_T_LIKE_YOUR_NERVE", { V: t ? v(t) : FL_I18N.L("MAFIA_YOUR_SUPERIOR") }),
                              null,
                              !0,
                            )
                          );
                        say(FL_I18N.L("MAFIA_I_ASKED_FOR_A_PROMOTION_3")),
                          notice(
                            FL_I18N.L("RELATIONSHIPS_AND_DENIED"),
                            n
                              ? FL_I18N.L("MAFIA_DOESN_T_THINK_YOU_RE", { V: t ? v(t) : FL_I18N.L("MAFIA_YOUR_SUPERIOR") })
                              : FL_I18N.L("MAFIA_THERE_ARE_NO_OPENINGS_ABOVE", { P: p() }),
                            null,
                            !0,
                          );
                      })()
                    : "work" === n
                      ? (function () {
                          const e = m();
                          if (e.did.work === state.age)
                            return F(
                              FL_I18N.L("WAR_AND_WORK_HARDER"),
                              FL_I18N.L("MAFIA_YOU_ALREADY_PUT_IN_SOME", { P: p() }),
                            );
                          (e.did.work = state.age),
                            (e.standing = g(e.standing + rint(2, 6))),
                            (state.job.perf = e.standing),
                            (state.job.worked = !0),
                            F(
                              FL_I18N.L("WAR_AND_WORK_HARDER"),
                              FL_I18N.L("MAFIA_YOU_WENT_THE_EXTRA_MILE", { P: p() }),
                              FL_I18N.L("MAFIA_I_WORKED_HARDER_FOR_THE", { P: p() }),
                            );
                        })()
                      : void 0;
              B({
                tag: FL_I18N.L("SETUP_AND_CRIME"),
                icon: e("rat"),
                title: FL_I18N.L("MAFIA_INFORMANT"),
                surprise: !0,
                lead: `${FL_I18N.L("MAFIA_YOU_RE_THINKING_ABOUT_GOING", { P: p() })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
                choices: [
                  [
                    FL_I18N.L("MAFIA_CONTACT_THE_AUTHORITIES"),
                    () => {
                      if (
                        (screen.classList.remove("open"),
                        ((state.record || 0) > 10 && chance(0.6)) || chance(0.2))
                      )
                        return (
                          say(FL_I18N.L("MAFIA_I_OFFERED_TO_BECOME_A")),
                          notice(FL_I18N.L("LIFE_EVENTS_REJECTED"), FL_I18N.L("MAFIA_THE_POLICE_AREN_T_INTERESTED"), null, !0)
                        );
                      Ye(null, Ce());
                    },
                  ],
                  [FL_I18N.L("SOCIAL_ACCOUNTS_NEVER_MIND"), () => {}],
                ],
              });
            }
          }),
      ),
      screen.classList.add("open");
  }
  const V = window.openJobScreen;
  function U() {
    const e = m();
    syncProfile(),
      (sTitle.textContent = y().toUpperCase()),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = K);
    const t = M().sort((e, t) => t.rank - e.rank || w(t) - w(e)),
      a = t.find((e) => 4 === e.rank),
      n = t.filter((e) => e !== a),
      o = (t) =>
        `<div class="row" data-mm="${t.id}"><i class="face" data-mmf="${t.id}"></i><div class="t"><b>${v(t)} <em class="mf-r">(${h(t.rank, t.g, e.syn)})</em></b>${k(FL_I18N.L("WAR_AND_RELATIONSHIP"), t.rel)}</div>${CHEV}</div>`;
    (sList.innerHTML = (a ? o(a) : "") + `<div class="sec">${FL_I18N.L("KID_EVENTS_FAMILY")}</div>` + n.map(o).join("")),
      sList.querySelectorAll("i.face").forEach((t) => {
        const a = e.members.find((e) => e.id === +t.dataset.mmf);
        t.replaceWith(npcFace(a.look, a.g, w(a), moodOf(a.rel), "face"));
      }),
      sList.querySelectorAll("[data-mm]").forEach((e) => (e.onclick = () => _(+e.dataset.mm))),
      (sList.scrollTop = 0);
  }
  function _(t) {
    const n = m(),
      o = n.members.find((e) => e.id === t);
    if (!o || !o.alive) return U();
    const i = h(o.rank, o.g, n.syn),
      r = C(o);
    (sTitle.textContent = i.toUpperCase()), (sBack.onclick = U);
    const s = (e, t, a, n, o) =>
      `<div class="row sm${o ? " dis" : ""}" data-ma="${e}"><img src="${t}" style="object-fit:contain"><div class="t"><b>${a}</b><span>${n}</span></div>${o ? "" : DOTS}</div>`;
    (sList.innerHTML =
      `<div class="row" data-ma="prof"><i class="face" id="mfFace"></i><div class="t"><b>${v(o)}</b>${k(FL_I18N.L("WAR_AND_RELATIONSHIP"), o.rel)}</div>${DOTS}</div><div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
      s("talk", "school/ui-talk.png", FL_I18N.L("WAR_AND_CONVERSATION"), FL_I18N.L("MAFIA_HAVE_A_CONVERSATION_WITH", { R: r })) +
      s("compliment", "school/ui-compliment.png", FL_I18N.L("COWORKER_EVENTS_COMPLIMENT"), FL_I18N.L("MAFIA_PAY_A_COMPLIMENT", { R: r })) +
      s("befriend", "school/ui-befriend.png", FL_I18N.L("WAR_AND_BEFRIEND"), FL_I18N.L("MAFIA_BEFRIEND", { R: r })) +
      s("gift", "school/ui-gift.png", FL_I18N.L("WAR_AND_GIFT"), FL_I18N.L("MAFIA_GIVE_A_GIFT", { R: r })) +
      s("time", "rel/time.png", FL_I18N.L("WAR_AND_SPEND_TIME"), FL_I18N.L("MAFIA_SPEND_TIME_WITH", { R: r })) +
      s("hookup", "occ/cw-hookup.png", FL_I18N.L("WAR_AND_HOOK_UP"), FL_I18N.L("MAFIA_HOOK_UP_WITH", { R: r })) +
      s("insult", "school/ui-insult.png", FL_I18N.L("WAR_AND_INSULT"), FL_I18N.L("MAFIA_INSULT", { R: r })) +
      s("expose", e("mouse"), FL_I18N.L("MAFIA_EXPOSE"), FL_I18N.L("MAFIA_ACCUSE_OF_BEING_A_RAT", { R: r })) +
      (n.ci ? s("snitch", "emoji/1f4dd.png", FL_I18N.L("COWORKER_EVENTS_SNITCH"), FL_I18N.L("MAFIA_COLLECT_EVIDENCE_AGAINST", { R: r })) : "") +
      s("whack", e("gun"), FL_I18N.L("MAFIA_WHACK"), FL_I18N.L("MAFIA_WHACK_2", { R: r })) +
      (n.rank >= 2 ? s("contract", e("family"), FL_I18N.L("MAFIA_CONTRACT"), FL_I18N.L("MAFIA_ORDER_A_HIT_ON", { R: r })) : "")),
      document.getElementById("mfFace").replaceWith(npcFace(o.look, o.g, w(o), moodOf(o.rel), "face")),
      (sList.scrollTop = 0);
    const c = () => _(t);
    sList.querySelectorAll("[data-ma]").forEach(
      (t) =>
        (t.onclick = () => {
          const r = t.dataset.ma;
          if ("prof" === r)
            return B({
              tag: i,
              person: P(o),
              icon: e(a[n.syn].ico),
              title: FL_I18N.L("WAR_AND_PROFILE"),
              close: !0,
              rows: [
                [FL_I18N.L("WAR_AND_NAME"), v(o)],
                [FL_I18N.L("WAR_AND_RANK"), i],
                [FL_I18N.L("WAR_AND_GENDER_2"), "f" === o.g ? FL_I18N.L("WAR_AND_FEMALE") : FL_I18N.L("WAR_AND_MALE")],
                [FL_I18N.L("GAME_HTML_AGE"), w(o)],
              ],
              bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), o.rel]],
            });
          if (["talk", "compliment", "gift", "time", "insult"].includes(r))
            return (
              "insult" === r &&
                chance(0.25 + 0.08 * o.rank) &&
                ((o.rel = clamp(o.rel - 20)), queuePopup(() => Q(o, "insult"))),
              parentAction(o, r, c, { role: i, name: v(o), g: o.g, age: w(o) })
            );
          if ("befriend" === r)
            return o.rel >= 40 && chance(0.4 + o.rel / 200)
              ? ((o.rel = clamp(o.rel + 10)),
                addFriend({ first: o.first, last: o.last, g: o.g, look: o.look, age: w(o) }, o.rel),
                F(FL_I18N.L("WAR_AND_NEW_FRIEND"), FL_I18N.L("MAFIA_YOU_ARE_NOW_FRIENDS_WITH", { V: v(o) }), FL_I18N.L("MAFIA_AGREED_TO_BE_MY_FRIEND", { V: v(o) })))
              : ((o.rel = clamp(o.rel - 5)),
                F(
                  FL_I18N.L("LIFE_EVENTS_REJECTED"),
                  FL_I18N.L("MAFIA_DOESN_T_WANT_TO_BE", { V: v(o) }),
                  FL_I18N.L("MAFIA_DIDN_T_WANT_TO_BE", { V: v(o) }),
                ));
          if ("hookup" === r) {
            return (o.g !== PG() || chance(0.15)) && o.rel >= 35 && chance(0.35 + o.rel / 250)
              ? ((o.rel = clamp(o.rel + 8)),
                (state.stats.Happiness = clamp(state.stats.Happiness + 6)),
                F(FL_I18N.L("WAR_AND_HOOK_UP"), FL_I18N.L("MAFIA_YOU_HOOKED_UP_WITH", { V: v(o) }), FL_I18N.L("MAFIA_I_HOOKED_UP_WITH_FROM", { V: v(o), P: p() })))
              : ((o.rel = clamp(o.rel - rint(5, 12))),
                F(
                  FL_I18N.L("LIFE_EVENTS_REJECTED"),
                  FL_I18N.L("MAFIA_TURNED_YOU_DOWN", { V: v(o) }),
                  FL_I18N.L("MAFIA_I_TRIED_TO_HOOK_UP", { V: v(o), T: T(o) }),
                ));
          }
          return "expose" === r
            ? iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), FL_I18N.L("MAFIA_ACCUSE_OF_BEING_A_POLICE", { V: v(o) }), () =>
                (function (e) {
                  const t = m(),
                    a = v(e);
                  if ((screen.classList.remove("open"), t.did["exp" + e.id] === state.age))
                    return F(FL_I18N.L("MAFIA_EXPOSE"), FL_I18N.L("MAFIA_YOU_ALREADY_ACCUSED_THIS_YEAR", { A: a }));
                  if (((t.did["exp" + e.id] = state.age), e.rat))
                    return (
                      X(e, FL_I18N.L("MAFIA_EXPOSED_AS_A_RAT")),
                      (t.standing = g(t.standing + rint(10, 18))),
                      (t.notoriety = g(t.notoriety + 4)),
                      (t.heat = Math.max(0, t.heat - 40)),
                      say(FL_I18N.L("MAFIA_I_EXPOSED_AS_A_POLICE", { A: a, C: C(e) })),
                      "function" == typeof showAchievement &&
                        setTimeout(
                          () => showAchievement(FL_I18N.L("MAFIA_RAT_SPOTTER"), FL_I18N.L("MAFIA_EXPOSE_A_RAT_IN_YOUR")),
                          700,
                        ),
                      notice(
                        FL_I18N.L("MAFIA_RAT_SPOTTER"),
                        `${FL_I18N.L("MAFIA_YOU_WERE_RIGHT_WAS_A", { A: a })}<br><br>${FL_I18N.L("MAFIA_THE_TOOK_CARE_OF_AND", { P: p(), C: C(e) })}`,
                        null,
                        !0,
                      )
                    );
                  if (
                    ((e.rel = 0),
                    (t.standing = g(t.standing - rint(8, 15))),
                    say(FL_I18N.L("MAFIA_I_ACCUSED_OF_BEING_A", { A: a, T: T(e) })),
                    chance(0.3))
                  ) {
                    const e = j(),
                      t = rint(20, 45);
                    return chance(0.08)
                      ? (say(FL_I18N.L("MAFIA_THE_THOUGHT_I_WAS_LYING", { P: p() })),
                        setTimeout(
                          () => die(FL_I18N.L("MAFIA_BEING_WHACKED_BY_THE_FOR", { P: p() })),
                          300,
                        ))
                      : ((state.stats.Health = clamp(state.stats.Health - t)),
                        hurt(),
                        renderStats(),
                        notice(
                          FL_I18N.L("RELATIONSHIPS_AND_LIAR"),
                          FL_I18N.L("MAFIA_THINKS_YOU_MADE_THE_WHOLE", { V: e ? v(e) : FL_I18N.L("MAFIA_THE_BOSS") }),
                          null,
                          !0,
                        ));
                  }
                  notice(
                    FL_I18N.L("MAFIA_WRONG"),
                    FL_I18N.L("MAFIA_IS_NOT_A_RAT_NOW", { A: a, T: T(e) }),
                    () => {
                      chance(0.4) && queuePopup(() => Q(e, "accuse"));
                    },
                    !0,
                  );
                })(o),
              )
            : "snitch" === r
              ? (function (e) {
                  const t = m(),
                    a = t.ci,
                    n = v(e);
                  if (a.tried[e.id] === state.age)
                    return (
                      screen.classList.remove("open"),
                      notice(FL_I18N.L("COWORKER_EVENTS_SNITCH"), FL_I18N.L("MAFIA_YOU_ALREADY_TRIED_TO_GET", { N: n }), null, !0)
                    );
                  B({
                    tag: h(e.rank, e.g, t.syn),
                    person: P(e),
                    icon: Ae,
                    title: FL_I18N.L("COWORKER_EVENTS_SNITCH"),
                    close: !0,
                    lead: `${FL_I18N.L("MAFIA_ARE_YOU_SURE_YOU_WANT_3", { N: n })}<br><br>${FL_I18N.L("MAFIA_IF_DISCOVERS_WHAT_YOU_RE", { T: T(e), T_2: T(e) })}`,
                    choices: [
                      [FL_I18N.L("MAFIA_COLLECT_EVIDENCE"), () => Ee(e)],
                      [FL_I18N.L("SOCIAL_ACCOUNTS_NEVER_MIND"), () => {}],
                    ],
                  });
                })(o)
              : "whack" === r
                ? iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), FL_I18N.L("MAFIA_ARE_YOU_SURE_YOU_WANT_2", { V: v(o) }), () =>
                    (function (e) {
                      const t = m(),
                        a = v(e);
                      te(FL_I18N.L("MAFIA_WHACK"), a, (n) => {
                        const o = n.replace("{v}", a);
                        if ((mischief(), chance(0.5 + t.notoriety / 300 - 0.05 * e.rank))) {
                          X(e, "whacked"),
                            (SND.mfShot.currentTime = 0),
                            play("mfShot"),
                            (t.notoriety = g(t.notoriety + rint(10, 18)));
                          const n = chance(0.3 + 0.08 * e.rank) && !e.rat;
                          n && (t.standing = g(t.standing - rint(15, 30))), say(FL_I18N.L("MAFIA_I_DIED", { O: o, S: S(e) }));
                          const i = chance(0.12);
                          i && setTimeout(() => arrest("murder"), 900);
                          const r = t.rank < 4 ? j() || Y() : null,
                            s = n && r && !i && chance(0.4);
                          return notice(
                            FL_I18N.L("MAFIA_WHACKED"),
                            `${FL_I18N.L("MAFIA_YOU", { O: o })}<br><br>${FL_I18N.L("MAFIA_DIED", { S: S(e), VALUE: n ? `<br><br>${FL_I18N.L("MAFIA_THE_FOUND_OUT_WHAT_YOU", { P: p() })}` : "" })}`,
                            s
                              ? () =>
                                  setTimeout(
                                    () =>
                                      le(r, {
                                        did: FL_I18N.L("MAFIA_WHACKED_A_MEMBER_OF_THE", { A: a }),
                                        cause: FL_I18N.L("MAFIA_WHACKING_A_MEMBER_OF"),
                                        decline: !0,
                                      }),
                                    400,
                                  )
                              : null,
                            !0,
                          );
                        }
                        say(FL_I18N.L("MAFIA_I_TRIED_TO_WHACK_BUT", { A: a, T: T(e) })),
                          notice(
                            FL_I18N.L("CRIME_AND_BOTCHED"),
                            FL_I18N.L("MAFIA_YOU_TRIED_TO_WHACK_BUT", { A: a, T: T(e) }),
                            () => queuePopup(() => Q(e, "accuse")),
                            !0,
                          );
                      });
                    })(o),
                  )
                : "contract" === r
                  ? (function (t) {
                      const a = m(),
                        n = v(t),
                        o = M().filter((e) => e.rank < a.rank && e !== t);
                      if (!o.length)
                        return F(FL_I18N.L("MAFIA_CONTRACT"), FL_I18N.L("MAFIA_THERE_IS_NOBODY_BENEATH_YOU"));
                      const i = any(o);
                      B({
                        tag: h(i.rank, i.g, a.syn),
                        person: P(i),
                        icon: e("family"),
                        title: FL_I18N.L("MAFIA_CONTRACT"),
                        close: !0,
                        lead: `${FL_I18N.L("MAFIA_YOU_RE_THINKING_ABOUT_ORDERING", { V: v(i), N: n })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
                        choices: [
                          [
                            FL_I18N.L("MAFIA_ORDER_THE_HIT"),
                            () => (
                              screen.classList.remove("open"),
                              i.rel < 25 && chance(0.5)
                                ? ((a.standing = g(a.standing - 5)),
                                  F(
                                    FL_I18N.L("ACCOUNT_SECURITY_REFUSED"),
                                    FL_I18N.L("MAFIA_REFUSED_TO_CARRY_OUT_YOUR", { V: v(i) }),
                                    FL_I18N.L("MAFIA_REFUSED_MY_CONTRACT_ON", { V: v(i), N: n }),
                                  ))
                                : chance(0.6)
                                  ? (X(t, FL_I18N.L("MAFIA_WHACKED_ON_CONTRACT")),
                                    (a.notoriety = g(a.notoriety + rint(6, 12))),
                                    chance(0.06) &&
                                      setTimeout(() => arrest(FL_I18N.L("CRIME_AND_ARRANGING_A_CONTRACT_KILLING")), 900),
                                    F(
                                      FL_I18N.L("CRIME_AND_JOB_DONE"),
                                      FL_I18N.L("MAFIA_PULLED_OFF_THE_HIT_ON", { V: v(i), N: n }),
                                      FL_I18N.L("MAFIA_I_ORDERED_TO_WHACK_IS", { V: v(i), N: n, S: S(t) }),
                                    ))
                                  : (say(FL_I18N.L("MAFIA_BOTCHED_MY_CONTRACT_ON", { V: v(i), N: n })),
                                    void notice(
                                      FL_I18N.L("CRIME_AND_BOTCHED"),
                                      FL_I18N.L("MAFIA_BOTCHED_THE_HIT_ON", { V: v(i), N: n }),
                                      () => queuePopup(() => Q(t, "accuse")),
                                      !0,
                                    ))
                            ),
                          ],
                          [FL_I18N.L("SOCIAL_ACCOUNTS_NEVER_MIND"), () => {}],
                        ],
                      });
                    })(o)
                  : void 0;
        }),
    );
  }
  function X(e, t) {
    (e.alive = !1), (e.died = state.age), (e.how = t), 4 === e.rank && 3 === m().rank && (m().vacant = !0);
  }
  function Q(t, a) {
    t.alive &&
      f() &&
      B({
        tag: h(t.rank, t.g, m().syn),
        person: { ...P(t), mood: "angry" },
        icon: e("angry"),
        title: FL_I18N.L("LIFE_AND_PAYBACK"),
        surprise: !0,
        lead: `${FL_I18N.L("MAFIA_HASN_T_FORGOTTEN_HOW_YOU", { V: v(t), VALUE: "insult" === a ? "insulted" : "accused", C: C(t) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [FL_I18N.L("KID_EVENTS_FIGHT_BACK"), () => Z(t, 0.5)],
          [
            FL_I18N.L("FIGHT_EVENTS_APOLOGIZE"),
            () => {
              chance(0.45)
                ? ((t.rel = clamp(t.rel + 15)),
                  F(
                    FL_I18N.L("ROYALTY_AND_APOLOGY_ACCEPTED"),
                    FL_I18N.L("MAFIA_ACCEPTED_YOUR_APOLOGY_THIS_TIME", { V: v(t) }),
                    FL_I18N.L("MAFIA_I_APOLOGIZED_TO", { V: v(t) }),
                  ))
                : Z(t, 0.3);
            },
          ],
          [
            FL_I18N.L("CRIME_AND_RUN_FOR_MY_LIFE"),
            () =>
              chance(0.6)
                ? F(FL_I18N.L("MARKET_HORSES_ESCAPED"), FL_I18N.L("MAFIA_YOU_GOT_AWAY_FROM", { V: v(t) }), FL_I18N.L("MAFIA_I_RAN_AWAY_FROM", { V: v(t) }))
                : Z(t, 0.25),
          ],
        ],
      });
  }
  function Z(e, t) {
    if (chance(t + m().notoriety / 400))
      return (
        (m().notoriety = g(m().notoriety + 5)),
        F(FL_I18N.L("WAR_AND_VICTORY"), FL_I18N.L("MAFIA_YOU_FOUGHT_OFF", { V: v(e) }), FL_I18N.L("MAFIA_I_FOUGHT_OFF", { V: v(e) }))
      );
    if (chance(0.12))
      return say(FL_I18N.L("MAFIA_KILLED_ME", { V: v(e) })), setTimeout(() => die(FL_I18N.L("MAFIA_BEING_WHACKED_BY", { V: v(e) })), 300);
    const a = rint(15, 40);
    (state.stats.Health = clamp(state.stats.Health - a)),
      hurt(),
      F(FL_I18N.L("MAFIA_BEATEN"), FL_I18N.L("MAFIA_BEAT_YOU_BADLY", { V: v(e) }), FL_I18N.L("MAFIA_BEAT_ME_UP", { V: v(e) }));
  }
  window.openJobScreen = function () {
    return state.job && state.job.mafia && m() && m().active ? K() : V.apply(this, arguments);
  };
  const ee = [
    [FL_I18N.L("MAFIA_SHOOT_THEM"), "shot {v}"],
    [FL_I18N.L("CRIME_AND_STRANGLE_THEM"), "strangled {v}"],
    [FL_I18N.L("MAFIA_CAR_BOMB"), "blew up {v} with a car bomb"],
    [FL_I18N.L("CRIME_AND_STAB_THEM"), "stabbed {v}"],
    [FL_I18N.L("CRIME_AND_POISON_THEM"), "poisoned {v}"],
    [FL_I18N.L("CRIME_AND_DROWN_THEM"), "drowned {v}"],
    [FL_I18N.L("MAFIA_GARROTE_THEM"), "garroted {v}"],
    [FL_I18N.L("CRIME_AND_HIT_THEM_WITH_A_BAT"), "beat {v} with a baseball bat"],
  ];
  function te(t, a, n) {
    B({
      tag: FL_I18N.L("SETUP_AND_CRIME"),
      icon: e("gun"),
      title: t,
      close: !0,
      lead: FL_I18N.L("MAFIA_HOW_WILL_YOU_TAKE_CARE", { A: a }),
      html:
        W(
          "mfWm",
          FL_I18N.L("CRIME_AND_PICK_YOUR_METHOD"),
          ee.map((e) => e[0]),
        ) + `<button class="jm-apply ev-btn" id="mfWgo">${FL_I18N.L("MAFIA_CARRY_OUT_THE_HIT")}</button>`,
      mount: (e, t) => {
        e.querySelector("#mfWgo").onclick = () => {
          const e = q("mfWm");
          t(), screen.classList.remove("open"), n(ee[e][1]);
        };
      },
    });
  }
  const ae = [
    ["bank", t("bank"), FL_I18N.L("CRIME_AND_BANK_ROBBERY"), FL_I18N.L("CRIME_AND_ROB_A_BANK")],
    ["burglary", t("raccoon"), FL_I18N.L("CRIME_AND_BURGLARY"), FL_I18N.L("CRIME_AND_BURGLE_A_HOME")],
    ["extort", e("extortion"), FL_I18N.L("SCHOOL_EVENTS_EXTORTION"), FL_I18N.L("MAFIA_EXTORT_A_LOCAL_BUSINESS")],
    ["gta", t("car-front"), FL_I18N.L("CRIME_AND_GRAND_THEFT_AUTO"), FL_I18N.L("CRIME_AND_STEAL_A_CAR")],
    ["pickpocket", t("jeans"), FL_I18N.L("CRIME_AND_PICKPOCKET"), FL_I18N.L("CRIME_AND_PICKPOCKET_A_STRANGER")],
    ["porch", t("jolly-roger"), FL_I18N.L("CRIME_AND_PORCH_PIRATE"), FL_I18N.L("CRIME_AND_STEAL_A_NEIGHBOR_S_MAIL")],
    ["shoplift", t("cart"), FL_I18N.L("MAFIA_SHOPLIFT"), FL_I18N.L("MAFIA_STEAL_SOMETHING_FROM_A_SHOP")],
    ["train", t("locomotive"), FL_I18N.L("CRIME_AND_TRAIN_ROBBERY"), FL_I18N.L("CRIME_AND_ROB_A_TRAIN")],
  ];
  const ne = () => m().notoriety / 500 + 0.02 * m().rank;
  function oe(t, a, n) {
    const o = m(),
      i = d[o.rank],
      r = Math.round(t * i);
    B({
      tag: FL_I18N.L("SETUP_AND_CRIME"),
      icon: e("money-bag"),
      title: FL_I18N.L("MAFIA_FAMILY_EARNINGS"),
      surprise: !0,
      lead: `${n || FL_I18N.L("MAFIA_YOU_MADE_OFF_WITH_FROM", { USD: usd(t), A: a })}<br><br>${FL_I18N.L("MAFIA_YOUR_CRIME_FAMILY_EXPECTS_YOU")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      rows: [[FL_I18N.L("MAFIA_YOUR_CUT"), `${Math.round(100 * i)}% (${usd(r)})`]],
      choices: [
        [
          FL_I18N.L("MAFIA_CONTRIBUTE_THE_EARNINGS"),
          () => {
            (state.money += r),
              (o.yearIncome += t),
              (o.life += t),
              (o.standing = g(o.standing + Math.max(2, Math.min(15, Math.round(t / 4e3))))),
              (state.job.perf = o.standing),
              renderStats(),
              chaChing(),
              say(FL_I18N.L("MAFIA_I_CONTRIBUTED_TO_THE_AND", { USD: usd(t), P: p(), USD_2: usd(r) })),
              notice(
                FL_I18N.L("MAFIA_THE_FAMILY"),
                FL_I18N.L("MAFIA_YOU_HANDED_THE_AND_RECEIVED", { P: p(), USD: usd(t), USD_2: usd(r) }),
                null,
                !0,
              );
          },
        ],
        [
          FL_I18N.L("DEATH_AND_KEEP_THE_MONEY"),
          () => {
            (state.money += t),
              (o.skim += t),
              (o.standing = g(o.standing - rint(4, 10))),
              (state.job.perf = o.standing),
              renderStats(),
              chaChing(),
              say(FL_I18N.L("MAFIA_I_KEPT_FROM_FOR_MYSELF", { USD: usd(t), A: a, P: p() })),
              notice(
                FL_I18N.L("MAFIA_GREEDY"),
                FL_I18N.L("MAFIA_YOU_KEPT_ALL_FOR_YOURSELF", { USD: usd(t), P: p() }),
                null,
                !0,
              );
          },
        ],
      ],
    });
  }
  const ie = (e) => {
    m().notoriety = g(m().notoriety + e);
  };
  function re() {
    bankRobberyCard((e, t) => {
      ie(rint(3, 7)), oe(e, `robbing ${t}`, FL_I18N.L("MAFIA_YOU_SUCCESSFULLY_ROBBED_AND_MADE", { T: t, USD: usd(e) }));
    });
  }
  function se() {
    mischief(), burglaryCard((e, t, a) => oe(e, `burgling ${a.home}`));
  }
  function ce() {
    if (
      (state.gtaYear !== state.age && ((state.gtaYear = state.age), (state.gtaCount = 0)),
      !mods.infiniteGTA && state.gtaCount >= 4)
    )
      return notice(
        FL_I18N.L("CRIME_AND_LAYING_LOW"),
        FL_I18N.L("CRIME_AND_YOU_VE_ALREADY_STOLEN_4"),
        null,
        !0,
      );
    const e = new Set(),
      a = [];
    for (; a.length < 5; ) {
      const t = makeCar(pickR(carPool()), !1);
      e.has(carName(t)) || (e.add(carName(t)), a.push(t));
    }
    B({
      tag: FL_I18N.L("SETUP_AND_CRIME"),
      icon: t("car-front"),
      title: FL_I18N.L("CRIME_AND_GRAND_THEFT_AUTO"),
      close: !0,
      lead: FL_I18N.L("MAFIA_YOU_SEE_SOME_VULNERABLE_CARS"),
      html:
        W("mfCar", FL_I18N.L("MAFIA_PICK_YOUR_VEHICLE"), a.map(carName)) +
        `<button class="jm-apply ev-btn" id="mfGo">${FL_I18N.L("CRIME_AND_STEAL_IT")}</button>`,
      mount: (e, n) => {
        e.querySelector("#mfGo").onclick = () => {
          const e = a[q("mfCar")],
            o = carName(e),
            i = m();
          if (
            (n(),
            screen.classList.remove("open"),
            mischief(),
            state.gtaCount++,
            say(FL_I18N.L("CRIME_AND_I_PROWLED_THE_STREETS")),
            chance(0.8))
          )
            return (
              crimeSnd(FL_I18N.L("SPEND_EVENTS_CAR")),
              say(FL_I18N.L("MAFIA_I_STOLE_A", { O: o })),
              (i.notoriety = g(i.notoriety + rint(1, 3))),
              setTimeout(
                () =>
                  (function (e) {
                    const a = m(),
                      n = carName(e),
                      o = Math.max(500, e.price),
                      i = Math.round(o * d[a.rank]);
                    B({
                      tag: FL_I18N.L("SETUP_AND_CRIME"),
                      icon: t("car-front"),
                      title: FL_I18N.L("CRIME_AND_GRAND_THEFT_AUTO"),
                      surprise: !0,
                      lead: `${FL_I18N.L("MAFIA_YOU_SUCCESSFULLY_STOLE_THE", { N: n })}<br><br>${FL_I18N.L("MAFIA_THE_EXPECTS_YOU_TO_TURN", { P: p() })}`,
                      rows: [
                        [FL_I18N.L("MAFIA_CAR_VALUE"), usd(o)],
                        [FL_I18N.L("MAFIA_YOUR_CUT"), `${usd(i)} (${Math.round(100 * d[a.rank])}%)`],
                      ],
                      choices: [
                        [
                          FL_I18N.L("MAFIA_TURN_IT_IN_TO_THE"),
                          () => {
                            (state.money += i),
                              (a.yearIncome += o),
                              (a.life += o),
                              (a.standing = g(a.standing + Math.max(2, Math.min(12, Math.round(o / 5e3))))),
                              (state.job.perf = a.standing),
                              renderStats(),
                              chaChing(),
                              say(FL_I18N.L("MAFIA_I_CONTRIBUTED_THE_TO_THE", { N: n, P: p(), USD: usd(i) })),
                              notice(
                                FL_I18N.L("CRIME_AND_LET_S_GO"),
                                FL_I18N.L("MAFIA_YOU_CONTRIBUTED_THE_TO_THE", { N: n, P: p(), USD: usd(i) }),
                                null,
                                !0,
                              );
                          },
                        ],
                        [
                          FL_I18N.L("MAFIA_POCKET_THE_CASH"),
                          () => {
                            (state.money += o),
                              (a.skim += o),
                              renderStats(),
                              chaChing(),
                              say(
                                FL_I18N.L("MAFIA_I_SOLD_THE_MYSELF_AND", { N: n, USD: usd(o), P: p() }),
                              );
                            const e = Y();
                            notice(
                              "Cha-ching",
                              FL_I18N.L("MAFIA_YOU_SOLD_THE_ON_THE", { N: n, USD: usd(o) }),
                              () => {
                                e &&
                                  chance(0.35) &&
                                  setTimeout(
                                    () =>
                                      le(e, {
                                        did: FL_I18N.L("MAFIA_SOLD_THE_BEHIND_THE_S", { N: n, P: p() }),
                                        cause: FL_I18N.L("MAFIA_STEALING_FROM"),
                                      }),
                                    400,
                                  );
                              },
                              !0,
                            );
                          },
                        ],
                      ],
                    });
                  })(e),
                250,
              )
            );
          crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS")),
            say(FL_I18N.L("MAFIA_I_TRIED_TO_STEAL_A", { O: o })),
            busted(FL_I18N.L("CRIME_AND_GRAND_THEFT_AUTO_2"), 3);
        };
      },
    });
  }
  function le(t, n) {
    const o = m();
    if (!f() || state.prison || !t.alive) return;
    const i = h(t.rank, t.g, o.syn),
      r = v(t);
    say(FL_I18N.L("MAFIA_ASKED_TO_SPEAK_WITH_ME", { R: r, I: I(t) }));
    const s = [
      [
        FL_I18N.L("MAFIA_GO_TO_THE_OFFICE"),
        () =>
          setTimeout(() => {
            (SND.mfShot.currentTime = 0),
              play("mfShot"),
              say(FL_I18N.L("MAFIA_SHOT_ME_AFTER_FINDING_OUT", { R: r, DID: n.did })),
              B({
                tag: i,
                person: { ...P(t), mood: "angry" },
                icon: e("gun"),
                title: FL_I18N.L("MAFIA_WHACKED"),
                lead: `${FL_I18N.L("MAFIA_FOUND_OUT_YOU", { R: r, DID: n.did })}<br><br>${FL_I18N.L("MAFIA_AS_SOON_AS_YOU_SAT", { T: T(t) })}`,
                ok: () => die(FL_I18N.L("MAFIA_BEING_SHOT_BY_FOR_THE", { R: r, CAUSE: n.cause, P: p() })),
              });
          }, 250),
      ],
    ];
    n.decline &&
      s.push([
        FL_I18N.L("MILEV_GREENBERETS_DECLINE"),
        () => {
          (o.standing = g(o.standing - 20)),
            (t.rel = clamp(t.rel - 15)),
            (state.job.perf = o.standing),
            F(
              FL_I18N.L("CHURCH_DECLINED"),
              FL_I18N.L("MAFIA_YOU_TOLD_YOU_COULDN_T", { R: r, S: S(t) }),
              FL_I18N.L("MAFIA_I_DECLINED_TO_MEET_IN", { R: r, I: I(t) }),
            );
        },
      ]),
      B({
        tag: i,
        person: { ...P(t), mood: "angry" },
        icon: e(a[o.syn].ico),
        title: FL_I18N.L("MAFIA_OFFICE"),
        lead: FL_I18N.L("MAFIA_WANTS_TO_SPEAK_WITH_YOU", { R: r, I: I(t) }),
        choices: s,
      });
  }
  function ue() {
    const e = person(18, 80);
    B({
      tag: FL_I18N.L("SETUP_AND_CRIME"),
      icon: t("jeans"),
      title: FL_I18N.L("CRIME_AND_PICKPOCKET"),
      surprise: !0,
      lead: FL_I18N.L("CRIME_AND_YOU_SPOT_A_YEAR_OLD", { FIRST: e.first, AGE: e.age, KID: e.kid, VALUE: "he" === e.he ? "his" : "her" }),
      choices: [
        [
          FL_I18N.L("CRIME_AND_GRAB_THE_WALLET"),
          () => {
            if ((screen.classList.remove("open"), mischief(), chance(0.65 + ne())))
              return oe(rint(20, 600), `pickpocketing ${e.first}`);
            busted("pickpocketing", 1);
          },
        ],
        [FL_I18N.L("CRIME_AND_BACK_OUT"), () => say(FL_I18N.L("CRIME_AND_I_CHICKENED_OUT_OF_PICKPOCKETING", { FIRST: e.first }))],
      ],
    });
  }
  function de() {
    B({
      tag: FL_I18N.L("SETUP_AND_CRIME"),
      icon: t("jolly-roger"),
      title: FL_I18N.L("CRIME_AND_PORCH_PIRATE"),
      surprise: !0,
      lead: FL_I18N.L("MAFIA_THERE_S_A_PACKAGE_SITTING"),
      choices: [
        [
          FL_I18N.L("CRIME_AND_STEAL_IT"),
          () => {
            if ((screen.classList.remove("open"), mischief(), chance(0.75 + ne())))
              return oe(rint(15, 500), FL_I18N.L("MAFIA_STEALING_A_NEIGHBOR_S_PACKAGE"));
            busted(FL_I18N.L("CRIME_AND_MAIL_THEFT"), 1);
          },
        ],
        [FL_I18N.L("MILEV_RESCUESWIMMERS_LEAVE_IT_ALONE"), () => say(FL_I18N.L("CRIME_AND_I_LEFT_MY_NEIGHBOR_S"))],
      ],
    });
  }
  function he() {
    const e = [
      [FL_I18N.L("MAFIA_A_JEWELRY_STORE"), [500, 9e3], 0.35],
      [FL_I18N.L("MAFIA_AN_ELECTRONICS_STORE"), [300, 2500], 0.45],
      [FL_I18N.L("MAFIA_A_DESIGNER_BOUTIQUE"), [400, 4e3], 0.45],
      [FL_I18N.L("MAFIA_A_LIQUOR_STORE"), [50, 400], 0.65],
      ["a pharmacy", [40, 600], 0.6],
    ];
    B({
      tag: FL_I18N.L("SETUP_AND_CRIME"),
      icon: t("cart"),
      title: FL_I18N.L("MAFIA_SHOPLIFT"),
      close: !0,
      lead: FL_I18N.L("CRIME_AND_WHICH_STORE_DO_YOU_WANT"),
      html:
        W(
          "mfShop",
          FL_I18N.L("MAFIA_PICK_A_STORE"),
          e.map((e) => e[0].replace(/^an? /, "").replace(/^./, (e) => e.toUpperCase())),
        ) + `<button class="jm-apply ev-btn" id="mfGo">${FL_I18N.L("MAFIA_STEAL_SOMETHING")}</button>`,
      mount: (t, a) => {
        t.querySelector("#mfGo").onclick = () => {
          const [t, [n, o], i] = e[q("mfShop")];
          if ((a(), screen.classList.remove("open"), mischief(), chance(i + ne())))
            return oe(rint(n, o), FL_I18N.L("MAFIA_SHOPLIFTING_FROM", { T: t }));
          busted("shoplifting", 1);
        };
      },
    });
  }
  function me() {
    const e = [
      [FL_I18N.L("MONEY_AND_MORNING"), 0.18, 1],
      [FL_I18N.L("MAFIA_AFTERNOON"), 0.22, 1.2],
      [FL_I18N.L("MAFIA_EVENING"), 0.28, 1.5],
      [FL_I18N.L("AVATAR_AND_MIDNIGHT"), 0.34, 2],
    ];
    B({
      tag: FL_I18N.L("SETUP_AND_CRIME"),
      icon: t("locomotive"),
      title: FL_I18N.L("CRIME_AND_TRAIN_ROBBERY"),
      close: !0,
      lead: FL_I18N.L("MAFIA_A_CARGO_TRAIN_FULL_OF"),
      html:
        W(
          "mfTime",
          FL_I18N.L("SPIRITS_AND_PICK_YOUR_TIME"),
          e.map((e) => e[0]),
        ) + `<button class="jm-apply ev-btn" id="mfGo">${FL_I18N.L("MAFIA_ROB_THE_TRAIN")}</button>`,
      mount: (t, a) => {
        t.querySelector("#mfGo").onclick = () => {
          const [t, n, o] = e[q("mfTime")];
          if (
            (a(),
            screen.classList.remove("open"),
            mischief(),
            say(FL_I18N.L("MAFIA_I_TRIED_TO_ROB_A", { TO_LOWER_CASE: t.toLowerCase() })),
            chance(n + ne()))
          )
            return ie(rint(3, 6)), oe(100 * Math.round((rint(8e4, 9e5) * o) / 100), FL_I18N.L("MAFIA_ROBBING_A_TRAIN"));
          crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS")), busted(FL_I18N.L("MARKET_HORSES_TRAIN_ROBBERY"), 4);
        };
      },
    });
  }
  function fe() {
    const t = R();
    B({
      tag: FL_I18N.L("SETUP_AND_CRIME"),
      icon: e("extortion"),
      title: FL_I18N.L("SCHOOL_EVENTS_EXTORTION"),
      close: !0,
      lead: FL_I18N.L("MAFIA_EXTORT_A_LOCAL_BUSINESS_OUT"),
      html:
        W(
          "mfBiz",
          FL_I18N.L("CRIME_AND_PICK_YOUR_VICTIM"),
          t.map((e) => `${e.name} (${e.type})`),
        ) +
        `<div class="gm-row"><span class="hr-lab" style="margin:0">${FL_I18N.L("RELATIONSHIPS_AND_AMOUNT")}</span><b id="mfAmt">${usd(100)}</b></div>
         <input type="range" class="gm-range" id="mfRange" min="100" max="25000" step="100" value="100"><button class="jm-apply ev-btn" id="mfGo">${FL_I18N.L("MAFIA_EXTORT_THEM")}</button>`,
      mount: (e, a) => {
        const n = e.querySelector("#mfRange");
        (n.oninput = () => (e.querySelector("#mfAmt").textContent = usd(+n.value))),
          (e.querySelector("#mfGo").onclick = () => {
            const e = t[q("mfBiz")],
              o = +n.value;
            if ((a(), screen.classList.remove("open"), e.last === state.age))
              return notice(FL_I18N.L("SCHOOL_EVENTS_EXTORTION"), FL_I18N.L("MAFIA_YOU_VE_ALREADY_SHAKEN_DOWN", { NAME: e.name }), null, !0);
            (e.last = state.age), mischief(), ye(e, o, 0);
          });
      },
    });
  }
  function ye(t, a, n, o) {
    const i = m(),
      r = t.owner,
      s = `${r.first} ${r.last}`,
      c = Math.max(0.05, (t.fear + i.notoriety / 3 - t.grit / 2) / 100 - a / 6e4),
      l = Math.random(),
      u = o ? o.offer : 100 * Math.round((a * (0.2 + 0.5 * Math.random())) / 100),
      d = o ? o.kind : l < c ? "full" : l < c + 0.45 && u >= 100 ? "counter" : "refuse",
      h = n ? "" : `${FL_I18N.L("MAFIA_YOU_WALKED_INTO_AND_DEMANDED", { NAME: t.name, USD: usd(a), S: s })}<br><br>`,
      f =
        "full" === d
          ? FL_I18N.L("MAFIA_NERVOUSLY_AGREED_TO_PAY_YOU", { FIRST: r.first, USD: usd(a) })
          : "counter" === d
            ? FL_I18N.L("MAFIA_SAYS_CAN_T_AFFORD_THAT", { FIRST: r.first, T: T(r), USD: usd(u) })
            : FL_I18N.L("MAFIA_REFUSES_TO_PAY_YOU_A", { FIRST: r.first }),
      y = [];
    "refuse" !== d && y.push([FL_I18N.L("MAFIA_TAKE_THE", { USD: usd("full" === d ? a : u) }), () => be(t, "full" === d ? a : u)]);
    const p = () => ye(t, a, n, { kind: d, offer: u });
    y.push(
      [
        FL_I18N.L("MAFIA_SCARE_THEM"),
        () =>
          $e(FL_I18N.L("MAFIA_SCARE"), e("angry"), FL_I18N.L("MAFIA_HOW_WILL_YOU_SCARE", { S: s }), pe, FL_I18N.L("MAFIA_SCARE_THEM"), p, ([, e, o]) => {
            const i = e.replace("{n}", s);
            if (((t.fear = g(t.fear + 8 * o + rint(5, 12))), ie(o), chance(0.03 + 0.05 * o)))
              return (
                say(FL_I18N.L("MAFIA_I_AND_CALLED_THE_POLICE", { I: i, T: T(r) })),
                busted(o >= 3 ? "assault" : "extortion", o >= 3 ? 3 : 2)
              );
            const c = t.fear >= 75 ? 0.7 : t.fear >= 50 ? 0.45 : 0.2;
            return chance(c)
              ? (say(FL_I18N.L("MAFIA_I_UNTIL_AGREED_TO_PAY", { I: i, T: T(r) })), be(t, a))
              : n < 2
                ? (say(`I ${i}.`), ye(t, a, n + 1))
                : void F(
                    FL_I18N.L("RELATIONSHIPS_AND_NO_LUCK"),
                    FL_I18N.L("MAFIA_YOU_BUT_STILL_WON_T", { I: i, FIRST: r.first }),
                    FL_I18N.L("MAFIA_I_BUT_STILL_WOULDN_T", { I: i, T: T(r) }),
                  );
          }),
      ],
      [
        FL_I18N.L("MAFIA_SHAKE_THEM_DOWN"),
        () =>
          $e(
            FL_I18N.L("MAFIA_SHAKEDOWN"),
            e("extortion"),
            FL_I18N.L("MAFIA_HOW_WILL_YOU_SHAKE_DOWN", { S: s }),
            ge,
            FL_I18N.L("MAFIA_SHAKE_THEM_DOWN"),
            p,
            ([, e]) => {
              const n = e.replace("{n}", s);
              return (
                (SND.mfShake.currentTime = 0),
                play("mfShake"),
                (t.fear = g(t.fear + rint(15, 30))),
                ie(rint(4, 8)),
                chance(0.15)
                  ? (say(FL_I18N.L("MAFIA_I_AND_CALLED_THE_POLICE_2", { N: n, T: T(r) })), busted("assault", 3))
                  : chance(t.fear >= 30 && t.fear <= 75 ? 0.7 : 0.5)
                    ? (say(FL_I18N.L("MAFIA_I_UNTIL_PAID_UP", { N: n, T: T(r) })),
                      be(t, "counter" === d ? Math.max(u, 100 * Math.round((0.8 * a) / 100)) : a))
                    : void F(
                        FL_I18N.L("MAFIA_TOUGH_COOKIE"),
                        FL_I18N.L("MAFIA_YOU_BUT_STILL_WOULDN_T", { N: n, FIRST: r.first }),
                        FL_I18N.L("MAFIA_I_BUT_STILL_WOULDN_T_2", { N: n, T: T(r) }),
                      )
              );
            },
          ),
      ],
      [
        FL_I18N.L("MAFIA_WHACK_THEM_OUT"),
        () =>
          te(FL_I18N.L("MAFIA_WHACK"), s, (e) => {
            (SND.mfShot.currentTime = 0),
              play("mfShot"),
              ie(rint(10, 16)),
              say(FL_I18N.L("MAFIA_I_THE_OWNER_OF", { REPLACE: e.replace("{v}", s), NAME: t.name }));
            const a = N();
            (a.type = t.type),
              Object.assign(t, { owner: a.owner, fear: rint(20, 60), grit: a.grit }),
              chance(0.2) && setTimeout(() => arrest("murder"), 900),
              notice(
                FL_I18N.L("MAFIA_WHACKED"),
                `${FL_I18N.L("CRIME_AND_YOU", { REPLACE: e.replace("{v}", s) })}<br><br>${FL_I18N.L("MAFIA_WILL_BE_UNDER_NEW_OWNERSHIP", { NAME: t.name })}`,
                null,
                !0,
              );
          }),
      ],
      [
        FL_I18N.L("MAFIA_LEAVE_THEM_ALONE"),
        () => F(FL_I18N.L("SCHOOL_EVENTS_EXTORTION"), FL_I18N.L("MAFIA_YOU_LEFT_ALONE", { NAME: t.name }), FL_I18N.L("MAFIA_I_DECIDED_TO_LEAVE_ALONE", { S: s })),
      ],
    ),
      B({
        tag: FL_I18N.L("JOBS_BUSINESS_OWNER"),
        person: { name: s, look: r.look, g: r.g, age: w(r), mood: "refuse" === d ? "angry" : "sad" },
        icon: e("extortion"),
        title: FL_I18N.L("SCHOOL_EVENTS_EXTORTION"),
        lead: `${h}${f}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        rows: [[FL_I18N.L("KID_EVENTS_BUSINESS"), `${t.name} (${t.type})`]],
        bars: [[FL_I18N.L("MAFIA_FEAR"), t.fear, b]],
        choices: y,
        surprise: !0,
      });
  }
  const pe = [
      [FL_I18N.L("MAFIA_SLASH_THEIR_TIRES"), "slashed {n}'s tires", 1],
      [FL_I18N.L("MAFIA_SMASH_THEIR_CAR_WINDOWS"), "smashed the windows of {n}'s car", 1],
      [FL_I18N.L("MAFIA_KEY_THEIR_CAR"), "keyed {n}'s car", 1],
      [FL_I18N.L("MAFIA_SMASH_THEIR_PHONE"), "smashed {n}'s phone", 1],
      [FL_I18N.L("MAFIA_TORCH_THEIR_YARD"), "torched {n}'s yard", 2],
      [FL_I18N.L("MAFIA_GLUE_THEIR_LIPS_SHUT"), "glued {n}'s lips shut", 2],
      [FL_I18N.L("MAFIA_THROW_THEM_OUT_A_WINDOW"), "threw {n} out a window", 3],
      [FL_I18N.L("MAFIA_TORCH_THEIR_SPOUSE"), "set {n}'s spouse on fire", 3],
    ],
    ge = [
      [FL_I18N.L("MAFIA_SLEDGEHAMMER_TO_THE_KNEECAP"), "took a sledgehammer to {n}'s kneecap"],
      [FL_I18N.L("MAFIA_PULL_OUT_THEIR_TEETH"), "pulled out some of {n}'s teeth"],
      [FL_I18N.L("MAFIA_RIP_OFF_THEIR_TOENAILS"), "ripped off {n}'s toenails"],
      [FL_I18N.L("MAFIA_STEP_ON_THEIR_GENITALS"), "stepped on {n}'s genitals"],
      [FL_I18N.L("MAFIA_CUT_OFF_THEIR_EAR"), "cut off {n}'s ear"],
      [FL_I18N.L("MAFIA_DRAG_THEM_BEHIND_A_CAR"), "dragged {n} behind a car"],
      [FL_I18N.L("MAFIA_GIVE_THEM_A_BLACK_EYE"), "gave {n} a black eye"],
      [FL_I18N.L("MAFIA_BREAK_A_LIMB"), "broke one of {n}'s limbs"],
    ];
  function $e(e, t, a, n, o, i, r) {
    B({
      tag: FL_I18N.L("SETUP_AND_CRIME"),
      icon: t,
      title: e,
      close: i,
      lead: a,
      html:
        W(
          "mfXm",
          FL_I18N.L("CRIME_AND_PICK_YOUR_METHOD"),
          n.map((e) => e[0]),
        ) + `<button class="jm-apply ev-btn" id="mfXgo">${o}</button>`,
      mount: (e, t) => {
        e.querySelector("#mfXgo").onclick = () => {
          const e = n[q("mfXm")];
          t(), r(e);
        };
      },
    });
  }
  function be(e, t) {
    const a = `${e.owner.first} ${e.owner.last}`;
    say(FL_I18N.L("MAFIA_PAID_ME_IN_PROTECTION_MONEY", { A: a, USD: usd(t) })),
      chance(0.08) &&
        queuePopup(() => {
          say(FL_I18N.L("MAFIA_REPORTED_ME_TO_THE_POLICE", { A: a })), busted("extortion", 2);
        }),
      oe(t, `extorting ${e.name}`);
  }
  function ke() {
    const e = m(),
      t = j();
    return (
      0.35 * e.standing +
      0.2 * e.notoriety +
      0.2 * (t ? t.rel : 50) +
      0.15 * Math.min(100, e.yearIncome / 1e3) +
      0.1 * Math.min(100, 10 * (state.age - e.rankSince))
    );
  }
  function we() {
    const t = m(),
      o = j(),
      i = chance(0.5)
        ? {
            name: `${uname(chance(0.8) ? "m" : "f")} ${any(LAST)}`,
            desc: FL_I18N.L("MAFIA_A_WHO_OWES_THE_FAMILY", { ANY: any(["bookie", FL_I18N.L("MAFIA_LOAN_SHARK"), FL_I18N.L("MAFIA_NIGHTCLUB_OWNER"), FL_I18N.L("MAFIA_UNION_BOSS"), FL_I18N.L("MAFIA_CITY_COUNCILMAN"), FL_I18N.L("MAFIA_BAR_OWNER")]) }),
          }
        : {
            name: `${any(n[a[t.syn].lang][0])} ${any(n[a[t.syn].lang][2])}`,
            desc: FL_I18N.L("MAFIA_A_MEMBER_OF_A_RIVAL"),
          };
    B({
      tag: h(4, o.g, t.syn),
      person: P(o),
      icon: e("family"),
      title: FL_I18N.L("MAFIA_CONTRACT"),
      surprise: !0,
      lead: `${FL_I18N.L("MAFIA_HAS_GIVEN_YOU_A_CONTRACT", { V: v(o), NAME: i.name, DESC: i.desc })}<br><br>${FL_I18N.L("MAFIA_PULL_IT_OFF_AND_YOU")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          FL_I18N.L("MAFIA_ACCEPT_THE_CONTRACT"),
          () =>
            te(FL_I18N.L("MAFIA_CONTRACT"), i.name, (e) => {
              mischief();
              const a = Math.random();
              return a < 0.6 + t.notoriety / 400
                ? ((SND.mfShot.currentTime = 0),
                  play("mfShot"),
                  ie(rint(12, 20)),
                  (t.contract = state.age),
                  (t.standing = g(t.standing + 10)),
                  say(FL_I18N.L("MAFIA_I_ON_A_CONTRACT_FOR", { REPLACE: e.replace("{v}", i.name), P: p() })),
                  notice(FL_I18N.L("MAFIA_CONTRACT_COMPLETE"), FL_I18N.L("CRIME_AND_YOU", { REPLACE: e.replace("{v}", i.name) }), () => queuePopup(ve), !0),
                  void (chance(0.1) && setTimeout(() => arrest("murder"), 900)))
                : a < 0.8
                  ? ((t.standing = g(t.standing - 12)),
                    say(FL_I18N.L("MAFIA_I_BOTCHED_THE_CONTRACT_ON", { NAME: i.name })),
                    notice(FL_I18N.L("CRIME_AND_BOTCHED"), FL_I18N.L("MAFIA_GOT_AWAY_THE_IS_DISAPPOINTED", { NAME: i.name, P: p() }), null, !0))
                  : a < 0.9
                    ? (say(FL_I18N.L("MAFIA_FOUGHT_BACK_AND_NEARLY_KILLED", { NAME: i.name })),
                      (state.stats.Health = clamp(state.stats.Health - rint(30, 55))),
                      hurt(),
                      renderStats(),
                      state.stats.Health <= 0 || chance(0.25)
                        ? setTimeout(
                            () => die(FL_I18N.L("MAFIA_BEING_KILLED_BY_DURING_A", { NAME: i.name })),
                            300,
                          )
                        : notice(FL_I18N.L("CRIME_AND_FOUGHT_BACK"), FL_I18N.L("MAFIA_FOUGHT_BACK_AND_NEARLY_KILLED_2", { NAME: i.name }), null, !0))
                    : (say(FL_I18N.L("MAFIA_I_WAS_CAUGHT_TRYING_TO", { NAME: i.name })), void busted(FL_I18N.L("CRIME_AND_ATTEMPTED_MURDER"), 4));
            }),
        ],
        [
          FL_I18N.L("MAFIA_DECLINE_THE_CONTRACT"),
          () => {
            (t.standing = g(t.standing - 8)),
              t.refused++,
              F(
                FL_I18N.L("CHURCH_DECLINED"),
                FL_I18N.L("MAFIA_YOU_DECLINED_THE_CONTRACT_WON", { V: v(o) }),
                FL_I18N.L("MAFIA_I_DECLINED_A_CONTRACT_FROM", { P: p() }),
              );
          },
        ],
      ],
    });
  }
  function ve() {
    const t = m();
    f() &&
      B({
        tag: FL_I18N.L("SETUP_AND_CRIME"),
        icon: e(a[t.syn].ico),
        title: FL_I18N.L("MAFIA_OATH"),
        surprise: !0,
        lead: `${FL_I18N.L("MAFIA_BEFORE_YOU_BECOME_A_MADE", { P: p() })}<br><br>${FL_I18N.L("MAFIA_WILL_YOU_TAKE_THE_OATH")}`,
        choices: [
          [
            FL_I18N.L("JOBS_AND_TAKE_THE_OATH"),
            () => {
              (t.oath = !0), say(FL_I18N.L("MAFIA_I_TOOK_THE_OATH_OF", { P: p() })), Se(1);
            },
          ],
          [
            FL_I18N.L("MAFIA_EXPLAIN_THAT_I_CAN_T"),
            () => {
              (t.standing = g(t.standing - 20)),
                say(FL_I18N.L("MAFIA_I_REFUSED_TO_TAKE_THE", { P: p() })),
                notice(
                  FL_I18N.L("LIFE_EVENTS_INSULTED"),
                  FL_I18N.L("MAFIA_THE_IS_INSULTED_THAT_YOU", { P: p() }),
                  null,
                  !0,
                );
            },
          ],
        ],
      });
  }
  function Se(t) {
    const n = m(),
      o = $();
    if (
      ((n.rank = t),
      (n.rankSince = state.age),
      (n.standing = g(Math.max(n.standing, 55))),
      (n.vacant = !1),
      (n.pendingPromo = null),
      t >= 3)
    ) {
      const e = M().find((e) => e.rank === t);
      e && (e.rank = t - 1);
    }
    if (4 === t) {
      const e = M().find((e) => 4 === e.rank);
      e && X(e, FL_I18N.L("MAFIA_STEPPED_DOWN"));
    }
    z(),
      (SND.mfCock.currentTime = 0),
      play("mfCock"),
      say(FL_I18N.L("MAFIA_I_WAS_PROMOTED_FROM_TO", { O: o, VALUE: $(), P: p() })),
      B({
        you: !0,
        icon: e(u[t]),
        title: $(),
        lead: FL_I18N.L("MAFIA_YOU_HAVE_BEEN_PROMOTED_BY", { P: p() }),
        leftRows: !0,
        rows: [
          [FL_I18N.L("MAFIA_NEW_RANK"), $()],
          [FL_I18N.L("MAFIA_SYNDICATE"), `${y()} (${a[n.syn].t})`],
          [FL_I18N.L("MAFIA_YEARS_IN_SYNDICATE"), state.age - n.joined],
        ],
        bars: [
          [FL_I18N.L("CRIME_AND_NOTORIETY"), n.notoriety, b],
          [FL_I18N.L("MAFIA_STANDING"), n.standing],
        ],
        ok: () => {},
      });
  }
  function Te(e) {
    const t = m();
    (t.active = !1),
      (t.ci = null),
      e && say(e),
      state.job && state.job.mafia && (state.job = null),
      renderAvatar(),
      renderStats();
  }
  const Ce = () => any([3, 4, 4, 4, 5]),
    Ie = [
      [3, 7],
      [5, 10],
      [8, 15],
      [11, 20],
      [15, 25],
    ],
    Ae = "emoji/1f4dd.png",
    Me = () => {
      const e = j();
      return e ? h(4, e.g, m().syn) : "boss";
    },
    je = (e) =>
      `<div class="ev-bars nb"><b>${FL_I18N.L("MAFIA_EVIDENCE")}</b><i><u style="width:${Math.max(e, 2)}%;background:#2fa03b"></u></i></div>`;
  function Ye(e, t) {
    (m().ci = {
      ev: 0,
      start: state.age,
      until: state.age + t,
      J: e ? { crime: e.crime, lo: e.lo, hi: e.hi, dp: !!e.dp } : null,
      tried: {},
      susp: {},
      warned: {},
    }),
      say(FL_I18N.L("MAFIA_I_BECAME_A_CONFIDENTIAL_INFORMANT", { P: p() })),
      renderAvatar(),
      notice(
        FL_I18N.L("MAFIA_CONFIDENTIAL_INFORMANT"),
        `${FL_I18N.L("MAFIA_YOU_ARE_NOW_WORKING_UNDERCOVER", { P: p(), T: t, VALUE: e ? FL_I18N.L("MAFIA_YOUR_CHARGES_ARE_ON_HOLD") : "" })}<br><br>${FL_I18N.L("MAFIA_GO_TO_FAMILY_PICK_A")}`,
        null,
        !0,
      );
  }
  const Le = [
      "You secretly recorded {n} discussing a money-laundering operation.",
      "{n} bragged about a shakedown while you had a wire on.",
      "You copied a page from {n}'s ledger while {he} was in the bathroom.",
      "{n} told you exactly where the Family hides its cash.",
      "You photographed {n} handing an envelope to a crooked cop.",
    ],
    xe = [
      "{n} revealed details about a major shipment of stolen goods.",
      "{n} let slip who ordered the last hit.",
      "{n} walked you through how the Family launders its money.",
    ];
  function Ee(e) {
    const t = m(),
      a = t.ci,
      n = v(e);
    screen.classList.remove("open"), (a.tried[e.id] = state.age);
    const o = 0.08 * ((a.susp[e.id] = (a.susp[e.id] || 0) + 1) - 1) + (e.rel < 30 ? 0.1 : 0) + 0.02 * e.rank;
    if (chance(0.04 + 0.6 * o))
      return (
        say(FL_I18N.L("MAFIA_CAUGHT_ME_GATHERING_EVIDENCE_FOR", { N: n })),
        notice(
          FL_I18N.L("MAFIA_DISCOVERED"),
          FL_I18N.L("MAFIA_CAUGHT_YOU_GATHERING_EVIDENCE_FOR", { N: n }),
          () => queuePopup(() => He(e)),
          !0,
        )
      );
    const i = Math.max(
        0.05,
        Math.min(0.9, 0.25 + e.rel / 150 + t.standing / 400 - 0.04 * e.rank + (e.rat ? 0.2 : 0)),
      ),
      r = () => {
        if (a.ev >= 100) return queuePopup(Fe);
        chance(0.05 + 0.5 * o) &&
          (a.susp[e.id]++,
          queuePopup(() =>
            notice(
              FL_I18N.L("MAFIA_SUSPICIOUS"),
              FL_I18N.L("MAFIA_NOTICED_YOU_ASKING_UNUSUALLY_DETAILED", { N: n, I: I(e) }),
              null,
              !0,
            ),
          ));
      };
    if (!chance(i))
      return (
        (e.rel = clamp(e.rel - rint(2, 6))),
        chance(0.5)
          ? (say(FL_I18N.L("MAFIA_REFUSED_TO_TALK_ABOUT_FAMILY", { N: n })),
            notice(FL_I18N.L("MAFIA_UNCOOPERATIVE"), FL_I18N.L("MAFIA_REFUSED_TO_DISCUSS_ANY_FAMILY", { N: n }), r, !0))
          : (say(FL_I18N.L("MAFIA_I_COULDN_T_DIG_UP", { N: n })),
            notice(
              FL_I18N.L("MAFIA_INSUFFICIENT_EVIDENCE"),
              FL_I18N.L("MAFIA_YOU_COULDN_T_UNCOVER_ANYTHING", { N: n }),
              r,
              !0,
            ))
      );
    const [s, c] = Ie[e.rank],
      l = chance(0.2),
      u = Math.round(rint(s, c) * (l ? 1.5 : 1));
    (a.ev = g(a.ev + u)),
      say(FL_I18N.L("MAFIA_I_COLLECTED_EVIDENCE_AGAINST_FOR", { N: n })),
      notice(
        l ? FL_I18N.L("MAFIA_VALUABLE_EVIDENCE") : FL_I18N.L("MAFIA_EVIDENCE_COLLECTED"),
        ((t) => t.replace(/\{n\}/g, n).replace(/\{he\}/g, T(e)))(any(l ? xe : Le)),
        r,
        !0,
        je(a.ev),
      );
  }
  function He(t) {
    const a = m();
    if (!f() || !a.ci || !t.alive) return;
    const n = v(t);
    B({
      tag: h(t.rank, t.g, a.syn),
      person: { ...P(t), mood: "angry" },
      icon: e("rat"),
      title: FL_I18N.L("CRIME_AND_BUSTED"),
      surprise: !0,
      lead: `${FL_I18N.L("MAFIA_HAS_ACCUSED_YOU_OF_SECRETLY", { N: n })}<br><br>${FL_I18N.L("MAFIA_THREATENS_TO_TELL_THE_THAT", { S: S(t), ME: Me() })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          FL_I18N.L("MILEV_RANGERS_DENY_IT"),
          () => {
            if (chance(0.4 + t.rel / 250 + a.standing / 400))
              return (
                (a.ci.susp[t.id] = 0),
                F(
                  FL_I18N.L("WAR_AND_DROPPED"),
                  FL_I18N.L("MAFIA_BELIEVED_YOU_AND_DROPPED_THE", { N: n }),
                  FL_I18N.L("MAFIA_I_CONVINCED_I_M_NOT", { N: n }),
                )
              );
            say(FL_I18N.L("MAFIA_DIDN_T_BELIEVE_ME_AND", { N: n, ME: Me() })),
              notice(
                FL_I18N.L("WAR_AND_REPORTED"),
                FL_I18N.L("MAFIA_DIDN_T_BELIEVE_YOU_AND", { N: n, ME: Me() }),
                () => queuePopup(Ne),
                !0,
              );
          },
        ],
        [
          FL_I18N.L("MILEV_RAIDERS_ADMIT_IT"),
          () => {
            say(FL_I18N.L("MAFIA_I_ADMITTED_TO_THAT_I", { N: n })),
              notice(FL_I18N.L("MAFIA_ALERTED"), FL_I18N.L("MAFIA_TOLD_THE_REST_OF_THE", { N: n }), () => queuePopup(() => Ne(!0)), !0);
          },
        ],
        [
          FL_I18N.L("MAFIA_WHACK_OUT", { C: C(t) }),
          () =>
            te(FL_I18N.L("MAFIA_WHACK"), n, (e) => {
              const o = e.replace("{v}", n);
              if (chance(0.55 + a.notoriety / 400))
                return (
                  X(t, "whacked"),
                  (SND.mfShot.currentTime = 0),
                  play("mfShot"),
                  ie(10),
                  say(FL_I18N.L("MAFIA_I_BEFORE_COULD_TALK", { O: o, T: T(t) })),
                  chance(0.2)
                    ? (say(FL_I18N.L("MAFIA_THE_POLICE_FOUND_OUT_ABOUT")),
                      void notice(
                        FL_I18N.L("MAFIA_SILENCED"),
                        `${FL_I18N.L("MAFIA_YOU_BEFORE_COULD_TELL_ANYONE", { O: o, T: T(t) })}<br><br>${FL_I18N.L("MAFIA_BUT_THE_POLICE_FOUND_OUT")}`,
                        () => arrest("murder"),
                        !0,
                      ))
                    : notice(FL_I18N.L("MAFIA_SILENCED"), FL_I18N.L("MAFIA_YOU_BEFORE_COULD_TELL_ANYONE", { O: o, T: T(t) }), null, !0)
                );
              if (chance(0.5)) {
                if (
                  ((state.stats.Health = clamp(state.stats.Health - rint(20, 45))),
                  hurt(),
                  renderStats(),
                  say(FL_I18N.L("MAFIA_FOUGHT_BACK_WHEN_I_TRIED", { N: n, C: C(t) })),
                  state.stats.Health <= 0)
                )
                  return setTimeout(() => die(FL_I18N.L("MAFIA_BEING_KILLED_BY", { N: n })), 300);
              } else say(FL_I18N.L("MAFIA_ESCAPED_WHEN_I_TRIED_TO", { N: n, C: C(t) }));
              notice(FL_I18N.L("CRIME_AND_BOTCHED"), FL_I18N.L("MAFIA_GOT_AWAY_AND_RAN_STRAIGHT", { N: n, ME: Me() }), () => queuePopup(Ne), !0);
            }),
        ],
      ],
    });
  }
  function Ne(t) {
    const a = m(),
      n = j();
    if (!f() || state.prison) return;
    if (!n) return Re(t ? 1 : 0.6);
    const o = v(n),
      i = Me();
    B({
      tag: i,
      person: { ...P(n), mood: "angry" },
      icon: e("rat"),
      title: FL_I18N.L("MILEV_GREENBERETS_INTERROGATION"),
      surprise: !0,
      lead: t
        ? `${FL_I18N.L("MAFIA_THE_HAS_SUMMONED_YOU_TO", { I: i, O: o, S: S(n) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`
        : `${FL_I18N.L("MAFIA_THE_HAS_SUMMONED_YOU_TO_2", { I: i, O: o, S: S(n) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          FL_I18N.L("PARENT_EVENTS_DENY_EVERYTHING"),
          () => {
            if (!t && chance(0.3 + a.standing / 200 + n.rel / 300))
              return (
                (a.leak = !1),
                F(FL_I18N.L("MINING_AND_CLEARED"), FL_I18N.L("MAFIA_BELIEVED_YOU_THIS_TIME", { O: o }), FL_I18N.L("MAFIA_I_CONVINCED_I_M_NOT_2", { O: o }))
              );
            Re(0.4);
          },
        ],
        [
          FL_I18N.L("KID_EVENTS_CONFESS"),
          () => {
            say(FL_I18N.L("MAFIA_I_CONFESSED_TO_THAT_I", { O: o })), Re(1);
          },
        ],
        [
          FL_I18N.L("MAFIA_ATTACK", { C: C(n) }),
          () => {
            if (chance(0.25 + a.notoriety / 400))
              return (
                X(n, FL_I18N.L("MAFIA_KILLED_BY_AN_INFORMANT")),
                (SND.mfShot.currentTime = 0),
                play("mfShot"),
                ie(20),
                say(FL_I18N.L("MAFIA_I_ATTACKED_AND_KILLED_DURING", { O: o })),
                Te(FL_I18N.L("MAFIA_I_FLED_THE_AFTER_KILLING", { P: p(), O: o })),
                (a.hunted = state.age),
                (a.ratOut = !0),
                notice(
                  FL_I18N.L("MAFIA_FLED"),
                  FL_I18N.L("MAFIA_YOU_KILLED_AND_FLED_THE", { O: o }),
                  null,
                  !0,
                )
              );
            say(FL_I18N.L("MAFIA_I_ATTACKED_AND_MEN_KILLED", { O: o, I: I(n) })),
              (SND.mfShot.currentTime = 0),
              play("mfShot"),
              setTimeout(() => die(FL_I18N.L("MAFIA_BEING_SHOT_BY_S_MEN", { O: o, C: C(n) })), 300);
          },
        ],
      ],
    });
  }
  function Re(t) {
    const a = m(),
      n = p(),
      o = Math.min(0.9, 0.2 + 0.35 * t + (100 - a.standing) / 300);
    if ((say(FL_I18N.L("MAFIA_THE_FOUND_OUT_I_M", { N: n })), chance(o)))
      return (
        (SND.mfShot.currentTime = 0),
        play("mfShot"),
        B({
          tag: FL_I18N.L("SETUP_AND_CRIME"),
          icon: e("gun"),
          title: FL_I18N.L("PETS_RAT"),
          lead: `${FL_I18N.L("MAFIA_THE_FOUND_OUT_YOU_RE", { N: n })}<br><br>${FL_I18N.L("MAFIA_THEY_TOOK_YOU_FOR_A")}`,
          ok: () => die(FL_I18N.L("MAFIA_BEING_WHACKED_BY_THE_FOR_2", { N: n })),
        })
      );
    const i = chance(0.5);
    if (
      ((state.stats.Health = clamp(state.stats.Health - rint(i ? 40 : 25, i ? 65 : 45))),
      (state.stats.Happiness = clamp(state.stats.Happiness - 20)),
      hurt(),
      Te(
        FL_I18N.L("MAFIA_THE_AND_THREW_ME_OUT", { N: n, VALUE: i ? FL_I18N.L("MAFIA_TORTURED_ME") : FL_I18N.L("MAFIA_BEAT_ME_WITHIN_AN_INCH") }),
      ),
      (a.hunted = state.age),
      (a.ratOut = !0),
      state.stats.Health <= 0)
    )
      return setTimeout(() => die(FL_I18N.L("MAFIA_INJURIES_FROM_BEING_BY_THE", { VALUE: i ? "tortured" : "beaten", N: n })), 300);
    notice(
      FL_I18N.L("PETS_RAT"),
      `${FL_I18N.L("MAFIA_THE_FOUND_OUT_YOU_RE_2", { N: n, L: i ? FL_I18N.L("MAFIA_TORTURED_YOU_FOR_HOURS") : FL_I18N.L("MAFIA_BEAT_YOU_WITHIN_AN_INCH") })}<br><br>${FL_I18N.L("MAFIA_YOUR_DEAL_WITH_THE_POLICE")}`,
      null,
      !0,
    );
  }
  function Be() {
    const e = m();
    if (!e.ci) return;
    const t = e.ci.J,
      a = e.ci.until - e.ci.start,
      n = p();
    (e.ci = null), renderAvatar();
    const o = t ? FL_I18N.L("MAFIA_RACKETEERING_AND", { CRIME: t.crime }) : "racketeering",
      i = 5 + (t ? t.lo : 0),
      r = Math.min(99, 20 + (t ? t.hi : 0)),
      s = !(!t || !t.dp);
    (CHARGES[o] = [i, r, s]),
      say(FL_I18N.L("MAFIA_MY_INFORMANT_AGREEMENT_WAS_TERMINATED", { O: o })),
      B({
        tag: FL_I18N.L("FERTILITY_AND_JUSTICE"),
        icon: "emoji/2696-fe0f.png",
        title: FL_I18N.L("MAFIA_INFORMANT_AGREEMENT_TERMINATED"),
        lead: `${FL_I18N.L("MAFIA_YOU_FAILED_TO_GATHER_SUFFICIENT", { N: n, A: a })}<br><br>${FL_I18N.L("MAFIA_FEDERAL_PROSECUTORS_HAVE_WITHDRAWN_YOUR", { L: t ? FL_I18N.L("MAFIA_RACKETEERING_AND_YOUR_PREVIOUS_CRIMINAL") : "racketeering" })}<br><br>${FL_I18N.L("MAFIA_YOU_WILL_HAVE_TO_APPEAR")}`,
        choices: [
          [
            FL_I18N.L("MAFIA_CONTINUE_TO_COURT"),
            () => {
              state.record++,
                De({ crime: o, lo: i, hi: r, dp: s && state.age >= 18, lean: 0, ciAsked: !0, ciRevoked: !0 });
            },
          ],
        ],
      });
  }
  function Pe(t) {
    const a = m();
    chance(0.5);
    if (1 === t)
      return B({
        tag: FL_I18N.L("FERTILITY_AND_JUSTICE"),
        icon: e("police"),
        title: FL_I18N.L("MAFIA_FINAL_WARNING"),
        lead: `${FL_I18N.L("MAFIA_YOUR_FEDERAL_HANDLER_HAS_WARNED", { P: p() })}<br><br>${FL_I18N.L("MAFIA_IF_YOU_FAIL_TO_BUILD")}`,
        bars: [[FL_I18N.L("MAFIA_EVIDENCE"), a.ci.ev]],
        choices: [[FL_I18N.L("MAFIA_UNDERSTOOD"), () => {}]],
      });
    notice(
      FL_I18N.L("MAFIA_YOUR_HANDLER"),
      FL_I18N.L("MAFIA_YOUR_FEDERAL_HANDLER_REMINDED_YOU", { T: t, P: p(), EV: a.ci.ev }),
      null,
      !0,
      je(a.ci.ev),
    );
  }
  function Fe() {
    const t = m();
    if (!t || !t.ci) return;
    const a = Math.min(M().length, rint(5, 12)),
      n = j(),
      o = p(),
      i = !!t.ci.J;
    M()
      .filter((e) => e.rank >= 2 || chance(0.4))
      .slice(0, a)
      .forEach((e) => {
        (e.alive = !1), (e.how = "convicted");
      }),
      Te(FL_I18N.L("MAFIA_MY_EVIDENCE_HELPED_CONVICT_MEMBERS", { A: a, O: o })),
      i && say(FL_I18N.L("MAFIA_ALL_PENDING_CRIMINAL_CHARGES_AGAINST")),
      "function" == typeof showAchievement &&
        setTimeout(
          () => showAchievement(FL_I18N.L("MAFIA_SNITCHES_GET_RICHES"), FL_I18N.L("MAFIA_COMPLETE_A_CONFIDENTIAL_INFORMANT_CASE")),
          700,
        ),
      B({
        tag: FL_I18N.L("FERTILITY_AND_JUSTICE"),
        icon: e("shield"),
        title: FL_I18N.L("MAFIA_WITNESS_PROTECTION"),
        lead: `${FL_I18N.L("MAFIA_CONGRATULATIONS_THE_EVIDENCE_YOU_PROVIDED", { O: o, VALUE: n ? `, including ${v(n)}` : "" })}<br><br>${FL_I18N.L("MAFIA_THE_AUTHORITIES_HAVE_OFFERED_TO", { VALUE: i ? `${FL_I18N.L("MAFIA_ALL_PENDING_CRIMINAL_CHARGES_AGAINST_2")}<br><br>` : "" })}`,
        choices: [[FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"), () => queuePopup(We)]],
      });
  }
  function We() {
    const t = m(),
      a = Object.keys(COUNTRIES)
        .filter((e) => e !== state.country)
        .sort(() => Math.random() - 0.5)
        .slice(0, 2),
      n = (e) => {
        const t = window.CITIES && CITIES[e];
        return [t && t.length ? any(t) : COUNTRIES[e][1], COUNTRIES[e][0]];
      },
      o = a.map((e) => [e, ...n(e)]);
    B({
      tag: FL_I18N.L("FERTILITY_AND_JUSTICE"),
      icon: e("shield"),
      title: FL_I18N.L("MAFIA_CHOOSE_YOUR_NEW_HOME"),
      surprise: !0,
      lead: `${FL_I18N.L("MAFIA_THE_GOVERNMENT_HAS_OFFERED_YOU")}<br><br>${FL_I18N.L("MAFIA_WHERE_WOULD_YOU_LIKE_TO")}`,
      choices: [
        ...o.map((e) => [
          `${e[1]}, ${e[2]}`,
          () =>
            (([e, a, n]) => {
              const o = `${state.first} ${SURNAME}`;
              leaveCountry(keepHousehold),
                (state.country = e),
                (state.city = a),
                (t.witsec = !0),
                (t.nick = null),
                (t.hunted = null),
                (SURNAME = any(LAST)),
                (state.first = uname(PG())),
                (document.getElementById("pname").textContent = `${state.first} ${SURNAME}`);
              const i = document.querySelector(".phone > .profile .pflag");
              (i.src = `flags/${e}.png`),
                (i.alt = n),
                renderAvatar(),
                renderStats(),
                say(
                  FL_I18N.L("MAFIA_I_ENTERED_THE_WITNESS_PROTECTION", { A: a, N: n, O: o, FIRST: state.first, SURNAME: SURNAME }),
                ),
                notice(
                  FL_I18N.L("MAFIA_NEW_IDENTITY"),
                  `${FL_I18N.L("MAFIA_YOU_ARE_NOW_LIVING_IN", { FIRST: state.first, SURNAME: SURNAME, A: a, N: n })}<br><br>${FL_I18N.L("MAFIA_YOUR_SPOUSE_AND_CHILDREN_CAME")}`,
                  null,
                  !0,
                );
            })(e),
        ]),
        [
          FL_I18N.L("MAFIA_TAKE_MY_CHANCES_AT_HOME"),
          () => {
            (t.hunted = state.age),
              (t.ratOut = !0),
              say(FL_I18N.L("MAFIA_I_TURNED_DOWN_WITNESS_PROTECTION")),
              notice(FL_I18N.L("FAMILY_TREE_BRAVE"), FL_I18N.L("MAFIA_YOU_DECIDED_TO_STAY_PUT"), null, !0);
          },
        ],
      ],
    });
  }
  function qe() {
    m();
    const t = p();
    if (state.dead || state.prison) return;
    const a = chance(0.85) ? "m" : "f",
      n = "f" === a ? "her" : "him",
      o = "f" === a ? FL_I18N.L("LIFE_EVENTS_SHE") : "He",
      i = (e) => {
        if (chance(0.3))
          return (
            say(e),
            (SND.mfShot.currentTime = 0),
            play("mfShot"),
            setTimeout(() => die(FL_I18N.L("MAFIA_BEING_WHACKED_BY_THE_FOR_3", { T: t })), 300)
          );
        (state.stats.Health = clamp(state.stats.Health - rint(20, 45))),
          hurt(),
          renderStats(),
          F(FL_I18N.L("MAFIA_ATTACKED"), FL_I18N.L("MAFIA_THE_FORMER_MEMBER_ATTACKED_YOU", { T: t }), FL_I18N.L("MAFIA_I_SURVIVED_2", { E: e }));
      },
      r = Math.random();
    return r < 0.5
      ? B({
          tag: FL_I18N.L("SETUP_AND_CRIME"),
          icon: e("family"),
          title: FL_I18N.L("MAFIA_OLD_FRIENDS"),
          surprise: !0,
          lead: `${FL_I18N.L("MAFIA_WHILE_RETURNING_HOME_YOU_NOTICE", { T: t, O: o })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
          choices: [
            [
              FL_I18N.L("KID_EVENTS_RUN_AWAY"),
              () =>
                chance(0.55)
                  ? F(FL_I18N.L("MARKET_HORSES_ESCAPED"), FL_I18N.L("MAFIA_YOU_GOT_AWAY"), FL_I18N.L("MAFIA_I_RAN_FROM_A_FORMER", { T: t }))
                  : i(FL_I18N.L("MAFIA_A_FORMER_MEMBER_CAUGHT_ME", { T: t })),
            ],
            [
              FL_I18N.L("MAFIA_REASON_WITH", { N: n }),
              () =>
                chance(0.3)
                  ? F(
                      FL_I18N.L("MAFIA_TALKED_DOWN"),
                      FL_I18N.L("MAFIA_YOU_TALKED_YOUR_WAY_OUT"),
                      FL_I18N.L("MAFIA_I_REASONED_WITH_A_FORMER", { T: t }),
                    )
                  : i(FL_I18N.L("MAFIA_REASONING_WITH_A_FORMER_MEMBER", { T: t })),
            ],
            [
              FL_I18N.L("MAFIA_BEG_FOR_FORGIVENESS"),
              () =>
                chance(0.25)
                  ? F(FL_I18N.L("MAFIA_SPARED"), FL_I18N.L("MAFIA_LET_YOU_GO_WITH_A", { O: o }), FL_I18N.L("MAFIA_A_FORMER_MEMBER_SPARED_ME", { T: t }))
                  : i(FL_I18N.L("MAFIA_BEGGING_DIDN_T_WORK_ON", { T: t })),
            ],
            [
              FL_I18N.L("MAFIA_ATTACK_2", { N: n }),
              () =>
                chance(0.45)
                  ? (ie(6),
                    F(
                      FL_I18N.L("WAR_AND_VICTORY"),
                      FL_I18N.L("MAFIA_YOU_FOUGHT_OFF_THE_FORMER", { T: t }),
                      FL_I18N.L("MAFIA_I_FOUGHT_OFF_A_FORMER", { T: t }),
                    ))
                  : i(FL_I18N.L("MAFIA_A_FORMER_MEMBER_BEAT_ME", { T: t })),
            ],
          ],
        })
      : r < 0.8
        ? B({
            tag: FL_I18N.L("SETUP_AND_CRIME"),
            icon: "emoji/1f4e6.png",
            title: FL_I18N.L("MAFIA_SUSPICIOUS_PACKAGE"),
            surprise: !0,
            lead: `${FL_I18N.L("MAFIA_A_PACKAGE_WITH_NO_RETURN")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
            choices: [
              [
                FL_I18N.L("MAFIA_OPEN_IT"),
                () => {
                  if (chance(0.4))
                    return (
                      say(FL_I18N.L("MAFIA_A_PACKAGE_BOMB_EXPLODED_IN")),
                      chance(0.4)
                        ? setTimeout(() => die(FL_I18N.L("MAFIA_A_PACKAGE_BOMB_SENT_BY")), 300)
                        : ((state.stats.Health = clamp(state.stats.Health - rint(30, 60))),
                          hurt(),
                          F(FL_I18N.L("MAFIA_BOOM"), FL_I18N.L("MAFIA_THE_PACKAGE_EXPLODED_YOU_SURVIVED"), ""))
                    );
                  F(
                    FL_I18N.L("CRIME_AND_PHEW"),
                    FL_I18N.L("MAFIA_IT_WAS_AN_ALARM_CLOCK"),
                    FL_I18N.L("MAFIA_A_THREATENING_PACKAGE_FROM_THE"),
                  );
                },
              ],
              [
                FL_I18N.L("WORK_EVENTS_CALL_THE_POLICE"),
                () =>
                  F(
                    FL_I18N.L("MAFIA_BOMB_SQUAD"),
                    FL_I18N.L("MAFIA_THE_BOMB_SQUAD_TOOK_THE"),
                    FL_I18N.L("MAFIA_THE_POLICE_REMOVED_A_BOMB"),
                  ),
              ],
              [
                FL_I18N.L("MAFIA_THROW_IT_IN_THE_TRASH"),
                () =>
                  chance(0.25)
                    ? ((state.stats.Health = clamp(state.stats.Health - rint(10, 25))),
                      hurt(),
                      F(
                        FL_I18N.L("MAFIA_BOOM"),
                        FL_I18N.L("MAFIA_THE_TRASH_CAN_EXPLODED_AS"),
                        FL_I18N.L("MAFIA_A_BOMB_WENT_OFF_IN"),
                      ))
                    : F(FL_I18N.L("SOCIAL_ACCOUNTS_GONE"), FL_I18N.L("MAFIA_YOU_THREW_THE_PACKAGE_AWAY"), FL_I18N.L("MAFIA_I_THREW_AWAY_A_SUSPICIOUS")),
              ],
            ],
          })
        : (say(FL_I18N.L("MAFIA_I_GOT_A_THREATENING_LETTER", { T: t })),
          (state.stats.Happiness = clamp(state.stats.Happiness - rint(5, 12))),
          renderStats(),
          void notice(
            FL_I18N.L("SCHOOL_EVENTS_THREAT"),
            `${FL_I18N.L("MAFIA_YOU_FOUND_A_NOTE_SLIPPED")}<br><br>${FL_I18N.L("MAFIA_IT_S_SIGNED_BY_THE", { T: t })}`,
            null,
            !0,
          ));
  }
  const De = window.charges;
  window.charges = function (t) {
    const a = m();
    if (a && a.ci && !t.ciRevoked) {
      const n = a.ci.J;
      (a.ci = null), renderAvatar(), (t.ciRevoked = t.ciAsked = !0);
      let o = t;
      if (n) {
        const e = FL_I18N.L("MAFIA_AND", { CRIME: t.crime, CRIME_2: n.crime }),
          a = t.lo + n.lo,
          i = Math.min(99, t.hi + n.hi),
          r = !(!t.dp && !n.dp);
        (CHARGES[e] = [a, i, r]),
          (o = {
            crime: e,
            lo: a,
            hi: i,
            dp: r && state.age >= 18,
            lean: t.lean || 0,
            ciRevoked: !0,
            ciAsked: !0,
          });
      }
      return (
        chance(0.3) && (a.leak = !0),
        say(FL_I18N.L("MAFIA_MY_INFORMANT_DEAL_WAS_REVOKED", { CRIME: t.crime })),
        B({
          tag: FL_I18N.L("FERTILITY_AND_JUSTICE"),
          icon: e("police"),
          title: FL_I18N.L("MAFIA_DEAL_REVOKED"),
          lead: `${FL_I18N.L("MAFIA_YOU_WERE_ARRESTED_FOR_WHILE", { CRIME: t.crime })}<br><br>${FL_I18N.L("MAFIA_THE_AUTHORITIES_HAVE_REVOKED_YOUR", { VALUE: n ? `<br><br>${FL_I18N.L("MAFIA_YOUR_ORIGINAL_CHARGE_OF_IS", { CRIME: n.crime })}` : "" })}`,
          choices: [[FL_I18N.L("MAFIA_CONTINUE_TO_COURT"), () => De.call(this, o)]],
        })
      );
    }
    if (a && a.active && !a.ci && !t.ciAsked && state.age >= 18) {
      t.ciAsked = !0;
      const n = Ce(),
        o = t.dp
          ? FL_I18N.L("CRIME_AND_ARE_FACING_THE_DEATH_PENALTY")
          : FL_I18N.L("MAFIA_ARE_FACING_UP_TO_YEAR", { HI: t.hi, VALUE: 1 === t.hi ? "" : "s" });
      return B({
        tag: FL_I18N.L("SETUP_AND_CRIME"),
        icon: e("rat"),
        title: FL_I18N.L("MAFIA_INFORMANT"),
        surprise: !0,
        lead: `${FL_I18N.L("MAFIA_YOU_VE_BEEN_CHARGED_WITH", { CRIME: t.crime, O: o })}<br><br>${FL_I18N.L("MAFIA_THE_PROSECUTION_HAS_OFFERED_YOU", { P: p() })}<br><br>${FL_I18N.L("MAFIA_YOU_WILL_HAVE_YEARS_TO", { N: n })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [FL_I18N.L("MAFIA_AGREE_TO_BECOME_AN_INFORMANT"), () => Ye(t, n)],
          [
            FL_I18N.L("MAFIA_REFUSE_TO_BE_A_RAT"),
            () => {
              say(FL_I18N.L("MAFIA_I_REFUSED_TO_BECOME_AN")), (a.standing = g(a.standing + 5)), De.call(this, t);
            },
          ],
        ],
      });
    }
    return De.apply(this, arguments);
  };
  const Ge = [
      FL_I18N.L("MAFIA_A_DIVERSITY_SENSITIVITY_TRAINING_SEMINAR"),
      FL_I18N.L("MAFIA_A_PAINTBALL_TOURNAMENT"),
      FL_I18N.L("MAFIA_AN_ESCAPE_ROOM"),
      FL_I18N.L("MAFIA_A_BOWLING_NIGHT"),
      FL_I18N.L("MAFIA_A_PASTA_MAKING_CLASS"),
      FL_I18N.L("MAFIA_A_TRUST_FALL_RETREAT"),
      FL_I18N.L("MAFIA_KARAOKE_NIGHT"),
      FL_I18N.L("MAFIA_AXE_THROWING"),
      FL_I18N.L("MAFIA_A_ROPES_COURSE"),
    ],
    Oe = [
      [FL_I18N.L("MAFIA_LAUNDROMAT"), FL_I18N.L("MAFIA_SPOTLESS"), FL_I18N.L("MAFIA_CLEAN_HANDS"), FL_I18N.L("MAFIA_SPIN_CYCLE")],
      [FL_I18N.L("JOBS_PIZZERIA"), FL_I18N.L("MAFIA_NONNA_S_KITCHEN"), FL_I18N.L("MAFIA_SLICE_OF_LIFE"), FL_I18N.L("PARENT_EVENTS_FAMILY_RECIPE")],
      [FL_I18N.L("JOBS_CAR_WASH"), FL_I18N.L("MAFIA_SQUEAKY_CLEAN"), FL_I18N.L("MAFIA_SUDS_CITY"), FL_I18N.L("MAFIA_SHINE_ON")],
      [FL_I18N.L("MAFIA_WASTE_MANAGEMENT"), FL_I18N.L("MAFIA_CLEAN_STREETS"), FL_I18N.L("MAFIA_GREEN_BIN"), FL_I18N.L("MAFIA_NO_TRACE")],
    ],
    Je = [
      "fishing",
      FL_I18N.L("MAFIA_JOGGING_IN_THE_PARK"),
      FL_I18N.L("MAFIA_GROCERY_SHOPPING"),
      FL_I18N.L("MAFIA_WALKING_MY_DOG"),
      FL_I18N.L("MAFIA_PUMPING_GAS"),
      FL_I18N.L("MAFIA_LEAVING_CHURCH"),
      FL_I18N.L("MAFIA_GETTING_A_HAIRCUT"),
    ];
  function ze(t) {
    const o = m(),
      i = Y();
    if (!i) return;
    const r = any(
        {
          threat: [
            "a barber",
            "a bookie",
            FL_I18N.L("MAFIA_A_DRY_CLEANER"),
            FL_I18N.L("MAFIA_A_RESTAURANT_OWNER"),
            FL_I18N.L("MAFIA_A_UNION_REP"),
            FL_I18N.L("MAFIA_A_CITY_INSPECTOR"),
            "a jeweler",
          ],
          hit: ["a snitch", FL_I18N.L("MAFIA_A_RIVAL_SOLDIER"), FL_I18N.L("MAFIA_A_LOAN_SHARK"), FL_I18N.L("MAFIA_A_CROOKED_COP"), FL_I18N.L("MAFIA_A_NIGHTCLUB_OWNER")],
          spy: [FL_I18N.L("MAFIA_A_RIVAL_CAPTAIN"), FL_I18N.L("MAFIA_A_CITY_COUNCILMAN"), FL_I18N.L("MAFIA_A_SUSPECTED_RAT"), "a journalist"],
        }[t],
      ),
      s = any(n[a[o.syn].lang][2].filter((e) => e !== o.fam)),
      [c, l, u] =
        "threat" === t
          ? [e(a[o.syn].ico), FL_I18N.L("MAFIA_SHAKEDOWN"), FL_I18N.L("MAFIA_HAS_ORDERED_YOU_TO_SCARE", { R: r, S: s })]
          : "hit" === t
            ? [e("gun"), FL_I18N.L("TIMBER_METALS_HIT"), FL_I18N.L("MAFIA_HAS_ORDERED_YOU_TO_WHACK", { R: r })]
            : [e("family"), FL_I18N.L("MAFIA_SURVEILLANCE"), FL_I18N.L("MAFIA_HAS_ORDERED_YOU_TO_KEEP", { R: r })],
      d = h(i.rank, i.g, o.syn),
      f = [
        [
          FL_I18N.L("MAFIA_REFUSE_TO_DO_IT"),
          () => {
            o.refused++,
              (o.standing = g(o.standing - rint(8, 15))),
              (i.rel = clamp(i.rel - 10)),
              F(FL_I18N.L("ACCOUNT_SECURITY_REFUSED"), FL_I18N.L("MAFIA_IS_NOT_HAPPY_YOU_REFUSED", { V: v(i) }), FL_I18N.L("MAFIA_I_REFUSED_AN_ORDER_FROM", { V: v(i) }));
          },
        ],
        [
          FL_I18N.L("LIFE_AND_MAKE_UP_AN_EXCUSE"),
          () => {
            if (chance(0.5))
              return F(
                FL_I18N.L("MAFIA_EXCUSED"),
                FL_I18N.L("MAFIA_LET_IT_SLIDE_THIS_TIME", { V: v(i) }),
                FL_I18N.L("MAFIA_I_MADE_UP_AN_EXCUSE"),
              );
            (o.standing = g(o.standing - 6)),
              F(FL_I18N.L("MAFIA_NOT_BUYING_IT"), FL_I18N.L("MAFIA_DIDN_T_BUY_YOUR_EXCUSE", { V: v(i) }), FL_I18N.L("MAFIA_DIDN_T_BUY_MY_EXCUSE", { V: v(i) }));
          },
        ],
        ...(o.rank >= 2
          ? [
              [
                FL_I18N.L("MAFIA_DELEGATE_IT"),
                () => {
                  const e = any(M().filter((e) => e.rank < o.rank));
                  if (e && chance(0.7))
                    return (
                      o.done++,
                      (o.standing = g(o.standing + 3)),
                      F(
                        FL_I18N.L("MAFIA_DELEGATED"),
                        FL_I18N.L("MAFIA_HANDLED_IT_FOR_YOU", { V: v(e) }),
                        FL_I18N.L("MAFIA_I_HAD_CARRY_OUT_AN", { V: v(e) }),
                      )
                    );
                  F(FL_I18N.L("CRIME_AND_BOTCHED"), FL_I18N.L("MAFIA_YOUR_SUBORDINATE_BOTCHED_THE_JOB"), FL_I18N.L("MAFIA_MY_SUBORDINATE_BOTCHED_AN_ORDER"));
                },
              ],
            ]
          : []),
        [
          FL_I18N.L("MAFIA_DO_IT_NO_QUESTIONS"),
          () =>
            Math.random() < ("hit" === t ? 0.65 : 0.8) + o.notoriety / 500
              ? (o.done++,
                (o.standing = g(o.standing + rint(5, 10))),
                ie("hit" === t ? rint(10, 16) : "threat" === t ? rint(3, 6) : 0),
                (i.rel = clamp(i.rel + 6)),
                F(
                  FL_I18N.L("MAFIA_DONE"),
                  "hit" === t
                    ? FL_I18N.L("MAFIA_YOU_TOOK_CARE_OF", { R: r })
                    : "threat" === t
                      ? FL_I18N.L("MAFIA_YOU_SCARED_STRAIGHT", { R: r })
                      : FL_I18N.L("MAFIA_YOU_KEPT_TABS_ON_AND", { R: r }),
                  FL_I18N.L("MAFIA_I_CARRIED_OUT_AN_ORDER", { V: v(i), VALUE: "hit" === t ? "whack" : "threat" === t ? "scare" : FL_I18N.L("MAFIA_SPY_ON"), R: r }),
                ))
              : "spy" === t
                ? ((o.standing = g(o.standing - 4)),
                  F(
                    FL_I18N.L("22B_NIGHTLIFE_SPOTTED"),
                    FL_I18N.L("MAFIA_SPOTTED_YOU_TAILING_THEM", { CAP_FIRST: capFirst(r) }),
                    FL_I18N.L("MAFIA_I_WAS_SPOTTED_WHILE_SPYING", { R: r }),
                  ))
                : void busted("hit" === t ? FL_I18N.L("CRIME_AND_ATTEMPTED_MURDER") : "assault", "hit" === t ? 4 : 2),
        ],
      ];
    B({
      tag: d,
      person: P(i),
      icon: c,
      title: l,
      surprise: !0,
      lead: `${FL_I18N.L("MAFIA_YOUR_BOSS", { V: v(i), U: u })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      rows: [[FL_I18N.L("MAFIA_TARGET"), capFirst(r)]],
      choices: f,
    });
  }
  function Ke() {
    const t = m();
    if (state.dead || state.prison) return;
    const o = null == t.hunted || t.active ? any(n[a[t.syn].lang][2].filter((e) => e !== t.fam)) : t.fam,
      i = "f" === (chance(0.85) ? "m" : "f") ? "her" : "him";
    (SND.mfWar.currentTime = 0), play("mfWar");
    const r = (e) => {
      if (chance(0.3)) return say(e), setTimeout(() => die(FL_I18N.L("MAFIA_BEING_WHACKED_BY_THE_FAMILY", { O: o })), 300);
      (state.stats.Health = clamp(state.stats.Health - rint(20, 45))),
        hurt(),
        renderStats(),
        F(FL_I18N.L("MAFIA_ATTACKED"), FL_I18N.L("MAFIA_THE_FAMILY_ASSOCIATE_ATTACKED_YOU", { O: o }), e + FL_I18N.L("MAFIA_I_SURVIVED"));
    };
    B({
      tag: FL_I18N.L("SETUP_AND_CRIME"),
      icon: e("family"),
      title: FL_I18N.L("MAFIA_VISITOR"),
      surprise: !0,
      lead: `${FL_I18N.L("MAFIA_WHILE_OUT_YOU_ARE_CONFRONTED", { ANY: any(Je), O: o })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          FL_I18N.L("CRIME_AND_RUN_FOR_MY_LIFE"),
          () =>
            chance(0.55)
              ? F(FL_I18N.L("MARKET_HORSES_ESCAPED"), FL_I18N.L("MAFIA_YOU_GOT_AWAY"), FL_I18N.L("MAFIA_I_RAN_FROM_A_FAMILY", { O: o }))
              : r(FL_I18N.L("MAFIA_A_FAMILY_ASSOCIATE_CAUGHT_ME", { O: o })),
        ],
        [
          FL_I18N.L("MAFIA_ATTEMPT_TO_REASON_WITH", { I: i }),
          () =>
            chance(0.35)
              ? F(FL_I18N.L("MAFIA_TALKED_DOWN"), FL_I18N.L("MAFIA_YOU_TALKED_YOUR_WAY_OUT"), FL_I18N.L("MAFIA_I_REASONED_WITH_A_FAMILY", { O: o }))
              : r(FL_I18N.L("MAFIA_REASONING_WITH_A_FAMILY_ASSOCIATE", { O: o })),
        ],
        [
          FL_I18N.L("MAFIA_ATTACK_3", { I: i }),
          () =>
            chance(0.45 + (t.notoriety || 0) / 300)
              ? (ie(6),
                F(
                  FL_I18N.L("WAR_AND_VICTORY"),
                  FL_I18N.L("MAFIA_YOU_FOUGHT_OFF_THE_FAMILY", { O: o }),
                  FL_I18N.L("MAFIA_I_FOUGHT_OFF_A_FAMILY", { O: o }),
                ))
              : r(FL_I18N.L("MAFIA_A_FAMILY_ASSOCIATE_BEAT_ME", { O: o })),
        ],
        [
          FL_I18N.L("MAFIA_BEG_FOR_FORGIVENESS"),
          () =>
            chance(0.3)
              ? F(FL_I18N.L("MAFIA_SPARED"), FL_I18N.L("MAFIA_THEY_LET_YOU_GO_WITH"), FL_I18N.L("MAFIA_A_FAMILY_ASSOCIATE_SPARED_ME", { O: o }))
              : r(FL_I18N.L("MAFIA_BEGGING_DIDN_T_WORK_ON_2", { O: o })),
        ],
      ],
    });
  }
  function Ve() {
    const t = m(),
      n = s(state.first, SURNAME, "it" === a[t.syn].lang);
    (t.nick = n),
      say(FL_I18N.L("MAFIA_THE_GAVE_ME_THE_NICKNAME", { P: p(), N: n })),
      B({
        you: !0,
        icon: e(a[t.syn].ico),
        title: FL_I18N.L("MAFIA_NICKNAME"),
        lead: FL_I18N.L("MAFIA_THE_HAS_GIVEN_YOU_A", { P: p() }),
        rows: [[FL_I18N.L("MAFIA_NICKNAME"), n]],
        ok: () => renderAvatar(),
      });
  }
  const Ue = [
    {
      w: 3,
      ok: () => !0,
      run: () => {
        const t = j();
        if (!t) return;
        const n = any(Ge);
        B({
          tag: h(4, t.g, m().syn),
          person: P(t),
          icon: e(a[m().syn].ico),
          title: FL_I18N.L("MAFIA_TEAM_BUILDING"),
          surprise: !0,
          lead: `${FL_I18N.L("MAFIA_FAMILY_IS_ARRANGING_A_TEAM", { TO_LOWER_CASE: h(4, t.g, m().syn).toLowerCase(), V: v(t), N: n })}<br><br>${FL_I18N.L("MAFIA_WILL_YOU_GO")}`,
          choices: [
            [
              FL_I18N.L("MAFIA_SURE_I_LL_GO"),
              () => {
                (m().standing = g(m().standing + 3)),
                  M().forEach((e) => (e.rel = clamp(e.rel + rint(0, 4)))),
                  (state.stats.Happiness = clamp(state.stats.Happiness + 4)),
                  F(FL_I18N.L("MAFIA_TEAM_BUILDING"), FL_I18N.L("MAFIA_YOU_WENT_TO_WITH_THE", { N: n }), FL_I18N.L("MAFIA_I_WENT_TO_WITH_THE", { N: n, P: p() }));
              },
            ],
            [
              FL_I18N.L("MAFIA_NO_THAT_SOUNDS_LAME"),
              () => {
                (t.rel = clamp(t.rel - 5)),
                  F(
                    FL_I18N.L("MAFIA_TEAM_BUILDING"),
                    FL_I18N.L("MAFIA_YOU_SKIPPED_THE_TEAM_BUILDING"),
                    FL_I18N.L("MAFIA_I_SKIPPED_THE_S_TEAM", { P: p() }),
                  );
              },
            ],
          ],
        });
      },
    },
    { w: 4, ok: () => !0, run: () => ze("threat") },
    { w: 2, ok: () => m().rank >= 1, run: () => ze("hit") },
    { w: 2, ok: () => !0, run: () => ze("spy") },
    { w: 2, ok: () => m().rank >= 1 && !m().nick && state.age - m().joined >= 2, run: Ve },
    { w: 2, ok: () => m().notoriety >= 25, run: Ke },
    {
      w: 2,
      ok: () => m().yearIncome >= 5e4,
      run: () => {
        const t = j();
        t &&
          ((m().standing = g(m().standing + 8)),
          (t.rel = clamp(t.rel + 8)),
          B({
            tag: h(4, t.g, m().syn),
            person: P(t),
            icon: e("crime-pays"),
            title: FL_I18N.L("MAFIA_BIG_EARNER"),
            lead: FL_I18N.L("MAFIA_IS_IMPRESSED_WITH_THE_YOU", { V: v(t), USD: usd(m().yearIncome) }),
            ok: () => {},
          }));
      },
    },
    {
      w: 2,
      ok: () => m().skim > 0,
      run: () => {
        const t = m(),
          a = Y(),
          n = t.skim;
        a &&
          B({
            tag: h(a.rank, a.g, t.syn),
            person: { ...P(a), mood: "angry" },
            icon: e("money-bag"),
            title: FL_I18N.L("MAFIA_MISSING_TRIBUTE"),
            surprise: !0,
            lead: `${FL_I18N.L("MAFIA_THE_FAMILY_S_ACCOUNTANT_NOTICED", { V: v(a) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
            choices: [
              [
                FL_I18N.L("MAFIA_HAND_OVER_THE_MISSING_MONEY"),
                () => {
                  const e = Math.min(state.money, n);
                  (state.money -= e),
                    (t.skim = 0),
                    (t.standing = g(t.standing + 2)),
                    F(FL_I18N.L("MAFIA_SQUARE"), FL_I18N.L("MAFIA_YOU_HANDED_OVER", { USD: usd(e) }), FL_I18N.L("MAFIA_I_PAID_THE_I_SKIMMED", { P: p(), USD: usd(e) }));
                },
              ],
              [
                FL_I18N.L("MAFIA_CLAIM_IT_WAS_A_MISTAKE"),
                () => {
                  if (chance(0.45))
                    return (
                      (t.skim = 0),
                      F(
                        FL_I18N.L("KID_EVENTS_LUCKY"),
                        FL_I18N.L("MAFIA_LET_IT_GO_THIS_TIME", { V: v(a) }),
                        FL_I18N.L("MAFIA_I_CONVINCED_THE_MISSING_MONEY", { V: v(a) }),
                      )
                    );
                  (t.skim = 0),
                    (t.standing = g(t.standing - 12)),
                    (state.stats.Health = clamp(state.stats.Health - rint(10, 25))),
                    hurt(),
                    F(
                      FL_I18N.L("MAFIA_NOT_BUYING_IT"),
                      FL_I18N.L("MAFIA_THE_FAMILY_ROUGHED_YOU_UP"),
                      FL_I18N.L("MAFIA_THE_FAMILY_ROUGHED_ME_UP"),
                    );
                },
              ],
              [
                FL_I18N.L("DEATH_AND_REFUSE_TO_EXPLAIN"),
                () => {
                  if (((t.skim = 0), (t.standing = g(t.standing - 20)), chance(0.15)))
                    return setTimeout(() => die(FL_I18N.L("MAFIA_BEING_WHACKED_BY_THE_FOR_4", { P: p() })), 300);
                  (state.stats.Health = clamp(state.stats.Health - rint(20, 40))),
                    hurt(),
                    F(
                      FL_I18N.L("ROYALTY_AND_LESSON_LEARNED"),
                      FL_I18N.L("MAFIA_THE_FAMILY_TAUGHT_YOU_A"),
                      FL_I18N.L("MAFIA_THE_BEAT_ME_FOR_SKIMMING", { P: p() }),
                    );
                },
              ],
            ],
          });
      },
    },
    {
      w: 2,
      ok: () => m().rank >= 1,
      run: () => {
        const t = m(),
          a = Y(),
          n = any(M().filter((e) => e !== a && e.rank < 4));
        a &&
          n &&
          B({
            tag: h(a.rank, a.g, t.syn),
            person: P(a),
            icon: e("mouse"),
            title: FL_I18N.L("MAFIA_A_QUIET_CONVERSATION"),
            surprise: !0,
            lead: `${FL_I18N.L("MAFIA_BELIEVES_SOMEONE_IN_THE_CREW", { V: v(a) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
            choices: [
              [
                FL_I18N.L("MAFIA_NAME", { V: v(n) }),
                () => {
                  if (n.rat)
                    return (
                      X(n, FL_I18N.L("MAFIA_EXPOSED_AS_A_RAT")),
                      (t.standing = g(t.standing + 12)),
                      F(
                        FL_I18N.L("MAFIA_GOOD_INSTINCTS"),
                        FL_I18N.L("MAFIA_YOU_WERE_RIGHT_ABOUT_THE", { V: v(n), C: C(n) }),
                        FL_I18N.L("MAFIA_I_NAMED_AS_THE_RAT", { V: v(n) }),
                      )
                    );
                  (n.rel = 0),
                    (t.standing = g(t.standing - 6)),
                    F(
                      FL_I18N.L("MAFIA_WRONG_GUY"),
                      FL_I18N.L("MAFIA_CHECKED_OUT_CLEAN_AND_NOW", { V: v(n), T: T(n) }),
                      FL_I18N.L("MAFIA_I_WRONGLY_NAMED_AS_A", { V: v(n) }),
                    );
                },
              ],
              [
                FL_I18N.L("MAFIA_SAY_I_KNOW_NOTHING"),
                () =>
                  F(
                    FL_I18N.L("ACCOUNT_MARKET_NOTHING"),
                    FL_I18N.L("MAFIA_YOU_TOLD_YOU_DON_T", { V: v(a) }),
                    FL_I18N.L("MAFIA_I_TOLD_I_DON_T", { V: v(a) }),
                  ),
              ],
              [
                FL_I18N.L("MAFIA_WARN", { V: v(n) }),
                () => {
                  if (((n.rel = clamp(n.rel + 15)), chance(0.25)))
                    return (
                      (t.standing = g(t.standing - 15)),
                      F(
                        FL_I18N.L("MY_JOB_CAUGHT"),
                        FL_I18N.L("MAFIA_FOUND_OUT_YOU_TIPPED_OFF", { V: v(a), V_2: v(n) }),
                        FL_I18N.L("MAFIA_I_GOT_CAUGHT_WARNING", { V: v(n) }),
                      )
                    );
                  F(
                    FL_I18N.L("MAFIA_WARNED"),
                    FL_I18N.L("MAFIA_YOU_QUIETLY_WARNED", { V: v(n) }),
                    FL_I18N.L("MAFIA_I_WARNED_THAT_THE_FAMILY", { V: v(n) }),
                  );
                },
              ],
            ],
          });
      },
    },
    {
      w: 2,
      ok: () => !0,
      run: () => {
        const t = m(),
          a = any(M().filter((e) => e.rank <= t.rank + 1));
        a &&
          B({
            tag: h(a.rank, a.g, t.syn),
            person: P(a),
            icon: e("chat"),
            title: FL_I18N.L("SALON_SURGERY_INVITATION"),
            surprise: !0,
            lead: `${FL_I18N.L("MAFIA_INVITED_YOU_TO", { V: v(a), ANY: any([FL_I18N.L("MAFIA_DINNER_AT_A_FAMILY_RESTAURANT"), FL_I18N.L("MAFIA_A_CIGAR_LOUNGE"), FL_I18N.L("MAFIA_A_BOXING_MATCH"), FL_I18N.L("MAFIA_THE_RACETRACK"), FL_I18N.L("MAFIA_A_POKER_GAME")]) })}<br><br>${FL_I18N.L("MAFIA_WILL_YOU_GO")}`,
            choices: [
              [
                FL_I18N.L("WAR_AND_I_LL_GO"),
                () => {
                  (a.rel = clamp(a.rel + rint(6, 12))),
                    F(
                      FL_I18N.L("22B_NIGHTLIFE_GOOD_TIMES"),
                      FL_I18N.L("MAFIA_YOU_HAD_A_GREAT_TIME", { V: v(a) }),
                      FL_I18N.L("MAFIA_I_WENT_OUT_WITH_FROM", { V: v(a), P: p() }),
                    );
                },
              ],
              [
                FL_I18N.L("KID_EVENTS_NO_THANKS"),
                () => {
                  (a.rel = clamp(a.rel - 4)),
                    F(
                      FL_I18N.L("WAR_AND_MAYBE_NEXT_TIME"),
                      FL_I18N.L("MAFIA_YOU_TURNED_DOWN", { V: v(a) }),
                      FL_I18N.L("MAFIA_I_TURNED_DOWN_AN_INVITATION", { V: v(a) }),
                    );
                },
              ],
            ],
          });
      },
    },
    {
      w: 2,
      ok: () => !0,
      run: () => {
        const t = m(),
          a = any(M().filter((e) => e.rank <= t.rank));
        a &&
          B({
            tag: h(a.rank, a.g, t.syn),
            person: { ...P(a), mood: "angry" },
            icon: e("angry"),
            title: FL_I18N.L("DEATH_AND_DISRESPECT"),
            surprise: !0,
            lead: `${FL_I18N.L("MAFIA_DISRESPECTED_YOU_IN_FRONT_OF", { V: v(a) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
            choices: [
              [
                FL_I18N.L("MILEV_GENERAL_LET_IT_GO"),
                () => {
                  (t.standing = g(t.standing - 2)),
                    F(FL_I18N.L("MILEV_GENERAL_LET_IT_GO"), FL_I18N.L("MAFIA_YOU_LET_IT_SLIDE"), FL_I18N.L("MAFIA_I_LET_IT_SLIDE_WHEN", { V: v(a) }));
                },
              ],
              [
                FL_I18N.L("SALON_SURGERY_CONFRONT_THEM"),
                () => {
                  if (chance(0.55 + t.notoriety / 300))
                    return (
                      (t.notoriety = g(t.notoriety + 5)),
                      (a.rel = clamp(a.rel - 5)),
                      F(FL_I18N.L("SETUP_AND_RESPECT"), FL_I18N.L("MAFIA_BACKED_DOWN", { V: v(a) }), FL_I18N.L("MAFIA_I_CONFRONTED_AND_BACKED_DOWN", { V: v(a), T: T(a) }))
                    );
                  Z(a, 0.4);
                },
              ],
            ],
          });
      },
    },
    {
      w: 1,
      ok: () => m().rank >= 1,
      run: () => {
        const t = m(),
          a = j(),
          [n, ...o] = any(Oe);
        a &&
          B({
            tag: h(4, a.g, t.syn),
            person: P(a),
            icon: e("case-money"),
            title: FL_I18N.L("MAFIA_FRONT_BUSINESS"),
            surprise: !0,
            lead: `${FL_I18N.L("MAFIA_IS_OPENING_A_TO_LAUNDER", { V: v(a), TO_LOWER_CASE: n.toLowerCase() })}<br><br>${FL_I18N.L("MAFIA_WHAT_SHOULD_IT_BE_CALLED")}`,
            choices: o.map((e) => [
              e,
              () => {
                (a.rel = clamp(a.rel + 3)),
                  F(
                    FL_I18N.L("MAFIA_FRONT_BUSINESS"),
                    FL_I18N.L("MAFIA_THE_FAMILY_OPENED", { E: e, N: n }),
                    FL_I18N.L("MAFIA_I_HELPED_NAME_THE_S", { P: p(), E: e, N: n }),
                  );
              },
            ]),
          });
      },
    },
    {
      w: 1,
      ok: () => !0,
      run: () => {
        const t = m(),
          a = j();
        a &&
          B({
            tag: h(4, a.g, t.syn),
            person: { ...P(a), mood: "sad" },
            icon: e("cigarette"),
            title: FL_I18N.L("MAFIA_HEAVY_IS_THE_HEAD"),
            surprise: !0,
            lead: `${FL_I18N.L("MAFIA_CONFIDES_IN_YOU_THAT_HAS", { V: v(a), T: T(a) })}<br><br>${FL_I18N.L("ROYALTY_AND_WHAT_WILL_YOU_SAY")}`,
            choices: [
              [
                FL_I18N.L("MAFIA_TELL_THEM_IT_COMES_WITH"),
                () => {
                  (a.rel = clamp(a.rel + 4)),
                    F(FL_I18N.L("MAFIA_HEART_TO_HEART"), FL_I18N.L("MAFIA_APPRECIATED_YOUR_HONESTY", { V: v(a) }), FL_I18N.L("MAFIA_I_COMFORTED", { V: v(a) }));
                },
              ],
              [
                FL_I18N.L("MAFIA_SUGGEST_THEY_GO_TO_CONFESSION"),
                () => {
                  (a.rel = clamp(a.rel + (chance(0.5) ? 6 : -4))),
                    F(
                      FL_I18N.L("MONEY_AND_CONFESSION"),
                      FL_I18N.L("MAFIA_SAID_D_THINK_ABOUT_IT", { V: v(a), T: T(a) }),
                      FL_I18N.L("MAFIA_I_SUGGESTED_GO_TO_CONFESSION", { V: v(a) }),
                    );
                },
              ],
              [
                FL_I18N.L("MAFIA_SUGGEST_THEY_RETIRE"),
                () => {
                  if (chance(0.15))
                    return (
                      (a.rel = clamp(a.rel - 15)),
                      (t.standing = g(t.standing - 10)),
                      F(
                        FL_I18N.L("CRIME_AND_BAD_IDEA"),
                        FL_I18N.L("MAFIA_THINKS_YOU_RE_ANGLING_FOR", { V: v(a), I: I(a) }),
                        FL_I18N.L("MAFIA_I_SUGGESTED_RETIRE_DIDN_T", { V: v(a), S: S(a) }),
                      )
                    );
                  F(FL_I18N.L("MAFIA_THINKING"), FL_I18N.L("MAFIA_LAUGHED_IT_OFF", { V: v(a) }), FL_I18N.L("MAFIA_I_SUGGESTED_RETIRE", { V: v(a) }));
                },
              ],
            ],
          });
      },
    },
    {
      w: 2,
      ok: () => !0,
      run: () => {
        const t = m(),
          n = j();
        n &&
          B({
            tag: h(4, n.g, t.syn),
            person: P(n),
            icon: e(a[t.syn].ico),
            title: FL_I18N.L("MAFIA_SUMMONS"),
            surprise: !0,
            lead: `${FL_I18N.L("MAFIA_HAS_SUMMONED_YOU_TO_A", { V: v(n), ANY: any([FL_I18N.L("MAFIA_THE_SOCIAL_CLUB"), FL_I18N.L("MAFIA_A_BACK_ROOM_TABLE_AT"), FL_I18N.L("MAFIA_THE_DOCKS"), FL_I18N.L("MAFIA_A_PARKING_GARAGE")]) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
            choices: [
              [
                FL_I18N.L("MAFIA_REPORT_TO_THE_FAMILY"),
                () => {
                  if (t.standing < 25 && chance(0.35))
                    return (
                      (state.stats.Health = clamp(state.stats.Health - rint(15, 35))),
                      hurt(),
                      F(
                        FL_I18N.L("MENUS_AND_DISCIPLINE"),
                        FL_I18N.L("MAFIA_THE_FAMILY_HAD_SOME_CONCERNS"),
                        FL_I18N.L("MAFIA_I_WAS_DISCIPLINED_BY_THE", { P: p() }),
                      )
                    );
                  (t.standing = g(t.standing + 4)),
                    F(
                      FL_I18N.L("MAFIA_MEETING"),
                      FL_I18N.L("MAFIA_JUST_WANTED_TO_MAKE_SURE", { V: v(n) }),
                      FL_I18N.L("MAFIA_I_MET_WITH", { V: v(n) }),
                    );
                },
              ],
              [
                FL_I18N.L("MAFIA_IGNORE_THE_SUMMONS"),
                () => {
                  (t.standing = g(t.standing - 12)),
                    (n.rel = clamp(n.rel - 10)),
                    F(
                      FL_I18N.L("ACCOUNT_SECURITY_IGNORED"),
                      FL_I18N.L("MAFIA_YOU_IGNORED_S_SUMMONS_THAT", { V: v(n) }),
                      FL_I18N.L("MAFIA_I_IGNORED_A_SUMMONS_FROM", { V: v(n) }),
                    );
                },
              ],
            ],
          });
      },
    },
    {
      w: 3,
      ok: () => !!m().ci,
      run: () => {
        const e = any(M());
        e && He(e);
      },
    },
  ];
  function _e() {
    const e = m(),
      t = [];
    if (state.job && state.job.mafia) {
      if (
        (0 === e.yearIncome && state.age - e.joined >= 1 && (e.standing = g(e.standing - rint(4, 9))),
        (e.yearIncome = 0),
        (e.notoriety = g(e.notoriety - rint(0, 2))),
        (state.job.yrs = (state.job.yrs || 0) + 1),
        (state.job.tenure = (state.job.tenure || 0) + 1),
        M().forEach((a) => {
          const n = w(a),
            o = 0.025 + (n > 75 ? 0.08 : 0) + (1 === a.rank ? 0.015 : 0);
          chance(o)
            ? (X(a, n > 75 ? FL_I18N.L("MAFIA_NATURAL_CAUSES") : FL_I18N.L("MAFIA_RIVAL_VIOLENCE")),
              (a.rank >= 3 || a.rel >= 60) &&
                t.push(
                  `${v(a)} (${h(a.rank, a.g, e.syn)}) ${n > 75 ? FL_I18N.L("MAFIA_DIED_OF_NATURAL_CAUSES") : FL_I18N.L("MAFIA_WAS_KILLED_BY_A_RIVAL")}.`,
                ))
            : (a.rel = clamp(a.rel + rint(-4, 3)));
        }),
        M().some((e) => e.rat) && ((e.heat = (e.heat || 0) + rint(6, 16)), e.heat >= 100))
      ) {
        e.heat = 0;
        const a = M()
          .filter((e) => !e.rat && chance(0.25))
          .slice(0, 4);
        a.forEach((e) => {
          (e.alive = !1), (e.how = "arrested");
        }),
          t.push(FL_I18N.L("MAFIA_AN_FBI_RAID_TOOK_DOWN", { LENGTH: a.length, P: p() })),
          !e.ci && chance(0.25) && setTimeout(() => queuePopup(() => arrest("racketeering")), 0);
      }
      for (const a of [4, 3, 2])
        for (; L(a) < (2 === a ? 2 : 1); ) {
          const n = M()
              .filter((e) => e.rank === a - 1)
              .sort((e, t) => t.rel + w(t) / 2 - (e.rel + w(e) / 2)),
            o = e.rank === a - 1,
            i = o ? ke() : 0,
            r = n[0];
          if (o && chance(i >= 65 ? 0.55 : i >= 45 ? 0.25 : 0.05)) {
            (e.pendingPromo = a),
              queuePopup(() => {
                f() && Se(a);
              });
            break;
          }
          if (!r) break;
          (r.rank = a),
            a >= 3 && t.push(FL_I18N.L("MAFIA_IS_NOW_THE_OF_THE", { V: v(r), H: h(a, r.g, e.syn), P: p() })),
            2 === a && (r.nick || (r.nick = l(e, r.first, r.last)));
        }
      for (; M().length < 11; ) e.members.push(A(e, 0, 19, 38));
      for (; M().filter((e) => 1 === e.rank).length < 3; ) {
        const t = M().find((e) => 0 === e.rank);
        if (!t) break;
        (t.rank = 1), (t.nick ||= l(e, t.first, t.last));
      }
      if (
        ((e.members = e.members.filter((e) => e.alive || state.age - e.died < 3 || "convicted" === e.how)),
        (state.job.perf = e.standing),
        e.standing <= 3 && chance(0.4))
      )
        queuePopup(() => {
          Te(FL_I18N.L("MAFIA_THE_CUT_ME_LOOSE", { P: p() })),
            notice(FL_I18N.L("MAFIA_CUT_LOOSE"), FL_I18N.L("MAFIA_THE_HAS_NO_MORE_USE", { P: p() }), null, !0);
        });
      else {
        if (e.ci) {
          const t = e.ci.until - state.age;
          if (e.ci.ev >= 100) return queuePopup(Fe);
          if (t <= 0) return queuePopup(Be);
          (1 !== t && 2 !== t) || e.ci.warned[t] || ((e.ci.warned[t] = 1), queuePopup(() => Pe(t)));
        }
        if (
          (e.leak && chance(0.5) && ((e.leak = !1), queuePopup(() => Ne())),
          t.length && queuePopup(() => notice(FL_I18N.L("MAFIA_FAMILY_NEWS"), t.join("<br><br>"), null, !0)),
          !state.prison && chance(0.6))
        ) {
          const e = (function () {
            const e = Ue.filter((e) => e.ok()),
              t = e.reduce((e, t) => e + t.w, 0);
            let a = Math.random() * t;
            for (const t of e) if ((a -= t.w) < 0) return t;
            return null;
          })();
          e &&
            queuePopup(() => {
              f() && e.run();
            });
        }
      }
    } else e.active = !1;
  }
  ageBtnEl.addEventListener("click", () => {
    const e = m();
    if (e && !state.dead)
      return e.active
        ? _e()
        : void (
            null != e.hunted &&
            !e.witsec &&
            !state.prison &&
            state.age - e.hunted <= 15 &&
            chance(e.ratOut ? 0.3 : 0.18) &&
            queuePopup(e.ratOut ? qe : Ke)
          );
  });
  const Xe = document.createElement("style");
  (Xe.textContent =
    ".phone.mafia > .profile,.phone.mafia .screen .profile{background:#efefef url(mafia/hero.png) 0 0/96px 96px repeat}\n    .phone.mafia.dark > .profile,.phone.mafia.dark .screen .profile{background:#1c1d20 url(mafia/hero-dm.png) 0 0/96px 96px repeat}\n    .mf-gun{width:15px;height:12px;object-fit:contain;margin-left:4px;vertical-align:1px;flex:none}\n    .row .t b .mf-type{font-weight:500}\n    .row .t b em.mf-r{font-weight:500;font-size:1em}"),
    document.head.append(Xe);
  const Qe = window.renderAvatar;
  (window.renderAvatar = function () {
    const t = Qe.apply(this, arguments),
      a = m(),
      n = f(),
      o = document.querySelector(".phone");
    state.job && state.job.mafia && ((window.JOB_EVENTS ||= {})[state.job.t] ||= []),
      o.classList.toggle("mafia", n);
    const i = document.getElementById("pname");
    if (i) {
      const t = a && a.nick && !a.witsec ? a.nick : `${state.first} ${SURNAME}`;
      i.textContent !== t && (i.textContent = t);
      let o = i.parentElement.querySelector(".mf-gun");
      n && !o && i.insertAdjacentHTML("afterend", `<img class="mf-gun" src="${e("gun")}" alt="">`),
        !n && o && o.remove();
    }
    return (
      n &&
        a.ci &&
        (document.querySelectorAll("#pjobIco").forEach((t) => {
          t.src.endsWith("mafia/rat.png") || (t.src = e("rat"));
        }),
        document.querySelectorAll("#pjob").forEach((e) => (e.textContent = FL_I18N.L("MAFIA_CONFIDENTIAL_INFORMANT")))),
      t
    );
  }),
    (window.MAFIA = {
      M: m,
      active: f,
      openMafia: K,
      openSyndicates: G,
      openFamily: U,
      join: J,
      promote: Se,
      startCI: Ye,
      caseClosed: Fe,
      ciFailed: Be,
      ciReminder: Pe,
      accusation: He,
      interrogation: Ne,
      retaliation: qe,
      collectEvidence: Ee,
      witsecCard: We,
      visitorCard: Ke,
      nicknameCard: Ve,
      oathCard: ve,
      contractOffer: we,
      orderCard: ze,
      EVENTS: Ue,
      simulate: _e,
    });
})();
