/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = (e) => `emoji/${e}.png`,
    t = {
      box: e("1f94a"),
      mma: e("1f94b"),
      grap: e("1f93c"),
      foot: e("1f938"),
      pow: e("1f4a5"),
      lift: e("1f3cb-fe0f"),
      muscle: e("1f4aa"),
      run: e("1f3c3"),
      ice: e("1f9ca"),
      iq: e("1f9e0"),
      zen: e("1f9d8"),
      diet: e("1f957"),
      spar: e("1f4a2"),
      fire: e("1f525"),
      belt: e("1f3c6"),
      medal: e("1f3c5"),
      crown: e("1f451"),
      star: e("1f31f"),
      rank: e("2b50"),
      money: e("1f4b0"),
      cash: e("1f4b5"),
      up: e("1f4c8"),
      down: e("1f4c9"),
      note: e("1f4dd"),
      cal: e("1f4c5"),
      tv: e("1f4fa"),
      mic: e("1f3a4"),
      shout: e("1f4e2"),
      cam: e("1f4f8"),
      phone: e("1f4f1"),
      deal: e("1f91d"),
      suit: e("1f454"),
      band: e("1fa79"),
      hurt: e("1f915"),
      doc: e("1fa7a"),
      needle: e("1f489"),
      pill: e("1f48a"),
      judge: e("2696-fe0f"),
      siren: e("1f6a8"),
      cop: e("1f46e"),
      ban: e("1f6ab"),
      stop: e("1f6d1"),
      cool: e("1f60e"),
      sad: e("1f622"),
      mad: e("1f621"),
      film: e("1f3ac"),
      ring: "fight/icon.png",
    },
    a = [
      ["str", FL_I18N.L("FIGHTER_STRIKING"), t.box],
      ["pow", FL_I18N.L("FIGHTER_POWER"), t.pow],
      ["grap", FL_I18N.L("FIGHTER_GRAPPLING"), t.grap],
      ["cardio", FL_I18N.L("BASKETBALL_CARDIO"), t.run],
      ["chin", FL_I18N.L("MAFIA_CHIN"), t.ice],
      ["foot", FL_I18N.L("FIGHTER_FOOTWORK"), t.foot],
      ["iq", FL_I18N.L("FIGHTER_FIGHT_IQ"), t.iq],
    ],
    o = [
      FL_I18N.L("FIGHTER_FLYWEIGHT"),
      FL_I18N.L("FIGHTER_BANTAMWEIGHT"),
      FL_I18N.L("FIGHTER_FEATHERWEIGHT"),
      FL_I18N.L("FIGHTER_LIGHTWEIGHT"),
      FL_I18N.L("FIGHTER_WELTERWEIGHT"),
      FL_I18N.L("FIGHTER_MIDDLEWEIGHT"),
      FL_I18N.L("FIGHTER_LIGHT_HEAVYWEIGHT"),
      FL_I18N.L("FAMILY_TREE_HEAVYWEIGHT"),
    ],
    n = {
      boxing: {
        n: FL_I18N.L("RELATIONSHIPS_AND_BOXING"),
        ico: t.box,
        jobs: [FL_I18N.L("FIGHTER_AMATEUR_BOXER"), FL_I18N.L("FIGHTER_PROFESSIONAL_BOXER")],
        promos: [FL_I18N.L("FIGHTER_CHURCH_HALL_SMOKERS"), FL_I18N.L("FIGHTER_GOLDEN_MITTS_CIRCUIT"), FL_I18N.L("FIGHTER_PRIME_TIME_BOXING"), FL_I18N.L("FIGHTER_TOP_NOTCH_PROMOTIONS")],
        belts: [FL_I18N.L("FIGHTER_WORLD_BOXING_CLIQUE"), FL_I18N.L("FIGHTER_INTERNATIONAL_BOXING_FELLOWSHIP")],
        rounds: [3, 6, 8, 10],
        titleRounds: 12,
      },
      mma: {
        n: "MMA",
        ico: t.mma,
        jobs: [FL_I18N.L("FIGHTER_AMATEUR_MMA_FIGHTER"), FL_I18N.L("FIGHTER_MMA_FIGHTER")],
        promos: [
          FL_I18N.L("FIGHTER_BACKYARD_BRAWL_NIGHTS"),
          FL_I18N.L("FIGHTER_THUNDERDOME_REGIONAL_FC"),
          FL_I18N.L("FIGHTER_CAGE_KINGS_NATIONAL"),
          FL_I18N.L("FIGHTER_ULTIMATE_FIGHTING_LEAGUE"),
        ],
        belts: [FL_I18N.L("FIGHTER_UFL_CHAMPIONSHIP")],
        rounds: [3, 3, 3, 3],
        titleRounds: 5,
      },
    },
    r = [
      [FL_I18N.L("FIGHTER_AMATEUR"), [0, 500]],
      [FL_I18N.L("FIGHTER_REGIONAL_CIRCUIT"), [1e3, 1e4]],
      [FL_I18N.L("FIGHTER_NATIONAL_PROMOTION"), [25e3, 25e4]],
      [FL_I18N.L("FIGHTER_MAJOR_LEAGUE"), [25e4, 5e6]],
    ],
    i = [5e6, 1e8],
    s = [16, 32, 48],
    l = [
      [FL_I18N.L("FIGHTER_GARAGE_GYM"), 1, 0],
      [FL_I18N.L("FIGHTER_IRON_TEMPLE_FIGHT_CLUB"), 1.2, 3e3],
      [FL_I18N.L("FIGHTER_THRILL_CLIFF_FIGHT_TEAM"), 1.45, 25e3],
      [FL_I18N.L("FIGHTER_APEX_ELITE_CAMP"), 1.75, 15e4],
    ],
    c = [
      [FL_I18N.L("FIGHTER_NO_COACH"), 1, 0],
      [FL_I18N.L("FIGHTER_SAL_THE_CUTMAN"), 1.1, 2e3],
      [FL_I18N.L("FIGHTER_FREDDIE_COCKROACH"), 1.3, 4e4],
      [FL_I18N.L("FIGHTER_CUS_D_AMATEUR"), 1.55, 25e4],
    ],
    d = [
      FL_I18N.L("FIGHTER_THE_HAMMER"),
      FL_I18N.L("WARD_LIGHTS_OUT"),
      FL_I18N.L("FIGHTER_THE_BUTCHER"),
      FL_I18N.L("CRIME_AND_SMOOTH"),
      FL_I18N.L("FIGHTER_THE_TRUTH"),
      FL_I18N.L("FIGHTER_BAD_INTENTIONS"),
      FL_I18N.L("FIGHTER_MAYHEM"),
      FL_I18N.L("MARKET_HORSES_THUNDER"),
      FL_I18N.L("FIGHTER_THE_SNAKE"),
      FL_I18N.L("FIGHTER_PRETTY_BOY"),
      FL_I18N.L("FIGHTER_THE_MACHINE"),
      FL_I18N.L("FIGHTER_KID_DYNAMITE"),
      FL_I18N.L("FIGHTER_IRON_JAW"),
      FL_I18N.L("FIGHTER_THE_NATURAL"),
      FL_I18N.L("PETS_BULLDOG"),
      FL_I18N.L("FIGHTER_LIGHTNING"),
      FL_I18N.L("FIGHTER_THE_ASSASSIN"),
      FL_I18N.L("22B_NIGHTLIFE_HURRICANE"),
      FL_I18N.L("FIGHTER_THE_VIKING"),
      FL_I18N.L("FIGHTER_SHOWTIME"),
    ],
    h = [
      [
        FL_I18N.L("MAFIA_CONOR"),
        FL_I18N.L("FIGHTER_THE_NOTORIOUS"),
        "McGreedy",
        "m",
        "mma",
        FL_I18N.L("FIGHTER_LIGHTWEIGHT"),
        90,
        "pow",
        FL_I18N.L("FIGHTER_A_DEVASTATING_LEFT_HAND"),
        FL_I18N.L("FIGHTER_I_D_LIKE_TO_APOLOGIZE"),
      ],
      [
        FL_I18N.L("FIGHTER_HABIB"),
        FL_I18N.L("FIGHTER_THE_BEAGLE"),
        FL_I18N.L("FIGHTER_NURMAGOMEH"),
        "m",
        "mma",
        FL_I18N.L("FIGHTER_LIGHTWEIGHT"),
        94,
        "grap",
        FL_I18N.L("FIGHTER_A_SMOTHERING_WRESTLING_GAME"),
        FL_I18N.L("FIGHTER_SEND_ME_LOCATION_BROTHER"),
      ],
      [
        FL_I18N.L("CHURCH_ISLAM"),
        FL_I18N.L("FIGHTER_THE_PROFESSOR"),
        FL_I18N.L("FIGHTER_MAKHACHOO"),
        "m",
        "mma",
        FL_I18N.L("FIGHTER_LIGHTWEIGHT"),
        92,
        "grap",
        FL_I18N.L("FIGHTER_ELITE_CHAIN_WRESTLING"),
        FL_I18N.L("FIGHTER_I_TAKE_YOU_DOWN_AND"),
      ],
      [
        FL_I18N.L("FIGHTER_JON"),
        FL_I18N.L("FIGHTER_BONEZ"),
        FL_I18N.L("FIGHTER_JONAS"),
        "m",
        "mma",
        FL_I18N.L("FIGHTER_LIGHT_HEAVYWEIGHT"),
        95,
        "iq",
        FL_I18N.L("FIGHTER_CREATIVE_UNPREDICTABLE_STRIKING"),
        FL_I18N.L("FIGHTER_NOBODY_HAS_EVER_REALLY_BEATEN"),
      ],
      [
        FL_I18N.L("FIGHTER_ALEX"),
        FL_I18N.L("FIGHTER_POTATO"),
        FL_I18N.L("FIGHTER_PEREIRO"),
        "m",
        "mma",
        FL_I18N.L("FIGHTER_LIGHT_HEAVYWEIGHT"),
        91,
        "pow",
        FL_I18N.L("FIGHTER_A_ONE_PUNCH_LEFT_HOOK"),
        FL_I18N.L("FIGHTER_CHAMA"),
      ],
      [
        FL_I18N.L("FIGHTER_ISAIAH"),
        FL_I18N.L("FIGHTER_THE_LAST_STYLEBINDER"),
        FL_I18N.L("FIGHTER_ADEYANYO"),
        "m",
        "mma",
        FL_I18N.L("FIGHTER_MIDDLEWEIGHT"),
        90,
        "foot",
        FL_I18N.L("FIGHTER_SLICK_RANGY_STRIKING"),
        FL_I18N.L("FIGHTER_I_M_THE_MAIN_CHARACTER"),
      ],
      [
        FL_I18N.L("MAFIA_FRANCO"),
        FL_I18N.L("FIGHTER_THE_PREDATOR"),
        "N'Gannet",
        "m",
        "mma",
        FL_I18N.L("FAMILY_TREE_HEAVYWEIGHT"),
        91,
        "pow",
        FL_I18N.L("FIGHTER_THE_HARDEST_PUNCH_ON_THE"),
        FL_I18N.L("FIGHTER_I_HIT_LIKE_A_TRUCK"),
      ],
      [
        FL_I18N.L("FIGHTER_GEORGES"),
        FL_I18N.L("FIGHTER_HUSH"),
        FL_I18N.L("FIGHTER_ST_PIEROGI"),
        "m",
        "mma",
        FL_I18N.L("FIGHTER_WELTERWEIGHT"),
        93,
        "iq",
        FL_I18N.L("FIGHTER_FLAWLESS_GAME_PLANS"),
        FL_I18N.L("FIGHTER_I_WAS_NOT_IMPRESSED_BY"),
      ],
      [
        FL_I18N.L("FIGHTER_NATE"),
        FL_I18N.L("FIGHTER_STOCKTON"),
        FL_I18N.L("FIGHTER_DIAZZ"),
        "m",
        "mma",
        FL_I18N.L("FIGHTER_WELTERWEIGHT"),
        84,
        "cardio",
        FL_I18N.L("FIGHTER_ENDLESS_CARDIO"),
        FL_I18N.L("FIGHTER_DON_T_BE_SCARED_HOMIE"),
      ],
      [
        FL_I18N.L("CRIME_AND_MAX"),
        FL_I18N.L("FIGHTER_BLESSED"),
        FL_I18N.L("FIGHTER_HOLLOWWAY"),
        "m",
        "mma",
        FL_I18N.L("FIGHTER_FEATHERWEIGHT"),
        90,
        "cardio",
        "record-breaking volume",
        FL_I18N.L("FIGHTER_POINT_AT_THE_GROUND_I"),
      ],
      [
        FL_I18N.L("FIGHTER_VALENTINA"),
        FL_I18N.L("FIGHTER_BULLET"),
        FL_I18N.L("FIGHTER_SHEVCHENKKO"),
        "f",
        "mma",
        FL_I18N.L("FIGHTER_FLYWEIGHT"),
        92,
        "str",
        FL_I18N.L("FIGHTER_SURGICAL_PRECISION"),
        FL_I18N.L("FIGHTER_EVERY_ROUND_IS_MINE"),
      ],
      [
        FL_I18N.L("FIGHTER_AMANDA"),
        FL_I18N.L("FIGHTER_THE_LIONESS"),
        FL_I18N.L("FIGHTER_NOONEZ"),
        "f",
        "mma",
        FL_I18N.L("FIGHTER_BANTAMWEIGHT"),
        93,
        "pow",
        FL_I18N.L("FIGHTER_KNOCKOUT_POWER_IN_BOTH_HANDS"),
        FL_I18N.L("FIGHTER_I_AM_THE_GREATEST_OF"),
      ],
      [
        FL_I18N.L("FIGHTER_RHONDA"),
        FL_I18N.L("CEMETERY_ROWDY"),
        FL_I18N.L("FIGHTER_ROWSEY"),
        "f",
        "mma",
        FL_I18N.L("FIGHTER_BANTAMWEIGHT"),
        88,
        "grap",
        FL_I18N.L("FIGHTER_A_LIGHTNING_FAST_ARMBAR"),
        FL_I18N.L("FIGHTER_I_LL_TAKE_YOUR_ARM"),
      ],
      [
        FL_I18N.L("FIGHTER_MIKE"),
        FL_I18N.L("MARKET_HORSES_IRON"),
        FL_I18N.L("FIGHTER_TYZON"),
        "m",
        "boxing",
        FL_I18N.L("FAMILY_TREE_HEAVYWEIGHT"),
        94,
        "pow",
        FL_I18N.L("FIGHTER_TERRIFYING_PEEK_A_BOO_POWER"),
        FL_I18N.L("FIGHTER_EVERYONE_HAS_A_PLAN_UNTIL"),
      ],
      [
        FL_I18N.L("FIGHTER_TYSON"),
        FL_I18N.L("FIGHTER_THE_GYPSY_KING"),
        FL_I18N.L("FIGHTER_FURRY"),
        "m",
        "boxing",
        FL_I18N.L("FAMILY_TREE_HEAVYWEIGHT"),
        93,
        "foot",
        FL_I18N.L("FIGHTER_FREAKISH_FOOTWORK_FOR_A_GIANT"),
        FL_I18N.L("FIGHTER_I_M_THE_KING_AND"),
      ],
      [
        FL_I18N.L("FIGHTER_OLEKSANDR"),
        FL_I18N.L("FIGHTER_THE_CAT"),
        FL_I18N.L("FIGHTER_USIK"),
        "m",
        "boxing",
        FL_I18N.L("FAMILY_TREE_HEAVYWEIGHT"),
        94,
        "iq",
        FL_I18N.L("FIGHTER_UNREADABLE_SOUTHPAW_MOVEMENT"),
        FL_I18N.L("FIGHTER_CALM_ALWAYS_CALM"),
      ],
      [
        FL_I18N.L("CHURCH_ANTHONY"),
        "AJ",
        FL_I18N.L("FIGHTER_JOSHUWA"),
        "m",
        "boxing",
        FL_I18N.L("FAMILY_TREE_HEAVYWEIGHT"),
        89,
        "pow",
        FL_I18N.L("FIGHTER_A_HUGE_RIGHT_HAND"),
        FL_I18N.L("FIGHTER_STAY_HUMBLE_STAY_HUNGRY"),
      ],
      [
        FL_I18N.L("FIGHTER_FLOYD"),
        FL_I18N.L("RELATIONSHIPS_AND_MONEY_2"),
        FL_I18N.L("FIGHTER_MAYWEAVER"),
        "m",
        "boxing",
        FL_I18N.L("FIGHTER_WELTERWEIGHT"),
        97,
        "foot",
        FL_I18N.L("FIGHTER_AN_UNTOUCHABLE_SHOULDER_ROLL"),
        FL_I18N.L("FIGHTER_HARD_WORK_DEDICATION_THEN_I"),
      ],
      [
        FL_I18N.L("FIGHTER_TERRENCE"),
        FL_I18N.L("FIGHTER_BUD"),
        FL_I18N.L("FIGHTER_CRAWFISH"),
        "m",
        "boxing",
        FL_I18N.L("FIGHTER_WELTERWEIGHT"),
        95,
        "iq",
        "switch-hitting genius",
        FL_I18N.L("FIGHTER_YOU_RE_JUST_ANOTHER_NAME"),
      ],
      [
        FL_I18N.L("FIGHTER_MANNY"),
        "Pac-Man",
        FL_I18N.L("FIGHTER_PACQUIAOO"),
        "m",
        "boxing",
        FL_I18N.L("FIGHTER_WELTERWEIGHT"),
        92,
        "cardio",
        FL_I18N.L("FIGHTER_BLINDING_HAND_SPEED"),
        FL_I18N.L("FIGHTER_I_FIGHT_FOR_MY_PEOPLE"),
      ],
      [
        FL_I18N.L("FIGHTER_KANELO"),
        FL_I18N.L("FIGHTER_CINNAMON"),
        FL_I18N.L("FIGHTER_ALVARADO"),
        "m",
        "boxing",
        FL_I18N.L("FIGHTER_MIDDLEWEIGHT"),
        94,
        "pow",
        FL_I18N.L("FIGHTER_BRUTAL_BODY_SHOTS"),
        FL_I18N.L("FIGHTER_I_DON_T_LOSE_TO"),
      ],
      [
        FL_I18N.L("FIGHTER_GERVONTA"),
        FL_I18N.L("CRIME_AND_TANK"),
        FL_I18N.L("FIGHTER_DAVIES"),
        "m",
        "boxing",
        FL_I18N.L("FIGHTER_LIGHTWEIGHT"),
        92,
        "pow",
        "one-shot knockouts",
        FL_I18N.L("FIGHTER_BLINK_AND_YOU_RE_ASLEEP"),
      ],
      [
        FL_I18N.L("FIGHTER_JAKE"),
        FL_I18N.L("FIGHTER_THE_PROBLEM_CHILD"),
        FL_I18N.L("FIGHTER_PALL"),
        "m",
        "boxing",
        FL_I18N.L("FIGHTER_LIGHT_HEAVYWEIGHT"),
        72,
        "pow",
        FL_I18N.L("FIGHTER_A_GIGANTIC_SOCIAL_MEDIA_FOLLOWING"),
        FL_I18N.L("FIGHTER_I_M_THE_BIGGEST_DRAW"),
      ],
      [
        FL_I18N.L("FIGHTER_CLARESSA"),
        FL_I18N.L("FIGHTER_GWOAT"),
        FL_I18N.L("FIGHTER_SHIELDZ"),
        "f",
        "boxing",
        FL_I18N.L("FIGHTER_MIDDLEWEIGHT"),
        94,
        "str",
        FL_I18N.L("FIGHTER_RELENTLESS_PRESSURE"),
        FL_I18N.L("FIGHTER_I_M_THE_GREATEST_WOMAN"),
      ],
      [
        FL_I18N.L("FIGHTER_KATIE"),
        "KT",
        FL_I18N.L("JOBS_TAILOR"),
        "f",
        "boxing",
        FL_I18N.L("FIGHTER_LIGHTWEIGHT"),
        92,
        "cardio",
        FL_I18N.L("FIGHTER_A_NON_STOP_ENGINE"),
        FL_I18N.L("FIGHTER_LET_MY_FISTS_DO_THE"),
      ],
    ],
    u = [
      [FL_I18N.L("FIGHTER_A_BROKEN_HAND"), 1],
      [FL_I18N.L("FIGHTER_A_CUT_OVER_YOUR_EYE"), 0],
      [FL_I18N.L("BASKETBALL_A_TORN_ACL"), 1],
      ["a concussion", 1],
      [FL_I18N.L("FIGHTER_A_BROKEN_NOSE"), 0],
      [FL_I18N.L("FIGHTER_BRUISED_RIBS"), 0],
      [FL_I18N.L("FIGHTER_A_SEPARATED_SHOULDER"), 1],
      [FL_I18N.L("BASKETBALL_A_SPRAINED_ANKLE"), 0],
    ],
    p = {
      normal: { att: 1, def: 0, dmg: 1, taken: 1 },
      pressure: { att: 1.3, def: -0.04, dmg: 1.15, taken: 1.15 },
      stick: { att: 0.9, def: 0.12, dmg: 0.9, taken: 0.85 },
      ground: { att: 0.8, def: 0.05, dmg: 0.8, taken: 0.9 },
      survive: { att: 0.55, def: 0.22, dmg: 0.8, taken: 0.7 },
      ko: { att: 1.15, def: -0.08, dmg: 1.45, taken: 1.3 },
    },
    g = () => state.fighter,
    m = () => !!(state.job && state.job.fighter && g() && null == g().retired),
    f = () => n[g().disc],
    y = (e) => `${e.first}${e.nick ? ` "${e.nick}"` : ""} ${e.last}`,
    w = (e) => `${e.first} ${e.last}`,
    b = (e) => `${e.w}-${e.l}${e.d ? `-${e.d}` : ""}`,
    k = (e) => a.filter((t) => "mma" === e || "grap" !== t[0]),
    $ = (e, t) => {
      const a = k(t);
      return Math.round(a.reduce((t, [a]) => t + (e[a] || 0), 0) / a.length);
    },
    v = () => $(g().sk, g().disc),
    S = () => (state.art && state.art.fameOn && state.art.fame) || 0,
    T = [
      FL_I18N.L("FIGHTER_A_SHATTERED_VERTEBRA"),
      FL_I18N.L("FIGHTER_A_SEVERE_BRAIN_BLEED"),
      FL_I18N.L("FIGHTER_A_DESTROYED_KNEE"),
      FL_I18N.L("FIGHTER_A_DETACHED_RETINA"),
      FL_I18N.L("FIGHTER_A_CRUSHED_EYE_SOCKET"),
      FL_I18N.L("FIGHTER_NERVE_DAMAGE_IN_YOUR_SPINE"),
    ],
    M = { me: !0 },
    I = () => (g().ladder || []).findIndex((e) => e.me),
    C = () => I() >= 0,
    x = () => 0 === I(),
    L = () => {
      const e = I();
      return e < 0 ? r[g().tier][0] : 0 === e ? FL_I18N.L("FIGHTER_CHAMPION") : FL_I18N.L("FIGHTER_RANKED", { E: e });
    },
    j = (e) => (e.look ||= randomLook(e.g, e.age)),
    Y = () => g().fights.filter((e) => e.age === state.age).length,
    H = () => (x() ? 2 : [4, 4, 3, 3][g().tier]),
    A = () => Math.max(0, 6 + 2 * g().gym - (g().trainAge === state.age ? g().trains : 0));
  function F(e, t) {
    const o = {};
    for (const [t] of a) o[t] = clamp(Math.round(e + rint(-9, 9)));
    return (
      (o.chin = clamp(Math.round(45 + 0.45 * e + rint(-10, 10)))), t && (o[t] = clamp(o[t] + rint(6, 12))), o
    );
  }
  function P(e, t, a, o) {
    const n = pickR(
        ["str", "pow", "grap", "cardio", "foot", "iq"].filter((e) => "mma" === t || "grap" !== e),
      ),
      r = Math.max(0, Math.round(e / 4 + rint(-3, 6)));
    return {
      id: Math.random().toString(36).slice(2, 9),
      first: uname(o),
      last: any(LAST),
      nick: chance(0.35) ? pickR(d) : "",
      g: o,
      age: rint(20, 33),
      look: null,
      disc: t,
      wc: a,
      style: n,
      sk: F(e, n),
      rec: { w: r, l: Math.max(0, rint(0, Math.round(r / 3) + 2)), d: 0 },
    };
  }
  function B(e) {
    const [t, a, o, n, r, i, s, l, c, d] = e;
    return {
      id: `star:${o}`,
      first: t,
      nick: a,
      last: o,
      g: n,
      disc: r,
      wc: i,
      style: l,
      trait: c,
      talk: d,
      star: !0,
      age: rint(27, 34),
      look: null,
      sk: F(s, l),
      rec: { w: rint(20, 32), l: rint(0, 3), d: 0 },
    };
  }
  function W(e, t, a) {
    const o = h.filter((o) => o[4] === e && o[5] === t && o[3] === a).map(B),
      n = Array.from({ length: 15 - o.length }, (o, n) => P(80 - 1.6 * n - rint(0, 3), e, t, a));
    return [...o, ...n].sort((t, a) => $(a.sk, e) - $(t.sk, e));
  }
  (window.JOB_EVENTS ||= {}),
    Object.values(n).forEach((e) => e.jobs.forEach((e) => (window.JOB_EVENTS[e] ||= [])));
  const R = (e) => (g().ladder || []).find((t) => !t.me && t.id === e);
  function O() {
    const e = g(),
      t = f(),
      a = e.tier;
    (state.job = {
      t: t.jobs[a ? 1 : 0],
      c: FL_I18N.L("FIGHTER_COMBAT_SPORTS"),
      emp: t.promos[a],
      pay: 0,
      icon: t.ico,
      fighter: !0,
      perf: v(),
      yrs: state.job && state.job.fighter ? state.job.yrs : 0,
      worked: !1,
      asked: !1,
    }),
      renderAvatar(),
      renderStats();
  }
  function E(e, t, a) {
    if (window.FL_CAREERS && !window.FL_CAREERS.canStart(FL_I18N.L("JOBS_AND_FIGHTER"))) return;
    const o = athleticism(),
      n = ("function" == typeof MB ? MB().martial : {}) || {},
      r = (e) => n[e] || 0,
      i = Math.max(
        r(FL_I18N.L("SPIRITS_AND_KARATE")),
        r(FL_I18N.L("SPIRITS_AND_KICKBOXING")),
        r(FL_I18N.L("SPIRITS_AND_MUAY_THAI")),
        r(FL_I18N.L("SPIRITS_AND_TAEKWONDO")),
        r(FL_I18N.L("SPIRITS_AND_KUNG_FU")),
        r(FL_I18N.L("SPIRITS_AND_KRAV_MAGA")),
      ),
      s = Math.max(r("Jiu-Jitsu"), r(FL_I18N.L("SPIRITS_AND_JUDO")), r(FL_I18N.L("SPIRITS_AND_AIKIDO"))),
      l = g();
    (state.fighter = {
      disc: e,
      wc: t,
      tier: 0,
      ladder: null,
      belts: [],
      titles: [],
      rec: { w: 0, l: 0, d: 0, ko: 0, sub: 0 },
      streak: 0,
      sk: {
        str: clamp(Math.round(8 + 0.1 * o + i / 5)),
        pow: clamp(Math.round(8 + 0.1 * o)),
        grap: clamp(Math.round(6 + 0.05 * o + s / 4)),
        cardio: clamp(Math.round(10 + 0.12 * o + 0.05 * state.stats.Health)),
        chin: rint(35, 60),
        foot: clamp(Math.round(8 + 0.08 * o + i / 8)),
        iq: clamp(Math.round(6 + 0.08 * state.stats.Smarts)),
      },
      gym: 0,
      coach: 0,
      int: 1,
      trains: 0,
      trainAge: -1,
      hype: 0,
      damage: (l && l.damage) || 0,
      injury: null,
      fights: [],
      earn: 0,
      sponsors: [],
      contract: null,
      seen: [],
      start: state.age,
      retired: null,
    }),
      O(),
      a ||
        (say(
          FL_I18N.L("FIGHTER_I_STARTED_TRAINING_AS_IN", { VALUE: "mma" === e ? FL_I18N.L("FIGHTER_AN_MMA_FIGHTER") : "a boxer", TO_LOWER_CASE: t.toLowerCase() }),
        ),
        N(),
        jCard({
          tag: FL_I18N.L("JOBS_AND_FIGHTER"),
          iconSrc: f().ico,
          title: FL_I18N.L("FIGHTER_WELCOME_TO_THE_FIGHT_GAME"),
          lead: `${FL_I18N.L("FIGHTER_YOU_START_AT_THE_BOTTOM", { PROMOS: f().promos[0] })}<br><br>${FL_I18N.L("FIGHTER_TRAIN_HARD_WIN_FIGHTS_AND", { BELTS: f().belts[0] })}`,
          bars: k(e).map(([e, t]) => [t, g().sk[e]]),
          ok: () => {},
        }));
  }
  function q() {
    if (isOldEra())
      return notice(FL_I18N.L("JOBS_AND_FIGHTER"), FL_I18N.L("FIGHTER_PRO_FIGHTING_CAREERS_ARE_ONLY"), null, !0);
    if (state.age < 16) return notice(FL_I18N.L("JOBS_AND_TOO_YOUNG_2"), FL_I18N.L("FIGHTER_YOU_MUST_BE_AT_LEAST"), null, !0);
    if (m()) return N();
    if (g() && g().ended)
      return notice(
        FL_I18N.L("FIGHTER_CAREER_OVER"),
        FL_I18N.L("FIGHTER_YOUR_FIGHTING_CAREER_ENDED_WHEN", { ENDED: g().ended }),
        null,
        !0,
      );
    (sTitle.textContent = FL_I18N.L("FIGHTER_FIGHTER")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => window.openSpecialCareers());
    const e = g(),
      a = !!e,
      r = e && null != e.retired;
    (sList.innerHTML =
      (a
        ? `<div class="sec">${FL_I18N.L("FIGHTER_YOUR_CAREER")}</div><div class="row" data-fi="comeback"><img src="${n[e.disc].ico}"><div class="t"><b>${r ? FL_I18N.L("FIGHTER_COME_OUT_OF_RETIREMENT") : FL_I18N.L("FIGHTER_GET_BACK_IN_THE_GYM")}</b><span>${n[e.disc].n} · ${e.wc} · ${b(e.rec)}</span></div>${DOTS}</div>`
        : "") +
      `<div class="sec">${FL_I18N.L("FIGHTER_PICK_A_DISCIPLINE")}</div>` +
      `<div class="row" data-fi="boxing"><img src="${t.box}"><div class="t"><b>${FL_I18N.L("RELATIONSHIPS_AND_BOXING")}</b><span>${FL_I18N.L("FIGHTER_GLOVES_FOOTWORK_AND_KNOCKOUTS")}</span></div>${DOTS}</div>` +
      `<div class="row" data-fi="mma"><img src="${t.mma}"><div class="t"><b>MMA</b><span>${FL_I18N.L("FIGHTER_STRIKING_WRESTLING_AND_SUBMISSIONS_IN")}</span></div>${DOTS}</div>`),
      sList.querySelectorAll("[data-fi]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice");
            const t = e.dataset.fi;
            if ("comeback" === t)
              return state.job && !state.job.fighter
                ? iosConfirm(
                    FL_I18N.L("FIGHTER_QUIT_YOUR_JOB"),
                    FL_I18N.L("FIGHTER_YOU_LL_HAVE_TO_QUIT", { T: state.job.t }),
                    () => {
                      say(FL_I18N.L("FIGHTER_I_QUIT_MY_JOB_AS", { T: state.job.t })), (state.job = null), D();
                    },
                  )
                : D();
            const a = () =>
              socSelCard({
                icon: n[t].ico,
                title: n[t].n,
                tag: FL_I18N.L("JOBS_AND_FIGHTER"),
                lead: FL_I18N.L("FIGHTER_START_YOUR_CAREER_AS_AN", { TO_LOWER_CASE: n[t].n.toLowerCase() }),
                label: FL_I18N.L("FIGHTER_WEIGHT_CLASS"),
                opts: o,
                btn: FL_I18N.L("LIFE1900_START_TRAINING"),
                onGo: (e) => E(t, o[e]),
              });
            if (state.job && !state.job.fighter)
              return iosConfirm(
                FL_I18N.L("FIGHTER_QUIT_YOUR_JOB"),
                FL_I18N.L("FIGHTER_YOU_LL_HAVE_TO_QUIT", { T: state.job.t }),
                () => {
                  say(FL_I18N.L("FIGHTER_I_QUIT_MY_JOB_AS_2", { T: state.job.t })), (state.job = null), a();
                },
              );
            a();
          }),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  function D() {
    const e = g();
    if (e.damage >= 85)
      return notice(
        FL_I18N.L("FIGHTER_LICENSE_DENIED"),
        FL_I18N.L("FIGHTER_THE_ATHLETIC_COMMISSION_REVIEWED_YOUR"),
        null,
        !0,
      );
    const t = null != e.retired;
    (e.retired = null),
      (e.offer = null),
      e.ladder && 3 === e.tier && !C() && e.ladder.push(M),
      O(),
      say(t ? FL_I18N.L("FIGHTER_I_CAME_OUT_OF_RETIREMENT") : FL_I18N.L("FIGHTER_I_WENT_BACK_TO_FIGHTING")),
      notice(
        t ? FL_I18N.L("FIGHTER_THE_COMEBACK") : FL_I18N.L("FIGHTER_BACK_IN_THE_GYM"),
        t
          ? FL_I18N.L("FIGHTER_YOU_CAME_OUT_OF_RETIREMENT")
          : FL_I18N.L("FIGHTER_YOU_PICKED_UP_RIGHT_WHERE"),
        N,
        !0,
      );
  }
  function N() {
    const e = g();
    O(),
      (sTitle.textContent = "JOB"),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = window.openOccupation);
    const a = (e, t, a, o, n = DOTS) =>
        `<div class="row" data-fj="${e}"><img src="${t}"><div class="t"><b>${a}</b>${o}</div>${n}</div>`,
      o = H() - Y(),
      n = e.susp > state.age,
      r = e.injury && e.injury.until > state.age;
    (sList.innerHTML =
      a(
        "me",
        x() ? t.belt : f().ico,
        `${state.first} ${SURNAME}`,
        `<span>${f().n} · ${e.wc} · ${b(e.rec)} (${e.rec.ko} KO${"mma" === e.disc ? `, ${e.rec.sub} SUB` : ""}) · ${L()}</span>`,
      ) +
      `<div class="sec">${FL_I18N.L("TIMBER_METALS_FIGHT")}</div>` +
      a(
        "next",
        t.ring,
        FL_I18N.L("FIGHTER_NEXT_FIGHT"),
        `<span>${n ? FL_I18N.L("DEATH_AND_SUSPENDED") : r ? FL_I18N.L("FIGHTER_INJURED", { N: e.injury.n }) : o > 0 ? FL_I18N.L("FIGHTER_FIGHT_LEFT_THIS_YEAR", { O: o, VALUE: o > 1 ? "s" : "" }) : FL_I18N.L("FIGHTER_NO_MORE_FIGHTS_THIS_YEAR")}</span>`,
      ) +
      a("train", t.lift, FL_I18N.L("CRIME_AND_TRAIN"), `<span>${FL_I18N.L("FIGHTER_SESSION_LEFT_THIS_YEAR", { A: A(), VALUE: 1 === A() ? "" : "s" })}</span>`) +
      a("rank", t.up, FL_I18N.L("FIGHTER_RANKINGS"), `<span>${FL_I18N.L("FIGHTER_DIVISION", { WC: e.wc })}</span>`, CHEV) +
      a(
        "hist",
        t.note,
        FL_I18N.L("FIGHTER_FIGHT_HISTORY"),
        `<span>${FL_I18N.L("FIGHTER_FIGHT", { LENGTH: e.fights.length, VALUE: 1 === e.fights.length ? "" : "s" })}</span>`,
        CHEV,
      ) +
      `<div class="sec">${FL_I18N.L("KID_EVENTS_BUSINESS")}</div>` +
      a("team", t.deal, FL_I18N.L("WAR_AND_TEAM"), `<span>${l[e.gym][0]} · ${c[e.coach][0]}</span>`, CHEV) +
      a(
        "deals",
        t.money,
        FL_I18N.L("FIGHTER_CONTRACTS_SPONSORS"),
        `<span>${FL_I18N.L("FIGHTER_SPONSOR", { LENGTH: e.sponsors.length, VALUE: 1 === e.sponsors.length ? "" : "s", VALUE_2: e.contract ? ` · ${e.contract.promo} deal` : "" })}</span>`,
        CHEV,
      ) +
      a("callout", t.mic, FL_I18N.L("FIGHTER_CALL_SOMEONE_OUT"), `<span>${FL_I18N.L("FIGHTER_TRY_TO_FORCE_A_MATCHUP")}</span>`) +
      a("peds", t.pill, FL_I18N.L("FIGHTER_PERFORMANCE_ENHANCERS"), `<span>${FL_I18N.L("FIGHTER_GET_A_CHEMICAL_EDGE")}</span>`) +
      a("retire", t.stop, FL_I18N.L("MILEV_RANGERS_RETIRE"), `<span>${FL_I18N.L("FIGHTER_HANG_UP_THE_GLOVES")}</span>`)),
      sList.querySelectorAll("[data-fj]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), G[e.dataset.fj]();
          }),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  const G = {
    me() {
      const e = g();
      jCard({
        tag: FL_I18N.L("JOBS_AND_FIGHTER"),
        iconSrc: f().ico,
        title: `${state.first} ${SURNAME}`,
        close: !0,
        rows: [
          [FL_I18N.L("MENUS_AND_DISCIPLINE"), f().n],
          [FL_I18N.L("FIGHTER_WEIGHT_CLASS_2"), e.wc],
          [FL_I18N.L("FAMILY_TREE_RECORD"), `${b(e.rec)} (${e.rec.ko} KO${"mma" === e.disc ? `, ${e.rec.sub} SUB` : ""})`],
          [FL_I18N.L("MAFIA_STANDING"), L()],
          [FL_I18N.L("MY_JOB_PROMOTION"), f().promos[e.tier]],
          ...(e.belts.length ? [[FL_I18N.L("FIGHTER_BELTS"), e.belts.join(", ")]] : []),
          [FL_I18N.L("BASKETBALL_CAREER_EARNINGS"), usd(e.earn)],
        ],
        bars: [
          ...k(e.disc).map(([t, a]) => [a, e.sk[t]]),
          [FL_I18N.L("FIGHTER_HYPE"), e.hype, "#e8b500"],
          [FL_I18N.L("FIGHTER_BRAIN_DAMAGE"), e.damage, "#b3261e"],
        ],
      });
    },
    next: ee,
    train: J,
    rank: function () {
      const e = g();
      if (
        ((sTitle.textContent = FL_I18N.L("FIGHTER_RANKINGS_2")),
        (sSub.style.display = "none"),
        (sBack.innerHTML = BACK_ICON),
        (sBack.onclick = N),
        !e.ladder)
      )
        return (
          (sList.innerHTML =
            `<div class="sec">${e.wc} · ${f().promos[3]}</div><div class="row"><div class="t"><span style="white-space:normal;line-height:1.5">${FL_I18N.L("FIGHTER_YOU_RE_NOT_RANKED_YET", { PROMOS: f().promos[3] })}</span></div></div>` +
            Q()
              .map(
                (e, t) =>
                  `<div class="row"><i class="face" data-fc="${t}"></i><div class="t"><b>${t ? `#${t}` : "C"} · ${y(e)}</b><span>${b(e.rec)}${e.star ? ` · ${e.trait}` : ""}</span></div></div>`,
              )
              .join("")),
          Q().forEach((e, t) => {
            const a = sList.querySelector(`[data-fc="${t}"]`);
            a && a.replaceWith(npcFace(j(e), e.g, e.age, "happy", "face"));
          }),
          (sList.scrollTop = 0),
          screen.classList.add("open")
        );
      (sList.innerHTML =
        `<div class="sec">${e.wc} · ${f().promos[3]}</div>` +
        e.ladder
          .map(
            (a, o) =>
              `<div class="row${a.me ? " dis" : ""}"><i class="face" data-fc="${o}"></i><div class="t"><b>${o ? `#${o}` : "C"} · ${a.me ? `${state.first} ${SURNAME} <em>${FL_I18N.L("CHURCH_YOU")}</em>` : y(a)}</b><span>${a.me ? b(e.rec) : `${b(a.rec)}${a.star ? ` · ${a.trait}` : ""}`}</span></div>${0 === o ? `<img class="seal" src="${t.belt}" alt="">` : ""}</div>`,
          )
          .join("")),
        e.ladder.forEach((e, t) => {
          const a = sList.querySelector(`[data-fc="${t}"]`);
          a &&
            a.replaceWith(
              e.me
                ? npcFace(state.look, PG(), state.age, "happy", "face")
                : npcFace(j(e), e.g, e.age, "happy", "face"),
            );
        }),
        (sList.scrollTop = 0),
        screen.classList.add("open");
    },
    hist: function () {
      const e = g();
      (sTitle.textContent = FL_I18N.L("FIGHTER_FIGHT_HISTORY_2")),
        (sSub.style.display = "none"),
        (sBack.innerHTML = BACK_ICON),
        (sBack.onclick = N),
        (sList.innerHTML =
          `<div class="sec">${b(e.rec)} · ${e.rec.ko} KO${"mma" === e.disc ? ` · ${e.rec.sub} SUB` : ""}</div>` +
          (e.fights.length
            ? [...e.fights]
                .reverse()
                .map(
                  (e) =>
                    `<div class="row"><img src="${"W" === e.res ? (e.title ? t.belt : t.cool) : "L" === e.res ? t.sad : t.judge}"><div class="t"><b>${"W" === e.res ? FL_I18N.L("FIGHTER_WIN") : "L" === e.res ? FL_I18N.L("INVEST_LOSS") : FL_I18N.L("FIGHTER_DRAW")} vs ${e.opp}</b><span>${FL_I18N.L("FIGHTER_AGE", { HOW: e.how, VALUE: e.r ? `, Round ${e.r}` : "", AGE: e.age, L: e.title ? FL_I18N.L("FIGHTER_TITLE_FIGHT_2") : "" })}</span></div></div>`,
                )
                .join("")
            : `<div class="row"><div class="t"><span>${FL_I18N.L("FIGHTER_NO_FIGHTS_YET")}</span></div></div>`)),
        (sList.scrollTop = 0),
        screen.classList.add("open");
    },
    team: function e() {
      const a = g();
      (sTitle.textContent = FL_I18N.L("FIGHTER_TEAM")),
        (sSub.style.display = "none"),
        (sBack.innerHTML = BACK_ICON),
        (sBack.onclick = N);
      const o = (e, t, a, o, n) =>
        `<div class="row${n ? " dis" : ""}" data-tm="${e}"><img src="${t}"><div class="t"><b>${a}${n ? ` <em>${FL_I18N.L("FIGHTER_CURRENT")}</em>` : ""}</b><span>${o}</span></div>${n ? "" : DOTS}</div>`;
      (sList.innerHTML =
        `<div class="sec">${FL_I18N.L("JOBS_GYM")}</div>` +
        l
          .map(([e, n, r], i) =>
            o(`g${i}`, t.lift, e, r ? `${usd(localPrice(r))}/year` : FL_I18N.L("ACCOUNT_MARKET_FREE"), i === a.gym),
          )
          .join("") +
        `<div class="sec">${FL_I18N.L("FIGHTER_COACH")}</div>` +
        c
          .map(([e, n, r], i) =>
            o(
              `c${i}`,
              i ? t.suit : t.ban,
              e,
              r ? `${usd(localPrice(r))}/year` : FL_I18N.L("FIGHTER_TRAIN_YOURSELF"),
              i === a.coach,
            ),
          )
          .join("") +
        `<div class="sec">${FL_I18N.L("FIGHTER_DIVISION_2")}</div>` +
        o("wc", t.diet, FL_I18N.L("FIGHTER_CHANGE_WEIGHT_CLASS"), FL_I18N.L("FIGHTER_CURRENTLY", { WC: a.wc }))),
        sList.querySelectorAll("[data-tm]:not(.dis)").forEach(
          (t) =>
            (t.onclick = () => {
              play("choice");
              const o = t.dataset.tm;
              if ("wc" === o) return V();
              const n = "g" === o[0],
                r = +o.slice(1),
                [i, , s] = (n ? l : c)[r],
                d = localPrice(s);
              return s && state.money < d
                ? notice(FL_I18N.L("HOUSING_CARS_FLAT_BROKE"), FL_I18N.L("FIGHTER_COSTS_A_YEAR", { I: i, USD: usd(d) }), null, !0)
                : n && r >= 2 && a.tier < r - 1
                  ? notice(
                      FL_I18N.L("ACCOUNT_MARKET_NOT_YET"),
                      FL_I18N.L("FIGHTER_ONLY_WORKS_WITH_ESTABLISHED_FIGHTERS", { I: i }),
                      null,
                      !0,
                    )
                  : (s && (state.money -= d),
                    n ? (a.gym = r) : (a.coach = r),
                    (a[n ? "gymPaid" : "coachPaid"] = state.age),
                    renderStats(),
                    say(
                      r
                        ? `I ${n ? "joined" : "hired"} ${i}${s ? FL_I18N.L("FIGHTER_FOR_A_YEAR", { USD: usd(d) }) : ""}.`
                        : FL_I18N.L("FIGHTER_I_WENT_BACK_TO", { VALUE: n ? FL_I18N.L("FIGHTER_TRAINING_IN_THE_GARAGE") : FL_I18N.L("FIGHTER_TRAINING_WITHOUT_A_COACH") }),
                    ),
                    void e());
            }),
        ),
        (sList.scrollTop = 0),
        screen.classList.add("open");
    },
    deals: _,
    callout: function () {
      const e = g();
      if (!C())
        return notice(
          FL_I18N.L("FIGHTER_WHO_ARE_YOU"),
          FL_I18N.L("FIGHTER_NOBODY_IN_THE_BIG_LEAGUES"),
          null,
          !0,
        );
      const a = I(),
        o = e.ladder.slice(0, a).filter((e) => !e.me);
      if (!o.length)
        return notice(FL_I18N.L("FIGHTER_TOP_OF_THE_MOUNTAIN"), FL_I18N.L("FIGHTER_YOU_RE_THE_CHAMPION_THEY"), null, !0);
      socSelCard({
        icon: t.mic,
        title: FL_I18N.L("FIGHTER_CALL_SOMEONE_OUT"),
        tag: FL_I18N.L("JOBS_AND_FIGHTER"),
        lead: FL_I18N.L("FIGHTER_WHO_DO_YOU_WANT_TO"),
        label: FL_I18N.L("FIGHTER_OPPONENT"),
        opts: o.map((t) => `${e.ladder.indexOf(t) ? `#${e.ladder.indexOf(t)}` : "C"} ${w(t)}`),
        btn: FL_I18N.L("MILEV_RANGERS_CALL_THEM_OUT"),
        onGo: (t) => {
          const n = o[t],
            r = a - e.ladder.indexOf(n);
          if (
            (say(FL_I18N.L("FIGHTER_I_CALLED_OUT_IN_FRONT", { W: w(n) })),
            chance(Math.max(0.1, 0.75 - 0.12 * r + e.hype / 250)))
          )
            return (
              (e.callout = n.id),
              (e.offer = null),
              (e.hype = clamp(e.hype + rint(2, 6))),
              notice(
                FL_I18N.L("FIGHTER_FIGHT_ON"),
                FL_I18N.L("FIGHTER_ACCEPTED_YOUR_CHALLENGE_YOUR_NEXT", { W: w(n), VALUE: "f" === n.g ? "her" : "him" }),
                null,
                !0,
              )
            );
          (e.hype = clamp(e.hype - rint(1, 4))),
            notice(FL_I18N.L("ACCOUNT_SECURITY_IGNORED"), FL_I18N.L("FIGHTER_LAUGHED_OFF_YOUR_CALLOUT", { W: w(n), VALUE: n.talk ? `: "${n.talk}"` : "." }), null, !0);
        },
      });
    },
    peds: function () {
      const e = g(),
        a = localPrice(1e3 * rint(2, 6));
      jCard({
        tag: FL_I18N.L("JOBS_AND_FIGHTER"),
        iconSrc: t.pill,
        title: FL_I18N.L("FIGHTER_PERFORMANCE_ENHANCERS"),
        close: !0,
        lead: `${FL_I18N.L("FIGHTER_A_GUY_AT_THE_GYM")}<br><br>${FL_I18N.L("FIGHTER_DRUG_TESTERS_MIGHT_NOT_BE")}`,
        rows: [[FL_I18N.L("JOBS_AND_COST"), usd(a)]],
        choices: [
          [
            FL_I18N.L("WARD_TAKE_THEM"),
            () => {
              if (state.money < a) return notice(FL_I18N.L("HOUSING_CARS_FLAT_BROKE"), FL_I18N.L("CRIME_AND_YOU_CAN_T_AFFORD_THEM"), null, !0);
              (state.money -= a),
                (e.ped = state.age + 2),
                (e.pedEver = !0),
                (e.sk.pow = clamp(e.sk.pow + rint(2, 5))),
                (e.sk.cardio = clamp(e.sk.cardio + rint(2, 5))),
                renderStats(),
                say(FL_I18N.L("FIGHTER_I_STARTED_TAKING_PERFORMANCE_ENHANCING")),
                notice(FL_I18N.L("FIGHTER_JUICED"), FL_I18N.L("FIGHTER_YOU_FEEL_STRONGER_THAN_EVER"), null, !0);
            },
            "dark",
          ],
          [FL_I18N.L("FIGHTER_STAY_CLEAN"), () => say(FL_I18N.L("FIGHTER_I_TURNED_DOWN_PERFORMANCE_ENHANCING"))],
        ],
      });
    },
    retire() {
      iosConfirm(FL_I18N.L("MILEV_RANGERS_RETIRE"), FL_I18N.L("FIGHTER_ARE_YOU_SURE_YOU_WANT", { TO_LOWER_CASE: f().n.toLowerCase() }), K);
    },
  };
  function K() {
    const e = g();
    (e.retired = state.age),
      (state.job = null),
      renderAvatar(),
      renderStats(),
      C() && (e.ladder.splice(I(), 1), (e.belts = [])),
      say(FL_I18N.L("FIGHTER_I_RETIRED_FROM_WITH_A", { TO_LOWER_CASE: f().n.toLowerCase(), B: b(e.rec) })),
      notice(FL_I18N.L("FAMILY_EVENTS_RETIRED"), FL_I18N.L("FIGHTER_YOU_HUNG_UP_THE_GLOVES", { B: b(e.rec) }), window.openOccupation, !0);
  }
  const U = [
    ["bag", FL_I18N.L("FIGHTER_HEAVY_BAG"), t.box, FL_I18N.L("FIGHTER_POUND_THE_BAG"), { str: 3, pow: 2 }],
    ["pads", FL_I18N.L("FIGHTER_PAD_WORK"), t.box, FL_I18N.L("FIGHTER_WORK_COMBINATIONS_WITH_YOUR_COACH"), { str: 3, iq: 2 }],
    ["spar", FL_I18N.L("FIGHTER_SPARRING"), t.spar, FL_I18N.L("FIGHTER_GET_REAL_ROUNDS_IN"), { str: 2, foot: 3, iq: 2 }],
    ["grap", FL_I18N.L("FIGHTER_WRESTLING_JIU_JITSU"), t.grap, FL_I18N.L("FIGHTER_TAKEDOWNS_AND_SUBMISSIONS"), { grap: 4 }, "mma"],
    ["sc", FL_I18N.L("FIGHTER_STRENGTH_CONDITIONING"), t.lift, FL_I18N.L("FIGHTER_BUILD_POWER_IN_THE_WEIGHT"), { pow: 3, cardio: 2 }],
    ["road", FL_I18N.L("FIGHTER_ROADWORK"), t.run, FL_I18N.L("FIGHTER_RUN_BEFORE_SUNRISE"), { cardio: 4 }],
    ["film", FL_I18N.L("FIGHTER_FILM_STUDY"), t.tv, FL_I18N.L("FIGHTER_BREAK_DOWN_FIGHT_FOOTAGE"), { iq: 4 }],
    ["diet", FL_I18N.L("FIGHTER_DIET_WEIGHT_CUT"), t.diet, FL_I18N.L("FIGHTER_MAKE_WEIGHT_FOR_YOUR_NEXT"), {}],
    ["ice", FL_I18N.L("FIGHTER_ICE_BATH_RECOVERY"), t.ice, FL_I18N.L("FIGHTER_HEAL_UP_AND_RECOVER"), {}],
    ["zen", FL_I18N.L("FAMILY_TREE_MEDITATION"), t.zen, FL_I18N.L("FIGHTER_GET_YOUR_MIND_RIGHT"), {}],
  ];
  function J() {
    const e = g();
    (sTitle.textContent = FL_I18N.L("FIGHTER_TRAIN")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = N),
      (sList.innerHTML =
        `<div class="row" data-tr="int"><img src="${t.muscle}"><div class="t"><b>${FL_I18N.L("FIGHTER_INTENSITY_2", { VALUE: [FL_I18N.L("HAIR_AND_LIGHT"), FL_I18N.L("AVATAR_AND_NORMAL"), FL_I18N.L("FIGHTER_HARD")][e.int] })}</b><span>${FL_I18N.L("FIGHTER_SESSION_LEFT_THIS_YEAR_2", { A: A(), VALUE: 1 === A() ? "" : "s", L: l[e.gym][0] })}</span></div>${DOTS}</div><div class="sec">${FL_I18N.L("FIGHTER_SESSIONS")}</div>` +
        U.filter((t) => !t[5] || t[5] === e.disc)
          .map(
            ([e, t, a, o]) =>
              `<div class="row" data-tr="${e}"><img src="${a}"><div class="t"><b>${t}</b><span>${o}</span></div>${DOTS}</div>`,
          )
          .join("")),
      sList.querySelectorAll("[data-tr]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"),
              "int" === e.dataset.tr
                ? socSelCard({
                    icon: t.muscle,
                    title: FL_I18N.L("FIGHTER_TRAINING_INTENSITY"),
                    tag: FL_I18N.L("JOBS_AND_FIGHTER"),
                    lead: `${FL_I18N.L("FIGHTER_HOW_HARD_DO_YOU_WANT")}<br><br>${FL_I18N.L("FIGHTER_HARDER_TRAINING_BUILDS_SKILLS_FASTER")}`,
                    label: FL_I18N.L("FIGHTER_INTENSITY"),
                    opts: [FL_I18N.L("HAIR_AND_LIGHT"), FL_I18N.L("AVATAR_AND_NORMAL"), FL_I18N.L("FIGHTER_HARD")],
                    btn: FL_I18N.L("FIGHTER_SET_INTENSITY"),
                    onGo: (e) => {
                      (g().int = e),
                        say(FL_I18N.L("FIGHTER_I_SWITCHED_TO_TRAINING", { VALUE: ["light", "normal", "hard"][e] })),
                        screen.classList.add("open"),
                        J();
                    },
                  })
                : (function (e) {
                    const t = g(),
                      o = U.find((t) => t[0] === e);
                    if (t.injury && t.injury.until > state.age && t.injury.bad && "ice" !== e)
                      return notice(
                        FL_I18N.L("BASKETBALL_INJURED"),
                        FL_I18N.L("FIGHTER_YOU_CAN_T_TRAIN_HARD", { N: t.injury.n }),
                        null,
                        !0,
                      );
                    if (!A())
                      return notice(
                        FL_I18N.L("FIGHTER_EXHAUSTED"),
                        FL_I18N.L("FIGHTER_YOUR_BODY_CAN_T_TAKE"),
                        null,
                        !0,
                      );
                    t.trainAge !== state.age && ((t.trainAge = state.age), (t.trains = 0));
                    t.trains++;
                    const n = () => {
                      screen.classList.add("open"), J();
                    };
                    if ("diet" === e)
                      return (
                        (t.dietAge = state.age),
                        say(FL_I18N.L("FIGHTER_I_DIALED_IN_MY_DIET")),
                        notice(
                          FL_I18N.L("FIGHTER_ON_WEIGHT"),
                          FL_I18N.L("FIGHTER_YOUR_NUTRITIONIST_HAS_YOU_RIGHT"),
                          n,
                          !0,
                        )
                      );
                    if ("ice" === e) {
                      const e = t.injury && chance(0.5);
                      return (
                        e && (t.injury = null),
                        (state.stats.Health = clamp(state.stats.Health + rint(2, 5))),
                        renderStats(),
                        say(FL_I18N.L("FIGHTER_I_SPENT_TIME_IN_ICE")),
                        notice(
                          FL_I18N.L("ACCOUNT_SECURITY_RECOVERED"),
                          e
                            ? FL_I18N.L("FIGHTER_THE_RECOVERY_WORK_PAID_OFF")
                            : FL_I18N.L("FIGHTER_YOU_FEEL_FRESH_AND_LOOSE"),
                          n,
                          !0,
                        )
                      );
                    }
                    if ("zen" === e)
                      return (
                        (t.edge = state.age),
                        say(FL_I18N.L("FIGHTER_I_MEDITATED_TO_GET_MY")),
                        notice(
                          FL_I18N.L("FIGHTER_LOCKED_IN"),
                          FL_I18N.L("FIGHTER_YOUR_MIND_FEELS_CLEAR_AND"),
                          n,
                          !0,
                        )
                      );
                    "film" === e && t.offer && (t.offer.scouted = !0);
                    const r =
                        l[t.gym][1] *
                        ("pads" === e ? c[t.coach][1] * (t.coach ? 1.15 : 0.8) : c[t.coach][1]) *
                        [0.7, 1, 1.35][t.int] *
                        (t.ped > state.age ? 1.25 : 1) *
                        1.3,
                      i = Object.entries(o[4]).map(([e, a]) => {
                        const o = Math.max(
                          0,
                          Math.round(a * r * (1 - t.sk[e] / 115) * (0.6 + 0.8 * Math.random())),
                        );
                        return (t.sk[e] = clamp(t.sk[e] + o)), [e, o];
                      });
                    (state.stats.Happiness = clamp(
                      state.stats.Happiness - [0, rint(0, 1), rint(1, 3)][t.int],
                    )),
                      (state.stats.Health = clamp(state.stats.Health + (t.int < 2 ? rint(0, 1) : 0)));
                    let s = "";
                    if (chance([0.01, 0.03, 0.07][t.int] + ("spar" === e ? 0.04 : 0))) {
                      const e = pickR(u.filter((e) => !e[1] || 2 === t.int));
                      (t.injury = { n: e[0], bad: !!e[1], until: state.age + 1 }),
                        hurt(),
                        (s = `<br><br>${FL_I18N.L("FIGHTER_YOU_SUFFERED_DURING_THE_SESSION", { E: e[0] })}`);
                    }
                    "spar" === e &&
                      chance(0.12) &&
                      ((t.sk.chin = clamp(t.sk.chin - 1)), (t.damage = Math.min(100, t.damage + 1)));
                    if (2 === t.int && "spar" === e && chance(0.003))
                      return say(FL_I18N.L("FIGHTER_I_TRAINED", { TO_LOWER_CASE: o[1].toLowerCase() })), le(pickR(T));
                    renderStats(),
                      O(),
                      say(FL_I18N.L("FIGHTER_I_TRAINED", { TO_LOWER_CASE: o[1].toLowerCase() })),
                      jCard({
                        tag: FL_I18N.L("FIGHTER_TRAINING"),
                        iconSrc: o[2],
                        title: o[1],
                        lead: `${pickR([FL_I18N.L("FIGHTER_YOU_PUT_IN_THE_WORK"), FL_I18N.L("FIGHTER_ANOTHER_DAY_AT_THE_OFFICE"), FL_I18N.L("FIGHTER_BLOOD_SWEAT_AND_TEARS"), FL_I18N.L("FIGHTER_YOU_LEFT_EVERYTHING_IN_THE")])}${i.some((e) => e[1]) ? "" : FL_I18N.L("FIGHTER_IT_WAS_A_SLOW_DAY")}${s}`,
                        bars: i.map(([e]) => [a.find((t) => t[0] === e)[1], t.sk[e]]),
                        ok: n,
                      });
                  })(e.dataset.tr);
          }),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  function V() {
    const e = g(),
      a = o.filter((t) => t !== e.wc);
    socSelCard({
      icon: t.diet,
      title: FL_I18N.L("FIGHTER_CHANGE_WEIGHT_CLASS"),
      tag: FL_I18N.L("JOBS_AND_FIGHTER"),
      lead: FL_I18N.L("FIGHTER_MOVE_TO_A_NEW_DIVISION", { VALUE: C() ? "<br><br>You will start lower in the rankings of your new division." : "", VALUE_2: x() ? " Your belt will be vacated." : "" }),
      label: FL_I18N.L("FIGHTER_NEW_DIVISION"),
      opts: a,
      btn: FL_I18N.L("FIGHTER_CHANGE_DIVISION"),
      onGo: (t) => {
        const o = C(),
          n = a[t];
        (e.wc = n),
          (e.belts = []),
          o && ((e.ladder = W(e.disc, n, PG())), e.ladder.splice(rint(7, 11), 0, M)),
          say(FL_I18N.L("FIGHTER_I_MOVED_TO_THE_DIVISION", { TO_LOWER_CASE: n.toLowerCase() })),
          screen.classList.add("open"),
          N();
      },
    });
  }
  function _() {
    const e = g();
    (sTitle.textContent = FL_I18N.L("FIGHTER_DEALS")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = N),
      (sList.innerHTML =
        `<div class="sec">${FL_I18N.L("FIGHTER_PROMOTER")}</div>` +
        (e.contract
          ? `<div class="row"><img src="${t.deal}"><div class="t"><b>${e.contract.promo}</b><span>${FL_I18N.L("FIGHTER_FIGHT_LEFT_BIGGER_PURSES", { LEFT: e.contract.left, VALUE: 1 === e.contract.left ? "" : "s" })}</span></div></div>`
          : `<div class="row"><img src="${t.deal}"><div class="t"><b>${FL_I18N.L("FIGHTER_FREE_AGENT")}</b><span>${FL_I18N.L("FIGHTER_NO_EXCLUSIVE_PROMOTER")}</span></div></div>`) +
        `<div class="sec">${FL_I18N.L("FIGHTER_SPONSORS")}</div>` +
        (e.sponsors.length
          ? e.sponsors
              .map(
                (e) =>
                  `<div class="row"><img src="${t.cash}"><div class="t"><b>${e.n}</b><span>${FL_I18N.L("FIGHTER_YEAR_UNTIL_AGE", { USD: usd(e.pay), UNTIL: e.until })}</span></div></div>`,
              )
              .join("")
          : `<div class="row"><div class="t"><span>${FL_I18N.L("FIGHTER_NO_SPONSORS_YET")}</span></div></div>`) +
        `<div class="row" data-dl="find"><img src="${t.money}"><div class="t"><b>${FL_I18N.L("FIGHTER_FIND_A_SPONSOR")}</b><span>${FL_I18N.L("FIGHTER_PITCH_YOURSELF_TO_BRANDS")}</span></div>${DOTS}</div>`);
    (sList.querySelector('[data-dl="find"]').onclick = () => {
      play("choice"),
        (function () {
          const e = g();
          if (e.pitchAge === state.age)
            return notice(FL_I18N.L("SPEND_EVENTS_NOT_NOW"), FL_I18N.L("FIGHTER_YOU_ALREADY_PITCHED_YOURSELF_TO"), null, !0);
          if (
            ((e.pitchAge = state.age),
            !chance(Math.min(0.9, 0.1 + e.hype / 120 + 0.12 * e.tier)) || e.sponsors.length >= 3)
          )
            return (
              say(FL_I18N.L("FIGHTER_NO_BRANDS_WANTED_TO_SPONSOR")),
              notice(
                FL_I18N.L("JOBS_AND_NO_TAKERS"),
                FL_I18N.L("FIGHTER_BRANDS_AREN_T_INTERESTED_IN"),
                null,
                !0,
              )
            );
          const a = pickR(z.filter((t) => !e.sponsors.some((e) => e.n === t))),
            o = localPrice(
              100 * Math.round(([500, 5e3, 6e4, 6e5][e.tier] * (0.6 + e.hype / 80) * (1 + S() / 30)) / 100),
            ),
            n = rint(1, 3);
          jCard({
            tag: FL_I18N.L("JOBS_AND_FIGHTER"),
            iconSrc: t.cash,
            title: a,
            lead: FL_I18N.L("FIGHTER_WANTS_YOU_TO_WEAR_THEIR", { A: a }),
            rows: [
              [FL_I18N.L("ACTING_PAY"), `${usd(o)}/year`],
              [FL_I18N.L("DEATH_AND_LENGTH"), FL_I18N.L("MAFIA_YEAR", { N: n, VALUE: n > 1 ? "s" : "" })],
            ],
            choices: [
              [
                FL_I18N.L("MILEV_GENERAL_SIGN_IT"),
                () => {
                  e.sponsors.push({ n: a, pay: o, until: state.age + n }),
                    (state.money += o),
                    renderStats(),
                    say(FL_I18N.L("FIGHTER_I_SIGNED_A_SPONSORSHIP_DEAL", { A: a })),
                    notice(
                      FL_I18N.L("SOCIAL_ACCOUNTS_SPONSORED"),
                      FL_I18N.L("FIGHTER_YOU_RE_NOW_SPONSORED_BY", { A: a }),
                      () => {
                        screen.classList.add("open"), _();
                      },
                      !0,
                    );
                },
                "green",
              ],
              [FL_I18N.L("MILEV_RAIDERS_TURN_IT_DOWN"), () => say(FL_I18N.L("FIGHTER_I_TURNED_DOWN_A_SPONSORSHIP", { A: a }))],
            ],
          });
        })();
    }),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  const z = [
    FL_I18N.L("FIGHTER_THUNDER_JUICE_ENERGY"),
    FL_I18N.L("FIGHTER_KNUCKLE_UP_APPAREL"),
    FL_I18N.L("FIGHTER_IRON_GRIP_SUPPLEMENTS"),
    "SlamCola",
    FL_I18N.L("FIGHTER_VENOM_FIGHTWEAR"),
    FL_I18N.L("FIGHTER_LION_HEART_MOUTHGUARDS"),
    FL_I18N.L("FIGHTER_PRIMEFUEL_SHAKES"),
  ];
  const Q = () => {
    const e = g();
    return e.preview && e.preview.wc === e.wc
      ? e.preview.list
      : (e.preview = { wc: e.wc, list: W(e.disc, e.wc, PG()).slice(0, 5) }).list;
  };
  function X() {
    const e = g(),
      t = PG();
    if (C()) {
      const t = I(),
        a = e.ladder;
      if (e.callout) {
        const o = R(e.callout);
        if (((e.callout = null), o)) return { opp: o, title: 0 === a.indexOf(o) || 0 === t };
      }
      if (0 === t) return { opp: a[rint(1, Math.min(3, a.length - 1))], title: !0 };
      if (t <= 3 && chance(0.65)) return { opp: a[0], title: !0 };
      const o = Math.max(1, t - rint(1, 3));
      return o >= t ? { opp: a[0], title: !0 } : { opp: a[o], title: !1 };
    }
    return { opp: P(Math.min(80, s[e.tier] + rint(-6, 6) + e.tier * e.streak), e.disc, e.wc, t), title: !1 };
  }
  function Z(e, t, a = {}) {
    const o = g(),
      [n, s] = t ? i : r[o.tier][1],
      l = (o.hype / 100) ** 1.4,
      c =
        localPrice(100 * Math.round((n + (s - n) * l * (0.5 + 0.5 * Math.random())) / 100)) *
        (o.contract ? 1.3 : 1) *
        (1 + S() / 40);
    return {
      opp: e,
      title: t,
      disc: o.disc,
      rounds: t ? f().titleRounds : f().rounds[o.tier],
      purse: o.tier || t ? Math.round(c) : 0,
      promo: f().promos[o.tier],
      big: o.tier >= 2 || t,
      ...a,
    };
  }
  function ee() {
    const e = g();
    if (e.susp > state.age)
      return notice(
        FL_I18N.L("DEATH_AND_SUSPENDED"),
        FL_I18N.L("FIGHTER_THE_ATHLETIC_COMMISSION_HAS_SUSPENDED"),
        null,
        !0,
      );
    if (e.injury && e.injury.until > state.age && e.injury.bad)
      return notice(FL_I18N.L("BASKETBALL_INJURED"), FL_I18N.L("FIGHTER_YOU_CAN_T_FIGHT_WITH", { N: e.injury.n }), null, !0);
    if (Y() >= H())
      return notice(
        FL_I18N.L("MINING_AND_DONE_FOR_THE_YEAR"),
        FL_I18N.L("FIGHTER_YOU_VE_ALREADY_HAD_ALL"),
        null,
        !0,
      );
    if (0 === e.tier && e.rec.w >= 3 && state.age >= 18 && e.proNo !== state.age)
      return (function () {
        const e = g();
        jCard({
          tag: FL_I18N.L("JOBS_AND_FIGHTER"),
          iconSrc: t.deal,
          title: FL_I18N.L("FIGHTER_TURN_PRO"),
          lead: `${FL_I18N.L("FIGHTER_YOUR_AMATEUR_RECORD_OF_CAUGHT", { B: b(e.rec), PROMOS: f().promos[1] })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
          choices: [
            [
              FL_I18N.L("FIGHTER_TURN_PRO_2"),
              () => {
                (e.tier = 1),
                  (e.amateur = { ...e.rec }),
                  (e.rec = { w: 0, l: 0, d: 0, ko: 0, sub: 0 }),
                  (e.streak = 0),
                  (e.offer = null),
                  O(),
                  say(FL_I18N.L("FIGHTER_I_TURNED_PRO_WITH", { PROMOS: f().promos[1] })),
                  notice(
                    FL_I18N.L("FIGHTER_PRO_FIGHTER"),
                    FL_I18N.L("FIGHTER_YOU_SIGNED_WITH_YOUR_PROFESSIONAL", { PROMOS: f().promos[1] }),
                    () => {
                      screen.classList.add("open"), N();
                    },
                    !0,
                  );
              },
              "green",
            ],
            [
              FL_I18N.L("FIGHTER_STAY_AMATEUR_FOR_NOW"),
              () => {
                (e.proNo = state.age), say(FL_I18N.L("FIGHTER_I_DECIDED_TO_STAY_AMATEUR")), (e.offer = null);
              },
            ],
          ],
        });
      })();
    if (!e.offer || e.offer.age !== state.age || e.offer.used) {
      const { opp: t, title: a } = X();
      e.offer = { age: state.age, id: t.id, o: C() ? null : t, title: a, scouted: !1 };
    }
    const a = e.offer.o || R(e.offer.id);
    if (!a) return (e.offer = null), ee();
    !(function (e) {
      const a = g(),
        o = e.opp,
        n = $(o.sk, e.disc),
        r = a.offer && a.offer.scouted ? n : clamp(n + rint(-12, 12)),
        i = a.ladder ? a.ladder.indexOf(o) : -1;
      jCard({
        tag: e.title ? FL_I18N.L("FIGHTER_TITLE_FIGHT") : FL_I18N.L("TIMBER_METALS_FIGHT"),
        iconSrc: e.title ? t.belt : t.ring,
        title: `vs. ${w(o)}`,
        close: !0,
        person: { name: y(o), look: j(o), g: o.g, age: o.age, mood: "angry" },
        lead: `${e.title ? FL_I18N.L("FIGHTER_YOU_VE_BEEN_OFFERED_A", { BELTS: f().belts[0] }) : FL_I18N.L("FIGHTER_WANTS_TO_BOOK_YOU_AGAINST", { PROMO: e.promo, W: w(o) })}${o.star ? `<br><br>${FL_I18N.L("FIGHTER_IS_KNOWN_FOR", { FIRST: o.first, TRAIT: o.trait })}` : ""}`,
        rows: [
          [FL_I18N.L("FAMILY_TREE_RECORD"), b(o.rec)],
          ...(i >= 0 ? [[FL_I18N.L("ARTTHEFT_RANKING"), i ? `#${i}` : FL_I18N.L("FIGHTER_CHAMPION")]] : []),
          [FL_I18N.L("FIGHTER_ROUNDS"), e.rounds],
          [FL_I18N.L("SPIRITS_AND_PURSE"), e.purse ? usd(e.purse) : FL_I18N.L("FIGHTER_UNPAID_AMATEUR")],
        ],
        bars: [
          [FL_I18N.L("FIGHTER_YOUR_RATING"), v()],
          [FL_I18N.L("FIGHTER_S_RATING", { LAST: o.last, VALUE: a.offer && a.offer.scouted ? "" : " (est.)" }), r, "#d0312d"],
        ],
        choices: [
          [FL_I18N.L("FIGHTER_ACCEPT_THE_FIGHT"), () => (e.big && chance(0.6) ? te(e) : ae(e)), "dark"],
          [
            FL_I18N.L("FIGHTER_ASK_FOR_SOMEONE_ELSE"),
            () => {
              if (C() || !chance(0.5))
                return notice(FL_I18N.L("FIGHTER_NO_DICE"), FL_I18N.L("FIGHTER_THE_PROMOTER_SAYS_TAKE_IT"), null, !0);
              (a.offer = null), ee();
            },
          ],
          [
            FL_I18N.L("MILEV_GREENBERETS_DECLINE"),
            () => {
              say(FL_I18N.L("FIGHTER_I_TURNED_DOWN_A_FIGHT", { W: w(o) })), (a.hype = clamp(a.hype - rint(0, 3)));
            },
          ],
        ],
      });
    })(Z(a, e.offer.title));
  }
  function te(e) {
    const a = e.opp,
      o = g();
    jCard({
      tag: FL_I18N.L("FIGHTER_PRESS_CONFERENCE"),
      iconSrc: t.mic,
      title: FL_I18N.L("FIGHTER_PRESS_CONFERENCE"),
      person: { name: y(a), look: j(a), g: a.g, age: a.age, mood: "angry" },
      lead: `${FL_I18N.L("FIGHTER_THE_CAMERAS_ARE_ROLLING_LEANS", { W: w(a), TALK: a.talk || pickR([FL_I18N.L("FIGHTER_YOU_LOOK_SOFT"), FL_I18N.L("FIGHTER_I_M_GOING_TO_RETIRE"), FL_I18N.L("FIGHTER_ENJOY_YOUR_LAST_PAYDAY"), FL_I18N.L("FIGHTER_YOU_RE_NOT_ON_MY")]) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          FL_I18N.L("FIGHTER_TALK_TRASH_RIGHT_BACK"),
          () => {
            (o.hype = clamp(o.hype + rint(4, 9))),
              (e.mad = 1),
              say(FL_I18N.L("FIGHTER_I_TRADED_INSULTS_WITH_AT", { W: w(a) })),
              ae(e);
          },
        ],
        [
          FL_I18N.L("RELATIONSHIPS_AND_STAY_CLASSY"),
          () => {
            (o.hype = clamp(o.hype + rint(0, 3))),
              (e.calm = 1),
              say(FL_I18N.L("FIGHTER_I_STAYED_CLASSY_AT_THE")),
              ae(e);
          },
        ],
        [
          FL_I18N.L("FIGHTER_SHOVE_THEM_OFF_THE_STAGE"),
          () => {
            o.hype = clamp(o.hype + rint(8, 15));
            const t = localPrice(rint(5, 50) * (o.tier + 1) * 100);
            (state.money = Math.max(0, state.money - t)),
              renderStats(),
              say(FL_I18N.L("FIGHTER_I_SHOVED_AT_THE_PRESS", { W: w(a), USD: usd(t) })),
              notice(
                FL_I18N.L("FIGHTER_BRAWL"),
                FL_I18N.L("FIGHTER_SECURITY_HAD_TO_PULL_YOU", { USD: usd(t) }),
                () => ae(e),
                !0,
              );
          },
          "dark",
        ],
      ],
    });
  }
  function ae(e) {
    const a = e.opp;
    function o(t) {
      (e.camp = t), oe(e);
    }
    jCard({
      tag: FL_I18N.L("FIGHTER_FIGHT_CAMP"),
      iconSrc: t.cal,
      title: FL_I18N.L("FIGHTER_FIGHT_CAMP"),
      lead: FL_I18N.L("FIGHTER_HOW_WILL_YOU_PREPARE_FOR", { W: w(a), VALUE: a.star ? `<br><br>Watch out for ${a.trait}.` : "" }),
      choices: [
        [FL_I18N.L("FIGHTER_SHARPEN_YOUR_STRIKING"), () => o({ str: 6, pow: 4 })],
        ...("mma" === e.disc ? [[FL_I18N.L("FIGHTER_DRILL_YOUR_GRAPPLING"), () => o({ grap: 9 })]] : []),
        [FL_I18N.L("FIGHTER_BUILD_YOUR_GAS_TANK"), () => o({ cardio: 9 })],
        [
          FL_I18N.L("FIGHTER_STUDY_THE_OPPONENT"),
          () => {
            g().offer && (g().offer.scouted = !0), o({ iq: 8, foot: 3 });
          },
        ],
      ],
    });
  }
  function oe(e) {
    const a = g();
    if (a.dietAge !== state.age && chance(0.18))
      return (
        (e.penalty = 0.2),
        (e.drained = 1),
        (a.hype = clamp(a.hype - rint(2, 5))),
        say(FL_I18N.L("FIGHTER_I_MISSED_WEIGHT_FOR_MY", { W: w(e.opp) })),
        jCard({
          tag: "Weigh-In",
          iconSrc: t.cam,
          title: FL_I18N.L("FIGHTER_MISSED_WEIGHT"),
          lead: FL_I18N.L("FIGHTER_YOU_STEPPED_ON_THE_SCALE"),
          ok: () => ne(e),
        })
      );
    jCard({
      tag: "Weigh-In",
      iconSrc: t.cam,
      title: "Face-Off",
      person: { name: y(e.opp), look: j(e.opp), g: e.opp.g, age: e.opp.age, mood: "angry" },
      lead: FL_I18N.L("FIGHTER_YOU_BOTH_MADE_WEIGHT_STARES", { W: w(e.opp) }),
      choices: [[FL_I18N.L("FIGHTER_LET_S_GET_IT_ON"), () => ne(e), "dark"]],
    });
  }
  function ne(e) {
    const t = re(e);
    say(FL_I18N.L("FIGHTER_I_FOUGHT", { Y: y(e.opp), L: e.title ? FL_I18N.L("FIGHTER_FOR_THE", { BELTS: f().belts[0] }) : "" })), ie(e, t);
  }
  function re(e) {
    const t = g(),
      a = e.opp,
      o = "mma" === e.disc,
      n = { ...t.sk },
      r = { ...a.sk };
    if (
      (Object.entries(e.camp || {}).forEach(([e, t]) => (n[e] = clamp(n[e] + t))),
      t.ped > state.age && ((n.pow = clamp(n.pow + 5)), (n.cardio = clamp(n.cardio + 5))),
      t.edge === state.age && (n.iq = clamp(n.iq + 5)),
      t.injury && t.injury.until > state.age)
    )
      for (const e of ["str", "pow", "foot"]) n[e] = clamp(n[e] - 8);
    e.drained && (n.cardio = clamp(n.cardio - 8)),
      e.mad && ((r.pow = clamp(r.pow + 3)), (r.foot = clamp(r.foot - 3))),
      o || ((n.grap = 0), (r.grap = 0));
    const i = {
        sk: [n, r],
        hp: [100, 100],
        r: 1,
        land: [[], []],
        cut: [!1, !1],
        plan: "normal",
        oplan: "normal",
        end: null,
        rounds: e.rounds,
        mma: o,
        n: 0,
      },
      s = (e, t) => Math.max(1, i.sk[e][t] || 0),
      l = (e) => p[e ? i.oplan : i.plan],
      c = (e) =>
        Math.max(0.5, 1 - (((i.r - 1) * (110 - s(e, "cardio"))) / 100) * 0.06) *
        (0.7 + Math.max(0, i.hp[e]) / 333);
    (i.swing = () => {
      const e = (e) => (0.5 * s(e, "str") + 0.2 * s(e, "foot") + 0.3 * s(e, "iq")) * c(e) * l(e).att,
        t = chance(e(0) / (e(0) + e(1))) ? 0 : 1,
        a = 1 - t,
        o = Math.min(
          0.55,
          Math.max(0.06, 0.12 + (0.6 * s(a, "foot") + 0.4 * s(a, "iq") - 0.7 * s(t, "str")) / 220 + l(a).def),
        );
      if (chance(o)) return { a: t, d: a, blocked: !0 };
      const n =
        (3 + 0.13 * s(t, "pow") + rint(0, 3)) *
        l(t).dmg *
        l(a).taken *
        (1.25 - s(a, "chin") / 200) *
        (0.8 + 0.3 * c(t));
      return (
        (i.hp[a] -= n),
        (i.land[t][i.r - 1] = (i.land[t][i.r - 1] || 0) + n),
        chance(0.012) && (i.cut[a] = !0),
        i.hp[a] <= 0 && !i.end && (i.end = { w: t, how: n >= 13 ? "KO" : "TKO", r: i.r }),
        { a: t, d: a, dmg: n }
      );
    }),
      (i.endRound = () => {
        if (!i.end) {
          if (o)
            for (const e of [0, 1]) {
              if ("ground" !== (e ? i.oplan : i.plan) || i.end) continue;
              const t = s(e, "grap") - s(1 - e, "grap"),
                a = 1 - e;
              (i.land[e][i.r - 1] = (i.land[e][i.r - 1] || 0) + Math.max(0, t / 4)),
                chance(Math.min(0.45, Math.max(0, 0.05 + t / 140)) * (i.hp[a] < 50 ? 1.4 : 1))
                  ? (i.end = { w: e, how: FL_I18N.L("FIGHTER_SUBMISSION"), r: i.r })
                  : chance(Math.min(0.2, Math.max(0, -t / 220))) &&
                    (i.end = { w: a, how: FL_I18N.L("FIGHTER_SUBMISSION"), r: i.r });
            }
          for (const e of [0, 1])
            !i.end &&
              i.cut[e] &&
              i.hp[e] < 40 &&
              chance(0.35) &&
              (i.end = { w: 1 - e, how: FL_I18N.L("FIGHTER_DOCTOR_STOPPAGE"), r: i.r });
          if (!i.end) {
            if (i.r >= i.rounds) return d();
            i.r++;
            for (const e of [0, 1]) i.hp[e] = Math.min(100, i.hp[e] + 4 + s(e, "cardio") / 12);
            i.oplan =
              i.hp[1] < 35 && chance(0.4)
                ? "survive"
                : "grap" === a.style && o && chance(0.6)
                  ? "ground"
                  : "pow" === a.style && chance(0.4)
                    ? "ko"
                    : "foot" === a.style && chance(0.5)
                      ? "stick"
                      : chance(0.3)
                        ? "pressure"
                        : "normal";
          }
        }
      });
    const d = () => {
      const e = [0, 1, 2].map(() => {
          const e = [0, 0];
          for (let t = 0; t < i.rounds; t++) {
            const a = (i.land[0][t] || 0) - (i.land[1][t] || 0) + rint(-4, 4);
            if (a) {
              const t = a > 0 ? 0 : 1;
              (e[t] += 10), (e[1 - t] += Math.abs(a) > 25 ? 8 : 9);
            } else (e[0] += 10), (e[1] += 10);
          }
          return e;
        }),
        t = e.map((e) => (e[0] > e[1] ? 0 : e[1] > e[0] ? 1 : -1)),
        a = t.filter((e) => 0 === e).length,
        o = t.filter((e) => 1 === e).length,
        n = a > o ? 0 : o > a ? 1 : -1;
      i.end = {
        w: n,
        how:
          n < 0
            ? FL_I18N.L("FIGHTER_DRAW")
            : 3 === Math.max(a, o)
              ? FL_I18N.L("FIGHTER_UNANIMOUS_DECISION")
              : t.includes(-1)
                ? FL_I18N.L("FIGHTER_MAJORITY_DECISION")
                : FL_I18N.L("FIGHTER_SPLIT_DECISION"),
        r: 0,
        cards: e,
      };
    };
    return (
      (i.auto = () => {
        for (; !i.end; ) {
          for (let e = 0; e < 7 && !i.end; e++) i.swing();
          i.endRound();
        }
      }),
      i
    );
  }
  function ie(e, a) {
    const o = e.opp,
      n = [{ last: SURNAME, look: state.look, g: PG(), age: state.age }, o];
    ev.classList.remove("death18"),
      (ev.style.overflow = ""),
      (ev.style.overflowX = "hidden"),
      (ev.innerHTML = `<div class="uf-flash"></div><div class="jcw"><div class="jm-tag" style="margin-top:12px">${e.title ? FL_I18N.L("FIGHTER_TITLE_FIGHT") : FL_I18N.L("FIGHTER_FIGHT_NIGHT")}</div>
      <h4><img src="${e.title ? t.belt : t.ring}" alt=""><span>${SURNAME} vs ${o.last}</span></h4>
      <table class="jc" style="margin-bottom:6px"><tbody><tr><td><b>${FL_I18N.L("FIGHTER_ROUND")}</b> ${a.r} of ${a.rounds}</td></tr></tbody></table>
      <div class="uf-ring">${n.map((e, t) => `<div class="uf-f" data-f="${t}"><div class="uf-body"><i></i>\n        <img class="uf-g l" src="fight/glove-${t ? "blue" : "red"}-left.png" alt=""><img class="uf-g r" src="fight/glove-${t ? "blue" : "red"}-right.png" alt=""></div></div>`).join("")}</div>
      <div class="uf-hp">${n.map((e) => `<div>${e.last}<div class="uf-bar"><u></u></div></div>`).join("")}</div>
      <div class="uf-win" id="ufWin"></div>
      <button class="jm-apply ev-btn" id="ufGo">${1 === a.r ? FL_I18N.L("FIGHTER_LET_S_GET_IT_ON") : FL_I18N.L("FIGHTER_START_ROUND", { R: a.r })}</button></div>`);
    const r = ev.querySelector(".uf-flash"),
      i = [...ev.querySelectorAll(".uf-f")],
      s = [...ev.querySelectorAll(".uf-bar u")];
    i.forEach((e, t) =>
      e
        .querySelector("i")
        .replaceWith(npcFace(n[t].look || j(o), n[t].g, n[t].age, a.hp[t] < 35 ? "sad" : "happy")),
    );
    const l = [
        { x: 0.3, y: 0.4, tx: 0.3, ty: 0.4, rot: 0 },
        { x: 0.7, y: 0.58, tx: 0.7, ty: 0.58, rot: 0 },
      ],
      c = () =>
        l.forEach((e, t) => {
          (i[t].style.left = 100 * e.x + "%"),
            (i[t].style.top = 100 * e.y + "%"),
            (i[t].style.transform = `translate(-50%,-50%) rotate(${e.rot}deg)`);
        }),
      d = (e) => {
        const t = Math.max(0, a.hp[e]);
        (s[e].style.width = t + "%"),
          (s[e].style.background = t > 50 ? "#2fa03b" : t > 25 ? "#f5841f" : "#d0312d");
      },
      h = (e, t) => {
        const a = e - 0.5,
          o = t - 0.5,
          n = Math.hypot(a, o);
        return n > 0.3 ? [0.5 + (a / n) * 0.3, 0.5 + (o / n) * 0.3] : [e, t];
      };
    c(),
      d(0),
      d(1),
      evWrap.classList.add("open"),
      (document.getElementById("ufGo").onclick = (o) => {
        o.currentTarget.remove(), UFM(1 === a.r ? "ReadyToRumble" : "BlockedHit");
        let n = performance.now(),
          s = 0.8,
          u = 0,
          p = [0, 0],
          g = null,
          m = 0,
          f = !1;
        const y = { x: 0.5, y: 0.5 },
          w = (o) => {
            if (f) return;
            const b = Math.min(50, o - n) / 1e3;
            if (((n = o), (u += b), g)) {
              g.t += b / 0.55;
              const t = l[g.who],
                o = 1 - (1 - Math.min(1, g.t)) ** 2;
              (t.x = g.x0 + (g.x1 - g.x0) * o), (t.y = g.y0 + (g.y1 - g.y0) * o), (t.rot += 1100 * b);
              const n = l[1 - g.who];
              return (
                (n.x += (0.5 - n.x) * Math.min(1, 1.6 * b)),
                (n.y += (0.52 - n.y) * Math.min(1, 1.6 * b)),
                c(),
                g.t >= 1 &&
                  !g.hit &&
                  ((g.hit = !0), UFM(any(["PostKnockoutWallImpact", "PostKnockoutWallImpact_2"]))),
                g.t < 2.6 ? requestAnimationFrame(w) : ((f = !0), se(e, a))
              );
            }
            if (
              ((p[0] -= b) <= 0 &&
                (([y.x, y.y] = h(0.5 + 0.34 * (Math.random() - 0.5), 0.5 + 0.34 * (Math.random() - 0.5))),
                (p[0] = 1 + 1.2 * Math.random())),
              l.forEach((e, t) => {
                const a = l[1 - t];
                ((p[1] -= b / 2) <= 0 || null == e.gap) &&
                  ((e.gap = 0.1 + 0.03 * Math.random()),
                  (e.dy = 0.1 * (Math.random() - 0.5)),
                  t && (p[1] = 0.5 + 0.6 * Math.random())),
                  ([e.tx, e.ty] = h(y.x + (t ? 1 : -1) * e.gap, y.y + e.dy)),
                  (e.x += (e.tx - e.x) * Math.min(1, 2.2 * b)),
                  (e.y += (e.ty - e.y) * Math.min(1, 2.2 * b));
                const o = e.x - a.x,
                  n = e.y - a.y,
                  r = Math.hypot(o, n);
                r < 0.19 &&
                  r > 0 &&
                  ((e.x += (o / r) * (0.19 - r) * 0.5), (e.y += (n / r) * (0.19 - r) * 0.5)),
                  ([e.x, e.y] = h(e.x, e.y));
              }),
              c(),
              !a.end && u >= s)
            ) {
              if (m++ >= 7)
                return (
                  (f = !0),
                  (function (e, a) {
                    const o = a.r;
                    if ((a.endRound(), a.end))
                      return (
                        "Submission" === a.end.how && UFM("BlockedHit_3"),
                        setTimeout(
                          () => se(e, a),
                          "Submission" === a.end.how || "Doctor Stoppage" === a.end.how ? 300 : 100,
                        )
                      );
                    const n = a.hp[0],
                      r = a.hp[1],
                      i =
                        n < 35
                          ? FL_I18N.L("FIGHTER_YOUR_CORNER_IS_SCREAMING_AT")
                          : r < 35
                            ? FL_I18N.L("FIGHTER_IS_HURT_YOUR_CORNER_SMELLS", { LAST: e.opp.last })
                            : n > r + 15
                              ? FL_I18N.L("FIGHTER_YOU_WON_THAT_ROUND_CLEARLY")
                              : r > n + 15
                                ? FL_I18N.L("FIGHTER_YOU_LOST_THAT_ROUND_YOUR")
                                : FL_I18N.L("FIGHTER_THAT_ROUND_WAS_CLOSE_YOUR");
                    function s(t) {
                      (a.plan = t), ie(e, a);
                    }
                    jCard({
                      tag: FL_I18N.L("FIGHTER_CORNER"),
                      iconSrc: t.box,
                      title: FL_I18N.L("FIGHTER_END_OF_ROUND", { O: o }),
                      lead: `${i}<br><br>${FL_I18N.L("FIGHTER_WHAT_S_THE_PLAN_FOR", { R: a.r })}`,
                      bars: [
                        [FL_I18N.L("JOBS_AND_YOU"), Math.max(2, n)],
                        [e.opp.last, Math.max(2, r), "#3a6fd8"],
                      ],
                      choices: [
                        [FL_I18N.L("FIGHTER_PRESSURE_THEM"), () => s("pressure")],
                        [FL_I18N.L("FIGHTER_STICK_AND_MOVE"), () => s("stick")],
                        ...(a.mma ? [[FL_I18N.L("FIGHTER_TAKE_IT_TO_THE_GROUND"), () => s("ground")]] : []),
                        ...(n < 45 ? [[FL_I18N.L("FIGHTER_SURVIVE_THE_ROUND"), () => s("survive")]] : []),
                        [FL_I18N.L("FIGHTER_GO_FOR_THE_KNOCKOUT"), () => s("ko"), "dark"],
                        [
                          FL_I18N.L("FIGHTER_LET_THE_FIGHT_PLAY_OUT"),
                          () => {
                            (a.plan = "normal"), a.auto(), se(e, a);
                          },
                          "gray",
                        ],
                      ],
                    });
                  })(e, a)
                );
              (() => {
                const e = a.swing(),
                  t = e.a,
                  o = e.d,
                  n = l[t],
                  s = l[o],
                  c = i[t].querySelectorAll(".uf-g")[rint(0, 1)],
                  u = s.x - n.x,
                  p = s.y - n.y,
                  m = Math.hypot(u, p) || 1;
                if (
                  ((c.style.transform = `translate(${(u / m) * 120}%,${(p / m) * 120}%) scale(1.15)`),
                  setTimeout(() => {
                    c.style.transform = "";
                  }, 140),
                  e.blocked)
                )
                  return UFM(any(["BlockedHit", "BlockedHit_2", "BlockedHit_3"]));
                if (
                  (d(o),
                  UFM(e.dmg > 13 ? "HitDouble" : any([FL_I18N.L("TIMBER_METALS_HIT"), "Hit_2", "Hit_3", "Hit_4"])),
                  r.classList.remove("on"),
                  r.offsetWidth,
                  r.classList.add("on"),
                  ([s.x, s.y] = h(s.x + (u / m) * 0.05, s.y + (p / m) * 0.05)),
                  a.end && ("KO" === a.end.how || "TKO" === a.end.how))
                ) {
                  UFM(any([FL_I18N.L("TIMBER_METALS_KNOCKOUT"), "Knockout_2", "Knockout_3"]));
                  const e = u >= 0 ? 1 : -1;
                  g = { t: 0, x0: s.x, y0: s.y, x1: e > 0 ? 1.35 : -0.35, y1: s.y + (p / m) * 0.25, who: o };
                }
              })(),
                (s = u + 0.4 + 0.4 * Math.random());
            }
            requestAnimationFrame(w);
          };
        requestAnimationFrame(w);
      });
  }
  function se(e, a) {
    const o = g(),
      n = e.opp,
      r = a.end,
      i = 0 === r.w,
      s = r.w < 0,
      l = r.how;
    evWrap.classList.remove("open"),
      (ev.style.overflow = ""),
      (ev.style.overflowX = ""),
      UFM("BettingFightEnds");
    const c = i ? "W" : s ? "D" : "L",
      d = Math.max(0, 100 - a.hp[0]);
    i ? o.rec.w++ : s ? o.rec.d++ : o.rec.l++,
      !i || ("KO" !== l && "TKO" !== l) || o.rec.ko++,
      i && "Submission" === l && o.rec.sub++,
      i ? n.rec.l++ : s ? (n.rec.d = (n.rec.d || 0) + 1) : n.rec.w++,
      (o.streak = i ? Math.max(0, o.streak) + 1 : s ? 0 : Math.min(0, o.streak) - 1),
      o.fights.push({ age: state.age, opp: w(n), res: c, how: l, r: r.r, title: !!e.title }),
      o.offer && (o.offer.used = !0);
    const h = !(i || s || ("KO" !== l && "TKO" !== l));
    (state.stats.Health = clamp(state.stats.Health - Math.round(rint(0, 2) + d / 25))),
      (state.stats.Happiness = clamp(state.stats.Happiness + (i ? rint(4, 10) : s ? 0 : -rint(4, 10)))),
      (o.damage = Math.min(100, o.damage + (h ? rint(6, 10) : d > 70 ? rint(2, 4) : rint(0, 1)))),
      h && (o.sk.chin = clamp(o.sk.chin - rint(2, 5))),
      (o.sk.iq = clamp(o.sk.iq + rint(1, 2)));
    let p = "";
    const m = chance(
      (h ? 0.02 : 0.004) +
        (o.damage >= 70 ? 0.01 : 0) +
        (o.injury && o.injury.bad && o.injury.until > state.age ? 0.015 : 0),
    )
      ? pickR(T)
      : null;
    if (m) p = `<br><br>${FL_I18N.L("FIGHTER_SOMETHING_IS_VERY_WRONG_YOU", { M: m })}`;
    else if (chance(0.1 + (d > 70 ? 0.15 : 0))) {
      const e = pickR(u);
      (o.injury = { n: e[0], bad: !!e[1], until: state.age + 1 }),
        (p = `<br><br>${FL_I18N.L("FIGHTER_YOU_CAME_OUT_OF_THE", { E: e[0] })}`);
    }
    const y = e.penalty ? Math.round(e.purse * e.penalty) : 0,
      k = i && o.tier ? Math.round(0.5 * e.purse) : 0,
      $ =
        o.tier >= 3 && (e.title || e.cross || S() >= 30)
          ? localPrice(
              1e3 *
                Math.round(
                  (o.hype * o.hype * rint(200, 800) +
                    S() ** 2 * rint(1500, 4500) * (e.title || e.cross ? 2 : 1)) /
                    1e3,
                ),
            )
          : 0,
      v = e.purse - y + k + $;
    (state.money += v),
      (o.earn += v),
      v && chaChing(),
      o.contract && --o.contract.left <= 0 && (o.contract = null),
      (o.hype = clamp(
        o.hype +
          (i
            ? Math.round(rint(4, 10) * ("KO" === l || "Submission" === l ? 1.5 : 1) * (e.title ? 1.5 : 1))
            : s
              ? 0
              : -rint(5, 12)),
      ));
    const I = state.art,
      C = "KO" === l || "TKO" === l || "Submission" === l;
    let x = "",
      L = !1;
    if (
      I &&
      i &&
      o.tier >= 1 &&
      !I.fameOn &&
      (o.hype >= 20 || e.title || e.cross || (C && chance(0.12 * o.tier)))
    )
      (I.fameOn = !0),
        (I.fame = Math.max(I.fame || 0, rint(5, 10))),
        (L = !0),
        say(FL_I18N.L("FIGHTER_I_BECAME_A_FAMOUS_FIGHTER")),
        (x = `<br><br>${FL_I18N.L("FIGHTER_YOU_RE_FAMOUS_NOW", { L: C ? FL_I18N.L("FIGHTER_YOUR_FINISH_WENT_VIRAL_ON") : FL_I18N.L("FIGHTER_PEOPLE_ARE_STARTING_TO_RECOGNIZE") })}`);
    else if (I && I.fameOn) {
      const t = i
        ? Math.round(
            [0, rint(0, 2), rint(1, 4), rint(3, 6)][o.tier] *
              (C ? 1.5 : 1) *
              (e.title ? 2.5 : 1) *
              (e.cross ? 2 : 1),
          )
        : -rint(0, 3);
      (I.fame = clamp(I.fame + t)), i && C && t >= 6 && (x = `<br><br>${FL_I18N.L("FIGHTER_YOUR_FINISH_IS_ALL_OVER")}`);
    }
    if (I && I.fameOn && i) {
      const e = Math.round(S() ** 2 * rint(5, 40) * (C ? 2 : 1));
      Object.values(state.social || {}).forEach((t) => {
        !t || t.banned || t.stranger || t.stolen || "number" != typeof t.subs || (t.subs += e);
      });
    }
    L &&
      setTimeout(
        () =>
          whenClear(() =>
            jCard({
              tag: FL_I18N.L("SETUP_AND_FAME"),
              iconSrc: t.star,
              title: FL_I18N.L("FAMILY_TREE_FAMOUS"),
              lead: FL_I18N.L("FIGHTER_YOU_ARE_OFFICIALLY_A_FAMOUS"),
              bars: [[FL_I18N.L("SETUP_AND_FAME"), S(), "#f3c13a"]],
              ok: () => {},
            }),
          ),
        900,
      );
    const j = o.ladder,
      Y = j ? j.findIndex((e) => e.me) : -1,
      H = j ? j.indexOf(n) : -1,
      A = 0 === Y;
    if (Y >= 0 && !s && !e.cross)
      if (i && H >= 0 && H < Y) j.splice(Y, 1), j.splice(H, 0, M);
      else if (!i) {
        H > Y && (j.splice(H, 1), j.splice(Y, 0, n));
        const e = j.findIndex((e) => e.me);
        j.splice(e, 1), j.splice(Math.min(j.length, e + rint(2, 4)), 0, M);
      }
    let F = "";
    if (j && i && e.title && j[0] && j[0].me && (!e.cross || e.belt)) {
      const t = e.belt || f().belts[0],
        a = o.belts.includes(t);
      a || o.belts.push(t),
        o.titles.includes(o.wc) || o.titles.push(o.wc),
        (F = a
          ? `<br><br>${FL_I18N.L("FIGHTER_YOU_DEFENDED_THE", { T: t })}`
          : A
            ? `<br><br>${FL_I18N.L("FIGHTER_YOU_TOOK_THE_BELT_AND", { T: t, VALUE: o.belts.length >= f().belts.length ? FL_I18N.L("FIGHTER_YOU_ARE_THE_UNDISPUTED_CHAMPION") : "" })}`
            : `<br><br>${FL_I18N.L("FIGHTER_YOU_ARE_THE_NEW_CHAMPION", { T: t, TO_LOWER_CASE: o.wc.toLowerCase() })}`),
        achSeen.has("World Champion") ||
          setTimeout(() => showAchievement(FL_I18N.L("FIGHTER_WORLD_CHAMPION"), FL_I18N.L("FIGHTER_WIN_A_WORLD_TITLE_AS")), 900),
        "boxing" === o.disc &&
          o.belts.length >= f().belts.length &&
          setTimeout(() => showAchievement(FL_I18N.L("FIGHTER_UNDISPUTED"), FL_I18N.L("FIGHTER_HOLD_EVERY_MAJOR_BOXING_BELT")), 1400),
        o.titles.length >= 2 &&
          setTimeout(
            () => showAchievement(FL_I18N.L("FIGHTER_TWO_DIVISION_CHAMPION"), FL_I18N.L("FIGHTER_WIN_WORLD_TITLES_IN_TWO")),
            1900,
          );
    }
    !A || (j[0] && j[0].me) || ((o.belts = []), (F = `<br><br>${FL_I18N.L("FIGHTER_YOU_LOST_YOUR_TITLE")}`));
    const P = i ? "beat" : s ? FL_I18N.L("FIGHTER_FOUGHT_TO_A_DRAW_WITH") : FL_I18N.L("FIGHTER_LOST_TO"),
      B = s
        ? FL_I18N.L("FIGHTER_DRAW")
        : l.includes("Decision")
          ? l.toLowerCase()
          : FL_I18N.L("FIGHTER_IN_ROUND", { L: "KO" === l || "TKO" === l ? l : l.toLowerCase(), R: r.r });
    say(`I ${P} ${w(n)}${s ? "" : ` by ${B}`}${v ? FL_I18N.L("FIGHTER_AND_EARNED", { USD: usd(v) }) : ""}.`);
    const W = [
        [FL_I18N.L("BASKETBALL_RESULT"), i ? FL_I18N.L("FIGHTER_WIN") : s ? FL_I18N.L("FIGHTER_DRAW") : FL_I18N.L("INVEST_LOSS")],
        [FL_I18N.L("CRIME_AND_METHOD"), "Submission" === l ? (i ? FL_I18N.L("FIGHTER_TAPPED_OUT", { LAST: n.last }) : FL_I18N.L("FIGHTER_YOU_TAPPED_OUT")) : l],
        ...(r.r ? [[FL_I18N.L("FIGHTER_ROUND_2"), r.r]] : []),
        ...(r.cards ? r.cards.map((e, t) => [FL_I18N.L("FIGHTER_JUDGE", { VALUE: t + 1 }), `${e[0]}-${e[1]}`]) : []),
        [FL_I18N.L("FAMILY_TREE_RECORD"), b(o.rec)],
        ...(v - $ ? [[FL_I18N.L("SPIRITS_AND_PURSE"), usd(v - $)]] : []),
        ...(y ? [[FL_I18N.L("FIGHTER_WEIGHT_PENALTY"), usd(y)]] : []),
        ...($ ? [[FL_I18N.L("FIGHTER_PPV_SHARE"), usd($)]] : []),
      ],
      R = () =>
        m
          ? le(m)
          : (O(),
            (function () {
              const e = g();
              if (1 === e.tier && e.rec.w >= 6 && e.streak >= 2) return ce(2);
              if (2 === e.tier && e.rec.w >= 12 && (e.streak >= 3 || e.hype >= 40)) ce(3);
            })(),
            (h && o.damage >= 80 && chance(0.08)) || state.stats.Health <= 0
              ? setTimeout(() => die(FL_I18N.L("FIGHTER_INJURIES_FROM_A_FIGHT")), 300)
              : void 0);
    renderStats(),
      setTimeout(
        () =>
          jCard({
            tag: e.title ? FL_I18N.L("FIGHTER_TITLE_FIGHT") : FL_I18N.L("FIGHTER_FIGHT_RESULT"),
            iconSrc: i ? (e.title ? t.belt : t.cool) : s ? t.judge : t.sad,
            title: i
              ? A
                ? FL_I18N.L("FIGHTER_AND_STILL")
                : pickR([FL_I18N.L("WW_VICTORY"), FL_I18N.L("FIGHTER_WINNER"), FL_I18N.L("TIMBER_METALS_DING_DING")])
              : s
                ? FL_I18N.L("FIGHTER_DRAW")
                : h
                  ? pickR([FL_I18N.L("CRIME_AND_LIGHTS_OUT"), FL_I18N.L("FIGHTER_KNOCKED_OUT")])
                  : pickR([FL_I18N.L("CRIME_AND_DEFEAT"), FL_I18N.L("FIGHTER_TOUGH_NIGHT")]),
            lead: `${i ? FL_I18N.L("FIGHTER_YOU_BEAT", { W: w(n) }) : s ? FL_I18N.L("FIGHTER_YOU_AND_FOUGHT_TO_A", { W: w(n) }) : FL_I18N.L("FIGHTER_BEAT_YOU", { W: w(n) })}${s ? "." : "Submission" === l ? FL_I18N.L("FIGHTER_BY_SUBMISSION") : l.includes("Decision") ? ` by ${l.toLowerCase()}.` : "Doctor Stoppage" === l ? FL_I18N.L("FIGHTER_AFTER_THE_DOCTOR_STOPPED_THE") : ` by ${l}.`}${F}${x}${p}`,
            rows: W,
            bars: [[FL_I18N.L("KID_EVENTS_HEALTH"), state.stats.Health]],
            ok: R,
          }),
        350,
      );
  }
  function le(e) {
    const a = g();
    (a.ended = e),
      (a.retired = state.age),
      (a.offer = null),
      C() && a.ladder.splice(I(), 1),
      (a.belts = []),
      (a.sponsors = []),
      (a.contract = null),
      (state.job = null),
      (state.stats.Health = clamp(state.stats.Health - rint(10, 25))),
      (state.stats.Happiness = clamp(state.stats.Happiness - rint(15, 30))),
      hurt(),
      renderAvatar(),
      renderStats(),
      screen.classList.remove("open"),
      say(FL_I18N.L("FIGHTER_MY_FIGHTING_CAREER_ENDED_AFTER", { E: e })),
      jCard({
        tag: FL_I18N.L("JOBS_AND_FIGHTER"),
        iconSrc: t.doc,
        title: FL_I18N.L("FIGHTER_CAREER_OVER"),
        lead: `${FL_I18N.L("FIGHTER_THE_DOCTORS_FOUND_THEY_SAY", { E: e })}<br><br>${FL_I18N.L("FIGHTER_THE_ATHLETIC_COMMISSION_HAS_PERMANENTLY")}`,
        rows: [
          [FL_I18N.L("FIGHTER_FINAL_RECORD"), b(a.rec)],
          [FL_I18N.L("BASKETBALL_CAREER_EARNINGS"), usd(a.earn)],
        ],
        bars: [[FL_I18N.L("KID_EVENTS_HEALTH"), state.stats.Health]],
        ok: () => {},
      });
  }
  function ce(e) {
    const a = g();
    (a.tier = e),
      (a.offer = null),
      3 === e && ((a.ladder = W(a.disc, a.wc, PG())), a.ladder.push(M)),
      O(),
      say(FL_I18N.L("FIGHTER_I_SIGNED_WITH", { PROMOS: f().promos[e] })),
      queuePopup(() =>
        jCard({
          tag: FL_I18N.L("JOBS_AND_FIGHTER"),
          iconSrc: 3 === e ? t.rank : t.up,
          title: 3 === e ? FL_I18N.L("FIGHTER_THE_BIG_LEAGUES") : FL_I18N.L("FIGHTER_MOVING_UP"),
          lead:
            3 === e
              ? `${FL_I18N.L("FIGHTER_THE_SIGNED_YOU_YOU_ENTER", { PROMOS: f().promos[3], TO_LOWER_CASE: a.wc.toLowerCase() })}<br><br>${FL_I18N.L("FIGHTER_THE_IS_UP_THERE_SOMEWHERE", { BELTS: f().belts[0] })}`
              : FL_I18N.L("FIGHTER_SIGNED_YOU_YOUR_FIGHTS_WILL", { PROMOS: f().promos[2] }),
          ok: () => {},
        }),
      );
  }
  const de = (e, t, a, o, n) => ({ t: e, i: t, ok: a, lead: o, ch: n }),
    he = (e, t, a) => {
      a && say(a), renderStats(), notice(e, t, null, !0);
    },
    ue = (e, t, a = {}) => {
      const o = g(),
        n = localPrice(
          100 * Math.round((t * [0.05, 0.3, 1, 6][o.tier] * (0.6 + o.hype / 80) * (1 + S() / 30)) / 100),
        );
      return [
        [
          FL_I18N.L("FIGHTER_SIGN_WITH", { E: e }),
          () => {
            o.sponsors.push({ n: e, pay: n, until: state.age + rint(1, 3), ...a }),
              (state.money += n),
              he(
                FL_I18N.L("SOCIAL_ACCOUNTS_SPONSORED"),
                FL_I18N.L("FIGHTER_IS_PAYING_YOU_A_YEAR", { E: e, USD: usd(n) }),
                FL_I18N.L("FIGHTER_I_SIGNED_A_SPONSORSHIP_DEAL_2", { E: e }),
              );
          },
          "green",
        ],
        [FL_I18N.L("MILEV_RAIDERS_TURN_IT_DOWN"), () => say(FL_I18N.L("FIGHTER_I_TURNED_DOWN_A_SPONSORSHIP_2", { E: e }))],
      ];
    },
    pe = () => {
      const e = g();
      return C() ? pickR(e.ladder.filter((e) => !e.me)) : P(s[Math.min(2, e.tier)], e.disc, e.wc, PG());
    },
    ge = [
      de(
        FL_I18N.L("FIGHTER_VIRAL_CALLOUT"),
        t.fire,
        () => !0,
        (e) => {
          const t = (e.rv = pe());
          return `${FL_I18N.L("FIGHTER_POSTED_A_VIDEO_MOCKING_YOUR", { W: w(t) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`;
        },
        (e) => [
          [
            FL_I18N.L("FIGHTER_FIRE_BACK_ONLINE"),
            () => {
              (e.hype = clamp(e.hype + rint(3, 8))),
                he(
                  FL_I18N.L("FIGHTER_CLAPBACK"),
                  FL_I18N.L("FIGHTER_YOUR_RESPONSE_WENT_EVEN_MORE"),
                  FL_I18N.L("FIGHTER_I_FIRED_BACK_AT_ONLINE", { W: w(e.rv) }),
                );
            },
          ],
          [
            FL_I18N.L("FIGHTER_CHALLENGE_THEM_TO_A_FIGHT"),
            () => {
              C() && e.ladder.includes(e.rv) && (e.callout = e.rv.id),
                (e.hype = clamp(e.hype + rint(2, 5))),
                he(
                  FL_I18N.L("FIGHTER_CHALLENGE_ISSUED"),
                  FL_I18N.L("FIGHTER_YOU_CHALLENGED_TO_SETTLE_IT", { W: w(e.rv), VALUE: "mma" === e.disc ? "cage" : "ring" }),
                  FL_I18N.L("FIGHTER_I_CHALLENGED_TO_A_FIGHT", { W: w(e.rv) }),
                );
            },
          ],
          [FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), () => say(FL_I18N.L("FIGHTER_I_IGNORED_S_VIDEO", { W: w(e.rv) }))],
        ],
      ),
      de(
        FL_I18N.L("FIGHTER_ENERGY_DRINK_DEAL"),
        t.cash,
        (e) => e.tier >= 1 && e.sponsors.length < 3,
        () =>
          `${FL_I18N.L("FIGHTER_THUNDER_JUICE_ENERGY_WANTS_YOU")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        () => ue(FL_I18N.L("FIGHTER_THUNDER_JUICE_ENERGY"), 2e4),
      ),
      de(
        FL_I18N.L("FIGHTER_SPORTSWEAR_DEAL"),
        t.cash,
        (e) => e.tier >= 2 && e.sponsors.length < 3,
        () =>
          `${FL_I18N.L("FIGHTER_KNUCKLE_UP_APPAREL_WANTS_TO")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        () => ue(FL_I18N.L("FIGHTER_KNUCKLE_UP_APPAREL"), 6e4),
      ),
      de(
        FL_I18N.L("FIGHTER_CRYPTO_SPONSOR"),
        t.cash,
        (e) => e.tier >= 2 && !e.cryptoAt,
        () =>
          `${FL_I18N.L("FIGHTER_MOONVAULT_A_CRYPTO_EXCHANGE_NOBODY")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        (e) =>
          ue(FL_I18N.L("FIGHTER_MOONVAULT_CRYPTO"), 15e4, { crypto: 1 }).map((t, a) =>
            a
              ? t
              : [
                  t[0],
                  () => {
                    (e.cryptoAt = state.age), t[1]();
                  },
                  t[2],
                ],
          ),
      ),
      de(
        FL_I18N.L("FIGHTER_SPONSOR_COLLAPSE"),
        t.down,
        (e) => e.cryptoAt && state.age > e.cryptoAt && e.sponsors.some((e) => e.crypto),
        () =>
          `${FL_I18N.L("FIGHTER_MOONVAULT_COLLAPSED_OVERNIGHT_AND_ITS")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        (e) => {
          const t = () => {
            e.sponsors = e.sponsors.filter((e) => !e.crypto);
          };
          return [
            [
              FL_I18N.L("CHURCH_APOLOGIZE_PUBLICLY"),
              () => {
                t(),
                  (e.hype = clamp(e.hype - rint(2, 5))),
                  he(
                    FL_I18N.L("ACCOUNT_SECURITY_SORRY"),
                    FL_I18N.L("FIGHTER_YOU_APOLOGIZED_MOST_FANS_FORGAVE"),
                    FL_I18N.L("FIGHTER_I_APOLOGIZED_FOR_PROMOTING_A"),
                  );
              },
            ],
            [
              FL_I18N.L("FIGHTER_BLAME_THE_FOUNDER"),
              () => {
                t(),
                  (e.hype = clamp(e.hype - rint(5, 10))),
                  he(
                    FL_I18N.L("FIGHTER_BACKLASH"),
                    FL_I18N.L("FIGHTER_FANS_THOUGHT_YOU_SOUNDED_LIKE"),
                    FL_I18N.L("FIGHTER_I_BLAMED_THE_FOUNDER_OF"),
                  );
              },
            ],
            [
              FL_I18N.L("MILEV_RANGERS_SAY_NOTHING"),
              () => {
                t(),
                  (e.hype = clamp(e.hype - rint(3, 8))),
                  say(FL_I18N.L("FIGHTER_I_STAYED_QUIET_AFTER_MY"));
              },
            ],
          ];
        },
      ),
      de(
        FL_I18N.L("FIGHTER_PROMOTER_CONTRACT"),
        t.deal,
        (e) => e.tier >= 1 && !e.contract,
        (e) =>
          `${FL_I18N.L("FIGHTER_IS_OFFERING_YOU_AN_EXCLUSIVE", { PROMOS: f().promos[e.tier] })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        (e) => [
          [
            FL_I18N.L("FIGHTER_SIGN_THE_DEAL"),
            () => {
              (e.contract = { promo: f().promos[e.tier], left: 4 }),
                he(
                  FL_I18N.L("FIGHTER_SIGNED"),
                  FL_I18N.L("FIGHTER_YOU_SIGNED_AN_EXCLUSIVE_DEAL", { PROMO: e.contract.promo }),
                  FL_I18N.L("FIGHTER_I_SIGNED_AN_EXCLUSIVE_FOUR", { PROMO: e.contract.promo }),
                );
            },
            "green",
          ],
          [
            FL_I18N.L("FIGHTER_STAY_A_FREE_AGENT"),
            () => say(FL_I18N.L("FIGHTER_I_TURNED_DOWN_AN_EXCLUSIVE")),
          ],
        ],
      ),
      de(
        FL_I18N.L("MILEV_GREENBERETS_BAR_FIGHT"),
        t.siren,
        () => !0,
        () =>
          `${FL_I18N.L("FIGHTER_A_DRUNK_GUY_AT_A")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        (e) => [
          [
            FL_I18N.L("MILEV_GREENBERETS_WALK_AWAY"),
            () =>
              he(
                FL_I18N.L("POLICE_EVENTS_BIGGER_PERSON"),
                FL_I18N.L("FIGHTER_YOU_LAUGHED_IT_OFF_AND"),
                FL_I18N.L("FIGHTER_I_WALKED_AWAY_FROM_A"),
              ),
          ],
          [
            FL_I18N.L("FIGHTER_KNOCK_HIM_OUT"),
            () => {
              if (chance(0.45))
                return (
                  say(FL_I18N.L("FIGHTER_I_KNOCKED_OUT_A_DRUNK")),
                  notice(
                    FL_I18N.L("POOR_FAMILY_ARRESTED"),
                    FL_I18N.L("FIGHTER_SOMEONE_FILMED_IT_THE_POLICE"),
                    () => arrest("assault"),
                    !0,
                  )
                );
              (e.hype = clamp(e.hype + rint(1, 4))),
                he(
                  FL_I18N.L("FIGHTER_ONE_PUNCH"),
                  FL_I18N.L("FIGHTER_ONE_PUNCH_AND_HE_WAS"),
                  FL_I18N.L("FIGHTER_I_KNOCKED_OUT_A_DRUNK"),
                );
            },
            "dark",
          ],
          [
            FL_I18N.L("FIGHTER_SIGN_AN_AUTOGRAPH_FOR_HIM"),
            () => {
              (e.hype = clamp(e.hype + rint(0, 2))),
                he(
                  FL_I18N.L("FIGHTER_DISARMED"),
                  FL_I18N.L("FIGHTER_HE_WAS_SO_HAPPY_WITH"),
                  FL_I18N.L("FIGHTER_I_SIGNED_AN_AUTOGRAPH_FOR"),
                );
            },
          ],
        ],
      ),
      de(
        FL_I18N.L("FIGHTER_STREET_CHALLENGE"),
        t.cop,
        () => !0,
        () =>
          `${FL_I18N.L("FIGHTER_A_GUY_ON_THE_STREET")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        (e) => [
          [
            FL_I18N.L("FIGHTER_SPAR_HIM"),
            () => {
              if (chance(0.25))
                return (
                  say(FL_I18N.L("FIGHTER_A_GUY_I_SPARRED_ON")),
                  (state.money = Math.max(0, state.money - localPrice(1e3 * rint(5, 30)))),
                  renderStats(),
                  notice(FL_I18N.L("TIMBER_METALS_LAWSUIT"), FL_I18N.L("FIGHTER_YOU_HIT_HIM_A_LITTLE"), null, !0)
                );
              (e.hype = clamp(e.hype + rint(2, 6))),
                he(
                  FL_I18N.L("FIGHTER_CONTENT"),
                  FL_I18N.L("FIGHTER_THE_VIDEO_BLEW_UP_YOUR"),
                  FL_I18N.L("FIGHTER_I_SPARRED_A_RANDOM_GUY"),
                );
            },
          ],
          [FL_I18N.L("KID_EVENTS_SAY_NO_2"), () => say(FL_I18N.L("FIGHTER_I_TURNED_DOWN_A_STREET"))],
        ],
      ),
      de(
        FL_I18N.L("FIGHTER_SHADY_SUPPLEMENTS"),
        t.pill,
        (e) => !(e.ped > state.age),
        () =>
          `${FL_I18N.L("FIGHTER_A_GUY_AT_YOUR_GYM")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        (e) => [
          [
            FL_I18N.L("WARD_TAKE_THEM"),
            () => {
              (e.ped = state.age + 2),
                (e.pedEver = !0),
                (e.sk.pow = clamp(e.sk.pow + rint(2, 4))),
                he(
                  FL_I18N.L("FIGHTER_JUICED"),
                  FL_I18N.L("FIGHTER_YOU_FEEL_STRONGER_YOU_ALSO"),
                  FL_I18N.L("FIGHTER_I_STARTED_TAKING_PILLS_FROM"),
                );
            },
            "dark",
          ],
          [FL_I18N.L("FIGHTER_THROW_THEM_AWAY"), () => say(FL_I18N.L("FIGHTER_I_THREW_AWAY_THE_PILLS"))],
          [
            FL_I18N.L("MILEV_GENERAL_REPORT_HIM"),
            () => {
              (e.hype = clamp(e.hype + rint(0, 2))),
                he(
                  FL_I18N.L("COWORKER_EVENTS_SNITCH"),
                  FL_I18N.L("FIGHTER_THE_GYM_KICKED_HIM_OUT"),
                  FL_I18N.L("FIGHTER_I_REPORTED_A_GUY_AT"),
                );
            },
          ],
        ],
      ),
      de(
        FL_I18N.L("MILEV_DELTA_RANDOM_DRUG_TEST"),
        t.needle,
        (e) => e.tier >= 1,
        () => `${FL_I18N.L("FIGHTER_DRUG_TESTERS_SHOWED_UP_AT")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        (e) => {
          const t = e.ped > state.age,
            a = () => {
              const t = x();
              (e.susp = state.age + rint(1, 2)),
                (e.hype = clamp(e.hype - rint(10, 20))),
                (e.offer = null),
                t && (e.ladder.splice(0, 1), e.ladder.splice(rint(3, 6), 0, M), (e.belts = [])),
                say(FL_I18N.L("FIGHTER_I_FAILED_A_DRUG_TEST", { VALUE: t ? " and stripped of my title" : "" })),
                notice(
                  FL_I18N.L("FIGHTER_FAILED"),
                  FL_I18N.L("FIGHTER_YOU_FAILED_THE_DRUG_TEST", { VALUE: t ? " and stripped your title" : "" }),
                  null,
                  !0,
                );
            };
          return [
            [
              FL_I18N.L("HOUSING_CARS_TAKE_THE_TEST"),
              () =>
                t && chance(0.7)
                  ? a()
                  : he(FL_I18N.L("22B_NIGHTLIFE_CLEAN"), FL_I18N.L("BASKETBALL_YOU_PASSED_THE_DRUG_TEST"), FL_I18N.L("FIGHTER_I_PASSED_A_RANDOM_DRUG")),
            ],
            [
              FL_I18N.L("FIGHT_EVENTS_HIDE_IN_THE_BATHROOM"),
              () =>
                chance(0.85)
                  ? a()
                  : he(FL_I18N.L("KID_EVENTS_LUCKY"), FL_I18N.L("FIGHTER_THE_TESTERS_GAVE_UP_AND"), FL_I18N.L("FIGHTER_I_DODGED_A_DRUG_TEST")),
            ],
          ];
        },
      ),
      de(
        FL_I18N.L("FIGHTER_CAMP_INJURY"),
        t.band,
        (e) => !e.injury,
        () => `${FL_I18N.L("FIGHTER_YOUR_SPARRING_PARTNER_CAUGHT_YOU")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        (e) => [
          [
            FL_I18N.L("BASKETBALL_REST_IT"),
            () => {
              (e.injury = { n: FL_I18N.L("FIGHTER_A_SPRAINED_KNEE"), bad: !0, until: state.age + 1 }),
                he(
                  FL_I18N.L("FIGHTER_SIDELINED"),
                  FL_I18N.L("FIGHTER_YOUR_DOCTOR_ORDERED_YOU_TO"),
                  FL_I18N.L("FIGHTER_I_HURT_MY_KNEE_IN"),
                );
            },
          ],
          [
            FL_I18N.L("FIGHTER_TRAIN_THROUGH_IT"),
            () => {
              if (chance(0.5))
                return (
                  (e.injury = { n: FL_I18N.L("BASKETBALL_A_TORN_ACL"), bad: !0, until: state.age + 1 }),
                  hurt(),
                  he(
                    FL_I18N.L("FIGHTER_TORN"),
                    FL_I18N.L("FIGHTER_TRAINING_THROUGH_IT_MADE_IT"),
                    FL_I18N.L("FIGHTER_I_TRAINED_THROUGH_A_KNEE"),
                  )
                );
              he(FL_I18N.L("FIGHTER_TOUGH"), FL_I18N.L("FIGHTER_YOU_TAPED_IT_UP_AND"), FL_I18N.L("FIGHTER_I_TRAINED_THROUGH_A_KNEE_2"));
            },
          ],
        ],
      ),
      de(
        FL_I18N.L("FIGHTER_YOUNG_PROSPECT"),
        t.spar,
        () => !0,
        () =>
          `${FL_I18N.L("FIGHTER_A_COCKY_YOUNG_PROSPECT_ASKS")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        (e) => [
          [
            FL_I18N.L("FIGHTER_TEACH_HIM_A_LESSON"),
            () => {
              (e.sk.iq = clamp(e.sk.iq + rint(1, 2))),
                he(
                  FL_I18N.L("FIGHTER_SCHOOLED"),
                  FL_I18N.L("FIGHTER_YOU_GAVE_HIM_A_FREE"),
                  FL_I18N.L("FIGHTER_I_SCHOOLED_A_YOUNG_PROSPECT"),
                );
            },
          ],
          [
            FL_I18N.L("FIGHTER_GO_EASY_ON_HIM"),
            () =>
              he(
                FL_I18N.L("FIGHTER_MENTOR"),
                FL_I18N.L("FIGHTER_HE_THANKED_YOU_AFTER_AND"),
                FL_I18N.L("FIGHTER_I_WENT_EASY_ON_A"),
              ),
          ],
          [FL_I18N.L("FIGHTER_TURN_HIM_DOWN"), () => say(FL_I18N.L("FIGHTER_I_TURNED_DOWN_A_SPARRING"))],
        ],
      ),
      de(
        FL_I18N.L("FIGHTER_OLD_MENTOR"),
        t.deal,
        () => !0,
        () =>
          `${FL_I18N.L("FIGHTER_THE_OLD_TRAINER_WHO_FIRST")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        (e) => [
          [
            FL_I18N.L("FIGHTER_TRAIN_WITH_HIM"),
            () => {
              const o = pickR(k(e.disc))[0];
              (e.sk[o] = clamp(e.sk[o] + rint(2, 5))),
                jCard({
                  tag: FL_I18N.L("FIGHTER_TRAINING"),
                  iconSrc: t.deal,
                  title: FL_I18N.L("FIGHTER_OLD_SCHOOL"),
                  lead: FL_I18N.L("FIGHTER_HE_SHOWED_YOU_A_FEW"),
                  bars: [[a.find((e) => e[0] === o)[1], e.sk[o]]],
                  ok: () => {},
                }),
                say(FL_I18N.L("FIGHTER_I_TRAINED_WITH_MY_OLD"));
            },
          ],
          [FL_I18N.L("FIGHTER_THANK_HIM_AND_SAY_NO"), () => say(FL_I18N.L("FIGHTER_I_THANKED_MY_OLD_MENTOR"))],
        ],
      ),
      de(
        FL_I18N.L("NAME_FAMILY_DOCUMENTARY"),
        t.film,
        (e) => e.tier >= 2,
        () =>
          `${FL_I18N.L("FIGHTER_A_STREAMING_SERVICE_WANTS_TO")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        (e) => [
          [
            FL_I18N.L("FIGHTER_LET_THE_CAMERAS_IN"),
            () => {
              (e.hype = clamp(e.hype + rint(6, 12))),
                (e.trainAge = state.age),
                (e.trains = Math.max(e.trains || 0, 2));
              const t = localPrice(1e4 * rint(2, 20));
              (state.money += t),
                he(
                  FL_I18N.L("FIGHTER_ROLL_CAMERA"),
                  FL_I18N.L("FIGHTER_THE_DOCUMENTARY_WAS_A_HIT", { USD: usd(t) }),
                  FL_I18N.L("FIGHTER_I_LET_A_FILM_CREW"),
                );
            },
          ],
          [FL_I18N.L("FIGHTER_KEEP_CAMP_PRIVATE"), () => say(FL_I18N.L("FIGHTER_I_KEPT_MY_FIGHT_CAMP"))],
        ],
      ),
      de(
        FL_I18N.L("FIGHTER_REALITY_SHOW"),
        t.tv,
        (e) => e.tier >= 2 || state.age >= 30,
        () => `${FL_I18N.L("FIGHTER_A_REALITY_TV_SHOW_WANTS")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        (e) => [
          [
            FL_I18N.L("LIFE_AND_SIGN_ON"),
            () => {
              const t = localPrice(1e4 * rint(5, 50));
              (state.money += t),
                (e.hype = clamp(e.hype + rint(3, 8))),
                (e.trainAge = state.age),
                (e.trains = Math.max(e.trains || 0, 3)),
                he(
                  FL_I18N.L("FIGHTER_REALITY_STAR"),
                  FL_I18N.L("FIGHTER_YOU_COACHED_ON_THE_SHOW", { USD: usd(t) }),
                  FL_I18N.L("FIGHTER_I_COACHED_ON_A_REALITY"),
                );
            },
          ],
          [FL_I18N.L("MILEV_GREENBERETS_PASS"), () => say(FL_I18N.L("FIGHTER_I_PASSED_ON_A_REALITY"))],
        ],
      ),
      de(
        FL_I18N.L("FIGHTER_COMMENTARY_JOB"),
        t.mic,
        () => state.age >= 33,
        () => `${FL_I18N.L("FIGHTER_A_NETWORK_WANTS_YOU_TO")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        (e) => [
          [
            FL_I18N.L("FAMILY_EVENTS_TAKE_THE_JOB"),
            () => {
              const e = localPrice(1e4 * rint(2, 15));
              (state.money += e),
                he(
                  FL_I18N.L("FIGHTER_ON_THE_MIC"),
                  FL_I18N.L("FIGHTER_YOU_CALLED_A_BIG_FIGHT", { USD: usd(e) }),
                  FL_I18N.L("FIGHTER_I_WORKED_AS_A_GUEST"),
                );
            },
          ],
          [FL_I18N.L("ACCOUNT_MARKET_NOT_YET"), () => say(FL_I18N.L("FIGHTER_I_SAID_I_WASN_T"))],
        ],
      ),
      de(
        FL_I18N.L("FIGHTER_SHORT_NOTICE_TITLE_SHOT"),
        t.crown,
        (e) => C() && !x() && I() <= 7 && !(e.susp > state.age),
        (e) =>
          `${FL_I18N.L("FIGHTER_THE_CHALLENGER_PULLED_OUT_WITH", { BELTS: f().belts[0] })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        (e) => [
          [
            FL_I18N.L("MILEV_GREENBERETS_TAKE_IT"),
            () => {
              const t = Z(e.ladder[0], !0, { drained: 1, camp: {} });
              say(FL_I18N.L("FIGHTER_I_TOOK_A_TITLE_FIGHT")), oe(t);
            },
            "dark",
          ],
          [
            FL_I18N.L("MILEV_RAIDERS_TURN_IT_DOWN"),
            () => {
              (e.hype = clamp(e.hype - rint(2, 6))), say(FL_I18N.L("FIGHTER_I_TURNED_DOWN_A_SHORT"));
            },
          ],
        ],
      ),
      de(
        FL_I18N.L("FIGHTER_LOSING_STREAK"),
        t.sad,
        (e) => e.streak <= -3,
        (e) =>
          `${FL_I18N.L("FIGHTER_YOU_VE_LOST_FIGHTS_IN", { VALUE: -e.streak })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        (e) => [
          [FL_I18N.L("MILEV_RANGERS_RETIRE"), () => K()],
          [
            FL_I18N.L("FIGHTER_FIND_A_NEW_GYM"),
            () => {
              (e.gym = Math.max(0, Math.min(l.length - 1, e.gym))),
                (e.streak = 0),
                he(
                  FL_I18N.L("SPIRITS_AND_FRESH_START"),
                  FL_I18N.L("FIGHTER_YOU_SWITCHED_GYMS_AND_FEEL"),
                  FL_I18N.L("FIGHTER_I_CHANGED_GYMS_TO_SNAP"),
                );
            },
          ],
          [FL_I18N.L("FIGHTER_KEEP_GRINDING"), () => say(FL_I18N.L("FIGHTER_I_KEPT_GRINDING_THROUGH_A"))],
        ],
      ),
      de(
        FL_I18N.L("FIGHTER_BRUTAL_WEIGHT_CUT"),
        t.diet,
        () => !0,
        () =>
          `${FL_I18N.L("FIGHTER_YOUR_WEIGHT_CUT_WENT_BADLY")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        (e) => [
          [FL_I18N.L("FIGHTER_MOVE_UP_A_WEIGHT_CLASS"), () => V()],
          [
            FL_I18N.L("FIGHTER_KEEP_CUTTING"),
            () => {
              (state.stats.Health = clamp(state.stats.Health - rint(3, 8))),
                hurt(),
                he(
                  FL_I18N.L("FIGHTER_DANGEROUS"),
                  FL_I18N.L("FIGHTER_YOU_RECOVERED_BUT_YOUR_DOCTOR"),
                  FL_I18N.L("FIGHTER_I_KEPT_CUTTING_WEIGHT_AFTER"),
                );
            },
          ],
        ],
      ),
      de(
        FL_I18N.L("FIGHTER_YOUNG_FAN"),
        t.cool,
        () => !0,
        () =>
          `${FL_I18N.L("FIGHTER_A_KID_IN_YOUR_GLOVES")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        (e) => [
          [
            FL_I18N.L("FIGHTER_TAKE_A_PHOTO_WITH_HIM"),
            () => {
              (state.stats.Happiness = clamp(state.stats.Happiness + rint(3, 6))),
                (e.hype = clamp(e.hype + 1)),
                he(FL_I18N.L("HEALTH_AND_HERO"), FL_I18N.L("FIGHTER_THE_KID_WILL_REMEMBER_THAT"), FL_I18N.L("FIGHTER_I_TOOK_A_PHOTO_WITH"));
            },
          ],
          [
            FL_I18N.L("MILEV_GREENBERETS_KEEP_WALKING"),
            () => {
              (e.hype = clamp(e.hype - 2)), say(FL_I18N.L("FIGHTER_I_IGNORED_A_YOUNG_FAN"));
            },
          ],
        ],
      ),
      de(
        FL_I18N.L("FIGHTER_FACE_OFF_SLAP"),
        t.mad,
        (e) => e.tier >= 2,
        (e) => {
          const t = (e.rv = pe());
          return `${FL_I18N.L("FIGHTER_AT_A_MEDIA_DAY_SLAPPED", { W: w(t) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`;
        },
        (e) => [
          [
            FL_I18N.L("FIGHTER_HIT_BACK"),
            () => {
              const t = localPrice(100 * rint(10, 80));
              (state.money = Math.max(0, state.money - t)),
                (e.hype = clamp(e.hype + rint(5, 10))),
                he(
                  FL_I18N.L("FERTILITY_AND_CHAOS"),
                  FL_I18N.L("FIGHTER_A_BRAWL_BROKE_OUT_ON", { USD: usd(t) }),
                  FL_I18N.L("FIGHTER_I_BRAWLED_WITH_AT_A", { W: w(e.rv) }),
                );
            },
            "dark",
          ],
          [
            FL_I18N.L("FIGHTER_SMILE_AND_WALK_OFF"),
            () => {
              (e.sk.iq = clamp(e.sk.iq + 1)),
                he(
                  FL_I18N.L("BASKETBALL_ICE_COLD"),
                  FL_I18N.L("FIGHTER_YOU_SMILED_AND_WALKED_OFF"),
                  FL_I18N.L("FIGHTER_I_SMILED_AFTER_SLAPPED_ME", { W: w(e.rv) }),
                );
            },
          ],
        ],
      ),
      de(
        FL_I18N.L("LIFE1900_DOCTOR_S_WARNING"),
        t.doc,
        (e) => e.damage >= 50 && !e.warned1,
        (e) => (
          (e.warned1 = 1),
          `${FL_I18N.L("FIGHTER_YOUR_DOCTOR_IS_WORRIED_ABOUT")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`
        ),
        (e) => [
          [FL_I18N.L("MILEV_RANGERS_RETIRE"), () => K()],
          [
            FL_I18N.L("SALON_SURGERY_GET_A_SECOND_OPINION"),
            () => {
              const e = localPrice(1e3 * rint(2, 8));
              (state.money = Math.max(0, state.money - e)),
                he(
                  FL_I18N.L("SALON_SURGERY_SECOND_OPINION"),
                  FL_I18N.L("FIGHTER_THE_SPECIALIST_CHARGED_AND_TOLD", { USD: usd(e) }),
                  FL_I18N.L("FIGHTER_I_GOT_A_SECOND_OPINION"),
                );
            },
          ],
          [FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), () => say(FL_I18N.L("FIGHTER_I_IGNORED_MY_DOCTOR_S"))],
        ],
      ),
      de(
        FL_I18N.L("FIGHTER_LICENSE_REVIEW"),
        t.hurt,
        (e) => e.damage >= 75 && !e.warned2,
        (e) => (
          (e.warned2 = 1),
          `${FL_I18N.L("FIGHTER_THE_ATHLETIC_COMMISSION_FLAGGED_YOUR")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`
        ),
        (e) => [
          [FL_I18N.L("FIGHTER_RETIRE_WITH_DIGNITY"), () => K()],
          [
            FL_I18N.L("FIGHTER_FIGHT_THE_REVIEW"),
            () => {
              if (chance(0.5))
                return (
                  (e.susp = state.age + 1),
                  he(
                    FL_I18N.L("DEATH_AND_SUSPENDED"),
                    FL_I18N.L("FIGHTER_THE_COMMISSION_SUSPENDED_YOUR_LICENSE"),
                    FL_I18N.L("FIGHTER_THE_ATHLETIC_COMMISSION_SUSPENDED_MY"),
                  )
                );
              he(
                FL_I18N.L("MINING_AND_CLEARED"),
                FL_I18N.L("FIGHTER_THE_COMMISSION_CLEARED_YOU_TO"),
                FL_I18N.L("FIGHTER_THE_ATHLETIC_COMMISSION_CLEARED_ME"),
              );
            },
          ],
        ],
      ),
      de(
        FL_I18N.L("FIGHTER_CHARITY_EXHIBITION"),
        t.medal,
        (e) => e.tier >= 1,
        () => `${FL_I18N.L("FIGHTER_A_CHILDREN_S_HOSPITAL_ASKED")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        (e) => [
          [
            FL_I18N.L("MILEV_RANGERS_DO_IT"),
            () => {
              (state.stats.Happiness = clamp(state.stats.Happiness + rint(4, 8))),
                (e.hype = clamp(e.hype + rint(1, 4))),
                he(
                  FL_I18N.L("FIGHTER_GOOD_CAUSE"),
                  FL_I18N.L("FIGHTER_YOU_RAISED_A_FORTUNE_FOR"),
                  FL_I18N.L("FIGHTER_I_FOUGHT_A_CHARITY_EXHIBITION"),
                );
            },
          ],
          [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), () => say(FL_I18N.L("FIGHTER_I_DECLINED_A_CHARITY_EXHIBITION"))],
        ],
      ),
      de(
        FL_I18N.L("FIGHTER_CROSSOVER_MEGA_FIGHT"),
        t.fire,
        (e) => e.tier >= 3 && ((state.art && state.art.fame) || 0) >= 40 && !(e.susp > state.age),
        (e) => {
          const t = h.filter((t) => t[4] !== e.disc && t[3] === PG());
          return (
            (e.xo = t.length ? B(pickR(t)) : null),
            e.xo
              ? `${FL_I18N.L("FIGHTER_FROM_THE_WORLD_WANTS_A", { Y: y(e.xo), TO_LOWER_CASE: n[e.xo.disc].n.toLowerCase(), TO_LOWER_CASE_2: n[e.xo.disc].n.toLowerCase() })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`
              : ""
          );
        },
        (e) => [
          [
            FL_I18N.L("FIGHTER_MAKE_IT_HAPPEN"),
            () => {
              const t = Z(e.xo, !1, {
                disc: e.xo.disc,
                rounds: "mma" === e.xo.disc ? 3 : 10,
                purse: localPrice(1e6 * rint(10, 80)),
                cross: 1,
                big: !0,
                promo: FL_I18N.L("FIGHTER_CROSSOVER_SUPERFIGHT"),
              });
              say(FL_I18N.L("FIGHTER_I_AGREED_TO_A_CROSSOVER", { W: w(e.xo) })), te(t);
            },
            "dark",
          ],
          [FL_I18N.L("FIGHTER_STICK_TO_MY_SPORT"), () => say(FL_I18N.L("FIGHTER_I_TURNED_DOWN_A_CROSSOVER"))],
        ],
      ),
      de(
        FL_I18N.L("FIGHTER_UNIFICATION_BOUT"),
        t.belt,
        (e) => "boxing" === e.disc && x() && e.belts.length < f().belts.length,
        (e) => {
          const t = f().belts.find((t) => !e.belts.includes(t));
          return (
            (e.uni = { b: t, o: e.ladder.find((e) => !e.me && e.star) || e.ladder[1] }),
            `${FL_I18N.L("FIGHTER_HOLDS_THE_BELT_AND_WANTS", { Y: y(e.uni.o), T: t })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`
          );
        },
        (e) => [
          [
            FL_I18N.L("FIGHTER_UNIFY_THE_BELTS"),
            () => {
              const t = Z(e.uni.o, !0, { belt: e.uni.b, rounds: 12, cross: 1 });
              say(FL_I18N.L("FIGHTER_I_AGREED_TO_A_UNIFICATION", { W: w(e.uni.o) })), te(t);
            },
            "dark",
          ],
          [FL_I18N.L("KID_EVENTS_NOT_INTERESTED"), () => say(FL_I18N.L("FIGHTER_I_PASSED_ON_A_UNIFICATION"))],
        ],
      ),
      de(
        FL_I18N.L("FIGHTER_SHADY_MANAGER"),
        t.suit,
        (e) => e.tier >= 2 && !e.mgr,
        () =>
          `${FL_I18N.L("FIGHTER_A_SLICK_MANAGER_IN_AN")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        (e) => [
          [
            FL_I18N.L("FIGHTER_SIGN_WITH_HIM"),
            () => {
              (e.mgr = state.age),
                (e.hype = clamp(e.hype + rint(2, 5))),
                he(
                  FL_I18N.L("INVEST_MANAGED"),
                  FL_I18N.L("FIGHTER_HE_PROMISED_YOU_BIGGER_FIGHTS"),
                  FL_I18N.L("FIGHTER_I_SIGNED_WITH_A_NEW"),
                );
            },
          ],
          [
            FL_I18N.L("FIGHTER_HANDLE_IT_YOURSELF"),
            () => {
              (e.mgr = -1), say(FL_I18N.L("FIGHTER_I_DECIDED_TO_MANAGE_MY"));
            },
          ],
        ],
      ),
      de(
        FL_I18N.L("FAMILY_EVENTS_MISSING_MONEY"),
        t.suit,
        (e) => e.mgr > 0 && state.age > e.mgr,
        () =>
          `${FL_I18N.L("FIGHTER_YOUR_BANK_ACCOUNT_LOOKS_A")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        (e) => {
          const t = Math.round((state.money * rint(10, 30)) / 100);
          return (
            (state.money -= t),
            (e.mgr = -1),
            renderStats(),
            [
              [
                FL_I18N.L("FIGHTER_SUE_HIM"),
                () => {
                  if (chance(0.5))
                    return (
                      (state.money += Math.round(0.7 * t)),
                      he(
                        FL_I18N.L("FERTILITY_AND_JUSTICE"),
                        FL_I18N.L("FIGHTER_YOU_WON_THE_LAWSUIT_AND"),
                        FL_I18N.L("FIGHTER_I_SUED_MY_MANAGER_FOR"),
                      )
                    );
                  he(
                    FL_I18N.L("SOCIAL_ACCOUNTS_GONE"),
                    FL_I18N.L("FIGHTER_HE_SKIPPED_THE_COUNTRY_THE"),
                    FL_I18N.L("FIGHTER_MY_MANAGER_STOLE_FROM_ME"),
                  );
                },
              ],
              [FL_I18N.L("MILEV_GENERAL_LET_IT_GO"), () => say(FL_I18N.L("FIGHTER_MY_MANAGER_STOLE_FROM_ME_2"))],
            ]
          );
        },
      ),
      de(
        FL_I18N.L("FIGHTER_HOMETOWN_PARADE"),
        t.star,
        () => x(),
        () =>
          `${FL_I18N.L("FIGHTER_YOUR_HOMETOWN_IS_THROWING_A")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        (e) => [
          [
            FL_I18N.L("FIGHTER_RIDE_IN_THE_PARADE"),
            () => {
              (state.stats.Happiness = clamp(state.stats.Happiness + rint(6, 12))),
                he(
                  FL_I18N.L("FIGHTER_HOMETOWN_HERO"),
                  FL_I18N.L("FIGHTER_THOUSANDS_OF_PEOPLE_LINED_THE"),
                  FL_I18N.L("FIGHTER_MY_HOMETOWN_THREW_A_PARADE"),
                );
            },
          ],
          [
            FL_I18N.L("MILEV_GENERAL_SKIP_IT"),
            () => {
              (e.hype = clamp(e.hype - 2)), say(FL_I18N.L("FIGHTER_I_SKIPPED_MY_OWN_HOMETOWN"));
            },
          ],
        ],
      ),
      de(
        FL_I18N.L("FIGHTER_YOUTUBER_CALLOUT"),
        t.phone,
        (e) => "boxing" === e.disc && e.tier >= 2 && "m" === PG() && !e.pall,
        () =>
          `${FL_I18N.L("FIGHTER_JAKE_THE_PROBLEM_CHILD_PALL")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        (e) => [
          [
            FL_I18N.L("MILEV_RANGERS_ACCEPT"),
            () => {
              e.pall = 1;
              const t = B(h.find((e) => "Pall" === e[2]));
              say(FL_I18N.L("FIGHTER_I_ACCEPTED_A_FIGHT_WITH")),
                te(
                  Z(t, !1, {
                    purse: localPrice(1e6 * rint(5, 30)),
                    big: !0,
                    rounds: 8,
                    promo: FL_I18N.L("FIGHTER_INFLUENCER_BOXING"),
                    cross: 1,
                  }),
                );
            },
            "dark",
          ],
          [
            FL_I18N.L("CHURCH_IGNORE_HIM"),
            () => {
              (e.pall = 1), say(FL_I18N.L("FIGHTER_I_IGNORED_A_YOUTUBER_WHO"));
            },
          ],
        ],
      ),
    ];
  function me(e, t = 0) {
    const a = S();
    if (a < 10 || state.prison) return;
    const o = localPrice(1e3 * Math.round((a ** 2 * rint(150, 400) * e) / 1e3));
    (state.money += o),
      (g().earn += o),
      renderStats(),
      say(FL_I18N.L("FIGHTER_I_MADE_FROM_ENDORSEMENTS_AND", { USD: usd(o) })),
      queuePopup(() =>
        notice(
          FL_I18N.L("FIGHTER_FIGHT_MONEY"),
          FL_I18N.L("FIGHTER_ENDORSEMENTS_APPEARANCES_AND_YOUR_MERCH", { USD: usd(o), VALUE: t ? ` Your sponsors paid you another ${usd(t)}.` : "" }),
          null,
          !0,
        ),
      );
  }
  function fe() {
    const e = g();
    if (!e || state.dead) return;
    if (null != e.retired) {
      if (!state.prison && S() && state.age - e.retired <= 15 && (me(0.3), !state.job)) {
        const e = state.art;
        (e.fame = clamp(e.fame - rint(1, 4))),
          e.fame <= 0 && ((e.fame = 0), (e.fameOn = !1), say(FL_I18N.L("BASKETBALL_I_M_NO_LONGER_FAMOUS")));
      }
      return void (
        !e.hof &&
        state.age - e.retired >= 3 &&
        ((e.titles.length && e.rec.w >= 20) || e.rec.w >= 35) &&
        ((e.hof = !0),
        say(FL_I18N.L("FIGHTER_I_WAS_INDUCTED_INTO_THE", { N: n[e.disc].n })),
        queuePopup(() =>
          jCard({
            tag: FL_I18N.L("JOBS_AND_FIGHTER"),
            iconSrc: t.star,
            title: FL_I18N.L("BASKETBALL_HALL_OF_FAME"),
            lead: FL_I18N.L("FIGHTER_YOU_WERE_INDUCTED_INTO_THE", { N: n[e.disc].n, B: b(e.rec) }),
            ok: () => showAchievement(FL_I18N.L("FIGHTER_HALL_OF_FAMER"), FL_I18N.L("FIGHTER_GET_INDUCTED_INTO_A_FIGHTING")),
          }),
        ))
      );
    }
    if (!m() || state.prison) return;
    const a = e.fights.filter((e) => e.age === state.age - 1);
    !a.length && S() && (state.art.fame = clamp(state.art.fame - rint(2, 5))),
      e.tier >= 3 &&
        a.length >= 2 &&
        a.every((e) => "W" === e.res) &&
        ((e.hype = clamp(e.hype + 8)),
        say(FL_I18N.L("FIGHTER_I_WAS_NAMED_FIGHTER_OF")),
        queuePopup(() =>
          jCard({
            tag: FL_I18N.L("WAR_AND_AWARD"),
            iconSrc: t.medal,
            title: FL_I18N.L("FIGHTER_FIGHTER_OF_THE_YEAR"),
            lead: FL_I18N.L("FIGHTER_YOU_WENT_UNDEFEATED_LAST_YEAR", { N: f().n }),
            ok: () => showAchievement(FL_I18N.L("FIGHTER_FIGHTER_OF_THE_YEAR"), FL_I18N.L("FIGHTER_BE_NAMED_FIGHTER_OF_THE")),
          }),
        ));
    for (const [t, a, o] of [
      ["gym", l, "gymPaid"],
      ["coach", c, "coachPaid"],
    ]) {
      const n = localPrice(a[e[t]][2]);
      if (n && e[o] !== state.age)
        if (state.money >= n) (state.money -= n), (e[o] = state.age);
        else {
          const o = a[e[t]][0];
          (e[t] = 0),
            say(FL_I18N.L("FIGHTER_I_COULDN_T_AFFORD_ANYMORE", { O: o })),
            queuePopup(() =>
              notice(
                FL_I18N.L("FIGHTER_CUT_LOOSE"),
                FL_I18N.L("FIGHTER_YOU_COULDN_T_PAY_SO", { O: o, VALUE: "gym" === t ? FL_I18N.L("FIGHTER_THE_GARAGE") : FL_I18N.L("FIGHTER_TRAINING_YOURSELF") }),
                null,
                !0,
              ),
            );
        }
    }
    const o = e.sponsors.filter((e) => e.until >= state.age).reduce((e, t) => e + t.pay, 0);
    if (
      ((e.sponsors = e.sponsors.filter((e) => !(e.until < state.age) && ((state.money += e.pay), !0))),
      me(1, o),
      state.age > 32)
    ) {
      for (const t of ["pow", "cardio", "foot"]) e.sk[t] = clamp(e.sk[t] - rint(0, 3));
      e.sk.chin = clamp(e.sk.chin - rint(1, 4));
    }
    if (
      (e.damage >= 40 && (state.stats.Smarts = clamp(state.stats.Smarts - rint(0, e.damage >= 70 ? 3 : 1))),
      e.injury && e.injury.until < state.age && (e.injury = null),
      e.ladder)
    ) {
      if (
        (e.ladder.forEach((e) => {
          if (!e.me) {
            e.age++;
            for (const t of ["str", "pow", "foot", "iq"])
              e.sk[t] = clamp(e.sk[t] + (e.age < 30 ? rint(0, 2) : -rint(0, 2)));
          }
        }),
        e.ladder.forEach((t, a) => {
          !t.me &&
            t.age > (t.star ? 41 : 37) &&
            chance(0.4) &&
            (e.ladder[a] = P(rint(58, 76), e.disc, e.wc, PG()));
        }),
        !x())
      ) {
        const t = I();
        (e.ladder = e.ladder
          .filter((e) => !e.me)
          .sort((t, a) => $(a.sk, e.disc) + (a.star ? 3 : 0) - $(t.sk, e.disc) - (t.star ? 3 : 0))),
          e.ladder.splice(Math.min(e.ladder.length, t), 0, M);
      }
      for (; e.ladder.length > 16; ) e.ladder.splice(e.ladder.length - 1, 1);
    }
    if ((renderStats(), O(), !chance(0.32))) return;
    const r = ge.filter((t) => !e.seen.includes(t.t) && t.ok(e)),
      i = pickR(r.length ? r : ge.filter((t) => t.ok(e)));
    i &&
      (r.length || (e.seen = []),
      e.seen.push(i.t),
      queueRoll(() => {
        if (!m()) return;
        const t = i.lead(e);
        t && jCard({ tag: FL_I18N.L("JOBS_AND_FIGHTER"), iconSrc: i.i, title: i.t, lead: t, choices: i.ch(e), surprise: !0 });
      }, !0));
  }
  ageBtnEl.addEventListener("click", fe),
    ((window.REDEEM_CODES ||= {}).MMA1 = {
      ok: () =>
        state.dead
          ? FL_I18N.L("FIGHTER_START_A_NEW_LIFE_FIRST")
          : g() && g().ended
            ? FL_I18N.L("FIGHTER_YOUR_INJURY_ENDED_YOUR_FIGHTING")
            : isOldEra()
              ? FL_I18N.L("FIGHTER_MMA_ONLY_EXISTS_IN_MODERN")
              : state.prison
                ? FL_I18N.L("FIGHTER_YOU_CAN_T_FIGHT_FROM")
                : state.age < 18
                  ? FL_I18N.L("FIGHTER_YOU_MUST_BE_AT_LEAST_2")
                  : m() && "mma" === g().disc && 3 === g().tier
                    ? FL_I18N.L("FIGHTER_YOU_RE_ALREADY_IN_THE", { PROMOS: n.mma.promos[3] })
                    : "",
      run() {
        state.job && !state.job.fighter && say(FL_I18N.L("JOBS_AND_I_QUIT_MY_JOB_AS", { T: state.job.t }));
        const e = g() && "mma" === g().disc;
        e || ((state.job = null), E("mma", "f" === PG() ? FL_I18N.L("FIGHTER_BANTAMWEIGHT") : FL_I18N.L("FIGHTER_LIGHTWEIGHT"), !0));
        const o = g();
        (o.retired = null), (o.tier = 3), (o.offer = null), (o.susp = 0);
        for (const [e] of a) o.sk[e] = Math.max(o.sk[e], "chin" === e ? rint(70, 80) : rint(66, 74));
        (!e || o.rec.w < 12) && (o.rec = { w: 12, l: 0, d: 0, ko: 7, sub: 3 }),
          (o.hype = Math.max(o.hype, 40)),
          (o.streak = Math.max(o.streak, 3)),
          o.ladder || (o.ladder = W("mma", o.wc, PG())),
          C() || o.ladder.push(M);
        const r = state.art;
        r && ((r.fameOn = !0), (r.fame = Math.max(r.fame || 0, 15))),
          O(),
          say(FL_I18N.L("FIGHTER_I_SIGNED_WITH_THE_AS", { PROMOS: n.mma.promos[3], TO_LOWER_CASE: o.wc.toLowerCase() })),
          N(),
          jCard({
            tag: FL_I18N.L("JOBS_AND_FIGHTER"),
            iconSrc: t.mma,
            title: FL_I18N.L("FIGHTER_WELCOME_TO_THE", { PROMOS: n.mma.promos[3] }),
            lead: `${FL_I18N.L("FIGHTER_YOU_RE_A_PRO_MMA", { PROMOS: n.mma.promos[3], I: I(), TO_LOWER_CASE: o.wc.toLowerCase() })}<br><br>${FL_I18N.L("FIGHTER_THE_IS_WAITING_AT_THE", { BELTS: n.mma.belts[0] })}`,
            bars: k("mma").map(([e, t]) => [t, o.sk[e]]),
            ok: () => {},
          });
      },
    });
  const ye = window.openSpecialCareers;
  window.openSpecialCareers = function () {
    const e = ye.apply(this, arguments),
      t = sList.querySelector('[data-pack="fighter"]');
    return (
      t &&
        (t.classList.remove("dis"),
        t.querySelector(".chev") || t.insertAdjacentHTML("beforeend", CHEV),
        (t.onclick = () => {
          play("choice"), q();
        })),
      e
    );
  };
  const we = window.openJobScreen;
  window.openJobScreen = function () {
    return m() ? N() : we.apply(this, arguments);
  };
  const be = window.openOccupation;
  (window.openOccupation = function () {
    const e = be.apply(this, arguments);
    if (!m()) return e;
    const t = sList.querySelector('[data-go="myjob"]');
    if (!t) return e;
    const a = t.querySelector(".rel");
    return a && (a.outerHTML = `<span>${f().n} · ${b(g().rec)} · ${L()}</span>`), e;
  }),
    (window.FIGHTER = {
      open: q,
      job: N,
      start: E,
      nextFight: ee,
      bout: ne,
      ctxFor: Z,
      sim: (e) => {
        const t = re(e);
        return t.auto(), t.end;
      },
      pickOpp: X,
      yearly: fe,
      EVENTS: ge,
      STARS: h,
      makeLadder: W,
      promote: ce,
    });
})();
